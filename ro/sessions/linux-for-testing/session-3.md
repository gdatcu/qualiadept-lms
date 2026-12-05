---
title: "Sesiunea 3: Pipeline-uri, Redirecționări & Filtrare Avansată"
description: "Pipeline-uri, redirecționări (stdout/stderr), cut, awk, sed, sort, uniq, tee și xargs pentru analiza log-urilor și datelor de test, cu 6 provocări interactive în terminal."
---

<script setup>
// linux-s3-c1
const linux_s3_c1_title = "Provocarea 1: Raportul de erori – stdout și stderr separat"
const linux_s3_c1_description = "Creează /tmp/report.txt cu titlul RAPORT ERORI, adaugă liniile ERROR din /var/log/app.log și numărul lor. Încearcă apoi să citești /var/log/payments.log (nu există) trimițând eroarea în /tmp/report_errors.txt. La final afișează câte linii are raportul."
const linux_s3_c1_hint = "> creează/suprascrie, >> adaugă, 2> trimite doar stderr: cat /var/log/payments.log 2> /tmp/report_errors.txt. Numără cu wc -l < /tmp/report.txt."
const linux_s3_c1_initialCode = `# 1. Titlu: RAPORT ERORI (suprascrie fișierul /tmp/report.txt)
# 2. Adaugă liniile ERROR din /var/log/app.log
# 3. Adaugă numărul de erori
# 4. cat /var/log/payments.log – eroarea (stderr) merge în /tmp/report_errors.txt
# 5. Afișează câte linii are /tmp/report.txt
`
const linux_s3_c1_solution = `echo RAPORT ERORI > /tmp/report.txt
grep ERROR /var/log/app.log >> /tmp/report.txt
grep -c ERROR /var/log/app.log >> /tmp/report.txt
cat /var/log/payments.log 2> /tmp/report_errors.txt
wc -l < /tmp/report.txt
`
const linux_s3_c1_tests = [{"name": "Titlul există în raport", "type": "file_contains", "expected": "RAPORT ERORI", "expectedPath": "/tmp/report.txt"}, {"name": "Raportul conține deadlock-ul", "type": "file_contains", "expected": "Deadlock detected", "expectedPath": "/tmp/report.txt"}, {"name": "Eroarea lui cat e în report_errors.txt", "type": "file_contains", "expected": "No such file or directory", "expectedPath": "/tmp/report_errors.txt"}, {"name": "Raportul are 5 linii", "type": "stdout_exact", "expected": "5"}]

// linux-s3-c2
const linux_s3_c2_title = "Provocarea 2: Utilizatorii activi pentru testul de login"
const linux_s3_c2_description = "Din /app/users.csv extrage numai username-urile (coloana 2) utilizatorilor cu status active și salvează-le, câte unul pe linie, în /tmp/active_users.txt. Afișează apoi câți sunt."
const linux_s3_c2_hint = "grep \",active$\" /app/users.csv | cut -d, -f2 > /tmp/active_users.txt, apoi wc -l < /tmp/active_users.txt."
const linux_s3_c2_initialCode = `# Format: id,username,email,role,status
# 1. Filtrează liniile cu status active și păstrează doar coloana 2 -> /tmp/active_users.txt
# 2. Afișează câte username-uri ai salvat
`
const linux_s3_c2_solution = `grep ",active$" /app/users.csv | cut -d, -f2 > /tmp/active_users.txt
wc -l < /tmp/active_users.txt
`
const linux_s3_c2_tests = [{"name": "Fișierul conține exact cei 3 utilizatori activi", "type": "file_regex", "expected": "^admin_master\\nelena_tester\\ndan_dev\\n$", "expectedPath": "/tmp/active_users.txt"}, {"name": "Sunt 3 conturi active", "type": "stdout_exact", "expected": "3"}]

// linux-s3-c3
const linux_s3_c3_title = "Provocarea 3: Distribuția codurilor HTTP"
const linux_s3_c3_description = "Folosind awk, extrage codul HTTP (câmpul 9) din /var/log/nginx_access.log și afișează de câte ori apare fiecare cod, cel mai frecvent primul."
const linux_s3_c3_hint = "awk '{print $9}' fișier | sort | uniq -c | sort -rn – uniq numără doar linii identice ALĂTURATE, de aceea sortezi înainte."
const linux_s3_c3_initialCode = `# Afișează: <număr> <cod HTTP>, sortat descrescător după număr
# Indiciu: câmpul 9 din linia de log este codul HTTP
`
const linux_s3_c3_solution = `awk '{print $9}' /var/log/nginx_access.log | sort | uniq -c | sort -rn
`
const linux_s3_c3_tests = [{"name": "Prima linie: 4 cereri cu 200", "type": "stdout_regex", "expected": "^\\s*4 200"}, {"name": "2 cereri cu 500", "type": "stdout_regex", "expected": "\\b2 500\\b"}, {"name": "1 cerere cu 201", "type": "stdout_regex", "expected": "\\b1 201\\b"}]

// linux-s3-c4
const linux_s3_c4_title = "Provocarea 4: Cât a costat incidentul 500?"
const linux_s3_c4_description = "Cu o singură comandă awk numără cererile cu status 500 din /var/log/nginx_access.log și adună octeții lor (câmpul 10). Afișează exact: 2 erori 500, 191 bytes."
const linux_s3_c4_hint = "awk '$9 == 500 {n++; b += $10} END {print n \" erori 500, \" b \" bytes\"}' /var/log/nginx_access.log"
const linux_s3_c4_initialCode = `# Condiție: $9 == 500; acumulează n++ și b += $10; afișează în blocul END
awk '{print $9, $10}' /var/log/nginx_access.log
`
const linux_s3_c4_solution = `awk '$9 == 500 {n++; b += $10} END {print n " erori 500, " b " bytes"}' /var/log/nginx_access.log
`
const linux_s3_c4_tests = [{"name": "Rezumatul exact", "type": "stdout_exact", "expected": "2 erori 500, 191 bytes"}]

// linux-s3-c5
const linux_s3_c5_title = "Provocarea 5: Serviciul cu cele mai multe erori"
const linux_s3_c5_description = "Din liniile ERROR din /var/log/app.log extrage numele serviciului (câmpul 4, fără paranteze drepte), numără erorile pe serviciu, sortează descrescător și salvează clasamentul cu tee în /tmp/top_errors.txt. Pe ecran afișează doar primul loc."
const linux_s3_c5_hint = "grep ERROR ... | awk '{print $4}' | tr -d '[]' | sort | uniq -c | sort -rn | tee /tmp/top_errors.txt | head -n 1"
const linux_s3_c5_initialCode = `# Pași: grep ERROR -> awk câmpul 4 -> tr -d '[]' -> sort -> uniq -c -> sort -rn -> tee /tmp/top_errors.txt -> head -n 1
grep ERROR /var/log/app.log
`
const linux_s3_c5_solution = `grep ERROR /var/log/app.log | awk '{print $4}' | tr -d '[]' | sort | uniq -c | sort -rn | tee /tmp/top_errors.txt | head -n 1
`
const linux_s3_c5_tests = [{"name": "Pe ecran: PaymentGateway cu 2 erori", "type": "stdout_regex", "expected": "^\\s*2 PaymentGateway$"}, {"name": "Clasamentul complet conține DatabasePool", "type": "file_regex", "expected": "1 DatabasePool", "expectedPath": "/tmp/top_errors.txt"}, {"name": "Fără paranteze drepte în clasament", "type": "file_regex", "expected": "^[^\\[\\]]+$", "expectedPath": "/tmp/top_errors.txt"}]

// linux-s3-c6
const linux_s3_c6_title = "Provocarea 6: Date de test CSV pentru testul de roluri"
const linux_s3_c6_description = "Generează /tmp/active_roles.csv cu antetul username,role urmat de perechile username,role ale utilizatorilor activi din /app/users.csv (fără antetul original). Afișează apoi fișierul."
const linux_s3_c6_hint = "awk -F, 'BEGIN {print \"username,role\"} NR>1 && $5 == \"active\" {print $2 \",\" $4}' /app/users.csv > /tmp/active_roles.csv"
const linux_s3_c6_initialCode = `# -F, = separator virgulă; NR>1 sare peste antet; $5 = status, $2 = username, $4 = role
# Scrie rezultatul în /tmp/active_roles.csv, apoi afișează-l cu cat
`
const linux_s3_c6_solution = `awk -F, 'BEGIN {print "username,role"} NR>1 && $5 == "active" {print $2 "," $4}' /app/users.csv > /tmp/active_roles.csv
cat /tmp/active_roles.csv
`
const linux_s3_c6_tests = [{"name": "Antetul nou e pe prima linie", "type": "file_regex", "expected": "^username,role\\n", "expectedPath": "/tmp/active_roles.csv"}, {"name": "elena_tester are rolul qa_engineer", "type": "file_contains", "expected": "elena_tester,qa_engineer", "expectedPath": "/tmp/active_roles.csv"}, {"name": "Contul dezactivat test_guest lipsește", "type": "file_regex", "expected": "^(?![\\s\\S]*test_guest)", "expectedPath": "/tmp/active_roles.csv"}, {"name": "Fișierul are 4 linii", "type": "file_regex", "expected": "^([^\\n]*\\n){4}$", "expectedPath": "/tmp/active_roles.csv"}]
</script>

# **Sesiunea 3: Pipeline-uri, Redirecționări & Filtrare Avansată**

<CourseProgress :total="6" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/linux-for-testing/session-3.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/linux-for-testing/session-3-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă scripturile sesiunii (ZIP)</a>
</div>


În Sesiunea 2 ai învățat să citești și să cauți: `cat`, `less`, `head`, `tail`, `grep`. Ai găsit rândul cu eroarea. În această sesiune mergi mai departe: **legi comenzile între ele** ca să transformi un log brut sau un CSV cu rezultate de test într-un **raport** pe care îl poți pune într-un tichet, într-un e-mail de sprint review sau într-un artefact de CI. Este momentul în care terminalul nu mai e doar o lupă, ci devine o mică fabrică de date.

**La finalul acestei sesiuni vei putea:**

- să explici filozofia Unix („programe mici care fac un singur lucru bine, legate prin text”) și de ce le este atât de utilă testerilor;
- să recunoști cele trei fluxuri standard ale oricărui proces: **stdin (0)**, **stdout (1)** și **stderr (2)**, și să citești codul de ieșire `$?`;
- să trimiți rezultatele unde ai nevoie cu `>`, `>>`, `<`, `2>`, `2>&1`, `&>` și `/dev/null`, și să salvezi și să vezi în același timp cu `tee`;
- să construiești pipeline-uri cu `grep`, `sort`, `uniq -c`, `wc -l`, `head` și `tail` care răspund la întrebări precise („care endpoint pică cel mai des?”);
- să extragi coloane cu `cut -d -f` și să faci calcule cu `awk` (`-F`, `$1`, `$NF`, `NR`, `END`, `printf`);
- să transformi text cu `sed` (înlocuire, extragere de rânduri, mascarea datelor personale) și să transformi liste în acțiuni cu `xargs`;
- să combini totul într-un **raport de testare** generat automat dintr-un log și dintr-un CSV cu rezultate;
- să verifici cu ochi critic un „one-liner” sugerat de un asistent AI înainte să-l rulezi pe un server.

> 💡 Știai că? Toate comenzile din această sesiune au fost **rulate pe bash real** (GNU Bash 5.2.21, GNU coreutils, GNU sed 4.9, mawk 1.3.4) într-un director-rădăcină de laborator care reproduce exact fișierele terminalului din LMS (`/var/log/app.log`, `/var/log/nginx_access.log`, `/app/users.csv`, `/app/config.json`) plus trei fișiere noi, mai bogate: `/var/log/api_access.log` (40 de cereri API), `/app/test_results.csv` (15 rezultate de test) și scriptul `/app/run_tests.sh`. Ieșirile pe care le vezi sunt cele reale. Toate fișierele se găsesc în arhiva de cod a sesiunii, în directorul `data/`.

## **Capitolul 1: Filozofia Unix: programe mici, legate prin text 🧩**

**🧠 Perspectivă**

În Python for Test Automation ai scris funcții mici, fiecare cu o singură responsabilitate, pe care apoi le-ai combinat. În Java vs. Kotlin ai văzut același principiu în stream-uri: `filter`, `map`, `sorted`, `count`, legate într-un lanț. Linia de comandă Unix a avut ideea aceasta cu 40 de ani înainte. Fiecare comandă face un singur lucru, iar **bara verticală `|`** este operatorul care le leagă. Odată ce înțelegi ideea, vei citi un pipeline Bash la fel de ușor ca un lanț de stream-uri.

### 1.1 Problema: un log de 40 de rânduri e ușor, unul de 40.000 nu

Să pornim de la o situație pe care o vei trăi des. Echipa de backend a publicat o versiune nouă pe staging. Testele automate de API au trecut „aproape” toate. Product Owner-ul întreabă: **„Câți utilizatori au fost afectați de erorile de server de azi-dimineață?”**

În Sesiunea 2 ai fi deschis log-ul cu `less` și ai fi căutat cu `/status=5`. Pentru 40 de rânduri merge. Dar log-ul unui serviciu real are zeci de mii de rânduri pe oră. Ai nevoie de un răspuns de un singur număr, obținut în câteva secunde, pe care să-l poți reproduce oricând. Iată cum arată răspunsul în terminal:

```console
qa@ubuntu:~$ wc -l /var/log/api_access.log
40 /var/log/api_access.log
qa@ubuntu:~$ grep -c 'status=5' /var/log/api_access.log
6
qa@ubuntu:~$ grep 'status=5' /var/log/api_access.log | grep -o 'user=[a-z_]*' | sort -u
user=admin_master
user=ana_qa
user=dan_dev
user=mihai_po
```

Trei comenzi și ai trei răspunsuri: log-ul are 40 de cereri, 6 dintre ele au primit un cod `5xx`, iar utilizatorii afectați sunt patru. Ultima comandă este un **pipeline**: `grep` alege rândurile cu erori, al doilea `grep -o` extrage doar bucata `user=...`, iar `sort -u` le sortează și păstrează fiecare nume o singură dată. Până la finalul sesiunii vei putea scrie singur asemenea pipeline-uri și vei înțelege fiecare caracter din ele.

### 1.2 Doug McIlroy și „furtunul de grădină”

Pe 11 octombrie 1964, **Doug McIlroy**, șeful departamentului de cercetare în informatică de la **Bell Labs**, a scris o notă internă care conținea o frază devenită celebră: programele ar trebui cuplate „ca un furtun de grădină”, la care înșurubezi încă un segment atunci când vrei să prelucrezi datele altfel. Pe atunci, nimeni nu știa cum să construiască așa ceva.

Ideea a așteptat aproape nouă ani. În 1973, McIlroy l-a convins pe **Ken Thompson** să adauge mecanismul în Unix. Thompson a implementat apelul de sistem `pipe()` și a modificat shell-ul, potrivit amintirilor lui McIlroy, într-o singură noapte. A doua zi dimineață, cercetătorii din laborator au început să combine programele existente în moduri la care autorii lor nu se gândiseră. Primele versiuni foloseau o altă sintaxă, dar foarte curând a fost adoptat simbolul pe care îl folosești și azi: bara verticală `|`.

![Foto 1 — Doug McIlroy, inventatorul pipe-urilor Unix](/images/sessions/linux-for-testing/photos/lx_s3_mcilroy.jpg)

*Foto 1 — Doug McIlroy, cel care a propus pipe-urile și le-a adus în Unix în 1973. Sursa: Denise Panyik-Dale, Wikimedia Commons, licență CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Douglas_McIlroy.jpeg).*

![Foto 2 — Un furtun de grădină: metafora lui McIlroy pentru programe cuplate](/images/sessions/linux-for-testing/photos/lx_s3_hose.jpg)

*Foto 2 — Un furtun de grădină: în nota lui McIlroy din 1964, programele trebuiau cuplate ca segmentele unui furtun. Sursa: Shixart1985, Wikimedia Commons, licență CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Garden_watering_hose_lying_on_grassy_lawn.jpg).*

> 💡 Știai că? Multe dintre comenzile pe care le folosești în această sesiune au fost scrise la Bell Labs în aceiași câțiva ani: `grep` (Ken Thompson, 1973), `sed` (Lee McMahon, 1973–1974), `sort` și `uniq` (în primele versiuni Unix), iar `awk` în 1977 (Alfred **A**ho, Peter **W**einberger și Brian **K**ernighan, de unde și numele). Au peste 45 de ani și rulează azi pe fiecare runner de CI.

### 1.3 Cele trei reguli

Peter H. Salus, istoric al sistemului Unix, a rezumat filozofia lui McIlroy în trei propoziții (în cartea *A Quarter Century of UNIX*, 1994):

1. **Scrie programe care fac un singur lucru și îl fac bine.**
2. **Scrie programe care să lucreze împreună.**
3. **Scrie programe care prelucrează fluxuri de text, pentru că textul este o interfață universală.**

![Fig. 1 — Filozofia Unix: unelte mici, legate prin fluxuri de text](/images/sessions/linux-for-testing/lx_s3/fig01_unix_philosophy.png)

*Fig. 1 — Filozofia Unix: unelte mici, legate prin fluxuri de text:*

- Fiecare unealtă primește text pe intrare și produce text pe ieșire. `grep` **filtrează** rânduri, `cut` și `awk` **extrag** coloane, `sort` **ordonează**, `uniq -c` **numără** repetițiile, `head` **limitează** rezultatul.
- Bara `|` leagă ieșirea unei unelte de intrarea următoarei. Nicio unealtă nu trebuie să știe cine e înainte sau după ea.
- Rezultatul final poate merge pe ecran, într-un fișier (`>`) sau în ambele (`tee`).
- **Concluzia:** nu cauți „comanda care face raportul”. Construiești raportul din piese mici pe care le cunoști deja.

### 1.4 De ce e atât de utilă filozofia aceasta pentru un tester

Aproape tot ce produce un sistem pe care îl testezi este **text organizat pe rânduri**:

| Sursa | Exemplu de rând | Ce întrebare îi pui |
|---|---|---|
| log de aplicație | `2026-10-31 10:04:22 ERROR [DatabasePool] Deadlock detected...` | câte erori, de ce tip, la ce oră? |
| log de acces (nginx, API) | `... user=ana_qa method=POST path=/api/v1/payments status=503 ms=3003` | ce endpoint pică, pe cine afectează, cât de lent e? |
| rezultate de test (CSV) | `T005,regression,checkout_card_declined,FAILED,2875,ana_qa` | câte au picat, ale cui sunt, care e cel mai lent? |
| ieșirea unui runner | `[RUN] T009 post_payment_500 ... FAILED` | ce teste au picat în ultima rulare? |
| configurare | `"debug": true,` | e activat ceva ce nu trebuie pe staging? |

Pentru toate acestea, aceleași 10–12 comenzi sunt suficiente. Nu ai nevoie de Excel, nu ai nevoie să scrii un script Python de fiecare dată și nu trebuie să descarci fișierele de pe server. Lucrezi direct acolo unde sunt datele.

#### 💡 Analogia QualiAdept: „Bucătăria unui restaurant”

Într-o bucătărie profesională nimeni nu gătește singur un fel de mâncare de la zero. Un bucătar curăță legumele, altul le taie, altul le călește, altul le pune în farfurie. Fiecare post face un singur lucru, foarte bine, și trimite rezultatul postului următor. Dacă vrei un fel nou, nu angajezi un bucătar nou, ci schimbi ordinea posturilor sau adaugi unul. Un pipeline Bash e aceeași bucătărie: `grep` curăță (păstrează doar ce trebuie), `cut` taie, `sort` așază, `uniq -c` numără porțiile, `head` pune pe farfurie doar primele trei.

---

#### 🕵️ Ochiul de Tester: un pipeline este o ipoteză, nu un adevăr

Un pipeline de cinci comenzi care afișează „4” arată foarte convingător. Dar poate fi greșit din motive banale: `grep 'status=5'` ar prinde și un `status=5` dintr-un câmp de alt tip, `sort` lipsă înainte de `uniq` ar număra greșit, un antet CSV ar fi socotit drept rând de date. Tratează orice pipeline ca pe un test nou: **rulează-l pas cu pas**, uită-te la rezultatul intermediar după fiecare `|` și verifică măcar un caz de mână. Așa construim toate exemplele din această sesiune.

---

#### ⌨️ Terminal QualiAdept: prima privire asupra datelor

Deschide terminalul din LMS (sau orice terminal Linux în care ai copiat fișierele din `data/`) și rulează:

1. `wc -l /var/log/app.log /var/log/nginx_access.log` — câte rânduri are fiecare log?
2. `grep -c ERROR /var/log/app.log` — câte erori are log-ul aplicației?
3. `grep ERROR /var/log/app.log | grep -c PaymentGateway` — câte dintre ele vin de la `PaymentGateway`?

Rezultatele corecte sunt în Anexă (Exercițiul 3.1).

#### 🧪 Exercițiu de reflexie

Gândește-te la ultimul raport pe care l-ai făcut de mână: un sumar de execuție a testelor, o listă de bug-uri pe module, un număr de erori dintr-un log. Ce pași ai făcut (filtrare, numărare, sortare, copiere în alt document)? Scrie-i ca pe o listă de „posturi de bucătărie”. La finalul sesiunii vei putea transforma lista aceasta într-un singur pipeline.

## **Capitolul 2: Cele trei fluxuri standard: stdin, stdout, stderr 🚰**

**🧠 Perspectivă**

În IT Masterclass (Sesiunea 4) ai aflat că un program aflat în execuție este un **proces**, pe care sistemul de operare îl pornește și îl supraveghează. În acest capitol aflăm ce primește orice proces încă de la naștere: trei „țevi” de comunicare deja conectate. Toate redirecționările și toate pipe-urile din restul sesiunii nu sunt altceva decât moduri de a muta capetele acestor trei țevi.

### 2.1 Fiecare proces se naște cu trei țevi

Când pornești o comandă în terminal, shell-ul îi pregătește trei canale de text, numite **fluxuri standard**. Fiecare are un nume și un număr:

![Fig. 2 — Cele trei fluxuri standard ale unui proces: 0, 1 și 2](/images/sessions/linux-for-testing/lx_s3/fig02_three_streams.png)

*Fig. 2 — Cele trei fluxuri standard ale unui proces: 0, 1 și 2:*

- **stdin** (*standard input*, numărul **0**) este intrarea. Implicit vine de la tastatură. Comenzi precum `sort`, `wc` sau `grep`, când nu primesc un nume de fișier, citesc de aici.
- **stdout** (*standard output*, numărul **1**) este ieșirea normală, adică **rezultatul**. Implicit merge pe ecran.
- **stderr** (*standard error*, numărul **2**) este ieșirea pentru **erori, avertismente și mesaje de diagnosticare**. Implicit merge tot pe ecran, motiv pentru care la început nu vezi diferența.
- **Concluzia:** pe ecran cele două ieșiri arată la fel, dar sunt două țevi separate. Le poți trimite în locuri diferite, și asta e baza unui raport curat.

Numele vin din anii '60–'70, când „tastatura” și „ecranul” unui calculator Unix erau un singur aparat: un **teleimprimator** (teletype), care citea tastele apăsate și tipărea pe hârtie răspunsul calculatorului. De aici vine și prescurtarea `tty` pe care o vei mai întâlni în Linux (de exemplu `/dev/tty`).

![Foto 3 — Un teleimprimator Teletype Model 33 ASR, „terminalul” primelor sisteme Unix](/images/sessions/linux-for-testing/photos/lx_s3_teletype.jpg)

*Foto 3 — Un teleimprimator Teletype Model 33 ASR, expus la Computer History Museum: stdin era tastatura lui, stdout hârtia. Sursa: ArnoldReinhold, Wikimedia Commons, licență CC BY-SA 3.0 (https://commons.wikimedia.org/wiki/File:ASR-33_at_CHM.agr.jpg).*

Numerele 0, 1 și 2 se numesc **descriptori de fișier** (*file descriptors*). Pentru nucleul Linux, fiecare dintre ele este un „fișier deschis” al procesului. Poți chiar să-i vezi. Directorul virtual `/proc/self/fd` arată descriptorii procesului care îl citește:

```console
qa@ubuntu:~$ ls -l /proc/self/fd | tail -n +2 | cut -c40-
12:40 0 -> pipe:[1585858527]
12:40 1 -> pipe:[1585859293]
12:40 2 -> pipe:[1585858528]
12:40 3 -> /proc/41/fd
```

Aici, în laborator, cele trei fluxuri sunt legate la **pipe-uri** (`pipe:[...]`), pentru că laboratorul rulează comenzile fără un terminal real. Pe laptopul tău, aceeași comandă ar arăta `0 -> /dev/pts/0` pentru toți trei: tastatura și ecranul terminalului. Descriptorul 3 este directorul pe care `ls` tocmai îl citea.

> 💡 Știai că? Separarea dintre stdout și stderr nu a existat din prima zi în Unix. Veteranii de la Bell Labs povestesc că a apărut după ce mesajele de eroare ale unor comenzi au ajuns, împreună cu rezultatul, direct în documentele trimise la mașina de culegere tipografică. Erorile trebuiau să ajungă la om, nu în document. De aici regula care e valabilă și azi: **datele pe stdout, mesajele pentru om pe stderr**.

### 2.2 Exemplu: un runner de teste care vorbește pe două canale

În laborator există scriptul `/app/run_tests.sh`. El imită un runner de teste real (pytest, Maven, un script de CI): scrie rezultatele testelor pe **stdout** și problemele (erori, avertismente) pe **stderr**. Rulează-l:

```console
qa@ubuntu:~$ /app/run_tests.sh
[RUN] T001 login_valid_user ... PASSED
[RUN] T003 cart_add_product ... FAILED
ERROR: T003 expected 'Coș (1)' but found 'Coș (0)'
[RUN] T007 get_products_200 ... PASSED
WARNING: T011 skipped - feature flag profile_v2 disabled
[RUN] T009 post_payment_500 ... FAILED
ERROR: T009 POST /api/v1/payments returned 500 (expected 201)
SUMMARY: 2 passed, 2 failed, 1 skipped
qa@ubuntu:~$ echo $?
1
```

Pe ecran, cele opt rânduri apar amestecate, în ordinea în care au fost scrise. Nimic nu-ți arată că rândurile `ERROR:` și `WARNING:` au ieșit pe altă țeavă. Vei vedea diferența imediat ce începi să redirecționezi (Capitolul 3).

Ultima comandă, `echo $?`, afișează **codul de ieșire** (*exit status*) al comenzii anterioare. Variabila specială `$?` se schimbă după fiecare comandă, așa că trebuie citită imediat.

### 2.3 Codul de ieșire: verdictul pe care îl citește CI-ul

Orice proces, când se termină, întoarce un număr între 0 și 255. Convenția e simplă și strictă:

| Cod | Semnificație | Unde îl întâlnești |
|---|---|---|
| **0** | succes | comanda a reușit, testele au trecut |
| **1** | eroare generală | un test a picat, `grep` nu a găsit nimic |
| **2** | utilizare greșită / eroare gravă | `grep` pe un fișier care nu există, opțiune invalidă |
| **126** | fișierul există, dar nu poate fi executat | lipsește permisiunea `x` (Sesiunea 4) |
| **127** | comanda nu a fost găsită | greșeală de tipar, program neinstalat |
| **130** | oprită cu Ctrl+C | 128 + semnalul 2 (SIGINT, Sesiunea 5) |

![Fig. 3 — Codul de ieșire: cum decide un runner de CI dacă un pas a trecut](/images/sessions/linux-for-testing/lx_s3/fig03_exit_codes.png)

*Fig. 3 — Codul de ieșire: cum decide un runner de CI dacă un pas a trecut:*

- Runner-ul (GitHub Actions, GitLab CI, Jenkins) pornește comanda pasului și așteaptă să se termine.
- Nu citește textul afișat. Se uită **doar la codul de ieșire**.
- `0` înseamnă pas verde, orice altceva înseamnă pas roșu, iar job-ul se oprește (dacă nu ai cerut altfel).
- **Concluzia:** un script de test care afișează „FAILED”, dar se termină cu `exit 0`, va lăsa pipeline-ul verde. E unul dintre cele mai periculoase bug-uri de infrastructură de test.

#### 💡 Analogia QualiAdept: „Pass-ul din bucătărie și caietul de reclamații”

În restaurantul nostru, farfuriile gata ies pe **pass**, ghișeul dintre bucătărie și sală: acesta e stdout. Dacă ceva nu merge (s-a terminat somonul, cuptorul nu încălzește), bucătarul nu pune un bilet pe farfurie. Îl duce direct șefului de sală: acesta e stderr. Iar la final, șeful bucătăriei spune un singur cuvânt, „gata” sau „probleme”: acesta e codul de ieșire. Ospătarul care duce farfuriile la masă nu trebuie să citească reclamațiile, iar șeful de sală nu trebuie să caute biletul printre farfurii.

---

#### 🕵️ Ochiul de Tester: verifică întotdeauna codul de ieșire al scripturilor de test

Când primești sau scrii un script care rulează teste, rulează-l o dată intenționat cu un test picat și verifică `echo $?`. Dacă vezi `0`, ai găsit un bug: pipeline-ul va raporta verde indiferent ce se întâmplă. Cauzele frecvente sunt un `| tee raport.txt` la final (codul pipeline-ului devine cel al lui `tee`, vezi Capitolul 4) sau un `echo "Gata"` pus după comanda de test.

---

#### ⌨️ Terminal QualiAdept: coduri de ieșire

Rulează, pe rând, și citește `$?` după fiecare:

1. `grep ERROR /var/log/app.log` apoi `echo $?`
2. `grep FATAL /var/log/app.log` apoi `echo $?`
3. `grep ERROR /var/log/nu_exista.log` apoi `echo $?`

Notează cele trei coduri și explică de ce sunt diferite. Răspunsul este în Anexă (Exercițiul 3.2).

## **Capitolul 3: Redirecționări: unde trimiți rezultatele 💾**

**🧠 Perspectivă**

Până acum, tot ce rulai apărea pe ecran și dispărea la următorul `clear`. Un tester însă are nevoie de **dovezi**: fișierul cu rezultatele rulării de azi, log-ul de erori atașat la bug, ieșirea comenzii salvată ca artefact de CI. Redirecționările sunt modul prin care îi spui shell-ului „nu trimite rezultatul pe ecran, ci aici”. Sunt doar câteva simboluri, dar fiecare are o capcană pe care merită s-o cunoști înainte să piardă cineva un raport.

### 3.1 `>` și `2>`: despărțirea rezultatelor de erori

Operatorul `>` mută **stdout** într-un fișier. Operatorul `2>` mută **stderr** (descriptorul 2) într-un fișier. Uite ce se întâmplă cu runner-ul nostru:

```console
qa@ubuntu:~$ /app/run_tests.sh > /tmp/results.txt
ERROR: T003 expected 'Coș (1)' but found 'Coș (0)'
WARNING: T011 skipped - feature flag profile_v2 disabled
ERROR: T009 POST /api/v1/payments returned 500 (expected 201)
qa@ubuntu:~$ cat /tmp/results.txt
[RUN] T001 login_valid_user ... PASSED
[RUN] T003 cart_add_product ... FAILED
[RUN] T007 get_products_200 ... PASSED
[RUN] T009 post_payment_500 ... FAILED
SUMMARY: 2 passed, 2 failed, 1 skipped
qa@ubuntu:~$ /app/run_tests.sh 2> /tmp/errors.txt
[RUN] T001 login_valid_user ... PASSED
[RUN] T003 cart_add_product ... FAILED
[RUN] T007 get_products_200 ... PASSED
[RUN] T009 post_payment_500 ... FAILED
SUMMARY: 2 passed, 2 failed, 1 skipped
qa@ubuntu:~$ cat /tmp/errors.txt
ERROR: T003 expected 'Coș (1)' but found 'Coș (0)'
WARNING: T011 skipped - feature flag profile_v2 disabled
ERROR: T009 POST /api/v1/payments returned 500 (expected 201)
```

Acum vezi clar cele două țevi:

- La `> /tmp/results.txt`, rezultatele au plecat în fișier, iar pe ecran au rămas **doar** erorile și avertismentele. Ele au ieșit pe stderr, pe care nu l-ai redirecționat.
- La `2> /tmp/errors.txt` s-a întâmplat invers: pe ecran au rămas rezultatele, iar mesajele de eroare au ajuns în fișier.

Pentru un tester, asta înseamnă două fișiere curate: unul cu rezultate, pe care îl poți prelucra mai departe, și unul cu probleme, pe care îl atașezi la bug.

![Fig. 4 — Harta redirecționărilor: unde ajung stdout și stderr](/images/sessions/linux-for-testing/lx_s3/fig04_redirection_map.png)

*Fig. 4 — Harta redirecționărilor: unde ajung stdout și stderr:*

- `>` (identic cu `1>`) trimite **stdout** într-un fișier și îl **suprascrie**.
- `>>` trimite **stdout** la **finalul** fișierului, fără să șteargă ce era.
- `2>` și `2>>` fac același lucru pentru **stderr**.
- `> fișier 2>&1` și `&> fișier` trimit **ambele** fluxuri în același fișier.
- `< fișier` face invers: conectează un fișier la **stdin**.
- **Concluzia:** cifra din fața semnului `>` spune ce țeavă muți. Dacă lipsește, e vorba de 1 (stdout).

### 3.2 `>>`: adaugă, nu suprascrie

Diferența dintre `>` și `>>` este un singur caracter, dar costul unei greșeli poate fi istoricul complet al rulărilor:

```console
qa@ubuntu:~$ echo "Rularea 1: 2 picate" > /tmp/history.log
qa@ubuntu:~$ echo "Rularea 2: 0 picate" >> /tmp/history.log
qa@ubuntu:~$ cat /tmp/history.log
Rularea 1: 2 picate
Rularea 2: 0 picate
qa@ubuntu:~$ echo "Rularea 3: 1 picat" > /tmp/history.log
qa@ubuntu:~$ cat /tmp/history.log
Rularea 3: 1 picat
```

Primele două rulări s-au adunat frumos în `history.log`. A treia, cu un singur `>`, a șters tot și a lăsat doar ultimul rând. Shell-ul **golește fișierul înainte să pornească comanda**, deci conținutul vechi dispare chiar dacă comanda eșuează sau nu scrie nimic.

### 3.3 `2>&1` și `&>`: tot jurnalul într-un singur fișier

Când atașezi un log la un bug, vrei de obicei **totul**, în ordinea în care s-a întâmplat. Pentru asta, trimiți și stderr acolo unde merge stdout:

```console
qa@ubuntu:~$ /app/run_tests.sh > /tmp/all.txt 2>&1
qa@ubuntu:~$ wc -l /tmp/all.txt
8 /tmp/all.txt
qa@ubuntu:~$ /app/run_tests.sh &> /tmp/both.txt
qa@ubuntu:~$ wc -l < /tmp/both.txt
8
```

Ambele forme au pus toate cele 8 rânduri în fișier și nimic pe ecran. Citește `2>&1` astfel: „**trimite descriptorul 2 acolo unde arată acum descriptorul 1**”. Semnul `&` îi spune shell-ului că `1` este un descriptor, nu un fișier numit „1”. Forma `&> fișier` este o scurtătură din Bash pentru `> fișier 2>&1`. E comodă în terminal, dar în scripturile care trebuie să ruleze și cu `sh` (de exemplu în imagini Alpine) folosește forma lungă, care funcționează peste tot.

Ultima comandă arată și operatorul `<`: `wc -l < fișier` primește conținutul pe stdin, deci afișează doar numărul, fără numele fișierului. E foarte util când vrei un număr „curat” într-un raport.

### 3.4 Ordinea contează: `2>&1 > fișier` nu face ce crezi

Aceasta este cea mai frecventă greșeală cu redirecționările, chiar și la programatori cu experiență:

```console
qa@ubuntu:~$ /app/run_tests.sh 2>&1 > /tmp/a.txt
ERROR: T003 expected 'Coș (1)' but found 'Coș (0)'
WARNING: T011 skipped - feature flag profile_v2 disabled
ERROR: T009 POST /api/v1/payments returned 500 (expected 201)
qa@ubuntu:~$ wc -l /tmp/a.txt
5 /tmp/a.txt
```

Erorile au apărut pe ecran, iar fișierul are doar 5 rânduri (rezultatele). De ce? Shell-ul procesează redirecționările **de la stânga la dreapta**, ca pe niște instrucțiuni:

![Fig. 5 — De ce contează ordinea: 2>&1 > fișier față de > fișier 2>&1](/images/sessions/linux-for-testing/lx_s3/fig05_redirect_order.png)

*Fig. 5 — De ce contează ordinea: `2>&1 > fișier` față de `> fișier 2>&1`:*

- În varianta greșită, `2>&1` vine primul: stderr este legat **acolo unde e stdout în acel moment**, adică la ecran. Abia apoi `> fișier` mută stdout în fișier. Stderr a rămas la ecran.
- În varianta corectă, `> fișier` vine primul și mută stdout în fișier. Apoi `2>&1` leagă stderr de **noua** destinație a lui stdout, adică tot fișierul.
- `2>&1` nu înseamnă „unește pentru totdeauna cele două fluxuri”, ci „copiază destinația **actuală** a lui 1”.
- **Concluzia:** scrie întotdeauna mai întâi unde merge stdout, apoi `2>&1`: `comandă > fișier 2>&1`.

### 3.5 `/dev/null`: coșul de gunoi fără fund

`/dev/null` este un fișier special: tot ce scrii în el dispare, iar dacă citești din el primești imediat „sfârșit de fișier”. Îl folosești când vrei să **ignori** o parte din ieșire:

```console
qa@ubuntu:~$ /app/run_tests.sh > /dev/null
ERROR: T003 expected 'Coș (1)' but found 'Coș (0)'
WARNING: T011 skipped - feature flag profile_v2 disabled
ERROR: T009 POST /api/v1/payments returned 500 (expected 201)
qa@ubuntu:~$ /app/run_tests.sh > /dev/null 2>&1
qa@ubuntu:~$ echo "cod de ieșire: $?"
cod de ieșire: 1
```

Prima comandă a aruncat rezultatele și a lăsat pe ecran doar problemele, un mod rapid de a vedea „doar ce nu merge”. A doua a aruncat tot. Observă însă că **codul de ieșire a rămas 1**: chiar dacă nu vezi nimic, verdictul runner-ului e păstrat. Așa scrii verificări silențioase în scripturi: `grep -q` sau `comandă > /dev/null 2>&1`, urmate de un test pe `$?`.

> 💡 Știai că? Programatorii îi spun lui `/dev/null` „bit bucket”, găleata de biți. Expresia „trimite-l la /dev/null” a ajuns glumă de birou pentru „ignoră complet”. Atenție însă: o comandă cu `2>/dev/null` la final poate ascunde exact eroarea care explică de ce testul a picat. Folosește-o doar când știi ce arunci.

### 3.6 `<`: un fișier pe post de tastatură

Operatorul `<` conectează un fișier la stdin-ul comenzii. Multe comenzi acceptă oricum numele fișierului ca argument, dar unele (de exemplu `tr`, care înlocuiește caractere) citesc **numai** de pe stdin:

```console
qa@ubuntu:~$ wc -l < /app/users.csv
5
qa@ubuntu:~$ tr 'a-z' 'A-Z' < /etc/hosts
127.0.0.1 LOCALHOST
127.0.1.1 QA-RUNNER
10.0.0.15 API.INTERNAL.LOCAL
```

`wc -l < /app/users.csv` dă doar numărul `5` (antetul plus patru utilizatori), fără nume de fișier. `tr 'a-z' 'A-Z'` transformă literele mici în majuscule. Nu știe să deschidă fișiere, așa că îi dăm conținutul prin `<`.

### 3.7 `noclobber`: plasa de siguranță pentru `>`

Dacă știi că tu (sau un coleg grăbit) poți șterge din greșeală un raport cu `>`, Bash are o opțiune de protecție:

```console
qa@ubuntu:~$ set -o noclobber
qa@ubuntu:~$ echo "raport nou" > /tmp/raport.txt
bash: /tmp/raport.txt: cannot overwrite existing file
qa@ubuntu:~$ echo "raport nou" >| /tmp/raport.txt
qa@ubuntu:~$ cat /tmp/raport.txt
raport nou
qa@ubuntu:~$ set +o noclobber
```

Cu `set -o noclobber`, Bash refuză să suprascrie un fișier existent cu `>`. Dacă chiar vrei să suprascrii, folosești explicit `>|`. `>>` continuă să funcționeze normal. Opțiunea e utilă în sesiunile lungi de investigație pe un server de test, unde fișierele de dovezi contează.

### 3.8 `tee`: vezi și salvează în același timp

Uneori vrei ambele lucruri: să urmărești rezultatul pe ecran (sau să-l dai mai departe în pipeline) **și** să-l păstrezi într-un fișier. Comanda `tee` își ia numele de la **fitingul în formă de T** din instalații: apa intră printr-un capăt și iese prin două.

![Foto 4 — Un fiting în formă de T pentru țevi, de la care își ia numele comanda tee](/images/sessions/linux-for-testing/photos/lx_s3_tee.jpg)

*Foto 4 — Un fiting în formă de T pentru țevi de gaz: un flux intră, două ies. De la el își ia numele comanda `tee`. Sursa: Ghasemimoshref, Wikimedia Commons, licență CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Gas_pipe_tee.jpg).*

![Fig. 6 — tee: fitingul în T care trimite același flux în două direcții](/images/sessions/linux-for-testing/lx_s3/fig06_tee.png)

*Fig. 6 — `tee`: fitingul în T care trimite același flux în două direcții:*

- `tee fișier` citește stdin și scrie **același** text și în fișier, și pe stdout.
- Pe stdout poate urma o altă comandă din pipeline (aici `grep FAILED`), care vede tot textul.
- `tee -a fișier` adaugă la final, ca `>>`, în loc să suprascrie.
- **Concluzia:** cu `tee` păstrezi dovada completă și, în același timp, filtrezi ce te interesează pe ecran.

```console
qa@ubuntu:~$ /app/run_tests.sh 2>&1 | tee /tmp/run.log | grep FAILED
[RUN] T003 cart_add_product ... FAILED
[RUN] T009 post_payment_500 ... FAILED
qa@ubuntu:~$ wc -l /tmp/run.log
8 /tmp/run.log
qa@ubuntu:~$ echo "--- rerun ---" | tee -a /tmp/run.log
--- rerun ---
qa@ubuntu:~$ tail -2 /tmp/run.log
SUMMARY: 2 passed, 2 failed, 1 skipped
--- rerun ---
```

În primul pipeline am trimis ambele fluxuri prin `2>&1` în `tee`, care a salvat toate cele 8 rânduri în `/tmp/run.log`, iar `grep` ne-a arătat pe ecran doar testele picate. Apoi am adăugat la final, cu `tee -a`, un separator. Acesta este exact modelul folosit în pipeline-urile de CI: **log-ul complet merge ca artefact, iar consola arată doar sumarul.**

| Operator | Ce face | Exemplu tipic în QA |
|---|---|---|
| `>` | stdout în fișier, suprascrie | `./run_tests.sh > results.txt` |
| `>>` | stdout la final de fișier | `echo "Rularea 5: OK" >> history.log` |
| `2>` | stderr în fișier | `./run_tests.sh 2> errors.txt` |
| `> f 2>&1` | ambele în același fișier | `./run_tests.sh > full.log 2>&1` |
| `&>` | scurtătură Bash pentru cel de mai sus | `./run_tests.sh &> full.log` |
| `< f` | fișierul devine stdin | `wc -l < users.csv` |
| `> /dev/null` | aruncă stdout | `curl -s url > /dev/null` |
| `2> /dev/null` | aruncă stderr (cu grijă!) | `ls /opt/app 2> /dev/null` |
| `>\|` | suprascrie chiar și cu noclobber | `echo nou >\| raport.txt` |
| `tee f` / `tee -a f` | ecran + fișier | `./run_tests.sh 2>&1 \| tee run.log` |

#### 💡 Analogia QualiAdept: „Macazul de cale ferată”

Gândește-te la ieșirile unei comenzi ca la două trenuri care pleacă din aceeași gară: trenul rezultatelor (stdout) și trenul problemelor (stderr). Implicit, amândouă merg la peronul „ecran”. Redirecționările sunt **macazurile**: `>` deviază trenul rezultatelor spre depoul „fișier”, `2>` deviază trenul problemelor, iar `2>&1` pune trenul problemelor pe aceeași linie cu cel al rezultatelor. Iar ordinea în care schimbi macazurile contează: dacă legi linia 2 de linia 1 înainte să devii linia 1, trenul problemelor ajunge tot la peronul vechi.

---

#### 🕵️ Ochiul de Tester: `>` în CI poate șterge dovada exact când ai nevoie de ea

Un job de CI cu doi pași, `./run_api_tests.sh > report.txt` și apoi `./run_ui_tests.sh > report.txt`, lasă în artefact doar raportul testelor UI. Raportul API a fost suprascris fără niciun avertisment. Când revizuiești un pipeline, caută fiecare `>` care scrie într-un fișier folosit și de alți pași și întreabă-te dacă n-ar trebui să fie `>>` sau un fișier separat. Iar când vezi `2>/dev/null`, întreabă ce eroare ar putea ascunde.

---

> 💡 Știai că? Terminalul din LMS este un **simulator** scris în JavaScript, nu un bash complet. Versiunea actuală procesează redirecționările ca bash-ul real: `>`, `>>`, `2>`, `2>&1`, `&>` și `/dev/null`, de la stânga la dreapta (deci și capcana `2>&1 > fișier` se comportă ca în secțiunea 3.4), iar `tee` și `tee -a` funcționează în pipeline. Este însă tot un simulator: pentru detalii fine (`noclobber`, `&>>`, directorul `/proc`) și pentru orice rezultat pe care îl pui într-un raport, referința rămâne un **bash real** (WSL, o mașină virtuală Ubuntu, un container Docker sau un runner de CI), pe care rulezi scripturile din arhiva sesiunii.

#### ⌨️ Terminal QualiAdept: jurnalul rulărilor

Construiește, numai cu `>` și `>>`, fișierul `/tmp/jurnal.txt` care să conțină exact trei rânduri: `Rularea 1: PASSED`, `Rularea 2: FAILED`, `Rularea 3: PASSED`. Apoi afișează-l și numără rândurile cu `wc -l`. Ce comandă ai folosi ca să adaugi o a patra rulare fără să pierzi nimic? Soluția este în Anexă (Exercițiul 3.3).

#### 🧪 Exercițiu de reflexie

Ce ar trebui să conțină un artefact de CI ca să poți investiga un test picat fără să-l rulezi din nou? Gândește-te la stdout, stderr, codul de ieșire, ora rulării și versiunea aplicației. Care dintre ele se pierd dacă pasul de CI arată așa: `./run_tests.sh 2>/dev/null | grep FAILED > failed.txt`?

## **Capitolul 4: Pipe-uri: linia de asamblare a datelor 🔗**

**🧠 Perspectivă**

Redirecționarea trimite ieșirea unei comenzi într-un **fișier**. Pipe-ul trimite ieșirea unei comenzi direct în **intrarea altei comenzi**, fără niciun fișier intermediar. Este diferența dintre a printa un raport și a-l da colegului să-l completeze, față de a i-l trimite pe bandă, rând cu rând, cât încă îl scrii. În acest capitol înveți cele cinci comenzi care apar în aproape orice pipeline de analiză: `sort`, `uniq`, `wc`, `head` și `tail`, alături de `grep`, pe care îl știi deja.

### 4.1 Cum funcționează `|` sub capotă

Când scrii `A | B`, shell-ul pornește **ambele** procese în același timp și le leagă printr-un mic buffer în memorie, gestionat de nucleu:

![Fig. 7 — Anatomia unui pipe: stdout-ul lui A devine stdin-ul lui B](/images/sessions/linux-for-testing/lx_s3/fig07_pipe_anatomy.png)

*Fig. 7 — Anatomia unui pipe: stdout-ul lui A devine stdin-ul lui B:*

- Shell-ul creează un **pipe**: un buffer în nucleu, de 64 KiB implicit pe Linux.
- Capătul de scriere devine **stdout-ul lui A**, iar capătul de citire devine **stdin-ul lui B**.
- **Stderr nu trece prin pipe.** Erorile lui A ajung în continuare pe ecran, dacă nu le muți cu `2>&1`.
- Cele două procese rulează **în paralel**. Când buffer-ul e plin, A așteaptă. Când e gol, B așteaptă. Așa poți prelucra fișiere de gigabytes fără să le încarci în memorie.
- **Concluzia:** un pipeline nu e o succesiune de pași „gata, următorul”. E o bandă rulantă pe care datele curg continuu.

> 💡 Știai că? Pentru că procesele din pipeline rulează în paralel, `head -3` la finalul unui pipeline poate opri un `grep` care citește un fișier uriaș: după ce `head` primește trei rânduri și se închide, următoarea scriere a lui `grep` în pipe primește semnalul `SIGPIPE`, iar `grep` se oprește singur. Așa explici de ce `grep ... | head` pe un log de 5 GB răspunde instantaneu.

### 4.2 Primul pipeline și „cat-ul inutil”

Cel mai simplu pipeline e cel pe care îl scriu toți începătorii:

```console
qa@ubuntu:~$ cat /var/log/api_access.log | wc -l
40
qa@ubuntu:~$ wc -l < /var/log/api_access.log
40
qa@ubuntu:~$ grep -c 'method=POST' /var/log/api_access.log
24
```

`cat fișier | wc -l` funcționează, dar pornește un proces în plus doar ca să citească fișierul. `wc -l < fișier` face același lucru direct. Comunitatea Unix are chiar un nume glumeț pentru obiceiul acesta: **„Useless Use of Cat”**. Pe un log mic nu contează. Pe un pipeline care rulează de 10.000 de ori într-un script de CI, contează puțin. Cel mai important e să știi că majoritatea comenzilor primesc fișierul direct ca argument: `grep -c 'method=POST' fișier` numără direct, fără `cat` și fără `wc`.

> 💡 Știai că? Diferența dintre `wc -l fișier` și `wc -l < fișier` contează în teste automate: prima formă afișează `5 /tmp/report.txt`, a doua doar `5`. O verificare de tip „ieșirea este exact 5” (cum sunt unele teste din LMS) trece numai cu a doua formă sau cu `cat fișier | wc -l`.

### 4.3 `sort` și `uniq`: de ce trebuie sortat înainte de numărat

Să aflăm câți utilizatori distincți apar în log-ul API. Prima încercare a multor începători este `uniq`, care „elimină duplicatele”. Iată ce se întâmplă:

```console
qa@ubuntu:~$ grep -o 'user=[a-z_]*' /var/log/api_access.log | head -8
user=ana_qa
user=test_guest
user=test_guest
user=dan_dev
user=elena_tester
user=admin_master
user=ana_qa
user=admin_master
qa@ubuntu:~$ grep -o 'user=[a-z_]*' /var/log/api_access.log | uniq | wc -l
33
qa@ubuntu:~$ grep -o 'user=[a-z_]*' /var/log/api_access.log | sort | uniq | wc -l
6
qa@ubuntu:~$ grep -o 'user=[a-z_]*' /var/log/api_access.log | sort | uniq -c | sort -rn
      8 user=mihai_po
      8 user=admin_master
      7 user=test_guest
      6 user=dan_dev
      6 user=ana_qa
      5 user=elena_tester
```

`uniq` singur a dat **33** de utilizatori, deși avem doar șase. Motivul: `uniq` compară fiecare rând **numai cu rândul de dinainte**. Elimină doar duplicatele **alăturate**. În primele opt rânduri, `test_guest` apare de două ori consecutiv (rândurile 2 și 3), iar acolo `uniq` a lucrat. Dar `ana_qa` apare pe rândurile 1 și 7, cu alți utilizatori între ele, și a fost păstrat de două ori.

![Fig. 8 — De ce sort înainte de uniq: uniq vede doar vecinii](/images/sessions/linux-for-testing/lx_s3/fig08_sort_uniq.png)

*Fig. 8 — De ce `sort` înainte de `uniq`: `uniq` vede doar vecinii:*

- Fără `sort`, aceleași nume apar împrăștiate prin fișier, iar `uniq` le numără de mai multe ori.
- `sort` aduce toate aparițiile aceluiași nume **una lângă alta**.
- Abia apoi `uniq` le poate restrânge la un singur rând, iar `uniq -c` poate număra câte au fost.
- `sort -u` face sortarea și eliminarea duplicatelor într-un singur pas.
- **Concluzia:** rețeta `sort | uniq -c | sort -rn` este „tabelul de frecvențe” al linii de comandă. O vei folosi zilnic.

Ultima comandă este acea rețetă completă: `sort` grupează, `uniq -c` numără fiecare grup (pune numărul în fața rândului), iar al doilea `sort -rn` ordonează **numeric** (`-n`) și **descrescător** (`-r`), ca primul rând să fie cel mai frecvent. `mihai_po` și `admin_master` au câte 8 cereri, cei mai activi.

| Opțiune `sort` | Ce face | Exemplu |
|---|---|---|
| `-n` | sortare numerică (10 după 9, nu după 1) | `sort -n durate.txt` |
| `-r` | ordine inversă | `sort -rn` = cel mai mare primul |
| `-u` | elimină duplicatele după sortare | `sort -u useri.txt` |
| `-t SEP` | separatorul de câmpuri | `sort -t, -k5 rezultate.csv` |
| `-k N,N` | sortează după câmpul N | `sort -t= -k6,6nr api.log` |

### 4.4 Tabelul de frecvențe al statusurilor HTTP

Aceeași rețetă răspunde la întrebarea pe care o pune orice tester după o rulare de teste API: **„ce coduri de răspuns am primit și de câte ori?”**

```console
qa@ubuntu:~$ grep -o 'status=[0-9]*' /var/log/api_access.log | sort | uniq -c | sort -rn
     19 status=200
      5 status=201
      4 status=500
      4 status=401
      4 status=400
      2 status=503
      2 status=404
```

`grep -o` (*only matching*) afișează nu rândul întreg, ci doar bucata care se potrivește cu modelul, aici `status=` urmat de cifre. Din cele 40 de cereri, 24 au reușit (`200` și `201`), 10 au fost erori ale clientului (`4xx`) și **6 au fost erori de server** (`500` și `503`). Erorile `5xx` sunt cele care trebuie raportate imediat: un `4xx` poate fi un test negativ intenționat, un `5xx` aproape niciodată.

Aceeași idee, aplicată pe endpoint-uri, arată unde se concentrează traficul:

```console
qa@ubuntu:~$ grep -o 'path=[^ ]*' /var/log/api_access.log | sort | uniq -c | sort -rn | head -3
     11 path=/api/v1/payments
      9 path=/api/v1/login
      7 path=/api/v1/products
```

`grep -o 'path=[^ ]*'` extrage calea până la primul spațiu. `[^ ]*` înseamnă „oricâte caractere care **nu** sunt spațiu”. `head -3` păstrează doar podiumul: endpoint-ul de plăți a primit cele mai multe cereri. E primul candidat pentru teste de performanță și primul loc în care cauți când apar reclamații.

### 4.5 `head`, `tail` și `wc`: limitează și numără

Ai folosit deja `head` și `tail` în Sesiunea 2 pentru a citi începutul sau finalul unui fișier. În pipeline-uri, ele devin **limitatoare**:

```console
qa@ubuntu:~$ sort -t= -k6,6nr /var/log/api_access.log | head -3
2026-11-30T09:03:04Z user=ana_qa method=POST path=/api/v1/payments status=503 ms=3003
2026-11-30T09:13:13Z user=mihai_po method=GET path=/api/v1/cart status=503 ms=2862
2026-11-30T09:13:21Z user=admin_master method=POST path=/api/v1/orders status=500 ms=2416
qa@ubuntu:~$ grep -c '' /var/log/api_access.log
40
qa@ubuntu:~$ tail -n +2 /app/test_results.csv | head -2
T001,smoke,login_valid_user,PASSED,812,elena_tester
T002,smoke,login_wrong_password,PASSED,640,elena_tester
```

- `sort -t= -k6,6nr ... | head -3` dă **cele mai lente trei cereri**. Separatorul `=` împarte rândul în bucăți, iar a șasea bucată începe cu durata în milisecunde. Toate trei sunt erori `5xx`, un indiciu că serverul a pus timeout-uri.
- `grep -c ''` numără rândurile care se potrivesc cu modelul gol, adică pe toate. E echivalentul lui `wc -l`, util când vrei doar numărul.
- `tail -n +2` înseamnă „de la rândul 2 până la final”. Este modul standard de a **sări peste antetul unui CSV** înainte de numărare sau sortare.

| Comandă | Ce face în pipeline |
|---|---|
| `head -n 5` / `head -5` | păstrează primele 5 rânduri |
| `tail -n 5` / `tail -5` | păstrează ultimele 5 rânduri |
| `tail -n +2` | sare peste primul rând (antetul) |
| `wc -l` | numără rândurile |
| `wc -w` / `wc -c` | numără cuvintele / octeții |
| `grep -c MODEL` | numără rândurile care conțin modelul |

> 💡 Știai că? Forma scurtă `head -2` este o moștenire din Unix-urile vechi. Standardul POSIX descrie doar forma lungă `head -n 2` / `tail -n 2`. Ambele funcționează pe Linux (GNU coreutils) și în terminalul din LMS, dar în scripturile care trebuie să ruleze peste tot (de exemplu în imagini BusyBox/Alpine sau pe sisteme Unix mai vechi) folosește forma lungă. `tail -n +2`, în schimb, există doar în forma lungă.

### 4.6 Răspunsul pentru Product Owner: câți utilizatori au fost afectați?

Acum putem reconstrui, pas cu pas, pipeline-ul din Capitolul 1. Așa trebuie să lucrezi întotdeauna: adaugi câte o comandă și te uiți la rezultatul intermediar.

```console
qa@ubuntu:~$ grep 'status=5' /var/log/api_access.log
2026-11-30T09:00:11Z user=ana_qa method=GET path=/api/v1/products status=500 ms=1320
2026-11-30T09:03:04Z user=ana_qa method=POST path=/api/v1/payments status=503 ms=3003
2026-11-30T09:08:26Z user=dan_dev method=POST path=/api/v1/payments status=500 ms=1399
2026-11-30T09:12:21Z user=ana_qa method=POST path=/api/v1/payments status=500 ms=1302
2026-11-30T09:13:13Z user=mihai_po method=GET path=/api/v1/cart status=503 ms=2862
2026-11-30T09:13:21Z user=admin_master method=POST path=/api/v1/orders status=500 ms=2416
qa@ubuntu:~$ grep 'status=5' /var/log/api_access.log | grep -o 'user=[a-z_]*' | sort -u
user=admin_master
user=ana_qa
user=dan_dev
user=mihai_po
qa@ubuntu:~$ grep 'status=5' /var/log/api_access.log | grep -o 'user=[a-z_]*' | sort -u | wc -l
4
```

1. **Pasul 1** filtrează rândurile cu `status=5`. Vezi cele 6 erori și te asiguri că modelul nu prinde nimic în plus.
2. **Pasul 2** extrage numele utilizatorului cu `grep -o` și păstrează fiecare nume o singură dată cu `sort -u`.
3. **Pasul 3** adaugă `wc -l` pentru un singur număr: **4 utilizatori afectați**, cu `ana_qa` lovită de trei ori.

![Fig. 9 — Un pipeline citit pas cu pas: ce ajunge la fiecare comandă](/images/sessions/linux-for-testing/lx_s3/fig09_pipeline_steps.png)

*Fig. 9 — Un pipeline citit pas cu pas: ce ajunge la fiecare comandă:*

- 40 de rânduri intră în `grep 'status=5'` și ies doar 6.
- `grep -o 'user=[a-z_]*'` transformă fiecare rând într-un singur cuvânt: 6 cuvinte, cu repetiții.
- `sort -u` le aduce lângă ele și lasă 4 nume unice.
- `wc -l` le transformă într-un singur număr: 4.
- **Concluzia:** la fiecare `|` volumul de date scade, iar întrebarea devine mai precisă. Dacă rezultatul final e ciudat, „tai” pipeline-ul la fiecare `|` până găsești pasul care greșește.

### 4.7 Codul de ieșire al unui pipeline și `set -o pipefail`

Ce cod de ieșire are un pipeline de patru comenzi? Implicit, în Bash: **codul ultimei comenzi**. Asta poate ascunde o problemă serioasă:

```console
qa@ubuntu:~$ grep ERROR /var/log/lipsa.log | wc -l
grep: /var/log/lipsa.log: No such file or directory
0
qa@ubuntu:~$ echo "cod de ieșire: $?"
cod de ieșire: 0
qa@ubuntu:~$ set -o pipefail
qa@ubuntu:~$ grep ERROR /var/log/lipsa.log | wc -l
grep: /var/log/lipsa.log: No such file or directory
0
qa@ubuntu:~$ echo "cod de ieșire: $?"
cod de ieșire: 2
qa@ubuntu:~$ set +o pipefail
```

`grep` a dat o eroare reală (fișierul nu există, cod 2), dar pipeline-ul s-a terminat cu **0**, pentru că ultima comandă, `wc -l`, a reușit. Un script de CI ar fi raportat „verde” și ar fi scris în raport „0 erori”, pentru că nu a găsit fișierul. Cu `set -o pipefail`, codul pipeline-ului devine codul **ultimei comenzi care a eșuat**, adică 2.

![Fig. 10 — pipefail: cine decide codul de ieșire al unui pipeline](/images/sessions/linux-for-testing/lx_s3/fig10_pipefail.png)

*Fig. 10 — `pipefail`: cine decide codul de ieșire al unui pipeline:*

- Fără `pipefail`, contează doar ultima comandă. Un `grep` care eșuează la început e „înghițit” de un `wc` care reușește la final.
- Cu `pipefail`, orice eșec din pipeline face întregul pipeline să eșueze.
- Bash păstrează codurile tuturor comenzilor în tabloul `PIPESTATUS`, de exemplu `echo "${PIPESTATUS[@]}"` imediat după pipeline.
- **Concluzia:** în orice script de test, prima linie după `#!/usr/bin/env bash` ar trebui să fie `set -euo pipefail` (detalii în Sesiunea 6).

> 💡 Știai că? `grep` are trei coduri de ieșire, nu două: `0` (a găsit), `1` (nu a găsit nimic) și `2` (eroare, de exemplu fișier inexistent). În combinație cu `pipefail`, un `grep` care **nu găsește** nicio eroare face pipeline-ul să eșueze cu 1. Uneori asta e exact ce vrei („nicio eroare găsită” nu e un eșec). Atunci scrii `grep ... || true`, ca să accepți explicit acest caz.

#### 💡 Analogia QualiAdept: „Linia de îmbuteliere”

O fabrică de suc are o bandă rulantă: o mașină spală sticlele, următoarea le umple, alta pune capacul, ultima lipește eticheta. Sticlele nu așteaptă ca toată producția să fie spălată înainte de umplere. Merg una câte una, continuu: acesta e pipe-ul. Dacă mașina de umplere se strică, iar cea de etichetare continuă să lipească etichete pe sticle goale, la capătul benzii vezi „1.000 de sticle etichetate, totul OK”. `pipefail` este senzorul care oprește toată linia când orice mașină raportează o defecțiune.

---

#### 🕵️ Ochiul de Tester: construiește pipeline-ul pas cu pas și păstrează pașii intermediari

Când primești un număr dintr-un pipeline („avem 4 utilizatori afectați”), cere și rândurile din care a ieșit. Când scrii tu pipeline-ul, rulează-l cu câte o comandă în plus de fiecare dată, iar la pașii importanți pune un `tee /tmp/pas2.txt` ca să poți arăta dovada. Un raport de bug care spune „4 utilizatori afectați” plus fișierul cu cele 6 rânduri de log e de zece ori mai convingător decât numărul singur.

---

#### ⌨️ Terminal QualiAdept: tabelul de frecvențe

Pe log-ul seed din LMS, `/var/log/app.log`, construiește pas cu pas:

1. un pipeline care afișează **nivelurile de log** (`INFO`, `WARN`, `ERROR`) cu numărul de apariții, cel mai frecvent primul;
2. un pipeline care afișează doar **numele componentelor** care au dat `ERROR` (cele din paranteze drepte), fiecare o singură dată.

Indiciu: nivelul de log este al treilea cuvânt din rând (`awk '{print $3}'`), iar componenta este al patrulea. Dacă vrei să lucrezi doar cu ce ai învățat până aici, poți număra fiecare nivel separat cu `grep -c`. Soluțiile sunt în Anexă (Exercițiul 3.4).

#### 🧪 Exercițiu de reflexie

Te uiți la un dashboard de monitorizare care arată „Erori 5xx în ultima oră: 0”. În spate, pipeline-ul care calculează cifra este `grep 'status=5' /var/log/api.log | wc -l`, rulat fără `pipefail`. În ce situații cifra 0 ar fi o minciună? Gândește-te la fișiere mutate, permisiuni, rotația log-urilor și formatul log-ului schimbat de o versiune nouă.

## **Capitolul 5: Coloane și câmpuri: `cut` și `awk` ✂️**

**🧠 Perspectivă**

`grep` lucrează cu **rânduri**: păstrează sau aruncă un rând întreg. Datele de test au însă și **coloane**: un CSV cu rezultate are `test_id`, `status`, `duration_ms`, `owner`, iar un log de acces are IP, metodă, cale, cod de răspuns și durată. În acest capitol înveți să lucrezi pe coloane: `cut` taie coloane după un separator, iar `awk`, un limbaj de programare în miniatură, poate filtra, calcula, grupa și formata. Cu ele două, foarte multe sarcini pentru care ai deschide Excel se rezolvă într-un singur rând.

### 5.1 Datele noastre structurate

Fișierul `/app/test_results.csv` conține rezultatele unei rulări de 15 teste. Ca orice CSV, are un rând de antet și valori separate prin virgulă:

```console
qa@ubuntu:~$ head -4 /app/test_results.csv
test_id,suite,name,status,duration_ms,owner
T001,smoke,login_valid_user,PASSED,812,elena_tester
T002,smoke,login_wrong_password,PASSED,640,elena_tester
T003,smoke,cart_add_product,FAILED,1530,ana_qa
```

| Coloană (câmp) | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Nume | `test_id` | `suite` | `name` | `status` | `duration_ms` | `owner` |
| Exemplu | `T003` | `smoke` | `cart_add_product` | `FAILED` | `1530` | `ana_qa` |

Numerotarea câmpurilor **începe de la 1**, nu de la 0 ca în Python sau Java. Câmpul 0, în `awk`, înseamnă tot rândul.

### 5.2 `cut`: foarfeca pentru coloane

`cut -d SEPARATOR -f CÂMPURI` păstrează doar câmpurile cerute:

```console
qa@ubuntu:~$ cut -d, -f1,4 /app/test_results.csv | head -5
test_id,status
T001,PASSED
T002,PASSED
T003,FAILED
T004,PASSED
qa@ubuntu:~$ cut -d, -f4 /app/test_results.csv | tail -n +2 | sort | uniq -c
      4 FAILED
     10 PASSED
      1 SKIPPED
```

- `-d,` spune că separatorul este virgula. `-f1,4` cere câmpurile 1 și 4 (ID-ul și statusul). Poți cere și intervale: `-f2-4` sau `-f3-` (de la 3 până la final).
- În a doua comandă, `cut` scoate coloana de status, `tail -n +2` sare peste antet, iar rețeta `sort | uniq -c` face sumarul: **10 teste trecute, 4 picate, 1 sărit**.

![Fig. 11 — cut -d, -f: cum se numără câmpurile unui rând CSV](/images/sessions/linux-for-testing/lx_s3/fig11_cut_fields.png)

*Fig. 11 — `cut -d, -f`: cum se numără câmpurile unui rând CSV:*

- Separatorul (`-d`) împarte rândul în câmpuri numerotate de la 1.
- `-f4` păstrează doar câmpul 4. `-f1,4` păstrează câmpurile 1 și 4 și pune între ele **același separator**.
- `cut -c1-19` lucrează pe **caractere**, nu pe câmpuri: păstrează primele 19 caractere, de exemplu data și ora dintr-un log.
- **Concluzia:** `cut` e perfect pentru fișiere cu un separator **fix, de un singur caracter**, care nu apare în interiorul valorilor.

`cut` funcționează cu orice separator de un caracter: spațiu, ghilimele, două puncte. Iată log-ul nginx din LMS:

```console
qa@ubuntu:~$ cut -d' ' -f1 /var/log/nginx_access.log | sort | uniq -c
      1 10.0.0.15
      1 127.0.0.1
      3 192.168.1.50
      2 192.168.1.88
qa@ubuntu:~$ cut -d'"' -f2 /var/log/nginx_access.log
POST /api/v1/login HTTP/1.1
POST /api/v1/orders HTTP/1.1
POST /api/v1/payments HTTP/1.1
POST /api/v1/login HTTP/1.1
GET /api/v1/cart HTTP/1.1
POST /api/v1/orders HTTP/1.1
GET /health HTTP/1.1
qa@ubuntu:~$ cut -c1-19 /var/log/app.log | head -3
2026-10-31 10:00:01
2026-10-31 10:00:15
2026-10-31 10:01:02
```

- Primul câmp separat prin spațiu este **adresa IP a clientului**. Vezi imediat că `192.168.1.50` a făcut cele mai multe cereri.
- Separatorul `"` (scris `-d'"'`, ghilimele duble între ghilimele simple) împarte rândul în trei părți. Câmpul 2 este exact cererea HTTP: metodă, cale, protocol.
- `cut -c1-19` păstrează data și ora din `app.log`, pentru că toate rândurile încep cu un timestamp de lungime fixă.

> 💡 Știai că? `cut` are două limitări importante. Prima: tratează **fiecare** separator ca pe o graniță, deci două spații la rând înseamnă un câmp gol între ele. Ieșirea comenzilor `ls -l` sau `ps`, aliniată cu spații multiple, „păcălește” `cut`. A doua: nu înțelege ghilimelele CSV. Un rând ca `T016,"login, logout",PASSED` are pentru `cut` patru câmpuri, nu trei. Pentru ambele cazuri, unealta potrivită este `awk` (sau, pentru CSV complexe, un script Python cu modulul `csv`).

### 5.3 `awk`: un limbaj întreg într-un singur rând

`awk` a fost creat în 1977 la Bell Labs de **Alfred Aho**, **Peter Weinberger** și **Brian Kernighan**. Numele vine de la inițialele lor. Este un limbaj de programare complet, dar 90% din utilizarea lui de către testeri se reduce la o singură formă:

![Foto 5 — Brian Kernighan, coautorul limbajului awk (litera K din nume)](/images/sessions/linux-for-testing/photos/lx_s3_kernighan.jpg)

*Foto 5 — Brian Kernighan, coautor al limbajului awk (litera „K” din nume) și al cărții despre limbajul C. Sursa: Ben Lowe, Wikimedia Commons, licență CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Brian_Kernighan_in_2012_at_Bell_Labs_1(cropped).jpg).*

![Fig. 12 — Anatomia unui program awk: model { acțiune }](/images/sessions/linux-for-testing/lx_s3/fig12_awk_anatomy.png)

*Fig. 12 — Anatomia unui program awk: `model { acțiune }`:*

- `awk` citește intrarea **rând cu rând** și împarte fiecare rând în câmpuri: `$1`, `$2`, …, `$NF` (ultimul). `$0` este rândul întreg.
- `-F,` stabilește separatorul. Fără `-F`, separatorul implicit este **orice secvență de spații și tab-uri**, deci spațiile multiple nu mai creează probleme.
- **Modelul** (opțional) decide pe ce rânduri se aplică acțiunea: `$4=="FAILED"`, `NR>1`, `$5 > 1000`, `/ERROR/`.
- **Acțiunea**, între acolade, spune ce faci: `print`, calcule, numărare.
- `BEGIN { }` rulează o dată, înainte de primul rând. `END { }` rulează o dată, după ultimul, locul ideal pentru totaluri.
- **Concluzia:** citește orice comandă `awk` ca pe o propoziție: „pentru fiecare rând care respectă **modelul**, fă **acțiunea**”.

Primul exemplu: afișăm coloanele care ne interesează și filtrăm testele picate:

```console
qa@ubuntu:~$ awk -F, '{print $1, $4}' /app/test_results.csv | head -4
test_id status
T001 PASSED
T002 PASSED
T003 FAILED
qa@ubuntu:~$ awk -F, '$4=="FAILED" {print $1, $3, $6}' /app/test_results.csv
T003 cart_add_product ana_qa
T005 checkout_card_declined ana_qa
T009 post_payment_500 mihai_po
T014 search_diacritics_ș_ț ana_qa
```

În prima comandă, `print $1, $4` afișează câmpurile 1 și 4 separate prin **spațiu**. Virgula din `print` pune separatorul de ieșire, care implicit e un spațiu. În a doua, modelul `$4=="FAILED"` alege doar testele picate, iar acțiunea afișează ID-ul, numele și responsabilul. Observă că `awk` folosește `==` pentru comparație, ca în Python și Java, iar textul se scrie între ghilimele duble, **în interiorul** ghilimelelor simple ale programului.

### 5.4 `$NF`: ultimul câmp, oricâte ar fi

`NF` (*Number of Fields*) este numărul de câmpuri al rândului curent. Deci `$NF` este **ultimul câmp**, iar `$(NF-1)` este penultimul. E foarte util la log-uri în care numărul de cuvinte variază, dar sfârșitul rândului are o structură fixă:

```console
qa@ubuntu:~$ awk '{print $(NF-1), $NF}' /var/log/nginx_access.log
200 145
201 320
500 89
200 145
200 512
500 102
200 24
qa@ubuntu:~$ awk '$(NF-1) >= 500 {print $1, $7}' /var/log/nginx_access.log
192.168.1.50 /api/v1/payments
10.0.0.15 /api/v1/orders
```

În formatul de log nginx, ultimele două câmpuri sunt întotdeauna **codul de răspuns** și **dimensiunea răspunsului** în octeți. Nu trebuie să numeri cuvintele de la început: `$(NF-1)` dă codul, `$NF` dă dimensiunea. A doua comandă combină un model numeric (`$(NF-1) >= 500`) cu afișarea IP-ului (`$1`) și a căii (`$7`): două cereri au primit `500`, de la doi clienți diferiți.

### 5.5 Calcule: totaluri, medii, maxime

Aici `awk` întrece net toate celelalte unelte. Poți ține **variabile** care se acumulează de la un rând la altul:

```console
qa@ubuntu:~$ awk -F, 'NR>1 {total += $5; n++} END {printf "Teste: %d, durată medie: %.1f ms\n", n, total/n}' /app/test_results.csv
Teste: 15, durată medie: 1005.9 ms
qa@ubuntu:~$ awk -F, 'NR>1 && $5 > max {max = $5; name = $3} END {print "Cel mai lent:", name, max " ms"}' /app/test_results.csv
Cel mai lent: post_payment_500 3012 ms
```

- `NR` (*Number of Records*) este numărul rândului curent. `NR>1` sare peste antet.
- `total += $5` adună duratele, iar `n++` numără rândurile. Variabilele `awk` nu trebuie declarate și pornesc de la 0.
- În `END`, după ultimul rând, `printf` afișează rezultatul formatat: `%d` pentru întreg, `%.1f` pentru o zecimală, `\n` pentru rând nou.
- În a doua comandă, modelul `$5 > max` reține testul cel mai lent. La final aflăm că testul de plată cu răspuns `500` a durat **3012 ms**, ceea ce confirmă ce am văzut în log-ul API.

### 5.6 Mai mulți separatori deodată: log-uri de tip cheie=valoare

Log-ul `/var/log/api_access.log` are câmpuri de forma `cheie=valoare` separate prin spații. Cu `-F'[ =]'` îi spunem lui `awk` că **atât spațiul, cât și semnul egal** sunt separatori. Valoarea lui `-F` este, de fapt, o expresie regulată:

```console
qa@ubuntu:~$ awk -F'[ =]' '$11 > 1000 {print $3, $5, $7, $9, $11 " ms"}' /var/log/api_access.log
ana_qa GET /api/v1/products 500 1320 ms
ana_qa POST /api/v1/payments 503 3003 ms
dan_dev POST /api/v1/payments 500 1399 ms
ana_qa POST /api/v1/payments 500 1302 ms
mihai_po GET /api/v1/cart 503 2862 ms
admin_master POST /api/v1/orders 500 2416 ms
```

Cu acest separator, rândul `2026-11-30T09:00:11Z user=ana_qa method=GET path=/api/v1/products status=500 ms=1320` se împarte în 11 câmpuri: `$1` este timestamp-ul, `$2` este `user`, `$3` este `ana_qa`, `$5` metoda, `$7` calea, `$9` statusul și `$11` durata. Modelul `$11 > 1000` găsește cererile mai lente de o secundă. Toate sunt erori `5xx`, deci serverul nu răspunde încet în general, ci **pică încet**, după un timeout. Este o informație valoroasă pentru programator.

### 5.7 Numărare pe grupe cu tablouri asociative

Tablourile din `awk` sunt **asociative**, adică funcționează ca un dicționar Python sau un `Map` din Java: cheia poate fi orice text. Cu ele faci un „GROUP BY” într-un singur rând:

```console
qa@ubuntu:~$ awk -F, 'NR>1 {c[$4]++} END {for (s in c) print c[s], s}' /app/test_results.csv | sort -rn
10 PASSED
4 FAILED
1 SKIPPED
qa@ubuntu:~$ awk -F, '$4=="FAILED" {c[$6]++} END {for (o in c) printf "%-14s %d\n", o, c[o]}' /app/test_results.csv | sort -k2,2nr
ana_qa         3
mihai_po       1
```

- `c[$4]++` mărește contorul pentru statusul de pe rândul curent: `c["PASSED"]`, `c["FAILED"]`, `c["SKIPPED"]`.
- În `END`, bucla `for (s in c)` parcurge toate cheile și afișează contorul fiecăreia.
- Ordinea în care `for (... in ...)` parcurge cheile **nu este garantată**, de aceea rezultatul trece printr-un `sort` la final.
- A doua comandă răspunde la întrebarea unui test lead: **cine are cele mai multe teste picate?** `ana_qa` are 3 dintre cele 4.

### 5.8 `printf`: rapoarte aliniate, gata de lipit într-un tichet

`print` e bun pentru verificări rapide. Pentru un raport care trebuie citit de oameni, folosește `printf`, care aliniază coloanele:

```console
qa@ubuntu:~$ awk -F, 'NR==1 {next} {printf "%-5s %-30s %8s %6d ms\n", $1, $3, $4, $5}' /app/test_results.csv | head -5
T001  login_valid_user                 PASSED    812 ms
T002  login_wrong_password             PASSED    640 ms
T003  cart_add_product                 FAILED   1530 ms
T004  checkout_card_visa               PASSED   2210 ms
T005  checkout_card_declined           FAILED   2875 ms
```

`%-5s` înseamnă „text, aliniat la stânga, pe 5 caractere”, `%8s` înseamnă „text aliniat la dreapta pe 8”, iar `%6d` înseamnă „număr întreg pe 6 caractere”. `NR==1 {next}` sare peste antet: `next` trece direct la rândul următor. Rezultatul arată ca un tabel, iar într-un tichet Jira, pus într-un bloc de cod, rămâne aliniat.

| Element `awk` | Semnificație | Exemplu |
|---|---|---|
| `-F,` / `-F'[ =]'` | separatorul de câmpuri (poate fi o expresie regulată) | `awk -F, '{print $2}'` |
| `$1 … $NF`, `$0` | câmpurile, ultimul câmp, rândul întreg | `{print $NF}` |
| `NR`, `NF` | numărul rândului, numărul de câmpuri | `NR>1`, `NF<6` |
| `model {acțiune}` | aplică acțiunea doar pe rândurile care respectă modelul | `$4=="FAILED" {print $1}` |
| `/regex/` | model de tip expresie regulată | `/ERROR/ {n++}` |
| `BEGIN {}` / `END {}` | înainte de primul rând / după ultimul | `END {print n}` |
| `x += $5`, `n++` | variabile numerice, pornesc de la 0 | `{s+=$5} END {print s/NR}` |
| `c[$6]++` | tablou asociativ (dicționar) | `END {for (k in c) print k, c[k]}` |
| `printf` | afișare formatată | `printf "%-10s %5d\n", $1, $2` |
| `next` | trece la rândul următor | `NR==1 {next}` |

> 💡 Știai că? Pe Ubuntu și Debian, comanda `awk` este de obicei **mawk**, o implementare rapidă și compactă. Pe alte distribuții sau după instalarea pachetului `gawk` vei avea **GNU awk**, care are extensii (de exemplu `asort`, funcții de dată și oră, `FPAT` pentru CSV-uri cu ghilimele). Toate exemplele din acest curs folosesc doar awk-ul standard (POSIX) și au fost rulate pe mawk 1.3.4. Vor funcționa identic pe gawk și pe awk-ul din macOS.

#### 💡 Analogia QualiAdept: „Foarfeca și robotul de bucătărie”

`cut` este o foarfecă: taie exact unde îi spui și nimic altceva. E rapidă, simplă și nu se strică niciodată, dar trebuie să-i arăți o linie clară de tăiere. `awk` este robotul de bucătărie: taie, cântărește, amestecă, numără porțiile și îți spune la final cât ai folosit din fiecare ingredient. Pentru „dă-mi coloana 4” iei foarfeca. Pentru „câte teste a pierdut fiecare om și cât au durat în medie” pornești robotul.

---

#### 🕵️ Ochiul de Tester: antetul CSV și separatorii ascunși sunt sursa clasică de rezultate greșite

Trei verificări înainte să ai încredere într-un număr calculat dintr-un CSV:

1. **Antetul.** Ai sărit peste el (`NR>1`, `tail -n +2`)? Altfel, `duration_ms` intră în medie ca 0 sau, mai rău, ca text.
2. **Separatorul din valori.** Există câmpuri cu virgulă între ghilimele (nume de teste, mesaje de eroare)? Atunci `cut -d,` și `awk -F,` numără greșit coloanele.
3. **Sfârșitul de rând.** Un CSV exportat din Windows are `\r\n` la final de rând. Ultimul câmp va conține un `\r` invizibil, iar `$6=="ana_qa"` nu va mai fi niciodată adevărat. Verifici cu `cat -A fișier | head -2` (vezi `^M$` la final) și cureți cu `sed 's/\r$//'`.

---

#### ⌨️ Terminal QualiAdept: analiza rulării de teste

Pe `/app/test_results.csv` (din arhiva sesiunii, pe un Linux real):

1. Afișează doar testele din suita `api`, cu ID-ul și durata.
2. Calculează **durata totală** a rulării în secunde, cu două zecimale.
3. Afișează, pentru fiecare suită (`smoke`, `regression`, `api`), numărul de teste și durata medie.

Soluțiile sunt în Anexă (Exercițiul 3.5).

#### 🧪 Exercițiu de reflexie

Ai un raport de execuție exportat dintr-un tool de test management ca CSV. Ce ar trebui să verifici la fișierul acesta înainte să scrii orice pipeline? Fă o listă scurtă de „teste” pentru datele de intrare: separator, antet, ghilimele, codificare, sfârșit de rând, valori goale. Este același tip de gândire pe care îl aplici la testarea unui formular: întâi validezi intrarea.

## **Capitolul 6: `sed` și `xargs`: transformări și acțiuni în masă 🔧**

**🧠 Perspectivă**

Până acum am **selectat** date: rânduri cu `grep`, coloane cu `cut` și `awk`. Un tester are însă nevoie și să **transforme** text (să înlocuiască un mediu cu altul într-o configurare, să mascheze date personale înainte de a atașa un log la un tichet) și să **acționeze** asupra unei liste (să re-ruleze testele picate, să arhiveze toate log-urile vechi). Pentru prima nevoie există `sed`, editorul de flux. Pentru a doua, `xargs`, care transformă rânduri de text în argumente de comandă.

### 6.1 `sed`: editorul care nu deschide niciun editor

`sed` (*stream editor*) a fost scris de Lee McMahon la Bell Labs, în 1973–1974. Citește textul rând cu rând, aplică una sau mai multe comenzi de editare și scrie rezultatul pe stdout. **Fișierul original rămâne neschimbat**, cu excepția cazului în care ceri explicit altceva (secțiunea 6.4). Comanda pe care o vei folosi în 90% din cazuri este **substituția**:

![Fig. 13 — Anatomia comenzii de substituție sed s/model/înlocuire/flaguri](/images/sessions/linux-for-testing/lx_s3/fig13_sed_anatomy.png)

*Fig. 13 — Anatomia comenzii de substituție `sed 's/model/înlocuire/flaguri'`:*

- `s` înseamnă *substitute* (înlocuiește).
- **Modelul** este o expresie regulată, aceeași sintaxă ca la `grep`. Cu `-E` folosești expresiile regulate extinse (`+`, `?`, `|`, grupuri), ca la `grep -E`.
- **Înlocuirea** este textul nou. `&` în înlocuire înseamnă „tot textul găsit”.
- **Flagurile**: fără flag, se înlocuiește doar **prima** apariție de pe fiecare rând. `g` înlocuiește **toate** aparițiile, `I` ignoră diferența dintre litere mari și mici (GNU sed).
- Separatorul `/` poate fi înlocuit cu orice alt caracter, de exemplu `s#/api/v1#/api/v2#`, ca să nu mai fie nevoie să scrii `\/` în căi.
- **Concluzia:** `sed 's/vechi/nou/g' fișier` este „Find & Replace All” din editorul de text, dar aplicat oricât de multor fișiere și fără să deschizi vreunul.

```console
qa@ubuntu:~$ sed 's/ERROR/EROARE/' /var/log/app.log | grep EROARE
2026-10-31 10:01:02 EROARE [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
2026-10-31 10:01:12 EROARE [PaymentGateway] Transaction declined: INSUFFICIENT_FUNDS user=101 code=PAY_ERR_04
2026-10-31 10:04:22 EROARE [DatabasePool] Deadlock detected in table orders_queue on thread pool worker-3
qa@ubuntu:~$ sed -n '3,5p' /var/log/app.log
2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
2026-10-31 10:01:05 WARN [OrderService] Payment retry 1 initiated for order 5001
2026-10-31 10:01:12 ERROR [PaymentGateway] Transaction declined: INSUFFICIENT_FUNDS user=101 code=PAY_ERR_04
```

Prima comandă a tradus nivelul `ERROR` în `EROARE` numai în ieșire. Fișierul `app.log` e neatins. A doua arată a doua comandă `sed` foarte utilă: `-n` oprește afișarea automată, iar `'3,5p'` afișează (`p`, *print*) doar rândurile 3–5. Când un programator îți spune „uită-te la rândurile 1200–1250 din log”, `sed -n '1200,1250p' fișier` este răspunsul.

### 6.2 Mascarea datelor personale înainte de a le trimite

Un log sau un export de utilizatori pe care îl atașezi la un tichet, îl trimiți unui furnizor sau îl lipești într-un asistent AI poate conține **date personale** (e-mailuri, nume, IP-uri) sau **secrete** (tokenuri, parole). GDPR și bunul-simț îți cer să le maschezi. `sed -E` face asta într-un rând:

```console
qa@ubuntu:~$ sed -E 's/[a-z._]+@[a-z.]+/***@***/' /app/users.csv
id,username,email,role,status
1,admin_master,***@***,admin,active
2,elena_tester,***@***,qa_engineer,active
3,dan_dev,***@***,developer,active
4,test_guest,***@***,viewer,disabled
qa@ubuntu:~$ sed 's/,/;/g' /app/users.csv | head -2
id;username;email;role;status
1;admin_master;admin@qualiadept.ro;admin;active
```

- Modelul `[a-z._]+@[a-z.]+` găsește orice adresă de e-mail simplă, iar înlocuirea `***@***` o ascunde. Structura fișierului rămâne intactă, deci programatorul poate în continuare să reproducă bug-ul.
- A doua comandă înlocuiește toate virgulele (`g`) cu punct și virgulă. Este exact ce ai nevoie când deschizi un CSV în Excel cu setări regionale românești, unde separatorul implicit este `;`.

### 6.3 Ștergere de rânduri și filtrare cu `sed`

Comanda `d` (*delete*) elimină rândurile care se potrivesc cu un model. Este inversul lui `p`:

```console
qa@ubuntu:~$ sed '/^#/d; /^$/d' /app/run_tests.sh | head -3
echo "[RUN] T001 login_valid_user ... PASSED"
echo "[RUN] T003 cart_add_product ... FAILED"
echo "ERROR: T003 expected 'Coș (1)' but found 'Coș (0)'" >&2
qa@ubuntu:~$ sed -n '/ERROR/p' /var/log/app.log | wc -l
3
```

`/^#/d` șterge rândurile care încep cu `#` (comentariile și shebang-ul), iar `/^$/d` șterge rândurile goale. Cele două comenzi sunt separate prin `;`. Rezultatul este „miezul” scriptului, util când compari două versiuni ale unei configurări și vrei să ignori comentariile. `sed -n '/ERROR/p'` este echivalentul lui `grep ERROR`. Îl vei întâlni în scripturi vechi.

| Comandă `sed` | Ce face | Exemplu |
|---|---|---|
| `s/a/b/` | înlocuiește prima apariție pe rând | `sed 's/staging/qa/' config.json` |
| `s/a/b/g` | înlocuiește toate aparițiile | `sed 's/,/;/g' users.csv` |
| `-E 's/re+/x/'` | expresii regulate extinse | `sed -E 's/[0-9]{4}/****/g'` |
| `-n 'N,Mp'` | afișează doar rândurile N–M | `sed -n '100,120p' app.log` |
| `'/re/d'` | șterge rândurile care se potrivesc | `sed '/^#/d' script.sh` |
| `-i.bak '...'` | modifică fișierul, păstrează o copie `.bak` | `sed -i.bak 's/true/false/' config.json` |
| `'s/\r$//'` | elimină `\r` din fișierele Windows | `sed 's/\r$//' export.csv` |

### 6.4 `sed -i`: modificarea directă a fișierului, cu plasă de siguranță

Cu `-i` (*in place*), `sed` scrie rezultatul **înapoi în fișier**. E foarte util pentru pregătirea mediilor de test, de exemplu când dezactivezi modul debug înainte de un test de performanță. Dar e și periculos. De aceea, folosește întotdeauna varianta cu sufix de backup:

```console
qa@ubuntu:~$ grep debug /app/config.json
  "debug": true,
qa@ubuntu:~$ sed -i.bak 's/"debug": true/"debug": false/' /app/config.json
qa@ubuntu:~$ grep debug /app/config.json /app/config.json.bak
/app/config.json:  "debug": false,
/app/config.json.bak:  "debug": true,
```

`-i.bak` modifică `config.json` și păstrează originalul în `config.json.bak`. `grep` pe ambele fișiere confirmă diferența. Dacă ceva nu merge, revii cu `mv config.json.bak config.json`.

> 💡 Știai că? `sed -i` este una dintre puținele comenzi care se comportă **diferit** pe Linux și pe macOS. GNU sed (Linux) acceptă `sed -i 's/a/b/' f`. Varianta BSD din macOS cere obligatoriu un argument după `-i`, chiar și gol: `sed -i '' 's/a/b/' f`. Forma `sed -i.bak 's/a/b/' f`, cu sufixul lipit de `-i`, funcționează pe amândouă. Un script de test scris pe un Mac care folosește `sed -i ''` va pica pe runner-ul Linux de CI.

### 6.5 `xargs`: din listă de rânduri în argumente de comandă

Multe comenzi nu citesc de pe stdin, ci primesc lucrurile pe care lucrează ca **argumente**: `rm fișier1 fișier2`, `wc -l f1 f2`, `echo T003 T005`. `xargs` construiește aceste argumente din rândurile pe care le primește prin pipe:

![Fig. 14 — xargs: transformă rândurile de pe stdin în argumentele unei comenzi](/images/sessions/linux-for-testing/lx_s3/fig14_xargs.png)

*Fig. 14 — `xargs`: transformă rândurile de pe stdin în argumentele unei comenzi:*

- Fără opțiuni, `xargs` adună **toate** rândurile și pornește comanda **o singură dată**, cu toate ca argumente.
- `-n 2` pornește comanda pentru fiecare grup de câte 2 argumente.
- `-I{}` pornește comanda o dată **pentru fiecare rând** și pune rândul în locul lui `{}`, oriunde în comandă.
- `-0` citește elemente separate prin caracterul nul (`\0`), nu prin spații. Se folosește împreună cu `find -print0` ca să nu se rupă numele de fișiere cu spații.
- **Concluzia:** `listă | xargs comandă` este „pentru fiecare element din listă, rulează comanda”, dar fără să scrii o buclă.

```console
qa@ubuntu:~$ ls /var/log/*.log | xargs wc -l
  40 /var/log/api_access.log
   9 /var/log/app.log
   7 /var/log/nginx_access.log
  56 total
qa@ubuntu:~$ find /var/log -name '*.log' | xargs grep -c ERROR
/var/log/app.log:3
/var/log/api_access.log:0
/var/log/nginx_access.log:0
qa@ubuntu:~$ grep ',FAILED,' /app/test_results.csv | cut -d, -f1 | xargs -I{} echo "Re-rulez testul {}"
Re-rulez testul T003
Re-rulez testul T005
Re-rulez testul T009
Re-rulez testul T014
qa@ubuntu:~$ printf '%s\n' T001 T002 T003 T004 | xargs -n 2 echo lot:
lot: T001 T002
lot: T003 T004
```

- `ls ... | xargs wc -l` dă un singur `wc` cu trei fișiere și, bonus, un **total**.
- `find ... | xargs grep -c ERROR` numără erorile în fiecare log găsit. Rezultatul arată că doar `app.log` conține cuvântul `ERROR`. Log-ul API folosește coduri `status=5xx`, deci căutarea după „ERROR” ar fi raportat greșit „zero probleme”.
- Cu `-I{}`, pentru fiecare test picat construim o comandă de re-rulare. Aici doar o afișăm cu `echo`. Într-un proiect real, în locul lui `echo` ar sta `pytest -k {}` sau `mvn -Dtest={} test`.
- `-n 2` împarte testele în loturi de câte două, exact ce faci când vrei să rulezi teste în paralel pe mai multe mașini.

### 6.6 Capcana spațiilor și regula „întâi `echo`”

Numele de fișiere cu spații sunt coșmarul pipeline-urilor. `xargs` împarte implicit după **orice spațiu**, deci un fișier numit `raport final.txt` devine două argumente: `raport` și `final.txt`. Uite diferența, într-un test făcut în siguranță cu `echo` în fața lui `rm`:

```console
qa@ubuntu:~$ ls /tmp/*.txt | xargs echo rm
rm /tmp/raport final.txt /tmp/raport_vechi.txt
qa@ubuntu:~$ find /tmp -name '*.txt' -print0 | xargs -0 -n1 echo rm
rm /tmp/raport_vechi.txt
rm /tmp/raport final.txt
```

În prima variantă, comanda `rm` ar fi primit trei argumente: `/tmp/raport`, `final.txt` și `/tmp/raport_vechi.txt`. Ar fi șters un fișier care nu trebuia (dacă exista unul numit `final.txt` în directorul curent) și l-ar fi ratat pe cel corect. În a doua variantă, `find -print0` separă numele prin caracterul nul, iar `xargs -0` le citește intacte: două fișiere, două comenzi corecte.

> 💡 Știai că? Pentru ștergerea fișierelor găsite cu `find` nu ai nevoie deloc de `xargs`: `find /tmp -name '*.txt' -delete` sau `find /tmp -name '*.txt' -exec rm {} +` tratează corect orice nume. Regula de aur rămâne însă aceeași pentru orice comandă distructivă construită dintr-un pipeline: **rulează-o întâi cu `echo` în față**, citește ce ar face și abia apoi scoate `echo`.

#### 💡 Analogia QualiAdept: „Corectorul și ștampila”

`sed` este corectorul unei edituri: primește manuscrisul pe bandă, pagină cu pagină, înlocuiește fiecare „staging” cu „qa”, taie paragrafele marcate și trimite mai departe o copie curată. Originalul rămâne în arhivă, cu excepția cazului în care îi ceri să scrie direct pe el (`-i`), iar atunci un editor prudent păstrează o fotocopie (`.bak`). `xargs` este funcționarul cu ștampila: primește un teanc de cereri și pune ștampila pe fiecare, una câte una (`-I{}`) sau câte două (`-n 2`). Dacă cineva a capsat două cereri împreună (un nume cu spațiu), funcționarul le va ștampila ca pe una singură. De aceea, cererile trebuie separate clar (`-print0` / `-0`).

---

#### 🕵️ Ochiul de Tester: un singur spațiu poate transforma o curățenie într-un dezastru

În Capitolul Bonus vei citi povestea unui script de instalare care, din cauza unui singur spațiu în plus într-o comandă `rm -rf`, a șters directorul `/usr` de pe calculatoarele utilizatorilor. Când revizuiești un script de test care șterge fișiere (curățarea artefactelor, resetarea datelor de test), verifică trei lucruri: **variabilele sunt între ghilimele?** (`rm -rf "$DIR/tmp"`, nu `rm -rf $DIR/tmp`), **lista de fișiere poate conține spații?** (`-print0` / `-0`) și **ce se întâmplă dacă variabila e goală?** (`rm -rf "$DIR"/*` cu `DIR` gol devine `rm -rf /*`).

---

#### ⌨️ Terminal QualiAdept: pregătirea unui fișier pentru alt mediu

Pe un Linux real, cu fișierele din `data/`:

1. Afișează `/app/config.json` în care **toate** aparițiile lui `staging` devin `qa`, fără să modifici fișierul.
2. Afișează primele trei rânduri din log-ul nginx cu adresa IP de la început înlocuită cu `x.x.x.x`.
3. Afișează doar rândurile 2–4 din `/app/users.csv`.
4. Pentru fiecare responsabil care are cel puțin un test picat în `/app/test_results.csv`, afișează mesajul `Trimit notificare către <nume>`, câte o dată pentru fiecare.

Soluțiile sunt în Anexă (Exercițiile 3.6 și 3.7).

## **Capitolul 7: De la log la raport de testare 📊**

**🧠 Perspectivă**

Ai acum toate piesele: fluxuri, redirecționări, pipe-uri, `grep`, `sort`, `uniq`, `cut`, `awk`, `sed`, `xargs`, `tee`. În acest capitol le asamblăm într-un produs pe care îl folosește toată echipa: **raportul de execuție** al unei rulări de teste, generat automat. Este exact ce face în fundal un plugin de raportare din Jenkins sau un pas „Publish test summary” din GitHub Actions. Odată ce îl scrii singur, nu vei mai privi aceste instrumente ca pe niște cutii negre.

### 7.1 Scenariul: sprint review peste o oră

Este vineri, ora 11:00. La 12:00 echipa prezintă sprintul. Test lead-ul îți cere „un sumar al rulării de azi-noapte: câte teste, câte au picat și ale cui sunt, plus ce s-a întâmplat în API”. Ai două surse de date: `/app/test_results.csv` (rezultatele testelor) și `/var/log/api_access.log` (cererile API din timpul rulării). Ai la dispoziție un terminal și o oră. De fapt, îți trebuie zece minute.

![Fig. 15 — Fluxul raportului: de la două surse de date la un raport Markdown](/images/sessions/linux-for-testing/lx_s3/fig15_report_flow.png)

*Fig. 15 — Fluxul raportului: de la două surse de date la un raport Markdown:*

- **Sursa 1**, CSV-ul cu rezultate, trece prin `tail`, `awk` și `grep -c`, care dau totaluri și lista testelor picate.
- **Sursa 2**, log-ul API, trece prin `grep`, `cut`, `sort` și `uniq -c`, care dau erorile pe endpoint-uri și utilizatorii afectați.
- Toate ieșirile sunt grupate între acolade `{ ... }` și redirecționate **o singură dată** spre `raport.md`.
- **Concluzia:** raportul este doar o colecție de pipeline-uri mici, fiecare verificat separat, puse unul după altul.

### 7.2 Pasul 1: dovezile intermediare

Primul lucru: păstrezi **dovada brută** a erorilor, ca să o poți atașa la tichet. `tee` salvează rândurile și, în același timp, le numără:

```console
qa@ubuntu:~$ grep 'status=5' /var/log/api_access.log | tee /tmp/erori_5xx.log | wc -l
6
qa@ubuntu:~$ head -2 /tmp/erori_5xx.log
2026-11-30T09:00:11Z user=ana_qa method=GET path=/api/v1/products status=500 ms=1320
2026-11-30T09:03:04Z user=ana_qa method=POST path=/api/v1/payments status=503 ms=3003
```

Apoi cauți cele mai lente cereri. `sort -t= -k6,6nr` sortează după durată, `head -3` păstrează podiumul, iar `awk` afișează doar ce contează:

```console
qa@ubuntu:~$ sort -t= -k6,6nr /var/log/api_access.log | head -3 | awk -F'[ =]' '{print $11 " ms", $3, $7}'
3003 ms ana_qa /api/v1/payments
2862 ms mihai_po /api/v1/cart
2416 ms admin_master /api/v1/orders
```

### 7.3 Pasul 2: raportul complet, dintr-o singură comandă

Acoladele `{ ... }` grupează mai multe comenzi, astfel încât ieșirea lor să poată fi redirecționată **o singură dată**. E mult mai curat decât zece `>>` și elimină riscul unui `>` scăpat la mijloc. Fiecare bucată din interior este un pipeline pe care l-ai văzut deja în capitolele anterioare:

```console
qa@ubuntu:~$ {
>   echo "# Raport de execuție – staging"
>   echo
>   echo "Teste rulate: $(tail -n +2 /app/test_results.csv | wc -l)"
>   echo "Teste picate: $(grep -c ',FAILED,' /app/test_results.csv)"
>   echo
>   echo "## Teste picate, pe responsabil"
>   awk -F, '$4=="FAILED" {print "- " $6 ": " $1 " " $3}' /app/test_results.csv | sort
>   echo
>   echo "## Erori 5xx în API, pe endpoint"
>   grep 'status=5' /var/log/api_access.log | grep -o 'path=[^ ]*' | cut -d= -f2 | sort | uniq -c | sort -rn
>   echo
>   echo "## Utilizatori afectați de erori 5xx"
>   grep 'status=5' /var/log/api_access.log | grep -o 'user=[a-z_]*' | cut -d= -f2 | sort -u
> } > /tmp/raport.md
qa@ubuntu:~$ cat /tmp/raport.md
# Raport de execuție – staging

Teste rulate: 15
Teste picate: 4

## Teste picate, pe responsabil
- ana_qa: T003 cart_add_product
- ana_qa: T005 checkout_card_declined
- ana_qa: T014 search_diacritics_ș_ț
- mihai_po: T009 post_payment_500

## Erori 5xx în API, pe endpoint
      3 /api/v1/payments
      1 /api/v1/products
      1 /api/v1/orders
      1 /api/v1/cart

## Utilizatori afectați de erori 5xx
admin_master
ana_qa
dan_dev
mihai_po
```

Raportul răspunde la toate întrebările test lead-ului: 15 teste, 4 picate (3 ale lui `ana_qa`, 1 al lui `mihai_po`), endpoint-ul de plăți responsabil pentru jumătate dintre erorile `5xx` și patru utilizatori afectați. Fiind scris în Markdown, îl poți lipi direct într-un tichet Jira, într-un pull request sau într-o pagină Confluence.

Observă și o legătură interesantă între cele două surse: testul `T009 post_payment_500` a picat (CSV-ul), iar log-ul API arată erori `500`/`503` tocmai pe `/api/v1/payments`. Acesta este tipul de corelare pe care un tester o aduce într-o discuție și pe care un simplu „4 teste picate” nu o arată.

### 7.4 Pasul 3: raportul devine un script de CI

Ce ai rulat de mână azi trebuie să ruleze singur la fiecare build. Îl punem într-un script cu trei îmbunătățiri importante: `set -euo pipefail` (orice eroare oprește scriptul), verificarea fișierelor de intrare (cu mesaj pe **stderr** și cod de ieșire 2) și un cod de ieșire care reflectă rezultatul testelor:

```bash
#!/usr/bin/env bash
# build_report.sh – generează raportul de execuție din rezultatele testelor și din log-ul API
set -euo pipefail

RESULTS="${1:-/app/test_results.csv}"
API_LOG="${2:-/var/log/api_access.log}"
OUT="${3:-/tmp/raport_ci.md}"

for f in "$RESULTS" "$API_LOG"; do
  [[ -r "$f" ]] || { echo "EROARE: nu pot citi $f" >&2; exit 2; }
done

total=$(tail -n +2 "$RESULTS" | wc -l)
failed=$(awk -F, '$4=="FAILED"' "$RESULTS" | wc -l)
errors_5xx=$(grep -c 'status=5' "$API_LOG" || true)

{
  echo "# Raport de execuție"
  echo
  echo "| Indicator | Valoare |"
  echo "|---|---|"
  echo "| Teste rulate | $total |"
  echo "| Teste picate | $failed |"
  echo "| Erori 5xx în API | $errors_5xx |"
  echo
  echo "## Teste picate"
  awk -F, '$4=="FAILED" {printf "- %s %s (%s, %d ms)\n", $1, $3, $6, $5}' "$RESULTS"
  echo
  echo "## Utilizatori afectați de erori 5xx"
  grep 'status=5' "$API_LOG" | grep -o 'user=[a-z_]*' | cut -d= -f2 |
    sort | uniq -c | sort -rn | awk '{printf "- %s (cereri: %d)\n", $2, $1}'
} > "$OUT"

echo "Raport generat: $OUT ($failed teste picate)" >&2
[[ "$failed" -eq 0 ]]
```

Câteva detalii merită explicate:

- `"${1:-/app/test_results.csv}"` înseamnă „primul argument, iar dacă lipsește, valoarea implicită”. Scriptul merge și fără argumente, și cu alte fișiere.
- `grep -c ... || true` este necesar din cauza lui `set -e`: dacă nu există nicio eroare `5xx`, `grep -c` afișează `0`, dar se termină cu codul 1, iar `set -e` ar opri scriptul tocmai în cazul fericit.
- Mesajul „Raport generat” merge pe **stderr** (`>&2`), ca să nu se amestece cu datele dacă cineva redirecționează stdout-ul scriptului.
- Ultimul rând, `[[ "$failed" -eq 0 ]]`, dă codul de ieșire al întregului script: 0 dacă nu a picat niciun test, 1 altfel. Așa, pasul de CI devine roșu exact când trebuie.

Și rularea lui:

```console
qa@ubuntu:~$ bash build_report.sh
Raport generat: /tmp/raport_ci.md (4 teste picate)
qa@ubuntu:~$ echo "cod de ieșire: $?"
cod de ieșire: 1
qa@ubuntu:~$ cat /tmp/raport_ci.md
# Raport de execuție

| Indicator | Valoare |
|---|---|
| Teste rulate | 15 |
| Teste picate | 4 |
| Erori 5xx în API | 6 |

## Teste picate
- T003 cart_add_product (ana_qa, 1530 ms)
- T005 checkout_card_declined (ana_qa, 2875 ms)
- T009 post_payment_500 (mihai_po, 3012 ms)
- T014 search_diacritics_ș_ț (ana_qa, 1250 ms)

## Utilizatori afectați de erori 5xx
- ana_qa (cereri: 3)
- mihai_po (cereri: 1)
- dan_dev (cereri: 1)
- admin_master (cereri: 1)
qa@ubuntu:~$ bash build_report.sh /app/lipsa.csv
EROARE: nu pot citi /app/lipsa.csv
qa@ubuntu:~$ echo "cod de ieșire: $?"
cod de ieșire: 2
```

Scriptul a generat raportul și s-a terminat cu codul **1**, pentru că există teste picate: pipeline-ul de CI va fi corect marcat ca eșuat, dar cu raportul atașat. Cu un fișier de intrare care nu există, mesajul de eroare a apărut pe stderr, iar codul de ieșire **2** spune clar că e o problemă de infrastructură, nu de teste.

> 💡 Știai că? Instrumentele de CI pot afișa direct un astfel de raport Markdown. În GitHub Actions, orice text adăugat în fișierul indicat de variabila `$GITHUB_STEP_SUMMARY` apare pe pagina rulării: `bash build_report.sh; cat /tmp/raport_ci.md >> "$GITHUB_STEP_SUMMARY"`. Detaliile despre pipeline-urile de CI le vedem în Sesiunea 6.

#### 💡 Analogia QualiAdept: „Buletinul meteo”

Un buletin meteo nu îți arată milioanele de măsurători ale stațiilor meteo. Îți spune: „maxima 12 grade, ploaie după-amiază, vânt puternic în vest”. În spate, cineva a filtrat, a grupat, a făcut medii și a ales ce contează. Raportul tău de testare este buletinul meteo al build-ului: din 40 de cereri și 15 teste, echipa află în 20 de secunde de citit unde „plouă” (plățile) și pe cine afectează.

---

#### 🕵️ Ochiul de Tester: un raport automat trebuie testat ca orice alt cod

Scriptul de raport este cod și are bug-uri ca orice cod. Testează-l cu date pe care le controlezi: un CSV **fără** teste picate (codul de ieșire trebuie să fie 0, iar secțiunea „Teste picate” să fie goală, nu să lipsească), un log **fără** erori `5xx` (raportul trebuie să spună „0”, nu să se oprească), un fișier **lipsă** (cod 2, mesaj clar) și un CSV cu **antet schimbat** (o coloană nouă adăugată la mijloc mută `status` din câmpul 4 în câmpul 5, iar totul se strică fără nicio eroare). Arhiva sesiunii conține `tests/run_tests.sh`, care face aceste verificări automat.

---

#### 🧪 Exercițiu de reflexie

Raportul nostru numără testele picate după textul `FAILED` din coloana 4. Ce se întâmplă dacă, într-o versiune nouă, framework-ul de test scrie `failed` (cu litere mici) sau `ERROR` pentru testele care au căzut din cauza mediului, nu a aplicației? Cum ai modifica raportul ca să facă diferența între **bug în aplicație** și **problemă de mediu**, și de ce contează diferența aceasta pentru echipă?

## **Capitolul 8: Matricea de Decizie QualiAdept 🧭**

**🧠 Perspectivă**

Ai învățat în această sesiune peste 15 comenzi și operatori. În practică, problema nu este să ți-i amintești pe toți, ci să alegi repede unealta potrivită pentru întrebarea pe care o ai. Matricea de mai jos este „fișa de decizie” pe care o poți ține lângă terminal.

| Întrebarea ta | Unealta potrivită | Exemplu | Când NU e potrivită |
|---|---|---|---|
| Ce rânduri conțin X? | `grep` | `grep 'status=5' api.log` | când ai nevoie doar de o coloană din rând |
| Câte rânduri conțin X? | `grep -c` | `grep -c ERROR app.log` | când vrei numărul de apariții, nu de rânduri (`grep -o X \| wc -l`) |
| Doar bucata care se potrivește | `grep -o` | `grep -o 'user=[a-z_]*'` | când ai nevoie de contextul (rândul întreg) |
| O coloană cu separator simplu | `cut -d -f` | `cut -d, -f4 results.csv` | spații multiple, ghilimele CSV |
| O coloană din text aliniat cu spații | `awk '{print $N}'` | `awk '{print $(NF-1)}' nginx.log` | când un `cut` simplu e suficient |
| Filtrare după valoarea unei coloane | `awk 'cond'` | `awk -F, '$5 > 1000'` | căutare de text oriunde în rând (`grep`) |
| Totaluri, medii, maxime | `awk ... END` | `awk -F, '{s+=$5} END {print s}'` | calcule statistice complexe (Python) |
| Grupare și numărare | `sort \| uniq -c \| sort -rn` sau `awk 'c[$k]++'` | `cut -d, -f4 f \| sort \| uniq -c` | date nesortate fără `sort` înainte |
| Valori unice | `sort -u` | `grep -o 'user=[a-z_]*' f \| sort -u` | când contează ordinea originală |
| Primele / ultimele N | `head -n N` / `tail -n N` | `sort -rn \| head -n 3` | `tail -f` pentru urmărire live (Sesiunea 2) |
| Înlocuire de text | `sed 's/a/b/g'` | `sed 's/staging/qa/g' config.json` | modificarea structurată a JSON-ului (`jq`) |
| Modificarea fișierului pe loc | `sed -i.bak` | `sed -i.bak 's/true/false/' cfg` | fără backup sau pe producție |
| Acțiune pentru fiecare element | `xargs -I{}` | `... \| xargs -I{} echo rerun {}` | nume cu spații fără `-print0`/`-0` |
| Salvare și afișare simultan | `tee` / `tee -a` | `./run.sh 2>&1 \| tee run.log` | fără `pipefail` dacă îți pasă de codul de ieșire |
| Separarea rezultatelor de erori | `> out 2> err` | `./run.sh > ok.txt 2> err.txt` | când vrei ordinea cronologică (`2>&1`) |
| Tot jurnalul într-un fișier | `> f 2>&1` | `./run.sh > full.log 2>&1` | invers: `2>&1 > f` |
| Ignorarea zgomotului | `> /dev/null` | `curl -s url > /dev/null` | `2>/dev/null` care ascunde cauza unui bug |

> 💡 Știai că? Pentru fișiere JSON (răspunsuri de API, configurări), unealta potrivită nu este `sed` sau `awk`, ci **`jq`**, un „awk pentru JSON” (`jq '.database.host' config.json`). Pentru CSV-uri complicate există `csvkit` sau, mai simplu, câteva rânduri de Python cu modulul `csv`, pe care le-ai învățat în Python for Test Automation. Linia de comandă e excelentă pentru 80% din cazuri. Un tester bun recunoaște și cele 20% în care trebuie să schimbe unealta.

#### 🧪 Exercițiu de reflexie

Alege trei întrebări pe care ți le pui des despre aplicația pe care o testezi („câte comenzi au eșuat azi?”, „ce utilizator primește cele mai multe 401?”, „ce test e cel mai lent?”). Pentru fiecare, găsește rândul potrivit din matrice și scrie pipeline-ul pe care l-ai folosi.

## **Capitolul 9: 🛡️ The Tester's Eye & AI Guardrails**

**🧠 Perspectivă**

Asistenții AI sunt excelenți la generat one-liner-e Bash. Îi întrebi „cum număr utilizatorii unici cu erori din log?” și primești în două secunde un pipeline care pare perfect. Problema este că un pipeline greșit nu dă eroare: **dă un număr greșit**, care arată la fel de convingător ca unul corect. Iar o comandă distructivă greșită (`sed -i`, `xargs rm`) nu îți dă a doua șansă. Rolul tău ca tester este să tratezi comanda generată ca pe un cod primit la code review.

### 9.1 Șapte greșeli tipice în pipeline-urile generate de AI

| # | Sugestia AI (problematică) | Ce e greșit | Varianta corectă |
|---|---|---|---|
| 1 | `grep -o 'user=[a-z_]*' api.log \| uniq \| wc -l` | `uniq` fără `sort` numără greșit (33 în loc de 6) | `... \| sort -u \| wc -l` |
| 2 | `./run_tests.sh 2>&1 > full.log` | ordinea inversă: erorile rămân pe ecran | `./run_tests.sh > full.log 2>&1` |
| 3 | `./run_tests.sh \| tee report.txt` ca ultim pas în CI | codul de ieșire devine cel al lui `tee` (0), CI rămâne verde | `set -o pipefail` înainte |
| 4 | `awk -F, '{s+=$5} END {print s/NR}' results.csv` | antetul e numărat în `NR`, media iese mai mică | `NR>1 {s+=$5; n++} END {print s/n}` |
| 5 | `grep -c ERROR *.log` ca „total de erori” | afișează un număr pe fișier, nu un total, iar log-urile cu `status=500` nu conțin „ERROR” | `cat *.log \| grep -c ERROR` plus căutarea după `status=5` |
| 6 | `sed -i 's/debug": true/debug": false/' config.json` pe server | fără backup, iar pe macOS sintaxa diferă | `sed -i.bak '...'` și verificare cu `grep` |
| 7 | `find . -name '*.log' \| xargs rm` | numele cu spații sunt rupte, ștergeri neașteptate | `find . -name '*.log' -print0 \| xargs -0 echo rm`, apoi `-delete` |

### 9.2 Lista de verificare înainte să rulezi un pipeline primit

1. **Citește-l de la stânga la dreapta** și spune cu voce tare ce face fiecare segment. Dacă nu poți explica o bucată, nu o rula.
2. **Rulează-l pe bucăți.** Taie-l după primul `|`, apoi după al doilea, și uită-te la rezultatul intermediar.
3. **Verifică un caz de mână.** Dacă pipeline-ul spune „4 utilizatori”, numără-i tu din rândurile filtrate.
4. **Caută cuvintele periculoase:** `rm`, `-i`, `>` spre un fișier existent, `mv`, `chmod -R`, `| sh`, `| bash`. Pentru ele, întâi rulează cu `echo` în față.
5. **Verifică codul de ieșire** cu `echo $?` și `PIPESTATUS`, mai ales dacă pipeline-ul ajunge într-un script de CI.
6. **Testează cazurile limită:** fișier gol, fișier lipsă, niciun rezultat, nume cu spații, CSV cu `\r\n`.
7. **Nu lipi date reale în chat-ul AI.** Maschează e-mailurile, IP-urile și tokenurile cu `sed` înainte (secțiunea 6.2) sau dă-i asistentului doar 3–4 rânduri sintetice cu aceeași structură.

#### 🕵️ Ochiul de Tester: cere-i AI-ului și testul, nu doar comanda

Un prompt mai bun decât „scrie-mi comanda care…” este: „scrie-mi comanda care… **și trei rânduri de date de test pe care să o verific, inclusiv un caz limită**”. Răspunsul te obligă să rulezi pipeline-ul pe date cunoscute înainte să-l rulezi pe log-ul real. Iar dacă asistentul nu poate produce un exemplu care să-i confirme propria comandă, ai aflat ceva important despre comandă.

---

> 💡 Știai că? O comandă de forma `curl -s https://exemplu.com/install.sh | bash`, întâlnită des în documentații și sugerată frecvent de asistenții AI, descarcă un script de pe internet și îl execută **imediat**, fără ca tu să-l fi citit. Pe o mașină de test conectată la rețeaua companiei, regula sigură este: descarci (`curl -o install.sh`), citești (`less install.sh`) și abia apoi rulezi.

#### ⌨️ Terminal QualiAdept: code review pentru un one-liner

Un coleg ți-a trimis, „generat de AI și verificat”, pipeline-ul `cat /var/log/api_access.log | grep status=5 | cut -d' ' -f2 | uniq | wc -l` și susține că sunt 5 utilizatori afectați. Rulează-l pe bucăți, găsește cele două probleme și scrie varianta corectă. Răspunsul este în Anexă (Exercițiul 3.8).

## **Capitolul 10: 💻 Provocări Interactive în Terminal**

**🧠 Perspectivă**

Teoria fără exercițiu se uită în câteva zile. Provocările de mai jos rulează direct în **terminalul interactiv din LMS** (pagina Sesiunii 3 pe lms.qualiadept.eu): scrii comenzile în editor, apeși **Rulează** și vezi ieșirea, apoi **Verifică**, iar LMS-ul rulează testele automate descrise la fiecare provocare. Fiecare provocare pornește din același sistem de fișiere de laborator (`/var/log/app.log`, `/var/log/nginx_access.log`, `/app/users.csv`, `/app/config.json`, `/tmp` gol), deci ce ai creat într-o provocare nu se păstrează în următoarea.

> 💡 Știai că? Testele LMS verifică **rezultatul**, nu forma exactă a comenzii: conținutul ieșirii (stdout), fișierele create și, la unele provocări, codul de ieșire. Orice soluție corectă trece, nu doar cea din Anexă. Soluțiile de referință au fost rulate și pe **bash 5.2 real**, pornind de la aceleași fișiere, iar rezultatul lor apare în Anexă.

### Provocarea 1: Raportul de erori – stdout și stderr separat

**Scenariu:** Pipeline-ul atașează la build un raport text, iar erorile tehnice ale scriptului trebuie să ajungă într-un fișier separat, nu în raport.

**Dificultate:** ușor · **Concepte:** > · >> · 2> · wc -l  
**Material:** Sesiunea 3 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s3-c1"
  :title="linux_s3_c1_title"
  :description="linux_s3_c1_description"
  :initial-code="linux_s3_c1_initialCode"
  :test-cases="linux_s3_c1_tests"
  :solution="linux_s3_c1_solution"
  :hint="linux_s3_c1_hint"
/>

---

### Provocarea 2: Utilizatorii activi pentru testul de login

**Scenariu:** Testul de login parametrizat citește lista de conturi dintr-un fișier text. Conturile dezactivate nu au voie să apară în listă.

**Dificultate:** ușor · **Concepte:** grep · cut -d -f · | · wc -l  
**Material:** Sesiunea 3 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s3-c2"
  :title="linux_s3_c2_title"
  :description="linux_s3_c2_description"
  :initial-code="linux_s3_c2_initialCode"
  :test-cases="linux_s3_c2_tests"
  :solution="linux_s3_c2_solution"
  :hint="linux_s3_c2_hint"
/>

---

### Provocarea 3: Distribuția codurilor HTTP

**Scenariu:** În raportul de regresie vrei o imagine rapidă: câte cereri au reușit și câte au căzut cu 500.

**Dificultate:** mediu · **Concepte:** awk · sort · uniq -c · sort -rn  
**Material:** Sesiunea 3 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s3-c3"
  :title="linux_s3_c3_title"
  :description="linux_s3_c3_description"
  :initial-code="linux_s3_c3_initialCode"
  :test-cases="linux_s3_c3_tests"
  :solution="linux_s3_c3_solution"
  :hint="linux_s3_c3_hint"
/>

---

### Provocarea 4: Cât a costat incidentul 500?

**Scenariu:** Echipa de backend vrea în tichet un rezumat cifric al incidentului, nu tot log-ul.

**Dificultate:** mediu · **Concepte:** awk · condiții awk / awk conditions · END · sumă / sum  
**Material:** Sesiunea 3 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s3-c4"
  :title="linux_s3_c4_title"
  :description="linux_s3_c4_description"
  :initial-code="linux_s3_c4_initialCode"
  :test-cases="linux_s3_c4_tests"
  :solution="linux_s3_c4_solution"
  :hint="linux_s3_c4_hint"
/>

---

### Provocarea 5: Serviciul cu cele mai multe erori

**Scenariu:** La retrospectiva sprintului arăți ce componentă a generat cele mai multe erori – un pipeline de o linie, refolosibil în CI.

**Dificultate:** avansat · **Concepte:** grep · awk · tr -d · sort | uniq -c · head · tee  
**Material:** Sesiunea 3 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s3-c5"
  :title="linux_s3_c5_title"
  :description="linux_s3_c5_description"
  :initial-code="linux_s3_c5_initialCode"
  :test-cases="linux_s3_c5_tests"
  :solution="linux_s3_c5_solution"
  :hint="linux_s3_c5_hint"
/>

---

### Provocarea 6: Date de test CSV pentru testul de roluri

**Scenariu:** Testul data-driven pentru permisiuni are nevoie de un CSV mic, generat din sursa de adevăr, nu scris de mână.

**Dificultate:** avansat · **Concepte:** awk -F, · NR>1 · printf / print · >  
**Material:** Sesiunea 3 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s3-c6"
  :title="linux_s3_c6_title"
  :description="linux_s3_c6_description"
  :initial-code="linux_s3_c6_initialCode"
  :test-cases="linux_s3_c6_tests"
  :solution="linux_s3_c6_solution"
  :hint="linux_s3_c6_hint"
/>

## **Capitolul 11: Recapitulare, fișa de comenzi și misiunea practică 🎯**

**🧠 Perspectivă**

Ai parcurs drumul complet: de la ideea lui McIlroy din 1964 la un script de raportare care rulează în CI. Înainte de misiunea finală, iată totul pe o singură pagină. Păstreaz-o la îndemână în primele săptămâni, până când rețetele devin reflexe.

### 11.1 Fișa de comenzi a sesiunii

| Comandă / operator | Ce face | Exemplu din sesiune |
|---|---|---|
| `\|` | stdout-ul din stânga devine stdin-ul din dreapta | `grep 'status=5' api.log \| wc -l` |
| `>` / `>>` | stdout în fișier: suprascrie / adaugă | `echo "Rularea 2" >> history.log` |
| `2>` / `2>>` | stderr în fișier | `./run_tests.sh 2> errors.txt` |
| `> f 2>&1` / `&> f` | ambele fluxuri în același fișier | `./run_tests.sh > all.txt 2>&1` |
| `< f` | fișierul devine stdin | `wc -l < users.csv` |
| `/dev/null` | aruncă ieșirea | `./run_tests.sh > /dev/null 2>&1` |
| `$?` | codul de ieșire al ultimei comenzi | `echo $?` → `1` |
| `set -o pipefail` | pipeline-ul eșuează dacă orice comandă eșuează | `set -euo pipefail` în scripturi |
| `tee f` / `tee -a f` | ecran și fișier simultan | `./run_tests.sh 2>&1 \| tee run.log` |
| `sort` (`-n -r -u -t -k`) | sortare | `sort -t= -k6,6nr api.log` |
| `uniq` / `uniq -c` | elimină / numără duplicatele alăturate | `sort \| uniq -c \| sort -rn` |
| `wc -l` | numără rândurile | `grep ... \| wc -l` |
| `head -n N` / `tail -n N` / `tail -n +2` | primele N / ultimele N / fără antet | `sort -rn \| head -n 3` |
| `grep -o` / `grep -c` / `grep -E` | doar potrivirea / număr de rânduri / regex extins | `grep -o 'user=[a-z_]*'` |
| `cut -d SEP -f N` / `cut -c A-B` | câmpuri / caractere | `cut -d, -f1,4 results.csv` |
| `awk -F SEP 'model {acțiune}'` | filtrare, calcule, grupare | `awk -F, '$4=="FAILED" {print $1}'` |
| `$1 … $NF`, `NR`, `END` | câmpuri, nr. rând, final | `awk '{print $(NF-1)}' nginx.log` |
| `printf` (în awk) | ieșire formatată | `printf "%-5s %6d ms\n", $1, $5` |
| `sed 's/a/b/g'` | înlocuire | `sed 's/,/;/g' users.csv` |
| `sed -n 'N,Mp'` / `sed '/re/d'` | extragere / ștergere de rânduri | `sed -n '3,5p' app.log` |
| `sed -i.bak` | modificare pe loc, cu backup | `sed -i.bak 's/true/false/' config.json` |
| `xargs` / `-n N` / `-I{}` / `-0` | rânduri în argumente | `... \| xargs -I{} echo "Re-rulez {}"` |
| `{ ...; } > f` | grupează ieșirea mai multor comenzi | raportul din Capitolul 7 |

### 11.2 Cele cinci idei de reținut

1. **Datele pe stdout, mesajele pe stderr, verdictul în codul de ieșire.** CI-ul citește doar codul de ieșire.
2. **`> f 2>&1`, nu `2>&1 > f`.** Redirecționările se citesc de la stânga la dreapta.
3. **`sort` înainte de `uniq`.** Rețeta `sort | uniq -c | sort -rn` este tabelul tău de frecvențe.
4. **`awk` pentru coloane și calcule, `sed` pentru înlocuiri, `cut` pentru tăieturi simple.** Nu sări peste antet și nu uita de separatorii ascunși.
5. **Construiește pipeline-ul pas cu pas, rulează comenzile distructive întâi cu `echo` și pune `set -euo pipefail` în orice script.**

### 11.3 Misiunea practică: raportul de sprint

**Context.** Ești testerul echipei „Checkout”. Mâine are loc sprint review-ul pentru Sprintul 42, iar test lead-ul îți cere un raport text de maximum 15 rânduri, generat dintr-o singură comandă, pe care să-l poți rula din nou după fiecare build.

**Cerințe.** Raportul `/tmp/sprint_report.txt` trebuie să conțină, în această ordine:

1. un titlu: `RAPORT SPRINT 42 – API staging`;
2. numărul total de cereri din `/var/log/api_access.log`;
3. numărul de erori `5xx`;
4. cele mai lente 3 cereri: durata, metoda, calea și statusul, aliniate;
5. utilizatorii afectați de erorile `5xx`, pe un singur rând, separați prin virgulă;
6. numărul de teste picate din `/app/test_results.csv`, pe fiecare suită.

Raportul trebuie să fie și afișat pe ecran, și salvat în fișier, dintr-o singură rulare.

**Criterii de succes.** Rezultatul tău trebuie să conțină cifrele corecte (40 de cereri, 6 erori `5xx`, 4 utilizatori afectați, 4 teste picate în 3 suite), iar comanda trebuie să funcționeze fără modificări pe un log nou cu același format. Pentru bonus, transformă comanda într-un script `sprint_report.sh` cu `set -euo pipefail`, care primește log-ul și CSV-ul ca argumente.

**Indicii.** Grupează cu `{ ...; }`, salvează cu `tee`. Pentru rândul de utilizatori, comanda `paste -sd, -` lipește rândurile primite pe stdin într-unul singur, separat prin virgulă. Soluția completă, rulată pe bash real, este în Anexă.

### 11.4 Ce urmează

În Sesiunea 4 ne ocupăm de întrebarea pe care ai văzut-o deja de două ori în această sesiune: de ce un script dă **`Permission denied`** și ce înseamnă codul de ieșire **126**. Vom citi permisiunile `rwx`, le vom schimba cu `chmod` (simbolic și octal), vom proteja cheile SSH și fișierele cu secrete și vom vedea de ce un container de test nu ar trebui să ruleze ca `root`.

## **Capitolul Bonus: Incidente reale 🔥**

**🧠 Perspectivă**

Fiecare sesiune QualiAdept se încheie cu povești adevărate, pentru că lecțiile scrise cu bani, timp sau date pierdute se rețin cel mai bine. Cele trei de mai jos sunt legate direct de ce ai învățat azi: puterea compunerii uneltelor mici, valoarea (și zgomotul) din log-uri și pericolul unui singur caracter greșit într-o comandă.

### Incidentul 1: Doug McIlroy vs. Donald Knuth: 6 rânduri contra 10 pagini (1986)

**Ce s-a întâmplat.** În 1986, Jon Bentley ținea în revista *Communications of the ACM* rubrica „Programming Pearls”. Pentru numărul din iunie l-a rugat pe **Donald Knuth**, autorul monumentalei serii *The Art of Computer Programming*, să ilustreze metoda lui de „programare literată” cu o problemă simplă: citește un text și afișează cele mai frecvente *k* cuvinte, împreună cu numărul lor de apariții. Knuth a scris un program elegant, de aproximativ zece pagini, cu o structură de date construită special pentru problemă. Bentley l-a rugat apoi pe **Doug McIlroy** să-l recenzeze. McIlroy a lăudat programul, dar a arătat că aceeași problemă se rezolvă cu un pipeline de **șase comenzi Unix**:

```bash
tr -cs A-Za-z '\n' |
tr A-Z a-z |
sort |
uniq -c |
sort -rn |
sed ${1}q
```

Iată pipeline-ul lui McIlroy, rulat pe log-ul aplicației noastre (cu `5` în loc de `${1}`):

```console
qa@ubuntu:~$ tr -cs A-Za-z '\n' < /var/log/app.log | tr A-Z a-z | sort | uniq -c | sort -rn | sed 5q
      5 info
      4 user
      3 error
      2 successful
      2 status
```

Primul `tr` transformă orice secvență de caractere care nu sunt litere într-un rând nou (fiecare cuvânt ajunge pe rândul lui), al doilea `tr` trece totul la litere mici, apoi recunoști rețeta din Capitolul 4, iar `sed 5q` înseamnă „afișează primele 5 rânduri și oprește-te”, adică un `head -n 5` din anii '70.

**Lecția pentru testeri.** Nu e o poveste despre cine a „câștigat”. Programul lui Knuth era mai eficient și o capodoperă de documentare. Ideea lui McIlroy a fost alta: **un pipeline din unelte testate de mii de oameni are mult mai puține locuri în care să se ascundă un bug decât zece pagini de cod nou.** Când ai de analizat un log sau un CSV, întreabă-te întâi dacă problema nu se rezolvă compunând unelte existente. Și invers: când pipeline-ul devine ilizibil, e semnul că ai nevoie de un script adevărat.

### Incidentul 2: Target: alarmele au sunat, dar s-au pierdut în zgomot (2013)

**Ce s-a întâmplat.** În noiembrie 2013, atacatori care obținuseră datele de acces ale unui furnizor de servicii de climatizare au pătruns în rețeaua lanțului american de magazine **Target** și au instalat programe malițioase pe casele de marcat. Potrivit unei investigații publicate de Bloomberg Businessweek în martie 2014, sistemul de detecție pe care Target îl cumpărase cu câteva luni înainte a **semnalat** activitatea suspectă, iar echipa de securitate care monitoriza alertele a transmis avertismentele mai departe. Alertele nu au fost tratate la timp, printre multe altele zilnice. Atacul a fost oprit abia după ce autoritățile americane au anunțat compania, la jumătatea lui decembrie. Datele a aproximativ **40 de milioane de carduri** și informațiile personale a până la **70 de milioane de clienți** au fost compromise, iar costurile pentru companie au ajuns la sute de milioane de dolari.

**Legătura cu sesiunea.** Informația exista în log-uri și în alerte. Lipsea **filtrarea**: capacitatea de a separa semnalul important de zgomotul de fond. Este exact problema pe care o rezolvi la scară mică cu `grep`, `sort | uniq -c` și un raport care pune primele trei probleme în față. Un raport care listează 500 de avertismente egale nu ajută pe nimeni. Unul care spune „6 erori `5xx`, jumătate pe plăți, 4 utilizatori afectați” cere acțiune.

**Lecția pentru testeri.** Când construiești un raport sau o alertă automată, testează-l și pentru **zgomot**, nu doar pentru corectitudine: câte rânduri produce într-o zi normală? Dacă răspunsul e „sute”, oamenii vor învăța să-l ignore, iar ziua în care contează va arăta ca toate celelalte.

![Foto 6 — Un magazin Target din Statele Unite](/images/sessions/linux-for-testing/photos/lx_s3_target.jpg)

*Foto 6 — Un magazin Target din Statele Unite. Breșa din 2013 a început cu datele de acces ale unui furnizor extern. Sursa: Winnebaggo, Wikimedia Commons, licență CC0 (dedicare în domeniul public) (https://commons.wikimedia.org/wiki/File:Target_store_in_Stuart,_FL.jpg).*

### Incidentul 3: Bumblebee: un spațiu în plus a șters `/usr` (2011)

**Ce s-a întâmplat.** În 2011, proiectul open-source **Bumblebee** aducea pe Linux suportul pentru plăcile grafice duble NVIDIA Optimus din laptopuri. Scriptul de instalare conținea o comandă care trebuia să șteargă un director de configurare vechi, `/usr/lib/nvidia-current/xorg/xorg`. Din cauza unui **singur spațiu** strecurat în cale, comanda a devenit:

```bash
rm -rf /usr /lib/nvidia-current/xorg/xorg
```

Pentru shell, spațiul separă argumentele. `rm` a primit două căi: prima era **întregul director `/usr`**, adică aproape toate programele sistemului. Utilizatorii care au rulat scriptul cu drepturi de administrator au rămas cu un sistem inutilizabil. Corecția a fost un commit de un caracter, iar discuția de pe GitHub de sub el a devenit una dintre cele mai cunoscute (și mai amuzante) din istoria platformei.

**Legătura cu sesiunea.** Este aceeași problemă ca în secțiunea 6.6: **spațiile împart argumentele.** Fie că scrii o cale de mână, o construiești dintr-o variabilă sau o dai prin `xargs`, un spațiu neașteptat schimbă complet sensul comenzii.

**Lecția pentru testeri.** Scripturile de instalare și de curățare sunt cod de producție și merită revizuite cu cea mai mare atenție, tocmai pentru că rulează rar și cu drepturi mari. Trei obiceiuri ar fi oprit incidentul: **rularea întâi cu `echo` în față**, **căi între ghilimele** și un **test automat** care rulează scriptul de instalare într-un container de unică folosință și verifică apoi că `/usr/bin/bash` există încă. Sesiunea 4 adaugă al patrulea: nu rula ca `root` ce nu are nevoie de `root`.

## **Anexa: Soluții**

### Exercițiul 3.1: prima privire asupra datelor (Capitolul 1)

```console
qa@ubuntu:~$ wc -l /var/log/app.log /var/log/nginx_access.log
   9 /var/log/app.log
   7 /var/log/nginx_access.log
  16 total
qa@ubuntu:~$ grep -c ERROR /var/log/app.log
3
qa@ubuntu:~$ grep ERROR /var/log/app.log | grep -c PaymentGateway
2
```

`app.log` are 9 rânduri și 3 erori, dintre care 2 de la `PaymentGateway`. Al doilea `grep` primește prin pipe doar rândurile cu `ERROR` și le numără pe cele care conțin `PaymentGateway`.

### Exercițiul 3.2: coduri de ieșire (Capitolul 2)

```console
qa@ubuntu:~$ grep ERROR /var/log/app.log
2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
2026-10-31 10:01:12 ERROR [PaymentGateway] Transaction declined: INSUFFICIENT_FUNDS user=101 code=PAY_ERR_04
2026-10-31 10:04:22 ERROR [DatabasePool] Deadlock detected in table orders_queue on thread pool worker-3
qa@ubuntu:~$ echo $?
0
qa@ubuntu:~$ grep FATAL /var/log/app.log
qa@ubuntu:~$ echo $?
1
qa@ubuntu:~$ grep ERROR /var/log/nu_exista.log
grep: /var/log/nu_exista.log: No such file or directory
qa@ubuntu:~$ echo $?
2
```

`0` = a găsit cel puțin un rând, `1` = a rulat corect, dar nu a găsit nimic, `2` = eroare (fișierul nu există). Un script de test trebuie să trateze diferit cazurile 1 și 2: „nicio eroare în log” este o veste bună, „log-ul lipsește” este o problemă de mediu.

### Exercițiul 3.3: jurnalul rulărilor (Capitolul 3)

```console
qa@ubuntu:~$ echo "Rularea 1: PASSED" > /tmp/jurnal.txt
qa@ubuntu:~$ echo "Rularea 2: FAILED" >> /tmp/jurnal.txt
qa@ubuntu:~$ echo "Rularea 3: PASSED" >> /tmp/jurnal.txt
qa@ubuntu:~$ cat /tmp/jurnal.txt
Rularea 1: PASSED
Rularea 2: FAILED
Rularea 3: PASSED
qa@ubuntu:~$ cat /tmp/jurnal.txt | wc -l
3
qa@ubuntu:~$ echo "Rularea 4: PASSED" >> /tmp/jurnal.txt
qa@ubuntu:~$ cat /tmp/jurnal.txt | wc -l
4
```

Primul rând se scrie cu `>` (creează sau golește fișierul), următoarele cu `>>`. Pentru a patra rulare folosești tot `>>`. Un `>` ar fi lăsat în fișier doar ultimul rând.

### Exercițiul 3.4: tabelul de frecvențe (Capitolul 4)

```console
qa@ubuntu:~$ awk '{print $3}' /var/log/app.log | sort | uniq -c | sort -rn
      5 INFO
      3 ERROR
      1 WARN
qa@ubuntu:~$ grep ERROR /var/log/app.log | awk '{print $4}' | sort -u
[DatabasePool]
[PaymentGateway]
qa@ubuntu:~$ grep -c INFO /var/log/app.log
5
qa@ubuntu:~$ grep -c WARN /var/log/app.log
1
qa@ubuntu:~$ grep -c ERROR /var/log/app.log
3
```

Cu `awk '{print $3}'` extragi nivelul (al treilea cuvânt, după dată și oră), iar rețeta `sort | uniq -c | sort -rn` face restul. Componentele care au dat erori sunt `DatabasePool` și `PaymentGateway`. Cu `awk '{print $4}'` ele apar cu tot cu parantezele drepte, pe care le poți elimina cu `tr -d '[]'`. Ultimele trei comenzi arată varianta „fără awk”, câte un `grep -c` pe nivel.

### Exercițiul 3.5: analiza rulării de teste (Capitolul 5)

```console
qa@ubuntu:~$ awk -F, '$2=="api" {print $1, $5}' /app/test_results.csv
T007 95
T008 188
T009 3012
T010 77
T013 64
T015 21
qa@ubuntu:~$ awk -F, 'NR>1 {s += $5} END {printf "Durata totală: %.2f s\n", s/1000}' /app/test_results.csv
Durata totală: 15.09 s
qa@ubuntu:~$ awk -F, 'NR>1 {n[$2]++; d[$2] += $5} END {for (s in n) printf "%-11s %2d teste, medie %7.1f ms\n", s, n[s], d[s]/n[s]}' /app/test_results.csv | sort
api          6 teste, medie   576.2 ms
regression   5 teste, medie  1647.8 ms
smoke        4 teste, medie   848.0 ms
```

Rularea a durat în total 15,09 secunde. Suita `regression` este cea mai lentă în medie (1,6 secunde pe test), deci este prima candidată pentru paralelizare. Bucla `for (s in n)` nu garantează ordinea, de aceea rezultatul trece prin `sort`.

### Exercițiul 3.6: pregătirea unui fișier pentru alt mediu (Capitolul 6)

```console
qa@ubuntu:~$ sed 's/staging/qa/g' /app/config.json | grep qa
  "environment": "qa",
    "host": "db.qa.local",
    "name": "qa_ecommerce"
qa@ubuntu:~$ sed -E 's/^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+/x.x.x.x/' /var/log/nginx_access.log | head -n 3
x.x.x.x - - [31/Oct/2026:10:00:01 +0200] "POST /api/v1/login HTTP/1.1" 200 145
x.x.x.x - - [31/Oct/2026:10:00:15 +0200] "POST /api/v1/orders HTTP/1.1" 201 320
x.x.x.x - - [31/Oct/2026:10:01:02 +0200] "POST /api/v1/payments HTTP/1.1" 500 89
qa@ubuntu:~$ sed -n '2,4p' /app/users.csv
1,admin_master,admin@qualiadept.ro,admin,active
2,elena_tester,elena@qa.ro,qa_engineer,active
3,dan_dev,dan@dev.ro,developer,active
```

Observă că `s/staging/qa/g` a schimbat **și** numele host-ului bazei de date (`db.staging.local` → `db.qa.local`). Poate e exact ce vrei, poate nu. O înlocuire globală trebuie verificată întotdeauna pe rezultat, nu doar pe intenție.

### Exercițiul 3.7: notificări pentru responsabili (Capitolul 6)

```console
qa@ubuntu:~$ awk -F, '$4=="FAILED" {print $6}' /app/test_results.csv | sort -u | xargs -I{} echo "Trimit notificare către {}"
Trimit notificare către ana_qa
Trimit notificare către mihai_po
```

`sort -u` garantează că fiecare responsabil primește o singură notificare, chiar dacă `ana_qa` are trei teste picate.

### Exercițiul 3.8: code review pentru un one-liner (Capitolul 9)

```console
qa@ubuntu:~$ cat /var/log/api_access.log | grep 500 | cut -d' ' -f2 | uniq | wc -l
7
qa@ubuntu:~$ grep 500 /var/log/api_access.log | cut -d' ' -f2
user=ana_qa
user=test_guest
user=dan_dev
user=ana_qa
user=admin_master
user=admin_master
user=dan_dev
user=mihai_po
qa@ubuntu:~$ grep -E 'status=5[0-9]{2}' /var/log/api_access.log | cut -d' ' -f2 | sort -u
user=admin_master
user=ana_qa
user=dan_dev
user=mihai_po
qa@ubuntu:~$ grep -E 'status=5[0-9]{2}' /var/log/api_access.log | cut -d' ' -f2 | sort -u | wc -l
4
```

Pipeline-ul colegului are două probleme (plus un `cat` inutil):

1. **`grep 500` caută un text, nu un cod de status.** Prinde orice rând care conține „500” undeva, de exemplu calea `/api/v1/orders/5001` (cereri cu `401`, `404`, `400`, deci fără eroare de server), și ratează erorile `503`, care nu conțin „500”. A găsit 8 rânduri, dintre care doar 4 sunt erori de server, inclusiv o cerere a lui `test_guest`, care nu a avut nicio eroare. Modelul corect, `status=5[0-9]{2}` (cu `grep -E`), prinde exact codurile `5xx`.
2. **`uniq` fără `sort`** numără același utilizator de mai multe ori dacă aparițiile lui nu sunt alăturate.

Rezultatul corect este **4 utilizatori afectați**, nu 5 (cât a raportat colegul) și nici 7 (cât dă pipeline-ul lui pe datele noastre).

### Misiunea practică: raportul de sprint (Capitolul 11)

```console
qa@ubuntu:~$ {
>   echo "RAPORT SPRINT 42 – API staging"
>   echo "Cereri totale: $(wc -l < /var/log/api_access.log)"
>   echo "Erori 5xx: $(grep -c 'status=5' /var/log/api_access.log)"
>   echo "Top 3 cele mai lente cereri:"
>   sort -t= -k6,6nr /var/log/api_access.log | head -n 3 | awk -F'[ =]' '{printf "  %5d ms  %-5s %s (%s)\n", $11, $5, $7, $9}'
>   echo "Utilizatori afectați de 5xx: $(grep 'status=5' /var/log/api_access.log | grep -o 'user=[a-z_]*' | cut -d= -f2 | sort -u | paste -sd, -)"
>   echo "Teste picate pe suită:"
>   awk -F, '$4=="FAILED" {c[$2]++} END {for (s in c) printf "  %-11s %d\n", s, c[s]}' /app/test_results.csv | sort
> } | tee /tmp/sprint_report.txt
RAPORT SPRINT 42 – API staging
Cereri totale: 40
Erori 5xx: 6
Top 3 cele mai lente cereri:
   3003 ms  POST  /api/v1/payments (503)
   2862 ms  GET   /api/v1/cart (503)
   2416 ms  POST  /api/v1/orders (500)
Utilizatori afectați de 5xx: admin_master,ana_qa,dan_dev,mihai_po
Teste picate pe suită:
  api         1
  regression  2
  smoke       1
```

Toate cifrele corespund criteriilor de succes. `paste -sd, -` lipește cele patru nume într-un singur rând, separat prin virgulă (`-s` = serial, `-d,` = separatorul). Pentru varianta bonus, scriptul `solutions/sprint_report.sh` din arhivă primește log-ul și CSV-ul ca argumente (`"${1:-/var/log/api_access.log}"`) și începe cu `set -euo pipefail`.

### Soluțiile provocărilor interactive (Capitolul 10)

#### Provocarea 1 – Raportul de erori – stdout și stderr separat (`linux-s3-c1`)

Soluția de referință, rulată pe bash real:

```console
qa@ubuntu:~$ echo RAPORT ERORI > /tmp/report.txt
qa@ubuntu:~$ grep ERROR /var/log/app.log >> /tmp/report.txt
qa@ubuntu:~$ grep -c ERROR /var/log/app.log >> /tmp/report.txt
qa@ubuntu:~$ cat /var/log/payments.log 2> /tmp/report_errors.txt
qa@ubuntu:~$ wc -l < /tmp/report.txt
5
```

#### Provocarea 2 – Utilizatorii activi pentru testul de login (`linux-s3-c2`)

Soluția de referință, rulată pe bash real:

```console
qa@ubuntu:~$ grep ",active$" /app/users.csv | cut -d, -f2 > /tmp/active_users.txt
qa@ubuntu:~$ wc -l < /tmp/active_users.txt
3
```

#### Provocarea 3 – Distribuția codurilor HTTP (`linux-s3-c3`)

Soluția de referință, rulată pe bash real:

```console
qa@ubuntu:~$ awk '{print $9}' /var/log/nginx_access.log | sort | uniq -c | sort -rn
      4 200
      2 500
      1 201
```

#### Provocarea 4 – Cât a costat incidentul 500? (`linux-s3-c4`)

Soluția de referință, rulată pe bash real:

```console
qa@ubuntu:~$ awk '$9 == 500 {n++; b += $10} END {print n " erori 500, " b " bytes"}' /var/log/nginx_access.log
2 erori 500, 191 bytes
```

#### Provocarea 5 – Serviciul cu cele mai multe erori (`linux-s3-c5`)

Soluția de referință, rulată pe bash real:

```console
qa@ubuntu:~$ grep ERROR /var/log/app.log | awk '{print $4}' | tr -d '[]' | sort | uniq -c | sort -rn | tee /tmp/top_errors.txt | head -n 1
      2 PaymentGateway
```

#### Provocarea 6 – Date de test CSV pentru testul de roluri (`linux-s3-c6`)

Soluția de referință, rulată pe bash real:

```console
qa@ubuntu:~$ awk -F, 'BEGIN {print "username,role"} NR>1 && $5 == "active" {print $2 "," $4}' /app/users.csv > /tmp/active_roles.csv
qa@ubuntu:~$ cat /tmp/active_roles.csv
username,role
admin_master,admin
elena_tester,qa_engineer
dan_dev,developer
```
