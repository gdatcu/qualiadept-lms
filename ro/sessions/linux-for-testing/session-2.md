---
title: "Sesiunea 2: Inspectarea și Filtrarea Log-urilor de Server"
description: "Inspectarea și filtrarea log-urilor de server în Linux pentru QA: cat, head, tail -f, wc, grep, regex, timestamp-uri și 8 laboratoare interactive în terminal."
---

<script setup>
const challenge1Initial = `# Extrage toate liniile care conțin "ERROR" din fișierul /var/log/app.log
# și salvează-le în /tmp/critical_errors.log
`

const challenge1TestCases = [
  {
    name: "Fișierul /tmp/critical_errors.log a fost creat",
    type: "file_exists",
    expectedPath: "/tmp/critical_errors.log"
  },
  {
    name: "Fișierul conține eroarea de timeout",
    type: "file_contains",
    expectedPath: "/tmp/critical_errors.log",
    expected: "Connection timeout to payment provider"
  },
  {
    name: "Fișierul conține eroarea de deadlock",
    type: "file_contains",
    expectedPath: "/tmp/critical_errors.log",
    expected: "Deadlock detected in table orders_queue"
  }
]

const challenge1Solution = `grep ERROR /var/log/app.log > /tmp/critical_errors.log
`

const challenge2Initial = `# Numără câte cereri HTTP cu codul de status 500 apar în /var/log/nginx_access.log
# Afișează doar numărul (folosește flag-ul adecvat al comenzii grep):
`

const challenge2TestCases = [
  {
    name: "Numărare precisă a aparițiilor codului HTTP 500",
    type: "stdout_exact",
    expected: "2"
  }
]

const challenge2Solution = `grep -c "500" /var/log/nginx_access.log
`

const quick1Initial = `# TODO: Afișează antetul din /app/users.csv și ultima linie din /var/log/app.log
`
const quick1TestCases = [
  {
    "name": "Antetul CSV a fost afișat",
    "type": "stdout_contains",
    "expected": "id,username,email,role,status"
  },
  {
    "name": "Ultima linie HealthCheck a fost afișată",
    "type": "stdout_contains",
    "expected": "HealthCheck"
  }
]
const quick1Solution = `head -n 1 /app/users.csv
tail -n 1 /var/log/app.log
`

const quick2Initial = `# TODO: Filtrează /var/log/app.log după "paymentgateway" (case-insensitive)
`
const quick2TestCases = [
  {
    "name": "A găsit eroarea Connection timeout",
    "type": "stdout_contains",
    "expected": "Connection timeout"
  },
  {
    "name": "A găsit eroarea INSUFFICIENT_FUNDS",
    "type": "stdout_contains",
    "expected": "INSUFFICIENT_FUNDS"
  }
]
const quick2Solution = `grep -i "paymentgateway" /var/log/app.log
`

const quick3Initial = `# TODO: Salvează utilizatorii activi din /app/users.csv în /tmp/active_users.csv
`
const quick3TestCases = [
  {
    "name": "Fișierul /tmp/active_users.csv a fost creat",
    "type": "file_exists",
    "expectedPath": "/tmp/active_users.csv"
  },
  {
    "name": "Conține utilizatorul elena_tester",
    "type": "file_contains",
    "expectedPath": "/tmp/active_users.csv",
    "expected": "elena_tester"
  },
  {
    "name": "Conține utilizatorul admin_master",
    "type": "file_contains",
    "expectedPath": "/tmp/active_users.csv",
    "expected": "admin_master"
  }
]
const quick3Solution = `grep "active" /app/users.csv > /tmp/active_users.csv
`

// linux-s2-c3
const linux_s2_c3_title = "Provocarea 3: Probe cu numărul liniei pentru bug report"
const linux_s2_c3_description = "Salvează în /tmp/bug_evidence.txt toate liniile cu ERROR din /var/log/app.log, fiecare precedată de numărul ei din fișier, apoi afișează fișierul."
const linux_s2_c3_hint = "grep -n ERROR /var/log/app.log > /tmp/bug_evidence.txt, apoi cat /tmp/bug_evidence.txt."
const linux_s2_c3_initialCode = `# Salvează liniile cu ERROR, cu număr de linie, în /tmp/bug_evidence.txt
# și afișează apoi fișierul
`
const linux_s2_c3_solution = `grep -n ERROR /var/log/app.log > /tmp/bug_evidence.txt
cat /tmp/bug_evidence.txt
`
const linux_s2_c3_tests = [{"name": "Fișierul de probe există", "type": "file_exists", "expectedPath": "/tmp/bug_evidence.txt"}, {"name": "Timeout-ul e pe linia 3", "type": "file_contains", "expected": "3:2026-10-31 10:01:02 ERROR", "expectedPath": "/tmp/bug_evidence.txt"}, {"name": "Deadlock-ul e pe linia 8", "type": "file_contains", "expected": "8:2026-10-31 10:04:22 ERROR", "expectedPath": "/tmp/bug_evidence.txt"}, {"name": "Fișierul a fost afișat", "type": "stdout_contains", "expected": "5:2026-10-31 10:01:12 ERROR"}]

// linux-s2-c4
const linux_s2_c4_title = "Provocarea 4: Ce s-a întâmplat la finalul rulării?"
const linux_s2_c4_description = "Afișează din ultimele 5 linii din /var/log/app.log doar pe cele care NU sunt INFO, apoi, pe un rând separat, numărul lor."
const linux_s2_c4_hint = "tail -n 5 /var/log/app.log | grep -v INFO afișează liniile; aceeași comandă urmată de | wc -l le numără."
const linux_s2_c4_initialCode = `# 1. Afișează liniile non-INFO din ultimele 5 linii ale /var/log/app.log
# 2. Afișează câte sunt
`
const linux_s2_c4_solution = `tail -n 5 /var/log/app.log | grep -v INFO
tail -n 5 /var/log/app.log | grep -v INFO | wc -l
`
const linux_s2_c4_tests = [{"name": "Apare eroarea INSUFFICIENT_FUNDS", "type": "stdout_contains", "expected": "INSUFFICIENT_FUNDS"}, {"name": "Apare deadlock-ul", "type": "stdout_contains", "expected": "Deadlock detected"}, {"name": "Nu apar linii INFO", "type": "stdout_regex", "expected": "^(?![\\s\\S]*INFO)"}, {"name": "Numărul afișat la final este 2", "type": "stdout_regex", "expected": "\\n\\s*2$"}]

// linux-s2-c5
const linux_s2_c5_title = "Provocarea 5: Cine a primit 500 pe /api/v1/orders?"
const linux_s2_c5_description = "Din /var/log/nginx_access.log păstrează doar cererile cu status 500 către /api/v1/orders, salvează-le în /tmp/incident_orders.txt și afișează-le."
const linux_s2_c5_hint = "Înlănțuie două filtre: grep \" 500 \" /var/log/nginx_access.log | grep orders. Spațiile din jurul lui 500 evită potriviri ca 5001."
const linux_s2_c5_initialCode = `# Filtrează cererile 500 spre /api/v1/orders, salvează-le în /tmp/incident_orders.txt
# și afișează fișierul
`
const linux_s2_c5_solution = `grep " 500 " /var/log/nginx_access.log | grep orders > /tmp/incident_orders.txt
cat /tmp/incident_orders.txt
`
const linux_s2_c5_tests = [{"name": "Fișierul de incident există", "type": "file_exists", "expectedPath": "/tmp/incident_orders.txt"}, {"name": "Conține IP-ul 10.0.0.15", "type": "file_contains", "expected": "10.0.0.15", "expectedPath": "/tmp/incident_orders.txt"}, {"name": "Nu conține cererea de plată", "type": "stdout_regex", "expected": "^(?![\\s\\S]*payments)[\\s\\S]*orders"}, {"name": "Rezultatul a fost afișat", "type": "stdout_contains", "expected": "POST /api/v1/orders HTTP/1.1\" 500"}]
</script>

# **Sesiunea 2: Inspectarea și Filtrarea Log-urilor de Server**

<CourseProgress :total="6" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/linux-for-testing/session-2.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/linux-for-testing/session-2-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă scripturile sesiunii (ZIP)</a>
</div>


În Sesiunea 1 ai învățat să te orientezi pe un server: unde sunt fișierele, cum ajungi la ele și cum le muți în siguranță. Acum deschidem fișierele cele mai importante pentru un tester: **log-urile**. Un log bine citit transformă „testul a picat, nu știu de ce” în „la 10:01:02 serviciul de plăți a primit timeout de la furnizor, iată linia exactă”. Asta e diferența dintre un raport de bug care stă o săptămână în backlog și unul care se rezolvă în aceeași zi.

**La finalul acestei sesiuni vei putea:**

- să explici ce tipuri de log-uri există pe un server și ce caută un tester în fiecare;
- să citești log-uri de orice dimensiune cu `cat`, `less`, `head`, `tail` și `wc`, fără să blochezi terminalul;
- să urmărești un log în timp real cu `tail -f` în timp ce rulează testele;
- să filtrezi log-uri cu `grep` și opțiunile lui esențiale: `-i`, `-n`, `-c`, `-v`, `-w`, `-o`, `-r`, `-l`, `-A`/`-B`/`-C`, `-E`, `-F`;
- să scrii expresii regulate simple pentru coduri HTTP, adrese IP, ore, identificatori și niveluri de log;
- să recunoști formatele de log nginx, de aplicație, JSON și ale rapoartelor de test (pytest, JUnit XML) și să lucrezi corect cu ore și fusuri orare;
- să salvezi dovezi curate (`>`, `>>`, `2>`) pentru rapoartele de bug, fără să scurgi secrete.

> 💡 Știai că? Ca și în Sesiunea 1, toate comenzile au fost **rulate pe bash real** (GNU Bash 5.2, GNU grep 3.11, GNU coreutils 9.4). Laboratorul conține fișierele terminalului din LMS (`/var/log/app.log`, `/var/log/nginx_access.log`, `/app/users.csv`) plus câteva log-uri mai bogate, pe care le găsești și în arhiva cu cod sursă: `/var/log/nginx/access.log`, `/var/log/nginx/error.log`, `/var/log/app/app.json.log` și rezultatele unei rulări pytest în `~/test-results/`.

## **Capitolul 1: De ce log-uri? Cutia neagră a aplicației 📜**

**🧠 Perspectivă**

În Masterclass QA Manual ai învățat că un raport de bug bun conține **dovezi**: pași, rezultat așteptat, rezultat obținut, capturi de ecran. Captura de ecran arată *ce* a văzut utilizatorul. Log-ul arată *de ce*. În cursul de Python și în cel de Java/Kotlin ai scris teste care afișează mesaje și generează rapoarte. Acum treci de partea cealaltă: citești ce a scris aplicația despre ea însăși.

### 1.1 Ce este un log

Un **log** (jurnal) este un fișier text în care un program scrie, rând cu rând, ce face: cereri primite, operații reușite, avertismente, erori. Fiecare rând este, de obicei, un **eveniment** cu o oră, un nivel de gravitate, o sursă și un mesaj.

![Fig. 1 — Anatomia unei linii de log de aplicație](/images/sessions/linux-for-testing/lx_s2/fig01_log_line_anatomy.png)

*Fig. 1 — Anatomia unei linii de log de aplicație:*

- **Marca de timp** (`2026-10-31 10:01:02`) îți spune *când*. Este cheia pentru a lega log-ul de pasul de test care a picat.
- **Nivelul** (`ERROR`) îți spune *cât de grav*. Filtrezi după el primul.
- **Componenta** (`[PaymentGateway]`) îți spune *cine* a scris mesajul, adică ce serviciu sau ce clasă.
- **Mesajul** (`Connection timeout to payment provider…`) îți spune *ce* s-a întâmplat, adesea cu detalii tehnice: host, port, cod de eroare, identificatori.

> 💡 Știai că? Cuvântul „log” vine din marină. Pentru a măsura viteza unei corăbii, marinarii aruncau în apă un buștean (*log*) legat de o frânghie cu noduri și numărau nodurile care treceau în câteva secunde. De aici vine și unitatea „nod”. Rezultatul se nota în **jurnalul de bord** (*logbook*), împreună cu ora, vremea și evenimentele zilei. Un log de server face exact același lucru pentru o aplicație.

![Foto 1 — Pagină din jurnalul de bord al fregatei olandeze Medea, 1786](/images/sessions/linux-for-testing/photos/lx_s2_logbook.jpg)

*Foto 1 — Pagină din jurnalul de bord al fregatei olandeze Medea (1786), scrisă de Arnold Buyskes. Fiecare rând: ora, poziția, vântul, evenimentele. Sursa: A.A. Buyskes (Nationaal Archief, NL-HaNA 1.01.47.05), Wikimedia Commons / Nationaal Archief, domeniu public (https://commons.wikimedia.org/wiki/File:Page_from_the_logbook_of_the_Dutch_warship_Medea_in_1786.jpg).*

![Foto 2 — Un „log” mecanic de navă: Walker's Excelsior III Patent Log](/images/sessions/linux-for-testing/photos/lx_s2_patent_log.jpg)

*Foto 2 — Un „log” mecanic de navă, Walker's Excelsior III Patent Log, urmașul bușteanului cu frânghie: o elice trasă în urma navei învârte un contor de mile. Sursa: Antti Leppänen, Wikimedia Commons, CC BY 4.0 (https://commons.wikimedia.org/wiki/File:Walker%27s_Excelsior_III_Patent_Log_Huolintatalo.jpg).*

### 1.2 Ce log-uri găsești pe un server

| Tip de log | Unde îl găsești (Ubuntu) | Ce caută testerul acolo |
|---|---|---|
| **Log-ul aplicației** | `/var/log/<app>/`, `/app/logs/`, ieșirea containerului (`docker logs`) | excepții, stack trace-uri, mesaje de business |
| **Access log server web** | `/var/log/nginx/access.log`, `/var/log/apache2/access.log` | fiecare cerere HTTP: cine, când, ce URL, ce cod de răspuns, cât de mare |
| **Error log server web** | `/var/log/nginx/error.log` | upstream căzut, timeout-uri, erori de configurare |
| **Log-ul sistemului** | `/var/log/syslog`, `journalctl` (systemd) | servicii care pornesc/se opresc, memorie epuizată, disc plin |
| **Autentificare** | `/var/log/auth.log` | conectări SSH, `sudo`, încercări eșuate |
| **Log-urile testelor** | `pytest.log`, `junit.xml`, `target/surefire-reports/`, artefactele job-ului CI | ce test a picat, cu ce mesaj, cât a durat |

În laboratorul nostru le avem pe cele mai importante:

```console
qa-tester@linux-sandbox:~$ ls -lR /var/log
/var/log:
total 16
drwxr-xr-x 2 qa-tester qa-tester 4096 Dec  5 10:06 app
-rw-r--r-- 1 qa-tester qa-tester  809 Oct 31 10:00 app.log
drwxr-xr-x 2 qa-tester qa-tester 4096 Dec  5 10:06 nginx
-rw-r--r-- 1 qa-tester qa-tester  576 Oct 31 10:00 nginx_access.log

/var/log/app:
total 8
-rw-r--r-- 1 qa-tester qa-tester 1952 Dec  5 10:06 app.json.log
-rw-r--r-- 1 qa-tester qa-tester  295 Dec  5 10:06 app.log.1

/var/log/nginx:
total 8
-rw-r--r-- 1 qa-tester qa-tester 3995 Dec  5 10:06 access.log
-rw-r--r-- 1 qa-tester qa-tester  857 Dec  5 10:06 error.log
qa-tester@linux-sandbox:~$ ls -l ~/test-results
total 8
-rw-r--r-- 1 qa-tester qa-tester 1731 Dec  5 10:06 junit.xml
-rw-r--r-- 1 qa-tester qa-tester 2268 Dec  5 10:06 pytest.log
```

### 1.3 Nivelurile de log

Aproape toate bibliotecile de logging (Log4j/Logback în Java, `logging` în Python, Winston în Node.js) folosesc aceleași niveluri, de la cel mai „vorbăreț” la cel mai grav:

![Fig. 2 — Nivelurile de log: ce înseamnă fiecare și ce faci ca tester](/images/sessions/linux-for-testing/lx_s2/fig02_log_levels.png)

*Fig. 2 — Nivelurile de log: ce înseamnă fiecare și ce faci ca tester:*

- **`TRACE` / `DEBUG`** descriu detalii interne, utile programatorului. De obicei sunt **oprite** în producție, pentru că generează mult text și pot conține date sensibile.
- **`INFO`** reprezintă funcționarea normală: „utilizator autentificat”, „comandă creată”. Te ajută să reconstruiești pașii.
- **`WARN`** semnalează ceva neobișnuit, dar tratat: o reîncercare, o valoare implicită folosită. De urmărit, mai ales dacă se repetă.
- **`ERROR`** înseamnă o operație eșuată. Aproape întotdeauna e legată de un bug sau de o problemă de mediu.
- **`FATAL` / `CRITICAL`** înseamnă că aplicația nu mai poate continua. Urmează de obicei o repornire.

#### 🕵️ Ochiul de Tester: un test „verde” cu log-uri roșii

Un test automat poate trece chiar dacă aplicația a scris `ERROR` în log: de exemplu, o plată a reușit la a doua încercare, iar testul a verificat doar rezultatul final. Testerii buni verifică și **log-urile din timpul rulării**: „După suita de smoke, log-ul aplicației nu conține niciun `ERROR` nou.” Această verificare simplă prinde reîncercări ascunse, timeout-uri și excepții înghițite înainte să ajungă la utilizatori.

#### 💡 Analogia QualiAdept: „Cutia neagră a avionului”

După un incident aviatic, anchetatorii nu se bazează pe ce își amintesc pasagerii. Citesc **cutia neagră**: o înregistrare cu marcă de timp a fiecărui parametru și a fiecărei conversații din cabină. Log-ul este cutia neagră a aplicației. Utilizatorul îți spune „plata nu a mers”. Log-ul îți spune la ce secundă, în ce componentă și cu ce cod de eroare.

#### 🧪 Exercițiu de reflexie

Gândește-te la o aplicație pe care o testezi (sau la un magazin online pe care îl folosești). Ce evenimente ai vrea să găsești în log-ul ei după o plată eșuată? Scrie cinci câmpuri pe care ar trebui să le conțină linia de log ideală pentru acest caz.

## **Capitolul 2: Citirea fișierelor: cat, less, head, tail, wc 📖**

**🧠 Perspectivă**

În Sesiunea 1 ai folosit `cat` pentru fișiere de câteva rânduri. Log-urile reale au însă mii sau milioane de rânduri și pot ajunge la gigaocteți. Un `cat` pe un log de 2 GB îți inundă terminalul și nu-ți spune nimic. În acest capitol înveți să alegi unealta potrivită după întrebarea pe care o ai: „cât de mare e?”, „cum începe?”, „ce s-a întâmplat ultima dată?”, „vreau să-l răsfoiesc”.

### 2.1 Întâi măsori: wc și ls -lh

Înainte să deschizi un log, află cât de mare este. `wc` (word count) numără rândurile (`-l`), cuvintele (`-w`) și octeții (`-c`):

```console
qa-tester@linux-sandbox:~$ wc -l /var/log/app.log /var/log/nginx_access.log
   9 /var/log/app.log
   7 /var/log/nginx_access.log
  16 total
qa-tester@linux-sandbox:~$ wc -l /var/log/nginx/access.log
30 /var/log/nginx/access.log
qa-tester@linux-sandbox:~$ ls -lh /var/log/nginx/
total 8.0K
-rw-r--r-- 1 qa-tester qa-tester 4.0K Dec  5 10:06 access.log
-rw-r--r-- 1 qa-tester qa-tester  857 Dec  5 10:06 error.log
```

Câteva zeci de rânduri se pot citi direct. Pentru zeci de mii de rânduri ai nevoie de `less`, `head`, `tail` și, mai ales, de `grep` (Capitolul 4).

### 2.2 cat: tot fișierul, dintr-odată

`cat` (concatenate) afișează tot conținutul. Cu `-n` numerotează rândurile, iar asta e foarte util când vrei să spui într-un raport „vezi linia 3”:

```console
qa-tester@linux-sandbox:~$ cat -n /var/log/app.log
     1	2026-10-31 10:00:01 INFO [AuthService] User 101 login successful from 192.168.1.50
     2	2026-10-31 10:00:15 INFO [OrderService] Order 5001 created by user 101 status=PENDING
     3	2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
     4	2026-10-31 10:01:05 WARN [OrderService] Payment retry 1 initiated for order 5001
     5	2026-10-31 10:01:12 ERROR [PaymentGateway] Transaction declined: INSUFFICIENT_FUNDS user=101 code=PAY_ERR_04
     6	2026-10-31 10:02:40 INFO [AuthService] User 102 login successful from 192.168.1.88
     7	2026-10-31 10:03:10 INFO [CartService] Cart 881 items=3 total=450.00 RON
     8	2026-10-31 10:04:22 ERROR [DatabasePool] Deadlock detected in table orders_queue on thread pool worker-3
     9	2026-10-31 10:05:00 INFO [HealthCheck] System health status=UP memory=42% cpu=18%
```

`cat` poate lipi și mai multe fișiere unul după altul, de unde îi vine și numele. Pentru un log rotit (vezi secțiunea 2.6), îl folosești ca să citești ziua de ieri și ziua de azi în ordine:

```console
qa-tester@linux-sandbox:~$ cat /var/log/app/app.log.1 /var/log/app.log | head -n 5
2026-12-04 17:59:58 INFO [Scheduler] Nightly regression started job=regression-1204
2026-12-04 18:12:41 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
2026-12-04 18:30:02 INFO [Scheduler] Nightly regression finished job=regression-1204 passed=47 failed=1
2026-10-31 10:00:01 INFO [AuthService] User 101 login successful from 192.168.1.50
2026-10-31 10:00:15 INFO [OrderService] Order 5001 created by user 101 status=PENDING
```

### 2.3 less: răsfoirea fișierelor mari

`less` deschide fișierul **pagină cu pagină** și nu-l încarcă tot în memorie, deci merge la fel de repede pe 2 KB și pe 2 GB. Este o comandă interactivă, așa că nu o putem rula în laborator, dar o vei folosi zilnic:

```console
qa-tester@linux-sandbox:~$ less /var/log/nginx/access.log
qa-tester@linux-sandbox:~$ less +G /var/log/app.log
qa-tester@linux-sandbox:~$ less -N /var/log/app.log
```

| Tastă în less | Ce face |
|---|---|
| `Space` / `b` | o pagină în jos / în sus |
| `↓` `↑` sau `j` `k` | un rând în jos / în sus |
| `g` / `G` | începutul / sfârșitul fișierului |
| `/ERROR` | caută „ERROR” înainte; `n` = următoarea potrivire, `N` = cea anterioară |
| `?timeout` | caută înapoi |
| `&ERROR` | afișează **doar** rândurile care conțin „ERROR” (filtru) |
| `-N` (sau `less -N`) | activează/dezactivează numerele de rând |
| `F` | urmărește fișierul în timp real, ca `tail -f`; `Ctrl+C` oprește urmărirea |
| `q` | ieșire |

#### 💡 Analogia QualiAdept: „Cartea și cititorul”

`cat` e ca și cum ai fotocopia o carte întreagă ca să citești ultimul capitol. `less` e cititorul care deschide cartea la pagina dorită, sare la index și caută un cuvânt, fără să scoată toată cartea din raft. Pentru log-uri mari, deschide-le mereu cu `less`, nu cu `cat`.

### 2.4 head: începutul fișierului

`head` afișează primele rânduri (implicit 10). Cu `-n N` alegi câte. E perfect pentru antetul unui CSV sau pentru primele evenimente după pornirea aplicației:

```console
qa-tester@linux-sandbox:~$ head -n 1 /app/users.csv
id,username,email,role,status
qa-tester@linux-sandbox:~$ head -n 3 /var/log/app.log
2026-10-31 10:00:01 INFO [AuthService] User 101 login successful from 192.168.1.50
2026-10-31 10:00:15 INFO [OrderService] Order 5001 created by user 101 status=PENDING
2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
qa-tester@linux-sandbox:~$ head -c 60 /var/log/nginx_access.log; echo
192.168.1.50 - - [31/Oct/2026:10:00:01 +0200] "POST /api/v1/
```

`head -c 60` afișează primii 60 de **octeți**, util ca să vezi rapid formatul unui fișier cu rânduri foarte lungi (de exemplu JSON).

### 2.5 tail: sfârșitul fișierului

`tail` afișează ultimele rânduri. Log-urile cresc la final, deci **ultimele rânduri sunt cele mai noi evenimente**. E primul lucru pe care îl faci după un test picat:

```console
qa-tester@linux-sandbox:~$ tail -n 1 /var/log/app.log
2026-10-31 10:05:00 INFO [HealthCheck] System health status=UP memory=42% cpu=18%
qa-tester@linux-sandbox:~$ tail -n 3 /var/log/nginx/access.log
10.0.0.30 - - [05/Dec/2026:10:05:10 +0200] "GET /api/v1/admin/users HTTP/1.1" 403 52 "-" "python-requests/2.32.3"
10.0.0.21 - - [05/Dec/2026:10:05:30 +0200] "GET /health HTTP/1.1" 200 24 "-" "kube-probe/1.31"
192.168.1.88 - - [05/Dec/2026:10:06:00 +0200] "POST /api/v1/payments HTTP/1.1" 499 0 "-" "Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/131.0 Playwright"
qa-tester@linux-sandbox:~$ tail -n +8 /var/log/app.log
2026-10-31 10:04:22 ERROR [DatabasePool] Deadlock detected in table orders_queue on thread pool worker-3
2026-10-31 10:05:00 INFO [HealthCheck] System health status=UP memory=42% cpu=18%
```

- **`tail -n 3`** afișează ultimele 3 rânduri.
- **`tail -n +8`** afișează **de la rândul 8 până la final**, cu semnul `+` în față. E util ca să sari peste un antet: `tail -n +2 users.csv` dă datele fără linia de titluri.

Combinând `head` și `tail` printr-un pipe (`|`, detaliat în Sesiunea 3) poți extrage un interval exact de rânduri:

```console
qa-tester@linux-sandbox:~$ head -n 5 /var/log/app.log | tail -n 3
2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
2026-10-31 10:01:05 WARN [OrderService] Payment retry 1 initiated for order 5001
2026-10-31 10:01:12 ERROR [PaymentGateway] Transaction declined: INSUFFICIENT_FUNDS user=101 code=PAY_ERR_04
qa-tester@linux-sandbox:~$ tail -n +2 /app/users.csv
1,admin_master,admin@qualiadept.ro,admin,active
2,elena_tester,elena@qa.ro,qa_engineer,active
3,dan_dev,dan@dev.ro,developer,active
4,test_guest,guest@temp.ro,viewer,disabled
```

#### ⌨️ Terminal QualiAdept: Mini-Lab linux-s2-q1 – Antetul și ultimul eveniment

**Scenariu:** vrei să confirmi formatul fișierului de utilizatori și să vezi ultimul eveniment din log-ul aplicației. **Cerință:** afișează prima linie din `/app/users.csv` și ultima linie din `/var/log/app.log`. **Ce verifică platforma:** că ieșirea conține `id,username,email,role,status` și `HealthCheck`.

```console
qa-tester@linux-sandbox:~$ head -n 1 /app/users.csv
id,username,email,role,status
qa-tester@linux-sandbox:~$ tail -n 1 /var/log/app.log
2026-10-31 10:05:00 INFO [HealthCheck] System health status=UP memory=42% cpu=18%
```

### 2.6 Rotirea log-urilor: unde dispar log-urile vechi

Log-urile nu cresc la nesfârșit. Un program numit **logrotate** le „rotește” periodic (de obicei zilnic): fișierul curent devine `app.log.1`, cel de ieri devine `app.log.2.gz` (comprimat), iar aplicația începe un `app.log` nou. După câteva zile sau săptămâni, cele mai vechi se șterg.

![Fig. 3 — Cum rotește logrotate log-urile: app.log → app.log.1 → app.log.2.gz](/images/sessions/linux-for-testing/lx_s2/fig03_log_rotation.png)

*Fig. 3 — Cum rotește logrotate log-urile:*

- **`app.log`** este fișierul curent, cel în care aplicația scrie acum.
- **`app.log.1`** conține perioada anterioară, necomprimată.
- **`app.log.2.gz`, `app.log.3.gz`…** sunt perioadele mai vechi, comprimate. Le citești cu `zcat`, `zless` sau `zgrep`, fără să le dezarhivezi.
- **Capcana pentru tester:** o eroare de ieri seară, de la rularea de regresie de noapte, **nu mai e** în `app.log`, ci în `app.log.1`.

```console
qa-tester@linux-sandbox:~$ ls -l /var/log/app/
total 8
-rw-r--r-- 1 qa-tester qa-tester 1952 Dec  5 10:06 app.json.log
-rw-r--r-- 1 qa-tester qa-tester  295 Dec  5 10:06 app.log.1
qa-tester@linux-sandbox:~$ grep ERROR /var/log/app/app.log.1
2026-12-04 18:12:41 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
```

#### 🕵️ Ochiul de Tester: „nu găsesc eroarea în log”

Când un coleg raportează o eroare „de ieri” și tu nu o găsești, verifică trei lucruri înainte să închizi tichetul ca „nereproductibil”: (1) fișierele rotite (`ls -l /var/log/app/`), (2) **fusul orar** (log-ul poate fi în UTC, iar colegul îți dă ora României, vezi Capitolul 6) și (3) **serverul**: în spatele unui load balancer sunt mai multe instanțe, iar cererea lui poate să fi ajuns pe alta.

#### 🧪 Exercițiu de reflexie

Ai la dispoziție un log de 3 GB și trebuie să afli (a) cum arată formatul unei linii, (b) ultimele 20 de evenimente, (c) dacă apare cuvântul „OutOfMemory”. Ce comandă alegi pentru fiecare întrebare și de ce **nu** alegi `cat`?


---

### ⚡ Mini-Lab Practic: Antetul CSV & Ultimul Eveniment din Log (`head` + `tail`)

<LinuxTerminal
  challenge-id="linux-s2-q1"
  title="Mini-Lab: Inspectare Rapidă cu head & tail"
  description="Afișează prima linie (antetul) din /app/users.csv cu head -n 1 și ultima linie din /var/log/app.log cu tail -n 1."
  :initial-code="quick1Initial"
  :test-cases="quick1TestCases"
  :solution="quick1Solution"
  hint="head -n 1 /app/users.csv urmat de tail -n 1 /var/log/app.log"
/>

---

## **Capitolul 3: tail -f – log-ul în timp real, în timpul testelor ⏱️**

**🧠 Perspectivă**

Până acum ai citit log-uri „după fapt”. Cea mai puternică tehnică a unui tester de sistem este însă să privească log-ul **în timp ce** rulează testul: apeși butonul „Plătește” în browser (sau pornești suita automată) și vezi, în aceeași secundă, ce scrie serverul. Legătura dintre acțiune și efect devine evidentă.

![Foto 3 — Monitorizare în timp real la NASA JPL, imediat după lansarea Artemis II](/images/sessions/linux-for-testing/photos/lx_s2_dsn_monitoring.jpg)

*Foto 3 — Blanca Renteria, șefa operațiunilor Deep Space Network pentru Artemis II, urmărește datele în timp real la Jet Propulsion Laboratory, pe 1 aprilie 2026. Același principiu, la scară mică: tail -f pe log-ul serverului în timp ce rulează testul. Sursa: NASA/JPL-Caltech, Wikimedia Commons / NASA JPL, domeniu public (https://commons.wikimedia.org/wiki/File:Watching_Over_the_Deep_Space_Network_Before_Artemis_II_Signal_Acquisition.jpg).*

### 3.1 tail -f: urmărirea unui fișier care crește

`tail -f` (*follow*) afișează ultimele rânduri și apoi **rămâne deschis**, afișând fiecare rând nou pe măsură ce aplicația îl scrie. Oprești urmărirea cu `Ctrl+C`.

Ca să vedem efectul în laborator, pornim în fundal (`&`) un „server” care scrie un eveniment pe secundă, iar `timeout 4` oprește automat `tail -f` după 4 secunde, cum ai face tu cu `Ctrl+C`:

```console
qa-tester@linux-sandbox:/tmp$ echo "2026-12-05 10:00:00 INFO [Demo] server pornit" > /tmp/live.log
qa-tester@linux-sandbox:/tmp$ ( for i in 1 2 3; do sleep 1; echo "2026-12-05 10:00:0$i INFO [Demo] cerere $i procesată" >> /tmp/live.log; done ) &
qa-tester@linux-sandbox:/tmp$ timeout 4 tail -f /tmp/live.log
2026-12-05 10:00:00 INFO [Demo] server pornit
2026-12-05 10:00:01 INFO [Demo] cerere 1 procesată
2026-12-05 10:00:02 INFO [Demo] cerere 2 procesată
2026-12-05 10:00:03 INFO [Demo] cerere 3 procesată
qa-tester@linux-sandbox:/tmp$ echo "tail -f oprit, cod de ieșire: $?"
tail -f oprit, cod de ieșire: 124
```

Codul `124` e felul în care `timeout` îți spune „am oprit eu comanda”. În terminalul tău interactiv nu vei avea `timeout`: vei apăsa `Ctrl+C`.

### 3.2 Fluxul de lucru „două ferestre”

![Fig. 4 — Fluxul de lucru cu două ferestre: testul într-o parte, tail -f în cealaltă](/images/sessions/linux-for-testing/lx_s2/fig04_two_windows.png)

*Fig. 4 — Fluxul de lucru cu două ferestre: testul într-o parte, tail -f în cealaltă:*

- **Fereastra 1 (stânga):** rulezi testul: `pytest tests/api/test_payments.py`, un scenariu Playwright sau un click manual în browser.
- **Fereastra 2 (dreapta):** pe server, `tail -f /var/log/app/app.log`, eventual filtrat cu `grep`.
- **Marcajul de start:** înainte de test scrii în log un rând ușor de recunoscut (sau notezi ora exactă cu `date`), ca să știi de unde începe „rularea ta”.
- **Corelarea:** fiecare `ERROR` care apare în fereastra 2 în timpul testului devine o dovadă pentru raport, cu ora exactă.

### 3.3 Variante utile: -n, -F, mai multe fișiere, filtrare live

| Comandă | Ce face | Când o folosești |
|---|---|---|
| `tail -n 0 -f app.log` | nu arată nimic din trecut, doar evenimentele noi | vrei doar ce se întâmplă de acum înainte |
| `tail -F app.log` | ca `-f`, dar **redeschide** fișierul dacă e rotit sau recreat | sesiuni lungi, peste o rotire de log |
| `tail -f access.log error.log` | urmărește mai multe fișiere, cu antet `==> nume <==` | corelezi cererea HTTP cu eroarea |
| `tail -f app.log \| grep --line-buffered ERROR` | afișează live doar erorile | log-uri foarte „vorbărețe” |
| `less +F app.log` | urmărește ca `tail -f`, dar `Ctrl+C` te lasă în `less` să cauți | vrei să te oprești și să cauți înapoi |

Urmărirea a două fișiere deodată arată așa (rulat pe bash real, cu un scriitor în fundal):

```console
qa-tester@linux-sandbox:/tmp$ echo "GET /health 200" > /tmp/access.log
qa-tester@linux-sandbox:/tmp$ echo "server pornit" > /tmp/error.log
qa-tester@linux-sandbox:/tmp$ ( sleep 1; echo "POST /api/v1/payments 500" >> /tmp/access.log; sleep 1; echo "upstream timed out (110: Connection timed out)" >> /tmp/error.log ) &
qa-tester@linux-sandbox:/tmp$ timeout 3 tail -f /tmp/access.log /tmp/error.log
==> /tmp/access.log <==
GET /health 200

==> /tmp/error.log <==
server pornit

==> /tmp/access.log <==
POST /api/v1/payments 500

==> /tmp/error.log <==
upstream timed out (110: Connection timed out)
```

> 💡 Știai că? Fără `--line-buffered`, `grep` dintr-un pipe cu `tail -f` poate „ține” rezultatele în memorie și le afișează abia în blocuri de câțiva kilo-octeți. Dacă ai senzația că filtrul tău live „nu arată nimic”, adaugă `--line-buffered`. Pe serverele cu systemd, echivalentul pentru log-urile de serviciu este `journalctl -u nume-serviciu -f`.

#### 🕵️ Ochiul de Tester: marchează-ți începutul testului

Pe un server partajat de staging, log-ul primește evenimente de la toți colegii și de la toate job-urile. Ca să știi ce rânduri îți aparțin, notează ora de start (`date '+%F %T'`) chiar înainte de test și folosește în test un identificator unic: un utilizator `qa_run_4821`, un header `X-Request-ID: qa-4821` sau un nume de produs special. Apoi `grep qa-4821` îți dă exact povestea testului tău.

#### 🧪 Exercițiu de reflexie

Rulezi un test UI de checkout care durează 40 de secunde, iar în acest timp log-ul aplicației primește 3.000 de rânduri de la alți utilizatori. Descrie, în trei pași, cum ai izola rândurile care țin de testul tău. Ce informație ai pune în test ca să-ți fie ușor?

## **Capitolul 4: grep – căutarea în log-uri 🔍**

**🧠 Perspectivă**

`grep` este probabil cea mai folosită comandă de un tester pe un server. Numele vine de la o comandă a editorului `ed`, `g/re/p`: **g**lobal, **r**egular **e**xpression, **p**rint, adică „afișează toate rândurile care se potrivesc cu un tipar”. Ken Thompson a scris `grep` la Bell Labs, la începutul anilor '70, ca program separat. Iar ideea a rămas aceeași de 50 de ani: dai un tipar, primești doar rândurile relevante.

![Foto 4 — Brian Kernighan îl intervievează pe Ken Thompson la VCF East, 2019](/images/sessions/linux-for-testing/photos/lx_s2_kernighan_thompson.jpg)

*Foto 4 — Brian Kernighan îl intervievează pe Ken Thompson, autorul lui grep, la Vintage Computer Festival East, mai 2019. Sursa: A.C.Diller, Wikimedia Commons, CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Brian_Kernighan_and_Ken_Thompson.jpg).*

### 4.1 Forma de bază

```text
grep [opțiuni] TIPAR [fișier...]
```

![Fig. 5 — Cum filtrează grep: toate rândurile intră, doar cele potrivite ies](/images/sessions/linux-for-testing/lx_s2/fig05_grep_filter.png)

*Fig. 5 — Cum filtrează grep: toate rândurile intră, doar cele potrivite ies:*

- **Intrarea** e fișierul (sau ieșirea altei comenzi, printr-un pipe).
- **Tiparul** e un text sau o expresie regulată (Capitolul 5). Pune-l între ghilimele, ca shell-ul să nu-l interpreteze.
- **Ieșirea** conține doar rândurile potrivite, neschimbate și în ordinea lor.
- **Codul de ieșire** spune dacă s-a găsit ceva: `0` = da, `1` = nu, `2` = eroare (de exemplu, fișierul nu există). Scripturile de test se bazează pe el.

```console
qa-tester@linux-sandbox:~$ grep "ERROR" /var/log/app.log
2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
2026-10-31 10:01:12 ERROR [PaymentGateway] Transaction declined: INSUFFICIENT_FUNDS user=101 code=PAY_ERR_04
2026-10-31 10:04:22 ERROR [DatabasePool] Deadlock detected in table orders_queue on thread pool worker-3
qa-tester@linux-sandbox:~$ grep "ERROR" /var/log/nu_exista.log
grep: /var/log/nu_exista.log: No such file or directory
qa-tester@linux-sandbox:~$ grep "OutOfMemory" /var/log/app.log
qa-tester@linux-sandbox:~$ echo "cod de ieșire: $?"
cod de ieșire: 1
```

### 4.2 Opțiunile esențiale

| Opțiune | Ce face | Exemplu tipic pentru tester |
|---|---|---|
| `-i` | ignoră diferența dintre majuscule și minuscule | `grep -i "error"` găsește ERROR, Error, error |
| `-n` | afișează numărul rândului | „vezi linia 5 din app.log” în raport |
| `-c` | numără rândurile potrivite, nu le afișează | câte erori 500 au fost? |
| `-v` | inversează: rândurile care **nu** se potrivesc | ascunde zgomotul (`-v "GET /health"`) |
| `-w` | potrivește doar **cuvinte întregi** | `-w 500` nu mai găsește `5001` |
| `-o` | afișează doar partea potrivită, nu tot rândul | extrage doar codurile de eroare |
| `-E` | expresii regulate extinse (`+`, `?`, `\|`, `{n}`, `( )`) | `-E "ERROR\|WARN"` |
| `-F` | tiparul e text fix, nu regex | caută `[PaymentGateway]` sau `a.b.c` literal |
| `-r` / `-R` | caută recursiv în toate fișierele unui director | `grep -r "timeout" /var/log` |
| `-l` / `-L` | afișează doar numele fișierelor care (nu) conțin tiparul | în ce log-uri apare trace_id-ul? |
| `-h` / `-H` | ascunde / afișează numele fișierului la fiecare rând | când cauți în mai multe fișiere |
| `-A N` / `-B N` / `-C N` | arată N rânduri **după** / **înainte** / **în jurul** potrivirii | contextul unei excepții |
| `-m N` | se oprește după N potriviri | „arată-mi prima eroare” |
| `-q` | nu afișează nimic, doar codul de ieșire | `if grep -q ERROR …` în scripturi |

### 4.3 -i, -n, -c: cele trei pe care le vei folosi zilnic

```console
qa-tester@linux-sandbox:~$ grep -i "paymentgateway" /var/log/app.log
2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
2026-10-31 10:01:12 ERROR [PaymentGateway] Transaction declined: INSUFFICIENT_FUNDS user=101 code=PAY_ERR_04
qa-tester@linux-sandbox:~$ grep -n "ERROR" /var/log/app.log
3:2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
5:2026-10-31 10:01:12 ERROR [PaymentGateway] Transaction declined: INSUFFICIENT_FUNDS user=101 code=PAY_ERR_04
8:2026-10-31 10:04:22 ERROR [DatabasePool] Deadlock detected in table orders_queue on thread pool worker-3
qa-tester@linux-sandbox:~$ grep -c "ERROR" /var/log/app.log
3
qa-tester@linux-sandbox:~$ grep -c "INFO" /var/log/app.log
5
```

#### ⌨️ Terminal QualiAdept: Mini-Lab linux-s2-q2 – Toate problemele gateway-ului de plăți

**Scenariu:** testele de plată pică intermitent și bănuiești componenta `PaymentGateway`. **Cerință:** afișează toate rândurile din `/var/log/app.log` care conțin „paymentgateway”, indiferent de majuscule. **Ce verifică platforma:** că ieșirea conține `Connection timeout` și `INSUFFICIENT_FUNDS`.

```console
qa-tester@linux-sandbox:~$ grep -i "paymentgateway" /var/log/app.log
2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
2026-10-31 10:01:12 ERROR [PaymentGateway] Transaction declined: INSUFFICIENT_FUNDS user=101 code=PAY_ERR_04
```

### 4.4 -v și -w: zgomot și cuvinte întregi

Access log-urile sunt pline de cereri de monitorizare (`/health`), fișiere statice și imagini. `-v` le elimină:

```console
qa-tester@linux-sandbox:~$ grep -c "" /var/log/nginx/access.log
30
qa-tester@linux-sandbox:~$ grep -v "GET /health" /var/log/nginx/access.log | grep -v "/static/" | wc -l
25
```

`grep -c ""` numără toate rândurile, pentru că tiparul gol se potrivește cu orice rând. Din 30 de cereri, 25 rămân după ce scoatem verificările de sănătate și fișierele statice.

Acum o capcană clasică. Vrei să numeri erorile **500** din access log-ul complet:

```console
qa-tester@linux-sandbox:~$ grep -c "500" /var/log/nginx/access.log
5
qa-tester@linux-sandbox:~$ grep "500" /var/log/nginx/access.log | grep -v '" 500 '
192.168.1.50 - - [05/Dec/2026:09:58:13 +0200] "GET /static/logo.png HTTP/1.1" 200 500 "https://shop.staging.local/" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0"
192.168.1.50 - - [05/Dec/2026:09:58:25 +0200] "GET /api/v1/products?limit=500 HTTP/1.1" 200 18432 "-" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0"
10.0.0.30 - - [05/Dec/2026:10:04:50 +0200] "GET /api/v1/orders/5001 HTTP/1.1" 200 644 "-" "python-requests/2.32.3"
qa-tester@linux-sandbox:~$ grep -c '" 500 ' /var/log/nginx/access.log
2
qa-tester@linux-sandbox:~$ grep -c -w "500" /var/log/nginx/access.log
4
```

- Primul `grep` raportează **5** rânduri, dar erorile 500 reale sunt doar **2**: „500” apare și în `?limit=500` din URL, în dimensiunea de `500` de octeți a unui logo și în `/api/v1/orders/5001`.
- A doua comandă îți arată exact rândurile „false”.
- **`'" 500 '`** caută codul **în poziția lui**: după ghilimelele care închid cererea, între spații. E cea mai precisă variantă.
- **`-w`** ajută (nu mai potrivește `5001`), dar nu e suficient aici: rezultatul e 4, pentru că `limit=500` și dimensiunea `500` sunt tot cuvinte întregi.

![Fig. 6 — Capcana „500”: ce numără de fapt grep -c 500](/images/sessions/linux-for-testing/lx_s2/fig11_false_positives.png)

*Fig. 6 — Capcana „500”: ce numără de fapt grep -c 500:*

- **Verde:** cele două erori 500 reale, cu codul în poziția lui, după cererea dintre ghilimele.
- **Roșu:** trei rânduri „false”: o dimensiune de 500 de octeți, un parametru `limit=500` și ID-ul de comandă `5001`.
- **`-w`** elimină doar `5001`. Doar tiparul poziționat `'" 500 '` dă cifra corectă.

În log-ul de aplicație din LMS, aceeași capcană arată așa:

```console
qa-tester@linux-sandbox:~$ grep "500" /var/log/app.log
2026-10-31 10:00:15 INFO [OrderService] Order 5001 created by user 101 status=PENDING
2026-10-31 10:01:05 WARN [OrderService] Payment retry 1 initiated for order 5001
qa-tester@linux-sandbox:~$ grep -w "500" /var/log/app.log
qa-tester@linux-sandbox:~$ echo "cod de ieșire: $?"
cod de ieșire: 1
```

`Order 5001` conține „500”, dar nu e o eroare 500. Cu `-w` nu mai găsim nimic (codul 1). **Regula testerului: un număr e o dovadă doar după ce ai văzut rândurile pe care le-ai numărat.**

### 4.5 -o, -E, -F: extragere, alternative, text literal

```console
qa-tester@linux-sandbox:~$ grep -o "code=[A-Z_0-9]*" /var/log/app.log
code=PAY_ERR_04
qa-tester@linux-sandbox:~$ grep -E "ERROR|WARN" /var/log/app.log
2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
2026-10-31 10:01:05 WARN [OrderService] Payment retry 1 initiated for order 5001
2026-10-31 10:01:12 ERROR [PaymentGateway] Transaction declined: INSUFFICIENT_FUNDS user=101 code=PAY_ERR_04
2026-10-31 10:04:22 ERROR [DatabasePool] Deadlock detected in table orders_queue on thread pool worker-3
qa-tester@linux-sandbox:~$ grep -c -E "ERROR|WARN" /var/log/app.log
4
qa-tester@linux-sandbox:~$ grep -F "[PaymentGateway]" /var/log/app.log
2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
2026-10-31 10:01:12 ERROR [PaymentGateway] Transaction declined: INSUFFICIENT_FUNDS user=101 code=PAY_ERR_04
qa-tester@linux-sandbox:~$ grep "[PaymentGateway]" /var/log/app.log | head -n 3
2026-10-31 10:00:01 INFO [AuthService] User 101 login successful from 192.168.1.50
2026-10-31 10:00:15 INFO [OrderService] Order 5001 created by user 101 status=PENDING
2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
```

Ultimele două linii arată de ce există `-F`. Fără el, `[PaymentGateway]` este o **clasă de caractere** în regex („orice literă dintre P, a, y, m…”), deci se potrivește cu aproape orice rând. Cu `-F`, parantezele sunt căutate literal.

### 4.6 Context: -A, -B, -C

O eroare are adesea nevoie de context: ce s-a întâmplat **înainte** (cererea care a declanșat-o) și **după** (reîncercarea, stack trace-ul).

```console
qa-tester@linux-sandbox:~$ grep -n -A 1 "Connection timeout" /var/log/app.log
3:2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
4-2026-10-31 10:01:05 WARN [OrderService] Payment retry 1 initiated for order 5001
qa-tester@linux-sandbox:~$ grep -n -B 2 "Deadlock" /var/log/app.log
6-2026-10-31 10:02:40 INFO [AuthService] User 102 login successful from 192.168.1.88
7-2026-10-31 10:03:10 INFO [CartService] Cart 881 items=3 total=450.00 RON
8:2026-10-31 10:04:22 ERROR [DatabasePool] Deadlock detected in table orders_queue on thread pool worker-3
qa-tester@linux-sandbox:~$ grep -n -C 1 "INSUFFICIENT_FUNDS" /var/log/app.log
4-2026-10-31 10:01:05 WARN [OrderService] Payment retry 1 initiated for order 5001
5:2026-10-31 10:01:12 ERROR [PaymentGateway] Transaction declined: INSUFFICIENT_FUNDS user=101 code=PAY_ERR_04
6-2026-10-31 10:02:40 INFO [AuthService] User 102 login successful from 192.168.1.88
```

Observă formatul cu `-n`: rândul potrivit are `:` după număr (`3:`), iar rândurile de context au `-` (`4-`). Grupurile de context separate sunt despărțite printr-o linie `--`.

### 4.7 Mai multe fișiere și directoare: -r, -l, -h, --include

```console
qa-tester@linux-sandbox:~$ grep -r "timeout" /var/log
/var/log/app.log:2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
/var/log/app/app.log.1:2026-12-04 18:12:41 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
/var/log/app/app.json.log:{"ts":"2026-12-05T08:01:02.331Z","level":"ERROR","service":"payment","trace_id":"c0d4e2","user_id":102,"msg":"Connection timeout to payment provider","provider":"gateway.stripe.local:443","timeout_ms":5000}
qa-tester@linux-sandbox:~$ grep -r -l "PaymentGateway" /var/log
/var/log/app.log
/var/log/app/app.log.1
qa-tester@linux-sandbox:~$ grep -r -i -c "error" /var/log --include="*.log"
/var/log/app.log:3
/var/log/nginx/error.log:3
/var/log/nginx/access.log:0
/var/log/app/app.json.log:4
/var/log/nginx_access.log:0
qa-tester@linux-sandbox:~$ grep -h "Deadlock" /var/log/app.log /var/log/app/app.json.log
2026-10-31 10:04:22 ERROR [DatabasePool] Deadlock detected in table orders_queue on thread pool worker-3
{"ts":"2026-12-05T08:04:22.871Z","level":"ERROR","service":"orders","trace_id":"9bc218","user_id":null,"msg":"Deadlock detected in table orders_queue","thread":"worker-3"}
```

`-r` îți răspunde la întrebarea „în ce log apare asta?” când nu știi unde scrie aplicația. `-l` îți dă doar lista de fișiere, iar `--include` restrânge căutarea la un tip de fișier.

### 4.8 grep în scripturi: -q și codul de ieșire

Un pas de CI poate „pica” automat dacă log-ul conține erori noi. `-q` nu afișează nimic, doar setează codul de ieșire:

```console
qa-tester@linux-sandbox:~$ if grep -q "ERROR" /var/log/app.log; then echo "Găsit ERROR: marchez rularea ca suspectă"; fi
Găsit ERROR: marchez rularea ca suspectă
qa-tester@linux-sandbox:~$ if grep -q "FATAL" /var/log/app.log; then echo "FATAL"; else echo "Niciun FATAL, continui"; fi
Niciun FATAL, continui
```

#### 💡 Analogia QualiAdept: „Sita aurarului”

Un căutător de aur nu ridică fiecare pietricică din râu. Pune nisipul într-o sită și lasă apa să ducă tot ce nu e aur. `grep` e sita: milioane de rânduri trec prin ea, rămân doar cele care strălucesc. Opțiunile sunt ochiurile sitei: `-w` le face mai fine, `-v` întoarce sita, `-C` păstrează și puțin nisip în jurul pepitei, ca să vezi unde a fost găsită.

#### 🧪 Exercițiu de reflexie

Un coleg îți spune: „Am rulat `grep -c 404 access.log` și au ieșit 12 erori 404, deci avem 12 link-uri stricate.” Ce întrebări îi pui înainte să accepți cifra? Ce comandă ai rula ca să verifici?


---

### ⚡ Mini-Lab Practic: Filtrare Case-Insensitive a Plăților (`grep -i`)

<LinuxTerminal
  challenge-id="linux-s2-q2"
  title="Mini-Lab: Căutare Case-Insensitive în app.log"
  description="Caută toate liniile din /var/log/app.log care menționează &quot;paymentgateway&quot; ignorând diferența dintre litere mari și mici (-i)."
  :initial-code="quick2Initial"
  :test-cases="quick2TestCases"
  :solution="quick2Solution"
  hint="grep -i &quot;paymentgateway&quot; /var/log/app.log"
/>

---

## **Capitolul 5: Expresii regulate de bază pentru testeri 🧩**

**🧠 Perspectivă**

În cursul de Python ai întâlnit expresiile regulate prin modulul `re`, iar în cursul de Java/Kotlin prin `Regex` și `Pattern`. Aceleași idei funcționează în `grep`, cu o singură diferență importantă: `grep` are două dialecte, **de bază** (implicit) și **extins** (`grep -E`). Ca tester, nu ai nevoie de expresii complicate. Ai nevoie de zece simboluri, folosite corect, și de obiceiul de a verifica ce prinde tiparul.

### 5.1 Cele zece simboluri

![Fig. 7 — Fișa de regex a testerului (grep -E)](/images/sessions/linux-for-testing/lx_s2/fig06_regex_cheatsheet.png)

*Fig. 7 — Fișa de regex a testerului (grep -E):*

- **`.`** înseamnă orice caracter (unul). Pentru un punct literal scrii `\.`.
- **`*`**, **`+`**, **`?`** înseamnă „de zero sau mai multe ori”, „o dată sau de mai multe ori” și „opțional” (pentru caracterul sau grupul din față).
- **`[0-9]`**, **`[A-Z]`**, **`[^ ]`** sunt clase: o cifră, o literă mare, orice în afară de spațiu.
- **`^`** și **`$`** înseamnă începutul și sfârșitul rândului.
- **`{3}`**, **`{1,3}`** înseamnă exact 3 repetări, respectiv între 1 și 3.
- **`A|B`** și **`( )`** înseamnă alternativa și gruparea.
- **`\b`** marchează o graniță de cuvânt (GNU grep), asemănător cu `-w`, dar doar pentru o parte din tipar.

| Vrei să găsești | Tipar (`grep -E`) |
|---|---|
| un cod HTTP 5xx în access log | `'" 5[0-9]{2} '` |
| orice cod 4xx sau 5xx | `'" [45][0-9]{2} '` |
| o adresă IPv4 la început de rând | `'^[0-9]{1,3}(\.[0-9]{1,3}){3}'` |
| o oră între 10:01 și 10:04 | `'10:0[1-4]:'` |
| un rând care începe cu o dată ISO | `'^2026-12-0[45]'` |
| un nivel de gravitate | `' (ERROR\|FATAL) '` |
| un identificator de utilizator | `'user=[0-9]+'` |
| un cod de eroare de business | `'code=[A-Z_]+[0-9]*'` |
| o adresă de e-mail (aproximativ) | `'[[:alnum:]._-]+@[[:alnum:].-]+'` |

### 5.2 Exemple pe log-urile reale

```console
qa-tester@linux-sandbox:~$ grep -E '" 5[0-9]{2} ' /var/log/nginx/access.log
192.168.1.88 - - [05/Dec/2026:10:01:02 +0200] "POST /api/v1/payments HTTP/1.1" 500 89 "-" "Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/131.0 Playwright"
192.168.1.88 - - [05/Dec/2026:10:01:05 +0200] "POST /api/v1/payments HTTP/1.1" 502 157 "-" "Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/131.0 Playwright"
10.0.0.15 - - [05/Dec/2026:10:02:03 +0200] "POST /api/v1/orders HTTP/1.1" 503 190 "-" "k6/0.55.0 (https://k6.io/)"
10.0.0.15 - - [05/Dec/2026:10:02:04 +0200] "POST /api/v1/orders HTTP/1.1" 503 190 "-" "k6/0.55.0 (https://k6.io/)"
10.0.0.15 - - [05/Dec/2026:10:04:22 +0200] "POST /api/v1/orders HTTP/1.1" 500 102 "-" "k6/0.55.0 (https://k6.io/)"
qa-tester@linux-sandbox:~$ grep -c -E '" [45][0-9]{2} ' /var/log/nginx/access.log
10
qa-tester@linux-sandbox:~$ grep -o -E '^[0-9]{1,3}(\.[0-9]{1,3}){3}' /var/log/nginx/access.log | sort | uniq -c
      6 10.0.0.15
      3 10.0.0.21
      5 10.0.0.30
      9 192.168.1.50
      7 192.168.1.88
qa-tester@linux-sandbox:~$ grep -E '10:0[1-4]:' /var/log/app.log
2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
2026-10-31 10:01:05 WARN [OrderService] Payment retry 1 initiated for order 5001
2026-10-31 10:01:12 ERROR [PaymentGateway] Transaction declined: INSUFFICIENT_FUNDS user=101 code=PAY_ERR_04
2026-10-31 10:02:40 INFO [AuthService] User 102 login successful from 192.168.1.88
2026-10-31 10:03:10 INFO [CartService] Cart 881 items=3 total=450.00 RON
2026-10-31 10:04:22 ERROR [DatabasePool] Deadlock detected in table orders_queue on thread pool worker-3
qa-tester@linux-sandbox:~$ grep -o -E 'user=[0-9]+' /var/log/app.log
user=101
```

A treia comandă folosește deja un pipeline (`sort | uniq -c`), pe care îl detaliem în Sesiunea 3. Rezultatul îți spune câte cereri a făcut fiecare IP. Observă `10.0.0.15`, generatorul de încărcare k6, cu cele mai multe erori.

### 5.3 De bază vs. extins: de ce contează -E

În modul de bază (fără `-E`), `+`, `?`, `|`, `{` și `(` sunt caractere obișnuite. Pentru a deveni operatori trebuie precedate de `\`. Cel mai simplu e să folosești **întotdeauna `-E`** când tiparul are operatori:

```console
qa-tester@linux-sandbox:~$ grep -c "ERROR|WARN" /var/log/app.log
0
qa-tester@linux-sandbox:~$ grep -c "ERROR\|WARN" /var/log/app.log
4
qa-tester@linux-sandbox:~$ grep -c -E "ERROR|WARN" /var/log/app.log
4
```

Prima comandă caută textul literal „ERROR|WARN” și nu găsește nimic. A doua folosește sintaxa de bază, cu backslash. A treia e varianta recomandată.

#### 🕵️ Ochiul de Tester: testează tiparul pe exemple pozitive și negative

O expresie regulată e o mică bucată de cod și are nevoie de teste. Înainte să te bazezi pe un tipar într-un raport sau într-un script de CI, verifică-l pe **un rând care trebuie prins** și pe **un rând care nu trebuie prins**: `grep -E '" 5[0-9]{2} '` trebuie să găsească `" 500 89` și `" 503 190`, dar nu `200 500 "https…` (dimensiunea logo-ului). Exact ca la testarea valorilor-limită din Masterclass QA Manual.

```console
qa-tester@linux-sandbox:~$ printf '%s\n' '"POST /pay HTTP/1.1" 500 89' '"GET /logo.png HTTP/1.1" 200 500' '"POST /orders HTTP/1.1" 503 190' > /tmp/probe.txt
qa-tester@linux-sandbox:~$ grep -n -E '" 5[0-9]{2} ' /tmp/probe.txt
1:"POST /pay HTTP/1.1" 500 89
3:"POST /orders HTTP/1.1" 503 190
```

#### 🧪 Exercițiu de reflexie

Scrie un tipar care găsește în access log doar cererile `POST` care s-au terminat cu un cod 5xx. Verifică-l pe log și explică de ce `grep POST | grep 5` nu ar fi fost suficient.

## **Capitolul 6: Formate de log și marcaje de timp 🕰️**

**🧠 Perspectivă**

Fiecare program își scrie log-ul în felul lui. Odată ce recunoști formatul, știi ce câmp cauți și în ce poziție. În acest capitol citim patru formate pe care le vei întâlni sigur (nginx, log de aplicație, JSON, rapoarte de test) și rezolvăm cea mai frecventă sursă de confuzie: **ora**.

### 6.1 Access log-ul nginx (formatul „combined”)

![Fig. 8 — Anatomia unei linii din access log-ul nginx](/images/sessions/linux-for-testing/lx_s2/fig07_nginx_combined.png)

*Fig. 8 — Anatomia unei linii din access log-ul nginx:*

- **`192.168.1.88`** e adresa IP a clientului (sau a proxy-ului din fața serverului).
- **`[05/Dec/2026:10:01:02 +0200]`** e ora, cu **fusul orar** (`+0200` = ora României iarna).
- **`"POST /api/v1/payments HTTP/1.1"`** e cererea: metodă, cale, protocol.
- **`500`** e codul de stare HTTP: `2xx` succes, `3xx` redirecționare, `4xx` eroare a clientului, `5xx` eroare a serverului.
- **`89`** e dimensiunea răspunsului în octeți. Un răspuns de eroare foarte mic e adesea o pagină generică.
- **`"-"`** este *referer*-ul (de unde a venit utilizatorul), iar ultimul câmp e *user-agent*-ul. Acolo vezi dacă cererea a venit de la Playwright, de la k6 sau de la un browser real.

```console
qa-tester@linux-sandbox:~$ grep -E '" 5[0-9]{2} ' /var/log/nginx/access.log | grep -c Playwright
2
qa-tester@linux-sandbox:~$ grep "k6/" /var/log/nginx/access.log | grep -o -E '" [0-9]{3} ' | sort | uniq -c
      2 " 201 
      1 " 400 
      1 " 500 
      2 " 503 
qa-tester@linux-sandbox:~$ grep -E '" 499 ' /var/log/nginx/access.log
192.168.1.88 - - [05/Dec/2026:10:06:00 +0200] "POST /api/v1/payments HTTP/1.1" 499 0 "-" "Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/131.0 Playwright"
```

> 💡 Știai că? Codul **499** nu există în standardul HTTP. Este un cod specific nginx, care înseamnă „clientul a închis conexiunea înainte de răspuns”. În testele UI îl vezi des când un test Playwright se termină (sau dă timeout) înainte ca serverul să răspundă. Codurile **502** și **503** înseamnă că nginx nu a primit un răspuns valid de la aplicația din spate. Cauza o găsești în `error.log`.

```console
qa-tester@linux-sandbox:~$ cat /var/log/nginx/error.log
2026/12/05 10:01:02 [error] 31#31: *812 upstream prematurely closed connection while reading response header from upstream, client: 192.168.1.88, server: shop.staging.local, request: "POST /api/v1/payments HTTP/1.1", upstream: "http://10.0.0.40:8080/api/v1/payments"
2026/12/05 10:01:05 [error] 31#31: *815 connect() failed (111: Connection refused) while connecting to upstream, client: 192.168.1.88, server: shop.staging.local, request: "POST /api/v1/payments HTTP/1.1", upstream: "http://10.0.0.40:8080/api/v1/payments"
2026/12/05 10:02:03 [warn] 31#31: *840 an upstream response is buffered to a temporary file /var/cache/nginx/proxy_temp/1/00/0000000001 while reading upstream
2026/12/05 10:02:03 [error] 31#31: *841 no live upstreams while connecting to upstream, client: 10.0.0.15, server: shop.staging.local, request: "POST /api/v1/orders HTTP/1.1"
```

### 6.2 Log-ul aplicației: text vs. JSON

Log-ul din LMS (`/var/log/app.log`) e un **log text**: ușor de citit pentru oameni, dar fiecare echipă îl formatează altfel. Tot mai multe aplicații scriu **log-uri structurate**, în format **JSON**, câte un obiect pe rând (*JSON Lines*). Sunt mai greu de citit cu ochiul liber, dar fiecare câmp are un nume fix:

```console
qa-tester@linux-sandbox:~$ head -n 2 /var/log/app/app.json.log
{"ts":"2026-12-05T07:58:20.114Z","level":"INFO","service":"auth","trace_id":"a1f3c9","user_id":101,"msg":"login successful"}
{"ts":"2026-12-05T07:59:02.517Z","level":"WARN","service":"auth","trace_id":"b77e01","user_id":null,"msg":"login failed: invalid credentials","ip":"10.0.0.30"}
qa-tester@linux-sandbox:~$ grep '"level":"ERROR"' /var/log/app/app.json.log | wc -l
4
qa-tester@linux-sandbox:~$ grep -o '"msg":"[^"]*"' /var/log/app/app.json.log | head -n 4
"msg":"login successful"
"msg":"login failed: invalid credentials"
"msg":"order created"
"msg":"Connection timeout to payment provider"
qa-tester@linux-sandbox:~$ grep '"trace_id":"c0d4e2"' /var/log/app/app.json.log
{"ts":"2026-12-05T08:00:30.902Z","level":"INFO","service":"orders","trace_id":"c0d4e2","user_id":102,"msg":"order created","order_id":5002,"total":450.00}
{"ts":"2026-12-05T08:01:02.331Z","level":"ERROR","service":"payment","trace_id":"c0d4e2","user_id":102,"msg":"Connection timeout to payment provider","provider":"gateway.stripe.local:443","timeout_ms":5000}
{"ts":"2026-12-05T08:01:05.008Z","level":"ERROR","service":"payment","trace_id":"c0d4e2","user_id":102,"msg":"Payment provider unreachable","retry":1}
```

- **`grep` funcționează și pe JSON**, cu condiția să cauți textul exact (`"level":"ERROR"`, fără spații, cum e scris în fișier).
- **`trace_id`** leagă toate evenimentele unei singure cereri, prin mai multe servicii: comanda `c0d4e2` a trecut prin `orders`, apoi a picat de două ori în `payment`. Pentru un tester, e firul roșu al raportului de bug.
- **Pentru JSON complex** se folosește `jq` (Sesiunea 3), care înțelege structura, nu doar textul.

#### 🕵️ Ochiul de Tester: log-urile pot conține secrete

Uită-te la rândul `DEBUG` din `app.json.log`: conține un header `Authorization: Bearer …`. Un token de acces scris în log poate fi citit de oricine are acces la log-uri (colegi, furnizori, un atacator care a obținut acces la serverul de log-uri). Când găsești așa ceva, **raportează-l ca bug de securitate**, nu îl copia în tichet și nu-l lipi într-un asistent AI.

```console
qa-tester@linux-sandbox:~$ grep -c -i -E 'authorization|bearer|password|passwd|secret|token' /var/log/app/app.json.log
1
```

### 6.3 Rapoartele de test: pytest și JUnit XML

Testele automate produc și ele log-uri. Cele două formate pe care le vei citi cel mai des sunt ieșirea text a `pytest` și raportul **JUnit XML**, pe care îl înțeleg Jenkins, GitLab, GitHub Actions și aproape orice instrument de CI:

```console
qa-tester@linux-sandbox:~$ tail -n 3 ~/test-results/pytest.log
FAILED tests/api/test_payments.py::test_pay_order - assert 500 == 201
FAILED tests/ui/test_checkout.py::test_checkout_happy_path - playwright._impl._errors.TimeoutError
============= 2 failed, 9 passed, 1 skipped in 14.82s ==============
qa-tester@linux-sandbox:~$ grep -E "FAILED|ERROR" ~/test-results/pytest.log
tests/api/test_payments.py::test_pay_order FAILED                        [ 58%]
tests/ui/test_checkout.py::test_checkout_happy_path FAILED               [ 75%]
FAILED tests/api/test_payments.py::test_pay_order - assert 500 == 201
FAILED tests/ui/test_checkout.py::test_checkout_happy_path - playwright._impl._errors.TimeoutError
qa-tester@linux-sandbox:~$ grep -E "^E " ~/test-results/pytest.log
E       assert 500 == 201
E        +  where 500 = <Response [500]>.status_code
E       playwright._impl._errors.TimeoutError: Locator.click: Timeout 5000ms exceeded.
E       Call log:
E         - waiting for get_by_role("button", name="Plătește")
qa-tester@linux-sandbox:~$ grep -c "<testcase " ~/test-results/junit.xml
12
qa-tester@linux-sandbox:~$ grep -B 1 "<failure" ~/test-results/junit.xml | grep -o 'name="[^"]*"'
name="tests.api.test_payments"
name="test_pay_order"
name="tests.ui.test_checkout"
name="test_checkout_happy_path"
```

- **`tail -n 3`** îți dă rezumatul: 2 picate, 9 trecute, 1 sărit.
- **Rândurile care încep cu `E `** sunt explicațiile pytest pentru fiecare aserțiune picată: `assert 500 == 201`.
- **În JUnit XML**, fiecare test e un element `<testcase>`, iar cele picate conțin `<failure>`. Cu `grep -B 1` iei rândul de dinaintea eșecului, adică numele testului.
- **Leagă cele două lumi:** testul `test_pay_order` a primit 500 la 10:01:02. La aceeași secundă, access log-ul are `POST /api/v1/payments 500`, iar `error.log` spune `upstream prematurely closed connection`. Asta e o investigație completă, în trei comenzi.

![Fig. 9 — Firul investigației: de la testul picat la cauză](/images/sessions/linux-for-testing/lx_s2/fig12_investigation_thread.png)

*Fig. 9 — Firul investigației: de la testul picat la cauză:*

- **pytest.log și junit.xml** îți spun *ce* a picat și cu ce mesaj.
- **access.log** îți spune *când* și *unde*: ora exactă și cererea HTTP.
- **error.log** (proxy-ul) și **app.json.log** (aplicația) îți spun *de ce*. Legătura e aceeași secundă (atenție la UTC) și același `trace_id`.

### 6.4 Ora, fusul orar și epoch-ul

Cea mai frecventă confuzie în investigații: **ora din log nu e ora ta**. În fișierele din laborator, același eveniment (plata eșuată) apare de două ori:

- în `access.log`: `[05/Dec/2026:10:01:02 +0200]`, adică ora locală a serverului, cu decalajul față de UTC;
- în `app.json.log`: `"ts":"2026-12-05T08:01:02.331Z"`, adică ora **UTC**. `Z` vine de la „Zulu”, numele militar pentru UTC.

![Fig. 10 — Același eveniment, trei reprezentări ale timpului](/images/sessions/linux-for-testing/lx_s2/fig08_time_formats.png)

*Fig. 10 — Același eveniment, trei reprezentări ale timpului:*

- **Ora locală cu decalaj** (`10:01:02 +0200`) este exactă, pentru că decalajul e scris explicit.
- **UTC în format ISO 8601** (`2026-12-05T08:01:02Z`) este standardul recomandat pentru log-uri și se sortează corect ca text.
- **Epoch-ul** (`1796457662`) reprezintă numărul de secunde de la 1 ianuarie 1970 UTC. Îl întâlnești în JSON, în baze de date și în metrici.
- **Regula testerului:** în raportul de bug scrie ora **cu fusul orar** sau în UTC, niciodată doar „la 10:01”.

Comanda `date` convertește între ele:

```console
qa-tester@linux-sandbox:~$ TZ=UTC date -d "2026-12-05 10:01:02 +0200" '+%F %T %Z'
2026-12-05 08:01:02 UTC
qa-tester@linux-sandbox:~$ TZ=Europe/Bucharest date -d "2026-12-05T08:01:02Z" '+%F %T %Z (%z)'
2026-12-05 10:01:02 EET (+0200)
qa-tester@linux-sandbox:~$ date -u -d "2026-12-05T08:01:02Z" +%s
1796457662
qa-tester@linux-sandbox:~$ date -u -d @1796457662 '+%F %T UTC'
2026-12-05 08:01:02 UTC
qa-tester@linux-sandbox:~$ date -u -d @1600000000 '+%F %T UTC'
2020-09-13 12:26:40 UTC
```

Ultima linie e o dată celebră: **13 septembrie 2020, 12:26:40 UTC**, momentul în care epoch-ul a ajuns la 1.600.000.000. Expresiile regulate de recunoaștere a orei din unele instrumente de log-uri (cel mai cunoscut caz: fișierul `datetime.xml` din Splunk) nu mai recunoșteau orele epoch de după acest moment (vezi Capitolul Bonus).

### 6.5 Filtrarea pe intervale de timp

Cu formatele de mai sus, un interval de timp devine un tipar de text. Cazul cel mai frecvent: „ce s-a întâmplat între 10:01 și 10:04?”

```console
qa-tester@linux-sandbox:~$ grep -E '^2026-10-31 10:0[1-4]:' /var/log/app.log
2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
2026-10-31 10:01:05 WARN [OrderService] Payment retry 1 initiated for order 5001
2026-10-31 10:01:12 ERROR [PaymentGateway] Transaction declined: INSUFFICIENT_FUNDS user=101 code=PAY_ERR_04
2026-10-31 10:02:40 INFO [AuthService] User 102 login successful from 192.168.1.88
2026-10-31 10:03:10 INFO [CartService] Cart 881 items=3 total=450.00 RON
2026-10-31 10:04:22 ERROR [DatabasePool] Deadlock detected in table orders_queue on thread pool worker-3
qa-tester@linux-sandbox:~$ grep -E '05/Dec/2026:10:0[12]:' /var/log/nginx/access.log | grep -c ''
8
qa-tester@linux-sandbox:~$ grep -E '"ts":"2026-12-05T08:0[12]:' /var/log/app/app.json.log | grep -o '"level":"[A-Z]*"' | sort | uniq -c
      3 "level":"ERROR"
      1 "level":"WARN"
```

Atenție la ultima linie: în JSON intervalul „10:01–10:02, ora României” devine **08:01–08:02 UTC**. Dacă ai fi căutat `T10:0`, nu ai fi găsit nimic și ai fi concluzionat, greșit, că nu au fost erori.

#### 💡 Analogia QualiAdept: „Martorii din fusuri orare diferite”

Trei martori la același accident, sunând din București, Londra și New York, vor spune „la 10”, „la 8” și „la 3”. Toți au dreptate. Dacă anchetatorul nu întreabă „la ce oră, după ce ceas?”, crede că au fost trei accidente. Log-urile sunt martorii tăi: întreabă-le mereu fusul orar.

#### 🧪 Exercițiu de reflexie

Un coleg din Londra raportează: „Plata a picat la 08:01”. Serverul tău scrie log-ul nginx în ora României, iar aplicația scrie în UTC. Ce oră cauți în fiecare dintre cele două log-uri? Scrie cele două comenzi `grep`.

## **Capitolul 7: Salvarea dovezilor pentru rapoartele de bug 🧾**

**🧠 Perspectivă**

O investigație bună nu valorează nimic dacă dovada se pierde odată cu rotirea log-ului de mâine. În Masterclass QA Manual ai învățat ce conține un raport de bug. Aici înveți să **extragi** din server exact rândurile relevante, într-un fișier curat, cu context, pe care îl atașezi la tichet. Instrumentul de bază este redirecționarea.

### 7.1 > și >>: scrie sau adaugă

![Fig. 11 — Redirecționări: > suprascrie, >> adaugă, 2> separă erorile](/images/sessions/linux-for-testing/lx_s2/fig09_redirection.png)

*Fig. 11 — Redirecționări: > suprascrie, >> adaugă, 2> separă erorile:*

- **`comandă > fișier`** trimite ieșirea în fișier și **golește** fișierul înainte. Dacă fișierul nu există, îl creează.
- **`comandă >> fișier`** **adaugă** la sfârșitul fișierului, fără să șteargă ce era.
- **`comandă 2> erori.txt`** trimite separat mesajele de eroare (*stderr*), care altfel ar apărea doar pe ecran.
- **`comandă > tot.txt 2>&1`** pune și ieșirea, și erorile în același fișier (ordinea contează: întâi `>`, apoi `2>&1`).

```console
qa-tester@linux-sandbox:/tmp$ grep ERROR /var/log/app.log > /tmp/critical_errors.log
qa-tester@linux-sandbox:/tmp$ wc -l /tmp/critical_errors.log
3 /tmp/critical_errors.log
qa-tester@linux-sandbox:/tmp$ grep WARN /var/log/app.log >> /tmp/critical_errors.log
qa-tester@linux-sandbox:/tmp$ wc -l /tmp/critical_errors.log
4 /tmp/critical_errors.log
qa-tester@linux-sandbox:/tmp$ grep ERROR /var/log/app.log > /tmp/critical_errors.log
qa-tester@linux-sandbox:/tmp$ wc -l /tmp/critical_errors.log
3 /tmp/critical_errors.log
```

Al treilea `>` a **suprascris** fișierul: rândul `WARN` adăugat cu `>>` a dispărut. Este cea mai frecventă pierdere de dovezi.

```console
qa-tester@linux-sandbox:/tmp$ grep "timeout" /var/log/app.log /var/log/lipsa.log > found.txt 2> errors.txt
qa-tester@linux-sandbox:/tmp$ cat found.txt
/var/log/app.log:2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
qa-tester@linux-sandbox:/tmp$ cat errors.txt
grep: /var/log/lipsa.log: No such file or directory
qa-tester@linux-sandbox:/tmp$ grep "timeout" /var/log/app.log /var/log/lipsa.log > all.txt 2>&1
qa-tester@linux-sandbox:/tmp$ cat all.txt
/var/log/app.log:2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
grep: /var/log/lipsa.log: No such file or directory
```

#### ⌨️ Terminal QualiAdept: Mini-Lab linux-s2-q3 – Exportă utilizatorii activi

**Scenariu:** pentru un test de regresie ai nevoie doar de conturile active. **Cerință:** salvează în `/tmp/active_users.csv` toate rândurile din `/app/users.csv` care conțin cuvântul `active`. **Ce verifică platforma:** că fișierul există și conține `elena_tester` și `admin_master`.

```console
qa-tester@linux-sandbox:~$ grep "active" /app/users.csv > /tmp/active_users.csv
qa-tester@linux-sandbox:~$ cat /tmp/active_users.csv
1,admin_master,admin@qualiadept.ro,admin,active
2,elena_tester,elena@qa.ro,qa_engineer,active
3,dan_dev,dan@dev.ro,developer,active
```

Observă că antetul (`id,username,…,status`) nu apare, pentru că nu conține „active”, iar `test_guest` (status `disabled`) e exclus. Dacă ai nevoie de antet pentru import, îl adaugi înainte: `head -n 1 /app/users.csv > fișier` și apoi `grep … >> fișier`.

### 7.2 Un fișier de dovezi bun: context + extras + curățenie

Un extras de log aruncat într-un tichet, fără context, pierde jumătate din valoare. Un **fișier de dovezi** bun spune: de pe ce server, la ce oră a fost extras, cu ce comandă, și abia apoi conține rândurile. Iată un model pe care îl găsești și în arhivă (`scripts/collect_evidence.sh`):

```console
qa-tester@linux-sandbox:/tmp$ EV=/tmp/BUG-4821_evidence.txt
qa-tester@linux-sandbox:/tmp$ echo "# BUG-4821 – POST /api/v1/payments → 500" > "$EV"
qa-tester@linux-sandbox:/tmp$ echo "# server: $(hostname) | extras la: $(date -u '+%F %T UTC') | de: $(whoami)" >> "$EV"
qa-tester@linux-sandbox:/tmp$ echo "# comanda: grep -n -C 1 'payments' /var/log/nginx/access.log" >> "$EV"
qa-tester@linux-sandbox:/tmp$ grep -n -C 1 "payments" /var/log/nginx/access.log >> "$EV"
qa-tester@linux-sandbox:/tmp$ echo "# comanda: grep -n 'payments' /var/log/nginx/error.log" >> "$EV"
qa-tester@linux-sandbox:/tmp$ grep -n "payments" /var/log/nginx/error.log >> "$EV"
qa-tester@linux-sandbox:/tmp$ wc -l "$EV"
13 /tmp/BUG-4821_evidence.txt
qa-tester@linux-sandbox:/tmp$ head -n 6 "$EV"
# BUG-4821 – POST /api/v1/payments → 500
# server: 32e62528cbb0 | extras la: 2026-12-05 13:47:43 UTC | de: qa-tester
# comanda: grep -n -C 1 'payments' /var/log/nginx/access.log
12-192.168.1.88 - - [05/Dec/2026:10:00:30 +0200] "POST /api/v1/orders HTTP/1.1" 201 320 "-" "Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/131.0 Playwright"
13:192.168.1.88 - - [05/Dec/2026:10:01:02 +0200] "POST /api/v1/payments HTTP/1.1" 500 89 "-" "Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/131.0 Playwright"
14:192.168.1.88 - - [05/Dec/2026:10:01:05 +0200] "POST /api/v1/payments HTTP/1.1" 502 157 "-" "Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/131.0 Playwright"
```

### 7.3 Nu exporta secrete

Înainte să atașezi un extras, verifică dacă nu conține token-uri, parole, adrese de e-mail ale clienților sau numere de card. Două tehnici simple:

```console
qa-tester@linux-sandbox:/tmp$ grep '"service":"cart"' /var/log/app/app.json.log > /tmp/cart_evidence.log
qa-tester@linux-sandbox:/tmp$ grep -c -i "bearer" /tmp/cart_evidence.log
1
qa-tester@linux-sandbox:/tmp$ grep -v -i "bearer" /var/log/app/app.json.log | grep -c ""
11
qa-tester@linux-sandbox:/tmp$ sed -E 's/Bearer [A-Za-z0-9._-]+/Bearer ***REDACTED***/' /tmp/cart_evidence.log
{"ts":"2026-12-05T08:03:15.455Z","level":"DEBUG","service":"cart","trace_id":"f20a3d","user_id":101,"msg":"request headers","headers":{"Authorization":"Bearer ***REDACTED***"}}
```

- **`grep -v`** elimină complet rândurile sensibile, dacă nu ai nevoie de ele.
- **`sed`** (Sesiunea 3) înlocuiește doar secretul și păstrează restul rândului, ceea ce e mai util ca dovadă.

#### 🕵️ Ochiul de Tester: dovada trebuie să poată fi reprodusă

Scrie în raport **comanda** cu care ai obținut extrasul, nu doar rezultatul. Un programator care rulează aceeași comandă pe același server trebuie să vadă aceleași rânduri. Iar dacă log-ul se rotește între timp, fișierul tău de dovezi (salvat cu `cp -p` sau ca extras) rămâne singura sursă. Atașează-l la tichet în aceeași zi.

#### 🧪 Exercițiu de reflexie

Ai găsit eroarea de plată în trei locuri: access log, error log și log-ul JSON al aplicației. Proiectează structura fișierului de dovezi pe care l-ai atașa la tichet: ce secțiuni are, în ce ordine și ce elimini înainte de atașare?


---

### ⚡ Mini-Lab Practic: Export Utilizatori Activi cu Redirecționare (`grep` + `>`)

<LinuxTerminal
  challenge-id="linux-s2-q3"
  title="Mini-Lab: Export Utilizatori Activi în /tmp/active_users.csv"
  description="Extrage doar liniile care conțin &quot;active&quot; din /app/users.csv și salvează rezultatul în /tmp/active_users.csv."
  :initial-code="quick3Initial"
  :test-cases="quick3TestCases"
  :solution="quick3Solution"
  hint="grep &quot;active&quot; /app/users.csv > /tmp/active_users.csv"
/>

---

## **Capitolul 8: Matricea de Decizie QualiAdept 🧭**

**🧠 Perspectivă**

Matricea transformă comenzile din această sesiune în reflexe de investigație. De fiecare dată când deschizi un log, pune-ți întrebarea din prima coloană și alege comanda din a doua.

| Întrebarea ta | Comanda recomandată | De ce aceasta | Capcana de evitat |
|---|---|---|---|
| Cât de mare e log-ul? | `ls -lh`, `wc -l` | știi dacă îl poți citi sau trebuie filtrat | `cat` pe un fișier de 2 GB |
| Cum arată formatul? | `head -n 3`, `head -c 200` | vezi structura fără să încarci tot | să presupui formatul fără să-l vezi |
| Ce s-a întâmplat ultima dată? | `tail -n 50` | evenimentele noi sunt la final | să cauți de la început |
| Vreau să răsfoiesc și să caut | `less`, apoi `/text`, `n`, `&filtru` | rapid pe orice dimensiune | `cat … \| more` pe fișiere uriașe |
| Ce scrie serverul în timp ce testez? | `tail -f` (sau `tail -F`) | legătură directă acțiune → efect | să uiți de rotirea log-ului (`-F`) |
| Unde apare o eroare? | `grep -n "text" fișier` | rândul exact, citabil în raport | să numeri fără să vezi rândurile |
| Câte erori sunt? | `grep -c`, cu tipar precis (`'" 500 '`) | o cifră pentru raport | numărul fals de la `grep 500` |
| Fără zgomot | `grep -v "GET /health"` | elimini monitorizarea și fișierele statice | să ascunzi din greșeală rânduri importante |
| Majuscule necunoscute | `grep -i` | prinde ERROR, Error, error | să ratezi „Error” scris altfel |
| Contextul unei excepții | `grep -C 3`, `-A`, `-B` | vezi cauza și efectul | un singur rând scos din context |
| Nu știu în ce fișier e | `grep -r -l "text" /var/log` | lista fișierelor relevante | să le deschizi pe rând |
| Tipar cu alternative sau repetări | `grep -E 'A\|B'`, `[0-9]{3}` | sintaxă clară, fără backslash-uri | `grep "A\|B"` uitat fără `-E` |
| Caut text cu `[ ] . *` | `grep -F "[PaymentGateway]"` | caracterele sunt literale | `[...]` interpretat ca o clasă de caractere |
| Un interval de timp | `grep -E '10:0[1-4]:'` | filtrul pe text al orei | fusul orar: UTC vs. ora locală |
| Salvez dovada | `grep … > BUG-123.txt`, apoi `>>` | fișier atașabil, reproductibil | al doilea `>` care șterge primul extras |
| Extrasul conține secrete? | `grep -c -i "bearer\|password"`, `sed` pentru mascare | protejezi datele | token-uri lipite în tichet sau într-un chat AI |

#### 🕵️ Ochiul de Tester: întâi întrebarea, apoi comanda

Un tester începător deschide log-ul și „se uită prin el”. Un tester experimentat formulează întâi întrebarea („a fost vreo eroare 5xx pe `/payments` între 10:00 și 10:05, ora României?”) și abia apoi scrie comanda care răspunde exact la ea. Matricea de mai sus e o listă de întrebări bune.

## **Capitolul 9: 🛡️ The Tester's Eye & AI Guardrails**

**🧠 Perspectivă**

Asistenții AI sunt excelenți la explicat un mesaj de eroare sau la propus o expresie regulată. Dar în investigația de log-uri apar două riscuri specifice: **tiparul greșit** care pare corect (și îți dă o cifră falsă) și **datele sensibile** pe care le lipești în conversație. În Sesiunea 1 ai învățat protocolul în 5 pași pentru comenzi. Aici îl aplicăm pe regex și pe log-uri.

### 9.1 Trei sugestii AI și problemele lor

Răspunsurile sunt **reconstituite** după tipare frecvente, nu citate dintr-un produs anume:

**Sugestia 1:** *„Ca să numeri erorile de server, rulează `grep -c 5 access.log`.”*

- Prinde orice rând care conține cifra 5: ore (`10:05`), dimensiuni, ID-uri, IP-uri. Pe log-ul nostru ar număra aproape toate rândurile.
- **Varianta corectă:** `grep -c -E '" 5[0-9]{2} ' access.log`, apoi verifici rândurile fără `-c`.

**Sugestia 2:** *„Pentru erori, folosește `grep -i error`.”*

- Pe log-ul JSON prinde și `"msg":"…error…"` de nivel `INFO`, iar pe un log text prinde `ErrorBoundary rendered` sau `errors=0`. Pe de altă parte, ratează `FATAL`, `CRITICAL` și `Exception`.
- **Varianta mai bună:** filtrezi după **câmpul de nivel**: `grep -E ' (ERROR|FATAL) '` pe text și `grep -E '"level":"(ERROR|FATAL)"'` pe JSON.

**Sugestia 3:** *„Lipește aici ultimele 500 de rânduri din log și îți spun care e problema.”*

- Log-urile conțin token-uri, adrese de e-mail, ID-uri de clienți, adrese IP interne. Să le lipești într-un serviciu extern poate încălca politica firmei și GDPR.
- **Varianta prudentă:** extragi doar rândurile relevante, **maschezi** datele sensibile (Capitolul 7.3) și verifici politica firmei privind instrumentele AI aprobate.

### 9.2 Cum verifici un tipar propus de AI

![Fig. 12 — Verificarea unui tipar regex propus de AI în 4 pași](/images/sessions/linux-for-testing/lx_s2/fig10_ai_regex_check.png)

*Fig. 12 — Verificarea unui tipar regex propus de AI în 4 pași:*

- **1. Citește-l.** Poți explica fiecare simbol? `.` e „orice caracter”, nu „punct”.
- **2. Rulează-l fără `-c`.** Uită-te la rândurile prinse, nu doar la număr.
- **3. Rulează inversul.** `grep -v` cu același tipar: rândurile rămase conțin ceva ce ar fi trebuit prins?
- **4. Testează pe exemple-limită.** Un fișier mic cu rânduri care trebuie prinse și rânduri care nu trebuie prinse (secțiunea 5.3).

```console
qa-tester@linux-sandbox:~$ grep -c 5 /var/log/nginx/access.log
30
qa-tester@linux-sandbox:~$ grep -c -E '" 5[0-9]{2} ' /var/log/nginx/access.log
5
qa-tester@linux-sandbox:~$ grep -c -i "error" /var/log/app/app.json.log
4
qa-tester@linux-sandbox:~$ grep -c -E '"level":"(ERROR|FATAL)"' /var/log/app/app.json.log
4
```

`grep -c 5` „găsește” 30 de rânduri din 30, iar tiparul precis găsește 5. Pe log-ul JSON, `-i error` dă 4, la fel ca filtrul pe nivel, dar doar din noroc: în alt log, cele două cifre ar fi diferite. Un tester nu se bazează pe noroc.

#### 🕵️ Ochiul de Tester: o cifră fără rânduri nu e o dovadă

Dacă un asistent AI (sau un coleg) îți dă un număr, „au fost 37 de erori”, întreabă întotdeauna: **ce comandă** și **ce rânduri**? Un raport de bug cu „37 de erori” care se dovedesc 2 erori și 35 de rânduri irelevante îți scade credibilitatea pentru toate rapoartele următoare.

#### 🧪 Exercițiu de reflexie

Cere unui asistent AI un tipar `grep` pentru „toate cererile lente sau eșuate de la Playwright”. Aplică cei 4 pași pe răspuns, folosind `/var/log/nginx/access.log`. Ce ai schimbat în tipar și de ce?

## **Capitolul 10: 💻 Provocări Interactive în Terminal**

Provocările de mai jos sunt **exact** cele din terminalul interactiv al LMS (componenta `LinuxTerminal`), cu aceleași identificatoare, același cod de pornire și aceleași teste. Platforma rulează tot scriptul tău într-un terminal nou, pornit din sistemul de fișiere descris în capitolele anterioare, apoi verifică testele. Mini-laburile `linux-s2-q1`, `linux-s2-q2`, `linux-s2-q3` le-ai rezolvat deja pe parcursul capitolelor. Soluțiile complete sunt în Anexă.

<LinuxTerminal
  challenge-id="linux-s2-c1"
  title="Provocarea 1: Extragerea și Salvarea Erorilor Critice"
  description="Filtrează erorile din app.log și creează fișierul de raport critical_errors.log în /tmp."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Scrie comanda: grep ERROR /var/log/app.log > /tmp/critical_errors.log"
/>

---

<LinuxTerminal
  challenge-id="linux-s2-c2"
  title="Provocarea 2: Contorizarea Incidentelor HTTP 500"
  description="Numără direct aparițiile statusului 500 în log-ul de acces al serverului web."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="Folosește opțiunea -c a comenzii grep: grep -c '500' /var/log/nginx_access.log"
/>

---

### Provocări suplimentare

---

### Provocarea 3: Probe cu numărul liniei pentru bug report

**Scenariu:** Developerul îți cere „exact unde în log” apare fiecare eroare. Numerele de linie din grep -n îi permit să sară direct la context.

**Dificultate:** ușor · **Concepte:** grep -n · redirecționare > · probe pentru bug report  
**Material:** Sesiunea 2 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s2-c3"
  :title="linux_s2_c3_title"
  :description="linux_s2_c3_description"
  :initial-code="linux_s2_c3_initialCode"
  :test-cases="linux_s2_c3_tests"
  :solution="linux_s2_c3_solution"
  :hint="linux_s2_c3_hint"
/>

---

### Provocarea 4: Ce s-a întâmplat la finalul rulării?

**Scenariu:** Suita a picat în ultimele minute. Nu te interesează mesajele de rutină, ci doar ce a mers prost spre final.

**Dificultate:** mediu · **Concepte:** tail -n · grep -v · pipe | · wc -l  
**Material:** Sesiunea 2 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s2-c4"
  :title="linux_s2_c4_title"
  :description="linux_s2_c4_description"
  :initial-code="linux_s2_c4_initialCode"
  :test-cases="linux_s2_c4_tests"
  :solution="linux_s2_c4_solution"
  :hint="linux_s2_c4_hint"
/>

---

### Provocarea 5: Cine a primit 500 pe /api/v1/orders?

**Scenariu:** Echipa de backend vrea să știe de la ce IP a venit cererea care a dat 500 la crearea comenzii, ca să reproducă problema cu aceleași date.

**Dificultate:** mediu · **Concepte:** grep în pipe · filtrare dublă · log nginx  
**Material:** Sesiunea 2 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s2-c5"
  :title="linux_s2_c5_title"
  :description="linux_s2_c5_description"
  :initial-code="linux_s2_c5_initialCode"
  :test-cases="linux_s2_c5_tests"
  :solution="linux_s2_c5_solution"
  :hint="linux_s2_c5_hint"
/>

## **Capitolul 11: Recapitulare & Misiunea practică 🎯**

**🧠 Perspectivă**

Acum poți deschide orice log de pe un server și poți ajunge, în câteva comenzi, de la „ceva nu merge” la rândul exact, cu ora exactă, salvat într-un fișier de dovezi. Fișa de mai jos rezumă sesiunea, iar misiunea practică simulează o investigație reală, de la test picat la tichet.

### 11.1 Fișa de buzunar

| Comandă | Ce face | Exemplu |
|---|---|---|
| `wc -l fișier` | numără rândurile | `wc -l /var/log/app.log` |
| `cat -n fișier` | afișează tot, cu numere de rând | `cat -n /var/log/app.log` |
| `less fișier` | răsfoiește (`/` caută, `G` final, `F` urmărește, `q` iese) | `less +G app.log` |
| `head -n N` | primele N rânduri | `head -n 1 /app/users.csv` |
| `tail -n N`, `tail -n +N` | ultimele N rânduri / de la rândul N | `tail -n 1 app.log`, `tail -n +2 users.csv` |
| `tail -f`, `tail -F` | urmărește în timp real | `tail -f /var/log/app.log` |
| `grep TIPAR fișier` | rândurile potrivite | `grep ERROR app.log` |
| `grep -i -n -c -v -w` | majuscule, numere, numărare, invers, cuvânt întreg | `grep -c -w 500` |
| `grep -E`, `grep -F` | regex extins / text literal | `grep -E 'ERROR\|WARN'` |
| `grep -o` | doar partea potrivită | `grep -o 'user=[0-9]+'` (cu `-E`) |
| `grep -A/-B/-C N` | context | `grep -C 2 Deadlock` |
| `grep -r -l` | recursiv / doar nume de fișiere | `grep -r -l timeout /var/log` |
| `grep -q` | doar codul de ieșire (0/1/2) | `if grep -q ERROR app.log; then …` |
| `> fișier`, `>> fișier` | salvează / adaugă | `grep ERROR app.log > /tmp/err.log` |
| `2> fișier`, `> fișier 2>&1` | erorile separat / împreună | `cmd > all.txt 2>&1` |
| `date -u -d … +%s`, `date -d @N` | conversii de timp și epoch | `date -u -d @1600000000` |

### 11.2 Misiunea practică: „De la test picat la tichet”

Rularea de azi-noapte a raportat `test_pay_order` picat (`assert 500 == 201`). Lucrezi în laborator (sau în terminalul LMS, pe log-urile disponibile acolo) și trebuie să predai un fișier de dovezi complet.

1. **Rezumatul rulării.** Afișează ultimele 3 rânduri din `~/test-results/pytest.log` și toate rândurile care încep cu `FAILED`.
2. **Testul picat în JUnit.** Găsește în `junit.xml` mesajul eșecului pentru `test_pay_order`.
3. **Cererea HTTP.** Găsește în `/var/log/nginx/access.log` toate cererile `POST /api/v1/payments` și codurile lor de răspuns.
4. **Numărul real de erori 5xx** din access log, cu un tipar precis. Verifică și rândurile, nu doar cifra.
5. **Cauza din nginx.** Ce spune `error.log` la aceeași secundă cu primul 500?
6. **Povestea completă din aplicație.** Găsește `trace_id`-ul erorii de plată în `app.json.log` și afișează toate evenimentele cu acel `trace_id`. Convertește ora primului eveniment din UTC în ora României.
7. **Fișierul de dovezi.** Construiește `/tmp/BUG-4821_evidence.txt` cu antet (server, oră UTC, utilizator) și cu secțiunile de la pașii 1–6, fiecare precedată de comanda folosită.
8. **Curățenia.** Verifică dacă fișierul conține `Bearer` sau `password` și maschează ce găsești.

**Criterii de reușită:** fiecare afirmație din fișier e susținută de o comandă scrisă deasupra rezultatului, cifra erorilor 5xx e corectă (5), fusul orar e menționat explicit și nu există secrete în fișier. Soluția de referință se află în Anexă și în arhiva cu cod sursă (`solutions/mission_s2.sh`).

## **Capitolul Bonus: Când log-urile au spus prea mult sau au mințit 📜**

**🧠 Perspectivă**

Log-urile sunt dovezi, dar și date. Pot conține ce nu trebuie, pot fi citite de cine nu trebuie și pot fi interpretate greșit de instrumentele care le prelucrează. Cele trei incidente de mai jos sunt documentate public, iar fiecare are o lecție directă pentru modul în care un tester citește și protejează log-urile.

### B.1 Twitter: parolele scrise în clar într-un log intern (mai 2018)

**Ce s-a întâmplat.** Pe 3 mai 2018, Twitter a anunțat că a descoperit un bug care salva **parolele utilizatorilor nemascate într-un log intern**. În mod normal, parola era procesată printr-un algoritm de hashing (bcrypt) înainte de a fi stocată. Bug-ul o scria însă în log **înainte** de acest pas. Compania a declarat că nu a găsit indicii de acces neautorizat, dar a cerut tuturor utilizatorilor să-și schimbe parola, pe Twitter și pe orice alt serviciu unde o foloseau.

**Reacția.** Bug-ul a fost corectat, log-ul șters, iar Twitter a explicat public cauza. Incidentul a devenit un exemplu clasic pentru regula „nu loga niciodată date sensibile, nici măcar temporar”.

**Lecția pentru tester.**

- Log-urile sunt un **canal de ieșire al datelor**, la fel ca un API. Trebuie testate pentru scurgeri de date.
- Un test simplu, automatizat: după un scenariu de autentificare cu o parolă unică (de exemplu `QaPass#4821!`), `grep -r "QaPass#4821" /var/log` trebuie să întoarcă **codul 1** (nimic găsit).
- **Testul care l-ar fi prins:** exact acesta, rulat în pipeline pe mediul de staging, după fiecare release al serviciului de autentificare.

### B.2 Splunk „Y2K20”: anii de două cifre și epoch-ul de 1,6 miliarde (2020)

**Ce s-a întâmplat.** Splunk, una dintre cele mai folosite platforme de analiză a log-urilor, recunoaște automat ora fiecărui eveniment cu ajutorul unor expresii regulate din fișierul `datetime.xml`. În noiembrie 2019, compania a anunțat o problemă: versiunile nepatch-uite acceptau anii de două cifre doar până la `19`. Începând cu **1 ianuarie 2020**, evenimentele cu date de tipul `05/12/20` urmau să primească ore greșite. Mai mult, începând cu **13 septembrie 2020, ora 12:26:39 UTC**, aceleași instanțe nu mai recunoșteau orele scrise ca **epoch** (secunde de la 1970), pentru că epoch-ul trecea de 1.600.000.000.

**Reacția.** Splunk a publicat patch-uri, o aplicație de înlocuire temporară a fișierului și instrucțiuni de verificare, cu avertismentul că datele indexate cu ore greșite nu pot fi corectate ulterior, ci doar reindexate.

**Lecția pentru tester.**

- O oră interpretată greșit înseamnă evenimente „mutate” în altă zi, căutări care nu le mai găsesc și date șterse prematur de politica de retenție. Investigația ta se bazează pe aceste ore.
- **Datele calendaristice sunt date de test cu valori-limită:** 31 decembrie / 1 ianuarie, 29 februarie, schimbarea orei de vară, pragul de 1.600.000.000 și, mai departe, 2038 (problema epoch-ului pe 32 de biți).
- **Testul care l-ar fi prins:** un set de evenimente de test cu ore din viitor (2020, 2038), trimise prin pipeline-ul de log-uri și verificate la capăt: „evenimentul apare în căutare la ora corectă?”.

### B.3 Microsoft: 250 de milioane de înregistrări de suport expuse (decembrie 2019)

**Ce s-a întâmplat.** Pe 29 decembrie 2019, cercetătorul în securitate **Bob Diachenko** (Comparitech) a descoperit cinci servere Elasticsearch, accesibile public fără parolă, care conțineau aproximativ **250 de milioane** de înregistrări din sistemul de asistență pentru clienți al Microsoft, colectate între 2005 și 2019. Majoritatea datelor personale erau anonimizate automat, dar unele înregistrări conțineau adrese de e-mail și IP în clar. Serverele fuseseră indexate de un motor de căutare pentru dispozitive expuse pe 28 decembrie.

**Reacția.** Microsoft a securizat serverele pe 30 decembrie, la o zi după notificare. În ianuarie 2020, compania a explicat că o modificare a regulilor de securitate a rețelei, făcută la începutul lui decembrie, era configurată greșit și a expus datele.

**Lecția pentru tester.**

- O bază de log-uri (Elasticsearch, OpenSearch, Splunk, Loki) e **tot o bază de date**, cu aceleași cerințe de securitate: autentificare, rețea restricționată, mascarea datelor personale.
- Anonimizarea automată nu e perfectă: e-mailurile scrise într-un format neașteptat au scăpat filtrului. Asta e o problemă tipică de **testare cu date neobișnuite**.
- **Testul care l-ar fi prins:** un test de infrastructură, după fiecare modificare de rețea, care încearcă să acceseze serverele de log-uri din afara rețelei interne și se așteaptă la refuz, plus un test de mascare cu formate de e-mail neobișnuite.

#### 🧪 Exercițiu de reflexie

Alege unul dintre incidente și scrie un caz de test complet (precondiții, pași, rezultat așteptat), folosind comenzile din această sesiune (`grep -r`, `grep -c`, `date`). În ce etapă a pipeline-ului l-ai rula?

## **Anexa: Soluții și explicații ✅**

### A.1 Mini-Lab linux-s2-q1 – Antetul și ultimul eveniment

```bash
head -n 1 /app/users.csv
tail -n 1 /var/log/app.log
```

`head -n 1` afișează antetul CSV (`id,username,email,role,status`), iar `tail -n 1` afișează ultimul eveniment, cel de la `HealthCheck`. Platforma caută ambele texte în ieșire.

### A.2 Mini-Lab linux-s2-q2 – Toate problemele gateway-ului de plăți

```bash
grep -i "paymentgateway" /var/log/app.log
```

Fără `-i`, tiparul scris cu litere mici nu ar găsi `PaymentGateway`. Platforma verifică faptul că ieșirea conține `Connection timeout` și `INSUFFICIENT_FUNDS`.

### A.3 Mini-Lab linux-s2-q3 – Exportă utilizatorii activi

```bash
grep "active" /app/users.csv > /tmp/active_users.csv
```

Fișierul conține cele trei conturi active. Platforma verifică existența fișierului și prezența lui `elena_tester` și `admin_master`.

### A.4 Provocările interactive – soluții

#### linux-s2-c1 – Extragerea și Salvarea Erorilor Critice

```bash
grep ERROR /var/log/app.log > /tmp/critical_errors.log
```

**De ce trece testele:**

- **Fișierul /tmp/critical_errors.log a fost creat** – `file_exists`: există calea `/tmp/critical_errors.log`
- **Fișierul conține eroarea de timeout** – `file_contains`: fișierul `/tmp/critical_errors.log` conține `Connection timeout to payment provider`
- **Fișierul conține eroarea de deadlock** – `file_contains`: fișierul `/tmp/critical_errors.log` conține `Deadlock detected in table orders_queue`

#### linux-s2-c2 – Contorizarea Incidentelor HTTP 500

```bash
grep -c "500" /var/log/nginx_access.log
```

**De ce trece testele:**

- **Numărare precisă a aparițiilor codului HTTP 500** – `stdout_exact`: ieșirea este exact `2`

#### linux-s2-c3 – Probe cu numărul liniei pentru bug report

```bash
grep -n ERROR /var/log/app.log > /tmp/bug_evidence.txt
cat /tmp/bug_evidence.txt
```

**De ce trece testele:**

- **Fișierul de probe există** – `file_exists`: există calea `/tmp/bug_evidence.txt`
- **Timeout-ul e pe linia 3** – `file_contains`: fișierul `/tmp/bug_evidence.txt` conține `3:2026-10-31 10:01:02 ERROR`
- **Deadlock-ul e pe linia 8** – `file_contains`: fișierul `/tmp/bug_evidence.txt` conține `8:2026-10-31 10:04:22 ERROR`
- **Fișierul a fost afișat** – `stdout_contains`: ieșirea conține `5:2026-10-31 10:01:12 ERROR`

#### linux-s2-c4 – Ce s-a întâmplat la finalul rulării?

```bash
tail -n 5 /var/log/app.log | grep -v INFO
tail -n 5 /var/log/app.log | grep -v INFO | wc -l
```

**De ce trece testele:**

- **Apare eroarea INSUFFICIENT_FUNDS** – `stdout_contains`: ieșirea conține `INSUFFICIENT_FUNDS`
- **Apare deadlock-ul** – `stdout_contains`: ieșirea conține `Deadlock detected`
- **Nu apar linii INFO** – `stdout_regex`: ieșirea se potrivește cu expresia `^(?![\s\S]*INFO)`
- **Numărul afișat la final este 2** – `stdout_regex`: ieșirea se potrivește cu expresia `\n\s*2$`

#### linux-s2-c5 – Cine a primit 500 pe /api/v1/orders?

```bash
grep " 500 " /var/log/nginx_access.log | grep orders > /tmp/incident_orders.txt
cat /tmp/incident_orders.txt
```

**De ce trece testele:**

- **Fișierul de incident există** – `file_exists`: există calea `/tmp/incident_orders.txt`
- **Conține IP-ul 10.0.0.15** – `file_contains`: fișierul `/tmp/incident_orders.txt` conține `10.0.0.15`
- **Nu conține cererea de plată** – `stdout_regex`: ieșirea se potrivește cu expresia `^(?![\s\S]*payments)[\s\S]*orders`
- **Rezultatul a fost afișat** – `stdout_contains`: ieșirea conține `POST /api/v1/orders HTTP/1.1" 500`

### A.5 Exercițiile de reflexie (răspunsuri orientative)

- **Capitolul 2:** (a) `head -n 3` sau `head -c 300`, (b) `tail -n 20`, (c) `grep -c "OutOfMemory"` sau `grep -m 1 -n`. `cat` ar trimite 3 GB pe ecran și ar bloca terminalul minute în șir.
- **Capitolul 4:** „Ce rânduri ai numărat?” `grep -c 404` prinde și ID-uri, dimensiuni sau ore care conțin „404”. Verificarea: `grep 404 access.log | grep -v '" 404 '` (rândurile false), apoi `grep -c '" 404 '`. Și: sunt 12 link-uri **diferite** sau același link cerut de 12 ori?
- **Capitolul 5:** `grep -E '"POST [^"]*" 5[0-9]{2} '`. `grep POST | grep 5` prinde orice cifră 5 de pe rând (ore, dimensiuni).
- **Capitolul 6:** Londra iarna e UTC+0, deci 08:01 Londra = 08:01 UTC = 10:01 în România. În nginx cauți `05/Dec/2026:10:01:`, iar în JSON `"ts":"2026-12-05T08:01:`.

### A.6 Misiunea practică – soluție de referință

```bash
# 1–2. Rezumatul rulării și eșecul din JUnit
tail -n 3 ~/test-results/pytest.log
grep "^FAILED" ~/test-results/pytest.log
grep -A 1 'name="test_pay_order"' ~/test-results/junit.xml
# 3–4. Cererile de plată și erorile 5xx reale
grep "POST /api/v1/payments" /var/log/nginx/access.log
grep -E '" 5[0-9]{2} ' /var/log/nginx/access.log
grep -c -E '" 5[0-9]{2} ' /var/log/nginx/access.log          # 5
# 5. Cauza din nginx, la 10:01:02
grep "10:01:02" /var/log/nginx/error.log
# 6. Povestea completă din aplicație (UTC → ora României)
grep '"service":"payment"' /var/log/app/app.json.log | grep '"level":"ERROR"' | head -n 1
grep '"trace_id":"c0d4e2"' /var/log/app/app.json.log
TZ=Europe/Bucharest date -d "2026-12-05T08:01:02Z" '+%F %T %Z'
# 7. Fișierul de dovezi
EV=/tmp/BUG-4821_evidence.txt
echo "# BUG-4821 | server: $(hostname) | $(date -u '+%F %T UTC') | $(whoami)" > "$EV"
echo "# grep -E '\" 5[0-9]{2} ' /var/log/nginx/access.log" >> "$EV"
grep -E '" 5[0-9]{2} ' /var/log/nginx/access.log >> "$EV"
echo "# grep 10:01:02 /var/log/nginx/error.log" >> "$EV"
grep "10:01:02" /var/log/nginx/error.log >> "$EV"
echo "# grep trace_id c0d4e2 /var/log/app/app.json.log" >> "$EV"
grep '"trace_id":"c0d4e2"' /var/log/app/app.json.log >> "$EV"
# 8. Verificarea secretelor
grep -c -i -E "bearer|password" "$EV"                           # 0 = curat
```
