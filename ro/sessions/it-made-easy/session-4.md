# Sesiunea 4: Sistemul de Operare - Managementul Caosului

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/it-made-easy/session-4.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
</div>

---

## Capitolul 1: Ce este un Sistem de Operare? — Rolul de mediator între om și hardware 🧭

::: info 🧠 Perspectivă
În primele trei sesiuni am construit, pas cu pas, „corpul” calculatorului: tranzistorii și procesorul (Sesiunea 1), ierarhia memoriei și magistralele (Sesiunea 2), biții, porțile logice și circuitele care adună fizic 1 + 1 (Sesiunea 3). Avem acum o mașinărie incredibil de rapidă, dar complet „needucată”. Procesorul execută orbește orice instrucțiune primește, memoria păstrează orice bit i se dă, iar discul, placa video și tastatura așteaptă comenzi într-un limbaj electric specific fiecăruia. Cine pune ordine în acest haos? Cine decide care program folosește procesorul, unde este scris un fișier pe disc sau ce se întâmplă când apeși o tastă? Răspunsul este cel mai important program de pe orice calculator: **Sistemul de Operare (SO / OS — Operating System)**.
:::

### 1.1 O lume fără Sistem de Operare

În anii '50, calculatoarele nu aveau Sistem de Operare. Fiecare program era încărcat manual, de un **operator uman**, folosind cartele perforate sau benzi magnetice.

- **Un singur program odată:** Calculatorul executa un program de la început până la sfârșit. Abia apoi operatorul încărca următorul program („job”).
- **Fiecare program își controla singur hardware-ul:** Programatorul trebuia să scrie el însuși codul care citea de pe bandă, care trimitea date la imprimantă sau care gestiona memoria. Același cod de bază era rescris iar și iar, în fiecare program.
- **Timp pierdut enorm:** Calculatoarele, care costau milioane de dolari, stăteau nefolosite în timp ce operatorii schimbau benzile.

![Foto 1 — Doi operatori lucrând la un calculator IBM 704 la centrul de cercetare NACA Langley, în 1957](/images/sessions/it-made-easy/photos/s4_ibm704.jpg)
<span class="image-caption">**Foto 1** — Doi operatori lucrând la un calculator IBM 704 la centrul de cercetare NACA Langley, în 1957. Pe atunci, programele erau încărcate manual, unul după altul, de operatori umani. Sursa: NASA, Wikimedia Commons, domeniu public.</span>

Primele Sisteme de Operare (anii '50–'60) au apărut exact pentru a automatiza munca operatorului: încărcarea automată a programelor una după alta (**Batch Processing**). În 1969, la Bell Labs, **Ken Thompson** și **Dennis Ritchie** au creat **UNIX**, un sistem atât de bine gândit încât ideile sale stau astăzi la baza Linux, macOS, Android și iOS.

![Foto 2 — Un minicalculator DEC PDP-11/70, din familia PDP-11 pe care Ken Thompson și Dennis Ritchie au dezvoltat UNIX în anii '70 (Living Computer Museum, Seattle)](/images/sessions/it-made-easy/photos/s4_pdp11_70.jpg)
<span class="image-caption">**Foto 2** — Un minicalculator DEC PDP-11/70, din familia PDP-11 pe care Ken Thompson și Dennis Ritchie au dezvoltat UNIX în anii '70 (Living Computer Museum, Seattle). Sursa: Joe Mabel, Wikimedia Commons, licență CC BY-SA 3.0.</span>

### 1.2 Cele trei roluri ale Sistemului de Operare

Orice Sistem de Operare modern, fie că rulează pe un laptop, pe un telefon sau pe un server din cloud, îndeplinește trei roluri fundamentale:

- **1. Mediatorul (Abstractizarea hardware-ului):** Ascunde complexitatea hardware-ului în spatele unor concepte simple. Un programator nu trebuie să știe pe ce sector magnetic sau în ce celulă NAND Flash ajung datele. El spune doar: „salvează fișierul `raport.pdf`”. SO-ul se ocupă de restul.
- **2. Arbitrul (Managementul resurselor):** Pe calculatorul tău rulează simultan sute de programe, dar există un număr limitat de nuclee, de memorie RAM și de spațiu pe disc. SO-ul decide **cine** primește **ce** resursă, **când** și **pentru cât timp**.
- **3. Paznicul (Protecția și securitatea):** Împiedică un program să citească memoria altui program, împiedică un utilizator obișnuit să șteargă fișierele sistemului și izolează un program defect, astfel încât căderea lui să nu blocheze întregul calculator.

### 1.3 Componentele unui Sistem de Operare

Când spunem „Windows” sau „Linux”, ne referim de fapt la un ansamblu de componente, organizate pe straturi:

- **Kernel-ul (Nucleul):** Inima sistemului. Rulează cu drepturi depline asupra hardware-ului și gestionează procesele, memoria, fișierele și dispozitivele. Îl vom studia în detaliu în Capitolul 2.
- **Driverele:** Module de cod care „traduc” comenzile generale ale kernel-ului în comenzile specifice unui anumit dispozitiv (o anumită placă video, o anumită imprimantă). Le vom studia în Capitolul 6.
- **Bibliotecile de sistem și API-urile:** Seturi de funcții gata scrise, puse la dispoziția programatorilor (ex: Win32 API pe Windows, biblioteca `libc` pe Linux).
- **Interfața cu utilizatorul (Shell-ul):** Poate fi textuală (**CLI** — Command Line Interface: Command Prompt, PowerShell, Bash) sau grafică (**GUI** — Graphical User Interface: ferestre, iconițe, meniuri).
- **Utilitarele de sistem:** Programe precum Task Manager, Explorer, Settings sau Terminal.

![Fig. 1 — Straturile unui sistem de calcul, de la hardware la utilizator](/images/sessions/it-made-easy/s4/fig01_straturi_so.png)
<span class="image-caption">**Fig. 1** — Straturile unui sistem de calcul, de la hardware la utilizator:</span>

- **Hardware (baza):** CPU, RAM, disc, placă video, periferice, adică tot ce am studiat în Modulul 1.
- **Kernel + Drivere:** Singurul strat care „vorbește” direct cu hardware-ul.
- **Biblioteci de sistem și API-uri:** „Meniul” de servicii oferite programelor.
- **Aplicații:** Browser, Word, jocuri, IDE-uri, framework-uri de testare.
- **Utilizatorul (vârful):** Interacționează cu aplicațiile și cu interfața grafică sau textuală, fără să vadă vreodată straturile de dedesubt.

### 1.4 Marile familii de Sisteme de Operare

- **Windows (Microsoft):** Dominant pe calculatoarele personale și de birou. Se bazează pe kernel-ul **Windows NT**.
- **Familia UNIX și Linux:** **Linux** (creat în 1991 de Linus Torvalds) rulează pe marea majoritate a serverelor din Internet, a supercalculatoarelor și a mediilor cloud, inclusiv pe agenții de CI/CD și în containerele Docker.

![Foto 3 — Linus Torvalds, creatorul kernel-ului Linux (1991) și al sistemului Git (2005), la LinuxCon Europe 2014, Düsseldorf](/images/sessions/it-made-easy/photos/s4_torvalds.jpg)
<span class="image-caption">**Foto 3** — Linus Torvalds, creatorul kernel-ului Linux (1991) și al sistemului Git (2005), la LinuxCon Europe 2014, Düsseldorf. Sursa: Krd, Wikimedia Commons, licență CC BY-SA 4.0.</span>

- **macOS și iOS (Apple):** Construite pe un kernel derivat din UNIX, numit **XNU**.
- **Android (Google):** Construit pe kernel-ul Linux, este cel mai răspândit Sistem de Operare din lume ca număr de dispozitive.
- **RTOS (Real-Time Operating Systems):** Sisteme de Operare specializate, care garantează un timp de reacție strict (în microsecunde): în mașini (ABS, airbag), avioane, dispozitive medicale sau roboți industriali.

::: tip 💡 Analogia QualiAdept: „Recepția unui hotel de lux”
Imaginează-ți un hotel uriaș. Oaspeții (aplicațiile) au tot felul de cereri: o cameră, room service, o mașină de la aeroport, spălătorie. Dar oaspeții **nu intră niciodată** în bucătărie, în camera centralei termice sau în biroul de contabilitate. Ei se adresează **recepției** (Sistemul de Operare).

- Recepția **traduce** cererea („vreau o cafea”) în comenzi precise pentru personalul din spate (Abstractizarea).
- Recepția **împarte** camerele, mesele din restaurant și mașinile, astfel încât să nu existe doi oaspeți în aceeași cameră (Managementul resurselor).
- Recepția **nu dă** cheia camerei 204 oaspetelui din camera 305 (Protecția).

Fără recepție, fiecare oaspete ar intra în bucătărie să-și gătească singur, iar hotelul s-ar transforma rapid în haos.
:::

::: warning 🕵️ Ochiul de Tester: „Pe Windows merge, pe Linux pică!”
Sistemul de Operare nu este un detaliu invizibil pentru un tester. Este o variabilă de test esențială. Multe dintre cele mai frustrante bug-uri apar doar pe un anumit SO:

- **Separatorul de cale:** Windows folosește `\` (`C:\proiect\date\test.json`), iar Linux și macOS folosesc `/` (`/home/ana/proiect/date/test.json`). Un test automat care are calea „hardcodată” cu `\` va funcționa pe laptopul tău cu Windows, dar va pica pe agentul de CI cu Linux.
- **Majuscule și minuscule (Case Sensitivity):** Pe Windows, `Logo.png` și `logo.png` sunt același fișier. Pe Linux sunt două fișiere diferite. O imagine care se încarcă perfect local poate lipsi complet pe serverul de producție.
- **Sfârșitul de linie:** Windows termină fiecare linie de text cu două caractere invizibile (`CRLF`), iar Linux cu unul singur (`LF`). Comparațiile de fișiere text și scripturile Bash pot eșua din această cauză.
- **Matricea de compatibilitate:** Un plan de testare profesionist specifică exact pe ce Sisteme de Operare și versiuni se testează (ex: Windows 11, macOS 15, Ubuntu 24.04, Android 15, iOS 18).
:::

::: info 🧪 Exercițiu de reflexie
Deschide **Task Manager** pe Windows (`Ctrl + Shift + Esc`) sau **Activity Monitor** pe macOS. Câte procese rulează în acest moment pe calculatorul tău? Câte dintre ele le-ai pornit tu în mod conștient? Cine crezi că a pornit restul și ce rol ar putea avea?
:::

---

## Capitolul 2: Kernel-ul — Inima Invizibilă (User Space vs. Kernel Space) ❤️

::: info 🧠 Perspectivă
În Sesiunea 2 am văzut că, la pornirea calculatorului, BIOS-ul sau UEFI-ul trezesc hardware-ul și caută pe disc un program de încărcare (**Bootloader**). Bootloader-ul are o singură misiune: să încarce în memorie **Kernel-ul**. Din acel moment și până la oprirea calculatorului, kernel-ul preia controlul total. Este primul program care pornește, ultimul care se oprește și singurul care are acces nelimitat la hardware. Fără să-l vezi vreodată, el decide fiecare microsecundă din viața calculatorului tău.
:::

### 2.1 Ce face Kernel-ul?

Kernel-ul este nucleul Sistemului de Operare și are patru responsabilități principale (pe care le vom detalia în capitolele următoare):

- **Managementul proceselor:** Creează, programează și oprește programele (Capitolul 3).
- **Managementul memoriei:** Decide ce zonă din RAM aparține fiecărui program (Capitolul 4).
- **Sistemul de fișiere:** Organizează datele de pe disc (Capitolul 5).
- **Comunicarea cu dispozitivele:** Prin drivere și întreruperi (Capitolul 6).

### 2.2 Inelele de Protecție — User Space vs. Kernel Space

Dacă orice program ar avea acces direct la hardware, un singur program defect (sau rău intenționat) ar putea șterge discul, citi parolele din memoria altui program sau bloca procesorul. Pentru a preveni acest lucru, procesoarele moderne au la nivel de hardware (în siliciu!) mai multe **niveluri de privilegiu**, numite **Inele de Protecție (Protection Rings)**.

- **Ring 0 — Kernel Mode (Kernel Space):** Nivelul cu privilegii maxime. Codul care rulează aici poate executa **orice** instrucțiune a procesorului și poate accesa **orice** adresă de memorie. Aici rulează kernel-ul și majoritatea driverelor.
- **Ring 3 — User Mode (User Space):** Nivelul cu privilegii minime. Aici rulează **toate aplicațiile**: browserul, Word, IDE-ul, jocurile, testele tale automate. Codul de aici **nu poate** accesa direct hardware-ul și nici memoria altor programe.
- **Inelele 1 și 2:** Există în arhitectura x86, dar sunt foarte rar folosite de Sistemele de Operare moderne.

Dacă o aplicație din Ring 3 încearcă să execute o instrucțiune privilegiată, **procesorul însuși** blochează operația și anunță kernel-ul, care de obicei oprește aplicația.

![Fig. 2 — Inelele de Protecție ale procesorului](/images/sessions/it-made-easy/s4/fig02_inele_protectie.png)
<span class="image-caption">**Fig. 2** — Inelele de Protecție ale procesorului:</span>

- **Centrul (Ring 0):** Kernel-ul, cu acces total la hardware.
- **Inelele intermediare (Ring 1 și 2):** Rezervate, rar folosite.
- **Inelul exterior (Ring 3):** Aplicațiile utilizatorului, cu acces restricționat.
- **Regula:** Cu cât te apropii de centru, cu atât ai mai multă putere și cu atât o greșeală are consecințe mai grave.

### 2.3 Apelurile de Sistem (System Calls) — Poarta dintre cele două lumi

Dacă aplicațiile nu pot atinge hardware-ul, cum reușește totuși browserul să salveze un fișier sau să trimită date pe Internet? Răspunsul: **cere voie kernel-ului**, printr-un mecanism controlat numit **Apel de Sistem (System Call / Syscall)**.

Să urmărim ce se întâmplă când un program Python scrie un text într-un fișier:

```python
with open("raport.txt", "w") as f:
    f.write("Test PASSED")
```

1. **User Space:** Interpretorul Python apelează funcții din biblioteca de sistem (ex: `libc` pe Linux).
2. **Trecerea graniței:** Biblioteca pune într-un registru al procesorului **numărul apelului de sistem** dorit (ex: `openat`, apoi `write`) și execută o instrucțiune specială (`syscall` pe x86-64).
3. **Comutarea în Ring 0:** Procesorul trece automat în Kernel Mode și sare la o adresă fixă din kernel, stabilită dinainte.
4. **Kernel Space:** Kernel-ul verifică dacă programul are dreptul să scrie în acel fișier, apoi transmite comanda sistemului de fișiere și driverului de disc.
5. **Întoarcerea:** Kernel-ul pune rezultatul (succes sau un cod de eroare) într-un registru și readuce procesorul în User Mode, înapoi în programul Python.

Un program obișnuit face mii de apeluri de sistem pe secundă: deschide fișiere, alocă memorie, trimite pachete pe rețea, citește ora exactă.

![Fig. 3 — Drumul unui apel de sistem, de la aplicație până la hardware și înapoi](/images/sessions/it-made-easy/s4/fig03_system_call.png)
<span class="image-caption">**Fig. 3** — Drumul unui apel de sistem, de la aplicație până la hardware și înapoi:</span>

- **Aplicația (User Space):** Apelează o funcție de nivel înalt (`f.write()`).
- **Biblioteca de sistem:** Pregătește apelul de sistem (`write`).
- **Granița User/Kernel:** Instrucțiunea `syscall` comută procesorul din Ring 3 în Ring 0.
- **Kernel-ul:** Verifică permisiunile și direcționează cererea către subsistemul potrivit.
- **Driverul și Hardware-ul:** Execută fizic operația pe disc.
- **Întoarcerea:** Rezultatul parcurge drumul invers, până în aplicație.

### 2.4 Tipuri de Kernel

Inginerii au dezbătut zeci de ani cât de „mare” ar trebui să fie kernel-ul:

- **Kernel Monolitic (ex: Linux):** Aproape toate serviciile (procese, memorie, fișiere, drivere, rețea) rulează împreună în Kernel Space. **Avantaj:** viteză foarte mare, pentru că componentele comunică direct. **Dezavantaj:** o eroare într-un driver poate prăbuși întregul sistem.
- **Microkernel (ex: QNX, MINIX):** În Kernel Space rămâne doar strictul necesar (planificarea proceselor, memoria, comunicarea dintre procese). Driverele și sistemul de fișiere rulează ca programe separate în User Space. **Avantaj:** stabilitate și securitate, pentru că un driver defect poate fi repornit fără să cadă sistemul. **Dezavantaj:** comunicarea dintre componente este mai lentă. QNX este folosit, de exemplu, în sistemele multimedia și de bord ale multor automobile.
- **Kernel Hibrid (ex: Windows NT, XNU de la macOS):** Un compromis între cele două modele.

::: tip 💡 Analogia QualiAdept: „Ghișeul băncii și seiful”
Gândește-te la o bancă. Clienții (aplicațiile) stau în sala publică (**User Space**). Banii sunt în seif (**hardware-ul**), iar în seif au acces doar angajații autorizați (**kernel-ul**, în **Kernel Space**).

Un client nu poate intra în seif să-și ia singur banii. El completează un formular și se prezintă la **ghișeu** (**System Call**). Casierul verifică actul de identitate și soldul contului (permisiunile), intră în seif, aduce suma și o înmânează clientului prin fereastra ghișeului. Dacă clientul încearcă să sară peste ghișeu, alarma (procesorul) se declanșează imediat și paza (kernel-ul) îl scoate din bancă.
:::

::: warning 🕵️ Ochiul de Tester: Crash de aplicație vs. Crash de sistem
Granița dintre User Space și Kernel Space explică de ce unele erori sunt „mici”, iar altele sunt catastrofale:

- **Crash în User Space:** Aplicația se închide brusc („Aplicația nu mai răspunde”), dar restul calculatorului funcționează normal. Kernel-ul a izolat problema și a eliberat resursele aplicației. Pentru tester: colectează **log-urile** aplicației și eventualul **crash dump**.
- **Crash în Kernel Space:** Dacă un driver sau kernel-ul face o greșeală, nimeni nu mai poate „face curat”. Rezultatul este faimosul **BSOD (Blue Screen of Death)** pe Windows sau **Kernel Panic** pe Linux și macOS. Întregul sistem se oprește.
- **Testarea permisiunilor:** Multe bug-uri apar doar când aplicația rulează cu un utilizator fără drepturi de administrator. O aplicație care funcționează doar dacă este pornită cu „Run as administrator” are, aproape sigur, o problemă de design. Testează întotdeauna și cu un cont standard, iar erorile de tip `Access Denied` (Windows) sau `Permission denied` / `EACCES` (Linux) trebuie să fie tratate elegant, cu un mesaj clar pentru utilizator.
:::

::: info 🧪 Exercițiu de reflexie
Gândește-te la ultima aplicație care ți s-a blocat. S-a închis doar aplicația sau a trebuit să repornești întregul calculator? Pe baza a ceea ce ai învățat în acest capitol, în care „inel” crezi că s-a produs eroarea în fiecare dintre cele două situații?
:::

---


<InteractiveChallenge id="it-s4-1" />

## Capitolul 3: Managementul Proceselor — Cum împarte SO-ul timpul CPU (Scheduling & Context Switching) ⏱️

::: info 🧠 Perspectivă
În Sesiunea 1 am aflat că un nucleu de procesor execută, la un moment dat, **o singură** instrucțiune dintr-un singur fir de execuție. Și totuși, chiar acum, pe calculatorul tău rulează „simultan” browserul, muzica, antivirusul, clientul de e-mail și câteva sute de procese de sistem. Cum este posibil acest lucru cu doar 4, 8 sau 16 nuclee? Secretul este o iluzie perfect regizată de Sistemul de Operare: **multitasking-ul prin împărțirea timpului**.
:::

### 3.1 Program, Proces și Thread

Trei termeni care sunt adesea confundați, dar au sensuri foarte diferite:

- **Programul:** Un fișier static pe disc (ex: `chrome.exe`). Este doar o listă de instrucțiuni care „doarme”.
- **Procesul:** Un program **în execuție**. Când pornești un program, SO-ul creează un proces care primește: un identificator unic (**PID** — Process ID), propriul spațiu de memorie, fișierele deschise și propriii regiștri. Același program poate rula în mai multe procese simultan (Chrome creează câte un proces separat pentru multe dintre tab-uri).
- **Thread-ul (Firul de execuție):** O „linie de lucru” din interiorul unui proces. Un proces poate avea mai multe thread-uri, care **împart aceeași memorie**, dar execută părți diferite ale codului (ex: un thread descarcă un fișier, altul actualizează interfața).

Pentru fiecare proces, kernel-ul păstrează o „fișă de identitate” numită **PCB (Process Control Block)**, care conține: PID-ul, starea procesului, valorile salvate ale regiștrilor, prioritatea și harta memoriei.

### 3.2 Ciclul de viață al unui proces

Un proces trece, de-a lungul vieții sale, prin mai multe **stări**:

- **New (Nou):** Procesul este în curs de creare.
- **Ready (Pregătit):** Procesul este gata să ruleze și așteaptă la „coadă” să primească un nucleu de procesor.
- **Running (În execuție):** Instrucțiunile procesului sunt executate efectiv de un nucleu.
- **Waiting / Blocked (În așteptare):** Procesul așteaptă un eveniment extern: un fișier de pe disc, un pachet de pe rețea, o apăsare de tastă. În acest timp, **nu consumă** deloc timp de procesor.
- **Terminated (Terminat):** Procesul și-a încheiat execuția, iar SO-ul îi eliberează resursele.

![Fig. 4 — Diagrama stărilor unui proces](/images/sessions/it-made-easy/s4/fig04_stari_proces.png)
<span class="image-caption">**Fig. 4** — Diagrama stărilor unui proces:</span>

- **New → Ready:** Procesul a fost creat și intră în coada de așteptare.
- **Ready → Running:** Planificatorul (Scheduler-ul) îi alocă un nucleu.
- **Running → Ready:** I s-a terminat cuanta de timp (preempțiune).
- **Running → Waiting:** Procesul a cerut o operație lentă (I/O).
- **Waiting → Ready:** Operația s-a terminat; procesul revine la coadă.
- **Running → Terminated:** Procesul s-a încheiat.

### 3.3 Scheduler-ul — Dirijorul timpului

**Scheduler-ul (Planificatorul)** este componenta kernel-ului care decide, de sute sau mii de ori pe secundă, **ce proces rulează pe ce nucleu**.

- **Cuanta de timp (Time Slice):** Fiecare proces primește un interval scurt de timp pe procesor, de ordinul **milisecundelor**. Când cuanta expiră, un ceas hardware (timer) generează o întrerupere, iar kernel-ul îi ia procesorul procesului curent (**preempțiune**) și îl dă altuia.
- **Iluzia simultaneității:** Pentru că aceste schimbări au loc de sute de ori pe secundă, ochiul și urechea umană percep execuția ca fiind continuă.

Principalii algoritmi de planificare:

- **FCFS (First Come, First Served):** Primul venit, primul servit. Simplu, dar un proces lung blochează toate procesele scurte din spatele lui („efectul convoi”).
- **SJF (Shortest Job First):** Procesele cele mai scurte sunt servite primele. Eficient, dar este greu de știut dinainte cât va dura un proces.
- **Round Robin:** Fiecare proces primește pe rând aceeași cuantă de timp, într-o buclă circulară. Corect și previzibil.
- **Planificarea cu Priorități:** Procesele importante (ex: interfața grafică, sunetul) primesc prioritate în fața celor de fundal (ex: indexarea fișierelor).
- **În practică:** Sistemele moderne combină aceste idei. Linux a folosit mulți ani planificatorul **CFS (Completely Fair Scheduler)**, înlocuit în 2023 de **EEVDF**, iar Windows folosește un sistem cu 32 de niveluri de prioritate.

![Fig. 5 — Comparație între planificarea FCFS și Round Robin pentru trei procese (A = 8 ms, B = 2 ms, C = 4 ms)](/images/sessions/it-made-easy/s4/fig05_fcfs_vs_round_robin.png)
<span class="image-caption">**Fig. 5** — Comparație între planificarea FCFS și Round Robin pentru trei procese (A = 8 ms, B = 2 ms, C = 4 ms):</span>

- **FCFS (sus):** A rulează 8 ms fără întrerupere, apoi B, apoi C. Procesul B, deși durează doar 2 ms, așteaptă 8 ms înainte să înceapă.
- **Round Robin cu cuanta de 2 ms (jos):** A, B și C alternează la fiecare 2 ms. B se termină după doar 4 ms, iar sistemul pare mult mai „receptiv”.
- **Concluzia:** Round Robin nu face procesorul mai rapid, dar împarte timpul mai corect.

### 3.4 Context Switching — Schimbarea de context

Ce se întâmplă exact atunci când scheduler-ul ia procesorul de la procesul A și îl dă procesului B? Acest moment se numește **Context Switch** (Schimbare de Context):

1. **Întreruperea:** Timer-ul hardware anunță că cuanta procesului A a expirat.
2. **Salvarea contextului lui A:** Kernel-ul copiază valorile tuturor regiștrilor procesorului (inclusiv **Program Counter-ul**, care indică următoarea instrucțiune) în PCB-ul procesului A.
3. **Alegerea următorului proces:** Scheduler-ul alege procesul B din coada Ready.
4. **Restaurarea contextului lui B:** Kernel-ul încarcă în regiștri valorile salvate anterior în PCB-ul lui B și comută harta memoriei.
5. **Reluarea:** Procesul B continuă exact de la instrucțiunea la care fusese oprit, fără să „știe” că a fost întrerupt.

- **Costul:** Un context switch durează de obicei câteva **microsecunde**. Pare puțin, dar procesorul nu face nimic util în acest timp. În plus, memoria Cache (Sesiunea 2) conține date ale procesului vechi, așa că noul proces pornește „la rece”. Prea multe schimbări de context încetinesc vizibil sistemul.

![Fig. 6 — Cronologia unei schimbări de context între Procesul A și Procesul B](/images/sessions/it-made-easy/s4/fig06_context_switch.png)
<span class="image-caption">**Fig. 6** — Cronologia unei schimbări de context între Procesul A și Procesul B:</span>

- **Procesul A rulează** (User Mode).
- **Întreruperea timer-ului:** Comutare în Kernel Mode.
- **Salvare:** Regiștrii lui A sunt scriși în PCB A.
- **Restaurare:** Regiștrii lui B sunt citiți din PCB B.
- **Procesul B rulează** (User Mode).
- **Zona hașurată:** Timpul „pierdut” de procesor pentru administrare (overhead).

::: tip 💡 Analogia QualiAdept: „Maestrul de șah în simultan”
Imaginează-ți un mare maestru de șah care joacă **simultan** cu 30 de adversari, așezați în cerc. El se oprește la fiecare tablă doar câteva secunde, face o mutare și trece la următoarea. Fiecare adversar are impresia că joacă o partidă întreagă cu maestrul, deși acesta este prezent la tabla lui doar o fracțiune din timp.

- **Maestrul** este nucleul procesorului.
- **Fiecare tablă** este un proces.
- **Poziția pieselor de pe tablă** este **contextul**. Când maestrul revine la o tablă, trebuie să „încarce” din nou poziția în minte (Context Switch).
- **Ordinea** în care trece pe la table este decisă de **Scheduler**. Iar un adversar care se gândește foarte mult la mutarea lui (Waiting) este pur și simplu sărit până când este gata.
:::

::: warning 🕵️ Ochiul de Tester: Concurență, Race Conditions și Flaky Tests
Faptul că SO-ul poate întrerupe orice thread în orice moment are consecințe directe asupra testării:

- **Race Condition (Condiția de cursă):** Apare când două thread-uri modifică aceleași date simultan, iar rezultatul depinde de ordinea (imprevizibilă) în care scheduler-ul le execută. Exemplu clasic: doi clienți cumpără **simultan** ultimul produs din stoc, iar aplicația le confirmă comanda amândurora. Bug-ul apare rar, nu poate fi reprodus ușor și „dispare” când încerci să-l depanezi.
- **Deadlock (Blocaj reciproc):** Thread-ul 1 așteaptă o resursă ținută de Thread-ul 2, iar Thread-ul 2 așteaptă o resursă ținută de Thread-ul 1. Ambele așteaptă la nesfârșit, iar aplicația „îngheață”.
- **De ce sunt testele „flaky” pe CI:** Un agent de CI are de obicei mai puține nuclee și rulează mai multe job-uri simultan. Testul tău primește mai puțin timp de procesor decât pe laptopul tău. Un test care folosește pauze fixe (`sleep(2000)`) presupune că aplicația va fi gata în 2 secunde; pe un sistem încărcat, nu va fi. De aceea, framework-urile moderne precum **Playwright** folosesc **așteptări inteligente (auto-waiting)**, care verifică starea aplicației în loc să aștepte un timp fix.
- **Testarea concurenței:** Pentru funcționalități critice (stocuri, plăți, rezervări), un tester inteligent simulează în mod deliberat cereri **simultane** (ex: 50 de cereri paralele cu JMeter sau k6 pentru aceeași resursă) și verifică integritatea datelor.
:::

::: info 🧪 Exercițiu de reflexie
Deschide Task Manager, mergi la tab-ul *Details* (Detalii) și caută coloana **PID**. Pornește Notepad de două ori. Câte procese `notepad.exe` vezi și ce PID-uri au? Apoi gândește-te: dacă două ferestre de Notepad ar modifica în același timp același fișier, cine crezi că „câștigă” și ce s-ar întâmpla cu modificările celuilalt?
:::

---

## Capitolul 4: Managementul Memoriei — Alocare, protecție și Garbage Collection 🧠

::: info 🧠 Perspectivă
În Sesiunea 2 am văzut cum este construită memoria RAM și cum Memoria Virtuală și Paging-ul ne permit să „extindem” RAM-ul pe disc. Acum privim aceeași poveste din perspectiva Sistemului de Operare. Pe un calculator cu 16 GB de RAM rulează simultan sute de procese, fiecare convins că are la dispoziție o memorie imensă, doar pentru el. Cum reușește SO-ul să împartă o singură memorie fizică între toate aceste procese, fără ca ele să se calce pe picioare? Și cine face curățenie după ele?
:::

![Foto 4 — Un modul de memorie RAM DDR4](/images/sessions/it-made-easy/photos/s4_ram_ddr4.jpg)
<span class="image-caption">**Foto 4** — Un modul de memorie RAM DDR4. Sistemul de Operare împarte capacitatea acestor cipuri în pagini de 4 KB și le distribuie proceselor. Sursa: ElooKoN, Wikimedia Commons, licență CC BY-SA 4.0.</span>

### 4.1 Spațiul de adrese virtual — Fiecare proces are „lumea lui”

Sistemul de Operare nu le dă proceselor acces direct la adresele fizice din RAM. În schimb, fiecare proces primește propriul **Spațiu de Adrese Virtual**:

- **Iluzia memoriei proprii:** Fiecare proces „vede” memoria începând de la adresa 0 și întinzându-se pe un spațiu uriaș (pe un sistem de 64 de biți, de ordinul a sute de terabytes). Două procese diferite pot folosi **aceeași adresă virtuală** (ex: `0x7FF6A000`) fără să se încurce, pentru că ea corespunde unor locuri **diferite** în RAM-ul fizic.
- **Paginile:** Memoria este împărțită în blocuri de dimensiune fixă, numite **pagini** (de obicei 4 KB).
- **Tabela de Pagini (Page Table):** Pentru fiecare proces, kernel-ul ține o tabelă care spune: „pagina virtuală nr. 5 a acestui proces se află în cadrul fizic nr. 812 din RAM”.
- **MMU (Memory Management Unit):** O componentă hardware din procesor care face această traducere automat, pentru **fiecare** acces la memorie, în câteva nanosecunde. Ca să fie rapidă, MMU-ul păstrează traducerile recente într-un cache special, numit **TLB** (Translation Lookaside Buffer).

![Fig. 7 — Memoria virtuală: două procese, o singură memorie fizică](/images/sessions/it-made-easy/s4/fig07_memorie_virtuala.png)
<span class="image-caption">**Fig. 7** — Memoria virtuală: două procese, o singură memorie fizică:</span>

- **Procesul A și Procesul B (stânga și dreapta):** Fiecare are propriul spațiu de adrese virtual, cu propriile pagini.
- **Tabelele de pagini:** Traduc fiecare pagină virtuală într-un cadru fizic din RAM.
- **RAM-ul fizic (centru):** Paginile celor două procese sunt amestecate în RAM, dar fiecare proces le vede ordonat.
- **Pagina partajată:** O bibliotecă de sistem comună poate fi încărcată o singură dată în RAM și „mapată” în ambele procese, economisind memorie.
- **Pagina pe disc:** O pagină rar folosită poate fi mutată temporar în fișierul de swap (pagefile).

### 4.2 Protecția memoriei — Gardurile dintre procese

Datorită tabelelor de pagini, un proces **nu are nici măcar cum să „numească”** memoria altui proces: adresele lui virtuale duc doar spre propriile pagini.

- **Drepturile pe pagini:** Fiecare pagină are permisiuni: citire (Read), scriere (Write), execuție (Execute). Codul programului este marcat „doar citire și execuție”, iar datele „citire și scriere, fără execuție”. Astfel, un atacator nu poate injecta cod în zona de date și să-l execute.
- **Accesul ilegal:** Dacă un proces încearcă să acceseze o adresă care nu îi aparține sau să scrie într-o pagină protejată, MMU-ul blochează operația și anunță kernel-ul. Kernel-ul oprește procesul cu o eroare de tip **Segmentation Fault** (Linux / macOS) sau **Access Violation** (Windows, cod `0xC0000005`).

### 4.3 Alocarea memoriei — De la SO la aplicație

Alocarea memoriei se face pe două niveluri:

- **Nivelul SO-ului:** Kernel-ul îi dă procesului pagini întregi de memorie, prin apeluri de sistem (ex: `mmap` pe Linux, `VirtualAlloc` pe Windows).
- **Nivelul aplicației:** În interiorul acestor pagini, alocatorul limbajului de programare (ex: `malloc` în C, runtime-ul Java sau .NET) împarte memoria în bucăți mici pentru fiecare obiect sau variabilă. Vom vedea în detaliu, în Sesiunea 5, cum arată această memorie (Stack și Heap).
- **Fragmentarea:** După multe alocări și eliberări, memoria liberă ajunge să fie împrăștiată în „găuri” mici. Poți avea 100 MB liberi în total, dar să nu poți aloca un bloc continuu de 10 MB.
- **Când nu mai ajunge memoria:** SO-ul mută paginile rar folosite pe disc (**swap**). Dacă procesele cer constant mai multă memorie decât există, SO-ul ajunge să mute pagini între RAM și disc fără încetare. Acest fenomen se numește **Thrashing**: discul lucrează la maximum, iar calculatorul devine aproape inutilizabil. În cazuri extreme, pe Linux intervine **OOM Killer** (Out-Of-Memory Killer), care alege și oprește forțat procesul care consumă cea mai multă memorie.

### 4.4 Garbage Collection — Curățenia automată

Orice memorie alocată trebuie, la un moment dat, eliberată. Altfel, programul consumă tot mai multă memorie, până la epuizare. Există două filozofii:

- **Eliberarea manuală (C, C++):** Programatorul trebuie să elibereze explicit fiecare bloc de memorie (`free`, `delete`). Este rapid și previzibil, dar extrem de ușor de greșit. Uiți să eliberezi: **scurgere de memorie (Memory Leak)**. Eliberezi de două ori sau folosești memoria după eliberare: **corupere de memorie** și vulnerabilități grave de securitate.
- **Eliberarea automată, prin Garbage Collector (Java, C#, Python, JavaScript, Go):** Un mecanism al runtime-ului găsește singur memoria care nu mai este folosită și o eliberează.

Cum știe Garbage Collector-ul (GC) ce poate șterge? Există două tehnici principale:

- **Numărarea referințelor (Reference Counting):** Fiecare obiect ține socoteala câte variabile „arată” spre el. Când numărul ajunge la 0, obiectul este șters imediat. Python folosește această tehnică. Problema ei: două obiecte care arată unul spre celălalt (o **referință circulară**) nu ajung niciodată la 0.
- **Mark and Sweep (Marchează și Mătură):**
  1. **Faza Mark:** GC-ul pornește de la **rădăcini** (variabilele active de pe stivă, variabilele globale) și urmărește toate referințele, marcând fiecare obiect la care poate ajunge.
  2. **Faza Sweep:** Toate obiectele **nemarcate** sunt considerate „gunoi” și memoria lor este eliberată.
- **Colectarea generațională:** Studiile au arătat că **majoritatea obiectelor „mor tinere”** (sunt create, folosite câteva milisecunde și abandonate). De aceea, GC-urile moderne (ex: JVM, .NET) împart memoria în **Generația Tânără (Young Generation)**, curățată des și foarte rapid, și **Generația Bătrână (Old Generation)**, curățată rar, unde ajung obiectele care au „supraviețuit” mai multor curățenii.
- **Pauzele „Stop-the-World”:** În anumite faze, GC-ul trebuie să „înghețe” toate thread-urile aplicației pentru a lucra în siguranță. GC-urile moderne (G1, ZGC, Shenandoah în Java) reduc aceste pauze la câteva milisecunde sau chiar sub o milisecundă, dar nu le elimină complet.

![Fig. 8 — Garbage Collection prin metoda Mark and Sweep](/images/sessions/it-made-easy/s4/fig08_mark_and_sweep.png)
<span class="image-caption">**Fig. 8** — Garbage Collection prin metoda Mark and Sweep:</span>

- **Rădăcinile (stânga):** Variabilele active ale programului.
- **Obiectele accesibile (verde):** Pot fi atinse pornind de la rădăcini, urmărind săgețile. Sunt marcate și păstrate.
- **Obiectele inaccesibile (gri):** Nu mai pot fi atinse de nicio rădăcină, inclusiv perechea cu referință circulară. Sunt eliberate în faza Sweep.

::: tip 💡 Analogia QualiAdept: „Hotelul cu numere de cameră virtuale și menajera”
Ne întoarcem la hotelul din Capitolul 1. Fiecare grup de turiști (proces) primește o broșură în care camerele sunt numerotate „Camera 1, Camera 2, Camera 3”. Doar recepția (kernel-ul) știe că „Camera 1” a grupului A este de fapt camera 418, iar „Camera 1” a grupului B este camera 107 (**Tabela de Pagini**). Niciun turist nu poate intra în camera altui grup, pentru că nici nu are cum să o găsească (**Protecția**).

Iar **menajera** (Garbage Collector-ul) trece periodic pe hol și verifică ce camere mai au un oaspete înregistrat (**Mark**). Camerele ai căror oaspeți au plecat definitiv sunt curățate și puse din nou la dispoziție (**Sweep**). Uneori, menajera cere tuturor oaspeților să stea câteva clipe nemișcați pe hol, ca să poată face inventarul corect (**Stop-the-World**).
:::

::: warning 🕵️ Ochiul de Tester: Memoria ca resursă testabilă
- **Monitorizarea memoriei în timpul testelor:** În Chrome DevTools (tab-ul *Memory* sau *Performance*), în Task Manager sau în instrumente precum VisualVM, urmărește cum evoluează memoria aplicației în timpul unui scenariu repetat (ex: deschizi și închizi aceeași fereastră de 100 de ori). Memoria ar trebui să revină la un nivel stabil.
- **Exit code 137 în containere și pe CI:** Dacă un job de CI sau un container Docker se oprește brusc cu **codul 137**, înseamnă de obicei că procesul a fost oprit forțat de OOM Killer pentru că a depășit limita de memorie. Nu este un test picat, ci un mediu de rulare subdimensionat.
- **Testele paralele și memoria:** Fiecare instanță de browser pornită de Playwright sau Selenium consumă sute de MB de RAM. Dacă rulezi 16 workeri în paralel pe un agent cu 8 GB de RAM, vei vedea teste care pică aleatoriu din cauza lipsei de memorie. Numărul de workeri trebuie ajustat în funcție de resursele mașinii.
- **Pauzele GC în testele de performanță:** Vârfurile izolate de latență, care apar la intervale regulate, pot fi cauzate de pauzele Garbage Collector-ului. Un raport de performanță bun include și log-urile GC.
:::

::: info 🧪 Exercițiu de reflexie
Deschide Task Manager, tab-ul *Performance* (Performanță) → *Memory* (Memorie). Notează câtă memorie este „In use” (În uz). Deschide apoi 20 de tab-uri în browser și urmărește graficul. Închide tab-urile. A revenit memoria imediat la valoarea inițială? Ce crezi că s-a întâmplat cu ea?
:::

---

## Capitolul 5: Sistemul de Fișiere (NTFS, ext4, APFS) — Cum organizăm biții pe disc 📁

::: info 🧠 Perspectivă
În Sesiunea 2 am aflat că un HDD stochează biții pe platane magnetice, iar un SSD în celule NAND Flash. Dar pentru disc, toate datele sunt doar un șir imens și anonim de **blocuri** numerotate: blocul 0, blocul 1, ..., blocul 500.000.000. Discul nu știe ce este un „fișier”, un „folder” sau o „poză de vacanță”. Cine transformă acest ocean de blocuri într-o structură ordonată, cu nume, foldere, date de creare și permisiuni? **Sistemul de Fișiere (File System)**.
:::

![Foto 5 — Interiorul unui hard disk de laptop: platanul magnetic, pe care sistemul de fișiere organizează blocurile de date, și brațul cu capul de citire/scriere](/images/sessions/it-made-easy/photos/s4_hdd.jpg)
<span class="image-caption">**Foto 5** — Interiorul unui hard disk de laptop: platanul magnetic, pe care sistemul de fișiere organizează blocurile de date, și brațul cu capul de citire/scriere. Sursa: Evan-Amos, Wikimedia Commons, licență CC BY-SA 3.0.</span>

### 5.1 Ce este un fișier, de fapt?

Pentru Sistemul de Operare, un fișier are două componente:

- **Datele (Conținutul):** Biții efectivi ai fișierului (textul, pixelii imaginii, codul programului), împrăștiați în unul sau mai multe blocuri de pe disc.
- **Metadatele (Datele despre date):** Numele fișierului, dimensiunea, data creării și a ultimei modificări, proprietarul, permisiunile și, cel mai important, **lista blocurilor** de pe disc în care se află conținutul.

### 5.2 Cum ține evidența Sistemul de Fișiere?

Fiecare sistem de fișiere are propria „agendă” în care ține metadatele:

- **Inode-ul (ext4, sistemele Linux/UNIX):** Fiecare fișier are o structură numită **inode**, identificată printr-un număr unic. Inode-ul conține toate metadatele și pointerii spre blocurile de date. Surprinzător, **numele fișierului nu este în inode**: el este păstrat în folderul părinte, care este doar o listă de perechi „nume → număr de inode”.
- **MFT — Master File Table (NTFS, Windows):** O tabelă centrală, în care fiecare fișier și folder are cel puțin o înregistrare. Fișierele foarte mici (sub aproximativ 700 de octeți) pot fi stocate chiar în interiorul înregistrării MFT, fără niciun bloc separat.
- **Arborele de directoare:** Folderele formează o structură ierarhică, pornind de la o rădăcină: `C:\` pe Windows sau `/` pe Linux și macOS.
- **Căile (Paths):**
  - **Cale absolută:** pornește de la rădăcină: `C:\Users\Ana\Documents\raport.pdf` sau `/home/ana/documents/raport.pdf`.
  - **Cale relativă:** pornește de la folderul curent: `./date/test.json` sau `../config/app.yml` (`..` înseamnă „folderul părinte”).

![Fig. 9 — Cum găsește Sistemul de Fișiere conținutul unui fișier (exemplu ext4)](/images/sessions/it-made-easy/s4/fig09_sistem_fisiere.png)
<span class="image-caption">**Fig. 9** — Cum găsește Sistemul de Fișiere conținutul unui fișier (exemplu ext4):</span>

- **Arborele de directoare (stânga):** Calea `/home/ana/raport.txt` este parcursă folder cu folder.
- **Intrarea în director:** Folderul `ana` conține perechea „raport.txt → inode 4127”.
- **Inode-ul 4127 (centru):** Conține metadatele (dimensiune, proprietar, permisiuni, date) și pointerii spre blocuri.
- **Blocurile de date (dreapta):** Conținutul fișierului, aflat în blocurile 880, 881 și 2045. Blocurile nu trebuie să fie neapărat consecutive (fragmentare).

### 5.3 Ștergerea nu șterge

Când ștergi un fișier (și golești Recycle Bin / Trash), Sistemul de Operare **nu suprascrie** conținutul acestuia. El doar:

1. Elimină intrarea din folderul părinte.
2. Marchează inode-ul sau înregistrarea MFT ca fiind liberă.
3. Marchează blocurile de date ca „disponibile” pentru fișiere viitoare.

Biții fișierului rămân fizic pe disc până când sunt suprascriși de alte date. De aceea, programele de recuperare a datelor pot readuce la viață fișiere șterse „definitiv”. Pe SSD-uri, situația este diferită: comanda **TRIM** anunță SSD-ul că acele blocuri nu mai sunt folosite, iar controlerul le poate curăța fizic destul de repede, ceea ce face recuperarea mult mai dificilă.

### 5.4 Journaling — Protecția împotriva căderilor de curent

Salvarea unui fișier presupune mai mulți pași: scrierea datelor, actualizarea inode-ului, actualizarea folderului, actualizarea hărții blocurilor libere. Ce se întâmplă dacă se întrerupe curentul exact la jumătatea acestor operații? Sistemul de fișiere poate rămâne într-o stare **inconsistentă** (corupt).

- **Jurnalul (Journal):** Sistemele moderne (NTFS, ext4) scriu mai întâi într-o zonă specială a discului, numită **jurnal**, ce operații urmează să facă („Voi aloca blocul 2045 fișierului raport.txt...”). Abia apoi execută operațiile propriu-zise și, la final, marchează în jurnal că totul s-a încheiat cu succes.
- **La repornire după o cădere:** SO-ul citește jurnalul. Operațiile neterminate sunt fie finalizate, fie anulate. Astfel, sistemul de fișiere revine într-o stare consistentă în câteva secunde, nu după o scanare completă a discului care ar dura ore.
- **Copy-on-Write (APFS, Btrfs, ZFS):** O abordare și mai modernă. Datele modificate **nu suprascriu niciodată** datele vechi: sunt scrise într-o locație nouă, iar abia la final „pointerul” este mutat spre noua versiune. Bonus: această tehnică permite crearea instantanee de **snapshot-uri** (fotografii ale întregului sistem de fișiere la un moment dat), folosite de exemplu de Time Machine pe macOS.

### 5.5 Comparație între sistemele de fișiere populare

| Sistem de fișiere | Folosit de | Dimensiune maximă fișier | Caracteristici cheie |
|---|---|---|---|
| **FAT32** | Stick-uri USB vechi, carduri de memorie | **4 GB** | Compatibil cu aproape orice dispozitiv; fără jurnal, fără permisiuni |
| **exFAT** | Stick-uri USB și carduri SD moderne | Practic nelimitată | Compatibil Windows/macOS; fără jurnal |
| **NTFS** | Windows | Practic nelimitată (16 TB în configurația uzuală) | Jurnal, permisiuni detaliate (ACL), criptare, compresie |
| **ext4** | Linux, Android | 16 TB | Jurnal, inode-uri, foarte stabil, standardul serverelor Linux |
| **APFS** | macOS, iOS | Practic nelimitată | Copy-on-Write, snapshot-uri, criptare nativă, optimizat pentru SSD |

::: tip 💡 Analogia QualiAdept: „Biblioteca cu fișe de catalog”
Imaginează-ți o bibliotecă uriașă în care cărțile nu sunt așezate în ordine pe rafturi, ci unde este loc liber. Capitolul 1 al unei cărți poate fi pe raftul 12, iar capitolul 2 pe raftul 340.

- **Rafturile** sunt blocurile de pe disc.
- **Fișa de catalog** a fiecărei cărți (inode-ul / înregistrarea MFT) spune: titlul, autorul, data intrării în bibliotecă și, foarte important, **pe ce rafturi** se află fiecare capitol.
- **Sertarele catalogului**, ordonate pe secțiuni (Beletristică → Autori români → ...), sunt folderele.
- **Registrul bibliotecarului** (jurnalul), în care acesta notează orice mutare **înainte** de a o face, astfel încât, dacă este întrerupt, să știe exact de unde să continue.
- Când o carte este „ștearsă”, bibliotecarul **rupe doar fișa** din catalog. Cartea rămâne pe raft până când locul ei este ocupat de o carte nouă.
:::

::: warning 🕵️ Ochiul de Tester: Bug-urile ascunse în numele și căile fișierelor
Funcționalitățile de **upload**, **download**, **import** și **export** sunt un teren fertil pentru bug-uri legate de sistemul de fișiere:

- **Caracterele interzise:** Windows nu permite în numele de fișiere caracterele `\ / : * ? " < > |`. Ce se întâmplă dacă aplicația ta web generează un raport numit `Raport 26/11/2026.pdf` și utilizatorul încearcă să-l salveze pe Windows?
- **Lungimea căii:** Istoric, Windows limitează căile la **260 de caractere** (`MAX_PATH`). Proiectele cu multe foldere imbricate (ex: `node_modules`) pot genera erori ciudate la copiere sau ștergere.
- **Limita de 4 GB pe FAT32:** Un utilizator încearcă să copieze un export video de 5 GB pe un stick USB formatat FAT32 și primește eroarea „Fișierul este prea mare”, deși stick-ul are 64 GB liberi.
- **Unicode și diacritice:** Testează upload-ul unor fișiere cu nume precum `Ședință_Țară_ăîâ.docx`, `報告.pdf` sau `🚀launch.png`. Multe aplicații le corup, le redenumesc greșit sau le resping.
- **Majuscule și minuscule:** Ca în Capitolul 1: pe macOS (în configurația implicită) și Windows, `Test.txt` și `test.txt` sunt același fișier; pe Linux, nu.
- **Fișierele „ciudate”:** Fișiere de 0 octeți, fișiere fără extensie, fișiere cu extensie dublă (`factura.pdf.exe`, un truc clasic de malware), fișiere ascunse (`.env`).
:::

::: info 🧪 Exercițiu de reflexie
Deschide *File Explorer* (*This PC*), dă click dreapta pe discul `C:` → *Properties* (Proprietăți). Ce sistem de fișiere folosește? Introdu apoi un stick USB și verifică același lucru. Încearcă apoi să creezi pe Desktop un fișier numit `test?.txt`. Ce mesaj primești și de ce crezi că Windows interzice acest caracter?
:::

---


<InteractiveChallenge id="it-s4-2" />

## Capitolul 6: Driverele și Întreruperile — Cum comunică OS-ul cu perifericele 🔌

::: info 🧠 Perspectivă
Am văzut cum Sistemul de Operare gestionează procesorul, memoria și discul. Dar un calculator este conectat la zeci de alte dispozitive: tastatură, mouse, cameră web, imprimantă, placă de rețea, căști Bluetooth, monitoare externe. Fiecare producător își construiește dispozitivele în felul lui și fiecare dispozitiv „vorbește” propriul dialect electric. Mai mult, aceste dispozitive au nevoie de atenție în momente imprevizibile: o tastă apăsată, un pachet sosit pe rețea, o imprimantă rămasă fără hârtie. Cum reușește SO-ul să înțeleagă mii de dispozitive diferite și să reacționeze instantaneu la fiecare dintre ele? Prin două mecanisme: **Driverele** și **Întreruperile**.
:::

### 6.1 Driverele — Traducătorii specializați

Un **Driver** (Driver de dispozitiv) este un modul de software care știe să comunice cu un anumit tip de dispozitiv hardware.

- **Problema:** Kernel-ul nu poate cunoaște detaliile tehnice ale fiecărui model de placă video, imprimantă sau placă de rețea produse vreodată.
- **Soluția:** Kernel-ul definește o **interfață standard** („Pentru o imprimantă, vreau funcțiile: *pornește*, *tipărește pagina*, *raportează starea*”). Fiecare producător scrie un driver care implementează această interfață pentru dispozitivul său.
- **Rezultatul:** Când apeși „Print” în Word, aplicația nu știe și nu îi pasă ce imprimantă ai. Cererea trece prin SO, iar driverul o traduce în comenzile exacte înțelese de imprimanta ta.
- **Plug and Play:** Când conectezi un dispozitiv nou (ex: prin USB), acesta se „prezintă” sistemului cu un identificator unic (Vendor ID și Product ID). SO-ul caută automat driverul potrivit și îl încarcă.
- **Unde rulează:** Majoritatea driverelor rulează în **Kernel Space** (Ring 0), pentru a putea accesa direct hardware-ul. Aceasta este marea lor putere, dar și marele lor risc: un driver defect poate prăbuși întregul sistem (amintește-ți de BSOD din Capitolul 2).

### 6.2 Polling vs. Întreruperi — Cum află procesorul că s-a întâmplat ceva?

Să presupunem că procesorul așteaptă să apeși o tastă. Există două strategii:

- **Polling (Interogarea periodică):** Procesorul întreabă tastatura în mod repetat: „Ai ceva nou? Ai ceva nou? Ai ceva nou?”. Simplu, dar extrem de risipitor: procesorul pierde milioane de cicluri întrebând un dispozitiv care, de cele mai multe ori, nu are nimic de raportat.
- **Întreruperile (Interrupts):** Procesorul își vede liniștit de treabă. Când dispozitivul are ceva de comunicat, **el trimite un semnal electric** procesorului, pe o linie specială numită **IRQ (Interrupt Request)**. Procesorul își întrerupe imediat activitatea, se ocupă de dispozitiv și apoi revine exact de unde rămăsese.

![Fig. 10 — Polling vs. Întreruperi](/images/sessions/it-made-easy/s4/fig10_polling_vs_intreruperi.png)
<span class="image-caption">**Fig. 10** — Polling vs. Întreruperi:</span>

- **Polling (sus):** Procesorul verifică dispozitivul la intervale fixe. Majoritatea verificărilor (gri) sunt inutile; evenimentul real (portocaliu) este descoperit abia la următoarea verificare, cu o mică întârziere.
- **Întreruperi (jos):** Procesorul lucrează continuu la sarcinile utile (albastru). Doar în momentul evenimentului, dispozitivul trimite o întrerupere, iar procesorul reacționează imediat.

### 6.3 Anatomia unei întreruperi — Ce se întâmplă când apeși o tastă

1. **Evenimentul fizic:** Apeși tasta „A”. Controlerul tastaturii detectează apăsarea și o codifică (un **scan code**).
2. **Cererea de întrerupere:** Controlerul trimite un semnal IRQ către **controlerul de întreruperi** (APIC pe sistemele moderne), care îl transmite procesorului.
3. **Procesorul se oprește:** Termină instrucțiunea curentă, salvează rapid starea programului care rula și comută în Kernel Mode.
4. **Tabela de întreruperi:** Procesorul caută în **Tabela Vectorilor de Întreruperi** (Interrupt Vector Table / IDT) adresa codului care se ocupă de acest tip de întrerupere.
5. **ISR (Interrupt Service Routine):** Rulează rutina de tratare a întreruperii din driverul tastaturii. Aceasta citește scan code-ul și îl pune într-un buffer. Rutina trebuie să fie **extrem de scurtă**, pentru că în timpul ei alte operații sunt amânate.
6. **Revenirea:** Procesorul restaurează starea programului întrerupt și continuă execuția ca și cum nimic nu s-ar fi întâmplat.
7. **Mai târziu:** Kernel-ul transmite evenimentul „tasta A a fost apăsată” aplicației active, care o transformă în caracterul „A” (prin tabelul ASCII / Unicode din Sesiunea 3) și o afișează pe ecran.

Toate acestea se întâmplă în câteva **microsecunde**. Iar întreruperile nu vin doar de la periferice: **timer-ul hardware** care declanșează schimbarea de context din Capitolul 3 este tot o întrerupere, generată de sute sau mii de ori pe secundă.

![Fig. 11 — Drumul unei întreruperi, de la apăsarea tastei până la caracterul de pe ecran](/images/sessions/it-made-easy/s4/fig11_flux_intrerupere.png)
<span class="image-caption">**Fig. 11** — Drumul unei întreruperi, de la apăsarea tastei până la caracterul de pe ecran:</span>

- **Tastatura:** Generează scan code-ul și semnalul IRQ.
- **Controlerul de întreruperi (APIC):** Primește și prioritizează cererile de la toate dispozitivele.
- **CPU:** Salvează contextul și consultă Tabela Vectorilor de Întreruperi.
- **ISR (driverul tastaturii):** Citește rapid datele și le pune în buffer.
- **Kernel → Aplicație:** Evenimentul ajunge în aplicația activă, care afișează caracterul.

### 6.4 DMA — Transferul de date fără procesor

Pentru transferuri mari de date (de pe SSD în RAM, de pe placa de rețea în RAM), nici întreruperile nu sunt suficiente. Dacă procesorul ar trebui să copieze personal fiecare octet, ar fi ocupat permanent cu „cărăușia”.

- **DMA (Direct Memory Access):** Un mecanism prin care un dispozitiv poate scrie sau citi date **direct** din RAM, fără ca procesorul să participe la transfer.
- **Cum funcționează:** Procesorul (prin driver) îi spune controlerului: „Copiază 4 MB de pe SSD la adresa X din RAM și anunță-mă când ai terminat”. Procesorul se întoarce la treburile lui. La final, dispozitivul trimite **o singură întrerupere**: „Gata!”.

::: tip 💡 Analogia QualiAdept: „Copilul din mașină, soneria și curierul”
- **Polling-ul** este ca un copil pe bancheta din spate într-o călătorie lungă, care întreabă la fiecare minut: „Am ajuns? Am ajuns? Am ajuns?”. Șoferul (procesorul) pierde timp și concentrare răspunzând „Nu încă” de sute de ori.
- **Întreruperea** este ca **soneria** de la ușa casei. Nu stai lângă ușă toată ziua să verifici dacă vine cineva. Îți vezi de treburi, iar când sună soneria, lași ce faci, deschizi ușa, primești pachetul și te întorci exact unde rămăseseși.
- **DMA-ul** este ca un **curier de încredere**, căruia îi dai cheia de la cămară. El descarcă singur cele 50 de cutii direct în cămară, iar la final îți trimite un singur mesaj: „Livrarea a fost finalizată”.
- **Driverul** este **traducătorul** care îți explică ce spune curierul străin, pentru că fiecare firmă de curierat are propriul formular și propriile coduri.
:::

::: warning 🕵️ Ochiul de Tester: Hardware-ul real este imprevizibil
- **Diversitatea dispozitivelor:** O aplicație mobilă care funcționează perfect pe emulator poate avea probleme pe un anumit model de telefon, din cauza driverelor camerei, ale senzorului de amprentă sau ale GPS-ului. De aceea, echipele de QA folosesc **ferme de dispozitive reale** (Device Farms: BrowserStack, Sauce Labs, AWS Device Farm).
- **Testarea întreruperilor în fluxul de utilizare:** Ce se întâmplă cu aplicația ta dacă, **în mijlocul unei operații**:
  - scoți stick-ul USB în timpul unui export?
  - se deconectează căștile Bluetooth în timpul unui apel video?
  - se pierde semnalul Wi-Fi în timpul unei plăți?
  - intră un apel telefonic în timp ce utilizatorul completează un formular în aplicația mobilă?
  - laptopul intră în *Sleep* (Repaus) în timpul unui upload mare?
  Acestea sunt **Interrupt Tests**, o categorie esențială în testarea aplicațiilor mobile și desktop.
- **Driverele în mediile de test:** Testele care implică imprimante, scanere, camere web sau cititoare de carduri trebuie documentate cu versiunea exactă de driver folosită. Un bug raportat fără versiunea driverului poate fi imposibil de reprodus.
:::

::: info 🧪 Exercițiu de reflexie
Pe Windows, dă click dreapta pe butonul Start → *Device Manager* (Manager dispozitive). Câte categorii de dispozitive vezi? Alege placa de rețea, dă dublu-click și deschide tab-ul *Driver*. Ce versiune de driver are și de când datează? Gândește-te apoi: cum ai testa o aplicație de videoconferință pentru situația în care utilizatorul își schimbă căștile în timpul apelului?
:::

---

::: tip 🔬 Continuă pe banc: Laboratorul Embedded & HIL
Ai văzut aici cum funcționează. În [Laboratorul Embedded & HIL](/ro/sessions/embedded-hil/syllabus) măsori și testezi aceleași lucruri pe o placă reală:

- [Sesiunea 26: GPIO, butonul și întreruperile din firmware](/ro/sessions/embedded-hil/session-26)
:::

## Capitolul Bonus: Când Sistemul de Operare salvează (sau oprește) lumea — Momente istorice 🌍

### 1. Alarmele 1202 de pe Lună (Apollo 11 — 1969)

Pe 20 iulie 1969, cu doar câteva minute înainte de aselenizare, pe afișajul computerului de ghidare al modulului lunar *Eagle* au apărut alarme necunoscute pentru astronauți: **1202** și apoi **1201**. Neil Armstrong și Buzz Aldrin se aflau la câțiva kilometri deasupra suprafeței Lunii, cu o rezervă de combustibil limitată.

![Foto 6 — Apollo Guidance Computer (AGC) și tastatura-afișaj DSKY, prin care astronauții comunicau cu calculatorul de bord și pe care au apărut alarmele 1202 și 1201](/images/sessions/it-made-easy/photos/s4_agc.jpg)
<span class="image-caption">**Foto 6** — Apollo Guidance Computer (AGC) și tastatura-afișaj DSKY, prin care astronauții comunicau cu calculatorul de bord și pe care au apărut alarmele 1202 și 1201. Sursa: NASA, Wikimedia Commons, domeniu public.</span>

- **Cauza:** Computerul de bord (**AGC** — Apollo Guidance Computer, cu aproximativ 4 KB de memorie RAM) primea un flux suplimentar de date de la radarul de întâlnire, din cauza unei configurații a comutatoarelor. Acest flux îi „fura” constant timp de procesor. Computerul era supraîncărcat: avea mai multe sarcini decât putea executa.
- **Salvarea:** Software-ul de bord, dezvoltat la MIT de echipa condusă de **Margaret Hamilton**, avea un **planificator bazat pe priorități** și un mecanism de recuperare. Când a detectat supraîncărcarea, computerul a **abandonat sarcinile cu prioritate mică**, s-a repornit rapid și a reluat doar sarcinile critice: navigația și controlul aterizării. Controlorii de la sol au confirmat că alarma nu era periculoasă („We're GO on that alarm!”), iar *Eagle* a aselenizat cu succes.
- **Lecția:** Managementul proceselor și al priorităților (Capitolul 3) nu este o teorie abstractă. Un SO bine proiectat știe ce să sacrifice într-o criză, pentru a păstra ce este esențial.

![Foto 7 — Margaret Hamilton lângă listările codului sursă al software-ului de zbor Apollo, scris de echipa ei la MIT (1969)](/images/sessions/it-made-easy/photos/s4_margaret_hamilton.jpg)
<span class="image-caption">**Foto 7** — Margaret Hamilton lângă listările codului sursă al software-ului de zbor Apollo, scris de echipa ei la MIT (1969). Sursa: Draper Laboratory / NASA, restaurare de Adam Cuerden, Wikimedia Commons, domeniu public.</span>

### 2. Robotul de pe Marte care se repornea singur (Mars Pathfinder — 1997)

Pe 4 iulie 1997, sonda **Mars Pathfinder** a aterizat pe Marte și a început să trimită date spectaculoase. După câteva zile, însă, computerul de bord a început să se **repornească singur**, în mod repetat, pierzând de fiecare dată datele colectate.

![Foto 8 — Ingineri JPL pregătind modulul de aterizare Mars Pathfinder în camera sterilă, înainte de lansarea din 1996](/images/sessions/it-made-easy/photos/s4_mars_pathfinder.jpg)
<span class="image-caption">**Foto 8** — Ingineri JPL pregătind modulul de aterizare Mars Pathfinder în camera sterilă, înainte de lansarea din 1996. Sursa: NASA/JPL, Wikimedia Commons, domeniu public.</span>

- **Cauza:** O problemă clasică de planificare, numită **Inversiunea Priorităților (Priority Inversion)**. Sonda folosea sistemul de operare în timp real VxWorks.
  - O sarcină cu **prioritate mică** (colectarea datelor meteo) ocupa o resursă comună (magistrala de informații), protejată printr-un „lacăt” (mutex).
  - O sarcină cu **prioritate mare** (administrarea magistralei) avea nevoie de aceeași resursă și aștepta eliberarea lacătului.
  - Între timp, o sarcină cu **prioritate medie** (comunicațiile), care nu avea nevoie de lacăt, o întrerupea constant pe cea cu prioritate mică, împiedicând-o să termine și să elibereze lacătul.
  - Rezultatul: sarcina cu prioritate mare aștepta prea mult, un mecanism de siguranță (watchdog) detecta blocajul și reseta întregul sistem.
- **Remedierea:** Inginerii de la JPL au reprodus problema pe o copie identică a sistemului, aflată pe Pământ. Soluția a fost activarea opțiunii de **moștenire a priorității (Priority Inheritance)**: cât timp o sarcină cu prioritate mică ține un lacăt dorit de o sarcină importantă, ea „moștenește” temporar prioritatea mare. Corecția a fost trimisă prin radio și aplicată pe Marte.
![Fig. 12 — Inversiunea priorităților la bordul Mars Pathfinder](/images/sessions/it-made-easy/s4/fig12_inversiunea_prioritatilor.png)
<span class="image-caption">**Fig. 12** — Inversiunea priorităților la bordul Mars Pathfinder:</span>

- **Sarcina cu prioritate mică (albastru):** Ia mutex-ul magistralei, apoi este întreruptă constant.
- **Sarcina cu prioritate medie (portocaliu):** Nu are nevoie de mutex, dar ocupă procesorul.
- **Sarcina cu prioritate mare (roșu):** Rămâne blocată, așteptând un mutex care nu este eliberat.
- **Watchdog-ul (linia roșie):** Detectează blocajul și resetează întregul sistem.

- **Lecția:** Bug-urile de concurență apar rar și sunt aproape imposibil de observat în testele obișnuite. Iar capacitatea de a reproduce un bug pe un mediu identic cu producția este neprețuită.

### 3. Ziua în care s-au oprit 8,5 milioane de calculatoare (CrowdStrike — 2024)

Pe 19 iulie 2024, în doar câteva ore, milioane de calculatoare cu Windows din întreaga lume au afișat **ecranul albastru (BSOD)** și au intrat într-o buclă de reporniri. Au fost afectate aeroporturi (mii de zboruri anulate), bănci, spitale, televiziuni și magazine. Microsoft a estimat aproximativ **8,5 milioane de dispozitive** afectate.

- **Cauza:** Compania de securitate cibernetică **CrowdStrike** a distribuit o actualizare de configurare pentru produsul său de protecție, Falcon Sensor. Componenta principală a acestui produs rulează ca **driver în Kernel Space** (Ring 0), pentru a putea monitoriza tot ce se întâmplă în sistem. Fișierul de configurare nou conținea date pe care driverul nu le aștepta, iar driverul a încercat să citească o zonă de memorie invalidă.
- **De ce a fost atât de grav:** Într-o aplicație obișnuită (User Space), o astfel de eroare ar fi închis doar aplicația. Dar în Kernel Space nu există „plasă de siguranță”: întregul Sistem de Operare s-a oprit. Și pentru că driverul se încărca la fiecare pornire, calculatoarele nu mai puteau porni normal. Remedierea a necesitat, în multe cazuri, intervenția manuală pe fiecare calculator în parte.
- **Lecția:** Puterea de a rula în Kernel Space vine cu o responsabilitate uriașă. Și o actualizare livrată **simultan** către milioane de sisteme, fără o lansare graduală (Canary Release), transformă un singur bug într-o criză mondială.

![Foto 9 — Ecran de informare din aeroportul LaGuardia (New York) blocat în BSOD, pe 19 iulie 2024, în timpul incidentului CrowdStrike](/images/sessions/it-made-easy/photos/s4_crowdstrike_bsod.jpg)
<span class="image-caption">**Foto 9** — Ecran de informare din aeroportul LaGuardia (New York) blocat în BSOD, pe 19 iulie 2024, în timpul incidentului CrowdStrike. Sursa: Smishra1, Wikimedia Commons, licență CC BY-SA 4.0.</span>

::: tip 💡 Analogia QualiAdept: „Turnul de control al aeroportului”
Sistemul de Operare este ca un turn de control al unui aeroport aglomerat. Avioanele (procesele) cer permisiunea de a decola și ateriza, iar controlorii decid ordinea în funcție de priorități: un avion cu combustibil puțin aterizează primul (Apollo 11). Dacă un avion mic blochează singura pistă liberă și nu poate pleca pentru că este mereu depășit la rând de alte avioane, un avion mare rămâne blocat în aer (Mars Pathfinder). Iar dacă cineva instalează un software defect chiar în turnul de control, întregul aeroport se oprește, nu doar un singur avion (CrowdStrike).
:::

::: warning 🕵️ Ochiul de Tester: Ce învățăm din aceste incidente
- **Testează degradarea controlată (Graceful Degradation):** Ce face aplicația ta când este supraîncărcată? Se prăbușește complet sau renunță la funcțiile secundare și le păstrează pe cele critice? Testele de **stres** (Stress Testing) trebuie să verifice și acest comportament.
- **Testează conținutul, nu doar codul:** În cazul CrowdStrike, problema nu a fost o modificare de cod, ci un **fișier de configurare**. Datele de configurare, fișierele de traduceri, regulile de business și șabloanele trebuie testate și validate la fel de riguros ca și codul.
- **Insistă pe lansările graduale:** Ca tester, poți susține în echipă strategii precum Canary Release și Feature Flags, care limitează impactul unei probleme la un grup mic de utilizatori.
- **Mediile identice cu producția:** Lecția Mars Pathfinder rămâne valabilă: un bug care nu poate fi reprodus nu poate fi corectat cu încredere. Mediile de STAGING trebuie să fie cât mai apropiate de producție.
:::

::: info 🧪 Exercițiu de reflexie
Gândește-te la o aplicație critică pe care o folosești (aplicația băncii, o aplicație de transport sau de livrare de mâncare). Dacă serverele ei ar fi supraîncărcate în seara de Revelion, ce funcționalități ar trebui să rămână disponibile cu orice preț și la care s-ar putea renunța temporar? Cum ai scrie un caz de test care să verifice acest comportament?
:::


<InteractiveChallenge id="it-s4-3" />
