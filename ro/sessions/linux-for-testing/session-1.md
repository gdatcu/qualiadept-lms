---
title: "Sesiunea 1: Primii Pași în Terminal & Navigarea în Sistemul de Fișiere"
description: "Primii pași în terminalul Linux pentru QA: anatomia comenzilor Bash, sistemul de fișiere, pwd, cd, ls, mkdir, cp, mv, rm și 8 laboratoare interactive în terminal."
---

<script setup>
const challenge1Initial = `# Scrie comenzile pentru a crea structura completă de rapoarte
# și navighează în directorul nou creat:
`

const challenge1TestCases = [
  {
    name: "Directorul /home/qa-tester/reports/artifacts a fost creat",
    type: "file_exists",
    expectedPath: "/home/qa-tester/reports/artifacts"
  },
  {
    name: "Navigare confirmată în directorul creat",
    type: "stdout_exact",
    expected: "/home/qa-tester/reports/artifacts"
  }
]

const challenge1Solution = `mkdir -p /home/qa-tester/reports/artifacts
cd /home/qa-tester/reports/artifacts
pwd
`

const challenge2Initial = `# 1. Creează o copie de backup a fișierului de configurare /app/config.json
#    în directorul /home/qa-tester cu numele config_backup.json
# 2. Creează un fișier gol de log numit test_execution.log în /home/qa-tester
`

const challenge2TestCases = [
  {
    name: "Fișierul de backup /home/qa-tester/config_backup.json există",
    type: "file_exists",
    expectedPath: "/home/qa-tester/config_backup.json"
  },
  {
    name: "Fișierul de backup conține configurarea corectă",
    type: "file_contains",
    expectedPath: "/home/qa-tester/config_backup.json",
    expected: "qa_ecommerce"
  },
  {
    name: "Fișierul test_execution.log a fost creat în /home/qa-tester",
    type: "file_exists",
    expectedPath: "/home/qa-tester/test_execution.log"
  }
]

const challenge2Solution = `cp /app/config.json /home/qa-tester/config_backup.json
touch /home/qa-tester/test_execution.log
`

const quick1Initial = `# TODO: Navighează în /var/log, afișează pwd și listează conținutul cu ls -la
`
const quick1TestCases = [
  {
    "name": "Directorul curent afișat este /var/log",
    "type": "stdout_contains",
    "expected": "/var/log"
  },
  {
    "name": "Fișierul app.log apare în listare",
    "type": "stdout_contains",
    "expected": "app.log"
  },
  {
    "name": "Fișierul nginx_access.log apare în listare",
    "type": "stdout_contains",
    "expected": "nginx_access.log"
  }
]
const quick1Solution = `cd /var/log
pwd
ls -la
`

const quick2Initial = `# TODO: Creează /tmp/qa_run/screenshots și fișierul /tmp/qa_run/summary.txt
`
const quick2TestCases = [
  {
    "name": "Directorul /tmp/qa_run/screenshots există",
    "type": "file_exists",
    "expectedPath": "/tmp/qa_run/screenshots"
  },
  {
    "name": "Fișierul /tmp/qa_run/summary.txt există",
    "type": "file_exists",
    "expectedPath": "/tmp/qa_run/summary.txt"
  }
]
const quick2Solution = `mkdir -p /tmp/qa_run/screenshots
touch /tmp/qa_run/summary.txt
`

const quick3Initial = `# TODO: Copiază /app/users.csv în /tmp/users_raw.csv și redenumește-l în /tmp/users_staging.csv
`
const quick3TestCases = [
  {
    "name": "Fișierul final /tmp/users_staging.csv există",
    "type": "file_exists",
    "expectedPath": "/tmp/users_staging.csv"
  },
  {
    "name": "Conținutul CSV a fost păstrat intact",
    "type": "file_contains",
    "expectedPath": "/tmp/users_staging.csv",
    "expected": "elena_tester"
  }
]
const quick3Solution = `cp /app/users.csv /tmp/users_raw.csv
mv /tmp/users_raw.csv /tmp/users_staging.csv
`

// linux-s1-c3
const linux_s1_c3_title = "Provocarea 3: Arhivarea log-ului unei rulări"
const linux_s1_c3_description = "Creează directorul /tmp/run_42, apoi subdirectorul /tmp/run_42/logs, copiază /var/log/app.log acolo cu numele app_run42.log și listează conținutul directorului logs."
const linux_s1_c3_hint = "Creează directoarele pe rând (mkdir /tmp/run_42, apoi mkdir /tmp/run_42/logs), iar la cp scrie calea completă a destinației, inclusiv numele noului fișier."
const linux_s1_c3_initialCode = `# 1. Creează /tmp/run_42 și /tmp/run_42/logs
# 2. Copiază /var/log/app.log în /tmp/run_42/logs/app_run42.log
# 3. Listează conținutul lui /tmp/run_42/logs
`
const linux_s1_c3_solution = `mkdir /tmp/run_42
mkdir /tmp/run_42/logs
cp /var/log/app.log /tmp/run_42/logs/app_run42.log
ls /tmp/run_42/logs
`
const linux_s1_c3_tests = [{"name": "Directorul /tmp/run_42/logs există", "type": "file_exists", "expectedPath": "/tmp/run_42/logs"}, {"name": "Copia log-ului există", "type": "file_exists", "expectedPath": "/tmp/run_42/logs/app_run42.log"}, {"name": "Copia conține eroarea de deadlock", "type": "file_contains", "expected": "Deadlock detected", "expectedPath": "/tmp/run_42/logs/app_run42.log"}, {"name": "Listarea arată fișierul copiat", "type": "stdout_contains", "expected": "app_run42.log"}]

// linux-s1-c4
const linux_s1_c4_title = "Provocarea 4: Navigare doar cu căi relative"
const linux_s1_c4_description = "Pornind din /home/qa-tester, ajunge în /var/log folosind o cale relativă cu .., confirmă locația cu pwd, apoi afișează /app/config.json tot cu o cale relativă pornind din /var/log."
const linux_s1_c4_hint = "Din /home/qa-tester urci două niveluri cu ../.. ca să ajungi în rădăcină. Din /var/log, ../../app/config.json duce la /app/config.json."
const linux_s1_c4_initialCode = `# Ești în /home/qa-tester
# 1. Mergi în /var/log folosind o cale relativă (fără / la început)
# 2. Afișează directorul curent
# 3. Afișează /app/config.json cu o cale relativă
`
const linux_s1_c4_solution = `cd ../../var/log
pwd
cat ../../app/config.json
`
const linux_s1_c4_tests = [{"name": "pwd confirmă /var/log", "type": "stdout_regex", "expected": "(^|\\n)/var/log(\\n|$)"}, {"name": "Configurația a fost afișată", "type": "stdout_contains", "expected": "qa_ecommerce"}, {"name": "Ultima comandă a reușit", "type": "exit_code", "expected": 0}]

// linux-s1-c5
const linux_s1_c5_title = "Provocarea 5: Curățenie după o rulare veche"
const linux_s1_c5_description = "Păstrează doar rezumatul rulării 41: mută /tmp/run_41/summary.txt în /tmp/archive/summary_41.txt (creează folderul archive), apoi șterge complet directorul /tmp/run_41 și listează /tmp."
const linux_s1_c5_hint = "mkdir -p /tmp/archive, apoi mv /tmp/run_41/summary.txt /tmp/archive/summary_41.txt, apoi rm -r /tmp/run_41 și ls /tmp."
const linux_s1_c5_initialCode = `# Pregătire (nu modifica): artefactele rulării 41
mkdir -p /tmp/run_41/screenshots
touch /tmp/run_41/screenshots/login_fail.png
echo "Run 41: 12 passed, 1 failed (login)" > /tmp/run_41/summary.txt
# TODO 1: creează /tmp/archive și mută acolo summary.txt sub numele summary_41.txt
# TODO 2: șterge directorul /tmp/run_41 cu tot conținutul
# TODO 3: listează /tmp
`
const linux_s1_c5_solution = `# Pregătire (nu modifica): artefactele rulării 41
mkdir -p /tmp/run_41/screenshots
touch /tmp/run_41/screenshots/login_fail.png
echo "Run 41: 12 passed, 1 failed (login)" > /tmp/run_41/summary.txt
mkdir -p /tmp/archive
mv /tmp/run_41/summary.txt /tmp/archive/summary_41.txt
rm -r /tmp/run_41
ls /tmp
`
const linux_s1_c5_tests = [{"name": "Rezumatul a fost arhivat", "type": "file_contains", "expected": "12 passed, 1 failed", "expectedPath": "/tmp/archive/summary_41.txt"}, {"name": "/tmp/run_41 nu mai există", "type": "file_not_exists", "expectedPath": "/tmp/run_41"}, {"name": "Listarea arată folderul archive", "type": "stdout_contains", "expected": "archive"}]
</script>

# **Sesiunea 1: Primii Pași în Terminal & Navigarea în Sistemul de Fișiere**

<CourseProgress :total="6" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/linux-for-testing/session-1.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/linux-for-testing/session-1-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă scripturile sesiunii (ZIP)</a>
</div>


Bine ai venit în cursul **Linux pentru Testare**! În următoarele șase sesiuni transformăm „ecranul negru” dintr-un loc care te intimidează în cel mai rapid instrument de diagnosticare pe care îl are un tester. Nu înveți Linux ca un administrator de sistem. Îl înveți ca un inginer QA: ca să găsești dovezi, să pregătești date de test, să rulezi suite automate și să înțelegi de ce a picat un pipeline.

**La finalul acestei sesiuni vei putea:**

- să explici de ce aproape toate mediile de test (servere, containere, runnere de CI) rulează Linux și de ce un tester are nevoie de linia de comandă;
- să citești promptul și să descompui orice comandă în **comandă**, **opțiuni** și **argumente**;
- să te orientezi în sistemul de fișiere Linux (`/var/log`, `/etc`, `/home`, `/tmp`, `/app`) fără să te pierzi;
- să navighezi cu `pwd`, `cd` și `ls`, folosind căi absolute și relative și scurtăturile `~`, `.`, `..` și `-`;
- să creezi, copiezi, muți și ștergi fișiere și directoare (`mkdir -p`, `touch`, `cp -r`, `mv`, `rm -rf`) **în siguranță**;
- să folosești tiparele de fișiere (`*`, `?`, `[ ]`, `{ }`), ajutorul integrat (`--help`, `man`), completarea cu Tab și istoricul comenzilor;
- să verifici cu un ochi critic comenzile sugerate de un asistent AI înainte să le rulezi.

> 💡 Știai că? Toate comenzile din această sesiune au fost **rulate pe bash real** (GNU Bash 5.2, GNU coreutils 9.4, același set de unelte ca pe Ubuntu 24.04) într-un director-rădăcină de laborator care reproduce fișierele terminalului din LMS. Ieșirile pe care le vezi sunt cele reale. Unde o comandă nu poate rula în laborator (de exemplu `man` sau scurtăturile de tastatură), îți spunem explicit că exemplul e ilustrativ.

## **Capitolul 1: De ce Linux în QA? 🐧**

**🧠 Perspectivă**

În Masterclass QA Manual ai învățat să testezi o aplicație prin interfața ei: formulare, butoane, mesaje de eroare. În IT Masterclass (Sesiunea 4) ai văzut ce face un sistem de operare „sub capotă”: procese, memorie, fișiere. Acest curs leagă cele două lumi. Aplicația pe care o testezi nu trăiește în browser, ci pe un server. Iar serverul acela, în peste 9 cazuri din 10, rulează Linux și nu are nici mouse, nici ecran. Singura ușă de intrare este terminalul.

### 1.1 Unde „trăiește” software-ul pe care îl testezi

Gândește-te la drumul unei modificări de cod, de la laptopul programatorului până la utilizator. Aproape fiecare oprire de pe drum este o mașină Linux:

![Fig. 1 — Unde întâlnește un tester Linux pe drumul unei modificări de cod](/images/sessions/linux-for-testing/lx_s1/fig01_linux_in_qa.png)

*Fig. 1 — Unde întâlnește un tester Linux pe drumul unei modificări de cod:*

- **Laptopul** poate rula Windows sau macOS, dar codul pleacă spre un **depozit Git** găzduit pe servere Linux.
- **Runner-ul de CI** (GitHub Actions, GitLab CI, Jenkins) care rulează testele automate este, implicit, o mașină `ubuntu-latest`.
- **Containerele Docker** în care rulează aplicația și baza de date pornesc aproape întotdeauna dintr-o imagine Linux (Ubuntu, Debian, Alpine).
- **Mediul de staging** și **producția** sunt servere Linux în cloud.
- **Concluzia:** dacă vrei să vezi ce s-a întâmplat cu adevărat când un test a picat, trebuie să te uiți pe una dintre aceste mașini. Și o faci din terminal.

Iată câteva situații reale în care un tester deschide terminalul:

| Situație | Ce face testerul în terminal |
|---|---|
| Un test de API primește `500 Internal Server Error` | caută excepția în log-urile serverului din `/var/log` |
| Pipeline-ul de CI pică doar pe runner, nu și local | citește log-ul job-ului și reproduce comenzile pe aceeași imagine Linux |
| Trebuie pregătite date de test (CSV, JSON) | creează, copiază și verifică fișierele direct pe server |
| Aplicația nu pornește după un deploy | verifică dacă procesul rulează și dacă portul e ocupat (Sesiunea 5) |
| Un script de test dă `Permission denied` | verifică și corectează permisiunile (Sesiunea 4) |

### 1.2 O istorie scurtă: de la Unix la Linux

Linia de comandă pe care o folosești azi are peste 50 de ani. În 1969, la **Bell Labs** din Murray Hill (New Jersey), Ken Thompson și Dennis Ritchie au scris primul **Unix**, pe un minicalculator PDP-7 pe care nu-l mai folosea nimeni. Câțiva ani mai târziu l-au rescris în limbajul C, pe care Ritchie îl inventase, și astfel Unix a putut fi mutat pe orice calculator.

![Foto 1 — Clădirea Bell Telephone Laboratories din Murray Hill, New Jersey, în 1942](/images/sessions/linux-for-testing/photos/lx_s1_bell_labs.jpg)

*Foto 1 — Clădirea Bell Telephone Laboratories din Murray Hill, New Jersey, în 1942. Aici s-au născut Unix, limbajul C și multe dintre comenzile din acest curs. Sursa: Gottscho-Schleisner Collection (Library of Congress), Wikimedia Commons / Library of Congress, domeniu public (https://commons.wikimedia.org/wiki/File:Bell_Telephone_Laboratory,_Murray_Hill,_New_Jersey._LOC_gsc.5a17937.jpg).*

![Foto 2 — Un minicalculator DEC PDP-7, modelul pe care a fost scris primul Unix](/images/sessions/linux-for-testing/photos/lx_s1_pdp7.jpg)

*Foto 2 — Un minicalculator DEC PDP-7 (exemplar aflat în restaurare la Oslo, 2004), modelul pe care Ken Thompson a scris primul Unix în 1969. Sursa: Matias Fjeld (matiashf), Wikimedia Commons, CC BY-SA 3.0 (https://commons.wikimedia.org/wiki/File:Pdp-7-oslo-2004.jpeg).*

Ideile Unix au rămas aproape neschimbate: **totul este un fișier**, **programe mici care fac un singur lucru bine** și **text simplu ca limbă comună** între programe. Le vei recunoaște în fiecare comandă din acest curs.

În 1991, un student finlandez de 21 de ani, **Linus Torvalds**, a anunțat pe un grup de discuții că lucrează la un sistem de operare gratuit, „doar ca hobby”. Nucleul (kernel-ul) lui, combinat cu uneltele proiectului **GNU** (bash, ls, cp, grep…), a devenit ceea ce numim azi **Linux**.

![Foto 3 — Linus Torvalds, creatorul nucleului Linux](/images/sessions/linux-for-testing/photos/lx_s1_torvalds.jpg)

*Foto 3 — Linus Torvalds, creatorul nucleului Linux, la conferința australiană de Linux de la Perth (ianuarie 2003). Sursa: Alex Dawson, Wikimedia Commons (via Flickr), CC BY-SA 2.0 (https://commons.wikimedia.org/wiki/File:Linus_Torvalds,_2002,_Australian_Linux_conference.jpg).*

> 💡 Știai că? Când tastezi `ls` sau `cp`, nu rulezi „Linux”, ci programe din proiectul **GNU coreutils**. De aceea vei vedea uneori numele „GNU/Linux”. Pe macOS există comenzi cu același nume, dar sunt variantele BSD, cu opțiuni ușor diferite. Tot ce învățăm aici e varianta GNU, cea de pe serverele Linux.

### 1.3 Distribuții: ce Linux vei întâlni

Un **„Linux”** pe care îl instalezi este de fapt o **distribuție**: nucleul Linux plus un set de programe, un manager de pachete și setări implicite. Comenzile de bază din acest curs sunt aceleași pe toate.

| Distribuție | Unde o întâlnești ca tester | Manager de pachete |
|---|---|---|
| **Ubuntu** | runnerele GitHub Actions, multe servere de staging, WSL pe Windows | `apt` |
| **Debian** | imagini Docker oficiale (de exemplu `python:3.12`, `node:22`) | `apt` |
| **Alpine** | imagini Docker foarte mici (`*-alpine`), pipeline-uri rapide | `apk` |
| **RHEL / Rocky / Amazon Linux** | servere de companie, AWS | `dnf` / `yum` |

Terminalul din LMS și laboratorul nostru simulează un server **Ubuntu**. Poți verifica oricând ce distribuție rulezi citind un fișier:

```console
qa-tester@linux-sandbox:~$ cat /etc/os-release
NAME="Ubuntu"
VERSION="22.04.4 LTS (Jammy Jellyfish)"
ID=ubuntu
PRETTY_NAME="Ubuntu 22.04.4 LTS"
```

#### 🕵️ Ochiul de Tester: „La mine merge” are, de obicei, o explicație în terminal

Cel mai frecvent motiv pentru care un test trece local și pică în CI nu e „magia”, ci o diferență de mediu: altă distribuție, altă versiune de Python sau Java, alt fus orar, un fișier care lipsește. Primul lucru pe care îl faci într-un job picat este să afli **pe ce rulează**: `cat /etc/os-release`, `uname -a`, `python3 --version`. Un raport de bug care conține aceste trei rânduri economisește programatorului o oră de ghicit.

### 1.4 Headless: niciun ecran, doar textul

Un server dintr-un centru de date nu are monitor, tastatură sau mouse. Spunem că e **„headless”** (fără cap). Te conectezi la el de la distanță, prin **SSH** (Secure Shell), și primești exact un singur lucru: un terminal.

![Foto 4 — Rânduri de servere într-un centru de date: niciunul nu are monitor](/images/sessions/linux-for-testing/photos/lx_s1_datacenter.jpg)

*Foto 4 — Rânduri de servere într-un centru de date: niciunul nu are monitor. Sursa: Victor Grigas, Wikimedia Commons, CC BY-SA 3.0 (https://commons.wikimedia.org/wiki/File:Wikimedia_Foundation_Servers-8055_35.jpg).*

Pentru un tester, asta are trei consecințe practice:

1. **Nu există fereastră „Explorer”.** Fișierele le vezi doar listându-le cu `ls` și citindu-le cu `cat`, `less` sau `tail`.
2. **Totul e text.** Log-uri, configurări, rapoarte de test: toate se pot căuta, filtra și compara cu comenzi (Sesiunile 2 și 3).
3. **Totul se poate automatiza.** Orice ai făcut de mână în terminal poate deveni un script care rulează singur în CI (Sesiunea 6).

#### 💡 Analogia QualiAdept: „Priza de diagnoză a mașinii”

Bordul unei mașini îți arată câteva lucruri simple: viteza, nivelul de benzină, un bec roșu care se aprinde. Asta e interfața grafică. Când becul se aprinde, mecanicul nu se uită la bord, ci conectează un cititor la **priza de diagnoză** de sub volan și citește codurile exacte ale erorilor. Terminalul este priza de diagnoză a serverului. Interfața aplicației îți spune „A apărut o eroare”, iar terminalul îți spune **care** eroare, **când** și **de ce**.

#### 🧪 Exercițiu de reflexie

Gândește-te la ultimul bug pe care l-ai raportat sau l-ai văzut raportat. Ce informație lipsea din raport și ar fi putut fi găsită în log-urile serverului sau în configurarea mediului? Notează trei lucruri pe care le-ai fi verificat dacă ai fi avut acces la terminalul serverului.

## **Capitolul 2: Terminalul și anatomia unei comenzi ⌨️**

**🧠 Perspectivă**

În IT Masterclass ai aflat că sistemul de operare stă între tine și hardware. În acest capitol vedem cum vorbești, concret, cu el. Nu prin click-uri, ci prin propoziții scurte, cu o gramatică foarte strictă. Odată ce înveți gramatica (comandă, opțiuni, argumente), vei putea citi și înțelege orice comandă, chiar și una pe care n-ai mai văzut-o.

### 2.1 Terminal, shell, Bash: cine face ce

Trei cuvinte sunt folosite des ca sinonime, dar înseamnă lucruri diferite:

![Fig. 2 — Terminalul, shell-ul și nucleul: cine face ce](/images/sessions/linux-for-testing/lx_s1/fig02_terminal_shell_kernel.png)

*Fig. 2 — Terminalul, shell-ul și nucleul: cine face ce:*

- **Terminalul** este fereastra: programul care afișează text și primește ce tastezi (Windows Terminal, GNOME Terminal, iTerm2, terminalul din VS Code sau cel din LMS).
- **Shell-ul** este interpretul: citește linia tastată, o „traduce” și pornește programele potrivite. Cel mai răspândit shell pe Linux este **Bash** (Bourne Again SHell). Mai există `sh`, `zsh` (implicit pe macOS) și `fish`.
- **Nucleul (kernel-ul)** face munca reală: deschide fișiere, pornește procese, vorbește cu discul și rețeaua.
- **Programele** (`ls`, `grep`, `cp`) sunt fișiere obișnuite pe disc, pe care shell-ul le găsește și le pornește.

![Foto 5 — Un terminal DEC VT100 (1978), strămoșul ferestrei de terminal de azi](/images/sessions/linux-for-testing/photos/lx_s1_vt100.jpg)

*Foto 5 — Un terminal DEC VT100 (1978), strămoșul ferestrei de terminal de azi. Sursa: Jason Scott, Wikimedia Commons (via Flickr), CC BY 2.0 (https://commons.wikimedia.org/wiki/File:DEC_VT100_terminal.jpg).*

> 💡 Știai că? Fereastra pe care o deschizi azi se numește „emulator de terminal” pentru că imită, literal, un aparat fizic: tastatură și ecran legate printr-un cablu de un calculator aflat în altă cameră. Multe coduri de culori și de mutare a cursorului pe care le folosesc programele azi vin direct de la terminalul VT100.

Poți afla oricând ce shell folosești:

```console
qa-tester@linux-sandbox:~$ echo $SHELL
/bin/bash
qa-tester@linux-sandbox:~$ bash --version | head -n 1
GNU bash, version 5.2.21(1)-release (x86_64-pc-linux-gnu)
```

### 2.2 Promptul: primul lucru pe care îl citești

Înainte de fiecare comandă, shell-ul îți arată **promptul**. Nu e decor: îți spune cine ești, pe ce mașină și unde te afli.

![Fig. 3 — Anatomia promptului Bash](/images/sessions/linux-for-testing/lx_s1/fig03_prompt_anatomy.png)

*Fig. 3 — Anatomia promptului Bash:*

- **`qa-tester`** este utilizatorul cu care ești conectat.
- **`@linux-sandbox`** este numele mașinii (hostname). Pe un server real ar putea fi `staging-api-02`.
- **`:~`** este directorul curent. Tilda `~` înseamnă „directorul tău personal”, adică `/home/qa-tester`.
- **`$`** arată că ești un utilizator obișnuit. Dacă vezi **`#`**, ești **root**, administratorul cu puteri depline. Fii de două ori mai atent.

În toate exemplele din curs, textul de după `$` este ce tastezi tu, iar rândurile de sub el sunt răspunsul calculatorului.

#### 🕵️ Ochiul de Tester: verifică promptul înainte de orice comandă distructivă

Echipele de QA lucrează adesea cu mai multe terminale deschise: unul pe staging, unul pe un container local, poate unul pe producție (doar citire!). Înainte să ștergi sau să modifici ceva, citește promptul: **mașina** e cea corectă? **Utilizatorul** e cel corect? **Directorul** e cel în care crezi că ești? Cele mai scumpe greșeli din operațiuni s-au întâmplat într-un terminal deschis pe mașina greșită.

### 2.3 Gramatica unei comenzi: comandă, opțiuni, argumente

Orice comandă Bash are aceeași structură. O învățăm o dată și o folosim tot cursul:

![Fig. 4 — Anatomia unei comenzi: comandă, opțiuni, argumente](/images/sessions/linux-for-testing/lx_s1/fig04_command_anatomy.png)

*Fig. 4 — Anatomia unei comenzi: comandă, opțiuni, argumente:*

- **Comanda** (`ls`) este verbul: ce vrei să faci. Este primul cuvânt de pe linie.
- **Opțiunile** (sau flag-urile, `-l`, `-a`, `--human-readable`) sunt adverbele: **cum** să facă. Încep cu `-` (forma scurtă, o literă) sau `--` (forma lungă, un cuvânt).
- **Argumentele** (`/var/log`) sunt complementul: **asupra a ce** acționează comanda. De obicei sunt fișiere sau directoare.
- **Spațiile despart cuvintele.** De aceea `ls -la` și `ls - la` sunt comenzi complet diferite.

Opțiunile scurte se pot **combina**: `ls -l -a -h` este același lucru cu `ls -lah`. Opțiunile lungi sunt mai ușor de citit într-un script, de aceea le vei vedea des în CI:

```console
qa-tester@linux-sandbox:~$ ls -l -a /var/log
total 16
drwxr-xr-x 2 qa-tester qa-tester 4096 Oct 31 10:00 .
drwxr-xr-x 5 qa-tester qa-tester 4096 Oct 31 10:00 ..
-rw-r--r-- 1 qa-tester qa-tester  809 Oct 31 10:00 app.log
-rw-r--r-- 1 qa-tester qa-tester  576 Oct 31 10:00 nginx_access.log
qa-tester@linux-sandbox:~$ ls -la /var/log
total 16
drwxr-xr-x 2 qa-tester qa-tester 4096 Oct 31 10:00 .
drwxr-xr-x 5 qa-tester qa-tester 4096 Oct 31 10:00 ..
-rw-r--r-- 1 qa-tester qa-tester  809 Oct 31 10:00 app.log
-rw-r--r-- 1 qa-tester qa-tester  576 Oct 31 10:00 nginx_access.log
qa-tester@linux-sandbox:~$ ls --all -l /var/log
total 16
drwxr-xr-x 2 qa-tester qa-tester 4096 Oct 31 10:00 .
drwxr-xr-x 5 qa-tester qa-tester 4096 Oct 31 10:00 ..
-rw-r--r-- 1 qa-tester qa-tester  809 Oct 31 10:00 app.log
-rw-r--r-- 1 qa-tester qa-tester  576 Oct 31 10:00 nginx_access.log
```

Cele trei comenzi de mai sus fac exact același lucru. Observă și cum arată o **eroare**: comanda îți spune clar ce nu a putut face, iar ieșirea apare tot în terminal.

```console
qa-tester@linux-sandbox:~$ ls /var/logs
ls: cannot access '/var/logs': No such file or directory
```

Mesajul `No such file or directory` e cel mai des întâlnit mesaj de eroare din Linux. De cele mai multe ori înseamnă o greșeală de scriere (aici, `logs` în loc de `log`) sau un director curent diferit de cel pe care îl credeai.

Iar acum varianta cu un spațiu în plus, `ls - la`. Shell-ul vede trei cuvinte, deci `ls` primește două „fișiere”, `-` și `la`, care nu există:

```console
qa-tester@linux-sandbox:~$ ls - la /var/log
ls: cannot access '-': No such file or directory
ls: cannot access 'la': No such file or directory
/var/log:
app.log
nginx_access.log
```

### 2.4 Primele comenzi: cine sunt, unde sunt, ce rulez

Câteva comenzi scurte îți spun tot ce trebuie să știi despre mediul în care ai ajuns. Rulează-le de fiecare dată când intri pe o mașină nouă:

```console
qa-tester@linux-sandbox:~$ whoami
qa-tester
qa-tester@linux-sandbox:~$ hostname
249ce596a241
qa-tester@linux-sandbox:~$ pwd
/home/qa-tester
qa-tester@linux-sandbox:~$ date +%F
2026-12-05
qa-tester@linux-sandbox:~$ uname -s -r
Linux 6.8.0-137-generic
qa-tester@linux-sandbox:~$ echo "Salut, QA!"
Salut, QA!
```

- **`whoami`** afișează utilizatorul curent.
- **`hostname`** afișează numele mașinii. Laboratorul nostru rulează într-un container, iar numele lui e un identificator generat automat (un șir hexazecimal de 12 caractere). Exact asta vei vedea și într-un container Docker. Pe un server obișnuit ar apărea ceva de tipul `staging-api-02`.
- **`pwd`** (print working directory) afișează directorul în care te afli.
- **`date +%F`** afișează data în formatul `AAAA-LL-ZZ`, perfect pentru numele folderelor de rezultate.
- **`uname -s -r`** afișează sistemul și versiunea nucleului.
- **`echo`** afișează textul primit. O vei folosi des în scripturi.

### 2.5 Cum ceri ajutor: --help, man, type

Nimeni nu ține minte toate opțiunile. Un tester bun știe **unde să caute**. Ai trei surse integrate:

![Fig. 5 — Scara ajutorului: de la răspunsul rapid la documentația completă](/images/sessions/linux-for-testing/lx_s1/fig05_help_ladder.png)

*Fig. 5 — Scara ajutorului: de la răspunsul rapid la documentația completă:*

- **`comandă --help`** dă un rezumat rapid, direct în terminal. Funcționează pentru aproape toate comenzile GNU.
- **`man comandă`** deschide manualul complet. Navighezi cu săgețile, cauți cu `/cuvânt`, ieși cu `q`.
- **`type comandă`** îți spune ce este, de fapt, un cuvânt: un program de pe disc, o comandă internă a shell-ului sau un alias.
- **Documentația online** (de exemplu `man7.org`) și, cu grijă, asistenții AI vin abia după aceea.

```console
qa-tester@linux-sandbox:~$ ls --help | head -n 8
Usage: ls [OPTION]... [FILE]...
List information about the FILEs (the current directory by default).
Sort entries alphabetically if none of -cftuvSUX nor --sort is specified.

Mandatory arguments to long options are mandatory for short options too.
  -a, --all                  do not ignore entries starting with .
  -A, --almost-all           do not list implied . and ..
      --author               with -l, print the author of each file
qa-tester@linux-sandbox:~$ type cd
cd is a shell builtin
qa-tester@linux-sandbox:~$ type ls
ls is /usr/bin/ls
```

Observă diferența: `cd` este o comandă **internă** a shell-ului (*builtin*), pentru că trebuie să schimbe directorul shell-ului însuși, iar `ls` este un program separat, aflat în `/usr/bin`.

Comanda `man` nu e instalată în laboratorul nostru, dar pe orice Ubuntu complet arată așa (ieșire **ilustrativă**):

```console
qa-tester@linux-sandbox:~$ man ls
LS(1)                            User Commands                           LS(1)

NAME
       ls - list directory contents

SYNOPSIS
       ls [OPTION]... [FILE]...

DESCRIPTION
       List  information  about  the FILEs (the current directory by default).
       Sort entries alphabetically if none of -cftuvSUX nor --sort  is  speci‐
       fied.
 Manual page ls(1) line 1 (press h for help or q to quit)
```

> 💡 Știai că? Imaginile Docker minimale (Ubuntu „minimized”, Alpine) vin adesea **fără** paginile `man`, ca să fie mai mici. Într-un container, `--help` este prietenul tău cel mai sigur.

### 2.6 Viteză: completarea cu Tab și istoricul comenzilor

Testerii experimentați scriu foarte puțin în terminal. Lasă shell-ul să scrie pentru ei. Scurtăturile de mai jos funcționează în Bash pe orice server (sunt interactive, deci nu le putem rula în laborator):

![Fig. 6 — Scurtăturile de tastatură care îți economisesc ore](/images/sessions/linux-for-testing/lx_s1/fig06_shortcuts.png)

*Fig. 6 — Scurtăturile de tastatură care îți economisesc ore:*

- **Tab** completează numele de comenzi, fișiere și directoare. Apăsat de două ori, arată toate variantele posibile.
- **Săgeată sus / jos** parcurge comenzile anterioare.
- **Ctrl+R** caută în istoric după un fragment de text (de exemplu `grep`).
- **Ctrl+C** oprește comanda care rulează acum. **Ctrl+L** curăță ecranul.
- **Ctrl+A / Ctrl+E** mută cursorul la începutul și la sfârșitul liniei.

Comanda `history` îți arată comenzile rulate anterior, numerotate (ieșire **ilustrativă**):

```console
qa-tester@linux-sandbox:~$ history | tail -n 4
  101  cd /var/log
  102  grep -n ERROR app.log
  103  cp app.log /tmp/bug-4821-app.log
  104  history | tail -n 4
qa-tester@linux-sandbox:~$ !102
grep -n ERROR app.log
3:2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
5:2026-10-31 10:01:12 ERROR [PaymentGateway] Transaction declined: INSUFFICIENT_FUNDS user=101 code=PAY_ERR_04
8:2026-10-31 10:04:22 ERROR [DatabasePool] Deadlock detected in table orders_queue on thread pool worker-3
```

`!102` rulează din nou comanda cu numărul 102, iar `!!` rulează din nou ultima comandă.

#### 🕵️ Ochiul de Tester: istoricul e și o dovadă

Istoricul comenzilor e o înregistrare a pașilor pe care i-ai făcut. Când reproduci un bug pe server, copiază comenzile din `history` direct în raport, la secțiunea „Pași de reproducere”. Ai grijă la un lucru: dacă ai tastat o parolă sau un token într-o comandă, acesta rămâne în istoric (de obicei în fișierul ascuns `~/.bash_history`). Nu pune niciodată secrete direct în linia de comandă.

| Scurtătură | Ce face | Când o folosești |
|---|---|---|
| `Tab` | completează automat | aproape la fiecare comandă |
| `↑` / `↓` | comanda anterioară / următoare | repeți o comandă cu o mică modificare |
| `Ctrl+R` | caută în istoric | „cum era comanda aia de săptămâna trecută?” |
| `Ctrl+C` | oprește comanda curentă | o comandă care nu se mai termină |
| `Ctrl+L` sau `clear` | curăță ecranul | înainte de o demonstrație sau o captură |
| `history`, `!N`, `!!` | listează și repetă comenzi | pașii de reproducere din raportul de bug |

#### 🧪 Exercițiu de reflexie

Deschide terminalul din LMS și rulează `whoami`, `pwd` și `cat /etc/os-release`. Apoi încearcă o comandă cu o greșeală de scriere intenționată (de exemplu `lss`). Ce mesaj primești? Cum l-ai descrie într-un raport de bug, ca să fie clar pentru cineva care nu e lângă tine?

## **Capitolul 3: Harta sistemului de fișiere 🗺️**

**🧠 Perspectivă**

În Windows te-ai obișnuit cu `C:\`, `D:\` și „My Documents”. Linux are o singură rădăcină, `/`, din care pornește tot: discuri, configurări, log-uri, chiar și informații despre procese. Pentru un tester, harta asta e echivalentul hărții unui depozit: dacă știi pe ce raft stau log-urile, configurările și datele aplicației, găsești o dovadă în câteva secunde, nu în câteva minute.

### 3.1 Un singur arbore, o singură rădăcină

Sistemul de fișiere Linux este un **arbore** cu rădăcina în sus. Rădăcina se scrie `/` (slash), iar fiecare director de sub ea are un rol stabilit de un standard numit **FHS** (Filesystem Hierarchy Standard). Datorită lui, log-urile se află în `/var/log` pe aproape orice server, indiferent cine l-a instalat.

![Fig. 7 — Harta sistemului de fișiere Linux, din perspectiva unui tester](/images/sessions/linux-for-testing/lx_s1/fig07_fhs_map.png)

*Fig. 7 — Harta sistemului de fișiere Linux, din perspectiva unui tester:*

- **`/var/log`** conține log-urile: primul loc în care cauți când ceva a picat.
- **`/etc`** conține configurările sistemului și ale serviciilor (`hosts`, `os-release`, `nginx/`).
- **`/home/<utilizator>`** este directorul tău personal, locul pentru scripturi, note și rapoarte.
- **`/tmp`** este spațiul temporar, comun tuturor. Se golește la repornire, deci e perfect pentru date de test de unică folosință.
- **`/app`** sau **`/opt/<aplicație>`** conțin, prin convenție, codul aplicației, mai ales în containere.
- **`/usr/bin`** conține programele (`ls`, `grep`, `python3`), iar **`/proc`** expune informații despre procese, sub formă de fișiere.

Poți vedea primul nivel al arborelui cu `ls /`:

```console
qa-tester@linux-sandbox:~$ ls /
app
bin
boot
dev
etc
home
opt
proc
root
srv
tmp
usr
var
```

Pe un server real lista e puțin mai lungă (`lib`, `mnt`, `media`, `run`, `sbin`, `sys`…). Terminalul din LMS păstrează doar directoarele de care ai nevoie în provocări: `/home`, `/var`, `/app`, `/tmp` și `/etc`.

### 3.2 Directoarele pe care le folosește un tester

| Director | Ce găsești acolo | De ce te interesează ca tester |
|---|---|---|
| `/` | rădăcina | punctul de plecare al oricărei căi absolute |
| `/var/log` | log-uri de sistem și de aplicații | erori, excepții, cereri HTTP, dovezi pentru bug-uri |
| `/etc` | configurări (`hosts`, `os-release`, `nginx/`, `ssh/`) | verifici setările mediului de test |
| `/home/qa-tester` (`~`) | fișierele tale | scripturi, rapoarte, copii de siguranță |
| `/tmp` | fișiere temporare, comune tuturor | date de test de unică folosință, rezultate intermediare |
| `/app`, `/opt`, `/srv` | aplicația instalată | fișiere de configurare și date ale aplicației testate |
| `/usr/bin`, `/usr/local/bin` | programe | afli ce unelte sunt instalate (`ls /usr/bin`) |
| `/proc` | informații live despre procese și sistem | memorie, CPU, procese (Sesiunea 5) |
| `/root` | directorul personal al administratorului | de obicei nu ai acces, și e bine așa |

Să ne uităm la cele trei locuri pe care le vom folosi cel mai des: log-urile, aplicația și directorul personal.

```console
qa-tester@linux-sandbox:~$ ls /var/log
app.log
nginx_access.log
qa-tester@linux-sandbox:~$ ls /app
config.json
users.csv
qa-tester@linux-sandbox:~$ ls ~
readme.txt
test_notes.txt
```

### 3.3 „Totul este un fișier”

Una dintre ideile de bază ale Unix este că aproape totul se prezintă ca un fișier text pe care îl poți citi. Configurarea rețelei locale, de exemplu, e un fișier de câteva rânduri:

```console
qa-tester@linux-sandbox:~$ cat /etc/hosts
127.0.0.1 localhost
127.0.1.1 qa-runner
10.0.0.15 api.internal.local
```

Pentru un tester, acest fișier e important: dacă `api.internal.local` duce la o adresă greșită, toate testele de API lovesc alt server decât cel pe care îl crezi. Configurarea aplicației e tot un fișier:

```console
qa-tester@linux-sandbox:~$ cat /app/config.json
{
  "environment": "staging",
  "port": 8080,
  "debug": true,
  "database": {
    "host": "db.staging.local",
    "port": 5432,
    "name": "qa_ecommerce"
  }
}
```

Observă `"debug": true` și `"environment": "staging"`. Când un test se comportă ciudat, a verifica în ce mediu și cu ce setări rulează aplicația e un pas care durează două secunde și te poate scuti de o zi de investigații.

#### 🕵️ Ochiul de Tester: configurarea e și ea o cerință testabilă

Un `"debug": true` lăsat pe producție înseamnă, de multe ori, mesaje de eroare care expun detalii interne (căi, versiuni, interogări SQL) oricui. Un tester care citește fișierele de configurare ale mediului poate găsi astfel de probleme **înainte** de lansare. Adaugă în checklist-ul de release: „Fișierul de configurare pentru producție are `debug` dezactivat și nu conține parole în clar”.

### 3.4 Majusculele contează, extensiile nu

Două diferențe față de Windows te vor surprinde la început:

1. **Linux face diferența între majuscule și minuscule.** `Report.txt` și `report.txt` sunt două fișiere diferite, care pot sta în același director.
2. **Extensia nu decide tipul fișierului.** `.txt`, `.log` sau `.sh` sunt simple convenții pentru oameni. Un script poate rula fără extensie, iar un fișier `.png` poate conține, de fapt, text.

```console
qa-tester@linux-sandbox:/tmp$ touch Report.txt report.txt REPORT.TXT
qa-tester@linux-sandbox:/tmp$ ls
REPORT.TXT
Report.txt
report.txt
qa-tester@linux-sandbox:/tmp$ cat Raport.txt
cat: Raport.txt: No such file or directory
```

Trei fișiere diferite, iar `Raport.txt` (cu „a”) nu există. Comanda `file` îți spune ce conține **de fapt** un fișier, indiferent de extensie:

```console
qa-tester@linux-sandbox:/tmp$ echo "nu sunt o imagine" > screenshot.png
qa-tester@linux-sandbox:/tmp$ file screenshot.png
screenshot.png: ASCII text
qa-tester@linux-sandbox:/tmp$ file /etc/hosts
/etc/hosts: ASCII text
```

Comanda `file` nu e instalată în laboratorul nostru și nici în terminalul din LMS, așa că ieșirea de mai sus este **ilustrativă** (verificată static după manualul `file(1)`). Pe Ubuntu o instalezi cu `sudo apt install file`, iar în imaginile Docker minimale lipsește adesea.

> 💡 Știai că? Problemele de majuscule sunt o sursă clasică de bug-uri „merge pe laptop, pică pe server”. Pe Windows și (implicit) pe macOS, `import Utils` găsește fișierul `utils.py`. Pe un runner Linux nu îl găsește, iar build-ul pică. Când vezi `No such file or directory` pentru un fișier care „sigur există”, verifică literele mari.

#### 🧪 Exercițiu de reflexie

Fără să rulezi nimic, scrie pe o foaie în ce director ai căuta: (a) log-ul unui server web nginx, (b) adresa IP la care duce numele `api.internal.local`, (c) un fișier CSV cu date de test pe care l-ai creat azi pentru o singură rulare, (d) configurarea aplicației dintr-un container. Verifică apoi răspunsurile cu tabelul din secțiunea 3.2.

## **Capitolul 4: Orientare și navigare: pwd, cd, ls 🧭**

**🧠 Perspectivă**

În Masterclass-ul de Python ai lucrat cu căi de fișiere în cod (`open("data/users.csv")`) și poate ai primit un `FileNotFoundError` care „nu avea sens”. De cele mai multe ori motivul a fost directorul curent: scriptul rula din alt loc decât credeai. În acest capitol înveți cele trei comenzi care rezolvă definitiv problema: unde sunt, cum mă mut și ce văd aici.

### 4.1 pwd: unde sunt?

`pwd` afișează calea completă a directorului curent. Când te conectezi, pornești din directorul personal:

```console
qa-tester@linux-sandbox:~$ pwd
/home/qa-tester
```

Ține minte o regulă simplă: **dacă nu știi sigur unde ești, rulează `pwd`**. Costă o secundă.

### 4.2 cd: căi absolute și căi relative

`cd` (change directory) te mută în alt director. Poți să-i spui unde să mergi în două feluri:

![Fig. 8 — Cale absolută și cale relativă spre același fișier](/images/sessions/linux-for-testing/lx_s1/fig08_abs_vs_rel.png)

*Fig. 8 — Cale absolută și cale relativă spre același fișier:*

- O **cale absolută** începe cu `/` și pornește mereu de la rădăcină: `/var/log/app.log`. Funcționează identic indiferent unde te afli.
- O **cale relativă** nu începe cu `/` și pornește din directorul curent: dacă ești în `/var`, atunci `log/app.log` duce la același fișier.
- **`..`** înseamnă „directorul părinte”, deci din `/home/qa-tester`, calea `../../var/log` urcă de două ori și coboară în `var/log`.
- **Regula pentru scripturi:** în CI folosește căi absolute sau construite pornind de la o variabilă cunoscută. Căile relative depind de locul din care e pornit scriptul.

```console
qa-tester@linux-sandbox:~$ pwd
/home/qa-tester
qa-tester@linux-sandbox:~$ cd /var/log
qa-tester@linux-sandbox:/var/log$ pwd
/var/log
qa-tester@linux-sandbox:/var/log$ cd ..
qa-tester@linux-sandbox:/var$ pwd
/var
qa-tester@linux-sandbox:/var$ cd log
qa-tester@linux-sandbox:/var/log$ pwd
/var/log
qa-tester@linux-sandbox:/var/log$ cd ../../home/qa-tester
qa-tester@linux-sandbox:~$ pwd
/home/qa-tester
```

### 4.3 Scurtăturile: ~, ., .., - și cd fără argumente

![Fig. 9 — Scurtăturile de navigare din Bash](/images/sessions/linux-for-testing/lx_s1/fig09_cd_shortcuts.png)

*Fig. 9 — Scurtăturile de navigare din Bash:*

- **`~`** înseamnă directorul tău personal. `cd ~` și `cd` fără nimic te duc acasă.
- **`.`** înseamnă directorul curent. Îl vei folosi la copiere (`cp /app/users.csv .`) și la rularea scripturilor (`./run_tests.sh`).
- **`..`** înseamnă un nivel mai sus.
- **`-`** înseamnă directorul anterior: `cd -` te întoarce de unde ai venit și afișează calea.

```console
qa-tester@linux-sandbox:~$ cd /var/log
qa-tester@linux-sandbox:/var/log$ cd /app
qa-tester@linux-sandbox:/app$ cd -
/var/log
qa-tester@linux-sandbox:/var/log$ cd -
/app
qa-tester@linux-sandbox:/app$ cd
qa-tester@linux-sandbox:~$ pwd
/home/qa-tester
qa-tester@linux-sandbox:~$ cd ~/../../etc
qa-tester@linux-sandbox:/etc$ pwd
/etc
```

> 💡 Știai că? `cd -` e salvarea testerului care sare între directorul de log-uri și cel cu scripturi de test. Pe orice server Bash real funcționează exact ca mai sus. Dacă o versiune mai veche a terminalului din LMS îți răspunde cu o eroare, e o limită a simulatorului, nu a Linux-ului.

### 4.4 ls în detaliu: ce văd aici?

`ls` (list) afișează conținutul unui director. Fără opțiuni arată doar numele, iar cu opțiuni devine un instrument de investigație:

```console
qa-tester@linux-sandbox:~$ ls /var/log
app.log
nginx_access.log
qa-tester@linux-sandbox:~$ ls -l /var/log
total 8
-rw-r--r-- 1 qa-tester qa-tester 809 Oct 31 10:00 app.log
-rw-r--r-- 1 qa-tester qa-tester 576 Oct 31 10:00 nginx_access.log
qa-tester@linux-sandbox:~$ ls -lh /var/log
total 8.0K
-rw-r--r-- 1 qa-tester qa-tester 809 Oct 31 10:00 app.log
-rw-r--r-- 1 qa-tester qa-tester 576 Oct 31 10:00 nginx_access.log
```

Formatul lung (`-l`) e cel pe care îl vei citi zilnic. Fiecare coloană are un sens precis:

![Fig. 10 — Cum citești o linie din ls -l](/images/sessions/linux-for-testing/lx_s1/fig10_ls_l_anatomy.png)

*Fig. 10 — Cum citești o linie din ls -l:*

- **`-rw-r--r--`**: primul caracter e tipul (`-` fișier, `d` director, `l` link), apoi permisiunile pentru proprietar, grup și restul utilizatorilor (Sesiunea 4).
- **`1`** este numărul de legături (*hard links*). Deocamdată îl poți ignora.
- **`qa-tester qa-tester`** sunt proprietarul și grupul.
- **`809`** e dimensiunea în octeți. Cu `-h` devine `809` sau `1.2K`, `3.4M`, ușor de citit.
- **`Oct 31 10:00`** e data ultimei modificări. E esențială când cauți „ce s-a schimbat de la ultima rulare”.
- **`app.log`** e numele.

Opțiunile de `ls` pe care le vei folosi cel mai des:

| Opțiune | Ce face | Exemplu de folosire în QA |
|---|---|---|
| `-l` | format lung (permisiuni, proprietar, dimensiune, dată) | verifici dacă un log a fost modificat recent |
| `-a` | arată și fișierele ascunse (cele care încep cu `.`) | găsești `.env`, `.git`, `.pytest_cache` |
| `-h` | dimensiuni lizibile (K, M, G), împreună cu `-l` | vezi rapid dacă un log a crescut la 2G |
| `-t` | sortează după dată, cele mai noi primele | găsești ultimul raport generat |
| `-r` | inversează ordinea | cu `-t`, cel mai nou fișier apare ultimul, chiar deasupra promptului |
| `-S` | sortează după dimensiune | găsești cel mai mare fișier dintr-un director |
| `-R` | listează recursiv subdirectoarele | vezi toată structura unui folder de rezultate |
| `-d` | arată directorul însuși, nu conținutul lui | `ls -ld /tmp` îți arată permisiunile lui `/tmp` |

```console
qa-tester@linux-sandbox:~$ ls -lt ~/test-runs
total 8
drwxr-xr-x 5 qa-tester qa-tester 4096 Dec  5 09:15 2026-12-05_smoke
drwxr-xr-x 5 qa-tester qa-tester 4096 Dec  4 18:30 2026-12-04_regression
qa-tester@linux-sandbox:~$ ls -R ~/test-runs/2026-12-05_smoke
/home/qa-tester/test-runs/2026-12-05_smoke:
logs
reports
screenshots

/home/qa-tester/test-runs/2026-12-05_smoke/logs:
smoke.log

/home/qa-tester/test-runs/2026-12-05_smoke/reports:
junit.xml

/home/qa-tester/test-runs/2026-12-05_smoke/screenshots:
cart_empty.png
checkout_fail.png
login_page.png
qa-tester@linux-sandbox:~$ ls -ld /tmp
drwxrwxrwt 2 qa-tester qa-tester 4096 Oct 31 10:00 /tmp
```

Observă litera **`t`** de la finalul lui `drwxrwxrwt` pentru `/tmp`: este *sticky bit*. Oricine poate crea fișiere în `/tmp`, dar fiecare își poate șterge doar fișierele proprii. Revenim la permisiuni în Sesiunea 4.

### 4.5 Fișierele ascunse și de ce contează

Orice fișier sau director al cărui nume începe cu punct (`.`) este **ascuns**: `ls` simplu nu îl arată. Nu e o măsură de securitate, ci o convenție ca să nu-ți aglomereze listarea. Pentru un tester, însă, fișierele ascunse sunt adesea exact cele importante:

```console
qa-tester@linux-sandbox:~$ ls ~
readme.txt
test-runs
test_notes.txt
qa-tester@linux-sandbox:~$ ls -a ~
.
..
.bash_history
.env
readme.txt
test-runs
test_notes.txt
qa-tester@linux-sandbox:~$ ls -la ~
total 28
drwxr-xr-x 3 qa-tester qa-tester 4096 Dec  5 13:00 .
drwxr-xr-x 3 qa-tester qa-tester 4096 Oct 31 10:00 ..
-rw-r--r-- 1 qa-tester qa-tester   21 Dec  5 09:15 .bash_history
-rw-r--r-- 1 qa-tester qa-tester   59 Dec  5 09:15 .env
-rw-r--r-- 1 qa-tester qa-tester  135 Oct 31 10:00 readme.txt
drwxr-xr-x 4 qa-tester qa-tester 4096 Dec  5 09:15 test-runs
-rw-r--r-- 1 qa-tester qa-tester  125 Oct 31 10:00 test_notes.txt
```

- **`.` și `..`** apar mereu în `ls -a`: directorul curent și părintele.
- **`.env`** conține, de obicei, variabile de configurare și **secrete** (adrese, token-uri). Nu se pune niciodată în Git și nu se lipește în tichete.
- **`.bash_history`**, **`.git/`**, **`.pytest_cache/`**, **`.github/`** sunt alte exemple pe care le vei întâlni.

#### 🕵️ Ochiul de Tester: ce e ascuns nu e și protejat

Un director `.git` sau un fișier `.env` copiat din greșeală în folderul public al unui server web poate fi descărcat de oricine îi știe numele (vezi Capitolul Bonus). Un test simplu de securitate pe care îl poate face orice tester: cere în browser `https://site-ul-tau/.git/HEAD` și `https://site-ul-tau/.env`. Răspunsul corect este `404` sau `403`, niciodată conținutul fișierului.

### 4.6 O privire de ansamblu: find ca „arbore”

Comanda `tree` desenează frumos structura unui director, dar de multe ori nu e instalată pe servere. `find` există întotdeauna și îți dă aceeași informație (o detaliem în Sesiunea 3):

```console
qa-tester@linux-sandbox:~$ find ~/test-runs -maxdepth 2
/home/qa-tester/test-runs
/home/qa-tester/test-runs/2026-12-04_regression
/home/qa-tester/test-runs/2026-12-04_regression/reports
/home/qa-tester/test-runs/2026-12-04_regression/screenshots
/home/qa-tester/test-runs/2026-12-04_regression/logs
/home/qa-tester/test-runs/2026-12-05_smoke
/home/qa-tester/test-runs/2026-12-05_smoke/reports
/home/qa-tester/test-runs/2026-12-05_smoke/screenshots
/home/qa-tester/test-runs/2026-12-05_smoke/logs
qa-tester@linux-sandbox:~$ find ~/test-runs -name "*.png"
/home/qa-tester/test-runs/2026-12-04_regression/screenshots/login_page.png
/home/qa-tester/test-runs/2026-12-04_regression/screenshots/search_results.png
/home/qa-tester/test-runs/2026-12-05_smoke/screenshots/login_page.png
/home/qa-tester/test-runs/2026-12-05_smoke/screenshots/cart_empty.png
/home/qa-tester/test-runs/2026-12-05_smoke/screenshots/checkout_fail.png
```

#### ⌨️ Terminal QualiAdept: Mini-Lab linux-s1-q1 – Navighează spre log-uri

**Scenariu:** un test de plată a picat pe staging și vrei să vezi ce fișiere de log există. **Cerință:** mută-te în `/var/log`, confirmă locul cu `pwd`, apoi listează conținutul în format lung, inclusiv fișierele ascunse. **Ce verifică platforma:** că ieșirea conține `/var/log`, `app.log` și `nginx_access.log`. Rezolvarea completă e în Anexă.

```console
qa-tester@linux-sandbox:~$ cd /var/log
qa-tester@linux-sandbox:/var/log$ pwd
/var/log
qa-tester@linux-sandbox:/var/log$ ls -la
total 16
drwxr-xr-x 2 qa-tester qa-tester 4096 Oct 31 10:00 .
drwxr-xr-x 5 qa-tester qa-tester 4096 Oct 31 10:00 ..
-rw-r--r-- 1 qa-tester qa-tester  809 Oct 31 10:00 app.log
-rw-r--r-- 1 qa-tester qa-tester  576 Oct 31 10:00 nginx_access.log
```

> 💡 Știai că? Terminalul din LMS este un simulator scris în JavaScript, nu un Bash complet. Unele detalii ale ieșirii (formatul exact al permisiunilor, intrările `.` și `..`) pot arăta puțin diferit față de un server real. Comenzile și raționamentul sunt aceleași, iar platforma verifică doar părțile stabile ale ieșirii.

#### 💡 Analogia QualiAdept: „GPS-ul din clădirea de birouri”

O cale absolută e ca o adresă completă: „Strada Exemplului 10, etajul 3, camera 305”. O primești de oriunde și ajungi la aceeași ușă. O cale relativă e ca o indicație de la recepție: „urcați un etaj, a doua ușă pe dreapta”. E corectă doar dacă pleci de la recepție. Un script de test care folosește căi relative e un curier căruia i-ai dat indicații „de la recepție” fără să-i spui la ce recepție să meargă.

#### 🧪 Exercițiu de reflexie

Ești în `/var/log`. Scrie trei căi diferite (una absolută, două relative) care duc la `/app/users.csv`. Care dintre ele ar funcționa și dacă ai fi în `/home/qa-tester`? De ce?


---

### ⚡ Mini-Lab Practic: Explorarea Directorului de Log-uri (`/var/log`)

<LinuxTerminal
  challenge-id="linux-s1-q1"
  title="Mini-Lab: Navigare în /var/log și Listare Detaliată"
  description="Navighează în /var/log, confirmă locația cu pwd și listează fișierele cu ls -la."
  :initial-code="quick1Initial"
  :test-cases="quick1TestCases"
  :solution="quick1Solution"
  hint="Rulează: cd /var/log, apoi pwd, apoi ls -la."
/>

---

## **Capitolul 5: Creare, copiere, mutare 📁**

**🧠 Perspectivă**

În Masterclass QA Manual ai pregătit date de test în Excel și ai atașat capturi de ecran la tichete. Pe un server, aceleași activități înseamnă să creezi structuri de foldere pentru rezultate, să copiezi fișiere de date înainte să le modifici și să muți artefactele într-un loc din care le poate prelua pipeline-ul. Comenzile sunt puține și scurte, dar fiecare are o capcană pe care trebuie să o cunoști.

### 5.1 mkdir și mkdir -p: structuri de directoare

`mkdir` (make directory) creează un director. Cu `-p` (parents) creează și toate directoarele intermediare care lipsesc și nu se plânge dacă directorul există deja. Din acest motiv, în scripturile de test vei folosi aproape mereu `mkdir -p`:

```console
qa-tester@linux-sandbox:/tmp$ mkdir qa_run
qa-tester@linux-sandbox:/tmp$ mkdir qa_run/reports/html
mkdir: cannot create directory 'qa_run/reports/html': No such file or directory
qa-tester@linux-sandbox:/tmp$ mkdir -p qa_run/reports/html
qa-tester@linux-sandbox:/tmp$ mkdir -p qa_run/reports/html
qa-tester@linux-sandbox:/tmp$ ls -R qa_run
qa_run:
reports

qa_run/reports:
html

qa_run/reports/html:
```

- Al doilea `mkdir` a eșuat pentru că `reports` nu exista.
- `mkdir -p` a creat tot lanțul.
- Rulat a doua oară, `mkdir -p` nu a dat nicio eroare. Spunem că este **idempotent**: îl poți rula de oricâte ori, cu același rezultat. E exact proprietatea pe care o vrei într-un script de CI.

**Brace expansion.** Bash poate genera mai multe nume dintr-un singur tipar cu acolade. O structură completă de rezultate se creează dintr-o singură comandă:

```console
qa-tester@linux-sandbox:/tmp$ mkdir -p qa_run/{api,ui}/{logs,screenshots,reports}
qa-tester@linux-sandbox:/tmp$ ls -R qa_run
qa_run:
api
ui

qa_run/api:
logs
reports
screenshots

qa_run/api/logs:

qa_run/api/reports:

qa_run/api/screenshots:

qa_run/ui:
logs
reports
screenshots

qa_run/ui/logs:

qa_run/ui/reports:

qa_run/ui/screenshots:
qa-tester@linux-sandbox:/tmp$ echo test_{login,checkout,search}.log
test_login.log test_checkout.log test_search.log
```

### 5.2 touch: fișiere goale și „ștampila de timp”

`touch` creează un fișier gol dacă nu există. Dacă fișierul există, îi actualizează doar data modificării, fără să-i schimbe conținutul:

```console
qa-tester@linux-sandbox:/tmp$ touch summary.txt
qa-tester@linux-sandbox:/tmp$ ls -l summary.txt
-rw-r--r-- 1 qa-tester qa-tester 0 Dec  5 12:58 summary.txt
qa-tester@linux-sandbox:/tmp$ touch -d "2026-10-31 09:00" summary.txt
qa-tester@linux-sandbox:/tmp$ ls -l summary.txt
-rw-r--r-- 1 qa-tester qa-tester 0 Oct 31 09:00 summary.txt
qa-tester@linux-sandbox:/tmp$ touch summary.txt
qa-tester@linux-sandbox:/tmp$ ls -l --time-style=+%H:%M summary.txt
-rw-r--r-- 1 qa-tester qa-tester 0 12:58 summary.txt
```

În testare, `touch` e folosit des pentru **fișiere-marcaj**: un script creează `/tmp/qa_run/.done` când termină, iar alt pas al pipeline-ului verifică dacă fișierul există. Opțiunea `-d` îți permite să creezi fișiere „vechi”, utile când testezi o funcționalitate de curățare de tipul „șterge rapoartele mai vechi de 7 zile”.

### 5.3 cp: copierea fișierelor și a directoarelor

`cp sursă destinație` copiază. Regula de aur a testerului: **înainte să modifici un fișier, fă-i o copie**.

```console
qa-tester@linux-sandbox:/tmp$ cp /app/config.json config_backup.json
qa-tester@linux-sandbox:/tmp$ cp /app/users.csv .
qa-tester@linux-sandbox:/tmp$ ls -l
total 8
-rw-r--r-- 1 qa-tester qa-tester 162 Dec  5 12:59 config_backup.json
-rw-r--r-- 1 qa-tester qa-tester 205 Dec  5 12:59 users.csv
qa-tester@linux-sandbox:/tmp$ cp /app /tmp/app_copy
cp: -r not specified; omitting directory '/app'
qa-tester@linux-sandbox:/tmp$ cp -r /app /tmp/app_copy
qa-tester@linux-sandbox:/tmp$ ls /tmp/app_copy
config.json
users.csv
```

- **Destinația poate fi un nume nou** (`config_backup.json`) sau **un director** (`.`), caz în care fișierul își păstrează numele.
- **Directoarele nu se copiază fără `-r`** (recursive): `cp` refuză și îți spune `-r not specified`.
- **`cp` suprascrie fără să întrebe.** Dacă destinația există, conținutul ei vechi dispare. Pentru siguranță folosește `-i` (te întreabă) sau `-n` (nu suprascrie niciodată).
- **`-v`** (verbose) afișează ce a copiat, iar **`-p`** păstrează data și permisiunile originalului, util când copiezi log-uri ca dovezi.

```console
qa-tester@linux-sandbox:/tmp$ cp -v /var/log/app.log /tmp/bug-4821-app.log
'/var/log/app.log' -> '/tmp/bug-4821-app.log'
qa-tester@linux-sandbox:/tmp$ cp -p /var/log/nginx_access.log /tmp/
qa-tester@linux-sandbox:/tmp$ ls -l /var/log/nginx_access.log /tmp/nginx_access.log
-rw-r--r-- 1 qa-tester qa-tester 576 Oct 31 10:00 /tmp/nginx_access.log
-rw-r--r-- 1 qa-tester qa-tester 576 Oct 31 10:00 /var/log/nginx_access.log
```

### 5.4 mv: mutare și redenumire

`mv` face două lucruri cu aceeași sintaxă: **mută** un fișier în alt director sau îl **redenumește**. Pentru Linux, cele două sunt aceeași operație: schimbarea căii.

![Fig. 11 — cp, mv și redenumirea: ce rămâne în urmă](/images/sessions/linux-for-testing/lx_s1/fig11_cp_vs_mv.png)

*Fig. 11 — cp, mv și redenumirea: ce rămâne în urmă:*

- **`cp a b`**: la final există și `a`, și `b`, cu același conținut.
- **`mv a b`** (în același director): `a` nu mai există, iar conținutul se află acum în `b`. Asta este o redenumire.
- **`mv a dir/`**: fișierul `a` se mută în `dir/` și își păstrează numele.
- **Ca și `cp`, `mv` suprascrie destinația fără să întrebe.** Folosește `-i` sau `-n` când nu ești sigur.

```console
qa-tester@linux-sandbox:/tmp$ cp /app/users.csv /tmp/users_raw.csv
qa-tester@linux-sandbox:/tmp$ mv /tmp/users_raw.csv /tmp/users_staging.csv
qa-tester@linux-sandbox:/tmp$ ls /tmp
users_staging.csv
qa-tester@linux-sandbox:/tmp$ mkdir -p /tmp/archive
qa-tester@linux-sandbox:/tmp$ mv /tmp/users_staging.csv /tmp/archive/
qa-tester@linux-sandbox:/tmp$ ls /tmp /tmp/archive
/tmp:
archive

/tmp/archive:
users_staging.csv
```

#### ⌨️ Terminal QualiAdept: Mini-Lab linux-s1-q2 – Pregătește folderul de rulare

**Scenariu:** pipeline-ul de test salvează capturi de ecran și un rezumat al rulării. **Cerință:** creează directorul `/tmp/qa_run/screenshots` (cu tot cu părinte) și fișierul gol `/tmp/qa_run/summary.txt`. **Ce verifică platforma:** existența ambelor căi.

```console
qa-tester@linux-sandbox:~$ mkdir -p /tmp/qa_run/screenshots
qa-tester@linux-sandbox:~$ touch /tmp/qa_run/summary.txt
qa-tester@linux-sandbox:~$ ls -R /tmp/qa_run
/tmp/qa_run:
screenshots
summary.txt

/tmp/qa_run/screenshots:
```

#### ⌨️ Terminal QualiAdept: Mini-Lab linux-s1-q3 – Copiază și redenumește datele de test

**Scenariu:** vrei să lucrezi pe o copie a fișierului de utilizatori, nu pe original. **Cerință:** copiază `/app/users.csv` în `/tmp/users_raw.csv`, apoi redenumește copia în `/tmp/users_staging.csv`. **Ce verifică platforma:** că `/tmp/users_staging.csv` există și conține `elena_tester`.

```console
qa-tester@linux-sandbox:~$ cp /app/users.csv /tmp/users_raw.csv
qa-tester@linux-sandbox:~$ mv /tmp/users_raw.csv /tmp/users_staging.csv
qa-tester@linux-sandbox:~$ cat /tmp/users_staging.csv
id,username,email,role,status
1,admin_master,admin@qualiadept.ro,admin,active
2,elena_tester,elena@qa.ro,qa_engineer,active
3,dan_dev,dan@dev.ro,developer,active
4,test_guest,guest@temp.ro,viewer,disabled
```

### 5.5 Spații în nume și ghilimele

Shell-ul desparte cuvintele prin spații. Un nume de fișier care conține spații trebuie deci pus între **ghilimele**. Altfel devine două sau mai multe argumente separate, iar comanda acționează asupra unor fișiere la care nu te gândeai:

```console
qa-tester@linux-sandbox:/tmp$ mkdir "Test Results"
qa-tester@linux-sandbox:/tmp$ ls
Test Results
qa-tester@linux-sandbox:/tmp$ touch Test Results/run1.txt
touch: cannot touch 'Results/run1.txt': No such file or directory
qa-tester@linux-sandbox:/tmp$ touch "Test Results/run1.txt"
qa-tester@linux-sandbox:/tmp$ ls "Test Results"
run1.txt
qa-tester@linux-sandbox:/tmp$ ls Test\ Results
run1.txt
```

- Fără ghilimele, `touch Test Results/run1.txt` a încercat să creeze **două** lucruri: un fișier `Test` și unul `Results/run1.txt` (care a eșuat).
- Cu ghilimele (`"Test Results/run1.txt"`) sau cu backslash înainte de spațiu (`Test\ Results`), numele rămâne întreg.
- **Pentru automatizare, cea mai sigură regulă e să nu folosești spații în nume.** Folosește `test_results`, `test-results` sau `TestResults`.

> 💡 Știai că? În 2001, programul de instalare al iTunes 2 pentru Mac OS X avea exact această problemă: o cale fără ghilimele, într-un script de shell. Pe calculatoarele cu partiții al căror nume conținea spații, instalarea putea șterge fișierele utilizatorului. Povestea completă e în Capitolul Bonus.

### 5.6 Tipare de fișiere (globbing): *, ?, [ ]

Când lucrezi cu zeci de capturi de ecran sau log-uri, nu le scrii pe rând. Shell-ul îți oferă **tipare** (*wildcards*), pe care le extinde în lista de fișiere potrivite **înainte** de a rula comanda:


*Fig. 12 — Cum se potrivesc tiparele *, ? și [ ] pe nume de fișiere:*

- **`*`** se potrivește cu orice șir de caractere, inclusiv cu niciunul: `*.log` înseamnă toate fișierele care se termină în `.log`.
- **`?`** se potrivește cu exact un caracter: `run?.log` găsește `run1.log`, dar nu și `run10.log`.
- **`[abc]`** sau **`[0-9]`** se potrivește cu un singur caracter din listă sau din interval.
- **Tiparele nu se potrivesc cu fișierele ascunse:** `*` nu include `.env`.
- **Ce nu e tipar:** acoladele `{a,b}` nu caută fișiere, ci generează nume (secțiunea 5.1).

```console
qa-tester@linux-sandbox:/tmp$ touch run1.log run2.log run10.log smoke.log login.png checkout.png notes.txt
qa-tester@linux-sandbox:/tmp$ ls *.log
run1.log
run10.log
run2.log
smoke.log
qa-tester@linux-sandbox:/tmp$ ls run?.log
run1.log
run2.log
qa-tester@linux-sandbox:/tmp$ ls run[0-9]*.log
run1.log
run10.log
run2.log
qa-tester@linux-sandbox:/tmp$ ls *.png *.txt
checkout.png
login.png
notes.txt
qa-tester@linux-sandbox:/tmp$ echo *.csv
*.csv
```

Observă ultima linie: dacă niciun fișier nu se potrivește, Bash lasă tiparul **nemodificat** (`*.csv`). Un script care face `rm *.csv` într-un director gol va încerca să șteargă un fișier numit literal `*.csv` și va primi o eroare.

**Testează tiparul înainte să-l folosești.** Rulează mai întâi `ls` sau `echo` cu tiparul, ca să vezi exact ce fișiere va primi comanda. Abia apoi rulează `cp`, `mv` sau `rm`:

```console
qa-tester@linux-sandbox:~$ cd ~/test-runs
qa-tester@linux-sandbox:~/test-runs$ echo */screenshots/*.png
2026-12-04_regression/screenshots/login_page.png 2026-12-04_regression/screenshots/search_results.png 2026-12-05_smoke/screenshots/cart_empty.png 2026-12-05_smoke/screenshots/checkout_fail.png 2026-12-05_smoke/screenshots/login_page.png
qa-tester@linux-sandbox:~/test-runs$ mkdir -p ~/bug-4821
qa-tester@linux-sandbox:~/test-runs$ cp 2026-12-05_smoke/screenshots/checkout*.png ~/bug-4821/
qa-tester@linux-sandbox:~/test-runs$ ls ~/bug-4821
checkout_fail.png
```

#### 💡 Analogia QualiAdept: „Plicul cu fereastră”

Un tipar e ca un plic cu fereastră transparentă: `*.png` „vede” prin fereastră doar ce are forma potrivită. Problema e că plicul se închide singur, fără să-ți arate ce a intrat în el. Rularea lui `ls *.png` înainte de `rm *.png` înseamnă să te uiți prin fereastră înainte să lipești plicul.

#### 🧪 Exercițiu de reflexie

Într-un director ai fișierele `report_2026-12-01.html`, `report_2026-12-05.html`, `report_final.html` și `.report_cache`. Ce fișiere va găsi fiecare dintre tiparele `report_*.html`, `report_2026-12-0?.html`, `report_[a-z]*.html` și `*`? Verifică-ți răspunsul creând fișierele în `/tmp` cu `touch`.


---

### ⚡ Mini-Lab Practic: Inițializare Workspace de Testare (`mkdir -p` & `touch`)

<LinuxTerminal
  challenge-id="linux-s1-q2"
  title="Mini-Lab: Creare Workspace /tmp/qa_run/screenshots"
  description="Creează ierarhia /tmp/qa_run/screenshots cu mkdir -p și inițializează fișierul gol /tmp/qa_run/summary.txt cu touch."
  :initial-code="quick2Initial"
  :test-cases="quick2TestCases"
  :solution="quick2Solution"
  hint="mkdir -p /tmp/qa_run/screenshots urmat de touch /tmp/qa_run/summary.txt"
/>

---

### ⚡ Mini-Lab Practic: Copiere și Redenumire Date de Test (`cp` + `mv`)

<LinuxTerminal
  challenge-id="linux-s1-q3"
  title="Mini-Lab: Copiere și Redenumire CSV în /tmp"
  description="Copiază /app/users.csv în /tmp/users_raw.csv, apoi redenumește-l în /tmp/users_staging.csv cu mv."
  :initial-code="quick3Initial"
  :test-cases="quick3TestCases"
  :solution="quick3Solution"
  hint="cp /app/users.csv /tmp/users_raw.csv apoi mv /tmp/users_raw.csv /tmp/users_staging.csv"
/>

---

## **Capitolul 6: Ștergerea în siguranță: rm 🧹**

**🧠 Perspectivă**

În IT Masterclass și în Masterclass QA Manual ai citit povești despre echipe care și-au pierdut munca din cauza unei singure comenzi. Toate au același tipar: o ștergere recursivă, o cale greșită sau goală, nicio confirmare. Acest capitol nu te învață doar `rm`, ci și **disciplina** din jurul lui, pentru că pe Linux nu există Coș de gunoi.

### 6.1 rm, rm -r, rm -f, rmdir

| Comandă | Ce face | Riscul |
|---|---|---|
| `rm fișier` | șterge fișierul | mic, dar definitiv |
| `rm -i fișier` | întreabă înainte de fiecare ștergere | foarte mic, recomandat când lucrezi de mână |
| `rmdir director` | șterge un director **doar dacă e gol** | aproape zero: refuză orice director cu conținut |
| `rm -r director` | șterge directorul cu tot conținutul (recursiv) | mare |
| `rm -f fișier` | forțează: nu întreabă și nu se plânge dacă fișierul lipsește | ascunde greșelile |
| `rm -rf director` | recursiv **și** forțat | maxim: șterge tot ce poate, în tăcere |

```console
qa-tester@linux-sandbox:/tmp$ mkdir -p old_run/screenshots
qa-tester@linux-sandbox:/tmp$ touch old_run/summary.txt old_run/screenshots/a.png
qa-tester@linux-sandbox:/tmp$ rmdir old_run
rmdir: failed to remove 'old_run': Directory not empty
qa-tester@linux-sandbox:/tmp$ rm old_run
rm: cannot remove 'old_run': Is a directory
qa-tester@linux-sandbox:/tmp$ rm -r old_run
qa-tester@linux-sandbox:/tmp$ ls
qa-tester@linux-sandbox:/tmp$ rm -f nu_exista.txt
qa-tester@linux-sandbox:/tmp$ echo "cod de ieșire: $?"
cod de ieșire: 0
qa-tester@linux-sandbox:/tmp$ rm nu_exista.txt
rm: cannot remove 'nu_exista.txt': No such file or directory
qa-tester@linux-sandbox:/tmp$ echo "cod de ieșire: $?"
cod de ieșire: 1
```

Observă: `rm -f` pe un fișier inexistent nu afișează nimic și se termină cu codul `0` (succes). E comod în scripturi de curățare, dar înseamnă și că o cale greșită trece neobservată.

### 6.2 De ce rm -rf e periculos

![Fig. 13 — Checklist-ul de siguranță înainte de orice rm -rf](/images/sessions/linux-for-testing/lx_s1/fig13_rm_safety.png)

*Fig. 13 — Checklist-ul de siguranță înainte de orice rm -rf:*

- **Nu există Coș de gunoi.** Ce ai șters cu `rm` nu se poate recupera ușor. De multe ori nu se mai poate recupera deloc.
- **`-r` înseamnă „tot ce e dedesubt”.** Un singur nume greșit poate șterge mii de fișiere.
- **`-f` înseamnă „nu-mi spune nimic”.** Nu primești nicio confirmare și niciun avertisment.
- **Un spațiu în plus schimbă totul:** `rm -rf /tmp/qa_run` șterge un director, dar `rm -rf / tmp/qa_run` încearcă să șteargă **rădăcina**.
- **O variabilă goală e o capcană:** `rm -rf "$DIR/"*` cu `DIR` gol devine `rm -rf /*`.

GNU `rm` are o protecție implicită, `--preserve-root`, care refuză să șteargă recursiv chiar rădăcina `/`. Nu te baza pe ea: `/*` (tot ce e **în** rădăcină) nu e protejat, și nici `/home`, `/var` sau `/app`. Mesajul arată așa (ieșire **ilustrativă**, evident că nu am rulat comanda):

```console
qa-tester@linux-sandbox:~$ rm -rf /
rm: it is dangerous to operate recursively on '/'
rm: use --no-preserve-root to override this failsafe
```

### 6.3 Cinci reguli de siguranță pentru un tester

1. **`pwd` înainte de `rm`.** Verifică că ești unde crezi.
2. **`ls` cu exact același argument înainte de `rm`.** `ls /tmp/qa_run/*.png` îți arată ce va șterge `rm /tmp/qa_run/*.png`.
3. **Folosește căi absolute și precise:** `rm -r /tmp/qa_run/screenshots`, nu `rm -r *` dintr-un director „care cred că e cel bun”.
4. **Pune variabilele între ghilimele și verifică-le:** `rm -rf "${RUN_DIR:?RUN_DIR nu e setat}"` se oprește cu eroare dacă variabila e goală.
5. **Pe mașinile partajate, folosește `-i` sau mută în loc să ștergi:** `mv vechi /tmp/de_sters_$(date +%F)/`.

Regula 4 în acțiune: shell-ul refuză comanda înainte să șteargă ceva:

```console
qa-tester@linux-sandbox:/tmp$ mkdir -p /tmp/qa_run/screenshots
qa-tester@linux-sandbox:/tmp$ RUN_DIR=""
qa-tester@linux-sandbox:/tmp$ rm -rf "${RUN_DIR:?RUN_DIR nu e setat}/screenshots"
bash: RUN_DIR: RUN_DIR nu e setat
qa-tester@linux-sandbox:/tmp$ echo "cod de ieșire: $?"
cod de ieșire: 1
qa-tester@linux-sandbox:/tmp$ RUN_DIR=/tmp/qa_run
qa-tester@linux-sandbox:/tmp$ ls -d "${RUN_DIR:?}/screenshots"
/tmp/qa_run/screenshots
qa-tester@linux-sandbox:/tmp$ rm -rf "${RUN_DIR:?}/screenshots"
qa-tester@linux-sandbox:/tmp$ ls "$RUN_DIR"
```

### 6.4 Curățarea artefactelor de test

Un script bun de test lasă mediul curat în urma lui: șterge fișierele temporare pe care le-a creat și **doar pe ele**. Iată un exemplu de curățare sigură, pe care îl vei găsi și în arhiva cu cod sursă (`scripts/cleanup_run.sh`):

```bash
#!/usr/bin/env bash
# cleanup_run.sh – șterge DOAR directorul de rulare primit ca argument, sub /tmp
set -euo pipefail

RUN_DIR="${1:?Utilizare: cleanup_run.sh /tmp/qa_run_<id>}"

case "$RUN_DIR" in
  /tmp/qa_run*) ;;                                   # singurul loc permis
  *) echo "Refuz: $RUN_DIR nu e sub /tmp/qa_run*" >&2; exit 2 ;;
esac

if [ -d "$RUN_DIR" ]; then
  echo "Șterg: $RUN_DIR"
  rm -rf -- "$RUN_DIR"
else
  echo "Nimic de șters: $RUN_DIR nu există"
fi
```

Nu trebuie să înțelegi încă fiecare linie (scripturile sunt tema Sesiunii 6), dar observă ideile: **verifică argumentul**, **limitează locul** în care ai voie să ștergi și abia apoi șterge. `--` îi spune lui `rm` că de acolo încolo urmează doar nume de fișiere, chiar dacă unul ar începe cu `-`.

```console
qa-tester@linux-sandbox:/tmp$ mkdir -p /tmp/qa_run_42/screenshots
qa-tester@linux-sandbox:/tmp$ bash ~/scripts/cleanup_run.sh /tmp/qa_run_42
Șterg: /tmp/qa_run_42
qa-tester@linux-sandbox:/tmp$ bash ~/scripts/cleanup_run.sh /tmp/qa_run_42
Nimic de șters: /tmp/qa_run_42 nu există
qa-tester@linux-sandbox:/tmp$ bash ~/scripts/cleanup_run.sh /home/qa-tester
Refuz: /home/qa-tester nu e sub /tmp/qa_run*
qa-tester@linux-sandbox:/tmp$ bash ~/scripts/cleanup_run.sh
/home/qa-tester/scripts/cleanup_run.sh: line 3: 1: Utilizare: cleanup_run.sh /tmp/qa_run_<id>
```

#### 🕵️ Ochiul de Tester: testează și scripturile de curățare

Scripturile de curățare sunt cod. Pot avea bug-uri ca orice alt cod, dar efectul lor e ireversibil. Când revizuiești un astfel de script, pune-ți patru întrebări de test: ce se întâmplă dacă argumentul **lipsește**? Dacă e **gol**? Dacă e **`/`**? Dacă directorul **nu există**? Exact aceste patru cazuri le-am rulat mai sus.

#### 💡 Analogia QualiAdept: „Tocătorul de documente”

`rm` e un tocător de documente, nu un coș de hârtii. Ce intră nu mai iese. `rm -r` e tocătorul în care pui un dosar întreg, iar `rm -rf` e tocătorul care nici nu se mai oprește să te întrebe dacă ești sigur. Nimeni nu aruncă un dosar în tocător fără să citească eticheta de pe el. `pwd` și `ls` sunt eticheta.

#### 🧪 Exercițiu de reflexie

Un coleg îți trimite comanda `rm -rf $BUILD_DIR/ *` ca să cureți directorul de build. Găsește **două** probleme în ea (indiciu: o variabilă fără ghilimele și un spațiu). Ce ar șterge comanda dacă `BUILD_DIR` ar fi gol și ai rula-o din directorul tău personal? Rescrie-o în varianta sigură.

## **Capitolul 7: Matricea de Decizie QualiAdept 🧭**

**🧠 Perspectivă**

Ca în toate cursurile QualiAdept, matricea de decizie transformă comenzile învățate în **reflexe**: pentru fiecare situație tipică din munca de tester, ce comandă alegi și de ce. Nu e o listă de memorat, ci un ghid la care revii până când alegerea devine automată.

| Situația ta | Comanda recomandată | De ce aceasta | Capcana de evitat |
|---|---|---|---|
| Ai intrat pe o mașină nouă și nu știi unde ești | `whoami`, `hostname`, `pwd` | confirmi utilizatorul, mașina și directorul în 3 secunde | să presupui că ești pe staging când ești pe altă mașină |
| Vrei să știi ce sistem rulează mediul de test | `cat /etc/os-release`, `uname -r` | informații exacte pentru raportul de bug | „merge la mine” fără date despre mediu |
| Cauți log-urile aplicației | `cd /var/log` apoi `ls -lt` | locul standard FHS; cele mai noi apar primele | să cauți prin tot discul |
| Vrei să vezi și fișierele de configurare ascunse | `ls -la` | `-a` arată `.env`, `.git`, `.github` | să concluzionezi că „nu există” un fișier care e doar ascuns |
| Verifici dacă un log a crescut sau a fost modificat | `ls -lh`, `ls -lt` | dimensiuni lizibile, sortare după dată | să citești un log de 2 GB cu `cat` |
| Creezi structura de rezultate a unei rulări | `mkdir -p /tmp/qa_run/{logs,screenshots,reports}` | o singură comandă, idempotentă | `mkdir` fără `-p`, care pică la a doua rulare |
| Vrei să modifici un fișier de date sau de configurare | `cp fișier fișier.bak` înainte | ai mereu drumul înapoi | să editezi direct originalul |
| Copiezi un director întreg de artefacte | `cp -r sursă/ destinație/` | fără `-r` directorul e ignorat | să crezi că s-a copiat când a apărut doar un mesaj |
| Redenumești sau arhivezi un rezultat | `mv vechi nou`, `mv fișier arhivă/` | o singură operație, fără copii duplicate | `mv` peste un fișier existent (îl suprascrie) |
| Lucrezi cu multe fișiere de același tip | tipare: `*.png`, `run?.log` | Bash extinde lista pentru tine | să rulezi `rm` cu tipar fără un `ls` înainte |
| Ștergi rezultatele unei rulări | `ls` → `rm -r /cale/absolută` | vezi exact ce ștergi | `rm -rf *` sau o variabilă goală |
| Nu știi ce opțiuni are o comandă | `comandă --help`, `man comandă` | răspuns exact, pentru versiunea instalată | să copiezi orbește o comandă de pe internet |
| Vrei să repeți o comandă de acum o oră | `Ctrl+R`, `history` | fără să o rescrii și fără greșeli de scriere | să pui parole direct în comenzi (rămân în istoric) |

#### 🕵️ Ochiul de Tester: matricea e și o listă de cazuri de test

Fiecare rând din coloana „Capcana de evitat” poate deveni un caz de test pentru scripturile echipei tale. Pică scriptul de setup dacă rulează de două ori? Ce face scriptul de curățare cu o variabilă goală? Ce se întâmplă cu un nume de fișier care conține spații? Testerii buni testează și uneltele cu care se testează.

## **Capitolul 8: 🛡️ The Tester's Eye & AI Guardrails**

**🧠 Perspectivă**

Asistenții AI (ChatGPT, Copilot, Claude, Gemini) au devenit pentru mulți „primul loc” în care întreabă cum se face ceva în terminal. Sunt foarte utili: explică opțiuni, propun comenzi, scriu scripturi. Dar o comandă de terminal nu e un paragraf de text. Rulată pe o mașină reală, are efecte reale și uneori ireversibile. În cursul de Python ai învățat să revizuiești codul generat de AI. Aici aplicăm aceeași disciplină pe comenzi, cu o regulă în plus: **nu rulezi nimic ce nu poți explica**.

### 8.1 Trei sugestii AI și ce e greșit în ele

Le-am cerut unor asistenți AI comenzi pentru sarcini tipice de tester. Răspunsurile de mai jos sunt **reconstituite** după tiparele care apar frecvent, nu citate dintr-un anume produs:

**Sugestia 1:** *„Ca să cureți rezultatele vechi, rulează: `cd $RESULTS_DIR && rm -rf *`.”*

- Dacă `RESULTS_DIR` e gol, `cd` fără argument te duce în **directorul personal**, iar `rm -rf *` îți șterge tot din el.
- **Varianta sigură:** `rm -rf -- "${RESULTS_DIR:?}"/*` sau, mai bine, un script ca `cleanup_run.sh` din capitolul 6.

**Sugestia 2:** *„Ca să rezolvi «Permission denied», rulează: `sudo chmod -R 777 /`.”*

- Face orice fișier de pe sistem modificabil de oricine și poate strica sistemul de operare și serviciile lui. E echivalentul scoaterii tuturor ușilor dintr-o clădire pentru că o cheie nu se potrivea.
- **Varianta corectă:** află **ce** fișier e blocat și **de ce** (`ls -l`), apoi dă doar permisiunea minimă necesară (Sesiunea 4).

**Sugestia 3:** *„Instalează unealta direct: `curl -s https://exemplu.dev/install.sh | sudo bash`.”*

- Rulează ca **root** un script descărcat de pe internet, fără să-l fi citit.
- **Varianta prudentă:** descarcă scriptul, citește-l (`less install.sh`), verifică sursa și, dacă se poate, suma de control, apoi rulează-l fără `sudo` dacă nu e nevoie.

### 8.2 Semnalele de alarmă dintr-o comandă

Înainte să rulezi orice comandă primită (de la AI, de pe un forum sau de la un coleg), caută aceste tipare:

| Semnal | Exemplu | De ce e periculos | Ce întrebi / ce verifici |
|---|---|---|---|
| ștergere recursivă forțată | `rm -rf`, `find … -delete` | ireversibil, fără confirmare | ce cale exactă? e absolută? ai rulat `ls` înainte? |
| variabilă fără ghilimele într-o cale | `rm -rf $DIR/` | goală → devine `/` | e setată? e pusă între ghilimele? folosește `${DIR:?}`? |
| `sudo` fără motiv | `sudo cp …`, `sudo rm …` | puteri de administrator pentru o sarcină simplă | chiar am nevoie de root aici? |
| permisiuni largi | `chmod 777`, `chmod -R` | oricine poate modifica sau rula | care e permisiunea minimă necesară? |
| execuție de cod descărcat | `curl … \| bash`, `wget … -O- \| sh` | cod necunoscut rulat direct | am citit scriptul? sursa e de încredere? |
| redirecționare peste fișiere importante | `> /etc/hosts`, `> config.json` | `>` golește fișierul înainte de scriere | am făcut o copie? nu voiam `>>`? |
| comenzi „magice” pe care nu le înțelegi | `:(){ :\|:& };:` | unele sunt făcute intenționat să blocheze sistemul | pot explica fiecare cuvânt? |

### 8.3 Protocolul QualiAdept pentru comenzi generate de AI

![Fig. 14 — Protocolul în 5 pași înainte să rulezi o comandă generată de AI](/images/sessions/linux-for-testing/lx_s1/fig14_ai_guardrails.png)

*Fig. 14 — Protocolul în 5 pași înainte să rulezi o comandă generată de AI:*

- **1. Explică.** Poți spune, cuvânt cu cuvânt, ce face comanda? Dacă nu, cere asistentului explicația **fiecărei** opțiuni și verifică-o cu `--help`.
- **2. Verifică mediul.** `whoami`, `hostname`, `pwd`: ești pe mașina, cu utilizatorul și în directorul potrivit?
- **3. Previzualizează.** Înlocuiește acțiunea cu una inofensivă: `ls` în loc de `rm`, `echo` în fața comenzii, `cp` în loc de `mv`.
- **4. Rulează pe o copie sau în `/tmp`.** Mai întâi pe date de test, niciodată prima dată pe staging sau producție.
- **5. Păstrează dovada.** Comanda rulată și rezultatul ei merg în tichet sau în raportul de test.

Pasul 3 în practică: pui `echo` în fața comenzii și vezi **exact** ce ar rula, după ce Bash a extins tiparele și variabilele:

```console
qa-tester@linux-sandbox:~$ cd ~/test-runs
qa-tester@linux-sandbox:~/test-runs$ echo rm -rf */screenshots/*.png
rm -rf 2026-12-04_regression/screenshots/login_page.png 2026-12-04_regression/screenshots/search_results.png 2026-12-05_smoke/screenshots/cart_empty.png 2026-12-05_smoke/screenshots/checkout_fail.png 2026-12-05_smoke/screenshots/login_page.png
qa-tester@linux-sandbox:~/test-runs$ DIR=""
qa-tester@linux-sandbox:~/test-runs$ echo rm -rf $DIR/*
rm -rf /bin /bin.usr-is-merged /boot /dev /etc /home /lib /lib64 /media /mnt /opt /proc /root /run /sbin /sbin.usr-is-merged /srv /sys /tmp /usr /var
```

A doua linie arată de ce variabilele goale sunt periculoase: `rm -rf $DIR/*` ar fi devenit `rm -rf /bin /boot /dev …`, adică întreaga rădăcină.

#### 🕵️ Ochiul de Tester: AI-ul nu vede mașina ta

Un asistent AI nu știe pe ce server ești, ce fișiere există sau ce rol are directorul curent. Îți dă un răspuns plauzibil pentru o mașină **generică**. Ca tester, tu aduci contextul care lipsește: rulezi comenzile de verificare, citești ieșirea și decizi. Tratează orice comandă generată ca pe o **cerință neverificată**: utilă ca punct de plecare, dar validată înainte de execuție.

#### 🧪 Exercițiu de reflexie

Cere unui asistent AI: „Scrie o comandă Linux care șterge toate fișierele `.log` mai vechi de 7 zile din directorul de rezultate.” Aplică protocolul în 5 pași pe răspuns: ce opțiuni conține? Ce se întâmplă dacă directorul e greșit? Cum ai previzualiza ce va șterge?

## **Capitolul 9: 💻 Provocări Interactive în Terminal**

Provocările de mai jos sunt **exact** cele din terminalul interactiv al LMS (componenta `LinuxTerminal`), cu aceleași identificatoare, același cod de pornire și aceleași teste. Platforma rulează tot scriptul tău într-un terminal nou, pornit din sistemul de fișiere descris în capitolele anterioare, apoi verifică testele. Mini-laburile `linux-s1-q1`, `linux-s1-q2`, `linux-s1-q3` le-ai rezolvat deja pe parcursul capitolelor. Soluțiile complete sunt în Anexă.

<LinuxTerminal
  challenge-id="linux-s1-c1"
  title="Provocarea 1: Crearea Structurii de Rapoarte și Navigare"
  description="Folosește mkdir -p pentru a genera structura completă a folderelor de rapoarte și confirmă locația cu pwd."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Scrie trei comenzi succesive: mkdir -p /home/qa-tester/reports/artifacts, urmat de cd /home/qa-tester/reports/artifacts și apoi pwd."
/>

---

<LinuxTerminal
  challenge-id="linux-s1-c2"
  title="Provocarea 2: Backup de Configurare și Inițializare Log"
  description="Copiază fișierul de configurare și creează fișierul de log pentru testare."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="Folosește cp /app/config.json /home/qa-tester/config_backup.json, apoi touch /home/qa-tester/test_execution.log."
/>

---

### Provocări suplimentare

---

### Provocarea 3: Arhivarea log-ului unei rulări

**Scenariu:** Rularea nocturnă #42 a picat. Înainte ca serverul să rotească log-urile, păstrezi o copie a log-ului aplicației într-un folder dedicat rulării, ca să o atașezi la bug.

**Dificultate:** ușor · **Concepte:** mkdir · cp · organizarea artefactelor · căi absolute  
**Material:** Sesiunea 1 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s1-c3"
  :title="linux_s1_c3_title"
  :description="linux_s1_c3_description"
  :initial-code="linux_s1_c3_initialCode"
  :test-cases="linux_s1_c3_tests"
  :solution="linux_s1_c3_solution"
  :hint="linux_s1_c3_hint"
/>

---

### Provocarea 4: Navigare doar cu căi relative

**Scenariu:** Pe serverul de staging nu ai voie să rulezi scripturi care presupun o anumită structură absolută; colegul tău îți dă instrucțiuni doar relativ la home. Verifici că știi să te orientezi.

**Dificultate:** mediu · **Concepte:** cd · căi relative · .. · pwd · cat  
**Material:** Sesiunea 1 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s1-c4"
  :title="linux_s1_c4_title"
  :description="linux_s1_c4_description"
  :initial-code="linux_s1_c4_initialCode"
  :test-cases="linux_s1_c4_tests"
  :solution="linux_s1_c4_solution"
  :hint="linux_s1_c4_hint"
/>

---

### Provocarea 5: Curățenie după o rulare veche

**Scenariu:** Runner-ul de CI are disc mic. Înainte de rularea nouă păstrezi doar dovada importantă (rezumatul) și ștergi screenshot-urile vechi.

**Dificultate:** mediu · **Concepte:** mkdir -p · mv · rm -r · ls  
**Material:** Sesiunea 1 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s1-c5"
  :title="linux_s1_c5_title"
  :description="linux_s1_c5_description"
  :initial-code="linux_s1_c5_initialCode"
  :test-cases="linux_s1_c5_tests"
  :solution="linux_s1_c5_solution"
  :hint="linux_s1_c5_hint"
/>

## **Capitolul 10: Recapitulare & Misiunea practică 🎯**

**🧠 Perspectivă**

Ai parcurs drumul de la „ce e ecranul ăsta negru?” la navigarea sigură prin sistemul de fișiere al unui server. Tabelul de mai jos e fișa ta de buzunar pentru restul cursului. Misiunea practică te pune să folosești totul împreună, ca într-o zi reală de testare.

### 10.1 Fișa de buzunar

| Comandă | Ce face | Exemplu |
|---|---|---|
| `pwd` | afișează directorul curent | `pwd` |
| `cd cale` | schimbă directorul | `cd /var/log`, `cd ..`, `cd ~`, `cd -` |
| `ls` | listează conținutul | `ls -la`, `ls -lh`, `ls -lt`, `ls -R` |
| `whoami`, `hostname` | utilizatorul și mașina | `whoami` |
| `cat fișier` | afișează un fișier scurt | `cat /etc/os-release` |
| `file fișier` | ce tip de conținut are fișierul | `file screenshot.png` |
| `mkdir -p cale` | creează directoare, cu tot cu părinții | `mkdir -p /tmp/qa_run/{logs,reports}` |
| `touch fișier` | creează un fișier gol / actualizează data | `touch /tmp/qa_run/summary.txt` |
| `cp sursă dest` | copiază (`-r` pentru directoare) | `cp -r /app /tmp/app_copy` |
| `mv sursă dest` | mută sau redenumește | `mv raw.csv staging.csv` |
| `rm fișier` | șterge (`-r` recursiv, `-i` cu confirmare) | `rm -r /tmp/qa_run` |
| `rmdir director` | șterge un director gol | `rmdir /tmp/empty` |
| `find cale -name tipar` | găsește fișiere după nume | `find ~ -name "*.png"` |
| `comandă --help`, `man comandă` | ajutor | `ls --help` |
| `type comandă` | ce este o comandă | `type cd` |
| `history`, `Ctrl+R`, `Tab` | istoric și completare | `history \| tail -n 5` |
| `*`, `?`, `[0-9]`, `{a,b}` | tipare și generare de nume | `ls run?.log`, `mkdir {api,ui}` |

### 10.2 Misiunea practică: „Pregătește mediul pentru rularea de regresie”

Ești testerul de serviciu pentru rularea de regresie de azi. Lucrezi pe terminalul din LMS (sau pe orice mașină Linux, inclusiv WSL) și trebuie să predai, la final, rezultatul în formatul cerut. Scrie toate comenzile într-un fișier text pe măsură ce le rulezi: ele sunt „pașii de reproducere”.

1. **Recunoaștere.** Confirmă utilizatorul, mașina, directorul curent și versiunea sistemului de operare.
2. **Inventarul log-urilor.** Listează `/var/log` în format lung, cu dimensiuni lizibile, sortat după dată.
3. **Structura rulării.** Creează, cu o singură comandă, structura `/tmp/regression_<data de azi>/{logs,screenshots,reports,data}`.
4. **Datele de test.** Copiază `/app/users.csv` în directorul `data/` sub numele `users_input.csv` și fă-i o copie de siguranță `users_input.csv.bak`.
5. **Configurarea.** Copiază `/app/config.json` în `reports/` și notează în `reports/environment.txt` (cu `echo … > …`) mediul și portul pe care le vezi în configurare.
6. **Dovezile.** Copiază ambele log-uri din `/var/log` în `logs/`, păstrând datele originale (`cp -p`).
7. **Verificarea.** Afișează recursiv toată structura și confirmă că ai 2 fișiere în `data/`, 2 în `logs/` și 2 în `reports/`.
8. **Curățarea.** Șterge în siguranță doar directorul `screenshots/` (gol), cu o comandă care ar refuza să șteargă un director care nu e gol.

**Criterii de reușită:** structura corectă, nicio modificare a fișierelor originale din `/app` și `/var/log`, nicio comandă `rm -rf` și o listă de comenzi pe care un coleg o poate rula pas cu pas. O soluție de referință se află în Anexă și în arhiva cu cod sursă (`solutions/mission_s1.sh`).

## **Capitolul Bonus: Când căile și fișierele ascunse au costat scump 📜**

**🧠 Perspectivă**

Fiecare sesiune QualiAdept se încheie cu incidente reale, documentate public. Nu le spunem ca să speriem pe nimeni, ci pentru că fiecare arată, la scară mare, o greșeală pe care o poate face oricine în terminal: o cale fără ghilimele, o ștergere recursivă care merge prea departe, un fișier ascuns lăsat la vedere. Pentru fiecare incident, întrebarea pentru tine e aceeași: **ce test l-ar fi prins?**

### B.1 iTunes 2 pentru Mac OS X: ghilimelele care lipseau (noiembrie 2001)

**Ce s-a întâmplat.** La începutul lui noiembrie 2001, Apple a lansat iTunes 2.0 pentru Mac OS X. Programul de instalare conținea un script de shell care ștergea versiunea veche a aplicației. Calea spre volumul de pe disc era folosită **fără ghilimele**. Pe calculatoarele cu mai multe partiții, unde numele unui volum conținea spații (de exemplu începea cu un spațiu), shell-ul a despărțit calea în mai multe cuvinte. Comanda de ștergere a ajuns să acționeze asupra unei căi mult mai cuprinzătoare decât cea dorită. Unii utilizatori au pierdut conținutul unor partiții întregi.

**Reacția.** Apple a retras programul de instalare a doua zi și a publicat o versiune corectată (2.0.1). Revista New Scientist a rezumat cauza în titlul articolului: ghilimele lipsă în codul Apple au provocat ștergerea datelor.

**Lecția pentru tester.**

- O cale fără ghilimele funcționează perfect pe 99% din mașini și distruge restul de 1%, adică exact mașinile pe care nu le-a testat nimeni.
- Datele de test trebuie să includă **nume cu spații, diacritice și caractere speciale** (`Test Results`, `Rapoarte Q4`, `ă î ș ț`).
- **Testul care l-ar fi prins:** rularea installer-ului pe o configurație cu mai multe volume și nume „ciudate”, plus o revizuire a scriptului cu un analizor static (de exemplu ShellCheck, care semnalează variabilele fără ghilimele).

### B.2 efivarfs: când rm -rf / a ajuns până în firmware (ianuarie–februarie 2016)

**Ce s-a întâmplat.** Pe sistemele cu firmware UEFI, Linux expune variabilele firmware-ului (setări de pornire și altele) ca fișiere, în directorul `/sys/firmware/efi/efivars`, prin sistemul de fișiere `efivarfs`. Multe distribuții, prin systemd, îl montau cu drept de **scriere**. La începutul lui 2016, un utilizator Arch Linux a raportat că a rulat `rm -rf --no-preserve-root /` pe un laptop MSI ca să „vadă ce se întâmplă”. Ștergerea a ajuns și în `efivars`, a șters variabile de care firmware-ul avea nevoie, iar laptopul nu a mai trecut nici de testul de pornire. Practic, a devenit inutilizabil.

**Reacția.** Discuția a ajuns în presa de specialitate (The Register, februarie 2016). Dezvoltatorii au argumentat că firmware-ul nu ar trebui să se strice din cauza ștergerii unor variabile. S-au făcut totuși modificări de protecție: systemd a trecut la montarea `efivarfs` doar pentru citire, iar nucleul Linux a introdus protecții suplimentare pentru variabilele care nu sunt standard.

**Lecția pentru tester.**

- „Totul e un fișier” înseamnă și că **ștergerea unui fișier poate însemna altceva decât ștergerea unor date**: aici, modificarea hardware-ului.
- `--preserve-root` protejează doar `/`. Opțiunea `--no-preserve-root` dezactivează singura plasă de siguranță.
- **Testul care l-ar fi prins:** teste negative de tip „ce se întâmplă dacă un utilizator șterge tot ce poate șterge?”, pe hardware real, nu doar în mașini virtuale. Mașinile virtuale nu aveau firmware-ul afectat.

### B.3 Directoarele .git ascunse, dar publice (2018)

**Ce s-a întâmplat.** În 2018, cercetătorul ceh în securitate **Vladimír Smitka** a scanat aproximativ **230 de milioane** de site-uri și a găsit circa **390.000** care expuneau public directorul ascuns `.git`. Directorul ajunsese pe server odată cu codul, prin copierea întregului folder al proiectului. Din el se putea reconstrui codul sursă al site-ului, iar în unele cazuri se găseau și parole de baze de date sau alte secrete aflate în configurări.

**Reacția.** Smitka a notificat mii de proprietari de site-uri și a publicat recomandări: blocarea accesului la fișierele care încep cu punct în configurarea serverului web și publicarea doar a fișierelor necesare, fără folderul de dezvoltare.

**Lecția pentru tester.**

- **Ascuns nu înseamnă protejat.** `ls` nu arată `.git` și `.env`, dar un server web le poate servi oricui cere numele exact.
- Copierea „a tot directorul” (`cp -r proiect/ /var/www/`) aduce și fișierele ascunse. Verifică întotdeauna cu `ls -la` ce ai copiat.
- **Testul care l-ar fi prins:** un test automat de securitate, în pipeline, care cere `/.git/HEAD`, `/.env` și `/.DS_Store` pe fiecare mediu și se așteaptă la `403` sau `404`.

#### 🧪 Exercițiu de reflexie

Alege unul dintre cele trei incidente și scrie un caz de test complet (precondiții, pași, rezultat așteptat) care l-ar fi detectat înainte de lansare. În ce etapă a pipeline-ului l-ai rula: la fiecare commit, înainte de release sau periodic pe producție?

## **Anexa: Soluții și explicații ✅**

### A.1 Mini-Lab linux-s1-q1 – Navighează spre log-uri

```bash
cd /var/log
pwd
ls -la
```

`cd` folosește o cale absolută, deci funcționează de oriunde. `pwd` confirmă locul (`/var/log`), iar `ls -la` arată și fișierele ascunse în format lung. Platforma caută în ieșire `/var/log`, `app.log` și `nginx_access.log`.

### A.2 Mini-Lab linux-s1-q2 – Pregătește folderul de rulare

```bash
mkdir -p /tmp/qa_run/screenshots
touch /tmp/qa_run/summary.txt
```

`-p` creează și `/tmp/qa_run`, apoi `touch` creează fișierul gol. Platforma verifică existența lui `/tmp/qa_run/screenshots` și a lui `/tmp/qa_run/summary.txt`.

### A.3 Mini-Lab linux-s1-q3 – Copiază și redenumește datele de test

```bash
cp /app/users.csv /tmp/users_raw.csv
mv /tmp/users_raw.csv /tmp/users_staging.csv
```

După `mv`, `/tmp/users_raw.csv` nu mai există, iar `/tmp/users_staging.csv` are conținutul original. Platforma verifică faptul că fișierul există și conține `elena_tester`.

### A.4 Provocările interactive – soluții

#### linux-s1-c1 – Crearea Structurii de Rapoarte și Navigare

```bash
mkdir -p /home/qa-tester/reports/artifacts
cd /home/qa-tester/reports/artifacts
pwd
```

**De ce trece testele:**

- **Directorul /home/qa-tester/reports/artifacts a fost creat** – `file_exists`: există calea `/home/qa-tester/reports/artifacts`
- **Navigare confirmată în directorul creat** – `stdout_exact`: ieșirea este exact `/home/qa-tester/reports/artifacts`

#### linux-s1-c2 – Backup de Configurare și Inițializare Log

```bash
cp /app/config.json /home/qa-tester/config_backup.json
touch /home/qa-tester/test_execution.log
```

**De ce trece testele:**

- **Fișierul de backup /home/qa-tester/config_backup.json există** – `file_exists`: există calea `/home/qa-tester/config_backup.json`
- **Fișierul de backup conține configurarea corectă** – `file_contains`: fișierul `/home/qa-tester/config_backup.json` conține `qa_ecommerce`
- **Fișierul test_execution.log a fost creat în /home/qa-tester** – `file_exists`: există calea `/home/qa-tester/test_execution.log`

#### linux-s1-c3 – Arhivarea log-ului unei rulări

```bash
mkdir /tmp/run_42
mkdir /tmp/run_42/logs
cp /var/log/app.log /tmp/run_42/logs/app_run42.log
ls /tmp/run_42/logs
```

**De ce trece testele:**

- **Directorul /tmp/run_42/logs există** – `file_exists`: există calea `/tmp/run_42/logs`
- **Copia log-ului există** – `file_exists`: există calea `/tmp/run_42/logs/app_run42.log`
- **Copia conține eroarea de deadlock** – `file_contains`: fișierul `/tmp/run_42/logs/app_run42.log` conține `Deadlock detected`
- **Listarea arată fișierul copiat** – `stdout_contains`: ieșirea conține `app_run42.log`

#### linux-s1-c4 – Navigare doar cu căi relative

```bash
cd ../../var/log
pwd
cat ../../app/config.json
```

**De ce trece testele:**

- **pwd confirmă /var/log** – `stdout_regex`: ieșirea se potrivește cu expresia `(^|\n)/var/log(\n|$)`
- **Configurația a fost afișată** – `stdout_contains`: ieșirea conține `qa_ecommerce`
- **Ultima comandă a reușit** – `exit_code`: codul de ieșire al ultimei comenzi este `0`

#### linux-s1-c5 – Curățenie după o rulare veche

```bash
# Pregătire (nu modifica): artefactele rulării 41
mkdir -p /tmp/run_41/screenshots
touch /tmp/run_41/screenshots/login_fail.png
echo "Run 41: 12 passed, 1 failed (login)" > /tmp/run_41/summary.txt
mkdir -p /tmp/archive
mv /tmp/run_41/summary.txt /tmp/archive/summary_41.txt
rm -r /tmp/run_41
ls /tmp
```

**De ce trece testele:**

- **Rezumatul a fost arhivat** – `file_contains`: fișierul `/tmp/archive/summary_41.txt` conține `12 passed, 1 failed`
- **/tmp/run_41 nu mai există** – `file_not_exists`: calea NU mai există `/tmp/run_41`
- **Listarea arată folderul archive** – `stdout_contains`: ieșirea conține `archive`

### A.5 Exercițiile de reflexie (răspunsuri orientative)

- **Capitolul 3:** (a) `/var/log/nginx/` (sau `/var/log` în LMS), (b) `/etc/hosts`, (c) `/tmp`, (d) `/app` sau `/opt/<aplicație>` în container.
- **Capitolul 4:** din `/var/log`, căile `/app/users.csv` (absolută), `../../app/users.csv` și `../../../app/users.csv` (relative; la rădăcină, `..` rămâne tot `/`). Din `/home/qa-tester` funcționează la fel calea absolută și `../../app/users.csv`. Calea relativă depinde de punctul de plecare, iar cea absolută nu.
- **Capitolul 5:** `report_*.html` găsește cele 3 rapoarte HTML. `report_2026-12-0?.html` le găsește pe cele două cu dată. `report_[a-z]*.html` îl găsește doar pe `report_final.html`. `*` le găsește pe toate trei, dar nu și `.report_cache`.
- **Capitolul 6:** problemele sunt `$BUILD_DIR` fără ghilimele și spațiul dinaintea lui `*`. Comanda devine `rm -rf / *`, adică încearcă rădăcina (blocată de `--preserve-root`) și **tot conținutul directorului curent** (directorul tău personal). Varianta sigură: `rm -rf -- "${BUILD_DIR:?}"/*`.

### A.6 Misiunea practică – soluție de referință

```bash
# 1. Recunoaștere
whoami; hostname; pwd
cat /etc/os-release
# 2. Inventarul log-urilor
ls -lht /var/log
# 3. Structura rulării (data de azi în format AAAA-LL-ZZ)
RUN=/tmp/regression_$(date +%F)
mkdir -p "$RUN"/{logs,screenshots,reports,data}
# 4. Datele de test + copia de siguranță
cp /app/users.csv "$RUN/data/users_input.csv"
cp "$RUN/data/users_input.csv" "$RUN/data/users_input.csv.bak"
# 5. Configurarea și mediul
cp /app/config.json "$RUN/reports/"
echo "environment=staging port=8080" > "$RUN/reports/environment.txt"
# 6. Dovezile, cu datele originale păstrate
cp -p /var/log/app.log /var/log/nginx_access.log "$RUN/logs/"
# 7. Verificarea
ls -R "$RUN"
# 8. Curățarea sigură: rmdir refuză un director care nu e gol
rmdir "$RUN/screenshots"
```

Dacă versiunea terminalului din LMS pe care lucrezi nu suportă `$(date +%F)`, brace expansion sau variabile setate cu `NUME=valoare`, scrie căile complete (de exemplu `/tmp/regression_2026-12-05/logs`) și creează fiecare director cu câte o comandă `mkdir`.
