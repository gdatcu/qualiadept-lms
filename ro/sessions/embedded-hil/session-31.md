---
title: "Sesiunea 31: Dinamica și limitele convertorului; comparația cu alte tipuri"
description: "explici asimetria fronturilor (coborâre activă, urcare pasivă) și calculezi constanta de timp τ a canalului; calculezi timpul până la prag și frecvența max"
---

# Sesiunea 31: Dinamica și limitele convertorului; comparația cu alte tipuri

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-31.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-31-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_5_ConvertorNivel.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 5 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- explici **asimetria fronturilor** (coborâre activă, urcare pasivă) și calculezi constanta de timp **τ** a canalului;
- calculezi timpul până la prag și **frecvența maximă** a unui canal, inclusiv limitele de timp de urcare pentru **I²C**;
- măsori viteza **fără osciloscop**: frecvența și media pe DCV ale unui semnal generat cu **LEDC**, ținând cont că sonda devine parte din circuit;
- arăți de ce **pull-up-ul nu e o sursă** și calculezi nivelul de „1” cu o sarcină pe partea de 5 V;
- dimensionezi un **rezistor serie** care limitează curentul la un conflict de drivere;
- compari cele **trei familii** de convertoare și alegi una după semnal, sens și viteză.
:::

::: tip 💾 Codul sesiunii
Proiectele din această sesiune (`generator_ledc`) sunt în depozitul de cod al cursului: [folderul pe GitHub](https://github.com/gdatcu/embedded-hil-lab/tree/main/modul-5-convertor-nivel/sesiunea-31) sau [arhiva ZIP](https://github.com/gdatcu/embedded-hil-lab/raw/main/arhive/embedded-hil-sesiunea-31.zip). Tot codul cursului: [github.com/gdatcu/embedded-hil-lab](https://github.com/gdatcu/embedded-hil-lab).
:::

În [Sesiunea 30](/ro/sessions/embedded-hil/session-30) ai verificat convertorul „în repaus”: fiecare stare, cu linia ținută pe loc. Un semnal real se schimbă însă de mii sau milioane de ori pe secundă. Capitolul răspunde la patru întrebări practice: cât de repede poate merge un canal, ce poți lega pe partea de 5 V, ce se întâmplă când două ieșiri se ceartă pe același fir și când e mai bine să folosești alt tip de convertor. Pe banc, placa devine un generator de semnal, iar UT139C măsoară frecvența și media semnalului: o metodă indirectă, dar suficientă ca să vezi limita de viteză fără osciloscop.

> **📋 Sursa datelor**
>
> **Confirmat (fișe și pagini de produs):** **TXS0108E** (Texas Instruments): 8 canale bidirecționale cu direcție automată, **acceleratoare de front** (edge rate accelerator), pin de activare a ieșirilor (OE), partea A între 1,4 și 3,6 V, partea B între 1,65 și 5,5 V, viteză maximă **110 Mbit/s în push-pull** și **1,2 Mbit/s în open-drain**. **74HCT125** (Texas Instruments): 4 buffere cu ieșiri cu trei stări, alimentare **4,5–5,5 V**, intrări compatibile TTL cu **V_IL = 0,8 V și V_IH = 2,0 V**: un „1” de 3,3 V e citit corect. **NXP AN10441:** canalul cu MOSFET e potrivit pentru I²C până la 400 kbit/s ([Sesiunea 30](/ro/sessions/embedded-hil/session-30)). Limitele de timp de urcare I²C (1 000 ns la 100 kHz, 300 ns la 400 kHz, între 30 % și 70 %) vin din [Sesiunea 21](/ro/sessions/embedded-hil/session-21). **Ilustrativ:** capacitățile nodurilor (15 pF) și a sondei (+80 pF), rezistențele interne ale ieșirilor (25 Ω), toate curbele și mediile prezise. **Generatorul LEDC:** programul folosește driverul LEDC din ESP-IDF; frecvențele de la 5 kHz la 2 MHz cu rezoluție de 4 biți sunt alese ca să încapă în limitele divizorului de ceas, dar **nu au fost verificate pe placă**; programul afișează frecvența reală obținută, iar UT139C o confirmă. Programul se compilează fără erori și fără avertismente cu ESP-IDF v6.1.1 pentru esp32s3 (verificat automat pe GitHub Actions, la fiecare modificare a codului); scriptul calculator a fost rulat. Pe placa reală nu a rulat încă.

**🆕 Concepte noi:** asimetria fronturilor (coborâre activă, urcare pasivă) · constanta de timp a canalului deschis (pull-up-uri și capacități în paralel) · timpul până la pragul de „1” · frecvența maximă cu marjă · timpul de urcare I²C (30–70 %) · capacitatea sondei ca observator · media unui semnal dreptunghiular ca măsură indirectă a frontului · problema inversă: estimezi C din media măsurată · sarcina pe partea înaltă și divizorul pull-up–sarcină · pull-up-ul nu e o sursă · curentul de conflict și rezistorul serie · convertorul activ cu direcție automată (TXS0108E) și acceleratoarele de front · convertorul unidirecțional (74HCT) · divizorul rezistiv pentru o singură direcție · alegerea convertorului după semnal

> 💡 Știai că? Această sesiune este **Capitolul 5.2** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

---

**📘 Partea A — Viteza**

## Capitolul 1: Fronturi asimetrice {#capitolul-1}

Din [Sesiunea 30](/ro/sessions/embedded-hil/session-30): coborârea liniei e făcută **activ**, de pinul care trage în jos, prin canalul deschis: durează nanosecunde. Urcarea e făcută **pasiv**, doar de pull-up-uri, care încarcă capacitățile nodurilor: pinii, firele, breadboard-ul, intrarea circuitului de 5 V ([Sesiunea 19](/ro/sessions/embedded-hil/session-19), [Sesiunea 22](/ro/sessions/embedded-hil/session-22)).

::: tip 💡 Analogia QualiAdept: găleata golită dintr-o lovitură și umplută cu furtunul

Golești o găleată răsturnând-o: o clipă. O umpli la loc cu un furtun subțire: durează. Convertorul e la fel: „0”-ul vine dintr-o lovitură, „1”-ul se umple prin pull-up. Cu cât găleata e mai mare (capacitatea) și furtunul mai subțire (rezistorul mai mare), cu atât umplerea durează mai mult.

:::

### 1.1 Constanta de timp a canalului

La începutul urcării, canalul e încă deschis: cele două noduri sunt legate între ele, iar ambele pull-up-uri le încarcă împreună. Pull-up-urile lucrează în paralel, capacitățile se adună:

```text
τ = (Rp_LV ∥ Rp_HV) · (C_LV + C_HV)
```

Se citește „tau egal rezistența echivalentă a pull-up-urilor în paralel, ori suma capacităților”. Cu 10 kΩ pe fiecare parte și 15 pF pe fiecare nod: τ = 5 kΩ × 30 pF = **150 ns**. (Simularea din [Sesiunea 30](/ro/sessions/embedded-hil/session-30) a dat ~200 ns până la 3,5 V; formula dă 181 ns: aceeași ordine de mărime.)

::: details 🔬 Pentru curioși: de ce modelul e o aproximare

Când LV1 trece de ~2 V (3,3 V minus pragul), canalul se închide, iar cele două noduri continuă să urce separat, fiecare cu pull-up-ul și capacitatea lui. Pe partea înaltă, ultima parte a urcării are τ = 10 kΩ × 15 pF = 150 ns, întâmplător aceeași valoare. Cu valori diferite pe cele două părți, cele două etape diferă. Modelul cu un singur τ e suficient pentru o estimare de ordin de mărime.

:::

## Capitolul 2: Cât de repede poate merge un canal {#capitolul-2}

![Fig. 1 — Același canal la 100 kHz, 1 MHz și 3 MHz: frontul de urcare ocupă o parte tot mai mare din „1” (ilustrativ)](/images/sessions/embedded-hil/m5/fig177_frecvente.png)
<span class="image-caption">**Fig. 1** — Același canal la 100 kHz, 1 MHz și 3 MHz: frontul de urcare ocupă o parte tot mai mare din „1” (ilustrativ)</span>

Un „1” e valid abia când HV1 trece de pragul intrării de 5 V. Pentru o intrare CMOS (V_IH = 3,5 V), timpul de urcare până acolo e (exponențiala din [Sesiunea 6](/ro/sessions/embedded-hil/session-6)):

```text
t_IH = τ · ln(V_DD / (V_DD − V_IH)) = 150 ns × ln(5 / 1,5) ≈ 181 ns
```

Acest timp trebuie să fie mult mai mic decât jumătatea de perioadă (durata unui „1” la un semnal 50 %). Cu o marjă de 3 (frontul ocupă cel mult o treime din „1”):

```text
f_max ≈ 1 / (2 · marjă · t_IH) = 1 / (2 × 3 × 181 ns) ≈ 0,92 MHz
```

Figura arată ce se întâmplă peste limită: la 1 MHz semnalul încă trece pragul, dar o parte vizibilă din „1” se pierde; la 3 MHz abia îl atinge, iar receptorul poate citi „0” sau „1”, după exemplar și temperatură.

::: tip 💡 Analogia QualiAdept: liftul care trebuie să ajungă la etaj

Un lift urcă la etajul 3 în 20 de secunde. Dacă cineva îl cheamă înapoi jos după 30 de secunde, a stat la etaj 10 secunde: destul ca oamenii să coboare. Dacă e chemat după 21 de secunde, ușa abia s-a deschis. Frecvența maximă e ritmul în care îl poți chema fără ca oamenii să rămână blocați în lift.

:::

![Fig. 2 — Stânga: timpul de urcare până la 3,5 V, în funcție de pull-up și de capacitate. Dreapta: media semnalului pe HV1, așa cum o vede UT139C pe DCV, în funcție de frecvență (ilustrativ)](/images/sessions/embedded-hil/m5/fig178_urcare.png)
<span class="image-caption">**Fig. 2** — Stânga: timpul de urcare până la 3,5 V, în funcție de pull-up și de capacitate. Dreapta: media semnalului pe HV1, așa cum o vede UT139C pe DCV, în funcție de frecvență (ilustrativ)</span>

### 2.1 Cazul I²C

I²C măsoară timpul de urcare între 30 % și 70 % din alimentare, adică 0,847 · τ ([Sesiunea 21](/ro/sessions/embedded-hil/session-21)). Pentru canalul nostru: 0,847 × 150 ns ≈ **127 ns**, sub limita de 300 ns de la 400 kHz. Dar magistrala are și ea capacitate: cu 100 pF pe fiecare parte (fire mai lungi, mai mulți participanți), τ = 5 kΩ × 230 pF = 1,15 µs și t_r ≈ **974 ns**: prea lent pentru 400 kHz și chiar la limita celor 1 000 ns de la 100 kHz. Remediul e cel din [Sesiunea 21](/ro/sessions/embedded-hil/session-21): pull-up-uri mai mici (de exemplu 2,2 kΩ), în fereastra permisă de curent.

::: info 🧠 Convertorul nu are o viteză, combinația are

Fișa unui modul care spune „suportă 400 kHz” descrie un caz anume: o anumită capacitate, anumiți rezistori. Pe bancul tău, viteza reală iese din τ = Rp · C, cu capacitatea montajului tău. E aceeași diferență ca între throughput-ul declarat al unui server și cel măsurat cu încărcarea și rețeaua ta.

:::

## Capitolul 3: Cum măsori viteza fără osciloscop {#capitolul-3}

![Fig. 3 — Montajul de măsură: placa generează semnalul, UT139C măsoară frecvența și media pe ambele părți ale convertorului](/images/sessions/embedded-hil/m5/fig181_montaj.png)
<span class="image-caption">**Fig. 3** — Montajul de măsură: placa generează semnalul, UT139C măsoară frecvența și media pe ambele părți ale convertorului</span>

UT139C nu poate vedea un front de 150 ns. Poate însă măsura două lucruri utile pe un semnal dreptunghiular: **frecvența** (funcția Hz, până la 10 MHz, [Sesiunea 11](/ro/sessions/embedded-hil/session-11)) și **media** lui (DCV, care mediază, [Sesiunea 27](/ro/sessions/embedded-hil/session-27)). Media unui semnal ideal de 5 V cu 50 % „1” e 2,5 V. Când frontul de urcare mănâncă din „1”, media scade:

```text
V_medie = (V_DD / T) · (T/2 − τ · (1 − e^(−T / (2τ))))
```

Se citește „media e V DD supra perioadă, ori jumătatea de perioadă minus ce s-a pierdut la urcare”. La frecvențe mici, pierderea e neglijabilă și media e 2,5 V; la frecvențe mari, media scade. **Viteza la care scade** îți spune cât e τ.

::: tip 💡 Analogia QualiAdept: măsori un sprinter cu ceasul gării

Nu ai un cronometru care să prindă startul unui sprinter. Ai doar ceasul gării. Dar dacă sprinterul aleargă 100 de ture, numeri câte a făcut într-o oră și afli timpul mediu pe tură. Media semnalului e „ceasul gării”: nu vede un front, dar vede efectul a milioane de fronturi adunate.

:::

### 3.1 Observatorul, din nou

Firul și sonda aparatului puse pe HV1 adaugă **capacitate** nodului: zeci de picofarazi (ilustrativ, 80 pF). Asta mărește τ exact pe nodul pe care îl măsori. Scriptul de mai jos calculează ambele cazuri: fără sondă, τ = 150 ns și f_max ≈ 920 kHz; cu sonda, τ = 550 ns și f_max ≈ 250 kHz. Măsurătoarea ta va arăta **canalul cu sonda cu tot**.

::: tip 💡 Analogia QualiAdept: termometrul care răcește ceaiul

Un termometru rece băgat într-o ceașcă mică de ceai fierbinte răcește ceaiul puțin. Într-o oală mare de supă, efectul nu se vede; într-un degetar, da. Nodul convertorului e degetarul: 15 pF față de 80 pF ai sondei. Instrumentul schimbă exact ce măsoară ([Sesiunea 21](/ro/sessions/embedded-hil/session-21), [Sesiunea 25](/ro/sessions/embedded-hil/session-25)).

:::

::: info 🧠 Problema inversă

Nu trebuie să știi capacitatea sondei dinainte. Măsori media la mai multe frecvențe, apoi cauți τ-ul pentru care formula se potrivește cu măsurătorile. Din τ și din Rp (măsurat în [Sesiunea 30](/ro/sessions/embedded-hil/session-30)) afli capacitatea totală a nodului. E principiul calibrării ([Sesiunea 27](/ro/sessions/embedded-hil/session-27)) aplicat pe alt parametru: modelul plus măsurătorile îți dau valoarea pe care nu o poți măsura direct.

:::

### 3.2 Generatorul

Programul (copiabil) folosește perifericul **LEDC** (PWM, [Sesiunea 5](/ro/sessions/embedded-hil/session-5)) pe GPIO7 ca generator: semnal 50 %, la 5 kHz, 10 kHz, 100 kHz, 500 kHz, 1 MHz și 2 MHz, câte 10 secunde fiecare. La fiecare schimbare scrie pe consolă frecvența cerută și cea obținută.

```text
#include <stdio.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "driver/ledc.h"

#define OUT_GPIO   7                    // spre LV1 al convertorului
#define PAS_MS     10000                // 10 s pe fiecare frecventa: timp pentru UT139C

static const uint32_t FRECVENTE[] = { 5000, 10000, 100000, 500000, 1000000, 2000000 };

void app_main(void)
{
    ledc_timer_config_t timer = {
        .speed_mode = LEDC_LOW_SPEED_MODE,
        .timer_num = LEDC_TIMER_0,
        .duty_resolution = LEDC_TIMER_4_BIT,   // 16 trepte: destul pentru 50 % si permite pana la MHz
        .freq_hz = FRECVENTE[0],
        .clk_cfg = LEDC_AUTO_CLK,
    };
    ESP_ERROR_CHECK(ledc_timer_config(&timer));

    ledc_channel_config_t canal = {
        .gpio_num = OUT_GPIO,
        .speed_mode = LEDC_LOW_SPEED_MODE,
        .channel = LEDC_CHANNEL_0,
        .timer_sel = LEDC_TIMER_0,
        .duty = 8,                             // 8 din 16 = 50 %
        .hpoint = 0,
    };
    ESP_ERROR_CHECK(ledc_channel_config(&canal));

    const int n = sizeof FRECVENTE / sizeof FRECVENTE[0];
    for (int i = 0;; i = (i + 1) % n) {
        ESP_ERROR_CHECK(ledc_set_freq(LEDC_LOW_SPEED_MODE, LEDC_TIMER_0, FRECVENTE[i]));
        printf("GEN,%lu,%lu\n", (unsigned long)FRECVENTE[i],
               (unsigned long)ledc_get_freq(LEDC_LOW_SPEED_MODE, LEDC_TIMER_0));
        vTaskDelay(pdMS_TO_TICKS(PAS_MS));
    }
}
```

*CMakeLists.txt (rădăcina proiectului generator_ledc):*

```text
cmake_minimum_required(VERSION 3.16)
include($ENV{IDF_PATH}/tools/cmake/project.cmake)
project(generator_ledc)
```

*main/CMakeLists.txt (dacă componenta nu e găsită, în versiuni mai vechi se numește driver):*

```text
idf_component_register(SRCS "main.c"
                       INCLUDE_DIRS "."
                       REQUIRES esp_driver_ledc)
```

::: danger ⚠️ Capcană

GPIO7 e un pin obișnuit (ADC1, fără rol la pornire, [Sesiunea 24](/ro/sessions/embedded-hil/session-24)). În acest capitol îl legi **doar** la LV1 al convertorului. Dacă LV1 rămâne legat și la altceva din montajul din [Sesiunea 23](/ro/sessions/embedded-hil/session-23), întâi îl desfaci de acolo. Iar 2 MHz pe un fir de breadboard cu fronturi de nanosecunde înseamnă cuplaje în vecini ([Sesiunea 22](/ro/sessions/embedded-hil/session-22)): ține firul scurt și departe de TP4.

:::

### 3.3 Calculatorul

Scriptul (copiabil, fără biblioteci) calculează τ, timpul până la prag, frecvența maximă, verifică limitele I²C și prezice media pe HV1 pentru fiecare frecvență a generatorului:

```python
"""Calculatorul unui canal BSS138: timpul de urcare, frecventa maxima, I2C, media pe DCV."""
import math

VDD_HV = 5.0
V_IH = 3.5          # intrare CMOS de 5 V (0,7 x 5 V); pentru TTL pune 2.0


def tau(rp_lv, rp_hv, c_lv, c_hv):
    """Cat timp canalul e deschis, pull-up-urile lucreaza in paralel pe ambele noduri."""
    rp = rp_lv * rp_hv / (rp_lv + rp_hv)
    return rp * (c_lv + c_hv)


def t_pana_la(nivel, t):
    return t * math.log(VDD_HV / (VDD_HV - nivel))


def f_max(t, marja=3.0):
    """Frecventa la care urcarea pana la V_IH ocupa 1/marja din jumatatea de perioada."""
    return 1 / (2 * marja * t_pana_la(V_IH, t))


def i2c_ok(t, mod_khz):
    """Timpul de urcare I2C se masoara intre 30 % si 70 %: 0,847 x tau."""
    limita_ns = {100: 1000, 400: 300}[mod_khz]
    tr_ns = 0.847 * t * 1e9
    return tr_ns, tr_ns <= limita_ns


def media_dcv(f, t):
    """Media unui semnal 50 % cu coborare instantanee si urcare exponentiala (ce arata UT139C)."""
    T = 1 / f
    return VDD_HV / T * (T / 2 - t * (1 - math.exp(-T / (2 * t))))


if __name__ == "__main__":
    for nume, c_hv in [("fara sonda", 15e-12), ("cu sonda UT139C (+80 pF, ILUSTRATIV)", 95e-12)]:
        t = tau(10e3, 10e3, 15e-12, c_hv)
        print(f"{nume}: tau = {t * 1e9:.0f} ns, t pana la {V_IH} V = {t_pana_la(V_IH, t) * 1e9:.0f} ns, "
              f"f_max (marja 3) = {f_max(t) / 1e3:.0f} kHz")
        for mod in (100, 400):
            tr, ok = i2c_ok(t, mod)
            print(f"   I2C {mod} kHz: t_r = {tr:.0f} ns -> {'OK' if ok else 'PREA LENT'}")
        print("   media pe HV1:", ", ".join(f"{f/1e3:g} kHz: {media_dcv(f, t):.2f} V"
                                          for f in (5e3, 1e4, 1e5, 5e5, 1e6, 2e6)))
```

*Rezultatul rulării: fără sondă, τ = 150 ns, 181 ns până la 3,5 V, f_max ≈ 923 kHz, I²C OK la 100 și 400 kHz, medii 2,50 / 2,49 / 2,43 / 2,13 / 1,78 / 1,28 V. Cu sonda (+80 pF, ilustrativ): τ = 550 ns, f_max ≈ 252 kHz, I²C prea lent la 400 kHz, medii 2,49 / 2,47 / 2,23 / 1,35 / 0,86 / 0,49 V.*

---

**📘 Partea B — Ce legi pe partea de 5 V**

## Capitolul 4: Pull-up-ul nu e o sursă {#capitolul-4}

![Fig. 4 — Stânga: nivelul de „1” pe HV1 în funcție de o sarcină spre masă, pentru trei valori de pull-up. Dreapta: ce poți și ce nu poți lega pe HV1](/images/sessions/embedded-hil/m5/fig179_sarcina.png)
<span class="image-caption">**Fig. 4** — Stânga: nivelul de „1” pe HV1 în funcție de o sarcină spre masă, pentru trei valori de pull-up. Dreapta: ce poți și ce nu poți lega pe HV1</span>

În starea 1, „1”-ul de pe HV1 vine **doar** prin pull-up-ul de 10 kΩ. Orice sarcină spre masă formează cu el un divizor ([Sesiunea 3](/ro/sessions/embedded-hil/session-3)):

```text
V_HV1 = 5 V · R_sarcină / (Rp + R_sarcină)
```

**Exemple:** o intrare CMOS (curent de ordinul µA, R_sarcină practic infinită) → ~5 V. Un rezistor de 10 kΩ spre masă → 2,5 V, sub pragul CMOS. Un LED cu 1 kΩ spre masă: dacă V e tensiunea pe HV1, curentul prin pull-up e (5 − V) / 10 kΩ, iar V = 2,0 V + 1 kΩ · I; rezultă V ≈ 2,3 V și ~0,3 mA prin LED, care abia luminează.

::: tip 💡 Analogia QualiAdept: robinetul cu picurător

Pull-up-ul e un picurător care ține plin un pahar (nodul). Dacă paharul nu are găuri (o intrare CMOS), rămâne plin. Dacă îi faci o gaură (o sarcină spre masă), nivelul scade până acolo unde ce intră prin picurător egalează ce iese prin gaură. Un picurător nu poate umple o găleată găurită: nu e un robinet.

:::

::: danger ⚠️ Convertorul nu comandă sarcini

Convertorul transmite **semnale**, către intrări. Un LED, un releu, un motor sau o bandă de LED-uri pe partea de 5 V se comandă printr-un tranzistor de putere (Modulul 6), nu direct de pe HVx. Pe partea joasă, aceeași regulă: nu încarci LVx cu nimic altceva decât pinul ESP32.

:::

::: details 🔬 Pentru curioși: pull-up-uri în paralel

Multe module de 5 V (de exemplu senzori I²C) au pull-up-urile lor, de 4,7 kΩ sau 10 kΩ. Legate pe HV1, lucrează în paralel cu cel al convertorului: 10 kΩ ∥ 4,7 kΩ ≈ 3,2 kΩ. Urcarea devine mai rapidă, iar curentul în starea 2 crește ([Sesiunea 30](/ro/sessions/embedded-hil/session-30)). Cu mai multe module pe aceeași linie, pull-up-urile se adună și pot depăși curentul pe care îl poate absorbi pinul ESP32. Le numeri înainte să legi.

:::

## Capitolul 5: Conflictul de drivere, cu cifre {#capitolul-5}

![Fig. 5 — Curentul de conflict prin dioda internă, în funcție de un rezistor pus în serie pe LV1 (rezistențe de ieșire ilustrative)](/images/sessions/embedded-hil/m5/fig180_conflict.png)
<span class="image-caption">**Fig. 5** — Curentul de conflict prin dioda internă, în funcție de un rezistor pus în serie pe LV1 (rezistențe de ieșire ilustrative)</span>

Din [Sesiunea 30](/ro/sessions/embedded-hil/session-30): dacă ESP32 scoate „1” activ pe LV1 și partea de 5 V trage HV1 la 0, curentul trece prin dioda internă. Cu ~0,7 V pe diodă și ~25 Ω rezistență internă pe fiecare ieșire (ilustrativ, [Sesiunea 21](/ro/sessions/embedded-hil/session-21)):

```text
I ≈ (3,3 − 0,7) / (R_out,ESP + R_out,5V + R_serie)
```

Fără rezistor serie: 2,6 / 50 ≈ **52 mA**, peste cei 20 mA ai pinului. Cu **330 Ω** în serie: ~7 mA. Cu **1 kΩ**: ~2,5 mA, inofensiv. Rezistorul serie e o **plasă de siguranță**: nu repară conflictul, dar îl face suportabil până când îl găsești.

::: tip 💡 Analogia QualiAdept: siguranța de pe tabloul electric

Siguranța nu face instalația corectă: dacă există un scurt, el rămâne. Dar împiedică arderea firelor până vine electricianul. Rezistorul serie e siguranța unui fir pe care două ieșiri s-ar putea certa.

:::

::: danger ⚠️ Capcană

Rezistorul serie are un preț: împreună cu capacitatea nodului încetinește frontul, iar în starea 2 adaugă o cădere de tensiune: 0,83 mA × 1 kΩ ≈ 0,8 V, deci „0”-ul de pe LV1 și HV1 urcă la ~0,8 V. E sub pragul de „0” al unei intrări CMOS de 5 V (1,5 V), dar chiar la limita unei intrări TTL (0,8 V). Pentru semnale lente (butoane, UART la viteze mici), 330 Ω e un compromis bun; pentru I²C, unde toți trag doar în jos, conflictul nu apare și rezistorul nu e necesar.

:::

---

**📘 Partea C — Alte tipuri de convertoare**

## Capitolul 6: Trei familii, trei filozofii {#capitolul-6}

| Tipul | Cum lucrează | Puncte tari | Puncte slabe | Bun pentru |
|---|---|---|---|---|
| **MOSFET + pull-up** (BSS138, modulul tău) | pasiv: canalul se deschide singur; „1”-ul vine prin rezistori | simplu, bidirecțional fără direcție, sigur pentru open-drain, izolează partea oprită | urcare lentă (τ = Rp · C); „1” slab sub sarcină | I²C, butoane, UART lent, semnale de stare |
| **activ cu direcție automată** (TXS0108E) | circuit integrat cu acceleratoare de front: un impuls scurt care „împinge” linia la fiecare tranziție | până la 110 Mbit/s în push-pull; 8 canale; pin OE | nu-i plac sarcinile grele și pull-up-urile externe puternice (de verificat în fișă); 1,2 Mbit/s în open-drain | SPI, semnale rapide push-pull |
| **unidirecțional** (74HCT125) | buffer alimentat la 5 V cu intrări TTL (V_IH = 2,0 V) | ieșire activă puternică, fronturi rapide, „1” solid de 5 V | un singur sens; trebuie altă soluție pentru întoarcere | linii doar de ieșire: comenzi, ceasuri, LED-uri adresabile |
| **divizor rezistiv** ([Sesiunea 21](/ro/sessions/embedded-hil/session-21)) | două rezistențe coboară 5 V la ~3 V | trei componente, ieftin | un singur sens (5 V → 3,3 V); lent; consumă curent | linii doar de intrare spre ESP32, lente |

::: tip 💡 Analogia QualiAdept: trei feluri de a trece un râu

**Puntea de lemn** (MOSFET) se poate trece în ambele sensuri, nu cere pod-mobil, dar nu suportă camioane și se trece încet. **Podul cu semafor automat** (TXS0108E) e rapid și bidirecțional, dar se încurcă dacă vin vehicule ciudate. **Feribotul** (74HCT) duce repede și orice sarcină, dar doar într-un sens. **Vadul** (divizorul) e gratuit, dar îl treci doar într-un sens și încet. Alegi după ce ai de trecut, nu după care e „cel mai bun”.

:::

::: info 🧠 Bidirecțional cu direcție automată nu înseamnă magie

Un convertor activ ca TXS0108E trebuie să ghicească, la fiecare front, cine conduce linia. Ghicește bine când fiecare linie are un singur emițător curat. Cu pull-up-uri puternice sau sarcini mari, acceleratorul și sarcina se pot „lupta”, iar rezultatul sunt oscilații sau fronturi duble. E un exemplu clasic de abstracție care funcționează în condițiile ei de proiectare și nu în afara lor.

:::

## Capitolul 7: Cum alegi {#capitolul-7}

| Semnalul | Sens | Viteză | Alegerea recomandată |
|---|---|---|---|
| I²C (SDA, SCL) | ambele, open-drain | ≤ 400 kHz | **MOSFET + pull-up** (proiectat exact pentru asta, AN10441) |
| UART (TX, RX) | câte unul pe fir | ≤ 115 200 bit/s | MOSFET (merge); sau 74HCT pe TX + divizor pe RX |
| SPI (SCK, MOSI, CS spre modul; MISO înapoi) | fix pe fiecare fir | MHz | 74HCT pe liniile spre modul, divizor sau MOSFET pe MISO; sau TXS0108E |
| LED-uri adresabile de 5 V (de ex. WS2812) | doar ieșire | 800 kHz, fronturi precise | **74HCT** (MOSFET-ul e prea lent pentru temporizările lor) |
| buton sau semnal de stare de la 5 V | doar intrare | lent | divizor sau MOSFET |

::: details 🔬 Pentru curioși: cine e „5 V tolerant”

Unele circuite de 3,3 V au intrări „5 V tolerante”, construite fără dioda de protecție spre alimentare. Pinii ESP32-S3 **nu** sunt de acest fel ([Sesiunea 30](/ro/sessions/embedded-hil/session-30), [Sesiunea 27](/ro/sessions/embedded-hil/session-27)). Când citești fișa unui modul, cauți explicit expresia „5 V tolerant” la pinii lui; fără ea, presupui că nu e.

:::

---

**📘 Partea D — Bancul**

## Capitolul 8: Pe banc {#capitolul-8}

> **🔧 Pe banc: predicții înainte de măsurare**
>
> | Test | Ce faci | Predicție (scrie-o înainte) | Ce notezi |
> |---|---|---|---|
> | 1. Generatorul singur | scrii generator_ledc; GPIO7 nelegat; UT139C pe Hz și DCV între GPIO7 și GND, la fiecare treaptă | Hz = frecvența afișată pe consolă; DCV ≈ 1,65 V la toate frecvențele | frecvența cerută / obținută / măsurată; DCV |
> | 2. Duty-ul | funcția % la 5 kHz, 10 kHz și 100 kHz (limita aparatului) | ≈ 50 % | cele trei valori |
> | 3. Prin convertor | USB jos; GPIO7 → LV1; LV → 3V3, HV → 5V, GND comun (masa întâi); USB sus; DCV pe HV1 la fiecare treaptă | curba „cu sondă” din calculator: 2,49 V scăzând spre ~0,5 V la 2 MHz | tabelul frecvență – medie |
> | 4. Problema inversă | cauți τ (în calculator) pentru care mediile prezise se potrivesc cu cele măsurate | câteva sute de ns | τ găsit; C total = τ / (Rp ∥ Rp) minus C_LV |
> | 5. Pull-up mai mic | USB jos; un rezistor de 4,7 kΩ de la HV1 la 5V (în paralel cu cel de pe modul); repeți testul 3 | mediile scad mai încet: τ ~25 % mai mic | tabelul; noul τ |
> | 6. Sarcina | generatorul oprit (USB jos, GPIO7 desfăcut); un rezistor de 10 kΩ de la HV1 la GND; USB sus; DCV pe HV1 | ≈ 2,5 V (divizor) | V; apoi cu 1 kΩ: ≈ 0,45 V |
> | 7. Conflictul, limitat | USB jos; LV1 → 1 kΩ → 3V3 (un „1” activ cu rezistor serie); HV1 → GND printr-un fir; USB sus; mA în serie cu firul de la HV1 | ≈ (3,3 − 0,7) / 1 kΩ + 0,5 mA ≈ 3 mA: curentul trece prin diodă, deși canalul e închis | curentul; V pe LV1 |

::: danger ⚠️ Capcană

Testul 7 e singurul în care provoci intenționat un conflict, și e sigur doar cu rezistorul de 1 kΩ în serie: curentul e limitat la câțiva miliamperi și puterea pe rezistor la ~7 mW. **Fără rezistor** nu îl faci. La testul 3, dacă media pe HV1 nu scade deloc nici la 2 MHz, verifici întâi cu funcția Hz că semnalul chiar ajunge pe HV1 (poate convertorul nu e alimentat).

:::

::: info 🧠 Testul 1 e controlul

Fără convertor, media pe GPIO7 trebuie să fie ~1,65 V la toate frecvențele: ieșirea push-pull a ESP32 are fronturi de nanosecunde. Dacă vezi deja aici o scădere, ea vine din sondă și din aparat, nu din convertor, și o scazi din rezultatele testului 3. E proba martor dintr-un experiment: fără ea, nu știi ce parte a efectului aparține obiectului studiat.

:::

## Capitolul 9: Unghiul QA {#capitolul-9}

#### 🕵️ Ochiul de Tester

- **Specificația descrie un caz, nu bancul tău.** „Suportă 400 kHz” e adevărat pentru o anumită capacitate. Pe montajul tău, limita iese din măsurare și din model. La fel, performanța declarată a unui API e un punct de plecare, nu un rezultat de test.
- **Măsurarea indirectă e legitimă, dacă îi știi modelul.** Media pe DCV nu vede un front, dar, împreună cu formula, îți dă τ. Multe teste software măsoară indirect (latența din loguri, încărcarea din metrici agregate): rezultatul e bun cât timp modelul care leagă măsura de mărime e corect.
- **Proba martor.** Generatorul măsurat fără convertor separă efectul convertorului de cel al instrumentului. În testarea de performanță: rulezi întâi scenariul fără sistemul testat (doar clientul și rețeaua), ca să știi baza.
- **Limitele de margine ale sarcinii.** Un canal care merge cu o intrare CMOS pică cu un rezistor de 10 kΩ spre masă. Testele de margine se fac și pe sarcină, nu doar pe viteză: ce se leagă pe ieșire e parte din condițiile testului.
- **Plasa de siguranță nu e o reparație.** Rezistorul serie limitează curentul de conflict, dar conflictul rămâne un defect de protocol. La fel, un retry sau un timeout în client nu repară un server care răspunde greșit; doar îl face suportabil.
- **Alegerea uneltei după problemă.** Nu există convertorul „cel mai bun”, ci cel potrivit semnalului. E aceeași judecată ca alegerea între un test unitar, unul de contract și unul E2E: fiecare răspunde la altă întrebare, cu alt cost.

## Capitolul 10: Recapitulare și verificare 🎯 {#capitolul-10}

### 10.1 Recapitulare

| Concept | Analogia | Regula / Formula | Unde |
|---|---|---|---|
| Fronturi asimetrice | găleata răsturnată și furtunul | coborâre activă, urcare prin Rp | [Capitolul 1](#capitolul-1) |
| τ al canalului | — | τ = (Rp_LV ∥ Rp_HV) · (C_LV + C_HV); 10 kΩ, 15 pF → 150 ns | [Capitolul 1](#capitolul-1) |
| Timpul până la prag | — | t = τ · ln(V_DD / (V_DD − V_IH)); 181 ns la 3,5 V | [Capitolul 3](#capitolul-3) |
| Frecvența maximă | liftul chemat înapoi | f_max ≈ 1 / (2 · marjă · t_IH); ~0,9 MHz | [Capitolul 3](#capitolul-3) |
| I²C | — | t_r = 0,847 · τ; ≤ 300 ns la 400 kHz | [Capitolul 3](#capitolul-3) |
| Media pe DCV | ceasul gării | scade când frontul mănâncă din „1” | [Capitolul 3](#capitolul-3) |
| Capacitatea sondei | termometrul care răcește ceaiul | +80 pF (ilustrativ): τ de 3–4 ori mai mare | [Capitolul 1](#capitolul-1) |
| Problema inversă | — | din medii măsurate afli τ și C | [Capitolul 3](#capitolul-3) |
| Sarcina pe HV | picurătorul și paharul găurit | V = 5 · R_s / (Rp + R_s); pull-up-ul nu e sursă | [Capitolul 4](#capitolul-4) |
| Conflictul | siguranța de pe tablou | I ≈ 2,6 V / (R_out + R_serie); 1 kΩ → 2,5 mA | [Capitolul 5](#capitolul-5) |
| Tipuri de convertoare | puntea, podul cu semafor, feribotul, vadul | alegi după sens, viteză și tip de ieșire | [Capitolul 1](#capitolul-1) |

### 10.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. De ce coborârea unei linii prin convertor e mult mai rapidă decât urcarea? [→ răspuns](#raspuns-1)

2\. Calculează τ pentru 4,7 kΩ pe fiecare parte și 20 pF pe fiecare nod. [→ răspuns](#raspuns-2)

3\. Cu τ = 94 ns, cât durează urcarea până la 3,5 V pe partea de 5 V? [→ răspuns](#raspuns-3)

4\. Cu τ = 150 ns, trece canalul cerința I²C de 400 kHz? Dar cu 100 pF pe fiecare parte? [→ răspuns](#raspuns-4)

5\. De ce media semnalului pe HV1, măsurată pe DCV, scade la frecvențe mari? [→ răspuns](#raspuns-5)

6\. Ce efect are sonda aparatului pusă pe HV1 și cum îl separi? [→ răspuns](#raspuns-6)

7\. Pe HV1 legi un rezistor de 22 kΩ spre masă. Ce „1” rezultă cu Rp = 10 kΩ? Îl citește o intrare CMOS de 5 V? [→ răspuns](#raspuns-7)

8\. De ce nu aprinzi un LED direct de pe HV1? [→ răspuns](#raspuns-8)

9\. Ce curent de conflict apare cu un rezistor serie de 470 Ω, dacă cele două ieșiri au câte 25 Ω? [→ răspuns](#raspuns-9)

10\. Pentru LED-uri adresabile WS2812 alimentate la 5 V, ce convertor alegi și de ce? [→ răspuns](#raspuns-10)

11\. De ce un convertor activ ca TXS0108E poate funcționa prost cu pull-up-uri externe puternice? [→ răspuns](#raspuns-11)

12\. La ce servește testul generatorului fără convertor (testul 1)? [→ răspuns](#raspuns-12)

### 10.3 Ce urmează

În [Sesiunea 32: Practic: bucla prin convertor, condusă de firmware și verificată automat](/ro/sessions/embedded-hil/session-32) folosești direct ce ai învățat aici.

## Capitolul Bonus: Ce vede un receptor când semnalul se mișcă 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Sesiunea trece de la convertorul „în repaus” la convertorul în mișcare: fronturi, timp de urcare, frecvență maximă. Un circuit care trece toate verificările statice poate cădea dinamic, iar un semnal parazit rapid poate arăta, pentru un receptor care decide doar după prag, exact ca unul valid. Primul incident e o legătură radio verificată fără dinamica reală a zborului, al doilea un semnal parazit pe care receptorul unui circuit de cale ferată l-a crezut adevărat.
:::

### B.1 Huygens: legătura radio care nu suporta deplasarea Doppler (2000–2005)

Sonda europeană Huygens urma să coboare cu parașuta în atmosfera lui Titan, iar datele ei trebuiau primite de nava Cassini, care trecea pe deasupra, și transmise apoi spre Pământ. Pentru că cele două nave se mișcă rapid una față de alta, frecvența semnalului primit de Cassini e deplasată față de cea emisă: efectul **Doppler**.

În februarie 2000, cu nava deja în drum spre Saturn, inginerul ESOC Boris Smeds a obținut un test în care stațiile de la sol ale NASA trimiteau spre Cassini un semnal care imita condițiile coborârii. Testul fusese **respins inițial ca inutil și prea complicat**. A arătat că receptorul de pe Cassini, din cauza unor **parametri aleși nepotrivit în firmware-ul lui**, nu ar fi recunoscut datele sondei la deplasarea Doppler din planul de zbor.

Firmware-ul nu mai putea fi schimbat. Grupul de lucru comun ESA–NASA (Huygens Recovery Task Force) a schimbat geometria: Cassini urma să treacă la zeci de mii de kilometri deasupra lui Titan (60 000 km după ESA, ~65 000 km după JPL), în loc de ~1 200 km, ca să reducă deplasarea Doppler, iar coborârea a fost mutată cu șapte săptămâni, pe 14 ianuarie 2005. Modificarea a consumat o parte din rezerva de combustibil a lui Cassini.

**Legătura cu sesiunea:** frecvența maximă a unui canal (Capitolul 2) și măsurarea vitezei (Capitolul 3). O legătură verificată static poate cădea la viteză, iar limita nu e a unei piese, ci a combinației: acolo, receptor plus geometria zborului; la tine, convertor plus pull-up-uri plus capacitățile nodurilor.

**Lecția pentru tester:** Testează în condițiile dinamice în care va lucra sistemul (viteza, frecvența, variațiile reale), nu doar în cele nominale. Și ține minte că testul respins la început ca „prea complicat” a fost cel care a salvat misiunea.

*Surse:* [ESA, „Modest hero sparks team response” (12 ianuarie 2005)](https://www.esa.int/articles/about-us/directorates/operations/modest-hero-sparks-team-response); [NASA JPL, „Europe and NASA Set New Cassini-Huygens Plan” (29 iunie 2001)](https://www.jpl.nasa.gov/news/europe-and-nasa-set-new-cassini-huygens-plan); [ESA/NASA, „Huygens Recovery Task Force (HRTF) Final Report” (2001)](https://descanso.jpl.nasa.gov/sreports/pdf/HUY-RP-12241_issue_1.pdf)

### B.2 Fort Totten: un semnal parazit care arăta ca unul valid (22 iunie 2009)

Pe 22 iunie 2009, pe linia roșie a metroului din Washington, trenul 112 a lovit din spate trenul 214, oprit înainte de stația Fort Totten. Nouă oameni au murit, inclusiv operatorul trenului 112, iar 52 au fost transportați la spital.

Sistemul automat de control detectează trenurile prin **circuite de cale**: un emițător trimite un semnal prin șine, iar roțile unui tren scurtcircuitează șinele, așa că receptorul nu mai primește semnalul și sectorul apare ocupat. NTSB a găsit că în modulele acestor circuite apărea o **oscilație parazită** care crea un **semnal fals ce imita semnalul valid**. Receptorul „vedea” semnal deși trenul 214 era pe șine; sectorul apărea liber, iar trenul 112 primea comenzi de viteză până la impact.

NTSB a mai găsit că după două evenimente aproape identice din 2005, lângă stația Rosslyn, operatorul dezvoltase un **test îmbunătățit de verificare** a circuitelor de cale, care ar fi găsit circuitul defect; testul nu fusese însă adoptat în toată rețeaua, iar niciunul dintre tehnicienii intervievați nu îl cunoștea. Producătorul nu oferise un plan de întreținere care să detecteze astfel de semnale false pe durata de viață a modulelor.

**Legătura cu sesiunea:** fronturile și frecvența (Capitolele 1–3) și testul de control (Capitolul 8). O oscilație parazită e un fenomen rapid, invizibil la o verificare în curent continuu; un receptor care decide doar după prag consideră „valid” orice semnal peste prag.

**Lecția pentru tester:** Un oracol bazat pe prag nu deosebește un semnal adevărat de unul parazit care trece pragul. Testează și cazul în care semnalul **trebuie să lipsească** (aici, sectorul ocupat), uită-te la forma semnalului, nu doar la prezența lui, și rulează efectiv testul de verificare: o procedură care există doar într-un buletin tehnic nu protejează pe nimeni.

*Surse:* [NTSB, „Collision of Two WMATA Metrorail Trains Near Fort Totten Station” (RAR-10/02, 2010)](https://www.ntsb.gov/investigations/AccidentReports/Reports/RAR1002.pdf); [NTSB, pagina investigației DCA09MR007](https://www.ntsb.gov/investigations/Pages/DCA09MR007.aspx)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*De ce coborârea unei linii prin convertor e mult mai rapidă decât urcarea?*

Coborârea e făcută activ de pinul care trage în jos, prin canalul deschis. Urcarea e făcută doar de pull-up-uri, care încarcă capacitățile nodurilor.

### A.2 Întrebarea 2 {#raspuns-2}

*Calculează τ pentru 4,7 kΩ pe fiecare parte și 20 pF pe fiecare nod.*

Rp ∥ Rp = 2,35 kΩ; C = 40 pF; τ = 2,35 kΩ × 40 pF ≈ **94 ns**.

### A.3 Întrebarea 3 {#raspuns-3}

*Cu τ = 94 ns, cât durează urcarea până la 3,5 V pe partea de 5 V?*

t = 94 × ln(5 / 1,5) ≈ 94 × 1,20 ≈ **113 ns**.

### A.4 Întrebarea 4 {#raspuns-4}

*Cu τ = 150 ns, trece canalul cerința I²C de 400 kHz? Dar cu 100 pF pe fiecare parte?*

t_r = 0,847 × 150 ≈ 127 ns: **da** (≤ 300 ns). Cu 100 pF pe parte, τ = 5 kΩ × 230 pF = 1,15 µs și t_r ≈ 974 ns: **nu**.

### A.5 Întrebarea 5 {#raspuns-5}

*De ce media semnalului pe HV1, măsurată pe DCV, scade la frecvențe mari?*

Frontul de urcare durează un timp fix; la frecvențe mari ocupă o parte tot mai mare din jumătatea de perioadă cu „1”, deci aria (și media) scade.

### A.6 Întrebarea 6 {#raspuns-6}

*Ce efect are sonda aparatului pusă pe HV1 și cum îl separi?*

Adaugă capacitate nodului și mărește τ. Îl separi cu proba martor (generatorul măsurat fără convertor) și estimând C total din măsurători (problema inversă).

### A.7 Întrebarea 7 {#raspuns-7}

*Pe HV1 legi un rezistor de 22 kΩ spre masă. Ce „1” rezultă cu Rp = 10 kΩ? Îl citește o intrare CMOS de 5 V?*

V = 5 × 22 / 32 ≈ **3,44 V**: sub 3,5 V, deci **nu sigur**.

### A.8 Întrebarea 8 {#raspuns-8}

*De ce nu aprinzi un LED direct de pe HV1?*

„1”-ul vine doar prin pull-up-ul de 10 kΩ: LED-ul ar primi ~0,3 mA, iar tensiunea pe linie ar scădea la ~2,3 V. Pull-up-ul nu e o sursă; sarcinile se comandă prin tranzistor (Modulul 6).

### A.9 Întrebarea 9 {#raspuns-9}

*Ce curent de conflict apare cu un rezistor serie de 470 Ω, dacă cele două ieșiri au câte 25 Ω?*

I ≈ 2,6 / (50 + 470) ≈ **5 mA**.

### A.10 Întrebarea 10 {#raspuns-10}

*Pentru LED-uri adresabile WS2812 alimentate la 5 V, ce convertor alegi și de ce?*

Un buffer unidirecțional de tipul 74HCT: semnalul are temporizări precise la ~800 kHz, iar canalul cu MOSFET e prea lent la urcare; intrarea TTL citește corect „1”-ul de 3,3 V.

### A.11 Întrebarea 11 {#raspuns-11}

*De ce un convertor activ ca TXS0108E poate funcționa prost cu pull-up-uri externe puternice?*

Acceleratoarele lui de front presupun linii ușor de condus; o sarcină sau un pull-up puternic se „luptă” cu ele și pot apărea oscilații sau fronturi duble. Limitele exacte sunt în fișă.

### A.12 Întrebarea 12 {#raspuns-12}

*La ce servește testul generatorului fără convertor (testul 1)?*

E proba martor: arată cât din scăderea mediei vine din aparat și sondă, ca să nu fie atribuită convertorului.

---

- ⬅️ [Sesiunea 30: Problema nivelurilor și convertorul bidirecțional cu MOSFET](/ro/sessions/embedded-hil/session-30)
- ➡️ **Sesiunea următoare:** [Sesiunea 32: Practic: bucla prin convertor, condusă de firmware și verificată automat](/ro/sessions/embedded-hil/session-32)
