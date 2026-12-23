---
title: "Laboratorul Embedded & HIL: de la instrument la bancul de test automat"
description: "Curs gratuit de laborator pentru testeri: multimetrul, letconul, ESP32-S3, convertorul de nivel, MOSFET-ul, analizorul logic și un banc HIL cu pytest, cu toată matematica și fizica explicate de la zero."
---

- 🔬 **Format:** Lab Notes scrise, cu analogii, figuri, formule citite pas cu pas și experimente pe banc
- 🎯 **Nivel:** Începător → intermediar (QA Manual, QA Automation, oricine vrea să testeze hardware)
- ⏱️ **Durată:** 9 module · 41 de sesiuni (primele 32 publicate) · 504 întrebări de verificare
- 🧰 **Focus:** fiecare instrument din laborator înțeles pe dinăuntru, apoi legat într-un banc de test automat (HIL)

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.25rem 0;">
  <a href="/downloads/embedded-hil/Modulul_0_Fundamente.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă Modulul 0 (Word)</a>
  <a href="/downloads/embedded-hil/Modulul_1_UT139C.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă Modulul 1 (Word)</a>
  <a href="/downloads/embedded-hil/Modulul_2_Lipirea.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă Modulul 2 (Word)</a>
  <a href="/downloads/embedded-hil/Modulul_3_Prototipare.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă Modulul 3 (Word)</a>
  <a href="/downloads/embedded-hil/Modulul_4_ESP32S3.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă Modulul 4 (Word)</a>
  <a href="/downloads/embedded-hil/Modulul_5_ConvertorNivel.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă Modulul 5 (Word)</a>
  <a href="/downloads/embedded-hil/Inventar_Cursant_Embedded_HIL.xlsx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Lista de pregătire pentru laborator (Excel)</a>
</div>

::: tip 💾 Codul cursului
Firmware-ul ESP-IDF, scripturile Python și suitele pytest din Sesiunile 23–41 sunt pe GitHub, organizate pe module și sesiuni: [github.com/gdatcu/embedded-hil-lab](https://github.com/gdatcu/embedded-hil-lab). Le poți descărca și ca [arhivă ZIP completă](https://github.com/gdatcu/embedded-hil-lab/archive/refs/heads/main.zip); fiecare sesiune cu cod are și arhiva ei, legată din lecție. Ediția beta: logica testelor e verificată pe plăci simulate, iar firmware-ul se compilează fără erori cu ESP-IDF v6.1.1, verificat automat la fiecare modificare pe [GitHub Actions](https://github.com/gdatcu/embedded-hil-lab/actions/workflows/firmware.yml); pe hardware nu a fost încă rulat integral. Dacă găsești o problemă, deschide un issue în depozit.
:::

---

## **🎯 Obiectivele programului**

Un tester de software lucrează cu rezultate pe care le poate verifica. Pe hardware, verificarea trece printr-un instrument: un multimetru, un analizor logic, o a doua placă. Dacă nu știi cum lucrează instrumentul, nu știi când te minte.

Cursul pornește de la **legea lui Ohm** și ajunge la un **banc HIL (hardware-in-the-loop)**: o placă ESP32-S3 testată automat cu pytest, cu stimuli de la o a doua placă, măsurători independente cu analizorul logic și un raport care spune dacă placa e acceptată sau respinsă.

Regula cursului: **niciun concept fără definiție**. Fiecare noțiune de matematică sau fizică primește o analogie, o figură, formula citită cu voce tare și un exemplu cu numere, înainte de prima folosire. Formulele sunt scrise ca text simplu, ca să le poți copia corect.

::: info 💬 De ce există acest curs
Când am construit cursul [IT-ul pe Înțelesul Tuturor](/ro/sessions/it-made-easy/syllabus), am realizat ceva: **hardware-ul contează astăzi mai mult ca oricând**. Software-ul pe care îl testăm nu mai stă doar într-un browser sau pe un server. Rulează pe plăci, senzori și cipuri, de la telefon la mașină și la dispozitivele din casă.

Laboratorul Embedded & HIL este pasul următor. Acolo am explicat cum funcționează tranzistorul, memoria sau o întrerupere; aici le pui pe banc, cu un multimetru, un ESP32-S3 și un analizor logic. Cred că un tester care poate combina software-ul cu hardware-ul pe care rulează, cu aceeași mentalitate de QA, devine **mai rezilient**: găsește defecte pe care alții nu le văd și rămâne relevant oricât s-ar schimba tehnologia.

— George Datcu
:::

### Legătura cu „IT-ul pe Înțelesul Tuturor”

Nu e obligatoriu să parcurgi întâi celălalt curs, dar te ajută: acolo afli **ce** face fiecare componentă, aici **o măsori și o testezi**.

| În IT-ul pe Înțelesul Tuturor | Continui aici, pe banc |
|---|---|
| [Sesiunea 1: Procesorul și tranzistorul](/ro/sessions/it-made-easy/session-1) | [Sesiunea 2: curent, tensiune și legea lui Ohm](/ro/sessions/embedded-hil/session-2) · Sesiunea 33: MOSFET-ul ca întrerupător · [Sesiunea 24: cipul, modulul și placa ESP32-S3](/ro/sessions/embedded-hil/session-24) |
| [Sesiunea 2: Memoria, Flash-ul și BIOS-ul](/ro/sessions/it-made-easy/session-2) | [Sesiunea 4: prefixele binare (KiB, MiB)](/ro/sessions/embedded-hil/session-4) · [Sesiunea 24: Flash-ul și PSRAM-ul de pe ESP32-S3](/ro/sessions/embedded-hil/session-24) |
| [Sesiunea 3: Binar, porți logice și eșantionare](/ro/sessions/it-made-easy/session-3) | [Sesiunea 5: semnale, frecvență și PWM](/ro/sessions/embedded-hil/session-5) · [Sesiunea 30: nivelurile logice 3,3 V / 5 V](/ro/sessions/embedded-hil/session-30) · Sesiunea 36: eșantionarea și Nyquist la analizorul logic |
| [Sesiunea 4: Drivere și întreruperi](/ro/sessions/it-made-easy/session-4) | [Sesiunea 26: GPIO, butonul și întreruperile din firmware](/ro/sessions/embedded-hil/session-26) |
| [Sesiunea 5: Compilare și execuție](/ro/sessions/it-made-easy/session-5) | [Sesiunea 25: ESP-IDF, compilarea și încărcarea primului program](/ro/sessions/embedded-hil/session-25) |
| [Sesiunea 6: Periferice și audio digital](/ro/sessions/it-made-easy/session-6) | [Sesiunea 27: convertorul analog-digital (ADC) și calibrarea](/ro/sessions/embedded-hil/session-27) |

Sesiunile fără link sunt încă în pregătire; apar pe măsură ce sunt publicate.

## **🧪 Ediție beta: ce înseamnă** {#editie-beta}

Cursul e scris și verificat pe documentație (fișe tehnice, manuale), iar codul a fost verificat pe simulări. **Nu a fost încă rulat integral pe hardware.** Concret:

- valorile marcate **„ilustrativ”** sau **„de verificat”** în text sunt estimări, nu măsurători;
- firmware-ul din modulele 4–8 se compilează fără erori cu ESP-IDF v6.1.1 (verificat automat pe [GitHub Actions](https://github.com/gdatcu/embedded-hil-lab/actions/workflows/firmware.yml)) și urmează să fie rulat pe placă;
- unele piese (modulul ESP32 exact, convertoarele de nivel, modulele MOSFET) se identifică pe banc, în capitolele respective.

Pe măsură ce montajele sunt rulate pe banc, valorile ilustrative sunt înlocuite cu măsurători, iar eticheta de beta dispare.

## **🧭 Cum se citește cursul**

| Pas | Ce conține |
|---|---|
| 💡 Analogia | imaginea mentală, plus **unde se strică analogia**, ca să nu te încurce mai târziu |
| ⚛️ Fizica din spate | ce se întâmplă de fapt, la nivel de electroni, câmpuri și căldură |
| 📐 Matematica | formula: cum se citește → ce înseamnă fiecare simbol → ce spune în cuvinte → verificarea unităților → exemplu cu numere |
| 🔧 Pe banc | același fenomen, măsurat cu instrumentele tale |
| 🧪 Unghiul QA | rezultatul așteptat, toleranța acceptată, dovada pe care o păstrezi |
| ✅ Verifică-te | 3–6 întrebări la finalul fiecărui capitol; răspunsul se deschide cu un click |

Fiecare tip de casetă are aceeași culoare în tot cursul:

::: tip 💡 Analogia

O imagine din viața de zi cu zi care face intuitiv un fenomen, plus unde se strică analogia.

:::

::: info 🧠 Perspectivă

O idee care schimbă felul în care privești restul materiei.

:::

::: danger ⚠️ Capcană

O greșeală frecventă de calcul, de citire sau de măsurare.

:::

::: warning 🧪 Unghiul QA

Legătura cu testarea: cum devine măsurătoarea un test verificabil.

:::

> **🔧 Pe banc**
>
> Experimente cu instrumentele tale, cu predicția scrisă înainte de măsurare.

::: details 🔬 Pentru curioși

Detalii suplimentare. Poți sări peste ele la prima lectură.

:::

Fiecare sesiune are aceeași structură ca restul cursurilor QualiAdept: **suport de curs în PDF** și **cheatsheet** de o pagină, caseta **Obiective de Învățare**, capitolele cu analogii, figuri și formule, o **recapitulare** cu trimiteri la capitolele în care e explicat fiecare concept, întrebările **Verifică-te**, un **Capitol Bonus** cu incidente reale documentate și o **Anexă** cu răspunsurile.

## **📅 Structura curriculei**

### **Modulul 0: Fundamente**
*Matematica și fizica de care ai nevoie în tot cursul, explicate de la zero: funcție, pantă, derivată, integrală, legea lui Ohm, Kirchhoff, prefixe și decibeli, semnale și RMS, ESD.*

> * **[Sesiunea 1: Trusa de matematică](/ro/sessions/embedded-hil/session-1)** · Capitolul 0.0 din volum  
>   * Variabilă și funcție  
>   * Graficul  
>   * Panta: cât de repede se schimbă  
>   * Medie și instantaneu  
>   * Derivata  
>   * Aria de sub grafic  
>   * Integrala  
>   * Derivata și integrala sunt operații inverse  
>   * Valoarea medie  
>   * Forța și câmpul electric  
>
> * **[Sesiunea 2: Ce se mișcă de fapt printr-un fir](/ro/sessions/embedded-hil/session-2)** · Capitolul 0.1 din volum  
>   * Analogia: instalația de apă  
>   * Sarcina electrică și electronul  
>   * Curentul: I = ΔQ / Δt  
>   * Tensiunea: U = W / Q  
>   * Rezistența: R = ρ · L / A  
>   * Legea lui Ohm: U = I · R  
>   * Puterea: P = U · I = I² · R = U² / R  
>   * Exemplul complet: un LED pe un GPIO al ESP32-S3  
>
> * **[Sesiunea 3: Scheme, Kirchhoff și divizorul de tensiune](/ro/sessions/embedded-hil/session-3)** · Capitolul 0.2 din volum  
>   * Schema electrică: harta circuitului  
>   * Potențial și tensiune: altitudine și diferență de altitudine  
>   * Vocabularul circuitului: nod, ramură, buclă  
>   * Conservarea: ideea din spatele ambelor legi  
>   * Legea I a lui Kirchhoff (KCL): curentul dintr-un nod  
>   * Legea a II-a a lui Kirchhoff (KVL): tura muntelui  
>   * Serie și paralel  
>   * Raport, proporție și procent  
>   * Divizorul de tensiune  
>   * Loading effect: aparatul devine parte din circuit  
>   * Pe banc și unghiul QA  
>
> * **[Sesiunea 4: Unități, prefixe, ordine de mărime, logaritmi și decibeli](/ro/sessions/embedded-hil/session-4)** · Capitolul 0.3 din volum  
>   * Valoarea poziției: de ce „mutarea virgulei” înseamnă ×10  
>   * Puterea: o înmulțire repetată, scrisă pe scurt  
>   * Regulile puterilor: fiecare demonstrată, nimic memorat  
>   * Notația științifică și notația inginerească  
>   * Sistemul Internațional (SI): mărime = număr × unitate  
>   * Prefixele: nume scurte pentru puterile lui 10  
>   * Conversiile: metoda „înmulțesc cu 1”  
>   * Prefixele binare: când „kilo” nu înseamnă 1000  
>   * Ordinul de mărime și estimarea  
>   * Scala logaritmică: furnica și elefantul pe același grafic  
>   * Logaritmul: întrebarea inversă puterii  
>   * Decibelul: logaritmul unui raport  
>   * ppm: procente pentru lucruri foarte precise  
>   * Pe banc și unghiul QA  
>
> * **[Sesiunea 5: Semnale: sinus, frecvență, fază, RMS și factorul de creastă](/ro/sessions/embedded-hil/session-5)** · Capitolul 0.4 din volum  
>   * Cercul și numărul π  
>   * Unghiul: grade și radiani  
>   * Sinusul: înălțimea unui punct care se rotește  
>   * Semnalul periodic: amplitudine, perioadă, frecvență  
>   * Faza: același semnal, pornit mai devreme sau mai târziu  
>   * Factorul de umplere și PWM  
>   * Rădăcina pătrată  
>   * RMS: valoarea care încălzește la fel  
>   * Componenta DC și componenta AC  
>   * Factorul de creastă și formele de undă  
>   * Aparat „average-responding” vs „True RMS”  
>   * Pe banc și unghiul QA  
>
> * **[Sesiunea 6: ESD și siguranța la banc](/ro/sessions/embedded-hil/session-6)** · Capitolul 0.5 din volum  
>   * De unde vine sarcina: efectul triboelectric  
>   * Cât de tare te încarci: umiditatea contează enorm  
>   * Capacitatea: câtă sarcină „ține” un obiect la o anumită tensiune  
>   * Energia stocată: aria unui triunghi (integrala din 0.0)  
>   * Descărcarea: modelul corpului uman (HBM) și constanta de timp  
>   * Ce se strică de fapt în cip: câmpul electric pe câțiva nanometri  
>   * Cum te protejezi: un singur principiu, echipotențialitatea  
>   * ESD vs EOS: celălalt mod de a strica o placă  
>   * Siguranța ta la banc  
>   * Pe banc și unghiul QA  
>

### **Modulul 1: Multimetrul UNI-T UT139C**
*Aparatul pe dinăuntru și cum îl folosești fără să te mintă: convertorul, bornele, siguranțele, tensiune, curent, rezistență, capacitate, frecvență, incertitudine și categorii CAT.*

> * **[Sesiunea 7: Arhitectura internă, bornele și siguranța](/ro/sessions/embedded-hil/session-7)** · Capitolul 1.1 din volum  
>   * Ce face, de fapt, un instrument de măsură  
>   * Schema-bloc: drumul semnalului prin aparat  
>   * Convertorul analog-digital: cum devine o tensiune un număr  
>   * Count, cifre și rezoluție  
>   * Bornele: patru intrări, patru drumuri  
>   * Siguranțele fuzibile: un punct slab, construit intenționat  
>   * Protecția PTC pe borna V/Ω  
>   * Categoriile de măsurare (CAT)  
>   * Alimentarea, autotestul și obiceiurile de folosire  
>   * Pe banc și unghiul QA  
>
> * **[Sesiunea 8: Tensiune: DCV, ACV, mV, impedanța de intrare și cuplajul AC](/ro/sessions/embedded-hil/session-8)** · Capitolul 1.2 din volum  
>   * Ce înseamnă „a măsura tensiune”  
>   * Domeniile UT139C și divizorul de intrare  
>   * Impedanța de intrare  
>   * Echivalentul Thévenin: orice circuit, văzut din două puncte  
>   * Loading effect, în forma generală  
>   * Intrarea flotantă: de ce aparatul „vede” tensiuni unde nu e nimic  
>   * Domeniul de mV: când măsori căderi mici  
>   * ACV: ce adaugă aparatul față de Sesiunea 5  
>   * Cuplajul AC: condensatorul care blochează DC-ul  
>   * Citirea liniei de precizie (pe scurt; detaliile în Sesiunea 12)  
>   * Procedura corectă de măsurare a tensiunii  
>   * Pe banc și unghiul QA  
>
> * **[Sesiunea 9: Curent: șuntul, burden voltage, siguranțele și consumul ESP32](/ro/sessions/embedded-hil/session-9)** · Capitolul 1.3 din volum  
>   * De ce în serie: curentul e „prin”, nu „între”  
>   * Șuntul: cum devine curentul o tensiune  
>   * Burden voltage: ampermetrul „fură” tensiune  
>   * Alegerea poziției: rezoluție contra burden  
>   * Siguranțele în practică și limita de timp la curenți mari  
>   * Curentul AC (pe scurt)  
>   * Consumul ESP32-S3: ce spune datasheet-ul  
>   * Șuntul extern: curent măsurat ca tensiune  
>   * Procedura corectă de măsurare a curentului  
>   * Pe banc și unghiul QA  
>
> * **[Sesiunea 10: Rezistență, continuitate și diode](/ro/sessions/embedded-hil/session-10)** · Capitolul 1.4 din volum  
>   * Cum măsoară aparatul rezistența  
>   * Domeniile și precizia (UT139C)  
>   * Erorile de sondă și de degete  
>   * Măsurarea în circuit  
>   * Funcția de continuitate: un ohmmetru cu sonerie  
>   * Conductori, izolatori și semiconductori  
>   * Doparea: electroni în plus și goluri  
>   * Joncțiunea PN  
>   * Caracteristica I–U și tensiunea directă  
>   * Ce face aparatul  
>   * Semnătura de diodă a unui pin de microcontroler  
>   * Procedura corectă  
>   * Pe banc și unghiul QA  
>
> * **[Sesiunea 11: Capacitate, frecvență, factor de umplere, REL, HOLD și MIN/MAX](/ro/sessions/embedded-hil/session-11)** · Capitolul 1.5 din volum  
>   * Creșterea exponențială: când schimbarea e proporțională cu ce ai deja  
>   * Numărul e  
>   * Funcția exponențială eˣ și de ce e specială  
>   * Logaritmul natural ln  
>   * Încărcarea RC: de unde vine formula  
>   * Formula exactă a diodei (datoria din Sesiunea 10)  
>   * Condensatorul  
>   * Cum măsoară aparatul capacitatea  
>   * Frecvențmetrul  
>   * Factorul de umplere (%)  
>   * REL: măsurarea relativă  
>   * HOLD: îngheață afișajul  
>   * MIN/MAX: extremele citirilor  
>   * Pe banc și unghiul QA  
>
> * **[Sesiunea 12: Incertitudine, categorii CAT și mentenanță](/ro/sessions/embedded-hil/session-12)** · Capitolul 1.6 din volum  
>   * Eroarea: sistematică și aleatorie  
>   * Media și abaterea standard  
>   * Eroarea standard a mediei: de ce ajută să repeți măsurarea  
>   * Ce e incertitudinea  
>   * Combinarea incertitudinilor: în cuadratură  
>   * Bugetul de incertitudine  
>   * Termenul în digiți: de ce contează unde ești pe domeniu  
>   * Regula de decizie: banda de gardă și TUR  
>   * Calibrare, verificare și etalonul de control  
>   * Condițiile de lucru (manual UT139C)  
>   * Ce testează de fapt o categorie  
>   * Arcul electric și de ce aparatul trebuie să-l suporte  
>   * Rutina de îngrijire (din manual)  
>   * Obiceiuri de păstrare (recomandări generale)  
>   * Pe banc și unghiul QA  
>

### **Modulul 2: Lipirea**
*De la fizica lipiturii la procedură: letconul FNIRSI HS-02A, aliajul și fluxul, vârfurile și masa termică, dezlipirea cu tresă, bancul și sculele, barele de pini pe ESP32-S3.*

> * **[Sesiunea 13: Letconul smart FNIRSI HS-02A](/ro/sessions/embedded-hil/session-13)** · Capitolul 2.1 din volum  
>   * Temperatura și căldura nu sunt același lucru  
>   * Câtă energie trebuie ca să încălzești vârful  
>   * Pe unde pleacă căldura  
>   * Modelul termic de ordinul 1: același RC din Sesiunea 11  
>   * Efectul Seebeck și termocuplul  
>   * Bucla deschisă și bucla închisă  
>   * Reglajul pornit/oprit cu histerezis  
>   * Regulatorul PID: proporțional, integral, derivativ  
>   * Puterea pe încălzitor: P = U²/R și PWM  
>   * De ce 20 V și cum se ajunge acolo  
>   * Resetul sub sarcină: brownout-ul din Sesiunea 9, la letcon  
>   * Setările și vârfurile  
>   * Pe banc și unghiul QA  
>
> * **[Sesiunea 14: Fizica lipiturii: aliajul, umezirea și fluxul](/ro/sessions/embedded-hil/session-14)** · Capitolul 2.2 din volum  
>   * Legătura metalică și aliajul  
>   * Faza, topirea și căldura latentă  
>   * Diagrama de fază Sn–Pb  
>   * Energia de suprafață și tensiunea superficială  
>   * Umezirea și unghiul de contact  
>   * Capilaritatea: aliajul care urcă singur  
>   * De ce fără flux nu merge  
>   * Difuzia și compușii intermetalici  
>   * Rezistența electrică a unei lipituri  
>   * Defectele, explicate prin fizică  
>   * Pe banc și unghiul QA  
>
> * **[Sesiunea 15: Vârfuri, temperatură și masă termică](/ro/sessions/embedded-hil/session-15)** · Capitolul 2.3 din volum  
>   * Ce trebuie încălzit, de fapt  
>   * Bilanțul de energie: cât scade vârful la contact  
>   * Rezistența termică de contact  
>   * Fereastra de proces  
>   * Reguli practice de alegere  
>   * Din ce e făcut un vârf  
>   * Oxidarea vârfului  
>   * Cositorirea vârfului  
>   * Două metode, două fizici  
>   * Pe banc și unghiul QA  
>
> * **[Sesiunea 16: Dezlipirea cu tresă și flux; reparația pad-urilor](/ro/sessions/embedded-hil/session-16)** · Capitolul 2.4 din volum  
>   * Tresa: sute de capilare împletite  
>   * Presiunea capilară: de ce aliajul curge spre tresă  
>   * Tresa e și o masă termică  
>   * Pașii, cu motivul fiecăruia  
>   * Cazuri tipice  
>   * Ce ține pad-ul pe placă  
>   * Cum recunoști un pad sau o pistă deteriorată  
>   * Reparațiile de bază  
>   * Pe banc și unghiul QA  
>
> * **[Sesiunea 17: Bancul de lucru și sculele; igiena plumbului și a fumului](/ro/sessions/embedded-hil/session-17)** · Capitolul 2.5 din volum  
>   * Organizarea în zone  
>   * Covorul Velleman AS12  
>   * Penseta ca pârghie care reduce forța  
>   * Ce face o pensetă „ESD”  
>   * Pârghia care multiplică forța  
>   * Cuplul  
>   * Profilul corect: ieșirea din cap (cam-out)  
>   * Fumul de flux: ventilația ca bilanț  
>   * Plumbul: calea reală e ingestia  
>   * Deșeurile  
>   * Rutina de început și de sfârșit de sesiune  
>   * Pe banc și unghiul QA  
>
> * **[Sesiunea 18: Practic: barele de pini pe ESP32-S3 și inspecția](/ro/sessions/embedded-hil/session-18)** · Capitolul 2.6 din volum  
>   * Precondiții (setup)  
>   * Montajul: breadboard-ul ca dispozitiv de fixare  
>   * Ordinea de lipire  
>   * Lipirea unui pin, pas cu pas  
>   * Inspecția: șase oracole, de la ieftin la riscant  
>   * Regula de decizie  
>   * Procedura ca document și a doua placă  
>   * Unghiul QA  
>

### **Modulul 3: Prototipare și pasive**
*Breadboard-ul, cablurile și rezistorii ca piese reale: contacte, toleranțe, putere, pull-up și pull-down, divizorul pentru ADC, decuplarea și primul montaj măsurat.*

> * **[Sesiunea 19: Breadboard-ul, cablurile DuPont și clemele crocodil](/ro/sessions/embedded-hil/session-19)** · Capitolul 3.1 din volum  
>   * Harta internă  
>   * Contactul: un arc care strânge pinul  
>   * Ce e un cablu DuPont  
>   * Grosimea firului: AWG  
>   * Bugetul de rezistență și căderea de tensiune  
>   * Capacitatea dintre rânduri și inductanța firelor  
>   * Clemele crocodil  
>   * Organizarea: codul de culori  
>   * Pe banc: verificările breadboard-ului și ale cablurilor  
>   * Unghiul QA  
>
> * **[Sesiunea 20: Rezistorul ca piesă](/ro/sessions/embedded-hil/session-20)** · Capitolul 3.2 din volum  
>   * Tipurile de rezistori  
>   * Codul culorilor  
>   * Toleranța: valoarea e un interval  
>   * De ce valorile sunt 1,0 – 2,2 – 4,7: seriile E  
>   * Puterea nominală  
>   * Autoîncălzirea: rezistența termică a corpului  
>   * Coeficientul de temperatură (TCR)  
>   * Ce poți verifica și ce nu  
>   * Pe banc: verificările setului de rezistori  
>   * Unghiul QA  
>
> * **[Sesiunea 21: Rezistorii la lucru: limitarea curentului, pull-up și pull-down, divizorul pentru ADC](/ro/sessions/embedded-hil/session-21)** · Capitolul 3.3 din volum  
>   * Pinul GPIO ca sursă de tensiune  
>   * LED-ul ca prag  
>   * De ce trebuie un rezistor  
>   * Intrarea digitală: un observator care nu consumă  
>   * Intrarea flotantă  
>   * Pull-up și pull-down: arcul care ține starea  
>   * Cât de mare poate fi pull-up-ul: fereastra  
>   * Pull-up-ul intern al ESP32-S3  
>   * De ce un divizor  
>   * Pe banc: cele trei roluri, cu predicții  
>   * Unghiul QA  
>
> * **[Sesiunea 22: Parazitii la prototip: decuplarea, masa comună, buclele de curent, viteza fronturilor](/ro/sessions/embedded-hil/session-22)** · Capitolul 3.4 din volum  
>   * Un cip nu consumă constant, ci în rafale  
>   * De ce sursa îndepărtată nu poate servi rafala  
>   * Condensatorul de decuplare: rezervorul de lângă consumator  
>   * Condensatorul real: ESR, ESL și rezonanța proprie  
>   * Unde pui condensatorul și ce fel  
>   * Masa e referința față de care măsori  
>   * Deplasarea masei: firul de masă e un fir ca oricare altul  
>   * Masa în stea  
>   * Curentul circulă mereu în buclă  
>   * Aria buclei: inductanță și antenă  
>   * Drumul curentului de întoarcere  
>   * Frontul și timpul de urcare  
>   * Oscilațiile (ringing) și amortizarea  
>   * Ce semnale „suportă” breadboard-ul  
>   * Regulile de montaj, într-o singură imagine  
>   * Pe banc: ce poți măsura fără osciloscop  
>   * Unghiul QA  
>
> * **[Sesiunea 23: Practic: ESP32-S3 pe breadboard, alimentarea și primul circuit măsurat](/ro/sessions/embedded-hil/session-23)** · Capitolul 3.5 din volum  
>   * Ce construim: un montaj de test, nu un produs  
>   * Precondiții  
>   * Planul de montaj și lista de legături  
>   * Piesele care au sens  
>   * O singură sursă: placa  
>   * Inspecția înainte de alimentare  
>   * Pornirea incrementală  
>   * Predicții și măsurători  
>   * A doua placă: ce depinde de placă și ce de montaj  
>   * Fișa montajului (Lab Note)  
>   * Unghiul QA  
>

### **Modulul 4: ESP32-S3 N16R8**
*Placa, ESP-IDF și primul test automat: GPIO, buton și întreruperi, ADC și calibrare, protocol serial, pytest + pyserial și un raport generat automat.*

> * **[Sesiunea 24: Cipul, modulul și placa: ce e fizic pe ESP32-S3 N16R8](/ro/sessions/embedded-hil/session-24)** · Capitolul 4.1 din volum  
>   * Cipul (SoC)  
>   * Memoriile: de ce sunt cinci feluri  
>   * Perifericele și matricea GPIO  
>   * Harta pinilor: 49 de numere, 45 de pini, mult mai puțini liberi  
>   * Alimentarea: regulatorul liniar (LDO)  
>   * Cele două porturi USB  
>   * Butoanele RST și BOOT  
>   * Secvența de pornire  
>   * Pe banc: verificări fără program scris de tine  
>   * Unghiul QA  
>
> * **[Sesiunea 25: Uneltele: ESP-IDF în VS Code și primul program](/ro/sessions/embedded-hil/session-25)** · Capitolul 4.2 din volum  
>   * ESP-IDF: cadrul de dezvoltare  
>   * Lanțul de compilare  
>   * Instalarea  
>   * Proiectul  
>   * Programul, rând cu rând  
>   * FreeRTOS: cine împarte timpul procesorului  
>   * Ieșirea push-pull  
>   * Scrierea în flash  
>   * Monitorul serial  
>   * Pe banc: trei oracole pentru același LED  
>   * Scriptul de verificare  
>   * Unghiul QA  
>
> * **[Sesiunea 26: GPIO din firmware: butonul, pull-up-ul intern, vibrația contactelor și întreruperile](/ro/sessions/embedded-hil/session-26)** · Capitolul 4.3 din volum  
>   * Montajul: J2 se închide  
>   * Configurarea completă: gpio_config  
>   * O apăsare, mai multe fronturi  
>   * Interogarea periodică (polling)  
>   * Filtrul prin numărare (debouncing)  
>   * Întreruperea: hardware-ul te anunță  
>   * Programul  
>   * Predicții  
>   * Scriptul de verificare  
>   * Pe banc  
>   * Unghiul QA  
>
> * **[Sesiunea 27: ADC din firmware: citirea TP4, zgomotul, medierea și calibrarea](/ro/sessions/embedded-hil/session-27)** · Capitolul 4.4 din volum  
>   * Aproximările succesive (SAR)  
>   * Referința: rigla cu care măsoară ADC-ul  
>   * Rezoluția: treptele  
>   * Același nod, alt număr la fiecare citire  
>   * Calibrarea din fabrică  
>   * Prin divizor, eroarea crește  
>   * Bugetul de eroare  
>   * Calibrarea în două puncte, pe placă  
>   * Programul  
>   * Scriptul de verificare  
>   * Pe banc  
>   * Unghiul QA  
>
> * **[Sesiunea 28: Comunicarea serială și primul test automat: pytest + pyserial](/ro/sessions/embedded-hil/session-28)** · Capitolul 4.5 din volum  
>   * Cerere și răspuns  
>   * Fluxul de octeți și încadrarea  
>   * Termenul limită  
>   * Linia READY și resetul din test  
>   * Programul de comenzi  
>   * Structura suitei  
>   * Fixture-urile  
>   * Testele  
>   * Testele testelor: placa simulată  
>   * Pe banc  
>   * Unghiul QA  
>
> * **[Sesiunea 29: Practic: montajul condus de firmware, verificat automat, cu raport](/ro/sessions/embedded-hil/session-29)** · Capitolul 4.6 din volum  
>   * Sesiunea de test, ca procedură  
>   * Configurația, pe placă  
>   * Testele împotriva fișei  
>   * Raportul  
>   * Trasabilitatea: ce verifică fiecare oracol  
>   * A doua placă: reproductibilitatea  
>   * Regula de decizie a sesiunii  
>   * Raportul ca Lab Note  
>   * Pe banc  
>   * Unghiul QA  
>

### **Modulul 5: Convertorul de nivel**
*De ce 3,3 V și 5 V nu se înțeleg direct, cum lucrează convertorul bidirecțional cu MOSFET, unde îi sunt limitele de viteză și cum le măsori automat.*

> * **[Sesiunea 30: Problema nivelurilor și convertorul bidirecțional cu MOSFET](/ro/sessions/embedded-hil/session-30)** · Capitolul 5.1 din volum  
>   * Un „1” e o tensiune, nu un număr  
>   * MOSFET-ul canal N  
>   * Un tranzistor, doi rezistori  
>   * Cele trei stări  
>   * Două proprietăți bune  
>   * Conflictul de drivere  
>   * Ce fel de convertor ai  
>   * Ce se întâmplă în timp (o privire înainte)  
>   * Pe banc: verificări statice, fără firmware  
>   * Unghiul QA  
>
> * **[Sesiunea 31: Dinamica și limitele convertorului; comparația cu alte tipuri](/ro/sessions/embedded-hil/session-31)** · Capitolul 5.2 din volum  
>   * Fronturi asimetrice  
>   * Cât de repede poate merge un canal  
>   * Cum măsori viteza fără osciloscop  
>   * Pull-up-ul nu e o sursă  
>   * Conflictul de drivere, cu cifre  
>   * Trei familii, trei filozofii  
>   * Cum alegi  
>   * Pe banc  
>   * Unghiul QA  
>
> * **[Sesiunea 32: Practic: bucla prin convertor, condusă de firmware și verificată automat](/ro/sessions/embedded-hil/session-32)** · Capitolul 5.3 din volum  
>   * Bucla  
>   * Numărătorul de impulsuri și poarta  
>   * Predicția  
>   * Suita de teste  
>   * Pe banc  
>   * Unghiul QA  
>

### **Modulul 6: Modulele MOSFET** · *în curând*
*MOSFET-ul ca întrerupător pentru sarcini reale: pragul la 3,3 V, rezistența, căldura, PWM, sarcini inductive, dioda flyback și verificarea automată a sarcinii.*

> * Sesiunea 33: MOSFET-ul ca întrerupător: pragul la 3,3 V, rezistența, căldura și poarta · Capitolul 6.1  
> * Sesiunea 34: Sarcini reale: PWM, comutare, sarcini inductive și sursa separată · Capitolul 6.2  
> * Sesiunea 35: Practic: sarcina comandată de firmware și verificată automat · Capitolul 6.3  

### **Modulul 7: Analizorul logic** · *în curând*
*Eșantionare și Nyquist, praguri și masă, capturi automate cu sigrok-cli din Python și analizorul folosit ca oracol independent în pytest.*

> * Sesiunea 36: Analizorul logic: eșantionarea, Nyquist, pragurile, masa și prima captură · Capitolul 7.1  
> * Sesiunea 37: Capturi automate: sigrok-cli din Python, decodoare și timpi cu incertitudine · Capitolul 7.2  
> * Sesiunea 38: Practic: analizorul ca oracol automat în pytest · Capitolul 7.3  

### **Modulul 8: Bancul HIL** · *în curând*
*A doua placă ca generator de stimuli, o singură suită pentru tot bancul, raportul care compară rulări, sesiunea de test, Lab Note-ul și decizia.*

> * Sesiunea 39: A doua placă: generatorul de stimuli și testul bancului · Capitolul 8.1  
> * Sesiunea 40: Orchestrarea: o singură suită pentru tot bancul și raportul care compară rulări · Capitolul 8.2  
> * Sesiunea 41: Practic: sesiunea de banc, Lab Note-ul și decizia · Capitolul 8.3  

---

## **🧰 Ce îți trebuie**

Cursul e construit în jurul unui laborator mic și ieftin. Lista completă e în **lista de pregătire în Excel** de mai sus: o completezi cu ce ai, ce îți lipsește și cât costă.

| Instrument / piesă | Unde îl înveți |
|---|---|
| Multimetru UNI-T UT139C | Modulul 1 |
| Letcon FNIRSI HS-02A, fludor Sn60/Pb40, flux, tresă | Modulul 2 |
| Breadboard, cabluri DuPont, rezistori | Modulul 3 |
| 2 × ESP32-S3 N16R8 | Modulul 4 și Modulul 8 |
| Convertor de nivel bidirecțional | Modulul 5 |
| Modul MOSFET | Modulul 6 |
| Analizor logic 8 canale, 24 MHz | Modulul 7 |
| VS Code + ESP-IDF, PulseView, Python cu pytest și pyserial | Modulele 4–8 |

Pentru Modulul 0 nu îți trebuie nimic în afară de hârtie, creion și, opțional, un calculator.

## **📖 Dicționar de notații**

::: details Deschide dicționarul (semn, cum se citește, ce înseamnă)


| Semn | Cum se citește | Ce înseamnă |
|---|---|---|
| Δ | „delta” | diferență, schimbare: valoarea finală minus valoarea inițială |
| / sau linia de fracție | „supra”, „împărțit la”, „pe” | împărțire; „pe” ca în „km pe oră” |
| · sau × | „ori” | înmulțire |
| = | „egal” | cele două părți au aceeași valoare |
| ≈ | „aproximativ egal” | am rotunjit |
| 10¹⁸ | „zece la puterea 18” | 1 urmat de 18 zerouri |
| 10⁻¹⁹ | „zece la minus 19” | 0,000…01, cu cifra 1 pe a 19-a zecimală |
| x² | „x la pătrat” | x · x |
| ρ | „ro” | rezistivitatea, o proprietate a materialului |
| [ ] | „unitatea de măsură a…” | [I] = A: curentul se măsoară în amperi |
| ∈ | „aparține” | valoarea se află în intervalul dat |
| R₁, U_in | „R unu”, „U in” | indicele e o etichetă, nu o putere și nu o înmulțire |
| V(t) | „V de t” | V în funcție de t; NU înseamnă „V ori t” |
| → | „tinde la” | se apropie de o valoare |
| lim | „limita” | valoarea spre care se apropie un rezultat |
| d (în dQ/dt) | „de” | un Δ infinit de mic |
| Σ | „sigma” | sumă: adună toți termenii de felul ăsta |
| ∫ | „integrala” | suma unor felii infinit de subțiri, adică aria |
| ‖ | „în paralel cu” | R₁ ‖ R₂ |
| ∞ | „infinit” | mai mare decât orice număr |
| log | „logaritm” | exponentul la care ridici 10 ca să obții numărul (0.3) |
| dB, dBm | „decibel” | logaritmul unui raport; dBm = față de 1 mW (0.3) |
| 4.7e3 | „patru virgulă șapte e trei” | notația din cod: 4,7 × 10³ (0.3) |
| π | „pi” | circumferința / diametrul ≈ 3,14159 (0.4) |
| θ, φ, ω | „teta”, „fi”, „omega” | unghi; fază; frecvență unghiulară ω = 2πf (0.4) |
| sin θ, cos θ | „sinus de teta” | înălțimea / poziția orizontală a unui punct pe cercul cu raza 1 (0.4) |
| √x | „radical din x” | numărul pozitiv care, înmulțit cu el însuși, dă x (0.4) |
| U_p, U_pp, U_rms | „U vârf”, „vârf la vârf”, „U RMS” | amplitudine; maxim − minim; rădăcina mediei pătratului (0.4) |
| C, F | „capacitate”, „farad” | C = Q / U: câtă sarcină pentru 1 V (0.5); atenție, C e și simbolul coulombului |
| τ | „tau” | constanta de timp τ = R · C, în secunde (0.5) |
| HBM, CDM, EOS | — | modelul corpului uman; modelul componentei încărcate; suprasolicitare electrică (0.5) |

:::
