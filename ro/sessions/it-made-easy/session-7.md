# Sesiunea 7: Rețele, Internet și Protocoale

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/it-made-easy/session-7.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
</div>

---

## Capitolul 1: Ce este o Rețea? Modelul OSI și Stiva TCP/IP explicate simplu 🌐

::: info 🧠 Perspectivă
În primele șase sesiuni am construit, strat cu strat, un calculator complet: tranzistori și procesor, memorie, biți și porți logice, Sistem de Operare, programe și, în final, imaginea și sunetul cu care interacționăm. Dar un calculator izolat este, astăzi, aproape inutil. Aproape tot ce facem (un e-mail, un apel video, o căutare, un test automat care rulează pe un server din cloud) presupune ca două sau mai multe calculatoare să schimbe date între ele, uneori de pe continente diferite, în câteva milisecunde. Cum reușesc miliarde de dispozitive, construite de mii de producători diferiți, să „vorbească” între ele fără să se încurce? Răspunsul este o combinație de cabluri, unde radio și, mai ales, **reguli foarte precise**, numite **protocoale**.
:::

### 1.1 Ce este o rețea de calculatoare?

O **rețea** este un ansamblu de dispozitive (calculatoare, telefoane, servere, imprimante, senzori) conectate între ele pentru a schimba date și a partaja resurse.

- **Nodurile:** Dispozitivele din rețea. Cele care trimit sau primesc date se numesc **host-uri** (gazde), iar cele care doar le transmit mai departe (switch-uri, routere) se numesc **echipamente de rețea**.
- **Legăturile:** Mediile prin care circulă datele: cablu de cupru, fibră optică sau unde radio (Wi-Fi, 4G/5G).
- **Tipuri de rețele, după dimensiune:**
  - **LAN (Local Area Network):** Rețeaua dintr-o casă, un birou sau o clădire.
  - **WAN (Wide Area Network):** Rețele care acoperă orașe, țări sau continente.
  - **Internetul:** Nu este o singură rețea, ci o **rețea de rețele**: zeci de mii de rețele independente (ale furnizorilor de internet, ale companiilor, ale universităților) care au convenit să folosească aceleași protocoale pentru a schimba date între ele.

### 1.2 Scurtă istorie: de la ARPANET la Internet

- **1969 — ARPANET:** Agenția americană de cercetare ARPA finanțează o rețea experimentală care leagă calculatoarele a patru universități. Echipamentele care conectau calculatoarele la rețea se numeau **IMP (Interface Message Processor)**, strămoșii routerelor de astăzi. Pe 29 octombrie 1969 este trimis primul mesaj (vom vedea în Capitolul Bonus ce s-a întâmplat).
- **1974 — TCP/IP:** **Vint Cerf** și **Robert Kahn** publică descrierea unui protocol capabil să interconecteze rețele diferite: **TCP/IP**. Pe **1 ianuarie 1983**, întreaga rețea ARPANET trece la TCP/IP, dată considerată de mulți „ziua de naștere a Internetului”.
- **1989–1991 — World Wide Web:** La CERN, în Elveția, **Tim Berners-Lee** inventează Web-ul: paginile HTML, adresele URL și protocolul HTTP (Capitolul 5). Internetul exista deja de ani buni, dar Web-ul l-a făcut accesibil oricui.

![Foto 1 — Interface Message Processor](/images/sessions/it-made-easy/photos/s7_imp.jpg)
<span class="image-caption">**Foto 1** — Panoul frontal al primului Interface Message Processor (IMP), construit de compania BBN și instalat în 1969 la Universitatea UCLA. De la acest dispozitiv a plecat primul mesaj din istoria ARPANET. Sursa: FastLizard4, Wikimedia Commons, licență CC BY-SA 3.0.</span>

### 1.3 Protocolul — Limba comună a mașinilor

Un **protocol** este un set de reguli care stabilește **cum** trebuie să arate mesajele și **ce** trebuie să facă fiecare parte în fiecare moment al comunicării.

- **Exemplu din viața de zi cu zi:** Când suni pe cineva, protocolul este: suni → celălalt răspunde „Alo?” → te prezinți → vorbiți pe rând → vă luați la revedere → închideți. Dacă cineva începe să vorbească înainte ca celălalt să răspundă, comunicarea eșuează.
- **În rețele:** Un protocol stabilește formatul exact al fiecărui mesaj (ce câmpuri are, câți biți are fiecare câmp, în ce ordine), cum se începe și cum se încheie o conversație și ce se întâmplă când un mesaj se pierde.
- **Standardele deschise:** Majoritatea protocoalelor Internetului sunt publice și sunt descrise în documente numite **RFC (Request for Comments)**, publicate de organizația IETF. Oricine poate construi un dispozitiv care „vorbește” TCP/IP, cu condiția să respecte RFC-urile.

### 1.4 Modelul OSI — Cele 7 straturi ale comunicării

Comunicarea în rețea este o problemă uriașă. Pentru a o face gestionabilă, inginerii au împărțit-o în **straturi (layers)**, fiecare cu o responsabilitate clară. Cel mai cunoscut model teoretic este **Modelul OSI (Open Systems Interconnection)**, publicat de organizația ISO în 1984:

- **Stratul 7 — Aplicație:** Protocoalele folosite direct de aplicații: HTTP (Web), SMTP (e-mail), DNS (nume de domenii).
- **Stratul 6 — Prezentare:** Formatul datelor: codificarea caracterelor (UTF-8, Sesiunea 3), compresia, criptarea.
- **Stratul 5 — Sesiune:** Deschiderea, menținerea și închiderea unei „conversații” între două aplicații.
- **Stratul 4 — Transport:** Livrarea datelor între **două programe** de pe calculatoare diferite: TCP și UDP (Capitolul 5). Aici apar **porturile**.
- **Stratul 3 — Rețea:** Găsirea drumului între rețele diferite: **adresele IP** și **routerele** (Capitolele 2 și 4).
- **Stratul 2 — Legătură de date:** Livrarea datelor între două dispozitive din **aceeași rețea locală**: **adresele MAC**, Ethernet, Wi-Fi și **switch-urile**.
- **Stratul 1 — Fizic:** Biții propriu-ziși, transformați în semnale electrice, impulsuri de lumină sau unde radio (Capitolul 7).

> 💡 **Truc de memorare:** Pentru ordinea straturilor de jos în sus (Physical, Data Link, Network, Transport, Session, Presentation, Application), studenții din întreaga lume folosesc fraza: „**P**lease **D**o **N**ot **T**hrow **S**ausage **P**izza **A**way”.

### 1.5 Stiva TCP/IP — Modelul care rulează de fapt Internetul

Modelul OSI este excelent pentru a învăța și pentru a diagnostica problemele, dar Internetul real folosește un model mai simplu, cu doar **4 straturi**: **Stiva TCP/IP**.

- **Aplicație** (corespunde straturilor 5, 6 și 7 din OSI): HTTP, HTTPS, DNS, SMTP, SSH, FTP.
- **Transport** (stratul 4): TCP și UDP.
- **Internet** (stratul 3): IP (IPv4 și IPv6), ICMP (folosit de comanda `ping`).
- **Acces la rețea** (straturile 1 și 2): Ethernet, Wi-Fi, fibră optică.

![Fig. 1 — Modelul OSI vs. Stiva TCP/IP](/images/sessions/it-made-easy/s7/fig01_osi_tcpip.png)
<span class="image-caption">**Fig. 1** — Modelul OSI (7 straturi) și Stiva TCP/IP (4 straturi), față în față:</span>

- **Coloana din stânga:** Cele 7 straturi ale modelului teoretic OSI, de la Fizic (jos) la Aplicație (sus).
- **Coloana din mijloc:** Cele 4 straturi ale stivei TCP/IP și corespondența lor cu straturile OSI.
- **Coloana din dreapta:** Exemple concrete de protocoale și echipamente pentru fiecare strat.
- **Regula:** Fiecare strat folosește serviciile stratului de dedesubt și oferă servicii stratului de deasupra, fără să-l intereseze detaliile celorlalte.

### 1.6 Încapsularea — Plicul în plic

Ce se întâmplă cu un mesaj atunci când trece prin aceste straturi? Fiecare strat adaugă propriul **antet (header)** cu informațiile de care are nevoie, ca un plic pus într-un alt plic. Procesul se numește **încapsulare**.

1. **Aplicația** produce datele (ex: o cerere HTTP pentru o pagină web).
2. **Transportul** adaugă un antet TCP, cu porturile sursă și destinație și un număr de ordine. Rezultatul se numește **segment**.
3. **Internetul** adaugă un antet IP, cu adresele IP sursă și destinație. Rezultatul se numește **pachet**.
4. **Accesul la rețea** adaugă un antet Ethernet sau Wi-Fi, cu adresele MAC, și o „coadă” de verificare a erorilor. Rezultatul se numește **cadru (frame)**.
5. **Stratul fizic** transformă cadrul în biți și îi trimite prin cablu sau prin aer.

La destinație, procesul se desfășoară invers (**decapsulare**): fiecare strat citește și îndepărtează antetul „lui”, apoi predă restul stratului de deasupra.

![Fig. 2 — Încapsularea datelor](/images/sessions/it-made-easy/s7/fig02_encapsulation.png)
<span class="image-caption">**Fig. 2** — Cum crește un mesaj pe măsură ce coboară prin stivă:</span>

- **Date (Aplicație):** Conținutul propriu-zis, de exemplu cererea `GET /index.html`.
- **Segment (Transport):** Se adaugă antetul TCP: portul sursă, portul destinație (443), numărul de secvență.
- **Pachet (Internet):** Se adaugă antetul IP: adresa IP a expeditorului și a destinatarului.
- **Cadru (Acces la rețea):** Se adaugă antetul Ethernet (adresele MAC) și, la final, suma de control (FCS).
- **Biți (Fizic):** Cadrul complet este transmis ca un șir de impulsuri electrice, luminoase sau radio.

![Foto 2 — Vint Cerf](/images/sessions/it-made-easy/photos/s7_cerf.jpg)
<span class="image-caption">**Foto 2** — Vint Cerf, co-creator, împreună cu Robert Kahn, al protocoalelor TCP/IP, supranumit adesea unul dintre „părinții Internetului” (2010). Sursa: Veni Markovski, Wikimedia Commons, licență CC BY 3.0.</span>

::: tip 💡 Analogia QualiAdept: „Poșta internațională”
Imaginează-ți că trimiți o scrisoare de la București unui prieten din Tokyo.

- **Tu scrii scrisoarea** (stratul Aplicație). Nu te interesează cum ajunge, ci doar ce conține.
- **O pui într-un plic** pe care scrii numele prietenului și numărul apartamentului (portul, stratul Transport).
- **Pe plic scrii adresa completă**: țara, orașul, strada (adresa IP, stratul Internet).
- **Poștașul din cartier** duce plicul doar până la oficiul poștal local, folosind traseul lui obișnuit (adresa MAC, stratul Legătură de date). La fiecare oficiu poștal, plicul primește o nouă etichetă de transport locală, dar adresa finală rămâne aceeași.
- **Avioane, trenuri și camioane** (stratul Fizic) duc efectiv plicul.

Niciunul dintre poștași nu deschide scrisoarea și niciunul nu are nevoie să știe ce scrie în ea. Fiecare se ocupă doar de stratul lui.
:::

::: warning 🕵️ Ochiul de Tester: Diagnosticarea „de jos în sus”
Modelul pe straturi este cel mai bun instrument de diagnostic pentru un tester. Când „nu merge aplicația”, întrebarea corectă este: **în ce strat s-a rupt comunicarea?**

- **Stratul 1 (Fizic):** Este cablul conectat? Este Wi-Fi-ul pornit? Ledul plăcii de rețea clipește?
- **Stratul 3 (Rețea):** Răspunde serverul la `ping`? Am primit o adresă IP validă (`ipconfig` pe Windows, `ip addr` pe Linux)?
- **Stratul 4 (Transport):** Este deschis portul aplicației? (ex: `Test-NetConnection server.ro -Port 443` în PowerShell sau `telnet server.ro 443`)
- **Stratul 7 (Aplicație):** Serverul răspunde, dar cu ce cod HTTP? (`curl -v https://server.ro`)
- **Regula de aur:** Un raport de bug de tipul „Nu merge site-ul” este aproape inutil. Un raport de tipul „`ping` răspunde, portul 443 este deschis, dar serverul întoarce `HTTP 502 Bad Gateway` pentru endpoint-ul `/api/orders`” îi spune echipei exact unde să caute.
- **Instrumentul de bază:** Tab-ul *Network* din Chrome DevTools (`F12`) îți arată fiecare cerere făcută de pagină, statusul ei, timpul de răspuns și antetele. Este primul loc în care se uită un tester web.
:::

::: info 🧪 Exercițiu de reflexie
Deschide un terminal (Command Prompt sau PowerShell pe Windows) și rulează comanda `ping google.com`. Ce informații primești? Ce înseamnă valoarea `time=...ms`? Apoi rulează `tracert google.com` (pe Windows) sau `traceroute google.com` (pe Linux/macOS). Câte „hopuri” (routere) sunt între tine și serverul Google?
:::

---

## Capitolul 2: Adrese IP (IPv4 vs. IPv6) și Adresa MAC — Identitatea în rețea 🏷️

::: info 🧠 Perspectivă
Pentru ca un mesaj să ajungă la destinație, expeditorul trebuie să știe **unde** să-l trimită. În lumea reală avem adrese poștale și numere de telefon; în rețea avem două tipuri de „identitate”, fiecare cu rolul ei: **adresa MAC**, care identifică placa de rețea în interiorul rețelei locale, și **adresa IP**, care identifică dispozitivul la nivelul întregului Internet. Să vedem cum sunt construite aceste adrese, de ce lumea a rămas fără adrese IPv4 și cum reușește routerul de acasă să ascundă zeci de dispozitive în spatele unei singure adrese publice.
:::

### 2.1 Adresa MAC — „CNP-ul” plăcii de rețea

Orice placă de rețea (Ethernet sau Wi-Fi) are o adresă unică, atribuită în fabrică: **adresa MAC (Media Access Control)**.

- **Formatul:** 48 de biți, scriși ca 6 perechi de cifre hexazecimale (amintește-ți de Sesiunea 3): `00:1A:2B:3C:4D:5E`.
- **Structura:** Primii 3 octeți (**OUI** — *Organizationally Unique Identifier*) identifică producătorul (ex: Intel, Apple, Samsung). Ultimii 3 octeți sunt numărul de serie al plăcii, ales de producător.
- **Unde funcționează:** Adresa MAC este folosită **doar în interiorul rețelei locale** (stratul 2). Când pachetul trece de router și pleacă spre Internet, adresa MAC a calculatorului tău nu mai este vizibilă.
- **ARP (Address Resolution Protocol):** Cum află calculatorul adresa MAC a unui alt dispozitiv din rețeaua locală, dacă îi cunoaște doar adresa IP? Trimite un mesaj către toată rețeaua (*broadcast*): „Cine are adresa IP 192.168.1.1? Spuneți-mi adresa voastră MAC!”. Doar dispozitivul cu acea adresă IP răspunde.
- **Adresele MAC aleatoare:** Pentru a proteja intimitatea utilizatorilor, telefoanele moderne (iOS, Android) și Windows 10/11 folosesc, implicit, o adresă MAC **aleatoare**, diferită pentru fiecare rețea Wi-Fi. Astfel, magazinele sau aeroporturile nu te pot urmări de la o rețea la alta.

![Foto 3 — Cablu de rețea cu conector RJ45](/images/sessions/it-made-easy/photos/s7_rj45.jpg)
<span class="image-caption">**Foto 3** — Un cablu de rețea (patch cable) cu conector RJ45, folosit pentru conexiunile Ethernet prin cablu. La celălalt capăt, placa de rețea a calculatorului are propria adresă MAC, unică. Sursa: heimnetzwerke.net, Wikimedia Commons, licență CC BY 4.0.</span>

### 2.2 Adresa IPv4 — 32 de biți pentru întreaga planetă

**IPv4** (Internet Protocol version 4), standardizat în 1981, folosește adrese de **32 de biți**.

- **Formatul:** Cei 32 de biți sunt împărțiți în 4 octeți, fiecare scris în zecimal (0–255) și separați prin puncte: `192.168.1.10`. Acest mod de scriere se numește **notație zecimală cu punct** (*dotted decimal*).
- **De ce maximum 255?** Pentru că fiecare grup are 8 biți, iar valoarea maximă pe 8 biți este 255. Ai recunoscut „numărul magic” din Sesiunea 3.
- **Numărul total de adrese:** 2<sup>32</sup> = **4.294.967.296**, adică puțin peste 4 miliarde de adrese, pentru o planetă cu peste 8 miliarde de oameni și zeci de miliarde de dispozitive conectate.

### 2.3 Rețea și host: masca de subrețea

O adresă IP are două părți: **partea de rețea** (care rețea) și **partea de host** (care dispozitiv din acea rețea). Granița dintre ele este stabilită de **masca de subrețea (subnet mask)**.

- **Exemplu:** Adresa `192.168.1.10` cu masca `255.255.255.0`:
  - Primii 24 de biți (`192.168.1`) identifică **rețeaua**.
  - Ultimii 8 biți (`.10`) identifică **dispozitivul** din rețea.
- **Notația CIDR:** O scriere mai scurtă pentru același lucru: `192.168.1.10/24`, unde `/24` înseamnă „primii 24 de biți sunt partea de rețea”.
- **Câte dispozitive încap?** Cu 8 biți pentru host avem 256 de combinații, dar două sunt rezervate: `.0` (adresa rețelei) și `.255` (adresa de *broadcast*, prin care un mesaj este trimis tuturor). Rămân **254 de adrese** utilizabile.
- **Default Gateway (Poarta implicită):** Adresa routerului din rețeaua locală (de obicei `192.168.1.1` sau `192.168.0.1`). Orice pachet destinat unei adrese din afara rețelei locale este trimis acestuia.

![Fig. 3 — Structura unei adrese IPv4](/images/sessions/it-made-easy/s7/fig03_ipv4_structure.png)
<span class="image-caption">**Fig. 3** — Adresa 192.168.1.10/24, privită în binar:</span>

- **Cei 4 octeți:** Fiecare număr zecimal corespunde unui grup de 8 biți.
- **Masca /24:** Primii 24 de biți (albastru) formează partea de rețea, ultimii 8 biți (portocaliu) formează partea de host.
- **Rezultatul:** Toate dispozitivele cu adrese între 192.168.1.1 și 192.168.1.254 fac parte din aceeași rețea locală și pot comunica direct, fără router.

### 2.4 Adrese publice, private și NAT

Cum a supraviețuit IPv4 până astăzi, cu doar 4 miliarde de adrese? Datorită a două idei:

- **Adresele private (RFC 1918):** Trei intervale de adrese sunt rezervate pentru rețelele locale și **nu sunt folosite niciodată pe Internet**: `10.0.0.0/8`, `172.16.0.0/12` și `192.168.0.0/16`. Milioane de rețele de acasă din întreaga lume folosesc exact aceleași adrese `192.168.1.x`, fără niciun conflict, pentru că acestea nu „ies” niciodată din casă.
- **NAT (Network Address Translation):** Routerul de acasă primește de la furnizorul de internet **o singură adresă publică**. Când telefonul tău (`192.168.1.23`) accesează un site, routerul înlocuiește adresa privată cu adresa lui publică și notează într-un tabel ce port a folosit pentru această conexiune. Când răspunsul se întoarce, routerul consultă tabelul și îl trimite telefonului corect.
- **Adrese speciale de reținut:**
  - `127.0.0.1` (*localhost*): Calculatorul tău, vorbind cu el însuși. Orice dezvoltator rulează aplicații pe `http://localhost:3000` sau `http://127.0.0.1:8080`.
  - `169.254.x.x` (APIPA): Adresa pe care și-o atribuie singur un calculator **care nu a primit adresă** de la router. Dacă o vezi, rețeaua nu funcționează.
- **DHCP (Dynamic Host Configuration Protocol):** Protocolul prin care routerul atribuie automat fiecărui dispozitiv nou conectat o adresă IP, masca, gateway-ul și serverele DNS. Fără DHCP, ar trebui să configurezi manual fiecare telefon sau laptop.

![Fig. 4 — NAT în rețeaua de acasă](/images/sessions/it-made-easy/s7/fig04_nat.png)
<span class="image-caption">**Fig. 4** — Cum ascunde routerul mai multe dispozitive în spatele unei singure adrese publice:</span>

- **Rețeaua locală (stânga):** Laptopul, telefonul și televizorul au adrese private (192.168.1.x), atribuite prin DHCP.
- **Routerul (centru):** Are două fețe: una spre casă (192.168.1.1) și una spre Internet (adresa publică, ex: 86.120.45.17).
- **Tabelul NAT:** Fiecare conexiune deschisă din casă este asociată cu un port unic pe adresa publică.
- **Internetul (dreapta):** Serverele văd toate cererile venind de la aceeași adresă publică.

### 2.5 IPv6 — O adresă pentru fiecare fir de nisip

Încă din anii '90 era clar că adresele IPv4 se vor termina (rezervele centrale ale organizației IANA s-au epuizat oficial în **februarie 2011**). Soluția pe termen lung este **IPv6**.

- **128 de biți:** De patru ori mai mulți biți decât IPv4, adică 2<sup>128</sup> ≈ **340 de sextilioane de sextilioane** (3,4 × 10<sup>38</sup>) de adrese. Destul pentru a atribui miliarde de adrese fiecărui om, fiecărui obiect și, la propriu, fiecărui fir de nisip de pe Pământ.
- **Formatul:** 8 grupuri de câte 4 cifre hexazecimale, separate prin două puncte: `2001:0db8:85a3:0000:0000:8a2e:0370:7334`.
- **Prescurtările:** Zerourile de la începutul fiecărui grup pot fi omise, iar o singură secvență de grupuri formate doar din zerouri poate fi înlocuită cu `::`. Adresa de mai sus devine `2001:db8:85a3::8a2e:370:7334`. Adresa localhost în IPv6 este simplu `::1`.
- **Avantaje:** Nu mai este nevoie de NAT (fiecare dispozitiv poate avea o adresă publică proprie), configurare automată simplificată și antete mai simple pentru routere.
- **Coexistența:** Tranziția durează de peste 25 de ani. Astăzi, majoritatea rețelelor sunt **dual-stack**: dispozitivele au simultan o adresă IPv4 și una IPv6.

::: tip 💡 Analogia QualiAdept: „CNP-ul, adresa de domiciliu și recepția blocului”
- **Adresa MAC** este ca **CNP-ul** tău: este unic, ți-a fost atribuit la „naștere” și nu se schimbă când te muți. Dar nimeni nu îți trimite o scrisoare doar pe baza CNP-ului: el te identifică, dar nu spune unde locuiești.
- **Adresa IP** este ca **adresa de domiciliu**: se schimbă când te muți (când îți conectezi laptopul la altă rețea Wi-Fi) și spune exact unde trebuie livrat mesajul.
- **Masca de subrețea** este ca **împărțirea adresei** în „stradă” (rețeaua) și „număr” (host-ul).
- **NAT-ul** este ca **recepția unui bloc mare de birouri**: toate scrisorile pleacă și sosesc cu adresa clădirii, iar recepționera știe exact cărui birou îi este destinată fiecare scrisoare.
:::

::: warning 🕵️ Ochiul de Tester: Adresele IP în testare
- **`localhost` nu este „pentru toți”:** O aplicație care rulează pe laptopul tău la `http://localhost:3000` nu poate fi accesată de un coleg sau de un telefon din aceeași rețea Wi-Fi. Pentru testarea pe telefon trebuie folosită adresa IP locală a laptopului (ex: `http://192.168.1.15:3000`), iar serverul trebuie configurat să asculte pe toate interfețele (`0.0.0.0`).
- **Validarea câmpurilor de tip adresă IP:** Dacă aplicația are un câmp în care utilizatorul introduce o adresă IP (de exemplu, o listă de adrese permise), testează valorile limită (`0.0.0.0`, `255.255.255.255`), valorile invalide (`256.1.1.1`, `192.168.1`, `192.168.1.1.1`), adrese IPv6 complete și prescurtate (`::1`, `2001:db8::1`) și spații înainte sau după adresă.
- **Testarea din altă țară:** Multe aplicații afișează alte prețuri, alte limbi sau alte reguli legale în funcție de adresa IP a utilizatorului (*geolocație*). Pentru a testa aceste scenarii se folosesc VPN-uri sau servicii de testare din cloud cu locații în mai multe țări.
- **IPv6:** Testează și pe o rețea doar IPv6 (Apple, de exemplu, cere ca aplicațiile din App Store să funcționeze pe rețele IPv6). O aplicație care are o adresă IPv4 scrisă direct în cod (*hardcodată*) va eșua.
:::

::: info 🧪 Exercițiu de reflexie
Rulează comanda `ipconfig /all` (pe Windows) sau `ip addr` (pe Linux). Identifică: adresa ta IPv4 locală, masca de subrețea, adresa gateway-ului, adresa MAC a plăcii de rețea și, dacă există, adresa IPv6. Apoi caută pe Google „what is my ip”. De ce adresa afișată de Google este diferită de cea din `ipconfig`?
:::

---


<InteractiveChallenge id="it-s7-1" />

## Capitolul 3: DNS (Domain Name System) — Agenda telefonică a Internetului 📖

::: info 🧠 Perspectivă
Am văzut că, pentru a comunica, calculatoarele au nevoie de adrese IP. Dar oamenii nu rețin numere precum `142.250.180.206` sau `2a00:1450:4017:80b::200e`. Rețin nume: `google.com`, `wikipedia.org`, `qualiadept.eu`. Cine traduce aceste nume în adrese IP, de miliarde de ori pe zi, în câteva milisecunde? Un sistem distribuit în întreaga lume, fără de care Internetul așa cum îl știm ar înceta să funcționeze: **DNS (Domain Name System)**.
:::

### 3.1 De la fișierul HOSTS la DNS

- **Anii '70 — Un singur fișier:** La începuturile ARPANET, corespondența dintre nume și adrese era păstrată într-un singur fișier text, numit `HOSTS.TXT`, întreținut manual la Stanford Research Institute. Fiecare calculator din rețea descărca periodic acest fișier.
- **1983 — DNS:** Odată cu creșterea rețelei, fișierul devenise imposibil de întreținut. Informaticianul **Paul Mockapetris** a propus un sistem **distribuit și ierarhic**, în care responsabilitatea pentru fiecare „zonă” de nume este delegată organizației care o deține.
- **Fișierul HOSTS există și astăzi:** Pe Windows se află în `C:\Windows\System32\drivers\etc\hosts`, iar pe Linux/macOS în `/etc/hosts`. Este verificat **înaintea** serverelor DNS, ceea ce îl face foarte util pentru testare (vom vedea imediat).

### 3.2 Anatomia unui nume de domeniu

Un nume de domeniu se citește **de la dreapta la stânga**, de la general la particular. Să luăm adresa `lms.qualiadept.eu`:

- **Rădăcina (`.`):** Există un punct invizibil la finalul oricărui nume complet: `lms.qualiadept.eu.`. Este vârful ierarhiei DNS.
- **TLD (Top-Level Domain — Domeniul de nivel superior):** `.eu`. Poate fi generic (`.com`, `.org`, `.net`) sau național (`.ro`, `.de`, `.eu`).
- **Domeniul de nivel doi:** `qualiadept`. Este partea pe care o organizație o „închiriază” de la un registrar.
- **Subdomeniul:** `lms`. Proprietarul domeniului poate crea oricâte subdomenii dorește (`www`, `api`, `test`, `staging`).

### 3.3 Cum funcționează o interogare DNS

Când scrii `lms.qualiadept.eu` în browser, se întâmplă următoarele (de cele mai multe ori în mai puțin de 50 de milisecunde):

1. **Cache-ul local:** Browserul și Sistemul de Operare verifică dacă nu cunosc deja răspunsul, de la o vizită recentă.
2. **Resolverul recursiv:** Dacă nu, cererea este trimisă unui **server DNS recursiv** (de obicei al furnizorului de internet sau unul public, precum `8.8.8.8` de la Google sau `1.1.1.1` de la Cloudflare). Acesta va face toată „munca de detectiv” în numele tău.
3. **Serverul rădăcină (Root):** Resolverul întreabă unul dintre cele **13 grupuri de servere rădăcină** din lume: „Unde găsesc domeniul `lms.qualiadept.eu`?”. Răspunsul: „Nu știu, dar iată serverele care se ocupă de `.eu`.”
4. **Serverul TLD:** Resolverul întreabă serverele pentru `.eu`. Răspunsul: „Nu știu adresa exactă, dar iată serverele DNS **autoritative** pentru `qualiadept.eu`.”
5. **Serverul autoritativ:** Resolverul întreabă serverul care deține informația oficială pentru domeniu. Răspunsul: „`lms.qualiadept.eu` are adresa IP `X.X.X.X`.”
6. **Răspunsul final:** Resolverul trimite adresa IP înapoi calculatorului tău și o păstrează în cache pentru următoarele cereri. Abia acum browserul poate deschide o conexiune spre server.

![Fig. 5 — Rezolvarea unui nume de domeniu](/images/sessions/it-made-easy/s7/fig05_dns_resolution.png)
<span class="image-caption">**Fig. 5** — Drumul unei interogări DNS pentru lms.qualiadept.eu:</span>

- **Pasul 1:** Calculatorul întreabă resolverul recursiv (ex: 1.1.1.1).
- **Pașii 2–3:** Resolverul întreabă un server rădăcină, care îl trimite la serverele `.eu`.
- **Pașii 4–5:** Serverele `.eu` îl trimit la serverul autoritativ al domeniului `qualiadept.eu`.
- **Pașii 6–7:** Serverul autoritativ răspunde cu adresa IP, iar resolverul o transmite calculatorului.
- **Cache-ul:** La fiecare nivel, răspunsurile sunt păstrate un timp (TTL), astfel încât următoarele cereri să fie mult mai rapide.

> 💡 **Știai că?** Cele 13 „servere” rădăcină (notate de la A la M) nu sunt, de fapt, 13 calculatoare. Prin tehnica **Anycast**, fiecare dintre ele este reprezentat de zeci sau sute de servere identice, răspândite pe toate continentele. În total, există peste 1.700 de instanțe de servere rădăcină în lume, inclusiv în România.

### 3.4 Tipuri de înregistrări DNS

Serverul autoritativ al unui domeniu păstrează mai multe tipuri de **înregistrări (records)**:

- **A:** Asociază un nume cu o adresă **IPv4**. (`lms.qualiadept.eu → 185.x.x.x`)
- **AAAA:** Asociază un nume cu o adresă **IPv6**.
- **CNAME:** Un „alias”: un nume care trimite către alt nume. (`www.exemplu.ro → exemplu.ro`)
- **MX (Mail Exchange):** Spune ce server primește e-mailurile pentru domeniu.
- **TXT:** Text liber, folosit des pentru verificări de securitate (ex: SPF și DKIM, care confirmă că un e-mail a fost trimis de un server autorizat).
- **NS (Name Server):** Spune care sunt serverele DNS autoritative pentru domeniu.
- **TTL (Time To Live):** Fiecare înregistrare are o durată de valabilitate, în secunde. Un TTL de 3600 înseamnă că resolverele pot păstra răspunsul în cache o oră înainte de a întreba din nou.

### 3.5 Propagarea DNS — De ce modificările nu sunt instantanee

Când o echipă mută un site pe un server nou și schimbă înregistrarea A, utilizatorii nu văd schimbarea toți în același moment. Resolverele din întreaga lume au păstrat vechiul răspuns în cache și vor întreba din nou abia după expirarea TTL-ului. Acest fenomen este numit, informal, **„propagarea DNS”** și poate dura de la câteva minute la 48 de ore. De aceea, echipele profesioniste reduc TTL-ul cu câteva zile înainte de o migrare planificată.

![Foto 4 — Centrul de date CERN](/images/sessions/it-made-easy/photos/s7_cern_datacenter.jpg)
<span class="image-caption">**Foto 4** — Centrul de date de la CERN (Geneva), unde funcționează, printre altele, serverele de Web și de e-mail ale organizației. Fiecare nume de domeniu duce, în final, la o adresă IP a unui server dintr-o sală ca aceasta. Sursa: Hugovanmeijeren, Wikimedia Commons, licență CC BY-SA 3.0.</span>

::: tip 💡 Analogia QualiAdept: „Agenda telefonică și informațiile 118”
Imaginează-ți că vrei să suni la un restaurant din Tokyo, dar știi doar numele lui.

- Te uiți întâi în **agenda ta personală** (cache-ul local). Nu îl ai.
- Suni la **serviciul de informații** (resolverul recursiv) și îl rogi să afle numărul.
- Operatorul sună la **centrala internațională** (serverul rădăcină), care îi dă numărul **centralei din Japonia** (serverul TLD).
- Centrala din Japonia îi dă numărul **registrului restaurantelor din Tokyo** (serverul autoritativ).
- Registrul îi spune, în sfârșit, numărul restaurantului (adresa IP).
- Operatorul ți-l comunică și își notează numărul pe o hârtiuță (cache), pentru ca următorul client care întreabă același lucru să primească răspunsul imediat. Hârtiuța este aruncată după o oră (TTL).
:::

::: warning 🕵️ Ochiul de Tester: DNS-ul, prietenul și dușmanul testerului
- **Fișierul HOSTS pentru testare:** Vrei să testezi noua versiune a site-ului, instalată pe un server nou, înainte ca domeniul să fie mutat oficial? Adaugă în fișierul `hosts` o linie precum `10.20.30.40 www.magazin.ro`. Calculatorul tău va deschide noul server, în timp ce restul lumii vede în continuare serverul vechi. Nu uita să ștergi linia după testare!
- **„It's always DNS”:** Există o glumă celebră printre administratorii de rețea: „*Nu e DNS-ul. Nu are cum să fie DNS-ul. A fost DNS-ul.*” Multe incidente majore din istoria Internetului au avut legătură cu DNS-ul (vom vedea unul în Capitolul Bonus).
- **Cache-ul care te păcălește:** După o migrare, colegii tăi pot vedea versiuni diferite ale aceluiași site. Înainte de a raporta un bug, verifică la ce adresă IP se rezolvă domeniul pe calculatorul tău (`nslookup www.magazin.ro`) și golește cache-ul DNS local (`ipconfig /flushdns` pe Windows).
- **Mediile de test:** Folosirea subdomeniilor (`test.magazin.ro`, `staging.magazin.ro`) pentru mediile din Sesiunea 5 este o practică standard. Verifică mereu, în bara de adrese, că testezi **mediul corect**. Un test de încărcare lansat din greșeală pe producție poate provoca un incident real.
:::

::: info 🧪 Exercițiu de reflexie
Rulează în terminal comanda `nslookup wikipedia.org`. Ce adrese IP primești (IPv4 și IPv6)? Apoi rulează `nslookup -type=MX gmail.com`. Ce îți spune rezultatul despre serverele care primesc e-mailurile Gmail? Gândește-te: ce s-ar întâmpla cu un magazin online dacă înregistrarea lui DNS ar fi ștearsă din greșeală?
:::

---

## Capitolul 4: Drumul Datelor — Pachete, Routere, Switch-uri și Cabluri Submarine 🚢

::: info 🧠 Perspectivă
Știm acum că fiecare dispozitiv are o adresă IP, iar DNS-ul ne spune ce adresă are serverul pe care vrem să-l contactăm. Dar între laptopul tău din București și un server din Virginia (SUA) sunt mii de kilometri, un ocean și zeci de rețele aparținând unor companii diferite. Nu există un „fir direct” între cele două calculatoare. Cum găsesc datele drumul? Cine decide pe unde trec? Și cum ajung, fizic, pe celălalt continent? Să urmărim călătoria unui singur pachet.
:::

### 4.1 Comutarea de pachete — Ideea care a făcut posibil Internetul

Rețeaua telefonică clasică funcționa prin **comutare de circuite (circuit switching)**: pe durata unui apel, între cei doi interlocutori se rezerva un circuit electric dedicat, chiar și în momentele de tăcere.

Internetul folosește o idee radical diferită, dezvoltată independent la începutul anilor '60 de **Paul Baran** (în SUA) și **Donald Davies** (în Marea Britanie): **comutarea de pachete (packet switching)**.

- **Împărțirea în pachete:** Orice mesaj (o pagină web, o fotografie, un e-mail) este tăiat în bucăți mici, numite **pachete**. Pe o rețea Ethernet, un pachet are de obicei cel mult **1.500 de octeți** (valoare numită **MTU — Maximum Transmission Unit**). O fotografie de 3 MB devine, astfel, peste 2.000 de pachete.
- **Fiecare pachet își caută singur drumul:** Fiecare pachet are adresa destinației în antetul IP și poate lua, teoretic, un alt traseu decât pachetul de dinaintea lui.
- **Reasamblarea:** La destinație, pachetele sunt puse din nou în ordinea corectă (pe baza numerelor de secvență TCP, Capitolul 5), iar cele lipsă sunt cerute din nou.
- **Avantajul:** Rețeaua este folosită foarte eficient (milioane de conversații împart aceleași cabluri) și este **rezistentă la defecte**: dacă un router sau un cablu se strică, pachetele ocolesc pur și simplu zona afectată.

![Fig. 6 — Comutarea de pachete](/images/sessions/it-made-easy/s7/fig06_packet_switching.png)
<span class="image-caption">**Fig. 6** — Cum călătorește un mesaj prin rețea:</span>

- **Expeditorul (stânga):** Mesajul este împărțit în pachetele 1, 2, 3 și 4.
- **Rețeaua de routere (centru):** Fiecare pachet este trimis independent; pachetele pot lua trasee diferite, în funcție de încărcarea legăturilor.
- **Legătura defectă (X):** Un traseu indisponibil este ocolit automat.
- **Destinatarul (dreapta):** Pachetele ajung într-o ordine oarecare (3, 1, 4, 2) și sunt reasamblate în ordinea corectă.

### 4.2 Switch-ul — Poștașul rețelei locale

În interiorul unei rețele locale (birou, casă, centru de date), dispozitivele sunt conectate de obicei la un **switch** (comutator).

- **Lucrează cu adrese MAC (stratul 2):** Switch-ul învață ce adresă MAC se află la fiecare port al său, observând cadrele care trec prin el. Construiește astfel un **tabel de adrese MAC** (*MAC address table*).
- **Livrare țintită:** Când primește un cadru, switch-ul se uită la adresa MAC a destinatarului și îl trimite **doar** pe portul corespunzător. Dacă nu cunoaște încă adresa, trimite cadrul pe toate porturile (o singură dată), apoi învață din răspuns.
- **Strămoșul lui, hub-ul:** Vechile **hub-uri** trimiteau fiecare cadru pe **toate** porturile, ca un megafon. Rețeaua se aglomera rapid, iar oricine putea „asculta” traficul celorlalți.

### 4.3 Routerul — Ghidul dintre rețele

Când un pachet trebuie să ajungă într-o **altă** rețea, intră în scenă **routerul**.

- **Lucrează cu adrese IP (stratul 3):** Routerul conectează rețele diferite: rețeaua de acasă cu rețeaua furnizorului de internet, sau rețelele furnizorilor între ele.
- **Tabela de rutare (Routing Table):** Fiecare router are o tabelă care spune: „Pentru pachetele destinate rețelei X, trimite-le către routerul vecin Y.” Routerul **nu cunoaște întregul drum** până la destinație: cunoaște doar **următorul pas** (*next hop*).
- **TTL (Time To Live), din nou:** Fiecare pachet IP are un câmp TTL (de obicei între 64 și 128). Fiecare router scade valoarea cu 1. Când ajunge la 0, pachetul este distrus, iar expeditorul este anunțat. Astfel, un pachet prins într-o buclă de rutare nu circulă la nesfârșit. Comanda `tracert` / `traceroute` folosește exact acest mecanism pentru a descoperi, unul câte unul, routerele de pe traseu.
- **BGP (Border Gateway Protocol) — Protocolul care leagă Internetul:** Internetul este format din peste **75.000 de rețele autonome** (*Autonomous Systems*), fiecare cu propriul număr (ASN). Routerele de la granițele acestor rețele folosesc **BGP** pentru a-și anunța reciproc: „Prin mine se poate ajunge la rețelele A, B și C.” BGP este, practic, „harta rutieră” a întregului Internet și este construit pe **încredere**. Vom vedea în Capitolul Bonus ce se întâmplă când o companie își șterge singură drumurile de pe această hartă.

![Fig. 7 — Switch-ul și routerul](/images/sessions/it-made-easy/s7/fig07_switch_vs_router.png)
<span class="image-caption">**Fig. 7** — Rolurile switch-ului și ale routerului:</span>

- **Rețeaua locală (stânga):** Calculatoarele sunt conectate la un switch, care livrează cadrele pe baza tabelului de adrese MAC (stratul 2).
- **Routerul (centru):** Conectează rețeaua locală la Internet și decide, pe baza tabelei de rutare și a adreselor IP, încotro pleacă fiecare pachet (stratul 3).
- **Internetul (dreapta):** O plasă de routere aparținând unor furnizori diferiți, care își schimbă informațiile de rutare prin BGP.

![Foto 5 — Un switch de rețea](/images/sessions/it-made-easy/photos/s7_switch.jpg)
<span class="image-caption">**Foto 5** — Un switch de rețea gigabit într-un dulap de comunicații, înconjurat de cabluri de rețea. Fiecare port are în spate o adresă MAC învățată, iar switch-ul livrează cadrele doar pe portul corect. Sursa: J.smith, Wikimedia Commons, licență CC BY-SA 2.5.</span>

### 4.4 Cablurile submarine — Coloana vertebrală a Internetului

Mulți oameni își imaginează că datele traversează oceanele prin sateliți. În realitate, **peste 95% din traficul internațional de date** trece prin **cabluri de fibră optică așezate pe fundul oceanelor**.

- **Rețeaua globală:** Există peste **500 de cabluri submarine** active, cu o lungime totală de peste 1,4 milioane de kilometri, suficient pentru a înconjura Pământul de peste 35 de ori.
- **Structura:** În centrul unui cablu se află câteva perechi de **fibre optice**, mai subțiri decât un fir de păr. În jurul lor sunt straturi de protecție: tub de oțel, conductor de cupru (pentru alimentarea repetoarelor), izolație din polietilenă și, lângă țărm, unde riscul de deteriorare este mai mare, armură din sârme de oțel. În apele adânci, un cablu are diametrul unui furtun de grădină.
- **Repetoarele:** La fiecare 50–100 km, semnalul luminos slăbește. Pe traseul cablului sunt montate **repetoare** (amplificatoare optice), alimentate electric prin cablu de pe țărm.
- **Capacitatea:** Un singur cablu modern, de exemplu **MAREA** (Bilbao, Spania – Virginia Beach, SUA, pus în funcțiune în 2018 de Microsoft, Meta și Telxius), poate transporta zeci sau sute de **terabiți pe secundă**.
- **Riscurile:** Cablurile sunt avariate în medie de peste 100 de ori pe an, cel mai des de **ancorele navelor și de traulerele de pescuit**. Navele specializate de reparații localizează defectul, ridică cablul la suprafață, îl înnădesc și îl coboară din nou.
- **Viteza luminii ca limită:** Lumina se propagă prin fibra optică cu aproximativ **200.000 km/s** (circa două treimi din viteza luminii în vid). Un pachet care traversează Atlanticul (~6.000 km) are nevoie de cel puțin **30 ms** doar pentru drumul fizic, iar dus-întors, de peste 60 ms. Nicio optimizare de software nu poate coborî sub această limită fizică.

![Foto 6 — Mostre de cabluri submarine](/images/sessions/it-made-easy/photos/s7_submarine_cables.jpg)
<span class="image-caption">**Foto 6** — Mostre de cabluri submarine de telecomunicații, de la varianta cu armură dublă (stânga), folosită lângă țărm, până la varianta ușoară, pentru apele adânci (dreapta). În centrul fiecăruia, mai subțiri decât un fir de păr, se află fibrele optice care transportă datele. Sursa: Lonnie Hagadorn, Wikimedia Commons, licență CC BY-SA 4.0.</span>

### 4.5 Latență, lățime de bandă și pierdere de pachete

Trei concepte esențiale pentru a înțelege calitatea unei conexiuni:

- **Lățimea de bandă (Bandwidth):** Câte date pot trece prin conexiune într-o secundă (ex: 1 Gbps). Este **lățimea autostrăzii**.
- **Latența (Latency):** Cât durează ca un pachet să ajungă de la sursă la destinație. Se măsoară de obicei ca **RTT (Round-Trip Time)**: timpul dus-întors, afișat de comanda `ping`. Este **durata călătoriei** pe autostradă.
- **Pierderea de pachete (Packet Loss):** Procentul de pachete care nu ajung la destinație (din cauza congestiei, a interferențelor Wi-Fi sau a unui echipament defect).
- **Jitter:** Variația latenței de la un pachet la altul. Este critic pentru apelurile video și jocurile online.

O conexiune de 1 Gbps cu o latență de 300 ms (prin satelit geostaționar) va descărca foarte repede un fișier mare, dar va oferi o experiență proastă într-un apel video sau într-un joc online.

::: tip 💡 Analogia QualiAdept: „Mutarea cu camioanele”
Imaginează-ți că te muți din București în Lisabona și îți trimiți lucrurile cu o firmă de transport.

- **Comutarea de pachete:** Lucrurile tale nu încap într-un singur camion, așa că sunt împărțite în **cutii numerotate** (pachetele). Fiecare cutie are aceeași adresă de destinație, dar poate pleca cu un alt camion, pe un alt traseu.
- **Switch-ul** este **magazinerul din depozitul local**, care știe exact pe ce rampă de încărcare se află fiecare camion.
- **Routerele** sunt **dispecerii din fiecare oraș** de pe traseu. Un dispecer din Viena nu știe drumul complet până la Lisabona; știe doar că, pentru Portugalia, camionul trebuie să plece spre Munchen.
- **Cablurile submarine** sunt **feribotul** care traversează marea. Nu îl vezi, nu te gândești la el, dar fără el niciun camion nu ar ajunge pe celălalt țărm.
- La destinație, cutiile sunt **despachetate în ordinea numerelor**, chiar dacă au sosit amestecate. Dacă o cutie s-a pierdut pe drum, firma o retrimite.
:::

::: warning 🕵️ Ochiul de Tester: Rețeaua perfectă nu există
Aplicația ta funcționează impecabil pe rețeaua de fibră optică a biroului. Dar clienții tăi o folosesc din tren, din metrou, de pe un Wi-Fi aglomerat de hotel sau dintr-un sat cu semnal 4G slab.

- **Throttling-ul rețelei în browser:** În Chrome DevTools, tab-ul *Network*, poți simula o conexiune lentă („Slow 4G”, „3G”) sau absența conexiunii („Offline”). Testează: apar indicatori de încărcare? Se blochează butoanele? Ce se întâmplă dacă utilizatorul apasă de două ori pe „Trimite” pentru că pagina pare blocată?
- **Throttling în testele automate:** Playwright și Selenium permit simularea unor condiții de rețea degradate și a modului offline (`context.setOffline(true)` în Playwright), pentru a verifica comportamentul aplicației fără conexiune.
- **Timeout-urile:** Ce se întâmplă dacă serverul răspunde după 30 de secunde? Aplicația afișează un mesaj clar sau rămâne „înghețată” la nesfârșit? Fiecare apel de rețea ar trebui să aibă un **timeout** definit, iar testerul trebuie să verifice ce se întâmplă când acesta expiră.
- **Latența și testele de performanță:** Un test de performanță rulat de pe un server aflat în același centru de date cu aplicația va arăta timpi de răspuns excelenți. Utilizatorii reali, aflați pe alt continent, vor adăuga zeci sau sute de milisecunde de latență la fiecare cerere.
:::

::: info 🧪 Exercițiu de reflexie
Rulează `ping` către trei servere din locuri diferite ale lumii: unul din România (ex: `ping www.gov.ro`), unul din SUA și unul din Australia (caută pe Google adresele unor site-uri guvernamentale sau universitare din aceste țări). Notează valorile medii ale timpului de răspuns. Folosind viteza luminii prin fibra optică (~200.000 km/s), calculează timpul minim teoretic dus-întors pentru fiecare destinație. Cât de aproape de această limită fizică sunt valorile reale?
:::

---

## Capitolul 5: Protocoale Web — HTTP/HTTPS și TCP vs. UDP 🔁

::: info 🧠 Perspectivă
Am urmărit cum găsește un pachet drumul prin rețea. Dar pachetele individuale sunt „oarbe”: unele se pierd, altele ajung în altă ordine, iar rețeaua nu garantează nimic. Deasupra acestui strat haotic, avem nevoie de reguli care să transforme pachetele într-o conversație de încredere între două programe. Mai sus, avem nevoie de o limbă comună prin care browserul cere o pagină și serverul i-o trimite. În acest capitol urcăm în stiva TCP/IP la straturile pe care un tester le întâlnește în fiecare zi: **Transportul** (TCP și UDP) și **Aplicația** (HTTP și HTTPS).
:::

### 5.1 Porturile — „Apartamentele” unui calculator

Adresa IP identifică un **calculator**. Dar pe un calculator rulează simultan zeci de programe care folosesc rețeaua: browserul, clientul de e-mail, Teams, Spotify. Cum știe Sistemul de Operare cărui program îi este destinat un pachet?

- **Portul:** Un număr pe 16 biți (de la 0 la 65.535, încă un „număr magic” din Sesiunea 3), care identifică un **program** (serviciu) pe un calculator. Combinația dintre o adresă IP și un port (ex: `142.250.180.206:443`) se numește **socket**.
- **Porturi bine-cunoscute (0–1023):** Sunt standardizate pentru serviciile clasice:
  - **80:** HTTP · **443:** HTTPS · **22:** SSH · **25:** SMTP (e-mail) · **53:** DNS · **3389:** Remote Desktop (RDP).
- **Porturi uzuale în dezvoltare:** `3000` (Node.js / React), `4200` (Angular), `5432` (PostgreSQL), `3306` (MySQL), `8080` (servere Java, Tomcat).
- **Porturile efemere:** Clientul (browserul tău) folosește un port ales aleatoriu dintr-un interval înalt (de obicei 49152–65535) pentru fiecare conexiune nouă.

### 5.2 TCP — Livrarea garantată

**TCP (Transmission Control Protocol)** transformă pachetele nesigure ale stratului IP într-un flux de date **sigur, ordonat și complet**.

- **Conexiunea (Three-Way Handshake):** Înainte de a trimite date, clientul și serverul își „strâng mâna” în trei pași:
  1. **SYN:** Clientul: „Vreau să vorbim. Numărul meu de start este X.”
  2. **SYN-ACK:** Serverul: „De acord. Am primit X. Numărul meu de start este Y.”
  3. **ACK:** Clientul: „Am primit Y. Putem începe.”
- **Numerele de secvență:** Fiecare octet trimis are un număr de ordine. Destinatarul poate astfel reconstitui ordinea corectă a datelor, chiar dacă pachetele au sosit amestecate.
- **Confirmările (ACK) și retransmisia:** Destinatarul confirmă periodic ce a primit. Dacă expeditorul nu primește o confirmare într-un anumit timp, **retrimite** pachetul.
- **Controlul fluxului și al congestiei:** TCP ajustează automat viteza de transmisie: pornește încet (*slow start*), accelerează cât timp totul merge bine și încetinește imediat ce detectează pierderi de pachete, semn că rețeaua este aglomerată.
- **Închiderea conexiunii:** Printr-un schimb de mesaje **FIN** și **ACK**.
- **Prețul:** Toate aceste garanții adaugă **latență** (cel puțin un drum dus-întors suplimentar pentru handshake) și **overhead**.

![Fig. 8 — TCP Three-Way Handshake](/images/sessions/it-made-easy/s7/fig08_tcp_handshake.png)
<span class="image-caption">**Fig. 8** — Deschiderea unei conexiuni TCP și transferul de date:</span>

- **SYN → SYN-ACK → ACK:** Cei trei pași ai „strângerii de mână”. Abia după ei conexiunea este deschisă.
- **Transferul de date:** Clientul trimite cererea; serverul trimite răspunsul în mai multe segmente, fiecare confirmat (ACK).
- **Pierderea unui segment:** Segmentul care nu este confirmat la timp este retransmis automat.
- **Costul:** Înainte ca primul octet util să plece, a trecut deja un drum dus-întors complet (RTT).

### 5.3 UDP — Viteza înaintea siguranței

**UDP (User Datagram Protocol)** este opusul lui TCP: un protocol minimalist, fără conexiune și fără garanții.

- **„Trimite și uită” (Fire and Forget):** Nu există handshake, confirmări, retransmisii sau ordonare. Fiecare datagramă este trimisă și atât.
- **Antet foarte mic:** Doar 8 octeți (față de minimum 20 la TCP).
- **Când este preferat?** Atunci când **viteza contează mai mult decât perfecțiunea** și când o informație întârziată nu mai are valoare:
  - **Apeluri video și audio (Teams, Zoom, WhatsApp):** Un fragment de sunet sosit cu o secundă întârziere este inutil; mai bine se pierde și conversația continuă.
  - **Jocuri online:** Poziția unui jucător de acum 200 ms nu mai interesează pe nimeni.
  - **DNS:** O interogare scurtă, cu un răspuns scurt. Dacă se pierde, clientul întreabă din nou.
  - **Transmisii live (streaming).**
- **QUIC și HTTP/3:** Protocolul modern **QUIC**, dezvoltat de Google și standardizat în 2021, construiește peste UDP propriile mecanisme de siguranță și criptare, evitând astfel unele întârzieri ale TCP. Este baza pentru **HTTP/3**, folosit astăzi de Google, YouTube, Facebook și Cloudflare.

![Fig. 9 — TCP vs. UDP](/images/sessions/it-made-easy/s7/fig09_tcp_vs_udp.png)
<span class="image-caption">**Fig. 9** — Două filozofii de transport, față în față:</span>

- **TCP (stânga):** Conexiune, ordine garantată, retransmisie, control al congestiei. Ideal pentru pagini web, e-mail, transferuri de fișiere, API-uri.
- **UDP (dreapta):** Fără conexiune, fără confirmări, fără ordine garantată, dar cu latență minimă. Ideal pentru apeluri, jocuri, streaming și DNS.
- **Pachetul pierdut:** În TCP este retrimis (fluxul așteaptă); în UDP este pur și simplu ignorat (fluxul continuă).

### 5.4 HTTP — Limba Web-ului

**HTTP (HyperText Transfer Protocol)**, inventat de Tim Berners-Lee la CERN în 1989–1991, este protocolul prin care browserele (și orice alt client: aplicații mobile, teste automate, Postman) cer resurse de la servere.

- **Modelul cerere–răspuns:** Clientul trimite o **cerere (request)**, serverul trimite un **răspuns (response)**. Fiecare cerere este independentă (HTTP este **stateless**, „fără memorie”); pentru a ține minte un utilizator autentificat, aplicațiile folosesc **cookies** sau **token-uri**.
- **Anatomia unei cereri:**
  - **Metoda:** Ce vrem să facem. `GET` (citește), `POST` (creează), `PUT` / `PATCH` (modifică), `DELETE` (șterge).
  - **URL-ul (calea):** Ce resursă vrem (ex: `/api/products/42`).
  - **Antetele (Headers):** Informații suplimentare: `Host`, `Accept`, `Authorization`, `Content-Type`, `User-Agent`, `Cookie`.
  - **Corpul (Body):** Datele trimise (de obicei în format JSON), doar pentru metodele care creează sau modifică.
- **Anatomia unui răspuns:**
  - **Codul de stare (Status Code):** Un număr de trei cifre care rezumă rezultatul.
  - **Antetele:** `Content-Type`, `Content-Length`, `Cache-Control`, `Set-Cookie`.
  - **Corpul:** Pagina HTML, datele JSON, imaginea.

Un exemplu de conversație HTTP, așa cum o vezi în tab-ul *Network* al browserului:

```http
GET /api/products/42 HTTP/1.1
Host: shop.qualiadept.eu
Accept: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Content-Length: 87
Cache-Control: max-age=60

{"id": 42, "name": "Tastatură mecanică", "price": 349.99, "currency": "RON", "stock": 12}
```

![Fig. 10 — Anatomia unei cereri și a unui răspuns HTTP](/images/sessions/it-made-easy/s7/fig10_http_anatomy.png)
<span class="image-caption">**Fig. 10** — Cererea și răspunsul HTTP, desfăcute pe componente:</span>

- **Linia de start:** Metoda, calea și versiunea protocolului (în cerere); versiunea și codul de stare (în răspuns).
- **Antetele:** Perechi „nume: valoare” cu informații despre cerere, client, autentificare și format.
- **Linia goală:** Separă antetele de corp.
- **Corpul:** Datele propriu-zise, aici în format JSON.

**Familiile de coduri de stare HTTP:**

| Familie | Semnificație | Exemple frecvente |
|---|---|---|
| **1xx** | Informativ | `101 Switching Protocols` (trecerea la WebSocket) |
| **2xx** | Succes | `200 OK`, `201 Created`, `204 No Content` |
| **3xx** | Redirecționare | `301 Moved Permanently`, `302 Found`, `304 Not Modified` |
| **4xx** | Eroare a clientului | `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `429 Too Many Requests` |
| **5xx** | Eroare a serverului | `500 Internal Server Error`, `502 Bad Gateway`, `503 Service Unavailable`, `504 Gateway Timeout` |

![Foto 7 — Primul server Web din lume](/images/sessions/it-made-easy/photos/s7_first_web_server.jpg)
<span class="image-caption">**Foto 7** — Calculatorul NeXT folosit de Tim Berners-Lee la CERN drept primul server Web din lume (1990). Pe carcasă se află o etichetă scrisă de mână: „This machine is a server. DO NOT POWER IT DOWN!!” (Acest calculator este un server. NU ÎL OPRIȚI!!). Sursa: Coolcaesar, Wikimedia Commons, licență CC BY-SA 3.0.</span>

### 5.5 Versiunile HTTP

- **HTTP/1.1 (1997):** Text simplu, lizibil de oameni. O conexiune TCP poate transmite o singură cerere odată; browserele deschid până la 6 conexiuni paralele către același server.
- **HTTP/2 (2015):** Format binar și **multiplexare**: mai multe cereri și răspunsuri circulă simultan pe o singură conexiune TCP, iar antetele repetitive sunt comprimate.
- **HTTP/3 (2022):** Rulează peste **QUIC/UDP** în loc de TCP, eliminând blocajele cauzate de un singur pachet pierdut și reducând timpul de stabilire a conexiunii.

### 5.6 HTTPS — HTTP într-un tunel criptat

Fără criptare, orice cerere HTTP circulă prin rețea ca o **carte poștală**: oricine se află pe traseu (furnizorul de internet, un router compromis, cineva conectat la același Wi-Fi public) îi poate citi sau modifica conținutul, inclusiv parolele.

**HTTPS** înseamnă HTTP transmis printr-un canal criptat de protocolul **TLS (Transport Layer Security)**:

- **Confidențialitatea:** Datele sunt criptate; un observator vede doar că tu comunici cu un anumit server, nu și ce anume comunicați.
- **Integritatea:** Orice modificare a datelor pe traseu este detectată.
- **Autentificarea:** Serverul își dovedește identitatea printr-un **certificat digital**, semnat de o autoritate de încredere. Astfel, știi că vorbești cu adevăratul `banca-mea.ro` și nu cu un impostor.
- **Pe scurt, handshake-ul TLS:** Clientul și serverul își prezintă versiunile și algoritmii suportați, serverul își trimite certificatul, iar cei doi stabilesc împreună o cheie secretă de sesiune, folosită apoi pentru a cripta tot restul conversației. Detaliile matematice (criptarea simetrică și asimetrică, semnăturile digitale, autoritățile de certificare) le vom studia pe larg în Sesiunea 8.
- **Astăzi:** Peste 90% din paginile încărcate în Chrome folosesc HTTPS. Browserele marchează explicit site-urile HTTP drept „Nesigure” (*Not Secure*).

![Fig. 11 — HTTPS pe scurt](/images/sessions/it-made-easy/s7/fig11_https_tls.png)
<span class="image-caption">**Fig. 11** — Ce se întâmplă înainte ca prima cerere HTTPS să plece:</span>

- **TCP Handshake:** Conexiunea TCP este deschisă (SYN, SYN-ACK, ACK).
- **TLS Handshake:** Clientul propune algoritmi (ClientHello), serverul răspunde și își trimite certificatul (ServerHello + Certificat), cei doi stabilesc cheia de sesiune.
- **Verificarea certificatului:** Browserul verifică dacă certificatul este valabil, emis pentru domeniul corect și semnat de o autoritate de încredere.
- **Datele criptate:** Abia acum cererea HTTP propriu-zisă circulă, complet criptată.

::: tip 💡 Analogia QualiAdept: „Scrisoarea recomandată, megafonul și cartea poștală”
- **TCP** este ca o **scrisoare recomandată cu confirmare de primire**: poștașul nu pleacă până nu semnezi; dacă scrisoarea se pierde, este retrimisă; plicurile numerotate sunt deschise în ordine. Sigur, dar mai lent și mai costisitor.
- **UDP** este ca un **anunț strigat la megafon** într-o piață aglomerată: ajunge instantaneu la toată lumea, dar dacă cineva nu a auzit un cuvânt, nimeni nu îl repetă. Pentru un comentator sportiv în direct, asta este exact ce trebuie.
- **HTTP** este ca o **carte poștală**: are o structură clară (adresa, mesajul), dar oricine o ține în mână pe traseu o poate citi.
- **HTTPS** este aceeași carte poștală, pusă într-un **plic sigilat cu ceară**, a cărui pecete (certificatul) dovedește cine l-a trimis și arată imediat dacă plicul a fost deschis pe drum.
:::

::: warning 🕵️ Ochiul de Tester: Codurile HTTP sunt contractul aplicației
Testarea API-urilor înseamnă, în mare parte, verificarea faptului că serverul **răspunde cu codul corect, în situația corectă**:

- **`200 OK` pe o eroare este un bug:** Un API care întoarce `200 OK` cu mesajul `{"error": "Utilizator inexistent"}` în corp încalcă contractul HTTP. Clienții (aplicațiile mobile, alte servicii, testele automate) se bazează pe codul de stare pentru a decide ce fac.
- **`401` vs. `403`:** `401 Unauthorized` înseamnă „Nu știu cine ești” (lipsește autentificarea sau token-ul a expirat). `403 Forbidden` înseamnă „Știu cine ești, dar nu ai voie aici” (lipsesc drepturile). Testează ambele scenarii pentru fiecare endpoint protejat.
- **`500` este întotdeauna un bug:** Orice input greșit trimis de client ar trebui să producă un răspuns `4xx` cu un mesaj clar. Un `500 Internal Server Error` înseamnă că serverul nu a anticipat situația (amintește-ți de Null Pointer-ele din Sesiunea 5).
- **Idempotența:** Metodele `GET`, `PUT` și `DELETE` trebuie să fie **idempotente**: dacă aceeași cerere este trimisă de două ori (de exemplu, din cauza unei retransmisii), rezultatul final trebuie să fie același. `POST` nu este idempotent: trimis de două ori, poate crea două comenzi. Combină acest test cu testul de dublu click din Sesiunea 6.
- **Certificatele în mediile de test:** Mediile de test folosesc adesea certificate auto-semnate, iar testerii se obișnuiesc să ignore avertismentele browserului. Un certificat expirat pe producție, însă, blochează instantaneu toți utilizatorii. Verificarea datei de expirare a certificatelor este un test simplu, care poate fi automatizat.
- **Instrumentele:** Postman, `curl`, REST Assured (Java), sau API-ul `request` din Playwright îți permit să trimiți cereri HTTP direct, fără interfață grafică, și să verifici codul de stare, antetele și corpul răspunsului.
:::

::: info 🧪 Exercițiu de reflexie
Deschide Chrome DevTools (`F12`) → tab-ul *Network*, apoi încarcă pagina principală a unui site de știri. Câte cereri HTTP face pagina? Sortează-le după coloana *Status*. Găsești coduri `3xx` sau `4xx`? Dă click pe o cerere și deschide secțiunea *Headers*: ce versiune de protocol folosește (coloana *Protocol* afișează `h2` pentru HTTP/2 sau `h3` pentru HTTP/3)?
:::

---


<InteractiveChallenge id="it-s7-2" />

## Capitolul 6: Securitatea Rețelelor — Firewall, VPN și Atacuri DDoS 🛡️

::: info 🧠 Perspectivă
Internetul a fost construit în anii '70 de cercetători care se cunoșteau și aveau încredere unii în alții. Protocoalele de bază (IP, TCP, DNS, BGP) au fost proiectate pentru a funcționa, nu pentru a se apăra. Astăzi, aceeași rețea este folosită de miliarde de oameni, de bănci, spitale și guverne, dar și de infractori, spioni și armate de calculatoare infectate. Securitatea a trebuit adăugată „din mers”, strat cu strat, ca un sistem de ziduri, porți și paznici construit în jurul unui oraș care exista deja. În acest capitol vedem trei piese esențiale ale acestui sistem: **firewall-ul**, care filtrează traficul, **VPN-ul**, care îl ascunde, și **atacul DDoS**, care încearcă să îl sufoce.
:::

### 6.1 Firewall-ul — Paznicul de la poartă

Un **firewall** (literal, „zid antifoc”) este un sistem hardware sau software care decide, pe baza unor **reguli**, ce trafic are voie să intre sau să iasă dintr-o rețea sau dintr-un calculator.

- **Filtrarea de pachete (Packet Filtering):** Cea mai simplă formă. Fiecare pachet este verificat după adresa IP sursă și destinație, port și protocol. Exemplu de reguli:
  - „Permite traficul TCP către portul **443** (HTTPS) al serverului web.”
  - „Blochează orice conexiune din exterior către portul **3389** (Remote Desktop).”
  - „Blochează tot restul.” (**Default Deny** — tot ce nu este permis explicit este interzis.)
- **Firewall-ul cu stare (Stateful Firewall):** Ține minte conexiunile deschise. Dacă laptopul tău a cerut o pagină unui server, firewall-ul lasă să intre răspunsul serverului, dar blochează orice conexiune nouă inițiată din exterior. Așa funcționează routerul de acasă și firewall-ul integrat în Windows (Windows Defender Firewall).
- **WAF (Web Application Firewall — Stratul 7):** Un firewall care „înțelege” HTTP. Inspectează conținutul cererilor și blochează atacurile web clasice: **SQL Injection** (comenzi SQL ascunse în câmpurile unui formular), **Cross-Site Scripting / XSS** (cod JavaScript injectat în pagină) sau numărul suspect de mare de încercări de autentificare.
- **Segmentarea rețelei:** În companii, rețeaua este împărțită în zone separate prin firewall-uri: rețeaua birourilor, rețeaua serverelor, rețeaua oaspeților (Wi-Fi Guest) și o zonă tampon (**DMZ — Demilitarized Zone**) pentru serverele accesibile din Internet. Dacă un atacator compromite un calculator, nu poate ajunge ușor la restul rețelei.

![Fig. 12 — Firewall și VPN](/images/sessions/it-made-easy/s7/fig12_firewall_vpn.png)
<span class="image-caption">**Fig. 12** — Doi gardieni ai rețelei: firewall-ul și tunelul VPN:</span>

- **Firewall-ul (sus):** Traficul din Internet este verificat după reguli; cererile HTTPS către portul 443 sunt permise, conexiunile către porturi interne (ex: 3389) sunt blocate.
- **Tunelul VPN (jos):** Laptopul unui angajat aflat pe un Wi-Fi public trimite toate datele printr-un tunel criptat către serverul VPN al companiei.
- **Ce vede un observator pe Wi-Fi-ul public:** Doar trafic criptat către serverul VPN, fără să poată citi conținutul sau destinația finală.

### 6.2 VPN-ul — Tunelul privat prin rețeaua publică

Un **VPN (Virtual Private Network)** creează un **tunel criptat** între dispozitivul tău și un server VPN. Toate datele trec prin acest tunel, ca și cum calculatorul tău ar fi conectat fizic la rețeaua de la celălalt capăt.

- **VPN-ul de companie (Remote Access VPN):** Angajații care lucrează de acasă se conectează la rețeaua internă a firmei pentru a accesa aplicații, servere de test sau baze de date care nu sunt expuse pe Internet. Exemple: Cisco AnyConnect, GlobalProtect, OpenVPN.
- **VPN-ul de la sediu la sediu (Site-to-Site VPN):** Leagă permanent rețelele a două birouri ale aceleiași companii, prin Internet.
- **VPN-ul comercial (pentru consumatori):** Ascunde adresa IP reală a utilizatorului și traficul său față de furnizorul de internet sau față de rețeaua Wi-Fi publică. Site-urile vizitate văd adresa IP a serverului VPN, nu pe a ta.
- **Ce NU face un VPN:** Nu te face anonim față de site-urile la care ești autentificat, nu te protejează de viruși sau de site-uri de phishing și nu face o conexiune mai rapidă (de obicei, o face puțin mai lentă, pentru că datele parcurg un drum mai lung și trebuie criptate).
- **Protocoalele moderne:** **WireGuard** (foarte rapid, cu cod sursă de doar câteva mii de linii), **IPsec** și **OpenVPN**.
- **Zero Trust:** Tendința modernă în companii este modelul **Zero Trust** („nu avea încredere în nimeni, verifică totul”): faptul că un dispozitiv se află în rețeaua companiei (inclusiv prin VPN) nu mai este suficient; fiecare acces la fiecare aplicație este verificat separat.

### 6.3 Atacurile DDoS — Sufocarea prin mulțime

Un atac **DoS (Denial of Service — Refuzul serviciului)** urmărește să facă un serviciu indisponibil pentru utilizatorii legitimi, prin supraîncărcarea lui. Varianta **DDoS (Distributed Denial of Service)** folosește mii sau milioane de dispozitive simultan.

- **Botnet-ul:** O „armată” de dispozitive infectate (calculatoare, routere, camere de supraveghere, televizoare inteligente), controlate de la distanță de atacator, de cele mai multe ori fără ca proprietarii lor să observe ceva.
- **Tipuri de atacuri:**
  - **Volumetrice (stratul 3–4):** Inundă rețeaua țintei cu un volum uriaș de trafic (ex: zeci sau sute de gigabiți pe secundă de pachete UDP). Unele atacuri folosesc **amplificarea**: atacatorul trimite cereri DNS mici, cu adresa sursă falsificată (adresa victimei), către mii de servere DNS publice, iar acestea trimit victimei răspunsuri de zeci de ori mai mari.
  - **De protocol:** Exploatează funcționarea protocoalelor. **SYN Flood:** atacatorul trimite milioane de cereri SYN (primul pas al handshake-ului TCP, Capitolul 5), dar nu finalizează niciodată conexiunea. Serverul ține fiecare conexiune pe jumătate deschisă, până când rămâne fără resurse.
  - **De aplicație (stratul 7):** Trimite cereri HTTP aparent legitime, dar foarte costisitoare pentru server (ex: căutări complexe, generare de rapoarte). Sunt cele mai greu de deosebit de traficul real.
- **Apărarea:**
  - **CDN-urile și serviciile anti-DDoS** (Cloudflare, Akamai, AWS Shield) au rețele globale cu o capacitate de sute de terabiți pe secundă, care pot „absorbi” și filtra traficul atacului înainte să ajungă la server.
  - **Limitarea ratei (Rate Limiting):** Un client nu poate trimite mai mult de un anumit număr de cereri pe minut. Peste limită, serverul răspunde cu `429 Too Many Requests`.
  - **Provocările:** CAPTCHA-urile și verificările invizibile din browser deosebesc oamenii de scripturile automate.

![Fig. 13 — Anatomia unui atac DDoS](/images/sessions/it-made-easy/s7/fig13_ddos.png)
<span class="image-caption">**Fig. 13** — Cum funcționează un atac DDoS și cum este oprit:</span>

- **Atacatorul (stânga):** Trimite comenzi serverului de comandă și control (C&C).
- **Botnet-ul:** Mii de dispozitive infectate (calculatoare, camere IP, routere) primesc ordinul și trimit simultan trafic către țintă.
- **Utilizatorii legitimi:** Cererile lor se pierd în mulțimea de cereri false.
- **Apărarea (dreapta):** O rețea anti-DDoS filtrează traficul malițios și lasă să treacă doar cererile legitime către server.

::: tip 💡 Analogia QualiAdept: „Castelul medieval”
Gândește-te la rețeaua unei companii ca la un castel.

- **Firewall-ul** este **poarta castelului, cu gardienii** care verifică fiecare vizitator: negustorii cu marfă (traficul HTTPS) sunt lăsați să intre doar la piață, dar nimeni nu are voie să se apropie de turnul trezoreriei (portul bazei de date). Gardienii au o listă clară: cine nu este pe listă, nu intră.
- **WAF-ul** este **gardianul care deschide și coșurile negustorilor**, ca să verifice că sub mere nu este ascuns un pumnal.
- **VPN-ul** este un **tunel secret** săpat de la casa unui curier până în interiorul castelului. Curierul poate traversa pădurea plină de tâlhari (Wi-Fi-ul public) fără ca nimeni să-l vadă sau să știe ce duce.
- **Atacul DDoS** este o **mulțime uriașă de oameni plătiți** să stea la coadă la poarta castelului, cerând fiecare să intre. Nu fură nimic și nu atacă pe nimeni, dar negustorii adevărați nu mai pot ajunge la piață. Apărarea constă în a avea o curte exterioară uriașă, unde mulțimea poate fi triată înainte de a ajunge la poartă.
:::

::: warning 🕵️ Ochiul de Tester: Securitatea ca parte a calității
Testarea de securitate profesionistă (*penetration testing*) este o specializare separată, dar orice tester trebuie să știe câteva lucruri de bază:

- **⚠️ Regula numărul unu: Ai nevoie de permisiune scrisă.** Scanarea porturilor, încercarea de a ocoli autentificarea sau trimiterea unui număr mare de cereri către un sistem pe care **nu ai dreptul explicit și scris** să îl testezi este **ilegală** în majoritatea țărilor, inclusiv în România. Testele de securitate se fac doar pe mediile și în limitele stabilite clar cu clientul.
- **Testarea limitării ratei:** Pe mediul de test, încearcă să te autentifici cu o parolă greșită de 20 de ori la rând. Aplicația ar trebui să blocheze temporar contul sau să ceară un CAPTCHA, iar serverul ar trebui să răspundă cu `429 Too Many Requests`. Dacă poți încerca la nesfârșit, aplicația este vulnerabilă la ghicirea parolelor (*brute force*).
- **Mesajele de eroare care spun prea mult:** Un mesaj de tipul „Parola pentru utilizatorul ana@firma.ro este greșită” îi confirmă unui atacator că adresa există. Mesajul corect este unul generic: „Adresa de e-mail sau parola sunt incorecte.” La fel, un `500 Internal Server Error` care afișează stack trace-ul complet al aplicației (Sesiunea 5) îi oferă atacatorului informații prețioase despre tehnologiile folosite.
- **OWASP Top 10:** Organizația OWASP publică periodic lista celor mai frecvente zece riscuri de securitate ale aplicațiilor web (ex: controlul defectuos al accesului, injecțiile, configurările greșite). Este punctul de plecare recomandat pentru orice tester care vrea să învețe testarea de securitate.
- **Testele automate și VPN-ul:** Testele automate care rulează pe CI trebuie să poată accesa mediul de test. Dacă acesta este disponibil doar prin VPN-ul companiei, agentul de CI trebuie configurat corespunzător. Este o cauză frecventă de teste care trec local, dar pică în pipeline.
:::

::: info 🧪 Exercițiu de reflexie
Deschide pe Windows aplicația **Windows Security** → *Firewall & network protection* → *Advanced settings*. Uită-te la lista *Inbound Rules* (regulile pentru traficul care intră). Câte reguli există? Găsești reguli create automat de aplicațiile instalate pe calculatorul tău (ex: Teams, Zoom, Steam)? De ce crezi că o aplicație de videoconferință are nevoie să primească trafic din exterior?
:::

---

## Capitolul 7: Transmisia Wireless — Wi-Fi, 5G și Fibră Optică 📡

::: info 🧠 Perspectivă
Am vorbit până acum despre adrese, protocoale și pachete, adică despre „limba” rețelei. Dar ce este, fizic, un bit care călătorește? În stratul 1 al modelului OSI, biții devin **unde electromagnetice**: impulsuri electrice în cablurile de cupru, unde radio în aer sau impulsuri de lumină în fibra optică. Fiecare dintre aceste medii are avantajele, limitele și „trucurile” sale. În acest ultim capitol coborâm din nou la fizică, la fel cum am început cursul, cu tranzistorul din Sesiunea 1.
:::

### 7.1 Undele electromagnetice — Purtătorii de biți

Undele radio, microundele, lumina vizibilă și razele X sunt toate **unde electromagnetice**. Diferă doar prin **frecvență** (câte oscilații pe secundă au, măsurate în Hz) și, invers, prin **lungimea de undă**.

- **Regula fundamentală a transmisiei fără fir:**
  - **Frecvențele joase** (sute de MHz) au lungimi de undă mari, **ajung departe** și **trec prin pereți**, dar pot transporta **mai puține date**.
  - **Frecvențele înalte** (zeci de GHz) pot transporta **foarte multe date**, dar **ajung aproape** și sunt **blocate ușor** de pereți, frunze, ploaie și chiar de corpul uman.
- **Modularea:** Biții sunt „imprimați” pe undă prin modificarea amplitudinii, a frecvenței sau a fazei ei. Tehnicile moderne (de exemplu, **QAM**) combină amplitudinea și faza pentru a transmite mai mulți biți simultan: Wi-Fi 6 folosește 1024-QAM, adică 10 biți pe simbol.
- **Spectrul este o resursă limitată:** Frecvențele radio sunt alocate de stat (în România, de **ANCOM**) și sunt scoase la licitație. Operatorii de telefonie mobilă plătesc sume uriașe pentru dreptul de a folosi anumite benzi.

![Fig. 14 — Spectrul transmisiilor fără fir](/images/sessions/it-made-easy/s7/fig14_wireless_spectrum.png)
<span class="image-caption">**Fig. 14** — Unde se află Wi-Fi-ul, 4G, 5G și fibra optică pe spectrul electromagnetic:</span>

- **Axa orizontală:** Frecvența, pe o scară logaritmică, de la sute de MHz la sute de THz.
- **Benzile mobile:** 4G/5G low-band (700–900 MHz), 5G mid-band (3,5 GHz), 5G mmWave (24–40 GHz).
- **Benzile Wi-Fi:** 2,4 GHz, 5 GHz și 6 GHz.
- **Fibra optică:** Lumina infraroșie, în jurul a 193 THz (lungimea de undă de 1550 nm).
- **Compromisul:** Spre stânga, rază mare de acoperire și penetrare bună; spre dreapta, capacitate mare de date, dar rază mică.

### 7.2 Wi-Fi — Rețeaua locală fără fir

**Wi-Fi** este numele comercial al familiei de standarde **IEEE 802.11**, apărute în 1997.

- **Generațiile Wi-Fi:**
  - **Wi-Fi 4 (802.11n, 2009):** Benzile de 2,4 și 5 GHz; până la ~600 Mbps.
  - **Wi-Fi 5 (802.11ac, 2014):** Doar 5 GHz; până la câțiva Gbps.
  - **Wi-Fi 6 / 6E (802.11ax, 2019 / 2021):** Eficiență mult mai bună în locurile aglomerate (aeroporturi, stadioane, birouri); 6E adaugă banda nouă de 6 GHz.
  - **Wi-Fi 7 (802.11be, 2024):** Folosește simultan mai multe benzi (*Multi-Link Operation*) și canale foarte largi; viteze teoretice de peste 40 Gbps.
- **Benzile, în practică:**
  - **2,4 GHz:** Rază mare, trece bine prin pereți, dar este **aglomerată** (o folosesc și cuptoarele cu microunde, dispozitivele Bluetooth și rețelele tuturor vecinilor) și oferă doar 3 canale care nu se suprapun.
  - **5 GHz și 6 GHz:** Viteze mult mai mari și mai multe canale libere, dar rază mai mică.
- **Mediul partajat:** Spre deosebire de un cablu, aerul este **comun**. Toate dispozitivele conectate la același router (și routerele vecinilor de pe același canal) își împart timpul de emisie. De aceea, viteza Wi-Fi scade mult într-un bloc cu zeci de rețele.
- **Securitatea:** Rețelele Wi-Fi moderne folosesc criptarea **WPA2** sau, mai nou, **WPA3**. O rețea Wi-Fi publică, fără parolă, nu criptează traficul dintre dispozitiv și router (de aici importanța HTTPS și a VPN-ului din Capitolul 6).

![Foto 8 — Hedy Lamarr](/images/sessions/it-made-easy/photos/s7_lamarr.jpg)
<span class="image-caption">**Foto 8** — Actrița Hedy Lamarr, într-o fotografie publicitară MGM din 1940. În 1942, împreună cu compozitorul George Antheil, a patentat un sistem de „salt de frecvență” (frequency hopping), gândit pentru a împiedica bruierea torpilelor ghidate radio. Principiul stă astăzi la baza unor tehnologii precum Bluetooth și a influențat dezvoltarea Wi-Fi. Sursa: MGM, Wikimedia Commons, domeniu public.</span>

### 7.3 Rețelele mobile — De la 1G la 5G

O rețea mobilă împarte teritoriul în **celule**, fiecare deservită de o **stație de bază** (antena pe care o vezi pe stâlpi și pe acoperișurile blocurilor). Când te deplasezi, telefonul trece automat de la o celulă la alta (*handover*), fără să întrerupă apelul.

- **1G (anii '80):** Apeluri vocale analogice, fără criptare.
- **2G (anii '90, GSM):** Apeluri digitale și **SMS-ul**. În România, primele rețele GSM au fost lansate în 1997.
- **3G (anii 2000):** Internet mobil util pentru prima dată.
- **4G / LTE (anii 2010):** Internet mobil de bandă largă; streaming video, apeluri video, aplicații în timp real.
- **5G (din 2019):** Trei mari promisiuni:
  - **Viteză foarte mare** (eMBB): până la câțiva Gbps, în condiții ideale.
  - **Latență foarte mică** (URLLC): sub 10 ms, cu ținta de ~1 ms, pentru mașini autonome, chirurgie de la distanță sau automatizări industriale.
  - **Conectivitate masivă** (mMTC): până la un milion de dispozitive pe kilometru pătrat, pentru senzorii din „Internetul Lucrurilor” (IoT).
- **Benzile 5G:** **Low-band** (sub 1 GHz: acoperire mare, viteză moderată), **mid-band** (în jur de 3,5 GHz: echilibrul ideal, cea mai folosită bandă în Europa) și **mmWave** (unde milimetrice, 24–40 GHz: viteze extreme, dar acoperire de doar câteva sute de metri și blocată chiar și de o mână pusă peste telefon).

![Foto 9 — Antene de telefonie mobilă](/images/sessions/it-made-easy/photos/s7_cell_antenna.jpg)
<span class="image-caption">**Foto 9** — Antene de telefonie mobilă montate pe un acoperiș. Fiecare panou acoperă un sector al celulei, iar împreună deservesc toate telefoanele din zonă. Sursa: Mnalis, Wikimedia Commons, licență CC BY-SA 4.0.</span>

### 7.4 Fibra optică — Datele cu viteza luminii

Fibra optică transportă datele sub formă de **impulsuri de lumină** printr-un fir de sticlă extrem de pură, cu diametrul de aproximativ **125 de micrometri** (puțin mai gros decât un fir de păr).

- **Reflexia internă totală:** Fibra are un **miez** (*core*) și un **înveliș** (*cladding*) din sticle cu indici de refracție ușor diferiți. Când lumina lovește granița dintre ele sub un unghi suficient de mic, se reflectă complet înapoi în miez și înaintează „în zig-zag” pe zeci de kilometri, fără să scape din fibră.
- **Tipurile de fibră:**
  - **Multimod:** Miez mai gros (50–62,5 µm), lumina urmează mai multe trasee. Ieftină, folosită pe distanțe scurte (în interiorul clădirilor și al centrelor de date).
  - **Monomod (single-mode):** Miez foarte subțire (~9 µm), lumina urmează un singur traseu. Folosită pe distanțe lungi, inclusiv în cablurile submarine.
- **De ce este fibra superioară cuprului?**
  - **Lățime de bandă uriașă:** Prin tehnica **WDM** (*Wavelength Division Multiplexing*), aceeași fibră transportă simultan zeci de „culori” (lungimi de undă) diferite de lumină, fiecare fiind un canal separat de date.
  - **Atenuare foarte mică:** Semnalul parcurge zeci de kilometri fără amplificare, față de ~100 de metri pentru un cablu Ethernet de cupru.
  - **Imunitate la interferențe electromagnetice:** Lumina nu este afectată de motoare electrice, fulgere sau cabluri de curent din apropiere.
- **FTTH (Fiber To The Home):** Fibra ajunge direct în apartament. România are una dintre cele mai bune rețele de acest tip din Europa și se află constant printre țările cu cele mai mari viteze medii ale internetului fix din lume.
- **Recunoașterea:** Fizicianul **Charles K. Kao** a primit **Premiul Nobel pentru Fizică în 2009** pentru descoperirile care au făcut posibilă comunicarea prin fibră optică pe distanțe lungi.

![Fig. 15 — Reflexia internă totală în fibra optică](/images/sessions/it-made-easy/s7/fig15_fiber_tir.png)
<span class="image-caption">**Fig. 15** — Cum „ține” fibra lumina în interior:</span>

- **Miezul (centru):** Sticlă cu indice de refracție mai mare, prin care circulă lumina.
- **Învelișul (cladding):** Sticlă cu indice de refracție puțin mai mic, care înconjoară miezul.
- **Raza de lumină:** Lovește granița miez–înveliș sub un unghi mic și este reflectată complet înapoi în miez, de mii de ori pe fiecare metru de fibră.
- **Stratul de protecție:** Un înveliș de plastic protejează fibra fragilă de sticlă.

![Foto 10 — Lumina în fibra optică](/images/sessions/it-made-easy/photos/s7_fiber.jpg)
<span class="image-caption">**Foto 10** — Propagarea unei raze de lumină verde prin miezul unei fibre optice, într-o demonstrație de laborator. Lumina rămâne „prinsă” în interior datorită reflexiei interne totale. Sursa: AZToshkov, Wikimedia Commons, licență CC BY-SA 3.0.</span>

::: tip 💡 Analogia QualiAdept: „Vorbitul în parc, vorbitul la radio și lanterna în furtun”
- **Wi-Fi-ul** este ca o **conversație într-un parc aglomerat**: funcționează bine de la câțiva metri, dar cu cât sunt mai multe grupuri care vorbesc în jur (rețelele vecinilor), cu atât trebuie să vorbești mai tare și mai rar, iar ceilalți te înțeleg tot mai greu. Banda de 2,4 GHz este vocea gravă care se aude și în camera alăturată; banda de 5 GHz este vocea ascuțită, mai clară, dar care nu trece de ușă.
- **Rețeaua mobilă** este ca o **rețea de posturi de radio** care acoperă fiecare câte un cartier. Când te muți dintr-un cartier în altul, radioul tău trece singur pe postul local, fără să rămâi fără semnal.
- **Fibra optică** este ca o **lanternă îndreptată într-un furtun lung, cu interiorul acoperit de oglinzi**: lumina nu are pe unde să scape, ajunge la celălalt capăt aproape la fel de puternică, iar dacă folosești simultan lanterne de culori diferite, poți trimite zeci de mesaje deodată prin același furtun.
:::

::: warning 🕵️ Ochiul de Tester: Rețeaua mobilă nu este o rețea de birou
- **Tranzițiile de rețea:** Ce se întâmplă cu aplicația ta mobilă când utilizatorul iese din casă și telefonul trece de pe Wi-Fi pe 4G/5G în mijlocul unei descărcări sau al unei plăți? Adresa IP a telefonului se schimbă, iar conexiunile TCP deschise se pot rupe. O aplicație robustă reia operația automat; una fragilă afișează o eroare sau, mai rău, rămâne blocată.
- **Modul avion și zonele fără semnal:** Testează aplicația în modul avion, în lift sau în metrou. Ce vede utilizatorul? Datele introduse sunt păstrate până când revine semnalul?
- **Latența mobilă:** Chiar și pe 5G, latența reală într-un oraș aglomerat poate fi de zeci de milisecunde, cu variații mari (jitter). Testează funcționalitățile sensibile la timp (chat, notificări în timp real, licitații) și în aceste condiții.
- **Consumul de date și de baterie:** Pe o conexiune mobilă, fiecare megabyte contează. O aplicație care descarcă imagini de 5 MB pentru miniaturi de 100 × 100 pixeli este un bug de performanță și de experiență a utilizatorului, chiar dacă „funcționează”.
- **Instrumentele:** Simulatoarele Android și iOS permit simularea unor rețele lente sau instabile. Pentru teste realiste, fermele de dispozitive (Sesiunea 4) oferă telefoane reale, conectate la rețele mobile reale, din diferite țări.
:::

::: info 🧪 Exercițiu de reflexie
Instalează pe telefon o aplicație de testare a vitezei (ex: Speedtest by Ookla) și rulează testul în trei situații: lângă routerul Wi-Fi, în cea mai îndepărtată cameră a locuinței și pe rețeaua mobilă (Wi-Fi oprit). Notează pentru fiecare: viteza de descărcare, viteza de încărcare și latența (*ping*). Ce valoare se schimbă cel mai mult? Cum explici rezultatele folosind regula frecvențelor din secțiunea 7.1?
:::

---

## Capitolul Bonus: Momente în care Internetul s-a blocat 🌍

### 1. „LO”: Primul mesaj din istoria Internetului (ARPANET, 1969)

Pe **29 octombrie 1969**, în jurul orei 22:30, studentul **Charley Kline**, din laboratorul profesorului **Leonard Kleinrock** de la UCLA, a încercat să se conecteze de la distanță la un calculator aflat la Stanford Research Institute, la aproximativ 500 de kilometri distanță. Planul era simplu: să tasteze comanda `LOGIN`, literă cu literă, în timp ce colegul său de la SRI, Bill Duvall, confirma la telefon fiecare literă primită.

- Kline a tastat **„L”**. „Ai primit L?” „Da, am primit L!”
- A tastat **„O”**. „Ai primit O?” „Da, am primit O!”
- A tastat **„G”**... și sistemul de la SRI s-a **blocat**.

Primul mesaj transmis vreodată prin rețeaua care avea să devină Internetul a fost, așadar, **„LO”**, ca în expresia engleză „*Lo and behold!*” („Iată!”). Aproximativ o oră mai târziu, după o mică corectură, conexiunea completă a funcționat.

- **Lecția:** Chiar și primul test din istoria Internetului a găsit un bug. Testarea pas cu pas, cu confirmarea fiecărui rezultat intermediar, a permis identificarea exactă a momentului în care sistemul a cedat.

### 2. Armata de camere de supraveghere (Mirai și atacul asupra Dyn, 2016)

Pe **21 octombrie 2016**, milioane de utilizatori din Statele Unite și Europa nu au mai putut accesa, timp de câteva ore, site-uri precum **Twitter, Netflix, Reddit, GitHub, Spotify** sau **Amazon**.

- **Ținta:** Serverele nu erau ale acestor companii, ci ale furnizorului de servicii DNS **Dyn**, pe care toate le foloseau. Fără DNS (Capitolul 3), browserele pur și simplu nu mai puteau afla adresele IP ale site-urilor, deși serverele lor funcționau perfect.
- **Arma:** Un botnet numit **Mirai**, format din peste o sută de mii de dispozitive **IoT** infectate: camere de supraveghere conectate la Internet, înregistratoare video, routere de acasă. Mirai le găsea scanând Internetul și încercând să se autentifice cu o listă de doar câteva zeci de combinații de nume de utilizator și parole **implicite, setate din fabrică** (de tipul `admin/admin` sau `root/12345`), pe care proprietarii nu le schimbaseră niciodată.
- **Amploarea:** Atacul a combinat valuri succesive de trafic DNS, cu un volum estimat la peste 1 Tbps în anumite momente.
- **Autorii:** Investigația FBI a arătat că Mirai fusese creat de trei tineri americani, pentru a ataca inițial servere ale jocului Minecraft. Codul sursă fusese publicat online cu câteva săptămâni înainte, iar alți atacatori l-au refolosit.
- **Lecția:** Securitatea unui sistem depinde și de cea mai slabă verigă din jurul lui. O cameră ieftină, cu parola din fabrică, poate contribui la blocarea unor servicii folosite de milioane de oameni. Astăzi, legislația începe să impună reguli clare: în Regatul Unit, din 2024, este interzisă vânzarea dispozitivelor conectate cu parole implicite identice, iar Uniunea Europeană a adoptat *Cyber Resilience Act*, care cere ca produsele digitale să fie sigure „din fabrică”.

### 3. Ziua în care Facebook s-a șters de pe hartă (2021)

Pe **4 octombrie 2021**, **Facebook, Instagram, WhatsApp și Messenger** au devenit complet inaccesibile în întreaga lume, timp de aproximativ **șase ore**. Peste trei miliarde de utilizatori au fost afectați.

- **Cauza:** În timpul unei operații de mentenanță de rutină, o comandă menită să evalueze capacitatea rețelei interne (*backbone*-ul care leagă centrele de date ale companiei) a deconectat, din greșeală, **toate** aceste legături. Un instrument automat de verificare, care ar fi trebuit să blocheze comanda periculoasă, avea el însuși un bug și nu a oprit-o.
- **Efectul de domino:** Serverele DNS ale Facebook erau programate ca, în cazul în care nu mai pot comunica cu centrele de date, să își retragă **anunțurile BGP** (Capitolul 4) de pe Internet, ca măsură de siguranță. Exact asta au făcut. Practic, rutele către serverele Facebook au **dispărut de pe „harta” Internetului**: restul lumii nu mai știa cum să ajungă la ele.
- **De ce a durat atât de mult:** Inginerii nu se mai puteau conecta de la distanță la echipamente, pentru că instrumentele lor interne depindeau de aceeași rețea căzută. A fost nevoie ca echipe să ajungă **fizic** în centrele de date, unde sistemele de securitate și accesul controlat au îngreunat suplimentar intervenția.
- **Lecția:** Sistemele de monitorizare, de acces și de recuperare nu ar trebui să depindă de sistemul pe care îl protejează. Iar instrumentele de verificare automată (inclusiv testele automate!) trebuie și ele testate: un „paznic” cu un bug oferă o falsă siguranță, mai periculoasă decât lipsa lui.

![Foto 11 — Tim Berners-Lee](/images/sessions/it-made-easy/photos/s7_berners_lee.jpg)
<span class="image-caption">**Foto 11** — Tim Berners-Lee, inventatorul World Wide Web-ului, într-o discuție din 2016. Web-ul, construit de el peste Internetul deja existent, a transformat o rețea a cercetătorilor într-o rețea a întregii planete. Sursa: Internet Archive, Wikimedia Commons, domeniu public.</span>

::: tip 💡 Analogia QualiAdept: „Orașul cu un singur pod”
Imaginează-ți un oraș uriaș, cu milioane de case și magazine, legat de restul lumii prin poduri. Internetul a fost construit astfel încât să existe **mereu un alt pod** pe care să poți ocoli un pod prăbușit. Dar cele trei povești de mai sus arată că, uneori, toată lumea ajunge să depindă, fără să-și dea seama, de **un singur pod**: un singur calculator care se blochează la litera „G”, un singur furnizor de DNS sau o singură companie care își șterge singură drumurile de pe hartă. Munca testerului este să găsească aceste poduri unice înainte ca ele să se prăbușească.
:::

::: warning 🕵️ Ochiul de Tester: Ce învățăm din aceste incidente
- **Identifică dependențele externe:** Aplicația ta depinde de un furnizor DNS, de un CDN, de un serviciu de plăți sau de un API extern. Ce se întâmplă dacă unul dintre ele devine indisponibil? Aplicația afișează un mesaj clar sau se blochează complet? Acest tip de testare (*resilience testing* / *chaos engineering*) este astăzi o practică standard la companiile mari.
- **Testează configurațiile, nu doar codul:** La fel ca în cazul CrowdStrike (Sesiunea 4), incidentul Facebook a pornit de la o comandă de configurare, nu de la o modificare a codului aplicației.
- **Verifică parolele implicite:** Orice produs care se livrează cu un cont de administrator ar trebui să forțeze schimbarea parolei la prima utilizare. Este un caz de test simplu și extrem de important.
- **Testează pas cu pas, cu confirmări:** Lecția din 1969 este valabilă și astăzi: când un test de integrare complex eșuează, verifică fiecare pas intermediar, în ordine, pentru a găsi exact punctul în care s-a rupt lanțul.
:::

::: info 🧪 Exercițiu de reflexie
Gândește-te la aplicațiile pe care le folosești zilnic. Câte dintre ele depind, probabil, de același furnizor de cloud sau de același serviciu de autentificare (de exemplu, „Login with Google”)? Dacă acel serviciu ar fi indisponibil timp de șase ore, ce ai mai putea face și ce nu? Cum ai scrie un plan de test pentru a verifica comportamentul unei aplicații atunci când o dependență externă nu răspunde?
:::


<InteractiveChallenge id="it-s7-3" />
