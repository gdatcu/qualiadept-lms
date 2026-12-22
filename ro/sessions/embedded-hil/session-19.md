---
title: "Sesiunea 19: Breadboard-ul, cablurile DuPont și clemele crocodil"
description: "citești harta internă a breadboard-ului: benzi, șine de alimentare, canalul central; explici contactul cu arc și rezistența de contact, inclusiv de ce scad"
---

# Sesiunea 19: Breadboard-ul, cablurile DuPont și clemele crocodil

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-19.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-19-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_3_Prototipare.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 3 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- citești **harta internă** a breadboard-ului: benzi, șine de alimentare, canalul central;
- explici contactul cu arc și **rezistența de contact**, inclusiv de ce scade când strângi mai tare și cum se uzează;
- calculezi rezistența unui fir din **AWG** și lungime și deosebești cuprul de aluminiul placat cu cupru (CCA);
- faci **bugetul de rezistență** al unei legături și calculezi căderea de tensiune pe ea;
- estimezi **capacitatea** dintre rânduri și **inductanța** firelor și explici ce înseamnă pentru semnale;
- folosești clemele crocodil și codul de culori ca să reduci greșelile de montaj;
- verifici breadboard-ul și cablurile pe banc, inclusiv cu testul de flexare cu MIN/MAX.
:::

În schemă, o linie între două componente e un conductor ideal: zero ohmi, zero capacitate, zero inductanță. Pe banc, linia aceea e un arc de metal care strânge un pin, un fir subțire sertizat într-un capăt de plastic și încă un arc la celălalt capăt. Capitolul te învață să vezi legătura reală: ce rezistență are, ce capacitate și ce inductanță adaugă, când contează și cum găsești cu UT139C firul care „merge uneori”.

> **📋 Sursa datelor**
>
> **Breadboard-ul tău, cod 27664, 1660 de puncte:** nu am găsit o fișă publică pentru acest cod. Structura de mai jos e cea a unui breadboard standard de 830 de puncte; 1660 corespunde de obicei unei plăci cu **două zone de 630 de puncte și patru șine de câte 100**, dar asta **verifici pe placa ta** (secțiunea [Sesiunea 16](/ro/sessions/embedded-hil/session-16)). **Date publicate pentru un breadboard tipic** (BusBoard BB830): 630 de puncte în zona de circuit plus 200 pe șine, contacte din **bronz fosforos nichelat**, carcasă din ABS. Pasul de **2,54 mm (0,1″)** și canalul central de **7,62 mm (0,3″)** sunt din fișa unei plăci-copie a acestui format (Proto-Advantage SBB830). **Cablurile DuPont și clemele crocodil** nu au fișe în inventar: grosimea, materialul și rezistențele sunt **ilustrative**. Capacitățile și inductanțele parazite sunt **ordine de mărime**, nu valori măsurate pe placa ta.

**🆕 Concepte noi:** harta internă a breadboard-ului (benzi, șine, canalul central) · contactul cu arc și rezistența de contact · punctele reale de contact · uzura contactelor · grosimea firelor (AWG) · cuprul vs aluminiul placat cu cupru (CCA) · bugetul de rezistență al unei legături · căderea de tensiune pe cablaj · capacitatea parazită (condensatorul plan) · inductanța unui fir și V = L · di/dt · reactanța X_C și X_L · diafonia capacitivă (divizorul capacitiv) · testul de flexare · limita de rezoluție a aparatului

::: details 🔣 Notații noi în Modulul 3 (deschide când întâlnești un simbol nou)

| Semn | Cum se citește | Ce înseamnă |
|---|---|---|
| AWG | „a-ve-ge” | American Wire Gauge: numărul care dă grosimea firului; număr mai mare = fir mai subțire (Sesiunea 19) |
| CCA | — | aluminiu placat cu cupru: fir mai ieftin, cu rezistență mai mare decât cuprul (Sesiunea 19) |
| R_c | „R contact” | rezistența electrică a unui contact (aici, nu rezistența termică din Sesiunea 15) (Sesiunea 19) |
| F | „forța” | forța de apăsare a arcului contactului, în newtoni (Sesiunea 19) |
| ε₀, ε_r | „epsilon zero”, „epsilon r” | permitivitatea vidului (8,85 · 10⁻¹² F/m) și permitivitatea relativă a materialului dintre conductoare (Sesiunea 19) |
| C_p | „C parazit” | capacitatea nedorită dintre două conductoare apropiate (Sesiunea 19) |
| L, H | „inductanța”, „henry” | inductanța unui conductor; 1 nH = 10⁻⁹ H (Sesiunea 19) |
| X_C, X_L | „reactanța capacitivă / inductivă” | cât „se opune” un condensator sau o inductanță unui semnal alternativ de frecvență f, în ohmi (Sesiunea 19) |
| di/dt, dV/dt | „de i pe de t” | viteza de variație a curentului sau a tensiunii (derivata, Sesiunea 1) (Sesiunea 19) |
| R_nom, t | „R nominal”, „toleranța” | valoarea marcată și abaterea maximă garantată, ca fracție (1 % = 0,01) (Sesiunea 20) |
| E6, E12, E24, E96 | — | seriile de valori preferate: 6, 12, 24 sau 96 de valori pe decadă (Sesiunea 20) |
| q | „raportul” | raportul dintre două valori vecine dintr-o serie E: q = 10^(1/n) (Sesiunea 20) |
| P_n | „P nominal” | puterea maximă disipată continuu, din fișă (Sesiunea 20) |
| α, TCR | „alfa” | coeficientul de temperatură al rezistenței, în ppm/°C (Sesiunea 20) |
| k_B | „ka Boltzmann” | constanta lui Boltzmann, 1,38 · 10⁻²³ J/K, din formula zgomotului termic (Sesiunea 20) |
| V_OH, R_out | „V output high”, „R out” | tensiunea de ieșire pentru „1” și rezistența internă a ieșirii unui pin (Sesiunea 21) |
| V_F | „V forward” | tensiunea directă a unui LED sau a unei diode, la curentul de lucru (Sesiunea 21) |
| V_IH, V_IL | „V input high / low” | pragul peste care intrarea citește sigur „1” și sub care citește sigur „0” (Sesiunea 21) |
| R_pu | „R pull-up” | rezistorul care trage o intrare spre 3,3 V (Sesiunea 21) |
| k | „raportul divizorului” | k = R2 / (R1 + R2), fracțiunea din tensiune care ajunge la ieșire (Sesiunea 21) |
| R_Th | „R Thévenin” | rezistența internă a unui circuit văzut dintr-un punct; la divizor R1 ∥ R2 (Sesiunea 8, Sesiunea 21) |
| LSB | „ef es be” | cea mai mică treaptă a unui ADC (least significant bit) (Sesiunea 21) |
| f_c | „frecvența de tăiere” | frecvența de la care un filtru RC începe să atenueze: 1 / (2π · R · C) (Sesiunea 21) |
| ESR, ESL | „e-es-er”, „e-es-el” | rezistența și inductanța în serie ale unui condensator real (Sesiunea 22) |
| f_r | „f rezonanță” | frecvența de rezonanță proprie a unui condensator: 1 / (2π · √(ESL · C)) (Sesiunea 22) |
| Z₀ | „Z zero” | impedanța caracteristică a unui circuit LC: √(L / C), în ohmi (Sesiunea 22) |
| f₀ | „f zero” | frecvența proprie de oscilație a unui circuit LC (Sesiunea 22) |
| ζ | „zeta” | factorul de amortizare: ζ = R / (2 · Z₀); 1 = amortizare critică (Sesiunea 22) |
| t_r | „t rise” | timpul de urcare al unui front, între 10 % și 90 % (Sesiunea 22) |
| BW | „bandwidth” | banda de frecvență ocupată de un semnal sau văzută de un instrument; BW ≈ 0,35 / t_r (Sesiunea 22) |
| TP0 … TP5 | „te-pe” | punctele de test ale montajului: locurile numerotate unde pui sondele (Sesiunea 23) |
| J2, J3 | „jumper” | fire DuPont de separare, deschise până în Modulul 4 (Sesiunea 23) |
| net, netlist | „rețea”, „lista de rețele” | mulțimea punctelor legate electric; lista tuturor rețelelor unui montaj (Sesiunea 23) |
| u(V) | „incertitudinea lui V” | incertitudinea unei citiri de tensiune, din precizia aparatului (Sesiunea 12, Sesiunea 23) |

:::

> 💡 Știai că? Această sesiune este **Capitolul 3.1** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

---

**📘 Partea A — Breadboard-ul**

## Capitolul 1: Harta internă {#capitolul-1}

![Fig. 1 — Interiorul unei secțiuni de 830 de puncte (schematic, cu mai puține coloane): ce găuri sunt legate între ele](/images/sessions/embedded-hil/m3/fig108_harta_breadboard.png)
<span class="image-caption">**Fig. 1** — Interiorul unei secțiuni de 830 de puncte (schematic, cu mai puține coloane): ce găuri sunt legate între ele</span>

Breadboard-ul e o carcasă de plastic cu găuri pe o rețea de 2,54 mm, sub care stau **benzi metalice**. Toate găurile de deasupra aceleiași benzi sunt legate electric. Regula, pentru formatul standard:

| Zona | Ce e legat | Ce NU e legat |
|---|---|---|
| **zona de circuit** | cele 5 găuri ale unei coloane, a–e; separat, cele 5 găuri f–j | a–e cu f–j (îi desparte canalul central); o coloană cu vecina ei |
| **canalul central** | — | nimic nu trece peste el: acolo stă un circuit integrat sau o placă, cu un rând de pini pe fiecare parte |
| **șinele** (+ roșu, − albastru) | găurile de-a lungul plăcii, pe aceeași linie | șina + cu șina −; **la unele plăci, jumătatea stângă cu cea dreaptă** |

::: tip 💡 Analogia QualiAdept: blocurile de pe o stradă

Fiecare coloană de 5 găuri e un bloc cu 5 apartamente care au aceeași adresă electrică. Canalul central e bulevardul: blocurile de pe o parte nu sunt legate de cele de pe cealaltă. Șinele sunt conductele de apă care trec pe lângă toate blocurile; uneori conducta e întreruptă la mijlocul străzii, și nu vezi asta de afară.

:::

::: danger ⚠️ Șinele întrerupte la mijloc

Pe unele breadboard-uri, șinele de alimentare sunt împărțite în două jumătăți (marcajul colorat se întrerupe sau nu). Dacă alimentezi doar jumătatea stângă, componentele din dreapta nu primesc nimic. Nu ghicești: verifici cu bipul (secțiunea 7, testul 1) și, dacă e cazul, legi jumătățile cu un fir scurt.

:::

## Capitolul 2: Contactul: un arc care strânge pinul {#capitolul-2}

![Fig. 2 — Stânga: lamela metalică strânge pinul. Dreapta: rezistența de contact scade cu forța arcului și crește când suprafețele sunt oxidate (ilustrativ)](/images/sessions/embedded-hil/m3/fig109_contact.png)
<span class="image-caption">**Fig. 2** — Stânga: lamela metalică strânge pinul. Dreapta: rezistența de contact scade cu forța arcului și crește când suprafețele sunt oxidate (ilustrativ)</span>

Sub fiecare gaură, banda metalică are o pereche de lamele elastice. Pinul împinge lamelele în lateral, iar ele îl strâng înapoi cu o forță F. Curentul trece din bandă în pin prin **punctele în care metalul atinge efectiv metalul**.

### 2.1 De ce contează forța: punctele reale de contact

Două suprafețe metalice, oricât de netede par, se ating doar în câteva **puncte microscopice** (vârfurile asperităților). Suprafața reală de contact e o fracțiune minusculă din cea aparentă. Curentul trebuie să se strângă prin aceste puncte, iar această strangulare are o rezistență: **rezistența de contact R_c**.

Cu forță mai mare, asperitățile se turtesc, apar mai multe puncte de contact și R_c scade. Pentru un contact curat, dependența tipică e:

```text
R_c ∝ 1 / √F
```

Se citește „R contact proporțional cu unu supra radical din F”. Semnul ∝ înseamnă „proporțional cu”: dacă forța crește de 4 ori, R_c scade de √4 = 2 ori. Graficul din dreapta arată tendința; valorile sunt ilustrative.

::: details 🔬 Pentru curioși: formula unui singur punct de contact

Pentru un singur punct circular de rază a, rezistența de strangulare e aproximativ R = ρ / (2a), unde ρ e rezistivitatea metalului ([Sesiunea 2](/ro/sessions/embedded-hil/session-2)). Pentru cupru (ρ ≈ 1,7 · 10⁻⁸ Ω·m) și a = 10 µm: R ≈ 1,7 · 10⁻⁸ / (2 · 10⁻⁵) ≈ 0,9 mΩ. Un contact real are câteva astfel de puncte, plus straturi subțiri de oxid sau de nichel pe suprafață, de aceea ajunge la zeci de miliohmi.

:::

### 2.2 Uzura contactelor

Lamelele sunt arcuri: dacă le deschizi prea mult, se deformează plastic și nu mai revin. După aceea, strâng mai slab orice pin, iar R_c crește și devine instabilă (zona roz din grafic).

| Ce strică un contact | De ce | Ce faci |
|---|---|---|
| terminale groase (rezistori de 1–2 W, fire rigide groase, pini de conectoare mari) | deschid lamelele peste limita lor elastică | nu le introduci; folosești un fir subțire lipit de terminal |
| introducerea în unghi sau răsucirea pinului | îndoaie o singură lamelă | introduci drept, vertical |
| zeci de cicluri pe aceeași gaură | oboseala metalului | muți circuitul pe o zonă mai puțin folosită |
| umezeală, mâini murdare, flux pe pini | oxidare și depuneri pe suprafață | pinii curați; după lipire, cureți fluxul cu alcool izopropilic ([Sesiunea 14](/ro/sessions/embedded-hil/session-14)) |

::: info 🧠 Breadboard-ul e un consumabil

Un breadboard nu e o componentă permanentă de laborator, ci o piesă care se uzează. Zonele folosite des devin, în timp, sursa defectelor intermitente. Marchează coloanele suspecte (un punct cu markerul) și nu le mai folosi pentru alimentare sau masă.

:::

### 2.3 Plăcile late: ESP32-S3 pe breadboard

O placă de dezvoltare stă **peste canalul central**, cu un rând de pini în zona a–e și celălalt în zona f–j. Plăcile late acoperă însă aproape toate găurile libere ale coloanelor: adesea rămâne **o singură gaură liberă pe o parte** și niciuna pe cealaltă. Câte rămân pe placa ta depinde de distanța dintre rândurile de pini ale plăcii ESP32 și de breadboard.

- Înainte de orice montaj, pui placa (cu pinii lipiți în [Sesiunea 18](/ro/sessions/embedded-hil/session-18)) pe breadboard și **numeri găurile libere** de fiecare parte.
- Dacă nu ajung, folosești cele două zone ale breadboard-ului de 1660 de puncte sau scoți o șină de alimentare (la multe breadboard-uri, șinele se pot detașa), ca placa să stea peste marginea dintre două zone. Vezi ce permite placa ta.
- Nu forța placa: pinii îndoiți și lamelele deschise în unghi strică ambele piese.

### 2.4 Breadboard-ul tău de 1660 de puncte

> **🔧 De verificat pe placa ta**
>
> - Câte zone de circuit are (de obicei două, a câte 630 de puncte) și câte șine (de obicei patru perechi)?
> - Șinele sunt continue pe toată lungimea sau împărțite la mijloc?
> - Zonele de circuit sunt legate între ele (de obicei nu)?
> - Are pe spate o folie adezivă (atenție: odată lipită, placa nu se mai desprinde ușor) sau o placă metalică?
>
> Răspunsurile le obții cu testul 1 din secțiunea 7 și le notezi în checklist.

---

**📘 Partea B — Cablurile DuPont**

## Capitolul 3: Ce e un cablu DuPont {#capitolul-3}

Un cablu DuPont (jumper) e un fir multifilar subțire, cu un **capăt sertizat** la fiecare extremitate: tată (pin) sau mamă (soclu), într-o carcasă de plastic cu pas de 2,54 mm. **Sertizarea** înseamnă că metalul capătului e strâns mecanic în jurul firului, fără lipitură: contactul ține prin presiune, ca la breadboard.

| Tip | Capete | Folosești pentru |
|---|---|---|
| tată–tată (M–M) | pin la ambele capete | legături în breadboard |
| tată–mamă (M–F) | pin la un capăt, soclu la celălalt | de la pinii plăcii ESP32 sau ai unui modul la breadboard |
| mamă–mamă (F–F) | soclu la ambele capete | între doi pini (de exemplu ESP32 direct la analizorul logic) |

## Capitolul 4: Grosimea firului: AWG {#capitolul-4}

![Fig. 3 — Stânga: rezistența cuprului pe metru, în funcție de AWG. Dreapta: din ce se compune rezistența unei legături cu un singur fir (valori ilustrative pentru sertizări și contacte)](/images/sessions/embedded-hil/m3/fig110_awg.png)
<span class="image-caption">**Fig. 3** — Stânga: rezistența cuprului pe metru, în funcție de AWG. Dreapta: din ce se compune rezistența unei legături cu un singur fir (valori ilustrative pentru sertizări și contacte)</span>

Grosimea firelor se dă de obicei în **AWG** (American Wire Gauge). Scara e inversă (număr mai mare = fir mai subțire) și logaritmică ([Sesiunea 4](/ro/sessions/embedded-hil/session-4)):

```text
d = 0,127 mm × 92^((36 − n) / 39)
```

Se citește „d egal 0,127 milimetri ori 92 la puterea 36 minus n, supra 39”. **d** e diametrul firului, **n** e numărul AWG. Formula vine din definiția scării: firul de 36 AWG are 0,127 mm, firul de 0000 AWG are 11,7 mm, iar între ele sunt 39 de trepte egale în scară logaritmică. Două consecințe utile:

- la fiecare **+6 AWG**, diametrul se înjumătățește (92^(6/39) ≈ 2);
- la fiecare **+3 AWG**, aria secțiunii se înjumătățește, deci **rezistența se dublează** (din [Sesiunea 2](/ro/sessions/embedded-hil/session-2): R = ρ · L / A).

**Exemplu, firul de 28 AWG**, des întâlnit la cablurile DuPont: d = 0,127 × 92^(8/39) ≈ 0,32 mm, aria A = π · (0,16 mm)² ≈ 0,081 mm². Cu rezistivitatea cuprului ρ = 0,0172 Ω·mm²/m:

```text
R = ρ · L / A = 0,0172 × 0,2 / 0,081 ≈ 0,042 Ω   (fir de 20 cm)
```

| AWG | Diametru | Cupru, Ω/m | Fir de 20 cm |
|---|---|---|---|
| 22 | 0,64 mm | 0,053 | 11 mΩ |
| 24 | 0,51 mm | 0,084 | 17 mΩ |
| 26 | 0,40 mm | 0,134 | 27 mΩ |
| 28 | 0,32 mm | 0,212 | 42 mΩ |

::: danger ⚠️ Cupru sau CCA?

Multe cabluri ieftine folosesc **CCA** (aluminiu placat cu cupru): un miez de aluminiu cu un strat subțire de cupru. Aluminiul are rezistivitatea ~0,028 Ω·mm²/m, deci un fir CCA are o rezistență de ~1,5–1,6 ori mai mare decât unul de cupru de aceeași grosime (ilustrativ). Pentru semnale contează puțin; pentru curent mare, mai mult. Dacă un cablu e marcat, verifici; dacă nu, îl tratezi ca necunoscut și îl măsori.

:::

## Capitolul 5: Bugetul de rezistență și căderea de tensiune {#capitolul-5}

O legătură reală are mai multe rezistențe **în serie** ([Sesiunea 3](/ro/sessions/embedded-hil/session-3)): contactul breadboard-ului, sertizarea, firul, a doua sertizare, al doilea contact. Iar curentul trebuie să facă și **drumul de întoarcere**, prin firul de masă. Exemplu ilustrativ: alimentezi un modul prin două fire DuPont de 20 cm, 28 AWG (dus și întors):

| Element | Câte | Fiecare (ilustrativ) | Total |
|---|---|---|---|
| fir de 20 cm, 28 AWG Cu | 2 | 42 mΩ | 85 mΩ |
| sertizări | 4 | 15 mΩ | 60 mΩ |
| contacte breadboard | 4 | 20 mΩ | 80 mΩ |
| **total legătură** |  |  | **≈ 0,23 Ω** |

Cu legea lui Ohm ([Sesiunea 2](/ro/sessions/embedded-hil/session-2)), la vârful de consum al ESP32-S3 la transmisia Wi-Fi (până la ~340 mA, din fișa tehnică, [Sesiunea 9](/ro/sessions/embedded-hil/session-9)):

```text
ΔU = I · R = 0,34 A × 0,23 Ω ≈ 0,08 V
```

Pierzi ~80 mV, acceptabil. Acum aceeași legătură cu **contacte uzate**, de 0,5 Ω fiecare (ilustrativ): R ≈ 0,085 + 0,06 + 4 × 0,5 ≈ 2,1 Ω și ΔU ≈ 0,34 × 2,1 ≈ **0,7 V**. Dintr-o alimentare de 3,3 V ajung la placă ~2,6 V exact în momentul transmisiei, ceea ce poate declanșa resetarea de protecție la tensiune scăzută (brown-out, Modulul 4). Simptomul: placa se resetează „aleator”, doar când transmite.

::: info 🧠 Defectul apare doar sub sarcină

Cu placa în repaus (zeci de mA), aceleași contacte uzate pierd doar câteva zecimi de volt și totul pare în regulă. Defectul apare doar la vârful de curent. E motivul pentru care o alimentare se verifică **în timpul** funcționării, nu doar în gol, și motivul pentru care placa ESP32 e alimentată de obicei direct prin USB, nu prin fire lungi din breadboard.

:::

::: danger ⚠️ Curentul maxim prin breadboard

Fișele breadboard-urilor ieftine nu dau, de obicei, un curent maxim. Contactele sunt făcute pentru semnale și pentru alimentarea unor circuite mici: sute de miliamperi, nu amperi (ordin de mărime, ilustrativ). Puterea disipată într-un contact e P = I² · R ([Sesiunea 2](/ro/sessions/embedded-hil/session-2)): la 1 A printr-un contact de 0,5 Ω, 0,5 W într-un punct minuscul, suficient ca să încălzească și să deformeze plasticul.

:::

---

**📘 Partea C — Parazitii: capacitatea și inductanța legăturilor**

## Capitolul 6: Capacitatea dintre rânduri și inductanța firelor {#capitolul-6}

### 6.1 Capacitatea parazită: condensatorul plan

Din [Sesiunea 6](/ro/sessions/embedded-hil/session-6): orice două conductoare separate de un izolator formează un condensator. Două benzi metalice vecine din breadboard sunt exact asta: două plăci paralele, separate de plastic și aer. Pentru un condensator plan:

```text
C = ε₀ · ε_r · A / d
```

| Simbol | Ce e | Pentru două benzi vecine (ilustrativ) |
|---|---|---|
| ε₀ | permitivitatea vidului | 8,85 · 10⁻¹² F/m (constantă) |
| ε_r | permitivitatea relativă: de câte ori „ajută” materialul dintre plăci | ~2 (amestec de ABS ~3 și aer 1) |
| A | aria fețelor care se privesc | ~12,7 mm × 6 mm ≈ 76 mm² = 7,6 · 10⁻⁵ m² |
| d | distanța dintre fețe | ~2 mm = 2 · 10⁻³ m |

```text
C ≈ 8,85 · 10⁻¹² × 2 × 7,6 · 10⁻⁵ / 2 · 10⁻³ ≈ 0,7 pF
```

Modelul dă o limită de jos: câmpul electric se „revarsă” și pe la margini, iar pinii și firele introduse adaugă capacitate. Valorile citate de obicei pentru rânduri vecine de breadboard sunt **de ordinul câtorva picofarazi** (ilustrativ, de verificat). În exemplele de mai jos folosim 3 pF.

### 6.2 Inductanța unui fir

Orice curent produce în jurul firului un **câmp magnetic**, care stochează energie. Când curentul încearcă să se schimbe, câmpul se opune schimbării: apare o tensiune care împinge înapoi. Proprietatea se numește **inductanță** (L, în henry, H):

```text
V = L · di/dt
```

Se citește „V egal L ori de i pe de t”. **di/dt** e viteza de variație a curentului, adică derivata lui ([Sesiunea 1](/ro/sessions/embedded-hil/session-1)): cu cât curentul se schimbă mai repede, cu atât tensiunea indusă e mai mare. O regulă practică pentru un fir izolat: **~1 nH pe milimetru** (ordin de mărime), deci un fir DuPont de 20 cm are ~**200 nH**.

**Exemplu:** consumul ESP32 sare cu 0,3 A când pornește transmisia. Dacă saltul durează 1 µs: V = 200 · 10⁻⁹ × 0,3 / 10⁻⁶ = **0,06 V**. Dacă durează 100 ns: **0,6 V**, o „gaură” scurtă în alimentare exact pe firul lung (valori ilustrative). Remediul vine în [Sesiunea 22](/ro/sessions/embedded-hil/session-22): un condensator de decuplare lângă consumator, care furnizează curentul rapid local.

::: tip 💡 Analogia QualiAdept: inerția apei din țeavă

Inductanța e inerția curentului, ca inerția apei dintr-o țeavă lungă: nu poți porni sau opri brusc curgerea fără o „lovitură de berbec”. Cu cât țeava e mai lungă, cu atât inerția e mai mare. Firele lungi sunt țevi lungi.

:::

### 6.3 Când contează: reactanța

![Fig. 4 — Stânga: reactanța unei capacități de 3 pF și a unei inductanțe de 200 nH, în funcție de frecvență. Dreapta: curentul injectat de un front rapid în rândul vecin (valori ilustrative)](/images/sessions/embedded-hil/m3/fig111_parazite.png)
<span class="image-caption">**Fig. 4** — Stânga: reactanța unei capacități de 3 pF și a unei inductanțe de 200 nH, în funcție de frecvență. Dreapta: curentul injectat de un front rapid în rândul vecin (valori ilustrative)</span>

Pentru un semnal sinusoidal de frecvență f ([Sesiunea 5](/ro/sessions/embedded-hil/session-5)), un condensator și o inductanță se comportă ca niște „rezistențe” care depind de frecvență, numite **reactanțe**:

```text
X_C = 1 / (2π · f · C)        X_L = 2π · f · L
```

- **X_C** scade cu frecvența: la frecvență mică, condensatorul e practic întrerupt; la frecvență mare, lasă semnalul să treacă. Pentru 3 pF: ~53 kΩ la 1 MHz, ~660 Ω la 80 MHz.
- **X_L** crește cu frecvența: la frecvență mică, firul e practic un scurtcircuit; la frecvență mare, se opune. Pentru 200 nH: ~1,3 Ω la 1 MHz, ~100 Ω la 80 MHz.

**Concluzia practică:** parazitii unui breadboard contează când reactanța lor ajunge comparabilă cu rezistențele din circuit. Cu un pull-up de 10 kΩ ([Sesiunea 21](/ro/sessions/embedded-hil/session-21)), capacitatea de 3 pF devine comparabilă la câțiva MHz. De aceea breadboard-ul e potrivit pentru semnale lente (butoane, LED-uri, I²C la viteze mici, UART), devine discutabil la câțiva MHz și nu e potrivit pentru zeci de MHz (ordin de mărime).

::: details 🔬 Pentru curioși: semnalele digitale au frecvențe ascunse

Un semnal digital de 100 kHz nu are doar 100 kHz: din [Sesiunea 5](/ro/sessions/embedded-hil/session-5) (Fourier), un front abrupt conține armonice de frecvență mult mai mare. Ce contează pentru parazite e **durata frontului**, nu frecvența de repetiție. De aceea și un semnal „lent”, cu fronturi de câteva nanosecunde, poate cupla în vecini.

:::

### 6.4 Diafonia: un front rapid în rândul vecin

Un condensator lasă să treacă un curent proporțional cu viteza de variație a tensiunii ([Sesiunea 6](/ro/sessions/embedded-hil/session-6), derivata):

```text
i = C · dV/dt
```

Un front de 3,3 V în 5 ns, pe un rând vecin cuplat prin 3 pF: i = 3 · 10⁻¹² × 3,3 / 5 · 10⁻⁹ ≈ **2 mA**, cât durează frontul (figura din dreapta). Cât devine asta ca tensiune pe firul „victimă”? Sarcina injectată se împarte între capacitatea de cuplaj și capacitatea proprie a nodului victimă (pinul, rândul, firul; ilustrativ 10 pF). E un **divizor capacitiv**, analog divizorului rezistiv din [Sesiunea 3](/ro/sessions/embedded-hil/session-3):

```text
ΔV_victimă ≈ ΔV_agresor × C_p / (C_p + C_victimă) = 3,3 × 3 / (3 + 10) ≈ 0,76 V
```

Apoi vârful se descarcă prin pull-up-ul de 10 kΩ cu τ = R · C = 10 kΩ × 13 pF ≈ 130 ns ([Sesiunea 6](/ro/sessions/embedded-hil/session-6)). Un impuls de ~0,8 V timp de ~100 ns nu e, de obicei, suficient ca o intrare de 3,3 V să-l vadă ca „1” logic, dar pe o linie de întrerupere sau de reset poate produce un eveniment fals. Valorile sunt ilustrative; ideea e mecanismul.

> **🔧 Reguli de cablaj care rezultă**
>
> - Fire **scurte** și culcate pe placă, nu bucle în aer (mai puțină inductanță, mai puțin cuplaj).
> - Semnalele rapide **nu stau în coloane vecine** cu intrări sensibile (reset, întreruperi, ADC); lași o coloană liberă sau pui între ele o legătură la GND.
> - **Fiecare semnal are o masă aproape**: firul de GND merge lângă firul de semnal (vezi [Sesiunea 22](/ro/sessions/embedded-hil/session-22)).
> - Firele stau **departe de antena** plăcii ESP32 (capătul cu antena cablată pe modul), iar UT139C departe de ea ([Sesiunea 12](/ro/sessions/embedded-hil/session-12)).

---

**📘 Partea D — Clemele crocodil și organizarea**

## Capitolul 7: Clemele crocodil {#capitolul-7}

Cablurile cu clemă crocodil leagă rapid un aparat de un fir sau de un terminal, fără să-l ții cu mâna. La UT139C, le folosești ca să lași sondele prinse și să ai mâinile libere.

| Regulă | De ce |
|---|---|
| clema cu **manșon izolator**, cu manșonul tras peste fălci | fălcile metalice nu ating pinii vecini |
| prinzi clema de un **fir sau de un pin dintr-un breadboard**, nu direct de pinii plăcii ESP32 | pe pinii de 2,54 mm, clema alunecă ușor și scurtcircuitează doi vecini (EOS, [Sesiunea 6](/ro/sessions/embedded-hil/session-6)) |
| nu le folosești pentru curent mare | firele subțiri și contactul prin fălci (rezistență de contact, secțiunea 2) se încălzesc |
| le verifici ca pe DuPont (testul 2 și 3 de mai jos) | firul se rupe adesea chiar la clemă, unde se îndoaie cel mai des |

## Capitolul 8: Organizarea: codul de culori {#capitolul-8}

Culorile nu schimbă nimic electric, dar fac un montaj citibil, ca numele bune ale variabilelor într-un cod. O convenție simplă, pe care o păstrezi în tot laboratorul și o notezi în Lab Notes:

| Culoare | Folosire |
|---|---|
| roșu | 3,3 V |
| portocaliu | 5 V (USB) |
| negru (sau albastru) | GND |
| galben, verde, alte culori | semnale; aceeași culoare pentru același tip de semnal (de exemplu UART TX galben, RX verde) |

::: danger ⚠️ Capcană

Codul de culori e o convenție a ta, nu o garanție: un fir roșu legat greșit la GND rămâne la GND. Înainte de alimentare, verifici legăturile după schemă, nu după culori ([Sesiunea 18](/ro/sessions/embedded-hil/session-18), pasul 3: 3V3–GND fără scurt).

:::

## Capitolul 9: Pe banc: verificările breadboard-ului și ale cablurilor {#capitolul-9}

![Fig. 5 — Testul de flexare: un fir cu o liță ruptă arată normal în repaus și se întrerupe doar când e îndoit (ilustrativ)](/images/sessions/embedded-hil/m3/fig112_flexare.png)
<span class="image-caption">**Fig. 5** — Testul de flexare: un fir cu o liță ruptă arată normal în repaus și se întrerupe doar când e îndoit (ilustrativ)</span>

> **🔧 Pe banc: predicții înainte de măsurare**
>
> | Test | Ce faci | Predicție | Ce notezi |
> |---|---|---|---|
> | 1. Harta | continuitate ([Sesiunea 10](/ro/sessions/embedded-hil/session-10)) cu două fire DuPont scurte: două găuri din aceeași coloană a–e; e și f; capetele unei șine; jumătatea stângă și dreaptă a unei șine; cele două zone de circuit | bip; liniște; bip; **?**; probabil liniște | configurația plăcii tale (secțiunea [Sesiunea 16](/ro/sessions/embedded-hil/session-16)) |
> | 2. Rezistența cablurilor | Ω, sondele în scurt, **REL** ([Sesiunea 11](/ro/sessions/embedded-hil/session-11)); apoi fiecare cablu DuPont și fiecare cablu crocodil | 0,0–0,1 Ω (sub rezoluția aparatului, vezi caseta QA) | cablurile peste un prag ales dinainte (de exemplu 0,5 Ω, ilustrativ) → **eliminate** |
> | 3. Flexarea | Ω (sau continuitate) pe un cablu, cu MIN/MAX ([Sesiunea 11](/ro/sessions/embedded-hil/session-11)) dacă aparatul îl permite pe Ω; îndoi firul la ambele capete, lângă sertizare, 10 s | MAX ≈ MIN la un cablu bun | cablurile cu salturi la MAX sau cu bipuri întrerupte → eliminate |
> | 4. Capacitatea dintre coloane | funcția de capacitate, REL cu sondele în aer, apoi sondele în două coloane vecine | câțiva pF: **probabil sub limita de încredere a aparatului** | valoarea și verdictul: neconcludent |
> | 5. Placa ESP32 | o pui pe breadboard, peste canal | 0–1 găuri libere pe o parte (de verificat) | câte găuri libere ai de fiecare parte; ce montaj alegi |

::: danger ⚠️ Capcană

La testul 3: dacă funcția MIN/MAX a aparatului tău nu e disponibilă pe Ω, folosești continuitatea cu bip: o întrerupere scurtă se aude ca un bip care se oprește și pornește. Nu e o măsurătoare cantitativă, dar prinde defectul. Cablurile eliminate le tai imediat, ca să nu ajungă înapoi în cutie.

:::

## Capitolul 10: Unghiul QA {#capitolul-10}

#### 🕵️ Ochiul de Tester

- **Un contact intermitent e un test „flaky” în hardware.** Cablul trece în repaus și pică doar când e îndoit, exact cum un test instabil pică doar sub încărcare sau într-o anumită ordine. Remediul e același: reproduci condiția (flexarea, MIN/MAX), nu rulezi „încă o dată până trece”.
- **Infrastructura de test e și ea suspectă.** Înainte să concluzionezi că placa ESP32 sau codul e defect, verifici cablajul: un fir rupt sau o șină întreruptă imită perfect un bug de firmware. În QA software: înainte să raportezi un bug, verifici mediul (configurație, date, rețea).
- **Știi unde se oprește aparatul.** UT139C are rezoluția de 0,1 Ω și sondele de 0,1–0,2 Ω ([Sesiunea 10](/ro/sessions/embedded-hil/session-10)), deci **nu poate compara** două cabluri bune de 40 mΩ. Poate doar să **găsească cablurile proaste**. Un test care poate prinde eșecurile, dar nu poate ierarhiza rezultatele bune, e tot un test util, dacă îi cunoști limita. La capacitate, rezultatul corect e „neconcludent”, nu o cifră inventată.
- **Carantina.** Cablurile și coloanele eliminate se marchează și se scot din circulație, ca testele instabile puse în carantină: nu le mai lași să producă rezultate false.
- **Specificațiile lipsă sunt o constatare.** Pentru breadboard-ul 27664 nu există o fișă publică: nu știm curentul maxim, rezistența de contact sau numărul de cicluri. În Lab Notes, „nespecificat de producător” e o informație, la fel ca o valoare.

## Capitolul 11: Recapitulare și verificare 🎯 {#capitolul-11}

### 11.1 Recapitulare

| Concept | Ideea în 1 rând | Formula / Valoare | Unde |
|---|---|---|---|
| Harta breadboard-ului | coloane de 5 găuri, canal central, șine | 2,54 mm; canal 7,62 mm; șinele pot fi întrerupte | [Capitolul 2](#capitolul-2) |
| Rezistența de contact | curentul trece prin puncte microscopice | R_c ∝ 1/√F; zeci de mΩ (ilustrativ) | [Capitolul 2](#capitolul-2) |
| Uzura | lamelele deschise prea mult nu mai revin | fără terminale groase; breadboard-ul e consumabil | [Capitolul 2](#capitolul-2) |
| AWG | scară inversă, logaritmică | d = 0,127 · 92^((36−n)/39); +3 AWG → R × 2 | [Capitolul 4](#capitolul-4) |
| Firul DuPont | 28 AWG Cu, 20 cm | ≈ 42 mΩ; CCA ~1,5× mai mult | [Capitolul 4](#capitolul-4) |
| Bugetul de rezistență | fire + sertizări + contacte, dus-întors | ΔU = I · R; defectul apare sub sarcină | [Capitolul 5](#capitolul-5) |
| Capacitatea parazită | două benzi vecine = condensator plan | C = ε₀ · ε_r · A / d; câțiva pF | [Capitolul 6](#capitolul-6) |
| Inductanța | inerția curentului | V = L · di/dt; ~1 nH/mm | [Capitolul 6](#capitolul-6) |
| Reactanța | opoziția la semnal alternativ | X_C = 1/(2πfC); X_L = 2πfL | [Capitolul 6](#capitolul-6) |
| Diafonia | front rapid → curent în vecin | i = C · dV/dt; divizor capacitiv | [Capitolul 6](#capitolul-6) |
| Clemele crocodil | pe fire, nu pe pinii plăcii | manșon izolator; curent mic | [Capitolul 7](#capitolul-7) |
| Testul de flexare | prinde întreruperile intermitente | Ω + MIN/MAX sau bip, îndoind la capete | [Capitolul 9](#capitolul-9) |

### 11.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. Pui un rezistor cu un terminal în gaura c12 și celălalt în h12. Ce legătură electrică au cele două terminale prin breadboard? [→ răspuns](#raspuns-1)

2\. Alimentezi șina + doar din capătul stâng, iar un modul din capătul drept nu primește tensiune. Care e prima ipoteză și cum o verifici? [→ răspuns](#raspuns-2)

3\. Forța unui arc de contact scade de 4 ori prin uzură. Cum se schimbă rezistența de contact, după modelul R_c ∝ 1/√F? [→ răspuns](#raspuns-3)

4\. De ce nu introduci terminalele unui rezistor de 2 W în breadboard? [→ răspuns](#raspuns-4)

5\. Un fir de 26 AWG are 0,134 Ω/m. Cât are, aproximativ, un fir de 29 AWG? [→ răspuns](#raspuns-5)

6\. Calculează rezistența unui fir de cupru de 28 AWG (A ≈ 0,081 mm²) lung de 30 cm. [→ răspuns](#raspuns-6)

7\. O legătură de alimentare dus-întors are 1,5 Ω în total. Ce tensiune se pierde la 300 mA și ce efect poate avea asupra unui ESP32 alimentat la 3,3 V? [→ răspuns](#raspuns-7)

8\. Folosind C = ε₀ · ε_r · A / d, ce se întâmplă cu capacitatea dintre două benzi dacă distanța dintre ele se dublează? [→ răspuns](#raspuns-8)

9\. Calculează reactanța unei capacități de 5 pF la 10 MHz. [→ răspuns](#raspuns-9)

10\. Un fir lung de 30 cm (~300 nH) alimentează un circuit al cărui curent crește cu 0,2 A în 200 ns. Ce tensiune apare pe fir? [→ răspuns](#raspuns-10)

11\. Un front de 3,3 V cuplează prin 2 pF într-un nod cu capacitatea proprie de 20 pF. Ce salt de tensiune apare pe nod, după modelul divizorului capacitiv? [→ răspuns](#raspuns-11)

12\. Măsori cu UT139C două cabluri DuPont bune și citești 0,0 Ω la ambele după REL. Înseamnă că au aceeași rezistență? [→ răspuns](#raspuns-12)

13\. De ce testul de flexare găsește defecte pe care o măsurătoare simplă de Ω le ratează? [→ răspuns](#raspuns-13)

### 11.3 Ce urmează

În [Sesiunea 20: Rezistorul ca piesă](/ro/sessions/embedded-hil/session-20) folosești direct ce ai învățat aici.

## Capitolul Bonus: Când legătura devine sursa de căldură 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Un contact sau un fir nu sunt doar „legat” sau „nelegat”: au o rezistență, iar pe rezistență curentul produce căldură (P = I² · R, din Sesiunea 2). Pe breadboard, la miliamperi, asta înseamnă doar milivolți pierduți. La curenți mari, aceeași fizică aprinde materialele din jur. Primul incident pornește de la un arc electric pe un cablu, al doilea de la contactele firelor de aluminiu din locuințe.
:::

### B.1 Swissair, zborul 111 (2 septembrie 1998)

Un MD-11 al Swissair, în zbor de la New York spre Geneva, s-a prăbușit în Atlantic, lângă Nova Scotia (Canada), după un incendiu în zbor. Toți cei **229 de oameni** de la bord (14 membri ai echipajului și 215 pasageri) au murit.

Raportul TSB (biroul canadian de investigații) arată că incendiul a pornit deasupra plafonului, în partea dreaptă a cabinei de pilotaj, și că **cel mai probabil a început de la un arc electric** pe un fir. Pe un segment de cablu de alimentare al sistemului de divertisment din cabină, investigatorii au găsit **cupru retopit**, semnul unui arc, chiar în zona în care a pornit focul. Nu s-a putut stabili dacă acel arc a fost primul eveniment.

Raportul notează și că **siguranțele automate** (circuit breakers) folosite nu puteau proteja împotriva tuturor tipurilor de arc electric, iar materialul de acoperire al izolației termice din jur era inflamabil și a propagat focul.

**Legătura cu sesiunea:** firele, izolația lor și locurile în care se freacă sau se îndoaie (Capitolele 3–5 și 9). O siguranță care nu „sare” nu dovedește că legătura e sănătoasă.

**Lecția pentru tester:** O protecție are un domeniu în care funcționează. Când testezi un cablaj, întreabă și ce defecte nu vede protecția (aici, un arc intermitent care nu trage destul curent ca să declanșeze siguranța).

*Surse:* [Transportation Safety Board of Canada, „Aviation Investigation Report A98H0003: In-Flight Fire Leading to Collision with Water, Swissair Flight 111” (2003)](https://tsb.gc.ca/eng/rapports-reports/aviation/1998/a98h0003/a98h0003.html)

### B.2 Contactele firelor de aluminiu din locuințele americane (CPSC)

La mijlocul anilor 1960, o lipsă de cupru i-a făcut pe constructorii din SUA să folosească **fire de aluminiu** în instalațiile electrice ale locuințelor. Comisia americană pentru siguranța produselor (CPSC) a investigat apoi incendii și incidente legate de aceste instalații.

Publicația CPSC explică mecanismul: în legăturile firelor de aluminiu apar mai multe procese de degradare care **cresc rezistența de contact**, iar efectul e cumulativ. Rezistența mai mare produce **supraîncălzire**, uneori periculoasă, când trece curent prin circuit.

Un studiu făcut pentru CPSC a arătat că locuințele construite înainte de 1972 și cablate cu aluminiu aveau **de 55 de ori mai multe șanse** ca cel puțin o legătură de la o priză să ajungă în „condiții de pericol de incendiu” decât cele cablate cu cupru.

**Legătura cu sesiunea:** rezistența de contact și uzura (Capitolul 2), cuprul față de aluminiul placat cu cupru (CCA) din cablurile ieftine (Capitolul 4). La curenții mici de pe breadboard, CCA-ul nu e un pericol de incendiu, dar adaugă rezistență și se poate rupe mai ușor.

**Lecția pentru tester:** Un defect de contact se agravează în timp, deci un test făcut o singură dată, la livrare, nu îl prinde. Măsoară rezistența legăturilor periodic și compară cu valoarea inițială: tendința contează mai mult decât o singură citire.

*Surse:* [U.S. Consumer Product Safety Commission, „Repairing Aluminum Wiring” (Publication 516)](https://www.cpsc.gov/s3fs-public/516.pdf)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*Pui un rezistor cu un terminal în gaura c12 și celălalt în h12. Ce legătură electrică au cele două terminale prin breadboard?*

Niciuna: c12 face parte din banda a–e a coloanei 12, h12 din banda f–j. Canalul central le separă.

### A.2 Întrebarea 2 {#raspuns-2}

*Alimentezi șina + doar din capătul stâng, iar un modul din capătul drept nu primește tensiune. Care e prima ipoteză și cum o verifici?*

Șina e întreruptă la mijloc. Verifici cu continuitatea între cele două jumătăți ale șinei, cu placa nealimentată; dacă e liniște, le legi cu un fir scurt.

### A.3 Întrebarea 3 {#raspuns-3}

*Forța unui arc de contact scade de 4 ori prin uzură. Cum se schimbă rezistența de contact, după modelul R_c ∝ 1/√F?*

Crește de √4 = **2 ori**.

### A.4 Întrebarea 4 {#raspuns-4}

*De ce nu introduci terminalele unui rezistor de 2 W în breadboard?*

Sunt prea groase: deschid lamelele peste limita lor elastică, iar contactul rămâne slab pentru orice pin introdus ulterior.

### A.5 Întrebarea 5 {#raspuns-5}

*Un fir de 26 AWG are 0,134 Ω/m. Cât are, aproximativ, un fir de 29 AWG?*

De două ori mai mult: **~0,27 Ω/m** (+3 AWG înjumătățesc aria).

### A.6 Întrebarea 6 {#raspuns-6}

*Calculează rezistența unui fir de cupru de 28 AWG (A ≈ 0,081 mm²) lung de 30 cm.*

R = 0,0172 × 0,3 / 0,081 ≈ **0,064 Ω**.

### A.7 Întrebarea 7 {#raspuns-7}

*O legătură de alimentare dus-întors are 1,5 Ω în total. Ce tensiune se pierde la 300 mA și ce efect poate avea asupra unui ESP32 alimentat la 3,3 V?*

ΔU = 0,3 × 1,5 = **0,45 V**; la placă ajung ~2,85 V în vârful de consum. Poate apărea o resetare de brown-out, doar în timpul transmisiei.

### A.8 Întrebarea 8 {#raspuns-8}

*Folosind C = ε₀ · ε_r · A / d, ce se întâmplă cu capacitatea dintre două benzi dacă distanța dintre ele se dublează?*

Se **înjumătățește** (C e invers proporțională cu d).

### A.9 Întrebarea 9 {#raspuns-9}

*Calculează reactanța unei capacități de 5 pF la 10 MHz.*

X_C = 1 / (2π × 10⁷ × 5 · 10⁻¹²) ≈ **3,2 kΩ**.

### A.10 Întrebarea 10 {#raspuns-10}

*Un fir lung de 30 cm (~300 nH) alimentează un circuit al cărui curent crește cu 0,2 A în 200 ns. Ce tensiune apare pe fir?*

V = L · di/dt = 300 · 10⁻⁹ × 0,2 / 200 · 10⁻⁹ = **0,3 V**.

### A.11 Întrebarea 11 {#raspuns-11}

*Un front de 3,3 V cuplează prin 2 pF într-un nod cu capacitatea proprie de 20 pF. Ce salt de tensiune apare pe nod, după modelul divizorului capacitiv?*

ΔV ≈ 3,3 × 2 / (2 + 20) ≈ **0,3 V**.

### A.12 Întrebarea 12 {#raspuns-12}

*Măsori cu UT139C două cabluri DuPont bune și citești 0,0 Ω la ambele după REL. Înseamnă că au aceeași rezistență?*

Nu: amândouă sunt sub rezoluția de 0,1 Ω a aparatului. Testul poate găsi cablurile proaste (peste prag), dar nu poate compara cablurile bune între ele.

### A.13 Întrebarea 13 {#raspuns-13}

*De ce testul de flexare găsește defecte pe care o măsurătoare simplă de Ω le ratează?*

O liță ruptă își poate păstra contactul în repaus și îl pierde doar când firul e îndoit. MIN/MAX sau bipul întrerupt înregistrează aceste întreruperi scurte, pe care afișajul normal nu le arată.

---

- ⬅️ [Sesiunea 18: Practic: barele de pini pe ESP32-S3 și inspecția](/ro/sessions/embedded-hil/session-18)
- ➡️ **Sesiunea următoare:** [Sesiunea 20: Rezistorul ca piesă](/ro/sessions/embedded-hil/session-20)
