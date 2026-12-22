---
title: "Sesiunea 26: GPIO din firmware: butonul, pull-up-ul intern, vibrația contactelor și întreruperile"
description: "configurezi complet un pin de intrare cu gpio_config și verifici configurația citind-o înapoi; calculezi pull-up-ul echivalent (extern ∥ intern) și îl deos"
---

# Sesiunea 26: GPIO din firmware: butonul, pull-up-ul intern, vibrația contactelor și întreruperile

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-26.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-26-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_4_ESP32S3.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 4 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- configurezi complet un pin de intrare cu **gpio_config** și verifici configurația citind-o înapoi;
- calculezi pull-up-ul echivalent (extern ∥ intern) și îl deosebești prin curent;
- explici **vibrația contactelor** și o filtrezi prin numărare (debouncing);
- compari **interogarea periodică** (polling) cu **întreruperile** (ISR) și știi ce are voie să facă o rutină de întrerupere;
- eviți capcana `pdMS_TO_TICKS(5) = 0` și folosești corect `volatile`;
- verifici butonul cu un script și un test „mutant” care trebuie să pice.
:::

::: tip 💾 Codul sesiunii
Proiectele din această sesiune (`buton_gpio6`) sunt în depozitul de cod al cursului: [folderul pe GitHub](https://github.com/gdatcu/embedded-hil-lab/tree/main/modul-4-esp32-s3/sesiunea-26) sau [arhiva ZIP](https://github.com/gdatcu/embedded-hil-lab/raw/main/arhive/embedded-hil-sesiunea-26.zip). Tot codul cursului: [github.com/gdatcu/embedded-hil-lab](https://github.com/gdatcu/embedded-hil-lab).
:::

În [Sesiunea 25](/ro/sessions/embedded-hil/session-25), placa a **scris** pe un pin (LED-ul pe GPIO5). Aici **citește** un pin: butonul din ramura B a montajului din [Sesiunea 23](/ro/sessions/embedded-hil/session-23), legat la GPIO6 prin jumperul J2. Pare mai simplu decât să aprinzi un LED, dar un buton real ascunde trei probleme: intrarea trebuie ținută într-o stare cunoscută (pull-up, [Sesiunea 21](/ro/sessions/embedded-hil/session-21)), contactul mecanic **vibrează** și produce mai multe fronturi la o singură apăsare, iar programul trebuie să afle de apăsare fie întrebând des, fie fiind anunțat. Capitolul le ia pe rând, cu un singur program care le arată pe toate.

> **📋 Sursa datelor**
>
> **Confirmat (documentația ESP-IDF v6.1.1, GPIO):** gpio_config() configurează într-un singur apel modul pinului, pull-up-ul și pull-down-ul intern și tipul de întrerupere, și **suprascrie tot ce era configurat înainte**; documentația recomandă să **nu te bazezi pe valorile implicite** din manualul tehnic, pentru că bootloader-ul sau codul de pornire le pot schimba înainte de app_main; gpio_dump_io_configuration() afișează configurația reală a pinilor (pull-up, intrare/ieșire, funcția); întreruperile pe pin se folosesc cu **gpio_install_isr_service()** și **gpio_isr_handler_add()**; rutinele de pin **nu mai trebuie marcate cu IRAM_ATTR**, decât dacă serviciul e instalat cu opțiunea ESP_INTR_FLAG_IRAM; ESP32-S3 are un **filtru hardware de impulsuri** pe fiecare pin, care elimină impulsurile mai scurte de **două perioade ale ceasului de eșantionare** (durata nu se poate configura); gpio_get_level() întoarce mereu 0 dacă pinul nu e configurat ca intrare; componenta necesară e **esp_driver_gpio**. GPIO6 e ADC1_CH5 și RTC_GPIO6 (tabelul de pini). Pull-up-ul intern e de **~45 kΩ** ([Sesiunea 21](/ro/sessions/embedded-hil/session-21)). **Ilustrativ:** durata și numărul de vibrații ale butonului (depind de butonul tău; le măsori chiar cu programul din capitol), timpii de percepție, histogramele. Programul C se compilează fără erori și fără avertismente cu ESP-IDF v6.1.1 pentru esp32s3 (verificat automat pe GitHub Actions, la fiecare modificare a codului); scriptul Python a fost verificat pe date simulate. Pe placa reală nu a rulat încă.

**🆕 Concepte noi:** configurarea completă a unui pin (gpio_config) · citirea nivelului (gpio_get_level) · pull-up-ul intern activat din program și combinarea lui cu cel extern · configurarea explicită vs valorile implicite · verificarea configurației (gpio_dump_io_configuration) · vibrația contactelor (bounce) · interogarea periodică (polling) și impulsurile ratate · filtrul prin numărare (debouncing) și compromisul prag–latență · capcana unei perioade mai mici decât tick-ul · filtrul RC și filtrul hardware de impulsuri · întreruperea și rutina ei (ISR) · ce e interzis într-o rutină de întrerupere · variabila partajată și cuvântul volatile · împărțirea muncii între întrerupere și sarcină · testul care trebuie să pice (mutația)

> 💡 Știai că? Această sesiune este **Capitolul 4.3** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

---

**📘 Partea A — Pinul ca intrare**

## Capitolul 1: Montajul: J2 se închide {#capitolul-1}

![Fig. 1 — Trei configurații ale butonului pe GPIO6: doar pull-up-ul extern, extern și intern în paralel, doar cel intern (J2 închis în toate)](/images/sessions/embedded-hil/m4/fig150_pullup.png)
<span class="image-caption">**Fig. 1** — Trei configurații ale butonului pe GPIO6: doar pull-up-ul extern, extern și intern în paralel, doar cel intern (J2 închis în toate)</span>

Până acum, J2 a stat deschis: nodul butonului (TP3) nu era legat la placă, iar în [Sesiunea 23](/ro/sessions/embedded-hil/session-23) i-ai măsurat valorile cu UT139C. Acum îl închizi, cu ordinea de lucru din [Sesiunea 25](/ro/sessions/embedded-hil/session-25):

- scrii întâi în placă **programul din acest capitol** (cu J2 încă deschis): pinul GPIO6 devine o intrare configurată, nu rămâne în ce stare l-a lăsat programul anterior;
- deconectezi USB-ul, închizi J2, verifici cu bipul că J2 duce de la TP3 la pinul GPIO6 (și nu la vecinii lui);
- reconectezi USB-ul și deschizi monitorul.

::: tip 💡 Analogia QualiAdept: întâi instruiești portarul, apoi deschizi ușa

Nu deschizi ușa clădirii înainte să-i spui portarului ce are de făcut cu vizitatorii. Programul nou e instrucțiunea pentru portar (cum să trateze pinul), iar J2 e ușa. Invers, un vizitator ar putea intra într-o clădire în care portarul are încă instrucțiunile de ieri.

:::

## Capitolul 2: Configurarea completă: gpio_config {#capitolul-2}

În [Sesiunea 25](/ro/sessions/embedded-hil/session-25) ai configurat LED-ul cu două apeluri separate. Pentru buton folosești **gpio_config**, care primește toată configurația deodată, într-o structură: ce pini, ce mod (intrare), pull-up da sau nu, pull-down da sau nu, ce fel de întrerupere.

::: tip 💡 Analogia QualiAdept: formularul complet față de modificările pe rând

La bancă poți completa un singur formular cu toate datele contului, sau poți trimite zece cereri separate, fiecare cu o modificare. Formularul complet are un avantaj: știi exact starea finală. Are și un pericol: ce lași necompletat se consideră „nu”, chiar dacă înainte era „da”. gpio_config se comportă la fel: suprascrie tot ce era configurat pe pin.

:::

::: danger ⚠️ Nu te baza pe valorile implicite

Documentația ESP-IDF spune explicit că starea unui pin înainte de app_main poate fi schimbată de bootloader sau de codul de pornire, deci nu e cea din manual. Fiecare pin pe care îl folosești îl configurezi complet, în program: mod, pull-up, pull-down. E aceeași regulă ca la un test: nu presupui starea bazei de date, o pregătești tu în setup.

:::

### 2.1 Cine trage pinul în sus: trei configurații

Ai deja pe placă pull-up-ul extern de 10 kΩ. Pinul are și unul intern, de ~45 kΩ, pe care îl pornești din program (constanta PULLUP_INTERN). Dacă sunt pornite amândouă, lucrează **în paralel** ([Sesiunea 3](/ro/sessions/embedded-hil/session-3)):

```text
R_echiv = R_ext · R_int / (R_ext + R_int) = 10 × 45 / 55 ≈ 8,2 kΩ
```

| Configurația | R spre 3,3 V | TP3 eliberat, cu UT139C (10 MΩ) | Curent cu butonul apăsat |
|---|---|---|---|
| **A.** doar extern | 10 kΩ | 3,3 × 10 / 10,01 ≈ 3,297 V | 3,3 / 10 k = 0,33 mA |
| **B.** extern + intern | ≈ 8,2 kΩ | ≈ 3,297 V | 3,3 / 8,2 k ≈ 0,40 mA |
| **C.** doar intern (R_pu extern scos) | ≈ 45 kΩ | 3,3 × 10 / 10,045 ≈ 3,285 V | 3,3 / 45 k ≈ 0,07 mA |

Valorile de TP3 sunt calculate cu V(3V3) = 3,30 V; la tine pornești de la V(3V3) măsurat (predicția condiționată din [Sesiunea 23](/ro/sessions/embedded-hil/session-23)). Diferența dintre A și C, de ~12 mV, e de câteva ori incertitudinea aparatului (±(0,7 % + 3 digiți) ≈ ±26 mV, [Sesiunea 23](/ro/sessions/embedded-hil/session-23)): **probabil neconcludentă**. Aparatul nu poate deosebi sigur configurațiile prin tensiune. Le deosebește însă prin **curent** (secțiunea 10, testul 2).

::: tip 💡 Analogia QualiAdept: două arcuri la aceeași ușă

Pe o ușă poți monta un arc tare (10 kΩ) sau unul moale (45 kΩ). Dacă le montezi pe amândouă, trag împreună: ușa se închide puțin mai ferm decât cu arcul tare singur (8,2 kΩ). Cu ușa închisă (butonul liber), nu vezi diferența dintre ele. O simți doar când împingi ușa (butonul apăsat): efortul, adică curentul, e diferit.

:::

### 2.2 Verifici configurația pe care crezi că ai pus-o

ESP-IDF îți poate arăta configurația reală a pinului, așa cum a rămas în cip după toate apelurile. Adaugi temporar, după gpio_config, rândul:

```text
gpio_dump_io_configuration(stdout, (1ULL << 5) | (1ULL << 6));
```

Pe consolă apar, pentru GPIO5 și GPIO6: Pullup, Pulldown, InputEn, OutputEn și funcția pinului. Pentru GPIO6 aștepți InputEn: 1, OutputEn: 0 și Pullup: 0 sau 1, după PULLUP_INTERN.

::: info 🧠 Oracolul configurației

Programul spune ce ai cerut; dump-ul spune ce s-a întâmplat. Diferența dintre cele două e locul în care se ascund bugurile de configurare (un al doilea apel care a suprascris primul, o bibliotecă ce a preluat pinul). În testare e diferența dintre a verifica că ai trimis o cerere și a verifica starea rezultată în sistem.

:::

---

**📘 Partea B — Vibrația contactelor**

## Capitolul 3: O apăsare, mai multe fronturi {#capitolul-3}

![Fig. 2 — Vibrația contactelor: la apăsare și la eliberare, contactul se închide și se deschide de mai multe ori înainte să se stabilizeze (ilustrativ)](/images/sessions/embedded-hil/m4/fig151_bounce.png)
<span class="image-caption">**Fig. 2** — Vibrația contactelor: la apăsare și la eliberare, contactul se închide și se deschide de mai multe ori înainte să se stabilizeze (ilustrativ)</span>

În interiorul butonului, o lamelă metalică lovește un contact. Lamela e elastică: la impact **sare**, revine, sare din nou, de câteva ori, până se oprește. Fiecare săritură deschide și închide circuitul, deci pinul vede o rafală de fronturi în loc de unul singur. Fenomenul se numește **vibrația contactelor** (bounce) și durează de obicei de ordinul milisecundelor (ilustrativ: depinde de buton, de uzură și de cât de tare apeși). Se întâmplă și la eliberare.

::: tip 💡 Analogia QualiAdept: mingea scăpată pe podea

O minge scăpată pe podea nu se oprește la prima atingere: sare de câteva ori, din ce în ce mai puțin, apoi rămâne pe loc. Dacă ai număra „atingerile podelei”, ai număra cinci sau șase, deși ai scăpat-o o singură dată. Un program care numără fronturile butonului face exact această greșeală.

:::

::: danger ⚠️ Capcană

Simptomul tipic: apeși o dată și LED-ul se schimbă de două ori (deci pare că nu s-a schimbat), sau un contor crește cu trei. Nu e un bug de logică în program și nici un buton defect: e mecanica oricărui contact. Un program care citește butoane trebuie să o trateze întotdeauna.

:::

## Capitolul 4: Interogarea periodică (polling) {#capitolul-4}

![Fig. 3 — Sus: interogarea la fiecare 10 ms vede doar momentele bifate și poate rata un impuls scurt. Jos: întreruperea semnalează fiecare front](/images/sessions/embedded-hil/m4/fig152_polling_isr.png)
<span class="image-caption">**Fig. 3** — Sus: interogarea la fiecare 10 ms vede doar momentele bifate și poate rata un impuls scurt. Jos: întreruperea semnalează fiecare front</span>

Cel mai simplu mod de a citi un buton e să **întrebi des**: o dată la fiecare T milisecunde, citești nivelul pinului cu gpio_get_level. Programul nostru întreabă o dată la 10 ms (un tick, [Sesiunea 25](/ro/sessions/embedded-hil/session-25)). Două consecințe:

- **Întârzierea:** o apăsare e observată cel târziu după T. La 10 ms, nimeni nu o simte.
- **Impulsurile ratate:** un impuls mai scurt decât T poate cădea **între** două citiri și nu e văzut niciodată (figura de sus). Pentru un buton apăsat de un om (zeci sau sute de ms) nu contează; pentru un semnal electric scurt, contează enorm.

::: tip 💡 Analogia QualiAdept: verificatul cutiei poștale

Dacă verifici cutia poștală o dată pe zi, o scrisoare ajunge la tine cu cel mult o zi întârziere. Dar dacă cineva lasă un bilet și îl ia înapoi după o oră, nu-l vezi niciodată. Interogarea periodică vede doar ce rămâne în cutie suficient de mult timp.

:::

::: details 🔬 Pentru curioși: legătura cu analizorul logic

Regula „vezi doar ce durează mai mult decât intervalul dintre citiri” e începutul teoriei eșantionării. În Modulul 7, analizorul logic citește pinul de milioane de ori pe secundă (până la 24 MHz) și vei învăța exact cât de des trebuie eșantionat un semnal ca să nu pierzi nimic (teorema lui Nyquist).

:::

## Capitolul 5: Filtrul prin numărare (debouncing) {#capitolul-5}

![Fig. 4 — Filtrul prin numărare: o citire diferită izolată e ignorată; starea se schimbă abia după PRAG citiri consecutive diferite](/images/sessions/embedded-hil/m4/fig153_debounce.png)
<span class="image-caption">**Fig. 4** — Filtrul prin numărare: o citire diferită izolată e ignorată; starea se schimbă abia după PRAG citiri consecutive diferite</span>

Ideea filtrului: nu crezi o schimbare de stare la prima citire. O crezi abia când ai văzut **aceeași valoare nouă de mai multe ori la rând**. Programul ține:

- **stabil:** starea în care a decis că e butonul;
- **contor:** de câte ori la rând a citit o valoare diferită de stabil.

La fiecare citire: dacă valoarea brută e egală cu stabil, contorul se resetează (vibrația a revenit). Dacă e diferită, contorul crește; la PRAG, starea stabilă se schimbă. Cu PRAG = 3 și o citire la 10 ms, o schimbare e confirmată după:

```text
t_confirmare ≈ PRAG · T = 3 × 10 ms = 30 ms
```

Mai precis, între 30 și 40 ms de la prima citire stabilă, după unde cade apăsarea între două citiri.

::: tip 💡 Analogia QualiAdept: trei martori

Un judecător nu crede o acuzație pe baza unui singur martor nervos. Cere trei martori care spun același lucru, unul după altul. Un martor care spune altceva întrerupe șirul, iar numărătoarea reîncepe. PRAG e numărul de martori ceruți.

:::

### 5.1 Compromisul: prag mic, prag mare

| PRAG (cu T = 10 ms) | t_confirmare | Riscul |
|---|---|---|
| 1 | 10 ms | nu filtrează nimic: o vibrație mai lungă de un tick poate da o apăsare dublă |
| 3 | 30 ms | compromisul uzual: vibrațiile tipice sunt mai scurte, iar întârzierea nu se simte |
| 20 | 200 ms | filtrează orice, dar butonul pare „leneș”; apăsările foarte scurte pot fi ratate de tot |

E același compromis ca la filtrul RC din [Sesiunea 21](/ro/sessions/embedded-hil/session-21) (amortizorul): cu cât netezești mai mult, cu atât reacționezi mai încet. Valoarea potrivită o alegi **după** ce măsori cât vibrează butonul tău (secțiunea 10, testul 3), nu după o regulă generală.

### 5.2 Capcana: perioada mai mică decât tick-ul

Pare tentant să citești mai des, de exemplu la 5 ms. Cu tick-ul la 100 Hz (10 ms), **pdMS_TO_TICKS(5) dă 0**: împărțirea cu rest la tick-uri întregi rotunjește în jos. vTaskDelay(0) nu adoarme sarcina, doar o lasă la coadă după sarcinile de aceeași prioritate. Sarcina ta rulează aproape continuu, sarcina de repaus (idle) nu mai primește timp, iar **watchdog-ul de sarcini** începe să scrie avertismente pe consolă sau resetează placa ([Sesiunea 25](/ro/sessions/embedded-hil/session-25)).

::: tip 💡 Analogia QualiAdept: autobuzul la fiecare 10 minute

Dacă stația are un autobuz la fiecare 10 minute și tu vrei să pleci „peste 5 minute”, orarul nu are o asemenea plecare. Programul nu așteaptă jumătate de autobuz: pleacă imediat, apoi iar imediat, la nesfârșit, și blochează stația pentru ceilalți.

:::

::: danger ⚠️ Capcană

Dacă ai nevoie de citiri mai dese decât tick-ul: fie mărești frecvența tick-ului în menuconfig (de exemplu 1 000 Hz, cu un cost mic de procesor), fie folosești un timer hardware (esp_timer), fie te bazezi pe întreruperi (Partea C). Nu reduci perioada sub tick „ca să meargă mai repede”.

:::

### 5.3 Filtre în hardware

| Filtrul | Cum lucrează | Pentru ce e bun |
|---|---|---|
| **filtrul RC** ([Sesiunea 21](/ro/sessions/embedded-hil/session-21), [Sesiunea 22](/ro/sessions/embedded-hil/session-22)) | un condensator de 100 nF între GPIO6 și GND; cu pull-up-ul de 10 kΩ, τ = R · C = 10 kΩ × 100 nF = 1 ms: nodul nu mai poate urca și coborî brusc | netezește vibrațiile rapide înainte să ajungă la pin; un front de urcare de ~1,4 ms (1,39 · R · C) nu deranjează un buton |
| **filtrul hardware de impulsuri** al ESP32-S3 | elimină impulsurile mai scurte de două perioade ale ceasului de eșantionare (de ordinul nanosecundelor) | paraziți electrici foarte scurți ([Sesiunea 22](/ro/sessions/embedded-hil/session-22)); **prea scurt** pentru vibrația mecanică, care durează milisecunde |

::: info 🧠 Unde pui filtrul

Filtrul software se schimbă dintr-un rând de cod, dar consumă timp de procesor și lasă fronturile brute să ajungă la întrerupere. Filtrul RC nu costă cod, dar trebuie montat și schimbă fronturile (le face lente). Filtrul hardware de impulsuri e gratuit, dar e făcut pentru alt fenomen. Alegerea depinde de ce trebuie să vadă restul sistemului.

:::

---

**📘 Partea C — Întreruperile**

## Capitolul 6: Întreruperea: hardware-ul te anunță {#capitolul-6}

Interogarea înseamnă că programul întreabă. **Întreruperea** înseamnă că pinul anunță: la fiecare front (descendent, ascendent sau ambele, după configurare), hardware-ul **oprește** ce rulează procesorul, execută o funcție scurtă scrisă de tine, numită **rutina de întrerupere (ISR)**, apoi revine exact unde a rămas.

::: tip 💡 Analogia QualiAdept: soneria față de privitul pe fereastră

Poți afla că a venit cineva uitându-te pe fereastră la fiecare câteva minute (interogarea), sau punând o sonerie (întreruperea). Cu soneria nu ratezi niciun vizitator și nu pierzi timp la fereastră. Dar dacă un copil apasă soneria de 30 de ori la rând (vibrația), alergi la ușă de 30 de ori.

:::

În programul nostru, întreruperea e configurată pe **ambele fronturi** (GPIO_INTR_ANYEDGE), iar rutina doar crește un contor. Nu o folosim ca să detecteze apăsarea (asta face filtrul prin numărare), ci ca să **numere vibrațiile**: diferența dintre fronturile brute și apăsările confirmate îți arată cât vibrează butonul tău.

### 6.1 Ce e voie într-o rutină de întrerupere

![Fig. 5 — Împărțirea muncii: rutina de întrerupere doar notează evenimentul, sarcina face restul](/images/sessions/embedded-hil/m4/fig154_isr_task.png)
<span class="image-caption">**Fig. 5** — Împărțirea muncii: rutina de întrerupere doar notează evenimentul, sarcina face restul</span>

Rutina de întrerupere întrerupe **orice**: inclusiv sarcina Wi-Fi și chiar alte operații sensibile. De aceea are reguli stricte:

| Voie | Nu e voie | De ce |
|---|---|---|
| să crești un contor, să notezi un moment, să pui un mesaj într-o coadă FreeRTOS (cu funcțiile „FromISR”) | printf, ESP_LOGI, vTaskDelay, calcule lungi, așteptări | cât rulează rutina, tot restul stă; o rutină lentă strică temporizarea întregului sistem |
| să fie de ordinul microsecundelor | să depindă de lucruri care pot bloca | o rutină nu poate „aștepta”: nu are cine s-o trezească |

::: tip 💡 Analogia QualiAdept: telefonul la birou în timpul unei ședințe

Când sună telefonul în timpul ședinței, răspunzi, notezi pe un bilețel „sună Ion, ceva urgent” și închizi în zece secunde. Nu discuți problema acum: ședința așteaptă. După ședință, citești bilețelul și rezolvi. Rutina de întrerupere scrie bilețelul; sarcina ta îl citește și rezolvă.

:::

### 6.2 Variabila partajată: volatile

Contorul s_fronturi e scris de rutina de întrerupere și citit de sarcină. E declarat **volatile**: îi spune compilatorului că valoarea se poate schimba „pe la spate”, din afara codului pe care îl vede, deci trebuie citită din memorie de fiecare dată, nu ținută într-un registru.

::: tip 💡 Analogia QualiAdept: tabla din hol

Dacă ai copiat pe hârtie scorul de pe tabla din hol, poți să tot citești hârtia, dar scorul de pe tablă s-a schimbat între timp. volatile înseamnă „nu te uita pe copie, du-te de fiecare dată la tablă”.

:::

::: details 🔬 Pentru curioși: când volatile nu ajunge

volatile garantează că valoarea e citită proaspăt, nu că o operație de citire-modificare-scriere e indivizibilă. Aici e suficient: un singur loc scrie (rutina), un singur loc citește, iar o valoare de 32 de biți se citește dintr-o bucată. Dacă și sarcina ar modifica s_fronturi, sau dacă ai avea o structură cu mai multe câmpuri, ai nevoie de o **secțiune critică** (portENTER_CRITICAL) sau de o coadă FreeRTOS. Cu două nuclee, problema devine reală, nu teoretică.

:::

::: danger ⚠️ Capcană

În versiunile mai vechi de ESP-IDF, rutinele de pin trebuiau marcate cu IRAM_ATTR (plasate în memoria internă rapidă). Documentația actuală spune că nu mai e nevoie, decât dacă instalezi serviciul cu ESP_INTR_FLAG_IRAM. Dacă vezi IRAM_ATTR în exemple vechi, știi de unde vine.

:::

---

**📘 Partea D — Programul și bancul**

## Capitolul 7: Programul {#capitolul-7}

Programul face trei lucruri: configurează LED-ul (GPIO5) și butonul (GPIO6, cu sau fără pull-up intern), numără în întrerupere toate fronturile brute și, la fiecare 10 ms, aplică filtrul prin numărare. La fiecare apăsare confirmată schimbă starea LED-ului, iar la fiecare schimbare de stare confirmată scrie pe consolă o linie **BTN,apăsări,stare,fronturi,timp_µs**. Copiabil, în main/main.c:

```text
#include <stdio.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "driver/gpio.h"
#include "esp_timer.h"

#define LED_GPIO        GPIO_NUM_5   // ramura A (4.2)
#define BTN_GPIO        GPIO_NUM_6   // ramura B, prin J2
#define PULLUP_INTERN   0            // 0 = doar R_pu extern (10 k); 1 = si cel intern (~45 k)
#define PERIOADA_MS     10           // o citire la fiecare tick (100 Hz -> 10 ms)
#define PRAG            3            // 3 citiri identice consecutive = 30 ms

static volatile uint32_t s_fronturi = 0;   // scris in ISR, citit in task

static void isr_buton(void *arg)           // ruleaza la FIECARE front, foarte scurt
{
    s_fronturi++;
}

void app_main(void)
{
    gpio_config_t led = {
        .pin_bit_mask = 1ULL << LED_GPIO,
        .mode = GPIO_MODE_OUTPUT,
    };
    gpio_config(&led);

    gpio_config_t btn = {
        .pin_bit_mask = 1ULL << BTN_GPIO,
        .mode = GPIO_MODE_INPUT,
        .pull_up_en = PULLUP_INTERN ? GPIO_PULLUP_ENABLE : GPIO_PULLUP_DISABLE,
        .pull_down_en = GPIO_PULLDOWN_DISABLE,
        .intr_type = GPIO_INTR_ANYEDGE,          // ambele fronturi, ca sa numaram vibratia
    };
    gpio_config(&btn);
    gpio_install_isr_service(0);
    gpio_isr_handler_add(BTN_GPIO, isr_buton, NULL);

    int stabil = gpio_get_level(BTN_GPIO);       // starea de pornire, citita o data
    int contor = 0, led_on = 0;
    uint32_t apasari = 0;
    printf("START,%d,%d\n", stabil, PULLUP_INTERN);

    while (1) {
        int brut = gpio_get_level(BTN_GPIO);
        if (brut != stabil) {
            if (++contor >= PRAG) {              // aceeasi valoare noua de PRAG ori la rand
                stabil = brut;
                contor = 0;
                if (stabil == 0) {               // apasare confirmata (pull-up: apasat = 0)
                    apasari++;
                    led_on = !led_on;
                    gpio_set_level(LED_GPIO, led_on);
                }
                printf("BTN,%lu,%d,%lu,%lld\n", (unsigned long)apasari, stabil,
                       (unsigned long)s_fronturi, (long long)esp_timer_get_time());
            }
        } else {
            contor = 0;                          // vibratie: o citire izolata se ignora
        }
        vTaskDelay(pdMS_TO_TICKS(PERIOADA_MS));
    }
}
```

Fișierele de proiect sunt cele din [Sesiunea 25](/ro/sessions/embedded-hil/session-25), cu alt nume de proiect:

*CMakeLists.txt (rădăcina proiectului buton_gpio6):*

```text
cmake_minimum_required(VERSION 3.16)
include($ENV{IDF_PATH}/tools/cmake/project.cmake)
project(buton_gpio6)
```

*main/CMakeLists.txt:*

```text
idf_component_register(SRCS "main.c"
                       INCLUDE_DIRS "."
                       REQUIRES esp_driver_gpio esp_timer)
```

| Rândul | Ce face | Analogia |
|---|---|---|
| .pull_up_en = PULLUP_INTERN ? … : … | pornește sau oprește pull-up-ul intern după constanta de sus | al doilea arc la ușă, montat sau nu |
| .intr_type = GPIO_INTR_ANYEDGE | întrerupere la fiecare front, în ambele sensuri | soneria care sună și la apăsare, și la eliberare |
| gpio_install_isr_service(0) | pornește serviciul care împarte întreruperile pe pini | centrala care știe ce sonerie a sunat |
| gpio_isr_handler_add(BTN_GPIO, isr_buton, NULL) | leagă rutina ta de pinul 6 | conectezi soneria de la ușa 6 la bilețelul tău |
| int stabil = gpio_get_level(BTN_GPIO) | starea de pornire, citită o dată | te uiți întâi dacă ușa e închisă sau deschisă |
| if (++contor >= PRAG) | confirmă schimbarea după PRAG citiri la rând | al treilea martor |
| else contor = 0 | o citire care revine la vechea stare anulează numărătoarea | un martor care spune altceva rupe șirul |

::: danger ⚠️ Programul nu verifică erorile

Ca să fie scurt, programul ignoră valorile întoarse de gpio_config și de serviciul de întreruperi. Într-un program real, fiecare apel se învelește în ESP_ERROR_CHECK(…), care oprește programul cu un mesaj clar dacă ceva nu merge. Îl introducem sistematic în [Sesiunea 28](/ro/sessions/embedded-hil/session-28), când programele devin teste.

:::

## Capitolul 8: Predicții {#capitolul-8}

| Mărime | Configurația A (PULLUP_INTERN = 0) | Configurația B (= 1) | Configurația C (R_pu scos, = 1) |
|---|---|---|---|
| TP3 eliberat (UT139C) | ≈ V(3V3) × 0,999 | la fel | ≈ V(3V3) × 0,9955 |
| TP3 apăsat | ≈ 0 V | ≈ 0 V | ≈ 0 V |
| curentul cu butonul apăsat | 0,33 mA | 0,40 mA | 0,07 mA |
| linia START la pornire | START,1,0 | START,1,1 | START,1,1 |
| apăsări confirmate la 10 apăsări | 10 | 10 | 10 |
| fronturi brute pe apăsare completă | ≥ 2; de obicei mai multe (vibrația) | la fel | la fel sau mai multe (nod mai „moale”, [Sesiunea 21](/ro/sessions/embedded-hil/session-21)) |

::: info 🧠 Firmware-ul confirmă fișa montajului

În [Sesiunea 23](/ro/sessions/embedded-hil/session-23) ai măsurat TP3 cu UT139C, fără program. Acum pinul GPIO6 citește același nod. Linia „START,1,…” spune că firmware-ul vede „1” acolo unde aparatul a văzut ~3,3 V. E prima comparație directă între fișa montajului și ce raportează placa: două oracole independente pentru același punct.

:::

## Capitolul 9: Scriptul de verificare {#capitolul-9}

Scriptul (copiabil, pyserial) îți cere să apeși butonul de 10 ori în 20 de secunde, citește liniile BTN și verifică: numărul de apăsări confirmate e exact 10, stările alternează (apăsat, eliberat, apăsat…), nicio stare nu durează mai puțin decât PRAG × T (30 ms). La final afișează câte fronturi brute a numărat întreruperea la fiecare apăsare completă.

```python
import time
import serial  # pyserial

PORT, BAUD = "COM5", 115200
N_APASARI = 10        # cate apasari faci tu in timpul testului
PRAG_MS = 30          # PRAG x PERIOADA_MS din main.c

def citeste(port, baud, durata_s):
    s = serial.Serial()
    s.port, s.baudrate, s.timeout = port, baud, 0.2
    s.dtr = s.rts = False                     # fara auto-reset (4.1)
    s.open()
    linii, t_fin = [], time.monotonic() + durata_s
    try:
        while time.monotonic() < t_fin:
            l = s.readline().decode(errors="replace").strip()
            if l.startswith("BTN,"):
                linii.append(l)
    finally:
        s.close()
    return linii

def analizeaza(linii, n_asteptat):
    ev = [l.split(",") for l in linii]
    apasari = [e for e in ev if e[2] == "0"]
    stari = [int(e[2]) for e in ev]
    alterneaza = all(a != b for a, b in zip(stari, stari[1:]))
    t_ms = [int(e[4]) / 1000 for e in ev]
    durate = [b - a for a, b in zip(t_ms, t_ms[1:])]           # cat a durat fiecare stare
    fronturi = [int(e[3]) for e in ev]
    pe_ciclu = [b - a for a, b in zip(fronturi[0::2], fronturi[2::2])]
    return {
        "apasari": len(apasari),
        "corect": len(apasari) == n_asteptat,
        "alterneaza": alterneaza,
        "durata_min_ms": min(durate) if durate else None,
        "fronturi_pe_apasare": pe_ciclu,
    }

if __name__ == "__main__":
    print(f"Apasa butonul de {N_APASARI} ori in urmatoarele 20 s ...")
    r = analizeaza(citeste(PORT, BAUD, 20), N_APASARI)
    for k, v in r.items():
        print(f"{k:>20}: {v}")
    ok = r["corect"] and r["alterneaza"] and (r["durata_min_ms"] or 0) >= PRAG_MS
    print("CONFORM" if ok else "NECONFORM / NECONCLUDENT: vezi detaliile de mai sus")
```

*Verificat pe date simulate: 10 apăsări, alternanță corectă, cea mai scurtă stare 130 ms, între 6 și 14 fronturi brute pe apăsare → CONFORM.*

![Fig. 6 — Cum poate arăta statistica vibrației unui buton: fronturile brute la fiecare apăsare completă (ilustrativ)](/images/sessions/embedded-hil/m4/fig155_statistica.png)
<span class="image-caption">**Fig. 6** — Cum poate arăta statistica vibrației unui buton: fronturile brute la fiecare apăsare completă (ilustrativ)</span>

## Capitolul 10: Pe banc {#capitolul-10}

> **🔧 Pe banc: predicții înainte de măsurare**
>
> | Test | Ce faci | Predicție (scrie-o înainte) | Ce notezi |
> |---|---|---|---|
> | 1. Pornirea | PULLUP_INTERN = 0; scrii programul cu J2 deschis; USB jos, închizi J2 (bip), USB sus, monitor | START,1,0; nicio linie BTN fără apăsare | linia START; eventual dump-ul configurației |
> | 2. Curentul | UT139C pe mA, în serie cu butonul (între buton și GND), butonul ținut apăsat; în A, B și C | 0,33 / 0,40 / 0,07 mA | cele trei curenți; R_int dedus din C: 3,3 V / I |
> | 3. Vibrația | scriptul: 10 apăsări normale, apoi 10 apăsări foarte scurte și ferme | 10 apăsări; fronturi brute pe apăsare ≥ 2, variabile | distribuția fronturilor; maximul |
> | 4. Testul care trebuie să pice | PRAG = 1, recompilezi, repeți testul 3 | uneori mai mult de 10 apăsări (apăsări duble) → scriptul raportează NECONFORM | de câte ori a picat din 3 rulări |
> | 5. Filtrul RC (dacă ai 100 nF) | PRAG = 1, condensator 100 nF între TP3 și GND, testul 3 | fronturile brute scad mult; apăsările duble dispar sau devin rare | fronturile pe apăsare, cu și fără condensator |
> | 6. Configurația C | scoți R_pu (USB jos), PULLUP_INTERN = 1, testul 3 | 10 apăsări; posibil ceva mai multe fronturi | comparația cu A |
> | 7. Capcana tick-ului | PERIOADA_MS = 5 (cu tick 100 Hz), compilezi, rulezi un minut | avertismente ale watchdog-ului de sarcini pe consolă sau repornire | mesajul exact; apoi revii la 10 |

::: danger ⚠️ Capcană

La testul 2, aparatul pe mA e pus **în serie** cu butonul, nu în paralel cu el: un fir de la buton la borna mA, unul de la COM la GND. Pus în paralel pe buton, aparatul (aproape un fir pe mA) „apasă” permanent butonul. După test, sonda roșie înapoi în V/Ω ([Sesiunea 23](/ro/sessions/embedded-hil/session-23)).

:::

::: info 🧠 De ce testul 4 contează cel mai mult

Scriptul a dat CONFORM cu PRAG = 3. Dar ar fi dat CONFORM și dacă nu verifica nimic. Ca să știi că testul chiar poate prinde problema pentru care a fost scris, strici intenționat programul (PRAG = 1) și verifici că testul pică. Dacă nu pică niciodată, nici măcar cu filtrul scos, testul e prea slab (sau butonul tău nu vibrează mai mult de 10 ms, ceea ce e tot o informație).

:::

## Capitolul 11: Unghiul QA {#capitolul-11}

#### 🕵️ Ochiul de Tester

- **Configurarea explicită e setup-ul testului.** Documentația spune să nu te bazezi pe valorile implicite ale pinilor. În teste, la fel: nu presupui starea mediului, o pregătești. Dump-ul configurației e o aserțiune asupra stării rezultate, nu asupra cererii trimise.
- **Debouncing = a nu crede primul semnal.** Filtrul prin numărare cere aceeași valoare de mai multe ori la rând. E ideea din spatele așteptărilor din testele automate (de exemplu Awaitility sau așteptările Playwright): nu verifici o singură dată, ci până când condiția e stabilă, cu o limită de timp. Iar compromisul e același: un prag prea mic dă rezultate instabile, unul prea mare face testele lente.
- **Interogare vs evenimente.** Polling-ul ratează ce e mai scurt decât intervalul lui; întreruperea vede tot, dar vede și zgomotul. La fel, un test care verifică periodic o stare poate rata o tranziție scurtă, iar un test care ascultă evenimente trebuie să filtreze duplicatele.
- **Testul mutant.** PRAG = 1 e o mutație: o modificare intenționată, care ar trebui să facă testul să pice. E principiul testării prin mutații (mutation testing): calitatea unui test se măsoară prin defectele pe care le prinde, nu prin faptul că trece.
- **Rutina de întrerupere e un handler de evenimente.** Se face rapid, notează și deleagă. Un handler lent (într-o interfață grafică sau într-un consumator de mesaje) blochează tot sistemul, exact ca o ISR care face printf.
- **Statistica, nu cazul unic.** Fronturile pe apăsare variază de la apăsare la apăsare. Pragul se alege din distribuție (maximul observat, plus marjă), nu dintr-o singură observație. La fel se aleg timeout-urile testelor: din distribuția timpilor reali.

## Capitolul 12: Recapitulare și verificare 🎯 {#capitolul-12}

### 12.1 Recapitulare

| Concept | Analogia | Regula / Formula | Unde |
|---|---|---|---|
| Ordinea de montaj | întâi instruiești portarul | programul nou, apoi J2 închis | [Capitolul 1](#capitolul-1) |
| gpio_config | formularul complet | suprascrie tot; configurezi explicit | [Capitolul 2](#capitolul-2) |
| Pull-up extern + intern | două arcuri la ușă | R = 10 ∥ 45 ≈ 8,2 kΩ; diferența se vede la curent | [Capitolul 7](#capitolul-7) |
| Dump-ul configurației | oracolul stării | ce s-a întâmplat, nu ce ai cerut | [Capitolul 2](#capitolul-2) |
| Vibrația contactelor | mingea scăpată pe podea | o apăsare → mai multe fronturi | [Capitolul 3](#capitolul-3) |
| Interogarea | cutia poștală | ratează ce e mai scurt decât T | [Capitolul 4](#capitolul-4) |
| Filtrul prin numărare | trei martori | t_confirmare ≈ PRAG · T | [Capitolul 5](#capitolul-5) |
| Perioada sub tick | jumătate de autobuz | pdMS_TO_TICKS(5) = 0 la 100 Hz → watchdog | [Capitolul 5](#capitolul-5) |
| Filtrul RC | amortizorul | τ = 10 kΩ × 100 nF = 1 ms | [Capitolul 5](#capitolul-5) |
| Filtrul hardware de impulsuri | — | nanosecunde: pentru paraziți, nu pentru vibrații | [Capitolul 5](#capitolul-5) |
| Întreruperea | soneria | vede fiecare front, inclusiv vibrația | [Capitolul 6](#capitolul-6) |
| ISR | bilețelul din ședință | scurtă; fără printf, fără vTaskDelay | [Capitolul 7](#capitolul-7) |
| volatile | tabla din hol | citești de fiecare dată din memorie | [Capitolul 6](#capitolul-6) |
| Testul mutant | — | PRAG = 1 trebuie să facă testul să pice | [Capitolul 2](#capitolul-2) |

### 12.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. De ce scrii programul nou în placă înainte să închizi J2? [→ răspuns](#raspuns-1)

2\. Ce se întâmplă cu pull-up-ul intern dacă apelezi gpio_config cu .pull_up_en necompletat? [→ răspuns](#raspuns-2)

3\. Calculează rezistența echivalentă a unui pull-up extern de 4,7 kΩ în paralel cu cel intern de 45 kΩ. [→ răspuns](#raspuns-3)

4\. De ce UT139C nu poate deosebi sigur configurațiile A și C măsurând tensiunea pe TP3? [→ răspuns](#raspuns-4)

5\. Cu butonul apăsat, în configurația C, citești 0,075 mA la 3,31 V. Cât e pull-up-ul intern? [→ răspuns](#raspuns-5)

6\. Ce este vibrația contactelor și de ce face un LED să „nu se schimbe” la o apăsare? [→ răspuns](#raspuns-6)

7\. Un semnal are impulsuri de 3 ms. Le poate rata o interogare la fiecare 10 ms? Dar o întrerupere? [→ răspuns](#raspuns-7)

8\. Cu PRAG = 4 și o citire la 10 ms, cât durează, aproximativ, confirmarea unei apăsări? [→ răspuns](#raspuns-8)

9\. De ce un PRAG foarte mare nu e o soluție „mai sigură”? [→ răspuns](#raspuns-9)

10\. Cu tick-ul la 100 Hz, de ce vTaskDelay(pdMS_TO_TICKS(5)) e o greșeală? [→ răspuns](#raspuns-10)

11\. Cu un pull-up de 10 kΩ și un condensator de 100 nF pe TP3, cât e τ și cât durează urcarea până la pragul de „1”? [→ răspuns](#raspuns-11)

12\. De ce filtrul hardware de impulsuri al ESP32-S3 nu rezolvă vibrația butonului? [→ răspuns](#raspuns-12)

13\. De ce nu ai voie să scrii printf într-o rutină de întrerupere? [→ răspuns](#raspuns-13)

14\. Ce face cuvântul volatile la s_fronturi? [→ răspuns](#raspuns-14)

15\. Ce dovedește testul cu PRAG = 1? [→ răspuns](#raspuns-15)

### 12.3 Ce urmează

În [Sesiunea 27: ADC din firmware: citirea TP4, zgomotul, medierea și calibrarea](/ro/sessions/embedded-hil/session-27) folosești direct ce ai învățat aici.

## Capitolul Bonus: Când evenimentele vin mai repede decât le poți servi 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Întreruperile și taskurile împart același procesor. Dacă un eveniment cere atenție prea des sau o resursă rămâne blocată, ceva important nu mai apucă să ruleze, iar sistemul se resetează sau sare peste lucruri. Ambele incidente sunt despre asta, la 28 de ani distanță.
:::

### B.1 Apollo 11: alarmele 1201 și 1202 (20 iulie 1969)

În timpul coborârii modulului lunar Eagle, calculatorul de ghidare a afișat de mai multe ori alarmele **1202** și **1201**. Lista de verificare a echipajului le descria ca „executive overflow”: calculatorul primise prea multe lucruri de făcut deodată și trebuia să amâne o parte din ele.

Explicația dată de unul dintre programatorii software-ului de zbor (MIT Instrumentation Lab), publicată în jurnalul NASA al misiunii: din cauza unei **configurații a comutatoarelor radarului de întâlnire**, sistemul programa iar și iar sarcini pentru date de radar care nu erau necesare. Zonele de memorie rezervate sarcinilor s-au umplut, iar sistemul a dat alarma.

Calculatorul era proiectat să repornească și să reia **doar lucrurile importante** (ghidarea motorului, afișajul pentru echipaj), fără sarcinile programate greșit. Comportamentul fusese testat pe larg înainte de zbor, iar controlorii au știut că aterizarea poate continua.

**Legătura cu sesiunea:** interogarea periodică față de întreruperi (Capitolele 4 și 6). Fiecare eveniment care cere procesorul consumă timp; dacă vin prea des, nu mai rămâne timp pentru rest.

**Lecția pentru tester:** Testează și ce se întâmplă când intrarea se comportă urât: un buton care vibrează, o întrerupere care vine de mii de ori pe secundă. Un sistem robust are o prioritate clară și o cale de revenire testată, nu doar un caz fericit.

*Surse:* [NASA, Apollo 11 Lunar Surface Journal: „Apollo 11 Program Alarms” (Peter Adler, 1998)](https://www.nasa.gov/wp-content/uploads/static/history/alsj/a11/a11.1201-pa.html); [NASA SP-350, „Apollo Expeditions to the Moon”, capitolul 11.4](https://www.nasa.gov/wp-content/uploads/static/history/SP-350/ch-11-4.html)

### B.2 Mars Pathfinder: inversarea priorităților (iulie 1997)

La câteva zile după aterizarea pe Marte, pe 4 iulie 1997, Pathfinder a început să se **reseteze complet**, din când în când, pierzând date. Presa a vorbit despre „un calculator care încearcă să facă prea multe deodată”.

Cauza a fost descrisă de Wind River (producătorul sistemului de operare VxWorks) și de Glenn Reeves, responsabilul software-ului de zbor la JPL. O sarcină **de prioritate mică** (datele meteo) ținea ocupată o resursă comună (un mutex). Sarcina **de prioritate mare** care avea nevoie de resursă aștepta. Între timp, o sarcină **de prioritate medie**, care dura mult, o împiedica pe cea mică să termine. Un **watchdog** a observat că sarcina importantă nu mai rulase de prea mult timp și a resetat tot sistemul.

JPL a reprodus defectul pe o copie a navei, cu înregistrarea tuturor evenimentelor pornită. Corecția a fost activarea **moștenirii priorității** pe acel mutex, trimisă de pe Pământ. Inginerii au recunoscut mai târziu că văzuseră una sau două resetări la testele dinainte de zbor, pe care nu le putuseră reproduce și le puseseră pe seama hardware-ului.

**Legătura cu sesiunea:** rutina de întrerupere și taskul care o deservește (Capitolul 6) și filtrul prin numărare, care trebuie să ruleze la timp (Capitolul 5).

**Lecția pentru tester:** O resetare pe care nu o poți reproduce nu e „un glitch hardware” până nu ai dovada. Păstrează jurnalul de evenimente pornit la teste și tratează fiecare resetare neexplicată ca pe un defect deschis.

*Surse:* [Glenn Reeves (JPL), „What really happened on Mars? Authoritative Account” (1997)](https://cs.unc.edu/~anderson/teach/comp790/papers/mars_pathfinder_long_version.html); [Mike Jones, „What really happened on Mars Rover Pathfinder” (rezumatul prezentării lui David Wilner, Wind River, 1997)](https://www.cs.cornell.edu/courses/cs614/1999sp/papers/pathfinder.html)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*De ce scrii programul nou în placă înainte să închizi J2?*

Ca GPIO6 să fie deja configurat ca intrare când nodul butonului ajunge la el, nu în starea lăsată de programul anterior.

### A.2 Întrebarea 2 {#raspuns-2}

*Ce se întâmplă cu pull-up-ul intern dacă apelezi gpio_config cu .pull_up_en necompletat?*

Rămâne oprit: gpio_config suprascrie toată configurația, iar un câmp necompletat înseamnă „dezactivat”.

### A.3 Întrebarea 3 {#raspuns-3}

*Calculează rezistența echivalentă a unui pull-up extern de 4,7 kΩ în paralel cu cel intern de 45 kΩ.*

R = 4,7 × 45 / 49,7 ≈ **4,26 kΩ**.

### A.4 Întrebarea 4 {#raspuns-4}

*De ce UT139C nu poate deosebi sigur configurațiile A și C măsurând tensiunea pe TP3?*

Diferența (~12 mV) e mai mică decât incertitudinea aparatului (~±26 mV). Le deosebește prin curentul cu butonul apăsat (0,33 mA față de 0,07 mA).

### A.5 Întrebarea 5 {#raspuns-5}

*Cu butonul apăsat, în configurația C, citești 0,075 mA la 3,31 V. Cât e pull-up-ul intern?*

R = 3,31 / 0,075 · 10⁻³ ≈ **44 kΩ**.

### A.6 Întrebarea 6 {#raspuns-6}

*Ce este vibrația contactelor și de ce face un LED să „nu se schimbe” la o apăsare?*

Lamela butonului sare de câteva ori la impact, deci pinul vede mai multe fronturi. Dacă programul schimbă LED-ul la fiecare front și numărul lor e par, LED-ul revine în starea inițială.

### A.7 Întrebarea 7 {#raspuns-7}

*Un semnal are impulsuri de 3 ms. Le poate rata o interogare la fiecare 10 ms? Dar o întrerupere?*

Interogarea da: un impuls mai scurt decât intervalul poate cădea între două citiri. Întreruperea nu: e declanșată de front.

### A.8 Întrebarea 8 {#raspuns-8}

*Cu PRAG = 4 și o citire la 10 ms, cât durează, aproximativ, confirmarea unei apăsări?*

t ≈ 4 × 10 = **40 ms** (între 40 și 50 ms).

### A.9 Întrebarea 9 {#raspuns-9}

*De ce un PRAG foarte mare nu e o soluție „mai sigură”?*

Butonul devine lent, iar apăsările mai scurte decât PRAG · T sunt ignorate complet. E compromisul dintre filtrare și reacție.

### A.10 Întrebarea 10 {#raspuns-10}

*Cu tick-ul la 100 Hz, de ce vTaskDelay(pdMS_TO_TICKS(5)) e o greșeală?*

pdMS_TO_TICKS(5) dă 0 tick-uri: sarcina nu adoarme, rulează aproape continuu, iar watchdog-ul de sarcini se declanșează.

### A.11 Întrebarea 11 {#raspuns-11}

*Cu un pull-up de 10 kΩ și un condensator de 100 nF pe TP3, cât e τ și cât durează urcarea până la pragul de „1”?*

τ = **1 ms**; t ≈ 1,39 · τ ≈ **1,4 ms**.

### A.12 Întrebarea 12 {#raspuns-12}

*De ce filtrul hardware de impulsuri al ESP32-S3 nu rezolvă vibrația butonului?*

Elimină doar impulsuri de două perioade ale ceasului de eșantionare (nanosecunde), iar vibrația durează milisecunde.

### A.13 Întrebarea 13 {#raspuns-13}

*De ce nu ai voie să scrii printf într-o rutină de întrerupere?*

Rutina întrerupe tot sistemul și trebuie să dureze microsecunde; printf poate dura milisecunde și poate aștepta resurse, ceea ce o rutină de întrerupere nu are voie să facă.

### A.14 Întrebarea 14 {#raspuns-14}

*Ce face cuvântul volatile la s_fronturi?*

Obligă compilatorul să citească valoarea din memorie la fiecare folosire, pentru că ea se poate schimba din rutina de întrerupere, în afara codului pe care îl vede.

### A.15 Întrebarea 15 {#raspuns-15}

*Ce dovedește testul cu PRAG = 1?*

Că scriptul de verificare poate detecta problema pentru care a fost scris (apăsările duble). Dacă nu pică nici cu filtrul stricat, testul e prea slab sau butonul vibrează mai puțin de un tick.

---

- ⬅️ [Sesiunea 25: Uneltele: ESP-IDF în VS Code și primul program](/ro/sessions/embedded-hil/session-25)
- ➡️ **Sesiunea următoare:** [Sesiunea 27: ADC din firmware: citirea TP4, zgomotul, medierea și calibrarea](/ro/sessions/embedded-hil/session-27)
