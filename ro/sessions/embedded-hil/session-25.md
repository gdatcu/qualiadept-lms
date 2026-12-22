---
title: "Sesiunea 25: Uneltele: ESP-IDF în VS Code și primul program"
description: "explici ce face ESP-IDF și ce face extensia lui din VS Code; urmărești lanțul de compilare: sursă → obiect → .elf → .bin, cu CMake și Ninja;"
---

# Sesiunea 25: Uneltele: ESP-IDF în VS Code și primul program

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-25.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-25-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_4_ESP32S3.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 4 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- explici ce face **ESP-IDF** și ce face extensia lui din VS Code;
- urmărești **lanțul de compilare**: sursă → obiect → .elf → .bin, cu CMake și Ninja;
- instalezi mediul și verifici că versiunea e cea pe care o vrei;
- citești structura unui **proiect** și rolul fișierului **sdkconfig**;
- explici primul program rând cu rând, inclusiv **FreeRTOS**, tick-ul și vTaskDelay;
- scrii programul în flash, cunoști **harta flash-ului** și citești monitorul serial (UART 8N1);
- verifici LED-ul cu trei oracole și un script Python.
:::

::: tip 💾 Codul sesiunii
Proiectele din această sesiune (`blink_gpio5`) sunt în depozitul de cod al cursului: [folderul pe GitHub](https://github.com/gdatcu/embedded-hil-lab/tree/main/modul-4-esp32-s3/sesiunea-25) sau [arhiva ZIP](https://github.com/gdatcu/embedded-hil-lab/raw/main/arhive/embedded-hil-sesiunea-25.zip). Tot codul cursului: [github.com/gdatcu/embedded-hil-lab](https://github.com/gdatcu/embedded-hil-lab).
:::

Până acum ai lucrat cu fizica: tensiuni, curenți, contacte. De aici înainte, o parte din comportamentul plăcii vine dintr-un **program** scris de tine. Capitolul are două părți. Prima explică ce se întâmplă între textul din editor și octeții din memoria flash: compilarea, legarea, scrierea, monitorul serial. A doua e primul program: LED-ul din ramura A a montajului din [Sesiunea 23](/ro/sessions/embedded-hil/session-23) se aprinde și se stinge pe GPIO5, iar placa raportează pe consolă fiecare schimbare. Verificarea se face cu trei oracole: ochiul, UT139C și un script Python care citește consola.

> **📋 Sursa datelor**
>
> **Confirmat (documentația Espressif):** versiunea stabilă curentă a ESP-IDF e **v6.1.1**; ESP-IDF, uneltele de compilare și toolchain-ul se instalează cu **managerul de instalare EIM** (interfață grafică sau linie de comandă); extensia **ESP-IDF pentru VS Code** poate porni EIM din paleta de comenzi, găsește automat versiunile instalate (din fișierul C:\Espressif\tools\eim_idf.json pe Windows), iar versiunea pentru proiect se alege cu **ESP-IDF: Select Current ESP-IDF Version**; verificarea instalării se face cu **ESP-IDF: Doctor Command**; pentru versiuni mai vechi de 5.0, căile cu spații nu sunt acceptate. Compilarea folosește **CMake și Ninja**. Exemplul oficial „blink” folosește funcțiile **gpio_reset_pin**, **gpio_set_direction** (ieșire push-pull) și **gpio_set_level**, iar pauza cu **vTaskDelay**. **De verificat la tine:** numele exact al meniurilor (pot varia între versiunile extensiei), frecvența tick-ului FreeRTOS (implicit 100 Hz în configurațiile uzuale, în menuconfig), unde ajunge consola (implicit pe UART0, adică portul „COM”), adresele din harta flash (idf.py le afișează la scriere) și numele componentelor din main/CMakeLists.txt (am folosit esp_driver_gpio, numele din versiunile recente). **Ilustrativ:** toți timpii de compilare și de scriere, rezistența internă a pinului (din [Sesiunea 21](/ro/sessions/embedded-hil/session-21)), mesajele de pornire din exemple. Programul C se compilează fără erori și fără avertismente cu ESP-IDF v6.1.1 pentru esp32s3 (verificat automat pe GitHub Actions, la fiecare modificare a codului); scriptul Python a fost verificat pe date simulate. Pe placa reală nu a rulat încă.

**🆕 Concepte noi:** cadrul de dezvoltare (framework) · lanțul de unelte (toolchain) și compilarea încrucișată · compilatorul, fișierele obiect, linker-ul · fișierul ELF și imaginea binară · CMake și Ninja · harta flash-ului: bootloader, tabela de partiții, aplicația · managerul de instalare EIM · structura unui proiect ESP-IDF · configurarea cu menuconfig și fișierul sdkconfig · funcția app_main · sistemul de operare FreeRTOS: sarcini (tasks), planificatorul, tick-ul · așteptarea care cedează procesorul (vTaskDelay) vs așteptarea activă · ieșirea push-pull · scrierea în flash cu esptool și viteza ei · portul serial UART: baud, cadrul 8N1, timpul unui bit · costul unui mesaj de log · mesajele de pornire și motivul resetului · log-ul citibil de mașină · oracolul auto-raportat vs oracolul independent

> 💡 Știai că? Această sesiune este **Capitolul 4.2** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

---

**📘 Partea A — De la text la octeți**

## Capitolul 1: ESP-IDF: cadrul de dezvoltare {#capitolul-1}

**ESP-IDF** (Espressif IoT Development Framework) e un **cadru de dezvoltare**: un pachet cu tot ce trebuie ca să scrii programe pentru ESP32-S3. Conține bibliotecile (drivere pentru GPIO, ADC, UART, Wi-Fi), un mic sistem de operare (FreeRTOS), uneltele de compilare și pe cele de scriere în flash, plus zeci de exemple.

::: tip 💡 Analogia QualiAdept: bucătăria profesională echipată

Poți găti acasă cu ce ai prin sertare, dar o bucătărie profesională vine cu tot: aragazul calibrat (compilatorul), ustensilele potrivite (bibliotecile), un șef de sală care împarte comenzile (FreeRTOS) și o carte de rețete testate (exemplele). Nu le inventezi tu: le folosești și te concentrezi pe felul tău de mâncare (programul).

:::

## Capitolul 2: Lanțul de compilare {#capitolul-2}

![Fig. 1 — De la text la octeți: compilarea, legarea, conversia în imagine binară și locul fiecărei bucăți în flash](/images/sessions/embedded-hil/m4/fig145_lant.png)
<span class="image-caption">**Fig. 1** — De la text la octeți: compilarea, legarea, conversia în imagine binară și locul fiecărei bucăți în flash</span>

### 2.1 Compilarea încrucișată

Laptopul tău are un procesor x86 (Intel sau AMD); ESP32-S3 are nuclee **Xtensa LX7**, care înțeleg alt set de instrucțiuni. Compilatorul rulează pe laptop, dar produce cod pentru Xtensa. Se numește **compilare încrucișată** (cross-compiling), iar setul de unelte care o face e **toolchain-ul** (aici, xtensa-esp-elf-gcc și prietenii lui).

::: tip 💡 Analogia QualiAdept: traducătorul care nu vorbește cu cititorul

Un traducător din București traduce o carte în japoneză. El nu citește cartea japonezilor, dar o scrie pentru ei. Laptopul e traducătorul, programul C e originalul în română, iar ESP32 e cititorul japonez: primește doar traducerea și nu vede niciodată originalul.

:::

### 2.2 Compilatorul, fișierele obiect, linker-ul

| Etapa | Ce face | Analogia |
|---|---|---|
| **compilatorul** | traduce fiecare fișier .c separat în cod mașină: un fișier **.o** (obiect). Apelurile către funcții din alte fișiere rămân „găuri” cu un nume | fiecare capitol al cărții tradus separat, cu trimiteri de tipul „vezi capitolul despre GPIO” |
| **linker-ul** | pune toate fișierele .o împreună (ale tale și ale ESP-IDF), le dă adrese în memorie și umple „găurile” cu adresele reale ale funcțiilor | legătorul care adună capitolele, numerotează paginile și înlocuiește „vezi capitolul” cu „vezi pagina 214” |
| **fișierul .elf** | rezultatul legării: codul plus numele funcțiilor și ale variabilelor, cu adresele lor | cartea cu cuprins și index; utilă la depanare, ca să știi în ce funcție s-a oprit programul |
| **fișierul .bin** | doar octeții care trebuie scriși în flash, fără nume (convertit de esptool) | textul tipărit pe pagini, fără index: cititorul (cipul) nu are nevoie de el |

### 2.3 CMake și Ninja: planul și echipa

Un proiect ESP-IDF are sute de fișiere sursă. Cineva trebuie să știe ce fișiere există, în ce ordine se compilează și ce trebuie refăcut după o modificare. **CMake** citește fișierele CMakeLists.txt și scrie **planul** de compilare. **Ninja** execută planul și, la a doua compilare, refă **doar** ce s-a schimbat. Comanda **idf.py build** le pornește pe amândouă.

::: tip 💡 Analogia QualiAdept: arhitectul și echipa de constructori

Arhitectul (CMake) desenează planul: ce camere sunt, în ce ordine se construiesc, ce depinde de ce. Echipa (Ninja) construiește. Dacă schimbi doar culoarea unei uși, echipa nu dărâmă casa: vopsește ușa. De aceea prima compilare durează minute, iar următoarele câteva secunde.

:::

![Fig. 2 — Stânga: ciclul de dezvoltare. Dreapta: ordinul de mărime al fiecărei etape (ilustrativ)](/images/sessions/embedded-hil/m4/fig146_bucla.png)
<span class="image-caption">**Fig. 2** — Stânga: ciclul de dezvoltare. Dreapta: ordinul de mărime al fiecărei etape (ilustrativ)</span>

### 2.4 Harta flash-ului

Flash-ul nu conține doar programul tău. După scriere, la adresele de început stau (adrese tipice pentru ESP32-S3; idf.py le afișează exact):

| Bucata | Adresa tipică | Rolul |
|---|---|---|
| **bootloader-ul de al doilea nivel** | 0x0 | pornit de ROM ([Sesiunea 24](/ro/sessions/embedded-hil/session-24)); citește tabela de partiții și pornește aplicația |
| **tabela de partiții** | 0x8000 | cuprinsul flash-ului: unde e aplicația, unde sunt datele, cât e de mare fiecare bucată |
| **aplicația** | 0x10000 | programul tău (blink.bin) |

Numerele cu „0x” sunt în **hexazecimal** (baza 16, [Sesiunea 4](/ro/sessions/embedded-hil/session-4)): 0x10000 = 65 536, adică aplicația începe la 64 KB de la începutul flash-ului.

::: tip 💡 Analogia QualiAdept: cuprinsul unui caiet

Primele pagini ale caietului sunt instrucțiunile de folosire (bootloader-ul), apoi cuprinsul (tabela de partiții), apoi lecțiile (aplicația). Cine deschide caietul citește întâi instrucțiunile, care îi spun să caute cuprinsul, care îi spune la ce pagină începe lecția.

:::

## Capitolul 3: Instalarea {#capitolul-3}

Pașii oficiali (Espressif), pe scurt:

- instalezi **VS Code**, apoi extensia **ESP-IDF** (Extensions, Ctrl+Shift+X, cauți „ESP-IDF”, publicată de Espressif Systems);
- din paleta de comenzi (View → Command Palette, sau F1) pornești **ESP-IDF: Open ESP-IDF Installation Manager**; EIM descarcă și instalează ESP-IDF, toolchain-ul, CMake, Ninja și Python-ul lor (în versiunea grafică alegi versiunea stabilă, v6.1.x);
- extensia găsește singură instalarea; o alegi pentru proiect cu **ESP-IDF: Select Current ESP-IDF Version**;
- verifici totul cu **ESP-IDF: Doctor Command**, care raportează ce a găsit și ce lipsește.

::: danger ⚠️ Căi fără spații și fără diacritice

Pentru versiuni vechi (sub 5.0), căile cu spații nu sunt acceptate deloc. Chiar și la versiunile noi, o cale scurtă, fără spații și fără diacritice (de exemplu C:\esp\blink_gpio5) evită o categorie întreagă de erori ciudate ale uneltelor. Profilul tău Windows are o cale lungă; proiectele le ții în afara lui.

:::

::: details 🔬 Pentru curioși: de ce un instalator separat

ESP-IDF are nevoie de versiuni foarte exacte ale toolchain-ului, CMake și Python. Dacă ar folosi ce găsește pe laptop, două laptopuri ar compila diferit același proiect. EIM instalează un set închis și cunoscut, separat de restul sistemului, și poate ține mai multe versiuni de ESP-IDF în paralel. E aceeași idee ca un mediu virtual Python (venv) pentru testele tale.

:::

## Capitolul 4: Proiectul {#capitolul-4}

Un proiect ESP-IDF minim arată așa (îl creezi din extensie, cu „ESP-IDF: New Project”, sau copiind exemplul „blink”):

```text
blink_gpio5/
├── CMakeLists.txt          proiectul: numele și includerea ESP-IDF
├── sdkconfig               configurarea (generat de menuconfig)
├── main/
│   ├── CMakeLists.txt      componenta „main”: ce fișiere are, de ce depinde
│   └── main.c              programul tău
└── build/                  tot ce produce compilarea (nu se pune în git)
```

Cele două fișiere CMakeLists.txt pentru proiectul de azi (copiabile):

*CMakeLists.txt (în rădăcina proiectului):*

```text
cmake_minimum_required(VERSION 3.16)
include($ENV{IDF_PATH}/tools/cmake/project.cmake)
project(blink_gpio5)
```

*main/CMakeLists.txt:*

```text
idf_component_register(SRCS "main.c"
                       INCLUDE_DIRS "."
                       REQUIRES esp_driver_gpio esp_timer)
```

::: danger ⚠️ Capcană

Dacă la compilare apare o eroare despre o componentă necunoscută (esp_driver_gpio), versiunea ta de ESP-IDF folosește alt nume: înlocuiești cu **driver**. Numele componentelor s-au schimbat între versiuni.

:::

### 4.1 Configurarea: menuconfig și sdkconfig

ESP-IDF are sute de setări: frecvența procesorului, mărimea flash-ului, PSRAM-ul, viteza consolei, nivelul mesajelor de log. Le schimbi cu **idf.py menuconfig** (sau din extensie, „SDK Configuration Editor”), iar rezultatul se salvează în fișierul **sdkconfig**.

::: tip 💡 Analogia QualiAdept: panoul de setări al unei mașini noi

O mașină nouă vine cu setări din fabrică: limba din bord, unitățile de măsură, sensibilitatea senzorilor. Le schimbi o dată, din meniu, și rămân salvate. sdkconfig e fișa cu toate setările mașinii tale: dacă o copiezi, altă mașină identică se comportă exact la fel.

:::

| Setarea (de căutat în menuconfig) | Pentru placa N16R8 | De ce |
|---|---|---|
| ținta (idf.py set-target esp32s3) | esp32s3 | compilatorul trebuie să știe pentru ce cip scrie |
| Serial flasher config → Flash size | 16 MB | altfel programul crede că are mai puțin flash (de obicei 2 MB implicit) și afișează un avertisment la pornire |
| Component config → ESP PSRAM: activat, modul Octal | activat, Octal | fără el, cei 8 MB de PSRAM nu sunt folosiți ([Sesiunea 24](/ro/sessions/embedded-hil/session-24)) |
| FreeRTOS → Tick rate (Hz) | lași implicit, notezi valoarea | decide precizia lui vTaskDelay (secțiunea 6) |

::: info 🧠 sdkconfig e parte din program

Același main.c, compilat cu două fișiere sdkconfig diferite, dă două programe diferite. sdkconfig se pune în git împreună cu codul. Un raport de test care spune doar „versiunea X a codului” fără configurare e incomplet, exact ca un test de aplicație web care nu spune pe ce mediu a rulat.

:::

---

**📘 Partea B — Primul program**

## Capitolul 5: Programul, rând cu rând {#capitolul-5}

![Fig. 3 — Singura modificare de montaj: capătul de sus al rezistorului de 270 Ω trece de pe șina 3V3 pe pinul GPIO5](/images/sessions/embedded-hil/m4/fig149_montaj.png)
<span class="image-caption">**Fig. 3** — Singura modificare de montaj: capătul de sus al rezistorului de 270 Ω trece de pe șina 3V3 pe pinul GPIO5</span>

Programul aprinde și stinge LED-ul din ramura A și scrie pe consolă, la fiecare schimbare, o linie de forma **LED,ciclu,stare,timp_µs**. Copiabil, în main/main.c:

```text
#include <stdio.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "driver/gpio.h"
#include "esp_log.h"
#include "esp_timer.h"

#define LED_GPIO    GPIO_NUM_5   // ramura A din montajul 3.5
#define PERIOADA_MS 500          // cat sta aprins si cat sta stins

static const char *TAG = "blink";

void app_main(void)
{
    gpio_reset_pin(LED_GPIO);                        // pinul intr-o stare cunoscuta
    gpio_set_direction(LED_GPIO, GPIO_MODE_OUTPUT);  // iesire push-pull

    ESP_LOGI(TAG, "pornit: LED pe GPIO%d, %d ms aprins / %d ms stins",
             LED_GPIO, PERIOADA_MS, PERIOADA_MS);

    uint32_t ciclu = 0;
    int stare = 0;
    while (1) {
        stare = !stare;                              // 0 -> 1 -> 0 ...
        gpio_set_level(LED_GPIO, stare);
        int64_t t_us = esp_timer_get_time();         // microsecunde de la pornire
        printf("LED,%lu,%d,%lld\n", (unsigned long)ciclu, stare, (long long)t_us);
        if (!stare) {
            ciclu++;
        }
        vTaskDelay(pdMS_TO_TICKS(PERIOADA_MS));      // cedeaza procesorul, nu asteapta in gol
    }
}
```

| Rândul | Ce face | Analogia |
|---|---|---|
| #include … | aduce declarațiile funcțiilor pe care le folosești (GPIO, FreeRTOS, log, timer) | lista de ustensile scoase din sertar înainte să gătești |
| #define LED_GPIO GPIO_NUM_5 | un nume pentru pinul 5: dacă muți LED-ul, schimbi un singur rând | eticheta de pe sertar: nu mai ții minte numărul |
| void app_main(void) | locul de unde începe programul tău, după ce ESP-IDF a pornit tot restul | ușa principală: tot ce vine înainte e holul clădirii, pregătit de alții |
| gpio_reset_pin | aduce pinul într-o stare cunoscută (fără pull-uri, funcția GPIO simplă) | ștergi tabla înainte să scrii |
| gpio_set_direction(…, OUTPUT) | transformă pinul în ieșire push-pull (secțiunea 7) | robinetul montat să dea apă, nu să o primească |
| gpio_set_level(LED_GPIO, stare) | pune pinul la 3,3 V (1) sau 0 V (0) | deschizi sau închizi robinetul |
| esp_timer_get_time() | microsecundele trecute de la pornire, din ceasul intern | cronometrul pornit la deschiderea magazinului |
| printf("LED,…") | trimite o linie pe consolă (UART0, secțiunea 9) | notița scrisă în jurnalul de bord |
| vTaskDelay(pdMS_TO_TICKS(500)) | lasă procesorul liber 500 ms, apoi revine | pui un cronometru la cuptor și pleci să faci altceva |

## Capitolul 6: FreeRTOS: cine împarte timpul procesorului {#capitolul-6}

Pe placă nu rulează doar programul tău. ESP-IDF pornește un mic **sistem de operare în timp real, FreeRTOS**, care împarte procesorul între mai multe **sarcini** (tasks): a ta (app_main), cea care se ocupă de Wi-Fi, cea care verifică dacă sistemul s-a blocat (watchdog) și altele. **Planificatorul** decide, de multe ori pe secundă, care sarcină rulează acum.

::: tip 💡 Analogia QualiAdept: șeful de sală din restaurant

Restaurantul are mai mulți ospătari (sarcinile) și o singură bucătărie (procesorul, aici două, cu cele două nuclee). Șeful de sală (planificatorul) decide cine intră la ghișeu acum. Un ospătar care stă la ghișeu fără să ceară nimic îi blochează pe ceilalți; unul bine crescut spune „revin peste cinci minute” și pleacă.

:::

### 6.1 Tick-ul: ceasul planificatorului

![Fig. 4 — Sus: semnalul de pe GPIO5. Jos: o așteptare se numără în tick-uri, deci precizia ei e de ordinul unui tick (100 Hz, ilustrativ)](/images/sessions/embedded-hil/m4/fig148_temporizare.png)
<span class="image-caption">**Fig. 4** — Sus: semnalul de pe GPIO5. Jos: o așteptare se numără în tick-uri, deci precizia ei e de ordinul unui tick (100 Hz, ilustrativ)</span>

Planificatorul se trezește la intervale regulate, numite **tick-uri**. Cu o frecvență de 100 Hz (valoare uzuală, de verificat în menuconfig), un tick durează:

```text
T_tick = 1 / f_tick = 1 / 100 Hz = 10 ms
```

**vTaskDelay** primește durata în tick-uri, nu în milisecunde. Macroul pdMS_TO_TICKS face conversia: 500 ms / 10 ms = **50 de tick-uri**. Consecința: o așteptare cerută „între două tick-uri” se termină la un tick, deci poate fi cu până la un tick mai scurtă sau mai lungă decât ai cerut (figura de jos). Pentru 500 ms, eroarea de ±10 ms e 2 %, neglijabilă pentru un LED, dar importantă când un test verifică timpi.

::: tip 💡 Analogia QualiAdept: autobuzul care trece la fix

Autobuzul trece prin stație la fiecare 10 minute fix. Dacă îți propui să pleci „peste 50 de minute” și ajungi în stație la mijlocul unui interval, nu pleci exact după 50 de minute, ci cu primul autobuz după acel moment. Precizia plecării e cea a orarului, nu a ceasului tău.

:::

### 6.2 De ce nu aștepți „în gol”

Ai putea scrie o buclă care numără până la un milion ca să treacă timpul. Procesorul ar fi ocupat tot timpul cu numărătoarea, iar celelalte sarcini (inclusiv watchdog-ul) nu ar mai primi timp. După câteva secunde, watchdog-ul ar declara sistemul blocat și ar reseta placa sau ar scrie avertismente pe consolă. vTaskDelay, în schimb, scoate sarcina ta din rând până expiră timpul.

::: tip 💡 Analogia QualiAdept: cuptorul cu cronometru

Poți sta 40 de minute în fața cuptorului, uitându-te la prăjitură (așteptare activă), sau pui cronometrul și pleci să speli vasele (vTaskDelay). Prăjitura iese la fel, dar în al doilea caz bucătăria nu s-a oprit.

:::

## Capitolul 7: Ieșirea push-pull {#capitolul-7}

O ieșire GPIO „push-pull” are doi tranzistori: unul **împinge** pinul spre 3,3 V, celălalt îl **trage** spre masă. Niciodată amândoi deodată. Cu „1”, conduce cel de sus și pinul dă curent LED-ului (sursă, [Sesiunea 21](/ro/sessions/embedded-hil/session-21)); cu „0”, conduce cel de jos și pinul e legat la masă.

::: tip 💡 Analogia QualiAdept: comutatorul de cale ferată

Un comutator de cale ferată trimite trenul fie pe linia de sus, fie pe cea de jos, niciodată pe amândouă. Pinul push-pull leagă ieșirea fie la 3,3 V, fie la masă. „Ambele deodată” ar fi un scurtcircuit intern, iar circuitul e construit să nu permită asta.

:::

### 7.1 Predicția pentru LED pe GPIO5

Din [Sesiunea 21](/ro/sessions/embedded-hil/session-21) și [Sesiunea 23](/ro/sessions/embedded-hil/session-23): cu R_out ≈ 25 Ω (ilustrativ) și LED-ul la ~2,0 V, curentul e (3,3 − 2,0) / (270 + 25) ≈ **4,4 mA**, iar pinul coboară la 3,3 − 0,0044 × 25 ≈ **3,19 V**. E mult sub puterea de comandă de 20 mA a pinului. Față de [Sesiunea 23](/ro/sessions/embedded-hil/session-23), unde LED-ul era pe șina 3V3, curentul scade puțin, cât cade pe rezistența internă a pinului.

::: danger ⚠️ Mutarea firului se face fără tensiune

Deconectezi USB-ul, muți capătul de sus al rezistorului de pe șina + pe coloana pinului GPIO5 și verifici cu bipul că firul ajunge la pinul corect (nu la vecinii GPIO4 sau GPIO6). Abia apoi reconectezi. Un capăt pus pe pinul vecin înseamnă un LED care nu se aprinde, în cel mai bun caz.

:::

---

**📘 Partea C — Scrierea și monitorul serial**

## Capitolul 8: Scrierea în flash {#capitolul-8}

Comanda **idf.py -p COM5 flash** (COM5 e un exemplu; îl iei din scriptul de porturi din [Sesiunea 24](/ro/sessions/embedded-hil/session-24)) pornește **esptool**, care pune placa în modul de descărcare prin auto-reset ([Sesiunea 24](/ro/sessions/embedded-hil/session-24)), scrie bootloader-ul, tabela de partiții și aplicația, verifică ce a scris și repornește placa. Din extensia VS Code, același lucru face butonul „Flash” (după ce alegi portul și metoda UART).

### 8.1 Cât durează: biți, nu octeți

Pe portul serial, fiecare octet călătorește ca **10 biți** (un bit de start, 8 de date, un bit de stop: secțiunea 9). La o viteză de V biți pe secundă, N octeți durează:

```text
t = 10 · N / V
```

Se citește „timpul e zece ori numărul de octeți, supra viteză”. **Exemplu:** o aplicație de 200 KB (204 800 de octeți) la 460 800 bit/s: t = 10 × 204 800 / 460 800 ≈ **4,4 s**. esptool comprimă datele înainte de transmisie, deci în practică durează adesea mai puțin (ilustrativ). La 115 200 bit/s, aceeași aplicație ar dura de patru ori mai mult.

::: tip 💡 Analogia QualiAdept: coletele cu ambalaj

Fiecare octet pleacă într-o cutie cu o etichetă de start și una de stop: 8 biți de conținut, 10 biți de transport. Ca să afli cât durează livrarea, numeri cutiile cu tot cu ambalaj, nu doar conținutul. Compresia înseamnă să bagi mai mult conținut în mai puține cutii.

:::

::: danger ⚠️ Capcană

Dacă scrierea se oprește cu o eroare de conectare („failed to connect”), cauzele obișnuite sunt, în ordine: cablul care doar încarcă ([Sesiunea 24](/ro/sessions/embedded-hil/session-24)), portul greșit, un monitor serial deja deschis pe același port (un port COM poate fi deschis de un singur program) sau auto-reset-ul care nu funcționează. Pentru ultimul caz: ții BOOT, apeși și eliberezi RST, eliberezi BOOT, apoi reîncerci ([Sesiunea 24](/ro/sessions/embedded-hil/session-24)).

:::

## Capitolul 9: Monitorul serial {#capitolul-9}

Comanda **idf.py -p COM5 monitor** deschide consola: tot ce scrie programul cu printf sau ESP_LOGI apare acolo. Ieși din monitor cu **Ctrl+]**. Combinația **idf.py -p COM5 flash monitor** scrie programul și deschide imediat consola.

### 9.1 Cum arată un octet pe fir

![Fig. 5 — Litera „A” (0x41) pe firul TX, la 115 200 bit/s, în formatul 8N1](/images/sessions/embedded-hil/m4/fig147_uart.png)
<span class="image-caption">**Fig. 5** — Litera „A” (0x41) pe firul TX, la 115 200 bit/s, în formatul 8N1</span>

Consola merge pe **UART0**: pinul TX (GPIO43) trimite, convertorul USB–UART primește și îi dă laptopului. În repaus, linia stă la 3,3 V. Fiecare octet începe cu un **bit de start** (0 V), urmează **8 biți de date** (de la cel mai puțin semnificativ) și se termină cu un **bit de stop** (3,3 V). Formatul se notează **8N1**: 8 biți, fără paritate, un bit de stop. Viteza (**baud**) e implicit **115 200** de biți pe secundă, deci un bit durează:

```text
T_bit = 1 / 115 200 ≈ 8,68 µs        un octet = 10 · 8,68 µs ≈ 86,8 µs
```

::: tip 💡 Analogia QualiAdept: codul Morse cu metronom

Doi radioamatori care transmit Morse trebuie să bată în același ritm, altfel un punct lung pare linie. Emițătorul și receptorul UART nu împart un fir de ceas: se înțeleg dinainte asupra ritmului (baud). Bitul de start e „atenție, începe o literă”; receptorul pornește cronometrul și citește fiecare bit la mijlocul intervalului lui.

:::

::: danger ⚠️ Viteză greșită = caractere ciudate

Dacă monitorul e setat la altă viteză decât placa, receptorul citește biții în momente greșite și pe ecran apar caractere fără sens. Simptomul nu înseamnă că placa e defectă: înseamnă că cei doi nu bat același ritm. E ca o casetă redată la altă viteză: sunetul există, dar nu se înțelege.

:::

### 9.2 Un mesaj de log costă timp

O linie de 60 de caractere, la 115 200 bit/s, durează pe fir 60 × 86,8 µs ≈ **5,2 ms**. ESP-IDF pune mesajele într-un tampon și le trimite în fundal, dar dacă scrii mai repede decât poate duce firul, tamponul se umple și programul ajunge să aștepte după log. Linia programului nostru („LED,12,1,6320415”) are ~17 caractere: ~1,5 ms la fiecare 500 ms, deci neglijabil.

::: info 🧠 Log-ul e un observator care consumă

În [Sesiunea 21](/ro/sessions/embedded-hil/session-21), multimetrul încărca nodul pe care îl măsura. Aici, log-ul consumă timp din programul pe care îl observă. Un bug de sincronizare care dispare când adaugi mesaje de log și reapare când le scoți e exact acest efect. Îl ții minte de fiecare dată când un test „trece doar cu log-urile pornite”.

:::

### 9.3 Mesajele de pornire

La fiecare pornire, înainte de programul tău, ROM-ul și bootloader-ul scriu câteva rânduri pe consolă. Câteva lucruri pe care le cauți în ele (formatul exact diferă între versiuni):

| Ce cauți | Unde | De ce |
|---|---|---|
| **motivul resetului** (de exemplu „rst:0x1 (POWERON)”) | primul rând, scris de ROM | îți spune dacă placa a pornit normal, după un reset de buton, de watchdog sau de brown-out ([Sesiunea 19](/ro/sessions/embedded-hil/session-19), [Sesiunea 22](/ro/sessions/embedded-hil/session-22)) |
| **modul de pornire** („boot:0x…”) | tot primul rând | o valoare care indică modul de descărcare înseamnă că GPIO0 era jos la pornire |
| **mărimea flash-ului** și **PSRAM-ul** detectat | rândurile bootloader-ului și ale ESP-IDF | confirmă că sdkconfig corespunde modulului (16 MB, 8 MB) |
| **versiunea ESP-IDF** și numele aplicației | rândurile de la pornirea aplicației | identitatea exactă a programului care rulează |

::: tip 💡 Analogia QualiAdept: cutia neagră a avionului

La fiecare pornire, placa spune de ce a pornit. „Pornire normală”, „reset de la buton” și „reset de protecție la tensiune scăzută” arată la fel din exterior: LED-ul începe să clipească. Doar înregistrarea (consola) spune care a fost. Un test HIL bun salvează aceste rânduri la fiecare pornire.

:::

---

**📘 Partea D — Bancul**

## Capitolul 10: Pe banc: trei oracole pentru același LED {#capitolul-10}

> **🔧 Pe banc: predicții înainte de măsurare**
>
> | Test | Ce faci | Predicție (scrie-o înainte) | Ce notezi |
> |---|---|---|---|
> | 1. Instalarea | Doctor Command din extensie | versiunea ESP-IDF găsită, toolchain-ul, Python-ul, fără erori | versiunea exactă (de exemplu v6.1.1) și calea instalării |
> | 2. Prima compilare | proiectul blink_gpio5, set-target esp32s3, setările din tabelul din [Sesiunea 24](/ro/sessions/embedded-hil/session-24), idf.py build | minute la prima compilare, secunde după o modificare de un rând | cei doi timpi; mărimea blink.bin (afișată la final) |
> | 3. Scrierea | idf.py -p COMx flash, cu placa pe portul „COM” | auto-reset fără butoane; adresele 0x0, 0x8000, 0x10000; câteva secunde | timpul; adresele afișate; comparat cu t = 10 · N / V |
> | 4. Consola | idf.py -p COMx monitor; apoi RST | mesajele de pornire, apoi o linie LED la fiecare 500 ms; motivul resetului se schimbă după RST | motivul resetului la conectare și după RST; flash 16 MB și PSRAM detectate |
> | 5. UT139C pe GPIO5 | schimbi PERIOADA_MS în 5000 (5 s, ca aparatul să aibă timp să se stabilizeze), DCV între GPIO5 și GND | aprins: ~3,2 V (sub 3,3 V cât cade pe pin); stins: ~0 V | ambele valori; căderea V(3V3) − V(GPIO5) față de predicție |
> | 6. Curentul | tot la 5 s: DCV pe rezistorul de 270 Ω când LED-ul e aprins | V_R ≈ 1,2 V → I ≈ 4,4 mA | curentul și comparația cu [Sesiunea 23](/ro/sessions/embedded-hil/session-23) (cu LED-ul pe șină) |
> | 7. Scriptul | închizi monitorul (portul trebuie eliberat), rulezi verifica_blink.py cu PERIOADA_MS = 500 | ≥ 10 intervale, alternanță corectă, toate în 500 ± 15 ms | rezultatul; intervalul minim și maxim |
> | 8. Cronometrul | numeri 20 de aprinderi cu cronometrul telefonului | 20 × 1 s = 20 s, cu eroarea ta de reacție | timpul; perioada medie |

## Capitolul 11: Scriptul de verificare {#capitolul-11}

Scriptul de mai jos (copiabil, folosește pyserial) deschide portul fără să atingă liniile DTR și RTS (ca să nu reseteze placa, [Sesiunea 24](/ro/sessions/embedded-hil/session-24)), colectează 12 secunde de linii „LED,…”, verifică faptul că starea alternează și că fiecare interval e în 500 ± 15 ms. Toleranța e aleasă **înainte**: un tick (10 ms) plus o marjă.

```python
import time
import serial  # pyserial

PORT = "COM5"     # portul "COM" al placii (scriptul de porturi din 4.1)
BAUD = 115200
TINTA_MS = 500    # PERIOADA_MS din main.c
TOL_MS = 15       # ~1 tick (10 ms) + marja; ales INAINTE de masurare

def citeste_linii(port, baud, durata_s):
    s = serial.Serial()
    s.port, s.baudrate, s.timeout = port, baud, 0.2
    s.dtr = False     # nu atingem EN si GPIO0 la deschidere (auto-reset, 4.1)
    s.rts = False
    s.open()
    linii, t_fin = [], time.monotonic() + durata_s
    try:
        while time.monotonic() < t_fin:
            l = s.readline().decode(errors="replace").strip()
            if l.startswith("LED,"):
                linii.append(l)
    finally:
        s.close()
    return linii

def analizeaza(linii):
    campuri = [l.split(",") for l in linii]
    stari = [int(c[2]) for c in campuri]
    t_ms = [int(c[3]) / 1000 for c in campuri]
    alterneaza = all(a != b for a, b in zip(stari, stari[1:]))
    intervale = [b - a for a, b in zip(t_ms, t_ms[1:])]
    return alterneaza, intervale

if __name__ == "__main__":
    linii = citeste_linii(PORT, BAUD, durata_s=12)
    alterneaza, iv = analizeaza(linii)
    abateri = [x - TINTA_MS for x in iv]
    in_tol = all(abs(a) <= TOL_MS for a in abateri)
    print(f"linii LED: {len(linii)}, intervale: {len(iv)}")
    print(f"starea alterneaza: {alterneaza}")
    if iv:
        print(f"interval min/max: {min(iv):.1f} / {max(iv):.1f} ms (tinta {TINTA_MS} +/- {TOL_MS})")
    ok = len(iv) >= 10 and alterneaza and in_tol
    print("CONFORM" if ok else "NECONFORM / NECONCLUDENT: vezi detaliile de mai sus")
```

*Verificat pe date simulate: 24 de linii cu intervale între 499,9 și 510,1 ms (inclusiv un tick întârziat), alternanță corectă → CONFORM. Pe placa ta, rezultatul depinde de tick-ul configurat.*

::: danger ⚠️ Capcană

Dacă scriptul nu primește nicio linie: monitorul ESP-IDF e încă deschis pe port, portul e greșit, viteza nu e 115 200 sau consola a fost mutată pe USB-ul nativ în menuconfig. Dacă placa se resetează la pornirea scriptului, liniile DTR/RTS au fost totuși schimbate (de driver): apeși RST și observi dacă liniile reapar.

:::

### 11.1 Cine a cronometrat?

Timpii din script vin din **ceasul plăcii** (esp_timer_get_time). E un oracol **auto-raportat**: placa își dă singură nota. Dacă ceasul plăcii ar merge cu 5 % mai repede, toate intervalele ar „părea” corecte, deși LED-ul ar clipi greșit. Cronometrul tău (testul 8) e un oracol **independent**, dar imprecis. Analizorul logic (Modulul 7) va fi oracolul independent și precis: măsoară direct pe pinul GPIO5, cu ceasul lui.

::: tip 💡 Analogia QualiAdept: elevul care își corectează singur lucrarea

Un elev care își corectează singur lucrarea poate fi perfect cinstit, dar dacă a înțeles greșit regula, o aplică greșit și la corectare. Profesorul (oracolul independent) folosește altă sursă de adevăr. Testele care se bazează doar pe ce raportează sistemul despre el însuși au aceeași limită.

:::

## Capitolul 12: Unghiul QA {#capitolul-12}

#### 🕵️ Ochiul de Tester

- **Build-ul reproductibil.** Versiunea ESP-IDF (din Doctor Command), sdkconfig și codul, toate în git, fac ca același program să poată fi recompilat peste un an. E echivalentul unui fișier de dependențe cu versiuni fixate (pom.xml, requirements.txt) într-un proiect de testare automată.
- **Bucla de feedback scurtă.** Compilarea incrementală și auto-reset-ul transformă ciclul editezi–compilezi–scrii–observi într-un ciclu de câteva secunde. Cu cât ciclul e mai scurt, cu atât testezi mai des. La fel ca la testele unitare rapide față de o suită E2E de o oră.
- **Log-uri citibile de mașină.** Linia „LED,ciclu,stare,timp” e făcută pentru un script, nu pentru un om. Formatul fix, cu separator, e contractul dintre firmware și testul automat: dacă îl schimbi, testul trebuie schimbat odată cu el, ca un API.
- **Oracolul auto-raportat.** Timpii din consolă sunt măsurați de sistemul testat. Un test bun combină oracolul intern (rapid, detaliat) cu unul extern (independent): cronometrul acum, analizorul logic în Modulul 7. În software: nu verifici un serviciu doar prin propriul lui endpoint de „health”.
- **Observatorul care consumă timp.** Log-ul ocupă firul și tamponul. Când un test depinde de sincronizare, notezi nivelul de log cu care a rulat, ca parte din condițiile testului.
- **Resursa exclusivă.** Un port COM poate fi deschis de un singur program. Monitorul uitat deschis blochează scriptul de test. Pe bancul HIL, accesul la port trebuie gestionat explicit, ca orice resursă partajată de mai multe teste.

## Capitolul 13: Recapitulare și verificare 🎯 {#capitolul-13}

### 13.1 Recapitulare

| Concept | Analogia | Regula / Valoarea | Unde |
|---|---|---|---|
| ESP-IDF | bucătăria profesională echipată | v6.1.1, instalat cu EIM; extensia VS Code | [Capitolul 1](#capitolul-1) |
| Compilarea încrucișată | traducătorul care nu vorbește cu cititorul | x86 → Xtensa LX7 | [Capitolul 2](#capitolul-2) |
| Compilator, linker, .elf, .bin | capitolele traduse, legătorul, cartea cu index | .elf pentru depanare, .bin pentru flash | [Capitolul 2](#capitolul-2) |
| CMake și Ninja | arhitectul și echipa | a doua compilare refă doar ce s-a schimbat | [Capitolul 4](#capitolul-4) |
| Harta flash-ului | cuprinsul caietului | bootloader 0x0, partiții 0x8000, aplicație 0x10000 | [Capitolul 2](#capitolul-2) |
| menuconfig, sdkconfig | panoul de setări al mașinii | flash 16 MB, PSRAM octal; sdkconfig în git | [Capitolul 4](#capitolul-4) |
| app_main | ușa principală | punctul de pornire al programului tău | [Capitolul 5](#capitolul-5) |
| FreeRTOS | șeful de sală | sarcini, planificator, watchdog | [Capitolul 6](#capitolul-6) |
| Tick-ul | autobuzul la fix | T_tick = 1 / f_tick; 100 Hz → 10 ms | [Capitolul 6](#capitolul-6) |
| vTaskDelay | cuptorul cu cronometru | cedează procesorul; nu aștepta în gol | [Capitolul 5](#capitolul-5) |
| Push-pull | comutatorul de cale ferată | pinul fie la 3,3 V, fie la masă | [Capitolul 7](#capitolul-7) |
| Scrierea în flash | coletele cu ambalaj | t = 10 · N / V | [Capitolul 8](#capitolul-8) |
| UART 8N1 | Morse cu metronom | T_bit = 1 / baud; 115 200 → 8,68 µs | [Capitolul 9](#capitolul-9) |
| Costul log-ului | observatorul care consumă | 60 de caractere ≈ 5,2 ms | [Capitolul 9](#capitolul-9) |
| Mesajele de pornire | cutia neagră | motivul resetului, flash, PSRAM | [Capitolul 9](#capitolul-9) |
| Oracolul auto-raportat | elevul care se corectează singur | ceasul plăcii vs cronometru vs analizor | [Capitolul 11](#capitolul-11) |

### 13.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. De ce compilatorul de pe laptop poate produce cod pe care laptopul nu-l poate rula? [→ răspuns](#raspuns-1)

2\. Care e diferența dintre blink.elf și blink.bin? [→ răspuns](#raspuns-2)

3\. De ce a doua compilare durează mult mai puțin decât prima? [→ răspuns](#raspuns-3)

4\. Aplicația începe la adresa 0x10000. Câți kilobytes de la începutul flash-ului înseamnă? [→ răspuns](#raspuns-4)

5\. De ce sdkconfig trebuie pus în git împreună cu main.c? [→ răspuns](#raspuns-5)

6\. Cu tick-ul la 100 Hz, câte tick-uri înseamnă pdMS_TO_TICKS(250)? Cu cât poate greși așteptarea? [→ răspuns](#raspuns-6)

7\. De ce o buclă care numără ca să treacă timpul e o idee proastă pe FreeRTOS? [→ răspuns](#raspuns-7)

8\. Ce face o ieșire push-pull când scrii „0”? [→ răspuns](#raspuns-8)

9\. Cât durează, teoretic, scrierea unei aplicații de 400 KB la 921 600 bit/s, fără compresie? [→ răspuns](#raspuns-9)

10\. Cât durează un bit la 9 600 baud? Dar un octet în format 8N1? [→ răspuns](#raspuns-10)

11\. Pe consolă apar caractere fără sens, dar LED-ul clipește corect. Care e prima ipoteză? [→ răspuns](#raspuns-11)

12\. Cât durează pe fir o linie de log de 120 de caractere la 115 200 baud? [→ răspuns](#raspuns-12)

13\. Scrierea în flash eșuează cu o eroare de conectare. Ce verifici, în ordine? [→ răspuns](#raspuns-13)

14\. De ce scriptul de verificare deschide portul cu DTR și RTS pe False? [→ răspuns](#raspuns-14)

15\. Scriptul raportează toate intervalele la 500 ms ± 1 ms, dar cronometrul tău măsoară 20 de clipiri în 21 s. Ce poate însemna? [→ răspuns](#raspuns-15)

### 13.3 Ce urmează

În [Sesiunea 26: GPIO din firmware: butonul, pull-up-ul intern, vibrația contactelor și întreruperile](/ro/sessions/embedded-hil/session-26) folosești direct ce ai învățat aici.

## Capitolul Bonus: Între ce ai vrut și ce a ajuns în dispozitiv 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Sesiunea arată drumul de la textul programului la octeții din flash: compilare, configurație, scriere. Pe fiecare pas, ce ai vrut să faci poate ajunge altfel în dispozitiv. Primul incident e o ecuație copiată greșit în cod, al doilea un fișier de parametri generat greșit și trimis fără verificare.
:::

### B.1 Mariner 1: o bară deasupra unui simbol (22 iulie 1962)

Mariner 1 trebuia să fie prima sondă americană care trece pe lângă Venus. La 293 de secunde după lansare, ofițerul de siguranță a distrus racheta, care o luase razna de pe traiectorie.

Comisia de analiză a zborului a găsit două cauze combinate. Echipamentul de la bordul rachetei care transmitea viteza a funcționat intermitent, cu patru întreruperi între 1,5 și 61 de secunde. În plus, la **traducerea ecuațiilor scrise de mână în instrucțiunile programului** s-a pierdut **o bară deasupra unui simbol**, cea care cerea ca valoarea să fie **netezită** (mediată). Programul a folosit valori instantanee în loc de valori netezite, iar în perioadele fără date bune a trimis comenzi de corecție inutile, care au scos racheta de pe traiectorie.

**Legătura cu sesiunea:** lanțul de la specificație la cod compilat (Capitolul 2). Un simbol pierdut la copiere nu dă eroare de compilare: programul rezultat e corect sintactic și greșit ca sens.

**Lecția pentru tester:** Compilatorul îți spune că programul e scris corect, nu că face ce scrie în specificație. De aceea fiecare program are un test care compară comportamentul cu cerința (aici, cu un semnal care trebuia netezit), nu doar un build reușit.

*Surse:* [NASA NSSDCA, „Mariner 1” (fișa misiunii)](https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=MARIN1)

### B.2 Hitomi: semnul minus care trebuia schimbat (martie 2016)

Hitomi (ASTRO-H) era un observator japonez de raze X, lansat în februarie 2016. Pe 26 martie 2016, după o serie de evenimente, satelitul a început să se rotească tot mai repede și **și-a pierdut panourile solare**; JAXA a renunțat la recuperare în aprilie.

Raportul JAXA descrie ultima verigă a lanțului: după extinderea unei structuri, parametrii de comandă ai propulsoarelor trebuiau recalculați. Valorile negative ieșite dintr-un instrument de calcul trebuiau **transformate în pozitive** înainte să intre în al doilea instrument, iar operatorul, care făcea operația **pentru prima dată**, nu știa asta. Instrumentele erau **unelte de dezvoltare**, fără manual și fără instruire de operare.

Parametrii **nu au fost verificați pe simulator**: cererea de simulare a fost făcută verbal, fără să se spună că parametrii trebuie verificați, și nu exista un pas definit care să confirme verificarea înainte de trimitere. Când satelitul a intrat în modul de siguranță și a folosit propulsoarele, acestea au accelerat rotația în loc să o oprească.

**Legătura cu sesiunea:** configurația proiectului (`sdkconfig`, Capitolul 4) și scrierea în flash (Capitolul 8). O valoare de configurație greșită trece de compilare și de scriere fără niciun avertisment.

**Lecția pentru tester:** Un fișier de configurație e cod. Orice schimbare de parametri trece printr-o verificare cu rezultat înregistrat (simulator, placă simulată sau un test pe banc) înainte să ajungă în dispozitiv, iar uneltele folosite în producție au procedură scrisă.

*Surse:* [JAXA, „Hitomi Experience Report: Investigation of Anomalies Affecting the X-ray Astronomy Satellite Hitomi (ASTRO-H)” (31 mai 2016)](https://global.jaxa.jp/projects/sat/astro_h/files/topics_20160531.pdf)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*De ce compilatorul de pe laptop poate produce cod pe care laptopul nu-l poate rula?*

E un compilator încrucișat: rulează pe x86, dar scrie instrucțiuni pentru Xtensa LX7, setul de instrucțiuni al ESP32-S3.

### A.2 Întrebarea 2 {#raspuns-2}

*Care e diferența dintre blink.elf și blink.bin?*

Fișierul .elf conține codul plus numele funcțiilor și adresele lor, util la depanare. Fișierul .bin conține doar octeții care se scriu în flash.

### A.3 Întrebarea 3 {#raspuns-3}

*De ce a doua compilare durează mult mai puțin decât prima?*

Ninja refă doar ce s-a schimbat: fișierul modificat se recompilează, iar restul (componentele ESP-IDF) rămâne compilat.

### A.4 Întrebarea 4 {#raspuns-4}

*Aplicația începe la adresa 0x10000. Câți kilobytes de la începutul flash-ului înseamnă?*

0x10000 = 65 536 de octeți = **64 KB**.

### A.5 Întrebarea 5 {#raspuns-5}

*De ce sdkconfig trebuie pus în git împreună cu main.c?*

Același cod compilat cu altă configurare dă alt program (altă mărime de flash, alt tick, altă consolă). Fără sdkconfig, build-ul nu e reproductibil.

### A.6 Întrebarea 6 {#raspuns-6}

*Cu tick-ul la 100 Hz, câte tick-uri înseamnă pdMS_TO_TICKS(250)? Cu cât poate greși așteptarea?*

250 / 10 = **25 de tick-uri**; așteptarea reală poate diferi cu până la **un tick (10 ms)**.

### A.7 Întrebarea 7 {#raspuns-7}

*De ce o buclă care numără ca să treacă timpul e o idee proastă pe FreeRTOS?*

Ține procesorul ocupat, iar celelalte sarcini (inclusiv watchdog-ul) nu mai primesc timp. Watchdog-ul poate reseta placa. vTaskDelay cedează procesorul.

### A.8 Întrebarea 8 {#raspuns-8}

*Ce face o ieșire push-pull când scrii „0”?*

Conduce tranzistorul de jos: pinul e legat la masă și poate absorbi curent.

### A.9 Întrebarea 9 {#raspuns-9}

*Cât durează, teoretic, scrierea unei aplicații de 400 KB la 921 600 bit/s, fără compresie?*

t = 10 × 409 600 / 921 600 ≈ **4,4 s**.

### A.10 Întrebarea 10 {#raspuns-10}

*Cât durează un bit la 9 600 baud? Dar un octet în format 8N1?*

T_bit = 1 / 9 600 ≈ **104 µs**; un octet = 10 biți ≈ **1,04 ms**.

### A.11 Întrebarea 11 {#raspuns-11}

*Pe consolă apar caractere fără sens, dar LED-ul clipește corect. Care e prima ipoteză?*

Viteza monitorului diferă de cea a plăcii: receptorul citește biții în momente greșite. Verifici baud-ul (implicit 115 200).

### A.12 Întrebarea 12 {#raspuns-12}

*Cât durează pe fir o linie de log de 120 de caractere la 115 200 baud?*

120 × 86,8 µs ≈ **10,4 ms**.

### A.13 Întrebarea 13 {#raspuns-13}

*Scrierea în flash eșuează cu o eroare de conectare. Ce verifici, în ordine?*

Cablul (date, nu doar încărcare), portul corect, ca niciun alt program (monitorul) să nu țină portul deschis, apoi modul de descărcare manual cu BOOT + RST.

### A.14 Întrebarea 14 {#raspuns-14}

*De ce scriptul de verificare deschide portul cu DTR și RTS pe False?*

Ca să nu acționeze circuitul de auto-reset ([Sesiunea 24](/ro/sessions/embedded-hil/session-24)), care ar reseta placa sau ar pune-o în modul de descărcare.

### A.15 Întrebarea 15 {#raspuns-15}

*Scriptul raportează toate intervalele la 500 ms ± 1 ms, dar cronometrul tău măsoară 20 de clipiri în 21 s. Ce poate însemna?*

Timpii din script vin din ceasul plăcii (oracol auto-raportat); dacă acel ceas e greșit, intervalele „par” corecte. Diferența cere un oracol independent și precis (analizorul logic, Modulul 7). Poate fi și eroarea ta de reacție: repeți pe mai multe clipiri.

---

- ⬅️ [Sesiunea 24: Cipul, modulul și placa: ce e fizic pe ESP32-S3 N16R8](/ro/sessions/embedded-hil/session-24)
- ➡️ **Sesiunea următoare:** [Sesiunea 26: GPIO din firmware: butonul, pull-up-ul intern, vibrația contactelor și întreruperile](/ro/sessions/embedded-hil/session-26)
