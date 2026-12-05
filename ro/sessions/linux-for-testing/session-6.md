---
title: "Sesiunea 6: Bash Scripting pentru QA & Integrare în CI/CD"
description: "Bash scripting pentru QA și integrare CI/CD: variabile, parametri, set -euo pipefail, if/case, bucle, funcții, pre-flight și GitHub Actions, cu 6 provocări interactive în terminal."
---

<script setup>
// linux-s6-c1
const linux_s6_c1_title = "Provocarea 1: Trei coduri de ieșire ale lui grep"
const linux_s6_c1_description = "Rulează grep -q de trei ori și afișează după fiecare codul de ieșire: ERROR în /var/log/app.log (găsit), FATAL în același fișier (negăsit) și ERROR în /var/log/missing.log (fișier inexistent). Format: found=…, notfound=…, missing=…."
const linux_s6_c1_hint = "grep -q ERROR /var/log/app.log; echo \"found=$?\" … $? conține codul ultimei comenzi; citește-l imediat."
const linux_s6_c1_initialCode = `# Afișează found=<cod>, notfound=<cod>, missing=<cod> (câte unul pe linie)
grep -q ERROR /var/log/app.log
`
const linux_s6_c1_solution = `grep -q ERROR /var/log/app.log; echo "found=$?"
grep -q FATAL /var/log/app.log; echo "notfound=$?"
grep -q ERROR /var/log/missing.log; echo "missing=$?"
`
const linux_s6_c1_tests = [{"name": "Găsit = 0", "type": "stdout_contains", "expected": "found=0"}, {"name": "Negăsit = 1", "type": "stdout_contains", "expected": "notfound=1"}, {"name": "Fișier lipsă = 2", "type": "stdout_contains", "expected": "missing=2"}, {"name": "grep a raportat fișierul lipsă pe stderr", "type": "stderr_contains", "expected": "No such file or directory"}]

// linux-s6-c2
const linux_s6_c2_title = "Provocarea 2: Script cu parametri și mesaj de utilizare"
const linux_s6_c2_description = "Scrie /tmp/count_level.sh care primește un nivel (ERROR, WARN…) și un fișier de log. Dacă nu primește exact 2 parametri, afișează pe stderr „Usage: <script> LEVEL FILE” și iese cu 2. Altfel afișează „LEVEL: N”. Rulează-l corect pe ERROR și apoi fără parametri, afișând codul de ieșire."
const linux_s6_c2_hint = "În script: if [ $# -ne 2 ]; then echo \"Usage: $0 LEVEL FILE\" >&2; exit 2; fi; count=$(grep -c \"$1\" \"$2\"); echo \"$1: $count\". Scrie-l cu cat > fișier << 'EOF' … EOF."
const linux_s6_c2_initialCode = `cat > /tmp/count_level.sh << 'EOF'
#!/bin/bash
# TODO: verifică $# (exact 2 parametri), altfel Usage pe stderr și exit 2
# TODO: numără liniile cu $1 din fișierul $2 și afișează "$1: N"
EOF
bash /tmp/count_level.sh ERROR /var/log/app.log
bash /tmp/count_level.sh; echo "rc=$?"
`
const linux_s6_c2_solution = `cat > /tmp/count_level.sh << 'EOF'
#!/bin/bash
if [ $# -ne 2 ]; then
  echo "Usage: $0 LEVEL FILE" >&2
  exit 2
fi
count=$(grep -c "$1" "$2")
echo "$1: $count"
EOF
bash /tmp/count_level.sh ERROR /var/log/app.log
bash /tmp/count_level.sh; echo "rc=$?"
`
const linux_s6_c2_tests = [{"name": "Rularea corectă: ERROR: 3", "type": "stdout_contains", "expected": "ERROR: 3"}, {"name": "Fără parametri: exit code 2", "type": "stdout_contains", "expected": "rc=2"}, {"name": "Mesajul Usage e pe stderr", "type": "stderr_contains", "expected": "Usage: /tmp/count_level.sh LEVEL FILE"}]

// linux-s6-c3
const linux_s6_c3_title = "Provocarea 3: Inventarul log-urilor cu o buclă for"
const linux_s6_c3_description = "Cu o buclă for peste /var/log/*.log scrie în /tmp/log_inventory.txt câte o linie „<nume fișier> <număr linii>” (doar numele, fără cale), apoi afișează inventarul."
const linux_s6_c3_hint = "for f in /var/log/*.log; do echo \"$(basename \"$f\") $(wc -l < \"$f\")\"; done > /tmp/log_inventory.txt"
const linux_s6_c3_initialCode = `# Pentru fiecare fișier: echo "$(basename "$f") $(wc -l < "$f")"; redirecționează toată bucla după done
for f in /var/log/*.log; do
  echo "$f"
done
`
const linux_s6_c3_solution = `for f in /var/log/*.log; do
  echo "$(basename "$f") $(wc -l < "$f")"
done > /tmp/log_inventory.txt
cat /tmp/log_inventory.txt
`
const linux_s6_c3_tests = [{"name": "app.log are 9 linii", "type": "file_regex", "expected": "^app\\.log 9\\n", "expectedPath": "/tmp/log_inventory.txt"}, {"name": "nginx_access.log are 7 linii", "type": "file_regex", "expected": "\\nnginx_access\\.log 7\\n$", "expectedPath": "/tmp/log_inventory.txt"}, {"name": "Inventarul e afișat", "type": "stdout_contains", "expected": "nginx_access.log 7"}]

// linux-s6-c4
const linux_s6_c4_title = "Provocarea 4: Scriptul de health check pentru CI"
const linux_s6_c4_description = "Scrie /tmp/healthcheck.sh: URL-ul vine din $1, implicit http://localhost:8080/health. Ia codul HTTP cu curl; la 200 afișează „OK <url>” și iese cu 0, altfel „FAIL <url> (HTTP <cod>)” și iese cu 1. Rulează-l, oprește serverul (kill 542) și rulează-l din nou, afișând codul de ieșire."
const linux_s6_c4_hint = "URL=${1:-http://localhost:8080/health}; code=$(curl -s -o /dev/null -w \"%{http_code}\" \"$URL\"); if [ \"$code\" = \"200\" ]; then … exit 0; else … exit 1; fi. Când serverul e oprit, curl -w dă 000."
const linux_s6_c4_initialCode = `cat > /tmp/healthcheck.sh << 'EOF'
#!/bin/bash
URL=\${1:-http://localhost:8080/health}
# TODO: code=$(curl ...) și if/else cu OK/FAIL și exit 0/1
echo "checking $URL"
EOF
chmod +x /tmp/healthcheck.sh
/tmp/healthcheck.sh; echo "rc=$?"
kill 542
/tmp/healthcheck.sh; echo "rc=$?"
`
const linux_s6_c4_solution = `cat > /tmp/healthcheck.sh << 'EOF'
#!/bin/bash
URL=\${1:-http://localhost:8080/health}
code=$(curl -s -o /dev/null -w "%{http_code}" "$URL")
if [ "$code" = "200" ]; then
  echo "OK $URL"
  exit 0
else
  echo "FAIL $URL (HTTP $code)"
  exit 1
fi
EOF
chmod +x /tmp/healthcheck.sh
/tmp/healthcheck.sh; echo "rc=$?"
kill 542
/tmp/healthcheck.sh; echo "rc=$?"
`
const linux_s6_c4_tests = [{"name": "Serviciul pornit: OK și rc=0", "type": "stdout_regex", "expected": "OK http://localhost:8080/health\\nrc=0"}, {"name": "Serviciul oprit: FAIL cu HTTP 000", "type": "stdout_contains", "expected": "FAIL http://localhost:8080/health (HTTP 000)"}, {"name": "Serviciul oprit: rc=1", "type": "stdout_regex", "expected": "\\(HTTP 000\\)\\nrc=1"}, {"name": "Scriptul e executabil (755)", "type": "file_mode", "expected": "755", "expectedPath": "/tmp/healthcheck.sh"}]

// linux-s6-c5
const linux_s6_c5_title = "Provocarea 5: Smoke pe mai multe endpoint-uri cu \"$@\""
const linux_s6_c5_description = "Scrie /tmp/smoke.sh care primește oricâte căi (ex. /health /api/v1/orders), afișează pentru fiecare „<cale> -> <cod HTTP>”, numără câte nu au răspuns 200, afișează „FAILS=N” și iese cu 0 doar dacă N este 0. Rulează-l pe /health /api/v1/orders /api/v1/missing și afișează codul de ieșire."
const linux_s6_c5_hint = "fails=0; for p in \"$@\"; do code=$(curl -s -o /dev/null -w \"%{http_code}\" \"http://localhost:8080$p\"); echo \"$p -> $code\"; [ \"$code\" = \"200\" ] || fails=$((fails+1)); done; echo \"FAILS=$fails\"; [ $fails -eq 0 ]"
const linux_s6_c5_initialCode = `cat > /tmp/smoke.sh << 'EOF'
#!/bin/bash
fails=0
# TODO: for p in "$@" … curl -w "%{http_code}" … echo "$p -> $code" … fails=$((fails+1))
echo "FAILS=$fails"
EOF
bash /tmp/smoke.sh /health /api/v1/orders /api/v1/missing; echo "rc=$?"
`
const linux_s6_c5_solution = `cat > /tmp/smoke.sh << 'EOF'
#!/bin/bash
fails=0
for p in "$@"; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:8080$p")
  echo "$p -> $code"
  if [ "$code" != "200" ]; then
    fails=$((fails+1))
  fi
done
echo "FAILS=$fails"
[ $fails -eq 0 ]
EOF
bash /tmp/smoke.sh /health /api/v1/orders /api/v1/missing; echo "rc=$?"
`
const linux_s6_c5_tests = [{"name": "/health -> 200", "type": "stdout_contains", "expected": "/health -> 200"}, {"name": "/api/v1/missing -> 404", "type": "stdout_contains", "expected": "/api/v1/missing -> 404"}, {"name": "Un singur eșec", "type": "stdout_contains", "expected": "FAILS=1"}, {"name": "Scriptul iese cu 1", "type": "stdout_contains", "expected": "rc=1"}]

// linux-s6-c6
const linux_s6_c6_title = "Provocarea 6: Pre-flight-ul de CI cu o funcție check"
const linux_s6_c6_description = "Scrie /tmp/preflight.sh cu o funcție check care rulează comanda primită (\"$@\"), afișează „PASS: <comanda>” sau „FAIL: <comanda>” și întoarce 1 la eșec. Verifică: config.json există, conține qa_ecommerce, /health răspunde (curl -sf), există /var/log/archive. La final afișează „FAILED=N” și ieși cu N. Rulează-l cu ieșirea în /tmp/preflight.log, afișează rc-ul și log-ul."
const linux_s6_c6_hint = "check() { if \"$@\" > /dev/null 2>&1; then echo \"PASS: $*\"; else echo \"FAIL: $*\"; return 1; fi; }  apoi  check test -f /app/config.json || FAILED=$((FAILED+1)) …  exit $FAILED"
const linux_s6_c6_initialCode = `cat > /tmp/preflight.sh << 'EOF'
#!/bin/bash
FAILED=0
check() {
  # TODO: rulează "$@" fără output; PASS/FAIL cu $*; return 1 la eșec
  echo "TODO: $*"
}
check test -f /app/config.json || FAILED=$((FAILED+1))
# TODO: încă 3 verificări (grep -q qa_ecommerce, curl -sf /health, test -d /var/log/archive)
echo "FAILED=$FAILED"
exit $FAILED
EOF
bash /tmp/preflight.sh > /tmp/preflight.log; echo "rc=$?"
cat /tmp/preflight.log
`
const linux_s6_c6_solution = `cat > /tmp/preflight.sh << 'EOF'
#!/bin/bash
FAILED=0
check() {
  if "$@" > /dev/null 2>&1; then
    echo "PASS: $*"
  else
    echo "FAIL: $*"
    return 1
  fi
}
check test -f /app/config.json || FAILED=$((FAILED+1))
check grep -q qa_ecommerce /app/config.json || FAILED=$((FAILED+1))
check curl -sf http://localhost:8080/health || FAILED=$((FAILED+1))
check test -d /var/log/archive || FAILED=$((FAILED+1))
echo "FAILED=$FAILED"
exit $FAILED
EOF
bash /tmp/preflight.sh > /tmp/preflight.log; echo "rc=$?"
cat /tmp/preflight.log
`
const linux_s6_c6_tests = [{"name": "Health check-ul trece", "type": "file_contains", "expected": "PASS: curl -sf http://localhost:8080/health", "expectedPath": "/tmp/preflight.log"}, {"name": "Lipsa arhivei e raportată", "type": "file_contains", "expected": "FAIL: test -d /var/log/archive", "expectedPath": "/tmp/preflight.log"}, {"name": "Un eșec în total", "type": "file_contains", "expected": "FAILED=1", "expectedPath": "/tmp/preflight.log"}, {"name": "Scriptul iese cu 1", "type": "stdout_contains", "expected": "rc=1"}, {"name": "config.json trece ambele verificări", "type": "file_regex", "expected": "PASS: test -f /app/config.json\\nPASS: grep -q qa_ecommerce /app/config.json", "expectedPath": "/tmp/preflight.log"}]
</script>

# **Sesiunea 6: Bash Scripting pentru QA & Integrare în CI/CD**

<CourseProgress :total="6" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/linux-for-testing/session-6.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/linux-for-testing/session-6-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă scripturile sesiunii (ZIP)</a>
  <a href="/downloads/linux-for-testing/QA_Linux_Trusa_Finala.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă Trusa Finală QA Linux (ZIP)</a>
</div>


În primele cinci sesiuni ai învățat comenzile: navigare, log-uri, pipe-uri, permisiuni, procese și rețea. În Sesiunea 5 ai scris deja primul script adevărat, `diag_report.sh`, care punea cap la cap cinci verificări și dădea un verdict. Această sesiune transformă comenzile în **unelte**: scripturi Bash robuste, care verifică mediul, pornesc testele, reîncearcă inteligent, scriu log-uri cu marcaj de timp și comunică prin **codul de ieșire** cu orice sistem de CI/CD.

La final, vei avea un mic „kit” pe care îl poți copia în orice proiect de testare: un script de *pre-flight* care refuză să pornească testele pe un mediu bolnav, un *health-check* care ridică o alertă când serviciul cade, un runner de verificări dintr-un CSV care scrie un raport JUnit, un workflow GitHub Actions care rulează totul la fiecare `push` și un `Dockerfile` pe `ubuntu:24.04`, ca să ruleze identic peste tot.

**La finalul sesiunii vei ști să:**

- scrii un script cu shebang-ul corect, să-l faci executabil și să-l rulezi în cele două moduri;
- folosești variabile, ghilimele și expansiuni (`${VAR:-implicit}`, `${F##*/}`, `$(cmd)`, `$(( ))`) fără capcanele clasice;
- citești argumente (`$1`, `$#`, `"$@"`) și opțiuni (`getopts`), cu un mesaj de utilizare clar;
- controlezi erorile cu `set -euo pipefail`, `$?`, `exit N`, `&&`, `||` și `trap`;
- iei decizii cu `if`, `[[ ]]`, `(( ))` și `case` și repeți cu `for`, `while read` și funcții;
- scrii o funcție de **retry** cu backoff exponențial și un **log** cu marcaj de timp;
- construiești un **pre-flight check** complet care verifică dependențele și pornește suita de teste;
- rulezi scripturile într-un workflow **GitHub Actions** și într-un container **Docker** `ubuntu:24.04`;
- scrii un **health-check** care alertează echipa când serviciul e căzut.

> 💡 Știai că? Ca în Sesiunea 5, toate ieșirile din blocurile de terminal sunt **reale**: scripturile au fost rulate pe 5 decembrie 2026 pe **Bash 5.2.21** (serviciul Wandbox). Am înlocuit doar calea temporară cu `/home/qa`, numele containerului cu `qa-runner` și utilizatorul cu `qa`. Workflow-ul GitHub Actions și `Dockerfile`-ul sunt **verificate static** (sintaxa YAML parsată automat, fiecare fișier și comandă referite verificate în arhivă, opțiunile confruntate cu documentația oficială), pentru că nu le putem rula în același container.

## **Capitolul 1: De la comenzi la scripturi: anatomia unui script Bash 📜**

**🧠 Perspectivă**

În Sesiunea 5 ai rulat de mână, comandă cu comandă, triajul unui backend căzut. A doua oară e plictisitor, a treia oară greșești un pas, iar la 2 noaptea, în CI, nu e nimeni care să le tasteze. Un script este o listă de comenzi care rulează identic de fiecare dată, pe orice mașină. Este primul pas de la „tester care știe Linux” la „tester care automatizează”.

### 1.1 De ce scripturi Bash în QA

Ai deja limbaje „serioase” de automatizare: Python (cursul Python for Test Automation), Java și Kotlin. De ce ai mai avea nevoie de Bash?

- **Bash există peste tot.** Pe orice server Linux, în orice container, pe orice runner de CI. Python sau Java pot lipsi. Bash, practic niciodată.
- **Este limba „lipiciului”.** Pipeline-urile de CI sunt, în fond, scripturi Bash: instalează, configurează, pornește servicii, rulează testele, colectează rapoartele. Pașii `run:` din GitHub Actions rulează implicit în Bash pe runner-ele Linux.
- **Este perfect pentru verificări de mediu.** Un *pre-flight* de 60 de rânduri de Bash nu are nevoie de nicio dependență și rulează în sub o secundă.

Regula de bun-simț este: **Bash pentru orchestrare și verificări de mediu, Python/Java pentru logica de test complexă.** Un script Bash de peste 200–300 de rânduri, cu structuri de date complicate, e un semn că ar trebui rescris în Python.

![Foto 1 — Brian Fox, autorul shell-ului Bash (1989), pentru proiectul GNU](/images/sessions/linux-for-testing/photos/lx_s6_brianfox.jpg)

*Foto 1 — Brian Fox, programatorul care a scris Bash („Bourne-Again SHell”) în 1989, ca shell liber al proiectului GNU. Numele face un joc de cuvinte cu Bourne shell-ul din Unix. Sursa: Lissa Liggett, Wikimedia Commons, licență CC BY 3.0*

> 💡 Știai că? „Bourne shell” (`sh`), strămoșul lui Bash, a fost scris de Stephen Bourne la Bell Labs și a apărut în Unix Version 7, în 1979. Multe dintre regulile pe care le înveți azi (`if … then … fi`, `case … esac`, `$1`, `$?`) au peste 45 de ani și funcționează identic.

![Foto 2 — Unix Version 7 rulând într-un simulator PDP-11: directorul /etc al anului 1979](/images/sessions/linux-for-testing/photos/lx_s6_unixv7.jpg)

*Foto 2 — Unix Version 7 (1979), prima versiune care a inclus Bourne shell-ul, rulând astăzi în simulatorul SIMH al unui calculator PDP-11. Pe ecran: conținutul directorului `/etc`. Sursa: Huihermit, Wikimedia Commons, licență CC0*

### 1.2 Primul script

Iată un script minimal, `hello_qa.sh`:

```bash
#!/usr/bin/env bash
# Primul script: cine, unde, când și cu ce argumente
echo "Hello from $(whoami) on $(hostname)"
echo "Today is $(date +%F), Bash $BASH_VERSION"
echo "Script: $0, number of arguments: $#"
```

![Fig. 1 — Anatomia unui script Bash de testare](/images/sessions/linux-for-testing/lx_s6/fig01_script_anatomy.png)

*Fig. 1 — Anatomia unui script Bash de testare:*

- **Shebang-ul** `#!/usr/bin/env bash` spune sistemului cu ce program să interpreteze fișierul. `env` caută `bash` în `PATH`, deci scriptul merge și pe sisteme unde Bash nu e în `/bin/bash` (macOS cu Homebrew, NixOS, unele containere).
- **Comentariile** (`#`) explică ce face scriptul și cum se folosește. Cel care îl va citi peste 6 luni ești chiar tu.
- **Modul strict** (`set -euo pipefail`) oprește scriptul la prima eroare neașteptată. Îl detaliem în Capitolul 4.
- **Codul de ieșire** este verdictul pe care îl citește pipeline-ul de CI: 0 = succes, orice altceva = eșec.

Rulat real, întâi fără drept de execuție:

```console
qa@ubuntu:~/qa-lab$ ./hello_qa.sh; echo "exit=$?"
lab.sh: line 368: ./hello_qa.sh: Permission denied
exit=126
qa@ubuntu:~/qa-lab$ chmod +x hello_qa.sh
qa@ubuntu:~/qa-lab$ ./hello_qa.sh
Hello from qa on qa-runner
Today is 2026-12-05, Bash 5.2.21(1)-release
Script: ./hello_qa.sh, number of arguments: 0
qa@ubuntu:~/qa-lab$ bash hello_qa.sh login smoke
Hello from qa on qa-runner
Today is 2026-12-05, Bash 5.2.21(1)-release
Script: hello_qa.sh, number of arguments: 2
```

- **`./hello_qa.sh` fără bitul `x`** → „Permission denied”, cod **126** („fișierul există, dar nu poate fi executat”). Este o eroare clasică după un `git clone` sau după ce ai copiat scriptul de pe Windows.
- **`chmod +x`** (Sesiunea 4) rezolvă problema. Bitul se păstrează și în Git (`git update-index --chmod=+x script.sh`, dacă lucrezi pe Windows).
- **`bash hello_qa.sh`** rulează scriptul chiar și fără bitul `x`, pentru că pornești explicit interpretorul. Observă cum se schimbă `$0` (numele scriptului) și `$#` (numărul argumentelor).

> 💡 Știai că? Un script mic se poate crea direct din terminal, fără editor, cu un *heredoc*: `cat > /tmp/check.sh << 'EOF'`, apoi rândurile scriptului și, la final, `EOF` singur pe rând. Ghilimelele din jurul lui `'EOF'` sunt importante: opresc înlocuirea variabilelor în timpul scrierii, deci `$1` și `$?` ajung neatinse în fișier. Este exact metoda folosită în provocările LMS din Capitolul 12.

> 💡 Știai că? Un script scris pe Windows poate avea terminații de linie `CRLF`. Pe Linux, shebang-ul devine `bash\r`, iar eroarea e derutantă: `/usr/bin/env: 'bash\r': No such file or directory`. Rezolvarea: `sed -i 's/\r$//' script.sh` sau `dos2unix script.sh`, plus `* text=auto eol=lf` în `.gitattributes`.

### 1.3 Laboratorul sesiunii

Continuăm în `~/qa-lab`, cu serverul de test `fake_api.pl` din Sesiunea 5. Arhiva `QA_Linux_Sesiunea_6_Cod_Sursa.zip` conține tot proiectul sesiunii, în aceeași structură pe care o vei regăsi în trusa finală a cursului:

```text
qa-lab/
├── preflight.sh            # verificarea mediului + pornirea testelor (Capitolul 7)
├── healthcheck.sh          # health-check cu alertă (Capitolul 9)
├── smoke_from_csv.sh       # misiunea practică: verificări din CSV → JUnit XML
├── lib/log.sh              # funcții comune: log, retry, port_open, http_code
├── tests/smoke.sh          # suita de smoke
├── config/test.env         # configurația mediului de test
├── data/                   # endpoints.csv, users.csv
├── scripts/fake_api.pl     # backend-ul de test din Sesiunea 5
├── .github/workflows/preflight.yml
└── Dockerfile
```

#### ⌨️ Terminal QualiAdept: primul tău script

```console
qa@ubuntu:~/qa-lab$ nano hello_qa.sh          # scrie scriptul de mai sus
qa@ubuntu:~/qa-lab$ ./hello_qa.sh; echo "exit=$?"
qa@ubuntu:~/qa-lab$ chmod +x hello_qa.sh && ./hello_qa.sh login smoke
qa@ubuntu:~/qa-lab$ head -1 hello_qa.sh | od -c | head -2   # verifici că nu există \r la final
```

- Primul rulaj trebuie să dea `exit=126`, al doilea `number of arguments: 2`.
- `od -c` afișează caracterele invizibile: dacă vezi `\r` înainte de `\n`, scriptul are terminații Windows.

---

## **Capitolul 2: Variabile, ghilimele și expansiuni 💲**

**🧠 Perspectivă**

În Sesiunea 5 ai folosit deja `API=https://...` și `$TOKEN`. Variabilele sunt locul în care cele mai multe scripturi „de pe internet” ascund bug-uri: un spațiu în plus, o pereche de ghilimele lipsă, o variabilă goală. Capitolul acesta este, de fapt, despre **testarea** propriilor scripturi.

### 2.1 Atribuirea: fără spații

```console
qa@ubuntu:~/qa-lab$ NAME = "qa"; echo "exit=$?"
lab.sh: line 368: NAME: command not found
exit=127
qa@ubuntu:~/qa-lab$ NAME="qa tester"; echo $NAME; echo "$NAME"
qa tester
qa tester
```

- **`NAME = "qa"`** nu este o atribuire. Bash înțelege „rulează comanda `NAME` cu argumentele `=` și `qa`” → `command not found`, cod 127. În Bash, **nu se pun spații în jurul lui `=`**.
- **Numele variabilelor** sunt sensibile la majuscule. Convenția: MAJUSCULE pentru variabilele de mediu și configurare (`BASE_URL`), minuscule pentru variabilele locale din funcții (`local code`).

### 2.2 Ghilimelele: cea mai importantă regulă din Bash

Când Bash înlocuiește o variabilă **fără ghilimele**, rezultatul este apoi „spart” în cuvinte după spații (*word splitting*) și interpretat ca model de fișiere (*globbing*). Am verificat real, cu un fișier al cărui nume conține un spațiu, exact ca rapoartele exportate de multe unelte de test:

```console
qa@ubuntu:~/qa-lab$ touch "test report.txt"; F="test report.txt"; ls -l $F; echo "exit=$?"
ls: cannot access 'test': No such file or directory
ls: cannot access 'report.txt': No such file or directory
exit=2
qa@ubuntu:~/qa-lab$ ls -l "$F"
-rw-r--r-- 1 qa      qa      0 Dec  5 13:29 test report.txt
```

![Fig. 2 — Ghilimelele: cum vede Bash un nume de fișier cu spațiu](/images/sessions/linux-for-testing/lx_s6/fig02_quoting.png)

*Fig. 2 — Ghilimelele: cum vede Bash un nume de fișier cu spațiu:*

- **Fără ghilimele**, `$F` devine două argumente: `test` și `report.txt`. Niciunul nu există, deci exit 2.
- **Cu ghilimele duble**, `"$F"` rămâne un singur argument, iar variabila e înlocuită corect.
- **Cu ghilimele simple**, `'$F'` nu se înlocuiește deloc: Bash vede textul literal `$F`.

```console
qa@ubuntu:~/qa-lab$ echo 'single: $HOME'; echo "double: $HOME"
single: $HOME
double: /home/qa
```

Regula de aur: **pune întotdeauna variabilele între ghilimele duble**: `"$F"`, `"$URL"`, `"$@"`. Excepțiile sunt rare și deliberate (de exemplu în `(( ))` sau în partea dreaptă a lui `=~`). Instrumentul `shellcheck`, pe care îl rulăm în CI (Capitolul 8), semnalează automat variabilele fără ghilimele (avertismentul SC2086).

#### 💡 Analogia QualiAdept: „Eticheta pe cutie”

Gândește-te la o variabilă ca la o cutie cu o etichetă. Ghilimelele duble sunt banda adezivă: orice ar fi înăuntru (spații, asteriscuri, linii noi), cutia ajunge la destinație **întreagă**, ca un singur colet. Fără bandă, la primul hop (un spațiu), conținutul se împrăștie în mai multe colete, iar comanda primește bucăți pe care nu le-a cerut. Ghilimelele simple sunt cutia sigilată de fabrică: nimeni nu o deschide, nici măcar Bash.

### 2.3 Substituția de comenzi și aritmetica

- **`$(comandă)`** se înlocuiește cu ieșirea comenzii. Forma veche, cu backticks (`` `comandă` ``), încă funcționează, dar e greu de citit și de imbricat.
- **`$(( expresie ))`** calculează aritmetică cu numere **întregi** (fără zecimale).

```console
qa@ubuntu:~/qa-lab$ TODAY=$(date +%F); echo "report_$TODAY.html"
report_2026-12-05.html
qa@ubuntu:~/qa-lab$ PASSED=47; TOTAL=50; echo "pass rate: $(( PASSED * 100 / TOTAL ))%"
pass rate: 94%
```

Observă că 47 din 50 dau exact 94 %, dar 47 din 51 ar da tot un număr întreg (92), pentru că Bash taie zecimalele. Pentru procente cu zecimale folosește `awk` (Sesiunea 3): `awk 'BEGIN {printf "%.1f", 47*100/51}'` afișează `92.2`.

### 2.4 Expansiunile de parametri: prelucrări de text fără unelte externe

Bash poate tăia, înlocui și verifica text direct în variabile, fără `sed` sau `cut`. Cele mai utile forme, rulate real:

```console
qa@ubuntu:~/qa-lab$ F=/var/log/app/api-2026-12-05.log; echo "${F##*/}"; echo "${F%.log}"; echo "${F%/*}"; echo "${#F}"
api-2026-12-05.log
/var/log/app/api-2026-12-05
/var/log/app
31
qa@ubuntu:~/qa-lab$ echo "env=${QA_ENV:-staging}"; QA_ENV=prod; echo "env=${QA_ENV:-staging}"
env=staging
env=prod
qa@ubuntu:~/qa-lab$ ( unset TOKEN; echo "Bearer ${TOKEN:?TOKEN is not set}" ); echo "exit=$?"
lab.sh: line 372: TOKEN: TOKEN is not set
exit=1
```

![Fig. 3 — Expansiuni de parametri: mici operații pe text, fără unelte externe](/images/sessions/linux-for-testing/lx_s6/fig03_param_expansion.png)

*Fig. 3 — Expansiuni de parametri: mici operații pe text, fără unelte externe:*

- **`${F##*/}`** taie tot până la ultimul `/`: numele fișierului (echivalentul lui `basename`).
- **`${F%.log}`** taie extensia de la final, iar **`${F%/*}`** dă directorul (echivalentul lui `dirname`).
- **`${VAR:-implicit}`** dă o valoare implicită când variabila lipsește sau e goală. Este modul standard de a face un script configurabil: `BASE_URL="${BASE_URL:-http://127.0.0.1:8080}"`.
- **`${VAR:?mesaj}`** oprește scriptul cu un mesaj clar dacă variabila lipsește (exit 1). Este perfect pentru secrete obligatorii: `TOKEN="${TOKEN:?TOKEN is not set}"`.

### 2.5 Variabile de mediu: `export`

O variabilă simplă există doar în shell-ul curent. Ca s-o vadă și programele pornite din el (testele tale, `curl`, un proces Java), trebuie **exportată**:

```console
qa@ubuntu:~/qa-lab$ QA_ENV=staging; bash -c 'echo "child sees: [$QA_ENV]"'; export QA_ENV; bash -c 'echo "child sees: [$QA_ENV]"'
child sees: []
child sees: [staging]
```

Primul `bash -c` (un proces copil) nu vede `QA_ENV`. După `export`, o vede. Așa ajung în teste `BASE_URL`, `TEST_USER` și secretele din CI: pipeline-ul le exportă, scripturile le citesc cu `${VAR:-...}` sau `${VAR:?...}`.

O formă utilă: `VAR=valoare comandă` setează variabila **doar pentru acea comandă**. Vei vedea în Capitolul 7 `TEST_USER=qa.bot ./preflight.sh`.

#### 🕵️ Ochiul de Tester: variabila goală care șterge tot

Cea mai periculoasă linie dintr-un script de curățenie arată nevinovat: `rm -rf "$REPORT_DIR/"*`. Dacă `REPORT_DIR` nu e setat (o greșeală de tastare în CI, un secret lipsă), linia devine `rm -rf /*`. Incidente reale de acest tip au șters discuri întregi (vezi Bonusul Sesiunii 1 și Sesiunea 3). Trei protecții simple: `set -u` (Capitolul 4) transformă variabila nedefinită în eroare; `${REPORT_DIR:?}` oprește scriptul dacă e goală; iar o verificare explicită (`[[ -d "$REPORT_DIR" && "$REPORT_DIR" != "/" ]]`) înainte de orice `rm -rf`.

---

## **Capitolul 3: Parametri și opțiuni: scripturi pe care le poți reutiliza 🎛️**

**🧠 Perspectivă**

Un script care rulează mereu același lucru este util o dată. Unul care primește parametri (mediul, tag-ul, lista de suite) este o **unealtă**: același `run_suite.sh` rulează smoke pe staging dimineața și regresie pe QA noaptea, doar cu argumente diferite.

### 3.1 `$0`, `$1`, `$#`, `"$@"`

Scriptul `args.sh` afișează tot ce primește:

```bash
#!/usr/bin/env bash
# Cum vede scriptul argumentele: $0, $#, $1, "$@" și $*
echo "script: $0"
echo "count:  $#"
echo "first:  ${1:-<none>}"
echo 'with "$@":'
for a in "$@"; do echo "  [$a]"; done
echo 'with $*:'
for a in $*; do echo "  [$a]"; done
```

```console
qa@ubuntu:~/qa-lab$ ./args.sh "login page" smoke 42
script: ./args.sh
count:  3
first:  login page
with "$@":
  [login page]
  [smoke]
  [42]
with $*:
  [login]
  [page]
  [smoke]
  [42]
```

![Fig. 4 — Parametrii poziționali: ce primește scriptul](/images/sessions/linux-for-testing/lx_s6/fig04_positional.png)

*Fig. 4 — Parametrii poziționali: ce primește scriptul:*

- **`$0`** este numele scriptului, așa cum a fost apelat. **`$1`, `$2`, …** sunt argumentele, în ordine. **`$#`** este numărul lor.
- **`"$@"`** (cu ghilimele) păstrează fiecare argument întreg: „login page” rămâne un singur element.
- **`$*`** fără ghilimele le lipește și le sparge din nou după spații: „login page” devine două elemente. Este aproape întotdeauna o greșeală.
- **`${1:-<none>}`** combină parametrul cu o valoare implicită, ca să nu primești text gol.

Regula: când un script trebuie să paseze argumentele mai departe (de exemplu către `pytest` sau `mvn`), folosește **întotdeauna** `"$@"`: `pytest "$@"`.

### 3.2 `shift` și opțiuni cu `getopts`

Pentru opțiuni în stil Unix (`-e staging -t smoke`), Bash are comanda încorporată `getopts`. Iată un runner de suite cu un mesaj de utilizare (*usage*):

```bash
#!/usr/bin/env bash
# Opțiuni în stil Unix cu getopts: -e mediu, -t tag, -h ajutor; restul = suitele de rulat
set -euo pipefail
usage() { echo "Usage: $0 [-e env] [-t tag] [suite ...]" >&2; exit 2; }
ENV=staging
TAG=smoke
while getopts ":e:t:h" opt; do
  case "$opt" in
    e) ENV="$OPTARG" ;;
    t) TAG="$OPTARG" ;;
    h) usage ;;
    :) echo "option -$OPTARG needs a value" >&2; usage ;;
    \?) echo "unknown option -$OPTARG" >&2; usage ;;
  esac
done
shift $((OPTIND - 1))
echo "env=$ENV tag=$TAG suites=${*:-all}"
```

- **`":e:t:h"`**: literele permise. Două puncte **după** o literă (`e:`) = opțiunea cere o valoare. Cele două puncte **de la început** activează modul „silențios”, în care tratezi tu erorile (`:` și `\?`).
- **`$OPTARG`** conține valoarea opțiunii, iar **`$OPTIND`** indexul următorului argument. `shift $((OPTIND - 1))` le elimină pe cele procesate, ca în `"$@"` să rămână doar suitele.
- **`usage`** afișează sintaxa pe **stderr** (`>&2`) și iese cu codul **2**, convenția Unix pentru „utilizare greșită”.

```console
qa@ubuntu:~/qa-lab$ ./run_suite.sh
env=staging tag=smoke suites=all
qa@ubuntu:~/qa-lab$ ./run_suite.sh -e qa -t regression api ui
env=qa tag=regression suites=api ui
qa@ubuntu:~/qa-lab$ ./run_suite.sh -x; echo "exit=$?"
unknown option -x
Usage: ./run_suite.sh [-e env] [-t tag] [suite ...]
exit=2
qa@ubuntu:~/qa-lab$ ./run_suite.sh -e; echo "exit=$?"
option -e needs a value
Usage: ./run_suite.sh [-e env] [-t tag] [suite ...]
exit=2
```

`getopts` acceptă doar opțiuni scurte (`-e`). Pentru opțiuni lungi (`--env staging`) se folosește o buclă `while`/`case` scrisă de mână sau utilitarul `getopt` din util-linux. Pentru scripturile de QA, opțiunile scurte plus variabilele de mediu sunt, de obicei, suficiente.

#### ⌨️ Terminal QualiAdept: un wrapper pentru suita ta

Scrie un `run_suite.sh` care primește `-e` (mediul) și pasează restul argumentelor mai departe, către unealta ta de test:

```console
qa@ubuntu:~/qa-lab$ ./run_suite.sh -e qa -t regression api ui
qa@ubuntu:~/qa-lab$ ./run_suite.sh -h; echo "exit=$?"
qa@ubuntu:~/qa-lab$ ./run_suite.sh -e qa -- -k "login and not slow"
```

- `--` marchează sfârșitul opțiunilor: tot ce urmează ajunge neatins în `"$@"`, chiar dacă începe cu `-`.
- În proiectul tău real, ultima linie a scriptului ar fi `pytest -m "$TAG" "$@"` sau `mvn test -Dgroups="$TAG"`.

---

#### 🧪 Exercițiu de reflexie

Un coleg a scris `for f in $(ls reports/*.xml); do upload $f; done`. Ce se întâmplă dacă un raport se numește `smoke test.xml`? Rescrie bucla corect, fără `ls` și cu ghilimele.

## **Capitolul 4: Coduri de ieșire și modul strict: `set -euo pipefail` ✅**

**🧠 Perspectivă**

În Sesiunea 5 ai învățat să citești codurile 124, 130, 137 și 143. Acum treci de partea cealaltă: **tu** produci codurile. Un pipeline de CI nu citește textul pe care îl afișează scriptul tău. Se uită doar la un număr: 0 înseamnă verde, orice altceva înseamnă roșu. Un script care afișează „FAIL” dar iese cu 0 este, pentru CI, un test **trecut**.

### 4.1 `$?`, `exit N`, `&&` și `||`

Fiecare comandă lasă în urmă un cod de ieșire, disponibil imediat în `$?`:

```console
qa@ubuntu:~/qa-lab$ ls /nope; echo "exit=$?"
ls: cannot access '/nope': No such file or directory
exit=2
qa@ubuntu:~/qa-lab$ grep -q DEADLOCK logs/app.log; echo "exit=$?"
exit=1
qa@ubuntu:~/qa-lab$ grep -q Deadlock logs/app.log; echo "exit=$?"
exit=0
qa@ubuntu:~/qa-lab$ nosuchcmd; echo "exit=$?"
lab.sh: line 374: nosuchcmd: command not found
exit=127
qa@ubuntu:~/qa-lab$ grep -q Deadlock logs/app.log && echo "found" || echo "not found"
found
```

- **`ls /nope`** → 2 (eroare de utilizare / fișier inexistent), **`grep -q`** → 0 dacă găsește, 1 dacă nu, **o comandă inexistentă** → 127.
- **`grep -q` caută exact textul**: „DEADLOCK” nu se potrivește cu „Deadlock” (fără `-i`). Un test care caută cu majuscule greșite „trece” întotdeauna ca negăsit.
- **`A && B || C`** este forma scurtă pentru „dacă A reușește, B; altfel C”. Atenție: dacă **B** pică, rulează și **C**. Pentru logică reală, folosește `if`.

În propriile scripturi, `exit N` alege codul. Convenții utile: `0` succes, `1` verificare picată, `2` utilizare greșită (argumente), `3+` coduri specifice documentate în comentariul din antet.

![Fig. 5 — Codul de ieșire decide culoarea pipeline-ului](/images/sessions/linux-for-testing/lx_s6/fig05_exit_codes_ci.png)

*Fig. 5 — Codul de ieșire decide culoarea pipeline-ului:*

- **Un pas cu exit ≠ 0 devine roșu**, iar pașii următori nu mai rulează (implicit).
- **Excepția deliberată** este pasul de upload al log-urilor, marcat `if: always()`: rulează chiar și după un eșec, ca să ai dovezile.
- **Tabelul** adună codurile pe care le-am obținut real în această sesiune.

### 4.2 Fără `set -e`, erorile trec neobservate

Iată același script de „deploy”, o dată fără și o dată cu modul strict. Comanda `cp` pică, pentru că directorul destinație nu există:

```bash
#!/usr/bin/env bash
# FĂRĂ set -e: eroarea e ignorată și scriptul continuă ca și cum nimic nu s-ar fi întâmplat
cp config/test.env /tmp/missing_dir/test.env
echo "config copied, starting the test suite..."
echo "suite finished: 0 failures"
```

```bash
#!/usr/bin/env bash
# CU set -euo pipefail: prima eroare oprește scriptul, cu un cod diferit de 0
set -euo pipefail
cp config/test.env /tmp/missing_dir/test.env
echo "config copied, starting the test suite..."
echo "suite finished: 0 failures"
```

```console
qa@ubuntu:~/qa-lab$ ./deploy_no_e.sh; echo "exit=$?"
cp: cannot create regular file '/tmp/missing_dir/test.env': No such file or directory
config copied, starting the test suite...
suite finished: 0 failures
exit=0
qa@ubuntu:~/qa-lab$ ./deploy_e.sh; echo "exit=$?"
cp: cannot create regular file '/tmp/missing_dir/test.env': No such file or directory
exit=1
```

Fără `set -e`, scriptul a afișat „suite finished: 0 failures” și a ieșit cu **0**, după ce configurarea **nu** a fost copiată. Pipeline-ul ar fi fost verde, pe un mediu configurat greșit. Cu `set -e`, scriptul s-a oprit imediat după eroare, cu codul 1.

### 4.3 Cele trei opțiuni ale modului strict

![Fig. 6 — set -euo pipefail](/images/sessions/linux-for-testing/lx_s6/fig06_strict_mode.png)

*Fig. 6 — set -euo pipefail:*

- **`-e` (errexit)** oprește scriptul la prima comandă care pică.
- **`-u` (nounset)** transformă o variabilă nedefinită într-o eroare, în loc de text gol.
- **`-o pipefail`** face ca un pipe să pice dacă pică **oricare** comandă din el, nu doar ultima.

Pe rând, rulate real:

```console
qa@ubuntu:~/qa-lab$ ./setu_demo.sh; echo "exit=$?"
./setu_demo.sh: line 3: REPORT_DIR: unbound variable
exit=1
qa@ubuntu:~/qa-lab$ REPORT_DIR=reports ./setu_demo.sh; echo "exit=$?"
report: reports/junit.xml
never
exit=0
```

```console
qa@ubuntu:~/qa-lab$ grep ERROR missing.log | wc -l; echo "exit=$?"
grep: missing.log: No such file or directory
0
exit=0
qa@ubuntu:~/qa-lab$ set -o pipefail; grep ERROR missing.log | wc -l; echo "exit=$?"; set +o pipefail
grep: missing.log: No such file or directory
0
exit=2
```

- **`-u`**: fără `REPORT_DIR`, scriptul se oprește cu „unbound variable” (exit 1). Cu variabila setată, merge normal.
- **Fără `pipefail`**, `grep` pe un fișier inexistent pică (exit 2), dar `wc -l` reușește, deci tot pipe-ul raportează **0**. Un test „numără erorile din log” ar spune „0 erori” când log-ul nici nu există. Cu `pipefail`, pipe-ul raportează corect 2.

> 💡 Știai că? Într-un `bash -c '...'` (de exemplu în linia `run:` a unui CI), aceeași eroare `unbound variable` a ieșit real cu codul **127**, nu 1. Ce contează pentru CI este că e diferit de 0; nu construi logică pe valoarea exactă a codului unei erori de expansiune.

### 4.4 Capcanele modului strict

`set -e` nu este magic. Are câteva reguli pe care trebuie să le știi, altfel scriptul fie se oprește când nu trebuie, fie continuă când nu trebuie:

| Situație | Comportament | Ce faci |
|---|---|---|
| comanda e într-un `if`, `while`, `until` | **nu** oprește scriptul | intenționat: așa testezi condiții |
| comanda e în `A && B` sau `A \|\| B` (nu ultima) | **nu** oprește scriptul | folosește-l pentru verificări care au voie să pice |
| `grep` fără rezultat (exit 1) | **oprește** scriptul | `grep ... \|\| true` sau `if grep ...` |
| `local x=$(cmd)` | eroarea lui `cmd` e **ascunsă** de `local` | `local x; x=$(cmd)` (Capitolul 6) |
| `yes \| head -n 1` cu `pipefail` | `yes` primește SIGPIPE → exit **141** | nu folosi `pipefail` cu producători infiniți; `grep ... > /dev/null` în loc de `grep -q` |

Ultimul rând a fost verificat real:

```console
qa@ubuntu:~/qa-lab$ bash -c 'set -o pipefail; yes | head -n 1; echo "exit=$?"'
y
exit=141
```

Exact această capcană am întâlnit-o în misiunea din Sesiunea 5: `ss -tln | grep -q ":8080 "`. `grep -q` se oprește la prima potrivire, `ss` mai are de scris, primește `SIGPIPE`, iar cu `pipefail` verificarea poate pica aleatoriu. Pe ieșiri mici se întâmplă rar, ceea ce o face și mai greu de depanat.

#### 🕵️ Ochiul de Tester: testul care nu poate pica

Când preiei un script de test sau de CI scris de altcineva, verifică trei lucruri înainte de orice: are `set -euo pipefail` (sau un echivalent)? Codul de ieșire final reflectă rezultatul testelor (`exit "$FAILS"`), sau scriptul se termină cu un `echo` care întoarce mereu 0? Există pipe-uri a căror primă comandă poate pica (`grep pattern file | wc -l`)? Un script care raportează mereu verde este mai periculos decât lipsa oricărui test: dă încredere falsă. Testează-l intenționat cu un caz care **trebuie** să pice și verifică dacă pipeline-ul se face roșu.

---

## **Capitolul 5: Decizii: `if`, `[[ ]]`, `(( ))` și `case` 🔀**

**🧠 Perspectivă**

Un script de testare ia decizii la fiecare pas: există fișierul de configurare? Câte erori are log-ul? Ce mediu am primit? Sunt sigur că nu e producția? În Bash, aceste decizii se scriu cu câteva construcții mici, cu reguli puțin neobișnuite.

### 5.1 `if` testează un cod de ieșire

În Bash, `if` nu testează o „expresie adevărată”, ci **codul de ieșire al unei comenzi**: 0 înseamnă „adevărat”. De aceea poți scrie direct `if grep -q ERROR app.log; then` sau `if pgrep -f api; then`. Pentru comparații folosești comenzile de test:

- **`[ ... ]`** (sau `test`) este forma POSIX, compatibilă cu orice `sh`.
- **`[[ ... ]]`** este forma Bash, mai sigură: nu sparge variabilele după spații, permite `&&`, `||`, modele (`== prod*`) și expresii regulate (`=~`).
- **`(( ... ))`** este pentru aritmetică: `(( ERRORS > 2 ))`.


*Fig. 7 — Teste în [[ ]]: fișiere, text, numere:*

- **Fișiere:** `-f` (fișier obișnuit), `-d` (director), `-x` (executabil), `-s` (există și nu e gol), `-r` (se poate citi).
- **Text:** `-z` (gol), `-n` (nu e gol), `==` (egal sau model), `=~` (regex).
- **Numere:** `(( ))` sau formele clasice `-eq`, `-ne`, `-gt`, `-lt`, `-ge`, `-le`.

```console
qa@ubuntu:~/qa-lab$ [[ -x preflight.sh ]] && echo "preflight.sh is executable"; [ -d logs ] && echo "logs/ is a directory"
preflight.sh is executable
logs/ is a directory
qa@ubuntu:~/qa-lab$ V=10; [[ $V > 9 ]] && echo "string: 10 > 9" || echo "string: 10 < 9"; (( V > 9 )) && echo "number: 10 > 9"
string: 10 < 9
number: 10 > 9
```

Al doilea rând arată o capcană reală: în `[[ ]]`, operatorul `>` compară **text** în ordine alfabetică. „10” vine înaintea lui „9” (pentru că „1” < „9”), deci `[[ 10 > 9 ]]` este **fals**. Pentru numere folosește `(( 10 > 9 ))` sau `[[ 10 -gt 9 ]]`.

### 5.2 Un script care decide: `check_env.sh`

```bash
#!/usr/bin/env bash
# Decizii cu [[ ]], teste pe fișiere, comparații numerice, regex și case
set -euo pipefail
TARGET="${1:-staging}"
CONFIG="config/test.env"

if [[ -f "$CONFIG" && -s "$CONFIG" ]]; then
  echo "config: $CONFIG found ($(wc -l < "$CONFIG") lines)"
else
  echo "config: $CONFIG missing or empty" >&2; exit 1
fi

ERRORS=$(grep -c "ERROR" logs/app.log || true)
if (( ERRORS > 2 )); then
  echo "log: $ERRORS errors -> too many, investigate first"
elif (( ERRORS > 0 )); then
  echo "log: $ERRORS errors -> acceptable for staging"
else
  echo "log: clean"
fi

VERSION=$(grep '^APP_VERSION=' "$CONFIG" | cut -d= -f2)
if [[ "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "version: $VERSION (valid semver)"
else
  echo "version: '$VERSION' is not semver" >&2
fi

case "$TARGET" in
  dev)          BASE_URL="http://localhost:8080" ;;
  staging|qa)   BASE_URL="https://staging.qualiadept.local" ;;
  prod*)        echo "refusing to run destructive tests on $TARGET" >&2; exit 3 ;;
  *)            echo "unknown environment: $TARGET" >&2; exit 2 ;;
esac
echo "target: $TARGET -> $BASE_URL"
```

```console
qa@ubuntu:~/qa-lab$ ./check_env.sh staging; echo "exit=$?"
config: config/test.env found (3 lines)
log: 3 errors -> too many, investigate first
version: 1.4.2 (valid semver)
target: staging -> https://staging.qualiadept.local
exit=0
qa@ubuntu:~/qa-lab$ ./check_env.sh dev | tail -n 1
target: dev -> http://localhost:8080
qa@ubuntu:~/qa-lab$ ./check_env.sh production; echo "exit=$?"
config: config/test.env found (3 lines)
log: 3 errors -> too many, investigate first
version: 1.4.2 (valid semver)
refusing to run destructive tests on production
exit=3
```

- **`if [[ -f ... && -s ... ]]`** verifică două condiții pe fișier dintr-o singură expresie.
- **`grep -c ... || true`**: `grep -c` iese cu 1 când numără 0 potriviri, iar cu `set -e` asta ar opri scriptul. `|| true` spune „0 potriviri e un rezultat valid”.
- **`if / elif / else`** clasifică numărul de erori. **`=~`** validează versiunea după un regex (versionare semantică).
- **`case`** alege URL-ul după mediu. `staging|qa)` acceptă două valori, `prod*)` orice începe cu „prod”, iar `*)` prinde restul.

![Fig. 8 — case: un singur punct de decizie pentru medii](/images/sessions/linux-for-testing/lx_s6/fig08_case.png)

*Fig. 8 — case: un singur punct de decizie pentru medii:*

- **Fiecare ramură** se termină cu `;;`, iar blocul se închide cu `esac` (`case` scris invers).
- **Ramura `prod*)`** este un **gardian**: scriptul refuză explicit să ruleze teste distructive pe producție (exit 3).
- **Ramura `*)`** prinde orice valoare neprevăzută (o greșeală de tastare) și iese cu 2, în loc să ruleze pe un URL gol.

#### 💡 Analogia QualiAdept: „Macazul din gară”

`case` este acarul care schimbă macazul: trenul (scriptul) vine pe o singură linie, iar după valoarea `$TARGET` merge pe linia „dev”, „staging” sau „qa”. Linia „prod” are bariera coborâtă și semnalul roșu, ca nimeni să nu ajungă acolo din greșeală. Iar orice tren necunoscut e oprit în stație, nu lăsat să meargă „unde o nimeri”.

---

#### 🧪 Exercițiu de reflexie

Scriptul tău primește `TARGET` dintr-o variabilă de mediu din CI. Ce se întâmplă cu `check_env.sh` dacă cineva scrie `TARGET=Staging` (cu majusculă)? Cum ai face `case` insensibil la majuscule? (Indiciu: `${TARGET,,}`.)

## **Capitolul 6: Bucle și funcții: retry, log-uri cu marcaj de timp, curățenie 🔁**

**🧠 Perspectivă**

Până acum scripturile noastre mergeau de sus în jos, o singură dată. Testarea înseamnă însă repetiție: pentru fiecare fișier de log, pentru fiecare utilizator din CSV, pentru fiecare endpoint. Și înseamnă răbdare controlată: un serviciu care pornește în 3 secunde nu trebuie declarat „căzut” după prima încercare. Buclele și funcțiile rezolvă ambele probleme.

### 6.1 Trei feluri de bucle

```bash
#!/usr/bin/env bash
# Bucle: for peste fișiere, while read pe un CSV, for în stil C
set -euo pipefail
for f in logs/*.log; do
  printf '%-22s %s errors\n' "$f" "$(grep -c ERROR "$f" || true)"
done

echo "--- active users from data/users.csv"
while IFS=, read -r id username email role status; do
  [[ "$id" == "id" ]] && continue          # skip the header
  [[ "$status" == "active" ]] || continue
  echo "  $id $username ($role)"
done < data/users.csv

echo "--- smoke run, 3 iterations"
for (( i = 1; i <= 3; i++ )); do
  echo "  iteration $i/3"
done
```

```console
qa@ubuntu:~/qa-lab$ ./loops_demo.sh
logs/app.log           3 errors
logs/smoke.log         0 errors
--- active users from data/users.csv
  1 admin_master (admin)
  2 elena_tester (tester)
  3 dan_dev (developer)
--- smoke run, 3 iterations
  iteration 1/3
  iteration 2/3
  iteration 3/3
```

- **`for f in logs/*.log`** iterează peste fișiere. Bash extinde singur modelul, iar cu ghilimele (`"$f"`) numele cu spații sunt în siguranță. Nu folosi niciodată `for f in $(ls ...)`.
- **`while IFS=, read -r id username email role status`** citește un CSV rând cu rând: `IFS=,` împarte după virgulă, `-r` păstrează backslash-urile, iar `< data/users.csv` la finalul buclei e fișierul de intrare. `continue` sare peste antet și peste utilizatorii inactivi.
- **`for (( i = 1; i <= 3; i++ ))`** este bucla numerică, în stil C.

`while read` este felul corect de a parcurge un fișier linie cu linie. `for line in $(cat file)` sparge liniile după **spații**, nu după linii noi.

### 6.2 Funcții: `log`, `retry`, `port_open`, `http_code`

Funcțiile se definesc cu `nume() { ...; }` și primesc argumente exact ca un script (`$1`, `$@`, `$#`). Le punem pe cele comune într-un fișier separat, `lib/log.sh`, pe care celelalte scripturi îl încarcă cu `source`:

```bash
#!/usr/bin/env bash
# Funcții comune: log cu marcaj de timp, retry cu backoff exponențial, test de port și cod HTTP
log() {   # log LEVEL message...
  printf '%s [%-5s] %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$1" "${*:2}" | tee -a "${LOG_FILE:-/dev/null}" >&2
}

retry() {   # retry MAX_ATTEMPTS FIRST_DELAY command [args...]
  local max=$1 delay=$2 n=1
  shift 2
  until "$@"; do
    if (( n >= max )); then
      log ERROR "failed after $n attempts: $*"
      return 1
    fi
    log WARN "attempt $n/$max failed, retrying in ${delay}s: $*"
    sleep "$delay"
    n=$((n + 1)); delay=$((delay * 2))
  done
  log INFO "ok after $n attempt(s): $*"
}

port_open() {   # port_open HOST PORT
  (echo > "/dev/tcp/$1/$2") 2>/dev/null
}

http_code() {   # http_code URL  -> prints the HTTP status code (000 = no connection)
  local url=$1 hostport host port path line
  if command -v curl > /dev/null; then
    curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$url" || true
    return 0
  fi
  # fără curl: cerere HTTP/1.1 minimă prin /dev/tcp (doar http://)
  hostport=${url#http://}; hostport=${hostport%%/*}
  path=/${url#http://*/}; [[ "$url" == "http://$hostport" ]] && path=/
  host=${hostport%%:*}; port=${hostport##*:}; [[ "$port" == "$host" ]] && port=80
  if ! port_open "$host" "$port"; then echo 000; return 0; fi
  exec 3<>"/dev/tcp/$host/$port"
  printf 'GET %s HTTP/1.1\r\nHost: %s\r\nConnection: close\r\n\r\n' "$path" "$host" >&3
  IFS= read -r line <&3 || true
  exec 3<&-
  line=${line%$'\r'}
  echo "${line:9:3}"
}
```

Câteva reguli pe care le respectă acest fișier:

- **`local`** face variabilele vizibile doar în funcție. Fără `local`, o funcție poate suprascrie din greșeală o variabilă a scriptului.
- **`return N`** setează codul de ieșire al funcției (0–255). Pentru a „întoarce” text, funcția îl **afișează** (`echo`), iar apelantul îl capturează cu `$(...)`, ca la `http_code`.
- **`log` scrie pe stderr** (`>&2`). Astfel, mesajele de log nu se amestecă cu „rezultatul” unei funcții capturate cu `$(...)`. Cu `tee -a`, aceleași linii ajung și în fișierul `$LOG_FILE`.
- **`retry` primește o comandă ca argumente** (`"$@"`) și o reîncearcă de până la N ori, cu o pauză care se dublează: 1 s, 2 s, 4 s… Este *backoff-ul exponențial*.

Rulate real (după `source lib/log.sh`):

```console
qa@ubuntu:~/qa-lab$ log INFO "test run started"; log WARN "slow response: 1830 ms"
2026-12-05 13:35:13 [INFO ] test run started
2026-12-05 13:35:13 [WARN ] slow response: 1830 ms
qa@ubuntu:~/qa-lab$ (sleep 3; perl fake_api.pl 8080 > /dev/null 2>&1) & retry 5 1 port_open 127.0.0.1 8080; echo "exit=$?"
2026-12-05 13:35:13 [WARN ] attempt 1/5 failed, retrying in 1s: port_open 127.0.0.1 8080
2026-12-05 13:35:14 [WARN ] attempt 2/5 failed, retrying in 2s: port_open 127.0.0.1 8080
2026-12-05 13:35:16 [WARN ] attempt 3/5 failed, retrying in 4s: port_open 127.0.0.1 8080
2026-12-05 13:35:20 [INFO ] ok after 4 attempt(s): port_open 127.0.0.1 8080
exit=0
qa@ubuntu:~/qa-lab$ retry 3 1 port_open 127.0.0.1 9099; echo "exit=$?"
2026-12-05 13:35:20 [WARN ] attempt 1/3 failed, retrying in 1s: port_open 127.0.0.1 9099
2026-12-05 13:35:21 [WARN ] attempt 2/3 failed, retrying in 2s: port_open 127.0.0.1 9099
2026-12-05 13:35:23 [ERROR] failed after 3 attempts: port_open 127.0.0.1 9099
exit=1
qa@ubuntu:~/qa-lab$ http_code http://127.0.0.1:8080/health; echo; http_code http://127.0.0.1:8080/nope; echo; http_code http://127.0.0.1:9099/health; echo
200

404

000
```

![Fig. 9 — retry cu backoff exponențial (rulat real)](/images/sessions/linux-for-testing/lx_s6/fig09_retry_backoff.png)

*Fig. 9 — retry cu backoff exponențial (rulat real):*

- **Serverul a pornit după aproximativ 3 secunde** (pornit intenționat cu întârziere, în fundal).
- **Încercările 1–3 au picat**, cu pauze de 1, 2 și 4 secunde. **A patra a reușit**, iar `retry` a ieșit cu 0.
- **Pe portul 9099**, unde nu pornește nimic, `retry` a renunțat după 3 încercări, cu un mesaj `ERROR` și exit 1.
- **`http_code`** a întors `200`, `404` și `000` (nicio conexiune), fără `curl`, doar cu `/dev/tcp` din Sesiunea 5.

> 💡 Știai că? Backoff-ul exponențial nu e doar politețe. Când un serviciu cade și o mie de clienți îl reîncearcă **simultan**, la intervale fixe, îl pot ține la pământ chiar ei: fenomenul se numește *thundering herd*. Vei vedea în Capitolul Bonus cum un astfel de val de reîncercări a contribuit la pana AWS din decembrie 2021. Variantele profesioniste adaugă și o componentă aleatorie (*jitter*), de exemplu `sleep $(( delay + RANDOM % 3 ))`.

### 6.3 `trap ... EXIT`: curățenia garantată

În Sesiunea 5 ai văzut `trap` pentru semnale. În scripturi, cea mai folosită formă este `trap '...' EXIT`: comenzile rulează la **orice** ieșire a scriptului, inclusiv după o eroare oprită de `set -e`:

```bash
#!/usr/bin/env bash
# trap ... EXIT: curățenie garantată chiar dacă scriptul pică la jumătate
set -euo pipefail
WORKDIR=$(mktemp -d)
trap 'echo "cleanup: removing $WORKDIR"; rm -rf "$WORKDIR"' EXIT
echo "working in $WORKDIR"
touch "$WORKDIR/screenshot_001.png" "$WORKDIR/session.lock"
ls "$WORKDIR"
false    # simulated failure: the script stops here, but the trap still runs
echo "never printed"
```

```console
qa@ubuntu:~/qa-lab$ ./cleanup_demo.sh; echo "exit=$?"
working in /tmp/tmp.26BpapJx2y
screenshot_001.png
session.lock
cleanup: removing /tmp/tmp.26BpapJx2y
exit=1
```

`false` a oprit scriptul (exit 1), „never printed” nu a apărut, dar `trap` a șters directorul temporar. Același tipar oprește serverele pornite de test (`trap 'kill "$API_PID"' EXIT`), șterge fișierele `.lock` și închide tunelurile SSH.

#### 🕵️ Ochiul de Tester: `sleep 10` nu este o strategie

Cauza numărul unu a testelor instabile în CI este așteptarea „pe ghicite”: `./start_server.sh & sleep 10; ./run_tests.sh`. Pe laptopul tău serverul pornește în 4 secunde. Pe un runner aglomerat (load 12 pe 2 nuclee, Sesiunea 5) pornește în 14, iar testele pică. Pe o zi bună pornește în 2 și pierzi 8 secunde la fiecare rulare. `retry 10 1 health_200` așteaptă **exact** cât e nevoie, are o limită clară și lasă în log dovada fiecărei încercări. Când vezi `sleep` urmat de un număr „magic” într-un script de CI, propune un retry.

#### ⌨️ Terminal QualiAdept: retry pe serviciul tău

```console
qa@ubuntu:~/qa-lab$ source lib/log.sh
qa@ubuntu:~/qa-lab$ (sleep 5; ./scripts/fake_api.pl 8080 > /dev/null 2>&1) &
qa@ubuntu:~/qa-lab$ retry 6 1 port_open 127.0.0.1 8080; echo "exit=$?"
qa@ubuntu:~/qa-lab$ http_code http://127.0.0.1:8080/health; echo
qa@ubuntu:~/qa-lab$ LOG_FILE=logs/demo.log log INFO "now also in a file"; cat logs/demo.log
qa@ubuntu:~/qa-lab$ kill %1
```

- Cu pornire după 5 secunde, a patra încercare (după 1 + 2 + 4 = 7 s) trebuie să reușească.
- `LOG_FILE=... log ...` setează variabila doar pentru acel apel: linia apare și pe ecran, și în fișier.

---

## **Capitolul 7: Scriptul de pre-flight: verifică mediul, apoi pornește testele 🚦**

**🧠 Perspectivă**

În Sesiunea 5, la finalul studiului de caz, am spus: „prevenția face parte din test”. Un script de **pre-flight** este exact acea prevenție, automatizată. Înainte să pornească cele 400 de teste de regresie, verifică în câteva secunde dacă mediul e în stare să le ruleze. Dacă nu e, oprește totul cu un mesaj clar, în loc să producă 400 de eșecuri confuze.

### 7.1 Ideea din aviație

Înainte de fiecare zbor, pilotul parcurge o listă de verificare scrisă (*pre-flight checklist*): combustibil, comenzi, instrumente, uși. Nu o face din memorie și nu sare peste ea „pentru că ieri a mers”. Dacă un singur punct pică, avionul nu decolează.

![Foto 3 — Un pilot parcurge lista de verificare înainte de decolare](/images/sessions/linux-for-testing/photos/lx_s6_preflight.jpg)

*Foto 3 — Un pilot al US Air Force parcurge lista de verificare înainte de decolare (Polonia, iunie 2014). Lista scrisă există tocmai pentru că memoria și grabă cedează exact atunci când contează. Sursa: US Air Force, Wikimedia Commons, domeniu public*

Pentru o suită de teste, lista noastră are cinci puncte:

1. **Comenzile necesare există** (`bash`, `grep`, `awk`, `sed`, iar în CI și `curl`, `jq`).
2. **Secretele și variabilele sunt setate** (de exemplu `TEST_USER`).
3. **Configurația e validă** (`config/test.env` există, nu e gol, are `BASE_URL`).
4. **Există spațiu pe disc** pentru log-uri, capturi de ecran și rapoarte.
5. **Serviciul testat răspunde** la `/health` cu 200, cu retry, pentru că poate fi încă în pornire.

### 7.2 Scriptul complet

```bash
#!/usr/bin/env bash
# preflight.sh - verifică mediul ÎNAINTE de suita de teste, apoi o pornește.
# Exit: 0 = totul OK și testele au trecut; 1 = pre-flight picat (testele NU au rulat); altfel = codul suitei.
set -euo pipefail
readonly HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$HERE"
source lib/log.sh

BASE_URL="${BASE_URL:-http://127.0.0.1:8080}"
read -r -a REQUIRED_CMDS <<< "${REQUIRED_CMDS:-bash grep awk sed}"
MIN_FREE_MB="${MIN_FREE_MB:-500}"
export LOG_FILE="${LOG_FILE:-logs/preflight_$(date +%Y%m%d_%H%M%S).log}"
mkdir -p "$(dirname "$LOG_FILE")"
FAILED=0

check() {   # check "description" command [args...]
  local name=$1; shift
  if "$@"; then log OK "$name"; else log FAIL "$name"; FAILED=$((FAILED + 1)); fi
}
has_commands() {
  local c missing=()
  for c in "${REQUIRED_CMDS[@]}"; do command -v "$c" > /dev/null || missing+=("$c"); done
  (( ${#missing[@]} == 0 )) || { log INFO "missing commands: ${missing[*]}"; return 1; }
}
has_secrets()  { [[ -n "${TEST_USER:-}" ]]; }
config_valid() { [[ -s config/test.env ]] && grep -q '^BASE_URL=' config/test.env; }
disk_ok() {
  local free_mb
  free_mb=$(df -Pm . | awk 'NR==2 {print $4}')
  log INFO "free disk space: ${free_mb} MB (minimum ${MIN_FREE_MB})"
  (( free_mb >= MIN_FREE_MB ))
}
health_200()   { [[ "$(http_code "$BASE_URL/health")" == "200" ]]; }
service_up()   { retry "${HEALTH_ATTEMPTS:-4}" 1 health_200; }

log INFO "pre-flight for $BASE_URL on $(hostname), bash $BASH_VERSION"
check "required commands: ${REQUIRED_CMDS[*]}" has_commands
check "TEST_USER is set"                       has_secrets
check "config/test.env is valid"               config_valid
check "disk space >= ${MIN_FREE_MB} MB"        disk_ok
check "service $BASE_URL/health answers 200"   service_up

if (( FAILED > 0 )); then
  log FAIL "pre-flight: $FAILED check(s) failed - test suite NOT started"
  exit 1
fi
log OK "pre-flight passed - starting the test suite"
if tests/smoke.sh; then
  log OK "test suite passed"
else
  rc=$?
  log FAIL "test suite failed (exit $rc)"
  exit "$rc"
fi
```

![Fig. 10 — preflight.sh: verifică mediul, abia apoi pornește testele](/images/sessions/linux-for-testing/lx_s6/fig10_preflight_flow.png)

*Fig. 10 — preflight.sh: verifică mediul, abia apoi pornește testele:*

- **Fiecare verificare este o funcție mică** (`has_commands`, `disk_ok`, `service_up`), apelată prin `check "descriere" funcție`. Adaugi o verificare nouă scriind o funcție și o linie.
- **`check` nu oprește scriptul la primul eșec.** Le rulează pe toate și numără eșecurile, ca raportul să arate **toate** problemele dintr-o singură rulare.
- **Dacă `FAILED > 0`**, scriptul iese cu 1 și **nu** pornește testele. Altfel, rulează `tests/smoke.sh` și iese cu codul suitei.
- **Totul e configurabil din exterior** prin variabile cu valori implicite: `BASE_URL`, `REQUIRED_CMDS`, `MIN_FREE_MB`, `HEALTH_ATTEMPTS`, `LOG_FILE`.

Detalii care merită observate:

- **`readonly HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"`** află directorul scriptului, oricare ar fi directorul din care e apelat, apoi `cd "$HERE"`. Scriptul merge la fel din IDE, din CI sau din `cron`.
- **`read -r -a REQUIRED_CMDS <<< "..."`** transformă o listă separată prin spații într-un **tablou** Bash, parcurs apoi cu `"${REQUIRED_CMDS[@]}"`.
- **`command -v`** este felul portabil de a verifica dacă o comandă există (mai bun decât `which`).
- **`df -Pm .`** dă spațiul în MB, în format POSIX pe o singură linie, ușor de citit cu `awk`.

Suita de smoke apelată la final este scurtă și folosește aceleași funcții:

```bash
#!/usr/bin/env bash
# Suita de smoke: trei verificări HTTP, ieșire = numărul de eșecuri
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$HERE/../lib/log.sh"
BASE_URL="${BASE_URL:-http://127.0.0.1:8080}"
FAILS=0
expect() {   # expect NAME PATH CODE
  local got
  got=$(http_code "$BASE_URL$2")
  if [[ "$got" == "$3" ]]; then echo "  PASS  $1 ($2 -> $got)"; else echo "  FAIL  $1 ($2 -> $got, expected $3)"; FAILS=$((FAILS + 1)); fi
}
echo "smoke suite against $BASE_URL"
expect "health is up"           /health         200
expect "unknown route is 404"   /api/v1/missing 404
expect "health with query string" "/health?probe=ci" 200
echo "smoke: $((3 - FAILS))/3 passed"
exit "$FAILS"
```

### 7.3 Rulat real: mediu sănătos

Cu serverul de test pornit și `TEST_USER` setat doar pentru această comandă:

```console
qa@ubuntu:~/qa-lab$ TEST_USER=qa.bot ./preflight.sh; echo "exit=$?"
2026-12-05 13:38:31 [INFO ] pre-flight for http://127.0.0.1:8080 on qa-runner, bash 5.2.21(1)-release
2026-12-05 13:38:31 [OK   ] required commands: bash grep awk sed
2026-12-05 13:38:31 [OK   ] TEST_USER is set
2026-12-05 13:38:31 [OK   ] config/test.env is valid
2026-12-05 13:38:32 [INFO ] free disk space: 11074 MB (minimum 500)
2026-12-05 13:38:32 [OK   ] disk space >= 500 MB
2026-12-05 13:38:32 [INFO ] ok after 1 attempt(s): health_200
2026-12-05 13:38:32 [OK   ] service http://127.0.0.1:8080/health answers 200
2026-12-05 13:38:32 [OK   ] pre-flight passed - starting the test suite
smoke suite against http://127.0.0.1:8080
  PASS  health is up (/health -> 200)
  PASS  unknown route is 404 (/api/v1/missing -> 404)
  PASS  health with query string (/health?probe=ci -> 200)
smoke: 3/3 passed
2026-12-05 13:38:32 [OK   ] test suite passed
exit=0
qa@ubuntu:~/qa-lab$ ls logs/ | grep preflight | wc -l
1
```

Toate cele cinci verificări au trecut, serviciul a răspuns din prima încercare, iar suita de smoke a rulat (3/3) și scriptul a ieșit cu **0**. Log-ul complet a rămas și în `logs/preflight_<dată>_<oră>.log`, gata de atașat ca artefact în CI.

### 7.4 Rulat real: mediu bolnav

Acum fără server, fără `TEST_USER` și cu cerința ca `curl` și `jq` să existe (în containerul de laborator lipsesc amândouă):

```console
qa@ubuntu:~/qa-lab$ REQUIRED_CMDS="bash curl jq" HEALTH_ATTEMPTS=3 ./preflight.sh; echo "exit=$?"
2026-12-05 13:38:47 [INFO ] pre-flight for http://127.0.0.1:8080 on qa-runner, bash 5.2.21(1)-release
2026-12-05 13:38:47 [INFO ] missing commands: curl jq
2026-12-05 13:38:47 [FAIL ] required commands: bash curl jq
2026-12-05 13:38:47 [FAIL ] TEST_USER is set
2026-12-05 13:38:47 [OK   ] config/test.env is valid
2026-12-05 13:38:47 [INFO ] free disk space: 11074 MB (minimum 500)
2026-12-05 13:38:47 [OK   ] disk space >= 500 MB
2026-12-05 13:38:47 [WARN ] attempt 1/3 failed, retrying in 1s: health_200
2026-12-05 13:38:48 [WARN ] attempt 2/3 failed, retrying in 2s: health_200
2026-12-05 13:38:50 [ERROR] failed after 3 attempts: health_200
2026-12-05 13:38:50 [FAIL ] service http://127.0.0.1:8080/health answers 200
2026-12-05 13:38:50 [FAIL ] pre-flight: 3 check(s) failed - test suite NOT started
exit=1
```

Într-o singură rulare, de 3 secunde, raportul spune exact ce lipsește: două comenzi, un secret și serviciul. Suita **nu** a pornit, iar codul de ieșire 1 face pasul de CI roșu, cu un mesaj pe care oricine din echipă îl înțelege. Fără pre-flight, aceeași situație ar fi produs zeci de teste picate cu „Connection refused” și „command not found”, pe care cineva ar fi trebuit să le analizeze unul câte unul.

#### 🕵️ Ochiul de Tester: pre-flight-ul nu înlocuiește testele

Un pre-flight verifică **mediul**, nu **aplicația**. Ține-l scurt (secunde, nu minute), fără efecte secundare (nu creează date, nu modifică nimic) și fără logică de business. Dacă începi să pui în el „verifică și că login-ul merge”, ai mutat un test funcțional într-un loc unde eșecul lui va fi interpretat greșit, ca „mediu indisponibil”. Granița corectă: pre-flight = „pot rula testele?”, suita = „aplicația face ce trebuie?”.

---

## **Capitolul 8: Integrare în CI/CD: GitHub Actions & Docker 🐳**

**🧠 Perspectivă**

Un script care rulează doar pe laptopul tău e o unealtă personală. Rulat automat la fiecare `push`, pe o mașină curată, devine o **plasă de siguranță** pentru toată echipa. În cursurile anterioare ai văzut pipeline-uri de CI pentru Postman/Newman, pytest și Maven. Aici construim pipeline-ul „de jos”: scripturile Bash din această sesiune, rulate de GitHub Actions și împachetate într-o imagine Docker.

### 8.1 Workflow-ul GitHub Actions

Un workflow este un fișier YAML în `.github/workflows/`. Iată workflow-ul sesiunii:

```yaml
name: preflight-and-smoke

on:
  push:
    branches: [main]
  pull_request:
  workflow_dispatch:
  schedule:
    - cron: "0 6 * * 1-5"      # Monday-Friday, 06:00 UTC

permissions:
  contents: read

jobs:
  smoke:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    env:
      BASE_URL: http://127.0.0.1:8080
      MIN_FREE_MB: "500"
    steps:
      - name: Check out the repository
        uses: actions/checkout@v4

      - name: Lint the shell scripts
        run: shellcheck --severity=error preflight.sh healthcheck.sh smoke_from_csv.sh lib/*.sh tests/*.sh

      - name: Start the test backend, then run pre-flight + smoke
        env:
          TEST_USER: ${{ secrets.TEST_USER }}
        run: |
          chmod +x preflight.sh healthcheck.sh smoke_from_csv.sh tests/*.sh scripts/fake_api.pl
          mkdir -p logs reports
          nohup ./scripts/fake_api.pl 8080 > logs/api.out 2>&1 &
          ./preflight.sh

      - name: Contract smoke from CSV (JUnit report)
        run: ./smoke_from_csv.sh data/endpoints_ci.csv

      - name: Upload logs and reports
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: preflight-logs
          path: |
            logs/
            reports/
```

![Fig. 11 — Anatomia unui workflow GitHub Actions](/images/sessions/linux-for-testing/lx_s6/fig11_gha_anatomy.png)

*Fig. 11 — Anatomia unui workflow GitHub Actions:*

- **`on:`** spune când rulează: la `push` pe `main`, la fiecare pull request, manual (`workflow_dispatch`) și programat (`schedule`, cu sintaxa `cron`, în ora UTC).
- **`permissions: contents: read`** dă token-ului automat al workflow-ului doar dreptul de citire. Este principiul privilegiului minim din Sesiunea 4, aplicat în CI.
- **`runs-on: ubuntu-24.04`** alege mașina virtuală. **`timeout-minutes: 15`** oprește jobul dacă se blochează (implicit, GitHub așteaptă până la 6 ore).
- **`uses:`** rulează o acțiune gata făcută (`actions/checkout@v4`, `actions/upload-artifact@v4`). **`run:`** rulează comenzile tale în Bash. Dacă vreo comandă iese cu un cod diferit de 0, pasul devine roșu.
- **`${{ secrets.TEST_USER }}`** citește un secret din setările repository-ului. GitHub îl maschează (`***`) în log-uri.
- **`if: always()`** face ca log-urile și rapoartele să fie încărcate ca artefacte chiar și când un pas anterior a picat.

Detalii practice (verificat static, documentația GitHub Actions și imaginea `ubuntu-24.04`):

- **`shellcheck` și `jq` sunt preinstalate** pe runner-ele `ubuntu-24.04`. `--severity=error` face ca doar erorile să blocheze pipeline-ul; avertismentele (de exemplu variabilele fără ghilimele) apar în log, ca să le corectezi treptat.
- **Serverul de test și `preflight.sh` rulează în același pas `run:`**, ca procesul pornit cu `&` să fie garantat activ când începe verificarea. GitHub oprește oricum toate procesele rămase la finalul jobului.
- **Un pas `run:` pe Linux rulează cu `bash -e`**, deci prima comandă care pică oprește pasul. Scriptul nostru are oricum propriul `set -euo pipefail`.

### 8.2 Docker: același mediu peste tot

„Pe runner merge, la mine nu” are aproape întotdeauna aceeași cauză: alte versiuni de unelte. O imagine Docker împachetează sistemul de operare, uneltele și scripturile într-un singur artefact, care rulează identic pe laptop, pe runner și pe serverul de QA.

```dockerfile
# Imagine de test minimă: Ubuntu 24.04 + bash, curl, jq, perl, iproute2
FROM ubuntu:24.04

ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update \
 && apt-get install -y --no-install-recommends bash curl jq perl iproute2 ca-certificates \
 && rm -rf /var/lib/apt/lists/*

RUN useradd --create-home --shell /bin/bash qa
WORKDIR /home/qa/app
COPY --chown=qa:qa . .
RUN chmod +x preflight.sh healthcheck.sh smoke_from_csv.sh tests/*.sh scripts/fake_api.pl

USER qa
ENV BASE_URL=http://127.0.0.1:8080 \
    TEST_USER=docker-qa \
    MIN_FREE_MB=200

# Pornește backend-ul de test în fundal, apoi pre-flight + smoke; codul de ieșire = al lui preflight.sh
CMD ["bash", "-c", "mkdir -p logs && ./scripts/fake_api.pl 8080 > logs/api.out 2>&1 & sleep 1 && ./preflight.sh"]
```

![Fig. 12 — Docker: aceeași imagine de test pe laptop și în CI](/images/sessions/linux-for-testing/lx_s6/fig12_docker.png)

*Fig. 12 — Docker: aceeași imagine de test pe laptop și în CI:*

- **`FROM ubuntu:24.04`** pornește de la imaginea oficială Ubuntu 24.04 LTS.
- **Un singur `RUN apt-get`**, cu `--no-install-recommends` și ștergerea cache-ului `apt`, ține imaginea mică.
- **`useradd qa` + `USER qa`**: testele nu rulează ca `root` (Sesiunea 4). `COPY --chown` dă fișierele utilizatorului `qa`.
- **`CMD`** pornește serverul de test în fundal și apoi `preflight.sh`. **Codul de ieșire al containerului este codul lui `preflight.sh`.**

Construire și rulare (verificat static, `docker build --help`, `docker run --help`):

```console
qa@ubuntu:~/qa-lab$ docker build -t qa-preflight .
qa@ubuntu:~/qa-lab$ docker run --rm qa-preflight; echo "exit=$?"
qa@ubuntu:~/qa-lab$ docker run --rm -e TEST_USER= qa-preflight; echo "exit=$?"     # secret gol → exit 1
qa@ubuntu:~/qa-lab$ docker run --rm -v "$PWD/logs:/home/qa/app/logs" qa-preflight  # log-urile rămân pe disc
```

În imagine există `curl`, deci `http_code` din `lib/log.sh` folosește automat `curl` în loc de `/dev/tcp`: aceeași funcție, două implementări, aceeași ieșire. Un fișier `.dockerignore` (cu `logs/`, `reports/`, `.git/`) împiedică trimiterea gunoiului în contextul de build.

![Foto 4 — O navă portacontainer în portul Los Angeles](/images/sessions/linux-for-testing/photos/lx_s6_containership.jpg)

*Foto 4 — Nava portacontainer NYK Themis în portul Los Angeles. Containerul standard a revoluționat transportul pentru că marfa nu mai e reîmpachetată la fiecare port; imaginile Docker fac același lucru pentru software. Sursa: Downtowngal, Wikimedia Commons, licență CC BY-SA 4.0*

### 8.3 Pipeline-ul complet

![Fig. 13 — Pipeline-ul complet al sesiunii](/images/sessions/linux-for-testing/lx_s6/fig14_pipeline.png)

*Fig. 13 — Pipeline-ul complet al sesiunii:*

- **Fiecare cutie este un script cu un cod de ieșire clar**: `shellcheck`, `preflight.sh`, `tests/smoke.sh`, `smoke_from_csv.sh`.
- **Artefactele** (log-uri cu marcaj de timp, raportul JUnit) se încarcă la final, indiferent de rezultat.
- **`healthcheck.sh`** (Capitolul 9) nu face parte din pipeline-ul de commit, ci rulează programat și alertează echipa.

#### 💡 Analogia QualiAdept: „Containerul de transport”

Înainte de anii '50, marfa era încărcată și descărcată bucată cu bucată în fiecare port, iar la fiecare manevră se mai pierdea sau se strica ceva. Containerul standard a schimbat totul: îl încarci o dată, îl sigilezi, iar macaralele din orice port din lume îl mută identic. Imaginea Docker este containerul testelor tale: o închizi o dată (`docker build`), iar laptopul, runner-ul de CI și serverul de QA o „descarcă” la fel, cu exact aceleași unelte, în aceleași versiuni.

#### ⌨️ Terminal QualiAdept: workflow-ul tău pe GitHub

1. Creează un repository nou pe GitHub și copiază în el conținutul arhivei sesiunii (sau trusa finală `qualiadept-linux-for-testing`).
2. În **Settings → Secrets and variables → Actions**, adaugă secretul `TEST_USER` cu orice valoare.
3. Fă un `git push`, apoi deschide tab-ul **Actions**: jobul `smoke` trebuie să fie verde.
4. Șterge secretul și rulează din nou workflow-ul (**Run workflow**): pasul de pre-flight trebuie să devină roșu, cu `TEST_USER is set` → `FAIL`.
5. Descarcă artefactul `preflight-logs` și deschide log-ul pre-flight-ului.

---

## **Capitolul 9: Provocarea sesiunii: un health-check care ridică alerta 🚨**

**🧠 Perspectivă**

Pre-flight-ul răspunde la „pot porni testele acum?”. Un **health-check** programat răspunde la altă întrebare: „mediul de test (sau producția) e încă în viață?”. Rulează la câteva minute, fără ca cineva să-l pornească, iar când serviciul cade, **anunță** echipa înainte să afle de la utilizatori sau de la un coleg care „nu poate testa nimic de o oră”.

### 9.1 Ce trebuie să facă

Specificația provocării:

1. Primește URL-ul de verificat și, opțional, numărul de încercări și pauza dintre ele.
2. Verifică codul HTTP. **200 → OK**, exit 0.
3. La orice alt cod sau lipsă de conexiune, **reîncearcă** (un serviciu poate „sughița” o secundă, în timpul unui restart).
4. După N încercări eșuate, scrie o linie **ALERT** cu dată, oră și mașină în `logs/alerts.log`, o afișează și, dacă e configurat, trimite mesajul la un **webhook** (Slack, Microsoft Teams), apoi iese cu **1**.

![Foto 5 — Un detector de fum: verifică permanent și tace până când e nevoie de el](/images/sessions/linux-for-testing/photos/lx_s6_smokedetector.jpg)

*Foto 5 — Un detector de fum pe tavan. Ca un health-check bun, verifică permanent, nu deranjează pe nimeni cât timp totul e în regulă și sună imediat ce apare o problemă reală. Sursa: Georg Pik, Wikimedia Commons, licență CC0*

### 9.2 Soluția

```bash
#!/usr/bin/env bash
# healthcheck.sh URL [ÎNCERCĂRI] [PAUZĂ] - verifică un serviciu și ridică o ALERTĂ dacă e căzut.
# Exit 0 = serviciul răspunde 200; exit 1 = căzut (alertă scrisă în ALERT_LOG și, opțional, trimisă la WEBHOOK_URL).
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$HERE/lib/log.sh"
URL="${1:?usage: healthcheck.sh URL [attempts] [delay]}"
ATTEMPTS="${2:-3}"
DELAY="${3:-2}"
ALERT_LOG="${ALERT_LOG:-logs/alerts.log}"
WEBHOOK_URL="${WEBHOOK_URL:-}"
mkdir -p "$(dirname "$ALERT_LOG")"

alert() {
  local msg="ALERT $(date '+%Y-%m-%d %H:%M:%S') $(hostname): $*"
  echo "$msg" >> "$ALERT_LOG"
  log ALERT "$*"
  if [[ -n "$WEBHOOK_URL" ]] && command -v curl > /dev/null; then
    curl -s -o /dev/null --max-time 10 -X POST -H 'Content-Type: application/json' \
         -d "{\"text\": \"$msg\"}" "$WEBHOOK_URL" || log WARN "webhook not reachable"
  fi
}

code=000
for (( i = 1; i <= ATTEMPTS; i++ )); do
  code=$(http_code "$URL")
  if [[ "$code" == "200" ]]; then
    log OK "$URL -> 200 (attempt $i/$ATTEMPTS)"
    exit 0
  fi
  log WARN "$URL -> $code (attempt $i/$ATTEMPTS)"
  (( i < ATTEMPTS )) && sleep "$DELAY"
done
alert "$URL is DOWN after $ATTEMPTS attempts (last code: $code)"
exit 1
```

![Fig. 14 — healthcheck.sh: verificare, reîncercări, alertă](/images/sessions/linux-for-testing/lx_s6/fig13_healthcheck.png)

*Fig. 14 — healthcheck.sh: verificare, reîncercări, alertă:*

- **`URL="${1:?usage: ...}"`** face URL-ul obligatoriu: fără el, scriptul se oprește cu mesajul de utilizare.
- **Bucla `for (( i = 1; ... ))`** reîncearcă de până la `ATTEMPTS` ori. La primul 200 iese imediat cu 0.
- **`alert()`** scrie mereu în fișier (dovada rămâne chiar dacă rețeaua e căzută) și trimite webhook-ul doar dacă `WEBHOOK_URL` e setat și există `curl`.
- **Codul `000`** înseamnă „nicio conexiune” (refused sau timeout), aceeași convenție ca la `curl -w '%{http_code}'`.

### 9.3 Rulat real: trei scenarii

**Serviciul funcționează:**

```console
qa@ubuntu:~/qa-lab$ ./healthcheck.sh http://127.0.0.1:8080/health; echo "exit=$?"
2026-12-05 13:39:08 [OK   ] http://127.0.0.1:8080/health -> 200 (attempt 1/3)
exit=0
```

**Serviciul e căzut:**

```console
qa@ubuntu:~/qa-lab$ ./healthcheck.sh http://127.0.0.1:8080/health 3 1; echo "exit=$?"
2026-12-05 13:40:47 [WARN ] http://127.0.0.1:8080/health -> 000 (attempt 1/3)
2026-12-05 13:40:48 [WARN ] http://127.0.0.1:8080/health -> 000 (attempt 2/3)
2026-12-05 13:40:49 [WARN ] http://127.0.0.1:8080/health -> 000 (attempt 3/3)
2026-12-05 13:40:49 [ALERT] http://127.0.0.1:8080/health is DOWN after 3 attempts (last code: 000)
exit=1
qa@ubuntu:~/qa-lab$ cat logs/alerts.log
ALERT 2026-12-05 13:40:49 qa-runner: http://127.0.0.1:8080/health is DOWN after 3 attempts (last code: 000)
```

**Serviciul „clipește”: pornește abia după aproximativ 2,5 secunde, în timpul verificării:**

```console
qa@ubuntu:~/qa-lab$ ./healthcheck.sh http://127.0.0.1:8080/health 4 1; echo "exit=$?"
2026-12-05 13:41:01 [WARN ] http://127.0.0.1:8080/health -> 000 (attempt 1/4)
2026-12-05 13:41:02 [WARN ] http://127.0.0.1:8080/health -> 000 (attempt 2/4)
2026-12-05 13:41:03 [WARN ] http://127.0.0.1:8080/health -> 000 (attempt 3/4)
2026-12-05 13:41:04 [OK   ] http://127.0.0.1:8080/health -> 200 (attempt 4/4)
exit=0
```

Al treilea scenariu arată de ce reîncercările contează: fără ele, un restart normal de 2 secunde ar fi trimis o alertă falsă. O echipă care primește alerte false de câteva ori pe zi începe să le ignore, iar ziua în care alerta e reală trece neobservată (*alert fatigue*).

### 9.4 Programarea și trimiterea alertei

Health-check-ul rulează programat. Pe un server, cu `cron` (verificat static, `man 5 crontab`):

```console
qa@ubuntu:~$ crontab -e
# la fiecare 5 minute, cu log separat:
*/5 * * * * cd /home/qa/qa-lab && WEBHOOK_URL=https://hooks.example.com/T000/B000/XXXX ./healthcheck.sh https://staging.qualiadept.local/health 3 10 >> logs/healthcheck.log 2>&1
```

În GitHub Actions, același lucru se face cu `on: schedule: - cron: "*/15 * * * *"`. Atenție: GitHub nu garantează ora exactă a rulărilor programate, care pot întârzia la încărcare mare, iar intervalul minim este de 5 minute.

Webhook-urile Slack și Microsoft Teams primesc un `POST` cu un JSON care conține câmpul `text`. Este exact ce trimite `alert()`. URL-ul webhook-ului este un **secret**: oricine îl are poate posta în canalul echipei. Se păstrează în secretele CI sau într-un fișier cu permisiuni `600` (Sesiunea 4), niciodată în cod.

#### 🕵️ Ochiul de Tester: testează și alerta

Un health-check care n-a alertat niciodată fie are noroc, fie nu funcționează. Testează-l intenționat, ca pe orice altă funcționalitate: oprește serviciul de test, verifică dacă alerta ajunge în canal, în cât timp și cu un mesaj pe care îl înțelege cineva trezit la 3 noaptea (ce serviciu, ce mașină, de când, ce cod). Apoi pornește serviciul și verifică dacă alertele **încetează**. Mulți uită al doilea pas, iar canalul se umple de mesaje vechi.

---

## **Capitolul 10: Matricea de Decizie QualiAdept 🧭**

**🧠 Perspectivă**

Matricea sesiunii adună problemele tipice ale scripturilor și pipeline-urilor de testare: simptomul pe care îl vezi, cauza probabilă și corectura.

### 10.1 De la simptom la corectură

| Simptom | Cauza probabilă | Corectura |
|---|---|---|
| `Permission denied`, exit 126 | lipsește bitul `x` | `chmod +x script.sh` (și în Git) |
| `bash\r: No such file or directory` | terminații Windows (CRLF) | `sed -i 's/\r$//'`, `.gitattributes` cu `eol=lf` |
| `command not found`, exit 127 | unealtă lipsă sau `PATH` diferit în CI | verificare `command -v` în pre-flight |
| `NAME: command not found` la atribuire | spații în jurul lui `=` | `NAME=valoare` |
| fișierul cu spațiu „nu există” | variabilă fără ghilimele | `"$F"`, `"$@"`; `shellcheck` |
| script verde, deși o comandă a picat | lipsește `set -e`, sau `exit 0` la final | `set -euo pipefail`, `exit "$FAILS"` |
| „0 erori” când log-ul nu există | pipe fără `pipefail` | `set -o pipefail` |
| exit 141 aleatoriu | `SIGPIPE` cu `grep -q` / `head` + `pipefail` | `grep ... > /dev/null` |
| `[[ 10 > 9 ]]` fals | comparație de text | `(( 10 > 9 ))` sau `-gt` |
| `unbound variable` | variabilă nedefinită cu `set -u` | `${VAR:-implicit}` sau `${VAR:?mesaj}` |
| testele pică doar uneori în CI | `sleep` fix în loc de așteptare activă | `retry` cu backoff pe `/health` |
| fișiere temporare / servere rămase după eșec | lipsește curățenia | `trap '...' EXIT` |
| pipeline roșu fără detalii | log-urile nu se păstrează la eșec | `upload-artifact` cu `if: always()` |
| secret afișat în log | `set -x`, `echo "$TOKEN"`, `curl -v` | fără `set -x` în pașii cu secrete; secrete mascate |
| alerte false în fiecare zi | o singură încercare, fără toleranță | reîncercări + pauză; prag de N eșecuri |

### 10.2 Cele cinci reguli de aur

1. **`set -euo pipefail` în primul rând util al fiecărui script.** Apoi tratezi explicit, cu `if` sau `|| true`, ce are voie să pice.
2. **Ghilimele duble în jurul fiecărei variabile.** Rulează `shellcheck` local și în CI.
3. **Codul de ieșire este interfața.** 0 doar dacă totul e bine; documentează celelalte coduri în antet.
4. **Nicio așteptare „pe ghicite”.** Retry cu limită și backoff, timeout pe orice operație de rețea.
5. **Curățenie garantată și dovezi păstrate.** `trap ... EXIT` pentru curățenie, log-uri cu marcaj de timp și artefacte în CI.

---

## **Capitolul 11: 🛡️ The Tester's Eye & AI Guardrails**

**🧠 Perspectivă**

Asistenții AI scriu scripturi Bash foarte repede și, de cele mai multe ori, „merg”. Problema e că Bash pedepsește dur micile neatenții: o variabilă fără ghilimele, un `rm -rf` cu o cale goală, un secret afișat în log, un text din exterior lipit direct în cod. Un script de CI generat de AI rulează cu drepturi reale, pe date reale, de sute de ori pe zi. Revizuirea lui este o activitate de testare.

### 11.1 Tipare frecvente în scripturile generate de AI

| Ce generează AI-ul des | Riscul | Varianta sigură |
|---|---|---|
| `for f in $(ls *.xml)` | se strică la spații și caractere speciale | `for f in *.xml; do ... "$f"` |
| `rm -rf $DIR/*` | `DIR` gol → `rm -rf /*` | `rm -rf "${DIR:?}"/*` + verificare explicită |
| lipsa `set -euo pipefail` | erorile trec neobservate | modul strict + tratare explicită |
| `curl ... \| bash` în instalare | cod nevăzut, nefixat la o versiune | descarci, verifici suma de control, rulezi |
| `set -x` pentru „debug” lăsat în CI | afișează toate variabilele, inclusiv secretele | `set -x` doar local; în CI, log-uri explicite |
| `echo "Token: $TOKEN"` | secretul ajunge în log și în artefacte | nu afișa secrete; GitHub le maschează doar pe cele declarate ca secrete |
| `eval "$USER_INPUT"` | execută orice text primit | niciodată `eval` pe date din exterior |
| `run: echo "${{ github.event.pull_request.title }}"` | injecție de cod în workflow (Bonus, Ultralytics) | `env: TITLE: ${{ ... }}` + `"$TITLE"` |
| `permissions: write-all` sau lipsa `permissions` | token cu drepturi largi | `permissions: contents: read`, extinse punctual |
| `sleep 30` „ca să pornească serverul” | teste instabile și lente | `retry` pe `/health` |

### 11.2 Checklist de revizuire pentru un script generat

1. **Rulează `shellcheck`** pe script. Fiecare avertisment are un cod (SC2086, SC2155…) cu explicație pe wiki-ul proiectului.
2. **Caută `rm`, `mv`, `chmod`, `chown`, `curl`, `eval`, `sudo`.** Pentru fiecare, întreabă-te: ce se întâmplă dacă variabila e goală? Dacă textul conține spații, `;` sau `$(...)`?
3. **Verifică secretele.** Nu apar în `echo`, `set -x`, URL-uri (`https://user:parola@...`) sau în artefacte.
4. **Verifică datele din exterior.** Numele de branch, titlul PR-ului, numele fișierelor încărcate și parametrii din webhook-uri intră ca variabile între ghilimele, niciodată interpolate în cod.
5. **Rulează scriptul pe cazul care trebuie să pice.** Un pre-flight fără server, un health-check pe un port închis. Codul de ieșire trebuie să fie diferit de 0.
6. **Fixează versiunile.** `actions/checkout@v4` (sau chiar un SHA de commit), `ubuntu:24.04`, nu `latest`.

#### 🕵️ Ochiul de Tester: AI-ul nu știe unde rulează scriptul

Un asistent AI optimizează pentru „scriptul face ce i s-a cerut”, nu pentru „scriptul nu poate face rău”. Nu știe că `DIR` vine dintr-un secret care uneori lipsește, că runner-ul are acces la registrul de pachete al firmei sau că numele de branch-uri vin de la oameni din afara echipei. Tu știi. Tratează scriptul generat ca pe codul unui coleg nou și talentat: îl citești rând cu rând, îl rulezi pe cazurile limită și abia apoi îl lași în pipeline.

---

## **Capitolul 12: 💻 Provocări Interactive în Terminal**

**🧠 Perspectivă**

Ai scris și ai rulat scripturi adevărate. Provocările de mai jos sunt cele de pe pagina sesiunii din LMS-ul QualiAdept, unde le rezolvi în terminalul virtual `<LinuxTerminal>` și primești imediat rezultatul testelor automate.

### Provocarea 1: Trei coduri de ieșire ale lui grep

**Scenariu:** Un pas de CI care face „grep pe log” trebuie să știe dacă 1 înseamnă „nimic găsit” (bine) sau 2 înseamnă „nu am putut citi log-ul” (rău).

**Dificultate:** ușor · **Concepte:** $? · exit codes 0/1/2 · grep -q  
**Material:** Sesiunea 6 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s6-c1"
  :title="linux_s6_c1_title"
  :description="linux_s6_c1_description"
  :initial-code="linux_s6_c1_initialCode"
  :test-cases="linux_s6_c1_tests"
  :solution="linux_s6_c1_solution"
  :hint="linux_s6_c1_hint"
/>

---

### Provocarea 2: Script cu parametri și mesaj de utilizare

**Scenariu:** Scripturile de suport ale echipei QA sunt folosite și de alții: un mesaj de utilizare clar și un exit code corect economisesc ore de depanare în CI.

**Dificultate:** mediu · **Concepte:** $1 $2 $# · if [ ] · exit 2 · >&2 · $(...)  
**Material:** Sesiunea 6 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s6-c2"
  :title="linux_s6_c2_title"
  :description="linux_s6_c2_description"
  :initial-code="linux_s6_c2_initialCode"
  :test-cases="linux_s6_c2_tests"
  :solution="linux_s6_c2_solution"
  :hint="linux_s6_c2_hint"
/>

---

### Provocarea 3: Inventarul log-urilor cu o buclă for

**Scenariu:** Înainte de a atașa log-urile la raportul de test, verifici automat că toate există și nu sunt goale – indiferent câte log-uri apar în viitor.

**Dificultate:** mediu · **Concepte:** for f in *.log · basename · $(wc -l < f) · done > file  
**Material:** Sesiunea 6 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s6-c3"
  :title="linux_s6_c3_title"
  :description="linux_s6_c3_description"
  :initial-code="linux_s6_c3_initialCode"
  :test-cases="linux_s6_c3_tests"
  :solution="linux_s6_c3_solution"
  :hint="linux_s6_c3_hint"
/>

---

### Provocarea 4: Scriptul de health check pentru CI

**Scenariu:** Acesta e scriptul real care rulează în pipeline înainte de suită: dacă iese cu 1, job-ul se oprește și nu pierzi 20 de minute cu teste care oricum ar pica.

**Dificultate:** avansat · **Concepte:** ${1:-default} · curl -w %{http_code} · if/else · exit 0/1  
**Material:** Sesiunea 6 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s6-c4"
  :title="linux_s6_c4_title"
  :description="linux_s6_c4_description"
  :initial-code="linux_s6_c4_initialCode"
  :test-cases="linux_s6_c4_tests"
  :solution="linux_s6_c4_solution"
  :hint="linux_s6_c4_hint"
/>

---

### Provocarea 5: Smoke pe mai multe endpoint-uri cu "$@"

**Scenariu:** Smoke test-ul de după deploy: o singură comandă în pipeline, lista de endpoint-uri vine din configurație.

**Dificultate:** avansat · **Concepte:** "$@" · for · $((…)) · exit code din test / exit code from test  
**Material:** Sesiunea 6 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s6-c5"
  :title="linux_s6_c5_title"
  :description="linux_s6_c5_description"
  :initial-code="linux_s6_c5_initialCode"
  :test-cases="linux_s6_c5_tests"
  :solution="linux_s6_c5_solution"
  :hint="linux_s6_c5_hint"
/>

---

### Provocarea 6: Pre-flight-ul de CI cu o funcție check

**Scenariu:** Pre-flight-ul rulează înaintea oricărei suite: un raport lizibil pentru oameni (PASS/FAIL) și un exit code pentru pipeline.

**Dificultate:** avansat · **Concepte:** funcții / functions · if "$@" · || FAILED=… · exit code final / final exit code  
**Material:** Sesiunea 6 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s6-c6"
  :title="linux_s6_c6_title"
  :description="linux_s6_c6_description"
  :initial-code="linux_s6_c6_initialCode"
  :test-cases="linux_s6_c6_tests"
  :solution="linux_s6_c6_solution"
  :hint="linux_s6_c6_hint"
/>

## **Capitolul 13: Recapitulare: cheat-sheet & Misiune practică 🎯**

**🧠 Perspectivă**

Ai acum toate piesele unui pipeline de testare scris în Bash: un script robust, verificări de mediu, retry, log-uri, alertă, CI și Docker. Recapitularea e „fișa de buzunar” a sesiunii, iar misiunea practică produce un artefact pe care orice sistem de CI îl înțelege: un raport JUnit XML.

### 13.1 Cheat-sheet: sintaxa sesiunii

| Construcție | Ce face | Exemplu |
|---|---|---|
| `#!/usr/bin/env bash` | shebang portabil | prima linie a fiecărui script |
| `set -euo pipefail` | modul strict | a doua linie |
| `VAR=valoare`, `"$VAR"` | atribuire, folosire cu ghilimele | `BASE_URL="http://127.0.0.1:8080"` |
| `${VAR:-implicit}` / `${VAR:?mesaj}` | valoare implicită / obligatorie | `TOKEN="${TOKEN:?missing}"` |
| `${F##*/}`, `${F%.log}`, `${#F}` | nume, fără extensie, lungime | `report="${F%.xml}.html"` |
| `$(cmd)`, `$(( a + b ))` | substituție de comandă, aritmetică | `TODAY=$(date +%F)` |
| `export VAR` / `VAR=x cmd` | variabilă pentru procesele copil | `TEST_USER=bot ./preflight.sh` |
| `$0 $1 $# "$@"` | parametri poziționali | `pytest "$@"` |
| `getopts ":e:t:h" opt` | opțiuni scurte | `-e qa -t smoke` |
| `$?`, `exit N` | codul ultimei comenzi / al scriptului | `exit "$FAILS"` |
| `A && B`, `A \|\| B` | execuție condiționată | `cmd \|\| true` |
| `if [[ -f "$F" && -s "$F" ]]` | teste pe fișiere și text | `[[ "$V" =~ ^[0-9]+$ ]]` |
| `(( N > 2 ))` | comparații numerice | `(( ERRORS == 0 ))` |
| `case "$X" in a\|b) … ;; *) … ;; esac` | ramificare după valoare | alegerea mediului |
| `for f in *.log`, `for (( i=1; i<=3; i++ ))` | bucle | parcurgerea log-urilor |
| `while IFS=, read -r a b; do …; done < f.csv` | citire linie cu linie | CSV de utilizatori |
| `nume() { local x=$1; …; return 0; }` | funcție | `log`, `retry` |
| `source lib/log.sh` | încarcă funcții comune | în fiecare script |
| `trap '…' EXIT` | curățenie la orice ieșire | `trap 'rm -rf "$TMP"' EXIT` |
| `command -v jq` | există comanda? | verificare în pre-flight |
| `shellcheck script.sh` | analiză statică | în CI, la fiecare push |

### 13.2 Misiune practică: verificări dintr-un CSV, cu raport JUnit

Scrie `smoke_from_csv.sh`, un runner care citește lista verificărilor dintr-un CSV și produce un raport **JUnit XML**, formatul pe care îl afișează nativ GitLab, Jenkins, Azure DevOps și (cu o acțiune) GitHub.

**Fișierul de intrare** `data/endpoints.csv`:

```text
method,path,expected
GET,/health,200
GET,/api/v1/missing,404
# the next line is a deliberate failure: the endpoint does not exist in fake_api
GET,/api/v1/users,200
```

**Cerințe:**

1. Primește calea CSV-ului ca argument (implicit `data/endpoints.csv`). Dacă fișierul nu se poate citi, iese cu 2 și un mesaj clar.
2. Sare peste antet, peste liniile goale și peste comentarii (`#`).
3. Pentru fiecare rând, apelează `http_code "$BASE_URL$path"` (din `lib/log.sh`) și compară cu codul așteptat.
4. Scrie un rând de log `OK` sau `FAIL` (cu codul primit) pentru fiecare verificare.
5. Generează `reports/junit.xml` cu un `<testcase>` pentru fiecare rând și un `<failure>` pentru fiecare eșec, plus totalurile `tests=` și `failures=`.
6. Iese cu 0 dacă toate verificările au trecut, altfel cu 1.

**Criteriu de reușită:** cu fișierul de mai sus (care conține intenționat o verificare greșită), raportul are `tests="3" failures="1"`, iar codul de ieșire este 1. Cu `data/endpoints_ci.csv` (doar verificări corecte), codul este 0.

Soluția model, rulată real, este în Anexă.

## **Capitolul Bonus: Trei incidente în care un script a contat 📜**

**🧠 Perspectivă**

Scripturile Bash și pipeline-urile de CI rulează, în fiecare zi, cu drepturi reale, pe milioane de mașini. Cele trei incidente de mai jos arată ce se întâmplă când shell-ul interpretează date pe care nu ar trebui, când un workflow de CI tratează textul din exterior drept cod și când reîncercările și monitorizarea se întorc împotriva sistemului pe care trebuiau să-l protejeze.

### B.1 Shellshock (septembrie 2014): Bash executa cod ascuns în variabile

Pe 24 septembrie 2014 a fost publicată vulnerabilitatea **CVE-2014-6271**, botezată „Shellshock”. Bash permitea exportul **funcțiilor** prin variabile de mediu, cu o sintaxă de forma `() { ...; }`. Problema: la pornire, Bash (până la versiunea 4.3 inclusiv) executa și comenzile scrise **după** definiția funcției. O variabilă precum `() { :; }; /bin/id` rula comanda `/bin/id` imediat ce pornea un shell nou.

Pericolul a venit din locurile în care date din exterior ajungeau, fără să știe nimeni, în variabile de mediu: scripturile CGI ale serverelor web (header-ul `User-Agent` devenea variabila `HTTP_USER_AGENT`), clienții DHCP, unele configurații SSH. În câteva ore au apărut scanări automate pe tot Internetul. Primul patch s-a dovedit incomplet, iar în zilele următoare au fost publicate încă cinci vulnerabilități înrudite.

**Lecția pentru tester:** datele din exterior (header-e HTTP, nume de fișiere, nume de branch-uri, parametri de webhook) nu sunt niciodată „doar text” când ajung într-un shell. Testarea de securitate include întrebarea „ce se întâmplă dacă acest câmp conține `;`, `$(...)` sau `() { :; };`?”. Iar actualizarea Bash-ului pe imaginile de test și pe runner-ele de CI face parte din igiena mediului.

### B.2 Ultralytics (decembrie 2024): un nume de branch a devenit cod în CI

Ultralytics este autorul YOLO, una dintre cele mai folosite biblioteci Python de viziune artificială, cu milioane de descărcări pe lună. În decembrie 2024, versiunile **8.3.41** și **8.3.42** publicate pe PyPI conțineau un miner de criptomonede (XMRig). Pachetele nu fuseseră urcate de un atacator din exterior: fuseseră construite și publicate de **propriul workflow GitHub Actions** al proiectului.

Analizele publicate ulterior au arătat lanțul: un workflow declanșat de `pull_request_target` (care rulează cu drepturile și secretele repository-ului, chiar și pentru PR-uri venite din fork-uri) folosea numele branch-ului direct într-o comandă shell, prin interpolare `${{ ... }}`. Atacatorul a deschis PR-uri din branch-uri cu nume care conțineau cod. Codul a rulat pe runner, iar de acolo a ajuns în artefactele de build și în pachetele publicate.

![Fig. 15 — Injecție în workflow: cum a fost compromis Ultralytics (dec. 2024)](/images/sessions/linux-for-testing/lx_s6/fig15_workflow_injection.png)

*Fig. 15 — Injecție în workflow: cum a fost compromis Ultralytics (dec. 2024):*

- **`${{ github.head_ref }}` într-un `run:`** este înlocuit **înainte** ca Bash să vadă scriptul: textul atacatorului devine cod.
- **`pull_request_target`** dă acelui cod drepturile și secretele repository-ului.
- **Varianta sigură**: valoarea intră printr-o variabilă de mediu (`env:`) și e folosită între ghilimele (`"$BRANCH"`), iar workflow-urile pentru PR-uri externe folosesc `pull_request`, cu `permissions` minime.

**Lecția pentru tester:** workflow-urile de CI sunt cod și se testează ca atare. Regula din Capitolul 11 („datele din exterior intră ca variabile între ghilimele”) nu e o preferință de stil, ci exact diferența dintre un pipeline sigur și un atac asupra lanțului de livrare (*supply chain*).

### B.3 AWS us-east-1 (7 decembrie 2021): reîncercările care au orbit monitorizarea

Pe 7 decembrie 2021, regiunea **us-east-1** a Amazon Web Services a avut o pană de câteva ore care a afectat servicii AWS și numeroși clienți: platforme de streaming, aplicații de livrare, dispozitive inteligente pentru casă. Potrivit rezumatului publicat de AWS, o activitate automată de scalare a unui serviciu din rețeaua internă a declanșat un comportament neașteptat la un număr mare de clienți interni. Rezultatul a fost un val de conexiuni și **reîncercări** care a congestionat dispozitivele dintre rețeaua internă și rețeaua principală AWS.

Congestia a lovit și **sistemele de monitorizare în timp real**. Inginerii au rămas o vreme fără datele de care aveau nevoie ca să înțeleagă problema și au fost nevoiți să lucreze cu log-uri, pe căi ocolitoare. Pentru că reîncercările țineau congestia în viață, recuperarea a fost lentă și treptată.

![Foto 6 — Un buton manual de alarmă de incendiu: alerta trebuie să funcționeze și când restul sistemului e afectat](/images/sessions/linux-for-testing/photos/lx_s6_firealarm.jpg)

*Foto 6 — Un buton manual de alarmă de incendiu. Un sistem de alertare care depinde de infrastructura pe care o supraveghează poate tăcea exact când e mai necesar. Sursa: PentiumMan123, Wikimedia Commons, licență CC0*

**Lecția pentru tester:** retry-ul din Capitolul 6 are backoff exponențial și o limită dintr-un motiv foarte concret: reîncercările agresive, înmulțite cu mii de clienți, devin ele însele un atac. Iar un health-check care scrie alerta **întâi local** (`alerts.log`) și abia apoi încearcă webhook-ul lasă o urmă chiar și când rețeaua e căzută.

## **Anexa: Soluții**

### A.1 Răspunsuri la exercițiile de reflexie

**Capitolul 3 (`for f in $(ls ...)`):** `$(ls reports/*.xml)` produce un text pe care Bash îl sparge după spații, deci `smoke test.xml` devine două „fișiere”, `smoke` și `test.xml`, iar `upload` primește nume inexistente. Varianta corectă lasă Bash să extindă modelul și păstrează ghilimelele: `for f in reports/*.xml; do upload "$f"; done`. Ca să eviți cazul în care nu există niciun fișier (modelul rămâne literal), adaugă `shopt -s nullglob` sau `[[ -e "$f" ]] || continue`.

**Capitolul 5 (`TARGET=Staging`):** cade pe ramura `*)` („unknown environment”, exit 2), pentru că `case` face diferența între majuscule și minuscule. `${TARGET,,}` transformă valoarea în minuscule: `case "${TARGET,,}" in`. Alternativ, `shopt -s nocasematch` face comparațiile din `case` și `[[ == ]]` insensibile la majuscule.

### A.2 Misiunea practică: `smoke_from_csv.sh`

```bash
#!/usr/bin/env bash
# Misiunea S6: rulează verificările dintr-un CSV (metodă,cale,cod) și scrie un raport JUnit XML.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$HERE/lib/log.sh"
CSV="${1:-data/endpoints.csv}"
BASE_URL="${BASE_URL:-http://127.0.0.1:8080}"
REPORT="${REPORT:-reports/junit.xml}"
mkdir -p "$(dirname "$REPORT")"
[[ -r "$CSV" ]] || { log ERROR "cannot read $CSV"; exit 2; }

total=0; failures=0; cases=""
start=$(date +%s)
while IFS=, read -r method path expected; do
  [[ -z "$method" || "$method" == \#* || "$method" == "method" ]] && continue
  total=$((total + 1))
  got=$(http_code "$BASE_URL$path")
  name="$method $path -> $expected"
  if [[ "$got" == "$expected" ]]; then
    log OK "$name"
    cases+="    <testcase classname=\"smoke\" name=\"$name\"/>"$'\n'
  else
    failures=$((failures + 1))
    log FAIL "$name (got $got)"
    cases+="    <testcase classname=\"smoke\" name=\"$name\"><failure message=\"expected $expected, got $got\"/></testcase>"$'\n'
  fi
done < "$CSV"
elapsed=$(( $(date +%s) - start ))

{
  echo '<?xml version="1.0" encoding="UTF-8"?>'
  echo "<testsuites><testsuite name=\"smoke-from-csv\" tests=\"$total\" failures=\"$failures\" time=\"$elapsed\">"
  printf '%s' "$cases"
  echo "</testsuite></testsuites>"
} > "$REPORT"
log INFO "$((total - failures))/$total passed, report: $REPORT"
exit $(( failures > 0 ? 1 : 0 ))
```

Rulat real pe `data/endpoints.csv`:

```console
qa@ubuntu:~/qa-lab$ ./smoke_from_csv.sh data/endpoints.csv; echo "exit=$?"
2026-12-05 13:41:40 [OK   ] GET /health -> 200
2026-12-05 13:41:40 [OK   ] GET /api/v1/missing -> 404
2026-12-05 13:41:40 [FAIL ] GET /api/v1/users -> 200 (got 404)
2026-12-05 13:41:40 [INFO ] 2/3 passed, report: reports/junit.xml
exit=1
qa@ubuntu:~/qa-lab$ cat reports/junit.xml
<?xml version="1.0" encoding="UTF-8"?>
<testsuites><testsuite name="smoke-from-csv" tests="3" failures="1" time="0">
    <testcase classname="smoke" name="GET /health -> 200"/>
    <testcase classname="smoke" name="GET /api/v1/missing -> 404"/>
    <testcase classname="smoke" name="GET /api/v1/users -> 200"><failure message="expected 200, got 404"/></testcase>
</testsuite></testsuites>
```

Detalii de reținut:

- **`[[ ... == \#* ]]`** sare peste comentarii; backslash-ul e necesar ca `#` să nu fie interpretat drept început de comentariu Bash.
- **`cases+="...\n"`** acumulează XML-ul într-o variabilă, iar fișierul se scrie o singură dată, la final, între acolade `{ ...; } > "$REPORT"`. Raportul nu rămâne niciodată pe jumătate scris.
- **`exit $(( failures > 0 ? 1 : 0 ))`** transformă numărul de eșecuri într-un cod 0/1 (operatorul ternar din aritmetica Bash).
- **Pentru producție**, valorile din `name="..."` ar trebui „scăpate” pentru XML (`&`, `<`, `"`). Căile din CSV-ul nostru nu conțin astfel de caractere; un CSV venit din exterior ar putea conține.

### A.3 Soluțiile provocărilor interactive

**Provocarea 1: Trei coduri de ieșire ale lui grep** (`linux-s6-c1`)

```bash
grep -q ERROR /var/log/app.log; echo "found=$?"
grep -q FATAL /var/log/app.log; echo "notfound=$?"
grep -q ERROR /var/log/missing.log; echo "missing=$?"
```

Ieșirea în terminalul LMS:

```text
found=0
notfound=1
missing=2
```

**Provocarea 2: Script cu parametri și mesaj de utilizare** (`linux-s6-c2`)

```bash
cat > /tmp/count_level.sh << 'EOF'
#!/bin/bash
if [ $# -ne 2 ]; then
  echo "Usage: $0 LEVEL FILE" >&2
  exit 2
fi
count=$(grep -c "$1" "$2")
echo "$1: $count"
EOF
bash /tmp/count_level.sh ERROR /var/log/app.log
bash /tmp/count_level.sh; echo "rc=$?"
```

Ieșirea în terminalul LMS:

```text
ERROR: 3
rc=2
```

**Provocarea 3: Inventarul log-urilor cu o buclă for** (`linux-s6-c3`)

```bash
for f in /var/log/*.log; do
  echo "$(basename "$f") $(wc -l < "$f")"
done > /tmp/log_inventory.txt
cat /tmp/log_inventory.txt
```

Ieșirea în terminalul LMS:

```text
app.log 9
nginx_access.log 7
```

**Provocarea 4: Scriptul de health check pentru CI** (`linux-s6-c4`)

```bash
cat > /tmp/healthcheck.sh << 'EOF'
#!/bin/bash
URL=${1:-http://localhost:8080/health}
code=$(curl -s -o /dev/null -w "%{http_code}" "$URL")
if [ "$code" = "200" ]; then
  echo "OK $URL"
  exit 0
else
  echo "FAIL $URL (HTTP $code)"
  exit 1
fi
EOF
chmod +x /tmp/healthcheck.sh
/tmp/healthcheck.sh; echo "rc=$?"
kill 542
/tmp/healthcheck.sh; echo "rc=$?"
```

Ieșirea în terminalul LMS:

```text
OK http://localhost:8080/health
rc=0
FAIL http://localhost:8080/health (HTTP 000)
rc=1
```

**Provocarea 5: Smoke pe mai multe endpoint-uri cu "$@"** (`linux-s6-c5`)

```bash
cat > /tmp/smoke.sh << 'EOF'
#!/bin/bash
fails=0
for p in "$@"; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:8080$p")
  echo "$p -> $code"
  if [ "$code" != "200" ]; then
    fails=$((fails+1))
  fi
done
echo "FAILS=$fails"
[ $fails -eq 0 ]
EOF
bash /tmp/smoke.sh /health /api/v1/orders /api/v1/missing; echo "rc=$?"
```

Ieșirea în terminalul LMS:

```text
/health -> 200
/api/v1/orders -> 200
/api/v1/missing -> 404
FAILS=1
rc=1
```

**Provocarea 6: Pre-flight-ul de CI cu o funcție check** (`linux-s6-c6`)

```bash
cat > /tmp/preflight.sh << 'EOF'
#!/bin/bash
FAILED=0
check() {
  if "$@" > /dev/null 2>&1; then
    echo "PASS: $*"
  else
    echo "FAIL: $*"
    return 1
  fi
}
check test -f /app/config.json || FAILED=$((FAILED+1))
check grep -q qa_ecommerce /app/config.json || FAILED=$((FAILED+1))
check curl -sf http://localhost:8080/health || FAILED=$((FAILED+1))
check test -d /var/log/archive || FAILED=$((FAILED+1))
echo "FAILED=$FAILED"
exit $FAILED
EOF
bash /tmp/preflight.sh > /tmp/preflight.log; echo "rc=$?"
cat /tmp/preflight.log
```

Ieșirea în terminalul LMS:

```text
rc=1
PASS: test -f /app/config.json
PASS: grep -q qa_ecommerce /app/config.json
PASS: curl -sf http://localhost:8080/health
FAIL: test -d /var/log/archive
FAILED=1
```

