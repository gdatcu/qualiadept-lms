---
title: "Sesiunea 4: Permisiuni, Utilizatori și Securitate"
description: "Permisiuni Linux, utilizatori, grupuri, chmod simbolic și octal, umask, sudo, chei SSH și secrete .env pentru QA, cu 5 provocări interactive în terminal."
---

<script setup>
// linux-s4-c1
const linux_s4_c1_title = "Provocarea 1: Securizează cheia SSH a runner-ului"
const linux_s4_c1_description = "Creează directorul /home/qa-tester/.ssh (acces doar pentru proprietar: 700) și fișierul id_rsa în el (citire/scriere doar proprietar: 600). Verifică cu ls -la."
const linux_s4_c1_hint = "mkdir /home/qa-tester/.ssh && chmod 700 /home/qa-tester/.ssh; touch .../id_rsa && chmod 600 .../id_rsa."
const linux_s4_c1_initialCode = `# 1. Creează /home/qa-tester/.ssh cu permisiuni 700
# 2. Creează id_rsa în el cu permisiuni 600
# 3. Verifică: ls -la /home/qa-tester/.ssh
`
const linux_s4_c1_solution = `mkdir /home/qa-tester/.ssh
chmod 700 /home/qa-tester/.ssh
touch /home/qa-tester/.ssh/id_rsa
chmod 600 /home/qa-tester/.ssh/id_rsa
ls -la /home/qa-tester/.ssh
`
const linux_s4_c1_tests = [{"name": ".ssh are permisiunile 700", "type": "file_mode", "expected": "700", "expectedPath": "/home/qa-tester/.ssh"}, {"name": "id_rsa are permisiunile 600", "type": "file_mode", "expected": "600", "expectedPath": "/home/qa-tester/.ssh/id_rsa"}, {"name": "ls -la arată rw------- pentru id_rsa", "type": "stdout_regex", "expected": "-rw-------.*id_rsa"}]

// linux-s4-c2
const linux_s4_c2_title = "Provocarea 2: Scriptul de smoke care „nu pornește”"
const linux_s4_c2_description = "Scriptul /home/qa-tester/run_smoke.sh există, dar ./run_smoke.sh dă „Permission denied”. Rulează-l o dată ca să vezi eroarea, dă-i drept de execuție doar proprietarului (simbolic, u+x) și rulează-l din nou."
const linux_s4_c2_hint = "./run_smoke.sh; echo \"rc=$?\" arată 126. Apoi chmod u+x run_smoke.sh și ./run_smoke.sh. Rezultatul: 644 + u+x = 744."
const linux_s4_c2_initialCode = `# Pregătire (nu modifica): scriptul fără drept de execuție
cd /home/qa-tester
echo '#!/bin/bash' > run_smoke.sh
echo 'echo "SMOKE OK: 3/3 checks passed"' >> run_smoke.sh
chmod 644 run_smoke.sh
# 1. Rulează ./run_smoke.sh și afișează codul de ieșire (echo "rc=$?")
# 2. Dă drept de execuție doar proprietarului (notație simbolică)
# 3. Rulează din nou scriptul
`
const linux_s4_c2_solution = `# Pregătire (nu modifica): scriptul fără drept de execuție
cd /home/qa-tester
echo '#!/bin/bash' > run_smoke.sh
echo 'echo "SMOKE OK: 3/3 checks passed"' >> run_smoke.sh
chmod 644 run_smoke.sh
./run_smoke.sh; echo "rc=$?"
chmod u+x run_smoke.sh
./run_smoke.sh
`
const linux_s4_c2_tests = [{"name": "Prima rulare: Permission denied", "type": "stderr_contains", "expected": "Permission denied"}, {"name": "Codul de ieșire 126 a fost afișat", "type": "stdout_contains", "expected": "rc=126"}, {"name": "Scriptul are acum 744", "type": "file_mode", "expected": "744", "expectedPath": "/home/qa-tester/run_smoke.sh"}, {"name": "A doua rulare reușește", "type": "stdout_contains", "expected": "SMOKE OK"}]

// linux-s4-c3
const linux_s4_c3_title = "Provocarea 3: Configurația nu e pentru toată lumea"
const linux_s4_c3_description = "/app/config.json are 644 (oricine îl poate citi). Setează în octal: proprietarul citește/scrie, grupul doar citește, ceilalți nimic. Confirmă cu stat -c \"%a %A\"."
const linux_s4_c3_hint = "rw- = 4+2 = 6, r-- = 4, --- = 0 → chmod 640 /app/config.json; stat -c \"%a %A\" /app/config.json."
const linux_s4_c3_initialCode = `stat -c "%a %A" /app/config.json
# TODO: chmod în octal pentru rw-r----- și verifică din nou cu stat
`
const linux_s4_c3_solution = `stat -c "%a %A" /app/config.json
chmod 640 /app/config.json
stat -c "%a %A" /app/config.json
`
const linux_s4_c3_tests = [{"name": "config.json are 640", "type": "file_mode", "expected": "640", "expectedPath": "/app/config.json"}, {"name": "stat confirmă rw-r-----", "type": "stdout_contains", "expected": "640 -rw-r-----"}]

// linux-s4-c4
const linux_s4_c4_title = "Provocarea 4: Repară raportul 777 cu notația simbolică"
const linux_s4_c4_description = "Raportul /tmp/report.html a fost creat cu 777. Fără cifre: folosește o singură comandă chmod simbolică pentru u=rw, g=r, o= (nimic). Apoi fă la fel pentru /tmp/run_tests.sh, dar păstrând execuția pentru proprietar și grup (u=rwx,g=rx,o=). Afișează ambele cu stat -c \"%a %n\"."
const linux_s4_c4_hint = "chmod u=rw,g=r,o= /tmp/report.html și chmod u=rwx,g=rx,o= /tmp/run_tests.sh. Verifică: 640 și 750."
const linux_s4_c4_initialCode = `# Pregătire (nu modifica)
touch /tmp/report.html /tmp/run_tests.sh
chmod 777 /tmp/report.html /tmp/run_tests.sh
# TODO 1: report.html -> u=rw, g=r, o= (o singură comandă, fără cifre)
# TODO 2: run_tests.sh -> u=rwx, g=rx, o=
stat -c "%a %n" /tmp/report.html /tmp/run_tests.sh
`
const linux_s4_c4_solution = `# Pregătire (nu modifica)
touch /tmp/report.html /tmp/run_tests.sh
chmod 777 /tmp/report.html /tmp/run_tests.sh
chmod u=rw,g=r,o= /tmp/report.html
chmod u=rwx,g=rx,o= /tmp/run_tests.sh
stat -c "%a %n" /tmp/report.html /tmp/run_tests.sh
`
const linux_s4_c4_tests = [{"name": "report.html are 640", "type": "file_mode", "expected": "640", "expectedPath": "/tmp/report.html"}, {"name": "run_tests.sh are 750", "type": "file_mode", "expected": "750", "expectedPath": "/tmp/run_tests.sh"}, {"name": "stat afișează ambele valori", "type": "stdout_regex", "expected": "640 /tmp/report.html\\n750 /tmp/run_tests.sh"}]

// linux-s4-c5
const linux_s4_c5_title = "Provocarea 5: Kitul de deploy pentru pipeline"
const linux_s4_c5_description = "Pregătește /tmp/ci: directorul 700, fișierul de secrete /tmp/ci/.env.ci cu API_TOKEN=qa-demo-token și permisiuni 600, scriptul /tmp/ci/deploy.sh (afișează „DEPLOY staging”) cu permisiuni 750. La final rulează ./deploy.sh din /tmp/ci."
const linux_s4_c5_hint = "mkdir /tmp/ci && chmod 700 /tmp/ci; echo API_TOKEN=qa-demo-token > /tmp/ci/.env.ci && chmod 600 ...; echo 'echo \"DEPLOY staging\"' > /tmp/ci/deploy.sh && chmod 750 ...; cd /tmp/ci && ./deploy.sh."
const linux_s4_c5_initialCode = `# 1. /tmp/ci cu permisiuni 700
# 2. /tmp/ci/.env.ci cu API_TOKEN=qa-demo-token, permisiuni 600
# 3. /tmp/ci/deploy.sh care afișează DEPLOY staging, permisiuni 750
# 4. cd /tmp/ci și rulează ./deploy.sh
`
const linux_s4_c5_solution = `mkdir /tmp/ci
chmod 700 /tmp/ci
echo API_TOKEN=qa-demo-token > /tmp/ci/.env.ci
chmod 600 /tmp/ci/.env.ci
echo '#!/bin/bash' > /tmp/ci/deploy.sh
echo 'echo "DEPLOY staging"' >> /tmp/ci/deploy.sh
chmod 750 /tmp/ci/deploy.sh
cd /tmp/ci
./deploy.sh
`
const linux_s4_c5_tests = [{"name": "/tmp/ci are 700", "type": "file_mode", "expected": "700", "expectedPath": "/tmp/ci"}, {"name": ".env.ci are 600", "type": "file_mode", "expected": "600", "expectedPath": "/tmp/ci/.env.ci"}, {"name": ".env.ci conține token-ul", "type": "file_contains", "expected": "API_TOKEN=qa-demo-token", "expectedPath": "/tmp/ci/.env.ci"}, {"name": "deploy.sh are 750", "type": "file_mode", "expected": "750", "expectedPath": "/tmp/ci/deploy.sh"}, {"name": "Deploy-ul a rulat", "type": "stdout_contains", "expected": "DEPLOY staging"}]
</script>

# **Sesiunea 4: Permisiuni, Utilizatori și Securitate**

<CourseProgress :total="6" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/linux-for-testing/session-4.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/linux-for-testing/session-4-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă scripturile sesiunii (ZIP)</a>
</div>


Până acum ai citit, ai căutat și ai transformat fișiere fără să te întrebi **cine** are voie să facă asta. Pe laptopul tău ești singurul utilizator. Pe un server de test, pe un runner de CI sau într-un container, fiecare fișier are un **proprietar**, un **grup** și reguli stricte despre cine îl poate citi, modifica sau executa. Când regulile sunt prea stricte, scriptul de test dă **`Permission denied`** și pipeline-ul pică. Când sunt prea largi, cheile de acces și parolele de staging ajung la oricine. În această sesiune înveți să citești și să scrii aceste reguli ca un tester: ca să repari rapid un job picat și ca să găsești o problemă de securitate înainte să o găsească altcineva.

**La finalul acestei sesiuni vei putea:**

- să explici modelul de securitate Unix: **utilizatori**, **grupuri** și **ceilalți** (*user, group, others*), plus utilizatorul special **root**;
- să afli cine ești și din ce grupuri faci parte cu `whoami`, `id` și `groups` și să citești `/etc/passwd` și `/etc/group`;
- să decodezi orice rând `ls -l` (tipul, cele trei triplete `rwx`, proprietarul, grupul) și să știi ce înseamnă `r`, `w`, `x` pentru un **fișier** și pentru un **director**;
- să schimbi permisiunile cu `chmod` în notație **simbolică** (`u+x`, `go-w`, `u=rw,g=r,o=`) și **octală** (`755`, `644`, `600`, `640`, `700`);
- să diagnostichezi un **`Permission denied`** la rularea unui script de test (codul 126) și să-l deosebești de `command not found` (127) și de un shebang stricat;
- să explici ce face **`umask`** și de ce fișierele noi apar cu `644`;
- să înțelegi `chown` și `chgrp`, bitul **setgid** pe directoare comune și bitul **sticky** de pe `/tmp`;
- să aplici **principiul privilegiului minim**: de ce nu rulezi teste ca `root`, ce face `sudo` și de ce un container de test ar trebui să ruleze cu un utilizator obișnuit;
- să securizezi **cheile SSH** (`700` / `600`) și **fișierele cu secrete** (`.env`) și să auditezi automat permisiunile unui runner.

> 💡 Știai că? Toate comenzile marcate cu un prompt `qa-tester@ubuntu` au fost **rulate pe bash real** (GNU Bash 5.2.21, GNU coreutils), cu un **utilizator obișnuit, fără drepturi de root**, într-un laborator care reproduce fișierele terminalului din LMS plus câteva fișiere noi (`/app/.env`, `/app/smoke_test.sh`, o cheie SSH demonstrativă în `~/.ssh`). Utilizatorul real al laboratorului se numea `wandbox` (uid 999); în ieșiri l-am afișat ca `qa-tester`, ca în LMS. Comenzile care cer drepturi de administrator (`sudo`, `useradd`, schimbarea proprietarului către alt utilizator) apar ca **exemple ilustrative**, marcate „verificat static” (comparate cu paginile de manual oficiale, man7.org și manpages.ubuntu.com).

## **Capitolul 1: Utilizatori, grupuri și „cine ești” 👤**

**🧠 Perspectivă**

În IT Masterclass (Sesiunea 4) ai văzut că sistemul de operare decide cine are acces la ce. Unix a fost conceput de la început ca un sistem **multi-utilizator**: zeci de oameni lucrau pe același calculator, prin terminale diferite. Fiecare avea nevoie de fișierele lui, protejate de ceilalți. Modelul inventat atunci, la Bell Labs, a rămas aproape neschimbat. Îl folosește fiecare server Linux, fiecare container Docker și fiecare runner de CI pe care rulezi teste.

### 1.1 Trei comenzi care îți spun cine ești

Primul lucru pe care îl faci când intri pe o mașină necunoscută (un server de staging, un container care pică, un runner de CI) este să afli **cu ce identitate rulezi**:

```console
qa-tester@ubuntu:~$ whoami
qa-tester
qa-tester@ubuntu:~$ id
uid=999(qa-tester) gid=999(qa-tester) groups=999(qa-tester)
qa-tester@ubuntu:~$ groups
qa-tester
qa-tester@ubuntu:~$ echo $HOME
/home/qa-tester
```

- `whoami` afișează doar **numele** utilizatorului curent.
- `id` afișează **identitatea completă**: `uid` (*user ID*, numărul utilizatorului), `gid` (grupul principal) și `groups` (toate grupurile din care faci parte). Pentru nucleul Linux contează **numerele**, nu numele: `999` este utilizatorul, `qa-tester` e doar eticheta lui.
- `groups` afișează numai numele grupurilor.
- `$HOME` este directorul personal, locul unde ai voie să scrii orice.

![Fig. 1 — Modelul de securitate Unix: proprietar, grup și ceilalți](/images/sessions/linux-for-testing/lx_s4/fig01_multiuser.png)

*Fig. 1 — Modelul de securitate Unix: proprietar, grup și ceilalți:*

- Fiecare fișier are **un proprietar** (un utilizator) și **un grup**.
- Pentru fiecare fișier există trei seturi de reguli: pentru **proprietar** (*user*, `u`), pentru membrii **grupului** (*group*, `g`) și pentru **toți ceilalți** (*others*, `o`).
- Când un proces încearcă să deschidă un fișier, nucleul verifică **o singură** categorie: dacă ești proprietarul, se aplică regulile proprietarului; altfel, dacă ești în grup, cele ale grupului; altfel, cele pentru ceilalți.
- **root** (uid 0) este excepția: nucleul îi permite aproape orice, indiferent de reguli.
- **Concluzia:** întrebarea „pot citi fișierul ăsta?” are întotdeauna trei răspunsuri posibile. Află întâi în ce categorie ești.

### 1.2 `/etc/passwd`: lista utilizatorilor

Utilizatorii sistemului sunt descriși în fișierul text `/etc/passwd`. În ciuda numelui, **nu conține parole** (vezi secțiunea 7.1). Fiecare rând este un utilizator, cu câmpuri separate prin `:`. Recunoști instrumentele din Sesiunea 3:

```console
qa-tester@ubuntu:~$ grep -E '^(root|daemon|nobody):' /etc/passwd
root:x:0:0:root:/root:/bin/bash
daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin
nobody:x:65534:65534:nobody:/nonexistent:/usr/sbin/nologin
qa-tester@ubuntu:~$ grep "^$(whoami):" /etc/passwd
qa-tester:x:999:999::/home/qa-tester:/bin/sh
qa-tester@ubuntu:~$ cut -d: -f1,3,6,7 /etc/passwd | head -n 4
root:0:/root:/bin/bash
daemon:1:/usr/sbin:/usr/sbin/nologin
bin:2:/bin:/usr/sbin/nologin
sys:3:/dev:/usr/sbin/nologin
```

![Fig. 2 — Anatomia unui rând din /etc/passwd](/images/sessions/linux-for-testing/lx_s4/fig02_passwd_line.png)

*Fig. 2 — Anatomia unui rând din `/etc/passwd`:*

- **Câmpul 1** este numele de utilizator (`root`, `daemon`, `qa-tester`).
- **Câmpul 2** este `x`: parola nu se mai ține aici, ci în `/etc/shadow`, care nu poate fi citit de utilizatorii obișnuiți.
- **Câmpurile 3 și 4** sunt `uid` și `gid`. `0` înseamnă root. Utilizatorii de sistem au numere mici, iar oamenii primesc de obicei de la 1000 în sus.
- **Câmpul 6** este directorul personal, iar **câmpul 7** este shell-ul de login. `/usr/sbin/nologin` înseamnă „cont de serviciu, nimeni nu se poate autentifica interactiv cu el”.
- **Concluzia:** `cut -d: -f1,3,6,7 /etc/passwd` îți dă într-o secundă harta utilizatorilor unei mașini.

Pe orice server vei găsi, pe lângă oameni, **utilizatori de serviciu**: `www-data` (serverul web), `postgres` (baza de date), `nobody` (identitatea „fără drepturi”). Aplicațiile pe care le testezi rulează sub astfel de conturi, iar multe bug-uri de mediu vin de aici: aplicația rulează ca `www-data`, dar fișierul de configurare aparține lui `root` și are `600`.

```console
qa-tester@ubuntu:~$ id root
uid=0(root) gid=0(root) groups=0(root)
qa-tester@ubuntu:~$ id -u
999
qa-tester@ubuntu:~$ id -un
qa-tester
qa-tester@ubuntu:~$ wc -l < /etc/passwd
20
```

`root` are întotdeauna `uid=0`. `id -u` afișează doar numărul tău, iar `id -un` doar numele. Ambele sunt utile în scripturi, de exemplu pentru a refuza rularea ca root (Capitolul 7).

### 1.3 Grupuri: cum dai acces unei echipe

Un grup este o listă de utilizatori care primesc **împreună** aceleași drepturi. Grupurile sunt descrise în `/etc/group`:

```console
qa-tester@ubuntu:~$ grep -E '^(root|sudo|adm):' /etc/group
root:x:0:
adm:x:4:ubuntu
sudo:x:27:ubuntu
qa-tester@ubuntu:~$ id -Gn
qa-tester
```

Rândul `sudo:x:27:ubuntu` spune că grupul `sudo` are gid 27 și un singur membru, `ubuntu`. Pe Ubuntu, membrii grupului `sudo` pot rula comenzi ca administrator. `adm` dă acces de citire la log-urile de sistem din `/var/log`. Utilizatorul nostru de laborator face parte doar din propriul grup, deci nu poate face nimic din toate acestea.

Adăugarea unui utilizator într-un grup cere drepturi de administrator. Exemplul de mai jos este **ilustrativ**:

```text
qa-tester@ubuntu:~$ sudo usermod -aG docker qa-tester     # adaugă (-a) grupul docker la grupurile (-G) existente
qa-tester@ubuntu:~$ id -Gn                                 # efectul apare abia la o sesiune nouă
qa-tester
qa-tester@ubuntu:~$ newgrp docker                          # sau te deconectezi și te conectezi din nou
qa-tester@ubuntu:~$ id -Gn
docker qa-tester
```

> 💡 Știai că? Exemplul de mai sus este **verificat static** după `man usermod` și `man newgrp`. Capcana clasică este `usermod -G docker` **fără** `-a`: comanda **înlocuiește** toate grupurile utilizatorului cu `docker`, iar utilizatorul își pierde, de exemplu, accesul la `sudo`. A doua capcană: grupurile noi nu se aplică în sesiunea deja deschisă, deci „am adăugat utilizatorul în grup, dar tot `Permission denied`” e de cele mai multe ori o problemă de re-autentificare, nu de configurare.

#### 💡 Analogia QualiAdept: „Clădirea de birouri cu legitimații”

Gândește-te la un sediu de firmă. Fiecare angajat are o **legitimație** (uid). Pe legitimație scrie și **departamentul** (grupurile). Fiecare ușă are un cititor care face o singură verificare: „ești titularul biroului? ești din departamentul care are acces? dacă nu, ce au voie vizitatorii?”. Biroul tău se deschide doar pentru tine, sala de ședințe a echipei QA pentru tot departamentul, holul pentru oricine. Iar paznicul clădirii (root) are o **cheie universală** care deschide orice ușă. Tocmai de aceea nu i-o dai oricui.

---

#### 🕵️ Ochiul de Tester: „pe laptopul meu merge” poate fi o problemă de identitate

Un test care trece local și pică pe runner poate să nu aibă nicio legătură cu codul: local rulezi ca tine (cu acces la tot `$HOME`), pe runner rulezi ca un utilizator de serviciu (`runner`, `jenkins`, `gitlab-runner`) sau, în containere, chiar ca `root`. Primul rând din orice investigație de mediu ar trebui să fie `id`. Pune-l la începutul scripturilor de test din CI. Costă o linie și îți economisește o oră.

---

#### ⌨️ Terminal QualiAdept: identitatea ta

În terminalul din LMS (sau pe orice Linux):

1. Afișează-ți numele, uid-ul și grupurile.
2. Afișează numele tuturor utilizatorilor care au shell-ul `/usr/sbin/nologin` (indiciu: `grep` pe câmpul 7 sau `awk -F:`).
3. Câți utilizatori are mașina? (indiciu: `wc -l`)

Soluțiile sunt în Anexă (Exercițiul 4.1).

#### 🧪 Exercițiu de reflexie

Aplicația pe care o testezi probabil are și ea **utilizatori și roluri** (admin, editor, vizitator). Ce teste de autorizare scrii pentru ea: un utilizator „vizitator” care încearcă o acțiune de admin, un utilizator care încearcă să citească datele altuia? Modelul Unix proprietar/grup/ceilalți este, de fapt, cel mai vechi exemplu de **control al accesului pe bază de roluri** pe care îl vei testa vreodată.

## **Capitolul 2: Citirea permisiunilor: `ls -l` decodat 🔍**

**🧠 Perspectivă**

În Sesiunea 1 ai folosit `ls -l` și ai trecut repede peste primele zece caractere ale fiecărui rând, cele care arată ca un cod secret: `-rw-r--r--`, `drwxr-xr-x`. În acest capitol învățăm să le citim fluent. Odată ce le citești, un `Permission denied` nu mai e un mister: te uiți la rândul `ls -l` și vezi imediat cine nu are voie și ce anume.

### 2.1 Cele zece caractere

Iată directorul aplicației din laborator, în format lung:

```console
qa-tester@ubuntu:~$ ls -l /app
total 24
-rw-r--r-- 1 qa-tester qa-tester  162 Dec  5 09:00 config.json
drwxr-xr-x 2 qa-tester qa-tester 4096 Dec  5 09:00 reports
-rwxr-xr-x 1 qa-tester qa-tester  574 Dec  5 09:00 run_tests.sh
-rw-r--r-- 1 qa-tester qa-tester  221 Dec  5 09:00 smoke_test.sh
-rw-r--r-- 1 qa-tester qa-tester  801 Dec  5 09:00 test_results.csv
-rw-r--r-- 1 qa-tester qa-tester  205 Dec  5 09:00 users.csv
qa-tester@ubuntu:~$ ls -la /app
total 36
drwxr-xr-x 3 qa-tester qa-tester 4096 Dec  5 09:00 .
drwxr-xr-x 7 qa-tester qa-tester 4096 Dec  5 09:00 ..
-rw-r--r-- 1 qa-tester qa-tester   93 Dec  5 09:00 .env
-rw-r--r-- 1 qa-tester qa-tester  162 Dec  5 09:00 config.json
drwxr-xr-x 2 qa-tester qa-tester 4096 Dec  5 09:00 reports
-rwxr-xr-x 1 qa-tester qa-tester  574 Dec  5 09:00 run_tests.sh
-rw-r--r-- 1 qa-tester qa-tester  221 Dec  5 09:00 smoke_test.sh
-rw-r--r-- 1 qa-tester qa-tester  801 Dec  5 09:00 test_results.csv
-rw-r--r-- 1 qa-tester qa-tester  205 Dec  5 09:00 users.csv
qa-tester@ubuntu:~$ ls -ld /app /tmp ~/.ssh
drwxr-xr-x 3 qa-tester qa-tester 4096 Dec  5 09:00 /app
drwxr-xr-x 2 qa-tester qa-tester 4096 Dec  5 09:00 /home/qa-tester/.ssh
drwxrwxrwt 2 qa-tester qa-tester 4096 Dec  5 09:00 /tmp
```

![Fig. 3 — Anatomia unui rând ls -l: tipul, cele trei triplete rwx, proprietarul și grupul](/images/sessions/linux-for-testing/lx_s4/fig03_ls_l_anatomy.png)

*Fig. 3 — Anatomia unui rând `ls -l`: tipul, cele trei triplete `rwx`, proprietarul și grupul:*

- **Caracterul 1** este **tipul**: `-` fișier obișnuit, `d` director, `l` legătură simbolică.
- **Caracterele 2–4** sunt drepturile **proprietarului** (`u`), **5–7** ale **grupului** (`g`), **8–10** ale **celorlalți** (`o`).
- În fiecare triplet, pozițiile sunt mereu în aceeași ordine: `r` (*read*, citire), `w` (*write*, scriere), `x` (*execute*, execuție). O liniuță `-` înseamnă „lipsește”.
- Urmează numărul de legături, **proprietarul** (`qa-tester`) și **grupul** (`qa-tester`), dimensiunea, data și numele.
- **Concluzia:** `-rwxr-xr-x ... run_tests.sh` se citește „fișier; proprietarul poate citi, scrie și executa; grupul și ceilalți pot citi și executa”.

Câteva observații despre listarea de mai sus:

- `run_tests.sh` are `x`, iar `smoke_test.sh` **nu are**. Al doilea nu poate fi rulat direct (Capitolul 4).
- `.env` (fișierul cu parolele de staging) are `-rw-r--r--`: **oricine** de pe mașină îl poate citi. Este exact tipul de problemă pe care o vom repara în Capitolul 8.
- Directorul `/tmp` are `drwxrwxrwt`: toată lumea poate scrie, iar `t`-ul de la final este bitul **sticky** (Capitolul 6).

Pentru scripturi și verificări automate, `stat` dă aceleași informații într-un format pe care îl alegi tu:

```console
qa-tester@ubuntu:~$ stat -c '%A %a %U:%G %n' /app/* /app/.env
-rw-r--r-- 644 qa-tester:qa-tester /app/config.json
drwxr-xr-x 755 qa-tester:qa-tester /app/reports
-rwxr-xr-x 755 qa-tester:qa-tester /app/run_tests.sh
-rw-r--r-- 644 qa-tester:qa-tester /app/smoke_test.sh
-rw-r--r-- 644 qa-tester:qa-tester /app/test_results.csv
-rw-r--r-- 644 qa-tester:qa-tester /app/users.csv
-rw-r--r-- 644 qa-tester:qa-tester /app/.env
qa-tester@ubuntu:~$ stat ~/.ssh/id_ed25519
  File: /home/qa-tester/.ssh/id_ed25519
  Size: 141       	Blocks: 8          IO Block: 4096   regular file
Device: 253,2	Inode: 12667190    Links: 1
Access: (0644/-rw-r--r--)  Uid: (  999/ qa-tester)   Gid: (  999/ qa-tester)
Access: 2026-12-05 09:00:00.000000000 +0000
Modify: 2026-12-05 09:00:00.000000000 +0000
Change: 2026-12-05 14:37:55.029411648 +0000
 Birth: 2026-12-05 14:37:54.814406853 +0000
```

`stat -c '%A %a %U:%G %n'` afișează permisiunile simbolic (`%A`), în octal (`%a`, vezi Capitolul 3), proprietarul și grupul, apoi numele. Este forma ideală pentru un test: `[ "$(stat -c %a /app/.env)" = 600 ]`. Fără `-c`, `stat` afișează fișa completă, inclusiv rândul `Access: (0644/-rw-r--r--)`. Cheia SSH privată are `0644`, iar în Capitolul 8 vei vedea de ce clientul SSH ar refuza-o.

### 2.2 `r`, `w`, `x` pentru fișiere

Pentru un **fișier**, cele trei drepturi înseamnă exact ce sugerează numele. Nu trebuie să ne credem pe cuvânt: le testăm pe rând, pe un fișier pe care îl controlăm.

```console
qa-tester@ubuntu:~$ echo 'date de test' > /tmp/note.txt
qa-tester@ubuntu:~$ chmod 000 /tmp/note.txt
qa-tester@ubuntu:~$ ls -l /tmp/note.txt
---------- 1 qa-tester qa-tester 13 Dec  5 14:38 /tmp/note.txt
qa-tester@ubuntu:~$ cat /tmp/note.txt
cat: /tmp/note.txt: Permission denied
qa-tester@ubuntu:~$ chmod 400 /tmp/note.txt
qa-tester@ubuntu:~$ cat /tmp/note.txt
date de test
qa-tester@ubuntu:~$ echo 'rând nou' >> /tmp/note.txt
bash: /tmp/note.txt: Permission denied
qa-tester@ubuntu:~$ chmod 600 /tmp/note.txt
qa-tester@ubuntu:~$ echo 'rând nou' >> /tmp/note.txt
qa-tester@ubuntu:~$ cat /tmp/note.txt
date de test
rând nou
```

1. Cu `000`, nici proprietarul nu poate citi: `cat` dă `Permission denied`. Dacă ar fi rulat ca **root**, `cat` ar fi reușit (Capitolul 7).
2. Cu `400` (doar `r` pentru proprietar), citirea merge, dar adăugarea unui rând cu `>>` e refuzată de shell.
3. Cu `600` (`rw-`), merg amândouă.

### 2.3 `r`, `w`, `x` pentru directoare: aici se încurcă toată lumea

Un **director** este, pentru Unix, o listă de nume. De aceea cele trei drepturi au alt înțeles:

![Fig. 4 — Ce înseamnă r, w și x pentru un fișier și pentru un director](/images/sessions/linux-for-testing/lx_s4/fig04_rwx_file_vs_dir.png)

*Fig. 4 — Ce înseamnă `r`, `w` și `x` pentru un fișier și pentru un director:*

- `r` pe director = poți **lista numele** din el (`ls`).
- `w` pe director = poți **crea, șterge și redenumi** intrări în el. Atenție: dreptul de a șterge un fișier vine de la **director**, nu de la fișier.
- `x` pe director = poți **intra** în el (`cd`) și poți **ajunge** la fișierele din el, dacă le știi numele.
- Fără `x`, `r` aproape că nu folosește: vezi numele, dar nu poți deschide nimic.
- **Concluzia:** pentru a citi `/tmp/reports/run1.txt` ai nevoie de `x` pe **fiecare** director din cale **și** de `r` pe fișier.

Să verificăm, pas cu pas:

```console
qa-tester@ubuntu:~$ chmod 644 /tmp/reports
qa-tester@ubuntu:~$ ls -ld /tmp/reports
drw-r--r-- 2 qa-tester qa-tester 4096 Dec  5 14:38 /tmp/reports
qa-tester@ubuntu:~$ ls /tmp/reports
run1.txt
qa-tester@ubuntu:~$ cat /tmp/reports/run1.txt
cat: /tmp/reports/run1.txt: Permission denied
qa-tester@ubuntu:~$ cd /tmp/reports
bash: cd: /tmp/reports: Permission denied
qa-tester@ubuntu:~$ chmod 311 /tmp/reports
qa-tester@ubuntu:~$ ls /tmp/reports
ls: cannot open directory '/tmp/reports': Permission denied
qa-tester@ubuntu:~$ cat /tmp/reports/run1.txt
PASSED 14/15
qa-tester@ubuntu:~$ chmod 555 /tmp/reports
qa-tester@ubuntu:~$ touch /tmp/reports/run2.txt
touch: cannot touch '/tmp/reports/run2.txt': Permission denied
qa-tester@ubuntu:~$ rm /tmp/reports/run1.txt
rm: cannot remove '/tmp/reports/run1.txt': Permission denied
qa-tester@ubuntu:~$ chmod 755 /tmp/reports
qa-tester@ubuntu:~$ touch /tmp/reports/run2.txt
qa-tester@ubuntu:~$ ls -l /tmp/reports
total 4
-rw-r--r-- 1 qa-tester qa-tester 13 Dec  5 14:38 run1.txt
-rw-r--r-- 1 qa-tester qa-tester  0 Dec  5 14:38 run2.txt
```

- Cu `644` (`rw-` fără `x`), `ls` încă vede numele `run1.txt`, dar `cat` și `cd` sunt refuzate: lipsește dreptul de a „trece” prin director.
- Cu `311` (`-wx` pentru proprietar), `ls` e refuzat (lipsește `r`), dar `cat` pe un nume cunoscut **merge**. Directorul e „orb”, dar nu încuiat.
- Cu `555` (`r-x`), poți citi tot, dar **nu poți crea și nici șterge** fișiere: `touch` și `rm` sunt refuzate, deși fișierul `run1.txt` în sine are `rw-`.
- Cu `755`, totul revine la normal.

| Drept | Pe un fișier | Pe un director |
|---|---|---|
| `r` | citești conținutul (`cat`, `less`) | listezi numele (`ls`) |
| `w` | modifici conținutul (`>`, `>>`, editor) | creezi, ștergi, redenumești intrări (`touch`, `rm`, `mv`) |
| `x` | rulezi fișierul ca program (`./script.sh`) | intri (`cd`) și accesezi fișierele din el |

#### 💡 Analogia QualiAdept: „Arhiva cu dosare”

Un director este un **dulap de arhivă**, iar fișierele sunt **dosarele** din el. `r` pe dulap înseamnă că poți citi etichetele de pe sertare, `x` înseamnă că ai cheia ușii dulapului, iar `w` înseamnă că ai voie să pui sau să scoți dosare. Dreptul `r` de pe un **dosar** îți permite să-l citești, odată ce ai ajuns la el. De aceea poți avea voie să citești un dosar, dar să nu ajungi niciodată la el (fără cheia dulapului), și poți arunca un dosar pe care nu-l poți citi (dacă ai drept de scriere în dulap).

---

#### 🕵️ Ochiul de Tester: „Permission denied” are întotdeauna o cale

Când un test dă `Permission denied` pe `/srv/data/fixtures/users.csv`, nu te uita doar la fișier. Verifică **fiecare** director din cale: `ls -ld /srv /srv/data /srv/data/fixtures` și apoi `ls -l` pe fișier. Comanda `namei -l /srv/data/fixtures/users.csv` (din pachetul `util-linux`) afișează toată calea cu permisiunile fiecărui nivel, într-un singur pas. Un director intermediar fără `x` pentru utilizatorul de CI e o cauză foarte frecventă și foarte greu de ghicit.

---

#### ⌨️ Terminal QualiAdept: citește, apoi verifică

1. Fără să rulezi nimic, citește permisiunile: `-rwxr-x---`, `drwx------`, `-rw-rw-r--`. Cine poate face ce?
2. Verifică în terminal: `ls -l /app` și `ls -ld /tmp`. Ce fișier din `/app` poate fi rulat direct?
3. Creează `/tmp/demo.txt`, scoate-i toate drepturile cu `chmod 000`, încearcă `cat`, apoi redă-i drepturile cu `chmod 644`.

Soluțiile sunt în Anexă (Exercițiul 4.2).

## **Capitolul 3: `chmod`: notația simbolică și cea octală 🔢**

**🧠 Perspectivă**

`chmod` (*change mode*) este comanda care schimbă permisiunile. Are două „limbi”: notația **simbolică** (`u+x`, `go-w`), care descrie o **modificare**, și notația **octală** (`755`, `600`), care descrie **starea finală completă**. Le vei întâlni pe amândouă în documentații, în Dockerfile-uri și în scripturile de CI. Un tester trebuie să le citească pe amândouă și să știe când e mai sigură una sau alta.

### 3.1 Notația simbolică: cine, ce operație, ce drept

![Fig. 5 — Anatomia notației simbolice chmod u+x, go-w, u=rw,g=r,o=](/images/sessions/linux-for-testing/lx_s4/fig05_symbolic.png)

*Fig. 5 — Anatomia notației simbolice `chmod u+x`, `go-w`, `u=rw,g=r,o=`:*

- **Cine:** `u` (proprietarul), `g` (grupul), `o` (ceilalți), `a` (toți = `ugo`).
- **Operația:** `+` adaugă, `-` scoate, `=` setează exact (tot ce nu e scris dispare).
- **Dreptul:** `r`, `w`, `x` (și `X`, `s`, `t`, vezi mai jos).
- Mai multe modificări se separă prin **virgulă, fără spații**: `u+x,g-w`.
- **Concluzia:** notația simbolică este ideală când vrei să schimbi **un singur lucru** și să lași restul neatins.

```console
qa-tester@ubuntu:~$ ls -l /tmp/run_api.sh
-rw-r--r-- 1 qa-tester qa-tester 0 Dec  5 14:38 /tmp/run_api.sh
qa-tester@ubuntu:~$ chmod u+x /tmp/run_api.sh
qa-tester@ubuntu:~$ ls -l /tmp/run_api.sh
-rwxr--r-- 1 qa-tester qa-tester 0 Dec  5 14:38 /tmp/run_api.sh
qa-tester@ubuntu:~$ chmod g+w,o-r /tmp/run_api.sh
qa-tester@ubuntu:~$ ls -l /tmp/run_api.sh
-rwxrw---- 1 qa-tester qa-tester 0 Dec  5 14:38 /tmp/run_api.sh
qa-tester@ubuntu:~$ chmod a=r /tmp/run_api.sh
qa-tester@ubuntu:~$ ls -l /tmp/run_api.sh
-r--r--r-- 1 qa-tester qa-tester 0 Dec  5 14:38 /tmp/run_api.sh
qa-tester@ubuntu:~$ chmod u=rwx,go=rx /tmp/run_api.sh
qa-tester@ubuntu:~$ ls -l /tmp/run_api.sh
-rwxr-xr-x 1 qa-tester qa-tester 0 Dec  5 14:38 /tmp/run_api.sh
```

Observă diferența dintre `+`/`-` și `=`: `chmod a=r` a șters **toate** celelalte drepturi, inclusiv `x`-ul proprietarului. `chmod u=rwx,go=rx` a fixat apoi exact starea dorită, indiferent ce era înainte.

### 3.2 Notația octală: o cifră pentru fiecare categorie

În notația octală, fiecare drept are o valoare, iar valorile se **adună** pentru fiecare categorie:

![Fig. 6 — Matematica notației octale: r=4, w=2, x=1](/images/sessions/linux-for-testing/lx_s4/fig06_octal_math.png)

*Fig. 6 — Matematica notației octale: `r=4`, `w=2`, `x=1`:*

- `r` = **4**, `w` = **2**, `x` = **1**, lipsă = **0**.
- Pentru fiecare triplet aduni: `rwx` = 4+2+1 = **7**, `r-x` = 4+1 = **5**, `rw-` = 4+2 = **6**, `r--` = **4**, `---` = **0**.
- Cele trei cifre sunt, în ordine, **proprietarul**, **grupul** și **ceilalți**: `755` = `rwx` `r-x` `r-x`.
- Cifrele merg de la 0 la 7, de aceea notația se numește **octală** (baza 8).
- **Concluzia:** notația octală descrie **toată** starea dintr-o dată. E ideală în scripturi și Dockerfile-uri, unde vrei un rezultat garantat, indiferent de starea anterioară.

```console
qa-tester@ubuntu:~$ chmod 755 /app/run_tests.sh
qa-tester@ubuntu:~$ chmod 644 /app/config.json
qa-tester@ubuntu:~$ chmod 600 /app/.env
qa-tester@ubuntu:~$ chmod 640 /app/users.csv
qa-tester@ubuntu:~$ stat -c '%a %A %n' /app/run_tests.sh /app/config.json /app/.env /app/users.csv
755 -rwxr-xr-x /app/run_tests.sh
644 -rw-r--r-- /app/config.json
600 -rw------- /app/.env
640 -rw-r----- /app/users.csv
```

### 3.3 Modurile pe care le vei folosi 95% din timp

![Fig. 7 — Cele mai folosite moduri: 755, 644, 600, 700, 640, 750 și anti-patternul 777](/images/sessions/linux-for-testing/lx_s4/fig07_common_modes.png)

*Fig. 7 — Cele mai folosite moduri: `755`, `644`, `600`, `700`, `640`, `750` și anti-patternul `777`:*

- **755** pentru scripturi și programe care trebuie rulate de oricine, și pentru directoare obișnuite.
- **644** pentru fișiere obișnuite: configurări publice, date de test, rapoarte.
- **600** pentru **secrete**: chei SSH private, fișiere `.env`, tokenuri.
- **700** pentru directoare private: `~/.ssh`, directoare de lucru cu date sensibile.
- **640** și **750** când o echipă (grupul) trebuie să citească sau să ruleze, dar restul lumii nu.
- **777** aproape niciodată. Înseamnă „oricine poate modifica orice”, inclusiv scriptul pe care îl rulează CI-ul.
- **Concluzia:** dacă nu știi ce mod să alegi, începe de la cel mai strict care funcționează și deschide doar cât e nevoie.

| Mod | Simbolic | Unde îl folosești în QA |
|---|---|---|
| `755` | `rwxr-xr-x` | scripturi de test (`run_tests.sh`), directoare de proiect |
| `750` | `rwxr-x---` | scripturi de deploy rulate doar de echipă |
| `700` | `rwx------` | `~/.ssh`, directoare cu secrete ale runner-ului |
| `644` | `rw-r--r--` | fișiere de date, configurări fără secrete, rapoarte |
| `640` | `rw-r-----` | configurări cu date interne, citite de grupul aplicației |
| `600` | `rw-------` | chei private, `.env`, `credentials.json` |
| `400` | `r--------` | secrete care nu trebuie modificate nici de proprietar (de exemplu chei `.pem` în cloud) |
| `777` | `rwxrwxrwx` | **evită**: semn că cineva a „reparat” un `Permission denied` fără să-l înțeleagă |

### 3.4 `-v`, `-c` și `-R`: vezi ce schimbi și ai grijă cu recursivitatea

```console
qa-tester@ubuntu:~$ chmod -v 750 /app/run_tests.sh
mode of '/app/run_tests.sh' changed from 0755 (rwxr-xr-x) to 0750 (rwxr-x---)
qa-tester@ubuntu:~$ chmod -c 750 /app/run_tests.sh
qa-tester@ubuntu:~$ chmod -c 755 /app/run_tests.sh
mode of '/app/run_tests.sh' changed from 0750 (rwxr-x---) to 0755 (rwxr-xr-x)
```

`-v` (*verbose*) raportează fiecare fișier, `-c` (*changes*) doar fișierele care s-au **schimbat** cu adevărat. A doua comandă nu a afișat nimic, pentru că fișierul avea deja `750`. Într-un script de pregătire a mediului, `-c` îți arată exact ce a corectat.

Cu `-R`, `chmod` se aplică **recursiv** pe un director și pe tot ce e în el. Aici apare o capcană: un `chmod -R 755` face executabile și fișierele de date, iar un `chmod -R 644` face directoarele de netraversat (fără `x`). Soluția este `X` (mare), care adaugă `x` **doar** directoarelor și fișierelor care erau deja executabile:

```console
qa-tester@ubuntu:~$ find /tmp/proj -printf '%m %y %p\n'
755 d /tmp/proj
700 f /tmp/proj/run.sh
755 d /tmp/proj/data
600 f /tmp/proj/data/users.csv
755 d /tmp/proj/src
644 f /tmp/proj/src/test_api.py
qa-tester@ubuntu:~$ chmod -R u=rwX,go=rX /tmp/proj
qa-tester@ubuntu:~$ find /tmp/proj -printf '%m %y %p\n'
755 d /tmp/proj
755 f /tmp/proj/run.sh
755 d /tmp/proj/data
644 f /tmp/proj/data/users.csv
755 d /tmp/proj/src
644 f /tmp/proj/src/test_api.py
```

`find -printf '%m %y %p\n'` afișează modul octal (`%m`), tipul (`%y`: `d` director, `f` fișier) și calea. După `chmod -R u=rwX,go=rX`, directoarele au `755`, scriptul (care avea deja `x`) a primit `755`, iar fișierele de date au ajuns la `644`, nu la un `755` absurd. Observă și efectul secundar: `users.csv` avea `600` și a devenit lizibil pentru toți. Un `chmod -R` aplicat orbește peste un proiect poate **expune** fișiere care erau intenționat private.

> 💡 Știai că? Dennis Ritchie, co-creatorul Unix și al limbajului C, a obținut în 1979 brevetul american US 4,135,240 pentru bitul **setuid** (Capitolul 7). Este unul dintre puținele brevete software ale anilor '70, iar Bell Labs l-a pus ulterior gratuit la dispoziția tuturor. Ideea de a stoca drepturile ca **biți** atașați fiecărui fișier, pe care o folosești de fiecare dată când scrii `chmod 755`, vine din aceeași perioadă.

![Foto 1 — Dennis Ritchie, co-creatorul Unix și autorul brevetului pentru bitul setuid](/images/sessions/linux-for-testing/photos/lx_s4_ritchie.jpg)

*Foto 1 — Dennis Ritchie, co-creatorul Unix și al limbajului C. Sursa: Denise Panyik-Dale, Wikimedia Commons, licență CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Dennis_Ritchie_2011.jpg).*

#### 💡 Analogia QualiAdept: „Termostatul cu butoane și termostatul cu cifre”

Notația simbolică e ca un termostat cu butoane: „+1 grad”, „−1 grad”. Schimbi ceva față de starea actuală, fără să știi neapărat cât e acum. Notația octală e ca un termostat pe care **tastezi** „21”: nu contează ce era înainte, rezultatul e mereu același. Când repari un singur lucru de mână, butoanele sunt mai clare (`chmod u+x`). Când scrii un script care trebuie să dea același rezultat pe orice mașină, tastezi cifra (`chmod 750`).

---

#### 🕵️ Ochiul de Tester: `chmod 777` nu este o reparație, este un bug nou

Când vezi într-un pull request, un Dockerfile sau un script de CI un `chmod 777` (sau `chmod -R 777`) adăugat „ca să meargă”, tratează-l ca pe un defect de securitate. Întreabă: **cine** trebuia să aibă acces și **la ce**? Aproape întotdeauna răspunsul corect este `755` pentru un script, `750` pentru un director al echipei sau schimbarea **proprietarului** (Capitolul 6). Un fișier 777 poate fi modificat de orice proces de pe mașină, inclusiv de un test sau de o dependență compromisă, iar CI-ul îl va executa fără să clipească.

---

#### ⌨️ Terminal QualiAdept: traduceri și reparații

1. Tradu în octal: `rwxr-x---`, `rw-r--r--`, `rw-------`, `rwx------`.
2. Tradu în simbolic: `750`, `640`, `711`.
3. Creează `/tmp/report.html` cu `777` și adu-l la `rw-r-----` cu **o singură** comandă simbolică, apoi verifică cu `stat -c '%a %A'`.

Soluțiile sunt în Anexă (Exercițiul 4.3).

#### 🧪 Exercițiu de reflexie

Ai primit un script de pregătire a mediului care conține `chmod -R 755 /opt/app`. Ce fișiere din `/opt/app` ar putea fi afectate în mod nedorit (gândește-te la `.env`, chei, baze de date SQLite, fișiere încărcate de utilizatori)? Cum ai rescrie comanda ca să fie mai precisă?

## **Capitolul 4: „Permission denied” în scripturile de test ⚙️**

**🧠 Perspectivă**

Este cel mai frecvent mesaj de eroare din primele săptămâni ale unui tester care automatizează: colegul a pus în repository un script `run_smoke.sh`, tu îl rulezi cu `./run_smoke.sh`, iar terminalul răspunde `Permission denied`. Pe runner-ul de CI același lucru apare ca „Process completed with exit code 126”. În acest capitol aflăm de ce se întâmplă, cum îl repari corect și cum îl deosebești de alte două erori care arată asemănător.

### 4.1 Bitul `x` lipsă și codul 126

În laborator, `/app/smoke_test.sh` a fost creat fără dreptul de execuție, exact cum se întâmplă când un fișier e creat cu un editor sau descărcat dintr-un artefact:

```console
qa-tester@ubuntu:~$ ls -l /app/smoke_test.sh
-rw-r--r-- 1 qa-tester qa-tester 221 Dec  5 09:00 /app/smoke_test.sh
qa-tester@ubuntu:~$ /app/smoke_test.sh
bash: /app/smoke_test.sh: Permission denied
qa-tester@ubuntu:~$ echo $?
126
qa-tester@ubuntu:~$ bash /app/smoke_test.sh
[SMOKE] Starting environment check...
[SMOKE] config: 2 port keys found
[SMOKE] OK
qa-tester@ubuntu:~$ chmod +x /app/smoke_test.sh
qa-tester@ubuntu:~$ ls -l /app/smoke_test.sh
-rwxr-xr-x 1 qa-tester qa-tester 221 Dec  5 09:00 /app/smoke_test.sh
qa-tester@ubuntu:~$ /app/smoke_test.sh
[SMOKE] Starting environment check...
[SMOKE] config: 2 port keys found
[SMOKE] OK
qa-tester@ubuntu:~$ echo $?
0
```

1. `ls -l` arată `-rw-r--r--`: nimeni nu are `x`.
2. Rularea directă dă `Permission denied`, cu **codul de ieșire 126**: „fișierul există, dar nu poate fi executat” (tabelul din Sesiunea 3).
3. `bash /app/smoke_test.sh` **funcționează** fără `x`. De ce? Pentru că acum programul executat este `bash`, care are `x`, iar scriptul e doar un fișier pe care `bash` îl **citește** (are nevoie de `r`).
4. După `chmod +x`, scriptul rulează direct și se termină cu 0.

> 💡 Știai că? Faptul că `bash script.sh` merge fără bitul `x` este uneori folosit ca „ocolire” în CI. E acceptabil pentru scripturi pe care le rulezi tu explicit, dar ascunde problema: dacă alt pas, un hook Git sau un `Makefile` cheamă scriptul direct (`./script.sh`), va pica din nou. Reparația corectă este bitul `x` salvat în repository (secțiunea 4.4).

### 4.2 `command not found` (127): problema nu e permisiunea, ci calea

O eroare înrudită apare când scrii doar numele scriptului, fără `./`:

```console
qa-tester@ubuntu:~$ cd /app
qa-tester@ubuntu:/app$ smoke_test.sh
bash: smoke_test.sh: command not found
qa-tester@ubuntu:/app$ echo $?
127
qa-tester@ubuntu:/app$ chmod +x smoke_test.sh
qa-tester@ubuntu:/app$ ./smoke_test.sh
[SMOKE] Starting environment check...
[SMOKE] config: 2 port keys found
[SMOKE] OK
```

Shell-ul caută comenzile fără `/` în nume **numai** în directoarele din variabila `PATH` (`/usr/local/bin`, `/usr/bin`, `/bin`…). Directorul curent nu e acolo, din motive de securitate: altfel, un fișier malițios numit `ls` pus într-un director ar fi rulat în locul comenzii reale. De aceea scrii `./smoke_test.sh`: `./` înseamnă „fișierul din directorul curent”. Codul de ieșire 127 îți spune că nici n-a ajuns să verifice permisiunile.

### 4.3 Shebang-ul stricat de Windows: `bad interpreter`

A treia eroare din familie e cea mai derutantă, pentru că fișierul **are** `x` și **există**:

```console
qa-tester@ubuntu:~$ /tmp/smoke_win.sh
/usr/bin/env: ‘bash\r’: No such file or directory
/usr/bin/env: use -[v]S to pass options in shebang lines
qa-tester@ubuntu:~$ echo $?
127
qa-tester@ubuntu:~$ head -n 1 /tmp/smoke_win.sh | od -c | head -n 2
0000000   #   !   /   u   s   r   /   b   i   n   /   e   n   v       b
0000020   a   s   h  \r  \n
qa-tester@ubuntu:~$ sed -i 's/\r$//' /tmp/smoke_win.sh
qa-tester@ubuntu:~$ /tmp/smoke_win.sh
[SMOKE] OK
```

Prima linie a unui script, `#!/usr/bin/env bash`, se numește **shebang** și îi spune nucleului ce program să folosească pentru a-l rula. Dacă scriptul a fost salvat pe Windows, fiecare rând se termină cu `\r\n` în loc de `\n`. Nucleul caută atunci un program numit literal `bash\r`, care nu există. `od -c` face vizibil caracterul invizibil `\r` de la finalul primului rând. `sed -i 's/\r$//'` îl elimină și scriptul pornește. Codul 127 vine aici de la `env`, care nu a găsit programul.

![Fig. 8 — Trei erori la rularea unui script: 126, 127 și interpretorul stricat](/images/sessions/linux-for-testing/lx_s4/fig08_exec_failures.png)

*Fig. 8 — Trei erori la rularea unui script: 126, 127 și interpretorul stricat:*

- **`command not found` (127):** ai scris `script.sh` fără `./`, iar directorul nu e în `PATH`. Folosește `./script.sh` sau calea completă.
- **`Permission denied` (126):** fișierul există, dar nu are `x` pentru tine. Folosește `chmod u+x` sau `chmod 755` și salvează bitul în Git.
- **`bad interpreter` / `bash\r` (126 sau 127):** shebang-ul indică un program inexistent, de obicei din cauza sfârșiturilor de rând Windows. Folosește `sed -i 's/\r$//'` sau `dos2unix` și configurează `.gitattributes`.
- **Concluzia:** citește întotdeauna **mesajul exact** și **codul de ieșire**. Trei erori care „arată la fel” au trei reparații diferite.

### 4.4 Bitul `x` trebuie să ajungă în Git, nu doar pe disc

Git păstrează pentru fiecare fișier și bitul de execuție (modul `100755` sau `100644`). Dacă scriptul a fost adăugat fără `x`, fiecare colegă și fiecare runner de CI îl va primi fără `x`, chiar dacă tu ai rulat `chmod +x` local. Pe Windows, unde sistemul de fișiere nu are bit `x`, singura cale este să-i spui direct lui Git. Exemplul următor este **ilustrativ, verificat static** după documentația oficială `git update-index` și `git ls-files` (laboratorul nostru nu are Git instalat):

```text
qa-tester@ubuntu:~/repo$ git ls-files -s smoke_test.sh
100644 3f2a9c1e... 0	smoke_test.sh
qa-tester@ubuntu:~/repo$ git update-index --chmod=+x smoke_test.sh
qa-tester@ubuntu:~/repo$ git ls-files -s smoke_test.sh
100755 3f2a9c1e... 0	smoke_test.sh
qa-tester@ubuntu:~/repo$ git commit -m "smoke_test.sh: executabil"
```

Primul număr (`100644` / `100755`) este modul salvat de Git. Abia după commit, runner-ul de CI va primi scriptul executabil.

> 💡 Știai că? Și artefactele de CI pot „pierde” permisiunile. De exemplu, acțiunea `actions/upload-artifact` din GitHub Actions împachetează fișierele într-o arhivă ZIP, iar documentația ei avertizează explicit că permisiunile fișierelor **nu sunt păstrate**. Un script construit într-un job și descărcat în alt job va avea nevoie din nou de `chmod +x`. Soluția recomandată este să arhivezi tu fișierele cu `tar` (care păstrează modurile) înainte de upload.

#### 💡 Analogia QualiAdept: „Rețeta și bucătarul”

Un script este o **rețetă**. `./script.sh` înseamnă „rețeta se gătește singură”, ceea ce e permis doar dacă pe ea scrie „poate fi gătită” (bitul `x`). `bash script.sh` înseamnă „bucătarul `bash` citește rețeta și o gătește”, iar pentru asta e suficient ca rețeta să poată fi **citită**. Iar shebang-ul de pe prima linie este numele bucătarului: dacă scrie „Bash␍” cu un caracter ascuns, nimeni din bucătărie nu răspunde la nume.

---

#### 🕵️ Ochiul de Tester: un pas de CI care pică cu 126 merită un test automat

Dacă echipa ta a avut deja un pipeline picat din cauza unui bit `x` lipsă, adaugă un pas de verificare care rulează înaintea testelor: `find scripts -name '*.sh' ! -perm -u=x` trebuie să nu afișeze nimic, iar `grep -l $'\r' scripts/*.sh` trebuie să nu găsească sfârșituri de rând Windows. Sunt două rânduri care transformă o eroare frustrantă într-un mesaj clar, la momentul potrivit.

---

#### ⌨️ Terminal QualiAdept: scriptul care nu pornește

1. Creează `/tmp/check.sh` cu două rânduri: `#!/bin/bash` și `echo "CHECK OK"`.
2. Rulează-l cu `/tmp/check.sh` și afișează `echo "rc=$?"`. Ce cod primești?
3. Dă-i drept de execuție doar proprietarului, în notație simbolică, și rulează-l din nou. Ce mod octal are acum?

Soluția este în Anexă (Exercițiul 4.4).

## **Capitolul 5: `umask`: de unde vin permisiunile implicite 🎭**

**🧠 Perspectivă**

Ai observat că orice fișier nou apare cu `644` și orice director nou cu `755`, fără să ceri nimic? Asta nu e o coincidență, ci efectul unei setări a procesului numită **`umask`** (*user file-creation mode mask*). Pentru un tester, contează din două motive: explică de ce scripturile creează fișiere „prea deschise” (de exemplu un fișier cu un token, lizibil pentru toți) și explică de ce același script se comportă diferit pe două mașini.

### 5.1 Cum se calculează

Programele cer, la creare, un mod „generos”: `666` (`rw-rw-rw-`) pentru fișiere și `777` pentru directoare. `umask` spune ce biți **să fie scoși**:

![Fig. 9 — umask: din 666/777 se scot biții din mască](/images/sessions/linux-for-testing/lx_s4/fig09_umask.png)

*Fig. 9 — `umask`: din `666`/`777` se scot biții din mască:*

- Cu `umask 022`, se scoate `w` pentru grup și pentru ceilalți: fișierele devin `666 − 022 = 644`, directoarele `777 − 022 = 755`.
- Cu `umask 077`, se scot toate drepturile pentru grup și ceilalți: fișierele devin `600`, directoarele `700`.
- Tehnic nu e o scădere, ci o mască de biți (biții din `umask` sunt **șterși**), dar pentru valorile uzuale rezultatul e același.
- `umask` nu adaugă niciodată `x` unui fișier. Fișierele noi nu sunt executabile decât dacă le dai tu `chmod +x`.
- **Concluzia:** `umask` decide permisiunile **la creare**. Nu schimbă fișierele existente.

```console
qa-tester@ubuntu:~$ umask
0022
qa-tester@ubuntu:~$ umask -S
u=rwx,g=rx,o=rx
qa-tester@ubuntu:~$ touch /tmp/u1.txt && mkdir /tmp/u1dir
qa-tester@ubuntu:~$ ls -ld /tmp/u1.txt /tmp/u1dir
-rw-r--r-- 1 qa-tester qa-tester    0 Dec  5 14:39 /tmp/u1.txt
drwxr-xr-x 2 qa-tester qa-tester 4096 Dec  5 14:39 /tmp/u1dir
qa-tester@ubuntu:~$ umask 077
qa-tester@ubuntu:~$ touch /tmp/u2.txt && mkdir /tmp/u2dir
qa-tester@ubuntu:~$ ls -ld /tmp/u2.txt /tmp/u2dir
-rw------- 1 qa-tester qa-tester    0 Dec  5 14:39 /tmp/u2.txt
drwx------ 2 qa-tester qa-tester 4096 Dec  5 14:39 /tmp/u2dir
qa-tester@ubuntu:~$ umask 022
```

`umask` fără argument afișează masca curentă (`0022`), iar `umask -S` o arată simbolic, ca **drepturi rămase** (`u=rwx,g=rx,o=rx`). După `umask 077`, fișierul și directorul nou create au ieșit direct private. Ultima comandă readuce valoarea obișnuită.

### 5.2 Secretele create de scripturi: `umask` într-un subshell

Un script care scrie un token într-un fișier îl creează, implicit, cu `644`: lizibil pentru oricine, pentru câteva milisecunde sau pentru totdeauna, dacă uiți `chmod`-ul. Soluția sigură este să creezi fișierul **direct** cu permisiunile corecte, schimbând `umask` doar pentru comanda respectivă, într-un subshell `( ... )`:

```console
qa-tester@ubuntu:~$ (umask 077; echo 'API_TOKEN=qa_tok_demo' > /tmp/token.env)
qa-tester@ubuntu:~$ ls -l /tmp/token.env
-rw------- 1 qa-tester qa-tester 22 Dec  5 14:40 /tmp/token.env
qa-tester@ubuntu:~$ umask
0022
```

Parantezele pornesc un subshell: `umask 077` se aplică doar înăuntru, iar fișierul apare direct cu `600`. În shell-ul tău, `umask` a rămas `0022`. Este mai sigur decât „creez fișierul și apoi `chmod 600`”, pentru că nu există niciun moment în care fișierul să fie deschis tuturor.

> 💡 Știai că? Valoarea implicită a `umask`-ului depinde de distribuție și de felul în care pornește procesul. Pe Ubuntu, utilizatorii obișnuiți au de obicei `0002` sau `0022` (setat prin PAM și `/etc/login.defs`), iar multe imagini Docker și servicii pornesc cu `0022`. Un test care verifică „fișierul exportat are 644” poate trece local și pica pe un runner configurat cu `0002` (unde rezultă `664`). Dacă permisiunile contează pentru test, setează explicit `umask` în script sau folosește `chmod` după creare.

#### 💡 Analogia QualiAdept: „Șablonul de ștampilă”

Imaginează-ți că fiecare dosar nou primește automat o ștampilă „ACCES: TOȚI”. `umask` este un **șablon** pus peste ștampilă, care acoperă anumite cuvinte: cu `022` acoperă „scriere pentru grup și ceilalți”, cu `077` acoperă tot ce nu e al tău. Șablonul nu schimbă dosarele deja ștampilate, ci doar pe cele care urmează.

---

#### 🕵️ Ochiul de Tester: testează permisiunile fișierelor pe care le produce aplicația

Dacă aplicația pe care o testezi generează fișiere (exporturi CSV, rapoarte PDF, chei, log-uri), permisiunile lor fac parte din comportament. Un export cu date personale salvat cu `644` într-un director partajat este un defect, chiar dacă conținutul e perfect. Adaugă în testele de integrare o verificare simplă: `stat -c %a export.csv` trebuie să fie `600` sau `640`, după cerință.

---

#### ⌨️ Terminal QualiAdept: calculează înainte să rulezi

1. Ce permisiuni vor avea un fișier și un director nou create cu `umask 027`? Calculează, apoi verifică în terminal.
2. Scrie o comandă care creează `/tmp/creds.json` cu conținutul `{}` și permisiunile `600`, **fără** să folosești `chmod`.

Soluțiile sunt în Anexă (Exercițiul 4.5).

## **Capitolul 6: Proprietari: `chown`, `chgrp` și biții speciali 👥**

**🧠 Perspectivă**

Permisiunile spun **ce** pot face proprietarul, grupul și ceilalți. Dar cine **este** proprietarul? Uneori problema nu e modul fișierului, ci faptul că fișierul aparține altcuiva: a fost creat de `root` într-un container, de alt job de CI sau de un coleg. În acest capitol vedem cum se schimbă proprietarul și grupul, de ce un utilizator obișnuit nu are voie să facă asta și cum lucrează echipele în directoare comune.

### 6.1 `chown` și `chgrp`: doar administratorul dă fișiere altora

`chown UTILIZATOR[:GRUP] fișier` schimbă proprietarul (și, opțional, grupul), iar `chgrp GRUP fișier` schimbă doar grupul. Încearcă-le ca utilizator obișnuit:

```console
qa-tester@ubuntu:~$ ls -l /app/config.json
-rw-r--r-- 1 qa-tester qa-tester 162 Dec  5 09:00 /app/config.json
qa-tester@ubuntu:~$ chown root /app/config.json
chown: changing ownership of '/app/config.json': Operation not permitted
qa-tester@ubuntu:~$ echo $?
1
qa-tester@ubuntu:~$ chgrp root /app/config.json
chgrp: changing group of '/app/config.json': Operation not permitted
qa-tester@ubuntu:~$ chown "$(id -un):$(id -gn)" /app/config.json
qa-tester@ubuntu:~$ echo $?
0
```

Ambele încercări de a da fișierul lui `root` au fost refuzate cu **`Operation not permitted`** (cod 1). Pe Linux, doar `root` poate schimba proprietarul unui fișier. Altfel, oricine ar putea „arunca” fișiere în contul altcuiva sau ar putea ocoli cotele de spațiu. Ultima comandă reușește pentru că nu schimbă nimic: fișierul e deja al nostru.

> 💡 Știai că? Observă diferența dintre mesaje: `Permission denied` înseamnă „regulile de acces nu-ți permit această operație pe acest fișier”, iar `Operation not permitted` înseamnă „operația în sine îți este interzisă, indiferent de fișier” (ai nevoie de privilegii). Distincția te ajută să știi imediat dacă soluția e `chmod` sau `sudo`.

Cu drepturi de administrator, `chown` este comanda pe care o folosești ca să repari fișiere create cu identitatea greșită. Exemplele sunt **ilustrative, verificate static** după `man chown`:

```text
qa-tester@ubuntu:~$ sudo chown qa-tester:qa-tester /srv/test-data/users.csv     # utilizator și grup
qa-tester@ubuntu:~$ sudo chown -R www-data:www-data /var/www/staging            # recursiv, pentru serverul web
qa-tester@ubuntu:~$ sudo chgrp qa-team /srv/test-data                           # doar grupul
qa-tester@ubuntu:~$ ls -ld /srv/test-data
drwxrwsr-x 2 root qa-team 4096 Dec  5 09:00 /srv/test-data
```

Situația clasică în care un tester are nevoie de `chown`: un container Docker care rulează ca `root` a scris rapoartele de test într-un director montat de pe runner (`-v $PWD/reports:/reports`). Pe runner, fișierele apar ca aparținând lui `root`, iar pasul următor al pipeline-ului, care rulează ca utilizator obișnuit, nu le poate șterge sau arhiva. Reparația corectă nu e un `chmod 777`, ci rularea containerului cu identitatea runner-ului (Capitolul 7).

### 6.2 Directoare comune: bitul setgid

Când o echipă lucrează într-un director comun (de exemplu `/srv/test-data`), fiecare fișier nou ar primi grupul principal al celui care l-a creat, iar colegii n-ar mai avea acces. Bitul **setgid** pus pe un **director** rezolvă problema: fișierele create în el **moștenesc grupul directorului**.

```console
qa-tester@ubuntu:~$ mkdir /tmp/shared
qa-tester@ubuntu:~$ chmod 2775 /tmp/shared
qa-tester@ubuntu:~$ ls -ld /tmp/shared
drwxrwsr-x 2 qa-tester qa-tester 4096 Dec  5 14:40 /tmp/shared
qa-tester@ubuntu:~$ touch /tmp/shared/report.txt
qa-tester@ubuntu:~$ ls -l /tmp/shared
total 0
-rw-r--r-- 1 qa-tester qa-tester 0 Dec  5 14:40 report.txt
```

`chmod 2775` = setgid (cifra `2` din față) + `rwxrwxr-x`. În `ls -ld`, setgid apare ca `s` în locul `x`-ului grupului: `drwxrwsr-x`. În laboratorul nostru, utilizatorul are un singur grup, deci efectul nu se vede în ultimul `ls -l`. Pe un server cu grupul `qa-team`, `report.txt` ar fi apărut cu grupul `qa-team`, nu cu grupul personal al autorului.

### 6.3 `/tmp` și bitul sticky

`/tmp` trebuie să fie scris de toată lumea, dar nimeni nu are voie să șteargă fișierele altora. Asta face bitul **sticky**:

```console
qa-tester@ubuntu:~$ ls -ld /tmp
drwxrwxrwt 2 qa-tester qa-tester 4096 Dec  5 09:00 /tmp
qa-tester@ubuntu:~$ stat -c '%a %A %n' /tmp
1777 drwxrwxrwt /tmp
```

`1777` = sticky (cifra `1`) + `rwxrwxrwx`. Apare ca `t` în locul ultimului `x`: `drwxrwxrwt`. Într-un director cu sticky bit, un fișier poate fi șters sau redenumit **doar** de proprietarul lui (sau de proprietarul directorului, sau de root), chiar dacă toată lumea are `w` pe director. Fără el, orice proces ar putea șterge fișierele temporare ale testelor tale.

![Fig. 10 — Biții speciali: setuid (s la proprietar), setgid (s la grup) și sticky (t)](/images/sessions/linux-for-testing/lx_s4/fig10_special_bits.png)

*Fig. 10 — Biții speciali: setuid (`s` la proprietar), setgid (`s` la grup) și sticky (`t`):*

- **setuid** (`4xxx`, `s` în tripletul proprietarului) pe un **program**: programul rulează cu identitatea **proprietarului** lui, nu a celui care îl lansează. Exemplu: `/usr/bin/passwd` (Capitolul 7).
- **setgid** (`2xxx`, `s` în tripletul grupului) pe un **director**: fișierele noi moștenesc grupul directorului.
- **sticky** (`1xxx`, `t` în tripletul celorlalți) pe un **director**: doar proprietarul poate șterge propriile fișiere. Exemplu: `/tmp`.
- Majusculele (`S`, `T`) înseamnă că bitul special e setat, dar `x`-ul de dedesubt lipsește, de obicei o greșeală.
- **Concluzia:** prima cifră a unui mod cu patru cifre (`2775`, `1777`, `4755`) adună biții speciali: setuid = 4, setgid = 2, sticky = 1.

#### 💡 Analogia QualiAdept: „Sala de ședințe a echipei”

Directorul cu **setgid** este sala de ședințe a echipei QA: orice document lăsat acolo primește automat ștampila „Echipa QA”, oricine l-ar fi adus. `/tmp` cu **sticky bit** este garderoba unui teatru: oricine își poate lăsa haina, dar o poate lua **doar** cel care are bonul ei.

---

#### 🕵️ Ochiul de Tester: fișierele lăsate de `root` sunt un semnal, nu un detaliu

Când un job de CI pică la curățare cu `Permission denied` sau `Operation not permitted` pe fișiere din workspace, verifică proprietarul: `ls -ln` (cu `-n` vezi numerele uid/gid, utile când utilizatorul nu există pe mașina gazdă). Dacă vezi `0 0`, un container a scris ca root. Raportează cauza (identitatea containerului), nu doar simptomul. Altfel, echipa va adăuga un `sudo rm -rf` în pipeline, iar problema se mută în altă parte.

---

#### ⌨️ Terminal QualiAdept: biții speciali

1. Afișează permisiunile lui `/tmp` în octal și simbolic. Ce bit special are?
2. Creează `/tmp/team_reports` cu modul `2770` și verifică cu `ls -ld`. Ce caracter apare în tripletul grupului?
3. De ce ar fi o idee proastă `chmod 777 /tmp/team_reports`?

Soluțiile sunt în Anexă (Exercițiul 4.6).

#### 🧪 Exercițiu de reflexie

În echipa ta, unde sunt păstrate datele de test comune (fișiere CSV, dump-uri de baze de date, fixtures)? Cine le poate modifica? Dacă un coleg ar strica din greșeală un fișier comun, ai afla? Cum ai organiza permisiunile (proprietar, grup, setgid, moduri) ca fiecare să poată adăuga date, dar nimeni să nu le poată șterge pe ale altora?

## **Capitolul 7: root, sudo și principiul privilegiului minim 🛡️**

**🧠 Perspectivă**

`root` este utilizatorul cu uid 0, pentru care nucleul Linux ignoră aproape toate verificările de permisiuni. E necesar pentru administrare (instalare de pachete, configurarea serviciilor), dar e periculos ca stare de lucru zilnică: orice greșeală, orice script defect și orice dependență compromisă rulează atunci fără nicio plasă de siguranță. Pentru un tester mai există un motiv, mai subtil: **testele rulate ca root mint**. Un test care verifică „utilizatorul nu poate citi fișierul X” trece pe laptopul tău și pică în containerul de CI care rulează ca root, sau invers.

### 7.1 Cum decide nucleul: proprietar, grup, ceilalți și excepția root

![Fig. 11 — Cum decide nucleul dacă o operație e permisă](/images/sessions/linux-for-testing/lx_s4/fig11_permission_check.png)

*Fig. 11 — Cum decide nucleul dacă o operație e permisă:*

- Dacă procesul rulează ca **root** (uid 0), citirea și scrierea sunt permise aproape întotdeauna. Pentru execuție, root are nevoie ca măcar o categorie să aibă `x`.
- Altfel, dacă uid-ul procesului este **proprietarul** fișierului, se aplică **doar** tripletul proprietarului, chiar dacă grupul sau ceilalți ar avea mai multe drepturi.
- Altfel, dacă procesul este în **grupul** fișierului, se aplică tripletul grupului.
- Altfel, se aplică tripletul **celorlalți**.
- **Concluzia:** nu se „adună” drepturile din categorii. Se alege **o singură** categorie, prima care se potrivește.

Iată ce vede un utilizator obișnuit când încearcă să citească fișierul cu parolele sistemului:

```console
qa-tester@ubuntu:~$ ls -l /etc/passwd /etc/shadow /usr/bin/passwd
-rw-r--r-- 1 root root     929 Dec 24  2025 /etc/passwd
-rw-r----- 1 root shadow   524 Dec 24  2025 /etc/shadow
-rwsr-xr-x 1 root root   64152 May 30  2024 /usr/bin/passwd
qa-tester@ubuntu:~$ cat /etc/shadow
cat: /etc/shadow: Permission denied
qa-tester@ubuntu:~$ echo $?
1
```

`/etc/shadow` are `rw-r-----`, proprietar `root`, grup `shadow`: utilizatorul nostru intră în categoria „ceilalți”, care nu are niciun drept, deci `Permission denied`. Pe același rând apare și `/usr/bin/passwd` cu `-rwsr-xr-x`: `s`-ul este bitul **setuid**. Programul rulează cu identitatea proprietarului său (`root`), ca un utilizator obișnuit să-și poată schimba parola, adică să scrie în `/etc/shadow` fără să aibă el însuși acces la fișier.

Același experiment, rulat ca root într-un container de unică folosință, arată excepția. Exemplul este **ilustrativ, verificat static** după `man 7 capabilities` (`CAP_DAC_OVERRIDE`), deoarece laboratorul nostru nu are drepturi de root:

```text
root@3f9c2a1b7e0d:/# echo "date de test" > /tmp/note.txt
root@3f9c2a1b7e0d:/# chmod 000 /tmp/note.txt
root@3f9c2a1b7e0d:/# ls -l /tmp/note.txt
---------- 1 root root 13 Dec  5 09:00 /tmp/note.txt
root@3f9c2a1b7e0d:/# cat /tmp/note.txt
date de test
```

Pentru root, `000` nu înseamnă nimic. De aceea un test care verifică „aplicația raportează corect un fișier ilizibil” **nu poate fi rulat ca root**: va trece mereu prin ramura „fișierul se poate citi”.

### 7.2 `sudo`: privilegii doar când e nevoie, doar pentru ce e nevoie

`sudo` (*superuser do*) rulează **o singură comandă** cu drepturile altui utilizator (implicit root), după ce verifică în `/etc/sudoers` că ai voie. Fiecare utilizare se înregistrează în log-urile sistemului. În laboratorul nostru, `sudo` nici măcar nu este instalat, situație foarte frecventă în imaginile Docker minimale:

```console
qa-tester@ubuntu:~$ command -v sudo
qa-tester@ubuntu:~$ sudo -n true
bash: sudo: command not found
qa-tester@ubuntu:~$ echo $?
127
```

Pe un server Ubuntu obișnuit, lucrurile arată ca mai jos. Exemplul este **ilustrativ, verificat static** după `man sudo` și `man sudoers`:

```text
qa-tester@ubuntu:~$ sudo -l
User qa-tester may run the following commands on ubuntu:
    (root) NOPASSWD: /usr/bin/systemctl restart qa-app
qa-tester@ubuntu:~$ sudo systemctl restart qa-app        # permis: exact comanda din sudoers
qa-tester@ubuntu:~$ sudo cat /etc/shadow
Sorry, user qa-tester is not allowed to execute '/usr/bin/cat /etc/shadow' as root on ubuntu.
```

`sudo -l` îți arată **ce** ai voie să rulezi. Configurarea de mai sus este un exemplu bun de privilegiu minim pentru un tester: poate reporni aplicația de test după un deploy, dar nu poate citi parolele sistemului și nu poate deveni root. Regula se scrie într-un fișier din `/etc/sudoers.d/`, editat **numai** cu `visudo`, care verifică sintaxa înainte de salvare (o greșeală de sintaxă în sudoers poate bloca orice acces de administrator):

```text
# /etc/sudoers.d/qa-tester   (editat cu: sudo visudo -f /etc/sudoers.d/qa-tester)
qa-tester ALL=(root) NOPASSWD: /usr/bin/systemctl restart qa-app
```

> 💡 Știai că? Chiar și `sudo` a avut bug-uri grave. În ianuarie 2021, cercetătorii de la Qualys au publicat **Baron Samedit** (CVE-2021-3156): o eroare în sudo, prezentă din 2011, prin care **orice** utilizator local, chiar fără drepturi sudo, putea deveni root. Povestea completă și testul rapid prin care verifici dacă un server e vulnerabil sunt în Capitolul Bonus.

### 7.3 Privilegiul minim în containere și în CI

**Principiul privilegiului minim** (*least privilege*) spune că fiecare program, utilizator sau job trebuie să aibă **exact** drepturile de care are nevoie, nimic în plus. În lumea containerelor, primul pas este simplu: **nu rula ca root**.

![Fig. 12 — Privilegiul minim: același container rulat ca root și ca utilizator obișnuit](/images/sessions/linux-for-testing/lx_s4/fig12_least_privilege.png)

*Fig. 12 — Privilegiul minim: același container rulat ca root și ca utilizator obișnuit:*

- Imaginile Docker pornesc **implicit ca root**, dacă `Dockerfile`-ul nu spune altceva.
- Un proces root din container care scapă printr-o vulnerabilitate are un punct de plecare mult mai periculos pe mașina gazdă.
- Fișierele scrise ca root în directoare montate de pe runner (`-v`) ajung să aparțină lui root pe runner (Capitolul 6).
- Testele de permisiuni rulate ca root trec mereu, chiar dacă aplicația are bug-uri de acces.
- **Concluzia:** containerul de test rulează cu un utilizator dedicat (`USER tester`) sau cu identitatea runner-ului (`--user "$(id -u):$(id -g)"`).

Iată cum arată, în practică, un Dockerfile pentru teste care respectă principiul. Exemplul este **ilustrativ, verificat static** după documentația Docker (instrucțiunile `USER`, `COPY --chown`):

```dockerfile
FROM python:3.12-slim
RUN useradd --create-home --uid 1000 tester
WORKDIR /home/tester/tests
COPY --chown=tester:tester . .
RUN pip install --no-cache-dir -r requirements.txt
USER tester
CMD ["pytest", "-q", "--junitxml=/home/tester/tests/reports/junit.xml"]
```

Și rularea cu identitatea runner-ului, pentru ca rapoartele montate să-i aparțină (tot **ilustrativ**):

```text
qa-tester@ubuntu:~/proj$ docker run --rm --user "$(id -u):$(id -g)" -v "$PWD/reports:/reports" qa-tests:latest
qa-tester@ubuntu:~/proj$ ls -ln reports/
-rw-r--r-- 1 1000 1000 18234 Dec  5 09:00 junit.xml
```

În Kubernetes, același principiu se exprimă în `securityContext`: `runAsNonRoot: true`, `runAsUser: 1000`, `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`. Nu trebuie să știi pe de rost aceste chei, dar când revizuiești un manifest pentru mediul de test, absența lor e o întrebare legitimă.

Un script de test poate verifica singur că nu rulează ca root. Este o linie care previne o clasă întreagă de rezultate false:

```bash
if [ "$(id -u)" -eq 0 ]; then
  echo "EROARE: nu rula testele ca root (rezultatele de permisiuni ar fi false)" >&2
  exit 2
fi
```

#### 💡 Analogia QualiAdept: „Cheia universală a paznicului”

Paznicul clădirii are o cheie care deschide orice ușă. Nu i-ai da-o unui curier ca să lase un colet la recepție. Îi dai un ecuson temporar, valabil doar pentru recepție, doar azi. `sudo` configurat strict este ecusonul temporar, iar `root` este cheia universală. Și dacă vrei să verifici că ușile se încuie corect, nu trimiți paznicul să încerce clanțele: el le va deschide pe toate, iar raportul tău va spune „nicio ușă încuiată”.

---

#### 🕵️ Ochiul de Tester: rulează testele negative de acces cu utilizatorul potrivit

Pentru orice cerință de tip „utilizatorul X **nu** trebuie să poată…”, testul trebuie rulat **ca utilizatorul X** sau ca un utilizator obișnuit, niciodată ca root. Verifică `id` în log-ul job-ului de CI. Dacă vezi `uid=0(root)`, testele negative de permisiuni din acel job nu dovedesc nimic, iar raportul ar trebui să spună asta.

---

#### ⌨️ Terminal QualiAdept: căutarea fișierelor prea deschise

Comanda `find` cu `-perm` găsește fișiere după permisiuni. Rulează-o pe laborator:

```console
qa-tester@ubuntu:~$ find /app /home/qa-tester -type f -perm -o=r -printf '%m %p\n' | sort
644 /app/.env
644 /app/config.json
644 /app/smoke_test.sh
644 /app/test_results.csv
644 /app/users.csv
644 /home/qa-tester/.ssh/id_ed25519
644 /home/qa-tester/.ssh/id_ed25519.pub
644 /home/qa-tester/readme.txt
644 /home/qa-tester/test_notes.txt
755 /app/run_tests.sh
qa-tester@ubuntu:~$ find /tmp -maxdepth 1 -perm -o=w -printf '%m %p\n'
1777 /tmp
```

`-perm -o=r` înseamnă „ceilalți au **cel puțin** `r`”, iar `-perm -o=w` înseamnă „oricine poate scrie”. Rezultatul arată că `.env` și cheia privată `id_ed25519` sunt lizibile pentru toți. În Capitolul 8 le reparăm. `/tmp` apare la a doua căutare, ceea ce e normal, pentru că are sticky bit.

## **Capitolul 8: Secrete și chei: `600`, `700` și `.env` 🔐**

**🧠 Perspectivă**

Testele automate au nevoie de secrete: o cheie SSH ca să se conecteze la serverul de staging, un token ca să cheme API-ul, o parolă pentru baza de date de test. Fiecare dintre ele e o **cheie de acces reală** la un mediu al companiei. Un tester care lucrează corect cu secretele face trei lucruri: le ține în fișiere cu **permisiuni stricte**, nu le scrie **niciodată** în cod sau în log-uri și verifică **automat** că regulile sunt respectate.

### 8.1 Cheile SSH: `~/.ssh` cu `700`, cheia privată cu `600`

SSH folosește o pereche de chei: cheia **privată** (`id_ed25519`), care nu părăsește niciodată mașina ta, și cheia **publică** (`id_ed25519.pub`), pe care o pui pe serverele la care vrei acces. În laborator, cheile au fost lăsate cu permisiunile greșite, exact cum ajung când sunt copiate de pe un stick, dintr-un e-mail sau dintr-un artefact:

```console
qa-tester@ubuntu:~$ ls -la ~/.ssh
total 16
drwxr-xr-x 2 qa-tester qa-tester 4096 Dec  5 09:00 .
drwxr-xr-x 4 qa-tester qa-tester 4096 Dec  5 09:00 ..
-rw-r--r-- 1 qa-tester qa-tester  141 Dec  5 09:00 id_ed25519
-rw-r--r-- 1 qa-tester qa-tester   72 Dec  5 09:00 id_ed25519.pub
qa-tester@ubuntu:~$ chmod 700 ~/.ssh
qa-tester@ubuntu:~$ chmod 600 ~/.ssh/id_ed25519
qa-tester@ubuntu:~$ chmod 644 ~/.ssh/id_ed25519.pub
qa-tester@ubuntu:~$ ls -la ~/.ssh
total 16
drwx------ 2 qa-tester qa-tester 4096 Dec  5 09:00 .
drwxr-xr-x 4 qa-tester qa-tester 4096 Dec  5 09:00 ..
-rw------- 1 qa-tester qa-tester  141 Dec  5 09:00 id_ed25519
-rw-r--r-- 1 qa-tester qa-tester   72 Dec  5 09:00 id_ed25519.pub
```

![Fig. 13 — Permisiunile corecte pentru ~/.ssh](/images/sessions/linux-for-testing/lx_s4/fig13_ssh_perms.png)

*Fig. 13 — Permisiunile corecte pentru `~/.ssh`:*

- `~/.ssh` → **700** (`drwx------`): doar tu poți intra și lista.
- `id_ed25519` (cheia privată) → **600** (`-rw-------`): doar tu o poți citi.
- `id_ed25519.pub` (cheia publică) → **644**: nu e secretă, oricine o poate vedea.
- `authorized_keys` (cheile care au voie să intre la tine) și `config` → **600**.
- **Concluzia:** dacă cheia privată poate fi citită de altcineva, clientul SSH **refuză să o folosească**.

Clientul SSH verifică singur permisiunile cheii și o ignoră dacă sunt prea largi. Mesajul de mai jos este **ilustrativ, verificat static** după codul sursă și documentația OpenSSH (laboratorul nostru nu are clientul `ssh` instalat):

```text
qa-tester@ubuntu:~$ ssh -i ~/.ssh/id_ed25519 qa-tester@staging.local
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
@         WARNING: UNPROTECTED PRIVATE KEY FILE!          @
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
Permissions 0644 for '/home/qa-tester/.ssh/id_ed25519' are too open.
It is required that your private key files are NOT accessible by others.
This private key will be ignored.
Load key "/home/qa-tester/.ssh/id_ed25519": bad permissions
qa-tester@staging.local: Permission denied (publickey).
```

Ultimul rând e cel care apare în log-ul de CI și derutează pe toată lumea: `Permission denied (publickey)` pare o problemă a serverului, dar cauza e pe runner, cu trei rânduri mai sus. `chmod 600` pe cheie rezolvă problema.

![Foto 2 — O cheie în încuietoare: cheia privată SSH se păzește ca o cheie fizică](/images/sessions/linux-for-testing/photos/lx_s4_keys.jpg)

*Foto 2 — O cheie lăsată în încuietoare: o cheie privată SSH cu `644` este exact asta. Sursa: Andrew Bone from Weymouth, England, Wikimedia Commons, licență CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Stefano%27s_keys_(51283387583).jpg).*

### 8.2 Fișierele `.env` și alte secrete

Aplicațiile moderne își citesc configurarea secretă din fișiere `.env` (format `CHEIE=valoare`). În laborator, `/app/.env` conține parola bazei de date de staging și un token de API și era lizibil pentru toți:

```console
qa-tester@ubuntu:~$ ls -l /app/.env
-rw-r--r-- 1 qa-tester qa-tester 93 Dec  5 09:00 /app/.env
qa-tester@ubuntu:~$ chmod 600 /app/.env
qa-tester@ubuntu:~$ ls -l /app/.env
-rw------- 1 qa-tester qa-tester 93 Dec  5 09:00 /app/.env
qa-tester@ubuntu:~$ sed -E 's/=.*/=***/' /app/.env
APP_ENV=***
DB_USER=***
DB_PASSWORD=***
API_TOKEN=***
```

`chmod 600` îl face privat. Ultima comandă arată un obicei bun pentru rapoarte și tichete: când trebuie să arăți **ce chei** există într-un fișier de configurare, maschează valorile cu `sed` (tehnica din Sesiunea 3).

Reguli pentru secretele unui proiect de testare:

1. **`.env` nu intră în Git.** Adaugă-l în `.gitignore` și păstrează în repository doar un `.env.example` cu valori false.
2. **Permisiuni `600`** pentru orice fișier cu secrete, `700` pentru directoarele care le conțin.
3. **În CI, secretele vin din seiful platformei** (GitHub Actions Secrets, GitLab CI Variables, Jenkins Credentials), nu din fișiere puse în repository. Platformele maschează automat valorile lor în log-uri (`***`).
4. **Nu le afișa niciodată**, nici „temporar, pentru debug”.

### 8.3 Cum scapă un secret în log: `set -x`

Opțiunea `set -x` (sau `bash -x`) afișează fiecare comandă înainte s-o execute, **cu variabilele deja înlocuite**. E excelentă pentru depanare și periculoasă pentru secrete:

```console
qa-tester@ubuntu:~$ bash -x -c 'TOKEN=qa_tok_9f2c71d0b8e4; echo "Apelez API-ul de staging..."; test -n "$TOKEN"'
+ TOKEN=qa_tok_9f2c71d0b8e4
+ echo 'Apelez API-ul de staging...'
Apelez API-ul de staging...
+ test -n qa_tok_9f2c71d0b8e4
```

Rândurile care încep cu `+` sunt urmele lui `-x`, scrise pe stderr. Tokenul apare **în clar**, deși scriptul nu l-a afișat niciodată cu `echo`. Într-un job de CI, aceste rânduri ajung în log-ul public al pipeline-ului. Mascarea automată a platformei funcționează doar pentru secretele pe care le cunoaște. Un token citit dintr-un fișier sau construit în script nu va fi mascat. Dacă ai nevoie de `set -x`, oprește-l (`set +x`) în jurul rândurilor care folosesc secrete.

![Fig. 14 — Ciclul de viață al unui secret în pipeline-ul de test](/images/sessions/linux-for-testing/lx_s4/fig14_secrets_lifecycle.png)

*Fig. 14 — Ciclul de viață al unui secret în pipeline-ul de test:*

- **Sursa:** seiful de secrete al platformei de CI (nu repository-ul, nu Dockerfile-ul).
- **Livrarea:** ca variabilă de mediu a job-ului sau scris într-un fișier creat cu `umask 077` (permisiuni `600`).
- **Folosirea:** citit de test, niciodată afișat. Fără `set -x` în jurul lui, fără `echo` de debug.
- **Curățarea:** fișierul temporar șters la final (`trap 'rm -f "$F"' EXIT`, Sesiunea 6), iar tokenul are o durată de viață scurtă și drepturi minime.
- **Concluzia:** un secret bine gestionat apare în clar într-un singur loc, seiful, și trăiește pe runner doar cât rulează job-ul.

### 8.4 Auditul automat al permisiunilor

Ce ai verificat de mână se poate verifica automat, la începutul fiecărui job. `find -perm /077` găsește fișierele pe care **grupul sau ceilalți** au **orice** drept, cel mai util test pentru secrete:

```console
qa-tester@ubuntu:~$ find /app /home/qa-tester \( -name '.env' -o -name '*.env' -o -name 'id_*' ! -name '*.pub' \) -type f -perm /077 -printf '%m %p\n'
644 /app/.env
644 /home/qa-tester/.ssh/id_ed25519
qa-tester@ubuntu:~$ chmod 600 /app/.env ~/.ssh/id_ed25519
qa-tester@ubuntu:~$ find /app /home/qa-tester \( -name '.env' -o -name '*.env' -o -name 'id_*' ! -name '*.pub' \) -type f -perm /077 -printf '%m %p\n' | wc -l
0
```

`-perm /077` (cu `/`) înseamnă „**oricare** dintre biții de grup sau ceilalți este setat”, spre deosebire de `-perm -o=r` (cu `-`), care înseamnă „**toți** biții ceruți sunt setați”. Înainte de reparație, comanda găsește două secrete expuse. După `chmod 600`, rezultatul e 0. Într-un pas de CI, „niciun rând” = verde, „orice rând” = roșu.

![Foto 3 — Ușa unui seif de bancă: secretele trăiesc într-un singur loc bine păzit](/images/sessions/linux-for-testing/photos/lx_s4_vault.jpg)

*Foto 3 — Ușa unui seif de bancă: secretele se păstrează într-un singur loc, bine păzit. Sursa: Buffy May, Wikimedia Commons, licență CC BY-SA 2.0 (https://commons.wikimedia.org/wiki/File:Vault_door_-_Reserve_Bank_Museum_-_Wellington,_New_Zealand.jpg).*

#### 💡 Analogia QualiAdept: „Plicul sigilat”

O parolă de staging e ca un **plic sigilat** cu cifrul seifului. Îl ții într-un sertar încuiat (`600`), nu îl lipești pe monitor (`644`), nu îl fotocopiezi în dosarul proiectului (Git) și nu îl citești cu voce tare în ședință (`set -x`, `echo`). Iar când nu mai ai nevoie de el, îl distrugi, și schimbi cifrul dacă bănuiești că l-a văzut cineva.

---

#### 🕵️ Ochiul de Tester: caută secretele ca pe bug-uri

La un audit sau la revizuirea unui proiect de automatizare, caută explicit: fișiere `.env`, `*.pem`, `id_rsa`, `credentials*.json` cu permisiuni largi (`find ... -perm /077`), secrete în istoricul Git (`git log -p | grep -i -E 'password|token|secret'`, sau unelte dedicate ca gitleaks), `ENV` cu parole în Dockerfile, `set -x` în scripturi care folosesc tokenuri. Un secret găsit e un defect de severitate mare chiar dacă „e doar mediul de test”: mediile de test sunt adesea poarta de intrare spre restul rețelei.

---

#### ⌨️ Terminal QualiAdept: securizează runner-ul

Pe laborator (sau în terminalul LMS, pe căile echivalente):

1. Listează `~/.ssh` și repară permisiunile directorului și ale cheii private.
2. Fă `/app/.env` privat și verifică cu `stat -c '%a %n'`.
3. Scrie comanda `find` care confirmă că nu mai există niciun `.env` sau cheie privată cu drepturi pentru grup sau ceilalți.

Soluțiile sunt în Anexă (Exercițiul 4.7).

## **Capitolul 9: Matricea de Decizie QualiAdept 🧭**

**🧠 Perspectivă**

Mesajele de eroare legate de permisiuni sunt puține și repetitive, dar fiecare are o cauză și o reparație precisă. Matricea de mai jos pornește de la **simptomul** pe care îl vezi în terminal sau în log-ul de CI și te duce la reparația corectă, ocolind „reparațiile” care creează probleme noi.

| Simptom | Cauza probabilă | Diagnostic | Reparația corectă | Anti-pattern |
|---|---|---|---|---|
| `./script.sh: Permission denied` (126) | lipsește bitul `x` | `ls -l script.sh` | `chmod u+x` / `755` și `git update-index --chmod=+x` | `chmod 777`, `sudo ./script.sh` |
| `script.sh: command not found` (127) | lipsește `./`, directorul nu e în `PATH` | `echo $PATH` | `./script.sh` sau calea completă | adăugarea lui `.` în `PATH` |
| `bash\r: No such file` / `bad interpreter` | sfârșituri de rând Windows | `head -n 1 f \| od -c` | `sed -i 's/\r$//'`, `.gitattributes` | rularea cu `bash` ca ocolire permanentă |
| `cat: f: Permission denied` | lipsește `r` pentru categoria ta | `ls -l f`, `id` | `chmod`, grupul potrivit | `chmod 777` |
| `cd: dir: Permission denied` | lipsește `x` pe director | `ls -ld dir`, `namei -l cale` | `chmod u+x dir` / `755` | `chmod -R 777` |
| nu poți crea/șterge fișiere într-un director | lipsește `w` pe **director** | `ls -ld dir` | `chmod u+w dir` sau proprietarul corect | `sudo rm` |
| `Operation not permitted` la `chown` | doar root schimbă proprietarul | `id` | `sudo chown` (cu drepturi) sau containerul cu `--user` | `sudo` peste tot în pipeline |
| fișiere `root` în workspace-ul de CI | container rulat ca root | `ls -ln` | `USER` în Dockerfile, `--user "$(id -u):$(id -g)"` | `sudo rm -rf` la curățare |
| `UNPROTECTED PRIVATE KEY FILE` | cheia privată e lizibilă pentru alții | `ls -l ~/.ssh` | `chmod 700 ~/.ssh`, `chmod 600` pe cheie | `StrictModes no`, chei fără parolă copiate peste tot |
| secret lizibil pentru toți | `umask 022` la creare | `find -perm /077` | `(umask 077; …)`, `chmod 600` | „e doar mediul de test” |
| testele negative de acces trec mereu | testele rulează ca root | `id` în log | utilizator obișnuit în container | ignorarea testelor „care trec oricum” |

#### 🧪 Exercițiu de reflexie

Gândește-te la ultimul job de CI picat din cauza unei probleme de mediu. Cum l-ai fi diagnosticat cu matricea de mai sus? Care ar fi fost „reparația rapidă” tentantă și ce problemă nouă ar fi creat?

## **Capitolul 10: 🛡️ The Tester's Eye & AI Guardrails**

**🧠 Perspectivă**

Când lipești un `Permission denied` într-un asistent AI, primești aproape întotdeauna un răspuns care „face eroarea să dispară”. Problema este că, în lumea permisiunilor, cea mai rapidă cale de a face o eroare să dispară este să **dezactivezi securitatea**: `chmod 777`, `sudo`, rularea ca root. Comanda funcționează, testul trece, iar defectul de securitate rămâne în pipeline luni de zile.

### 10.1 Opt sugestii AI care „rezolvă” problema greșit

| # | Sugestia AI (problematică) | Ce e greșit | Varianta corectă |
|---|---|---|---|
| 1 | `chmod -R 777 /opt/app` | oricine poate modifica orice, inclusiv scripturile rulate de CI | permisiuni minime: `755` pe scripturi, `644` pe date, proprietarul corect |
| 2 | `sudo ./run_tests.sh` | testele rulează ca root: rezultate de permisiuni false, fișiere root în workspace | `chmod u+x run_tests.sh`, rulare ca utilizator obișnuit |
| 3 | `sudo chmod 666 /var/run/docker.sock` | acces la Docker = acces root pe mașină pentru oricine | adăugarea utilizatorului în grupul `docker` (cu înțelegerea riscului) sau Docker rootless |
| 4 | `chmod 600 ~/.ssh` | directorul fără `x` nu mai poate fi traversat, SSH nu mai găsește cheile | `chmod 700 ~/.ssh`, `chmod 600` pe cheia privată |
| 5 | `ssh -o StrictHostKeyChecking=no ...` în CI | dezactivează verificarea identității serverului (atac man-in-the-middle) | `known_hosts` pregătit în pas separat, din sursă de încredere |
| 6 | `ENV DB_PASSWORD=...` în Dockerfile | parola rămâne în straturile imaginii, vizibilă cu `docker history` | secret injectat la rulare (variabilă de CI, `--env-file` cu `600`) |
| 7 | `echo "Token: $API_TOKEN"` sau `set -x` „pentru debug” | secretul ajunge în log-ul pipeline-ului | afișează doar lungimea (`${#API_TOKEN}`) sau un indicator „setat/nesetat” |
| 8 | `curl -fsSL https://.../install.sh \| sudo bash` | cod necitit, rulat imediat ca root | descarci, citești, verifici suma de control, apoi rulezi fără `sudo` dacă se poate |

### 10.2 Întrebările de control înainte să aplici o „reparație” de permisiuni

1. **Cine** trebuie să aibă acces și **la ce**? Scrie răspunsul înainte să scrii comanda.
2. Comanda propusă dă acces **mai larg** decât e nevoie (`777`, `-R`, `sudo`, `--privileged`)?
3. Ce se întâmplă cu **testele negative** dacă aplic schimbarea (mai dovedesc ceva)?
4. Schimbarea ajunge în **Git** / în imagine, sau doar pe mașina mea?
5. Am lipit în chat **date reale** (chei, tokenuri, host-uri interne)? Dacă da, consideră secretul compromis și rotește-l.

#### 🕵️ Ochiul de Tester: cere asistentului AI și „de ce”, nu doar „cum”

Un prompt mai bun decât „cum scap de Permission denied?” este: „**ce utilizator** rulează procesul, **ce drept lipsește** și care e **cea mai restrictivă** schimbare care rezolvă problema?”. Un asistent care răspunde cu `chmod 777` la o asemenea întrebare îți arată exact cât de mult să ai încredere în el.

---

> 💡 Știai că? Nu lipi niciodată într-un chat (AI sau nu) conținutul unui fișier `.env`, al unei chei private sau un token, „ca să vezi dacă e formatat corect”. Din momentul în care un secret a părăsit mediul controlat, procedura corectă este să-l consideri compromis și să-l înlocuiești (*rotation*). Pentru întrebări despre format, dă exemple cu valori false: `API_TOKEN=xxxx`.

## **Capitolul 11: 💻 Provocări Interactive în Terminal**

**🧠 Perspectivă**

Teoria fără exercițiu se uită în câteva zile. Provocările de mai jos rulează direct în **terminalul interactiv din LMS** (pagina Sesiunii 4 pe lms.qualiadept.eu): scrii comenzile în editor, apeși **Rulează** și vezi ieșirea, apoi **Verifică**, iar LMS-ul rulează testele automate descrise la fiecare provocare. Fiecare provocare pornește din același sistem de fișiere de laborator (`/var/log/app.log`, `/var/log/nginx_access.log`, `/app/users.csv`, `/app/config.json`, `/tmp` gol), deci ce ai creat într-o provocare nu se păstrează în următoarea.

> 💡 Știai că? Testele LMS verifică **rezultatul**, nu forma exactă a comenzii: conținutul ieșirii (stdout), fișierele create și, la unele provocări, codul de ieșire. Orice soluție corectă trece, nu doar cea din Anexă. Soluțiile de referință au fost rulate și pe **bash 5.2 real**, pornind de la aceleași fișiere, iar rezultatul lor apare în Anexă.

### Provocarea 1: Securizează cheia SSH a runner-ului

**Scenariu:** Clientul SSH refuză cheile private cu permisiuni prea largi („UNPROTECTED PRIVATE KEY FILE”) – deploy-ul de test pică înainte să înceapă.

**Dificultate:** ușor · **Concepte:** chmod 700 · chmod 600 · mkdir · ls -la  
**Material:** Sesiunea 4 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s4-c1"
  :title="linux_s4_c1_title"
  :description="linux_s4_c1_description"
  :initial-code="linux_s4_c1_initialCode"
  :test-cases="linux_s4_c1_tests"
  :solution="linux_s4_c1_solution"
  :hint="linux_s4_c1_hint"
/>

---

### Provocarea 2: Scriptul de smoke care „nu pornește”

**Scenariu:** Un coleg a pus scriptul în repo, dar fără bitul x. Job-ul de CI pică cu exit code 126 – tu repari cauza, nu ocolești cu sudo.

**Dificultate:** ușor · **Concepte:** ./script · Permission denied · chmod u+x · shebang  
**Material:** Sesiunea 4 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s4-c2"
  :title="linux_s4_c2_title"
  :description="linux_s4_c2_description"
  :initial-code="linux_s4_c2_initialCode"
  :test-cases="linux_s4_c2_tests"
  :solution="linux_s4_c2_solution"
  :hint="linux_s4_c2_hint"
/>

---

### Provocarea 3: Configurația nu e pentru toată lumea

**Scenariu:** Auditul de securitate a găsit fișierul de configurare (cu host-ul bazei de date) lizibil pentru orice utilizator de pe serverul de test.

**Dificultate:** mediu · **Concepte:** chmod 640 · stat -c %a · octal  
**Material:** Sesiunea 4 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s4-c3"
  :title="linux_s4_c3_title"
  :description="linux_s4_c3_description"
  :initial-code="linux_s4_c3_initialCode"
  :test-cases="linux_s4_c3_tests"
  :solution="linux_s4_c3_solution"
  :hint="linux_s4_c3_hint"
/>

---

### Provocarea 4: Repară raportul 777 cu notația simbolică

**Scenariu:** 777 „ca să meargă” este un anti-pattern clasic în mediile de test. Notația simbolică arată explicit intenția la code review.

**Dificultate:** mediu · **Concepte:** chmod u=,g=,o= · chmod go-w · simbolic vs octal / symbolic vs octal  
**Material:** Sesiunea 4 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s4-c4"
  :title="linux_s4_c4_title"
  :description="linux_s4_c4_description"
  :initial-code="linux_s4_c4_initialCode"
  :test-cases="linux_s4_c4_tests"
  :solution="linux_s4_c4_solution"
  :hint="linux_s4_c4_hint"
/>

---

### Provocarea 5: Kitul de deploy pentru pipeline

**Scenariu:** Runner-ul e partajat de mai multe echipe: secretele nu au voie să fie lizibile de alții, iar scriptul de deploy trebuie să fie executabil doar de echipa ta.

**Dificultate:** avansat · **Concepte:** chmod 700/600/750 · secrete CI / CI secrets · bash script.sh vs ./script.sh · [ -x ]  
**Material:** Sesiunea 4 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s4-c5"
  :title="linux_s4_c5_title"
  :description="linux_s4_c5_description"
  :initial-code="linux_s4_c5_initialCode"
  :test-cases="linux_s4_c5_tests"
  :solution="linux_s4_c5_solution"
  :hint="linux_s4_c5_hint"
/>

## **Capitolul 12: Recapitulare, fișa de comenzi și misiunea practică 🎯**

**🧠 Perspectivă**

Permisiunile par la început un subiect de administratori, dar ai văzut că fiecare dintre ele se traduce într-un scenariu de testare: un job de CI picat cu 126, o cheie SSH ignorată, un raport scris de root, un test negativ care minte, un token ajuns în log. Iată totul pe o singură pagină.

### 12.1 Fișa de comenzi a sesiunii

| Comandă | Ce face | Exemplu din sesiune |
|---|---|---|
| `whoami` / `id` / `groups` | cine ești, uid, gid, grupuri | `id` → `uid=999(qa-tester) ...` |
| `/etc/passwd`, `/etc/group` | utilizatorii și grupurile sistemului | `cut -d: -f1,3,6,7 /etc/passwd` |
| `ls -l` / `ls -ld` / `ls -la` | permisiuni, proprietar, grup | `ls -ld /tmp` → `drwxrwxrwt` |
| `stat -c '%a %A %U:%G %n'` | permisiuni în octal și simbolic, pentru scripturi | `stat -c %a /app/.env` → `600` |
| `chmod u+x`, `go-w`, `u=rw,g=r,o=` | modificare simbolică | `chmod u+x run_smoke.sh` |
| `chmod 755 / 644 / 600 / 700 / 640 / 750` | stare completă, octal | `chmod 600 ~/.ssh/id_ed25519` |
| `chmod -c`, `-v`, `-R`, `X` | raportare, recursiv, `x` doar pe directoare | `chmod -R u=rwX,go=rX proj` |
| `umask` / `(umask 077; …)` | permisiunile implicite la creare | `(umask 077; echo T > /tmp/t.env)` |
| `chown` / `chgrp` | schimbă proprietarul / grupul (doar root) | `sudo chown -R tester:tester reports` |
| `chmod 2775 dir` / `1777` | setgid pe director / sticky | `/tmp` → `1777` |
| `sudo -l` / `sudo cmd` | ce ai voie să rulezi ca root / rulează o comandă | `sudo systemctl restart qa-app` |
| `find -perm -o=w` / `-perm /077` | caută fișiere prea deschise | `find /app -name .env -perm /077` |
| `head -n 1 f \| od -c` / `sed -i 's/\r$//'` | detectează / repară `\r` de Windows | shebang `bash\r` |
| `USER`, `--user "$(id -u):$(id -g)"` | containere fără root | Dockerfile de test |

### 12.2 Cele cinci idei de reținut

1. **Trei categorii, o singură verificare:** proprietar, grup sau ceilalți, prima care se potrivește. Root e excepția.
2. **Pe director, `x` înseamnă „pot trece”, iar `w` înseamnă „pot crea și șterge”.** Ștergerea unui fișier ține de director.
3. **126 = fără `x`, 127 = negăsit (sau `bash\r`).** Repari cauza (bitul `x` în Git, sfârșiturile de rând), nu ocolești cu `sudo`.
4. **Secretele: `700` pe director, `600` pe fișier, create direct cu `umask 077`, niciodată în Git sau în log.**
5. **Privilegiu minim:** testele și containerele rulează ca utilizator obișnuit; `777` și `sudo` peste tot sunt defecte, nu reparații.

### 12.3 Misiunea practică: auditul runner-ului de test

**Context.** Runner-ul partajat al echipei a fost configurat în grabă. Pipeline-ul de smoke pică cu `Permission denied`, conexiunea SSH spre staging e refuzată, iar auditul de securitate a semnalat „fișiere cu secrete lizibile pentru toți”. Ți se cere un script care **verifică** permisiunile esențiale și, la cerere, le **repară**.

**Cerințe.** Scrie scriptul `audit_perms.sh` care:

1. verifică modurile exacte: `~/.ssh` = `700`, cheia privată = `600`, cheia publică = `644`, `/app/.env` = `600`, `/app/smoke_test.sh` și `/app/run_tests.sh` = `755`, `/app/reports` = `750`;
2. afișează pentru fiecare `OK` sau `GREȘIT`, cu modul găsit și cel așteptat;
3. caută în `/app` și în `$HOME` orice fișier sau director pe care **oricine** îl poate scrie;
4. cu variabila `FIX=1`, repară tot ce a găsit;
5. se termină cu codul 0 dacă totul e în regulă și cu 1 dacă există probleme (ca pasul de CI să devină roșu).

**Criterii de succes.** Pe laboratorul „stricat” (`/app/reports` 777, `/app/.env` 666, `~/.ssh` 755, cheia 644, `smoke_test.sh` 644), prima rulare raportează 7 probleme și codul 1. După `FIX=1`, o nouă rulare raportează 0 probleme și codul 0. Scriptul începe cu `set -euo pipefail` și nu folosește `sudo` și nici `777`.

**Indicii.** `stat -c '%a'` pentru modul curent, o funcție `check <cale> <mod>`, `find ... -perm -o=w` pentru partea a treia, `[[ ... ]]` pentru codul de ieșire final. Soluția completă, rulată pe bash real, este în Anexă.

### 12.4 Ce urmează

În Sesiunea 5 trecem de la fișiere la **procese**: ce rulează pe mașină, cum găsești procesul care ocupă un port, cum oprești curat un serviciu de test și cum diagnostichezi o mașină care „merge greu”. Vei regăsi utilizatorii din această sesiune: fiecare proces rulează cu identitatea unui utilizator, iar `ps` îți arată care.

## **Capitolul Bonus: Incidente reale 🔥**

**🧠 Perspectivă**

Cele trei incidente de mai jos au un numitor comun: în niciunul nu a fost nevoie de un atac spectaculos asupra criptografiei. A fost suficient un secret lăsat într-un loc greșit, o eroare într-un program cu privilegii mari și un rol cu mai multe drepturi decât avea nevoie.

### Incidentul 1: Uber: chei de acces într-un depozit de cod (2016)

**Ce s-a întâmplat.** În 2016, doi atacatori au obținut acces la un depozit privat de cod de pe GitHub folosit de inginerii Uber. În cod au găsit **chei de acces AWS** scrise direct în fișiere. Cu ele au intrat în spațiul de stocare din cloud al companiei și au descărcat date despre aproximativ **57 de milioane** de pasageri și șoferi, inclusiv numerele permiselor de conducere a circa 600.000 de șoferi din SUA. Compania a plătit atacatorilor 100.000 de dolari, prezentați drept „recompensă pentru bug-uri”, și a făcut publică breșa abia în noiembrie 2017. Au urmat un acord de 148 de milioane de dolari cu statele americane, un acord extins cu Comisia Federală pentru Comerț (FTC) și, în 2022, condamnarea fostului șef al securității pentru ascunderea incidentului.

**Legătura cu sesiunea.** Cheia de acces era un **secret**, iar locul ei nu era un fișier de cod, ci un seif de secrete, cu drepturi minime și rotație periodică. Toate regulile din Capitolul 8 („nu în Git”, „drepturi minime”, „durată de viață scurtă”) existau și atunci.

**Lecția pentru testeri.** Proiectele de automatizare a testelor sunt **exact** locul în care apar secrete în cod: chei de staging „temporare”, tokenuri de API copiate într-un `config.py`, parole în fișierele de date de test. Adaugă în pipeline un scanner de secrete și tratează orice cheie găsită ca pe un defect critic, chiar dacă „e doar pentru test”.

![Foto 4 — Birourile Uber din Mission Bay, San Francisco](/images/sessions/linux-for-testing/photos/lx_s4_uber.jpg)

*Foto 4 — Birourile Uber din Mission Bay, San Francisco (2020). Breșa din 2016 a pornit de la chei de acces lăsate în cod. Sursa: HaeB, Wikimedia Commons, licență CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Uber_offices,_Mission_Bay_(July_2020)_-2.jpg).*

### Incidentul 2: Baron Samedit: o eroare în `sudo`, ascunsă aproape 10 ani (2021)

**Ce s-a întâmplat.** Pe 26 ianuarie 2021, echipa de cercetare a companiei **Qualys** a publicat vulnerabilitatea **CVE-2021-3156**, poreclită „Baron Samedit”. Era o depășire de buffer (*heap buffer overflow*) în felul în care `sudo` interpreta argumentele terminate cu un backslash, atunci când rula în modul `sudoedit -s`. Prin ea, **orice utilizator local**, chiar și unul care **nu** figura în `sudoers`, putea obține drepturi de root. Codul vulnerabil fusese introdus în iulie 2011 (sudo 1.8.2) și a afectat versiunile până la 1.9.5p1, deci aproape toate distribuțiile Linux din ultimii zece ani. Corecția a apărut în sudo 1.9.5p2.

**Legătura cu sesiunea.** `sudo` este programul care decide cine devine root. Rulează cu setuid root (Capitolul 7), deci orice eroare în el devine o eroare de securitate. Este motivul pentru care privilegiul minim nu înseamnă doar „puțini oameni în sudoers”, ci și „cât mai puține programe care rulează ca root” și **actualizări** aplicate repede.

**Lecția pentru testeri.** Qualys a publicat și un test simplu, pe care îl poate rula orice utilizator fără risc: `sudoedit -s /`. Pe un sistem vulnerabil, răspunsul începe cu `sudoedit:` (o eroare despre fișier), iar pe unul corectat afișează mesajul de utilizare (`usage:`). Exemplul este **verificat static**, după avertismentul publicat de Qualys. Un tester care are acces la mediile de test poate include asemenea verificări de versiune în checklist-ul de mediu, la fel cum verifică versiunea aplicației.

### Incidentul 3: Capital One: un rol cu prea multe permisiuni (2019)

**Ce s-a întâmplat.** În martie 2019, o fostă angajată a unui furnizor de cloud a exploatat o configurare greșită a unui **firewall pentru aplicații web** folosit de banca americană **Capital One**. Printr-o vulnerabilitate de tip SSRF (*server-side request forgery*), a făcut serverul să-i dezvăluie credențialele temporare ale **rolului** cu care rula firewall-ul. Problema decisivă: rolul avea drepturi să **listeze și să citească** sute de containere de stocare cu date, de care un firewall nu avea nicio nevoie. Au fost expuse informații despre aproximativ **106 milioane** de persoane din SUA și Canada. Breșa a fost anunțată pe 29 iulie 2019, iar autoritatea americană de supraveghere bancară (OCC) a amendat banca cu 80 de milioane de dolari în 2020.

**Legătura cu sesiunea.** Este **principiul privilegiului minim** la scară de cloud. Un rol de firewall cu acces la datele clienților este echivalentul unui `chmod -R 777` sau al unui container de test rulat ca root: totul merge, până când cineva găsește o ușă.

**Lecția pentru testeri.** În testele de securitate și de configurare, nu verifica doar că o componentă **poate** face ce trebuie, ci și că **nu poate** face ce nu trebuie: tokenul folosit de testele de API poate șterge date? Contul de serviciu al aplicației poate citi alte baze de date? Aceste teste negative de autorizare sunt cele care ar fi prins problema.

![Foto 5 — Sediul Capital One din McLean, Virginia](/images/sessions/linux-for-testing/photos/lx_s4_capitalone.jpg)

*Foto 5 — Sediul Capital One din McLean, Virginia. În 2019, un rol cu prea multe drepturi a transformat o configurare greșită într-o breșă majoră. Sursa: ajay_suresh, Wikimedia Commons, licență CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Capital_One_Headquarters_(53890423203).jpg).*

## **Anexa: Soluții**

### Exercițiul 4.1: identitatea ta (Capitolul 1)

```console
qa-tester@ubuntu:~$ whoami
qa-tester
qa-tester@ubuntu:~$ id
uid=999(qa-tester) gid=999(qa-tester) groups=999(qa-tester)
qa-tester@ubuntu:~$ grep '/usr/sbin/nologin$' /etc/passwd | cut -d: -f1
daemon
bin
sys
games
man
lp
mail
news
uucp
proxy
www-data
backup
list
irc
_apt
nobody
qa-tester@ubuntu:~$ wc -l < /etc/passwd
20
```

Pe mașina de laborator, 16 conturi au shell-ul `/usr/sbin/nologin`: sunt conturi de serviciu (`www-data`, `nobody`, `_apt`…), cu care nu se poate face login interactiv. Mașina are 20 de utilizatori în total.

### Exercițiul 4.2: citește, apoi verifică (Capitolul 2)

`-rwxr-x---`: fișier; proprietarul citește, scrie, execută; grupul citește și execută; ceilalți nimic. `drwx------`: director privat al proprietarului. `-rw-rw-r--`: proprietarul și grupul citesc și scriu, ceilalți doar citesc.

```console
qa-tester@ubuntu:~$ ls -l /app
total 24
-rw-r--r-- 1 qa-tester qa-tester  162 Dec  5 09:00 config.json
drwxr-xr-x 2 qa-tester qa-tester 4096 Dec  5 09:00 reports
-rwxr-xr-x 1 qa-tester qa-tester  574 Dec  5 09:00 run_tests.sh
-rw-r--r-- 1 qa-tester qa-tester  221 Dec  5 09:00 smoke_test.sh
-rw-r--r-- 1 qa-tester qa-tester  801 Dec  5 09:00 test_results.csv
-rw-r--r-- 1 qa-tester qa-tester  205 Dec  5 09:00 users.csv
qa-tester@ubuntu:~$ ls -ld /tmp
drwxrwxrwt 2 qa-tester qa-tester 4096 Dec  5 09:00 /tmp
qa-tester@ubuntu:~$ echo demo > /tmp/demo.txt
qa-tester@ubuntu:~$ chmod 000 /tmp/demo.txt
qa-tester@ubuntu:~$ cat /tmp/demo.txt
cat: /tmp/demo.txt: Permission denied
qa-tester@ubuntu:~$ chmod 644 /tmp/demo.txt
qa-tester@ubuntu:~$ cat /tmp/demo.txt
demo
```

Singurul fișier din `/app` care poate fi rulat direct este `run_tests.sh` (are `x`). `/tmp` are bitul sticky (`t`).

### Exercițiul 4.3: traduceri și reparații (Capitolul 3)

`rwxr-x---` = **750**, `rw-r--r--` = **644**, `rw-------` = **600**, `rwx------` = **700**. `750` = `rwxr-x---`, `640` = `rw-r-----`, `711` = `rwx--x--x`.

```console
qa-tester@ubuntu:~$ touch /tmp/report.html
qa-tester@ubuntu:~$ chmod 777 /tmp/report.html
qa-tester@ubuntu:~$ chmod u=rw,g=r,o= /tmp/report.html
qa-tester@ubuntu:~$ stat -c '%a %A %n' /tmp/report.html
640 -rw-r----- /tmp/report.html
```

### Exercițiul 4.4: scriptul care nu pornește (Capitolul 4)

```console
qa-tester@ubuntu:~$ echo '#!/bin/bash' > /tmp/check.sh
qa-tester@ubuntu:~$ echo 'echo "CHECK OK"' >> /tmp/check.sh
qa-tester@ubuntu:~$ /tmp/check.sh; echo "rc=$?"
bash: /tmp/check.sh: Permission denied
rc=126
qa-tester@ubuntu:~$ chmod u+x /tmp/check.sh
qa-tester@ubuntu:~$ /tmp/check.sh
CHECK OK
qa-tester@ubuntu:~$ stat -c '%a %n' /tmp/check.sh
744 /tmp/check.sh
```

Prima rulare dă `Permission denied` și codul **126**. `u+x` adaugă `x` doar proprietarului: `644` devine **`744`** (`rwxr--r--`).

### Exercițiul 4.5: calculează înainte să rulezi (Capitolul 5)

Cu `umask 027`: fișierul = `666 − 027` → **640** (`rw-r-----`), directorul = `777 − 027` → **750** (`rwxr-x---`).

```console
qa-tester@ubuntu:~$ umask 027
qa-tester@ubuntu:~$ touch /tmp/f027.txt && mkdir /tmp/d027
qa-tester@ubuntu:~$ ls -ld /tmp/f027.txt /tmp/d027
drwxr-x--- 2 qa-tester qa-tester 4096 Dec  5 14:45 /tmp/d027
-rw-r----- 1 qa-tester qa-tester    0 Dec  5 14:45 /tmp/f027.txt
qa-tester@ubuntu:~$ umask 022
qa-tester@ubuntu:~$ (umask 077; echo '{}' > /tmp/creds.json)
qa-tester@ubuntu:~$ stat -c '%a %n' /tmp/creds.json
600 /tmp/creds.json
```

### Exercițiul 4.6: biții speciali (Capitolul 6)

```console
qa-tester@ubuntu:~$ stat -c '%a %A %n' /tmp
1777 drwxrwxrwt /tmp
qa-tester@ubuntu:~$ mkdir /tmp/team_reports
qa-tester@ubuntu:~$ chmod 2770 /tmp/team_reports
qa-tester@ubuntu:~$ ls -ld /tmp/team_reports
drwxrws--- 2 qa-tester qa-tester 4096 Dec  5 14:44 /tmp/team_reports
```

`/tmp` are **sticky bit** (`1777`, `t` la final). `2770` produce `drwxrws---`: `s` în tripletul grupului (setgid), iar ceilalți nu au acces. `chmod 777` ar scoate setgid-ul și ar da acces de scriere oricui, inclusiv posibilitatea de a șterge rapoartele altora (fără sticky bit).

### Exercițiul 4.7: securizează runner-ul (Capitolul 8)

```console
qa-tester@ubuntu:~$ ls -la ~/.ssh
total 16
drwxr-xr-x 2 qa-tester qa-tester 4096 Dec  5 09:00 .
drwxr-xr-x 4 qa-tester qa-tester 4096 Dec  5 09:00 ..
-rw-r--r-- 1 qa-tester qa-tester  141 Dec  5 09:00 id_ed25519
-rw-r--r-- 1 qa-tester qa-tester   72 Dec  5 09:00 id_ed25519.pub
qa-tester@ubuntu:~$ chmod 700 ~/.ssh
qa-tester@ubuntu:~$ chmod 600 ~/.ssh/id_ed25519
qa-tester@ubuntu:~$ chmod 600 /app/.env
qa-tester@ubuntu:~$ stat -c '%a %n' ~/.ssh ~/.ssh/id_ed25519 /app/.env
700 /home/qa-tester/.ssh
600 /home/qa-tester/.ssh/id_ed25519
600 /app/.env
qa-tester@ubuntu:~$ find /app /home/qa-tester \( -name '.env' -o -name 'id_*' ! -name '*.pub' \) -type f -perm /077 | wc -l
0
```

### Misiunea practică: auditul runner-ului (Capitolul 12)

```bash
#!/usr/bin/env bash
# audit_perms.sh – verifică (și, cu FIX=1, repară) permisiunile fișierelor sensibile ale unui runner de test
set -euo pipefail

FIX="${FIX:-0}"
problems=0

check() {                       # check <cale> <mod-așteptat>
  local path="$1" want="$2" have
  if [[ ! -e "$path" ]]; then
    echo "LIPSĂ   $path" >&2; problems=$((problems + 1)); return 0
  fi
  have="$(stat -c '%a' "$path")"
  if [[ "$have" == "$want" ]]; then
    printf 'OK      %4s  %s\n' "$have" "$path"
  else
    printf 'GREȘIT  %4s  %s (așteptat %s)\n' "$have" "$path" "$want"
    problems=$((problems + 1))
    if [[ "$FIX" == "1" ]]; then chmod "$want" "$path"; printf '        → reparat: %s\n' "$want"; fi
  fi
}

check "$HOME/.ssh"                700
check "$HOME/.ssh/id_ed25519"     600
check "$HOME/.ssh/id_ed25519.pub" 644
check /app/.env                   600
check /app/smoke_test.sh          755
check /app/run_tests.sh           755
check /app/reports                750

# Nimic din /app sau din HOME nu trebuie să poată fi scris de oricine
while IFS= read -r f; do
  printf 'GREȘIT  %4s  %s (scriere pentru toți)\n' "$(stat -c '%a' "$f")" "$f"
  problems=$((problems + 1))
  if [[ "$FIX" == "1" ]]; then chmod o-w "$f"; echo "        → reparat: o-w"; fi
done < <(find /app "$HOME" -perm -o=w ! -type l)

echo "Probleme găsite: $problems"
[[ "$FIX" == "1" || "$problems" -eq 0 ]]
```

Rularea pe laboratorul „stricat” (`/app/reports` 777, `/app/.env` 666, `~/.ssh` 755):

```console
qa-tester@ubuntu:~$ bash audit_perms.sh
GREȘIT   755  /home/qa-tester/.ssh (așteptat 700)
GREȘIT   644  /home/qa-tester/.ssh/id_ed25519 (așteptat 600)
OK       644  /home/qa-tester/.ssh/id_ed25519.pub
GREȘIT   666  /app/.env (așteptat 600)
GREȘIT   644  /app/smoke_test.sh (așteptat 755)
OK       755  /app/run_tests.sh
GREȘIT   777  /app/reports (așteptat 750)
GREȘIT   666  /app/.env (scriere pentru toți)
GREȘIT   777  /app/reports (scriere pentru toți)
Probleme găsite: 7
qa-tester@ubuntu:~$ echo $?
1
qa-tester@ubuntu:~$ FIX=1 bash audit_perms.sh
GREȘIT   755  /home/qa-tester/.ssh (așteptat 700)
        → reparat: 700
GREȘIT   644  /home/qa-tester/.ssh/id_ed25519 (așteptat 600)
        → reparat: 600
OK       644  /home/qa-tester/.ssh/id_ed25519.pub
GREȘIT   666  /app/.env (așteptat 600)
        → reparat: 600
GREȘIT   644  /app/smoke_test.sh (așteptat 755)
        → reparat: 755
OK       755  /app/run_tests.sh
GREȘIT   777  /app/reports (așteptat 750)
        → reparat: 750
Probleme găsite: 5
qa-tester@ubuntu:~$ bash audit_perms.sh
OK       700  /home/qa-tester/.ssh
OK       600  /home/qa-tester/.ssh/id_ed25519
OK       644  /home/qa-tester/.ssh/id_ed25519.pub
OK       600  /app/.env
OK       755  /app/smoke_test.sh
OK       755  /app/run_tests.sh
OK       750  /app/reports
Probleme găsite: 0
qa-tester@ubuntu:~$ echo $?
0
```

Prima rulare găsește 7 probleme (5 moduri greșite și 2 elemente cu drept de scriere pentru toți) și se termină cu 1. În modul `FIX=1`, scriptul repară modurile, iar căutarea „scriere pentru toți” nu mai găsește nimic, pentru că `chmod 600` și `chmod 750` au eliminat deja `w`-ul pentru ceilalți. De aceea raportează 5. A treia rulare confirmă: 0 probleme, cod 0.

### Soluțiile provocărilor interactive (Capitolul 11)

#### Provocarea 1 – Securizează cheia SSH a runner-ului (`linux-s4-c1`)

Soluția de referință, rulată pe bash real:

```console
qa-tester@ubuntu:~$ mkdir /home/qa-tester/.ssh
qa-tester@ubuntu:~$ chmod 700 /home/qa-tester/.ssh
qa-tester@ubuntu:~$ touch /home/qa-tester/.ssh/id_rsa
qa-tester@ubuntu:~$ chmod 600 /home/qa-tester/.ssh/id_rsa
qa-tester@ubuntu:~$ ls -la /home/qa-tester/.ssh
total 8
drwx------ 2 qa-tester qa-tester 4096 Dec  5 14:45 .
drwxr-xr-x 3 qa-tester qa-tester 4096 Dec  5 14:45 ..
-rw------- 1 qa-tester qa-tester    0 Dec  5 14:45 id_rsa
```

#### Provocarea 2 – Scriptul de smoke care „nu pornește” (`linux-s4-c2`)

Soluția de referință, rulată pe bash real:

```console
qa-tester@ubuntu:~$ cd /home/qa-tester
qa-tester@ubuntu:~$ echo '#!/bin/bash' > run_smoke.sh
qa-tester@ubuntu:~$ echo 'echo "SMOKE OK: 3/3 checks passed"' >> run_smoke.sh
qa-tester@ubuntu:~$ chmod 644 run_smoke.sh
qa-tester@ubuntu:~$ ./run_smoke.sh; echo "rc=$?"
bash: ./run_smoke.sh: Permission denied
rc=126
qa-tester@ubuntu:~$ chmod u+x run_smoke.sh
qa-tester@ubuntu:~$ ./run_smoke.sh
SMOKE OK: 3/3 checks passed
```

#### Provocarea 3 – Configurația nu e pentru toată lumea (`linux-s4-c3`)

Soluția de referință, rulată pe bash real:

```console
qa-tester@ubuntu:~$ stat -c "%a %A" /app/config.json
644 -rw-r--r--
qa-tester@ubuntu:~$ chmod 640 /app/config.json
qa-tester@ubuntu:~$ stat -c "%a %A" /app/config.json
640 -rw-r-----
```

#### Provocarea 4 – Repară raportul 777 cu notația simbolică (`linux-s4-c4`)

Soluția de referință, rulată pe bash real:

```console
qa-tester@ubuntu:~$ touch /tmp/report.html /tmp/run_tests.sh
qa-tester@ubuntu:~$ chmod 777 /tmp/report.html /tmp/run_tests.sh
qa-tester@ubuntu:~$ chmod u=rw,g=r,o= /tmp/report.html
qa-tester@ubuntu:~$ chmod u=rwx,g=rx,o= /tmp/run_tests.sh
qa-tester@ubuntu:~$ stat -c "%a %n" /tmp/report.html /tmp/run_tests.sh
640 /tmp/report.html
750 /tmp/run_tests.sh
```

#### Provocarea 5 – Kitul de deploy pentru pipeline (`linux-s4-c5`)

Soluția de referință, rulată pe bash real:

```console
qa-tester@ubuntu:~$ mkdir /tmp/ci
qa-tester@ubuntu:~$ chmod 700 /tmp/ci
qa-tester@ubuntu:~$ echo API_TOKEN=qa-demo-token > /tmp/ci/.env.ci
qa-tester@ubuntu:~$ chmod 600 /tmp/ci/.env.ci
qa-tester@ubuntu:~$ echo '#!/bin/bash' > /tmp/ci/deploy.sh
qa-tester@ubuntu:~$ echo 'echo "DEPLOY staging"' >> /tmp/ci/deploy.sh
qa-tester@ubuntu:~$ chmod 750 /tmp/ci/deploy.sh
qa-tester@ubuntu:~$ cd /tmp/ci
qa-tester@ubuntu:/tmp/ci$ ./deploy.sh
DEPLOY staging
```
