---
title: "Sesiunea 14: Fizica lipiturii: aliajul, umezirea și fluxul"
description: "explici ce e un aliaj și de ce un amestec se topește altfel decât metalele lui; citești diagrama de fază Sn–Pb: liquidus, solidus, intervalul păstos, eutec"
---

# Sesiunea 14: Fizica lipiturii: aliajul, umezirea și fluxul

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-14.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-14-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_2_Lipirea.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 2 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- explici ce e un **aliaj** și de ce un amestec se topește altfel decât metalele lui;
- citești **diagrama de fază Sn–Pb**: liquidus, solidus, intervalul păstos, eutecticul (Sn60/Pb40: 183/190 °C);
- explici **umezirea** prin tensiunea superficială, unghiul de contact și **ecuația lui Young**;
- explici **capilaritatea**: de ce aliajul urcă singur în gaură și pe pin;
- explici de ce fără **flux** nu merge: oxidul, reducerea lui și clasificarea J-STD-004;
- explici **compușii intermetalici** (Cu₆Sn₅, Cu₃Sn), difuzia (√t) și legea lui **Arrhenius**;
- recunoști defectele (lipitura rece, perturbată, neumezită) și le legi de cauza fizică.
:::

O lipitură nu e „lipici de metal”. E o **legătură metalurgică**: aliajul topit dizolvă un strat subțire din cuprul pad-ului și din pin, iar la răcire rămâne între ele un strat de compus nou, care le leagă la nivel de atomi. Ca să se întâmple asta trebuie îndeplinite trei condiții: aliajul să fie **topit**, suprafețele să fie **curate de oxid** și **suficient de calde** ca aliajul să le **umezească**. Capitolul explică fizica fiecărei condiții, cu materialele tale: fludorul Cynel Sn60/Pb40 și fluxul gel TermoPasty.

> **📋 Sursa datelor**
>
> **Fludorul Cynel LC60-0,70:** aliaj Sn60Pb40, fir de 0,7 mm, **2,5 % flux SW26** în miez, temperatura de topire **183 / 190 °C**, din fișele distribuitorilor (TME, Solectroshop). Fișa tehnică Cynel descrie fluxul SW26 ca pe un flux solid **pe bază de colofoniu cu activatori cu halogenuri**. **Fluxul gel TermoPasty:** din pagina producătorului, flux **RMA pe bază de colofoniu**, tehnologie **no-clean**, clasificat **ISO 9454 1134** și **J-STD-004 ROM0**, densitate ~1,0 g/cm³ la 80 °C, punct de inflamabilitate peste 150 °C. Datele de material (temperaturi de topire ale metalelor pure, eutecticul Sn–Pb, tensiunea superficială, rezistivitatea, intermetalicii) sunt valori standard de manual, date ca ordin de mărime. Modelele de creștere și curbele de răcire sunt **ilustrative**.

**🆕 Concepte noi:** legătura metalică · aliajul · faza și schimbarea de fază · căldura latentă · diagrama de fază, liquidus, solidus, intervalul păstos · eutecticul · densitatea · energia de suprafață și tensiunea superficială · umezirea și unghiul de contact · ecuația lui Young · capilaritatea · oxidarea și oxidul · acidul și reducerea oxidului · fluxul: colofoniul, activatorii, clasificarea J-STD-004 · difuzia și legea √t · ecuația lui Arrhenius · compușii intermetalici Cu₆Sn₅ și Cu₃Sn · lipitura rece și lipitura perturbată · aliajele fără plumb

> 💡 Știai că? Această sesiune este **Capitolul 2.2** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

---

**📘 Partea A — Aliajul și topirea**

## Capitolul 1: Legătura metalică și aliajul {#capitolul-1}

Într-un metal, atomii își „pun la comun” electronii de valență ([Sesiunea 10](/ro/sessions/embedded-hil/session-10)): ionii pozitivi stau într-o rețea, scăldați într-un „nor” de electroni liberi care îi ține împreună. Aceeași mare de electroni explică de ce metalele conduc curentul ([Sesiunea 2](/ro/sessions/embedded-hil/session-2)) și căldura ([Sesiunea 13](/ro/sessions/embedded-hil/session-13)).

Un **aliaj** e un amestec de metale. În fludorul tău sunt **60 % staniu (Sn)** și **40 % plumb (Pb)**, procente **de masă**: în 100 g de fir sunt 60 g de staniu și 40 g de plumb (plus fluxul din miez).

::: tip 💡 Analogia QualiAdept: sala de dans

Ionii sunt dansatorii, electronii liberi sunt muzica care îi ține pe ring. Într-un aliaj, pe ring sunt dansatori de două feluri, de mărimi diferite. Se pot amesteca, dar nu se aranjează la fel de ușor ca într-o sală cu un singur fel de dansatori, și asta schimbă temperatura la care „se strică” ordinea.

:::

## Capitolul 2: Faza, topirea și căldura latentă {#capitolul-2}

O **fază** e o formă a materiei cu proprietăți uniforme: solid, lichid, gaz (sau, la aliaje, mai multe tipuri de solid). **Topirea** e trecerea de la solid la lichid: atomii primesc destulă energie ca să iasă din rețeaua ordonată.

La topire, energia primită **nu mai ridică temperatura**: se consumă pe desfacerea rețelei. Această energie se numește **căldură latentă** („ascunsă”). La solidificare, aceeași energie e **eliberată**.

::: tip 💡 Analogia QualiAdept: apa care fierbe

Apa de pe aragaz rămâne la 100 °C oricât ai da focul mai tare, până se evaporă toată: energia în plus se duce în transformarea apei în abur, nu în temperatură. Cubul de gheață dintr-un pahar ține băutura la 0 °C până se topește tot.

:::

![Fig. 1 — Curbe de răcire ilustrative: aliajul eutectic are un palier la 183 °C; Sn60/Pb40 coboară încet între 190 și 183 °C](/images/sessions/embedded-hil/m2/fig80_racire.png)
<span class="image-caption">**Fig. 1** — Curbe de răcire ilustrative: aliajul eutectic are un palier la 183 °C; Sn60/Pb40 coboară încet între 190 și 183 °C</span>

Pe curba de răcire, căldura latentă se vede ca un **palier**: temperatura stă pe loc cât timp aliajul se solidifică, pentru că fiecare cristal nou format eliberează căldură. E aceeași idee ca la modelul termic din [Sesiunea 13](/ro/sessions/embedded-hil/session-13), cu o sursă de căldură în plus în ecuație.

## Capitolul 3: Diagrama de fază Sn–Pb {#capitolul-3}

O **diagramă de fază** arată, pentru fiecare compoziție a aliajului (axa orizontală) și fiecare temperatură (axa verticală), în ce stare e materialul. E o hartă: alegi punctul și citești starea.

![Fig. 2 — Diagrama de fază staniu–plumb, schematică: liquidus, solidus, intervalul păstos și eutecticul](/images/sessions/embedded-hil/m2/fig79_diagrama_faza.png)
<span class="image-caption">**Fig. 2** — Diagrama de fază staniu–plumb, schematică: liquidus, solidus, intervalul păstos și eutecticul</span>

| Linie / punct | Ce înseamnă |
|---|---|
| **liquidus** (roșu) | deasupra ei, aliajul e complet lichid |
| **solidus** (albastru, 183 °C) | sub ea, aliajul e complet solid |
| **intervalul păstos** (portocaliu) | între cele două: lichid cu cristale solide în el, ca o pastă |
| **eutecticul** (Sn63/Pb37, 183 °C) | singura compoziție la care liquidus și solidus se întâlnesc: se topește și se solidifică dintr-odată, la o temperatură fixă |

**Cele două observații esențiale:**

- **Amestecul se topește mai jos decât oricare metal pur.** Staniul pur se topește la 232 °C, plumbul pur la 327,5 °C, dar eutecticul la doar **183 °C**.
- **Sn60/Pb40 are un interval păstos mic, 183–190 °C** (fișa Cynel). Sub 183 °C e solid, peste ~190 °C e complet lichid.

::: tip 💡 Analogia QualiAdept: sarea pe gheață

Gheața pură se topește la 0 °C. Cu sare presărată pe ea se topește și la −10 °C: amestecul apă–sare are o temperatură de topire mai mică decât apa pură. La fel, plumbul amestecat cu staniul „încurcă” rețeaua fiecăruia și topește ansamblul mai ușor. (Iarna, sarea de pe drumuri folosește exact acest efect.)

:::

::: danger ⚠️ Intervalul păstos și lipitura perturbată

Între 190 și 183 °C, aliajul tău e o pastă de cristale și lichid. Dacă miști pinul sau firul **în acele câteva secunde**, cristalele se rup și rămâne o lipitură granulată, mată, slabă mecanic: **lipitura perturbată** (disturbed joint). Regula practică: după ce ridici letconul, **nu atingi nimic până se solidifică** (câteva secunde). Aliajul eutectic Sn63/Pb37 nu are interval păstos, de aceea e preferat de mulți pentru lipirea manuală; Sn60/Pb40 e foarte apropiat de el.

:::

::: details 🔬 Pentru curioși: aliajele fără plumb

Din cauza toxicității plumbului ([Sesiunea 6](/ro/sessions/embedded-hil/session-6)), electronica de consum din UE folosește aliaje fără plumb (directiva RoHS). Cel mai răspândit, SAC305 (Sn96,5 / Ag3 / Cu0,5), se topește la ~217–220 °C: cere un vârf mai fierbinte, umezește mai greu, iar lipiturile arată mai mate chiar când sunt bune. Fludorul tău cu plumb e mai „iertător” pentru învățare, dar fișa Cynel îl rezervă explicit aplicațiilor unde RoHS nu se cere.

:::

### 3.1 De ce vârful e la 300–350 °C, nu la 190 °C

Aliajul e lichid de la 190 °C, dar vârful se setează de obicei la **300–350 °C** pentru Sn60/Pb40 (interval orientativ; îl rafinăm în [Sesiunea 15](/ro/sessions/embedded-hil/session-15)). Motivul vine din [Sesiunea 13](/ro/sessions/embedded-hil/session-13): căldura curge din vârf în pad și în pin printr-o **rezistență termică**, iar ΔT = P · R_th. Ca pad-ul și pinul să treacă rapid peste 190 °C, vârful trebuie să fie mult mai cald decât ele. Un vârf prea rece face lipirea lentă, iar fluxul se consumă înainte ca aliajul să umezească (secțiunea 7).

---

**📘 Partea B — Umezirea**

## Capitolul 4: Energia de suprafață și tensiunea superficială {#capitolul-4}

Un atom din interiorul unui lichid e tras de vecini egal în toate direcțiile. Unul de la **suprafață** are vecini doar dedesubt și lateral: e mai puțin „legat”, deci are **energie în plus**. Pentru că natura tinde spre energia cea mai mică, un lichid își **micșorează suprafața** cât poate: picăturile mici sunt aproape sferice.

![Fig. 3 — Stânga: atomii de la suprafață au vecini doar pe o parte. Dreapta: tensiunea superficială a câtorva lichide (ordine de mărime)](/images/sessions/embedded-hil/m2/fig82_tensiune_superficiala.png)
<span class="image-caption">**Fig. 3** — Stânga: atomii de la suprafață au vecini doar pe o parte. Dreapta: tensiunea superficială a câtorva lichide (ordine de mărime)</span>

```text
γ = energia în plus / aria suprafeței        [J/m² = N/m]
```

Se citește „gama”. **Tensiunea superficială γ** e energia pe care o costă fiecare metru pătrat de suprafață; echivalent, forța pe metru de margine cu care suprafața „trage” (de aici N/m). Aliajul topit are γ ≈ **0,4–0,5 N/m**, de vreo 6 ori mai mult decât apa: picăturile de fludor sunt foarte „încăpățânate” să rămână bile.

::: tip 💡 Analogia QualiAdept: membrana de cauciuc

Suprafața unui lichid se poartă ca o membrană elastică întinsă peste el. De aceea o insectă poate merge pe apă și de aceea o bilă de fludor topit se „strânge” singură dacă nu are de ce să se agațe.

:::

## Capitolul 5: Umezirea și unghiul de contact {#capitolul-5}

Când o picătură stă pe o suprafață solidă, la marginea ei se întâlnesc trei interfețe: solid–aer, solid–lichid și lichid–aer. Fiecare „trage” cu propria ei energie de suprafață. Unghiul dintre suprafața solidă și marginea picăturii se numește **unghiul de contact θ** („teta”, ca în [Sesiunea 5](/ro/sessions/embedded-hil/session-5)).

![Fig. 4 — Unghiul de contact: mic înseamnă umezire bună, peste 90° înseamnă că aliajul nu umezește](/images/sessions/embedded-hil/m2/fig81_unghi_contact.png)
<span class="image-caption">**Fig. 4** — Unghiul de contact: mic înseamnă umezire bună, peste 90° înseamnă că aliajul nu umezește</span>

```text
γ_SV = γ_SL + γ_LV · cos θ        (ecuația lui Young)
```

| Simbol | Ce e |
|---|---|
| γ_SV | energia suprafeței solide curate, în contact cu aerul (S = solid, V = vapori) |
| γ_SL | energia interfeței solid–lichid |
| γ_LV | tensiunea superficială a lichidului (aliajul topit) |

**În cuvinte:** dacă suprafața solidă „vrea” să fie acoperită (γ_SV mare față de γ_SL), cos θ e aproape de 1, θ e mic, iar aliajul se **întinde** pe ea: **umezire**. Un metal curat și cald are o energie de suprafață mare, deci se umezește bine. Un **oxid** are o energie de suprafață mică: aliajul nu se întinde pe el și stă ca o bilă, cu θ > 90°.

| Unghiul θ | Ce înseamnă | Cum arată lipitura |
|---|---|---|
| sub ~30° | umezire bună | margine subțire, concavă, care „se pierde” în pad |
| 30°–90° | umezire slabă | margine groasă, contur ezitant |
| peste 90° | nu umezește (de-umezire) | bilă care stă pe pad, nu „curge” pe el |

::: info 🧠 Unghiul de contact e lucrul pe care îl vezi

Nu poți vedea stratul intermetalic, dar poți vedea **unghiul**. O margine concavă, subțire, care se continuă lin pe pad și pe pin e semnul vizibil că aliajul a umezit metalul curat. Inspecția vizuală din [Sesiunea 18](/ro/sessions/embedded-hil/session-18) se reduce, în mare parte, la citirea unghiului de contact.

:::

::: tip 💡 Analogia QualiAdept: apa pe parbriz

Pe un parbriz proaspăt dat cu ceară, apa stă în picături bombate (unghi mare): ceara are energie de suprafață mică. Pe sticla curată, apa se întinde într-o peliculă (unghi mic). Oxidul e „ceara” de pe pad.

:::

## Capitolul 6: Capilaritatea: aliajul care urcă singur {#capitolul-6}

Într-o gaură metalizată (pereții acoperiți cu cupru), aliajul care umezește pereții e **tras în sus** de tensiunea superficială, pe toată circumferința. Urcă până când greutatea coloanei echilibrează forța capilară:

```text
forța în sus:  γ · cos θ · (circumferința 2π·r)
greutatea:     ρ · g · (volumul π·r²·h)
egalitate:     h = 2 · γ · cos θ / (ρ · g · r)
```

unde **ρ** („ro”, aici **densitatea**, masa pe unitatea de volum, ~8 500 kg/m³ pentru Sn60/Pb40; atenție, aceeași literă ca rezistivitatea din [Sesiunea 2](/ro/sessions/embedded-hil/session-2)) și **g ≈ 9,81 m/s²** e accelerația gravitațională.

![Fig. 5 — Stânga: aliajul urcă în gaura metalizată. Dreapta: înălțimea capilară în funcție de spațiul dintre pin și perete](/images/sessions/embedded-hil/m2/fig83_capilaritate.png)
<span class="image-caption">**Fig. 5** — Stânga: aliajul urcă în gaura metalizată. Dreapta: înălțimea capilară în funcție de spațiul dintre pin și perete</span>

**Exemplu:** spațiu de 0,25 mm între pin și perete, θ = 20°: h = 2 × 0,47 × 0,94 / (8 500 × 9,81 × 0,00025) ≈ **42 mm**, de peste 25 de ori grosimea unei plăci de 1,6 mm. **Gravitația nu contează**: dacă pereții sunt curați și calzi, aliajul umple gaura și iese pe partea cealaltă. Dacă nu o umple, problema e aproape mereu căldura sau oxidul, nu cantitatea de fludor.

::: info 🧠 „Aliajul urmează căldura”

Aliajul curge spre suprafețele **umezibile**, iar o suprafață e umezibilă doar dacă e **peste temperatura de topire**. Un pin rece solidifică aliajul în momentul contactului. De aceea regula de bază e: **încălzești pad-ul și pinul, apoi aduci fludorul la ele** (nu la vârf). Aliajul topit pe vârf și „cărat” spre o îmbinare rece dă exact lipitura rece din secțiunea 10.

:::

> **🔧 Capilaritatea în firul DuPont**
>
> Același fenomen face ca aliajul să urce de-a lungul unui fir liță (multifilar) când îl cositorești: spațiile dintre fire sunt capilare. Pe tresa de dezlipire ([Sesiunea 16](/ro/sessions/embedded-hil/session-16)) folosești capilaritatea în sens invers, ca să **sugi** aliajul de pe pad.

---

**📘 Partea C — Oxidul și fluxul**

## Capitolul 7: De ce fără flux nu merge {#capitolul-7}

Metalele reacționează cu oxigenul din aer: **oxidarea**. Cuprul, staniul și plumbul se acoperă în timp cu un strat subțire de **oxid**, cu atât mai repede cu cât sunt mai calde. Oxidul are două defecte pentru lipire: are o energie de suprafață mică (aliajul nu-l umezește, secțiunea 5) și e un izolator (nu conduce bine nici căldura, nici curentul).

![Fig. 6 — Rolul fluxului: fără el, aliajul stă pe oxid; fluxul dizolvă oxidul și protejează suprafața; aliajul umezește metalul curat](/images/sessions/embedded-hil/m2/fig84_flux.png)
<span class="image-caption">**Fig. 6** — Rolul fluxului: fără el, aliajul stă pe oxid; fluxul dizolvă oxidul și protejează suprafața; aliajul umezește metalul curat</span>

Un **flux** face trei lucruri:

- **Curăță:** substanțele active din el (acizi slabi) reacționează cu oxidul și îl transformă în compuși care se dizolvă în flux. Reacția prin care oxidul își pierde oxigenul se numește **reducere**.
- **Protejează:** pelicula de flux topit acoperă suprafața și o izolează de aer cât timp e fierbinte, ca să nu se reoxideze.
- **Ajută umezirea:** scade energia interfeței dintre aliaj și metal și ajută căldura să treacă (un strat lichid conduce căldura mult mai bine decât un gol de aer).

::: tip 💡 Analogia QualiAdept: săpunul

Ca să speli o tigaie unsă, nu ajunge apa: grăsimea respinge apa (unghi de contact mare). Săpunul dizolvă grăsimea și lasă apa să „ude” tigaia. Fluxul e săpunul care dizolvă oxidul și lasă aliajul să ude metalul.

:::

### 7.1 Colofoniul și activatorii

**Colofoniul** e rășina de pin, purificată. La temperatura camerei e solid și inert, deci nu atacă placa. Când se topește, acizii organici din el devin activi și dizolvă oxizii. Pentru oxizi mai încăpățânați se adaugă **activatori**: alți acizi organici sau compuși cu **halogenuri** (clor, brom), mai agresivi.

### 7.2 Clasificarea fluxurilor (J-STD-004)

Standardul **J-STD-004** codifică un flux prin trei elemente:

| Poziție | Cod | Înseamnă |
|---|---|---|
| materialul de bază | **RO** / RE / OR / IN | colofoniu (rosin) / rășină sintetică / organic / anorganic |
| activitatea | L / **M** / H | scăzută / moderată / ridicată |
| halogenurile | **0** / 1 | fără halogenuri / cu halogenuri |

**Fluxul tău gel TermoPasty e ROM0:** colofoniu, activitate moderată, fără halogenuri. Producătorul îl descrie ca flux **RMA** (rosin mildly activated, „colofoniu ușor activat”) și **no-clean**: reziduul nu e coroziv și, pentru uz obișnuit, nu trebuie îndepărtat.

| Flux | Unde e | Tip (din surse) | Ce faci cu reziduul |
|---|---|---|---|
| **SW26** (miezul firului Cynel, 2,5 %) | în interiorul firului; se eliberează când firul se topește | colofoniu cu activatori cu halogenuri | mai activ; curățarea cu alcool izopropilic e o practică prudentă dacă fișa lui nu îl declară no-clean |
| **Flux gel TermoPasty** | separat, în seringă: îl pui exact unde trebuie | RMA, J-STD-004 ROM0, no-clean | poate rămâne; îl cureți pentru aspect sau înaintea unei inspecții vizuale |

::: danger ⚠️ Fluxuri care nu au ce căuta pe o placă electronică

Fluxurile pentru instalații sanitare sau pentru tablă (pe bază de clorură de zinc, „acid de lipit”) sunt **foarte corozive**: reziduul lor mănâncă pistele și terminalele în săptămâni. Pe electronică folosești doar fluxuri de electronică (colofoniu, RMA, no-clean).

:::

### 7.3 Fluxul se consumă

La temperatura de lipire, fluxul **se evaporă și se descompune** în câteva secunde: de acolo vine fumul ([Sesiunea 6](/ro/sessions/embedded-hil/session-6)). După ce s-a consumat, suprafața se reoxidează și aliajul nu mai umezește. Două consecințe practice:

- **Fluxul din miezul firului ajunge acolo unde topești firul.** Dacă topești firul pe vârf și apoi cari picătura spre îmbinare, fluxul a ars pe drum. Topește firul **pe îmbinare** (pad + pin încălzite).
- **Pentru reparații și dezlipire, adaugi flux gel.** O lipitură refăcută fără flux nou e aproape mereu mai urâtă decât prima.

::: danger ⚠️ Siguranța (completare la Sesiunea 6)

Fumul de flux e iritant: aerisire, nu te apleca deasupra lui. Fluxul topit poate stropi: ochelari. Alcoolul izopropilic folosit la curățare e **inflamabil**: departe de vârful fierbinte. Și, ca în [Sesiunea 6](/ro/sessions/embedded-hil/session-6), mâinile spălate după fiecare sesiune cu fludor cu plumb.

:::

---

**📘 Partea D — Ce se întâmplă la interfață**

## Capitolul 8: Difuzia și compușii intermetalici {#capitolul-8}

Cât timp aliajul topit stă pe cupru, atomii de cupru trec în aliaj, iar cei de staniu în cupru: **difuzia**, mișcarea atomilor dintr-o zonă unde sunt mulți spre una unde sunt puțini (ca cerneala care se întinde în apă). La graniță se formează **compuși intermetalici**: substanțe cu proporții fixe de atomi și o rețea proprie. Între staniu și cupru apar doi:

| Compus | Unde | Rol |
|---|---|---|
| **Cu₆Sn₅** | stratul principal, spre aliaj | e chiar „legătura”: fără el nu există lipitură |
| **Cu₃Sn** | strat subțire lângă cupru, la timp sau temperatură mare | mai fragil; crește cu îmbătrânirea |

**Plumbul nu formează intermetalici cu cuprul**: legătura e făcută de staniu.

### 8.1 Cât de repede crește stratul: √t și Arrhenius

Difuzia are o proprietate care apare peste tot unde ceva se împrăștie la întâmplare: distanța parcursă crește cu **rădăcina pătrată a timpului** ([Sesiunea 5](/ro/sessions/embedded-hil/session-5)), nu proporțional cu timpul.

```text
x ≈ √(D · t)        D = D₀ · e^(−E_a / (k_B · T))
```

| Simbol | Ce e |
|---|---|
| x | grosimea stratului intermetalic |
| t | timpul cât aliajul stă topit pe cupru |
| D | coeficientul de difuzie: cât de repede se amestecă atomii |
| E_a | energia de activare (în eV, [Sesiunea 10](/ro/sessions/embedded-hil/session-10)): „pragul” pe care un atom trebuie să-l sară ca să se mute |
| k_B, T | constanta lui Boltzmann și temperatura absolută în kelvin ([Sesiunea 11](/ro/sessions/embedded-hil/session-11)) |

A doua formulă e **ecuația lui Arrhenius**: o exponențială ([Sesiunea 11](/ro/sessions/embedded-hil/session-11)) care spune că viteza proceselor activate termic crește **foarte repede** cu temperatura. Exact același tip de dependență ca la curentul diodei ([Sesiunea 11](/ro/sessions/embedded-hil/session-11)).

![Fig. 7 — Model ilustrativ: grosimea stratului intermetalic în timp, la mai multe temperaturi, și factorul Arrhenius față de 300 °C](/images/sessions/embedded-hil/m2/fig85_intermetalic.png)
<span class="image-caption">**Fig. 7** — Model ilustrativ: grosimea stratului intermetalic în timp, la mai multe temperaturi, și factorul Arrhenius față de 300 °C</span>

**Ce arată modelul (ilustrativ):** dublarea timpului mărește grosimea doar de √2 ≈ 1,4 ori; o creștere de 50 °C o accelerează de câteva ori. Un strat de ordinul a **1–4 µm** e normal după o lipire obișnuită (ordin de mărime). Un strat prea gros, din vârf prea fierbinte ținut prea mult, e **fragil**: intermetalicii sunt duri și casanți, iar lipitura poate crăpa la vibrații sau la cicluri de temperatură.

::: tip 💡 Analogia QualiAdept: coaja pâinii

Puțină coajă e exact ce vrei: ține pâinea întreagă. Prea mult timp în cuptor sau un cuptor prea fierbinte și coaja devine o crustă tare care se sfărâmă. Stratul intermetalic e coaja lipiturii: obligatoriu, dar în doza potrivită.

:::

## Capitolul 9: Rezistența electrică a unei lipituri {#capitolul-9}

Aliajul Sn60/Pb40 are o rezistivitate de ordinul **1,5 × 10⁻⁷ Ω·m**, de aproximativ 9 ori a cuprului ([Sesiunea 2](/ro/sessions/embedded-hil/session-2)). O lipitură tipică (1 mm lungime, 1 mm² secțiune) are, din R = ρ · L / A:

```text
R = 1,5 × 10⁻⁷ × 10⁻³ / 10⁻⁶ ≈ 1,5 × 10⁻⁴ Ω = 0,15 mΩ
```

Mult sub ce poate măsura UT139C (rezoluția de 0,1 Ω, iar sondele singure au 0,1–0,2 Ω, [Sesiunea 10](/ro/sessions/embedded-hil/session-10)). Concluzia contează pentru [Sesiunea 18](/ro/sessions/embedded-hil/session-18): **o lipitură bună și una proastă pot arăta identic la multimetru.**

---

**📘 Partea E — Ce iese prost și de ce**

## Capitolul 10: Defectele, explicate prin fizică {#capitolul-10}

![Fig. 8 — Secțiuni schematice: o lipitură bună și trei defecte tipice](/images/sessions/embedded-hil/m2/fig86_forme_lipitura.png)
<span class="image-caption">**Fig. 8** — Secțiuni schematice: o lipitură bună și trei defecte tipice</span>

| Defect | Cum arată | Cauza fizică | Remediu |
|---|---|---|---|
| **lipitura rece** | bilă, mată sau granulată, unghi mare | pad sau pin sub temperatura de topire: aliajul s-a solidificat înainte să umezească | reîncălzești pad + pin, cu flux nou |
| **de-umezire / ne-umezire** | aliajul se retrage de pe pad, lasă zone goale | oxid sau murdărie; fluxul s-a consumat | flux, curățare; vârf curat |
| **lipitura perturbată** | granulată, fisuri | mișcare în intervalul păstos (183–190 °C) | reîncălzești și nu miști până la solidificare |
| **prea puțin aliaj** | gaura sau padul neacoperite | cantitate mică sau capilaritate oprită (rece) | adaugi aliaj, cu flux |
| **prea mult aliaj** | bombată; nu vezi unghiul de contact | fir alimentat prea mult timp | tresă ([Sesiunea 16](/ro/sessions/embedded-hil/session-16)), apoi refaci |
| **supraîncălzirea** | pad decolorat sau ridicat, flux carbonizat | temperatură prea mare sau timp prea lung: intermetalic gros, adezivul pad-ului cedează | temperatură și timp mai mici ([Sesiunea 15](/ro/sessions/embedded-hil/session-15)) |

::: info 🧠 Lipitura rece e un defect latent

O lipitură rece poate avea contact electric la început: un pin atins de aliaj, chiar neumezit, conduce. Trece testul de continuitate ([Sesiunea 10](/ro/sessions/embedded-hil/session-10)) și placa merge. După câteva cicluri de încălzire, vibrații sau luni de oxidare la interfață, contactul devine intermitent. E exact tipul de defect „walking wounded” din [Sesiunea 6](/ro/sessions/embedded-hil/session-6) și de flaky test din [Sesiunea 12](/ro/sessions/embedded-hil/session-12), de data asta mecanic.

:::

## Capitolul 11: Pe banc și unghiul QA {#capitolul-11}

> **🔧 Pe banc: experimente (fără plăcile ESP32)**
>
> Folosește terminalele unor rezistori din set și un fir DuPont tăiat. Covorul siliconic sub tot, aerisire, ochelari.
>
> | Experiment | Ce faci | Predicția / ce afli |
> |---|---|---|
> | 1. Diagrama de fază, cu ochii tăi | Letconul la 175 °C: atingi firul de fludor. Apoi 185 °C, apoi 200 °C (pauză între trepte, ca vârful să se stabilizeze). | la 175 °C nu se topește; în jur de 185 °C devine păstos; la 200 °C curge. Dacă pragul real iese altul, ai aflat cât e diferența dintre afișaj și vârf ([Sesiunea 13](/ro/sessions/embedded-hil/session-13)) |
> | 2. Cu și fără flux | Pe terminalul unui rezistor (răzuit ușor cu clește): întâi fludor fără flux suplimentar, cu vârful murdar; apoi cu flux gel și vârf curat. | fără flux: bilă, unghi mare; cu flux: peliculă subțire, unghi mic |
> | 3. Capilaritatea | Cositorești capătul dezizolat al unui fir DuPont (răsucește firele, flux gel, apoi fludor). | aliajul urcă de-a lungul firelor, dincolo de zona atinsă |
> | 4. Lipitura perturbată | Lipești două terminale de rezistor răsucite; o dată ții nemișcat până se solidifică, o dată le miști ușor imediat după ce ridici letconul. | nemișcată: lucioasă, netedă; mișcată: mată, granulată |
> | 5. Continuitatea nu e un oracol suficient | Două terminale doar răsucite (fără lipire), apoi aceleași lipite corect: funcția de continuitate a UT139C pe ambele. | ambele bipăie (≤ 10 Ω): testul electric nu le poate deosebi |

#### 🕵️ Ochiul de Tester

- **Un singur oracol nu ajunge când defectul e latent.** Experimentul 5 arată că testul de continuitate „trece” și pentru o îmbinare doar răsucită. Calitatea unei lipituri se judecă din **mai multe oracole independente**: aspectul (unghiul de contact, luciul, conturul), testul electric și o încercare mecanică ([Sesiunea 18](/ro/sessions/embedded-hil/session-18)). E același principiu ca validarea unui feature prin UI, API și bază de date.
- **Testele de stres scot la iveală ce testele funcționale ascund.** Lipiturile reci și intermetalicii prea groși cedează la cicluri termice și vibrații. În industrie se fac teste de ciclare termică; pe bancul tău, echivalentul e să **miști** ușor firele unei plăci alimentate în timp ce urmărești un semnal (Modulul 7). Un contact care pică doar la mișcare e un defect mecanic, nu unul de firmware.
- **Condițiile procesului sunt parte din rezultat.** Aliajul, fluxul, temperatura vârfului și timpul de contact determină calitatea lipiturii, la fel cum configurația și datele determină rezultatul unui test. Un jurnal de lipire (ce aliaj, ce flux, ce temperatură, ce vârf) face un defect reproductibil și explicabil.
- **Materialele vin cu specificații: citește-le ca pe un contract.** Codul ROM0 îți spune că fluxul gel nu e coroziv și poate rămâne; fișa SW26 îți spune că fluxul din fir e activat cu halogenuri. Aceleași informații decid dacă faci sau nu curățarea, la fel cum un contract de API decide ce validezi.

## Capitolul 12: Recapitulare și verificare 🎯 {#capitolul-12}

### 12.1 Recapitulare

| Concept | Ideea în 1 rând | Formula / Valoare | Unde |
|---|---|---|---|
| Legătura metalică | ioni într-o mare de electroni | explică conducția și aliajele | [Capitolul 1](#capitolul-1) |
| Căldura latentă | energia schimbării de fază, la temperatură constantă | palier pe curba de răcire | [Capitolul 2](#capitolul-2) |
| Diagrama de fază | starea în funcție de compoziție și temperatură | liquidus, solidus, interval păstos | [Capitolul 3](#capitolul-3) |
| Eutecticul | se topește dintr-odată | Sn63/Pb37 la 183 °C | [Capitolul 3](#capitolul-3) |
| Sn60/Pb40 (Cynel) | interval păstos mic | 183 / 190 °C; flux SW26 2,5 % | [Capitolul 3](#capitolul-3) |
| Tensiunea superficială | energia pe aria suprafeței | γ ≈ 0,4–0,5 N/m (aliaj topit) | [Capitolul 4](#capitolul-4) |
| Unghiul de contact | cât de bine umezește | Young: γ_SV = γ_SL + γ_LV·cos θ; bun sub ~30° | [Capitolul 5](#capitolul-5) |
| Capilaritatea | aliajul urcă în găuri și fire | h = 2γ·cos θ / (ρ·g·r) | [Capitolul 6](#capitolul-6) |
| Oxidul | energie de suprafață mică, izolator | nu se umezește | [Capitolul 7](#capitolul-7) |
| Fluxul | curăță, protejează, ajută umezirea | TermoPasty: RMA, ROM0, no-clean | [Capitolul 7](#capitolul-7) |
| Difuzia | crește cu √t | x ≈ √(D·t) | [Capitolul 8](#capitolul-8) |
| Arrhenius | viteza crește exponențial cu T | D = D₀·e^(−E_a/(k_B·T)) | [Capitolul 8](#capitolul-8) |
| Intermetalicii | legătura propriu-zisă | Cu₆Sn₅ (+ Cu₃Sn); 1–4 µm normal; gros = fragil | [Capitolul 8](#capitolul-8) |
| Rezistența lipiturii | neglijabilă | ~0,15 mΩ: continuitatea nu deosebește bun de prost | [Capitolul 9](#capitolul-9) |

### 12.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. De ce un aliaj de staniu și plumb se topește mai jos decât oricare dintre cele două metale pure? [→ răspuns](#raspuns-1)

2\. Ce înseamnă, pentru fludorul tău, „183 / 190 °C”? [→ răspuns](#raspuns-2)

3\. De ce nu ai voie să miști pinul imediat după ce ridici letconul? [→ răspuns](#raspuns-3)

4\. Ce e căldura latentă și unde o vezi pe banc? [→ răspuns](#raspuns-4)

5\. Pe un pad, aliajul formează o bilă cu θ ≈ 110°. Ce îți spune ecuația lui Young și ce faci? [→ răspuns](#raspuns-5)

6\. Calculează înălțimea capilară pentru un spațiu de 0,5 mm și θ = 30° (γ = 0,47 N/m, ρ = 8 500 kg/m³). [→ răspuns](#raspuns-6)

7\. Gaura metalizată nu se umple, deși ai pus destul fludor. Care e cauza probabilă? [→ răspuns](#raspuns-7)

8\. De ce topești firul pe îmbinare și nu pe vârf? [→ răspuns](#raspuns-8)

9\. Decodifică J-STD-004 ROM0. [→ răspuns](#raspuns-9)

10\. Dacă timpul de contact se dublează, de câte ori crește grosimea stratului intermetalic, după x ≈ √(D·t)? [→ răspuns](#raspuns-10)

11\. De ce un vârf prea fierbinte poate da o lipitură mai slabă, deși umezește bine? [→ răspuns](#raspuns-11)

12\. De ce testul de continuitate nu poate deosebi o lipitură bună de una rece? [→ răspuns](#raspuns-12)

### 12.3 Ce urmează

În [Sesiunea 15: Vârfuri, temperatură și masă termică](/ro/sessions/embedded-hil/session-15) folosești direct ce ai învățat aici.

## Capitolul Bonus: Firele de staniu care cresc singure 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Plumbul din aliajul tău (Sn60/Pb40) nu e acolo doar pentru temperatura de topire. Staniul pur are un obicei ciudat: în timp, pe suprafața lui pot crește spontan fire metalice subțiri, conductoare, numite **whiskers**, care pot atinge un conductor vecin. Plumbul din aliaj reduce mult acest risc, iar trecerea industriei la aliaje fără plumb a readus problema în discuție. Ambele incidente de mai jos au fost documentate de NASA.
:::

### B.1 Satelitul Galaxy IV (19 mai 1998)

Galaxy IV era un satelit comercial de comunicații al companiei PanAmSat. Pe 19 mai 1998 a cedat și procesorul de control de rezervă, după ce cel principal se defectase anterior din altă cauză. Satelitul și-a pierdut misiunea principală, iar întreruperea serviciilor de pager transmise prin el a durat zile.

Programul NASA pentru componente electronice (NEPP) listează Galaxy IV printre sateliții ale căror procesoare de control au cedat din cauza unor **scurtcircuite provocate de whiskers de staniu** crescute pe relee placate cu **staniu pur**. O prezentare NASA Goddard notează că suprafețele ar fi trebuit să fie din **aliaj staniu–plumb**: s-a confirmat ulterior că erau din staniu pur, **deși certificatele de conformitate spuneau altceva**.

**Legătura cu sesiunea:** compoziția aliajului (Capitolele 1–3) schimbă comportamentul pe termen lung al îmbinării, nu doar temperatura de topire.

**Lecția pentru tester:** Un certificat de conformitate e o afirmație, nu o măsurătoare. Pentru materialele critice, verifică pe un eșantion ce ai primit de fapt; o etichetă greșită trece de orice test funcțional făcut în prima zi.

*Surse:* [NASA NEPP, „Tin Whisker Failures” (lista eșecurilor raportate public)](https://nepp.nasa.gov/whisker/failures/); [L. Panashchenko, J. Brusse, H. Leidecker, NASA GSFC, prezentare la IPC Tin Whisker Conference (2010)](https://nepp.nasa.gov/whisker/reference/tech_papers/2010-Panashchenko-IPC-Tin-Whisker.pdf)

### B.2 Pedala de accelerație examinată de NASA (raportul NESC pentru NHTSA, 2011)

În 2010–2011, centrul NASA pentru siguranță tehnică (NESC) a investigat, la cererea autorității americane de siguranță rutieră (NHTSA), sistemul electronic de accelerație al unor vehicule Toyota, în urma reclamațiilor de accelerare neintenționată.

Raportul arată că, la analiza distructivă a unui ansamblu de pedală returnat, s-au găsit **whiskers de staniu**, dintre care unul formase un **scurtcircuit rezistiv parțial** între cele două ieșiri de semnal ale pedalei. Un al doilea whisker, de lungime similară, nu provocase încă un scurtcircuit.

Concluzia generală a raportului a fost prudentă: echipa NESC **nu a găsit** că electronica sistemului de accelerație ar fi o cauză probabilă a deschiderilor mari ale clapetei descrise în reclamații, dar a notat că lipsa unei dovezi nu înseamnă că fenomenul nu poate apărea.

**Legătura cu sesiunea:** un defect de material (whisker) apare la nivelul îmbinării și al finisajului, exact zona la care ne uităm în Capitolele 8–10.

**Lecția pentru tester:** Un defect intermitent, care formează un scurtcircuit „parțial”, poate să nu se vadă în niciun test funcțional, dar să apară la analiza fizică. Când un defect raportat nu se reproduce, analiza piesei returnate e parte din test, nu un lux.

*Surse:* [NASA Engineering and Safety Center, „Technical Support to the NHTSA on the Reported Toyota Motor Corporation Unintended Acceleration Investigation” — Executive Summary (2011)](https://www.nhtsa.gov/staticfiles/nvs/pdf/nasa_report_execsum.pdf)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*De ce un aliaj de staniu și plumb se topește mai jos decât oricare dintre cele două metale pure?*

Atomii de mărimi diferite „încurcă” rețeaua fiecăruia, iar amestecul are o temperatură de topire mai mică. Minimul e la eutectic: Sn63/Pb37, 183 °C, față de 232 °C (Sn) și 327,5 °C (Pb). Analogia sării pe gheață.

### A.2 Întrebarea 2 {#raspuns-2}

*Ce înseamnă, pentru fludorul tău, „183 / 190 °C”?*

Solidus 183 °C (sub el e complet solid) și liquidus 190 °C (peste el e complet lichid). Între ele e intervalul păstos.

### A.3 Întrebarea 3 {#raspuns-3}

*De ce nu ai voie să miști pinul imediat după ce ridici letconul?*

Aliajul trece prin intervalul păstos (183–190 °C), cu cristale și lichid amestecate. O mișcare rupe cristalele și dă o lipitură perturbată: granulată, mată, slabă mecanic.

### A.4 Întrebarea 4 {#raspuns-4}

*Ce e căldura latentă și unde o vezi pe banc?*

Energia de topire sau solidificare, care nu schimbă temperatura. O vezi ca palier pe curba de răcire: aliajul „stă” câteva secunde la temperatura de solidificare.

### A.5 Întrebarea 5 {#raspuns-5}

*Pe un pad, aliajul formează o bilă cu θ ≈ 110°. Ce îți spune ecuația lui Young și ce faci?*

Suprafața are o energie mică (oxid sau murdărie), deci cos θ < 0 și aliajul nu umezește. Pui flux, cureți vârful și încălzești bine pad-ul.

### A.6 Întrebarea 6 {#raspuns-6}

*Calculează înălțimea capilară pentru un spațiu de 0,5 mm și θ = 30° (γ = 0,47 N/m, ρ = 8 500 kg/m³).*

h = 2 × 0,47 × 0,866 / (8 500 × 9,81 × 0,0005) ≈ 0,814 / 41,7 ≈ **0,0195 m ≈ 20 mm**, mult peste 1,6 mm.

### A.7 Întrebarea 7 {#raspuns-7}

*Gaura metalizată nu se umple, deși ai pus destul fludor. Care e cauza probabilă?*

Nu cantitatea: pereții sau pinul nu sunt destul de calzi sau sunt oxidați, deci aliajul nu umezește și capilaritatea nu funcționează. Încălzești mai bine pad-ul și pinul și adaugi flux.

### A.8 Întrebarea 8 {#raspuns-8}

*De ce topești firul pe îmbinare și nu pe vârf?*

Fluxul din miezul firului se consumă în câteva secunde la temperatura vârfului. Topit pe îmbinare, fluxul curăță exact suprafețele care trebuie umezite; în plus, aliajul ajunge doar pe suprafețe calde.

### A.9 Întrebarea 9 {#raspuns-9}

*Decodifică J-STD-004 ROM0.*

RO = colofoniu (rosin), M = activitate moderată, 0 = fără halogenuri.

### A.10 Întrebarea 10 {#raspuns-10}

*Dacă timpul de contact se dublează, de câte ori crește grosimea stratului intermetalic, după x ≈ √(D·t)?*

De **√2 ≈ 1,41 ori**.

### A.11 Întrebarea 11 {#raspuns-11}

*De ce un vârf prea fierbinte poate da o lipitură mai slabă, deși umezește bine?*

Viteza de difuzie crește exponențial cu temperatura (Arrhenius): stratul intermetalic devine gros și fragil. În plus, fluxul se consumă mai repede și pad-ul se poate decola.

### A.12 Întrebarea 12 {#raspuns-12}

*De ce testul de continuitate nu poate deosebi o lipitură bună de una rece?*

Rezistența unei lipituri e de ordinul a 0,15 mΩ, mult sub rezoluția aparatului și sub rezistența sondelor. Chiar un contact neumezit poate conduce. Ai nevoie de oracole suplimentare: aspectul și încercarea mecanică.

---

- ⬅️ [Sesiunea 13: Letconul smart FNIRSI HS-02A](/ro/sessions/embedded-hil/session-13)
- ➡️ **Sesiunea următoare:** [Sesiunea 15: Vârfuri, temperatură și masă termică](/ro/sessions/embedded-hil/session-15)
