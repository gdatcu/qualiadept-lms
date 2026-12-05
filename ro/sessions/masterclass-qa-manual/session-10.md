# Sesiunea 10: Rulare Colecții cu Newman

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-10.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
</div>

---

## Capitolul 1: De la click la linia de comandă – de ce avem nevoie de Newman 🖥️

::: info 🧠 Perspectivă
În Sesiunea 9 am construit o colecție Postman profesionistă: variabile, medii, teste automate, fluxuri înlănțuite și Collection Runner. Totuși, cineva trebuie încă să deschidă Postman și să apese „Run”. Ce se întâmplă când echipa face 30 de modificări de cod pe zi? Sau când release-ul are loc la 2 noaptea? Testele noastre devin cu adevărat valoroase abia când rulează **singure**, la fiecare modificare, fără intervenție umană. Pentru asta avem nevoie de **Newman**: Postman fără interfață grafică, controlat din linia de comandă.
:::

### 1.1 Cele patru trepte ale automatizării testelor API

![Fig. 1 — Treptele automatizării: de la click manual la pipeline CI/CD](/images/sessions/masterclass-qa-manual/qa_s10/fig01_automation_steps.png)
<span class="image-caption">**Fig. 1** — Treptele automatizării: de la click manual la pipeline CI/CD:</span>

- **Treapta 1 – Cereri manuale (Sesiunea 8)**: trimiți fiecare cerere și verifici răspunsul cu ochiul liber.
- **Treapta 2 – Teste în Postman (Sesiunea 9)**: verificările sunt scrise în JavaScript, dar rulezi fiecare cerere manual.
- **Treapta 3 – Collection Runner**: rulezi toată colecția cu un click, dar tot din interfața Postman.
- **Treapta 4 – Newman în CI/CD (azi)**: colecția rulează automat, din linia de comandă, la fiecare modificare de cod, iar rezultatele ajung în rapoarte și notificări.
- **Pe axa verticală**: cu fiecare treaptă crește frecvența de rulare și scade efortul uman per rulare.

### 1.2 Ce este Newman

**Newman** este rulatorul oficial de colecții Postman pentru linia de comandă (*command-line collection runner*). Este o aplicație **open-source**, scrisă în JavaScript, care rulează pe platforma **Node.js**. Primește aceleași fișiere pe care le exporți din Postman (colecția și mediul, în format JSON) și execută exact aceleași cereri și teste, cu aceleași scripturi pre-request și post-response.

![Fig. 2 — Cum funcționează Newman](/images/sessions/masterclass-qa-manual/qa_s10/fig02_newman_flow.png)
<span class="image-caption">**Fig. 2** — Cum funcționează Newman:</span>

- **Intrări**: colecția (`collection.json`), mediul (`environment.json`), opțional variabilele globale și un fișier de date (CSV/JSON).
- **Motorul**: Newman, rulat de Node.js, trimite cererile către API și execută scripturile.
- **Ieșiri**: rapoarte prin **reporteri** (*reporters*): text colorat în terminal, HTML pentru oameni, JUnit XML pentru serverele CI, JSON pentru alte instrumente.
- **Codul de ieșire** (*exit code*): `0` dacă toate testele au trecut, diferit de `0` (de obicei `1`) dacă cel puțin un test a picat. Pe baza lui decide un pipeline CI dacă oprește sau nu livrarea.

> 💡 **Știai că?** Pe lângă Newman, Postman oferă și propriul instrument de linie de comandă, **Postman CLI** (comanda `postman`), lansat în 2023. Postman CLI este legat de contul Postman și poate rula colecții direct din cloud-ul Postman, cu raportare în aplicație. Newman rămâne independent de cont, open-source și foarte răspândit în pipeline-urile existente. Conceptele din această sesiune se aplică la ambele, iar diferențele de sintaxă sunt mici.

### 1.3 De ce linia de comandă?

Pentru mulți testeri manuali, terminalul pare intimidant: un ecran negru fără butoane. De fapt, linia de comandă are trei calități care o fac ideală pentru automatizare:

| Calitate | Ce înseamnă | Exemplu |
|---|---|---|
| **Repetabilitate** | Aceeași comandă produce mereu aceeași acțiune | `newman run colectie.json -e test.json` rulează identic azi și peste un an |
| **Compozabilitate** | Comenzile se pot combina și programa | Rulează testele, apoi trimite raportul pe e-mail dacă au picat |
| **Fără interfață** | Rulează pe servere fără ecran, în containere, în cloud | Un server CI din GitHub Actions nu are mouse și nici monitor |

::: tip 💡 Analogia QualiAdept: „Pilotul automat”
Un pilot de avion știe să zboare manual și o face la decolare și aterizare, momentele care cer judecată umană. În restul zborului, ore întregi de croazieră, folosește **pilotul automat**, care menține exact aceiași parametri, minut de minut, fără oboseală. Postman este manșa: îl folosești când explorezi, construiești și depanezi teste. Newman este pilotul automat: repetă impecabil, de sute de ori, ce ai construit. Un tester bun le folosește pe amândouă, fiecare la momentul potrivit.
:::

---

![Foto 1 — Un minicalculator DEC PDP-11/70, din familia pe care s-a dezvoltat sistemul UNIX în anii '70](/images/sessions/masterclass-qa-manual/photos/qa_s10_pdp11.jpg)
<span class="image-caption">**Foto 1** — Un minicalculator DEC PDP-11/70, din familia pe care s-a dezvoltat sistemul UNIX în anii '70. Comenzile scurte, combinabile și repetabile din terminalul de azi, inclusiv „newman run”, moștenesc direct filozofia acelor ani. Sursa: Joe Mabel, Wikimedia Commons, licență CC BY-SA 3.0.</span>

::: info 🧪 Exercițiu de reflexie
Gândește-te la proiectul tău actual sau la o aplicație pe care o cunoști. De câte ori pe zi sau pe săptămână se modifică codul? Cât durează o rulare manuală completă a testelor API în Postman, inclusiv citirea rezultatelor? Înmulțește cele două valori. Rezultatul este timpul pe care echipa îl pierde lunar dacă testele nu sunt automatizate în pipeline, sau, mai realist, numărul de modificări de cod care ajung netestate în producție.
:::

---

## Capitolul 2: Instalarea Node.js, npm și Newman ⚙️

::: info 🧠 Perspectivă
În IT Masterclass (Sesiunea 5) am văzut că un program scris într-un limbaj interpretat are nevoie de un „motor” care să-l execute. Newman este scris în JavaScript, deci are nevoie de motorul JavaScript din afara browserului: **Node.js**. Odată cu Node.js primim și **npm**, „magazinul de aplicații” al lumii JavaScript, din care vom instala Newman.
:::

### 2.1 Cele trei piese și relația dintre ele

![Fig. 3 — Pașii de instalare: Node.js → npm → Newman → reporter HTML](/images/sessions/masterclass-qa-manual/qa_s10/fig03_install_steps.png)
<span class="image-caption">**Fig. 3** — Pașii de instalare: Node.js → npm → Newman → reporter HTML:</span>

- **Node.js**: mediul care execută JavaScript în afara browserului. Se instalează o singură dată.
- **npm** (*Node Package Manager*): vine automat cu Node.js și instalează pachete (biblioteci și instrumente) din registrul public npm.
- **Newman**: un pachet npm, instalat global ca să fie disponibil ca o comandă în orice folder.
- **newman-reporter-htmlextra**: un pachet suplimentar, creat de comunitate, care generează rapoarte HTML detaliate.
- **Verificarea**: fiecare pas se confirmă cu o comandă de versiune (`node -v`, `npm -v`, `newman -v`).

![Foto 2 — Dennis Ritchie (dreapta), co-creatorul sistemului UNIX și al limbajului C, alături de colegul său Doug McIlroy, cel care a inventat „pipe”-ul din linia de comandă](/images/sessions/masterclass-qa-manual/photos/qa_s10_ritchie.jpg)
<span class="image-caption">**Foto 2** — Dennis Ritchie (dreapta), co-creatorul sistemului UNIX și al limbajului C, alături de colegul său Doug McIlroy, cel care a inventat „pipe”-ul din linia de comandă. Ideea lor, programe mici care fac un singur lucru bine și se pot înlănțui, stă la baza instrumentelor CLI precum npm și Newman. Sursa: Denise Panyik-Dale, Wikimedia Commons, licență CC BY 2.0.</span>

### 2.2 Instalarea Node.js

1. Intră pe site-ul oficial `nodejs.org` și descarcă versiunea **LTS** (*Long Term Support*). Este varianta stabilă, recomandată pentru producție și pentru instrumente precum Newman.
2. Rulează instalatorul cu opțiunile implicite. Pe Windows, asigură-te că este bifată opțiunea de adăugare în **PATH**.
3. **Închide și redeschide** terminalul. Este un pas uitat frecvent: terminalele deschise înainte de instalare nu „văd” încă noile comenzi.
4. Verifică instalarea:

```bash
node -v
npm -v
```

Ar trebui să vezi două numere de versiune, de exemplu `v22.x.x` și `10.x.x` (versiunile exacte depind de momentul instalării).

> 💡 **Știai că?** Node.js a fost creat în 2009 de programatorul american **Ryan Dahl**. Ideea lui a fost să folosească motorul JavaScript ultrarapid din Google Chrome (V8) și în afara browserului, pentru servere. Astăzi, npm este cel mai mare registru de pachete software din lume, cu milioane de pachete publicate.

![Foto 3 — Ryan Dahl, creatorul platformei Node](/images/sessions/masterclass-qa-manual/photos/qa_s10_dahl.jpg)
<span class="image-caption">**Foto 3** — Ryan Dahl, creatorul platformei Node.js (2009), pe care rulează Newman. Ideea lui a fost să ia motorul JavaScript V8 din Google Chrome și să îl folosească în afara browserului. Sursa: David Calhoun, Wikimedia Commons, licență CC BY 2.0.</span>

### 2.3 Unde scrii comenzile: terminalul

| Sistem de operare | Terminal recomandat | Cum îl deschizi |
|---|---|---|
| Windows | **PowerShell** sau Windows Terminal | Tasta Windows → „PowerShell” |
| macOS | **Terminal** | Cmd+Space → „Terminal” |
| Linux | Terminalul distribuției | Ctrl+Alt+T (pe majoritatea distribuțiilor) |
| Orice sistem | Terminalul integrat din **VS Code** | Meniul View → Terminal |

Câteva comenzi de bază, suficiente pentru această sesiune:

| Acțiune | Windows (PowerShell) | macOS / Linux |
|---|---|---|
| Unde mă aflu? | `pwd` (sau `Get-Location`) | `pwd` |
| Ce fișiere sunt aici? | `ls` (sau `dir`) | `ls` |
| Intră într-un folder | `cd api-tests` | `cd api-tests` |
| Urcă un nivel | `cd ..` | `cd ..` |
| Creează un folder | `mkdir reports` | `mkdir reports` |
| Curăță ecranul | `cls` (sau `clear`) | `clear` |

### 2.4 Instalarea Newman și a reporterului HTML

```bash
npm install -g newman
npm install -g newman-reporter-htmlextra
newman -v
```

Opțiunea `-g` (*global*) instalează pachetul pentru tot sistemul, astfel încât comanda `newman` să fie disponibilă din orice folder.

::: warning 🕵️ Ochiul de Tester: cele mai frecvente trei probleme de instalare
1. **„newman is not recognized as an internal or external command”** (Windows) sau **„command not found”** (macOS/Linux): terminalul a fost deschis înainte de instalare sau folderul global npm nu este în PATH. Închide și redeschide terminalul. Dacă problema persistă, rulează `npm config get prefix` ca să vezi unde instalează npm pachetele globale, și adaugă acel folder în PATH.
2. **„running scripts is disabled on this system”** (PowerShell pe Windows): politica de securitate a PowerShell blochează scripturile instalate de npm. Soluția uzuală, pentru utilizatorul curent: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`. Pe un laptop de companie, verifică întâi regulile echipei IT.
3. **Erori de permisiuni (EACCES)** pe macOS/Linux la instalarea globală: nu folosi `sudo npm install -g` ca soluție rapidă. Varianta recomandată este un manager de versiuni Node (de exemplu `nvm`), care instalează totul în folderul utilizatorului.
:::

---

### 2.5 Global sau local? Varianta profesionistă cu package.json

Instalarea globală este perfectă pentru învățare. În proiectele reale, echipele preferă instalarea **locală**, în folderul proiectului. Astfel, fiecare coleg și fiecare server CI folosește **exact aceeași versiune** de Newman:

```bash
mkdir simple-books-api-tests
cd simple-books-api-tests
npm init -y
npm install --save-dev newman newman-reporter-htmlextra
```

Comanda `npm init -y` creează fișierul `package.json`, „cartea de identitate” a proiectului. După instalare, el conține versiunile exacte ale pachetelor. Comenzile Newman se rulează apoi cu `npx newman ...`, care folosește versiunea locală a proiectului, nu pe cea globală.

::: info 🧪 Exercițiu de reflexie
Instalează Node.js, Newman și reporterul htmlextra pe calculatorul tău și notează versiunile afișate de cele trei comenzi `-v`. Creează apoi folderul `simple-books-api-tests` și rulează `npm init -y`. Deschide `package.json` într-un editor de text. Ce informații conține? Ce crezi că se întâmplă dacă un coleg are Newman 5, iar tu ai Newman 6, și rulați aceeași colecție? De ce este util ca versiunea să fie fixată în proiect?
:::

---


<InteractiveChallenge id="qa-s10-1" />

## Capitolul 3: Prima rulare Newman 🚀

::: info 🧠 Perspectivă
Avem uneltele instalate și colecția exportată din Sesiunea 9. Este momentul primei rulări. Vei vedea că, deși interfața este doar text, raportul din terminal conține aceleași informații ca rezultatele din Collection Runner: cererile, codurile de stare, duratele și testele trecute sau picate.
:::

### 3.1 Exportul colecției și al mediului din Postman

1. În Postman, click dreapta pe colecție → **Export** → format **Collection v2.1** (recomandat) → salvează ca `simple-books.postman_collection.json`.
2. În secțiunea Environments, click pe cele trei puncte de lângă mediu → **Export** → salvează ca `simple-books.postman_environment.json`.
3. Copiază ambele fișiere în folderul proiectului `simple-books-api-tests`.

> 💡 **Știai că?** La export, Postman scrie în fișierul mediului **valorile inițiale** ale variabilelor, nu pe cele curente (amintește-ți de diferența din Sesiunea 9). Dacă ai pus token-ul doar în valoarea curentă, cum este corect, fișierul exportat nu conține token-ul. Este exact ce vrem: fișierul poate fi salvat în Git fără să expună secrete. Token-ul va fi obținut automat de cererea de înregistrare sau va fi transmis de pipeline din exterior.

### 3.2 Comanda de bază

```bash
newman run simple-books.postman_collection.json -e simple-books.postman_environment.json
```

- `newman run`: rulează o colecție.
- Primul argument: calea către fișierul colecției. Poate fi și un URL, de exemplu linkul public al unei colecții sau un link prin API-ul Postman.
- `-e` (sau `--environment`): fișierul mediului.

### 3.3 Cum citești raportul din terminal

![Fig. 4 — Anatomia raportului Newman din terminal](/images/sessions/masterclass-qa-manual/qa_s10/fig04_cli_output.png)
<span class="image-caption">**Fig. 4** — Anatomia raportului Newman din terminal:</span>

- **1. Structura colecției**: fiecare folder (`❏`) și fiecare cerere (`→`), în ordinea execuției.
- **2. Linia cererii**: metoda, URL-ul cu variabilele deja înlocuite, codul de stare, durata și dimensiunea răspunsului.
- **3. Testele**: `✓` pentru testele trecute și un număr pentru cele picate (detaliile apar la final).
- **4. Tabelul de sumar**: iterații, cereri, scripturi, teste și aserțiuni, fiecare cu numărul de execuții și de eșecuri.
- **5. Durata totală și timpul mediu de răspuns** (cu minim, maxim și deviație standard).
- **6. Lista eșecurilor**: pentru fiecare test picat, numele lui, cererea în care a picat și mesajul aserțiunii (de exemplu `expected 404 to equal 200`).

Exemplu de tabel de sumar:

```text
┌─────────────────────────┬───────────────────┬──────────────────┐
│                         │          executed │           failed │
├─────────────────────────┼───────────────────┼──────────────────┤
│              iterations │                 1 │                0 │
│                requests │                14 │                0 │
│            test-scripts │                28 │                0 │
│      prerequest-scripts │                16 │                0 │
│              assertions │                47 │                1 │
├─────────────────────────┴───────────────────┴──────────────────┤
│ total run duration: 4.2s                                       │
│ average response time: 182ms [min: 74ms, max: 611ms]           │
└────────────────────────────────────────────────────────────────┘
  #  failure          detail
 1.  AssertionError   Comanda are datele trimise
                      expected '1' to deeply equal 1
                      at assertion:2 in test-script
                      inside "02 – E2E Order Flow / Get order"
```

### 3.4 Codul de ieșire – „semaforul” automatizării

Fiecare program din linia de comandă se termină cu un **cod de ieșire** (*exit code*), un număr pe care sistemul de operare îl transmite programului care l-a pornit. Pentru Newman, regula este simplă:

![Fig. 5 — Codul de ieșire decide dacă pipeline-ul continuă](/images/sessions/masterclass-qa-manual/qa_s10/fig05_exit_codes.png)
<span class="image-caption">**Fig. 5** — Codul de ieșire decide dacă pipeline-ul continuă:</span>

- **Exit code 0**: toate testele au trecut. Pipeline-ul devine **verde** și trece la pasul următor (de exemplu livrarea în Staging).
- **Exit code 1**: cel puțin un test a picat sau a apărut o eroare de rulare. Pipeline-ul devine **roșu** și se oprește.
- **Pentru tester**: un test picat în Newman **blochează livrarea**. De aceea, testele instabile (*flaky*), care pică aleatoriu, sunt extrem de dăunătoare: echipa ajunge să ignore culoarea roșie.

Poți vedea codul de ieșire imediat după rulare:

```bash
# Windows PowerShell
echo $LASTEXITCODE

# macOS / Linux
echo $?
```

::: warning 🕵️ Ochiul de Tester: verde nu înseamnă „fără defecte”
Un pipeline verde înseamnă că **testele existente** au trecut, nu că aplicația nu are defecte. Dacă un endpoint nou nu are niciun test, pipeline-ul rămâne verde oricât de stricat ar fi endpoint-ul. Principiul ISTQB din Sesiunea 1.2 („testarea arată prezența defectelor, nu absența lor”) se aplică perfect aici. Urmărește, pe lângă culoarea pipeline-ului, și **acoperirea**: câte endpoint-uri din documentație au cel puțin un test pozitiv și unul negativ în colecție?
:::

---

::: info 🧪 Exercițiu de reflexie
Rulează colecția exportată în Sesiunea 9 cu Newman și compară numerele din tabelul de sumar cu cele din Collection Runner (Sesiunea 9, capitolul 6). Sunt identice? Strică apoi intenționat un test (de exemplu schimbă codul de stare așteptat la `GET /status` în 299), exportă din nou colecția, rulează și verifică codul de ieșire. Care este valoarea lui în fiecare caz?
:::

---

## Capitolul 4: Opțiunile Newman – controlul complet al rulării 🎛️

::: info 🧠 Perspectivă
Comanda de bază rulează totul, o singură dată, cu raportul implicit. În practică ai nevoie de mai mult: să rulezi doar un folder, să repeți testele cu date diferite, să suprascrii o variabilă, să oprești rularea la primul eșec sau să generezi un raport HTML pentru manager. Toate acestea se fac prin **opțiuni** (*flags*) adăugate comenzii.
:::

### 4.1 Anatomia unei comenzi complete

![Fig. 6 — Anatomia unei comenzi Newman complete](/images/sessions/masterclass-qa-manual/qa_s10/fig06_command_anatomy.png)
<span class="image-caption">**Fig. 6** — Anatomia unei comenzi Newman complete:</span>

- **Comanda și colecția**: `newman run simple-books.postman_collection.json`.
- **Contextul**: mediul (`-e`), variabile suprascrise (`--env-var`) și fișierul de date (`-d`).
- **Selecția**: doar un folder (`--folder`) și numărul de iterații (`-n`).
- **Comportamentul**: întârzierea dintre cereri (`--delay-request`), limita de timp (`--timeout-request`) și oprirea la primul eșec (`--bail`).
- **Raportarea**: reporterii (`-r`) și locul în care se salvează rapoartele (`--reporter-...-export`).

### 4.2 Opțiunile pe care le vei folosi cel mai des

| Opțiune | Formă scurtă | Ce face | Exemplu |
|---|---|---|---|
| `--environment` | `-e` | Fișierul mediului | `-e test.postman_environment.json` |
| `--globals` | `-g` | Fișierul cu variabile globale | `-g globals.json` |
| `--iteration-data` | `-d` | Fișier de date CSV/JSON (o iterație per rând) | `-d data/customers.csv` |
| `--iteration-count` | `-n` | Numărul de iterații | `-n 3` |
| `--folder` | — | Rulează doar folderul (sau cererea) cu acest nume; poate fi repetată | `--folder "01 – Books"` |
| `--env-var` | — | Suprascrie o variabilă de mediu | `--env-var "baseUrl=https://staging.api"` |
| `--global-var` | — | Suprascrie o variabilă globală | `--global-var "debug=true"` |
| `--delay-request` | — | Pauză (ms) între cereri | `--delay-request 200` |
| `--timeout-request` | — | Timp maxim (ms) de așteptare pentru o cerere | `--timeout-request 5000` |
| `--bail` | — | Oprește rularea la primul eșec | `--bail` |
| `--insecure` | `-k` | Ignoră erorile de certificat SSL (doar în medii de test) | `-k` |
| `--export-environment` | — | Salvează mediul la final (cu valorile modificate de scripturi) | `--export-environment out-env.json` |
| `--reporters` | `-r` | Reporterii folosiți | `-r cli,htmlextra,junit` |
| `--suppress-exit-code` | `-x` | Întoarce mereu codul 0 (folosește cu mare grijă) | `-x` |
| `--verbose` | — | Afișează detalii complete despre cereri și răspunsuri | `--verbose` |
| `--color off` | — | Dezactivează culorile (util în loguri CI) | `--color off` |

Lista completă a opțiunilor se afișează cu `newman run -h`.

> 💡 **Știai că?** Opțiunea `--suppress-exit-code` (`-x`) face ca Newman să raporteze **succes** chiar dacă testele pică. Are utilizări legitime, de exemplu când vrei să generezi raportul și să decizi separat ce faci cu rezultatul. Folosită din comoditate, ca să „treacă pipeline-ul”, transformă însă toată automatizarea într-un decor. Dacă o vezi într-un pipeline, întreabă întotdeauna de ce este acolo.

### 4.3 Exemple practice pe Simple Books API

```bash
# 1. Doar testele de catalog, rapid (smoke test)
newman run simple-books.postman_collection.json \
  -e simple-books.postman_environment.json \
  --folder "01 – Books"

# 2. Fluxul complet de comandă, repetat de 3 ori, cu pauză între cereri
newman run simple-books.postman_collection.json \
  -e simple-books.postman_environment.json \
  --folder "00 – Setup" --folder "02 – E2E Order Flow" \
  -n 3 --delay-request 200

# 3. Același set de teste pe alt server, fără să modifici fișierul mediului
newman run simple-books.postman_collection.json \
  -e simple-books.postman_environment.json \
  --env-var "baseUrl=https://staging.simple-books.example"

# 4. Oprire la primul eșec, cu limită de timp pe cerere
newman run simple-books.postman_collection.json \
  -e simple-books.postman_environment.json \
  --bail --timeout-request 5000
```

Caracterul `\` de la finalul liniei permite scrierea unei comenzi lungi pe mai multe rânduri în terminalele macOS și Linux. În PowerShell, caracterul echivalent este backtick-ul, aflat de obicei pe tasta de sub Esc. Poți scrie și totul pe un singur rând.

### 4.4 Testare data-driven cu fișiere CSV

Testarea **data-driven** rulează **aceleași teste cu date diferite**. Este aplicarea directă, automatizată, a tehnicilor din Sesiunea 5: clasele de echivalență și valorile-limită devin rânduri într-un fișier.

![Fig. 7 — Fiecare rând din fișierul CSV devine o iterație](/images/sessions/masterclass-qa-manual/qa_s10/fig07_data_driven.png)
<span class="image-caption">**Fig. 7** — Fiecare rând din fișierul CSV devine o iterație:</span>

- **Fișierul CSV**: primul rând conține numele coloanelor, care devin **nume de variabile**.
- **Fiecare rând următor** este o iterație completă a colecției (sau a folderului selectat).
- **În cereri** folosești variabilele cu sintaxa obișnuită: `{{customerName}}`, `{{bookId}}`, `{{expectedStatus}}`.
- **În teste** citești valorile cu `pm.iterationData.get("expectedStatus")`.
- **Rezultatul**: 6 rânduri × 1 folder = 6 rulări complete, fiecare cu propriile date și propriul rezultat în raport.

Fișierul `data/orders.csv`:

```text
caseId,bookId,customerName,expectedStatus
ORD-DD-01,1,Maria Popescu,201
ORD-DD-02,1,Ștefan Țurcanu,201
ORD-DD-03,1,O'Brien,201
ORD-DD-04,1,A,201
ORD-DD-05,9999,Ion Ionescu,404
ORD-DD-06,abc,Ion Ionescu,400
```

Body-ul cererii „Submit order – data driven”:

```json
{
  "bookId": {{bookId}},
  "customerName": "{{customerName}}"
}
```

Testul, care citește rezultatul așteptat din fișier:

```javascript
const expected = Number(pm.iterationData.get("expectedStatus"));
const caseId = pm.iterationData.get("caseId");

pm.test(`${caseId}: status ${expected}`, () => {
    pm.response.to.have.status(expected);
});

if (expected === 201) {
    pm.test(`${caseId}: orderId nevid`, () => {
        pm.expect(pm.response.json().orderId).to.be.a("string").and.not.be.empty;
    });
}
```

Rularea:

```bash
newman run simple-books.postman_collection.json \
  -e simple-books.postman_environment.json \
  --folder "04 – Data Driven" \
  -d data/orders.csv
```

::: warning 🕵️ Ochiul de Tester: fișierul de date este un artefact de testare
Fișierul `orders.csv` este, de fapt, o **tabelă de cazuri de test**, exact ca tabelele de decizie din Sesiunea 5. Tratează-l ca atare: dă fiecărui rând un identificator (`caseId`), păstrează-l în Git alături de colecție și discută-l în review-uri. Atenție la două capcane tehnice. Prima: salvează fișierul în codificarea **UTF-8**, altfel diacriticele („Ștefan Țurcanu”) ajung pe server ca simboluri ciudate. A doua: valorile care conțin virgule trebuie puse între ghilimele (`"Popescu, Maria"`). Altfel, rândul are o coloană în plus și datele se decalează.
:::

---

## Capitolul 5: Rapoarte – rezultatele pe înțelesul tuturor 📊

::: info 🧠 Perspectivă
Raportul din terminal este perfect pentru tine, în momentul rulării. Dar managerul de proiect, clientul sau colegul care investighează un eșec de azi-noapte au nevoie de altceva: un document pe care îl pot deschide, citi și arhiva. Newman rezolvă această nevoie prin **reporteri**, adică module care transformă rezultatele în formate diferite.
:::

### 5.1 Reporterii disponibili

![Fig. 8 — Același rezultat, patru formate de raport](/images/sessions/masterclass-qa-manual/qa_s10/fig08_reporters.png)
<span class="image-caption">**Fig. 8** — Același rezultat, patru formate de raport:</span>

- **cli** (implicit): raportul text din terminal. Este pentru omul care rulează comanda.
- **json**: toate detaliile rulării într-un fișier JSON. Este pentru alte programe și scripturi.
- **junit**: format XML standard, înțeles de aproape toate serverele CI (Jenkins, GitLab, Azure DevOps). Rezultatele apar direct în interfața pipeline-ului.
- **htmlextra** (pachet suplimentar): raport HTML interactiv, cu sumar, grafice, filtre și detaliile fiecărei cereri. Este pentru oameni: manageri, colegi, clienți.

```bash
newman run simple-books.postman_collection.json \
  -e simple-books.postman_environment.json \
  -r cli,htmlextra,junit \
  --reporter-htmlextra-export reports/simple-books-report.html \
  --reporter-htmlextra-title "Simple Books API – Raport de regresie" \
  --reporter-junit-export reports/simple-books-junit.xml
```

### 5.2 Ce conține raportul htmlextra

- **Dashboard-ul**: numărul total de iterații, cereri, aserțiuni trecute și picate, durata totală și timpul mediu de răspuns.
- **Tab-ul Requests**: fiecare cerere, cu cererea completă (URL, headere, body) și răspunsul complet. Sunt informațiile de care ai nevoie într-un bug report.
- **Tab-ul Failed Tests**: doar testele picate, cu mesajul aserțiunii și cererea în care a picat.
- **Opțiuni utile**: `--reporter-htmlextra-darkTheme`, `--reporter-htmlextra-logs` (include mesajele `console.log` din scripturi) și `--reporter-htmlextra-browserTitle`.

::: tip 💡 Analogia QualiAdept: „Buletinul de analize medicale”
Când faci analize de sânge, laboratorul îți dă un buletin cu fiecare valoare, intervalul normal și o marcare clară a valorilor ieșite din limite. Medicul nu are nevoie să vadă eprubetele. Îi ajunge buletinul ca să ia o decizie. Raportul htmlextra este buletinul de analize al API-ului tău: fiecare test, valoarea așteptată, valoarea obținută și marcarea roșie a problemelor. Managerul de release ia decizia „livrăm sau nu” pe baza lui, fără să deschidă Postman.
:::

---

> 💡 **Știai că?** Rapoartele HTML pot conține date sensibile: token-uri din headerele `Authorization`, date personale din body-uri. Înainte să publici un raport (de exemplu ca artefact public al unui pipeline sau pe un canal de chat), verifică ce conține. Reporterul htmlextra are opțiuni pentru ascunderea anumitor headere sau a body-urilor, de exemplu `--reporter-htmlextra-skipHeaders "Authorization"`.

![Foto 4 — Containere maritime standardizate pe nava Edith Maersk](/images/sessions/masterclass-qa-manual/photos/qa_s10_containers.jpg)
<span class="image-caption">**Foto 4** — Containere maritime standardizate pe nava Edith Maersk. La fel cum containerul standard a revoluționat transportul de mărfuri, formatele standard de raport (JUnit XML, HTML) permit ca rezultatele Newman să „călătorească” între instrumente diferite fără reambalare. Sursa: Maersk Line, Wikimedia Commons, licență CC BY-SA 2.0.</span>

::: info 🧪 Exercițiu de reflexie
Generează un raport htmlextra pentru întreaga colecție, cu 2 iterații. Deschide raportul în browser și găsește: durata totală, cererea cea mai lentă și detaliile complete ale unei cereri `POST /orders`. Apoi caută în raport valoarea token-ului de acces. Apare? Unde? Rulează din nou cu opțiunea de ascundere a headerului `Authorization` și verifică diferența.
:::

---


<InteractiveChallenge id="qa-s10-2" />

## Capitolul 6: Integrarea în CI/CD – testele care rulează singure 🏭

::: info 🧠 Perspectivă
În Sesiunea 4 am văzut cum lucrează o echipă Agile în Jira: sprinturi scurte, livrări frecvente. Livrările frecvente sunt posibile doar dacă verificarea calității este și ea **frecventă și automată**. CI/CD este „banda rulantă” care preia fiecare modificare de cod, o construiește, o testează și o livrează. Newman este una dintre stațiile de control de pe această bandă.
:::

### 6.1 CI, CD și pipeline-ul pe înțelesul tuturor

- **CI – Continuous Integration (integrare continuă)**: fiecare modificare de cod este integrată des (de mai multe ori pe zi) în ramura comună și verificată automat prin build și teste.
- **CD – Continuous Delivery (livrare continuă)**: codul care trece de toate verificările este pregătit automat pentru livrare. Pasul final în producție poate cere o aprobare umană.
- **CD – Continuous Deployment (implementare continuă)**: varianta extremă, în care codul care trece de toate verificările ajunge **automat** în producție, fără intervenție umană.
- **Pipeline**: succesiunea de etape automate prin care trece o modificare (build → teste → livrare), descrisă de obicei într-un fișier din proiect.

![Fig. 9 — Un pipeline CI/CD cu testele API ca „poartă de calitate”](/images/sessions/masterclass-qa-manual/qa_s10/fig09_ci_pipeline.png)
<span class="image-caption">**Fig. 9** — Un pipeline CI/CD cu testele API ca „poartă de calitate”:</span>

- **1. Commit / Pull Request**: un developer trimite o modificare în Git.
- **2. Build și teste unitare**: aplicația este compilată, iar testele unitare (baza piramidei) rulează în câteva minute.
- **3. Deploy în mediul Test**: aplicația este instalată automat pe un server de test.
- **4. Newman – teste API**: colecția rulează împotriva mediului Test. Este **poarta de calitate** (*quality gate*): exit code `1` oprește pipeline-ul.
- **5. Rapoarte**: htmlextra și JUnit sunt salvate ca artefacte, iar echipa primește notificări.
- **6. Deploy în Staging / Producție**: doar dacă toate porțile au fost trecute.

![Foto 5 — Linus Torvalds, creatorul kernel-ului Linux (1991) și al sistemului de control al versiunilor Git (2005)](/images/sessions/masterclass-qa-manual/photos/qa_s10_torvalds.jpg)
<span class="image-caption">**Foto 5** — Linus Torvalds, creatorul kernel-ului Linux (1991) și al sistemului de control al versiunilor Git (2005). Aproape orice pipeline CI/CD modern pornește de la un eveniment Git: un commit, un push sau un pull request. Sursa: Krd, Wikimedia Commons, licență CC BY-SA 4.0.</span>

::: tip 💡 Analogia QualiAdept: „Linia de asamblare cu posturi de control”
O fabrică modernă de automobile nu verifică mașina abia la final, când este gata. Are **posturi de control** de-a lungul liniei: după sudura caroseriei, după vopsire, după montarea motorului. Dacă un post găsește o problemă, linia se oprește înainte ca defectul să fie „îngropat” sub alte zece componente, unde ar costa de zece ori mai mult să fie reparat. Pipeline-ul CI/CD este linia de asamblare a software-ului, iar Newman este un post de control. Este principiul „testării timpurii” din Sesiunea 1.2, transformat în proces automat.
:::

---

![Foto 6 — Linia de asamblare de la uzina Ford din Highland Park, în 1913](/images/sessions/masterclass-qa-manual/photos/qa_s10_ford.jpg)
<span class="image-caption">**Foto 6** — Linia de asamblare de la uzina Ford din Highland Park, în 1913. Ideea de a muta produsul printr-o succesiune de posturi specializate stă și la baza pipeline-urilor CI/CD, în care fiecare etapă, inclusiv testele Newman, verifică un aspect al calității. Sursa: autor necunoscut, Wikimedia Commons, domeniu public.</span>

### 6.2 GitHub Actions – un exemplu complet

**GitHub Actions** este serviciul de CI/CD integrat în GitHub. Un pipeline (numit aici *workflow*) se descrie într-un fișier YAML din folderul `.github/workflows/` al proiectului.

![Fig. 10 — Structura unui workflow GitHub Actions](/images/sessions/masterclass-qa-manual/qa_s10/fig10_github_actions.png)
<span class="image-caption">**Fig. 10** — Structura unui workflow GitHub Actions:</span>

- **`on`**: evenimentele care pornesc workflow-ul: un `push`, un `pull_request`, o programare (`schedule`) sau pornirea manuală (`workflow_dispatch`).
- **`jobs`**: unul sau mai multe seturi de pași, fiecare rulat pe o mașină virtuală nouă (`runs-on: ubuntu-latest`).
- **`steps`**: pașii, în ordine: descărcarea codului, instalarea Node.js, instalarea Newman, rularea testelor, salvarea rapoartelor.
- **`secrets`**: valorile sensibile (token-uri, parole) sunt stocate criptat în setările repository-ului și citite cu `${{ secrets.NUME }}`. Nu apar niciodată în cod sau în loguri.

Fișierul `.github/workflows/api-tests.yml`:

```yaml
name: API tests – Simple Books

on:
  push:
    branches: [ main ]
  pull_request:
  schedule:
    - cron: "0 5 * * 1-5"      # în fiecare zi lucrătoare, la 05:00 UTC
  workflow_dispatch:            # pornire manuală din interfața GitHub

jobs:
  newman:
    runs-on: ubuntu-latest
    steps:
      - name: Descarcă codul
        uses: actions/checkout@v4

      - name: Instalează Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 22

      - name: Instalează Newman și reporterul HTML
        run: npm ci

      - name: Rulează testele API
        run: >
          npx newman run collections/simple-books.postman_collection.json
          -e environments/simple-books.postman_environment.json
          --env-var "baseUrl=${{ vars.SB_BASE_URL }}"
          -r cli,htmlextra,junit
          --reporter-htmlextra-export reports/report.html
          --reporter-junit-export reports/junit.xml
          --color off

      - name: Salvează rapoartele
        if: always()            # chiar și când testele au picat
        uses: actions/upload-artifact@v4
        with:
          name: newman-reports
          path: reports/
```

Câteva detalii importante pentru tester:

- **`npm ci`** instalează exact versiunile din `package-lock.json`, deci rularea este reproductibilă.
- **`if: always()`** la salvarea rapoartelor este esențial: fără el, pasul ar fi sărit tocmai când testele pică, adică exact când ai cea mai mare nevoie de raport.
- **`schedule`** permite rulări regulate (*nightly* sau zilnice), utile pentru a detecta probleme ale mediului sau ale serviciilor externe chiar și în zilele fără modificări de cod.
- Valoarea `cron: "0 5 * * 1-5"` înseamnă: minutul 0, ora 5 (UTC), în orice zi a lunii, în orice lună, de luni până vineri.

> 💡 **Știai că?** Termenul *continuous integration* a fost folosit de Grady Booch încă din 1991, iar practica a devenit populară la sfârșitul anilor '90 prin metodologia Extreme Programming. Unul dintre cele mai cunoscute servere CI open-source, **Jenkins**, a pornit în 2004 ca proiectul Hudson, creat de Kohsuke Kawaguchi la Sun Microsystems, și a primit numele actual în 2011.

![Foto 7 — Martin Fowler, autorul unuia dintre cele mai citite articole despre integrarea continuă (Continuous Integration, publicat inițial în 2000 și actualizat ulterior), care a contribuit decisiv la răspândirea practicii](/images/sessions/masterclass-qa-manual/photos/qa_s10_fowler.jpg)
<span class="image-caption">**Foto 7** — Martin Fowler, autorul unuia dintre cele mai citite articole despre integrarea continuă (Continuous Integration, publicat inițial în 2000 și actualizat ulterior), care a contribuit decisiv la răspândirea practicii. Sursa: Ade Oshineye, Wikimedia Commons, licență CC BY 2.0.</span>

### 6.3 Același principiu, alte platforme

| Platformă | Fișierul pipeline-ului | Comanda Newman | Afișarea rezultatelor |
|---|---|---|---|
| **GitHub Actions** | `.github/workflows/*.yml` | `npx newman run ...` | Artefacte + rezumat în tab-ul Actions |
| **GitLab CI/CD** | `.gitlab-ci.yml` | `npx newman run ... -r junit` | `artifacts:reports:junit` → tab-ul Tests al pipeline-ului |
| **Jenkins** | `Jenkinsfile` | `sh 'npx newman run ...'` | Plugin-ul JUnit → grafic de tendință |
| **Azure DevOps** | `azure-pipelines.yml` | `script: npx newman run ...` | Task-ul PublishTestResults (JUnit) |

Concluzia: odată ce știi să rulezi colecția cu o singură comandă, integrarea în **orice** platformă CI se reduce la a pune acea comandă într-un pas al pipeline-ului.

### 6.4 Strategia de rulare: ce teste, când?

Nu toate testele trebuie să ruleze la fiecare modificare. O strategie echilibrată, inspirată din piramida testării:

![Fig. 11 — Ce suită rulează la ce moment](/images/sessions/masterclass-qa-manual/qa_s10/fig11_run_strategy.png)
<span class="image-caption">**Fig. 11** — Ce suită rulează la ce moment:</span>

- **La fiecare Pull Request – smoke (sub 2 minute)**: `GET /status`, catalogul, un flux minim de comandă. Feedback rapid pentru developer.
- **La fiecare merge în main – regresie API completă (5–15 minute)**: toate folderele, inclusiv Security.
- **Nightly – regresie completă + data-driven**: toate testele, cu fișierele de date mari și mai multe iterații.
- **După deploy în Producție – smoke doar pe citire**: verificări sigure, care nu creează și nu șterg date reale.
- **Regula**: cu cât testul rulează mai des, cu atât trebuie să fie mai rapid și mai stabil.

::: warning 🕵️ Ochiul de Tester: testele instabile (flaky) sunt inamicul numărul unu
Un test care pică „din când în când”, fără o schimbare de cod, distruge încrederea în pipeline. După câteva alarme false, echipa începe să ignore culoarea roșie, iar un defect real va trece neobservat. Cauzele tipice în testele API sunt datele partajate între rulări (e-mailuri repetate → 409), dependențele de ordine, limitele de timp prea strânse pe un mediu lent și serviciile externe instabile. Tratamentul: date unice (Sesiunea 9), teste independente, limite de timp realiste (`--timeout-request`) și **carantină**. Un test instabil se scoate temporar din poarta de calitate și primește un tichet Jira dedicat, nu un `-x` care ascunde totul.
:::

---

## Capitolul 7: Practică – proiectul de automatizare Simple Books API 🧪

::: info 🧠 Perspectivă
Am parcurs toate piesele: instalarea, rularea, opțiunile, rapoartele și CI/CD. În acest capitol le asamblăm într-un proiect complet, cu structura folosită de echipele profesioniste. Este și o repetiție generală pentru **Proiectul Final** al cursului, unde vei livra o colecție Postman rulată cu Newman ca parte din testarea cap-la-cap.
:::

### 7.1 Structura proiectului

![Fig. 12 — Structura unui proiect de teste API cu Newman](/images/sessions/masterclass-qa-manual/qa_s10/fig12_project_structure.png)
<span class="image-caption">**Fig. 12** — Structura unui proiect de teste API cu Newman:</span>

- **`collections/`**: colecția exportată din Postman (Collection v2.1).
- **`environments/`**: fișierele mediilor (Test, Staging), **fără secrete** în valorile inițiale.
- **`data/`**: fișierele CSV/JSON pentru testarea data-driven.
- **`reports/`**: rapoartele generate. Folderul este exclus din Git prin `.gitignore`.
- **`package.json` și `package-lock.json`**: versiunile fixate ale Newman și ale reporterilor, plus scripturile de rulare.
- **`.github/workflows/`**: pipeline-ul CI.
- **`README.md`**: cum se instalează și cum se rulează proiectul, în cinci rânduri.

### 7.2 Scripturile npm: comenzi lungi cu nume scurte

În `package.json`, secțiunea `scripts` permite definirea unor comenzi cu nume scurte:

```json
{
  "name": "simple-books-api-tests",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "test:smoke": "newman run collections/simple-books.postman_collection.json -e environments/test.postman_environment.json --folder \"01 – Books\"",
    "test:api": "newman run collections/simple-books.postman_collection.json -e environments/test.postman_environment.json -r cli,htmlextra --reporter-htmlextra-export reports/report.html",
    "test:data": "newman run collections/simple-books.postman_collection.json -e environments/test.postman_environment.json --folder \"04 – Data Driven\" -d data/orders.csv"
  },
  "devDependencies": {
    "newman": "^6.0.0",
    "newman-reporter-htmlextra": "^1.23.0"
  }
}
```

Oricine din echipă rulează acum testele cu o comandă simplă, fără să-și amintească opțiunile:

```bash
npm run test:smoke
npm run test:api
npm run test:data
```

Versiunile din `devDependencies` sunt doar un exemplu. Folosește-le pe cele pe care `npm install` le scrie efectiv în fișierul tău.

### 7.3 Checklist-ul de calitate al unui proiect Newman

| # | Verificare | De ce |
|---|---|---|
| 1 | Colecția rulează cu succes de la zero, pe un calculator curat | Nu depinde de date „rămase” local |
| 2 | Niciun secret în colecție, în fișierele de mediu sau în Git | Securitate |
| 3 | Fiecare rulare generează date unice | Rulări repetate fără 409 |
| 4 | Testele independente sunt separate de fluxurile înlănțuite | Un eșec nu ascunde restul |
| 5 | Exit code-ul nu este suprimat (`-x`) fără un motiv documentat | Poarta de calitate funcționează |
| 6 | Rapoartele se salvează chiar și la eșec (`if: always()`) | Diagnostic posibil |
| 7 | Versiunile Newman și ale reporterilor sunt fixate în `package.json` | Rulări reproductibile |
| 8 | README-ul explică instalarea și rularea | Orice coleg poate prelua proiectul |
| 9 | Suita smoke rulează în sub 2 minute | Feedback rapid la Pull Request |
| 10 | Testele instabile au tichete și sunt în carantină | Încrederea în pipeline |

::: warning 🕵️ Ochiul de Tester: raportul de eșec perfect
Când pipeline-ul pică, bug report-ul tău în Jira (Sesiunea 4) are acum dovezi foarte puternice. Include linkul către rularea pipeline-ului, raportul htmlextra atașat, cererea exactă și răspunsul primit (din raport), commit-ul care a declanșat rularea și rezultatul ultimei rulări reușite. Ultima informație este deosebit de valoroasă: dacă rularea de la 10:00 a trecut și cea de la 10:30 a picat, developerul știe că defectul se află într-una dintre modificările din acele 30 de minute.
:::

---

::: info 🧪 Exercițiu de reflexie
Construiește proiectul complet `simple-books-api-tests` cu structura din Fig. 12, cu cele trei scripturi npm și cu un fișier de date cu cel puțin 8 cazuri (inclusiv diacritice, apostrof, nume de un caracter, `bookId` inexistent și invalid). Dacă ai un cont GitHub, publică proiectul într-un repository privat, adaugă workflow-ul din 6.2 și urmărește prima rulare automată în tab-ul Actions. Descarcă artefactul cu raportul HTML. Felicitări: ai construit primul tău pipeline de testare automată.
:::

---

## Capitolul Bonus: Când automatizarea a mers prea repede – trei incidente reale 📜

::: info 🧠 Perspectivă
CI/CD și automatizarea sunt instrumente extraordinare, dar au și o față întunecată: o greșeală automatizată se propagă cu viteza automatizării. Poveștile de mai jos arată cum o configurație, o expresie regulată și un script de CI compromis au afectat, în câteva minute, milioane de oameni și mii de companii. Lecțiile lor se traduc direct în bune practici pentru pipeline-ul tău.
:::

### B.1 Fastly – un site oprește o parte din internet (8 iunie 2021)

Fastly este o rețea de distribuire a conținutului (CDN) folosită de mari site-uri din lume pentru a servi pagini rapid, din servere apropiate de utilizator. Pe 8 iunie 2021, în jurul orei 10:00 UTC, site-uri precum Amazon, Reddit, The New York Times, The Guardian, GOV.UK și multe altele au devenit inaccesibile, afișând erori **503**.

Cauza, explicată public de Fastly chiar în aceeași zi: în mai 2021, compania livrase o actualizare de software care conținea un **defect latent**. Pe 8 iunie, un singur client a făcut o **modificare validă** de configurație, perfect legitimă. Aceasta a declanșat defectul, iar aproximativ **85% din rețeaua Fastly** a început să întoarcă erori. Problema a fost identificată în aproximativ un minut, iar majoritatea serviciilor și-au revenit în mai puțin de o oră.

**Lecția pentru tester**: defectul nu se afla în modificarea clientului, ci în software-ul livrat cu o lună înainte, care nu fusese testat cu acea combinație de configurații. Testarea data-driven (capitolul 4) există exact pentru astfel de situații: combinații de date de intrare valide, dar neobișnuite. Iar un sistem bine construit nu trebuie să „cadă” la date valide. Este regula „5xx = defect” din Sesiunea 8, la scară globală.

### B.2 Cloudflare și expresia regulată care a blocat procesoarele (2 iulie 2019)

Pe 2 iulie 2019, Cloudflare, una dintre cele mai mari rețele de securitate și CDN din lume, a avut o pană globală de aproximativ **27 de minute**. Milioane de site-uri protejate de Cloudflare au afișat erori **502 Bad Gateway**.

Cauza: o nouă regulă pentru firewall-ul aplicațiilor web (WAF), scrisă ca **expresie regulată** (*regular expression*), conținea un tipar care provoca un fenomen numit *catastrophic backtracking*. Pentru anumite texte, motorul de expresii regulate făcea un număr exploziv de încercări, iar procesoarele serverelor au ajuns la **100% încărcare** pe tot globul. Regula a fost livrată **simultan pe toată rețeaua**, nu treptat, așa că nu a existat niciun grup mic de servere pe care problema să fie observată mai întâi. În raportul public detaliat, Cloudflare a anunțat apoi schimbări de proces, inclusiv livrarea treptată a regulilor și protecții împotriva consumului excesiv de CPU.

**Lecția pentru tester**: un pipeline CI/CD bun nu livrează „totul, peste tot, deodată”. Livrarea treptată (*staged rollout*, *canary release*), cu teste smoke automate după fiecare etapă (Fig. 11), limitează impactul. Iar testele de performanță de bază, cum ar fi `--timeout-request` și verificările de `responseTime`, pot surprinde o regresie de performanță înainte să ajungă în producție.

![Foto 8 — Ecran de informare din aeroportul LaGuardia (New York) blocat într-un „ecran albastru” pe 19 iulie 2024, în timpul incidentului CrowdStrike, când o actualizare livrată simultan pe milioane de calculatoare a blocat sistemele Windows din întreaga lume](/images/sessions/masterclass-qa-manual/photos/qa_s10_bsod.jpg)
<span class="image-caption">**Foto 8** — Ecran de informare din aeroportul LaGuardia (New York) blocat într-un „ecran albastru” pe 19 iulie 2024, în timpul incidentului CrowdStrike, când o actualizare livrată simultan pe milioane de calculatoare a blocat sistemele Windows din întreaga lume. Este încă un argument pentru livrarea treptată, cu verificări automate după fiecare etapă. Sursa: Smishra1, Wikimedia Commons, licență CC BY-SA 4.0.</span>

### B.3 Codecov – scriptul de CI care trimitea secretele altcuiva (2021)

Codecov este un serviciu popular care măsoară acoperirea codului de către teste (*code coverage*, conceptul din Sesiunea 6). Mii de companii îl foloseau în pipeline-uri CI printr-un mic script, **Bash Uploader**, descărcat și rulat automat la fiecare build.

În aprilie 2021, Codecov a anunțat că atacatori obținuseră acces la infrastructura lui și **modificaseră scriptul** începând de la sfârșitul lunii ianuarie 2021. Versiunea compromisă făcea tot ce făcea înainte, dar, în plus, **trimitea discret variabilele de mediu** ale pipeline-ului (inclusiv token-uri, chei de acces și parole stocate ca secrete CI) către un server controlat de atacatori. Timp de aproximativ două luni, fiecare build al clienților care foloseau scriptul a expus potențial aceste secrete. Multe companii au fost nevoite să-și rotească (schimbe) cheile și token-urile.

**Lecția pentru tester**: pipeline-ul CI este un mediu privilegiat, cu acces la secrete. Fiecare instrument și script pe care îl adaugi în el (inclusiv reporteri Newman sau pachete npm) este cod care rulează cu acces la acele secrete. Bunele practici din această sesiune sunt și măsuri de securitate: versiuni fixate și verificate (`package-lock.json`, `npm ci`), secrete transmise doar prin mecanismul dedicat (`${{ secrets.… }}`), token-uri cu drepturi minime și durată scurtă și rapoarte verificate înainte de publicare.

> 💡 **Știai că?** Cu această sesiune încheiem **Modulul 3 – Testare Web și API**. Ai pornit de la pixelii interfeței grafice (Sesiunea 7), ai coborât în conversațiile HTTP (Sesiunea 8), le-ai automatizat în Postman (Sesiunea 9) și le-ai transformat într-o plasă de siguranță care rulează singură (Sesiunea 10). În Modulul 4 coborâm încă un etaj, la fundația oricărei aplicații: **baza de date**. Vei învăța să verifici direct, cu SQL, că ce a „spus” API-ul este exact ce s-a salvat.


<InteractiveChallenge id="qa-s10-3" />
