---
title: "Sesiunea 24: Cipul, modulul și placa: ce e fizic pe ESP32-S3 N16R8"
description: "deosebești cipul (SoC), modulul (cip + flash + PSRAM + antenă) și placa de dezvoltare; explici cele cinci feluri de memorie (ROM, SRAM, RTC, flash, PSRAM) "
---

# Sesiunea 24: Cipul, modulul și placa: ce e fizic pe ESP32-S3 N16R8

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-24.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-24-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_4_ESP32S3.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 4 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- deosebești **cipul** (SoC), **modulul** (cip + flash + PSRAM + antenă) și **placa de dezvoltare**;
- explici cele cinci feluri de memorie (ROM, SRAM, RTC, flash, PSRAM) și ce înseamnă **N16R8**;
- citești harta pinilor și știi ce pini **nu** sunt liberi (strapping, flash, PSRAM octal, USB);
- calculezi căderea și puterea pe **regulatorul liniar (LDO)** și înțelegi limitele lui;
- deosebești cele **două porturi USB** și identifici placa după VID:PID;
- explici butoanele RST și BOOT, **secvența de pornire** și resetul automat prin DTR/RTS;
- verifici placa pe banc, înainte de primul program scris de tine.
:::

::: tip 💾 Codul sesiunii
Proiectele din această sesiune (`porturi_seriale.py`) sunt în depozitul de cod al cursului: [folderul pe GitHub](https://github.com/gdatcu/embedded-hil-lab/tree/main/modul-4-esp32-s3/sesiunea-24) sau [arhiva ZIP](https://github.com/gdatcu/embedded-hil-lab/raw/main/arhive/embedded-hil-sesiunea-24.zip). Tot codul cursului: [github.com/gdatcu/embedded-hil-lab](https://github.com/gdatcu/embedded-hil-lab).
:::

Până acum, placa ESP32-S3 a fost pentru tine o piesă care trebuie lipită ([Sesiunea 18](/ro/sessions/embedded-hil/session-18)) și o sursă de 3,3 V și 5 V ([Sesiunea 23](/ro/sessions/embedded-hil/session-23)). Înainte să-i scrii primul program, merită să știi ce ai în mână: un **cip** închis într-un **modul**, montat pe o **placă de dezvoltare**. Fiecare nivel adaugă ceva și fiecare îți ia ceva: unii pini sunt ocupați de memorie, alții decid cum pornește placa, iar regulatorul și USB-ul au limitele lor. Capitolul se termină cu verificări la banc făcute **fără program scris de tine**, doar cu UT139C și cu laptopul.

> **📋 Sursa datelor**
>
> **Cipul ESP32-S3 (din fișa tehnică, transcrisă într-un rezumat public):** două nuclee Xtensa LX7 până la **240 MHz**; **384 KB ROM**, **512 KB SRAM** internă, câte **8 KB** de memorie RTC rapidă și lentă; până la 32 MB flash și 32 MB PSRAM externe, prin cache; **45 de GPIO**, numerotați 0–21 și 26–48 (GPIO22–25 nu există); GPIO26–32 sunt folosiți de memoria flash; pe modulele cu PSRAM octal, **GPIO35, 36 și 37** sunt ocupați de PSRAM; cristal de **40 MHz** pe modul; USB OTG full-speed (12 Mbit/s) și USB Serial/JTAG pe GPIO19/20; consola UART0 pe GPIO43/44. **Placa de referință ESP32-S3-DevKitC-1 (ghidul Espressif):** regulator LDO 5 V → 3,3 V; un port USB–UART și un port USB nativ; butonul **Boot** (ținut apăsat, apoi Reset → modul de descărcare) și butonul **Reset**; LED RGB adresabil pe **GPIO38** (la versiunea 1.0 a plăcii, alt pin); LED de alimentare; trei moduri de alimentare care **se exclud reciproc** (USB, pinul 5V sau pinul 3V3). **Ghidul Espressif de proiectare:** pinul de reset nu are voie să rămână flotant; întârziere RC recomandată pe el de **10 kΩ și 1 µF**; alimentarea trebuie să se stabilizeze **cel puțin 50 µs** înainte ca cipul să fie pornit. **De verificat pe placa ta:** inscripția modulului (presupunem **ESP32-S3-WROOM-1-N16R8**: 16 MB flash quad, 8 MB PSRAM octal, 3,3 V), modelul convertorului USB–UART, pinul LED-ului RGB (38 sau 48), tipul regulatorului. Plăcile „N16R8” compatibile nu sunt fabricate de Espressif și pot diferi de DevKitC-1. **Ilustrativ:** timpii de acces ai memoriilor, căderea regulatorului, pragul de pornire pe EN, VID:PID-urile convertoarelor (cu excepția celui Espressif).

**🆕 Concepte noi:** cipul (SoC), modulul și placa de dezvoltare · nucleele procesorului și ceasul · ierarhia memoriilor: registre, SRAM, cache, flash, PSRAM · execuția direct din flash (XIP) · ce înseamnă „N16R8” · magistrala Quad și Octal SPI · perifericele și matricea GPIO · domeniul RTC și somnul · harta pinilor disponibili · regulatorul liniar LDO: căderea minimă și căldura · cele două porturi USB: convertorul USB–UART și USB-ul nativ · identificarea dispozitivelor USB (VID:PID) · butoanele BOOT și RST · întârzierea de pornire RC pe pinul EN · secvența de pornire: ROM, încărcătorul, programul · modul de descărcare · auto-reset-ul prin DTR și RTS

::: details 🔣 Notații noi în Modulul 4 (deschide când întâlnești un simbol nou)

| Semn | Cum se citește | Ce înseamnă |
|---|---|---|
| SoC | „es-o-ci” | system on a chip: procesor, memorii, periferice și radio într-un singur cip (Sesiunea 24) |
| MHz | „megahertz” | milioane de bătăi de ceas pe secundă; 240 MHz = o bătaie la ~4,2 ns (Sesiunea 24) |
| KB, MB | „kilobyte”, „megabyte” | 1 KB = 1 024 de octeți, 1 MB = 1 024 KB (în fișele de memorie) (Sesiunea 24) |
| ROM, SRAM, PSRAM | — | memoria imprimată la fabricare; memoria internă rapidă; memoria externă de lucru, mai lentă (Sesiunea 24) |
| flash | — | memoria care păstrează programul și datele fără alimentare (Sesiunea 24) |
| XIP | „execute in place” | programul rulează direct din flash, prin cache, fără să fie copiat întâi (Sesiunea 24) |
| Quad / Octal SPI | — | magistrala dintre cip și memorie, cu 4 sau 8 fire de date (Sesiunea 24) |
| LDO | „el-de-o” | regulator liniar cu cădere mică (low dropout) (Sesiunea 24) |
| V_DO | „V dropout” | diferența minimă dintre intrarea și ieșirea unui regulator ca să mai regleze (Sesiunea 24) |
| EN | „enable” | pinul de pornire / reset al cipului (CHIP_PU); pe placă, butonul RST (Sesiunea 24) |
| DTR, RTS | — | două linii de control ale portului serial, folosite de auto-reset (Sesiunea 24) |
| VID:PID | „vendor ID : product ID” | perechea de numere prin care un dispozitiv USB se identifică (Sesiunea 24) |
| .o, .elf, .bin | — | fișier obiect (un .c compilat); programul legat, cu nume; imaginea de scris în flash (Sesiunea 25) |
| 0x… | „hexazecimal” | număr în baza 16: 0x10000 = 65 536 (Sesiunea 4, Sesiunea 25) |
| f_tick, T_tick | „frecvența / perioada tick-ului” | ritmul planificatorului FreeRTOS; 100 Hz → 10 ms (Sesiunea 25) |
| baud | „bod” | biți pe secundă pe linia serială; 115 200 implicit (Sesiunea 25) |
| 8N1 | „opt-en-unu” | 8 biți de date, fără paritate, 1 bit de stop (Sesiunea 25) |
| ISR | „i-es-ar” | rutina de întrerupere (interrupt service routine): funcția scurtă rulată la un eveniment hardware (Sesiunea 26) |
| PRAG, T | — | numărul de citiri identice cerut de filtrul prin numărare și intervalul dintre citiri; t_confirmare ≈ PRAG · T (Sesiunea 26) |
| volatile | — | cuvânt C: valoarea poate fi schimbată din afara codului vizibil (de exemplu de o ISR) (Sesiunea 26) |
| SAR | „es-a-er” | ADC cu aproximări succesive: un bit decis la fiecare comparație (Sesiunea 27) |
| eFuse | „i-fiuz” | memorie din cip care se scrie o singură dată, la fabrică; ține datele de calibrare (Sesiunea 27) |
| σ_q | „sigma q” | abaterea standard a erorii de cuantizare: LSB / √12 (Sesiunea 27) |
| N | — | numărul de citiri mediate; σ_medie = σ / √N (Sesiunea 12, Sesiunea 27) |
| \n, \r | „new line”, „carriage return” | caracterele de sfârșit de linie; „\n” încheie o comandă (Sesiunea 28) |
| timeout | „termen limită” | cât aștepți un răspuns înainte să declari eșec (Sesiunea 28) |
| fixture, scope | — | funcție pytest de setup/teardown și durata ei de viață: session, function (Sesiunea 28) |
| p50, p95 | „percentila 50 / 95” | valoarea sub care cad 50 % / 95 % din măsurători (Sesiunea 28) |

:::

> 💡 Știai că? Această sesiune este **Capitolul 4.1** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

---

**📘 Partea A — Trei niveluri: cip, modul, placă**

![Fig. 1 — Cipul ESP32-S3 e în modul (cutia metalică), modulul e pe placa de dezvoltare (structura tipică)](/images/sessions/embedded-hil/m4/fig138_niveluri.png)
<span class="image-caption">**Fig. 1** — Cipul ESP32-S3 e în modul (cutia metalică), modulul e pe placa de dezvoltare (structura tipică)</span>

## Capitolul 1: Cipul (SoC) {#capitolul-1}

ESP32-S3 e un **SoC** (system on a chip): într-o singură bucată de siliciu de câțiva milimetri stau procesorul, memoria internă, perifericele (UART, I²C, SPI, ADC, timere) și radioul Wi-Fi + Bluetooth LE. Un microcontroler clasic are procesor, memorie și periferice; un SoC ca acesta are în plus radioul și un procesor mult mai puternic.

::: tip 💡 Analogia QualiAdept: motorul, mașina și mașina de școală

**Cipul** e motorul: face toată treaba, dar singur nu-l poți folosi. **Modulul** e mașina: motorul montat, cu rezervor (memoria flash), cutie de viteze (cristalul) și antenă. **Placa de dezvoltare** e mașina de școală: aceeași mașină, cu pedale în plus pentru instructor (butoanele BOOT și RST, convertorul USB). Pe placa ta lucrezi cu toate trei.

:::

### 1.1 Nucleele și ceasul

Procesorul are **două nuclee**, adică două unități care pot executa instrucțiuni în paralel. Ritmul lor e dat de un **ceas**: un semnal care bate de până la **240 de milioane de ori pe secundă** (240 MHz). O bătaie durează:

```text
T = 1 / f = 1 / 240 · 10⁶ Hz ≈ 4,2 ns
```

Se citește „perioada e unu supra frecvență”. La fiecare bătaie, nucleul face un pas mic dintr-o instrucțiune. Ceasul de bază vine dintr-un **cristal de cuarț de 40 MHz** de pe modul, iar un circuit din cip (PLL) îl înmulțește până la frecvența de lucru.

::: tip 💡 Analogia QualiAdept: doi bucătari și metronomul

Două nuclee sunt doi bucătari în aceeași bucătărie: pot găti două feluri în paralel, dar împart același frigider (memoria) și trebuie să nu-și ia unul altuia ingredientele. Ceasul e metronomul care bate ritmul: la fiecare bătaie, fiecare bucătar face o mișcare. Cristalul e diapazonul după care e acordat metronomul: vibrează extrem de stabil, la o singură frecvență.

:::

::: details 🔬 Pentru curioși: de ce cuarț

Cuarțul e **piezoelectric**: se deformează când primește tensiune și produce tensiune când e deformat. Tăiat la o anumită dimensiune, vibrează la o frecvență proprie foarte stabilă, ca un leagăn LC ([Sesiunea 22](/ro/sessions/embedded-hil/session-22)), dar de mii de ori mai „ascuțit”. De aceea ceasurile de mână cu cuarț sunt precise. Frecvența unui cristal obișnuit e garantată la câteva zeci de ppm ([Sesiunea 4](/ro/sessions/embedded-hil/session-4)): 20 ppm din 40 MHz înseamnă ±800 Hz (ilustrativ).

:::

## Capitolul 2: Memoriile: de ce sunt cinci feluri {#capitolul-2}

![Fig. 2 — Ierarhia memoriilor ESP32-S3 N16R8: capacitatea crește, viteza scade (timpii sunt ordine de mărime ilustrative)](/images/sessions/embedded-hil/m4/fig139_memorii.png)
<span class="image-caption">**Fig. 2** — Ierarhia memoriilor ESP32-S3 N16R8: capacitatea crește, viteza scade (timpii sunt ordine de mărime ilustrative)</span>

Nicio memorie nu e în același timp mare, rapidă, ieftină și păstrătoare de date fără curent. De aceea cipul combină mai multe, fiecare cu rolul ei:

| Memoria | Cât (N16R8) | Păstrează fără curent? | Rolul | Analogia |
|---|---|---|---|---|
| **registre** | câțiva octeți per nucleu | nu | numerele cu care nucleul lucrează chiar acum | ce ții în mână |
| **SRAM internă** | 512 KB | nu | variabilele, stiva, codul care trebuie să fie rapid | biroul de lucru |
| **cache** | zeci de KB (din SRAM) | nu | copii ale bucăților din flash și PSRAM folosite des | carnetul de pe birou |
| **ROM** | 384 KB | da (imprimată la fabricare) | primul încărcător și funcții de bază; nu se poate șterge | cartea tipărită |
| **flash** | 16 MB | da | programul tău și datele care rămân după oprire | raftul bibliotecii |
| **PSRAM** | 8 MB | nu | date mari: imagini, buffere audio, liste lungi | depozitul din curte |
| **RTC** | 8 + 8 KB | da, în somn adânc | datele păstrate cât cipul doarme | sertarul încuiat de pe noptieră |

::: tip 💡 Analogia QualiAdept: biroul, carnetul și biblioteca

Lucrezi la un birou mic (SRAM). Cărțile stau în bibliotecă, pe raft (flash): încap multe și nu se pierd peste noapte, dar fiecare drum până la raft durează. Ca să nu te tot plimbi, copiezi în carnetul de pe birou (cache) paginile de care ai nevoie des. Depozitul din curte (PSRAM) ține lucruri mari, de care ai nevoie din când în când. Seara, biroul și carnetul se golesc; raftul și cartea tipărită (ROM) rămân.

:::

### 2.1 Programul rulează direct din flash (XIP)

Programul tău stă în flash, nu în SRAM. Cipul nu-l copiază tot în SRAM (n-ar încăpea: 16 MB față de 512 KB), ci îl **execută direct din flash**, prin cache: când nucleul cere o instrucțiune, cache-ul o aduce din flash împreună cu vecinele ei, presupunând că vor urma. Mecanismul se numește **XIP** (execute in place). Dacă instrucțiunea e deja în cache, merge repede; dacă nu, nucleul așteaptă flash-ul.

::: tip 💡 Analogia QualiAdept: cititul unei cărți de pe raft

Nu fotocopiezi toată enciclopedia ca s-o citești. Iei de pe raft capitolul de care ai nevoie și îl ții deschis pe birou. Dacă următoarea pagină e în același capitol, o ai deja în față; dacă sari la alt volum, te ridici și mergi la raft.

:::

::: info 🧠 De ce contează pentru teste

Același cod poate rula mai repede sau mai încet după cum e sau nu în cache. Un test care măsoară timpi foarte mici (microsecunde) poate da rezultate diferite la prima rulare față de următoarele: prima rulare „umple carnetul”. E același efect ca la o aplicație web, unde primul apel după pornire e lent (cache rece), iar următoarele sunt rapide.

:::

### 2.2 Ce înseamnă „N16R8” și de ce îți ia trei pini

Codul de pe modul descrie memoriile: **N16** = 16 MB flash, **R8** = 8 MB PSRAM. La modulul ESP32-S3-WROOM-1-N16R8, flash-ul e legat pe o magistrală **Quad SPI** (4 fire de date), iar PSRAM-ul pe una **Octal SPI** (8 fire de date). Magistrala quad folosește pinii GPIO26–32, care oricum nu ies pe placă. Magistrala octală are nevoie de **încă trei fire**, iar acestea sunt **GPIO35, 36 și 37**.

::: tip 💡 Analogia QualiAdept: autostrada cu benzi în plus

O magistrală cu 8 fire de date e o autostradă cu 8 benzi: trec de două ori mai multe mașini (date) în același timp decât pe 4 benzi. Benzile în plus trebuie însă luate de undeva: au fost construite pe trei străzi din oraș (GPIO35–37), care acum sunt închise traficului local. Străzile încă apar pe hartă (pe barele de pini ale plăcii), dar nu mai poți circula pe ele.

:::

::: danger ⚠️ Pinii 35–37 apar pe placă, dar nu-i folosi

Ghidul DevKitC-1 notează explicit: la modulele cu memorie octală, GPIO35, 36 și 37 sunt folosiți pentru comunicarea internă cu memoria și **nu sunt disponibili**. Un fir legat la ei poate bloca accesul la PSRAM: programul se oprește în moduri greu de explicat. Pe barele plăcii îi marchezi cu bandă.

:::

::: details 🔬 Pentru curioși: N16R8 vs N16R8V

La unele module (de exemplu ESP32-S3-WROOM-2-N16R8V), și flash-ul e octal și lucrează la **1,8 V** („V” de la voltaj). Atunci sunt ocupați și GPIO33–34, iar pinul de configurare GPIO45 trebuie tratat cu și mai multă grijă ([Sesiunea 21](/ro/sessions/embedded-hil/session-21)). Diferența dintre „N16R8” și „N16R8V” e o literă pe cutia metalică, dar schimbă harta pinilor. De aceea inscripția modulului e prima verificare de la banc.

:::

## Capitolul 3: Perifericele și matricea GPIO {#capitolul-3}

**Perifericele** sunt circuite specializate din cip, care fac o treabă anume fără să ocupe procesorul: UART-ul trimite și primește octeți pe un fir serial, I²C și SPI vorbesc cu senzori, ADC-ul măsoară tensiuni ([Sesiunea 21](/ro/sessions/embedded-hil/session-21)), timerele numără timp, modulul LEDC generează PWM ([Sesiunea 5](/ro/sessions/embedded-hil/session-5)). Procesorul doar le dă comenzi și citește rezultatele.

::: tip 💡 Analogia QualiAdept: angajații specializați

Directorul (procesorul) nu scrie singur scrisorile, nu răspunde la telefon și nu ține contabilitatea. Are o secretară (UART), un contabil (timerele), un curier (SPI). Le dă sarcini și verifică rezultatele, iar între timp face altceva. Fără ei, ar face totul singur, încet.

:::

Cum ajunge un periferic la un pin? Prin **matricea GPIO**: un comutator intern care poate lega aproape orice periferic de aproape orice pin. Poți scoate UART-ul pe GPIO17 sau pe GPIO5, după cum îți convine la montaj. Câteva funcții sunt însă legate fix de anumiți pini: canalele ADC (ADC1 pe GPIO1–10), USB-ul nativ (GPIO19/20), atingerea capacitivă (GPIO1–14).

::: tip 💡 Analogia QualiAdept: centrala telefonică veche

La o centrală telefonică veche, operatoarea putea lega orice abonat de orice altul, mutând un cablu. Matricea GPIO e operatoarea: leagă perifericul dorit de pinul dorit. Unele linii sunt însă „directe” și nu trec prin centrală: ADC-ul e cablat direct pe anumiți pini, ca o linie roșie care merge doar între două birouri.

:::

### 3.1 Domeniul RTC: paznicul de noapte

O parte mică a cipului, numită **domeniul RTC**, rămâne alimentată când restul doarme (somnul adânc: ~7–8 µA, [Sesiunea 9](/ro/sessions/embedded-hil/session-9)). Păstrează memoria RTC, numără timpul și urmărește câțiva pini (GPIO0–21) ca să trezească cipul. Pinii GPIO38–48 nu pot trezi cipul din somnul adânc.

::: tip 💡 Analogia QualiAdept: paznicul de noapte al clădirii

Noaptea, birourile sunt închise și luminile stinse (nucleele și radioul opriți). Paznicul (domeniul RTC) stă la intrare cu o lanternă, consumă foarte puțin și ține cheile (memoria RTC). Când sună cineva la una dintre ușile pe care le supraveghează (GPIO0–21) sau când sună ceasul deșteptător (timerul), aprinde luminile și trezește clădirea.

:::

## Capitolul 4: Harta pinilor: 49 de numere, 45 de pini, mult mai puțini liberi {#capitolul-4}

![Fig. 3 — Harta numerelor GPIO pe modulul N16R8: ce există, ce e ocupat, ce e rezervat și ce e liber](/images/sessions/embedded-hil/m4/fig140_harta_gpio.png)
<span class="image-caption">**Fig. 3** — Harta numerelor GPIO pe modulul N16R8: ce există, ce e ocupat, ce e rezervat și ce e liber</span>

| Grupa | Pini | Pentru montajele tale |
|---|---|---|
| nu există | GPIO22–25 | numerotarea îi sare; un program care parcurge „toți pinii de la 0 la 48” trebuie să-i ocolească |
| memoria flash | GPIO26–32 | nu ies pe placă; interzis |
| PSRAM octal (N16R8) | GPIO35–37 | ies pe placă, dar **interzis** (secțiunea [Sesiunea 14](/ro/sessions/embedded-hil/session-14)) |
| configurare la pornire | GPIO0, 3, 45, 46 | evită ([Sesiunea 21](/ro/sessions/embedded-hil/session-21)): decid cum pornește placa |
| USB nativ | GPIO19, 20 | rezervați cât folosești portul „USB” |
| consola UART0 | GPIO43 (TX), 44 (RX) | rezervați: pe aici vin mesajele plăcii prin portul „COM” |
| JTAG | GPIO39–42 | liberi dacă nu folosești depanarea pe acești pini |
| LED-ul RGB al plăcii | GPIO38 sau 48 | ocupat de LED; verifici versiunea plăcii |
| ADC2 | GPIO11–18 (și 19–20) | pini digitali buni; măsurări analogice doar fără Wi-Fi ([Sesiunea 21](/ro/sessions/embedded-hil/session-21)) |
| **ADC1 și liberi** | GPIO1–10, 21, 47, (33, 34) | **prima alegere**: aici sunt GPIO4, 5, 6 din [Sesiunea 23](/ro/sessions/embedded-hil/session-23) |

::: tip 💡 Analogia QualiAdept: parcarea cu locuri rezervate

Parcarea are 49 de numere pictate, dar patru locuri nu au fost niciodată construite (22–25). Unele sunt ale directorului (memoria), altele pentru ambulanță (USB, consola), altele au borne care decid cum se deschide bariera dimineața (pinii de configurare). Locurile cu adevărat libere sunt mai puține decât numerele de pe asfalt. Înainte să parchezi, citești plăcuța.

:::

> **🔧 Harta lipită pe banc**
>
> Tipărește figura și lipește-o lângă breadboard. Marchează cu bandă colorată, direct pe barele de pini ale plăcii, pinii interziși (35–37) și cei de configurare (0, 3, 45, 46). La fiecare montaj nou, primul pas e să verifici fiecare fir după hartă.

---

**📘 Partea B — Placa de dezvoltare**

![Fig. 4 — Schema bloc a unei plăci ESP32-S3 de dezvoltare: porturile USB, convertorul, regulatorul, butoanele și modulul (după DevKitC-1)](/images/sessions/embedded-hil/m4/fig141_schema_bloc.png)
<span class="image-caption">**Fig. 4** — Schema bloc a unei plăci ESP32-S3 de dezvoltare: porturile USB, convertorul, regulatorul, butoanele și modulul (după DevKitC-1)</span>

## Capitolul 5: Alimentarea: regulatorul liniar (LDO) {#capitolul-5}

Portul USB dă 5 V, cipul vrea 3,0–3,6 V ([Sesiunea 22](/ro/sessions/embedded-hil/session-22)). Între ele stă un **regulator liniar** (LDO), care coboară tensiunea la 3,3 V și o ține acolo, oricât ar varia intrarea sau consumul (în limitele lui).

::: tip 💡 Analogia QualiAdept: robinetul automat care ține nivelul

Un regulator liniar e un robinet automat între un rezervor sus (5 V) și o găleată (3,3 V). Un plutitor deschide robinetul mai mult când găleata se golește și îl închide când se umple, ca nivelul să rămână fix. Diferența de înălțime dintre rezervor și găleată nu e folosită la nimic: apa doar „cade” prin robinet.

:::

![Fig. 5 — Stânga: ieșirea unui regulator liniar urmează intrarea până la căderea minimă (ilustrativ). Dreapta: puterea care se pierde pe regulator, față de cea care ajunge la placă](/images/sessions/embedded-hil/m4/fig142_ldo.png)
<span class="image-caption">**Fig. 5** — Stânga: ieșirea unui regulator liniar urmează intrarea până la căderea minimă (ilustrativ). Dreapta: puterea care se pierde pe regulator, față de cea care ajunge la placă</span>

### 5.1 Căderea minimă (dropout)

Robinetul funcționează doar dacă rezervorul e **mai sus** decât găleata cu o diferență minimă. Pentru regulator, diferența se numește **căderea minimă V_DO** (dropout): dacă intrarea scade sub V_out + V_DO, ieșirea nu mai poate fi ținută la 3,3 V și scade odată cu intrarea.

```text
V_in,min = V_out + V_DO
```

**Exemple (ilustrative):** un regulator vechi cu V_DO ≈ 1,1 V cere cel puțin 3,3 + 1,1 = 4,4 V la intrare. Din USB (4,75–5,25 V) merge, dar cu marjă mică: la un cablu lung și subțire ([Sesiunea 19](/ro/sessions/embedded-hil/session-19)) care pierde 0,5 V la vârful de consum, intrarea ajunge la ~4,3 V și ieșirea coboară. Un LDO modern cu V_DO ≈ 0,3 V are nevoie doar de 3,6 V la intrare.

### 5.2 Căldura de pe regulator

Același curent trece prin regulator și prin placă. Pe regulator rămâne diferența de tensiune, deci puterea pierdută acolo e ([Sesiunea 2](/ro/sessions/embedded-hil/session-2)):

```text
P_reg = (V_in − V_out) · I
```

**Exemplu:** la transmisia Wi-Fi, ~340 mA ([Sesiunea 9](/ro/sessions/embedded-hil/session-9)): P_reg = (5,0 − 3,3) × 0,34 ≈ **0,58 W**, transformați în căldură pe o piesă de câțiva milimetri. Cu o rezistență termică de ordinul a 100 K/W (ilustrativ, [Sesiunea 13](/ro/sessions/embedded-hil/session-13), [Sesiunea 20](/ro/sessions/embedded-hil/session-20)), regulatorul se încălzește cu ~58 °C peste temperatura camerei. Randamentul unui regulator liniar e cel mult V_out / V_in = 3,3 / 5 ≈ **66 %**: o treime din energia luată din USB se face căldură, indiferent de calitatea regulatorului.

::: danger ⚠️ Regulatorul plăcii nu e o sursă pentru montaje mari

Prin pinul 3V3 al plăcii poți alimenta montaje mici ([Sesiunea 23](/ro/sessions/embedded-hil/session-23): ~5 mA). Un modul care consumă sute de miliamperi (o bandă de LED-uri, un motor, un modul radio) adaugă căldură pe același regulator, deja încălzit de ESP32. Pentru acestea folosești o sursă separată (Modulul 6), cu masă comună ([Sesiunea 22](/ro/sessions/embedded-hil/session-22)).

:::

### 5.3 Trei moduri de alimentare care se exclud

Ghidul DevKitC-1 dă trei variante: prin USB (unul sau ambele porturi), prin pinul 5V sau prin pinul 3V3. **Se exclud reciproc:** alegi una singură. Dacă alimentezi pinul 3V3 dintr-o sursă externă cu USB-ul conectat, două surse se „bat” pe aceeași linie, iar curentul poate intra în regulator pe ieșire (alimentarea inversă din [Sesiunea 23](/ro/sessions/embedded-hil/session-23), la scară mai mare).

::: tip 💡 Analogia QualiAdept: doi șoferi la același volan

O mașină se conduce de pe un singur volan. Dacă doi șoferi trag de volan în direcții ușor diferite, mașina nu merge mai bine, ci se strică direcția. Două surse pe aceeași linie de alimentare sunt doi șoferi: fiecare încearcă să impună „tensiunea lui”.

:::

## Capitolul 6: Cele două porturi USB {#capitolul-6}

Plăcile ESP32-S3 de dezvoltare au de obicei **două** porturi USB-C, marcate de exemplu „COM” (sau „UART”) și „USB”. Arată la fel, dar duc în locuri diferite:

| Port | Ce e în spatele lui | Ce vede laptopul | Când îl folosești |
|---|---|---|---|
| **„COM” / UART** | un **convertor USB–UART** (un cip separat, de exemplu CP2102 sau CH343), legat de consola UART0 a ESP32 (GPIO43/44) și de circuitul de auto-reset | un port COM al convertorului; există chiar dacă ESP32 e blocat sau șters | scrierea programului și consola, mai ales când un program se blochează |
| **„USB” nativ** | direct pinii GPIO19/20 ai ESP32: USB-ul e făcut de cipul însuși | un dispozitiv Espressif (USB Serial/JTAG), dacă programul nu a reconfigurat acești pini | scriere, consolă și depanare JTAG fără convertor |

::: tip 💡 Analogia QualiAdept: traducătorul și vorbitorul nativ

Portul „COM” e o conversație prin **traducător**: laptopul vorbește USB, traducătorul (convertorul) îi transmite ESP32 pe limba lui (UART). Chiar dacă ESP32 tace sau a uitat tot, traducătorul tot răspunde la telefon. Portul „USB” e conversația cu un **vorbitor nativ**: ESP32 vorbește singur USB, fără intermediar, dar doar cât e treaz și cât programul lui nu a decis să folosească acei pini la altceva.

:::

::: danger ⚠️ Cablul care doar încarcă

Ghidul Espressif avertizează: unele cabluri USB au doar firele de alimentare, fără cele de date. Placa se aprinde, dar laptopul nu vede niciun port. Când un port nu apare, schimbi întâi cablul. Marchează cablurile verificate (testul 2, secțiunea 9).

:::

### 6.1 Cum își spune numele un dispozitiv USB: VID:PID

Fiecare dispozitiv USB se prezintă laptopului cu două numere: **VID** (identificatorul producătorului) și **PID** (identificatorul produsului). Windows îl folosește ca să aleagă driverul; tu îl folosești ca să știi ce port e al cui. Espressif are VID-ul **303A**; convertoarele au VID-urile producătorilor lor.

::: tip 💡 Analogia QualiAdept: buletinul la intrarea în clădire

La recepție, fiecare vizitator arată buletinul: numele firmei (VID) și numele lui (PID). Recepționerul (Windows) caută pe listă și îi dă ecusonul potrivit (driverul și numărul de port COM). Același vizitator primește de obicei același ecuson, dar dacă vine pe altă ușă (alt port USB al laptopului), poate primi altul.

:::

Scriptul de mai jos (copiabil, folosește **pyserial**, pe care îl ai) listează porturile seriale ale laptopului și spune ce e fiecare:

```python
from serial.tools import list_ports   # pyserial: pip install pyserial

# VID:PID cunoscute (hexazecimal). Espressif e confirmat; celelalte sunt valori tipice, de verificat.
CUNOSCUTE = {
    (0x303A, 0x1001): "ESP32-S3: USB nativ (USB Serial/JTAG)",
    (0x10C4, 0xEA60): "convertor CP210x (Silicon Labs)",
    (0x1A86, 0x55D3): "convertor CH343 (WCH)",
    (0x1A86, 0x7523): "convertor CH340 (WCH)",
}

def descrie(port):
    if port.vid is None:
        return "fara VID/PID (port intern sau virtual)"
    eticheta = CUNOSCUTE.get((port.vid, port.pid), "necunoscut: noteaza-l in checklist")
    return f"VID:PID = {port.vid:04X}:{port.pid:04X} -> {eticheta}"

for p in sorted(list_ports.comports(), key=lambda x: x.device):
    print(f"{p.device:>7}  {p.description[:40]:<40}  {descrie(p)}")
```

*Exemplu de rezultat (simulat): COM5 → VID:PID 1A86:55D3, convertor CH343; COM7 → 303A:1001, USB-ul nativ ESP32-S3; COM1 → fără VID/PID, port intern. Numerele COM de pe laptopul tău vor fi altele.*

---

**📘 Partea C — Pornirea**

## Capitolul 7: Butoanele RST și BOOT {#capitolul-7}

| Buton | Ce face electric | Efectul |
|---|---|---|
| **RST** (Reset) | leagă pinul **EN** la masă cât e apăsat | cipul se oprește complet; la eliberare repornește de la zero |
| **BOOT** | leagă **GPIO0** la masă cât e apăsat | contează doar **în clipa pornirii**: dacă e apăsat atunci, placa intră în modul de descărcare (secțiunea 8) |

::: tip 💡 Analogia QualiAdept: comutatorul de pornire și tasta ținută la boot

RST e butonul de pornire al unui calculator: îl apeși și calculatorul repornește. BOOT e tasta pe care o ții apăsată **în timp ce** pornește calculatorul, ca să intri în meniul de configurare în loc să pornească sistemul de operare. Apăsată după ce sistemul a pornit, aceeași tastă nu mai face nimic special.

:::

### 7.1 Întârzierea de pornire pe EN: un circuit RC

![Fig. 6 — Sus: tensiunea pe EN urcă mai încet decât alimentarea, prin circuitul RC de 10 kΩ și 1 µF. Jos: secvența de pornire, până la programul tău sau modul de descărcare](/images/sessions/embedded-hil/m4/fig143_pornire.png)
<span class="image-caption">**Fig. 6** — Sus: tensiunea pe EN urcă mai încet decât alimentarea, prin circuitul RC de 10 kΩ și 1 µF. Jos: secvența de pornire, până la programul tău sau modul de descărcare</span>

Cipul nu are voie să pornească înainte ca alimentarea să fie stabilă (Espressif cere cel puțin 50 µs). Soluția e un rezistor de **10 kΩ** de la 3V3 la EN și un condensator de **1 µF** de la EN la masă: circuitul RC din [Sesiunea 6](/ro/sessions/embedded-hil/session-6). Condensatorul se încarcă încet, deci EN rămâne jos încă un timp după ce alimentarea a urcat:

```text
V_EN(t) = 3,3 · (1 − e^(−t / (R · C))),      τ = R · C = 10 000 Ω × 1 · 10⁻⁶ F = 10 ms
```

Timpul până la un prag oarecare, de exemplu 60 % din 3,3 V (ilustrativ), iese ca la pull-up-ul din [Sesiunea 21](/ro/sessions/embedded-hil/session-21): t = τ · ln(1 / (1 − 0,6)) = 10 ms × ln 2,5 ≈ **9 ms** după ce alimentarea s-a stabilizat. E de sute de ori mai mult decât minimul de 50 µs cerut.

::: tip 💡 Analogia QualiAdept: ușa cu amortizor

Ușa unui magazin are un amortizor: o împingi, dar se deschide încet, nu dintr-odată. Clienții (cipul) nu pot intra până nu e deschisă destul. Între timp, luminile din magazin (alimentarea) au avut timp să se aprindă complet. Condensatorul de 1 µF e amortizorul, iar rezistorul de 10 kΩ decide cât de încet se mișcă.

:::

::: danger ⚠️ EN nu are voie să fie flotant, iar firul lui trebuie să fie scurt

Espressif cere ca pinul de reset să nu rămână niciodată flotant și ca linia lui să fie cât mai scurtă. Pe placă, rezistorul și condensatorul se ocupă de primul lucru. Al doilea e treaba ta: un fir lung legat la pinul RST/EN de pe bara plăcii, trecut pe lângă semnale rapide, e o antenă ([Sesiunea 22](/ro/sessions/embedded-hil/session-22)) care poate reseta placa din senin. Nu lega nimic la EN decât în Modulul 8, cu fir scurt.

:::

## Capitolul 8: Secvența de pornire {#capitolul-8}

După ce EN trece de prag, cipul pornește întotdeauna în aceeași ordine:

- **Citește pinii de configurare** (GPIO0, 3, 45, 46) și le reține valorile ([Sesiunea 21](/ro/sessions/embedded-hil/session-21)).
- **Pornește ROM-ul:** primul încărcător, imprimat în cip la fabricare. Nu poate fi șters, deci placa nu poate fi „omorâtă” prin software.
- **Dacă GPIO0 = 1** (BOOT neapăsat, pull-up-ul îl ține sus): ROM-ul citește din flash al doilea încărcător (bootloader-ul), care pornește programul tău.
- **Dacă GPIO0 = 0** (BOOT apăsat la pornire, cu GPIO46 = 0): ROM-ul intră în **modul de descărcare** și așteaptă un program nou, pe portul serial sau pe USB-ul nativ.

::: tip 💡 Analogia QualiAdept: dimineața la birou

Paznicul (ROM-ul) deschide clădirea la fel în fiecare dimineață. Se uită la panoul de la intrare (pinii de configurare). Dacă scrie „program normal”, ia de pe raft dosarul cu instrucțiunile zilei (bootloader-ul din flash) și le dă angajaților. Dacă scrie „livrare”, deschide ușa de la rampă și așteaptă camionul cu dosarele noi (modul de descărcare). Paznicul nu poate fi concediat: e parte din clădire.

:::

::: info 🧠 Placa nu se poate „strica” din software

Pentru că primul încărcător e în ROM, un program greșit nu poate împiedica modul de descărcare: ții BOOT apăsat, apeși și eliberezi RST, apoi eliberezi BOOT, iar placa așteaptă un program nou. Când o placă „pare moartă” după un program greșit, aceasta e prima încercare, înainte de orice concluzie despre hardware.

:::

### 8.1 Auto-reset-ul: laptopul apasă singur butoanele

![Fig. 7 — Auto-reset-ul: liniile DTR și RTS ale convertorului coboară EN și GPIO0 în ordinea potrivită pentru modul de descărcare (timpi ilustrativi)](/images/sessions/embedded-hil/m4/fig144_auto_reset.png)
<span class="image-caption">**Fig. 7** — Auto-reset-ul: liniile DTR și RTS ale convertorului coboară EN și GPIO0 în ordinea potrivită pentru modul de descărcare (timpi ilustrativi)</span>

Să apeși BOOT și RST la fiecare scriere a programului ar fi obositor. Pe plăcile cu convertor USB–UART, două linii de control ale portului serial, **DTR** și **RTS**, comandă prin doi tranzistori pinii EN și GPIO0. Unealta de scriere (esptool, folosită de ESP-IDF în [Sesiunea 25](/ro/sessions/embedded-hil/session-25)) face exact secvența din figură: coboară EN, coboară GPIO0, eliberează EN (cipul pornește și vede GPIO0 = 0), apoi eliberează GPIO0. Placa intră singură în modul de descărcare.

::: tip 💡 Analogia QualiAdept: telecomanda care apasă butoanele televizorului

Butoanele de pe televizor fac același lucru ca telecomanda, doar că trebuie să te ridici. Liniile DTR și RTS sunt telecomanda cu care laptopul „apasă” BOOT și RST de la distanță, în ordinea corectă și la momentul corect.

:::

::: danger ⚠️ Capcană

Același mecanism are un efect secundar: unele programe de terminal serial schimbă liniile DTR și RTS când deschid portul, iar placa se resetează sau intră în modul de descărcare exact când vrei să citești mesajele. Dacă placa repornește de fiecare dată când deschizi monitorul serial, verifici întâi setările DTR/RTS ale programului ([Sesiunea 25](/ro/sessions/embedded-hil/session-25)). Pe portul USB nativ, auto-reset-ul se face altfel, prin comenzi USB.

:::

> **🔧 Legătura cu bancul HIL (Modulul 8)**
>
> Bancul HIL trebuie să poată reseta placa între teste și să o aducă în modul de descărcare ca să scrie un firmware nou, fără mână umană. Auto-reset-ul prin DTR/RTS face deja asta pe portul „COM”. În Modulul 8 vei decide dacă îl folosești pe acesta sau un MOSFET pe EN (cu fir scurt), și vei testa că resetul chiar a avut loc, nu doar că a fost cerut.

---

**📘 Partea D — Bancul și unghiul QA**

## Capitolul 9: Pe banc: verificări fără program scris de tine {#capitolul-9}

Toate testele de mai jos se fac cu programul care vine din fabrică pe placă (oricare ar fi) sau cu flash-ul gol. Placa stă **singură**, fără montajul din [Sesiunea 23](/ro/sessions/embedded-hil/session-23) legat (sau cu jumperele scoase), pe covor sau pe breadboard.

> **🔧 Pe banc: predicții înainte de măsurare**
>
> | Test | Ce faci | Predicție (scrie-o înainte) | Ce notezi |
> |---|---|---|---|
> | 1. Identitatea | cu lupa: inscripția de pe cutia metalică, cipul convertorului, marcajul regulatorului, versiunea plăcii; fotografii | ESP32-S3-WROOM-1-N16R8; convertor CP2102 sau CH343 | inscripțiile exacte; dacă e N16R8V, se schimbă harta pinilor |
> | 2. Porturile | placa pe portul „COM”, rulezi scriptul de porturi; apoi pe portul „USB”; apoi pe ambele. Încerci și cablurile pe care le ai | COM: VID-ul convertorului; USB: 303A (Espressif), dacă programul din fabrică nu a ocupat GPIO19/20 | COM-urile și VID:PID-urile; cablurile care doar încarcă (marcate) |
> | 3. Regulatorul | DCV pe pinul 5V și pe pinul 3V3 (față de G), cu placa alimentată din portul „COM” | V(5V) ≈ 4,75–5,25 V (minus căderea pe o diodă, dacă placa are una); V(3V3) ≈ 3,3 V | ambele; căderea pe regulator V(5V) − V(3V3); P_reg estimată la 50 mA |
> | 4. EN și BOOT | DCV pe pinul RST/EN, apoi pe GPIO0, fiecare cu butonul lui neapăsat și apăsat | EN: ~3,3 V / ~0 V; GPIO0: ~3,3 V / ~0 V | cele patru valori; dacă un pin nu urcă la ~3,3 V, pull-up-ul lipsește |
> | 5. Pinii de configurare | DCV pe GPIO45 și GPIO46; apoi pe GPIO3 | 45, 46: ~0 V (pull-down slab, [Sesiunea 21](/ro/sessions/embedded-hil/session-21)); GPIO3: ~0 V, dar din motivul greșit | valorile; la GPIO3, explicația (vezi caseta de mai jos) |
> | 6. Pornirea în modul de descărcare | ții BOOT, apeși și eliberezi RST, eliberezi BOOT; rulezi din nou scriptul de porturi; apoi apeși RST singur | pe portul „USB”, dispozitivul Espressif apare sigur în modul de descărcare (ROM-ul îl pornește); după RST, placa revine la programul ei | ce porturi apar în fiecare stare |
> | 7. Temperatura regulatorului | după 10 minute de funcționare, atingi scurt cu degetul cutia regulatorului (fără Wi-Fi din programul tău, deocamdată) | călduț: la ~50 mA, P_reg ≈ 85 mW | impresia; reiei testul în [Sesiunea 28](/ro/sessions/embedded-hil/session-28), cu Wi-Fi pornit |

::: danger ⚠️ GPIO3 și observatorul

GPIO3 nu are pull intern. Când măsori pe el cu UT139C, cei 10 MΩ ai aparatului îl trag spre 0 V ([Sesiunea 21](/ro/sessions/embedded-hil/session-21), testul 3): citești „0 V”, dar valoarea e a aparatului, nu a pinului. E al doilea exemplu în care observatorul schimbă ce măsoară; îl notezi în jurnal ca atare, nu ca „GPIO3 = 0”.

:::

::: danger ⚠️ Capcană

Pe barele de pini, sondele trebuie să atingă un singur pin. Vârful unei sonde care alunecă între GPIO0 și pinul vecin, cu placa alimentată, e un scurt (EOS, [Sesiunea 6](/ro/sessions/embedded-hil/session-6)). Mai sigur: un fir DuPont mamă pe pinul măsurat și sonda pe capătul liber al firului.

:::

## Capitolul 10: Unghiul QA {#capitolul-10}

#### 🕵️ Ochiul de Tester

- **Identitatea exactă a sistemului testat.** „N16R8” și „N16R8V” diferă printr-o literă și schimbă harta pinilor. În raportul unui test hardware, inscripția modulului, versiunea plăcii și modelul convertorului sunt ca versiunea exactă a aplicației și a bibliotecilor într-un raport de bug: fără ele, rezultatul nu poate fi reprodus.
- **Resursele ocupate ascuns.** GPIO35–37 apar pe placă, dar sunt folosiți intern. E echivalentul unui port de rețea ocupat de un serviciu din fundal: configurația „pare” liberă, testul pică în moduri ciudate. Inventarul resurselor ocupate e o precondiție a oricărui montaj (și a oricărui mediu de test).
- **Starea de pornire e parte din contract.** Ce e legat la pinii de configurare în clipa pornirii decide comportamentul plăcii. Un test HIL care pornește placa trebuie să controleze și starea acestor pini, la fel cum un test software pornește dintr-o stare inițială cunoscută, nu din „ce a rămas”.
- **Calea de recuperare care nu poate fi stricată.** ROM-ul și modul de descărcare sunt o cale de recuperare care nu depinde de programul testat. Un banc de test bun are o asemenea cale: dacă firmware-ul testat blochează placa, bancul o poate readuce oricând la o stare cunoscută (scrie din nou firmware-ul, fără intervenție manuală).
- **Mecanismele comode au efecte secundare.** Auto-reset-ul prin DTR/RTS e comod la scriere, dar poate reseta placa la deschiderea unui terminal. Orice automatizare a bancului se documentează împreună cu efectele ei secundare, ca să nu fie confundate cu defecte ale sistemului testat.
- **Observatorul, din nou.** Testul pe GPIO3 arată încă o dată că o citire „0 V” poate fi produsă de instrument. Un rezultat se raportează împreună cu condițiile în care a fost obținut.

## Capitolul 11: Recapitulare și verificare 🎯 {#capitolul-11}

### 11.1 Recapitulare

| Concept | Analogia | Regula / Valoarea | Unde |
|---|---|---|---|
| Cip, modul, placă | motorul, mașina, mașina de școală | SoC → WROOM-1-N16R8 → DevKitC-1 sau compatibilă | [Capitolul 8](#capitolul-8) |
| Nucleele și ceasul | doi bucătari și metronomul | 2 × LX7, 240 MHz; T ≈ 4,2 ns; cristal 40 MHz | [Capitolul 1](#capitolul-1) |
| Memoriile | biroul, carnetul, biblioteca | SRAM 512 KB, ROM 384 KB, flash 16 MB, PSRAM 8 MB | [Capitolul 2](#capitolul-2) |
| XIP | cititul de pe raft | programul rulează din flash, prin cache | [Capitolul 2](#capitolul-2) |
| N16R8 și Octal SPI | autostrada cu benzi în plus | GPIO35–37 ocupați de PSRAM | [Capitolul 2](#capitolul-2) |
| Perifericele, matricea GPIO | angajații; centrala telefonică | aproape orice periferic pe aproape orice pin; ADC fix | [Capitolul 3](#capitolul-3) |
| Domeniul RTC | paznicul de noapte | GPIO0–21 pot trezi cipul | [Capitolul 3](#capitolul-3) |
| Harta pinilor | parcarea cu locuri rezervate | 45 de pini; GPIO1–10, 21, 47 prima alegere | [Capitolul 4](#capitolul-4) |
| LDO | robinetul automat | V_in,min = V_out + V_DO; P = (V_in − V_out) · I | [Capitolul 5](#capitolul-5) |
| Alimentarea | doi șoferi la volan | USB, 5V sau 3V3: una singură | [Capitolul 5](#capitolul-5) |
| Porturile USB | traducătorul și vorbitorul nativ | „COM” = convertor; „USB” = GPIO19/20 | [Capitolul 6](#capitolul-6) |
| VID:PID | buletinul la recepție | Espressif = 303A | [Capitolul 6](#capitolul-6) |
| RST și BOOT | pornirea; tasta ținută la boot | RST → EN la masă; BOOT → GPIO0 la masă | [Capitolul 7](#capitolul-7) |
| RC pe EN | ușa cu amortizor | τ = 10 kΩ × 1 µF = 10 ms | [Capitolul 1](#capitolul-1) |
| Secvența de pornire | dimineața la birou | GPIO0 = 1 → programul; 0 → descărcare | [Capitolul 8](#capitolul-8) |
| Auto-reset | telecomanda | DTR și RTS comandă EN și GPIO0 | [Capitolul 8](#capitolul-8) |

### 11.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. Care e diferența dintre cipul ESP32-S3, modulul ESP32-S3-WROOM-1 și placa de dezvoltare? [→ răspuns](#raspuns-1)

2\. Cât durează o bătaie de ceas la 160 MHz? [→ răspuns](#raspuns-2)

3\. De ce programul nu e copiat întreg în SRAM înainte de rulare? [→ răspuns](#raspuns-3)

4\. Ce înseamnă codul N16R8 și ce pini îți ia? [→ răspuns](#raspuns-4)

5\. De ce un program care parcurge toți pinii de la 0 la 48 poate da eroare? [→ răspuns](#raspuns-5)

6\. Pe ce pini poți măsura o tensiune analogică cu Wi-Fi pornit? [→ răspuns](#raspuns-6)

7\. Un regulator are V_DO = 1,1 V. Care e tensiunea minimă de intrare pentru 3,3 V la ieșire? [→ răspuns](#raspuns-7)

8\. Câtă putere pierde regulatorul la 200 mA, cu 5,0 V la intrare și 3,3 V la ieșire? Ce randament are? [→ răspuns](#raspuns-8)

9\. De ce nu alimentezi pinul 3V3 dintr-o sursă externă cu USB-ul conectat? [→ răspuns](#raspuns-9)

10\. Laptopul vede portul „COM” chiar și când ESP32 e blocat, dar portul „USB” nu. De ce? [→ răspuns](#raspuns-10)

11\. Un dispozitiv apare cu VID 303A. Ce este? [→ răspuns](#raspuns-11)

12\. Cu R = 10 kΩ și C = 1 µF pe EN, cât e constanta de timp și cât durează până la 60 % din 3,3 V? [→ răspuns](#raspuns-12)

13\. Apeși BOOT după ce placa a pornit. Intră în modul de descărcare? De ce? [→ răspuns](#raspuns-13)

14\. Ce face auto-reset-ul și ce efect secundar poate avea? [→ răspuns](#raspuns-14)

15\. Măsori GPIO3 cu UT139C și citești 0 V. Ce poți concluziona despre pin? [→ răspuns](#raspuns-15)

### 11.3 Ce urmează

În [Sesiunea 25: Uneltele: ESP-IDF în VS Code și primul program](/ro/sessions/embedded-hil/session-25) folosești direct ce ai învățat aici.

## Capitolul Bonus: Memoria care se strică departe de casă 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
În această sesiune afli că „placa” e de fapt un teanc de memorii diferite, fiecare cu rolul ei: cod în flash, date în RAM, configurație în zone separate. Când o singură memorie cedează, simptomul rareori spune „memorie”: placa nu mai doarme, nu mai trimite date sau trimite date fără sens. Cele două incidente vin de la NASA, de la nave pe care nimeni nu le mai putea atinge cu mâna.
:::

### B.1 Curiosity: calculatorul A și memoria coruptă (februarie 2013)

La șase luni după aterizarea pe Marte, roverul Curiosity a încetat să mai trimită o parte din date și **nu a mai intrat în modul de somn** zilnic, așa cum era programat. Roverul avea două calculatoare identice, numite „partea A” și „partea B”.

Diagnosticul făcut de JPL pe un simulator de test a arătat **o locație de memorie coruptă pe partea A**, chiar o locație folosită pentru a adresa fișierele din memorie. Pe 28 februarie 2013, echipa a trecut roverul pe calculatorul de rezervă (partea B), ceea ce l-a pus, cum era de așteptat, în modul de siguranță cu activitate minimă.

Roverul a ieșit din modul de siguranță în martie, iar partea A a rămas disponibilă ca rezervă.

**Legătura cu sesiunea:** memoriile și rolurile lor (Capitolul 2) și secvența de pornire (Capitolul 8). O memorie defectă se vede de obicei ca un comportament ciudat, nu ca un mesaj „memorie defectă”.

**Lecția pentru tester:** Când un sistem „nu mai face ce făcea”, întreabă ce stare din memorie s-a schimbat. Un test care verifică doar că placa pornește nu vede o zonă de memorie coruptă: ai nevoie de verificări care citesc înapoi ce ai scris și compară.

*Surse:* [NASA JPL, „Computer Swap on Curiosity Rover” (28 februarie 2013)](https://www.jpl.nasa.gov/news/computer-swap-on-curiosity-rover/); [NASA JPL, „Curiosity Rover’s Recovery on Track” (4 martie 2013)](https://www.jpl.nasa.gov/news/curiosity-rovers-recovery-on-track/); [NASA JPL, „Curiosity Rover Exits Safe Mode” (19 martie 2013)](https://www.jpl.nasa.gov/news/curiosity-rover-exits-safe-mode/)

### B.2 Voyager 1: un cip de memorie cedează la 24 de miliarde de kilometri (2023–2024)

Pe 14 noiembrie 2023, Voyager 1 a încetat să mai trimită date științifice și inginerești care să poată fi citite, deși echipa vedea că sonda primea comenzile și funcționa altfel normal.

Investigația a dus la **un singur cip** care stoca o parte din memoria calculatorului de date (FDS, flight data subsystem), **inclusiv o parte din codul lui**. Cipul nu mai putea fi reparat. Inginerii au mutat codul afectat în alte zone ale memoriei, în bucăți, și au trimis modificarea la sondă; în aprilie 2024 au revenit datele inginerești, iar până în iunie 2024 toate cele patru instrumente științifice trimiteau din nou date utilizabile.

**Legătura cu sesiunea:** harta memoriei (Capitolul 2): codul stă la adrese anume, iar un program poate fi mutat doar dacă știi exact ce e unde. La ESP32-S3 vei vedea în Sesiunea 25 harta flash-ului (bootloader, tabela de partiții, aplicația).

**Lecția pentru tester:** Documentația hărții memoriei e o resursă de test, nu doar de dezvoltare. Fără ea, nici nu poți diagnostica, nici nu poți ocoli un defect. Păstrează în Lab Note harta pe care ai folosit-o (partiții, adrese), ca să știi peste un an ce era unde.

*Surse:* [NASA JPL, „NASA’s Voyager 1 Resumes Sending Engineering Updates to Earth” (22 aprilie 2024)](https://www.jpl.nasa.gov/news/nasas-voyager-1-resumes-sending-engineering-updates-to-earth/); [NASA, „Voyager 1 Returning Science Data From All Four Instruments” (13 iunie 2024)](https://science.nasa.gov/blogs/voyager/2024/06/13/voyager-1-returning-science-data-from-all-four-instruments/); [IEEE Spectrum, „How NASA Is Hacking Voyager 1 Back to Life” (2024)](https://spectrum.ieee.org/voyager-1)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*Care e diferența dintre cipul ESP32-S3, modulul ESP32-S3-WROOM-1 și placa de dezvoltare?*

Cipul e SoC-ul (procesor, memorie internă, periferice, radio). Modulul adaugă flash, cristal, antenă și decuplare, sub o cutie metalică. Placa adaugă regulatorul, porturile USB, convertorul, butoanele și barele de pini.

### A.2 Întrebarea 2 {#raspuns-2}

*Cât durează o bătaie de ceas la 160 MHz?*

T = 1 / 160 · 10⁶ ≈ **6,25 ns**.

### A.3 Întrebarea 3 {#raspuns-3}

*De ce programul nu e copiat întreg în SRAM înainte de rulare?*

Flash-ul are 16 MB, SRAM-ul 512 KB: nu încape. Programul rulează direct din flash (XIP), iar cache-ul aduce în avans bucățile folosite.

### A.4 Întrebarea 4 {#raspuns-4}

*Ce înseamnă codul N16R8 și ce pini îți ia?*

16 MB flash și 8 MB PSRAM. PSRAM-ul octal ocupă GPIO35, 36 și 37, care ies pe placă, dar nu pot fi folosiți.

### A.5 Întrebarea 5 {#raspuns-5}

*De ce un program care parcurge toți pinii de la 0 la 48 poate da eroare?*

Pinii GPIO22–25 nu există, iar alții (26–32, 35–37) sunt ocupați de memorie. Lista pinilor trebuie să-i excludă.

### A.6 Întrebarea 6 {#raspuns-6}

*Pe ce pini poți măsura o tensiune analogică cu Wi-Fi pornit?*

Doar pe ADC1: **GPIO1–GPIO10** (ADC2 e folosit de Wi-Fi).

### A.7 Întrebarea 7 {#raspuns-7}

*Un regulator are V_DO = 1,1 V. Care e tensiunea minimă de intrare pentru 3,3 V la ieșire?*

V_in,min = 3,3 + 1,1 = **4,4 V**.

### A.8 Întrebarea 8 {#raspuns-8}

*Câtă putere pierde regulatorul la 200 mA, cu 5,0 V la intrare și 3,3 V la ieșire? Ce randament are?*

P = 1,7 × 0,2 = **0,34 W**; randamentul ≈ 3,3 / 5,0 = **66 %**.

### A.9 Întrebarea 9 {#raspuns-9}

*De ce nu alimentezi pinul 3V3 dintr-o sursă externă cu USB-ul conectat?*

Modurile de alimentare se exclud reciproc: două surse pe aceeași linie se „bat”, iar curentul poate intra în regulator pe ieșire.

### A.10 Întrebarea 10 {#raspuns-10}

*Laptopul vede portul „COM” chiar și când ESP32 e blocat, dar portul „USB” nu. De ce?*

Portul „COM” e al convertorului USB–UART, un cip separat, care răspunde independent de ESP32. Portul „USB” e făcut de ESP32 însuși, prin GPIO19/20, deci depinde de starea lui și a programului.

### A.11 Întrebarea 11 {#raspuns-11}

*Un dispozitiv apare cu VID 303A. Ce este?*

Un dispozitiv Espressif: USB-ul nativ al ESP32-S3 (USB Serial/JTAG).

### A.12 Întrebarea 12 {#raspuns-12}

*Cu R = 10 kΩ și C = 1 µF pe EN, cât e constanta de timp și cât durează până la 60 % din 3,3 V?*

τ = **10 ms**; t = 10 ms × ln(2,5) ≈ **9,2 ms**.

### A.13 Întrebarea 13 {#raspuns-13}

*Apeși BOOT după ce placa a pornit. Intră în modul de descărcare? De ce?*

Nu: GPIO0 e citit doar în clipa pornirii. Trebuie ținut BOOT apăsat în timp ce apeși și eliberezi RST.

### A.14 Întrebarea 14 {#raspuns-14}

*Ce face auto-reset-ul și ce efect secundar poate avea?*

Prin DTR și RTS, convertorul coboară EN și GPIO0 în ordinea care pune placa în modul de descărcare. Efect secundar: un terminal care schimbă DTR/RTS la deschiderea portului poate reseta placa.

### A.15 Întrebarea 15 {#raspuns-15}

*Măsori GPIO3 cu UT139C și citești 0 V. Ce poți concluziona despre pin?*

Nimic sigur: GPIO3 nu are pull intern, iar cei 10 MΩ ai aparatului îl trag spre 0 V. Citirea e a aparatului.

---

- ⬅️ [Sesiunea 23: Practic: ESP32-S3 pe breadboard, alimentarea și primul circuit măsurat](/ro/sessions/embedded-hil/session-23)
- ➡️ **Sesiunea următoare:** [Sesiunea 25: Uneltele: ESP-IDF în VS Code și primul program](/ro/sessions/embedded-hil/session-25)
