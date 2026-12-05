# **Linux for Testing: From Command Line to CI/CD & Docker** <Badge type="tip" text="Free" />

::: tip 🎁 100% Free Course
All sessions and the interactive in-browser Linux terminal in this course are **completely free** — no account or credit card required. You can start learning right away.
:::

- 🐧 **Format:** Interactive Theory & Live In-Browser Linux Terminal
- 🎯 **Level:** Beginner / Intermediate (Manual QA, QA Automation, DevOps Starter)
- ⏱️ **Duration:** 6 Complete Sessions
- 💻 **Focus:** Hands-on practice on real QA scenarios (log analysis, test data processing, Bash scripting)

---

## **🎯 Course Objectives**

In modern software quality engineering, **over 90% of backend services, staging environments, Docker containers, and CI/CD runners operate on Linux**. A QA engineer who relies exclusively on graphical user interfaces faces severe roadblocks when microservices fail to boot or when automated suites crash in cloud pipelines.

This course transforms the Linux terminal from an intimidating black screen into **your fastest diagnostic, test execution, and automation superpower**.

Every session embeds an **interactive virtual Linux shell directly within the lesson**, allowing you to execute real commands, explore filesystem hierarchies, and solve practical challenges without setting up complex virtual machines or subsystems.

---

## **📅 Course Curriculum (Syllabus)**

### **Module 1: Linux Foundations & Filesystem Navigation**

*2 Sessions | Orientation, Core Commands & File Inspection*

> * **[Session 1: First Steps in Terminal & Filesystem Navigation](/en/sessions/linux-for-testing/session-1.html)** <SessionBadge :challenges="['linux-s1-q1', 'linux-s1-q2', 'linux-s1-q3', 'linux-s1-c1', 'linux-s1-c2', 'linux-s1-c3', 'linux-s1-c4', 'linux-s1-c5']" lang="en" />  
>   * Why Linux for QA: server architecture, headless test execution, and cloud containers.  
>   * Anatomy of Bash commands: command name, options/flags (`-a`, `-l`, `-h`), and arguments.  
>   * The Linux Filesystem Tree: why there is no `C:\` and where data lives (`/var/log`, `/etc`, `/home`, `/tmp`, `/app`).  
>   * Navigation and orientation: `pwd`, `cd`, absolute vs. relative paths, `~` and `..`.  
>   * Manipulating files and directories: `ls`, `mkdir -p`, `touch`, `cp -r`, `mv`, `rm -rf`.  
>   * *Terminal Challenges:* 8 interactive labs (navigation, log archiving, relative paths, and artifact cleanup).
>
> * **[Session 2: Inspecting and Filtering Server Logs](/en/sessions/linux-for-testing/session-2.html)** <SessionBadge :challenges="['linux-s2-q1', 'linux-s2-q2', 'linux-s2-q3', 'linux-s2-c1', 'linux-s2-c2', 'linux-s2-c3', 'linux-s2-c4', 'linux-s2-c5']" lang="en" />  
>   * Logs — the tester's primary diagnostic weapon when APIs or UIs fail.  
>   * Viewing file contents: `cat`, `less`, `head`, and `tail`.  
>   * Real-time log monitoring during test execution (`tail -f`).  
>   * Rapid error discovery with `grep` (essential flags: `-i`, `-n`, `-c`, `-v`, `-E`).  
>   * *Terminal Challenges:* 8 interactive labs (HTTP 500 extraction, line-numbered evidence, end-of-run diagnostics).

---

### **Module 2: Data Processing & Text Automation in QA**

*2 Sessions | Pipelines, Redirections & Permissions*

> * **[Session 3: Pipelines (`|`), Redirections (`>`, `>>`) & Advanced Filtering](/en/sessions/linux-for-testing/session-3.html)** <SessionBadge :challenges="['linux-s3-c1', 'linux-s3-c2', 'linux-s3-c3', 'linux-s3-c4', 'linux-s3-c5', 'linux-s3-c6']" lang="en" />  
>   * The Unix Philosophy: small tools that do one job well and communicate via plain text.  
>   * Standard streams: STDIN (0), STDOUT (1), STDERR (2).  
>   * Output redirection (`>`, `>>`, `2>`, `2>&1`) to preserve test reports and failure dumps.  
>   * Chaining commands via Pipes (`|`): combining `grep`, `sort`, `uniq -c`, `tee`, and `wc -l`.  
>   * Column extraction with `cut`, `awk`, `sed`, and `xargs` for CSV datasets and access logs.  
>   * *Terminal Challenges:* 6 interactive challenges (stdout/stderr reports, HTTP code distribution, top failing service, CSV generation).
>
> * **[Session 4: Permissions, Users and Security (`chmod`, `chown`)](/en/sessions/linux-for-testing/session-4.html)** <SessionBadge :challenges="['linux-s4-c1', 'linux-s4-c2', 'linux-s4-c3', 'linux-s4-c4', 'linux-s4-c5']" lang="en" />  
>   * The Linux permission model: User, Group, Others (`rwx`).  
>   * Symbolic notation (`u+x`, `go=`) vs. octal numbers (`755`, `644`, `600` for SSH private keys).  
>   * Troubleshooting `Permission denied` errors and making test scripts executable (`chmod +x`).  
>   * The `root` superuser, `sudo`, `umask`, and container security best practices.  
>   * *Terminal Challenges:* 5 interactive challenges (SSH key `600`, executable script, private config, deploy kit).

---

### **Module 3: Processes, Networking & Bash Automation for CI/CD**

*2 Sessions | System Diagnostics & Pipeline Orchestration*

> * **[Session 5: Process Management, System Health & Networking](/en/sessions/linux-for-testing/session-5.html)** <SessionBadge :challenges="['linux-s5-c1', 'linux-s5-c2', 'linux-s5-c3', 'linux-s5-c4', 'linux-s5-c5']" lang="en" />  
>   * Identifying frozen background services: `ps aux`, `top`, and process filtering with `pgrep`.  
>   * Terminating runaway processes: graceful shutdown (`kill -15`) vs. forced termination (`kill -9`).  
>   * Inspecting open listening ports and active sockets (`netstat`, `ss`, `lsof -i :8080`).  
>   * Direct API sanity checks with `curl` and `jq` (headers, status codes, exit codes 7/22).  
>   * *Terminal Challenges:* 5 interactive challenges (finding backend PID, port 8080, health check, restarting frozen service, `curl` exit codes).
>
> * **[Session 6: Bash Scripting for QA & CI/CD Pipelines](/en/sessions/linux-for-testing/session-6.html)** <SessionBadge :challenges="['linux-s6-c1', 'linux-s6-c2', 'linux-s6-c3', 'linux-s6-c4', 'linux-s6-c5', 'linux-s6-c6']" lang="en" />  
>   * Anatomy of a Bash script: shebang (`#!/usr/bin/env bash`), `set -euo pipefail`, variables, and arguments (`$1`, `$@`).  
>   * Exit codes (`exit 0` vs. `exit 1`): how CI/CD runners determine test suite pass or failure.  
>   * Conditional logic (`if [[ ... ]]`), `for` loops, and functions for regression suites.  
>   * Building a pre-flight test runner script and integrating with GitHub Actions & Docker.  
>   * *Terminal Challenges:* 6 interactive challenges (`grep` exit codes, parameterized scripts, log inventory, CI health check, pre-flight).

---

## **📦 Portfolio Resource: Final QA Linux Toolkit**

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.25rem 0;">
  <a href="/downloads/linux-for-testing/QA_Linux_Trusa_Finala.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download Final QA Linux Toolkit (ZIP)</a>
</div>


