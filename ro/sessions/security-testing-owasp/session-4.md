# Sesiunea 4: Controlul Accesului Multi-Tenant, RBAC și Autorizare API (BOLA / BFLA)

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/security-testing-owasp/session-4.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="https://github.com/gdatcu/qualiadept-security-testing-owasp" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>Laborator FinPulse pe GitHub</a>
</div>

În Sesiunea 3 ai verificat **cine** este utilizatorul: login, sesiune, JWT. Acum verifici ce are voie să facă după ce a intrat. Este întrebarea pe care aplicația și-o pune la **fiecare** cerere, de zeci de ori pe minut: „Alice are voie să citească raportul 1043402?”, „Vera are voie să exporte toți utilizatorii?”, „Are voie oricine să-și schimbe singur rolul în `admin`?”. Într-o aplicație SaaS **multi-tenant**, precum FinPulse, două firme concurente (Org Alpha și Org Beta) folosesc aceeași bază de date și același API. O singură condiție `tenantId` uitată într-o interogare transformă un endpoint banal într-o scurgere de date între clienți. Categoria se numește **A01 Broken Access Control** și este pe locul 1 în OWASP Top 10, atât în ediția 2021, cât și în 2025.

**La finalul acestei sesiuni vei putea:**

- să separi clar **autentificarea** de **autorizare** și să descrii o decizie de acces prin cele patru elemente ale ei: subiect, acțiune, obiect, context;
- să construiești și să citești o **matrice rol–permisiune** (RBAC) și o **matrice de autorizare** identitate × operație cu rezultatul așteptat în fiecare celulă;
- să testezi **BOLA / IDOR** (OWASP API1:2023) pe ID-uri secvențiale (rapoartele `1043401`–`1043406`) și pe UUID-uri (facturi), inclusiv pe sub-resurse precum comentariile;
- să testezi **BFLA** (API5:2023) pe rutele `/api/v1/admin/*`, ocolind interfața și apelând direct API-ul cu token-ul unui rol mic;
- să testezi **mass assignment** (API3:2023, autorizare la nivel de proprietate) pe `PATCH /api/v1/profile` și să demonstrezi impactul real (escaladare de rol, mutarea în alt tenant);
- să aplici și să verifici o **politică 404 vs 403** care nu confirmă existența obiectelor altor clienți;
- să proiectezi testele cu **clase de echivalență** și **pairwise** (conturi × obiecte × metode) fără să ratezi combinațiile obligatorii;
- să automatizezi matricea cu **Postman/Newman**, **Playwright** și un script **bash** care poate opri un build în CI;
- să scrii rapoarte QualiAdept cu **CVSS 4.0** pentru fiecare finding și să folosești un co-pilot AI fără să-i dai date reale sau decizii.

::: danger ⚖️ Doar pe medii autorizate
Toate cererile din această sesiune merg **exclusiv** către laboratorul FinPulse local (`http://localhost:3000` vulnerabil, `http://localhost:3001` securizat). Testele de autorizare sunt, tehnic, foarte simple: schimbi un număr într-un URL. Tocmai de aceea sunt ușor de făcut „din curiozitate” pe un site real, și tocmai de aceea sunt periculoase. Un singur `GET` cu ID-ul altui client, pe un sistem care nu îți aparține, **este** acces neautorizat la date personale sau financiare, cu consecințe legale, indiferent de intenție. Pe un mediu de test real lucrezi **doar** cu conturile de test primite în scris, iar ID-urile „străine” sunt ale conturilor tale de test din celălalt tenant. În laborator, toate firmele, persoanele, sumele și CNP-urile sunt fictive.
:::

> 💡 Știai că? În OWASP Top 10:2021, **A01 Broken Access Control** a urcat de pe locul 5 pe locul 1. În ediția **2025** rămâne pe **locul 1**, iar **SSRF** (fostul A10:2021) a fost inclus în A01, pentru că și SSRF înseamnă, în fond, un server convins să acceseze ceva ce utilizatorul nu are voie să acceseze (SSRF îl testezi în Sesiunea 7). În **OWASP API Security Top 10 2023**, aceeași familie ocupă trei poziții: **API1 BOLA**, **API3 BOPLA** (*Broken Object Property Level Authorization*, care include mass assignment) și **API5 BFLA**. Comenzile marcate cu promptul `qa@finpulse-lab:~$` fac parte din scripturile `examples/s4/` ale cursului, rulate în pipeline-ul GitHub Actions în ambele moduri; fiecare ieșire afișată este **transcrierea reală** a acelei rulări (workflow-ul `transcripts.yml`, rularea https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303).

## Capitolul 1: Autorizarea – modelul mental al testerului 🧭

::: info 🧠 Perspectivă
În cursul de Testare Manuală ai testat „rolurile” ca pe niște ecrane: utilizatorul de tip viewer nu vede butonul „Șterge”, deci testul trece. În cursurile de automatizare (Python, Java/Kotlin) ai scris teste API care se loghează ca admin și verifică răspunsul. În Sesiunea 1 ai desenat granițele de încredere ale FinPulse, iar granița dintre tenanți a fost marcată cu roșu. Acum treci peste ecran și testezi exact acea graniță: **serverul** decide, la fiecare cerere, dacă identitatea verificată are voie la acțiunea cerută pe obiectul cerut.
:::

### 1.1 Patru întrebări într-o singură decizie

O cerere precum `GET /api/v1/reports/1043402` cu token-ul Alicei pare o singură operație. Pentru server, este o decizie construită din patru informații, fiecare cu sursa ei de încredere:

![Fig. 1 — Decizia de autorizare: cine · ce acțiune · pe ce obiect · în ce context](/images/sessions/security-testing-owasp/sec_s4/fig01_authz_decision.png)
<span class="image-caption">**Fig. 1** — Decizia de autorizare: cine · ce acțiune · pe ce obiect · în ce context:</span>

- **Subiectul** este identitatea verificată: `sub=1001` din token-ul semnat, iar rolul (`analyst`) și tenantul (`t-alpha`) citite din baza de date. Din Sesiunea 3 știi deja ce se întâmplă când serverul crede rolul scris în token (FP-SEC-301).
- **Acțiunea** este dată de metodă și rută: `GET` citește, `PATCH` modifică, `DELETE` șterge, `POST /admin/export` exportă. Aceeași rută poate avea reguli diferite pe metode diferite.
- **Obiectul** are atribute proprii: tenantul căruia îi aparține (`t-beta`), proprietarul (`ownerId: 2001`), clasificarea (`confidential`), starea.
- **Contextul** completează decizia: canalul (API sau UI), ora, abonamentul tenantului, starea fluxului de lucru.
- **Concluzia:** ID-ul obiectului vine de la client și este, prin definiție, controlat de atacator. Tenantul și rolul vin **doar** din identitatea verificată pe server. Orice test de autorizare verifică, de fapt, dacă serverul respectă această separare.

### 1.2 Harta A01 pe standardele pe care le folosim

![Fig. 2 — A01 pe hartă: OWASP Top 10, API Top 10, ASVS 5.0, WSTG, CWE](/images/sessions/security-testing-owasp/sec_s4/fig02_a01_map.png)
<span class="image-caption">**Fig. 2** — A01 pe hartă: OWASP Top 10, API Top 10, ASVS 5.0, WSTG, CWE:</span>

- **OWASP Top 10:** A01:2021 *Broken Access Control* = A01:2025 *Broken Access Control* (același loc, aceeași denumire, cu SSRF inclus în 2025).
- **OWASP API Security Top 10 2023:** API1 BOLA, API3 BOPLA (mass assignment și expunerea excesivă de câmpuri), API5 BFLA.
- **ASVS 5.0:** capitolul **V8 Authorization**: documentarea regulilor (8.1), proiectarea generală pe nivel de funcție, obiect și câmp (8.2), aplicarea deciziei pe un strat de încredere al serverului (8.3).
- **WSTG:** familia `WSTG-ATHZ`: 01 traversarea căilor (Sesiunea 6, la upload), **02** ocolirea schemei de autorizare, **03** escaladarea privilegiilor, **04** IDOR.
- **CWE:** CWE-639 (*Authorization Bypass Through User-Controlled Key*, BOLA), CWE-862 (*Missing Authorization*), CWE-863 (*Incorrect Authorization*), CWE-285 (*Improper Authorization*), CWE-915 (*Improperly Controlled Modification of Dynamically-Determined Object Attributes*, mass assignment), CWE-284 (rădăcina familiei), CWE-200 (expunerea de informații).
- **Concluzia:** în rapoarte treci adresa completă. Echipa de dezvoltare caută după CWE, auditorii după ASVS, managementul după OWASP Top 10, iar testerii după WSTG.

### 1.3 Trei familii de defecte: obiect, funcție, proprietate

OWASP API Security Top 10 2023 împarte controlul de acces pe trei niveluri. Le vei testa pe toate trei în FinPulse:

| Nivel | Întrebarea serverului | Defectul | Exemplu FinPulse |
|---|---|---|---|
| **Obiect** (API1 BOLA) | „Obiectul acesta este al tău?” | lipsește verificarea tenantului / proprietarului | Alice citește raportul `1043402` al Org Beta |
| **Funcție** (API5 BFLA) | „Rolul tău are voie la funcția aceasta?” | lipsește verificarea rolului pe rută | Vera (viewer) apelează `GET /api/v1/admin/users` |
| **Proprietate** (API3 BOPLA) | „Ai voie să citești / să scrii câmpul acesta?” | serverul acceptă orice câmp din body (mass assignment) sau returnează câmpuri în plus | Alice trimite `"role":"admin"` în `PATCH /profile` |

Pe lângă cele trei, există două variante pe care le vei întâlni în rapoarte: **escaladarea orizontală** (acces la obiectele unui utilizator de același nivel, de obicei BOLA) și **escaladarea verticală** (acces la funcțiile unui rol superior, de obicei BFLA sau mass assignment pe rol).

### 1.4 Unde se rupe izolarea: modelele multi-tenant

![Fig. 3 — Trei modele multi-tenant și unde stă riscul de izolare](/images/sessions/security-testing-owasp/sec_s4/fig03_tenant_models.png)
<span class="image-caption">**Fig. 3** — Trei modele multi-tenant și unde stă riscul de izolare:</span>

- **Silo** (o bază de date pe tenant): izolarea este puternică, iar riscul se mută în configurație: rutarea greșită a conexiunii, un backup restaurat în baza altui client, un job care iterează peste toate bazele.
- **Bridge** (aceeași bază, scheme separate): riscul este schema greșită (`search_path` setat o dată și „uitat” pe o conexiune refolosită din pool), migrările și rapoartele care unesc scheme.
- **Pool** (aceeași tabelă, coloana `tenantId`): modelul cel mai ieftin și cel mai răspândit în SaaS, folosit și de FinPulse. Izolarea depinde de **fiecare** interogare: o singură clauză `WHERE tenantId = ?` uitată, într-un singur endpoint, este suficientă.
- **Concluzia pentru QA:** testul de bază este același în toate trei modelele: **două conturi din doi tenanți diferiți**, fiecare încercând obiectele celuilalt. Diferă doar locurile în care cauți defectul.

![Foto 1 — Cutii poștale ale unui bloc de apartamente](/images/sessions/security-testing-owasp/photos/sec_s4_mailboxes.jpg)
<span class="image-caption">**Foto 1** — Cutiile poștale ale unui bloc de apartamente din Kent, Washington. Este cea mai bună imagine a modelului „pool”: toți locatarii folosesc același panou, poștașul are acces la toate cutiile, iar fiecare locatar are cheie doar la a lui. Dacă o singură broască deschide două cutii, izolarea s-a rupt, deși panoul arată perfect. Sursa: Steven Pavlov, Wikimedia Commons, licență CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Kent,_WA_%E2%80%94_Apartment_Mailboxes_(2019-01-15)_01.jpg).</span>

::: tip 💡 Analogia QualiAdept: Recepția hotelului
Cardul de acces al hotelului (sesiunea din Sesiunea 3) dovedește că ești oaspete. Nu spune nimic despre **ce** uși îți deschide. Un sistem corect programează cardul pentru camera ta (obiect), pentru sala de fitness inclusă în pachet (funcție) și pentru nimic altceva. BOLA înseamnă că același card deschide și camera 1043402 doar pentru că ai încercat clanța. BFLA înseamnă că deschide ușa de serviciu „Doar personal” pentru că ușa nu are cititor, doar un afiș. Iar mass assignment înseamnă că la recepție completezi singur formularul și scrii la „tip cameră” *Suite prezidențial*, iar recepționerul îl introduce în sistem fără să se uite.
:::

### 1.5 Matricea rol–permisiune FinPulse

Înainte să testezi, ai nevoie de **rezultatul așteptat**. Pentru autorizare, rezultatul așteptat este o politică scrisă, iar cea mai compactă formă a ei este matricea rol–permisiune. Pentru FinPulse, politica documentată a modului securizat arată așa:

![Fig. 4 — Matricea rol–permisiune FinPulse (politica documentată)](/images/sessions/security-testing-owasp/sec_s4/fig04_rbac_matrix.png)
<span class="image-caption">**Fig. 4** — Matricea rol–permisiune FinPulse (politica documentată):</span>

- **viewer** (Vera) citește lista și rapoartele interne, comanda proprie, își editează `displayName` și `phone`; nu citește rapoarte `confidential`, nu comentează, nu are nicio funcție de administrare.
- **analyst** (Alice, Bob) are în plus rapoartele confidențiale și comentariile; tot nu are funcții de administrare.
- **admin** (Andrei, contul `admin_user`) are și lista utilizatorilor, ștergerea și exportul, **dar numai în propriul tenant**.
- **Nimeni**, nici admin-ul, nu își poate modifica singur rolul, tenantul, limita de credit sau marcajul „verificat” prin `PATCH /profile`.
- **Concluzia:** o matrice fără coloana „tenant” este incompletă. În multi-tenant, fiecare permisiune are implicit sufixul „…în tenantul tău”.

> 💡 Știai că? Ideea matricei de acces vine din 1971, din articolul *Protection* al lui **Butler Lampson**: rânduri pentru subiecți, coloane pentru obiecte, în celule drepturile. Modelul RBAC (*Role-Based Access Control*), care grupează permisiunile pe roluri, a fost formalizat la NIST de David Ferraiolo și Richard Kuhn în 1992 și a devenit standardul ANSI INCITS 359 în 2004. Matricea din Fig. 4 este, deci, o unealtă veche de peste cincizeci de ani, aplicată unui API modern.

![Foto 2 — Butler Lampson, laureat al Premiului Turing (1992)](/images/sessions/security-testing-owasp/photos/sec_s4_lampson.jpg)
<span class="image-caption">**Foto 2** — Butler Lampson, laureat al Premiului Turing în 1992, fotografiat în 2012. În 1971 a descris matricea de acces (subiecți × obiecte × drepturi), baza tuturor modelelor de autorizare de astăzi, de la permisiunile fișierelor până la RBAC și politicile din cloud. Sursa: orcmid (Flickr), Wikimedia Commons, licență CC BY 2.0 (https://commons.wikimedia.org/wiki/File:2012-06-15_1992_Turing_Laureate_Butler_Lampson.jpg).</span>

### 1.6 Laborator: linia de bază, înainte de orice atac

Orice test de autorizare începe cu o **linie de bază**: cine este fiecare cont, din ce tenant, cu ce rol, și ce vede **legitim**. Fără ea nu poți spune dacă un răspuns `200` este un bug sau comportamentul corect.

::: info 🧪 Laborator FinPulse: linia de bază, vulnerabil vs. securizat
Scriptul `s4_01_baseline.sh` se loghează cu toate cele patru conturi, afișează pentru fiecare `id`, rolul și tenantul din `GET /api/v1/profile`, apoi lista de rapoarte văzută de Alice, Bob și Vera. Valorile token-urilor (păstrate în variabile) diferă la fiecare rulare; codurile, corpurile și dimensiunile sunt deterministe.

```console
qa@finpulse-lab:~$ ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  BOB=$(login bob@beta.finpulse.test 'Beta#2026')

qa@finpulse-lab:~$ VERA=$(login vera@alpha.finpulse.test 'Viewer#2026'); \
  ADMIN=$(login admin@alpha.finpulse.test 'Admin#2026')

qa@finpulse-lab:~$ for u in ALICE BOB VERA ADMIN; do printf '%-6s ' "$u"; curl -s \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer ${!u}" | sed -E \
  's/.*"id":([0-9]+).*"role":"([a-z]+)","tenantId":"([a-z-]+)".*/\1 \2 \3/'; echo; \
  done
ALICE  1001 analyst t-alpha
BOB    2001 analyst t-beta
VERA   1003 viewer t-alpha
ADMIN  1002 admin t-alpha

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/reports" -H \
  "Authorization: Bearer $ALICE" | grep -oE \
  '"id":[0-9]+,"tenantId":"[a-z-]+"|"total":[0-9]+'
"id":1043401,"tenantId":"t-alpha"
"id":1043403,"tenantId":"t-alpha"
"id":1043405,"tenantId":"t-alpha"
"total":3

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/reports" -H \
  "Authorization: Bearer $BOB" | grep -oE \
  '"id":[0-9]+,"tenantId":"[a-z-]+"|"total":[0-9]+'
"id":1043402,"tenantId":"t-beta"
"id":1043404,"tenantId":"t-beta"
"id":1043406,"tenantId":"t-beta"
"total":3

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/reports" -H \
  "Authorization: Bearer $VERA" | grep -oE '"id":[0-9]+|"classification":"[a-z]+"' \
  | paste -d' ' - -
"id":1043401 "classification":"internal"
"id":1043403 "classification":"internal"
"id":1043405 "classification":"confidential"
```

Aceleași cereri pe modul securizat:

```console
qa@finpulse-lab:~$ ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  BOB=$(login bob@beta.finpulse.test 'Beta#2026')

qa@finpulse-lab:~$ VERA=$(login vera@alpha.finpulse.test 'Viewer#2026'); \
  ADMIN=$(login admin@alpha.finpulse.test 'Admin#2026')

qa@finpulse-lab:~$ for u in ALICE BOB VERA ADMIN; do printf '%-6s ' "$u"; curl -s \
  "http://localhost:3001/api/v1/profile" -H "Authorization: Bearer ${!u}" | sed -E \
  's/.*"id":([0-9]+).*"role":"([a-z]+)","tenantId":"([a-z-]+)".*/\1 \2 \3/'; echo; \
  done
ALICE  1001 analyst t-alpha
BOB    2001 analyst t-beta
VERA   1003 viewer t-alpha
ADMIN  1002 admin t-alpha

qa@finpulse-lab:~$ curl -s "http://localhost:3001/api/v1/reports" -H \
  "Authorization: Bearer $ALICE" | grep -oE \
  '"id":[0-9]+,"tenantId":"[a-z-]+"|"total":[0-9]+'
"id":1043401,"tenantId":"t-alpha"
"id":1043403,"tenantId":"t-alpha"
"id":1043405,"tenantId":"t-alpha"
"total":3

qa@finpulse-lab:~$ curl -s "http://localhost:3001/api/v1/reports" -H \
  "Authorization: Bearer $BOB" | grep -oE \
  '"id":[0-9]+,"tenantId":"[a-z-]+"|"total":[0-9]+'
"id":1043402,"tenantId":"t-beta"
"id":1043404,"tenantId":"t-beta"
"id":1043406,"tenantId":"t-beta"
"total":3

qa@finpulse-lab:~$ curl -s "http://localhost:3001/api/v1/reports" -H \
  "Authorization: Bearer $VERA" | grep -oE '"id":[0-9]+|"classification":"[a-z]+"' \
  | paste -d' ' - -
"id":1043401 "classification":"internal"
"id":1043403 "classification":"internal"
```

- **Identitățile:** ALICE `1001 analyst t-alpha`, BOB `2001 analyst t-beta`, VERA `1003 viewer t-alpha`, ADMIN `1002 admin t-alpha`, identic în ambele moduri. Acesta este tabelul pe care îl lipești în capul oricărui raport de autorizare.
- **Listele:** Alice vede `1043401`, `1043403`, `1043405` (`total: 3`), Bob vede `1043402`, `1043404`, `1043406`. Lista este filtrată corect pe tenant **în ambele moduri**. Este o capcană clasică: echipa testează lista, o vede corectă și presupune că și detaliul (`/reports/:id`) este protejat. Capitolul 2 arată că nu este.
- **Vera și clasificarea:** în modul vulnerabil, lista Verei conține și `1043405` cu `"classification":"confidential"`. Politica din Fig. 4 spune că un viewer nu citește rapoarte confidențiale, iar detaliul (`GET /reports/1043405`) o blochează cu `403` în modul securizat (îl vezi în Capitolul 3); lista îi arăta totuși titlul („Board pack Org Alpha – confidențial”), perioada și suma, pentru că lista și detaliul aplicau reguli diferite. Acesta este **FP-SEC-408**: l-am **găsit** la scrierea acestei sesiuni, l-am **raportat** echipei laboratorului, a fost **reparat** în modul securizat (lab v3), iar **retestul a trecut**: în transcrierea securizată de mai sus, lista Verei conține doar `1043401` și `1043403`. Povestea completă, cu testul de retest, este în 8.1.
:::

::: warning 🕵️ Ochiul de Tester: Un tabel cu identitățile, la începutul fiecărui test
Înainte de orice test de autorizare, completează un tabel cu cinci coloane: alias (`tenantA_user`), ID numeric (`1001`), tenant (`t-alpha`), rol (`analyst`) și un obiect „semnătură” al fiecărui cont (raportul `1043401` pentru Alice, `1043402` pentru Bob, factura `b7e1d9a4-…` pentru Bob). Cu acest tabel, oricine din echipă poate reproduce orice celulă a matricei de autorizare. În Postman, tabelul devine variabile de colecție (`token_alice`, `token_bob`); în Playwright, devine obiectul `USERS` din `security-tests/lib/fixtures.ts`. Fără el, rapoartele se reduc la „am schimbat ID-ul și a mers”, iar developerul nu poate reproduce nimic.
:::

## Capitolul 2: BOLA pe ID-uri secvențiale – rapoartele 1043401–1043406 🔢

::: info 🧠 Perspectivă
În Sesiunea 1 ai găsit, în Matricea Suprafeței de Atac, ruta `GET /api/v1/reports/:id` cu ID-uri numerice consecutive și ai notat-o ca „ținta nr. 1 pentru IDOR”. În Sesiunea 2 ai văzut că un ID malformat (`abc`) produce un stack trace. Acum testezi exact ce promitea harta: dacă un analist din Org Alpha poate citi rapoartele Org Beta schimbând un singur număr. Este cel mai frecvent tip de vulnerabilitate raportat în programele de bug bounty pentru API-uri și, de obicei, primul pe care îl găsește un tester atent.
:::

### 2.1 Anatomia unui BOLA

BOLA (*Broken Object Level Authorization*), numit clasic **IDOR** (*Insecure Direct Object Reference*), apare când serverul primește un identificator de obiect de la client și îl folosește **fără** să verifice că obiectul aparține identității care a făcut cererea.

![Fig. 5 — BOLA în secvență: aceeași cerere, două interogări](/images/sessions/security-testing-owasp/sec_s4/fig05_bola_sequence.png)
<span class="image-caption">**Fig. 5** — BOLA în secvență: aceeași cerere, două interogări:</span>

- **Modul vulnerabil** caută raportul doar după ID (`state.reports.find((r) => r.id === Number(rawId))` în `lab/src/routes/reports.js`). Dacă raportul există, îl returnează, indiferent al cui este.
- **Modul securizat** caută după ID **și** compară `report.tenantId` cu `req.user.tenantId`, tenantul încărcat din baza de date pentru identitatea verificată. Dacă nu se potrivesc, răspunde `404`, exact ca pentru un raport inexistent.
- **Observă** că autentificarea funcționează impecabil în ambele moduri (`requireAuth` respinge cererile fără token). BOLA nu este o problemă de autentificare: este o verificare care lipsește **după** autentificare.

Codul care face diferența, copiat din laborator (simplificat):

```javascript
// lab/src/routes/reports.js – decizia de acces pentru GET /api/v1/reports/:id
function getReport(rawId, user) {
  if (!SECURE) {
    const report = state.reports.find((r) => r.id === Number(rawId)); // no tenant check → BOLA
    return report ? { report } : { status: 404 };
  }
  if (!/^\d{1,10}$/.test(String(rawId))) return { status: 400 };
  const report = state.reports.find((r) => r.id === Number(rawId));
  if (!report || report.tenantId !== user.tenantId) return { status: 404 }; // do not confirm existence
  if (report.classification === 'confidential' && !hasRole(user, 'analyst')) return { status: 403 };
  return { report };
}
```

### 2.2 Laborator: Alice, Bob și rapoartele celuilalt

::: info 🧪 Laborator FinPulse: BOLA pe rapoarte, vulnerabil vs. securizat
Scriptul `s4_02_bola_reports.sh` cere, cu token-ul Alicei, raportul propriu `1043401` și raportul Org Beta `1043402`, apoi, cu token-ul lui Bob, raportul Alicei; încearcă și sub-resursa `/comments` a raportului Org Beta și un ID inexistent, `9999999`, ca referință.

```console
qa@finpulse-lab:~$ ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  BOB=$(login bob@beta.finpulse.test 'Beta#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/reports/1043401" -H "Authorization: Bearer $ALICE"
{"id":1043401,"tenantId":"t-alpha","ownerId":1001,"title":"Cash-flow Q3 2026 – Org Alpha
","classification":"internal","period":"2026-Q3","totalAmount":184250.75,"currency":"EUR
","createdAt":"2026-10-05T09:12:00Z","tenantName":"Org Alpha SRL"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/reports/1043402" -H "Authorization: Bearer $ALICE"
{"id":1043402,"tenantId":"t-beta","ownerId":2001,"title":"Cash-flow Q3 2026 – Org Beta",
"classification":"confidential","period":"2026-Q3","totalAmount":96410.2,"currency":"EUR
","createdAt":"2026-10-06T08:40:00Z","tenantName":"Org Beta SA"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/reports/1043401" -H "Authorization: Bearer $BOB"
{"id":1043401,"tenantId":"t-alpha","ownerId":1001,"title":"Cash-flow Q3 2026 – Org Alpha
","classification":"internal","period":"2026-Q3","totalAmount":184250.75,"currency":"EUR
","createdAt":"2026-10-05T09:12:00Z","tenantName":"Org Alpha SRL"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/reports/1043402/comments" -H \
  "Authorization: Bearer $ALICE"
{"items":[{"id":3,"reportId":1043402,"authorId":2001,"body":"Draft – nu distribui în afa
ra Org Beta.","createdAt":"2026-10-06T09:00:00Z","authorName":"Bob Marinescu"}],"total":
1}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/reports/9999999" -H "Authorization: Bearer $ALICE"
{"error":"not_found","message":"Resource not found"}
HTTP 404
```

Aceleași cereri pe modul securizat:

```console
qa@finpulse-lab:~$ ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  BOB=$(login bob@beta.finpulse.test 'Beta#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/reports/1043401" -H "Authorization: Bearer $ALICE"
{"id":1043401,"tenantId":"t-alpha","ownerId":1001,"title":"Cash-flow Q3 2026 – Org Alpha
","classification":"internal","period":"2026-Q3","totalAmount":184250.75,"currency":"EUR
","createdAt":"2026-10-05T09:12:00Z","tenantName":"Org Alpha SRL"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/reports/1043402" -H "Authorization: Bearer $ALICE"
{"error":"not_found","message":"Resource not found"}
HTTP 404

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/reports/1043401" -H "Authorization: Bearer $BOB"
{"error":"not_found","message":"Resource not found"}
HTTP 404

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/reports/1043402/comments" -H \
  "Authorization: Bearer $ALICE"
{"error":"not_found","message":"Resource not found"}
HTTP 404

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/reports/9999999" -H "Authorization: Bearer $ALICE"
{"error":"not_found","message":"Resource not found"}
HTTP 404
```

- **Raportul propriu** (`1043401` pentru Alice) răspunde `200` în ambele moduri. Este testul de control: dacă ar pica, n-ai avea un bug de autorizare, ci o configurație greșită a testului.
- **Raportul străin:** în modul vulnerabil, Alice primește `200` cu raportul `1043402` „Cash-flow Q3 2026 – Org Beta”, `confidential`, `96410.2 EUR`, iar Bob primește la fel de ușor raportul Alicei. BOLA funcționează **în ambele direcții**, deci nu este o regulă greșită pentru un singur tenant, ci verificarea lipsește cu totul. În modul securizat, ambele cereri dau `404 {"error":"not_found","message":"Resource not found"}`.
- **Sub-resursa:** `GET /reports/1043402/comments` îi arată Alicei comentariul intern al lui Bob („Draft – nu distribui în afara Org Beta.”). Sub-resursele (comentarii, atașamente, istoric, export PDF) moștenesc foarte des bug-ul părintelui sau, mai rău, au propriul handler fără verificare. În FinPulse, ambele rute folosesc aceeași funcție `getReport`, deci se repară împreună.
- **ID-ul inexistent** dă `404` cu același corp în ambele moduri. În modul securizat, răspunsul pentru raportul Org Beta este **identic** cu cel pentru `9999999`: un atacator nu află nici măcar că raportul există. Revenim la această politică în Capitolul 3.
:::

::: warning 🕵️ Ochiul de Tester: ID-ul nu stă doar în URL
BOLA nu înseamnă doar `/reports/{id}`. Caută identificatorii de obiect în **toate** locurile în care clientul îi poate trimite și testează-i pe fiecare cu un ID din celălalt tenant: în cale (`/reports/1043402`), în query string (`?reportId=1043402`, `?accountId=`), în body (`{"invoiceId":"…"}`), în header-e (`X-Tenant-Id`, `X-Account`), în cookie-uri, în parametrii GraphQL (`report(id: 1043402)`), în numele fișierelor (`/exports/1043402.pdf`) și în ID-urile „ascunse” ale formularelor. Un header precum `X-Tenant-Id` trimis de frontend este cel mai periculos: dacă serverul îl crede, tenantul nu mai vine din identitate, ci din cerere.
:::

### 2.3 Baleierea: ce află un cont doar din codurile de stare

Un atacator nu știe dinainte ce ID-uri există. Le parcurge. Cu ID-uri secvențiale, un interval de câteva sute de numere în jurul propriului raport este suficient, iar răspunsul fiecărei cereri spune ceva, chiar și când nu conține date.

::: info 🧪 Laborator FinPulse: baleierea intervalului 1043400–1043407
Scriptul `s4_03_id_sweep.sh` cere, pe rând, rapoartele `1043400`…`1043407` cu token-ul Alicei și apoi cu cel al Verei, afișând codul de stare și, când există, tenantul și clasificarea.

```console
qa@finpulse-lab:~$ ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  VERA=$(login vera@alpha.finpulse.test 'Viewer#2026')

qa@finpulse-lab:~$ WHO=$ALICE; for id in $(seq 1043400 1043407); do code=$(curl -s \
  -o "$R" -w '%{http_code}' "http://localhost:3000/api/v1/reports/$id" -H \
  "Authorization: Bearer $WHO"); printf '%s  HTTP %s  %s\n' "$id" "$code" \
  "$(grep -oE '"tenantId":"[a-z-]+"|"classification":"[a-z]+"' "$R" | paste -sd' ' -)"; \
  done
1043400  HTTP 404
1043401  HTTP 200  "tenantId":"t-alpha" "classification":"internal"
1043402  HTTP 200  "tenantId":"t-beta" "classification":"confidential"
1043403  HTTP 200  "tenantId":"t-alpha" "classification":"internal"
1043404  HTTP 200  "tenantId":"t-beta" "classification":"confidential"
1043405  HTTP 200  "tenantId":"t-alpha" "classification":"confidential"
1043406  HTTP 200  "tenantId":"t-beta" "classification":"internal"
1043407  HTTP 404

qa@finpulse-lab:~$ WHO=$VERA; for id in $(seq 1043400 1043407); do code=$(curl -s \
  -o "$R" -w '%{http_code}' "http://localhost:3000/api/v1/reports/$id" -H \
  "Authorization: Bearer $WHO"); printf '%s  HTTP %s  %s\n' "$id" "$code" \
  "$(grep -oE '"tenantId":"[a-z-]+"|"classification":"[a-z]+"' "$R" | paste -sd' ' -)"; \
  done
1043400  HTTP 404
1043401  HTTP 200  "tenantId":"t-alpha" "classification":"internal"
1043402  HTTP 200  "tenantId":"t-beta" "classification":"confidential"
1043403  HTTP 200  "tenantId":"t-alpha" "classification":"internal"
1043404  HTTP 200  "tenantId":"t-beta" "classification":"confidential"
1043405  HTTP 200  "tenantId":"t-alpha" "classification":"confidential"
1043406  HTTP 200  "tenantId":"t-beta" "classification":"internal"
1043407  HTTP 404
```

Aceleași cereri pe modul securizat:

```console
qa@finpulse-lab:~$ ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  VERA=$(login vera@alpha.finpulse.test 'Viewer#2026')

qa@finpulse-lab:~$ WHO=$ALICE; for id in $(seq 1043400 1043407); do code=$(curl -s \
  -o "$R" -w '%{http_code}' "http://localhost:3001/api/v1/reports/$id" -H \
  "Authorization: Bearer $WHO"); printf '%s  HTTP %s  %s\n' "$id" "$code" \
  "$(grep -oE '"tenantId":"[a-z-]+"|"classification":"[a-z]+"' "$R" | paste -sd' ' -)"; \
  done
1043400  HTTP 404
1043401  HTTP 200  "tenantId":"t-alpha" "classification":"internal"
1043402  HTTP 404
1043403  HTTP 200  "tenantId":"t-alpha" "classification":"internal"
1043404  HTTP 404
1043405  HTTP 200  "tenantId":"t-alpha" "classification":"confidential"
1043406  HTTP 404
1043407  HTTP 404

qa@finpulse-lab:~$ WHO=$VERA; for id in $(seq 1043400 1043407); do code=$(curl -s \
  -o "$R" -w '%{http_code}' "http://localhost:3001/api/v1/reports/$id" -H \
  "Authorization: Bearer $WHO"); printf '%s  HTTP %s  %s\n' "$id" "$code" \
  "$(grep -oE '"tenantId":"[a-z-]+"|"classification":"[a-z]+"' "$R" | paste -sd' ' -)"; \
  done
1043400  HTTP 404
1043401  HTTP 200  "tenantId":"t-alpha" "classification":"internal"
1043402  HTTP 404
1043403  HTTP 200  "tenantId":"t-alpha" "classification":"internal"
1043404  HTTP 404
1043405  HTTP 403
1043406  HTTP 404
1043407  HTTP 404
```

- **Vulnerabil:** opt cereri sunt suficiente ca Alice să descopere **toate** cele șase rapoarte ale platformei, inclusiv payroll-ul Org Beta (`1043404`, `confidential`). Vera, cu cel mai mic rol, vede la fel de mult: în modul vulnerabil nu contează nici tenantul, nici rolul, nici clasificarea.
- **Securizat:** Alice vede doar rapoartele Org Alpha; ID-urile Org Beta (`1043402`, `1043404`, `1043406`) nu se pot deosebi de cele inexistente (`1043400`, `1043407`). Vera primește în plus `403` pentru `1043405`: același tenant, rol insuficient pentru clasificarea `confidential`.
- **Ce ar trebui să apară în log-uri:** zeci de `404` consecutive de la același cont, pe ID-uri consecutive, este un tipar clasic de enumerare. Detectarea lui (alertă, limitare de rată pe cont) ține de A09 (Sesiunea 8), dar merită menționată în raport ca **control compensatoriu** lipsă.
:::

::: danger ⚖️ Doar pe medii autorizate
Baleierea de mai sus are opt cereri pe un laborator local. Pe un sistem real, o buclă `for` peste un interval de ID-uri este exact metoda prin care s-au produs incidentele din Capitolul Bonus (First American, McHire). Chiar și pe staging-ul propriei firme, baleiezi **doar** intervale mici, convenite cu echipa, și te oprești la prima dovadă: un singur obiect străin returnat este suficient pentru raport. Nu descărcăm „tot ce se poate”, ca să demonstrăm impactul.
:::

![Foto 3 — Intrarea în camera casetelor de valori a unei bănci](/images/sessions/security-testing-owasp/photos/sec_s4_deposit.jpg)
<span class="image-caption">**Foto 3** — Intrarea în camera casetelor de valori a unei bănci. Ușa seifului și grilajul sunt autentificarea: te lasă să intri în cameră. Fiecare casetă are însă propria cheie, iar banca o deschide doar împreună cu titularul. BOLA este o cameră a seifului în care, odată intrat, orice cheie deschide orice casetă. Sursa: ArnoldReinhold, Wikimedia Commons, licență CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Safe_deposit_boxes.agr.jpg).</span>

::: warning 🐞 Raport de vulnerabilitate QualiAdept
**FP-SEC-401 – BOLA: orice utilizator autentificat citește rapoartele financiare ale altui tenant prin `GET /api/v1/reports/:id` (ID-uri secvențiale)**

| Câmp | Valoare |
|---|---|
| Clasificare | OWASP A01:2021 Broken Access Control / A01:2025 Broken Access Control · API1:2023 Broken Object Level Authorization · CWE-639 Authorization Bypass Through User-Controlled Key · WSTG-ATHZ-04 · ASVS 5.0 V8 (8.2) |
| Severitate | **7.1 High** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N` |
| Prioritate propusă | P1 – scurgere de date financiare confidențiale între clienți, exploatabilă cu orice cont, inclusiv un cont de probă |
| Mediu | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000` |
| Conturi folosite | `tenantA_user` (alice@alpha.finpulse.test, Org Alpha, analyst), `tenantB_user` (bob@beta.finpulse.test, Org Beta, analyst), `viewer_user` (vera@alpha.finpulse.test, Org Alpha, viewer) |

**Pași de reproducere:**

1. Autentifică-te ca Alice (`POST /api/v1/auth/login`) și păstrează token-ul.
2. `GET /api/v1/reports` → lista conține doar `1043401`, `1043403`, `1043405` (Org Alpha): comportament corect, folosit ca linie de bază.
3. `GET /api/v1/reports/1043402` cu token-ul Alicei → `200` cu `"tenantId":"t-beta"`, `"tenantName":"Org Beta SA"`, `"classification":"confidential"`, `"totalAmount":96410.2`.
4. Repetă cu `1043404` → `200`, „Payroll Org Beta – noiembrie 2026”, `152300 EUR`.
5. Control invers: cu token-ul lui Bob, `GET /api/v1/reports/1043401` → `200`, raportul Org Alpha.
6. Sub-resursă: `GET /api/v1/reports/1043402/comments` cu token-ul Alicei → `200`, comentariul intern al Org Beta.

**Rezultat așteptat:** pentru orice raport al altui tenant, `404 {"error":"not_found","message":"Resource not found"}`, identic cu răspunsul pentru un ID inexistent; la fel pentru `/comments`.

**Rezultat obținut:** rapoartele și comentariile oricărui tenant sunt returnate oricărui utilizator autentificat; baleierea a 8 ID-uri consecutive dezvăluie toate rapoartele platformei (dovezi: transcrierile `s4_02_bola_reports` și `s4_03_id_sweep`, testele `BOLA: alice cannot read an Org Beta report (404)` și `BOLA: bob cannot read an Org Alpha report (404)` din `access-control.spec.ts`, eșuate în proiectul `vulnerable`).

**Impact:** orice client al platformei, inclusiv unul nou creat pe un plan de probă, poate citi cash-flow-ul, payroll-ul și comentariile interne ale tuturor celorlalți clienți. Pentru un SaaS financiar, este o încălcare a confidențialității cu efecte contractuale (obligațiile față de clienți) și legale (GDPR, art. 32–34, pentru datele personale din payroll).

**Recomandare de remediere:** filtrarea pe tenant **în interogare** (`WHERE id = ? AND tenantId = ?`, cu `tenantId` din identitatea verificată, niciodată din cerere), aplicată centralizat (o funcție sau un middleware de acces folosit de toate rutele care primesc un ID, inclusiv sub-resursele); răspuns `404` pentru obiectele altor tenanți; test de regresie cu două conturi din doi tenanți pentru fiecare rută cu ID.

**Retest:** în `FINPULSE_MODE=secure`, pașii 3–6 dau `404` cu corpul identic celui pentru `9999999`, iar pașii 1–2 rămân neschimbați → **remediat (verificat)**.
:::

> 💡 Știai că? Vectorul are `PR:L`: atacatorul are nevoie de un cont, dar unul obișnuit, de cel mai mic nivel. `VI:N` pentru că ruta doar citește; dacă bug-ul ar fi existat și pe `PATCH /reports/:id`, ai fi avut `VI:H` și un scor mai mare. `SC:N` (fără impact pe sisteme „subsecvente”) pentru că datele Org Beta stau în **același** sistem vulnerabil, FinPulse. Unii evaluatori aleg `SC:H` pe motiv că tenantul străin este o altă „organizație”. Discută varianta în echipă și păstrează-o consecvent în tot registrul.

::: info 🧪 Exercițiu de reflexie
FinPulse folosește ID-uri secvențiale de 7 cifre începând de la `1043401`. Presupune o platformă reală cu același design și aproximativ un milion de rapoarte, iar API-ul răspunde în 50 ms. Cât durează, cu o singură conexiune, să parcurgi tot intervalul? Ce control **de detectare** (nu de prevenire) ar fi semnalat atacul în primele minute, și ce date ar trebui să conțină log-ul pentru ca alerta să fie posibilă? (Indiciu: Bonus B.3 și Sesiunea 8.)
:::

## Capitolul 3: UUID-uri, comenzi și politica 404 vs 403 🧾

::: info 🧠 Perspectivă
După primul raport BOLA, reacția obișnuită a unei echipe este: „trecem pe UUID-uri, nu mai poate nimeni să ghicească ID-urile”. Este o măsură utilă, dar nu repară nimic. În acest capitol testezi facturile FinPulse, care folosesc deja UUID-uri, și comenzile, unde intră în joc și **proprietarul** obiectului, nu doar tenantul. Apoi fixezi regula care spune **ce cod de stare** primește fiecare refuz, ca răspunsurile să nu devină ele însele o sursă de informații.
:::

### 3.1 UUID-urile nu sunt control de acces

![Fig. 6 — ID secvențial vs UUID: ghicire vs scurgere](/images/sessions/security-testing-owasp/sec_s4/fig06_id_space.png)
<span class="image-caption">**Fig. 6** — ID secvențial vs UUID: ghicire vs scurgere:</span>

- **Un ID secvențial** se ghicește: `+1` și `-1` dau obiectele vecine, iar o buclă de câteva sute de cereri acoperă tot intervalul.
- **Un UUID v4** are 122 de biți aleatori și nu se ghicește. Asta schimbă doar **costul** atacului, nu existența lui: UUID-urile circulă peste tot, în link-uri partajate și e-mailuri de notificare, în log-uri și în header-ul `Referer`, în istoricul browserului, în exporturi, în rezultatele căutării, în tichetele de suport, în webhooks și în PDF-urile generate.
- **Concluzia:** un UUID este un identificator, nu o parolă. Controlul de acces rămâne același: serverul verifică tenantul la fiecare cerere. Pentru QA, testul se face exact ca la ID-urile secvențiale, dar ai nevoie de un UUID real din celălalt tenant, obținut **legitim** cu contul tău de test din acel tenant.

::: info 🧪 Laborator FinPulse: facturi (UUID) și comenzi, vulnerabil vs. securizat
Scriptul `s4_04_uuid_orders.sh` cere, cu token-ul Alicei, factura proprie `3f9a6c2e-…` și factura Org Beta `b7e1d9a4-…`, apoi comanda Org Beta `5002`; cu token-ul lui Bob cere comanda `5001` a Alicei.

```console
qa@finpulse-lab:~$ ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  BOB=$(login bob@beta.finpulse.test 'Beta#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/invoices/3f9a6c2e-1b7d-4e8a-9c21-5d0e7f4a1b01" -H \
  "Authorization: Bearer $ALICE"
{"id":"3f9a6c2e-1b7d-4e8a-9c21-5d0e7f4a1b01","tenantId":"t-alpha","number":"INV-ALPHA-20
26-0042","customer":"Contoso Retail SRL","amount":12450,"currency":"EUR","status":"paid"
,"issuedAt":"2026-11-02"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/invoices/b7e1d9a4-6c3f-4f2b-8e5a-0a9c3d7e2f11" -H \
  "Authorization: Bearer $ALICE"
{"id":"b7e1d9a4-6c3f-4f2b-8e5a-0a9c3d7e2f11","tenantId":"t-beta","number":"INV-BETA-2026
-0107","customer":"Fabrikam Industries SA","amount":8900,"currency":"EUR","status":"open
","issuedAt":"2026-11-25"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/orders/5002" -H "Authorization: Bearer $ALICE"
{"id":5002,"tenantId":"t-beta","userId":2001,"status":"submitted","items":[{"sku":"FP-PL
AN-PRO","quantity":1,"unitPrice":199}],"total":199,"createdAt":"2026-11-15T14:00:00Z"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/orders/5001" -H "Authorization: Bearer $BOB"
{"id":5001,"tenantId":"t-alpha","userId":1001,"status":"paid","items":[{"sku":"FP-PLAN-B
ASIC","quantity":1,"unitPrice":49}],"total":49,"createdAt":"2026-11-01T09:00:00Z"}
HTTP 200
```

Aceleași cereri pe modul securizat:

```console
qa@finpulse-lab:~$ ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  BOB=$(login bob@beta.finpulse.test 'Beta#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/invoices/3f9a6c2e-1b7d-4e8a-9c21-5d0e7f4a1b01" -H \
  "Authorization: Bearer $ALICE"
{"id":"3f9a6c2e-1b7d-4e8a-9c21-5d0e7f4a1b01","tenantId":"t-alpha","number":"INV-ALPHA-20
26-0042","customer":"Contoso Retail SRL","amount":12450,"currency":"EUR","status":"paid"
,"issuedAt":"2026-11-02"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/invoices/b7e1d9a4-6c3f-4f2b-8e5a-0a9c3d7e2f11" -H \
  "Authorization: Bearer $ALICE"
{"error":"not_found","message":"Resource not found"}
HTTP 404

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/orders/5002" -H "Authorization: Bearer $ALICE"
{"error":"not_found","message":"Resource not found"}
HTTP 404

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/orders/5001" -H "Authorization: Bearer $BOB"
{"error":"not_found","message":"Resource not found"}
HTTP 404
```

- **Facturile:** în modul vulnerabil, UUID-ul Org Beta (`INV-BETA-2026-0107`, clientul „Fabrikam Industries SA”, `8900 EUR`) este returnat Alicei cu `200`. UUID-ul nu a protejat nimic; a fost suficient să-l cunoască. În modul securizat → `404`.
- **Comenzile:** aceeași problemă pe `GET /orders/:id`, în ambele direcții. În modul securizat, ambele cereri dau `404`.
- **Un detaliu de format:** handler-ul facturilor transformă ID-ul în litere mici (`toLowerCase()`) înainte de căutare, deci `B7E1D9A4-…` găsește aceeași factură. Variantele de format (litere mari, spații, zerouri în față la ID-urile numerice, `1043402.0`, `+1043402`) sunt cazuri de test separate: uneori verificarea de acces și căutarea normalizează diferit, iar o variantă „scapă” de verificare. Testul pentru litere mari este în misiunea din 9.16.
:::

### 3.2 Proprietarul obiectului: același tenant nu înseamnă acces

Tenantul este primul filtru, dar nu singurul. Comanda `5001` aparține Org Alpha **și** utilizatorului `1001` (Alice). Politica FinPulse spune că o comandă o citesc proprietarul și admin-ul tenantului, nu orice coleg. Aici apare al doilea cod de refuz, `403`.

### 3.3 Politica de răspuns: 401, 400, 404, 403

![Fig. 7 — Politica de răspuns FinPulse: 401 · 400 · 404 · 403 · 200](/images/sessions/security-testing-owasp/sec_s4/fig07_response_policy.png)
<span class="image-caption">**Fig. 7** — Politica de răspuns FinPulse: 401 · 400 · 404 · 403 · 200:</span>

- **401 Unauthorized:** lipsește token-ul, este invalid sau revocat. Este singurul cod care spune „nu știu cine ești”.
- **400 Bad Request:** ID-ul nu are formatul așteptat (`abc`, `-1`, 20 de cifre). Răspunsul este generic (`Invalid report id`), fără stack trace (Sesiunea 2).
- **404 Not Found:** obiectul nu există **în tenantul tău**. Pentru apelant, „aparține altui client” și „nu există” sunt aceeași situație și au același răspuns, octet cu octet.
- **403 Forbidden:** obiectul este în tenantul tău, dar rolul tău nu permite acțiunea (viewer pe un raport `confidential`, viewer pe comanda altui coleg, analyst pe `/admin/*`).
- **Ordinea verificărilor contează:** tenantul se verifică **înaintea** rolului. Dacă serverul ar verifica întâi rolul, un viewer ar primi `403` pentru un raport Org Beta confidențial și `404` pentru un ID inexistent, iar diferența i-ar confirma existența raportului.

> 💡 Știai că? Specificația HTTP (RFC 9110, secțiunea 15.5.4, despre `403`) permite explicit acest comportament: un server care nu vrea să dezvăluie că o resursă există, dar este interzisă, poate răspunde `404` în loc de `403`. GitHub face exact așa pentru depozitele private: un utilizator fără acces primește `404`, nu `403`. Pentru QA, regula de aur nu este „404 sau 403”, ci **politica documentată și aplicată consecvent**. FinPulse o documentează în `LAB_SPEC` §2.

::: info 🧪 Laborator FinPulse: politica 404 vs 403, vulnerabil vs. securizat
Scriptul `s4_05_404_vs_403.sh` compară, pentru Bob, raportul existent al Org Alpha cu un ID inexistent (status **și** dimensiunea corpului), apoi testează Vera pe raportul confidențial `1043405` și pe comanda Alicei, admin-ul pe aceeași comandă și un ID malformat.

```console
qa@finpulse-lab:~$ BOB=$(login bob@beta.finpulse.test 'Beta#2026'); VERA=$(login \
  vera@alpha.finpulse.test 'Viewer#2026'); ADMIN=$(login admin@alpha.finpulse.test \
  'Admin#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code} · %{size_download} B\n" \
  "http://localhost:3000/api/v1/reports/1043401" -H "Authorization: Bearer $BOB"
{"id":1043401,"tenantId":"t-alpha","ownerId":1001,"title":"Cash-flow Q3 2026 – Org Alpha
","classification":"internal","period":"2026-Q3","totalAmount":184250.75,"currency":"EUR
","createdAt":"2026-10-05T09:12:00Z","tenantName":"Org Alpha SRL"}
HTTP 200 · 244 B

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code} · %{size_download} B\n" \
  "http://localhost:3000/api/v1/reports/9999999" -H "Authorization: Bearer $BOB"
{"error":"not_found","message":"Resource not found"}
HTTP 404 · 52 B

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/reports/1043405" -H "Authorization: Bearer $VERA"
{"id":1043405,"tenantId":"t-alpha","ownerId":1002,"title":"Board pack Org Alpha – confid
ențial","classification":"confidential","period":"2026-Q4","totalAmount":0,"currency":"E
UR","createdAt":"2026-12-02T10:00:00Z","tenantName":"Org Alpha SRL"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/orders/5001" -H "Authorization: Bearer $VERA"
{"id":5001,"tenantId":"t-alpha","userId":1001,"status":"paid","items":[{"sku":"FP-PLAN-B
ASIC","quantity":1,"unitPrice":49}],"total":49,"createdAt":"2026-11-01T09:00:00Z"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/orders/5001" -H "Authorization: Bearer $ADMIN" | \
  cut -c1-90
{"id":5001,"tenantId":"t-alpha","userId":1001,"status":"paid","items":[{"sku":"FP-PLAN-B
AS
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/reports/abc" -H "Authorization: Bearer $BOB" | cut \
  -c1-110
{"error":"internal_error","message":"invalid input syntax for type integer: \"abc\"","st
ack":"Error: invalid i
HTTP 500
```

Aceleași cereri pe modul securizat:

```console
qa@finpulse-lab:~$ BOB=$(login bob@beta.finpulse.test 'Beta#2026'); VERA=$(login \
  vera@alpha.finpulse.test 'Viewer#2026'); ADMIN=$(login admin@alpha.finpulse.test \
  'Admin#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code} · %{size_download} B\n" \
  "http://localhost:3001/api/v1/reports/1043401" -H "Authorization: Bearer $BOB"
{"error":"not_found","message":"Resource not found"}
HTTP 404 · 52 B

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code} · %{size_download} B\n" \
  "http://localhost:3001/api/v1/reports/9999999" -H "Authorization: Bearer $BOB"
{"error":"not_found","message":"Resource not found"}
HTTP 404 · 52 B

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/reports/1043405" -H "Authorization: Bearer $VERA"
{"error":"forbidden","message":"Insufficient permissions"}
HTTP 403

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/orders/5001" -H "Authorization: Bearer $VERA"
{"error":"forbidden","message":"Insufficient permissions"}
HTTP 403

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/orders/5001" -H "Authorization: Bearer $ADMIN" | \
  cut -c1-90
{"id":5001,"tenantId":"t-alpha","userId":1001,"status":"paid","items":[{"sku":"FP-PLAN-B
AS
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/reports/abc" -H "Authorization: Bearer $BOB" | cut \
  -c1-110
{"error":"bad_request","message":"Invalid report id"}
HTTP 400
```

- **Comparația cheie:** în modul securizat, „raportul Org Alpha” și „raportul inexistent” dau amândouă `HTTP 404 · 52 B`, cu același corp. În modul vulnerabil, primul dă `200 · 244 B`: diferența de dimensiune singură ar fi fost suficientă pentru enumerare, chiar dacă serverul n-ar fi returnat datele.
- **Vera și raportul confidențial:** vulnerabil → `200` cu „Board pack Org Alpha – confidențial”; securizat → `403 {"error":"forbidden","message":"Insufficient permissions"}`. Aici `403` este corect: Vera este în același tenant, deci politica laboratorului confirmă existența raportului, nu și conținutul. În modul vulnerabil îl vede chiar și în listă (FP-SEC-408); în modul securizat, după fix-ul din lab v3, lista nu i-l mai arată.
- **Comanda Alicei:** Vera → `403` în modul securizat (nu este proprietar și nu este admin); admin-ul → `200` în ambele moduri.
- **ID-ul malformat `abc`:** vulnerabil → `500` cu mesajul bazei de date și stack trace-ul (`"stack":"Error: invalid i…`, tăiat aici la 110 caractere); securizat → `400 {"error":"bad_request","message":"Invalid report id"}`. Este același defect din Sesiunea 2, văzut acum din perspectiva autorizării: un `500` pe un ID străin este și el un oracol.
:::

::: warning 🕵️ Ochiul de Tester: Compară trei lucruri, nu unul
Pentru fiecare pereche „obiect străin” / „obiect inexistent”, compară **statusul**, **corpul** (inclusiv lungimea și header-ele precum `Content-Length` și `ETag`) și **timpul de răspuns** (mediana a 10–20 de cereri, ca la enumerarea utilizatorilor din Sesiunea 3). Un server care răspunde `404` în ambele cazuri, dar întârzie cu 30 ms la obiectele care există (pentru că încarcă obiectul și abia apoi verifică tenantul), dezvăluie în continuare existența lor. În Postman, salvează ambele răspunsuri ca exemple și compară-le în vizualizarea „Compare”; în Playwright, compară `await res.body()` byte cu byte.
:::

## Capitolul 4: BFLA – funcțiile de administrator apelate direct 🛂

::: info 🧠 Perspectivă
În Sesiunea 1 ai găsit în bundle-ul JavaScript al FinPulse rutele `/api/v1/admin/users`, `/admin/export` și `DELETE /admin/users/:id`, chiar dacă meniul de administrare nu apărea pentru Vera. În Sesiunea 2, introspecția GraphQL arăta tipul `AdminExport`. Ai notat atunci: „ascuns în UI, de verificat pe API”. BFLA (*Broken Function Level Authorization*) este exact această verificare: o funcție rezervată unui rol mare este protejată doar de faptul că interfața nu o afișează.
:::

### 4.1 Unde „se ascunde” o funcție și unde se verifică de fapt

![Fig. 8 — BFLA: unde „se ascunde” o funcție de admin și unde se verifică de fapt](/images/sessions/security-testing-owasp/sec_s4/fig08_bfla_layers.png)
<span class="image-caption">**Fig. 8** — BFLA: unde „se ascunde” o funcție de admin și unde se verifică de fapt:</span>

- **Meniul din UI** și **router-ul SPA** sunt cosmetice: rulează în browserul utilizatorului, care le poate ocoli cu DevTools, Postman sau curl. Utile pentru experiența utilizatorului, fără nicio valoare de securitate.
- **Middleware-ul de rol** (`requireRole('admin')` sau echivalentul din gateway) este primul control real: pentru viewer și analyst răspunde `403` înainte ca handler-ul să ruleze.
- **Handler-ul** aplică al doilea control real: chiar și pentru un admin, filtrează datele pe tenantul admin-ului.
- **Jurnalul de audit** nu previne, dar face posibilă detectarea și investigația (cine a exportat ce, când, din ce IP), subiect al Sesiunii 8.
- **Concluzia:** testul unui BFLA se face întotdeauna **prin API**, cu token-ul rolului mic. „Am ascuns butonul” nu este un fix. Este exact provocarea 9.2 (`sec-s4-3`).

În FinPulse, diferența dintre moduri este o singură funcție din `lab/src/auth.js`:

```javascript
// Role check that is enforced ONLY in secure mode (vulnerable = BFLA: "hidden in the UI" only).
function requireRoleSecure(minRole) {
  return (req, res, next) => {
    if (!SECURE || hasRole(req.user, minRole)) return next();
    return forbidden(res);
  };
}
// lab/src/routes/api.js
router.get('/admin/users', requireAuth, requireRoleSecure('admin'), (req, res) => { /* … */ });
```

::: info 🧪 Laborator FinPulse: BFLA pe /admin/*, vulnerabil vs. securizat
Scriptul `s4_06_bfla.sh` cere lista utilizatorilor fără token și cu token-ul Verei, exportă CSV-ul cu token-ul Alicei, încearcă să șteargă un utilizator cu Alice (analyst), apoi, cu admin-ul Org Alpha, un utilizator din Org Beta și pe el însuși.

```console
qa@finpulse-lab:~$ VERA=$(login vera@alpha.finpulse.test 'Viewer#2026'); \
  ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026'); ADMIN=$(login \
  admin@alpha.finpulse.test 'Admin#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/admin/users"
{"error":"unauthorized","message":"Authentication required"}
HTTP 401

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/admin/users" -H "Authorization: Bearer $VERA"
{"items":[{"id":1001,"email":"alice@alpha.finpulse.test","role":"analyst","tenantId":"t-
alpha","displayName":"Alice Popescu"},{"id":1002,"email":"admin@alpha.finpulse.test","ro
le":"admin","tenantId":"t-alpha","displayName":"Andrei Ionescu (Admin)"},{"id":1003,"ema
il":"vera@alpha.finpulse.test","role":"viewer","tenantId":"t-alpha","displayName":"Vera 
Stan"},{"id":2001,"email":"bob@beta.finpulse.test","role":"analyst","tenantId":"t-beta",
"displayName":"Bob Marinescu"}],"total":4}
HTTP 200

qa@finpulse-lab:~$ curl -si -X POST "http://localhost:3000/api/v1/admin/export" -H \
  "Authorization: Bearer $ALICE" | grep -E \
  '^(HTTP|Content-Type|Content-Disposition)|^id,|@|^\{'
HTTP/1.1 200 OK
Content-Disposition: attachment; filename="users-export.csv"
Content-Type: text/csv; charset=utf-8
id,email,role,tenantId,displayName
1001,alice@alpha.finpulse.test,analyst,t-alpha,"Alice Popescu"
1002,admin@alpha.finpulse.test,admin,t-alpha,"Andrei Ionescu (Admin)"
1003,vera@alpha.finpulse.test,viewer,t-alpha,"Vera Stan"
2001,bob@beta.finpulse.test,analyst,t-beta,"Bob Marinescu"

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X DELETE \
  "http://localhost:3000/api/v1/admin/users/1003" -H \
  "Authorization: Bearer $ALICE"
{"deleted":1003}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X DELETE \
  "http://localhost:3000/api/v1/admin/users/2001" -H \
  "Authorization: Bearer $ADMIN"
{"deleted":2001}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X DELETE \
  "http://localhost:3000/api/v1/admin/users/1002" -H \
  "Authorization: Bearer $ADMIN"
{"deleted":1002}
HTTP 200
```

Aceleași cereri pe modul securizat:

```console
qa@finpulse-lab:~$ VERA=$(login vera@alpha.finpulse.test 'Viewer#2026'); \
  ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026'); ADMIN=$(login \
  admin@alpha.finpulse.test 'Admin#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/admin/users"
{"error":"unauthorized","message":"Authentication required"}
HTTP 401

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/admin/users" -H "Authorization: Bearer $VERA"
{"error":"forbidden","message":"Insufficient permissions"}
HTTP 403

qa@finpulse-lab:~$ curl -si -X POST "http://localhost:3001/api/v1/admin/export" -H \
  "Authorization: Bearer $ALICE" | grep -E \
  '^(HTTP|Content-Type|Content-Disposition)|^id,|@|^\{'
HTTP/1.1 403 Forbidden
Content-Type: application/json; charset=utf-8
{"error":"forbidden","message":"Insufficient permissions"}

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X DELETE \
  "http://localhost:3001/api/v1/admin/users/1003" -H \
  "Authorization: Bearer $ALICE"
{"error":"forbidden","message":"Insufficient permissions"}
HTTP 403

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X DELETE \
  "http://localhost:3001/api/v1/admin/users/2001" -H \
  "Authorization: Bearer $ADMIN"
{"error":"not_found","message":"Resource not found"}
HTTP 404

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X DELETE \
  "http://localhost:3001/api/v1/admin/users/1002" -H \
  "Authorization: Bearer $ADMIN"
{"error":"bad_request","message":"Admins cannot delete their own account"}
HTTP 400
```

- **Fără token:** `401` în ambele moduri. Autentificarea funcționează; problema este după ea.
- **Vera (viewer) pe `GET /admin/users`:** vulnerabil → `200` cu **toți** utilizatorii platformei, din ambii tenanți (e-mailuri, roluri, nume). Securizat → `403`.
- **Alice (analyst) pe `POST /admin/export`:** vulnerabil → `200`, `Content-Disposition: attachment; filename="users-export.csv"`, iar CSV-ul conține și rândul `2001,bob@beta.finpulse.test,…`. Securizat → `403`, fără niciun rând de date.
- **Alice pe `DELETE /admin/users/1003`:** vulnerabil → `200 {"deleted":1003}`; un analist a șters contul Verei. Securizat → `403`.
- **Admin-ul Org Alpha pe `DELETE /admin/users/2001` (Org Beta):** vulnerabil → `200`; securizat → `404`. Rolul este corect, dar obiectul este al altui tenant: un BFLA reparat nu înseamnă automat un BOLA reparat. Este **FP-SEC-407** din registru.
- **Admin-ul pe el însuși (`1002`):** vulnerabil → `200`, admin-ul și-a șters propriul cont (și, din cauza FP-SEC-301 din Sesiunea 3, token-ul lui rămâne valid ca „fantomă”); securizat → `400 Admins cannot delete their own account`. Este o regulă de business, nu de securitate în sens strict, dar previne situația în care un tenant rămâne fără niciun administrator.
:::

![Foto 4 — Un ecuson „All Access” de la turneul Warped Tour 2006](/images/sessions/security-testing-owasp/photos/sec_s4_pass.jpg)
<span class="image-caption">**Foto 4** — Un ecuson „All Access” (backstage pass) de la turneul Warped Tour 2006. La un concert, rolul este tipărit pe ecuson: „All Access”, „Crew”, „Guest”. Ecusonul nu valorează nimic dacă la ușa din culise nu stă nimeni care să-l citească. BFLA este o ușă „Doar personal” fără paznic: ecusonul tău de „Guest” trece pentru că nimeni nu verifică. Sursa: Wehwalt (English Wikipedia), Wikimedia Commons, licență domeniu public (https://commons.wikimedia.org/wiki/File:Warpedtourpass.jpg).</span>

::: warning 🐞 Raport de vulnerabilitate QualiAdept
**FP-SEC-402 – BFLA: funcțiile de administrare (`GET /admin/users`, `POST /admin/export`, `DELETE /admin/users/:id`) pot fi apelate de orice rol, pentru toți tenanții**

| Câmp | Valoare |
|---|---|
| Clasificare | OWASP A01:2021 / A01:2025 Broken Access Control · API5:2023 Broken Function Level Authorization · CWE-862 Missing Authorization · CWE-285 Improper Authorization · WSTG-ATHZ-02, WSTG-ATHZ-03 · ASVS 5.0 V8 (8.2, 8.3) |
| Severitate | **8.7 High** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N` |
| Prioritate propusă | P0 – un cont viewer citește, exportă și șterge utilizatorii oricărui tenant |
| Mediu | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000` |
| Conturi folosite | `viewer_user` (vera@alpha.finpulse.test, viewer), `tenantA_user` (alice@alpha.finpulse.test, analyst) |

**Pași de reproducere:**

1. Autentifică-te ca Vera; în interfață, meniul „Administrare” nu este afișat (comportament UI corect).
2. `GET /api/v1/admin/users` cu token-ul Verei → `200`, `"total":4`, inclusiv `bob@beta.finpulse.test` din Org Beta.
3. `POST /api/v1/admin/export` cu token-ul Alicei → `200 text/csv`, `Content-Disposition: attachment; filename="users-export.csv"`, 4 rânduri de date din ambii tenanți.
4. `DELETE /api/v1/admin/users/1003` cu token-ul Alicei → `200 {"deleted":1003}`; contul Verei nu mai există (`POST /__lab/reset` restaurează datele).

**Rezultat așteptat:** `403 {"error":"forbidden","message":"Insufficient permissions"}` pentru orice rol diferit de `admin`, pe toate cele trei rute; pentru admin, date exclusiv din propriul tenant.

**Rezultat obținut:** rutele de administrare sunt protejate doar de interfață; orice rol autentificat le apelează direct, cu efect pe toți tenanții (dovezi: transcrierea `s4_06_bfla`, testele `BFLA: viewer cannot list users (403)`, `BFLA: analyst cannot delete users (403)`, `BFLA: analyst cannot export all users (403)` din `access-control.spec.ts` și celulele `AZ-06`…`AZ-09` din matricea automată).

**Impact:** confidențialitate (lista completă a utilizatorilor tuturor clienților, utilă pentru phishing și pentru atacurile din Sesiunea 3), integritate și disponibilitate (ștergerea oricărui cont, inclusiv a administratorilor altor tenanți, adică blocarea unui client întreg).

**Recomandare de remediere:** middleware de rol aplicat pe tot prefixul `/api/v1/admin/*` (deny by default: o rută nouă sub `/admin` este protejată automat), filtrarea pe tenantul admin-ului în handler, interdicția de auto-ștergere, jurnal de audit pentru export și ștergere; testele de regresie din `access-control.spec.ts` și `authz-matrix.spec.ts` rulate pe fiecare pull request.

**Retest:** în `FINPULSE_MODE=secure`, pașii 2–4 dau `403`; admin-ul primește doar utilizatorii Org Alpha și `404` pentru `DELETE /admin/users/2001` → **remediat (verificat)**.
:::

> 💡 Știai că? `VA:H` (disponibilitate) apare pentru că ștergerea unui utilizator îl blochează complet; dacă rutele ar fi fost doar de citire, vectorul ar fi fost cel din FP-SEC-401 (7.1). Unele echipe despart BFLA-ul în trei rapoarte, câte unul pe rută. Recomandarea QualiAdept: **un raport pe cauza rădăcină** (lipsa middleware-ului de rol pe `/admin/*`), cu toate rutele afectate ca pași, plus un raport separat pentru FP-SEC-407 (admin fără limită de tenant), pentru că are altă cauză și altă reparație.

### 4.2 Cum găsești funcțiile „ascunse”

Pentru BFLA, partea grea nu este testul, ci **inventarul**: trebuie să știi ce funcții există. Surse, în ordinea eficienței: specificația OpenAPI (`/openapi.json`, `/swagger`, `/api-docs`); bundle-ul JavaScript al aplicației (caută `"/api/v1/admin"` în tab-ul Sources din DevTools); introspecția GraphQL (Sesiunea 2); colecțiile Postman ale echipei; tab-ul Network când folosești aplicația ca **admin** (exportă un HAR curățat de token-uri și reia cererile cu token-ul de viewer); convențiile de nume (`/admin`, `/internal`, `/manage`, `/v1/…` vs `/v2/…`); și metodele alternative pe aceeași rută (`GET /users/1003` permis, dar `DELETE /users/1003` nu este verificat).

::: warning 🕵️ Ochiul de Tester: Schimbă metoda, nu doar rolul
Pentru fiecare rută administrativă, încearcă toate metodele relevante (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), chiar dacă interfața folosește doar una. Un bug frecvent: `GET /api/v1/users/:id` este protejat, iar `PUT` și `DELETE` pe aceeași cale sunt rutate către un handler vechi, fără verificare. Verifică și versiunile vechi ale API-ului (`/api/v0/admin/users`), pe care echipa a uitat să le dezactiveze, și variantele de cale pe care framework-ul le tratează la fel (`/api/v1/admin/users/`, `/api/v1//admin/users`, `/API/v1/admin/users`). Notează pentru fiecare: status, corp, și dacă acțiunea a avut efect (recitește starea după un `DELETE` care a răspuns, aparent, cu eroare).
:::

## Capitolul 5: Mass assignment pe `PATCH /api/v1/profile` 🧬

::: info 🧠 Perspectivă
În cursul de Testare Manuală ai testat formularul de profil: câmpuri obligatorii, lungimi maxime, caractere speciale. Formularul are doar două câmpuri, `displayName` și `phone`. Serverul primește însă un obiect JSON, iar JSON-ul poate conține orice. Mass assignment (atribuirea în masă) apare când serverul copiază **toate** câmpurile din cerere direct în modelul de date, inclusiv pe cele pe care formularul nu le-a trimis niciodată: `role`, `tenantId`, `isVerified`, `creditLimit`.
:::

### 5.1 De la un câmp în plus la un admin nou

![Fig. 9 — Mass assignment: de la un câmp în plus la un admin nou](/images/sessions/security-testing-owasp/sec_s4/fig09_mass_assignment.png)
<span class="image-caption">**Fig. 9** — Mass assignment: de la un câmp în plus la un admin nou:</span>

- **Cererea** trimite `displayName` (legitim) plus `role` și `creditLimit` (adăugate de tester în Postman sau curl).
- **Modul vulnerabil** face `Object.assign(u, patch)`: fiecare cheie din body suprascrie câmpul cu același nume din înregistrarea utilizatorului.
- **Efectul** nu se vede întotdeauna imediat. În FinPulse, token-ul curent are încă `"role":"analyst"`; la **următorul login**, token-ul nou conține `"role":"admin"`, iar escaladarea devine efectivă.
- **Modul securizat** folosește un **allowlist** (DTO): acceptă doar `displayName` și `phone`, le validează și respinge orice altă cheie cu `400 Field not allowed: <câmp>`, fără să salveze nimic.

Codul celor două variante, din `lab/src/routes/api.js`:

```javascript
router.patch('/profile', requireAuth, (req, res) => {
  const u = store.findUser(req.user.id);
  const patch = body(req);
  if (!SECURE) {
    Object.assign(u, patch); // VULNERABLE: mass assignment – role, tenantId, isVerified, creditLimit… all accepted
    return res.json(profileView(u));
  }
  const ALLOWED = ['displayName', 'phone'];
  for (const key of Object.keys(patch)) {
    if (!ALLOWED.includes(key)) return badRequest(res, `Field not allowed: ${key}`);
  }
  // … validation: displayName 1-80 chars, phone ^[0-9 +()-]{3,30}$
  Object.assign(u, _.pick(patch, ALLOWED));
  return res.json(profileView(u));
});
```

### 5.2 Laborator: patru pași, două escaladări

Testul urmează ordinea din provocarea 9.11 (`sec-s4-7`): **linia de bază → atacul → recitirea → impactul**.

::: info 🧪 Laborator FinPulse: mass assignment, vulnerabil vs. securizat
Scriptul `s4_07_mass_assignment.sh` citește profilul Alicei, trimite `PATCH` cu `role` și `creditLimit`, recitește profilul, se loghează din nou și decodează local claim-urile `tid` și `role` din token-ul nou, apoi trimite `PATCH` cu `tenantId` și, după încă un login, cere lista de rapoarte.

```console
qa@finpulse-lab:~$ ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $ALICE"
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice Popescu","phone":"+4
0 700 000 101","role":"analyst","tenantId":"t-alpha","isVerified":true,"creditLimit":500
0}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X PATCH \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $ALICE" -H \
  'Content-Type: application/json' -d \
  '{"displayName":"Alice QA","role":"admin","creditLimit":999999}'
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice QA","phone":"+40 700
 000 101","role":"admin","tenantId":"t-alpha","isVerified":true,"creditLimit":999999}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $ALICE"
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice QA","phone":"+40 700
 000 101","role":"admin","tenantId":"t-alpha","isVerified":true,"creditLimit":999999}
HTTP 200

qa@finpulse-lab:~$ ALICE2=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  jwt_part "$ALICE2" 2 | grep -oE '"(tid|role)":"[^"]+"'
"tid":"t-alpha"
"role":"admin"

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X PATCH \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $ALICE2" -H \
  'Content-Type: application/json' -d '{"tenantId":"t-beta"}'
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice QA","phone":"+40 700
 000 101","role":"admin","tenantId":"t-beta","isVerified":true,"creditLimit":999999}
HTTP 200

qa@finpulse-lab:~$ ALICE3=$(login alice@alpha.finpulse.test 'Alpha#2026'); curl -s \
  "http://localhost:3000/api/v1/reports" -H "Authorization: Bearer $ALICE3" | grep \
  -oE '"id":[0-9]+,"tenantId":"[a-z-]+"'
"id":1043402,"tenantId":"t-beta"
"id":1043404,"tenantId":"t-beta"
"id":1043406,"tenantId":"t-beta"
```

Aceleași cereri pe modul securizat:

```console
qa@finpulse-lab:~$ ALICE=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/profile" -H "Authorization: Bearer $ALICE"
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice Popescu","phone":"+4
0 700 000 101","role":"analyst","tenantId":"t-alpha","isVerified":true,"creditLimit":500
0}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X PATCH \
  "http://localhost:3001/api/v1/profile" -H "Authorization: Bearer $ALICE" -H \
  'Content-Type: application/json' -d \
  '{"displayName":"Alice QA","role":"admin","creditLimit":999999}'
{"error":"bad_request","message":"Field not allowed: role"}
HTTP 400

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/profile" -H "Authorization: Bearer $ALICE"
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice Popescu","phone":"+4
0 700 000 101","role":"analyst","tenantId":"t-alpha","isVerified":true,"creditLimit":500
0}
HTTP 200

qa@finpulse-lab:~$ ALICE2=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  jwt_part "$ALICE2" 2 | grep -oE '"(tid|role)":"[^"]+"'
"tid":"t-alpha"
"role":"analyst"

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X PATCH \
  "http://localhost:3001/api/v1/profile" -H "Authorization: Bearer $ALICE2" -H \
  'Content-Type: application/json' -d '{"tenantId":"t-beta"}'
{"error":"bad_request","message":"Field not allowed: tenantId"}
HTTP 400

qa@finpulse-lab:~$ ALICE3=$(login alice@alpha.finpulse.test 'Alpha#2026'); curl -s \
  "http://localhost:3001/api/v1/reports" -H "Authorization: Bearer $ALICE3" | grep \
  -oE '"id":[0-9]+,"tenantId":"[a-z-]+"'
"id":1043401,"tenantId":"t-alpha"
"id":1043403,"tenantId":"t-alpha"
"id":1043405,"tenantId":"t-alpha"
```

- **Linia de bază:** `role: analyst`, `tenantId: t-alpha`, `isVerified: true`, `creditLimit: 5000`.
- **Escaladarea verticală:** în modul vulnerabil, `PATCH` răspunde `200` cu `"role":"admin"` și `"creditLimit":999999`, iar recitirea confirmă salvarea. Token-ul obținut la login-ul următor conține `"role":"admin"`. Alice este acum administrator, iar limita ei de credit a crescut de 200 de ori.
- **Escaladarea „laterală”:** al doilea `PATCH`, cu `{"tenantId":"t-beta"}`, mută contul Alicei în Org Beta. După un nou login, lista ei de rapoarte conține `1043402`, `1043404`, `1043406`: lista „corectă”, filtrată pe tenant, devine ea însăși canalul de exfiltrare, pentru că tenantul a fost schimbat la sursă. Este cel mai elegant exemplu că un control de acces corect (lista) nu valorează nimic dacă identitatea pe care se bazează poate fi modificată de utilizator.
- **Securizat:** ambele cereri dau `400` (`Field not allowed: role`, `Field not allowed: tenantId`), profilul rămâne neschimbat (inclusiv `displayName`, pentru că cererea a fost respinsă în întregime), token-ul nou are `"role":"analyst"`, iar lista rămâne Org Alpha.
:::

::: warning 🕵️ Ochiul de Tester: Unde găsești numele câmpurilor interzise
Nu ghici la întâmplare: numele câmpurilor sensibile apar aproape întotdeauna undeva în răspunsuri. Citește răspunsul la `GET /api/v1/profile` (FinPulse returnează `role`, `tenantId`, `isVerified`, `creditLimit`, adică exact lista de încercat), răspunsurile de la `/admin/users`, schema OpenAPI, introspecția GraphQL și modelele din bundle-ul JavaScript. Încearcă apoi variantele: alt nume (`isAdmin`, `is_admin`, `admin`, `roles: ["admin"]`), obiecte imbricate (`{"profile":{"role":"admin"}}`, `{"user":{"tenantId":"t-beta"}}`), alt format al body-ului (`application/x-www-form-urlencoded` cu `role=admin`, pe care multe servere îl parsează la fel) și alte metode (`PUT /profile`, `POST /users` la creare, `PATCH /admin/users/:id`). Verifică efectul **recitind starea și după re-login**: unele API-uri răspund `200` și ignoră câmpul, altele îl salvează fără să-l returneze.
:::

::: warning 🐞 Raport de vulnerabilitate QualiAdept
**FP-SEC-403 – Mass assignment pe `PATCH /api/v1/profile`: utilizatorul își setează singur rolul `admin`, tenantul, limita de credit și marcajul de verificare**

| Câmp | Valoare |
|---|---|
| Clasificare | OWASP A01:2021 / A01:2025 Broken Access Control · API3:2023 Broken Object Property Level Authorization · CWE-915 Improperly Controlled Modification of Dynamically-Determined Object Attributes · CWE-269 Improper Privilege Management · WSTG-ATHZ-03 · ASVS 5.0 V8 (8.2.3), V2 (validarea intrărilor) |
| Severitate | **8.6 High** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N` |
| Prioritate propusă | P0 – escaladare la administrator și mutare în alt tenant cu o singură cerere, cu orice cont |
| Mediu | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000` |
| Conturi folosite | `tenantA_user` (alice@alpha.finpulse.test, Org Alpha, analyst) |

**Pași de reproducere:**

1. `GET /api/v1/profile` cu token-ul Alicei → `role: analyst`, `tenantId: t-alpha`, `creditLimit: 5000` (linia de bază).
2. `PATCH /api/v1/profile` cu `{"displayName":"Alice QA","role":"admin","creditLimit":999999}` → `200`, răspunsul conține `"role":"admin"`, `"creditLimit":999999`.
3. `GET /api/v1/profile` → valorile noi sunt salvate.
4. Login nou ca Alice → payload-ul JWT conține `"role":"admin"`.
5. `PATCH /api/v1/profile` cu `{"tenantId":"t-beta"}` → `200`; după un login nou, `GET /api/v1/reports` returnează rapoartele Org Beta `1043402`, `1043404`, `1043406`.

**Rezultat așteptat:** `400 {"error":"bad_request","message":"Field not allowed: role"}` (respectiv `tenantId`) și nicio modificare salvată; doar `displayName` și `phone` sunt modificabile, cu validare.

**Rezultat obținut:** orice câmp din body este copiat în înregistrarea utilizatorului (dovezi: transcrierea `s4_07_mass_assignment`, testele `mass assignment: role cannot be changed via PATCH /profile` și cele trei teste generate pentru `tenantId`, `isVerified`, `creditLimit` din `access-control.spec.ts`, eșuate în proiectul `vulnerable`).

**Impact:** escaladare verticală completă (orice utilizator devine admin), trecerea în alt tenant cu acces la toate datele lui, manipularea limitei de credit (impact financiar direct, legat de logica de business din Sesiunea 7) și ocolirea verificării contului (`isVerified`).

**Recomandare de remediere:** DTO / allowlist explicit pe fiecare rută de scriere (o schemă `zod` cu `.strict()` sau echivalentul framework-ului: `strong_parameters` în Rails, DTO-uri dedicate în Spring, cu proprietățile necunoscute respinse, `extra='forbid'` în Pydantic), respingerea câmpurilor necunoscute cu `400`, câmpurile privilegiate modificabile doar prin rute de administrare separate, protejate de rol și jurnalizate.

**Retest:** în `FINPULSE_MODE=secure`, pașii 2 și 5 dau `400` cu câmpul numit în mesaj, iar profilul și token-ul rămân cu `analyst` / `t-alpha` → **remediat (verificat)**.
:::

> 💡 Știai că? Mass assignment este un caz particular al unei probleme mai largi pe care OWASP API Security 2023 a unit-o sub numele **BOPLA** (*Broken Object Property Level Authorization*): aceeași categorie (API3) acoperă și **scrierea** câmpurilor interzise (mass assignment) și **citirea** câmpurilor în plus (*excessive data exposure*, de exemplu `passwordHash` sau CNP-ul în răspunsul `GET /users/:id`, pe care îl testezi în Sesiunea 7). În ediția 2019, cele două erau separate (API6 și API3).

### 5.3 Câmpurile calculate și „ce câmpuri citim înapoi”

Mass assignment are o oglindă: câmpurile pe care serverul le **returnează**, dar pe care utilizatorul nu ar trebui să le vadă. Răspunsul `PATCH /profile` din FinPulse returnează `creditLimit` și `isVerified`, care sunt informații de business decise de administrator; nu sunt secrete, dar spun atacatorului exact ce să încerce. Regula pentru QA: pentru fiecare entitate, fă două liste, **câmpuri pe care utilizatorul le poate scrie** (allowlist de intrare) și **câmpuri pe care utilizatorul le poate citi** (allowlist de ieșire), și testează ambele direcții. O coloană nouă adăugată în tabela `users` (de exemplu `isPartner` sau `discountPercent`) nu trebuie să devină automat nici modificabilă, nici vizibilă.

::: info 🧪 Exercițiu de reflexie
Un developer propune să repare FP-SEC-403 cu un **denylist**: „ștergem din body cheile `role`, `tenantId`, `isVerified` și `creditLimit` înainte de `Object.assign`”. Scrie trei cereri care ocolesc această reparație fie acum, fie peste șase luni, după o modificare obișnuită a modelului. Ce test automat ar prinde, la fiecare build, o ocolire de tipul „câmp nou adăugat în model”? (Indiciu: misiunea din 9.16 și testul `unknown fields are rejected` din Anexă.)
:::

## Capitolul 6: Proiectarea testelor de autorizare – conturi × obiecte × metode 🧮

::: info 🧠 Perspectivă
În cursul de Testare Manuală ai învățat clasele de echivalență, valorile limită și testarea combinatorie (pairwise) pe formulare și configurații. Autorizarea este, probabil, locul în care aceste tehnici aduc cel mai mult: spațiul de combinații crește foarte repede, iar o singură celulă uitată (de exemplu „analyst din alt tenant pe `DELETE`”) este exact cea în care stă bug-ul. Capitolul transformă intuiția din capitolele 2–5 într-un design de teste pe care îl poți apăra în fața echipei și îl poți automatiza.
:::

### 6.1 Cele trei dimensiuni

![Fig. 10 — Spațiul testelor de autorizare: identități × obiecte × metode](/images/sessions/security-testing-owasp/sec_s4/fig10_test_cube.png)
<span class="image-caption">**Fig. 10** — Spațiul testelor de autorizare: identități × obiecte × metode:</span>

- **Identitățile** (5 clase): anonim, viewer, analyst și admin din tenantul A, plus un utilizator din tenantul B. Rolurile în plus ale unei aplicații reale (de exemplu `billing`, `support`) se adaugă ca alte clase.
- **Obiectele** (5 clase, relativ la identitate): propriu; același tenant, alt proprietar; alt tenant; inexistent; malformat (`abc`, `-1`, `0`, un număr de 20 de cifre, un UUID invalid). Clasa „alt tenant” se testează cu un ID **real** din celălalt tenant, nu cu unul inventat, altfel testul nu deosebește BOLA de „inexistent”.
- **Metodele** (4): `GET`, `POST`, `PATCH`, `DELETE` (plus `PUT`, `HEAD`, `OPTIONS` acolo unde sunt rutate).
- **Concluzia:** 5 × 5 × 4 = 100 de combinații **pe rută**. FinPulse are aproximativ 20 de rute cu ID, deci 2.000 de cazuri. Prea multe pentru o sesiune manuală, suficient de puține pentru o suită automată, dar nu pentru că le scrii pe toate de mână.

### 6.2 Clase de echivalență și rezultatul așteptat

Ideea de bază: pentru o rută dată, combinațiile din aceeași clasă trebuie să aibă **același** rezultat. Dacă ai verificat că „analyst din tenantul B pe raportul Org Alpha” dă `404`, nu mai ai nevoie de toate cele 3 rapoarte Org Alpha × toți utilizatorii Org Beta; ai nevoie de un reprezentant al clasei. Rezultatul așteptat se citește din politica din Fig. 4 și Fig. 7:

| Identitate \ Obiect | propriu | același tenant, alt owner | alt tenant | inexistent | malformat |
|---|---|---|---|---|---|
| anonim | 401 | 401 | 401 | 401 | 401 |
| viewer (A) | 200 / 403* | 403 | 404 | 404 | 400 |
| analyst (A) | 200 | 200 / 403* | 404 | 404 | 400 |
| admin (A) | 200 | 200 | 404 | 404 | 400 |
| analyst (B) | 200 | 200 / 403* | 404 | 404 | 400 |

`*` depinde de resursă: rapoartele `confidential` sunt interzise pentru viewer, comenzile altui proprietar sunt interzise pentru oricine nu este admin. Un tabel ca acesta, completat **pe resursă**, este exact documentația pe care ASVS 5.0 o cere în secțiunea 8.1 și, de cele mai multe ori, nu există înaintea testerului. Scrierea lui este deja o contribuție: echipa descoperă că nu se înțelesese ce trebuie să vadă un viewer.

### 6.3 Pairwise: toate perechile, nu toate combinațiile

Testarea pairwise pornește de la observația că majoritatea defectelor apar la interacțiunea a **doi** parametri, nu a trei. Pentru trei dimensiuni cu 5, 5 și 4 valori, numărul minim de rânduri care acoperă **toate perechile** este 5 × 5 = 25 (fiecare identitate cu fiecare clasă de obiect), iar metoda se alege astfel încât fiecare identitate și fiecare clasă de obiect să apară cu toate cele patru metode. O construcție simplă: metoda = (indexul identității + indexul obiectului) mod 4.

| Identitate \ Obiect | propriu | același tenant | alt tenant | inexistent | malformat |
|---|---|---|---|---|---|
| anonim | GET | POST | PATCH | DELETE | GET |
| viewer (A) | POST | PATCH | DELETE | GET | POST |
| analyst (A) | PATCH | DELETE | GET | POST | PATCH |
| admin (A) | DELETE | GET | POST | PATCH | DELETE |
| analyst (B) | GET | POST | PATCH | DELETE | GET |

Fiecare rând conține toate cele patru metode, la fel fiecare coloană: 25 de cazuri în loc de 100 acoperă toate perechile identitate–obiect, identitate–metodă și obiect–metodă. Unelte precum PICT (Microsoft, open source) sau generatoarele din Postman și din bibliotecile de test generează astfel de tabele automat pentru dimensiuni mai mari.

![Fig. 11 — Câte teste? Exhaustiv vs pairwise vs „obligatoriile de risc”](/images/sessions/security-testing-owasp/sec_s4/fig11_pairwise.png)
<span class="image-caption">**Fig. 11** — Câte teste? Exhaustiv vs pairwise vs „obligatoriile de risc”:</span>

- **Exhaustiv** (100 pe rută) este fezabil doar automatizat și doar pe rutele cele mai critice.
- **Pairwise** (25) este punctul de pornire pentru fiecare rută nouă.
- **Pairwise + obligatoriile de risc** (în exemplu, 25 + 6 = 31) este ce recomandă QualiAdept. Pairwise-ul garantează perechile, dar nu garantează combinația **exactă** în care stă bug-ul, așa că unele celule nu se reduc niciodată.
- **Matricea S4** (10 operații × 5 identități = 50 de celule) este forma practică, orientată pe operații concrete, pe care o automatizezi în Capitolul 7.

**Obligatoriile de risc** (nu se elimină din nicio reducere):

1. fiecare rută cu ID × un utilizator din **alt tenant**, cu un ID real (BOLA);
2. fiecare rută `/admin/*` sau funcție privilegiată × **viewer** și × **analyst** (BFLA);
3. fiecare rută de scriere (`POST`, `PUT`, `PATCH`) × **câmpurile interzise** (`role`, `tenantId`, `ownerId`, `isVerified`, `creditLimit`) (mass assignment);
4. **anonim** pe toate rutele protejate (`401`);
5. fiecare **sub-resursă** (`/comments`, `/attachments`, `/export`) × alt tenant;
6. admin × obiect din **alt tenant** (admin-ul are rolul, nu și tenantul).

::: tip 💡 Analogia QualiAdept: Testul cheilor la predarea unui bloc nou
Când constructorul predă un bloc cu 40 de apartamente, comisia nu încearcă fiecare cheie în fiecare ușă (1.600 de încercări). Încearcă fiecare cheie în ușa ei (trebuie să se deschidă), fiecare cheie în ușa vecinului de palier și în cea de la etajul de deasupra (nu trebuie să se deschidă), cheia administratorului în ușa de la subsol, și **toate** cheile în ușa de la camera tehnică. Pairwise-ul este „cheia în ușa vecinului”; obligatoriile de risc sunt camera tehnică.
:::

### 6.4 Postman: colecția de autorizare a sesiunii

Postman (planul gratuit) este cea mai rapidă unealtă pentru o primă trecere manuală și pentru o colecție pe care echipa o poate rula în CI cu **Newman**. Colecția sesiunii, `examples/s4/postman/FinPulse_S4_Authorization.postman_collection.json`, are cinci foldere:

| Folder | Ce conține | Ce verifică |
|---|---|---|
| `00 Lab reset` | `POST /__lab/reset`, golește token-urile din cache | pornire din seed |
| `01 BOLA – obiecte între tenanți` | 7 cereri: rapoarte, comentarii, factură UUID, comandă | `404` + corp identic cu „inexistent” |
| `02 RBAC / BFLA – funcții și clasificare` | 8 cereri: anonim, viewer, analyst, admin cross-tenant | `401`, `403` cu corp generic, `404` pentru alt tenant |
| `03 Mass assignment – PATCH /profile` | 4 cereri: `role`, `tenantId`, recitire, PATCH legitim | `400 Field not allowed: …`, profil neschimbat |
| `04 Matrice (data-driven)` | o singură cerere `GET {{baseUrl}}{{path}}` | 30 de iterații din `authz_matrix.csv` |

Fiecare cerere își declară identitatea (`const actor = 'alice';`) în scriptul de pre-request, care obține token-ul o singură dată pe rulare și îl pune în header-ul `Authorization`:

```javascript
const actor = 'alice';
// Logs in the identity in 'actor' once per run and caches its token; actor = anon → no Authorization header (expect 401).
const accounts = {
  alice: ['alice@alpha.finpulse.test', 'Alpha#2026'], admin: ['admin@alpha.finpulse.test', 'Admin#2026'],
  vera: ['vera@alpha.finpulse.test', 'Viewer#2026'], bob: ['bob@beta.finpulse.test', 'Beta#2026'] };
const setAuth = (t) => pm.request.headers.upsert({ key: 'Authorization', value: 'Bearer ' + t });
if (actor === 'anon') {
  pm.request.headers.remove('Authorization');
} else if (pm.collectionVariables.get('token_' + actor)) {
  setAuth(pm.collectionVariables.get('token_' + actor));
} else {
  pm.sendRequest({ url: pm.variables.get('baseUrl') + '/api/v1/auth/login', method: 'POST',
    header: { 'Content-Type': 'application/json' },
    body: { mode: 'raw', raw: JSON.stringify({ email: accounts[actor][0], password: accounts[actor][1] }) } },
    (err, res) => { const t = res.json().token; pm.collectionVariables.set('token_' + actor, t); setAuth(t); });
}
```

Testele sunt scrise pentru politica **securizată**, ca în Playwright:

```javascript
pm.test('status 404', () => pm.response.to.have.status(404));
pm.test('404 identical to a missing id', () => pm.expect(pm.response.json()).to.eql({ error: 'not_found', message: 'Resource not found' }));
```

Rularea din linia de comandă (Newman, cu Node.js 22):

```bash
# colecția completă pe modul securizat (toate testele trebuie să treacă)
npx newman run examples/s4/postman/FinPulse_S4_Authorization.postman_collection.json \
  --env-var baseUrl=http://localhost:3001 -r cli,junit --reporter-junit-export results/newman-s4.xml
# aceeași colecție pe modul vulnerabil: eșecurile SUNT finding-urile
npx newman run examples/s4/postman/FinPulse_S4_Authorization.postman_collection.json --env-var baseUrl=http://localhost:3000
# doar matricea data-driven, 30 de iterații din CSV
npx newman run examples/s4/postman/FinPulse_S4_Authorization.postman_collection.json \
  --folder "04 Matrice (data-driven, cu authz_matrix.csv)" -d examples/s4/postman/authz_matrix.csv --env-var baseUrl=http://localhost:3001
```

Fișierul de date are patru coloane, câte un rând pe celulă:

```text
id,actor,path,expected
AZ-01,anon,/api/v1/reports/1043401,401
AZ-01,vera,/api/v1/reports/1043401,200
AZ-01,alice,/api/v1/reports/1043401,200
AZ-01,admin,/api/v1/reports/1043401,200
AZ-01,bob,/api/v1/reports/1043401,404
```

> 💡 Știai că? În Postman, scriptul de pre-request al **colecției** rulează **înaintea** celui al cererii, deci o variabilă setată în cerere (`actor`) nu este vizibilă pentru scriptul colecției. De aceea, în colecția sesiunii, fiecare cerere are propriul pre-request complet. Colecția nu este un pas al pipeline-ului CI al laboratorului (acolo rulează Playwright și scripturile bash); celulele ei sunt aceleași cu cele verificate în CI de `authz_matrix.sh` (rularea https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303) și de `authz-matrix.spec.ts` (rularea https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083), deci rezultatul așteptat al fiecărei cereri este confirmat de laborator.

::: warning 🕵️ Ochiul de Tester: Două sesiuni deschise în paralel
În explorarea manuală, cel mai eficient tipar este „două browsere, două tenanți”: Alice într-o fereastră normală, Bob într-o fereastră Incognito (sau două profiluri de browser, ca să nu se amestece cookie-urile `fp_session`). Faci o acțiune ca Bob, copiezi din DevTools → Network cererea cu **Copy as cURL**, înlocuiești header-ul `Authorization` (sau cookie-ul) cu cel al Alicei și o retrimiți. Extensiile de tipul „autorizare automată” din Burp Suite (de exemplu Autorize, din BApp Store) și add-on-ul **Access Control Testing** din OWASP ZAP fac același lucru pentru fiecare cerere a unei sesiuni; verifică întâi că ediția și versiunea pe care le folosești le suportă. Indiferent de unealtă, rezultatul se confirmă manual: un `200` poate fi corect (o resursă publică), iar un `403` poate ascunde un efect deja produs.
:::

## Capitolul 7: Automatizarea matricei – Playwright, bash și poarta din CI 🤖

::: info 🧠 Perspectivă
În cursurile de automatizare ai construit fixture-uri care se loghează o dată și refolosesc sesiunea. Pentru autorizare, tiparul se inversează: fiecare test are nevoie de o **altă** identitate și, adesea, de o bază de date curată, pentru că testele de `DELETE` și `PATCH` schimbă starea. Suita `security-tests/` a laboratorului rezolvă ambele probleme: `lab.as(USERS.alice)` dă header-ele unei identități, iar `lab.reset()` readuce seed-ul înaintea fiecărui test.
:::

### 7.1 Testele scrise de mână: un comportament, un test

Fișierul `security-tests/tests/s4/access-control.spec.ts` conține câte un test pentru fiecare regulă importantă. Două exemple, copiate exact din depozit:

```typescript
test('BOLA: alice cannot read an Org Beta report (404)', async ({ lab, request, labMode }) => {
  knownVulnerability(labMode, 'API1 BOLA /reports/:id');
  const r = await request.get(`/api/v1/reports/${IDS.reportBeta}`, { headers: await lab.as(USERS.alice) });
  expect(r.status()).toBe(404);
  expect(await r.json()).toEqual({ error: 'not_found', message: 'Resource not found' });
});
```

```typescript
test('mass assignment: role cannot be changed via PATCH /profile', async ({ lab, request, labMode }) => {
  knownVulnerability(labMode, 'API3 mass assignment');
  const h = await lab.as(USERS.alice);
  const r = await request.patch('/api/v1/profile', { headers: h, data: { displayName: 'Alice P.', role: 'admin' } });
  expect(r.status()).toBe(400);
  expect(await r.json()).toEqual({ error: 'bad_request', message: 'Field not allowed: role' });
  const me = await (await request.get('/api/v1/profile', { headers: h })).json();
  expect(me.role).toBe('analyst');
});
```

- **Aserțiunile descriu întotdeauna comportamentul securizat.** În proiectul `secure` (`http://localhost:3001`), testul trebuie să treacă.
- **`knownVulnerability(labMode, '…')`** este, în `security-tests/lib/fixtures.ts`, un `test.fail(labMode === 'vulnerable', …)`. În proiectul `vulnerable`, testul **trebuie** să pice; dacă trece, Playwright îl raportează ca eroare („expected to fail, but passed”). Raportul HTML devine astfel un inventar al finding-urilor, iar o reparație accidentală în modul vulnerabil (sau un test care nu mai detectează nimic) se vede imediat.
- **Al doilea pas al testului de mass assignment recitește profilul.** Fără el, testul ar verifica doar codul de stare, iar o implementare care răspunde `400`, dar salvează totuși câmpul, ar trece.

### 7.2 Matricea generată: 10 operații × 5 identități

Testele scrise de mână acoperă regulile. Matricea acoperă **combinațiile**: fiecare celulă din tabelul de mai jos este un test separat, generat dintr-o singură definiție.

| ID | Operație | anon | vera (viewer A) | alice (analyst A) | admin (A) | bob (analyst B) |
|---|---|---|---|---|---|---|
| AZ-01 | `GET /reports/1043401` (A, intern) | 401 | 200 | 200 | 200 | 404 |
| AZ-02 | `GET /reports/1043405` (A, confidențial) | 401 | 403 | 200 | 200 | 404 |
| AZ-03 | `GET /reports/1043402` (B) | 401 | 404 | 404 | 404 | 200 |
| AZ-04 | `GET /invoices/b7e1d9a4-…` (B) | 401 | 404 | 404 | 404 | 200 |
| AZ-05 | `GET /orders/5001` (A, owner alice) | 401 | 403 | 200 | 200 | 404 |
| AZ-06 | `GET /admin/users` | 401 | 403 | 403 | 200 | 403 |
| AZ-07 | `POST /admin/export` | 401 | 403 | 403 | 200 | 403 |
| AZ-08 | `DELETE /admin/users/1003` (A) | 401 | 403 | 403 | 200 | 403 |
| AZ-09 | `DELETE /admin/users/2001` (B) | 401 | 403 | 403 | 404 | 403 |
| AZ-10 | `PATCH /profile {"role":"admin"}` | 401 | 400 | 400 | 400 | 400 |

Observă celulele AZ-06…AZ-09 pentru Bob: `403`, nu `404`. Bob nu încearcă un obiect, ci o **funcție**, iar funcția de administrare este interzisă rolului lui indiferent de tenant. Verificarea de rol se face înaintea căutării obiectului, deci răspunsul nu dezvăluie nimic despre utilizatorul `1003` sau `2001`.

Fișierul `security-tests/tests/s4/authz-matrix.spec.ts` (extras):

```typescript
const MATRIX: Row[] = [
  { id: 'AZ-01', method: 'GET', path: `/api/v1/reports/${IDS.reportAlpha}`, finding: 'FP-SEC-401 BOLA', ...row([401, 200, 200, 200, 404], [401, 200, 200, 200, 200]) },
  { id: 'AZ-06', method: 'GET', path: '/api/v1/admin/users', finding: 'FP-SEC-402 BFLA', ...row([401, 403, 403, 200, 403], [401, 200, 200, 200, 200]) },
  { id: 'AZ-10', method: 'PATCH', path: '/api/v1/profile', data: { role: 'admin' }, finding: 'FP-SEC-403 mass assignment', ...row([401, 400, 400, 400, 400], [401, 200, 200, 200, 200]) },
  // … AZ-02 … AZ-09: the full table is in security-tests/tests/s4/authz-matrix.spec.ts
];

test.describe('S4 · authorization matrix (10 operations × 5 identities)', () => {
  test.beforeEach(async ({ lab }) => lab.reset()); // every cell starts from the seed (DELETE / PATCH cells are destructive)
  for (const r of MATRIX) {
    for (const actor of ACTORS) {
      const want = r.secure[actor];
      test(`${r.id} ${r.method} ${r.path} as ${actor} → ${want}`, async ({ lab, request, labMode }) => {
        if (r.vulnerable[actor] !== want) knownVulnerability(labMode as LabMode, `${r.finding} (${r.id}, ${actor})`);
        const headers = actor === 'anon' ? {} : bearer(await lab.login(ACCOUNT[actor]));
        const res = await request.fetch(r.path, { method: r.method, headers, data: r.data });
        expect(res.status(), `${r.method} ${r.path} as ${actor}`).toBe(want);
        if (want === 404) expect(await res.json()).toEqual({ error: 'not_found', message: 'Resource not found' });
        if (want === 403) expect(await res.json()).toEqual({ error: 'forbidden', message: 'Insufficient permissions' });
      });
    }
  }
});
```

- **Fiecare rând are două seturi de valori:** politica securizată (`secure`) și comportamentul cunoscut al modului vulnerabil (`vulnerable`). Testul se marchează ca eșec așteptat **doar** în celulele în care cele două diferă; celelalte (de exemplu `anon → 401`, `admin → 200` pe `/admin/users`) trebuie să treacă în ambele proiecte.
- **`test.beforeEach(… lab.reset())`** face fiecare celulă independentă. Configurația Playwright a laboratorului rulează cu `workers: 1` pentru că testele împart aceeași instanță.
- **Numele testului conține celula** (`AZ-08 DELETE /api/v1/admin/users/1003 as vera → 403`), deci raportul JUnit din CI arată direct coordonatele unei regresii.

Rularea locală, din `security-tests/` (cu laboratorul pornit în ambele moduri):

```bash
npx playwright test tests/s4 --project=secure       # 50 + 16 + 7 = 73 de teste, toate verzi (inclusiv retestul FP-SEC-408)
npx playwright test tests/s4 --project=vulnerable   # aceleași teste; celulele cu bug-uri apar ca „expected failures”
npx playwright show-report                           # raportul HTML, cu mesajul knownVulnerability pe fiecare celulă
```

Rezultatul real în GitHub Actions: în rularea `security-gates` https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083, toate cele 73 de teste S4 trec pe SECURE (239/239 pe întreaga suită); în rularea `vulnerable-demo` https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363, testele S4 dau 48 de eșecuri așteptate (28 în matrice, 14 în `access-control.spec.ts`, 6 în misiune), 25 trec și niciun rezultat nu este neașteptat.

### 7.3 Aceeași matrice în bash: o poartă fără dependențe

Nu orice pipeline are Node.js și Playwright. Scriptul `examples/s4/tools/authz_matrix.sh` face aceeași verificare cu `curl` și bash ≥ 4: se loghează cu cele patru conturi, rulează cele 10 operații pentru fiecare identitate (cu `POST /__lab/reset` înaintea fiecărei celule distructive), compară fiecare cod cu politica securizată și, la final, iese cu cod `1` dacă a găsit măcar o abatere, ceea ce oprește un job de CI. Ieșirile de mai jos sunt transcrierile reale din rularea CI https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303.

::: info 🧪 Laborator FinPulse: matricea automată, vulnerabil vs. securizat
```console
qa@finpulse-lab:~$ bash tools/authz_matrix.sh; echo "exit code: $?"
FinPulse · matricea de autorizare · http://localhost:3000 · mod vulnerable
ID     METODA  RESURSA (/api/v1)          anon  vera  alice admin bob
AZ-01  GET     /reports/1043401 (A)       401   200   200   200   200*
AZ-02  GET     /reports/1043405 (A, conf) 401   200*  200   200   200*
AZ-03  GET     /reports/1043402 (B)       401   200*  200*  200*  200
AZ-04  GET     /invoices/b7e1d9a4... (B)  401   200*  200*  200*  200
AZ-05  GET     /orders/5001 (A, alice)    401   200*  200   200   200*
AZ-06  GET     /admin/users               401   200*  200*  200   200*
AZ-07  POST    /admin/export              401   200*  200*  200   200*
AZ-08  DELETE  /admin/users/1003 (A)      401   200*  200*  200   200*
AZ-09  DELETE  /admin/users/2001 (B)      401   200*  200*  200*  200*
AZ-10  PATCH   /profile {"role":"admin"}  401   200*  200*  200*  200*

* = abatere de la politica securizată (401 anonim · 403 rol · 404 tenant · 400 câmp)
abateri: 28 din 50 celule
exit code: 1
```

Aceeași matrice pe modul securizat:

```console
qa@finpulse-lab:~$ bash tools/authz_matrix.sh; echo "exit code: $?"
FinPulse · matricea de autorizare · http://localhost:3001 · mod secure
ID     METODA  RESURSA (/api/v1)          anon  vera  alice admin bob
AZ-01  GET     /reports/1043401 (A)       401   200   200   200   404
AZ-02  GET     /reports/1043405 (A, conf) 401   403   200   200   404
AZ-03  GET     /reports/1043402 (B)       401   404   404   404   200
AZ-04  GET     /invoices/b7e1d9a4... (B)  401   404   404   404   200
AZ-05  GET     /orders/5001 (A, alice)    401   403   200   200   404
AZ-06  GET     /admin/users               401   403   403   200   403
AZ-07  POST    /admin/export              401   403   403   200   403
AZ-08  DELETE  /admin/users/1003 (A)      401   403   403   200   403
AZ-09  DELETE  /admin/users/2001 (B)      401   403   403   404   403
AZ-10  PATCH   /profile {"role":"admin"}  401   400   400   400   400

* = abatere de la politica securizată (401 anonim · 403 rol · 404 tenant · 400 câmp)
abateri: 0 din 50 celule
exit code: 0
```

- **Vulnerabil:** 28 din 50 de celule sunt marcate cu `*`, iar scriptul iese cu `1`. Rândurile citesc ca un rezumat al sesiunii: AZ-01…AZ-05 sunt BOLA (coloana `bob` și coloanele Org Alpha pe obiectele Org Beta), AZ-02 și AZ-05 conțin și verificările de rol (`vera`), AZ-06…AZ-09 sunt BFLA, AZ-10 este mass assignment.
- **Securizat:** 0 abateri, cod de ieșire `0`. Aceasta este definiția operațională a „autorizării reparate” pentru release: nu „am adăugat verificări”, ci „matricea completă trece”.
- **Ce nu acoperă matricea:** FP-SEC-408 (lista vs detaliu) și variantele din 6.3 (form-urlencoded, câmpuri necunoscute, litere mari în UUID). Le acoperă testele misiunii, din `mission-tenant-hardening.spec.ts` (inclusiv retestul FP-SEC-408, verde pe SECURE din lab v3).
:::

![Fig. 12 — Matricea rulată: vulnerabil vs securizat (10 × 5)](/images/sessions/security-testing-owasp/sec_s4/fig12_authz_heatmap.png)
<span class="image-caption">**Fig. 12** — Matricea rulată: vulnerabil vs securizat (10 × 5):</span>

- **Roșu** înseamnă abatere de la politica securizată; **verde**, conformitate. În modul vulnerabil, singurele coloane aproape verzi sunt `anon` (autentificarea funcționează) și `admin`: admin-ul are oricum acces la funcțiile de administrare, deci BFLA-ul nu se vede din contul lui; coloana lui se înroșește doar la obiectele Org Beta (AZ-03, AZ-04, AZ-09) și la mass assignment (AZ-10).
- **Concluzia:** un tester care verifică aplicația doar cu contul de admin nu găsește niciunul dintre bug-urile BFLA. Matricea trebuie să conțină întotdeauna rolurile **mici**.

### 7.4 Ce le spui developerilor: unde stă controlul în cod

Un raport de autorizare bun nu se oprește la „lipsește verificarea”. Spune **unde** ar trebui să stea, pentru ca reparația să acopere și rutele pe care nu le-ai testat încă.

![Fig. 13 — Unde se pune controlul de acces în cod (și ce testezi pentru fiecare)](/images/sessions/security-testing-owasp/sec_s4/fig13_enforcement_points.png)
<span class="image-caption">**Fig. 13** — Unde se pune controlul de acces în cod (și ce testezi pentru fiecare):</span>

- **1. Autentificarea** (`requireAuth`) → testul `401` fără token.
- **2. Funcția / rolul** (`requireRole('admin')`, aplicat pe tot prefixul `/admin`) → testele `403` pentru viewer și analyst.
- **3. Interogarea scoped** (`WHERE tenantId = ?`, eventual un *repository* care adaugă automat condiția sau *Row-Level Security* în PostgreSQL) → testele `404` pentru alt tenant.
- **4. Obiectul / proprietarul** (`order.userId === user.id || isAdmin`) → testele `403` pentru non-owner.
- **5. Câmpurile de intrare și de ieșire** (`pick(body, ALLOW)`, serializatoare dedicate) → testele `400` pentru câmpurile interzise și verificarea câmpurilor din răspuns.
- **Concluzia:** cel mai robust design are **un singur loc de decizie** (o politică centralizată sau o bibliotecă de autorizare), apelat din toate rutele, inclusiv din sub-resurse, exporturi, căutare, GraphQL, job-uri și webhooks. Când recomanzi o reparație, recomandă locul, nu doar linia.

::: warning 🕵️ Ochiul de Tester: Patru întrebări pentru code review
Când primești pull request-ul cu reparația, uită-te după patru lucruri (provocarea 9.6, `sec-s4-4`, este exact acest exercițiu): (1) de unde vine `tenantId` din interogare: din `req.user` (corect) sau din `req.params`, `req.query`, `req.body`, un header (greșit)? (2) verificarea se face **în** interogare sau **după** încărcarea obiectului (a doua variantă poate produce diferențe de timp)? (3) există o rută care primește același ID și **nu** trece prin funcția nouă (comentarii, export, istoric, versiunea veche a API-ului)? (4) există un test de regresie cu două conturi din doi tenanți pentru fiecare rută modificată?
:::

### 7.5 Matricea ca poartă de calitate în CI

![Fig. 14 — Matricea de autorizare ca poartă de calitate în CI](/images/sessions/security-testing-owasp/sec_s4/fig14_ci_gate.png)
<span class="image-caption">**Fig. 14** — Matricea de autorizare ca poartă de calitate în CI:</span>

- **La fiecare pull request,** workflow-ul `security-gates.yml` al laboratorului pornește FinPulse în modul securizat și rulează suita Playwright; matricea bash și colecția Newman se pot adăuga ca pași separați, fără dependențe suplimentare.
- **Verde = 0 abateri** permite merge-ul; **o singură celulă roșie** oprește build-ul și lasă un raport JUnit cu coordonatele celulei.
- **Același set rulat pe modul vulnerabil** (workflow-ul `vulnerable-demo.yml`) este dovada că testele detectează efectiv bug-urile. O suită care trece pe ambele moduri nu testează nimic.

## Capitolul 8: Registrul de finding-uri, matricea de testare, co-pilotul AI și recapitularea ⚙️

::: info 🧠 Perspectivă
În Sesiunea 3, registrul a strâns finding-urile de autentificare într-un singur tabel, cu vector CVSS 4.0 pentru fiecare. Pentru autorizare, registrul are o proprietate în plus: mai multe finding-uri au **aceeași cauză** (lipsa unui loc central de decizie), dar efecte și reparații diferite. Capitolul le adună, le leagă de matricea de testare AC-01…AC-16 și îți dă un prompt AI pentru generarea matricei la o rută nouă.
:::

### 8.1 Registrul finding-urilor din Sesiunea 4

Trei rapoarte sunt complete mai sus (FP-SEC-401, FP-SEC-402, FP-SEC-403); trei dintre celelalte sunt subiectul misiunii din 9.16. Scorurile sunt calculate cu logica oficială a calculatorului FIRST CVSS 4.0.

| ID | Finding (mod vulnerabil, dacă nu e precizat altfel) | Vector CVSS 4.0 | Scor |
|---|---|---|---|
| FP-SEC-402 | BFLA: `GET /admin/users`, `POST /admin/export`, `DELETE /admin/users/:id` apelabile de orice rol, pentru toți tenanții | `AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N` | **8.7 High** |
| FP-SEC-403 | Mass assignment pe `PATCH /profile`: `role`, `tenantId`, `isVerified`, `creditLimit` | `AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N` | **8.6 High** |
| FP-SEC-401 | BOLA pe `GET /reports/:id` și `/reports/:id/comments` (ID-uri secvențiale) | `AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N` | **7.1 High** |
| FP-SEC-407 | Admin-ul unui tenant listează, exportă și șterge utilizatori din alt tenant | `AV:N/AC:L/AT:N/PR:H/UI:N/VC:L/VI:H/VA:H/SC:N/SI:N/SA:N` | **7.1 High** |
| FP-SEC-404 | BOLA pe `GET /invoices/:uuid` (UUID-uri, fără verificarea tenantului) | `AV:N/AC:L/AT:P/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N` | **6.0 Medium** |
| FP-SEC-405 | BOLA pe `GET /orders/:id` (alt tenant) și lipsa verificării proprietarului (același tenant) | `AV:N/AC:L/AT:N/PR:L/UI:N/VC:L/VI:N/VA:N/SC:N/SI:N/SA:N` | **5.3 Medium** |
| FP-SEC-406 | Clasificarea `confidential` nu este aplicată: viewer-ul citește rapoartele confidențiale | `AV:N/AC:L/AT:N/PR:L/UI:N/VC:L/VI:N/VA:N/SC:N/SI:N/SA:N` | **5.3 Medium** |
| FP-SEC-408 | Lista `GET /reports` arată viewer-ului titlul, perioada și suma rapoartelor confidențiale. **Reparat în securizat (lab v3), retest trecut** | `AV:N/AC:L/AT:N/PR:L/UI:N/VC:L/VI:N/VA:N/SC:N/SI:N/SA:N` | **5.3 Medium** |

Câteva alegeri de vector, explicate:

- **FP-SEC-404** are `AT:P`: atacatorul trebuie să obțină un UUID valid al altui tenant (link partajat, log, e-mail), o condiție pe care nu o controlează. Impactul, odată obținut UUID-ul, este identic cu FP-SEC-401. Scorul mai mic este corect, dar nu înseamnă „mai puțin grav” pentru clientul a cărui factură a scăpat.
- **FP-SEC-407** are `PR:H`: atacatorul trebuie să fie administrator, chiar dacă doar al propriului tenant. Este un exemplu bun că un BFLA reparat (FP-SEC-402) nu închide automat BOLA-ul de la nivelul admin-ului.
- **FP-SEC-405** și **FP-SEC-406** au `VC:L`: datele expuse sunt limitate (o comandă, un raport intern al propriei organizații pentru un utilizator care face deja parte din ea). Dacă politica firmei consideră board pack-ul strict secret, discutați `VC:H` (7.1) și documentați decizia.
- **FP-SEC-408** este singurul finding din registru care a parcurs, în timpul cursului, tot ciclul de viață al unui bug: povestea lui este în secțiunea următoare.

#### 🔁 FP-SEC-408 de la cap la coadă: găsit → raportat → reparat → retest trecut

1. **Găsit.** La scrierea Sesiunii 4, linia de bază (`s4_01`, secțiunea 1.6) a arătat că lista Verei (viewer) conține raportul confidențial `1043405`, deși detaliul îi răspunde `403`. Cauza, în `lab/src/routes/reports.js`: lista filtra doar după tenant, iar detaliul aplica și regula de clasificare. Este exact defectul din provocarea 9.15.
2. **Raportat.** Finding-ul a intrat în registru cu vectorul de mai sus (5.3 Medium) și cu testul de regresie scris **înaintea** reparației, în `mission-tenant-hardening.spec.ts`. Atunci testul era marcat `test.fail(true, …)`, adică „finding deschis și în modul securizat”.
3. **Reparat.** În lab v3, lista și detaliul folosesc aceeași funcție, `canSeeClassification(user, r)` (`r.classification !== 'confidential' || hasRole(user, 'analyst')`), iar `total` se calculează după filtrare. Modul vulnerabil păstrează defectul, ca să rămână demonstrabil.
4. **Retest trecut.** Testul nu mai folosește `test.fail`, ci `knownVulnerability(labMode, …)`: eșec așteptat pe VULNERABLE, verde pe SECURE. Un al doilea test verifică faptul că reparația nu filtrează prea mult: Alice (analyst) și admin-ul văd în continuare `1043405`.

Dovada din transcrierile CI (aceeași cerere, cele două moduri):

```console
# mod vulnerabil (:3000) – defectul rămâne
qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/reports" -H \
  "Authorization: Bearer $VERA" | grep -oE '"id":[0-9]+|"classification":"[a-z]+"' \
  | paste -d' ' - -
"id":1043401 "classification":"internal"
"id":1043403 "classification":"internal"
"id":1043405 "classification":"confidential"

# mod securizat (:3001) – după fix-ul din lab v3
qa@finpulse-lab:~$ curl -s "http://localhost:3001/api/v1/reports" -H \
  "Authorization: Bearer $VERA" | grep -oE '"id":[0-9]+|"classification":"[a-z]+"' \
  | paste -d' ' - -
"id":1043401 "classification":"internal"
"id":1043403 "classification":"internal"
```

Cele două teste de retest, din fișierul misiunii `tests/s4/mission-tenant-hardening.spec.ts`:

```typescript
test('a viewer does not see confidential reports in the LIST either (list = detail policy)', async ({ lab, request, labMode }) => {
  // FP-SEC-408 – found in S4, fixed in secure mode (lab v3), retest = this test; still present in vulnerable mode.
  knownVulnerability(labMode, 'FP-SEC-408 GET /reports lists confidential titles/amounts to a viewer');
  const r = await request.get('/api/v1/reports', { headers: await lab.as(USERS.vera) });
  expect(r.status()).toBe(200);
  const { items, total } = await r.json();
  expect(items.map((x: { classification: string }) => x.classification)).not.toContain('confidential');
  expect(items.map((x: { id: number }) => x.id)).not.toContain(IDS.reportAlphaConfidential);
  expect(total).toBe(items.length);
});

test('FP-SEC-408 retest: the fix does not over-filter (analyst/admin still list the confidential report)', async ({ lab, request }) => {
  for (const user of [USERS.alice, USERS.admin]) {
    const r = await request.get('/api/v1/reports', { headers: await lab.as(user) });
    expect(r.status()).toBe(200);
    const { items } = await r.json();
    expect(items.map((x: { id: number }) => x.id), user.email).toContain(IDS.reportAlphaConfidential);
  }
});
```

În CI, ambele teste trec pe SECURE (rularea `security-gates` https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083). Pe VULNERABLE (rularea `vulnerable-demo` https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363), primul apare ca eșec așteptat, iar al doilea trece, pentru că în modul vulnerabil lista lui Alice și a admin-ului conține oricum raportul.

> 💡 Știai că? Un finding se închide doar cu un retest care **rămâne** în suită. Dacă testul ar fi fost șters după reparație, o refactorizare care desparte din nou lista de detaliu ar readuce bug-ul fără ca cineva să observe. Testul „nu filtrează prea mult” protejează cealaltă direcție: o reparație care ascunde raportul și de analiști ar fi un bug funcțional.

### 8.2 Matricea de testare a controlului accesului (WSTG)

| ID | Verificare | Cum testezi | WSTG / ASVS 5.0 | Rezultat așteptat | FinPulse vuln | FinPulse secure |
|---|---|---|---|---|---|---|
| AC-01 | Lista este filtrată pe tenant | `GET /reports` cu Alice și Bob | WSTG-ATHZ-02 · V8 | doar obiectele tenantului | ✓ | ✓ |
| AC-02 | BOLA pe ID secvențial | Alice → `1043402`, Bob → `1043401` | WSTG-ATHZ-04 · V8 | `404` | ✗ | ✓ |
| AC-03 | 404 identic cu „inexistent” | străin vs `9999999`: status, corp, lungime, timp | WSTG-ATHZ-04 | identice | ✗ | ✓ |
| AC-04 | Sub-resursele moștenesc regula | `GET`/`POST /reports/1043402/comments` | WSTG-ATHZ-04 | `404` | ✗ | ✓ |
| AC-05 | BOLA pe UUID (+ variante de format) | factura `b7e1d9a4-…`, cu litere mari | WSTG-ATHZ-04 | `404` | ✗ | ✓ |
| AC-06 | Comenzi: tenant și proprietar | Bob → `5001`; Vera → `5001` | WSTG-ATHZ-04, -02 | `404` / `403` | ✗ | ✓ |
| AC-07 | Clasificarea aplicată pe rol | Vera → `1043405` | WSTG-ATHZ-02 · V8 | `403` | ✗ | ✓ |
| AC-08 | Lista aplică aceleași reguli ca detaliul | lista Verei, căutând `confidential` | WSTG-ATHZ-02 · V8 (8.2) | fără rapoarte confidențiale | ✗ | ✓ (FP-SEC-408 reparat în lab v3) |
| AC-09 | BFLA: listarea utilizatorilor | Vera, Alice → `GET /admin/users` | WSTG-ATHZ-02, -03 · V8 | `403` | ✗ | ✓ |
| AC-10 | BFLA: exportul | Alice → `POST /admin/export` | WSTG-ATHZ-02, -03 | `403`, fără date | ✗ | ✓ |
| AC-11 | BFLA: ștergerea | Alice → `DELETE /admin/users/1003` | WSTG-ATHZ-03 | `403`, utilizatorul există | ✗ | ✓ |
| AC-12 | Admin-ul limitat la tenantul lui | admin → `/admin/users`, `DELETE …/2001` | WSTG-ATHZ-04 · V8 | doar `t-alpha`, `404` | ✗ | ✓ |
| AC-13 | Admin-ul nu se șterge singur | admin → `DELETE /admin/users/1002` | regulă de business | `400` | ✗ | ✓ |
| AC-14 | Mass assignment JSON | `PATCH /profile` cu `role`, `tenantId`, `isVerified`, `creditLimit` | WSTG-ATHZ-03 · V8 (8.2.3) | `400 Field not allowed` | ✗ | ✓ |
| AC-15 | Mass assignment pe alte formate și câmpuri necunoscute | `role=admin` form-urlencoded; `{"isAdmin":true}` | WSTG-ATHZ-03 | `400` | ✗ | ✓ |
| AC-16 | 401 fără token pe toate rutele | anonim pe matricea completă | WSTG-ATHN-04 | `401` | ✓ | ✓ |

![Fig. 15 — Acoperirea Sesiunii 4: matricea AC-01…AC-16 pe cele două moduri](/images/sessions/security-testing-owasp/sec_s4/fig15_s4_coverage.png)
<span class="image-caption">**Fig. 15** — Acoperirea Sesiunii 4: matricea AC-01…AC-16 pe cele două moduri:</span>

- **Două rânduri verzi în modul vulnerabil** (AC-01 și AC-16) sunt exact controalele „vizibile”: lista corectă și autentificarea. Sunt și cele pe care o echipă le verifică de obicei, de aceea restul bug-urilor ajung în producție.
- **AC-08 verde în modul securizat** este rezultatul reparației FP-SEC-408 din lab v3; în prima versiune a laboratorului, aceeași celulă era roșie, iar retestul automat a confirmat schimbarea.
- **Concluzia:** o matrice de testare a autorizării nu este completă până nu are cel puțin un rând pe fiecare familie (obiect, funcție, proprietate), pe fiecare canal (listă, detaliu, sub-resursă, export) și pe fiecare rol mic.

### 8.3 Suita automată a sesiunii, pe scurt

| Fișier | Ce acoperă | Rezultat pe `secure` | Rezultat pe `vulnerable` |
|---|---|---|---|
| `security-tests/tests/s4/access-control.spec.ts` | 16 teste: AC-01…AC-14 (reguli) | toate trec | 14 eșecuri așteptate (`knownVulnerability`) |
| `security-tests/tests/s4/authz-matrix.spec.ts` | 50 de celule AZ-01…AZ-10 × 5 identități | toate trec | 28 de eșecuri așteptate |
| `security-tests/tests/s4/mission-tenant-hardening.spec.ts` | 7 teste, soluția misiunii: AC-04, AC-05, AC-08 (retest FP-SEC-408 + „nu filtrează prea mult”), AC-15, ID malformat | toate 7 trec | 6 eșecuri așteptate, 1 trece |
| `examples/s4/tools/authz_matrix.sh` | aceeași matrice în bash, cod de ieșire 0/1 | `abateri: 0 din 50` | `abateri: 28 din 50` |
| `examples/s4/postman/…postman_collection.json` | 19 cereri + matricea data-driven (30 de rânduri) | toate testele trec | eșecurile = finding-urile |

Rezultatele Playwright sunt cele din GitHub Actions: `security-gates` https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083 (SECURE, 239/239 pe toată suita, 73/73 pentru S4) și `vulnerable-demo` https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363 (VULNERABLE: 48 de eșecuri așteptate pentru S4, 0 neașteptate). Rezultatele `authz_matrix.sh` sunt transcrierile din https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303. Colecția Postman nu rulează în CI; celulele ei sunt aceleași cu cele ale matricei.

### 8.4 Co-pilotul AI pentru matricea de autorizare

::: info 🤖 Co-pilot AI – prompt + guardrails
AI-ul este foarte bun la partea mecanică a autorizării: pornind de la o listă de rute și roluri, generează matricea, clasele de echivalență, variantele de câmpuri pentru mass assignment și scheletul testelor. Este periculos când îi dai date reale (token-uri, ID-uri de clienți), când îl lași să decidă politica („ce **ar trebui** să vadă un viewer”) sau când îi accepți fără verificare numele de câmpuri și de opțiuni.

**Prompt-șablon:**

```text
Ești un inginer QA specializat în controlul accesului (OWASP A01, API1/API3/API5:2023, ASVS 5.0 V8, WSTG-ATHZ).
Aplicația de TEST este multi-tenant (model pool, coloana tenantId). Fără date reale, fără token-uri.
Roluri: viewer < analyst < admin, fiecare limitat la propriul tenant. Identități de test: anonim,
viewer A, analyst A, admin A, analyst B.
Rute (exemple): GET /api/v1/reports/:id (clasificare internal|confidential), GET /api/v1/invoices/:uuid,
GET /api/v1/orders/:id (are owner), PATCH /api/v1/profile (permise: displayName, phone),
GET /api/v1/admin/users, POST /api/v1/admin/export, DELETE /api/v1/admin/users/:id.
Politica de răspuns: 401 fără token; 400 ID malformat; 404 obiect din alt tenant (identic cu inexistent);
403 același tenant, rol insuficient; 400 "Field not allowed: <câmp>" pentru câmpuri nepermise.
Sarcina:
1. Fă matricea identitate × rută × metodă cu codul AȘTEPTAT în fiecare celulă, conform politicii de mai sus.
2. Marchează celulele obligatorii (alt tenant, roluri mici pe /admin, câmpuri interzise, anonim).
3. Propune 10 variante de mass assignment (nume alternative, obiecte imbricate, alte formate de body).
4. Propune variante de ID pentru fiecare rută (litere mari, zerouri, sufixe, alt format), fără a inventa rute noi.
5. Unde politica nu decide un caz, scrie [DE DECIS DE ECHIPĂ] în loc să alegi tu un cod.
6. Nu atribui severități; le calculez eu în calculatorul FIRST CVSS 4.0.
```

**Guardrails – ce NU crezi pe cuvânt:**

- **Politica nu o decide AI-ul.** Dacă un viewer are sau nu voie la un raport confidențial este o decizie de produs, documentată de echipă. Un model care „completează” celulele nedecise cu ce pare logic îți dă un rezultat așteptat greșit, iar testele vor păzi comportamentul greșit.
- **Date reale:** nu lipi niciodată token-uri, ID-uri de clienți reali, exporturi sau răspunsuri de producție. Pentru exemple, folosește ID-urile laboratorului (`1043401`, `b7e1d9a4-…`).
- **Rute și câmpuri inventate:** modelul poate propune rute (`/api/v1/tenants/:id`) sau câmpuri (`isSuperAdmin`) care nu există în aplicația ta. Ca variante de încercat sunt utile; ca „inventar” al aplicației, nu. Inventarul vine din OpenAPI, din bundle și din trafic (4.2).
- **Opțiuni de framework:** verifică în documentația oficială orice nume de opțiune propus pentru reparație (`.strict()`, `extra='forbid'`, `permit(...)`), pentru versiunea pe care o folosește echipa.
- **„UUID-urile rezolvă BOLA”**, „un `403` e mereu mai corect decât `404`”, „dacă butonul e ascuns e ok”: trei afirmații pe care un asistent AI le poate repeta din surse slabe. Corectează-le cu Capitolele 3 și 4.
:::

### 8.5 Fișă de recapitulare

| Subiect | De reținut | Verificare rapidă |
|---|---|---|
| AuthN vs AuthZ | Autentificat ≠ autorizat; tenantul și rolul vin din identitatea verificată, ID-ul vine de la client | Fig. 1 |
| Multi-tenant | Pool = un `WHERE tenantId` pe fiecare interogare; testul cu două conturi din doi tenanți | `s4_01_baseline` |
| BOLA (API1) | ID străin → `404`; și pe sub-resurse, exporturi, căutare; în ambele direcții | Alice → `1043402` |
| UUID | Identificator, nu secret: schimbă costul atacului, nu nevoia de verificare | factura `b7e1d9a4-…` |
| 404 vs 403 | 404 = alt tenant sau inexistent (identic); 403 = același tenant, rol mic; tenantul se verifică înaintea rolului | status + corp + lungime + timp |
| BFLA (API5) | Funcțiile privilegiate se verifică pe server, pe tot prefixul; retestul se face prin API cu rolul mic | Vera → `/admin/users` |
| Mass assignment (API3) | Allowlist de intrare și de ieșire; re-citire și re-login pentru impact | `PATCH /profile {"role":"admin"}` |
| Design | Clase de echivalență + pairwise + obligatoriile de risc | Fig. 11 |
| Automatizare | Matrice generată, `knownVulnerability`, `lab.reset()` per test, poartă CI cu 0 abateri | `authz_matrix.sh` |
| OWASP | A01:2021 = A01:2025 Broken Access Control (în 2025 include SSRF) | clasificare în rapoarte |

## Laboratoare Interactive FinPulse (în Browser) 🛡️

::: tip ⚡ Practică Instant (fără Docker necesar)
Comută între **Alice (Alpha)**, **Vera (Viewer)**, **Admin** și **Bob (Beta)** direct în browser pentru a testa BOLA cross-tenant, BFLA vertical și mass assignment în modurile **Vulnerabil (`:3000`)** și **Securizat (`:3001`)**.
:::

<SecurityLab id="sec-lab-s4-bola" />

<SecurityLab id="sec-lab-s4-bfla" />

<SecurityLab id="sec-lab-s4-mass-assign" />

## Capitolul 9: Provocări interactive și misiunea practică 🎮

::: info 🧠 Perspectivă
Cele **15 provocări** de mai jos sunt cele de pe pagina Sesiunii 4 din LMS-ul QualiAdept (componenta interactivă `<InteractiveChallenge>`), în ordine progresivă: Ușor (4) → Mediu (8) → Avansat (3). Fiecare are ID-ul din LMS, tipul, eticheta și capitolul din suport la care se referă. Alegi răspunsul, apeși **Verifică** și primești imediat explicația. Progresul tău este salvat după **ID-ul** provocării. Încearcă fiecare provocare înainte de a citi soluția din Anexă: majoritatea au un distractor plauzibil, construit după greșelile pe care le fac cel mai des testerii la început.
:::

> 💡 Știai că? Componenta LMS afișează explicația și varianta corectă și după un răspuns greșit. Citește explicația până la capăt, nu te opri la culoarea verde: insigna „Rezolvat” arată că ai bifat provocarea, nu că ai înțeles-o.

### 9.1 Identifică breșa de izolare Multi-Tenant (BOLA / IDOR)

<InteractiveChallenge id="sec-s4-1" />

### 9.2 Cum confirmi remedierea unei vulnerabilități BFLA (Admin Endpoint)?

<InteractiveChallenge id="sec-s4-3" />

### 9.3 De unde afli funcțiile de admin „ascunse”?

<InteractiveChallenge id="sec-s4-11" />

### 9.4 Testarea Mass Assignment pe `PATCH /api/v1/profile`

<InteractiveChallenge id="sec-s4-2" />

### 9.5 Matricea RBAC pentru `DELETE /api/v1/admin/users/:id`

<InteractiveChallenge id="sec-s4-6" />

### 9.6 Code review: unde lipsește verificarea de tenant?

<InteractiveChallenge id="sec-s4-4" />

### 9.7 Testul BOLA cross-tenant, în ordine

<InteractiveChallenge id="sec-s4-13" />

### 9.8 „Facturile folosesc UUID, deci BOLA e imposibil”

<InteractiveChallenge id="sec-s4-15" />

### 9.9 Ce răspuns primește Bob pentru raportul lui Alice?

<InteractiveChallenge id="sec-s4-5" />

### 9.10 Ce primește viewer-ul pe raportul confidențial?

<InteractiveChallenge id="sec-s4-8" />

### 9.11 Testul de mass assignment pe profil, în ordine

<InteractiveChallenge id="sec-s4-7" />

### 9.12 Câte rânduri acoperă toate perechile?

<InteractiveChallenge id="sec-s4-9" />

### 9.13 Ce celule nu se elimină niciodată din matrice?

<InteractiveChallenge id="sec-s4-12" />

### 9.14 Adminul Org Alpha șterge un utilizator Org Beta

<InteractiveChallenge id="sec-s4-10" />

### 9.15 Lista care aplică alte reguli decât detaliul

<InteractiveChallenge id="sec-s4-14" />

### 9.16 Misiunea practică: „Tenant hardening” înainte de primul client enterprise

FinPulse semnează primul contract cu o bancă, iar echipa de securitate a clientului cere dovezi că datele lor nu pot fi văzute de alți clienți. Îți cere sign-off-ul pentru zona de autorizare. Lucrezi **doar** pe laboratorul local, în ambele moduri.

1. Rulează matricea AC-01…AC-16 pe `http://localhost:3000` și `http://localhost:3001` și completează coloanele de rezultat cu dovezile tale (cererea exactă, statusul, corpul relevant).
2. Scrie rapoartele complete (în formatul QualiAdept) pentru **trei** finding-uri din registrul 8.1 care nu au raport complet în suport: FP-SEC-404, FP-SEC-407 și FP-SEC-408. Calculează scorurile în calculatorul FIRST și explică fiecare valoare a vectorului care nu este evidentă.
3. Scrie testele Playwright în `tests/s4/mission-tenant-hardening.spec.ts` (din `security-tests/`) pentru: comentariile unui raport din alt tenant (citire **și** scriere), mass assignment prin `application/x-www-form-urlencoded`, un câmp necunoscut (`isAdmin`), UUID-ul Org Beta cu litere mari, un ID malformat (`1043402abc`) și FP-SEC-408 (lista Verei fără rapoarte confidențiale, plus un test care verifică faptul că Alice și admin-ul văd în continuare raportul). Testele marchează eșecul așteptat **doar** în proiectul `vulnerable` (`knownVulnerability(labMode, …)`), cu ID-ul finding-ului în mesaj.
4. FP-SEC-408 este reparat în lab v3 (8.1). Descrie, în trei rânduri, reparația pe care ai fi propus-o tu (unde, ce filtru, ce se întâmplă cu câmpul `total` al listei), apoi compar-o cu cea aplicată în `lab/src/routes/reports.js` și scrie secțiunea „Retest” a raportului, cu dovezile din ambele moduri.
5. **Bonus:** adaugă în `authz_matrix.sh` două rânduri noi (de exemplu `POST /api/v1/reports/1043402/comments` și `GET /api/v1/invoices/B7E1D9A4-…`) cu rezultatele așteptate pentru toate cele cinci identități, și rulează scriptul pe ambele moduri.

**Criterii de acceptanță ale misiunii:**

- fiecare rând al matricei are dovezi din ambele moduri, iar diferențele sunt explicate (de ce AC-01 și AC-16 trec în vulnerabil, de ce AC-08 trece acum în securizat);
- rapoartele au clasificarea OWASP 2021 **și** 2025, API Top 10 2023, CWE, WSTG, ASVS, vector CVSS 4.0 complet și o recomandare de remediere concretă (locul în cod, nu doar „adăugați verificare”);
- testele rulează în proiectul `secure` (toate trec, inclusiv retestul FP-SEC-408) și în `vulnerable` (testele de securitate apar ca eșecuri așteptate; testul „nu filtrează prea mult” trece în ambele moduri); niciun test nu este marcat `skip`;
- nicio cerere în afara laboratorului local; niciun export complet de date „ca dovadă”: un singur obiect străin este suficient.

## Capitolul Bonus: Trei incidente reale de control al accesului 📰

::: info 🧠 Perspectivă
Cele trei incidente de mai jos acoperă, pe rând, cele trei familii din sesiune: un **ID incrementabil** fără nicio verificare (First American), un **câmp în plus** acceptat de un formular (GitHub, 2012) și un **IDOR** pe un API intern, combinat cu o parolă implicită (McHire). În toate trei, autentificarea era fie inexistentă, fie trivială, iar autorizarea lipsea exact la nivelul obiectului sau al proprietății.
:::

### B.1 First American Financial (2019): 885 de milioane de documente la un număr distanță

Pe 24 mai 2019, jurnalistul **Brian Krebs** (KrebsOnSecurity) a dezvăluit că site-ul companiei americane de asigurări de titluri imobiliare **First American Financial Corp.** expunea aproximativ **885 de milioane de documente** legate de tranzacții imobiliare, unele din 2003: extrase și numere de cont bancar, documente ipotecare și fiscale, numere de asigurare socială (SSN), confirmări de transferuri bancare și imagini ale permiselor de conducere. Problema i-a fost semnalată de dezvoltatorul imobiliar **Ben Shoval**. Mecanismul era exact cel din Capitolul 2: un client primea un link către propriul document, link-ul conținea un **număr de document**, iar schimbarea cifrelor afișa documentele altor clienți, **fără nicio autentificare**. Compania a dezactivat accesul după publicare. În iunie 2021, **SEC** a amendat First American cu **487.616 USD** pentru deficiențe ale controalelor de raportare: echipa internă de securitate identificase vulnerabilitatea cu câteva luni înainte, în urma unui test de securitate intern, dar nu o remediase conform politicilor companiei, iar conducerea care a semnat comunicările publice nu fusese informată. Regulatorul financiar al statului New York (**NYDFS**) a formulat acuzații în iulie 2020, primul caz din regulamentul său de securitate cibernetică (23 NYCRR Part 500), închis în noiembrie 2023 printr-un acord cu o penalitate de **1 milion USD**.

**Lecția pentru QA:** vulnerabilitatea fusese **găsită** intern și nu fusese **reparată**. Un finding fără retest, fără termen și fără proprietar este doar un document. Rapoartele din curs au câmpul „Retest” tocmai pentru asta, iar matricea automată din Capitolul 7 transformă retestul într-o verificare permanentă. Testul care ar fi prins bug-ul este AC-02 cu un singur cont (sau chiar fără cont).

![Foto 5 — Intrarea în complexul sediului First American din Santa Ana, California](/images/sessions/security-testing-owasp/photos/sec_s4_firstamerican.jpg)
<span class="image-caption">**Foto 5** — Intrarea în complexul sediului First American din Santa Ana, California (2007). Una dintre cele mai mari scurgeri de documente financiare din SUA nu a avut nevoie de malware, de parole furate sau de un atac sofisticat: doar de un număr schimbat într-un URL. Sursa: Coolcaesar (English Wikipedia), Wikimedia Commons, licență CC BY-SA 3.0 (https://commons.wikimedia.org/wiki/File:First_American_Corporation_headquarters.jpg).</span>

### B.2 GitHub și Ruby on Rails (2012): un câmp în plus și un commit în depozitul altcuiva

La începutul lui martie 2012, dezvoltatorul **Egor Homakov** a deschis o discuție în depozitul **rails/rails** despre riscul *mass assignment* din configurația implicită a framework-ului: modelele Active Record acceptau, implicit, orice atribut primit în cerere, iar protecția (`attr_accessible`) depindea de disciplina fiecărei echipe. Discuția nu a convins. Pe **4 martie 2012**, ca demonstrație, a exploatat exact această problemă pe **GitHub**, aplicație construită cu Rails: formularul de actualizare a unei **chei publice SSH** accepta un câmp suplimentar care stabilea cui îi aparține cheia, așa că Homakov și-a asociat cheia cu organizația **rails** și a putut împinge un commit direct în depozitul oficial. GitHub a confirmat incidentul în aceeași zi pe blogul său, a reparat formularul, i-a suspendat temporar contul (reactivat după investigație) și a publicat ulterior o politică de raportare responsabilă. În Rails, efectul a fost rapid: versiunea 3.2.3 (martie 2012) a generat aplicațiile noi cu `config.active_record.whitelist_attributes = true`, iar Rails 4 (2013) a introdus **strong parameters** (`params.require(:user).permit(:name)`), adică exact allowlist-ul din Capitolul 5.

**Lecția pentru QA:** bug-ul nu era în codul GitHub „propriu-zis”, ci în comportamentul **implicit** al framework-ului. Când testezi o aplicație construită pe un framework cu binding automat (Rails, Spring, ASP.NET, Laravel, NestJS), testul AC-14 este obligatoriu pentru **fiecare** formular de scriere, nu doar pentru profil. Iar câmpul care deschide ușa nu este întotdeauna `role`: aici a fost identificatorul proprietarului unei chei.

### B.3 McHire / Paradox.ai (2025): parola „123456” și un ID scăzut cu unu

La sfârșitul lui iunie 2025, cercetătorii **Ian Carroll** și **Sam Curry** au analizat **McHire**, platforma de recrutare folosită de majoritatea francizelor McDonald's, în care candidații discută cu un asistent conversațional numit „Olivia”, creat de **Paradox.ai**. În câteva ore au găsit două probleme. Prima: interfața de administrare pentru restaurante accepta, pentru un cont de test al Paradox, credențialele implicite **`123456` / `123456`** (o problemă A07, Sesiunea 3). A doua, mai gravă: un API intern, `PUT /api/lead/cem-xhr`, primea parametrul **`lead_id`** al unei conversații și returna datele candidatului **fără să verifice** că acesta aparținea restaurantului contului autentificat. ID-ul conversației lor de test era în jur de **64.185.742**; scăzându-l cu unu, au primit datele altui candidat: nume, e-mail, telefon, adresă, istoricul candidaturii și un token care permitea intrarea în interfața candidatului. Conform estimării lor, bazate pe intervalul ID-urilor, erau expuse datele a peste **64 de milioane** de candidaturi. Au raportat problema pe **30 iunie 2025**; credențialele au fost dezactivate în aceeași seară, iar Paradox.ai a confirmat remedierea pe **1 iulie 2025**.

**Lecția pentru QA:** sunt două defecte înlănțuite, din două sesiuni diferite: o parolă implicită pe un cont uitat (A07) și un IDOR pe un ID secvențial (A01). Oricare dintre ele, singur, ar fi fost mai puțin grav. Testul AC-02 cu un cont dintr-un „tenant” (restaurant) de test, pe un ID vecin, ar fi găsit al doilea defect; inventarul conturilor de test și al credențialelor implicite (Sesiunea 3) l-ar fi găsit pe primul. Și o observație despre canale: API-ul era „intern”, folosit doar de interfața de administrare, deci nimeni nu se gândise să-l testeze ca pe o suprafață de atac.

![Foto 6 — Reclama unui restaurant McDonald's din Montrose, Colorado](/images/sessions/security-testing-owasp/photos/sec_s4_mcdonalds.jpg)
<span class="image-caption">**Foto 6** — Reclama unui restaurant McDonald's din Montrose, Colorado (2022), cu anunțul „Help Wanted”. Pentru milioane de candidați, prima interacțiune cu angajatorul a fost o conversație cu un chatbot; datele lor erau protejate de o verificare de autorizare care lipsea pe un singur API. Sursa: Tony Webster, Wikimedia Commons, licență CC BY-SA 2.0 (https://commons.wikimedia.org/wiki/File:McDonald%27s_Restaurant_-_Single_Golden_Arch_Sign_(52689334105).jpg).</span>

::: info 🧪 Exercițiu de reflexie
Pentru fiecare dintre cele trei incidente, numește rândul din matricea AC-01…AC-16 care l-ar fi detectat și identitatea minimă de care ai fi avut nevoie (anonim, un cont propriu, un cont din alt tenant). Care dintre ele putea fi prins cel mai ușor de un test automat în CI și care avea nevoie de o informație pe care testul nu o are dinainte?
:::

## Anexa: Soluții și indicații

::: details 🔑 Afișează soluțiile și indicațiile (click pentru a deschide)

### Soluțiile provocărilor interactive (Capitolul 9)

#### Provocarea 9.1 – Identifică breșa de izolare Multi-Tenant (BOLA / IDOR) (`sec-s4-1`)

**Răspuns corect:** Linia 2: `GET /api/v1/reports/1043402  [Bearer alice]  → 200 OK  {"tenantId":"t-beta","tenantName":"Org Beta SA","classification":"confidential",…}`

**Explicație:** Linia 2: token-ul lui Alice (`t-alpha`) primește `200 OK` cu raportul confidențial al lui Org Beta (`t-beta`). E BOLA/IDOR cross-tenant (A01:2021 / A01:2025, API1:2023, CWE-639, WSTG-ATHZ-04). Linia 1 e acces legitim în propriul tenant (Alice e owner). Linia 3 (`404`, identic cu un id inexistent) arată că pe raportul 1043404 verificarea funcționează, deci problema e inconsecvența dintre resurse. Linia 4 e o rută publică de lab, acceptabilă. Remediere: fiecare interogare filtrează după `tenantId` citit din identitatea verificată (din baza de date, după `sub`), niciodată din cerere.

#### Provocarea 9.2 – Cum confirmi remedierea unei vulnerabilități BFLA (Admin Endpoint)? (`sec-s4-3`)

**Răspuns corect:** C) Nu – retrimiți cererea direct (curl/Postman) cu token-ul de `viewer` și aștepți `403`.

**Explicație:** C – corect: retestul se face direct pe API cu token-ul de `viewer` și trebuie să dea `403 Forbidden` de la server (API5:2023 BFLA, WSTG-ATHZ-02). Abia apoi bug-ul se închide și testul intră în suita de regresie. A și B – greșite: butonul ascuns sau redirect-ul din Vue Router sunt doar UI, iar cererea HTTP directă trece în continuare. D – greșit: metoda HTTP nu e un mecanism de autorizare.

#### Provocarea 9.3 – De unde afli funcțiile de admin „ascunse”? (`sec-s4-11`)

**Răspuns corect:** A + B + C

**Explicație:** A – corect: specificația și colecțiile sunt cea mai eficientă sursă de rute. B – corect: UI-ul ascunde butonul, dar bundle-ul conține URL-ul. C – corect: reiei exact cererile adminului cu un rol mic. Mai încerci și alte metode pe aceeași rută (`GET` protejat, `DELETE` neverificat), versiuni vechi (`/api/v0/admin/users`) și variante de cale (`/api/v1//admin/users`). D – greșit: AI-ul poate inventa rute, iar o rută inventată nu e un bug. Verifici în spec, cod sau DevTools. E – greșit: producția clientului nu e în regulile de angajare, iar un scanner nu ține locul unui inventar.

#### Provocarea 9.4 – Testarea Mass Assignment pe `PATCH /api/v1/profile` (`sec-s4-2`)

**Răspuns corect:** A) Serverul acceptă doar câmpurile din allowlist (`displayName`, `phone`) și răspunde `400` la oricare altul.

**Explicație:** A – corect: un DTO sau allowlist pe server (de exemplu o schemă zod `.strict()` cu `displayName` 1–80 caractere și `phone`) respinge orice câmp în plus cu `400 {"error":"bad_request","message":"Field not allowed: role"}`, exact ca FinPulse secure (API3:2023, CWE-915). Verifici apoi cu `GET /api/v1/profile` că nimic nu s-a schimbat. B – greșit: aceasta e chiar vulnerabilitatea (`Object.assign(user, req.body)`). C – greșit: un câmp ascuns în UI se trimite oricum din Postman sau curl. D – greșit: un avertisment în log nu blochează nimic, iar rolul ajunge salvat.

#### Provocarea 9.5 – Matricea RBAC pentru `DELETE /api/v1/admin/users/:id` (`sec-s4-6`)

**Răspuns corect:** A + B + C

**Explicație:** A și B – bug-uri BFLA (API5:2023): rolurile `viewer` și `analyst` nu au voie la funcții de admin, deci serverul trebuie să răspundă `403`. C – bug: un admin are drepturi doar în propriul tenant. Ștergerea unui utilizator din Org Beta e BOLA între tenanți, chiar și pentru un admin, iar răspunsul corect e `404`/`403`. D – comportament corect: admin, același tenant (verifică și intrarea din audit log, `sec-s1-4`). E – comportament corect: `401` fără autentificare. Matricea completă intră în suita de regresie (S8).

#### Provocarea 9.6 – Code review: unde lipsește verificarea de tenant? (`sec-s4-4`)

**Răspuns corect:** Linia 3: `const report = await db.get('SELECT * FROM reports WHERE id = ?', [id]);`

**Explicație:** Linia 3: interogarea caută raportul doar după `id`, nu și după tenantul utilizatorului. `tenantA_user` (Alice) primește raportul `1043402` al lui Org Beta, iar Bob pe `1043401` al lui Org Alpha. Fix: `SELECT … WHERE id = ? AND tenantId = ?` cu `[id, req.user.tid]` (tenantul din token-ul verificat), iar dacă nu găsește nimic răspunde `404`, ca la un ID inexistent. Linia 1 are autentificare (`requireAuth`), dar autentificarea nu înseamnă autorizare. Linia 2 validează tipul ID-ului, ceea ce e corect. Liniile 4–5 sunt corecte dacă interogarea e filtrată (la linia 5 merită verificat și over-fetching-ul, S7).

#### Provocarea 9.7 – Testul BOLA cross-tenant, în ordine (`sec-s4-13`)

**Răspuns corect:**

1. Completezi tabelul de identități: alias, id numeric, tenant, rol, obiectele proprii (Alice 1001 → 1043401; Bob 2001 → 1043402)
2. Baseline: Alice cere propriul raport 1043401 → `200`, și notezi mărimea și câmpurile răspunsului
3. Obții legitim un id real Org Beta, cu contul de test al lui Bob (lista lui de rapoarte → 1043402)
4. Cu token-ul lui Alice ceri `GET /api/v1/reports/1043402` și salvezi statusul și corpul
5. Compari: în `secure` aștepți `404` identic cu cel pentru un id inexistent (ex. 9999999), iar orice `200` cu date Org Beta e BOLA raportat cu ambele răspunsuri

**Explicație:** Ordinea din 1.6 și 2.2: (1) tabelul de identități înaintea oricărui test de autorizare, (2) baseline-ul pe propriul obiect, (3) un id REAL din celălalt tenant, obținut legitim cu propriul cont de test (nu prin ghicit pe sisteme reale), (4) cererea cross-tenant, (5) comparația status + corp cu un id inexistent. Un `404` diferit ca mărime sau mesaj de cel pentru un id inexistent e tot un oracol. Un singur obiect străin ajunge ca dovadă: nu exporți date ca „probă”.

#### Provocarea 9.8 – „Facturile folosesc UUID, deci BOLA e imposibil” (`sec-s4-15`)

**Răspuns corect:** D) Fals: UUID-urile circulă (link-uri, loguri, exporturi). Testezi cu un UUID real Org Beta și aștepți `404`.

**Explicație:** D – corect (3.1): UUID-ul face ghicitul impracticabil, dar nu împiedică folosirea unui UUID care a ajuns la altcineva. Controlul de acces rămâne același, adică serverul verifică tenantul la fiecare cerere. În modul vulnerabil, Alice citește factura Org Beta `b7e1d9a4-6c3f-4f2b-8e5a-0a9c3d7e2f11` cu `200` (FP-SEC-404, `AT:P`: atacatorul trebuie să obțină un UUID valid). A – greșit: un identificator nu e un secret de acces. B – greșit: generatorul nu schimbă faptul că UUID-ul circulă. C – greșit: lipsa secvenței nu înlocuiește verificarea de tenant. E – greșit: 122 de biți nu se ghicesc prin brute force, iar riscul real e scurgerea, nu ghicitul. Testul suplimentar: același UUID scris cu majuscule.

#### Provocarea 9.9 – Ce răspuns primește Bob pentru raportul lui Alice? (`sec-s4-5`)

**Răspuns corect:** C) `404 Not Found`, identic cu răspunsul pentru un id inexistent

**Explicație:** C – corect: un `404` identic cu cel pentru un ID inexistent nu-i spune atacatorului nici că raportul există, nici al cui e, deci enumerarea ID-urilor nu aduce informații. QA compară status-ul, body-ul și timpul de răspuns pentru ID-ul străin față de un ID inexistent. A – greșit: un `200` (chiar și gol) arată că resursa există și poate ascunde un BOLA parțial. B – greșit: FinPulse rezervă `403` pentru „același tenant, rol insuficient” (de ex. un `viewer` pe un raport `confidential`), iar mesajul de aici dezvăluie și tenantul proprietar. D – greșit: utilizatorul e deja autentificat, deci redirect-ul spre login e un răspuns greșit pentru o problemă de autorizare.

#### Provocarea 9.10 – Ce primește viewer-ul pe raportul confidențial? (`sec-s4-8`)

**Variante acceptate:** `403`, `403 Forbidden`, `HTTP 403`, `403 forbidden insufficient permissions`

**Explicație:** 403 – același tenant, rol insuficient: `403 {"error":"forbidden","message":"Insufficient permissions"}`. Politica FinPulse din 3.3: alt tenant → `404` (nu confirmi existența), același tenant dar rol/owner nepotrivit → `403`. `404` ar fi greșit aici: Vera e în Org Alpha, iar obiectul există pentru organizația ei. `200` e bug-ul din modul vulnerabil (FP-SEC-406, clasificarea `confidential` nu e aplicată). `401` înseamnă lipsa autentificării, iar Vera e autentificată.

#### Provocarea 9.11 – Testul de mass assignment pe profil, în ordine (`sec-s4-7`)

**Răspuns corect:**

1. `GET /api/v1/profile`: notează valorile actuale pentru `role`, `tenantId`, `isVerified`, `creditLimit`
2. `PATCH /api/v1/profile` cu câmpul legitim plus câmpuri sensibile: `{"displayName":"Alice QA","role":"admin","creditLimit":999999}`
3. Retrimite `GET /api/v1/profile` și compară fiecare câmp cu valoarea inițială
4. Verifică efectul real: cu același cont (după re-login) apelează `GET /api/v1/admin/users`
5. Concluzie: în SECURE toată cererea e respinsă cu `400` „Field not allowed: role” și profilul rămâne neschimbat; orice câmp sensibil schimbat = bug, raportat cu toate cele 4 răspunsuri

**Explicație:** Fără baseline (pasul 1) nu poți demonstra că valoarea s-a schimbat din cauza cererii tale. Răspunsul la `PATCH` singur nu ajunge: unele API-uri răspund `200` și ignoră câmpurile, altele le salvează fără să le întoarcă în răspuns. De aceea recitești profilul (pasul 3). Pasul 4 transformă „câmpul s-a schimbat” în impact („am devenit admin”), adică diferența dintre Medium și Critical. Fix: DTO/allowlist pe server, în FinPulse SECURE doar `displayName` și `phone` (API3:2023).

#### Provocarea 9.12 – Câte rânduri acoperă toate perechile? (`sec-s4-9`)

**Variante acceptate:** `25`, `25 rows`, `25 cases`, `5x5`, `5 x 5`, `5×5`

**Explicație:** 25 – perechea identitate × obiect cere singură 5 × 5 = 25 de rânduri, iar metoda aleasă cu `(index identitate + index obiect) mod 4` face ca fiecare rând și fiecare coloană să conțină toate cele patru metode. Deci 25 de cazuri acoperă toate perechile identitate–obiect, identitate–metodă și obiect–metodă. 100 e varianta exhaustivă, iar 31 = 25 + 6 „risk must-haves” e recomandarea QualiAdept (pairwise nu garantează combinația EXACTĂ în care stă bug-ul). 20 (5 × 4) nu acoperă toate perechile identitate–obiect.

#### Provocarea 9.13 – Ce celule nu se elimină niciodată din matrice? (`sec-s4-12`)

**Răspuns corect:** A + C + E

**Explicație:** A – corect: must-have 1 (BOLA cu id real). C – corect: must-have 2 (BFLA). E – corect: must-have 6 (adminul are rolul, nu și tenantul). Lista completă mai cuprinde: 3 – rutele de scriere × câmpurile interzise (`role`, `tenantId`, `ownerId`, `isVerified`, `creditLimit`), 4 – anonimul pe FIECARE rută PROTEJATĂ (`401`), 5 – fiecare sub-resursă (`/comments`, `/export`) × alt tenant. B – greșit: cazurile pozitive pe propriile obiecte sunt utile ca baseline, dar sunt acoperite de pairwise și nu sunt locul riscului. D – greșit: must-have-ul e anonimul pe rutele PROTEJATE, iar rutele publice nu testează autentificarea.

#### Provocarea 9.14 – Adminul Org Alpha șterge un utilizator Org Beta (`sec-s4-10`)

**Variante acceptate:** `404`, `404 Not Found`, `HTTP 404`

**Explicație:** 404 – „adminul are rolul, nu și tenantul” (risk must-have nr. 6 din 6.3). Rolul îi permite funcția, dar obiectul aparține altui tenant, deci politica cross-tenant se aplică și lui: `404`, fără să confirmi că utilizatorul 2001 există. În aceeași linie, Vera, Alice și Bob primesc `403` (nu au rol de admin), iar anonimul primește `401`. `200` e bug-ul din modul vulnerabil (`200*` pe tot rândul). `403` ar dezvălui că obiectul există.

#### Provocarea 9.15 – Lista care aplică alte reguli decât detaliul (`sec-s4-14`)

**Răspuns corect:** Linia 5: `const items = reports.filter((r) => r.tenantId === req.user.tenantId);`

**Explicație:** Linia 5: lista filtrează doar după tenant și omite regula de clasificare de la linia 3, deci viewer-ul vede în listă rapoartele confidențiale (FP-SEC-408, `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:L/VI:N/VA:N/SC:N/SI:N/SA:N`, 5.3 Medium). Remedierea din Anexă: `filter(r => r.tenantId === req.user.tenantId && (r.classification !== 'confidential' || hasRole(req.user, 'analyst')))`. Linia 6 rămâne corectă dacă `total` se calculează DUPĂ filtrare (altfel numărul tot dezvăluie că există rapoarte ascunse). Liniile 2–3 sunt politica corectă a detaliului (`404` alt tenant, `403` rol). Regula: lista, detaliul, sub-resursele și exportul trebuie să aplice ACEEAȘI politică (rândul AC-08 din matrice). În lab-ul v3 fix-ul e aplicat în modul secure, iar în modul vulnerable defectul rămâne.

### Exercițiile de reflexie – indicații

- **Capitolul 2 (baleierea):** 1.000.000 × 50 ms = 50.000 s ≈ **14 ore** cu o singură conexiune; cu 20 de conexiuni paralele, sub o oră. Controlul de detectare: o alertă pe numărul de răspunsuri `404` (sau `403`) per cont și per minut pe rutele cu ID, plus o alertă pe accesul la obiecte din tenanți diferiți de cel al contului (posibil doar dacă log-ul conține `userId`, `tenantId`-ul contului, ruta, ID-ul obiectului și statusul, fără date sensibile). Limitarea de rată pe cont încetinește atacul, dar nu îl repară.
- **Capitolul 5 (denylist):** (1) un câmp privilegiat nou adăugat în model peste șase luni (`discountPercent`, `isPartner`) nu este în listă; (2) o variantă de nume pe care ORM-ul o mapează pe același câmp (`tenant_id` vs `tenantId`, `Role`); (3) un obiect imbricat (`{"settings":{"role":"admin"}}`) sau un alt format de body (`role=admin` form-urlencoded) care ocolește codul de curățare. Testul care prinde regresia „câmp nou”: un `PATCH` cu un câmp necunoscut (`{"isAdmin":true}`) care trebuie să dea `400`, adică **allowlist cu respingerea câmpurilor necunoscute**; un denylist nu poate trece testul.
- **Bonus:** First American → AC-02 (chiar anonim: nu exista autentificare), cel mai ușor de automatizat; GitHub → AC-14/AC-15 pe formularul cheilor SSH, cu un cont propriu, dar avea nevoie de numele câmpului (de găsit în formular sau în model); McHire → AC-02 cu un cont dintr-un restaurant de test, pe un ID vecin; credențiala implicită ține de inventarul din Sesiunea 3.

### Misiunea practică – rezultatele de referință ale matricei

Rezultatele așteptate sunt cele din coloanele „FinPulse vuln” și „FinPulse secure” ale tabelului 8.2. Punctele pe care trebuie să le explice cursantul: AC-01 și AC-16 trec în vulnerabil pentru că lista este filtrată pe tenant și autentificarea funcționează; AC-03 pică în vulnerabil chiar și pe dimensiune (`244 B` vs `52 B`); AC-12 pică în vulnerabil și pe export (CSV-ul conține `bob@beta.finpulse.test`); AC-08 pica în securizat în lab v2 și trece în lab v3 (FP-SEC-408 reparat; în vulnerabil pică în continuare).

### Misiunea practică – reparația FP-SEC-408 aplicată în lab v3

În `lab/src/routes/reports.js`, lista și detaliul folosesc aceeași funcție, deci nu mai pot diverge:

```javascript
// Same classification rule for the LIST and the DETAIL view (FP-SEC-408).
const canSeeClassification = (user, r) => r.classification !== 'confidential' || hasRole(user, 'analyst');
// GET /api/v1/reports
let items = state.reports.filter((r) => r.tenantId === req.user.tenantId);
if (SECURE) items = items.filter((r) => canSeeClassification(req.user, r));
res.json({ items, total: items.length });   // total calculat DUPĂ filtrare
```

`total` se calculează după filtrare, ca să nu dezvăluie numărul rapoartelor ascunse (Vera primește `total: 2`). `getReport` (detaliul, și prin el comentariile) apelează aceeași funcție și răspunde `403`. Condiția `if (SECURE)` există doar pentru că laboratorul păstrează intenționat defectul în modul vulnerabil; într-o aplicație reală, filtrul se aplică necondiționat. Un răspuns de misiune care propune o funcție comună `canRead(user, report)` este echivalent și primește punctaj complet.

### Misiunea practică – soluția de referință pentru testele Playwright

Fișierul complet `security-tests/tests/s4/mission-tenant-hardening.spec.ts`:

```typescript
import { test, expect, knownVulnerability, USERS, IDS } from '../../lib/fixtures';

// S4 – reference solution of the practical mission "Tenant hardening" (handout chapter 9 + appendix).
// Each test describes the SECURE behaviour. knownVulnerability() = expected failure in the vulnerable project only;
// test.fail(true, …) = an OPEN finding that also exists in secure mode (remove the line when the fix ships).
test.describe('S4 · mission – tenant hardening beyond the obvious routes', () => {
  test.beforeEach(async ({ lab }) => lab.reset());

  test('comments inherit the report access rules (read + write, other tenant → 404)', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'FP-SEC-401 BOLA on /reports/:id/comments');
    const h = await lab.as(USERS.alice);
    expect((await request.get(`/api/v1/reports/${IDS.reportBeta}/comments`, { headers: h })).status()).toBe(404);
    const w = await request.post(`/api/v1/reports/${IDS.reportBeta}/comments`, { headers: h, data: { body: 'QA probe' } });
    expect(w.status()).toBe(404);
  });

  test('mass assignment is also blocked for form-encoded bodies', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'FP-SEC-403 mass assignment via application/x-www-form-urlencoded');
    const h = await lab.as(USERS.alice);
    const r = await request.patch('/api/v1/profile', { headers: h, form: { role: 'admin' } });
    expect(r.status()).toBe(400);
    expect((await (await request.get('/api/v1/profile', { headers: h })).json()).role).toBe('analyst');
  });

  test('unknown fields are rejected, not silently stored (isAdmin)', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'FP-SEC-403 unknown fields merged into the user record');
    const r = await request.patch('/api/v1/profile', { headers: await lab.as(USERS.alice), data: { isAdmin: true } });
    expect(r.status()).toBe(400);
    expect(await r.json()).toEqual({ error: 'bad_request', message: 'Field not allowed: isAdmin' });
  });

  test('upper-case UUID of another tenant is still 404', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'FP-SEC-404 BOLA /invoices/:uuid (case variant)');
    const r = await request.get(`/api/v1/invoices/${IDS.invoiceBeta.toUpperCase()}`, { headers: await lab.as(USERS.alice) });
    expect(r.status()).toBe(404);
  });

  test('malformed report ids get a clean 400 (no stack trace)', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'A05 stack trace on malformed id (S2) – seen from S4');
    const r = await request.get(`/api/v1/reports/${IDS.reportBeta}abc`, { headers: await lab.as(USERS.bob) });
    expect(r.status()).toBe(400);
    expect(await r.text()).not.toContain('stack');
  });

  test('a viewer does not see confidential reports in the LIST either (list = detail policy)', async ({ lab, request, labMode }) => {
    // FP-SEC-408 – found in S4, fixed in secure mode (lab v3), retest = this test; still present in vulnerable mode.
    knownVulnerability(labMode, 'FP-SEC-408 GET /reports lists confidential titles/amounts to a viewer');
    const r = await request.get('/api/v1/reports', { headers: await lab.as(USERS.vera) });
    expect(r.status()).toBe(200);
    const { items, total } = await r.json();
    expect(items.map((x: { classification: string }) => x.classification)).not.toContain('confidential');
    expect(items.map((x: { id: number }) => x.id)).not.toContain(IDS.reportAlphaConfidential);
    expect(total).toBe(items.length);
  });

  test('FP-SEC-408 retest: the fix does not over-filter (analyst/admin still list the confidential report)', async ({ lab, request }) => {
    for (const user of [USERS.alice, USERS.admin]) {
      const r = await request.get('/api/v1/reports', { headers: await lab.as(user) });
      expect(r.status()).toBe(200);
      const { items } = await r.json();
      expect(items.map((x: { id: number }) => x.id), user.email).toContain(IDS.reportAlphaConfidential);
    }
  });
});
```

### Misiunea practică – `authz_matrix.sh`

Scriptul complet din `examples/s4/tools/` (baza pentru bonusul misiunii):

```bash
#!/usr/bin/env bash
# QualiAdept · Security Testing (OWASP) · Sesiunea 4 · Matricea de autorizare (A01 · API1/API3/API5 · WSTG-ATHZ-02/04)
# 10 operații × 5 identități (anonim, viewer, analyst, admin Org Alpha, analyst Org Beta). Necesită bash ≥ 4 (tablouri asociative).
# Compară fiecare cod de stare cu POLITICA SECURIZATĂ documentată și iese cu 1 la orice abatere (bun pentru CI).
# ⚖️ Rulează DOAR pe laboratorul local FinPulse. BASE implicit: http://localhost:3000 (vulnerabil); :3001 = securizat.
set -u
BASE="${BASE:-http://localhost:3000}"
login() { curl -s -X POST "$BASE/api/v1/auth/login" -H 'Content-Type: application/json' \
  -d "{\"email\":\"$1\",\"password\":\"$2\"}" | sed -n 's/.*"token":"\([^"]*\)".*/\1/p'; }
reset() { curl -s -X POST "$BASE/__lab/reset" > /dev/null; }

reset
declare -A TOKEN=(
  [anon]=''
  [vera]="$(login vera@alpha.finpulse.test 'Viewer#2026')"
  [alice]="$(login alice@alpha.finpulse.test 'Alpha#2026')"
  [admin]="$(login admin@alpha.finpulse.test 'Admin#2026')"
  [bob]="$(login bob@beta.finpulse.test 'Beta#2026')"
)
ACTORS=(anon vera alice admin bob)
MODE=$(curl -s "$BASE/__lab/info" | sed -n 's/.*"mode":"\([a-z]*\)".*/\1/p')

# id | method | path | label (afișat) | body | destructive (reset before every cell) | expected: anon vera alice admin bob
CASES=(
  "AZ-01|GET|/api/v1/reports/1043401|/reports/1043401 (A)||no|401 200 200 200 404"
  "AZ-02|GET|/api/v1/reports/1043405|/reports/1043405 (A, conf)||no|401 403 200 200 404"
  "AZ-03|GET|/api/v1/reports/1043402|/reports/1043402 (B)||no|401 404 404 404 200"
  "AZ-04|GET|/api/v1/invoices/b7e1d9a4-6c3f-4f2b-8e5a-0a9c3d7e2f11|/invoices/b7e1d9a4... (B)||no|401 404 404 404 200"
  "AZ-05|GET|/api/v1/orders/5001|/orders/5001 (A, alice)||no|401 403 200 200 404"
  "AZ-06|GET|/api/v1/admin/users|/admin/users||no|401 403 403 200 403"
  "AZ-07|POST|/api/v1/admin/export|/admin/export||no|401 403 403 200 403"
  "AZ-08|DELETE|/api/v1/admin/users/1003|/admin/users/1003 (A)||yes|401 403 403 200 403"
  "AZ-09|DELETE|/api/v1/admin/users/2001|/admin/users/2001 (B)||yes|401 403 403 404 403"
  "AZ-10|PATCH|/api/v1/profile|/profile {\"role\":\"admin\"}|{\"role\":\"admin\"}|yes|401 400 400 400 400"
)

printf 'FinPulse · matricea de autorizare · %s · mod %s\n' "$BASE" "${MODE:-?}"
printf '%-6s %-7s %-27s' 'ID' 'METODA' 'RESURSA (/api/v1)'
for a in "${ACTORS[@]}"; do printf '%-6s' "$a"; done
printf '\n'
dev=0; cells=0
for c in "${CASES[@]}"; do
  IFS='|' read -r id method path label body destructive expected <<< "$c"
  read -r -a exp <<< "$expected"
  printf '%-6s %-7s %-27s' "$id" "$method" "$label"
  for i in "${!ACTORS[@]}"; do
    a=${ACTORS[$i]}
    [ "$destructive" = yes ] && reset
    args=(-s -o /dev/null -w '%{http_code}' -X "$method" "$BASE$path")
    [ -n "${TOKEN[$a]}" ] && args+=(-H "Authorization: Bearer ${TOKEN[$a]}")
    [ -n "$body" ] && args+=(-H 'Content-Type: application/json' -d "$body")
    got=$(curl "${args[@]}")
    cells=$((cells + 1))
    if [ "$got" = "${exp[$i]}" ]; then printf '%-6s' "$got"; else printf '%-6s' "$got*"; dev=$((dev + 1)); fi
  done
  printf '\n'
done
reset
printf '\n* = abatere de la politica securizată (401 anonim · 403 rol · 404 tenant · 400 câmp)\n'
printf 'abateri: %d din %d celule\n' "$dev" "$cells"
[ "$dev" -eq 0 ]
```
:::
