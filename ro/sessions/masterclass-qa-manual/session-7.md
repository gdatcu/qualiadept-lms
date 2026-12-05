# Sesiunea 7: GUI Testing – Testarea Interfeței Grafice

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-7.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
</div>

---

## Capitolul 1: Ce este GUI Testing și de ce contează prima impresie 🖼️

::: info 🧠 Perspectivă
Până acum am învățat să gândim ca niște detectivi (Sesiunea 1), să planificăm o campanie de testare (Sesiunea 2), să găsim defecte în documente înainte să existe cod (Sesiunea 3), să organizăm munca în Jira (Sesiunea 4) și să proiectăm teste inteligente cu tehnici blackbox și whitebox (Sesiunile 5 și 6). Începând cu Modulul 3, coborâm în straturile tehnice ale unei aplicații web. Prima oprire este stratul pe care îl vede toată lumea: interfața grafică. Este „vitrina” produsului, iar un utilizator își formează o părere despre aplicație în câteva secunde, adesea înainte să apese pe primul buton.
:::

### 1.1 Interfața grafică – locul unde produsul întâlnește omul

O interfață grafică (GUI – *Graphical User Interface*) este tot ceea ce utilizatorul vede și atinge: ferestre, butoane, câmpuri de text, meniuri, iconițe, mesaje de eroare, culori și fonturi. În spatele ei pot exista sute de servicii, baze de date și algoritmi sofisticați, dar pentru utilizatorul obișnuit **interfața este aplicația**. Dacă un buton este tăiat pe jumătate, dacă un mesaj de eroare apare în engleză într-o aplicație românească sau dacă textul alb pe fundal galben nu se poate citi, utilizatorul nu se gândește la „un defect de CSS”. Se gândește: „aplicația asta e făcută prost”.

Testarea GUI (*GUI testing*) este activitatea prin care verificăm că interfața grafică arată și se comportă conform cerințelor, a specificațiilor de design (machete Figma, ghiduri de stil) și a așteptărilor rezonabile ale utilizatorului. Ea acoperă două mari dimensiuni:

- **Dimensiunea vizuală (*look*)**: aliniere, spațiere, culori, fonturi, imagini, iconițe, consistență între pagini, afișare corectă pe ecrane de dimensiuni diferite.
- **Dimensiunea comportamentală a interfeței (*feel*)**: ce se întâmplă când dai click, când treci cu mouse-ul (*hover*), când navighezi cu tastatura, când un câmp este invalid, când o pagină se încarcă greu, când apare o fereastră modală.

> 💡 **Știai că?** Studiile de eye-tracking și cercetările despre percepția paginilor web arată că utilizatorii își formează o primă impresie vizuală despre un site într-un interval de ordinul a zecimi de secundă. Cifrele exacte diferă de la studiu la studiu, dar concluzia rămâne aceeași: aspectul vizual influențează încrederea înainte ca utilizatorul să citească un singur cuvânt.

### 1.2 UI, UX și GUI – trei termeni care se confundă des

În ședințe vei auzi des termenii UI, UX și GUI folosiți ca sinonime. Ca tester, merită să știi diferențele, pentru că ele îți spun ce fel de defect raportezi și cui îl adresezi.

| Termen | Ce înseamnă | Întrebarea-cheie | Exemplu de problemă |
|---|---|---|---|
| **GUI** | Interfața grafică propriu-zisă: elementele vizuale și controalele | „Arată și funcționează corect elementul?” | Butonul „Salvează” este suprapus peste câmpul de text |
| **UI** (*User Interface*) | Întregul mod de interacțiune (grafic, vocal, linie de comandă) | „Poate utilizatorul să comunice cu sistemul?” | Comanda vocală nu recunoaște diacriticele |
| **UX** (*User Experience*) | Experiența globală: ușurință, plăcere, eficiență, emoție | „Se simte bine utilizatorul folosind produsul?” | Formularul de concediu cere 14 câmpuri pentru o zi liberă |

Testarea GUI se ocupă în primul rând de primul rând din tabel, dar un tester bun observă și problemele de UX. Nu le raportează neapărat ca **defecte** (de multe ori nu încalcă nicio cerință), ci ca **observații sau sugestii de îmbunătățire**, în funcție de procesul echipei.

### 1.3 Ce verificăm, concret, într-o testare GUI

![Fig. 1 — Cele șase familii de verificări GUI](/images/sessions/masterclass-qa-manual/qa_s7/fig01_gui_checks.png)
<span class="image-caption">**Fig. 1** — Cele șase familii de verificări GUI:</span>

- **Layout și aliniere**: elementele sunt așezate pe grila corectă, distanțele sunt consistente, nimic nu se suprapune și nimic nu „iese” din container.
- **Conținut și text**: ortografie, diacritice, traduceri, trunchieri („Salv…”), texte placeholder uitate („Lorem ipsum”), formatare de dată și monedă.
- **Stil vizual**: culori, fonturi, dimensiuni, iconițe și imagini conforme cu ghidul de stil (*style guide*) și cu macheta.
- **Comportament UI**: stări ale controalelor (normal, hover, focus, apăsat, dezactivat), mesaje de validare, ferestre modale, notificări.
- **Responsive și compatibilitate**: afișare corectă pe desktop, tabletă și telefon, în Chrome, Firefox, Edge și Safari.
- **Accesibilitate**: contrast suficient, texte alternative pentru imagini, navigare cu tastatura, etichete pentru câmpuri.

Fiecare dintre aceste familii va avea propriul capitol sau subcapitol în sesiunea de azi. Le poți folosi și ca structură pentru o listă de verificare (*checklist*) pe care o reiei la fiecare release.

### 1.4 Unde se află testarea GUI în piramida testării

În Sesiunea 2 am discutat despre piramida testării: multe teste unitare la bază, mai puține teste de integrare/API la mijloc și relativ puține teste prin interfață în vârf. Testele GUI sunt în vârful piramidei din trei motive:

1. **Sunt cele mai lente**: trebuie să pornești aplicația, să încarci pagini, să aștepți animații.
2. **Sunt cele mai fragile**: o schimbare de design (un buton mutat cu 20 de pixeli) poate „strica” zeci de teste automate.
3. **Sunt cele mai scumpe de întreținut**, mai ales când sunt automatizate.

Asta nu înseamnă că sunt mai puțin importante. Înseamnă că trebuie **alese cu grijă**: verificăm prin GUI ce nu poate fi verificat altfel (aspectul, fluxurile critice de utilizator, accesibilitatea), iar logica de business o verificăm, când se poate, mai jos în piramidă, la nivel de API (Sesiunile 8–10) sau de bază de date (Sesiunile 11–14).

::: tip 💡 Analogia QualiAdept: „Vitrina și depozitul”
Imaginează-ți un magazin de haine. În depozit (backend-ul) stau mii de produse, sortate perfect, cu stocuri corecte și prețuri calculate impecabil. Dar clientul nu intră în depozit. El vede doar **vitrina** și **raftul**. Dacă manechinul din vitrină are o mânecă ruptă, dacă eticheta de preț este lipită peste mărime sau dacă lumina e atât de slabă încât nu distingi albastrul de negru, clientul pleacă, deși depozitul este perfect.

Testerul GUI este omul care verifică vitrina în fiecare dimineață, înainte de deschidere: aliniază manechinele, verifică etichetele, aprinde luminile și se asigură că un client în scaun cu rotile poate intra pe ușă.
:::

---

![Foto 1 — Primul mouse din istorie (1964), un prototip din lemn inventat de Douglas Engelbart](/images/sessions/masterclass-qa-manual/photos/qa_s7_mouse.jpg)
<span class="image-caption">**Foto 1** — Primul mouse din istorie (1964), un prototip din lemn inventat de Douglas Engelbart. A fost prezentat publicul larg în 1968, alături de ferestre și hiperlink-uri, și a deschis drumul interfețelor grafice de azi. Sursa: Kazuhisa OTSUBO, Wikimedia Commons, licență CC BY 2.0.</span>

### 1.5 Testare GUI manuală vs. automată

În acest curs ne concentrăm pe testarea **manuală**, dar este bine să știi cum arată peisajul complet:

| Abordare | Ce face bine | Limite | Instrumente tipice |
|---|---|---|---|
| **Testare manuală exploratorie** | Descoperă probleme neașteptate, judecă estetica și UX-ul | Lentă, greu de repetat identic | Ochiul testerului, DevTools, checklist |
| **Testare manuală pe bază de checklist** | Acoperire sistematică la fiecare release | Plictisitoare, risc de „orbire” | Excel, TestRail, Zephyr Scale |
| **Automatizare funcțională a UI** | Fluxuri repetitive, regresie rapidă | Fragilă la schimbări de design | Playwright, Selenium, Cypress |
| **Testare vizuală automată (*visual regression*)** | Compară capturi de ecran pixel cu pixel | Multe alarme false la conținut dinamic | Playwright screenshots, Percy, Applitools |
| **Audit automat de accesibilitate** | Găsește rapid problemele evidente | Detectează doar o parte din probleme | Lighthouse, axe DevTools, WAVE |

Indiferent de instrumente, **ochiul uman rămâne de neînlocuit** pentru întrebări de tipul „arată ciudat?”, „este clar?” sau „aș avea încredere să introduc aici datele cardului?”.

::: warning 🕵️ Ochiul de Tester: primele 60 de secunde pe o pagină nouă
Când primești o pagină nouă de testat (de exemplu ecranul **PIM → Add Employee** din OrangeHRM), nu începe imediat cu cazurile de test formale. Acordă-ți 60 de secunde de „privire de detectiv”:

- Micșorează și mărește fereastra browserului. Se rearanjează elementele firesc sau se suprapun?
- Apasă **Tab** de câteva ori. Vezi unde se află focusul? Ordinea are sens (de sus în jos, de la stânga la dreapta)?
- Caută cuvinte în altă limbă, texte trunchiate și diacritice înlocuite cu semne de întrebare („Pre?edinte”).
- Lasă un câmp obligatoriu gol și apasă „Save”. Mesajul de eroare apare lângă câmpul greșit sau undeva sus, fără context?
- Compară butoanele primare de pe pagina curentă cu cele de pe alte pagini. Au aceeași culoare, aceeași formă, același text („Save” vs. „Submit” vs. „OK”)?

În aceste 60 de secunde vei găsi adesea mai multe probleme vizuale decât în prima oră de testare scriptată.
:::

---

::: info 🧪 Exercițiu de reflexie
Deschide trei aplicații pe care le folosești zilnic (de exemplu aplicația băncii, un magazin online și un site de știri). Pentru fiecare, notează un lucru din interfață care îți inspiră încredere și un lucru care te deranjează. Încearcă apoi să încadrezi fiecare observație într-una dintre cele șase familii din Fig. 1. Vei observa că majoritatea „senzațiilor” tale despre o aplicație au o cauză vizuală concretă, pe care un tester o poate descrie și raporta.
:::

---

## Capitolul 2: Anatomia unei pagini web – HTML, CSS, JavaScript și DOM 🧱

::: info 🧠 Perspectivă
În IT Masterclass am văzut cum un browser primește fișiere de la un server și le transformă în pixeli pe ecran. Acum privim același proces cu ochii unui tester: ca să înțelegi *de ce* un buton este decalat sau un text este tăiat, trebuie să știi din ce este construită pagina. Nu trebuie să devii programator front-end, dar trebuie să poți „citi” structura unei pagini, la fel cum un inspector de clădiri nu toarnă betonul, dar știe să citească planurile.
:::

### 2.1 Cele trei limbaje ale unei pagini web

Orice pagină web modernă este construită, în esență, din trei straturi care colaborează:

![Fig. 2 — Cele trei straturi ale unei pagini web](/images/sessions/masterclass-qa-manual/qa_s7/fig02_layers.png)
<span class="image-caption">**Fig. 2** — Cele trei straturi ale unei pagini web:</span>

- **HTML (*HyperText Markup Language*) – structura**: spune *ce* există pe pagină: un titlu, un paragraf, un formular, un buton, o imagine. Este scheletul.
- **CSS (*Cascading Style Sheets*) – prezentarea**: spune *cum arată* elementele: culoare, font, dimensiune, poziție, spațiere, animații. Este pielea și hainele.
- **JavaScript – comportamentul**: spune *ce se întâmplă* când utilizatorul interacționează: validări, ferestre care apar, date încărcate fără reîncărcarea paginii. Sunt mușchii și sistemul nervos.

Pentru un tester, această separare este extrem de utilă în **diagnostic**. Un text care lipsește este de obicei o problemă de HTML sau de date. Un text care există, dar e invizibil (alb pe alb), este o problemă de CSS. Un buton care arată bine, dar nu face nimic la click, este de obicei o problemă de JavaScript sau de API.

![Foto 2 — Håkon Wium Lie, informaticianul norvegian care a propus în 1994 limbajul CSS, pe când lucra la CERN alături de Tim Berners-Lee](/images/sessions/masterclass-qa-manual/photos/qa_s7_hakon.jpg)
<span class="image-caption">**Foto 2** — Håkon Wium Lie, informaticianul norvegian care a propus în 1994 limbajul CSS, pe când lucra la CERN alături de Tim Berners-Lee. Separarea dintre structură (HTML) și prezentare (CSS) este una dintre cele mai utile idei pentru diagnosticul defectelor vizuale. Sursa: Martin Bekkelund / Friprog, Wikimedia Commons, licență CC BY-SA 2.0.</span>

### 2.2 HTML pe înțelesul testerului

HTML folosește **etichete** (*tags*) scrise între paranteze unghiulare. Majoritatea vin în perechi, cu o etichetă de deschidere și una de închidere. Iată un fragment simplificat dintr-un formular de autentificare, asemănător celui din OrangeHRM:

```html
<form id="login-form" class="login">
  <h1 class="title">Login</h1>
  <label for="username">Username</label>
  <input id="username" name="username" type="text" placeholder="Username" required>
  <label for="password">Password</label>
  <input id="password" name="password" type="password" placeholder="Password" required>
  <button type="submit" class="btn btn-primary">Login</button>
  <a href="/auth/requestPasswordResetCode">Forgot your password?</a>
</form>
```

Câteva noțiuni pe care le vei folosi zilnic:

- **Elementul** (*element*): o etichetă împreună cu conținutul ei, de exemplu `<button>Login</button>`.
- **Atributul** (*attribute*): o proprietate a elementului, scrisă în eticheta de deschidere: `id`, `class`, `type`, `placeholder`, `href`, `alt`, `disabled`.
- **`id`**: un identificator care ar trebui să fie **unic** pe pagină. Dacă găsești două elemente cu același `id`, ai găsit deja un defect (și o problemă viitoare pentru automatizare).
- **`class`**: o etichetă de stil care poate fi folosită de multe elemente. Butoanele principale au adesea clasa `btn-primary`.
- **Elementele semantice**: `header`, `nav`, `main`, `footer`, `button`, `label`. Ele spun browserului *și cititoarelor de ecran* ce rol are fiecare bucată din pagină.

::: warning 🕵️ Ochiul de Tester: semnele unui HTML „bolnav”
Nu trebuie să scrii HTML, dar câteva semne de alarmă se văd ușor în inspector:

- Un „buton” care este de fapt un `<div>` cu un eveniment de click. Arată ca un buton, dar nu poate fi accesat cu tastatura și nu este anunțat de cititorul de ecran.
- Câmpuri `<input>` fără `<label>` asociat. Când dai click pe text, focusul nu ajunge în câmp, iar persoanele nevăzătoare nu știu ce trebuie să introducă.
- Imagini `<img>` fără atribut `alt`.
- Același `id` folosit de mai multe ori (de exemplu `id="save"` pe trei butoane).
- Texte scrise direct în cod, deși aplicația este tradusă (de exemplu „Save” rămas în engleză în versiunea în română).
:::

---

![Foto 3 — Calculatorul NeXT pe care Tim Berners-Lee a scris, la CERN, primul browser web (WorldWideWeb, 1990) și pe care a rulat primul server web](/images/sessions/masterclass-qa-manual/photos/qa_s7_nextweb.jpg)
<span class="image-caption">**Foto 3** — Calculatorul NeXT pe care Tim Berners-Lee a scris, la CERN, primul browser web (WorldWideWeb, 1990) și pe care a rulat primul server web. Prima pagină web avea doar text și link-uri, fără CSS și fără JavaScript. Sursa: Coolcaesar, Wikimedia Commons, licență CC BY-SA 3.0.</span>

### 2.3 CSS: cascada, selectorii și specificitatea

CSS aplică stiluri elementelor HTML prin **reguli**. O regulă are un **selector** (cui îi aplicăm stilul) și un bloc de **declarații** (ce stil aplicăm):

```css
.btn-primary {
  background-color: #FF7B1D;   /* portocaliul OrangeHRM */
  color: #FFFFFF;
  font-size: 14px;
  padding: 8px 24px;
  border-radius: 20px;
}
```

Cuvântul „*cascading*” (în cascadă) este esențial: mai multe reguli pot încerca să stilizeze același element, iar browserul decide care câștigă după trei criterii, în ordine:

1. **Importanța și originea**: regulile marcate `!important` și stilurile utilizatorului pot avea prioritate.
2. **Specificitatea selectorului**: un selector de `id` (`#save`) bate un selector de clasă (`.btn`), care bate un selector de element (`button`).
3. **Ordinea în fișier**: la egalitate, câștigă regula scrisă mai târziu.

![Fig. 3 — Cascada CSS: cine câștigă atunci când două reguli se contrazic](/images/sessions/masterclass-qa-manual/qa_s7/fig03_cascade.png)
<span class="image-caption">**Fig. 3** — Cascada CSS: cine câștigă atunci când două reguli se contrazic:</span>

- **Stânga**: trei reguli încearcă să coloreze același buton.
- **Centru**: browserul calculează specificitatea fiecărui selector.
- **Dreapta**: câștigă regula cu specificitatea cea mai mare; celelalte apar **tăiate** în panoul *Styles* din DevTools.
- **Pentru tester**: când o culoare „nu se aplică”, panoul Styles îți arată exact ce regulă a suprascris-o. Informația este foarte valoroasă într-un bug report.

### 2.4 Modelul cutiei (Box Model) – cheia problemelor de spațiere

Pentru browser, **orice element este o cutie dreptunghiulară**, chiar și un cerc sau un text. Fiecare cutie are patru straturi concentrice:

![Fig. 4 — Modelul cutiei CSS (Box Model)](/images/sessions/masterclass-qa-manual/qa_s7/fig04_box_model.png)
<span class="image-caption">**Fig. 4** — Modelul cutiei CSS (Box Model):</span>

- **Content**: zona în care stă textul sau imaginea, cu lățimea (*width*) și înălțimea (*height*) proprii.
- **Padding**: spațiul interior dintre conținut și margine. De aici vine „aerul” din interiorul unui buton.
- **Border**: chenarul, cu grosime, stil și culoare.
- **Margin**: spațiul exterior, care distanțează elementul de vecinii lui.
- **În DevTools**: tab-ul *Computed* desenează exact această diagramă, cu valori în pixeli pentru elementul selectat.

Când un designer îți spune că „între label și câmp trebuie să fie 8 pixeli, nu 16”, răspunsul se află aproape întotdeauna în `margin` sau `padding`. Cu modelul cutiei deschis în DevTools, poți spune exact ce valoare are elementul și ce valoare ar trebui să aibă. Un bug report de tipul „distanța pare prea mare” devine unul precis: „`margin-bottom` al etichetei este 16px; macheta Figma cere 8px”.

::: tip 💡 Analogia QualiAdept: „Tabloul înrămat”
Gândește-te la un tablou expus într-o galerie. **Pânza pictată** este conținutul. **Paspartuul** alb din jurul ei este padding-ul. **Rama** de lemn este border-ul. **Distanța** dintre tablou și tabloul vecin de pe perete este margin-ul. Dacă tablourile par înghesuite, nu tai din pânză, ci reduci distanța de pe perete. Dacă pictura pare sufocată de ramă, mărești paspartuul. Așa gândește și un developer front-end, iar un tester care vorbește aceeași limbă primește remedieri mult mai rapide.
:::

---

### 2.5 DOM – pagina văzută ca un arbore viu

Când browserul citește HTML-ul, nu îl păstrează ca text. Îl transformă într-o structură de obiecte în memorie numită **DOM** (*Document Object Model*). DOM-ul este un **arbore**: fiecare element este un nod, iar nodurile au părinți, copii și frați.

![Fig. 5 — Arborele DOM al formularului de login](/images/sessions/masterclass-qa-manual/qa_s7/fig05_dom_tree.png)
<span class="image-caption">**Fig. 5** — Arborele DOM al formularului de login:</span>

- **Rădăcina** este documentul (`html`), cu cele două ramuri mari, `head` și `body`.
- **Formularul** este un nod părinte pentru etichete, câmpuri și buton.
- **Frunzele** sunt nodurile de text („Login”, „Username”).
- **JavaScript** poate adăuga, șterge sau modifica noduri **fără reîncărcarea paginii**. De aceea, codul sursă inițial (*View Page Source*) poate fi diferit de ce vezi în tab-ul *Elements* din DevTools, care arată DOM-ul curent.

Distincția dintre **codul sursă** și **DOM-ul curent** este foarte importantă pentru tester. Dacă un mesaj de eroare apare după ce apeși un buton, nu îl vei găsi în *View Page Source*, pentru că a fost adăugat de JavaScript în DOM. Îl găsești în tab-ul *Elements*, care arată mereu starea de acum a paginii.

![Foto 4 — Brendan Eich, creatorul limbajului JavaScript (1995)](/images/sessions/masterclass-qa-manual/photos/qa_s7_eich.jpg)
<span class="image-caption">**Foto 4** — Brendan Eich, creatorul limbajului JavaScript (1995). Prima versiune a limbajului a fost scrisă în aproximativ zece zile, pentru browserul Netscape Navigator. Astăzi, JavaScript modifică DOM-ul aproape oricărei pagini web pe care o testezi. Sursa: Martin Kliehm, Wikimedia Commons, licență CC BY-SA 2.0.</span>

### 2.6 De la cod la pixeli: cum desenează browserul pagina

Ca să înțelegi de ce unele defecte apar doar uneori (de exemplu un text care „sare” la încărcare), merită să cunoști pe scurt etapele prin care trece browserul:

1. **Parsare HTML → DOM**: browserul construiește arborele de elemente.
2. **Parsare CSS → CSSOM**: construiește și arborele de stiluri.
3. **Render tree**: combină cele două și păstrează doar elementele vizibile (cele cu `display: none` dispar aici).
4. **Layout (reflow)**: calculează poziția și dimensiunea fiecărei cutii.
5. **Paint și compunere**: desenează pixelii, strat cu strat.

Când JavaScript modifică DOM-ul sau când se încarcă târziu un font ori o imagine fără dimensiuni declarate, browserul refăce layout-ul, iar elementele se pot muta sub ochii utilizatorului. Acest fenomen se numește **Layout Shift**. Dacă vrei să apeși pe „Anulează” și, într-o fracțiune de secundă, butonul se mută și apeși pe „Confirmă plata”, ai întâlnit un defect GUI real și periculos. Google măsoară acest fenomen prin indicatorul **CLS** (*Cumulative Layout Shift*), raportat inclusiv de Lighthouse.

![Foto 5 — Xerox Alto (1973), expus la Computer History Museum din California: unul dintre primele computere cu interfață grafică, ferestre și mouse](/images/sessions/masterclass-qa-manual/photos/qa_s7_alto.jpg)
<span class="image-caption">**Foto 5** — Xerox Alto (1973), expus la Computer History Museum din California: unul dintre primele computere cu interfață grafică, ferestre și mouse. Ideile lui au inspirat ulterior Apple Macintosh și Microsoft Windows. Sursa: Don DeBold, Wikimedia Commons, licență CC BY 2.0.</span>

::: info 🧪 Exercițiu de reflexie
Deschide pagina de login OrangeHRM (`https://opensource-demo.orangehrmlive.com`). Dă click dreapta pe butonul **Login** și alege **Inspect** (Inspectează). Răspunde la întrebări: ce element HTML este butonul? Ce clase are? Ce culoare de fundal îi aplică CSS-ul și din ce regulă provine? Ce valori de padding vezi în diagrama box model din tab-ul *Computed*? Notează răspunsurile. În capitolul 4 le vei folosi pentru a scrie primul tău bug report „cu dovezi din DOM”.
:::

---


<InteractiveChallenge id="qa-s7-1" />

## Capitolul 3: Verificările vizuale – aliniere, tipografie, culori și responsive 🎨

::: info 🧠 Perspectivă
Acum că știm din ce este construită o pagină, putem testa sistematic aspectul ei. În Sesiunea 5 am învățat să împărțim datele de intrare în clase de echivalență și să testăm la limite. Surprinzător, aceleași idei funcționează și aici: lățimea ecranului are „clase” (telefon, tabletă, desktop) și „limite” (breakpoint-urile), iar lungimea unui text are și ea valori-limită la care interfața se poate „rupe”.
:::

### 3.1 Grila, alinierea și ritmul vizual

Designerii lucrează aproape întotdeauna pe o **grilă** (*grid*): coloane invizibile, distanțe standardizate (de exemplu multipli de 4 sau 8 pixeli) și margini fixe. Când implementarea respectă grila, pagina pare „ordonată”, chiar dacă utilizatorul nu știe de ce. Când nu o respectă, pagina pare „ciudată”, chiar dacă utilizatorul nu poate spune ce anume îl deranjează.

![Fig. 6 — Grila de 8 pixeli și cele mai frecvente defecte de aliniere](/images/sessions/masterclass-qa-manual/qa_s7/fig06_grid_alignment.png)
<span class="image-caption">**Fig. 6** — Grila de 8 pixeli și cele mai frecvente defecte de aliniere:</span>

- **Stânga – corect**: etichetele și câmpurile încep pe aceeași linie verticală, iar distanțele dintre rânduri sunt egale (16px).
- **Dreapta – defecte tipice**: un câmp decalat cu câțiva pixeli, distanțe inegale între rânduri, un buton care nu se aliniază cu marginea câmpurilor și un text care depășește containerul.
- **Regula de aur**: compară întotdeauna implementarea cu **macheta oficială** (Figma, Adobe XD). „Mi se pare urât” nu este un defect. „Diferă de machetă cu 12px” este.

Verificări concrete de aliniere și spațiere:

- Etichetele și câmpurile sunt aliniate consecvent (toate la stânga sau toate deasupra câmpului).
- Distanțele verticale dintre secțiuni sunt egale și respectă scala din ghidul de stil.
- Butoanele unui grup au aceeași înălțime și sunt aliniate pe aceeași linie de bază.
- Coloanele tabelelor sunt aliniate corect: textul la stânga, numerele la dreapta, ca să poată fi comparate ușor.
- Iconițele sunt centrate vertical față de textul de lângă ele.
- Nimic nu iese din container (*overflow*) și nu apare bara de derulare orizontală pe desktop.

> 💡 **Știai că?** În DevTools poți afișa grila CSS a unei pagini: în tab-ul *Elements*, lângă elementele care folosesc `display: grid` sau `display: flex` apare o mică insignă **grid** sau **flex**. Un click pe ea suprapune liniile grilei peste pagină. Este cel mai rapid mod de a vedea dacă un element este „în afara rândului”.

### 3.2 Tipografia: fonturi, dimensiuni, diacritice și texte lungi

Tipografia este mai mult decât alegerea fontului. Pentru tester, verificările tipografice includ:

- **Familia de font**: este cea din ghidul de stil? Când fontul web nu se încarcă, browserul folosește un font de rezervă (*fallback*), de obicei Arial sau Times New Roman. Diferența se vede imediat.
- **Ierarhia**: titlurile de pagină, subtitlurile și textul de bază au dimensiuni și grosimi clar diferite și consecvente între pagini.
- **Diacriticele românești**: „ș” și „ț” corecte (cu virgulă dedesubt), nu „ş” și „ţ” (cu sedilă), și nici semne de întrebare sau pătrățele (□). Pătrățelele apar când fontul nu conține caracterul respectiv.
- **Lungimea textelor**: interfața trebuie să reziste la texte reale, nu doar la cele din machetă.

::: warning 🕵️ Ochiul de Tester: testarea la limită a textelor
Aplică ideile de **Boundary Value Analysis** din Sesiunea 5 pe texte:

- Introdu un nume de angajat foarte lung în OrangeHRM (de exemplu „Maria-Magdalena Constantinescu-Dumitrescu-Popovici”). Ce se întâmplă în lista de angajați, în antetul profilului și în meniul utilizatorului? Se taie textul elegant, cu „…”, sau iese din chenar?
- Introdu un nume dintr-o singură literă („A”). Arată ciudat cardul profilului?
- Folosește caractere speciale și diacritice: „Ștefănescu Țuțu”, „O’Brien”, „Zoë”. Se afișează corect peste tot, inclusiv în PDF-urile și e-mailurile generate?
- Schimbă limba interfeței în germană, dacă aplicația o permite. Textele germane sunt, în medie, vizibil mai lungi decât cele englezești, iar butoanele care arătau perfect în engleză se pot „sparge” pe două rânduri.

Un truc foarte util: în DevTools poți edita direct textul oricărui element (dublu click pe text în tab-ul *Elements*). Așa testezi un text lung **fără să modifici date reale** în aplicație.
:::

---

### 3.3 Culorile și contrastul

Culorile au trei roluri în interfață: **identitatea de brand** (portocaliul OrangeHRM), **semnificația** (roșu pentru eroare, verde pentru succes, galben pentru avertizare) și **lizibilitatea**. Pentru fiecare rol există verificări diferite:

| Rol | Ce verificăm | Exemplu de defect |
|---|---|---|
| Brand | Codurile exacte de culoare (HEX/RGB) din ghidul de stil | Butonul principal este `#FF7B1C` în loc de `#FF7B1D` pe o singură pagină |
| Semnificație | Culorile de stare sunt folosite consecvent | Un mesaj de succes apare cu roșu |
| Lizibilitate | Contrastul dintre text și fundal | Text gri deschis pe fundal alb, greu de citit |

Contrastul se măsoară matematic, ca **raport de contrast** (*contrast ratio*) între luminanța textului și luminanța fundalului, de la 1:1 (aceeași culoare) până la 21:1 (negru pe alb).

![Fig. 7 — Scala raportului de contrast și pragurile WCAG](/images/sessions/masterclass-qa-manual/qa_s7/fig07_contrast.png)
<span class="image-caption">**Fig. 7** — Scala raportului de contrast și pragurile WCAG:</span>

- **Sub 3:1**: insuficient pentru orice fel de text.
- **3:1**: minimul nivelului AA pentru **text mare** (aproximativ 24px normal sau 18,66px bold) și pentru componente grafice, cum ar fi chenarele câmpurilor sau iconițele.
- **4,5:1**: minimul nivelului AA pentru **text normal**. Acesta este pragul pe care îl verifici cel mai des.
- **7:1**: nivelul AAA, recomandat pentru text normal.
- **În DevTools**: când dai click pe pătrățelul de culoare din panoul Styles, selectorul de culoare afișează direct raportul de contrast și bifează pragurile AA și AAA.

> 💡 **Știai că?** Aproximativ 1 din 12 bărbați și aproximativ 1 din 200 de femei au o formă de deficiență de vedere a culorilor (daltonism), cel mai des pe axa roșu–verde. De aceea, o regulă de bază a designului accesibil spune că **culoarea nu trebuie să fie singurul mijloc de a transmite o informație**. Un câmp invalid ar trebui marcat cu roșu, dar și cu o iconiță și un mesaj text.

![Foto 6 — Planșa nr](/images/sessions/masterclass-qa-manual/photos/qa_s7_ishihara.jpg)
<span class="image-caption">**Foto 6** — Planșa nr. 9 din testul Ishihara (1917), folosit pentru depistarea deficiențelor de vedere a culorilor. Persoanele cu vedere tipică a culorilor citesc numărul 74, iar multe persoane cu daltonism roșu–verde citesc 21 sau nu văd niciun număr. Sursa: Shinobu Ishihara, Wikimedia Commons, domeniu public.</span>

### 3.4 Imagini și iconițe

Verificările pentru imagini sunt adesea neglijate, deși defectele se văd imediat:

- **Imagini lipsă**: iconița de „imagine ruptă” sau un spațiu gol. În tab-ul *Network* din DevTools vei vedea cererea către imagine cu cod **404**.
- **Imagini deformate**: proporțiile nu sunt păstrate (fotografia de profil a unui angajat apare „turtită”).
- **Rezoluție**: imagini neclare pe ecranele de înaltă densitate (Retina, 4K), unde lipsesc variantele @2x.
- **Greutate**: o fotografie de 8 MB pe pagina de start încetinește încărcarea, mai ales pe telefon.
- **Text alternativ**: atributul `alt` există și descrie imaginea.
- **Consistența iconițelor**: același set de iconițe peste tot, cu aceeași grosime a liniilor și aceeași dimensiune.

![Foto 7 — Fotografie macro a unui ecran LCD: fiecare pixel este format din trei subpixeli, roșu, verde și albastru](/images/sessions/masterclass-qa-manual/photos/qa_s7_lcd.jpg)
<span class="image-caption">**Foto 7** — Fotografie macro a unui ecran LCD: fiecare pixel este format din trei subpixeli, roșu, verde și albastru. Toate culorile pe care le verifici în interfață, inclusiv contrastul textului, sunt combinații ale acestor trei intensități. Sursa: Politelyinsulting, Wikimedia Commons, licență CC BY-SA 3.0.</span>

### 3.5 Responsive design: breakpoint-uri și clase de ecrane

O aplicație web modernă trebuie să funcționeze pe ecrane foarte diferite, de la un telefon de 360px lățime până la un monitor ultrawide de 3440px. Tehnica prin care pagina se adaptează se numește **responsive design** și se bazează pe **media queries** în CSS: reguli care se aplică doar peste sau sub o anumită lățime, numită **breakpoint**.

![Fig. 8 — Breakpoint-uri tipice și testarea la limite](/images/sessions/masterclass-qa-manual/qa_s7/fig08_breakpoints.png)
<span class="image-caption">**Fig. 8** — Breakpoint-uri tipice și testarea la limite:</span>

- **Clasele de echivalență**: telefon (sub 768px), tabletă (768–1023px), desktop (1024px și peste). Valorile exacte diferă de la proiect la proiect și trebuie luate din specificație.
- **Valorile-limită**: pentru fiecare breakpoint testăm lățimea exactă, lățimea cu un pixel mai mică și lățimea cu un pixel mai mare (767, 768, 769).
- **Ce se schimbă la breakpoint**: meniul devine „hamburger”, coloanele se așază una sub alta, tabelele devin derulabile sau se transformă în carduri.
- **Orientarea**: aceeași tabletă în portret și în peisaj reprezintă două clase de ecran diferite.

În DevTools, **Device Toolbar** (Ctrl+Shift+M pe Windows, Cmd+Shift+M pe macOS) îți permite să simulezi orice lățime și dispozitive predefinite. Simularea este foarte bună pentru layout, dar **nu înlocuiește complet** testarea pe un telefon real. Fonturile, comportamentul tastaturii virtuale, gesturile și performanța pot diferi.

::: tip 💡 Analogia QualiAdept: „Mobila care se pliază”
Un apartament mic folosește mobilă multifuncțională: canapeaua devine pat, masa se pliază pe perete, dulapul are uși glisante. Un design responsive face același lucru cu interfața. Testerul este persoana care verifică fiecare transformare: că patul se deschide complet, că nu rămâne prins un picior al mesei și că dulapul se închide și în poziția „pat”. Nu ajunge să verifici camera doar în configurația de zi.
:::

---

### 3.6 Compatibilitate cross-browser

Deși browserele moderne respectă standardele mult mai bine decât acum 15 ani, încă există diferențe de afișare a formularelor, a fonturilor, a controalelor native (calendare, liste derulante) și a funcțiilor CSS recente. Câteva reguli practice:

- Stabilește împreună cu echipa o **matrice de compatibilitate** în Planul de Testare (Sesiunea 2), pe baza statisticilor reale de utilizare ale produsului.
- Testează complet în browserul principal și fă un **test de fum** (*smoke test*) vizual în celelalte.
- Acordă atenție specială lui **Safari pe iOS**: pe iPhone, toate browserele folosesc motorul WebKit, deci un defect Safari afectează practic toți utilizatorii de iPhone.
- Notează întotdeauna **browserul, versiunea, sistemul de operare și rezoluția** în bug report.

| Browser | Motor de randare | Observații pentru tester |
|---|---|---|
| Google Chrome | Blink | Cea mai mare cotă de piață; DevTools de referință |
| Microsoft Edge | Blink | Similar cu Chrome; diferențe la setările de companie |
| Mozilla Firefox | Gecko | Diferențe la formulare, fonturi și unele funcții CSS |
| Apple Safari | WebKit | Diferențe frecvente la date, input-uri și poziționare |

::: info 🧪 Exercițiu de reflexie
Alege pagina **Dashboard** din OrangeHRM și verifică-o la 1440px, 1024px, 768px și 375px lățime, folosind Device Toolbar. Pentru fiecare lățime notează ce se schimbă (meniul, widget-urile, graficele) și dacă apare ceva neașteptat: texte suprapuse, bare de derulare orizontale, butoane imposibil de apăsat. La final, formulează o observație ca pe un bug report, cu lățimea exactă la care apare problema.
:::

---

## Capitolul 4: Inspect Element și DevTools – laboratorul testerului 🔬

::: info 🧠 Perspectivă
Un detectiv fără lupă este doar un om curios. Instrumentele pentru dezvoltatori din browser (DevTools) sunt lupa, trusa de amprente și laboratorul de analiză ale testerului web. Ele există gratuit în orice browser modern și transformă o observație vagă („pagina arată ciudat”) într-o dovadă precisă („elementul `#employee-name` are `overflow: hidden` și lățime fixă de 120px”). Tot aici vom face și primul contact cu tab-ul *Network*, pe care îl vom folosi intens în sesiunile de API.
:::

### 4.1 Cum deschizi DevTools

| Acțiune | Windows / Linux | macOS |
|---|---|---|
| Deschide sau închide DevTools | F12 sau Ctrl+Shift+I | Cmd+Option+I |
| Modul de inspectare (selectează un element de pe pagină) | Ctrl+Shift+C | Cmd+Shift+C |
| Deschide direct Console | Ctrl+Shift+J | Cmd+Option+J |
| Device Toolbar (responsive) | Ctrl+Shift+M | Cmd+Shift+M |
| Paleta de comenzi DevTools | Ctrl+Shift+P | Cmd+Shift+P |

Cel mai simplu drum rămâne **click dreapta pe element → Inspect** (Inspectează). DevTools se deschide direct cu elementul selectat în arborele DOM.

![Fig. 9 — Harta DevTools pentru testerul GUI](/images/sessions/masterclass-qa-manual/qa_s7/fig09_devtools_map.png)
<span class="image-caption">**Fig. 9** — Harta DevTools pentru testerul GUI:</span>

- **Elements**: arborele DOM curent. Aici vezi și editezi HTML-ul și atributele în timp real.
- **Styles și Computed**: regulile CSS aplicate elementului selectat, regulile suprascrise (tăiate) și valorile finale calculate, inclusiv box model.
- **Console**: mesaje de eroare JavaScript și locul în care poți rula comenzi mici de verificare.
- **Network**: toate cererile făcute de pagină (HTML, CSS, imagini, apeluri API), cu cod de stare, durată și dimensiune.
- **Lighthouse**: audit automat de performanță, accesibilitate, bune practici și SEO.
- **Application**: cookie-uri și date stocate local (le vom folosi mai mult în sesiunile de API).

### 4.2 Tab-ul Elements: citirea și modificarea DOM-ului

În tab-ul Elements poți face, fără să afectezi serverul sau alți utilizatori:

- **Schimbarea textului** unui element (dublu click pe text), pentru testarea textelor lungi.
- **Adăugarea sau ștergerea unei clase** (`.cls` în panoul Styles), pentru a vedea cum ar arăta elementul în altă stare.
- **Forțarea stărilor** `:hover`, `:focus`, `:active`, `:visited` (butonul `:hov` din panoul Styles). Așa verifici cum arată un buton când are focus, fără să te lupți cu mouse-ul.
- **Ascunderea unui element** (tasta H pe nodul selectat), pentru a vedea ce se află dedesubt.
- **Ștergerea unui nod** (tasta Delete). Este util, de exemplu, ca să scoți temporar un banner de cookie-uri care acoperă exact zona de testat.

> 💡 **Știai că?** Toate modificările făcute în DevTools sunt **locale și temporare**. Ele dispar la reîncărcarea paginii. De aceea, DevTools este un loc sigur pentru experimente. Tot de aceea nu poți „repara” un defect din DevTools: doar îl demonstrezi. Ca bonus, o captură de ecran cu „așa ar trebui să arate” (după o modificare în DevTools) îl ajută enorm pe developer.

### 4.3 Panoul Styles: de unde vine fiecare pixel

Când selectezi un element, panoul Styles îți arată **toate regulile CSS** care se aplică, în ordinea priorității, și fișierul și linia din care vine fiecare regulă (de exemplu `app.css:1534`). Regulile suprascrise apar tăiate. O proprietate cu semn de avertizare galben este invalidă sau nu are efect în contextul respectiv.

Un exemplu tipic: macheta cere ca titlul „Add Employee” să fie de 18px, dar în aplicație este de 16px. În Styles vezi că `.oxd-text--h6 { font-size: 18px }` este tăiat, iar o regulă mai specifică, `.orangehrm-main-title { font-size: 16px }`, a câștigat. Bug report-ul tău devine imediat util: developerul știe exact ce regulă trebuie modificată.

### 4.4 Console: erori ascunse și verificări rapide

Multe defecte GUI au o cauză JavaScript invizibilă pentru utilizator. Deschide Console la începutul fiecărei sesiuni de testare și urmărește mesajele roșii (*errors*) și galbene (*warnings*). O eroare de tipul `Uncaught TypeError: Cannot read properties of undefined` care apare când apeși un buton este o dovadă excelentă pentru bug report.

Console îți permite și verificări rapide, cu interogări simple pe DOM. Nu trebuie să știi programare ca să folosești câteva rețete:

```javascript
// Câte imagini nu au text alternativ?
document.querySelectorAll('img:not([alt])').length

// Există id-uri duplicate pe pagină?
[...document.querySelectorAll('[id]')]
  .map(e => e.id)
  .filter((id, i, all) => all.indexOf(id) !== i)

// Ce câmpuri de formular nu au etichetă asociată?
[...document.querySelectorAll('input:not([type=hidden])')]
  .filter(i => !i.labels || i.labels.length === 0)
  .map(i => i.name || i.id)

// Ce font folosește efectiv titlul paginii?
getComputedStyle(document.querySelector('h6')).fontFamily
```

::: warning 🕵️ Ochiul de Tester: Network pentru defectele „vizuale” care nu sunt vizuale
Uneori, un defect care pare de interfață vine de fapt din backend. Exemplu: în OrangeHRM, lista de angajați afișează „No Records Found”, deși știi că există angajați. Înainte să raportezi un defect GUI, deschide tab-ul **Network**, reîncarcă lista și caută cererea către API (de obicei un URL care conține `/api/`). Dacă cererea întoarce **500 Internal Server Error**, problema este pe server, nu în interfață. Dacă întoarce **200 OK** cu o listă de angajați, dar interfața afișează „No Records Found”, problema este în front-end. Diferența îți spune cui trimiți defectul. Este o primă introducere în lumea API-urilor, pe care o explorăm în Sesiunea 8.
:::

---

### 4.5 Lighthouse: un audit automat în 60 de secunde

Lighthouse este integrat în Chrome DevTools și generează un raport cu scoruri de la 0 la 100 pentru patru categorii: **Performance**, **Accessibility**, **Best Practices** și **SEO**. Pentru testerul GUI, cele mai utile secțiuni sunt:

- **Accessibility**: lipsa textelor alternative, contrast insuficient, câmpuri fără etichete, ordine greșită a titlurilor.
- **Performance**: indicatori precum LCP (cât durează până se afișează elementul principal) și CLS (cât de mult „sare” pagina în timpul încărcării).
- **Best Practices**: erori în Console, imagini afișate la rezoluție greșită, biblioteci cu vulnerabilități cunoscute.

Tratează scorul Lighthouse ca pe un **termometru**, nu ca pe un diagnostic complet. Un scor de accesibilitate de 100 nu garantează că pagina este accesibilă. Înseamnă doar că verificările automate nu au găsit probleme. Verificările automate acoperă doar o parte din criterii. Restul cer judecată umană.

### 4.6 De la observație la bug report cu dovezi

![Fig. 10 — Fluxul de investigare a unui defect vizual](/images/sessions/masterclass-qa-manual/qa_s7/fig10_investigation_flow.png)
<span class="image-caption">**Fig. 10** — Fluxul de investigare a unui defect vizual:</span>

- **1. Observă**: compară ce vezi cu macheta sau cu cerința.
- **2. Reproduce**: notează lățimea ecranului, browserul și datele folosite. Verifică dacă problema apare constant.
- **3. Inspectează**: identifică elementul în DOM și regula CSS responsabilă.
- **4. Verifică Console și Network**: există o eroare JavaScript sau o cerere eșuată?
- **5. Documentează**: captură de ecran adnotată, valoarea actuală vs. valoarea așteptată, selectorul elementului.
- **6. Raportează**: în Jira, cu severitate și prioritate corecte (Sesiunea 4).

Un bug report GUI de calitate, scris în Jira:

| Câmp | Conținut |
|---|---|
| **Titlu** | [PIM][Add Employee] Butonul „Save” se suprapune peste câmpul „Employee Id” la lățimea de 768px |
| **Mediu** | Chrome 131, Windows 11, rezoluție 768×1024 (Device Toolbar – iPad Mini), build 5.7.0-rc2 |
| **Pași de reproducere** | 1. Autentificare ca Admin. 2. PIM → Add Employee. 3. Setează lățimea ferestrei la 768px. |
| **Rezultat actual** | Butonul „Save” acoperă jumătatea din dreapta a câmpului „Employee Id”; câmpul nu poate fi selectat cu mouse-ul |
| **Rezultat așteptat** | Conform machetei (Figma, ecranul „Add Employee – Tablet”), butoanele se așază sub formular, cu 24px distanță |
| **Dovezi** | Captură adnotată; elementul `button.oxd-button--secondary` are `position: absolute; right: 0`. La 767px și 769px defectul nu apare. |
| **Severitate / Prioritate** | Major / Medium (fluxul de adăugare angajat este blocat pe tabletă, dar există alternativa pe desktop) |

Observă cum **valorile-limită** (767px și 769px) din câmpul „Dovezi” îi arată developerului că defectul este legat exact de breakpoint-ul de 768px. Este Boundary Value Analysis aplicată în practică.

::: info 🧪 Exercițiu de reflexie
Folosind rețetele din 4.4, rulează în Console pe pagina de login OrangeHRM interogările pentru imagini fără `alt` și pentru câmpuri fără etichetă. Rulează apoi un audit Lighthouse doar pe categoria Accessibility. Compară rezultatele: au găsit cele două metode aceleași probleme? Ce a găsit doar una dintre ele? Formulează din rezultat un bug report complet, cu toate câmpurile din tabelul de mai sus.
:::

---

## Capitolul 5: Accesibilitatea – interfețe pentru toți oamenii ♿

::: info 🧠 Perspectivă
În Sesiunea 1 am spus că testarea înseamnă să reprezinți vocea utilizatorului. Accesibilitatea ne obligă să ne întrebăm: *care* utilizator? Pe lângă utilizatorul ideal cu ochi perfecți, mouse și ecran mare, există oameni nevăzători care folosesc cititoare de ecran, persoane cu daltonism, utilizatori care navighează doar cu tastatura din cauza unei dizabilități motorii, persoane în vârstă cu vedere slabă și oameni care folosesc telefonul cu o singură mână, în soare. O interfață accesibilă este, aproape întotdeauna, o interfață mai bună pentru toată lumea.
:::

### 5.1 De ce accesibilitatea nu mai este opțională

Accesibilitatea digitală (*accessibility*, prescurtat adesea **a11y**, pentru că între „a” și „y” sunt 11 litere) a devenit, pe lângă o obligație morală, și o obligație legală în tot mai multe țări:

- În Uniunea Europeană, **Actul European privind Accesibilitatea** (*European Accessibility Act*, Directiva (UE) 2019/882) se aplică din **28 iunie 2025** pentru multe produse și servicii digitale: comerț electronic, servicii bancare, transport, cărți electronice și altele. Statele membre, inclusiv România, l-au transpus în legislația națională.
- Instituțiile publice din UE au obligații similare încă din 2018–2021, prin Directiva privind accesibilitatea site-urilor web ale organismelor din sectorul public (Directiva (UE) 2016/2102).
- Standardul tehnic de referință folosit de aceste reglementări este **WCAG** (*Web Content Accessibility Guidelines*), publicat de W3C. Versiunea curentă este **WCAG 2.2** (octombrie 2023).

> 💡 **Știai că?** Conform estimărilor Organizației Mondiale a Sănătății, aproximativ 1,3 miliarde de oameni, adică cam 1 din 6 locuitori ai planetei, trăiesc cu o formă semnificativă de dizabilitate. Pentru un produs digital, asta înseamnă un segment uriaș de utilizatori, nu un „caz-limită”.

### 5.2 Cele patru principii WCAG: POUR

![Fig. 11 — Principiile WCAG (POUR) și exemple de verificări](/images/sessions/masterclass-qa-manual/qa_s7/fig11_pour.png)
<span class="image-caption">**Fig. 11** — Principiile WCAG (POUR) și exemple de verificări:</span>

- **Perceptibil (*Perceivable*)**: informația poate fi percepută prin cel puțin un simț: text alternativ pentru imagini, subtitrări pentru video, contrast suficient.
- **Operabil (*Operable*)**: interfața poate fi folosită fără mouse: totul este accesibil cu tastatura, focusul este vizibil, nu există capcane de tastatură, iar utilizatorul are timp suficient.
- **Inteligibil (*Understandable*)**: textele sunt clare, limba paginii este declarată, comportamentul este previzibil, iar erorile sunt explicate și ușor de corectat.
- **Robust**: codul este suficient de corect și de semantic ca să fie interpretat de tehnologii asistive diverse, cum ar fi cititoarele de ecran și afișajele Braille.

Fiecare principiu conține **criterii de succes** (*success criteria*), clasificate pe trei niveluri: **A** (minimul), **AA** (nivelul cerut de obicei de lege și de contracte) și **AAA** (nivelul cel mai înalt). Ca tester, vei verifica de obicei conformitatea cu **WCAG 2.2 nivel AA**.

### 5.3 Testul tastaturii – cel mai simplu și cel mai revelator test

Lasă mouse-ul deoparte și încearcă să parcurgi un flux complet doar cu tastatura:

| Tastă | Ce ar trebui să facă |
|---|---|
| **Tab** | Mută focusul la următorul element interactiv (link, buton, câmp) |
| **Shift+Tab** | Mută focusul înapoi |
| **Enter** | Activează un link sau un buton |
| **Space** | Activează un buton sau bifează o căsuță |
| **Săgeți** | Navighează în liste derulante, butoane radio, meniuri și calendare |
| **Escape** | Închide o fereastră modală sau un meniu deschis |

Verificări de bază pentru testul tastaturii:

- **Focus vizibil**: în orice moment se vede clar ce element are focusul (de obicei un contur). Un CSS de tipul `outline: none` fără alternativă este un defect de accesibilitate.
- **Ordine logică**: focusul urmează ordinea vizuală a paginii.
- **Fără capcane**: poți ieși din orice componentă (de exemplu dintr-un editor de text sau dintr-un calendar) cu tastatura.
- **Ferestrele modale** primesc focusul când se deschid și îl returnează elementului care le-a deschis când se închid.
- **Link-ul „Sari la conținut”** (*Skip to content*) există pe paginile cu meniuri lungi.

::: warning 🕵️ Ochiul de Tester: formularul „Add Employee” doar cu tastatura
În OrangeHRM, deschide **PIM → Add Employee** și completează un angajat nou **fără mouse**:

1. Ajunge focusul în câmpul „First Name” în câțiva pași de Tab, sau trebuie să treci prin zeci de link-uri din meniu?
2. Poți activa comutatorul „Create Login Details” cu Space?
3. Poți încărca fotografia de profil folosind doar tastatura?
4. După „Save”, mesajul de succes (*toast*) este anunțat de cititorul de ecran sau dispare fără ca un utilizator nevăzător să știe că a reușit?

Fiecare „nu” este un defect de accesibilitate raportabil, cu referință la criteriul WCAG încălcat (de exemplu **2.1.1 Keyboard** sau **2.4.7 Focus Visible**).
:::

---

![Foto 8 — Un comutator mecanic de tastatură, desfăcut](/images/sessions/masterclass-qa-manual/photos/qa_s7_keyswitch.jpg)
<span class="image-caption">**Foto 8** — Un comutator mecanic de tastatură, desfăcut. Pentru mulți utilizatori cu dizabilități motorii sau vizuale, tastatura este singurul mod de a folosi o aplicație. De aceea, testul tastaturii este primul test de accesibilitate. Sursa: Multicherry, Wikimedia Commons, licență CC BY-SA 4.0.</span>

### 5.4 Cititoarele de ecran și importanța semanticii

Persoanele nevăzătoare folosesc **cititoare de ecran** (*screen readers*), programe care transformă interfața în vorbire sintetizată sau în text Braille. Cele mai cunoscute sunt **NVDA** (gratuit, Windows), **JAWS** (comercial, Windows), **VoiceOver** (integrat în macOS și iOS) și **TalkBack** (Android).

Cititorul de ecran nu „vede” pagina. El citește **arborele de accesibilitate** (*accessibility tree*), construit de browser din DOM. De aceea, semantica HTML din capitolul 2 contează enorm:

| Cod | Ce anunță cititorul de ecran |
|---|---|
| `<button>Salvează</button>` | „Salvează, buton” |
| `<div class="btn" onclick="save()">Salvează</div>` | „Salvează” (nu știe că e un buton și nu îl poate activa ușor) |
| `<img src="avatar.png" alt="Fotografia Mariei Popescu">` | „Fotografia Mariei Popescu, imagine” |
| `<img src="avatar.png">` | „avatar.png, imagine” sau nimic |
| `<label for="email">E-mail</label><input id="email">` | „E-mail, câmp de editare” |
| `<input placeholder="E-mail">` (fără label) | Uneori „câmp de editare” fără nume |

În Chrome DevTools, tab-ul **Elements** are un panou **Accessibility** care arată pentru elementul selectat numele, rolul și proprietățile accesibile, exact cum le „vede” cititorul de ecran.

![Foto 9 — Un afișaj Braille reîmprospătabil (refreshable Braille display), așezat sub tastatura unui computer](/images/sessions/masterclass-qa-manual/photos/qa_s7_braille.jpg)
<span class="image-caption">**Foto 9** — Un afișaj Braille reîmprospătabil (refreshable Braille display), așezat sub tastatura unui computer. Punctele se ridică și coboară mecanic pentru a reda, rând cu rând, textul pe care cititorul de ecran îl extrage din pagină. Sursa: Mfaure, Wikimedia Commons, licență CC BY-SA 3.0.</span>

### 5.5 Lista minimă de verificări de accesibilitate pentru testerul manual

| Criteriu WCAG | Ce verifici | Cum verifici |
|---|---|---|
| 1.1.1 Non-text Content (A) | Imaginile informative au `alt` descriptiv; cele decorative au `alt=""` | Console, Lighthouse, panoul Accessibility |
| 1.3.1 Info and Relationships (A) | Titlurile folosesc `h1`–`h6` în ordine; câmpurile au etichete | Elements, extensia axe DevTools |
| 1.4.1 Use of Color (A) | Informația nu este transmisă doar prin culoare | Emulare daltonism în tab-ul Rendering |
| 1.4.3 Contrast (Minimum) (AA) | 4,5:1 pentru text normal, 3:1 pentru text mare | Selectorul de culoare din Styles |
| 1.4.4 Resize Text (AA) | Pagina rămâne utilizabilă la zoom 200% | Ctrl + „+” în browser |
| 2.1.1 Keyboard (A) | Toate funcțiile sunt disponibile de la tastatură | Testul tastaturii |
| 2.4.7 Focus Visible (AA) | Focusul este vizibil | Testul tastaturii |
| 2.5.8 Target Size (Minimum) (AA, nou în 2.2) | Țintele de click au cel puțin 24×24 pixeli CSS sau spațiu suficient între ele | Computed / box model |
| 3.3.1 Error Identification (A) | Erorile sunt identificate și descrise în text | Trimite formulare invalide |
| 4.1.2 Name, Role, Value (A) | Componentele au nume și rol accesibil | Panoul Accessibility |

> 💡 **Știai că?** În Chrome DevTools, din tab-ul **Rendering** (deschis cu Ctrl+Shift+P → „Show Rendering”), poți simula vederea unei persoane cu protanopie, deuteranopie, tritanopie sau acromatopsie ori cu vedere încețoșată. Este o metodă rapidă de a verifica criteriul 1.4.1: graficele de pe Dashboard se mai pot înțelege fără culori?

::: tip 💡 Analogia QualiAdept: „Rampa de la intrare”
Rampele pentru scaune cu rotile au fost construite pentru persoanele cu dizabilități. Ele sunt folosite însă zilnic de părinți cu cărucioare, de curieri cu colete, de turiști cu valize și de oricine are un genunchi accidentat. Accesibilitatea digitală funcționează la fel. Subtitrările ajută persoanele hipoacuzice, dar și pe cel care se uită la un video în metrou, fără căști. Un contrast bun ajută persoanele cu vedere slabă, dar și pe cel care își citește telefonul în soare. Când testezi accesibilitatea, construiești rampe.
:::

---


<InteractiveChallenge id="qa-s7-2" />

## Capitolul 6: Practică – auditul GUI al aplicației OrangeHRM 🧪

::: info 🧠 Perspectivă
Am acumulat suficiente instrumente: știm ce să căutăm (capitolele 1 și 3), știm cum e construită pagina (capitolul 2), știm să investigăm cu DevTools (capitolul 4) și știm să gândim incluziv (capitolul 5). Acum le combinăm într-o sesiune de testare structurată pe aplicația pe care o folosim din Sesiunea 2: **OrangeHRM Open Source**, versiunea demo publică.
:::

### 6.1 Pregătirea sesiunii de testare

- **Aplicația**: `https://opensource-demo.orangehrmlive.com` (datele de autentificare demo sunt afișate pe pagina de login).
- **Browserele**: Chrome (principal) și Firefox (secundar).
- **Lățimi**: 1440px, 1024px, 768px și 375px.
- **Instrumente**: DevTools, Lighthouse, opțional extensia axe DevTools.
- **Durata**: o sesiune exploratorie de 90 de minute (*time-box*), pe baza unei carte de explorare (*test charter*).

> 💡 **Știai că?** Aplicația demo OrangeHRM este publică și este folosită simultan de mii de cursanți din toată lumea. Datele se pot schimba sub ochii tăi și sunt resetate periodic. Nu introduce niciodată date personale reale și nu considera un angajat „dispărut” un defect înainte să verifici dacă nu l-a șters altcineva.

### 6.2 Carta de explorare (test charter)

| Element | Conținut |
|---|---|
| **Misiune** | Explorează modulele Login, Dashboard și PIM pentru a descoperi defecte de layout, conținut, stil, comportament UI, responsive și accesibilitate |
| **Zone** | Pagina de login, Dashboard, PIM → Employee List, PIM → Add Employee |
| **Resurse** | Chrome DevTools, Lighthouse, checklist GUI (6.3) |
| **Durata** | 90 de minute |
| **Rezultate** | Notițe de sesiune, minimum 5 observații documentate, bug report-uri pentru defectele confirmate |

### 6.3 Checklist-ul GUI QualiAdept

![Fig. 12 — Checklist-ul GUI QualiAdept, pe niveluri de prioritate](/images/sessions/masterclass-qa-manual/qa_s7/fig12_checklist.png)
<span class="image-caption">**Fig. 12** — Checklist-ul GUI QualiAdept, pe niveluri de prioritate:</span>

- **Nivelul 1 – Blocant pentru release**: elemente suprapuse care împiedică folosirea, texte ilizibile, butoane inaccesibile, layout rupt pe un dispozitiv suportat.
- **Nivelul 2 – Important**: aliniere și spațiere diferite de machetă, culori greșite de brand, traduceri lipsă, focus invizibil.
- **Nivelul 3 – Cosmetic**: diferențe minore de 1–2 pixeli, inconsistențe de iconițe, animații imperfecte.
- **Utilizare**: în sesiunile scurte, parcurgi mai întâi Nivelul 1 pe toate paginile, apoi Nivelul 2, și abia apoi Nivelul 3. Principiul este cel al testării bazate pe risc din Sesiunea 1.

Checklist-ul complet, pe care îl poți copia în TestRail sau Zephyr Scale:

| # | Categorie | Verificare | Nivel |
|---|---|---|---|
| 1 | Layout | Nicio suprapunere de elemente la cele 4 lățimi | 1 |
| 2 | Layout | Nu apare derulare orizontală pe desktop și tabletă | 1 |
| 3 | Layout | Alinierea etichetelor și a câmpurilor este consecventă | 2 |
| 4 | Conținut | Fără greșeli de ortografie și cu diacritice corecte | 2 |
| 5 | Conținut | Texte lungi trunchiate elegant, cu „…” și tooltip | 2 |
| 6 | Conținut | Formatul datelor este consecvent (de exemplu yyyy-mm-dd) | 2 |
| 7 | Stil | Culorile butoanelor primare și secundare respectă ghidul | 2 |
| 8 | Stil | Ierarhia titlurilor este consecventă între pagini | 3 |
| 9 | Comportament | Stările hover, focus și disabled sunt vizibile și distincte | 2 |
| 10 | Comportament | Mesajele de validare apar lângă câmpul greșit, în text clar | 1 |
| 11 | Comportament | Ferestrele modale se închid cu Escape și cu „X” | 2 |
| 12 | Responsive | Meniul devine accesibil pe telefon (hamburger funcțional) | 1 |
| 13 | Responsive | Tabelele rămân utilizabile la 375px | 2 |
| 14 | Accesibilitate | Contrast ≥ 4,5:1 pentru textul normal | 2 |
| 15 | Accesibilitate | Toate funcțiile disponibile de la tastatură | 1 |
| 16 | Accesibilitate | Imaginile au `alt`, câmpurile au etichete | 2 |
| 17 | Tehnic | Nicio eroare roșie în Console în timpul fluxurilor | 2 |
| 18 | Tehnic | Nicio resursă cu 404 în Network (imagini, fonturi) | 2 |

### 6.4 Exemple de cazuri de test GUI

Pe lângă sesiunea exploratorie, unele verificări merită formalizate ca **cazuri de test** reutilizabile, scrise ca în Sesiunea 2:

| ID | Titlu | Pași | Rezultat așteptat |
|---|---|---|---|
| GUI-LOGIN-01 | Mesajul pentru credențiale invalide | 1. Introdu „Admin” / „parola_gresita”. 2. Apasă „Login”. | Apare mesajul „Invalid credentials” deasupra formularului, cu iconiță de avertizare și contrast ≥ 4,5:1; câmpurile rămân aliniate |
| GUI-LOGIN-02 | Câmpuri obligatorii goale | 1. Lasă ambele câmpuri goale. 2. Apasă „Login”. | Sub fiecare câmp apare „Required”, cu roșu; chenarul câmpurilor devine roșu; layout-ul nu se deplasează mai mult decât spațiul mesajului |
| GUI-LOGIN-03 | Ordinea focusului | 1. Încarcă pagina. 2. Apasă Tab repetat. | Ordinea este Username → Password → Login → Forgot your password? → link-uri sociale; focusul este mereu vizibil |
| GUI-PIM-01 | Nume foarte lung în lista de angajați | 1. Creează un angajat cu prenumele de 50 de caractere. 2. Caută-l în Employee List. | Numele este trunchiat cu „…” în celulă, iar tabelul nu își pierde alinierea; numele complet apare la hover |
| GUI-PIM-02 | Lista de angajați pe telefon | 1. Setează lățimea la 375px. 2. Deschide Employee List. | Rândurile sunt afișate ca și carduri sau tabelul este derulabil orizontal în interiorul containerului; nu există derulare orizontală a întregii pagini |

::: warning 🕵️ Ochiul de Tester: cum separi defectul de preferință
Una dintre cele mai frecvente surse de conflict între testeri și designeri este diferența dintre **defect** și **preferință personală**. Ca să rămâi credibil, folosește trei întrebări înainte de a raporta:

1. **Există o sursă de adevăr încălcată?** Macheta, ghidul de stil, cerința din Jira, un criteriu WCAG sau consistența cu restul aplicației. Dacă da, este un defect.
2. **Ar afecta un utilizator real?** Dacă textul nu se poate citi pe telefon, da. Dacă butonul ți se pare „prea rotunjit”, probabil nu.
3. **Pot dovedi?** O captură, o valoare din DevTools, o lățime exactă, un raport de contrast.

Observațiile care nu trec testul primei întrebări pot fi totuși valoroase. Raportează-le ca **sugestii de îmbunătățire** (*improvement*), nu ca defecte, și lasă echipa de produs să decidă.
:::

---

::: info 🧪 Exercițiu de reflexie
Rulează sesiunea exploratorie de 90 de minute descrisă în 6.2, folosind checklist-ul din 6.3. La final, completează un raport scurt de sesiune: ce zone ai acoperit, câte observații ai făcut, câte au devenit bug report-uri, ce nu ai reușit să testezi și ce riscuri vezi pentru release. Compară apoi raportul tău cu al unui coleg. Ați găsit aceleași probleme? Diferențele îți vor arăta cât de mult contează perspectiva fiecărui tester.
:::

---

## Capitolul Bonus: Când interfața a costat scump – trei povești reale 📜

::: info 🧠 Perspectivă
Am spus la începutul sesiunii că un defect de interfață poate distruge încrederea utilizatorului. Poveștile de mai jos arată că, uneori, consecințele merg mult mai departe: panică la scară națională, sute de milioane de dolari trimiși din greșeală și un proces care a ajuns până la Curtea Supremă a Statelor Unite. În toate trei, cauza nu a fost un algoritm sofisticat, ci o interfață care nu a fost gândită (și testată) pentru omul din fața ei.
:::

### B.1 Alerta falsă de rachetă balistică din Hawaii (13 ianuarie 2018)

Într-o sâmbătă dimineață, la ora 8:07, telefoanele a peste un milion de oameni din Hawaii au afișat mesajul: *„Amenințare cu rachetă balistică îndreptată spre Hawaii. Căutați imediat adăpost. Acesta nu este un exercițiu.”* Panica a fost totală: oameni care se ascundeau în canale, părinți care își coborau copiii în tuneluri. Mesajul de anulare oficial a ajuns pe telefoane abia după **38 de minute**.

Investigațiile ulterioare, inclusiv raportul autorității americane de comunicații (FCC), au scos la iveală mai multe cauze. Factorul uman a fost central: angajatul a declarat că a crezut că atacul este real. Dar interfața sistemului de alertă a fost criticată sever:

- Opțiunea de exercițiu și cea de alertă reală apăreau într-o **listă de link-uri asemănătoare**, cu denumiri tehnice greu de distins.
- Confirmarea cerută era **aceeași** pentru un exercițiu și pentru o alertă reală, așa că nu exista o „barieră” suplimentară pentru acțiunea cu impact maxim.
- **Nu exista un mesaj predefinit de anulare**, iar crearea lui a durat zeci de minute.

**Lecția pentru tester**: verifică întotdeauna dacă acțiunile ireversibile sau cu impact mare sunt **clar diferențiate vizual** (culoare, poziție, text) de cele banale, dacă au o confirmare **pe măsura riscului** și dacă există o cale rapidă de „anulare” sau de corectare. Acestea sunt verificări GUI și UX, nu doar de logică.

### B.2 Citibank și „greșeala de 900 de milioane de dolari” (11 august 2020)

Citibank, în calitate de agent administrativ al unui credit acordat companiei de cosmetice Revlon, trebuia să transfere creditorilor o dobândă de aproximativ **7,8 milioane de dolari**. În schimb, a transferat aproape **900 de milioane de dolari**, adică practic întreaga valoare a împrumutului, din propriii bani.

Operațiunea a fost introdusă în aplicația bancară Flexcube. Pentru ca transferul principalului să fie „blocat” intern, interfața cerea bifarea mai multor câmpuri, aparent fără legătură evidentă între ele. Operatorul a bifat doar unul. Tranzacția a trecut prin **trei niveluri de aprobare umană** (*six-eye principle*). Toți trei au văzut ecranul și au crezut că setările sunt corecte, pentru că interfața nu arăta clar ce se va întâmpla cu banii.

Unii creditori au refuzat să returneze sumele, iar cazul a ajuns în instanță. În februarie 2021, un judecător federal din New York a decis inițial că aceștia pot păstra banii. În 2022, Curtea de Apel a anulat decizia, însă povestea rămâne un exemplu clasic de **interfață care induce în eroare chiar și utilizatori experți**.

**Lecția pentru tester**: când o interfață cere „combinații magice” de câmpuri ca să obții un rezultat, este un semnal de alarmă. Verifică dacă ecranul de confirmare arată **consecințele concrete** ale acțiunii (de exemplu „Se vor transfera 894.000.000 USD către 315 destinatari”), nu doar valorile tehnice introduse.

### B.3 Robles împotriva Domino's Pizza – accesibilitatea ajunge la Curtea Supremă (2016–2021)

Guillermo Robles, un utilizator nevăzător din California, a încercat să comande pizza pe site-ul și în aplicația Domino's folosind un cititor de ecran. Nu a reușit, pentru că multe elemente nu aveau etichete accesibile, iar fluxul de comandă nu putea fi parcurs cu tehnologia asistivă. În 2016 a dat compania în judecată, invocând legea americană privind persoanele cu dizabilități (*Americans with Disabilities Act* – ADA).

Domino's a susținut că legea, adoptată în 1990, nu se aplică site-urilor web. În 2019, Curtea de Apel pentru Circuitul al Nouălea a decis că ADA se aplică site-ului și aplicației, pentru că acestea sunt legate de restaurantele fizice ale companiei. Domino's a cerut Curții Supreme a SUA să analizeze cazul, iar în octombrie 2019 Curtea Supremă **a refuzat**, lăsând decizia în picioare. În 2021, instanța de fond a dat câștig de cauză reclamantului.

Cazul a declanșat un val de verificări de accesibilitate în comerțul online american și a devenit un argument folosit de echipele de QA din întreaga lume ca să obțină timp și buget pentru testarea accesibilității.

**Lecția pentru tester**: un formular care „funcționează perfect” cu mouse-ul poate fi complet inutilizabil pentru un utilizator nevăzător. Testul tastaturii și verificarea etichetelor din capitolul 5 nu sunt un lux. Sunt, din ce în ce mai des, o **cerință legală**. Pentru produsele vândute în UE, acest lucru este valabil explicit din iunie 2025, odată cu aplicarea Actului European privind Accesibilitatea.

> 💡 **Știai că?** În sesiunea următoare coborâm sub interfață, în stratul de comunicare dintre browser și server: **API-ul**. Vei descoperi că o mare parte dintre informațiile pe care le-ai văzut azi în tab-ul *Network* sunt, de fapt, conversații API pe care le poți testa direct, fără interfață grafică.


<InteractiveChallenge id="qa-s7-3" />
