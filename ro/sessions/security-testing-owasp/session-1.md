# Sesiunea 1: Threat Modeling și Cartografierea Suprafeței de Atac pentru QA

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/security-testing-owasp/session-1.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="https://github.com/gdatcu/qualiadept-security-testing-owasp" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>Laborator FinPulse pe GitHub</a>
</div>

Un test funcțional îți spune dacă aplicația face ce **trebuie**. Un test de securitate îți spune dacă aplicația face și ce **nu trebuie**: dacă un utilizator din altă organizație îți poate citi rapoartele, dacă un câmp ascuns din formular poate fi schimbat, dacă un link uitat în producție dă acces la configurația serverului. Diferența dintre cele două nu ține de unelte, ci de **felul în care privești aplicația**. Înainte să trimită prima cerere de test, un inginer QA senior își face o hartă: ce date intră, pe unde intră, cine are voie să le trimită și ce s-ar putea strica. În această primă sesiune construim împreună acea hartă pentru **FinPulse**, aplicația de laborator pe care o vei folosi în tot cursul.

**La finalul acestei sesiuni vei putea:**

- să explici de ce o suită de teste funcționale 100% verde **nu** garantează un release sigur și care este rolul QA în securitate (și ce **nu** este: nu înlocuiește pentest-ul);
- să folosești vocabularul corect: **amenințare, vulnerabilitate, risc, exploit, control**, plus identificatorii **CWE**, **CVE** și scorul **CVSS 4.0**;
- să te orientezi în standardele OWASP pe care le vom folosi: **OWASP Top 10** (ediția 2021, pe care e construit cursul, și maparea ei la ediția **2025**), **OWASP API Security Top 10 2023**, **ASVS 5.0** și ghidul de testare **WSTG**;
- să instalezi și să pornești laboratorul **FinPulse** (Node.js sau Docker), să comuți între modul **vulnerabil** și modul **securizat** și să te autentifici cu cele **4 conturi de test**;
- să aplici **regulile de etică** ale cursului: testezi doar ce ți s-a permis, doar cu payload-uri nedistructive, și raportezi responsabil;
- să desenezi o **diagramă de flux de date (DFD)** cu **granițe de încredere** (*trust boundaries*) și să spui ce date le traversează;
- să rulezi **STRIDE-lite** pe un user story în 10 minute și să derivezi **abuse cases** și criterii de acceptanță de securitate;
- să construiești o **Matrice a Suprafeței de Atac** (*Attack Surface Matrix*) și să o prioritizezi după risc;
- să scrii primul **raport de vulnerabilitate** în standardul QualiAdept și primul test **Playwright** de securitate.

::: danger ⚖️ Doar pe medii autorizate
Tot ce faci în acest curs rulezi **exclusiv** pe laboratorul local FinPulse (`http://localhost:3000`) sau pe OWASP Juice Shop pornit de tine în Docker. **Nu** trimiți niciun payload către site-uri reale, către aplicația angajatorului fără acord scris sau către servicii terțe „doar ca să vezi ce se întâmplă”. Folosești doar payload-uri de **detecție**, nedistructive: nimic care șterge date, nimic care încearcă să blocheze un serviciu. Regulile complete sunt în Capitolul 4 și se aplică din prima zi.
:::

> 💡 Știai că? Toate cererile HTTP și răspunsurile marcate cu promptul `qa@finpulse-lab:~$` din acest suport au fost **rulate pe laboratorul FinPulse real**, în ambele moduri (vulnerabil și securizat), într-un pipeline GitHub Actions al cursului. Ieșirile sunt copiate din transcrierile acelor rulări; corpurile lungi sunt scurtate cu `…`. Testele Playwright din text fac parte din suita `security-tests/tests/s1` a laboratorului și trec în CI.

## Capitolul 1: De ce testele funcționale verzi nu garantează un release sigur 🛡️

::: info 🧠 Perspectivă
În cursul de Testare Manuală ai învățat să scrii cazuri de test din cerințe: pentru fiecare criteriu de acceptanță, un scenariu pozitiv și câteva negative. În cursurile de automatizare (Python, Java/Kotlin) ai transformat acele scenarii în cod, iar în cursul de Linux le-ai rulat într-un pipeline CI. Toată această muncă verifică **comportamentul intenționat**. Securitatea începe acolo unde se termină cerința scrisă: în ce se întâmplă când cineva folosește aplicația altfel decât și-a imaginat Product Owner-ul.
:::

### 1.1 Ce verifică un test funcțional și ce nu verifică

Să luăm o funcționalitate simplă din FinPulse: un analist descarcă un raport financiar al organizației lui. Suita de regresie are trei teste, toate verzi:

- `POST /api/v1/reports` creează un raport pentru Org Alpha → **PASS**;
- `GET /api/v1/reports/1043401` întoarce raportul cu titlul corect → **PASS**;
- lista `GET /api/v1/reports` afișează rapoartele organizației, paginat → **PASS**.

Niciunul dintre aceste teste nu pune întrebările care contează pentru securitate:

- Ce se întâmplă dacă **Bob**, analist în **Org Beta**, cere `GET /api/v1/reports/1043401`, care aparține Org Alpha?
- Ce se întâmplă dacă cererea vine **fără token**, cu un token **expirat** sau cu un token obținut **înainte de logout**?
- Ce se întâmplă dacă id-ul nu este un număr, ci `abc`? Primim un mesaj generic sau un **stack trace** cu căile fișierelor de pe server?
- Ce se întâmplă dacă un utilizator cu rol **viewer** apelează direct `POST /api/v1/admin/export`, chiar dacă butonul nu apare în interfața lui?

Toate aceste scenarii sunt **comportament neintenționat**. Nimeni nu le-a scris în user story, deci nimeni nu le-a testat. Exact acolo apar vulnerabilitățile.

![Foto 1 — Bletchley Park, sediul spărgătorilor de coduri britanici](/images/sessions/security-testing-owasp/photos/sec_s1_bletchley.jpg)
<span class="image-caption">**Foto 1** — Conacul de la Bletchley Park, sediul spărgătorilor de coduri britanici în al Doilea Război Mondial. Acolo s-a demonstrat la scară mare ideea care stă la baza testării de securitate: un sistem se evaluează gândind ca adversarul, nu ca proiectantul. Sursa: DeFacto, Wikimedia Commons, licență CC BY-SA 4.0 ([pagina fotografiei pe Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bletchley_Park_Mansion.jpg)).</span>

![Fig. 1 — Ce acoperă testele funcționale și ce rămâne descoperit](/images/sessions/security-testing-owasp/sec_s1/fig01_functional_vs_security.png)
<span class="image-caption">**Fig. 1** — Ce acoperă testele funcționale și ce rămâne descoperit:</span>

- Cercul din stânga este **comportamentul specificat**: ce scrie în user story și în criteriile de acceptanță. Testele funcționale stau aproape în întregime aici.
- Cercul din dreapta este **comportamentul real** al aplicației, așa cum a fost implementat, cu tot ce face framework-ul „din oficiu”.
- Zona comună este ce funcționează conform cerinței. Zona din dreapta, în afara specificației, este comportamentul **pe care nu l-a cerut nimeni**: un endpoint de debug rămas activ, un câmp JSON acceptat în plus, o eroare care afișează prea mult.
- **Concluzia:** testarea de securitate înseamnă să explorezi sistematic zona din dreapta. Threat modeling-ul îți spune **unde** să cauți, ca să nu cauți la nimereală.

### 1.2 De ce acum: mai mult cod, mai repede

Asistenții AI generează astăzi endpoint-uri, interogări ORM și componente de interfață în câteva minute. Echipele livrează mai mult cod pe sprint decât oricând, iar o bună parte din el nu a fost scris rând cu rând de un om care să se întrebe „ce se întâmplă dacă…?”. Codul generat arată corect și trece testele funcționale, pentru că testele funcționale au fost scrise pentru același comportament intenționat. Dar un model AI completează după tipare: dacă exemplele din care a învățat nu verificau tenant-ul la fiecare interogare, nici codul generat nu îl va verifica.

Pentru QA, asta înseamnă două lucruri:

- **Volumul** de cod nou pe sprint crește, deci și numărul de locuri unde se poate strecura o problemă de securitate;
- **Viteza** de reparare contează: un defect de autorizare prins în sprint se repară în câteva minute (o condiție `WHERE tenant_id = ?`), același defect găsit după un incident în producție costă investigație, notificări către clienți, poate amenzi GDPR.

### 1.3 Rolul QA în securitate: ce este și ce nu este

Testarea de securitate făcută de QA **nu înlocuiește** testul de penetrare (*pentest*) anual făcut de specialiști și nici programul de *bug bounty*. Ea are un alt rol: să prindă **devreme**, **sistematic** și **repetabil** defectele cu impact mare din categoriile OWASP Top 10, în același sprint în care au fost introduse.

| Aspect | Testarea de securitate în QA (acest curs) | Pentest / Red Team |
|---|---|---|
| Când | În fiecare sprint, pe fiecare user story | O dată pe an sau înainte de lansări mari |
| Cine | Inginerul QA, cu sprijinul unui Security Champion | Specialiști externi sau o echipă dedicată |
| Ce caută | Defecte OWASP Top 10 cu impact mare: acces, configurare, autentificare, injecție | Lanțuri complexe de atac, ocolirea apărărilor, inginerie socială |
| Cum | Matrice de testare, cereri curl/Postman, teste Playwright în CI | Unelte avansate, exploatare manuală, creativitate |
| Rezultat | Bug-uri în backlog, reparate în sprint, teste de regresie automate | Raport de pentest, plan de remediere |

Un **Security Champion** este un membru al echipei (dezvoltator sau tester) care are un interes și o pregătire suplimentară în securitate și face legătura cu echipa de securitate a companiei. Mulți ingineri QA care parcurg un curs ca acesta devin Security Champions în echipele lor.

::: tip 💡 Analogia QualiAdept: „Inspectorul de bloc, nu echipa de intervenție”
Pentesterul este ca echipa de pompieri care face un exercițiu complet o dată pe an: simulează un incendiu real, verifică evacuarea, testează limitele clădirii. Inginerul QA cu reflexe de securitate este ca inspectorul care trece **săptămânal** prin bloc: observă ușa de incendiu blocată cu o cutie, hidrantul fără presiune, cablul descoperit din subsol. Nu face exercițiul complet, dar prinde problemele simple **înainte** să devină incendii. Ai nevoie de amândoi.
:::

### 1.4 Vocabularul de bază: amenințare, vulnerabilitate, risc

În rapoarte și în discuțiile cu echipa de securitate vei folosi câțiva termeni cu sens precis. Merită să îi folosești corect din prima zi:

- **Activ** (*asset*): ce vrem să protejăm. În FinPulse: rapoartele financiare ale clienților, datele personale ale utilizatorilor, banii din portofel, cheile API.
- **Amenințare** (*threat*): ceva rău care **s-ar putea** întâmpla unui activ. Exemplu: „un utilizator din Org Beta citește rapoartele Org Alpha”.
- **Actor de amenințare** (*threat actor*): cine ar putea face asta: un utilizator curios, un fost angajat, un concurent, un bot automat.
- **Vulnerabilitate** (*vulnerability*): slăbiciunea concretă care face amenințarea posibilă. Exemplu: „endpoint-ul `GET /reports/:id` nu verifică tenant-ul utilizatorului”.
- **Exploit**: metoda concretă prin care vulnerabilitatea este folosită. Exemplu: „Bob schimbă id-ul din URL cu 1043401”.
- **Impact**: ce se pierde dacă se întâmplă: confidențialitatea datelor, integritatea lor, disponibilitatea serviciului, reputația, bani.
- **Risc** (*risk*): combinația dintre **probabilitate** (cât de ușor și cât de probabil este) și **impact** (cât de grav). Prioritizăm după risc, nu după cât de „spectaculos” sună un bug.
- **Control** (*control, countermeasure*): măsura care reduce riscul: verificarea tenant-ului, limitarea numărului de cereri, un header de securitate.

![Foto 2 — O mașină Enigma](/images/sessions/security-testing-owasp/photos/sec_s1_enigma.jpg)
<span class="image-caption">**Foto 2** — O mașină de criptare Enigma. Un detaliu de design (o literă nu era niciodată criptată în ea însăși) a fost o **vulnerabilitate**; metodele criptanaliștilor care au folosit-o au fost **exploit-ul**. Diferența dintre cei doi termeni contează și în rapoartele tale. Sursa: Robert-brook, Wikimedia Commons, licență CC0 (dedicare în domeniul public) ([pagina fotografiei pe Wikimedia Commons](https://commons.wikimedia.org/wiki/File:An_Enigma_machine.jpg)).</span>

![Fig. 2 — Lanțul amenințare → vulnerabilitate → impact și locul controlului](/images/sessions/security-testing-owasp/sec_s1/fig02_risk_chain.png)
<span class="image-caption">**Fig. 2** — Lanțul amenințare → vulnerabilitate → impact și locul controlului:</span>

- Un **actor** cu o anumită motivație creează o **amenințare** asupra unui **activ**.
- Amenințarea devine realitate doar dacă există o **vulnerabilitate** pe care actorul o poate exploata.
- Rezultatul este un **impact** asupra confidențialității (C), integrității (I) sau disponibilității (A) – triada **CIA**.
- **Controlul** se pune pe lanț, cât mai devreme: un control bun face exploit-ul imposibil, nu doar mai greu.
- **Concluzia:** când scrii un raport, numește explicit fiecare verigă. „Bob poate citi raportul lui Alice” este mai puternic decât „API-ul are o problemă de autorizare”.

### 1.5 CWE, CVE, CVSS: trei acronime care apar în orice raport

- **CWE** (*Common Weakness Enumeration*, întreținut de MITRE) este catalogul **tipurilor** de slăbiciuni. Exemple: `CWE-639` (Authorization Bypass Through User-Controlled Key, adică IDOR/BOLA), `CWE-209` (Generation of Error Message Containing Sensitive Information), `CWE-79` (Cross-site Scripting). Un CWE descrie o **clasă** de probleme, nu un produs anume.
- **CVE** (*Common Vulnerabilities and Exposures*) identifică o vulnerabilitate **concretă** într-un produs anume, cu un id de forma `CVE-2021-44228`. Bug-urile găsite în aplicația companiei tale **nu** primesc CVE (decât dacă produsul este distribuit public); ele primesc un id intern din Jira.
- **CVSS** (*Common Vulnerability Scoring System*, publicat de FIRST) dă un **scor de severitate** între 0.0 și 10.0. Versiunea curentă este **CVSS 4.0** (publicată de FIRST în noiembrie 2023). Scorul se calculează dintr-un **vector** de metrici, de exemplu `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N`.

![Fig. 3 — Anatomia unui vector CVSS 4.0 (metricile de bază)](/images/sessions/security-testing-owasp/sec_s1/fig03_cvss_vector.png)
<span class="image-caption">**Fig. 3** — Anatomia unui vector CVSS 4.0 (metricile de bază):</span>

- **Exploatabilitatea**: `AV` (vectorul de atac: N = rețea, A = rețea adiacentă, L = local, P = fizic), `AC` (complexitatea: L = scăzută, H = ridicată), `AT` (cerințe de atac: N = niciuna, P = prezente), `PR` (privilegii necesare: N = niciunul, L = utilizator obișnuit, H = administrator), `UI` (interacțiunea utilizatorului: N = niciuna, P = pasivă, A = activă).
- **Impactul asupra sistemului vulnerabil**: `VC`, `VI`, `VA` (confidențialitate, integritate, disponibilitate; H / L / N).
- **Impactul asupra sistemelor ulterioare** (*subsequent systems*): `SC`, `SI`, `SA`, de exemplu alte servicii afectate în lanț.
- Vectorul din figură descrie un bug de tip „orice utilizator autentificat poate citi date confidențiale ale altei organizații, prin rețea, fără efort”: scorul calculat este **7.1 (High)**.
- **Concluzia:** nu ghici severitatea. Alege metricile, calculează scorul cu calculatorul oficial FIRST (`https://www.first.org/cvss/calculator/4.0`) și pune **vectorul** în raport, ca oricine să poată reface calculul.

> 💡 Știai că? Scorurile CVSS din acest curs au fost calculate cu **codul oficial** al calculatorului CVSS 4.0 publicat de FIRST pe GitHub (`FIRSTdotorg/cvss-v4-calculator`), rulat local pe vectorii din rapoarte. De exemplu, vectorul de referință `AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N` dă exact **9.3 (Critical)**, ca în calculatorul de pe site.

::: warning 🕵️ Ochiul de Tester: Severitatea nu este prioritatea
CVSS măsoară **severitatea tehnică** a unei vulnerabilități, nu cât de repede trebuie reparată în produsul tău. Un bug CVSS 6.9 într-un endpoint public care expune emailurile tuturor clienților poate fi mai urgent decât un 8.x într-un modul intern folosit de trei administratori. În raportul QualiAdept vei completa ambele câmpuri: **Severitate** (din CVSS, obiectivă) și **Prioritate propusă** (din contextul de business, argumentată). Decizia finală de prioritate o ia echipa, nu calculatorul.
:::

::: info 🧪 Exercițiu de reflexie
Gândește-te la ultima aplicație pe care ai testat-o. Scrie trei scenarii de **comportament neintenționat** pe care nu le-a testat nimeni: unul legat de acces (cine poate vedea ce), unul legat de date de intrare neașteptate și unul legat de ce se întâmplă când ceva eșuează (eroare, timeout, serviciu indisponibil). Pentru fiecare, numește activul, actorul și impactul.
:::

## Capitolul 2: Harta standardelor – OWASP Top 10 (2021 ↔ 2025), API Top 10, ASVS, WSTG 🗺️

::: info 🧠 Perspectivă
În testarea funcțională ai învățat să legi fiecare caz de test de o cerință (matricea de trasabilitate din cursul de Testare Manuală). În securitate facem același lucru, doar că cerințele vin din standarde publice, recunoscute de toată industria. Când un raport spune „A01 / CWE-639 / WSTG-ATHZ-04”, orice dezvoltator, auditor sau client înțelege imediat despre ce e vorba. Trasabilitatea este superputerea QA-ului și în securitate.
:::

### 2.1 OWASP și Top 10: un document de conștientizare, nu o listă de bifat

**OWASP** (*Open Worldwide Application Security Project*, fost *Open Web Application Security Project*) este o fundație nonprofit care publică gratuit standarde, ghiduri și unelte pentru securitatea aplicațiilor: OWASP Top 10, ASVS, WSTG, ZAP, Juice Shop, Cheat Sheet Series și multe altele.

**OWASP Top 10** este cel mai cunoscut dintre ele: o listă a celor mai critice **10 categorii de riscuri** pentru aplicațiile web, construită din date despre aplicații testate și dintr-un sondaj al comunității. Două lucruri sunt importante pentru un QA:

- Top 10 este un **document de conștientizare** (*awareness document*), nu un standard complet. O aplicație care „nu are nimic din Top 10” nu este automat sigură. Pentru o listă completă de cerințe verificabile există ASVS (secțiunea 2.4).
- Fiecare categorie grupează **mai multe CWE-uri**. De exemplu, Broken Access Control include IDOR, lipsa verificărilor de rol, CORS greșit configurat, path traversal și altele.

![Foto 3 — Prezentare la conferința OWASP AppSec Denver](/images/sessions/security-testing-owasp/photos/sec_s1_owasp.jpg)
<span class="image-caption">**Foto 3** — O prezentare la conferința OWASP AppSec din Denver. OWASP este o comunitate deschisă: standardele pe care le folosim în curs sunt scrise și revizuite de voluntari din toată lumea, iar conferințele AppSec sunt locul unde se discută noile tehnici. Sursa: Nan Palmero from San Antonio, TX, USA, Wikimedia Commons, licență CC BY 2.0 ([pagina fotografiei pe Wikimedia Commons](https://commons.wikimedia.org/wiki/File:John_Dickson_at_OWASP_AppSec_Denver_%2815289106595%29.jpg)).</span>

### 2.2 Ediția 2021 și ediția 2025: maparea folosită în curs

Cursul (și programa de pe platformă) folosește **numerotarea OWASP Top 10 2021**, cea cu care lucrează încă majoritatea echipelor, a uneltelor și a contractelor. Între timp, OWASP a publicat ediția **OWASP Top 10:2025**. Am verificat lista finală pe owasp.org: are **două categorii noi** și **o consolidare**:

- **SSRF** (fostul A10:2021) a fost **inclus** în **A01:2025 Broken Access Control**;
- **A03:2025 Software Supply Chain Failures** extinde fostul A06:2021 (componente vulnerabile) la tot lanțul de aprovizionare: dependențe, sisteme de build, distribuție;
- **A10:2025 Mishandling of Exceptional Conditions** este **nouă**: tratarea greșită a erorilor, logica care „cade deschis” (*fail open*), condițiile anormale.
- **Security Misconfiguration** a urcat de pe locul 5 pe locul **2**.

Regula cursului: **păstrăm numerotarea 2021 ca structură** (o vezi pe platformă și în titlurile sesiunilor) și **adăugăm nota 2025** ori de câte ori o categorie s-a mutat. În rapoartele tale poți scrie ambele, de exemplu `A05:2021 / A02:2025 Security Misconfiguration`.

| OWASP Top 10 2021 (structura cursului) | OWASP Top 10 2025 | Ce s-a schimbat | Sesiunea din curs |
|---|---|---|---|
| A01 Broken Access Control | A01 Broken Access Control | Rămâne pe locul 1; **include acum și SSRF** | S4 (+ SSRF în S7) |
| A02 Cryptographic Failures | A04 Cryptographic Failures | Coboară două locuri | S7 |
| A03 Injection (inclusiv XSS) | A05 Injection | Coboară două locuri; XSS rămâne aici | S5, S6 |
| A04 Insecure Design | A06 Insecure Design | Coboară două locuri | S1, S7 |
| A05 Security Misconfiguration | **A02** Security Misconfiguration | **Urcă de pe 5 pe 2** | S2 |
| A06 Vulnerable and Outdated Components | **A03 Software Supply Chain Failures** | **Extinsă** la tot lanțul de aprovizionare | S8 |
| A07 Identification and Authentication Failures | A07 Authentication Failures | Același loc, nume scurtat | S3 |
| A08 Software and Data Integrity Failures | A08 Software or Data Integrity Failures | Același loc | S8 |
| A09 Security Logging and Monitoring Failures | A09 Security Logging and **Alerting** Failures | Același loc; accent pe alertare | S8 |
| A10 Server-Side Request Forgery (SSRF) | *(inclusă în A01:2025)* | Consolidată în Broken Access Control | S7 |
| – | **A10 Mishandling of Exceptional Conditions** | **Categorie nouă** | S2 (erori), S7 |

![Fig. 4 — Maparea OWASP Top 10: 2021 → 2025](/images/sessions/security-testing-owasp/sec_s1/fig04_owasp_2021_2025.png)
<span class="image-caption">**Fig. 4** — Maparea OWASP Top 10: 2021 → 2025:</span>

- Fiecare linie leagă o categorie din 2021 (stânga) de locul ei în 2025 (dreapta).
- Liniile **portocalii** marchează schimbările mari: Misconfiguration urcă pe locul 2, Vulnerable Components devine Software Supply Chain Failures, SSRF intră în A01.
- Căsuța verde din dreapta jos este singura categorie fără corespondent în 2021: **A10:2025 Mishandling of Exceptional Conditions**.
- **Concluzia:** conținutul categoriilor s-a schimbat puțin; s-au schimbat ordinea și granițele dintre ele. Ce înveți pe structura 2021 rămâne valabil pentru 2025.

> 💡 Știai că? Ediția 2025 a analizat date pentru peste 2,8 milioane de aplicații și 589 de CWE-uri, față de aproape 400 în 2021. Opt categorii au fost alese din date, iar două au fost propuse de comunitate prin sondaj, pentru că datele privesc mereu în trecut: o problemă nouă apare în date abia după ce uneltele învață să o detecteze automat.

### 2.3 OWASP API Security Top 10 2023

FinPulse, ca majoritatea aplicațiilor moderne, este în mare parte un **API**: interfața web doar apelează endpoint-uri JSON. Pentru API-uri, OWASP publică o listă separată, **OWASP API Security Top 10**, ediția curentă **2023**. O vei întâlni des, mai ales în sesiunile despre acces (S4) și despre logica de business (S7):

| ID | Categoria (API Top 10 2023) | Pe scurt, pentru QA | Sesiunea |
|---|---|---|---|
| API1 | Broken Object Level Authorization (BOLA) | Schimbi id-ul unui obiect și primești obiectul altcuiva | S4 |
| API2 | Broken Authentication | Login, token-uri, resetare de parolă slabe | S3 |
| API3 | Broken Object Property Level Authorization | Vezi sau modifici **câmpuri** la care nu ai drept (over-fetching, mass assignment) | S4, S7 |
| API4 | Unrestricted Resource Consumption | Fără limite de cereri, de dimensiune, de cost | S3, S6 |
| API5 | Broken Function Level Authorization (BFLA) | Un rol mic apelează o **funcție** de admin | S4 |
| API6 | Unrestricted Access to Sensitive Business Flows | Un flux de business abuzat automat (cupoane, rezervări) | S7 |
| API7 | Server Side Request Forgery | Serverul face cereri către adrese alese de atacator | S7 |
| API8 | Security Misconfiguration | Header-e, CORS, erori, rute de debug | S2 |
| API9 | Improper Inventory Management | Versiuni vechi de API și endpoint-uri uitate | S1, S2 |
| API10 | Unsafe Consumption of APIs | Încredere oarbă în răspunsurile API-urilor terțe | S7 |

API9 este direct legat de această sesiune: **nu poți testa un endpoint pe care nu știi că există**. Matricea suprafeței de atac din Capitolul 8 este și un inventar de API.

### 2.4 ASVS 5.0: cerințele verificabile

**ASVS** (*Application Security Verification Standard*) este lista completă de **cerințe de securitate verificabile** pentru o aplicație. Versiunea curentă este **ASVS 5.0.0**, publicată de OWASP în mai 2025 (înlocuiește 4.0.3). Pentru QA, ASVS este cel mai apropiat lucru de o specificație de securitate: fiecare cerință poate deveni un caz de test.

- ASVS are **trei niveluri**: **L1** (minimul pentru orice aplicație), **L2** (aplicații care gestionează date sensibile, recomandat pentru majoritatea aplicațiilor de business, deci și pentru FinPulse) și **L3** (aplicații critice: bănci, sănătate, infrastructură).
- Cerințele sunt grupate pe **capitole** (în 5.0: de exemplu *Authentication*, *Session Management*, *Authorization*, *Web Frontend Security*, *API and Web Service*, *Configuration*, *Security Logging and Error Handling*, *File Handling*, *Cryptography*).
- În curs citez ASVS la nivel de **capitol**. Când scrii cazuri de test pentru proiectul tău real, coboară la cerința exactă (id-ul are forma `V<capitol>.<secțiune>.<cerință>`) din documentul oficial `asvs.owasp.org`.

### 2.5 WSTG: cum testezi, pas cu pas

**WSTG** (*Web Security Testing Guide*) răspunde la întrebarea „**cum** testez asta?”. Fiecare test are un id stabil de forma `WSTG-<CATEGORIE>-<NN>`, pe care îl vom pune în fiecare matrice de testare din curs. Versiunea stabilă este **WSTG v4.2**. Categoriile pe care le vei întâlni:

| Prefix WSTG | Categoria | Exemple de teste din curs |
|---|---|---|
| `WSTG-INFO` | Information Gathering | INFO-06 identificarea punctelor de intrare, INFO-10 harta arhitecturii (S1), INFO-02 fingerprinting (S2) |
| `WSTG-CONF` | Configuration and Deployment Management | CONF-05 interfețe de administrare, CONF-07 HSTS, CONF-12 CSP (S2) |
| `WSTG-IDNT` / `WSTG-ATHN` | Identity / Authentication | enumerarea utilizatorilor, blocarea contului (S3) |
| `WSTG-ATHZ` | Authorization | ATHZ-02 ocolirea schemei de autorizare, ATHZ-04 IDOR (S4) |
| `WSTG-SESS` | Session Management | atributele cookie-urilor, logout, CSRF (S3, S6) |
| `WSTG-INPV` | Input Validation | XSS, SQLi, NoSQLi, command injection, SSRF (S5–S7) |
| `WSTG-ERRH` | Error Handling | ERRH-01 tratarea erorilor, ERRH-02 stack traces (S2) |
| `WSTG-BUSL` | Business Logic | manipularea fluxurilor, condiții de cursă, upload (S6, S7) |
| `WSTG-CLNT` | Client-side | DOM XSS, CORS (CLNT-07), clickjacking (CLNT-09) (S2, S6) |

![Fig. 5 — Trasabilitatea în securitate: de la risc la test și la raport](/images/sessions/security-testing-owasp/sec_s1/fig05_traceability.png)
<span class="image-caption">**Fig. 5** — Trasabilitatea în securitate: de la risc la test și la raport:</span>

- **OWASP Top 10 / API Top 10** îți spun **ce riscuri** contează (categoria).
- **CWE** numește **slăbiciunea** exactă din categorie.
- **ASVS** îți dă **cerința** pe care aplicația trebuie să o îndeplinească (ce înseamnă „corect”).
- **WSTG** îți dă **procedura de test** (cum verifici).
- **CVSS 4.0** dă **severitatea** bug-ului găsit, iar raportul QualiAdept leagă totul într-un singur document.
- **Concluzia:** un caz de test de securitate bun are mereu cel puțin o categorie OWASP, un CWE și un id WSTG. Le vei găsi în fiecare matrice din curs.

::: warning 🕵️ Ochiul de Tester: Trasabilitatea câștigă discuțiile
Când raportezi „am găsit o problemă de securitate”, primești adesea întrebarea „e chiar o problemă sau e doar teoretic?”. Un raport cu `A01:2021 / API1:2023 / CWE-639 / WSTG-ATHZ-04 / CVSS 4.0 7.1 High`, cu cererea și răspunsul exact, nu mai lasă loc de interpretare: categoria este recunoscută de industrie, procedura de test este publică, iar scorul poate fi recalculat de oricine. Folosește trasabilitatea ca să mutați discuția de la „dacă” la „când reparăm”.
:::

::: info 🧪 Exercițiu de reflexie
Alege trei bug-uri reale pe care le-ai raportat (sau pe care le-ai văzut în backlog-ul echipei). Pentru fiecare, încearcă să găsești categoria OWASP Top 10 (2021 și 2025), un CWE potrivit și un id WSTG. La care dintre ele a fost cel mai greu și de ce?
:::

## Capitolul 3: FinPulse – laboratorul tău de securitate 🏦

::: info 🧠 Perspectivă
În cursul de Python ai testat API-ul hapifyMe, iar în cursul Java/Kotlin ai automatizat OrangeHRM. Acolo nu aveai voie să „spargi” nimic: erau aplicații demonstrative publice, folosite de mii de oameni. Pentru securitate avem nevoie de altceva: o aplicație **a ta**, care rulează pe laptopul tău, are vulnerabilități **intenționate** și pe care le poți repara cu un singur comutator. Asta este FinPulse.
:::

### 3.1 Povestea: un SaaS B2B multi-tenant pentru analiză financiară

**FinPulse** este un portal SaaS (*Software as a Service*) imaginar, folosit de mai multe companii-client pentru rapoarte financiare, facturi, tranzacții, comenzi și un portofel intern. Fiecare companie-client este un **tenant** (chiriaș): datele ei stau în aceeași aplicație și în aceeași bază de date cu ale celorlalți, separate doar **logic**, printr-un câmp `tenantId`. Această arhitectură, numită **multi-tenant**, este foarte răspândită (CRM-uri, ERP-uri, platforme de facturare) și are un risc specific: dacă o singură interogare uită filtrul de tenant, o companie vede datele alteia.

În laborator există doi tenanți:

- **Org Alpha SRL** (`t-alpha`): clientul principal, cu trei utilizatori (un analist, un administrator și un viewer);
- **Org Beta SA** (`t-beta`): un al doilea client, cu un analist. Rolul lui în curs este simplu: **Bob nu are voie să vadă nimic din Org Alpha**, iar Alice nu are voie să vadă nimic din Org Beta.

Rolurile sunt ierarhice: **viewer** (doar citește) < **analyst** (creează rapoarte, comentarii, exporturi) < **admin** (gestionează utilizatorii organizației).

### 3.2 Cele 4 conturi de test

Pe tot parcursul cursului folosești aceleași patru conturi. Păstrează tabelul la îndemână: aproape fiecare test de securitate are nevoie de **cel puțin două** conturi (de exemplu, unul care deține un obiect și unul care încearcă să-l acceseze).

| Alias în curs | Id | Email | Parolă | Tenant | Rol |
|---|---|---|---|---|---|
| `tenantA_user` | 1001 | `alice@alpha.finpulse.test` | `Alpha#2026` | `t-alpha` (Org Alpha SRL) | analyst |
| `admin_user` | 1002 | `admin@alpha.finpulse.test` | `Admin#2026` | `t-alpha` | admin |
| `viewer_user` | 1003 | `vera@alpha.finpulse.test` | `Viewer#2026` | `t-alpha` | viewer |
| `tenantB_user` | 2001 | `bob@beta.finpulse.test` | `Beta#2026` | `t-beta` (Org Beta SA) | analyst |

Câteva date din seed pe care le vei reîntâlni: rapoartele au id-uri **secvențiale** începând cu `1043401` (1043401, 1043403 și 1043405 sunt ale Org Alpha, 1043402, 1043404 și 1043406 ale Org Beta; 1043402, 1043404 și 1043405 sunt confidențiale), facturile au id-uri **UUID**, iar fiecare utilizator are în portofel **100.00 EUR**.

> 💡 Știai că? Domeniul `.test` din adresele de email este **rezervat** prin RFC 2606 pentru teste și documentație: nu poate fi înregistrat de nimeni, deci un email trimis „din greșeală” către `alice@alpha.finpulse.test` nu ajunge niciodată la o persoană reală. Folosește domenii rezervate (`.test`, `.example`, `example.com`) și în datele de test din proiectele tale.

### 3.3 Arhitectura: ce rulează și unde

Pe slide-urile de arhitectură ale unei companii reale, FinPulse ar arăta ca în stânga figurii de mai jos: browser, API Gateway, mai multe microservicii, PostgreSQL și MongoDB, stocare de fișiere, servicii externe. În laborator, totul este comprimat într-o **singură aplicație Node.js (Express)** care rulează local, cu aceleași rute și aceleași tipuri de date, ca să poți porni totul cu o singură comandă.

![Fig. 6 — Arhitectura FinPulse: modelul „de producție” și laboratorul local](/images/sessions/security-testing-owasp/sec_s1/fig06_finpulse_architecture.png)
<span class="image-caption">**Fig. 6** — Arhitectura FinPulse: modelul „de producție” și laboratorul local:</span>

- **Clienții** (browserul cu interfața web, Postman, curl, scripturi Playwright) vorbesc cu API-ul prin HTTP, pe `http://localhost:3000`.
- **API-ul** are baza `/api/v1` și module separate: autentificare (`/auth`), rapoarte, facturi, comenzi, tranzacții, clienți, profil, upload, portofel, cupoane, webhook-uri, administrare.
- **Datele** stau în memorie și sunt refăcute la fiecare pornire din fișierul `lab/seed/seed.json`: o bază SQL (sql.js, compatibilă SQLite) pentru tranzacții și o colecție în stil MongoDB (mingo) pentru clienți.
- **Rutele operaționale** (`/metrics`, `/actuator/*`, `/graphql`, `/.env`) există intenționat, ca să le poți audita în Sesiunea 2.
- **Rutele de laborator** (`/__lab/*`) sunt doar pentru curs: informații despre mod, resetarea datelor, o cutie poștală falsă, un serviciu de metadate cloud fals pentru SSRF. Nu există în nicio aplicație reală.
- **Concluzia:** arhitectura e simplificată, dar **granițele de încredere** sunt aceleași ca în producție. Asta contează pentru threat modeling.

### 3.4 Două moduri: vulnerabil și securizat

Fiecare vulnerabilitate din curs este implementată **de două ori**, în spatele aceleiași rute: o dată greșit (cum apare des în aplicații reale) și o dată corect (remedierea pe care o învățăm). Comutatorul este variabila de mediu `FINPULSE_MODE`:

- `FINPULSE_MODE=vulnerable` (implicit): modul în care **găsești** bug-urile;
- `FINPULSE_MODE=secure`: modul în care **verifici remedierea** (*retest*) și în care trebuie să treacă testele de regresie.

Fiecare răspuns HTTP poartă header-ul `X-FinPulse-Mode: vulnerable` sau `secure`, iar interfața web afișează un banner **roșu „VULNERABLE”** sau **verde „SECURE”**. Înainte de orice test, verifică modul: o captură de ecran sau un raport făcut „în modul greșit” este cea mai frecventă confuzie în primele sesiuni.

![Fig. 7 — Aceeași rută, două comportamente: modul vulnerabil și modul securizat](/images/sessions/security-testing-owasp/sec_s1/fig07_modes.png)
<span class="image-caption">**Fig. 7** — Aceeași rută, două comportamente: modul vulnerabil și modul securizat:</span>

- Cererea este **identică** în ambele moduri: aceeași metodă, aceeași rută, același corp.
- În modul **vulnerabil**, serverul face greșeala tipică (de exemplu, nu verifică rolul și întoarce `200` cu datele).
- În modul **securizat**, aceeași cerere primește răspunsul corect (de exemplu, `403 Insufficient permissions`).
- Acest lucru îți permite să scrii un test **o singură dată** și să-l rulezi în ambele moduri: în vulnerabil trebuie să „găsească” bug-ul, în securizat trebuie să treacă.
- **Concluzia:** la fiecare laborator din curs vei vedea trei pași: cererea, răspunsul în modul vulnerabil, același răspuns în modul securizat, plus explicația remedierii.

### 3.5 Instalarea și pornirea laboratorului

Ai nevoie de **Node.js 22 LTS** (de pe `nodejs.org`) sau de **Docker Desktop** (ori Docker Engine pe Linux), plus `curl` (inclus în Windows 10/11, macOS și Linux) și, opțional, `jq` pentru afișarea JSON. Laboratorul folosește doar dependențe JavaScript pure, deci `npm ci` funcționează pe Windows, macOS și Linux **fără** unelte de compilare native.

**Varianta A: Node.js.** Dezarhivează `QA_SEC_Laborator_FinPulse.zip` (sau clonează depozitul cursului) și rulează din directorul `lab/`:

```bash
cd qualiadept-security-testing-owasp/lab
npm ci                          # instalează exact versiunile din package-lock.json
npm start                       # http://localhost:3000, modul vulnerable (implicit)
```

La pornire, serverul îți spune pe ce adresă ascultă și în ce mod rulează (ieșirea reală din CI, [rularea 48085329303 din GitHub Actions](https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303)):

```text
FinPulse 1.0.0 listening on http://127.0.0.1:3000 (bind 127.0.0.1) – mode:
VULNERABLE
WARNING: deliberately vulnerable – run only on localhost / in an isolated lab.
```

`bind 127.0.0.1` înseamnă că serverul acceptă conexiuni **doar de pe laptopul tău**, nu și din rețeaua locală. Este setarea implicită; o poți schimba doar explicit (variabila `HOST` sau opțiunea `--host`), lucru pe care nu trebuie să-l faci în curs.

Pentru modul securizat, oprește serverul (`Ctrl+C`) și pornește-l cu variabila de mediu setată:

```bash
FINPULSE_MODE=secure npm start              # Linux / macOS (bash, zsh)
$env:FINPULSE_MODE="secure"; npm start      # Windows PowerShell
npm run reset                               # readuce datele la starea din seed
```

Pentru retest este și mai comod să rulezi **ambele moduri în paralel**, în două terminale: `npm run start:vuln` pornește modul vulnerabil pe portul `3000`, iar `npm run start:secure` modul securizat pe portul `3001`.

**Varianta B: Docker Compose.** Din directorul `lab/`, o singură comandă pornește ambele moduri, unul lângă altul, cu porturile legate doar de `127.0.0.1`:

```bash
cd qualiadept-security-testing-owasp/lab
docker compose up               # finpulse-vuln pe :3000 și finpulse-secure pe :3001
```

Oricare variantă ai alege, convenția cursului este aceeași: **portul `3000` = vulnerabil**, **portul `3001` = securizat** (sau portul `3000` după ce ai repornit cu `FINPULSE_MODE=secure`). Cererile din curs sunt scrise pentru `http://localhost:3000`. Pentru retest, schimbă doar portul.

> 💡 Știai că? `npm ci` (*clean install*) este varianta potrivită pentru laboratoare și pentru CI: șterge `node_modules`, instalează **exact** ce scrie în `package-lock.json` și eșuează dacă fișierele nu se potrivesc. `npm install` poate actualiza lockfile-ul, deci doi colegi ar putea rula versiuni diferite ale acelorași dependențe. În Sesiunea 8 vei vedea de ce asta contează și pentru securitate (lanțul de aprovizionare, A06:2021 / A03:2025).

::: info 🧪 Laborator FinPulse: primul contact cu aplicația
**Pasul 1 – verifică ce rulează și în ce mod.** Ruta de laborator `/__lab/info` îți spune versiunea și modul, iar header-ul `X-FinPulse-Mode` apare pe orice răspuns:

```console
qa@finpulse-lab:~$ curl -s "http://localhost:3000/__lab/info"
{"app":"FinPulse","version":"1.0.0","mode":"vulnerable"}
qa@finpulse-lab:~$ curl -sI "http://localhost:3000/" | grep -i "x-finpulse-mode"
X-FinPulse-Mode: vulnerable
```

Același script, rulat cu `FINPULSE_MODE=secure`:

```console
qa@finpulse-lab:~$ curl -s "http://localhost:3000/__lab/info"
{"app":"FinPulse","version":"1.0.0","mode":"secure"}
qa@finpulse-lab:~$ curl -sI "http://localhost:3000/" | grep -i "x-finpulse-mode"
X-FinPulse-Mode: secure
```

**Pasul 2 – autentifică-te cu toate cele 4 conturi.** Ruta de login primește email și parolă în JSON și întoarce un **JWT** (*JSON Web Token*) plus datele utilizatorului. Comanda `jq '.user'` afișează doar obiectul `user`, iar bucla scurtează fiecare răspuns la câmpurile care ne interesează:

```console
qa@finpulse-lab:~$ curl -s -X POST "http://localhost:3000/api/v1/auth/login" -H \
  'Content-Type: application/json' -d \
  '{"email":"alice@alpha.finpulse.test","password":"Alpha#2026"}' | jq '.user'
{
  "id": 1001,
  "email": "alice@alpha.finpulse.test",
  "role": "analyst",
  "tenantId": "t-alpha",
  "displayName": "Alice Popescu"
}

qa@finpulse-lab:~$ for acc in 'alice@alpha.finpulse.test:Alpha#2026' \
  'admin@alpha.finpulse.test:Admin#2026' 'vera@alpha.finpulse.test:Viewer#2026' \
  'bob@beta.finpulse.test:Beta#2026'; do curl -s -X POST \
  "http://localhost:3000/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  "{\"email\":\"${acc%%:*}\",\"password\":\"${acc#*:}\"}" | jq -c \
  '.user | {id, email, role, tenantId}'; done
{"id":1001,"email":"alice@alpha.finpulse.test","role":"analyst",
"tenantId":"t-alpha"}
{"id":1002,"email":"admin@alpha.finpulse.test","role":"admin",
"tenantId":"t-alpha"}
{"id":1003,"email":"vera@alpha.finpulse.test","role":"viewer",
"tenantId":"t-alpha"}
{"id":2001,"email":"bob@beta.finpulse.test","role":"analyst","tenantId":"t-beta"}
```

- Token-ul (câmpul `token`, nefiltrat aici) se trimite apoi la fiecare cerere API în header-ul `Authorization: Bearer <token>`. Interfața web folosește în schimb cookie-ul `fp_session`, setat la login.
- Token-ul expiră după **15 minute**. Dacă un test „merge, apoi nu mai merge”, verifică întâi dacă nu cumva ai un token expirat.
- În Sesiunea 3 vom desface token-ul în bucăți (header, claims, semnătură) și vom vedea de ce modul vulnerabil are încredere în el mai mult decât ar trebui.

**Pasul 3 – încearcă API-ul fără token și apoi cu token.** Primul test de securitate al oricărui API este cel mai simplu: o cerere fără credențiale trebuie respinsă cu `401`. Apoi aceeași cerere, cu token-ul lui Alice, întoarce doar rapoartele Org Alpha:

```console
qa@finpulse-lab:~$ curl -si "http://localhost:3000/api/v1/reports" | sed -n \
  "1p;/^[Xx]-[Ff]in[Pp]ulse-[Mm]ode/p;\$p"
HTTP/1.1 401 Unauthorized
X-FinPulse-Mode: vulnerable
{"error":"unauthorized","message":"Authentication required"}
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/reports" -H \
  "Authorization: Bearer $TOKEN" | jq -c \
  '[(.items? // .)[] | {id, title, tenantId}] | .[:3]'
[{"id":1043401,"title":"Cash-flow Q3 2026 – Org Alpha","tenantId":"t-alpha"},
{"id":1043403,"title":"Furnizori restanți – noiembrie 2026","tenantId":"t-alpha"},
{"id":1043405,"title":"Board pack Org Alpha – confidențial","tenantId":"t-alpha"}]
```

- `401 Unauthorized` înseamnă „nu știu cine ești” (lipsește autentificarea). `403 Forbidden` înseamnă „știu cine ești, dar nu ai voie”. Confuzia dintre ele apare des în rapoarte; folosește-le corect.
- Lista întoarce doar obiecte cu `tenantId: t-alpha`: pentru Alice (analist), lista este corectă în ambele moduri și include și raportul confidențial `1043405`, pe care rolul ei are voie să-l vadă.
- Problemele de acces apar la **obiectul individual** (`/reports/:id`, Sesiunea 4) și, pentru rolul viewer, chiar la listă: în modul vulnerabil, Vera vede în listă titlul și suma raportului confidențial `1043405`, deși detaliul lui îi răspunde `403`. Este bug-ul **FP-SEC-408** din Sesiunea 4, găsit, raportat și reparat în modul securizat (retest trecut în CI).
:::

::: danger ⚖️ Doar pe medii autorizate
În ambele variante, laboratorul ascultă doar pe `127.0.0.1`: `npm start` leagă serverul implicit de această adresă (`bind 127.0.0.1` în mesajul de pornire), iar Docker Compose publică porturile containerelor tot doar pe `127.0.0.1`. Nu schimba setarea (`HOST=0.0.0.0` sau `--host`) ca să deschizi laboratorul de pe telefon sau de pe laptopul unui coleg: din acel moment, oricine din aceeași rețea (cafenea, hotel, conferință) ar putea folosi o aplicație vulnerabilă intenționat.

Rutele care în modul vulnerabil ar „ieși” în rețea (webhook-uri, previzualizare de link-uri) sunt legate de un **rezolvitor intern** care nu face nicio cerere reală în afara laptopului, iar „shell-ul” din exercițiile de command injection este **simulat**: nu execută nicio comandă reală. Nu face port forwarding și nu expune laboratorul în rețea: o aplicație vulnerabilă intenționat nu are ce căuta în afara laptopului tău.
:::

::: warning 🕵️ Ochiul de Tester: Pregătește-ți „trusa” în Postman și în terminal
Înainte de Sesiunea 2, creează în Postman (varianta gratuită ajunge) o **colecție FinPulse** cu un **environment** `finpulse-local` care are variabilele `baseUrl = http://localhost:3000`, `tokenAlice`, `tokenBob`, `tokenVera`, `tokenAdmin`. Adaugă o cerere de login pentru fiecare cont, cu un mic script în tab-ul *Scripts → Post-response* care salvează token-ul: `pm.environment.set("tokenAlice", pm.response.json().token);`. În terminal, păstrează helper-ul `login` din `examples/_lib.sh`. Vei economisi zeci de minute în fiecare sesiune.
:::

### 3.6 OWASP Juice Shop: al doilea teren de antrenament

Pe lângă FinPulse, poți exersa oricând pe **OWASP Juice Shop**, cea mai cunoscută aplicație vulnerabilă intenționat (un magazin online modern, cu peste 100 de provocări). Pornește local într-un container:

```bash
docker run --rm -p 127.0.0.1:3002:3000 bkimminich/juice-shop
```

Comanda leagă containerul doar de `127.0.0.1` (nu de toate interfețele) și îl expune pe portul `3002`, ca să nu se ciocnească de FinPulse. Juice Shop este util pentru exerciții libere. Toate exemplele și testele din curs folosesc însă FinPulse, pentru că acolo controlăm datele și putem compara cele două moduri.

## Capitolul 4: Etica și regulile de angajare ⚖️

::: info 🧠 Perspectivă
Tehnicile din acest curs sunt aceleași pe care le folosesc atacatorii reali. Diferența dintre un inginer de securitate și un atacator nu stă în unelte, ci în **autorizare**: testerul are acordul scris al proprietarului sistemului, lucrează într-un perimetru stabilit și raportează ce găsește. Fără acord, chiar și o „verificare nevinovată” poate fi infracțiune. Acest capitol nu este o formalitate: este primul lucru pe care îl verifici în fiecare proiect.
:::

### 4.1 Cele 6 reguli ale cursului

1. **Testezi doar sisteme pe care le deții sau pentru care ai acord scris explicit.** În curs: FinPulse local și Juice Shop local. La serviciu: doar mediile incluse în acordul de testare (de obicei staging-ul dedicat), niciodată producția fără o aprobare separată.
2. **Folosești payload-uri de detecție, nedistructive.** Un apostrof `'` care produce o eroare SQL demonstrează injecția la fel de bine ca un `DROP TABLE`, fără să distrugă nimic. Nu rulezi flood-uri DoS, nu ștergi date, nu modifici date ale altor utilizatori decât în laborator.
3. **Lucrezi cu conturi de test, nu cu conturi reale.** Cele 4 conturi FinPulse acoperă toate scenariile din curs. La serviciu, cere conturi de test dedicate pentru fiecare rol și pentru cel puțin doi tenanți.
4. **Datele găsite rămân confidențiale.** Dacă un test expune date (chiar și false, ca în laborator), nu le copiezi în afara mediului de test, nu le pui în capturi publice și le maschezi în rapoarte (`DB_PASSWORD=***`).
5. **Te oprești și raportezi imediat** când găsești ceva grav (acces la date reale, credențiale de producție), în loc să „mergi mai departe ca să vezi cât de adânc e”.
6. **Raportezi responsabil.** Prin canalul stabilit (Jira, echipa de securitate, programul de *bug bounty* sau *Vulnerability Disclosure Program*), cu pașii de reproducere, și nu publici nimic înainte de remediere.

### 4.2 Regulile de angajare (*Rules of Engagement*) la locul de muncă

Când testezi securitatea în proiectul real, cere (sau scrie împreună cu echipa de securitate) un document scurt de **reguli de angajare**. Un model minimal:

| Câmp | Ce scrie | Exemplu FinPulse |
|---|---|---|
| Perimetru (*scope*) | Ce aplicații, domenii, API-uri și medii sunt incluse | `staging.finpulse.example`, `/api/v1/**`, interfața web |
| În afara perimetrului | Ce **nu** ai voie să atingi | producția, sistemele de plăți ale terților, SSO-ul corporativ |
| Ferestre de timp | Când ai voie să testezi | luni–vineri, 09:00–17:00, nu în timpul demo-urilor |
| Tipuri de teste permise | Manual, scanere automate, intensitate | ZAP baseline da, ZAP active scan doar pe staging, fără DoS |
| Conturi | Ce conturi de test folosești | 2 tenanți × 3 roluri, create special |
| Date | Cum tratezi datele găsite | doar sintetice; orice dată reală → oprire și raportare |
| Contacte | Pe cine anunți și cum | Security Champion, canalul `#sec-incidents` |
| Aprobare | Cine a semnat și când | Engineering Manager + CISO, data |

![Fig. 8 — Înainte de orice payload: arborele de decizie al regulilor de angajare](/images/sessions/security-testing-owasp/sec_s1/fig08_rules_of_engagement.png)
<span class="image-caption">**Fig. 8** — Înainte de orice payload: arborele de decizie al regulilor de angajare:</span>

- **Întrebarea 1:** este sistemul în perimetrul acordului scris? Dacă nu, te oprești. Nu există „doar o verificare rapidă”.
- **Întrebarea 2:** este payload-ul nedistructiv? Dacă ar putea șterge, modifica date ale altora sau bloca serviciul, îl înlocuiești cu unul de detecție.
- **Întrebarea 3:** folosești conturi de test? Dacă ai nevoie de date reale, ceri aprobare.
- **Întrebarea 4:** ai găsit ceva grav? Te oprești, documentezi și raportezi pe canalul stabilit.
- **Concluzia:** patru întrebări, zece secunde, înaintea fiecărui test. După câteva săptămâni devin reflex.

### 4.3 Cadrul legal, pe scurt

Accesul neautorizat la un sistem informatic este infracțiune în aproape toate țările. În **România**, Codul penal (art. 360) incriminează accesul ilegal la un sistem informatic, iar în **Uniunea Europeană** Directiva 2013/40/UE privind atacurile împotriva sistemelor informatice obligă statele membre să pedepsească accesul ilegal, interferența ilegală cu sisteme sau date și interceptarea ilegală. Alte exemple cunoscute: *Computer Misuse Act 1990* în Regatul Unit și *Computer Fraud and Abuse Act* (CFAA) în SUA.

Ce înseamnă asta practic pentru un QA:

- „Nu am stricat nimic” **nu** este o apărare. Accesul neautorizat în sine poate fi faptă penală, chiar fără daune.
- „Era o vulnerabilitate evidentă” **nu** este o autorizare. O ușă descuiată nu îți dă dreptul să intri.
- Acordul trebuie să fie **scris** și dat de cineva care are dreptul să-l dea (proprietarul sistemului, nu un coleg din altă echipă).

> 💡 Știai că? Multe companii publică un fișier `/.well-known/security.txt` (standardizat prin **RFC 9116**, 2022) care spune cum le poți raporta o vulnerabilitate: adresa de contact, politica de divulgare, limbile acceptate. Dacă observi întâmplător ceva suspect pe un site real, acesta este canalul corect, **fără** să încerci să confirmi problema. Acest capitol nu este consultanță juridică; pentru situații concrete, întreabă departamentul juridic sau echipa de securitate a companiei.

### 4.4 Divulgarea responsabilă și programele de bug bounty

**Divulgarea responsabilă** (*responsible / coordinated disclosure*) înseamnă că anunți proprietarul sistemului în privat, îi dai un termen rezonabil de remediere (în industrie se folosește des un orizont de 90 de zile) și publici detalii doar după remediere sau de comun acord. **Programele de bug bounty** (HackerOne, Bugcrowd, Intigriti și altele) sunt reguli de angajare publice: compania spune exact ce ai voie să testezi și plătește pentru vulnerabilitățile valide. Chiar și acolo, ieșirea din perimetru sau accesarea datelor altor utilizatori dincolo de minimul necesar poate anula protecția juridică.

::: tip 💡 Analogia QualiAdept: „Lăcătușul cu autorizație”
Un lăcătuș poate deschide aproape orice ușă. Când îl chemi tu, la ușa ta, cu buletinul în mână, este un profesionist care te ajută. Același lăcătuș, cu aceleași unelte, la ușa vecinului, fără să fi fost chemat, este un spărgător. Diferența nu stă în cheile din trusă, ci în **cine l-a chemat** și **la ce ușă**. În securitate, „cine te-a chemat” este acordul scris, iar „ușa” este perimetrul.
:::

![Foto 4 — Un set de unelte pentru deschiderea încuietorilor](/images/sessions/security-testing-owasp/photos/sec_s1_lockpick.jpg)
<span class="image-caption">**Foto 4** — Un set de unelte de lăcătușerie (*lock picks*). Uneltele sunt aceleași pentru profesionist și pentru spărgător; ce le deosebește este autorizarea. Sursa: Sohc4, Wikimedia Commons, licență domeniu public ([pagina fotografiei pe Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Lockpicking_Pickset.jpg)).</span>

::: info 🧪 Exercițiu de reflexie
Colegul tău îți spune: „Am observat că aplicația unui furnizor pe care o folosim are id-uri secvențiale în URL. Hai să încercăm două-trei id-uri ca să vedem dacă merge, ca să le putem spune exact ce să repare.” Ce îi răspunzi? Ce pași concreți propui în loc, ca problema să ajungă totuși la furnizor?
:::

## Capitolul 5: Granițe de încredere și diagrame de flux de date (DFD) 🧱

::: info 🧠 Perspectivă
În cursul de Testare Manuală ai desenat diagrame de stare și fluxuri de proces ca să găsești cazuri de test. Diagrama de flux de date (DFD) este rudă apropiată: nu arată ce **pași** face utilizatorul, ci pe unde **circulă datele** și, mai ales, unde trec dintr-o zonă în care avem încredere într-una în care nu avem. Aproape toate vulnerabilitățile din acest curs apar exact pe aceste linii.
:::

### 5.1 Ce este o graniță de încredere

O **graniță de încredere** (*trust boundary*) este locul în care datele sau comenzile trec dintr-o zonă cu un anumit nivel de încredere într-o zonă cu alt nivel. Cea mai importantă este granița dintre **client** și **server**: tot ce vine din browser, din aplicația mobilă, din Postman, din curl sau de la un webhook extern este controlat de cineva din afara serverului și poate fi modificat oricum.

Regula de aur a granițelor de încredere: **la fiecare traversare, partea care primește re-autentifică, re-autorizează și re-validează**.

- **Re-autentifică:** cine trimite cererea? Token-ul este valid, nerevocat, neexpirat, semnat corect?
- **Re-autorizează:** are acest utilizator, cu acest rol, în acest tenant, voie să facă **această** acțiune pe **acest** obiect?
- **Re-validează:** datele au tipul, formatul, lungimea și valorile permise? Câmpurile în plus sunt respinse?

![Foto 5 — Zidurile cetății Carcassonne](/images/sessions/security-testing-owasp/photos/sec_s1_carcassonne.jpg)
<span class="image-caption">**Foto 5** — Zidurile cetății Carcassonne (Franța). Fiecare poartă dintr-un zid este o graniță de încredere: cine trece este verificat din nou, chiar dacă a trecut deja de zidul exterior. Este ideea de *apărare în adâncime* pe care o aplici și la API-uri. Sursa: Krzysztof Golik, Wikimedia Commons, licență CC BY-SA 4.0 ([pagina fotografiei pe Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ramparts_of_the_historic_fortified_city_of_Carcassone_05.jpg)).</span>

![Fig. 9 — Granița de încredere principală și ce o traversează](/images/sessions/security-testing-owasp/sec_s1/fig09_trust_boundary.png)
<span class="image-caption">**Fig. 9** — Granița de încredere principală și ce o traversează:</span>

- În stânga, **zona necontrolată**: browserul, aplicația mobilă, curl, Postman, un script, un serviciu extern care trimite webhook-uri.
- Linia roșie punctată este **granița de încredere**. Tot ce o traversează (parametrii din URL, query string-ul, corpul JSON, header-ele, cookie-urile, fișierele încărcate, JWT-ul) poate fi modificat de client.
- În dreapta, **zona controlată**: API-ul, serviciile backend, baza de date, stocarea de fișiere.
- Validările din interfața web (câmpuri obligatorii, butoane ascunse, liste derulante) sunt **confort pentru utilizator**, nu securitate: se ocolesc în câteva secunde.
- **Concluzia:** când testezi, trimite cererile direct la API (curl, Postman, Playwright `request`), nu doar prin interfață. Interfața este doar unul dintre clienți.

### 5.2 „Cinci secunde în DevTools”: de ce validarea din interfață nu contează

Fă acest exercițiu o singură dată și nu vei mai avea niciodată încredere într-o validare făcută doar în browser:

1. Deschide `http://localhost:3000`, autentifică-te ca Vera (viewer) și deschide DevTools (`F12`) → tab-ul **Network**.
2. Fă o acțiune oarecare în interfață, de exemplu deschide lista de rapoarte.
3. Click dreapta pe cererea `reports` → **Copy → Copy as cURL (bash)** (în Chrome/Edge; Firefox are aceeași opțiune).
4. Lipește comanda în terminal, schimbă URL-ul în `/api/v1/admin/users` și rulează.

Interfața Verei nu are niciun buton pentru lista de utilizatori, dar API-ul nu știe asta: vede doar o cerere HTTP cu un token valid. Ce răspunde depinde exclusiv de verificările de pe server. În Firefox, poți face același lucru direct în browser cu **Edit and Resend**; în Chrome/Edge, din consola DevTools, cu `fetch()`. Rezultatul real al acestui test este în Capitolul 8.

### 5.3 Elementele unei DFD

O DFD de threat modeling folosește doar cinci simboluri. Merită să le respecți, ca orice coleg să-ți citească diagrama:

| Simbol | Element | Exemple FinPulse | Întrebarea de securitate |
|---|---|---|---|
| Dreptunghi | **Entitate externă** (*external entity*) | utilizatorul în browser, procesatorul de plăți, serverul care primește webhook-uri | Cine este? Cum îl autentificăm? |
| Cerc / dreptunghi rotunjit | **Proces** (*process*) | API-ul Node, modulul de export, worker-ul de rapoarte | Ce validează? Ce privilegii are? |
| Două linii paralele | **Depozit de date** (*data store*) | baza SQL, colecția de clienți, directorul de upload, log-urile | Cine citește și cine scrie? Ce date sensibile conține? |
| Săgeată | **Flux de date** (*data flow*) | cererea HTTPS de login, interogarea SQL, cererea webhook | Ce date circulă? Sunt criptate? Pot fi modificate? |
| Linie punctată | **Graniță de încredere** (*trust boundary*) | Internet ↔ API, API ↔ bază de date, tenant A ↔ tenant B | Ce verificăm la traversare? |

### 5.4 DFD-ul FinPulse cu granițele de încredere

![Fig. 10 — DFD FinPulse (nivel 1) cu granițele de încredere numerotate](/images/sessions/security-testing-owasp/sec_s1/fig10_dfd_finpulse.png)
<span class="image-caption">**Fig. 10** — DFD FinPulse (nivel 1) cu granițele de încredere numerotate:</span>

- **TB1 – Internet ↔ API.** Granița principală: orice cerere de la browser, mobil, Postman sau curl. Aici se verifică autentificarea, autorizarea și validarea. Sesiunile 2–6.
- **TB2 – API ↔ depozite de date.** Datele care ajung din cerere în interogări SQL, în filtre Mongo sau în căi de fișiere trebuie să fie deja validate și **parametrizate**. Injecțiile din Sesiunea 5 trec exact pe aici.
- **TB3 – API ↔ servicii externe (ieșire).** Webhook-urile și previzualizarea de link-uri fac cereri **de la server** către adrese pe care, în modul vulnerabil, le alege utilizatorul. Aici apare SSRF-ul (Sesiunea 7).
- **TB4 – Intrări de la terți (webhook-uri primite).** Notificările procesatorului de plăți sunt și ele input extern: se verifică semnătura și se previne reluarea lor.
- **TB5 – Tenant Alpha ↔ Tenant Beta.** O graniță **logică**, în interiorul aceleiași baze de date: fiecare interogare trebuie filtrată după `tenantId`. Nu se vede pe nicio diagramă de rețea, dar este granița cea mai des încălcată în aplicațiile SaaS (Sesiunea 4).
- **TB6 – Rol obișnuit ↔ rol admin.** Tot o graniță logică: funcțiile de administrare trebuie protejate pe server, nu doar ascunse în interfață.
- **Concluzia:** o DFD bună are puține cutii și **toate** granițele. Dacă nu poți spune ce se verifică la o graniță, ai găsit primul tău caz de test.

### 5.5 Ce traversează granițele: inventarul intrărilor

Pentru fiecare flux care traversează o graniță, notează **toate** canalele prin care clientul poate trimite date. Cei mai mulți testeri se uită doar la câmpurile din formular și ratează restul:

![Fig. 11 — Canalele de intrare ale unei cereri HTTP](/images/sessions/security-testing-owasp/sec_s1/fig11_input_channels.png)
<span class="image-caption">**Fig. 11** — Canalele de intrare ale unei cereri HTTP:</span>

- **Linia de cerere:** metoda (`GET`, `POST`, `PATCH`, `DELETE`, dar și `OPTIONS`, `TRACE`), calea (`/reports/1043401`) și query string-ul (`?sort=amount&order=desc`).
- **Header-ele:** `Authorization`, `Cookie`, `Origin`, `Content-Type`, `X-Forwarded-For`, `Host`, header-e proprii ale aplicației. Toate pot fi falsificate de client.
- **Corpul:** JSON (inclusiv câmpuri pe care interfața nu le trimite niciodată, ca `role` sau `tenantId`), formulare, `multipart/form-data` cu fișiere, XML, GraphQL.
- **Tokenurile:** JWT-ul și cookie-urile sunt **date de la client** până la verificarea semnăturii, iar *claims*-urile din ele nu trebuie crezute pe cuvânt.
- **Canale indirecte:** fișiere importate (CSV), URL-uri pe care serverul le accesează, date primite de la API-uri terțe.
- **Concluzia:** în Matricea Suprafeței de Atac (Capitolul 8), coloana „Canal de intrare” trebuie să le acopere pe toate.

::: warning 🕵️ Ochiul de Tester: Header-ele sunt și ele input
Un bug clasic: aplicația folosește header-ul `X-Forwarded-For` ca să afle IP-ul clientului pentru limitarea numărului de încercări de login. Dacă serverul nu este în spatele unui proxy de încredere care rescrie acest header, oricine trimite `X-Forwarded-For: 1.2.3.4`, apoi `1.2.3.5` și așa mai departe, ocolind limitarea. Când vezi o regulă de securitate bazată pe un header, întreabă: „cine setează header-ul ăsta și poate clientul să-l schimbe?”. Vei testa exact acest scenariu în Sesiunea 3.
:::

::: info 🧪 Exercițiu de reflexie
Desenează pe hârtie DFD-ul unei funcționalități pe care o testezi acum la serviciu (maximum șase cutii). Marchează granițele de încredere cu linii punctate. Pentru fiecare graniță, scrie o propoziție: „la traversare verificăm …”. La care graniță nu ai putut completa propoziția?
:::

## Capitolul 6: STRIDE-lite în ședințele de refinement 🎯

::: info 🧠 Perspectivă
Ai o DFD și știi unde sunt granițele. Următoarea întrebare este „ce poate merge prost?”. Fără o metodă, răspunsurile depind de experiența și de imaginația fiecăruia. **STRIDE** este o listă de verificare simplă, cu șase litere, care te obligă să privești fiecare element din șase unghiuri. Varianta „lite” pe care o folosim în curs încape în 10 minute de refinement.
:::

### 6.1 De unde vine STRIDE

STRIDE a fost propus în 1999 la Microsoft de **Loren Kohnfelder** și **Praerit Garg**, ca mod de a enumera amenințările pentru produsele companiei. A devenit cunoscut prin cartea *Threat Modeling: Designing for Security* (2014) a lui **Adam Shostack**, care a popularizat și cele **patru întrebări** ale threat modeling-ului, folosite azi în aproape toate echipele:

1. **La ce lucrăm?** (DFD-ul, user story-ul)
2. **Ce poate merge prost?** (STRIDE, abuse cases)
3. **Ce facem în privința asta?** (controale, criterii de acceptanță, teste)
4. **Am făcut o treabă suficient de bună?** (retest, regresie automată, retrospectivă)

> 💡 Știai că? În 2020, un grup de practicieni (printre ei Adam Shostack) a publicat **Threat Modeling Manifesto**, cu o idee centrală care se potrivește perfect QA-ului: threat modeling-ul nu este un document produs o dată, ci o **activitate repetată**, făcută de echipă, cât mai devreme și ori de câte ori designul se schimbă.

O altă tehnică veche și utilă vine de la criptograful **Bruce Schneier**, care a popularizat în 1999 **arborii de atac** (*attack trees*): scopul atacatorului este rădăcina („citesc rapoartele altui tenant”), iar ramurile sunt căile alternative prin care îl poate atinge (schimb id-ul, refolosesc un token vechi, exploatez un export). Un arbore de atac și STRIDE se completează: STRIDE găsește amenințările, arborele arată căile.

![Foto 6 — Bruce Schneier](/images/sessions/security-testing-owasp/photos/sec_s1_schneier.jpg)
<span class="image-caption">**Foto 6** — Bruce Schneier, criptograf și autor, la conferința linux.conf.au 2008. Arborii lui de atac (1999) sunt și azi o tehnică de bază în threat modeling. Sursa: Daniel, Wikimedia Commons, licență CC BY-SA 2.0 ([pagina fotografiei pe Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bruce_Schneier,_LCA_2008.jpg)).</span>

### 6.2 Cele șase litere, din perspectiva QA

Fiecare literă corespunde unei proprietăți de securitate încălcate. Pentru QA, cea mai utilă formă este o **întrebare practică** pe care o poți testa:

| Literă | Amenințare | Proprietatea încălcată | Întrebarea practică de QA | OWASP Top 10 2021 (2025) |
|---|---|---|---|---|
| **S** | Spoofing (uzurpare de identitate) | Autenticitate | Pot să mă dau drept alt utilizator sau să refolosesc un token după logout? | A07 (A07) |
| **T** | Tampering (alterare) | Integritate | Pot modifica câmpuri JSON (`role`, `tenantId`, `amount`) sau injecta SQL/JS? | A03, A08 (A05, A08) |
| **R** | Repudiation (negare) | Non-repudiere | Sunt logate acțiunile critice de admin și încercările eșuate de login? | A09 (A09) |
| **I** | Information Disclosure (divulgare) | Confidențialitate | Expun erorile stack trace-uri, date personale sau resursele altui tenant? | A01, A02, A05 (A01, A04, A02) |
| **D** | Denial of Service (refuzul serviciului) | Disponibilitate | Pot trimite sute de cereri de login fără limită sau un fișier de 5 GB? | A04, A05 (A06, A02) |
| **E** | Elevation of Privilege (escaladare) | Autorizare | Poate un viewer să apeleze un endpoint de admin direct din curl/Postman? | A01 (A01) |

![Fig. 12 — Roata STRIDE: amenințări, proprietăți și controale tipice](/images/sessions/security-testing-owasp/sec_s1/fig12_stride_wheel.png)
<span class="image-caption">**Fig. 12** — Roata STRIDE: amenințări, proprietăți și controale tipice:</span>

- Cercul interior conține cele șase **amenințări**, cercul din mijloc **proprietatea** pe care o încalcă fiecare, iar cel exterior numele complet; casetele din dreapta arată **controlul** tipic care o previne.
- **S ↔ autentificare** (parole robuste, MFA, revocarea token-urilor); **T ↔ validare și integritate** (parametrizare, semnături); **R ↔ audit log**; **I ↔ autorizare și minimizare** (tenant scoping, erori generice); **D ↔ limite** (rate limiting, dimensiuni maxime); **E ↔ autorizare pe server** (verificarea rolului la fiecare cerere).
- **Concluzia:** dacă știi amenințarea, știi și controlul pe care trebuie să-l verifici. Fiecare abuse case devine astfel un test cu rezultat așteptat clar.

### 6.3 STRIDE pe elementele DFD

Nu toate literele se aplică la fel de des fiecărui tip de element. Tabelul de mai jos, folosit în practica Microsoft, te ajută să nu pierzi timp:

| Element DFD | S | T | R | I | D | E |
|---|---|---|---|---|---|---|
| Entitate externă | ✔ | | ✔ | | | |
| Proces | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| Depozit de date | | ✔ | ✔ (log-uri) | ✔ | ✔ | |
| Flux de date | | ✔ | | ✔ | ✔ | |

Procesele (API-ul, serviciile) sunt expuse la toate cele șase amenințări, de aceea încep cu ele.

### 6.4 Ritualul de 10 minute în refinement

Nu ai nevoie de o ședință separată de threat modeling pentru fiecare user story. Funcționează un ritual scurt, în refinement, pentru orice story care atinge una dintre granițele de încredere:

1. **Minutul 0–2: Unde intră datele?** Identifică endpoint-urile și granițele atinse de story (folosește DFD-ul existent; nu îl redesena).
2. **Minutul 2–7: STRIDE rapid.** Pune cele șase întrebări practice, cu voce tare. Notează doar amenințările plauzibile, nu toate posibilitățile teoretice.
3. **Minutul 7–9: Abuse cases.** Transformă fiecare amenințare reținută într-un abuse case scurt (Capitolul 7).
4. **Minutul 9–10: Criterii de acceptanță.** Adaugă în story 2–4 criterii de securitate testabile și etichetează story-ul (de exemplu `security-review`).

::: tip 💡 Analogia QualiAdept: „Lista de verificare a pilotului”
Piloții cu zeci de mii de ore de zbor folosesc în continuare o listă de verificare înainte de decolare. Nu pentru că nu știu cum se pilotează un avion, ci pentru că o listă scurtă, parcursă de fiecare dată, prinde exact acele lucruri banale care se uită când ești grăbit sau obosit. STRIDE este lista de verificare a testerului: șase întrebări, același ordin, de fiecare dată.
:::

::: warning 🕵️ Ochiul de Tester: Nu căuta toate amenințările, caută-le pe cele plauzibile
Greșeala tipică la început este să scrii 30 de amenințări teoretice pentru un story mic („dar dacă atacatorul are acces fizic la datacenter?”). Echipa se plictisește, iar lista ajunge într-un document necitit. Pentru fiecare literă întreabă-te: „ar putea face asta un utilizator obișnuit, cu un cont valid și cu DevTools, în cinci minute?”. Dacă da, notează. Dacă e nevoie de un atacator cu resurse de stat, lasă amenințarea pentru pentest.
:::

## Capitolul 7: Abuse cases din user stories FinPulse 😈

::: info 🧠 Perspectivă
Un *use case* descrie ce face un utilizator legitim ca să-și atingă scopul. Un **abuse case** (sau *misuse case*) descrie ce face cineva ca să obțină ceva ce **nu ar trebui**: date străine, privilegii în plus, bani gratis, blocarea serviciului. Abuse case-urile sunt puntea dintre threat modeling și testare: fiecare devine un caz de test negativ, cu un rezultat așteptat precis.
:::

### 7.1 De la user story la abuse case la criteriu de acceptanță

![Fig. 13 — De la user story la abuse case și la criteriu de acceptanță testabil](/images/sessions/security-testing-owasp/sec_s1/fig13_story_to_abuse.png)
<span class="image-caption">**Fig. 13** — De la user story la abuse case și la criteriu de acceptanță testabil:</span>

- Pornești de la **user story** („Ca analist vreau să descarc rapoartele organizației mele”).
- **STRIDE** îți dă amenințările plauzibile (aici E și I: acces la rapoartele altui tenant).
- Fiecare amenințare devine un **abuse case** formulat ca o poveste a atacatorului („Ca analist în Org Beta, schimb id-ul din URL ca să citesc raportul Org Alpha”).
- Abuse case-ul devine un **criteriu de acceptanță** testabil, cu rezultatul așteptat exact (`404 not_found`, fără date).
- Criteriul devine un **test automat** de regresie, care rulează la fiecare build.
- **Concluzia:** un abuse case bun are mereu un actor concret, o acțiune concretă și un rezultat așteptat care poate fi verificat automat.

### 7.2 Șase user stories FinPulse, analizate cu STRIDE-lite

Mai jos sunt story-urile principale ale FinPulse, așa cum le-ai primi în refinement, cu abuse case-urile derivate. Ultima coloană arată sesiunea din curs în care le testezi practic.

| User story | Literă STRIDE | Abuse case | Rezultatul așteptat (securizat) | Sesiune |
|---|---|---|---|---|
| **US-1** Ca analist, vreau să văd un raport după id | E, I | Bob (Org Beta) cere `GET /reports/1043401` (Org Alpha) | `404 not_found`, fără date (nu confirmăm existența) | S4 |
| | I | Vera (viewer) cere raportul confidențial `1043405` din propriul tenant | `403 forbidden` | S4 |
| | I | Cerere cu id invalid `abc` | `400 Invalid report id`, fără stack trace | S2 |
| **US-2** Ca utilizator, vreau să mă autentific și să mă deloghez | S | Refolosesc token-ul după logout | `401 Token revoked` | S3 |
| | I | Încerc emailuri diferite și compar mesajele de eroare | același mesaj generic pentru email greșit și parolă greșită | S3 |
| | D, S | 50 de încercări de parolă pe minut pentru același cont | `429` + `Retry-After` după 5 încercări | S3 |
| **US-3** Ca utilizator, vreau să-mi actualizez profilul | T, E | Adaug `"role":"admin"` în corpul `PATCH /profile` | `400 Field not allowed: role`, rolul rămâne neschimbat | S4 |
| | T | Pun `<img src=x onerror=alert(1)>` în `displayName` | textul este afișat literal, nu executat | S6 |
| **US-4** Ca admin, vreau să export lista utilizatorilor | E | Vera (viewer) apelează direct `POST /admin/export` | `403 forbidden` | S1, S4 |
| | R | Adminul exportă datele, apoi neagă | evenimentul apare în audit log cu actor, țintă, oră, IP | S8 |
| **US-5** Ca admin, vreau să testez un webhook către URL-ul nostru | T, I | Trimit `url: http://169.254.169.254/latest/meta-data/` | `400 ssrf_blocked` | S7 |
| **US-6** Ca utilizator, vreau să retrag bani din portofel | T | Trimit 5 cereri de retragere de 80 EUR în paralel, cu soldul 100 | exact o cerere reușește, celelalte `409 insufficient_funds` | S7 |
| | T | Trimit `amount: -50` | `400`, soldul neschimbat | S7 |

Observă că din șase story-uri, fiecare cu 2–3 criterii funcționale, au rezultat **13 abuse case-uri** concrete, fiecare cu un rezultat așteptat exact. Acesta este planul de testare de securitate pentru întregul curs.

### 7.3 Criterii de acceptanță în Gherkin

Dacă echipa ta folosește BDD (cum ai văzut în cursurile de automatizare), abuse case-urile se scriu natural în Gherkin. Exemplu pentru US-1 și US-4:

```gherkin
Feature: Izolarea rapoartelor între tenanți
  Background:
    Given laboratorul FinPulse rulează în modul "secure"

  Scenario: Un analist din alt tenant nu poate citi raportul
    Given sunt autentificat ca "bob@beta.finpulse.test"
    When cer GET /api/v1/reports/1043401
    Then statusul răspunsului este 404
    And corpul răspunsului are "error" egal cu "not_found"
    And corpul răspunsului nu conține "Org Alpha"

  Scenario: Un viewer nu poate exporta utilizatorii
    Given sunt autentificat ca "vera@alpha.finpulse.test"
    When trimit POST /api/v1/admin/export
    Then statusul răspunsului este 403
```

### 7.4 Prioritizarea: probabilitate × impact

Nu toate abuse case-urile au aceeași greutate. Pentru planificare, o matrice simplă 3 × 3 este suficientă: **probabilitatea** (cât de ușor este de făcut, câți utilizatori ar putea încerca) și **impactul** (ce se pierde).

![Fig. 14 — Matricea de risc: probabilitate × impact pentru abuse case-urile FinPulse](/images/sessions/security-testing-owasp/sec_s1/fig14_risk_matrix.png)
<span class="image-caption">**Fig. 14** — Matricea de risc: probabilitate × impact pentru abuse case-urile FinPulse:</span>

- Pe axa orizontală, **probabilitatea**: scăzută (necesită cunoștințe speciale), medie, ridicată (oricine cu un cont și DevTools).
- Pe axa verticală, **impactul**: scăzut (informații minore), mediu (date ale unui utilizator), ridicat (date ale tuturor clienților, bani, preluarea contului de admin).
- BOLA între tenanți, BFLA pe export și race condition-ul pe portofel ajung în colțul **roșu**: ușor de făcut, impact mare. Le testezi primele.
- Stack trace-ul și fingerprinting-ul sunt în zona **galben-portocalie**: ușor de găsit, impact direct mai mic, dar ajută atacatorul să-și pregătească următorul pas.
- **Concluzia:** matricea nu înlocuiește scorul CVSS al unui bug găsit; ea te ajută să decizi **ce testezi întâi** când timpul din sprint este limitat.

::: warning 🕵️ Ochiul de Tester: Abuse case-uri de business, nu doar tehnice
Cele mai scumpe bug-uri de securitate nu sunt întotdeauna tehnice. „Aplic același cupon de bun venit de zece ori”, „plătesc o comandă care nu a fost aprobată”, „anulez abonamentul, dar păstrez accesul la funcțiile plătite” sunt abuse case-uri de **logică de business** pe care niciun scaner nu le găsește, pentru că scanerul nu știe ce **promite** produsul. Pentru fiecare promisiune făcută clientului („datele tale sunt șterse definitiv”, „un singur cupon pe cont”), scrie un abuse case care verifică dacă promisiunea este respectată. Vei vedea în Capitolul Bonus cât a costat o astfel de promisiune neverificată.
:::

::: info 🧪 Exercițiu de reflexie
Alege un user story din sprintul tău curent. Aplică ritualul de 10 minute din secțiunea 6.4 și scrie cel puțin trei abuse case-uri, fiecare cu litera STRIDE, rezultatul așteptat exact și categoria OWASP. Care dintre ele ar fi ajuns în colțul roșu al matricei de risc?
:::

## Capitolul 8: Matricea Suprafeței de Atac (Attack Surface Matrix) 🗺️

::: info 🧠 Perspectivă
În Testarea Manuală ai folosit matricea de trasabilitate ca să fii sigur că fiecare cerință are cel puțin un test. **Matricea Suprafeței de Atac** face același lucru pentru securitate: listează **fiecare punct de intrare** al aplicației, cine îl poate folosi, ce date primește și ce riscuri OWASP trebuie verificate acolo. Înainte de a testa un release candidate, o matrice completă îți spune exact unde să-ți petreci timpul.
:::

### 8.1 Ce intră în suprafața de atac

**Suprafața de atac** (*attack surface*) este suma tuturor punctelor prin care un actor din afara sistemului poate trimite date sau poate declanșa execuție de cod: rutele API, paginile web, formularele, upload-urile, importurile, webhook-urile primite, rutele operaționale (`/metrics`, `/actuator`), dar și procesele umane (suportul clienți care resetează parole la telefon, vezi Capitolul Bonus). Cu cât suprafața este mai mare, cu atât sunt mai multe locuri de verificat, de aceea una dintre cele mai bune remedieri este **reducerea** ei: rutele de debug șterse, versiunile vechi de API oprite, funcțiile nefolosite dezactivate.

### 8.2 De unde afli punctele de intrare

O aplicație reală nu vine cu o listă completă a rutelor. Le aduni din mai multe surse și le compari:

| Sursă | Ce găsești | Unealtă |
|---|---|---|
| Interfața web | Rutele folosite de pagini, în ordinea normală de utilizare | DevTools → Network (filtru `Fetch/XHR`), ZAP sau Burp ca proxy |
| Bundle-ul JavaScript | Rute pe care interfața le **poate** apela, inclusiv pentru alte roluri | DevTools → Sources, căutare după `/api/` |
| Documentația API | Specificația OpenAPI/Swagger, colecții Postman | `/api-docs`, `/swagger.json`, repository-ul echipei |
| Codul și configurația | Definițiile de rute (de exemplu `router.get(...)`), fișiere de gateway | Acces la repository, review împreună cu dezvoltatorii |
| Rute operaționale și uitate | `/metrics`, `/actuator/*`, `/graphql`, `/.env`, `/uploads/` | Checklist-ul din Sesiunea 2, ZAP |
| Procese și integrări | Webhook-uri primite și trimise, importuri CSV, email-uri | Diagrama DFD, discuții cu Product Owner-ul |

Diferențele dintre surse sunt cele mai interesante: o rută care există în bundle-ul JavaScript, dar nu apare în documentație, sau o rută din documentația veche (`/api/v0/...`) care încă răspunde, sunt exact ce descrie **API9:2023 Improper Inventory Management**.

### 8.3 Șablonul Matricei Suprafeței de Atac

Fiecare rând este un punct de intrare. Coloanele minime sunt cele de mai jos. Versiunea completă, ca fișier Excel cu liste derulante, formule de risc și formatare condiționată, este în arhiva de cod a sesiunii: `templates/QA_SEC_Attack_Surface_Matrix.xlsx`.

| Coloană | Ce completezi | Exemplu |
|---|---|---|
| ID | Identificator stabil, ca să-l poți cita în bug-uri | `ASM-07` |
| Punct de intrare | Metoda și ruta (sau pagina) | `POST /api/v1/admin/export` |
| Canal de intrare | De unde vin datele (path, query, body JSON, header, cookie, fișier) | body gol, JWT în header |
| Autentificare / roluri | Cine are voie, conform specificației | doar `admin`, propriul tenant |
| Date și active | Ce date sensibile atinge | emailurile și rolurile tuturor utilizatorilor |
| Graniță (TB) | Ce graniță din DFD traversează | TB1, TB5, TB6 |
| STRIDE | Literele plauzibile | E, I, R |
| Verificări OWASP prioritare | Ce testezi, cu categoria | BFLA (A01, API5), audit log (A09) |
| WSTG | Procedura de test | `WSTG-ATHZ-02` |
| Risc (P × I) | Probabilitate × impact, 1–3 fiecare (scor 1–9) | 3 × 3 = 9 |
| Sesiune / test | Unde e acoperit (manual, Playwright) | S1, S4 · `attack-surface.spec.ts` |
| Status | Netestat / în lucru / OK / bug | bug `FP-SEC-101` |

### 8.4 Matricea FinPulse (extras)

Matricea completă a laboratorului are peste 40 de rânduri. Extrasul de mai jos conține rândurile cu risc mare, pe care le vom testa pe rând în curs:

| ID | Punct de intrare | Canal | Auth | Verificări OWASP prioritare | Risc |
|---|---|---|---|---|---|
| ASM-01 | `POST /api/v1/auth/login` | JSON body | Nu | Brute force (429), enumerarea utilizatorilor, SQLi/NoSQLi (A07, A03) | 3×3 = 9 |
| ASM-02 | `GET /api/v1/reports/:id` | path param + JWT | Da (viewer+) | BOLA între tenanți (A01, API1), 401 după logout (A07), erori fără stack trace (A05) | 3×3 = 9 |
| ASM-03 | `PATCH /api/v1/profile` | JSON body | Da | Mass assignment `role`/`tenantId` (A01, API3), XSS stocat în `displayName` (A03) | 3×3 = 9 |
| ASM-04 | `POST /api/v1/upload/avatar` | multipart | Da | SVG cu script, MIME spoofing, mărime maximă, path traversal (A03, A04) | 2×3 = 6 |
| ASM-05 | `POST /api/v1/webhooks/test` | JSON `{url}` | Da (admin) | SSRF spre `127.0.0.1` și `169.254.169.254` (A10 → A01:2025, API7) | 2×3 = 6 |
| ASM-06 | `GET /api/v1/admin/users` | JWT | Da (admin) | BFLA: alt rol decât admin (A01, API5) | 3×3 = 9 |
| ASM-07 | `POST /api/v1/admin/export` | JWT | Da (admin) | BFLA (A01, API5), export între tenanți, audit log (A09) | 3×3 = 9 |
| ASM-08 | `GET /api/v1/transactions?search&sort` | query | Da | SQLi în filtre și în `ORDER BY` (A03) | 2×3 = 6 |
| ASM-09 | `POST /api/v1/wallet/withdraw` | JSON body | Da | Race condition (double spend), sume negative (A04, API6) | 2×3 = 6 |
| ASM-10 | `GET /.env`, `/metrics`, `/actuator/*`, `/graphql` | – | Nu (!) | Rute operaționale expuse, secrete, introspecție (A05) | 3×2 = 6 |

![Fig. 15 — Harta suprafeței de atac FinPulse, pe canale și pe risc](/images/sessions/security-testing-owasp/sec_s1/fig15_attack_surface_map.png)
<span class="image-caption">**Fig. 15** — Harta suprafeței de atac FinPulse, pe canale și pe risc:</span>

- În centru este aplicația; în jurul ei, punctele de intrare grupate pe **canale**: autentificare, obiecte de business (rapoarte, facturi, comenzi), date de profil, fișiere, ieșiri spre alte servere, administrare și rute operaționale.
- Culoarea fiecărui punct arată **riscul** din matrice: roșu (7–9), portocaliu (4–6), galben (1–3).
- Rutele operaționale apar **în afara** cercului „cu autentificare”: în modul vulnerabil, ele răspund oricui.
- **Concluzia:** harta îți arată dintr-o privire unde se adună riscul (aici: obiectele de business și administrarea). Acolo începi testarea.

### 8.5 Laborator: inventarul rapid și prima vulnerabilitate

::: info 🧪 Laborator FinPulse: ce răspunde aplicația fără autentificare
Un prim pas util când primești o aplicație nouă este un **inventar al codurilor de stare** pentru rutele cunoscute, fără niciun token. Scriptul trimite câte o cerere simplă (nedistructivă) pe fiecare rută și afișează doar codul HTTP:

```console
qa@finpulse-lab:~$ for p in /api/v1/reports /api/v1/reports/1043401 \
  /api/v1/admin/users /api/v1/profile /api/v1/wallet /graphql /metrics \
  /actuator/health /.env /uploads/; do printf '%-26s %s\n' "$p" \
  "$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:3000$p")"; done
/api/v1/reports            401
/api/v1/reports/1043401    401
/api/v1/admin/users        401
/api/v1/profile            401
/api/v1/wallet             401
/graphql                   404
/metrics                   200
/actuator/health           200
/.env                      200
/uploads/                  200
```

Același inventar, în modul securizat:

```console
qa@finpulse-lab:~$ for p in /api/v1/reports /api/v1/reports/1043401 \
  /api/v1/admin/users /api/v1/profile /api/v1/wallet /graphql /metrics \
  /actuator/health /.env /uploads/; do printf '%-26s %s\n' "$p" \
  "$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:3000$p")"; done
/api/v1/reports            401
/api/v1/reports/1043401    401
/api/v1/admin/users        401
/api/v1/profile            401
/api/v1/wallet             401
/graphql                   404
/metrics                   404
/actuator/health           200
/.env                      404
/uploads/                  404
```

- Rutele de business (`/api/v1/...`) răspund `401` în ambele moduri: autentificarea este cerută corect.
- În modul vulnerabil, trei rute operaționale răspund `200` **fără autentificare** și nu ar trebui să existe în producție: `/metrics` (metrici interne, inclusiv soldurile portofelelor), `/.env` (fișierul de configurare cu secrete) și `/uploads/` (listarea directorului). Fiecare devine un rând în matrice și un caz de test în Sesiunea 2.
- În modul securizat, aceleași trei rute dispar (`404`).
- `/actuator/health` răspunde `200` în **ambele** moduri, cu doar `{"status":"UP"}`. Un health check minimal, public, este acceptabil (îl folosesc load balancer-ul și monitorizarea) și nu este un finding. Riscul este la rutele-surori, ca `/actuator/env`, pe care inventarul de aici nu le-a încercat; le verifici în Sesiunea 2.
- `/graphql` răspunde `404` în **ambele** moduri: endpoint-ul GraphQL acceptă doar `POST`, iar inventarul trimite `GET`. Un `404` la `GET` nu înseamnă că ruta nu există; de aceea, în Sesiunea 2 o verifici cu o cerere `POST` de introspecție. Este o lecție utilă despre limitele oricărui inventar automat.
:::

::: info 🧪 Laborator FinPulse: funcțiile de admin văzute de un viewer
Rândurile ASM-06 și ASM-07 cer o verificare simplă: un utilizator **viewer** (Vera) încearcă rutele de administrare pe care interfața lui nu le arată. Mai întâi în modul vulnerabil:

```console
qa@finpulse-lab:~$ VIEWER=$(login vera@alpha.finpulse.test 'Viewer#2026')

qa@finpulse-lab:~$ curl -s -o /dev/null -w \
  "GET  /api/v1/admin/users  -> %{http_code}\n" \
  "http://localhost:3000/api/v1/admin/users" -H "Authorization: Bearer $VIEWER"
GET  /api/v1/admin/users  -> 200

qa@finpulse-lab:~$ curl -si -X POST "http://localhost:3000/api/v1/admin/export" -H \
  "Authorization: Bearer $VIEWER" | sed -n \
  "1p;/^[Cc]ontent-[Tt]ype/p;/^\r\?$/,\$p" | head -n 8
HTTP/1.1 200 OK
Content-Type: text/csv; charset=utf-8

id,email,role,tenantId,displayName
1001,alice@alpha.finpulse.test,analyst,t-alpha,"Alice Popescu"
1002,admin@alpha.finpulse.test,admin,t-alpha,"Andrei Ionescu (Admin)"
1003,vera@alpha.finpulse.test,viewer,t-alpha,"Vera Stan"
2001,bob@beta.finpulse.test,analyst,t-beta,"Bob Marinescu"
```

Apoi exact aceleași comenzi, cu laboratorul pornit în modul securizat:

```console
qa@finpulse-lab:~$ VIEWER=$(login vera@alpha.finpulse.test 'Viewer#2026')

qa@finpulse-lab:~$ curl -s -o /dev/null -w \
  "GET  /api/v1/admin/users  -> %{http_code}\n" \
  "http://localhost:3000/api/v1/admin/users" -H "Authorization: Bearer $VIEWER"
GET  /api/v1/admin/users  -> 403

qa@finpulse-lab:~$ curl -si -X POST "http://localhost:3000/api/v1/admin/export" -H \
  "Authorization: Bearer $VIEWER" | sed -n \
  "1p;/^[Cc]ontent-[Tt]ype/p;/^\r\?$/,\$p" | head -n 8
HTTP/1.1 403 Forbidden
Content-Type: application/json; charset=utf-8

{"error":"forbidden","message":"Insufficient permissions"}
```

- În modul **vulnerabil**, Vera primește lista utilizatorilor și un fișier CSV cu utilizatorii **tuturor** tenanților, inclusiv ai Org Beta. Ruta era ascunsă doar în interfață: serverul nu verifica rolul.
- În modul **securizat**, ambele cereri primesc `403 Insufficient permissions`: rolul este verificat pe server, la fiecare cerere.
- **Remedierea** este un control de autorizare pe server (un *middleware* de tip `requireRole('admin')` pe toate rutele `/admin/*`, plus filtrarea după tenant în export). Ascunderea butonului în interfață rămâne o măsură de confort, nu de securitate.
:::

::: danger ⚖️ Doar pe medii autorizate
Inventarul de mai sus trimite o singură cerere `GET` pe fiecare rută, fără payload-uri. Chiar și atât, pe un sistem care nu-ți aparține, poate fi considerat scanare neautorizată. Rulează-l doar pe `localhost` sau pe mediile din regulile tale de angajare.
:::

::: warning 🐞 Raport de vulnerabilitate QualiAdept
**FP-SEC-101 – Un utilizator cu rol viewer poate exporta utilizatorii tuturor tenanților prin `POST /api/v1/admin/export`**

| Câmp | Valoare |
|---|---|
| Clasificare | OWASP A01:2021 / A01:2025 Broken Access Control · API5:2023 BFLA · CWE-862 Missing Authorization · WSTG-ATHZ-02 |
| Severitate | **7.1 High** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N` |
| Prioritate propusă | P1 – date personale ale tuturor clienților, exploatabil de orice cont |
| Mediu | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000` |
| Cont folosit | `viewer_user` (vera@alpha.finpulse.test, tenant `t-alpha`, rol viewer) |
| Precondiții | Utilizator autentificat cu rol viewer; în interfață nu există niciun buton de export |

**Pași de reproducere:**

1. Autentifică-te ca Vera: `POST /api/v1/auth/login` cu `vera@alpha.finpulse.test` / `Viewer#2026` și păstrează token-ul.
2. Trimite `POST /api/v1/admin/export` cu header-ul `Authorization: Bearer <token>`, fără corp.
3. Observă răspunsul.

**Rezultat așteptat:** `403 forbidden` („Insufficient permissions”), fără date.

**Rezultat obținut:** `200 OK`, `Content-Type: text/csv`, cu emailurile, rolurile și tenanții **tuturor** utilizatorilor, inclusiv ai Org Beta (dovada: transcrierea din secțiunea 8.5). Aceeași problemă există pe `GET /api/v1/admin/users`.

**Impact:** orice cont cu cel mai mic rol poate extrage lista completă a utilizatorilor tuturor clienților (date personale, structura organizațiilor), ceea ce permite atacuri de phishing țintite și reprezintă o încălcare a confidențialității între tenanți, cu posibile obligații de notificare GDPR.

**Recomandare de remediere:** verificarea rolului pe server pentru toate rutele `/api/v1/admin/*` (de exemplu, un middleware comun `requireRole('admin')`), filtrarea exportului după `tenantId`-ul utilizatorului autentificat și un eveniment de audit pentru fiecare export. Adăugarea unui test de regresie automat (vezi Capitolul 9).

**Retest:** în `FINPULSE_MODE=secure`, ambele cereri primesc `403` pentru viewer → **remediat (verificat)**. Testul Playwright `viewer primește 403 pe rutele /api/v1/admin/*` trece în modul securizat ([rularea 48085329083 din GitHub Actions](https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083)).
:::

> 💡 Știai că? Scorul de mai sus a fost calculat cu codul oficial al calculatorului FIRST: `PR:L` (orice utilizator autentificat), `VC:H` (confidențialitate pierdută complet pentru datele expuse), `VI:N` și `VA:N` (exportul nu modifică și nu blochează nimic). Dacă exportul ar fi permis și ștergerea utilizatorilor (`DELETE /admin/users/:id`), `VI` ar deveni `H`, iar scorul ar crește. Experimentează în calculator: așa înveți ce contează pentru severitate.

## Capitolul 9: Securitatea în sprint – fluxul STRIDE-lite, primul test automat și co-pilotul AI 🔁

::: info 🧠 Perspectivă
Un raport bun repară un bug. Un **test de regresie automat** se asigură că bug-ul nu se mai întoarce. În cursurile de automatizare ai construit suite de teste funcționale care rulează în CI; în acest curs construim, sesiune cu sesiune, o suită de **teste de securitate** Playwright care rulează lângă ele. În Sesiunea 8 o vom transforma într-o poartă de calitate (*security gate*) în GitHub Actions.
:::

### 9.1 Fluxul complet într-un sprint

![Fig. 16 — Fluxul STRIDE-lite într-un sprint Agile](/images/sessions/security-testing-owasp/sec_s1/fig16_sprint_flow.png)
<span class="image-caption">**Fig. 16** — Fluxul STRIDE-lite într-un sprint Agile:</span>

- **Refinement:** cartografiezi arhitectura funcționalității, marchezi punctele de intrare și rolurile, aplici STRIDE-lite și scrii abuse cases și criterii de acceptanță.
- **Planificare:** actualizezi Matricea Suprafeței de Atac și alegi ce testezi întâi, după risc.
- **Implementare și testare:** rulezi verificările sigure pe staging sau local (DevTools, Postman, curl, ZAP), în ambele roluri și pe doi tenanți.
- **Raportare:** documentezi vulnerabilitățile reproductibil, cu cererea și răspunsul exact, clasificare și CVSS.
- **Retest și regresie:** verifici remedierea **pe server** (nu doar în interfață) și adaugi testul automat în suita de securitate.
- **Concluzia:** bucla se închide abia când testul automat rulează în CI. Altfel, aceeași problemă poate reapărea peste două sprinturi, la următorul refactoring.

### 9.2 „Definition of Done” cu securitate

Câteva criterii scurte, adăugate în Definition of Done-ul echipei, fac fluxul de mai sus obligatoriu fără ședințe în plus:

- Story-urile care ating o graniță de încredere au **cel puțin un abuse case** cu rezultat așteptat;
- Fiecare endpoint nou apare în **Matricea Suprafeței de Atac**;
- Fiecare endpoint nou are testat **401 fără token** și **403/404 cu alt rol sau alt tenant**;
- Nicio eroare nu întoarce **stack trace** către client;
- Bug-urile de securitate închise au **test de regresie automat**.

### 9.3 Primul test de securitate în Playwright

Playwright nu este doar pentru teste de interfață. Fixture-ul `request` trimite cereri HTTP direct către API, cu aceeași configurație (baseURL, raportare, retry) ca testele de interfață. Suita laboratorului, `security-tests/`, are două **proiecte** Playwright care rulează aceleași teste: `vulnerable` (implicit `http://localhost:3000`) și `secure` (implicit `http://localhost:3001`). Fișierul comun `lib/fixtures.ts` oferă conturile de test (`USERS`), un helper `lab` care resetează datele și face login, și funcția `knownVulnerability()`.

Suita are deja un fișier de bază pentru S1, `tests/s1/attack-surface.spec.ts`, care verifică modul laboratorului, cele 4 conturi și răspunsul `401` pe 11 rute protejate. Noi adăugăm al doilea fișier, pentru rândurile ASM-06 și ASM-07 din matrice:

```typescript
import { test, expect, USERS, knownVulnerability } from '../../lib/fixtures';

// QualiAdept · Security Testing (OWASP) · Sesiunea 1, capitolele 8–9
// Rândurile ASM-06 și ASM-07 din Attack Surface Matrix: funcțiile de admin văzute
// de alte roluri (BFLA, A01 / API5).
// Aserțiunile descriu comportamentul SECURIZAT; în proiectul "vulnerable" testele
// sunt marcate ca eșec așteptat.
test.describe('S1 · funcțiile de admin (ASM-06, ASM-07)', () => {
  test.beforeEach(async ({ lab }) => lab.reset());

  test('viewer primește 403 pe rutele /api/v1/admin/*', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'FP-SEC-101 BFLA: /api/v1/admin/* hidden only in the UI');
    const headers = await lab.as(USERS.vera);
    const list = await request.get('/api/v1/admin/users', { headers });
    expect(list.status(), 'GET /api/v1/admin/users').toBe(403);
    const exp = await request.post('/api/v1/admin/export', { headers });
    expect(exp.status(), 'POST /api/v1/admin/export').toBe(403);
    expect(await exp.json()).toMatchObject({ error: 'forbidden' });
  });

  test('analistul (alt rol decât admin) primește tot 403', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'FP-SEC-101 BFLA for the analyst role');
    const headers = await lab.as(USERS.alice);
    expect((await request.post('/api/v1/admin/export', { headers })).status()).toBe(403);
  });

  test('adminul exportă doar utilizatorii propriului tenant', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'cross-tenant export in /api/v1/admin/export');
    const headers = await lab.as(USERS.admin);
    const r = await request.post('/api/v1/admin/export', { headers });
    expect(r.status()).toBe(200);
    const csv = await r.text();
    expect(csv).toContain(USERS.alice.email);
    expect(csv).not.toContain(USERS.bob.email);
  });
});
```

- Aserțiunile descriu **mereu comportamentul securizat** (`403`, export doar din propriul tenant).
- `knownVulnerability(labMode, …)` apelează `test.fail()` doar în proiectul `vulnerable`: acolo bug-ul trebuie să existe, deci testul trebuie să **pice**; dacă ar trece, Playwright îl raportează ca problemă. În proiectul `secure`, testul trebuie să treacă normal. Aceeași suită documentează bug-ul și verifică remedierea.
- `lab.reset()` din `beforeEach` readuce datele la seed înainte de fiecare test, ca testele să fie independente între ele.
- Fiecare `expect` are un mesaj (`'GET /api/v1/admin/users'`), ca un eșec să spună imediat **care** rută a picat.

Rularea locală, din directorul `security-tests/`, cu laboratorul pornit în ambele moduri (`docker compose up` sau `npm run start:vuln` + `npm run start:secure`):

```bash
npm ci
npx playwright install chromium
npx playwright test tests/s1 --project=secure      # SECURE_URL, implicit :3001
npx playwright test tests/s1 --project=vulnerable  # VULN_URL, implicit :3000
```

> 💡 Știai că? În pipeline-ul cursului, cele 3 teste din acest fișier **trec** pe laboratorul securizat ([rularea 48085329083 din GitHub Actions](https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083), 239/239 de teste verzi pentru toată suita) și apar ca **eșecuri așteptate** pe laboratorul vulnerabil ([rularea 48085329363 din GitHub Actions](https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363), 180 de eșecuri așteptate, 0 neașteptate). Cele 13 teste din `attack-surface.spec.ts` trec în ambele moduri, pentru că autentificarea și cele 4 conturi funcționează la fel în amândouă.

::: warning 🕵️ Ochiul de Tester: Testează rolurile ca matrice, nu ca listă
În loc să scrii un test separat pentru fiecare combinație „rol × endpoint”, construiește un tabel de date (`[{role:'viewer', route:'/admin/users', expected:403}, …]`) și generează testele în buclă (`for (const c of CASES) test(...)`). Când apare un endpoint nou, adaugi un rând, nu un fișier. Vei folosi această tehnică din plin în Sesiunea 4, la matricea RBAC.
:::

### 9.4 Matricea de testare a sesiunii (WSTG)

| ID | Ce verifici | Cum (unealtă) | WSTG | Rezultat așteptat (securizat) |
|---|---|---|---|---|
| TM-01 | Toate punctele de intrare sunt inventariate | DevTools Network, bundle JS, OpenAPI, inventarul curl | WSTG-INFO-06 | Matrice completă, fără rute „surpriză” |
| TM-02 | Căile de execuție ale funcționalității sunt înțelese | DFD, discuție cu dezvoltatorii | WSTG-INFO-07 | Fiecare flux are granițele marcate |
| TM-03 | Arhitectura și componentele sunt cunoscute | DFD nivel 1, header-e, documentație | WSTG-INFO-10 | Diagramă actualizată în wiki |
| TM-04 | Rutele de business cer autentificare | curl / Playwright fără token | WSTG-ATHN-04 | `401 unauthorized` |
| TM-05 | Funcțiile de admin sunt protejate pe server | curl / Playwright cu rol viewer | WSTG-ATHZ-02 | `403 forbidden` |
| TM-06 | Interfețele de administrare nu sunt expuse public | inventarul curl al rutelor operaționale | WSTG-CONF-05 | `404` sau autentificare |
| TM-07 | Conținutul public nu divulgă informații | sursa paginilor, comentarii, bundle JS | WSTG-INFO-05 | Fără rute interne, chei, comentarii de debug |
| TM-08 | Fiecare story cu graniță are abuse cases | review în refinement | – (ASVS: Secure Coding and Architecture) | Criterii de securitate în story |

### 9.5 Co-pilotul AI în threat modeling

::: info 🤖 Co-pilot AI – prompt + guardrails
Un asistent AI este foarte bun la **brainstorming**: îți propune repede amenințări la care poate nu te-ai gândit. Este slab la **adevăr**: nu știe cum este implementată aplicația ta, poate inventa rute, header-e sau CVE-uri și ia drept fapte orice îi spui. Folosește-l ca pe un coleg entuziast, nu ca pe un auditor.

**Prompt-șablon (copiază și completează câmpurile dintre `< >`):**

```text
Ești un inginer QA senior specializat în securitatea aplicațiilor web.
Context: aplicația <FinPulse>, SaaS B2B multi-tenant (tenanți separați logic prin tenantId),
roluri <viewer < analyst < admin>, API REST /api/v1, autentificare JWT Bearer + cookie de sesiune.
User story: "<Ca analist, vreau să export rapoartele organizației mele în CSV>".
Endpoint-uri atinse: <POST /api/v1/exports {format, filename}>, <GET /api/v1/reports/:id>.
Sarcina:
1. Aplică STRIDE pe acest story. Pentru fiecare literă, maximum 2 amenințări PLAUZIBILE pentru
   un utilizator autentificat cu DevTools/curl (fără atacuri fizice sau de nivel statal).
2. Pentru fiecare amenințare: un abuse case (actor, acțiune, rezultat), categoria OWASP Top 10 2021
   și 2025, un CWE, un id WSTG și rezultatul așteptat exact într-un sistem securizat (cod HTTP + mesaj).
3. Payload-urile propuse trebuie să fie NEDISTRUCTIVE (detecție), pentru un laborator local.
4. Marchează explicit cu [DE VERIFICAT] orice afirmație despre comportamentul aplicației pe care
   nu o poți deduce din contextul de mai sus.
Răspunde ca tabel Markdown.
```

**Guardrails – ce NU crezi pe cuvânt:**

- **Rute și parametri** pe care nu i-ai dat tu: verifică-i în DevTools, în OpenAPI sau în cod. Un endpoint inventat nu este un bug.
- **Id-uri CWE, WSTG și CVE:** verifică-le pe `cwe.mitre.org`, în WSTG și în NVD. AI-ul amestecă des numerele.
- **Scoruri CVSS:** nu le accepta niciodată „din cap”. Calculează-le tu în calculatorul FIRST, pe vectorul ales de tine.
- **Payload-uri distructive** (`DROP`, `rm -rf`, flood-uri): le respingi, chiar dacă „sunt doar exemple”.
- **Date reale:** nu lipi în prompt token-uri, parole, date de clienți sau cod proprietar fără acordul companiei. Pentru laborator, datele FinPulse sunt sintetice și pot fi folosite.
- **Concluziile de tip „aplicația este sigură”:** un model care nu a văzut aplicația nu poate garanta nimic. Doar testele tale pot.
:::

### 9.6 Fișă de recapitulare

| Concept | Pe scurt | Unde îl folosești |
|---|---|---|
| Comportament neintenționat | Tot ce face aplicația fără să fie cerut în specificație | Fiecare sesiune |
| Amenințare / vulnerabilitate / risc | Ce s-ar putea întâmpla / slăbiciunea / probabilitate × impact | Rapoarte, prioritizare |
| CWE / CVE / CVSS 4.0 | Tipul slăbiciunii / vulnerabilitate concretă / scor de severitate cu vector | Raportul QualiAdept |
| OWASP Top 10 2021 ↔ 2025 | Structura cursului (2021) și noua ordine (2025) | Clasificare dublă în rapoarte |
| API Top 10 2023, ASVS 5.0, WSTG | Riscuri API / cerințe verificabile / proceduri de test | Matrice de testare |
| FinPulse | 2 tenanți, 4 conturi, modurile `vulnerable` / `secure`, header `X-FinPulse-Mode` | Toate laboratoarele |
| Granița de încredere | Re-autentifică, re-autorizează, re-validează la fiecare traversare | DFD, testare API directă |
| STRIDE-lite | 6 întrebări în 10 minute de refinement | Abuse cases |
| Abuse case | Actor + acțiune nepermisă + rezultat așteptat exact | Criterii de acceptanță, teste |
| Attack Surface Matrix | Toate punctele de intrare, cu canal, roluri, riscuri, WSTG, status | Planificarea testării |
| Reguli de angajare | Perimetru, permisiuni, date, contacte, aprobare scrisă | Înainte de orice test |

## Laboratoare Interactive FinPulse (în Browser) 🛡️

::: tip ⚡ Practică Instant (fără Docker necesar)
Rulează laboratoarele HTTP și `curl` FinPulse direct în browser folosind comutatorul **Vulnerabil (`:3000`) ↔ Securizat (`:3001`)** de mai jos — sau comută pe **🐳 Localhost** dacă rulezi FinPulse local.
:::

<SecurityLab id="sec-lab-s1-recon" />

<SecurityLab id="sec-lab-s1-boundary" />

## Capitolul 10: Provocări interactive și misiunea practică 🎮

::: info 🧠 Perspectivă
Cele **15 provocări** de mai jos sunt cele de pe pagina Sesiunii 1 din LMS-ul QualiAdept (componenta interactivă de provocări): alegi răspunsul, apeși **Verifică** și primești imediat explicația. Progresul tău este salvat după **ID-ul** provocării. Ordinea este progresivă: întâi provocările **Ușor**, apoi **Mediu**, apoi **Avansat** (7 ușoare, 5 medii, 3 avansate); fiecare are trecută secțiunea din suport pe care o exersează. Încearcă fiecare provocare înainte de a citi soluția din Anexă: majoritatea au un distractor plauzibil, construit după greșelile pe care le fac cel mai des testerii la început.

| Nivel | Provocări | Ce îți cere |
|---|---|---|
| Ușor | 10.1–10.7 | recunoști conceptul din capitol, aplicat pe FinPulse |
| Mediu | 10.8–10.12 | combini două idei sau citești o ieșire reală de laborator |
| Avansat | 10.13–10.15 | găsești defectul subtil dintr-un artefact (vector, scenariu, cod de test) |
:::

> 💡 Știai că? Componenta LMS afișează explicația și varianta corectă și după un răspuns greșit. Citește explicația până la capăt, nu te opri la culoarea verde: insigna „Rezolvat” arată că ai bifat provocarea, nu că ai înțeles-o.

### 10.1 Amenințare, vulnerabilitate sau exploit?

<InteractiveChallenge id="sec-s1-13" />

### 10.2 Retestul care „a găsit” bug-ul reparat

<InteractiveChallenge id="sec-s1-8" />

### 10.3 Ai observat o posibilă vulnerabilitate pe un site real

<InteractiveChallenge id="sec-s1-7" />

### 10.4 Identificarea unei Granițe de Încredere (Trust Boundary)

<InteractiveChallenge id="sec-s1-1" />

### 10.5 Ritualul de 10 minute în refinement, în ordine

<InteractiveChallenge id="sec-s1-12" />

### 10.6 Elemente ale Suprafeței de Atac (Attack Surface)

<InteractiveChallenge id="sec-s1-2" />

### 10.7 Fluxul STRIDE-Lite în Sprint-ul QA

<InteractiveChallenge id="sec-s1-3" />

### 10.8 Ce s-a schimbat de la OWASP Top 10 2021 la 2025?

<InteractiveChallenge id="sec-s1-10" />

### 10.9 Ce id WSTG pui în rândul de test pentru IDOR?

<InteractiveChallenge id="sec-s1-9" />

### 10.10 Ce date traversează o graniță de încredere în FinPulse?

<InteractiveChallenge id="sec-s1-5" />

### 10.11 Ce literă STRIDE are acest abuse case?

<InteractiveChallenge id="sec-s1-4" />

### 10.12 Găsește rândul din matrice care ratează riscul principal

<InteractiveChallenge id="sec-s1-6" />

### 10.13 Ce metrică CVSS 4.0 schimbi?

<InteractiveChallenge id="sec-s1-15" />

### 10.14 Scenariul Gherkin care nu poate dovedi izolarea

<InteractiveChallenge id="sec-s1-11" />

### 10.15 Testul BFLA care nu testează viewer-ul

<InteractiveChallenge id="sec-s1-14" />

### 10.16 Misiunea practică: threat model-ul modulului „Comentarii și Transferuri”

Ai primit pentru sprintul următor două user stories FinPulse:

- **US-7:** „Ca analist, vreau să adaug comentarii la un raport, cu formatare simplă (bold, italic, liste), ca să discut cifrele cu colegii.” (`GET/POST /api/v1/reports/:id/comments`, pagina `/reports/:id`)
- **US-8:** „Ca utilizator, vreau să transfer bani din portofel către un IBAN, dintr-un formular din interfața web.” (`POST /transfers`, formular cu cookie de sesiune)

**Livrabile:**

1. O **DFD** (nivel 1) pentru cele două funcționalități, cu toate granițele de încredere numerotate (desen de mână fotografiat, draw.io sau Excalidraw).
2. **STRIDE-lite** pentru fiecare story: un tabel cu literele plauzibile și cel puțin **4 abuse case-uri** pe story, fiecare cu rezultatul așteptat exact și categoria OWASP 2021/2025.
3. Rândurile noi în **Matricea Suprafeței de Atac** (folosește șablonul `.xlsx` din arhivă), cu risc calculat și id WSTG.
4. Un **criteriu de acceptanță Gherkin** pentru abuse case-ul cu cel mai mare risc din fiecare story.
5. **Bonus:** o verificare reală pe laborator (de exemplu: poate Bob să citească sau să adauge comentarii la raportul `1043401` al Org Alpha?), cu cererea și răspunsul în ambele moduri și, dacă găsești un bug, raportul în formatul QualiAdept.

**Criterii de acceptanță ale misiunii:**

- DFD-ul are cel puțin 3 granițe de încredere, inclusiv granița logică între tenanți;
- fiecare abuse case are actor, acțiune, rezultat așteptat verificabil (cod HTTP + mesaj sau comportament în pagină) și categorie OWASP;
- US-7 conține cel puțin un abuse case de tip XSS stocat și unul de tip BOLA; US-8 cel puțin unul de tip CSRF și unul de logică de business (sumă negativă sau peste sold);
- matricea are coloanele complete și scorul de risc calculat;
- toate verificările practice au fost făcute **doar** pe laboratorul local.

## Capitolul Bonus: Trei incidente reale despre granițe de încredere și promisiuni 📰

::: info 🧠 Perspectivă
Cele trei povești de mai jos nu sunt despre exploit-uri sofisticate. Sunt despre locuri în care cineva a presupus că „cealaltă parte verifică”, despre un API care făcea exact ce i se cerea, prea des, și despre o promisiune de business pe care nimeni nu a testat-o. Toate trei ar fi putut fi prinse cu instrumentele din această sesiune: o DFD cu granițele corecte, un abuse case și o întrebare incomodă în refinement.
:::

### B.1 Mat Honan (2012): lanțul de încredere dintre Amazon și Apple

În august 2012, jurnalistul Mat Honan (pe atunci la Wired, fost la Gizmodo) a pierdut în mai puțin de o oră contul Google, contul de Twitter și datele de pe iPhone, iPad și MacBook, șterse de la distanță. Atacatorii nu au spart nicio parolă. Așa cum a reconstituit chiar Honan în articolul său din Wired, au înlănțuit procesele de **suport clienți** a două companii:

- adresa de facturare a lui Honan era găsibilă public (prin datele de înregistrare ale domeniului său);
- la **Amazon**, prin telefon, au adăugat un card nou în cont (era suficient numele, emailul și adresa), apoi, într-un al doilea apel, au folosit acel card ca „dovadă” pentru a adăuga un email nou și a prelua contul; în cont au văzut **ultimele patru cifre** ale cardului real al lui Honan;
- la **Apple**, suportul accepta tocmai adresa de facturare și **ultimele patru cifre ale cardului** ca dovadă de identitate pentru resetarea parolei iCloud;
- din iCloud au urmat resetarea contului Gmail, preluarea contului de Twitter (scopul real era numele scurt de utilizator) și ștergerea de la distanță a dispozitivelor.

![Foto 7 — Kevin Mitnick la Campus Party México 2010](/images/sessions/security-testing-owasp/photos/sec_s1_mitnick.jpg)
<span class="image-caption">**Foto 7** — Kevin Mitnick, unul dintre cei mai cunoscuți practicieni ai ingineriei sociale, la Campus Party México 2010. Atacul asupra lui Mat Honan a folosit exact acest tip de tehnică: nu cod, ci convingerea unui operator de suport. Sursa: Eneas De Troya from Mexico City, México, Wikimedia Commons, licență CC BY 2.0 ([pagina fotografiei pe Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Kevin_Mitnick_%284892570820%29.jpg)).</span>

După incident, ambele companii și-au schimbat procedurile de suport. **Lecția pentru QA:** suprafața de atac include și **procesele umane** (suportul telefonic, resetarea manuală), iar o informație considerată „publică” într-un sistem (ultimele cifre ale cardului, afișate pe ecran) era tratată ca **secret** de autentificare în altul. Pe o DFD, aceasta este o graniță de încredere între două organizații pe care nimeni nu a desenat-o. Abuse case: „ca atacator, folosesc datele afișate de sistemul A ca dovadă de identitate în sistemul B”.

### B.2 Snapchat „Find Friends” (2013–2014): API-ul care răspundea oricui, oricât

Funcția **Find Friends** a Snapchat permitea aplicației să trimită lista de telefoane din agenda utilizatorului și să primească înapoi conturile Snapchat asociate. În august 2013 și din nou în decembrie 2013, grupul australian **Gibson Security** a publicat documentația API-ului privat al Snapchat și a avertizat că endpoint-ul putea fi apelat automat, cu liste foarte mari de numere generate, fără o limitare eficientă. Snapchat a răspuns că riscul este teoretic. Câteva zile mai târziu, la sfârșitul lui decembrie 2013 și începutul lui ianuarie 2014, un site numit SnapchatDB a publicat aproximativ **4,6 milioane** de nume de utilizator împreună cu numerele de telefon asociate (cu ultimele două cifre mascate). Compania a introdus apoi limitări și opțiunea de a nu mai fi găsit după număr.

**Lecția pentru QA:** fiecare cerere individuală era „corectă” (un utilizator autentificat își caută prietenii). Problema era **volumul** și **lipsa limitelor**: exact ce descrie azi **API4:2023 Unrestricted Resource Consumption** și **API6:2023 Unrestricted Access to Sensitive Business Flows**. Un abuse case simplu din STRIDE-lite (D și I: „ca utilizator autentificat, trimit 10.000 de numere generate pe minut și colectez perechile număr–utilizator”) ar fi produs criteriul de acceptanță lipsă: limită pe cont și pe IP, plus detectarea listelor generate.

### B.3 Ashley Madison (2015): promisiunea „Full Delete” care nu a fost testată

În iulie 2015, un grup care își spunea **Impact Team** a anunțat că a compromis Ashley Madison, un site de întâlniri pentru persoane căsătorite, și a publicat ulterior datele a zeci de milioane de conturi. Unul dintre argumentele grupului a fost serviciul plătit **„Full Delete”** (în jur de 19 USD), prezentat utilizatorilor ca ștergerea completă a profilului și a urmelor lor: atacatorii au susținut că datele celor care plătiseră nu erau, de fapt, șterse complet. Investigația comună a autorităților pentru protecția datelor din Canada și Australia (publicată în 2016) a criticat, printre altele, practicile de păstrare a datelor conturilor dezactivate și șterse și caracterul înșelător al unor promisiuni, iar în decembrie 2016 compania a încheiat o înțelegere cu FTC (SUA) și cu mai multe state americane.

**Lecția pentru QA:** „Datele tale sunt șterse definitiv” este o **cerință funcțională cu miză de securitate**, care poate și trebuie testată: după ștergere, mai apare utilizatorul în baza de date principală, în căutare, în exporturi, în log-uri, în copiile de rezervă, în sistemele de analiză? Abuse case: „ca utilizator care a plătit pentru ștergere, verific că nicio rută și niciun export nu mai întoarce datele mele”. Este un exemplu de **A04:2021 Insecure Design** (A06:2025): defectul nu era o linie de cod, ci o promisiune fără un design și un test care să o susțină.

::: info 🧪 Exercițiu de reflexie
Alege una dintre cele trei povești și desenează DFD-ul minim al sistemului implicat (maximum cinci cutii). Marchează granița de încredere care a cedat și scrie abuse case-ul și criteriul de acceptanță care ar fi prins problema în refinement.
:::

## Anexa: Soluții și indicații

::: details 🔑 Afișează soluțiile și indicațiile (click pentru a deschide)

### Soluțiile provocărilor interactive (Capitolul 10)

#### 10.1 – Amenințare, vulnerabilitate sau exploit? (`sec-s1-13`, Ușor)

**Răspuns corect:** B) Vulnerabilitate – slăbiciunea concretă care face amenințarea posibilă.

**Explicație:** B – corect: lipsa verificării de tenant e vulnerabilitatea (CWE-639). A – greșit: amenințarea e propoziția (1), adică ce s-ar putea întâmpla unui activ (rapoartele clienților). C – greșit: exploit-ul e propoziția (3), metoda concretă. D – greșit: riscul ar fi „probabilitate mare (oricine cu un cont și DevTools) × impact mare (date financiare confidențiale)”, ceea ce îl plasează în colțul roșu al matricei din 7.4. E – greșit: controlul ar fi chiar verificarea `report.tenantId === user.tenantId` pe server. Concluzie: un raport bun numește explicit fiecare verigă a lanțului.

#### 10.2 – Retestul care „a găsit” bug-ul reparat (`sec-s1-8`, Ușor)

**Răspuns corect:** C) Header-ul `X-FinPulse-Mode` (sau banner-ul din UI): ai testat instanța `secure`?

**Explicație:** C – corect: lab-ul are două moduri, aceeași rută, comportamente diferite. Fiecare răspuns poartă `X-FinPulse-Mode: vulnerable|secure`, iar UI-ul arată banner-ul VULNERABLE (roșu) sau SECURE (verde). Raportul sau screenshot-ul făcut „în modul greșit” e cea mai frecventă confuzie din primele sesiuni. A – greșit: un token expirat dă `401`, nu ocolește verificarea. B – greșit: cererea e un apel API cu `Authorization`, iar cache-ul nu explică un `200` primit de la server. D – greșit: dacă raportul n-ar exista, ai primi `404`, nu `200` cu date. E – greșit: întâi confirmi că ai testat versiunea reparată; altfel redeschizi tichetul pe baza unei dovezi invalide.

#### 10.3 – Ai observat o posibilă vulnerabilitate pe un site real (`sec-s1-7`, Ușor)

**Răspuns corect:** D) Nu testezi nimic acolo: exersezi pe FinPulse sau Juice Shop și anunți doar prin canalul oficial (`security.txt` / VDP).

**Explicație:** D – corect: fără autorizare scrisă, orice încercare pe date ale altor clienți poate fi acces neautorizat (în România, Codul penal art. 360; în UE, Directiva 2013/40/UE). Exersezi tehnica pe lab-ul local, iar o observație o semnalezi doar pe canalul oficial de raportare, fără exploatare. A – greșit: și un singur ID străin accesat e acces neautorizat la datele altcuiva. B – greșit: scanarea fără acord e testare neautorizată și poate afecta serviciul. C – greșit: publicarea înainte de remediere expune clienții magazinului (prin divulgare responsabilă dai timp de remediere).

#### 10.4 – Identificarea unei Granițe de Încredere (Trust Boundary) (`sec-s1-1`, Ușor)

**Răspuns corect:** C) La intrarea datelor din client (browser, aplicație mobilă, API extern) în serverul backend.

**Explicație:** C – corect: tot ce vine din browser, Postman, aplicația mobilă sau un webhook extern e controlat de utilizator, deci backend-ul trebuie să autentifice, să autorizeze și să valideze din nou fiecare cerere. A – două funcții din același proces au același nivel de încredere, deci nu există o graniță între ele. B – fișierele statice de pe CDN nu sunt un punct de intrare pentru date. D – tabelele accesate de același serviciu sunt în aceeași zonă de încredere (contează însă izolarea pe tenant, din S4).

#### 10.5 – Ritualul de 10 minute în refinement, în ordine (`sec-s1-12`, Ușor)

**Răspuns corect:**

1. Minutele 0–2: unde intră datele? Endpoint-urile și granițele atinse, luate din DFD-ul existent
2. Minutele 2–7: STRIDE rapid – cele șase întrebări, notezi doar amenințările plauzibile
3. Minutele 7–9: transformi fiecare amenințare reținută într-un abuse case scurt
4. Minutele 9–10: adaugi 2–4 criterii de acceptanță de securitate testabile și eticheta `security-review`

**Explicație:** Ordinea din 6.4: (1) punctele de intrare și granițele (fără să redesenezi DFD-ul), (2) STRIDE rapid, doar amenințări pe care un utilizator obișnuit cu cont și DevTools le poate face în cinci minute, (3) abuse cases (actor, acțiune, rezultat), (4) criterii de acceptanță testabile + etichetă. Dacă inversezi pașii 2 și 3, scrii abuse cases fără o listă sistematică de amenințări. Dacă sari peste pasul 4, nimic din discuție nu ajunge în Definition of Done.

#### 10.6 – Elemente ale Suprafeței de Atac (Attack Surface) (`sec-s1-2`, Ușor)

**Răspuns corect:** A + B + D

**Explicație:** A, B, D – corecte: parametrii URL/query, header-ele, corpurile JSON/GraphQL, upload-urile, importurile CSV, webhook-urile, rutele de admin/export și fluxurile de autentificare sunt toate canale prin care un actor extern trimite date sau declanșează cod. Fiecare primește în matrice abuse cases proprii. C – greșită: comentariile din Confluence sunt documentație internă, nu un punct de intrare în aplicația care rulează (le poți folosi ca sursă de idei, dar nu intră în matrice).

#### 10.7 – Fluxul STRIDE-Lite în Sprint-ul QA (`sec-s1-3`, Ușor)

**Răspuns corect:**

1. Analizează arhitectura feature-ului și marchează punctele de intrare & rolurile
2. Derivă scenarii de abuz (Abuse Cases) folosind STRIDE & OWASP Top 10
3. Execută verificări sigure în mediul de staging/local (DevTools, Postman, curl)
4. Documentează vulnerabilitățile reproductibil, verifică fix-ul pe server și adaugă teste automate de regresie

**Explicație:** Ciclul e: Cartografiere → Abuse Cases → Execuție sigură → Raportare & regresie automată. Fără harta punctelor de intrare nu știi ce să abuzezi. Fără abuse cases execuția devine încercare la nimereală. Iar o vulnerabilitate fără test de regresie automat poate reapărea în sprintul următor.

#### 10.8 – Ce s-a schimbat de la OWASP Top 10 2021 la 2025? (`sec-s1-10`, Mediu)

**Răspuns corect:** A + B + C

**Explicație:** A, B, C – corecte (tabelul din 2.2): SSRF intră în A01:2025 Broken Access Control; Security Misconfiguration devine A02:2025 (de aceea scrii în raport `A05:2021 / A02:2025`); Cryptographic Failures devine A04:2025. D – greșit: XSS rămâne în Injection (A03:2021 → A05:2025), de aceea îl tratăm la S5–S6 sub același tag. E – greșit: A10:2025 este categoria nouă Mishandling of Exceptional Conditions; Insecure Design devine A06:2025. Mai reține: A06:2021 devine A03:2025 Software Supply Chain Failures (S8).

#### 10.9 – Ce id WSTG pui în rândul de test pentru IDOR? (`sec-s1-9`, Mediu)

**Variante acceptate:** `WSTG-ATHZ-04`, `ATHZ-04`, `WSTG-ATHZ-4`, `WSTG ATHZ 04`, `WSTG-ATHZ-004`

**Explicație:** WSTG-ATHZ-04 – Testing for Insecure Direct Object References. Lanțul complet de trasabilitate din raport: `A01:2021 / A01:2025 · API1:2023 · CWE-639 · WSTG-ATHZ-04 · CVSS 4.0`. Id-uri apropiate, dar greșite aici: `WSTG-ATHZ-02` = ocolirea schemei de autorizare (funcții de admin, BFLA, S4), `WSTG-INFO-06` = identificarea punctelor de intrare (S1), `WSTG-ATHN-04` = ocolirea autentificării (rute fără token). `CWE-639` e slăbiciunea (CWE), nu procedura de test (WSTG).

#### 10.10 – Ce date traversează o graniță de încredere în FinPulse? (`sec-s1-5`, Mediu)

**Răspuns corect:** A + B + C

**Explicație:** A – corect: token-ul vine de la client, deci semnătura, `alg`, `exp`, `iss` și `aud` se verifică pe server (detalii în S3). B – corect: conținutul, tipul și mărimea fișierului sunt controlate de utilizator (S6). C – corect: un webhook extern e input de la terți: verifici semnătura HMAC, timestamp-ul și idempotența. D – greșit: o constantă din cod e controlată de echipă, nu de atacator. E – greșit: un apel în același proces nu traversează nicio graniță, dar argumentele lui trebuie să fi fost validate deja la intrare.

#### 10.11 – Ce literă STRIDE are acest abuse case? (`sec-s1-4`, Mediu)

**Variante acceptate:** `R`, `Repudiation`, `R - Repudiation`, `R – Repudiation`, `R (Repudiation)`, `R = Repudiation`, `R: Repudiation`, `Repudiere`, `R - Repudiere`, `R – Repudiere`, `R (Repudiere)`

**Explicație:** R – Repudiation: fără un audit log rezistent la modificări (cine, ce, când, de unde, cu correlationId), o acțiune critică poate fi negată. Abuse case derivat: „ca admin șterg un utilizator, apoi verific că în log apare evenimentul cu actorul și ținta”. În OWASP e A09 Security Logging and Monitoring Failures (2021) / A09 Security Logging and Alerting Failures (2025). Literele greșite: S = Spoofing (te dai drept altcineva), E = Elevation of Privilege (obții un rol pe care nu-l ai) – aici adminul are deja dreptul să șteargă.

#### 10.12 – Găsește rândul din matrice care ratează riscul principal (`sec-s1-6`, Mediu)

**Răspuns corect:** Linia 2: `GET  /api/v1/reports/:id    | path param + JWT | Auth: Da       | doar: PDF-ul se descarcă în < 2 s`

**Explicație:** Linia 2: pentru `GET /reports/:id` (ID-uri secvențiale, doi tenanți) riscul principal e BOLA/IDOR: `tenantB_user` cere raportul lui Org Alpha (A01:2021, API1:2023, WSTG-ATHZ-04). Un test de performanță nu acoperă acest risc. Rândul corect: „BOLA cross-tenant cu 2 conturi, 401 fără token, 404/403 pe ID străin”. Celelalte rânduri au deja riscul principal: brute-force/enumerare la login, mass assignment la profil, SSRF la webhook, upload abuse la avatar.

#### 10.13 – Ce metrică CVSS 4.0 schimbi? (`sec-s1-15`, Avansat)

**Variante acceptate:** `PR:N`, `PR: N`, `PR=N`, `PR:None`, `PR: None`

**Explicație:** PR:N – Privileges Required devine None: nu mai e nevoie de cont. Vectorul nou e `…/AT:N/PR:N/UI:N/VC:H/…`, iar scorul crește. Îl recalculezi în calculatorul oficial FIRST (`https://www.first.org/cvss/calculator/4.0`), nu îl ghicești. Greșeli tipice: `PR:H` (H înseamnă administrator), `AV:N` (era deja Network), `UI:N` (interacțiunea utilizatorului nu s-a schimbat), `AT:N` (cerințele atacului, deja None). Mai reține: CVSS dă severitatea, nu prioritatea. Prioritatea propusă o argumentezi separat, din contextul de business.

#### 10.14 – Scenariul Gherkin care nu poate dovedi izolarea (`sec-s1-11`, Avansat)

**Răspuns corect:** Linia 3: `And I am logged in as "alice@alpha.finpulse.test"`

**Explicație:** Linia 3: actorul trebuie să fie analistul din ALT tenant, `bob@beta.finpulse.test`. Alice e din Org Alpha și e owner-ul raportului 1043401, deci are voie să-l citească: în modul secure primește corect `200`. Scenariul ar pica fără să fie vreun bug, sau, „reparat” la `200`, n-ar mai testa izolarea. Liniile 5–7 sunt corecte pentru Bob: `404` (nu confirmi existența obiectului altui tenant), `error = not_found` și nicio scurgere a numelui „Org Alpha”. Linia 2 fixează modul, iar linia 4 folosește id-ul real din seed.

#### 10.15 – Testul BFLA care nu testează viewer-ul (`sec-s1-14`, Avansat)

**Răspuns corect:** Linia 3: `const headers = await lab.as(USERS.admin);`

**Explicație:** Linia 3: `lab.as(USERS.admin)` se loghează ca admin, iar adminul are dreptul la `GET /api/v1/admin/users`. Pe `secure` primește corect `200`, deci aserțiunea `403` pică. Corect: `lab.as(USERS.vera)` (viewer). Linia 2 e corectă: `knownVulnerability()` apelează `test.fail()` doar în proiectul `vulnerable`, unde bug-ul trebuie să existe. Linia 5 descrie corect comportamentul securizat și are un mesaj care spune ce rută a picat. Un test de autorizare are trei elemente: identitatea, ținta și rezultatul așteptat. Dacă unul e greșit, testul nu mai dovedește nimic.

### Exercițiile de reflexie – indicații

- **Capitolul 1:** exemple bune de comportament neintenționat: un utilizator vede datele altui client schimbând un id; un câmp numeric acceptă text și răspunsul conține un stack trace; un serviciu extern indisponibil face ca aplicația să „cadă deschis” și să lase cererea să treacă fără verificare (exact categoria nouă **A10:2025 Mishandling of Exceptional Conditions**).
- **Capitolul 2:** cele mai grele de clasificat sunt de obicei bug-urile de logică de business (A04:2021 / A06:2025) și cele de configurare care afectează mai multe categorii. Alege categoria **cauzei** (de ce a apărut), nu a simptomului.
- **Capitolul 4:** răspunsul corect este „nu”: nici măcar două–trei id-uri. Propui ca furnizorul să fie anunțat prin canalul oficial (contractul, managerul de cont, `security.txt` sau programul VDP), cu observația ta (URL-uri secvențiale vizibile în propriul cont), fără nicio încercare pe datele altora.
- **Capitolul 5:** granița cel mai des „necompletată” este cea logică dintre tenanți sau cea dintre aplicație și un serviciu extern. Dacă nu poți spune ce se verifică, adaugă un abuse case.
- **Capitolul 7:** în colțul roșu ajung de obicei abuse case-urile de acces (BOLA, BFLA) și cele care ating bani sau date ale tuturor clienților.

### Misiunea practică – exemple de abuse case-uri

| Story | STRIDE | Abuse case | Rezultat așteptat (securizat) | OWASP 2021 / 2025 |
|---|---|---|---|---|
| US-7 | T | Alice salvează comentariul `<img src=x onerror=alert(document.domain)>` | Textul apare literal sau tag-ul periculos este eliminat; nu se execută nimic | A03 / A05 |
| US-7 | E, I | Bob citește `GET /api/v1/reports/1043401/comments` | `404 not_found` | A01 / A01 |
| US-7 | T, E | Bob adaugă un comentariu la raportul `1043401` | `404 not_found`, comentariul nu este salvat | A01 / A01 |
| US-7 | D | Un comentariu de 5 MB | `413` (corpul JSON depășește limita de 1 MB) sau `400` (comentariul are peste 2000 de caractere); nimic salvat | A04 / A06 |
| US-8 | T | O pagină de pe alt site trimite automat formularul de transfer cu cookie-ul victimei (CSRF) | `403 Invalid CSRF token` | A01 / A01 |
| US-8 | T | `amount=-50` sau o sumă peste sold | `400`, soldul neschimbat | A04 / A06 |
| US-8 | T | 5 transferuri simultane care împreună depășesc soldul | Exact unul reușește, celelalte `409` | A04 / A06 |
| US-8 | R | Utilizatorul neagă transferul | Evenimentul apare în audit log (actor, sumă, IBAN mascat, oră, IP) | A09 / A09 |

Pentru verificarea bonus: ruta de comentarii folosește exact aceeași decizie de acces ca `GET /reports/:id`. În modul vulnerabil, Bob citește (și adaugă) comentarii la raportul `1043401` al Org Alpha, pentru că tenantul nu este verificat; în modul securizat primește `404 not_found`, ca la raportul însuși. Vei face testul complet în Sesiunea 4 (BOLA) și în Sesiunea 6 (XSS stocat în comentarii).
:::
