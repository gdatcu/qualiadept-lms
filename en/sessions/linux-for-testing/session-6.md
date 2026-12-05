---
title: "Session 6: Bash Scripting for QA & CI/CD Integration"
description: "Bash scripting for QA and CI/CD integration: variables, arguments, set -euo pipefail, if/case, loops, functions, pre-flight checks, and 6 interactive terminal challenges."
---

<script setup>
// linux-s6-c1
const linux_s6_c1_title = "Challenge 1: grep’s Three Exit Codes"
const linux_s6_c1_description = "Run grep -q three times and print the exit code after each: ERROR in /var/log/app.log (found), FATAL in the same file (not found) and ERROR in /var/log/missing.log (missing file). Format: found=…, notfound=…, missing=…."
const linux_s6_c1_hint = "grep -q ERROR /var/log/app.log; echo \"found=$?\" … $? holds the code of the last command; read it immediately."
const linux_s6_c1_initialCode = `# Print found=<code>, notfound=<code>, missing=<code> (one per line)
grep -q ERROR /var/log/app.log
`
const linux_s6_c1_solution = `grep -q ERROR /var/log/app.log; echo "found=$?"
grep -q FATAL /var/log/app.log; echo "notfound=$?"
grep -q ERROR /var/log/missing.log; echo "missing=$?"
`
const linux_s6_c1_tests = [{"name": "Found = 0", "type": "stdout_contains", "expected": "found=0"}, {"name": "Not found = 1", "type": "stdout_contains", "expected": "notfound=1"}, {"name": "Missing file = 2", "type": "stdout_contains", "expected": "missing=2"}, {"name": "grep reported the missing file on stderr", "type": "stderr_contains", "expected": "No such file or directory"}]

// linux-s6-c2
const linux_s6_c2_title = "Challenge 2: A Script With Parameters and a Usage Message"
const linux_s6_c2_description = "Write /tmp/count_level.sh that takes a level (ERROR, WARN…) and a log file. If it does not get exactly 2 parameters it prints “Usage: <script> LEVEL FILE” on stderr and exits with 2. Otherwise it prints “LEVEL: N”. Run it correctly for ERROR and then with no parameters, printing the exit code."
const linux_s6_c2_hint = "In the script: if [ $# -ne 2 ]; then echo \"Usage: $0 LEVEL FILE\" >&2; exit 2; fi; count=$(grep -c \"$1\" \"$2\"); echo \"$1: $count\". Write it with cat > file << 'EOF' … EOF."
const linux_s6_c2_initialCode = `cat > /tmp/count_level.sh << 'EOF'
#!/bin/bash
# TODO: check $# (exactly 2 parameters), otherwise Usage on stderr and exit 2
# TODO: count the lines with $1 in file $2 and print "$1: N"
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
const linux_s6_c2_tests = [{"name": "Correct run: ERROR: 3", "type": "stdout_contains", "expected": "ERROR: 3"}, {"name": "No parameters: exit code 2", "type": "stdout_contains", "expected": "rc=2"}, {"name": "The Usage message is on stderr", "type": "stderr_contains", "expected": "Usage: /tmp/count_level.sh LEVEL FILE"}]

// linux-s6-c3
const linux_s6_c3_title = "Challenge 3: The Log Inventory With a for Loop"
const linux_s6_c3_description = "With a for loop over /var/log/*.log write to /tmp/log_inventory.txt one line “<file name> <line count>” per log (name only, no path), then print the inventory."
const linux_s6_c3_hint = "for f in /var/log/*.log; do echo \"$(basename \"$f\") $(wc -l < \"$f\")\"; done > /tmp/log_inventory.txt"
const linux_s6_c3_initialCode = `# For each file: echo "$(basename "$f") $(wc -l < "$f")"; redirect the whole loop after done
for f in /var/log/*.log; do
  echo "$f"
done
`
const linux_s6_c3_solution = `for f in /var/log/*.log; do
  echo "$(basename "$f") $(wc -l < "$f")"
done > /tmp/log_inventory.txt
cat /tmp/log_inventory.txt
`
const linux_s6_c3_tests = [{"name": "app.log has 9 lines", "type": "file_regex", "expected": "^app\\.log 9\\n", "expectedPath": "/tmp/log_inventory.txt"}, {"name": "nginx_access.log has 7 lines", "type": "file_regex", "expected": "\\nnginx_access\\.log 7\\n$", "expectedPath": "/tmp/log_inventory.txt"}, {"name": "The inventory is printed", "type": "stdout_contains", "expected": "nginx_access.log 7"}]

// linux-s6-c4
const linux_s6_c4_title = "Challenge 4: The CI Health-Check Script"
const linux_s6_c4_description = "Write /tmp/healthcheck.sh: the URL comes from $1, default http://localhost:8080/health. Get the HTTP code with curl; on 200 print “OK <url>” and exit 0, otherwise “FAIL <url> (HTTP <code>)” and exit 1. Run it, stop the server (kill 542) and run it again, printing the exit code."
const linux_s6_c4_hint = "URL=${1:-http://localhost:8080/health}; code=$(curl -s -o /dev/null -w \"%{http_code}\" \"$URL\"); if [ \"$code\" = \"200\" ]; then … exit 0; else … exit 1; fi. When the server is down curl -w gives 000."
const linux_s6_c4_initialCode = `cat > /tmp/healthcheck.sh << 'EOF'
#!/bin/bash
URL=\${1:-http://localhost:8080/health}
# TODO: code=$(curl ...) and if/else with OK/FAIL and exit 0/1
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
const linux_s6_c4_tests = [{"name": "Service up: OK and rc=0", "type": "stdout_regex", "expected": "OK http://localhost:8080/health\\nrc=0"}, {"name": "Service down: FAIL with HTTP 000", "type": "stdout_contains", "expected": "FAIL http://localhost:8080/health (HTTP 000)"}, {"name": "Service down: rc=1", "type": "stdout_regex", "expected": "\\(HTTP 000\\)\\nrc=1"}, {"name": "The script is executable (755)", "type": "file_mode", "expected": "755", "expectedPath": "/tmp/healthcheck.sh"}]

// linux-s6-c5
const linux_s6_c5_title = "Challenge 5: Multi-Endpoint Smoke With \"$@\""
const linux_s6_c5_description = "Write /tmp/smoke.sh that takes any number of paths (e.g. /health /api/v1/orders), prints “<path> -> <HTTP code>” for each, counts how many did not answer 200, prints “FAILS=N” and exits with 0 only if N is 0. Run it on /health /api/v1/orders /api/v1/missing and print the exit code."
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
const linux_s6_c5_tests = [{"name": "/health -> 200", "type": "stdout_contains", "expected": "/health -> 200"}, {"name": "/api/v1/missing -> 404", "type": "stdout_contains", "expected": "/api/v1/missing -> 404"}, {"name": "Exactly one failure", "type": "stdout_contains", "expected": "FAILS=1"}, {"name": "The script exits with 1", "type": "stdout_contains", "expected": "rc=1"}]

// linux-s6-c6
const linux_s6_c6_title = "Challenge 6: The CI Pre-Flight With a check Function"
const linux_s6_c6_description = "Write /tmp/preflight.sh with a check function that runs the given command (\"$@\"), prints “PASS: <command>” or “FAIL: <command>” and returns 1 on failure. Check: config.json exists, it contains qa_ecommerce, /health answers (curl -sf), /var/log/archive exists. At the end print “FAILED=N” and exit with N. Run it with the output in /tmp/preflight.log, print the rc and the log."
const linux_s6_c6_hint = "check() { if \"$@\" > /dev/null 2>&1; then echo \"PASS: $*\"; else echo \"FAIL: $*\"; return 1; fi; }  then  check test -f /app/config.json || FAILED=$((FAILED+1)) …  exit $FAILED"
const linux_s6_c6_initialCode = `cat > /tmp/preflight.sh << 'EOF'
#!/bin/bash
FAILED=0
check() {
  # TODO: run "$@" without output; PASS/FAIL with $*; return 1 on failure
  echo "TODO: $*"
}
check test -f /app/config.json || FAILED=$((FAILED+1))
# TODO: 3 more checks (grep -q qa_ecommerce, curl -sf /health, test -d /var/log/archive)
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
const linux_s6_c6_tests = [{"name": "The health check passes", "type": "file_contains", "expected": "PASS: curl -sf http://localhost:8080/health", "expectedPath": "/tmp/preflight.log"}, {"name": "The missing archive is reported", "type": "file_contains", "expected": "FAIL: test -d /var/log/archive", "expectedPath": "/tmp/preflight.log"}, {"name": "One failure in total", "type": "file_contains", "expected": "FAILED=1", "expectedPath": "/tmp/preflight.log"}, {"name": "The script exits with 1", "type": "stdout_contains", "expected": "rc=1"}, {"name": "config.json passes both checks", "type": "file_regex", "expected": "PASS: test -f /app/config.json\\nPASS: grep -q qa_ecommerce /app/config.json", "expectedPath": "/tmp/preflight.log"}]
</script>

# **Session 6: Bash Scripting for QA & CI/CD Integration**

<CourseProgress :total="6" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/linux-for-testing/session-6-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View course handbook (PDF)</a>
  <a href="/downloads/linux-for-testing/session-6-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download session scripts (ZIP)</a>
  <a href="/downloads/linux-for-testing/QA_Linux_Trusa_Finala.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download Final QA Linux Toolkit (ZIP)</a>
</div>


In the first five sessions you learned the commands: navigation, logs, pipes, permissions, processes and networking. In Session 5 you already wrote your first real script, `diag_report.sh`, which chained five checks together and gave a verdict. This session turns commands into **tools**: robust Bash scripts that check the environment, start the tests, retry intelligently, write timestamped logs and talk to any CI/CD system through their **exit code**.

By the end you will have a small "kit" you can copy into any test project: a *pre-flight* script that refuses to start the tests on a sick environment, a *health-check* that raises an alert when the service goes down, a runner that executes checks from a CSV and writes a JUnit report, a GitHub Actions workflow that runs everything on every `push`, and a `Dockerfile` based on `ubuntu:24.04`, so it runs identically everywhere.

**By the end of the session you will be able to:**

- write a script with the right shebang, make it executable and run it both ways;
- use variables, quotes and expansions (`${VAR:-default}`, `${F##*/}`, `$(cmd)`, `$(( ))`) without the classic traps;
- read arguments (`$1`, `$#`, `"$@"`) and options (`getopts`), with a clear usage message;
- control errors with `set -euo pipefail`, `$?`, `exit N`, `&&`, `||` and `trap`;
- make decisions with `if`, `[[ ]]`, `(( ))` and `case`, and repeat with `for`, `while read` and functions;
- write a **retry** function with exponential backoff and a timestamped **log**;
- build a complete **pre-flight check** that verifies dependencies and starts the test suite;
- run the scripts in a **GitHub Actions** workflow and in an `ubuntu:24.04` **Docker** container;
- write a **health-check** that alerts the team when the service is down.

> 💡 Did you know? As in Session 5, every output in the terminal blocks is **real**: the scripts were run on 5 December 2026 on **Bash 5.2.21** (the Wandbox service). We only replaced the temporary path with `/home/qa`, the container name with `qa-runner` and the user with `qa`. The GitHub Actions workflow and the `Dockerfile` are **statically verified** (the YAML syntax parsed automatically, every referenced file and command checked against the archive, the options checked against the official documentation), because they can't be run inside the same container.

## **Chapter 1: From commands to scripts: the anatomy of a Bash script 📜**

**🧠 Perspective**

In Session 5 you ran the triage of a crashed backend by hand, command by command. The second time it is boring, the third time you get a step wrong, and at 2 a.m. in CI there is nobody around to type them. A script is a list of commands that runs the same way every time, on any machine. It is the first step from "a tester who knows Linux" to "a tester who automates".

### 1.1 Why Bash scripts in QA

You already have "serious" automation languages: Python (the Python for Test Automation course), Java and Kotlin. Why would you still need Bash?

- **Bash is everywhere.** On every Linux server, in every container, on every CI runner. Python or Java may be missing. Bash practically never is.
- **It is the "glue" language.** CI pipelines are essentially Bash scripts: install, configure, start services, run the tests, collect the reports. GitHub Actions `run:` steps run in Bash by default on Linux runners.
- **It is perfect for environment checks.** A 60-line Bash *pre-flight* needs no dependencies and runs in under a second.

The common-sense rule is: **Bash for orchestration and environment checks, Python/Java for complex test logic.** A Bash script longer than 200–300 lines, with complicated data structures, is a sign it should be rewritten in Python.

![Photo 1 — Brian Fox, author of the Bash shell (1989), for the GNU project](/images/sessions/linux-for-testing/photos/lx_s6_brianfox.jpg)

*Photo 1 — Brian Fox, the programmer who wrote Bash (the "Bourne-Again SHell") in 1989 as the free shell of the GNU project. The name is a pun on Unix's Bourne shell. Source: Lissa Liggett, Wikimedia Commons, licence CC BY 3.0*

> 💡 Did you know? The "Bourne shell" (`sh`), Bash's ancestor, was written by Stephen Bourne at Bell Labs and appeared in Unix Version 7 in 1979. Many of the rules you learn today (`if … then … fi`, `case … esac`, `$1`, `$?`) are more than 45 years old and work exactly the same.

![Photo 2 — Unix Version 7 running in a PDP-11 simulator: the /etc directory of 1979](/images/sessions/linux-for-testing/photos/lx_s6_unixv7.jpg)

*Photo 2 — Unix Version 7 (1979), the first version to include the Bourne shell, running today in the SIMH simulator of a PDP-11 computer. On screen: the contents of the `/etc` directory. Source: Huihermit, Wikimedia Commons, licence CC0*

### 1.2 The first script

Here is a minimal script, `hello_qa.sh`:

```bash
#!/usr/bin/env bash
# First script: who, where, when and with which arguments
echo "Hello from $(whoami) on $(hostname)"
echo "Today is $(date +%F), Bash $BASH_VERSION"
echo "Script: $0, number of arguments: $#"
```

![Fig. 1 — Anatomy of a Bash test script](/images/sessions/linux-for-testing/lx_s6_en/fig01_script_anatomy.png)

*Fig. 1 — Anatomy of a Bash test script:*

- **The shebang** `#!/usr/bin/env bash` tells the system which program should interpret the file. `env` looks for `bash` in the `PATH`, so the script also works on systems where Bash is not in `/bin/bash` (macOS with Homebrew, NixOS, some containers).
- **Comments** (`#`) explain what the script does and how to use it. The person reading it in 6 months' time is you.
- **Strict mode** (`set -euo pipefail`) stops the script at the first unexpected error. We cover it in Chapter 4.
- **The exit code** is the verdict the CI pipeline reads: 0 = success, anything else = failure.

Run for real, first without the execute permission:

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

- **`./hello_qa.sh` without the `x` bit** → "Permission denied", code **126** ("the file exists but can't be executed"). A classic error after a `git clone`, or after copying the script from Windows.
- **`chmod +x`** (Session 4) fixes it. Git keeps the bit too (`git update-index --chmod=+x script.sh` if you work on Windows).
- **`bash hello_qa.sh`** runs the script even without the `x` bit, because you start the interpreter explicitly. Note how `$0` (the script name) and `$#` (the number of arguments) change.

> 💡 Did you know? A small script can be created straight from the terminal, without an editor, with a *heredoc*: `cat > /tmp/check.sh << 'EOF'`, then the script's lines and, at the end, `EOF` alone on a line. The quotes around `'EOF'` matter: they stop variable substitution while writing, so `$1` and `$?` reach the file untouched. It is exactly the method used in the LMS challenges in Chapter 12.

> 💡 Did you know? A script written on Windows may have `CRLF` line endings. On Linux the shebang becomes `bash\r` and the error is confusing: `/usr/bin/env: 'bash\r': No such file or directory`. The fix: `sed -i 's/\r$//' script.sh` or `dos2unix script.sh`, plus `* text=auto eol=lf` in `.gitattributes`.

### 1.3 The session lab

We carry on in `~/qa-lab`, with the `fake_api.pl` test server from Session 5. The archive `QA_Linux_Session_6_Source_Code.zip` contains the whole session project, in the same structure you will find in the course's final kit:

```text
qa-lab/
├── preflight.sh            # environment check + test start (Chapter 7)
├── healthcheck.sh          # health-check with alert (Chapter 9)
├── smoke_from_csv.sh       # the practical mission: checks from CSV → JUnit XML
├── lib/log.sh              # shared functions: log, retry, port_open, http_code
├── tests/smoke.sh          # the smoke suite
├── config/test.env         # the test environment configuration
├── data/                   # endpoints.csv, users.csv
├── scripts/fake_api.pl     # the test backend from Session 5
├── .github/workflows/preflight.yml
└── Dockerfile
```

#### ⌨️ QualiAdept Terminal: your first script

```console
qa@ubuntu:~/qa-lab$ nano hello_qa.sh          # type the script above
qa@ubuntu:~/qa-lab$ ./hello_qa.sh; echo "exit=$?"
qa@ubuntu:~/qa-lab$ chmod +x hello_qa.sh && ./hello_qa.sh login smoke
qa@ubuntu:~/qa-lab$ head -1 hello_qa.sh | od -c | head -2   # check there is no \r at the end
```

- The first run must give `exit=126`, the second `number of arguments: 2`.
- `od -c` shows the invisible characters: if you see `\r` before `\n`, the script has Windows line endings.

---

## **Chapter 2: Variables, quotes and expansions 💲**

**🧠 Perspective**

In Session 5 you already used `API=https://...` and `$TOKEN`. Variables are where most scripts "from the internet" hide their bugs: an extra space, a missing pair of quotes, an empty variable. This chapter is, in fact, about **testing** your own scripts.

### 2.1 Assignment: no spaces

```console
qa@ubuntu:~/qa-lab$ NAME = "qa"; echo "exit=$?"
lab.sh: line 368: NAME: command not found
exit=127
qa@ubuntu:~/qa-lab$ NAME="qa tester"; echo $NAME; echo "$NAME"
qa tester
qa tester
```

- **`NAME = "qa"`** is not an assignment. Bash reads it as "run the command `NAME` with the arguments `=` and `qa`" → `command not found`, code 127. In Bash, **there are no spaces around `=`**.
- **Variable names** are case-sensitive. The convention: UPPERCASE for environment and configuration variables (`BASE_URL`), lowercase for local variables inside functions (`local code`).

### 2.2 Quotes: the most important rule in Bash

When Bash substitutes a variable **without quotes**, the result is then "split" into words on spaces (*word splitting*) and interpreted as a file pattern (*globbing*). We checked it for real with a file whose name contains a space, just like the reports many test tools export:

```console
qa@ubuntu:~/qa-lab$ touch "test report.txt"; F="test report.txt"; ls -l $F; echo "exit=$?"
ls: cannot access 'test': No such file or directory
ls: cannot access 'report.txt': No such file or directory
exit=2
qa@ubuntu:~/qa-lab$ ls -l "$F"
-rw-r--r-- 1 qa      qa      0 Dec  5 13:29 test report.txt
```

![Fig. 2 — Quotes: how Bash sees a file name with a space](/images/sessions/linux-for-testing/lx_s6_en/fig02_quoting.png)

*Fig. 2 — Quotes: how Bash sees a file name with a space:*

- **Without quotes**, `$F` becomes two arguments: `test` and `report.txt`. Neither exists, so exit 2.
- **With double quotes**, `"$F"` stays a single argument, and the variable is substituted correctly.
- **With single quotes**, `'$F'` is not substituted at all: Bash sees the literal text `$F`.

```console
qa@ubuntu:~/qa-lab$ echo 'single: $HOME'; echo "double: $HOME"
single: $HOME
double: /home/qa
```

The golden rule: **always put variables in double quotes**: `"$F"`, `"$URL"`, `"$@"`. Exceptions are rare and deliberate (for example inside `(( ))` or on the right-hand side of `=~`). The `shellcheck` tool, which we run in CI (Chapter 8), flags unquoted variables automatically (warning SC2086).

#### 💡 The QualiAdept Analogy: "The label on the box"

Think of a variable as a box with a label. Double quotes are the packing tape: whatever is inside (spaces, asterisks, new lines), the box reaches its destination **in one piece**, as a single parcel. Without tape, at the first bump (a space) the contents scatter into several parcels, and the command receives pieces it never asked for. Single quotes are the factory-sealed box: nobody opens it, not even Bash.

### 2.3 Command substitution and arithmetic

- **`$(command)`** is replaced by the command's output. The old form with backticks (`` `command` ``) still works, but it is hard to read and to nest.
- **`$(( expression ))`** computes arithmetic with **whole** numbers (no decimals).

```console
qa@ubuntu:~/qa-lab$ TODAY=$(date +%F); echo "report_$TODAY.html"
report_2026-12-05.html
qa@ubuntu:~/qa-lab$ PASSED=47; TOTAL=50; echo "pass rate: $(( PASSED * 100 / TOTAL ))%"
pass rate: 94%
```

Note that 47 out of 50 gives exactly 94 %, but 47 out of 51 would also give a whole number (92), because Bash drops the decimals. For percentages with decimals use `awk` (Session 3): `awk 'BEGIN {printf "%.1f", 47*100/51}'` prints `92.2`.

### 2.4 Parameter expansion: text processing without external tools

Bash can cut, replace and check text directly in variables, without `sed` or `cut`. The most useful forms, run for real:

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

![Fig. 3 — Parameter expansion: small text operations, no external tools](/images/sessions/linux-for-testing/lx_s6_en/fig03_param_expansion.png)

*Fig. 3 — Parameter expansion: small text operations, no external tools:*

- **`${F##*/}`** cuts everything up to the last `/`: the file name (the equivalent of `basename`).
- **`${F%.log}`** cuts the extension at the end, and **`${F%/*}`** gives the directory (the equivalent of `dirname`).
- **`${VAR:-default}`** gives a default value when the variable is missing or empty. It is the standard way to make a script configurable: `BASE_URL="${BASE_URL:-http://127.0.0.1:8080}"`.
- **`${VAR:?message}`** stops the script with a clear message if the variable is missing (exit 1). Perfect for mandatory secrets: `TOKEN="${TOKEN:?TOKEN is not set}"`.

### 2.5 Environment variables: `export`

A plain variable only exists in the current shell. For the programs started from it (your tests, `curl`, a Java process) to see it too, it must be **exported**:

```console
qa@ubuntu:~/qa-lab$ QA_ENV=staging; bash -c 'echo "child sees: [$QA_ENV]"'; export QA_ENV; bash -c 'echo "child sees: [$QA_ENV]"'
child sees: []
child sees: [staging]
```

The first `bash -c` (a child process) doesn't see `QA_ENV`. After `export`, it does. That is how `BASE_URL`, `TEST_USER` and the CI secrets reach your tests: the pipeline exports them, the scripts read them with `${VAR:-...}` or `${VAR:?...}`.

A useful form: `VAR=value command` sets the variable **for that command only**. You will see `TEST_USER=qa.bot ./preflight.sh` in Chapter 7.

#### 🕵️ The Tester's Eye: the empty variable that deletes everything

The most dangerous line in a clean-up script looks innocent: `rm -rf "$REPORT_DIR/"*`. If `REPORT_DIR` isn't set (a typo in CI, a missing secret), the line becomes `rm -rf /*`. Real incidents of this kind have wiped entire disks (see the Session 1 Bonus and Session 3). Three simple protections: `set -u` (Chapter 4) turns the undefined variable into an error; `${REPORT_DIR:?}` stops the script if it is empty; and an explicit check (`[[ -d "$REPORT_DIR" && "$REPORT_DIR" != "/" ]]`) before any `rm -rf`.

---

## **Chapter 3: Parameters and options: scripts you can reuse 🎛️**

**🧠 Perspective**

A script that always runs the same thing is useful once. One that takes parameters (the environment, the tag, the list of suites) is a **tool**: the same `run_suite.sh` runs smoke on staging in the morning and regression on QA at night, just with different arguments.

### 3.1 `$0`, `$1`, `$#`, `"$@"`

The `args.sh` script prints everything it receives:

```bash
#!/usr/bin/env bash
# How the script sees its arguments: $0, $#, $1, "$@" and $*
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

![Fig. 4 — Positional parameters: what the script receives](/images/sessions/linux-for-testing/lx_s6_en/fig04_positional.png)

*Fig. 4 — Positional parameters: what the script receives:*

- **`$0`** is the script's name, as it was called. **`$1`, `$2`, …** are the arguments, in order. **`$#`** is how many there are.
- **`"$@"`** (with quotes) keeps each argument whole: "login page" stays a single item.
- **`$*`** without quotes glues them together and splits them again on spaces: "login page" becomes two items. It is almost always a mistake.
- **`${1:-<none>}`** combines the parameter with a default value, so you never get empty text.

The rule: when a script has to pass its arguments on (for example to `pytest` or `mvn`), **always** use `"$@"`: `pytest "$@"`.

### 3.2 `shift` and options with `getopts`

For Unix-style options (`-e staging -t smoke`), Bash has the built-in `getopts` command. Here is a suite runner with a *usage* message:

```bash
#!/usr/bin/env bash
# Unix-style options with getopts: -e environment, -t tag, -h help; the rest = suites to run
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

- **`":e:t:h"`**: the allowed letters. A colon **after** a letter (`e:`) = the option needs a value. The colon **at the start** enables "silent" mode, in which you handle the errors yourself (`:` and `\?`).
- **`$OPTARG`** holds the option's value, and **`$OPTIND`** the index of the next argument. `shift $((OPTIND - 1))` drops the processed ones, so only the suites are left in `"$@"`.
- **`usage`** prints the syntax on **stderr** (`>&2`) and exits with code **2**, the Unix convention for "wrong usage".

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

`getopts` only accepts short options (`-e`). For long options (`--env staging`) you use a hand-written `while`/`case` loop or the `getopt` utility from util-linux. For QA scripts, short options plus environment variables are usually enough.

#### ⌨️ QualiAdept Terminal: a wrapper for your suite

Write a `run_suite.sh` that takes `-e` (the environment) and passes the remaining arguments on to your test tool:

```console
qa@ubuntu:~/qa-lab$ ./run_suite.sh -e qa -t regression api ui
qa@ubuntu:~/qa-lab$ ./run_suite.sh -h; echo "exit=$?"
qa@ubuntu:~/qa-lab$ ./run_suite.sh -e qa -- -k "login and not slow"
```

- `--` marks the end of the options: everything after it reaches `"$@"` untouched, even if it starts with `-`.
- In your real project, the last line of the script would be `pytest -m "$TAG" "$@"` or `mvn test -Dgroups="$TAG"`.

---

#### 🧪 Reflection exercise

A colleague wrote `for f in $(ls reports/*.xml); do upload $f; done`. What happens if a report is called `smoke test.xml`? Rewrite the loop correctly, without `ls` and with quotes.

## **Chapter 4: Exit codes and strict mode: `set -euo pipefail` ✅**

**🧠 Perspective**

In Session 5 you learned to read the codes 124, 130, 137 and 143. Now you switch sides: **you** produce the codes. A CI pipeline doesn't read the text your script prints. It only looks at one number: 0 means green, anything else means red. A script that prints "FAIL" but exits with 0 is, for CI, a **passed** test.

### 4.1 `$?`, `exit N`, `&&` and `||`

Every command leaves an exit code behind, available immediately in `$?`:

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

- **`ls /nope`** → 2 (usage error / missing file), **`grep -q`** → 0 if it finds something, 1 if not, **a command that doesn't exist** → 127.
- **`grep -q` matches the exact text**: "DEADLOCK" does not match "Deadlock" (without `-i`). A test searching with the wrong case always "passes" as not found.
- **`A && B || C`** is the short form of "if A succeeds, B; otherwise C". Careful: if **B** fails, **C** runs too. For real logic, use `if`.

In your own scripts, `exit N` chooses the code. Useful conventions: `0` success, `1` failed check, `2` wrong usage (arguments), `3+` specific codes documented in the header comment.

![Fig. 5 — The exit code decides the pipeline colour](/images/sessions/linux-for-testing/lx_s6_en/fig05_exit_codes_ci.png)

*Fig. 5 — The exit code decides the pipeline colour:*

- **A step with exit ≠ 0 turns red**, and the following steps don't run (by default).
- **The deliberate exception** is the log upload step, marked `if: always()`: it runs even after a failure, so you keep the evidence.
- **The table** collects the codes we obtained for real in this session.

### 4.2 Without `set -e`, errors go unnoticed

Here is the same "deploy" script, once without and once with strict mode. The `cp` command fails because the target directory doesn't exist:

```bash
#!/usr/bin/env bash
# WITHOUT set -e: the error is ignored and the script carries on as if nothing happened
cp config/test.env /tmp/missing_dir/test.env
echo "config copied, starting the test suite..."
echo "suite finished: 0 failures"
```

```bash
#!/usr/bin/env bash
# WITH set -euo pipefail: the first error stops the script, with a non-zero code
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

Without `set -e`, the script printed "suite finished: 0 failures" and exited with **0**, after the configuration was **not** copied. The pipeline would have been green, on a misconfigured environment. With `set -e`, the script stopped right after the error, with code 1.

### 4.3 The three strict-mode options

![Fig. 6 — set -euo pipefail](/images/sessions/linux-for-testing/lx_s6_en/fig06_strict_mode.png)

*Fig. 6 — set -euo pipefail:*

- **`-e` (errexit)** stops the script at the first failing command.
- **`-u` (nounset)** turns an undefined variable into an error, instead of empty text.
- **`-o pipefail`** makes a pipe fail if **any** command in it fails, not just the last one.

One by one, run for real:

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

- **`-u`**: without `REPORT_DIR`, the script stops with "unbound variable" (exit 1). With the variable set, it runs normally.
- **Without `pipefail`**, `grep` on a missing file fails (exit 2), but `wc -l` succeeds, so the whole pipe reports **0**. A "count the errors in the log" test would say "0 errors" when the log doesn't even exist. With `pipefail`, the pipe correctly reports 2.

> 💡 Did you know? Inside a `bash -c '...'` (for example in a CI `run:` line), the same `unbound variable` error exited for real with code **127**, not 1. What matters for CI is that it differs from 0; don't build logic on the exact value of an expansion error's code.

### 4.4 Strict-mode traps

`set -e` is not magic. It has a few rules you must know, otherwise the script either stops when it shouldn't or carries on when it shouldn't:

| Situation | Behaviour | What you do |
|---|---|---|
| the command is in an `if`, `while`, `until` | does **not** stop the script | deliberate: that is how you test conditions |
| the command is in `A && B` or `A \|\| B` (not the last) | does **not** stop the script | use it for checks that are allowed to fail |
| `grep` with no match (exit 1) | **stops** the script | `grep ... \|\| true` or `if grep ...` |
| `local x=$(cmd)` | `cmd`'s error is **hidden** by `local` | `local x; x=$(cmd)` (Chapter 6) |
| `yes \| head -n 1` with `pipefail` | `yes` gets SIGPIPE → exit **141** | don't use `pipefail` with infinite producers; `grep ... > /dev/null` instead of `grep -q` |

The last row was verified for real:

```console
qa@ubuntu:~/qa-lab$ bash -c 'set -o pipefail; yes | head -n 1; echo "exit=$?"'
y
exit=141
```

We met exactly this trap in the Session 5 mission: `ss -tln | grep -q ":8080 "`. `grep -q` stops at the first match, `ss` still has output to write, it gets `SIGPIPE`, and with `pipefail` the check can fail at random. On small outputs it rarely happens, which makes it even harder to debug.

#### 🕵️ The Tester's Eye: the test that can't fail

When you take over a test or CI script written by someone else, check three things first: does it have `set -euo pipefail` (or an equivalent)? Does the final exit code reflect the test result (`exit "$FAILS"`), or does the script end with an `echo` that always returns 0? Are there pipes whose first command can fail (`grep pattern file | wc -l`)? A script that always reports green is more dangerous than having no test at all: it gives false confidence. Test it on purpose with a case that **must** fail and check that the pipeline turns red.

---

## **Chapter 5: Decisions: `if`, `[[ ]]`, `(( ))` and `case` 🔀**

**🧠 Perspective**

A test script makes decisions at every step: does the configuration file exist? How many errors are in the log? Which environment did I get? Am I sure this isn't production? In Bash these decisions are written with a few small constructs, with slightly unusual rules.

### 5.1 `if` tests an exit code

In Bash, `if` doesn't test a "true expression" but **a command's exit code**: 0 means "true". That is why you can write `if grep -q ERROR app.log; then` or `if pgrep -f api; then` directly. For comparisons you use the test commands:

- **`[ ... ]`** (or `test`) is the POSIX form, compatible with any `sh`.
- **`[[ ... ]]`** is the Bash form, safer: it doesn't split variables on spaces, and it allows `&&`, `||`, patterns (`== prod*`) and regular expressions (`=~`).
- **`(( ... ))`** is for arithmetic: `(( ERRORS > 2 ))`.


*Fig. 7 — Tests in [[ ]]: files, text, numbers:*

- **Files:** `-f` (regular file), `-d` (directory), `-x` (executable), `-s` (exists and is not empty), `-r` (readable).
- **Text:** `-z` (empty), `-n` (not empty), `==` (equal or pattern), `=~` (regex).
- **Numbers:** `(( ))` or the classic forms `-eq`, `-ne`, `-gt`, `-lt`, `-ge`, `-le`.

```console
qa@ubuntu:~/qa-lab$ [[ -x preflight.sh ]] && echo "preflight.sh is executable"; [ -d logs ] && echo "logs/ is a directory"
preflight.sh is executable
logs/ is a directory
qa@ubuntu:~/qa-lab$ V=10; [[ $V > 9 ]] && echo "string: 10 > 9" || echo "string: 10 < 9"; (( V > 9 )) && echo "number: 10 > 9"
string: 10 < 9
number: 10 > 9
```

The second line shows a real trap: inside `[[ ]]`, the `>` operator compares **text** in alphabetical order. "10" comes before "9" (because "1" < "9"), so `[[ 10 > 9 ]]` is **false**. For numbers use `(( 10 > 9 ))` or `[[ 10 -gt 9 ]]`.

### 5.2 A script that decides: `check_env.sh`

```bash
#!/usr/bin/env bash
# Decisions with [[ ]], file tests, numeric comparisons, regex and case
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

- **`if [[ -f ... && -s ... ]]`** checks two conditions on the file in one expression.
- **`grep -c ... || true`**: `grep -c` exits with 1 when it counts 0 matches, and with `set -e` that would stop the script. `|| true` says "0 matches is a valid result".
- **`if / elif / else`** classifies the number of errors. **`=~`** validates the version against a regex (semantic versioning).
- **`case`** picks the URL by environment. `staging|qa)` accepts two values, `prod*)` anything starting with "prod", and `*)` catches the rest.

![Fig. 8 — case: one decision point for environments](/images/sessions/linux-for-testing/lx_s6_en/fig08_case.png)

*Fig. 8 — case: one decision point for environments:*

- **Each branch** ends with `;;`, and the block closes with `esac` (`case` backwards).
- **The `prod*)` branch** is a **guard**: the script explicitly refuses to run destructive tests on production (exit 3).
- **The `*)` branch** catches any unexpected value (a typo) and exits with 2, instead of running against an empty URL.

#### 💡 The QualiAdept Analogy: "The railway switch"

`case` is the signalman throwing the switch: the train (the script) arrives on a single track and, depending on `$TARGET`, continues on the "dev", "staging" or "qa" line. The "prod" line has its barrier down and a red signal, so nobody gets there by mistake. And any unknown train is held at the station, not left to go "wherever it ends up".

---

#### 🧪 Reflection exercise

Your script gets `TARGET` from a CI environment variable. What happens to `check_env.sh` if someone writes `TARGET=Staging` (with a capital letter)? How would you make `case` case-insensitive? (Hint: `${TARGET,,}`.)

## **Chapter 6: Loops and functions: retry, timestamped logs, clean-up 🔁**

**🧠 Perspective**

So far our scripts ran top to bottom, once. Testing, however, means repetition: for every log file, for every user in the CSV, for every endpoint. And it means controlled patience: a service that starts in 3 seconds must not be declared "down" after the first attempt. Loops and functions solve both problems.

### 6.1 Three kinds of loops

```bash
#!/usr/bin/env bash
# Loops: for over files, while read on a CSV, C-style for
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

- **`for f in logs/*.log`** iterates over files. Bash expands the pattern itself, and with quotes (`"$f"`) names with spaces are safe. Never use `for f in $(ls ...)`.
- **`while IFS=, read -r id username email role status`** reads a CSV line by line: `IFS=,` splits on commas, `-r` keeps backslashes, and `< data/users.csv` at the end of the loop is the input file. `continue` skips the header and the inactive users.
- **`for (( i = 1; i <= 3; i++ ))`** is the numeric, C-style loop.

`while read` is the right way to walk through a file line by line. `for line in $(cat file)` splits the lines on **spaces**, not on new lines.

### 6.2 Functions: `log`, `retry`, `port_open`, `http_code`

Functions are defined with `name() { ...; }` and receive arguments exactly like a script (`$1`, `$@`, `$#`). We put the shared ones in a separate file, `lib/log.sh`, which the other scripts load with `source`:

```bash
#!/usr/bin/env bash
# Shared functions: timestamped log, retry with exponential backoff, port test and HTTP code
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
  # without curl: a minimal HTTP/1.1 request through /dev/tcp (http:// only)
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

A few rules this file follows:

- **`local`** makes variables visible only inside the function. Without `local`, a function can accidentally overwrite one of the script's variables.
- **`return N`** sets the function's exit code (0–255). To "return" text, the function **prints** it (`echo`), and the caller captures it with `$(...)`, as with `http_code`.
- **`log` writes to stderr** (`>&2`). That way log messages don't mix with the "result" of a function captured with `$(...)`. With `tee -a`, the same lines also go to the `$LOG_FILE` file.
- **`retry` takes a command as its arguments** (`"$@"`) and retries it up to N times, with a pause that doubles: 1 s, 2 s, 4 s… This is *exponential backoff*.

Run for real (after `source lib/log.sh`):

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

![Fig. 9 — retry with exponential backoff (real run)](/images/sessions/linux-for-testing/lx_s6_en/fig09_retry_backoff.png)

*Fig. 9 — retry with exponential backoff (real run):*

- **The server started after about 3 seconds** (deliberately started late, in the background).
- **Attempts 1–3 failed**, with pauses of 1, 2 and 4 seconds. **The fourth succeeded**, and `retry` exited with 0.
- **On port 9099**, where nothing ever starts, `retry` gave up after 3 attempts, with an `ERROR` message and exit 1.
- **`http_code`** returned `200`, `404` and `000` (no connection), without `curl`, using just `/dev/tcp` from Session 5.

> 💡 Did you know? Exponential backoff isn't just politeness. When a service goes down and a thousand clients retry it **at the same time**, at fixed intervals, they can keep it down themselves: this is called a *thundering herd*. You will see in the Bonus Chapter how such a wave of retries contributed to the AWS outage of December 2021. Professional variants also add a random component (*jitter*), for example `sleep $(( delay + RANDOM % 3 ))`.

### 6.3 `trap ... EXIT`: guaranteed clean-up

In Session 5 you saw `trap` for signals. In scripts, the most used form is `trap '...' EXIT`: its commands run on **any** exit of the script, including after an error stopped by `set -e`:

```bash
#!/usr/bin/env bash
# trap ... EXIT: guaranteed clean-up even if the script fails half-way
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

`false` stopped the script (exit 1), "never printed" did not appear, but `trap` removed the temporary directory. The same pattern stops servers started by a test (`trap 'kill "$API_PID"' EXIT`), deletes `.lock` files and closes SSH tunnels.

#### 🕵️ The Tester's Eye: `sleep 10` is not a strategy

The number one cause of flaky tests in CI is waiting "by guesswork": `./start_server.sh & sleep 10; ./run_tests.sh`. On your laptop the server starts in 4 seconds. On a busy runner (load 12 on 2 cores, Session 5) it starts in 14, and the tests fail. On a good day it starts in 2, and you waste 8 seconds on every run. `retry 10 1 health_200` waits **exactly** as long as needed, has a clear limit and leaves evidence of every attempt in the log. When you see `sleep` followed by a "magic" number in a CI script, propose a retry.

#### ⌨️ QualiAdept Terminal: retry on your service

```console
qa@ubuntu:~/qa-lab$ source lib/log.sh
qa@ubuntu:~/qa-lab$ (sleep 5; ./scripts/fake_api.pl 8080 > /dev/null 2>&1) &
qa@ubuntu:~/qa-lab$ retry 6 1 port_open 127.0.0.1 8080; echo "exit=$?"
qa@ubuntu:~/qa-lab$ http_code http://127.0.0.1:8080/health; echo
qa@ubuntu:~/qa-lab$ LOG_FILE=logs/demo.log log INFO "now also in a file"; cat logs/demo.log
qa@ubuntu:~/qa-lab$ kill %1
```

- With a 5-second start, the fourth attempt (after 1 + 2 + 4 = 7 s) must succeed.
- `LOG_FILE=... log ...` sets the variable for that call only: the line appears both on screen and in the file.

---

## **Chapter 7: The pre-flight script: check the environment, then start the tests 🚦**

**🧠 Perspective**

In Session 5, at the end of the case study, we said: "prevention is part of the test". A **pre-flight** script is exactly that prevention, automated. Before the 400 regression tests start, it checks in a few seconds whether the environment is fit to run them. If it isn't, it stops everything with a clear message, instead of producing 400 confusing failures.

### 7.1 The idea from aviation

Before every flight the pilot goes through a written *pre-flight checklist*: fuel, controls, instruments, doors. They don't do it from memory and they don't skip it "because it worked yesterday". If a single item fails, the aircraft doesn't take off.

![Photo 3 — A pilot goes through the checklist before take-off](/images/sessions/linux-for-testing/photos/lx_s6_preflight.jpg)

*Photo 3 — A US Air Force pilot goes through the pre-flight checklist before take-off (Poland, June 2014). The written list exists precisely because memory and haste fail exactly when it matters. Source: US Air Force, Wikimedia Commons, public domain*

For a test suite, our list has five items:

1. **The required commands exist** (`bash`, `grep`, `awk`, `sed`, and in CI also `curl`, `jq`).
2. **The secrets and variables are set** (for example `TEST_USER`).
3. **The configuration is valid** (`config/test.env` exists, isn't empty, has `BASE_URL`).
4. **There is disk space** for logs, screenshots and reports.
5. **The service under test answers** `/health` with 200, with retry, because it may still be starting.

### 7.2 The complete script

```bash
#!/usr/bin/env bash
# preflight.sh - checks the environment BEFORE the test suite, then starts it.
# Exit: 0 = all OK and tests passed; 1 = pre-flight failed (tests did NOT run); otherwise = the suite's code.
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

![Fig. 10 — preflight.sh: check the environment, only then start the tests](/images/sessions/linux-for-testing/lx_s6_en/fig10_preflight_flow.png)

*Fig. 10 — preflight.sh: check the environment, only then start the tests:*

- **Each check is a small function** (`has_commands`, `disk_ok`, `service_up`), called through `check "description" function`. You add a new check by writing one function and one line.
- **`check` doesn't stop the script at the first failure.** It runs them all and counts the failures, so the report shows **every** problem in a single run.
- **If `FAILED > 0`**, the script exits with 1 and does **not** start the tests. Otherwise it runs `tests/smoke.sh` and exits with the suite's code.
- **Everything is configurable from outside** through variables with defaults: `BASE_URL`, `REQUIRED_CMDS`, `MIN_FREE_MB`, `HEALTH_ATTEMPTS`, `LOG_FILE`.

Details worth noticing:

- **`readonly HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"`** finds the script's directory, whatever directory it is called from, then `cd "$HERE"`. The script behaves the same from an IDE, from CI or from `cron`.
- **`read -r -a REQUIRED_CMDS <<< "..."`** turns a space-separated list into a Bash **array**, then walked with `"${REQUIRED_CMDS[@]}"`.
- **`command -v`** is the portable way to check whether a command exists (better than `which`).
- **`df -Pm .`** gives the space in MB, in POSIX format on a single line, easy to read with `awk`.

The smoke suite called at the end is short and uses the same functions:

```bash
#!/usr/bin/env bash
# The smoke suite: three HTTP checks, exit code = number of failures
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

### 7.3 Run for real: a healthy environment

With the test server running and `TEST_USER` set for this command only:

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

All five checks passed, the service answered on the first attempt, the smoke suite ran (3/3) and the script exited with **0**. The full log was also kept in `logs/preflight_<date>_<time>.log`, ready to attach as a CI artifact.

### 7.4 Run for real: a sick environment

Now without the server, without `TEST_USER` and requiring `curl` and `jq` (both missing from the lab container):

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

In a single 3-second run, the report says exactly what is missing: two commands, a secret and the service. The suite did **not** start, and exit code 1 turns the CI step red, with a message anyone on the team understands. Without the pre-flight, the same situation would have produced dozens of failed tests with "Connection refused" and "command not found", which someone would have had to analyse one by one.

#### 🕵️ The Tester's Eye: the pre-flight doesn't replace the tests

A pre-flight checks the **environment**, not the **application**. Keep it short (seconds, not minutes), free of side effects (it doesn't create data, it doesn't change anything) and free of business logic. If you start adding "and check that login works", you have moved a functional test to a place where its failure will be misread as "environment unavailable". The right boundary: pre-flight = "can I run the tests?", the suite = "does the application do the right thing?".

---

## **Chapter 8: CI/CD integration: GitHub Actions & Docker 🐳**

**🧠 Perspective**

A script that only runs on your laptop is a personal tool. Run automatically on every `push`, on a clean machine, it becomes a **safety net** for the whole team. In the previous courses you saw CI pipelines for Postman/Newman, pytest and Maven. Here we build the pipeline "from the bottom up": the Bash scripts from this session, run by GitHub Actions and packaged into a Docker image.

### 8.1 The GitHub Actions workflow

A workflow is a YAML file in `.github/workflows/`. Here is the session's workflow:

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

![Fig. 11 — Anatomy of a GitHub Actions workflow](/images/sessions/linux-for-testing/lx_s6_en/fig11_gha_anatomy.png)

*Fig. 11 — Anatomy of a GitHub Actions workflow:*

- **`on:`** says when it runs: on `push` to `main`, on every pull request, manually (`workflow_dispatch`) and on a schedule (`schedule`, with `cron` syntax, in UTC).
- **`permissions: contents: read`** gives the workflow's automatic token read access only. It is the least-privilege principle from Session 4, applied to CI.
- **`runs-on: ubuntu-24.04`** picks the virtual machine. **`timeout-minutes: 15`** stops the job if it hangs (by default GitHub waits up to 6 hours).
- **`uses:`** runs a ready-made action (`actions/checkout@v4`, `actions/upload-artifact@v4`). **`run:`** runs your commands in Bash. If any command exits with a non-zero code, the step turns red.
- **`${{ secrets.TEST_USER }}`** reads a secret from the repository settings. GitHub masks it (`***`) in the logs.
- **`if: always()`** uploads the logs and reports as artifacts even when an earlier step failed.

Practical details (statically verified, GitHub Actions documentation and the `ubuntu-24.04` image):

- **`shellcheck` and `jq` are preinstalled** on the `ubuntu-24.04` runners. `--severity=error` makes only errors block the pipeline; warnings (unquoted variables, for example) show up in the log so you can fix them gradually.
- **The test server and `preflight.sh` run in the same `run:` step**, so the process started with `&` is guaranteed to be alive when the check begins. GitHub stops any leftover processes at the end of the job anyway.
- **A `run:` step on Linux runs with `bash -e`**, so the first failing command stops the step. Our script has its own `set -euo pipefail` anyway.

### 8.2 Docker: the same environment everywhere

"It works on the runner, not on my machine" almost always has the same cause: different tool versions. A Docker image packages the operating system, the tools and the scripts into a single artifact that runs identically on the laptop, on the runner and on the QA server.

```dockerfile
# Minimal test image: Ubuntu 24.04 + bash, curl, jq, perl, iproute2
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

# Start the test backend in the background, then pre-flight + smoke; exit code = preflight.sh's
CMD ["bash", "-c", "mkdir -p logs && ./scripts/fake_api.pl 8080 > logs/api.out 2>&1 & sleep 1 && ./preflight.sh"]
```

![Fig. 12 — Docker: the same test image on the laptop and in CI](/images/sessions/linux-for-testing/lx_s6_en/fig12_docker.png)

*Fig. 12 — Docker: the same test image on the laptop and in CI:*

- **`FROM ubuntu:24.04`** starts from the official Ubuntu 24.04 LTS image.
- **A single `RUN apt-get`**, with `--no-install-recommends` and removal of the `apt` cache, keeps the image small.
- **`useradd qa` + `USER qa`**: the tests don't run as `root` (Session 4). `COPY --chown` gives the files to the `qa` user.
- **`CMD`** starts the test server in the background, then `preflight.sh`. **The container's exit code is `preflight.sh`'s exit code.**

Build and run (statically verified, `docker build --help`, `docker run --help`):

```console
qa@ubuntu:~/qa-lab$ docker build -t qa-preflight .
qa@ubuntu:~/qa-lab$ docker run --rm qa-preflight; echo "exit=$?"
qa@ubuntu:~/qa-lab$ docker run --rm -e TEST_USER= qa-preflight; echo "exit=$?"     # empty secret → exit 1
qa@ubuntu:~/qa-lab$ docker run --rm -v "$PWD/logs:/home/qa/app/logs" qa-preflight  # the logs stay on disk
```

The image contains `curl`, so `http_code` from `lib/log.sh` automatically uses `curl` instead of `/dev/tcp`: one function, two implementations, the same output. A `.dockerignore` file (with `logs/`, `reports/`, `.git/`) keeps junk out of the build context.

![Photo 4 — A container ship at the Port of Los Angeles](/images/sessions/linux-for-testing/photos/lx_s6_containership.jpg)

*Photo 4 — The container ship NYK Themis at the Port of Los Angeles. The standard container revolutionised shipping because cargo is no longer repacked at every port; Docker images do the same for software. Source: Downtowngal, Wikimedia Commons, licence CC BY-SA 4.0*

### 8.3 The complete pipeline

![Fig. 13 — The session's complete pipeline](/images/sessions/linux-for-testing/lx_s6_en/fig14_pipeline.png)

*Fig. 13 — The session's complete pipeline:*

- **Every box is a script with a clear exit code**: `shellcheck`, `preflight.sh`, `tests/smoke.sh`, `smoke_from_csv.sh`.
- **The artifacts** (timestamped logs, the JUnit report) are uploaded at the end, whatever the result.
- **`healthcheck.sh`** (Chapter 9) is not part of the commit pipeline; it runs on a schedule and alerts the team.

#### 💡 The QualiAdept Analogy: "The shipping container"

Before the 1950s, cargo was loaded and unloaded piece by piece in every port, and with every handling something got lost or broken. The standard container changed everything: you load it once, seal it, and the cranes in any port in the world move it the same way. The Docker image is your tests' container: you close it once (`docker build`), and the laptop, the CI runner and the QA server all "unload" it the same way, with exactly the same tools, in the same versions.

#### ⌨️ QualiAdept Terminal: your workflow on GitHub

1. Create a new GitHub repository and copy the session archive into it (or the final kit `qualiadept-linux-for-testing`).
2. In **Settings → Secrets and variables → Actions**, add the `TEST_USER` secret with any value.
3. Do a `git push`, then open the **Actions** tab: the `smoke` job must be green.
4. Delete the secret and run the workflow again (**Run workflow**): the pre-flight step must turn red, with `TEST_USER is set` → `FAIL`.
5. Download the `preflight-logs` artifact and open the pre-flight log.

---

## **Chapter 9: The session challenge: a health-check that raises the alarm 🚨**

**🧠 Perspective**

The pre-flight answers "can I start the tests now?". A scheduled **health-check** answers a different question: "is the test environment (or production) still alive?". It runs every few minutes, without anyone starting it, and when the service goes down it **tells** the team before they hear it from users or from a colleague who "hasn't been able to test anything for an hour".

### 9.1 What it must do

The challenge specification:

1. It takes the URL to check and, optionally, the number of attempts and the pause between them.
2. It checks the HTTP code. **200 → OK**, exit 0.
3. On any other code or no connection, it **retries** (a service can "hiccup" for a second during a restart).
4. After N failed attempts it writes an **ALERT** line with date, time and machine to `logs/alerts.log`, prints it and, if configured, sends the message to a **webhook** (Slack, Microsoft Teams), then exits with **1**.

![Photo 5 — A smoke detector: it checks all the time and stays silent until it is needed](/images/sessions/linux-for-testing/photos/lx_s6_smokedetector.jpg)

*Photo 5 — A smoke detector on the ceiling. Like a good health-check, it checks all the time, disturbs nobody while everything is fine and sounds as soon as a real problem appears. Source: Georg Pik, Wikimedia Commons, licence CC0*

### 9.2 The solution

```bash
#!/usr/bin/env bash
# healthcheck.sh URL [ATTEMPTS] [DELAY] - checks a service and raises an ALERT when it is down.
# Exit 0 = the service answers 200; exit 1 = down (alert written to ALERT_LOG and, optionally, sent to WEBHOOK_URL).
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

![Fig. 14 — healthcheck.sh: check, retries, alert](/images/sessions/linux-for-testing/lx_s6_en/fig13_healthcheck.png)

*Fig. 14 — healthcheck.sh: check, retries, alert:*

- **`URL="${1:?usage: ...}"`** makes the URL mandatory: without it, the script stops with the usage message.
- **The `for (( i = 1; ... ))` loop** retries up to `ATTEMPTS` times. On the first 200 it exits immediately with 0.
- **`alert()`** always writes to the file (the evidence remains even if the network is down) and sends the webhook only if `WEBHOOK_URL` is set and `curl` exists.
- **Code `000`** means "no connection" (refused or timeout), the same convention as `curl -w '%{http_code}'`.

### 9.3 Run for real: three scenarios

**The service works:**

```console
qa@ubuntu:~/qa-lab$ ./healthcheck.sh http://127.0.0.1:8080/health; echo "exit=$?"
2026-12-05 13:39:08 [OK   ] http://127.0.0.1:8080/health -> 200 (attempt 1/3)
exit=0
```

**The service is down:**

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

**The service "flickers": it only starts about 2.5 seconds into the check:**

```console
qa@ubuntu:~/qa-lab$ ./healthcheck.sh http://127.0.0.1:8080/health 4 1; echo "exit=$?"
2026-12-05 13:41:01 [WARN ] http://127.0.0.1:8080/health -> 000 (attempt 1/4)
2026-12-05 13:41:02 [WARN ] http://127.0.0.1:8080/health -> 000 (attempt 2/4)
2026-12-05 13:41:03 [WARN ] http://127.0.0.1:8080/health -> 000 (attempt 3/4)
2026-12-05 13:41:04 [OK   ] http://127.0.0.1:8080/health -> 200 (attempt 4/4)
exit=0
```

The third scenario shows why retries matter: without them, a normal 2-second restart would have sent a false alert. A team that gets false alerts a few times a day starts ignoring them, and the day the alert is real goes unnoticed (*alert fatigue*).

### 9.4 Scheduling and sending the alert

The health-check runs on a schedule. On a server, with `cron` (statically verified, `man 5 crontab`):

```console
qa@ubuntu:~$ crontab -e
# every 5 minutes, with its own log:
*/5 * * * * cd /home/qa/qa-lab && WEBHOOK_URL=https://hooks.example.com/T000/B000/XXXX ./healthcheck.sh https://staging.qualiadept.local/health 3 10 >> logs/healthcheck.log 2>&1
```

In GitHub Actions the same thing is done with `on: schedule: - cron: "*/15 * * * *"`. Careful: GitHub doesn't guarantee the exact time of scheduled runs, which can be delayed under heavy load, and the minimum interval is 5 minutes.

Slack and Microsoft Teams webhooks accept a `POST` with a JSON containing a `text` field. That is exactly what `alert()` sends. The webhook URL is a **secret**: anyone who has it can post to the team's channel. It lives in the CI secrets or in a file with `600` permissions (Session 4), never in the code.

#### 🕵️ The Tester's Eye: test the alert too

A health-check that has never alerted is either lucky or broken. Test it on purpose, like any other feature: stop the test service, check whether the alert reaches the channel, how quickly and with a message someone woken at 3 a.m. understands (which service, which machine, since when, which code). Then start the service again and check that the alerts **stop**. Many people forget the second step, and the channel fills up with stale messages.

---

## **Chapter 10: The QualiAdept Decision Matrix 🧭**

**🧠 Perspective**

This session's matrix collects the typical problems of test scripts and pipelines: the symptom you see, the probable cause and the fix.

### 10.1 From symptom to fix

| Symptom | Probable cause | Fix |
|---|---|---|
| `Permission denied`, exit 126 | the `x` bit is missing | `chmod +x script.sh` (and in Git) |
| `bash\r: No such file or directory` | Windows line endings (CRLF) | `sed -i 's/\r$//'`, `.gitattributes` with `eol=lf` |
| `command not found`, exit 127 | missing tool or different `PATH` in CI | a `command -v` check in the pre-flight |
| `NAME: command not found` on assignment | spaces around `=` | `NAME=value` |
| the file with a space "doesn't exist" | unquoted variable | `"$F"`, `"$@"`; `shellcheck` |
| green script although a command failed | no `set -e`, or `exit 0` at the end | `set -euo pipefail`, `exit "$FAILS"` |
| "0 errors" when the log doesn't exist | pipe without `pipefail` | `set -o pipefail` |
| random exit 141 | `SIGPIPE` with `grep -q` / `head` + `pipefail` | `grep ... > /dev/null` |
| `[[ 10 > 9 ]]` is false | text comparison | `(( 10 > 9 ))` or `-gt` |
| `unbound variable` | undefined variable with `set -u` | `${VAR:-default}` or `${VAR:?message}` |
| tests fail only sometimes in CI | fixed `sleep` instead of active waiting | `retry` with backoff on `/health` |
| leftover temp files / servers after a failure | no clean-up | `trap '...' EXIT` |
| red pipeline with no details | logs aren't kept on failure | `upload-artifact` with `if: always()` |
| a secret printed in the log | `set -x`, `echo "$TOKEN"`, `curl -v` | no `set -x` in steps with secrets; masked secrets |
| false alerts every day | a single attempt, no tolerance | retries + pause; a threshold of N failures |

### 10.2 The five golden rules

1. **`set -euo pipefail` on the first useful line of every script.** Then handle explicitly, with `if` or `|| true`, whatever is allowed to fail.
2. **Double quotes around every variable.** Run `shellcheck` locally and in CI.
3. **The exit code is the interface.** 0 only if everything is fine; document the other codes in the header.
4. **No waiting "by guesswork".** Retry with a cap and backoff, a timeout on every network operation.
5. **Guaranteed clean-up and kept evidence.** `trap ... EXIT` for clean-up, timestamped logs and CI artifacts.

---

## **Chapter 11: 🛡️ The Tester's Eye & AI Guardrails**

**🧠 Perspective**

AI assistants write Bash scripts very quickly and, most of the time, they "work". The problem is that Bash harshly punishes small slips: an unquoted variable, an `rm -rf` with an empty path, a secret printed in a log, text from outside pasted straight into code. A CI script generated by AI runs with real rights, on real data, hundreds of times a day. Reviewing it is a testing activity.

### 11.1 Frequent patterns in AI-generated scripts

| What the AI often generates | The risk | The safe version |
|---|---|---|
| `for f in $(ls *.xml)` | breaks on spaces and special characters | `for f in *.xml; do ... "$f"` |
| `rm -rf $DIR/*` | empty `DIR` → `rm -rf /*` | `rm -rf "${DIR:?}"/*` + explicit check |
| no `set -euo pipefail` | errors go unnoticed | strict mode + explicit handling |
| `curl ... \| bash` for installation | unseen code, not pinned to a version | download, verify the checksum, run |
| `set -x` "for debugging" left in CI | prints every variable, secrets included | `set -x` only locally; explicit logs in CI |
| `echo "Token: $TOKEN"` | the secret ends up in the log and the artifacts | don't print secrets; GitHub only masks the ones declared as secrets |
| `eval "$USER_INPUT"` | executes any text received | never `eval` on outside data |
| `run: echo "${{ github.event.pull_request.title }}"` | code injection into the workflow (Bonus, Ultralytics) | `env: TITLE: ${{ ... }}` + `"$TITLE"` |
| `permissions: write-all` or no `permissions` | a token with broad rights | `permissions: contents: read`, extended where needed |
| `sleep 30` "so the server can start" | flaky and slow tests | `retry` on `/health` |

### 11.2 Review checklist for a generated script

1. **Run `shellcheck`** on the script. Every warning has a code (SC2086, SC2155…) with an explanation on the project's wiki.
2. **Look for `rm`, `mv`, `chmod`, `chown`, `curl`, `eval`, `sudo`.** For each one, ask: what happens if the variable is empty? If the text contains spaces, `;` or `$(...)`?
3. **Check the secrets.** They don't appear in `echo`, `set -x`, URLs (`https://user:password@...`) or artifacts.
4. **Check outside data.** Branch names, PR titles, uploaded file names and webhook parameters come in as quoted variables, never interpolated into code.
5. **Run the script on the case that must fail.** A pre-flight without a server, a health-check on a closed port. The exit code must be non-zero.
6. **Pin the versions.** `actions/checkout@v4` (or even a commit SHA), `ubuntu:24.04`, not `latest`.

#### 🕵️ The Tester's Eye: the AI doesn't know where the script runs

An AI assistant optimises for "the script does what was asked", not for "the script can't do harm". It doesn't know that `DIR` comes from a secret that is sometimes missing, that the runner has access to the company's package registry or that branch names come from people outside the team. You do. Treat the generated script like the code of a new, talented colleague: read it line by line, run it on the edge cases, and only then let it into the pipeline.

---

## **Chapter 12: 💻 Interactive Terminal Challenges**

**🧠 Perspective**

You have written and run real scripts. The challenges below are the ones on the session page of the QualiAdept LMS, where you solve them in the `<LinuxTerminal>` virtual terminal and immediately get the result of the automatic tests.

### Challenge 1: grep’s Three Exit Codes

**Scenario:** A CI step that “greps the log” must know whether 1 means “nothing found” (good) or 2 means “could not read the log” (bad).

**Difficulty:** easy · **Concepts:** $? · exit codes 0/1/2 · grep -q  
**Material:** Session 6 – chapter “💻 Interactive Terminal Challenges”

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

### Challenge 2: A Script With Parameters and a Usage Message

**Scenario:** The QA team’s helper scripts are used by others too: a clear usage message and a correct exit code save hours of CI debugging.

**Difficulty:** medium · **Concepts:** $1 $2 $# · if [ ] · exit 2 · >&2 · $(...)  
**Material:** Session 6 – chapter “💻 Interactive Terminal Challenges”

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

### Challenge 3: The Log Inventory With a for Loop

**Scenario:** Before attaching logs to the test report you automatically check they all exist and are not empty – however many logs appear in the future.

**Difficulty:** medium · **Concepts:** for f in *.log · basename · $(wc -l < f) · done > file  
**Material:** Session 6 – chapter “💻 Interactive Terminal Challenges”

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

### Challenge 4: The CI Health-Check Script

**Scenario:** This is the real script that runs in the pipeline before the suite: if it exits with 1 the job stops and you do not waste 20 minutes on tests that would fail anyway.

**Difficulty:** advanced · **Concepts:** ${1:-default} · curl -w %{http_code} · if/else · exit 0/1  
**Material:** Session 6 – chapter “💻 Interactive Terminal Challenges”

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

### Challenge 5: Multi-Endpoint Smoke With "$@"

**Scenario:** The post-deploy smoke test: a single pipeline command, the endpoint list comes from configuration.

**Difficulty:** advanced · **Concepts:** "$@" · for · $((…)) · exit code din test / exit code from test  
**Material:** Session 6 – chapter “💻 Interactive Terminal Challenges”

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

### Challenge 6: The CI Pre-Flight With a check Function

**Scenario:** The pre-flight runs before any suite: a human-readable report (PASS/FAIL) and an exit code for the pipeline.

**Difficulty:** advanced · **Concepts:** funcții / functions · if "$@" · || FAILED=… · exit code final / final exit code  
**Material:** Session 6 – chapter “💻 Interactive Terminal Challenges”

<LinuxTerminal
  challenge-id="linux-s6-c6"
  :title="linux_s6_c6_title"
  :description="linux_s6_c6_description"
  :initial-code="linux_s6_c6_initialCode"
  :test-cases="linux_s6_c6_tests"
  :solution="linux_s6_c6_solution"
  :hint="linux_s6_c6_hint"
/>

## **Chapter 13: Recap: cheat-sheet & Practical mission 🎯**

**🧠 Perspective**

You now have every piece of a test pipeline written in Bash: a robust script, environment checks, retry, logs, alerting, CI and Docker. The recap is the session's "pocket card", and the practical mission produces an artifact every CI system understands: a JUnit XML report.

### 13.1 Cheat-sheet: the session's syntax

| Construct | What it does | Example |
|---|---|---|
| `#!/usr/bin/env bash` | portable shebang | the first line of every script |
| `set -euo pipefail` | strict mode | the second line |
| `VAR=value`, `"$VAR"` | assignment, quoted use | `BASE_URL="http://127.0.0.1:8080"` |
| `${VAR:-default}` / `${VAR:?message}` | default / mandatory value | `TOKEN="${TOKEN:?missing}"` |
| `${F##*/}`, `${F%.log}`, `${#F}` | name, without extension, length | `report="${F%.xml}.html"` |
| `$(cmd)`, `$(( a + b ))` | command substitution, arithmetic | `TODAY=$(date +%F)` |
| `export VAR` / `VAR=x cmd` | variable for child processes | `TEST_USER=bot ./preflight.sh` |
| `$0 $1 $# "$@"` | positional parameters | `pytest "$@"` |
| `getopts ":e:t:h" opt` | short options | `-e qa -t smoke` |
| `$?`, `exit N` | last command's / script's code | `exit "$FAILS"` |
| `A && B`, `A \|\| B` | conditional execution | `cmd \|\| true` |
| `if [[ -f "$F" && -s "$F" ]]` | file and text tests | `[[ "$V" =~ ^[0-9]+$ ]]` |
| `(( N > 2 ))` | numeric comparisons | `(( ERRORS == 0 ))` |
| `case "$X" in a\|b) … ;; *) … ;; esac` | branching on a value | choosing the environment |
| `for f in *.log`, `for (( i=1; i<=3; i++ ))` | loops | walking through the logs |
| `while IFS=, read -r a b; do …; done < f.csv` | line-by-line reading | a CSV of users |
| `name() { local x=$1; …; return 0; }` | function | `log`, `retry` |
| `source lib/log.sh` | loads shared functions | in every script |
| `trap '…' EXIT` | clean-up on any exit | `trap 'rm -rf "$TMP"' EXIT` |
| `command -v jq` | does the command exist? | a pre-flight check |
| `shellcheck script.sh` | static analysis | in CI, on every push |

### 13.2 Practical mission: checks from a CSV, with a JUnit report

Write `smoke_from_csv.sh`, a runner that reads the list of checks from a CSV and produces a **JUnit XML** report, the format natively displayed by GitLab, Jenkins, Azure DevOps and (with an action) GitHub.

**The input file** `data/endpoints.csv`:

```text
method,path,expected
GET,/health,200
GET,/api/v1/missing,404
# the next line is a deliberate failure: the endpoint does not exist in fake_api
GET,/api/v1/users,200
```

**Requirements:**

1. It takes the CSV path as an argument (default `data/endpoints.csv`). If the file can't be read, it exits with 2 and a clear message.
2. It skips the header, empty lines and comments (`#`).
3. For every row it calls `http_code "$BASE_URL$path"` (from `lib/log.sh`) and compares it with the expected code.
4. It writes an `OK` or `FAIL` log line (with the code received) for every check.
5. It generates `reports/junit.xml` with a `<testcase>` for every row and a `<failure>` for every failure, plus the `tests=` and `failures=` totals.
6. It exits with 0 if every check passed, otherwise with 1.

**Success criterion:** with the file above (which deliberately contains a wrong check), the report has `tests="3" failures="1"` and the exit code is 1. With `data/endpoints_ci.csv` (correct checks only), the code is 0.

The model solution, run for real, is in the Appendix.

## **Bonus Chapter: Three incidents where a script mattered 📜**

**🧠 Perspective**

Bash scripts and CI pipelines run every day, with real rights, on millions of machines. The three incidents below show what happens when the shell interprets data it shouldn't, when a CI workflow treats outside text as code, and when retries and monitoring turn against the very system they were meant to protect.

### B.1 Shellshock (September 2014): Bash executed code hidden in variables

On 24 September 2014 the vulnerability **CVE-2014-6271**, nicknamed "Shellshock", was published. Bash allowed **functions** to be exported through environment variables, with a syntax of the form `() { ...; }`. The problem: at start-up, Bash (up to and including version 4.3) also executed the commands written **after** the function definition. A variable such as `() { :; }; /bin/id` ran the `/bin/id` command as soon as a new shell started.

The danger came from places where outside data ended up, without anyone realising it, in environment variables: web servers' CGI scripts (the `User-Agent` header became the `HTTP_USER_AGENT` variable), DHCP clients, some SSH configurations. Within hours, automated scans appeared across the whole Internet. The first patch turned out to be incomplete, and five more related vulnerabilities were published over the following days.

**The lesson for testers:** outside data (HTTP headers, file names, branch names, webhook parameters) is never "just text" once it reaches a shell. Security testing includes the question "what happens if this field contains `;`, `$(...)` or `() { :; };`?". And keeping Bash up to date on test images and CI runners is part of environment hygiene.

### B.2 Ultralytics (December 2024): a branch name became code in CI

Ultralytics is the author of YOLO, one of the most widely used Python computer-vision libraries, with millions of downloads a month. In December 2024, versions **8.3.41** and **8.3.42** published on PyPI contained a cryptocurrency miner (XMRig). The packages hadn't been uploaded by an outside attacker: they had been built and published by the project's **own GitHub Actions workflow**.

The analyses published afterwards showed the chain: a workflow triggered by `pull_request_target` (which runs with the repository's rights and secrets, even for PRs coming from forks) used the branch name directly in a shell command, through `${{ ... }}` interpolation. The attacker opened PRs from branches whose names contained code. The code ran on the runner, and from there it reached the build artifacts and the published packages.

![Fig. 15 — Workflow injection: how Ultralytics was compromised (Dec 2024)](/images/sessions/linux-for-testing/lx_s6_en/fig15_workflow_injection.png)

*Fig. 15 — Workflow injection: how Ultralytics was compromised (Dec 2024):*

- **`${{ github.head_ref }}` inside a `run:`** is substituted **before** Bash sees the script: the attacker's text becomes code.
- **`pull_request_target`** gives that code the repository's rights and secrets.
- **The safe version**: the value comes in through an environment variable (`env:`) and is used in quotes (`"$BRANCH"`), and workflows for outside PRs use `pull_request`, with minimal `permissions`.

**The lesson for testers:** CI workflows are code and are tested as such. The rule from Chapter 11 ("outside data comes in as quoted variables") is not a style preference; it is exactly the difference between a safe pipeline and a supply-chain attack.

### B.3 AWS us-east-1 (7 December 2021): the retries that blinded the monitoring

On 7 December 2021, Amazon Web Services' **us-east-1** region had an outage lasting several hours that affected AWS services and many customers: streaming platforms, delivery apps, smart-home devices. According to the summary published by AWS, an automated activity scaling a service in the internal network triggered unexpected behaviour from a large number of internal clients. The result was a surge of connections and **retries** that congested the devices between the internal network and the main AWS network.

The congestion also hit the **real-time monitoring systems**. For a while the engineers lacked the data they needed to understand the problem and had to work with logs, through workarounds. Because the retries kept the congestion alive, recovery was slow and gradual.

![Photo 6 — A manual fire alarm pull station: the alert must work even when the rest of the system is affected](/images/sessions/linux-for-testing/photos/lx_s6_firealarm.jpg)

*Photo 6 — A manual fire alarm pull station. An alerting system that depends on the infrastructure it watches can fall silent exactly when it is needed most. Source: PentiumMan123, Wikimedia Commons, licence CC0*

**The lesson for testers:** the retry in Chapter 6 has exponential backoff and a cap for a very concrete reason: aggressive retries, multiplied by thousands of clients, become an attack in their own right. And a health-check that writes the alert **locally first** (`alerts.log`) and only then tries the webhook leaves a trace even when the network is down.

## **Appendix: Solutions**

### A.1 Answers to the reflection exercises

**Chapter 3 (`for f in $(ls ...)`):** `$(ls reports/*.xml)` produces text that Bash splits on spaces, so `smoke test.xml` becomes two "files", `smoke` and `test.xml`, and `upload` receives names that don't exist. The correct version lets Bash expand the pattern and keeps the quotes: `for f in reports/*.xml; do upload "$f"; done`. To avoid the case where no file exists (the pattern stays literal), add `shopt -s nullglob` or `[[ -e "$f" ]] || continue`.

**Chapter 5 (`TARGET=Staging`):** it falls into the `*)` branch ("unknown environment", exit 2), because `case` is case-sensitive. `${TARGET,,}` converts the value to lowercase: `case "${TARGET,,}" in`. Alternatively, `shopt -s nocasematch` makes the comparisons in `case` and `[[ == ]]` case-insensitive.

### A.2 The practical mission: `smoke_from_csv.sh`

```bash
#!/usr/bin/env bash
# S6 mission: runs the checks from a CSV (method,path,code) and writes a JUnit XML report.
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

Run for real on `data/endpoints.csv`:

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

Details worth remembering:

- **`[[ ... == \#* ]]`** skips comments; the backslash is needed so that `#` isn't read as the start of a Bash comment.
- **`cases+="...\n"`** accumulates the XML in a variable, and the file is written only once, at the end, inside braces `{ ...; } > "$REPORT"`. The report is never left half-written.
- **`exit $(( failures > 0 ? 1 : 0 ))`** turns the number of failures into a 0/1 code (the ternary operator of Bash arithmetic).
- **For production**, the values in `name="..."` should be escaped for XML (`&`, `<`, `"`). The paths in our CSV don't contain such characters; a CSV coming from outside could.

### A.3 Solutions to the interactive challenges

**Challenge 1: grep’s Three Exit Codes** (`linux-s6-c1`)

```bash
grep -q ERROR /var/log/app.log; echo "found=$?"
grep -q FATAL /var/log/app.log; echo "notfound=$?"
grep -q ERROR /var/log/missing.log; echo "missing=$?"
```

Output in the LMS terminal:

```text
found=0
notfound=1
missing=2
```

**Challenge 2: A Script With Parameters and a Usage Message** (`linux-s6-c2`)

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

Output in the LMS terminal:

```text
ERROR: 3
rc=2
```

**Challenge 3: The Log Inventory With a for Loop** (`linux-s6-c3`)

```bash
for f in /var/log/*.log; do
  echo "$(basename "$f") $(wc -l < "$f")"
done > /tmp/log_inventory.txt
cat /tmp/log_inventory.txt
```

Output in the LMS terminal:

```text
app.log 9
nginx_access.log 7
```

**Challenge 4: The CI Health-Check Script** (`linux-s6-c4`)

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

Output in the LMS terminal:

```text
OK http://localhost:8080/health
rc=0
FAIL http://localhost:8080/health (HTTP 000)
rc=1
```

**Challenge 5: Multi-Endpoint Smoke With "$@"** (`linux-s6-c5`)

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

Output in the LMS terminal:

```text
/health -> 200
/api/v1/orders -> 200
/api/v1/missing -> 404
FAILS=1
rc=1
```

**Challenge 6: The CI Pre-Flight With a check Function** (`linux-s6-c6`)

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

Output in the LMS terminal:

```text
rc=1
PASS: test -f /app/config.json
PASS: grep -q qa_ecommerce /app/config.json
PASS: curl -sf http://localhost:8080/health
FAIL: test -d /var/log/archive
FAILED=1
```

