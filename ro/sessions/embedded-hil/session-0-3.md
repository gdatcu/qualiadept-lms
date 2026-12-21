---
title: "Capitolul 0.3: Unități, prefixe, ordine de mărime, logaritmi și decibeli"
description: "Pe bancul tău, valorile acoperă 21 de ordine de mărime: de la câțiva picofarazi (capacitatea dintre două rânduri de breadboard) la 2,4 gigahertzi…"
---

# **Capitolul 0.3: Unități, prefixe, ordine de mărime, logaritmi și decibeli**

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/downloads/embedded-hil/Modulul_0_Fundamente.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă Modulul 0 complet (Word, 3 MB)</a>
</div>

*Laboratorul Embedded & HIL · Modulul 0: Fundamente · ediție beta, în validare pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta))*

Pe bancul tău, valorile acoperă **21 de ordine de mărime**: de la câțiva **picofarazi** (capacitatea dintre două rânduri de breadboard) la **2,4 gigahertzi** (Wi-Fi-ul ESP32-S3). Ca să lucrezi cu ele fără să greșești zerourile, ai nevoie de trei unelte: **puterile lui 10**, **prefixele** și **logaritmul**. Din ultimul vine **decibelul**, prezent în tot cursul (RSSI-ul Wi-Fi, frecvența de tăiere a filtrelor, datasheet-uri).

**🆕 Concepte noi:** valoarea poziției · putere, bază, exponent · regulile puterilor · exponent negativ, zero și cu virgulă · notația științifică și cea inginerească · notația e din Python · Sistemul Internațional · unități fundamentale și derivate · prefixe · factorul de conversie · frecvența și perioada · prefixe binare, bit și byte · ordin de mărime · estimare · scală logaritmică · logaritm · regulile logaritmilor · bel și decibel · dBm · ppm

## 1. Valoarea poziției: de ce „mutarea virgulei” înseamnă ×10

Scriem numerele în **sistemul zecimal**: fiecare cifră valorează de **10 ori mai mult** decât cea din dreapta ei.

```text
4 700  =  4·1000  +  7·100  +  0·10  +  0·1
```

::: tip 💡 Analogia: contorul de kilometri

Când rotița unităților trece de 9, revine la 0 și rotița din stânga avansează cu 1. Fiecare rotiță numără „pachete de 10” din rotița din dreapta ei.

:::

**Consecința:** virgula mutată **o poziție la dreapta** înmulțește cu 10 (4,7 → 47); **o poziție la stânga** împarte la 10 (4,7 → 0,47). Toate conversiile din capitol se reduc la regula asta.

## 2. Puterea: o înmulțire repetată, scrisă pe scurt

```text
10³ = 10 · 10 · 10 = 1 000
```

**Se citește:** „zece la puterea a treia” sau „zece la a treia”.

| Bucată | Nume | Ce înseamnă |
|---|---|---|
| 10 | **baza** | numărul care se înmulțește cu el însuși |
| ³ | **exponentul** (puterea) | **de câte ori** apare baza în înmulțire |

**Truc pentru baza 10:** exponentul pozitiv e **numărul de zerouri de după 1**: 10³ = 1 000 (3 zerouri), 10⁶ = 1 000 000 (6 zerouri).

::: danger ⚠️ Capcană

10³ **nu** înseamnă 10 × 3 = 30. Exponentul spune de câte ori **înmulțești**, nu cu cât înmulțești.

:::

## 3. Regulile puterilor: fiecare demonstrată, nimic memorat

### 3.1 La înmulțire, exponenții se ADUNĂ

```text
10³ · 10² = (10·10·10) · (10·10) = 10⁵        → 3 + 2 = 5
```

**De ce:** numeri câți de 10 sunt înmulțiți în total: trei din prima paranteză și doi din a doua.

### 3.2 La împărțire, exponenții se SCAD

```text
10⁵ / 10² = (10·10·10·10·10) / (10·10) = 10³   → 5 − 2 = 3
```

**De ce:** fiecare 10 de jos se simplifică cu un 10 de sus. Rămân 5 − 2 = 3 bucăți.

### 3.3 Exponentul zero: 10⁰ = 1

```text
10³ / 10³ = 10³⁻³ = 10⁰     dar și     10³ / 10³ = 1 000 / 1 000 = 1
```

Același calcul, pe două căi, trebuie să dea același rezultat. Deci **10⁰ = 1**: singura valoare care nu strică regula 3.2.

### 3.4 Exponentul negativ: o împărțire

```text
10⁻² = 10⁰⁻² = 10⁰ / 10² = 1 / 100 = 0,01
```

**Regula:** **10⁻ⁿ = 1 / 10ⁿ**. Exponentul negativ arată **pe a câta zecimală stă cifra 1**: 10⁻³ = 0,001.

::: tip 💡 Analogia: liftul

Parterul e 10⁰ = 1. Etajele pozitive sunt deasupra (10, 100, 1000…), iar subsolurile sunt etajele negative (0,1; 0,01; 0,001…). Fiecare etaj înseamnă ×10.

:::

### 3.5 Putere la putere: exponenții se ÎNMULȚESC

```text
(10³)² = 10³ · 10³ = 10³⁺³ = 10⁶          → 3 · 2 = 6
```

E regula pe care o folosești la **mm² → m²**: (10⁻³ m)² = 10⁻⁶ m² (din 0.1).

### 3.6 Exponentul cu virgulă: între două puteri întregi

```text
10^0,5 · 10^0,5 = 10^(0,5 + 0,5) = 10¹ = 10
```

Deci 10^0,5 e **numărul care, înmulțit cu el însuși, dă 10**: ≈ **3,162**. Operația se numește **rădăcină pătrată** și o folosim oficial în 0.4, la RMS. La fel, **10^0,301 ≈ 2**. Exponenții cu virgulă umplu golurile dintre 1, 10, 100…, iar pe ideea asta se sprijină logaritmul (secțiunea 11).

| Regula | Formula | Exemplu |
|---|---|---|
| înmulțire | 10ᵃ · 10ᵇ = 10ᵃ⁺ᵇ | 10³ · 10⁻⁶ = 10⁻³ |
| împărțire | 10ᵃ / 10ᵇ = 10ᵃ⁻ᵇ | 10⁻⁸ / 10⁻⁶ = 10⁻² |
| zero | 10⁰ = 1 |  |
| negativ | 10⁻ⁿ = 1 / 10ⁿ | 10⁻³ = 0,001 |
| putere la putere | (10ᵃ)ᵇ = 10ᵃ·ᵇ | (10⁻³)² = 10⁻⁶ |

## 4. Notația științifică și notația inginerească

**Notația științifică** scrie orice număr ca **m × 10ⁿ**, cu 1 ≤ m < 10 (o singură cifră înaintea virgulei):

```text
0,000 000 000 000 000 000 160 2  =  1,602 × 10⁻¹⁹
```

Exponentul îți spune imediat **mărimea**, iar m îți spune **cifrele**.

**Notația inginerească** folosește un **exponent mereu multiplu de 3** (…, −6, −3, 0, 3, 6, …), iar m poate fi între 1 și 999:

```text
47 000 Ω  =  4,7 × 10⁴ Ω (științifică)  =  47 × 10³ Ω (inginerească)  =  47 kΩ
```

**De ce multiplu de 3?** Fiecărui multiplu de 3 îi corespunde **un prefix** (secțiunea 6), deci notația inginerească se traduce direct în kΩ, mA sau µF.

### Notația „e” din Python și de pe calculator

În cod, „× 10 la” se scrie **e** (de la exponent):

```text
R  = 4.7e3      # 4,7 × 10³  = 4700 Ω
C  = 100e-9     # 100 × 10⁻⁹ = 100 nF
q  = 1.602e-19  # sarcina electronului
```

::: danger ⚠️ Capcană

`10e3` **nu** înseamnă 10³, ci **10 × 10³ = 10 000**. Pentru 1 kΩ scrii `1e3`. Într-un fișier de configurare pentru teste, greșeala asta dă un prag de 10 ori prea mare și trece neobservată la code review.

:::

## 5. Sistemul Internațional (SI): mărime = număr × unitate

O mărime fizică are **două părți**, și ambele contează: **4,7 kΩ** = numărul **4,7** × unitatea **kΩ**. „Curentul e 5” nu spune nimic: poate fi 5 A (periculos pentru un GPIO) sau 5 µA (neglijabil).

**Unitățile fundamentale** sunt **7**: metru (m), kilogram (kg), secundă (s), **amper (A)**, kelvin (K), mol, candela (cd). **Toate celelalte** sunt **derivate** din ele, prin înmulțiri și împărțiri:

| Unitate derivată | Simbol | Din ce e făcută | Ce măsoară |
|---|---|---|---|
| coulomb | C | A · s | sarcina |
| joule | J | N · m | energia |
| volt | V | J / C | tensiunea |
| ohm | Ω | V / A | rezistența |
| siemens | S | 1 / Ω | conductanța (0.2) |
| watt | W | J / s = V · A | puterea |
| hertz | Hz | 1 / s | frecvența |
| farad | F | C / V | capacitatea |

::: info 🧠 Perspectivă

**Unitățile se comportă ca simbolurile algebrice**: se înmulțesc, se împart și se simplifică exact ca literele dintr-o ecuație (în 0.1: „coulombii se simplifică, rămâne J/s = W”). Verificarea unităților e cel mai ieftin test unitar pentru un calcul.

:::

## 6. Prefixele: nume scurte pentru puterile lui 10

Un **prefix** e o literă pusă **în fața unității** care o înmulțește cu o putere a lui 10: **mA** înseamnă **10⁻³ A**.

| Prefix | Simbol | Factor | Zecimal | Pe bancul tău |
|---|---|---|---|---|
| giga | **G** | 10⁹ | 1 000 000 000 | 2,4 GHz (Wi-Fi) |
| mega | **M** | 10⁶ | 1 000 000 | 10 MΩ (multimetru DCV), 24 MHz (analizor) |
| kilo | **k** | 10³ | 1 000 | 10 kΩ (pull-up) |
| — | — | 10⁰ | 1 | 3,3 V |
| mili | **m** | 10⁻³ | 0,001 | 5 mA (LED) |
| micro | **µ** | 10⁻⁶ | 0,000 001 | 10 µF, 8,68 µs (un bit UART) |
| nano | **n** | 10⁻⁹ | 0,000 000 001 | 100 nF (decuplare), 41,7 ns |
| pico | **p** | 10⁻¹² | 0,000 000 000 001 | câțiva pF (breadboard) |

![Figura 14 — Valorile reale din laborator pe aceeași axă; fiecare linie verticală înseamnă încă un factor de 1000](/images/sessions/embedded-hil/m0/fig14_scara_marimilor.png)

*Figura 14 — Valorile reale din laborator pe aceeași axă; fiecare linie verticală înseamnă încă un factor de 1000*

::: danger ⚠️ Capcanele prefixelor

- **m mic față de M mare:** 1 mΩ = 10⁻³ Ω, iar 1 MΩ = 10⁶ Ω: o diferență de **un miliard** de ori, dintr-o singură literă.
- **µ scris ca „u”:** tastaturile n-au litera µ, așa că în datasheet-uri, cod și BOM-uri apar `uF`, `uA`, `us`. Înseamnă același lucru.
- **k e mic:** K mare e kelvin. „10K” pe un rezistor e un abuz tolerat; corect se scrie 10 kΩ.
- **Prefix și unitate lipite:** în „mm”, primul m e prefixul (mili), al doilea e unitatea (metru).

:::

### Notația fără virgulă de pe componente (codul RKM)

Pe componente și pe scheme, virgula se pierde ușor la tipar, așa că **prefixul ține loc de virgulă**:

| Scris | Citit | Valoare |
|---|---|---|
| **4k7** | 4,7 kΩ | 4 700 Ω |
| **2R2** | 2,2 Ω (R = virgulă, fără prefix) | 2,2 Ω |
| **1M5** | 1,5 MΩ | 1 500 000 Ω |
| **4n7** | 4,7 nF | 4,7 × 10⁻⁹ F |

## 7. Conversiile: metoda „înmulțesc cu 1”

![Figura 15 — Scara prefixelor SI: fiecare treaptă înseamnă un factor de 1000](/images/sessions/embedded-hil/m0/fig15_scara_prefixe.png)

*Figura 15 — Scara prefixelor SI: fiecare treaptă înseamnă un factor de 1000*

**Regula vizuală:** între două prefixe vecine diferența e de **1000** de ori. Dacă **cobori** spre o unitate mai mică, numărul **crește**: ai nevoie de mai multe „bucăți mici” pentru aceeași cantitate.

::: tip 💡 Analogia: banii mărunți

5 lei = 500 de bani. Unitatea e mai mică, deci numărul e mai mare, dar suma e aceeași.

:::

### Metoda sigură: factorul de conversie

Un **factor de conversie** e o fracție care **valorează exact 1**, pentru că sus și jos ai aceeași cantitate în unități diferite:

```text
1 000 mA / 1 A  =  1
```

Înmulțind cu 1 nu schimbi valoarea, ci doar **forma**. Alegi fracția astfel încât **unitatea veche să se simplifice**:

```text
0,25 A  ×  (1 000 mA / 1 A)  =  250 mA          ← „A” se simplifică
4 700 pF  ×  (1 nF / 1 000 pF)  =  4,7 nF        ← „pF” se simplifică
```

Metoda se verifică singură: dacă ai pus fracția invers, unitățile **nu se simplifică** (ar ieși A²/mA) și îți dai seama imediat.

### Unități la pătrat și unități compuse

```text
1 mm² = (10⁻³ m)² = 10⁻⁶ m²                    ← și prefixul se ridică la pătrat
1 mAh = 10⁻³ A × 3 600 s = 3,6 A·s = 3,6 C     ← 1 h = 3 600 s
```

### Frecvența și perioada (pe scurt; detalii în 0.4)

- **Frecvența (f)** = **câte repetări pe secundă**, în hertzi: 1 Hz = 1 / s.
- **Perioada (T)** = **cât durează o repetare**, în secunde.
- Una e inversul celeilalte (inversul din 0.2): **T = 1 / f**.

::: tip 💡 Analogia: autobuzul

Dacă un autobuz trece de 4 ori pe oră (frecvența), atunci trece o dată la 15 minute (perioada).

:::

**Două conversii pe care le vei folosi la analizorul logic și la UART:**

```text
analizorul la 24 MHz:  T = 1 / (24 × 10⁶ Hz) ≈ 41,7 ns   (timpul dintre două eșantioane)
UART la 115 200 baud:  T_bit = 1 / 115 200 ≈ 8,68 µs    (durata unui bit)
```

Câte eșantioane prinde analizorul într-un bit UART? 8,68 µs / 41,7 ns ≈ **208**. Nyquist și regula de 4–10× vin în Modulul 7; acum reține că 208 e o marjă foarte confortabilă.

## 8. Prefixele binare: când „kilo” nu înseamnă 1000

Memoria se adresează în **puteri ale lui 2**: 2¹⁰ = **1 024**, foarte aproape de 1 000. Din comoditate, industria a folosit ani la rând „kilo” pentru 1 024, de unde confuziile.

| Simbol | Nume | Valoare |
|---|---|---|
| kB | kilobyte (SI) | 1 000 B |
| **KiB** | kibibyte (binar) | 1 024 B |
| MB | megabyte (SI) | 1 000 000 B |
| **MiB** | mebibyte (binar) | 1 048 576 B |

**Pe placa ta:** în „N16R8”, cei **16 MB** de Flash sunt de fapt **16 MiB** = 16 × 1 048 576 = **16 777 216 bytes**. Cipurile de Flash se vând în **megabiți**: 128 Mbit = 16 MiB.

::: danger ⚠️ Capcană

**b mic = bit** (0 sau 1), **B mare = byte** = 8 biți. 1 MB/s = 8 Mb/s. Când compari o rată de transfer USB cu ce produce analizorul logic, verifică întâi dacă vorbești de biți sau de bytes.

:::

## 9. Ordinul de mărime și estimarea

**Ordinul de mărime** al unui număr e **puterea lui 10 cea mai apropiată** de el, adică exponentul din notația științifică.

- 5 mA = 5 × 10⁻³ A are ordinul de mărime 10⁻³.
- „Două valori diferă cu **3 ordine de mărime**” înseamnă că una e de **~1 000 de ori** mai mare decât cealaltă.

::: tip 💡 Analogia: harta cu zoom

Ordinul de mărime îți spune la ce nivel de zoom ești (oraș, țară, continent), înainte să te uiți la detalii.

:::

### Estimarea: calculul „pe șervețel”

Înainte de orice calcul exact, **rotunjești** la valori comode și verifici dacă rezultatul are sens (estimare Fermi).

**Exemplul 1: cât ține o baterie de 2 000 mAh?**

```text
ESP32 în deep sleep, ~10 µA = 0,01 mA:   2 000 mAh / 0,01 mA = 200 000 h ≈ 22,8 ani (teoretic)
ESP32 activ cu Wi-Fi, ~100 mA:           2 000 mAh / 100 mA  = 20 h
```

Aceeași baterie, o diferență de **10⁴ ori**, adică 4 ordine de mărime. De asta **somnul e principala unealtă de economisire a energiei** în embedded. Bateria se descarcă și singură în câțiva ani, deci cei 22,8 ani sunt o limită teoretică, nu o promisiune.

**Exemplul 2: un rezistor de 0,25 W, pus pe 12 V, cu 1 kΩ, rezistă?**

```text
P = U² / R = 144 / 1 000 ≈ 0,14 W
```

Da, sub 0,25 W, dar se încălzește vizibil.

::: info 🧠 Perspectivă

Estimarea e **oracolul de rezervă**. Dacă un calcul exact sau o măsurătoare iese cu 3 ordine de mărime departe de estimare, aproape sigur ai greșit un prefix sau ai pus aparatul pe alt domeniu, nu ai descoperit fizică nouă.

:::

## 10. Scala logaritmică: furnica și elefantul pe același grafic

![Figura 16 — Același consum de curent pe axă liniară (stânga) și pe axă logaritmică (dreapta)](/images/sessions/embedded-hil/m0/fig16_liniar_vs_log.png)

*Figura 16 — Același consum de curent pe axă liniară (stânga) și pe axă logaritmică (dreapta)*

**Problema (stânga):** pe o axă **liniară**, distanțe egale înseamnă **diferențe egale**. Cei 10 µA din deep sleep sunt de 30 000 de ori mai mici decât vârful de 300 mA, așa că bara lor are înălțimea zero pe hârtie.

**Soluția (dreapta):** pe o axă **logaritmică**, distanțe egale înseamnă **rapoarte egale**: fiecare linie e **×10** față de cea de dedesubt. Toate valorile devin vizibile.

**Cum citești o axă logaritmică:**

- liniile principale sunt **puteri ale lui 10** (0,001; 0,01; 0,1; 1; 10…)
- **nu există zero** pe ea: oricât ai coborî, mai e un ×0,1 dedesubt
- între două linii principale, gradațiile **nu sunt uniforme**: 2 e la ~30% din distanța dintre 1 și 10, nu la 11% (explicația în secțiunea 11)

## 11. Logaritmul: întrebarea inversă puterii

**Puterea** răspunde la „**10 la puterea 3 cât face?**” → 1 000. **Logaritmul** răspunde la întrebarea inversă: „**la ce putere ridic 10 ca să obțin 1 000?**” → 3.

```text
log₁₀(1 000) = 3      pentru că      10³ = 1 000
```

**Se citește:** „logaritm în bază zece din o mie este trei”, pe scurt „log din o mie”. În electronică, „log” fără bază înseamnă aproape mereu baza 10.

::: info 🧠 Definiția

```text
log₁₀(x) = y      înseamnă exact același lucru ca      10ʸ = x
```

:::

![Figura 17 — Puterea și logaritmul: aceeași relație, citită în două direcții](/images/sessions/embedded-hil/m0/fig17_putere_vs_log.png)

*Figura 17 — Puterea și logaritmul: aceeași relație, citită în două direcții*

Cele două grafice sunt **aceeași relație citită în două direcții**: la putere dai exponentul și primești numărul; la logaritm dai numărul și primești exponentul. Sunt operații inverse, la fel ca derivata și integrala din 0.0.

::: tip 💡 Analogia: etajul din blocul puterilor lui 10

Parterul e 1, etajul 1 e 10, etajul 2 e 100, etajul 3 e 1 000. Logaritmul îți spune **la ce etaj stă un număr**. Numărul 2 stă „între etaje”, la etajul 0,301. Numerele subunitare stau la subsol: log(0,01) = −2.

:::

### Tabelul de bază (de citit ca „câte zerouri”)

| x | 0,001 | 0,01 | 0,1 | 1 | 10 | 100 | 1 000 | 10⁶ |
|---|---|---|---|---|---|---|---|---|
| **log(x)** | −3 | −2 | −1 | **0** | 1 | 2 | 3 | 6 |

**Valorile dintre puteri, trei de reținut:** log(2) ≈ **0,301** · log(3) ≈ **0,477** · log(5) ≈ **0,699**. În Python: `math.log10(2)` → 0.30103.

### Regulile logaritmilor (vin direct din regulile puterilor)

Logaritmul **e un exponent**, deci se poartă ca un exponent:

| Regula puterilor (secțiunea 3) | Devine regula logaritmilor | În cuvinte |
|---|---|---|
| 10ᵃ · 10ᵇ = 10ᵃ⁺ᵇ | **log(a · b) = log a + log b** | înmulțirea devine **adunare** |
| 10ᵃ / 10ᵇ = 10ᵃ⁻ᵇ | **log(a / b) = log a − log b** | împărțirea devine **scădere** |
| (10ᵃ)ⁿ = 10ᵃ·ⁿ | **log(aⁿ) = n · log a** | puterea devine **înmulțire** |

**Aplicație, log pentru orice număr:** desparți numărul în cifre × putere de 10.

```text
log(4 700) = log(4,7 × 10³) = log(4,7) + log(10³) = 0,672 + 3 = 3,672
```

Partea întreagă (3) îți spune ordinul de mărime, iar partea cu virgulă (0,672) îți spune cifrele.

![Figura 18 — Rigla logaritmică: pe o scară log, înmulțirea devine adunare de lungimi](/images/sessions/embedded-hil/m0/fig18_rigla_log.png)

*Figura 18 — Rigla logaritmică: pe o scară log, înmulțirea devine adunare de lungimi*

::: details 🔬 Pentru curioși: rigla de calcul

Până la calculatoarele de buzunar (anii 1970), inginerii înmulțeau numere **adunând lungimi** pe două rigle gradate logaritmic: lungimea log 2 plus lungimea log 3 dă lungimea log 6. De aceea gradațiile de pe o axă log sunt neuniforme: 2 e la 0,301 din distanța dintre 1 și 10, iar 5 e la 0,699.

:::

### Ce nu are logaritm

**log(0)** și **log(număr negativ)** **nu există**: nicio putere a lui 10 nu dă 0 sau un număr negativ. Cu cât x se apropie de 0, cu atât log(x) coboară spre **−∞**. De aceea axa logaritmică nu are zero.

### Unde mai întâlnești scări logaritmice

- **Scara Richter:** fiecare grad în plus înseamnă o amplitudine a mișcării solului de **10 ori** mai mare.
- **Auzul:** urechea percepe **rapoarte**, nu diferențe. Un sunet de 10 ori mai puternic nu ți se pare de 10 ori mai tare. De aici vine decibelul.

::: details ⚙️ O altă bază, pentru mai târziu

Există și logaritmul natural, **ln**, cu baza **e ≈ 2,718**. Apare singur în fizica încărcării unui condensator. Îl definim complet înainte de capitolul despre RC, împreună cu exponențiala din formula lui Q(t) din 0.0.

:::

## 12. Decibelul: logaritmul unui raport

Inginerii de telefonie (Bell Labs) au definit **belul** (B), după Alexander Graham Bell, ca logaritmul unui **raport de puteri**. Belul era prea mare pentru uz practic, așa că s-a folosit **a zecea parte din el**: **decibelul** (dB; „deci” = 1/10, ca la decimetru).

### Formula pentru putere

```text
dB = 10 · log(P₂ / P₁)
```

**Se citește:** „decibeli egal zece ori logaritm din P doi supra P unu”.

- **P₁** = puterea de referință (de exemplu, intrarea); **P₂** = puterea pe care o compari (de exemplu, ieșirea)
- **10 ·** vine din „deci”: 1 B = 10 dB

::: danger ⚠️ Capcană

**Decibelul nu e o unitate de putere, ci un raport.** „+3 dB” nu spune câți wați ai; spune **de câte ori** s-a schimbat puterea.

:::

### Formula pentru tensiune: de ce 20 în loc de 10

Puterea depinde de **pătratul** tensiunii: P = U² / R (din 0.1). Înlocuiești și aplici regula **log(aⁿ) = n · log a**:

```text
dB = 10 · log(P₂/P₁) = 10 · log((U₂/U₁)²) = 10 · 2 · log(U₂/U₁) = 20 · log(U₂/U₁)
```

Pasul de la (U₂²/R) / (U₁²/R) la U₂²/U₁² presupune aceeași rezistență R, care se simplifică. În practică, formula cu 20 se folosește pentru orice raport de tensiuni.

![Figura 19 — Stânga: același raport dă decibeli diferiți pentru putere și pentru tensiune. Dreapta: scara dBm](/images/sessions/embedded-hil/m0/fig19_decibeli.png)

*Figura 19 — Stânga: același raport dă decibeli diferiți pentru putere și pentru tensiune. Dreapta: scara dBm*

### Tabelul de memorat (cu calcul, nu pe de rost)

| Raport | Putere (10·log) | Tensiune (20·log) |
|---|---|---|
| ×10 | **+10 dB** | **+20 dB** |
| ×2 | **+3 dB** (10 × 0,301) | **+6 dB** (20 × 0,301) |
| ×1 | **0 dB** (log 1 = 0) | **0 dB** |
| ×0,5 | **−3 dB** | **−6 dB** |
| ×0,707 | −1,5 dB | **−3 dB** |
| ×0,1 | **−10 dB** | **−20 dB** |

::: info 🧠 Punctul de −3 dB

Apare peste tot în electronică. Înseamnă **jumătate din putere**, adică tensiunea × 0,707 (0,707 × 0,707 ≈ 0,5). Așa se definesc „frecvența de tăiere” a unui filtru RC și „lățimea de bandă” a unui instrument. Îl calculăm la condensator.

:::

### De ce decibelii sunt atât de practici

- **Comprimă intervale uriașe:** un raport de putere de 1 000 000 000 devine **90 dB**.
- **Înmulțirile devin adunări** (regula log(a · b)): un amplificator de **+20 dB**, urmat de un cablu care pierde **−6 dB**, dă în total **+14 dB**. Nu mai înmulțești 10 × 0,5; aduni.

### dBm: decibeli față de o referință fixă

Dacă referința P₁ e fixată la **1 mW**, decibelul devine o măsură **absolută** de putere:

```text
dBm = 10 · log(P / 1 mW)
```

- **0 dBm** = 1 mW; **+20 dBm** = 100 mW (ordinul de mărime al unui emițător Wi-Fi); **−60 dBm** = 10⁻⁶ mW = **1 nW**

> **🔧 Pe placa ta: RSSI**
>
> ESP-IDF raportează puterea semnalului Wi-Fi recepționat (**RSSI**, Received Signal Strength Indicator) în **dBm**, cu valori negative, de exemplu −55 sau −80. Ca reper orientativ, −50 dBm e un semnal foarte bun, iar −90 dBm e aproape de limita la care conexiunea mai funcționează. „−63 dBm” față de „−60 dBm” înseamnă **jumătate** din putere, deși cifrele par apropiate.

## 13. ppm: procente pentru lucruri foarte precise

**Procentul** (0.2) e o parte dintr-o sută: 1% = 10⁻². Când toleranțele sunt mult mai mici, se folosește **ppm** (parts per million), adică părți dintr-un milion:

```text
1 ppm = 10⁻⁶ = 0,0001%
```

**Exemplu:** placa ESP32-S3 are un cristal de **40 MHz**. Dacă toleranța lui ar fi ±10 ppm:

```text
40 × 10⁶ Hz × 10 × 10⁻⁶ = 400 Hz      → frecvența reală e între 39 999 600 și 40 000 400 Hz
```

Pare neglijabil, dar abaterea se adună în timp. Pe ea se sprijină precizia baud rate-ului UART și a ceasului intern (Modulul 4).

## 14. Pe banc și unghiul QA

> **🔧 Pe banc**
>
> | Experiment | Ce faci | Ce aplici |
> |---|---|---|
> | 1. Codul culorilor | Ia un rezistor din set. A treia bandă e **multiplicatorul**, adică exponentul lui 10. Galben-violet-roșu = 4, 7, ×10² = **4 700 Ω = 4k7**. Verifică apoi cu multimetrul pe Ω. | puteri, prefixe, RKM |
> | 2. Coduri SMD | Codul din 3 cifre are ultima cifră ca exponent: **472** = 47 × 10² = 4,7 kΩ; **103** = 10 kΩ; **4R7** = 4,7 Ω | notația inginerească |
> | 3. Condensatoare | Codul **104** = 10 × 10⁴ pF = 100 000 pF = **100 nF** (codurile de condensatoare se citesc în pF) | conversii între prefixe |
> | 4. Auto-range | Măsoară pinul 3V3, apoi o tensiune mică. **Citește unitatea de pe afișaj înainte de cifre**: aparatul schimbă singur intervalul, mV sau V. | prefixe |
> | 5. Calcul înainte de captură | La 115 200 baud, un bit durează 8,68 µs; la 24 MHz, analizorul ia ~208 eșantioane pe bit. Notează predicția și o verifici la Modulul 7. | T = 1/f, estimare |

::: warning 🧪 Unghiul QA

- **Unitățile sunt parte din date.** În 1999, sonda **Mars Climate Orbiter** s-a pierdut pentru că o echipă a trimis impulsul în lbf·s (livre-forță ori secunde), iar software-ul NASA îl aștepta în N·s. Regula de banc: **unitatea intră în numele variabilei** (`current_uA`, `timeout_ms`, `vbus_mV`) și în coloanele din log-uri și CSV-uri.
- **Toleranță relativă vs absolută.** `pytest.approx(1.98, rel=0.02)` acceptă ±2% din valoare, iar `abs=0.01` acceptă ±10 mV fix. Pentru mărimi care acoperă mai multe ordine de mărime (curenți de la µA la sute de mA), toleranța relativă e cea corectă: una absolută de 1 mA ar face ca orice consum de deep sleep să „treacă” testul.
- **Grafice logaritmice în rapoarte.** Când consumul sau timpii de răspuns acoperă mai multe ordine de mărime, o axă liniară **ascunde** exact problemele care contează, de exemplu un deep sleep care consumă 2 mA în loc de 10 µA.
- **Atenție la `10e3` în fișierele de configurare.** E o eroare de un ordin de mărime care arată corect la prima vedere; merită verificată la code review ca un off-by-one.

:::

## Recapitulare

| Concept | Ideea în 1 rând | Exemplu |
|---|---|---|
| Putere | înmulțire repetată; exponentul = câte zerouri | 10³ = 1 000 |
| Reguli | × → adunare de exponenți; / → scădere | 10³ · 10⁻⁶ = 10⁻³ |
| Exponent negativ | împărțire: 10⁻ⁿ = 1/10ⁿ | 10⁻³ = 0,001 |
| Notația inginerească | exponent multiplu de 3 → prefix | 47 × 10³ Ω = 47 kΩ |
| e în Python | „× 10 la” | 4.7e3 = 4 700; atenție, 10e3 = 10 000 |
| Prefix | treaptă de ×1 000 | 4,7 mA = 4 700 µA |
| Factor de conversie | înmulțești cu o fracție egală cu 1 | 0,25 A × (1 000 mA / 1 A) |
| Perioadă | T = 1/f | 24 MHz → 41,7 ns |
| MiB | 2²⁰ = 1 048 576 B | 16 MiB Flash = 16 777 216 B |
| Ordin de mărime | puterea lui 10 cea mai apropiată | 10 µA vs 100 mA: 4 ordine |
| Scală log | distanțe egale = rapoarte egale | fiecare linie ×10 |
| Logaritm | „la ce putere ridic 10?” | log(1 000) = 3, log 2 ≈ 0,301 |
| Decibel (putere) | 10 · log(P₂/P₁) | ×2 → +3 dB |
| Decibel (tensiune) | 20 · log(U₂/U₁) | ×0,707 → −3 dB |
| dBm | dB față de 1 mW | −60 dBm = 1 nW |
| ppm | 10⁻⁶ | 40 MHz ± 10 ppm = ±400 Hz |

## ✅ Verifică-te

Încearcă întâi singur, pe hârtie. Deschide răspunsul abia după ce ai scris varianta ta.

**1.** Cât face 10⁴ · 10⁻⁷? Dar (10⁻²)³?

::: details Răspuns

10⁴⁺⁽⁻⁷⁾ = **10⁻³** = 0,001. (10⁻²)³ = 10⁻² ˣ ³ = **10⁻⁶**.

:::

**2.** Convertește 0,033 A în mA și în µA.

::: details Răspuns

0,033 × 1 000 = **33 mA**; 33 × 1 000 = **33 000 µA**. Cobori două trepte, deci numărul crește de două ori cu ×1 000.

:::

**3.** Vrei un prag de 1 kΩ într-un test Python și scrii R_MAX = 10e3. Ce ai obținut de fapt?

::: details Răspuns

10 × 10³ = **10 000 Ω = 10 kΩ**, de 10 ori mai mult decât voiai. Corect: `1e3`.

:::

**4.** Cât e log(0,01)? Dar log(5 000), știind că log 5 ≈ 0,699?

::: details Răspuns

log(0,01) = log(10⁻²) = **−2**. log(5 000) = log(5 × 10³) = 0,699 + 3 = **3,699**.

:::

**5.** O tensiune scade de la 2 V la 0,2 V. Câți dB are schimbarea?

::: details Răspuns

E un raport de **tensiune**, deci folosești 20 · log: 20 · log(0,2 / 2) = 20 · log(0,1) = 20 · (−1) = **−20 dB**.

:::

**6.** Un amplificator de +20 dB, urmat de un cablu cu −6 dB. Care e câștigul total, în dB și ca raport de tensiune?

::: details Răspuns

+20 − 6 = **+14 dB**. Ca raport de tensiune: 10^(14/20) = 10^0,7 ≈ **5×**. Verificare: amplificatorul dă ×10, cablul ×0,5, iar 10 × 0,5 = 5.

:::

**7.** Ce valori au rezistorul SMD 223 și condensatorul cu codul 473?

::: details Răspuns

223 = 22 × 10³ = **22 kΩ**. 473 = 47 × 10³ pF = 47 000 pF = **47 nF**.

:::

**8.** ESP32-ul raportează RSSI = −60 dBm. Ce putere e asta, în wați? Și ce înseamnă −63 dBm?

::: details Răspuns

−60 dBm = 10⁻⁶ mW = 10⁻⁹ W = **1 nW**. −63 dBm înseamnă cu 3 dB mai puțin, adică **jumătate** din putere: ~0,5 nW.

:::

**9.** La 9 600 baud, cât durează un bit și câte eșantioane ia analizorul la 24 MHz?

::: details Răspuns

T_bit = 1 / 9 600 ≈ **104,2 µs**. Eșantioane: 24 × 10⁶ / 9 600 = **2 500 pe bit**.

:::

**10.** De ce nu există log(0)?

::: details Răspuns

Pentru că nicio putere a lui 10 nu dă 0. Cu cât x se apropie de 0, cu atât exponentul necesar coboară spre −∞. De aceea o axă logaritmică nu are zero.

:::

---

- ⬅️ [Capitolul 0.2: Scheme, Kirchhoff și divizorul de tensiune](/ro/sessions/embedded-hil/session-0-2)
- ➡️ **Următorul capitol:** [Capitolul 0.4: Semnale: sinus, frecvență, fază, RMS și factorul de creastă](/ro/sessions/embedded-hil/session-0-4)
