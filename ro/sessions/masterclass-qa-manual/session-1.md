# Sesiunea 1: Concepte de Bază și Psihologia Testării

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-1.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
</div>

---

## Capitolul 1: De ce este necesară testarea? Misiunea și obiectivele QA 🎯

::: info 🧠 Perspectivă
Bine ai venit în prima sesiune a Masterclass-ului QA Manual! Înainte să învățăm tehnici, unelte sau standarde, trebuie să răspundem la o întrebare aparent banală: de ce există, de fapt, meseria de tester? În acest capitol nu ne oprim la definiții seci. Explorăm motivul pentru care companiile plătesc echipe întregi ca să „caute probleme”, ce obiective urmărește testarea conform standardului ISTQB și de ce un defect găsit la timp poate valora cât un salariu pe un an întreg. Testarea nu este o activitate opțională lipită la finalul proiectului, ci centura de siguranță a întregului proces de dezvoltare.
:::

### 1.1 Nevoia de testare: oameni, complexitate și un mediu care nu stă pe loc

Software-ul este construit de oameni, pentru oameni. Tocmai de aceea este, prin natura lui, imperfect. Trei forțe lucrează constant împotriva calității și este bine să le recunoști încă din prima zi:

- **Limitele umane:** Oricât de talentat ar fi un programator, oboseala, presiunea unui termen limită sau o cerință de business înțeleasă pe jumătate duc inevitabil la greșeli. Nimeni nu scrie 10.000 de linii de cod fără să se înșele măcar o dată.
- **Complexitatea sistemelor:** O aplicație modernă nu mai este un program izolat, ci o rețea de module, servicii, baze de date și API-uri externe. O modificare minoră într-un colț al sistemului poate declanșa un „efect de domino” și poate dărâma o funcționalitate aparent fără legătură.
- **Mediul variabil:** Același cod rulează pe mii de combinații de dispozitive, sisteme de operare, browsere, rezoluții și rețele. Ce funcționează impecabil pe laptopul programatorului poate eșua lamentabil pe telefonul vechi al unui client aflat într-o zonă cu semnal slab.

> 💡 **Știai că?** Un smartphone obișnuit rulează astăzi zeci de milioane de linii de cod (sistemul de operare, driverele, aplicațiile), iar un automobil modern poate depăși 100 de milioane. La asemenea dimensiuni, întrebarea nu mai este „dacă există defecte”, ci „unde sunt și cât de grave sunt”.

### 1.2 Obiectivele testării: mult mai mult decât „găsirea de bug-uri”

Mitul cel mai răspândit despre meseria noastră este că testerul „doar caută bug-uri”. În realitate, standardul ISTQB Foundation Level (CTFL v4.0) descrie un set mult mai larg de obiective. Le grupăm în cinci familii pe care le vei întâlni în fiecare proiect:

- **Evaluarea produsului (Evaluating work products):** Verificăm cerințele, user story-urile, designul și codul, nu doar aplicația finală. Ne întrebăm dacă ceea ce s-a construit corespunde cu ceea ce s-a cerut.
- **Declanșarea eșecurilor și găsirea defectelor (Triggering failures and finding defects):** Da, căutăm activ situațiile în care sistemul nu se comportă corect, dar o facem sistematic, nu la întâmplare.
- **Prevenirea defectelor (Defect prevention):** Implicându-ne încă din faza de analiză, putem descoperi ambiguități în cerințe înainte ca prima linie de cod să fie scrisă. Acesta este principiul testării timpurii, pe care îl vom aprofunda în Sesiunea 3.
- **Reducerea riscului (Reducing risk):** Nu putem garanta un software cu zero defecte, dar putem reduce semnificativ riscul ca un defect critic să ajungă la client.
- **Informarea și câștigarea încrederii (Providing information to stakeholders):** Oferim managerilor, clienților și echipei o imagine clară, onestă și bazată pe date asupra nivelului de calitate. Când testerul spune „este gata”, clientul trebuie să poată dormi liniștit.

La acestea se adaugă **conformitatea (Compliance)**: în domenii precum cel medical, bancar, auto sau aeronautic, testarea este impusă prin lege și prin standarde (de exemplu ISO 26262 pentru automobile sau DO-178C pentru aviație), pentru a proteja viața și banii utilizatorilor.

![Fig. 1 — Obiectivele testării conform ISTQB CTFL v4.0](/images/sessions/masterclass-qa-manual/qa_s1/fig01_test_objectives.png)
<span class="image-caption">**Fig. 1** — Obiectivele testării conform ISTQB CTFL v4.0:</span>

- **Centrul:** Testarea servește un singur scop final: calitatea produsului livrat clientului.
- **Cele șase direcții:** Evaluare, găsirea defectelor, prevenire, reducerea riscului, informare și conformitate.
- **Regula:** Un tester matur urmărește simultan toate aceste obiective, nu doar numărul de bug-uri raportate.

### 1.3 Verificare și validare: am construit produsul corect?

Două cuvinte care sună asemănător, dar descriu întrebări complet diferite, apar constant în interviuri și la examenul ISTQB:

| Concept | Întrebarea-cheie | Raportat la | Exemplu în OrangeHRM |
|---|---|---|---|
| **Verificare (Verification)** | Am construit produsul corect? | Specificații, cerințe | Câmpul „Data angajării” acceptă doar formatul cerut în specificație |
| **Validare (Validation)** | Am construit produsul potrivit? | Nevoia reală a utilizatorului | Managerul HR chiar reușește să adauge un angajat nou în sub 2 minute |

Un produs poate trece cu brio de verificare (respectă fiecare rând din specificație) și totuși să eșueze la validare, pentru că specificația însăși a ignorat nevoia reală a utilizatorului. Vom reveni la această capcană în Sesiunea 1.2, când discutăm despre „iluzia absenței erorilor”.

### 1.4 Impactul economic: costul unui defect crește odată cu timpul

Există o corelație directă între momentul în care găsim un defect și costul reparării lui. Cifrele exacte variază de la proiect la proiect, iar studiile din industrie nu sunt unanime, dar tendința este aceeași peste tot: cu cât defectul „călătorește” mai mult prin ciclul de dezvoltare, cu atât devine mai scump. Modelul didactic pe care îl folosim la QualiAdept este regula „1 – 10 – 100 – 1.000+”:

- **Găsit în faza de analiză:** costă aproximativ 1 €. Modificăm o propoziție într-un document.
- **Găsit în timpul programării:** costă aproximativ 10 €. Programatorul își corectează codul pe loc.
- **Găsit în faza de testare (QA):** costă aproximativ 100 €. Implică un raport de bug, o analiză, o corecție, un nou build, retestare și timp de management.
- **Găsit de client, în producție:** poate costa mii sau milioane de euro. Se adaugă suport tehnic, patch-uri de urgență, daune de imagine, procese și clienți pierduți.

![Fig. 2 — Curba costului unui defect în funcție de faza în care este descoperit](/images/sessions/masterclass-qa-manual/qa_s1/fig02_cost_curve.png)
<span class="image-caption">**Fig. 2** — Curba costului unui defect în funcție de faza în care este descoperit:</span>

- **Axa orizontală:** Fazele ciclului de dezvoltare, de la cerințe până la producție.
- **Axa verticală:** Costul relativ al reparării, pe scară logaritmică (fiecare treaptă înseamnă de zece ori mai mult).
- **Zona verde:** Testarea timpurie (Shift Left), unde prevenția este aproape gratuită.
- **Zona roșie:** Defectele scăpate în producție, unde costurile includ și pierderi de reputație.

::: tip 💡 Analogia QualiAdept: „Centura de siguranță și crash test-ul”
Imaginează-ți că ești inginerul de siguranță al unei fabrici de automobile. Programatorii sunt mecanicii care asamblează motorul și caroseria; ei vor ca mașina să fie rapidă, elegantă și gata la timp. Tu ești cel care o trimite la crash test. Nu o lovești de zid pentru că îți place să distrugi lucruri, ci pentru că vrei să știi dacă airbag-ul se deschide exact atunci când contează. Fără tine, mașina ar arăta impecabil în showroom, dar ar putea deveni o capcană pe autostradă. Misiunea ta nu este să „strici” produsul, ci să te asiguri că el își protejează utilizatorul în cele mai grele condiții.
:::

![Foto 1 — Manechin de testare folosit în crash test-urile auto](/images/sessions/masterclass-qa-manual/photos/qa_s1_crash_dummy.jpg)
<span class="image-caption">**Foto 1** — Un manechin de testare („crash test dummy”): echipamentul tipic al unui inginer care caută intenționat punctele slabe ale unui produs înainte ca acestea să rănească un om real. Sursa: Brady Holt, Wikimedia Commons, licență CC BY 3.0</span>

::: warning 🕵️ Ochiul de Tester: „Eroarea de 10 bani” și „ora de vârf”
Două scenarii de discutat la curs:

- **Eroarea de 10 bani:** Un sistem de facturare rotunjește greșit cu 10 bani fiecare tranzacție. Pare un detaliu? Dacă banca procesează 10 milioane de tranzacții pe zi, „doar 10 bani” înseamnă 1 milion de lei pierduți zilnic. Testerul nu verifică doar dacă butonul este albastru, ci și logica matematică din spatele lui: rotunjiri, zecimale, valute, sume foarte mari și foarte mici.
- **Aplicația de livrări la ora 19:00:** Aplicația funcționează perfect la 10 dimineața, cu câțiva utilizatori. La ora cinei, când zeci de mii de oameni comandă simultan, totul se blochează. Este o problemă de performanță, iar testarea trebuie să anticipeze „stresul” la care va fi supus produsul în viața reală (load testing, stress testing).
:::

::: info 🧪 Exercițiu de reflexie
Privește obiectul cel mai apropiat de tine: o cană, un pix sau telefonul.

1. Care este funcția lui principală? Descrie utilizarea „normală” (Happy Path).
2. Cum s-ar putea strica dacă este folosit greșit? (Negative Testing)
3. Ce s-ar întâmpla dacă 100 de oameni ar încerca să-l folosească în același timp? (Load Testing)
4. Ce condiții de mediu l-ar putea afecta: frig, căldură, umezeală, o cădere de la un metru? (Testare de mediu)
:::

---

## Capitolul 2: Lanțul calității – Eroare, Defect, Eșec 🔗

::: info 🧠 Perspectivă
În Capitolul 1 am văzut de ce este nevoie de testare. Acum ne construim vocabularul profesional. Pentru un utilizator obișnuit, aplicația pur și simplu „nu merge”. Pentru un tester QualiAdept, în spatele fiecărei probleme există o cauză, o manifestare și un efect vizibil. Această distincție nu este pedanterie academică: ea face diferența dintre un raport de bug pe care programatorul îl rezolvă în zece minute și unul care îl trimite într-o vânătoare de o zi întreagă. În plus, este una dintre cele mai frecvente teme de la examenul ISTQB.
:::

### 2.1 Eroarea (Error / Mistake): greșeala din mintea omului

**Definiție:** O acțiune umană care produce un rezultat incorect.

Sursa erorii este întotdeauna creierul uman: o greșeală de judecată, de interpretare, de calcul sau pur și simplu de tastare. Cauzele cele mai frecvente sunt:

- **Presiunea timpului:** „Trebuie să terminăm până vineri!” duce aproape garantat la neatenție.
- **Complexitatea:** Tehnologii noi, logici matematice greu de urmărit, sisteme moștenite (legacy) pe care nimeni nu le mai înțelege complet.
- **Comunicarea deficitară:** Programatorul a înțeles că butonul trebuie să fie verde, dar clientul se referea la culoarea brandului, care e albastră.
- **Lipsa de experiență în domeniu:** Un programator excelent care scrie software medical fără să înțeleagă termenii clinici poate face greșeli pe care un medic le-ar observa într-o secundă.
- **Factori umani obișnuiți:** Oboseală, întreruperi frecvente, multitasking, schimbări dese de context.

### 2.2 Defectul (Defect / Bug / Fault): greșeala „înghețată” în produs

**Definiție:** O imperfecțiune într-un produs de lucru (work product) – cod, cerință, design – care poate face ca acesta să nu îndeplinească ce trebuie.

Defectul este manifestarea statică a unei erori. El stă scris undeva și așteaptă, liniștit, să fie executat. Îl putem găsi:

- **În cod:** o formulă de calcul greșită, o condiție inversată, o variabilă neinițializată.
- **În cerințe:** un document care permite unui utilizator să aibă vârsta de -5 ani.
- **În design sau în baza de date:** o coloană care lipsește, o relație greșită între tabele.
- **În documentația de test:** un caz de test cu rezultatul așteptat greșit (da, și testerii introduc defecte!).

> 💡 **Știai că?** Un defect poate trăi ani de zile într-un sistem fără să fie descoperit, dacă acea porțiune de cod nu este executată niciodată. Gândește-te la roata de rezervă care are o gaură: atâta timp cât nu faci pană, mașina merge perfect. În software, astfel de defecte stau în ramuri de cod care se activează doar în condiții rare, de exemplu doar pe 29 februarie sau doar când un client are peste 99 de produse în coș.

### 2.3 Eșecul (Failure): ce vede utilizatorul

**Definiție:** Un eveniment în care o componentă sau un sistem nu își îndeplinește funcția cerută în limitele specificate.

Eșecul este ceea ce observăm la rulare: un mesaj de eroare, un ecran alb, o sumă calculată greșit, o aplicație care se închide brusc sau un e-mail care nu mai ajunge. Două precizări importante, preluate direct din programa ISTQB:

- **Nu orice defect produce un eșec.** Unele defecte nu sunt executate niciodată sau sunt „mascate” de alte comportamente.
- **Nu orice eșec este cauzat de un defect.** Eșecurile pot apărea și din condiții de mediu: o pană de curent, o rețea întreruptă, radiații sau câmpuri electromagnetice care corup datele, un disc plin.

ISTQB mai introduce două noțiuni pe care le vei folosi zilnic: **fals pozitiv (false positive)**, când un test raportează o problemă care de fapt nu există (de exemplu, testul pică din cauza unui mediu instabil), și **fals negativ (false negative)**, când un test trece deși defectul există. Falsurile negative sunt cele mai periculoase, pentru că ne dau o încredere nemeritată.

### 2.4 Lanțul cauzal: cum se propagă greșeala

Cele trei concepte formează un lanț logic strict:

**Omul face o Eroare ➡️ Eroarea introduce un Defect în produs ➡️ La execuție, defectul produce un Eșec.**

![Fig. 3 — Lanțul calității: de la eroarea umană la eșecul observat de utilizator](/images/sessions/masterclass-qa-manual/qa_s1/fig03_error_defect_failure.png)
<span class="image-caption">**Fig. 3** — Lanțul calității: de la eroarea umană la eșecul observat de utilizator:</span>

- **Eroarea:** Apare în mintea omului (analist, programator, tester).
- **Defectul:** Rămâne „înghețat” în cod, cerințe sau design.
- **Eșecul:** Se manifestă la rulare, în fața utilizatorului.
- **Ramura laterală:** Condițiile de mediu pot produce eșecuri chiar și fără un defect în cod.

Un exemplu complet, pe care îl vom folosi pe tot parcursul cursului:

- **Eroarea:** Un programator obosit confundă operatorul `>` (mai mare) cu `>=` (mai mare sau egal) când scrie verificarea vârstei minime de vot.
- **Defectul:** În codul sursă rămâne scris:

```
if (age > 18) {
    canVote = true;
}
```

- **Eșecul:** Un tânăr de exact 18 ani își introduce vârsta, iar sistemul îi spune că nu are drept de vot, deși legal îl are.

### 2.5 De ce contează distincția: analiza cauzei rădăcină

Ca tester, nu te oprești la „nu merge”. Contribui la **RCA (Root Cause Analysis – analiza cauzei rădăcină)**, care încearcă să răspundă la întrebarea „de ce s-a întâmplat, de fapt?”.

- Dacă raportezi doar eșecul („Nu pot vota la 18 ani”), programatorul trebuie să caute singur acul în carul cu fân.
- Dacă descrii precis condiția („Validarea respinge valoarea-limită 18; 17 este respins corect, 19 este acceptat corect”), programatorul găsește defectul în câteva minute.
- Dacă echipa merge până la cauza rădăcină („Cerința nu specifica clar dacă limita este inclusă, iar codul nu avea teste pentru valorile-limită”), se pot preveni zeci de defecte asemănătoare în viitor.

![Fig. 4 — Aisbergul cauzei rădăcină: simptomul vizibil și cauzele ascunse](/images/sessions/masterclass-qa-manual/qa_s1/fig04_root_cause.png)
<span class="image-caption">**Fig. 4** — Aisbergul cauzei rădăcină: simptomul vizibil și cauzele ascunse:</span>

- **Vârful (deasupra apei):** Eșecul, adică ce raportează utilizatorul.
- **Primul strat:** Defectul din cod (condiția `> 18`).
- **Al doilea strat:** Eroarea umană (confuzia dintre operatori).
- **Baza aisbergului:** Cauza rădăcină din proces: cerința ambiguă și lipsa testelor pentru valorile-limită.

::: tip 💡 Analogia QualiAdept: „Rețeta de prăjitură”
Vrei să faci o prăjitură după o carte de bucate. Autorul cărții a fost distras și a scris „1 kg de sare” în loc de „1 linguriță de sare”: aceasta este eroarea. Cartea, cu ingredientul greșit tipărit în ea, stă cuminte în bibliotecă și nu deranjează pe nimeni: acesta este defectul. Într-o zi începi să gătești, pui kilogramul de sare, bagi tava la cuptor și scoți o prăjitură necomestibilă: acesta este eșecul. Unde ar fi trebuit să intervină testerul ca să salveze ingredientele? Înainte de gătit, citind rețeta și observând că „1 kg de sare” este un defect logic. Aceasta este testarea statică, tema Sesiunii 3.
:::

::: warning 🕵️ Ochiul de Tester: lanțul calității în OrangeHRM
În modulul „Leave” al aplicației OrangeHRM, un angajat cere concediu de luni până vineri, iar sistemul îi scade din sold 7 zile în loc de 5.

- **Eșecul observat:** Soldul de concediu scade cu 7 zile.
- **Ipoteza testerului:** Sistemul numără zilele calendaristice, nu zilele lucrătoare; weekend-ul de la final este inclus greșit.
- **Pașii de confirmare:** Repetă cererea pentru marți–joi (3 zile, fără weekend) și pentru vineri–luni (2 zile lucrătoare, cu weekend la mijloc). Dacă primul caz e corect, iar al doilea scade 4 zile, ipoteza se confirmă.
- **Raportul:** Descrie condiția precisă („intervalele care includ sâmbăta și duminica scad și zilele de weekend din sold”), nu doar simptomul. Programatorul îți va mulțumi.
:::

::: info 🧪 Exercițiu de reflexie
Analizează situația și identifică eroarea, defectul și eșecul:

„Un inginer a configurat greșit serverul de e-mail, trecând o adresă de destinatar greșită în fișierul de setări. În fiecare lună, facturile clienților ajung la o persoană necunoscută, iar compania nu își mai primește banii la timp.”

1. Eroarea este: _____________________
2. Defectul este: _____________________
3. Eșecul este: _____________________
4. Bonus: Ce activitate de testare ar fi putut prinde problema înainte de prima lună de facturare?
:::

---


<InteractiveChallenge id="qa-s1-1" />

## Capitolul 3: Psihologia testării și nivelurile de independență 🧩

::: info 🧠 Perspectivă
În primele două capitole am vorbit despre produs: de ce se strică și cum descriem precis ce s-a stricat. Acum ne întoarcem privirea spre oameni. Succesul testării depinde enorm de factorul uman. Din afară, testarea poate părea o activitate „negativă”: căutăm greșeli, criticăm munca altora, aducem vești proaste. În realitate, este o activitate profund constructivă, de protejare a produsului și a utilizatorilor lui. În acest capitol vedem cum gândește un QA, cum comunică fără să rănească și de ce este vital ca persoana care testează să fie alta decât cea care a scris codul.
:::

### 3.1 Două mentalități: arhitectul și detectivul

Programatorul și testerul lucrează pentru același obiectiv, un produs bun livrat la timp, dar privesc aplicația din unghiuri aproape opuse. La QualiAdept folosim o imagine simplă: **dezvoltatorul este arhitectul, testerul este detectivul**.

- **Mindset-ul de dezvoltator (Arhitectul, creatorul):**
  - **Scop:** Să construiască funcționalitatea și să o facă să meargă.
  - **Întrebarea tipică:** „Cum fac ca acest buton să salveze datele în baza de date?”
  - **Bariera psihologică:** Este foarte greu să îți găsești propriile greșeli. Creierul tinde să vadă ce *crede* că a scris, nu ce a scris de fapt. Fenomenul are un nume: **confirmation bias** (tendința de confirmare).
- **Mindset-ul de tester (Detectivul):**
  - **Scop:** Să verifice conformitatea, reziliența și experiența reală a utilizatorului.
  - **Întrebările tipice:** „Ce se întâmplă dacă apăs butonul de 100 de ori?”, „Ce se întâmplă dacă pierd conexiunea exact în timp ce se salvează?”, „Ce se întâmplă dacă introduc un nume de 300 de caractere cu emoji?”
  - **Trăsăturile-cheie:**
    - **Curiozitatea:** dorința de a explora colțurile ascunse ale aplicației.
    - **Pesimismul profesional:** presupunerea sănătoasă că „există un bug undeva, trebuie doar să-l găsesc”.
    - **Ochiul critic:** atenția la detalii care par nesemnificative: un pixel deplasat, o secundă în plus de așteptare, o virgulă lipsă dintr-un mesaj.
    - **Gândirea sistemică:** capacitatea de a vedea cum o modificare dintr-un loc poate afecta un modul aparent fără legătură.
    - **Răbdarea și metoda:** un detectiv bun nu acuză pe nimeni fără dovezi; un tester bun nu raportează nimic fără pași de reproducere.

![Fig. 5 — Două mentalități complementare: arhitectul (dezvoltatorul) și detectivul (testerul)](/images/sessions/masterclass-qa-manual/qa_s1/fig05_mindsets.png)
<span class="image-caption">**Fig. 5** — Două mentalități complementare: arhitectul (dezvoltatorul) și detectivul (testerul):</span>

- **Stânga:** Dezvoltatorul gândește constructiv: „Cum fac să meargă?”.
- **Dreapta:** Testerul gândește investigativ: „Cum poate fi păcălit sistemul?”.
- **Zona comună:** Ambii urmăresc același rezultat: un produs de calitate pentru client.
- **Mesajul:** Nu este o competiție, ci două jumătăți ale aceluiași proces.

> 💡 **Știai că?** Programa ISTQB CTFL v4.0 subliniază că mentalitatea de tester și cea de dezvoltator pot fi combinate în aceeași persoană, iar în echipele Agile acest lucru se întâmplă des. Totuși, o persoană care trece de la „construiesc” la „încerc să stric ce am construit” are nevoie de disciplină și, ideal, de o a doua pereche de ochi.

### 3.2 Capcanele minții: biasurile cognitive ale testerului

Și testerii sunt oameni, deci au propriile „puncte oarbe”. Să le cunoaștem ca să le putem combate:

- **Confirmation bias:** Testăm doar scenariile care confirmă că „merge”, pentru că așa ne-am obișnuit sau pentru că ne grăbim.
- **Orbirea la schimbare (Change blindness):** După ce te uiți două ore la același ecran, creierul începe să ignore micile diferențe. De aceea testerii fac pauze și își schimbă din când în când modulele între ei.
- **Ancorarea (Anchoring):** Primul număr sau prima estimare auzită ne influențează disproporționat. Dacă managerul spune „sunt doar câteva bug-uri minore”, riscăm să subestimăm problema.
- **Efectul de familiaritate:** Cu cât cunoști mai bine o aplicație, cu atât e mai greu să o vezi cu ochii unui utilizator nou. De aceea testele de uzabilitate cu oameni din afara echipei sunt atât de valoroase.

### 3.3 Comunicarea și diplomația în QA

Un tester care găsește 100 de bug-uri, dar nu știe să le comunice, va crea tensiuni în echipă și, paradoxal, va obține mai puține reparații. Raportarea unui defect înseamnă, în esență, transmiterea unei vești proaste despre munca altcuiva. De aceea comunicarea trebuie să fie:

- **Obiectivă, nu personală:** Nu spunem „Ai greșit aici”, ci „În acest scenariu, sistemul se comportă diferit față de cerința X”.
- **Bazată pe fapte:** Un raport de bug conține pași clari, date de test, dovezi (capturi de ecran, înregistrări video, log-uri), rezultatul obținut și rezultatul așteptat.
- **Diplomată și colaborativă:** Testerul și dezvoltatorul nu sunt inamici, ci pilot și copilot. Dacă unul greșește, cad amândoi.
- **Orientată spre soluție, nu spre vinovat:** Scopul este repararea defectului și îmbunătățirea procesului, nu găsirea unui țap ispășitor.
- **Adaptată publicului:** Programatorului îi dai detalii tehnice; managerului îi traduci impactul în bani, timp și clienți afectați.

| Formulare care rănește | Formulare profesionistă QualiAdept |
|---|---|
| „Codul lui Ion e plin de erori.” | „Am găsit 4 defecte în modulul de plăți; două blochează finalizarea comenzii.” |
| „Iar nu merge nimic!” | „Build-ul 2.3.1 eșuează la autentificare pentru utilizatorii cu parolă care conține „&”.” |
| „Cine a scris porcăria asta?” | „Cerința REQ-17 poate fi interpretată în două moduri; propun să clarificăm cu Product Owner-ul.” |
| „Nu e treaba mea, eu doar testez.” | „Pot ajuta cu date de test suplimentare ca să reproducem mai repede problema.” |

::: tip 💡 Analogia QualiAdept: „Scriitorul și corectorul”
Un scriitor tocmai a terminat un roman de 500 de pagini și l-a citit de zece ori. El „știe” ce scrie în fiecare frază. Când ajunge la pagina unde a tastat din greșeală „mere” în loc de „mure”, creierul lui citește automat „mure”, pentru că asta a vrut să scrie. Corectorul primește cartea pentru prima dată. Nu are nicio legătură emoțională cu textul și citește literă cu literă, așa că observă imediat că „mere” nu are ce căuta într-o pădure de munte. Morala: oricât de talentat ar fi scriitorul (dezvoltatorul), are nevoie de cineva cu o mentalitate diferită (testerul) ca mesajul (aplicația) să ajungă la cititor (client) fără greșeli care să-i strice experiența.
:::

### 3.4 Nivelurile de independență ale testării

Independența crește eficacitatea testării: cu cât persoana care testează este mai „departe” de cea care a creat produsul, cu atât are mai puține prejudecăți despre „cum ar trebui să meargă”. Pornind de la programa ISTQB, folosim la curs o scară cu patru trepte:

- **Nivelul 0 – Fără independență:** Autorul își testează singur codul. Este cel mai rapid, dar autorul este cel mai expus la confirmation bias.
- **Nivelul 1 – Independență scăzută:** Testează un coleg din aceeași echipă, de exemplu un alt dezvoltator (peer review, pair testing).
- **Nivelul 2 – Independență ridicată:** O echipă de testare dedicată din aceeași organizație, care raportează unui manager diferit. Testerii cunosc produsul, dar nu au scris codul.
- **Nivelul 3 – Independență foarte ridicată:** Testeri din afara organizației: firme de consultanță, auditori, laboratoare de certificare. Vin cu o perspectivă complet nouă.

![Fig. 6 — Scara independenței în testare: de la autor la evaluatorul extern](/images/sessions/masterclass-qa-manual/qa_s1/fig06_independence.png)
<span class="image-caption">**Fig. 6** — Scara independenței în testare: de la autor la evaluatorul extern:</span>

- **Treptele:** Fiecare treaptă mută testarea mai departe de autorul produsului.
- **Săgeata verde:** Crește obiectivitatea și diversitatea perspectivelor.
- **Săgeata portocalie:** Cresc și costurile de comunicare și riscul de izolare de echipa de dezvoltare.
- **Practica:** Proiectele mature combină mai multe niveluri: dezvoltatorii scriu teste unitare (nivel 0), colegii fac review (nivel 1), echipa QA face testare de sistem (nivel 2), iar un auditor extern validează securitatea (nivel 3).

**Avantajele independenței:**

- Testerii independenți văd defecte pe care autorii le ignoră din obișnuință.
- Pot contesta ipotezele făcute de dezvoltatori în timpul implementării.
- Aduc experiențe și perspective tehnice diferite.

**Dezavantajele independenței:**

- Pot apărea bariere de comunicare și întârzieri în fluxul de feedback.
- Dezvoltatorii pot începe să creadă că „de calitate se ocupă QA-ul”, pierzând simțul responsabilității.
- Testerii complet externi pot fi priviți ca un „blocaj” și pot avea mai puțin context tehnic și de business.

> 💡 **Știai că?** Detaliem principiile testării și nivelurile de independență în Sesiunea 1.2 (studiu individual), una dintre cele mai importante surse de întrebări la examenul ISTQB.

::: warning 🕵️ Ochiul de Tester: „Ochiul format” și e-mailul nefericit
- **Scenariul A – Ochiul format:** Un programator lucrează 14 ore la modulul de plată și este mândru că totul compilează. Testerul intră și, în loc de suma „100”, introduce „ABC”, „-50”, „0,001” și „99999999999”. Sistemul cedează la a doua valoare. Programatorul s-a gândit la cum *trebuie* să meargă; testerul s-a gândit la cum *poate fi păcălit* sistemul.
- **Scenariul B – Tensiunea în echipă:** Un tester trimite un e-mail tuturor, inclusiv managerilor: „Codul lui Ion este plin de erori groaznice, aplicația e un dezastru.” A personalizat problema și a creat un mediu ostil. Un tester QualiAdept ar fi raportat fiecare bug separat în Jira, cu pași, dovezi și impact tehnic, fără să judece colegul.
:::

::: info 🧪 Exercițiu de reflexie
Avem un câmp „Vârsta” pe un formular de înscriere. Majoritatea oamenilor scriu „25”, „30” sau „45”.

1. Scrie cel puțin 8 „valori ciudate” pe care le-ar introduce un tester curios (exemple de pornire: 0, -1, 150, „douăzeci”, spațiu gol).
2. Grupează-le în trei categorii: valori la limită, tipuri de date greșite și valori lipsă.
3. Pentru fiecare categorie, explică ce defect încerci să provoci.
4. Bonus: Ce s-ar întâmpla dacă ai lipi în câmp un text de 10.000 de caractere?
:::

---

## Capitolul 4: Managementul riscurilor în testare – produs vs. proiect ⚖️

::: info 🧠 Perspectivă
În lumea ideală am avea timp infinit să testăm tot. În lumea reală avem termene limită, bugete fixe și echipe mici. Am văzut în Capitolul 1 că testarea exhaustivă nu este posibilă, iar în Capitolul 3 că oamenii au limite. Concluzia logică: trebuie să alegem *ce* testăm mai întâi și *cât de mult*. Un tester QualiAdept nu testează la întâmplare. El se concentrează acolo unde probabilitatea unui eșec este mare și unde impactul lui ar fi cel mai dureros pentru business. Aceasta este esența testării bazate pe risc (Risk-Based Testing).
:::

### 4.1 Ce este riscul?

**Definiție:** Un factor care ar putea duce, în viitor, la consecințe negative. Riscul este un eveniment *incert*: poate să apară sau nu.

Riscul se descrie prin doi parametri:

- **Probabilitatea (Likelihood):** Cât de probabil este ca problema să apară?
- **Impactul (Impact):** Cât de tare ne va afecta dacă apare?

Combinația lor ne dă **nivelul riscului (risk level)**. În practică îl estimăm adesea ca produs între două scoruri, de exemplu de la 1 la 5:

**Nivelul riscului = Probabilitate × Impact**

Un risc cu probabilitatea 4 și impactul 5 are scorul 20 și merge în vârful listei. Unul cu probabilitatea 2 și impactul 1 are scorul 2 și poate aștepta. Misiunea noastră este să identificăm riscurile din timp și să folosim testarea ca metodă de **atenuare (risk mitigation)**.

![Fig. 7 — Matricea riscului: probabilitate × impact](/images/sessions/masterclass-qa-manual/qa_s1/fig07_risk_matrix.png)
<span class="image-caption">**Fig. 7** — Matricea riscului: probabilitate × impact:</span>

- **Axa orizontală:** Impactul, de la neglijabil (1) la catastrofal (5).
- **Axa verticală:** Probabilitatea, de la rar (1) la aproape sigur (5).
- **Culorile:** Verde înseamnă risc scăzut, galben mediu, portocaliu ridicat, roșu critic.
- **Exemplele plasate pe matrice:** plata dublă (roșu), culoarea fundalului de profil (verde), lentoarea la ora de vârf (portocaliu).

### 4.2 Riscul de produs (Product risk)

Riscul de produs se referă la posibilitatea ca software-ul să nu îndeplinească nevoile utilizatorilor sau ale business-ului. Este riscul legat de **„ce livrăm”**. Exemple:

- **Defecte funcționale:** Butonul „Finalizează comanda” nu reacționează; o dobândă este calculată greșit.
- **Calitate non-funcțională slabă:** Aplicația este prea lentă (performanță), greu de folosit (uzabilitate), vulnerabilă la atacuri (securitate) sau incompatibilă cu anumite browsere.
- **Arhitectură sau date inadecvate:** O bază de date care nu face față creșterii numărului de clienți, date corupte după o migrare.
- **Nepotrivirea cu nevoia reală:** Produsul funcționează tehnic, dar nu rezolvă problema clientului.

**Rolul QA:** Identifică riscurile de produs analizând cerințele și discutând cu stakeholderii, apoi alocă mai multe teste, mai devreme și cu tehnici mai riguroase zonelor critice, de exemplu procesarea plăților într-un magazin online.

### 4.3 Riscul de proiect (Project risk)

Riscul de proiect se referă la factorii care pot împiedica echipa să livreze la timp, în buget și la calitatea dorită. Este riscul legat de **„cum lucrăm”**. Exemple:

- **Probleme organizaționale:** Lipsă de personal, singurul tester pleacă în concediu, echipa nu a fost instruită să folosească instrumentele.
- **Probleme tehnice și de infrastructură:** Mediul de testare nu este gata, serverele cad, nu avem acces la baza de date sau la datele de test.
- **Probleme cu furnizorii și cu managementul:** Un partener nu livrează API-ul la timp, cerințele se schimbă în fiecare zi (scope creep), bugetul este tăiat.
- **Probleme de comunicare:** Echipe în fusuri orare diferite, decizii luate fără să fie documentate.

**Rolul QA:** Nu controlăm direct riscurile de proiect, dar avem obligația să le semnalăm. Dacă mediul de testare cade zilnic, acesta este un risc de proiect care va întârzia testarea produsului, iar managerul trebuie să afle din timp, cu date concrete.

![Fig. 8 — Risc de produs vs. risc de proiect](/images/sessions/masterclass-qa-manual/qa_s1/fig08_product_vs_project_risk.png)
<span class="image-caption">**Fig. 8** — Risc de produs vs. risc de proiect:</span>

- **Coloana albastră (Produs):** Calitatea a ceea ce livrăm: funcționalitate, performanță, securitate, uzabilitate.
- **Coloana portocalie (Proiect):** Condițiile în care lucrăm: oameni, termene, infrastructură, furnizori.
- **Săgeata de jos:** Ambele tipuri de risc alimentează Planul de Testare (Sesiunea 2).

### 4.4 Cum folosim riscul în practică: matricea de prioritizare

Un tester inteligent folosește riscul ca să decidă ordinea testelor:

| Probabilitate / Impact | Impact scăzut | Impact ridicat |
|---|---|---|
| **Probabilitate ridicată** | Testăm dacă avem timp | **PRIORITATE MAXIMĂ – testăm imediat și în profunzime** |
| **Probabilitate scăzută** | Testăm la final sau acceptăm riscul | Testăm cu atenție, cu scenarii țintite |

Pe lângă ordinea testelor, nivelul riscului influențează și **adâncimea** testării (câte teste scriem), **tehnicile** alese (de exemplu tabele de decizie pentru zonele critice, Sesiunea 5), **nivelul de independență** (un auditor extern pentru securitate) și **criteriile de ieșire** (Sesiunea 2).

::: tip 💡 Analogia QualiAdept: „Podul peste râu”
Ești inspectorul de siguranță al unui pod nou. Riscurile de produs sunt legate de construcția însăși: sunt cablurile destul de groase, rezistă pilonii la cutremur, se crapă asfaltul la îngheț? Dacă un pilon cedează, podul cade. Riscurile de proiect sunt legate de felul în care se lucrează: avem destui muncitori ca să terminăm înainte de inundațiile de toamnă, ne livrează fabrica oțelul la timp, avem buget pentru macara? Dacă se termină banii, podul nu va fi gata niciodată. Pentru omul care vrea să traverseze râul, nu contează din ce motiv podul nu e sigur sau nu e gata: el vrea doar să ajungă pe malul celălalt. Misiunea ta este să urmărești ambele tipuri de risc.
:::

![Foto 2 — Podul Tacoma Narrows (SUA) în momentul prăbușirii, 7 noiembrie 1940](/images/sessions/masterclass-qa-manual/photos/qa_s1_tacoma.jpg)
<span class="image-caption">**Foto 2** — Podul Tacoma Narrows în momentul prăbușirii, la doar patru luni după inaugurare: un exemplu celebru de risc de produs (comportament aerodinamic) subestimat în faza de proiectare. Sursa: UW Digital Collections, Wikimedia Commons, licență fără restricții (domeniu public)</span>

::: warning 🕵️ Ochiul de Tester: banca și lansarea de Crăciun
- **Scenariul A – Aplicația bancară (risc de produs):** Există o șansă ca un transfer să fie procesat de două ori când utilizatorul apasă rapid de două ori pe „Trimite”. Probabilitatea este medie, dar impactul este uriaș: pierderi financiare, reclamații, amenzi. Decizia QA: prioritate 1. Testăm dublu-click, reîncărcarea paginii, pierderea conexiunii și reluarea, apoi verificăm în baza de date că există o singură tranzacție (vom învăța cum în Modulul 4, SQL).
- **Scenariul B – Lansarea de Crăciun (risc de proiect):** Magazinul online trebuie lansat pe 1 decembrie, dar echipa de design întârzie cu două săptămâni. Timpul de testare se comprimă. Decizia QA: avertizăm managementul, în scris și cu cifre, că reducerea timpului de testare crește riscul ca defecte critice să ajungă la clienți. Propunem soluții: testarea prioritizată pe risc, o echipă suplimentară temporară sau lansarea fără funcțiile cu risc mare.
:::

> 💡 **Știai că?** În sesiunile de Risk-Based Testing (RBT), toată echipa pune pe masă „ce ne sperie cel mai tare”. Zonele care îi sperie cel mai mult pe stakeholderi primesc cele mai multe scenarii de testare. Este una dintre puținele ședințe în care pesimismul este o calitate.

::: info 🧪 Exercițiu de reflexie
Lucrezi la lansarea unei aplicații de livrare de mâncare. Clasifică fiecare situație ca risc de produs sau risc de proiect și estimează nivelul riscului (probabilitate × impact, scoruri 1–5):

1. Serverul de test este foarte vechi și se restartează singur de câteva ori pe zi.
2. La comenzile de peste 500 de lei, reducerea de 10% se aplică greșit.
3. Singurul tester din echipă știe să testeze doar aplicația web, nu și pe cea de mobil.
4. Când telefonul trece de pe 4G pe Wi-Fi, comanda în curs se pierde.
5. Furnizorul serviciului de plăți întârzie cu o săptămână documentația API-ului.
:::

---

## Capitolul 5: Testare vs. depanare și rolul de Quality Advocate 🩺

::: info 🧠 Perspectivă
Persoanele din afara industriei, și chiar mulți începători, confundă testarea cu repararea codului. „Dacă ești tester, tu repari bug-urile, nu?” este întrebarea clasică de la petrecerile de familie. În acest capitol delimităm clar responsabilitățile: unde se termină munca testerului și unde începe cea a dezvoltatorului. Apoi urcăm un nivel și discutăm dimensiunea etică a profesiei: testerul ca avocat al calității și vocea clientului în interiorul echipei.
:::

### 5.1 Testarea și depanarea (debugging): cine, ce și când?

| Aspect | Testarea (QA) | Depanarea – Debugging (Dezvoltator) |
|---|---|---|
| **Scop** | Declanșează eșecuri și arată că există defecte | Găsește cauza defectului, o analizează și o elimină |
| **Proces** | Rulează aplicația, compară comportamentul cu cerințele, raportează | Analizează codul, folosește debuggere și log-uri, modifică fișierele sursă |
| **Rezultat** | Raport de bug: ce nu merge și în ce condiții | Cod corectat și un build nou, gata de retestare |
| **Mentalitate** | „Demonstrez că sistemul nu se comportă cum ar trebui.” | „Găsesc motivul tehnic și îl repar.” |

**Testarea de confirmare și testarea de regresie.** După reparație, ciclul nu s-a încheiat. Testerul face două verificări distincte, ambele definite în ISTQB:

- **Testarea de confirmare (Confirmation testing / re-testing):** Verifică dacă defectul raportat a fost într-adevăr eliminat, repetând pașii care îl declanșau.
- **Testarea de regresie (Regression testing):** Verifică dacă reparația nu a stricat altceva, în alte părți ale aplicației.

![Fig. 9 — Cercul calității: colaborarea dintre tester și dezvoltator](/images/sessions/masterclass-qa-manual/qa_s1/fig09_quality_cycle.png)
<span class="image-caption">**Fig. 9** — Cercul calității: colaborarea dintre tester și dezvoltator:</span>

- **Pasul 1:** Testerul observă un eșec.
- **Pasul 2:** Testerul scrie raportul de bug, cu pași, dovezi și rezultatul așteptat.
- **Pasul 3:** Dezvoltatorul depanează și găsește cauza.
- **Pasul 4:** Dezvoltatorul repară codul și livrează un build nou.
- **Pasul 5:** Testerul face testarea de confirmare și de regresie, apoi închide bug-ul sau îl redeschide.

> 💡 **Știai că?** Testele unitare (Unit Testing) sunt scrise de obicei chiar de dezvoltatori, pe bucăți mici de cod, înainte ca acesta să ajungă la QA. Sunt o formă de testare cu independență de nivel 0. Sunt extrem de valoroase, dar nu înlocuiesc testarea de sistem, singura care verifică dacă toate piesele puzzle-ului se potrivesc în lumea reală.

### 5.2 Testerul ca „Quality Advocate” (avocatul calității)

În modelul QualiAdept, testerul nu este un simplu „găsitor de bug-uri”, ci vocea clientului în interiorul echipei:

- **Etica profesională:** Testerul are responsabilitatea să raporteze orice risc semnificativ, chiar și atunci când managementul presează pentru o lansare rapidă. ISTQB are și un cod etic propriu, care cere testerilor să acționeze în interesul public, al clientului și al angajatorului.
- **Curajul de a spune „Nu încă”:** Uneori QA-ul este cel care trebuie să spună: „Produsul nu este sigur pentru utilizatori în forma actuală”, protejând reputația companiei și siguranța clienților. Decizia finală de lansare aparține managementului, dar informația corectă vine de la noi.
- **Empatia față de utilizator:** Testerul se întreabă mereu: „Dacă mama mea sau un vârstnic cu vederea slabă ar folosi aplicația, s-ar descurca? Ar fi frustrat? Ar fi în pericol?”
- **Calitatea ca responsabilitate comună:** Un bun Quality Advocate nu „păzește poarta” singur, ci îi ajută pe toți colegii să gândească în termeni de calitate.

::: tip 💡 Analogia QualiAdept: „Medicul diagnostician și chirurgul”
Într-un spital modern, testerul este medicul diagnostician. El consultă pacientul (software-ul), face analize, observă simptomele (eșecurile) și pune un diagnostic: „Pacientul are o problemă la inimă” (raportul de bug). Nu intră în sala de operație, dar a salvat viața pacientului observând problema la timp. Dezvoltatorul este chirurgul: preia diagnosticul, deschide pacientul (codul), găsește locul exact al problemei (depanarea) și face intervenția. Chirurgul nu poate opera fără un diagnostic corect, iar diagnosticul nu folosește la nimic dacă pacientul nu este operat. Sunt două profesii diferite, la fel de vitale.
:::

::: warning 🕵️ Ochiul de Tester: „Pasează responsabilitatea” și bug-ul „doar vizual”
- **Scenariul A:** Un dezvoltator îi spune testerului: „Am reparat bug-ul, intră tu în cod și vezi dacă e bine scris.” Testerul refuză politicos analiza codului sursă (în testarea black-box nu este rolul lui) și propune ce poate face: retestarea comportamentului funcțional, testarea de regresie pe modulele vecine și, eventual, un code review făcut de un alt dezvoltator.
- **Scenariul B:** Pe ecranele mici, textul unei pagini se suprapune. Managerul spune: „E doar vizual, avem nevoie de lansare!” Testerul explică impactul pe limbajul business-ului: „Din cauza suprapunerii, butonul «Confirmă plata» devine inaccesibil pe telefoanele cu ecran sub 6 inci, adică pe circa 40% dintre clienții noștri, conform statisticilor de trafic. Nu este un defect cosmetic, ci un blocaj al vânzărilor.”
:::

::: info 🧪 Exercițiu de reflexie
La un interviu ești întrebat: „De ce nu repară testerii bug-urile, dacă tot le găsesc?” Formulează un răspuns de 4–5 propoziții care să folosească cel puțin trei concepte din această sesiune (de exemplu independența, confirmation bias, depanarea, testarea de confirmare). Apoi compară-l cu răspunsul model de la finalul sesiunii.
:::

---


<InteractiveChallenge id="qa-s1-2" />

## Capitolul 6: Recapitulare, concluzii și misiunea practică 🎯

::: info 🧠 Perspectivă
O sesiune QualiAdept nu este completă până când informația nu trece de la „am auzit” la „știu să aplic”. Acest capitol este busola pentru tot ce am construit astăzi, de la necesitatea economică a testării până la psihologia subtilă din spatele fiecărui raport de bug. Îl poți folosi și ca fișă de recapitulare înainte de examenul ISTQB.
:::

### 6.1 Recapitulare: ce am pus în trusa de scule

- **Pilonul 1 – Necesitatea testării:** Software-ul este imperfect pentru că este o creație umană. Testarea este o metodă de supraviețuire a business-ului, care reduce costurile uriașe ale defectelor găsite prea târziu.
- **Pilonul 2 – Lanțul calității:** Eroarea este greșeala omului, defectul este greșeala „înghețată” în produs, eșecul este momentul în care sistemul nu face ce trebuie, la rulare.
- **Pilonul 3 – Psihologia și independența:** Testerul este un detectiv curios și un pesimist profesionist, care comunică obiectiv și diplomat. Independența crește obiectivitatea, dar trebuie dozată.
- **Pilonul 4 – Managementul riscurilor:** Prioritizăm după probabilitate și impact, separăm riscurile de produs de cele de proiect și le semnalăm din timp.
- **Pilonul 5 – Testare vs. depanare:** QA-ul diagnostichează, dezvoltatorul operează, apoi QA-ul confirmă reparația și verifică regresia.

![Fig. 10 — Cei cinci piloni ai Sesiunii 1](/images/sessions/masterclass-qa-manual/qa_s1/fig10_pillars.png)
<span class="image-caption">**Fig. 10** — Cei cinci piloni ai Sesiunii 1:</span>

- **Fundația:** Mentalitatea de Quality Advocate.
- **Coloanele:** Necesitatea testării, lanțul calității, psihologia, riscul, testarea vs. depanarea.
- **Acoperișul:** Un produs în care clientul are încredere.

### 6.2 Glosar rapid (RO – EN)

| Termen în română | Termen ISTQB în engleză | Pe scurt |
|---|---|---|
| Eroare | Error / Mistake | Acțiune umană care produce un rezultat incorect |
| Defect | Defect / Bug / Fault | Imperfecțiune într-un produs de lucru |
| Eșec | Failure | Sistemul nu își îndeplinește funcția la rulare |
| Cauză rădăcină | Root cause | Motivul fundamental pentru care a apărut defectul |
| Verificare | Verification | Am construit produsul corect (conform specificației)? |
| Validare | Validation | Am construit produsul potrivit (pentru nevoia reală)? |
| Risc de produs | Product risk | Riscul legat de calitatea a ceea ce livrăm |
| Risc de proiect | Project risk | Riscul legat de cum lucrăm (oameni, timp, infrastructură) |
| Depanare | Debugging | Găsirea, analiza și eliminarea cauzei unui eșec |
| Testare de confirmare | Confirmation testing | Verificarea că un defect a fost reparat |
| Testare de regresie | Regression testing | Verificarea că modificările nu au stricat altceva |

### 6.3 Legile de aur QualiAdept

1. **Testarea arată prezența defectelor, nu absența lor.** Un software „fără bug-uri” este, de cele mai multe ori, un software insuficient testat.
2. **Testarea timpurie este cea mai ieftină.** Cu cât găsim problema mai aproape de faza de idee, cu atât economisim mai mult.
3. **Comunicarea contează cât tehnica.** Un bug raportat agresiv este respins; unul raportat diplomat și argumentat este reparat cu prioritate.
4. **Riscul decide ordinea.** Nu testăm tot la fel de mult; testăm mai mult acolo unde ne-ar durea mai tare.
5. **Ești avocatul utilizatorului.** Misiunea ta este ca experiența clientului final să fie sigură, corectă și plăcută.

### 6.4 Tema de casă: „Misiunea de detectiv QA” 🚀

Redactează răspunsurile într-un document Word sau PDF și încarcă-l în folderul tău personal până la sesiunea următoare.

**Partea A – Analiza lanțului de eșec.** O companie aeriană lansează o actualizare a sistemului de check-in. Din cauza unei neînțelegeri între analist și programator, sistemul permite rezervarea locurilor de pe rândul 0, deși avionul începe de la rândul 1. La poarta de îmbarcare, 20 de pasageri nu pot urca pentru că locurile lor nu există fizic.

1. Identifică eroarea umană.
2. Identifică defectul din sistem.
3. Identifică eșecul observat de pasageri.
4. Explică cum ar fi putut un tester să prevină problema prin testarea statică (analiza cerințelor).

**Partea B – Evaluarea riscurilor.** Ești QA pentru o aplicație de mobile banking. Ai timp să testezi o singură funcționalitate nouă înainte de lansare: (1) schimbarea culorii de fundal a profilului sau (2) transferul de bani prin numărul de telefon.

1. Estimează probabilitatea și impactul pentru fiecare.
2. Care reprezintă un risc de produs mai mare? De ce?
3. Dacă serverul de test este indisponibil trei zile, este risc de produs sau de proiect? Justifică.

**Partea C – Mindset critic.** Alege un obiect banal, de exemplu o telecomandă.

1. Scrie 3 teste „Happy Path” (utilizare normală).
2. Scrie 3 teste negative sau de stres (cum ai încerca să o păcălești sau să o strici?).
3. Scrie un test de uzabilitate pentru un utilizator vârstnic.

**Răspuns model pentru exercițiul de interviu din Capitolul 5:** „Din motive de independență și eficiență. Testerul are o mentalitate critică, orientată spre ansamblu și spre experiența utilizatorului, iar depanarea cere o mentalitate constructivă și o cunoaștere detaliată a codului. Dacă aș repara eu bug-ul, aș cădea în capcana confirmation bias și mi-aș pierde obiectivitatea când trebuie să validez reparația. În plus, separarea rolurilor permite testarea de confirmare și de regresie făcută cu ochi proaspeți.”

> 💡 **Știai că?** Nu te teme de întrebările „prostești”. În testare, întrebarea „Dar dacă facem așa…?” descoperă cele mai periculoase bug-uri. Ne vedem în Sesiunea 1.2, cu cele 7 principii ale testării, și apoi în Sesiunea 2, unde transformăm toate aceste idei într-un Plan de Testare profesionist.

---

## Capitolul Bonus: Trei incidente care au schimbat felul în care privim testarea 🚀

::: info 🧠 Perspectivă
Am vorbit toată sesiunea despre erori, defecte, eșecuri și riscuri. Iată trei povești reale care le pun pe toate în scenă: un insect real care a dat numele meseriei noastre, o rachetă care s-a autodistrus din cauza unui număr prea mare și o sondă spațială pierdută din cauza unităților de măsură. Pentru fiecare incident, identifică singur lanțul eroare → defect → eșec.
:::

### B.1 Molia din Harvard Mark II (1947): „primul bug adevărat”

Pe 9 septembrie 1947, operatorii calculatorului electromecanic Harvard Mark II au descoperit cauza unei defecțiuni: o molie prinsă între contactele unui releu. Au scos-o, au lipit-o cu bandă adezivă în jurnalul de lucru și au notat, cu umor: „First actual case of bug being found” („primul caz real în care s-a găsit un bug”). Cuvântul „bug” era deja folosit de ingineri pentru defecțiuni tehnice încă de pe vremea lui Thomas Edison, dar povestea, popularizată ani la rând de Grace Hopper, a devenit legenda fondatoare a meseriei noastre. Pagina de jurnal cu molia se păstrează astăzi la Smithsonian National Museum of American History.

![Foto 3 — Pagina din jurnalul Harvard Mark II cu molia lipită, 9 septembrie 1947](/images/sessions/masterclass-qa-manual/photos/qa_s1_first_bug.jpg)
<span class="image-caption">**Foto 3** — Pagina din jurnalul calculatorului Harvard Mark II cu molia lipită și nota „First actual case of bug being found”. Sursa: Naval Surface Warfare Center, Dahlgren, VA, Wikimedia Commons, licență domeniu public</span>

![Foto 4 — Grace Hopper, pionieră a programării, în 1984](/images/sessions/masterclass-qa-manual/photos/qa_s1_hopper.jpg)
<span class="image-caption">**Foto 4** — Contraamiralul Grace Hopper, care a lucrat în echipa Harvard Mark II și a popularizat povestea „primului bug”. Sursa: James S. Davis, U.S. Navy, Wikimedia Commons, licență domeniu public</span>

- **Lecția pentru tester:** Molia a fost o cauză de mediu, nu un defect de cod, deci un bun exemplu că un eșec poate avea și cauze externe (Capitolul 2.3). Iar jurnalul de lucru este strămoșul raportului de bug: dată, oră, simptom, cauză, dovadă atașată.

### B.2 Ariane 5, zborul 501 (1996): 37 de secunde și o conversie de numere

Pe 4 iunie 1996, prima rachetă Ariane 5 a Agenției Spațiale Europene s-a abătut de la traiectorie și s-a autodistrus la circa 37 de secunde după decolare. Ancheta a arătat că software-ul sistemului de referință inerțială, reutilizat de la Ariane 4, a încercat să convertească o valoare în virgulă mobilă pe 64 de biți (legată de viteza orizontală) într-un întreg cu semn pe 16 biți. Valoarea era mult mai mare decât la Ariane 4, conversia a depășit limita, iar excepția netratată a oprit atât sistemul principal, cât și pe cel de rezervă, care rula același cod. Pierderile sunt estimate de obicei la sute de milioane de dolari.

![Foto 5 — Racheta Ariane 5 pe rampa de lansare de la Kourou](/images/sessions/masterclass-qa-manual/photos/qa_s1_ariane5.jpg)
<span class="image-caption">**Foto 5** — O rachetă Ariane 5 la Centrul Spațial Guyanez din Kourou. Sursa: ESA_events, Wikimedia Commons, licență CC BY-SA 2.0</span>

- **Eroarea:** Ipoteza că valorile de zbor vor rămâne în limitele de la Ariane 4, fără ca aceasta să fie reverificată pentru noua rachetă.
- **Defectul:** Conversia neprotejată de la 64 de biți la 16 biți în codul reutilizat.
- **Eșecul:** Pierderea controlului și autodistrugerea rachetei.
- **Lecția pentru tester:** Testarea depinde de context. Codul care a funcționat perfect ani de zile într-un context poate eșua în altul, iar redundanța nu ajută dacă ambele sisteme au același defect. Este și un exemplu de manual pentru analiza valorilor-limită (Sesiunea 5).

### B.3 Mars Climate Orbiter (1999): livre-forță contra newtoni

În septembrie 1999, sonda Mars Climate Orbiter a NASA s-a apropiat de Marte mult prea jos și a fost pierdută, cel mai probabil distrusă în atmosferă. Comisia de anchetă a stabilit că un software de la sol, livrat de un contractor, producea date despre impulsul motoarelor în unități imperiale (livre-forță × secundă), în timp ce software-ul de navigație al NASA le aștepta în unități metrice (newtoni × secundă), conform specificației de interfață. Eroarea s-a acumulat luni de zile pe traiectorie. Costul misiunii a fost de aproximativ 125 de milioane de dolari doar pentru sondă, iar al programului complet, mult mai mare.

![Foto 6 — Ilustrație a sondei Mars Climate Orbiter (NASA)](/images/sessions/masterclass-qa-manual/photos/qa_s1_mco.jpg)
<span class="image-caption">**Foto 6** — Reprezentare artistică a sondei Mars Climate Orbiter. Sursa: NASA/JPL/Corby Waste, Wikimedia Commons, licență domeniu public</span>

- **Eroarea:** Echipele nu au respectat aceeași convenție de unități din specificația de interfață.
- **Defectul:** Fișierul de date conținea valori în unitatea greșită.
- **Eșecul:** Traiectoria greșită și pierderea sondei.
- **Lecția pentru tester:** Multe defecte grave stau la interfața dintre sisteme sau dintre echipe. Un review al specificației de interfață (testare statică, Sesiunea 3) și un test de integrare cu date reale ar fi putut prinde problema. Anomaliile observate în timpul zborului au fost semnalate, dar nu tratate formal: comunicarea și escaladarea riscurilor sunt la fel de importante ca testele.

::: info 🧪 Exercițiu de reflexie
Alege unul dintre cele trei incidente și scrie un raport de bug fictiv, ca și cum ai fi fost testerul care l-a descoperit înainte de lansare. Include: titlul, pașii de reproducere, rezultatul obținut, rezultatul așteptat, severitatea, prioritatea și nivelul riscului (probabilitate × impact).
:::


<InteractiveChallenge id="qa-s1-3" />
