---
title: "Sesiunea 10: Rezistență, continuitate și diode"
description: "explici cum măsoară ohmmetrul rezistența și de ce circuitul trebuie să fie nealimentat; corectezi rezistența sondelor și știi când ai nevoie de măsurarea c"
---

# Sesiunea 10: Rezistență, continuitate și diode

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-10.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-10-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_1_UT139C.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 1 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- explici cum măsoară ohmmetrul rezistența și de ce circuitul trebuie să fie **nealimentat**;
- corectezi rezistența **sondelor** și știi când ai nevoie de măsurarea cu 4 fire;
- explici de ce măsurarea **în circuit** dă altă valoare (drumurile paralele);
- folosești funcția de **continuitate** (bip la ≤ 10 Ω) și îi cunoști limitele;
- explici, de la atom în sus, **semiconductorii**, **joncțiunea PN** și caracteristica unei diode;
- măsori tensiunea directă cu funcția de diodă (Si: 0,5–0,8 V) și interpretezi „semnătura” unui pin de ESP32.
:::

Funcțiile din acest capitol au ceva în comun: **aparatul devine sursa**. La tensiune și curent, energia venea din circuitul tău; aici aparatul împinge el însuși un curent mic prin componentă și se uită la tensiunea care apare. De aceea regula de bază e una singură: **circuitul trebuie să fie nealimentat**. Partea a doua a capitolului definește, de la atomi în sus, **joncțiunea PN și dioda**, conceptul amânat din Modulul 0, ca să înțelegi ce măsoară funcția de diodă și de ce un pin de ESP32 are „semnătura” lui.

> **📋 Sursa datelor**
>
> Domeniile, precizia, pragurile de continuitate, tensiunea de test pe diodă (~3,2 V la UT139B/C), valoarea normală a unei joncțiuni de siliciu (0,5–0,8 V), rezistența sondelor (0,1–0,2 Ω) și limitele de siguranță vin din **manualul UT139A/B/C**. Fizica semiconductorilor e materie standard de manual; valorile de tip „U_F tipic” sau „−2 mV/°C” sunt **tipice**, nu specificații ale unei piese anume.

**🆕 Concepte noi:** ohmmetrul raportometric · tensiunea de test în gol · rezistența sondelor și decalajul de zero · măsurarea cu 4 fire (Kelvin) · măsurarea în circuit și drumurile paralele · rezistența corpului · coeficientul de temperatură al rezistorilor · continuitatea și pragurile ei · conductor, izolator, semiconductor · electron de valență · benzi energetice și banda interzisă · electronvoltul · doparea N și P · golul · joncțiunea PN, zona de golire, bariera de potențial · polarizare directă și inversă · dioda, anodul și catodul · tensiunea directă U_F · curentul invers și străpungerea · diode Schottky, Zener, LED · fotonul și lungimea de undă · coeficientul de temperatură al lui U_F · diodele de protecție ale unui pin

> 💡 Știai că? Această sesiune este **Capitolul 1.4** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

---

**📘 Partea A — Rezistența**

## Capitolul 1: Cum măsoară aparatul rezistența {#capitolul-1}

Din [Sesiunea 2](/ro/sessions/embedded-hil/session-2): R = U / I. Aparatul are deci nevoie de un curent cunoscut prin rezistor și de tensiunea de pe el. Metoda tipică la multimetrele de mână nu folosește un curent „exact”, ci un **divizor** ([Sesiunea 3](/ro/sessions/embedded-hil/session-3)) format dintr-un rezistor intern cunoscut, R_ref, și rezistorul tău, R_x, alimentat de la o tensiune internă U₀:

![Fig. 1 — Stânga: ohmmetrul ca divizor între un rezistor intern cunoscut și rezistorul măsurat. Dreapta: fiecare R_ref „vede” bine doar rezistențele din jurul lui](/images/sessions/embedded-hil/m1/fig51_ohmmetru.png)
<span class="image-caption">**Fig. 1** — Stânga: ohmmetrul ca divizor între un rezistor intern cunoscut și rezistorul măsurat. Dreapta: fiecare R_ref „vede” bine doar rezistențele din jurul lui</span>

### 1.1 Formula, construită pas cu pas

Prin R_ref și R_x trece același curent (sunt în serie, [Sesiunea 3](/ro/sessions/embedded-hil/session-3)). Deci căderile de tensiune sunt proporționale cu rezistențele:

```text
I = U_ref / R_ref = U_x / R_x          ← același curent prin ambele
R_x = R_ref · U_x / U_ref               ← înmulțești ambele părți cu R_x · R_ref / U_ref
```

**Ideea genială e aceeași ca la ADC-ul cu dublă pantă ([Sesiunea 7](/ro/sessions/embedded-hil/session-7)):** aparatul măsoară **raportul** U_x / U_ref cu același convertor. Dacă U₀ variază (bateria se descarcă), ambele tensiuni variază la fel, iar raportul rămâne același. Măsurarea se numește **raportometrică**, iar precizia depinde doar de R_ref, care poate fi un rezistor foarte stabil.

### 1.2 De ce există domenii de rezistență

Graficul din dreapta arată fracțiunea U_x / U₀ = R_x / (R_ref + R_x). Pentru R_x mult mai mic decât R_ref, aproape toată tensiunea cade pe R_ref și U_x e minusculă. Pentru R_x mult mai mare, U_x e aproape U₀ și abia se mai schimbă. **Sensibilitatea e cea mai bună când R_x e comparabil cu R_ref.** Autorange ([Sesiunea 7](/ro/sessions/embedded-hil/session-7)) alege, pe rezistență, R_ref potrivit.

::: tip 💡 Analogia QualiAdept: cântarul potrivit

Nu cântărești un inel pe cântarul pentru camioane și nici un camion pe cântarul de bijuterii. Fiecare cântar e precis doar în jurul greutăților pentru care a fost făcut. Domeniile ohmmetrului sunt cântare diferite.

:::

::: danger ⚠️ Capcană

Schema reală a UT139C nu e publicată; metoda raportometrică e cea **tipică**. Manualul indică pe Ω o **tensiune în gol** (sondele neatinse) de **aproximativ 1 V** (valoare din PDF-ul scanat; de verificat în manualul tipărit). Contează în secțiunea 4.

:::

## Capitolul 2: Domeniile și precizia (UT139C) {#capitolul-2}

| Domeniu | Rezoluție | Precizie (manual) |
|---|---|---|
| 600,0 Ω | 0,1 Ω | ±(1,0 % + 2) |
| 6,000 kΩ · 60,00 kΩ · 600,0 kΩ | 1 Ω · 10 Ω · 100 Ω | ±(0,8 % + 2) |
| 6,000 MΩ | 1 kΩ | ±(1,2 % + 3) |
| 60,00 MΩ | 10 kΩ | ±(1,5 % + 5) |

Fișa seriei dă pentru rezistență o precizie „best accuracy” de ±(0,8 % + 2), în acord cu domeniile din mijloc. **Exemplu:** un rezistor de 10 kΩ afișat ca 9,98 kΩ, pe domeniul de 60 kΩ (pas de 10 Ω):

```text
±(0,008 × 9 980 Ω + 2 × 10 Ω) = ±(79,8 + 20) Ω ≈ ±100 Ω   →   [9,88 ; 10,08] kΩ
```

Manualul mai notează două lucruri: la rezistențe mari, **citirea are nevoie de câteva secunde** ca să se stabilizeze (curenți de test infimi, filtrare și zgomotul cules de o intrare de impedanță mare, ca în [Sesiunea 8](/ro/sessions/embedded-hil/session-8)), iar pe funcțiile Ω, continuitate și diodă **nu ai voie să aplici mai mult de 60 V DC sau 30 V AC**, pentru siguranța ta.

## Capitolul 3: Erorile de sondă și de degete {#capitolul-3}

![Fig. 2 — Stânga: rezistența sondelor se adună la rezistențele mici. Dreapta: corpul tău se pune în paralel cu rezistențele mari](/images/sessions/embedded-hil/m1/fig52_erori_sonde_degete.png)
<span class="image-caption">**Fig. 2** — Stânga: rezistența sondelor se adună la rezistențele mici. Dreapta: corpul tău se pune în paralel cu rezistențele mari</span>

### 3.1 Rezistențele mici: sondele sunt în serie

Manualul spune că sondele introduc o eroare de **0,1–0,2 Ω** și cere verificarea lor dacă, în scurt, arată **≥ 0,5 Ω**. Aparatul vede R_x + R_sonde (serie, [Sesiunea 3](/ro/sessions/embedded-hil/session-3)). La 100 Ω nu contează (0,15 %), dar la 1 Ω e o eroare de 15 %, iar la 0,5 Ω de 30 %. Exact șuntul extern de 1 Ω din [Sesiunea 9](/ro/sessions/embedded-hil/session-9) e o astfel de rezistență.

**Corecția (decalajul de zero):** atingi vârfurile sondelor între ele, notezi citirea (de exemplu 0,15 Ω) și o scazi din fiecare măsurare. Manualul formulează chiar așa: valoarea măsurată = valoarea afișată − valoarea sondelor în scurt. Modul relativ (REL), pe care îl detaliem în [Sesiunea 11](/ro/sessions/embedded-hil/session-11), face scăderea automat.

::: details 🔬 Pentru curioși: măsurarea cu 4 fire (Kelvin)

Laboratoarele măsoară rezistențele mici cu **patru fire**: două duc curentul de test, alte două măsoară tensiunea direct pe capetele rezistorului. Prin firele de tensiune nu trece practic curent (voltmetrul are impedanță mare, [Sesiunea 8](/ro/sessions/embedded-hil/session-8)), deci rezistența lor nu produce nicio cădere. Rezistența firelor și a contactelor dispare din rezultat. UT139C are doar două sonde, dar ideea o poți aplica manual: pui un curent cunoscut prin rezistor și măsori tensiunea pe el cu DCV (exact metoda șuntului extern din [Sesiunea 9](/ro/sessions/embedded-hil/session-9)).

:::

### 3.2 Rezistențele mari: corpul tău e în paralel

Când ții capetele unui rezistor între degete în timp ce le atingi cu sondele, **corpul tău** (sute de kΩ până la câțiva MΩ între degete) e pus **în paralel** cu rezistorul ([Sesiunea 3](/ro/sessions/embedded-hil/session-3)). La 10 kΩ efectul e de 1 %; la 1 MΩ citești jumătate. Regula: **la rezistențe peste ~100 kΩ, nu atinge ambele capete ale componentei**. Fixează rezistorul în breadboard sau prinde-l cu crocodili.

### 3.3 Temperatura

Rezistența metalelor **crește** cu temperatura: atomii vibrează mai tare, iar electronii se ciocnesc mai des ([Sesiunea 2](/ro/sessions/embedded-hil/session-2)). Mărimea care descrie efectul e **coeficientul de temperatură** (în ppm/°C, ca la șunt în [Sesiunea 9](/ro/sessions/embedded-hil/session-9)). Pentru rezistorii obișnuiți e mic, dar un rezistor încălzit de lipire sau ținut în pumn nu are exact valoarea de la rece.

## Capitolul 4: Măsurarea în circuit {#capitolul-4}

Aparatul măsoară **tot ce e legat între cele două sonde**, nu doar componenta pe care o „vezi” între ele.

![Fig. 3 — Un rezistor de 10 kΩ măsurat în circuit: drumul paralel prin restul componentelor dă 6,67 kΩ](/images/sessions/embedded-hil/m1/fig53_in_circuit.png)
<span class="image-caption">**Fig. 3** — Un rezistor de 10 kΩ măsurat în circuit: drumul paralel prin restul componentelor dă 6,67 kΩ</span>

**Trei probleme apar la măsurarea în circuit:**

- **Drumuri paralele.** Rezultatul e R_x ‖ (restul circuitului), deci **mereu mai mic sau egal** cu R_x (regula paralelului din [Sesiunea 3](/ro/sessions/embedded-hil/session-3)). În exemplu: 10 k ‖ 20 k = 6,67 kΩ.
- **Joncțiunile semiconductoare se pot deschide.** Cu ~1 V tensiune în gol, aparatul poate polariza direct diodele sau intrările cipurilor din circuit (Partea C), care devin încă un drum paralel.
- **Tensiunile din circuit strică măsurarea.** O placă alimentată sau un condensator încărcat adaugă propria tensiune peste tensiunea de test. Citirea devine fără sens, poate fi chiar negativă, iar în cazul grav intră în acțiune protecția PTC ([Sesiunea 7](/ro/sessions/embedded-hil/session-7)). Manualul cere **toate alimentările oprite și sarcinile reziduale descărcate**.

> **🔧 Un pull-up de pe placa ESP32**
>
> Un rezistor de pull-up de 10 kΩ, legat între un GPIO și 3V3 pe placă, măsurat cu placa nealimentată, nu va arăta 10 kΩ: între GPIO și 3V3 mai există diodele de protecție și circuitele interne ale cipului (secțiunea 9), iar între 3V3 și GND regulatorul și condensatoarele. Ca să afli valoarea reală, scoți (dezlipești) un capăt al rezistorului: o tehnică pe care o înveți în Modulul 2.

---

**📘 Partea B — Continuitatea**

## Capitolul 5: Funcția de continuitate: un ohmmetru cu sonerie {#capitolul-5}

Continuitatea e o măsurare de rezistență cu un singur scop: să răspundă **da / nu** la întrebarea „sunt cele două puncte legate electric?”. În loc să citești cifre, asculți.

![Fig. 4 — Pragurile funcției de continuitate la UT139C (din manual) și unde cad situațiile tipice de pe banc](/images/sessions/embedded-hil/m1/fig54_continuitate.png)
<span class="image-caption">**Fig. 4** — Pragurile funcției de continuitate la UT139C (din manual) și unde cad situațiile tipice de pe banc</span>

| Rezistența dintre sonde | Ce face UT139C (manual) |
|---|---|
| ≤ 10 Ω | bip continuu: „legătură bună” |
| între 10 Ω și 150 Ω | manualul nu specifică: poate bipăi sau nu |
| > 150 Ω | liniște: „circuit întrerupt” |

::: danger ⚠️ Zona nedefinită

Un „scurtcircuit” printr-un rezistor de 50 Ω (sau o pistă parțial ruptă care face 80 Ω) poate rămâne **fără bip**. Bipul confirmă o legătură bună; lipsa bipului nu dovedește că punctele sunt izolate. Când contează, treci pe Ω și citește valoarea.

:::

### 5.1 La ce o folosești pe banc

- **Lipiturile** (Modulul 2): o lipitură bună are miliohmi; o lipitură „rece” poate avea zeci de ohmi sau poate fi întreruptă.
- **Firele DuPont și crocodilii**: firul care „merge doar uneori” ([Sesiunea 2](/ro/sessions/embedded-hil/session-2)) se găsește îndoindu-l ușor în timp ce asculți bipul.
- **Verificarea dinainte de alimentare** (regula de aur din [Sesiunea 6](/ro/sessions/embedded-hil/session-6)): între 3V3 și GND **nu** trebuie să fie scurtcircuit.

> **🔧 Bipul scurt de pe 3V3–GND**
>
> Pe o placă cu condensatoare de decuplare între 3V3 și GND, la atingerea sondelor poți auzi un **bip scurt**, apoi liniște. Condensatorul descărcat se comportă în primul moment ca un scurtcircuit (din [Sesiunea 8](/ro/sessions/embedded-hil/session-8): i = C · du/dt, iar tensiunea lui pornește de la zero). Aparatul îl încarcă prin rezistența lui internă, după o constantă de timp τ = R · C ([Sesiunea 6](/ro/sessions/embedded-hil/session-6)), apoi rezistența aparentă crește. Un **scurtcircuit real** bipăie **continuu**. Pentru o valoare clară, treci pe Ω și așteaptă stabilizarea.

---

**📘 Partea C — De la atom la diodă**

Ca să înțelegi funcția de diodă, ai nevoie de patru idei noi: de ce unele materiale conduc și altele nu, ce e un semiconductor, ce înseamnă „dopat” și ce se întâmplă când lipești două bucăți dopate diferit.

## Capitolul 6: Conductori, izolatori și semiconductori {#capitolul-6}

### 6.1 Electronii de valență

Un atom are un nucleu (sarcină pozitivă) și electroni în jurul lui, pe „straturi”. Electronii de pe stratul exterior se numesc **electroni de valență**: ei formează legăturile cu atomii vecini și ei pot deveni, în anumite condiții, **electroni liberi**, cei care transportă curentul ([Sesiunea 2](/ro/sessions/embedded-hil/session-2)). **Siliciul are 4 electroni de valență**; într-un cristal, fiecare atom de siliciu îi împarte cu 4 vecini, ca într-o plasă în care fiecare nod se ține de patru noduri vecine.

### 6.2 Benzile energetice

Într-un cristal, electronii pot avea doar anumite energii, grupate în două „benzi”:

- **banda de valență**: electronii ocupați cu legăturile; nu se pot mișca liber prin cristal;
- **banda de conducție**: electronii de aici sunt liberi și conduc curentul;
- între ele, **banda interzisă** (band gap): energii pe care un electron nu le poate avea. Ca să conducă, un electron trebuie să „sară” peste ea.

**Electronvoltul (eV)** e unitatea în care se măsoară aceste energii: energia câștigată de un electron care trece printr-o diferență de potențial de 1 V. Din [Sesiunea 2](/ro/sessions/embedded-hil/session-2) (W = Q · U):

```text
1 eV = 1,602 × 10⁻¹⁹ C × 1 V = 1,602 × 10⁻¹⁹ J
```

| Material | Banda interzisă | Comportament |
|---|---|---|
| metal (cupru) | nu există: benzile se suprapun | conduce mereu: conductor |
| siliciu | 1,12 eV | conduce puțin la temperatura camerei: semiconductor |
| oxid de siliciu (izolația porții, [Sesiunea 6](/ro/sessions/embedded-hil/session-6)) | ~9 eV | practic nu conduce: izolator |

::: tip 💡 Analogia QualiAdept: parcarea pe două etaje

Etajul de jos e plin: mașinile stau bară la bară și nu se poate mișca nimic (banda de valență). Etajul de sus e liber: acolo se circulă (banda de conducție). Între ele e o rampă (banda interzisă). La metal, etajele sunt la același nivel. La izolator, rampa e uriașă. La siliciu, rampa e mică: căldura împinge din când în când câte o mașină sus, unde poate circula. Cu cât e mai cald, cu atât urcă mai multe, deci **un semiconductor conduce mai bine la cald**, invers decât un metal.

:::

## Capitolul 7: Doparea: electroni în plus și goluri {#capitolul-7}

Siliciul pur conduce prea puțin ca să fie util. Îl **dopăm**: înlocuim, foarte rar (de ordinul unui atom la un milion), atomi de siliciu cu atomi din altă grupă:

- **Tip N** (negativ): atomi de **fosfor**, cu **5** electroni de valență. Patru intră în legături, iar al cincilea rămâne **liber**. Purtătorii majoritari de sarcină sunt electronii.
- **Tip P** (pozitiv): atomi de **bor**, cu **3** electroni de valență. O legătură rămâne incompletă: lipsește un electron. Locul acela gol se numește **gol** și se comportă ca o sarcină **pozitivă** care se poate mișca.

::: tip 💡 Analogia QualiAdept: locul liber din sala de cinema

Pe un rând plin e un singur scaun liber. Omul din dreapta lui se mută pe el, apoi următorul se mută pe locul eliberat, și tot așa. Fiecare om s-a mutat un singur loc spre stânga, dar **locul liber** a traversat tot rândul spre dreapta. Golul e locul liber: în realitate se mișcă electronii, dar e mult mai simplu să urmărești golul, ca pe o particulă pozitivă.

:::

::: danger ⚠️ Capcană

Materialul de tip N **nu e încărcat negativ** și cel de tip P **nu e încărcat pozitiv**. Fiecare atom de fosfor sau de bor e neutru; „N” și „P” spun doar **ce fel de purtători mobili** predomină.

:::

## Capitolul 8: Joncțiunea PN {#capitolul-8}

![Fig. 5 — Joncțiunea PN: purtătorii mobili, zona de golire cu ionii ficși și bariera de potențial sub tensiune directă și inversă](/images/sessions/embedded-hil/m1/fig55_jonctiune_pn.png)
<span class="image-caption">**Fig. 5** — Joncțiunea PN: purtătorii mobili, zona de golire cu ionii ficși și bariera de potențial sub tensiune directă și inversă</span>

### 8.1 Ce se întâmplă când lipești N de P

- **Difuzia:** electronii liberi din N trec în P (unde sunt puțini) și umplu goluri. Golurile din P „trec” în N. E aceeași tendință prin care o picătură de cerneală se întinde în apă.
- **Zona de golire:** lângă graniță, electronii și golurile s-au anihilat reciproc. Rămân doar **ionii ficși**: atomi de fosfor care au pierdut electronul (⊕) pe partea N și atomi de bor care au primit unul (⊖) pe partea P. Zona nu mai are purtători mobili, deci e practic izolatoare.
- **Câmpul și bariera:** ionii ficși creează un **câmp electric** ([Sesiunea 1](/ro/sessions/embedded-hil/session-1)) care împinge electronii înapoi în N. Difuzia continuă până când câmpul o oprește. În echilibru, între cele două părți există o **barieră de potențial**: un „deal” de aproximativ **0,6–0,7 V** pentru siliciu, pe care electronii trebuie să-l urce ca să treacă.

::: details 🔬 De ce nu poți măsura bariera cu voltmetrul

Bariera nu e o sursă de energie: e un echilibru. Când legi firele de măsură, apar potențiale de contact la fiecare îmbinare metal–semiconductor, care o compensează exact; pe bucla închisă, suma e zero (KVL, [Sesiunea 3](/ro/sessions/embedded-hil/session-3)). Voltmetrul pus pe o diodă nealimentată arată 0.

:::

### 8.2 Polarizarea directă și inversă

- **Polarizare directă:** + pe P (**anod**), − pe N (**catod**). Tensiunea externă se opune câmpului intern, „dealul” scade, iar electronii trec în număr tot mai mare. **Curentul crește foarte abrupt** de îndată ce tensiunea se apropie de barieră.
- **Polarizare inversă:** + pe N, − pe P. Tensiunea externă **întărește** câmpul, dealul crește, zona de golire se lărgește. Trece doar un **curent invers** minuscul (nA–µA), până la o tensiune la care izolația zonei cedează: **străpungerea** (inversă).

### 8.3 Dioda

O **diodă** e o joncțiune PN cu două terminale: **anodul (A)**, pe partea P, și **catodul (K)**, pe partea N. În simbol ([Sesiunea 3](/ro/sessions/embedded-hil/session-3)), triunghiul arată **sensul convențional al curentului** permis (de la anod la catod), iar bara e catodul. Pe componentă, catodul e marcat cu o **bandă**.

::: tip 💡 Analogia QualiAdept: supapa de sens (clapeta antiretur)

Apa o poate deschide doar dintr-o parte, și numai dacă împinge cu o presiune minimă (bariera). Din partea cealaltă, clapeta se închide și mai tare. Dacă presiunea inversă devine uriașă, clapeta se rupe: străpungerea.

:::

## Capitolul 9: Caracteristica I–U și tensiunea directă {#capitolul-9}

![Fig. 6 — Stânga: curentul prin diferite diode în funcție de tensiune. Dreapta: aceeași curbă pe scală logaritmică devine aproape o dreaptă](/images/sessions/embedded-hil/m1/fig56_caracteristica.png)
<span class="image-caption">**Fig. 6** — Stânga: curentul prin diferite diode în funcție de tensiune. Dreapta: aceeași curbă pe scală logaritmică devine aproape o dreaptă</span>

**Caracteristica I–U** e graficul curentului prin diodă în funcție de tensiunea pe ea (o funcție, [Sesiunea 1](/ro/sessions/embedded-hil/session-1)). Are un „cot”: sub o anumită tensiune nu trece aproape nimic, peste ea curentul crește vertiginos. Tensiunea de la cot, la un curent dat, se numește **tensiunea directă U_F** (F de la forward).

### 9.1 Ce arată scala logaritmică

Pe o axă de curent logaritmică ([Sesiunea 4](/ro/sessions/embedded-hil/session-4)), curba devine aproape o **dreaptă**. Asta înseamnă că **la fiecare creștere fixă a tensiunii, curentul se înmulțește cu un factor fix**: pentru o joncțiune ideală, **×10 la fiecare ~60 mV** (la temperatura camerei); la diodele reale, de obicei la fiecare 60–120 mV. Curbele de acest fel se numesc **exponențiale**. Formula exactă (ecuația lui Shockley) folosește numărul e și o definim în [Sesiunea 11](/ro/sessions/embedded-hil/session-11), împreună cu exponențiala.

**Trei consecințe practice:**

- **U_F e aproape constantă.** Dacă curentul crește de 100 de ori, U_F crește doar cu ~120–240 mV. De aceea în [Sesiunea 2](/ro/sessions/embedded-hil/session-2) am putut trata U_F-ul LED-ului ca pe o valoare fixă (~2 V).
- **O diodă nu se alimentează direct de la o sursă de tensiune.** O mică creștere de tensiune înseamnă un curent enorm. LED-ul are nevoie de un **rezistor de limitare** ([Sesiunea 2](/ro/sessions/embedded-hil/session-2)), care transformă „tensiunea în plus” în cădere pe rezistor.
- **U_F depinde de curentul de test.** Un aparat care testează dioda la 1 mA și altul care o testează la 0,1 mA dau valori diferite. Datasheet-urile dau U_F mereu „la un curent”.

| Tip de diodă | Ce o face diferită | U_F tipic (orientativ) | Unde o întâlnești |
|---|---|---|---|
| siliciu, de semnal (de ex. 1N4148) | joncțiune PN standard | 0,6–0,7 V | protecții, circuite logice |
| Schottky | joncțiune metal–semiconductor | 0,2–0,4 V | trasee de alimentare, protecție la polaritate inversă |
| Zener | construită să lucreze **în străpungere**, la o tensiune precisă | directă ~0,7 V; inversă = tensiunea Zener | referințe și limitare de tensiune |
| LED roșu | semiconductor cu bandă interzisă mai mare | ~1,8–2,2 V | indicatoare ([Sesiunea 2](/ro/sessions/embedded-hil/session-2)) |
| LED albastru / alb | bandă interzisă și mai mare | ~2,7–3,3 V | indicatoare, iluminat |

::: details 🔬 Pentru curioși: de ce LED-urile au culori și tensiuni diferite

Când un electron „cade” din banda de conducție în banda de valență, energia pierdută poate ieși ca un **foton**, un pachet de lumină. Energia fotonului ≈ banda interzisă a materialului, iar culoarea luminii depinde de energie. **Lungimea de undă λ** („lambda”) e distanța dintre două creste ale undei de lumină (ca perioada sinusului din [Sesiunea 5](/ro/sessions/embedded-hil/session-5), dar în spațiu). Relația practică:

```text
λ (nm) ≈ 1240 / E (eV)
```

Un material cu ~1,9 eV dă λ ≈ 1240 / 1,9 ≈ 650 nm (roșu); unul cu ~2,7 eV dă ≈ 460 nm (albastru). Ca electronul să cadă peste o bandă mai mare, trebuie întâi „urcat” peste ea: de aceea **LED-ul albastru cere o tensiune directă mai mare** decât cel roșu.

:::

### 9.2 Temperatura: U_F scade la cald

La o joncțiune de siliciu, la curent constant, U_F **scade cu aproximativ 2 mV la fiecare grad** (valoare tipică). Explicația vine din secțiunea 6: la cald, mai mulți purtători au energie să treacă bariera, deci e nevoie de mai puțină tensiune pentru același curent. Efectul e atât de regulat încât **senzorii de temperatură integrați** din multe cipuri sunt, de fapt, o joncțiune măsurată.

---

**📘 Partea D — Funcția de diodă pe UT139C**

## Capitolul 10: Ce face aparatul {#capitolul-10}

Pe poziția de diodă, aparatul împinge un curent mic (valoarea nu e publicată în manual; tipic, de ordinul unui miliamper) și **afișează tensiunea** de pe componentă, în volți. Din manual, pentru UT139B/C:

| Ce | Valoare (manual UT139A/B/C) |
|---|---|
| tensiunea de test în gol | ≈ 3,2 V (UT139B/C) |
| valoarea normală pentru o joncțiune de siliciu | 0,5–0,8 V (500–800 mV) |
| diodă întreruptă sau inversată | OL |
| protecție | PTC 600 V; nu aplica peste 60 V DC / 30 V AC |

| Ce citești | Ce înseamnă |
|---|---|
| 0,5–0,8 V într-un sens și OL în celălalt | diodă de siliciu bună; sensul cu valoare: roșu pe **anod** |
| 0,2–0,4 V într-un sens | probabil Schottky |
| OL în ambele sensuri | diodă întreruptă (sau un LED cu U_F peste ce poate da aparatul) |
| ≈ 0 V în ambele sensuri | diodă străpunsă (scurtcircuit) |
| aceeași valoare mică în ambele sensuri | nu e o diodă izolată: măsori în circuit, prin alte componente |

> **🔧 LED-urile pe funcția de diodă**
>
> Cu ~3,2 V tensiune în gol, un LED **roșu** se poate aprinde slab în timpul testului și arată ~1,8–2 V: e chiar un mod rapid de a-i afla polaritatea. Un LED **albastru sau alb** (U_F ~3 V) e la limită: poate arăta o valoare apropiată de 3 V, se poate aprinde foarte slab sau poate da OL. OL la un LED albastru **nu dovedește** că LED-ul e defect.

## Capitolul 11: Semnătura de diodă a unui pin de microcontroler {#capitolul-11}

![Fig. 7 — Stânga: diodele de protecție ESD ale unui pin și cum le „vezi” cu funcția de diodă. Dreapta: U_F scade cu temperatura](/images/sessions/embedded-hil/m1/fig57_protectie_temperatura.png)
<span class="image-caption">**Fig. 7** — Stânga: diodele de protecție ESD ale unui pin și cum le „vezi” cu funcția de diodă. Dreapta: U_F scade cu temperatura</span>

În [Sesiunea 6](/ro/sessions/embedded-hil/session-6) am spus că fiecare pin are **diode de protecție** spre alimentare și spre GND. Cu placa **nealimentată**, sonda **roșie pe GND** și cea **neagră pe pin**, dioda dinspre GND („D_jos”) e polarizată direct, iar aparatul arată o tensiune de joncțiune, de ordinul câtorva sute de milivolți.

**De ce e util:** toți pinii de același tip ai unui cip au structuri de protecție asemănătoare, deci ar trebui să dea **valori asemănătoare**. Un pin care arată **≈ 0** (scurt la GND) sau **OL** (protecție întreruptă), când vecinii lui arată toți ~0,5 V, e un candidat clar pentru un pin deteriorat de ESD sau EOS ([Sesiunea 6](/ro/sessions/embedded-hil/session-6)).

::: danger ⚠️ Capcană

Valorile exacte depind de cip, de ce mai e legat pe placă la pinul respectiv (LED-uri, rezistori, convertorul USB) și de curentul de test al aparatului. Espressif nu publică o „valoare corectă” pentru acest test. Metoda e **comparativă**: între pini similari și față de o placă „golden”, nu față de un prag absolut. Pinii speciali (USB, strapping, pinii legați la Flash/PSRAM) pot da valori diferite fără să fie defecți.

:::

## Capitolul 12: Procedura corectă {#capitolul-12}

- **Circuitul nealimentat**, condensatoarele descărcate (manual). Pe plăci: deconectează cablul USB.
- **Sonda roșie în V/Ω**, neagra în COM. Comutatorul pe Ω, continuitate sau diodă.
- **Verifică sondele în scurt:** sub 0,5 Ω (manual). Notează valoarea pentru corecția rezistențelor mici.
- **La rezistențe mari**, nu atinge ambele capete ale componentei și așteaptă stabilizarea.
- **Pentru o valoare exactă, scoate componenta din circuit** (cel puțin un capăt).
- **La diode:** măsoară în ambele sensuri.

## Capitolul 13: Pe banc și unghiul QA {#capitolul-13}

> **🔧 Pe banc: experimente cu componente din set**
>
> | Experiment | Ce faci | Predicția |
> |---|---|---|
> | 1. Sondele | Ω, vârfurile în scurt; notează valoarea. | 0,1–0,2 Ω (sub 0,5 Ω) |
> | 2. Codul culorilor | Citește banda unui rezistor ([Sesiunea 4](/ro/sessions/embedded-hil/session-4)), apoi măsoară-l fixat în breadboard. | valoarea măsurată în intervalul de toleranță (secțiunea 2 + toleranța benzii) |
> | 3. Degetele | Un rezistor de 1 MΩ: întâi în breadboard, apoi ținut între degete. | în breadboard ~1 MΩ; între degete vizibil mai puțin |
> | 4. Paralelul | Doi rezistori de 10 kΩ în paralel pe breadboard, apoi unul scos. | 5 kΩ, apoi 10 kΩ ([Sesiunea 3](/ro/sessions/embedded-hil/session-3)) |
> | 5. Continuitatea | Un fir DuPont pe continuitate; îndoaie-l ușor la capete. | bip continuu; un bip care se întrerupe = contact slab |
> | 6. LED-ul | Funcția de diodă pe un LED roșu, în ambele sensuri. | ~1,8–2 V (aprindere slabă) într-un sens, OL în celălalt |
> | 7. Temperatura | O diodă de siliciu (dacă ai) sau LED-ul: citește U_F, apoi ține-o 30 s între degete. | U_F scade cu câțiva–15 mV |
> | 8. Pinii (după Modulul 2) | Placa nealimentată; roșu pe GND, negru pe 5–6 GPIO-uri obișnuite. | valori asemănătoare între pini; notează-le ca referință „golden” |

#### 🕵️ Ochiul de Tester

- **Inspecția la recepție a componentelor.** Să măsori un eșantion din fiecare pungă de rezistori înainte de folosire e echivalentul unui test de acceptanță pe datele de intrare. Decizia „conform” se ia cu guard band ([Sesiunea 8](/ro/sessions/embedded-hil/session-8)): un rezistor de 10 kΩ ± 5 % afișat ca 9,98 kΩ dă intervalul [9,88 ; 10,08] kΩ, complet în [9,5 ; 10,5] kΩ, deci e conform.
- **Decalajul de zero e o calibrare a fixture-ului.** Rezistența sondelor scăzută din fiecare citire e același lucru cu scăderea unei linii de bază (baseline) într-un test de performanță: elimini contribuția constantă a instrumentului.
- **Testul de continuitate 3V3–GND e o verificare de precondiții.** Înainte de orice alimentare, după orice modificare de cablaj. Un scurt descoperit acum costă un minut; unul descoperit cu placa alimentată poate costa placa.
- **Semnătura de diodă e un test de regresie fără firmware.** Tabelul de valori pe pini al plăcii golden e „snapshot-ul de referință”. Orice placă nouă sau suspectă (de exemplu după un incident ESD) se compară cu el. Diferențele mari indică o defecțiune hardware înainte să pierzi timp căutând un bug software.

## Capitolul 14: Recapitulare și verificare 🎯 {#capitolul-14}

### 14.1 Recapitulare

| Concept | Ideea în 1 rând | Formula / Valoare UT139C | Unde |
|---|---|---|---|
| Ohmmetrul | divizor cu R_ref cunoscut; raportometric | R_x = R_ref · U_x / U_ref | [Capitolul 1](#capitolul-1) |
| Domenii Ω | fiecare R_ref vede bine în jurul lui | 600 Ω … 60 MΩ; ±(0,8 % + 2) la mijloc | [Capitolul 2](#capitolul-2) |
| Sondele | în serie cu R_x | 0,1–0,2 Ω; verifici dacă ≥ 0,5 Ω | [Capitolul 3](#capitolul-3) |
| Degetele | corpul în paralel cu R_x | contează peste ~100 kΩ | [Capitolul 1](#capitolul-1) |
| În circuit | aparatul vede tot ce e între sonde | rezultat ≤ R_x; circuit nealimentat | [Capitolul 4](#capitolul-4) |
| Continuitatea | da / nu cu sonerie | bip ≤ 10 Ω; liniște > 150 Ω | [Capitolul 5](#capitolul-5) |
| Semiconductor | bandă interzisă mică | Si: 1,12 eV; conduce mai bine la cald | [Capitolul 6](#capitolul-6) |
| Dopare | N: electroni în plus; P: goluri | fosfor (5 e⁻) / bor (3 e⁻) | [Capitolul 7](#capitolul-7) |
| Joncțiunea PN | zona de golire + barieră | ~0,6–0,7 V la siliciu | [Capitolul 8](#capitolul-8) |
| Dioda | conduce de la anod la catod | U_F; ×10 curent la ~60–120 mV | [Capitolul 11](#capitolul-11) |
| LED | foton cu energia benzii | λ (nm) ≈ 1240 / E (eV) | [Capitolul 9](#capitolul-9) |
| Temperatura | U_F scade la cald | ≈ −2 mV/°C (tipic) | [Capitolul 3](#capitolul-3) |
| Funcția de diodă | afișează U_F | test ~3,2 V; Si 0,5–0,8 V; OL invers | [Capitolul 10](#capitolul-10) |
| Semnătura pinilor | diodele de protecție, comparativ | roșu pe GND, negru pe pin, nealimentat | [Capitolul 11](#capitolul-11) |

### 14.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. De ce precizia unui ohmmetru raportometric nu depinde de tensiunea bateriei? [→ răspuns](#raspuns-1)

2\. Măsori un rezistor de 0,47 Ω și aparatul arată 0,62 Ω. Sondele în scurt arată 0,16 Ω. Cât e rezistorul? [→ răspuns](#raspuns-2)

3\. Ții un rezistor de 2,2 MΩ între degete (corpul ≈ 1 MΩ). Ce citești aproximativ? [→ răspuns](#raspuns-3)

4\. Pe o placă, rezistorul de 4,7 kΩ măsurat în circuit arată 3,1 kΩ. Rezistorul e defect? [→ răspuns](#raspuns-4)

5\. Un „scurt” are 60 Ω. Bipăie UT139C pe continuitate? [→ răspuns](#raspuns-5)

6\. De ce un semiconductor conduce mai bine la cald, iar un metal mai prost? [→ răspuns](#raspuns-6)

7\. Ce e un gol și de ce îl tratăm ca pe o sarcină pozitivă? [→ răspuns](#raspuns-7)

8\. Pe funcția de diodă citești 0,58 V cu roșul pe terminalul fără bandă și OL invers. Ce știi? [→ răspuns](#raspuns-8)

9\. Curentul printr-o diodă reală crește de 10 ori la fiecare 110 mV. Dacă la 1 mA ai 0,62 V, cât e U_F la 100 mA? [→ răspuns](#raspuns-9)

10\. Un LED verde are banda interzisă de ~2,3 eV. Ce lungime de undă emite și ce U_F te aștepți să aibă, cel puțin? [→ răspuns](#raspuns-10)

11\. Pe placa nealimentată, 5 pini arată 0,52–0,55 V și unul arată 0,002 V (roșu pe GND, negru pe pin). Ce faci? [→ răspuns](#raspuns-11)

### 14.3 Ce urmează

În [Sesiunea 11: Capacitate, frecvență, factor de umplere, REL, HOLD și MIN/MAX](/ro/sessions/embedded-hil/session-11) folosești direct ce ai învățat aici.

## Capitolul Bonus: Ce nu vede un test de continuitate 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Bipul de continuitate spune un singur lucru: între două puncte există un drum cu rezistență mică. Nu spune dacă piesa e montată în sensul bun, dacă drumul e cel corect sau dacă rezistă la vibrații. În ambele incidente de mai jos, un test static de conductivitate ar fi trecut.
:::

### B.1 Capsula Genesis (8 septembrie 2004)

Misiunea Genesis a colectat aproape trei ani particule din vântul solar și le-a adus spre Pământ într-o capsulă. La reintrare, parașutele nu s-au deschis, iar capsula a lovit solul la viteză mare. O parte importantă din mostre a putut fi totuși recuperată.

Comisia de investigație NASA a stabilit cauza directă: senzorii de accelerație de tip **G-switch** erau montați în **orientare inversată**, conform unui design greșit. Astfel nu puteau simți decelerarea din atmosferă și nu au pornit secvența de deschidere a parașutelor.

Un test în centrifugă, care ar fi verificat direcția senzorilor, fusese planificat, dar a fost înlocuit cu inspecția desenelor. Raportul notează că testul unitar efectuat **nu verifica orientarea, ci doar continuitatea**.

**Legătura cu sesiunea:** dioda are un sens (anod, catod; Capitolele 8–9), iar funcția de continuitate nu îl vede (Capitolul 5). Pentru componentele polarizate, verifici sensul cu funcția de diodă.

**Lecția pentru tester:** Un test de continuitate confirmă că „e legat”, nu că „e legat corect” și nici că „funcționează”. Pentru componentele cu sens (diode, LED-uri, senzori direcționali, conectori polarizați) testul trebuie să verifice explicit sensul.

*Surse:* [NASA, „Genesis Mishap Investigation Board Report”, vol. I (2006)](https://www.nasa.gov/wp-content/uploads/2015/01/149414main_genesis_mib.pdf)

### B.2 Naveta Columbia, misiunea STS-93 (iulie 1999)

La câteva secunde după decolarea navetei Columbia, care ducea pe orbită observatorul Chandra, o fluctuație de alimentare a scos din funcțiune două controlere ale motoarelor principale. Datorită redundanței, naveta a ajuns pe orbită fără să fie nevoie de un abandon.

Investigația a găsit un **scurtcircuit**: izolația Kapton a unui fir din compartimentul de încărcătură se frecase de capul unui șurub cu bavuri, strâns prea tare la o mentenanță cu 4–5 ani înainte. Vibrațiile din zbor au făcut ca firul descoperit să atingă metalul.

Programul navetelor a fost oprit patru luni, pentru inspecția cablajelor tuturor navetelor și pentru măsuri împotriva frecării firelor.

**Legătura cu sesiunea:** rezistența izolației și continuitatea (Capitolele 1 și 5). Un scurtcircuit care apare doar sub vibrații nu se vede la o măsurare statică pe bancul liniștit.

**Lecția pentru tester:** Defectele intermitente apar sub vibrații, căldură sau mișcare. Când verifici cablaje sau lipituri, mișcă firele în timp ce urmărești citirea (cu MIN/MAX, din Sesiunea 11) și inspectează vizual locurile de frecare.

*Surse:* [K. S. Yun, C. Dischinger, T. C. Andrews, „Short Circuits — Missteps in Maintenance and Inspection of Process and Wiring in STS-93”, NASA MSFC (2021)](https://ntrs.nasa.gov/citations/20210011389)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*De ce precizia unui ohmmetru raportometric nu depinde de tensiunea bateriei?*

Aparatul măsoară raportul U_x / U_ref cu același convertor. Dacă U₀ scade, ambele tensiuni scad proporțional și raportul rămâne același. Rezultatul depinde doar de R_ref.

### A.2 Întrebarea 2 {#raspuns-2}

*Măsori un rezistor de 0,47 Ω și aparatul arată 0,62 Ω. Sondele în scurt arată 0,16 Ω. Cât e rezistorul?*

0,62 − 0,16 = **0,46 Ω**, compatibil cu 0,47 Ω.

### A.3 Întrebarea 3 {#raspuns-3}

*Ții un rezistor de 2,2 MΩ între degete (corpul ≈ 1 MΩ). Ce citești aproximativ?*

2,2 ‖ 1 = 2,2 · 1 / 3,2 ≈ **0,69 MΩ**, adică mai puțin de o treime din valoare.

### A.4 Întrebarea 4 {#raspuns-4}

*Pe o placă, rezistorul de 4,7 kΩ măsurat în circuit arată 3,1 kΩ. Rezistorul e defect?*

Nu neapărat. În circuit, aparatul vede R ‖ (restul circuitului), care e mereu ≤ R. Scoate un capăt al rezistorului și măsoară din nou.

### A.5 Întrebarea 5 {#raspuns-5}

*Un „scurt” are 60 Ω. Bipăie UT139C pe continuitate?*

Nu e garantat: între 10 Ω și 150 Ω manualul nu specifică. Bipul e sigur doar sub 10 Ω. Pentru o decizie, treci pe Ω.

### A.6 Întrebarea 6 {#raspuns-6}

*De ce un semiconductor conduce mai bine la cald, iar un metal mai prost?*

La semiconductor, căldura urcă mai mulți electroni peste banda interzisă, deci apar mai mulți purtători. La metal, purtătorii există deja, iar căldura doar intensifică vibrațiile atomilor, deci ciocnirile.

### A.7 Întrebarea 7 {#raspuns-7}

*Ce e un gol și de ce îl tratăm ca pe o sarcină pozitivă?*

Locul unui electron lipsă dintr-o legătură. Când electronii vecini se mută succesiv în el, locul liber se deplasează în sens opus, exact ca o sarcină pozitivă mobilă (analogia scaunului liber).

### A.8 Întrebarea 8 {#raspuns-8}

*Pe funcția de diodă citești 0,58 V cu roșul pe terminalul fără bandă și OL invers. Ce știi?*

E o diodă de siliciu bună. Terminalul pe care era roșul e **anodul**; cel cu bandă e catodul.

### A.9 Întrebarea 9 {#raspuns-9}

*Curentul printr-o diodă reală crește de 10 ori la fiecare 110 mV. Dacă la 1 mA ai 0,62 V, cât e U_F la 100 mA?*

100 mA înseamnă două decade peste 1 mA: 0,62 + 2 × 0,11 = **0,84 V**. U_F crește puțin, deși curentul a crescut de 100 de ori.

### A.10 Întrebarea 10 {#raspuns-10}

*Un LED verde are banda interzisă de ~2,3 eV. Ce lungime de undă emite și ce U_F te aștepți să aibă, cel puțin?*

λ ≈ 1240 / 2,3 ≈ **540 nm** (verde). U_F trebuie să fie cel puțin în jur de **2,3 V**, ca electronii să fie urcați peste bandă.

### A.11 Întrebarea 11 {#raspuns-11}

*Pe placa nealimentată, 5 pini arată 0,52–0,55 V și unul arată 0,002 V (roșu pe GND, negru pe pin). Ce faci?*

Pinul cu 0,002 V e practic scurt la GND: candidat pentru o protecție distrusă (ESD/EOS). Verifici întâi schema plăcii (poate e legat intenționat la GND), apoi compari cu placa golden și marchezi placa ca suspectă.

---

- ⬅️ [Sesiunea 9: Curent: șuntul, burden voltage, siguranțele și consumul ESP32](/ro/sessions/embedded-hil/session-9)
- ➡️ **Sesiunea următoare:** [Sesiunea 11: Capacitate, frecvență, factor de umplere, REL, HOLD și MIN/MAX](/ro/sessions/embedded-hil/session-11)
