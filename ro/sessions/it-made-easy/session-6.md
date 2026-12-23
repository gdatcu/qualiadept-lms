# Sesiunea 6: Grafică, Periferice și Interfață

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/it-made-easy/session-6.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
</div>

---

## Capitolul 1: GPU vs. CPU — De ce avem nevoie de calcul masiv paralel? 🎮

::: info 🧠 Perspectivă
În Sesiunea 1 am văzut că procesorul (CPU) este un geniu al execuției secvențiale: aduce o instrucțiune, o decodifică, o execută, apoi trece la următoarea, de miliarde de ori pe secundă. În Sesiunea 5 am văzut cum codul nostru ajunge, prin compilatoare și mașini virtuale, exact în acest șir de instrucțiuni. Dar ce se întâmplă atunci când sarcina nu este „un lucru foarte complicat”, ci „același lucru simplu, repetat de milioane de ori, chiar acum”? Un ecran Full HD are peste **două milioane de pixeli**, iar fiecare trebuie recalculat de 60, 144 sau chiar 240 de ori pe secundă. Pentru această muncă, CPU-ul are nevoie de un partener specializat: **Procesorul Grafic (GPU — Graphics Processing Unit)**.
:::

### 1.1 Două filozofii de proiectare: puțini genii vs. o armată de muncitori

CPU-ul și GPU-ul sunt construite din aceiași tranzistori de siliciu (Sesiunea 1), dar sunt organizate după filozofii complet diferite:

- **CPU-ul este optimizat pentru latență mică:** Are puține nuclee (de obicei între 4 și 24 într-un calculator personal), dar fiecare nucleu este extrem de puternic. Are memorie Cache mare (Sesiunea 2), predicție de ramificații, execuție în afara ordinii și poate executa orice tip de cod, oricât de complicat, cu decizii `if/else` la fiecare pas. Obiectivul lui: **să termine o singură sarcină cât mai repede**.
- **GPU-ul este optimizat pentru debit mare (throughput):** Are **mii** de nuclee mici și simple (o placă video modernă de top, precum NVIDIA GeForce RTX 4090, are peste 16.000 de nuclee CUDA). Fiecare nucleu în parte este mult mai lent și mai „naiv” decât un nucleu de CPU. Obiectivul GPU-ului: **să termine cât mai multe sarcini simple în același timp**.
- **Modelul SIMD / SIMT:** GPU-urile execută aceeași instrucțiune pe un grup întreg de date simultan (**SIMD** — *Single Instruction, Multiple Data*, sau varianta NVIDIA, **SIMT** — *Single Instruction, Multiple Threads*). Instrucțiunea „înmulțește culoarea cu 0,8 pentru a o întuneca” este aplicată deodată pe 32 sau 64 de pixeli diferiți.

![Fig. 1 — Arhitectura CPU vs. GPU](/images/sessions/it-made-easy/s6/fig01_cpu_vs_gpu.png)
<span class="image-caption">**Fig. 1** — Arhitectura CPU vs. GPU: unde se duc tranzistorii:</span>

- **CPU (stânga):** Câteva nuclee mari, fiecare cu propria Unitate de Control complexă și cu un Cache generos. Mulți tranzistori sunt dedicați „inteligenței” (predicție, reordonare), nu calculului brut.
- **GPU (dreapta):** Mii de unități de calcul mici, grupate în blocuri (*Streaming Multiprocessors* la NVIDIA, *Compute Units* la AMD). Fiecare grup împarte o singură unitate de control.
- **Memoria:** CPU-ul folosește RAM-ul sistemului (DDR5); GPU-ul are propria memorie video, foarte rapidă (**VRAM**, de tip GDDR6/GDDR7 sau HBM), cu o lățime de bandă de câteva ori mai mare.
- **Regula:** CPU = puțini muncitori foarte deștepți; GPU = o armată de muncitori simpli care lucrează în perfectă sincronizare.

### 1.2 De ce iubește grafica paralelismul

Să facem un calcul simplu. Un ecran Full HD are 1920 × 1080 = **2.073.600 de pixeli**. Dacă jocul sau aplicația rulează la 60 de cadre pe secundă, trebuie calculate peste **124 de milioane de pixeli pe secundă**. La o rezoluție 4K și 120 Hz, ajungem la aproape **un miliard de pixeli pe secundă**, fiecare necesitând zeci sau sute de operații matematice (lumină, umbră, textură, transparență).

Vestea bună: **culoarea unui pixel nu depinde, de regulă, de culoarea pixelului vecin**. Pixelul din colțul stânga-sus poate fi calculat în același timp cu cel din colțul dreapta-jos. Problemele de acest tip, care pot fi împărțite în mii de bucăți independente, se numesc în informatică **„jenant de paralele” (embarrassingly parallel)** și sunt terenul ideal pentru un GPU.

![Fig. 2 — Cum împarte GPU-ul munca pe un cadru](/images/sessions/it-made-easy/s6/fig02_gpu_tiles.png)
<span class="image-caption">**Fig. 2** — Cum împarte GPU-ul calculul unui cadru între nucleele sale:</span>

- **Cadrul (stânga):** Imaginea finală de 1920 × 1080 pixeli este împărțită în blocuri mici (*tiles*).
- **Distribuirea:** Fiecare bloc este trimis unui grup de nuclee, care calculează în paralel culoarea tuturor pixelilor din el.
- **CPU-ul, în comparație:** Ar trebui să parcurgă cele peste două milioane de pixeli rând cu rând, cu doar câteva nuclee disponibile.
- **Rezultatul:** Ce i-ar lua CPU-ului zeci de milisecunde, GPU-ul termină în câteva milisecunde, încadrându-se în bugetul de timp al unui cadru.

### 1.3 Scurtă istorie: de la acceleratoare grafice la inteligență artificială

- **Anii '80–'90:** Primele plăci video doar „afișau” imaginea pe care o calcula CPU-ul. Apoi au apărut **acceleratoarele 3D** (ex: 3dfx Voodoo, 1996), care preluau o parte din calculele pentru jocuri.
- **1999 — Primul „GPU”:** NVIDIA lansează **GeForce 256** și îl promovează drept „primul GPU din lume”, deoarece prelua de la CPU și calculele de geometrie și iluminare (*Transform & Lighting*).
- **2007 — GPU-ul devine programabil pentru orice:** NVIDIA lansează **CUDA**, o platformă care le permite programatorilor să folosească nucleele GPU-ului nu doar pentru grafică, ci pentru orice calcul paralel: simulări științifice, prognoze meteo, analiză financiară.
- **2012 — Explozia inteligenței artificiale:** Rețeaua neuronală **AlexNet** câștigă detașat competiția de recunoaștere a imaginilor ImageNet. A fost antrenată pe doar **două plăci video** NVIDIA GTX 580. Din acel moment, GPU-ul devine motorul revoluției AI (vom reveni la acest subiect în Sesiunea 8). Antrenarea unei rețele neuronale înseamnă, în esență, miliarde de înmulțiri de matrici — exact munca pentru care GPU-ul a fost construit.

![Foto 1 — Placă video modernă](/images/sessions/it-made-easy/photos/s6_gpu_rtx.jpg)
<span class="image-caption">**Foto 1** — O placă video modernă (NVIDIA GeForce RTX 5060 Ti). Sub ventilatoare se află cipul GPU, cu mii de nuclee, și memoria video GDDR7; placa se conectează la placa de bază prin slotul PCIe (Sesiunea 2). Sursa: FreeMediaKid!, Wikimedia Commons, licență CC BY-SA 4.0.</span>

### 1.4 GPU integrat vs. GPU dedicat

- **GPU integrat (iGPU):** Se află pe același cip cu procesorul (ex: Intel Iris Xe, AMD Radeon Graphics, GPU-ul din cipurile Apple M). Folosește o parte din memoria RAM a sistemului. Consumă puțin și este suficient pentru birou, browser, video și jocuri ușoare.
- **GPU dedicat (placă video):** O placă separată, cu propriul cip, propria memorie VRAM și propriul sistem de răcire. Consumă mult mai mult (o placă de top poate depăși 400 W), dar oferă de zeci de ori mai multă putere de calcul.
- **Driverul GPU:** Ca orice periferic (Sesiunea 4), GPU-ul are nevoie de un driver. Driverele plăcilor video sunt printre cele mai complexe programe de pe un calculator și sunt actualizate frecvent, uneori special pentru un joc nou.

::: tip 💡 Analogia QualiAdept: „Profesorii de matematică și coregrafia de pe stadion”
Imaginează-ți că trebuie să afișezi un mesaj uriaș, colorat, pe tribuna unui stadion.

- **Varianta CPU:** Angajezi **opt profesori de matematică**, cei mai buni din țară. Fiecare poate rezolva orice problemă, oricât de grea. Dar dacă le ceri să coloreze, unul câte unul, cele 50.000 de scaune ale stadionului, vor termina mâine dimineață.
- **Varianta GPU:** Le dai celor **50.000 de spectatori** câte un cartonaș colorat și un singur ordin, transmis simultan tuturor: „Ridicați cartonașul!”. Niciunul dintre spectatori nu este un geniu, dar în **o secundă** pe tribună apare o imagine perfectă. Fiecare spectator este un pixel, iar coregrafia sincronizată este un GPU.

Dar dacă problema este „Calculează traiectoria unei rachete spre Lună”, cei 50.000 de spectatori nu te pot ajuta. Ai nevoie de profesori. De aceea, un calculator modern are nevoie de ambele.
:::

::: warning 🕵️ Ochiul de Tester: Același cod, imagini diferite
Pentru un tester, GPU-ul este o sursă de variații pe care mulți nu le iau în calcul:

- **Testele vizuale (Visual Regression Testing):** Instrumente precum Playwright (`toHaveScreenshot()`), Percy sau Applitools compară capturi de ecran pixel cu pixel. Dar același browser, pe GPU-uri diferite sau cu drivere diferite, poate produce imagini cu diferențe minuscule de culoare la marginile textului (*anti-aliasing*). Rezultatul: teste care pică fără ca aplicația să aibă vreun bug. Soluția: un **prag de toleranță** (ex: `maxDiffPixelRatio`) și rularea testelor vizuale mereu în același mediu (de obicei, un container Docker).
- **CI-ul nu are placă video:** Agenții de CI rulează de obicei fără GPU, iar browserul folosește **randare software** (CPU-ul simulează GPU-ul). Animațiile pot fi mai lente, iar aplicațiile care folosesc WebGL (hărți 3D, grafice complexe) se pot comporta diferit față de laptopul tău.
- **Accelerarea hardware:** Multe bug-uri grafice (ecrane negre, pâlpâiri, text neclar) apar doar când accelerarea hardware este activată sau doar cu anumite drivere. O întrebare de bază când primești un astfel de raport de la un client: „Ce placă video și ce versiune de driver aveți?”
:::

::: info 🧪 Exercițiu de reflexie
Deschide Google Chrome și scrie în bara de adrese `chrome://gpu`. Vei vedea ce placă video folosește browserul tău și ce funcționalități sunt accelerate hardware. Apoi deschide Task Manager → tab-ul *Performance* și caută secțiunea *GPU*. Pornește un videoclip pe YouTube la rezoluție maximă. Ce se întâmplă cu graficul GPU-ului? Dar cu cel al CPU-ului?
:::

---

## Capitolul 2: Anatomia unei Imagini pe Ecran — Pixeli, Framebuffer și Rata de Refresh 🖥️

::: info 🧠 Perspectivă
În Sesiunea 3 am aflat că o imagine digitală este o grilă de pixeli, iar fiecare pixel este descris de trei numere: cantitatea de Roșu, Verde și Albastru (RGB). Dar o imagine salvată pe disc este doar un fișier. Cum ajunge ea să lumineze, fizic, pe ecranul tău? Cine ține minte ce trebuie afișat, cât de des se reîmprospătează ecranul și de ce, uneori, imaginea pare „ruptă” în două? Să urmărim drumul ultimului kilometru: de la memoria GPU-ului până la lumina care îți intră în ochi.
:::

### 2.1 De la tubul catodic la OLED: cum produce un ecran lumina

- **CRT (Cathode Ray Tube — Tubul catodic):** Primele televizoare și monitoare foloseau un tub de sticlă în care un **fascicul de electroni** „mătura” ecranul linie cu linie, de sus în jos, aprinzând puncte de fosfor. Această mișcare de baleiaj, repetată de zeci de ori pe secundă, a dat naștere conceptului de **rată de reîmprospătare (refresh rate)**, valabil și astăzi.
- **LCD (Liquid Crystal Display):** În spatele ecranului se află o sursă de lumină albă permanentă (*backlight*, astăzi de obicei LED). În fața ei, milioane de **cristale lichide** se rotesc sub acțiunea unei tensiuni electrice și lasă să treacă mai multă sau mai puțină lumină, ca niște jaluzele microscopice. Filtre colorate transformă lumina albă în roșu, verde și albastru.
- **OLED (Organic LED):** Fiecare subpixel își produce **singur** lumina. Când un pixel trebuie să fie negru, pur și simplu se stinge complet. De aici vin contrastul „infinit” și negrul perfect al ecranelor OLED de pe telefoanele moderne.

![Foto 2 — Vladimir Zworykin și tubul catodic](/images/sessions/it-made-easy/photos/s6_zworykin_crt.jpg)
<span class="image-caption">**Foto 2** — Inginerul Vladimir Zworykin prezentând, în 1929, noul tub catodic (kinescop) destinat recepției de televiziune. Același principiu, al unui fascicul de electroni care baleiază ecranul linie cu linie, a dominat monitoarele timp de peste 70 de ani. Sursa: The New York Times, 1929, Wikimedia Commons, domeniu public.</span>

### 2.2 Pixelul și subpixelii

Dacă te uiți cu o lupă la un ecran, vei descoperi că un „pixel” nu este un punct colorat, ci un grup de **trei subpixeli**: unul roșu, unul verde și unul albastru.

- **Amestecul aditiv:** Ochiul nostru nu poate distinge subpixelii, care sunt prea mici, așa că îi „amestecă” într-o singură culoare. Roșu + Verde aprinși la maximum = galben. Toți trei la maximum = alb.
- **Adâncimea de culoare:** În mod obișnuit, fiecare subpixel primește o valoare pe **8 biți** (de la 0 la 255, amintește-ți de Sesiunea 3). 3 subpixeli × 8 biți = **24 de biți** pe pixel, adică 2<sup>24</sup> = **16.777.216 culori posibile**. Ecranele HDR folosesc 10 biți pe canal, adică peste un miliard de culori.
- **Densitatea pixelilor (PPI — Pixels Per Inch):** Același număr de pixeli pe un ecran mai mic înseamnă o imagine mai clară. Un monitor Full HD de 24 de inch are aproximativ 92 PPI, iar un telefon modern depășește adesea 400 PPI.

![Foto 3 — Subpixelii unui ecran LCD](/images/sessions/it-made-easy/photos/s6_lcd_subpixels.jpg)
<span class="image-caption">**Foto 3** — Fotografie macro a unui ecran LCD de laptop care afișează un curcubeu. În pătratul central, mărit, se văd subpixelii roșii, verzi și albaștri: ochiul îi amestecă și percepe culori continue. Sursa: Politelyinsulting, Wikimedia Commons, licență CC BY-SA 3.0.</span>

### 2.3 Framebuffer-ul — „Fotografia” din memorie

GPU-ul nu desenează direct pe ecran. El „pictează” imaginea completă într-o zonă dedicată din memoria video, numită **Framebuffer** (tamponul de cadru). Ecranul citește apoi această zonă și afișează ce găsește acolo.

- **Cât spațiu ocupă un cadru?** Să calculăm pentru un ecran Full HD, cu 4 octeți pe pixel (Roșu, Verde, Albastru + un canal suplimentar, *Alpha*, pentru transparență):
  - 1920 × 1080 × 4 octeți = **8.294.400 octeți ≈ 8,3 MB** pentru un singur cadru.
  - La 4K (3840 × 2160): **≈ 33,2 MB** pentru un singur cadru.
  - La 60 de cadre pe secundă, prin cablul monitorului trec, în 4K, aproximativ **2 GB de date în fiecare secundă**. De aceea, cablurile HDMI 2.1 și DisplayPort sunt adevărate „autostrăzi” de date.
- **Double Buffering (Dublul tampon):** Dacă GPU-ul ar desena direct în framebuffer-ul citit de ecran, ai vedea imaginea construindu-se bucată cu bucată. Soluția: există **două** framebuffer-e:
  - **Front Buffer:** Imaginea complet terminată, afișată acum pe ecran.
  - **Back Buffer:** Imaginea următoare, la care GPU-ul lucrează „în culise”.
  - Când cadrul nou este gata, cele două buffere își schimbă rolurile instantaneu (operație numită **Swap** sau **Page Flip**). Multe sisteme folosesc chiar trei buffere (*Triple Buffering*), pentru ca GPU-ul să nu stea niciodată degeaba.

![Fig. 3 — Pixelul, subpixelii și framebuffer-ul](/images/sessions/it-made-easy/s6/fig03_pixel_framebuffer.png)
<span class="image-caption">**Fig. 3** — De la valorile din memorie la lumina de pe ecran:</span>

- **Framebuffer-ul (stânga):** O zonă din VRAM în care fiecare pixel ocupă 4 octeți: R, G, B și A.
- **Exemplul unui pixel:** Valorile (255, 140, 0) descriu un portocaliu intens.
- **Subpixelii (dreapta):** Pe ecran, acești octeți controlează intensitatea a trei subpixeli: roșul aprins la maximum, verdele la jumătate, albastrul stins.
- **Calculul de memorie:** 1920 × 1080 pixeli × 4 octeți ≈ 8,3 MB pentru un singur cadru Full HD.

### 2.4 Rata de refresh (Hz) vs. cadre pe secundă (FPS)

Doi termeni care sunt adesea confundați, dar măsoară lucruri diferite:

- **Rata de refresh (Hz):** De câte ori pe secundă **ecranul** își redesenează imaginea, citind framebuffer-ul. Un monitor de 60 Hz se reîmprospătează la fiecare **16,7 ms**, unul de 144 Hz la fiecare **6,9 ms**, iar unul de 240 Hz la fiecare **4,2 ms**.
- **Cadrele pe secundă (FPS — Frames Per Second):** Câte imagini noi reușește **GPU-ul** să producă într-o secundă. Depinde de complexitatea scenei și de puterea plăcii video.
- **Bugetul de timp al unui cadru:** Pentru o experiență fluidă la 60 FPS, întreaga muncă (logica aplicației pe CPU + desenarea pe GPU) trebuie să încapă în **16,7 milisecunde**. Dacă un cadru durează mai mult, apare o sacadare vizibilă (*stutter* sau *jank*).

### 2.5 Screen Tearing și V-Sync

Ce se întâmplă dacă GPU-ul face schimbul de buffere (Swap) exact în momentul în care ecranul este la jumătatea citirii imaginii?

- **Screen Tearing (Ruperea imaginii):** Partea de sus a ecranului afișează cadrul vechi, iar partea de jos cadrul nou. În scenele cu mișcare rapidă, imaginea pare „tăiată” orizontal.
- **V-Sync (Vertical Synchronization):** GPU-ul este obligat să aștepte ca ecranul să termine complet afișarea cadrului curent înainte de a face Swap. Tearing-ul dispare, dar dacă GPU-ul nu reușește să termine un cadru la timp, trebuie să aștepte următorul ciclu de refresh: imaginea „sare” de la 60 la 30 FPS și apare o mică întârziere (*input lag*).
- **VRR (Variable Refresh Rate — G-Sync, FreeSync):** Soluția modernă: nu mai așteaptă GPU-ul după ecran, ci **ecranul după GPU**. Monitorul își adaptează rata de refresh în timp real, în funcție de momentul în care un cadru nou este gata.

![Fig. 4 — Screen Tearing vs. V-Sync](/images/sessions/it-made-easy/s6/fig04_tearing_vsync.png)
<span class="image-caption">**Fig. 4** — Momentul schimbului de buffere: fără și cu sincronizare verticală:</span>

- **Axa de timp:** Liniile verticale marchează momentele de refresh ale unui monitor de 60 Hz (la fiecare 16,7 ms).
- **Fără V-Sync (sus):** GPU-ul face Swap imediat ce cadrul este gata, chiar în mijlocul unei citiri a ecranului. Rezultatul: o imagine compusă din două cadre, cu o „ruptură” orizontală.
- **Cu V-Sync (jos):** Swap-ul este amânat până la următorul refresh. Imaginea este mereu întreagă, dar un cadru întârziat rămâne pe ecran un ciclu în plus.

::: tip 💡 Analogia QualiAdept: „Pictorul cu două pânze”
Imaginează-ți un pictor care trebuie să prezinte unui public câte un tablou nou la fiecare câteva secunde.

- **Fără Double Buffering**, publicul s-ar uita peste umărul pictorului și ar vedea fiecare tușă de pensulă: un tablou neterminat, care se construiește sub ochii lor.
- **Cu Double Buffering**, pictorul are **două șevalete**. Publicul vede doar tabloul terminat de pe șevaletul din față (*Front Buffer*), în timp ce pictorul lucrează liniștit la următorul, pe șevaletul din spate (*Back Buffer*). Când a terminat, un asistent rotește cele două șevalete într-o clipă.
- **Screen Tearing** apare când asistentul rotește șevaletele exact în momentul în care publicul își plimbă privirea pe tablou: ochii văd jumătate din tabloul vechi și jumătate din cel nou.
- **V-Sync** este regula: „Asistentul are voie să rotească șevaletele doar când cortina se închide, între două priviri ale publicului.”
:::

::: warning 🕵️ Ochiul de Tester: Rezoluții, scalare și ecrane „ciudate”
Ecranul utilizatorului este una dintre cele mai variate variabile din testare:

- **Scalarea DPI în Windows (100%, 125%, 150%, 200%):** Pe laptopurile moderne, Windows mărește automat interfața. O aplicație desktop sau un site testat doar la 100% poate avea, la 150%, text tăiat, butoane suprapuse sau imagini neclare.
- **Testarea responsive:** Un site trebuie să funcționeze pe ecrane de la 320 px (telefoane mici) până la 3840 px (monitoare 4K). În Playwright poți controla atât dimensiunea ferestrei (`viewport`), cât și densitatea pixelilor (`deviceScaleFactor`), pentru a simula un ecran „Retina” de telefon.
- **Animațiile și FPS-ul:** Dacă o animație sau o derulare nu este fluidă, deschide în Chrome DevTools tab-ul *Performance* și înregistrează interacțiunea. Cadrele care depășesc bugetul de 16,7 ms sunt marcate cu roșu și îți arată exact ce funcție de JavaScript a blocat afișarea.
- **Monitoarele multiple:** Ce se întâmplă cu fereastra aplicației tale dacă utilizatorul deconectează monitorul secundar pe care era deschisă? (Spoiler: în multe aplicații, fereastra „dispare” în afara ecranului vizibil.)
:::

::: info 🧪 Exercițiu de reflexie
Deschide pe calculatorul tău site-ul **testufo.com** (Blur Busters UFO Test). Pagina îți arată rata de refresh reală a monitorului și numărul de cadre pe care browserul le afișează pe secundă. Ce valori obții? Apoi apasă `Ctrl` + rotița mouse-ului pentru a modifica zoom-ul paginii la 150%. Cum crezi că se descurcă o aplicație care a fost testată doar la zoom 100%?
:::

---


<InteractiveChallenge id="it-s6-1" />

## Capitolul 3: Randare 3D, Shaders și Ray Tracing — Cum construim lumi virtuale 🫖

::: info 🧠 Perspectivă
Am văzut că GPU-ul pictează pixeli într-un framebuffer. Dar într-un joc video sau într-o aplicație de proiectare 3D, nu există o imagine gata făcută care să fie copiată pe ecran. Există doar o **descriere matematică** a unei lumi: coordonatele unor obiecte, poziția camerei, sursele de lumină, materialele. Cum transformă GPU-ul această descriere abstractă, de 60 de ori pe secundă, într-o imagine plată, cu umbre, reflexii și perspectivă? Procesul se numește **Randare (Rendering)**.
:::

### 3.1 Lumea virtuală este făcută din triunghiuri

În grafica 3D, orice obiect, de la o ceașcă de cafea la un personaj de joc, este reprezentat ca o „plasă” de forme geometrice simple, numită **Mesh**.

- **Vertex (Vârf):** Un punct din spațiul 3D, descris prin trei coordonate (X, Y, Z). Pe lângă poziție, un vertex poate păstra și alte informații: culoare, direcția suprafeței (*normala*) sau coordonatele unei texturi.
- **Triunghiul:** Trei vârfuri unite formează un triunghi, cea mai simplă suprafață plană posibilă. De ce triunghiuri? Pentru că trei puncte sunt întotdeauna în același plan: un triunghi nu poate fi niciodată „îndoit”, iar calculele pe el sunt simple și rapide.
- **Complexitatea:** Un personaj dintr-un joc modern poate avea zeci sau sute de mii de triunghiuri, iar o scenă completă, milioane.
- **Texturile:** Pentru ca un perete să arate ca o cărămidă, nu modelăm fiecare cărămidă. „Lipim” peste triunghiuri o imagine 2D (o **textură**), exact ca un tapet.

![Foto 4 — Ceainicul din Utah](/images/sessions/it-made-easy/photos/s6_utah_teapot.jpg)
<span class="image-caption">**Foto 4** — Ceainicul original din Utah, expus la Computer History Museum (California). În 1975, informaticianul Martin Newell l-a modelat matematic la Universitatea din Utah, iar modelul său a devenit cel mai faimos obiect de test din istoria graficii 3D, apărând inclusiv în filmul Toy Story. Sursa: The wub, Wikimedia Commons, licență CC BY-SA 4.0.</span>

### 3.2 Pipeline-ul grafic — Linia de asamblare a imaginii

Pentru a transforma o lume de triunghiuri într-o imagine, GPU-ul parcurge o succesiune fixă de etape, numită **Pipeline Grafic (Graphics Pipeline)**:

1. **Procesarea vârfurilor (Vertex Shader):** Fiecare vertex este mutat din coordonatele lui „din lume” în coordonatele ecranului. Aici se aplică perspectiva: obiectele îndepărtate devin mai mici, exact ca într-o fotografie. Operația înseamnă, matematic, înmulțiri de matrici, de milioane de ori pe cadru.
2. **Asamblarea primitivelor:** Vârfurile sunt grupate în triunghiuri. Triunghiurile aflate în afara câmpului vizual al camerei sunt eliminate (*Clipping* și *Culling*), pentru a nu irosi calcule.
3. **Rasterizarea:** Fiecare triunghi, acum plat, este „proiectat” pe grila de pixeli a ecranului. GPU-ul determină exact ce pixeli acoperă fiecare triunghi. Fiecare astfel de pixel candidat se numește **fragment**.
4. **Procesarea fragmentelor (Fragment / Pixel Shader):** Pentru fiecare fragment se calculează culoarea finală: culoarea texturii, cantitatea de lumină primită, umbrele, reflexiile. Este de obicei cea mai costisitoare etapă.
5. **Testul de adâncime (Z-Buffer) și compunerea:** Dacă două triunghiuri acoperă același pixel, care dintre ele este în față? GPU-ul păstrează pentru fiecare pixel distanța față de cameră într-un tampon special, numit **Z-Buffer** (sau *Depth Buffer*), și desenează doar fragmentul cel mai apropiat. Rezultatul final ajunge în framebuffer-ul din Capitolul 2.

![Fig. 5 — Pipeline-ul grafic](/images/sessions/it-made-easy/s6/fig05_graphics_pipeline.png)
<span class="image-caption">**Fig. 5** — Pipeline-ul grafic: de la vârfuri 3D la pixeli colorați:</span>

- **Intrarea:** Lista de vârfuri și triunghiuri a scenei (Mesh-uri), texturile și pozițiile luminilor.
- **Vertex Shader:** Transformă coordonatele 3D în coordonate de ecran (perspectiva).
- **Rasterizare:** Transformă fiecare triunghi într-un set de fragmente (pixeli candidați).
- **Fragment Shader:** Calculează culoarea fiecărui fragment (textură, lumină, umbră).
- **Z-Buffer:** Păstrează doar fragmentele cele mai apropiate de cameră.
- **Ieșirea:** Imaginea finală, scrisă în framebuffer.

### 3.3 Shaders — Programele care rulează pe GPU

Etapele 1 și 4 din pipeline nu sunt fixe: ele sunt **programabile**. Micile programe scrise de dezvoltatori pentru a controla aceste etape se numesc **Shaders**.

- **Limbaje speciale:** Shader-ele se scriu în limbaje dedicate, asemănătoare cu C: **GLSL** (pentru OpenGL și Vulkan), **HLSL** (pentru DirectX) sau **MSL** (pentru Metal, la Apple).
- **Compilarea, din nou:** Exact ca în Sesiunea 5, aceste programe sunt compilate. Driverul plăcii video le transformă în codul mașină specific acelui model de GPU. De aceea, la prima pornire a unui joc vezi adesea mesajul „*Compiling shaders...*”.
- **Paralelismul:** Același Fragment Shader rulează simultan pe mii de nuclee ale GPU-ului, câte o instanță pentru fiecare pixel.

Un exemplu foarte simplu de Fragment Shader (GLSL), care întunecă o imagine:

```glsl
uniform sampler2D textura;   // imaginea primită ca textură
in vec2 coordUV;             // poziția fragmentului pe textură
out vec4 culoareFinala;      // culoarea pixelului rezultat

void main() {
    vec4 culoare = texture(textura, coordUV);   // citește culoarea originală
    culoareFinala = vec4(culoare.rgb * 0.6, culoare.a);  // o întunecă cu 40%
}
```

Acest program de câteva linii va fi executat de peste două milioane de ori pentru fiecare cadru Full HD, câte o dată pentru fiecare pixel.

- **API-urile grafice:** Aplicațiile nu vorbesc direct cu GPU-ul, ci printr-un „contract” standard oferit de driver: **OpenGL** (1992), **DirectX** (Microsoft, 1995), **Metal** (Apple, 2014), **Vulkan** (2016) și, pentru browsere, **WebGL** și **WebGPU**.

### 3.4 Ray Tracing — Simularea fizică a luminii

Rasterizarea este extrem de rapidă, dar are o limită: ea „proiectează” triunghiurile pe ecran, fără să simuleze cu adevărat cum circulă lumina. Umbrele, reflexiile din oglinzi sau lumina care se reflectă de pe un perete colorat trebuie „mimate” prin trucuri ingenioase.

- **Ideea Ray Tracing-ului:** Pentru fiecare pixel al ecranului, „aruncăm” o rază imaginară din ochiul observatorului (camera), prin acel pixel, în lumea 3D.
  - Raza lovește un obiect? Calculăm culoarea acelui punct.
  - Din acel punct, aruncăm o nouă rază spre fiecare sursă de lumină. Dacă raza este blocată de un alt obiect, punctul este în **umbră**.
  - Dacă suprafața este lucioasă, aruncăm o rază **reflectată**. Dacă este transparentă (sticlă, apă), aruncăm o rază **refractată**.
- **Costul:** Pentru o singură imagine Full HD, cu câteva raze pe pixel, sunt necesare zeci sau sute de milioane de calcule de intersecție între raze și triunghiuri.
- **De la filme la jocuri:** Timp de decenii, ray tracing-ul a fost folosit doar pentru filme de animație și efecte speciale, unde un singur cadru putea fi calculat ore întregi. **Toy Story** (1995), primul lungmetraj realizat integral pe calculator, a avut nevoie de ferme întregi de calculatoare. În 2018, NVIDIA a introdus, cu seria GeForce RTX, nuclee dedicate (**RT Cores**), care au făcut posibil ray tracing-ul **în timp real** în jocuri.
- **Soluția modernă: Hibridul.** Jocurile actuale combină cele două tehnici: rasterizarea construiește rapid imaginea de bază, iar ray tracing-ul adaugă doar reflexiile, umbrele și iluminarea indirectă. Iar tehnici de inteligență artificială (NVIDIA DLSS, AMD FSR) „ghicesc” pixelii lipsă, pentru a recupera performanța.

![Fig. 6 — Rasterizare vs. Ray Tracing](/images/sessions/it-made-easy/s6/fig06_raster_vs_raytracing.png)
<span class="image-caption">**Fig. 6** — Două moduri de a construi aceeași imagine:</span>

- **Rasterizarea (stânga):** Triunghiurile scenei sunt proiectate pe planul ecranului, iar GPU-ul colorează pixelii acoperiți de fiecare triunghi. Direcția: de la obiecte spre ecran.
- **Ray Tracing (dreapta):** Din cameră pleacă o rază prin fiecare pixel. Raza lovește un obiect, de acolo se trimit raze spre lumină (pentru umbre) și raze reflectate. Direcția: de la ecran spre obiecte și spre lumină.
- **Compromisul:** Rasterizarea este rapidă, dar aproximativă; ray tracing-ul este fizic realist, dar mult mai costisitor.

::: tip 💡 Analogia QualiAdept: „Teatrul de umbre și indicatorul laser”
Imaginează-ți că trebuie să reproduci pe o pânză albă o scenă dintr-o cameră plină de obiecte.

- **Rasterizarea** este ca un **teatru de umbre** combinat cu un proiector de diapozitive: iei fiecare obiect pe rând, îl proiectezi pe pânză și colorezi zona pe care o acoperă. Dacă un obiect este în spatele altuia, îl acoperi. Rapid și eficient, dar pentru umbre sau reflexii în oglindă trebuie să desenezi „de mână”, cu trucuri.
- **Ray Tracing-ul** este ca și cum ai sta în locul spectatorului cu un **indicator laser** și ai ținti, pe rând, fiecare punct al pânzei. Urmărești unde ajunge raza în cameră, dacă acel punct „vede” becul din tavan sau dacă este ascuns în umbra dulapului, și dacă raza ricoșează dintr-o oglindă. Rezultatul este perfect realist, dar trebuie să repeți operația pentru fiecare dintre cele două milioane de puncte.
:::

::: warning 🕵️ Ochiul de Tester: Bug-urile grafice și testarea performanței
Testarea aplicațiilor 3D (jocuri, aplicații CAD, configuratoare de produse, hărți 3D) are propriul vocabular de bug-uri:

- **Z-Fighting:** Două suprafețe aflate exact la aceeași adâncime „se luptă” în Z-Buffer, iar pe ecran apare un model pâlpâitor, în dungi.
- **Clipping:** Personajul trece printr-un perete sau o parte a unui obiect intră în alt obiect.
- **Texture Pop-in:** Texturile de înaltă rezoluție apar cu întârziere, după ce obiectul este deja pe ecran (un semn că memoria video sau discul nu țin pasul).
- **Testarea performanței:** Media FPS-ului ascunde problemele. Un joc cu o medie de 60 FPS, dar cu câteva cadre de 100 ms, este perceput ca sacadat. De aceea, testerii măsoară **timpul de cadru (frame time)** și percentilele **1% Low** sau **p99**: cât de lente sunt cele mai lente 1% dintre cadre.
- **Configurația minimă:** Orice aplicație grafică trebuie testată pe **configurația minimă** declarată (cea mai slabă placă video acceptată), nu doar pe calculatoarele puternice ale echipei de dezvoltare. Vom vedea în Capitolul Bonus ce se întâmplă când acest pas este ignorat.
:::

::: info 🧪 Exercițiu de reflexie
Gândește-te la un joc video sau la o aplicație 3D pe care ai folosit-o (inclusiv Google Earth în modul 3D). Ai observat vreodată obiecte care apar brusc în depărtare, texturi neclare care devin clare după o secundă sau o scădere bruscă a fluidității când multe obiecte apar pe ecran? Folosind etapele pipeline-ului grafic, în ce etapă crezi că se afla „blocajul” în fiecare dintre aceste situații?
:::

---

## Capitolul 4: Periferice de Intrare — Conversia acțiunilor fizice în semnale digitale ⌨️

::: info 🧠 Perspectivă
Până acum am urmărit drumul informației **dinspre** calculator **spre** om: de la GPU la framebuffer și de acolo la lumina de pe ecran. Dar o interfață funcționează în ambele sensuri. Când apeși o tastă, miști mouse-ul sau atingi ecranul telefonului, o acțiune pur mecanică (o apăsare, o mișcare, o atingere) trebuie transformată într-un semnal electric, apoi într-un număr și, în final, într-un eveniment pe care aplicația îl poate înțelege. În Sesiunea 4 am văzut finalul acestei povești (întreruperile și driverele). Acum coborâm în interiorul perifericelor pentru a vedea începutul ei.
:::

### 4.1 Tastatura — Matricea de contacte

O tastatură obișnuită are peste 100 de taste. Dacă fiecare tastă ar avea propriul fir legat la controler, am avea nevoie de peste 100 de fire și de un cip cu tot atâția pini. Inginerii au găsit o soluție mult mai elegantă: **Matricea de taste (Key Matrix)**.

- **Grila de rânduri și coloane:** Tastele sunt așezate la intersecția unor linii conductoare orizontale (rânduri) și verticale (coloane). Cu doar 8 rânduri × 16 coloane = 24 de fire, putem conecta 128 de taste.
- **Scanarea:** Microcontrolerul tastaturii activează pe rând fiecare rând (trimite curent prin el) și verifică pe ce coloane „ajunge” curentul. Dacă tasta de la intersecția rândului 3 cu coloana 7 este apăsată, ea închide circuitul, iar curentul apare pe coloana 7. Întreaga matrice este scanată de sute sau mii de ori pe secundă.
- **Scan Code-ul:** Fiecare tastă are un cod numeric (ex: tasta „A” → `0x04` în standardul USB). Tastatura **nu trimite litere**: trimite doar coduri de poziție. Sistemul de Operare este cel care decide, în funcție de **layout-ul** ales (românesc, englezesc, german), ce caracter corespunde acelei poziții. De aceea, pe o tastatură setată pe germană, tastele Y și Z sunt inversate.
- **Ghosting și Rollover:** Când mai multe taste sunt apăsate simultan, curentul poate găsi „scurtături” prin matrice, iar controlerul poate detecta o tastă care nu a fost apăsată deloc (**ghosting**). Tastaturile ieftine blochează unele combinații pentru a preveni acest efect; cele de gaming folosesc diode la fiecare tastă și oferă **N-Key Rollover (NKRO)**: oricâte taste simultan.

![Fig. 7 — Matricea tastaturii și fenomenul de bouncing](/images/sessions/it-made-easy/s6/fig07_keyboard_matrix.png)
<span class="image-caption">**Fig. 7** — Cum detectează tastatura o apăsare:</span>

- **Matricea (stânga):** Rânduri și coloane conductoare; la fiecare intersecție se află o tastă (un comutator).
- **Scanarea:** Controlerul activează rândurile pe rând; tasta apăsată (marcată cu portocaliu) închide circuitul între rândul R2 și coloana C3.
- **Bouncing-ul (dreapta):** Semnalul electric al unei singure apăsări nu este curat: contactele metalice „sar” de câteva ori în primele milisecunde.
- **Debouncing-ul:** Controlerul așteaptă câteva milisecunde ca semnalul să se stabilizeze și raportează o singură apăsare.

### 4.2 Bouncing și Debouncing

Contactele metalice ale unei taste nu se închid perfect, dintr-o singură mișcare. La nivel microscopic, ele **„ricoșează”** de câteva ori în primele milisecunde, iar semnalul electric oscilează rapid între 0 și 1. Fără nicio corecție, o singură apăsare ar putea fi interpretată ca `aaaa`.

- **Debouncing (Eliminarea ricoșeurilor):** Firmware-ul tastaturii ignoră schimbările de stare care apar într-un interval foarte scurt (de obicei 5–10 ms) după prima detecție.
- **Același concept, în software:** Ideea de *debounce* a fost preluată și în programarea interfețelor. Un câmp de căutare cu sugestii nu trimite o cerere la server după fiecare literă tastată, ci așteaptă ca utilizatorul să facă o pauză de ~300 ms. Un buton de plată bine construit ignoră al doilea click venit la câteva milisecunde după primul.

![Foto 5 — Un comutator mecanic de tastatură, desfăcut](/images/sessions/it-made-easy/photos/s6_cherry_mx.jpg)
<span class="image-caption">**Foto 5** — Un comutator mecanic de tastatură (Cherry MX Brown), desfăcut: carcasa, tija colorată pe care se montează tasta, arcul și, în interior, lamelele metalice care închid circuitul și care „ricoșează” la fiecare apăsare. Sursa: Multicherry, Wikimedia Commons, licență CC BY-SA 4.0.</span>

### 4.3 Mouse-ul — De la roțile de lemn la camera microscopică

- **Primul mouse (1964):** Inventat de **Douglas Engelbart** și construit de inginerul Bill English la Stanford Research Institute, era o cutie de lemn cu două roți metalice perpendiculare. O roată măsura mișcarea pe orizontală, cealaltă pe verticală. Engelbart l-a prezentat publicului în decembrie 1968, într-o demonstrație rămasă în istorie drept **„Mother of All Demos”**, în care a arătat, în premieră, mouse-ul, ferestrele, hyperlink-urile și editarea colaborativă de text.
- **Mouse-ul cu bilă (anii '80–'90):** O bilă de cauciuc rotea două role interne, ale căror mișcări erau citite optic. Bila aduna praf, iar cursorul începea să „sară”.
- **Mouse-ul optic modern:** Sub mouse se află o **cameră video minusculă** și un LED (sau laser) care luminează suprafața mesei. Camera face **mii de fotografii pe secundă** ale texturii suprafeței, iar un procesor de semnal compară fiecare imagine cu cea precedentă pentru a calcula direcția și distanța deplasării.
- **DPI / CPI:** Sensibilitatea mouse-ului se măsoară în *Dots (Counts) Per Inch*: câte unități de mișcare raportează mouse-ul pentru o deplasare de un inch (2,54 cm). La 1600 DPI, o mișcare de 2,54 cm mută cursorul cu 1600 de pixeli (fără accelerare).

![Foto 6 — Primul mouse din istorie](/images/sessions/it-made-easy/photos/s6_first_mouse.jpg)
<span class="image-caption">**Foto 6** — Primul mouse din istorie (1964): un prototip din lemn, cu un singur buton și două roți perpendiculare, inventat de Douglas Engelbart și construit de Bill English la Stanford Research Institute. Expus la National Museum of American History, Washington DC. Sursa: Kazuhisa OTSUBO, Wikimedia Commons, licență CC BY 2.0.</span>

### 4.4 Ecranele tactile

- **Ecranele rezistive (mai vechi):** Două folii conductoare separate de un strat subțire de aer. Când apeși, foliile se ating, iar poziția este calculată din rezistența electrică. Necesită presiune și, de obicei, suportă o singură atingere.
- **Ecranele capacitive (telefoanele moderne):** Sub sticlă se află o grilă fină de electrozi transparenți. Corpul uman conduce electricitatea, așa că degetul modifică **capacitatea electrică** a electrozilor din apropiere. Controlerul măsoară aceste variații pe toată grila și poate localiza simultan mai multe degete (**multi-touch**), tehnologie popularizată de iPhone în 2007. De aceea, un ecran capacitiv nu reacționează la o mănușă obișnuită sau la vârful unui pix.

### 4.5 Drumul unui eveniment: de la deget la aplicație

Indiferent de periferic, drumul unei acțiuni urmează aceleași etape:

1. **Senzorul:** Comutatorul tastei, camera mouse-ului sau grila capacitivă detectează acțiunea fizică.
2. **Microcontrolerul perifericului:** Scanează senzorul, elimină ricoșeurile și transformă acțiunea într-un cod.
3. **Interfața (USB / Bluetooth):** Majoritatea perifericelor folosesc standardul **USB HID** (*Human Interface Device*), motiv pentru care funcționează fără drivere speciale. Calculatorul **interoghează** periodic perifericul (*polling*): o rată de 125 Hz înseamnă o interogare la fiecare 8 ms; mouse-urile și tastaturile de gaming ajung la 1000 Hz (1 ms) sau mai mult.
4. **Sistemul de Operare:** Întreruperea și driverul (Sesiunea 4) transformă codul într-un **eveniment** (ex: „tasta A apăsată”, „mouse mutat cu +5, −2”) și îl trimit aplicației din prim-plan.
5. **Aplicația:** Reacționează la eveniment, iar GPU-ul afișează rezultatul în următorul cadru.

Suma tuturor acestor întârzieri se numește **Input Lag** (latența de intrare): timpul scurs între acțiunea ta și momentul în care vezi efectul ei pe ecran.

![Fig. 8 — Drumul unui eveniment de intrare și bugetul de latență](/images/sessions/it-made-easy/s6/fig08_input_latency.png)
<span class="image-caption">**Fig. 8** — Latența de la apăsarea unui buton al mouse-ului până la reacția de pe ecran:</span>

- **Senzor + debouncing:** ~1–5 ms în interiorul mouse-ului.
- **Polling USB:** între 1 ms (1000 Hz) și 8 ms (125 Hz).
- **Sistemul de Operare + aplicația:** procesarea evenimentului și calculul noului cadru (ex: 5–16 ms).
- **GPU + afișare:** randarea și așteptarea următorului refresh al ecranului (ex: 7–17 ms).
- **Totalul:** Între aproximativ 15 ms (un sistem de gaming optimizat) și peste 50 ms (un sistem obișnuit, încărcat).

::: tip 💡 Analogia QualiAdept: „Paznicul de noapte și soneria care sună de trei ori”
Imaginează-ți un hotel cu 128 de camere, așezate pe 8 etaje a câte 16 camere. Paznicul de noapte (**microcontrolerul**) nu are câte un fir de la fiecare cameră până la recepție. În schimb, urcă pe rând la fiecare etaj (**rândul**) și se uită pe hol să vadă la ce ușă (**coloana**) este aprinsă lumina. Face turul întregului hotel de sute de ori pe secundă, așa că nicio cerere nu rămâne neobservată.

Iar când un oaspete apasă butonul soneriei, contactul defect al soneriei o face să sune „**zbârrr-zbr-zbr**”, de trei ori la rând. Un paznic experimentat știe că a fost **un singur** oaspete și nu urcă de trei ori la aceeași cameră: așteaptă o clipă să se liniștească soneria (**debouncing**).
:::

::: warning 🕵️ Ochiul de Tester: Utilizatorul real nu folosește doar mouse-ul
Perifericele de intrare ascund multe dintre bug-urile pe care testele „de birou” nu le prind niciodată:

- **Dublul click pe butonul de plată:** Un utilizator nerăbdător (sau un mouse uzat, cu un comutator care „ricoșează”) poate trimite două click-uri la câteva milisecunde distanță. Dacă butonul nu se dezactivează imediat după primul click și serverul nu verifică duplicatele, clientul plătește de două ori. Este un test obligatoriu pentru orice formular de plată, comandă sau înregistrare.
- **Navigarea doar cu tastatura (Accesibilitate):** Poți folosi întreaga aplicație doar cu `Tab`, `Shift + Tab`, `Enter`, `Space` și săgețile? Se vede clar ce element are focus-ul? Milioane de utilizatori cu dizabilități motorii sau vizuale (care folosesc cititoare de ecran) depind de acest lucru, iar standardele de accesibilitate (WCAG) îl cer explicit.
- **Viteza de tastare în testele automate:** În Playwright, metoda `fill()` introduce tot textul deodată, în timp ce `pressSequentially()` simulează tastarea literă cu literă, declanșând evenimentele `keydown` și `keyup` pentru fiecare tastă. Un câmp cu autocompletare sau cu validare la fiecare literă se poate comporta complet diferit în cele două cazuri, iar utilizatorul real tastează literă cu literă.
- **Diacriticele și layout-urile de tastatură:** Testează introducerea de text cu diacritice românești (ș, ț, ă, î, â) atât de pe layout-ul *Romanian (Standard)*, cât și de pe *Romanian (Legacy)*, care produc caractere Unicode diferite (ş cu sedilă vs. ș cu virgulă). Căutarea după „Brașov” poate eșua dacă în baza de date numele a fost salvat cu „ş”.
- **Atingerea vs. click-ul:** Pe ecranele tactile nu există „hover”. Un meniu care se deschide doar la trecerea mouse-ului peste el este complet inaccesibil pe o tabletă.
:::

::: info 🧪 Exercițiu de reflexie
Deschide o pagină de autentificare (de exemplu, a contului tău de e-mail) și încearcă să te autentifici **fără să atingi mouse-ul**, folosind doar tastatura. A fost posibil? Ai știut în fiecare moment pe ce element te afli? Apoi gândește-te: ce caz de test ai scrie pentru a verifica dacă butonul „Plătește acum” al unui magazin online este protejat împotriva unui dublu click?
:::

---


<InteractiveChallenge id="it-s6-2" />

## Capitolul 5: Audio Digital — De la unda sonoră la semnal analogic și PCM 🔊

::: info 🧠 Perspectivă
În Sesiunea 3 am descoperit ideea de bază a sunetului digital: o undă continuă este „feliată” în eșantioane, iar fiecare eșantion este salvat ca număr. Acum aprofundăm povestea și urmărim întregul lanț: cum este captată vibrația aerului de un microfon, cum devine un șir de numere, de ce standardul CD-ului este exact 44.100 de eșantioane pe secundă, cum ajung aceste numere din nou în difuzor și de ce, uneori, sunetul unui apel video întârzie sau „pocnește”.
:::

### 5.1 Ce este, fizic, sunetul?

Sunetul este o **undă de presiune** care se propagă prin aer: moleculele de aer sunt comprimate și dilatate succesiv, iar timpanul nostru vibrează în ritmul acestor variații. O undă sonoră are două caracteristici principale:

- **Frecvența (Hz):** De câte ori pe secundă se repetă vibrația. Determină **înălțimea** sunetului (grav sau acut). Nota La de referință, folosită la acordarea instrumentelor, are 440 Hz. Urechea umană percepe, în medie, sunete între **20 Hz și 20.000 Hz (20 kHz)**, iar limita superioară scade odată cu vârsta.
- **Amplitudinea:** Cât de mare este variația de presiune. Determină **intensitatea** sunetului (tare sau încet) și se măsoară, de obicei, în **decibeli (dB)**, pe o scară logaritmică: o creștere cu 10 dB este percepută ca o dublare a volumului.

### 5.2 Microfonul și ADC-ul — Din aer în numere

1. **Microfonul (traductorul):** O membrană foarte subțire vibrează sub presiunea undelor sonore. Mișcarea ei este transformată într-o **tensiune electrică** variabilă care copiază forma undei sonore. Acesta este **semnalul analogic**: o curbă continuă, cu o infinitate de valori posibile.
2. **ADC-ul (Analog-to-Digital Converter):** Un circuit care măsoară această tensiune la intervale de timp perfect regulate (**eșantionarea**) și rotunjește fiecare măsurătoare la cea mai apropiată valoare dintr-un set fix de niveluri (**cuantizarea**).
3. **PCM (Pulse Code Modulation):** Rezultatul este un șir simplu de numere întregi, câte unul pentru fiecare eșantion. Acest format „brut”, inventat în 1937 de inginerul britanic Alec Reeves, se numește **PCM** și stă la baza aproape a oricărui sunet digital: CD-uri, fișiere `.wav`, apeluri telefonice digitale, placa de sunet a calculatorului.

![Foto 7 — Microfon de studio cu condensator](/images/sessions/it-made-easy/photos/s6_microphone.jpg)
<span class="image-caption">**Foto 7** — Un microfon de studio cu condensator (AKG C214). Sub grila metalică se află o membrană foarte subțire, care vibrează odată cu aerul și transformă undele sonore în semnal electric analogic. Sursa: Lucasbosch, Wikimedia Commons, licență CC BY-SA 3.0.</span>

### 5.3 Rata de eșantionare și Teorema Nyquist–Shannon

Cât de des trebuie să măsurăm unda pentru a o putea reconstrui fidel?

- **Teorema Nyquist–Shannon:** Pentru a reproduce corect un semnal, trebuie să-l eșantionăm de **cel puțin două ori mai des** decât cea mai mare frecvență pe care o conține.
- **De ce 44,1 kHz?** Urechea umană aude până la ~20 kHz. Dublul înseamnă 40 kHz, la care se adaugă o marjă de siguranță pentru filtre. Standardul **CD-ului Audio** (Sony și Philips, 1982) a fost fixat la **44.100 de eșantioane pe secundă**. Pentru video și filme se folosește **48 kHz**, iar studiourile profesionale lucrează adesea la 96 kHz sau 192 kHz.
- **Aliasing-ul:** Ce se întâmplă dacă o frecvență mai mare decât jumătate din rata de eșantionare ajunge totuși în ADC? Ea nu dispare, ci apare „deghizată” ca o frecvență falsă, mai joasă, care nu exista în sunetul original. De aceea, înainte de ADC există mereu un **filtru trece-jos (anti-aliasing)**, care elimină frecvențele prea înalte. Este același fenomen care face ca roțile unei mașini să pară că se rotesc invers într-un film.

### 5.4 Adâncimea de biți (Bit Depth) — Cât de fină este „rigla”

La fiecare eșantion, amplitudinea undei este rotunjită la unul dintre nivelurile disponibile:

- **16 biți (CD):** 2<sup>16</sup> = **65.536** de niveluri posibile, ceea ce oferă o gamă dinamică de aproximativ **96 dB** (diferența dintre cel mai încet și cel mai tare sunet reprezentabil).
- **24 de biți (studio):** 2<sup>24</sup> = **16.777.216** niveluri, cu o gamă dinamică teoretică de ~144 dB.
- **Eroarea de cuantizare:** Diferența dintre valoarea reală și nivelul la care a fost rotunjită apare ca un zgomot de fond foarte slab. Cu cât avem mai mulți biți, cu atât acest zgomot este mai mic.
- **Clipping-ul:** Dacă sunetul este mai puternic decât cel mai mare nivel disponibil, vârfurile undei sunt pur și simplu „tăiate” la valoarea maximă. Rezultatul este o distorsiune aspră, ușor de recunoscut, și nu mai poate fi reparată ulterior.

![Fig. 9 — Eșantionarea și cuantizarea unei unde sonore](/images/sessions/it-made-easy/s6/fig09_sampling_quantization.png)
<span class="image-caption">**Fig. 9** — Cum devine o undă continuă un șir de numere:</span>

- **Unda analogică (linia albastră):** Tensiunea produsă de microfon, continuă în timp și în valoare.
- **Eșantionarea (liniile verticale):** Unda este măsurată la intervale fixe de timp (la 44,1 kHz, la fiecare ~22,7 microsecunde).
- **Cuantizarea (punctele portocalii):** Fiecare măsurătoare este rotunjită la cel mai apropiat nivel permis (în exemplu, doar 16 niveluri, adică 4 biți, pentru claritate).
- **Rezultatul PCM (jos):** Șirul de numere întregi salvat în fișier sau transmis prin rețea.

### 5.5 Cât spațiu ocupă sunetul?

Să calculăm debitul (*bitrate*) unui CD audio stereo:

- 44.100 eșantioane/secundă × 16 biți × 2 canale (stânga + dreapta) = **1.411.200 biți pe secundă ≈ 1.411 kbps**.
- Un minut de muzică la calitate CD ocupă **≈ 10,6 MB**, iar un album de 60 de minute, aproximativ 635 MB, adică aproape întreaga capacitate a unui CD.
- **Compresia fără pierderi (Lossless — FLAC, ALAC):** Reduce dimensiunea la aproximativ jumătate, fără a pierde niciun bit, exact ca o arhivă ZIP.
- **Compresia cu pierderi (Lossy — MP3, AAC, Opus):** Folosește **psihoacustica**: elimină sunetele pe care urechea umană oricum nu le poate percepe (de exemplu, un sunet slab „mascat” de unul puternic, apărut în același moment). Un fișier MP3 la 128 kbps este de aproximativ **11 ori mai mic** decât originalul PCM, iar pentru majoritatea ascultătorilor, diferența este greu de sesizat.

### 5.6 Drumul înapoi: DAC-ul, bufferele și latența audio

1. **Aplicația** (Spotify, Teams, un joc) decodează fișierul comprimat înapoi în eșantioane PCM.
2. **Bufferul audio:** Eșantioanele nu sunt trimise unul câte unul, ci în pachete mici (ex: 256 sau 512 eșantioane), păstrate într-un **buffer**. Placa de sunet consumă bufferul în ritm constant, iar Sistemul de Operare trebuie să-l reumple la timp.
3. **DAC-ul (Digital-to-Analog Converter):** Transformă șirul de numere înapoi într-o tensiune electrică variabilă, netezită de un filtru.
4. **Amplificatorul și difuzorul:** Tensiunea este amplificată și pune în mișcare membrana difuzorului, care împinge aerul și recreează unda sonoră.

- **Latența audio:** Un buffer de 256 de eșantioane, la 48 kHz, înseamnă **≈ 5,3 ms** de întârziere. Un buffer mai mare reduce riscul de întreruperi, dar crește întârzierea. Căștile Bluetooth adaugă de obicei între 100 și 300 ms, din cauza compresiei și a transmisiei radio.
- **Buffer Underrun:** Dacă Sistemul de Operare nu reușește să reumple bufferul la timp (de exemplu, pentru că procesorul este suprasolicitat), placa de sunet rămâne fără date. Rezultatul: **pocnituri, țăcăneli sau goluri** în sunet. Este o problemă de scheduling (Sesiunea 4), nu de sunet.

![Fig. 10 — Lanțul audio digital complet](/images/sessions/it-made-easy/s6/fig10_audio_chain.png)
<span class="image-caption">**Fig. 10** — Drumul sunetului, de la voce la difuzor:</span>

- **Captarea:** Microfon → preamplificator → filtru anti-aliasing → **ADC**.
- **Domeniul digital:** Șirul de eșantioane **PCM**, care poate fi salvat, comprimat (MP3, AAC, Opus), transmis prin rețea și decomprimat.
- **Redarea:** Buffer audio → **DAC** → amplificator → difuzor.
- **Latența:** Fiecare etapă adaugă o mică întârziere; bufferele sunt principalul „robinet” care reglează compromisul dintre stabilitate și întârziere.

::: tip 💡 Analogia QualiAdept: „Fotograful de dans și rigla cu gradații”
Imaginează-ți că vrei să descrii, doar prin numere, dansul unei balerine.

- **Rata de eșantionare** este **numărul de fotografii pe secundă**. Dacă faci o singură fotografie pe secundă, vei rata aproape toate mișcările, iar la reconstituire dansul va părea complet altul (**aliasing**). Dacă faci 50 de fotografii pe secundă, poți reconstitui fidel chiar și cele mai rapide piruete. Regula lui Nyquist îți spune exact cât de des trebuie să fotografiezi: de cel puțin două ori mai des decât cea mai rapidă mișcare.
- **Adâncimea de biți** este **finețea riglei** cu care măsori, în fiecare fotografie, înălțimea mâinii balerinei. O riglă gradată doar din 10 în 10 centimetri (puțini biți) îți dă o descriere grosieră. O riglă gradată la milimetru (mulți biți) îți dă o descriere aproape perfectă.
- **Clipping-ul** apare când balerina sare mai sus decât tavanul fotografiei: în imagine, vârful săriturii lipsește pur și simplu.
:::

::: warning 🕵️ Ochiul de Tester: Sunetul este și el o funcționalitate testabilă
Aplicațiile de comunicare, streaming, e-learning sau jocuri au nevoie de testare audio dedicată:

- **Nepotrivirea ratei de eșantionare (efectul „Chipmunk”):** Dacă un fișier înregistrat la 44,1 kHz este redat de un sistem care presupune greșit că are 48 kHz, sunetul va fi redat cu aproximativ 9% mai rapid și mai ascuțit. Invers, va părea încetinit și mai grav. Un astfel de bug apare des la conversiile dintre formate sau la procesarea fișierelor încărcate de utilizatori.
- **Sincronizarea buzelor (Lip Sync):** Într-un videoclip sau într-un apel video, o diferență de peste ~45 ms între sunet și imagine începe să fie observată. Testează cu căști prin cablu, dar și cu căști Bluetooth, care adaugă o întârziere semnificativă.
- **Schimbarea dispozitivului în timpul utilizării:** Ce se întâmplă dacă utilizatorul conectează sau deconectează căștile în mijlocul unui apel? (Amintește-ți de testele de întrerupere din Sesiunea 4.) Sunetul trece automat pe noul dispozitiv sau rămâne „blocat” pe cel vechi?
- **Politica de autoplay a browserelor:** Browserele moderne blochează redarea automată a sunetului până când utilizatorul interacționează cu pagina. Un test automat care rulează fără interacțiune poate trece, în timp ce utilizatorul real nu aude nimic, sau invers.
- **Testarea automată a sunetului:** Sunetul nu poate fi verificat „cu ochiul”, dar poate fi verificat cu numere: prezența semnalului (nu doar liniște), nivelul maxim (fără clipping), durata și frecvența dominantă a unui ton de test pot fi măsurate automat.
:::

::: info 🧪 Exercițiu de reflexie
Caută pe internet un „online tone generator” și pornește un ton de 440 Hz. Apoi crește treptat frecvența: 5.000 Hz, 10.000 Hz, 15.000 Hz, 17.000 Hz, 19.000 Hz. La ce frecvență nu mai auzi nimic? (Ai grijă la volum: pornește de la un nivel scăzut.) Pe baza acestei experiențe, de ce crezi că industria a ales 44,1 kHz și nu 20 kHz sau 200 kHz pentru CD-ul audio?
:::

---

::: tip 🔬 Continuă pe banc: Laboratorul Embedded & HIL
Ai văzut aici cum funcționează. În [Laboratorul Embedded & HIL](/ro/sessions/embedded-hil/syllabus) măsori și testezi aceleași lucruri pe o placă reală:

- [Sesiunea 27: convertorul analog-digital (ADC) și calibrarea](/ro/sessions/embedded-hil/session-27)
:::

## Capitolul Bonus: Pixeli, taste și cadre care au intrat în istorie 🕹️

### 1. Numărul magic din Quake III Arena (1999)

În jocurile 3D, calculul luminii presupune ca milioane de vectori (direcțiile suprafețelor și ale razelor de lumină) să fie **normalizați**, adică aduși la lungimea 1. Pentru aceasta este nevoie de operația 1/√x (inversul rădăcinii pătrate), foarte lentă pe procesoarele de la sfârșitul anilor '90.

- **Trucul:** Când codul sursă al jocului **Quake III Arena** (id Software) a fost publicat în 2005, programatorii au descoperit o funcție care calcula 1/√x fără nicio rădăcină pătrată și fără nicio împărțire. Funcția „privea” biții unui număr cu virgulă ca pe un număr întreg (amintește-ți de reprezentarea binară din Sesiunea 3), făcea o scădere dintr-o constantă misterioasă, **`0x5F3759DF`**, și obținea o aproximare excelentă.

```c
float Q_rsqrt(float number) {
    long i;
    float x2, y;
    const float threehalfs = 1.5F;

    x2 = number * 0.5F;
    y  = number;
    i  = * ( long * ) &y;                       // biții float-ului, citiți ca întreg
    i  = 0x5f3759df - ( i >> 1 );               // „numărul magic”
    y  = * ( float * ) &i;
    y  = y * ( threehalfs - ( x2 * y * y ) );   // o iterație Newton pentru precizie
    return y;
}
```

- **Rezultatul:** O eroare de sub 0,2%, invizibilă într-un joc, la o viteză de câteva ori mai mare decât calculul exact. Funcția a fost atribuită mult timp lui **John Carmack**, programatorul-șef al id Software, dar investigațiile ulterioare au arătat că trucul circula printre ingineri încă de la sfârșitul anilor '80.
- **Lecția:** Optimizările „magice” sunt geniale, dar sunt greu de înțeles și de întreținut. Astăzi, procesoarele au instrucțiuni dedicate pentru acest calcul, iar codul de acest tip ar trebui să fie însoțit întotdeauna de teste care verifică precizia rezultatului.

![Foto 8 — John Carmack](/images/sessions/it-made-easy/photos/s6_carmack.jpg)
<span class="image-caption">**Foto 8** — John Carmack, co-fondator al id Software și programator-șef al jocurilor Doom și Quake, primind premiul pentru întreaga carieră la Game Developers Choice Awards, 2010. Sursa: Official GDC, Wikimedia Commons, licență CC BY 2.0.</span>

### 2. Operatorul care tasta prea repede (Therac-25, 1985–1987)

**Therac-25** a fost un aparat de radioterapie, controlat integral prin software, folosit în spitale din Statele Unite și Canada pentru tratarea cancerului. Între 1985 și 1987 au avut loc cel puțin șase accidente în care pacienții au primit doze de radiații de zeci de ori mai mari decât cele prescrise. Mai mulți dintre ei au murit.

- **Cauza:** O **condiție de cursă (race condition)**, exact tipul de bug de concurență discutat în Sesiunea 4, declanșată de **viteza de tastare** a operatorilor. Operatorii experimentați introduceau parametrii tratamentului foarte repede. Dacă un operator selecta din greșeală un mod de tratament și îl corecta rapid, în câteva secunde, în timp ce componentele mecanice ale aparatului se repoziționau, software-ul nu înregistra corect modificarea. Aparatul afișa doar un mesaj criptic („*Malfunction 54*”), pe care operatorii învățaseră să-l ignore, iar fasciculul de mare putere era emis fără elementele de protecție.
- **Agravantul:** Modelele anterioare (Therac-6 și Therac-20) aveau **blocaje de siguranță hardware**, independente de software. La Therac-25, acestea au fost eliminate, pentru că producătorul a avut încredere deplină în software.
- **Lecția:** Testele trebuie să reproducă **comportamentul real** al utilizatorilor, inclusiv viteza lor și greșelile lor. Un operator nou, care tastează încet, nu va declanșa niciodată bug-ul. Iar mesajele de eroare neclare, care apar des fără consecințe vizibile, îi învață pe utilizatori să le ignore. Cazul Therac-25 este studiat și astăzi în toate cursurile de inginerie software și de siguranță a sistemelor.

### 3. Jocul retras din magazin (Cyberpunk 2077, 2020)

**Cyberpunk 2077**, dezvoltat de studioul polonez CD Projekt Red, a fost unul dintre cele mai așteptate jocuri ale deceniului. A fost lansat pe 10 decembrie 2020, după mai multe amânări.

- **Problema:** Pe calculatoarele puternice, jocul rula acceptabil, deși cu numeroase bug-uri. Pe consolele din generația anterioară (PlayStation 4 și Xbox One), însă, performanța era dezastruoasă: un număr redus de cadre pe secundă, texturi care apăreau cu întârziere, personaje care treceau prin pereți și căderi frecvente ale jocului.
- **Consecința:** Pe 17 decembrie 2020, la doar o săptămână de la lansare, Sony a făcut un pas fără precedent: a **retras jocul din PlayStation Store** și le-a oferit cumpărătorilor rambursarea integrală a banilor. Jocul a revenit în magazin abia în iunie 2021, după numeroase actualizări.
- **Lecția:** Testarea pe **configurația minimă** (Capitolul 3) nu este opțională. Bug-urile de performanță și cele grafice (texture pop-in, clipping, frame time instabil) sunt bug-uri reale, care pot costa o companie milioane de euro și reputația construită în ani.

::: tip 💡 Analogia QualiAdept: „Spectacolul de pe scenă”
Un joc sau o interfață grafică este ca un spectacol de teatru jucat de 60 de ori pe secundă. GPU-ul este echipa de scenografi, perifericele de intrare sunt sufleurii care transmit fiecare reacție a publicului, iar sistemul audio este orchestra. Publicul nu vede repetițiile și nu îl interesează cât de complicată este mașinăria din culise. Observă doar dacă decorul cade (bug grafic), dacă actorii răspund cu întârziere (input lag) sau dacă orchestra cântă în alt ritm decât actorii (lip sync). Testerul este spectatorul care participă la toate repetițiile generale, în săli mari și mici, și semnalează fiecare problemă înainte de premieră.
:::

::: warning 🕵️ Ochiul de Tester: Ce învățăm din aceste povești
- **Testează precizia, nu doar funcționalitatea:** Un calcul aproximativ (ca în Quake III) poate fi acceptabil într-un joc, dar inacceptabil într-o aplicație medicală sau financiară. Definește explicit toleranța acceptată și verifică-o prin teste.
- **Testează cu viteza utilizatorului real:** Atât testele manuale, cât și cele automate trebuie să includă scenarii cu input rapid, corecturi repetate și secvențe neobișnuite de acțiuni (amintește-ți de Therac-25).
- **Nu te baza pe un singur strat de protecție:** Validarea pe interfață nu înlocuiește validarea pe server, iar protecția din software nu ar trebui să înlocuiască complet protecția fizică.
- **Testează pe hardware-ul clientului, nu pe al echipei:** Matricea de testare trebuie să includă cel mai slab dispozitiv acceptat oficial.
:::

::: info 🧪 Exercițiu de reflexie
Alege o aplicație pe care o folosești zilnic (un joc, o aplicație de editare foto sau chiar browserul). Care ar fi „configurația minimă” pe care ai testa-o și ce trei metrici ai măsura pentru a decide dacă aplicația este „suficient de fluidă” pentru a fi lansată?
:::


<InteractiveChallenge id="it-s6-3" />
