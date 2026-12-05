---
title: "Cum treci examenul ISTQB CTFL v4.0 din prima: plan de studiu pe 30 de zile"
description: "Un plan concret, zi cu zi, pentru examenul ISTQB Foundation Level (CTFL v4.0): unde sunt cele 40 de puncte, cum lucrezi problemele K3, cum folosești simulările și ce scor trebuie să ai înainte de a te prezenta."
ogImage: "/images/articles/istqb-30-days-og-ro.jpg"
---

# 🎓 Cum treci examenul ISTQB CTFL v4.0 din prima: plan de studiu pe 30 de zile

*(Fără „dumps”, fără tocit întrebări pe de rost. Doar un plan care tratează examenul ca pe un proiect de testare.)*

*Publicat de comunitatea QualiAdept • 4 Decembrie 2026 • ⏱️ 10 min lectură*

![Plan de studiu pe 30 de zile pentru examenul ISTQB CTFL v4.0](/images/articles/istqb-30-days-hero.jpg)
<span class="image-caption">Fig. 1 — Treizeci de zile, patru sprinturi și un singur criteriu de ieșire: un scor constant de cel puțin 32 din 40 la simulări</span>

---

*„Cât trebuie să învăț pentru ISTQB?”*

Primesc întrebarea asta aproape săptămânal. Răspunsul sincer e că *ore* nu contează prea mult. Contează **pe ce** le petreci. Am văzut oameni care au citit programa de trei ori și au picat. Am văzut și oameni care au studiat o lună, cu o oră pe zi, și au luat 35 din 40.

Diferența dintre ei aproape niciodată nu e inteligența. Cei care trec din prima fac, de obicei, trei lucruri:

1. Știu **unde sunt punctele** și își împart timpul după ele.
2. Exersează **problemele de aplicare (K3)** cu creionul în mână, nu doar le citesc.
3. Își măsoară progresul cu **simulări cronometrate** și își tratează greșelile ca pe niște bug-uri, cu o cauză-rădăcină.

Articolul ăsta transformă cele trei idei într-un plan de 30 de zile pe care îl poți începe de mâine. Tot ce ai nevoie pentru pregătire pe **platforma QualiAdept LMS** — inclusiv cursul [Masterclass QA Manual](/ro/sessions/masterclass-qa-manual/syllabus) și [simulatorul ISTQB](/ro/sessions/masterclass-qa-manual/istqb-simulator) — este **100% gratuit**.

---

## 📋 1. Ce trebuie să știi despre examen, într-un minut

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 14px; margin: 24px 0;">
  <div style="background: rgba(56, 189, 248, 0.1); border: 1px solid rgba(56, 189, 248, 0.35); border-radius: 14px; padding: 16px;">
    <div style="font-size: 1.9rem; font-weight: 800; color: #38bdf8; line-height: 1.1;">40</div>
    <div style="font-weight: 700; margin-top: 6px;">întrebări grilă</div>
    <div style="font-size: 0.85rem; opacity: 0.8; margin-top: 4px;">1 punct fiecare, fără depunctare pentru răspuns greșit.</div>
  </div>
  <div style="background: rgba(52, 211, 153, 0.1); border: 1px solid rgba(52, 211, 153, 0.35); border-radius: 14px; padding: 16px;">
    <div style="font-size: 1.9rem; font-weight: 800; color: #34d399; line-height: 1.1;">26</div>
    <div style="font-weight: 700; margin-top: 6px;">puncte ca să treci</div>
    <div style="font-size: 0.85rem; opacity: 0.8; margin-top: 4px;">Adică 65%. Poți greși cel mult 14 întrebări.</div>
  </div>
  <div style="background: rgba(168, 85, 247, 0.1); border: 1px solid rgba(168, 85, 247, 0.35); border-radius: 14px; padding: 16px;">
    <div style="font-size: 1.9rem; font-weight: 800; color: #c084fc; line-height: 1.1;">60′</div>
    <div style="font-weight: 700; margin-top: 6px;">durata standard</div>
    <div style="font-size: 0.85rem; opacity: 0.8; margin-top: 4px;">75 de minute dacă dai examenul în altă limbă decât cea maternă (+25%).</div>
  </div>
  <div style="background: rgba(251, 191, 36, 0.1); border: 1px solid rgba(251, 191, 36, 0.35); border-radius: 14px; padding: 16px;">
    <div style="font-size: 1.9rem; font-weight: 800; color: #fbbf24; line-height: 1.1;">0</div>
    <div style="font-weight: 700; margin-top: 6px;">condiții de înscriere</div>
    <div style="font-size: 0.85rem; opacity: 0.8; margin-top: 4px;">Nu e obligatoriu un curs acreditat. Certificatul nu expiră.</div>
  </div>
</div>

Documentul după care se dă examenul este **programa CTFL v4.0**. Versiunea curentă în engleză este **v4.0.1** (septembrie 2024). E o versiune de erată: corectează și clarifică, dar nu schimbă capitolele și nici distribuția întrebărilor.

::: warning ⚠️ Atenție la materialele vechi
Multe culegeri și cursuri de pe internet sunt încă pe programa **v3.1**. Între versiuni s-au schimbat termeni care apar la examen. De exemplu, *decision coverage* a devenit **branch coverage**, iar „paradoxul pesticidelor” a devenit **„testele se uzează”** (*tests wear out*). Dacă un material nu menționează explicit v4.0, nu-l folosi ca sursă principală.
:::

---

## 🎯 2. Unde sunt cele 40 de puncte

Examenul nu acoperă programa în mod egal. ISTQB publică exact câte întrebări vin din fiecare capitol și la ce nivel cognitiv. Puțini candidați se uită la acest tabel înainte să-și facă planul.

![Distribuția celor 40 de întrebări pe capitole și pe niveluri K](/images/articles/istqb-exam-points-map-ro.svg)
<span class="image-caption">Fig. 2 — Capitolele 4, 5 și 1 adună 28 de întrebări. Doar capitolul 4 valorează cât capitolele 2 și 3 împreună, plus încă o întrebare.</span>

Trei concluzii practice:

- **Capitolul 4 (Analiza și designul testelor) e capitolul care decide examenul.** Are 11 întrebări și cele mai multe probleme de aplicare. De aceea primește o săptămână întreagă în plan.
- **24 din 40 de întrebări sunt K2**, adică „explică”, „compară”, „dă un exemplu”. Nu ajunge să recunoști o definiție. Trebuie să poți spune **de ce** o variantă e corectă și cealaltă nu.
- **Capitolul 6 are doar 2 întrebări**, dar nu-l sări. La 25 de puncte, două puncte „ușoare” fac diferența dintre picat și promovat.

Cele 8 întrebări **K3** vin din tehnicile de test design (partiționare în clase de echivalență, analiza valorilor limită, tabele de decizie, tranziții de stare), din ATDD și din partea de management (estimare, prioritizare, raportul de defect). Sunt cele mai lungi întrebări, dar și cele mai previzibile: dacă stăpânești tehnica, ai punctul.

---

## 🗓️ 3. Planul de 30 de zile

Planul presupune **60–90 de minute pe zi** în timpul săptămânii și o sesiune mai lungă în weekend, pentru simulări. E gândit pentru cineva care a mai lucrat puțin în testare sau a terminat un curs de bază. Dacă pornești complet de la zero, întinde-l pe 6–8 săptămâni, dar păstrează ordinea etapelor.

![Planul de 30 de zile în patru sprinturi](/images/articles/istqb-30-day-roadmap-ro.svg)
<span class="image-caption">Fig. 3 — Patru sprinturi de câte o săptămână, fiecare cu un livrabil clar, plus două zile pentru recapitulare și examen</span>

### ⏱️ Ritmul zilnic: 10 – 40 – 10

Fiecare zi de studiu are aceeași structură. Așa nu mai pierzi timp decizând „ce fac azi”:

| Minute | Ce faci | Unde |
|---|---|---|
| **10** | Încălzire: 10 întrebări în 5 minute, din toate capitolele | [Simulator](/ro/sessions/masterclass-qa-manual/istqb-simulator), modul **Viteză & Reflex** |
| **40–60** | Studiu pe programa oficială + fișa ta de o pagină pentru secțiunea zilei | Programa v4.0.1 + glosarul ISTQB |
| **10** | Întrebări pe secțiunea zilei, apoi completezi caietul de greșeli (secțiunea 5) | Modul **Drill personalizat**, filtrat pe capitol |

### Săptămâna 1 (zilele 1–7): Fundamentele · capitolele 1–3 · 18 întrebări

| Ziua | Focus | Ce faci concret |
|---|---|---|
| **1** | 🧪 Diagnostic | Dai o simulare completă, „la rece”, în modul **Reguli oficiale**. Notezi scorul pe capitole. Descarci programa și glosarul. **Îți alegi data examenului**, pentru că un termen real te disciplinează. |
| 2 | Cap. 1.1–1.3 | Ce e testarea și de ce e necesară. Eroare → defect → eșec → cauză-rădăcină. Cele 7 principii, fiecare cu un exemplu din proiectul tău. |
| 3 | Cap. 1.4–1.5 | Activitățile și artefactele testării, trasabilitatea, rolurile, abordarea „whole team”, independența testării. |
| 4 | Cap. 2.1 | Testarea în modele secvențiale, iterative și Agile. TDD, ATDD, BDD, DevOps, shift-left, retrospective. |
| 5 | Cap. 2.2–2.3 | Nivelurile de test, tipurile de test, confirmare vs. regresie, testarea de mentenanță. |
| 6 | Cap. 3 | Testarea statică: beneficii, procesul de review, rolurile și cele patru tipuri de review. |
| 7 | 🔁 Consolidare | 30 de întrebări în modul **Tutor instant** pe capitolele 1–3. Recitești doar secțiunile unde ai greșit. |

**Livrabil:** câte o fișă de o pagină pentru fiecare capitol și lista de perechi de termeni care te încurcă.

### Săptămâna 2 (zilele 8–14): Designul testelor · capitolul 4 · 11 întrebări

Aceasta e săptămâna cu cel mai mult exercițiu practic. **Nu citi tehnicile, rezolvă-le.** Ține-te de minimum 10 exerciții pe tehnică, pe hârtie.

| Ziua | Focus | Ce faci concret |
|---|---|---|
| 8 | Partiționarea în clase de echivalență (EP) | Identifici partițiile valide **și invalide** și calculezi acoperirea. |
| 9 | Analiza valorilor limită (BVA) | Lucrezi atât varianta cu 2 valori, cât și cea cu 3 valori. Desenezi axa la fiecare problemă. |
| 10 | Tabele de decizie | Construiești tabelul complet, apoi îl reduci. Numeri regulile. |
| 11 | Tranziții de stare | Desenezi diagrama, numeri stările și tranzițiile valide și cauți tranzițiile invalide. |
| 12 | White-box + bazate pe experiență | Acoperirea instrucțiunilor și a ramurilor, error guessing, testarea exploratorie și cea bazată pe checklist. |
| 13 | Abordări colaborative | User stories, criterii de acceptare, ATDD. Derivezi teste din criteriile de acceptare. |
| 14 | 🧮 Drill K3 | Modul **Drill personalizat → Doar calcule K3**. Repeți până ai cel puțin 8 răspunsuri corecte din 10. |

**Livrabil:** un caiet cu exerciții rezolvate, câte unul pentru fiecare tehnică.

### Săptămâna 3 (zilele 15–21): Management și instrumente · capitolele 5–6 · 11 întrebări

| Ziua | Focus | Ce faci concret |
|---|---|---|
| 15 | Planificarea testării | Planul de testare, criteriile de intrare și de ieșire, cele patru tehnici de estimare (inclusiv estimarea în trei puncte). |
| 16 | Prioritizare și modele | Prioritizarea cazurilor de test, piramida testelor, cadranele testării. |
| 17 | Managementul riscului | Riscuri de produs vs. riscuri de proiect, nivelul de risc, analiza și controlul riscului. |
| 18 | Monitorizare și defecte | Metrici, rapoarte de progres și de finalizare, managementul configurației, **raportul de defect** (un K3 clasic). |
| 19 | Cap. 6 | Categorii de instrumente, beneficiile și riscurile automatizării. Scurt, dar nu-l sări. |
| 20 | 📝 Simularea #2 | Simulare completă, cronometrată, în modul **Reguli oficiale**. Fără pauze și fără notițe. |
| 21 | 🔍 Analiză + odihnă | Clasifici fiecare greșeală (secțiunea 5) și îți alegi cele două capitole cele mai slabe. Apoi pauză. |

**Livrabil:** scorul la simularea #2 și harta capitolelor slabe.

### Săptămâna 4 (zilele 22–28): Recapitulare țintită

Acum studiezi **după greșeli, nu după preferințe**. E tentant să repeți ce știi deja, pentru că e plăcut. Doar că nu-ți aduce puncte.

| Ziua | Focus | Ce faci concret |
|---|---|---|
| 22–23 | Capitolul cel mai slab | Recitești secțiunile din programă, faci un drill de 30 de întrebări pe capitol și reiei exercițiile din curs. |
| 24 | 📄 Set oficial de probă #1 | Un set publicat pe istqb.org, cronometrat. Compari cu scorurile din simulator. |
| 25 | Al doilea capitol slab | Același tratament ca în zilele 22–23. |
| 26 | 📝 Simularea #3 | Modul **Reguli oficiale**, cronometrat. |
| 27 | Terminologie | Glosarul, perechile de termeni-gemeni și schimbările din v4.0. Explici fiecare termen cu voce tare. |
| 28 | 📝 Simularea #4 | **Criteriul de ieșire:** cel puțin 32/40 la ultimele două simulări. Dacă nu l-ai atins, amână examenul cu o săptămână. Nu e un eșec, e un go/no-go decis pe date. |

### Zilele 29–30: Fără teorie nouă

- **Ziua 29:** recitești doar fișele și caietul de greșeli, plus un blitz de 10 întrebări. Verifici logistica: actul de identitate, testul tehnic al platformei (dacă dai examenul online), ora și fusul orar. Te culci devreme.
- **Ziua 30:** examenul. Aplici strategia în trei treceri (secțiunea 6).

---

## 🧮 4. Problemele K3: unde se câștigă examenul

Întrebările K3 par intimidante pentru că au calcule. În realitate sunt cele mai „sigure” puncte, pentru că au un singur răspuns corect, care se poate verifica. Iată trei tipare care apar foarte des.

### Exemplul 1: Analiza valorilor limită (2 și 3 valori)

> Un câmp „Vârstă” acceptă numere întregi între **18 și 65** (inclusiv). Ce valori testezi?

**BVA cu 2 valori:** pentru fiecare limită testezi limita și vecinul ei din partiția alăturată → **17, 18, 65, 66** (4 valori).

**BVA cu 3 valori:** pentru fiecare limită testezi limita și **ambii** vecini → **17, 18, 19** și **64, 65, 66** (6 valori).

::: tip 💡 Capcana clasică
Enunțul spune „între 18 și 65”, dar e un interval închis sau deschis? Citește de două ori. La examen, aproape toate greșelile la BVA sunt de tip *off-by-one*, nu de înțelegere. Desenează axa de fiecare dată.
:::

### Exemplul 2: Partiționarea în clase de echivalență

> Un magazin online aplică reduceri după valoarea comenzii: **sub 100 lei** — fără reducere, **100–499,99 lei** — 5%, **de la 500 lei** — 10%. Valorile **≤ 0** sunt invalide. Care e numărul minim de cazuri de test pentru 100% acoperire EP?

Partițiile sunt: invalidă (≤ 0), 0,01–99,99, 100–499,99 și ≥ 500. Răspunsul corect e **4**.

Cei mai mulți candidați care greșesc aleg **3**, pentru că uită **partiția invalidă**. Dacă vrei mai mult exercițiu pe partiții și limite pe un caz real, încearcă articolul nostru despre [testarea CNP-ului](/ro/articles/cnp-din-perspectiva-qa).

### Exemplul 3: Estimarea în trei puncte

> Pentru testarea unui modul, echipa estimează: optimist **a = 4** zile, cel mai probabil **m = 6** zile, pesimist **b = 14** zile. Care e estimarea?

Formula din programă:

```text
E  = (a + 4m + b) / 6 = (4 + 24 + 14) / 6 = 7 zile
SD = (b − a) / 6      = (14 − 4) / 6      ≈ 1,67 zile
```

Deci estimarea este **7 ± 1,67 zile**.

Capcana: unii candidați fac media simplă (4 + 6 + 14) / 3 = 8. Valoarea „cel mai probabil” are ponderea **4**.

::: info 🧪 Pentru ziua 14
În [simulator](/ro/sessions/masterclass-qa-manual/istqb-simulator), modul **Drill personalizat → Doar calcule K3** generează probleme noi de BVA, EP, tabele de decizie, tranziții de stare și PERT la fiecare rulare. Nu poți memora răspunsurile, ești obligat să aplici tehnica.
:::

---

## 🐛 5. Caietul de greșeli: tratează-ți greșelile ca pe niște bug-uri

Ești tester. Când găsești un bug, nu scrii doar „nu merge”. Notezi pașii, rezultatul așteptat și cauza. Fă la fel cu greșelile tale de la simulări.

Pentru fiecare întrebare greșită (și pentru cele ghicite corect), notează:

| Câmp | Exemplu |
|---|---|
| Subiectul | Testare de confirmare vs. regresie |
| Ce am răspuns / ce era corect | Regresie / Confirmare |
| **Cauza-rădăcină** | Terminologie |
| Remedierea | Fișă cu perechea de termeni + câte un exemplu pentru fiecare |

Folosește cinci categorii de cauze (le găsești detaliate în [Sesiunea 15 a Masterclass-ului](/ro/sessions/masterclass-qa-manual/session-15)):

- **Neatenție.** Ai ratat un „NU”, un „CEL MAI” sau un „Selectați DOUĂ”. *Remediu:* subliniezi cuvintele-semnal și marchezi fiecare variantă cu A/F (adevărat/fals).
- **Terminologie.** Ai confundat termeni-gemeni (eroare/defect/eșec, verificare/validare). *Remediu:* fișe cu perechi de termeni.
- **Înțelegere.** Nu poți explica de ce. *Remediu:* recitești secțiunea și o explici cu voce tare, fără notițe.
- **Aplicare (K3).** Ai numărat greșit partițiile sau tranzițiile. *Remediu:* încă 10 exerciții pe tehnica respectivă.
- **Timp.** Ai ghicit ultimele întrebări. *Remediu:* simulări cronometrate și strategia în trei treceri.

**Tiparul greșelilor îți spune ce să repari.** Dacă majoritatea sunt de neatenție, nu-ți trebuie mai multă teorie, ci mai multă disciplină la citit.

![Punctele de control ale scorului pe parcursul celor 30 de zile](/images/articles/istqb-score-checkpoints-ro.svg)
<span class="image-caption">Fig. 4 — Un exemplu de traiectorie. Ținta nu e un singur scor mare, ci stabilitatea: ultimele două simulări trebuie să fie în zona de cel puțin 32 de puncte</span>

**De ce 32 și nu 26?** Pentru că emoțiile, oboseala și o întrebare formulată ciudat te costă de obicei câteva puncte în ziua examenului. Marja de 6 puncte e asigurarea ta.

---

## ⏳ 6. În ziua examenului: strategia în trei treceri

Ai, în medie, 90 de secunde pe întrebare. Dar întrebările nu durează la fel: un K1 îți ia 30 de secunde, un K3 poate dura 3–4 minute.

1. **Prima trecere (aproximativ 30 de minute):** răspunzi la tot ce știi sigur. Ce e lung sau nesigur, marchezi pentru mai târziu. Nu stai mai mult de 2 minute pe nicio întrebare.
2. **A doua trecere (aproximativ 20 de minute):** rezolvi întrebările marcate, inclusiv cele K3. Desenezi pe ciornă axe, tabele și diagrame de stări.
3. **A treia trecere (ultimele 10 minute):** verifici că n-ai lăsat nimic necompletat. **Nu există depunctare**, deci orice răspuns e mai bun decât niciunul.

Și o regulă de aur: **nu schimba un răspuns decât dacă ai un motiv concret**, de exemplu ai observat abia acum un „NU” în enunț.

---

## 🚫 7. Cinci greșeli care costă examenul

1. **Tocitul de întrebări („dumps”).** Pe lângă faptul că încalcă regulile ISTQB, nu funcționează: întrebările se schimbă, iar 24 sunt K2, unde contează să înțelegi, nu să recunoști. Folosește simulări cu explicații, nu liste de răspunsuri.
2. **Să înveți din materiale v3.1.** Vezi avertismentul din secțiunea 1.
3. **Să faci simulări doar fără cronometru.** Modul Tutor e excelent pentru învățat, dar ritmul se exersează doar cu ceasul pornit.
4. **Să răspunzi după practica din firma ta.** Examenul cere răspunsul **conform programei**. Dacă la voi testerii scriu testele unitare, programa tot spune că testarea componentelor o fac de obicei developerii.
5. **Să nu-ți programezi data.** „Mă înscriu când mă simt pregătit” devine foarte ușor „niciodată”. Alege data în ziua 1.

---

## ❓ Întrebări frecvente

**Îmi ajung 30 de zile?** Dacă ai lucrat deja puțin în testare sau ai terminat un curs de bază, da, cu 60–90 de minute pe zi. Dacă pornești de la zero, alocă 6–8 săptămâni și parcurge mai întâi [Masterclass-ul QA Manual](/ro/sessions/masterclass-qa-manual/syllabus) — este **complet gratuit** pe platforma QualiAdept LMS și acoperă toate cele 15 sesiuni plus proiectul final.

**Trebuie să urmez un curs acreditat ca să mă pot înscrie?** Nu. Examenul nu are condiții de înscriere.

**În ce limbă dau examenul?** Limbile disponibile diferă de la un furnizor la altul. Verifică la înscriere și, dacă nu dai examenul în limba maternă, cere timpul suplimentar de 25%.

**Cât costă?** Plătești doar taxa oficială de examen (care depinde de furnizorul acreditat și de țară — verifică prețul actual prin istqb.org). Pregătirea pe **platforma QualiAdept LMS** (cursul Masterclass QA Manual, Sesiunea 15 și simulatorul ISTQB) este **gratuită**.

**Ce fac dacă pic?** Te poți reînscrie. Cere raportul pe capitole, dacă furnizorul îl oferă, și reia planul de la săptămâna 4, concentrat pe capitolele slabe.

---

## 📌 Concluzii cheie

- Examenul are **40 de întrebări**: ai nevoie de **26** ca să treci, dar țintește **32** la simulări înainte să te prezinți.
- **Capitolele 4, 5 și 1** adună 70% din puncte. Împarte-ți timpul după ele.
- Problemele **K3** sunt cele mai previzibile puncte: se rezolvă cu creionul, nu prin recitire.
- Tratează-ți greșelile ca pe niște **bug-uri cu o cauză-rădăcină**. Tiparul îți spune ce să repari.
- Studiază doar din materiale **v4.0** și răspunde **conform programei**, nu după practica din firma ta.

---

## 🚀 Începe azi: ziua 1

Planul începe cu o singură acțiune: **o simulare completă, la rece**, ca să afli de unde pornești. Toate resursele de mai jos sunt **100% gratuite** pe platforma QualiAdept LMS (iar cu un cont gratuit îți salvezi automat progresul și istoricul simulărilor):

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin: 24px 0;">
  <a href="/ro/sessions/masterclass-qa-manual/istqb-simulator" style="display: block; text-decoration: none; background: rgba(56, 189, 248, 0.1); border: 1px solid rgba(56, 189, 248, 0.45); border-radius: 14px; padding: 18px;">
    <div style="font-weight: 800; font-size: 1.05rem; color: #38bdf8;">🧪 Simulatorul ISTQB CTFL v4.0 →</div>
    <div style="font-size: 0.88rem; opacity: 0.85; margin-top: 6px; color: var(--vp-c-text-1);">Gratuit, cu peste 3.880 de întrebări, ponderile oficiale pe capitole, probleme K3 generate dinamic și analiză pe capitole.</div>
  </a>
  <a href="/ro/sessions/masterclass-qa-manual/session-15" style="display: block; text-decoration: none; background: rgba(168, 85, 247, 0.1); border: 1px solid rgba(168, 85, 247, 0.45); border-radius: 14px; padding: 18px;">
    <div style="font-weight: 800; font-size: 1.05rem; color: #c084fc;">📘 Sesiunea 15: Pregătire ISTQB →</div>
    <div style="font-size: 0.88rem; opacity: 0.85; margin-top: 6px; color: var(--vp-c-text-1);">Acces gratuit: harta programei, cele 10 capcane clasice, o simulare comentată de 40 de întrebări și lista de verificare pentru ziua examenului.</div>
  </a>
  <a href="/ro/sessions/masterclass-qa-manual/syllabus" style="display: block; text-decoration: none; background: rgba(52, 211, 153, 0.1); border: 1px solid rgba(52, 211, 153, 0.45); border-radius: 14px; padding: 18px;">
    <div style="font-weight: 800; font-size: 1.05rem; color: #34d399;">🎓 Masterclass QA Manual (Gratuit) →</div>
    <div style="font-size: 0.88rem; opacity: 0.85; margin-top: 6px; color: var(--vp-c-text-1);">Curs complet gratuit în 15 sesiuni + Proiect Final: fundamente, Test Design, Jira, Postman API, SQL și pregătire ISTQB.</div>
  </a>
</div>

Vrei să lucrezi pe hârtie? În [caietul ISTQB](https://buymeacoffee.com/qualiadept/extras) găsești 3 examene complete fără întrebări duplicate, foi de răspuns printabile și formulele K3 rezolvate pas cu pas.

Ai dat deja examenul? Spune-ne în comentarii ce ți s-a părut cel mai greu și ce ai fi vrut să știi din prima zi. 👇

---

### Surse

1. [ISTQB — *Certified Tester Foundation Level (CTFL) v4.0*](https://istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/)
2. [ISTQB — *CTFL Syllabus v4.0.1* (PDF)](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)
3. [ISTQB — *Exam Structures & Rules Tables v1.18* (PDF, via ANZTB)](https://www.anztb.org/wp-content/uploads/ISTQB_Exam-Structure-Tables_v1.18.pdf)
4. [ISTQB — *CTFL v4.0 Sample Exams*](https://istqb.org/sdm_categories/certified-tester-foundation-level-ctfl-v4-0/)
5. [ISTQB — *Glosarul oficial*](https://glossary.istqb.org/)
6. [ASTQB — *Number of ISTQB Exam Questions Based on Each Syllabus Chapter*](https://astqb.org/number-of-istqb-exam-questions-based-on-each-istqb-syllabus-chapter/)

<ArticleInteractions />
