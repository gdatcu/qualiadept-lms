---
title: "Sesiunea 20: Rezistorul ca piesă"
description: "recunoști tipurile de rezistori (carbon, film metalic, oxid metalic, bobinat, SMD); citești codul culorilor cu 4, 5 și 6 benzi și codurile SMD (103, 4R7, 1"
---

# Sesiunea 20: Rezistorul ca piesă

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-20.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-20-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_3_Prototipare.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 3 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- recunoști tipurile de rezistori (carbon, film metalic, oxid metalic, bobinat, SMD);
- citești **codul culorilor** cu 4, 5 și 6 benzi și codurile SMD (103, 4R7, 1002, EIA-96);
- tratezi **toleranța** ca pe un interval și explici **seriile E** ca progresie geometrică;
- alegi puterea nominală cu **derating** și estimezi autoîncălzirea prin rezistența termică;
- explici **coeficientul de temperatură (TCR)** și zgomotul termic;
- știi ce poate și ce nu poate certifica UT139C când măsori un rezistor.
:::

În schemă, un rezistor e un dreptunghi cu o valoare: „10 kΩ”. În mână, e o piesă fabricată, cu o valoare **aproximativă** (toleranța), o putere pe care o poate disipa fără să se strice, o rezistență care se schimbă cu temperatura și un mic zgomot propriu. Capitolul te învață să citești toate acestea de pe corpul rezistorului și din fișa lui, apoi să verifici cu UT139C ce poți verifica, și să recunoști ce nu poți.

> **📋 Sursa datelor**
>
> **Codul culorilor și seriile E** sunt definite în standardele **IEC 60062** (marcarea) și **IEC 60063** (seriile de valori preferate); valorile din tabele sunt cele standard. **Setul tău de rezistori** nu are o fișă în inventar: tipul, puterea nominală (probabil ¼ W) și toleranța (probabil 1 % sau 5 %) le **verifici pe pungi, pe benzi și prin măsurare**. Curba de derating (100 % până la 70 °C, zero la 155 °C), rezistența termică a corpului, TCR-ul filmului de carbon și rezistența corpului tău între degete sunt **ilustrative**, de ordin de mărime. **Precizia UT139C pe Ω** nu e în rezumatul nostru din [Sesiunea 10](/ro/sessions/embedded-hil/session-10): în exemple folosim ±(1 % + 2 digiți), **ilustrativ**; o înlocuiești cu valoarea din manual pentru domeniul folosit.

**🆕 Concepte noi:** tipurile de rezistori (carbon, film metalic, oxid metalic, bobinat, SMD) · codul culorilor cu 4, 5 și 6 benzi · multiplicatorul · codurile SMD (103, 4R7, 1002, EIA-96) · toleranța ca interval · seriile E (E6, E12, E24, E96) ca progresie geometrică · puterea nominală și deratingul · autoîncălzirea și rezistența termică a corpului · coeficientul de temperatură (TCR, ppm/°C) · tensiunea maximă de lucru · zgomotul termic (Johnson) · lotul și împrăștierea valorilor · măsurarea în paralel cu corpul tău · raportul dintre toleranță și incertitudinea aparatului

> 💡 Știai că? Această sesiune este **Capitolul 3.2** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

---

**📘 Partea A — Ce e în mâna ta**

## Capitolul 1: Tipurile de rezistori {#capitolul-1}

Toți rezistorii fac același lucru ([Sesiunea 2](/ro/sessions/embedded-hil/session-2): U = R · I), dar materialul rezistiv și construcția le dau proprietăți diferite:

| Tip | Construcție | Tipic (ilustrativ) | Unde îl întâlnești |
|---|---|---|---|
| **film de carbon** | strat de carbon pe un cilindru ceramic, cu un șanț elicoidal care fixează valoarea | ±5 %, TCR negativ, sute de ppm/°C; corp adesea bej | seturi ieftine, circuite generale |
| **film metalic** | strat subțire de aliaj metalic, același principiu | ±1 %, ±50–100 ppm/°C, zgomot mic; corp adesea albastru deschis | seturile de laborator, măsurare, ADC |
| **oxid metalic** | strat de oxid, mai gros | puteri de 1–5 W, rezistă la temperatură | surse de alimentare |
| **bobinat** | sârmă înfășurată pe un suport | puteri mari, precizie; are **inductanță** ([Sesiunea 19](/ro/sessions/embedded-hil/session-19)) | șunturi, sarcini de putere |
| **SMD** (film gros sau subțire) | strat pe un cip ceramic mic, fără terminale | de la ±5 % la ±0,1 % | pe placa ESP32-S3 și pe aproape orice placă modernă |

::: danger ⚠️ Capcană

Culoarea corpului e doar un **indiciu** (bej ≈ carbon, albastru ≈ film metalic), nu o regulă: producătorii folosesc ce culori vor. Tipul îl afli de pe pungă sau din fișă, iar valoarea o confirmi prin măsurare.

:::

::: tip 💡 Analogia QualiAdept: șanțul elicoidal

Un strat rezistiv pe un cilindru e ca un drum lat și scurt: rezistență mică. Producătorul taie în strat un șanț în spirală, ca o serpentină pe munte: drumul devine îngust și lung, deci rezistența crește (R = ρ · L / A, [Sesiunea 2](/ro/sessions/embedded-hil/session-2)). Cu cât spirala are mai multe spire, cu atât valoarea e mai mare.

:::

## Capitolul 2: Codul culorilor {#capitolul-2}

![Fig. 1 — Codul culorilor: două exemple (4 și 5 benzi) și semnificația fiecărei culori](/images/sessions/embedded-hil/m3/fig113_cod_culori.png)
<span class="image-caption">**Fig. 1** — Codul culorilor: două exemple (4 și 5 benzi) și semnificația fiecărei culori</span>

Rezistorii cu terminale au valoarea pictată în **benzi colorate**. Fiecare culoare e o cifră de la 0 la 9 (negru 0, maro 1, roșu 2, portocaliu 3, galben 4, verde 5, albastru 6, violet 7, gri 8, alb 9).

| Benzi | Cum se citesc | Formula |
|---|---|---|
| **4** | cifra 1 · cifra 2 · multiplicator · toleranță | R = (10 · c₁ + c₂) · 10^m |
| **5** | cifra 1 · cifra 2 · cifra 3 · multiplicator · toleranță | R = (100 · c₁ + 10 · c₂ + c₃) · 10^m |
| **6** | ca la 5 benzi, plus a șasea: coeficientul de temperatură | de exemplu maro = 100 ppm/°C, roșu = 50, galben = 25 |

Multiplicatorul e o **putere a lui 10** ([Sesiunea 4](/ro/sessions/embedded-hil/session-4)): banda roșie (2) înseamnă × 10² = × 100. Auriul și argintiul, folosite ca multiplicator, înseamnă × 0,1 și × 0,01 (pentru valori sub 10 Ω).

**Exemplul 1 (4 benzi):** galben (4), violet (7), roșu (× 10²), auriu (±5 %):

```text
R = 47 × 10² = 4 700 Ω = 4,7 kΩ ± 5 %
```

**Exemplul 2 (5 benzi):** maro (1), negru (0), negru (0), roșu (× 10²), maro (±1 %):

```text
R = 100 × 10² = 10 000 Ω = 10 kΩ ± 1 %
```

### 2.1 În ce sens citești?

Banda de toleranță e de obicei **mai depărtată** de celelalte și e **ultima**. Auriul și argintiul nu pot fi prima bandă (nu sunt cifre). Dacă rezistorul are maro la ambele capete (frecvent la 5 benzi), poți citi greșit. În caz de îndoială, citești în ambele sensuri, verifici care rezultat e o valoare din seriile E (secțiunea 4) și **măsori**.

::: danger ⚠️ Culorile se confundă

Roșu, portocaliu și maro arată aproape la fel la lumină slabă sau caldă; violetul și albastrul la fel. Citește la lumină albă, apropiat, și confirmă cu multimetrul. O greșeală de o bandă la multiplicator schimbă valoarea de **10 ori**: 4,7 kΩ citit ca 47 kΩ.

:::

::: details 🔬 Pentru curioși: codurile SMD

Rezistorii SMD sunt prea mici pentru benzi. Au coduri tipărite: **3 cifre** — două cifre și multiplicatorul (103 = 10 × 10³ = 10 kΩ); **4 cifre** — trei cifre și multiplicatorul (1002 = 100 × 10² = 10,0 kΩ, tipic la 1 %); **R** ține locul virgulei (4R7 = 4,7 Ω); **EIA-96** — două cifre care indică poziția în seria E96 și o literă pentru multiplicator (01C = 100 × 10² = 10 kΩ). Pe plăcile foarte dense, rezistorii nu au niciun marcaj: valoarea o afli din schemă.

:::

---

**📘 Partea B — Toleranța și seriile E**

## Capitolul 3: Toleranța: valoarea e un interval {#capitolul-3}

„10 kΩ ± 1 %” nu înseamnă 10 000 Ω, ci **orice valoare între 9 900 Ω și 10 100 Ω**. Producătorul garantează intervalul, nu centrul. Toleranța e un contract: piesa e conformă dacă valoarea ei reală cade în interval.

```text
R_min = R_nom · (1 − t)        R_max = R_nom · (1 + t)
```

Se citește „R minim egal R nominal ori unu minus t”. **R_nom** e valoarea marcată, **t** e toleranța ca fracție (1 % = 0,01). Pentru 4,7 kΩ ± 5 %: R_min = 4 700 × 0,95 = **4 465 Ω**, R_max = 4 700 × 1,05 = **4 935 Ω**.

## Capitolul 4: De ce valorile sunt 1,0 – 2,2 – 4,7: seriile E {#capitolul-4}

![Fig. 2 — Seriile E6, E12 și E24 pe o scară logaritmică: fiecare valoare cu intervalul ei de toleranță](/images/sessions/embedded-hil/m3/fig114_serii_E.png)
<span class="image-caption">**Fig. 2** — Seriile E6, E12 și E24 pe o scară logaritmică: fiecare valoare cu intervalul ei de toleranță</span>

Nu găsești în magazin un rezistor de 5 kΩ, ci de 4,7 kΩ sau 5,1 kΩ. Valorile sunt alese dintr-o **serie preferată**: un număr fix de valori pe fiecare **decadă** (de la 1 la 10, apoi de la 10 la 100 și așa mai departe). Seria **E12** are 12 valori pe decadă: 1,0 · 1,2 · 1,5 · 1,8 · 2,2 · 2,7 · 3,3 · 3,9 · 4,7 · 5,6 · 6,8 · 8,2.

### 4.1 Progresia geometrică

Valorile nu cresc cu un pas constant (1, 2, 3 …), ci cu un **raport** constant: fiecare valoare e cea de dinainte înmulțită cu același număr q. Pentru n valori pe decadă, după n pași trebuie să ajungi de la 1 la 10, deci q^n = 10:

```text
q = 10^(1/n)        valoarea k:  E_k = 10^(k/n),   k = 0, 1, …, n − 1
```

Se citește „q egal 10 la puterea unu supra n”. Pentru **E12**: q = 10^(1/12) ≈ 1,212, deci fiecare valoare e cu ~21 % mai mare decât precedenta. Pe o scară logaritmică ([Sesiunea 4](/ro/sessions/embedded-hil/session-4)), pașii sunt egali, ca în figură.

| Serie | Valori pe decadă | Raportul q | Toleranța asociată |
|---|---|---|---|
| E6 | 6 | ≈ 1,47 (+47 %) | ±20 % |
| E12 | 12 | ≈ 1,21 (+21 %) | ±10 % |
| E24 | 24 | ≈ 1,10 (+10 %) | ±5 % |
| E96 | 96 | ≈ 1,024 (+2,4 %) | ±1 % |

### 4.2 De ce geometric: toleranța e și ea relativă

Toleranța e un **procent** din valoare: ±10 % din 1 kΩ e ±100 Ω, dar din 100 kΩ e ±10 kΩ. Ca intervalele vecinilor să se „atingă” pe toată scara, și distanța dintre valori trebuie să fie un procent constant. Pentru E12 cu ±10 %: valoarea 1,0 urcă până la 1,10, iar 1,2 coboară până la 1,08. Intervalele se suprapun puțin, deci **orice valoare dintre 1 și 10 e acoperită** de un rezistor E12 cu ±10 %. La E96 cu ±1 %, pasul de 2,4 % lasă mici goluri între intervalele de ±1 %; seria e aleasă pentru granularitate fină, nu pentru acoperire perfectă.

::: info 🧠 Seriile E sunt o împărțire în clase de echivalență

Seria E12 împarte axa valorilor în 12 clase pe decadă, fiecare reprezentată de o singură valoare. Nu ai nevoie de toate valorile posibile, ci de câte una din fiecare clasă, cu clasele suficient de dese pentru precizia cerută. E aceeași idee ca la partiționarea în clase de echivalență a datelor de test.

:::

::: details 🔬 Pentru curioși: de ce 4,7 și nu 4,6

Formula dă pentru E12: 1,00 · 1,21 · 1,47 · 1,78 · 2,15 · 2,61 · 3,16 · 3,83 · 4,64 · 5,62 · 6,81 · 8,25. Valorile standard au fost rotunjite istoric (de exemplu 2,7 în loc de 2,6, 3,3 în loc de 3,2, 4,7 în loc de 4,6) și au rămas așa în standard. La E96, valorile sunt rotunjirea directă a formulei la trei cifre.

:::

### 4.3 Alegerea valorii: cea mai apropiată din serie

Când un calcul îți dă o valoare care nu există (de exemplu 5 kΩ pentru un divizor, în [Sesiunea 21](/ro/sessions/embedded-hil/session-21)), alegi cea mai apropiată valoare din serie, măsurând distanța **în raport**, nu în ohmi. Scriptul de mai jos (copiabil) face exact asta și decodează și codul culorilor:

```python
import math
CULORI = ["negru", "maro", "rosu", "portocaliu", "galben", "verde", "albastru", "violet", "gri", "alb"]
E12 = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2]
```

`

```python
def valoare_4benzi(b1, b2, mult):
    """Valoarea in ohmi pentru primele trei benzi ale unui rezistor cu 4 benzi."""
    return (CULORI.index(b1) * 10 + CULORI.index(b2)) * 10 ** CULORI.index(mult)
```

`

```python
def cea_mai_apropiata_E12(r):
    """Valoarea E12 cea mai apropiata de r, masurand distanta in raport (scara log)."""
    decada = 10 ** math.floor(math.log10(r))
    candidati = [v * decada for v in E12] + [10 * decada]
    return min(candidati, key=lambda v: abs(math.log10(v / r)))
```

`

```python
print(valoare_4benzi("galben", "violet", "rosu"))   # 4700
print(round(cea_mai_apropiata_E12(5000)))           # 4700
print(round(cea_mai_apropiata_E12(1650)))           # 1800
```

*Exemplul cu 1 650 Ω: în ohmi, ambii candidați sunt la 150 Ω distanță. În raport însă, 1 650 / 1 500 = 1,100, iar 1 800 / 1 650 ≈ 1,091: 1,8 kΩ e mai aproape pe scara logaritmică, deci scriptul îl alege.*

---

**📘 Partea C — Puterea și temperatura**

## Capitolul 5: Puterea nominală {#capitolul-5}

![Fig. 3 — Stânga: puterea disipată când pui o tensiune direct pe un rezistor. Dreapta: forma tipică a curbei de derating (valori ilustrative)](/images/sessions/embedded-hil/m3/fig115_putere.png)
<span class="image-caption">**Fig. 3** — Stânga: puterea disipată când pui o tensiune direct pe un rezistor. Dreapta: forma tipică a curbei de derating (valori ilustrative)</span>

Rezistorul transformă energia electrică în căldură. Puterea disipată ([Sesiunea 2](/ro/sessions/embedded-hil/session-2)):

```text
P = U · I = I² · R = U² / R
```

**Puterea nominală P_n** e puterea maximă pe care o poate disipa continuu, în condițiile din fișă. Rezistorii obișnuiți cu terminale, de mărimea celor din seturi, sunt de obicei de **¼ W (0,25 W)**.

| Situație | Calcul | Verdict pentru ¼ W |
|---|---|---|
| rezistor de LED: 3,3 V, LED cu ~2,0 V, 330 Ω | I = (3,3 − 2,0) / 330 ≈ 3,9 mA; P = 1,3² / 330 ≈ 5 mW | foarte departe de limită |
| 100 Ω pus direct pe 3,3 V | P = 3,3² / 100 ≈ 0,11 W | sub limită, dar cald (secțiunea 6) |
| 47 Ω pus direct pe 5 V | P = 5² / 47 ≈ 0,53 W | **de două ori peste limită**: se înnegrește și se poate întrerupe |

### 5.1 Deratingul: puterea admisă scade cu temperatura

Puterea nominală e garantată doar până la o anumită temperatură a mediului (pe curba ilustrativă, 70 °C). Peste ea, puterea admisă scade liniar până la zero la temperatura maximă a corpului (aici 155 °C). Motivul e fizic: corpul nu are voie să depășească 155 °C, iar într-un mediu mai cald are mai puțin „spațiu” până acolo.

> **🔧 Regula de banc**
>
> Alege rezistorul astfel încât să disipe **cel mult jumătate** din puterea nominală (derating de 50 %). Pentru ¼ W: cel mult ~0,12 W. Marja acoperă temperatura din cutii închise, toleranța sursei și erorile de calcul.

## Capitolul 6: Autoîncălzirea: rezistența termică a corpului {#capitolul-6}

Din Modulul 2 ([Sesiunea 13](/ro/sessions/embedded-hil/session-13)): un corp care disipă o putere P se încălzește peste mediu cu ΔT = P · R_th, unde R_th e rezistența termică spre mediu. Curba de derating ne dă indirect R_th: la 70 °C și 0,25 W, corpul ajunge la 155 °C:

```text
R_th ≈ (155 − 70) / 0,25 = 340 K/W   (ilustrativ)
```

Atunci, pentru 100 Ω pe 3,3 V (0,11 W): ΔT ≈ 0,11 × 340 ≈ **37 °C** peste temperatura camerei, adică ~60 °C: rezistorul frige la atingere. Pentru 47 Ω pe 5 V (0,53 W): ΔT ≈ 180 °C, peste limită.

::: danger ⚠️ Rezistorul fierbinte și breadboard-ul

Un rezistor care ajunge la peste 100 °C înmoaie plasticul breadboard-ului în jurul terminalelor și deformează contactele ([Sesiunea 19](/ro/sessions/embedded-hil/session-19)). Dacă un rezistor din montaj e fierbinte la atingere, recalculezi puterea înainte de orice altceva.

:::

## Capitolul 7: Coeficientul de temperatură (TCR) {#capitolul-7}

![Fig. 4 — Variația relativă a rezistenței cu temperatura pentru trei coeficienți (un coeficient de film de carbon ilustrativ)](/images/sessions/embedded-hil/m3/fig116_tcr.png)
<span class="image-caption">**Fig. 4** — Variația relativă a rezistenței cu temperatura pentru trei coeficienți (un coeficient de film de carbon ilustrativ)</span>

Rezistența unui material se schimbă puțin cu temperatura. Pentru un rezistor, variația e aproape liniară:

```text
R(T) = R₀ · (1 + α · (T − T₀))
```

| Simbol | Ce e | Unitate |
|---|---|---|
| R₀ | rezistența la temperatura de referință T₀ (de obicei 25 °C) | Ω |
| α | coeficientul de temperatură (TCR) | ppm/°C ([Sesiunea 4](/ro/sessions/embedded-hil/session-4): 1 ppm = 10⁻⁶) |
| T − T₀ | cât s-a abătut temperatura de la referință | °C |

**Exemplu:** 10 kΩ cu α = 100 ppm/°C, încălzit cu 30 °C: ΔR = 10 000 × 100 · 10⁻⁶ × 30 = **30 Ω**, adică 0,3 %. Pentru majoritatea circuitelor din laborator (LED-uri, pull-up-uri) e neglijabil. Contează la divizoarele pentru ADC ([Sesiunea 21](/ro/sessions/embedded-hil/session-21)), unde două rezistoare care se încălzesc diferit schimbă raportul.

::: info 🧠 Raportul contează mai mult decât valoarea

Într-un divizor, ieșirea depinde de **raportul** celor două rezistențe ([Sesiunea 3](/ro/sessions/embedded-hil/session-3)). Dacă ambele au același TCR și aceeași temperatură, variațiile se anulează în raport. De aceea, pentru măsurare se folosesc rezistori de același tip, din același lot, montați unul lângă altul.

:::

::: details 🔬 Pentru curioși: tensiunea maximă și zgomotul termic

**Tensiunea maximă de lucru:** pe lângă putere, fișa dă și o tensiune maximă între terminale (pentru rezistori de ¼ W, de ordinul sutelor de volți, ilustrativ). La 3,3 V și 5 V nu te atinge. **Zgomotul termic (Johnson):** electronii dintr-un rezistor se agită termic și produc o tensiune aleatoare, cu valoarea RMS ([Sesiunea 5](/ro/sessions/embedded-hil/session-5)) v = √(4 · k_B · T · R · B), unde k_B = 1,38 · 10⁻²³ J/K, T e temperatura în kelvini și B e banda de frecvență. Pentru 10 kΩ, 300 K și 10 kHz: v = √(4 × 1,38 · 10⁻²³ × 300 × 10⁴ × 10⁴) ≈ **1,3 µV**. E mult sub rezoluția ADC-ului ESP32, dar e limita fizică de jos a oricărei măsurări.

:::

---

**📘 Partea D — Măsurarea rezistorilor cu UT139C**

## Capitolul 8: Ce poți verifica și ce nu {#capitolul-8}

### 8.1 Incertitudinea aparatului față de toleranță

Din [Sesiunea 12](/ro/sessions/embedded-hil/session-12): o verificare are sens doar dacă incertitudinea aparatului e **mult mai mică** decât toleranța pe care o verifici (raportul TUR, recomandat cel puțin 4:1). Exemplu cu o precizie **ilustrativă** de ±(1 % + 2 digiți) pe domeniul de 60 kΩ, unde un digit e 0,01 kΩ = 10 Ω:

```text
U = 1 % × 10 000 + 2 × 10 = 100 + 20 = ±120 Ω = ±1,2 %
```

| Rezistor verificat | Toleranță | TUR = toleranță / incertitudine | Verdict |
|---|---|---|---|
| 10 kΩ ± 5 % | ±500 Ω | 500 / 120 ≈ 4,2 | verificare validă |
| 10 kΩ ± 1 % | ±100 Ω | 100 / 120 ≈ 0,8 | **nu poți confirma** ±1 % cu acest aparat |

![Fig. 5 — Stânga: un lot real e de obicei mult mai strâns decât toleranța. Dreapta: o citire cu intervalul de incertitudine, comparată cu toleranța de ±1 % (ilustrativ)](/images/sessions/embedded-hil/m3/fig117_lot.png)
<span class="image-caption">**Fig. 5** — Stânga: un lot real e de obicei mult mai strâns decât toleranța. Dreapta: o citire cu intervalul de incertitudine, comparată cu toleranța de ±1 % (ilustrativ)</span>

Figura din dreapta arată consecința: chiar și o citire de exact 10 000 Ω are un interval (9 880–10 120 Ω) care iese din toleranța de ±1 %. Verdictul corect e **neconcludent**, nu „conform”. Singurul verdict sigur e cel de **neconform**, când tot intervalul cade în afara toleranței (de exemplu o citire de 10 230 Ω). Cu aparatul tău poți **prinde rezistorii greșiți** (valoare citită greșit, multiplicator greșit, piesă defectă), nu poți **certifica** un rezistor de 1 %.

> **🔧 Etalonul**
>
> Rezistorii etalon de 1 kΩ și 10 kΩ ± 0,1 % din checklist ([Sesiunea 12](/ro/sessions/embedded-hil/session-12)) servesc la verificarea **aparatului**, nu a rezistorilor: dacă UT139C citește etalonul în limitele preciziei lui, aparatul e în regulă. Măsurarea unui lot de rezistori de 1 % rămâne neconcludentă la nivel de piesă.

### 8.2 Lotul: statistica spune ceva despre proces

Dacă măsori 10–20 de rezistori din aceeași pungă, media și abaterea standard ([Sesiunea 12](/ro/sessions/embedded-hil/session-12)) îți spun ceva despre **lot**, chiar dacă nu poți certifica fiecare piesă. Un lot centrat aproape de valoarea nominală, cu o împrăștiere mică, arată un proces de fabricație bun. Un lot centrat la +3 % pe o pungă marcată „1 %” e o constatare: furnizorul nu respectă specificația, sau punga e alta decât scrie pe ea.

::: danger ⚠️ Capcană

Media unui lot are incertitudinea aleatoare redusă (s / √n, [Sesiunea 12](/ro/sessions/embedded-hil/session-12)), dar **eroarea sistematică a aparatului rămâne** (partea de ±1 % din precizie nu scade cu numărul de măsurători). O medie de 10 050 Ω pe 20 de rezistori nu dovedește că lotul e la +0,5 %: aparatul însuși poate fi la +0,5 %. Etalonul măsurat în aceeași sesiune îți spune cât din abatere vine de la aparat.

:::

### 8.3 Ce strică o măsurătoare de rezistență

| Greșeală | Ce se întâmplă | Exemplu (ilustrativ) |
|---|---|---|
| ții ambele terminale între degete | corpul tău (~sute de kΩ, depinde de umezeala pielii) intră **în paralel** cu rezistorul ([Sesiunea 3](/ro/sessions/embedded-hil/session-3)) | 1 MΩ ∥ 500 kΩ = 333 kΩ: citești o treime; 10 kΩ ∥ 500 kΩ ≈ 9,8 kΩ (−2 %) |
| măsori un rezistor montat în circuit | citești rezistorul în paralel cu tot restul circuitului | valoare mai mică decât cea marcată, care nu spune nimic despre piesă |
| circuitul e alimentat | aparatul injectează curent peste o tensiune existentă: citire falsă și risc pentru aparat ([Sesiunea 10](/ro/sessions/embedded-hil/session-10)) | regula din [Sesiunea 10](/ro/sessions/embedded-hil/session-10): Ω doar pe circuite nealimentate |
| valori mici (sub 10 Ω) fără REL | rezistența sondelor (0,1–0,2 Ω, [Sesiunea 10](/ro/sessions/embedded-hil/session-10)) se adună | 4,7 Ω citit ca 4,9 Ω |

## Capitolul 9: Pe banc: verificările setului de rezistori {#capitolul-9}

> **🔧 Pe banc: predicții înainte de măsurare**
>
> | Test | Ce faci | Predicție | Ce notezi |
> |---|---|---|---|
> | 1. Inventarul | citești pungile sau cartonul setului: valori, câte bucăți, tip, putere, toleranță | probabil film metalic, ¼ W, 1 % (de verificat) | tabelul din checklist |
> | 2. Codul culorilor | alegi 5 rezistori, scrii valoarea citită din benzi, apoi îi măsori pe un covor (nu în mână) | citirea în ±(toleranță + incertitudine) | câte greșeli de citire ai făcut și la ce culori |
> | 3. Degetele | măsori un rezistor de 1 MΩ (sau cel mai mare din set) pe covor, apoi ținând ambele terminale între degete | citirea scade vizibil a doua oară | cele două valori; rezistența estimată a corpului (din formula paralelului) |
> | 4. Lotul | 10 rezistori de aceeași valoare (de exemplu 10 kΩ), plus etalonul dacă îl ai, în aceeași sesiune | împrăștiere mult sub toleranță | media, abaterea standard, abaterea etalonului; verdictul pe lot |
> | 5. TCR | un rezistor de 10 kΩ pe covor, apoi ținut **de corp** (nu de terminale) între două degete calde un minut | variație de ~0,1 % sau mai puțin: **probabil sub rezoluție** | verdictul: neconcludent, cu motivul |

::: danger ⚠️ Capcană

La testul 3, corpul tău e în paralel cu rezistorul doar prin terminale. La testul 5 îl ții de corpul izolat, ca să încălzești fără să adaugi o cale în paralel; dacă atingi și terminalele, mixezi două efecte și testul nu mai spune nimic.

:::

## Capitolul 10: Unghiul QA {#capitolul-10}

#### 🕵️ Ochiul de Tester

- **Toleranța e un contract, nu o valoare.** „10 kΩ ± 1 %” e o specificație cu limite, ca un SLA de „răspuns sub 200 ms în 99 % din cazuri”. Testul verifică dacă rezultatul cade în limite, nu dacă e egal cu un număr.
- **Un test nu poate fi mai precis decât instrumentul lui.** Cu un aparat de ±1,2 % nu certifici o piesă de ±1 %. Verdictul onest e „neconcludent”; „conform” ar fi un fals pozitiv. În automatizare: un timeout de 1 s nu poate verifica o latență de 50 ms, iar o aserțiune cu toleranță prea largă trece orice.
- **Testul poate prinde defecte fără să poată certifica.** Aparatul tău găsește sigur un rezistor de 47 kΩ pus în locul unuia de 4,7 kΩ. E diferența dintre un test care **detectează** defecte grosiere și unul care **demonstrează** conformitatea; amândouă sunt utile, dacă știi care e care.
- **Valorile de margine.** Seriile E și toleranțele dau limite exacte (R_min, R_max), iar deratingul dă o limită de putere. Sunt locurile unde merită testat: un circuit care funcționează doar cu rezistorul la valoarea nominală, dar nu la R_min sau R_max, e un circuit fragil.
- **Statistica pe lot e acceptance sampling.** Nu poți verifica fiecare piesă cu precizie, dar un eșantion îți spune dacă furnizorul respectă specificația. Cu condiția să separi eroarea instrumentului (etalonul) de cea a lotului.

## Capitolul 11: Recapitulare și verificare 🎯 {#capitolul-11}

### 11.1 Recapitulare

| Concept | Ideea în 1 rând | Formula / Valoare | Unde |
|---|---|---|---|
| Tipurile | carbon, film metalic, oxid, bobinat, SMD | culoarea corpului e doar un indiciu | [Capitolul 1](#capitolul-1) |
| Codul culorilor | cifre, multiplicator, toleranță | R = (10 · c₁ + c₂) · 10^m; toleranța ultima | [Capitolul 2](#capitolul-2) |
| Codurile SMD | cifre + multiplicator, R = virgula | 103 = 10 kΩ; 4R7 = 4,7 Ω; 1002 = 10,0 kΩ | [Capitolul 2](#capitolul-2) |
| Toleranța | un interval garantat | R_nom · (1 ± t) | [Capitolul 3](#capitolul-3) |
| Seriile E | progresie geometrică pe decadă | q = 10^(1/n); E12 ≈ +21 %, E24 ≈ +10 % | [Capitolul 4](#capitolul-4) |
| Alegerea valorii | cea mai apropiată în raport | distanța în scară log | [Capitolul 4](#capitolul-4) |
| Puterea | căldura disipată | P = U · I = I² · R = U² / R; ¼ W tipic | [Capitolul 5](#capitolul-5) |
| Deratingul | puterea admisă scade cu temperatura | folosești ≤ 50 % din P_n | [Capitolul 5](#capitolul-5) |
| Autoîncălzirea | ΔT = P · R_th | R_th ≈ 340 K/W (ilustrativ) | [Capitolul 6](#capitolul-6) |
| TCR | variație liniară cu temperatura | R = R₀ · (1 + α · ΔT); ppm/°C | [Capitolul 7](#capitolul-7) |
| Zgomotul termic | limita fizică de jos | v = √(4 · k_B · T · R · B) | [Capitolul 6](#capitolul-6) |
| Măsurarea | TUR față de toleranță | poți prinde greșeli, nu certifica 1 % | [Capitolul 1](#capitolul-1) |
| Greșelile | degete, în circuit, alimentat, fără REL | paralelul îți schimbă citirea | [Capitolul 1](#capitolul-1) |

### 11.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. Ce valoare și ce toleranță are un rezistor cu benzile maro, negru, portocaliu, auriu? [→ răspuns](#raspuns-1)

2\. Ce valoare are un rezistor cu 5 benzi: roșu, roșu, negru, maro, maro? [→ răspuns](#raspuns-2)

3\. Ce înseamnă codul SMD 472? Dar 4R7? [→ răspuns](#raspuns-3)

4\. Care sunt limitele unui rezistor de 330 Ω ± 5 %? [→ răspuns](#raspuns-4)

5\. Calculează raportul q pentru seria E24 și explică de ce se potrivește cu toleranța de ±5 %. [→ răspuns](#raspuns-5)

6\. Un calcul îți dă 7 kΩ. Ce valoare E12 alegi? [→ răspuns](#raspuns-6)

7\. Ce putere disipă un rezistor de 220 Ω pus direct pe 5 V? E potrivit unul de ¼ W, după regula de 50 %? [→ răspuns](#raspuns-7)

8\. De ce puterea admisă a unui rezistor scade peste o anumită temperatură a mediului? [→ răspuns](#raspuns-8)

9\. Cu R_th ≈ 340 K/W, cu cât se încălzește un rezistor care disipă 0,05 W? [→ răspuns](#raspuns-9)

10\. Un rezistor de 4,7 kΩ cu TCR de 50 ppm/°C se încălzește cu 40 °C. Cu cât se schimbă rezistența? [→ răspuns](#raspuns-10)

11\. Măsori un rezistor de 10 kΩ ± 1 % și citești exact 10,00 kΩ. Ce verdict dai, dacă incertitudinea aparatului e ±1,2 %? [→ răspuns](#raspuns-11)

12\. Măsori un rezistor de 1 MΩ ținând terminalele între degete și citești 400 kΩ. Ce rezistență are, aproximativ, corpul tău între degete? [→ răspuns](#raspuns-12)

13\. De ce un rezistor măsurat în circuit (nealimentat) poate arăta mai puțin decât valoarea marcată? [→ răspuns](#raspuns-13)

### 11.3 Ce urmează

În [Sesiunea 21: Rezistorii la lucru: limitarea curentului, pull-up și pull-down, divizorul pentru ADC](/ro/sessions/embedded-hil/session-21) folosești direct ce ai învățat aici.

## Capitolul Bonus: Piesa care nu e ce scrie pe ea 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Un rezistor vine cu o valoare, o toleranță și o putere tipărite pe el sau pe pungă. Toată sesiunea pornește de la ideea că marcajul e o afirmație, iar măsurarea e verificarea ei. Pentru piesele obișnuite de pe bancul tău, riscul e mic. La componentele electronice cumpărate din lanțuri lungi de distribuție, două investigații oficiale americane din 2012 au arătat cât de des marcajul minte.
:::

### B.1 Investigația GAO: piese cumpărate de pe platforme online (2012)

Biroul american de audit (GAO) a creat o companie fictivă și a cerut oferte, pe două platforme online, pentru **16 componente electronice** de calitate militară. A primit răspunsuri de la 396 de furnizori și a ales, după o metodă fixă, primul furnizor dintre cei cu prețul cel mai mic.

Toate cele 16 piese au venit de la furnizori din China și **niciuna nu era legitimă**: laboratorul independent de testare le-a clasat pe toate drept **contrafăcute suspecte** sau **inexistente** (coduri de piesă care nu corespund niciunei piese reale). Pentru codurile inventate de GAO, furnizorii au oferit totuși piese de vânzare.

**Legătura cu sesiunea:** marcajul unei piese (codul culorilor, codul SMD, Capitolul 2) e doar ce scrie pe ea. Măsurarea (Capitolul 8) verifică valoarea, dar nu poate verifica toate proprietățile, de exemplu puterea sau coeficientul de temperatură.

**Lecția pentru tester:** Un test de acceptare a componentelor se bazează pe eșantioane și pe surse de încredere, nu pe etichetă. Dacă furnizorul îți oferă o piesă care nu există, problema nu mai e piesa, ci furnizorul.

*Surse:* [U.S. GAO, „DOD Supply Chain: Suspect Counterfeit Electronic Parts Can Be Found on Internet Purchasing Platforms” (GAO-12-375, 2012)](https://www.gao.gov/products/gao-12-375)

### B.2 Investigația Senatului SUA despre piesele contrafăcute (2012)

Comisia pentru forțele armate a Senatului american a investigat timp de un an piesele electronice contrafăcute din lanțul de aprovizionare al Departamentului Apărării. Raportul a identificat **1 800 de cazuri** de piese suspecte, cu peste **un milion** de piese în total.

Piese contrafăcute suspecte au fost găsite, printre altele, în filtre de interferență electromagnetică destinate elicopterelor SH-60B ale marinei americane, piese care **trecuseră de cinci ori dintr-o mână în alta** înainte să ajungă la subcontractorul care a construit filtrele. Raportul arată și că multe cazuri **nu au fost raportate** autorităților.

**Legătura cu sesiunea:** o componentă pasivă dintr-un filtru pare o piesă banală, dar tocmai ea decide comportamentul circuitului. Toleranța, puterea și seria E (Capitolele 3–5) sunt proprietăți pe care contezi fără să le vezi.

**Lecția pentru tester:** Trasabilitatea (de unde vine piesa, prin câte mâini a trecut) e parte din calitate. Un defect găsit și neraportat nu ajută pe nimeni: notează în fișa de inspecție lotul și sursa pieselor folosite.

*Surse:* [U.S. Senate Armed Services Committee, „Inquiry into Counterfeit Electronic Parts in the Department of Defense Supply Chain” (S. Rept. 112-167, 2012)](https://www.congress.gov/committee-report/112th-congress/senate-report/167); [U.S. Senate Armed Services Committee, comunicat de presă, 21 mai 2012](https://www.armed-services.senate.gov/press-releases/senate-armed-services-committee-releases-report-on-counterfeit-electronic-parts)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*Ce valoare și ce toleranță are un rezistor cu benzile maro, negru, portocaliu, auriu?*

(10 · 1 + 0) × 10³ = **10 kΩ ± 5 %**.

### A.2 Întrebarea 2 {#raspuns-2}

*Ce valoare are un rezistor cu 5 benzi: roșu, roșu, negru, maro, maro?*

(100 · 2 + 10 · 2 + 0) × 10¹ = 2 200 Ω = **2,2 kΩ ± 1 %**.

### A.3 Întrebarea 3 {#raspuns-3}

*Ce înseamnă codul SMD 472? Dar 4R7?*

472 = 47 × 10² = **4,7 kΩ**; 4R7 = **4,7 Ω** (R ține locul virgulei).

### A.4 Întrebarea 4 {#raspuns-4}

*Care sunt limitele unui rezistor de 330 Ω ± 5 %?*

R_min = 330 × 0,95 = **313,5 Ω**; R_max = 330 × 1,05 = **346,5 Ω**.

### A.5 Întrebarea 5 {#raspuns-5}

*Calculează raportul q pentru seria E24 și explică de ce se potrivește cu toleranța de ±5 %.*

q = 10^(1/24) ≈ **1,10**, adică pași de ~10 %. Cu ±5 % de fiecare parte, intervalele vecinilor se ating: valoarea de jos urcă 5 %, cea de sus coboară 5 %.

### A.6 Întrebarea 6 {#raspuns-6}

*Un calcul îți dă 7 kΩ. Ce valoare E12 alegi?*

Candidații sunt 6,8 kΩ (la ~2,9 % sub) și 8,2 kΩ (la ~17 % deasupra): alegi **6,8 kΩ**.

### A.7 Întrebarea 7 {#raspuns-7}

*Ce putere disipă un rezistor de 220 Ω pus direct pe 5 V? E potrivit unul de ¼ W, după regula de 50 %?*

P = 25 / 220 ≈ **0,11 W**. E sub 0,25 W, dar aproape de pragul de 50 % (0,125 W): acceptabil la limită; unul de ½ W ar fi mai sigur.

### A.8 Întrebarea 8 {#raspuns-8}

*De ce puterea admisă a unui rezistor scade peste o anumită temperatură a mediului?*

Corpul nu are voie să depășească temperatura lui maximă. Cu cât mediul e mai cald, cu atât rămâne mai puțină diferență de temperatură disponibilă pentru autoîncălzire, deci puterea admisă scade.

### A.9 Întrebarea 9 {#raspuns-9}

*Cu R_th ≈ 340 K/W, cu cât se încălzește un rezistor care disipă 0,05 W?*

ΔT ≈ 0,05 × 340 ≈ **17 °C** peste mediu.

### A.10 Întrebarea 10 {#raspuns-10}

*Un rezistor de 4,7 kΩ cu TCR de 50 ppm/°C se încălzește cu 40 °C. Cu cât se schimbă rezistența?*

ΔR = 4 700 × 50 · 10⁻⁶ × 40 ≈ **9,4 Ω** (0,2 %).

### A.11 Întrebarea 11 {#raspuns-11}

*Măsori un rezistor de 10 kΩ ± 1 % și citești exact 10,00 kΩ. Ce verdict dai, dacă incertitudinea aparatului e ±1,2 %?*

**Neconcludent**: intervalul citirii (9 880–10 120 Ω) iese din toleranță. Aparatul nu are TUR suficient pentru ±1 %.

### A.12 Întrebarea 12 {#raspuns-12}

*Măsori un rezistor de 1 MΩ ținând terminalele între degete și citești 400 kΩ. Ce rezistență are, aproximativ, corpul tău între degete?*

Din 1/400k = 1/1M + 1/R_corp: 1/R_corp = 2,5 · 10⁻⁶ − 1 · 10⁻⁶ = 1,5 · 10⁻⁶, deci R_corp ≈ **667 kΩ**.

### A.13 Întrebarea 13 {#raspuns-13}

*De ce un rezistor măsurat în circuit (nealimentat) poate arăta mai puțin decât valoarea marcată?*

Aparatul vede rezistorul în paralel cu restul circuitului, iar o rezistență în paralel e întotdeauna mai mică decât fiecare ramură.

---

- ⬅️ [Sesiunea 19: Breadboard-ul, cablurile DuPont și clemele crocodil](/ro/sessions/embedded-hil/session-19)
- ➡️ **Sesiunea următoare:** [Sesiunea 21: Rezistorii la lucru: limitarea curentului, pull-up și pull-down, divizorul pentru ADC](/ro/sessions/embedded-hil/session-21)
