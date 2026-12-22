---
title: "Sesiunea 23: Practic: ESP32-S3 pe breadboard, alimentarea și primul circuit măsurat"
description: "construiești un montaj de test (fixture) cu puncte de test și jumpere de separare; scrii lista de legături (netlist) și o verifici cu un tabel de bipuri pe"
---

# Sesiunea 23: Practic: ESP32-S3 pe breadboard, alimentarea și primul circuit măsurat

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-23.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-23-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_3_Prototipare.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 3 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- construiești un **montaj de test** (fixture) cu puncte de test și jumpere de separare;
- scrii **lista de legături** (netlist) și o verifici cu un tabel de bipuri pe rețele;
- eviți **alimentarea inversă prin pini** (back-powering) și folosești o singură sursă: placa;
- faci **inspecția înainte de alimentare** și pornești montajul **incremental**, ramură cu ramură;
- scrii **predicțiile** (cu interval) înainte de măsurare și decizi verdictul pe baza lor;
- compari două plăci ca să separi ce ține de placă de ce ține de montaj și completezi fișa montajului (Lab Note).
:::

::: tip 💾 Codul sesiunii
Scriptul de predicții din această sesiune (`predictii_montaj.py`) este în depozitul de cod al cursului: [folderul pe GitHub](https://github.com/gdatcu/embedded-hil-lab/tree/main/modul-3-prototipare/sesiunea-23) sau [arhiva ZIP](https://github.com/gdatcu/embedded-hil-lab/raw/main/arhive/embedded-hil-sesiunea-23.zip). Tot codul cursului: [github.com/gdatcu/embedded-hil-lab](https://github.com/gdatcu/embedded-hil-lab).
:::

Tot Modulul 3 se adună aici într-un singur montaj: placa ESP32-S3 lipită în [Sesiunea 18](/ro/sessions/embedded-hil/session-18), pusă pe breadboard-ul din [Sesiunea 19](/ro/sessions/embedded-hil/session-19), cu trei ramuri din [Sesiunea 21](/ro/sessions/embedded-hil/session-21) (un LED cu rezistor, un buton cu pull-up și un divizor pentru ADC), cablate după regulile din [Sesiunea 22](/ro/sessions/embedded-hil/session-22). Montajul se construiește și se măsoară **fără firmware**: placa e deocamdată doar sursa de 3,3 V și 5 V. Rezultatul nu e un circuit „care merge”, ci un **montaj de test măsurat**, cu valori cunoscute în fiecare punct. În Modulul 4, când scrii primul program, aceste valori vor fi răspunsurile corecte cu care compari ce citește placa.

> **📋 Sursa datelor**
>
> **Confirmat din capitolele anterioare:** pinii de configurare de evitat (GPIO0, 3, 45, 46), canalele ADC1 pe GPIO1–GPIO10, pull-up-ul intern de ~45 kΩ și impulsul de pornire de pe GPIO1–14 ([Sesiunea 21](/ro/sessions/embedded-hil/session-21)); recomandarea Espressif de 3,3 V cu cel puțin 500 mA și condensatoarele de decuplare ([Sesiunea 22](/ro/sessions/embedded-hil/session-22)); divizorul 56 kΩ / 47 kΩ, ales de scriptul din [Sesiunea 21](/ro/sessions/embedded-hil/session-21). **Alegerea GPIO4 (ADC1, canalul 3), GPIO5 și GPIO6** e a noastră: nu sunt pini de configurare și nu sunt folosiți de memoria flash sau PSRAM a modulului N16R8. **Verifici pe serigrafia plăcii** că pinii există și sunt liberi. **Precizia UT139C pe DCV:** folosim varianta conservatoare ±(0,7 % + 3 digiți) din manualul scanat ([Sesiunea 12](/ro/sessions/embedded-hil/session-12)). **Ilustrativ:** tensiunea LED-ului (1,8–2,2 V), căderea pe aparat pe domeniul mA (nepublicată, [Sesiunea 9](/ro/sessions/embedded-hil/session-9)) și toate valorile „măsurate” din exemple. Inventarul nu conține LED-uri, butoane și condensatoare de 100 nF (sunt pe lista de cumpărături din [Sesiunea 21](/ro/sessions/embedded-hil/session-21)–[Sesiunea 22](/ro/sessions/embedded-hil/session-22)); secțiunea 2 arată cu ce le înlocuiești până atunci.

**🆕 Concepte noi:** montajul de test (fixture) · punctul de test (TP) · jumperul de separare · lista de legături (netlist) și rețeaua electrică (net) · tabelul de bipuri pe rețele · polaritatea LED-ului · perechile interne ale butonului tactil · alimentarea inversă prin pini (back-powering) · o singură sursă de alimentare · bugetul de curent al montajului · pornirea incrementală · predicția ca interval · predicția condiționată · două oracole independente pentru aceeași mărime · verificarea cu legea lui Kirchhoff · normalizarea (compari rapoarte, nu valori absolute) · jurnalul montajului · fișa montajului (Lab Note)

> 💡 Știai că? Această sesiune este **Capitolul 3.5** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

## Capitolul 1: Ce construim: un montaj de test, nu un produs {#capitolul-1}

![Fig. 1 — Schema montajului: trei ramuri din Sesiunea 21, punctele de test TP0–TP5 și jumperele deschise J2 și J3](/images/sessions/embedded-hil/m3/fig132_schema.png)
<span class="image-caption">**Fig. 1** — Schema montajului: trei ramuri din Sesiunea 21, punctele de test TP0–TP5 și jumperele deschise J2 și J3</span>

| Ramura | Ce face acum (fără firmware) | Ce face în Modulul 4 | Pinul ales și de ce |
|---|---|---|---|
| **A. LED** | LED-ul e alimentat direct din 3V3, prin 270 Ω: verifici limitarea curentului | capătul de sus se mută pe GPIO5: firmware-ul aprinde LED-ul | GPIO5: pin obișnuit; impulsul de pornire de 60 µs nu se vede pe un LED |
| **B. Buton** | pull-up de 10 kΩ și buton spre GND: verifici cele două stări ale nodului | J2 închis: firmware-ul citește butonul pe GPIO6 | GPIO6: pin obișnuit, nu e pin de configurare |
| **C. Divizor** | 5 V împărțit cu k ≈ 0,456: verifici raportul | J3 închis: ADC-ul citește TP4 pe GPIO4 | GPIO4 = ADC1, canalul 3: ADC1 nu e folosit de Wi-Fi |

::: tip 💡 Analogia QualiAdept: pista de atletism măsurată înainte de cursă

Înainte de un concurs oficial, pista se măsoară cu ruleta: 100 m înseamnă exact 100 m. Abia apoi cronometrezi alergătorii. Dacă un alergător scoate un timp ciudat, știi că problema nu e pista. Montajul de azi e pista măsurată: în Modulul 4, dacă firmware-ul citește altceva decât ai măsurat acum, cauți problema în program sau în configurare, nu în fire.

:::

Un astfel de montaj, construit special ca să testezi ceva cu el, se numește **montaj de test** (în engleză **fixture**, același cuvânt ca în testarea software). Două elemente îl fac ușor de folosit:

- **Punctele de test (TP):** locuri anume, numerotate, unde pui sondele. Nu cauți de fiecare dată „firul acela de lângă rezistor”: măsori „TP4”. În montajul tău, TP-urile sunt coloane libere ale breadboard-ului, legate de nodul respectiv, eventual marcate cu un punct de marker.
- **Jumperele de separare (J):** fire DuPont pe care le lași **scoase** până ai nevoie de legătură. J2 și J3 separă ramurile B și C de pinii plăcii. Acum măsori ramurile fără să le influențeze pinii, iar în Modulul 4 le închizi.

::: tip 💡 Analogia QualiAdept: valva de la anvelopă și robinetul de izolare

Punctul de test e valva de la anvelopă: un loc făcut special ca să pui manometrul, fără să desfaci roata. Jumperul e robinetul de izolare de sub chiuvetă: îl închizi când lucrezi la o parte a instalației, ca restul să nu fie afectat, și îl deschizi când ai terminat.

:::

## Capitolul 2: Precondiții {#capitolul-2}

| Precondiție | Verificare | Capitolul |
|---|---|---|
| placa A lipită și inspectată, cu semnătura de diodă notată (golden) | tabelul de inspecție din checklist e completat | [Sesiunea 18](/ro/sessions/embedded-hil/session-18) |
| breadboard-ul verificat: harta, șinele, coloanele uzate marcate | testul 1 din [Sesiunea 19](/ro/sessions/embedded-hil/session-19) | [Sesiunea 19](/ro/sessions/embedded-hil/session-19) |
| cabluri DuPont verificate (fără cele eliminate) | testele 2 și 3 din [Sesiunea 19](/ro/sessions/embedded-hil/session-19) | [Sesiunea 19](/ro/sessions/embedded-hil/session-19) |
| rezistorii măsurați pe covor: 270 Ω, 10 kΩ, 56 kΩ, 47 kΩ | notezi valorile măsurate; le folosești în calcule, nu pe cele marcate | [Sesiunea 20](/ro/sessions/embedded-hil/session-20) |
| pinii GPIO4, 5, 6, GND, 3V3 și 5V identificați pe serigrafie | fotografie a serigrafiei, cu pinii marcați | Modulul 4 |
| UT139C cu baterii bune, sondele în bornele V/Ω | sondele în scurt pe Ω: 0,1–0,2 Ω | [Sesiunea 10](/ro/sessions/embedded-hil/session-10), [Sesiunea 12](/ro/sessions/embedded-hil/session-12) |

| Piesă lipsă | Cu ce o înlocuiești acum | Ce pierzi |
|---|---|---|
| LED | un rezistor de 1 kΩ în locul LED-ului ([Sesiunea 21](/ro/sessions/embedded-hil/session-21), testul 1) | nu vezi lumina și nu măsori V_F; legea lui Ohm și Kirchhoff rămân |
| buton | un fir DuPont pe care îl atingi de șina GND | nimic electric; doar comoditatea |
| 100 nF | îl lași deoparte | nimic la măsurări de curent continuu; contează în Modulul 4, la citirile ADC |

## Capitolul 3: Planul de montaj și lista de legături {#capitolul-3}

![Fig. 2 — Planul de montaj (schematic, nu la scară): poziția pieselor și drumul firelor, după regulile din Sesiunea 22](/images/sessions/embedded-hil/m3/fig133_plan.png)
<span class="image-caption">**Fig. 2** — Planul de montaj (schematic, nu la scară): poziția pieselor și drumul firelor, după regulile din Sesiunea 22</span>

Schema spune **ce** e legat cu ce. Planul de montaj spune **unde** stă fiecare piesă și **pe ce drum** merge fiecare fir. Planul aplică regulile din [Sesiunea 22](/ro/sessions/embedded-hil/session-22): placa peste canal, cu antena liberă; 3V3 și GND pe șine cu fire scurte; 5V pe un fir separat, direct din pinul plăcii, doar spre divizor; masa divizorului pe firul ei propriu până la pinul GND al plăcii (masa în stea).

### 3.1 Rețelele electrice (nets)

O **rețea** (în engleză **net**) e mulțimea tuturor punctelor legate electric între ele, oricât de multe fire și găuri de breadboard ar fi pe drum. Lista tuturor rețelelor, cu pinii din fiecare, se numește **netlist**. E descrierea completă a montajului, independentă de cum arată firele.

| Rețea | Ce conține | TP |
|---|---|---|
| **GND** | pinul GND al plăcii, șina −, catodul LED-ului, butonul (o pereche), R2, condensatorul de 100 nF | TP0 |
| **3V3** | pinul 3V3 al plăcii, șina +, R_LED (sus), R_pu (sus) | TP1 |
| **5V** | pinul 5V al plăcii, R1 (sus); nimic altceva | TP2 |
| **N_BTN** | R_pu (jos), butonul (cealaltă pereche), J2 | TP3 |
| **N_ADC** | R1 (jos), R2 (sus), condensatorul de 100 nF, J3 | TP4 |
| **N_LED** | R_LED (jos), anodul LED-ului | TP5 |

::: tip 💡 Analogia QualiAdept: planul de așezare la nuntă

La o nuntă, fiecare invitat are o masă. Planul de așezare (netlist) spune cine stă la ce masă (rețea). Nu contează pe ce drum a ajuns fiecare la masă (firele): contează doar să fie la masa corectă și să nu fie nimeni la două mese deodată (scurtcircuit între rețele) sau la nicio masă (fir căzut).

:::

## Capitolul 4: Piesele care au sens {#capitolul-4}

![Fig. 3 — Stânga: terminalele unui LED și simbolul lui. Dreapta: butonul tactil cu 4 pini are două perechi legate intern](/images/sessions/embedded-hil/m3/fig134_piese.png)
<span class="image-caption">**Fig. 3** — Stânga: terminalele unui LED și simbolul lui. Dreapta: butonul tactil cu 4 pini are două perechi legate intern</span>

### 4.1 LED-ul: anodul și catodul

LED-ul e o diodă ([Sesiunea 10](/ro/sessions/embedded-hil/session-10)): conduce într-un singur sens. Curentul intră pe **anod** (+, piciorul lung) și iese pe **catod** (−, piciorul scurt, partea teșită a corpului). Montat invers, nu se strică la 3,3 V, dar nu se aprinde: e un defect de montaj, nu de piesă. Dacă picioarele au fost tăiate la aceeași lungime, verifici sensul cu funcția de diodă ([Sesiunea 10](/ro/sessions/embedded-hil/session-10)): roșu pe anod, negru pe catod, iar LED-ul se aprinde slab și aparatul arată o tensiune.

::: tip 💡 Analogia QualiAdept: ușa turnantă de la metrou

Turnicheta te lasă să intri doar într-un sens. Împinsă din partea cealaltă, nu se mișcă, dar nici nu se strică. LED-ul montat invers e o turnichetă împinsă din partea greșită: nimic nu trece.

:::

### 4.2 Butonul tactil: patru pini, două perechi

Butonul tactil obișnuit (6 × 6 mm) are 4 pini, dar doar **două contacte**: pinii de pe aceeași latură sunt legați **permanent** în interior, două câte doi. Apăsarea leagă o pereche de cealaltă. Montat greșit (cu o pereche pe ambele capete ale circuitului), butonul e un fir: nodul e mereu la masă, apăsat sau nu.

- Înainte de montaj, cu UT139C pe continuitate, găsești perechile: bip permanent între pinii aceleiași perechi, bip doar la apăsare între perechi diferite.
- Pe breadboard, butonul stă **peste canalul central**, ca perechile să fie în coloane separate.

::: tip 💡 Analogia QualiAdept: două coridoare și o ușă între ele

Fiecare pereche de pini e un coridor: cele două capete ale lui sunt mereu legate. Între cele două coridoare e o ușă care se deschide doar cât apeși. Dacă legi circuitul la cele două capete ale aceluiași coridor, ușa nu mai contează: drumul e mereu deschis.

:::

## Capitolul 5: O singură sursă: placa {#capitolul-5}

![Fig. 4 — Stânga: un modul alimentat din altă sursă trimite curent în placa nealimentată, prin dioda de protecție a pinului. Dreapta: montajul alimentat din placă pornește și se oprește odată cu ea](/images/sessions/embedded-hil/m3/fig136_alimentare_inversa.png)
<span class="image-caption">**Fig. 4** — Stânga: un modul alimentat din altă sursă trimite curent în placa nealimentată, prin dioda de protecție a pinului. Dreapta: montajul alimentat din placă pornește și se oprește odată cu ea</span>

Fiecare pin al ESP32-S3 are o **diodă de protecție** spre alimentarea internă ([Sesiunea 22](/ro/sessions/embedded-hil/session-22)). Dacă pe un pin apare tensiune în timp ce placa e **nealimentată**, dioda conduce, iar curentul alimentează cipul „pe din dos”, prin pin. Fenomenul se numește **alimentare inversă** (back-powering): cipul poate porni pe jumătate, cu tensiune prea mică, și poate rămâne într-o stare ciudată, iar pinul e solicitat de un curent pentru care nu e făcut.

::: tip 💡 Analogia QualiAdept: apa care intră în casă pe țeava de scurgere

Instalația unei case e făcută ca apa să intre pe robinetul de la stradă și să iasă pe scurgere. Dacă strada se inundă, apa poate intra în casă **pe țeava de scurgere**: casa se umple pe un drum pentru care nu e făcută. Pinul e scurgerea, iar dioda de protecție e țeava care, în sens invers, lasă apa înăuntru.

:::

Regula montajului de azi: **toată alimentarea vine din pinii plăcii** (3V3 și 5V). Placa și montajul pornesc și se opresc împreună, deci nu există niciodată tensiune pe pini fără alimentarea cipului. Regula devine importantă în Modulele 5–8, când vei avea surse separate (convertorul de nivel, modulele MOSFET, bancul HIL).

### 5.1 Bugetul de curent

Înainte de alimentare, aduni cât consumă fiecare ramură ([Sesiunea 21](/ro/sessions/embedded-hil/session-21)):

| Ramura | Calcul | Curent |
|---|---|---|
| A. LED (din 3V3) | (3,31 − 2,0) / 270 | ≈ 4,9 mA |
| B. buton eliberat / apăsat | 0 / 3,31 / 10 000 | 0 / 0,33 mA |
| C. divizor (din 5V) | 5,05 / 103 000 | ≈ 0,05 mA |
| **total montaj** |  | **≈ 5,3 mA** în cel mai rău caz |

Plăcii îi cere ~5 mA în plus, față de zecile sau sutele de miliamperi pe care le consumă singură și față de cel puțin 500 mA recomandați de Espressif pentru alimentare. Bugetul e mic, dar calculul se face **înainte**, la fiecare montaj. În Modulul 6, cu module MOSFET și sarcini reale, bugetul devine decisiv.

::: tip 💡 Analogia QualiAdept: contorul de apă al apartamentului

Contorul de la intrarea apartamentului arată cât consumă tot apartamentul, nu doar un robinet. Bugetul de curent e estimarea pe care o faci înainte să deschizi robinetele: dacă la intrare citești mult mai mult decât ai estimat, undeva curge apa pe unde nu trebuie.

:::

## Capitolul 6: Inspecția înainte de alimentare {#capitolul-6}

Ordinea e cea din [Sesiunea 18](/ro/sessions/embedded-hil/session-18): întâi verificările ieftine și sigure, alimentarea la final. Diferența e că acum verifici întâi **montajul gol**, fără placă.

::: tip 💡 Analogia QualiAdept: schela verificată înainte de a urca piesa scumpă

Pe un șantier, schela se verifică înainte să urci pe ea un geam scump. Dacă schela e strâmbă, o repari ușor; dacă îți dai seama abia cu geamul sus, riști geamul. Placa ESP32 e geamul scump: intră pe breadboard abia după ce montajul gol a trecut verificările.

:::

### 6.1 Tabelul de bipuri, fără placă

UT139C pe continuitate ([Sesiunea 10](/ro/sessions/embedded-hil/session-10)), breadboard-ul fără placă, fără alimentare. Pentru fiecare rețea din netlist: bip între **toate** punctele ei (la rezistori, între capetele aceluiași rezistor nu e bip: sunt rețele diferite). Între rețele diferite: **liniște**. E testul de punți din [Sesiunea 18](/ro/sessions/embedded-hil/session-18), aplicat pe rețele.

| Pereche | Așteptat | Dacă nu |
|---|---|---|
| șina + și locul pinului 3V3 al plăcii | bip | fir căzut sau coloană greșită |
| șina − și locul pinului GND, catodul LED, butonul, R2, condensatorul | bip | masă lipsă pe o ramură |
| TP3 și GND, butonul eliberat / apăsat | liniște / bip | butonul montat pe aceeași pereche (secțiunea 4.2) |
| 3V3 și GND | liniște | **scurt: nu continui** |
| 5V și GND; 5V și 3V3 | liniște | **scurt: nu continui** |
| TP4 și orice pin GPIO (J3 scos) | liniște | jumper uitat închis |

### 6.2 Cu placa montată, încă nealimentată

- Pui placa pe breadboard (fără forță, [Sesiunea 19](/ro/sessions/embedded-hil/session-19)) și repeți doar perechile **3V3–GND** și **5V–GND** pe Ω: citirea crește încet (condensatoarele plăcii se încarcă, [Sesiunea 10](/ro/sessions/embedded-hil/session-10)), nu rămâne aproape de zero.
- Verifici vizual că niciun fir nu ajunge la GPIO0, GPIO3, GPIO45, GPIO46 și că J2 și J3 sunt **scoase**.

## Capitolul 7: Pornirea incrementală {#capitolul-7}

![Fig. 5 — Pornirea incrementală: o singură ramură adăugată la fiecare pas, cu o măsurătoare după fiecare](/images/sessions/embedded-hil/m3/fig135_pornire.png)
<span class="image-caption">**Fig. 5** — Pornirea incrementală: o singură ramură adăugată la fiecare pas, cu o măsurătoare după fiecare</span>

Nu montezi tot și pornești o dată. Montezi pe rând: placa singură, apoi șinele, apoi câte o ramură. După fiecare pas alimentezi, măsori și compari cu predicția. Între pași deconectezi USB-ul. La fiecare alimentare, ca în [Sesiunea 18](/ro/sessions/embedded-hil/session-18): ochii pe montaj și mâna pe cablu (fum, miros, o piesă care se încălzește → deconectezi imediat).

::: tip 💡 Analogia QualiAdept: apa pornită cameră cu cameră

Într-o casă nouă, instalatorul nu deschide dintr-odată toate robinetele. Deschide apa la bucătărie și verifică îmbinările; apoi la baie; apoi la grădină. Dacă apare o picătură, știe exact din ce cameră vine: din ultima deschisă. Pornirea incrementală îți spune la fel care ramură a stricat ceva: ultima adăugată.

:::

| Pas | Ce adaugi | Ce măsori (DCV) | Predicție |
|---|---|---|---|
| 1 | placa singură, prin USB | V(3V3) și V(5V) la pinii plăcii | V(3V3) ca la smoke test-ul din [Sesiunea 18](/ro/sessions/embedded-hil/session-18) (±1 digit); V(5V) în 4,75–5,25 V (specificația USB) |
| 2 | firele 3V3 → șina + și GND → șina − | V(3V3) la șină | aceeași valoare ca la pin: fără curent, fără cădere |
| 3 | ramura C (divizorul) | TP2 și TP4 | TP4 ≈ V(5V) · 0,456 (secțiunea 8) |
| 4 | ramura A (LED) | TP1, TP5, V_R, V_LED | LED aprins; V_R + V_LED ≈ V(3V3) |
| 5 | ramura B (buton) | TP3 eliberat și apăsat | ≈ V(3V3) și ≈ 0 V |

::: info 🧠 Pornirea incrementală e căutarea binară a defectelor

Dacă montezi tot și ceva nu merge, ai cinci suspecți. Dacă montezi pe rând, ai unul singur: ultimul adăugat. E aceeași idee ca la integrarea incrementală a modulelor software sau la căutarea commit-ului care a introdus un bug (git bisect): reduci de fiecare dată spațiul în care poate fi defectul.

:::

## Capitolul 8: Predicții și măsurători {#capitolul-8}

### 8.1 Predicția e un interval

![Fig. 6 — Trei predicții cu intervalul lor (verde) și zona neconcludentă (galben), cu o citire ilustrativă și incertitudinea ei](/images/sessions/embedded-hil/m3/fig137_predictii.png)
<span class="image-caption">**Fig. 6** — Trei predicții cu intervalul lor (verde) și zona neconcludentă (galben), cu o citire ilustrativă și incertitudinea ei</span>

O predicție bună nu e un număr, ci un **interval**, construit din două surse de incertitudine: **toleranța pieselor** ([Sesiunea 20](/ro/sessions/embedded-hil/session-20)) și **incertitudinea aparatului** ([Sesiunea 12](/ro/sessions/embedded-hil/session-12)). Citirea care cade în interval e conformă. Cea care iese din interval cu mai mult decât incertitudinea aparatului e neconformă. Între ele e zona neconcludentă ([Sesiunea 12](/ro/sessions/embedded-hil/session-12), [Sesiunea 18](/ro/sessions/embedded-hil/session-18)).

::: tip 💡 Analogia QualiAdept: prognoza meteo

O prognoză onestă nu spune „mâine vor fi exact 5 °C”, ci „între 3 și 7 °C”. Dacă mâine sunt 6 °C, prognoza a fost bună, chiar dacă nu a nimerit cifra. Dacă sunt 15 °C, prognoza a greșit. Un interval prea larg („între −20 și +40”) e corect, dar nu spune nimic: intervalul trebuie să fie cât mai strâns, dar onest.

:::

### 8.2 Predicția condiționată

Unele predicții depind de o valoare pe care nu o cunoști dinainte, dar o poți măsura. Tensiunea de 5 V a portului USB variază de la laptop la laptop. Nu prezici TP4 din „5 V”, ci din V(5V) **măsurat** la pasul 1. Predicția se rafinează pe măsură ce afli lucruri.

::: tip 💡 Analogia QualiAdept: GPS-ul care recalculează

GPS-ul îți estimează ora sosirii. Dacă intri într-un ambuteiaj, nu insistă cu estimarea de la plecare: recalculează pornind de unde ești acum. Predicția condiționată face la fel: pornește de la ultima valoare măsurată, nu de la cea presupusă.

:::

### 8.3 Predicțiile, punct cu punct

Cu valorile ilustrative V(3V3) = 3,31 V și V(5V) = 5,05 V, măsurate la pasul 1:

| Punct | Formula (capitolul) | Centru | Jumătatea intervalului |
|---|---|---|---|
| **TP4** (divizor) | V(5V) · k · R_V / (R_V + R_Th), cu k = 47 / 103 = 0,456 și R_Th = 25,6 kΩ ([Sesiunea 21](/ro/sessions/embedded-hil/session-21)) | 2,298 V | ±43 mV = toleranța raportului (1,1 %) + incertitudinea lui V(5V) transmisă prin k |
| **TP3** eliberat | V(3V3) · R_V / (R_V + R_pu): aparatul de 10 MΩ e un pull-down ([Sesiunea 21](/ro/sessions/embedded-hil/session-21)) | 3,307 V | ±26 mV (incertitudinea lui V(3V3)) |
| **TP3** apăsat | I · R_contact ≈ 0,33 mA × 0,1 Ω | ≈ 0 V | ±5 mV |
| **V_R + V_LED** | trebuie să dea V(3V3): legea lui Kirchhoff pentru tensiuni ([Sesiunea 3](/ro/sessions/embedded-hil/session-3)) | 3,31 V | ±29 mV (suma incertitudinilor celor două citiri) |
| **I_LED** | (V(3V3) − V_F) / R_LED, cu V_F între 1,8 și 2,2 V (ilustrativ) | 4,9 mA | de la 4,1 la 5,6 mA: interval larg, pentru că V_F nu e cunoscut |

::: info 🧠 Un interval larg e o predicție onestă

Pentru curentul LED-ului, intervalul de la 4,1 la 5,6 mA e larg pentru că nu știi V_F-ul LED-ului tău. Nu-l strângi inventând o valoare. După ce măsori V_LED, predicția devine condiționată: I = (V(3V3) − V_LED) / R_LED, iar intervalul se strânge mult. Incertitudinea scade când afli informații, nu când o ascunzi.

:::

### 8.4 Două oracole independente pentru curentul LED-ului

Curentul prin LED se poate afla în două feluri, independente unul de altul:

| Metoda | Cum | Ce o influențează |
|---|---|---|
| **a. indirect** | DCV pe rezistor (V_R), apoi I = V_R / R_LED, cu R_LED măsurat pe covor ([Sesiunea 20](/ro/sessions/embedded-hil/session-20)) | incertitudinea DCV și a lui R; nu modifică circuitul |
| **b. direct** | UT139C pe mA, **în serie** între șina + și R_LED ([Sesiunea 9](/ro/sessions/embedded-hil/session-9)) | căderea pe aparat (burden, [Sesiunea 9](/ro/sessions/embedded-hil/session-9)) scade puțin curentul: citirea iese ceva mai mică |

Exemplu ilustrativ: metoda a dă 1,31 V / 270 Ω = **4,85 mA**. Dacă aparatul are pe domeniul mA o cădere de ~0,1 V (ilustrativ; valoarea nu e publicată), metoda b dă (3,31 − 1,99 − 0,1) / 270 ≈ **4,5 mA**. Diferența nu e o greșeală: e chiar căderea pe aparat din [Sesiunea 9](/ro/sessions/embedded-hil/session-9), iar acum o poți estima din diferența celor două metode.

::: tip 💡 Analogia QualiAdept: valiza cântărită pe două cântare

La aeroport îți cântărești valiza acasă, pe cântarul de baie, și la ghișeu. Dacă rezultatele sunt apropiate, ai încredere în amândouă. Dacă diferă mult, unul dintre cântare greșește, iar diferența îți spune cu cât. Două metode independente pentru aceeași mărime sunt o verificare pe care nicio metodă singură nu ți-o poate da.

:::

::: danger ⚠️ După măsurarea curentului

Mutarea sondei roșii în borna de mA și uitarea ei acolo e greșeala clasică din [Sesiunea 9](/ro/sessions/embedded-hil/session-9). Următoarea măsurare de tensiune, cu sonda în mA, pune un scurtcircuit pe sursă. Imediat după metoda b, muți sonda roșie înapoi în borna V/Ω, **înainte** de orice altă măsurare.

:::

### 8.5 Verificarea cu Kirchhoff

Pe ramura A, tensiunile de pe rezistor și de pe LED trebuie să dea împreună tensiunea șinei ([Sesiunea 3](/ro/sessions/embedded-hil/session-3)). Dacă V_R + V_LED iese mult mai mic decât V(3V3), lipsește tensiune undeva pe drum: un contact prost în breadboard sau un fir cu rezistență mare ([Sesiunea 19](/ro/sessions/embedded-hil/session-19)). E un oracol care nu depinde de nicio valoare de catalog: doar de o lege a fizicii.

### 8.6 Scriptul de predicții și verdicte

Scriptul de mai jos (copiabil) primește valorile măsurate, calculează predicțiile din secțiunea 8.3, dă verdictul pentru fiecare punct și adaugă o linie în jurnalul montajului (un fișier CSV). Valorile din exemplu sunt ilustrative; le înlocuiești cu ale tale.

```python
import csv, datetime

# Precizia UT139C pe DCV, conservator: ±(0,7 % + 3 digiti); pe domeniul de 6 V un digit = 1 mV
def u_dcv(v):
    return 0.007 * abs(v) + 0.003

R_LED, R1, R2, R_PU = 270.0, 56e3, 47e3, 10e3     # valorile MASURATE pe covor (3.2), nu cele marcate
T = 0.01      # toleranta marcata (1 %); cu valori masurate, pune incertitudinea masurarii lor (3.2)
R_V = 10e6                                         # rezistenta de intrare a aparatului pe DCV (1.2)

def verdict(masurat, centru, jumatate, u_aparat):
    """CONFORM in interval; NECONFORM daca iese si cu incertitudinea aparatului; altfel NECONCLUDENT."""
    d = abs(masurat - centru)
    if d <= jumatate:
        return "CONFORM"
    return "NECONFORM" if d > jumatate + u_aparat else "NECONCLUDENT"

def predictii(m):
    k = R2 / (R1 + R2)
    r_th = R1 * R2 / (R1 + R2)
    tp4 = m["V_5V"] * k * R_V / (R_V + r_th)             # include incarcarea de catre aparat (3.3)
    tol4 = tp4 * (1 - k) * 2 * T + k * u_dcv(m["V_5V"])  # toleranta in raport + incertitudinea lui V_5V
    tp3 = m["V_3V3"] * R_V / (R_V + R_PU)                # butonul eliberat: aparatul e un pull-down de 10 MOhm
    kirchhoff = m["V_3V3"]                               # V_R + V_LED trebuie sa dea V_3V3
    return [
        ("TP4 divizor", m["TP4"], tp4, tol4),
        ("TP3 eliberat", m["TP3_eliberat"], tp3, u_dcv(m["V_3V3"])),
        ("TP3 apasat", m["TP3_apasat"], 0.0, 0.005),
        ("V_R + V_LED", m["V_R"] + m["V_LED"], kirchhoff, u_dcv(m["V_R"]) + u_dcv(m["V_LED"])),
    ]

masurat = {"placa": "S3-A", "V_3V3": 3.31, "V_5V": 5.05, "TP4": 2.296,
           "TP3_eliberat": 3.307, "TP3_apasat": 0.001, "V_R": 1.31, "V_LED": 1.99}

print(f"curentul LED-ului din V_R: {masurat['V_R'] / R_LED * 1000:.2f} mA")
rand = []
for nume, v, centru, jum in predictii(masurat):
    u = u_dcv(v)
    vd = verdict(v, centru, jum, u)
    print(f"{nume:>13}: masurat {v:.3f} V, prezis {centru:.3f} ± {jum:.3f} V -> {vd}")
    rand.append([datetime.date.today().isoformat(), masurat["placa"], nume, v, round(centru, 4), round(jum, 4), vd])

with open("jurnal_montaj.csv", "a", newline="") as f:     # jurnalul plăcii: o linie pe măsurătoare
    csv.writer(f).writerows(rand)
```

*Rezultatul rulării cu valorile din exemplu: curentul LED-ului din V_R 4,85 mA; TP4 2,296 V față de 2,298 ± 0,042 V; TP3 eliberat 3,307 V față de 3,307 ± 0,026 V; TP3 apăsat 0,001 V față de 0,000 ± 0,005 V; V_R + V_LED 3,300 V față de 3,310 ± 0,029 V. Toate CONFORM.*

::: danger ⚠️ Capcană

Scriptul calculează cu valorile **măsurate** ale rezistorilor, de aceea toleranța T din script trebuie să fie incertitudinea măsurării lor (din [Sesiunea 20](/ro/sessions/embedded-hil/session-20)), nu toleranța marcată. Dacă folosești valorile marcate, lași T = 0,01 pentru rezistori de 1 %. Iar precizia DCV din funcția u_dcv o înlocuiești cu cea din manualul aparatului tău.

:::

### 8.7 Regula de decizie, scrisă înainte

| Rezultat | Condiție | Acțiune |
|---|---|---|
| **CONFORM** | toate punctele în intervalul de predicție | montajul e acceptat și etichetat; fișa montajului se completează |
| **NECONFORM** | un punct iese din interval cu mai mult decât incertitudinea aparatului | deconectezi; cauți defectul doar în ramura acelui punct (pornirea incrementală ți-a spus deja care e); refaci pasul |
| **NECONCLUDENT** | un punct e în zona galbenă | repeți măsurătoarea de câteva ori ([Sesiunea 12](/ro/sessions/embedded-hil/session-12)); verifici contactul sondelor; abia apoi decizi |

## Capitolul 9: A doua placă: ce depinde de placă și ce de montaj {#capitolul-9}

Scoți placa A, pui placa B în exact aceleași găuri și repeți pașii 1–5. Unele valori **trebuie** să difere: V(5V) depinde de portul USB și de cablu, V(3V3) de regulatorul plăcii. Altele **nu trebuie** să difere, pentru că țin doar de montaj:

| Mărime | Depinde de | Comparația A vs B |
|---|---|---|
| V(3V3), V(5V) | placă, port, cablu | informativă; fiecare față de propriul smoke test ([Sesiunea 18](/ro/sessions/embedded-hil/session-18)) |
| k = TP4 / V(5V) | doar de R1 și R2 | aceeași, în limita incertitudinii aparatului |
| (V_R + V_LED) / V(3V3) | doar de contacte și fire | ≈ 1 la ambele |
| I_LED · R_LED + V_LED | tensiunea șinei | se compară după împărțirea la V(3V3) |

Operația se numește **normalizare**: compari **rapoarte**, nu valori absolute, ca să elimini ce ține de placă și să rămână doar ce ține de montaj.

::: tip 💡 Analogia QualiAdept: alergătorii pe piste diferite

Doi alergători aleargă pe două piste de lungimi diferite: unul 400 m, celălalt 450 m. Timpii lor nu se pot compara direct. Ritmul (secunde pe 100 m) se poate. Normalizarea e trecerea de la timp la ritm: împarți la ce e diferit între cele două situații.

:::

## Capitolul 10: Fișa montajului (Lab Note) {#capitolul-10}

Montajul de azi devine o piesă de laborator, la fel ca UT139C sau letconul. Îl documentezi ca să-l poți reconstrui și ca să-l poți folosi ca referință:

- **fotografia** montajului de sus, cu TP-urile marcate, și o fotografie a serigrafiei plăcii;
- **schema** și **netlist-ul** din secțiunile 1 și 3;
- **tabelul** de predicții și măsurători pentru placa A și placa B, cu verdictele;
- **jurnalul CSV** scris de script, cu data și eticheta plăcii pe fiecare linie;
- **abaterile** de la plan (un rezistor înlocuit, o coloană evitată) și motivul lor.

::: tip 💡 Analogia QualiAdept: rigla etalon a atelierului

Într-o croitorie există o riglă etalon, verificată, față de care se controlează celelalte rigle. Nimeni nu croiește cu ea, dar toată lumea știe că e corectă. Montajul de azi, cu fișa lui, e rigla etalon a Modulului 4: când firmware-ul citește butonul sau ADC-ul, compari cu valorile din fișă.

:::

> **🔧 Legătura cu Modulul 4**
>
> În Modulul 4 închizi pe rând jumperele, nu toate odată (pornire incrementală, și în firmware): întâi LED-ul pe GPIO5, apoi butonul prin J2, apoi divizorul prin J3. Pentru fiecare, primul test compară citirea plăcii cu valoarea din fișa montajului: ADC-ul cu TP4 măsurat de UT139C, starea butonului cu TP3. Calibrarea ADC-ului în două puncte ([Sesiunea 21](/ro/sessions/embedded-hil/session-21)) folosește V(3V3) și V(5V) măsurate azi.

## Capitolul 11: Unghiul QA {#capitolul-11}

#### 🕵️ Ochiul de Tester

- **Fixture-ul se validează înaintea testului.** Montajul e infrastructura testelor din Modulul 4. Îl măsori acum, fără firmware, ca mai târziu un rezultat greșit să indice programul, nu firele. În testarea software: datele de test și mediul se verifică înainte de a rula suita, altfel nu știi ce testezi.
- **Predicția înainte de măsurare.** Fiecare valoare are un interval scris înainte. Fără el, orice citire „pare în regulă” după ce ai văzut-o. E diferența dintre un test cu rezultat așteptat definit dinainte și unul validat „după ochi”.
- **Oracole independente.** Curentul LED-ului din două metode, plus verificarea cu Kirchhoff. Când două oracole independente sunt de acord, încrederea crește mai mult decât prin repetarea aceluiași oracol. În software: compari rezultatul cu o implementare de referință și cu o proprietate (de exemplu „suma rămâne constantă”), nu doar cu valoarea copiată dintr-o rulare anterioară.
- **Integrarea incrementală.** O ramură pe rând, cu o măsurare după fiecare: defectul are un singur suspect. E integrarea incrementală a componentelor și căutarea binară a regresiilor.
- **Jumperele ca feature flags.** J2 și J3 țin ramurile construite, dar neactivate. Le activezi controlat, una câte una, ca pe niște opțiuni dintr-o configurație.
- **Normalizarea separă variabilele.** Comparând rapoarte între placa A și placa B, separi ce ține de mediu (portul USB, regulatorul) de ce ține de sistemul testat (montajul). La fel compari rezultate de performanță rulate pe mașini diferite.

## Capitolul 12: Recapitulare și verificare 🎯 {#capitolul-12}

### 12.1 Recapitulare

| Concept | Analogia | Regula / Formula | Unde |
|---|---|---|---|
| Montajul de test | pista măsurată înainte de cursă | construit și măsurat fără firmware | [Capitolul 1](#capitolul-1) |
| TP și jumperele | valva anvelopei; robinetul de izolare | măsori la TP; J2, J3 deschise până în Modulul 4 | [Capitolul 1](#capitolul-1) |
| Netlist | planul de așezare la nuntă | fiecare pin într-o singură rețea | [Capitolul 3](#capitolul-3) |
| LED-ul | turnicheta de la metrou | anod = piciorul lung; catod = partea teșită | [Capitolul 8](#capitolul-8) |
| Butonul tactil | două coridoare și o ușă | perechi legate intern; peste canal | [Capitolul 4](#capitolul-4) |
| Alimentarea inversă | apa pe țeava de scurgere | o singură sursă: placa | [Capitolul 5](#capitolul-5) |
| Bugetul de curent | contorul apartamentului | ≈ 5,3 mA pentru tot montajul | [Capitolul 5](#capitolul-5) |
| Inspecția | schela înainte de geam | montajul gol întâi; 3V3–GND, 5V–GND fără scurt | [Capitolul 6](#capitolul-6) |
| Pornirea incrementală | apa pornită cameră cu cameră | o ramură pe rând; defectul = ultima adăugată | [Capitolul 7](#capitolul-7) |
| Predicția | prognoza meteo | interval = toleranță + incertitudinea aparatului | [Capitolul 8](#capitolul-8) |
| Predicția condiționată | GPS-ul care recalculează | pornește de la V(5V) și V(3V3) măsurate | [Capitolul 8](#capitolul-8) |
| Două oracole | valiza pe două cântare | V_R / R și mA în serie; diferența = căderea pe aparat | [Capitolul 8](#capitolul-8) |
| Kirchhoff | — | V_R + V_LED = V(3V3) | [Capitolul 8](#capitolul-8) |
| Normalizarea | ritmul alergătorilor | compari rapoarte între plăci | [Capitolul 1](#capitolul-1) |
| Fișa montajului | rigla etalon a atelierului | referința pentru Modulul 4 | [Capitolul 10](#capitolul-10) |

### 12.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. De ce construiești și măsori montajul fără firmware? [→ răspuns](#raspuns-1)

2\. De ce divizorul merge pe GPIO4 și nu pe GPIO12? [→ răspuns](#raspuns-2)

3\. Ce este o rețea (net) și ce înseamnă un bip între două rețele diferite? [→ răspuns](#raspuns-3)

4\. Butonul tactil arată mereu „apăsat” (TP3 la 0 V). Care e cauza cea mai probabilă? [→ răspuns](#raspuns-4)

5\. Un LED nu se aprinde, deși V(3V3) e corect și R_LED e bun. Ce verifici întâi? [→ răspuns](#raspuns-5)

6\. Ce este alimentarea inversă și cum o eviți în acest montaj? [→ răspuns](#raspuns-6)

7\. De ce adaugi ramurile pe rând, cu USB-ul deconectat între pași? [→ răspuns](#raspuns-7)

8\. Măsori V(5V) = 4,92 V. Ce predicție faci pentru TP4, cu k = 0,456 și o încărcare de −0,26 % de la aparat? [→ răspuns](#raspuns-8)

9\. Metoda indirectă dă 4,85 mA, metoda în serie 4,50 mA, cu R_LED = 270 Ω. Ce cădere are aparatul pe domeniul mA? [→ răspuns](#raspuns-9)

10\. V_R + V_LED = 3,18 V, iar V(3V3) = 3,31 V, cu o incertitudine de ±0,03 V. Ce concluzionezi? [→ răspuns](#raspuns-10)

11\. Pe placa A, TP4 / V(5V) = 0,455; pe placa B, 0,456. Pe placa B, V(5V) e cu 0,1 V mai mic. E o problemă de montaj? [→ răspuns](#raspuns-11)

12\. De ce J3 rămâne deschis în acest capitol? [→ răspuns](#raspuns-12)

### 12.3 Ce urmează

Cu această sesiune se încheie Modulul 3. Tabelul de mai jos strânge tot modulul pe o pagină:

| Capitol | Ideea esențială | De ținut minte la banc |
|---|---|---|
| **[Sesiunea 19](/ro/sessions/embedded-hil/session-19)** Breadboard și cabluri | o legătură reală are rezistență, capacitate și inductanță | harta plăcii verificată; testul de flexare; UT139C găsește cablurile proaste, nu le compară pe cele bune |
| **[Sesiunea 20](/ro/sessions/embedded-hil/session-20)** Rezistorul ca piesă | valoarea e un interval; seriile E sunt geometrice | codul culorilor confirmat prin măsurare; ≤ 50 % din puterea nominală; TUR față de toleranță |
| **[Sesiunea 21](/ro/sessions/embedded-hil/session-21)** Rezistorii la lucru | frâna, arcul și scara | R = (V − V_F) / I; pull-up în fereastra 4,7–100 kΩ; divizor pe ADC1, cu R_Th și 100 nF |
| **[Sesiunea 22](/ro/sessions/embedded-hil/session-22)** Parazitii | rafale, masă, bucle, fronturi | 10 µF + 100 nF lângă consumator; masa în stea; fire scurte; banda aparatului |
| **[Sesiunea 23](/ro/sessions/embedded-hil/session-23)** Practic | montajul de test măsurat | o singură sursă; pornire incrementală; predicții ca intervale; două oracole; fișa montajului |

Cu montajul măsurat și documentat, placa e gata să primească primul program. **Modulul 4 — ESP32-S3** pornește de aici: ce e în interiorul cipului și al modulului N16R8, schema plăcii de dezvoltare, mediul ESP-IDF, primul program care aprinde LED-ul pe GPIO5, apoi citirea butonului și a ADC-ului, comparate cu valorile din fișa montajului.

Urmează Modulul 4, placa ESP32-S3 N16R8: în [Sesiunea 24: Cipul, modulul și placa: ce e fizic pe ESP32-S3 N16R8](/ro/sessions/embedded-hil/session-24) vezi ce e fizic pe placă înainte de primul program.

## Capitolul Bonus: Montajul de test care nu era pregătit 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Ultima sesiune a modulului e despre montajul în care pui placa, nu despre placă. Un montaj de test greșit configurat poate distruge piesa testată sau poate da rezultate false. Ambele incidente de mai jos s-au petrecut nu în zbor, ci în pregătire: pe o platformă de manevrare din fabrică și într-o secvență de comenzi de la sol.
:::

### B.1 Satelitul NOAA-N Prime cade din dispozitivul de rotire (6 septembrie 2003)

La fabrica Lockheed Martin din Sunnyvale (California), satelitul meteorologic NOAA-N Prime trebuia rotit din poziție verticală în poziție orizontală, pe un **dispozitiv de rotire** (turn-over cart), pentru o intervenție la un instrument. La circa **13° de înclinare**, satelitul a alunecat și a căzut pe podea. Nimeni nu a fost rănit, dar satelitul a fost grav avariat.

Comisia NASA de investigație a stabilit că placa de adaptare **nu era prinsă de dispozitiv cu cele 24 de șuruburi necesare**. Șuruburile fuseseră scoase de echipa unui alt proiect, cât timp dispozitivul stătea într-o zonă comună, iar schimbarea nu fusese comunicată echipei NOAA. Inginerul responsabil de test nu a verificat fizic și vizual configurația dispozitivului, așa cum cereau procedurile, ci s-a bazat pe documentele unei operații anterioare.

**Legătura cu sesiunea:** precondițiile (Capitolul 2) și inspecția înainte de alimentare (Capitolul 6). Montajul de test e un echipament cu propria lui configurație, care trebuie verificată de fiecare dată.

**Lecția pentru tester:** Înainte să pui piesa testată în montaj, verifică fizic montajul, nu doar fișa lui. Orice modificare a montajului de test (un jumper mutat, o legătură scoasă) se notează în fișa montajului.

*Surse:* [NASA, „NOAA N-PRIME Mishap Investigation — Final Report” (2004)](https://www.nasa.gov/wp-content/uploads/2015/01/65776main_noaa_np_mishap.pdf)

### B.2 Observatorul solar SOHO pierde legătura (25 iunie 1998)

SOHO, misiunea comună ESA–NASA pentru studiul Soarelui, încheiase doi ani de operare foarte reușită. Pe 25 iunie 1998, în timpul unei serii planificate de calibrări și manevre, contactul cu observatorul s-a pierdut.

Comisia comună de investigație a concluzionat că **la bord nu existau anomalii**: pierderea a fost rezultatul direct al unor **erori de operare de la sol**, al unei monitorizări insuficiente a stării navei și al unei decizii greșite care a dezactivat o parte din detecția autonomă a defectelor. Operațiile, care înainte se făceau în blocuri separate, fuseseră comprimate într-o singură secvență continuă, ceea ce a cerut un **script nou** și folosirea, pentru prima dată, a unor ramuri din proceduri modificate anterior. Modificările nu fuseseră controlate și revizuite corespunzător.

După șase săptămâni de tăcere, la începutul lui august 1998, contactul a fost restabilit, iar observatorul a fost apoi readus în funcțiune.

**Legătura cu sesiunea:** pornirea incrementală (Capitolul 7). Un pas nou se face separat și se verifică, nu se lipește de o secvență lungă executată dintr-o dată.

**Lecția pentru tester:** Când combini proceduri testate separat într-o secvență nouă, ai creat o procedură netestată. Rulează secvența nouă pas cu pas, cu verificarea stării după fiecare pas, înainte să o rulezi automat.

*Surse:* [SOHO Mission Interruption Joint ESA/NASA Investigation Board, „Final Report” (1998)](https://soho.nascom.nasa.gov/operations/Recovery/docs/SOHO_final_report.html); [ESA, comunicatul „SOHO spacecraft contacted” (1998)](https://soho.nascom.nasa.gov/newsroom/oldesapr/press28.html)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*De ce construiești și măsori montajul fără firmware?*

Ca să ai valori de referință măsurate pentru fiecare punct. În Modulul 4, dacă placa citește altceva, știi că problema e în program sau configurare, nu în montaj.

### A.2 Întrebarea 2 {#raspuns-2}

*De ce divizorul merge pe GPIO4 și nu pe GPIO12?*

GPIO4 face parte din ADC1 (GPIO1–GPIO10). GPIO12 e pe ADC2, folosit și de Wi-Fi, unde citirile pot eșua cu Wi-Fi pornit.

### A.3 Întrebarea 3 {#raspuns-3}

*Ce este o rețea (net) și ce înseamnă un bip între două rețele diferite?*

O rețea e mulțimea punctelor legate electric între ele. Un bip între două rețele care ar trebui să fie separate înseamnă un scurtcircuit sau o legătură greșită.

### A.4 Întrebarea 4 {#raspuns-4}

*Butonul tactil arată mereu „apăsat” (TP3 la 0 V). Care e cauza cea mai probabilă?*

Butonul e montat cu aceeași pereche internă pe ambele capete ale circuitului, deci e practic un fir. Se rotește cu 90° sau se pune peste canal, după ce găsești perechile cu bipul.

### A.5 Întrebarea 5 {#raspuns-5}

*Un LED nu se aprinde, deși V(3V3) e corect și R_LED e bun. Ce verifici întâi?*

Sensul LED-ului: anodul (piciorul lung) spre rezistor și 3V3, catodul (partea teșită) spre GND. Montat invers nu conduce.

### A.6 Întrebarea 6 {#raspuns-6}

*Ce este alimentarea inversă și cum o eviți în acest montaj?*

Curent care intră în cipul nealimentat printr-un pin, prin dioda de protecție. O eviți alimentând tot montajul din pinii plăcii, astfel încât nu există tensiune pe pini fără alimentarea cipului.

### A.7 Întrebarea 7 {#raspuns-7}

*De ce adaugi ramurile pe rând, cu USB-ul deconectat între pași?*

Ca un defect să aibă un singur suspect (ultima ramură adăugată) și ca modificările de montaj să se facă fără tensiune.

### A.8 Întrebarea 8 {#raspuns-8}

*Măsori V(5V) = 4,92 V. Ce predicție faci pentru TP4, cu k = 0,456 și o încărcare de −0,26 % de la aparat?*

TP4 ≈ 4,92 × 0,456 × 0,9974 ≈ **2,238 V**.

### A.9 Întrebarea 9 {#raspuns-9}

*Metoda indirectă dă 4,85 mA, metoda în serie 4,50 mA, cu R_LED = 270 Ω. Ce cădere are aparatul pe domeniul mA?*

Diferența de curent înseamnă o tensiune lipsă de aproximativ (4,85 − 4,50) mA × 270 Ω ≈ **0,09 V**: căderea pe aparat (burden).

### A.10 Întrebarea 10 {#raspuns-10}

*V_R + V_LED = 3,18 V, iar V(3V3) = 3,31 V, cu o incertitudine de ±0,03 V. Ce concluzionezi?*

Lipsesc ~0,13 V, mult peste incertitudine: NECONFORM. Pe drum e o rezistență în plus (un contact prost sau un fir slab, [Sesiunea 19](/ro/sessions/embedded-hil/session-19)); cauți pe ramura A.

### A.11 Întrebarea 11 {#raspuns-11}

*Pe placa A, TP4 / V(5V) = 0,455; pe placa B, 0,456. Pe placa B, V(5V) e cu 0,1 V mai mic. E o problemă de montaj?*

Nu: raportul (normalizat) e același, deci montajul e identic. Diferența de 0,1 V vine din port, cablu sau placă.

### A.12 Întrebarea 12 {#raspuns-12}

*De ce J3 rămâne deschis în acest capitol?*

Ca TP4 să fie măsurat fără influența pinului GPIO4 (posibile pull-uri implicite sau o configurare necunoscută). Îl închizi în Modulul 4, când firmware-ul configurează pinul ca intrare ADC.

---

- ⬅️ [Sesiunea 22: Parazitii la prototip: decuplarea, masa comună, buclele de curent, viteza fronturilor](/ro/sessions/embedded-hil/session-22)
- ➡️ **Sesiunea următoare:** [Sesiunea 24: Cipul, modulul și placa: ce e fizic pe ESP32-S3 N16R8](/ro/sessions/embedded-hil/session-24)
