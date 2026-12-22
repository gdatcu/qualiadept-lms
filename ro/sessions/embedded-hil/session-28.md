---
title: "Sesiunea 28: Comunicarea serială și primul test automat: pytest + pyserial"
description: "proiectezi un protocol cerere–răspuns simplu, pe linii de text; explici încadrarea unui flux de octeți și de ce ai nevoie de un termen limită (timeout);"
---

# Sesiunea 28: Comunicarea serială și primul test automat: pytest + pyserial

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-28.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-28-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_4_ESP32S3.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 4 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- proiectezi un **protocol cerere–răspuns** simplu, pe linii de text;
- explici **încadrarea** unui flux de octeți și de ce ai nevoie de un **termen limită** (timeout);
- folosești linia **READY** și resetul din test ca să pornești dintr-o stare cunoscută;
- citești firmware-ul de comenzi și răspunsurile lui de eroare;
- scrii o suită **pytest** cu fixture-uri (session/function) și teste parametrizate;
- verifici testele pe o **placă simulată**, cu defecte introduse intenționat;
- înțelegi limita unui oracol **auto-raportat** (placa spune singură că a făcut ceva).
:::

::: tip 💾 Codul sesiunii
Proiectele din această sesiune (`banc_cmd`) sunt în depozitul de cod al cursului: [folderul pe GitHub](https://github.com/gdatcu/embedded-hil-lab/tree/main/modul-4-esp32-s3/sesiunea-28) sau [arhiva ZIP](https://github.com/gdatcu/embedded-hil-lab/raw/main/arhive/embedded-hil-sesiunea-28.zip). Tot codul cursului: [github.com/gdatcu/embedded-hil-lab](https://github.com/gdatcu/embedded-hil-lab).
:::

În capitolele [Sesiunea 25](/ro/sessions/embedded-hil/session-25)–[Sesiunea 27](/ro/sessions/embedded-hil/session-27), placa a vorbit singură: scria linii pe consolă, iar un script le asculta. Testele erau de fapt „ascultă și verifică”. Aici placa devine un **dispozitiv care primește comenzi**: laptopul îi trimite „LED 1”, „ADC?” sau „BTN?”, iar ea răspunde cu o linie. Peste acest protocol construiești primul set de teste automate cu **pytest** și **pyserial**, cu fixture-uri pentru port și pentru resetul plăcii, cu teste parametrizate, cu toleranțe justificate și cu o placă simulată care îți permite să testezi testele fără hardware. E punctul în care bancul de laborator începe să semene cu un proiect de automatizare obișnuit.

> **📋 Sursa datelor**
>
> **Confirmat (documentația ESP-IDF v6.1, UART):** ESP32-S3 are **3 controlere UART**; driverul se instalează cu **uart_driver_install()**, octeții se citesc cu **uart_read_bytes()** (cu termen limită în tick-uri) și se scriu cu **uart_write_bytes()**, care îi pune într-un tampon trimis în fundal; **uart_wait_tx_done()** așteaptă golirea transmisiei. Restul funcțiilor vin din [Sesiunea 26](/ro/sessions/embedded-hil/session-26) (GPIO) și [Sesiunea 27](/ro/sessions/embedded-hil/session-27) (ADC). **De verificat la tine:** numele componentei UART în main/CMakeLists.txt (**esp_driver_uart** în versiunile recente; în versiuni mai vechi, **driver**); faptul că, după instalarea driverului pe UART0, mesajele de log ale ESP-IDF și răspunsurile tale ajung pe același fir (dacă se amestecă, setezi nivelul de log la „Warning” în menuconfig sau muți consola, secțiunea [Sesiunea 26](/ro/sessions/embedded-hil/session-26)); valorile numerice ale motivului resetului (esp_reset_reason(): le compari cu enumerarea esp_reset_reason_t din documentație); comportamentul liniilor RTS/DTR pe driverul convertorului tău (resetul din test). **Verificat în acest material:** suita de teste rulată pe placa simulată (FakePlaca): 11 din 11 teste trec, iar cu două defecte injectate pică exact testele așteptate. **Nevalidat:** testele nu au rulat pe placa reală (programul C se compilează fără erori cu ESP-IDF v6.1.1, verificat automat pe GitHub Actions); latența și histograma ei sunt ilustrative.

**🆕 Concepte noi:** protocolul cerere–răspuns · comanda și răspunsul ca text pe o linie · fluxul de octeți vs mesajul · încadrarea cu „\n” · tamponul de recepție și depășirea lui · contractul protocolului (gramatica comenzilor și răspunsurilor) · răspunsul de eroare ca parte din contract · termenul limită (timeout) · linia de pornire READY și motivul resetului · resetul comandat din test prin RTS · fixture-ul pytest și durata lui de viață (session, function) · setup și teardown cu yield · starea curată înaintea fiecărui test · teste parametrizate · configurația bancului într-un fișier · placa simulată (fake) · testele cu om în buclă și marcajele · latența ca distribuție și percentila p95 · injectarea de defecte în fake (mutații) · defectul găsit la review: două răspunsuri la o cerere

> 💡 Știai că? Această sesiune este **Capitolul 4.5** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

---

**📘 Partea A — Protocolul**

## Capitolul 1: Cerere și răspuns {#capitolul-1}

![Fig. 1 — Protocolul cerere–răspuns: fiecare linie trimisă primește exact o linie înapoi, iar fiecare cerere are un termen limită](/images/sessions/embedded-hil/m4/fig162_secventa.png)
<span class="image-caption">**Fig. 1** — Protocolul cerere–răspuns: fiecare linie trimisă primește exact o linie înapoi, iar fiecare cerere are un termen limită</span>

Un **protocol** e un set de reguli despre cine vorbește, când și cum arată ce spune. Al nostru e cel mai simplu posibil: laptopul trimite o **cerere** (o linie de text terminată cu „\n”), placa răspunde cu **exact o linie**. Niciodată două, niciodată zero.

::: tip 💡 Analogia QualiAdept: comanda la ghișeu

La un ghișeu de cafea spui o comandă, iar casiera îți răspunde o singură dată: „Un espresso, 8 lei” sau „Nu avem lapte de ovăz”. Nu îți răspunde de două ori și nu tace. Dacă tace un minut, nu mai aștepți: pleci și spui că ghișeul nu funcționează. Protocolul nostru e acest ghișeu: o comandă, un răspuns, un termen limită.

:::

| Cerere | Răspuns | Ce înseamnă |
|---|---|---|
| PING | PONG | placa trăiește și înțelege protocolul |
| VER? | VER,banc-1.0 | versiunea firmware-ului |
| LED 0 / LED 1 | OK,LED,0 / OK,LED,1 | stinge / aprinde LED-ul de pe GPIO5 |
| LED? | LED,0 sau LED,1 | ce stare crede placa că are LED-ul |
| BTN? | BTN,stare,apăsări | starea filtrată a butonului ([Sesiunea 26](/ro/sessions/embedded-hil/session-26)) și câte apăsări a numărat |
| ADC? | ADC,cod_mediu,σ,mV_pin,mV_intrare | o măsurare mediată pe TP4 ([Sesiunea 27](/ro/sessions/embedded-hil/session-27)) |
| RESET | OK,RESET, apoi READY,… | repornire din program |
| orice altceva | ERR,cmd | comandă necunoscută |
| LED cu alt argument | ERR,arg | comandă cunoscută, argument greșit |
| linie de 64 de caractere sau mai lungă | ERR,linie_lunga | tamponul plăcii s-a umplut |

::: info 🧠 Tabelul e contractul

Tabelul de mai sus e **contractul** dintre firmware și teste, ca specificația unui API REST: verbul, resursa, forma răspunsului, codurile de eroare. Testele verifică respectarea contractului, nu detaliile de implementare. Dacă firmware-ul se rescrie complet, dar contractul rămâne, testele rămân valabile. Iar erorile (ERR,…) sunt parte din contract la fel ca răspunsurile bune, exact ca un 400 sau un 404.

:::

## Capitolul 2: Fluxul de octeți și încadrarea {#capitolul-2}

![Fig. 2 — Sus: octeții sosesc în bucăți arbitrare. Jos: logica de încadrare care transformă fluxul în linii](/images/sessions/embedded-hil/m4/fig163_incadrare.png)
<span class="image-caption">**Fig. 2** — Sus: octeții sosesc în bucăți arbitrare. Jos: logica de încadrare care transformă fluxul în linii</span>

UART-ul nu transportă „mesaje”, ci un **flux de octeți**, unul după altul ([Sesiunea 25](/ro/sessions/embedded-hil/session-25)). Când laptopul trimite „LED 1\n”, placa poate primi „LE” la o citire și „D 1\n” la următoarea. Programul trebuie deci să **adune** octeții într-un tampon până vede caracterul de sfârșit de linie, „\n”. Abia atunci are o comandă întreagă. Operația se numește **încadrare** (framing).

::: tip 💡 Analogia QualiAdept: dictarea la telefon

Când cineva îți dictează un număr de telefon, nu-l formezi la prima cifră auzită. Scrii cifrele pe hârtie, una câte una, și formezi numai după ce ți-a spus „gata”. „\n” e acel „gata”. Pauzele din mijlocul dictării (bucățile în care sosesc octeții) nu contează.

:::

Reguli de încadrare în firmware:

- **„\n”** încheie linia și declanșează execuția; tamponul se golește;
- **„\r”** se ignoră: unele terminale trimit „\r\n” (sfârșitul de linie Windows), altele doar „\n”;
- o **linie goală** (doar „\n”) nu produce niciun răspuns;
- dacă tamponul (64 de octeți) se umple, programul **aruncă restul liniei** până la „\n” și abia atunci răspunde ERR,linie_lunga.

::: danger ⚠️ Defectul găsit la review: două răspunsuri la o singură cerere

Prima versiune a firmware-ului din acest capitol răspundea cu ERR,linie_lunga **imediat** ce tamponul se umplea, golea tamponul și continua să adune. Restul liniei lungi devenea o „comandă” nouă, iar la „\n” placa mai trimitea și ERR,cmd. O singură cerere producea **două** răspunsuri, iar al doilea ar fi fost citit ca răspuns la cererea următoare. Testele ar fi picat intermitent, după cum cade momentul în care laptopul golește tamponul de recepție. Defectul a fost găsit citind codul împotriva regulii de contract „exact o linie înapoi”. Varianta corectă marchează linia ca prea lungă și răspunde o singură dată, la „\n”.

:::

::: tip 💡 Analogia QualiAdept: ospătarul care răspunde de două ori

Comanzi o supă, ospătarul spune „nu mai avem”, apoi, după un minut, mai spune o dată „nu mai avem”. Între timp tu ai comandat friptura și crezi că al doilea „nu mai avem” se referă la ea. Un răspuns în plus nu e inofensiv: strică asocierea dintre toate cererile și răspunsurile care urmează.

:::

## Capitolul 3: Termenul limită {#capitolul-3}

Fiecare cerere are un **termen limită** (timeout), aici 1 s. Dacă placa nu răspunde, testul nu așteaptă la nesfârșit: pică cu un mesaj care spune ce a așteptat și ce a primit („niciun răspuns complet în 1,0 s, primit: b'LED,'”). Fără termen limită, un singur fir căzut blochează toată suita.

::: tip 💡 Analogia QualiAdept: apelul care sună în gol

Când suni pe cineva și sună în gol, nu stai cu telefonul la ureche o oră. După câteva zeci de secunde închizi și notezi „nu răspunde”. Termenul limită e decizia, luată dinainte, de câte secunde aștepți.

:::

| Ce ajunge la tine | Cauza probabilă |
|---|---|
| nimic | port greșit, placa blocată sau în modul de descărcare, cablu care doar încarcă ([Sesiunea 24](/ro/sessions/embedded-hil/session-24)) |
| caractere fără sens | viteză (baud) greșită ([Sesiunea 25](/ro/sessions/embedded-hil/session-25)) |
| o linie incompletă, fără „\n” | placa s-a resetat în timp ce răspundea (brown-out, [Sesiunea 22](/ro/sessions/embedded-hil/session-22)) sau firmware-ul s-a blocat |
| un răspuns la altă întrebare | un răspuns vechi rămas în tampon: de aceea fiecare cerere golește întâi tamponul de recepție |
| mesaje de log amestecate cu răspunsurile | log-ul ESP-IDF scrie pe același UART; nivel de log mai mic sau filtrare după prefix |

## Capitolul 4: Linia READY și resetul din test {#capitolul-4}

La pornire, placa scrie o singură linie: **READY,versiune,motivul_resetului,calibrare**. E primul semn de viață, și conține trei informații de care un test are nevoie: că programul corect rulează (versiunea), de ce a pornit (motivul resetului, [Sesiunea 25](/ro/sessions/embedded-hil/session-25)) și dacă ADC-ul are calibrarea din fabrică ([Sesiunea 27](/ro/sessions/embedded-hil/session-27)).

Testul pornește placa dintr-o stare cunoscută **resetând-o el însuși**: pune linia RTS (care, prin circuitul de auto-reset, coboară EN, [Sesiunea 24](/ro/sessions/embedded-hil/session-24)), așteaptă 100 ms, o eliberează, apoi așteaptă linia READY. DTR rămâne neatins, ca GPIO0 să fie „1” și placa să pornească programul, nu modul de descărcare.

::: tip 💡 Analogia QualiAdept: tabla ștearsă înaintea lecției

Profesorul nu începe lecția pe tabla plină de exercițiile clasei de dinainte. O șterge și scrie data. Resetul de la începutul testelor e tabla ștearsă; linia READY e data scrisă în colț: dovada că ai pornit de la curat și știi când.

:::

::: danger ⚠️ Capcană

Pe unele drivere de convertor, sensul liniilor RTS/DTR sau momentul în care se schimbă la deschiderea portului diferă. Dacă testul nu primește READY după reset, verifici întâi cu monitorul și butonul RST că placa trimite linia; apoi încerci resetul prin comanda RESET a protocolului. Varianta care funcționează pe placa ta o notezi în checklist.

:::

---

**📘 Partea B — Firmware-ul**

## Capitolul 5: Programul de comenzi {#capitolul-5}

Programul reunește ce ai construit în [Sesiunea 26](/ro/sessions/embedded-hil/session-26) și [Sesiunea 27](/ro/sessions/embedded-hil/session-27) (LED, buton cu filtru prin numărare, ADC mediat și calibrat) și adaugă driverul UART și interpretorul de comenzi. Bucla principală așteaptă cel mult 10 ms un octet: dacă vine, îl încadrează; dacă nu, trece mai departe și face o citire a butonului. Cei 10 ms de așteptare sunt și „tick-ul” filtrului din [Sesiunea 26](/ro/sessions/embedded-hil/session-26). Copiabil, în main/main.c:

```text
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include <math.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "driver/gpio.h"
#include "driver/uart.h"
#include "esp_adc/adc_oneshot.h"
#include "esp_adc/adc_cali.h"
#include "esp_adc/adc_cali_scheme.h"
#include "esp_system.h"

#define VERSIUNE   "banc-1.0"
#define LED_GPIO   GPIO_NUM_5
#define BTN_GPIO   GPIO_NUM_6
#define ADC_GPIO   4
#define UART_PORT  UART_NUM_0       // consola: portul "COM" (4.1)
#define LINIE_MAX  64
#define PRAG       3                // debouncing, ca in 4.3
#define N_CITIRI   64               // mediere, ca in 4.4
#define R1_OHM     56000.0f         // valorile MASURATE (3.2)
#define R2_OHM     47000.0f

static adc_oneshot_unit_handle_t s_adc;
static adc_channel_t s_canal;
static adc_cali_handle_t s_cali;
static int s_are_cali, s_led, s_btn_stabil = 1, s_btn_contor;
static uint32_t s_apasari;

static void raspunde(const char *text)            // fiecare raspuns = o linie
{
    uart_write_bytes(UART_PORT, text, strlen(text));
    uart_write_bytes(UART_PORT, "\n", 1);
}

static void cmd_adc(void)
{
    int64_t s = 0, sp = 0;
    for (int i = 0; i < N_CITIRI; i++) {
        int b;
        if (adc_oneshot_read(s_adc, s_canal, &b) != ESP_OK) { raspunde("ERR,adc"); return; }
        s += b; sp += (int64_t)b * b;
    }
    float m = (float)s / N_CITIRI, sg = sqrtf((float)sp / N_CITIRI - m * m);
    int mv = -1;
    if (s_are_cali) adc_cali_raw_to_voltage(s_cali, (int)lroundf(m), &mv);
    float k = R2_OHM / (R1_OHM + R2_OHM);
    char r[80];
    snprintf(r, sizeof r, "ADC,%.1f,%.1f,%d,%.0f", m, sg, mv, mv >= 0 ? mv / k : -1.0f);
    raspunde(r);
}

static void executa(char *linie)
{
    char r[64];
    if (strcmp(linie, "PING") == 0)       raspunde("PONG");
    else if (strcmp(linie, "VER?") == 0) { snprintf(r, sizeof r, "VER,%s", VERSIUNE); raspunde(r); }
    else if (strcmp(linie, "LED?") == 0) { snprintf(r, sizeof r, "LED,%d", s_led); raspunde(r); }
    else if (strncmp(linie, "LED ", 4) == 0) {
        const char *a = linie + 4;
        if ((a[0] == '0' || a[0] == '1') && a[1] == '\0') {
            s_led = a[0] - '0';
            gpio_set_level(LED_GPIO, s_led);
            snprintf(r, sizeof r, "OK,LED,%d", s_led); raspunde(r);
        } else raspunde("ERR,arg");
    }
    else if (strcmp(linie, "BTN?") == 0) { snprintf(r, sizeof r, "BTN,%d,%lu", s_btn_stabil, (unsigned long)s_apasari); raspunde(r); }
    else if (strcmp(linie, "ADC?") == 0)  cmd_adc();
    else if (strcmp(linie, "RESET") == 0) { raspunde("OK,RESET"); uart_wait_tx_done(UART_PORT, pdMS_TO_TICKS(100)); esp_restart(); }
    else raspunde("ERR,cmd");
}

static void initializeaza(void)
{
    gpio_config_t led = { .pin_bit_mask = 1ULL << LED_GPIO, .mode = GPIO_MODE_OUTPUT };
    ESP_ERROR_CHECK(gpio_config(&led));
    gpio_config_t btn = { .pin_bit_mask = 1ULL << BTN_GPIO, .mode = GPIO_MODE_INPUT,
                          .pull_up_en = GPIO_PULLUP_DISABLE, .pull_down_en = GPIO_PULLDOWN_DISABLE };
    ESP_ERROR_CHECK(gpio_config(&btn));

    adc_unit_t unit;
    ESP_ERROR_CHECK(adc_oneshot_io_to_channel(ADC_GPIO, &unit, &s_canal));
    adc_oneshot_unit_init_cfg_t u = { .unit_id = unit };
    ESP_ERROR_CHECK(adc_oneshot_new_unit(&u, &s_adc));
    adc_oneshot_chan_cfg_t c = { .atten = ADC_ATTEN_DB_12, .bitwidth = ADC_BITWIDTH_DEFAULT };
    ESP_ERROR_CHECK(adc_oneshot_config_channel(s_adc, s_canal, &c));
    adc_cali_curve_fitting_config_t k = { .unit_id = unit, .chan = s_canal,
                                          .atten = ADC_ATTEN_DB_12, .bitwidth = ADC_BITWIDTH_DEFAULT };
    s_are_cali = (adc_cali_create_scheme_curve_fitting(&k, &s_cali) == ESP_OK);

    ESP_ERROR_CHECK(uart_driver_install(UART_PORT, 1024, 0, 0, NULL, 0));
}

void app_main(void)
{
    initializeaza();
    char r[48];
    snprintf(r, sizeof r, "READY,%s,%d,%d", VERSIUNE, (int)esp_reset_reason(), s_are_cali);
    raspunde(r);                                        // primul semn de viata, cu motivul resetului

    char linie[LINIE_MAX];
    int n = 0, prea_lunga = 0;
    uint8_t c;
    while (1) {
        // asteapta un octet cel mult 10 ms; timpul acesta e si "tick-ul" pentru buton
        while (uart_read_bytes(UART_PORT, &c, 1, pdMS_TO_TICKS(10)) == 1) {
            if (c == '\r') continue;
            if (c == '\n') {                            // sfarsitul liniei: exact UN raspuns
                linie[n] = '\0';
                if (prea_lunga) raspunde("ERR,linie_lunga");
                else if (n > 0) executa(linie);
                n = 0; prea_lunga = 0;
                continue;
            }
            if (n < LINIE_MAX - 1) linie[n++] = (char)c;
            else prea_lunga = 1;                         // aruncam restul pana la '\n'
        }
        int brut = gpio_get_level(BTN_GPIO);             // debouncing (4.3)
        if (brut != s_btn_stabil) {
            if (++s_btn_contor >= PRAG) { s_btn_stabil = brut; s_btn_contor = 0; if (!brut) s_apasari++; }
        } else s_btn_contor = 0;
    }
}
```

*CMakeLists.txt (rădăcina proiectului banc_cmd):*

```text
cmake_minimum_required(VERSION 3.16)
include($ENV{IDF_PATH}/tools/cmake/project.cmake)
project(banc_cmd)
```

*main/CMakeLists.txt:*

```text
idf_component_register(SRCS "main.c"
                       INCLUDE_DIRS "."
                       REQUIRES esp_driver_gpio esp_driver_uart esp_adc)
```

| Rândul | Ce face | Analogia |
|---|---|---|
| uart_driver_install(UART_PORT, 1024, 0, 0, NULL, 0) | pornește driverul de recepție cu un tampon de 1 024 de octeți; transmisia rămâne fără tampon propriu | cutia poștală montată la ușă |
| uart_read_bytes(…, &c, 1, pdMS_TO_TICKS(10)) | ia un octet din tampon, așteptând cel mult 10 ms | te uiți în cutie, dar nu stai lângă ea toată ziua |
| executa(linie) | compară linia cu fiecare comandă din contract | ghișeul care recunoaște comenzile din meniu |
| strcmp / strncmp | compară exact textul (strncmp: doar primele 4 caractere, „LED ”) | citești comanda literă cu literă |
| raspunde(…) | scrie răspunsul și „\n” într-un singur loc din program | o singură casieră, ca toate răspunsurile să arate la fel |
| esp_reset_reason() | motivul ultimei porniri, pus în READY | cutia neagră ([Sesiunea 25](/ro/sessions/embedded-hil/session-25)) |
| prea_lunga | marchează o linie care nu încape și aruncă restul ei | notezi „comandă ilizibilă” și aștepți „gata” |

::: info 🧠 Firmware-ul e scris ca să fie testabil

Fiecare comandă are un răspuns verificabil, inclusiv citirea înapoi (LED?) și erorile. Linia READY spune versiunea și starea. Nu sunt funcții „pentru utilizator”: sunt **puncte de observare** pentru teste. În software, același principiu se numește proiectare pentru testabilitate: endpoint-uri de health, versiune expusă, erori cu cod clar.

:::

---

**📘 Partea C — Testele**

## Capitolul 6: Structura suitei {#capitolul-6}

```text
banc_cmd/
├── CMakeLists.txt, main/          firmware-ul (ESP-IDF)
└── teste/
    ├── banc.json                 configurația bancului: port, rezistori, valori măsurate
    ├── conftest.py               fixture-urile, placa reală și placa simulată
    └── test_placa.py             testele
```

Rulezi din folderul teste: **pytest -v** pe placa reală, **pytest -v --simulat** pe placa simulată, **pytest -v --manual** ca să incluzi și testele care cer un om la banc. pytest se instalează cu pip install pytest (pyserial îl ai deja).

### 6.1 Configurația bancului

Valorile care țin de bancul tău (portul COM, rezistorii măsurați, TP4 și TP2 măsurate cu UT139C, pragul de latență) stau într-un fișier separat, nu în cod. Le actualizezi din fișa montajului ([Sesiunea 23](/ro/sessions/embedded-hil/session-23)) și din checklist; codul testelor nu se schimbă.

```text
{
  "port": "COM5",
  "placa": "S3-A",
  "R1_ohm": 56000,
  "R2_ohm": 47000,
  "TP4_V": 2.298,
  "TP2_V": 5.050,
  "u_adc_pin_V": 0.050,
  "latenta_p95_ms": 50
}
```

::: tip 💡 Analogia QualiAdept: fișa pacientului

Medicul nu scrie tensiunea normală a fiecărui pacient în manualul de medicină. Manualul spune cum se interpretează valorile; fișa pacientului spune valorile lui. banc.json e fișa bancului tău; testele sunt manualul.

:::

## Capitolul 7: Fixture-urile {#capitolul-7}

![Fig. 3 — Fixture-ul „placa” trăiește toată sesiunea; „stare_curata” rulează înaintea fiecărui test](/images/sessions/embedded-hil/m4/fig164_fixtures.png)
<span class="image-caption">**Fig. 3** — Fixture-ul „placa” trăiește toată sesiunea; „stare_curata” rulează înaintea fiecărui test</span>

Un **fixture** pytest e o funcție care pregătește ceva pentru teste și, opțional, face curat după ele. Partea dinainte de **yield** e setup-ul, partea de după e teardown-ul. Durata lui de viață (**scope**) decide de câte ori rulează:

| Fixture | Scope | Ce face | De ce așa |
|---|---|---|---|
| **placa** | session (o dată pe rulare) | deschide portul, resetează placa, reține linia READY; la final închide portul | deschiderea și resetul durează secunde; nu le repeți la fiecare test |
| **stare_curata** | function (înaintea fiecărui test), autouse | stinge LED-ul și verifică răspunsul | fiecare test pornește din aceeași stare, oricare ar fi ordinea |

::: tip 💡 Analogia QualiAdept: sala de sport

Dimineața, cineva deschide sala, aprinde luminile și pornește aerul condiționat: o dată pe zi (scope=session). Între clienți, fiecare aparat se șterge și greutățile se pun la loc (scope=function). Nimeni nu închide și redeschide sala între doi clienți, dar nici nu lasă greutățile clientului anterior pe aparat.

:::

Codul fixture-urilor, al legăturii cu placa reală și al plăcii simulate (copiabil, teste/conftest.py):

```python
import json, pathlib, time
import pytest

BANC = json.loads((pathlib.Path(__file__).parent / "banc.json").read_text(encoding="utf-8"))


class Placa:
    """Legatura cu placa reala: o linie trimisa, o linie primita, cu termen limita."""

    def __init__(self, port, baud=115200, timeout_s=1.0):
        import serial                              # pyserial: doar pentru placa reala
        self.s = serial.Serial()
        self.s.port, self.s.baudrate, self.s.timeout = port, baud, 0.05
        self.s.dtr = self.s.rts = False            # nu atingem EN si GPIO0 la deschidere (4.1)
        self.timeout_s = timeout_s
        self.s.open()

    def reset(self):
        """Reset prin RTS -> EN (auto-reset, 4.1), apoi asteapta linia READY."""
        self.s.reset_input_buffer()
        self.s.rts = True
        time.sleep(0.1)
        self.s.rts = False
        return self.asteapta("READY", timeout_s=5.0)

    def citeste_linie(self, timeout_s=None):
        t_fin = time.monotonic() + (timeout_s or self.timeout_s)
        buf = b""
        while time.monotonic() < t_fin:
            buf += self.s.read(1)
            if buf.endswith(b"\n"):
                return buf.decode(errors="replace").strip()
        raise TimeoutError(f"niciun raspuns complet in {timeout_s or self.timeout_s} s (primit: {buf!r})")

    def asteapta(self, prefix, timeout_s=None):
        t_fin = time.monotonic() + (timeout_s or self.timeout_s)
        while True:
            rest = t_fin - time.monotonic()
            if rest <= 0:
                raise TimeoutError(f"nicio linie care incepe cu {prefix!r}")
            linie = self.citeste_linie(rest)
            if linie.startswith(prefix):
                return linie

    def cere(self, comanda):
        self.s.reset_input_buffer()                # nu amestecam raspunsuri vechi cu cel nou
        self.s.write((comanda + "\n").encode())
        return self.citeste_linie()

    def inchide(self):
        self.s.close()


class FakePlaca:
    """Placa simulata: acelasi protocol, fara hardware. Testeaza testele (in CI sau acasa)."""

    def __init__(self, tp4_v=2.298, defect=None):
        self.led, self.apasari, self.tp4_v, self.defect = 0, 0, tp4_v, defect

    def reset(self):
        self.led = 0
        return "READY,banc-1.0,1,1"

    def cere(self, comanda):
        if self.defect == "mut":
            raise TimeoutError("niciun raspuns complet in 1.0 s (primit: b'')")
        if len(comanda) >= 63:
            return "ERR,linie_lunga"
        if comanda == "PING":
            return "PONG"
        if comanda == "VER?":
            return "VER,banc-1.0"
        if comanda == "LED?":
            return f"LED,{self.led}"
        if comanda.startswith("LED "):
            a = comanda[4:]
            if a in ("0", "1"):
                self.led = int(a) if self.defect != "led_blocat" else 0
                return f"OK,LED,{a}"
            return "ERR,arg"
        if comanda == "BTN?":
            return f"BTN,1,{self.apasari}"
        if comanda == "ADC?":
            k = BANC["R2_ohm"] / (BANC["R1_ohm"] + BANC["R2_ohm"])
            mv = round(self.tp4_v * 1000)
            return f"ADC,2959.6,5.9,{mv},{mv / k:.0f}"
        return "ERR,cmd"

    def inchide(self):
        pass


def pytest_addoption(parser):
    parser.addoption("--simulat", action="store_true", help="ruleaza pe FakePlaca, fara hardware")
    parser.addoption("--manual", action="store_true", help="include testele care cer un om la banc")


@pytest.fixture(scope="session")
def placa(request):
    p = FakePlaca() if request.config.getoption("--simulat") else Placa(BANC["port"])
    p.ready = p.reset()                            # setup scump: o data pe sesiune
    yield p
    p.inchide()                                    # teardown


@pytest.fixture(autouse=True)
def stare_curata(placa):
    assert placa.cere("LED 0") == "OK,LED,0"       # fiecare test porneste din aceeasi stare
    yield


def pytest_collection_modifyitems(config, items):
    if config.getoption("--manual"):
        return
    sari = pytest.mark.skip(reason="cere un om la banc: ruleaza cu --manual")
    for item in items:
        if "manual" in item.keywords:
            item.add_marker(sari)
```

| Element | Ce face | De ce |
|---|---|---|
| Placa.cere() | golește tamponul de recepție, trimite linia, citește un răspuns | un răspuns vechi nu e luat drept răspuns nou |
| citeste_linie() | adună octeți până la „\n” sau până expiră termenul | aceeași încadrare ca în firmware, pe partea cealaltă |
| asteapta(prefix) | citește linii până găsește una cu prefixul dat (sau expiră) | sare peste mesajele de pornire ale ROM-ului și bootloader-ului |
| FakePlaca | răspunde la același contract, din memorie | testezi testele fără placă; injectezi defecte |
| pytest_addoption | adaugă opțiunile --simulat și --manual | aceeași suită, mai multe moduri de rulare |
| pytest_collection_modifyitems | sare testele marcate manual, dacă nu ai cerut --manual | suita automată nu se oprește așteptând un om |

## Capitolul 8: Testele {#capitolul-8}

Copiabil, teste/test_placa.py:

```python
import statistics, time
import pytest
from conftest import BANC


def u_dcv(v):                                      # UT139C pe DCV, conservator (1.6)
    return 0.007 * abs(v) + 0.003


def campuri(raspuns, prefix):
    assert raspuns.startswith(prefix + ","), f"raspuns neasteptat: {raspuns!r}"
    return raspuns.split(",")[1:]


def test_ready_dupa_reset(placa):
    versiune, motiv, cali = campuri(placa.ready, "READY")
    assert versiune == "banc-1.0"
    assert cali == "1", "lipseste calibrarea ADC din fabrica (eFuse)"


def test_ping(placa):
    assert placa.cere("PING") == "PONG"


@pytest.mark.parametrize("stare", ["0", "1"])
def test_led_seteaza_si_citeste(placa, stare):
    assert placa.cere(f"LED {stare}") == f"OK,LED,{stare}"
    assert placa.cere("LED?") == f"LED,{stare}"    # a doua cale: citim inapoi starea


@pytest.mark.parametrize("comanda, asteptat", [
    ("LED 7", "ERR,arg"),
    ("LED", "ERR,cmd"),
    ("ping", "ERR,cmd"),                           # protocolul e sensibil la majuscule
    ("XYZ", "ERR,cmd"),
    ("A" * 80, "ERR,linie_lunga"),
])
def test_erori(placa, comanda, asteptat):
    assert placa.cere(comanda) == asteptat
    assert placa.cere("PING") == "PONG"            # dupa o eroare, placa raspunde in continuare


def test_adc_compatibil_cu_ut139c(placa):
    _, _, mv_pin, mv_in = campuri(placa.cere("ADC?"), "ADC")
    pin_v = int(mv_pin) / 1000
    assert pin_v >= 0, "ADC fara calibrare"
    u = BANC["u_adc_pin_V"] + u_dcv(BANC["TP4_V"])
    assert abs(pin_v - BANC["TP4_V"]) <= u, f"pin {pin_v:.3f} V vs TP4 {BANC['TP4_V']:.3f} V (u = {u:.3f} V)"


def test_latenta_ping(placa):
    t = []
    for _ in range(100):
        t0 = time.perf_counter()
        assert placa.cere("PING") == "PONG"
        t.append((time.perf_counter() - t0) * 1000)
    p95 = statistics.quantiles(t, n=20)[18]
    print(f"latenta PING: p50 = {statistics.median(t):.1f} ms, p95 = {p95:.1f} ms, max = {max(t):.1f} ms")
    assert p95 < BANC["latenta_p95_ms"]


@pytest.mark.manual
def test_buton_numara_apasari(placa):
    n0 = int(campuri(placa.cere("BTN?"), "BTN")[1])
    input("Apasa butonul de 3 ori, apoi Enter ... ")
    n1 = int(campuri(placa.cere("BTN?"), "BTN")[1])
    assert n1 - n0 == 3
```

| Test | Ce verifică | Oracolul |
|---|---|---|
| test_ready_dupa_reset | versiunea și prezența calibrării, din linia READY | contractul |
| test_ping | placa răspunde | contractul |
| test_led_seteaza_si_citeste[0], [1] | comanda și citirea înapoi (două cazuri, parametrizat) | auto-raportat: placa își spune starea |
| test_erori[…] (5 cazuri) | fiecare intrare greșită dă eroarea corectă, iar placa rămâne funcțională după | contractul |
| test_adc_compatibil_cu_ut139c | mV_pin compatibil cu TP4 măsurat cu UT139C | **independent**: UT139C |
| test_latenta_ping | p95 din 100 de PING-uri sub prag | cronometrul laptopului |
| test_buton_numara_apasari (manual) | 3 apăsări fizice → +3 în BTN? | omul care apasă |

### 8.1 Testele parametrizate

**@pytest.mark.parametrize** rulează același test cu mai multe seturi de date, fiecare raportat separat. Cele cinci cazuri de eroare sunt cinci teste distincte în raport: dacă pică doar „ping” cu litere mici, vezi exact asta.

::: tip 💡 Analogia QualiAdept: aceeași rețetă, mai multe cuptoare

Un bucătar care testează o rețetă nouă o coace în cinci cuptoare diferite și notează rezultatul fiecăruia. Rețeta e aceeași, datele de intrare diferă. Dacă un singur cuptor arde prăjitura, știi care.

:::

### 8.2 Ce verifică testul LED și ce nu verifică

test_led_seteaza_si_citeste trimite „LED 1” și citește înapoi „LED?”. Trece dacă placa **crede** că LED-ul e aprins. Nu știe dacă LED-ul chiar luminează: firul poate fi scos, LED-ul pus invers ([Sesiunea 23](/ro/sessions/embedded-hil/session-23)). E încă un oracol auto-raportat ([Sesiunea 25](/ro/sessions/embedded-hil/session-25)). Oracolul independent pentru pinul GPIO5 va fi analizorul logic din Modulul 7, care măsoară direct tensiunea pinului.

::: tip 💡 Analogia QualiAdept: „am trimis coletul”

Un curier care îți spune „am livrat coletul” nu e dovada că coletul e la tine. Dovada e coletul pe masă. Răspunsul „OK,LED,1” e confirmarea curierului; analizorul logic va fi coletul pe masă.

:::

### 8.3 Latența ca distribuție

![Fig. 4 — Distribuția timpului dus-întors al unui PING: majoritatea sub 3 ms, câteva întârzieri rare de zeci de ms (ilustrativ)](/images/sessions/embedded-hil/m4/fig165_latenta.png)
<span class="image-caption">**Fig. 4** — Distribuția timpului dus-întors al unui PING: majoritatea sub 3 ms, câteva întârzieri rare de zeci de ms (ilustrativ)</span>

Timpul dus-întors al unui PING nu e un număr fix. Depinde de cum cade cererea față de bucla de 10 ms a plăcii, de driverul USB al laptopului (care adună octeții în pachete, la intervale de ordinul milisecundelor), de sistemul de operare. Rezultatul e o **distribuție**, cu o coadă de valori rare și mari.

De aceea testul nu verifică media și nici maximul, ci **percentila 95 (p95)**: valoarea sub care cad 95 % din măsurători. Media ascunde coada; maximul e dominat de un singur eveniment rar (laptopul ocupat cu altceva). p95 e un compromis stabil.

::: tip 💡 Analogia QualiAdept: drumul la serviciu

Dacă drumul la serviciu durează de obicei 25 de minute, dar o dată pe lună prinzi un accident și faci o oră, nu spui „drumul durează o oră” (maximul) și nici „25 de minute garantat”. Spui „în 19 zile din 20 ajung în sub 30 de minute”. Asta e p95. Pleci de acasă după p95, nu după medie.

:::

::: danger ⚠️ Capcană

Pragul de 50 ms din banc.json e **ilustrativ**. Îl alegi după prima rulare: rulezi testul de câteva ori, te uiți la p95 tipărit și pui pragul cu o marjă clară peste el (de exemplu de două ori). Un prag ales prea aproape de valorile normale produce un test instabil (flaky); unul prea larg nu mai prinde nimic.

:::

## Capitolul 9: Testele testelor: placa simulată {#capitolul-9}

![Fig. 5 — Nivelurile de test ale bancului: multe teste ieftine jos, puține teste scumpe sus](/images/sessions/embedded-hil/m4/fig166_niveluri.png)
<span class="image-caption">**Fig. 5** — Nivelurile de test ale bancului: multe teste ieftine jos, puține teste scumpe sus</span>

**FakePlaca** implementează același contract în Python, fără hardware. Are două roluri:

- **dezvoltarea testelor**: scrii și depanezi testele în tren, fără placă; în CI (GitHub Actions) rulezi pytest --simulat la fiecare commit, ca să prinzi greșelile din codul testelor;
- **testarea testelor**: injectezi un defect în fake și verifici că testul potrivit pică. Dacă nu pică, testul nu verifică ce crezi.

::: tip 💡 Analogia QualiAdept: manechinul de la cursul de prim ajutor

La cursul de prim ajutor, nimeni nu exersează resuscitarea pe un om real. Se exersează pe un manechin care se comportă suficient de asemănător, iar instructorul poate „programa” manechinul cu diferite situații. FakePlaca e manechinul: exersezi și verifici reacțiile înainte de pacientul real.

:::

| Rulare (verificată în acest material) | Rezultat | Concluzia |
|---|---|---|
| FakePlaca corectă | 11 / 11 PASS | suita e coerentă cu contractul |
| defect injectat: LED-ul rămâne mereu 0 | 10 / 11: pică test_led_seteaza_si_citeste[1] | citirea înapoi prinde o comandă ignorată |
| defect injectat: ADC deplasat cu +122 mV | 10 / 11: pică test_adc_compatibil_cu_ut139c (2,420 V față de 2,298 V, u = 0,069 V) | toleranța e suficient de strânsă ca să prindă o eroare de ~5 % |

::: danger ⚠️ Un fake e tot un model

FakePlaca se comportă cum crezi tu că se comportă placa. Defectul celor două răspunsuri (secțiunea 2) nu ar fi fost prins de fake, pentru că fake-ul a fost scris corect de la început. Testele pe fake verifică testele și contractul; doar testele pe placa reală verifică firmware-ul. Ai nevoie de ambele niveluri.

:::

## Capitolul 10: Pe banc {#capitolul-10}

> **🔧 Pe banc: predicții înainte de rulare**
>
> | Pas | Ce faci | Predicție | Ce notezi |
> |---|---|---|---|
> | 1. Firmware-ul | compilezi banc_cmd, îl scrii, deschizi monitorul și apeși RST | o linie READY,banc-1.0,…,1 | linia; motivul resetului după RST |
> | 2. Manual | în monitor scrii PING, LED 1, LED?, ADC?, LED 7, XYZ | răspunsurile din tabelul de contract | orice diferență; mesaje de log amestecate? |
> | 3. Fake | pytest -v --simulat | 11 teste trec, 1 sărit (manual) | rezultatul |
> | 4. Placa reală | închizi monitorul (portul trebuie liber), pytest -v -s | toate trec; latența tipărită | p50, p95, max; pragul ales pentru banc.json |
> | 5. Testul manual | pytest -v -s --manual -k buton | trece cu 3 apăsări | rezultatul |
> | 6. Mutant în firmware | în cmd LED, ștergi gpio_set_level; recompilezi; pytest | testele trec toate (!) | concluzia: ce nu poate vedea un test auto-raportat |
> | 7. Mutant în contract | schimbi răspunsul la PING în „PONG!”; pytest | pică test_ping și toate test_erori | mesajele de eroare pytest |
> | 8. Fir scos | în timpul testului de latență, scoți cablul USB | TimeoutError cu mesaj clar, nu blocare | mesajul; durata până la eșec |

::: info 🧠 Pasul 6 e lecția capitolului

Ștergi rândul care aprinde efectiv LED-ul, iar toate testele trec: placa răspunde „OK,LED,1” și „LED,1”, pentru că își ține minte starea, dar pinul nu se mișcă. Suita e verde, iar LED-ul e stins. Un test care întreabă sistemul despre el însuși verifică ce declară sistemul, nu ce face. De aceea bancul are nevoie de oracole externe: UT139C pentru ADC (deja în suită), analizorul logic pentru pini (Modulul 7).

:::

## Capitolul 11: Unghiul QA {#capitolul-11}

#### 🕵️ Ochiul de Tester

- **Contractul înaintea implementării.** Tabelul de comenzi e specificația; firmware-ul și FakePlaca sunt două implementări ale ei; testele verifică respectarea ei. E testarea de contract (consumer-driven contract testing) aplicată pe un fir serial.
- **Fixture-uri cu scope potrivit.** Setup-ul scump (portul, resetul) o dată pe sesiune, setup-ul ieftin (starea curată) înaintea fiecărui test. Fără al doilea, testele depind de ordine, iar pytest -p random-order le-ar face să pice aleator. E aceeași regulă ca la o bază de date de test: conexiune o dată, date curate la fiecare test.
- **Toleranțe justificate, praguri din date.** Toleranța ADC-ului vine din bugetul de eroare ([Sesiunea 27](/ro/sessions/embedded-hil/session-27)), nu din „cât să treacă”. Pragul de latență vine din distribuția măsurată (p95), nu din intuiție. Un prag nejustificat e un test fals verde sau fals roșu, care așteaptă să se manifeste.
- **Termene limită peste tot.** Fiecare citire are un timeout și un mesaj care spune ce s-a așteptat. Un test care se poate bloca la nesfârșit e un test care oprește pipeline-ul noaptea, fără niciun indiciu.
- **Testele testelor.** Fake-ul cu defecte injectate e testarea prin mutații aplicată suitei: dovedește că testele pot pica. Pasul 6 arată și opusul: un mutant pe care nicio aserțiune auto-raportată nu-l poate prinde.
- **Defectele de protocol sunt intermitente.** Două răspunsuri la o cerere nu produc un eșec clar, ci eșecuri rare, care depind de sincronizare. Sunt găsite mai ușor citind codul împotriva contractului (review) decât rulând testele de o sută de ori. Review-ul e și el un oracol.
- **Om în buclă, marcat explicit.** Testele care cer o acțiune fizică sunt separate (marcajul manual), ca suita automată să rămână automată. E aceeași separare ca între testele automate și cele exploratorii dintr-un plan de test.

## Capitolul 12: Recapitulare și verificare 🎯 {#capitolul-12}

### 12.1 Recapitulare

| Concept | Analogia | Regula | Unde |
|---|---|---|---|
| Cerere–răspuns | comanda la ghișeu | o linie trimisă, exact o linie înapoi | [Capitolul 1](#capitolul-1) |
| Contractul | meniul ghișeului; specificația API | tabelul de comenzi, inclusiv erorile | [Capitolul 8](#capitolul-8) |
| Încadrarea | dictarea la telefon | „\n” încheie comanda; „\r” se ignoră | [Capitolul 2](#capitolul-2) |
| Linia prea lungă | ospătarul care răspunde de două ori | aruncă restul, răspunde o singură dată | [Capitolul 5](#capitolul-5) |
| Termenul limită | apelul care sună în gol | fiecare citire are timeout și mesaj clar | [Capitolul 3](#capitolul-3) |
| READY și resetul | tabla ștearsă înaintea lecției | RTS → EN; aștepți READY | [Capitolul 4](#capitolul-4) |
| Configurația bancului | fișa pacientului | banc.json, separat de cod | [Capitolul 6](#capitolul-6) |
| Fixture-urile | sala de sport | session: portul; function: starea curată | [Capitolul 7](#capitolul-7) |
| Parametrizarea | aceeași rețetă, mai multe cuptoare | un caz = un test în raport | [Capitolul 1](#capitolul-1) |
| Oracolul auto-raportat | „am trimis coletul” | LED? spune ce crede placa, nu ce face pinul | [Capitolul 8](#capitolul-8) |
| Latența, p95 | drumul la serviciu | pragul pe percentilă, din date | [Capitolul 8](#capitolul-8) |
| FakePlaca | manechinul de la prim ajutor | testezi testele; injectezi defecte | [Capitolul 7](#capitolul-7) |

### 12.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. De ce firmware-ul adună octeții într-un tampon în loc să execute ce primește la fiecare citire? [→ răspuns](#raspuns-1)

2\. De ce firmware-ul ignoră caracterul „\r”? [→ răspuns](#raspuns-2)

3\. Ce era greșit în prima versiune a tratării liniilor prea lungi și ce efect avea asupra testelor? [→ răspuns](#raspuns-3)

4\. De ce fiecare apel Placa.cere() golește întâi tamponul de recepție? [→ răspuns](#raspuns-4)

5\. Ce ar trebui să facă testul dacă placa nu răspunde deloc? [→ răspuns](#raspuns-5)

6\. De ce resetul din test folosește RTS, dar nu atinge DTR? [→ răspuns](#raspuns-6)

7\. De ce fixture-ul placa are scope=session, iar stare_curata are scope=function? [→ răspuns](#raspuns-7)

8\. Ce face yield într-un fixture pytest? [→ răspuns](#raspuns-8)

9\. test_led_seteaza_si_citeste trece, dar LED-ul nu se aprinde. Cum e posibil? [→ răspuns](#raspuns-9)

10\. De ce pragul de latență se pune pe p95 și nu pe medie sau pe maxim? [→ răspuns](#raspuns-10)

11\. Din 100 de PING-uri, p95 e 11 ms. Ce prag alegi și de ce nu 12 ms? [→ răspuns](#raspuns-11)

12\. La ce folosește FakePlaca, dacă nu testează firmware-ul? [→ răspuns](#raspuns-12)

13\. Ai injectat în FakePlaca un ADC deplasat cu +30 mV și testul ADC trece. E o problemă? [→ răspuns](#raspuns-13)

14\. De ce testul cu butonul e marcat manual? [→ răspuns](#raspuns-14)

### 12.3 Ce urmează

În [Sesiunea 29: Practic: montajul condus de firmware, verificat automat, cu raport](/ro/sessions/embedded-hil/session-29) folosești direct ce ai învățat aici.

## Capitolul Bonus: Când cele două capete ale unei interfețe nu se înțeleg 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Un protocol e o înțelegere între două părți: ce câmpuri vin, în ce ordine, când. Cele mai multe defecte de integrare nu sunt în nicio parte luată separat, ci în presupunerile dintre ele. Primul incident e un număr de câmpuri care nu se potrivea, al doilea o valoare citită la momentul greșit.
:::

### B.1 CrowdStrike, fișierul de canal 291: 21 de câmpuri în loc de 20 (19 iulie 2024)

Pe 19 iulie 2024, o actualizare de conținut pentru senzorul Falcon de pe Windows a făcut sistemele afectate să se oprească cu eroare, în companii, aeroporturi și spitale din toată lumea.

Analiza cauzei publicată de CrowdStrike explică: senzorul **aștepta 20 de câmpuri de intrare**, iar actualizarea **a furnizat 21**. Nepotrivirea a dus la o **citire de memorie în afara limitelor**. Funcția nouă fusese testată și livrată din februarie 2024, iar actualizări anterioare pe același canal funcționaseră; combinația nouă a activat defectul latent.

Printre corecțiile anunțate: **validarea numărului de câmpuri** la crearea fișierelor, **verificarea limitelor** în interpretorul de conținut, teste automate pentru toate tipurile de șabloane și livrare în etape, pe inele succesive.

**Legătura cu sesiunea:** încadrarea și validarea fiecărui mesaj (Capitolele 2 și 5): firmware-ul tău răspunde `ERR,arg` sau `ERR,linie_lunga` în loc să citească mai departe decât are voie.

**Lecția pentru tester:** Testează explicit nepotrivirile de interfață: un câmp în plus, unul lipsă, o linie prea lungă. Un test care folosește întotdeauna mesaje corecte dovedește doar calea fericită. Validarea la intrare trebuie să existe la ambele capete.

*Surse:* [CrowdStrike, „Executive Summary: Root Cause Analysis — Channel File 291” (6 august 2024)](https://www.crowdstrike.com/wp-content/uploads/2024/08/Executive-Summary_Root-Cause-Analysis_Channel-File-291.pdf); [CrowdStrike, „Channel File 291 Incident: Root Cause Analysis” (raportul complet, 6 august 2024)](https://www.crowdstrike.com/wp-content/uploads/2024/08/Channel-File-291-Incident-Root-Cause-Analysis-08.06.2024.pdf)

### B.2 Boeing Starliner, primul zbor de test: ceasul citit cu 11 ore prea devreme (decembrie 2019)

Capsula Starliner a decolat fără echipaj pe 20 decembrie 2019 spre Stația Spațială Internațională. La 31 de minute după lansare trebuia să pornească motoarele pentru intrarea pe orbită, dar arderea nu a avut loc la momentul planificat, iar capsula nu a mai putut ajunge la stație.

NASA a anunțat în februarie 2020 primele concluzii ale echipei comune NASA–Boeing: ceasul misiunii (Mission Elapsed Timer) **a citit ora de la racheta Atlas V cu aproape 11 ore înainte de lansare**, nu la momentul potrivit. Capsula a crezut că e în altă fază a zborului. Investigația a găsit și un al doilea defect de software, la secvența de separare a modulului de serviciu, corectat în zbor.

NASA a precizat că ambele defecte **puteau fi detectate** înainte de zbor și că au existat **lipsuri în testare și verificare**; intervenția de la sol a evitat pierderea navei în ambele cazuri.

**Legătura cu sesiunea:** linia READY și resetul din test (Capitolul 4): înainte de o comandă, golești bufferul și pornești dintr-o stare cunoscută, ca să nu citești un răspuns rămas de mai devreme.

**Lecția pentru tester:** O valoare corectă citită la momentul greșit e o valoare greșită. În teste de integrare, verifică nu doar ce primești de la celălalt sistem, ci și **când**: un răspuns vechi din buffer, o oră sincronizată prea devreme, o stare citită înainte de reset.

*Surse:* [NASA Safety & Mission Assurance: arhiva articolului „Boeing & NASA admit multiple anomalies on Starliner mission” (NASASpaceFlight.com, 7 februarie 2020), cu declarația NASA](https://sma.nasa.gov/SignificantIncidents/assets/nasaspaceflightoft1.pdf)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*De ce firmware-ul adună octeții într-un tampon în loc să execute ce primește la fiecare citire?*

UART-ul transportă un flux de octeți, nu mesaje: o comandă poate sosi în mai multe bucăți. Doar „\n” arată unde se termină.

### A.2 Întrebarea 2 {#raspuns-2}

*De ce firmware-ul ignoră caracterul „\r”?*

Unele terminale trimit sfârșitul de linie ca „\r\n” (convenția Windows). Fără ignorare, comanda ar fi „PING\r”, care nu se potrivește cu „PING”.

### A.3 Întrebarea 3 {#raspuns-3}

*Ce era greșit în prima versiune a tratării liniilor prea lungi și ce efect avea asupra testelor?*

Răspundea ERR,linie_lunga imediat și apoi trata restul liniei ca o comandă nouă, deci trimitea două răspunsuri la o cerere. Al doilea răspuns putea fi citit ca răspuns la cererea următoare: eșecuri intermitente.

### A.4 Întrebarea 4 {#raspuns-4}

*De ce fiecare apel Placa.cere() golește întâi tamponul de recepție?*

Ca un răspuns întârziat sau un mesaj de log rămas din trecut să nu fie luat drept răspunsul cererii curente.

### A.5 Întrebarea 5 {#raspuns-5}

*Ce ar trebui să facă testul dacă placa nu răspunde deloc?*

Să pice după termenul limită cu un mesaj care spune ce a așteptat și ce a primit, nu să aștepte la nesfârșit.

### A.6 Întrebarea 6 {#raspuns-6}

*De ce resetul din test folosește RTS, dar nu atinge DTR?*

RTS coboară EN prin circuitul de auto-reset (repornire). DTR controlează GPIO0; cu DTR atins, placa ar putea porni în modul de descărcare în loc de program.

### A.7 Întrebarea 7 {#raspuns-7}

*De ce fixture-ul placa are scope=session, iar stare_curata are scope=function?*

Deschiderea portului și resetul sunt lente: o dată pe rulare. Starea curată (LED stins) trebuie refăcută înaintea fiecărui test, ca testele să nu depindă de ordine.

### A.8 Întrebarea 8 {#raspuns-8}

*Ce face yield într-un fixture pytest?*

Împarte fixture-ul în setup (înainte) și teardown (după): testul rulează în locul lui yield, apoi se execută curățenia.

### A.9 Întrebarea 9 {#raspuns-9}

*test_led_seteaza_si_citeste trece, dar LED-ul nu se aprinde. Cum e posibil?*

Testul citește starea pe care placa o declară (LED?), nu tensiunea pinului. Un fir scos, un LED pus invers sau un apel gpio_set_level lipsă nu se văd. E nevoie de un oracol independent (analizorul logic).

### A.10 Întrebarea 10 {#raspuns-10}

*De ce pragul de latență se pune pe p95 și nu pe medie sau pe maxim?*

Media ascunde coada de întârzieri rare; maximul e dominat de un singur eveniment rar. p95 e stabil și tot surprinde comportamentul real.

### A.11 Întrebarea 11 {#raspuns-11}

*Din 100 de PING-uri, p95 e 11 ms. Ce prag alegi și de ce nu 12 ms?*

Un prag cu o marjă clară, de exemplu 25 ms. La 12 ms, variațiile normale de la o rulare la alta ar face testul instabil (flaky).

### A.12 Întrebarea 12 {#raspuns-12}

*La ce folosește FakePlaca, dacă nu testează firmware-ul?*

La scrierea și depanarea testelor fără hardware, la rularea lor în CI și la verificarea că testele pică atunci când injectezi un defect.

### A.13 Întrebarea 13 {#raspuns-13}

*Ai injectat în FakePlaca un ADC deplasat cu +30 mV și testul ADC trece. E o problemă?*

Nu neapărat: 30 mV e sub incertitudinea combinată (~69 mV), deci testul nu poate deosebi deplasarea de eroarea normală. E limita testului, nu o greșeală a lui.

### A.14 Întrebarea 14 {#raspuns-14}

*De ce testul cu butonul e marcat manual?*

Cere o acțiune fizică (apăsarea). Marcat separat, nu blochează suita automată; îl rulezi explicit cu --manual.

---

- ⬅️ [Sesiunea 27: ADC din firmware: citirea TP4, zgomotul, medierea și calibrarea](/ro/sessions/embedded-hil/session-27)
- ➡️ **Sesiunea următoare:** [Sesiunea 29: Practic: montajul condus de firmware, verificat automat, cu raport](/ro/sessions/embedded-hil/session-29)
