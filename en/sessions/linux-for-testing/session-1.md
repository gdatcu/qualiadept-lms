---
title: "Session 1: First Steps in the Terminal & Navigating the File System"
description: "First steps in the Linux terminal for QA: Bash command anatomy, filesystem tree, pwd, cd, ls, mkdir, cp, mv, rm, and 8 interactive in-browser terminal labs."
---

<script setup>
const challenge1Initial = `# Write commands to create the complete report directory structure
# and navigate into the newly created directory:
`

const challenge1TestCases = [
  {
    name: "Directory /home/qa-tester/reports/artifacts was created",
    type: "file_exists",
    expectedPath: "/home/qa-tester/reports/artifacts"
  },
  {
    name: "Successfully navigated into created directory",
    type: "stdout_exact",
    expected: "/home/qa-tester/reports/artifacts"
  }
]

const challenge1Solution = `mkdir -p /home/qa-tester/reports/artifacts
cd /home/qa-tester/reports/artifacts
pwd
`

const challenge2Initial = `# 1. Create a backup copy of /app/config.json in /home/qa-tester
#    named config_backup.json
# 2. Create an empty log file named test_execution.log in /home/qa-tester
`

const challenge2TestCases = [
  {
    name: "Backup file /home/qa-tester/config_backup.json exists",
    type: "file_exists",
    expectedPath: "/home/qa-tester/config_backup.json"
  },
  {
    name: "Backup file contains expected configuration content",
    type: "file_contains",
    expectedPath: "/home/qa-tester/config_backup.json",
    expected: "qa_ecommerce"
  },
  {
    name: "Log file test_execution.log was created in /home/qa-tester",
    type: "file_exists",
    expectedPath: "/home/qa-tester/test_execution.log"
  }
]

const challenge2Solution = `cp /app/config.json /home/qa-tester/config_backup.json
touch /home/qa-tester/test_execution.log
`

const quick1Initial = `# TODO: Navigate to /var/log, run pwd, and list contents with ls -la
`
const quick1TestCases = [
  {
    "name": "Current directory printed is /var/log",
    "type": "stdout_contains",
    "expected": "/var/log"
  },
  {
    "name": "app.log appears in listing",
    "type": "stdout_contains",
    "expected": "app.log"
  },
  {
    "name": "nginx_access.log appears in listing",
    "type": "stdout_contains",
    "expected": "nginx_access.log"
  }
]
const quick1Solution = `cd /var/log
pwd
ls -la
`

const quick2Initial = `# TODO: Create /tmp/qa_run/screenshots and /tmp/qa_run/summary.txt
`
const quick2TestCases = [
  {
    "name": "Directory /tmp/qa_run/screenshots exists",
    "type": "file_exists",
    "expectedPath": "/tmp/qa_run/screenshots"
  },
  {
    "name": "File /tmp/qa_run/summary.txt exists",
    "type": "file_exists",
    "expectedPath": "/tmp/qa_run/summary.txt"
  }
]
const quick2Solution = `mkdir -p /tmp/qa_run/screenshots
touch /tmp/qa_run/summary.txt
`

const quick3Initial = `# TODO: Copy /app/users.csv to /tmp/users_raw.csv and rename it to /tmp/users_staging.csv
`
const quick3TestCases = [
  {
    "name": "Final file /tmp/users_staging.csv exists",
    "type": "file_exists",
    "expectedPath": "/tmp/users_staging.csv"
  },
  {
    "name": "CSV content is preserved intact",
    "type": "file_contains",
    "expectedPath": "/tmp/users_staging.csv",
    "expected": "elena_tester"
  }
]
const quick3Solution = `cp /app/users.csv /tmp/users_raw.csv
mv /tmp/users_raw.csv /tmp/users_staging.csv
`

// linux-s1-c3
const linux_s1_c3_title = "Challenge 3: Archiving the Log of a Test Run"
const linux_s1_c3_description = "Create the directory /tmp/run_42, then the subdirectory /tmp/run_42/logs, copy /var/log/app.log there as app_run42.log and list the contents of the logs directory."
const linux_s1_c3_hint = "Create the directories one at a time (mkdir /tmp/run_42, then mkdir /tmp/run_42/logs), and give cp the full destination path, including the new file name."
const linux_s1_c3_initialCode = `# 1. Create /tmp/run_42 and /tmp/run_42/logs
# 2. Copy /var/log/app.log to /tmp/run_42/logs/app_run42.log
# 3. List the contents of /tmp/run_42/logs
`
const linux_s1_c3_solution = `mkdir /tmp/run_42
mkdir /tmp/run_42/logs
cp /var/log/app.log /tmp/run_42/logs/app_run42.log
ls /tmp/run_42/logs
`
const linux_s1_c3_tests = [{"name": "The /tmp/run_42/logs directory exists", "type": "file_exists", "expectedPath": "/tmp/run_42/logs"}, {"name": "The log copy exists", "type": "file_exists", "expectedPath": "/tmp/run_42/logs/app_run42.log"}, {"name": "The copy contains the deadlock error", "type": "file_contains", "expected": "Deadlock detected", "expectedPath": "/tmp/run_42/logs/app_run42.log"}, {"name": "The listing shows the copied file", "type": "stdout_contains", "expected": "app_run42.log"}]

// linux-s1-c4
const linux_s1_c4_title = "Challenge 4: Navigating with Relative Paths Only"
const linux_s1_c4_description = "Starting from /home/qa-tester, reach /var/log using a relative path with .., confirm the location with pwd, then display /app/config.json, again with a relative path starting from /var/log."
const linux_s1_c4_hint = "From /home/qa-tester, go up two levels with ../.. to reach the root. From /var/log, ../../app/config.json leads to /app/config.json."
const linux_s1_c4_initialCode = `# You are in /home/qa-tester
# 1. Go to /var/log using a relative path (no leading /)
# 2. Print the current directory
# 3. Display /app/config.json with a relative path
`
const linux_s1_c4_solution = `cd ../../var/log
pwd
cat ../../app/config.json
`
const linux_s1_c4_tests = [{"name": "pwd confirms /var/log", "type": "stdout_regex", "expected": "(^|\\n)/var/log(\\n|$)"}, {"name": "The configuration was displayed", "type": "stdout_contains", "expected": "qa_ecommerce"}, {"name": "The last command succeeded", "type": "exit_code", "expected": 0}]

// linux-s1-c5
const linux_s1_c5_title = "Challenge 5: Cleaning Up After an Old Test Run"
const linux_s1_c5_description = "Keep only the summary of run 41: move /tmp/run_41/summary.txt to /tmp/archive/summary_41.txt (create the archive folder), then delete the whole /tmp/run_41 directory and list /tmp."
const linux_s1_c5_hint = "mkdir -p /tmp/archive, then mv /tmp/run_41/summary.txt /tmp/archive/summary_41.txt, then rm -r /tmp/run_41 and ls /tmp."
const linux_s1_c5_initialCode = `# Setup (do not change): the artefacts of run 41
mkdir -p /tmp/run_41/screenshots
touch /tmp/run_41/screenshots/login_fail.png
echo "Run 41: 12 passed, 1 failed (login)" > /tmp/run_41/summary.txt
# TODO 1: create /tmp/archive and move summary.txt there as summary_41.txt
# TODO 2: delete the /tmp/run_41 directory with all its content
# TODO 3: list /tmp
`
const linux_s1_c5_solution = `# Setup (do not change): the artefacts of run 41
mkdir -p /tmp/run_41/screenshots
touch /tmp/run_41/screenshots/login_fail.png
echo "Run 41: 12 passed, 1 failed (login)" > /tmp/run_41/summary.txt
mkdir -p /tmp/archive
mv /tmp/run_41/summary.txt /tmp/archive/summary_41.txt
rm -r /tmp/run_41
ls /tmp
`
const linux_s1_c5_tests = [{"name": "The summary was archived", "type": "file_contains", "expected": "12 passed, 1 failed", "expectedPath": "/tmp/archive/summary_41.txt"}, {"name": "/tmp/run_41 no longer exists", "type": "file_not_exists", "expectedPath": "/tmp/run_41"}, {"name": "The listing shows the archive folder", "type": "stdout_contains", "expected": "archive"}]
</script>

# **Session 1: First Steps in the Terminal & Navigating the File System**

<CourseProgress :total="6" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/linux-for-testing/session-1-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View course handbook (PDF)</a>
  <a href="/downloads/linux-for-testing/session-1-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download session scripts (ZIP)</a>
</div>


Welcome to **Linux for Testing**! Over the next six sessions we turn the "black screen" from an intimidating place into the fastest diagnostic tool a tester has. You are not learning Linux as a system administrator. You are learning it as a QA engineer: to find evidence, prepare test data, run automated suites and understand why a pipeline failed.

**By the end of this session you will be able to:**

- explain why almost every test environment (servers, containers, CI runners) runs Linux and why a tester needs the command line;
- read the prompt and break any command down into **command**, **options** and **arguments**;
- find your way around the Linux file system (`/var/log`, `/etc`, `/home`, `/tmp`, `/app`) without getting lost;
- navigate with `pwd`, `cd` and `ls`, using absolute and relative paths and the `~`, `.`, `..` and `-` shortcuts;
- create, copy, move and delete files and directories (`mkdir -p`, `touch`, `cp -r`, `mv`, `rm -rf`) **safely**;
- use file patterns (`*`, `?`, `[ ]`, `{ }`), the built-in help (`--help`, `man`), Tab completion and the command history;
- review commands suggested by an AI assistant with a critical eye before you run them.

> 💡 Did you know? Every command in this session was **run on real bash** (GNU Bash 5.2, GNU coreutils 9.4, the same toolset as Ubuntu 24.04) inside a lab root directory that reproduces the files of the LMS terminal. The outputs you see are the real ones. Where a command cannot run in the lab (for example `man` or the keyboard shortcuts), we tell you explicitly that the example is illustrative.

## **Chapter 1: Why Linux in QA? 🐧**

**🧠 Perspective**

In the QA Manual Masterclass you learned to test an application through its interface: forms, buttons, error messages. In the IT Masterclass (Session 4) you saw what an operating system does "under the hood": processes, memory, files. This course connects the two worlds. The application you test does not live in the browser, it lives on a server. And that server, in more than 9 cases out of 10, runs Linux and has neither a mouse nor a screen. The only way in is the terminal.

### 1.1 Where the software you test "lives"

Think about the journey of a code change, from the developer's laptop to the user. Almost every stop on the way is a Linux machine:

![Fig. 1 — Where a tester meets Linux on the journey of a code change](/images/sessions/linux-for-testing/lx_s1_en/fig01_linux_in_qa.png)

*Fig. 1 — Where a tester meets Linux on the journey of a code change:*

- **The laptop** may run Windows or macOS, but the code goes to a **Git repository** hosted on Linux servers.
- **The CI runner** (GitHub Actions, GitLab CI, Jenkins) that runs the automated tests is, by default, an `ubuntu-latest` machine.
- **The Docker containers** running the application and the database almost always start from a Linux image (Ubuntu, Debian, Alpine).
- **Staging** and **production** are Linux servers in the cloud.
- **The takeaway:** if you want to see what really happened when a test failed, you need to look at one of these machines. And you do it from the terminal.

Here are a few real situations in which a tester opens the terminal:

| Situation | What the tester does in the terminal |
|---|---|
| An API test gets `500 Internal Server Error` | looks for the exception in the server logs in `/var/log` |
| The CI pipeline fails only on the runner, not locally | reads the job log and reproduces the commands on the same Linux image |
| Test data (CSV, JSON) must be prepared | creates, copies and checks the files directly on the server |
| The application does not start after a deploy | checks whether the process is running and the port is taken (Session 5) |
| A test script says `Permission denied` | checks and fixes the permissions (Session 4) |

### 1.2 A short history: from Unix to Linux

The command line you use today is more than 50 years old. In 1969, at **Bell Labs** in Murray Hill (New Jersey), Ken Thompson and Dennis Ritchie wrote the first **Unix** on a PDP-7 minicomputer that nobody was using any more. A few years later they rewrote it in C, the language Ritchie had invented, and so Unix could be moved to any computer.

![Photo 1 — The Bell Telephone Laboratories building in Murray Hill, New Jersey, in 1942](/images/sessions/linux-for-testing/photos/lx_s1_bell_labs.jpg)

*Photo 1 — The Bell Telephone Laboratories building in Murray Hill, New Jersey, in 1942. Unix, the C language and many of the commands in this course were born here. Source: Gottscho-Schleisner Collection (Library of Congress), Wikimedia Commons / Library of Congress, public domain (https://commons.wikimedia.org/wiki/File:Bell_Telephone_Laboratory,_Murray_Hill,_New_Jersey._LOC_gsc.5a17937.jpg).*

![Photo 2 — A DEC PDP-7 minicomputer, the model the first Unix was written on](/images/sessions/linux-for-testing/photos/lx_s1_pdp7.jpg)

*Photo 2 — A DEC PDP-7 minicomputer (a machine under restoration in Oslo, 2004), the model on which Ken Thompson wrote the first Unix in 1969. Source: Matias Fjeld (matiashf), Wikimedia Commons, CC BY-SA 3.0 (https://commons.wikimedia.org/wiki/File:Pdp-7-oslo-2004.jpeg).*

The Unix ideas have barely changed: **everything is a file**, **small programs that do one thing well** and **plain text as the common language** between programs. You will recognise them in every command of this course.

In 1991 a 21-year-old Finnish student, **Linus Torvalds**, announced on a discussion group that he was working on a free operating system, "just a hobby". His kernel, combined with the tools of the **GNU** project (bash, ls, cp, grep…), became what we call **Linux** today.

![Photo 3 — Linus Torvalds, creator of the Linux kernel](/images/sessions/linux-for-testing/photos/lx_s1_torvalds.jpg)

*Photo 3 — Linus Torvalds, creator of the Linux kernel, at the Australian Linux conference in Perth (January 2003). Source: Alex Dawson, Wikimedia Commons (via Flickr), CC BY-SA 2.0 (https://commons.wikimedia.org/wiki/File:Linus_Torvalds,_2002,_Australian_Linux_conference.jpg).*

> 💡 Did you know? When you type `ls` or `cp` you are not running "Linux", you are running programs from the **GNU coreutils** project. That is why you will sometimes see the name "GNU/Linux". macOS has commands with the same names, but they are the BSD variants, with slightly different options. Everything we learn here is the GNU variant, the one on Linux servers.

### 1.3 Distributions: which Linux you will meet

A **"Linux"** you install is really a **distribution**: the Linux kernel plus a set of programs, a package manager and default settings. The basic commands in this course are the same on all of them.

| Distribution | Where you meet it as a tester | Package manager |
|---|---|---|
| **Ubuntu** | GitHub Actions runners, many staging servers, WSL on Windows | `apt` |
| **Debian** | official Docker images (for example `python:3.12`, `node:22`) | `apt` |
| **Alpine** | very small Docker images (`*-alpine`), fast pipelines | `apk` |
| **RHEL / Rocky / Amazon Linux** | corporate servers, AWS | `dnf` / `yum` |

The LMS terminal and our lab simulate an **Ubuntu** server. You can always check which distribution you are on by reading a file:

```console
qa-tester@linux-sandbox:~$ cat /etc/os-release
NAME="Ubuntu"
VERSION="22.04.4 LTS (Jammy Jellyfish)"
ID=ubuntu
PRETTY_NAME="Ubuntu 22.04.4 LTS"
```

#### 🕵️ The Tester's Eye: "works on my machine" usually has an explanation in the terminal

The most common reason a test passes locally and fails in CI is not "magic", it is a difference in the environment: another distribution, another Python or Java version, another time zone, a missing file. The first thing you do in a failed job is find out **what it runs on**: `cat /etc/os-release`, `uname -a`, `python3 --version`. A bug report that contains these three lines saves the developer an hour of guessing.

### 1.4 Headless: no screen, only text

A server in a data centre has no monitor, keyboard or mouse. We say it is **"headless"**. You connect to it remotely, over **SSH** (Secure Shell), and you get exactly one thing: a terminal.

![Photo 4 — Rows of servers in a data centre: none of them has a monitor](/images/sessions/linux-for-testing/photos/lx_s1_datacenter.jpg)

*Photo 4 — Rows of servers in a data centre: none of them has a monitor. Source: Victor Grigas, Wikimedia Commons, CC BY-SA 3.0 (https://commons.wikimedia.org/wiki/File:Wikimedia_Foundation_Servers-8055_35.jpg).*

For a tester this has three practical consequences:

1. **There is no "Explorer" window.** You only see files by listing them with `ls` and reading them with `cat`, `less` or `tail`.
2. **Everything is text.** Logs, configuration, test reports: all of them can be searched, filtered and compared with commands (Sessions 2 and 3).
3. **Everything can be automated.** Anything you did by hand in the terminal can become a script that runs on its own in CI (Session 6).

#### 💡 The QualiAdept Analogy: "The car's diagnostic port"

A car's dashboard shows you a few simple things: speed, fuel level, a red light that comes on. That is the graphical interface. When the light comes on, the mechanic does not look at the dashboard, he plugs a reader into the **diagnostic port** under the steering wheel and reads the exact error codes. The terminal is the server's diagnostic port. The application's interface tells you "An error occurred". The terminal tells you **which** error, **when** and **why**.

#### 🧪 Reflection exercise

Think about the last bug you reported or saw reported. What information was missing from the report that could have been found in the server logs or in the environment configuration? Write down three things you would have checked if you had had access to the server's terminal.

## **Chapter 2: The Terminal and the Anatomy of a Command ⌨️**

**🧠 Perspective**

In the IT Masterclass you learned that the operating system sits between you and the hardware. In this chapter we see how you actually talk to it. Not with clicks, but with short sentences that follow a very strict grammar. Once you learn the grammar (command, options, arguments), you will be able to read and understand any command, even one you have never seen before.

### 2.1 Terminal, shell, Bash: who does what

Three words are often used as synonyms, but they mean different things:

![Fig. 2 — The terminal, the shell and the kernel: who does what](/images/sessions/linux-for-testing/lx_s1_en/fig02_terminal_shell_kernel.png)

*Fig. 2 — The terminal, the shell and the kernel: who does what:*

- **The terminal** is the window: the program that displays text and receives what you type (Windows Terminal, GNOME Terminal, iTerm2, the VS Code terminal or the one in the LMS).
- **The shell** is the interpreter: it reads the line you typed, "translates" it and starts the right programs. The most common shell on Linux is **Bash** (Bourne Again SHell). Others are `sh`, `zsh` (the default on macOS) and `fish`.
- **The kernel** does the real work: it opens files, starts processes, talks to the disk and the network.
- **The programs** (`ls`, `grep`, `cp`) are ordinary files on disk that the shell finds and starts.

![Photo 5 — A DEC VT100 terminal (1978), the ancestor of today's terminal window](/images/sessions/linux-for-testing/photos/lx_s1_vt100.jpg)

*Photo 5 — A DEC VT100 terminal (1978), the ancestor of today's terminal window. Source: Jason Scott, Wikimedia Commons (via Flickr), CC BY 2.0 (https://commons.wikimedia.org/wiki/File:DEC_VT100_terminal.jpg).*

> 💡 Did you know? The window you open today is called a "terminal emulator" because it literally imitates a physical device: a keyboard and a screen connected by a cable to a computer in another room. Many of the colour and cursor-movement codes that programs use today come straight from the VT100 terminal.

You can always find out which shell you are using:

```console
qa-tester@linux-sandbox:~$ echo $SHELL
/bin/bash
qa-tester@linux-sandbox:~$ bash --version | head -n 1
GNU bash, version 5.2.21(1)-release (x86_64-pc-linux-gnu)
```

### 2.2 The prompt: the first thing you read

Before every command, the shell shows you the **prompt**. It is not decoration: it tells you who you are, on which machine and where you are.

![Fig. 3 — Anatomy of the Bash prompt](/images/sessions/linux-for-testing/lx_s1_en/fig03_prompt_anatomy.png)

*Fig. 3 — Anatomy of the Bash prompt:*

- **`qa-tester`** is the user you are logged in as.
- **`@linux-sandbox`** is the machine's name (hostname). On a real server it might be `staging-api-02`.
- **`:~`** is the current directory. The tilde `~` means "your home directory", that is `/home/qa-tester`.
- **`$`** shows that you are a regular user. If you see **`#`**, you are **root**, the administrator with full powers. Be twice as careful.

In all the examples in this course, the text after `$` is what you type and the lines below it are the computer's answer.

#### 🕵️ The Tester's Eye: check the prompt before any destructive command

QA teams often work with several terminals open: one on staging, one on a local container, maybe one on production (read-only!). Before you delete or change anything, read the prompt: is it the right **machine**? The right **user**? The **directory** you think you are in? The most expensive mistakes in operations happened in a terminal open on the wrong machine.

### 2.3 The grammar of a command: command, options, arguments

Every Bash command has the same structure. We learn it once and use it for the whole course:

![Fig. 4 — Anatomy of a command: command, options, arguments](/images/sessions/linux-for-testing/lx_s1_en/fig04_command_anatomy.png)

*Fig. 4 — Anatomy of a command: command, options, arguments:*

- **The command** (`ls`) is the verb: what you want to do. It is the first word on the line.
- **The options** (or flags, `-l`, `-a`, `--human-readable`) are the adverbs: **how** to do it. They start with `-` (short form, one letter) or `--` (long form, a word).
- **The arguments** (`/var/log`) are the object: **what** the command acts on. Usually files or directories.
- **Spaces separate the words.** That is why `ls -la` and `ls - la` are completely different commands.

Short options can be **combined**: `ls -l -a -h` is the same as `ls -lah`. Long options are easier to read in a script, which is why you will see them often in CI:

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

The three commands above do exactly the same thing. Notice also what an **error** looks like: the command tells you clearly what it could not do, and the output still appears in the terminal.

```console
qa-tester@linux-sandbox:~$ ls /var/logs
ls: cannot access '/var/logs': No such file or directory
```

The message `No such file or directory` is the most common error message in Linux. Most of the time it means a typo (here, `logs` instead of `log`) or a current directory different from the one you thought.

And now the version with one extra space, `ls - la`. The shell sees three words, so `ls` receives two "files", `-` and `la`, which do not exist:

```console
qa-tester@linux-sandbox:~$ ls - la /var/log
ls: cannot access '-': No such file or directory
ls: cannot access 'la': No such file or directory
/var/log:
app.log
nginx_access.log
```

### 2.4 First commands: who am I, where am I, what am I running

A few short commands tell you everything you need to know about the environment you just landed in. Run them every time you log in to a new machine:

```console
qa-tester@linux-sandbox:~$ whoami
qa-tester
qa-tester@linux-sandbox:~$ hostname
0e598d9ff9cc
qa-tester@linux-sandbox:~$ pwd
/home/qa-tester
qa-tester@linux-sandbox:~$ date +%F
2026-12-05
qa-tester@linux-sandbox:~$ uname -s -r
Linux 6.8.0-137-generic
qa-tester@linux-sandbox:~$ echo "Hello, QA!"
Hello, QA!
```

- **`whoami`** prints the current user.
- **`hostname`** prints the machine's name. Our lab runs inside a container, and its name is an automatically generated identifier (a 12-character hexadecimal string). That is exactly what you will also see inside a Docker container. On a regular server you would see something like `staging-api-02`.
- **`pwd`** (print working directory) prints the directory you are in.
- **`date +%F`** prints the date as `YYYY-MM-DD`, perfect for naming result folders.
- **`uname -s -r`** prints the system and the kernel version.
- **`echo`** prints the text it receives. You will use it a lot in scripts.

### 2.5 How to ask for help: --help, man, type

Nobody remembers every option. A good tester knows **where to look**. You have three built-in sources:

![Fig. 5 — The help ladder: from the quick answer to the full documentation](/images/sessions/linux-for-testing/lx_s1_en/fig05_help_ladder.png)

*Fig. 5 — The help ladder: from the quick answer to the full documentation:*

- **`command --help`** gives a quick summary, right in the terminal. It works for almost all GNU commands.
- **`man command`** opens the full manual. Navigate with the arrow keys, search with `/word`, quit with `q`.
- **`type command`** tells you what a word really is: a program on disk, a shell built-in command or an alias.
- **Online documentation** (for example `man7.org`) and, carefully, AI assistants come only after that.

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

Notice the difference: `cd` is a shell **built-in** command, because it has to change the directory of the shell itself, while `ls` is a separate program, located in `/usr/bin`.

The `man` command is not installed in our lab, but on any full Ubuntu it looks like this (**illustrative** output):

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

> 💡 Did you know? Minimal Docker images (Ubuntu "minimized", Alpine) often come **without** the `man` pages, to keep them small. Inside a container, `--help` is your safest friend.

### 2.6 Speed: Tab completion and the command history

Experienced testers type very little in the terminal. They let the shell type for them. The shortcuts below work in Bash on any server (they are interactive, so we cannot run them in the lab):

![Fig. 6 — The keyboard shortcuts that save you hours](/images/sessions/linux-for-testing/lx_s1_en/fig06_shortcuts.png)

*Fig. 6 — The keyboard shortcuts that save you hours:*

- **Tab** completes command, file and directory names. Pressed twice, it shows all possible candidates.
- **Up / Down arrow** walks through previous commands.
- **Ctrl+R** searches the history for a text fragment (for example `grep`).
- **Ctrl+C** stops the command that is running now. **Ctrl+L** clears the screen.
- **Ctrl+A / Ctrl+E** move the cursor to the start and the end of the line.

The `history` command shows the commands you ran before, numbered (**illustrative** output):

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

`!102` runs command number 102 again, and `!!` runs the last command again.

#### 🕵️ The Tester's Eye: the history is evidence too

The command history is a record of the steps you took. When you reproduce a bug on the server, copy the commands from `history` straight into the report, under "Steps to reproduce". Be careful about one thing: if you typed a password or a token in a command, it stays in the history (usually in the hidden file `~/.bash_history`). Never put secrets directly on the command line.

| Shortcut | What it does | When you use it |
|---|---|---|
| `Tab` | auto-completes | in almost every command |
| `↑` / `↓` | previous / next command | repeating a command with a small change |
| `Ctrl+R` | searches the history | "what was that command from last week?" |
| `Ctrl+C` | stops the current command | a command that never finishes |
| `Ctrl+L` or `clear` | clears the screen | before a demo or a screenshot |
| `history`, `!N`, `!!` | lists and repeats commands | the steps to reproduce in a bug report |

#### 🧪 Reflection exercise

Open the LMS terminal and run `whoami`, `pwd` and `cat /etc/os-release`. Then try a command with a deliberate typo (for example `lss`). What message do you get? How would you describe it in a bug report so that it is clear to someone who is not next to you?

## **Chapter 3: The Map of the File System 🗺️**

**🧠 Perspective**

On Windows you got used to `C:\`, `D:\` and "My Documents". Linux has a single root, `/`, and everything starts from it: disks, configuration, logs, even information about processes. For a tester this map is like the map of a warehouse: if you know which shelf holds the logs, the configuration and the application data, you find a piece of evidence in seconds, not minutes.

### 3.1 One tree, one root

The Linux file system is a **tree** with the root at the top. The root is written `/` (slash), and every directory below it has a role defined by a standard called the **FHS** (Filesystem Hierarchy Standard). Thanks to it, logs live in `/var/log` on almost every server, no matter who installed it.

![Fig. 7 — The map of the Linux file system, from a tester's point of view](/images/sessions/linux-for-testing/lx_s1_en/fig07_fhs_map.png)

*Fig. 7 — The map of the Linux file system, from a tester's point of view:*

- **`/var/log`** holds the logs: the first place you look when something failed.
- **`/etc`** holds the configuration of the system and its services (`hosts`, `os-release`, `nginx/`).
- **`/home/<user>`** is your home directory, the place for scripts, notes and reports.
- **`/tmp`** is the shared temporary space. It is wiped on reboot, so it is perfect for single-use test data.
- **`/app`** or **`/opt/<application>`** hold, by convention, the application code, especially in containers.
- **`/usr/bin`** holds the programs (`ls`, `grep`, `python3`), and **`/proc`** exposes information about processes as files.

You can see the first level of the tree with `ls /`:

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

On a real server the list is a bit longer (`lib`, `mnt`, `media`, `run`, `sbin`, `sys`…). The LMS terminal keeps only the directories you need in the challenges: `/home`, `/var`, `/app`, `/tmp` and `/etc`.

### 3.2 The directories a tester uses

| Directory | What you find there | Why it matters to you as a tester |
|---|---|---|
| `/` | the root | the starting point of every absolute path |
| `/var/log` | system and application logs | errors, exceptions, HTTP requests, evidence for bugs |
| `/etc` | configuration (`hosts`, `os-release`, `nginx/`, `ssh/`) | you check the settings of the test environment |
| `/home/qa-tester` (`~`) | your files | scripts, reports, backup copies |
| `/tmp` | temporary files, shared by everyone | single-use test data, intermediate results |
| `/app`, `/opt`, `/srv` | the installed application | configuration and data files of the application under test |
| `/usr/bin`, `/usr/local/bin` | programs | you find out which tools are installed (`ls /usr/bin`) |
| `/proc` | live information about processes and the system | memory, CPU, processes (Session 5) |
| `/root` | the administrator's home directory | usually you have no access, and that is fine |

Let us look at the three places we will use most: the logs, the application and the home directory.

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

### 3.3 "Everything is a file"

One of the core ideas of Unix is that almost everything shows up as a text file you can read. The local network configuration, for example, is a file a few lines long:

```console
qa-tester@linux-sandbox:~$ cat /etc/hosts
127.0.0.1 localhost
127.0.1.1 qa-runner
10.0.0.15 api.internal.local
```

For a tester this file matters: if `api.internal.local` points to the wrong address, all API tests hit a different server than the one you think. The application configuration is a file too:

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

Notice `"debug": true` and `"environment": "staging"`. When a test behaves strangely, checking which environment and which settings the application runs with is a two-second step that can save you a day of investigation.

#### 🕵️ The Tester's Eye: configuration is a testable requirement too

A `"debug": true` left on production often means error messages that expose internal details (paths, versions, SQL queries) to anyone. A tester who reads the environment's configuration files can find such problems **before** the release. Add to the release checklist: "The production configuration file has `debug` disabled and contains no plain-text passwords".

### 3.4 Case matters, extensions do not

Two differences from Windows will surprise you at first:

1. **Linux distinguishes between upper and lower case.** `Report.txt` and `report.txt` are two different files that can sit in the same directory.
2. **The extension does not decide the file type.** `.txt`, `.log` or `.sh` are just conventions for humans. A script can run without an extension, and a `.png` file may actually contain text.

```console
qa-tester@linux-sandbox:/tmp$ touch Report.txt report.txt REPORT.TXT
qa-tester@linux-sandbox:/tmp$ ls
REPORT.TXT
Report.txt
report.txt
qa-tester@linux-sandbox:/tmp$ cat Reprot.txt
cat: Reprot.txt: No such file or directory
```

Three different files, and `Reprot.txt` (a typo) does not exist. The `file` command tells you what a file **really** contains, whatever its extension:

```console
qa-tester@linux-sandbox:/tmp$ echo "I am not an image" > screenshot.png
qa-tester@linux-sandbox:/tmp$ file screenshot.png
screenshot.png: ASCII text
qa-tester@linux-sandbox:/tmp$ file /etc/hosts
/etc/hosts: ASCII text
```

The `file` command is not installed in our lab or in the LMS terminal, so the output above is **illustrative** (checked statically against the `file(1)` manual). On Ubuntu you install it with `sudo apt install file`, and it is often missing from minimal Docker images.

> 💡 Did you know? Case problems are a classic source of "works on the laptop, fails on the server" bugs. On Windows and (by default) on macOS, `import Utils` finds the file `utils.py`. On a Linux runner it does not, and the build fails. When you see `No such file or directory` for a file that "definitely exists", check the capital letters.

#### 🧪 Reflection exercise

Without running anything, write down which directory you would look in for: (a) the log of an nginx web server, (b) the IP address the name `api.internal.local` points to, (c) a CSV file with test data you created today for a single run, (d) the configuration of the application inside a container. Then check your answers against the table in section 3.2.

## **Chapter 4: Getting Your Bearings: pwd, cd, ls 🧭**

**🧠 Perspective**

In the Python course you worked with file paths in code (`open("data/users.csv")`) and you may have got a `FileNotFoundError` that "made no sense". Most of the time the reason was the current directory: the script ran from a different place than you thought. In this chapter you learn the three commands that solve the problem for good: where am I, how do I move and what do I see here.

### 4.1 pwd: where am I?

`pwd` prints the full path of the current directory. When you log in, you start in your home directory:

```console
qa-tester@linux-sandbox:~$ pwd
/home/qa-tester
```

Remember a simple rule: **if you are not sure where you are, run `pwd`**. It costs one second.

### 4.2 cd: absolute and relative paths

`cd` (change directory) moves you to another directory. You can tell it where to go in two ways:

![Fig. 8 — Absolute and relative path to the same file](/images/sessions/linux-for-testing/lx_s1_en/fig08_abs_vs_rel.png)

*Fig. 8 — Absolute and relative path to the same file:*

- An **absolute path** starts with `/` and always starts from the root: `/var/log/app.log`. It works the same no matter where you are.
- A **relative path** does not start with `/` and starts from the current directory: if you are in `/var`, then `log/app.log` leads to the same file.
- **`..`** means "the parent directory", so from `/home/qa-tester` the path `../../var/log` goes up twice and down into `var/log`.
- **The rule for scripts:** in CI, use absolute paths or paths built from a known variable. Relative paths depend on where the script was started from.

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

### 4.3 The shortcuts: ~, ., .., - and cd with no arguments

![Fig. 9 — The Bash navigation shortcuts](/images/sessions/linux-for-testing/lx_s1_en/fig09_cd_shortcuts.png)

*Fig. 9 — The Bash navigation shortcuts:*

- **`~`** means your home directory. `cd ~` and a plain `cd` both take you home.
- **`.`** means the current directory. You will use it when copying (`cp /app/users.csv .`) and when running scripts (`./run_tests.sh`).
- **`..`** means one level up.
- **`-`** means the previous directory: `cd -` takes you back to where you came from and prints the path.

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

> 💡 Did you know? `cd -` is the life-saver of the tester who jumps between the log directory and the test-script directory. On any real Bash server it works exactly as shown above. If an older version of the LMS terminal answers with an error, it is a limitation of the simulator, not of Linux.

### 4.4 ls in detail: what do I see here?

`ls` (list) shows the contents of a directory. Without options it shows only the names, and with options it becomes an investigation tool:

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

The long format (`-l`) is the one you will read every day. Each column has a precise meaning:

![Fig. 10 — How to read an ls -l line](/images/sessions/linux-for-testing/lx_s1_en/fig10_ls_l_anatomy.png)

*Fig. 10 — How to read an ls -l line:*

- **`-rw-r--r--`**: the first character is the type (`-` file, `d` directory, `l` link), followed by the permissions for the owner, the group and everybody else (Session 4).
- **`1`** is the number of (hard) links. You can ignore it for now.
- **`qa-tester qa-tester`** are the owner and the group.
- **`809`** is the size in bytes. With `-h` it becomes `809` or `1.2K`, `3.4M`, easy to read.
- **`Oct 31 10:00`** is the date of the last modification. It is essential when you look for "what changed since the last run".
- **`app.log`** is the name.

The `ls` options you will use most:

| Option | What it does | Example of use in QA |
|---|---|---|
| `-l` | long format (permissions, owner, size, date) | you check whether a log was modified recently |
| `-a` | also shows hidden files (those starting with `.`) | you find `.env`, `.git`, `.pytest_cache` |
| `-h` | human-readable sizes (K, M, G), together with `-l` | you quickly see that a log grew to 2G |
| `-t` | sorts by date, newest first | you find the last report generated |
| `-r` | reverses the order | with `-t`, the newest file appears last, right above the prompt |
| `-S` | sorts by size | you find the biggest file in a directory |
| `-R` | lists subdirectories recursively | you see the whole structure of a results folder |
| `-d` | shows the directory itself, not its contents | `ls -ld /tmp` shows the permissions of `/tmp` |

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

Notice the letter **`t`** at the end of `drwxrwxrwt` for `/tmp`: it is the *sticky bit*. Anyone can create files in `/tmp`, but each user can delete only their own files. We come back to permissions in Session 4.

### 4.5 Hidden files and why they matter

Any file or directory whose name starts with a dot (`.`) is **hidden**: a plain `ls` does not show it. It is not a security measure, just a convention to keep listings tidy. For a tester, however, hidden files are often exactly the important ones:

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

- **`.` and `..`** always appear in `ls -a`: the current directory and its parent.
- **`.env`** usually holds configuration variables and **secrets** (addresses, tokens). It never goes into Git and never gets pasted into tickets.
- **`.bash_history`**, **`.git/`**, **`.pytest_cache/`**, **`.github/`** are other examples you will meet.

#### 🕵️ The Tester's Eye: hidden is not protected

A `.git` directory or a `.env` file accidentally copied into the public folder of a web server can be downloaded by anyone who knows its name (see the Bonus Chapter). A simple security test any tester can run: request `https://your-site/.git/HEAD` and `https://your-site/.env` in the browser. The correct answer is `404` or `403`, never the content of the file.

### 4.6 The big picture: find as a "tree"

The `tree` command draws a directory structure nicely, but it is often not installed on servers. `find` is always there and gives you the same information (we cover it in detail in Session 3):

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

#### ⌨️ QualiAdept Terminal: Mini-Lab linux-s1-q1 – Navigate to the logs

**Scenario:** a payment test failed on staging and you want to see which log files exist. **Task:** move to `/var/log`, confirm the location with `pwd`, then list the contents in long format, including hidden files. **What the platform checks:** that the output contains `/var/log`, `app.log` and `nginx_access.log`. The full solution is in the Appendix.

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

> 💡 Did you know? The LMS terminal is a simulator written in JavaScript, not a full Bash. Some details of the output (the exact permission format, the `.` and `..` entries) may look slightly different from a real server. The commands and the reasoning are the same, and what the platform checks are the stable parts of the output.

#### 💡 The QualiAdept Analogy: "The GPS inside an office building"

An absolute path is like a full address: "10 Example Street, 3rd floor, room 305". You can get it anywhere and you reach the same door. A relative path is like directions from reception: "go up one floor, second door on the right". It is correct only if you start at reception. A test script that uses relative paths is a courier you gave directions "from reception" without saying which reception.

#### 🧪 Reflection exercise

You are in `/var/log`. Write three different paths (one absolute, two relative) that lead to `/app/users.csv`. Which of them would also work if you were in `/home/qa-tester`? Why?


---

### ⚡ Hands-On Mini-Lab: Exploring the Server Logs Directory (`/var/log`)

<LinuxTerminal
  challenge-id="linux-s1-q1"
  title="Mini-Lab: Navigating to /var/log & Detailed Listing"
  description="Navigate to /var/log, print your current working directory with pwd, and list all files with ls -la."
  :initial-code="quick1Initial"
  :test-cases="quick1TestCases"
  :solution="quick1Solution"
  hint="Run: cd /var/log, then pwd, then ls -la."
/>

---

## **Chapter 5: Create, Copy, Move 📁**

**🧠 Perspective**

In the QA Manual Masterclass you prepared test data in Excel and attached screenshots to tickets. On a server, the same activities mean creating folder structures for results, copying data files before you modify them and moving artefacts to a place where the pipeline can pick them up. The commands are few and short, but each one has a trap you need to know.

### 5.1 mkdir and mkdir -p: directory structures

`mkdir` (make directory) creates a directory. With `-p` (parents) it also creates every missing intermediate directory and does not complain if the directory already exists. That is why in test scripts you will almost always use `mkdir -p`:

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

- The second `mkdir` failed because `reports` did not exist.
- `mkdir -p` created the whole chain.
- Run a second time, `mkdir -p` gave no error. We say it is **idempotent**: you can run it any number of times with the same result. That is exactly the property you want in a CI script.

**Brace expansion.** Bash can generate several names from a single pattern with braces. A complete result structure is created with one command:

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

### 5.2 touch: empty files and the "timestamp"

`touch` creates an empty file if it does not exist. If the file exists, it only updates its modification date, without changing the content:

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

In testing, `touch` is often used for **marker files**: a script creates `/tmp/qa_run/.done` when it finishes, and another pipeline step checks whether the file exists. The `-d` option lets you create "old" files, useful when you test a clean-up feature such as "delete reports older than 7 days".

### 5.3 cp: copying files and directories

`cp source destination` copies. The tester's golden rule: **before you modify a file, make a copy of it**.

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

- **The destination can be a new name** (`config_backup.json`) or **a directory** (`.`), in which case the file keeps its name.
- **Directories are not copied without `-r`** (recursive): `cp` refuses and tells you `-r not specified`.
- **`cp` overwrites without asking.** If the destination exists, its old content is gone. To be safe, use `-i` (asks you) or `-n` (never overwrites).
- **`-v`** (verbose) prints what it copied, and **`-p`** keeps the date and permissions of the original, useful when you copy logs as evidence.

```console
qa-tester@linux-sandbox:/tmp$ cp -v /var/log/app.log /tmp/bug-4821-app.log
'/var/log/app.log' -> '/tmp/bug-4821-app.log'
qa-tester@linux-sandbox:/tmp$ cp -p /var/log/nginx_access.log /tmp/
qa-tester@linux-sandbox:/tmp$ ls -l /var/log/nginx_access.log /tmp/nginx_access.log
-rw-r--r-- 1 qa-tester qa-tester 576 Oct 31 10:00 /tmp/nginx_access.log
-rw-r--r-- 1 qa-tester qa-tester 576 Oct 31 10:00 /var/log/nginx_access.log
```

### 5.4 mv: moving and renaming

`mv` does two things with the same syntax: it **moves** a file to another directory or **renames** it. For Linux they are the same operation: changing the path.

![Fig. 11 — cp, mv and renaming: what is left behind](/images/sessions/linux-for-testing/lx_s1_en/fig11_cp_vs_mv.png)

*Fig. 11 — cp, mv and renaming: what is left behind:*

- **`cp a b`**: at the end both `a` and `b` exist, with the same content.
- **`mv a b`** (in the same directory): `a` no longer exists and its content is now in `b`. That is a rename.
- **`mv a dir/`**: the file `a` moves into `dir/` and keeps its name.
- **Like `cp`, `mv` overwrites the destination without asking.** Use `-i` or `-n` when you are not sure.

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

#### ⌨️ QualiAdept Terminal: Mini-Lab linux-s1-q2 – Prepare the run folder

**Scenario:** the test pipeline saves screenshots and a run summary. **Task:** create the directory `/tmp/qa_run/screenshots` (including its parent) and the empty file `/tmp/qa_run/summary.txt`. **What the platform checks:** that both paths exist.

```console
qa-tester@linux-sandbox:~$ mkdir -p /tmp/qa_run/screenshots
qa-tester@linux-sandbox:~$ touch /tmp/qa_run/summary.txt
qa-tester@linux-sandbox:~$ ls -R /tmp/qa_run
/tmp/qa_run:
screenshots
summary.txt

/tmp/qa_run/screenshots:
```

#### ⌨️ QualiAdept Terminal: Mini-Lab linux-s1-q3 – Copy and rename the test data

**Scenario:** you want to work on a copy of the users file, not on the original. **Task:** copy `/app/users.csv` to `/tmp/users_raw.csv`, then rename the copy to `/tmp/users_staging.csv`. **What the platform checks:** that `/tmp/users_staging.csv` exists and contains `elena_tester`.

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

### 5.5 Spaces in names and quotes

The shell splits words on spaces. A file name that contains spaces must therefore be put in **quotes**. Otherwise it becomes two or more separate arguments, and the command acts on files you were not thinking of:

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

- Without quotes, `touch Test Results/run1.txt` tried to create **two** things: a file `Test` and a file `Results/run1.txt` (which failed).
- With quotes (`"Test Results/run1.txt"`) or a backslash before the space (`Test\ Results`), the name stays whole.
- **For automation, the safest rule is not to use spaces in names at all.** Use `test_results`, `test-results` or `TestResults`.

> 💡 Did you know? In 2001, the iTunes 2 installer for Mac OS X had exactly this problem: an unquoted path in a shell script. On computers whose partitions had names containing spaces, the installation could delete the user's files. The full story is in the Bonus Chapter.

### 5.6 File patterns (globbing): *, ?, [ ]

When you work with dozens of screenshots or logs, you do not type them one by one. The shell gives you **patterns** (*wildcards*), which it expands into the list of matching files **before** running the command:


*Fig. 12 — How the *, ? and [ ] patterns match file names:*

- **`*`** matches any string of characters, including none: `*.log` means every file ending in `.log`.
- **`?`** matches exactly one character: `run?.log` finds `run1.log`, but not `run10.log`.
- **`[abc]`** or **`[0-9]`** matches a single character from the list or the range.
- **Patterns do not match hidden files:** `*` does not include `.env`.
- **What is not a pattern:** braces `{a,b}` do not search for files, they generate names (section 5.1).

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

Look at the last line: if no file matches, Bash leaves the pattern **unchanged** (`*.csv`). A script that runs `rm *.csv` in an empty directory will try to delete a file literally called `*.csv` and will get an error.

**Test the pattern before you use it.** First run `ls` or `echo` with the pattern to see exactly which files the command will receive. Only then run `cp`, `mv` or `rm`:

```console
qa-tester@linux-sandbox:~$ cd ~/test-runs
qa-tester@linux-sandbox:~/test-runs$ echo */screenshots/*.png
2026-12-04_regression/screenshots/login_page.png 2026-12-04_regression/screenshots/search_results.png 2026-12-05_smoke/screenshots/cart_empty.png 2026-12-05_smoke/screenshots/checkout_fail.png 2026-12-05_smoke/screenshots/login_page.png
qa-tester@linux-sandbox:~/test-runs$ mkdir -p ~/bug-4821
qa-tester@linux-sandbox:~/test-runs$ cp 2026-12-05_smoke/screenshots/checkout*.png ~/bug-4821/
qa-tester@linux-sandbox:~/test-runs$ ls ~/bug-4821
checkout_fail.png
```

#### 💡 The QualiAdept Analogy: "The window envelope"

A pattern is like a window envelope: `*.png` "sees" through the window only what has the right shape. The problem is that the envelope seals itself without showing you what went in. Running `ls *.png` before `rm *.png` means looking through the window before you seal the envelope.

#### 🧪 Reflection exercise

A directory contains the files `report_2026-12-01.html`, `report_2026-12-05.html`, `report_final.html` and `.report_cache`. Which files will each of the patterns `report_*.html`, `report_2026-12-0?.html`, `report_[a-z]*.html` and `*` find? Check your answer by creating the files in `/tmp` with `touch`.


---

### ⚡ Hands-On Mini-Lab: Initializing a QA Workspace (`mkdir -p` & `touch`)

<LinuxTerminal
  challenge-id="linux-s1-q2"
  title="Mini-Lab: Create Workspace /tmp/qa_run/screenshots"
  description="Create the nested directory /tmp/qa_run/screenshots with mkdir -p and create an empty /tmp/qa_run/summary.txt file with touch."
  :initial-code="quick2Initial"
  :test-cases="quick2TestCases"
  :solution="quick2Solution"
  hint="mkdir -p /tmp/qa_run/screenshots followed by touch /tmp/qa_run/summary.txt"
/>

---

### ⚡ Hands-On Mini-Lab: Copying & Renaming Test Data (`cp` + `mv`)

<LinuxTerminal
  challenge-id="linux-s1-q3"
  title="Mini-Lab: Copy & Rename CSV in /tmp"
  description="Copy /app/users.csv to /tmp/users_raw.csv, then rename it to /tmp/users_staging.csv using mv."
  :initial-code="quick3Initial"
  :test-cases="quick3TestCases"
  :solution="quick3Solution"
  hint="cp /app/users.csv /tmp/users_raw.csv then mv /tmp/users_raw.csv /tmp/users_staging.csv"
/>

---

## **Chapter 6: Deleting Safely: rm 🧹**

**🧠 Perspective**

In the IT Masterclass and the QA Manual Masterclass you read stories about teams that lost their work because of a single command. They all follow the same pattern: a recursive delete, a wrong or empty path, no confirmation. This chapter teaches you not only `rm`, but also the **discipline** around it, because Linux has no Recycle Bin.

### 6.1 rm, rm -r, rm -f, rmdir

| Command | What it does | The risk |
|---|---|---|
| `rm file` | deletes the file | small, but permanent |
| `rm -i file` | asks before every deletion | very small, recommended when working by hand |
| `rmdir directory` | deletes a directory **only if it is empty** | almost zero: refuses any directory with content |
| `rm -r directory` | deletes the directory with all its content (recursive) | high |
| `rm -f file` | forces: does not ask and does not complain if the file is missing | hides mistakes |
| `rm -rf directory` | recursive **and** forced | maximum: deletes everything it can, silently |

```console
qa-tester@linux-sandbox:/tmp$ mkdir -p old_run/screenshots
qa-tester@linux-sandbox:/tmp$ touch old_run/summary.txt old_run/screenshots/a.png
qa-tester@linux-sandbox:/tmp$ rmdir old_run
rmdir: failed to remove 'old_run': Directory not empty
qa-tester@linux-sandbox:/tmp$ rm old_run
rm: cannot remove 'old_run': Is a directory
qa-tester@linux-sandbox:/tmp$ rm -r old_run
qa-tester@linux-sandbox:/tmp$ ls
qa-tester@linux-sandbox:/tmp$ rm -f does_not_exist.txt
qa-tester@linux-sandbox:/tmp$ echo "exit code: $?"
exit code: 0
qa-tester@linux-sandbox:/tmp$ rm does_not_exist.txt
rm: cannot remove 'does_not_exist.txt': No such file or directory
qa-tester@linux-sandbox:/tmp$ echo "exit code: $?"
exit code: 1
```

Notice: `rm -f` on a missing file prints nothing and ends with exit code `0` (success). That is convenient in clean-up scripts, but it also means a wrong path goes unnoticed.

### 6.2 Why rm -rf is dangerous

![Fig. 13 — The safety checklist before any rm -rf](/images/sessions/linux-for-testing/lx_s1_en/fig13_rm_safety.png)

*Fig. 13 — The safety checklist before any rm -rf:*

- **There is no Recycle Bin.** What you deleted with `rm` cannot easily be recovered. Often it cannot be recovered at all.
- **`-r` means "everything below".** A single wrong name can delete thousands of files.
- **`-f` means "don't tell me anything".** You get no confirmation and no warning.
- **One extra space changes everything:** `rm -rf /tmp/qa_run` deletes a directory, but `rm -rf / tmp/qa_run` tries to delete the **root**.
- **An empty variable is a trap:** `rm -rf "$DIR/"*` with an empty `DIR` becomes `rm -rf /*`.

GNU `rm` has a default protection, `--preserve-root`, which refuses to recursively delete the root `/` itself. Do not rely on it: `/*` (everything **in** the root) is not protected, and neither are `/home`, `/var` or `/app`. The message looks like this (**illustrative** output, obviously we did not run the command):

```console
qa-tester@linux-sandbox:~$ rm -rf /
rm: it is dangerous to operate recursively on '/'
rm: use --no-preserve-root to override this failsafe
```

### 6.3 Five safety rules for a tester

1. **`pwd` before `rm`.** Check that you are where you think you are.
2. **`ls` with exactly the same argument before `rm`.** `ls /tmp/qa_run/*.png` shows you what `rm /tmp/qa_run/*.png` will delete.
3. **Use absolute, precise paths:** `rm -r /tmp/qa_run/screenshots`, not `rm -r *` from a directory "I think is the right one".
4. **Quote your variables and check them:** `rm -rf "${RUN_DIR:?RUN_DIR is not set}"` stops with an error if the variable is empty.
5. **On shared machines, use `-i` or move instead of deleting:** `mv old /tmp/to_delete_$(date +%F)/`.

Rule 4 in action: the shell refuses the command before deleting anything:

```console
qa-tester@linux-sandbox:/tmp$ mkdir -p /tmp/qa_run/screenshots
qa-tester@linux-sandbox:/tmp$ RUN_DIR=""
qa-tester@linux-sandbox:/tmp$ rm -rf "${RUN_DIR:?RUN_DIR is not set}/screenshots"
bash: RUN_DIR: RUN_DIR is not set
qa-tester@linux-sandbox:/tmp$ echo "exit code: $?"
exit code: 1
qa-tester@linux-sandbox:/tmp$ RUN_DIR=/tmp/qa_run
qa-tester@linux-sandbox:/tmp$ ls -d "${RUN_DIR:?}/screenshots"
/tmp/qa_run/screenshots
qa-tester@linux-sandbox:/tmp$ rm -rf "${RUN_DIR:?}/screenshots"
qa-tester@linux-sandbox:/tmp$ ls "$RUN_DIR"
```

### 6.4 Cleaning up test artefacts

A good test script leaves the environment clean: it deletes the temporary files it created and **only those**. Here is an example of a safe clean-up, which you will also find in the source code archive (`scripts/cleanup_run.sh`):

```bash
#!/usr/bin/env bash
# cleanup_run.sh – deletes ONLY the run directory given as argument, under /tmp
set -euo pipefail

RUN_DIR="${1:?Usage: cleanup_run.sh /tmp/qa_run_<id>}"

case "$RUN_DIR" in
  /tmp/qa_run*) ;;                                   # the only allowed place
  *) echo "Refusing: $RUN_DIR is not under /tmp/qa_run*" >&2; exit 2 ;;
esac

if [ -d "$RUN_DIR" ]; then
  echo "Deleting: $RUN_DIR"
  rm -rf -- "$RUN_DIR"
else
  echo "Nothing to delete: $RUN_DIR does not exist"
fi
```

You do not need to understand every line yet (scripts are the topic of Session 6), but notice the ideas: **check the argument**, **limit the place** where you are allowed to delete, and only then delete. `--` tells `rm` that from there on only file names follow, even if one of them started with `-`.

```console
qa-tester@linux-sandbox:/tmp$ mkdir -p /tmp/qa_run_42/screenshots
qa-tester@linux-sandbox:/tmp$ bash ~/scripts/cleanup_run.sh /tmp/qa_run_42
Deleting: /tmp/qa_run_42
qa-tester@linux-sandbox:/tmp$ bash ~/scripts/cleanup_run.sh /tmp/qa_run_42
Nothing to delete: /tmp/qa_run_42 does not exist
qa-tester@linux-sandbox:/tmp$ bash ~/scripts/cleanup_run.sh /home/qa-tester
Refusing: /home/qa-tester is not under /tmp/qa_run*
qa-tester@linux-sandbox:/tmp$ bash ~/scripts/cleanup_run.sh
/home/qa-tester/scripts/cleanup_run.sh: line 3: 1: Usage: cleanup_run.sh /tmp/qa_run_<id>
```

#### 🕵️ The Tester's Eye: test the clean-up scripts too

Clean-up scripts are code. They can have bugs like any other code, but their effect is irreversible. When you review such a script, ask four test questions: what happens if the argument is **missing**? If it is **empty**? If it is **`/`**? If the directory **does not exist**? These are exactly the four cases we ran above.

#### 💡 The QualiAdept Analogy: "The paper shredder"

`rm` is a paper shredder, not a waste-paper basket. What goes in does not come out. `rm -r` is the shredder you feed a whole folder into, and `rm -rf` is the shredder that does not even stop to ask whether you are sure. Nobody throws a folder into the shredder without reading its label. `pwd` and `ls` are the label.

#### 🧪 Reflection exercise

A colleague sends you the command `rm -rf $BUILD_DIR/ *` to clean the build directory. Find **two** problems in it (hint: an unquoted variable and a space). What would the command delete if `BUILD_DIR` were empty and you ran it from your home directory? Rewrite it in the safe form.

## **Chapter 7: The QualiAdept Decision Matrix 🧭**

**🧠 Perspective**

As in every QualiAdept course, the decision matrix turns the commands you learned into **reflexes**: for each typical situation in a tester's work, which command you choose and why. It is not a list to memorise, but a guide you come back to until the choice becomes automatic.

| Your situation | Recommended command | Why this one | The trap to avoid |
|---|---|---|---|
| You logged in to a new machine and do not know where you are | `whoami`, `hostname`, `pwd` | you confirm user, machine and directory in 3 seconds | assuming you are on staging when you are on another machine |
| You want to know what system the test environment runs | `cat /etc/os-release`, `uname -r` | exact information for the bug report | "works on my machine" with no data about the environment |
| You are looking for the application logs | `cd /var/log` then `ls -lt` | the standard FHS location; the newest appear first | searching the whole disk |
| You also want to see the hidden configuration files | `ls -la` | `-a` shows `.env`, `.git`, `.github` | concluding that a file that is merely hidden "does not exist" |
| You check whether a log grew or was modified | `ls -lh`, `ls -lt` | readable sizes, sorting by date | reading a 2 GB log with `cat` |
| You create the result structure of a run | `mkdir -p /tmp/qa_run/{logs,screenshots,reports}` | one command, idempotent | `mkdir` without `-p`, which fails on the second run |
| You want to modify a data or configuration file | `cp file file.bak` first | you always have a way back | editing the original directly |
| You copy a whole directory of artefacts | `cp -r source/ destination/` | without `-r` the directory is skipped | believing it was copied when only a message appeared |
| You rename or archive a result | `mv old new`, `mv file archive/` | a single operation, no duplicate copies | `mv` over an existing file (it overwrites it) |
| You work with many files of the same type | patterns: `*.png`, `run?.log` | Bash expands the list for you | running `rm` with a pattern without an `ls` first |
| You delete the results of a run | `ls` → `rm -r /absolute/path` | you see exactly what you delete | `rm -rf *` or an empty variable |
| You do not know which options a command has | `command --help`, `man command` | an exact answer, for the installed version | blindly copying a command from the internet |
| You want to repeat a command from an hour ago | `Ctrl+R`, `history` | without retyping it and without typos | putting passwords directly in commands (they stay in the history) |

#### 🕵️ The Tester's Eye: the matrix is also a list of test cases

Every row in the "The trap to avoid" column can become a test case for your team's scripts. Does the setup script fail if it runs twice? What does the clean-up script do with an empty variable? What happens with a file name that contains spaces? Good testers also test the tools they test with.

## **Chapter 8: 🛡️ The Tester's Eye & AI Guardrails**

**🧠 Perspective**

AI assistants (ChatGPT, Copilot, Claude, Gemini) have become, for many people, the "first place" to ask how to do something in the terminal. They are very useful: they explain options, propose commands, write scripts. But a terminal command is not a paragraph of text. Run on a real machine, it has real and sometimes irreversible effects. In the Python course you learned to review AI-generated code. Here we apply the same discipline to commands, with one extra rule: **you do not run anything you cannot explain**.

### 8.1 Three AI suggestions and what is wrong with them

We asked AI assistants for commands for typical tester tasks. The answers below are **reconstructed** from patterns that show up often, not quoted from a specific product:

**Suggestion 1:** *"To clean the old results, run: `cd $RESULTS_DIR && rm -rf *`."*

- If `RESULTS_DIR` is empty, `cd` with no argument takes you to your **home directory**, and `rm -rf *` deletes everything in it.
- **The safe version:** `rm -rf -- "${RESULTS_DIR:?}"/*` or, better, a script like `cleanup_run.sh` from chapter 6.

**Suggestion 2:** *"To fix «Permission denied», run: `sudo chmod -R 777 /`."*

- It makes every file on the system writable by anyone and can break the operating system and its services. It is the equivalent of removing every door in a building because one key did not fit.
- **The correct version:** find out **which** file is blocked and **why** (`ls -l`), then grant only the minimum permission needed (Session 4).

**Suggestion 3:** *"Install the tool directly: `curl -s https://example.dev/install.sh | sudo bash`."*

- It runs as **root** a script downloaded from the internet, without you having read it.
- **The prudent version:** download the script, read it (`less install.sh`), check the source and, if possible, the checksum, then run it without `sudo` if it is not needed.

### 8.2 The warning signs in a command

Before you run any command you received (from AI, from a forum or from a colleague), look for these patterns:

| Signal | Example | Why it is dangerous | What you ask / what you check |
|---|---|---|---|
| forced recursive deletion | `rm -rf`, `find … -delete` | irreversible, no confirmation | which exact path? is it absolute? did you run `ls` first? |
| unquoted variable in a path | `rm -rf $DIR/` | empty → becomes `/` | is it set? is it quoted? does it use `${DIR:?}`? |
| `sudo` without a reason | `sudo cp …`, `sudo rm …` | administrator powers for a simple task | do I really need root here? |
| broad permissions | `chmod 777`, `chmod -R` | anyone can modify or run it | what is the minimum permission needed? |
| execution of downloaded code | `curl … \| bash`, `wget … -O- \| sh` | unknown code run directly | did I read the script? is the source trusted? |
| redirection over important files | `> /etc/hosts`, `> config.json` | `>` empties the file before writing | did I make a copy? didn't I mean `>>`? |
| "magic" commands you do not understand | `:(){ :\|:& };:` | some are made on purpose to hang the system | can I explain every word? |

### 8.3 The QualiAdept protocol for AI-generated commands

![Fig. 14 — The 5-step protocol before you run an AI-generated command](/images/sessions/linux-for-testing/lx_s1_en/fig14_ai_guardrails.png)

*Fig. 14 — The 5-step protocol before you run an AI-generated command:*

- **1. Explain.** Can you say, word by word, what the command does? If not, ask the assistant to explain **every** option and check it with `--help`.
- **2. Check the environment.** `whoami`, `hostname`, `pwd`: are you on the right machine, with the right user and in the right directory?
- **3. Preview.** Replace the action with a harmless one: `ls` instead of `rm`, `echo` in front of the command, `cp` instead of `mv`.
- **4. Run on a copy or in `/tmp`.** First on test data, never for the first time on staging or production.
- **5. Keep the evidence.** The command you ran and its result go into the ticket or the test report.

Step 3 in practice: you put `echo` in front of the command and see **exactly** what would run, after Bash has expanded the patterns and variables:

```console
qa-tester@linux-sandbox:~$ cd ~/test-runs
qa-tester@linux-sandbox:~/test-runs$ echo rm -rf */screenshots/*.png
rm -rf 2026-12-04_regression/screenshots/login_page.png 2026-12-04_regression/screenshots/search_results.png 2026-12-05_smoke/screenshots/cart_empty.png 2026-12-05_smoke/screenshots/checkout_fail.png 2026-12-05_smoke/screenshots/login_page.png
qa-tester@linux-sandbox:~/test-runs$ DIR=""
qa-tester@linux-sandbox:~/test-runs$ echo rm -rf $DIR/*
rm -rf /bin /bin.usr-is-merged /boot /dev /etc /home /lib /lib64 /media /mnt /opt /proc /root /run /sbin /sbin.usr-is-merged /srv /sys /tmp /usr /var
```

The second line shows why empty variables are dangerous: `rm -rf $DIR/*` would have become `rm -rf /bin /boot /dev …`, that is, the whole root.

#### 🕵️ The Tester's Eye: the AI cannot see your machine

An AI assistant does not know which server you are on, which files exist or what role the current directory has. It gives you a plausible answer for a **generic** machine. As a tester, you bring the missing context: you run the checking commands, read the output and decide. Treat any generated command as an **unverified requirement**: useful as a starting point, but validated before execution.

#### 🧪 Reflection exercise

Ask an AI assistant: "Write a Linux command that deletes all `.log` files older than 7 days from the results directory." Apply the 5-step protocol to the answer: which options does it contain? What happens if the directory is wrong? How would you preview what it will delete?

## **Chapter 9: 💻 Interactive Terminal Challenges**

The challenges below are **exactly** the ones in the LMS interactive terminal (the `LinuxTerminal` component), with the same identifiers, the same starter code and the same tests. The platform runs your whole script in a fresh terminal, started from the file system described in the previous chapters, and then checks the tests. You already solved the mini-labs `linux-s1-q1`, `linux-s1-q2`, `linux-s1-q3` during the chapters. The full solutions are in the Appendix.

<LinuxTerminal
  challenge-id="linux-s1-c1"
  title="Challenge 1: Report Directory Creation & Navigation"
  description="Use mkdir -p to construct the complete report path and confirm location with pwd."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Run three commands: mkdir -p /home/qa-tester/reports/artifacts, then cd /home/qa-tester/reports/artifacts, then pwd."
/>

---

<LinuxTerminal
  challenge-id="linux-s1-c2"
  title="Challenge 2: Configuration Backup & Test Log Initialization"
  description="Copy the configuration file and initialize a fresh test execution log."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="Use cp /app/config.json /home/qa-tester/config_backup.json followed by touch /home/qa-tester/test_execution.log."
/>

---

### More challenges

---

### Challenge 3: Archiving the Log of a Test Run

**Scenario:** Nightly run #42 failed. Before the server rotates its logs, you keep a copy of the application log in a folder dedicated to that run, so you can attach it to the bug.

**Difficulty:** easy · **Concepts:** mkdir · cp · organising artefacts · absolute paths  
**Material:** Session 1 – chapter “💻 Interactive Terminal Challenges”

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

### Challenge 4: Navigating with Relative Paths Only

**Scenario:** On the staging server you can't rely on scripts that assume a fixed absolute layout; your colleague only gives you directions relative to your home. You check that you can find your way.

**Difficulty:** medium · **Concepts:** cd · relative paths · .. · pwd · cat  
**Material:** Session 1 – chapter “💻 Interactive Terminal Challenges”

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

### Challenge 5: Cleaning Up After an Old Test Run

**Scenario:** The CI runner has a small disk. Before the next run you keep only the important evidence (the summary) and delete the old screenshots.

**Difficulty:** medium · **Concepts:** mkdir -p · mv · rm -r · ls  
**Material:** Session 1 – chapter “💻 Interactive Terminal Challenges”

<LinuxTerminal
  challenge-id="linux-s1-c5"
  :title="linux_s1_c5_title"
  :description="linux_s1_c5_description"
  :initial-code="linux_s1_c5_initialCode"
  :test-cases="linux_s1_c5_tests"
  :solution="linux_s1_c5_solution"
  :hint="linux_s1_c5_hint"
/>

## **Chapter 10: Recap & Practical Mission 🎯**

**🧠 Perspective**

You went from "what is this black screen?" to navigating a server's file system safely. The table below is your pocket card for the rest of the course. The practical mission makes you use everything together, as on a real testing day.

### 10.1 The pocket card

| Command | What it does | Example |
|---|---|---|
| `pwd` | prints the current directory | `pwd` |
| `cd path` | changes directory | `cd /var/log`, `cd ..`, `cd ~`, `cd -` |
| `ls` | lists the contents | `ls -la`, `ls -lh`, `ls -lt`, `ls -R` |
| `whoami`, `hostname` | the user and the machine | `whoami` |
| `cat file` | prints a short file | `cat /etc/os-release` |
| `file file` | what type of content the file has | `file screenshot.png` |
| `mkdir -p path` | creates directories, parents included | `mkdir -p /tmp/qa_run/{logs,reports}` |
| `touch file` | creates an empty file / updates the date | `touch /tmp/qa_run/summary.txt` |
| `cp source dest` | copies (`-r` for directories) | `cp -r /app /tmp/app_copy` |
| `mv source dest` | moves or renames | `mv raw.csv staging.csv` |
| `rm file` | deletes (`-r` recursive, `-i` with confirmation) | `rm -r /tmp/qa_run` |
| `rmdir directory` | deletes an empty directory | `rmdir /tmp/empty` |
| `find path -name pattern` | finds files by name | `find ~ -name "*.png"` |
| `command --help`, `man command` | help | `ls --help` |
| `type command` | what a command is | `type cd` |
| `history`, `Ctrl+R`, `Tab` | history and completion | `history \| tail -n 5` |
| `*`, `?`, `[0-9]`, `{a,b}` | patterns and name generation | `ls run?.log`, `mkdir {api,ui}` |

### 10.2 Practical mission: "Prepare the environment for the regression run"

You are the tester on duty for today's regression run. You work in the LMS terminal (or on any Linux machine, WSL included) and at the end you must hand over the result in the required format. Write every command into a text file as you run it: they are your "steps to reproduce".

1. **Reconnaissance.** Confirm the user, the machine, the current directory and the operating system version.
2. **Log inventory.** List `/var/log` in long format, with readable sizes, sorted by date.
3. **Run structure.** Create, with a single command, the structure `/tmp/regression_<today's date>/{logs,screenshots,reports,data}`.
4. **Test data.** Copy `/app/users.csv` into the `data/` directory as `users_input.csv` and make a backup copy `users_input.csv.bak`.
5. **Configuration.** Copy `/app/config.json` into `reports/` and write into `reports/environment.txt` (with `echo … > …`) the environment and the port you see in the configuration.
6. **Evidence.** Copy both logs from `/var/log` into `logs/`, keeping the original dates (`cp -p`).
7. **Verification.** Print the whole structure recursively and confirm that you have 2 files in `data/`, 2 in `logs/` and 2 in `reports/`.
8. **Clean-up.** Safely delete only the (empty) `screenshots/` directory, with a command that would refuse to delete a directory that is not empty.

**Success criteria:** the correct structure, no modification of the original files in `/app` and `/var/log`, no `rm -rf` command and a list of commands a colleague can run step by step. A reference solution is in the Appendix and in the source code archive (`solutions/mission_s1.sh`).

## **Bonus Chapter: When Paths and Hidden Files Cost Dearly 📜**

**🧠 Perspective**

Every QualiAdept session ends with real, publicly documented incidents. We do not tell them to scare anyone, but because each one shows, on a large scale, a mistake anyone can make in the terminal: an unquoted path, a recursive delete that goes too far, a hidden file left in plain sight. For each incident, the question for you is the same: **which test would have caught it?**

### B.1 iTunes 2 for Mac OS X: the missing quotes (November 2001)

**What happened.** In early November 2001 Apple released iTunes 2.0 for Mac OS X. The installer contained a shell script that removed the old version of the application. The path to the disk volume was used **without quotes**. On computers with several partitions, where a volume name contained spaces (for example, started with a space), the shell split the path into several words. The delete command ended up acting on a much broader path than intended. Some users lost the contents of entire partitions.

**The response.** Apple pulled the installer the next day and published a corrected version (2.0.1). New Scientist summed up the cause in its headline: missing quotes in Apple code caused the data wipe-out.

**The lesson for the tester.**

- An unquoted path works perfectly on 99% of machines and destroys the remaining 1%, which are exactly the machines nobody tested.
- Test data must include **names with spaces, diacritics and special characters** (`Test Results`, `Q4 Reports`, `ă î ș ț`).
- **The test that would have caught it:** running the installer on a configuration with several volumes and "odd" names, plus a review of the script with a static analyser (for example ShellCheck, which flags unquoted variables).

### B.2 efivarfs: when rm -rf / reached the firmware (January–February 2016)

**What happened.** On systems with UEFI firmware, Linux exposes the firmware variables (boot settings and others) as files in the `/sys/firmware/efi/efivars` directory, through the `efivarfs` file system. Many distributions, through systemd, mounted it **writable**. In early 2016 an Arch Linux user reported running `rm -rf --no-preserve-root /` on an MSI laptop to "see what happens". The deletion also reached `efivars`, deleted variables the firmware needed, and the laptop no longer got past its power-on self-test. In practice it became unusable.

**The response.** The discussion reached the specialist press (The Register, February 2016). Developers argued that firmware should not break because some variables were deleted. Protective changes were made anyway: systemd moved to mounting `efivarfs` read-only, and the Linux kernel added extra protections for non-standard variables.

**The lesson for the tester.**

- "Everything is a file" also means that **deleting a file can mean something other than deleting data**: here, changing the hardware.
- `--preserve-root` only protects `/`. The `--no-preserve-root` option disables the only safety net.
- **The test that would have caught it:** negative tests of the kind "what happens if a user deletes everything they can delete?", on real hardware, not only in virtual machines. Virtual machines did not have the affected firmware.

### B.3 Hidden .git directories, but public (2018)

**What happened.** In 2018 the Czech security researcher **Vladimír Smitka** scanned about **230 million** websites and found around **390,000** that publicly exposed the hidden `.git` directory. The directory had reached the server together with the code, by copying the whole project folder. From it one could rebuild the site's source code, and in some cases database passwords or other secrets kept in configuration files were found as well.

**The response.** Smitka notified thousands of site owners and published recommendations: block access to files starting with a dot in the web server configuration, and publish only the files that are needed, without the development folder.

**The lesson for the tester.**

- **Hidden does not mean protected.** `ls` does not show `.git` and `.env`, but a web server can serve them to anyone who asks for the exact name.
- Copying "the whole directory" (`cp -r project/ /var/www/`) brings the hidden files along. Always check with `ls -la` what you copied.
- **The test that would have caught it:** an automated security test in the pipeline that requests `/.git/HEAD`, `/.env` and `/.DS_Store` on every environment and expects `403` or `404`.

#### 🧪 Reflection exercise

Choose one of the three incidents and write a complete test case (preconditions, steps, expected result) that would have detected it before release. At which pipeline stage would you run it: on every commit, before the release or periodically on production?

## **Appendix: Solutions and Explanations ✅**

### A.1 Mini-Lab linux-s1-q1 – Navigate to the logs

```bash
cd /var/log
pwd
ls -la
```

`cd` uses an absolute path, so it works from anywhere. `pwd` confirms the location (`/var/log`), and `ls -la` also shows hidden files in long format. The platform looks for `/var/log`, `app.log` and `nginx_access.log` in the output.

### A.2 Mini-Lab linux-s1-q2 – Prepare the run folder

```bash
mkdir -p /tmp/qa_run/screenshots
touch /tmp/qa_run/summary.txt
```

`-p` also creates `/tmp/qa_run`, then `touch` creates the empty file. The platform checks that `/tmp/qa_run/screenshots` and `/tmp/qa_run/summary.txt` exist.

### A.3 Mini-Lab linux-s1-q3 – Copy and rename the test data

```bash
cp /app/users.csv /tmp/users_raw.csv
mv /tmp/users_raw.csv /tmp/users_staging.csv
```

After `mv`, `/tmp/users_raw.csv` no longer exists and `/tmp/users_staging.csv` has the original content. The platform checks that the file exists and contains `elena_tester`.

### A.4 The interactive challenges – solutions

#### linux-s1-c1 – Report Directory Creation & Navigation

```bash
mkdir -p /home/qa-tester/reports/artifacts
cd /home/qa-tester/reports/artifacts
pwd
```

**Why it passes the tests:**

- **Directory /home/qa-tester/reports/artifacts was created** – `file_exists`: the path exists `/home/qa-tester/reports/artifacts`
- **Successfully navigated into created directory** – `stdout_exact`: the output is exactly `/home/qa-tester/reports/artifacts`

#### linux-s1-c2 – Configuration Backup & Test Log Initialization

```bash
cp /app/config.json /home/qa-tester/config_backup.json
touch /home/qa-tester/test_execution.log
```

**Why it passes the tests:**

- **Backup file /home/qa-tester/config_backup.json exists** – `file_exists`: the path exists `/home/qa-tester/config_backup.json`
- **Backup file contains expected configuration content** – `file_contains`: the file `/home/qa-tester/config_backup.json` contains `qa_ecommerce`
- **Log file test_execution.log was created in /home/qa-tester** – `file_exists`: the path exists `/home/qa-tester/test_execution.log`

#### linux-s1-c3 – Archiving the Log of a Test Run

```bash
mkdir /tmp/run_42
mkdir /tmp/run_42/logs
cp /var/log/app.log /tmp/run_42/logs/app_run42.log
ls /tmp/run_42/logs
```

**Why it passes the tests:**

- **The /tmp/run_42/logs directory exists** – `file_exists`: the path exists `/tmp/run_42/logs`
- **The log copy exists** – `file_exists`: the path exists `/tmp/run_42/logs/app_run42.log`
- **The copy contains the deadlock error** – `file_contains`: the file `/tmp/run_42/logs/app_run42.log` contains `Deadlock detected`
- **The listing shows the copied file** – `stdout_contains`: the output contains `app_run42.log`

#### linux-s1-c4 – Navigating with Relative Paths Only

```bash
cd ../../var/log
pwd
cat ../../app/config.json
```

**Why it passes the tests:**

- **pwd confirms /var/log** – `stdout_regex`: the output matches the regex `(^|\n)/var/log(\n|$)`
- **The configuration was displayed** – `stdout_contains`: the output contains `qa_ecommerce`
- **The last command succeeded** – `exit_code`: the exit code of the last command is `0`

#### linux-s1-c5 – Cleaning Up After an Old Test Run

```bash
# Setup (do not change): the artefacts of run 41
mkdir -p /tmp/run_41/screenshots
touch /tmp/run_41/screenshots/login_fail.png
echo "Run 41: 12 passed, 1 failed (login)" > /tmp/run_41/summary.txt
mkdir -p /tmp/archive
mv /tmp/run_41/summary.txt /tmp/archive/summary_41.txt
rm -r /tmp/run_41
ls /tmp
```

**Why it passes the tests:**

- **The summary was archived** – `file_contains`: the file `/tmp/archive/summary_41.txt` contains `12 passed, 1 failed`
- **/tmp/run_41 no longer exists** – `file_not_exists`: the path NO longer exists `/tmp/run_41`
- **The listing shows the archive folder** – `stdout_contains`: the output contains `archive`

### A.5 The reflection exercises (suggested answers)

- **Chapter 3:** (a) `/var/log/nginx/` (or `/var/log` in the LMS), (b) `/etc/hosts`, (c) `/tmp`, (d) `/app` or `/opt/<application>` in the container.
- **Chapter 4:** from `/var/log`, the paths `/app/users.csv` (absolute), `../../app/users.csv` and `../../../app/users.csv` (relative; at the root, `..` stays `/`). From `/home/qa-tester` the absolute path and `../../app/users.csv` work the same way. A relative path depends on the starting point, an absolute one does not.
- **Chapter 5:** `report_*.html` finds the 3 HTML reports. `report_2026-12-0?.html` finds the two dated ones. `report_[a-z]*.html` finds only `report_final.html`. `*` finds all three, but not `.report_cache`.
- **Chapter 6:** the problems are the unquoted `$BUILD_DIR` and the space before `*`. The command becomes `rm -rf / *`, that is, it tries the root (blocked by `--preserve-root`) and **all the contents of the current directory** (your home directory). The safe version: `rm -rf -- "${BUILD_DIR:?}"/*`.

### A.6 The practical mission – reference solution

```bash
# 1. Reconnaissance
whoami; hostname; pwd
cat /etc/os-release
# 2. Log inventory
ls -lht /var/log
# 3. Run structure (today's date as YYYY-MM-DD)
RUN=/tmp/regression_$(date +%F)
mkdir -p "$RUN"/{logs,screenshots,reports,data}
# 4. Test data + backup copy
cp /app/users.csv "$RUN/data/users_input.csv"
cp "$RUN/data/users_input.csv" "$RUN/data/users_input.csv.bak"
# 5. Configuration and environment
cp /app/config.json "$RUN/reports/"
echo "environment=staging port=8080" > "$RUN/reports/environment.txt"
# 6. Evidence, keeping the original dates
cp -p /var/log/app.log /var/log/nginx_access.log "$RUN/logs/"
# 7. Verification
ls -R "$RUN"
# 8. Safe clean-up: rmdir refuses a directory that is not empty
rmdir "$RUN/screenshots"
```

If your version of the LMS terminal does not support `$(date +%F)`, brace expansion or variables set with `NAME=value`, write the full paths (for example `/tmp/regression_2026-12-05/logs`) and create each directory with its own `mkdir` command.
