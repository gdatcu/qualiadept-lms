---
title: "Sesiunea 30: Problema nivelurilor și convertorul bidirecțional cu MOSFET"
description: "explici de ce un „1” logic e o tensiune și compari „1”-ul ESP32-S3 cu pragurile TTL și CMOS ale unei intrări de 5 V; explici ce se întâmplă când pui 5 V pe"
---

# Sesiunea 30: Problema nivelurilor și convertorul bidirecțional cu MOSFET

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-30.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-30-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_5_ConvertorNivel.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 5 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- explici de ce un „1” logic e o **tensiune** și compari „1”-ul ESP32-S3 cu pragurile **TTL** și **CMOS** ale unei intrări de 5 V;
- explici ce se întâmplă când pui **5 V pe un pin de 3,3 V**: dioda de protecție și alimentarea inversă;
- descrii **MOSFET-ul canal N** (poartă, drenă, sursă, pragul V_th, R_DS(on)) și **dioda lui internă**;
- urmărești cele **trei stări** ale canalului bidirecțional cu BSS138 și calculezi V_GS și curentul în fiecare;
- explici **„ȘI cablat”** și de ce un **conflict de drivere** împinge curent prin dioda internă;
- identifici tipul de convertor de pe banc și îl verifici **static**, cu UT139C, fără firmware.
:::

Un „1” logic nu e un număr, ci o tensiune: aproape de alimentarea circuitului care îl produce. Pentru ESP32-S3 asta înseamnă ~3,3 V, pentru un circuit de 5 V înseamnă ~5 V. Când două circuite cu alimentări diferite trebuie să vorbească, apar două probleme, una în fiecare sens. Capitolul le arată, apoi deschide cel mai răspândit convertor de nivel: un singur tranzistor MOSFET și doi rezistori pe fiecare canal. Îl înțelegi pas cu pas, cu cele trei stări descrise de nota de aplicație NXP AN10441, și îl verifici la banc fără firmware.

> **📋 Sursa datelor**
>
> **BSS138 (fișa onsemi, rev. 7, 2024):** MOSFET canal N, capsulă SOT-23; tensiunea de prag **V_GS(th) = 0,8 / 1,3 / 1,5 V** (min / tipic / max, la 1 mA); **R_DS(on) ≤ 6,0 Ω** la V_GS = 4,5 V (tipic 1,0 Ω) și ≤ 3,5 Ω la 10 V; curent continuu maxim **0,22 A**; V_DS max **50 V**, V_GS max **±20 V**; capacitatea de intrare **~27 pF** tipic; curentul de scurgere al porții **±100 nA** max; dioda internă drenă–sursă cu **~0,8 V** tipic (la 0,44 A); sensibilitate ESD **HBM clasa 0A** (foarte sensibil: [Sesiunea 6](/ro/sessions/embedded-hil/session-6)). **NXP AN10441 (2007):** convertorul bidirecțional cu un MOSFET canal N pe fiecare linie, poarta la alimentarea joasă, sursa spre partea joasă, drena spre partea înaltă, pull-up-uri pe ambele părți; cele trei stări de funcționare; potrivit pentru I²C Standard-mode (100 kbit/s) și Fast-mode (400 kbit/s); izolează o parte nealimentată și protejează partea joasă de vârfurile de pe partea înaltă; în funcționare normală, alimentarea înaltă trebuie să fie ≥ alimentarea joasă. **Modulul tău:** inventarul spune doar „2× convertoare logic level 3,3 V ↔ 5 V”. Capitolul presupune varianta cea mai răspândită (4 canale cu BSS138 și pull-up-uri de 10 kΩ, pini LV/HV/GND/LV1–4/HV1–4); **o verifici** cu testele 1–3 din secțiunea 9. **Ilustrativ:** curbele tranzistorului, valorile rezistorilor de pe modul, capacitățile nodurilor și simularea dinamică. Pragurile TTL (2,0 / 0,8 V) și CMOS (0,7 / 0,3 · VDD) sunt valorile uzuale de familie; pentru un circuit anume, le citești în fișa lui.

**🆕 Concepte noi:** nivelul logic ca tensiune relativă la alimentare · pragurile TTL și CMOS ale intrărilor de 5 V · „1”-ul de 3,3 V în zona nedefinită · pinul care nu tolerează 5 V · MOSFET-ul canal N: poartă, drenă, sursă · tensiunea de prag V_th și împrăștierea ei · poarta izolată (fără curent continuu) · dioda internă (body diode) · canalul bidirecțional fără semnal de direcție · cele trei stări (NXP AN10441) · funcția „ȘI cablat” (wired-AND) · izolarea părții nealimentate · ordinea alimentărilor (VDD2 ≥ VDD1) · conflictul de drivere (contention) · identificarea modulului după aspect · verificarea statică a unui canal

::: details 🔣 Notații noi în Modulul 5 (deschide când întâlnești un simbol nou)

| Semn | Cum se citește | Ce înseamnă |
|---|---|---|
| LV, HV | „low voltage”, „high voltage” | partea de 3,3 V și partea de 5 V a convertorului; LV1, HV1 = canalul 1 (Sesiunea 30) |
| G, D, S | „poarta”, „drena”, „sursa” | cele trei terminale ale unui MOSFET (Sesiunea 30) |
| V_GS | „V gate-source” | tensiunea dintre poartă și sursă: decide dacă MOSFET-ul conduce (Sesiunea 30) |
| V_th | „V threshold” | tensiunea de prag a MOSFET-ului: la BSS138, 0,8–1,5 V (Sesiunea 30) |
| R_DS(on) | „R drenă–sursă deschis” | rezistența canalului deschis (Sesiunea 30) |
| Rp | „R pull-up” | rezistorii de pe fiecare parte a canalului (Sesiunea 30) |
| VDD1, VDD2 | — | tensiunea părții joase și a părții înalte, în notația NXP (Sesiunea 30) |
| V_IH, V_IL (5 V) | — | pragurile unei intrări de 5 V: TTL (2,0 / 0,8 V) sau CMOS (0,7 / 0,3 · VDD) (Sesiunea 30) |
| τ (canal) | „tau” | constanta de timp a urcării: (Rp_LV ∥ Rp_HV) · (C_LV + C_HV) (Sesiunea 31) |
| t_IH | — | timpul până când linia trece de pragul de „1” al receptorului (Sesiunea 31) |
| f_max | — | frecvența maximă recomandată pentru canal, cu o marjă aleasă (Sesiunea 31) |
| LEDC | „el-e-de-ce” | perifericul PWM al ESP32-S3, folosit aici ca generator de semnal (Sesiunea 31) |
| OE | „output enable” | pinul care activează ieșirile unui convertor activ (TXS0108E) (Sesiunea 31) |
| PCNT | „pe-ce-en-te” | numărătorul de impulsuri al ESP32-S3: adună fronturile unui semnal (Sesiunea 32) |
| Δt_poartă | „delta t poartă” | durata reală a intervalului de numărare (Sesiunea 32) |
| MONTAJ | — | variabila de mediu a suitei: martor sau convertor (Sesiunea 32) |

:::

> 💡 Știai că? Această sesiune este **Capitolul 5.1** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

---

**📘 Partea A — Problema**

## Capitolul 1: Un „1” e o tensiune, nu un număr {#capitolul-1}

![Fig. 1 — Stânga: „1”-ul ESP32-S3 față de pragurile unei intrări TTL și ale unei intrări CMOS de 5 V. Dreapta: 5 V pe un pin de 3,3 V împing curent prin dioda de protecție](/images/sessions/embedded-hil/m5/fig171_problema.png)
<span class="image-caption">**Fig. 1** — Stânga: „1”-ul ESP32-S3 față de pragurile unei intrări TTL și ale unei intrări CMOS de 5 V. Dreapta: 5 V pe un pin de 3,3 V împing curent prin dioda de protecție</span>

Din [Sesiunea 21](/ro/sessions/embedded-hil/session-21): o intrare citește „1” peste un prag V_IH și „0” sub un prag V_IL, iar între ele e zona nedefinită. Pragurile depind de familia circuitului și de alimentarea lui:

| Intrarea | V_IL („0” sub) | V_IH („1” peste) | „1”-ul ESP32-S3 (~2,9–3,3 V) |
|---|---|---|---|
| ESP32-S3 (3,3 V) | ~0,8 V | ~2,5 V | — |
| TTL de 5 V (de ex. 74HCT, 74LS) | 0,8 V | 2,0 V | **trece**: peste 2,0 V |
| CMOS de 5 V (de ex. 74HC, multe microcontrolere) | 0,3 · 5 = 1,5 V | 0,7 · 5 = 3,5 V | **nu trece**: sub 3,5 V, în zona nedefinită |

::: tip 💡 Analogia QualiAdept: vocea normală într-o sală de altă mărime

În camera ta, vocea normală se aude perfect. În sala mare a unui concert, aceeași voce e un murmur: unii o aud, alții nu. „1”-ul de 3,3 V e vocea ta. O intrare TTL de 5 V e o cameră mică (te aude). O intrare CMOS de 5 V e sala mare: pragul ei e la 3,5 V, iar tu „vorbești” la 3,3 V.

:::

### 1.1 În sens invers: 5 V pe un pin de 3,3 V

Problema inversă e mai gravă. Un circuit de 5 V care scoate „1” pune 5 V pe firul spre ESP32. Pinul are o diodă de protecție spre alimentarea internă ([Sesiunea 22](/ro/sessions/embedded-hil/session-22), [Sesiunea 23](/ro/sessions/embedded-hil/session-23)): la 5 V, dioda conduce, iar curentul intră în linia de 3,3 V a cipului prin pin. Tensiunea pe pin nu are voie să depășească alimentarea cipului ([Sesiunea 27](/ro/sessions/embedded-hil/session-27)). Fără o limitare a curentului, pinul și alimentarea sunt solicitate peste ce au fost proiectate să suporte.

::: tip 💡 Analogia QualiAdept: priza de 230 V și aparatul de 110 V

Un aparat american de 110 V băgat direct în priza de 230 V nu „merge mai bine”: se arde. Nu contează că și el „lucrează cu curent”. Pinul de 3,3 V pus direct pe 5 V e aparatul de 110 V. Convertorul de nivel e transformatorul de călătorie.

:::

::: danger ⚠️ „Mi-a mers fără convertor”

Un pin de 3,3 V legat direct la o ieșire de 5 V poate să „meargă” zile întregi: dioda de protecție duce curentul, iar regulatorul plăcii ([Sesiunea 24](/ro/sessions/embedded-hil/session-24)) absoarbe surplusul. Nu înseamnă că e sigur, ci că defectul nu s-a manifestat încă. E exact categoria de defect pe care un test funcțional nu o prinde: funcția e corectă, solicitarea electrică e peste limită.

:::

---

**📘 Partea B — MOSFET-ul, piesa din mijloc**

## Capitolul 2: MOSFET-ul canal N {#capitolul-2}

![Fig. 2 — Stânga: simbolul și terminalele unui MOSFET canal N. Dreapta: curentul în funcție de V_GS, pentru pragul minim, tipic și maxim al BSS138 (curbe ilustrative)](/images/sessions/embedded-hil/m5/fig172_mosfet.png)
<span class="image-caption">**Fig. 2** — Stânga: simbolul și terminalele unui MOSFET canal N. Dreapta: curentul în funcție de V_GS, pentru pragul minim, tipic și maxim al BSS138 (curbe ilustrative)</span>

Un **MOSFET** e un comutator comandat de tensiune, cu trei terminale: **poarta** (G), **drena** (D) și **sursa** (S). Tensiunea dintre poartă și sursă, **V_GS**, decide dacă între drenă și sursă se formează un canal conductor:

- **V_GS sub pragul V_th:** canalul e închis, între D și S trece practic doar un curent de scurgere;
- **V_GS peste V_th:** canalul se deschide, iar rezistența lui (R_DS(on)) scade cu cât V_GS e mai mare.

Pentru BSS138, fișa dă V_th între **0,8 V** (minim) și **1,5 V** (maxim), tipic 1,3 V. Poarta e **izolată** de canal printr-un strat subțire de oxid: nu consumă curent continuu (cel mult 100 nA de scurgere), doar se încarcă la fel ca un condensator mic (~27 pF).

::: tip 💡 Analogia QualiAdept: robinetul cu servo-comandă

Un robinet mare de apă (canalul D–S) e deschis de un mic servomotor (poarta). Servomotorul are nevoie de un semnal de comandă, nu de debit: nu consumă apă din conductă. Sub un anumit semnal (pragul), robinetul stă închis; peste el, se deschide tot mai mult. Fiecare robinet din fabrică are pragul puțin diferit: între 0,8 și 1,5 „unități”.

:::

::: info 🧠 Comanda e diferența, nu nivelul

Contează **V_GS**, adică poarta **față de sursă**, nu poarta față de masă. Dacă și poarta, și sursa sunt la 3,3 V, V_GS = 0 și MOSFET-ul e închis, deși poarta „are tensiune”. Toată ingeniozitatea convertorului din secțiunea 3 vine din faptul că sursa se mișcă, iar poarta stă pe loc.

:::

### 2.1 Dioda internă

Prin felul în care e construit, orice MOSFET de putere are o **diodă internă** (body diode) între sursă și drenă: la canal N, anodul e pe sursă, catodul pe drenă. Dioda conduce de la S la D când sursa e cu ~0,6–0,8 V peste drenă, chiar dacă canalul e închis. De obicei e un efect secundar; în convertorul de nivel e o piesă esențială (starea 3).

::: tip 💡 Analogia QualiAdept: ușa de serviciu cu sens unic

Pe lângă poarta principală (canalul), clădirea are o ușă de serviciu care se deschide doar spre exterior, dacă împingi destul de tare (~0,7 V). Nimeni n-a pus-o acolo intenționat, dar există la toate clădirile de acest tip. Proiectantul convertorului a găsit-o și a folosit-o.

:::

::: danger ⚠️ BSS138 e foarte sensibil la ESD

Fișa îl încadrează în clasa HBM 0A, cea mai sensibilă ([Sesiunea 6](/ro/sessions/embedded-hil/session-6)). Pe modul, tranzistorii sunt expuși pe pinii LV1–4 și HV1–4. Rutina ESD din [Sesiunea 6](/ro/sessions/embedded-hil/session-6) se aplică și aici: ții modulul de margini, îl păstrezi în punga lui, descarci mâna înainte să-l atingi.

:::

---

**📘 Partea C — Canalul bidirecțional**

## Capitolul 3: Un tranzistor, doi rezistori {#capitolul-3}

![Fig. 3 — Un canal al convertorului: MOSFET-ul cu poarta la LV, sursa spre LV1, drena spre HV1, și un pull-up pe fiecare parte](/images/sessions/embedded-hil/m5/fig173_canal.png)
<span class="image-caption">**Fig. 3** — Un canal al convertorului: MOSFET-ul cu poarta la LV, sursa spre LV1, drena spre HV1, și un pull-up pe fiecare parte</span>

Conexiunile, așa cum le descrie NXP AN10441:

- **poarta** e legată permanent la alimentarea joasă (LV = 3,3 V);
- **sursa** e legată la linia părții joase (LV1, spre ESP32), cu un pull-up spre 3,3 V;
- **drena** e legată la linia părții înalte (HV1, spre circuitul de 5 V), cu un pull-up spre 5 V.

Nu există niciun semnal care să spună „acum transmite ESP32” sau „acum transmite celălalt”. Direcția se stabilește singură, din cine trage linia în jos.

::: tip 💡 Analogia QualiAdept: ecluza dintre două lacuri

Două lacuri la niveluri diferite (3,3 m și 5 m) sunt legate de o ecluză. Cât timp ambele sunt pline, ecluza stă închisă și fiecare lac își păstrează nivelul. Dacă golești oricare dintre ele, ecluza se deschide singură și îl golește și pe celălalt. Nimeni nu trebuie să comande ecluza: o deschide diferența de nivel.

:::

## Capitolul 4: Cele trei stări {#capitolul-4}

![Fig. 4 — Cele trei stări ale unui canal, după NXP AN10441](/images/sessions/embedded-hil/m5/fig174_stari.png)
<span class="image-caption">**Fig. 4** — Cele trei stări ale unui canal, după NXP AN10441</span>

### 4.1 Starea 1: nimeni nu trage linia în jos

Pull-up-ul de pe LV ține LV1 la 3,3 V. Poarta e și ea la 3,3 V, deci:

```text
V_GS = V_G − V_S = 3,3 − 3,3 = 0 V  <  V_th
```

MOSFET-ul e închis. Pull-up-ul de pe HV ține HV1 la 5 V. Ambele linii sunt „1”, fiecare la nivelul ei. **Aceasta e starea care face conversia de nivel.** Dioda internă nu conduce: sursa (3,3 V) e sub drenă (5 V), deci e polarizată invers.

### 4.2 Starea 2: ESP32 trage LV1 la 0

ESP32 scrie „0” pe pin: LV1 = 0 V. Sursa coboară, poarta rămâne la 3,3 V:

```text
V_GS = 3,3 − 0 = 3,3 V  >  V_th,max = 1,5 V
```

MOSFET-ul se deschide, iar HV1 e trasă în jos prin canal, până aproape de 0 V. „0”-ul a trecut de pe partea joasă pe cea înaltă. Cât curent trece? Prin canal curge curentul pull-up-ului de pe HV, iar prin pinul ESP32 curg ambii curenți:

```text
I_pin = 3,3 / Rp + 5 / Rp = 0,33 mA + 0,5 mA ≈ 0,83 mA   (cu Rp = 10 kΩ)
```

Căderea pe canal: 0,5 mA × R_DS(on), de ordinul a câțiva ohmi la V_GS = 3,3 V (ilustrativ, între valorile date la 4,5 V și la pragul de deschidere), deci câțiva milivolți. HV1 ajunge practic la nivelul lui LV1.

### 4.3 Starea 3: circuitul de 5 V trage HV1 la 0

Acum drena coboară la 0 V, iar sursa e încă la 3,3 V. Canalul e închis (V_GS = 0), dar **dioda internă** are anodul la 3,3 V și catodul la 0 V: conduce și trage LV1 în jos până la ~0,6–0,8 V. În acel moment:

```text
V_GS ≈ 3,3 − 0,7 = 2,6 V  >  V_th
```

MOSFET-ul se deschide și trage LV1 până aproape de 0 V, ocolind dioda. „0”-ul a trecut de pe partea înaltă pe cea joasă.

::: tip 💡 Analogia QualiAdept: pârghia care se deschide singură

Starea 3 e ca o ușă care se deschide în doi pași: întâi o crăpătură prin ușa de serviciu (dioda), apoi presiunea scade destul ca poarta principală (canalul) să se deschidă larg. Fiecare pas îl face posibil pe următorul.

:::

### 4.4 „ȘI cablat”

Stările 2 și 3 arată că linia e „0” dacă **oricare** parte o trage în jos și „1” doar dacă **nicio** parte nu o trage. E funcția logică ȘI (AND) între părți, realizată doar prin fire: **„ȘI cablat”** (wired-AND). Exact așa funcționează magistrala I²C, unde participanții pot doar trage linia în jos (open-drain, [Sesiunea 21](/ro/sessions/embedded-hil/session-21)).

::: tip 💡 Analogia QualiAdept: cordonul de oprire din autobuz

Oricine trage de cordon, autobuzul oprește la următoarea stație. Autobuzul merge mai departe fără oprire doar dacă **nimeni** nu a tras. Nu contează din ce capăt al autobuzului trage cineva: semnalul ajunge la șofer la fel. „0”-ul convertorului e cordonul tras.

:::

::: details 🔬 Pentru curioși: de ce V_GS max de 1,5 V contează la alte tensiuni

În starea 2, V_GS = alimentarea joasă. La 3,3 V, marja față de V_th,max (1,5 V) e de 1,8 V: confortabilă. La o parte joasă de 1,8 V, marja ar fi doar 0,3 V, iar un exemplar cu prag mare ar deschide canalul slab, cu rezistență mare și front lent. Fișa dă și coeficientul de temperatură al pragului (~−2 mV/°C). E un exemplu clasic de valoare de margine: piesa tipică merge, cea de la capătul toleranței e la limită.

:::

## Capitolul 5: Două proprietăți bune {#capitolul-5}

AN10441 menționează două efecte utile ale acestei scheme:

| Proprietatea | De ce apare | Ce înseamnă pe banc |
|---|---|---|
| **izolarea părții nealimentate** | dacă partea joasă nu e alimentată, poarta e la 0 V: canalul rămâne închis, iar dioda e polarizată invers de 5 V de pe partea înaltă | un circuit de 5 V pornit nu „alimentează pe din dos” placa ESP32 oprită ([Sesiunea 23](/ro/sessions/embedded-hil/session-23)) prin acest canal |
| **protecția părții joase** | partea joasă nu vede niciodată mai mult decât poarta minus pragul: când HV urcă peste 3,3 V, canalul se închide | vârfurile de pe partea de 5 V nu ajung la pinul de 3,3 V prin canal |

::: danger ⚠️ Ordinea alimentărilor

AN10441 cere ca, în funcționare normală, alimentarea înaltă să fie mai mare sau egală cu cea joasă (VDD2 ≥ VDD1). Cu ambele luate din pinii plăcii (3V3 și 5V, ca în [Sesiunea 23](/ro/sessions/embedded-hil/session-23): o singură sursă), condiția e respectată automat. Dacă partea de 5 V vine dintr-o altă sursă, ai grijă la ordinea în care le pornești și le oprești.

:::

## Capitolul 6: Conflictul de drivere {#capitolul-6}

Convertorul e proiectat pentru linii pe care participanții **doar trag în jos** (open-drain) sau pentru o singură direcție la un moment dat. Ce se întâmplă dacă ESP32 scoate „1” activ (push-pull, [Sesiunea 25](/ro/sessions/embedded-hil/session-25)) pe LV1, iar în același timp circuitul de 5 V trage HV1 la 0?

- canalul e închis (sursa e ținută la 3,3 V de ESP32, deci V_GS = 0);
- dar **dioda internă** conduce de la LV1 la HV1, iar ESP32 împinge curent prin ea, direct în tranzistorul de jos al circuitului de 5 V;
- curentul e limitat doar de rezistențele interne ale celor două ieșiri: zeci de miliamperi (ilustrativ, [Sesiunea 21](/ro/sessions/embedded-hil/session-21)), peste ce e sănătos pentru oricare dintre pini.

::: tip 💡 Analogia QualiAdept: doi oameni care trag de aceeași frânghie

Dacă unul trage frânghia în sus și celălalt în jos, frânghia nu ajunge nicăieri, dar amândoi obosesc și frânghia se poate rupe. Un fir cu două ieșiri active în sensuri opuse e frânghia trasă din două părți: se numește **conflict de drivere** (contention).

:::

::: info 🧠 Bidirecțional nu înseamnă „ambele deodată”

Convertorul știe să ducă semnalul în ambele sensuri, dar nu poate arbitra două surse care vorbesc simultan. Cine are voie să vorbească, și când, trebuie stabilit de **protocol**: la UART, fiecare fir are un singur emițător (TX într-un sens, RX în celălalt); la I²C, toți trag doar în jos. E aceeași regulă ca la două sarcini care scriu în aceeași resursă: mecanismul de transport nu te scapă de nevoia unui contract despre cine scrie.

:::

---

**📘 Partea D — Bancul**

## Capitolul 7: Ce fel de convertor ai {#capitolul-7}

![Fig. 5 — Stânga: aspectul tipic al unui modul cu 4 canale BSS138 (ilustrativ). Dreapta: cum deosebești tipurile de convertoare după aspect](/images/sessions/embedded-hil/m5/fig176_modul.png)
<span class="image-caption">**Fig. 5** — Stânga: aspectul tipic al unui modul cu 4 canale BSS138 (ilustrativ). Dreapta: cum deosebești tipurile de convertoare după aspect</span>

Convertoarele „logic level 3,3 V ↔ 5 V” din magazine sunt de mai multe feluri, care se comportă diferit. Înainte de orice montaj, le identifici:

- cu lupa: câte piese sunt, câte picioare are fiecare, ce marcaj au (pe tranzistorii SOT-23 marcajul e un cod scurt, de 2–3 caractere, nu numele piesei);
- pinii: LV, HV, GND și perechi LV1/HV1 … (variantă MOSFET), sau VA, VB, OE (variantă cu circuit integrat activ);
- rezistorii de lângă fiecare tranzistor: marcajul (de exemplu „103” = 10 kΩ, [Sesiunea 20](/ro/sessions/embedded-hil/session-20)) dă valoarea pull-up-urilor.

Capitolul de față și testele de mai jos sunt pentru varianta cu MOSFET. Dacă al tău e alt tip, îl notezi în checklist: [Sesiunea 31](/ro/sessions/embedded-hil/session-31) compară variantele.

## Capitolul 8: Ce se întâmplă în timp (o privire înainte) {#capitolul-8}

![Fig. 6 — Simulare cu 10 kΩ pe fiecare parte și 15 pF pe fiecare nod: coborârea e rapidă, urcarea depinde de rezistori și capacități (ilustrativ)](/images/sessions/embedded-hil/m5/fig175_dinamic.png)
<span class="image-caption">**Fig. 6** — Simulare cu 10 kΩ pe fiecare parte și 15 pF pe fiecare nod: coborârea e rapidă, urcarea depinde de rezistori și capacități (ilustrativ)</span>

Static, convertorul e simplu. Dinamic, are o asimetrie: **coborârea** e făcută activ (pinul care trage în jos, prin canalul deschis) și durează nanosecunde; **urcarea** e făcută doar de pull-up-uri, care încarcă capacitățile nodurilor ([Sesiunea 21](/ro/sessions/embedded-hil/session-21), [Sesiunea 22](/ro/sessions/embedded-hil/session-22)). În simulare, partea de 5 V ajunge la 3,5 V la ~0,2 µs după eliberare. Cât timp canalul e încă deschis, cele două pull-up-uri lucrează împreună, în paralel (5 kΩ), pe ambele capacități (30 pF): τ = 5 kΩ × 30 pF = 150 ns. Aceasta e limita de viteză a convertorului, subiectul din [Sesiunea 31](/ro/sessions/embedded-hil/session-31).

::: tip 💡 Analogia QualiAdept: ușa cu arc, din nou

Ca la pull-up-ul din [Sesiunea 21](/ro/sessions/embedded-hil/session-21): ușa se deschide repede când o împingi (coborârea), dar se închide doar cât de repede o trage arcul (urcarea). Convertorul are două uși legate între ele, deci arcul trage o greutate dublă cât timp sunt legate.

:::

## Capitolul 9: Pe banc: verificări statice, fără firmware {#capitolul-9}

Toate testele folosesc doar UT139C, pinii 3V3, 5V și GND ai plăcii ESP32 (o singură sursă, [Sesiunea 23](/ro/sessions/embedded-hil/session-23)) și fire DuPont. **Niciun pin GPIO nu se leagă la convertor în acest capitol.**

> **🔧 Pe banc: predicții înainte de măsurare**
>
> | Test | Ce faci | Predicție (scrie-o înainte) | Ce notezi |
> |---|---|---|---|
> | 1. Identitatea | lupa: piesele, marcajele, pinii; fotografii față și spate | 4 tranzistori SOT-23, 8 rezistori, pini LV/HV/GND/LV1–4/HV1–4 | marcajele exacte; tipul probabil |
> | 2. Pull-up-urile (nealimentat) | Ω între LV și LV1, apoi între HV și HV1, pe fiecare canal | ~10 kΩ (dacă rezistorii sunt „103”) | cele 8 valori |
> | 3. Dioda internă (nealimentat) | funcția de diodă: roșu pe LV1, negru pe HV1; apoi invers | ~0,5–0,7 V într-un sens; OL în celălalt | ambele citiri, pe fiecare canal; un canal cu ~0 V în ambele sensuri = tranzistor străpuns |
> | 4. Alimentarea | USB jos; LV → 3V3, HV → 5V, GND → GND al plăcii (masa întâi, [Sesiunea 22](/ro/sessions/embedded-hil/session-22)); USB sus; DCV pe LV1–4 și HV1–4 | LV1–4 ≈ V(3V3); HV1–4 ≈ V(5V) | cele 8 tensiuni |
> | 5. Starea 2 | un fir DuPont de la LV1 la GND; DCV pe HV1 | HV1 ≈ câțiva mV | HV1; apoi UT139C pe mA în serie cu firul: ~0,8 mA |
> | 6. Starea 3 | firul de la HV1 la GND; DCV pe LV1 | LV1 ≈ câțiva mV | LV1; curentul prin fir: tot ~0,8 mA |
> | 7. Izolarea | USB jos; deconectezi LV de la 3V3 și îl legi la GND (partea joasă „oprită”); USB sus; DCV pe LV1, cu HV1 liber la 5 V | LV1 ≈ 0 V: nimic de pe partea de 5 V nu trece spre partea joasă | LV1; apoi reconectezi LV la 3V3, cu USB jos |

::: danger ⚠️ Capcană

La testele 5 și 6, firul DuPont trage linia **direct la GND**, ca un pin care scrie „0”: e sigur, pentru că doar pull-up-urile dau curent (~0,8 mA). **Nu** lega niciodată un pin LVx sau HVx la 3V3 sau la 5V cu un fir: ai pune o sursă direct pe dioda internă (secțiunea 6). La testul 2, dacă citești mult mai puțin de 10 kΩ, poate exista o cale în paralel pe modul (de exemplu LV și HV legate între ele de un rezistor comun): notezi și nu forțezi interpretarea.

:::

::: info 🧠 Fiecare test verifică o stare din teorie

Testul 3 confirmă dioda internă (piesa care face posibilă starea 3), testul 4 starea 1, testele 5 și 6 stările 2 și 3, testul 7 izolarea din AN10441. Nu „încerci modulul să vezi dacă merge”: verifici, una câte una, afirmațiile modelului. Dacă un test pică, știi exact care parte a modelului nu se potrivește cu piesa ta.

:::

## Capitolul 10: Unghiul QA {#capitolul-10}

#### 🕵️ Ochiul de Tester

- **Defectul care nu se vede funcțional.** Un pin de 3,3 V legat direct la 5 V poate funcționa corect zile întregi. Testul funcțional trece; solicitarea electrică e peste limită. Echivalentul software: un serviciu care răspunde corect, dar cu memorie care crește la fiecare cerere. Ai nevoie de verificări pe ceva diferit de funcție (aici, o măsurare de tensiune pe pin).
- **Interfața dintre două domenii.** Cele mai multe defecte apar la granița dintre sisteme cu convenții diferite: aici, două alimentări; în software, două servicii cu formate de dată diferite, două fusuri orare, două codificări de text. Convertorul de nivel e un adaptor; el însuși trebuie testat, nu presupus corect.
- **Valorile de margine ale componentelor.** V_th între 0,8 și 1,5 V înseamnă că un exemplar tipic merge, iar unul de la capătul toleranței poate fi la limită (la alimentări mai mici, la temperatură). Testele de banc pe un singur exemplar nu dovedesc comportamentul tuturor exemplarelor.
- **Contractul despre cine scrie.** Bidirecțional nu înseamnă simultan. Fără o regulă despre cine are voie să conducă linia, apare conflictul de drivere. În software: două procese care scriu același fișier sau aceeași înregistrare; mecanismul de transport nu rezolvă arbitrarea.
- **Modelul ca oracol.** Cele trei stări din AN10441 sunt un model, iar testele 3–7 verifică fiecare afirmație a lui. E testarea bazată pe model: întâi scrii ce trebuie să facă sistemul, în stări, apoi verifici fiecare stare și fiecare tranziție.

## Capitolul 11: Recapitulare și verificare 🎯 {#capitolul-11}

### 11.1 Recapitulare

| Concept | Analogia | Regula / Valoarea | Unde |
|---|---|---|---|
| Nivelul logic | vocea într-o sală de altă mărime | „1”-ul de 3,3 V trece la TTL (2,0 V), nu la CMOS de 5 V (3,5 V) | [Capitolul 4](#capitolul-4) |
| 5 V pe pin de 3,3 V | aparatul de 110 V în priza de 230 V | interzis: dioda de protecție duce curentul în alimentare | [Capitolul 1](#capitolul-1) |
| MOSFET-ul | robinetul cu servo-comandă | conduce când V_GS > V_th; BSS138: 0,8–1,5 V | [Capitolul 2](#capitolul-2) |
| V_GS | — | poarta față de sursă, nu față de masă | [Capitolul 4](#capitolul-4) |
| Dioda internă | ușa de serviciu cu sens unic | anod pe S, catod pe D; ~0,7 V | [Capitolul 2](#capitolul-2) |
| Canalul bidirecțional | ecluza dintre lacuri | G la LV, S spre LV1, D spre HV1, Rp pe ambele părți | [Capitolul 2](#capitolul-2) |
| Starea 1 | — | V_GS = 0: închis; LV1 = 3,3 V, HV1 = 5 V | [Capitolul 4](#capitolul-4) |
| Starea 2 | — | LV1 = 0 → V_GS = 3,3 V: HV1 trasă la 0 | [Capitolul 4](#capitolul-4) |
| Starea 3 | pârghia în doi pași | dioda, apoi canalul: LV1 trasă la 0 | [Capitolul 4](#capitolul-4) |
| ȘI cablat | cordonul de oprire din autobuz | „0” dacă oricine trage; „1” doar dacă nimeni | [Capitolul 4](#capitolul-4) |
| Izolarea, ordinea alimentărilor | — | partea nealimentată e izolată; VDD2 ≥ VDD1 | [Capitolul 5](#capitolul-5) |
| Conflictul de drivere | frânghia trasă din două părți | bidirecțional ≠ simultan; protocolul decide cine vorbește | [Capitolul 6](#capitolul-6) |
| Dinamica | ușa cu arc | coborâre rapidă, urcare prin Rp · C ([Sesiunea 31](/ro/sessions/embedded-hil/session-31)) | [Capitolul 1](#capitolul-1) |

### 11.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. De ce un „1” de 3,3 V e citit corect de o intrare TTL de 5 V, dar poate să nu fie citit de o intrare CMOS de 5 V? [→ răspuns](#raspuns-1)

2\. Ce se întâmplă electric când o ieșire de 5 V e legată direct la un pin ESP32-S3? [→ răspuns](#raspuns-2)

3\. Un BSS138 are poarta la 3,3 V și sursa la 3,3 V. Conduce? De ce? [→ răspuns](#raspuns-3)

4\. În starea 2, cu Rp = 4,7 kΩ pe ambele părți, ce curent trebuie să absoarbă pinul ESP32? [→ răspuns](#raspuns-4)

5\. Explică pas cu pas cum trece un „0” de pe partea de 5 V pe partea de 3,3 V. [→ răspuns](#raspuns-5)

6\. De ce convertorul nu are nevoie de un semnal de direcție? [→ răspuns](#raspuns-6)

7\. Ce înseamnă „ȘI cablat” și ce magistrală folosește principiul? [→ răspuns](#raspuns-7)

8\. De ce un circuit de 5 V pornit nu alimentează pe din dos placa ESP32 oprită, prin acest canal? [→ răspuns](#raspuns-8)

9\. ESP32 scoate „1” push-pull pe LV1, iar circuitul de 5 V trage HV1 la 0. Ce se întâmplă? [→ răspuns](#raspuns-9)

10\. La o parte joasă de 1,8 V, de ce un BSS138 cu V_th = 1,5 V e la limită? [→ răspuns](#raspuns-10)

11\. La testul cu funcția de diodă, citești ~0 V pe un canal în ambele sensuri. Ce înseamnă? [→ răspuns](#raspuns-11)

12\. De ce urcarea liniei e mai lentă decât coborârea? [→ răspuns](#raspuns-12)

### 11.3 Ce urmează

În [Sesiunea 31: Dinamica și limitele convertorului; comparația cu alte tipuri](/ro/sessions/embedded-hil/session-31) folosești direct ce ai învățat aici.

## Capitolul Bonus: Curentul care găsește un drum pe care nu l-ai desenat 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
În această sesiune vezi că un convertor de nivel are mai multe stări decât „0” și „1”: cine trage linia, care parte e alimentată, prin ce diodă poate trece curentul când nu te aștepți. Cele două incidente sunt despre exact asta: un curent care a găsit un drum neprevăzut în milisecundele dintre două conectări, și un tranzistor care s-a deschis în fracțiunea de secundă în care nimeni nu controla încă poarta lui.
:::

### B.1 Mercury-Redstone 1: „zborul de zece centimetri” (21 noiembrie 1960)

MR-1 trebuia să fie primul zbor al capsulei Mercury pe racheta Redstone, fără om la bord. La aprindere, motorul a pornit, racheta s-a ridicat câțiva centimetri (istoria oficială NASA vorbește de cel mult patru-cinci inci, ~10 cm) și motorul s-a oprit. Racheta s-a așezat înapoi pe rampă, turnul de salvare a plecat singur, iar parașutele capsulei s-au deschis lângă rachetă.

Cauza a fost găsită la două prize din coada rachetei, care se desprind la decolare: una ducea alimentarea, cealaltă comenzile. La MR-1, priza de alimentare s-a desprins cu câteva zeci de milisecunde înaintea celei de comandă (21 ms în istoria NASA „This New Ocean”, 29 ms în fișa NSSDCA). În acel interval racheta nu mai era legată la masa rampei, iar o parte din curentul care în mod normal se întorcea la masă prin priza de alimentare a trecut prin **releul de „oprire normală” a motorului și prin dioda lui spre masă**. Releul a închis și a dat comanda de oprire.

Comportamentul nu putea fi văzut la verificările de dinainte de zbor: apărea doar când racheta nu era legată la masă. Remedierea a fost un cablu de masă destul de lung cât să rămână conectat până se desprind toate prizele, plus o modificare prin care semnalul de oprire putea ajunge la capsulă doar după 130 de secunde de funcționare a motorului.

**Legătura cu sesiunea:** alimentarea inversă și dioda internă (Capitolele 1 și 2). Un curent care nu mai are drumul obișnuit spre masă își găsește altul, prin orice diodă care i se deschide. Avertismentul despre ordinea alimentărilor (Capitolul 5) e aceeași idee: stările „pe jumătate conectat” sunt stări reale ale circuitului.

**Lecția pentru tester:** Testează și tranzițiile, nu doar stările finale: ce se întâmplă în milisecundele în care o parte e conectată și alta nu, o parte alimentată și alta nu. Un test care verifică circuitul doar complet legat nu vede drumurile care apar la conectare și la deconectare.

*Surse:* [NASA, „This New Ocean: A History of Project Mercury” (SP-4201), cap. 9-7, „MR-1: The Four-Inch Flight”](https://sma.nasa.gov/LaunchVehicle/assets/the-four-inch-flight.pdf); [NASA NSSDCA, „Mercury Redstone 1” (fișa misiunii)](https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=MERCR1)

### B.2 WIRE: tranzistorul care s-a deschis la pornire (martie 1999)

WIRE (Wide-Field Infrared Explorer) era un telescop NASA în infraroșu, răcit cu hidrogen solid, lansat pe 4 martie 1999 cu o rachetă Pegasus XL. Capacul telescopului trebuia ejectat mai târziu, cu dispozitive pirotehnice. A ieșit însă imediat după intrarea pe orbită, **la o fracțiune de secundă după ce cutia electronică a pirotehnicii a fost alimentată prima dată**. Hidrogenul expus la Soare s-a evaporat în cel mult 48 de ore, iar misiunea științifică s-a pierdut.

Raportul de investigație al Goddard descrie lanțul: pirotehnica se aprindea când erau îndeplinite două condiții, **releul de armare închis și un tranzistor FET deschis**, ambele comandate de un circuit logic programabil (FPGA). Semnalele de reset care trebuiau să țină ieșirile oprite la pornire nu se stabileau imediat, pentru că **oscilatorul de ceas pornea încet**. Pe unitatea de test, la o pornire „la rece”, raportul arată un impuls de curent de ~1,6 ms spre ieșiri la ~13,5 ms după alimentare; inițiatorul pirotehnic se aprinde în ~1 ms.

Comisia NASA a subliniat că **nicio componentă nu s-a defectat**: sistemul a funcționat cum fusese proiectat, iar proiectul nu ținuse cont de comportamentul la pornire, cunoscut dar subtil, al unei componente. Simulatoarele folosite la teste nu aveau fidelitatea necesară ca să prindă problema, iar fișele tehnice ale FPGA-ului și ale oscilatorului nu documentau tranzitoriul de pornire.

**Legătura cu sesiunea:** MOSFET-ul și poarta lui (Capitolul 2): tranzistorul conduce când V_GS trece de prag, indiferent dacă cineva „a vrut” asta. Ordinea alimentărilor (Capitolul 5) și verificările statice (Capitolul 9) pornesc de la aceeași întrebare: în ce stare e fiecare linie înainte ca totul să fie alimentat?

**Lecția pentru tester:** Caracterizează pornirea și oprirea, nu doar funcționarea stabilă. Pentru orice acțiune ireversibilă (o sarcină pornită, un releu, o scriere în flash), întreabă ce face ieșirea în primele milisecunde după alimentare și pune un test care se uită exact acolo.

*Surse:* [NASA, comunicatul 99-74, „Investigation Finds Design Errors Caused WIRE Spacecraft Failure” (25 iunie 1999)](https://www3.nasa.gov/home/hqnews/1999/99-074.txt); [NASA GSFC, R. B. Katz, „Small Explorer WIRE Failure Investigation Report” (27 mai 1999)](https://ntrs.nasa.gov/api/citations/20000021519/downloads/20000021519.pdf)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*De ce un „1” de 3,3 V e citit corect de o intrare TTL de 5 V, dar poate să nu fie citit de o intrare CMOS de 5 V?*

Pragul V_IH al unei intrări TTL e 2,0 V (sub 3,3 V), iar la CMOS de 5 V e 0,7 · 5 = 3,5 V (peste 3,3 V): „1”-ul cade în zona nedefinită.

### A.2 Întrebarea 2 {#raspuns-2}

*Ce se întâmplă electric când o ieșire de 5 V e legată direct la un pin ESP32-S3?*

Dioda de protecție a pinului conduce spre alimentarea internă de 3,3 V, iar curentul intră în cip prin pin, peste limitele lui.

### A.3 Întrebarea 3 {#raspuns-3}

*Un BSS138 are poarta la 3,3 V și sursa la 3,3 V. Conduce? De ce?*

Nu: V_GS = 0 V, sub pragul de 0,8–1,5 V. Contează tensiunea porții față de sursă, nu față de masă.

### A.4 Întrebarea 4 {#raspuns-4}

*În starea 2, cu Rp = 4,7 kΩ pe ambele părți, ce curent trebuie să absoarbă pinul ESP32?*

I = 3,3 / 4,7 k + 5 / 4,7 k ≈ 0,70 + 1,06 = **1,77 mA**.

### A.5 Întrebarea 5 {#raspuns-5}

*Explică pas cu pas cum trece un „0” de pe partea de 5 V pe partea de 3,3 V.*

HV1 coboară la 0; dioda internă (anod pe LV1) conduce și coboară LV1 la ~0,7 V; V_GS devine ~2,6 V, peste prag; canalul se deschide și trage LV1 până aproape de 0.

### A.6 Întrebarea 6 {#raspuns-6}

*De ce convertorul nu are nevoie de un semnal de direcție?*

Direcția rezultă din partea care trage linia în jos: starea 2 sau starea 3. Cât timp nimeni nu trage, starea 1 ține fiecare parte la nivelul ei.

### A.7 Întrebarea 7 {#raspuns-7}

*Ce înseamnă „ȘI cablat” și ce magistrală folosește principiul?*

Linia e „1” doar dacă nicio parte nu o trage în jos și „0” dacă oricare o trage. E principiul magistralei I²C, cu participanți open-drain.

### A.8 Întrebarea 8 {#raspuns-8}

*De ce un circuit de 5 V pornit nu alimentează pe din dos placa ESP32 oprită, prin acest canal?*

Cu partea joasă nealimentată, poarta e la 0 V, deci canalul e închis, iar dioda internă e polarizată invers de 5 V de pe drenă: nu există cale de curent spre partea joasă.

### A.9 Întrebarea 9 {#raspuns-9}

*ESP32 scoate „1” push-pull pe LV1, iar circuitul de 5 V trage HV1 la 0. Ce se întâmplă?*

Conflict de drivere: canalul e închis, dar dioda internă conduce de la LV1 spre HV1, iar curentul e limitat doar de ieșirile celor doi pini.

### A.10 Întrebarea 10 {#raspuns-10}

*La o parte joasă de 1,8 V, de ce un BSS138 cu V_th = 1,5 V e la limită?*

În starea 2, V_GS = 1,8 V, doar 0,3 V peste prag: canalul se deschide slab, cu rezistență mare și front lent.

### A.11 Întrebarea 11 {#raspuns-11}

*La testul cu funcția de diodă, citești ~0 V pe un canal în ambele sensuri. Ce înseamnă?*

Între LV1 și HV1 e un scurtcircuit: tranzistorul e probabil străpuns (de exemplu de ESD). Canalul nu se folosește.

### A.12 Întrebarea 12 {#raspuns-12}

*De ce urcarea liniei e mai lentă decât coborârea?*

Coborârea e făcută activ de pinul care trage în jos, prin canalul deschis; urcarea e făcută doar de pull-up-uri, care încarcă capacitățile nodurilor cu τ = R · C.

---

- ⬅️ [Sesiunea 29: Practic: montajul condus de firmware, verificat automat, cu raport](/ro/sessions/embedded-hil/session-29)
- ➡️ **Sesiunea următoare:** [Sesiunea 31: Dinamica și limitele convertorului; comparația cu alte tipuri](/ro/sessions/embedded-hil/session-31)
