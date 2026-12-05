---
title: "Session 3: Pipelines, Redirection & Advanced Filtering"
description: "Pipelines, stdin/stdout/stderr redirection, cut, awk, sed, sort, uniq, tee, and xargs for test log analysis, with 6 interactive terminal challenges."
---

<script setup>
// linux-s3-c1
const linux_s3_c1_title = "Challenge 1: The Error Report – stdout and stderr Kept Apart"
const linux_s3_c1_description = "Create /tmp/report.txt with the heading ERROR REPORT, append the ERROR lines from /var/log/app.log and their count. Then try to read /var/log/payments.log (it does not exist) sending the error to /tmp/report_errors.txt. Finally print how many lines the report has."
const linux_s3_c1_hint = "> creates/overwrites, >> appends, 2> sends only stderr: cat /var/log/payments.log 2> /tmp/report_errors.txt. Count with wc -l < /tmp/report.txt."
const linux_s3_c1_initialCode = `# 1. Heading: ERROR REPORT (overwrite /tmp/report.txt)
# 2. Append the ERROR lines from /var/log/app.log
# 3. Append the number of errors
# 4. cat /var/log/payments.log – the error (stderr) goes to /tmp/report_errors.txt
# 5. Print how many lines /tmp/report.txt has
`
const linux_s3_c1_solution = `echo ERROR REPORT > /tmp/report.txt
grep ERROR /var/log/app.log >> /tmp/report.txt
grep -c ERROR /var/log/app.log >> /tmp/report.txt
cat /var/log/payments.log 2> /tmp/report_errors.txt
wc -l < /tmp/report.txt
`
const linux_s3_c1_tests = [{"name": "The heading is in the report", "type": "file_contains", "expected": "ERROR REPORT", "expectedPath": "/tmp/report.txt"}, {"name": "The report contains the deadlock", "type": "file_contains", "expected": "Deadlock detected", "expectedPath": "/tmp/report.txt"}, {"name": "cat’s error is in report_errors.txt", "type": "file_contains", "expected": "No such file or directory", "expectedPath": "/tmp/report_errors.txt"}, {"name": "The report has 5 lines", "type": "stdout_exact", "expected": "5"}]

// linux-s3-c2
const linux_s3_c2_title = "Challenge 2: Active Users for the Login Test"
const linux_s3_c2_description = "From /app/users.csv extract only the usernames (column 2) of the users whose status is active and save them, one per line, to /tmp/active_users.txt. Then print how many there are."
const linux_s3_c2_hint = "grep \",active$\" /app/users.csv | cut -d, -f2 > /tmp/active_users.txt, then wc -l < /tmp/active_users.txt."
const linux_s3_c2_initialCode = `# Format: id,username,email,role,status
# 1. Keep the lines with status active and only column 2 -> /tmp/active_users.txt
# 2. Print how many usernames you saved
`
const linux_s3_c2_solution = `grep ",active$" /app/users.csv | cut -d, -f2 > /tmp/active_users.txt
wc -l < /tmp/active_users.txt
`
const linux_s3_c2_tests = [{"name": "The file contains exactly the 3 active users", "type": "file_regex", "expected": "^admin_master\\nelena_tester\\ndan_dev\\n$", "expectedPath": "/tmp/active_users.txt"}, {"name": "There are 3 active accounts", "type": "stdout_exact", "expected": "3"}]

// linux-s3-c3
const linux_s3_c3_title = "Challenge 3: The HTTP Status Code Distribution"
const linux_s3_c3_description = "Using awk, extract the HTTP status (field 9) from /var/log/nginx_access.log and print how many times each status appears, most frequent first."
const linux_s3_c3_hint = "awk '{print $9}' file | sort | uniq -c | sort -rn – uniq only counts ADJACENT identical lines, that is why you sort first."
const linux_s3_c3_initialCode = `# Print: <count> <HTTP status>, sorted by count, descending
# Hint: field 9 of the log line is the HTTP status
`
const linux_s3_c3_solution = `awk '{print $9}' /var/log/nginx_access.log | sort | uniq -c | sort -rn
`
const linux_s3_c3_tests = [{"name": "First line: 4 requests with 200", "type": "stdout_regex", "expected": "^\\s*4 200"}, {"name": "2 requests with 500", "type": "stdout_regex", "expected": "\\b2 500\\b"}, {"name": "1 request with 201", "type": "stdout_regex", "expected": "\\b1 201\\b"}]

// linux-s3-c4
const linux_s3_c4_title = "Challenge 4: How Big Was the 500 Incident?"
const linux_s3_c4_description = "With a single awk command count the requests with status 500 in /var/log/nginx_access.log and add up their bytes (field 10). Print exactly: 2 errors 500, 191 bytes."
const linux_s3_c4_hint = "awk '$9 == 500 {n++; b += $10} END {print n \" errors 500, \" b \" bytes\"}' /var/log/nginx_access.log"
const linux_s3_c4_initialCode = `# Condition: $9 == 500; accumulate n++ and b += $10; print in the END block
awk '{print $9, $10}' /var/log/nginx_access.log
`
const linux_s3_c4_solution = `awk '$9 == 500 {n++; b += $10} END {print n " errors 500, " b " bytes"}' /var/log/nginx_access.log
`
const linux_s3_c4_tests = [{"name": "The exact summary", "type": "stdout_exact", "expected": "2 errors 500, 191 bytes"}]

// linux-s3-c5
const linux_s3_c5_title = "Challenge 5: The Service With the Most Errors"
const linux_s3_c5_description = "From the ERROR lines of /var/log/app.log extract the service name (field 4, without the square brackets), count errors per service, sort descending and save the ranking with tee to /tmp/top_errors.txt. On screen print only the first place."
const linux_s3_c5_hint = "grep ERROR ... | awk '{print $4}' | tr -d '[]' | sort | uniq -c | sort -rn | tee /tmp/top_errors.txt | head -n 1"
const linux_s3_c5_initialCode = `# Steps: grep ERROR -> awk field 4 -> tr -d '[]' -> sort -> uniq -c -> sort -rn -> tee /tmp/top_errors.txt -> head -n 1
grep ERROR /var/log/app.log
`
const linux_s3_c5_solution = `grep ERROR /var/log/app.log | awk '{print $4}' | tr -d '[]' | sort | uniq -c | sort -rn | tee /tmp/top_errors.txt | head -n 1
`
const linux_s3_c5_tests = [{"name": "On screen: PaymentGateway with 2 errors", "type": "stdout_regex", "expected": "^\\s*2 PaymentGateway$"}, {"name": "The full ranking contains DatabasePool", "type": "file_regex", "expected": "1 DatabasePool", "expectedPath": "/tmp/top_errors.txt"}, {"name": "No square brackets in the ranking", "type": "file_regex", "expected": "^[^\\[\\]]+$", "expectedPath": "/tmp/top_errors.txt"}]

// linux-s3-c6
const linux_s3_c6_title = "Challenge 6: CSV Test Data for the Role Test"
const linux_s3_c6_description = "Generate /tmp/active_roles.csv with the header username,role followed by the username,role pairs of the active users in /app/users.csv (without the original header). Then print the file."
const linux_s3_c6_hint = "awk -F, 'BEGIN {print \"username,role\"} NR>1 && $5 == \"active\" {print $2 \",\" $4}' /app/users.csv > /tmp/active_roles.csv"
const linux_s3_c6_initialCode = `# -F, = comma separator; NR>1 skips the header; $5 = status, $2 = username, $4 = role
# Write the result to /tmp/active_roles.csv, then print it with cat
`
const linux_s3_c6_solution = `awk -F, 'BEGIN {print "username,role"} NR>1 && $5 == "active" {print $2 "," $4}' /app/users.csv > /tmp/active_roles.csv
cat /tmp/active_roles.csv
`
const linux_s3_c6_tests = [{"name": "The new header is on the first line", "type": "file_regex", "expected": "^username,role\\n", "expectedPath": "/tmp/active_roles.csv"}, {"name": "elena_tester has the qa_engineer role", "type": "file_contains", "expected": "elena_tester,qa_engineer", "expectedPath": "/tmp/active_roles.csv"}, {"name": "The disabled account test_guest is missing", "type": "file_regex", "expected": "^(?![\\s\\S]*test_guest)", "expectedPath": "/tmp/active_roles.csv"}, {"name": "The file has 4 lines", "type": "file_regex", "expected": "^([^\\n]*\\n){4}$", "expectedPath": "/tmp/active_roles.csv"}]
</script>

# **Session 3: Pipelines, Redirection & Advanced Filtering**

<CourseProgress :total="6" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/linux-for-testing/session-3-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View course handbook (PDF)</a>
  <a href="/downloads/linux-for-testing/session-3-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download session scripts (ZIP)</a>
</div>


In Session 2 you learned to read and search: `cat`, `less`, `head`, `tail`, `grep`. You found the line with the error. In this session you go one step further: you **connect commands to each other** to turn a raw log or a CSV of test results into a **report** you can drop into a ticket, a sprint-review e-mail or a CI artifact. This is the moment the terminal stops being just a magnifying glass and becomes a small data factory.

**By the end of this session you will be able to:**

- explain the Unix philosophy ("small programs that do one thing well, connected through text") and why it is so useful to testers;
- recognise the three standard streams of every process: **stdin (0)**, **stdout (1)** and **stderr (2)**, and read the exit status `$?`;
- send results where you need them with `>`, `>>`, `<`, `2>`, `2>&1`, `&>` and `/dev/null`, and save and watch at the same time with `tee`;
- build pipelines with `grep`, `sort`, `uniq -c`, `wc -l`, `head` and `tail` that answer precise questions ("which endpoint fails most often?");
- extract columns with `cut -d -f` and compute with `awk` (`-F`, `$1`, `$NF`, `NR`, `END`, `printf`);
- transform text with `sed` (replacement, line extraction, masking personal data) and turn lists into actions with `xargs`;
- combine everything into a **test report** generated automatically from a log and a results CSV;
- review a one-liner suggested by an AI assistant with a critical eye before running it on a server.

> 💡 Did you know? Every command in this session was **run on real bash** (GNU Bash 5.2.21, GNU coreutils, GNU sed 4.9, mawk 1.3.4) inside a lab root directory that reproduces exactly the files of the LMS terminal (`/var/log/app.log`, `/var/log/nginx_access.log`, `/app/users.csv`, `/app/config.json`) plus three new, richer files: `/var/log/api_access.log` (40 API requests), `/app/test_results.csv` (15 test results) and the script `/app/run_tests.sh`. The outputs you see are the real ones. All the files are in the session's source archive, in the `data/` folder.

## **Chapter 1: The Unix philosophy: small programs, connected through text 🧩**

**🧠 Perspective**

In Python for Test Automation you wrote small functions, each with a single responsibility, and then combined them. In Java vs. Kotlin you saw the same principle in streams: `filter`, `map`, `sorted`, `count`, chained together. The Unix command line had this idea 40 years earlier. Every command does one thing, and the **vertical bar `|`** is the operator that connects them. Once you understand the idea, you will read a Bash pipeline as easily as a chain of streams.

### 1.1 The problem: a 40-line log is easy, a 40,000-line one is not

Let's start from a situation you will live through often. The backend team has deployed a new version to staging. The automated API tests passed "almost" all. The Product Owner asks: **"How many users were affected by this morning's server errors?"**

In Session 2 you would have opened the log with `less` and searched with `/status=5`. For 40 lines that works. But the log of a real service has tens of thousands of lines per hour. You need a one-number answer, obtained in seconds, that you can reproduce at any time. Here is what the answer looks like in the terminal:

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

Three commands, three answers: the log has 40 requests, 6 of them received a `5xx` code, and four users were affected. The last command is a **pipeline**: `grep` picks the lines with errors, the second `grep -o` extracts only the `user=...` part, and `sort -u` sorts them and keeps each name only once. By the end of the session you will be able to write such pipelines yourself and understand every character in them.

### 1.2 Doug McIlroy and the "garden hose"

On 11 October 1964, **Doug McIlroy**, head of the computing research department at **Bell Labs**, wrote an internal memo containing a sentence that became famous: programs should be coupled "like garden hose", screwing in another segment when you need to massage the data in another way. At the time, nobody knew how to build such a thing.

The idea waited almost nine years. In 1973 McIlroy persuaded **Ken Thompson** to add the mechanism to Unix. Thompson implemented the `pipe()` system call and changed the shell, according to McIlroy's recollection, in a single night. The next morning, the researchers in the lab started combining existing programs in ways their authors had never imagined. The first versions used a different syntax, but very soon the symbol you still use today was adopted: the vertical bar `|`.

![Photo 1 — Doug McIlroy, the inventor of Unix pipes](/images/sessions/linux-for-testing/photos/lx_s3_mcilroy.jpg)

*Photo 1 — Doug McIlroy, who proposed pipes and brought them into Unix in 1973. Source: Denise Panyik-Dale, Wikimedia Commons, licence CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Douglas_McIlroy.jpeg).*

![Photo 2 — A garden hose: McIlroy's metaphor for coupled programs](/images/sessions/linux-for-testing/photos/lx_s3_hose.jpg)

*Photo 2 — A garden hose: in McIlroy's 1964 memo, programs were meant to be coupled like the segments of a hose. Source: Shixart1985, Wikimedia Commons, licence CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Garden_watering_hose_lying_on_grassy_lawn.jpg).*

> 💡 Did you know? Many of the commands you use in this session were written at Bell Labs within the same few years: `grep` (Ken Thompson, 1973), `sed` (Lee McMahon, 1973–1974), `sort` and `uniq` (in the first Unix versions), and `awk` in 1977 (Alfred **A**ho, Peter **W**einberger and Brian **K**ernighan, hence the name). They are more than 45 years old and run today on every CI runner.

### 1.3 The three rules

Peter H. Salus, a historian of Unix, summarised McIlroy's philosophy in three sentences (in the book *A Quarter Century of UNIX*, 1994):

1. **Write programs that do one thing and do it well.**
2. **Write programs to work together.**
3. **Write programs to handle text streams, because that is a universal interface.**

![Fig. 1 — The Unix philosophy: small tools, joined by text streams](/images/sessions/linux-for-testing/lx_s3_en/fig01_unix_philosophy.png)

*Fig. 1 — The Unix philosophy: small tools, joined by text streams:*

- Every tool receives text as input and produces text as output. `grep` **filters** lines, `cut` and `awk` **extract** columns, `sort` **orders**, `uniq -c` **counts** repetitions, `head` **limits** the result.
- The bar `|` connects the output of one tool to the input of the next. No tool needs to know who comes before or after it.
- The final result can go to the screen, to a file (`>`) or to both (`tee`).
- **Conclusion:** you don't look for "the command that builds the report". You build the report from small pieces you already know.

### 1.4 Why this philosophy is so useful to a tester

Almost everything produced by the system you test is **text organised in lines**:

| Source | Example line | The question you ask |
|---|---|---|
| application log | `2026-10-31 10:04:22 ERROR [DatabasePool] Deadlock detected...` | how many errors, of what kind, at what time? |
| access log (nginx, API) | `... user=ana_qa method=POST path=/api/v1/payments status=503 ms=3003` | which endpoint fails, whom does it affect, how slow is it? |
| test results (CSV) | `T005,regression,checkout_card_declined,FAILED,2875,ana_qa` | how many failed, whose are they, which is the slowest? |
| runner output | `[RUN] T009 post_payment_500 ... FAILED` | which tests failed in the last run? |
| configuration | `"debug": true,` | is something enabled that shouldn't be on staging? |

For all of them, the same 10–12 commands are enough. You don't need Excel, you don't need to write a Python script every time, and you don't have to download the files from the server. You work right where the data is.

#### 💡 The QualiAdept Analogy: "A restaurant kitchen"

In a professional kitchen nobody cooks a dish alone from scratch. One cook peels the vegetables, another chops them, another sautés them, another plates them. Each station does one thing, very well, and passes the result to the next station. If you want a new dish, you don't hire a new cook, you change the order of the stations or add one. A Bash pipeline is the same kitchen: `grep` cleans (keeps only what is needed), `cut` chops, `sort` arranges, `uniq -c` counts the portions, `head` plates only the top three.

---

#### 🕵️ The Tester's Eye: a pipeline is a hypothesis, not a truth

A five-command pipeline that prints "4" looks very convincing. But it can be wrong for trivial reasons: `grep 'status=5'` might also catch a `status=5` in another kind of field, a missing `sort` before `uniq` would count wrongly, a CSV header would be counted as a data row. Treat every pipeline like a new test: **run it step by step**, look at the intermediate result after each `|` and check at least one case by hand. That is how we build every example in this session.

---

#### ⌨️ QualiAdept Terminal: a first look at the data

Open the LMS terminal (or any Linux terminal into which you copied the files from `data/`) and run:

1. `wc -l /var/log/app.log /var/log/nginx_access.log` — how many lines does each log have?
2. `grep -c ERROR /var/log/app.log` — how many errors does the application log contain?
3. `grep ERROR /var/log/app.log | grep -c PaymentGateway` — how many of them come from `PaymentGateway`?

The correct results are in the Appendix (Exercise 3.1).

#### 🧪 Reflection exercise

Think about the last report you built by hand: a test-execution summary, a list of bugs per module, a count of errors from a log. What steps did you take (filtering, counting, sorting, copying into another document)? Write them down as a list of "kitchen stations". By the end of the session you will be able to turn that list into a single pipeline.

## **Chapter 2: The three standard streams: stdin, stdout, stderr 🚰**

**🧠 Perspective**

In IT Masterclass (Session 4) you learned that a running program is a **process**, which the operating system starts and supervises. In this chapter we find out what every process receives at birth: three communication "pipes", already connected. All the redirections and pipes in the rest of the session are nothing more than ways of moving the ends of these three pipes.

### 2.1 Every process is born with three pipes

When you start a command in the terminal, the shell prepares three text channels for it, called **standard streams**. Each has a name and a number:

![Fig. 2 — The three standard streams of a process: 0, 1 and 2](/images/sessions/linux-for-testing/lx_s3_en/fig02_three_streams.png)

*Fig. 2 — The three standard streams of a process: 0, 1 and 2:*

- **stdin** (*standard input*, number **0**) is the input. By default it comes from the keyboard. Commands such as `sort`, `wc` or `grep`, when they are not given a file name, read from here.
- **stdout** (*standard output*, number **1**) is the normal output, i.e. the **result**. By default it goes to the screen.
- **stderr** (*standard error*, number **2**) is the output for **errors, warnings and diagnostic messages**. By default it also goes to the screen, which is why at first you don't see the difference.
- **Conclusion:** on screen the two outputs look the same, but they are two separate pipes. You can send them to different places, and that is the basis of a clean report.

The names go back to the 1960s and 1970s, when the "keyboard" and the "screen" of a Unix computer were a single device: a **teleprinter** (teletype), which read the keys you pressed and printed the computer's answer on paper. That is also where the abbreviation `tty`, which you will meet again in Linux (for example `/dev/tty`), comes from.

![Photo 3 — A Teletype Model 33 ASR teleprinter, the "terminal" of the first Unix systems](/images/sessions/linux-for-testing/photos/lx_s3_teletype.jpg)

*Photo 3 — A Teletype Model 33 ASR teleprinter on display at the Computer History Museum: stdin was its keyboard, stdout its paper. Source: ArnoldReinhold, Wikimedia Commons, licence CC BY-SA 3.0 (https://commons.wikimedia.org/wiki/File:ASR-33_at_CHM.agr.jpg).*

The numbers 0, 1 and 2 are called **file descriptors**. For the Linux kernel, each of them is an "open file" of the process. You can even see them. The virtual directory `/proc/self/fd` shows the descriptors of the process that reads it:

```console
qa@ubuntu:~$ ls -l /proc/self/fd | tail -n +2 | cut -c40-
12:40 0 -> pipe:[1585858527]
12:40 1 -> pipe:[1585859293]
12:40 2 -> pipe:[1585858528]
12:40 3 -> /proc/41/fd
```

Here, in the lab, the three streams are connected to **pipes** (`pipe:[...]`), because the lab runs commands without a real terminal. On your laptop the same command would show `0 -> /dev/pts/0` for all three: the terminal's keyboard and screen. Descriptor 3 is the directory `ls` was reading at that moment.

> 💡 Did you know? The split between stdout and stderr did not exist from day one in Unix. Bell Labs veterans tell how it appeared after the error messages of some commands ended up, together with the result, right inside documents sent to the phototypesetting machine. Errors had to reach the human, not the document. Hence the rule that still holds today: **data on stdout, messages for humans on stderr**.

### 2.2 Example: a test runner that talks on two channels

The lab contains the script `/app/run_tests.sh`. It imitates a real test runner (pytest, Maven, a CI script): it writes test results to **stdout** and problems (errors, warnings) to **stderr**. Run it:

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

On screen, the eight lines appear mixed, in the order in which they were written. Nothing tells you that the `ERROR:` and `WARNING:` lines came out of a different pipe. You will see the difference as soon as you start redirecting (Chapter 3).

The last command, `echo $?`, prints the **exit status** of the previous command. The special variable `$?` changes after every command, so it must be read immediately.

### 2.3 The exit status: the verdict CI reads

Every process, when it ends, returns a number between 0 and 255. The convention is simple and strict:

| Status | Meaning | Where you meet it |
|---|---|---|
| **0** | success | the command succeeded, the tests passed |
| **1** | general failure | a test failed, `grep` found nothing |
| **2** | misuse / serious error | `grep` on a file that doesn't exist, invalid option |
| **126** | the file exists but cannot be executed | the `x` permission is missing (Session 4) |
| **127** | command not found | a typo, a program that is not installed |
| **130** | stopped with Ctrl+C | 128 + signal 2 (SIGINT, Session 5) |

![Fig. 3 — The exit status: how a CI runner decides whether a step passed](/images/sessions/linux-for-testing/lx_s3_en/fig03_exit_codes.png)

*Fig. 3 — The exit status: how a CI runner decides whether a step passed:*

- The runner (GitHub Actions, GitLab CI, Jenkins) starts the step's command and waits for it to finish.
- It does not read the printed text. It looks **only at the exit status**.
- `0` means a green step, anything else means a red step, and the job stops (unless you asked otherwise).
- **Conclusion:** a test script that prints "FAILED" but ends with `exit 0` will leave the pipeline green. It is one of the most dangerous test-infrastructure bugs.

#### 💡 The QualiAdept Analogy: "The kitchen pass and the complaints book"

In our restaurant, finished plates go out on the **pass**, the counter between the kitchen and the dining room: that is stdout. If something goes wrong (the salmon has run out, the oven isn't heating), the cook doesn't put a note on the plate. They take it straight to the head waiter: that is stderr. And at the end, the head chef says a single word, "done" or "problems": that is the exit status. The waiter carrying plates to the table doesn't need to read the complaints, and the head waiter doesn't need to look for the note among the plates.

---

#### 🕵️ The Tester's Eye: always check the exit status of test scripts

When you receive or write a script that runs tests, run it once deliberately with a failing test and check `echo $?`. If you see `0`, you have found a bug: the pipeline will report green no matter what happens. Frequent causes are a `| tee report.txt` at the end (the pipeline's status becomes that of `tee`, see Chapter 4) or an `echo "Done"` placed after the test command.

---

#### ⌨️ QualiAdept Terminal: exit statuses

Run these one at a time and read `$?` after each:

1. `grep ERROR /var/log/app.log` then `echo $?`
2. `grep FATAL /var/log/app.log` then `echo $?`
3. `grep ERROR /var/log/missing.log` then `echo $?`

Write down the three statuses and explain why they differ. The answer is in the Appendix (Exercise 3.2).

## **Chapter 3: Redirection: where you send the results 💾**

**🧠 Perspective**

Until now, everything you ran appeared on screen and vanished at the next `clear`. A tester, however, needs **evidence**: the file with today's run results, the error log attached to the bug, the command output saved as a CI artifact. Redirections are how you tell the shell "don't send the result to the screen, send it here". They are only a few symbols, but each has a trap worth knowing before someone loses a report.

### 3.1 `>` and `2>`: separating results from errors

The `>` operator moves **stdout** into a file. The `2>` operator moves **stderr** (descriptor 2) into a file. Look what happens with our runner:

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

Now you can clearly see the two pipes:

- With `> /tmp/results.txt`, the results went into the file, and **only** the errors and warnings stayed on screen. They came out on stderr, which you didn't redirect.
- With `2> /tmp/errors.txt` the opposite happened: the results stayed on screen, and the error messages went into the file.

For a tester, this means two clean files: one with results, which you can process further, and one with problems, which you attach to the bug.

![Fig. 4 — The redirection map: where stdout and stderr end up](/images/sessions/linux-for-testing/lx_s3_en/fig04_redirection_map.png)

*Fig. 4 — The redirection map: where stdout and stderr end up:*

- `>` (identical to `1>`) sends **stdout** into a file and **overwrites** it.
- `>>` sends **stdout** to the **end** of the file, without deleting what was there.
- `2>` and `2>>` do the same for **stderr**.
- `> file 2>&1` and `&> file` send **both** streams into the same file.
- `< file` does the opposite: it connects a file to **stdin**.
- **Conclusion:** the digit in front of `>` says which pipe you move. If it is missing, it means 1 (stdout).

### 3.2 `>>`: append, don't overwrite

The difference between `>` and `>>` is a single character, but the cost of a mistake can be the complete history of your runs:

```console
qa@ubuntu:~$ echo "Run 1: 2 failed" > /tmp/history.log
qa@ubuntu:~$ echo "Run 2: 0 failed" >> /tmp/history.log
qa@ubuntu:~$ cat /tmp/history.log
Run 1: 2 failed
Run 2: 0 failed
qa@ubuntu:~$ echo "Run 3: 1 failed" > /tmp/history.log
qa@ubuntu:~$ cat /tmp/history.log
Run 3: 1 failed
```

The first two runs piled up nicely in `history.log`. The third, with a single `>`, wiped everything and left only the last line. The shell **empties the file before starting the command**, so the old content disappears even if the command fails or writes nothing.

### 3.3 `2>&1` and `&>`: the whole log in a single file

When you attach a log to a bug, you usually want **everything**, in the order it happened. For that, you send stderr to where stdout goes:

```console
qa@ubuntu:~$ /app/run_tests.sh > /tmp/all.txt 2>&1
qa@ubuntu:~$ wc -l /tmp/all.txt
8 /tmp/all.txt
qa@ubuntu:~$ /app/run_tests.sh &> /tmp/both.txt
qa@ubuntu:~$ wc -l < /tmp/both.txt
8
```

Both forms put all 8 lines into the file and nothing on screen. Read `2>&1` like this: "**send descriptor 2 to where descriptor 1 points right now**". The `&` tells the shell that `1` is a descriptor, not a file called "1". The form `&> file` is a Bash shortcut for `> file 2>&1`. It is handy in the terminal, but in scripts that must also run with `sh` (for example in Alpine images) use the long form, which works everywhere.

The last command also shows the `<` operator: `wc -l < file` receives the content on stdin, so it prints only the number, without the file name. That is very useful when you want a "clean" number in a report.

### 3.4 Order matters: `2>&1 > file` doesn't do what you think

This is the most frequent redirection mistake, even among experienced programmers:

```console
qa@ubuntu:~$ /app/run_tests.sh 2>&1 > /tmp/a.txt
ERROR: T003 expected 'Coș (1)' but found 'Coș (0)'
WARNING: T011 skipped - feature flag profile_v2 disabled
ERROR: T009 POST /api/v1/payments returned 500 (expected 201)
qa@ubuntu:~$ wc -l /tmp/a.txt
5 /tmp/a.txt
```

The errors appeared on screen, and the file has only 5 lines (the results). Why? The shell processes redirections **from left to right**, like instructions:

![Fig. 5 — Why order matters: 2>&1 > file versus > file 2>&1](/images/sessions/linux-for-testing/lx_s3_en/fig05_redirect_order.png)

*Fig. 5 — Why order matters: `2>&1 > file` versus `> file 2>&1`:*

- In the wrong version, `2>&1` comes first: stderr is connected to **where stdout is at that moment**, i.e. the screen. Only then does `> file` move stdout into the file. Stderr stayed on the screen.
- In the correct version, `> file` comes first and moves stdout into the file. Then `2>&1` connects stderr to the **new** destination of stdout, i.e. the same file.
- `2>&1` doesn't mean "merge the two streams forever", but "copy the **current** destination of 1".
- **Conclusion:** always write first where stdout goes, then `2>&1`: `command > file 2>&1`.

### 3.5 `/dev/null`: the bottomless bin

`/dev/null` is a special file: everything you write to it disappears, and if you read from it you immediately get "end of file". You use it when you want to **ignore** part of the output:

```console
qa@ubuntu:~$ /app/run_tests.sh > /dev/null
ERROR: T003 expected 'Coș (1)' but found 'Coș (0)'
WARNING: T011 skipped - feature flag profile_v2 disabled
ERROR: T009 POST /api/v1/payments returned 500 (expected 201)
qa@ubuntu:~$ /app/run_tests.sh > /dev/null 2>&1
qa@ubuntu:~$ echo "exit status: $?"
exit status: 1
```

The first command threw the results away and left only the problems on screen, a quick way to see "only what's broken". The second threw everything away. Notice, however, that **the exit status is still 1**: even if you see nothing, the runner's verdict is preserved. That is how you write silent checks in scripts: `grep -q` or `command > /dev/null 2>&1`, followed by a test on `$?`.

> 💡 Did you know? Programmers call `/dev/null` the "bit bucket". "Send it to /dev/null" has become office slang for "ignore it completely". Be careful, though: a command with `2>/dev/null` at the end can hide exactly the error that explains why the test failed. Use it only when you know what you are throwing away.

### 3.6 `<`: a file in place of the keyboard

The `<` operator connects a file to the command's stdin. Many commands accept the file name as an argument anyway, but some (for example `tr`, which replaces characters) read **only** from stdin:

```console
qa@ubuntu:~$ wc -l < /app/users.csv
5
qa@ubuntu:~$ tr 'a-z' 'A-Z' < /etc/hosts
127.0.0.1 LOCALHOST
127.0.1.1 QA-RUNNER
10.0.0.15 API.INTERNAL.LOCAL
```

`wc -l < /app/users.csv` gives just the number `5` (the header plus four users), without a file name. `tr 'a-z' 'A-Z'` turns lowercase letters into uppercase. It doesn't know how to open files, so we feed it the content through `<`.

### 3.7 `noclobber`: the safety net for `>`

If you know that you (or a colleague in a hurry) might accidentally wipe a report with `>`, Bash has a protection option:

```console
qa@ubuntu:~$ set -o noclobber
qa@ubuntu:~$ echo "new report" > /tmp/report.txt
bash: /tmp/report.txt: cannot overwrite existing file
qa@ubuntu:~$ echo "new report" >| /tmp/report.txt
qa@ubuntu:~$ cat /tmp/report.txt
new report
qa@ubuntu:~$ set +o noclobber
```

With `set -o noclobber`, Bash refuses to overwrite an existing file with `>`. If you really want to overwrite, you use `>|` explicitly. `>>` keeps working normally. The option is useful during long investigation sessions on a test server, where evidence files matter.

### 3.8 `tee`: watch and save at the same time

Sometimes you want both: to follow the result on screen (or pass it further down the pipeline) **and** keep it in a file. The `tee` command takes its name from the **T-shaped fitting** used in plumbing: water comes in through one end and leaves through two.

![Photo 4 — A T-shaped pipe fitting, which gives the tee command its name](/images/sessions/linux-for-testing/photos/lx_s3_tee.jpg)

*Photo 4 — A T-shaped gas pipe fitting: one flow comes in, two go out. The `tee` command is named after it. Source: Ghasemimoshref, Wikimedia Commons, licence CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Gas_pipe_tee.jpg).*

![Fig. 6 — tee: the T-fitting that sends the same stream in two directions](/images/sessions/linux-for-testing/lx_s3_en/fig06_tee.png)

*Fig. 6 — `tee`: the T-fitting that sends the same stream in two directions:*

- `tee file` reads stdin and writes **the same** text both into the file and to stdout.
- Another command of the pipeline can follow on stdout (here `grep FAILED`), and it sees all the text.
- `tee -a file` appends at the end, like `>>`, instead of overwriting.
- **Conclusion:** with `tee` you keep the complete evidence and, at the same time, filter what interests you on screen.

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

In the first pipeline we sent both streams through `2>&1` into `tee`, which saved all 8 lines in `/tmp/run.log`, while `grep` showed us only the failed tests on screen. Then we appended a separator with `tee -a`. This is exactly the pattern used in CI pipelines: **the full log goes into the artifact, the console shows only the summary.**

| Operator | What it does | Typical QA example |
|---|---|---|
| `>` | stdout into a file, overwrites | `./run_tests.sh > results.txt` |
| `>>` | stdout at the end of a file | `echo "Run 5: OK" >> history.log` |
| `2>` | stderr into a file | `./run_tests.sh 2> errors.txt` |
| `> f 2>&1` | both into the same file | `./run_tests.sh > full.log 2>&1` |
| `&>` | Bash shortcut for the line above | `./run_tests.sh &> full.log` |
| `< f` | the file becomes stdin | `wc -l < users.csv` |
| `> /dev/null` | throws stdout away | `curl -s url > /dev/null` |
| `2> /dev/null` | throws stderr away (carefully!) | `ls /opt/app 2> /dev/null` |
| `>\|` | overwrites even with noclobber | `echo new >\| report.txt` |
| `tee f` / `tee -a f` | screen + file | `./run_tests.sh 2>&1 \| tee run.log` |

#### 💡 The QualiAdept Analogy: "The railway switch"

Think of a command's outputs as two trains leaving the same station: the results train (stdout) and the problems train (stderr). By default, both go to the "screen" platform. Redirections are the **switches**: `>` diverts the results train to the "file" depot, `2>` diverts the problems train, and `2>&1` puts the problems train on the same track as the results train. And the order in which you throw the switches matters: if you connect track 2 to track 1 before you divert track 1, the problems train still ends up at the old platform.

---

#### 🕵️ The Tester's Eye: `>` in CI can wipe the evidence exactly when you need it

A CI job with two steps, `./run_api_tests.sh > report.txt` and then `./run_ui_tests.sh > report.txt`, leaves only the UI test report in the artifact. The API report was overwritten without any warning. When you review a pipeline, look for every `>` that writes into a file also used by other steps and ask yourself whether it shouldn't be `>>` or a separate file. And when you see `2>/dev/null`, ask what error it might be hiding.

---

> 💡 Did you know? The LMS terminal is a **simulator** written in JavaScript, not a full bash. Its current version processes redirections the way real bash does: `>`, `>>`, `2>`, `2>&1`, `&>` and `/dev/null`, from left to right (so the `2>&1 > file` trap behaves as in section 3.4), and `tee` and `tee -a` work inside a pipeline. It is still a simulator, though: for fine details (`noclobber`, `&>>`, the `/proc` directory) and for any result you put into a report, the reference remains a **real bash** (WSL, an Ubuntu virtual machine, a Docker container or a CI runner), on which you run the scripts from the session archive.

#### ⌨️ QualiAdept Terminal: the run journal

Using only `>` and `>>`, build the file `/tmp/journal.txt` so that it contains exactly three lines: `Run 1: PASSED`, `Run 2: FAILED`, `Run 3: PASSED`. Then display it and count the lines with `wc -l`. Which command would you use to add a fourth run without losing anything? The solution is in the Appendix (Exercise 3.3).

#### 🧪 Reflection exercise

What should a CI artifact contain so that you can investigate a failed test without running it again? Think about stdout, stderr, the exit status, the time of the run and the application version. Which of them are lost if the CI step looks like this: `./run_tests.sh 2>/dev/null | grep FAILED > failed.txt`?

## **Chapter 4: Pipes: the data assembly line 🔗**

**🧠 Perspective**

Redirection sends the output of a command into a **file**. A pipe sends the output of a command straight into the **input of another command**, with no intermediate file. It is the difference between printing a report and handing it to a colleague to complete, versus sending it to them on a conveyor belt, line by line, while you are still writing it. In this chapter you learn the five commands that appear in almost every analysis pipeline: `sort`, `uniq`, `wc`, `head` and `tail`, alongside `grep`, which you already know.

### 4.1 How `|` works under the hood

When you write `A | B`, the shell starts **both** processes at the same time and connects them through a small in-memory buffer managed by the kernel:

![Fig. 7 — Anatomy of a pipe: A's stdout becomes B's stdin](/images/sessions/linux-for-testing/lx_s3_en/fig07_pipe_anatomy.png)

*Fig. 7 — Anatomy of a pipe: A's stdout becomes B's stdin:*

- The shell creates a **pipe**: a kernel buffer, 64 KiB by default on Linux.
- The write end becomes **A's stdout**, and the read end becomes **B's stdin**.
- **Stderr does not go through the pipe.** A's errors still reach the screen unless you move them with `2>&1`.
- The two processes run **in parallel**. When the buffer is full, A waits. When it is empty, B waits. That is how you can process gigabyte files without loading them into memory.
- **Conclusion:** a pipeline is not a sequence of "done, next" steps. It is a conveyor belt on which data flows continuously.

> 💡 Did you know? Because the processes of a pipeline run in parallel, a `head -3` at the end of a pipeline can stop a `grep` that is reading a huge file: once `head` has received three lines and exits, `grep`'s next write into the pipe receives the `SIGPIPE` signal and `grep` stops by itself. That explains why `grep ... | head` on a 5 GB log answers instantly.

### 4.2 The first pipeline and the "useless cat"

The simplest pipeline is the one every beginner writes:

```console
qa@ubuntu:~$ cat /var/log/api_access.log | wc -l
40
qa@ubuntu:~$ wc -l < /var/log/api_access.log
40
qa@ubuntu:~$ grep -c 'method=POST' /var/log/api_access.log
24
```

`cat file | wc -l` works, but it starts an extra process just to read the file. `wc -l < file` does the same thing directly. The Unix community even has a jokey name for the habit: **"Useless Use of Cat"**. On a small log it doesn't matter. On a pipeline that runs 10,000 times in a CI script, it matters a little. Most importantly, know that most commands take the file directly as an argument: `grep -c 'method=POST' file` counts directly, without `cat` and without `wc`.

> 💡 Did you know? The difference between `wc -l file` and `wc -l < file` matters in automated tests: the first form prints `5 /tmp/report.txt`, the second only `5`. A check of the kind "the output is exactly 5" (like some of the LMS tests) passes only with the second form or with `cat file | wc -l`.

### 4.3 `sort` and `uniq`: why you must sort before you count

Let's find out how many distinct users appear in the API log. The first attempt of many beginners is `uniq`, which "removes duplicates". Here is what happens:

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

`uniq` alone gave **33** users, although we only have six. The reason: `uniq` compares each line **only with the line before it**. It removes only **adjacent** duplicates. In the first eight lines, `test_guest` appears twice in a row (lines 2 and 3), and there `uniq` did its job. But `ana_qa` appears on lines 1 and 7, with other users in between, and was kept twice.

![Fig. 8 — Why sort before uniq: uniq only sees its neighbours](/images/sessions/linux-for-testing/lx_s3_en/fig08_sort_uniq.png)

*Fig. 8 — Why `sort` before `uniq`: `uniq` only sees its neighbours:*

- Without `sort`, the same names are scattered across the file, and `uniq` counts them several times.
- `sort` brings all occurrences of the same name **next to each other**.
- Only then can `uniq` collapse them into a single line, and `uniq -c` count how many there were.
- `sort -u` does the sorting and the de-duplication in one step.
- **Conclusion:** the recipe `sort | uniq -c | sort -rn` is the command line's "frequency table". You will use it every day.

The last command is that complete recipe: `sort` groups, `uniq -c` counts each group (it puts the number in front of the line), and the second `sort -rn` orders **numerically** (`-n`) and **descending** (`-r`), so that the first line is the most frequent. `mihai_po` and `admin_master` have 8 requests each, the most active.

| `sort` option | What it does | Example |
|---|---|---|
| `-n` | numeric sort (10 after 9, not after 1) | `sort -n durations.txt` |
| `-r` | reverse order | `sort -rn` = largest first |
| `-u` | removes duplicates after sorting | `sort -u users.txt` |
| `-t SEP` | the field separator | `sort -t, -k5 results.csv` |
| `-k N,N` | sort by field N | `sort -t= -k6,6nr api.log` |

### 4.4 The frequency table of HTTP statuses

The same recipe answers the question every tester asks after an API test run: **"which response codes did we get, and how many times?"**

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

`grep -o` (*only matching*) prints not the whole line but only the part that matches the pattern, here `status=` followed by digits. Of the 40 requests, 24 succeeded (`200` and `201`), 10 were client errors (`4xx`) and **6 were server errors** (`500` and `503`). `5xx` errors are the ones that must be reported immediately: a `4xx` may be an intentional negative test, a `5xx` almost never.

The same idea, applied to endpoints, shows where the traffic concentrates:

```console
qa@ubuntu:~$ grep -o 'path=[^ ]*' /var/log/api_access.log | sort | uniq -c | sort -rn | head -3
     11 path=/api/v1/payments
      9 path=/api/v1/login
      7 path=/api/v1/products
```

`grep -o 'path=[^ ]*'` extracts the path up to the first space. `[^ ]*` means "any number of characters that are **not** a space". `head -3` keeps only the podium: the payments endpoint received the most requests. It is the first candidate for performance tests and the first place you look when complaints come in.

### 4.5 `head`, `tail` and `wc`: limit and count

You already used `head` and `tail` in Session 2 to read the beginning or the end of a file. In pipelines they become **limiters**:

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

- `sort -t= -k6,6nr ... | head -3` gives **the three slowest requests**. The `=` separator splits the line into pieces, and the sixth piece starts with the duration in milliseconds. All three are `5xx` errors, a hint that the server hit timeouts.
- `grep -c ''` counts the lines matching the empty pattern, i.e. all of them. It is the equivalent of `wc -l`, handy when you want just the number.
- `tail -n +2` means "from line 2 to the end". It is the standard way to **skip a CSV header** before counting or sorting.

| Command | What it does in a pipeline |
|---|---|
| `head -n 5` / `head -5` | keeps the first 5 lines |
| `tail -n 5` / `tail -5` | keeps the last 5 lines |
| `tail -n +2` | skips the first line (the header) |
| `wc -l` | counts lines |
| `wc -w` / `wc -c` | counts words / bytes |
| `grep -c PATTERN` | counts the lines containing the pattern |

> 💡 Did you know? The short form `head -2` is a legacy of old Unix systems. The POSIX standard only describes the long form `head -n 2` / `tail -n 2`. Both work on Linux (GNU coreutils) and in the LMS terminal, but in scripts that must run everywhere (for example in BusyBox/Alpine images or on older Unix systems) use the long form. `tail -n +2`, on the other hand, only exists in the long form.

### 4.6 The answer for the Product Owner: how many users were affected?

Now we can rebuild, step by step, the pipeline from Chapter 1. This is how you should always work: add one command at a time and look at the intermediate result.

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

1. **Step 1** filters the lines with `status=5`. You see the 6 errors and make sure the pattern catches nothing extra.
2. **Step 2** extracts the user name with `grep -o` and keeps each name only once with `sort -u`.
3. **Step 3** adds `wc -l` for a single number: **4 affected users**, with `ana_qa` hit three times.

![Fig. 9 — A pipeline read step by step: what reaches each command](/images/sessions/linux-for-testing/lx_s3_en/fig09_pipeline_steps.png)

*Fig. 9 — A pipeline read step by step: what reaches each command:*

- 40 lines go into `grep 'status=5'` and only 6 come out.
- `grep -o 'user=[a-z_]*'` turns each line into a single word: 6 words, with repetitions.
- `sort -u` brings them together and leaves 4 unique names.
- `wc -l` turns them into a single number: 4.
- **Conclusion:** at every `|` the volume of data drops and the question becomes sharper. If the final result looks odd, "cut" the pipeline at each `|` until you find the step that goes wrong.

### 4.7 The exit status of a pipeline and `set -o pipefail`

What exit status does a four-command pipeline have? By default, in Bash: **the status of the last command**. That can hide a serious problem:

```console
qa@ubuntu:~$ grep ERROR /var/log/missing.log | wc -l
grep: /var/log/missing.log: No such file or directory
0
qa@ubuntu:~$ echo "exit status: $?"
exit status: 0
qa@ubuntu:~$ set -o pipefail
qa@ubuntu:~$ grep ERROR /var/log/missing.log | wc -l
grep: /var/log/missing.log: No such file or directory
0
qa@ubuntu:~$ echo "exit status: $?"
exit status: 2
qa@ubuntu:~$ set +o pipefail
```

`grep` hit a real error (the file doesn't exist, status 2), but the pipeline ended with **0**, because the last command, `wc -l`, succeeded. A CI script would have reported "green" and written "0 errors" in the report, because it didn't find the file. With `set -o pipefail`, the pipeline's status becomes the status of **the last command that failed**, i.e. 2.

![Fig. 10 — pipefail: who decides a pipeline's exit status](/images/sessions/linux-for-testing/lx_s3_en/fig10_pipefail.png)

*Fig. 10 — `pipefail`: who decides a pipeline's exit status:*

- Without `pipefail`, only the last command counts. A `grep` that fails at the start is "swallowed" by a `wc` that succeeds at the end.
- With `pipefail`, any failure in the pipeline makes the whole pipeline fail.
- Bash keeps the statuses of all commands in the `PIPESTATUS` array, for example `echo "${PIPESTATUS[@]}"` right after the pipeline.
- **Conclusion:** in any test script, the first line after `#!/usr/bin/env bash` should be `set -euo pipefail` (details in Session 6).

> 💡 Did you know? `grep` has three exit statuses, not two: `0` (found), `1` (found nothing) and `2` (error, for example a missing file). Combined with `pipefail`, a `grep` that finds **no** error makes the pipeline fail with 1. Sometimes that is exactly what you want ("no error found" is not a failure). Then you write `grep ... || true`, to accept that case explicitly.

#### 💡 The QualiAdept Analogy: "The bottling line"

A juice factory has a conveyor belt: one machine washes the bottles, the next fills them, another caps them, the last one sticks on the label. The bottles don't wait for the whole batch to be washed before filling. They move one by one, continuously: that is the pipe. If the filling machine breaks down while the labelling machine keeps sticking labels on empty bottles, at the end of the belt you see "1,000 bottles labelled, all OK". `pipefail` is the sensor that stops the whole line when any machine reports a fault.

---

#### 🕵️ The Tester's Eye: build the pipeline step by step and keep the intermediate steps

When you receive a number from a pipeline ("we have 4 affected users"), ask for the lines it came from too. When you write the pipeline yourself, run it with one more command each time, and at the important steps add a `tee /tmp/step2.txt` so you can show the evidence. A bug report that says "4 affected users" plus the file with the 6 log lines is ten times more convincing than the number alone.

---

#### ⌨️ QualiAdept Terminal: the frequency table

On the LMS seed log, `/var/log/app.log`, build step by step:

1. a pipeline that prints the **log levels** (`INFO`, `WARN`, `ERROR`) with their number of occurrences, most frequent first;
2. a pipeline that prints only the **names of the components** that logged an `ERROR` (the ones in square brackets), each only once.

Hint: the log level is the third word of the line (`awk '{print $3}'`), and the component is the fourth. If you want to use only what you have learned so far, you can count each level separately with `grep -c`. The solutions are in the Appendix (Exercise 3.4).

#### 🧪 Reflection Exercise

You are looking at a monitoring dashboard that shows "5xx errors in the last hour: 0". Behind it, the pipeline that computes the figure is `grep 'status=5' /var/log/api.log | wc -l`, run without `pipefail`. In which situations would the figure 0 be a lie? Think about moved files, permissions, log rotation and a log format changed by a new version.

## **Chapter 5: Columns and fields: `cut` and `awk` ✂️**

**🧠 Perspective**

`grep` works with **lines**: it keeps or discards a whole line. Test data, however, also has **columns**: a results CSV has `test_id`, `status`, `duration_ms`, `owner`, and an access log has IP, method, path, response code and duration. In this chapter you learn to work on columns: `cut` cuts columns by a separator, and `awk`, a miniature programming language, can filter, compute, group and format. With these two, many tasks for which you would open Excel are solved in a single line.

### 5.1 Our structured data

The file `/app/test_results.csv` contains the results of a run of 15 tests. Like any CSV, it has a header line and comma-separated values:

```console
qa@ubuntu:~$ head -4 /app/test_results.csv
test_id,suite,name,status,duration_ms,owner
T001,smoke,login_valid_user,PASSED,812,elena_tester
T002,smoke,login_wrong_password,PASSED,640,elena_tester
T003,smoke,cart_add_product,FAILED,1530,ana_qa
```

| Column (field) | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Name | `test_id` | `suite` | `name` | `status` | `duration_ms` | `owner` |
| Example | `T003` | `smoke` | `cart_add_product` | `FAILED` | `1530` | `ana_qa` |

Field numbering **starts at 1**, not at 0 as in Python or Java. Field 0, in `awk`, means the whole line.

### 5.2 `cut`: the scissors for columns

`cut -d SEPARATOR -f FIELDS` keeps only the requested fields:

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

- `-d,` says the separator is the comma. `-f1,4` asks for fields 1 and 4 (the ID and the status). You can also ask for ranges: `-f2-4` or `-f3-` (from 3 to the end).
- In the second command, `cut` extracts the status column, `tail -n +2` skips the header, and the `sort | uniq -c` recipe produces the summary: **10 tests passed, 4 failed, 1 skipped**.

![Fig. 11 — cut -d, -f: how the fields of a CSV line are counted](/images/sessions/linux-for-testing/lx_s3_en/fig11_cut_fields.png)

*Fig. 11 — `cut -d, -f`: how the fields of a CSV line are counted:*

- The separator (`-d`) splits the line into fields numbered from 1.
- `-f4` keeps only field 4. `-f1,4` keeps fields 1 and 4 and puts **the same separator** between them.
- `cut -c1-19` works on **characters**, not fields: it keeps the first 19 characters, for example the date and time of a log line.
- **Conclusion:** `cut` is perfect for files with a **fixed, single-character** separator that does not appear inside the values.

`cut` works with any single-character separator: space, double quote, colon. Here is the nginx log from the LMS:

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

- The first space-separated field is the **client IP address**. You immediately see that `192.168.1.50` made the most requests.
- The `"` separator (written `-d'"'`, double quotes inside single quotes) splits the line into three parts. Field 2 is exactly the HTTP request: method, path, protocol.
- `cut -c1-19` keeps the date and time from `app.log`, because every line starts with a fixed-length timestamp.

> 💡 Did you know? `cut` has two important limitations. First: it treats **every** separator as a boundary, so two spaces in a row mean an empty field between them. The output of `ls -l` or `ps`, aligned with multiple spaces, "fools" `cut`. Second: it doesn't understand CSV quotes. A line like `T016,"login, logout",PASSED` has four fields for `cut`, not three. For both cases the right tool is `awk` (or, for complex CSVs, a Python script with the `csv` module).

### 5.3 `awk`: a whole language in a single line

`awk` was created in 1977 at Bell Labs by **Alfred Aho**, **Peter Weinberger** and **Brian Kernighan**. Its name comes from their initials. It is a complete programming language, but 90% of its use by testers comes down to a single form:

![Photo 5 — Brian Kernighan, co-author of the awk language (the K in its name)](/images/sessions/linux-for-testing/photos/lx_s3_kernighan.jpg)

*Photo 5 — Brian Kernighan, co-author of the awk language (the "K" in its name) and of the book on the C language. Source: Ben Lowe, Wikimedia Commons, licence CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Brian_Kernighan_in_2012_at_Bell_Labs_1(cropped).jpg).*

![Fig. 12 — Anatomy of an awk program: pattern { action }](/images/sessions/linux-for-testing/lx_s3_en/fig12_awk_anatomy.png)

*Fig. 12 — Anatomy of an awk program: `pattern { action }`:*

- `awk` reads the input **line by line** and splits each line into fields: `$1`, `$2`, …, `$NF` (the last). `$0` is the whole line.
- `-F,` sets the separator. Without `-F`, the default separator is **any sequence of spaces and tabs**, so multiple spaces are no longer a problem.
- The **pattern** (optional) decides on which lines the action is applied: `$4=="FAILED"`, `NR>1`, `$5 > 1000`, `/ERROR/`.
- The **action**, between braces, says what you do: `print`, calculations, counting.
- `BEGIN { }` runs once, before the first line. `END { }` runs once, after the last, the ideal place for totals.
- **Conclusion:** read every `awk` command as a sentence: "for every line that matches the **pattern**, do the **action**".

First example: we print the columns we care about and filter the failed tests:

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

In the first command, `print $1, $4` prints fields 1 and 4 separated by a **space**. The comma in `print` inserts the output separator, which is a space by default. In the second, the pattern `$4=="FAILED"` selects only failed tests, and the action prints the ID, the name and the owner. Notice that `awk` uses `==` for comparison, as in Python and Java, and text is written in double quotes, **inside** the single quotes of the program.

### 5.4 `$NF`: the last field, however many there are

`NF` (*Number of Fields*) is the number of fields of the current line. So `$NF` is **the last field**, and `$(NF-1)` is the one before it. That is very useful for logs in which the number of words varies, but the end of the line has a fixed structure:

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

In the nginx log format, the last two fields are always the **response code** and the **response size** in bytes. You don't need to count words from the start: `$(NF-1)` gives the code, `$NF` gives the size. The second command combines a numeric pattern (`$(NF-1) >= 500`) with printing the IP (`$1`) and the path (`$7`): two requests received `500`, from two different clients.

### 5.5 Calculations: totals, averages, maximums

This is where `awk` clearly beats every other tool. You can keep **variables** that accumulate from one line to the next:

```console
qa@ubuntu:~$ awk -F, 'NR>1 {total += $5; n++} END {printf "Tests: %d, average duration: %.1f ms\n", n, total/n}' /app/test_results.csv
Tests: 15, average duration: 1005.9 ms
qa@ubuntu:~$ awk -F, 'NR>1 && $5 > max {max = $5; name = $3} END {print "Slowest:", name, max " ms"}' /app/test_results.csv
Slowest: post_payment_500 3012 ms
```

- `NR` (*Number of Records*) is the current line number. `NR>1` skips the header.
- `total += $5` adds up the durations, and `n++` counts the lines. `awk` variables don't need to be declared and start at 0.
- In `END`, after the last line, `printf` prints the formatted result: `%d` for an integer, `%.1f` for one decimal, `\n` for a new line.
- In the second command, the pattern `$5 > max` remembers the slowest test. At the end we learn that the payment test with the `500` response took **3012 ms**, which confirms what we saw in the API log.

### 5.6 Several separators at once: key=value logs

The log `/var/log/api_access.log` has fields of the form `key=value` separated by spaces. With `-F'[ =]'` we tell `awk` that **both the space and the equals sign** are separators. The value of `-F` is, in fact, a regular expression:

```console
qa@ubuntu:~$ awk -F'[ =]' '$11 > 1000 {print $3, $5, $7, $9, $11 " ms"}' /var/log/api_access.log
ana_qa GET /api/v1/products 500 1320 ms
ana_qa POST /api/v1/payments 503 3003 ms
dan_dev POST /api/v1/payments 500 1399 ms
ana_qa POST /api/v1/payments 500 1302 ms
mihai_po GET /api/v1/cart 503 2862 ms
admin_master POST /api/v1/orders 500 2416 ms
```

With this separator, the line `2026-11-30T09:00:11Z user=ana_qa method=GET path=/api/v1/products status=500 ms=1320` is split into 11 fields: `$1` is the timestamp, `$2` is `user`, `$3` is `ana_qa`, `$5` the method, `$7` the path, `$9` the status and `$11` the duration. The pattern `$11 > 1000` finds the requests slower than one second. All of them are `5xx` errors, so the server is not slow in general, it **fails slowly**, after a timeout. That is valuable information for the developer.

### 5.7 Counting per group with associative arrays

Arrays in `awk` are **associative**, meaning they work like a Python dictionary or a Java `Map`: the key can be any text. With them you do a "GROUP BY" in a single line:

```console
qa@ubuntu:~$ awk -F, 'NR>1 {c[$4]++} END {for (s in c) print c[s], s}' /app/test_results.csv | sort -rn
10 PASSED
4 FAILED
1 SKIPPED
qa@ubuntu:~$ awk -F, '$4=="FAILED" {c[$6]++} END {for (o in c) printf "%-14s %d\n", o, c[o]}' /app/test_results.csv | sort -k2,2nr
ana_qa         3
mihai_po       1
```

- `c[$4]++` increments the counter for the status on the current line: `c["PASSED"]`, `c["FAILED"]`, `c["SKIPPED"]`.
- In `END`, the loop `for (s in c)` walks through all the keys and prints each counter.
- The order in which `for (... in ...)` walks the keys is **not guaranteed**, which is why the result goes through a `sort` at the end.
- The second command answers a test lead's question: **who has the most failed tests?** `ana_qa` has 3 of the 4.

### 5.8 `printf`: aligned reports, ready to paste into a ticket

`print` is fine for quick checks. For a report that people have to read, use `printf`, which aligns the columns:

```console
qa@ubuntu:~$ awk -F, 'NR==1 {next} {printf "%-5s %-30s %8s %6d ms\n", $1, $3, $4, $5}' /app/test_results.csv | head -5
T001  login_valid_user                 PASSED    812 ms
T002  login_wrong_password             PASSED    640 ms
T003  cart_add_product                 FAILED   1530 ms
T004  checkout_card_visa               PASSED   2210 ms
T005  checkout_card_declined           FAILED   2875 ms
```

`%-5s` means "text, left-aligned, 5 characters wide", `%8s` means "text right-aligned in 8", and `%6d` means "integer, 6 characters wide". `NR==1 {next}` skips the header: `next` jumps straight to the next line. The result looks like a table, and in a Jira ticket, inside a code block, it stays aligned.

| `awk` element | Meaning | Example |
|---|---|---|
| `-F,` / `-F'[ =]'` | field separator (can be a regular expression) | `awk -F, '{print $2}'` |
| `$1 … $NF`, `$0` | the fields, the last field, the whole line | `{print $NF}` |
| `NR`, `NF` | line number, number of fields | `NR>1`, `NF<6` |
| `pattern {action}` | applies the action only to lines matching the pattern | `$4=="FAILED" {print $1}` |
| `/regex/` | regular-expression pattern | `/ERROR/ {n++}` |
| `BEGIN {}` / `END {}` | before the first line / after the last | `END {print n}` |
| `x += $5`, `n++` | numeric variables, start at 0 | `{s+=$5} END {print s/NR}` |
| `c[$6]++` | associative array (dictionary) | `END {for (k in c) print k, c[k]}` |
| `printf` | formatted printing | `printf "%-10s %5d\n", $1, $2` |
| `next` | moves on to the next line | `NR==1 {next}` |

> 💡 Did you know? On Ubuntu and Debian, the `awk` command is usually **mawk**, a fast, compact implementation. On other distributions or after installing the `gawk` package you will have **GNU awk**, which has extensions (for example `asort`, date and time functions, `FPAT` for CSVs with quotes). All the examples in this course use only standard (POSIX) awk and were run on mawk 1.3.4. They will work identically on gawk and on the macOS awk.

#### 💡 The QualiAdept Analogy: "The scissors and the food processor"

`cut` is a pair of scissors: it cuts exactly where you tell it and nothing else. It is fast, simple and never breaks, but you have to show it a clear cutting line. `awk` is the food processor: it cuts, weighs, mixes, counts the portions and tells you at the end how much of each ingredient you used. For "give me column 4" you take the scissors. For "how many tests did each person lose and how long did they take on average" you switch on the food processor.

---

#### 🕵️ The Tester's Eye: the CSV header and hidden separators are the classic source of wrong results

Three checks before you trust a number computed from a CSV:

1. **The header.** Did you skip it (`NR>1`, `tail -n +2`)? Otherwise `duration_ms` enters the average as 0 or, worse, as text.
2. **Separators inside values.** Are there fields with commas inside quotes (test names, error messages)? Then `cut -d,` and `awk -F,` count the columns wrongly.
3. **Line endings.** A CSV exported from Windows has `\r\n` at the end of each line. The last field will contain an invisible `\r`, and `$6=="ana_qa"` will never be true again. You check with `cat -A file | head -2` (you see `^M$` at the end) and clean it with `sed 's/\r$//'`.

---

#### ⌨️ QualiAdept Terminal: analysing the test run

On `/app/test_results.csv` (from the session archive, on a real Linux):

1. Print only the tests of the `api` suite, with their ID and duration.
2. Compute the **total duration** of the run in seconds, with two decimals.
3. Print, for each suite (`smoke`, `regression`, `api`), the number of tests and the average duration.

The solutions are in the Appendix (Exercise 3.5).

#### 🧪 Reflection Exercise

You have an execution report exported from a test-management tool as CSV. What should you check about this file before writing any pipeline? Make a short list of "tests" for the input data: separator, header, quotes, encoding, line endings, empty values. It is the same kind of thinking you apply when testing a form: you validate the input first.

## **Chapter 6: `sed` and `xargs`: bulk transformations and actions 🔧**

**🧠 Perspective**

So far we have **selected** data: lines with `grep`, columns with `cut` and `awk`. A tester also needs to **transform** text (replace one environment with another in a configuration, mask personal data before attaching a log to a ticket) and to **act** on a list (re-run the failed tests, archive all old logs). For the first need there is `sed`, the stream editor. For the second, `xargs`, which turns lines of text into command arguments.

### 6.1 `sed`: the editor that never opens an editor

`sed` (*stream editor*) was written by Lee McMahon at Bell Labs in 1973–1974. It reads text line by line, applies one or more editing commands and writes the result to stdout. **The original file stays unchanged**, unless you explicitly ask otherwise (section 6.4). The command you will use in 90% of cases is **substitution**:

![Fig. 13 — Anatomy of the sed substitution command s/pattern/replacement/flags](/images/sessions/linux-for-testing/lx_s3_en/fig13_sed_anatomy.png)

*Fig. 13 — Anatomy of the substitution command `sed 's/pattern/replacement/flags'`:*

- `s` stands for *substitute*.
- The **pattern** is a regular expression, the same syntax as for `grep`. With `-E` you use extended regular expressions (`+`, `?`, `|`, groups), as with `grep -E`.
- The **replacement** is the new text. `&` in the replacement means "the whole matched text".
- The **flags**: without a flag, only the **first** occurrence on each line is replaced. `g` replaces **all** occurrences, `I` ignores the difference between upper and lower case (GNU sed).
- The `/` separator can be replaced by any other character, for example `s#/api/v1#/api/v2#`, so you no longer need to write `\/` in paths.
- **Conclusion:** `sed 's/old/new/g' file` is the text editor's "Find & Replace All", applied to as many files as you like and without opening any of them.

```console
qa@ubuntu:~$ sed 's/ERROR/ALERT/' /var/log/app.log | grep ALERT
2026-10-31 10:01:02 ALERT [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
2026-10-31 10:01:12 ALERT [PaymentGateway] Transaction declined: INSUFFICIENT_FUNDS user=101 code=PAY_ERR_04
2026-10-31 10:04:22 ALERT [DatabasePool] Deadlock detected in table orders_queue on thread pool worker-3
qa@ubuntu:~$ sed -n '3,5p' /var/log/app.log
2026-10-31 10:01:02 ERROR [PaymentGateway] Connection timeout to payment provider gateway.stripe.local:443
2026-10-31 10:01:05 WARN [OrderService] Payment retry 1 initiated for order 5001
2026-10-31 10:01:12 ERROR [PaymentGateway] Transaction declined: INSUFFICIENT_FUNDS user=101 code=PAY_ERR_04
```

The first command renamed the `ERROR` level to `ALERT` in the output only. The file `app.log` is untouched. The second shows another very useful `sed` command: `-n` turns off automatic printing, and `'3,5p'` prints (`p`) only lines 3–5. When a developer tells you "look at lines 1200–1250 of the log", `sed -n '1200,1250p' file` is the answer.

### 6.2 Masking personal data before sending it

A log or a user export that you attach to a ticket, send to a vendor or paste into an AI assistant may contain **personal data** (e-mails, names, IPs) or **secrets** (tokens, passwords). GDPR and common sense require you to mask them. `sed -E` does it in one line:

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

- The pattern `[a-z._]+@[a-z.]+` matches any simple e-mail address, and the replacement `***@***` hides it. The structure of the file stays intact, so the developer can still reproduce the bug.
- The second command replaces all commas (`g`) with semicolons. That is exactly what you need when you open a CSV in Excel with regional settings (Romanian, German, French…) where the default separator is `;`.

### 6.3 Deleting lines and filtering with `sed`

The `d` (*delete*) command removes the lines that match a pattern. It is the opposite of `p`:

```console
qa@ubuntu:~$ sed '/^#/d; /^$/d' /app/run_tests.sh | head -3
echo "[RUN] T001 login_valid_user ... PASSED"
echo "[RUN] T003 cart_add_product ... FAILED"
echo "ERROR: T003 expected 'Coș (1)' but found 'Coș (0)'" >&2
qa@ubuntu:~$ sed -n '/ERROR/p' /var/log/app.log | wc -l
3
```

`/^#/d` deletes the lines that start with `#` (the comments and the shebang), and `/^$/d` deletes empty lines. The two commands are separated by `;`. The result is the "core" of the script, useful when you compare two versions of a configuration and want to ignore the comments. `sed -n '/ERROR/p'` is the equivalent of `grep ERROR`. You will meet it in old scripts.

| `sed` command | What it does | Example |
|---|---|---|
| `s/a/b/` | replaces the first occurrence on each line | `sed 's/staging/qa/' config.json` |
| `s/a/b/g` | replaces all occurrences | `sed 's/,/;/g' users.csv` |
| `-E 's/re+/x/'` | extended regular expressions | `sed -E 's/[0-9]{4}/****/g'` |
| `-n 'N,Mp'` | prints only lines N–M | `sed -n '100,120p' app.log` |
| `'/re/d'` | deletes the matching lines | `sed '/^#/d' script.sh` |
| `-i.bak '...'` | edits the file, keeps a `.bak` copy | `sed -i.bak 's/true/false/' config.json` |
| `'s/\r$//'` | removes `\r` from Windows files | `sed 's/\r$//' export.csv` |

### 6.4 `sed -i`: editing the file directly, with a safety net

With `-i` (*in place*), `sed` writes the result **back into the file**. It is very useful for preparing test environments, for example when you switch off debug mode before a performance test. But it is also dangerous. That is why you should always use the variant with a backup suffix:

```console
qa@ubuntu:~$ grep debug /app/config.json
  "debug": true,
qa@ubuntu:~$ sed -i.bak 's/"debug": true/"debug": false/' /app/config.json
qa@ubuntu:~$ grep debug /app/config.json /app/config.json.bak
/app/config.json:  "debug": false,
/app/config.json.bak:  "debug": true,
```

`-i.bak` edits `config.json` and keeps the original in `config.json.bak`. `grep` on both files confirms the difference. If something goes wrong, you go back with `mv config.json.bak config.json`.

> 💡 Did you know? `sed -i` is one of the few commands that behave **differently** on Linux and on macOS. GNU sed (Linux) accepts `sed -i 's/a/b/' f`. The BSD variant on macOS requires an argument after `-i`, even an empty one: `sed -i '' 's/a/b/' f`. The form `sed -i.bak 's/a/b/' f`, with the suffix attached to `-i`, works on both. A test script written on a Mac that uses `sed -i ''` will fail on the Linux CI runner.

### 6.5 `xargs`: from a list of lines to command arguments

Many commands don't read from stdin but receive the things they work on as **arguments**: `rm file1 file2`, `wc -l f1 f2`, `echo T003 T005`. `xargs` builds these arguments from the lines it receives through the pipe:

![Fig. 14 — xargs: turns stdin lines into the arguments of a command](/images/sessions/linux-for-testing/lx_s3_en/fig14_xargs.png)

*Fig. 14 — `xargs`: turns stdin lines into the arguments of a command:*

- Without options, `xargs` collects **all** the lines and starts the command **once**, with all of them as arguments.
- `-n 2` starts the command for each group of 2 arguments.
- `-I{}` starts the command once **for each line** and puts the line in place of `{}`, anywhere in the command.
- `-0` reads items separated by the null character (`\0`), not by spaces. It is used together with `find -print0` so that file names containing spaces don't break.
- **Conclusion:** `list | xargs command` means "for each item in the list, run the command", but without writing a loop.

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
qa@ubuntu:~$ grep ',FAILED,' /app/test_results.csv | cut -d, -f1 | xargs -I{} echo "Re-running test {}"
Re-running test T003
Re-running test T005
Re-running test T009
Re-running test T014
qa@ubuntu:~$ printf '%s\n' T001 T002 T003 T004 | xargs -n 2 echo batch:
batch: T001 T002
batch: T003 T004
```

- `ls ... | xargs wc -l` gives a single `wc` with three files and, as a bonus, a **total**.
- `find ... | xargs grep -c ERROR` counts the errors in each log found. The result shows that only `app.log` contains the word `ERROR`. The API log uses `status=5xx` codes, so searching for "ERROR" would have wrongly reported "zero problems".
- With `-I{}`, for each failed test we build a re-run command. Here we only print it with `echo`. In a real project, `echo` would be replaced by `pytest -k {}` or `mvn -Dtest={} test`.
- `-n 2` splits the tests into batches of two, exactly what you do when you want to run tests in parallel on several machines.

### 6.6 The trap of spaces and the "echo first" rule

File names with spaces are the nightmare of pipelines. By default, `xargs` splits on **any whitespace**, so a file called `final report.txt` becomes two arguments: `final` and `report.txt`. See the difference, in a test made safely with `echo` in front of `rm`:

```console
qa@ubuntu:~$ ls /tmp/*.txt | xargs echo rm
rm /tmp/final report.txt /tmp/old_report.txt
qa@ubuntu:~$ find /tmp -name '*.txt' -print0 | xargs -0 -n1 echo rm
rm /tmp/old_report.txt
rm /tmp/final report.txt
```

In the first variant, the `rm` command would have received three arguments: `/tmp/final`, `report.txt` and `/tmp/old_report.txt`. It would have deleted a file it shouldn't have (if there was one called `report.txt` in the current directory) and missed the right one. In the second variant, `find -print0` separates the names with the null character, and `xargs -0` reads them intact: two files, two correct commands.

> 💡 Did you know? To delete files found with `find` you don't need `xargs` at all: `find /tmp -name '*.txt' -delete` or `find /tmp -name '*.txt' -exec rm {} +` handle any name correctly. The golden rule stays the same, though, for any destructive command built from a pipeline: **run it first with `echo` in front**, read what it would do, and only then remove the `echo`.

#### 💡 The QualiAdept Analogy: "The proofreader and the rubber stamp"

`sed` is a publisher's proofreader: they receive the manuscript on a belt, page by page, replace every "staging" with "qa", cut the marked paragraphs and pass on a clean copy. The original stays in the archive, unless you ask them to write directly on it (`-i`), and then a careful editor keeps a photocopy (`.bak`). `xargs` is the clerk with the rubber stamp: they receive a pile of applications and stamp each one, one at a time (`-I{}`) or two at a time (`-n 2`). If someone stapled two applications together (a name with a space), the clerk will stamp them as one. That is why the applications must be clearly separated (`-print0` / `-0`).

---

#### 🕵️ The Tester's Eye: a single space can turn a clean-up into a disaster

In the Bonus Chapter you will read the story of an install script that, because of a single extra space in an `rm -rf` command, deleted the `/usr` directory from its users' computers. When you review a test script that deletes files (cleaning artifacts, resetting test data), check three things: **are variables quoted?** (`rm -rf "$DIR/tmp"`, not `rm -rf $DIR/tmp`), **can the file list contain spaces?** (`-print0` / `-0`) and **what happens if the variable is empty?** (`rm -rf "$DIR"/*` with an empty `DIR` becomes `rm -rf /*`).

---

#### ⌨️ QualiAdept Terminal: preparing a file for another environment

On a real Linux, with the files from `data/`:

1. Print `/app/config.json` with **all** occurrences of `staging` turned into `qa`, without modifying the file.
2. Print the first three lines of the nginx log with the leading IP address replaced by `x.x.x.x`.
3. Print only lines 2–4 of `/app/users.csv`.
4. For each owner who has at least one failed test in `/app/test_results.csv`, print the message `Sending notification to <name>`, once for each.

The solutions are in the Appendix (Exercises 3.6 and 3.7).

## **Chapter 7: From log to test report 📊**

**🧠 Perspective**

You now have all the pieces: streams, redirections, pipes, `grep`, `sort`, `uniq`, `cut`, `awk`, `sed`, `xargs`, `tee`. In this chapter we assemble them into a product the whole team uses: the **execution report** of a test run, generated automatically. It is exactly what a reporting plugin in Jenkins or a "Publish test summary" step in GitHub Actions does behind the scenes. Once you have written one yourself, you will no longer see those tools as black boxes.

### 7.1 The scenario: sprint review in one hour

It is Friday, 11:00. At 12:00 the team presents the sprint. The test lead asks you for "a summary of last night's run: how many tests, how many failed and whose they are, plus what happened in the API". You have two data sources: `/app/test_results.csv` (the test results) and `/var/log/api_access.log` (the API requests made during the run). You have a terminal and one hour. In fact, you need ten minutes.

![Fig. 15 — The report flow: from two data sources to a Markdown report](/images/sessions/linux-for-testing/lx_s3_en/fig15_report_flow.png)

*Fig. 15 — The report flow: from two data sources to a Markdown report:*

- **Source 1**, the results CSV, goes through `tail`, `awk` and `grep -c`, which give totals and the list of failed tests.
- **Source 2**, the API log, goes through `grep`, `cut`, `sort` and `uniq -c`, which give the errors per endpoint and the affected users.
- All outputs are grouped between braces `{ ... }` and redirected **once** to `report.md`.
- **Conclusion:** the report is just a collection of small pipelines, each checked separately, placed one after the other.

### 7.2 Step 1: the intermediate evidence

First thing: you keep the **raw evidence** of the errors, so you can attach it to the ticket. `tee` saves the lines and counts them at the same time:

```console
qa@ubuntu:~$ grep 'status=5' /var/log/api_access.log | tee /tmp/errors_5xx.log | wc -l
6
qa@ubuntu:~$ head -2 /tmp/errors_5xx.log
2026-11-30T09:00:11Z user=ana_qa method=GET path=/api/v1/products status=500 ms=1320
2026-11-30T09:03:04Z user=ana_qa method=POST path=/api/v1/payments status=503 ms=3003
```

Then you look for the slowest requests. `sort -t= -k6,6nr` sorts by duration, `head -3` keeps the podium, and `awk` prints only what matters:

```console
qa@ubuntu:~$ sort -t= -k6,6nr /var/log/api_access.log | head -3 | awk -F'[ =]' '{print $11 " ms", $3, $7}'
3003 ms ana_qa /api/v1/payments
2862 ms mihai_po /api/v1/cart
2416 ms admin_master /api/v1/orders
```

### 7.3 Step 2: the complete report, from a single command

The braces `{ ... }` group several commands so that their output can be redirected **once**. It is much cleaner than ten `>>` and it removes the risk of a stray `>` in the middle. Each piece inside is a pipeline you have already seen in the previous chapters:

```console
qa@ubuntu:~$ {
>   echo "# Execution report – staging"
>   echo
>   echo "Tests run: $(tail -n +2 /app/test_results.csv | wc -l)"
>   echo "Tests failed: $(grep -c ',FAILED,' /app/test_results.csv)"
>   echo
>   echo "## Failed tests, by owner"
>   awk -F, '$4=="FAILED" {print "- " $6 ": " $1 " " $3}' /app/test_results.csv | sort
>   echo
>   echo "## API 5xx errors, by endpoint"
>   grep 'status=5' /var/log/api_access.log | grep -o 'path=[^ ]*' | cut -d= -f2 | sort | uniq -c | sort -rn
>   echo
>   echo "## Users affected by 5xx errors"
>   grep 'status=5' /var/log/api_access.log | grep -o 'user=[a-z_]*' | cut -d= -f2 | sort -u
> } > /tmp/report.md
qa@ubuntu:~$ cat /tmp/report.md
# Execution report – staging

Tests run: 15
Tests failed: 4

## Failed tests, by owner
- ana_qa: T003 cart_add_product
- ana_qa: T005 checkout_card_declined
- ana_qa: T014 search_diacritics_ș_ț
- mihai_po: T009 post_payment_500

## API 5xx errors, by endpoint
      3 /api/v1/payments
      1 /api/v1/products
      1 /api/v1/orders
      1 /api/v1/cart

## Users affected by 5xx errors
admin_master
ana_qa
dan_dev
mihai_po
```

The report answers all of the test lead's questions: 15 tests, 4 failed (3 belong to `ana_qa`, 1 to `mihai_po`), the payments endpoint responsible for half of the `5xx` errors, and four affected users. Since it is written in Markdown, you can paste it directly into a Jira ticket, a pull request or a Confluence page.

Notice also an interesting link between the two sources: the test `T009 post_payment_500` failed (the CSV), and the API log shows `500`/`503` errors precisely on `/api/v1/payments`. That is the kind of correlation a tester brings into a discussion, and one that a plain "4 tests failed" does not show.

### 7.4 Step 3: the report becomes a CI script

What you ran by hand today must run on its own at every build. We put it into a script with three important improvements: `set -euo pipefail` (any error stops the script), checking the input files (with a message on **stderr** and exit status 2) and an exit status that reflects the test results:

```bash
#!/usr/bin/env bash
# build_report.sh – builds the execution report from the test results and the API log
set -euo pipefail

RESULTS="${1:-/app/test_results.csv}"
API_LOG="${2:-/var/log/api_access.log}"
OUT="${3:-/tmp/ci_report.md}"

for f in "$RESULTS" "$API_LOG"; do
  [[ -r "$f" ]] || { echo "ERROR: cannot read $f" >&2; exit 2; }
done

total=$(tail -n +2 "$RESULTS" | wc -l)
failed=$(awk -F, '$4=="FAILED"' "$RESULTS" | wc -l)
errors_5xx=$(grep -c 'status=5' "$API_LOG" || true)

{
  echo "# Execution report"
  echo
  echo "| Metric | Value |"
  echo "|---|---|"
  echo "| Tests run | $total |"
  echo "| Tests failed | $failed |"
  echo "| API 5xx errors | $errors_5xx |"
  echo
  echo "## Failed tests"
  awk -F, '$4=="FAILED" {printf "- %s %s (%s, %d ms)\n", $1, $3, $6, $5}' "$RESULTS"
  echo
  echo "## Users affected by 5xx errors"
  grep 'status=5' "$API_LOG" | grep -o 'user=[a-z_]*' | cut -d= -f2 |
    sort | uniq -c | sort -rn | awk '{printf "- %s (requests: %d)\n", $2, $1}'
} > "$OUT"

echo "Report written: $OUT ($failed tests failed)" >&2
[[ "$failed" -eq 0 ]]
```

A few details deserve an explanation:

- `"${1:-/app/test_results.csv}"` means "the first argument, and if it is missing, the default value". The script works both without arguments and with other files.
- `grep -c ... || true` is needed because of `set -e`: if there is no `5xx` error, `grep -c` prints `0` but ends with status 1, and `set -e` would stop the script precisely in the happy case.
- The "Report written" message goes to **stderr** (`>&2`), so it doesn't mix with the data if someone redirects the script's stdout.
- The last line, `[[ "$failed" -eq 0 ]]`, gives the exit status of the whole script: 0 if no test failed, 1 otherwise. That way, the CI step turns red exactly when it should.

And running it:

```console
qa@ubuntu:~$ bash build_report.sh
Report written: /tmp/ci_report.md (4 tests failed)
qa@ubuntu:~$ echo "exit status: $?"
exit status: 1
qa@ubuntu:~$ cat /tmp/ci_report.md
# Execution report

| Metric | Value |
|---|---|
| Tests run | 15 |
| Tests failed | 4 |
| API 5xx errors | 6 |

## Failed tests
- T003 cart_add_product (ana_qa, 1530 ms)
- T005 checkout_card_declined (ana_qa, 2875 ms)
- T009 post_payment_500 (mihai_po, 3012 ms)
- T014 search_diacritics_ș_ț (ana_qa, 1250 ms)

## Users affected by 5xx errors
- ana_qa (requests: 3)
- mihai_po (requests: 1)
- dan_dev (requests: 1)
- admin_master (requests: 1)
qa@ubuntu:~$ bash build_report.sh /app/missing.csv
ERROR: cannot read /app/missing.csv
qa@ubuntu:~$ echo "exit status: $?"
exit status: 2
```

The script generated the report and ended with status **1**, because there are failed tests: the CI pipeline will be correctly marked as failed, but with the report attached. With an input file that doesn't exist, the error message appeared on stderr, and the exit status **2** says clearly that it is an infrastructure problem, not a test problem.

> 💡 Did you know? CI tools can display such a Markdown report directly. In GitHub Actions, any text appended to the file pointed to by the `$GITHUB_STEP_SUMMARY` variable appears on the run page: `bash build_report.sh; cat /tmp/ci_report.md >> "$GITHUB_STEP_SUMMARY"`. We look at CI pipelines in detail in Session 6.

#### 💡 The QualiAdept Analogy: "The weather forecast"

A weather forecast doesn't show you the millions of measurements from the weather stations. It tells you: "high of 12 degrees, rain in the afternoon, strong wind in the west". Behind it, someone filtered, grouped, averaged and chose what matters. Your test report is the build's weather forecast: from 40 requests and 15 tests, the team learns in 20 seconds of reading where it is "raining" (payments) and whom it affects.

---

#### 🕵️ The Tester's Eye: an automated report must be tested like any other code

The report script is code, and it has bugs like any code. Test it with data you control: a CSV **without** failed tests (the exit status must be 0, and the "Failed tests" section must be empty, not missing), a log **without** `5xx` errors (the report must say "0", not stop), a **missing** file (status 2, clear message) and a CSV with a **changed header** (a new column added in the middle moves `status` from field 4 to field 5, and everything breaks without any error). The session archive contains `tests/run_tests.sh`, which performs these checks automatically.

---

#### 🧪 Reflection Exercise

Our report counts failed tests by the text `FAILED` in column 4. What happens if, in a new version, the test framework writes `failed` (lowercase) or `ERROR` for tests that broke because of the environment rather than the application? How would you change the report so that it distinguishes between a **bug in the application** and an **environment problem**, and why does that distinction matter to the team?

## **Chapter 8: The QualiAdept Decision Matrix 🧭**

**🧠 Perspective**

In this session you learned more than 15 commands and operators. In practice, the problem is not remembering all of them, but quickly picking the right tool for the question you have. The matrix below is the "decision sheet" you can keep next to the terminal.

| Your question | The right tool | Example | When it is NOT the right choice |
|---|---|---|---|
| Which lines contain X? | `grep` | `grep 'status=5' api.log` | when you only need one column of the line |
| How many lines contain X? | `grep -c` | `grep -c ERROR app.log` | when you want the number of occurrences, not of lines (`grep -o X \| wc -l`) |
| Only the matching part | `grep -o` | `grep -o 'user=[a-z_]*'` | when you need the context (the whole line) |
| A column with a simple separator | `cut -d -f` | `cut -d, -f4 results.csv` | multiple spaces, CSV quotes |
| A column of space-aligned text | `awk '{print $N}'` | `awk '{print $(NF-1)}' nginx.log` | when a simple `cut` is enough |
| Filtering by a column's value | `awk 'cond'` | `awk -F, '$5 > 1000'` | searching text anywhere in the line (`grep`) |
| Totals, averages, maximums | `awk ... END` | `awk -F, '{s+=$5} END {print s}'` | complex statistics (Python) |
| Grouping and counting | `sort \| uniq -c \| sort -rn` or `awk 'c[$k]++'` | `cut -d, -f4 f \| sort \| uniq -c` | unsorted data without a `sort` first |
| Unique values | `sort -u` | `grep -o 'user=[a-z_]*' f \| sort -u` | when the original order matters |
| First / last N | `head -n N` / `tail -n N` | `sort -rn \| head -n 3` | `tail -f` for live following (Session 2) |
| Replacing text | `sed 's/a/b/g'` | `sed 's/staging/qa/g' config.json` | structured editing of JSON (`jq`) |
| Editing the file in place | `sed -i.bak` | `sed -i.bak 's/true/false/' cfg` | without a backup or on production |
| An action for each item | `xargs -I{}` | `... \| xargs -I{} echo rerun {}` | names with spaces without `-print0`/`-0` |
| Save and display at once | `tee` / `tee -a` | `./run.sh 2>&1 \| tee run.log` | without `pipefail` if you care about the exit status |
| Separating results from errors | `> out 2> err` | `./run.sh > ok.txt 2> err.txt` | when you want the chronological order (`2>&1`) |
| The whole log in one file | `> f 2>&1` | `./run.sh > full.log 2>&1` | the reverse: `2>&1 > f` |
| Ignoring noise | `> /dev/null` | `curl -s url > /dev/null` | a `2>/dev/null` that hides the cause of a bug |

> 💡 Did you know? For JSON files (API responses, configurations), the right tool is not `sed` or `awk`, but **`jq`**, an "awk for JSON" (`jq '.database.host' config.json`). For complicated CSVs there is `csvkit` or, more simply, a few lines of Python with the `csv` module, which you learned in Python for Test Automation. The command line is excellent for 80% of cases. A good tester also recognises the 20% in which it is time to change tools.

#### 🧪 Reflection Exercise

Pick three questions you often ask about the application you test ("how many orders failed today?", "which user receives the most 401s?", "which test is the slowest?"). For each, find the matching row in the matrix and write the pipeline you would use.

## **Chapter 9: 🛡️ The Tester's Eye & AI Guardrails**

**🧠 Perspective**

AI assistants are excellent at generating Bash one-liners. You ask "how do I count the unique users with errors in the log?" and in two seconds you get a pipeline that looks perfect. The problem is that a wrong pipeline doesn't produce an error: **it produces a wrong number**, which looks just as convincing as a correct one. And a wrong destructive command (`sed -i`, `xargs rm`) doesn't give you a second chance. Your role as a tester is to treat the generated command like code received for code review.

### 9.1 Seven typical mistakes in AI-generated pipelines

| # | AI suggestion (problematic) | What is wrong | The correct version |
|---|---|---|---|
| 1 | `grep -o 'user=[a-z_]*' api.log \| uniq \| wc -l` | `uniq` without `sort` counts wrongly (33 instead of 6) | `... \| sort -u \| wc -l` |
| 2 | `./run_tests.sh 2>&1 > full.log` | reversed order: errors stay on screen | `./run_tests.sh > full.log 2>&1` |
| 3 | `./run_tests.sh \| tee report.txt` as the last CI step | the exit status becomes that of `tee` (0), CI stays green | `set -o pipefail` beforehand |
| 4 | `awk -F, '{s+=$5} END {print s/NR}' results.csv` | the header is counted in `NR`, the average comes out lower | `NR>1 {s+=$5; n++} END {print s/n}` |
| 5 | `grep -c ERROR *.log` as "total errors" | prints one number per file, not a total, and logs with `status=500` don't contain "ERROR" | `cat *.log \| grep -c ERROR` plus searching for `status=5` |
| 6 | `sed -i 's/debug": true/debug": false/' config.json` on a server | no backup, and on macOS the syntax differs | `sed -i.bak '...'` and checking with `grep` |
| 7 | `find . -name '*.log' \| xargs rm` | names with spaces are split, unexpected deletions | `find . -name '*.log' -print0 \| xargs -0 echo rm`, then `-delete` |

### 9.2 The checklist before you run a pipeline you received

1. **Read it from left to right** and say out loud what each segment does. If you can't explain a piece, don't run it.
2. **Run it in pieces.** Cut it after the first `|`, then after the second, and look at the intermediate result.
3. **Check one case by hand.** If the pipeline says "4 users", count them yourself from the filtered lines.
4. **Look for dangerous words:** `rm`, `-i`, `>` to an existing file, `mv`, `chmod -R`, `| sh`, `| bash`. For those, run first with `echo` in front.
5. **Check the exit status** with `echo $?` and `PIPESTATUS`, especially if the pipeline ends up in a CI script.
6. **Test the edge cases:** empty file, missing file, no results, names with spaces, CSV with `\r\n`.
7. **Don't paste real data into the AI chat.** Mask e-mails, IPs and tokens with `sed` first (section 6.2), or give the assistant only 3–4 synthetic lines with the same structure.

#### 🕵️ The Tester's Eye: ask the AI for the test too, not just the command

A better prompt than "write me the command that…" is: "write me the command that… **and three lines of test data to check it with, including an edge case**". The answer forces you to run the pipeline on known data before you run it on the real log. And if the assistant cannot produce an example that confirms its own command, you have learned something important about the command.

---

> 💡 Did you know? A command of the form `curl -s https://example.com/install.sh | bash`, frequently found in documentation and often suggested by AI assistants, downloads a script from the internet and executes it **immediately**, without you having read it. On a test machine connected to the company network, the safe rule is: download (`curl -o install.sh`), read (`less install.sh`) and only then run.

#### ⌨️ QualiAdept Terminal: code review for a one-liner

A colleague sent you, "AI-generated and checked", the pipeline `cat /var/log/api_access.log | grep 500 | cut -d' ' -f2 | uniq | wc -l` and claims 5 users were affected. Run it in pieces, find the two problems and write the correct version. The answer is in the Appendix (Exercise 3.8).

## **Chapter 10: 💻 Interactive Terminal Challenges**

**🧠 Perspective**

Theory without practice fades within days. The challenges below run directly in the **interactive terminal of the LMS** (the Session 3 page on lms.qualiadept.eu): you type the commands in the editor, press **Run** to see the output, then **Check**, and the LMS runs the automatic tests listed for each challenge. Every challenge starts from the same lab file system (`/var/log/app.log`, `/var/log/nginx_access.log`, `/app/users.csv`, `/app/config.json`, an empty `/tmp`), so whatever you created in one challenge is not there in the next.

> 💡 Did you know? The LMS tests check the **result**, not the exact form of your command: the output (stdout), the files you created and, for some challenges, the exit status. Any correct solution passes, not only the one in the Appendix. The reference solutions were also run on **real bash 5.2**, starting from the same files, and their output is shown in the Appendix.

### Challenge 1: The Error Report – stdout and stderr Kept Apart

**Scenario:** The pipeline attaches a text report to the build, and the script’s own technical errors must go to a separate file, not into the report.

**Difficulty:** easy · **Concepts:** > · >> · 2> · wc -l  
**Material:** Session 3 – chapter “💻 Interactive Terminal Challenges”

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

### Challenge 2: Active Users for the Login Test

**Scenario:** The parametrised login test reads its accounts from a text file. Disabled accounts must not appear in the list.

**Difficulty:** easy · **Concepts:** grep · cut -d -f · | · wc -l  
**Material:** Session 3 – chapter “💻 Interactive Terminal Challenges”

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

### Challenge 3: The HTTP Status Code Distribution

**Scenario:** For the regression report you want a quick picture: how many requests succeeded and how many failed with 500.

**Difficulty:** medium · **Concepts:** awk · sort · uniq -c · sort -rn  
**Material:** Session 3 – chapter “💻 Interactive Terminal Challenges”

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

### Challenge 4: How Big Was the 500 Incident?

**Scenario:** The backend team wants a numeric summary of the incident in the ticket, not the whole log.

**Difficulty:** medium · **Concepts:** awk · condiții awk / awk conditions · END · sumă / sum  
**Material:** Session 3 – chapter “💻 Interactive Terminal Challenges”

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

### Challenge 5: The Service With the Most Errors

**Scenario:** At the sprint retrospective you show which component produced the most errors – a one-line, reusable CI pipeline.

**Difficulty:** advanced · **Concepts:** grep · awk · tr -d · sort | uniq -c · head · tee  
**Material:** Session 3 – chapter “💻 Interactive Terminal Challenges”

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

### Challenge 6: CSV Test Data for the Role Test

**Scenario:** The data-driven permissions test needs a small CSV generated from the source of truth, not typed by hand.

**Difficulty:** advanced · **Concepts:** awk -F, · NR>1 · printf / print · >  
**Material:** Session 3 – chapter “💻 Interactive Terminal Challenges”

<LinuxTerminal
  challenge-id="linux-s3-c6"
  :title="linux_s3_c6_title"
  :description="linux_s3_c6_description"
  :initial-code="linux_s3_c6_initialCode"
  :test-cases="linux_s3_c6_tests"
  :solution="linux_s3_c6_solution"
  :hint="linux_s3_c6_hint"
/>

## **Chapter 11: Recap, command sheet and practical mission 🎯**

**🧠 Perspective**

You have travelled the whole road: from McIlroy's 1964 idea to a reporting script that runs in CI. Before the final mission, here is everything on a single page. Keep it at hand during your first weeks, until the recipes become reflexes.

### 11.1 The session's command sheet

| Command / operator | What it does | Example from the session |
|---|---|---|
| `\|` | stdout on the left becomes stdin on the right | `grep 'status=5' api.log \| wc -l` |
| `>` / `>>` | stdout into a file: overwrite / append | `echo "Run 2" >> history.log` |
| `2>` / `2>>` | stderr into a file | `./run_tests.sh 2> errors.txt` |
| `> f 2>&1` / `&> f` | both streams into the same file | `./run_tests.sh > all.txt 2>&1` |
| `< f` | the file becomes stdin | `wc -l < users.csv` |
| `/dev/null` | throws the output away | `./run_tests.sh > /dev/null 2>&1` |
| `$?` | exit status of the last command | `echo $?` → `1` |
| `set -o pipefail` | the pipeline fails if any command fails | `set -euo pipefail` in scripts |
| `tee f` / `tee -a f` | screen and file at once | `./run_tests.sh 2>&1 \| tee run.log` |
| `sort` (`-n -r -u -t -k`) | sorting | `sort -t= -k6,6nr api.log` |
| `uniq` / `uniq -c` | removes / counts adjacent duplicates | `sort \| uniq -c \| sort -rn` |
| `wc -l` | counts lines | `grep ... \| wc -l` |
| `head -n N` / `tail -n N` / `tail -n +2` | first N / last N / without the header | `sort -rn \| head -n 3` |
| `grep -o` / `grep -c` / `grep -E` | only the match / number of lines / extended regex | `grep -o 'user=[a-z_]*'` |
| `cut -d SEP -f N` / `cut -c A-B` | fields / characters | `cut -d, -f1,4 results.csv` |
| `awk -F SEP 'pattern {action}'` | filtering, calculations, grouping | `awk -F, '$4=="FAILED" {print $1}'` |
| `$1 … $NF`, `NR`, `END` | fields, line number, end | `awk '{print $(NF-1)}' nginx.log` |
| `printf` (in awk) | formatted output | `printf "%-5s %6d ms\n", $1, $5` |
| `sed 's/a/b/g'` | replacement | `sed 's/,/;/g' users.csv` |
| `sed -n 'N,Mp'` / `sed '/re/d'` | extracting / deleting lines | `sed -n '3,5p' app.log` |
| `sed -i.bak` | in-place editing, with backup | `sed -i.bak 's/true/false/' config.json` |
| `xargs` / `-n N` / `-I{}` / `-0` | lines into arguments | `... \| xargs -I{} echo "Re-running {}"` |
| `{ ...; } > f` | groups the output of several commands | the report in Chapter 7 |

### 11.2 The five ideas to remember

1. **Data on stdout, messages on stderr, the verdict in the exit status.** CI reads only the exit status.
2. **`> f 2>&1`, not `2>&1 > f`.** Redirections are read from left to right.
3. **`sort` before `uniq`.** The recipe `sort | uniq -c | sort -rn` is your frequency table.
4. **`awk` for columns and calculations, `sed` for replacements, `cut` for simple cuts.** Don't forget to skip the header, and watch out for hidden separators.
5. **Build the pipeline step by step, run destructive commands first with `echo` in front, and put `set -euo pipefail` in every script.**

### 11.3 The practical mission: the sprint report

**Context.** You are the tester of the "Checkout" team. Tomorrow is the sprint review for Sprint 42, and the test lead asks you for a text report of at most 15 lines, generated from a single command, that you can run again after every build.

**Requirements.** The report `/tmp/sprint_report.txt` must contain, in this order:

1. a title: `SPRINT 42 REPORT – staging API`;
2. the total number of requests in `/var/log/api_access.log`;
3. the number of `5xx` errors;
4. the 3 slowest requests: duration, method, path and status, aligned;
5. the users affected by `5xx` errors, on a single line, separated by commas;
6. the number of failed tests in `/app/test_results.csv`, per suite.

The report must be both displayed on screen and saved to the file, in a single run.

**Success criteria.** Your result must contain the correct figures (40 requests, 6 `5xx` errors, 4 affected users, 4 failed tests in 3 suites), and the command must work unchanged on a new log with the same format. For a bonus, turn the command into a script `sprint_report.sh` with `set -euo pipefail` that takes the log and the CSV as arguments.

**Hints.** Group with `{ ...; }`, save with `tee`. For the users line, the command `paste -sd, -` joins the lines received on stdin into a single line, separated by commas. The complete solution, run on real bash, is in the Appendix.

### 11.4 What comes next

In Session 4 we tackle the question you have already seen twice in this session: why a script says **`Permission denied`** and what the exit status **126** means. We will read `rwx` permissions, change them with `chmod` (symbolic and octal), protect SSH keys and secrets files, and see why a test container should not run as `root`.

## **Bonus Chapter: Real incidents 🔥**

**🧠 Perspective**

Every QualiAdept session ends with true stories, because lessons written in lost money, time or data are the ones that stick. The three below are directly linked to what you learned today: the power of composing small tools, the value (and the noise) in logs, and the danger of a single wrong character in a command.

### Incident 1: Doug McIlroy vs. Donald Knuth: 6 lines against 10 pages (1986)

**What happened.** In 1986, Jon Bentley wrote the "Programming Pearls" column in the magazine *Communications of the ACM*. For the June issue he asked **Donald Knuth**, author of the monumental series *The Art of Computer Programming*, to illustrate his "literate programming" method on a simple problem: read a text and print the *k* most frequent words, together with their number of occurrences. Knuth wrote an elegant program of about ten pages, with a data structure built specially for the problem. Bentley then asked **Doug McIlroy** to review it. McIlroy praised the program, but showed that the same problem is solved by a pipeline of **six Unix commands**:

```bash
tr -cs A-Za-z '\n' |
tr A-Z a-z |
sort |
uniq -c |
sort -rn |
sed ${1}q
```

Here is McIlroy's pipeline, run on our application log (with `5` instead of `${1}`):

```console
qa@ubuntu:~$ tr -cs A-Za-z '\n' < /var/log/app.log | tr A-Z a-z | sort | uniq -c | sort -rn | sed 5q
      5 info
      4 user
      3 error
      2 successful
      2 status
```

The first `tr` turns every run of non-letter characters into a new line (each word lands on its own line), the second `tr` lowercases everything, then you recognise the recipe from Chapter 4, and `sed 5q` means "print the first 5 lines and quit", i.e. a `head -n 5` from the 1970s.

**The lesson for testers.** It is not a story about who "won". Knuth's program was more efficient and a masterpiece of documentation. McIlroy's point was different: **a pipeline of tools tested by thousands of people has far fewer places for a bug to hide than ten pages of new code.** When you have to analyse a log or a CSV, first ask whether the problem can be solved by composing existing tools. And conversely: when the pipeline becomes unreadable, it is a sign you need a real script.

### Incident 2: Target: the alarms went off, but were lost in the noise (2013)

**What happened.** In November 2013, attackers who had obtained the access credentials of an HVAC (heating and air-conditioning) contractor got into the network of the US retail chain **Target** and installed malware on the checkout terminals. According to an investigation published by Bloomberg Businessweek in March 2014, the detection system that Target had bought a few months earlier **flagged** the suspicious activity, and the security team monitoring the alerts passed the warnings on. The alerts were not acted on in time, among many others every day. The attack was stopped only after US authorities notified the company, in mid-December. Data from about **40 million cards** and personal information of up to **70 million customers** were compromised, and the costs for the company ran into hundreds of millions of dollars.

**The link with the session.** The information was there, in the logs and in the alerts. What was missing was **filtering**: the ability to separate the important signal from the background noise. It is exactly the problem you solve on a small scale with `grep`, `sort | uniq -c` and a report that puts the top three problems first. A report listing 500 equal warnings helps nobody. One that says "6 `5xx` errors, half of them on payments, 4 users affected" calls for action.

**The lesson for testers.** When you build an automated report or alert, test it for **noise** too, not just for correctness: how many lines does it produce on a normal day? If the answer is "hundreds", people will learn to ignore it, and the day it matters will look like all the others.

![Photo 6 — A Target store in the United States](/images/sessions/linux-for-testing/photos/lx_s3_target.jpg)

*Photo 6 — A Target store in the United States. The 2013 breach started with the credentials of an outside contractor. Source: Winnebaggo, Wikimedia Commons, licence CC0 (public domain dedication) (https://commons.wikimedia.org/wiki/File:Target_store_in_Stuart,_FL.jpg).*

### Incident 3: Bumblebee: an extra space deleted `/usr` (2011)

**What happened.** In 2011, the open-source project **Bumblebee** was bringing Linux support for the dual NVIDIA Optimus graphics found in laptops. Its install script contained a command that was supposed to delete an old configuration directory, `/usr/lib/nvidia-current/xorg/xorg`. Because of a **single space** slipped into the path, the command became:

```bash
rm -rf /usr /lib/nvidia-current/xorg/xorg
```

For the shell, the space separates arguments. `rm` received two paths: the first was **the whole `/usr` directory**, i.e. almost all of the system's programs. Users who ran the script with administrator rights were left with an unusable system. The fix was a one-character commit, and the GitHub discussion under it became one of the best-known (and funniest) in the platform's history.

**The link with the session.** It is the same problem as in section 6.6: **spaces split arguments.** Whether you type a path by hand, build it from a variable or pass it through `xargs`, an unexpected space completely changes the meaning of the command.

**The lesson for testers.** Install and clean-up scripts are production code and deserve the most careful review, precisely because they run rarely and with high privileges. Three habits would have stopped this incident: **running first with `echo` in front**, **quoting paths** and an **automated test** that runs the install script in a throw-away container and then checks that `/usr/bin/bash` still exists. Session 4 adds a fourth: don't run as `root` what doesn't need `root`.

## **Appendix: Solutions**

### Exercise 3.1: a first look at the data (Chapter 1)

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

`app.log` has 9 lines and 3 errors, 2 of them from `PaymentGateway`. The second `grep` receives through the pipe only the lines with `ERROR` and counts the ones that contain `PaymentGateway`.

### Exercise 3.2: exit statuses (Chapter 2)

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
qa@ubuntu:~$ grep ERROR /var/log/missing.log
grep: /var/log/missing.log: No such file or directory
qa@ubuntu:~$ echo $?
2
```

`0` = at least one line found, `1` = ran correctly but found nothing, `2` = error (the file doesn't exist). A test script must treat cases 1 and 2 differently: "no error in the log" is good news, "the log is missing" is an environment problem.

### Exercise 3.3: the run journal (Chapter 3)

```console
qa@ubuntu:~$ echo "Run 1: PASSED" > /tmp/journal.txt
qa@ubuntu:~$ echo "Run 2: FAILED" >> /tmp/journal.txt
qa@ubuntu:~$ echo "Run 3: PASSED" >> /tmp/journal.txt
qa@ubuntu:~$ cat /tmp/journal.txt
Run 1: PASSED
Run 2: FAILED
Run 3: PASSED
qa@ubuntu:~$ cat /tmp/journal.txt | wc -l
3
qa@ubuntu:~$ echo "Run 4: PASSED" >> /tmp/journal.txt
qa@ubuntu:~$ cat /tmp/journal.txt | wc -l
4
```

The first line is written with `>` (creates or empties the file), the following ones with `>>`. For the fourth run you also use `>>`. A `>` would have left only the last line in the file.

### Exercise 3.4: the frequency table (Chapter 4)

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

With `awk '{print $3}'` you extract the level (the third word, after the date and time), and the `sort | uniq -c | sort -rn` recipe does the rest. The components that logged errors are `DatabasePool` and `PaymentGateway`. With `awk '{print $4}'` they come with their square brackets, which you can remove with `tr -d '[]'`. The last three commands show the "no awk" variant, one `grep -c` per level.

### Exercise 3.5: analysing the test run (Chapter 5)

```console
qa@ubuntu:~$ awk -F, '$2=="api" {print $1, $5}' /app/test_results.csv
T007 95
T008 188
T009 3012
T010 77
T013 64
T015 21
qa@ubuntu:~$ awk -F, 'NR>1 {s += $5} END {printf "Total duration: %.2f s\n", s/1000}' /app/test_results.csv
Total duration: 15.09 s
qa@ubuntu:~$ awk -F, 'NR>1 {n[$2]++; d[$2] += $5} END {for (s in n) printf "%-11s %2d tests, average %7.1f ms\n", s, n[s], d[s]/n[s]}' /app/test_results.csv | sort
api          6 tests, average   576.2 ms
regression   5 tests, average  1647.8 ms
smoke        4 tests, average   848.0 ms
```

The run took 15.09 seconds in total. The `regression` suite is the slowest on average (1.6 seconds per test), so it is the first candidate for parallelisation. The `for (s in n)` loop doesn't guarantee the order, which is why the result goes through `sort`.

### Exercise 3.6: preparing a file for another environment (Chapter 6)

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

Notice that `s/staging/qa/g` **also** changed the database host name (`db.staging.local` → `db.qa.local`). Maybe that is exactly what you want, maybe not. A global replacement must always be checked on the result, not just on the intention.

### Exercise 3.7: notifications for owners (Chapter 6)

```console
qa@ubuntu:~$ awk -F, '$4=="FAILED" {print $6}' /app/test_results.csv | sort -u | xargs -I{} echo "Sending notification to {}"
Sending notification to ana_qa
Sending notification to mihai_po
```

`sort -u` guarantees that each owner receives a single notification, even though `ana_qa` has three failed tests.

### Exercise 3.8: code review for a one-liner (Chapter 9)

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

The colleague's pipeline has two problems (plus a useless `cat`):

1. **`grep 500` searches for text, not for a status code.** It catches any line containing "500" anywhere, for example the path `/api/v1/orders/5001` (requests with `401`, `404`, `400`, so no server error), and it misses the `503` errors, which don't contain "500". It found 8 lines, of which only 4 are server errors, including a request from `test_guest`, who had no error at all. The correct pattern, `status=5[0-9]{2}` (with `grep -E`), catches exactly the `5xx` codes.
2. **`uniq` without `sort`** counts the same user several times if their occurrences are not adjacent.

The correct result is **4 affected users**, not 5 (as the colleague reported) and not 7 (what their pipeline actually gives on our data).

### The practical mission: the sprint report (Chapter 11)

```console
qa@ubuntu:~$ {
>   echo "SPRINT 42 REPORT – staging API"
>   echo "Total requests: $(wc -l < /var/log/api_access.log)"
>   echo "5xx errors: $(grep -c 'status=5' /var/log/api_access.log)"
>   echo "Top 3 slowest requests:"
>   sort -t= -k6,6nr /var/log/api_access.log | head -n 3 | awk -F'[ =]' '{printf "  %5d ms  %-5s %s (%s)\n", $11, $5, $7, $9}'
>   echo "Users affected by 5xx: $(grep 'status=5' /var/log/api_access.log | grep -o 'user=[a-z_]*' | cut -d= -f2 | sort -u | paste -sd, -)"
>   echo "Failed tests per suite:"
>   awk -F, '$4=="FAILED" {c[$2]++} END {for (s in c) printf "  %-11s %d\n", s, c[s]}' /app/test_results.csv | sort
> } | tee /tmp/sprint_report.txt
SPRINT 42 REPORT – staging API
Total requests: 40
5xx errors: 6
Top 3 slowest requests:
   3003 ms  POST  /api/v1/payments (503)
   2862 ms  GET   /api/v1/cart (503)
   2416 ms  POST  /api/v1/orders (500)
Users affected by 5xx: admin_master,ana_qa,dan_dev,mihai_po
Failed tests per suite:
  api         1
  regression  2
  smoke       1
```

All figures match the success criteria. `paste -sd, -` joins the four names into a single line, separated by commas (`-s` = serial, `-d,` = the separator). For the bonus variant, the script `solutions/sprint_report.sh` in the archive takes the log and the CSV as arguments (`"${1:-/var/log/api_access.log}"`) and starts with `set -euo pipefail`.

### Solutions to the interactive challenges (Chapter 10)

#### Challenge 1 – The Error Report – stdout and stderr Kept Apart (`linux-s3-c1`)

Reference solution, run on real bash:

```console
qa@ubuntu:~$ echo ERROR REPORT > /tmp/report.txt
qa@ubuntu:~$ grep ERROR /var/log/app.log >> /tmp/report.txt
qa@ubuntu:~$ grep -c ERROR /var/log/app.log >> /tmp/report.txt
qa@ubuntu:~$ cat /var/log/payments.log 2> /tmp/report_errors.txt
qa@ubuntu:~$ wc -l < /tmp/report.txt
5
```

#### Challenge 2 – Active Users for the Login Test (`linux-s3-c2`)

Reference solution, run on real bash:

```console
qa@ubuntu:~$ grep ",active$" /app/users.csv | cut -d, -f2 > /tmp/active_users.txt
qa@ubuntu:~$ wc -l < /tmp/active_users.txt
3
```

#### Challenge 3 – The HTTP Status Code Distribution (`linux-s3-c3`)

Reference solution, run on real bash:

```console
qa@ubuntu:~$ awk '{print $9}' /var/log/nginx_access.log | sort | uniq -c | sort -rn
      4 200
      2 500
      1 201
```

#### Challenge 4 – How Big Was the 500 Incident? (`linux-s3-c4`)

Reference solution, run on real bash:

```console
qa@ubuntu:~$ awk '$9 == 500 {n++; b += $10} END {print n " errors 500, " b " bytes"}' /var/log/nginx_access.log
2 errors 500, 191 bytes
```

#### Challenge 5 – The Service With the Most Errors (`linux-s3-c5`)

Reference solution, run on real bash:

```console
qa@ubuntu:~$ grep ERROR /var/log/app.log | awk '{print $4}' | tr -d '[]' | sort | uniq -c | sort -rn | tee /tmp/top_errors.txt | head -n 1
      2 PaymentGateway
```

#### Challenge 6 – CSV Test Data for the Role Test (`linux-s3-c6`)

Reference solution, run on real bash:

```console
qa@ubuntu:~$ awk -F, 'BEGIN {print "username,role"} NR>1 && $5 == "active" {print $2 "," $4}' /app/users.csv > /tmp/active_roles.csv
qa@ubuntu:~$ cat /tmp/active_roles.csv
username,role
admin_master,admin
elena_tester,qa_engineer
dan_dev,developer
```
