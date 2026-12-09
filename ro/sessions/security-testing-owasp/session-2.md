# Sesiunea 2: HTTP Forensics, Header-e de Securitate și Configurarea Mediilor

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/security-testing-owasp/session-2.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="https://github.com/gdatcu/qualiadept-security-testing-owasp" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>Laborator FinPulse pe GitHub</a>
</div>

În Sesiunea 1 ai construit harta: DFD-ul FinPulse, granițele de încredere și Matricea Suprafeței de Atac. Acum începi să o verifici, pornind de la stratul pe care îl vezi primul și pe care îl ignoră cei mai mulți testeri: **răspunsul HTTP în sine**. Înainte de a testa autentificarea sau logica de business, un QA senior se uită la ce trimite serverul „din oficiu”: header-e care lipsesc sau care spun prea mult, erori care afișează căi de fișiere și versiuni, o politică CORS care lasă orice site să citească datele utilizatorului, rute de diagnostic uitate deschise. Sunt printre cele mai rapide bug-uri de securitate pe care le poți găsi, de multe ori cu o singură comandă `curl`, și sunt exact categoria pe care OWASP a urcat-o în 2025 pe **locul 2**.

**La finalul acestei sesiuni vei putea:**

- să citești un schimb HTTP ca un investigator: linia de cerere, linia de stare, header-ele de cerere și de răspuns, corpul, și să știi ce unealtă folosești pentru fiecare (`curl`, DevTools, Postman, ZAP);
- să auditezi în 30 de secunde **header-ele de securitate** (CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, COOP) și să verifici nu doar prezența, ci și **valoarea** lor;
- să găsești **fingerprinting-ul** (`Server`, `X-Powered-By`, metoda `TRACE`, versiuni în `/metrics`) și să explici de ce contează;
- să provoci intenționat erori și să recunoști un **stack trace** sau un mesaj intern scăpat către client, față de un răspuns generic cu `correlationId`;
- să testezi **CORS** corect: cerere simplă, **preflight cu credențiale**, origine din allowlist, `Origin: null`, și să demonstrezi impactul într-un browser real;
- să verifici **rutele operaționale** (`/.env`, `/metrics`, `/actuator/*`, `/uploads/`) și **introspecția GraphQL**;
- să compari modul **vulnerabil** cu modul **securizat** al FinPulse și să scrii raportul și testul de regresie pentru fiecare problemă;
- să construiești un checklist de configurare pentru mediile de test, staging și producție.

::: danger ⚖️ Doar pe medii autorizate
Toate cererile din această sesiune merg **exclusiv** către laboratorul FinPulse local (`http://localhost:3000` vulnerabil, `http://localhost:3001` securizat). Chiar și un banal `curl -I` sau un inventar de rute este **recunoaștere** (*reconnaissance*) atunci când ținta nu îți aparține. Nu rula scripturile din sesiune pe site-uri reale, nici „doar ca să vezi ce header-e au”. Secretele din `/.env` și `/actuator/env` ale laboratorului sunt **false**, dar le tratăm ca pe unele reale: le mascăm în rapoarte și nu le copiem în afara laboratorului.
:::

> 💡 Știai că? În OWASP Top 10, configurarea greșită (*Security Misconfiguration*) este **A05 în ediția 2021** și a urcat pe **A02 în ediția 2025**, iar o parte din subiectul erorilor din Capitolul 5 se leagă de noua categorie **A10:2025 Mishandling of Exceptional Conditions**. Toate cererile marcate cu promptul `qa@finpulse-lab:~$` au fost rulate pe laboratorul FinPulse real, în ambele moduri, în pipeline-ul GitHub Actions al cursului; ieșirile sunt copiate din transcrieri, iar corpurile lungi sunt scurtate.

## Capitolul 1: Anatomia HTTP pentru tester 🔬

::: info 🧠 Perspectivă
În cursul de Testare Manuală (sesiunile despre API-uri) și în cursurile de automatizare ai lucrat cu HTTP ca **utilizator**: trimiteai o cerere, verificai codul `200` și câteva câmpuri din JSON. În cursul de Linux ai văzut `curl` și coduri de ieșire în CI. Acum privim același protocol ca un **investigator**: fiecare header este o mărturie despre cum este construit și configurat serverul, iar ce lipsește spune la fel de mult ca ce este prezent.
:::

### 1.1 O cerere și un răspuns, desfăcute în bucăți

Un schimb HTTP are patru părți în fiecare direcție. Le vei citi de sute de ori în acest curs:

![Fig. 1 — Anatomia unui schimb HTTP: ce citește un tester de securitate](/images/sessions/security-testing-owasp/sec_s2/fig01_http_anatomy.png)
<span class="image-caption">**Fig. 1** — Anatomia unui schimb HTTP: ce citește un tester de securitate:</span>

- **Linia de cerere** (*request line*): metoda, calea cu query string-ul și versiunea protocolului. Metodele neobișnuite (`OPTIONS`, `TRACE`, `PUT`) sunt și ele intrări de testat.
- **Header-ele cererii**: `Host`, `Authorization`, `Cookie`, `Origin`, `Content-Type`. Toate sunt controlate de client (Sesiunea 1, granița TB1).
- **Linia de stare** (*status line*): codul și textul. `2xx` succes, `3xx` redirecționare, `4xx` eroare a clientului (`400`, `401`, `403`, `404`, `405`, `413`, `415`, `429`), `5xx` eroare a serverului. Un `500` provocat de un input al tău este aproape întotdeauna un bug.
- **Header-ele răspunsului**: aici se află **header-ele de securitate** (instrucțiuni pentru browser), dar și cele care pot **divulga** informații (`Server`, `X-Powered-By`), cookie-urile (`Set-Cookie`) și politica CORS (`Access-Control-*`).
- **Corpul**: JSON, HTML sau text. La erori, aici apar stack trace-urile.
- **Concluzia:** cele mai multe probleme de configurare se văd în **header-ele răspunsului** și în **corpul erorilor**, fără niciun payload special.

### 1.2 Cele patru unelte și când folosești fiecare

| Unealtă | Punct forte | Folosire tipică în S2 |
|---|---|---|
| `curl` | Exact, repetabil, scriptabil, rulează și în CI | `-I` / `-i` pentru header-e, `-X OPTIONS` pentru preflight, inventarul rutelor |
| DevTools (Chrome, Edge, Firefox) | Vezi ce face **browserul** cu răspunsul: CSP, CORS, cookie-uri, erori în consolă | tab-ul *Network* → *Headers*, tab-ul *Console* pentru blocările CSP/CORS, *Application* → *Cookies* |
| Postman (gratuit) | Colecții, environment-uri, scripturi de verificare | regresie manuală pe 4 conturi, teste simple pe header-e în *Post-response* |
| OWASP ZAP (gratuit) | Proxy + scaner pasiv care semnalează automat header-ele lipsă | *baseline scan* (în Sesiunea 8, în CI) |

Burp Suite Community face aceleași lucruri ca un proxy; în curs ne bazăm pe unelte complet gratuite. Regula practică: **găsești** în browser sau în ZAP, **demonstrezi și automatizezi** cu `curl` și Playwright.

![Fig. 2 — Opțiunile curl pe care le folosește un tester de securitate](/images/sessions/security-testing-owasp/sec_s2/fig02_curl_flags.png)
<span class="image-caption">**Fig. 2** — Opțiunile curl pe care le folosește un tester de securitate:</span>

- `-I` trimite o cerere `HEAD` și afișează doar header-ele; `-i` afișează header-ele **și** corpul unui `GET`/`POST`.
- `-s` (*silent*) ascunde bara de progres; `-v` (*verbose*) arată tot, inclusiv cererea trimisă (util când nu ești sigur ce header a plecat).
- `-D -` scrie header-ele răspunsului pe ecran, iar `-o /dev/null` aruncă corpul. Combinația este ideală pentru a filtra header-e cu `grep`.
- `-w '%{http_code}'` afișează doar codul de stare: perfect pentru inventare și pentru scripturi de CI.
- `-X` alege metoda (`OPTIONS`, `TRACE`, `PATCH`), `-H` adaugă un header (`Origin`, `Authorization`), `-d` trimite un corp.
- **Concluzia:** cu șase opțiuni acoperi aproape toată sesiunea. Nu ai nevoie de unelte comerciale pentru a găsi probleme de configurare.

![Foto 1 — Jon Postel în biroul său](/images/sessions/security-testing-owasp/photos/sec_s2_postel.jpg)
<span class="image-caption">**Foto 1** — Jon Postel, unul dintre pionierii Internetului și editor al seriei RFC timp de aproape trei decenii. „Principiul robusteții” care îi poartă numele (fii conservator în ce trimiți și liberal în ce accepți) a făcut Internetul să funcționeze; în securitate, a doua jumătate a principiului trebuie aplicată cu grijă: un server prea „liberal” acceptă și ce nu ar trebui. Sursa: Carl Malamud, Wikimedia Commons, licență CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Jon_Postel_sitting_in_office.jpg).</span>

### 1.3 DevTools: trei tab-uri pentru forensics

1. **Network → Headers.** Bifează *Preserve log* (păstrează cererile la navigare) și *Disable cache*. Click pe documentul principal: secțiunea *Response Headers* este lista pe care o auditezi. Click dreapta pe orice cerere → *Copy → Copy as cURL* pentru a o relua în terminal.
2. **Console.** Când CSP blochează un script sau CORS blochează o cerere, browserul scrie aici mesajul exact („Refused to execute inline script because it violates the following Content Security Policy directive…”, „…has been blocked by CORS policy…”). Pentru un tester, aceste mesaje sunt **dovezi**: copiază-le în raport.
3. **Application → Cookies.** Coloanele *HttpOnly*, *Secure*, *SameSite* arată atributele cookie-ului de sesiune `fp_session` (le testăm în Sesiunea 3).

::: warning 🕵️ Ochiul de Tester: Uită-te și la răspunsurile de eroare, nu doar la pagina principală
Multe aplicații setează corect header-ele de securitate pe pagina principală, dar le uită pe răspunsurile de eroare, pe fișierele statice sau pe rutele API, pentru că acestea sunt servite de alt middleware sau de alt server (CDN, proxy, framework diferit). Un audit complet verifică cel puțin: pagina principală, o pagină după login, un răspuns API `200`, un răspuns API `401`/`404` și un fișier încărcat de utilizator. FinPulse în modul securizat pune header-ele pe **toate** răspunsurile, inclusiv pe erori; verifică singur în laboratorul din capitolul următor.
:::

::: info 🧪 Exercițiu de reflexie
Deschide DevTools pe aplicația pe care o testezi la serviciu (în mediul de test, cu acord). Pe documentul principal, numără câte dintre header-ele `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` sunt prezente. Apoi fă același lucru pe un răspuns de eroare (`404`). Sunt aceleași?
:::

## Capitolul 2: HTTP Forensics pe FinPulse – prima privire 🩺

::: info 🧠 Perspectivă
Un medic începe orice consultație cu semnele vitale, înainte de analize complicate. În securitatea aplicațiilor web, „semnele vitale” sunt header-ele răspunsului: în câteva secunde îți spun ce tehnologie rulează, ce protecții are browserul și ce a uitat echipa să configureze. Începem cu ele, pe ambele moduri ale laboratorului.
:::

![Foto 2 — Un stetoscop folosit pe un hard disk](/images/sessions/security-testing-owasp/photos/sec_s2_stethoscope.jpg)
<span class="image-caption">**Foto 2** — Un „consult” cu stetoscopul pe un hard disk. HTTP forensics înseamnă exact asta: asculți ce îți spune sistemul înainte să intervii. Sursa: Shixart1985, Wikimedia Commons, licență CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Doctor_using_stethoscope_on_a_computer_hard_drive.jpg).</span>

### 2.1 Laborator: header-ele paginii principale și ale API-ului

::: info 🧪 Laborator FinPulse: semnele vitale, vulnerabil vs. securizat
**Pasul 1 – modul vulnerabil.** Cererea `HEAD` pe pagina principală și pe o rută API (fără token, deci `401`):

```console
qa@finpulse-lab:~$ curl -sI "http://localhost:3000/"
HTTP/1.1 200 OK
X-Powered-By: Express
X-FinPulse-Mode: vulnerable
Server: FinPulse/1.0.0 (Node.js v22)
Content-Type: text/html; charset=utf-8
Content-Length: 1387
Date: Tue, 08 Dec 2026 14:46:25 GMT
Connection: keep-alive
Keep-Alive: timeout=5


qa@finpulse-lab:~$ curl -sI "http://localhost:3000/api/v1/reports"
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
X-FinPulse-Mode: vulnerable
Server: FinPulse/1.0.0 (Node.js v22)
Content-Type: application/json; charset=utf-8
Content-Length: 60
Date: Tue, 08 Dec 2026 14:46:25 GMT
Connection: keep-alive
Keep-Alive: timeout=5
```

**Pasul 2 – aceleași comenzi pe modul securizat:**

```console
qa@finpulse-lab:~$ curl -sI "http://localhost:3000/"
HTTP/1.1 200 OK
X-FinPulse-Mode: secure
Content-Security-Policy: default-src 'self'; script-src 'self'
'nonce-cd2Zso9ODddWJLz5GbnYOw=='; object-src 'none'; base-uri 'self';
frame-ancestors 'none'; form-action 'self'
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
Cross-Origin-Opener-Policy: same-origin
Cache-Control: no-store
Content-Type: text/html; charset=utf-8
Content-Length: 1359
Date: Tue, 08 Dec 2026 14:46:25 GMT
Connection: keep-alive
Keep-Alive: timeout=5


qa@finpulse-lab:~$ curl -sI "http://localhost:3000/api/v1/reports"
HTTP/1.1 401 Unauthorized
X-FinPulse-Mode: secure
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-/
d6LlMC+ui1KQJ7WPhF/yw=='; object-src 'none'; base-uri 'self'; frame-ancestors
'none'; form-action 'self'
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
Cross-Origin-Opener-Policy: same-origin
Cache-Control: no-store
Content-Type: application/json; charset=utf-8
Content-Length: 60
Date: Tue, 08 Dec 2026 14:46:25 GMT
Connection: keep-alive
Keep-Alive: timeout=5
```

**Ce citești în ieșiri:**

- În modul vulnerabil apar `X-Powered-By: Express` și `Server: FinPulse/1.0.0 (Node.js v22)`: tehnologia și versiunile sunt anunțate oricui. Header-ele de securitate lipsesc complet.
- În modul securizat, `X-Powered-By` și versiunea din `Server` dispar, iar răspunsul primește setul complet: `Content-Security-Policy` cu un **nonce** nou la fiecare răspuns, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy` și `Cache-Control: no-store`.
- Header-ele apar și pe răspunsul API `401`, nu doar pe pagina HTML: este exact verificarea din *Ochiul de Tester* de mai sus.
- `X-FinPulse-Mode` este header-ul laboratorului: în aplicațiile reale nu există, dar în curs îți confirmă că te uiți la modul corect.
- Valorile `nonce-…` din CSP și header-ul `Date` diferă la fiecare rulare (sunt cele din rularea CI https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303); la tine vor fi altele.

Același audit pe pagina de login a modului securizat (transcrierea `headers.secure.txt` din aceeași rulare) arată și un cookie pe care pagina principală nu îl setează:

```text
qa@finpulse-lab:~$ curl -s -I http://localhost:3000/login
HTTP/1.1 200 OK
…
Cache-Control: no-store
Set-Cookie: fp_csrf=6692d74fd889c0611335e4dda19fed90d5aa582135f95f27; Path=/;
HttpOnly; Secure; SameSite=Strict
Content-Type: text/html; charset=utf-8
Content-Length: 1968
```

- `fp_csrf` este jumătatea „cookie” a protecției **anti-CSRF** de tip *double-submit*: aceeași valoare aleatoare apare și în câmpul ascuns `csrf_token` al formularului. Serverul acceptă o cerere de modificare trimisă cu cookie-ul de sesiune doar dacă cele două valori coincid; un site străin poate face browserul să trimită cookie-ul, dar nu poate citi valoarea ca s-o pună în formular. Valoarea diferă la fiecare încărcare a paginii.
- Atributele sunt cele pe care le verifici la orice cookie (tabelul din 2.2): `HttpOnly` (JavaScript nu îl citește), `Secure` (doar pe HTTPS), `SameSite=Strict` (nu pleacă deloc în cereri inițiate de alt site). În modul vulnerabil, cookie-ul și câmpul ascuns lipsesc. Testezi CSRF-ul complet în Sesiunea 6.
:::

### 2.2 Ce întrebări pui fiecărui header

| Header văzut | Întrebarea testerului | Dacă răspunsul e „da”, ce faci |
|---|---|---|
| `Server`, `X-Powered-By`, `X-AspNet-Version` | Anunță produsul și versiunea exactă? | finding de fingerprinting (Capitolul 4) |
| `Set-Cookie` | Are `HttpOnly`, `Secure`, `SameSite`? Expiră? | Sesiunea 3 |
| `Access-Control-Allow-Origin` | Apare pentru orice `Origin`? Împreună cu `Allow-Credentials: true`? | Capitolul 6 |
| `Content-Security-Policy` | Există? Are `'unsafe-inline'`, `*` sau lipsește `frame-ancestors`? | Capitolul 3 |
| `Strict-Transport-Security` | Există pe HTTPS? `max-age` de cel puțin un an? | Capitolul 3 |
| `Cache-Control` pe pagini cu date personale | Lipsește `no-store`, deci pagina poate rămâne în cache-ul unui calculator comun? | finding de configurare |
| `Location` la redirecționări | Duce spre un domeniu controlat de utilizator? | Sesiunea 7 (open redirect, SSRF) |

::: tip 💡 Analogia QualiAdept: „Plicul scrisorii”
Corpul răspunsului este scrisoarea; header-ele sunt plicul. Chiar fără să deschizi scrisoarea, plicul îți spune multe: cine a trimis-o (`Server`), cu ce curier (`X-Powered-By`), dacă e recomandată (`Strict-Transport-Security`), cine are voie s-o deschidă (`Access-Control-Allow-Origin`), dacă trebuie arsă după citire (`Cache-Control: no-store`). Un tester de securitate citește întâi plicul.
:::

::: info 🧪 Exercițiu de reflexie
Compară cele două ieșiri din laborator. Fă o listă cu header-ele care apar **doar** în modul securizat și una cu cele care apar **doar** în modul vulnerabil. Care dintre ele ar trebui să fie primul bug raportat, dacă ai avea timp pentru unul singur, și de ce?
:::

## Capitolul 3: Header-ele de securitate, unul câte unul 🛡️

::: info 🧠 Perspectivă
Header-ele de securitate sunt instrucțiuni pe care serverul le dă **browserului**: „încarcă scripturi doar de aici”, „vorbește cu mine doar prin HTTPS”, „nu mă afișa într-un iframe”. Ele nu repară bug-urile din cod, dar transformă multe bug-uri exploatabile în bug-uri inofensive. De aceea, auditul lor este una dintre cele mai rentabile verificări de securitate: durează secunde și se automatizează ușor.
:::

![Foto 3 — O cască de protecție și mănuși de lucru](/images/sessions/security-testing-owasp/photos/sec_s2_helmet.jpg)
<span class="image-caption">**Foto 3** — O cască de protecție nu împiedică o cărămidă să cadă, dar schimbă radical ce se întâmplă când cade. Header-ele de securitate fac același lucru pentru o aplicație web: nu înlocuiesc codul corect, dar reduc impactul greșelilor. (Biblioteca Node.js care le setează se numește, potrivit, `helmet`.) Sursa: Peachyeung316, Wikimedia Commons, licență CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:White_Hard_hat_and_grey_gloves.jpg).</span>

### 3.1 Tabelul de referință

| Header | Valoare recomandată (FinPulse securizat) | Ce protejează | WSTG |
|---|---|---|---|
| `Content-Security-Policy` | `default-src 'self'; script-src 'self' 'nonce-…'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'` | limitează sursele de scripturi, stiluri, frame-uri: a doua linie de apărare contra XSS și clickjacking | WSTG-CONF-12 |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | obligă browserul să folosească doar HTTPS (fără downgrade, fără „click prin” avertismente de certificat) | WSTG-CONF-07 |
| `X-Frame-Options` | `DENY` | blochează încadrarea în `<iframe>` (clickjacking); dublat de `frame-ancestors` | WSTG-CLNT-09 |
| `X-Content-Type-Options` | `nosniff` | browserul nu „ghicește” tipul fișierului: un upload text nu devine script | WSTG-CONF-14 (latest) |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | nu trimite calea și parametrii URL către alte site-uri | WSTG-CONF-14 (latest) |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | dezactivează API-uri ale browserului pe care aplicația nu le folosește | WSTG-CONF-14 (latest) |
| `Cross-Origin-Opener-Policy` | `same-origin` | izolează fereastra de ferestrele deschise din alte origini | – |
| `Cache-Control` (pe date sensibile) | `no-store` | paginile și răspunsurile cu date personale nu rămân în cache | WSTG-ATHN-06 |

![Fig. 3 — Ce atac oprește fiecare header de securitate](/images/sessions/security-testing-owasp/sec_s2/fig14_header_attack_map.png)
<span class="image-caption">**Fig. 3** — Ce atac oprește fiecare header de securitate:</span>

- Fiecare header din stânga reduce impactul unei clase de atacuri (dreapta), testată în sesiunea indicată: CSP și `nosniff` contra XSS și a upload-urilor periculoase (S6), `frame-ancestors`/XFO contra clickjacking-ului (S6), `Referrer-Policy` contra scurgerii token-urilor din URL (S7).
- CORS apare tot aici, deși este o politică de **relaxare** a Same-Origin Policy, nu o protecție în plus: o configurare greșită deschide accesul (Capitolul 6).
- **Concluzia:** header-ele sunt a doua linie de apărare. Prima rămâne codul corect: encoding, validare, autorizare.

> 💡 Știai că? Unele header-e „clasice” au fost **abandonate** și nu mai trebuie cerute în rapoarte: `X-XSS-Protection` (filtrul XSS al browserelor a fost eliminat; ghidul OWASP recomandă să nu fie setat sau să fie `0`), `Expect-CT` și `Public-Key-Pins` (HPKP). Dacă un scaner îți raportează lipsa lor ca „vulnerabilitate”, este un fals pozitiv. Verifică recomandările curente în *OWASP HTTP Headers Cheat Sheet* și în proiectul *OWASP Secure Headers*.

### 3.2 Content-Security-Policy: cel mai puternic și cel mai ușor de stricat

CSP este o listă de **directive**, fiecare cu sursele permise. Browserul blochează tot ce nu este pe listă și scrie motivul în consolă.

![Fig. 4 — Anatomia unei politici CSP](/images/sessions/security-testing-owasp/sec_s2/fig03_csp_anatomy.png)
<span class="image-caption">**Fig. 4** — Anatomia unei politici CSP:</span>

- `default-src 'self'` este regula implicită: resursele se încarcă doar de pe aceeași origine. Directivele specifice (`script-src`, `img-src`, `connect-src`…) o suprascriu.
- `script-src 'self' 'nonce-…'` permite scripturile de pe aceeași origine și pe cele inline care au atributul `nonce` corect. Nonce-ul este aleator și **nou la fiecare răspuns**, deci un atacator nu îl poate ghici.
- `object-src 'none'` și `base-uri 'self'` închid două ocolișuri clasice (plugin-uri și schimbarea URL-ului de bază).
- `frame-ancestors 'none'` interzice încadrarea paginii (anti-clickjacking, Sesiunea 6) și înlocuiește modern `X-Frame-Options`.
- `form-action 'self'` împiedică formularele să trimită date către alte site-uri.
- **Concluzia:** o politică cu `'unsafe-inline'`, `'unsafe-eval'` sau `*` în `script-src`/`default-src` este „prezentă, dar fără efect”: un scaner o bifează, un tester o raportează.

Trei verificări rapide pentru CSP:

1. **Există pe toate răspunsurile HTML?** (pagina principală, login, pagini după autentificare, pagini de eroare);
2. **Ce surse permite `script-src`?** Caută `'unsafe-inline'`, `'unsafe-eval'`, `*`, `data:`, domenii CDN foarte largi;
3. **Se schimbă nonce-ul?** Două cereri succesive trebuie să aibă nonce-uri diferite (testul Playwright din Capitolul 8 face exact asta).

> 💡 Știai că? Există și header-ul `Content-Security-Policy-Report-Only`: browserul **nu blochează** nimic, doar raportează încălcările. Echipele îl folosesc ca să testeze o politică nouă fără să strice aplicația. Dacă vezi doar varianta *Report-Only* în producție, protecția nu este activă.

### 3.3 Strict-Transport-Security (HSTS)

HSTS (RFC 6797) îi spune browserului: „pentru următoarele `max-age` secunde, accesează acest domeniu **doar** prin HTTPS”. Browserul transformă automat orice `http://` în `https://` și nu mai lasă utilizatorul să treacă peste un avertisment de certificat.

![Fig. 5 — HSTS: prima vizită, perioada max-age și lista de preload](/images/sessions/security-testing-owasp/sec_s2/fig04_hsts_timeline.png)
<span class="image-caption">**Fig. 5** — HSTS: prima vizită, perioada max-age și lista de preload:</span>

- La **prima** vizită, browserul nu știe încă de HSTS; dacă utilizatorul tastează `http://`, prima cerere pleacă necriptată. Acesta este „golul primei vizite”.
- După primul răspuns HTTPS cu header-ul, browserul ține minte politica pentru `max-age` secunde (`31536000` = un an).
- `includeSubDomains` extinde politica la toate subdomeniile; `preload` cere includerea domeniului în lista integrată în browsere (`hstspreload.org`), care închide și golul primei vizite.
- Browserul **ignoră** header-ul primit prin HTTP simplu și ia în considerare doar răspunsurile HTTPS. `max-age=0` șterge politica.
- **Concluzia:** pe localhost (HTTP) header-ul nu are efect practic, dar testul verifică că aplicația îl **trimite**; efectul real îl verifici pe staging, prin HTTPS.

### 3.4 Laborator: auditul header-elor cu un script de 30 de linii

Header-ele se pot verifica manual în DevTools, dar un script te ajută să faci același audit, identic, pe zeci de URL-uri și în CI. Scriptul de mai jos trimite **un singur** `GET`, citește doar header-ele și marchează fiecare header: `✓` (prezent și bun), `!` (prezent, dar slab sau neașteptat), `✗` (lipsă) și `⚠` (header de fingerprinting):

```bash
#!/usr/bin/env bash
# header_audit.sh <URL> – auditul rapid al header-elor de securitate (QualiAdept ·
# Sesiunea 2)
# ⚖️ Doar pe medii autorizate. Trimite UN singur GET și citește doar header-ele
# răspunsului.
url="${1:?Utilizare: header_audit.sh <URL>}"
h=$(curl -s -D - -o /dev/null "$url" | tr -d '\r')
val() { printf '%s\n' "$h" | grep -i "^$1:" | head -n 1 | cut -d' ' -f2-; }
check() {  # check <Header> <regex-acceptat> [regex-slab]
  local v; v=$(val "$1")
  if [ -z "$v" ]; then printf '✗ %-26s LIPSEȘTE\n' "$1"
  elif [ -n "${3:-}" ] && printf '%s' "$v" | grep -Eqi -- "$3"; then printf '! %-26s SLAB: %.60s\n' "$1" "$v"
  elif printf '%s' "$v" | grep -Eqi -- "$2"; then printf '✓ %-26s %.60s\n' "$1" "$v"
  else printf '! %-26s NEAȘTEPTAT: %.60s\n' "$1" "$v"; fi
}
printf '%s\n' "$h" | head -n 1
check Content-Security-Policy "default-src 'self'" "unsafe-inline|unsafe-eval|default-src \*"
check Strict-Transport-Security 'max-age=([0-9]{9,}|[4-9][0-9]{7}|3[2-9][0-9]{6}|31[6-9][0-9]{5}|315[4-9][0-9]{4}|3153[6-9][0-9]{3})' 'max-age=0'
check X-Frame-Options '^(DENY|SAMEORIGIN)$'
check X-Content-Type-Options '^nosniff$'
check Referrer-Policy '^(no-referrer|same-origin|strict-origin|strict-origin-when-cross-origin)$' 'unsafe-url'
check Permissions-Policy 'camera=\(\)'
check Cross-Origin-Opener-Policy '^same-origin'
for leak in Server X-Powered-By; do
  v=$(val "$leak"); [ -n "$v" ] && printf '⚠ %-26s %s (fingerprinting)\n' "$leak" "$v"
done
exit 0
```

::: info 🧪 Laborator FinPulse: auditul header-elor, vulnerabil vs. securizat
```console
qa@finpulse-lab:~$ bash tools/header_audit.sh "http://localhost:3000/"
HTTP/1.1 200 OK
✗ Content-Security-Policy    LIPSEȘTE
✗ Strict-Transport-Security  LIPSEȘTE
✗ X-Frame-Options            LIPSEȘTE
✗ X-Content-Type-Options     LIPSEȘTE
✗ Referrer-Policy            LIPSEȘTE
✗ Permissions-Policy         LIPSEȘTE
✗ Cross-Origin-Opener-Policy LIPSEȘTE
⚠ Server                     FinPulse/1.0.0 (Node.js v22) (fingerprinting)
⚠ X-Powered-By               Express (fingerprinting)

qa@finpulse-lab:~$ bash tools/header_audit.sh \
  "http://localhost:3000/api/v1/auth/login"
HTTP/1.1 404 Not Found
✗ Content-Security-Policy    LIPSEȘTE
✗ Strict-Transport-Security  LIPSEȘTE
✗ X-Frame-Options            LIPSEȘTE
✗ X-Content-Type-Options     LIPSEȘTE
✗ Referrer-Policy            LIPSEȘTE
✗ Permissions-Policy         LIPSEȘTE
✗ Cross-Origin-Opener-Policy LIPSEȘTE
⚠ Server                     FinPulse/1.0.0 (Node.js v22) (fingerprinting)
⚠ X-Powered-By               Express (fingerprinting)
```

Același audit pe modul securizat:

```console
qa@finpulse-lab:~$ bash tools/header_audit.sh "http://localhost:3000/"
HTTP/1.1 200 OK
✓ Content-Security-Policy    default-src 'self'; script-src 'self'
'nonce-h+oVWJ31cDDrq+U
✓ Strict-Transport-Security  max-age=31536000; includeSubDomains
✓ X-Frame-Options            DENY
✓ X-Content-Type-Options     nosniff
✓ Referrer-Policy            strict-origin-when-cross-origin
✓ Permissions-Policy         camera=(), microphone=(), geolocation=()
✓ Cross-Origin-Opener-Policy same-origin

qa@finpulse-lab:~$ bash tools/header_audit.sh \
  "http://localhost:3000/api/v1/auth/login"
HTTP/1.1 404 Not Found
✓ Content-Security-Policy    default-src 'self'; script-src 'self'
'nonce-8T8nkre2oP3cQ1M
✓ Strict-Transport-Security  max-age=31536000; includeSubDomains
✓ X-Frame-Options            DENY
✓ X-Content-Type-Options     nosniff
✓ Referrer-Policy            strict-origin-when-cross-origin
✓ Permissions-Policy         camera=(), microphone=(), geolocation=()
✓ Cross-Origin-Opener-Policy same-origin
```

- În modul vulnerabil, toate cele șapte header-e lipsesc, iar `Server` și `X-Powered-By` apar marcate cu `⚠`.
- În modul securizat, toate sunt prezente cu valori bune, iar header-ele de fingerprinting au dispărut. Scriptul taie fiecare valoare la 60 de caractere (`%.60s`), de aceea linia CSP se oprește în mijlocul nonce-ului; nonce-ul diferă la fiecare rulare.
- Al doilea URL răspunde `404 Not Found`: ruta de login acceptă doar `POST`, iar scriptul trimite `GET`. Este totuși util: vezi că modul securizat pune header-ele și pe un răspuns de eroare, iar cel vulnerabil le omite și acolo.
- Scriptul verifică **valorile**: o politică CSP cu `'unsafe-inline'` ar fi marcată `!` (exact cazul din provocarea 9.6, `sec-s2-4`).
:::

![Fig. 6 — Acoperirea header-elor pe tipuri de răspuns: vulnerabil vs. securizat](/images/sessions/security-testing-owasp/sec_s2/fig13_header_coverage.png)
<span class="image-caption">**Fig. 6** — Acoperirea header-elor pe tipuri de răspuns: vulnerabil vs. securizat:</span>

- Coloanele sunt cele cinci tipuri de răspuns din *Ochiul de Tester* de la Capitolul 1: pagina principală, login, un răspuns API `200`, un `401` și un `404`. Fiecare celulă are jumătatea stângă pentru modul vulnerabil și jumătatea dreaptă pentru cel securizat.
- În FinPulse securizat, middleware-ul comun pune header-ele pe **toate** răspunsurile, inclusiv pe erori; în modul vulnerabil lipsesc peste tot.
- **Concluzia:** pe aplicațiile reale, matricea este rareori atât de uniformă. Completeaz-o pentru aplicația ta: celulele goale sunt finding-uri.

::: danger ⚖️ Doar pe medii autorizate
Scriptul de audit este pasiv (un singur `GET`), dar rularea lui pe zeci de domenii care nu îți aparțin este tot recunoaștere neautorizată. Rulează-l pe laborator, pe mediile din regulile de angajare și, ca exercițiu, pe aplicațiile companiei tale **doar** cu acordul echipei.
:::

::: warning 🕵️ Ochiul de Tester: Un header lipsă nu este automat „Critical”
Lipsa `X-Content-Type-Options` pe un API care servește doar JSON către o aplicație mobilă are impact mic; lipsa lui pe ruta care servește fișierele încărcate de utilizatori (avatare, documente) poate transforma un upload într-un XSS. Raportează lipsa header-elor, dar evaluează severitatea **în context**: ce conținut servește ruta, cine îl accesează, ce alte protecții există. Un raport care spune „7 header-e lipsă = Critical” își pierde credibilitatea; unul care spune „lipsa CSP + XSS stocat confirmat în comentarii” este luat în serios imediat.
:::

## Capitolul 4: Fingerprinting și informația care nu trebuia să plece 🕵️

::: info 🧠 Perspectivă
Înainte de a ataca, un atacator vrea să știe **ce** atacă: ce server, ce framework, ce versiune. Cu versiunea exactă, caută în bazele de date publice de vulnerabilități (NVD, avizele furnizorilor) și alege exploit-ul potrivit. Procesul se numește *fingerprinting* și este primul pas din aproape orice atac automat. Pentru QA, fiecare informație de versiune expusă inutil este un finding.
:::

### 4.1 De unde scapă informația

![Fig. 7 — Fingerprinting: de unde scapă versiunile și cum ajung la un CVE](/images/sessions/security-testing-owasp/sec_s2/fig05_fingerprinting.png)
<span class="image-caption">**Fig. 7** — Fingerprinting: de unde scapă versiunile și cum ajung la un CVE:</span>

- **Header-e:** `Server`, `X-Powered-By`, `X-AspNet-Version`, `Via`; uneori chiar și ordinea header-elor sau formatul `ETag` identifică serverul.
- **Pagini de eroare implicite:** pagina standard a framework-ului (`Cannot GET /x`, paginile Tomcat, IIS) și stack trace-urile cu numele bibliotecilor.
- **Rute de diagnostic:** `/metrics` (aici `nodejs_version_info`), `/actuator/info`, `/server-status`, pagini `phpinfo()`.
- **Fișiere statice:** `package.json`, `README`, comentarii în HTML și în bundle-ul JavaScript, numele și versiunile bibliotecilor din URL-urile CDN.
- **Metode HTTP:** răspunsul la `TRACE` sau la `OPTIONS` și formatul erorilor `405`.
- **Concluzia:** produs + versiune → căutare în NVD → exploit cunoscut. Fiecare verigă scoasă din lanț încetinește atacatorul; actualizarea dependențelor (Sesiunea 8) îl oprește.

### 4.2 Laborator: ce spune FinPulse despre el însuși

::: info 🧪 Laborator FinPulse: fingerprinting, vulnerabil vs. securizat
```console
qa@finpulse-lab:~$ curl -sI "http://localhost:3000/" | grep -iE \
  '^(HTTP|server|x-powered-by):'
X-Powered-By: Express
Server: FinPulse/1.0.0 (Node.js v22)

qa@finpulse-lab:~$ curl -si -X TRACE "http://localhost:3000/" -H "X-Probe: qa-s2" \
  | head -n 8
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: message/http; charset=utf-8
Content-Length: 94
Date: Tue, 08 Dec 2026 14:46:27 GMT
Connection: keep-alive
Keep-Alive: timeout=5


qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/metrics" | grep -E \
  '^(nodejs_version_info|process_uptime_seconds|HTTP)'
process_uptime_seconds 12
nodejs_version_info{version="v22.23.5"} 1
HTTP 200
```

Aceleași comenzi pe modul securizat:

```console
qa@finpulse-lab:~$ curl -sI "http://localhost:3000/" | grep -iE \
  '^(HTTP|server|x-powered-by):'

qa@finpulse-lab:~$ curl -si -X TRACE "http://localhost:3000/" -H "X-Probe: qa-s2" \
  | head -n 8
HTTP/1.1 405 Method Not Allowed
Allow: GET, HEAD, POST, PATCH, DELETE, OPTIONS
Content-Type: application/json; charset=utf-8
Content-Length: 61
Date: Tue, 08 Dec 2026 14:46:27 GMT
Connection: keep-alive
Keep-Alive: timeout=5


qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/metrics" | grep -E \
  '^(nodejs_version_info|process_uptime_seconds|HTTP)'
HTTP 404
```

- **Header-e:** în vulnerabil, `Server` conține produsul și versiunea majoră a Node.js, iar `X-Powered-By: Express` numește framework-ul. În securizat, ambele lipsesc (`app.disable('x-powered-by')` și niciun header `Server` cu versiune), deci prima comandă nu afișează nimic. (Linia de stare `HTTP/1.1 200 OK` nu apare în niciun mod, pentru că filtrul cere `HTTP:` cu două puncte.)
- **`TRACE`:** în vulnerabil serverul răspunde `200` cu `Content-Type: message/http`: corpul (94 de octeți) este **ecoul** cererii tale, inclusiv header-ul `X-Probe: qa-s2`. Filtrul `head -n 8` oprește ieșirea înainte de corp; rulează comanda fără `| head` ca să vezi ecoul complet. Metoda nu are nicio utilizare legitimă într-o aplicație modernă, iar istoric a fost folosită pentru a citi header-e altfel protejate (atacul *Cross-Site Tracing*). În securizat: `405 Method Not Allowed`, cu header-ul `Allow` care listează metodele permise.
- **`/metrics`:** în vulnerabil, metricile Prometheus sunt publice și includ versiunea exactă a Node.js (`nodejs_version_info{version="v22.23.5"}`, mai precisă decât `v22` din header-ul `Server`) și timpul de funcționare al procesului (`process_uptime_seconds`, diferit la fiecare rulare). În securizat: `404`.
:::

::: tip 💡 Analogia QualiAdept: „Ecusonul cu codul seifului”
Un paznic care poartă la vedere un ecuson cu „Seif marca X, model 2019, firmware 1.2” nu face seiful mai slab, dar îi economisește spărgătorului o săptămână de documentare. Ascunderea versiunii nu este securitate în sine (*security through obscurity*), dar nici nu are rost să faci cadou informația. Reparația reală rămâne actualizarea seifului; ecusonul doar nu trebuie purtat.
:::

> 💡 Știai că? Ascunderea versiunilor este o măsură de **reducere a informației**, nu o protecție. Echipa trebuie să repare vulnerabilitățile cunoscute indiferent dacă versiunea se vede sau nu: scanerele automate testează adesea direct exploit-urile, fără să se uite la header-e. De aceea, în raport, fingerprinting-ul are de regulă severitate scăzută, dar devine important când versiunea expusă are vulnerabilități publice cunoscute.

::: info 🧪 Exercițiu de reflexie
Gândește-te la stack-ul aplicației pe care o testezi (server web, framework, bază de date, bibliotecă de interfață). Prin câte dintre canalele din Fig. 7 crezi că se poate afla versiunea fiecărei componente? Pe care l-ai verifica primul?
:::

## Capitolul 5: Erori, stack trace-uri și condițiile excepționale ⚠️

::: info 🧠 Perspectivă
În testarea funcțională, o eroare frumos tratată este o eroare cu mesaj clar pentru utilizator. În securitate, mai contează și **ce nu** spune mesajul: nicio cale de fișier, nicio interogare SQL, nicio versiune de bibliotecă, niciun nume de server intern. OWASP Top 10:2025 a introdus chiar o categorie separată, **A10 Mishandling of Exceptional Conditions**, pentru că modul în care o aplicație se comportă când ceva merge prost (input neașteptat, serviciu indisponibil, timeout) este o sursă constantă de vulnerabilități.
:::

### 5.1 Ce poate scăpa într-o eroare

| Ce apare în răspuns | De ce e periculos | CWE |
|---|---|---|
| Stack trace cu căi (`/app/lab/src/routes/reports.js:42`) | arată structura codului, framework-ul, versiunile | CWE-209 |
| Mesajul brut al bazei de date (`SQLITE_ERROR: …`, `invalid input syntax for type integer`) | confirmă tipul bazei și ajută la construirea unei injecții (Sesiunea 5) | CWE-209 |
| Interogarea SQL completă | atacatorul vede numele tabelelor și coloanelor | CWE-209 |
| Hostname-uri și IP-uri interne (`db-internal-01:5432`) | harta rețelei interne pentru SSRF (Sesiunea 7) | CWE-497 |
| Mesaje diferite pentru „utilizator inexistent” și „parolă greșită” | enumerarea conturilor (Sesiunea 3) | CWE-204 |

### 5.2 Cum provoci erorile, fără să strici nimic

Cauți **intrările neașteptate** pentru fiecare canal din Sesiunea 1: text în loc de număr (`/reports/abc`), JSON stricat (`{broken`), tip greșit (`"limit":"abc"`), câmpuri lipsă, metode nesuportate (`DELETE` pe o listă), corpuri prea mari, header-e `Content-Type` greșite. Sunt payload-uri de detecție: nu modifică date, nu blochează serviciul, dar arată imediat cum tratează aplicația excepțiile.

::: info 🧪 Laborator FinPulse: erori provocate, vulnerabil vs. securizat
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -si "http://localhost:3000/api/v1/reports/abc" -H \
  "Authorization: Bearer $TOKEN" | head -n 1
HTTP/1.1 500 Internal Server Error

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/reports/abc" -H \
  "Authorization: Bearer $TOKEN" | jq \
  '{error, message} + (if .stack then {stack: (.stack | split("\n") | .[0:3])} else {} end) + (if .correlationId then {correlationId} else {} end)'
{
  "error": "internal_error",
  "message": "invalid input syntax for type integer: \"abc\"",
  "stack": [
    "Error: invalid input syntax for type integer: \"abc\"",
    "    at getReport (/home/runner/work/qualiadept-security-testing-owasp/
qualiadept-security-testing-owasp/lab/src/routes/reports.js:35:13)",
    "    at /home/runner/work/qualiadept-security-testing-owasp/
qualiadept-security-testing-owasp/lab/src/routes/reports.js:54:18"
  ]
}

qa@finpulse-lab:~$ curl -s -X POST "http://localhost:3000/api/v1/auth/login" -H \
  'Content-Type: application/json' -d '{broken' | jq \
  '{error, message} + (if .stack then {stack: (.stack | split("\n") | .[0:3])} else {} end) + (if .correlationId then {correlationId} else {} end)'
{
  "error": "bad_request",
  "message": "Expected property name or '}' in JSON at position 1 (line 1 column
2)",
  "stack": [
    "SyntaxError: Expected property name or '}' in JSON at position 1 (line 1
column 2)",
    "    at JSON.parse (<anonymous>)",
    "    at parse (/home/runner/work/qualiadept-security-testing-owasp/
qualiadept-security-testing-owasp/lab/node_modules/body-parser/lib/types/
json.js:93:21)"
  ]
}

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/nu-exista"
{"error":"not_found","message":"Resource not found"}
HTTP 404
```

Aceleași cereri pe modul securizat:

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -si "http://localhost:3000/api/v1/reports/abc" -H \
  "Authorization: Bearer $TOKEN" | head -n 1
HTTP/1.1 400 Bad Request

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/reports/abc" -H \
  "Authorization: Bearer $TOKEN" | jq \
  '{error, message} + (if .stack then {stack: (.stack | split("\n") | .[0:3])} else {} end) + (if .correlationId then {correlationId} else {} end)'
{
  "error": "bad_request",
  "message": "Invalid report id"
}

qa@finpulse-lab:~$ curl -s -X POST "http://localhost:3000/api/v1/auth/login" -H \
  'Content-Type: application/json' -d '{broken' | jq \
  '{error, message} + (if .stack then {stack: (.stack | split("\n") | .[0:3])} else {} end) + (if .correlationId then {correlationId} else {} end)'
{
  "error": "bad_request",
  "message": "Malformed JSON body"
}

qa@finpulse-lab:~$ curl -s -w "\nHTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/nu-exista"
{"error":"not_found","message":"Resource not found"}
HTTP 404
```

- **Id-ul invalid** `abc`: în vulnerabil, serverul răspunde `500 Internal Server Error` cu mesajul brut al „bazei de date” și un stack trace cu calea absolută a fișierului și numărul liniei (aici calea de pe runner-ul GitHub Actions, `/home/runner/work/…/lab/src/routes/reports.js:35`; pe laptopul tău vei vedea calea ta locală). În securizat: `400 Bad Request` cu `Invalid report id`. Un input invalid al clientului este o eroare a clientului (`4xx`), nu a serverului.
- **JSON-ul stricat**: în vulnerabil, eroarea parserului de corp este returnată cu stack trace-ul bibliotecii (se vede că serverul folosește Express și `body-parser`). În securizat: `400 Malformed JSON body`, fără detalii.
- **Ruta inexistentă**: ambele moduri răspund `404` cu același mesaj generic, fără pagina implicită a framework-ului.
:::

![Fig. 8 — Tratarea erorilor: ce vede clientul și ce ajunge în log-uri](/images/sessions/security-testing-owasp/sec_s2/fig06_error_handling.png)
<span class="image-caption">**Fig. 8** — Tratarea erorilor: ce vede clientul și ce ajunge în log-uri:</span>

- În stânga, modul **vulnerabil**: excepția urcă neschimbată până la client, cu mesaj tehnic și stack trace.
- În dreapta, modul **securizat**: input-ul invalid este respins devreme cu `400` și un mesaj clar; o eroare neprevăzută devine `500 Something went wrong` cu un **`correlationId`** (un UUID).
- Detaliile complete (stack trace, input, utilizator) ajung **doar** în log-ul serverului, sub același `correlationId`, unde echipa le găsește în Sentry, Datadog sau ELK.
- **Concluzia:** clientul primește suficient cât să raporteze problema („corr-…”), echipa primește tot ce îi trebuie ca să o repare, iar atacatorul nu primește nimic util.

### 5.3 „Fail open” vs. „fail closed”

Cea mai periculoasă eroare nu este cea care afișează prea mult, ci cea care **lasă cererea să treacă**. Exemple tipice de *fail open*: serviciul de autorizare nu răspunde și middleware-ul „lasă de data asta”; verificarea semnăturii unui token aruncă o excepție, iar codul o prinde și continuă; limita de rată se bazează pe un cache indisponibil și este ignorată. Regula de design este **fail closed**: dacă un control de securitate nu poate decide, cererea este respinsă. Pentru tester, asta înseamnă abuse case-uri de tipul „ce se întâmplă dacă dependența X nu răspunde?”, testate pe staging cu ajutorul echipei (oprind controlat un serviciu, nu atacându-l).

::: warning 🕵️ Ochiul de Tester: Codul 500 la un input al tău este aproape întotdeauna un bug
Când un payload trimis de tine produce `500`, ai găsit cel puțin un bug funcțional (validarea lipsește) și, foarte des, un bug de securitate (mesajul tehnic scapă sau, în Sesiunea 5, chiar o injecție). Notează în raport payload-ul exact, codul, corpul (cu secretele mascate) și dacă răspunsul diferă între variații ale input-ului: `abc` → 500, `1abc` → 404, `'` → 500 cu alt mesaj. Diferențele dintre răspunsuri sunt adesea mai valoroase decât oricare răspuns luat separat.
:::

## Capitolul 6: CORS – cine are voie să citească răspunsurile API-ului 🌐

::: info 🧠 Perspectivă
CORS (*Cross-Origin Resource Sharing*) este una dintre cele mai prost înțelese configurări din aplicațiile web. Mulți dezvoltatori îl văd ca pe o „eroare enervantă din consolă” pe care o fac să dispară cu o setare permisivă. Pentru un tester, CORS este o **graniță de încredere a browserului** (Sesiunea 1): decide dacă o pagină de pe alt site poate citi datele pe care API-ul tău le întoarce utilizatorului autentificat.
:::

### 6.1 Same-Origin Policy, origine și site

Browserul aplică **Same-Origin Policy**: o pagină poate trimite cereri oriunde, dar poate **citi** răspunsurile doar de la propria **origine**. Originea este tripletul **schemă + host + port**.

![Fig. 9 — Originea și site-ul: ce compară browserul](/images/sessions/security-testing-owasp/sec_s2/fig07_origin_site.png)
<span class="image-caption">**Fig. 9** — Originea și site-ul: ce compară browserul:</span>

- `http://localhost:3000` și `http://localhost:3001` sunt **origini diferite** (port diferit), deci o pagină de pe una nu poate citi răspunsurile celeilalte fără CORS.
- **Site-ul** este mai larg: schema + domeniul înregistrabil, **fără port**. Cele două adrese de mai sus sunt deci **același site**. `https://app.finpulse.example` și `https://evil.finpulse.example` sunt același site, dar origini diferite.
- Contează pentru cookie-uri: atributul `SameSite` (Sesiunea 3) compară **site-uri**, nu origini. Chrome și Edge tratează implicit cookie-urile fără `SameSite` ca `Lax` și nu le trimit în cererile `fetch` venite de pe **alt site**; pe **același site** (alt subdomeniu, alt port) le trimit.
- **Concluzia:** CORS greșit configurat este cel mai periculos când atacatorul poate rula cod pe o origine de pe același site (un subdomeniu preluat, o altă aplicație internă, un XSS pe un serviciu vecin) sau când cookie-ul are `SameSite=None`.

### 6.2 Cum funcționează CORS: cereri simple și preflight

- O **cerere simplă** (`GET`/`HEAD`/`POST` cu header-e simple) pleacă direct; serverul răspunde, iar browserul se uită la `Access-Control-Allow-Origin` (ACAO) ca să decidă dacă pagina are voie să **citească** răspunsul.
- O cerere cu metodă „ne-simplă” (`PATCH`, `DELETE`, `PUT`) sau cu header-e speciale (`Authorization`, `Content-Type: application/json`) declanșează întâi un **preflight**: o cerere `OPTIONS` cu `Origin`, `Access-Control-Request-Method` și `Access-Control-Request-Headers`. Cererea reală pleacă doar dacă răspunsul preflight o permite.
- Cu **credențiale** (cookie-uri, `fetch(..., {credentials:'include'})`), răspunsul trebuie să aibă `Access-Control-Allow-Credentials: true` **și** o origine explicită în ACAO. Combinația `ACAO: *` + credențiale este interzisă de browsere.

![Fig. 10 — Preflight CORS cu credențiale, pas cu pas](/images/sessions/security-testing-owasp/sec_s2/fig08_cors_preflight.png)
<span class="image-caption">**Fig. 10** — Preflight CORS cu credențiale, pas cu pas:</span>

- **(1)** Pagina atacatorului, de pe `http://localhost:8081` (altă origine, același site), cheamă `fetch` cu metoda `PATCH` și `credentials: 'include'`.
- **(2)** Browserul trimite întâi `OPTIONS` cu `Origin`, metoda și header-ele cerute.
- **(3)** Un server **vulnerabil** răspunde cu originea atacatorului în ACAO, `Allow-Credentials: true` și ecoul metodei și header-elor cerute; unul **securizat** nu trimite ACAO pentru o origine necunoscută.
- **(4)** Doar dacă preflight-ul trece, browserul trimite cererea reală, cu cookie-ul victimei; **(5)** pagina citește răspunsul.
- **Concluzia:** testul CORS are mereu două părți: cererea simplă (poate pagina **citi**?) și preflight-ul (poate pagina **modifica**?).

### 6.3 Laborator: testul CORS cu curl

`curl` nu aplică CORS (nu este browser), dar ne arată exact header-ele pe baza cărora browserul ar decide. Trimitem aceeași cerere cu origini diferite și ne uităm la `Access-Control-*`:

::: info 🧪 Laborator FinPulse: CORS, vulnerabil vs. securizat
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -o /dev/null -D - \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $TOKEN" -H \
  "Origin: http://attacker.localhost:8081" | grep -iE \
  '^(HTTP|access-control|vary)'
HTTP/1.1 200 OK
Access-Control-Allow-Origin: http://attacker.localhost:8081
Access-Control-Allow-Credentials: true
Vary: Origin

qa@finpulse-lab:~$ curl -si -X OPTIONS "http://localhost:3000/api/v1/profile" -H \
  "Origin: http://attacker.localhost:8081" -H \
  "Access-Control-Request-Method: PATCH" -H \
  "Access-Control-Request-Headers: authorization, content-type" | grep -iE \
  '^(HTTP|access-control|vary)'
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: http://attacker.localhost:8081
Access-Control-Allow-Credentials: true
Vary: Origin
Access-Control-Allow-Methods: PATCH
Access-Control-Allow-Headers: authorization, content-type
Access-Control-Max-Age: 86400

qa@finpulse-lab:~$ curl -s -o /dev/null -D - \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $TOKEN" -H \
  "Origin: http://localhost:3000" | grep -iE '^(HTTP|access-control)'
HTTP/1.1 200 OK
Access-Control-Allow-Origin: http://localhost:3000
Access-Control-Allow-Credentials: true

qa@finpulse-lab:~$ curl -s -o /dev/null -D - \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $TOKEN" -H \
  "Origin: null" | grep -iE '^(HTTP|access-control)'
HTTP/1.1 200 OK
Access-Control-Allow-Origin: null
Access-Control-Allow-Credentials: true
```

Aceleași cereri pe modul securizat:

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -o /dev/null -D - \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $TOKEN" -H \
  "Origin: http://attacker.localhost:8081" | grep -iE \
  '^(HTTP|access-control|vary)'
HTTP/1.1 200 OK
Vary: Origin

qa@finpulse-lab:~$ curl -si -X OPTIONS "http://localhost:3000/api/v1/profile" -H \
  "Origin: http://attacker.localhost:8081" -H \
  "Access-Control-Request-Method: PATCH" -H \
  "Access-Control-Request-Headers: authorization, content-type" | grep -iE \
  '^(HTTP|access-control|vary)'
HTTP/1.1 204 No Content
Vary: Origin

qa@finpulse-lab:~$ curl -s -o /dev/null -D - \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $TOKEN" -H \
  "Origin: http://localhost:3000" | grep -iE '^(HTTP|access-control)'
HTTP/1.1 200 OK
Access-Control-Allow-Origin: http://localhost:3000
Access-Control-Allow-Credentials: true

qa@finpulse-lab:~$ curl -s -o /dev/null -D - \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $TOKEN" -H \
  "Origin: null" | grep -iE '^(HTTP|access-control)'
HTTP/1.1 200 OK
```

- **Origine străină, cerere simplă:** în vulnerabil, serverul **reflectă** `http://attacker.localhost:8081` în ACAO și adaugă `Access-Control-Allow-Credentials: true`. Orice pagină de pe acea origine poate citi profilul utilizatorului autentificat. În securizat, ACAO lipsește: browserul va bloca citirea.
- **Preflight cu credențiale:** în vulnerabil, preflight-ul răspunde `204` și face ecou metodei `PATCH` și header-elor cerute, cu `Max-Age` de o zi: modificările cross-origin sunt permise. În securizat, preflight-ul răspunde `204`, dar **fără** ACAO, deci browserul nu trimite cererea reală.
- **Origine din allowlist** (`http://localhost:3000`): în ambele moduri primește ACAO și credențiale. Asta este configurarea corectă: o listă explicită de origini de încredere.
- **`Origin: null`:** în vulnerabil, chiar și `null` este reflectat. Originea `null` poate fi produsă de un atacator (iframe *sandboxed*, document `data:` sau fișier local), deci **nu** trebuie să fie niciodată în allowlist.
:::

### 6.4 Laborator: impactul demonstrat într-un browser real

Antetele de mai sus sunt dovada tehnică; impactul îl demonstrezi în browser. Testul Playwright din suita laboratorului pornește un **mini-server HTTP local** (`node:http`, pe `127.0.0.1`, port aleator) care servește „pagina atacatorului” de pe `http://localhost:<port>` (altă origine decât FinPulse, același site), autentifică victima în FinPulse prin cookie-ul de sesiune și, din pagina atacatorului, încearcă să-i citească profilul cu `fetch(..., { credentials: 'include' })`:

```typescript
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { test, expect, USERS, knownVulnerability } from '../../lib/fixtures';

// QualiAdept · Security Testing (OWASP) · Sesiunea 2, capitolul 6
// CORS cu credențiale demonstrat într-un browser REAL (Chromium): o pagină de pe
// alt origin
// (http://localhost:<port aleator>, servită de un mini-server HTTP pornit de test
// pe 127.0.0.1)
// încearcă să citească profilul utilizatorului autentificat cu fetch(..., {
// credentials: 'include' }).
// De ce un server real și nu page.route(): o pagină „fulfill”-uită de Playwright nu
// are adresă IP,
// iar Chromium (Local Network Access) o tratează ca site public și blochează orice
// cerere către localhost –
// testul ar trece și în modul vulnerabil fără să dovedească nimic (constatat în CI,
// lab v3).
// Aserțiunile descriu comportamentul SECURIZAT; în proiectul "vulnerable" testul
// este un eșec așteptat.
let evilServer: Server;
let EVIL = '';

test.beforeAll(async () => {
  evilServer = createServer((_req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<!doctype html><title>evil</title><p>pagina atacatorului</p>');
  });
  await new Promise<void>((resolve) => evilServer.listen(0, '127.0.0.1', () => resolve()));
  EVIL = `http://localhost:${(evilServer.address() as AddressInfo).port}`;
});

test.afterAll(async () => {
  await new Promise<void>((resolve) => evilServer.close(() => resolve()));
});

test.describe('S2 · CORS cu credențiale în browser (FP-SEC-201)', () => {
  test.beforeEach(async ({ lab }) => lab.reset());

  test('o pagină de pe alt origin NU poate citi profilul victimei', async ({ page, context, lab, baseURL, labMode }) => {
    knownVulnerability(labMode, 'FP-SEC-201 CORS reflects any Origin with credentials');
    const token = await lab.login(USERS.alice);
    // victima este autentificată în FinPulse (cookie-ul de sesiune există în
    // browser)
    await context.addCookies([{ name: 'fp_session', value: token, url: baseURL! }]);
    // „site-ul atacatorului”: alt origin (alt port) pe același calculator →
    // same-site, deci cookie-ul Lax pleacă
    await page.goto(`${EVIL}/steal.html`);
    const result = await page.evaluate(async (api) => {
      try {
        const r = await fetch(`${api}/api/v1/profile`, { credentials: 'include' });
        return { read: true, status: r.status, body: (await r.text()).slice(0, 200) };
      } catch (e) {
        return { read: false, error: String(e) };
      }
    }, baseURL);
    // securizat: browserul blochează citirea (TypeError: Failed to fetch), pentru
    // că lipsește Access-Control-Allow-Origin
    expect(result.read, JSON.stringify(result)).toBe(false);
  });

  test('aplicația însăși (origine din allowlist) citește profilul normal', async ({ page, context, lab, baseURL }) => {
    const token = await lab.login(USERS.alice);
    await context.addCookies([{ name: 'fp_session', value: token, url: baseURL! }]);
    await page.goto(`${baseURL}/login`);
    const status = await page.evaluate(async () => (await fetch('/api/v1/profile', { credentials: 'include' })).status);
    expect(status).toBe(200);
  });
});
```

- În proiectul `secure`, `fetch` aruncă `TypeError: Failed to fetch` (citirea este blocată de browser, pentru că lipsește ACAO), deci primul test trece.
- În proiectul `vulnerable`, pagina atacatorului citește profilul Alicei (`status: 200` și JSON-ul profilului): testul eșuează, exact cum anunță `knownVulnerability()`.
- Al doilea test confirmă că remedierea nu strică aplicația: chiar FinPulse (origine din allowlist) citește profilul normal.
- Rezultatul real în CI: vs SECURE ambele teste trec (rularea https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083), vs VULNERABLE primul este un eșec așteptat, iar al doilea trece (rularea https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363).

> 💡 Știai că? Prima versiune a testului livra pagina atacatorului direct din Playwright (`page.route()`), fără server. În CI, testul a trecut și în modul **vulnerabil** („Expected to fail, but passed”): o pagină „inventată” de Playwright nu are adresă IP, iar Chromium (protecția *Local Network Access*) o tratează ca site public și blochează orice `fetch` către `localhost`, indiferent de CORS. Testul „verde” nu dovedea nimic. Lecția pentru QA: un test de securitate trebuie văzut **picând** pe varianta vulnerabilă înainte să ai încredere în verdele lui pe varianta reparată. De aceea suita rulează fiecare test în ambele moduri.

![Foto 4 — Controlul pașapoartelor la fostul punct de trecere Helmstedt–Marienborn](/images/sessions/security-testing-owasp/photos/sec_s2_border.jpg)
<span class="image-caption">**Foto 4** — Controlul pașapoartelor la fostul punct de trecere a frontierei Helmstedt–Marienborn. CORS este un punct de control al browserului: serverul spune ce origini au voie să treacă; un server care răspunde „da” oricui a desființat, de fapt, granița. Sursa: Vincent de Groot (videgro.net), Wikimedia Commons, licență CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Grensovergang-helmstedt-marienborn-paspoortcontrole-personenautos-04.JPG).</span>

### 6.5 Configurări CORS greșite pe care le cauți

![Fig. 11 — Când devine periculoasă o politică CORS](/images/sessions/security-testing-owasp/sec_s2/fig09_cors_decision.png)
<span class="image-caption">**Fig. 11** — Când devine periculoasă o politică CORS:</span>

- **Reflectarea oricărei origini** + `Allow-Credentials: true`: cea mai gravă, oricine citește datele victimei.
- **Acceptarea `null`**: atacatorul produce ușor originea `null`.
- **Validare greșită cu regex sau „ends with”**: `finpulse.test.evil.example` sau `evilfinpulse.test` trec un filtru care verifică doar că șirul conține sau se termină cu `finpulse.test`.
- **Acceptarea oricărui subdomeniu**: un subdomeniu preluat sau cu XSS devine poarta de intrare.
- **`ACAO: *` fără credențiale** pe un API care întoarce date doar pe baza IP-ului sau a rețelei interne: și asta poate fi problemă (API-uri intranet).
- Lipsa `Vary: Origin` când răspunsul diferă după origine poate amesteca răspunsurile în cache-uri.
- **Concluzia:** testul minim are patru origini: lipsă, din allowlist, străină, `null`; plus o variantă „care seamănă” (prefix/sufix).

::: warning 🐞 Raport de vulnerabilitate QualiAdept
**FP-SEC-201 – API-ul reflectă orice `Origin` cu `Access-Control-Allow-Credentials: true`; o pagină de pe alt origin citește datele utilizatorului autentificat**

| Câmp | Valoare |
|---|---|
| Clasificare | OWASP A05:2021 / A02:2025 Security Misconfiguration · API8:2023 · CWE-942 Permissive Cross-domain Policy with Untrusted Domains · WSTG-CLNT-07 |
| Severitate | **7.1 High** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:P/VC:H/VI:L/VA:N/SC:N/SI:N/SA:N` |
| Prioritate propusă | P1 – date personale și financiare ale oricărui utilizator care vizitează o pagină controlată de atacator |
| Mediu | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000`; Chromium (Playwright) |
| Cont folosit | `tenantA_user` (alice@alpha.finpulse.test) ca victimă |

**Pași de reproducere:**

1. Autentifică-te ca Alice (cookie-ul `fp_session` este setat în browser).
2. Trimite `GET /api/v1/profile` cu `Origin: http://attacker.localhost:8081`: răspunsul conține `Access-Control-Allow-Origin: http://attacker.localhost:8081` și `Access-Control-Allow-Credentials: true`.
3. Trimite preflight-ul `OPTIONS /api/v1/profile` cu aceeași origine, `Access-Control-Request-Method: PATCH` și `Access-Control-Request-Headers: authorization, content-type`: serverul permite metoda și header-ele cerute.
4. Deschide o pagină servită de pe alt port local (în testul Playwright: un mini-server pe `127.0.0.1`, port aleator, originea `http://localhost:<port>`) care execută `fetch('http://localhost:3000/api/v1/profile', {credentials:'include'})`.

**Rezultat așteptat:** pentru o origine care nu este în allowlist, răspunsul nu conține `Access-Control-Allow-Origin`; în browser, citirea este blocată.

**Rezultat obținut:** originea este reflectată cu credențiale; pagina de pe `http://localhost:<port>` citește profilul complet al Alicei (dovezi: transcrierea din 6.3 și testul Playwright `cors-browser.spec.ts`, eșuat în proiectul `vulnerable`). Și `Origin: null` este reflectat.

**Impact:** orice site care rulează pe o origine pe care browserul victimei o consideră „același site” (alt port, alt subdomeniu, o aplicație internă compromisă) sau orice site dacă cookie-ul ar avea `SameSite=None` poate citi datele utilizatorului autentificat și poate trimite modificări în numele lui (preflight-ul permite `PATCH`).

**Recomandare de remediere:** allowlist explicit de origini (`http://localhost:3000`, `http://localhost:3001` în laborator; domeniile reale ale aplicației în producție), comparație **exactă** a șirului (fără regex permisive, fără „ends with”), niciodată `null`, `Allow-Credentials` doar pentru originile din allowlist, `Vary: Origin` pe răspunsuri. Test de regresie automat în suita Playwright.

**Retest:** în `FINPULSE_MODE=secure`, originile străine și `null` nu primesc ACAO, preflight-ul nu le permite, iar testul `cors-browser.spec.ts` trece (rularea https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083) → **remediat (verificat)**.
:::

> 💡 Știai că? Dacă atacatorul ar putea folosi **doar** un site diferit (nu același site), cookie-urile `SameSite=Lax` implicite din Chrome ar bloca atacul, iar `AT` (cerințele de atac) ar deveni `P`: scorul scade la **6.0 (Medium)**. Asta nu înseamnă că bug-ul dispare: Firefox și Safari au alte reguli implicite, iar aplicația nu ar trebui să se bazeze pe comportamentul implicit al unui browser. Calculează ambele variante și explică-le în raport.

::: danger ⚖️ Doar pe medii autorizate
Demonstrația de impact se face **doar** cu pagini locale (un mini-server pe `127.0.0.1`, pornit și oprit de test) și cu conturile de test. Nu publica pe Internet o pagină care citește API-uri reale, nici „doar pentru demo”.
:::

## Capitolul 7: Rute operaționale, de diagnostic și GraphQL 🚪

::: info 🧠 Perspectivă
Fiecare framework vine cu „uși de serviciu”: endpoint-uri de monitorizare, de sănătate, de metrici, de documentație, de debug. Sunt utile pentru echipa de operațiuni, dar sunt **suprafață de atac** (Sesiunea 1, rândul ASM-10/ASM-15 din matrice). Cele mai multe incidente de configurare publică nu au nevoie de niciun exploit: cineva găsește o ușă de serviciu lăsată deschisă.
:::

### 7.1 Checklist-ul rutelor de verificat înainte de sign-off

| Rută (exemple) | Ce poate expune | Răspuns așteptat în producție | WSTG / CWE |
|---|---|---|---|
| `/.env`, `/config.json`, `/.git/HEAD`, `*.bak`, `*.old` | secrete, chei, istoricul codului | `404` (fișierele nu sunt servite deloc) | WSTG-CONF-04 · CWE-538 |
| `/metrics`, `/actuator/env`, `/actuator/heapdump`, `/server-status`, `/debug/pprof` | configurație, variabile de mediu, memorie, versiuni | `404` public; doar rețea internă + autentificare | WSTG-CONF-05 · CWE-497 |
| `/actuator/health`, `/healthz` | doar starea serviciului | `200 {"status":"UP"}`, fără detalii | – |
| `/swagger-ui`, `/api-docs`, `/openapi.json` | harta completă a API-ului | dezactivat sau protejat în producție | WSTG-CONF-05 |
| `/graphql` cu introspecție | schema completă: tipuri, câmpuri, mutații | introspecție dezactivată în producție | WSTG-APIT-01 · CWE-200 |
| `/uploads/` (listare de directoare) | lista tuturor fișierelor încărcate | `404` sau `403`, fără listare | WSTG-CONF-04 · CWE-548 |
| `robots.txt`, `sitemap.xml` | public prin definiție; uneori listează căi „secrete” | ok, dar verifici căile listate | WSTG-INFO-03 |

![Fig. 12 — Harta rutelor operaționale FinPulse și ce expune fiecare](/images/sessions/security-testing-owasp/sec_s2/fig10_ops_routes.png)
<span class="image-caption">**Fig. 12** — Harta rutelor operaționale FinPulse și ce expune fiecare:</span>

- În stânga, rutele pe care le inventariem; în dreapta, ce află un vizitator anonim din fiecare în modul vulnerabil.
- `/.env` și `/actuator/env` dau **secrete** (parola bazei de date, cheia JWT); cu `JWT_SECRET=secret`, în Sesiunea 3 vei putea semna singur un token de admin.
- `/metrics` dă versiuni și activitate; `/uploads/` dă lista fișierelor; `/graphql` dă harta API-ului.
- `/actuator/health` este singura rută care poate rămâne publică, dar doar cu `{"status":"UP"}`.
- **Concluzia:** o singură rută operațională expusă poate valora mai mult pentru atacator decât zece bug-uri de interfață.

### 7.2 Laborator: inventarul rutelor operaționale

::: info 🧪 Laborator FinPulse: rutele operaționale, vulnerabil vs. securizat
```console
qa@finpulse-lab:~$ for p in /.env /.git/HEAD /config.json /metrics \
  /actuator/health /actuator/env /actuator/heapdump /swagger-ui /api-docs \
  /uploads/ /robots.txt; do printf '%-20s %s\n' "$p" \
  "$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:3000$p")"; done
/.env                200
/.git/HEAD           404
/config.json         404
/metrics             200
/actuator/health     200
/actuator/env        200
/actuator/heapdump   404
/swagger-ui          404
/api-docs            404
/uploads/            200
/robots.txt          404

qa@finpulse-lab:~$ curl -s "http://localhost:3000/.env" | sed -E 's/=.+/=***/'
# FinPulse – FAKE secrets for the lab (never real)
NODE_ENV=***
DB_HOST=***
DB_USER=***
DB_PASSWORD=***
JWT_SECRET=***
STRIPE_KEY=***
AWS_ACCESS_KEY_ID=***
SMTP_PASSWORD=***

qa@finpulse-lab:~$ curl -s "http://localhost:3000/actuator/env" | jq -c \
  '(.propertySources[0].properties | keys?) // .'
["DB_PASSWORD","FINPULSE_MODE","JWT_SECRET","NODE_ENV","NODE_VERSION",
"STRIPE_KEY"]

qa@finpulse-lab:~$ curl -s "http://localhost:3000/actuator/health"
{"status":"UP"}
qa@finpulse-lab:~$ curl -s "http://localhost:3000/uploads/" | head -n 6
<!doctype html><html><head><title>Index of /uploads/</title></
head><body><h1>Index of /uploads/</h1><ul></ul></body></html>
```

Același inventar pe modul securizat:

```console
qa@finpulse-lab:~$ for p in /.env /.git/HEAD /config.json /metrics \
  /actuator/health /actuator/env /actuator/heapdump /swagger-ui /api-docs \
  /uploads/ /robots.txt; do printf '%-20s %s\n' "$p" \
  "$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:3000$p")"; done
/.env                404
/.git/HEAD           404
/config.json         404
/metrics             404
/actuator/health     200
/actuator/env        404
/actuator/heapdump   404
/swagger-ui          404
/api-docs            404
/uploads/            404
/robots.txt          404

qa@finpulse-lab:~$ curl -s "http://localhost:3000/.env" | sed -E 's/=.+/=***/'
{"error":"not_found","message":"Resource not found"}
qa@finpulse-lab:~$ curl -s "http://localhost:3000/actuator/env" | jq -c \
  '(.propertySources[0].properties | keys?) // .'
{"error":"not_found","message":"Resource not found"}

qa@finpulse-lab:~$ curl -s "http://localhost:3000/actuator/health"
{"status":"UP"}
qa@finpulse-lab:~$ curl -s "http://localhost:3000/uploads/" | head -n 6
{"error":"not_found","message":"Resource not found"}
```

- **Inventarul:** în vulnerabil, `/.env`, `/metrics`, `/actuator/env` și `/uploads/` răspund `200` oricui. În securizat, toate răspund `404`, cu excepția `/actuator/health`. Rutele care nu există în niciun mod (`/.git/HEAD`, `/swagger-ui`, `/robots.txt` etc.) răspund `404` în ambele: le păstrăm în checklist, pentru că în alte aplicații există.
- **`/.env` mascat:** am afișat doar **cheile** (`DB_PASSWORD=***`), nu valorile. În raport faci la fel: dovada este că fișierul se servește și ce tipuri de secrete conține, nu valoarea lor (regula 4 din Sesiunea 1).
- **`/actuator/env`:** proprietățile de mediu ale aplicației, inclusiv secrete (`DB_PASSWORD`, `JWT_SECRET`, `STRIPE_KEY`), sunt publice în vulnerabil. Comanda afișează doar numele cheilor (`keys`), nu valorile. Fișierul `.env` conține în plus `AWS_ACCESS_KEY_ID` și `SMTP_PASSWORD`: două surse diferite de scurgere pentru aceleași tipuri de secrete.
- **`/actuator/health`:** `{"status":"UP"}` în ambele moduri; un health check minimal este acceptabil și nu este un finding.
- **`/uploads/`:** listarea directorului arată numele tuturor fișierelor încărcate (în laborator, directorul este gol după reset).
:::

> 💡 Știai că? Pentru un `.env` real expus public, vectorul `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:N/VA:N/SC:H/SI:N/SA:N` (oricine, fără efort, citește secrete care dau acces și la **alte** sisteme, de exemplu baza de date) dă **9.2 (Critical)**, calculat cu codul oficial FIRST. Impactul asupra sistemelor ulterioare (`SC:H`) este cel care face diferența față de un simplu fingerprinting.

### 7.3 GraphQL: introspecția

Un API GraphQL are un singur endpoint (`/graphql`), iar clientul descrie în interogare ce date vrea. **Introspecția** este o funcție standard a GraphQL prin care clientul poate cere chiar **schema**: tipurile, câmpurile, argumentele și mutațiile. Este foarte utilă în dezvoltare (unelte ca GraphiQL o folosesc) și foarte periculoasă în producție: atacatorul primește gratuit documentația completă a API-ului, inclusiv câmpurile și mutațiile pe care interfața nu le folosește.

::: info 🧪 Laborator FinPulse: introspecția GraphQL, vulnerabil vs. securizat
```console
qa@finpulse-lab:~$ curl -si -X POST "http://localhost:3000/graphql" -H \
  'Content-Type: application/json' -d \
  '{"query":"{ __schema { types { name } } }"}' | head -n 1
HTTP/1.1 200 OK

qa@finpulse-lab:~$ curl -s -X POST "http://localhost:3000/graphql" -H \
  'Content-Type: application/json' -d \
  '{"query":"{ __schema { types { name } } }"}' | jq -c \
  '(.data.__schema.types // empty | map(.name)), (.errors // empty)'
["Query","Mutation","User","Report","Invoice","Order","Wallet","Transaction",
"Customer","AdminExport","String","Int","Float","Boolean","ID"]

qa@finpulse-lab:~$ curl -s -X POST "http://localhost:3000/graphql" -H \
  'Content-Type: application/json' -d \
  '{"query":"{ __type(name: \"User\") { name fields { name } } }"}' | jq -c '.'
{"data":{"__schema":{"queryType":{"name":"Query"},
"mutationType":{"name":"Mutation"},"types":[{"name":"Query"},{"name":"Mutation"},
{"name":"User"},{"name":"Report"},{"name":"Invoice"},{"name":"Order"},
{"name":"Wallet"},{"name":"Transaction"},{"name":"Customer"},
{"name":"AdminExport"},{"name":"String"},{"name":"Int"},{"name":"Float"},
{"name":"Boolean"},{"name":"ID"}]}}}
```

Aceleași interogări pe modul securizat:

```console
qa@finpulse-lab:~$ curl -si -X POST "http://localhost:3000/graphql" -H \
  'Content-Type: application/json' -d \
  '{"query":"{ __schema { types { name } } }"}' | head -n 1
HTTP/1.1 400 Bad Request

qa@finpulse-lab:~$ curl -s -X POST "http://localhost:3000/graphql" -H \
  'Content-Type: application/json' -d \
  '{"query":"{ __schema { types { name } } }"}' | jq -c \
  '(.data.__schema.types // empty | map(.name)), (.errors // empty)'
[{"message":"GraphQL introspection is disabled"}]

qa@finpulse-lab:~$ curl -s -X POST "http://localhost:3000/graphql" -H \
  'Content-Type: application/json' -d \
  '{"query":"{ __type(name: \"User\") { name fields { name } } }"}' | jq -c '.'
{"errors":[{"message":"GraphQL introspection is disabled"}]}
```

- În vulnerabil, `__schema` întoarce lista tipurilor, printre care `User`, `Wallet`, `AdminExport`: exact lista de ținte pentru Sesiunile 4 și 7.
- A treia cerere, `__type(name: "User")`, întoarce în laborator tot obiectul `__schema`, nu câmpurile tipului `User`: endpoint-ul demonstrativ răspunde la orice interogare de introspecție cu același răspuns fix. Pe un server GraphQL real, aceeași interogare ar întoarce lista câmpurilor tipului `User`.
- În securizat: `400` cu `GraphQL introspection is disabled`, pentru ambele interogări de introspecție.
- Endpoint-ul GraphQL din laborator implementează doar introspecția (este o demonstrație pentru S2); într-o aplicație reală ai testa în continuare autorizarea pe fiecare câmp și pe fiecare mutație, limitele de adâncime și de complexitate ale interogărilor.
:::

![Fig. 13 — Ce află atacatorul din introspecția GraphQL](/images/sessions/security-testing-owasp/sec_s2/fig11_graphql_introspection.png)
<span class="image-caption">**Fig. 13** — Ce află atacatorul din introspecția GraphQL:</span>

- O singură interogare `{ __schema { types { name } } }` dă lista tuturor tipurilor; o a doua, `__type(name: "User")`, dă câmpurile unui tip (pe un server GraphQL real; endpoint-ul demonstrativ al laboratorului întoarce aceeași schemă de tipuri).
- Din schemă, atacatorul află nume de câmpuri sensibile (de exemplu `passwordHash`, `apiKey`), mutații administrative și relații între obiecte.
- Fără introspecție, aceleași informații se obțin mult mai greu (prin ghicire sau din bundle-ul JavaScript).
- **Concluzia:** introspecția dezactivată nu repară autorizarea, dar elimină harta gratuită. Autorizarea pe câmp rămâne obligatorie.

::: warning 🕵️ Ochiul de Tester: Compară inventarul cu documentația și cu mediul
Rulează același inventar de rute pe **toate** mediile la care ai acces (dev, test, staging) și compară rezultatele. Diferențele sunt cele mai interesante: o rută de debug activă doar pe staging, un `swagger-ui` lăsat deschis într-un singur mediu, o versiune veche de API (`/api/v0`) care răspunde încă. Acestea sunt exact problemele din **API9:2023 Improper Inventory Management** și, de multe ori, configurările care ajung „din greșeală” în producție.
:::

## Capitolul 8: Configurarea mediilor, automatizarea verificărilor și co-pilotul AI ⚙️

::: info 🧠 Perspectivă
Aproape toate problemele din această sesiune au aceeași cauză: o aplicație corectă, rulată cu o **configurație** greșită. Debug activ în producție, valori implicite nesigure, un fișier `.env` copiat în directorul public, un dashboard intern publicat fără parolă. În cursul de Linux ai învățat să verifici permisiunile fișierelor și variabilele de mediu pe un runner; aici aplicăm aceeași disciplină la nivel de aplicație și de mediu.
:::

### 8.1 Paritatea mediilor și configurațiile implicite

| Verificare | De ce contează | Cum verifici |
|---|---|---|
| Modul de rulare (`NODE_ENV=production`, profil Spring `prod`, `DEBUG=False`) | modul de dezvoltare afișează stack trace-uri și activează rute de debug | eroare provocată + inventarul rutelor |
| Secretele vin din variabile de mediu sau dintr-un seif, nu din fișiere în directorul public | `.env` servit static = secrete publice | `GET /.env`, căutare în bundle-ul JS |
| Conturi și parole implicite schimbate (admin/admin, `123456`) | cea mai veche problemă de configurare | listă de verificare a componentelor (bază de date, dashboard-uri, broker) |
| Dashboard-uri și console interne (Kubernetes, Grafana, Kibana, Jenkins) neexpuse public | o consolă fără parolă este acces direct la infrastructură | inventarul porturilor și al subdomeniilor, cu acordul echipei de infrastructură |
| Header-e de securitate setate în același loc pentru toate răspunsurile (proxy sau middleware comun) | altfel unele rute rămân fără ele | auditul header-elor pe 5 tipuri de răspuns |
| CORS configurat din aceeași listă de origini în toate mediile | allowlist-ul „temporar” de pe staging ajunge în producție | testul cu patru origini |
| Diferențele dintre medii sunt documentate și justificate | „pe staging merge” ascunde configurații diferite | comparația inventarelor |

![Fig. 14 — Auditul de configurare în 5 minute: fluxul QualiAdept](/images/sessions/security-testing-owasp/sec_s2/fig12_five_minute_audit.png)
<span class="image-caption">**Fig. 14** — Auditul de configurare în 5 minute: fluxul QualiAdept:</span>

- **Minutul 1:** header-ele pe pagina principală și pe un răspuns API (scriptul `header_audit.sh`).
- **Minutul 2:** fingerprinting (`Server`, `X-Powered-By`, `TRACE`).
- **Minutul 3:** erori provocate (id invalid, JSON stricat): stack trace sau mesaj generic?
- **Minutul 4:** CORS cu patru origini (lipsă, allowlist, străină, `null`) + preflight.
- **Minutul 5:** inventarul rutelor operaționale și introspecția GraphQL.
- **Concluzia:** cinci minute, cinci categorii, aceeași ordine la fiecare release candidate. Rezultatul intră în Matricea Suprafeței de Atac și, pentru tot ce se poate automatiza, în suita Playwright.

![Fig. 15 — Paritatea mediilor: aceeași aplicație, configurații diferite](/images/sessions/security-testing-owasp/sec_s2/fig15_environment_parity.png)
<span class="image-caption">**Fig. 15** — Paritatea mediilor: aceeași aplicație, configurații diferite:</span>

- Coloanele sunt mediile (dev, test/staging, producție), rândurile sunt configurațiile din tabelul de mai sus.
- Unele diferențe sunt **intenționate** (debug doar în dev, introspecție doar pe VPN în staging, allowlist CORS cu domeniile fiecărui mediu); altele nu au voie să existe (header-ele de securitate lipsă, conturi implicite, console publice).
- **Concluzia:** cere echipei acest tabel, completat, înainte de sign-off. Orice celulă pe care nimeni nu o poate explica este un risc.

### 8.2 Matricea de testare a sesiunii (WSTG)

| ID | Ce verifici | Cum | WSTG | Rezultat așteptat (securizat) |
|---|---|---|---|---|
| CF-01 | Header-ele de securitate sunt prezente pe toate tipurile de răspuns | `header_audit.sh`, DevTools | WSTG-CONF-12, WSTG-CONF-07, WSTG-CONF-14 (latest) | CSP cu nonce, HSTS 1 an, XFO DENY, nosniff, Referrer-Policy, Permissions-Policy |
| CF-02 | Valorile header-elor sunt sigure | `header_audit.sh` (verificarea „slab”) | WSTG-CONF-12 | fără `'unsafe-inline'`, `*`, `max-age=0` |
| CF-03 | Serverul nu anunță produsul și versiunea | `curl -sI` | WSTG-INFO-02, WSTG-INFO-08 | fără `X-Powered-By`, fără versiune în `Server` |
| CF-04 | Metodele HTTP inutile sunt dezactivate | `curl -X TRACE`, `OPTIONS` | WSTG-CONF-06 | `TRACE` → `405` |
| CF-05 | Erorile sunt generice, fără stack trace | input invalid, JSON stricat | WSTG-ERRH-01, WSTG-ERRH-02 | `400` cu mesaj generic; `500` cu `correlationId` |
| CF-06 | CORS: origine străină și `null` nu sunt reflectate | `curl` cu 4 origini + Playwright în browser | WSTG-CLNT-07 | fără ACAO pentru origini necunoscute |
| CF-07 | CORS: preflight-ul nu permite metode și header-e pentru origini necunoscute | `curl -X OPTIONS` | WSTG-CLNT-07 | `204` fără ACAO |
| CF-08 | Fișierele de configurare și backup nu sunt servite | inventarul de rute | WSTG-CONF-04 | `404` |
| CF-09 | Interfețele de administrare și diagnostic nu sunt publice | inventarul de rute | WSTG-CONF-05 | `404` / autentificare; health minimal |
| CF-10 | Introspecția GraphQL este dezactivată | `POST /graphql` cu `__schema` | WSTG-APIT-01 | `400 GraphQL introspection is disabled` |
| CF-11 | Listarea directoarelor este dezactivată | `GET /uploads/` | WSTG-CONF-04 | `404` |
| CF-12 | Paginile cu date personale nu se păstrează în cache | `curl -sI` pe pagini după login | WSTG-ATHN-06 | `Cache-Control: no-store` |

### 8.3 Suita Playwright a sesiunii

Fișierul `security-tests/tests/s2/misconfiguration.spec.ts` din laborator automatizează aproape toată matricea de mai sus: header-ele pe trei tipuri de răspuns, fingerprinting-ul, schimbarea nonce-ului CSP, erorile generice, CORS (străin și allowlist), rutele expuse, introspecția GraphQL și `TRACE`. Iată două dintre teste, exact cum sunt în suită:

```typescript
test('CSP nonce changes on every response', async ({ request, labMode }) => {
  knownVulnerability(labMode, 'A05 no CSP');
  const a = (await request.get('/login')).headers()['content-security-policy'];
  const b = (await request.get('/login')).headers()['content-security-policy'];
  expect(a).toBeTruthy();
  expect(a).not.toEqual(b);
});
```

```typescript
test('CORS: a foreign origin is NOT reflected', async ({ request, labMode }) => {
  knownVulnerability(labMode, 'A05 CORS reflects any Origin with credentials');
  const r = await request.get('/api/v1/reports', { headers: { Origin: 'https://evil.example' } });
  expect(r.headers()['access-control-allow-origin']).toBeUndefined();
  const pre = await request.fetch('/api/v1/reports', {
    method: 'OPTIONS',
    headers: { Origin: 'https://evil.example', 'Access-Control-Request-Method': 'DELETE' },
  });
  expect(pre.headers()['access-control-allow-origin']).toBeUndefined();
});
```

Al treilea fișier al sesiunii, `cors-browser.spec.ts`, l-ai văzut în secțiunea 6.4: el demonstrează impactul CORS în browser, nu doar header-ele. Rularea, ca în Sesiunea 1:

```bash
cd security-tests
npx playwright test tests/s2 --project=secure        # totul verde
npx playwright test tests/s2 --project=vulnerable    # finding-urile apar ca „expected to fail”
```

> 💡 Știai că? În Sesiunea 8, aceleași teste devin o **poartă de securitate** în GitHub Actions, alături de **OWASP ZAP baseline scan**. ZAP baseline este un scaner **pasiv**: nu trimite payload-uri, doar analizează răspunsurile și semnalează exact categoriile din această sesiune (header-e lipsă, cookie-uri fără atribute, divulgarea versiunilor). Ce verifici azi manual vei vedea raportat automat la fiecare pull request.

::: warning 🕵️ Ochiul de Tester: Găsit în propriul laborator – parola în URL (ZAP 10024)
Laboratorul cursului a trecut el însuși prin această poartă, iar ZAP a găsit un defect real pe care nimeni nu îl observase. La a treia rulare a pipeline-ului `security-gates` (https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48078438677), ZAP baseline a raportat pe modul **securizat** avertismentul **10024 – Information Disclosure: Sensitive Information in URL**: în timpul explorării (*spider*), ZAP a trimis formularul de login fără să ruleze JavaScript-ul paginii și a ajuns la `GET /login?email=…&password=…`.

**Cauza.** Formularul de login nu avea atributele `method` și `action`, pentru că pagina îl trimitea prin JavaScript (`fetch` cu JSON). Fără JavaScript (un crawler, un browser vechi, o pagină încărcată pe jumătate, un utilizator care apasă Enter prea devreme), browserul folosește valorile implicite: `GET` către aceeași pagină, cu toate câmpurile în query string. Parola ar fi ajuns în istoricul browserului, în log-urile serverului și ale proxy-urilor și în header-ul `Referer`. Testele Playwright nu l-au prins, pentru că ele rulează mereu cu JavaScript activ.

**Remedierea.** Toate formularele conduse de JavaScript au primit `method="post"` și un `action` explicit (login: `action="/api/v1/auth/login"`, comentariile și avatarul cu ruta lor din API, formularul de profil cu `method="post"`), în ambele moduri. **Retestul:** la rularea următoare, ZAP vs SECURE a raportat 0 FAIL și 0 WARN. În versiunea finală a laboratorului (v4), formularele au primit și token-ul anti-CSRF (`csrf_token` ascuns + cookie-ul `fp_csrf`, vezi 2.1), iar ZAP confirmă și asta: `PASS: Absence of Anti-CSRF Tokens [10202]` în rularea https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083 (0 FAIL, 0 WARN). Regula 10202 nu mai este ignorată: problema a fost reparată, nu acceptată ca risc.

**Lecția pentru QA:** fiecare unealtă vede altceva. Playwright verifică comportamentul pe care l-ai descris; un scaner pasiv ca ZAP găsește ce nu ți-a trecut prin cap să descrii. Un formular fără `method` e un caz de test la fel de bun ca un header lipsă: verifică în *Elements* atributele `method`/`action` ale fiecărui formular și încearcă pagina cu JavaScript dezactivat.
:::

### 8.4 Co-pilotul AI pentru revizuirea configurației

::: info 🤖 Co-pilot AI – prompt + guardrails
AI-ul este util pentru a **explica** o politică CSP lungă, pentru a propune o politică mai strictă și pentru a-ți aminti header-e la care nu te-ai gândit. Este periculos când îi dai secrete reale sau când îi accepți „din cap” afirmații despre ce browser suportă ce.

**Prompt-șablon:**

```text
Ești un inginer QA specializat în securitatea aplicațiilor web (OWASP A05:2021 / A02:2025).
Îți dau header-ele unui răspuns HTTP de pe un mediu de TEST (secretele sunt mascate cu ***).
<lipește aici ieșirea `curl -sI https://staging.exemplu.test/`>
Sarcina:
1. Fă un tabel: header, valoare, verdict (OK / SLAB / LIPSĂ / FINGERPRINTING), motiv, id WSTG.
2. Pentru Content-Security-Policy: explică fiecare directivă și marchează sursele periculoase
   ('unsafe-inline', 'unsafe-eval', *, data:, domenii prea largi).
3. Propune o politică mai strictă și spune ce ar putea strica în interfață (de verificat de echipă).
4. Nu inventa header-e care nu apar în listă. Marchează cu [DE VERIFICAT] orice afirmație
   despre suportul browserelor sau despre header-e depreciate.
```

**Guardrails – ce NU crezi pe cuvânt:**

- **Header-e depreciate prezentate ca obligatorii** (`X-XSS-Protection: 1; mode=block`, `Expect-CT`, HPKP): verifică în OWASP HTTP Headers Cheat Sheet.
- **Politici CSP „gata de producție”** generate de AI: aproape întotdeauna strică ceva (scripturi inline, fonturi, analytics). Se testează întâi cu `Content-Security-Policy-Report-Only`.
- **Afirmații despre CORS** de tipul „browserul blochează oricum”: verifică în browser (testul din 6.4), nu în chat.
- **Secrete reale:** nu lipi niciodată valorile din `.env`, token-uri sau cookie-uri de sesiune într-un asistent AI. Maschează-le înainte (`***`).
- **Severitatea:** decizia de severitate și scorul CVSS rămân ale tale, calculate în calculatorul FIRST.
:::

### 8.5 Fișă de recapitulare

| Subiect | De reținut | Unealtă / verificare |
|---|---|---|
| Anatomia HTTP | Header-ele răspunsului și corpul erorilor spun cel mai mult | `curl -sI`, `curl -i`, DevTools Network |
| CSP | `default-src 'self'`, `script-src` cu nonce nou, `object-src 'none'`, `frame-ancestors 'none'`; fără `'unsafe-inline'` | `header_audit.sh`, consola DevTools |
| HSTS | `max-age=31536000` (un an), `includeSubDomains`; doar pe HTTPS; `preload` pentru prima vizită | `curl -sI` pe HTTPS |
| Alte header-e | `nosniff`, `DENY` / `frame-ancestors`, `strict-origin-when-cross-origin`, `Permissions-Policy`, COOP, `no-store` | `header_audit.sh` |
| Fingerprinting | Fără `X-Powered-By`, fără versiuni în `Server`, `TRACE` → `405`, `/metrics` privat | `curl -sI`, `curl -X TRACE` |
| Erori | Input invalid → `4xx` generic; neprevăzut → `500` + `correlationId`; detaliile doar în log | input invalid, JSON stricat |
| CORS | Allowlist exact; niciodată reflectare sau `null` cu credențiale; testezi și preflight-ul | `curl` cu 4 origini, Playwright în browser |
| Rute operaționale | `.env`, `actuator/env`, `metrics`, listări, introspecție → `404` / privat | inventarul de rute |
| Medii | Producția fără debug, fără valori implicite, fără console publice; diferențele documentate | comparația inventarelor |
| OWASP | A05:2021 → **A02:2025** Security Misconfiguration; erorile → și **A10:2025** | clasificare dublă în rapoarte |

## Laboratoare Interactive FinPulse (în Browser) 🛡️

::: tip ⚡ Practică Instant (fără Docker necesar)
Auditează antetele de securitate, fișierele de configurare expuse și politica CORS direct în browser în modurile **Vulnerabil (`:3000`)** și **Securizat (`:3001`)** — sau comută pe **🐳 Localhost** pentru instanța ta locală FinPulse.
:::

<SecurityLab id="sec-lab-s2-headers" />

<SecurityLab id="sec-lab-s2-cors" />

<SecurityLab id="sec-lab-s2-actuator" />

## Capitolul 9: Provocări interactive și misiunea practică 🎮

::: info 🧠 Perspectivă
Cele **15 provocări** de mai jos sunt cele de pe pagina Sesiunii 2 din LMS-ul QualiAdept (componenta interactivă de provocări): alegi răspunsul, apeși **Verifică** și primești imediat explicația. Progresul tău este salvat după **ID-ul** provocării. Ordinea este progresivă: întâi provocările **Ușor**, apoi **Mediu**, apoi **Avansat** (5 ușoare, 7 medii, 3 avansate); fiecare are trecută secțiunea din suport pe care o exersează. Încearcă fiecare provocare înainte de a citi soluția din Anexă: majoritatea au un distractor plauzibil, construit după greșelile pe care le fac cel mai des testerii la început.

| Nivel | Provocări | Ce îți cere |
|---|---|---|
| Ușor | 9.1–9.5 | recunoști conceptul din capitol, aplicat pe FinPulse |
| Mediu | 9.6–9.12 | combini două idei sau citești o ieșire reală de laborator |
| Avansat | 9.13–9.15 | găsești defectul subtil dintr-un artefact (vector, scenariu, cod de test) |
:::

> 💡 Știai că? Componenta LMS afișează explicația și varianta corectă și după un răspuns greșit. Citește explicația până la capăt, nu te opri la culoarea verde: insigna „Rezolvat” arată că ai bifat provocarea, nu că ai înțeles-o.

### 9.1 Unde vezi că browserul a blocat citirea?

<InteractiveChallenge id="sec-s2-9" />

### 9.2 Auditul Header-elor HTTP de Securitate

<InteractiveChallenge id="sec-s2-2" />

### 9.3 Cât înseamnă un an în HSTS?

<InteractiveChallenge id="sec-s2-7" />

### 9.4 Metoda HTTP care îți întoarce propria cerere

<InteractiveChallenge id="sec-s2-8" />

### 9.5 Depistează scurgerea de informații din răspunsul de eroare

<InteractiveChallenge id="sec-s2-1" />

### 9.6 Header-ul prezent, dar fără efect

<InteractiveChallenge id="sec-s2-4" />

### 9.7 Ce se întâmplă când controlul nu poate decide?

<InteractiveChallenge id="sec-s2-12" />

### 9.8 Testul CORS pas cu pas

<InteractiveChallenge id="sec-s2-6" />

### 9.9 Când devine periculoasă o politică CORS?

<InteractiveChallenge id="sec-s2-3" />

### 9.10 Care răspunsuri sunt findings de configurare?

<InteractiveChallenge id="sec-s2-5" />

### 9.11 Câmpul de introspecție care dă harta API-ului

<InteractiveChallenge id="sec-s2-14" />

### 9.12 Auditul de configurare de 5 minute, în ordine

<InteractiveChallenge id="sec-s2-13" />

### 9.13 Același site, dar origini diferite

<InteractiveChallenge id="sec-s2-11" />

### 9.14 Allowlist-ul CORS care acceptă și origini străine

<InteractiveChallenge id="sec-s2-10" />

### 9.15 De ce testul CSP cere pagina de două ori?

<InteractiveChallenge id="sec-s2-15" />

### 9.16 Misiunea practică: „Auditul de 5 minute” pentru release candidate-ul FinPulse

Echipa FinPulse îți cere sign-off-ul de configurare pentru release-ul de vineri. Lucrezi pe laborator, în ambele moduri.

**Livrabile:**

1. **Raportul auditului de 5 minute** (Fig. 14) pentru modul vulnerabil: un tabel cu cele 12 verificări din matricea 8.2, rezultatul obținut și verdictul.
2. **Două rapoarte de vulnerabilitate** complete în formatul QualiAdept, alese dintre finding-urile tale (de exemplu: `/.env` expus și stack trace-ul de la `/reports/abc`), fiecare cu vector CVSS 4.0 calculat în calculatorul FIRST.
3. **Retestul** pe modul securizat: același tabel, cu toate verificările trecute (sau cu explicația, dacă una nu trece).
4. **Un test Playwright nou** în `security-tests/tests/s2/`, care verifică un lucru încă neacoperit de suită (idei: `Cache-Control: no-store` pe `GET /api/v1/profile`, header-ele de securitate pe un răspuns `404`, `Origin: null` nereflectat).
5. **Bonus:** extinde `header_audit.sh` ca să primească o listă de URL-uri dintr-un fișier și să se termine cu cod de ieșire `1` dacă orice header lipsește (ca să poată opri un job de CI).

**Criterii de acceptanță ale misiunii:**

- fiecare verificare are cererea exactă și răspunsul relevant (status + header-ele sau corpul, cu secretele mascate);
- rapoartele au clasificarea OWASP 2021 **și** 2025, CWE, WSTG, vector CVSS și o recomandare de remediere concretă;
- testul Playwright trece în proiectul `secure` și eșuează (marcat cu `knownVulnerability`) în proiectul `vulnerable`;
- nicio cerere nu a fost trimisă în afara laboratorului local.

## Capitolul Bonus: Trei incidente reale de configurare 📰

::: info 🧠 Perspectivă
Niciunul dintre incidentele de mai jos nu a avut nevoie de un exploit sofisticat. O consolă fără parolă, o setare implicită pe care nimeni nu a schimbat-o și un header care spunea „da” oricui. Toate trei se încadrează în **A05:2021 / A02:2025 Security Misconfiguration** și toate trei ar fi fost prinse de auditul de 5 minute din această sesiune.
:::

### B.1 Tesla (2018): consola Kubernetes fără parolă și minarea de criptomonede

În februarie 2018, echipa de cercetare a firmei de securitate cloud **RedLock** a publicat descoperirea unei console de administrare **Kubernetes** a Tesla accesibile de pe Internet **fără parolă**. Într-unul dintre containerele vizibile din consolă se aflau credențiale de acces la contul cloud AWS al companiei. Atacatorii ajunseseră acolo înaintea cercetătorilor și foloseau infrastructura Tesla pentru **cryptojacking** (minarea de criptomonede pe resursele altcuiva), cu măsuri de ascundere: un pool de minare nelistat public, trafic ascuns în spatele unui CDN și consum de procesor ținut intenționat scăzut, ca să nu declanșeze alerte. Conform declarațiilor de atunci, Tesla a remediat rapid problema după notificare și a transmis că impactul s-a limitat la vehicule de test interne, fără date ale clienților.

![Foto 5 — Un Tesla Model S](/images/sessions/security-testing-owasp/photos/sec_s2_tesla.jpg)
<span class="image-caption">**Foto 5** — Un Tesla Model S. Incidentul din 2018 nu a avut legătură cu mașinile clienților, ci cu o consolă de infrastructură uitată deschisă: o problemă de configurare, nu de produs. Sursa: Steve Jurvetson, Wikimedia Commons, licență CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Red,_White_and_Blue_(Tesla_Model_S).jpg).</span>

**Lecția pentru QA:** consolele de administrare ale infrastructurii (Kubernetes Dashboard, Jenkins, Grafana, Kibana) sunt rute operaționale exact ca `/actuator/env`, doar la alt nivel. Inventarul suprafeței de atac trebuie să includă și **porturile și subdomeniile** infrastructurii, verificate împreună cu echipa de operațiuni. Iar faptul că atacatorii minau „discret” arată de ce **A09 (logging și alertare)** contează: fără alerte pe consumul neobișnuit, abuzul poate dura luni.

### B.2 Microsoft Power Apps portals (2021): aproximativ 38 de milioane de înregistrări expuse de o setare implicită

În august 2021, cercetătorii firmei **UpGuard** au anunțat că zeci de organizații care foloseau **Microsoft Power Apps portals** (printre ele companii mari și instituții publice care gestionau, de exemplu, programe de vaccinare și de urmărire a contacților COVID-19) expuseseră public, în total, aproximativ **38 de milioane** de înregistrări, inclusiv date personale. Cauza nu a fost o vulnerabilitate de cod, ci o **configurare implicită**: listele de date ale portalurilor puteau fi expuse printr-un API OData, iar dacă opțiunea de permisiuni pe tabel nu era activată explicit, datele erau accesibile anonim. Microsoft a schimbat ulterior comportamentul implicit, astfel încât permisiunile să fie aplicate din oficiu, și a publicat unelte de verificare pentru clienți.

![Foto 6 — Clădirea 92 din campusul Microsoft de la Redmond](/images/sessions/security-testing-owasp/photos/sec_s2_microsoft.jpg)
<span class="image-caption">**Foto 6** — Clădirea 92 din campusul Microsoft de la Redmond. Incidentul Power Apps arată că și o platformă matură poate avea o valoare implicită care, în mâinile a sute de clienți, devine o problemă de securitate. Sursa: Jiaqian AirplaneFan, Wikimedia Commons, licență CC BY 3.0 (https://commons.wikimedia.org/wiki/File:Building_92_of_Microsoft_Redmond_Campus_-_panoramio.jpg).</span>

**Lecția pentru QA:** „setarea implicită” este o decizie de design cu impact de securitate (A04:2021 / A06:2025 *Insecure Design* se întâlnește aici cu *Misconfiguration*). Pentru fiecare platformă low-code sau SaaS pe care o configurează echipa ta, adaugă în matrice un rând „ce date expune API-ul platformei unui vizitator anonim?” și testează-l cu o cerere fără autentificare, ca în inventarul din 7.2.

### B.3 James Kettle (2016): „Exploiting CORS misconfigurations for Bitcoins and bounties”

În 2016, cercetătorul **James Kettle** (PortSwigger) a prezentat la conferința OWASP AppSec USA și a publicat pe blogul PortSwigger studiul *Exploiting CORS misconfigurations for Bitcoins and bounties*. Analizând aplicații reale (multe în programe de bug bounty), a arătat că reflectarea origini, încrederea în originea `null` și validările greșite de domeniu (verificarea prefixului sau sufixului) erau surprinzător de frecvente, inclusiv pe API-uri cu credențiale. Exemplul care a dat titlul: pe o platformă de tranzacționare cu bitcoini, configurația CORS i-ar fi permis unui site rău-intenționat să citească datele sensibile ale utilizatorilor autentificați, suficient, după relatarea lui, pentru a le pune în pericol fondurile. Problema a fost raportată responsabil.

![Foto 7 — O monedă bitcoin fizică](/images/sessions/security-testing-owasp/photos/sec_s2_bitcoin.jpg)
<span class="image-caption">**Foto 7** — O monedă „fizică” bitcoin, obiect de colecție. Studiul lui James Kettle a arătat că o singură linie de configurare CORS poate pune în pericol fonduri reale, fără niciun bug în logica aplicației. Sursa: Bits86, Wikimedia Commons, licență CC0 (dedicare în domeniul public) (https://commons.wikimedia.org/wiki/File:2014_Pure_Gold_Physical_Bitcoin_China_Mint.jpg).</span>

**Lecția pentru QA:** testul CORS cu patru origini din această sesiune (lipsă, allowlist, străină, `null`) plus o origine „care seamănă” acoperă exact tiparele găsite de Kettle. Este un test de un minut, ușor de automatizat, care merită pus în suita de regresie a oricărui API cu credențiale.

::: info 🧪 Exercițiu de reflexie
Pentru fiecare dintre cele trei incidente, scrie un singur rând în Matricea Suprafeței de Atac (punct de intrare, canal, autentificare, verificare OWASP, WSTG) care, testat la timp, ar fi prins problema. Care dintre ele ar fi putut fi prins de un scaner automat și care doar de un om?
:::

## Anexa: Soluții și indicații

::: details 🔑 Afișează soluțiile și indicațiile (click pentru a deschide)

### Soluțiile provocărilor interactive (Capitolul 9)

#### 9.1 – Unde vezi că browserul a blocat citirea? (`sec-s2-9`, Ușor)

**Răspuns corect:** B) Console: mesajul de eroare „blocked by CORS policy…”.

**Explicație:** B – corect: tab-ul Console arată blocările făcute de browser (CORS, încălcări CSP). Network arată ce a răspuns serverul (aici `200` fără `Access-Control-Allow-Origin`), iar Console arată ce a făcut browserul cu răspunsul. Ai nevoie de amândouă ca dovadă. A – greșit: Application → Cookies e util pentru atributele cookie-ului (S3/S6), dar nu arată blocarea CORS. C – greșit: nonce-ul ține de CSP, nu de CORS. D – greșit: în Sources cauți rute ascunse în bundle, nu decizii CORS. E – greșit: durata nu spune nimic despre politica de origine. Regula din 1.2: găsești în browser sau ZAP, demonstrezi și automatizezi cu `curl` și Playwright.

#### 9.2 – Auditul Header-elor HTTP de Securitate (`sec-s2-2`, Ușor)

**Răspuns corect:** A + B + C

**Explicație:** A, B, C – corecte: HSTS obligă browserul să folosească doar HTTPS (fără downgrade), `nosniff` oprește interpretarea unui fișier ca alt tip MIME (de ex. un upload „imagine” rulat ca script), iar CSP limitează sursele de scripturi, stiluri și frame-uri (a doua linie de apărare contra XSS). D – greșit: `X-Powered-By: Express` (trimis de FinPulse VULNERABLE, alături de `Server: FinPulse/1.0.0 (Node.js v22)`) nu protejează nimic. Header-ul ajută doar la fingerprinting, așa că se elimină (`app.disable('x-powered-by')`), la fel ca versiunea din `Server`.

#### 9.3 – Cât înseamnă un an în HSTS? (`sec-s2-7`, Ușor)

**Variante acceptate:** `31536000`, `max-age=31536000`, `31536000 s`, `31536000s`, `31536000 secunde`, `31536000 seconds`, `31.536.000`, `31,536,000`

**Explicație:** 365 × 24 × 3600 = 31536000 secunde, deci `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`. Ca QA verifici că header-ul vine doar pe răspunsuri HTTPS (pe HTTP browserul îl ignoră) și că `max-age` nu e `0`. Valoarea `max-age=0` șterge politica din browser. Valori mici, de tipul `300`, sunt doar pentru testarea inițială. `86400` înseamnă o singură zi.

#### 9.4 – Metoda HTTP care îți întoarce propria cerere (`sec-s2-8`, Ușor)

**Variante acceptate:** `TRACE`, `-X TRACE`, `curl -X TRACE`

**Explicație:** TRACE – nu are nicio utilizare legitimă într-o aplicație modernă. Istoric a fost folosită ca să citească header-e altfel protejate (Cross-Site Tracing). Fix: `405` + `Allow: GET, HEAD, POST, PATCH, DELETE, OPTIONS` (exact ce face FinPulse secure). OPTIONS e preflight-ul CORS, nu un echo, HEAD întoarce doar header-ele răspunsului, iar GET/DELETE nu repetă cererea. Clasificare: A05:2021 / A02:2025, WSTG-CONF-06 (HTTP Methods).

#### 9.5 – Depistează scurgerea de informații din răspunsul de eroare (`sec-s2-1`, Ușor)

**Răspuns corect:** Linia 3: `"trace": "PostgresError at /srv/finpulse/api/ledger.ts:112 (PostgreSQL 16.2, host: db-internal-01:5432)"`

**Explicație:** Linia 3 expune stack trace-ul, calea fișierului pe server (`/srv/finpulse/api/ledger.ts:112`), versiunea PostgreSQL și hostname-ul intern `db-internal-01:5432`, adică exact informațiile de care un atacator are nevoie ca să-și aleagă exploit-ul (A05:2021, CWE-209, WSTG-ERRH-01). Liniile 1–2 sunt normale (status + tip de conținut). Linia 4 (`correlationId`) e practica bună: clientul primește doar mesajul generic și ID-ul, iar detaliile rămân în log-ul serverului.

#### 9.6 – Header-ul prezent, dar fără efect (`sec-s2-4`, Mediu)

**Răspuns corect:** Linia 1: `Content-Security-Policy: default-src * 'unsafe-inline' 'unsafe-eval'`

**Explicație:** Linia 1: `default-src *` permite orice origine, `'unsafe-inline'` permite `<script>` inline și handler-e `onerror=`, iar `'unsafe-eval'` permite `eval()`. Practic CSP-ul nu blochează niciun XSS. Varianta securizată din FinPulse: `default-src 'self'; script-src 'self' 'nonce-…'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'`. Celelalte linii au valori bune: HSTS de 1 an, `nosniff`, Referrer-Policy strictă, Permissions-Policy restrictivă, `X-Frame-Options: DENY` (pentru clickjacking, S6). De reținut: un header prezent nu înseamnă că protejează, verifici mereu și valoarea.

#### 9.7 – Ce se întâmplă când controlul nu poate decide? (`sec-s2-12`, Mediu)

**Răspuns corect:** C) Defect „fail open” (A10:2025 / A07:2021): controlul trebuie să respingă cererea când nu poate decide.

**Explicație:** C – corect: e un caz clasic de „fail open”. Verificarea semnăturii aruncă o excepție, codul o prinde și continuă, deci autentificarea dispare exact când o dependență cade. Regula e „fail closed”: răspunzi cu `503`/`401` și nu servești date. În 2025 categoria nouă A10 Mishandling of Exceptional Conditions acoperă exact acest tip de logică, iar în numerotarea 2021 îl legi de A07 (autentificare). A – greșit: un atacator ar trebui doar să provoace pana (sau să aștepte una). B – greșit: nivelul de log e secundar față de cererile lăsate să treacă. D – greșit: pana controlată e metoda de test recomandată, iar defectul e real. E – greșit: un cache nu repară un control care lasă totul să treacă.

#### 9.8 – Testul CORS pas cu pas (`sec-s2-6`, Mediu)

**Răspuns corect:**

1. Trimite cererea de bază cu token-ul `tenantA_user`, fără header `Origin`, și notează răspunsul
2. Retrimite aceeași cerere cu `Origin: http://attacker.localhost:8081`
3. Inspectează `Access-Control-Allow-Origin` și `Access-Control-Allow-Credentials` din răspuns
4. Demonstrează impactul: o pagină locală servită pe `http://attacker.localhost:8081` citește răspunsul cu `fetch(…, {credentials:'include'})`
5. Raportează și retestează în `FINPULSE_MODE=secure`: originea neautorizată nu mai primește `Access-Control-Allow-Origin`

**Explicație:** Baseline → schimbi o singură variabilă (`Origin`) → citești dovada din header-e → demonstrezi impactul real în browser (doar local) → raport + retest pe SECURE. Dacă sari peste baseline nu poți arăta că diferența vine din `Origin`. Dacă sari peste demonstrația de impact, raportul rămâne „teoretic” și primește prioritate mică. Retestul închide bucla: în SECURE, originea neautorizată nu primește `Access-Control-Allow-Origin` (allowlist: doar `http://localhost:3000` și `http://localhost:3001`).

#### 9.9 – Când devine periculoasă o politică CORS? (`sec-s2-3`, Mediu)

**Răspuns corect:** B) Orice site malițios vizitat de victimă poate face cereri autentificate și citi datele ei private.

**Explicație:** B – corect: dacă serverul reflectă orice `Origin` și trimite și `Access-Control-Allow-Credentials: true`, browserul permite paginii atacatorului (`fetch(url, {credentials:'include'})`) să citească răspunsul cu datele victimei (A05:2021, CWE-942, WSTG-CLNT-07). A – greșit: CORS e aplicat de browser pe baza răspunsului serverului, iar cookie-ul victimei chiar se trimite. Tocmai de aceea e periculos. C – greșit: preflight-ul nu e riscul, scurgerea de date este. D – greșit: browserul blochează doar `*` cu credentials; o origine reflectată explicit trece.

#### 9.10 – Care răspunsuri sunt findings de configurare? (`sec-s2-5`, Mediu)

**Răspuns corect:** A + B + C

**Explicație:** A – corect: un `.env` servit public expune secrete (aici false, de lab). Cu `JWT_SECRET=secret` poți semna token-uri de admin (S3). B – corect: `/actuator/env` expune configurația și eventual credențiale, deci trebuie dezactivat sau pus sub autentificare de admin, pe o rețea internă. C – corect: introspecția GraphQL activă în producție dă oricui harta completă a API-ului. Se dezactivează sau se restricționează. D – greșit: `401` fără token e exact comportamentul corect, iar mesajul e generic. E – greșit: un health check minimal, fără detalii, e acceptabil (în SECURE `/.env` și `/actuator/env` dau `404`, iar GraphQL răspunde `400` „GraphQL introspection is disabled”).

#### 9.11 – Câmpul de introspecție care dă harta API-ului (`sec-s2-14`, Mediu)

**Variante acceptate:** `__schema`, `{ __schema { types { name } } }`, `__schema { types { name } }`, `query { __schema { types { name } } }`

**Explicație:** `__schema` – interogarea `{ __schema { types { name } } }` întoarce toate tipurile. Pe un server GraphQL complet, `__type(name: "User") { fields { name } }` îți dă apoi câmpurile unui tip (ex. `passwordHash`, `apiKey`); lab-ul FinPulse implementează doar `__schema`, așa că în modul vulnerabil aceeași cerere întoarce tot lista de tipuri. În FinPulse secure: `400 {"errors":[{"message":"GraphQL introspection is disabled"}]}`. `__type` dă un singur tip, iar `__typename` dă doar numele tipului obiectului curent. Introspecția dezactivată nu repară autorizarea per câmp, dar elimină harta gratuită (A05:2021 / A02:2025, API9:2023).

#### 9.12 – Auditul de configurare de 5 minute, în ordine (`sec-s2-13`, Mediu)

**Răspuns corect:**

1. Header-ele de securitate pe pagina principală și pe un răspuns API (`header_audit.sh`)
2. Fingerprinting: `Server`, `X-Powered-By`, metoda `TRACE`
3. Erori provocate (id invalid, JSON stricat): stack trace sau mesaj generic?
4. CORS cu patru origini (niciuna, permisă, străină, `null`) + preflight
5. Inventarul rutelor operaționale și introspecția GraphQL

**Explicație:** Ordinea din 8.1 (Fig. 14): minutul 1 – header-ele, minutul 2 – fingerprinting, minutul 3 – erorile provocate, minutul 4 – CORS cu patru origini și preflight, minutul 5 – rutele operaționale (`/.env`, `/metrics`, `/actuator/*`, `/uploads/`) și GraphQL. Contează mai puțin ordinea „corectă” în sine și mai mult faptul că e ACEEAȘI la fiecare release: așa compari rezultatele între versiuni și între medii. Rezultatele intră în Attack Surface Matrix, iar ce se poate automatiza intră în suita Playwright.

#### 9.13 – Același site, dar origini diferite (`sec-s2-11`, Avansat)

**Răspuns corect:** A + B

**Explicație:** A – corect: diferă doar portul, deci origini diferite pe același site (de aceea un cookie fără SameSite strict ajunge și pe celălalt port). B – corect: subdomenii diferite ale aceluiași domeniu înregistrabil (`finpulse.example`), deci același site și origini diferite. Un subdomeniu preluat sau cu XSS devine punct de intrare. C – greșit: `:443` e portul implicit al https, deci e aceeași origine. D – greșit: `finpulse-example.com` e alt domeniu înregistrabil, deci alt site. E – greșit: schema diferă, deci și originea, și site-ul diferă. Contează pentru S3/S6: `SameSite` compară site-uri, iar CORS compară origini.

#### 9.14 – Allowlist-ul CORS care acceptă și origini străine (`sec-s2-10`, Avansat)

**Răspuns corect:** Linia 4: `if (origin.endsWith('localhost:3000') || origin.endsWith('localhost:3001')) {`

**Explicație:** Linia 4: `endsWith` nu e o comparație exactă. `http://evillocalhost:3000` sau `http://attacker.localhost:3000` se termină tot cu `localhost:3000`, deci sunt reflectate cu `Allow-Credentials: true` (capcana „ends with” din 6.5, CWE-942). Fix: `if (ALLOWED.includes(origin))`, adică o comparație exactă cu lista de la linia 1, care altfel nu e folosită. Liniile 5–6 sunt corecte DOAR pentru originile din allowlist. Linia 8 (`Vary: Origin`) e corectă: răspunsul depinde de origine, deci cache-urile nu trebuie să amestece răspunsurile. Testul minim are patru origini (niciuna, permisă, străină, `null`) plus o variantă „look-alike”.

#### 9.15 – De ce testul CSP cere pagina de două ori? (`sec-s2-15`, Avansat)

**Răspuns corect:** D) Ca să dovedească faptul că nonce-ul se schimbă la fiecare răspuns (un nonce fix poate fi refolosit).

**Explicație:** D – corect: un nonce e valabil doar dacă e imprevizibil și unic per răspuns (FinPulse secure: 16 octeți aleatori, base64, nou la fiecare răspuns). Dacă e fix, un XSS stocat poate include `<script nonce="valoarea-veche">`, iar CSP-ul îl acceptă. `a !== b` dovedește că valoarea se schimbă, iar `toBeTruthy()` dovedește că header-ul există. A – greșit: testul folosește API-ul `request`, fără cache de browser, și compară ambele valori. B – greșit: nu se măsoară nimic legat de timp. C – greșit: testul cere exact opusul, ca valorile să DIFERE. E – greșit: nu există o asemenea regulă. Pe `vulnerable`, `knownVulnerability` marchează testul ca eșec așteptat, pentru că acolo CSP lipsește.

### Exercițiile de reflexie – indicații

- **Capitolul 1:** pe multe aplicații, răspunsurile `404` vin din alt strat (proxy, CDN, framework) decât pagina principală și nu au header-ele de securitate. Dacă diferă, ai găsit un finding de configurare (CF-01).
- **Capitolul 2:** primul bug raportat ar trebui să fie lipsa CSP pe paginile HTML (impact mare în combinație cu orice XSS), urmată de `X-Powered-By`/`Server` cu versiuni (impact mic, reparație de o linie). Argumentul contează mai mult decât alegerea.
- **Capitolul 4:** cele mai frecvente scurgeri de versiune sunt header-ele `Server`/`X-Powered-By`, paginile de eroare implicite și numele fișierelor din bundle-ul JavaScript (de exemplu `jquery-3.4.1.min.js`).
- **Bonus:** Tesla → rând pentru consola Kubernetes (port public, autentificare: lipsă, WSTG-CONF-05); Power Apps → rând pentru API-ul OData al portalului (anonim, WSTG-ATHZ-02 / CONF-05); Kettle → rândul CORS (WSTG-CLNT-07). Un scaner prinde ușor primul și al treilea; al doilea cere înțelegerea datelor expuse.

### Misiunea practică – soluție de referință pentru testul Playwright

Un test posibil pentru `Cache-Control` pe profil, plus cele două idei suplimentare (header-ele pe `404`, `Origin: null`). În CI, cele 3 teste trec vs SECURE (rularea https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083) și sunt eșecuri așteptate vs VULNERABLE (rularea https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363):

```typescript
import { test, expect, USERS, knownVulnerability } from '../../lib/fixtures';

// QualiAdept · Security Testing (OWASP) · Sesiunea 2 – soluția de referință a
// misiunii practice
// Răspunsurile cu date personale nu trebuie păstrate în cache (WSTG-ATHN-06,
// matricea S2: CF-12).
test.describe('S2 · misiune: Cache-Control pe date personale', () => {
  test.beforeEach(async ({ lab }) => lab.reset());

  test('GET /api/v1/profile are Cache-Control: no-store', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'A05 sensitive response cacheable (no Cache-Control: no-store)');
    const headers = await lab.as(USERS.alice);
    const r = await request.get('/api/v1/profile', { headers });
    expect(r.status()).toBe(200);
    expect(r.headers()['cache-control'] ?? '').toContain('no-store');
  });

  test('header-ele de securitate apar și pe un răspuns 404', async ({ request, labMode }) => {
    knownVulnerability(labMode, 'A05 missing security headers on error responses');
    const r = await request.get('/api/v1/nu-exista');
    expect(r.status()).toBe(404);
    expect(r.headers()['x-content-type-options']).toBe('nosniff');
    expect(r.headers()['content-security-policy']).toContain("default-src 'self'");
  });

  test('Origin: null nu este reflectat', async ({ request, labMode }) => {
    knownVulnerability(labMode, 'A05 CORS trusts the null origin');
    const r = await request.get('/api/v1/reports', { headers: { Origin: 'null' } });
    expect(r.headers()['access-control-allow-origin']).toBeUndefined();
  });
});
```

### Misiunea practică – soluție de referință pentru extensia `header_audit.sh`

Ideea: scriptul citește URL-urile dintr-un fișier, rulează aceleași verificări și numără liniile marcate `✗` sau `!`; dacă există cel puțin una, se termină cu `exit 1`, ceea ce oprește un job de CI. Codul complet este în arhiva sesiunii (`examples/s2/tools/header_audit_ci.sh`); la final afișează `REZULTAT: OK` sau `REZULTAT: EȘEC – header-e lipsă sau slabe`.
:::
