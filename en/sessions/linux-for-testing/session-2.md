---
title: "Session 2: Inspecting and Filtering Server Logs"
description: "Inspecting and filtering server logs in Linux for QA: cat, head, tail -f, wc, grep, regex, timestamps, and 8 interactive in-browser terminal labs."
---

<script setup>
const challenge1Initial = `# Extract all lines containing "ERROR" from /var/log/app.log
# and save them into /tmp/critical_errors.log
`

const challenge1TestCases = [
  {
    name: "File /tmp/critical_errors.log exists",
    type: "file_exists",
    expectedPath: "/tmp/critical_errors.log"
  },
  {
    name: "File contains payment gateway timeout error",
    type: "file_contains",
    expectedPath: "/tmp/critical_errors.log",
    expected: "Connection timeout to payment provider"
  },
  {
    name: "File contains database deadlock error",
    type: "file_contains",
    expectedPath: "/tmp/critical_errors.log",
    expected: "Deadlock detected in table orders_queue"
  }
]

const challenge1Solution = `grep ERROR /var/log/app.log > /tmp/critical_errors.log
`

const challenge2Initial = `# Count how many HTTP 500 status code requests appear in /var/log/nginx_access.log
# Output only the count number using the appropriate grep flag:
`

const challenge2TestCases = [
  {
    name: "Accurate count of HTTP 500 status occurrences",
    type: "stdout_exact",
    expected: "2"
  }
]

const challenge2Solution = `grep -c "500" /var/log/nginx_access.log
`

const quick1Initial = `# TODO: Print the header of /app/users.csv and the last line of /var/log/app.log
`
const quick1TestCases = [
  {
    "name": "CSV header was printed",
    "type": "stdout_contains",
    "expected": "id,username,email,role,status"
  },
  {
    "name": "Latest HealthCheck log line was printed",
    "type": "stdout_contains",
    "expected": "HealthCheck"
  }
]
const quick1Solution = `head -n 1 /app/users.csv
tail -n 1 /var/log/app.log
`

const quick2Initial = `# TODO: Filter /var/log/app.log for "paymentgateway" (case-insensitive)
`
const quick2TestCases = [
  {
    "name": "Found Connection timeout error",
    "type": "stdout_contains",
    "expected": "Connection timeout"
  },
  {
    "name": "Found INSUFFICIENT_FUNDS error",
    "type": "stdout_contains",
    "expected": "INSUFFICIENT_FUNDS"
  }
]
const quick2Solution = `grep -i "paymentgateway" /var/log/app.log
`

const quick3Initial = `# TODO: Save active users from /app/users.csv into /tmp/active_users.csv
`
const quick3TestCases = [
  {
    "name": "File /tmp/active_users.csv was created",
    "type": "file_exists",
    "expectedPath": "/tmp/active_users.csv"
  },
  {
    "name": "Contains elena_tester",
    "type": "file_contains",
    "expectedPath": "/tmp/active_users.csv",
    "expected": "elena_tester"
  },
  {
    "name": "Contains admin_master",
    "type": "file_contains",
    "expectedPath": "/tmp/active_users.csv",
    "expected": "admin_master"
  }
]
const quick3Solution = `grep "active" /app/users.csv > /tmp/active_users.csv
`

// linux-s2-c3
const linux_s2_c3_title = "Challenge 3: Line-Numbered Evidence for the Bug Report"
const linux_s2_c3_description = "Save every ERROR line from /var/log/app.log to /tmp/bug_evidence.txt, each prefixed with its line number in the file, then display the file."
const linux_s2_c3_hint = "grep -n ERROR /var/log/app.log > /tmp/bug_evidence.txt, then cat /tmp/bug_evidence.txt."
const linux_s2_c3_initialCode = `# Save the ERROR lines, with line numbers, to /tmp/bug_evidence.txt
# then display the file
`
const linux_s2_c3_solution = `grep -n ERROR /var/log/app.log > /tmp/bug_evidence.txt
cat /tmp/bug_evidence.txt
`
const linux_s2_c3_tests = [{"name": "The evidence file exists", "type": "file_exists", "expectedPath": "/tmp/bug_evidence.txt"}, {"name": "The timeout is on line 3", "type": "file_contains", "expected": "3:2026-10-31 10:01:02 ERROR", "expectedPath": "/tmp/bug_evidence.txt"}, {"name": "The deadlock is on line 8", "type": "file_contains", "expected": "8:2026-10-31 10:04:22 ERROR", "expectedPath": "/tmp/bug_evidence.txt"}, {"name": "The file was displayed", "type": "stdout_contains", "expected": "5:2026-10-31 10:01:12 ERROR"}]

// linux-s2-c4
const linux_s2_c4_title = "Challenge 4: What Happened at the End of the Run?"
const linux_s2_c4_description = "From the last 5 lines of /var/log/app.log, display only those that are NOT INFO, then, on a separate line, how many there are."
const linux_s2_c4_hint = "tail -n 5 /var/log/app.log | grep -v INFO shows the lines; the same command followed by | wc -l counts them."
const linux_s2_c4_initialCode = `# 1. Display the non-INFO lines among the last 5 lines of /var/log/app.log
# 2. Display how many there are
`
const linux_s2_c4_solution = `tail -n 5 /var/log/app.log | grep -v INFO
tail -n 5 /var/log/app.log | grep -v INFO | wc -l
`
const linux_s2_c4_tests = [{"name": "The INSUFFICIENT_FUNDS error appears", "type": "stdout_contains", "expected": "INSUFFICIENT_FUNDS"}, {"name": "The deadlock appears", "type": "stdout_contains", "expected": "Deadlock detected"}, {"name": "No INFO lines appear", "type": "stdout_regex", "expected": "^(?![\\s\\S]*INFO)"}, {"name": "The number shown at the end is 2", "type": "stdout_regex", "expected": "\\n\\s*2$"}]

// linux-s2-c5
const linux_s2_c5_title = "Challenge 5: Who Got a 500 on /api/v1/orders?"
const linux_s2_c5_description = "From /var/log/nginx_access.log keep only the requests with status 500 to /api/v1/orders, save them to /tmp/incident_orders.txt and display them."
const linux_s2_c5_hint = "Chain two filters: grep \" 500 \" /var/log/nginx_access.log | grep orders. The spaces around 500 avoid matches such as 5001."
const linux_s2_c5_initialCode = `# Filter the 500 requests to /api/v1/orders, save them to /tmp/incident_orders.txt
# and display the file
`
const linux_s2_c5_solution = `grep " 500 " /var/log/nginx_access.log | grep orders > /tmp/incident_orders.txt
cat /tmp/incident_orders.txt
`
const linux_s2_c5_tests = [{"name": "The incident file exists", "type": "file_exists", "expectedPath": "/tmp/incident_orders.txt"}, {"name": "It contains the IP 10.0.0.15", "type": "file_contains", "expected": "10.0.0.15", "expectedPath": "/tmp/incident_orders.txt"}, {"name": "It does not contain the payment request", "type": "stdout_regex", "expected": "^(?![\\s\\S]*payments)[\\s\\S]*orders"}, {"name": "The result was displayed", "type": "stdout_contains", "expected": "POST /api/v1/orders HTTP/1.1\" 500"}]
</script>

# **Session 2: Inspecting and Filtering Server Logs**

<CourseProgress :total="6" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/linux-for-testing/session-2-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View course handbook (PDF)</a>
  <a href="/downloads/linux-for-testing/session-2-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download session scripts (ZIP)</a>
</div>


In Session 1 you learned to find your way around a server: where the files are, how to reach them and how to move them safely. Now we open the files that matter most to a tester: the **logs**. A well-read log turns "the test failed, I don't know why" into "at 10:01:02 the payment service got a timeout from the provider, here is the exact line". That is the difference between a bug report that sits in the backlog for a week and one that gets fixed the same day.

**By the end of this session you will be able to:**

- explain which kinds of logs exist on a server and what a tester looks for in each;
- read logs of any size with `cat`, `less`, `head`, `tail` and `wc` without freezing the terminal;
- follow a log in real time with `tail -f` while the tests run;
- filter logs with `grep` and its essential options: `-i`, `-n`, `-c`, `-v`, `-w`, `-o`, `-r`, `-l`, `-A`/`-B`/`-C`, `-E`, `-F`;
- write simple regular expressions for HTTP codes, IP addresses, times, identifiers and log levels;
- recognise the nginx, application, JSON and test-report (pytest, JUnit XML) log formats and handle times and time zones correctly;
- save clean evidence (`>`, `>>`, `2>`) for bug reports without leaking secrets.

> 💡 Did you know? As in Session 1, every command was **run on real bash** (GNU Bash 5.2, GNU grep 3.11, GNU coreutils 9.4). The lab contains the LMS terminal files (`/var/log/app.log`, `/var/log/nginx_access.log`, `/app/users.csv`) plus a few richer logs, which you will also find in the source code archive: `/var/log/nginx/access.log`, `/var/log/nginx/error.log`, `/var/log/app/app.json.log` and the results of a pytest run in `~/test-results/`.

## **Chapter 1: Why Logs? The Application's Black Box 📜**

**🧠 Perspective**

In the QA Manual Masterclass you learned that a good bug report contains **evidence**: steps, expected result, actual result, screenshots. The screenshot shows *what* the user saw. The log shows *why*. In the Python and the Java/Kotlin courses you wrote tests that print messages and generate reports. Now you move to the other side: you read what the application wrote about itself.

### 1.1 What a log is

A **log** is a text file in which a program writes, line by line, what it does: requests received, successful operations, warnings, errors. Each line is usually an **event** with a time, a severity level, a source and a message.

![Fig. 1 — Anatomy of an application log line](/images/sessions/linux-for-testing/lx_s2_en/fig01_log_line_anatomy.png)

*Fig. 1 — Anatomy of an application log line:*

- **The timestamp** (`2026-10-31 10:01:02`) tells you *when*. It is the key to linking the log to the test step that failed.
- **The level** (`ERROR`) tells you *how serious*. You filter on it first.
- **The component** (`[PaymentGateway]`) tells you *who* wrote the message: which service or class.
- **The message** (`Connection timeout to payment provider…`) tells you *what* happened, often with technical details: host, port, error code, identifiers.

> 💡 Did you know? The word "log" comes from the sea. To measure a ship's speed, sailors threw a piece of wood (a *log*) tied to a knotted rope into the water and counted the knots that went past in a few seconds. That is also where the "knot" unit comes from. The result was written into the **logbook**, together with the time, the weather and the events of the day. A server log does exactly the same thing for an application.

![Photo 1 — A page from the logbook of the Dutch frigate Medea, 1786](/images/sessions/linux-for-testing/photos/lx_s2_logbook.jpg)

*Photo 1 — A page from the logbook of the Dutch frigate Medea (1786), written by Arnold Buyskes. Every line: time, position, wind, events. Source: A.A. Buyskes (Nationaal Archief, NL-HaNA 1.01.47.05), Wikimedia Commons / Nationaal Archief, public domain (https://commons.wikimedia.org/wiki/File:Page_from_the_logbook_of_the_Dutch_warship_Medea_in_1786.jpg).*

![Photo 2 — A mechanical ship's log: Walker's Excelsior III Patent Log](/images/sessions/linux-for-testing/photos/lx_s2_patent_log.jpg)

*Photo 2 — A mechanical ship's log, Walker's Excelsior III Patent Log, the descendant of the log on a rope: a rotator towed behind the ship turns a mile counter. Source: Antti Leppänen, Wikimedia Commons, CC BY 4.0 (https://commons.wikimedia.org/wiki/File:Walker%27s_Excelsior_III_Patent_Log_Huolintatalo.jpg).*

### 1.2 Which logs you find on a server

| Log type | Where you find it (Ubuntu) | What the tester looks for there |
|---|---|---|
| **Application log** | `/var/log/<app>/`, `/app/logs/`, the container output (`docker logs`) | exceptions, stack traces, business messages |
| **Web server access log** | `/var/log/nginx/access.log`, `/var/log/apache2/access.log` | every HTTP request: who, when, which URL, which response code, how big |
| **Web server error log** | `/var/log/nginx/error.log` | upstream down, timeouts, configuration errors |
| **System log** | `/var/log/syslog`, `journalctl` (systemd) | services starting/stopping, out of memory, disk full |
| **Authentication** | `/var/log/auth.log` | SSH logins, `sudo`, failed attempts |
| **Test logs** | `pytest.log`, `junit.xml`, `target/surefire-reports/`, the CI job artefacts | which test failed, with what message, how long it took |

Our lab has the most important ones:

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

### 1.3 Log levels

Almost every logging library (Log4j/Logback in Java, `logging` in Python, Winston in Node.js) uses the same levels, from the most "talkative" to the most serious:

![Fig. 2 — Log levels: what each one means and what you do as a tester](/images/sessions/linux-for-testing/lx_s2_en/fig02_log_levels.png)

*Fig. 2 — Log levels: what each one means and what you do as a tester:*

- **`TRACE` / `DEBUG`** describe internal details useful to the developer. They are usually **switched off** in production, because they generate a lot of text and may contain sensitive data.
- **`INFO`** is normal operation: "user logged in", "order created". It helps you rebuild the steps.
- **`WARN`** signals something unusual but handled: a retry, a default value used. Worth watching, especially if it repeats.
- **`ERROR`** means a failed operation. It is almost always linked to a bug or an environment problem.
- **`FATAL` / `CRITICAL`** means the application cannot continue. A restart usually follows.

#### 🕵️ The Tester's Eye: a "green" test with red logs

An automated test can pass even though the application wrote `ERROR` in the log: for example, a payment succeeded on the second attempt and the test only checked the final result. Good testers also check **the logs during the run**: "After the smoke suite, the application log contains no new `ERROR`." This simple check catches hidden retries, timeouts and swallowed exceptions before they reach users.

#### 💡 The QualiAdept Analogy: "The aircraft's black box"

After an aviation incident, investigators do not rely on what the passengers remember. They read the **black box**: a timestamped recording of every parameter and every conversation in the cockpit. The log is the application's black box. The user tells you "the payment didn't work". The log tells you at which second, in which component and with which error code.

#### 🧪 Reflection exercise

Think of an application you test (or an online shop you use). Which events would you want to find in its log after a failed payment? Write five fields that the ideal log line for this case should contain.

## **Chapter 2: Reading Files: cat, less, head, tail, wc 📖**

**🧠 Perspective**

In Session 1 you used `cat` for files a few lines long. Real logs, however, have thousands or millions of lines and can reach gigabytes. A `cat` on a 2 GB log floods your terminal and tells you nothing. In this chapter you learn to choose the right tool for the question you have: "how big is it?", "how does it start?", "what happened last?", "I want to browse it".

### 2.1 Measure first: wc and ls -lh

Before you open a log, find out how big it is. `wc` (word count) counts lines (`-l`), words (`-w`) and bytes (`-c`):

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

A few dozen lines can be read directly. For tens of thousands of lines you need `less`, `head`, `tail` and, above all, `grep` (Chapter 4).

### 2.2 cat: the whole file, at once

`cat` (concatenate) prints the entire content. With `-n` it numbers the lines, which is very useful when you want to say in a report "see line 3":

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

`cat` can also glue several files together, hence its name. For a rotated log (see section 2.6), you use it to read yesterday and today in order:

```console
qa-tester@linux-sandbox:~$ cat /var/log/app/app.log.1 /var/log/app.log | head -n 5
2026-12-04 17:59:58 INFO [Scheduler] Nightly regression started job=regression-1204
2026-12-04 18:12:41 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
2026-12-04 18:30:02 INFO [Scheduler] Nightly regression finished job=regression-1204 passed=47 failed=1
2026-10-31 10:00:01 INFO [AuthService] User 101 login successful from 192.168.1.50
2026-10-31 10:00:15 INFO [OrderService] Order 5001 created by user 101 status=PENDING
```

### 2.3 less: browsing big files

`less` opens the file **page by page** and does not load it all into memory, so it is just as fast on 2 KB as on 2 GB. It is an interactive command, so we cannot run it in the lab, but you will use it every day:

```console
qa-tester@linux-sandbox:~$ less /var/log/nginx/access.log
qa-tester@linux-sandbox:~$ less +G /var/log/app.log
qa-tester@linux-sandbox:~$ less -N /var/log/app.log
```

| Key in less | What it does |
|---|---|
| `Space` / `b` | one page down / up |
| `↓` `↑` or `j` `k` | one line down / up |
| `g` / `G` | start / end of the file |
| `/ERROR` | searches forward for "ERROR"; `n` = next match, `N` = previous |
| `?timeout` | searches backwards |
| `&ERROR` | shows **only** the lines containing "ERROR" (filter) |
| `-N` (or `less -N`) | toggles line numbers |
| `F` | follows the file in real time, like `tail -f`; `Ctrl+C` stops following |
| `q` | quit |

#### 💡 The QualiAdept Analogy: "The book and the reader"

`cat` is like photocopying a whole book to read its last chapter. `less` is the reader who opens the book at the right page, jumps to the index and looks for a word, without taking the whole book off the shelf. For big logs, always open them with `less`, not with `cat`.

### 2.4 head: the beginning of the file

`head` prints the first lines (10 by default). With `-n N` you choose how many. It is perfect for the header of a CSV or for the first events after the application starts:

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

`head -c 60` prints the first 60 **bytes**, useful for quickly seeing the format of a file with very long lines (JSON, for example).

### 2.5 tail: the end of the file

`tail` prints the last lines. Logs grow at the end, so **the last lines are the newest events**. It is the first thing you do after a failed test:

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

- **`tail -n 3`** prints the last 3 lines.
- **`tail -n +8`** prints **from line 8 to the end**, with the `+` sign in front. It is useful to skip a header: `tail -n +2 users.csv` gives the data without the title line.

By combining `head` and `tail` through a pipe (`|`, covered in Session 3) you can extract an exact range of lines:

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

#### ⌨️ QualiAdept Terminal: Mini-Lab linux-s2-q1 – The header and the last event

**Scenario:** you want to confirm the format of the users file and see the last event in the application log. **Task:** print the first line of `/app/users.csv` and the last line of `/var/log/app.log`. **What the platform checks:** that the output contains `id,username,email,role,status` and `HealthCheck`.

```console
qa-tester@linux-sandbox:~$ head -n 1 /app/users.csv
id,username,email,role,status
qa-tester@linux-sandbox:~$ tail -n 1 /var/log/app.log
2026-10-31 10:05:00 INFO [HealthCheck] System health status=UP memory=42% cpu=18%
```

### 2.6 Log rotation: where old logs go

Logs do not grow forever. A program called **logrotate** "rotates" them periodically (usually daily): the current file becomes `app.log.1`, yesterday's becomes `app.log.2.gz` (compressed), and the application starts a new `app.log`. After a few days or weeks, the oldest ones are deleted.

![Fig. 3 — How logrotate rotates logs: app.log → app.log.1 → app.log.2.gz](/images/sessions/linux-for-testing/lx_s2_en/fig03_log_rotation.png)

*Fig. 3 — How logrotate rotates logs:*

- **`app.log`** is the current file, the one the application writes to now.
- **`app.log.1`** holds the previous period, uncompressed.
- **`app.log.2.gz`, `app.log.3.gz`…** are older periods, compressed. You read them with `zcat`, `zless` or `zgrep`, without unpacking them.
- **The tester's trap:** an error from last night's nightly regression run is **no longer** in `app.log`, but in `app.log.1`.

```console
qa-tester@linux-sandbox:~$ ls -l /var/log/app/
total 8
-rw-r--r-- 1 qa-tester qa-tester 1952 Dec  5 10:06 app.json.log
-rw-r--r-- 1 qa-tester qa-tester  295 Dec  5 10:06 app.log.1
qa-tester@linux-sandbox:~$ grep ERROR /var/log/app/app.log.1
2026-12-04 18:12:41 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
```

#### 🕵️ The Tester's Eye: "I can't find the error in the log"

When a colleague reports an error "from yesterday" and you cannot find it, check three things before closing the ticket as "cannot reproduce": (1) the rotated files (`ls -l /var/log/app/`), (2) the **time zone** (the log may be in UTC while your colleague gives you local time, see Chapter 6) and (3) the **server**: behind a load balancer there are several instances, and their request may have landed on another one.

#### 🧪 Reflection exercise

You have a 3 GB log and you need to find out (a) what a line looks like, (b) the last 20 events, (c) whether the word "OutOfMemory" appears. Which command do you choose for each question, and why do you **not** choose `cat`?


---

### ⚡ Hands-On Mini-Lab: CSV Header & Latest Log Event (`head` + `tail`)

<LinuxTerminal
  challenge-id="linux-s2-q1"
  title="Mini-Lab: Quick Inspection with head & tail"
  description="Print the first line (header) of /app/users.csv using head -n 1 and the last line of /var/log/app.log using tail -n 1."
  :initial-code="quick1Initial"
  :test-cases="quick1TestCases"
  :solution="quick1Solution"
  hint="head -n 1 /app/users.csv followed by tail -n 1 /var/log/app.log"
/>

---

## **Chapter 3: tail -f – the Log in Real Time, During the Tests ⏱️**

**🧠 Perspective**

So far you have read logs "after the fact". The most powerful technique of a system tester, however, is to watch the log **while** the test runs: you press the "Pay" button in the browser (or start the automated suite) and, in the same second, you see what the server writes. The link between action and effect becomes obvious.

![Photo 3 — Real-time monitoring at NASA JPL, right after the Artemis II launch](/images/sessions/linux-for-testing/photos/lx_s2_dsn_monitoring.jpg)

*Photo 3 — Blanca Renteria, Artemis Deep Space Network operations chief, monitors data in real time at the Jet Propulsion Laboratory on 1 April 2026. The same principle, on a small scale: tail -f on the server log while the test runs. Source: NASA/JPL-Caltech, Wikimedia Commons / NASA JPL, public domain (https://commons.wikimedia.org/wiki/File:Watching_Over_the_Deep_Space_Network_Before_Artemis_II_Signal_Acquisition.jpg).*

### 3.1 tail -f: following a growing file

`tail -f` (*follow*) prints the last lines and then **stays open**, printing every new line as the application writes it. You stop following with `Ctrl+C`.

To see the effect in the lab, we start a "server" in the background (`&`) that writes one event per second, and `timeout 4` stops `tail -f` automatically after 4 seconds, as you would with `Ctrl+C`:

```console
qa-tester@linux-sandbox:/tmp$ echo "2026-12-05 10:00:00 INFO [Demo] server started" > /tmp/live.log
qa-tester@linux-sandbox:/tmp$ ( for i in 1 2 3; do sleep 1; echo "2026-12-05 10:00:0$i INFO [Demo] request $i processed" >> /tmp/live.log; done ) &
qa-tester@linux-sandbox:/tmp$ timeout 4 tail -f /tmp/live.log
2026-12-05 10:00:00 INFO [Demo] server started
2026-12-05 10:00:01 INFO [Demo] request 1 processed
2026-12-05 10:00:02 INFO [Demo] request 2 processed
2026-12-05 10:00:03 INFO [Demo] request 3 processed
qa-tester@linux-sandbox:/tmp$ echo "tail -f stopped, exit code: $?"
tail -f stopped, exit code: 124
```

Code `124` is how `timeout` tells you "I stopped the command". In your interactive terminal you will not have `timeout`: you will press `Ctrl+C`.

### 3.2 The "two windows" workflow

![Fig. 4 — The two-window workflow: the test on one side, tail -f on the other](/images/sessions/linux-for-testing/lx_s2_en/fig04_two_windows.png)

*Fig. 4 — The two-window workflow: the test on one side, tail -f on the other:*

- **Window 1 (left):** you run the test: `pytest tests/api/test_payments.py`, a Playwright scenario or a manual click in the browser.
- **Window 2 (right):** on the server, `tail -f /var/log/app/app.log`, optionally filtered with `grep`.
- **The start marker:** before the test you write an easy-to-recognise line into the log (or note the exact time with `date`), so you know where "your run" starts.
- **The correlation:** every `ERROR` that appears in window 2 during the test becomes evidence for the report, with the exact time.

### 3.3 Useful variants: -n, -F, several files, live filtering

| Command | What it does | When you use it |
|---|---|---|
| `tail -n 0 -f app.log` | shows nothing from the past, only new events | you only want what happens from now on |
| `tail -F app.log` | like `-f`, but **reopens** the file if it is rotated or recreated | long sessions, across a log rotation |
| `tail -f access.log error.log` | follows several files, with a `==> name <==` header | you correlate the HTTP request with the error |
| `tail -f app.log \| grep --line-buffered ERROR` | shows only the errors, live | very "chatty" logs |
| `less +F app.log` | follows like `tail -f`, but `Ctrl+C` leaves you in `less` to search | you want to stop and search backwards |

Following two files at once looks like this (run on real bash, with a background writer):

```console
qa-tester@linux-sandbox:/tmp$ echo "GET /health 200" > /tmp/access.log
qa-tester@linux-sandbox:/tmp$ echo "server started" > /tmp/error.log
qa-tester@linux-sandbox:/tmp$ ( sleep 1; echo "POST /api/v1/payments 500" >> /tmp/access.log; sleep 1; echo "upstream timed out (110: Connection timed out)" >> /tmp/error.log ) &
qa-tester@linux-sandbox:/tmp$ timeout 3 tail -f /tmp/access.log /tmp/error.log
==> /tmp/access.log <==
GET /health 200

==> /tmp/error.log <==
server started

==> /tmp/access.log <==
POST /api/v1/payments 500

==> /tmp/error.log <==
upstream timed out (110: Connection timed out)
```

> 💡 Did you know? Without `--line-buffered`, a `grep` in a pipe with `tail -f` may "hold" results in memory and print them only in blocks of a few kilobytes. If you feel your live filter "shows nothing", add `--line-buffered`. On servers with systemd, the equivalent for service logs is `journalctl -u service-name -f`.

#### 🕵️ The Tester's Eye: mark the start of your test

On a shared staging server the log receives events from all your colleagues and all the jobs. To know which lines are yours, note the start time (`date '+%F %T'`) right before the test and use a unique identifier in the test: a user `qa_run_4821`, a header `X-Request-ID: qa-4821` or a special product name. Then `grep qa-4821` gives you exactly the story of your test.

#### 🧪 Reflection exercise

You run a checkout UI test that takes 40 seconds, and during that time the application log receives 3,000 lines from other users. Describe, in three steps, how you would isolate the lines that belong to your test. What information would you put into the test to make this easy?

## **Chapter 4: grep – Searching in Logs 🔍**

**🧠 Perspective**

`grep` is probably the command a tester uses most on a server. The name comes from a command of the `ed` editor, `g/re/p`: **g**lobal, **r**egular **e**xpression, **p**rint, meaning "print every line that matches a pattern". Ken Thompson wrote `grep` at Bell Labs in the early 1970s as a separate program. And the idea has stayed the same for 50 years: you give a pattern, you get only the relevant lines.

![Photo 4 — Brian Kernighan interviews Ken Thompson at VCF East, 2019](/images/sessions/linux-for-testing/photos/lx_s2_kernighan_thompson.jpg)

*Photo 4 — Brian Kernighan interviews Ken Thompson, the author of grep, at the Vintage Computer Festival East, May 2019. Source: A.C.Diller, Wikimedia Commons, CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Brian_Kernighan_and_Ken_Thompson.jpg).*

### 4.1 The basic form

```text
grep [options] PATTERN [file...]
```

![Fig. 5 — How grep filters: all lines go in, only the matching ones come out](/images/sessions/linux-for-testing/lx_s2_en/fig05_grep_filter.png)

*Fig. 5 — How grep filters: all lines go in, only the matching ones come out:*

- **The input** is the file (or the output of another command, through a pipe).
- **The pattern** is a text or a regular expression (Chapter 5). Put it in quotes so the shell does not interpret it.
- **The output** contains only the matching lines, unchanged and in their order.
- **The exit code** says whether anything was found: `0` = yes, `1` = no, `2` = error (for example, the file does not exist). Test scripts rely on it.

```console
qa-tester@linux-sandbox:~$ grep "ERROR" /var/log/app.log
2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
2026-10-31 10:01:12 ERROR [PaymentGateway] Transaction declined: INSUFFICIENT_FUNDS user=101 code=PAY_ERR_04
2026-10-31 10:04:22 ERROR [DatabasePool] Deadlock detected in table orders_queue on thread pool worker-3
qa-tester@linux-sandbox:~$ grep "ERROR" /var/log/does_not_exist.log
grep: /var/log/does_not_exist.log: No such file or directory
qa-tester@linux-sandbox:~$ grep "OutOfMemory" /var/log/app.log
qa-tester@linux-sandbox:~$ echo "exit code: $?"
exit code: 1
```

### 4.2 The essential options

| Option | What it does | Typical tester example |
|---|---|---|
| `-i` | ignores upper/lower case | `grep -i "error"` finds ERROR, Error, error |
| `-n` | prints the line number | "see line 5 of app.log" in the report |
| `-c` | counts the matching lines, does not print them | how many 500 errors were there? |
| `-v` | inverts: the lines that do **not** match | hides the noise (`-v "GET /health"`) |
| `-w` | matches **whole words** only | `-w 500` no longer finds `5001` |
| `-o` | prints only the matching part, not the whole line | extracts only the error codes |
| `-E` | extended regular expressions (`+`, `?`, `\|`, `{n}`, `( )`) | `-E "ERROR\|WARN"` |
| `-F` | the pattern is fixed text, not a regex | searches `[PaymentGateway]` or `a.b.c` literally |
| `-r` / `-R` | searches recursively in all files of a directory | `grep -r "timeout" /var/log` |
| `-l` / `-L` | prints only the names of files that do (not) contain the pattern | which logs contain the trace_id? |
| `-h` / `-H` | hides / shows the file name on every line | when you search several files |
| `-A N` / `-B N` / `-C N` | shows N lines **after** / **before** / **around** the match | the context of an exception |
| `-m N` | stops after N matches | "show me the first error" |
| `-q` | prints nothing, only the exit code | `if grep -q ERROR …` in scripts |

### 4.3 -i, -n, -c: the three you will use every day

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

#### ⌨️ QualiAdept Terminal: Mini-Lab linux-s2-q2 – Every problem of the payment gateway

**Scenario:** the payment tests fail intermittently and you suspect the `PaymentGateway` component. **Task:** print every line of `/var/log/app.log` that contains "paymentgateway", regardless of case. **What the platform checks:** that the output contains `Connection timeout` and `INSUFFICIENT_FUNDS`.

```console
qa-tester@linux-sandbox:~$ grep -i "paymentgateway" /var/log/app.log
2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
2026-10-31 10:01:12 ERROR [PaymentGateway] Transaction declined: INSUFFICIENT_FUNDS user=101 code=PAY_ERR_04
```

### 4.4 -v and -w: noise and whole words

Access logs are full of monitoring requests (`/health`), static files and images. `-v` removes them:

```console
qa-tester@linux-sandbox:~$ grep -c "" /var/log/nginx/access.log
30
qa-tester@linux-sandbox:~$ grep -v "GET /health" /var/log/nginx/access.log | grep -v "/static/" | wc -l
25
```

`grep -c ""` counts all lines, because the empty pattern matches any line. Of 30 requests, 25 remain after removing the health checks and the static files.

Now a classic trap. You want to count the **500** errors in the full access log:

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

- The first `grep` reports **5** lines, but there are only **2** real 500 errors: "500" also appears in `?limit=500` in a URL, in the `500`-byte size of a logo and in `/api/v1/orders/5001`.
- The second command shows you exactly the "false" lines.
- **`'" 500 '`** looks for the code **in its position**: after the quotes that close the request, between spaces. It is the most precise variant.
- **`-w`** helps (it no longer matches `5001`), but it is not enough here: the result is 4, because `limit=500` and the size `500` are still whole words.

![Fig. 6 — The "500" trap: what grep -c 500 really counts](/images/sessions/linux-for-testing/lx_s2_en/fig11_false_positives.png)

*Fig. 6 — The "500" trap: what grep -c 500 really counts:*

- **Green:** the two real 500 errors, with the code in its position, after the quoted request.
- **Red:** three "false" lines: a 500-byte size, a `limit=500` parameter and the order ID `5001`.
- **`-w`** only removes `5001`. Only the positioned pattern `'" 500 '` gives the correct number.

In the LMS application log, the same trap looks like this:

```console
qa-tester@linux-sandbox:~$ grep "500" /var/log/app.log
2026-10-31 10:00:15 INFO [OrderService] Order 5001 created by user 101 status=PENDING
2026-10-31 10:01:05 WARN [OrderService] Payment retry 1 initiated for order 5001
qa-tester@linux-sandbox:~$ grep -w "500" /var/log/app.log
qa-tester@linux-sandbox:~$ echo "exit code: $?"
exit code: 1
```

`Order 5001` contains "500", but it is not a 500 error. With `-w` we find nothing (exit code 1). **The tester's rule: a number is evidence only after you have seen the lines you counted.**

### 4.5 -o, -E, -F: extraction, alternatives, literal text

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

The last two lines show why `-F` exists. Without it, `[PaymentGateway]` is a **character class** in regex ("any one of the letters P, a, y, m…"), so it matches almost every line. With `-F`, the brackets are searched literally.

### 4.6 Context: -A, -B, -C

An error often needs context: what happened **before** (the request that triggered it) and **after** (the retry, the stack trace).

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

Notice the format with `-n`: the matching line has `:` after the number (`3:`), while context lines have `-` (`4-`). Separate context groups are divided by a `--` line.

### 4.7 Several files and directories: -r, -l, -h, --include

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

`-r` answers the question "in which log does this appear?" when you do not know where the application writes. `-l` gives you only the list of files, and `--include` restricts the search to one file type.

### 4.8 grep in scripts: -q and the exit code

A CI step can "fail" automatically if the log contains new errors. `-q` prints nothing, it only sets the exit code:

```console
qa-tester@linux-sandbox:~$ if grep -q "ERROR" /var/log/app.log; then echo "ERROR found: marking the run as suspicious"; fi
ERROR found: marking the run as suspicious
qa-tester@linux-sandbox:~$ if grep -q "FATAL" /var/log/app.log; then echo "FATAL"; else echo "No FATAL, carrying on"; fi
No FATAL, carrying on
```

#### 💡 The QualiAdept Analogy: "The gold panner's sieve"

A gold panner does not pick up every pebble in the river. He puts the sand in a sieve and lets the water wash away everything that is not gold. `grep` is the sieve: millions of lines go through it, only the shiny ones stay. The options are the mesh of the sieve: `-w` makes it finer, `-v` turns the sieve over, `-C` keeps a little sand around the nugget, so you can see where it was found.

#### 🧪 Reflection exercise

A colleague tells you: "I ran `grep -c 404 access.log` and got 12 404 errors, so we have 12 broken links." Which questions do you ask before accepting the number? Which command would you run to check?


---

### ⚡ Hands-On Mini-Lab: Case-Insensitive Payment Filtering (`grep -i`)

<LinuxTerminal
  challenge-id="linux-s2-q2"
  title="Mini-Lab: Case-Insensitive Search in app.log"
  description="Find all lines in /var/log/app.log mentioning &quot;paymentgateway&quot; regardless of letter casing (-i)."
  :initial-code="quick2Initial"
  :test-cases="quick2TestCases"
  :solution="quick2Solution"
  hint="grep -i &quot;paymentgateway&quot; /var/log/app.log"
/>

---

## **Chapter 5: Basic Regular Expressions for Testers 🧩**

**🧠 Perspective**

In the Python course you met regular expressions through the `re` module, and in the Java/Kotlin course through `Regex` and `Pattern`. The same ideas work in `grep`, with one important difference: `grep` has two dialects, **basic** (the default) and **extended** (`grep -E`). As a tester you do not need complicated expressions. You need ten symbols, used correctly, and the habit of checking what the pattern catches.

### 5.1 The ten symbols

![Fig. 7 — The tester's regex cheat sheet (grep -E)](/images/sessions/linux-for-testing/lx_s2_en/fig06_regex_cheatsheet.png)

*Fig. 7 — The tester's regex cheat sheet (grep -E):*

- **`.`** means any (single) character. For a literal dot you write `\.`.
- **`*`**, **`+`**, **`?`** mean "zero or more times", "one or more times" and "optional" (for the character or group in front).
- **`[0-9]`**, **`[A-Z]`**, **`[^ ]`** are classes: a digit, a capital letter, anything except a space.
- **`^`** and **`$`** mean the start and the end of the line.
- **`{3}`**, **`{1,3}`** mean exactly 3 repetitions, and between 1 and 3.
- **`A|B`** and **`( )`** mean alternation and grouping.
- **`\b`** marks a word boundary (GNU grep), similar to `-w` but only for part of the pattern.

| You want to find | Pattern (`grep -E`) |
|---|---|
| a 5xx HTTP code in the access log | `'" 5[0-9]{2} '` |
| any 4xx or 5xx code | `'" [45][0-9]{2} '` |
| an IPv4 address at the start of the line | `'^[0-9]{1,3}(\.[0-9]{1,3}){3}'` |
| a time between 10:01 and 10:04 | `'10:0[1-4]:'` |
| a line starting with an ISO date | `'^2026-12-0[45]'` |
| a severity level | `' (ERROR\|FATAL) '` |
| a user identifier | `'user=[0-9]+'` |
| a business error code | `'code=[A-Z_]+[0-9]*'` |
| an e-mail address (roughly) | `'[[:alnum:]._-]+@[[:alnum:].-]+'` |

### 5.2 Examples on the real logs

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

The third command already uses a pipeline (`sort | uniq -c`), which we cover in Session 3. The result tells you how many requests each IP made. Notice `10.0.0.15`, the k6 load generator, with the most errors.

### 5.3 Basic vs extended: why -E matters

In basic mode (without `-E`), `+`, `?`, `|`, `{` and `(` are ordinary characters. To become operators they must be preceded by `\`. The simplest approach is to **always use `-E`** when the pattern has operators:

```console
qa-tester@linux-sandbox:~$ grep -c "ERROR|WARN" /var/log/app.log
0
qa-tester@linux-sandbox:~$ grep -c "ERROR\|WARN" /var/log/app.log
4
qa-tester@linux-sandbox:~$ grep -c -E "ERROR|WARN" /var/log/app.log
4
```

The first command looks for the literal text "ERROR|WARN" and finds nothing. The second uses the basic syntax, with a backslash. The third is the recommended form.

#### 🕵️ The Tester's Eye: test the pattern on positive and negative examples

A regular expression is a small piece of code and it needs tests. Before relying on a pattern in a report or a CI script, check it on **a line that must be caught** and **a line that must not be caught**: `grep -E '" 5[0-9]{2} '` must find `" 500 89` and `" 503 190`, but not `200 500 "https…` (the size of the logo). Exactly like boundary-value testing in the QA Manual Masterclass.

```console
qa-tester@linux-sandbox:~$ printf '%s\n' '"POST /pay HTTP/1.1" 500 89' '"GET /logo.png HTTP/1.1" 200 500' '"POST /orders HTTP/1.1" 503 190' > /tmp/probe.txt
qa-tester@linux-sandbox:~$ grep -n -E '" 5[0-9]{2} ' /tmp/probe.txt
1:"POST /pay HTTP/1.1" 500 89
3:"POST /orders HTTP/1.1" 503 190
```

#### 🧪 Reflection exercise

Write a pattern that finds in the access log only the `POST` requests that ended with a 5xx code. Check it on the log and explain why `grep POST | grep 5` would not have been enough.

## **Chapter 6: Log Formats and Timestamps 🕰️**

**🧠 Perspective**

Every program writes its log in its own way. Once you recognise the format, you know which field you are looking for and where it is. In this chapter we read four formats you will certainly meet (nginx, application log, JSON, test reports) and solve the most common source of confusion: **time**.

### 6.1 The nginx access log ("combined" format)

![Fig. 8 — Anatomy of an nginx access log line](/images/sessions/linux-for-testing/lx_s2_en/fig07_nginx_combined.png)

*Fig. 8 — Anatomy of an nginx access log line:*

- **`192.168.1.88`** is the client's IP address (or the proxy in front of the server).
- **`[05/Dec/2026:10:01:02 +0200]`** is the time, with the **time zone** (`+0200` = Romanian winter time).
- **`"POST /api/v1/payments HTTP/1.1"`** is the request: method, path, protocol.
- **`500`** is the HTTP status code: `2xx` success, `3xx` redirection, `4xx` client error, `5xx` server error.
- **`89`** is the response size in bytes. A very small error response is often a generic page.
- **`"-"`** is the *referer* (where the user came from), and the last field is the *user agent*. That is where you see whether the request came from Playwright, from k6 or from a real browser.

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

> 💡 Did you know? Code **499** does not exist in the HTTP standard. It is an nginx-specific code meaning "the client closed the connection before the response". In UI tests you see it often when a Playwright test finishes (or times out) before the server answers. Codes **502** and **503** mean that nginx did not get a valid answer from the application behind it. You find the cause in `error.log`.

```console
qa-tester@linux-sandbox:~$ cat /var/log/nginx/error.log
2026/12/05 10:01:02 [error] 31#31: *812 upstream prematurely closed connection while reading response header from upstream, client: 192.168.1.88, server: shop.staging.local, request: "POST /api/v1/payments HTTP/1.1", upstream: "http://10.0.0.40:8080/api/v1/payments"
2026/12/05 10:01:05 [error] 31#31: *815 connect() failed (111: Connection refused) while connecting to upstream, client: 192.168.1.88, server: shop.staging.local, request: "POST /api/v1/payments HTTP/1.1", upstream: "http://10.0.0.40:8080/api/v1/payments"
2026/12/05 10:02:03 [warn] 31#31: *840 an upstream response is buffered to a temporary file /var/cache/nginx/proxy_temp/1/00/0000000001 while reading upstream
2026/12/05 10:02:03 [error] 31#31: *841 no live upstreams while connecting to upstream, client: 10.0.0.15, server: shop.staging.local, request: "POST /api/v1/orders HTTP/1.1"
```

### 6.2 The application log: text vs JSON

The LMS log (`/var/log/app.log`) is a **text log**: easy for humans to read, but every team formats it differently. More and more applications write **structured logs** in **JSON**, one object per line (*JSON Lines*). They are harder to read with the naked eye, but every field has a fixed name:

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

- **`grep` works on JSON too**, as long as you search for the exact text (`"level":"ERROR"`, without spaces, as it is written in the file).
- **`trace_id`** links all the events of a single request across several services: order `c0d4e2` went through `orders`, then failed twice in `payment`. For a tester, it is the red thread of the bug report.
- **For complex JSON** you use `jq` (Session 3), which understands the structure, not just the text.

#### 🕵️ The Tester's Eye: logs can contain secrets

Look at the `DEBUG` line in `app.json.log`: it contains an `Authorization: Bearer …` header. An access token written to a log can be read by anyone with access to the logs (colleagues, suppliers, an attacker who got into the log server). When you find something like this, **report it as a security bug**, do not copy it into the ticket and do not paste it into an AI assistant.

```console
qa-tester@linux-sandbox:~$ grep -c -i -E 'authorization|bearer|password|passwd|secret|token' /var/log/app/app.json.log
1
```

### 6.3 Test reports: pytest and JUnit XML

Automated tests produce logs too. The two formats you will read most are the text output of `pytest` and the **JUnit XML** report, which Jenkins, GitLab, GitHub Actions and almost every CI tool understand:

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

- **`tail -n 3`** gives you the summary: 2 failed, 9 passed, 1 skipped.
- **Lines starting with `E `** are pytest's explanations for each failed assertion: `assert 500 == 201`.
- **In JUnit XML**, each test is a `<testcase>` element, and the failed ones contain `<failure>`. With `grep -B 1` you take the line before the failure, that is, the test name.
- **Connect the two worlds:** the test `test_pay_order` got a 500 at 10:01:02. In the same second, the access log has `POST /api/v1/payments 500`, and `error.log` says `upstream prematurely closed connection`. That is a complete investigation, in three commands.

![Fig. 9 — The investigation thread: from failed test to cause](/images/sessions/linux-for-testing/lx_s2_en/fig12_investigation_thread.png)

*Fig. 9 — The investigation thread: from failed test to cause:*

- **pytest.log and junit.xml** tell you *what* failed and with which message.
- **access.log** tells you *when* and *where*: the exact time and the HTTP request.
- **error.log** (the proxy) and **app.json.log** (the application) tell you *why*. The link is the same second (mind UTC) and the same `trace_id`.

### 6.4 Time, time zones and the epoch

The most common confusion in investigations: **the time in the log is not your time**. In the lab files, the same event (the failed payment) appears twice:

- in `access.log`: `[05/Dec/2026:10:01:02 +0200]`, the server's local time, with the offset from UTC;
- in `app.json.log`: `"ts":"2026-12-05T08:01:02.331Z"`, the time in **UTC**. `Z` comes from "Zulu", the military name for UTC.

![Fig. 10 — The same event, three representations of time](/images/sessions/linux-for-testing/lx_s2_en/fig08_time_formats.png)

*Fig. 10 — The same event, three representations of time:*

- **Local time with offset** (`10:01:02 +0200`) is exact, because the offset is written explicitly.
- **UTC in ISO 8601 format** (`2026-12-05T08:01:02Z`) is the recommended standard for logs and sorts correctly as text.
- **The epoch** (`1796457662`) is the number of seconds since 1 January 1970 UTC. You meet it in JSON, databases and metrics.
- **The tester's rule:** in the bug report write the time **with the time zone** or in UTC, never just "at 10:01".

The `date` command converts between them:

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

The last line is a famous date: **13 September 2020, 12:26:40 UTC**, the moment the epoch reached 1,600,000,000. The time-recognition regular expressions of some log tools (the best-known case: the `datetime.xml` file in Splunk) no longer recognised epoch times after this moment (see the Bonus Chapter).

### 6.5 Filtering by time window

With the formats above, a time window becomes a text pattern. The most common case: "what happened between 10:01 and 10:04?"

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

Watch out for the last line: in JSON the window "10:01–10:02, Romanian time" becomes **08:01–08:02 UTC**. If you had searched for `T10:0`, you would have found nothing and concluded, wrongly, that there were no errors.

#### 💡 The QualiAdept Analogy: "Witnesses in different time zones"

Three witnesses to the same accident, calling from Bucharest, London and New York, will say "at 10", "at 8" and "at 3". They are all right. If the investigator does not ask "at what time, by which clock?", he thinks there were three accidents. Logs are your witnesses: always ask them for the time zone.

#### 🧪 Reflection exercise

A colleague in London reports: "The payment failed at 08:01". Your server writes the nginx log in Romanian time, and the application writes in UTC. Which time do you look for in each of the two logs? Write the two `grep` commands.

## **Chapter 7: Saving Evidence for Bug Reports 🧾**

**🧠 Perspective**

A good investigation is worth nothing if the evidence disappears with tomorrow's log rotation. In the QA Manual Masterclass you learned what a bug report contains. Here you learn to **extract** from the server exactly the relevant lines, into a clean file, with context, that you attach to the ticket. The basic tool is redirection.

### 7.1 > and >>: write or append

![Fig. 11 — Redirections: > overwrites, >> appends, 2> separates errors](/images/sessions/linux-for-testing/lx_s2_en/fig09_redirection.png)

*Fig. 11 — Redirections: > overwrites, >> appends, 2> separates errors:*

- **`command > file`** sends the output to the file and **empties** the file first. If the file does not exist, it creates it.
- **`command >> file`** **appends** to the end of the file, without deleting what was there.
- **`command 2> errors.txt`** sends the error messages (*stderr*) separately; otherwise they would only appear on screen.
- **`command > all.txt 2>&1`** puts both the output and the errors into the same file (the order matters: first `>`, then `2>&1`).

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

The third `>` **overwrote** the file: the `WARN` line appended with `>>` is gone. It is the most common way evidence gets lost.

```console
qa-tester@linux-sandbox:/tmp$ grep "timeout" /var/log/app.log /var/log/missing.log > found.txt 2> errors.txt
qa-tester@linux-sandbox:/tmp$ cat found.txt
/var/log/app.log:2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
qa-tester@linux-sandbox:/tmp$ cat errors.txt
grep: /var/log/missing.log: No such file or directory
qa-tester@linux-sandbox:/tmp$ grep "timeout" /var/log/app.log /var/log/missing.log > all.txt 2>&1
qa-tester@linux-sandbox:/tmp$ cat all.txt
/var/log/app.log:2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
grep: /var/log/missing.log: No such file or directory
```

#### ⌨️ QualiAdept Terminal: Mini-Lab linux-s2-q3 – Export the active users

**Scenario:** for a regression test you need only the active accounts. **Task:** save to `/tmp/active_users.csv` every line of `/app/users.csv` that contains the word `active`. **What the platform checks:** that the file exists and contains `elena_tester` and `admin_master`.

```console
qa-tester@linux-sandbox:~$ grep "active" /app/users.csv > /tmp/active_users.csv
qa-tester@linux-sandbox:~$ cat /tmp/active_users.csv
1,admin_master,admin@qualiadept.ro,admin,active
2,elena_tester,elena@qa.ro,qa_engineer,active
3,dan_dev,dan@dev.ro,developer,active
```

Notice that the header (`id,username,…,status`) does not appear, because it does not contain "active", and `test_guest` (status `disabled`) is excluded. If you need the header for an import, add it first: `head -n 1 /app/users.csv > file` and then `grep … >> file`.

### 7.2 A good evidence file: context + extract + clean-up

A log extract thrown into a ticket without context loses half its value. A good **evidence file** says: from which server, at what time it was extracted, with which command, and only then contains the lines. Here is a model, which you will also find in the archive (`scripts/collect_evidence.sh`):

```console
qa-tester@linux-sandbox:/tmp$ EV=/tmp/BUG-4821_evidence.txt
qa-tester@linux-sandbox:/tmp$ echo "# BUG-4821 – POST /api/v1/payments → 500" > "$EV"
qa-tester@linux-sandbox:/tmp$ echo "# server: $(hostname) | extracted at: $(date -u '+%F %T UTC') | by: $(whoami)" >> "$EV"
qa-tester@linux-sandbox:/tmp$ echo "# command: grep -n -C 1 'payments' /var/log/nginx/access.log" >> "$EV"
qa-tester@linux-sandbox:/tmp$ grep -n -C 1 "payments" /var/log/nginx/access.log >> "$EV"
qa-tester@linux-sandbox:/tmp$ echo "# command: grep -n 'payments' /var/log/nginx/error.log" >> "$EV"
qa-tester@linux-sandbox:/tmp$ grep -n "payments" /var/log/nginx/error.log >> "$EV"
qa-tester@linux-sandbox:/tmp$ wc -l "$EV"
13 /tmp/BUG-4821_evidence.txt
qa-tester@linux-sandbox:/tmp$ head -n 6 "$EV"
# BUG-4821 – POST /api/v1/payments → 500
# server: 0190c5ab95bc | extracted at: 2026-12-05 13:57:41 UTC | by: qa-tester
# command: grep -n -C 1 'payments' /var/log/nginx/access.log
12-192.168.1.88 - - [05/Dec/2026:10:00:30 +0200] "POST /api/v1/orders HTTP/1.1" 201 320 "-" "Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/131.0 Playwright"
13:192.168.1.88 - - [05/Dec/2026:10:01:02 +0200] "POST /api/v1/payments HTTP/1.1" 500 89 "-" "Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/131.0 Playwright"
14:192.168.1.88 - - [05/Dec/2026:10:01:05 +0200] "POST /api/v1/payments HTTP/1.1" 502 157 "-" "Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/131.0 Playwright"
```

### 7.3 Do not export secrets

Before you attach an extract, check that it does not contain tokens, passwords, customer e-mail addresses or card numbers. Two simple techniques:

```console
qa-tester@linux-sandbox:/tmp$ grep '"service":"cart"' /var/log/app/app.json.log > /tmp/cart_evidence.log
qa-tester@linux-sandbox:/tmp$ grep -c -i "bearer" /tmp/cart_evidence.log
1
qa-tester@linux-sandbox:/tmp$ grep -v -i "bearer" /var/log/app/app.json.log | grep -c ""
11
qa-tester@linux-sandbox:/tmp$ sed -E 's/Bearer [A-Za-z0-9._-]+/Bearer ***REDACTED***/' /tmp/cart_evidence.log
{"ts":"2026-12-05T08:03:15.455Z","level":"DEBUG","service":"cart","trace_id":"f20a3d","user_id":101,"msg":"request headers","headers":{"Authorization":"Bearer ***REDACTED***"}}
```

- **`grep -v`** removes the sensitive lines completely, if you do not need them.
- **`sed`** (Session 3) replaces only the secret and keeps the rest of the line, which is more useful as evidence.

#### 🕵️ The Tester's Eye: evidence must be reproducible

Write in the report the **command** you used to get the extract, not just the result. A developer who runs the same command on the same server must see the same lines. And if the log rotates in the meantime, your evidence file (saved with `cp -p` or as an extract) remains the only source. Attach it to the ticket the same day.

#### 🧪 Reflection exercise

You found the payment error in three places: the access log, the error log and the application's JSON log. Design the structure of the evidence file you would attach to the ticket: which sections does it have, in which order, and what do you remove before attaching it?


---

### ⚡ Hands-On Mini-Lab: Exporting Active Users with Redirection (`grep` + `>`)

<LinuxTerminal
  challenge-id="linux-s2-q3"
  title="Mini-Lab: Export Active Users to /tmp/active_users.csv"
  description="Extract only lines containing &quot;active&quot; from /app/users.csv and redirect the output to /tmp/active_users.csv."
  :initial-code="quick3Initial"
  :test-cases="quick3TestCases"
  :solution="quick3Solution"
  hint="grep &quot;active&quot; /app/users.csv > /tmp/active_users.csv"
/>

---

## **Chapter 8: The QualiAdept Decision Matrix 🧭**

**🧠 Perspective**

The matrix turns the commands of this session into investigation reflexes. Every time you open a log, ask yourself the question in the first column and choose the command in the second.

| Your question | Recommended command | Why this one | The trap to avoid |
|---|---|---|---|
| How big is the log? | `ls -lh`, `wc -l` | you know whether you can read it or must filter it | `cat` on a 2 GB file |
| What does the format look like? | `head -n 3`, `head -c 200` | you see the structure without loading everything | assuming the format without seeing it |
| What happened last? | `tail -n 50` | new events are at the end | searching from the beginning |
| I want to browse and search | `less`, then `/text`, `n`, `&filter` | fast on any size | `cat … \| more` on huge files |
| What does the server write while I test? | `tail -f` (or `tail -F`) | direct link action → effect | forgetting about log rotation (`-F`) |
| Where does an error appear? | `grep -n "text" file` | the exact line, quotable in the report | counting without seeing the lines |
| How many errors are there? | `grep -c`, with a precise pattern (`'" 500 '`) | a number for the report | the false number from `grep 500` |
| Without the noise | `grep -v "GET /health"` | you remove monitoring and static files | accidentally hiding important lines |
| Unknown capitalisation | `grep -i` | catches ERROR, Error, error | missing an "Error" written differently |
| The context of an exception | `grep -C 3`, `-A`, `-B` | you see cause and effect | a single line out of context |
| I don't know which file it is in | `grep -r -l "text" /var/log` | the list of relevant files | opening them one by one |
| Pattern with alternatives or repetition | `grep -E 'A\|B'`, `[0-9]{3}` | clear syntax, no backslashes | `grep "A\|B"` forgotten without `-E` |
| I'm searching for text with `[ ] . *` | `grep -F "[PaymentGateway]"` | the characters are literal | `[...]` interpreted as a character class |
| A time window | `grep -E '10:0[1-4]:'` | a text filter on the time | the time zone: UTC vs local time |
| I'm saving the evidence | `grep … > BUG-123.txt`, then `>>` | an attachable, reproducible file | a second `>` that wipes the first extract |
| Does the extract contain secrets? | `grep -c -i "bearer\|password"`, `sed` to mask | you protect the data | tokens pasted into a ticket or an AI chat |

#### 🕵️ The Tester's Eye: the question first, then the command

A beginner tester opens the log and "looks through it". An experienced tester first phrases the question ("was there any 5xx error on `/payments` between 10:00 and 10:05, Romanian time?") and only then writes the command that answers exactly that. The matrix above is a list of good questions.

## **Chapter 9: 🛡️ The Tester's Eye & AI Guardrails**

**🧠 Perspective**

AI assistants are excellent at explaining an error message or proposing a regular expression. But log investigation brings two specific risks: **the wrong pattern** that looks right (and gives you a false number) and **sensitive data** that you paste into the conversation. In Session 1 you learned the 5-step protocol for commands. Here we apply it to regex and logs.

### 9.1 Three AI suggestions and their problems

The answers are **reconstructed** from common patterns, not quoted from a specific product:

**Suggestion 1:** *"To count server errors, run `grep -c 5 access.log`."*

- It catches any line containing the digit 5: times (`10:05`), sizes, IDs, IPs. On our log it would count almost every line.
- **The correct version:** `grep -c -E '" 5[0-9]{2} ' access.log`, then check the lines without `-c`.

**Suggestion 2:** *"For errors, use `grep -i error`."*

- On the JSON log it also catches `"msg":"…error…"` at `INFO` level, and on a text log it catches `ErrorBoundary rendered` or `errors=0`. On the other hand, it misses `FATAL`, `CRITICAL` and `Exception`.
- **The better version:** filter on the **level field**: `grep -E ' (ERROR|FATAL) '` on text and `grep -E '"level":"(ERROR|FATAL)"'` on JSON.

**Suggestion 3:** *"Paste the last 500 lines of the log here and I'll tell you what the problem is."*

- Logs contain tokens, e-mail addresses, customer IDs, internal IP addresses. Pasting them into an external service may break company policy and GDPR.
- **The prudent version:** extract only the relevant lines, **mask** the sensitive data (Chapter 7.3) and check the company's policy on approved AI tools.

### 9.2 How to check a pattern proposed by AI

![Fig. 12 — Checking an AI-proposed regex pattern in 4 steps](/images/sessions/linux-for-testing/lx_s2_en/fig10_ai_regex_check.png)

*Fig. 12 — Checking an AI-proposed regex pattern in 4 steps:*

- **1. Read it.** Can you explain every symbol? `.` means "any character", not "dot".
- **2. Run it without `-c`.** Look at the lines it caught, not just the number.
- **3. Run the inverse.** `grep -v` with the same pattern: do the remaining lines contain something that should have been caught?
- **4. Test it on boundary examples.** A small file with lines that must be caught and lines that must not (section 5.3).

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

`grep -c 5` "finds" 30 lines out of 30, while the precise pattern finds 5. On the JSON log, `-i error` gives 4, the same as the level filter, but only by luck: in another log the two numbers would differ. A tester does not rely on luck.

#### 🕵️ The Tester's Eye: a number without lines is not evidence

If an AI assistant (or a colleague) gives you a number, "there were 37 errors", always ask: **which command** and **which lines**? A bug report with "37 errors" that turn out to be 2 errors and 35 irrelevant lines lowers your credibility for every report that follows.

#### 🧪 Reflection exercise

Ask an AI assistant for a `grep` pattern for "all slow or failed requests from Playwright". Apply the 4 steps to the answer, using `/var/log/nginx/access.log`. What did you change in the pattern and why?

## **Chapter 10: 💻 Interactive Terminal Challenges**

The challenges below are **exactly** the ones in the LMS interactive terminal (the `LinuxTerminal` component), with the same identifiers, the same starter code and the same tests. The platform runs your whole script in a fresh terminal, started from the file system described in the previous chapters, and then checks the tests. You already solved the mini-labs `linux-s2-q1`, `linux-s2-q2`, `linux-s2-q3` during the chapters. The full solutions are in the Appendix.

<LinuxTerminal
  challenge-id="linux-s2-c1"
  title="Challenge 1: Extracting & Saving Critical Errors"
  description="Filter ERROR lines from app.log and generate the critical_errors.log report file in /tmp."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Run: grep ERROR /var/log/app.log > /tmp/critical_errors.log"
/>

---

<LinuxTerminal
  challenge-id="linux-s2-c2"
  title="Challenge 2: Counting HTTP 500 Incidents"
  description="Count occurrences of HTTP status 500 directly in the web server access log."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="Use the -c flag with grep: grep -c '500' /var/log/nginx_access.log"
/>

---

### More challenges

---

### Challenge 3: Line-Numbered Evidence for the Bug Report

**Scenario:** The developer asks you "exactly where in the log" each error appears. The line numbers from grep -n let them jump straight to the context.

**Difficulty:** easy · **Concepts:** grep -n · redirection > · bug report evidence  
**Material:** Session 2 – chapter “💻 Interactive Terminal Challenges”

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

### Challenge 4: What Happened at the End of the Run?

**Scenario:** The suite failed in its last minutes. You don't care about routine messages, only about what went wrong towards the end.

**Difficulty:** medium · **Concepts:** tail -n · grep -v · pipe | · wc -l  
**Material:** Session 2 – chapter “💻 Interactive Terminal Challenges”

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

### Challenge 5: Who Got a 500 on /api/v1/orders?

**Scenario:** The backend team wants to know which IP sent the request that returned 500 when creating the order, so they can reproduce it with the same data.

**Difficulty:** medium · **Concepts:** grep in a pipe · double filtering · nginx log  
**Material:** Session 2 – chapter “💻 Interactive Terminal Challenges”

<LinuxTerminal
  challenge-id="linux-s2-c5"
  :title="linux_s2_c5_title"
  :description="linux_s2_c5_description"
  :initial-code="linux_s2_c5_initialCode"
  :test-cases="linux_s2_c5_tests"
  :solution="linux_s2_c5_solution"
  :hint="linux_s2_c5_hint"
/>

## **Chapter 11: Recap & Practical Mission 🎯**

**🧠 Perspective**

You can now open any log on a server and get, in a few commands, from "something doesn't work" to the exact line, with the exact time, saved in an evidence file. The card below summarises the session, and the practical mission simulates a real investigation, from a failed test to a ticket.

### 11.1 The pocket card

| Command | What it does | Example |
|---|---|---|
| `wc -l file` | counts lines | `wc -l /var/log/app.log` |
| `cat -n file` | prints everything, with line numbers | `cat -n /var/log/app.log` |
| `less file` | browses (`/` search, `G` end, `F` follow, `q` quit) | `less +G app.log` |
| `head -n N` | the first N lines | `head -n 1 /app/users.csv` |
| `tail -n N`, `tail -n +N` | the last N lines / from line N | `tail -n 1 app.log`, `tail -n +2 users.csv` |
| `tail -f`, `tail -F` | follows in real time | `tail -f /var/log/app.log` |
| `grep PATTERN file` | the matching lines | `grep ERROR app.log` |
| `grep -i -n -c -v -w` | case, numbers, count, invert, whole word | `grep -c -w 500` |
| `grep -E`, `grep -F` | extended regex / literal text | `grep -E 'ERROR\|WARN'` |
| `grep -o` | only the matching part | `grep -o 'user=[0-9]+'` (with `-E`) |
| `grep -A/-B/-C N` | context | `grep -C 2 Deadlock` |
| `grep -r -l` | recursive / file names only | `grep -r -l timeout /var/log` |
| `grep -q` | exit code only (0/1/2) | `if grep -q ERROR app.log; then …` |
| `> file`, `>> file` | save / append | `grep ERROR app.log > /tmp/err.log` |
| `2> file`, `> file 2>&1` | errors separately / together | `cmd > all.txt 2>&1` |
| `date -u -d … +%s`, `date -d @N` | time and epoch conversions | `date -u -d @1600000000` |

### 11.2 Practical mission: "From failed test to ticket"

Last night's run reported `test_pay_order` as failed (`assert 500 == 201`). You work in the lab (or in the LMS terminal, on the logs available there) and you must hand over a complete evidence file.

1. **The run summary.** Print the last 3 lines of `~/test-results/pytest.log` and every line starting with `FAILED`.
2. **The failed test in JUnit.** Find in `junit.xml` the failure message for `test_pay_order`.
3. **The HTTP request.** Find in `/var/log/nginx/access.log` every `POST /api/v1/payments` request and its response code.
4. **The real number of 5xx errors** in the access log, with a precise pattern. Check the lines too, not just the number.
5. **The cause in nginx.** What does `error.log` say in the same second as the first 500?
6. **The full story from the application.** Find the `trace_id` of the payment error in `app.json.log` and print every event with that `trace_id`. Convert the time of the first event from UTC to Romanian time.
7. **The evidence file.** Build `/tmp/BUG-4821_evidence.txt` with a header (server, UTC time, user) and with the sections from steps 1–6, each preceded by the command used.
8. **The clean-up.** Check whether the file contains `Bearer` or `password` and mask anything you find.

**Success criteria:** every claim in the file is backed by a command written above the result, the number of 5xx errors is correct (5), the time zone is stated explicitly and there are no secrets in the file. The reference solution is in the Appendix and in the source code archive (`solutions/mission_s2.sh`).

## **Bonus Chapter: When Logs Said Too Much, or Lied 📜**

**🧠 Perspective**

Logs are evidence, but they are also data. They can contain what they should not, be read by those who should not, and be misinterpreted by the tools that process them. The three incidents below are publicly documented, and each one carries a direct lesson for the way a tester reads and protects logs.

### B.1 Twitter: passwords written in plain text to an internal log (May 2018)

**What happened.** On 3 May 2018 Twitter announced that it had discovered a bug that stored **users' passwords unmasked in an internal log**. Normally the password was processed by a hashing algorithm (bcrypt) before being stored. The bug, however, wrote it to the log **before** that step. The company said it had found no indication of misuse, but it asked all its users to change their password, on Twitter and on any other service where they used it.

**The response.** The bug was fixed, the log deleted, and Twitter explained the cause publicly. The incident became a classic example of the rule "never log sensitive data, not even temporarily".

**The lesson for the tester.**

- Logs are a **data output channel**, just like an API. They must be tested for data leaks.
- A simple automated test: after a login scenario with a unique password (for example `QaPass#4821!`), `grep -r "QaPass#4821" /var/log` must return **exit code 1** (nothing found).
- **The test that would have caught it:** exactly this one, run in the pipeline on the staging environment after every release of the authentication service.

### B.2 Splunk "Y2K20": two-digit years and the 1.6-billion epoch (2020)

**What happened.** Splunk, one of the most widely used log analysis platforms, automatically recognises the time of every event using regular expressions in the `datetime.xml` file. In November 2019 the company announced a problem: unpatched versions accepted two-digit years only up to `19`. From **1 January 2020**, events with dates such as `05/12/20` would get the wrong time. Moreover, from **13 September 2020 at 12:26:39 UTC**, the same instances would no longer recognise times written as an **epoch** (seconds since 1970), because the epoch was passing 1,600,000,000.

**The response.** Splunk published patches, an app that temporarily replaced the file and validation instructions, with the warning that data indexed with wrong times cannot be corrected afterwards, only re-indexed.

**The lesson for the tester.**

- A misinterpreted time means events "moved" to another day, searches that no longer find them and data deleted too early by the retention policy. Your investigation depends on those times.
- **Calendar dates are boundary-value test data:** 31 December / 1 January, 29 February, the daylight-saving change, the 1,600,000,000 threshold and, further ahead, 2038 (the 32-bit epoch problem).
- **The test that would have caught it:** a set of test events with future times (2020, 2038), sent through the log pipeline and checked at the end: "does the event show up in the search at the correct time?".

### B.3 Microsoft: 250 million support records exposed (December 2019)

**What happened.** On 29 December 2019 security researcher **Bob Diachenko** (Comparitech) discovered five Elasticsearch servers, publicly reachable without a password, that held about **250 million** records from Microsoft's customer support system, collected between 2005 and 2019. Most of the personal data had been automatically anonymised, but some records contained e-mail and IP addresses in clear text. The servers had been indexed by a search engine for exposed devices on 28 December.

**The response.** Microsoft secured the servers on 30 December, one day after the notification. In January 2020 the company explained that a change to its network security rules, made in early December, was misconfigured and had exposed the data.

**The lesson for the tester.**

- A log database (Elasticsearch, OpenSearch, Splunk, Loki) is **still a database**, with the same security requirements: authentication, restricted network, masking of personal data.
- Automatic anonymisation is not perfect: e-mails written in an unexpected format slipped through the filter. That is a typical **testing-with-unusual-data** problem.
- **The test that would have caught it:** an infrastructure test, after every network change, that tries to reach the log servers from outside the internal network and expects a refusal, plus a masking test with unusual e-mail formats.

#### 🧪 Reflection exercise

Choose one of the incidents and write a complete test case (preconditions, steps, expected result) using the commands of this session (`grep -r`, `grep -c`, `date`). At which pipeline stage would you run it?

## **Appendix: Solutions and Explanations ✅**

### A.1 Mini-Lab linux-s2-q1 – The header and the last event

```bash
head -n 1 /app/users.csv
tail -n 1 /var/log/app.log
```

`head -n 1` prints the CSV header (`id,username,email,role,status`), and `tail -n 1` prints the last event, the `HealthCheck` one. The platform looks for both texts in the output.

### A.2 Mini-Lab linux-s2-q2 – Every problem of the payment gateway

```bash
grep -i "paymentgateway" /var/log/app.log
```

Without `-i`, the lower-case pattern would not find `PaymentGateway`. The platform checks that the output contains `Connection timeout` and `INSUFFICIENT_FUNDS`.

### A.3 Mini-Lab linux-s2-q3 – Export the active users

```bash
grep "active" /app/users.csv > /tmp/active_users.csv
```

The file contains the three active accounts. The platform checks that the file exists and contains `elena_tester` and `admin_master`.

### A.4 The interactive challenges – solutions

#### linux-s2-c1 – Extracting & Saving Critical Errors

```bash
grep ERROR /var/log/app.log > /tmp/critical_errors.log
```

**Why it passes the tests:**

- **File /tmp/critical_errors.log exists** – `file_exists`: the path exists `/tmp/critical_errors.log`
- **File contains payment gateway timeout error** – `file_contains`: the file `/tmp/critical_errors.log` contains `Connection timeout to payment provider`
- **File contains database deadlock error** – `file_contains`: the file `/tmp/critical_errors.log` contains `Deadlock detected in table orders_queue`

#### linux-s2-c2 – Counting HTTP 500 Incidents

```bash
grep -c "500" /var/log/nginx_access.log
```

**Why it passes the tests:**

- **Accurate count of HTTP 500 status occurrences** – `stdout_exact`: the output is exactly `2`

#### linux-s2-c3 – Line-Numbered Evidence for the Bug Report

```bash
grep -n ERROR /var/log/app.log > /tmp/bug_evidence.txt
cat /tmp/bug_evidence.txt
```

**Why it passes the tests:**

- **The evidence file exists** – `file_exists`: the path exists `/tmp/bug_evidence.txt`
- **The timeout is on line 3** – `file_contains`: the file `/tmp/bug_evidence.txt` contains `3:2026-10-31 10:01:02 ERROR`
- **The deadlock is on line 8** – `file_contains`: the file `/tmp/bug_evidence.txt` contains `8:2026-10-31 10:04:22 ERROR`
- **The file was displayed** – `stdout_contains`: the output contains `5:2026-10-31 10:01:12 ERROR`

#### linux-s2-c4 – What Happened at the End of the Run?

```bash
tail -n 5 /var/log/app.log | grep -v INFO
tail -n 5 /var/log/app.log | grep -v INFO | wc -l
```

**Why it passes the tests:**

- **The INSUFFICIENT_FUNDS error appears** – `stdout_contains`: the output contains `INSUFFICIENT_FUNDS`
- **The deadlock appears** – `stdout_contains`: the output contains `Deadlock detected`
- **No INFO lines appear** – `stdout_regex`: the output matches the regex `^(?![\s\S]*INFO)`
- **The number shown at the end is 2** – `stdout_regex`: the output matches the regex `\n\s*2$`

#### linux-s2-c5 – Who Got a 500 on /api/v1/orders?

```bash
grep " 500 " /var/log/nginx_access.log | grep orders > /tmp/incident_orders.txt
cat /tmp/incident_orders.txt
```

**Why it passes the tests:**

- **The incident file exists** – `file_exists`: the path exists `/tmp/incident_orders.txt`
- **It contains the IP 10.0.0.15** – `file_contains`: the file `/tmp/incident_orders.txt` contains `10.0.0.15`
- **It does not contain the payment request** – `stdout_regex`: the output matches the regex `^(?![\s\S]*payments)[\s\S]*orders`
- **The result was displayed** – `stdout_contains`: the output contains `POST /api/v1/orders HTTP/1.1" 500`

### A.5 The reflection exercises (suggested answers)

- **Chapter 2:** (a) `head -n 3` or `head -c 300`, (b) `tail -n 20`, (c) `grep -c "OutOfMemory"` or `grep -m 1 -n`. `cat` would send 3 GB to the screen and block the terminal for minutes.
- **Chapter 4:** "Which lines did you count?" `grep -c 404` also catches IDs, sizes or times containing "404". The check: `grep 404 access.log | grep -v '" 404 '` (the false lines), then `grep -c '" 404 '`. And: are there 12 **different** links, or the same link requested 12 times?
- **Chapter 5:** `grep -E '"POST [^"]*" 5[0-9]{2} '`. `grep POST | grep 5` catches any digit 5 on the line (times, sizes).
- **Chapter 6:** London in winter is UTC+0, so 08:01 London = 08:01 UTC = 10:01 in Romania. In nginx you look for `05/Dec/2026:10:01:`, and in JSON for `"ts":"2026-12-05T08:01:`.

### A.6 The practical mission – reference solution

```bash
# 1–2. The run summary and the JUnit failure
tail -n 3 ~/test-results/pytest.log
grep "^FAILED" ~/test-results/pytest.log
grep -A 1 'name="test_pay_order"' ~/test-results/junit.xml
# 3–4. The payment requests and the real 5xx errors
grep "POST /api/v1/payments" /var/log/nginx/access.log
grep -E '" 5[0-9]{2} ' /var/log/nginx/access.log
grep -c -E '" 5[0-9]{2} ' /var/log/nginx/access.log          # 5
# 5. The cause in nginx, at 10:01:02
grep "10:01:02" /var/log/nginx/error.log
# 6. The full story from the application (UTC → Romanian time)
grep '"service":"payment"' /var/log/app/app.json.log | grep '"level":"ERROR"' | head -n 1
grep '"trace_id":"c0d4e2"' /var/log/app/app.json.log
TZ=Europe/Bucharest date -d "2026-12-05T08:01:02Z" '+%F %T %Z'
# 7. The evidence file
EV=/tmp/BUG-4821_evidence.txt
echo "# BUG-4821 | server: $(hostname) | $(date -u '+%F %T UTC') | $(whoami)" > "$EV"
echo "# grep -E '\" 5[0-9]{2} ' /var/log/nginx/access.log" >> "$EV"
grep -E '" 5[0-9]{2} ' /var/log/nginx/access.log >> "$EV"
echo "# grep 10:01:02 /var/log/nginx/error.log" >> "$EV"
grep "10:01:02" /var/log/nginx/error.log >> "$EV"
echo "# grep trace_id c0d4e2 /var/log/app/app.json.log" >> "$EV"
grep '"trace_id":"c0d4e2"' /var/log/app/app.json.log >> "$EV"
# 8. The secrets check
grep -c -i -E "bearer|password" "$EV"                           # 0 = clean
```
