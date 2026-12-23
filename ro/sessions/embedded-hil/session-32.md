---
title: "Sesiunea 32: Practic: bucla prin convertor, condusă de firmware și verificată automat"
description: "construiești o buclă de test (GPIO7 → convertor → GPIO8) și un martor cu fir direct, fără convertor; folosești numărătorul de impulsuri (PCNT) cu o poartă "
---

# Sesiunea 32: Practic: bucla prin convertor, condusă de firmware și verificată automat

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-32.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-32-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_5_ConvertorNivel.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 5 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- construiești o **buclă de test** (GPIO7 → convertor → GPIO8) și un **martor** cu fir direct, fără convertor;
- folosești **numărătorul de impulsuri (PCNT)** cu o **poartă de măsură** a cărei durată e măsurată, nu presupusă;
- explici defectul găsit la review, **numărătorul pe 16 biți care revine la zero**, și cum îl previne programul;
- prezici limita buclei din modelul cu trei noduri și o compari cu măsurarea;
- separi **testul de cerință** de **testul de caracterizare** într-o suită pytest cu configurația bancului în fișier;
- verifici suita pe o **buclă simulată**, ca martor și cu defecte injectate, înainte de hardware.
:::

::: tip 💾 Codul sesiunii
Proiectele din această sesiune (`bucla_convertor`) sunt în depozitul de cod al cursului: [folderul pe GitHub](https://github.com/gdatcu/embedded-hil-lab/tree/main/modul-5-convertor-nivel/sesiunea-32) sau [arhiva ZIP](https://github.com/gdatcu/embedded-hil-lab/raw/main/arhive/embedded-hil-sesiunea-32.zip). Tot codul cursului: [github.com/gdatcu/embedded-hil-lab](https://github.com/gdatcu/embedded-hil-lab).
:::

Capitolul închide Modulul 5 cu o sesiune completă, pe același tipar ca [Sesiunea 18](/ro/sessions/embedded-hil/session-18), [Sesiunea 23](/ro/sessions/embedded-hil/session-23) și [Sesiunea 29](/ro/sessions/embedded-hil/session-29). Diferența față de [Sesiunea 31](/ro/sessions/embedded-hil/session-31) e că oracolul nu mai e UT139C, ci **placa însăși, folosită de două ori**: ca generator care trimite fronturi pe un pin și ca numărător care le primește pe alt pin, după ce au trecut prin convertor dus și întors. Pentru că placa știe câte fronturi a trimis, poate spune exact câte s-au pierdut. Iar o probă martor, fără convertor, arată că pierderile nu vin din placă.

> **📋 Sursa datelor**
>
> **Confirmat (documentația ESP-IDF v6.1, PCNT):** numărătorul de impulsuri numără fronturile urcătoare și/sau coborâtoare ale unui semnal; are un **contor hardware de cel mult 16 biți**, care **revine la zero** când trece de limita configurată; opțiunea **accum_count** creează un acumulator în driver, care, împreună cu un **punct de observare** la limită, păstrează totalul peste depășire; driverul **nu configurează pull-up-uri** pe pinul de intrare; are un filtru de impulsuri separat, pe care nu îl folosim. LEDC vine din [Sesiunea 31](/ro/sessions/embedded-hil/session-31), protocolul serial din [Sesiunea 28](/ro/sessions/embedded-hil/session-28). **Ilustrativ:** modelul buclei (capacități de 15 pF pe nod și 5 pF pe pinul de intrare, prag de „1” de 2,5 V) și limita prezisă de ~2,6 MHz. **Nevalidat:** testele nu au rulat pe placa reală (programul C se compilează fără erori cu ESP-IDF v6.1.1, verificat automat pe GitHub Actions); frecvențele de 3 și 4 MHz cu rezoluția de 4 biți nu au fost verificate pe placă (testul de frecvență o face). **Verificat în acest material:** suita de teste pe bucla simulată, corectă (13 / 13), ca martor (13 / 13) și cu două defecte injectate (pică testele așteptate).

**🆕 Concepte noi:** bucla de test (loopback) · placa ca generator și receptor în același timp · numărătorul de impulsuri (PCNT) · poarta de măsură și durata ei reală · numărătorul de 16 biți și depășirea lui · acumulatorul și punctul de observare · fronturi trimise vs primite · toleranța la marginea porții · proba martor ca montaj separat, aceeași suită · frecvența garantată (cerință) vs frecvența maximă măsurată (caracterizare) · testul de caracterizare care scrie rezultatul în raport · verificarea monotoniei · defectul găsit la review: depășirea numărătorului

> 💡 Știai că? Această sesiune este **Capitolul 5.3** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

## Capitolul 1: Bucla {#capitolul-1}

![Fig. 1 — Bucla de test: GPIO7 → LV1 → HV1 → (fir) → HV2 → LV2 → GPIO8; martorul e un fir direct GPIO7 → GPIO8](/images/sessions/embedded-hil/m5/fig182_bucla.png)
<span class="image-caption">**Fig. 1** — Bucla de test: GPIO7 → LV1 → HV1 → (fir) → HV2 → LV2 → GPIO8; martorul e un fir direct GPIO7 → GPIO8</span>

Generatorul LEDC ([Sesiunea 31](/ro/sessions/embedded-hil/session-31)) trimite pe GPIO7 un semnal dreptunghiular. Semnalul intră pe **LV1**, iese pe **HV1** la 5 V, trece printr-un fir pe **HV2**, coboară prin canalul 2 la 3,3 V pe **LV2** și intră pe **GPIO8**, unde perifericul **PCNT** numără fronturile urcătoare. Drumul folosește toate cele trei stări din [Sesiunea 30](/ro/sessions/embedded-hil/session-30): starea 2 pe canalul 1 (LV1 jos trage HV1 jos), starea 3 pe canalul 2 (HV2 jos trage LV2 jos), starea 1 pe ambele (urcarea prin pull-up-uri).

::: tip 💡 Analogia QualiAdept: scrisoarea recomandată cu confirmare de primire

Trimiți 1 000 de scrisori recomandate și ceri confirmare pentru fiecare. Nu trebuie să mergi la destinatar să vezi ce a primit: numeri confirmările care se întorc. Dacă vin 1 000, poșta a funcționat; dacă vin 900, s-au pierdut 100. Bucla e scrisoarea cu confirmare: placa trimite fronturi și numără ce se întoarce.

:::

::: info 🧠 De ce aici nu mai e un oracol auto-raportat

În [Sesiunea 28](/ro/sessions/embedded-hil/session-28), „LED?” întreba placa ce crede ea despre LED: un oracol auto-raportat. Aici placa numără fronturi **reale**, care au trebuit să treacă fizic prin convertor: dacă un canal nu urcă destul, frontul nu ajunge, oricât ar „crede” generatorul că l-a trimis. Generatorul și numărătorul sunt două periferice diferite, iar între ele stă obiectul testat. E încă placa, dar măsoară un efect fizic, nu o variabilă din memorie.

:::

::: danger ⚠️ Montajul

USB deconectat la orice schimbare. GND al plăcii legat **primul** la GND-ul convertorului ([Sesiunea 22](/ro/sessions/embedded-hil/session-22)), apoi LV → 3V3, HV → 5V, apoi GPIO7 → LV1, HV1 → HV2 (fir scurt), LV2 → GPIO8. GPIO8 e doar intrare: niciun program din acest capitol nu îl face ieșire, altfel ar apărea conflictul de drivere din [Sesiunea 30](/ro/sessions/embedded-hil/session-30) pe canalul 2. Cele două canale ale convertorului trebuie să fie printre cele verificate static în [Sesiunea 30](/ro/sessions/embedded-hil/session-30).

:::

## Capitolul 2: Numărătorul de impulsuri și poarta {#capitolul-2}

PCNT e un periferic care adună câte un 1 la fiecare front urcător, fără să ocupe procesorul. Programul îl pornește, așteaptă un interval numit **poartă**, îl oprește și citește totalul. Câte fronturi au fost trimise se calculează din frecvența generatorului și **durata reală** a porții, măsurată cu ceasul de microsecunde ([Sesiunea 25](/ro/sessions/embedded-hil/session-25)):

```text
trimise = f_obținută · Δt_poartă
```

Durata se măsoară, nu se presupune: vTaskDelay poate greși cu un tick ([Sesiunea 25](/ro/sessions/embedded-hil/session-25)), adică 10 ms, iar la o poartă de 10 ms asta ar fi o eroare de 100 %. Programul alege poarta astfel încât să aștepte ~20 000 de fronturi, între 10 ms și 1 s.

::: tip 💡 Analogia QualiAdept: numărătoarea mașinilor la barieră

Un om numără mașinile care trec printr-o barieră între două semnale de fluier. Ca să afli câte ar fi trebuit să treacă, nu te uiți la cât ai vrut să dureze intervalul, ci la cronometru: cât a durat de fapt între cele două fluierături.

:::

### 2.1 Defectul găsit la review: numărătorul care revine la zero

Contorul hardware are **16 biți**: revine la zero la limita configurată (aici 30 000). Prima versiune a programului avea poarta minimă de 10 ms. La 3 MHz, asta înseamnă 30 000 de fronturi, la 4 MHz 40 000: contorul ar fi trecut prin zero, iar programul ar fi raportat 0 sau 10 000 de fronturi primite, deși toate ajunseseră. Testul ar fi „găsit” pierderi care nu existau, exact la frecvențele unde le așteptai, deci nimeni nu le-ar fi pus la îndoială. Defectul a fost găsit comparând, pe hârtie, cel mai mare număr așteptat cu capacitatea contorului. Corecția, din documentația PCNT: **accum_count** plus un **punct de observare** la limită, ca driverul să adune depășirile.

::: tip 💡 Analogia QualiAdept: kilometrajul cu cinci cifre

Un kilometraj vechi cu cinci cifre trece după 99 999 km înapoi la 00 000. O mașină cu 120 000 km pare să aibă 20 000. Dacă nu știi câte ture a făcut, citirea e corectă și complet greșită în același timp. Acumulatorul ține socoteala turelor.

:::

::: info 🧠 Defectul care confirmă ce aștepți

Cele mai periculoase defecte ale instrumentelor de test sunt cele care produc exact rezultatul așteptat. Pierderi la 3–4 MHz erau prezise de model; o depășire de contor le-ar fi „confirmat”. Regula: la orice instrument de numărare, compari dinainte cel mai mare număr posibil cu capacitatea lui, ca la orice tip de dată cu lățime fixă (un int de 16 biți, un câmp de bază de date).

:::

Programul complet (copiabil, main/main.c):

```text
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "driver/ledc.h"
#include "driver/pulse_cnt.h"
#include "driver/uart.h"
#include "esp_timer.h"

#define VERSIUNE   "bucla-1.0"
#define OUT_GPIO   7          // generatorul: spre LV1 (sau direct spre GPIO8, la martor)
#define IN_GPIO    8          // numaratorul: de la LV2
#define UART_PORT  UART_NUM_0
#define LIMITA     30000      // sub limita hardware de 16 biti (32 767)

static pcnt_unit_handle_t s_pcnt;

static void raspunde(const char *t)
{
    uart_write_bytes(UART_PORT, t, strlen(t));
    uart_write_bytes(UART_PORT, "\n", 1);
}

static void initializeaza(void)
{
    ledc_timer_config_t tim = { .speed_mode = LEDC_LOW_SPEED_MODE, .timer_num = LEDC_TIMER_0,
                                .duty_resolution = LEDC_TIMER_4_BIT, .freq_hz = 5000, .clk_cfg = LEDC_AUTO_CLK };
    ESP_ERROR_CHECK(ledc_timer_config(&tim));
    ledc_channel_config_t ch = { .gpio_num = OUT_GPIO, .speed_mode = LEDC_LOW_SPEED_MODE,
                                 .channel = LEDC_CHANNEL_0, .timer_sel = LEDC_TIMER_0, .duty = 8, .hpoint = 0 };
    ESP_ERROR_CHECK(ledc_channel_config(&ch));
    ESP_ERROR_CHECK(ledc_stop(LEDC_LOW_SPEED_MODE, LEDC_CHANNEL_0, 1));      // repaus: linia sus (starea 1)

    // numaratorul hardware are 16 biti: la LIMITA revine la zero. Acumulatorul driverului
    // (accum_count) plus un punct de observare la LIMITA pastreaza totalul peste depasire.
    pcnt_unit_config_t u = { .high_limit = LIMITA, .low_limit = -1, .flags.accum_count = 1 };
    ESP_ERROR_CHECK(pcnt_new_unit(&u, &s_pcnt));
    ESP_ERROR_CHECK(pcnt_unit_add_watch_point(s_pcnt, LIMITA));
    pcnt_chan_config_t c = { .edge_gpio_num = IN_GPIO, .level_gpio_num = -1 };
    pcnt_channel_handle_t chan;
    ESP_ERROR_CHECK(pcnt_new_channel(s_pcnt, &c, &chan));
    ESP_ERROR_CHECK(pcnt_channel_set_edge_action(chan, PCNT_CHANNEL_EDGE_ACTION_INCREASE,   // front urcator: +1
                                                       PCNT_CHANNEL_EDGE_ACTION_HOLD));     // front coborator: nimic
    ESP_ERROR_CHECK(pcnt_unit_enable(s_pcnt));

    ESP_ERROR_CHECK(uart_driver_install(UART_PORT, 1024, 0, 0, NULL, 0));
}

static void cmd_loop(uint32_t f)
{
    char r[96];
    if (f < 1000 || f > 5000000) { raspunde("ERR,arg"); return; }
    ESP_ERROR_CHECK(ledc_set_freq(LEDC_LOW_SPEED_MODE, LEDC_TIMER_0, f));
    uint32_t f_obt = ledc_get_freq(LEDC_LOW_SPEED_MODE, LEDC_TIMER_0);
    ESP_ERROR_CHECK(ledc_update_duty(LEDC_LOW_SPEED_MODE, LEDC_CHANNEL_0));    // porneste generatorul
    vTaskDelay(pdMS_TO_TICKS(20));                                             // semnalul se stabilizeaza

    // poarta de masura: ~20 000 de fronturi asteptate, intre 10 ms si 1 s
    uint32_t poarta_ms = 20000ULL * 1000 / f_obt;
    if (poarta_ms < 10) poarta_ms = 10;
    if (poarta_ms > 1000) poarta_ms = 1000;

    ESP_ERROR_CHECK(pcnt_unit_clear_count(s_pcnt));
    int64_t t0 = esp_timer_get_time();
    ESP_ERROR_CHECK(pcnt_unit_start(s_pcnt));
    vTaskDelay(pdMS_TO_TICKS(poarta_ms));
    ESP_ERROR_CHECK(pcnt_unit_stop(s_pcnt));
    int64_t t1 = esp_timer_get_time();                                         // durata REALA a portii
    int primite = 0;
    ESP_ERROR_CHECK(pcnt_unit_get_count(s_pcnt, &primite));
    ESP_ERROR_CHECK(ledc_stop(LEDC_LOW_SPEED_MODE, LEDC_CHANNEL_0, 1));

    uint32_t trimise = (uint32_t)((uint64_t)f_obt * (uint64_t)(t1 - t0) / 1000000ULL);
    snprintf(r, sizeof r, "LOOP,%lu,%lu,%lu,%d,%lld", (unsigned long)f, (unsigned long)f_obt,
             (unsigned long)trimise, primite, (long long)(t1 - t0));
    raspunde(r);
}

static void executa(char *l)
{
    if (strcmp(l, "PING") == 0) raspunde("PONG");
    else if (strcmp(l, "VER?") == 0) raspunde("VER," VERSIUNE);
    else if (strncmp(l, "LOOP ", 5) == 0) cmd_loop((uint32_t)strtoul(l + 5, NULL, 10));
    else raspunde("ERR,cmd");
}

void app_main(void)
{
    initializeaza();
    raspunde("READY," VERSIUNE);
    char linie[64];
    int n = 0, prea_lunga = 0;
    uint8_t c;
    while (1) {
        if (uart_read_bytes(UART_PORT, &c, 1, pdMS_TO_TICKS(100)) != 1) continue;
        if (c == '\r') continue;
        if (c == '\n') {
            linie[n] = '\0';
            if (prea_lunga) raspunde("ERR,linie_lunga");
            else if (n > 0) executa(linie);
            n = 0; prea_lunga = 0;
        } else if (n < (int)sizeof linie - 1) linie[n++] = (char)c;
        else prea_lunga = 1;
    }
}
```

*CMakeLists.txt (rădăcina proiectului bucla_convertor):*

```text
cmake_minimum_required(VERSION 3.16)
include($ENV{IDF_PATH}/tools/cmake/project.cmake)
project(bucla_convertor)
```

*main/CMakeLists.txt (în versiuni mai vechi de ESP-IDF, componentele de periferice se numesc toate driver):*

```text
idf_component_register(SRCS "main.c"
                       INCLUDE_DIRS "."
                       REQUIRES esp_driver_ledc esp_driver_pcnt esp_driver_uart esp_timer)
```

Protocolul are trei comenzi, cu aceleași reguli ca în [Sesiunea 28](/ro/sessions/embedded-hil/session-28) (o linie, un răspuns): **PING**, **VER?** și **LOOP f**, care răspunde cu **LOOP,f_cerut,f_obținut,trimise,primite,poartă_µs**.

## Capitolul 3: Predicția {#capitolul-3}

![Fig. 2 — Stânga: cât de sus urcă LV2 în jumătatea cu „1”, după modelul buclei. Dreapta: fronturile primite, prezise (ilustrativ)](/images/sessions/embedded-hil/m5/fig183_predictie.png)
<span class="image-caption">**Fig. 2** — Stânga: cât de sus urcă LV2 în jumătatea cu „1”, după modelul buclei. Dreapta: fronturile primite, prezise (ilustrativ)</span>

Modelul folosește ideea din [Sesiunea 31](/ro/sessions/embedded-hil/session-31), cu o adăugire: în buclă sunt **trei** noduri legate cât timp canalele conduc (HV1, HV2, LV2), cu trei pull-up-uri. Urcarea are două etape: întâi cele trei noduri împreună, până când LV2 ajunge la ~2 V și canalul 2 se închide; apoi LV2 singur, prin pull-up-ul lui, până la pragul de „1” al ESP32 (~2,5 V). Cu valorile ilustrative, durata totală e ~200 ns, deci frontul se pierde când jumătatea de perioadă devine mai scurtă: **f_limită ≈ 1 / (2 × 200 ns) ≈ 2,5–2,6 MHz**. Cu un pull-up suplimentar de 4,7 kΩ pe partea de 5 V, limita urcă spre ~3,2 MHz.

| Frecvența | Predicție (10 kΩ) | Predicție (+4,7 kΩ pe HV) |
|---|---|---|
| 5 kHz – 1 MHz | toate fronturile | toate fronturile |
| 2 MHz | toate (vârf ~2,7 V, aproape de prag) | toate (vârf ~2,8 V) |
| 3 MHz | niciunul, sau o parte (zona de incertitudine) | toate, la limită |
| 4 MHz | niciunul | niciunul sau o parte |

::: danger ⚠️ Capcană

Modelul dă o limită „bruscă”. Pe placa reală, lângă limită fiecare front e decis de zgomot, de pragul exact al pinului și de temperatură: vei vedea pierderi parțiale, care pot diferi de la o rulare la alta. Exact de aceea suita măsoară limita, în loc să o compare cu un număr.

:::

## Capitolul 4: Suita de teste {#capitolul-4}

![Fig. 3 — Sesiunea Modulului 5: verificarea statică, martorul, bucla prin convertor, varianta cu pull-up suplimentar, raportul](/images/sessions/embedded-hil/m5/fig184_flux.png)
<span class="image-caption">**Fig. 3** — Sesiunea Modulului 5: verificarea statică, martorul, bucla prin convertor, varianta cu pull-up suplimentar, raportul</span>

### 4.1 Cerință și caracterizare

Suita separă două întrebări diferite:

| Întrebarea | Tipul testului | Ce verifică |
|---|---|---|
| „Merge convertorul la viteza de care am nevoie?” | **cerință**: test cu prag fix | nicio pierdere până la f_garantat (în fișier: 1 MHz, peste ce cer I²C și UART-ul bancului) |
| „Până unde merge?” | **caracterizare**: test care măsoară și raportează | cea mai mare frecvență fără pierderi, scrisă în raportul JUnit; trece dacă e peste cerință și dacă rezultatele sunt monotone |

::: tip 💡 Analogia QualiAdept: examenul auto și testul pe pistă

La examenul auto, întrebarea e „frânează mașina de la 50 km/h în mai puțin de X metri?”: da sau nu. La testul pe pistă al unei reviste, întrebarea e „de la ce viteză nu mai ține drumul?”: răspunsul e un număr, scris în articol. Ambele sunt teste; răspund la întrebări diferite și au rezultate de feluri diferite.

:::

### 4.2 Configurația, martorul și rularea

Configurația bancului (copiabil, teste/banc_bucla.json):

```text
{
  "port": "COM5",
  "placa": "S3-A",
  "convertor": "modulul #1",
  "rp_extra_hv_ohm": null,
  "frecvente_hz": [
    5000,
    100000,
    500000,
    1000000,
    2000000,
    3000000,
    4000000
  ],
  "f_garantat_hz": 1000000,
  "toleranta_fronturi": 0.005,
  "toleranta_frecventa": 0.01
}
```

Montajul se alege din variabila de mediu **MONTAJ**, iar rezultatele intră în raport, ca în [Sesiunea 29](/ro/sessions/embedded-hil/session-29):

```text
# 1. martorul: fir direct GPIO7 -> GPIO8, fara convertor
$env:MONTAJ = "martor"
pytest -v -s --junitxml=raport_martor.xml
# 2. bucla prin convertor
$env:MONTAJ = "convertor"
pytest -v -s --junitxml=raport_convertor.xml
# 3. fara placa: testezi testele
pytest -v -s --simulat
```

::: info 🧠 Aceeași suită, două montaje

Martorul nu are un set separat de teste: e aceeași suită, cu o așteptare mai strictă (nicio pierdere la nicio frecvență). Dacă martorul pierde fronturi la 4 MHz, problema e generatorul, numărătorul sau firul, nu convertorul. Abia după ce martorul e curat, rezultatul buclei spune ceva despre convertor. E proba martor din [Sesiunea 31](/ro/sessions/embedded-hil/session-31), devenită automată.

:::

### 4.3 Fixture-urile și placa simulată

conftest.py (copiabil) refolosește legătura cu placa din [Sesiunea 28](/ro/sessions/embedded-hil/session-28) și adaugă o buclă simulată, cu modelul din secțiunea 3 și două defecte injectabile:

```python
import json, os, pathlib, time
import pytest

# MONTAJ=martor (GPIO7 -> GPIO8 direct) sau MONTAJ=convertor (bucla prin doua canale)
MONTAJ = os.environ.get("MONTAJ", "convertor")
BANC = json.loads((pathlib.Path(__file__).parent / "banc_bucla.json").read_text(encoding="utf-8"))


class Placa:
    """Placa reala: o linie trimisa, o linie primita, cu termen limita (4.5)."""

    def __init__(self, port, baud=115200):
        import serial
        self.s = serial.Serial()
        self.s.port, self.s.baudrate, self.s.timeout = port, baud, 0.05
        self.s.dtr = self.s.rts = False
        self.s.open()

    def reset(self):
        self.s.reset_input_buffer()
        self.s.rts = True
        time.sleep(0.1)
        self.s.rts = False
        t_fin = time.monotonic() + 5
        while time.monotonic() < t_fin:
            l = self.citeste(t_fin - time.monotonic())
            if l.startswith("READY"):
                return l
        raise TimeoutError("nicio linie READY")

    def citeste(self, timeout_s=3.0):
        t_fin, buf = time.monotonic() + timeout_s, b""
        while time.monotonic() < t_fin:
            buf += self.s.read(1)
            if buf.endswith(b"\n"):
                return buf.decode(errors="replace").strip()
        raise TimeoutError(f"raspuns incomplet: {buf!r}")

    def cere(self, comanda, timeout_s=3.0):        # LOOP dureaza pana la ~1 s
        self.s.reset_input_buffer()
        self.s.write((comanda + "\n").encode())
        return self.citeste(timeout_s)

    def inchide(self):
        self.s.close()


class FakeBucla:
    """Bucla simulata: modelul din 5.3 (prag la f_limita) plus defecte injectabile."""

    def __init__(self, f_limita=2.6e6, defect=None):
        self.f_limita, self.defect = f_limita, defect

    def reset(self):
        return "READY,bucla-1.0"

    def cere(self, comanda, timeout_s=3.0):
        if comanda == "PING":
            return "PONG"
        if comanda == "VER?":
            return "VER,bucla-1.0"
        if comanda.startswith("LOOP "):
            f = int(comanda[5:])
            poarta_us = min(max(20000 * 1_000_000 // f, 10_000), 1_000_000)
            trimise = f * poarta_us // 1_000_000
            if self.defect == "fara_hv":                 # partea de 5 V nealimentata
                primite = 0
            elif MONTAJ == "martor" or f < self.f_limita:
                primite = trimise + (1 if f > 1e6 else 0)  # +-1 front la marginea portii
            else:
                primite = 0
            return f"LOOP,{f},{f},{trimise},{primite},{poarta_us}"
        return "ERR,cmd"

    def inchide(self):
        pass


def pytest_addoption(parser):
    parser.addoption("--simulat", action="store_true", help="ruleaza pe FakeBucla, fara hardware")


@pytest.fixture(scope="session")
def placa(request):
    p = FakeBucla() if request.config.getoption("--simulat") else Placa(BANC["port"])
    p.ready = p.reset()
    yield p
    p.inchide()


@pytest.fixture(scope="session", autouse=True)
def metadate(record_testsuite_property, placa):
    record_testsuite_property("placa", BANC["placa"])
    record_testsuite_property("montaj", MONTAJ)
    record_testsuite_property("ready", placa.ready)
    record_testsuite_property("rp_extra_hv", str(BANC["rp_extra_hv_ohm"]))
```

### 4.4 Testele

Copiabil, teste/test_bucla.py:

```python
"""Bucla ESP32 -> convertor -> ESP32: numaram fronturile trimise si primite."""
import pytest
from conftest import BANC, MONTAJ


def masoara(placa, f):
    _, f_obt, trimise, primite, poarta_us = placa.cere(f"LOOP {f}").split(",")[1:]
    return int(f_obt), int(trimise), int(primite), int(poarta_us)


def fara_pierderi(trimise, primite):
    """Toleranta: +-2 fronturi la marginea portii, plus o fractie din cele trimise."""
    return abs(primite - trimise) <= 2 + BANC["toleranta_fronturi"] * trimise


def test_ping(placa):
    assert placa.cere("PING") == "PONG"


@pytest.mark.parametrize("f", BANC["frecvente_hz"])
def test_generatorul_da_frecventa_ceruta(placa, f):
    f_obt, _, _, _ = masoara(placa, f)
    assert abs(f_obt - f) <= BANC["toleranta_frecventa"] * f, f"cerut {f} Hz, obtinut {f_obt} Hz"


@pytest.mark.parametrize("f", [x for x in BANC["frecvente_hz"] if x <= BANC["f_garantat_hz"]])
def test_fara_pierderi_pana_la_frecventa_garantata(placa, f):
    _, trimise, primite, _ = masoara(placa, f)
    assert fara_pierderi(trimise, primite), f"{f} Hz: trimise {trimise}, primite {primite}"


def test_caracterizare(placa, record_property):
    """Nu verifica un numar fix: masoara limita si o pune in raport."""
    rezultate = []
    for f in BANC["frecvente_hz"]:
        _, trimise, primite, _ = masoara(placa, f)
        rezultate.append((f, trimise, primite, fara_pierderi(trimise, primite)))
        print(f"{f / 1e3:>8.0f} kHz: trimise {trimise:>6}, primite {primite:>6}, "
              f"{'OK' if rezultate[-1][3] else 'PIERDERI'}")
    ok = [f for f, _, _, bun in rezultate if bun]
    limita = max(ok) if ok else 0
    record_property("f_max_fara_pierderi_hz", limita)
    if MONTAJ == "martor":
        assert len(ok) == len(rezultate), "martorul (fir direct) nu are voie sa piarda fronturi"
    else:
        assert limita >= BANC["f_garantat_hz"]
        # dupa primul esec nu ar trebui sa reapara succese: altfel masurarea e instabila
        primul_esec = next((i for i, r in enumerate(rezultate) if not r[3]), len(rezultate))
        assert all(not r[3] for r in rezultate[primul_esec:]), "rezultat nemonoton: repeta masurarea"
```

| Rulare (verificată în acest material) | Rezultat | Concluzia |
|---|---|---|
| bucla simulată corectă (limită 2,6 MHz) | 13 / 13; f_max fără pierderi = 2 MHz în raport | suita e coerentă cu modelul |
| martor simulat | 13 / 13; f_max = 4 MHz | așteptarea strictă a martorului e îndeplinită |
| defect injectat: capacitate mare (limită 300 kHz) | 10 / 13: pică cerința la 500 kHz și 1 MHz și caracterizarea | cerința prinde un convertor prea lent |
| defect injectat: partea de 5 V nealimentată | 8 / 13: pică toate verificările de fronturi | testul nu „trece” pe un montaj mort |

::: details 🔬 Pentru curioși: de ce verificarea monotoniei

Dacă un canal pierde fronturi la 2 MHz, dar nu la 3 MHz, fizica din modelul tău nu explică rezultatul: fie măsurătoarea e instabilă (zgomot lângă limită), fie poarta sau numărătorul greșesc. Testul de caracterizare cere ca, după primul eșec, să nu mai apară succese. E o **proprietate** a sistemului, nu o valoare: un tip de aserțiune care prinde defectele instrumentului, nu doar ale obiectului testat.

:::

## Capitolul 5: Pe banc {#capitolul-5}

> **🔧 Pe banc: sesiunea completă**
>
> | Pas | Ce faci | Predicție | Ce notezi |
> |---|---|---|---|
> | 1 | verificarea statică din [Sesiunea 30](/ro/sessions/embedded-hil/session-30) pe cele două canale folosite | tabelul din [Sesiunea 30](/ro/sessions/embedded-hil/session-30) complet | canalele alese |
> | 2 | compilezi bucla_convertor; monitorul: READY; comenzile PING, LOOP 5000 | LOOP,5000,5000,5000,5000,… | răspunsul; închizi monitorul |
> | 3 | martorul (fir GPIO7 → GPIO8), suita cu MONTAJ=martor | toate trec | f obținute; f_max = 4 MHz |
> | 4 | bucla prin convertor, suita cu MONTAJ=convertor | cerința trece; f_max ≈ 2 MHz | tabelul trimise / primite; f_max |
> | 5 | același montaj, rulat de 3 ori | f_max identic sau o treaptă diferență | cele trei f_max: repetabilitatea |
> | 6 | USB jos; 4,7 kΩ de la HV1 la 5V; suita | f_max crește (spre 3 MHz) | f_max nou |
> | 7 | USB jos; scoți firul HV → 5V (partea de 5 V nealimentată); suita | pică cerința: niciun front, sau rezultat aberant | ce se întâmplă de fapt; refaci montajul |
> | 8 | raportul sesiunii ([Sesiunea 29](/ro/sessions/embedded-hil/session-29)): martor, convertor, variantă, comparat cu modelul din [Sesiunea 31](/ro/sessions/embedded-hil/session-31) și cu cerințele bancului HIL | — | concluzia: ce semnale pot trece prin acest convertor |

::: danger ⚠️ Capcană

La pasul 7, cu HV nealimentat, poarta tranzistorilor rămâne la 3,3 V, iar pull-up-urile de pe partea de 5 V nu mai au de unde trage. Rezultatul exact depinde de modul tău ([Sesiunea 30](/ro/sessions/embedded-hil/session-30), izolarea); scopul pasului e să vezi că suita **pică**, oricare ar fi rezultatul. Nu alimenta niciodată HV dintr-o sursă separată pornită înaintea plăcii (ordinea alimentărilor, [Sesiunea 30](/ro/sessions/embedded-hil/session-30)).

:::

## Capitolul 6: Unghiul QA {#capitolul-6}

#### 🕵️ Ochiul de Tester

- **Bucla e testul end-to-end al unui adaptor.** Semnalul face drumul complet, iar rezultatul se compară cu ce s-a trimis: e testul de tip round-trip (serializezi și deserializezi, trimiți și primești) din testarea API-urilor. Prinde orice defect de pe drum, fără să spună unde e; pentru asta ai testele statice din [Sesiunea 30](/ro/sessions/embedded-hil/session-30).
- **Cerință și caracterizare sunt teste diferite.** Un test cu prag fix răspunde „e suficient?”, unul de caracterizare răspunde „cât e?” și pune numărul în raport. Testele de performanță au aceeași dublă natură: un SLA verificat și o curbă de capacitate măsurată.
- **Instrumentul de test are și el limite de tip.** Contorul de 16 biți ar fi transformat un test corect într-unul care confirmă fals ce așteptai. În automatizare: contoare int care dau overflow, timestamp-uri trunchiate, timeout-uri în secunde pentru durate de milisecunde.
- **Martorul rulează aceeași suită.** Nu scrii teste separate pentru proba martor; schimbi montajul și așteptarea. Așa garantezi că diferența dintre rezultate vine din obiectul testat, nu dintr-o diferență între două seturi de teste.
- **Proprietățile prind defectele instrumentului.** Monotonia rezultatelor nu ține de o valoare de referință: e o proprietate pe care orice rezultat fizic corect o are. E testarea bazată pe proprietăți aplicată unei măsurători.
- **Testele testelor, din nou.** Defectele injectate în bucla simulată (prea lentă, nealimentată) dovedesc că suita pică atunci când trebuie. Fără ele, o suită verde pe placă nu ar dovedi nimic.

## Capitolul 7: Recapitulare și verificare 🎯 {#capitolul-7}

### 7.1 Recapitulare

| Concept | Analogia | Regula | Unde |
|---|---|---|---|
| Bucla | scrisoarea cu confirmare | trimise vs primite, pe același cip, două periferice | [Capitolul 1](#capitolul-1) |
| Poarta de măsură | numărătoarea la barieră | trimise = f_obținută · Δt măsurat | [Capitolul 2](#capitolul-2) |
| Contorul de 16 biți | kilometrajul cu cinci cifre | accum_count + punct de observare la limită | [Capitolul 2](#capitolul-2) |
| Modelul buclei | — | două etape de urcare; f_limită ≈ 1 / (2 · t_urcare) ≈ 2,5 MHz (ilustrativ) | [Capitolul 3](#capitolul-3) |
| Cerință vs caracterizare | examenul auto vs testul pe pistă | prag fix vs număr scris în raport | [Capitolul 4](#capitolul-4) |
| Martorul | — | aceeași suită, MONTAJ=martor, așteptare strictă | [Capitolul 4](#capitolul-4) |
| Monotonia | — | după primul eșec, niciun succes | [Capitolul 1](#capitolul-1) |

### 7.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. De ce bucla prin convertor nu e un oracol auto-raportat, deși folosește tot placa? [→ răspuns](#raspuns-1)

2\. De ce numărul de fronturi trimise se calculează din durata măsurată a porții și nu din durata cerută? [→ răspuns](#raspuns-2)

3\. Ce s-ar fi întâmplat la 4 MHz cu prima versiune a firmware-ului? [→ răspuns](#raspuns-3)

4\. De ce defectul de depășire a contorului era greu de observat? [→ răspuns](#raspuns-4)

5\. Cu o urcare de 250 ns până la prag, ce frecvență limită prezice modelul? [→ răspuns](#raspuns-5)

6\. Ce diferență e între test_fara_pierderi_pana_la_frecventa_garantata și test_caracterizare? [→ răspuns](#raspuns-6)

7\. De ce martorul rulează aceeași suită, nu una separată? [→ răspuns](#raspuns-7)

8\. Martorul pierde fronturi la 4 MHz. Ce concluzionezi despre convertor? [→ răspuns](#raspuns-8)

9\. Caracterizarea dă: fără pierderi la 2 MHz, pierderi la 1 MHz. Ce face testul și de ce? [→ răspuns](#raspuns-9)

10\. De ce un pull-up suplimentar de 4,7 kΩ pe partea de 5 V mărește frecvența limită? [→ răspuns](#raspuns-10)

### 7.3 Ce urmează

Cu această sesiune se încheie Modulul 5. Tabelul de mai jos strânge tot modulul pe o pagină:

| Capitol | Ideea esențială | De ținut minte la banc |
|---|---|---|
| **[Sesiunea 30](/ro/sessions/embedded-hil/session-30)** Problema și canalul | un „1” e o tensiune; un MOSFET și doi rezistori fac conversia în ambele sensuri | CMOS 5 V cere 3,5 V; 5 V pe pinul ESP32 e interzis; cele trei stări (AN10441); bidirecțional ≠ simultan |
| **[Sesiunea 31](/ro/sessions/embedded-hil/session-31)** Dinamica și alternativele | urcarea e pasivă: τ = (Rp ∥ Rp) · ΣC | f_max din model și măsurat prin medie; pull-up-ul nu e sursă; rezistor serie împotriva conflictului; MOSFET, TXS0108E, 74HCT, divizor |
| **[Sesiunea 32](/ro/sessions/embedded-hil/session-32)** Practic | bucla trimise / primite, cu martor | contorul de 16 biți; cerință vs caracterizare; aceeași suită pe martor și pe convertor |

Convertorul de nivel transmite semnale; nu poate comanda sarcini. **Modulul 6 — Modulele MOSFET** pornește exact de aici: cum comandă un pin de 3,3 V un LED de putere, un releu sau un motor alimentate separat, cu modulele MOSFET din inventar. Vei reîntâlni poarta, pragul și dioda internă din [Sesiunea 30](/ro/sessions/embedded-hil/session-30), de data asta la curenți de sute de miliamperi, cu căldură, cu sarcini inductive și cu întrebarea care devine centrală pentru bancul HIL: cum verifici automat că o sarcină chiar a pornit.

Urmează Modulul 6, modulele MOSFET (Sesiunea 33, în curând); [programa](/ro/sessions/embedded-hil/syllabus) arată ce vine.

## Capitolul Bonus: Numărătorul care se întoarce la zero 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Defectul găsit la review în această sesiune e un numărător pe 16 biți care revine la zero: un test poate trece cu un rezultat complet greșit. E una dintre cele mai vechi capcane din sistemele încorporate, pentru că nu apare în primele minute sau zile, ci exact când numărul ajunge la capăt. Ambele incidente sunt despre un contor ajuns la limita lui, iar în ambele limita se putea calcula cu ani înainte.
:::

### B.1 Deep Impact: timpul care nu mai încăpea în 32 de biți (august 2013)

Deep Impact a trimis un proiectil în cometa Tempel 1 pe 4 iulie 2005, după care a zburat ani în șir în misiuni extinse: misiunea planificată se încheiase la șase luni după lansare, iar nava a lucrat peste opt ani. Ultima comunicare a fost pe 8 august 2013; în septembrie, NASA a declarat misiunea încheiată.

Analiza JPL, publicată de NASA ca lecție învățată, a găsit o problemă probabilă în funcția care marca timpul evenimentelor de protecție la defecte. Funcția lua timpul navei în secunde, ca număr cu virgulă pe 64 de biți, îl înmulțea cu 10 și îl punea într-un **întreg fără semn pe 32 de biți**. Cel mai mare astfel de număr e 2^32 − 1 ≈ 4,29 miliarde, deci calculul nu mai încăpea după 429 496 729,6 secunde (≈ 13,6 ani) de la originea ceasului navei, prag atins în ziua 223 a anului 2013. De acolo, conversia producea o eroare care reseta procesorul, iar nava putea pierde controlul orientării.

Calculul se putea face pe hârtie oricând: 2^32 / 10 secunde. Pe durata pentru care fusese proiectată misiunea, pragul era însă departe, așa că nimeni nu ajunsese să testeze ce se întâmplă dincolo de el.

**Legătura cu sesiunea:** defectul găsit la review (Capitolul 2, secțiunea 2.1). Contorul PCNT are 16 biți și revine la zero la limita configurată; programul din sesiune păstrează totalul peste depășire cu acumulatorul driverului și un punct de observare la limită, iar testele duc numărătoarea peste limită.

**Lecția pentru tester:** Pentru orice contor, calculează când se umple: la ce frecvență, după cât timp, de la ce origine. Apoi scrie un test care îl duce **dincolo** de limită (frecvență mare, poartă lungă sau timp simulat), nu doar unul care rămâne comod sub ea.

*Surse:* [NASA Lessons Learned (LLIS), lecția 10701, despre pierderea navei Deep Impact (2016)](https://llis.nasa.gov/lesson/10701); [NASA, „NASA's Deep Space Comet Hunter Mission Comes to an End” (20 septembrie 2013)](https://www.nasa.gov/news-release/nasas-deep-space-comet-hunter-mission-comes-to-an-end/)

### B.2 Rețeaua NYCWiN și contorul de săptămâni GPS (6 aprilie 2019)

Mesajul de navigație GPS transmite numărul săptămânii într-un câmp de **10 biți**, cu valori de la 0 la 1023. După 1024 de săptămâni (~19,6 ani) contorul revine la zero: prima dată în august 1999, a doua oară pe 6 aprilie 2019. Departamentul pentru Securitate Internă al SUA a publicat în aprilie 2018 un avertisment: testele arătaseră că nu toate receptoarele tratează corect trecerea, iar unele numără săptămânile de la o dată proprie (de exemplu, data firmware-ului), deci au „revenirea” lor la altă dată.

Pe 6 aprilie 2019, rețeaua wireless a orașului New York (NYCWiN), folosită de circa 10 instituții, inclusiv pentru siguranța publică, a căzut în întregime și a fost refăcută complet abia pe 17 aprilie. Evaluarea făcută pentru primărie a găsit că **receptoarele GPS din nodurile rețelei rulau un firmware vechi**, fără remedierea pentru revenirea contorului, deși versiunea corectată era disponibilă comercial înainte de eveniment. Actualizarea cerea o vizită la fiecare nod, iar opțiunea nu fusese adusă la cunoștința orașului.

**Legătura cu sesiunea:** numărătorul care revine la zero (Capitolul 2, secțiunea 2.1) și separarea cerinței de caracterizare (Capitolul 4). Data revenirii era cunoscută cu douăzeci de ani înainte: o problemă de contor nu e o surpriză, e un calcul pe care cineva trebuie să-l facă și un test pe care cineva trebuie să-l ruleze.

**Lecția pentru tester:** Pune în planul de test valoarea sau data la care un contor se umple și verifică sistemul exact în jurul ei: înainte, la trecere și după. Iar firmware-ul fiecărui dispozitiv din montaj face parte din configurația testată: versiunea lui se înregistrează în raport, ca răspunsul la VER? din această sesiune.

*Surse:* [DHS NCCIC, „Memorandum for U.S. Owners and Operators Using GPS to Obtain UTC Time: Upcoming GPS Week Number Rollover Event” (aprilie 2018)](https://www.cisa.gov/sites/default/files/documents/Memorandum_on_GPS_2019.pdf); [City of New York (evaluare Gartner), „NYCWiN Incident Assessment” (30 aprilie 2019)](https://www1.nyc.gov/assets/home/downloads/pdf/office-of-the-mayor/nycwin-incident-assessment.pdf)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*De ce bucla prin convertor nu e un oracol auto-raportat, deși folosește tot placa?*

Numărătorul primește fronturi reale, care trebuie să treacă fizic prin convertor. Generatorul și numărătorul sunt periferice diferite, iar între ele stă obiectul testat.

### A.2 Întrebarea 2 {#raspuns-2}

*De ce numărul de fronturi trimise se calculează din durata măsurată a porții și nu din durata cerută?*

vTaskDelay poate greși cu un tick (10 ms); la o poartă de 10 ms eroarea ar fi de până la 100 %. Ceasul de microsecunde dă durata reală.

### A.3 Întrebarea 3 {#raspuns-3}

*Ce s-ar fi întâmplat la 4 MHz cu prima versiune a firmware-ului?*

Cu o poartă de 10 ms, 40 000 de fronturi depășesc limita de 30 000: contorul revine la zero și raportează mult mai puțin decât a primit. Testul ar fi arătat pierderi false.

### A.4 Întrebarea 4 {#raspuns-4}

*De ce defectul de depășire a contorului era greu de observat?*

Producea pierderi exact la frecvențele unde modelul le prezicea, deci rezultatul părea plauzibil și nu ar fi fost pus la îndoială.

### A.5 Întrebarea 5 {#raspuns-5}

*Cu o urcare de 250 ns până la prag, ce frecvență limită prezice modelul?*

f ≈ 1 / (2 × 250 ns) = **2 MHz**.

### A.6 Întrebarea 6 {#raspuns-6}

*Ce diferență e între test_fara_pierderi_pana_la_frecventa_garantata și test_caracterizare?*

Primul verifică o cerință cu prag fix (nicio pierdere până la 1 MHz). Al doilea măsoară cea mai mare frecvență fără pierderi, o scrie în raport și verifică proprietăți (peste cerință, monotonie).

### A.7 Întrebarea 7 {#raspuns-7}

*De ce martorul rulează aceeași suită, nu una separată?*

Ca diferența dintre rezultate să vină doar din montaj (convertorul), nu din diferențe între seturi de teste.

### A.8 Întrebarea 8 {#raspuns-8}

*Martorul pierde fronturi la 4 MHz. Ce concluzionezi despre convertor?*

Nimic, deocamdată: problema e în generator, numărător sau fire. Rezultatul buclei la 4 MHz nu poate fi atribuit convertorului.

### A.9 Întrebarea 9 {#raspuns-9}

*Caracterizarea dă: fără pierderi la 2 MHz, pierderi la 1 MHz. Ce face testul și de ce?*

Pică la verificarea monotoniei: un convertor mai lent nu poate funcționa la 2 MHz și nu la 1 MHz. Măsurătoarea e instabilă sau instrumentul greșește.

### A.10 Întrebarea 10 {#raspuns-10}

*De ce un pull-up suplimentar de 4,7 kΩ pe partea de 5 V mărește frecvența limită?*

Rezistența echivalentă a pull-up-urilor scade, deci τ = R · C scade și urcarea până la prag e mai rapidă.

---

- ⬅️ [Sesiunea 31: Dinamica și limitele convertorului; comparația cu alte tipuri](/ro/sessions/embedded-hil/session-31)
- ➡️ **Urmează:** Modulul 6, modulele MOSFET (în curând). [Programa cursului](/ro/sessions/embedded-hil/syllabus)
