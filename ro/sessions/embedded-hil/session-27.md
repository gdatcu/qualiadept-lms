---
title: "Sesiunea 27: ADC din firmware: citirea TP4, zgomotul, medierea și calibrarea"
description: "explici cum măsoară un ADC prin aproximări succesive (SAR); înțelegi rolul referinței, al atenuării și al treptei (LSB);"
---

# Sesiunea 27: ADC din firmware: citirea TP4, zgomotul, medierea și calibrarea

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-27.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-27-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_4_ESP32S3.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 4 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- explici cum măsoară un ADC prin **aproximări succesive** (SAR);
- înțelegi rolul **referinței**, al atenuării și al **treptei** (LSB);
- măsori zgomotul și calculezi cât câștigi prin **mediere** (σ/√N);
- folosești **calibrarea din fabrică** (curve fitting, eFuse) și știi ce nu corectează;
- calculezi cum crește eroarea **prin divizor** și faci **bugetul de eroare**;
- faci o **calibrare în două puncte** pe placă și verifici ADC-ul cu un oracol extern (UT139C).
:::

::: tip 💾 Codul sesiunii
Proiectele din această sesiune (`adc_gpio4`) sunt în depozitul de cod al cursului: [folderul pe GitHub](https://github.com/gdatcu/embedded-hil-lab/tree/main/modul-4-esp32-s3/sesiunea-27) sau [arhiva ZIP](https://github.com/gdatcu/embedded-hil-lab/raw/main/arhive/embedded-hil-sesiunea-27.zip). Tot codul cursului: [github.com/gdatcu/embedded-hil-lab](https://github.com/gdatcu/embedded-hil-lab).
:::

În [Sesiunea 21](/ro/sessions/embedded-hil/session-21) ai proiectat divizorul 56 kΩ / 47 kΩ ca să aduci cei 5 V de la USB în domeniul convertorului analog-numeric (ADC), iar în [Sesiunea 23](/ro/sessions/embedded-hil/session-23) ai măsurat cu UT139C tensiunea de pe nodul lui, TP4. Acum închizi jumperul J3 și lași placa să măsoare singură același nod pe GPIO4. Capitolul răspunde la patru întrebări, în ordine: cum transformă ADC-ul o tensiune într-un număr, de ce același număr nu iese de două ori la rând, cum transformi numărul în volți fără să te păcălești și cât de mult poți avea încredere în rezultat, comparat cu UT139C.

> **📋 Sursa datelor**
>
> **Confirmat (documentația ESP-IDF v6.1, ADC):** citirile unice se fac cu **driverul oneshot**: creezi o unitate (adc_oneshot_new_unit), configurezi canalul cu atenuarea și lățimea în biți (adc_oneshot_config_channel), citești cu **adc_oneshot_read**, care întoarce un **cod brut** și **nu are voie să fie apelată dintr-o rutină de întrerupere**; poate întoarce ESP_ERR_TIMEOUT dacă ADC-ul e ocupat de alt driver; ADC2 e folosit și de Wi-Fi; funcția **adc_oneshot_io_to_channel** găsește unitatea și canalul pentru un pin; componenta e **esp_adc**. **Calibrarea:** referința ADC-ului ESP32-S3 e proiectată la **1 100 mV**, dar variază între **1 000 și 1 200 mV** de la cip la cip; ESP32-S3 folosește schema de calibrare **curve fitting**, bazată pe valori scrise în fabrică în **eFuse**; conversia în mV se face cu **adc_cali_raw_to_voltage**; dacă crearea schemei întoarce ESP_ERR_NOT_SUPPORTED, biții eFuse lipsesc; Espressif recomandă un condensator de **100 nF** la pin și **medierea mai multor citiri** împotriva zgomotului. **Din fișa tehnică (rezumat public, [Sesiunea 21](/ro/sessions/embedded-hil/session-21)):** cu atenuarea de 12 dB, domeniul e **0–2 900 mV**, cu eroare totală **±50 mV** după calibrare; neliniaritatea DNL ±4 LSB, INL ±8 LSB; ADC1 pe GPIO1–10 (GPIO4 = ADC1, canalul 3). **Ilustrativ:** zgomotul (σ ≈ 6 coduri), forma curbelor de eroare, valorile „măsurate” din exemple, bugetul de eroare cu cifrele lui. Programul C se compilează fără erori și fără avertismente cu ESP-IDF v6.1.1 pentru esp32s3 (verificat automat pe GitHub Actions, la fiecare modificare a codului); scriptul Python a fost verificat pe date simulate. Pe placa reală nu a rulat încă.

**🆕 Concepte noi:** conversia prin aproximări succesive (SAR) · tensiunea de referință și împrăștierea ei de la cip la cip · atenuarea ca domeniu de măsură · rezoluția: codul, LSB-ul · cuantizarea și eroarea de ±½ LSB · zgomotul la citire și distribuția lui · medierea și legea σ / √N · zgomotul lent, pe care medierea nu-l elimină · calibrarea din fabrică (eFuse, curve fitting) · neliniaritatea și capetele domeniului · saturarea · amplificarea erorii prin divizor (1/k) · bugetul de eroare · compatibilitatea a două măsurători cu incertitudini · calibrarea în două puncte, aplicată pe placă · driverul ADC: unitate, canal, citire, calibrare · verificarea pin → canal din program · testul mutant pe o constantă

> 💡 Știai că? Această sesiune este **Capitolul 4.4** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

---

**📘 Partea A — Cum măsoară ADC-ul**

## Capitolul 1: Aproximările succesive (SAR) {#capitolul-1}

![Fig. 1 — Conversia SAR pentru 2,30 V: 12 pași, fiecare păstrează sau respinge un bit (referință ideală de 3,1 V)](/images/sessions/embedded-hil/m4/fig156_sar.png)
<span class="image-caption">**Fig. 1** — Conversia SAR pentru 2,30 V: 12 pași, fiecare păstrează sau respinge un bit (referință ideală de 3,1 V)</span>

ADC-ul din ESP32-S3 e de tipul **SAR** (successive approximation register, „registru de aproximări succesive”). Are în interior un **comparator** (un circuit care spune doar „mai mare” sau „mai mic”) și un mic convertor invers, care poate produce orice tensiune dintr-un cod de 12 biți. Conversia are 12 pași:

- încearcă bitul cel mai mare (b11, adică jumătate din domeniu): dacă tensiunea încercată nu depășește intrarea, bitul rămâne 1, altfel devine 0;
- trece la bitul următor (un sfert din domeniu), adăugat peste ce a păstrat;
- și tot așa, până la bitul cel mai mic (b0).

După 12 comparații, codul păstrat e cel mai mare număr a cărui tensiune nu depășește intrarea. Pentru 2,30 V, cu o referință ideală de 3,1 V, iese **3 038**.

::: tip 💡 Analogia QualiAdept: balanța cu greutăți și ghicitul numărului

Ai o balanță și greutăți de 2 048 g, 1 024 g, 512 g … 1 g. Pui pe talger obiectul necunoscut și încerci întâi greutatea cea mai mare: dacă balanța nu se înclină spre ea, o lași; dacă se înclină, o iei înapoi. Apoi încerci următoarea, și tot așa. După 12 greutăți știi masa la un gram. E același lucru cu jocul „mă gândesc la un număr între 0 și 4 095”: cu întrebarea „e mai mare decât jumătatea?” înjumătățești intervalul, iar 12 întrebări sunt suficiente, pentru că 2¹² = 4 096.

:::

## Capitolul 2: Referința: rigla cu care măsoară ADC-ul {#capitolul-2}

Comparatorul compară intrarea cu fracțiuni dintr-o **tensiune de referință** internă. Codul înseamnă „intrarea e atâtea 4 096-imi din referință”. Dacă referința e greșită, toate rezultatele sunt greșite **în aceeași proporție**. Documentația Espressif spune că referința ESP32-S3 e proiectată la 1 100 mV, dar variază între 1 000 și 1 200 mV de la cip la cip: până la **±9 %**.

::: tip 💡 Analogia QualiAdept: metrul de croitorie întins

Un metru de croitorie din pânză, întins cu 9 %, are gradațiile mai rare. Tot ce măsori cu el pare mai scurt cu 9 %, iar măsurătorile sunt perfect repetabile: greșesc mereu la fel. Repetarea nu te ajută; doar compararea cu un metru etalon îți arată eroarea. Calibrarea ADC-ului e compararea cu etalonul.

:::

### 2.1 Atenuarea: alegi domeniul

Referința e mică (~1,1 V), dar tu vrei să măsori până la ~2,9 V. Înainte de comparator, un divizor intern reglabil (**atenuarea**) micșorează intrarea. Cu **ADC_ATTEN_DB_12**, domeniul util e cel mai larg (0–2 900 mV în fișă), cu eroare totală ±50 mV după calibrare. Cu atenuări mai mici, domeniul e mai îngust, dar erorile sunt mai mici (de exemplu 0–850 mV cu ±5 mV la 0 dB).

::: tip 💡 Analogia QualiAdept: cântarul de bucătărie și cântarul de baie

Cântarul de bucătărie măsoară până la 5 kg, cu precizie de un gram. Cântarul de baie măsoară până la 150 kg, dar cu precizie de 100 g. Nu există un cântar cu domeniu mare și precizie mare la același preț. Atenuarea alege ce cântar folosești: pentru TP4 (~2,3 V) îți trebuie „cântarul de baie”.

:::

::: info 🧠 Unde stă TP4 în domeniu

TP4 ≈ 2,30 V e la ~79 % din domeniul de 2,9 V: suficient de sus ca să folosească bine rezoluția, suficient de departe de capăt ca să nu atingă zona de neliniaritate și saturare (secțiunea 5). Exact pentru asta a ales scriptul din [Sesiunea 21](/ro/sessions/embedded-hil/session-21) marja de 10 %.

:::

## Capitolul 3: Rezoluția: treptele {#capitolul-3}

![Fig. 2 — Stânga: ieșirea ADC-ului e o scară cu trepte întregi. Dreapta: eroarea de rotunjire, între −½ și +½ LSB](/images/sessions/embedded-hil/m4/fig157_cuantizare.png)
<span class="image-caption">**Fig. 2** — Stânga: ieșirea ADC-ului e o scară cu trepte întregi. Dreapta: eroarea de rotunjire, între −½ și +½ LSB</span>

ADC-ul nu poate da 3 038,4: dă doar numere întregi. Fiecare treaptă de cod e un **LSB** (cel mai mic bit, [Sesiunea 21](/ro/sessions/embedded-hil/session-21)):

```text
LSB = domeniu / 2¹² = 3 100 mV / 4 096 ≈ 0,76 mV
```

Rotunjirea la cea mai apropiată treaptă produce o eroare de cel mult **±½ LSB ≈ ±0,38 mV**, numită **eroare de cuantizare**. Dacă tensiunea „cade” la întâmplare între trepte, eroarea se distribuie uniform, iar abaterea ei standard ([Sesiunea 12](/ro/sessions/embedded-hil/session-12)) e:

```text
σ_q = LSB / √12 ≈ 0,76 / 3,46 ≈ 0,22 mV
```

::: tip 💡 Analogia QualiAdept: prețurile rotunjite la 5 bani

Dacă magazinul rotunjește fiecare preț la cel mai apropiat multiplu de 5 bani, greșește cu cel mult 2,5 bani la un produs. Rotunjirea e o eroare mică, cunoscută și inevitabilă. Problema reală e alta: dacă prețurile de pe raft sunt greșite cu 10 %, rotunjirea la 5 bani e cea mai mică grijă. La ADC, cuantizarea (0,4 mV) e de peste 100 de ori mai mică decât eroarea totală (±50 mV).

:::

---

**📘 Partea B — Zgomotul și medierea**

## Capitolul 4: Același nod, alt număr la fiecare citire {#capitolul-4}

![Fig. 3 — Stânga: 4 000 de citiri ale aceleiași tensiuni (ilustrativ). Dreapta: abaterea standard a mediei scade cu √N](/images/sessions/embedded-hil/m4/fig158_mediere.png)
<span class="image-caption">**Fig. 3** — Stânga: 4 000 de citiri ale aceleiași tensiuni (ilustrativ). Dreapta: abaterea standard a mediei scade cu √N</span>

Dacă citești de 4 000 de ori aceeași tensiune, nu obții 4 000 de coduri identice, ci o **distribuție** în jurul unei valori, de câțiva LSB lățime (ilustrativ σ ≈ 6 coduri ≈ 4,5 mV). Zgomotul vine din comparator, din alimentarea cipului ([Sesiunea 22](/ro/sessions/embedded-hil/session-22)), din cuplajele parazite ale firelor ([Sesiunea 19](/ro/sessions/embedded-hil/session-19)) și din sarcina condensatorului de eșantionare ([Sesiunea 21](/ro/sessions/embedded-hil/session-21)).

::: tip 💡 Analogia QualiAdept: mâna care tremură când citești termometrul

Dacă ții un termometru cu mâna care tremură puțin, fiecare privire îți arată o valoare ușor diferită, în jurul celei adevărate. Nu termometrul e stricat: citirea are o mică împrăștiere. Dacă privești de multe ori și faci media, ajungi foarte aproape de valoarea adevărată.

:::

### 4.1 Medierea: σ / √N

Din [Sesiunea 12](/ro/sessions/embedded-hil/session-12): media a N citiri independente are abaterea standard de √N ori mai mică decât o citire:

```text
σ_medie = σ / √N
```

Cu σ = 6 coduri: N = 4 → 3 coduri; N = 16 → 1,5; **N = 64 → 0,75 coduri** (~0,57 mV). Figura din dreapta arată simularea: punctele măsurate stau pe dreapta teoretică. Prețul medierii e timpul: 64 de citiri durează mai mult decât una (în programul nostru, câteva milisecunde la fiecare 500 ms, neglijabil).

::: tip 💡 Analogia QualiAdept: sondajul de opinie

Un singur om întrebat pe stradă nu-ți spune ce crede orașul. O sută de oameni îți spun destul de bine, o mie și mai bine. Dar ca să înjumătățești eroarea sondajului trebuie să întrebi de patru ori mai mulți oameni, nu de două ori. Asta e √N.

:::

### 4.2 Când medierea nu ajută

Legea σ / √N cere citiri **independente**. Zgomotul lent, de exemplu cel de 50 Hz cuplat de la rețea în firele lungi ([Sesiunea 22](/ro/sessions/embedded-hil/session-22)), se schimbă puțin între citiri apropiate: 64 de citiri făcute în câteva milisecunde „văd” aproape aceeași fază a lui. Le poți medi oricât, nu dispare. Îl recunoști în rezultatele programului: abaterea **dintre rapoarte succesive** e mult mai mare decât σ din interiorul unui raport împărțit la √64.

::: tip 💡 Analogia QualiAdept: media temperaturilor din același minut

Dacă măsori temperatura de 64 de ori în același minut, la prânz, media îți spune foarte precis cât e la prânz, nu cât e media zilei. Variația zi–noapte e prea lentă ca să fie mediată de citiri atât de apropiate. Ca s-o elimini, citirile trebuie împrăștiate pe toată ziua, sau trebuie filtrată la sursă.

:::

> **🔧 Remediile pentru zgomotul lent**
>
> Condensatorul de 100 nF de la TP4 ([Sesiunea 21](/ro/sessions/embedded-hil/session-21)) formează cu R_Th ≈ 25,6 kΩ un filtru trece-jos cu f_c = 1 / (2π · 25 600 × 100 · 10⁻⁹) ≈ 62 Hz: atenuează și 50 Hz, nu doar zgomotul rapid. Firele divizorului scurte și culcate pe placă, cu masa în stea ([Sesiunea 22](/ro/sessions/embedded-hil/session-22)), reduc cuplajul de la început. Abia apoi contează medierea.

---

**📘 Partea C — De la cod la volți**

## Capitolul 5: Calibrarea din fabrică {#capitolul-5}

![Fig. 4 — Eroarea formulei simple față de calibrarea din fabrică, de-a lungul domeniului (curbe ilustrative)](/images/sessions/embedded-hil/m4/fig159_calibrare.png)
<span class="image-caption">**Fig. 4** — Eroarea formulei simple față de calibrarea din fabrică, de-a lungul domeniului (curbe ilustrative)</span>

Formula „din carte”, V = cod × 3 100 / 4 095, presupune o referință ideală și o scară perfect liniară. Pe cipul tău, referința poate fi oriunde între 1 000 și 1 200 mV, iar scara se curbează la capete. Rezultatul poate greși cu zeci sau sute de milivolți.

De aceea, la fabricarea fiecărui modul, Espressif măsoară câteva puncte de referință și le scrie în **eFuse**: o memorie mică din cip, care se poate scrie o singură dată. Schema de calibrare **curve fitting** din ESP-IDF citește aceste valori și construiește o curbă de corecție specifică cipului tău. Funcția adc_cali_raw_to_voltage aplică această curbă și întoarce direct milivolți.

::: tip 💡 Analogia QualiAdept: fișa de corecție lipită pe cântar

Imaginează-ți că fiecare cântar iese din fabrică cu o fișă lipită dedesubt: „la 1 kg arăt 1 012 g, la 5 kg arăt 5 031 g”. Fișa e scrisă o singură dată, la fabrică, pentru exact acel cântar. Calibrarea din fabrică e fișa lipită pe cipul tău; ESP-IDF o citește și corectează automat.

:::

::: danger ⚠️ Dacă eFuse lipsește

Dacă crearea schemei de calibrare eșuează (ESP_ERR_NOT_SUPPORTED), cipul nu are datele din fabrică. Programul nostru scrie atunci „CALI,0” și raportează mV = −1, ca să nu dea un rezultat care pare bun. Pe module Espressif originale, datele ar trebui să existe; pe module de proveniență necunoscută, linia CALI e prima verificare.

:::

### 5.1 Neliniaritatea și capetele domeniului

Fișa dă o neliniaritate integrală de ±8 LSB: chiar și după calibrare, scara nu e o dreaptă perfectă, iar abaterile sunt cele mai mari spre capete. Lângă 0 V și lângă limita de sus, rezultatele sunt cele mai puțin de încredere.

::: tip 💡 Analogia QualiAdept: vitezometrul mașinii

Vitezometrul e cel mai precis în zona de mijloc, unde conduci de obicei. La 5 km/h acul abia se mișcă, iar la viteza maximă nimeni nu l-a verificat. Un ADC se folosește la fel: în mijlocul domeniului, nu lipit de capete.

:::

### 5.2 Saturarea

Peste limita de sus a domeniului, ADC-ul dă codul maxim (4 095) **pentru orice tensiune**: 3,0 V, 3,2 V și 3,3 V arată la fel. Fenomenul se numește **saturare**. O citire saturată nu e o valoare, e un semnal că ai ieșit din domeniu.

::: tip 💡 Analogia QualiAdept: termometrul cu scala terminată

Un termometru de cameră gradat până la 50 °C, pus într-un cuptor, arată „50”, iar coloana stă lipită de capăt. Nu înseamnă că în cuptor sunt 50 de grade: înseamnă „cel puțin 50, nu știu cât”. Un cod de 4 095 se interpretează la fel.

:::

## Capitolul 6: Prin divizor, eroarea crește {#capitolul-6}

ADC-ul măsoară tensiunea la pin, dar pe tine te interesează tensiunea de intrare a divizorului (5 V de la USB). Programul împarte la k = R2 / (R1 + R2) ≈ 0,456. Orice eroare de la pin se împarte și ea la k, deci **crește de 1/k ≈ 2,19 ori**:

```text
ΔV_in = ΔV_pin / k        ±50 mV la pin → ±50 / 0,456 ≈ ±110 mV la intrare
```

::: tip 💡 Analogia QualiAdept: harta la scară

Pe o hartă la scara 1:2, o greșeală de 1 mm pe hârtie înseamnă 2 mm pe teren. Divizorul e harta: tu măsori pe hârtie (la pin) și înmulțești cu scara ca să afli terenul (intrarea). Odată cu distanța, înmulțești și greșeala.

:::

## Capitolul 7: Bugetul de eroare {#capitolul-7}

![Fig. 5 — Contribuțiile la eroarea lui V(5V) măsurat prin divizor (cifre ilustrative, scară logaritmică)](/images/sessions/embedded-hil/m4/fig160_buget.png)
<span class="image-caption">**Fig. 5** — Contribuțiile la eroarea lui V(5V) măsurat prin divizor (cifre ilustrative, scară logaritmică)</span>

Ca să știi cât de bun e rezultatul, aduni toate sursele de eroare, ca un buget. Pentru V(5V) măsurat prin divizor (cifre de ordin de mărime):

| Sursa | La pin | La intrare (× 1/k) | Cum o reduci |
|---|---|---|---|
| cuantizarea (±½ LSB) | ±0,4 mV | ±0,8 mV | nu e nevoie |
| zgomotul, după N = 64 | ~0,5 mV | ~1,1 mV | mai multe citiri, 100 nF, fire scurte |
| ADC-ul, după calibrarea din fabrică | ±50 mV | ±110 mV | calibrarea în două puncte (secțiunea 8) |
| toleranța raportului k (1 % + 1 %) | — | ±55 mV (1,1 %) | R1, R2 măsurați, nu marcați ([Sesiunea 20](/ro/sessions/embedded-hil/session-20)); calibrarea în două puncte |
| referința (UT139C, la calibrare) | — | ±38 mV la 5 V | un aparat mai precis |

Concluzia din buget: cuantizarea și zgomotul (după mediere) sunt neglijabile. Eroarea e dominată de ADC și de raportul divizorului, ambele **erori fixe**, care se repetă identic la fiecare citire. Iar erorile fixe se pot măsura și scădea.

::: tip 💡 Analogia QualiAdept: bugetul familiei

Dacă vrei să economisești, nu începi cu cafeaua de 5 lei, ci cu chiria de 2 000. Bugetul de eroare îți arată unde e „chiria”: aici, eroarea fixă a ADC-ului și a divizorului. Să mediezi 1 000 de citiri în loc de 64 ar fi o economie la cafea.

:::

## Capitolul 8: Calibrarea în două puncte, pe placă {#capitolul-8}

Din [Sesiunea 21](/ro/sessions/embedded-hil/session-21): o relație liniară e fixată de două puncte. Aplici la intrarea divizorului două tensiuni cunoscute, măsurate cu UT139C, notezi media codurilor brute pentru fiecare și tragi dreapta:

```text
panta = (V_B − V_A) / (cod_B − cod_A)        offset = V_A − panta · cod_A        V_in = panta · cod + offset
```

Cele două tensiuni le ai pe placă: **3V3** și **5V**. Procedura:

- USB deconectat, muți capătul de sus al lui R1 de pe firul de 5 V pe șina 3V3; USB conectat; măsori V(3V3) cu UT139C și notezi media codurilor (brut_medie) din consolă;
- USB deconectat, readuci R1 pe firul de 5 V; USB conectat; măsori V(5V) pe TP2 și notezi media codurilor;
- calculezi panta și offset-ul cu funcția calibrare_2p din script (secțiunea 10).

::: tip 💡 Analogia QualiAdept: termometrul cu gheață și apă fiartă (din nou)

Aceeași idee ca în [Sesiunea 21](/ro/sessions/embedded-hil/session-21), acum aplicată: două puncte cunoscute fixează scara. Calibrarea înghite într-o singură dreaptă și referința cipului, și raportul real al divizorului: nu mai trebuie să le știi separat. Rămâne doar eroarea etalonului (UT139C) și neliniaritatea dintre cele două puncte.

:::

::: danger ⚠️ Calibrarea e valabilă doar în condițiile ei

Dreapta e bună între cele două puncte (≈ 1,5 V și 2,3 V la pin) și pentru exact acest divizor, această placă și această atenuare. Dacă schimbi un rezistor, placa sau atenuarea, refaci calibrarea. Iar în afara intervalului dintre puncte (extrapolare), eroarea crește. Între pași, după ce muți firul, aștepți măcar 5τ = 5 × R_Th × C ≈ 5 × 2,6 ms ≈ 13 ms ca nodul să se stabilizeze (programul raportează abia după 500 ms, deci e în regulă).

:::

---

**📘 Partea D — Programul și bancul**

## Capitolul 9: Programul {#capitolul-9}

Programul face, la fiecare 500 ms, 64 de citiri pe GPIO4, calculează media și abaterea standard a codurilor, le transformă în milivolți cu calibrarea din fabrică și împarte la k ca să afle tensiunea de intrare. La pornire scrie două linii de diagnostic: **CFG** (pinul, unitatea și canalul găsite de driver) și **CALI** (1 dacă există calibrarea din fabrică). Linia de date are forma **ADC,n,cod_mediu,σ_cod,mV_pin,mV_intrare**. Copiabil, în main/main.c:

```text
#include <stdio.h>
#include <math.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_adc/adc_oneshot.h"
#include "esp_adc/adc_cali.h"
#include "esp_adc/adc_cali_scheme.h"

#define ADC_GPIO     4          // TP4 prin J3 (ramura C din 3.5)
#define N_CITIRI     64         // cate citiri mediem la fiecare raport
#define PERIOADA_MS  500
#define R1_OHM       56000.0f   // pune aici valorile MASURATE pe covor (3.2)
#define R2_OHM       47000.0f

void app_main(void)
{
    adc_unit_t unit;
    adc_channel_t canal;
    ESP_ERROR_CHECK(adc_oneshot_io_to_channel(ADC_GPIO, &unit, &canal));
    printf("CFG,%d,%d,%d\n", ADC_GPIO, (int)unit + 1, (int)canal);   // asteptat: CFG,4,1,3

    adc_oneshot_unit_handle_t adc;
    adc_oneshot_unit_init_cfg_t ucfg = { .unit_id = unit };
    ESP_ERROR_CHECK(adc_oneshot_new_unit(&ucfg, &adc));

    adc_oneshot_chan_cfg_t ccfg = {
        .atten = ADC_ATTEN_DB_12,             // domeniul cel mai larg (~0 ... 2,9-3,1 V)
        .bitwidth = ADC_BITWIDTH_DEFAULT,     // 12 biti
    };
    ESP_ERROR_CHECK(adc_oneshot_config_channel(adc, canal, &ccfg));

    adc_cali_handle_t cali = NULL;
    adc_cali_curve_fitting_config_t kcfg = {
        .unit_id = unit, .chan = canal, .atten = ADC_ATTEN_DB_12, .bitwidth = ADC_BITWIDTH_DEFAULT,
    };
    int are_cali = (adc_cali_create_scheme_curve_fitting(&kcfg, &cali) == ESP_OK);
    printf("CALI,%d\n", are_cali);           // 1 = calibrarea din fabrica (eFuse) e disponibila

    const float k = R2_OHM / (R1_OHM + R2_OHM);
    uint32_t n = 0;
    while (1) {
        int64_t suma = 0, suma_p = 0;
        for (int i = 0; i < N_CITIRI; i++) {
            int brut;
            ESP_ERROR_CHECK(adc_oneshot_read(adc, canal, &brut));
            suma += brut;
            suma_p += (int64_t)brut * brut;
        }
        float medie = (float)suma / N_CITIRI;
        float sigma = sqrtf((float)suma_p / N_CITIRI - medie * medie);
        int mv_pin = -1;
        if (are_cali) {
            ESP_ERROR_CHECK(adc_cali_raw_to_voltage(cali, (int)lroundf(medie), &mv_pin));
        }
        float mv_in = (mv_pin >= 0) ? mv_pin / k : -1.0f;
        printf("ADC,%lu,%.2f,%.2f,%d,%.0f\n", (unsigned long)n++, medie, sigma, mv_pin, mv_in);
        vTaskDelay(pdMS_TO_TICKS(PERIOADA_MS));
    }
}
```

*CMakeLists.txt (rădăcina proiectului adc_gpio4):*

```text
cmake_minimum_required(VERSION 3.16)
include($ENV{IDF_PATH}/tools/cmake/project.cmake)
project(adc_gpio4)
```

*main/CMakeLists.txt:*

```text
idf_component_register(SRCS "main.c"
                       INCLUDE_DIRS "."
                       REQUIRES esp_adc)
```

| Rândul | Ce face | Analogia |
|---|---|---|
| adc_oneshot_io_to_channel(ADC_GPIO, …) | întreabă driverul ce unitate și ce canal are GPIO4, în loc să le scrii de mână | cauți adresa în cartea de telefon în loc s-o ții minte |
| printf("CFG,…") | raportează ce a găsit: aștepți CFG,4,1,3 | repeți adresa cu voce tare, ca s-o confirme altcineva |
| .atten = ADC_ATTEN_DB_12 | domeniul cel mai larg | cântarul de baie |
| adc_cali_create_scheme_curve_fitting | citește din eFuse fișa de corecție a cipului | fișa lipită pe cântar |
| suma, suma_p | adună citirile și pătratele lor: din ele ies media și σ | nota medie și cât de împrăștiate sunt notele |
| ESP_ERROR_CHECK(…) | oprește programul cu un mesaj clar dacă un apel eșuează | alarma care sună în loc să mergi mai departe cu o greșeală |
| mv_pin / k | trece de la tensiunea pinului la tensiunea de intrare | înmulțești distanța de pe hartă cu scara |

::: info 🧠 De ce nu scrii „canalul 3” direct

Ai putea scrie ADC_CHANNEL_3 în cod: e corect pentru GPIO4 pe ESP32-S3. Dar dacă muți divizorul pe alt pin sau compilezi pentru alt cip, numărul canalului se schimbă, iar programul citește liniștit alt pin. Întrebând driverul și afișând rezultatul (CFG), transformi o presupunere ascunsă într-o aserțiune vizibilă.

:::

### 9.1 Ordinea de montaj

Ca în [Sesiunea 26](/ro/sessions/embedded-hil/session-26): întâi scrii programul cu J3 **deschis**, apoi USB jos, închizi J3 (bip de la TP4 la GPIO4, nu la vecini), USB sus. Înainte să închizi J3 notezi TP4 măsurat cu UT139C: după închidere îl măsori din nou, ca să vezi dacă pinul încarcă nodul.

## Capitolul 10: Scriptul de verificare {#capitolul-10}

Scriptul (copiabil, pyserial) îți cere valorile măsurate cu UT139C pentru TP4 și TP2, citește 10 secunde de linii ADC și compară cele două estimări. Nu întreabă „sunt egale?”, ci **„sunt compatibile?”**: două măsurători ale aceleiași mărimi sunt compatibile dacă diferența lor e mai mică decât suma incertitudinilor lor.

```python
import statistics, time
import serial  # pyserial

PORT, BAUD = "COM5", 115200
K = 47000 / (56000 + 47000)        # aceleasi valori ca R1_OHM, R2_OHM din main.c
U_ADC_MV = 50                      # eroarea totala din fisa, la pin, dupa calibrare

def u_dcv(v):                      # UT139C pe DCV, conservator: +-(0,7 % + 3 digiti) (1.6)
    return 0.007 * abs(v) + 0.003

def citeste(port, baud, durata_s):
    s = serial.Serial()
    s.port, s.baudrate, s.timeout = port, baud, 0.2
    s.dtr = s.rts = False          # fara auto-reset (4.1)
    s.open()
    linii, t_fin = [], time.monotonic() + durata_s
    try:
        while time.monotonic() < t_fin:
            l = s.readline().decode(errors="replace").strip()
            if l.startswith(("ADC,", "CFG,", "CALI,")):
                linii.append(l)
    finally:
        s.close()
    return linii

def rezumat(linii):
    adc = [l.split(",") for l in linii if l.startswith("ADC,")]
    brut = [float(c[2]) for c in adc]
    mv_pin = [int(c[4]) for c in adc if int(c[4]) >= 0]
    return {
        "rapoarte": len(adc),
        "brut_medie": statistics.mean(brut),
        "brut_sigma_intre_rapoarte": statistics.pstdev(brut),
        "sigma_in_raport": statistics.mean(float(c[3]) for c in adc),
        "mv_pin": statistics.mean(mv_pin) if mv_pin else None,
    }

def verdict(adc_v, ref_v, u_adc, u_ref):
    """Doua estimari ale aceleiasi tensiuni sunt compatibile daca diferenta < suma incertitudinilor."""
    return "COMPATIBIL" if abs(adc_v - ref_v) <= u_adc + u_ref else "INCOMPATIBIL"

def calibrare_2p(brut_a, v_a, brut_b, v_b):
    """Dreapta V_in = panta * brut + offset, din doua tensiuni de intrare cunoscute (3.3)."""
    panta = (v_b - v_a) / (brut_b - brut_a)
    return panta, v_a - panta * brut_a

if __name__ == "__main__":
    v_tp4 = float(input("TP4 masurat cu UT139C (V): "))
    v_5v = float(input("V(5V) masurat cu UT139C pe TP2 (V): "))
    r = rezumat(citeste(PORT, BAUD, 10))
    for cheie, val in r.items():
        print(f"{cheie:>26}: {val}")
    if r["mv_pin"] is not None:
        pin_v = r["mv_pin"] / 1000
        print("pin  :", f"{pin_v:.3f} V vs {v_tp4:.3f} V ->", verdict(pin_v, v_tp4, U_ADC_MV / 1000, u_dcv(v_tp4)))
        print("intr.:", f"{pin_v / K:.3f} V vs {v_5v:.3f} V ->",
              verdict(pin_v / K, v_5v, U_ADC_MV / 1000 / K + v_5v * 0.011, u_dcv(v_5v)))
```

*Verificat pe date simulate: 20 de rapoarte, cod mediu 2 959,6, σ în raport ≈ 5,9 coduri, σ între rapoarte ≈ 1,0 cod; pinul 2,290 V față de 2,298 V și intrarea 5,018 V față de 5,050 V → COMPATIBIL pentru ambele. Calibrarea în două puncte cu valorile din [Sesiunea 21](/ro/sessions/embedded-hil/session-21): panta 1,578 mV pe cod, offset −14 mV.*

::: tip 💡 Analogia QualiAdept: două ceasuri de mână

Ceasul tău arată 10:02, al prietenului 10:00. Sunt „greșite”? Dacă fiecare poate merge cu ±2 minute, diferența de 2 minute e perfect normală: ceasurile sunt compatibile. Dacă diferența ar fi 10 minute, unul dintre ele e clar greșit. Compatibilitatea se judecă față de incertitudini, nu față de zero.

:::

![Fig. 6 — Patru estimări ale aceleiași tensiuni V(5V), fiecare cu incertitudinea ei (valori ilustrative)](/images/sessions/embedded-hil/m4/fig161_comparatie.png)
<span class="image-caption">**Fig. 6** — Patru estimări ale aceleiași tensiuni V(5V), fiecare cu incertitudinea ei (valori ilustrative)</span>

## Capitolul 11: Pe banc {#capitolul-11}

> **🔧 Pe banc: predicții înainte de măsurare**
>
> | Test | Ce faci | Predicție (scrie-o înainte) | Ce notezi |
> |---|---|---|---|
> | 1. Diagnosticul | scrii programul cu J3 deschis, apoi închizi J3 (USB jos, bip), monitor | CFG,4,1,3 și CALI,1; mV_pin ≈ TP4 | cele două linii; dacă CALI,0, o notezi ca defect de modul |
> | 2. Încărcarea de către pin | TP4 cu UT139C înainte și după închiderea lui J3 | diferență de câțiva mV cel mult, sub incertitudinea aparatului | ambele valori; verdictul (probabil neconcludent) |
> | 3. Compatibilitatea | scriptul, cu TP4 și TP2 măsurate chiar înainte | pinul și intrarea: COMPATIBIL | cele patru valori și verdictele |
> | 4. Zgomotul | N_CITIRI = 1, apoi 64; apoi 64 fără condensatorul de 100 nF (dacă l-ai montat) | σ între rapoarte scade ~8× de la 1 la 64; fără 100 nF crește | σ în raport și σ între rapoarte pentru fiecare caz |
> | 5. Calibrarea în două puncte | procedura din secțiunea 8; aplici panta și offset-ul pe brut_medie | eroarea față de TP2 scade aproape la incertitudinea UT139C | cele două puncte, panta, offset-ul, rezultatul nou |
> | 6. Testul mutant | R1_OHM = 47000 în program (greșit intenționat), recompilezi, scriptul | intrarea iese cu ~9 % prea mică → INCOMPATIBIL | diferența; apoi revii la valoarea corectă |
> | 7. Saturarea | USB jos, scoți R2 și muți R1 pe 3V3 (pinul vede 3,3 V prin 56 kΩ), USB sus | cod mediu ≈ 4 095, σ ≈ 0; mV_pin blocat la maximul calibrării | codul și mV; apoi refaci divizorul |

::: danger ⚠️ Capcană

La testul 7, pinul primește 3,3 V, adică tensiunea de alimentare a cipului: e la limita permisă, nu peste ea, iar rezistorul de 56 kΩ limitează orice curent la zeci de microamperi. Nu aplici niciodată pe pin 5 V direct, nici prin rezistor: dioda de protecție ar duce curentul în alimentarea cipului (alimentarea inversă din [Sesiunea 23](/ro/sessions/embedded-hil/session-23)).

:::

::: info 🧠 σ în raport față de σ între rapoarte

Programul îți dă două măsuri ale zgomotului. Dacă σ între rapoarte ≈ σ în raport / √64, zgomotul e „alb”, iar medierea face exact ce promite. Dacă σ între rapoarte e mult mai mare, ai zgomot lent sau o derivă (temperatură, 50 Hz, o alimentare care se schimbă). E un diagnostic gratuit, din datele pe care le ai deja.

:::

## Capitolul 12: Unghiul QA {#capitolul-12}

#### 🕵️ Ochiul de Tester

- **„Compatibil”, nu „egal”.** O aserțiune de tipul assertEquals(5.05, v) pe o mărime fizică e greșită din principiu: două măsurători corecte nu dau niciodată același număr. Testul corect compară diferența cu suma incertitudinilor (o aserțiune cu toleranță justificată, nu aleasă „să treacă”).
- **Rezoluția nu e precizie, din nou.** Codul are 12 biți și se afișează cu zecimale, dar eroarea e de 65 de ori mai mare decât un LSB. Un raport de test care dă 5,0183 V fără incertitudine sugerează o precizie care nu există, ca un timp de răspuns raportat în nanosecunde de un cronometru de milisecunde.
- **Bugetul de eroare îți spune ce să optimizezi.** Mai multe citiri nu ajută dacă eroarea e fixă. În testare, la fel: mai multe rulări ale aceluiași test nu elimină o eroare sistematică (date de test greșite, un mediu configurat greșit). Repetarea reduce doar zgomotul.
- **Configurația verificată, nu presupusă.** Linia CFG transformă „GPIO4 e canalul 3” dintr-o presupunere într-o aserțiune afișată. Linia CALI raportează explicit dacă există calibrarea, în loc să dea un număr care pare bun. Un sistem testabil își declară starea și degradările.
- **Testul mutant pe o constantă.** O valoare greșită de R1 în cod e un defect real și frecvent (copiat de pe altă placă, marcat în loc de măsurat). Dacă testul nu-l prinde, toleranța lui e prea largă.
- **Calibrarea are un domeniu de valabilitate.** Dreapta din două puncte e un model, valabil între punctele ei și pentru configurația ei. La fel un set de date de referință (golden data): valabil pentru versiunea și mediul în care a fost generat.

## Capitolul 13: Recapitulare și verificare 🎯 {#capitolul-13}

### 13.1 Recapitulare

| Concept | Analogia | Regula / Formula | Unde |
|---|---|---|---|
| SAR | balanța cu greutăți; ghicitul numărului | 12 comparații → cod de 0 … 4 095 | [Capitolul 1](#capitolul-1) |
| Referința | metrul de croitorie întins | 1 000–1 200 mV de la cip la cip | [Capitolul 2](#capitolul-2) |
| Atenuarea | cântarul de bucătărie / de baie | DB_12: 0–2,9 V, ±50 mV | [Capitolul 2](#capitolul-2) |
| LSB, cuantizarea | prețurile rotunjite la 5 bani | LSB ≈ 0,76 mV; ±½ LSB; σ = LSB / √12 | [Capitolul 3](#capitolul-3) |
| Zgomotul | mâna care tremură | distribuție de câțiva LSB | [Capitolul 4](#capitolul-4) |
| Medierea | sondajul de opinie | σ_medie = σ / √N | [Capitolul 4](#capitolul-4) |
| Zgomotul lent | media din același minut | medierea rapidă nu-l elimină; 100 nF, fire scurte | [Capitolul 4](#capitolul-4) |
| Calibrarea din fabrică | fișa lipită pe cântar | eFuse + curve fitting → mV | [Capitolul 5](#capitolul-5) |
| Neliniaritatea, saturarea | vitezometrul; termometrul la capăt | evită capetele; 4 095 = „peste domeniu” | [Capitolul 5](#capitolul-5) |
| Amplificarea prin divizor | harta la scară | ΔV_in = ΔV_pin / k (× 2,19) | [Capitolul 6](#capitolul-6) |
| Bugetul de eroare | bugetul familiei | dominat de erorile fixe | [Capitolul 7](#capitolul-7) |
| Calibrarea în 2 puncte | gheața și apa fiartă | panta, offset; valabilă între puncte | [Capitolul 8](#capitolul-8) |
| Compatibilitatea | două ceasuri de mână | \|a − b\| ≤ u_a + u_b | [Capitolul 1](#capitolul-1) |

### 13.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. Câte comparații face un ADC SAR de 12 biți și de ce exact atâtea? [→ răspuns](#raspuns-1)

2\. Referința unui cip e 1 050 mV în loc de 1 100 mV. Ce eroare relativă produce, fără calibrare? [→ răspuns](#raspuns-2)

3\. Cât e un LSB pe un domeniu de 2 900 mV, cu 12 biți? Cât e eroarea maximă de cuantizare? [→ răspuns](#raspuns-3)

4\. σ al unei citiri e 8 coduri. Câte citiri trebuie mediate ca σ al mediei să fie 1 cod? [→ răspuns](#raspuns-4)

5\. Mediezi 64 de citiri, dar rezultatul între rapoarte variază cu 6 coduri, deși σ în raport e 6 coduri. Ce înseamnă? [→ răspuns](#raspuns-5)

6\. De ce nu folosești formula cod × 3 100 / 4 095 pentru a afla tensiunea? [→ răspuns](#raspuns-6)

7\. Ce înseamnă o citire de 4 095? [→ răspuns](#raspuns-7)

8\. Cu k = 0,456, o eroare de ±30 mV la pin înseamnă ce eroare la intrarea divizorului? [→ răspuns](#raspuns-8)

9\. Care sursă domină bugetul de eroare la V(5V) prin divizor și de ce medierea nu o reduce? [→ răspuns](#raspuns-9)

10\. La 3,31 V citești în medie 2 130 de coduri, la 5,04 V citești 3 240. Calculează panta și offset-ul. [→ răspuns](#raspuns-10)

11\. ADC-ul dă 5,02 V ± 0,11 V, UT139C dă 5,05 V ± 0,04 V. Sunt compatibile? [→ răspuns](#raspuns-11)

12\. De ce programul întreabă driverul ce canal are GPIO4 și afișează linia CFG? [→ răspuns](#raspuns-12)

13\. Ce face testul cu R1_OHM greșit și de ce e util? [→ răspuns](#raspuns-13)

14\. De ce nu aplici 5 V direct pe GPIO4, nici măcar prin rezistor? [→ răspuns](#raspuns-14)

### 13.3 Ce urmează

În [Sesiunea 28: Comunicarea serială și primul test automat: pytest + pyserial](/ro/sessions/embedded-hil/session-28) folosești direct ce ai învățat aici.

## Capitolul Bonus: Senzorul care minte cu încredere 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Un ADC îți dă întotdeauna un număr, chiar și când intrarea e blocată, saturată sau ruptă. Toată sesiunea e despre cât de mult te poți încrede în acel număr. Cele două incidente arată ce se întâmplă când un sistem acceptă o citire fără să o compare cu ceva independent.
:::

### B.1 Turkish Airlines, zborul 1951: −8 picioare la 1 950 de picioare (25 februarie 2009)

Un Boeing 737-800 al Turkish Airlines s-a prăbușit la aproximativ 1,5 km de pista aeroportului Schiphol (Amsterdam). Au murit nouă oameni, printre care cei trei piloți, iar 120 au fost răniți.

Raportul Consiliului Olandez pentru Siguranță (Dutch Safety Board) arată că **radioaltimetrul din stânga** a transmis o înălțime eronată de **−8 picioare**, deși avionul era la aproape 2 000 de picioare. Sistemul **a considerat citirea validă** și nu a semnalat nicio eroare, așa că nu a trecut pe radioaltimetrul din dreapta, care măsura corect. Sistemul automat de tracțiune a folosit valoarea greșită, a intrat în modul de final de aterizare și a redus motoarele la ralanti.

Echipajul nu a observat la timp scăderea vitezei; avionul a ajuns la limita de portanță la o înălțime prea mică pentru recuperare.

**Legătura cu sesiunea:** saturarea și valorile imposibile (Capitolul 4), bugetul de eroare (Capitolul 7) și verificarea cu un oracol independent (Capitolul 11).

**Lecția pentru tester:** O citire în afara domeniului fizic posibil (aici, o înălțime negativă în zbor) e un defect al măsurării, nu o informație. Testele tale de ADC verifică și plauzibilitatea: valori la capătul scalei, salturi imposibile, dezacord între două surse.

*Surse:* [Dutch Safety Board, „Crashed during approach, Boeing 737-800, near Amsterdam Schiphol Airport, 25 February 2009” (mai 2010)](https://onderzoeksraad.nl/wp-content/uploads/2023/11/rapport_ta_eng_web.pdf)

### B.2 Northwest Airlines, zborul 6231: trei senzori, aceeași greșeală (1 decembrie 1974)

Un Boeing 727 al Northwest Airlines, în zbor fără pasageri de la New York spre Buffalo, a intrat în pierdere de portanță la 24 800 de picioare și s-a prăbușit; au murit cei trei membri ai echipajului.

Raportul NTSB arată că după 16 000 de picioare **viteza indicată a crescut rapid** odată cu altitudinea, la valori incompatibile cu performanțele avionului. Cauza: **prizele de presiune (tuburile Pitot) erau blocate de gheață**, pentru că încălzirea lor nu fusese pornită. Presiunea din tub rămăsese constantă, iar pe măsură ce avionul urca, instrumentul „măsura” de fapt altitudinea, nu viteza.

Avionul avea **trei sisteme Pitot complet independente** (comandant, copilot, înregistrator), iar toate au arătat aproape aceeași valoare greșită: singurul lucru comun era tipul de senzor și mediul cu gheață. Echipajul a reacționat la viteza „prea mare” ridicând botul avionului.

**Legătura cu sesiunea:** un ADC citește orice tensiune primește (Capitolul 1), iar o intrare blocată poate urmări altă mărime decât cea pe care o crezi. Două citiri identice nu dovedesc nimic dacă au aceeași cauză de eroare (Capitolul 7).

**Lecția pentru tester:** Redundanța prin copii identice nu te protejează de o cauză comună. Un oracol bun e independent prin principiu, nu doar prin cablu: de aceea ADC-ul plăcii se verifică cu UT139C, iar UT139C se verifică, din când în când, cu o referință.

*Surse:* [NTSB, „Aircraft Accident Report: Northwest Airlines, Boeing 727-251, N274US, near Thiells, New York, December 1, 1974” (AAR-75-13)](https://www.faa.gov/sites/faa.gov/files/2022-11/NWA6231_Accident_Report.pdf)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*Câte comparații face un ADC SAR de 12 biți și de ce exact atâtea?*

**12**: fiecare comparație decide un bit și înjumătățește intervalul posibil; 2¹² = 4 096 de coduri.

### A.2 Întrebarea 2 {#raspuns-2}

*Referința unui cip e 1 050 mV în loc de 1 100 mV. Ce eroare relativă produce, fără calibrare?*

(1 050 − 1 100) / 1 100 ≈ **−4,5 %**, aceeași pentru toate citirile: o eroare fixă de scară.

### A.3 Întrebarea 3 {#raspuns-3}

*Cât e un LSB pe un domeniu de 2 900 mV, cu 12 biți? Cât e eroarea maximă de cuantizare?*

LSB = 2 900 / 4 096 ≈ **0,71 mV**; cuantizarea ≤ ±½ LSB ≈ **±0,35 mV**.

### A.4 Întrebarea 4 {#raspuns-4}

*σ al unei citiri e 8 coduri. Câte citiri trebuie mediate ca σ al mediei să fie 1 cod?*

σ / √N = 1 → √N = 8 → **N = 64**.

### A.5 Întrebarea 5 {#raspuns-5}

*Mediezi 64 de citiri, dar rezultatul între rapoarte variază cu 6 coduri, deși σ în raport e 6 coduri. Ce înseamnă?*

Așteptai 6 / √64 = 0,75 coduri. Diferența arată zgomot lent sau derivă (de exemplu 50 Hz), pe care citirile apropiate nu-l mediază. Remediul e la sursă: filtrul RC, fire scurte, masă în stea.

### A.6 Întrebarea 6 {#raspuns-6}

*De ce nu folosești formula cod × 3 100 / 4 095 pentru a afla tensiunea?*

Presupune o referință ideală și o scară liniară. Referința reală variază cu până la ±9 %, iar scara se curbează la capete. Calibrarea din fabrică (eFuse) corectează pentru cipul tău.

### A.7 Întrebarea 7 {#raspuns-7}

*Ce înseamnă o citire de 4 095?*

Saturare: tensiunea e la limita de sus a domeniului sau peste ea. Nu e o valoare, e semnalul că ai ieșit din domeniu.

### A.8 Întrebarea 8 {#raspuns-8}

*Cu k = 0,456, o eroare de ±30 mV la pin înseamnă ce eroare la intrarea divizorului?*

±30 / 0,456 ≈ **±66 mV**.

### A.9 Întrebarea 9 {#raspuns-9}

*Care sursă domină bugetul de eroare la V(5V) prin divizor și de ce medierea nu o reduce?*

Eroarea ADC-ului după calibrare (±50 mV la pin, ±110 mV la intrare) și toleranța raportului k. Sunt erori fixe, identice la fiecare citire; medierea reduce doar zgomotul aleator.

### A.10 Întrebarea 10 {#raspuns-10}

*La 3,31 V citești în medie 2 130 de coduri, la 5,04 V citești 3 240. Calculează panta și offset-ul.*

panta = 1,73 / 1 110 ≈ **1,559 mV/cod**; offset = 3,31 − 0,001559 × 2 130 ≈ 3,31 − 3,320 ≈ **−10 mV**.

### A.11 Întrebarea 11 {#raspuns-11}

*ADC-ul dă 5,02 V ± 0,11 V, UT139C dă 5,05 V ± 0,04 V. Sunt compatibile?*

Diferența 0,03 V ≤ 0,11 + 0,04 = 0,15 V: **compatibile**.

### A.12 Întrebarea 12 {#raspuns-12}

*De ce programul întreabă driverul ce canal are GPIO4 și afișează linia CFG?*

Ca să nu depindă de un număr de canal scris de mână, care s-ar putea schimba la alt pin sau alt cip, și ca presupunerea să devină o aserțiune verificabilă pe consolă.

### A.13 Întrebarea 13 {#raspuns-13}

*Ce face testul cu R1_OHM greșit și de ce e util?*

Simulează un defect real (o constantă copiată greșit). Intrarea calculată iese cu ~9 % prea mică, iar scriptul trebuie să dea INCOMPATIBIL. Dacă nu pică, toleranța testului e prea largă.

### A.14 Întrebarea 14 {#raspuns-14}

*De ce nu aplici 5 V direct pe GPIO4, nici măcar prin rezistor?*

Tensiunea pe pin nu are voie să depășească alimentarea cipului (3,3 V): dioda de protecție ar duce curentul în alimentare (alimentare inversă) și ar solicita pinul.

---

- ⬅️ [Sesiunea 26: GPIO din firmware: butonul, pull-up-ul intern, vibrația contactelor și întreruperile](/ro/sessions/embedded-hil/session-26)
- ➡️ **Sesiunea următoare:** [Sesiunea 28: Comunicarea serială și primul test automat: pytest + pyserial](/ro/sessions/embedded-hil/session-28)
