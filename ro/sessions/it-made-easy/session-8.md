# Sesiunea 8: Cloud, Criptografie și Inteligență Artificială

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/it-made-easy/session-8.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
</div>

---

## Capitolul 1: Ce este de fapt Cloud-ul? (IaaS, PaaS, SaaS și Virtualizare/Containere) ☁️

::: info 🧠 Perspectivă
În Sesiunea 7 am urmărit cum circulă datele prin cabluri, routere și unde radio. Dar unde ajung, de fapt, toate aceste date? Când îți salvezi pozele „în cloud”, îți verifici e-mailul sau rulezi un pipeline de teste automate, datele nu plutesc undeva în atmosferă. Ajung în clădiri uriașe, păzite, pline cu sute de mii de servere exact ca cele despre care am vorbit pe parcursul cursului: procesoare (Sesiunea 1), memorie și discuri (Sesiunea 2), Sisteme de Operare (Sesiunea 4). Celebra glumă din IT spune: „**Nu există cloud. Există doar calculatorul altcuiva.**” În acest capitol vedem cum a devenit „calculatorul altcuiva” cea mai importantă infrastructură a lumii digitale.
:::

### 1.1 De la serverul din debara la centrul de date

Până în anii 2000, o companie care voia să lanseze un site sau o aplicație trebuia să-și cumpere propriile servere, să le instaleze într-o cameră climatizată (adesea numită, ironic, „debaraua cu servere”), să le administreze, să le repare și să le înlocuiască după câțiva ani. Dacă aplicația devenea brusc populară, serverele cedau. Dacă nu, banii fuseseră cheltuiți pe echipamente nefolosite.

**Cloud computing** a schimbat complet acest model:

- **Resurse la cerere:** Pornești un server în câteva minute, dintr-un browser sau printr-o linie de cod, și îl oprești când nu mai ai nevoie de el.
- **Plata la utilizare (pay-as-you-go):** Plătești doar cât folosești, de multe ori la secundă, exact ca la factura de curent electric.
- **Scalabilitate elastică:** Dacă de Black Friday traficul crește de zece ori, poți porni automat de zece ori mai multe servere, apoi le oprești a doua zi.
- **Acoperire globală:** Marii furnizori au centre de date pe toate continentele, organizate în **regiuni** (ex: Frankfurt, Irlanda, Virginia) și, în interiorul fiecărei regiuni, în **zone de disponibilitate** (*Availability Zones*): centre de date separate fizic, cu alimentare și rețea independente, astfel încât o defecțiune într-unul să nu le afecteze pe celelalte.
- **Marii jucători:** **Amazon Web Services (AWS)**, lansat în 2006, **Microsoft Azure** și **Google Cloud**, urmați de numeroși furnizori regionali.

![Foto 1 — Centrul de date Google din Council Bluffs](/images/sessions/it-made-easy/photos/s8_google_dc.jpg)
<span class="image-caption">**Foto 1** — Vedere aeriană a centrului de date Google din Council Bluffs, Iowa (SUA). Clădirile de mărimea unor hale industriale adăpostesc zeci de mii de servere, sisteme de răcire și generatoare proprii: aceasta este, fizic, „norul”. Sursa: Chad Davis, Wikimedia Commons, licență CC BY 2.0.</span>

### 1.2 Modelele de servicii: IaaS, PaaS și SaaS

Furnizorii de cloud oferă servicii la niveluri diferite de abstracție, la fel cum limbajele de programare oferă niveluri diferite de abstracție față de hardware (Sesiunea 5):

- **IaaS (Infrastructure as a Service — Infrastructura ca serviciu):** Primești „hardware virtual”: mașini virtuale, discuri, rețele. Tu instalezi și administrezi Sistemul de Operare, bazele de date și aplicațiile. Exemple: Amazon EC2, Azure Virtual Machines, Google Compute Engine.
- **PaaS (Platform as a Service — Platforma ca serviciu):** Primești o platformă gata pregătită, în care doar îți încarci codul. Furnizorul se ocupă de servere, de Sistemul de Operare, de actualizări și de scalare. Exemple: AWS Elastic Beanstalk, Azure App Service, Google App Engine, Heroku, bazele de date gestionate (Amazon RDS).
- **SaaS (Software as a Service — Software-ul ca serviciu):** Primești direct aplicația finală, gata de folosit în browser. Nu administrezi nimic tehnic. Exemple: Gmail, Microsoft 365, Teams, Jira, Salesforce, Zoom.
- **FaaS / Serverless:** O variantă extremă de PaaS: scrii doar o funcție, iar furnizorul o rulează automat atunci când apare un eveniment (ex: un fișier încărcat, o cerere HTTP). Plătești doar milisecundele de execuție. Exemple: AWS Lambda, Azure Functions.

![Fig. 1 — Cine administrează ce: On-Premises, IaaS, PaaS, SaaS](/images/sessions/it-made-easy/s8/fig01_cloud_models.png)
<span class="image-caption">**Fig. 1** — Împărțirea responsabilităților între client și furnizorul de cloud:</span>

- **Coloanele:** Cele patru modele, de la infrastructura proprie (On-Premises) la SaaS.
- **Rândurile:** Straturile unui sistem, de la rețea și servere fizice (jos) la aplicație și date (sus).
- **Albastru:** Ce administrezi tu. **Verde:** Ce administrează furnizorul.
- **Regula:** Cu cât te muți spre dreapta, cu atât ai mai puțină muncă de administrare, dar și mai puțin control.

### 1.3 Virtualizarea — Mai multe calculatoare într-unul singur

Cum poate un furnizor să închirieze „servere” în câteva secunde, fără ca cineva să meargă fizic într-un centru de date? Prin **virtualizare**.

- **Mașina virtuală (VM — Virtual Machine):** Un calculator complet simulat software: are procesor virtual, memorie virtuală, disc virtual și propriul Sistem de Operare (Windows sau Linux), deși rulează pe același server fizic cu zeci de alte mașini virtuale.
- **Hipervizorul (Hypervisor):** Programul care creează și administrează mașinile virtuale. El împarte resursele reale ale serverului (nucleele CPU, RAM-ul, discurile) între mașinile virtuale și le izolează unele de altele, la fel cum Sistemul de Operare izolează procesele (Sesiunea 4), dar la un nivel mai jos.
  - **Tip 1 (bare-metal):** Rulează direct pe hardware, fără un Sistem de Operare dedesubt. Exemple: VMware ESXi, Microsoft Hyper-V, KVM (în Linux), AWS Nitro. Sunt folosite în centrele de date.
  - **Tip 2 (hosted):** Rulează ca o aplicație obișnuită, pe un Sistem de Operare existent. Exemple: VirtualBox, VMware Workstation. Sunt folosite pe laptopuri, pentru testare.
- **Suportul hardware:** Procesoarele moderne au instrucțiuni speciale pentru virtualizare (Intel VT-x, AMD-V), care permit mașinilor virtuale să ruleze aproape la viteza hardware-ului real.

### 1.4 Containerele — Virtualizarea „la kilogram”

O mașină virtuală este grea: fiecare conține un Sistem de Operare complet, ocupă gigabytes de spațiu și pornește în zeci de secunde. Pentru a rula zeci de mici servicii, industria a adoptat o soluție mult mai ușoară: **containerele**.

- **Ce este un container?** Un pachet care conține aplicația și **tot ce are nevoie pentru a rula** (biblioteci, dependențe, configurări), dar **fără un Sistem de Operare propriu**. Toate containerele de pe un server împart același kernel (Sesiunea 4), iar izolarea dintre ele este asigurată de mecanisme ale kernel-ului Linux (*namespaces* și *cgroups*).
- **Avantajele:** Containerele ocupă megabytes în loc de gigabytes, pornesc în câteva secunde (sau mai puțin) și rulează **identic** pe laptopul dezvoltatorului, pe agentul de CI și în producție. Ai recunoscut soluția la problema „*Merge pe calculatorul meu!*” din Sesiunea 5.
- **Docker (2013):** A făcut containerele simple și populare. Un fișier text, numit **Dockerfile**, descrie pas cu pas cum se construiește **imaginea** aplicației; din aceeași imagine se pot porni oricâte containere identice.
- **Kubernetes (2014):** Inițial un proiect Google, astăzi standardul pentru **orchestrarea** containerelor: pornește automat containerele pe zeci sau sute de servere, le repornește când cad, le înmulțește când crește traficul și distribuie cererile între ele.

Un exemplu de Dockerfile pentru un proiect de teste automate Playwright:

```dockerfile
# Imaginea de bază: Node.js + browserele Playwright, deja instalate
FROM mcr.microsoft.com/playwright:v1.49.0-jammy

WORKDIR /app                 # folderul de lucru din container
COPY package*.json ./        # copiem lista de dependențe
RUN npm ci                   # instalăm exact versiunile din package-lock.json
COPY . .                     # copiem testele

CMD ["npx", "playwright", "test"]   # comanda rulată la pornirea containerului
```

![Fig. 2 — Mașini virtuale vs. containere](/images/sessions/it-made-easy/s8/fig02_vm_vs_containers.png)
<span class="image-caption">**Fig. 2** — Două moduri de a împărți un server fizic:</span>

- **Mașinile virtuale (stânga):** Hipervizorul împarte hardware-ul; fiecare VM are propriul Sistem de Operare complet (Guest OS), deasupra căruia rulează aplicația.
- **Containerele (dreapta):** Un singur Sistem de Operare, cu un singur kernel; motorul de containere (ex: Docker) rulează mai multe containere izolate, fiecare doar cu aplicația și dependențele ei.
- **Compromisul:** VM-urile oferă o izolare mai puternică; containerele sunt mult mai ușoare, mai rapide și mai dense.

![Foto 2 — Containere pe o navă](/images/sessions/it-made-easy/photos/s8_containers.jpg)
<span class="image-caption">**Foto 2** — Containere maritime stivuite pe nava Edith Maersk. Containerul standardizat (inventat în anii '50) a revoluționat transportul global: oricât de diferită ar fi marfa, containerul are mereu aceleași dimensiuni și se încarcă pe orice navă, tren sau camion. Docker a împrumutat exact această idee și chiar numele. Sursa: Maersk Line, Wikimedia Commons, licență CC BY-SA 2.0.</span>

::: tip 💡 Analogia QualiAdept: „Casa proprie, apartamentul închiriat, hotelul și restaurantul”
Imaginează-ți că ai nevoie de un loc unde să mănânci și să dormi.

- **On-Premises** este **casa ta proprie**: tu construiești, tu repari acoperișul, tu plătești impozitul, tu schimbi centrala când se strică. Control total, responsabilitate totală.
- **IaaS** este un **apartament închiriat nemobilat**: proprietarul se ocupă de clădire, de țevi și de lift, dar tu îți aduci mobila, electrocasnicele și faci curat.
- **PaaS** este o **cameră de hotel**: patul, prosoapele și curățenia sunt asigurate; tu vii doar cu bagajul (codul tău).
- **SaaS** este **masa la restaurant**: nu gătești, nu speli vasele, nu cumperi ingredientele. Doar comanzi și mănânci.

Iar **containerul** este ca o **valiză standard**, făcută după aceleași dimensiuni peste tot: o poți duce în orice hotel, apartament sau casă, iar înăuntru ai exact aceleași lucruri, aranjate la fel.
:::

::: warning 🕵️ Ochiul de Tester: Cloud-ul schimbă felul în care testăm
- **Mediile efemere (Ephemeral Environments):** În loc de un singur mediu de test, împărțit de toată echipa, multe companii creează automat un mediu complet nou pentru fiecare Pull Request (cu containere și infrastructură descrisă în cod), îl testează și îl șterg după merge. Testerul trebuie să știe pe ce mediu și pe ce versiune rulează testele.
- **Testele în containere:** Rularea testelor Playwright într-o imagine Docker oficială garantează că browserele, fonturile și dependențele sunt identice local și pe CI. Amintește-ți de testele vizuale din Sesiunea 6, care depind de fonturi și de randare.
- **Scalarea automată (Auto Scaling):** Un test de performanță în cloud trebuie să verifice și comportamentul scalării: cât durează până pornesc instanțele noi? Ce se întâmplă cu cererile sosite în acele secunde?
- **Costurile:** În cloud, un test de încărcare uitat pornit peste weekend sau un mediu de test care nu a fost oprit poate genera o factură de mii de euro. Testarea responsabilă include și oprirea resurselor după utilizare.
- **Dependența de un singur furnizor:** Ai văzut în Sesiunea 7 ce se întâmplă când o singură componentă centrală cade. Penele majore ale marilor furnizori de cloud (care se întâmplă rar, dar se întâmplă) pot opri mii de aplicații simultan. Testarea arhitecturilor cu mai multe zone sau regiuni (*multi-AZ*, *multi-region*) face parte din testarea rezilienței.
:::

::: info 🧪 Exercițiu de reflexie
Fă o listă cu cinci aplicații sau servicii pe care le folosești în fiecare zi (e-mail, stocare de fișiere, muzică, mesagerie, aplicații de lucru). Pentru fiecare, încearcă să ghicești: este SaaS? Pe ce cloud crezi că rulează? Apoi gândește-te: dacă ai fi testerul unei aplicații SaaS folosite de clienți din toată Europa, ce ai testa diferit față de o aplicație instalată pe calculatorul fiecărui client?
:::

---

## Capitolul 2: Criptografia — Cum protejăm datele (Criptare Simetrică vs. Asimetrică / RSA) 🔐

::: info 🧠 Perspectivă
În Sesiunea 7 am văzut că datele circulă prin cabluri, routere și rețele Wi-Fi aflate sub controlul unor companii și persoane pe care nu le cunoaștem. Orice pachet poate fi interceptat. Singura soluție este ca, deși oricine îl poate vedea, **nimeni în afară de destinatar să nu-l poată înțelege**. Aceasta este misiunea **criptografiei**: arta și știința de a ascunde sensul unui mesaj. Iar fundamentul ei este, din nou, matematica pe care o face procesorul cu biții din Sesiunea 3.
:::

### 2.1 Vocabularul de bază

- **Textul clar (Plaintext):** Mesajul original, lizibil: `Parola mea este 1234`.
- **Textul cifrat (Ciphertext):** Mesajul transformat, aparent fără sens: `8f3a9c...`.
- **Algoritmul de criptare (Cipher):** Rețeta matematică prin care se face transformarea.
- **Cheia:** Un număr secret (de obicei, de sute sau mii de biți) care controlează algoritmul. Același algoritm, cu chei diferite, produce texte cifrate complet diferite.
- **Principiul lui Kerckhoffs (1883):** Un sistem criptografic trebuie să rămână sigur **chiar dacă toată lumea cunoaște algoritmul**; doar cheia trebuie să fie secretă. De aceea, algoritmii folosiți astăzi (AES, RSA) sunt publici și au fost analizați ani de zile de mii de criptografi din întreaga lume.

### 2.2 O scurtă istorie: de la Cezar la Enigma

- **Cifrul lui Cezar (Roma antică):** Fiecare literă este înlocuită cu litera aflată la o distanță fixă în alfabet (ex: cu 3 poziții mai departe: A → D, B → E). Cheia este numărul 3. Există doar 25 de chei posibile, așa că oricine le poate încerca pe toate în câteva minute.
- **Enigma (al Doilea Război Mondial):** O mașină electromecanică, folosită de armata germană, în care fiecare apăsare de tastă trecea curentul prin mai multe **rotoare** care se roteau după fiecare literă. Aceeași literă era criptată de fiecare dată altfel. Numărul de configurări posibile era de ordinul a **10<sup>23</sup>** (o sută de mii de miliarde de miliarde), iar germanii considerau Enigma imposibil de spart.
- **Bletchley Park:** O echipă de matematicieni britanici, din care făcea parte **Alan Turing**, a construit, pornind de la munca matematicienilor polonezi Marian Rejewski, Jerzy Różycki și Henryk Zygalski, mașini electromecanice numite **Bombe**. Acestea testau automat mii de configurații posibile ale Enigmei. Istoricii estimează că descifrarea mesajelor germane a scurtat războiul cu până la doi ani.

![Foto 3 — Mașina Enigma](/images/sessions/it-made-easy/photos/s8_enigma.jpg)
<span class="image-caption">**Foto 3** — O mașină de criptare Enigma (varianta K, folosită de armata elvețiană), din colecția de criptografie a Armatei Elvețiene. Sub capac se văd cele trei rotoare, iar deasupra tastaturii, lămpile care afișau litera criptată. Sursa: Rama, Wikimedia Commons, licență CC BY-SA 2.0 FR.</span>

![Foto 4 — Bombe de la Bletchley Park](/images/sessions/it-made-easy/photos/s8_bombe.jpg)
<span class="image-caption">**Foto 4** — Detaliu al unei reconstituiri a mașinii Bombe, expusă la Bletchley Park (Marea Britanie). Fiecare rând de tamburi rotativi simula rotoarele unei mașini Enigma, testând automat mii de chei posibile. Sursa: Antoine Taveneaux, Wikimedia Commons, licență CC BY-SA 3.0.</span>

### 2.3 Criptarea simetrică — O singură cheie

În **criptarea simetrică**, **aceeași cheie** este folosită atât pentru criptare, cât și pentru decriptare.

- **AES (Advanced Encryption Standard, 2001):** Standardul mondial actual. Lucrează pe blocuri de 128 de biți și folosește chei de 128, 192 sau 256 de biți. O cheie de 256 de biți are 2<sup>256</sup> valori posibile: un număr atât de mare încât, chiar dacă toate calculatoarele de pe Pământ ar încerca chei până la moartea Soarelui, nu ar reuși să le testeze pe toate.
- **Avantajul:** Este **extrem de rapidă**. Procesoarele moderne au instrucțiuni dedicate (AES-NI), care criptează gigabytes de date pe secundă. AES criptează discul laptopului tău (BitLocker, FileVault), fișierele din cloud și traficul HTTPS.
- **Problema distribuirii cheii:** Dacă tu și o bancă vreți să comunicați criptat folosind AES, trebuie să aveți **amândoi aceeași cheie secretă**. Dar cum i-o trimiți băncii prin Internet, fără ca altcineva să o intercepteze? Dacă o trimiți necriptată, oricine o poate copia. Dacă vrei să o trimiți criptat... ai nevoie deja de o cheie comună. Timp de secole, această problemă a părut imposibil de rezolvat.

### 2.4 Criptarea asimetrică — O pereche de chei

În 1976, **Whitfield Diffie** și **Martin Hellman** au publicat o idee revoluționară: **criptografia cu cheie publică**. În 1977, **Ron Rivest**, **Adi Shamir** și **Leonard Adleman**, de la MIT, au transformat-o în algoritmul **RSA**, după inițialele numelor lor.

- **Perechea de chei:** Fiecare participant are **două chei**, legate matematic între ele:
  - **Cheia publică:** Poate fi dată oricui, chiar publicată pe Internet.
  - **Cheia privată:** Este păstrată strict secretă de proprietar și nu părăsește niciodată dispozitivul lui.
- **Regula de aur:** Ce este criptat cu **cheia publică** poate fi decriptat **doar cu cheia privată** corespunzătoare. Oricine îți poate trimite un mesaj secret, dar numai tu îl poți citi.
- **Matematica din spatele RSA, pe scurt:** Este foarte ușor să înmulțești două numere prime mari, dar este **extraordinar de greu** să faci operația inversă: să descoperi cele două numere prime, pornind doar de la produsul lor. Cheile RSA folosite astăzi au **2048 sau 4096 de biți**: produsul are peste 600 de cifre zecimale, iar factorizarea lui ar dura, cu tehnologia actuală, mai mult decât vârsta Universului.
- **Un exemplu de jucărie (cu numere foarte mici):**
  - Alegem numerele prime p = 5 și q = 11. Produsul lor, n = 55, face parte din ambele chei.
  - Cheia publică: (n = 55, e = 3). Cheia privată: (n = 55, d = 27).
  - Criptarea mesajului m = 7: c = 7³ mod 55 = 343 mod 55 = **13**.
  - Decriptarea: 13²⁷ mod 55 = **7**. Am recuperat mesajul original!
  - Cu numere de 600 de cifre, nimeni nu poate afla d pornind de la n și e.
- **Dezavantajul:** Criptarea asimetrică este de **sute sau mii de ori mai lentă** decât AES.
- **Criptografia pe curbe eliptice (ECC):** O alternativă modernă la RSA, care oferă aceeași securitate cu chei mult mai scurte (o cheie ECC de 256 de biți este echivalentă cu o cheie RSA de ~3072 de biți). Este folosită pe scară largă pe telefoane și în HTTPS.

![Fig. 3 — Criptarea simetrică vs. asimetrică](/images/sessions/it-made-easy/s8/fig03_symmetric_vs_asymmetric.png)
<span class="image-caption">**Fig. 3** — Două filozofii de criptare:</span>

- **Simetrică (sus):** Ana și Bogdan folosesc aceeași cheie secretă (AES) pentru a cripta și a decripta. Rapid, dar cheia trebuie transmisă în siguranță.
- **Asimetrică (jos):** Ana criptează cu cheia publică a lui Bogdan; doar cheia privată a lui Bogdan poate decripta mesajul. Cheia publică poate fi cunoscută de oricine.
- **În practică:** Cele două se combină, așa cum vedem în secțiunea următoare.

### 2.5 Soluția hibridă — Ce se întâmplă de fapt în HTTPS

Ingineria modernă combină avantajele ambelor tipuri:

1. Criptografia **asimetrică** (sau protocolul de schimb de chei Diffie–Hellman) este folosită **doar la început**, pentru a stabili în siguranță o **cheie de sesiune** comună, fără ca aceasta să circule vreodată în clar prin rețea.
2. Criptografia **simetrică** (AES sau ChaCha20) este folosită apoi pentru **tot restul conversației**, cu cheia de sesiune, la viteză maximă.

Aceasta este exact „strângerea de mână” TLS pe care am văzut-o pe scurt în Sesiunea 7.

### 2.6 Funcțiile hash — Amprenta digitală a datelor

O **funcție hash criptografică** (ex: **SHA-256**) transformă orice cantitate de date (o parolă, un fișier de 10 GB) într-o „amprentă” de lungime fixă (256 de biți, adică 64 de caractere hexazecimale).

- **Este unidirecțională:** Din amprentă **nu se poate reconstitui** datele originale.
- **Este deterministă:** Aceleași date produc mereu aceeași amprentă.
- **Efectul de avalanșă:** O modificare minusculă produce o amprentă complet diferită:
  - `SHA-256("QualiAdept")` = `ad6dc3b835ebf1f9...`
  - `SHA-256("qualiAdept")` = `2672cfeb647c3bdb...` (doar o literă mică în loc de mare)
- **Utilizări:**
  - **Stocarea parolelor:** Un site serios **nu păstrează niciodată parola ta**, ci doar un hash al ei (calculat cu algoritmi special concepuți să fie lenți, precum bcrypt sau Argon2, și combinat cu o valoare aleatoare numită **salt**). La autentificare, calculează hash-ul parolei introduse și îl compară cu cel salvat.
  - **Verificarea integrității fișierelor:** Paginile de descărcare publică adesea hash-ul SHA-256 al fișierului, pentru a putea verifica faptul că fișierul descărcat nu a fost modificat.
  - **Semnăturile digitale** (Capitolul 3) și **Git** (fiecare commit are un identificator hash, Sesiunea 5).
- **Criptare ≠ Hash ≠ Codificare:** Criptarea este reversibilă (cu cheia corectă); hash-ul nu este reversibil; codificarea (ex: **Base64**) nu este o măsură de securitate: oricine o poate decoda instantaneu, fără nicio cheie.

![Foto 5 — Alan Turing](/images/sessions/it-made-easy/photos/s8_turing.jpg)
<span class="image-caption">**Foto 5** — Alan Turing (1912–1954), matematician britanic, unul dintre artizanii descifrării Enigmei la Bletchley Park și unul dintre fondatorii informaticii teoretice și ai inteligenței artificiale (fotografie din 1951). Sursa: Elliott & Fry, Wikimedia Commons, domeniu public.</span>

::: tip 💡 Analogia QualiAdept: „Cheia de la casă și cutia poștală cu fantă”
- **Criptarea simetrică** este ca **cheia de la ușa casei**: aceeași cheie încuie și descuie. Este rapidă și comodă, dar dacă vrei să-i dai acces unui prieten, trebuie să-i dai fizic o copie a cheii, iar dacă cineva o fură pe drum, poate intra oricând.
- **Criptarea asimetrică** este ca o **cutie poștală cu fantă și lacăt**: oricine poate introduce o scrisoare prin fantă (**cheia publică**), dar doar proprietarul, care are cheia lacătului (**cheia privată**), poate deschide cutia și citi scrisorile. Poți să scrii adresa cutiei pe toate panourile din oraș, fără niciun risc.
- **Soluția hibridă** este ca și cum ai pune, prin fanta cutiei poștale a prietenului, un plic cu **o copie a cheii de la casa ta**. Doar el o poate scoate. Din acel moment, vă puteți folosi amândoi de cheia rapidă.
- **Funcția hash** este ca o **amprentă digitală**: poți verifica imediat dacă o persoană este cea care pretinde că este, comparând amprentele, dar nu poți reconstitui persoana pornind de la amprentă.
:::

::: warning 🕵️ Ochiul de Tester: Bug-urile criptografice sunt invizibile până devin catastrofale
- **Parolele nu se văd niciodată:** Verifică faptul că parola nu apare: în URL (`?password=...`), în log-urile aplicației, în răspunsurile API-ului, în e-mailurile de confirmare („Contul tău a fost creat, parola ta este...”) sau în mesajele de eroare. Funcția „Am uitat parola” trebuie să trimită un link de resetare cu durată limitată, nu parola veche.
- **Base64 nu este criptare:** Dacă vezi într-un cookie sau într-un răspuns API o valoare care arată ca `dXNlcj1hbmE7cm9sZT11c2Vy`, încearcă să o decodifici (orice instrument online sau comanda `atob()` în consola browserului). Dacă rezultatul este `user=ana;role=user`, aplicația are o problemă gravă: ce se întâmplă dacă un utilizator modifică valoarea în `role=admin`?
- **Token-urile JWT:** Multe API-uri moderne folosesc token-uri **JWT** (JSON Web Token), formate din trei părți codificate Base64 și separate prin puncte. Conținutul lor (*payload*) este **lizibil de oricine**, dar este protejat împotriva modificării printr-o **semnătură**. Testează: serverul respinge un token modificat? Dar unul expirat? Dar unul cu algoritmul de semnare setat la `none`?
- **Nu inventa criptografie:** Dacă observi că echipa a implementat „propriul algoritm de criptare”, este un semnal de alarmă major. Regula din industrie este simplă: se folosesc doar algoritmi și biblioteci standard, verificate.
:::

::: info 🧪 Exercițiu de reflexie
Deschide consola browserului (`F12` → *Console*) și scrie `btoa("Parola123")`. Copiază rezultatul și apoi scrie `atob("...")` cu valoarea obținută. Ce ai observat? Apoi caută pe Google „SHA-256 online” și calculează hash-ul cuvântului `Parola123`, apoi al cuvântului `parola123`. Cât de diferite sunt cele două amprente? De ce crezi că un site nu ar trebui niciodată să poată să-ți trimită parola uitată pe e-mail?
:::

---


<InteractiveChallenge id="it-s8-1" />

## Capitolul 3: Certificate SSL/TLS și Semnătura Digitală ✍️

::: info 🧠 Perspectivă
Criptografia din Capitolul 2 rezolvă o problemă: nimeni nu poate citi mesajul pe drum. Dar rămâne o problemă la fel de gravă: **cu cine vorbesc, de fapt?** Dacă un atacator reușește să se interpună între tine și banca ta (de exemplu, pe un Wi-Fi public falsificat) și îți trimite **propria** cheie publică, pretinzând că este a băncii, vei cripta perfect datele... direct pentru atacator. Avem nevoie de o metodă prin care să **dovedim identitatea** și să garantăm că un mesaj nu a fost modificat. Răspunsul: **semnătura digitală** și **certificatele digitale**.
:::

### 3.1 Semnătura digitală — Dovada autorului și a integrității

Ai văzut că, în criptografia asimetrică, ce este criptat cu cheia publică poate fi decriptat doar cu cheia privată. Funcționează și invers: ce este „semnat” cu **cheia privată** poate fi verificat de oricine, cu **cheia publică**.

- **Semnarea (făcută de expeditor):**
  1. Se calculează **hash-ul** documentului (ex: SHA-256), adică amprenta lui digitală.
  2. Hash-ul este „criptat” (semnat) cu **cheia privată** a expeditorului. Rezultatul este **semnătura digitală**, atașată documentului.
- **Verificarea (făcută de oricine):**
  1. Destinatarul calculează din nou hash-ul documentului primit.
  2. Folosește **cheia publică** a expeditorului pentru a verifica semnătura și a obține hash-ul original.
  3. Dacă cele două hash-uri sunt **identice**, sunt dovedite simultan două lucruri:
     - **Autenticitatea:** Documentul a fost semnat de cineva care deține cheia privată (deci de expeditorul real).
     - **Integritatea:** Documentul nu a fost modificat nici măcar cu un singur bit după semnare (altfel hash-ul ar fi complet diferit, datorită efectului de avalanșă).
- **Non-repudierea:** Expeditorul nu poate nega ulterior că a semnat documentul, pentru că doar el deține cheia privată.
- **Unde o întâlnești:** Contractele semnate electronic (în Uniunea Europeană, semnătura electronică calificată are aceeași valoare juridică cu cea olografă, conform Regulamentului eIDAS), actualizările de Windows, macOS și Android (sistemul refuză să instaleze actualizări nesemnate de producător), aplicațiile din App Store și Google Play, driverele (Sesiunea 4), commit-urile Git semnate și token-urile JWT.

![Fig. 4 — Semnătura digitală: semnare și verificare](/images/sessions/it-made-easy/s8/fig04_digital_signature.png)
<span class="image-caption">**Fig. 4** — Cum se semnează și cum se verifică un document:</span>

- **Semnarea (sus):** Documentul → funcția hash → amprenta → semnată cu cheia privată a expeditorului → semnătura, atașată documentului.
- **Verificarea (jos):** Destinatarul calculează hash-ul documentului primit și verifică semnătura cu cheia publică a expeditorului.
- **Comparația:** Dacă cele două amprente coincid, documentul este autentic și nemodificat; dacă diferă, documentul a fost modificat sau semnătura este falsă.

### 3.2 Certificatul digital — „Buletinul” unui site

O cheie publică este doar un număr foarte mare. Cum știi că o anumită cheie publică aparține, cu adevărat, lui `banca-mea.ro`? Pentru asta există **certificatul digital** (standardul **X.509**): un document electronic care leagă o cheie publică de o identitate și este **semnat digital de o terță parte de încredere**.

Un certificat conține, printre altele:

- **Subiectul (Subject):** Numele domeniului (ex: `lms.qualiadept.eu`) sau, uneori, numele organizației.
- **Cheia publică** a site-ului.
- **Emitentul (Issuer):** Autoritatea de certificare care l-a emis.
- **Perioada de valabilitate:** Data de început și data de expirare.
- **Domeniile alternative (SAN — Subject Alternative Names):** Toate numele pentru care este valabil certificatul (ex: `qualiadept.eu`, `www.qualiadept.eu`, `*.qualiadept.eu`).
- **Semnătura digitală a emitentului.**

### 3.3 Autoritățile de certificare și lanțul de încredere

O **Autoritate de Certificare (CA — Certificate Authority)** este o organizație (ex: **DigiCert**, **Sectigo**, **GlobalSign** sau organizația non-profit **Let's Encrypt**) care verifică faptul că solicitantul controlează cu adevărat domeniul și îi semnează certificatul.

- **Lanțul de încredere (Chain of Trust):**
  1. **Certificatul rădăcină (Root CA):** Aparține unei autorități de certificare și este **preinstalat** în Sistemul de Operare și în browser. Pe calculatorul tău există, la acest moment, o listă de peste o sută de astfel de certificate rădăcină, în care ai încredere implicit.
  2. **Certificatul intermediar (Intermediate CA):** Semnat de certificatul rădăcină. Autoritățile folosesc certificate intermediare pentru a semna certificatele clienților, astfel încât cheia privată a rădăcinii să poată fi păstrată în siguranță, offline.
  3. **Certificatul site-ului (Leaf / End-Entity):** Semnat de certificatul intermediar.
- **Verificarea făcută de browser:** La fiecare conexiune HTTPS, browserul urcă pe acest lanț, verificând fiecare semnătură, până ajunge la un certificat rădăcină pe care îl cunoaște. Dacă orice verigă lipsește, a expirat sau nu se potrivește, browserul afișează un avertisment de tipul **„Conexiunea nu este privată”** (`NET::ERR_CERT_...`).
- **Let's Encrypt (2015):** O autoritate de certificare gratuită și complet automatizată, care a contribuit decisiv la creșterea utilizării HTTPS de la mai puțin de jumătate din paginile web la peste 90%. Certificatele ei sunt valabile 90 de zile și sunt reînnoite automat.

![Fig. 5 — Lanțul de încredere al unui certificat](/images/sessions/it-made-easy/s8/fig05_chain_of_trust.png)
<span class="image-caption">**Fig. 5** — De la certificatul site-ului până la rădăcina de încredere:</span>

- **Certificatul site-ului (jos):** `lms.qualiadept.eu`, semnat de o autoritate intermediară.
- **Certificatul intermediar (mijloc):** Semnat de autoritatea rădăcină.
- **Certificatul rădăcină (sus):** Preinstalat în Sistemul de Operare și în browser, se semnează singur.
- **Verificarea:** Browserul urcă lanțul și verifică fiecare semnătură; dacă ajunge la o rădăcină cunoscută, apare simbolul de conexiune securizată.

### 3.4 TLS, din nou — Acum cu toate piesele

Acum putem înțelege complet ce se întâmplă în „strângerea de mână” TLS (versiunea modernă, **TLS 1.3**, din 2018), pe care am văzut-o pe scurt în Sesiunea 7:

1. **ClientHello:** Browserul trimite versiunile de TLS și algoritmii pe care îi suportă, plus „jumătatea” lui pentru schimbul de chei Diffie–Hellman.
2. **ServerHello + Certificat:** Serverul alege algoritmii, trimite „jumătatea” lui pentru schimbul de chei și **certificatul** său (împreună cu lanțul intermediar).
3. **Dovada:** Serverul **semnează digital** mesajele schimbate până atunci cu **cheia lui privată**. Astfel dovedește că deține cheia privată corespunzătoare certificatului, și nu doar o copie furată a certificatului public.
4. **Verificarea:** Browserul verifică lanțul de încredere, data de valabilitate, numele domeniului și semnătura.
5. **Cheia de sesiune:** Ambele părți calculează, din cele două „jumătăți” Diffie–Hellman, aceeași **cheie de sesiune simetrică**, fără ca ea să fi circulat vreodată prin rețea.
6. **Datele:** Tot restul comunicării este criptat cu AES sau ChaCha20, folosind această cheie.

- **SSL vs. TLS:** **SSL** (*Secure Sockets Layer*) a fost protocolul original, creat de Netscape în anii '90. Toate versiunile SSL, precum și TLS 1.0 și 1.1, sunt astăzi considerate nesigure și sunt dezactivate de browsere. Din obișnuință, oamenii încă spun „certificat SSL”, dar tehnologia folosită este **TLS 1.2** sau **TLS 1.3**.
- **Forward Secrecy:** Datorită schimbului de chei Diffie–Hellman, fiecare sesiune are propria cheie temporară. Chiar dacă un atacator ar fura, peste ani, cheia privată a serverului, nu ar putea decripta conversațiile înregistrate anterior.

::: tip 💡 Analogia QualiAdept: „Buletinul, ștampila notarului și Poliția”
- **Semnătura digitală** este ca **sigiliul personal** pe care îl aplici pe o scrisoare: doar tu ai sigiliul (cheia privată), dar oricine poate compara amprenta lui cu modelul public (cheia publică). Dacă cineva a desfăcut plicul și a schimbat un cuvânt, sigiliul rupt îl trădează.
- **Certificatul digital** este ca un **buletin de identitate**: pe el scrie cine ești (numele domeniului), are fotografia ta (cheia publică) și o dată de expirare.
- **Autoritatea de certificare** este ca **Poliția care emite buletinele**. Nu ai încredere în buletin pentru că ți l-a arătat cineva, ci pentru că a fost emis de o instituție în care ai încredere, iar ștampila ei este greu de falsificat.
- **Lanțul de încredere** este ca un **document legalizat**: ai încredere în semnătura notarului pentru că notarul a fost autorizat de Ministerul Justiției, iar în minister ai încredere implicit.
:::

::: warning 🕵️ Ochiul de Tester: Certificatele expiră, iar testerii le pot salva ziua
- **Expirarea certificatelor:** Un certificat expirat blochează **instantaneu** toți utilizatorii, fără ca vreo linie de cod să se fi schimbat. Este una dintre cele mai frecvente cauze de incidente în producție, inclusiv la companii foarte mari. Un test automat simplu, care verifică zilnic că certificatul expiră peste mai mult de 30 de zile, poate preveni o criză.
- **Inspectarea unui certificat:** Dă click pe simbolul din stânga adresei în browser → *Conexiunea este securizată* → *Certificatul este valid*. Verifică emitentul, perioada de valabilitate și lista de domenii (SAN). Testează și variantele domeniului: `qualiadept.eu`, `www.qualiadept.eu`, subdomeniile de test. Un certificat valabil doar pentru `www` va produce o eroare pe domeniul fără `www`.
- **Mediile de test și certificatele auto-semnate:** Mediile interne folosesc adesea certificate auto-semnate, iar testele automate sunt configurate să ignore erorile de certificat (în Playwright: `ignoreHTTPSErrors: true`). Este acceptabil pe un mediu de test, dar această opțiune **nu trebuie să ajungă niciodată în configurația pentru producție**, unde ar ascunde exact problemele pe care trebuie să le detectăm.
- **Conținutul mixt (Mixed Content):** O pagină încărcată prin HTTPS care încarcă imagini sau scripturi prin HTTP simplu este considerată nesigură. Browserul poate bloca acele resurse, iar pagina poate apărea „stricată”. Verifică în consola browserului avertismentele de tip *Mixed Content*.
- **Verificarea semnăturilor:** Pentru aplicațiile mobile și desktop, testează instalarea doar a versiunilor **semnate**. O aplicație semnată greșit poate fi blocată de Sistemul de Operare (Windows SmartScreen, macOS Gatekeeper) chiar înainte de a porni.
:::

::: info 🧪 Exercițiu de reflexie
Deschide trei site-uri diferite (de exemplu, site-ul băncii tale, Wikipedia și un site de știri) și inspectează certificatul fiecăruia, așa cum este descris mai sus. Notează: cine este emitentul, când expiră certificatul și câte niveluri are lanțul de încredere. Apoi deschide site-ul de test **expired.badssl.com**. Ce mesaj afișează browserul și ce crezi că ar vedea un client obișnuit dacă certificatul magazinului tău online ar expira vineri seara?
:::

---

## Capitolul 4: Baze de Date (SQL vs. NoSQL) — Unde stochează lumea datele mari 🗄️

::: info 🧠 Perspectivă
Fiecare aplicație pe care am discutat-o până acum are nevoie să **țină minte** ceva: conturile utilizatorilor, comenzile, mesajele, scorurile, rezultatele testelor. În Sesiunea 4 am văzut că Sistemul de Operare organizează biții pe disc în fișiere și foldere. Dar un magazin online cu zece milioane de produse și o mie de comenzi pe minut nu își poate păstra datele într-un fișier Excel. Are nevoie de un sistem specializat, capabil să găsească instantaneu o înregistrare printre miliarde, să permită mii de modificări simultane fără să le amestece și să nu piardă nimic chiar dacă se întrerupe curentul. Acest sistem este **baza de date**.
:::

### 4.1 Ce este o bază de date?

- **Baza de date:** O colecție organizată de date, stocate și accesate electronic.
- **SGBD (Sistemul de Gestiune a Bazelor de Date — DBMS):** Programul care administrează baza de date: primește cereri, le execută, controlează accesul, păstrează consistența datelor și realizează copiile de siguranță. Exemple: PostgreSQL, MySQL, Microsoft SQL Server, Oracle, MongoDB, Redis.
- **Modelul relațional (1970):** Informaticianul **Edgar F. Codd**, de la IBM, a publicat ideea care a dominat următorii 50 de ani: datele sunt organizate în **tabele** (numite *relații*), formate din **rânduri** (înregistrări) și **coloane** (atribute), iar tabelele sunt legate între ele prin valori comune.

![Foto 6 — IBM 350 RAMAC](/images/sessions/it-made-easy/photos/s8_ramac.jpg)
<span class="image-caption">**Foto 6** — Mecanismul unității de disc IBM 350 RAMAC (1956), primul hard disk comercial din lume, expus la Computer History Museum. Avea 50 de platane cu diametrul de 61 cm și stoca aproximativ 3,75 MB de date. Astăzi, un card microSD de mărimea unei unghii stochează de peste un milion de ori mai mult. Sursa: Arnold Reinhold, Wikimedia Commons, licență CC BY-SA 3.0.</span>

### 4.2 Bazele de date relaționale și limbajul SQL

Într-o bază de date relațională, structura datelor (**schema**) este definită dinainte: fiecare tabel are coloane cu tipuri precise (număr întreg, text, dată, sumă de bani).

- **Cheia primară (Primary Key):** O coloană (de obicei `id`) care identifică **unic** fiecare rând.
- **Cheia străină (Foreign Key):** O coloană care trimite la cheia primară a altui tabel, creând o **relație** între ele. De exemplu, coloana `client_id` din tabelul `comenzi` arată cărui client îi aparține fiecare comandă.
- **SQL (Structured Query Language):** Limbajul standard prin care se interoghează și se modifică datele. Este un limbaj **declarativ** (amintește-ți de piramida din Sesiunea 5): spui **ce** date vrei, nu **cum** să fie găsite. Comenzile de bază: `SELECT` (citește), `INSERT` (adaugă), `UPDATE` (modifică), `DELETE` (șterge).

Un exemplu: „Care sunt clienții din București și câte comenzi a plasat fiecare în 2026?”

```sql
SELECT c.nume, COUNT(o.id) AS numar_comenzi, SUM(o.total) AS valoare_totala
FROM clienti c
JOIN comenzi o ON o.client_id = c.id
WHERE c.oras = 'București'
  AND o.data_comanda >= '2026-01-01'
GROUP BY c.nume
ORDER BY valoare_totala DESC;
```

- **Indexul:** O structură auxiliară (de obicei un arbore **B-Tree**) care permite găsirea rapidă a rândurilor după o anumită coloană, la fel ca indexul alfabetic de la finalul unei cărți. Fără index, căutarea unui client după e-mail într-un tabel cu 50 de milioane de rânduri ar presupune citirea tuturor rândurilor (*full table scan*); cu index, durează câteva milisecunde.

![Fig. 6 — Tabele relaționale și relația dintre ele](/images/sessions/it-made-easy/s8/fig06_relational_tables.png)
<span class="image-caption">**Fig. 6** — Două tabele legate printr-o cheie străină:</span>

- **Tabelul `clienti` (stânga):** Fiecare client are un `id` unic (cheia primară), un nume și un oraș.
- **Tabelul `comenzi` (dreapta):** Fiecare comandă are propriul `id` și o coloană `client_id`, care trimite la clientul care a plasat-o (cheia străină).
- **Relația:** Un client poate avea mai multe comenzi (relație „unu-la-mulți”); interogarea `JOIN` le reunește.

### 4.3 Tranzacțiile și proprietățile ACID

Ce se întâmplă dacă, în timpul unui transfer bancar de 500 de lei din contul Anei în contul lui Bogdan, serverul se oprește exact după ce banii au fost scăzuți din contul Anei, dar înainte de a fi adăugați în contul lui Bogdan? Bazele de date relaționale rezolvă această problemă prin **tranzacții**, care respectă patru proprietăți, cunoscute sub acronimul **ACID**:

- **A — Atomicitate (Atomicity):** O tranzacție se execută **în întregime sau deloc**. Ori ambele operații (debitarea și creditarea) reușesc, ori niciuna nu are loc (*rollback*).
- **C — Consistență (Consistency):** Baza de date trece mereu dintr-o stare validă într-o altă stare validă, respectând toate regulile (ex: soldul unui cont nu poate deveni negativ, dacă există o asemenea regulă).
- **I — Izolare (Isolation):** Tranzacțiile care rulează simultan nu se influențează reciproc. Amintește-ți de *race condition*-urile din Sesiunea 4: dacă doi clienți cumpără simultan ultimul produs din stoc, doar unul dintre ei va reuși.
- **D — Durabilitate (Durability):** Odată confirmată (*commit*), o tranzacție rămâne salvată, chiar dacă imediat după aceea se întrerupe curentul. Bazele de date folosesc pentru aceasta un **jurnal** (*Write-Ahead Log*), la fel ca sistemele de fișiere cu journaling din Sesiunea 4.

### 4.4 Bazele de date NoSQL — Când tabelele nu mai sunt suficiente

În anii 2000, companii precum Google, Amazon și Facebook au ajuns să gestioneze volume de date și numere de utilizatori fără precedent. Bazele de date relaționale, construite inițial pentru a rula pe un singur server foarte puternic, erau greu de extins pe mii de servere. Astfel au apărut bazele de date **NoSQL** („*Not Only SQL*”):

- **Baze de date de tip document (ex: MongoDB, Couchbase, Amazon DocumentDB):** Datele sunt păstrate ca documente asemănătoare cu JSON. Fiecare document poate avea o structură proprie (schemă flexibilă).
- **Baze de date cheie–valoare (ex: Redis, Amazon DynamoDB):** Cea mai simplă structură: fiecare valoare este găsită după o cheie unică, ca într-un dicționar uriaș. Redis păstrează datele în memoria RAM și răspunde în microsecunde; este folosit des pentru cache și pentru sesiunile utilizatorilor.
- **Baze de date pe coloane largi (ex: Apache Cassandra, HBase):** Optimizate pentru volume uriașe de scrieri, distribuite pe sute de servere (ex: istoricul mesajelor, datele de la senzori).
- **Baze de date de tip graf (ex: Neo4j):** Datele sunt noduri și legături între noduri. Ideale pentru rețele sociale („prietenii prietenilor mei”), sisteme de recomandare sau detectarea fraudelor.

Același client, într-o bază de date de tip document:

```json
{
  "_id": "c-1042",
  "nume": "Ana Popescu",
  "oras": "București",
  "comenzi": [
    { "id": 501, "total": 349.99, "produse": ["Tastatură mecanică"] },
    { "id": 517, "total": 89.50,  "produse": ["Mouse", "Mousepad"] }
  ]
}
```

- **Scalarea pe orizontală (Sharding):** Datele sunt împărțite automat pe mai multe servere (ex: clienții cu numele de la A la M pe un server, cei de la N la Z pe altul). Pentru a crește capacitatea, se adaugă pur și simplu servere noi.
- **Teorema CAP:** Un sistem distribuit nu poate garanta simultan, în cazul unei întreruperi a rețelei dintre servere, atât **Consistența** (toată lumea vede aceleași date în același moment), cât și **Disponibilitatea** (orice cerere primește un răspuns). Multe baze de date NoSQL aleg disponibilitatea și oferă **consistență eventuală** (*eventual consistency*): o modificare ajunge pe toate serverele după un timp scurt, de obicei câteva milisecunde sau secunde.

![Fig. 7 — SQL vs. NoSQL](/images/sessions/it-made-easy/s8/fig07_sql_vs_nosql.png)
<span class="image-caption">**Fig. 7** — Două moduri de a organiza aceleași date:</span>

- **SQL (stânga):** Tabele cu schemă fixă, legate prin chei; tranzacții ACID; scalare de obicei pe verticală (un server mai puternic).
- **NoSQL (dreapta):** Documente, perechi cheie–valoare, coloane sau grafuri; schemă flexibilă; scalare pe orizontală (mai multe servere).
- **Alegerea:** Nu există o variantă „mai bună”; majoritatea sistemelor moderne le combină (ex: PostgreSQL pentru comenzi și plăți, Redis pentru cache, Elasticsearch pentru căutare).

::: tip 💡 Analogia QualiAdept: „Arhiva notarului și cutia cu dosare”
- **Baza de date relațională** este ca **arhiva unui notar**: fiecare act are un formular standard, cu aceleași rubrici completate mereu în același fel. Toate formularele sunt numerotate și au trimiteri unele la altele („vezi actul nr. 1042”). Niciun act nu este înregistrat pe jumătate: ori este semnat complet și ștampilat, ori nu există deloc (**ACID**). Ordinea perfectă are însă un preț: pentru a adăuga o rubrică nouă, trebuie schimbate toate formularele.
- **Baza de date NoSQL de tip document** este ca o **cutie cu dosare**: fiecare dosar poate conține ce documente vrei, în ce format vrei. Este foarte flexibil și poți împărți dosarele în mai multe cutii, în mai multe camere, pe măsură ce se înmulțesc. Dar dacă vrei să afli „toți clienții din București care au cumpărat o tastatură”, trebuie să deschizi multe dosare.
- **Indexul** este **cuprinsul alfabetic** de la finalul arhivei: în loc să citești toate actele, te uiți la litera „P” și afli imediat pe ce raft se află dosarul Popescu.
:::

::: warning 🕵️ Ochiul de Tester: SQL este superputerea testerului
- **Verificarea datelor direct în baza de date:** Un test bun nu se oprește la mesajul „Comanda a fost plasată cu succes” afișat pe ecran. Un tester care știe SQL verifică direct în baza de date (pe mediul de test) că s-a creat exact un rând în tabelul `comenzi`, cu suma corectă, cu statusul corect și legat de clientul corect. Multe framework-uri de testare automată fac exact acest lucru după fiecare scenariu.
- **Pregătirea datelor de test:** Cu SQL, poți crea rapid exact situațiile de care ai nevoie: un client cu 0 comenzi, unul cu 1.000 de comenzi, un produs cu stocul exact 1 (pentru testul de concurență din Sesiunea 4), un cont blocat.
- **SQL Injection:** Unul dintre cele mai vechi și mai periculoase atacuri (OWASP Top 10, Sesiunea 7). Dacă aplicația construiește interogarea lipind direct textul introdus de utilizator, un input precum `' OR '1'='1` într-un câmp de autentificare poate transforma condiția într-una mereu adevărată. Pe mediul de test, încearcă astfel de valori în câmpurile de căutare și de autentificare: aplicația trebuie să le trateze ca simplu text (prin **interogări parametrizate**), nu ca pe o parte din comanda SQL.
- **Consistența eventuală în teste:** Într-un sistem NoSQL distribuit, un test automat care creează o înregistrare și o caută imediat după aceea, pe un alt server, poate să nu o găsească încă. Rezultatul: teste instabile (*flaky*). Testele trebuie să aștepte în mod explicit apariția datelor (cu reîncercări limitate), nu să presupună că acestea sunt disponibile instantaneu.
- **Valorile `NULL`:** În SQL, `NULL` înseamnă „valoare necunoscută” și se comportă surprinzător: `NULL = NULL` nu este adevărat. Testează mereu câmpurile opționale goale (amintește-ți de Null Pointer-ele din Sesiunea 5).
:::

::: info 🧪 Exercițiu de reflexie
Gândește-te la o aplicație de livrare de mâncare. Ce tabele ar trebui să existe într-o bază de date relațională (de exemplu: `clienti`, `restaurante`, `produse`, `comenzi`)? Ce relații ar exista între ele? Apoi gândește-te la poziția curierului pe hartă, actualizată la fiecare două secunde, pentru zeci de mii de curieri simultan. Ai păstra această informație în aceeași bază de date relațională sau ai alege alt tip de bază de date? De ce?
:::

---

## Capitolul 5: Fundamentele Inteligenței Artificiale — Rețele Neuronale și Modelarea Datelor 🤖

::: info 🧠 Perspectivă
Pe tot parcursul acestui curs am văzut calculatoare care fac **exact** ce le spunem: procesorul execută instrucțiuni (Sesiunea 1), programatorul scrie reguli în cod (Sesiunea 5), iar testerul verifică dacă regulile au fost respectate. Dar cum ai scrie un program care recunoaște o pisică într-o fotografie? Ce reguli ai scrie? „Dacă are urechi ascuțite...” Și dacă pisica stă cu spatele? Dacă este în întuneric? Pentru unele probleme, regulile sunt imposibil de scris de mână. **Inteligența Artificială (AI)** și, în special, **învățarea automată (Machine Learning)** schimbă complet abordarea: în loc să-i dăm calculatorului reguli, îi dăm **exemple**, iar el își construiește singur regulile. În acest capitol vedem cum „învață” o mașină și ce trebuie să știe un tester despre sistemele care nu mai sunt pe deplin previzibile.
:::

### 5.1 O scurtă istorie a inteligenței artificiale

- **1943:** Neurologul Warren McCulloch și logicianul Walter Pitts propun primul model matematic al unui neuron artificial, inspirat de neuronii din creier și de porțile logice (Sesiunea 3).
- **1950:** **Alan Turing** publică articolul „*Computing Machinery and Intelligence*”, în care se întreabă: „Pot mașinile să gândească?” și propune celebrul **Test Turing**.
- **1956:** La conferința de la Dartmouth College (SUA), informaticianul John McCarthy folosește pentru prima dată termenul **„Inteligență Artificială”**.
- **1958:** Psihologul **Frank Rosenblatt** construiește **Perceptronul**, prima mașină capabilă să învețe din exemple să recunoască forme simple.
- **Anii '70 și '80 — „Iernile AI”:** Promisiunile prea mari, calculatoarele prea slabe și lipsa datelor duc la pierderea încrederii și a finanțării.
- **1986:** David Rumelhart, **Geoffrey Hinton** și Ronald Williams popularizează algoritmul **backpropagation**, care permite antrenarea rețelelor neuronale cu mai multe straturi.
- **1997:** Calculatorul IBM **Deep Blue** îl învinge pe campionul mondial de șah Garry Kasparov (vom vedea în Capitolul Bonus de ce aceasta nu a fost, de fapt, „învățare”).
- **2012 — Revoluția Deep Learning:** Rețeaua neuronală **AlexNet**, antrenată pe GPU-uri (Sesiunea 6), câștigă detașat competiția de recunoaștere a imaginilor ImageNet.
- **2017:** Cercetătorii de la Google publică articolul „*Attention Is All You Need*”, care introduce arhitectura **Transformer**, baza tuturor modelelor lingvistice moderne.
- **2022:** Lansarea **ChatGPT** (30 noiembrie 2022) aduce **modelele lingvistice mari (LLM)** în viața de zi cu zi a sute de milioane de oameni.
- **2024:** **Premiul Nobel pentru Fizică** este acordat lui John Hopfield și Geoffrey Hinton, pentru descoperirile fundamentale care au făcut posibilă învățarea automată cu rețele neuronale artificiale.

![Foto 7 — Mark I Perceptron](/images/sessions/it-made-easy/photos/s8_perceptron.jpg)
<span class="image-caption">**Foto 7** — Mark I Perceptron, mașina construită după ideea lui Frank Rosenblatt la Cornell Aeronautical Laboratory și prezentată de U.S. Navy drept un „aparat experimental capabil să recunoască literele alfabetului”. Camera cu 400 de celule fotoelectrice (stânga) era „ochiul” mașinii, iar ponderile erau reglate fizic de motoare electrice. Sursa: National Museum of the U.S. Navy, Wikimedia Commons, domeniu public.</span>

### 5.2 Ce înseamnă, de fapt, că o mașină „învață”?

- **Programarea clasică:** Reguli + Date → Rezultate. Programatorul scrie regulile (`if suma > 1000 then cere confirmare`).
- **Învățarea automată (Machine Learning):** Date + Rezultate cunoscute → **Reguli** (un **model**). Îi arătăm calculatorului zeci de mii de tranzacții etichetate drept „fraudă” sau „normal”, iar algoritmul descoperă singur tiparele care le deosebesc.
- **Modelul:** Rezultatul antrenării: o funcție matematică, cu milioane sau miliarde de **parametri** (numere), care primește date noi și produce o predicție.
- **Tipurile principale de învățare:**
  - **Supervizată (Supervised Learning):** Exemplele au **etichete** (răspunsul corect). Exemple: clasificarea e-mailurilor în „spam” / „nu e spam”, estimarea prețului unui apartament, recunoașterea cifrelor scrise de mână.
  - **Nesupervizată (Unsupervised Learning):** Exemplele **nu** au etichete; algoritmul caută singur structuri și grupuri. Exemplu: gruparea clienților unui magazin în categorii cu comportamente asemănătoare.
  - **Prin recompensă (Reinforcement Learning):** Un „agent” învață prin încercări, primind recompense sau penalizări. Așa au învățat sistemele AlphaGo (Go) și roboții să meargă.

### 5.3 Neuronul artificial

Neuronul artificial este, din punct de vedere matematic, surprinzător de simplu:

1. **Intrările (x₁, x₂, ..., xₙ):** Numere care descriu exemplul (ex: luminozitatea pixelilor unei imagini, suma și ora unei tranzacții).
2. **Ponderile (w₁, w₂, ..., wₙ):** Câte un număr pentru fiecare intrare, care arată **cât de importantă** este acea intrare. Acestea sunt „cunoștințele” neuronului, ajustate în timpul antrenării.
3. **Suma ponderată + biasul:** z = w₁·x₁ + w₂·x₂ + ... + wₙ·xₙ + b. Biasul (*b*) este un prag care deplasează rezultatul.
4. **Funcția de activare:** Transformă suma într-o ieșire. Cea mai folosită astăzi este **ReLU** (păstrează valorile pozitive și transformă valorile negative în 0); funcția **sigmoid** „turtește” orice număr într-o valoare între 0 și 1, interpretabilă ca o probabilitate.

![Fig. 8 — Neuronul artificial](/images/sessions/it-made-easy/s8/fig08_artificial_neuron.png)
<span class="image-caption">**Fig. 8** — Anatomia unui neuron artificial:</span>

- **Intrările (stânga):** Valorile x₁, x₂, x₃ care descriu exemplul.
- **Ponderile:** Fiecare intrare este înmulțită cu ponderea ei (w₁, w₂, w₃); ponderile mari înseamnă intrări importante.
- **Suma (Σ):** Produsele sunt adunate, iar la rezultat se adaugă biasul b.
- **Activarea:** Funcția de activare (ex: ReLU sau sigmoid) produce ieșirea neuronului, transmisă mai departe următorului strat.

### 5.4 Rețelele neuronale și „adâncimea”

Un singur neuron poate învăța doar lucruri foarte simple. Puterea vine din **combinarea a mii sau milioane de neuroni**, organizați în **straturi**:

- **Stratul de intrare:** Primește datele (ex: cei 784 de pixeli ai unei imagini de 28 × 28 cu o cifră scrisă de mână).
- **Straturile ascunse (Hidden Layers):** Fiecare strat transformă rezultatele stratului anterior. În recunoașterea imaginilor, primele straturi învață să detecteze margini și linii, straturile din mijloc combină liniile în forme (cercuri, colțuri), iar straturile finale recunosc obiecte întregi (o față, o roată, o pisică).
- **Stratul de ieșire:** Produce rezultatul (ex: 10 neuroni, câte unul pentru fiecare cifră de la 0 la 9, fiecare cu probabilitatea ca imaginea să reprezinte acea cifră).
- **Deep Learning (Învățarea profundă):** Rețelele cu **multe** straturi ascunse (zeci sau sute). De aici vine cuvântul „deep”.
- **De ce GPU-uri?** Calculul unui strat întreg înseamnă înmulțirea unei **matrici** de ponderi cu un **vector** de intrări, adică milioane de înmulțiri și adunări independente. Exact munca „jenant de paralelă” pentru care a fost construit GPU-ul din Sesiunea 6.

![Fig. 9 — O rețea neuronală cu straturi](/images/sessions/it-made-easy/s8/fig09_neural_network.png)
<span class="image-caption">**Fig. 9** — O rețea neuronală simplă care recunoaște cifre scrise de mână:</span>

- **Stratul de intrare:** Pixelii imaginii (aici simplificați la câteva noduri).
- **Straturile ascunse:** Fiecare neuron este conectat la toți neuronii stratului anterior; fiecare conexiune are propria pondere.
- **Stratul de ieșire:** Câte un neuron pentru fiecare cifră; neuronul „3” are cea mai mare activare, deci rețeaua „crede” că imaginea reprezintă cifra 3.
- **Parametrii:** Chiar și această rețea mică are mii de ponderi; modelele lingvistice moderne au sute de miliarde.

### 5.5 Antrenarea: cum își ajustează rețeaua ponderile

La început, ponderile sunt alese **aleatoriu**, iar rețeaua „ghicește” complet greșit. Antrenarea este un proces repetat de milioane de ori:

1. **Propagarea înainte (Forward Pass):** Un exemplu de antrenare trece prin rețea și se obține o predicție.
2. **Funcția de pierdere (Loss Function):** Se măsoară **cât de greșită** a fost predicția, comparând-o cu răspunsul corect (eticheta).
3. **Propagarea înapoi (Backpropagation):** Se calculează, pentru fiecare pondere în parte, în ce direcție ar trebui modificată pentru ca eroarea să scadă.
4. **Coborârea pe gradient (Gradient Descent):** Toate ponderile sunt ajustate cu un pas mic în direcția care reduce eroarea. Mărimea pasului se numește **rata de învățare (learning rate)**.
5. **Repetarea:** Procesul se reia pentru următorul lot de exemple (*batch*). O trecere completă prin toate datele de antrenare se numește **epocă (epoch)**.

![Fig. 10 — Coborârea pe gradient](/images/sessions/it-made-easy/s8/fig10_gradient_descent.png)
<span class="image-caption">**Fig. 10** — Cum „coboară” antrenarea spre eroarea minimă:</span>

- **Curba (stânga):** Eroarea modelului în funcție de valoarea unei ponderi; scopul este punctul cel mai de jos.
- **Pașii:** La fiecare iterație, ponderea este mutată puțin în direcția în care eroarea scade.
- **Evoluția erorii (dreapta):** Pe parcursul epocilor, eroarea pe datele de antrenare scade constant; eroarea pe datele de validare scade la început, apoi începe să crească: semnul **supraînvățării (overfitting)**.

### 5.6 Datele: combustibilul și punctul slab al AI

Un model este **atât de bun cât sunt datele** pe care a fost antrenat („*Garbage In, Garbage Out*”).

- **Împărțirea datelor:** Datele disponibile sunt împărțite în trei seturi separate:
  - **Setul de antrenare (Training Set, ~70–80%):** Folosit pentru ajustarea ponderilor.
  - **Setul de validare (Validation Set):** Folosit pentru a alege setările modelului și pentru a observa supraînvățarea.
  - **Setul de test (Test Set):** Folosit **o singură dată**, la final, pentru a estima cât de bine se va descurca modelul pe date pe care nu le-a văzut niciodată. Ai recunoscut principiul: niciun tester nu își verifică aplicația doar cu datele pe care programatorul le-a folosit în timpul dezvoltării.
- **Supraînvățarea (Overfitting):** Modelul „memorează” exemplele de antrenare, inclusiv zgomotul și întâmplările lor, în loc să învețe regula generală. Are rezultate excelente pe datele cunoscute și slabe pe datele noi, ca un elev care a învățat pe de rost răspunsurile de la teste din anii trecuți, fără să înțeleagă materia.
- **Biasul (Prejudecata) din date:** Dacă datele de antrenare nu sunt reprezentative, modelul preia și amplifică dezechilibrele. Un sistem de recunoaștere facială antrenat mai ales pe fotografiile unui singur grup de persoane va greși mai des pentru celelalte grupuri.

### 5.7 Modelele lingvistice mari (LLM)

Asistenții AI moderni (ChatGPT, Claude, Gemini, Copilot) sunt **modele lingvistice mari (Large Language Models)**:

- **Tokenii:** Textul este tăiat în bucăți numite **tokeni** (cuvinte sau fragmente de cuvinte), fiecare transformat într-un număr (amintește-ți de reprezentarea textului din Sesiunea 3).
- **Predicția următorului token:** În esență, un LLM este antrenat pe cantități uriașe de text cu o singură sarcină: să **prezică tokenul următor**. Repetând această predicție de sute de ori, modelul produce propoziții, paragrafe, cod și răspunsuri complete.
- **Arhitectura Transformer și „atenția”:** Mecanismul de **atenție** permite modelului să cântărească, pentru fiecare cuvânt, cât de relevant este fiecare alt cuvânt din context.
- **Halucinațiile:** Pentru că modelul generează textul cel mai **probabil**, nu neapărat pe cel **adevărat**, poate produce răspunsuri convingătoare, dar false: date inventate, citate inexistente, funcții de cod care nu există.
- **Temperatura:** Un parametru care controlează cât de „creativ” (aleatoriu) este răspunsul. La temperatură 0, modelul alege mereu tokenul cel mai probabil; la temperaturi mai mari, răspunsurile devin mai variate și mai imprevizibile.

![Foto 8 — Geoffrey Hinton](/images/sessions/it-made-easy/photos/s8_hinton.jpg)
<span class="image-caption">**Foto 8** — Geoffrey Hinton susținând prelegerea Nobel la Universitatea din Stockholm, în decembrie 2024. Cercetările lui asupra rețelelor neuronale și a algoritmului backpropagation, începute în anii '80, au stat la baza revoluției deep learning. Sursa: Jay Dixit, Wikimedia Commons, licență CC BY-SA 4.0.</span>

::: tip 💡 Analogia QualiAdept: „Ucenicul de la cofetărie”
Imaginează-ți că vrei să înveți un ucenic să recunoască prăjiturile reușite.

- **Programarea clasică** ar însemna să-i dai o **rețetă** cu reguli precise: „blatul trebuie să aibă 4 cm, crema 1 cm, culoarea maro-auriu...”. Funcționează doar pentru prăjiturile pe care le-ai descris.
- **Învățarea automată** înseamnă să-i arăți **o mie de prăjituri**, spunându-i de fiecare dată: „Asta e reușită” sau „Asta nu e reușită” (**datele etichetate**). La început ghicește la întâmplare (**ponderile aleatorii**). De fiecare dată când greșește, îl corectezi (**funcția de pierdere**), iar el își ajustează puțin felul în care se uită la prăjituri (**coborârea pe gradient**). După destul timp, recunoaște singur o prăjitură reușită, chiar și una pe care nu a mai văzut-o niciodată.
- **Supraînvățarea** apare dacă ucenicul ajunge să rețină pe de rost cele o mie de prăjituri, cu fiecare firimitură în parte: le recunoaște perfect pe ele, dar se încurcă la prima prăjitură nouă.
- **Biasul** apare dacă i-ai arătat doar prăjituri cu ciocolată: va crede că o prăjitură cu fructe este, automat, nereușită.
:::

::: warning 🕵️ Ochiul de Tester: Cum testezi un sistem care nu răspunde mereu la fel?
Testarea sistemelor bazate pe AI este una dintre cele mai noi și mai căutate specializări din QA:

- **Rezultatele nu mai sunt deterministe:** Un test clasic verifică `rezultat == "valoare_așteptată"`. Un model AI poate da răspunsuri diferite la aceeași întrebare. Testarea trece de la „răspunsul este corect?” la „**cât de des** este răspunsul corect?”, măsurat pe seturi mari de exemple de test (*evaluation datasets*).
- **Metricile de calitate:** Pentru un model de clasificare (ex: detectarea fraudelor), procentul de răspunsuri corecte (*acuratețea*) poate fi înșelător. Dacă doar 1% dintre tranzacții sunt frauduloase, un model care spune mereu „nu e fraudă” are o acuratețe de 99%, dar este complet inutil. De aceea se folosesc **matricea de confuzie**, **precizia** (din tranzacțiile marcate ca fraudă, câte erau chiar fraude?) și **recall-ul** (din toate fraudele reale, câte au fost prinse?).
- **Testarea biasului și a corectitudinii (Fairness):** Verifică dacă modelul se comportă la fel de bine pentru grupuri diferite de utilizatori (vârstă, gen, limbă, regiune).
- **Testarea robusteții:** Ce se întâmplă dacă input-ul este puțin modificat: o greșeală de tastare, o diacritică lipsă, o imagine ușor rotită sau întunecată? Pentru asistenții conversaționali, testează și încercările de a „păcăli” modelul să ignore regulile (*prompt injection*).
- **AI-ul ca instrument al testerului:** Asistenții AI pot genera rapid idei de cazuri de test, date de test sau schițe de teste automate. Dar, din cauza halucinațiilor, **tot ce produce AI-ul trebuie verificat** de un om: metode Playwright inexistente, aserțiuni greșite sau teste care trec mereu, indiferent de comportamentul aplicației. Responsabilitatea pentru calitate rămâne a testerului.
:::

![Fig. 11 — Matricea de confuzie](/images/sessions/it-made-easy/s8/fig11_confusion_matrix.png)
<span class="image-caption">**Fig. 11** — Matricea de confuzie a unui model care detectează tranzacții frauduloase (10.000 de tranzacții de test):</span>

- **Adevărat pozitive (TP):** Fraude reale, detectate corect de model.
- **Fals pozitive (FP):** Tranzacții normale, marcate greșit drept fraude (clienți nemulțumiți, carduri blocate degeaba).
- **Fals negative (FN):** Fraude reale, ratate de model (pierderi financiare).
- **Adevărat negative (TN):** Tranzacții normale, recunoscute corect.
- **Metricile:** Acuratețea, precizia și recall-ul se calculează din aceste patru valori; fiecare spune altceva despre calitatea modelului.

::: info 🧪 Exercițiu de reflexie
Deschide un asistent AI pe care îl folosești (ChatGPT, Copilot, Gemini) și cere-i de trei ori, în conversații separate, același lucru: „*Scrie 5 cazuri de test pentru un formular de autentificare.*” Sunt răspunsurile identice? Apoi cere-i: „*Ce metodă Playwright verifică dacă un element are o anumită culoare de fundal?*” și verifică răspunsul în documentația oficială Playwright. A fost corect? Ce concluzie tragi despre modul în care un tester ar trebui să folosească aceste instrumente?
:::

---


<InteractiveChallenge id="it-s8-2" />

## Capitolul 6: Imaginea de Ansamblu — Ce se întâmplă în milisecunda în care apeși Enter în browser ⏎

::: info 🧠 Perspectivă
Am ajuns la finalul călătoriei. Am pornit de la un tranzistor, un simplu întrerupător de siliciu, și am urcat, sesiune cu sesiune, prin memorie, porți logice, Sisteme de Operare, compilatoare, grafică, rețele și cloud. Acum este momentul să punem toate piesele împreună. Una dintre cele mai cunoscute întrebări de la interviurile tehnice din IT este: „**Ce se întâmplă, de fapt, când scrii o adresă în browser și apeși Enter?**” Răspunsul complet atinge **fiecare** sesiune a acestui curs. Să urmărim, pas cu pas, ce se întâmplă când scrii `lms.qualiadept.eu` și apeși Enter.
:::

### 6.1 Pasul 1: Tasta Enter (Sesiunile 4 și 6)

- Apeși tasta Enter. Comutatorul tastei închide circuitul la intersecția unui rând și a unei coloane din **matricea tastaturii**; microcontrolerul elimină ricoșeurile (**debouncing**) și trimite scan code-ul prin **USB HID** (Sesiunea 6).
- Controlerul USB generează o **întrerupere**; procesorul suspendă ce făcea, rulează **rutina de tratare (ISR)** a driverului, iar **kernel-ul** transmite evenimentul „tasta Enter apăsată” ferestrei active: browserul (Sesiunea 4).

### 6.2 Pasul 2: Browserul înțelege ce ai scris (Sesiunile 3 și 5)

- Browserul (un program compilat din C++, cu propriul motor JavaScript cu compilare **JIT**, Sesiunea 5) analizează textul introdus, codificat în **UTF-8** (Sesiunea 3): este o adresă sau un termen de căutat?
- Completează adresa la `https://lms.qualiadept.eu/` și verifică lista **HSTS**: dacă site-ul a cerut anterior să fie accesat doar prin HTTPS, browserul nici nu mai încearcă varianta HTTP.
- Verifică dacă pagina nu se află deja în **cache-ul** local, pe disc (Sesiunea 2).

### 6.3 Pasul 3: Aflarea adresei IP (Sesiunea 7)

- Browserul are nevoie de adresa IP a serverului. Verifică propriul cache DNS, apoi pe cel al Sistemului de Operare și fișierul `hosts`.
- Dacă nu găsește răspunsul, trimite o interogare **DNS** (de obicei prin **UDP**, portul 53) către **resolverul recursiv**, care întreabă, dacă este nevoie, serverele **rădăcină**, apoi pe cele pentru `.eu`, apoi serverul **autoritativ** al domeniului `qualiadept.eu`. Răspunsul: adresa IP a serverului.

### 6.4 Pasul 4: Drumul prin rețea (Sesiunea 7)

- Pachetul pleacă de pe placa de rețea Wi-Fi a laptopului (unde radio în banda de 5 GHz), ajunge la **router**, care îl trece prin **NAT** și îl trimite rețelei furnizorului de internet.
- Pachetul trece prin zeci de **routere**, fiecare decizând următorul pas pe baza **tabelei de rutare** și a informațiilor **BGP**, prin cabluri de **fibră optică** și, dacă serverul se află pe alt continent, prin **cabluri submarine**.

### 6.5 Pasul 5: Conexiunea securizată (Sesiunile 7 și 8)

- Browserul și serverul stabilesc o conexiune **TCP** prin „strângerea de mână” SYN → SYN-ACK → ACK (sau, cu HTTP/3, o conexiune **QUIC** peste UDP).
- Urmează „strângerea de mână” **TLS 1.3**: serverul își trimite **certificatul**; browserul verifică **lanțul de încredere** până la o autoritate rădăcină preinstalată, verifică **semnătura digitală** și data de expirare; cele două părți stabilesc o **cheie de sesiune** prin **Diffie–Hellman**, iar de acum totul este criptat cu **AES** (Capitolele 2 și 3).

### 6.6 Pasul 6: Cererea HTTP ajunge în cloud (Sesiunile 5 și 8)

- Browserul trimite cererea criptată: `GET / HTTP/2`, cu antetele `Host`, `Cookie`, `Accept-Language` și altele.
- În cloud, cererea ajunge întâi la un **balansator de încărcare (Load Balancer)**, care o trimite către unul dintre serverele disponibile. Serverul este, de fapt, un **container** (Docker, orchestrat de Kubernetes) care rulează pe o **mașină virtuală**, care rulează pe un **server fizic** dintr-un centru de date (Capitolul 1).
- Aplicația de pe server (scrisă, de exemplu, în Java, rulând pe **JVM**, cu codul „fierbinte” compilat de **JIT**, Sesiunea 5) procesează cererea: verifică sesiunea utilizatorului, aplică regulile de business.
- Aplicația interoghează **baza de date** (Capitolul 4), poate mai întâi un **cache Redis**, apoi **PostgreSQL**, folosind un **index** pentru a găsi rapid datele utilizatorului.
- Serverul construiește răspunsul `HTTP/2 200 OK`, cu pagina HTML, și îl trimite înapoi, criptat, pe același drum.

### 6.7 Pasul 7: Browserul construiește pagina (Sesiunile 1, 2 și 5)

- Browserul primește HTML-ul și îl transformă într-un arbore de obiecte numit **DOM** (*Document Object Model*). Pentru fiecare fișier CSS, JavaScript, imagine sau font referit în pagină, repetă o parte din pașii de mai sus (de multe ori, pe aceeași conexiune HTTP/2).
- Motorul JavaScript execută scripturile paginii, folosind **Stack-ul** și **Heap-ul** procesului browserului (Sesiunea 5), iar procesorul execută miliarde de instrucțiuni prin ciclul **Fetch–Decode–Execute** (Sesiunea 1), cu datele aduse din **RAM** și **Cache** (Sesiunea 2).
- Browserul calculează poziția și dimensiunile fiecărui element (*layout*) și ce trebuie desenat (*paint*).

### 6.8 Pasul 8: Pixelii apar pe ecran (Sesiunile 3 și 6)

- Browserul trimite comenzile de desenare către **GPU**, care rasterizează textul, imaginile și formele, pictând fiecare **pixel** (trei subpixeli, câte 8 biți, Sesiunea 3) în **back buffer**.
- La următorul semnal **V-Sync**, buffer-ele sunt schimbate, iar monitorul citește **framebuffer-ul** și transformă numerele în lumină (Sesiunea 6).
- Lumina ajunge în ochii tăi. Pagina s-a încărcat.

Toate acestea s-au întâmplat, de obicei, în **mai puțin de o secundă**, iar pentru o pagină deja vizitată, aflată parțial în cache, în câteva sute de milisecunde.

![Fig. 12 — Cronologia unei apăsări de Enter](/images/sessions/it-made-easy/s8/fig12_enter_timeline.png)
<span class="image-caption">**Fig. 12** — Ce se întâmplă, în ordine, după apăsarea tastei Enter (valori orientative pentru o pagină nouă, accesată din România):</span>

- **Tastatură → Sistem de Operare → Browser:** ~1–10 ms.
- **DNS:** ~5–50 ms (aproape 0, dacă răspunsul este în cache).
- **TCP + TLS handshake:** ~1–2 drumuri dus-întors (RTT), de exemplu 20–80 ms.
- **Cererea HTTP + procesarea pe server + baza de date:** ~20–200 ms.
- **Descărcarea resurselor și randarea paginii:** ~100–500 ms.
- **Afișarea pe ecran:** la următorul refresh al monitorului (~7–17 ms).

![Fig. 13 — Harta cursului](/images/sessions/it-made-easy/s8/fig13_course_map.png)
<span class="image-caption">**Fig. 13** — Cele 8 sesiuni ale cursului, ca straturi ale aceleiași povești:</span>

- **Modulul 1 — Hardware (Sesiunile 1 și 2):** Procesorul, memoria și magistralele: „corpul” calculatorului.
- **Modulul 2 — Logică digitală și software de bază (Sesiunile 3 și 4):** Biții, porțile logice și Sistemul de Operare.
- **Modulul 3 — De la cod la imagine (Sesiunile 5 și 6):** Programele, compilarea, grafica și perifericele.
- **Modulul 4 — Lumea interconectată (Sesiunile 7 și 8):** Rețelele, Internetul, cloud-ul, criptografia și inteligența artificială.
- **Săgeata verticală:** Fiecare strat se sprijină pe toate straturile de dedesubt; o apăsare de Enter le traversează pe toate.

::: tip 💡 Analogia QualiAdept: „Comanda la restaurantul de pe alt continent”
Imaginează-ți că apeși un buton pe masă și, în mai puțin de o secundă, primești o farfurie cu mâncare caldă de la un restaurant aflat la mii de kilometri.

- **Butonul de pe masă** este **tastatura**, iar **chelnerul** care observă imediat că ai apăsat este **Sistemul de Operare** (întreruperea).
- **Cartea de telefon** în care chelnerul caută numărul restaurantului este **DNS-ul**.
- **Rețeaua de șosele, autostrăzi și feriboturi** pe care pleacă biletul cu comanda este **Internetul**, cu routerele și cablurile lui submarine.
- **Parola secretă** prin care restaurantul te recunoaște și **plicul sigilat** în care vine comanda sunt **TLS-ul**, certificatul și criptarea.
- **Recepția restaurantului** care împarte comenzile bucătarilor este **Load Balancer-ul**; **bucătăriile modulare, identice**, care pot fi deschise sau închise după aglomerație, sunt **containerele din cloud**; **cămara** este **baza de date**.
- **Ospătarul** care aranjează farfuria pe masă, în ordinea corectă, este **browserul**, iar **lumina** care face mâncarea vizibilă este **GPU-ul** și **ecranul**.

Iar **testerul** este inspectorul care verifică, înainte de deschiderea restaurantului, fiecare verigă a acestui lanț.
:::

::: warning 🕵️ Ochiul de Tester: Cunoașterea întregului lanț face diferența
- **Diagnosticarea „de la Enter la pixel”:** Când o pagină se încarcă greu, un tester care înțelege tot lanțul nu raportează doar „site-ul e lent”. Deschide tab-ul *Network* din DevTools și se uită la defalcarea timpului fiecărei cereri (*Timing*): **DNS Lookup**, **Initial connection**, **SSL**, **Waiting for server response (TTFB)**, **Content Download**. Fiecare dintre aceste etape corespunde unei sesiuni din acest curs și unei echipe diferite care poate rezolva problema.
- **Metricile percepute de utilizator:** Google folosește metricile **Core Web Vitals** pentru a măsura experiența reală: **LCP** (*Largest Contentful Paint*: cât durează până apare elementul principal al paginii), **INP** (*Interaction to Next Paint*: cât de repede reacționează pagina la acțiunile utilizatorului) și **CLS** (*Cumulative Layout Shift*: cât de mult „sar” elementele pe pagină în timpul încărcării). Le poți măsura cu instrumentul **Lighthouse**, integrat în Chrome DevTools.
- **Întrebarea de interviu:** „Ce se întâmplă când apeși Enter în browser?” apare des în interviurile pentru QA, dezvoltare și DevOps. Nu există un răspuns „complet”; există doar răspunsuri mai mult sau mai puțin profunde. După acest curs, poți răspunde la orice nivel de detaliu ți se cere.
:::

::: info 🧪 Exercițiu de reflexie
Deschide Chrome DevTools (`F12`) → tab-ul *Network*, bifează opțiunea *Disable cache* și reîncarcă pagina **lms.qualiadept.eu**. Dă click pe prima cerere (documentul HTML) și deschide secțiunea *Timing*. Câte milisecunde a durat fiecare etapă: DNS, conexiunea, SSL, așteptarea răspunsului serverului și descărcarea? Pentru fiecare etapă, notează sesiunea din acest curs în care ai învățat ce se întâmplă acolo. Apoi rulează un raport **Lighthouse** (tab-ul *Lighthouse*) și uită-te la valorile LCP și CLS.
:::

---

## Capitolul Bonus: Când datele, cheile și inteligența mașinilor au dat greș 🧯

### 1. Bătaia de inimă care a scurs secretele Internetului (Heartbleed, 2014)

Pe **7 aprilie 2014** a fost făcută publică o vulnerabilitate gravă în **OpenSSL**, biblioteca open-source folosită de o mare parte din serverele lumii pentru a implementa TLS (Capitolul 3). Vulnerabilitatea a primit numele **Heartbleed** („inima care sângerează”) și identificatorul CVE-2014-0160.

- **Cauza:** O extensie a protocolului TLS, numită *Heartbeat*, permitea unui client să trimită serverului un mic mesaj, împreună cu **lungimea** lui, iar serverul trebuia să-l trimită înapoi, pentru a confirma că conexiunea este încă activă. Codul din OpenSSL **nu verifica** dacă lungimea declarată corespundea lungimii reale a mesajului. Un atacator putea trimite un mesaj de 1 octet, declarând că are 64 KB, iar serverul îi trimitea înapoi 64 KB din **memoria proprie**, care puteau conține chei private, parole sau cookie-uri de sesiune ale altor utilizatori.
- **Amploarea:** Eroarea exista în cod din decembrie 2011 și afecta, potrivit estimărilor de la acel moment, aproximativ **17%** dintre serverele web securizate ale Internetului (circa jumătate de milion). Atacul nu lăsa nicio urmă în log-uri.
- **Lecția:** O verificare a limitelor lipsă, exact tipul de bug din Sesiunea 3 (Boundary Value Analysis) și Sesiunea 5 (memoria citită dincolo de limite), într-o bibliotecă de care depindea o mare parte a Internetului (amintește-ți de left-pad, din Sesiunea 5). După Heartbleed, marile companii de tehnologie au început să finanțeze sistematic proiectele open-source critice, iar tehnicile de **fuzz testing** (trimiterea automată a milioane de input-uri aleatorii sau malformate) au devenit standard pentru bibliotecile de securitate.

### 2. Ziua în care cinci copii de siguranță nu au funcționat (GitLab, 2017)

Pe **31 ianuarie 2017**, platforma **GitLab.com**, folosită de sute de mii de dezvoltatori, se confrunta cu un atac de tip spam care încărca puternic baza de date. În timp ce încerca să repare replicarea dintre serverul principal de baze de date și serverul de rezervă, un inginer obosit a rulat, târziu în noapte, o comandă de ștergere a datelor... **pe serverul greșit**: pe cel de producție, nu pe cel de rezervă. Când a oprit comanda, după câteva secunde, aproximativ **300 GB** de date fuseseră deja șterse.

- **Surpriza:** Echipa avea, teoretic, **cinci** mecanisme diferite de copiere și recuperare a datelor. În practică, niciunul nu a funcționat cum trebuia: backup-urile automate eșuau în tăcere de luni de zile (din cauza unei incompatibilități de versiuni), notificările despre aceste eșecuri ajungeau într-un loc unde nu le citea nimeni, iar alte mecanisme nu fuseseră niciodată configurate complet.
- **Salvarea:** Datele au fost recuperate dintr-o copie făcută **întâmplător**, cu aproximativ **șase ore** înainte, de un inginer care avea nevoie de ea pentru mediul de staging. Datele create în acele șase ore (proiecte, comentarii, conturi noi) s-au pierdut definitiv.
- **Transparența:** GitLab a transmis în direct pe YouTube procesul de recuperare și a publicat ulterior o analiză detaliată, devenită un studiu de caz clasic.
- **Lecția:** **Un backup netestat nu este un backup.** Procedurile de recuperare (*disaster recovery*) trebuie testate periodic, exact ca orice altă funcționalitate: restaurarea completă a datelor, pe un mediu separat, măsurând cât durează și ce se pierde. Iar comenzile periculoase pe producție trebuie protejate prin confirmări, permisiuni separate și verificarea de către a doua persoană.

### 3. Mașina care l-a învins pe campionul mondial fără să „învețe” (Deep Blue, 1997)

În mai 1997, la New York, supercalculatorul **IBM Deep Blue** l-a învins pe campionul mondial de șah **Garry Kasparov**, cu scorul de 3½ – 2½, într-un meci de șase partide. Era prima dată când un campion mondial en-titre pierdea un meci în condiții de turneu în fața unui calculator. Cu un an înainte, Kasparov câștigase primul meci dintre ei.

- **Cum „gândea” Deep Blue:** Nu folosea rețele neuronale și **nu învăța** din partide, așa cum o fac sistemele moderne (Capitolul 5). Folosea **forța brută**: 480 de cipuri specializate în șah analizau aproximativ **200 de milioane de poziții pe secundă**, iar fiecare poziție era evaluată cu o funcție scrisă **de mână** de programatori și de mari maeștri de șah. Era, practic, programarea clasică dusă la extrem.
- **Controversa:** În partida a doua, Deep Blue a făcut o mutare atât de „umană” încât Kasparov a bănuit că echipa IBM intervenise în timpul jocului. Ani mai târziu, unul dintre creatorii lui Deep Blue a sugerat că o mutare surprinzătoare din prima partidă ar fi fost cauzată, de fapt, de un **bug**: programul nu a găsit o mutare bună în timpul alocat și a ales una la întâmplare, iar Kasparov a interpretat-o drept semnul unei inteligențe superioare.
- **Ce a urmat:** În 2016, sistemul **AlphaGo** al companiei DeepMind (Google) l-a învins pe campionul sud-coreean Lee Sedol la **Go**, un joc cu mult mai multe poziții posibile decât șahul, unde forța brută nu mai funcționa. AlphaGo a folosit **rețele neuronale** și învățarea prin recompensă, jucând milioane de partide împotriva lui însuși.
- **Lecția:** Un comportament care pare „inteligent” poate avea o explicație banală, inclusiv un bug. Testerul trebuie să judece sistemele după **dovezi măsurabile**, nu după impresii.

![Foto 9 — IBM Deep Blue](/images/sessions/it-made-easy/photos/s8_deep_blue.jpg)
<span class="image-caption">**Foto 9** — Unul dintre cele două dulapuri ale supercalculatorului IBM Deep Blue, expus la Computer History Museum (California). Sursa: Anton Chiang, Wikimedia Commons, licență CC BY 2.0.</span>

::: tip 💡 Analogia QualiAdept: „Seiful, copia cheii și jucătorul de șah”
Cele trei povești ale acestei sesiuni au un punct comun: **încrederea oarbă**. Încrederea că o bibliotecă folosită de toată lumea a fost verificată de cineva (Heartbleed). Încrederea că, dacă avem cinci copii ale cheii seifului, cel puțin una funcționează, fără să fi încercat vreodată să deschidem seiful cu ele (GitLab). Încrederea că o mutare neașteptată trebuie să fie genială, când de fapt era o simplă eroare (Deep Blue). Un tester bun își păstrează mereu întrebarea esențială: „**De unde știm că funcționează?**”
:::

::: warning 🕵️ Ochiul de Tester: Ce învățăm din aceste incidente
- **Testează limitele, mereu:** Orice valoare declarată de un client (lungimi, cantități, indici, dimensiuni de fișiere) trebuie verificată pe server. Fuzz testing-ul automatizează această căutare.
- **Testează recuperarea, nu doar funcționarea:** Planul de testare al unui sistem critic trebuie să includă restaurarea din backup, trecerea pe serverul de rezervă (*failover*) și reconstruirea mediului de la zero.
- **Monitorizează monitorizarea:** Alertele care nu sunt citite de nimeni sunt echivalente cu lipsa alertelor.
- **Judecă pe baza datelor:** Fie că evaluezi un model AI, fie un sistem clasic, concluziile despre calitate trebuie să se bazeze pe metrici, pe seturi de test reprezentative și pe rezultate reproductibile.
:::

::: info 🧪 Exercițiu de reflexie
Gândește-te la datele tale personale cele mai importante (fotografii, documente, proiecte). Unde se află copiile lor de siguranță? Când ai încercat ultima dată să **restaurezi** efectiv un fișier dintr-un backup? Dacă laptopul tău ar dispărea mâine, cât din munca ta s-ar pierde? Scrie un mic „plan de test” pentru propriul tău backup, cu trei pași concreți pe care i-ai putea face chiar săptămâna aceasta.

> 🎓 **Final de curs.** Ai parcurs drumul complet: de la atomul de siliciu și curentul electric, prin biți, memorie, Sisteme de Operare, programe, grafică și rețele, până la cloud, criptografie și inteligența artificială. Data viitoare când apeși Enter, vei ști exact câte sute de mecanisme, construite de-a lungul a peste 80 de ani de inginerie, lucrează împreună în acea milisecundă. Și, ca tester, vei ști unde să cauți atunci când una dintre ele se rupe.
:::


<InteractiveChallenge id="it-s8-3" />
