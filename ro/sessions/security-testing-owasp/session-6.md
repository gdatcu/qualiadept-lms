# Sesiunea 6: Securitate Client-Side — XSS, CSRF, Clickjacking și Upload de Fișiere

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/security-testing-owasp/session-6.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="https://github.com/gdatcu/qualiadept-security-testing-owasp" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>Laborator FinPulse pe GitHub</a>
</div>

În Sesiunea 5 ai urmărit date care ajung într-un interpretor de pe **server**: motorul SQL, filtrul MongoDB, shell-ul. Sesiunea 6 mută privirea pe celălalt capăt al conexiunii: **browserul utilizatorului**. Browserul este, la rândul lui, un interpretor, poate cel mai complex pe care îl vei testa vreodată: parsează HTML, construiește DOM-ul, execută JavaScript, trimite automat cookie-uri, încarcă pagini în ferestre ascunse, deschide fișiere pe care tu le-ai considerat „doar imagini”. Fiecare dintre aceste comportamente utile poate fi întors împotriva utilizatorului dacă aplicația nu le controlează.

Vestea bună pentru un inginer QA este că vulnerabilitățile client-side se văd: un `alert` care apare, un transfer făcut din altă pagină, un buton ascuns sub un joc, un fișier SVG care rulează cod. Le poți demonstra cu DevTools, cu `curl` și, mai ales, cu **Playwright**, care rulează un browser real și poate verifica automat că un payload **nu** s-a executat. În această sesiune înveți să testezi patru familii de probleme pe laboratorul FinPulse și să verifici remedierile până la header-ul HTTP și linia de cod.

**La finalul acestei sesiuni vei putea:**

- să explici de ce XSS este tot o **injecție** (A03:2021 / A05:2025, CWE-79), doar că interpretorul este browserul, și să recunoști cele trei forme: **stored**, **reflected** și **DOM-based**;
- să identifici **contextul de ieșire** al unei valori (corpul HTML, un atribut, un șir JavaScript, un URL, CSS) și să alegi sonda și encoding-ul potrivite;
- să găsești **sink-urile** periculoase din JavaScript (`innerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `location`) și să le deosebești de cele sigure (`textContent`, `setAttribute` pe atribute non-executabile);
- să evaluezi remedierile: encoding contextual, sanitizare cu allowlist (DOMPurify), escape-ul automat al framework-urilor și „ușile lor de ieșire”, **Content-Security-Policy** cu nonce, cookie-uri `HttpOnly`;
- să testezi **CSRF** pe un formular cu autentificare prin cookie și să verifici apărările: `SameSite`, token anti-CSRF, verificarea `Origin`;
- să testezi **clickjacking** și să verifici `frame-ancestors` / `X-Frame-Options`;
- să testezi un **upload de fișiere** pentru SVG cu script, tip falsificat, *magic bytes*, mărime, nume cu `../` și modul în care fișierul este servit înapoi;
- să scrii rapoartele de vulnerabilitate cu vectori CVSS 4.0 și o matrice Playwright care verifică, în browser, că niciun payload nu se execută în niciun context.

::: danger ⚖️ Doar pe medii autorizate
Payload-urile din această sesiune rulează în **browserul tău**, pe paginile laboratorului. Regulile rămân cele din Sesiunea 5, cu câteva adăugiri specifice:

- Toate cererile merg **exclusiv** către laboratorul FinPulse local (`http://localhost:3000` vulnerabil, `http://localhost:3001` securizat) sau către OWASP Juice Shop rulat local.
- Payload-urile XSS sunt **dovezi**, nu atacuri: `alert(document.domain)` sau o variabilă `window.__xss = 1` pe care o citește testul. Nu scrii niciodată cod care trimite cookie-uri, token-uri sau apăsări de taste către un server, nici măcar „către localhost, ca exemplu”.
- Paginile „atacatorului” (`/__lab/evil/csrf.html`, `/__lab/evil/clickjack.html`) sunt servite de laborator și țintesc **doar** laboratorul. Nu publici niciodată o pagină de acest tip pe internet, nici pentru o demonstrație internă.
- Fișierele de test pentru upload sunt construite de tine, inofensive (un SVG cu `alert`, un HTML redenumit `.png`, un PNG de 8 octeți). Nu încarci niciodată malware real, nici „eșantioane EICAR” pe sisteme care nu îți aparțin.
- Folosește un **profil de browser separat** pentru laborator (sau fereastra privată a Playwright): nu testa XSS în browserul în care ești autentificat în aplicațiile reale ale firmei.
:::

> 💡 Știai că? Termenul „Cross-Site Scripting” vine de la Microsoft, care l-a folosit la începutul anilor 2000 pentru atacurile în care un site încărca script pe altul. Abrevierea a devenit **XSS**, nu CSS, ca să nu fie confundată cu foile de stil. Blocurile marcate cu promptul `qa@finpulse-lab:~$` provin din scripturile `examples/s6/` ale laboratorului; toate ieșirile sunt **transcrieri reale** din rularea GitHub Actions `transcripts` (https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303). Valorile care se schimbă la fiecare rulare (JWT, token-uri anti-CSRF, nonce-uri CSP, UUID-uri, date) sunt mascate de scripturi (`<JWT>`, `<48 hex>`, `<random>`, `<uuid>`, `<data>`); restul este exact ce a răspuns laboratorul.

## Capitolul 1: Browserul ca interpretor 🌐

::: info 🧠 Perspectivă
În Sesiunea 2 ai citit header-ele de securitate (CSP, `X-Frame-Options`, `nosniff`) ca pe o listă de verificat. Acum vei vedea **de ce** există fiecare: CSP limitează ce scripturi rulează după o injecție, `frame-ancestors` oprește clickjacking-ul, `nosniff` împiedică browserul să „ghicească” un tip de fișier periculos. În Sesiunea 3 ai verificat atributele cookie-ului de sesiune; `HttpOnly` și `SameSite` sunt, de fapt, apărări client-side. Sesiunea aceasta leagă totul.
:::

### 1.1 Aceeași origine, aceleași drepturi

Browserul izolează site-urile după **origine**: schemă + host + port (`http://localhost:3000` și `http://localhost:3001` sunt origini diferite, ai văzut în Sesiunea 2). Regula de bază, *Same-Origin Policy*, spune că un script poate citi și modifica doar paginile și răspunsurile propriei origini. De aici vine puterea XSS: dacă un atacator reușește să facă **pagina ta** să execute **scriptul lui**, acel script rulează cu originea ta. Poate citi tot ce vede utilizatorul, poate trimite cereri autentificate în numele lui, poate rescrie pagina. Browserul nu are cum să deosebească scriptul programatorului de cel injectat: ambele au venit de la același server.

![Fig. 1 — Anatomia unui XSS: serverul trimite date, browserul le interpretează ca cod](/images/sessions/security-testing-owasp/sec_s6/fig01_xss_anatomy.png)
<span class="image-caption">**Fig. 1** — Anatomia unui XSS: serverul trimite date, browserul le interpretează ca cod:</span>

- **(1)** Atacatorul trimite o valoare care conține marcaj HTML: `<img src=x onerror=alert(document.domain)>`.
- **(2)** Serverul o salvează sau o reflectă **fără encoding**, lipită în HTML-ul paginii.
- **(3)** Browserul victimei parsează răspunsul: pentru el, `<img>` este un element real, iar `onerror` un handler de eveniment real.
- **(4)** Imaginea `x` nu se încarcă, handler-ul rulează, în **originea aplicației**, cu acces la DOM, la cookie-urile care nu sunt `HttpOnly` și la orice API pe care utilizatorul îl poate apela.
- **Concluzia:** mecanismul este identic cu SQL Injection: date lipite într-un text interpretat de altcineva. Diferă doar interpretorul și, deci, sondele și remedierea.

### 1.2 Cele trei forme de XSS

![Fig. 2 — Stored, reflected și DOM-based XSS: de unde vine payload-ul și unde devine cod](/images/sessions/security-testing-owasp/sec_s6/fig02_xss_types.png)
<span class="image-caption">**Fig. 2** — Stored, reflected și DOM-based XSS: de unde vine payload-ul și unde devine cod:</span>

- **Stored (persistent):** payload-ul este salvat pe server (un comentariu, un nume afișat, un câmp de profil) și livrat **fiecărui** utilizator care deschide pagina. Cel mai grav: victima nu trebuie să facă nimic neobișnuit. În FinPulse: comentariile rapoartelor și `displayName`.
- **Reflected:** payload-ul vine în cerere (de obicei în URL) și este întors imediat în răspuns. Victima trebuie să deschidă un link pregătit. În FinPulse: căutarea `/search?q=`.
- **DOM-based:** serverul nu vede niciodată payload-ul. JavaScript-ul paginii citește o **sursă** controlată de atacator (`location.hash`, `location.search`, `postMessage`, `localStorage`) și o scrie într-un **sink** care interpretează HTML. În FinPulse: `/dashboard#welcome=`.
- **Concluzia:** pentru tester, forma decide **unde** cauți și **cu ce** demonstrezi: stored și reflected se văd în răspunsul HTTP (`curl`), DOM XSS se vede doar într-un browser care rulează JavaScript-ul paginii (DevTools, Playwright).

### 1.3 Contextul de ieșire decide totul

Aceeași valoare poate ajunge în locuri foarte diferite ale unei pagini, iar fiecare loc are alte caractere periculoase. O valoare sigură într-un loc poate fi periculoasă în altul.

![Fig. 3 — Contextele de ieșire dintr-o pagină HTML și encoding-ul cerut de fiecare](/images/sessions/security-testing-owasp/sec_s6/fig03_output_contexts.png)
<span class="image-caption">**Fig. 3** — Contextele de ieșire dintr-o pagină HTML și encoding-ul cerut de fiecare:</span>

- **Corpul HTML** (`<h2>Rezultate pentru: VALOARE</h2>`): periculoase sunt `<` și `&`. Encoding HTML: `<` → `&lt;`, `>` → `&gt;`, `&` → `&amp;`.
- **Atribut între ghilimele** (`<input value="VALOARE">`): periculoase sunt ghilimelele care închid atributul. Encoding de atribut: `"` → `&quot;`, `'` → `&#39;`, plus cele de mai sus. Un atribut **fără** ghilimele (`value=VALOARE`) se rupe și la un simplu spațiu.
- **Atribut executabil** (`href`, `src`, `on*`, `style`): encoding-ul nu ajunge. `href="javascript:…"` este perfect valid ca text; aici trebuie validată **schema** (doar `https:`), iar handler-ele `on*` nu primesc niciodată date.
- **Șir JavaScript** (`var name = 'VALOARE';`): periculoase sunt `'`, `\`, newline și, mai ales, `</script>`, care închide blocul indiferent de ghilimele. Soluția: datele ajung în JavaScript ca JSON într-un atribut `data-*` sau dintr-un `fetch`, nu lipite în script.
- **URL** (`/reports?q=VALOARE`): encoding procentual (`encodeURIComponent`) pentru componente.
- **Concluzia:** „am escapat datele” nu este un răspuns complet. Întrebarea corectă este „cu ce encoding, pentru ce context?”. Acesta este și primul lucru pe care îl verifici la code review.

| Context | Sondă de detecție | Semn de vulnerabilitate | Răspuns sigur |
|---|---|---|---|
| Corp HTML | `<b>qa</b>`, apoi `<img src=x onerror=alert(document.domain)>` | textul apare **îngroșat**, apoi `alert` | `&lt;b&gt;qa&lt;/b&gt;` vizibil ca text |
| Atribut cu ghilimele | `"><b>qa</b>` | atributul se închide, `<b>` devine element | `&quot;&gt;&lt;b&gt;…` în sursă |
| Atribut fără ghilimele | `qa onmouseover=alert(1)` | atribut nou în element | valoarea între ghilimele + encoding |
| `href` / `src` | `javascript:alert(document.domain)` | linkul rulează cod la click | linkul refuzat sau `#` |
| Șir JavaScript | `';alert(1);//`, `</script><b>qa</b>` | script rupt, cod nou | datele în JSON / `data-*` |
| DOM (hash) | `#welcome=<img src=x onerror=…>` | cod rulat fără nicio cerere la server | text afișat literal |

> 💡 Știai că? Sonda `<b>qa</b>` este cea mai „politicoasă” detecție XSS posibilă: nu rulează nimic, dar îți arată imediat dacă marcajul tău a devenit HTML (textul apare îngroșat). Mulți testeri o folosesc ca prim pas, înainte de orice `alert`, mai ales pe medii partajate unde un `alert` ar deranja alți colegi.

![Foto 1 — Pictură stencil pe un zid, semnată de artistul Tona](/images/sessions/security-testing-owasp/photos/sec_s6_stencil.jpg)
<span class="image-caption">**Foto 1** — Pictură stencil pe un zid din Vang Vieng (Laos), semnată de artistul german Tona. Un stored XSS seamănă cu un mesaj pictat pe un perete public: cine trece pe acolo îl vede, fără să fi cerut. Diferența este că, în browser, „desenul” poate și acționa în numele trecătorului. Sursa: Basile Morin (fotografie; lucrare de Tona), Wikimedia Commons, licență CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Street_art_stencil_painting_of_a_boy_popping_out_from_behind_a_wall,_by_German_artist_Tona,_in_Vang_Vieng,_Laos.jpg).</span>

### 1.4 Ce poate face, concret, un XSS

Un raport XSS fără impact concret este ușor de amânat („e doar un alert”). Ca tester, trebuie să poți explica ce ar putea face un script injectat **în această aplicație**, fără să o faci:

- **Acțiuni în numele utilizatorului:** orice cerere pe care utilizatorul o poate face, scriptul o poate face și el, cu aceleași cookie-uri (`fetch('/api/v1/…', {credentials: 'same-origin'})`). În FinPulse: un transfer, schimbarea profilului, invitarea unui utilizator. Token-urile anti-CSRF nu ajută: scriptul rulează în pagină și le poate citi.
- **Furtul sesiunii:** dacă cookie-ul de sesiune nu are `HttpOnly`, `document.cookie` îl conține. În FinPulse vulnerabil, `fp_session` este exact așa (Sesiunea 3).
- **Citirea datelor afișate:** tot ce vede utilizatorul (rapoarte, sume, IBAN-uri) se află în DOM.
- **Phishing în pagină:** un formular fals de „reconectare” afișat pe domeniul real, cu certificatul real.
- **Propagarea:** un stored XSS care scrie la rândul lui payload-ul în profilul victimei se răspândește singur. Este exact mecanismul viermelui Samy din 2005 (Bonus).

::: warning 🕵️ Ochiul de Tester: Caută ieșirile, nu doar intrările
În Sesiunea 5 ai pornit de la intrări. Pentru XSS e mai eficient să pornești de la **ieșiri**: fiecare loc din interfață în care apare text introdus de un utilizator (nume, comentarii, titluri de rapoarte, nume de fișiere, mesaje de eroare care repetă inputul, notificări, e-mailuri HTML, exporturi PDF). Fă o listă de „locuri de afișare” și, pentru fiecare, notează contextul (corp, atribut, script, URL) și **cine** îl vede: doar autorul (self-XSS, impact mic) sau și alți utilizatori, poate un administrator (impact mare).
:::

## Capitolul 2: Laborator — stored, reflected și XSS în atribut 🧪

::: info 🧠 Perspectivă
Testezi trei pagini FinPulse cu contul `tenantA_user` (Alice). Pentru fiecare, faci același lucru ca în Sesiunea 5: baseline, sondă, contrast vulnerabil/securizat, dovadă minimă. Dovada XSS are însă două niveluri: **în răspunsul HTTP** (marcajul ajunge neschimbat în HTML, se vede cu `curl`) și **în browser** (payload-ul chiar se execută, se vede cu DevTools sau Playwright). Raportul are nevoie de amândouă.
:::

### 2.1 Stored XSS în comentariile unui raport

Pagina `/reports/1043401` afișează comentariile raportului. Comentariile vin de la `GET /api/v1/reports/1043401/comments`, iar JavaScript-ul paginii le pune în DOM cu `div.innerHTML = c.body`. Comentariile pot conține formatare legitimă: primul comentariu din seed are `<b>septembrie</b>`. Întrebarea de test este deci: **„formatarea permisă este filtrată sau este acceptat orice HTML?”**.

::: info 🧪 Laborator FinPulse: stored XSS în comentarii, modul vulnerabil
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -X POST \
  "http://localhost:3000/api/v1/reports/1043401/comments" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"body":"Verificat <img src=x onerror=alert(document.domain)> <b>ok</b>"}' | jq \
  '{id, authorName, body}'
{
  "id": 4,
  "authorName": "Alice Popescu",
  "body": "Verificat <img src=x onerror=alert(document.domain)> <b>ok</b>"
}

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/reports/1043401/comments" \
  -H "Authorization: Bearer $TOKEN" | jq -r \
  '.items[] | "\(.id) \(.authorName): \(.body)"'
1 Alice Popescu: Am verificat soldurile pe <b>septembrie</b> – OK.
2 Andrei Ionescu (Admin): Mulțumesc! Trimit raportul la board.
4 Alice Popescu: Verificat <img src=x onerror=alert(document.domain)> <b>ok</b>

qa@finpulse-lab:~$ curl -s "http://localhost:3000/reports/1043401" | grep -o \
  'div.innerHTML = c.body;.*\*/'
div.innerHTML = c.body; /* VULNERABLE: raw HTML from the database */
```

- `POST` cu `Verificat <img src=x onerror=alert(document.domain)> <b>ok</b>` întoarce `201` și corpul **identic** cu ce ai trimis. Serverul nu a filtrat nimic.
- Lista comentariilor conține comentariul 4 cu `<img … onerror=…>` intact, alături de `<b>septembrie</b>` din seed. API-ul livrează HTML brut oricui deschide raportul.
- Ultima comandă arată sink-ul din pagină: `div.innerHTML = c.body; /* VULNERABLE: raw HTML from the database */`. HTML brut + `innerHTML` = cod executat la fiecare afișare. Dacă un administrator deschide raportul, scriptul rulează cu drepturile lui.

Pentru dovada în browser, deschide `http://localhost:3000/reports/1043401` (autentificat ca Alice): apare dialogul `alert` cu textul `localhost`. Acesta este punctul în care te oprești.
:::

::: info 🧪 Laborator FinPulse: stored XSS în comentarii, modul securizat
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -X POST \
  "http://localhost:3000/api/v1/reports/1043401/comments" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"body":"Verificat <img src=x onerror=alert(document.domain)> <b>ok</b>"}' | jq \
  '{id, authorName, body}'
{
  "id": 4,
  "authorName": "Alice Popescu",
  "body": "Verificat &lt;img src=x onerror=alert(document.domain)&gt; <b>ok</b>"
}

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/reports/1043401/comments" \
  -H "Authorization: Bearer $TOKEN" | jq -r \
  '.items[] | "\(.id) \(.authorName): \(.body)"'
1 Alice Popescu: Am verificat soldurile pe <b>septembrie</b> – OK.
2 Andrei Ionescu (Admin): Mulțumesc! Trimit raportul la board.
4 Alice Popescu: Verificat &lt;img src=x onerror=alert(document.domain)&gt; <b>ok</b>

qa@finpulse-lab:~$ curl -s "http://localhost:3000/reports/1043401" | grep -o \
  'div.innerHTML = c.body;.*\*/'
div.innerHTML = c.body; /* body already sanitised server-side (allowlist) + CSP with non
ce */
```

- Comentariul este **salvat așa cum a fost scris** (codul laboratorului: `body: text // stored as typed`), dar **la ieșire** API-ul trece corpul printr-un sanitizer cu allowlist (`b i em strong p br ul ol li a[href http/https]`). Rezultatul: `&lt;img src=x onerror=alert(document.domain)&gt;` (afișat ca text) și `<b>ok</b>` (formatare păstrată).
- `<b>septembrie</b>` din seed rămâne îngroșat: remedierea nu a stricat funcționalitatea legitimă.
- Pagina folosește tot `innerHTML`, dar cu un corp deja sanitizat și sub o politică CSP cu nonce: chiar dacă un handler inline ar scăpa de sanitizer, browserul ar refuza să-l execute (Capitolul 4).
:::

> 💡 Știai că? Alegerea „salvez brut, curăț la afișare” are un motiv practic: dacă regulile de sanitizare se schimbă (de exemplu, se adaugă `<u>` în allowlist), datele vechi se afișează corect cu noile reguli, fără migrare. Dezavantajul: **fiecare** cale de ieșire trebuie să aplice sanitizarea (API, export CSV, e-mail, PDF). La retest verifici toate căile, nu doar pagina.

### 2.2 Reflected XSS în căutare și XSS în contextul de atribut

Căutarea din centrul de ajutor repetă termenul căutat în titlul rezultatelor: `<h2>Rezultate pentru: …</h2>`. Profilul afișează numele într-un câmp de formular: `<input id="displayName" value="…">`. Două contexte diferite, două sonde diferite.

::: info 🧪 Laborator FinPulse: reflected XSS și XSS în atribut, modul vulnerabil
```console
qa@finpulse-lab:~$ curl -s -G "http://localhost:3000/search" --data-urlencode \
  'q=export' | grep -A1 'Rezultate pentru'
<h2>Rezultate pentru: export</h2>
<ul><li>Cum export rapoartele cash-flow</li></ul>

qa@finpulse-lab:~$ curl -s -G "http://localhost:3000/search" --data-urlencode \
  'q=<script>alert(document.domain)</script>' | grep 'Rezultate pentru'
<h2>Rezultate pentru: <script>alert(document.domain)</script></h2>

qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -X PATCH "http://localhost:3000/api/v1/profile" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"displayName":"\"><img src=x onerror=alert(document.domain)>"}' | jq -r \
  '.displayName'
"><img src=x onerror=alert(document.domain)>

qa@finpulse-lab:~$ curl -s "http://localhost:3000/profile" -H \
  "Authorization: Bearer $TOKEN" | grep -o 'Nume afișat.*</label>'
Nume afișat <input id="displayName" name="displayName" value=""><img src=x onerror=alert
(document.domain)>"></label>
```

- **Baseline:** `q=export` produce titlul `Rezultate pentru: export` și un rezultat. Funcționalitatea legitimă merge.
- **Reflected:** `q=<script>alert(document.domain)</script>` ajunge în `<h2>` **neschimbat**. Orice link de forma `http://localhost:3000/search?q=%3Cscript%3E…` trimis unei victime execută scriptul în pagina FinPulse.
- **Atribut:** `PATCH /api/v1/profile` acceptă `displayName` = `"><img src=x onerror=alert(document.domain)>` (este un șir valid). Pagina `/profile` produce `value=""><img src=x onerror=alert(document.domain)>">`: ghilimelele trimise de tine închid atributul `value`, `>` închide elementul `<input>`, iar `<img>` devine un element nou. Este stored XSS în context de atribut: Alice îl declanșează la fiecare vizită a profilului, iar numele ei apare și în alte pagini.
:::

::: info 🧪 Laborator FinPulse: reflected XSS și XSS în atribut, modul securizat
```console
qa@finpulse-lab:~$ curl -s -G "http://localhost:3000/search" --data-urlencode \
  'q=export' | grep -A1 'Rezultate pentru'
<h2>Rezultate pentru: export</h2>
<ul><li>Cum export rapoartele cash-flow</li></ul>

qa@finpulse-lab:~$ curl -s -G "http://localhost:3000/search" --data-urlencode \
  'q=<script>alert(document.domain)</script>' | grep 'Rezultate pentru'
<h2>Rezultate pentru: &lt;script&gt;alert(document.domain)&lt;/script&gt;</h2>

qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -X PATCH "http://localhost:3000/api/v1/profile" -H \
  "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"displayName":"\"><img src=x onerror=alert(document.domain)>"}' | jq -r \
  '.displayName'
"><img src=x onerror=alert(document.domain)>

qa@finpulse-lab:~$ curl -s "http://localhost:3000/profile" -H \
  "Authorization: Bearer $TOKEN" | grep -o 'Nume afișat.*</label>'
Nume afișat <input id="displayName" name="displayName" value="&quot;&gt;&lt;img src=x on
error=alert(document.domain)&gt;"></label>
```

- Căutarea afișează `&lt;script&gt;alert(document.domain)&lt;/script&gt;`: utilizatorul vede textul exact pe care l-a căutat, dar browserul nu mai vede un element `<script>`.
- În profil, valoarea este codificată pentru context de atribut: `value="&quot;&gt;&lt;img …&gt;"`. Browserul decodează entitățile **în interiorul** atributului, deci câmpul afișează exact numele trimis, iar structura paginii rămâne neschimbată.
- Observă că serverul **a acceptat** numele în ambele moduri. Remedierea nu este să interzici ghilimelele într-un nume (`O'Brien` este legitim), ci să le codifici la afișare.
:::

![Fig. 4 — Stored XSS pas cu pas: de la comentariul lui Alice la sesiunea administratorului](/images/sessions/security-testing-owasp/sec_s6/fig04_stored_xss_flow.png)
<span class="image-caption">**Fig. 4** — Stored XSS pas cu pas: de la comentariul lui Alice la sesiunea administratorului:</span>

- **(1)** Un utilizator cu drept de comentariu salvează un comentariu cu payload.
- **(2)** API-ul îl stochează și îl livrează nesanitizat.
- **(3)** Un administrator deschide raportul; pagina pune comentariul în DOM cu `innerHTML`.
- **(4)** Scriptul rulează în sesiunea administratorului: poate apela orice rută de admin, iar `fp_session` fără `HttpOnly` poate fi citit.
- **(5)** În modul securizat lanțul se rupe de două ori: sanitizerul transformă payload-ul în text, iar CSP-ul cu nonce ar bloca oricum handler-ul inline.
- **Concluzia:** severitatea unui stored XSS depinde de **cine** vede datele. Un comentariu vizibil doar autorului este un bug minor; unul vizibil administratorilor este o escaladare de privilegii.

### 2.3 Dovada în browser, automatizată

`curl` arată că marcajul ajunge în HTML; nu arată dacă browserul îl execută (o politică CSP l-ar putea bloca). Pentru dovadă folosești Playwright, care deschide pagina într-un Chromium real și citește o variabilă setată de payload. Testul din suita laboratorului, exact cum este în `security-tests/tests/s6/client-side.spec.ts`:

```typescript
test('stored XSS: payload does not execute in the report page', async ({ lab, request, page, baseURL, labMode }) => {
  knownVulnerability(labMode, 'A03 stored XSS (browser)');
  const token = await lab.login(USERS.alice);
  await request.post(`/api/v1/reports/${IDS.reportAlpha}/comments`, { headers: { Authorization: `Bearer ${token}` }, data: { body: XSS } });
  await page.context().addCookies([{ name: 'fp_session', value: token, url: baseURL! }]);
  await page.goto(`/reports/${IDS.reportAlpha}`);
  await expect(page.locator('.comment')).toHaveCount(3);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
});
```

Payload-ul folosit în teste nu deschide niciun dialog: setează `window.__xss = 1`, iar testul verifică `toBeUndefined()`. Este o **dovadă fără efect secundar**, perfectă pentru CI. Dacă testul eșuează în modul vulnerabil și trece în cel securizat, ai și dovada, și testul de regresie.

### 2.4 Raportul

::: warning 🐞 Raport de vulnerabilitate QualiAdept
**FP-SEC-601 – Stored XSS în comentariile rapoartelor (`POST /api/v1/reports/:id/comments`, afișate pe `/reports/:id`) și în `displayName` (context de atribut pe `/profile`); reflected XSS în `GET /search?q=`**

| Câmp | Valoare |
|---|---|
| Clasificare | OWASP A03:2021 / A05:2025 Injection · CWE-79 Improper Neutralization of Input During Web Page Generation · CWE-80 (HTML de bază), CWE-83 (atribute) · WSTG-INPV-02 Stored XSS, WSTG-INPV-01 Reflected XSS · suplimentar: lipsa CSP (Sesiunea 2), cookie fără `HttpOnly` (Sesiunea 3) |
| Severitate | **6.3 Medium** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:P/VC:L/VI:L/VA:N/SC:H/SI:H/SA:N` |
| Prioritate propusă | P1 – comentariile sunt văzute de administratorii organizației; propagare posibilă |
| Mediu | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000`; Chromium (Playwright 1.4x), curl 8.x, jq 1.7 |
| Cont folosit | `tenantA_user` (alice@alpha.finpulse.test, Org Alpha, analyst) |

**Pași de reproducere:**

1. Autentifică-te ca Alice; `POST /api/v1/reports/1043401/comments` cu `{"body":"Verificat <img src=x onerror=alert(document.domain)> <b>ok</b>"}` → `201`, corpul întors identic.
2. `GET /api/v1/reports/1043401/comments`: comentariul 4 conține `<img … onerror=…>` neschimbat.
3. Deschide `http://localhost:3000/reports/1043401` în browser: dialogul `alert` afișează `localhost` (sink: `div.innerHTML = c.body`).
4. `GET /search?q=<script>alert(document.domain)</script>` (URL-encoded): `<h2>Rezultate pentru: <script>…</script></h2>`; în browser, `alert` rulează.
5. `PATCH /api/v1/profile` cu `{"displayName":"\"><img src=x onerror=alert(document.domain)>"}`, apoi `GET /profile`: `value=""><img …>">`; în browser, `alert` rulează.

**Rezultat așteptat:** HTML-ul introdus de utilizator este afișat ca text, cu excepția formatării din allowlist; valorile sunt codificate pentru contextul lor (corp HTML, atribut); paginile au o politică CSP care interzice scripturile inline fără nonce.

**Rezultat obținut:** comentariile sunt livrate și randate ca HTML brut; termenul de căutare și `displayName` sunt lipite în pagină fără encoding; nu există CSP; payload-urile se execută în originea aplicației.

**Impact:** orice utilizator cu drept de comentariu poate executa cod în browserul oricărui alt utilizator al organizației care deschide raportul, inclusiv administratori: acțiuni în numele lor (transferuri, modificări de profil, rute de admin), citirea datelor afișate și a cookie-ului `fp_session` (fără `HttpOnly`). Reflected XSS permite același lucru prin trimiterea unui link. Testul s-a limitat la `alert(document.domain)` și `window.__xss`.

**Recomandare de remediere:**
1. Encoding contextual la ieșire pentru toate valorile afișate (HTML, atribut); folosirea `textContent` în loc de `innerHTML` acolo unde nu este nevoie de formatare.
2. Pentru textul formatat: sanitizare cu allowlist (DOMPurify sau echivalent pe server), aplicată pe **toate** căile de ieșire (API, pagină, exporturi).
3. Content-Security-Policy cu `script-src 'self' 'nonce-…'`, fără `'unsafe-inline'`, ca apărare în adâncime; ideal și Trusted Types.
4. Cookie-ul de sesiune cu `HttpOnly; Secure; SameSite=Lax`.
5. Teste de regresie în browser (Playwright) pentru fiecare context de ieșire.

**Retest:** în `FINPULSE_MODE=secure`, comentariul este întors ca `Verificat &lt;img…&gt; <b>ok</b>`, căutarea și profilul afișează valorile codificate, CSP-ul cu nonce este prezent, iar testele XSS din `client-side.spec.ts` trec în proiectul `secure` (rularea `security-gates` https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083, Playwright vs SECURE 239/239) → **remediat (verificat)**.
:::

> 💡 Știai că? Scorul CVSS 4.0 al unui XSS iese adesea „doar” Medium, pentru că impactul principal este pe **sistemul următor** (browserul victimei: `SC`/`SI`), iar atacatorul are nevoie de un cont și de o victimă care deschide pagina (`PR:L`, `UI:P`). Prioritatea însă o decizi și după context: un stored XSS pe o pagină văzută de administratori merită P1 chiar cu scor 6.3. Explică în raport de ce prioritatea diferă de scor.

## Capitolul 3: DOM XSS — vulnerabilitatea pe care serverul nu o vede 🧬

::: info 🧠 Perspectivă
În aplicațiile moderne (React, Angular, Vue, sau JavaScript simplu ca în FinPulse), o mare parte din HTML este construit **în browser**. Asta mută o parte din riscul XSS din codul serverului în codul client. Pentru tester apare o problemă practică: un scaner care citește doar răspunsurile HTTP, sau un `curl`, nu vede niciodată DOM XSS-ul, pentru că payload-ul nu trece prin server. Ai nevoie de un browser care rulează JavaScript-ul paginii.
:::

### 3.1 Surse și sink-uri în browser

Ideea din Sesiunea 5 (surse → destinații) se aplică identic, doar că ambele capete sunt în browser.

![Fig. 5 — DOM XSS: sursele controlate de atacator și sink-urile care interpretează HTML sau cod](/images/sessions/security-testing-owasp/sec_s6/fig05_dom_sources_sinks.png)
<span class="image-caption">**Fig. 5** — DOM XSS: sursele controlate de atacator și sink-urile care interpretează HTML sau cod:</span>

- **Surse:** `location.hash` (nu ajunge niciodată la server), `location.search`, `document.referrer`, `window.name`, mesaje `postMessage`, `localStorage`/`sessionStorage` scrise de altă pagină, răspunsuri JSON cu date introduse de alți utilizatori.
- **Sink-uri HTML:** `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `$(…).html()` în jQuery, `dangerouslySetInnerHTML` în React, `v-html` în Vue, `[innerHTML]` în Angular.
- **Sink-uri de cod:** `eval`, `new Function`, `setTimeout("text")`, `setInterval("text")`, atribute `on*` setate din text.
- **Sink-uri de navigare:** `location = …`, `location.href`, `window.open`, `a.href`, `iframe.src` cu valori care pot începe cu `javascript:`.
- **Sink-uri sigure:** `textContent`, `innerText`, `setAttribute` pe atribute care nu sunt executabile (`title`, `alt`, `data-*`), `createElement` + `appendChild`.
- **Concluzia:** la code review, caută sink-urile din coloana roșie și urmărește înapoi de unde vine valoarea. Dacă poți ajunge la o sursă din coloana stângă fără sanitizare, ai găsit un DOM XSS.

### 3.2 Laborator: mesajul de bun venit din `/dashboard`

Pagina `/dashboard` afișează „Bun venit, …!” cu un nume luat din fragmentul URL-ului: `/dashboard#welcome=Alice`. Codul este scris direct în pagină, deci îl poți citi cu `curl` chiar dacă execuția are loc doar în browser.

::: info 🧪 Laborator FinPulse: sink-ul DOM și politica CSP, vulnerabil vs. securizat
```console
qa@finpulse-lab:~$ curl -s "http://localhost:3000/dashboard" | grep -o \
  "document.getElementById('welcome')[^;]*;"
document.getElementById('welcome').innerHTML = decodeURIComponent(location.hash.split('=
')[1]);

qa@finpulse-lab:~$ H=$(curl -sI "http://localhost:3000/dashboard" | grep -i \
  '^content-security-policy'); echo "${H:-(fără Content-Security-Policy)}" | sed \
  -E "s/nonce-[^']+/nonce-<random>/"
(fără Content-Security-Policy)
```

- Sink-ul este `innerHTML`, alimentat din `location.hash` decodat: orice marcaj din fragment devine HTML.
- Nu există `Content-Security-Policy`, deci nimic nu oprește un handler inline injectat.

```console
qa@finpulse-lab:~$ curl -s "http://localhost:3000/dashboard" | grep -o \
  "document.getElementById('welcome')[^;]*;"
document.getElementById('welcome').textContent = decodeURIComponent(location.hash.split(
'=')[1] || '');

qa@finpulse-lab:~$ H=$(curl -sI "http://localhost:3000/dashboard" | grep -i \
  '^content-security-policy'); echo "${H:-(fără Content-Security-Policy)}" | sed \
  -E "s/nonce-[^']+/nonce-<random>/"
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-<random>'; object-
src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'
```

- Același cod citește aceeași sursă, dar o scrie cu `textContent`: browserul afișează caracterele, nu creează elemente. Observă și `|| ''`: când fragmentul lipsește, pagina nu afișează textul `undefined`, un mic bug funcțional reparat odată cu cel de securitate.
- CSP-ul permite doar scripturile proprii și pe cele inline cu **nonce-ul** generat la fiecare răspuns (`<random>` în transcriere): un `onerror` injectat nu are nonce, deci nu rulează.

Pentru dovadă, deschide în browser (modul vulnerabil):

```text
http://localhost:3000/dashboard#welcome=%3Cimg%20src%3Dx%20onerror%3Dalert(document.domain)%3E
```

Dialogul apare, deși în tab-ul **Network** din DevTools nu vei găsi payload-ul în nicio cerere: fragmentul de după `#` nu este trimis serverului. Același URL pe portul `3001` afișează textul `<img src=x onerror=alert(document.domain)>` literal, iar consola nu arată nicio eroare.
:::

> 💡 Știai că? Pentru că fragmentul nu ajunge la server, nici log-urile serverului, nici un WAF nu pot vedea un DOM XSS livrat prin `#`. Este un argument bun pentru teste automate în browser în pipeline-ul de CI: ele sunt singurul strat care „vede” această categorie.

### 3.3 Testul automat în browser

Testul din suită, exact cum este în `client-side.spec.ts`:

```typescript
test('DOM XSS: #welcome= is rendered as text', async ({ page, labMode }) => {
  knownVulnerability(labMode, 'A03 DOM XSS (location.hash → innerHTML)');
  await page.goto(`/dashboard#welcome=${encodeURIComponent(XSS)}`);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
  await expect(page.locator('#welcome')).toHaveText(XSS);
});
```

Testul face două verificări, și ambele contează: payload-ul nu s-a executat (`__xss` nedefinit) **și** textul afișat este exact payload-ul (`toHaveText(XSS)`). A doua aserțiune prinde o „remediere” greșită care, în loc să afișeze textul, îl șterge sau îl taie: ar trece prima verificare, dar ar strica funcționalitatea.

::: warning 🕵️ Ochiul de Tester: DevTools este scanerul tău de DOM XSS
În Chrome/Edge DevTools ai trei unelte care îți scurtează mult căutarea: (1) **Sources → Search** (`Ctrl+Shift+F`) în toate scripturile după `innerHTML`, `insertAdjacentHTML`, `document.write`, `eval(`; (2) **Elements → Break on → subtree modifications** pe elementul unde apare textul tău, ca să vezi exact linia care îl scrie; (3) consola, unde un mesaj `Refused to execute inline event handler because it violates the following Content Security Policy directive` îți spune că injecția există, dar CSP-ul a blocat-o. Acel mesaj nu înseamnă „nu e vulnerabil”: înseamnă „vulnerabil, dar cu plasă de siguranță”. Raportezi oricum, cu severitate mai mică.
:::

## Capitolul 4: Remedierea XSS — encoding, sanitizare, CSP 🛡️

::: info 🧠 Perspectivă
Ca la SQL Injection, testerul nu scrie remedierea, dar trebuie să o poată evalua. Diferența este că pentru XSS există **mai multe straturi** legitime, care se completează: encoding-ul și sanitizarea elimină cauza, CSP-ul limitează efectul, `HttpOnly` protejează sesiunea. Un raport bun recomandă straturile în ordinea corectă și explică de ce niciunul nu le înlocuiește pe celelalte.
:::

![Fig. 6 — Straturile de apărare împotriva XSS](/images/sessions/security-testing-owasp/sec_s6/fig06_xss_defense_layers.png)
<span class="image-caption">**Fig. 6** — Straturile de apărare împotriva XSS:</span>

- **Encoding contextual la ieșire** (verde): fiecare valoare este codificată pentru locul în care ajunge (Fig. 3). Este remedierea de bază.
- **Sanitizare cu allowlist** (verde): doar acolo unde utilizatorul are voie să trimită formatare; păstrează `<b>`, elimină `<img onerror>`.
- **API-uri sigure în client** (verde): `textContent`, binding-urile implicite ale framework-urilor, nicio concatenare de HTML.
- **Content-Security-Policy cu nonce + Trusted Types** (albastru): dacă un payload scapă, browserul refuză să-l execute.
- **Cookie `HttpOnly`** (albastru): chiar dacă rulează un script, nu poate citi cookie-ul de sesiune (poate însă acționa în numele utilizatorului).
- **Validarea la intrare** (gri): utilă pentru date cu format fix (un IBAN, un e-mail), dar nu poate fi remedierea pentru text liber.
- **Blocklist-uri de cuvinte și „filtre anti-XSS”** (roșu): `replace('<script>', '')` este ocolit de `<img onerror>`, de `<ScRiPt>`, de `<scr<script>ipt>`.
- **Concluzia:** cauza se elimină la **ieșire**, în contextul corect; restul straturilor reduc impactul atunci când o ieșire a fost uitată.

### 4.1 Encoding contextual și API-urile sigure

Codul securizat al laboratorului folosește o singură funcție, `escapeHtml`, care acoperă corpul HTML și atributele **între ghilimele**:

```javascript
function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
// pages.js, modul securizat
const shown = SECURE ? escapeHtml(q) : q;                         // /search
const value = SECURE ? escapeHtml(u.displayName) : u.displayName;  // /profile, value="…"
```

Ordinea contează: `&` se înlocuiește **primul**, altfel `&lt;` ar deveni `&amp;lt;`. Și contextul contează: `escapeHtml` nu protejează un atribut **fără** ghilimele, un `href` cu `javascript:` sau un șir dintr-un `<script>`. La code review verifici, pentru fiecare ieșire, că atributul este între ghilimele și că funcția de encoding corespunde contextului.

În framework-uri, encoding-ul este implicit, iar riscul se mută în „ușile de ieșire” pe care dezvoltatorii le deschid conștient:

| Framework | Sigur implicit | Ușa de ieșire de căutat la review | Ce verifici |
|---|---|---|---|
| React | `{valoare}` în JSX | `dangerouslySetInnerHTML={{__html: …}}`, `href={valoare}` | sursa valorii, sanitizarea, schema URL |
| Angular | `{{ valoare }}`, `[textContent]` | `[innerHTML]` (sanitizat parțial), `bypassSecurityTrustHtml()` | apelurile `bypassSecurityTrust*` |
| Vue | `{{ valoare }}`, `v-text` | `v-html` | sursa valorii, sanitizarea |
| jQuery | `.text()` | `.html()`, `$(valoare)`, `.append(text)` | valori din URL sau din API |
| Șabloane server (Jinja2, Handlebars, EJS) | `{{ valoare }}`, `<%= %>` | `\|safe`, `{{{ valoare }}}`, `<%- %>` | fiecare folosire a variantei „raw” |

> 💡 Știai că? React tratează un `href` doar ca text, deci `<a href={user.website}>` cu valoarea `javascript:alert(1)` era, până de curând, un XSS clasic într-o aplicație „protejată de React”. Versiunile noi afișează un avertisment și blochează astfel de URL-uri, dar regula de test rămâne: pentru orice link construit din date de utilizator încerci `javascript:`.

### 4.2 Sanitizarea cu allowlist pentru textul formatat

Când utilizatorul are voie să trimită formatare, encoding-ul total ar strica funcționalitatea. Soluția este un sanitizer care păstrează doar etichetele și atributele dintr-o listă închisă. În aplicații reale se folosește **DOMPurify** (în browser sau pe server, cu jsdom). Laboratorul are un echivalent minimal în `lab/src/sanitize.js`:

```javascript
// Allowed: b i em strong p br ul ol li, a[href] with http/https only. Everything else is HTML-encoded.
const ALLOWED = new Set(['b', 'i', 'em', 'strong', 'p', 'br', 'ul', 'ol', 'li', 'a']);
// …pentru <a>: doar href cu http:// sau https://, plus rel="noopener noreferrer nofollow"
out += /^https?:\/\//i.test(href.trim())
  ? `<a href="${escapeHtml(href.trim())}" rel="noopener noreferrer nofollow">`
  : '<a rel="noopener noreferrer nofollow">';
```

Ce verifici, ca tester, la un sanitizer:

- etichetele permise rămân (`<b>`, `<a href="https://…">`), restul apar ca text;
- **atributele** etichetelor permise sunt filtrate: `<b onclick=…>` devine `<b>`, `<a href="javascript:…">` pierde `href`;
- variante de scriere: majuscule (`<IMG`), atribute fără ghilimele, entități (`&#106;avascript:`), etichete imbricate și neînchise;
- elemente cu comportament special: `<svg>`, `<math>`, `<template>`, `<noscript>`, `<style>`, unde parserul HTML schimbă regulile (sursa clasică de ocoliri numite *mutation XSS*). Un sanitizer scris de mână este aproape întotdeauna mai slab decât DOMPurify; recomandarea din raport este biblioteca, nu un regex mai bun.

![Foto 2 — Vitrina de sticlă a unui muzeu, cu obiecte din sticlă albastră](/images/sessions/security-testing-owasp/photos/sec_s6_glasscase.jpg)
<span class="image-caption">**Foto 2** — Vitrina Muzeului de Sticlă Heisey (Ohio). Encoding-ul funcționează ca o vitrină: vizitatorul vede obiectul exact așa cum este, dar nu îl poate atinge sau folosi. Textul codificat apare pe pagină identic cu ce a scris utilizatorul, fără să mai poată acționa. Sursa: James St. John, Wikimedia Commons, licență CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Heisey_Glass_Museum_-_exhibit_case_(%22Cobalt%22)_3.jpg).</span>

### 4.3 Content-Security-Policy cu nonce: plasa de siguranță

Politica din modul securizat (văzută în Sesiunea 2):

```http
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-r4nd0m…'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'
```

![Fig. 7 — Cum oprește CSP-ul cu nonce un script injectat](/images/sessions/security-testing-owasp/sec_s6/fig07_csp_nonce.png)
<span class="image-caption">**Fig. 7** — Cum oprește CSP-ul cu nonce un script injectat:</span>

- Serverul generează un **nonce nou** la fiecare răspuns și îl pune atât în header, cât și pe scripturile legitime: `<script nonce="r4nd0m…">`.
- Scriptul injectat de atacator (`<script>…</script>`) nu are nonce-ul corect, pentru că atacatorul nu îl poate ghici: browserul îl refuză.
- Handler-ele inline (`onerror=`, `onclick=`) nu pot avea nonce, deci sunt refuzate toate; de aceea codul securizat folosește `addEventListener`.
- `object-src 'none'` și `base-uri 'self'` închid două ocoliri clasice (plugin-uri și schimbarea URL-ului de bază pentru scripturile relative).
- **Concluzia:** CSP-ul nu repară injecția (HTML-ul atacatorului tot ajunge în pagină și poate, de exemplu, desena un formular fals), dar oprește executarea codului. Este al doilea strat, nu primul.

La retest, verifici trei lucruri despre CSP: nonce-ul **se schimbă** la fiecare răspuns (dacă este constant, poate fi copiat), politica nu conține `'unsafe-inline'` sau `'unsafe-eval'` în `script-src`, și nu există surse prea largi (`*`, `https:`, `data:` sau domenii CDN publice care găzduiesc orice bibliotecă). Pentru aplicațiile mari, browserele moderne oferă și **Trusted Types** (`require-trusted-types-for 'script'`), care interzic complet atribuirea de șiruri simple către sink-uri ca `innerHTML`: o regulă de CSP care transformă căutarea de DOM XSS într-o eroare la rulare.

### 4.4 „Remedieri” care nu sunt remedieri

| „Remediere” propusă | De ce nu este suficientă | Cum o demonstrezi ca tester |
|---|---|---|
| `body.replace(/<script>/gi, '')` | XSS fără `<script>`: `<img onerror>`, `<svg onload>`, `<details ontoggle>` | sonda `<img src=x onerror=…>` |
| Eliminarea lui `<` și `>` la intrare | Contextele de atribut și JavaScript nu au nevoie de ele; strică date legitime | `" autofocus onfocus=…` într-un atribut |
| Validare doar în frontend (`maxlength`, regex în formular) | Clientul controlează cererea | aceeași cerere cu `curl` sau din Postman |
| `X-XSS-Protection: 1; mode=block` | Header depreciat, ignorat de browserele moderne (Sesiunea 2) | testul în Chromium/Firefox actual |
| CSP cu `'unsafe-inline'` | Permite exact scripturile inline injectate | payload-ul se execută cu CSP prezent |
| „Folosim React, deci nu avem XSS” | Ușile de ieșire (`dangerouslySetInnerHTML`, `href`) rămân | căutarea lor în cod + sonda `javascript:` |
| `HttpOnly` pe cookie ca „remediere XSS” | Protejează doar cookie-ul; scriptul poate face orice cerere în numele utilizatorului | un `fetch` cu `credentials` executat din consolă |

::: warning 🕵️ Ochiul de Tester: Retestul XSS se face pe toate ieșirile
Dacă raportul tău a fost pentru comentariile din pagina raportului, retestul include și: API-ul de comentarii (`GET …/comments`), exportul raportului (PDF/CSV), notificarea prin e-mail („Alice a comentat…”), lista de activitate de pe dashboard și orice alt loc în care apare același text. Remedierile XSS sunt aproape întotdeauna **locale** (dezvoltatorul repară pagina din ticket), iar aceeași dată ajunge, nereparată, în alt context. Matricea din Capitolul 8 te ajută să nu uiți nimic.
:::

## Capitolul 5: CSRF — cererea pe care nu ai trimis-o tu 🎭

::: info 🧠 Perspectivă
În Sesiunea 3 ai verificat **cine** este utilizatorul (autentificarea). CSRF (*Cross-Site Request Forgery*) atacă o presupunere mai subtilă: că orice cerere care vine **cu** cookie-ul de sesiune a fost **voită** de utilizator. Browserul atașează automat cookie-urile unui site la cererile către acel site, indiferent ce pagină a pornit cererea. O pagină străină poate deci trimite un formular către FinPulse, iar FinPulse îl va primi „autentificat”.
:::

### 5.1 Mecanismul

![Fig. 8 — CSRF pas cu pas: o pagină străină trimite un formular cu cookie-ul victimei](/images/sessions/security-testing-owasp/sec_s6/fig08_csrf_flow.png)
<span class="image-caption">**Fig. 8** — CSRF pas cu pas: o pagină străină trimite un formular cu cookie-ul victimei:</span>

- **(1)** Alice este autentificată în FinPulse; browserul are cookie-ul `fp_session`.
- **(2)** Alice deschide o pagină a atacatorului („Ai câștigat un premiu!”), pe alt site.
- **(3)** Pagina conține un formular ascuns `POST /transfers` cu `amount=999` și IBAN-ul atacatorului și îl trimite automat cu JavaScript.
- **(4)** Browserul atașează `fp_session` la cerere (dacă politica `SameSite` o permite). Serverul vede un utilizator autentificat și execută transferul.
- **(5)** Atacatorul **nu** vede răspunsul (Same-Origin Policy îl oprește), dar nici nu are nevoie: efectul s-a produs.
- **Concluzia:** CSRF afectează **acțiunile** (transferuri, schimbarea e-mailului, ștergeri), nu citirea datelor. De aceea îl testezi pe fiecare rută care schimbă starea și care acceptă autentificare prin cookie.

Condițiile sunt trei, și ajunge ca **una** să lipsească pentru ca atacul să nu mai funcționeze: (a) autentificarea se face prin ceva trimis automat de browser (cookie, autentificare HTTP Basic, certificat client); (b) cererea poate fi construită complet de atacator (fără valori secrete pe care nu le cunoaște); (c) browserul trimite cookie-ul la o cerere pornită de pe alt site. Un API care cere **doar** `Authorization: Bearer …` nu este vulnerabil la CSRF clasic: un formular HTML nu poate seta acest header.

### 5.2 `SameSite`: ce face browserul cu cookie-ul

![Fig. 9 — Atributul SameSite: când trimite browserul cookie-ul la o cerere cross-site](/images/sessions/security-testing-owasp/sec_s6/fig09_samesite_matrix.png)
<span class="image-caption">**Fig. 9** — Atributul SameSite: când trimite browserul cookie-ul la o cerere cross-site:</span>

- **`SameSite=Strict`:** cookie-ul nu pleacă niciodată la cereri pornite de pe alt site, nici măcar când utilizatorul dă click pe un link către aplicație (va apărea neautentificat la prima încărcare).
- **`SameSite=Lax`:** cookie-ul pleacă la navigări de nivel superior cu metode „sigure” (un click pe link, `GET`), dar **nu** la `POST`-uri cross-site, la `iframe`-uri sau la `fetch`. Este echilibrul obișnuit pentru cookie-ul de sesiune.
- **`SameSite=None; Secure`:** cookie-ul pleacă la orice cerere cross-site. Necesar doar pentru integrări încorporate (widget-uri, SSO în `iframe`), și atunci cu token anti-CSRF obligatoriu.
- **Fără atribut:** Chrome și Edge îl tratează ca `Lax` din 2020 (cu o excepție de două minute pentru cookie-urile proaspăt setate la `POST`-uri de nivel superior); Firefox și Safari au alte comportamente implicite. Rezultatul depinde de browser, deci **nu** este o apărare pe care să te bazezi.
- **Atenție la „site” față de „origine”:** `localhost:3000` și `localhost:3001` sunt origini diferite, dar **același site** (Sesiunea 2). `SameSite` nu protejează între subdomenii sau porturi ale aceluiași site; un XSS pe `blog.exemplu.ro` poate face CSRF pe `app.exemplu.ro`.
- **Concluzia:** `SameSite=Lax` reduce dramatic CSRF-ul, dar remedierea completă rămâne un **token** pe care atacatorul nu îl poate cunoaște, verificat pe server.

### 5.3 Laborator: transferul de pe pagina „atacatorului”

Formularul `/transfers` folosește autentificarea prin cookie (pagina web, nu API-ul). Scriptul simulează exact ce ar trimite browserul pentru formularul de pe pagina atacatorului: cookie-ul de sesiune, un `Origin` străin și corpul formularului.

::: info 🧪 Laborator FinPulse: CSRF pe `/transfers`, modul vulnerabil
```console
qa@finpulse-lab:~$ curl -s -o /dev/null -D - -X POST \
  "http://localhost:3000/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"alice@alpha.finpulse.test","password":"Alpha#2026"}' | grep -i \
  '^set-cookie' | sed -E \
  's/fp_session=[^;]+/fp_session=<JWT>/; s/Expires=[^;]+/Expires=<data>/'
Set-Cookie: fp_session=<JWT>; Path=/

qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -X POST "http://localhost:3000/transfers" -H \
  "Cookie: fp_session=$TOKEN" -H "Origin: http://127.0.0.1:9999" --data \
  'amount=999&toIban=RO66EVIL0000000000000666' -w '\nHTTP %{http_code}\n' | grep \
  -oE 'Transferul [0-9]+:[^<]*|"error".*|HTTP [0-9]+'
Transferul 7001: 999 EUR către RO66EVIL0000000000000666 a fost trimis.
HTTP 200

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/transfers" -H \
  "Authorization: Bearer $TOKEN" | jq -c \
  '{total, items: [.items[] | {id, amount, toIban, origin}]}'
{"total":1,"items":[{"id":7001,"amount":999,"toIban":"RO66EVIL0000000000000666","origin"
:"http://127.0.0.1:9999"}]}

qa@finpulse-lab:~$ CSRF=$(curl -s "http://localhost:3000/transfers" -H \
  "Authorization: Bearer $TOKEN" | grep -o 'name="csrf_token" value="[0-9a-f]*"' | \
  cut -d'"' -f4); echo "csrf_token: ${CSRF:-(lipsește – formularul nu are token)}" \
  | sed -E 's/[0-9a-f]{48}/<48 hex>/'
csrf_token: (lipsește – formularul nu are token)

qa@finpulse-lab:~$ curl -s -X POST "http://localhost:3000/transfers" -H \
  "Cookie: fp_session=$TOKEN; fp_csrf=$CSRF" --data \
  "amount=10&toIban=RO49AAAA1B31007593840000&csrf_token=$CSRF" -w \
  '\nHTTP %{http_code}\n' | grep -oE \
  'Transferul [0-9]+:[^<]*|"error".*|HTTP [0-9]+'
Transferul 7002: 10 EUR către RO49AAAA1B31007593840000 a fost trimis.
HTTP 200

qa@finpulse-lab:~$ curl -s "http://localhost:3000/__lab/evil/csrf.html" | grep -oE \
  '<form[^>]*>|<input[^>]*>'
<form id="f" action="http://localhost:3000/transfers" method="POST">
<input type="hidden" name="amount" value="999">
<input type="hidden" name="toIban" value="RO66EVIL0000000000000666">
```

- **Cookie-ul:** `fp_session=<JWT>; Path=/`, fără `HttpOnly`, `Secure` sau `SameSite`. Comportamentul depinde complet de browserul victimei.
- **Cererea cross-site** (`Origin: http://127.0.0.1:9999`, fără niciun token) este acceptată: `Transferul 7001: 999 EUR către RO66EVIL0000000000000666`, `HTTP 200`. Serverul nu a verificat nici originea, nici vreun token.
- **Istoricul** confirmă transferul, cu `origin` străin înregistrat. Pentru raport, această linie este dovada de impact.
- **Formularul real** nu are niciun token (`csrf_token: (lipsește …)`), deci nici nu ar avea ce verifica. Al doilea transfer (`7002`) arată că aplicația acceptă orice.
- **Pagina atacatorului** (`/__lab/evil/csrf.html`) conține exact formularul din Fig. 8: `action` către `/transfers`, câmpuri ascunse cu suma și IBAN-ul. Deschisă ca `http://127.0.0.1:3000/__lab/evil/csrf.html`, ea este un **alt site** decât `localhost` și trimite formularul automat.
:::

::: info 🧪 Laborator FinPulse: CSRF pe `/transfers`, modul securizat
```console
qa@finpulse-lab:~$ curl -s -o /dev/null -D - -X POST \
  "http://localhost:3000/api/v1/auth/login" -H 'Content-Type: application/json' -d \
  '{"email":"alice@alpha.finpulse.test","password":"Alpha#2026"}' | grep -i \
  '^set-cookie' | sed -E \
  's/fp_session=[^;]+/fp_session=<JWT>/; s/Expires=[^;]+/Expires=<data>/'
Set-Cookie: fp_session=<JWT>; Max-Age=900; Path=/; Expires=<data>; HttpOnly; Secure; Sam
eSite=Lax

qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -X POST "http://localhost:3000/transfers" -H \
  "Cookie: fp_session=$TOKEN" -H "Origin: http://127.0.0.1:9999" --data \
  'amount=999&toIban=RO66EVIL0000000000000666' -w '\nHTTP %{http_code}\n' | grep \
  -oE 'Transferul [0-9]+:[^<]*|"error".*|HTTP [0-9]+'
"error":"csrf","message":"Invalid CSRF token"}
HTTP 403

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/transfers" -H \
  "Authorization: Bearer $TOKEN" | jq -c \
  '{total, items: [.items[] | {id, amount, toIban, origin}]}'
{"total":0,"items":[]}

qa@finpulse-lab:~$ CSRF=$(curl -s "http://localhost:3000/transfers" -H \
  "Authorization: Bearer $TOKEN" | grep -o 'name="csrf_token" value="[0-9a-f]*"' | \
  cut -d'"' -f4); echo "csrf_token: ${CSRF:-(lipsește – formularul nu are token)}" \
  | sed -E 's/[0-9a-f]{48}/<48 hex>/'
csrf_token: <48 hex>

qa@finpulse-lab:~$ curl -s -X POST "http://localhost:3000/transfers" -H \
  "Cookie: fp_session=$TOKEN; fp_csrf=$CSRF" --data \
  "amount=10&toIban=RO49AAAA1B31007593840000&csrf_token=$CSRF" -w \
  '\nHTTP %{http_code}\n' | grep -oE \
  'Transferul [0-9]+:[^<]*|"error".*|HTTP [0-9]+'
Transferul 7001: 10 EUR către RO49AAAA1B31007593840000 a fost trimis.
HTTP 200

qa@finpulse-lab:~$ curl -s "http://localhost:3000/__lab/evil/csrf.html" | grep -oE \
  '<form[^>]*>|<input[^>]*>'
<form id="f" action="http://localhost:3000/transfers" method="POST">
<input type="hidden" name="amount" value="999">
<input type="hidden" name="toIban" value="RO66EVIL0000000000000666">
```

- Cookie-ul de sesiune arată acum așa (în ordinea exactă din răspuns): `fp_session=<JWT>; Max-Age=900; Path=/; Expires=<data>; HttpOnly; Secure; SameSite=Lax`, adică expiră după 15 minute, nu poate fi citit din JavaScript, pleacă doar pe HTTPS și nu însoțește `POST`-urile cross-site.
- Cererea cross-site primește `403 {"error":"csrf","message":"Invalid CSRF token"}`. Verificarea are loc **înainte** de autentificare, deci răspunsul nu confirmă nici măcar dacă sesiunea era validă.
- Formularul real conține un `csrf_token` aleator de 48 de caractere hex, iar serverul setează același token în cookie-ul `fp_csrf` (`HttpOnly; Secure; SameSite=Strict`). Este tehnica **double-submit**: serverul compară valoarea din formular cu cea din cookie (comparare în timp constant, `timingSafeEqual`).
- Cu tokenul corect, transferul legitim reușește (`Transferul 7001: 10 EUR …`): remedierea nu a stricat fluxul normal.

Verificarea, exact cum este în `lab/src/csrf.js` (folosită de `POST /transfers` și de toate rutele `/api/v1` cu cookie): tokenul vine din header-ul `X-CSRF-Token` sau, la un formular trimis fără JavaScript, din câmpul `csrf_token`, și se compară în timp constant cu cookie-ul `fp_csrf`.

```javascript
function sentToken(req) {
  const h = req.get(HEADER);
  if (typeof h === 'string' && h !== '') return h;
  const b = req.body && typeof req.body === 'object' ? req.body[FIELD] : undefined;
  return typeof b === 'string' ? b : undefined;
}

function valid(req) {
  if (!SECURE) return true;
  const sent = sentToken(req);
  const cookie = req.cookies && req.cookies[COOKIE];
  return typeof sent === 'string' && typeof cookie === 'string' && sent.length === cookie.length
    && crypto.timingSafeEqual(Buffer.from(sent), Buffer.from(cookie));
}
```
:::

> 💡 Știai că? Varianta „double-submit” simplă are o slăbiciune cunoscută: dacă atacatorul poate **seta** un cookie pentru site-ul tău (de exemplu, dintr-un subdomeniu compromis), poate alege și valoarea tokenului. De aceea OWASP recomandă varianta **semnată** (tokenul legat criptografic de sesiune, cu HMAC) sau tokenul sincronizat stocat pe server. Laboratorul folosește varianta simplă ca să poți vedea mecanismul (tokenul nu este legat de sesiune, iar un `fp_csrf` existent este refolosit între tab-uri); în raportul unui proiect real menționezi diferența.

::: info 🧪 Laborator FinPulse: tokenul pe toate formularele și pe API-ul din spatele lor
`/transfers` nu este singurul formular. Login-ul, comentariile, profilul și upload-ul trimit și ele date cu cookie-ul de sesiune, prin JavaScript, către API-ul JSON. ZAP baseline (regula **10202 „Absence of Anti-CSRF Tokens”**) le-a semnalat în modul securizat. Într-o primă versiune a laboratorului alerta fusese trecută la „risc acceptat” (cookie `SameSite=Lax`); în versiunea finală a fost **reparată**: același token double-submit este pe toate cele cinci formulare și este verificat și pe rutele `/api/v1` din spatele lor, de fiecare dată când cererea este autentificată prin cookie. Scriptul `s6_07_csrf_api.sh` verifică exact asta.

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -o /dev/null -D - "http://localhost:3000/login" | grep \
  -i '^set-cookie: fp_csrf' | sed -E 's/[0-9a-f]{48}/<48 hex>/' | grep . || echo \
  '(niciun cookie fp_csrf)'
(niciun cookie fp_csrf)

qa@finpulse-lab:~$ for p in /login /reports/1043401 /upload /profile /transfers; \
  do printf '%-18s ' "$p"; curl -s "http://localhost:3000$p" -H \
  "Authorization: Bearer $TOKEN" | tr -d '\n' | grep -oE \
  '<form[^>]*method="(post|POST)"[^>]*>(<input type="hidden"[^>]*>)?' | head -n 1 \
  | sed -E 's/[0-9a-f]{48}/<48 hex>/'; done
/login             <form id="login-form" method="post" action="/api/v1/auth/login">
/reports/1043401   <form id="comment-form" method="post" action="/api/v1/reports/1043401
/comments">
/upload            <form id="upload-form" method="post" enctype="multipart/form-data" ac
tion="/api/v1/upload/avatar">
/profile           <form id="profile-form" method="post">
/transfers         <form method="POST" action="/transfers">

qa@finpulse-lab:~$ CSRF=$(curl -s "http://localhost:3000/reports/1043401" -H \
  "Authorization: Bearer $TOKEN" | grep -o 'name="csrf_token" value="[0-9a-f]*"' | \
  cut -d'"' -f4); echo "csrf_token: ${CSRF:-(lipsește – formularul nu are token)}" \
  | sed -E 's/[0-9a-f]{48}/<48 hex>/'
csrf_token: (lipsește – formularul nu are token)

qa@finpulse-lab:~$ curl -s -w '\nHTTP %{http_code}\n' -X PATCH \
  "http://localhost:3000/api/v1/profile" -H "Cookie: fp_session=$TOKEN" -H \
  'Content-Type: application/json' -d '{"displayName":"CSRF-cookie-only"}'
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"CSRF-cookie-only","phone":
"+40 700 000 101","role":"analyst","tenantId":"t-alpha","isVerified":true,"creditLimit":
5000}
HTTP 200

qa@finpulse-lab:~$ curl -s -w '\nHTTP %{http_code}\n' -X POST \
  "http://localhost:3000/api/v1/reports/1043401/comments" -H \
  "Cookie: fp_session=$TOKEN" -H 'Content-Type: application/json' -d \
  '{"body":"scris de pagina atacatorului"}' | sed -E \
  's/"createdAt":"[^"]*"/"createdAt":"<data>"/'
{"id":4,"reportId":1043401,"authorId":1001,"body":"scris de pagina atacatorului","create
dAt":"<data>","authorName":"CSRF-cookie-only"}
HTTP 201

qa@finpulse-lab:~$ curl -s -o /dev/null -w \
  'login form-encoded fără token -> HTTP %{http_code}\n' -X POST \
  "http://localhost:3000/api/v1/auth/login" --data \
  'email=alice@alpha.finpulse.test&password=Alpha%232026'
login form-encoded fără token -> HTTP 200

qa@finpulse-lab:~$ curl -s -w '\nHTTP %{http_code}\n' -X POST \
  "http://localhost:3000/api/v1/reports/1043401/comments" -H \
  "Cookie: fp_session=$TOKEN; fp_csrf=$CSRF" -H "X-CSRF-Token: $CSRF" -H \
  'Content-Type: application/json' -d '{"body":"trimis din formular, cu token"}' | \
  sed -E 's/"createdAt":"[^"]*"/"createdAt":"<data>"/'
{"id":5,"reportId":1043401,"authorId":1001,"body":"trimis din formular, cu token","creat
edAt":"<data>","authorName":"CSRF-cookie-only"}
HTTP 201

qa@finpulse-lab:~$ curl -s -w '\nHTTP %{http_code}\n' -X PATCH \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d '{"displayName":"Alice (Bearer)"}' | sed -E \
  's/,"isVerified".*/,…}/'
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice (Bearer)","phone":"+
40 700 000 101","role":"analyst","tenantId":"t-alpha",…}
HTTP 200

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/reports/1043401/comments" \
  -H "Authorization: Bearer $TOKEN" | jq -c '{total, bodies: [.items[].body]}'
{"total":4,"bodies":["Am verificat soldurile pe <b>septembrie</b> – OK.","Mulțumesc! Tri
mit raportul la board.","scris de pagina atacatorului","trimis din formular, cu token"]}
```

Aceleași cereri pe modul securizat:

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -o /dev/null -D - "http://localhost:3000/login" | grep \
  -i '^set-cookie: fp_csrf' | sed -E 's/[0-9a-f]{48}/<48 hex>/' | grep . || echo \
  '(niciun cookie fp_csrf)'
Set-Cookie: fp_csrf=<48 hex>; Path=/; HttpOnly; Secure; SameSite=Strict

qa@finpulse-lab:~$ for p in /login /reports/1043401 /upload /profile /transfers; \
  do printf '%-18s ' "$p"; curl -s "http://localhost:3000$p" -H \
  "Authorization: Bearer $TOKEN" | tr -d '\n' | grep -oE \
  '<form[^>]*method="(post|POST)"[^>]*>(<input type="hidden"[^>]*>)?' | head -n 1 \
  | sed -E 's/[0-9a-f]{48}/<48 hex>/'; done
/login             <form id="login-form" method="post" action="/api/v1/auth/login"><inpu
t type="hidden" name="csrf_token" value="<48 hex>">
/reports/1043401   <form id="comment-form" method="post" action="/api/v1/reports/1043401
/comments"><input type="hidden" name="csrf_token" value="<48 hex>">
/upload            <form id="upload-form" method="post" enctype="multipart/form-data" ac
tion="/api/v1/upload/avatar"><input type="hidden" name="csrf_token" value="<48 hex>">
/profile           <form id="profile-form" method="post"><input type="hidden" name="csrf
_token" value="<48 hex>">
/transfers         <form method="POST" action="/transfers"><input type="hidden" name="cs
rf_token" value="<48 hex>">

qa@finpulse-lab:~$ CSRF=$(curl -s "http://localhost:3000/reports/1043401" -H \
  "Authorization: Bearer $TOKEN" | grep -o 'name="csrf_token" value="[0-9a-f]*"' | \
  cut -d'"' -f4); echo "csrf_token: ${CSRF:-(lipsește – formularul nu are token)}" \
  | sed -E 's/[0-9a-f]{48}/<48 hex>/'
csrf_token: <48 hex>

qa@finpulse-lab:~$ curl -s -w '\nHTTP %{http_code}\n' -X PATCH \
  "http://localhost:3000/api/v1/profile" -H "Cookie: fp_session=$TOKEN" -H \
  'Content-Type: application/json' -d '{"displayName":"CSRF-cookie-only"}'
{"error":"csrf","message":"Invalid CSRF token"}
HTTP 403

qa@finpulse-lab:~$ curl -s -w '\nHTTP %{http_code}\n' -X POST \
  "http://localhost:3000/api/v1/reports/1043401/comments" -H \
  "Cookie: fp_session=$TOKEN" -H 'Content-Type: application/json' -d \
  '{"body":"scris de pagina atacatorului"}' | sed -E \
  's/"createdAt":"[^"]*"/"createdAt":"<data>"/'
{"error":"csrf","message":"Invalid CSRF token"}
HTTP 403

qa@finpulse-lab:~$ curl -s -o /dev/null -w \
  'login form-encoded fără token -> HTTP %{http_code}\n' -X POST \
  "http://localhost:3000/api/v1/auth/login" --data \
  'email=alice@alpha.finpulse.test&password=Alpha%232026'
login form-encoded fără token -> HTTP 403

qa@finpulse-lab:~$ curl -s -w '\nHTTP %{http_code}\n' -X POST \
  "http://localhost:3000/api/v1/reports/1043401/comments" -H \
  "Cookie: fp_session=$TOKEN; fp_csrf=$CSRF" -H "X-CSRF-Token: $CSRF" -H \
  'Content-Type: application/json' -d '{"body":"trimis din formular, cu token"}' | \
  sed -E 's/"createdAt":"[^"]*"/"createdAt":"<data>"/'
{"id":4,"reportId":1043401,"authorId":1001,"body":"trimis din formular, cu token","creat
edAt":"<data>","authorName":"Alice Popescu"}
HTTP 201

qa@finpulse-lab:~$ curl -s -w '\nHTTP %{http_code}\n' -X PATCH \
  "http://localhost:3000/api/v1/profile" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d '{"displayName":"Alice (Bearer)"}' | sed -E \
  's/,"isVerified".*/,…}/'
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice (Bearer)","phone":"+
40 700 000 101","role":"analyst","tenantId":"t-alpha",…}
HTTP 200

qa@finpulse-lab:~$ curl -s "http://localhost:3000/api/v1/reports/1043401/comments" \
  -H "Authorization: Bearer $TOKEN" | jq -c '{total, bodies: [.items[].body]}'
{"total":3,"bodies":["Am verificat soldurile pe <b>septembrie</b> – OK.","Mulțumesc! Tri
mit raportul la board.","trimis din formular, cu token"]}
```

- **Cookie-ul `fp_csrf`:** lipsește în vulnerabil; în securizat, orice pagină cu formular `POST` îl setează: `fp_csrf=<48 hex>; Path=/; HttpOnly; Secure; SameSite=Strict`. Valoarea reală diferă la fiecare rulare (scriptul o maschează).
- **Formularele:** toate cinci au `method="post"` în ambele moduri. În securizat, fiecare începe cu `<input type="hidden" name="csrf_token" value="<48 hex>">`, iar scriptul paginii trimite aceeași valoare în header-ul `X-CSRF-Token`.
- **Apelurile JSON doar cu cookie** (exact ce ar trimite pagina atacatorului): în vulnerabil, `PATCH /api/v1/profile` → `200` (numele devine `CSRF-cookie-only`) și comentariul → `201`, cu autorul deja redenumit. În securizat, ambele primesc `403 {"error":"csrf","message":"Invalid CSRF token"}`. Verificarea se face **înainte** de rută, deci nu se schimbă nimic: lista finală are 3 comentarii, nu 4, iar autorul a rămas `Alice Popescu`.
- **Login CSRF:** un login `application/x-www-form-urlencoded` fără token (ce poate trimite un formular de pe alt site) primește `200` în vulnerabil și `403` în securizat. Un client JSON (curl, aplicația mobilă) se autentifică în continuare fără token: un `application/json` trimis cross-origin declanșează un preflight CORS, pe care allowlist-ul îl refuză.
- **Cu tokenul** (cookie `fp_csrf` + header `X-CSRF-Token` cu aceeași valoare), comentariul trece (`201`) în ambele moduri: remedierea nu a stricat fluxul legitim.
- **Apelul cu `Authorization: Bearer`** trece (`200`) în ambele moduri, fără token. Este corect: CSRF folosește credențialele pe care browserul le atașează **singur** (cookie, autentificare HTTP Basic, certificat client). Header-ul `Authorization` (la fel `X-API-Key`) nu este atașat niciodată automat; o pagină străină l-ar putea adăuga doar printr-un `fetch` cross-origin, care declanșează un preflight CORS refuzat de allowlist, și ar trebui oricum să cunoască deja tokenul, adică exact secretul pe care atacatorul CSRF nu îl are. Dacă tokenul Bearer poate fi furat (XSS, log-uri), problema este XSS-ul sau scurgerea de secrete, nu CSRF-ul.
- **ZAP:** în rularea `security-gates` https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083, regula 10202 apare acum `PASS` pe modul securizat (`FAIL-NEW: 0 … WARN-NEW: 0 … PASS: 65`), iar în rularea `vulnerable-demo` https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363 rămâne raportată (3 instanțe). Este ciclul complet: **găsit → reparat → retest trecut**, nu „risc acceptat”.

Regulile complete sunt în `lab/src/csrf.js`, în funcția montată pe `/api/v1` înaintea tuturor rutelor:

```javascript
function protectApi(req, res, next) {
  if (!SECURE || !UNSAFE.has(req.method)) return next();
  if (PRE_AUTH.has(req.path)) {
    if (sentToken(req) === undefined && !formLike(req)) return next();
    if (!valid(req)) return reject(res);
    strip(req);
    return next();
  }
  const bearer = /^Bearer\s+\S/i.test(req.headers.authorization || '');
  if (bearer || req.headers['x-api-key']) return next(); // not an ambient credential → exempt (see above)
  if (!(req.cookies && req.cookies.fp_session)) return next(); // no credentials at all → the route answers 401
  if (req.is('multipart/form-data') && !req.get(HEADER)) {
    req.csrfPending = true; // body not parsed yet – routes/api.js checks after multer
    return next();
  }
  if (!valid(req)) return reject(res);
  strip(req);
  return next();
}
```
:::

### 5.4 Cum testezi CSRF pe orice aplicație

1. **Inventar:** toate cererile care schimbă starea (`POST`, `PUT`, `PATCH`, `DELETE`, dar și `GET`-uri care modifică ceva, cum ar fi `/logout` sau `/unsubscribe?id=…`).
2. **Tipul de autentificare:** doar cookie (candidat), doar `Authorization` header (CSRF clasic imposibil), ambele (testezi cu cookie).
3. **Cookie-ul:** atributul `SameSite` (DevTools → Application → Cookies).
4. **Tokenul:** există? Îl elimini, îl schimbi cu o valoare aleatoare, îl iei din altă sesiune (a lui Bob), îl muți din corp în URL. Fiecare variantă trebuie să primească `403`.
5. **`Content-Type`:** un API JSON care acceptă și `application/x-www-form-urlencoded` sau `text/plain` poate fi atacat dintr-un formular simplu.
6. **`Origin` / `Referer`:** serverul le verifică? Ce face când lipsesc?
7. **Dovada în browser:** o pagină de pe alt site (în laborator, `127.0.0.1` față de `localhost`) care trimite formularul; verifici în istoric că acțiunea **nu** s-a produs.

![Foto 3 — O ștampilă cu dată](/images/sessions/security-testing-owasp/photos/sec_s6_stamp.jpg)
<span class="image-caption">**Foto 3** — O ștampilă cu dată. Cookie-ul de sesiune este ca o ștampilă lăsată pe birou: oricine reușește să pună o hârtie sub ea obține un document „aprobat”. Tokenul anti-CSRF este semnătura pe care doar titularul o poate adăuga. Sursa: RandomKatze, Wikimedia Commons, licență CC0 (dedicare în domeniul public) (https://commons.wikimedia.org/wiki/File:Date_ink_stamp.jpg).</span>

### 5.5 Raportul

::: warning 🐞 Raport de vulnerabilitate QualiAdept
**FP-SEC-602 – Cross-Site Request Forgery pe `POST /transfers`: o pagină de pe alt site inițiază transferuri în numele utilizatorului autentificat**

| Câmp | Valoare |
|---|---|
| Clasificare | OWASP A01:2021 / A01:2025 Broken Access Control · CWE-352 Cross-Site Request Forgery · WSTG-SESS-05 Testing for Cross Site Request Forgery · suplimentar CWE-1275 (cookie sensibil fără `SameSite`) |
| Severitate | **6.9 Medium** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:A/VC:N/VI:H/VA:N/SC:N/SI:N/SA:N` |
| Prioritate propusă | P1 – transfer de bani inițiat fără acordul utilizatorului |
| Mediu | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000`; pagina atacatorului `http://127.0.0.1:3000/__lab/evil/csrf.html`; curl 8.x, Chromium |
| Cont folosit | `tenantA_user` (alice@alpha.finpulse.test) ca victimă; atacatorul nu are cont |

**Pași de reproducere:**

1. Autentifică-te ca Alice: `Set-Cookie: fp_session=…; Path=/` (fără `SameSite`, `HttpOnly`, `Secure`).
2. `POST /transfers` cu `Cookie: fp_session=…`, `Origin: http://127.0.0.1:9999`, corp `amount=999&toIban=RO66EVIL0000000000000666`, fără token → `200`, „Transferul 7001: 999 EUR către RO66EVIL…”.
3. `GET /api/v1/transfers`: transferul 7001 apare cu `origin: http://127.0.0.1:9999`.
4. `GET /transfers`: formularul nu conține niciun câmp `csrf_token`.
5. În browser: autentificat ca Alice pe `http://localhost:3000`, deschide `http://127.0.0.1:3000/__lab/evil/csrf.html`; formularul se trimite automat (rezultatul în browser depinde de politica implicită `SameSite`; dovada principală este pasul 2).

**Rezultat așteptat:** orice cerere care schimbă starea cere un token anti-CSRF legat de sesiune; cererile fără token valid primesc `403`; cookie-ul de sesiune are `SameSite=Lax` (sau `Strict`), `HttpOnly` și `Secure`.

**Rezultat obținut:** transferul este executat pe baza cookie-ului, fără token, fără verificarea originii. Aceeași lipsă există pe celelalte formulare și pe API-ul din spatele lor: `PATCH /api/v1/profile` și `POST …/comments` doar cu cookie → `200`/`201`, login form-encoded fără token → `200` (transcrierea `s6_07_csrf_api`).

**Impact:** orice site vizitat de un utilizator FinPulse autentificat poate iniția transferuri (sau alte acțiuni prin formular) în numele lui. Atacatorul nu are nevoie de cont și nu vede răspunsul, dar efectul financiar se produce.

**Recomandare de remediere:**
1. Token anti-CSRF pe toate formularele și rutele care schimbă starea (token sincronizat pe server sau double-submit **semnat**), verificat înainte de procesare.
2. Cookie-ul de sesiune cu `SameSite=Lax` (sau `Strict` pentru aplicațiile fără intrări din linkuri externe), `HttpOnly`, `Secure`.
3. Verificarea `Origin` (și, în lipsă, `Referer`) pe cererile care schimbă starea, ca strat suplimentar.
4. Pentru acțiunile financiare: confirmare suplimentară (re-autentificare sau cod OTP) peste un prag.

**Retest:** în `FINPULSE_MODE=secure`, cererea cross-site primește `403 Invalid CSRF token`, istoricul rămâne gol, formularul real (cu token) funcționează; toate cele cinci formulare au token, apelurile cu cookie fără token primesc `403`, apelurile Bearer nu sunt afectate (transcrierile `s6_04_csrf` și `s6_07_csrf_api`); testele CSRF din `client-side.spec.ts`, `csrf-tokens.spec.ts` și `mission-client-side.spec.ts` trec în proiectul `secure`, iar ZAP 10202 este `PASS` (rularea `security-gates` https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083) → **remediat (verificat)**.
:::

## Capitolul 6: Clickjacking — click-ul pe care nu l-ai vrut 🪤

::: info 🧠 Perspectivă
CSRF trimite o cerere în locul utilizatorului. Clickjacking-ul este mai subtil: face **utilizatorul** să trimită cererea, prin propriul click, crezând că apasă altceva. Pagina atacatorului încarcă aplicația reală într-un `iframe` transparent și așază deasupra un buton-momeală. Utilizatorul vede „CÂȘTIGĂ”, dar click-ul ajunge pe butonul „Șterge contul” din pagina reală, care are toate cookie-urile și toate token-urile anti-CSRF valide. De aceea tokenul anti-CSRF nu ajută aici: cererea este cu adevărat trimisă de pagina aplicației.
:::

### 6.1 Mecanismul și apărarea

![Fig. 10 — Clickjacking: pagina reală, transparentă, sub un buton-momeală](/images/sessions/security-testing-owasp/sec_s6/fig10_clickjacking_layers.png)
<span class="image-caption">**Fig. 10** — Clickjacking: pagina reală, transparentă, sub un buton-momeală:</span>

- **Stratul de jos (vizibil):** pagina atacatorului, cu un joc și un buton verde „CÂȘTIGĂ”.
- **Stratul de sus (aproape invizibil, `opacity: 0.3` în laborator, `0` într-un atac real):** `iframe`-ul cu `/settings/delete-account`, poziționat astfel încât butonul „Șterge contul definitiv” să cadă exact peste momeală.
- **Click-ul:** ajunge la elementul de deasupra, adică la butonul real, în sesiunea reală a utilizatorului.
- **Apărarea:** aplicația îi spune browserului că nu acceptă să fie încadrată: `Content-Security-Policy: frame-ancestors 'none'` (sau `'self'`) și, pentru browserele vechi, `X-Frame-Options: DENY`. Browserul refuză să afișeze pagina în `iframe`, iar atacul nu mai are ce suprapune.
- **Concluzia:** clickjacking-ul se testează cu o întrebare simplă: „poate fi încărcată pagina mea într-un `iframe` de pe alt site?”. Dacă da, orice buton important din ea este un risc.

### 6.2 Laborator: pagina de ștergere a contului

::: info 🧪 Laborator FinPulse: clickjacking, vulnerabil vs. securizat
```console
qa@finpulse-lab:~$ H=$(curl -sI "http://localhost:3000/settings/delete-account" | \
  grep -iE '^(x-frame-options|content-security-policy)'); echo \
  "${H:-(niciun header anti-framing: pagina poate fi încadrată)}" | sed -E \
  "s/nonce-[^']+/nonce-<random>/"
(niciun header anti-framing: pagina poate fi încadrată)

qa@finpulse-lab:~$ curl -s "http://localhost:3000/__lab/evil/clickjack.html" | \
  grep -oE '<div id="decoy">[^<]*</div>|<iframe[^>]*>'
<div id="decoy">CÂȘTIGĂ</div>
<iframe id="victim" src="http://localhost:3000/settings/delete-account">

qa@finpulse-lab:~$ curl -sI "http://localhost:3000/__lab/evil/clickjack.html" | \
  grep -ciE '^(x-frame-options|content-security-policy)'
0
```

- Pagina `/settings/delete-account` nu trimite niciun header anti-framing, deci poate fi încadrată de orice site.
- Pagina atacatorului conține momeala (`<div id="decoy">CÂȘTIGĂ</div>`) și `iframe`-ul cu pagina reală.
- Ultima comandă confirmă că paginile `/__lab/evil/` **nu** primesc header-ele FinPulse (`0`): ele simulează un alt site și trebuie să rămână încadrabile și „nesigure”.

```console
qa@finpulse-lab:~$ H=$(curl -sI "http://localhost:3000/settings/delete-account" | \
  grep -iE '^(x-frame-options|content-security-policy)'); echo \
  "${H:-(niciun header anti-framing: pagina poate fi încadrată)}" | sed -E \
  "s/nonce-[^']+/nonce-<random>/"
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-<random>'; object-
src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'
X-Frame-Options: DENY

qa@finpulse-lab:~$ curl -s "http://localhost:3000/__lab/evil/clickjack.html" | \
  grep -oE '<div id="decoy">[^<]*</div>|<iframe[^>]*>'
<div id="decoy">CÂȘTIGĂ</div>
<iframe id="victim" src="http://localhost:3000/settings/delete-account">

qa@finpulse-lab:~$ curl -sI "http://localhost:3000/__lab/evil/clickjack.html" | \
  grep -ciE '^(x-frame-options|content-security-policy)'
0
```

- Modul securizat trimite ambele header-e: `frame-ancestors 'none'` în CSP și `X-Frame-Options: DENY`. Deschide `http://127.0.0.1:3001/__lab/evil/clickjack.html`: în locul paginii reale, `iframe`-ul rămâne gol, iar consola afișează `Refused to display 'http://localhost:3001/' in a frame because it set 'X-Frame-Options' to 'deny'` (sau mesajul echivalent pentru `frame-ancestors`).

Testul din suită verifică header-ele direct, fără browser:

```typescript
test('clickjacking: sensitive page cannot be framed', async ({ request, labMode }) => {
  knownVulnerability(labMode, 'Clickjacking (no frame-ancestors / XFO)');
  const r = await request.get('/settings/delete-account');
  expect(r.headers()['x-frame-options']).toBe('DENY');
  expect(r.headers()['content-security-policy']).toContain("frame-ancestors 'none'");
});
```
:::

![Foto 4 — O capcană clasică pentru șoareci, cu momeală](/images/sessions/security-testing-owasp/photos/sec_s6_mousetrap.jpg)
<span class="image-caption">**Foto 4** — O capcană pentru șoareci cu momeală de cașcaval. Clickjacking-ul funcționează la fel: momeala este vizibilă și atrăgătoare, mecanismul este ascuns, iar acțiunea victimei declanșează exact ce a pregătit atacatorul. Sursa: Evan-Amos, Wikimedia Commons, licență domeniu public (https://commons.wikimedia.org/wiki/File:Victor-Mousetrap.jpg).</span>

> 💡 Știai că? Termenul „clickjacking” a fost introdus în 2008 de Jeremiah Grossman și Robert Hansen. Primele apărări erau scripturi de *frame-busting* (`if (top !== self) top.location = self.location`), ușor de ocolit cu atributul `sandbox` al `iframe`-ului. Header-ul `X-Frame-Options` a apărut în Internet Explorer 8, în 2009, iar `frame-ancestors` din CSP este astăzi standardul. Bonusul acestei sesiuni povestește incidentul Twitter care a făcut problema celebră.

### 6.3 Raportul (pe scurt)

::: warning 🐞 Raport de vulnerabilitate QualiAdept
**FP-SEC-604 – Clickjacking: paginile FinPulse (inclusiv `/settings/delete-account` și `/transfers`) pot fi încadrate de orice site**

| Câmp | Valoare |
|---|---|
| Clasificare | OWASP A05:2021 / A02:2025 Security Misconfiguration (header lipsă) · CWE-1021 Improper Restriction of Rendered UI Layers or Frames · WSTG-CLNT-09 Testing for Clickjacking |
| Severitate | **5.1 Medium** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:A/VC:N/VI:L/VA:N/SC:N/SI:N/SA:N` |
| Dovadă | `curl -sI /settings/delete-account`: fără `X-Frame-Options` și fără `frame-ancestors`; pagina `http://127.0.0.1:3000/__lab/evil/clickjack.html` afișează pagina reală sub butonul „CÂȘTIGĂ” |
| Recomandare | `Content-Security-Policy: frame-ancestors 'none'` (sau `'self'` dacă aplicația se încadrează singură) pe **toate** răspunsurile HTML + `X-Frame-Options: DENY`; acțiunile ireversibile cu confirmare explicită |
| Retest | modul securizat: ambele header-e prezente, `iframe` gol în browser, testul `clickjacking` trece în `secure` (rularea `security-gates` https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083) |
:::

## Capitolul 7: Upload de fișiere — „este doar o imagine” 📎

::: info 🧠 Perspectivă
Un câmp de upload este una dintre cele mai bogate suprafețe de atac dintr-o aplicație, pentru că un singur fișier atinge multe componente: parserul multipart, sistemul de fișiere (calea și numele), eventualele procesări (redimensionare, conversie, extragere de metadate, antivirus), stocarea și, la final, **servirea** fișierului înapoi către browserele altor utilizatori. Fiecare componentă poate presupune ceva greșit despre fișier. Upload-ul leagă această sesiune de cea anterioară: același nume de fișier care în Sesiunea 5 ajungea într-o comandă de shell, aici ajunge într-o **cale** (path traversal), iar conținutul ajunge în **browser** (XSS prin SVG).
:::

### 7.1 Ce poate merge prost

| Risc | Exemplu | Ce verifici | CWE · WSTG |
|---|---|---|---|
| Tip de fișier periculos | SVG cu `<script>`, HTML, `.php`/`.jsp` executat de server | tipurile acceptate, cum este servit fișierul | CWE-434 · WSTG-BUSL-09 |
| Tip falsificat | HTML trimis ca `avatar.png` cu `Content-Type: image/png` | dacă serverul verifică **conținutul** (magic bytes) | CWE-434, CWE-646 |
| Nume cu cale | `../escaped.png`, `..\\x.png`, `/etc/x.png` | dacă numele clientului decide calea | CWE-22 · WSTG-ATHZ-01 |
| Fișier prea mare | 2 GB, arhive „bombă” | limita de mărime și de număr de fișiere | CWE-400, CWE-409 · WSTG-BUSL-08 |
| Servire inline | SVG servit ca `image/svg+xml` din aceeași origine | `Content-Disposition`, `nosniff`, domeniu separat | CWE-79 |
| Procesare periculoasă | ImageMagick, parsere XML/Office, metadate EXIF | ce biblioteci procesează fișierul și cu ce politică | CWE-20, CWE-611 |
| Suprascriere | două upload-uri cu același nume | dacă numele generat de server este unic | CWE-73 |

![Foto 5 — Replica Calului Troian de pe faleza din Çanakkale](/images/sessions/security-testing-owasp/photos/sec_s6_trojan.jpg)
<span class="image-caption">**Foto 5** — Replica Calului Troian de pe faleza din Çanakkale (Turcia). Un fișier încărcat este primit în interiorul zidurilor după cum arată pe dinafară (extensie, `Content-Type`); conținutul real se vede abia când cineva îl deschide. De aceea verificarea se face pe conținut, nu pe etichetă. Sursa: Adam Jones from Kelowna, BC, Canada, Wikimedia Commons, licență CC BY-SA 2.0 (https://commons.wikimedia.org/wiki/File:Replica_of_Trojan_Horse_-_Canakkale_Waterfront_-_Dardanelles_-_Turkey_(5747677790).jpg).</span>

### 7.2 Laborator: avatarul

::: info 🧪 Laborator FinPulse: upload de avatar, modul vulnerabil
Scriptul pregătește patru fișiere de test (un SVG cu `alert`, un HTML numit `fake.png`, un PNG minim de 8 octeți și un PNG de peste 1 MB), le afișează primii patru octeți (*magic bytes*) și le încarcă pe rând. Filtrul `jq` din `J` înlocuiește calea absolută de pe server cu `…/lab/` și UUID-urile cu `<uuid>`, ca transcrierea să fie stabilă.

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ printf \
  '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(document.domain)</script></svg>' \
  > /tmp/avatar.svg; printf '<html><script>alert(1)</script></html>' > \
  /tmp/fake.png; printf '\x89PNG\r\n\x1a\n' > /tmp/ok.png; { printf \
  '\x89PNG\r\n\x1a\n'; head -c 1100000 /dev/zero; } > /tmp/big.png

qa@finpulse-lab:~$ for f in /tmp/avatar.svg /tmp/fake.png /tmp/ok.png \
  /tmp/big.png; do echo \
  "$f: $(stat -c %s "$f") octeți, primii 4 octeți:$(head -c 4 "$f" | od -An -tx1 | tr -s ' ')"; \
  done
/tmp/avatar.svg: 85 octeți, primii 4 octeți: 3c 73 76 67
/tmp/fake.png: 38 octeți, primii 4 octeți: 3c 68 74 6d
/tmp/ok.png: 8 octeți, primii 4 octeți: 89 50 4e 47
/tmp/big.png: 1100008 octeți, primii 4 octeți: 89 50 4e 47

qa@finpulse-lab:~$ J='if .resolvedPath then .resolvedPath |= sub("^.*/lab/"; "…/lab/") else . end | walk(if type == "string" then sub("[0-9a-f]{8}-[0-9a-f-]{27}"; "<uuid>") else . end)'

qa@finpulse-lab:~$ curl -s -o /tmp/up.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/avatar.svg;type=image/svg+xml"
HTTP 201

qa@finpulse-lab:~$ jq "$J" /tmp/up.json
{
  "storedAs": "data/uploads/avatar.svg",
  "resolvedPath": "…/lab/data/uploads/avatar.svg",
  "url": "/uploads/avatar.svg",
  "contentType": "image/svg+xml",
  "size": 85
}

qa@finpulse-lab:~$ curl -s -o /tmp/up.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/fake.png;type=image/png"
HTTP 201

qa@finpulse-lab:~$ jq "$J" /tmp/up.json
{
  "storedAs": "data/uploads/fake.png",
  "resolvedPath": "…/lab/data/uploads/fake.png",
  "url": "/uploads/fake.png",
  "contentType": "image/png",
  "size": 38
}

qa@finpulse-lab:~$ curl -s -o /tmp/up.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/ok.png;type=image/png;filename=../escaped.png"
HTTP 201

qa@finpulse-lab:~$ jq "$J" /tmp/up.json
{
  "storedAs": "data/escaped.png",
  "resolvedPath": "…/lab/data/escaped.png",
  "url": null,
  "contentType": "image/png",
  "size": 8
}

qa@finpulse-lab:~$ curl -s -o /tmp/up.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/ok.png;type=image/png;filename=../../src/evil.png"
HTTP 400

qa@finpulse-lab:~$ jq "$J" /tmp/up.json
{
  "error": "bad_request",
  "message": "Upload rejected",
  "resolvedPath": "…/lab/src/evil.png",
  "labGuard": "blocked path outside lab/data"
}

qa@finpulse-lab:~$ curl -s -o /tmp/up.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/big.png;type=image/png"
HTTP 201

qa@finpulse-lab:~$ jq "$J" /tmp/up.json
{
  "storedAs": "data/uploads/big.png",
  "resolvedPath": "…/lab/data/uploads/big.png",
  "url": "/uploads/big.png",
  "contentType": "image/png",
  "size": 1100008
}

qa@finpulse-lab:~$ curl -s -o /dev/null -w "HTTP %{http_code} %{content_type}\n" \
  "http://localhost:3000/uploads/avatar.svg"
HTTP 200 image/svg+xml

qa@finpulse-lab:~$ URL=$(curl -s -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/ok.png;type=image/png;filename=avatar.png" | jq -r '.url'); echo \
  "$URL" | sed -E 's/[0-9a-f]{8}-[0-9a-f-]{27}/<uuid>/'
/uploads/avatar.png

qa@finpulse-lab:~$ curl -sI "http://localhost:3000$URL" | grep -iE \
  '^(content-type|content-disposition|x-content-type-options)' | sed -E \
  's/[0-9a-f]{8}-[0-9a-f-]{27}/<uuid>/'
Content-Type: image/png
```

- **Magic bytes:** SVG-ul începe cu `3c 73 76 67` (`<svg`), fișierul „PNG” fals cu `3c 68 74 6d` (`<htm`), PNG-urile reale cu `89 50 4e 47` (`\x89PNG`). Extensia și `Content-Type` spun „imagine”; primii octeți spun adevărul.
- **SVG cu script:** acceptat (`201`), salvat ca `data/uploads/avatar.svg` și servit înapoi ca `image/svg+xml`. Un SVG deschis direct în browser este un document cu drept de a rula script **în originea FinPulse**: un stored XSS livrat ca „imagine”.
- **HTML ca PNG:** acceptat; serverul a crezut extensia și header-ul clientului.
- **`../escaped.png`:** salvat în `data/escaped.png`, adică **în afara** folderului de upload-uri (`url: null`). Path traversal confirmat. Laboratorul are o „gardă” care oprește orice cale din afara `lab/data`, deci `../../src/evil.png` primește `400` cu `labGuard: blocked path outside lab/data` și `resolvedPath` arătând unde **ar fi** ajuns fișierul: în codul sursă al aplicației. Pe un server real, fără gardă, aceasta ar fi suprascrierea unui fișier al aplicației.
- **Mărimea:** 1.100.008 octeți acceptați fără limită.
- **Servirea:** `GET /uploads/avatar.svg` → `200 image/svg+xml`, iar PNG-ul legitim este servit fără `nosniff` și fără `Content-Disposition`.
:::

::: info 🧪 Laborator FinPulse: upload de avatar, modul securizat
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ printf \
  '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(document.domain)</script></svg>' \
  > /tmp/avatar.svg; printf '<html><script>alert(1)</script></html>' > \
  /tmp/fake.png; printf '\x89PNG\r\n\x1a\n' > /tmp/ok.png; { printf \
  '\x89PNG\r\n\x1a\n'; head -c 1100000 /dev/zero; } > /tmp/big.png

qa@finpulse-lab:~$ for f in /tmp/avatar.svg /tmp/fake.png /tmp/ok.png \
  /tmp/big.png; do echo \
  "$f: $(stat -c %s "$f") octeți, primii 4 octeți:$(head -c 4 "$f" | od -An -tx1 | tr -s ' ')"; \
  done
/tmp/avatar.svg: 85 octeți, primii 4 octeți: 3c 73 76 67
/tmp/fake.png: 38 octeți, primii 4 octeți: 3c 68 74 6d
/tmp/ok.png: 8 octeți, primii 4 octeți: 89 50 4e 47
/tmp/big.png: 1100008 octeți, primii 4 octeți: 89 50 4e 47

qa@finpulse-lab:~$ J='if .resolvedPath then .resolvedPath |= sub("^.*/lab/"; "…/lab/") else . end | walk(if type == "string" then sub("[0-9a-f]{8}-[0-9a-f-]{27}"; "<uuid>") else . end)'

qa@finpulse-lab:~$ curl -s -o /tmp/up.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/avatar.svg;type=image/svg+xml"
HTTP 415

qa@finpulse-lab:~$ jq "$J" /tmp/up.json
{
  "error": "unsupported_media_type",
  "message": "Only PNG, JPEG or GIF images are allowed"
}

qa@finpulse-lab:~$ curl -s -o /tmp/up.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/fake.png;type=image/png"
HTTP 415

qa@finpulse-lab:~$ jq "$J" /tmp/up.json
{
  "error": "unsupported_media_type",
  "message": "Only PNG, JPEG or GIF images are allowed"
}

qa@finpulse-lab:~$ curl -s -o /tmp/up.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/ok.png;type=image/png;filename=../escaped.png"
HTTP 201

qa@finpulse-lab:~$ jq "$J" /tmp/up.json
{
  "storedAs": "data/uploads/<uuid>.png",
  "url": "/uploads/<uuid>.png",
  "contentType": "image/png",
  "size": 8
}

qa@finpulse-lab:~$ curl -s -o /tmp/up.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/ok.png;type=image/png;filename=../../src/evil.png"
HTTP 201

qa@finpulse-lab:~$ jq "$J" /tmp/up.json
{
  "storedAs": "data/uploads/<uuid>.png",
  "url": "/uploads/<uuid>.png",
  "contentType": "image/png",
  "size": 8
}

qa@finpulse-lab:~$ curl -s -o /tmp/up.json -w "HTTP %{http_code}\n" -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/big.png;type=image/png"
HTTP 413

qa@finpulse-lab:~$ jq "$J" /tmp/up.json
{
  "error": "payload_too_large",
  "message": "File exceeds 1 MB"
}

qa@finpulse-lab:~$ curl -s -o /dev/null -w "HTTP %{http_code} %{content_type}\n" \
  "http://localhost:3000/uploads/avatar.svg"
HTTP 404 application/json; charset=utf-8

qa@finpulse-lab:~$ URL=$(curl -s -X POST \
  "http://localhost:3000/api/v1/upload/avatar" -H "Authorization: Bearer $TOKEN" \
  -F "file=@/tmp/ok.png;type=image/png;filename=avatar.png" | jq -r '.url'); echo \
  "$URL" | sed -E 's/[0-9a-f]{8}-[0-9a-f-]{27}/<uuid>/'
/uploads/<uuid>.png

qa@finpulse-lab:~$ curl -sI "http://localhost:3000$URL" | grep -iE \
  '^(content-type|content-disposition|x-content-type-options)' | sed -E \
  's/[0-9a-f]{8}-[0-9a-f-]{27}/<uuid>/'
X-Content-Type-Options: nosniff
Content-Disposition: attachment; filename="<uuid>.png"
Content-Type: image/png
```

- SVG-ul și HTML-ul „PNG” primesc `415 Only PNG, JPEG or GIF images are allowed`: serverul a citit **primii octeți**, nu extensia.
- PNG-urile cu nume ostile (`../escaped.png`, `../../src/evil.png`) sunt acceptate, dar salvate ca `data/uploads/<uuid>.png`: numele clientului nu mai contează deloc, iar răspunsul nu mai conține calea absolută.
- Fișierul mare primește `413 File exceeds 1 MB`.
- `/uploads/avatar.svg` nu există (`404`), iar fișierul legitim este servit cu `Content-Disposition: attachment`, `X-Content-Type-Options: nosniff` și tipul detectat de server, plus CSP-ul global: chiar dacă un fișier ar conține HTML, browserul îl descarcă în loc să-l afișeze.
:::

![Fig. 11 — Pipeline-ul sigur pentru un upload de fișier](/images/sessions/security-testing-owasp/sec_s6/fig11_upload_pipeline.png)
<span class="image-caption">**Fig. 11** — Pipeline-ul sigur pentru un upload de fișier:</span>

- **(1) Limite la intrare:** mărime maximă, un singur fișier, înainte ca fișierul să fie citit în întregime.
- **(2) Tipul din conținut:** magic bytes (`89 50 4E 47` PNG, `FF D8 FF` JPEG, `47 49 46 38` GIF), cu allowlist de tipuri; SVG, HTML și orice tip executabil refuzate.
- **(3) Nume generat de server:** UUID + extensia corespunzătoare tipului detectat; numele clientului doar ca metadată, codificat la afișare.
- **(4) Stocare izolată:** în afara directorului aplicației și a rădăcinii web, ideal într-un object storage separat.
- **(5) Servire sigură:** `Content-Disposition: attachment` (sau inline doar pentru tipuri sigure), `nosniff`, tipul corect, ideal de pe un domeniu separat, fără cookie-uri (`usercontent.exemplu.ro`).
- **(6) Opțional:** re-encodarea imaginii (elimină conținut ascuns și metadate) și scanare antivirus; procesarea cu biblioteci actualizate și politici restrictive (vezi ImageTragick, în Bonus).
- **Concluzia:** niciun pas nu se bazează pe ce declară clientul. Extensia, `Content-Type` și numele fișierului sunt **date de intrare**, la fel de nesigure ca un câmp de formular.

![Fig. 12 — Path traversal la upload: cum rezolvă serverul un nume cu ../](/images/sessions/security-testing-owasp/sec_s6/fig12_path_traversal.png)
<span class="image-caption">**Fig. 12** — Path traversal la upload: cum rezolvă serverul un nume cu `../`:</span>

- Directorul de upload este `lab/data/uploads/`; codul vulnerabil face `path.resolve(UPLOAD_DIR, numeClient)`.
- `avatar.png` → `lab/data/uploads/avatar.png` (corect).
- `../escaped.png` → `lab/data/escaped.png`: un nivel mai sus, în afara folderului de upload-uri.
- `../../src/evil.png` → `lab/src/evil.png`: în codul aplicației (oprit în laborator de gardă).
- În modul securizat, numele clientului nu intră în cale: `lab/data/uploads/<uuid>.png`, oricare ar fi numele trimis.
- **Concluzia:** la retest încerci și variante: `..\\`, `%2e%2e%2f`, căi absolute, nume cu `\0` sau cu `;`, nume foarte lungi. Remedierea corectă (nume generat de server) le face pe toate irelevante; un filtru care elimină `../` ratează aproape întotdeauna una.

### 7.3 Raportul

::: warning 🐞 Raport de vulnerabilitate QualiAdept
**FP-SEC-603 – Upload nerestricționat pe `POST /api/v1/upload/avatar`: SVG cu script servit inline (stored XSS), tip verificat doar după extensie, nume de fișier care controlează calea (path traversal), fără limită de mărime**

| Câmp | Valoare |
|---|---|
| Clasificare | OWASP A04:2021 / A06:2025 Insecure Design · CWE-434 Unrestricted Upload of File with Dangerous Type · CWE-22 Path Traversal · CWE-79 (SVG servit inline) · CWE-400 (fără limită) · WSTG-BUSL-09 Test Upload of Malicious Files, WSTG-BUSL-08 Test Upload of Unexpected File Types |
| Severitate | **6.3 Medium** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:P/VC:N/VI:L/VA:N/SC:H/SI:H/SA:N` |
| Prioritate propusă | P1 – XSS persistent cu un link „de imagine” + scriere în afara folderului de upload |
| Mediu | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000`; curl 8.x, jq 1.7, Chromium |
| Cont folosit | `tenantA_user` (alice@alpha.finpulse.test) |

**Pași de reproducere:**

1. Încarcă `avatar.svg` (`<svg …><script>alert(document.domain)</script></svg>`, `type=image/svg+xml`) → `201`, `url: /uploads/avatar.svg`.
2. `GET /uploads/avatar.svg` → `200`, `Content-Type: image/svg+xml`; deschis în browser, `alert` afișează `localhost`.
3. Încarcă `fake.png` (conținut HTML, `type=image/png`) → `201` (tipul nu este verificat după conținut).
4. Încarcă un PNG valid cu `filename=../escaped.png` → `201`, `storedAs: data/escaped.png` (în afara `data/uploads/`); cu `../../src/evil.png`, garda laboratorului răspunde `400` și dezvăluie `resolvedPath: …/lab/src/evil.png`.
5. Încarcă un fișier de 1.100.008 octeți → `201` (fără limită).

**Rezultat așteptat:** doar PNG/JPEG/GIF detectate după magic bytes, maximum 1 MB, nume generat de server, fișiere servite cu `Content-Disposition: attachment` și `nosniff`; răspunsul nu conține căi absolute.

**Rezultat obținut:** tipul și numele sunt luate de la client; SVG-ul este servit inline din originea aplicației; numele cu `../` scrie în afara folderului; nu există limită de mărime; răspunsul expune calea absolută de pe server.

**Impact:** orice utilizator autentificat poate publica un „avatar” care execută cod în browserul oricui îl deschide (inclusiv administratori), poate scrie fișiere în afara folderului de upload (pe un server fără gardă: suprascrierea fișierelor aplicației) și poate consuma spațiu fără limită.

**Recomandare de remediere:** pipeline-ul din Fig. 11: limită de mărime, allowlist pe magic bytes (fără SVG/HTML), nume UUID generat de server, stocare în afara aplicației, servire ca `attachment` cu `nosniff` (ideal de pe un domeniu separat), răspunsuri fără căi interne.

**Retest:** în `FINPULSE_MODE=secure`: SVG și HTML → `415`, fișier mare → `413`, numele ostile → `data/uploads/<uuid>.png`, fișierele servite cu `attachment` + `nosniff`; testele de upload din `client-side.spec.ts` și `mission-client-side.spec.ts` trec în `secure` (rularea `security-gates` https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083) → **remediat (verificat)**.
:::

::: warning 🕵️ Ochiul de Tester: Fișierele de test sunt și ele cod de test
Păstrează fișierele de test pentru upload într-un folder versionat (`security-tests/fixtures/uploads/`), cu un README care spune ce testează fiecare: `svg-script.svg`, `html-as.png`, `png-8-bytes.png`, `gif-polyglot.gif` (începe cu `GIF89a` și conține text JavaScript; trebuie să treacă de magic bytes și să fie servit totuși ca descărcare), `big-1mb-plus.png`, `exif-heavy.jpg`. Fișierele sunt mici, inofensive și reproductibile, iar un retest devine o rulare de suită, nu o căutare prin `Downloads`.
:::

## Capitolul 8: Matricea de testare, automatizarea și co-pilotul AI ⚙️

### 8.1 Controalele din browser, pe o singură pagină

![Fig. 13 — Harta controalelor client-side: ce oprește fiecare header sau atribut](/images/sessions/security-testing-owasp/sec_s6/fig13_browser_controls_map.png)
<span class="image-caption">**Fig. 13** — Harta controalelor client-side: ce oprește fiecare header sau atribut:</span>

- **Rândurile:** controalele pe care le verifici în răspunsuri: encoding/sanitizare, CSP cu nonce, cookie `HttpOnly`, cookie `SameSite`, token anti-CSRF, `frame-ancestors`/`X-Frame-Options`, `nosniff`, `Content-Disposition: attachment`, magic bytes + nume generat de server.
- **Coloanele:** atacurile sesiunii: XSS stored/reflected, DOM XSS, CSRF, clickjacking, upload SVG/HTML, path traversal.
- **Verde** = controlul elimină atacul; **albastru** = îi limitează impactul; **gol** = nu are legătură.
- **Concluzia:** niciun header nu „rezolvă securitatea client-side”. Fiecare atac are un control principal (de regulă în cod) și unul sau două de rezervă (în header-e). În raport recomanzi ambele.

### 8.2 Matricea de testare a sesiunii (WSTG)

| ID | Ce verifici | Cum | WSTG | Rezultat așteptat (securizat) |
|---|---|---|---|---|
| CS-01 | Textul utilizatorului în corpul HTML este codificat | `<b>qa</b>`, `<img src=x onerror=…>` în comentarii, căutare | WSTG-INPV-01, WSTG-INPV-02 | text literal; formatarea din allowlist păstrată |
| CS-02 | Valorile din atribute sunt codificate și între ghilimele | `"><b>qa</b>` în `displayName` | WSTG-INPV-02 | `value="&quot;&gt;…"` |
| CS-03 | Linkurile construite din date acceptă doar `http(s):` | `javascript:alert(document.domain)` | WSTG-CLNT-04 | link refuzat / fără `href` |
| CS-04 | Sursele DOM nu ajung în sink-uri HTML | `#welcome=<img…>`, `?q=` citit de JS | WSTG-CLNT-01 | text afișat literal, `__xss` nedefinit |
| CS-05 | CSP cu nonce nou, fără `'unsafe-inline'` | `curl -sI` de două ori, comparare | WSTG-CONF-12 | nonce diferit, `script-src 'self' 'nonce-…'` |
| CS-06 | Cookie-ul de sesiune are `HttpOnly; Secure; SameSite` | `Set-Cookie` la login, DevTools | WSTG-SESS-02 | `HttpOnly; Secure; SameSite=Lax` |
| CS-07 | Rutele care schimbă starea cer token anti-CSRF | `POST` fără token, token greșit, token din altă sesiune | WSTG-SESS-05 | `403 Invalid CSRF token` |
| CS-08 | Fluxul legitim cu token funcționează | formularul real | — (funcțional) | `200 Transfer executat` |
| CS-09 | Paginile HTML nu pot fi încadrate | `curl -sI` pe toate paginile, pagina „atacatorului” | WSTG-CLNT-09 | `frame-ancestors 'none'` + `X-Frame-Options: DENY` |
| CS-10 | Upload: tipul este detectat din conținut | SVG, HTML ca `.png`, extensie dublă | WSTG-BUSL-08, WSTG-BUSL-09 | `415` |
| CS-11 | Upload: limită de mărime | fișier > 1 MB | WSTG-BUSL-08 | `413` |
| CS-12 | Upload: numele clientului nu controlează calea | `../x.png`, `..\\x.png`, `%2e%2e/` | WSTG-ATHZ-01 | `data/uploads/<uuid>.png`, fără `resolvedPath` |
| CS-13 | Upload: fișierele sunt servite sigur | `curl -sI /uploads/<nume>` | WSTG-BUSL-09 | `attachment`, `nosniff`, tip corect |
| CS-14 | Paginile „vechi” și exporturile respectă aceleași reguli | e-mail, PDF, CSV cu texte de test | WSTG-INPV-02 | aceleași rezultate ca CS-01…CS-02 |

### 8.3 Suita Playwright a sesiunii

Fișierul `security-tests/tests/s6/client-side.spec.ts` acoperă CS-01…CS-13 cu teste în browser (XSS stored, reflected, DOM, atribut) și teste HTTP (upload, CSRF, header-e). Două dintre ele, exact cum sunt în suită:

```typescript
test('upload: SVG (with script) is refused – 415', async ({ lab, request, labMode }) => {
  knownVulnerability(labMode, 'Unrestricted upload (SVG)');
  const svg = '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(document.domain)</script></svg>';
  const r = await request.post('/api/v1/upload/avatar', {
    headers: await lab.as(USERS.alice),
    multipart: { file: { name: 'avatar.svg', mimeType: 'image/svg+xml', buffer: Buffer.from(svg) } },
  });
  expect(r.status()).toBe(415);
  expect(await r.json()).toEqual({ error: 'unsupported_media_type', message: 'Only PNG, JPEG or GIF images are allowed' });
});
```

```typescript
test('CSRF: cookie-authenticated form POST without token → 403', async ({ lab, request, labMode }) => {
  knownVulnerability(labMode, 'CSRF on POST /transfers');
  const token = await lab.login(USERS.alice);
  const r = await request.post('/transfers', {
    headers: { Cookie: `fp_session=${token}`, Origin: 'http://127.0.0.1:9999' },
    form: { amount: '999', toIban: 'RO66EVIL0000000000000666' },
    maxRedirects: 0,
  });
  expect(r.status()).toBe(403);
  expect(await r.json()).toEqual({ error: 'csrf', message: 'Invalid CSRF token' });
});
```

Observă că testul CSRF trimite cookie-ul **și** un `Origin` străin, adică exact ce ar trimite browserul pentru formularul de pe pagina atacatorului, dar fără să depindă de comportamentul implicit `SameSite` al unui browser anume. Testul în browser al paginii `/__lab/evil/csrf.html` există și el în suită, dar rulează doar în proiectul `secure` (rezultatul vulnerabil diferă între browsere, tocmai din cauza `SameSite` implicit).

Al doilea fișier, `security-tests/tests/s6/csrf-tokens.spec.ts` (6 teste), verifică tokenul pe **toate** formularele: câmpul ascuns egal cu cookie-ul `fp_csrf` pe cele cinci pagini, `403` pentru apelurile API doar cu cookie (profil, comentariu, token greșit, upload multipart, logout), login-ul form-encoded fără token, fluxul cu token (header și câmp de formular), excepția Bearer și formularele reale în browser. Două dintre ele:

```typescript
test('login CSRF: a form-encoded (cross-site style) login without token → 403', async ({ request, labMode }) => {
  knownVulnerability(labMode, 'FP-SEC-602 login CSRF (form-encoded login accepted without token)');
  const r = await request.post('/api/v1/auth/login', { form: { email: USERS.alice.email, password: USERS.alice.password } });
  expect(r.status()).toBe(403);
  expect(setCookies(r).find((c) => c.startsWith('fp_session='))).toBeUndefined();
});

test('Bearer-token API calls are exempt (no ambient credential → no CSRF)', async ({ lab, request }) => {
  const h = await lab.as(USERS.alice);
  expect((await request.patch('/api/v1/profile', { headers: h, data: { displayName: 'Alice Bearer' } })).status()).toBe(200);
  expect((await request.post(`/api/v1/reports/${IDS.reportAlpha}/comments`, { headers: h, data: { body: 'bearer' } })).status()).toBe(201);
});
```

Rularea:

```bash
cd security-tests
npx playwright test tests/s6 --project=secure        # totul verde
npx playwright test tests/s6 --project=vulnerable    # finding-urile apar ca „expected to fail”
```

![Fig. 14 — Matricea misiunii: payload-uri × contexte de ieșire, vulnerabil vs. securizat](/images/sessions/security-testing-owasp/sec_s6/fig14_mission_matrix.png)
<span class="image-caption">**Fig. 14** — Matricea misiunii: payload-uri × contexte de ieșire, vulnerabil vs. securizat:</span>

- **Rândurile:** patru payload-uri inofensive care setează `window.__xss` (`<img onerror>`, `<svg><animate onbegin>`, `<details ontoggle>`, `"><img onerror>` pentru atribute).
- **Coloanele:** patru contexte FinPulse (comentarii, căutare, fragment DOM, atribut în profil).
- **În vulnerabil:** fiecare context are cel puțin o celulă roșie (payload executat). Payload-ul de atribut (`"><img…>`) se execută în toate cele patru contexte, pentru că în corpul HTML `">` este doar text. Cele trei payload-uri de corp HTML conțin ghilimele (`onerror="…"`): în atribut, prima ghilimea **închide** `value="…"` prea devreme, iar restul devine atribute fără efect. Structura câmpului se rupe, dar nimic nu se execută, deci celulele rămân portocalii. Rularea `vulnerable-demo` https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363 confirmă exact asta: în testul de atribut al misiunii, `window.__xss` a rămas nedefinit, iar câmpul afișa doar `<img src=x onerror=` (testul a eșuat la `toHaveValue`). Testele misiunii se opresc la primul payload care eșuează, așa că CI confirmă prima celulă din fiecare coloană (roșie în comentarii, căutare și fragment, portocalie în atribut); restul celulelor urmează aceleași reguli de parsare HTML.
- **În securizat:** toate celulele sunt verzi (afișat ca text, nimic executat).
- **Concluzia:** o matrice payload × context găsește într-o rulare ceea ce un tester manual ar găsi în câteva ore, și rămâne în suită ca test de regresie. Codul complet este soluția misiunii, în Anexă.

> 💡 Știai că? OWASP ZAP are un add-on numit **DOM XSS Active Scan Rule** care rulează un browser real (prin Selenium) ca să găsească exact categoria pe care scanerele HTTP o ratează. Pentru un tester este util ca a doua opinie; testele tale Playwright rămân însă mai precise, pentru că știu ce pagină, ce context și ce oracol contează.

### 8.4 Co-pilotul AI pentru client-side

::: info 🤖 Co-pilot AI – prompt + guardrails
AI-ul este bun la a citi un fișier JavaScript lung și a-ți arăta toate sink-urile, la a explica o politică CSP și la a genera variante de teste pentru contexte diferite. Este periculos când îți dă payload-uri care exfiltrează date „ca exemplu realist” sau când declară o politică CSP „sigură” fără să știe ce scripturi folosește pagina.

**Prompt-șablon:**

```text
Ești un inginer QA specializat în securitatea aplicațiilor web (XSS, CSRF, clickjacking, upload).
Îți dau codul unei pagini dintr-o aplicație de TEST (fără secrete) și header-ele răspunsului:
<lipește aici HTML-ul / scriptul paginii și ieșirea `curl -sI`>
Sarcina:
1. Listează toate locurile în care date controlate de utilizator ajung în pagină: sursa
   (server, URL, hash, storage, postMessage), contextul (corp HTML, atribut, href, script, CSS)
   și sink-ul (innerHTML, textContent, document.write, setAttribute…).
2. Pentru fiecare, propune o sondă de DETECȚIE inofensivă (doar <b>qa</b> sau window.__xss=1,
   fără exfiltrare, fără acces la cookie-uri) și remedierea potrivită contextului.
3. Evaluează header-ele: CSP (nonce, unsafe-inline, surse largi), frame-ancestors / X-Frame-Options,
   nosniff, atributele Set-Cookie (HttpOnly, Secure, SameSite).
4. Scrie un test Playwright care verifică, pentru fiecare context, că payload-ul NU se execută
   și că textul afișat este identic cu cel trimis.
5. Marchează cu [DE VERIFICAT] orice afirmație despre comportamentul unui browser anume.
```

**Guardrails – ce NU crezi pe cuvânt:**

- **Payload-uri cu exfiltrare** (`fetch('https://…?c=' + document.cookie)`, keylogger, `new Image().src = …`): le elimini. Pentru detecție nu ai nevoie de ele, iar un astfel de payload lăsat într-un comentariu pe un mediu partajat este un incident.
- **„Politica CSP gata de producție”:** aproape sigur strică ceva (scripturi inline existente, analytics, fonturi). Se introduce cu `Content-Security-Policy-Report-Only` și se ajustează după rapoarte.
- **Afirmații despre `SameSite` implicit**, despre ce browser blochează ce sau despre header-e „recomandate” (`X-XSS-Protection`): verifici în documentația MDN și în testul tău în browser.
- **„Escapează inputul la salvare și ești protejat”:** encoding-ul depinde de contextul de **ieșire**; aceeași valoare poate ajunge în HTML, în JSON și într-un PDF.
- **Fișiere de test generate:** verifici ce conțin înainte să le încarci, chiar și pe laborator.
:::

### 8.5 Fișă de recapitulare

| Subiect | De reținut | Unealtă / verificare |
|---|---|---|
| XSS – mecanism | date lipite în HTML/JS interpretat de browser, în originea aplicației | `curl` pentru HTML, Playwright pentru execuție |
| Tipuri | stored (salvat, văzut de alții), reflected (în link), DOM (sursă → sink în JS) | comentarii, `?q=`, `#welcome=` |
| Contexte | corp HTML, atribut, `href`/`src`, script, URL: encoding diferit | sonda `<b>qa</b>`, `"><b>qa</b>`, `javascript:` |
| Remediere XSS | encoding contextual, sanitizare allowlist (DOMPurify), `textContent`, CSP cu nonce, `HttpOnly` | review pe sink-uri, `client-side.spec.ts` |
| CSRF | cookie trimis automat + cerere predictibilă; `SameSite=Lax` + token pe **toate** formularele și pe API-ul apelat cu cookie + verificare `Origin`; apelurile Bearer / `X-API-Key` nu au nevoie de token | `curl` cu cookie și `Origin` străin, pagina „atacatorului” |
| Clickjacking | pagina reală într-un `iframe` transparent; `frame-ancestors 'none'` + `X-Frame-Options: DENY` | `curl -sI`, `clickjack.html` |
| Upload | magic bytes, allowlist, limită de mărime, nume UUID, stocare izolată, `attachment` + `nosniff` | fișiere de test versionate, `curl -F` |
| Path traversal | numele clientului nu intră niciodată în cale | `../`, `..\\`, `%2e%2e/` |
| OWASP | XSS: A03:2021 → **A05:2025** (CWE-79); CSRF: A01 (CWE-352); clickjacking: A05:2021 → **A02:2025** (CWE-1021); upload: A04:2021 → **A06:2025** (CWE-434, CWE-22) | clasificare dublă în rapoarte |

## Laboratoare Interactive FinPulse (în Browser) 🛡️

::: tip ⚡ Practică Instant (fără Docker necesar)
Compară randarea brută vs. escapată a comentariilor într-un `iframe sandbox=""` strict izolat și verifică antetele anti-Clickjacking și CSP în modurile **Vulnerabil (`:3000`)** și **Securizat (`:3001`)**.
:::

<SecurityLab id="sec-lab-s6-xss-encoding" />

<SecurityLab id="sec-lab-s6-clickjacking" />

## Capitolul 9: Provocări interactive și misiunea practică 🎮

::: info 🧠 Perspectivă
Capitolul are **15 provocări**: exact cele de pe pagina Sesiunii 6 din LMS-ul QualiAdept (componenta `<InteractiveChallenge>`), în ordine progresivă, de la ★☆☆ Ușor la ★★☆ Mediu și ★★★ Avansat. La fiecare sunt notate tipul, eticheta OWASP și capitolul din suport la care se referă. În LMS alegi răspunsul, apeși **Verifică** și primești explicația; progresul tău se salvează după **ID-ul** provocării. Răspunsurile și explicațiile sunt în Anexă: încearcă fiecare provocare înainte să le citești.
:::

> 💡 Știai că? Majoritatea provocărilor au un distractor plauzibil, construit după greșelile pe care le fac cel mai des testerii la început. Dacă ai greșit, întoarce-te la capitolul indicat înainte de o nouă încercare: insigna „Rezolvat” arată că ai bifat provocarea, nu că ai înțeles-o.

### 9.1 Identifică DOM sink-ul vulnerabil la XSS într-o notificare

<InteractiveChallenge id="sec-s6-1" />

### 9.2 Sursa pe care serverul nu o vede niciodată

<InteractiveChallenge id="sec-s6-10" />

### 9.3 În ce devine `<` după encodare?

<InteractiveChallenge id="sec-s6-8" />

### 9.4 Ce este Cross-Site Request Forgery (CSRF) și cum îl testează QA?

<InteractiveChallenge id="sec-s6-2" />

### 9.5 Scenarii de abuz pentru un câmp de Upload Avatar / Document

<InteractiveChallenge id="sec-s6-3" />

### 9.6 XSS în contextul de atribut: `displayName`

<InteractiveChallenge id="sec-s6-4" />

### 9.7 Ce API-uri DOM sunt sigure pentru text de la utilizator?

<InteractiveChallenge id="sec-s6-11" />

### 9.8 De ce are testul DOM XSS a doua aserțiune?

<InteractiveChallenge id="sec-s6-9" />

### 9.9 Care cookie face posibil CSRF-ul pe `/transfers`?

<InteractiveChallenge id="sec-s6-5" />

### 9.10 Testul CSRF pe orice aplicație, în ordine

<InteractiveChallenge id="sec-s6-13" />

### 9.11 Pagina de ștergere a contului poate fi încadrată

<InteractiveChallenge id="sec-s6-6" />

### 9.12 Pipeline-ul sigur pentru `POST /upload/avatar`

<InteractiveChallenge id="sec-s6-7" />

### 9.13 Sanitizer-ul care lasă să treacă `javascript:`

<InteractiveChallenge id="sec-s6-14" />

### 9.14 Ce „remedieri” NU repară XSS-ul stocat din comentarii?

<InteractiveChallenge id="sec-s6-12" />

### 9.15 Valoarea SameSite care nu pleacă niciodată cross-site

<InteractiveChallenge id="sec-s6-15" />

### 9.16 Misiunea practică: „Matricea client-side” pentru release-ul FinPulse

Echipa FinPulse a aplicat remedierile pentru XSS, CSRF, clickjacking și upload și îți cere o plasă de siguranță automată, rulată la fiecare pull request. Lucrezi pe laborator, în ambele moduri.

**Livrabile:**

1. **Inventarul ieșirilor:** toate locurile din FinPulse în care apare text introdus de utilizator, cu contextul (corp, atribut, `href`, script, URL) și cine vede datele (pornește de la Ochiul de Tester din 1.4).
2. **Un fișier Playwright nou**, `security-tests/tests/s6/mission-client-side.spec.ts`, cu:
   - o matrice de cel puțin patru payload-uri inofensive × patru contexte (comentarii, căutare, fragment DOM, atribut), oracolul `window.__xss` nedefinit **și** textul afișat identic;
   - un test de upload cu cel puțin cinci fișiere ostile (tip, extensie dublă, mărime) și unul cu cel puțin cinci nume ostile (traversal, backslash, extensii ciudate);
   - un test CSRF cu cel puțin trei variante de token invalid;
   - verificarea header-elor anti-framing pe **toate** paginile HTML și a atributelor cookie-ului de sesiune.
3. **Rularea** în ambele proiecte: totul verde în `secure`, „expected to fail” în `vulnerable`; atașezi rezumatul.
4. **Un raport de vulnerabilitate** pentru un finding pe care suita existentă nu îl acoperea (idei: `GET /uploads` listează directorul în modul vulnerabil; numele fișierului clientului este afișat necodificat undeva; `href` construit din date).
5. **Bonus:** adaugă o verificare că nonce-ul CSP **se schimbă** între două răspunsuri și că politica nu conține `'unsafe-inline'`.

**Criterii de acceptanță ale misiunii:**

- niciun payload nu exfiltrează date, nu citește cookie-uri și nu deschide dialoguri în CI (doar `window.__xss`);
- fiecare test cu `knownVulnerability` eșuează în `vulnerable` și trece în `secure`;
- testele nu depind de comportamentul implicit `SameSite` al unui browser anume;
- raportul are clasificarea OWASP 2021 **și** 2025, CWE, WSTG, vector CVSS 4.0 calculat în calculatorul FIRST și o recomandare concretă;
- nicio cerere nu a fost trimisă în afara laboratorului local.

## Capitolul Bonus: Trei incidente reale client-side 📰

### B.1 Viermele Samy (MySpace, 2005): un milion de prieteni în mai puțin de o zi

Pe 4 octombrie 2005, Samy Kamkar, pe atunci în vârstă de 19 ani, a publicat pe profilul său MySpace un fragment de cod care exploata un **stored XSS**. MySpace permitea HTML în profiluri și filtra cuvinte ca `<script>` sau `javascript`, dar filtrele puteau fi ocolite: codul era ascuns într-un atribut de stil, cuvântul `javascript` era rupt de un caracter newline (pe care unele browsere îl ignorau), iar șirurile interzise erau construite din bucăți la rulare. Oricine vizita profilul executa scriptul, care, folosind cereri `XMLHttpRequest` în sesiunea vizitatorului, îl adăuga pe Samy ca prieten, scria „but most of all, samy is my hero” în profilul vizitatorului și **copia scriptul** acolo. Fiecare victimă devenea o nouă sursă.

În aproximativ 20 de ore, peste **un milion** de utilizatori au trimis automat cereri de prietenie, iar MySpace a trebuit să oprească temporar site-ul pentru a curăța profilurile. Samy Kamkar a pledat vinovat în 2007 și a primit o pedeapsă cu suspendare, cu muncă în folosul comunității. Viermele a rămas exemplul de manual pentru două idei: un filtru de tip blocklist este întotdeauna ocolit, iar un stored XSS într-o pagină văzută de toți se poate propaga singur.

![Foto 6 — Samy Kamkar, prezentând la o conferință de securitate](/images/sessions/security-testing-owasp/photos/sec_s6_samy.jpg)
<span class="image-caption">**Foto 6** — Samy Kamkar, ani mai târziu, prezentând la o conferință de securitate. Viermele lui din 2005 nu a furat date, dar a demonstrat la scară ce poate face un singur stored XSS. Sursa: vissago / Dan Tentler, Wikimedia Commons, licență CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Samy_Kamkar.jpg).</span>

**Lecția pentru QA:** testează filtrele, nu doar câmpurile. Dacă o aplicație permite HTML „sigur”, încearcă variante de scriere (majuscule, caractere de control, entități, atribute de stil) și cere un sanitizer cu allowlist în locul unei liste de cuvinte interzise.

### B.2 ImageTragick (2016): o imagine care execută comenzi

În mai 2016 a fost publicat un set de vulnerabilități în **ImageMagick**, biblioteca de procesare a imaginilor folosită de nenumărate aplicații web pentru redimensionarea avatarelor și a pozelor încărcate de utilizatori. Cea mai gravă, **CVE-2016-3714**, permitea execuția de comenzi pe server: ImageMagick delega anumite formate către programe externe printr-o linie de comandă construită din date ale fișierului, fără filtrare suficientă. Un fișier construit special (de exemplu, în formatul vectorial MVG sau SVG), încărcat cu extensia `.jpg`, era recunoscut de ImageMagick după **conținut**, nu după nume, și ajungea pe calea vulnerabilă. Vulnerabilitatea a primit un nume și un site propriu („ImageTragick”), iar exploatări au fost observate rapid după publicare.

Mitigările recomandate imediat de cercetători și de echipa ImageMagick sunt exact pașii din Fig. 11: verificarea **magic bytes** înainte de a trimite fișierul către ImageMagick (acceptând doar formatele așteptate) și un fișier `policy.xml` care dezactivează formatele și „coder”-ele periculoase (MVG, MSL, URL, HTTPS, EPHEMERAL).

![Foto 7 — Interfața ImageMagick](/images/sessions/security-testing-owasp/photos/sec_s6_imagemagick.jpg)
<span class="image-caption">**Foto 7** — Interfața grafică ImageMagick. Biblioteca este excelentă și omniprezentă; problema din 2016 a apărut pentru că aplicațiile îi trimiteau orice fișier încărcat, fără să verifice ce conține. Sursa: M. W. Toews, Wikimedia Commons, licență CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:ImageMagick_screenshot.png).</span>

**Lecția pentru QA:** testarea upload-ului nu se oprește la răspunsul `201`. Întreabă ce se întâmplă **după**: cine procesează fișierul, cu ce bibliotecă, în ce versiune și cu ce politică. Este o întrebare de lanț de aprovizionare (Sesiunea 8) și de design (A04:2021 / A06:2025), nu doar de validare.

### B.3 Twitter „Don't Click” (2009): clickjacking-ul care s-a propagat singur

Pe 12 februarie 2009, mii de utilizatori Twitter au publicat, fără să vrea, același mesaj: „Don't Click” urmat de un link. Pagina din link conținea un singur buton „Don't Click”. Deasupra lui, invizibil, se afla un `iframe` cu pagina Twitter de publicare a unui mesaj, completată în avans prin URL cu textul „Don't Click” și același link. Utilizatorul autentificat dădea click pe buton, click-ul ajungea pe butonul „Update” din `iframe`, iar mesajul pleca de pe contul lui către toți urmăritorii. Fiecare victimă devenea o nouă momeală.

Atacul nu a furat date, dar a făcut celebru un termen introdus cu câteva luni înainte de Jeremiah Grossman și Robert Hansen. Twitter a reacționat adăugând cod de *frame-busting* în pagini. Tot în acea perioadă, Microsoft a introdus în Internet Explorer 8 header-ul `X-Frame-Options`, preluat apoi de celelalte browsere, iar astăzi standardul este `frame-ancestors` din CSP.

**Lecția pentru QA:** orice pagină care execută o acțiune cu un singur click (publicare, ștergere, aprobare, transfer) trebuie verificată pentru încadrare. Testul este ieftin (un `curl -sI`), iar absența header-ului se vede imediat.

::: info 🧪 Exercițiu de reflexie
Cele trei incidente au un lucru în comun: fiecare s-a **propagat singur**, folosind sesiunea victimei pentru a crea noi victime. Gândește-te la aplicația la care lucrezi: există o acțiune care, executată în numele unui utilizator, ar face conținutul vizibil altor utilizatori (un comentariu, un mesaj, o invitație, un fișier partajat)? Cum ar arăta testul care demonstrează că acea acțiune nu poate fi declanșată nici prin XSS, nici prin CSRF, nici prin clickjacking?
:::

## Anexa: Soluții și indicații

::: details 🔑 Afișează soluțiile și indicațiile (click pentru a deschide)

### Soluțiile provocărilor interactive (Capitolul 9)

Răspunsurile sunt în ordinea din Capitolul 9. Citește-le doar după ce ai încercat provocarea în LMS.

#### 9.1 Identifică DOM sink-ul vulnerabil la XSS într-o notificare (`sec-s6-1`)

**Răspuns corect:** Linia 3: `bannerEl.insertAdjacentHTML("beforeend", "<strong>" + ticketTitle + "</strong>");`

**Explicație:** Linia 3: `insertAdjacentHTML()` interpretează șirul ca HTML, deci un titlu de tichet `<img src=x onerror=alert(document.domain)>` rulează în pagina victimei (DOM XSS, CWE-79, WSTG-CLNT-01). Liniile 1 și 2 doar citesc date și creează un element gol. Linia 4 folosește `.textContent`, care inserează text literal și e sigur. Fix: `strong.textContent = ticketTitle`, iar dacă e nevoie de HTML bogat, `DOMPurify.sanitize()` și un CSP strict ca a doua linie de apărare.

#### 9.2 Sursa pe care serverul nu o vede niciodată (`sec-s6-10`)

**Variante acceptate:** `location.hash`, `window.location.hash`, `document.location.hash`

**Explicație:** `location.hash` – fragmentul (`#…`) nu e trimis serverului, deci nu apare în log-uri, în WAF sau într-un răspuns `curl`. DOM XSS se dovedește doar în browser (DevTools, Playwright). Sink-ul e `innerHTML`, iar fix-ul e `textContent`. `location.search` (`?…`) ajunge la server, `document.referrer` e altă sursă, iar `innerHTML`/`textContent` sunt sink-uri, nu surse. Alte surse din 3.1: `window.name`, `postMessage`, `localStorage`.

#### 9.3 În ce devine `<` după encodare? (`sec-s6-8`)

**Variante acceptate:** `&lt;`, `&#60;`, `&#x3c;`

**Explicație:** `&lt;` – `escapeHtml` face `&` → `&amp;` (PRIMUL), `<` → `&lt;`, `>` → `&gt;`, `"` → `&quot;`, `'` → `&#39;`. Ordinea contează: dacă `&` n-ar fi înlocuit primul, `&lt;` ar deveni `&amp;lt;` (dublă encodare, text stricat). `&gt;` e pentru `>`. `%3C` e encodarea URL (procent), pentru contextul URL, nu pentru corpul HTML. În sursa paginii securizate vezi `&lt;b&gt;qa&lt;/b&gt;`. Atenție: `escapeHtml` protejează corpul HTML și atributele ÎNTRE GHILIMELE, nu și un `href="javascript:…"` sau un șir dintr-un `<script>`.

#### 9.4 Ce este Cross-Site Request Forgery (CSRF) și cum îl testează QA? (`sec-s6-2`)

**Răspuns corect:** B) Un token anti-CSRF validat pe server (plus cookie `SameSite`).

**Explicație:** B – corect: CSRF profită de faptul că browserul atașează automat cookie-ul. Un token imprevizibil, legat de sesiune și verificat pe server, plus `SameSite=Lax`/`Strict`, oprește cererea forțată (CWE-352, WSTG-SESS-05). A – greșit: HTTPS protejează transportul, iar cererea falsă e trimisă tot prin HTTPS. C – greșit: victima e deja logată, deci un CAPTCHA la login nu ajută. D – greșit: o validare corectă a sumei nu verifică cine a inițiat cererea.

#### 9.5 Scenarii de abuz pentru un câmp de Upload Avatar / Document (`sec-s6-3`)

**Răspuns corect:** A + B + D

**Explicație:** A, B, D – corecte. Un SVG poate conține `<script>`/`onload=` și, servit inline, rulează în originea aplicației (XSS stocat). Extensia și `Content-Type` sunt controlate de client, deci serverul verifică magic bytes. Numele de fișier cu `../` poate scrie în afara directorului de upload (CWE-22), așa că serverul generează numele. C – greșit: e un test funcțional valid, dar nu e un abuse case de securitate. De adăugat: limita de mărime (`413`) și `X-Content-Type-Options: nosniff` la servire.

#### 9.6 XSS în contextul de atribut: `displayName` (`sec-s6-4`)

**Răspuns corect:** A) Encodare pentru contextul de atribut, cu atributul mereu între ghilimele.

**Explicație:** A – corect: fiecare context are encoding-ul lui (body HTML, atribut, JavaScript, URL). În atribut, ghilimelele codate (`&quot;`) nu mai pot închide valoarea, așa că payload-ul rămâne text (CWE-79, WSTG-INPV-02). B – greșit: payload-ul nu folosește `<script>`, deci un filtru pe tag-uri nu-l prinde. C – greșit: un CSP strict blochează handler-ele inline și e o a doua linie de apărare foarte bună, dar injecția de markup rămâne (alte atribute, alte tehnici), deci nu înlocuiește encoding-ul. D – greșit: limita din client se ocolește cu un `PATCH` direct, iar payload-uri scurte există oricum.

#### 9.7 Ce API-uri DOM sunt sigure pentru text de la utilizator? (`sec-s6-11`)

**Răspuns corect:** A + C + D

**Explicație:** A, C, D – corecte: `textContent`, `innerText` și `createElement` + `appendChild` creează noduri text, iar `setAttribute` pe un atribut neexecutabil (`title`, `alt`, `data-*`) nu interpretează HTML. B – greșit: `innerHTML` parsează HTML, deci `<img src=x onerror=…>` se execută. E – greșit: `insertAdjacentHTML` e tot un sink HTML (exact defectul din `sec-s6-1`). Atenție: `setAttribute('href', name)` sau `setAttribute('onclick', name)` NU sunt sigure, pentru că sunt atribute executabile (`javascript:`). În code review cauți sink-urile din coloana roșie și urmărești înapoi de unde vine valoarea.

#### 9.8 De ce are testul DOM XSS a doua aserțiune? (`sec-s6-9`)

**Răspuns corect:** C) Ca să prindă un „fix” care șterge sau trunchiază textul în loc să-l afișeze.

**Explicație:** C – corect: un fix bun (`textContent` în loc de `innerHTML`) afișează payload-ul EXACT, ca text. Prima aserțiune (`__xss` nedefinit) arată că nu s-a executat nimic, iar a doua (`toHaveText(XSS)`) arată că funcționalitatea a rămas intactă. A – greșit: testul verifică opusul, adică faptul că payload-ul NU s-a executat (`__xss` rămâne nedefinit, o dovadă fără efecte secundare). B – greșit: un fix care golește elementul ar trece doar de prima aserțiune. D – greșit: fragmentul `#…` nu ajunge niciodată la server, de aceea DOM XSS se vede doar în browser. E – greșit: nu există o asemenea limitare.

#### 9.9 Care cookie face posibil CSRF-ul pe `/transfers`? (`sec-s6-5`)

**Răspuns corect:** Linia 3: `Set-Cookie: fp_session=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…; Path=/`

**Explicație:** Linia 3: `fp_session` autentifică cererile, dar nu are `SameSite`, `HttpOnly` sau `Secure`. Fără `SameSite`, comportamentul depinde de browser (Chrome aplică implicit `Lax`, alte browsere nu), deci nu te poți baza pe el. Fără `HttpOnly`, un XSS citește sesiunea. Fix din FinPulse SECURE: `HttpOnly; Secure; SameSite=Lax; Max-Age=900` plus câmpul ascuns `csrf_token` (double-submit). Fără token valid, răspunsul e `403` „Invalid CSRF token”. Un detaliu important pentru lab: SameSite compară site-ul (schemă + domeniu), nu portul. `localhost:8081` ar fi același site cu `localhost:3000`, de aceea pagina atacatorului se deschide ca `http://127.0.0.1:3000/__lab/evil/csrf.html`, care e alt site. Linia 2 e un cookie de preferință, fără sesiune. Linia 4 e cookie-ul double-submit `fp_csrf`, cu aceleași atribute ca în FinPulse SECURE (`HttpOnly; Secure; SameSite=Strict`): aceeași valoare ajunge în pagină ca câmp ascuns `csrf_token`, de unde JavaScript-ul aplicației o pune în header-ul `X-CSRF-Token`.

#### 9.10 Testul CSRF pe orice aplicație, în ordine (`sec-s6-13`)

**Răspuns corect:**

1. Inventarul cererilor care schimbă starea (`POST`/`PUT`/`PATCH`/`DELETE`, dar și `GET`-uri care modifică ceva)
2. Tipul de autentificare: doar cookie (candidat), doar header `Authorization` (CSRF clasic imposibil) sau ambele
3. Atributul `SameSite` al cookie-ului de sesiune (DevTools → Application → Cookies)
4. Token-ul anti-CSRF: îl elimini, îl înlocuiești cu o valoare aleatoare, îl iei din sesiunea lui Bob – fiecare variantă trebuie să primească `403`
5. Dovada în browser: pagina de pe alt site (`http://127.0.0.1:3000/__lab/evil/csrf.html`) trimite formularul, apoi verifici în `GET /api/v1/transfers` că transferul NU apare

**Explicație:** Ordinea din 5.4: inventar → tip de autentificare → `SameSite` → token → dovada în browser (în metodă mai apar `Content-Type`, adică un API JSON care acceptă și `form-urlencoded`, și `Origin`/`Referer`). În modul vulnerabil transferul de 999 spre `RO66EVIL0000000000000666` apare în istoric. În modul secure primești `403 {"error":"csrf","message":"Invalid CSRF token"}` (verificat înaintea autentificării), cookie-ul `fp_session` are `SameSite=Lax`, iar `fp_csrf` are `SameSite=Strict`. `127.0.0.1` și `localhost` sunt site-uri diferite, de aceea lab-ul folosește această pereche.

#### 9.11 Pagina de ștergere a contului poate fi încadrată (`sec-s6-6`)

**Răspuns corect:** A) CSP `frame-ancestors 'none'` + `X-Frame-Options: DENY`.

**Explicație:** A – corect: `frame-ancestors` (CSP nivel 2+) controlează cine poate încadra pagina, iar `X-Frame-Options: DENY` acoperă browserele vechi (CWE-1021, WSTG-CLNT-09). Ca QA verifici cu o pagină de test locală care conține `<iframe src="http://localhost:3000/settings/delete-account">`: pagina nu trebuie să se încarce. B – greșit: CORS controlează citirea răspunsurilor prin `fetch`/XHR, nu încadrarea. C – greșit: header învechit, ignorat de browserele moderne, și fără legătură cu încadrarea. D – greșit: frame-busting-ul se ocolește, de exemplu cu `sandbox` pe `iframe`. Poate rămâne doar ca strat suplimentar.

#### 9.12 Pipeline-ul sigur pentru `POST /upload/avatar` (`sec-s6-7`)

**Răspuns corect:**

1. Respinge devreme fișierele prea mari: limită aplicată în timpul upload-ului (FinPulse: 1 MB → `413` „File exceeds 1 MB”)
2. Detectează tipul real după magic bytes (`89 50 4E 47` = PNG, `FF D8 FF` = JPEG, `47 49 46 38` = GIF) și acceptă doar allowlist-ul; SVG/HTML → `415`
3. Ignoră numele trimis de client: generează un nume aleator pe server (`<uuid>.png`) și scrie doar în `lab/data/uploads/`
4. Servește fișierul cu `Content-Type` din detecție, `X-Content-Type-Options: nosniff` și `Content-Disposition: attachment`

**Explicație:** Limita de mărime vine prima, ca serverul să nu citească 5 GB înainte să refuze (DoS). Tipul se decide după conținut, nu după extensie sau `Content-Type`, care sunt controlate de client. Numele generat pe server elimină path traversal-ul (`../../`) și coliziunile. Servirea cu tipul corect și `nosniff` împiedică browserul să trateze fișierul ca HTML/script. Ca QA testezi fiecare etapă separat: fișier de 2 MB, `payload.png` care e de fapt text, SVG cu `<script>`, `filename="../../x.png"`.

#### 9.13 Sanitizer-ul care lasă să treacă `javascript:` (`sec-s6-14`)

**Răspuns corect:** Linia 4: `const okHref = /https?:\/\//i.test(href);`

**Explicație:** Linia 4: expresia regulată nu e ancorată, deci acceptă orice `href` care CONȚINE `https://`, inclusiv `javascript:alert('https://x')`. Corect, ca în lab: `/^https?:\/\//i` (schema la ÎNCEPUT). Linia 1 e allowlist-ul corect, linia 2 encodează orice tag nepermis, linia 3 elimină toate atributele în afară de `href` (deci `<b onclick=…>` devine `<b>`), linia 5 adaugă `rel` și encodează valoarea, linia 6 emite tag-ul fără atribute. Testele pentru un sanitizer: variante cu majuscule, entități (`&#106;avascript:`), `<svg>`/`<math>` (mutation XSS). Recomandarea din raport rămâne DOMPurify, nu un regex mai bun.

#### 9.14 Ce „remedieri” NU repară XSS-ul stocat din comentarii? (`sec-s6-12`)

**Răspuns corect:** A + C + D

**Explicație:** A, C, D – NU repară. A: XSS-ul nu are nevoie de `<script>` (`<img onerror>`, `<svg onload>`, `<details ontoggle>`). C: header-ul e depreciat și ignorat de browserele moderne. D: `HttpOnly` protejează doar cookie-ul, iar scriptul injectat poate face orice cerere în numele utilizatorului (`fetch` cu `credentials`). B – repară: e exact ce face FinPulse secure (sanitizare pe ieșire, `<b>septembrie</b>` din seed rămâne îngroșat, restul apare ca text). E – repară: encodarea elimină cauza, iar CSP-ul cu nonce limitează impactul dacă scapă ceva. Retestul acoperă FIECARE ieșire a aceluiași text: API-ul de comentarii, exporturile, notificările.

#### 9.15 Valoarea SameSite care nu pleacă niciodată cross-site (`sec-s6-15`)

**Variante acceptate:** `Strict`, `SameSite=Strict`, `SameSite = Strict`

**Explicație:** `Strict` – cookie-ul nu pleacă pe nicio cerere cross-site, iar utilizatorul pare delogat la prima încărcare venită dintr-un link extern. `Lax` (folosit la `fp_session`) pleacă la navigările top-level cu metode „sigure” (click pe link, `GET`), dar nu la `POST`-uri cross-site, `iframe`-uri sau `fetch`. De aceea un `GET` care schimbă starea (`/logout`, `/unsubscribe?id=`) rămâne atacabil și cu `Lax`. `None` (obligatoriu cu `Secure`) pleacă peste tot și cere token anti-CSRF. `SameSite` compară SITE-uri, nu origini (`localhost:3000` și `localhost:3001` sunt același site), deci nu e o apărare completă: fix-ul complet rămâne token-ul verificat pe server.

### Exercițiile de reflexie – indicații

**Capitolul Bonus (propagarea):** în FinPulse, acțiunile cu efect „viral” sunt comentariile la rapoarte (vizibile întregii organizații), `displayName` (afișat în comentarii și în bara de navigare) și avatarul. Testul complet are trei părți: (1) matricea XSS pe toate ieșirile acelor date (CS-01…CS-04, CS-14); (2) CSRF pe rutele care le creează (`POST …/comments`, `PATCH /profile`, upload): API-ul cu `Authorization: Bearer` nu este vulnerabil, dar orice variantă bazată pe cookie trebuie să ceară token; (3) header-ele anti-framing pe paginile care le declanșează cu un click.

### Misiunea practică – soluție de referință pentru matricea client-side

Soluția de referință a profesorului, rulată în CI: toate cele 9 teste trec vs SECURE (rularea `security-gates` https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083) și eșuează „așteptat” vs VULNERABLE (rularea `vulnerable-demo` https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363). Payload-ul SVG are 78 de caractere: aceeași listă se folosește și pentru `displayName`, limitat la 1–80 de caractere în modul securizat.

```typescript
import { test, expect, USERS, IDS, PNG_1PX, knownVulnerability, setCookies } from '../../lib/fixtures';

// QualiAdept · Security Testing (OWASP) · Sesiunea 6 – soluția de referință a misiunii practice
// Matrice de DETECȚIE client-side: același set de payload-uri inofensive (setează doar window.__xss) în toate contextele de ieșire,
// upload cu nume și tipuri ostile, CSRF fără token valid, header-e anti-framing pe toate paginile HTML, atributele cookie-ului de sesiune.
// Oracolul descrie comportamentul SECURIZAT. ⚖️ Doar pe laboratorul FinPulse local.

const PAYLOADS = [
  '<img src=x onerror="window.__xss=1">',
  // ≤ 80 caractere: aceeași listă e folosită și pentru displayName (limita DTO din modul securizat = 1–80)
  '<svg><animate onbegin="window.__xss=1" attributeName=x dur=1s></animate></svg>',
  '<details open ontoggle="window.__xss=1">x</details>',
  '"><img src=x onerror=window.__xss=1>',
];
const fired = (page: import('@playwright/test').Page) => page.evaluate(() => (window as unknown as { __xss?: number }).__xss);

test.describe('S6 · misiune: matricea client-side', () => {
  test.beforeEach(async ({ lab }) => lab.reset());

  test('stored XSS: niciun payload din comentarii nu se execută în pagina raportului', async ({ lab, request, page, baseURL, labMode }) => {
    knownVulnerability(labMode, 'A03 stored XSS (comments)');
    const token = await lab.login(USERS.alice);
    for (const body of PAYLOADS) {
      const r = await request.post(`/api/v1/reports/${IDS.reportAlpha}/comments`, { headers: { Authorization: `Bearer ${token}` }, data: { body } });
      expect(r.status()).toBe(201);
    }
    await page.context().addCookies([{ name: 'fp_session', value: token, url: baseURL! }]);
    await page.goto(`/reports/${IDS.reportAlpha}`);
    await expect(page.locator('.comment')).toHaveCount(2 + PAYLOADS.length);
    await page.waitForTimeout(1200);
    expect(await fired(page)).toBeUndefined();
  });

  test('reflected XSS: /search nu execută niciun payload', async ({ page, labMode }) => {
    knownVulnerability(labMode, 'A03 reflected XSS (/search)');
    for (const q of PAYLOADS) {
      await page.goto(`/search?q=${encodeURIComponent(q)}`);
      await page.waitForTimeout(300);
      expect(await fired(page), q).toBeUndefined();
    }
  });

  test('DOM XSS: #welcome= este afișat ca text pentru toate payload-urile', async ({ page, labMode }) => {
    knownVulnerability(labMode, 'A03 DOM XSS (/dashboard)');
    for (const p of PAYLOADS) {
      await page.goto('about:blank');
      await page.goto(`/dashboard#welcome=${encodeURIComponent(p)}`);
      await page.waitForTimeout(300);
      expect(await fired(page), p).toBeUndefined();
      await expect(page.locator('#welcome')).toHaveText(p);
    }
  });

  test('XSS în atribut: displayName nu iese din value="" pe /profile', async ({ lab, request, page, baseURL, labMode }) => {
    knownVulnerability(labMode, 'A03 XSS in attribute context (/profile)');
    const token = await lab.login(USERS.alice);
    await page.context().addCookies([{ name: 'fp_session', value: token, url: baseURL! }]);
    for (const displayName of PAYLOADS) {
      const r = await request.patch('/api/v1/profile', { headers: { Authorization: `Bearer ${token}` }, data: { displayName } });
      expect(r.status()).toBe(200);
      await page.goto('/profile');
      await page.waitForTimeout(300);
      expect(await fired(page), displayName).toBeUndefined();
      await expect(page.locator('#displayName')).toHaveValue(displayName);
    }
  });

  test('upload: tipurile periculoase și fișierele prea mari sunt respinse', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'Unrestricted upload (type / size)');
    const headers = await lab.as(USERS.alice);
    const cases: Array<[string, string, Buffer, number]> = [
      ['avatar.svg', 'image/svg+xml', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'), 415],
      ['avatar.png', 'image/png', Buffer.from('<html><script>alert(1)</script></html>'), 415],
      ['avatar.html', 'text/html', Buffer.from('<script>alert(1)</script>'), 415],
      ['avatar.png.svg', 'image/png', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'), 415],
      ['big.png', 'image/png', Buffer.concat([PNG_1PX, Buffer.alloc(1024 * 1024 + 10, 0)]), 413],
    ];
    for (const [name, mimeType, buffer, status] of cases) {
      const r = await request.post('/api/v1/upload/avatar', { headers, multipart: { file: { name, mimeType, buffer } } });
      expect(r.status(), name).toBe(status);
    }
  });

  test('upload: numele trimise de client nu decid calea (traversal, backslash, extensii duble)', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'Upload keeps client filename (path traversal)');
    const headers = await lab.as(USERS.alice);
    for (const name of ['../escaped.png', '..\\escaped.png', '../../src/app.png', 'avatar.png;.html', '.htaccess.png']) {
      const r = await request.post('/api/v1/upload/avatar', { headers, multipart: { file: { name, mimeType: 'image/png', buffer: PNG_1PX } } });
      expect(r.status(), name).toBe(201);
      const body = await r.json();
      expect(body.storedAs, name).toMatch(/^data\/uploads\/[0-9a-f-]{36}\.png$/);
      expect(JSON.stringify(body), name).not.toContain('resolvedPath');
    }
  });

  test('CSRF: orice POST /transfers fără perechea token + cookie validă primește 403', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'CSRF on POST /transfers');
    const token = await lab.login(USERS.alice);
    const form = { amount: '999', toIban: 'RO66EVIL0000000000000666' };
    const attempts: Array<[string, Record<string, string>]> = [
      ['fără token', { Cookie: `fp_session=${token}` }],
      ['token greșit', { Cookie: `fp_session=${token}; fp_csrf=${'a'.repeat(48)}` }],
      ['token doar în cookie', { Cookie: `fp_session=${token}; fp_csrf=${'b'.repeat(48)}` }],
    ];
    for (const [label, headers] of attempts) {
      const data = label === 'token greșit' ? { ...form, csrf_token: 'c'.repeat(48) } : form;
      const r = await request.post('/transfers', { headers: { ...headers, Origin: 'http://127.0.0.1:9999' }, form: data, maxRedirects: 0 });
      expect(r.status(), label).toBe(403);
    }
    const { total } = await (await request.get('/api/v1/transfers', { headers: { Authorization: `Bearer ${token}` } })).json();
    expect(total).toBe(0);
  });

  test('clickjacking: toate paginile HTML refuză încadrarea', async ({ request, labMode }) => {
    knownVulnerability(labMode, 'Clickjacking (no frame-ancestors / XFO)');
    for (const path of ['/', '/login', '/dashboard', `/reports/${IDS.reportAlpha}`, '/search?q=x', '/upload', '/settings/delete-account']) {
      const r = await request.get(path, { maxRedirects: 0 });
      expect(r.headers()['x-frame-options'], path).toBe('DENY');
      expect(r.headers()['content-security-policy'], path).toContain("frame-ancestors 'none'");
    }
  });

  test('cookie-ul de sesiune: HttpOnly, Secure și SameSite', async ({ lab, labMode }) => {
    knownVulnerability(labMode, 'Session cookie without HttpOnly / Secure / SameSite');
    const r = await lab.loginResponse(USERS.alice.email, USERS.alice.password);
    const cookie = setCookies(r).find((c) => c.startsWith('fp_session='))!;
    expect(cookie).toMatch(/;\s*HttpOnly/i);
    expect(cookie).toMatch(/;\s*Secure/i);
    expect(cookie).toMatch(/;\s*SameSite=(Lax|Strict)/i);
  });
});
```

Puncte de discutat la corectare:

- **Payload-ul de atribut** (`"><img…>`) este singurul care **se execută** după ce iese din `value="…"`; cele de corp HTML rup atributul (valoarea afișată este trunchiată, ca în CI: `<img src=x onerror=`), dar nu execută nimic. Fără el, contextul de atribut ar părea „sigur” în modul vulnerabil, iar fără `toHaveValue` nici ruperea structurii nu ar fi observată: matricea are nevoie de ambele tipuri și de ambele oracole.
- **`about:blank` între încărcări** în testul DOM: o navigare care schimbă doar fragmentul (`#…`) nu reîncarcă pagina, deci scriptul nu ar rula din nou.
- **`toHaveValue` / `toHaveText`** prind „remedierile” care șterg sau taie textul în loc să-l afișeze.
- **Testul CSRF** nu depinde de browser: trimite exact cookie-ul și `Origin`-ul pe care le-ar trimite pagina atacatorului.
- **Numele `..\\escaped.png`:** pe Linux, backslash-ul este un caracter valid în nume, deci varianta vulnerabilă nu iese din folder cu el; pe un server Windows, ar ieși. Testul îl include pentru că remedierea corectă (nume UUID) trebuie să fie independentă de sistemul de operare.

### Scripturile sesiunii

| Script (`examples/s6/`) | Ce demonstrează | Capitol |
|---|---|---|
| `s6_01_xss_stored.sh` | comentariul cu payload, lista de comentarii, sink-ul din pagină | 2.1 |
| `s6_02_xss_reflected_attr.sh` | căutarea reflectată și `displayName` în atribut | 2.2 |
| `s6_03_dom_xss.sh` | sink-ul `innerHTML` / `textContent` din `/dashboard` și CSP-ul | 3.2 |
| `s6_04_csrf.sh` | cookie-ul, transferul cross-site, istoricul, tokenul, pagina atacatorului | 5.3 |
| `s6_07_csrf_api.sh` | tokenul pe toate cele cinci formulare, apelurile API doar cu cookie, login CSRF, excepția Bearer | 5.3 |
| `s6_05_clickjacking.sh` | header-ele anti-framing și pagina de clickjacking | 6.2 |
| `s6_06_upload.sh` | SVG, tip falsificat, `../`, mărime, servire | 7.2 |

Fiecare script se rulează cu `bash examples/s6/<script>.sh` pe modul vulnerabil și cu `BASE=http://localhost:3001 bash examples/s6/<script>.sh` pe modul securizat. Dovezile în browser (dialogul `alert`, `iframe`-ul, SVG-ul deschis direct) le faci manual în Chromium, cu un profil separat, sau le lași pe seama testelor Playwright.
:::
