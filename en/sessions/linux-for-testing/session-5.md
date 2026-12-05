---
title: "Session 5: Process Management, System & Network Diagnostics"
description: "Process management (ps, pgrep, kill, top), system resources (df, free), ports (ss, lsof), and API testing with curl & jq, with 5 interactive terminal challenges."
---

<script setup>
// linux-s5-c1
const linux_s5_c1_title = "Challenge 1: Find the Backend Process"
const linux_s5_c1_description = "Print the ps aux line of the test server (python3 -m app.server), without the grep line itself. Then save only its PID, with pgrep -f, to /tmp/backend.pid."
const linux_s5_c1_hint = "ps aux | grep app.server | grep -v grep; pgrep -f app.server > /tmp/backend.pid (-f matches the whole command line)."
const linux_s5_c1_initialCode = `# 1. The server line from ps aux, without your own grep
# 2. Only the PID -> /tmp/backend.pid
ps aux
`
const linux_s5_c1_solution = `ps aux | grep app.server | grep -v grep
pgrep -f app.server > /tmp/backend.pid
cat /tmp/backend.pid
`
const linux_s5_c1_tests = [{"name": "The server process line", "type": "stdout_contains", "expected": "python3 -m app.server --port 8080"}, {"name": "The ps header is gone (correct filtering)", "type": "stdout_regex", "expected": "^(?![\\s\\S]*%CPU)"}, {"name": "PID 542 is saved", "type": "file_regex", "expected": "^542\\n$", "expectedPath": "/tmp/backend.pid"}]

// linux-s5-c2
const linux_s5_c2_title = "Challenge 2: Who Is Listening on Port 8080?"
const linux_s5_c2_description = "Show the socket on port 8080 with ss -tlnp (filtered with grep) and confirm the process with lsof -i :8080."
const linux_s5_c2_hint = "ss -tlnp | grep 8080 (t=TCP, l=listen, n=numeric, p=process); lsof -i :8080."
const linux_s5_c2_initialCode = `# 1. ss -tlnp, only the port 8080 line
# 2. lsof for port 8080
`
const linux_s5_c2_solution = `ss -tlnp | grep 8080
lsof -i :8080
`
const linux_s5_c2_tests = [{"name": "ss shows LISTEN on 8080", "type": "stdout_regex", "expected": "LISTEN.*:8080"}, {"name": "ss shows the python3 process with pid 542", "type": "stdout_contains", "expected": "pid=542"}, {"name": "lsof confirms TCP *:8080 (LISTEN)", "type": "stdout_contains", "expected": "TCP *:8080 (LISTEN)"}]

// linux-s5-c3
const linux_s5_c3_title = "Challenge 3: Health Check With HTTP Code and Saved Evidence"
const linux_s5_c3_description = "Call http://localhost:8080/health with curl in silent mode: the response body goes to /tmp/health.json and only the HTTP code is printed on screen. Then, if the file contains \"status\": \"UP\", print HEALTH_OK."
const linux_s5_c3_hint = "curl -s -o /tmp/health.json -w \"%{http_code}\\n\" http://localhost:8080/health; grep -q '\"status\": \"UP\"' /tmp/health.json && echo HEALTH_OK"
const linux_s5_c3_initialCode = `# 1. curl: -s (silent), -o file (the body), -w "%{http_code}\\n" (only the code on screen)
# 2. grep -q on /tmp/health.json && echo HEALTH_OK
curl http://localhost:8080/health
`
const linux_s5_c3_solution = `curl -s -o /tmp/health.json -w "%{http_code}\\n" http://localhost:8080/health
grep -q '"status": "UP"' /tmp/health.json && echo HEALTH_OK
`
const linux_s5_c3_tests = [{"name": "On screen: code 200 on the first line", "type": "stdout_regex", "expected": "^200\\n"}, {"name": "The JSON body is saved", "type": "file_contains", "expected": "\"status\": \"UP\"", "expectedPath": "/tmp/health.json"}, {"name": "HEALTH_OK printed", "type": "stdout_contains", "expected": "HEALTH_OK"}, {"name": "The body is NOT on screen", "type": "stdout_regex", "expected": "^(?![\\s\\S]*version)"}]

// linux-s5-c4
const linux_s5_c4_title = "Challenge 4: Restart the Hung Service"
const linux_s5_c4_description = "The server on 8080 no longer responds properly. Stop it with kill using the PID found with pgrep, prove the health check fails (print DOWN and curl’s exit code), start it again in the background with nohup python3 -m app.server --port 8080 > /tmp/server.log 2>&1 &, wait 1 second and check the new PID and the health check."
const linux_s5_c4_hint = "kill $(pgrep -f app.server); curl -s http://localhost:8080/health || echo \"DOWN rc=$?\"; nohup ... &; sleep 1; pgrep -f app.server; curl -s http://localhost:8080/health"
const linux_s5_c4_initialCode = `# 1. kill the server PID (pgrep -f app.server)
# | echo "DOWN rc=$?"|2. curl -s on /health || echo "DOWN rc=$?"
# 3. start the server in the background with nohup ... &, then sleep 1
# 4. print the new PID and call /health again
pgrep -f app.server
`
const linux_s5_c4_solution = `kill $(pgrep -f app.server)
curl -s http://localhost:8080/health || echo "DOWN rc=$?"
nohup python3 -m app.server --port 8080 > /tmp/server.log 2>&1 &
sleep 1
echo "NEW PID: $(pgrep -f app.server)"
curl -s http://localhost:8080/health
`
const linux_s5_c4_tests = [{"name": "The server was stopped: curl exits with 7", "type": "stdout_contains", "expected": "DOWN rc=7"}, {"name": "The server runs with a new PID", "type": "stdout_regex", "expected": "NEW PID: (?!542)\\d+"}, {"name": "The health check answers UP again", "type": "stdout_contains", "expected": "\"status\": \"UP\""}]

// linux-s5-c5
const linux_s5_c5_title = "Challenge 5: 404 or Server Down? Read the Exit Code"
const linux_s5_c5_description = "With curl -sf call /api/v1/missing and print \"missing rc=$?\". Then stop the server (kill 542), call /health the same way and print \"down rc=$?\". Explain the difference in a comment."
const linux_s5_c5_hint = "-f makes an HTTP status ≥ 400 return exit code 22; connection refused = 7. curl -sf URL; echo \"missing rc=$?\""
const linux_s5_c5_initialCode = `# 1. curl -sf http://localhost:8080/api/v1/missing; echo "missing rc=$?"
# 2. kill 542, then curl -sf on /health; echo "down rc=$?"
`
const linux_s5_c5_solution = `curl -sf http://localhost:8080/api/v1/missing; echo "missing rc=$?"
kill 542
curl -sf http://localhost:8080/health; echo "down rc=$?"
# 22 = the server answered, but with an HTTP error (404); 7 = nobody is listening on the port
`
const linux_s5_c5_tests = [{"name": "404 with -f gives exit code 22", "type": "stdout_contains", "expected": "missing rc=22"}, {"name": "Server down gives exit code 7", "type": "stdout_contains", "expected": "down rc=7"}, {"name": "Port 8080 is free after kill", "type": "stdout_regex", "expected": "^(?![\\s\\S]*UP)"}]
</script>

# **Session 5: Process Management, System & Network Diagnostics**

<CourseProgress :total="6" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/linux-for-testing/session-5-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View course handbook (PDF)</a>
  <a href="/downloads/linux-for-testing/session-5-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download session scripts (ZIP)</a>
</div>


So far you have learned to move around the file system (Session 1), to read and filter logs (Sessions 2 and 3) and to understand who may do what on a Linux machine (Session 4). All of that was about **files**. In this session we look at what is **running**: processes, the ports they listen on, the resources they consume and the HTTP requests through which they talk to the world.

This is the session that separates a tester who writes "the app doesn't work" from one who writes "the `orders-api` service is not listening on port 8080 because an old instance (PID 4127, started 3 days ago) is holding the port; after `kill -15` and a restart, `/health` answers 200 in 120 ms". The first report costs a developer an hour. The second one gets fixed in five minutes.

**By the end of the session you will be able to:**

- find any process with `ps aux`, `pgrep` and `top`/`htop`, and understand what every column means;
- stop a process properly, with `SIGTERM` before `SIGKILL`, and interpret the exit codes 130, 137 and 143;
- start processes in the background (`&`, `jobs`, `nohup`, `timeout`) without losing them;
- check disk, memory and machine load with `df -h`, `du -sh`, `free -h` and `uptime`;
- find out who is listening on a port with `ss -tulpn` (and with `lsof`/`netstat` on older systems);
- test an API straight from the terminal with `curl` (status, headers, body, time) and extract fields with `jq`;
- fully diagnose a backend that refuses connections and free the blocked port.

> 💡 Did you know? Every output in this session's terminal blocks is **real**. The commands were run on 5 December 2026 in a Linux container with **Bash 5.2.21** (the Wandbox service), through a lab script. We only replaced the temporary path with `/home/qa` and the container user with `qa`, to keep things readable. The hapifyMe API responses were captured live on the same day. Commands that need administrator rights or tools missing from the container (`lsof`, `netstat`, `systemctl`, `htop`) are marked **statically verified**: their syntax and typical output were checked against the manual pages.

## **Chapter 1: Is the environment sick, or the application? The tester's triage 🩺**

**🧠 Perspective**

In Sessions 2 and 3 you learned to look for `ERROR` in `/var/log/app.log` and to count the 500 codes in the nginx log. Logs, however, tell you what has **already** happened. When a test fails right now with "Connection refused", you need something else: to look at the live system while the problem is happening. That is what today's session is about: real-time diagnostics.

### 1.1 Why system diagnostics is the tester's job

In a modern team the tester is often the first person to notice that "something is wrong" with the test environment: the regression suite suddenly fails at 80 %, the API tests time out, the CI pipeline stops at the smoke step. At that moment there are two wrong temptations:

- **"It's a bug, I'll open a ticket."** The developer loses an hour discovering that the service wasn't even running.
- **"Not my job, I'll wait for DevOps."** The team is blocked for half a day.

The right path is the third one: **triage**. In two or three minutes, with a few commands you will learn today, you establish whether the problem is in the **environment** (process stopped, port taken, disk full, network) or in the **application** (wrong code). Only then do you report it, with evidence.

The ISTQB standard calls this **defect isolation**: separating the symptom from the cause and giving the developer the minimum information needed to reproduce the problem. A good report always contains the environment, the steps, the expected result, the actual result and the **evidence**. The commands in this session produce exactly that evidence.

### 1.2 The four triage questions

![Fig. 1 — Triage of a failed test: four questions before "it is a bug!"](/images/sessions/linux-for-testing/lx_s5_en/fig01_triage.png)

*Fig. 1 — Triage of a failed test: four questions before "it is a bug!":*

- **Is the process running?** If the service is not in the process list, there is no point testing it. Check the logs to see why it died.
- **Is the port listening?** The process may be running, but on another port, only on `127.0.0.1`, or it may have failed to start because someone else holds the port.
- **Are resources OK?** A disk at 100 % or a machine with no RAM left makes the application behave "strangely" without any bug in the code.
- **Do the network and the API answer?** DNS, firewall, expired token, 5xx error. This is where actual testing of the application begins.

The order matters: each question removes a whole class of causes. If the first three get a "YES" and the API answers with 500, you have a serious bug candidate. If one of the first three gets a "NO", you have an environment problem and you report it as such.

#### 💡 The QualiAdept Analogy: "The doctor on call"

A doctor on call does not start with an MRI. First they check the vital signs: pulse, blood pressure, temperature, oxygen saturation. It takes two minutes and rules out half of the possible diagnoses. `ps`, `ss`, `df`, `free` and `curl` are a server's vital signs. You check them **every time**, before any complicated investigation, and you write them in the chart (the bug report).

![Photo 1 — International Space Station flight controllers monitoring the station's systems in real time](/images/sessions/linux-for-testing/photos/lx_s5_missioncontrol.jpg)

*Photo 1 — Flight controllers of the International Space Station (Mission Control, Johnson Space Center) monitor the station's systems in real time during Expedition 44. Diagnosing a live system always starts with its vital signs. Source: Bill Stafford / NASA, Wikimedia Commons, public domain*

### 1.3 The session lab

Throughout the session we work in a `~/qa-lab` directory with two small "services" written specifically for the exercises (you will also find them in the session's code archive):

- `fake_api.pl` – a tiny backend that listens on `127.0.0.1:<port>` and answers `GET /health` with `{"status":"UP","version":"1.4.2"}`. It is written in Perl because Perl exists on almost every Linux, including the lab container. You don't need to understand Perl, only how to start and stop it.
- `worker.sh` – a Bash script that simulates a long-running service (for example a test runner or a queue consumer). When it receives `SIGTERM`, it "saves its report" and stops cleanly.

```bash
#!/usr/bin/env bash
# test worker: simulates a service that must be stopped cleanly
trap 'echo "[worker] SIGTERM received: flushing report, closing DB connections"; exit 0' TERM
echo "[worker] started, PID=$$"
while true; do sleep 1; done
```

The `trap` line says: "when you receive the `TERM` signal, run these commands". We come back to it in Chapter 4. `$$` is the PID of the script itself.

```bash
#!/usr/bin/env perl
# fake-api: a tiny test backend (answers every request with JSON)
use IO::Socket::INET;
my $port = $ARGV[0] || 8080;
my $s = IO::Socket::INET->new(LocalAddr => '127.0.0.1', LocalPort => $port, Listen => 5, ReuseAddr => 1)
  or die "bind: $!\n";
print "fake-api listening on 127.0.0.1:$port (pid $$)\n";
$| = 1;
while (my $c = $s->accept) {
  my $req = <$c>; $req =~ s/\r?\n$//;
  my $body = $req =~ m{/health} ? '{"status":"UP","version":"1.4.2"}' : '{"error":"not found"}';
  my $code = $req =~ m{/health} ? '200 OK' : '404 Not Found';
  print $c "HTTP/1.1 $code\r\nContent-Type: application/json\r\nContent-Length: " . (length($body) + 1) . "\r\nConnection: close\r\n\r\n$body\n";
  close $c;
}
```

Note the line `or die "bind: $!\n"`: if the port is already taken, the service dies with the operating system's message. That is exactly what happens to a real Java, Node or Python server when the port is taken. We will trigger this error on purpose in Chapter 7.

#### ⌨️ QualiAdept Terminal: set up the lab

On your machine (Ubuntu, WSL or a virtual machine) create the directory and the two files, then make them executable:

```console
qa@ubuntu:~$ mkdir -p ~/qa-lab/logs && cd ~/qa-lab
qa@ubuntu:~/qa-lab$ nano worker.sh        # paste the script above
qa@ubuntu:~/qa-lab$ nano fake_api.pl      # paste the server above
qa@ubuntu:~/qa-lab$ chmod +x worker.sh fake_api.pl
qa@ubuntu:~/qa-lab$ ls -l
```

- `chmod +x` (Session 4) grants the execute permission. Without it, `./worker.sh` answers "Permission denied".
- If you don't want to type the files by hand, they are ready in the archive `QA_Linux_Session_5_Source_Code.zip`, in the `scripts/` directory.

---

#### 🧪 Reflection exercise

Think about the last test that failed "out of the blue" for you in a shared environment (staging, QA). How many of the four questions could you have checked yourself, without asking for help? What evidence would you have attached to the ticket?

## **Chapter 2: Processes: what is actually running on the machine ⚙️**

**🧠 Perspective**

In Session 1 you learned that in Linux "everything is a file". The second half of that idea is that **everything that runs is a process**. A file is a recipe written on disk. A process is the recipe while it is being cooked: it has memory, an owner (the user from Session 4), a parent and a unique number, the PID.

### 2.1 Program, process, PID and PPID

When you run `./worker.sh`, the Linux kernel does three things:

1. **creates a new process** by copying the process that started it (your shell); the operation is called `fork`;
2. **loads the program** into the new process (the `exec` operation);
3. **gives it a unique number**, the PID (Process ID), and records who started it: the PPID (Parent Process ID).

This has a few practical consequences for a tester:

- the same program can run several times at once, as different processes with different PIDs (for example two instances of the same backend, an old one and a new one);
- a PID is **not permanent**: after a restart the service gets a different PID; never hard-code PIDs in scripts;
- every process runs **as a specific user**, with that user's permissions (Session 4); a service started by `root` cannot be stopped by the `qa` user without `sudo`.

### 2.2 `ps aux`: a snapshot of every process

`ps` (process status) takes a "snapshot" of the processes at that moment. The variant you will use 90 % of the time is `ps aux`: `a` = processes of all users, `u` = user-oriented format (with %CPU, %MEM), `x` = including processes without a terminal (services). The options are BSD style, **without a dash**.

In the lab we started `fake_api.pl` on port 8080 and a `sleep 600` in the background, then ran three variants of `ps`:

```console
qa@ubuntu:~/qa-lab$ ps aux
USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND
qa             1  0.0  0.0   1128   792 ?        SNs  12:34   0:00 /run/podman-init -- /bin/bash lab.sh
qa             2  0.0  0.1   4324  3488 ?        SN   12:34   0:00 /bin/bash lab.sh
qa             8  4.9  0.3  10260  7720 ?        SN   12:34   0:00 perl fake_api.pl 8080
qa             9  0.0  0.0   2696  1600 ?        SN   12:34   0:00 sleep 600
qa            11  0.0  0.1   7888  3996 ?        RN   12:34   0:00 ps aux
qa@ubuntu:~/qa-lab$ ps -ef --forest
UID          PID    PPID  C STIME TTY          TIME CMD
qa             1       0  0 12:34 ?        00:00:00 /run/podman-init -- /bin/bash lab.sh
qa             2       1  0 12:34 ?        00:00:00 /bin/bash lab.sh
qa             8       2  4 12:34 ?        00:00:00  \_ perl fake_api.pl 8080
qa             9       2  0 12:34 ?        00:00:00  \_ sleep 600
qa            12       2  0 12:34 ?        00:00:00  \_ ps -ef --forest
qa@ubuntu:~/qa-lab$ ps -o pid,ppid,user,stat,etime,cmd -C perl
    PID    PPID USER     STAT     ELAPSED CMD
      8       2 qa       SN         00:01 perl fake_api.pl 8080
```

![Fig. 2 — ps aux: how to read one row (real output)](/images/sessions/linux-for-testing/lx_s5_en/fig02_ps_aux_columns.png)

*Fig. 2 — ps aux: how to read one row (real output):*

- **PID and COMMAND** are the two columns you can't do anything without: what the process is and how you identify it.
- **%CPU and RSS** show consumption. RSS is real RAM, in KiB: 7720 KiB ≈ 7.5 MiB for our Perl server. A typical Java server uses hundreds of MiB.
- **STAT** is the process state. `S` = sleeping (waiting for a request), `R` = running right now. `N` means low priority (the lab container runs everything with `nice`).
- **TTY `?`** means the process is not attached to a terminal: that is what services look like.

On a real server, `ps aux` returns hundreds of rows. That is why you almost always combine it with `grep` (Session 2) or use `pgrep` directly (section 2.5).

- **`ps -ef --forest`** uses System V style (with a dash). It shows the `PPID` and, with `--forest`, draws the tree: you see immediately that `perl` and `sleep` are children of the shell with PID 2.
- **`ps -o pid,ppid,user,stat,etime,cmd -C perl`** lets you choose exactly the columns, and `-C perl` filters by command name. The `ELAPSED` column (how long the process has been running) is extremely useful: an instance started "3 days ago" when the deploy happened 10 minutes ago is an old, forgotten instance.

> 💡 Did you know? The classic `ps aux | grep java` also shows the row of `grep java` itself, because `grep` is a process too and it contains the word "java". The old trick is `ps aux | grep [j]ava`: the regular expression `[j]ava` matches "java", but the grep command line contains "[j]ava", so it no longer finds itself. The modern and cleaner alternative is `pgrep -af java`.

### 2.3 The process tree

![Fig. 3 — The process tree: every process has a parent (PPID)](/images/sessions/linux-for-testing/lx_s5_en/fig03_process_tree.png)

*Fig. 3 — The process tree: every process has a parent (PPID):*

- **PID 1** is the first process started by the kernel. On an Ubuntu server it is `systemd`; in our container it is `podman-init`.
- **The shell (PID 2)** started three children: the server, `sleep` and even the `ps` command.
- **When the parent dies**, the children still alive are "adopted" by PID 1. That is how orphan processes appear that keep ports busy after you have closed your terminal.

For a tester, the tree answers the question "who started this?". A `java -jar app.jar` whose parent is a `bash` from a colleague's SSH session is not the official service but an instance started by hand, for testing.

### 2.4 Choose your columns with `ps -o`

The most useful fields for `ps -o` are:

| Field | What it shows | Why you want it |
|---|---|---|
| `pid`, `ppid` | ID of the process and of its parent | identification, tree |
| `user` | the owner | are you allowed to stop it? |
| `stat` | the state (R, S, D, T, Z) | is it stuck? is it a zombie? |
| `etime` | time elapsed since start | new instance or old one? |
| `%cpu`, `%mem`, `rss` | consumption | who is choking the machine? |
| `cmd` / `args` | full command line, with arguments | which port, profile, config file |

Frequent examples (statically verified with `man ps`):

```console
qa@ubuntu:~$ ps -o pid,etime,cmd -p 4127              # a single process, by PID
qa@ubuntu:~$ ps -eo pid,user,%cpu,%mem,cmd --sort=-%cpu | head -6   # top 5 CPU consumers
qa@ubuntu:~$ ps -eo pid,rss,cmd --sort=-rss | head -6               # top 5 RAM consumers
```

### 2.5 `pgrep` and `pkill`: search and act by name

`pgrep` searches processes by name and returns their PIDs. It is safer than `ps | grep` and fits perfectly into scripts.

```console
qa@ubuntu:~/qa-lab$ pgrep perl
8
qa@ubuntu:~/qa-lab$ pgrep -a perl
8 perl fake_api.pl 8080
qa@ubuntu:~/qa-lab$ pgrep -f fake_api
8
qa@ubuntu:~/qa-lab$ pgrep -af "fake_api.pl 8080"
8 perl fake_api.pl 8080
qa@ubuntu:~/qa-lab$ pgrep nginx; echo "exit=$?"
exit=1
```

- **`pgrep perl`** searches the process name (only the first 15 characters of the executable name) and prints only the PID.
- **`-a`** adds the full command line, so you see what you found before acting on it.
- **`-f`** searches the **whole command line**, arguments included. That is how you tell `fake_api.pl 8080` apart from `fake_api.pl 9090`, although both are called `perl`.
- **The exit code** is 0 if something was found and 1 if not. The last line shows `exit=1` for `nginx`, which is not running. You will use this code in scripts (`if pgrep -f ...; then`) in Session 6.

`pgrep`'s twin is `pkill`: the same options, but instead of printing the PIDs it sends a signal (`SIGTERM` by default). The golden rule: **first run `pgrep -af` with exactly the same pattern**, check the list, and only then replace it with `pkill -f`. A `pkill -f java` on a shared server can stop Jenkins, Elasticsearch and your colleague's service all at once.

#### 🕵️ The Tester's Eye: "works on my machine" and the two instances

A classic symptom in test environments: "sometimes the test passes, sometimes it fails, with no pattern at all". A frequent cause is that **two instances** of the same service are running (an old one and a new one) behind a load balancer, or two versions competing for the same message queue. `pgrep -af service-name` returning two results and `ps -o pid,etime,cmd` showing very different start times are the evidence you attach to the ticket. It is a **deployment** defect, not a code defect, and it reaches the right team at the first attempt.

### 2.6 Process states

![Fig. 4 — Process states (the STAT column)](/images/sessions/linux-for-testing/lx_s5_en/fig04_process_states.png)

*Fig. 4 — Process states (the STAT column):*

- **R (running)** – using the CPU or queued for it.
- **S (sleeping)** – waiting for an event: a network request, a key press, a timer. Most healthy processes sit here.
- **D (uninterruptible sleep)** – waiting for the disk or the network at kernel level and **cannot be interrupted**, not even with `kill -9`. Many processes in `D` = a disk or network storage (NFS) in trouble.
- **T (stopped)** – temporarily stopped with `SIGSTOP` or `Ctrl+Z`.
- **Z (zombie)** – the process has finished, but its parent has not yet read its exit code. It uses no CPU or RAM, but it takes up a slot in the table.

We verified the `S → T → S` transition for real:

```console
qa@ubuntu:~/qa-lab$ sleep 600 &
qa@ubuntu:~/qa-lab$ ps -o pid,stat,cmd -p $!
    PID STAT CMD
      8 SN   sleep 600
qa@ubuntu:~/qa-lab$ kill -STOP $!
qa@ubuntu:~/qa-lab$ ps -o pid,stat,cmd -p $!
    PID STAT CMD
      8 TN   sleep 600
qa@ubuntu:~/qa-lab$ kill -CONT $!; ps -o pid,stat,cmd -p $!
    PID STAT CMD
      8 SN   sleep 600
```

`kill -STOP` doesn't kill the process. It freezes it (`TN`), and `kill -CONT` thaws it (`SN`). This is useful when you want to "pause" a heavy process without losing the work it has done.

> 💡 Did you know? A zombie can't be "killed", because it is already dead. The only fix is for the **parent** to read its exit code (with `wait`) or to be stopped itself. Then the zombie is adopted by PID 1, which cleans up. A few zombies are not a problem. Thousands of zombies created by a service point to a real bug in that service: it doesn't wait for its child processes.

#### 🧪 Reflection exercise

You run `pgrep -f "app.jar"` and get three PIDs. Which `ps -o` command would you run to find out, in a single row per process, which is the new instance, which is the old one and who started them?

## **Chapter 3: `top` and `htop`: real-time monitoring 📈**

**🧠 Perspective**

`ps` is a snapshot. When a performance test suddenly runs three times slower or CI "crawls", you need a film: who is using the processor **now**, second by second. That is the job of `top` and its friendlier sibling, `htop`.

### 3.1 `top`: the five lines at the top

`top` starts in interactive mode and refreshes every 3 seconds. In scripts and in CI we use it in **batch mode**: `-b` (no interface) and `-n 1` (a single iteration). Here is a real run on a very busy lab container:

```console
qa@ubuntu:~/qa-lab$ top -b -n 1 | head -12
top - 12:36:04 up 120 days, 18:41,  0 user,  load average: 12.19, 11.90, 12.85
Tasks:   5 total,   1 running,   4 sleeping,   0 stopped,   0 zombie
%Cpu(s):  0.0 us,  8.7 sy, 78.3 ni,  0.0 id,  0.0 wa,  0.0 hi,  0.0 si, 13.0 st 
MiB Mem :   1961.8 total,    253.2 free,    767.6 used,   1133.2 buff/cache     
MiB Swap:   5900.0 total,   5483.6 free,    416.4 used.   1194.2 avail Mem 

    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
      1 qa        30  10    1128    796    748 S   0.0   0.0   0:00.00 podman-+
      2 qa        30  10    4324   3292   3024 S   0.0   0.2   0:00.00 bash
      8 qa        30  10   10260   7780   5032 S   0.0   0.4   0:00.05 perl
     10 qa        30  10    8716   5116   3060 R   0.0   0.3   0:00.00 top
     11 qa        30  10    2708   1524   1428 S   0.0   0.1   0:00.00 head
qa@ubuntu:~/qa-lab$ uptime
 12:36:04 up 120 days, 18:41,  0 user,  load average: 12.19, 11.90, 12.85
qa@ubuntu:~/qa-lab$ nproc
2
```

![Fig. 5 — top: what to read in the first 5 lines](/images/sessions/linux-for-testing/lx_s5_en/fig05_top_reading.png)

*Fig. 5 — top: what to read in the first 5 lines:*

- **Line 1:** the time, how long the machine has been up (`up 120 days`) and the **load average** over 1, 5 and 15 minutes.
- **Line 2:** how many processes exist and in which state. The number of `zombie` processes should be 0 or very small.
- **Line 3:** how the processor is split: `us` (programs), `sy` (kernel), `ni` (low-priority programs), `id` (idle), `wa` (waiting for disk), `st` (time "stolen" by the hypervisor, on virtual machines).
- **Lines 4 and 5:** memory and swap. What matters is **`avail Mem`**, not `free`.

### 3.2 Load average: the number everyone misreads

The load average is the **average** number of processes running or queued for the processor (and, on Linux, those blocked in `D`). The value only makes sense **relative to the number of cores**, which you get with `nproc`:

| Load average | On 2 cores | On 16 cores |
|---|---|---|
| 1.0 | machine 50 % busy | almost idle |
| 2.0 | fully busy, no queue | 12 % |
| 12.2 (our run) | **~6× queue**: everything is slow | 76 %, still OK |

Our container had `load average: 12.19` on only 2 cores: every process waits roughly six times longer than it should. A performance test run on such a machine **doesn't measure the application, it measures the queue**. And an `st` of 13 % shows that the hypervisor is "stealing" processor time too, for other virtual machines on the same physical server.

#### 🕵️ The Tester's Eye: a performance test on a choking machine

Before any performance or load test, write `nproc`, `uptime` and the first lines of `top -b -n 1` in your report. If the load average is already high **before** you start the test, the results are not comparable with yesterday's run. Many "performance regressions" reported in Jira are actually another CI job running in parallel on the same agent. The same goes for UI tests that time out: a headless browser on a machine with a load of 12 on 2 cores fails for reasons that have nothing to do with the application.

### 3.3 `htop`: the same information, easier to read

`htop` is not installed by default on every distribution (`sudo apt install htop` on Ubuntu). It offers colours, a bar for every core, search and a process tree, plus mouse support.

![Photo 2 — htop running on an Ubuntu server: the bars at the top show each core's load, memory and swap](/images/sessions/linux-for-testing/photos/lx_s5_htop.jpg)

*Photo 2 — htop running on an Ubuntu server: the bars at the top show each core's load, memory and swap; below, the sortable process list. Source: Per Erik Strandberg (PER9000), Wikimedia Commons, licence CC BY-SA 3.0*

The keys you need (statically verified with `man top` and `man htop`):

| Action | `top` | `htop` |
|---|---|---|
| sort by CPU | `P` | `F6` → CPU% (or click the column) |
| sort by memory | `M` | `F6` → MEM% |
| find a process | `L` | `F3` or `/` |
| process tree | `V` | `F5` or `t` |
| filter by user | `u` | `u` |
| send a signal | `k` | `F9` (then choose the signal) |
| quit | `q` | `q` or `F10` |

#### ⌨️ QualiAdept Terminal: top without an interface, for evidence

You want a "snapshot" of the load to attach to a ticket or to save as a CI artifact:

```console
qa@ubuntu:~/qa-lab$ top -b -n 1 | head -15 > logs/top_$(date +%H%M).txt
qa@ubuntu:~/qa-lab$ top -b -n 1 -o %MEM | head -12     # sorted by memory
qa@ubuntu:~/qa-lab$ top -b -n 3 -d 2 | grep "load average"   # 3 measurements, 2 seconds apart
```

- `> logs/...` (Session 3) saves the output to a file, with the time in its name.
- `-o %MEM` changes the sort column; `-d 2` changes the interval between measurements.
- In CI, such a file saved at the start and at the end of a run explains many "flaky tests".

---

## **Chapter 4: Signals: how to stop a process properly 🛑**

**🧠 Perspective**

So far we have observed processes. Now we learn to **act** on them. In Linux you don't "close" a process directly. You send it a **signal**, a short message from the kernel, and the process (most of the time) decides what to do with it. The difference between the polite signal and the brutal one is the difference between a saved test report and a corrupted one.

### 4.1 What a signal is

A signal is a small number (1–64) with a name. The command that sends them is called, for historical and slightly misleading reasons, `kill`, even though not every signal kills. `kill -l` lists them all:

```console
qa@ubuntu:~/qa-lab$ kill -l 15 9 2 1
TERM
KILL
INT
HUP
qa@ubuntu:~/qa-lab$ kill -l | head -3
 1) SIGHUP	 2) SIGINT	 3) SIGQUIT	 4) SIGILL	 5) SIGTRAP
 6) SIGABRT	 7) SIGBUS	 8) SIGFPE	 9) SIGKILL	10) SIGUSR1
11) SIGSEGV	12) SIGUSR2	13) SIGPIPE	14) SIGALRM	15) SIGTERM
```

Of the 64 signals, a tester routinely uses five:

![Fig. 6 — The signals a tester actually uses](/images/sessions/linux-for-testing/lx_s5_en/fig06_signals.png)

*Fig. 6 — The signals a tester actually uses:*

- **SIGTERM (15)** is `kill`'s default signal. It means "please stop". The process can catch it and clean up.
- **SIGINT (2)** is what `Ctrl+C` sends in the terminal.
- **SIGHUP (1)** used to be sent when you "hung up the phone" (the terminal). Many services (nginx, for example) use it today for "reload your configuration".
- **SIGKILL (9)** cannot be caught, ignored or delayed. The kernel stops the process instantly. It is the **last** resort.
- **SIGSTOP (19)** freezes the process (state `T`); `SIGCONT` resumes it.

### 4.2 SIGTERM vs. SIGKILL, run for real

Our `worker.sh` script has a `trap` for `TERM`. We start it twice and stop it once with `kill -15` and once with `kill -9`:

```console
qa@ubuntu:~/qa-lab$ ./worker.sh &
qa@ubuntu:~/qa-lab$ sleep 1; kill -15 $!; wait $!; echo "exit=$?"
[worker] started, PID=8
[worker] SIGTERM received: flushing report, closing DB connections
exit=0
qa@ubuntu:~/qa-lab$ ./worker.sh &
qa@ubuntu:~/qa-lab$ sleep 1; kill -9 $!; wait $!; echo "exit=$?"
[worker] started, PID=11
lab.sh: line 37:    11 Killed                  ./worker.sh
exit=137
```

The difference is obvious:

- **With `kill -15`**, the worker managed to write "flushing report, closing DB connections" and exited with the code it chose: **0**.
- **With `kill -9`**, it wrote nothing at all. The shell only reports "Killed", and the exit code is **137**.

Now imagine the worker is your test runner, which writes the JUnit XML report at the end. With `SIGTERM`, the report is saved and CI shows the results. With `SIGKILL`, you are left with a half-written XML file that CI can't read, and the whole run shows up as an "error", without any detail.

#### 💡 The QualiAdept Analogy: "The request and the plug"

`SIGTERM` is like telling a colleague: "Please save and shut down your laptop, we're leaving in 5 minutes." They save their documents, close their applications, then close the lid. `SIGKILL` is pulling the plug out of the socket. The laptop is guaranteed to stop, immediately, but everything unsaved is lost, and on restart it may ask for a "disk check". You only pull the plug when your colleague doesn't answer at all.

### 4.3 Exit codes: 128 + the signal number

When a process dies from a signal it did **not** catch, the shell reports the exit code **128 + the signal number**. We verified it for real:

```console
qa@ubuntu:~/qa-lab$ sleep 60 & kill -15 $!; wait $!; echo "exit=$?"
exit=143
qa@ubuntu:~/qa-lab$ sleep 60 & kill -2 $!; wait $!; echo "exit=$?"
exit=130
qa@ubuntu:~/qa-lab$ sleep 60 & kill -9 $!; wait $!; echo "exit=$?"
lab.sh: line 35:    10 Killed                  sleep 60
exit=137
```

| Exit code | Meaning | Where you'll see it |
|---|---|---|
| `0` | success | every passing test |
| `1` | general error | failed test, `grep` with no match |
| `124` | stopped by `timeout` | a CI step that exceeded its limit (Chapter 5) |
| `130` | 128 + 2: `SIGINT` (Ctrl+C) | you stopped the suite by hand |
| `137` | 128 + 9: `SIGKILL` | **OOM killer** or `kill -9`; in Docker/Kubernetes: "OOMKilled" |
| `143` | 128 + 15: `SIGTERM` | stop requested by the orchestrator (deploy, scale down) |

#### 🕵️ The Tester's Eye: exit 137 in CI

A CI job that fails with "exit code 137" and no error message in the log almost never means a failed test. Most of the time the kernel ran out of memory and the **OOM killer** (Out Of Memory) picked the largest process, usually the browser or the test JVM, and stopped it with `SIGKILL`. The evidence is in `dmesg` or `journalctl -k` (the message "Out of memory: Killed process …", statically verified) or in the container status ("OOMKilled"). The fix is more memory for the runner or fewer tests in parallel, not "rerun until it passes".

### 4.4 `trap`: how a script cleans up after itself

We have already seen `trap` in `worker.sh`. The general form is:

```bash
trap 'commands to run' SIGNAL [SIGNAL...]
```

The forms used most in a test script (we go into detail in Session 6):

```bash
trap 'rm -f /tmp/qa_run.lock' EXIT          # on any exit: remove the lock
trap 'echo "Interrupted by user"; exit 130' INT
trap 'kill "$API_PID" 2>/dev/null' EXIT     # stop the server started by the test, whatever happens
```

`EXIT` is not a real signal but a Bash "pseudo-signal": its commands run whenever the script exits. Careful: **nothing** runs on `SIGKILL`, not even `trap ... EXIT`. One more reason why `kill -9` is the last resort.

### 4.5 `kill`, `pkill`, `killall`: three ways to aim

| Command | Targets by | Example | Risk |
|---|---|---|---|
| `kill PID` | exact PID | `kill -15 4127` | low: you hit exactly one process |
| `kill %1` | shell job number | `kill %1` | low: only your jobs |
| `pkill -f pattern` | regex on the command line | `pkill -f "app.jar --port 8080"` | medium: check first with `pgrep -af` |
| `killall name` | exact executable name | `killall java` | **high**: every `java` process |

`pkill` and `killall` also send `SIGTERM` by default; you change the signal the same way: `pkill -9 -f ...`, `killall -s KILL java`. On Solaris and other old Unix systems, `killall` really stopped **every** process on the machine. On Linux it doesn't, but the name remains a good warning.

### 4.6 The escalation ladder

![Fig. 7 — The escalation ladder: stopping a process without corrupting data](/images/sessions/linux-for-testing/lx_s5_en/fig07_kill_escalation.png)

*Fig. 7 — The escalation ladder: stopping a process without corrupting data:*

- **Identify** the process with `pgrep -af` and check with `ps -o pid,etime,cmd` that it is the right one.
- **Ask politely** with `kill -15 PID`.
- **Wait** 5–10 seconds. A Java server or a database may need a few seconds to finish the requests in progress.
- **Only if it is still running**, use `kill -9 PID`.
- **Confirm**: the process is gone (`ps -p PID`), the port is free (`ss -tlnp`), and the log shows the last message.

The scripted version of this ladder, which you will meet again in Session 6, looks like this:

```bash
kill -15 "$PID"
for i in 1 2 3 4 5 6 7 8 9 10; do
  ps -p "$PID" > /dev/null || { echo "stopped cleanly after ${i}s"; break; }
  sleep 1
done
ps -p "$PID" > /dev/null && { echo "not responding, SIGKILL"; kill -9 "$PID"; }
```

#### 🧪 Reflection exercise

A colleague tells you: "I always use `kill -9`, it's safe." Give them two concrete examples from QA work (test reports, test databases, lock files, ports) in which `kill -9` causes a problem that `kill -15` would have avoided.

## **Chapter 5: Jobs, background processes and processes that survive ⏳**

**🧠 Perspective**

As a tester you constantly start things that take time: a test server, a 40-minute regression suite, a `tail -f` on a log (Session 2). If you start them in the foreground, the terminal is blocked. If you send them to the background the wrong way, they disappear when you close your SSH session. This chapter teaches you to keep several processes running in parallel, under control.

### 5.1 Foreground and background: `&`, `jobs`, `fg`, `bg`

A command followed by `&` runs **in the background**: the shell gives you the prompt back immediately. The shell keeps track of these processes as **jobs**, numbered `%1`, `%2`, ...

```console
qa@ubuntu:~/qa-lab$ sleep 300 &
qa@ubuntu:~/qa-lab$ sleep 400 &
qa@ubuntu:~/qa-lab$ jobs -l
[1]-     8 Running                 sleep 300 &
[2]+     9 Running                 sleep 400 &
qa@ubuntu:~/qa-lab$ kill %1
qa@ubuntu:~/qa-lab$ sleep 0.2; jobs -l
[2]+     9 Running                 sleep 400 &
qa@ubuntu:~/qa-lab$ kill %2; wait; echo "jobs left: $(jobs | wc -l)"
jobs left: 0
```

- **`jobs -l`** shows the jobs with their number, PID and state. `+` marks the "current" job (the latest one), `-` the one before it.
- **`kill %1`** sends `SIGTERM` to job 1, without you having to know its PID.
- **`wait`** waits for every background job to finish. At the end, none is left.

![Fig. 8 — Foreground, background and processes that survive the terminal](/images/sessions/linux-for-testing/lx_s5_en/fig08_jobs.png)

*Fig. 8 — Foreground, background and processes that survive the terminal:*

- **`Ctrl+Z`** freezes the foreground process (state `T`) and gives you the prompt back.
- **`bg %1`** lets it continue, but in the background. **`fg %1`** brings it back to the foreground.
- **`$!`** holds the PID of the last process started in the background. You will use it all the time in scripts: `./server & SERVER_PID=$!`.
- **`nohup`, `disown`, `timeout`** are the tools on the right: we explain them below.

The typical interactive flow (statically verified, `help jobs`, `help fg` in Bash):

```console
qa@ubuntu:~/qa-lab$ ./run_regression.sh          # oops, this takes 40 minutes
^Z
[1]+  Stopped                 ./run_regression.sh
qa@ubuntu:~/qa-lab$ bg %1
[1]+ ./run_regression.sh &
qa@ubuntu:~/qa-lab$ tail -f logs/regression.log   # follow the progress; Ctrl+C stops only tail
```

### 5.2 `nohup`: survive the terminal closing

When you close the terminal or the SSH connection drops, the shell sends `SIGHUP` to its jobs, which usually stop. `nohup` starts the command with `SIGHUP` ignored. The standard combination also redirects the output to a file (Session 3):

```console
qa@ubuntu:~/qa-lab$ nohup ./worker.sh > logs/worker.out 2>&1 &
qa@ubuntu:~/qa-lab$ sleep 1; cat logs/worker.out
[worker] started, PID=8
qa@ubuntu:~/qa-lab$ kill -15 $!; sleep 1.5; cat logs/worker.out
[worker] started, PID=8
[worker] SIGTERM received: flushing report, closing DB connections
```

- **`> logs/worker.out 2>&1`** sends both stdout and stderr to the file. Without a redirection, `nohup` writes to `nohup.out` on its own.
- **The process ran quietly in the background**, and on `kill -15` it left its last message in the log. That is a clean stop.

The alternative is `disown %1` (or `disown -h %1`): it removes an already running job from the shell's list, so it no longer receives `SIGHUP`. For long sessions on servers, the professional tools are `tmux` or `screen` (terminal sessions that stay alive on the server) and, for real services, `systemd` or Docker.

> 💡 Did you know? The name "hangup" comes from terminals connected by modem and telephone line. When you "hung up the phone", the connection dropped and the system sent `SIGHUP` to your programs. `nohup` ("no hang up") has existed since 1970s Unix and works exactly the same today.

### 5.3 `timeout`: nothing may run forever

A stuck test (a `curl` without a timeout, a wrong `while`, a browser waiting for a dialog) can keep a CI agent busy for hours. `timeout` from coreutils starts the command and stops it after the given duration:

```console
qa@ubuntu:~/qa-lab$ timeout 2 sleep 10; echo "exit=$?"
exit=124
qa@ubuntu:~/qa-lab$ timeout -s KILL 1 sleep 10; echo "exit=$?"
lab.sh: line 39:    16 Killed                  timeout -s KILL 1 sleep 10
exit=137
```

- **`timeout 2 sleep 10`** sent `SIGTERM` after 2 seconds. Code **124** is `timeout`'s convention for "I stopped the command, it ran out of time".
- **`timeout -s KILL 1 ...`** sends `SIGKILL` directly, and the code becomes 137 (128 + 9).
- **The best variant** is `timeout -k 10 300 ./suite.sh`: `SIGTERM` after 5 minutes and, if it still hasn't stopped 10 seconds later, `SIGKILL`. That is exactly the escalation ladder from Chapter 4, in a single command (statically verified, `man timeout`).

#### 🕵️ The Tester's Eye: the server started with `&` in CI

In GitHub Actions or GitLab CI each step (`run:`) usually runs in a new shell. A `./start_server.sh &` in one step can be stopped together with that step's shell, and the tests in the next step get "Connection refused". What you check: the server and the tests run **in the same step** (or the server is started as a separate service or container), there is an **active wait** until `/health` answers (a retry loop, in Session 6) and a `trap 'kill $SERVER_PID' EXIT` that cleans up. A `sleep 10` "to give it time to start" is a classic source of flaky tests.

#### ⌨️ QualiAdept Terminal: three processes in parallel

Practise on your machine:

```console
qa@ubuntu:~/qa-lab$ ./fake_api.pl 8080 > logs/api.out 2>&1 &
qa@ubuntu:~/qa-lab$ API_PID=$!
qa@ubuntu:~/qa-lab$ ./worker.sh > logs/worker.out 2>&1 &
qa@ubuntu:~/qa-lab$ sleep 300 &
qa@ubuntu:~/qa-lab$ jobs -l
qa@ubuntu:~/qa-lab$ kill -15 "$API_PID" %2 %3
qa@ubuntu:~/qa-lab$ wait; jobs -l; cat logs/worker.out
```

- `kill` accepts several targets at once: a PID and two jobs.
- At the end, `jobs -l` prints nothing, and `worker.out` contains the clean-stop message.

---

## **Chapter 6: System resources: disk, memory, load 💾**

**🧠 Perspective**

A healthy process on a sick machine still behaves like a sick process. When the disk is full, the database can no longer write, the logs stop, and the application answers with 500. When memory runs out, the kernel starts stopping processes (Chapter 4, exit 137). The third triage question is: "does the machine have the resources it needs?"

### 6.1 `df -h`: how much space each partition has

`df` (disk free) shows space **at file system level**. `-h` (human-readable) prints easy-to-read units (G, M, K), and an argument (here `.`) limits the result to the partition that directory lives on:

```console
qa@ubuntu:~/qa-lab$ df -h .
Filesystem      Size  Used Avail Use% Mounted on
overlay          56G   43G   12G  80% /
```

On a real server, `df -h` without an argument lists every partition: `/`, `/boot`, `/var` (often separate, because that is where logs and databases grow), plus the temporary `tmpfs` file systems. The usual alert thresholds are 85 % (warning) and 90–95 % (critical). A disk at 100 % shows up in the application logs as "No space left on device" (in Java an `IOException`, in Python `OSError: [Errno 28]`).

> 💡 Did you know? A disk can be "full" even when `df -h` shows free space: when it runs out of **inodes**, the maximum number of files. It happens when a test generates millions of small files (screenshots, temporary session files). You check it with `df -i` (statically verified, `man df`).

### 6.2 `du`: who filled up the disk

`df` tells you the disk is full. `du` (disk usage) tells you **who** filled it. In the lab we created a few large log files, as after a test run with the `DEBUG` log level:

```console
qa@ubuntu:~/qa-lab$ du -sh logs reports
25M	logs
13M	reports
qa@ubuntu:~/qa-lab$ du -h --max-depth=1 . | sort -h
13M	./reports
25M	./logs
37M	.
qa@ubuntu:~/qa-lab$ ls -lhS logs | head -5
total 25M
-rw-r--r-- 1 qa      qa       18M Dec  5 12:40 api-debug.log
-rw-r--r-- 1 qa      qa      6.0M Dec  5 12:40 selenium.log
-rw-r--r-- 1 qa      qa      300K Dec  5 12:40 smoke-full.log
-rw-r--r-- 1 qa      qa        45 Dec  5 12:40 smoke.log
```

![Fig. 9 — df vs du: the whole partition vs one directory](/images/sessions/linux-for-testing/lx_s5_en/fig09_df_du.png)

*Fig. 9 — df vs du: the whole partition vs one directory:*

- **`du -sh logs reports`**: `-s` (summary) gives a single total per directory, `-h` uses readable units.
- **`du -h --max-depth=1 . | sort -h`**: the total of each subdirectory, sorted in ascending order with `sort -h` (which understands "M" and "G"), so the largest comes last.
- **`ls -lhS`** sorts files by size, largest first (`-S`). The culprit is immediately visible: `api-debug.log`, at 18 MB.

On a real test server, the commands that find the culprits quickly are (statically verified):

```console
qa@ubuntu:~$ sudo du -xh --max-depth=1 / 2>/dev/null | sort -h | tail -5   # the largest directories on /
qa@ubuntu:~$ sudo du -sh /var/log/* | sort -h | tail -5                     # the largest logs
qa@ubuntu:~$ find /tmp -type f -size +100M -mtime +7 -ls                    # files > 100 MB, older than 7 days
```

`-x` stays on the same partition (it doesn't go into `/proc` or mounted disks), and `2>/dev/null` hides the "Permission denied" errors (Session 3).

#### 🕵️ The Tester's Eye: don't delete a log someone is writing to

You found a 40 GB `api-debug.log`. The temptation is `rm`. The problem: if the service still has it open, the space is **not freed** (the file disappears from the directory, but the process keeps it open until a restart), and `df` keeps showing the disk as full. The right fix for an active log is to empty it: `: > api-debug.log` or `truncate -s 0 api-debug.log`. Files that are deleted but still open can be found with `sudo lsof +L1` (statically verified). And in the bug report you write the real cause: "DEBUG log level active in staging, without rotation (logrotate)".

### 6.3 `free -h`: memory

```console
qa@ubuntu:~/qa-lab$ free -h
               total        used        free      shared  buff/cache   available
Mem:           1.9Gi       840Mi       224Mi       244Ki       1.1Gi       1.1Gi
Swap:          5.8Gi       415Mi       5.4Gi
```

The columns that matter:

- **`total`** – all the machine's RAM.
- **`used`** – used by processes.
- **`buff/cache`** – used by the kernel to keep recently read files in memory. It is released automatically when a process needs it.
- **`available`** – the **real figure** of memory available for new applications: `free` plus the part of `buff/cache` that can be released.

The classic mistake is to look at `free`. Our machine shows only 224 MiB free, but `available` is 1.1 GiB. It has no memory problem at all: Linux deliberately uses free RAM as cache. Problems start when `available` drops towards zero and **`Swap used`** grows quickly. Then the machine starts moving memory to disk, everything becomes tens of times slower, and the OOM killer is close.

### 6.4 `uptime` and `nproc`: the load, in short

We saw in Chapter 3 that `uptime` shows the same line as the first row of `top`, and `nproc` prints the number of cores. They are perfect for a diagnostic line in a CI script:

```bash
echo "host=$(hostname) cpus=$(nproc) $(uptime | sed 's/.*load/load/')"
echo "disk: $(df -h / | awk 'NR==2 {print $5 " used, " $4 " free"}')"
echo "mem:  $(free -h | awk '/^Mem/ {print $7 " available of " $2}')"
```

These three lines of `awk` and `sed` (Session 3) turn three commands into a one-line summary, ideal at the start of any run log.

#### 💡 The QualiAdept Analogy: "The car boot before the holiday"

`df -h` tells you how full the boot is. `du -sh` opens each bag to see which one is heavy. `free -h` is like the car's fuel tank: what matters is how many kilometres you can still drive (`available`), not how empty the gauge looks at one moment. And nobody sets off on a long trip without checking all three first.

---

#### 🧪 Reflection exercise

A file upload test fails only in staging, with `500 Internal Server Error`. Which three commands from this chapter would you run before opening a bug, and what would you look for in each result?

## **Chapter 7: Ports, sockets and connections 🔌**

**🧠 Perspective**

The process is running, the resources are OK. The second triage question is still open: **is the service listening where the tests are looking for it?** In the QA Manual Masterclass you worked with URLs like `https://apps.qualiadept.eu/hapifyme/api/v1`. Today we go one level down: to the IP address, the port and the process guarding that port.

### 7.1 IP, port, socket

A machine has one or more **IP addresses** (for example `10.0.0.15` on the internal network, `127.0.0.1` for "myself"). On every address there are 65,535 TCP **ports** and as many UDP ones. A service that wants to receive requests asks the kernel: "give me port 8080 on address X". The combination **protocol + IP + port + the listening process** is called a **socket**.

![Fig. 10 — Ports and sockets: address + door + who waits at the door](/images/sessions/linux-for-testing/lx_s5_en/fig10_ports_sockets.png)

*Fig. 10 — Ports and sockets: address + door + who waits at the door:*

- **The IP is the building's address, the port is the door number**, and the process is the person standing at that door and answering.
- **Well-known ports:** 22 (SSH), 80 (HTTP), 443 (HTTPS), 5432 (PostgreSQL), 3306 (MySQL), 6379 (Redis), 8080/8443 (application servers, test environments), 4444 (Selenium Grid).
- **`0.0.0.0`** means "I listen on every address": anyone on the network can come in. **`127.0.0.1`** means "only from this machine".
- **The trap at the bottom:** a service started on `127.0.0.1` works perfectly when you test it locally, but tests run from another runner get "Connection refused".

![Photo 3 — The back of a data centre patch panel: every cable leads to a port](/images/sessions/linux-for-testing/photos/lx_s5_patchpanel.jpg)

*Photo 3 — The back of an Ethernet patch panel in a data centre. The physical ports of a switch are not the same thing as TCP ports, but the idea is identical: a number identifies exactly the "door" traffic comes in through. Source: Kbh3rd, Wikimedia Commons, licence CC BY 4.0*

### 7.2 `ss -tulpn`: who listens on which port

`ss` (socket statistics) is the modern tool, part of the `iproute2` package on every current Linux. The option combination you will type hundreds of times is **`-tulpn`**:

```console
qa@ubuntu:~/qa-lab$ ss -tlnp
State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess
LISTEN 0      5          127.0.0.1:8080      0.0.0.0:*    users:(("perl",pid=8,fd=3))
qa@ubuntu:~/qa-lab$ ss -tulpn | grep -E "State|:8080"
Netid State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess
tcp   LISTEN 0      5          127.0.0.1:8080      0.0.0.0:*    users:(("perl",pid=8,fd=3))
```

![Fig. 11 — ss -tulpn: who holds port 8080? (real output)](/images/sessions/linux-for-testing/lx_s5_en/fig12_ss_columns.png)

*Fig. 11 — ss -tulpn: who holds port 8080? (real output):*

- **`-t` / `-u`**: TCP / UDP sockets. **`-l`**: only those in the `LISTEN` state (waiting for connections). **`-p`**: the process and its PID. **`-n`**: numbers instead of names (`8080`, not `http-alt`), which is also faster.
- **`Local Address:Port`** = `127.0.0.1:8080`: the service listens locally only.
- **`users:(("perl",pid=8,fd=3))`**: the `perl` process, PID 8, holds the port through file descriptor 3.
- **Without `sudo`**, the `Process` column is shown only for your own processes. For services started by `root` or another user you need `sudo ss -tulpn`.

Other useful combinations (statically verified, `man ss`):

```console
qa@ubuntu:~$ ss -tn state established '( dport = :5432 )'   # active connections to PostgreSQL
qa@ubuntu:~$ ss -s                                          # summary: how many TCP connections, in which states
qa@ubuntu:~$ sudo ss -tlnp 'sport = :8080'                  # only port 8080
```

### 7.3 `netstat` and `lsof`: the classic tools

You will find `netstat` in old tutorials, on CentOS 6/7 servers and in many products' documentation. It belongs to the `net-tools` package, considered obsolete and not installed by default on modern Ubuntu (`sudo apt install net-tools`). The options are almost identical:

```console
qa@ubuntu:~$ sudo netstat -tulpn | grep :8080
tcp        0      0 127.0.0.1:8080          0.0.0.0:*               LISTEN      4127/java
```

`lsof` (list open files) starts from the Session 1 idea ("everything is a file", sockets included) and answers the same question from another angle:

```console
qa@ubuntu:~$ sudo lsof -i :8080
COMMAND  PID USER   FD   TYPE DEVICE SIZE/OFF NODE NAME
java    4127 app    45u  IPv6  81234      0t0  TCP *:http-alt (LISTEN)
qa@ubuntu:~$ sudo lsof -t -i :8080      # only the PID, ideal for scripts
4127
```

Both blocks are **statically verified** (the column format from `man netstat` and `man lsof`; the PID and user are illustrative), because `netstat` and `lsof` don't exist in the lab container. That is exactly why `ss` is worth remembering: it is present almost everywhere, minimal containers included.

| Question | Modern | Classic |
|---|---|---|
| Who listens on ports? | `ss -tulpn` | `netstat -tulpn` |
| Who holds port 8080? | `ss -tlnp 'sport = :8080'` | `lsof -i :8080` |
| Only the PID of the process on 8080 | `ss -tlnp` + extraction | `lsof -t -i :8080` or `fuser 8080/tcp` |
| Active connections to the DB | `ss -tn state established` | `netstat -tn \| grep ESTABLISHED` |

### 7.4 "Address already in use": the busy port

What happens if you start a second instance of the same service on the same port? We tried it for real, with `fake_api.pl` already running on 8080:

```console
qa@ubuntu:~/qa-lab$ perl fake_api.pl 8080; echo "exit=$?"
bind: Address already in use
exit=98
```

The kernel refuses the `bind` operation with the error `EADDRINUSE`, which has number **98** on Linux. Our Perl server exited with exactly this code. A Java server shows `java.net.BindException: Address already in use` in the same situation, Node.js shows `Error: listen EADDRINUSE: address already in use :::8080`, and Python `OSError: [Errno 98] Address already in use`. Four languages, one cause: **someone is already holding the door**.

We then started an instance on another port, 9090, which works without problems, and checked that two sockets are now listening:

```console
qa@ubuntu:~/qa-lab$ perl fake_api.pl 9090 & sleep 1; ss -tln
fake-api listening on 127.0.0.1:9090 (pid 14)
State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess
LISTEN 0      5          127.0.0.1:8080      0.0.0.0:*          
LISTEN 0      5          127.0.0.1:9090      0.0.0.0:*          
```

### 7.5 Testing a port without `curl`: `/dev/tcp`

On minimal containers ("slim" Docker images, CI runners) there is often no `curl`, no `telnet` and no `nc`. Bash, however, has a built-in trick: the special file `/dev/tcp/HOST/PORT`. Opening it opens a real TCP connection:

```console
qa@ubuntu:~/qa-lab$ exec 3<>/dev/tcp/127.0.0.1/8080 && printf "GET /health HTTP/1.1\r\nHost: localhost\r\n\r\n" >&3 && cat <&3
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 34
Connection: close

{"status":"UP","version":"1.4.2"}
qa@ubuntu:~/qa-lab$ echo > /dev/tcp/127.0.0.1/7070; echo "exit=$?"
lab.sh: connect: Connection refused
lab.sh: line 42: /dev/tcp/127.0.0.1/7070: Connection refused
exit=1
```

- **On port 8080**, `exec 3<>/dev/tcp/...` opened the connection on descriptor 3. We wrote an HTTP request into it by hand, and `cat <&3` printed the complete response: status, headers, body.
- **On port 7070**, where nothing listens, the connection was refused immediately (`Connection refused`, exit 1).

`/dev/tcp` is not a real file: only Bash interprets it (not `sh`, not `dash`). The shortest form of a port test is:

```bash
if (echo > /dev/tcp/127.0.0.1/8080) 2>/dev/null; then echo "8080 open"; else echo "8080 closed"; fi
```

### 7.6 Refused, timeout or 200

![Fig. 12 — Refused, timeout or 200: three symptoms, three causes](/images/sessions/linux-for-testing/lx_s5_en/fig11_refused_timeout.png)

*Fig. 12 — Refused, timeout or 200: three symptoms, three causes:*

- **Connection refused** comes back **instantly**. The machine exists and answers, but nothing listens on that port (service stopped, wrong port or service bound to `127.0.0.1` only). You check with `ss -tlnp` and `pgrep`.
- **Timeout** means no answer arrives. Usually a firewall drops the packets, the host is down or the route is wrong. You check with `ping` and `curl --max-time`.
- **An HTTP code** (200, 401, 500) means the network and TCP work and the HTTP server answered. Only from here on are you testing the application itself.

This distinction tells you **who** gets the ticket: "refused" → the team that deploys the service; "timeout" → network / infrastructure; "500" → the application's developers.

### 7.7 `ping`, DNS and `/etc/hosts`

`ping` sends ICMP "echo request" packets and measures how long the answer takes. It answers the question "does the machine exist and is it reachable on the network?":

```console
qa@ubuntu:~$ ping -c 3 api.internal.local
PING api.internal.local (10.0.0.15) 56(84) bytes of data.
64 bytes from api.internal.local (10.0.0.15): icmp_seq=1 ttl=64 time=0.412 ms
64 bytes from api.internal.local (10.0.0.15): icmp_seq=2 ttl=64 time=0.389 ms
64 bytes from api.internal.local (10.0.0.15): icmp_seq=3 ttl=64 time=0.401 ms

--- api.internal.local ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2031ms
rtt min/avg/max/mdev = 0.389/0.400/0.412/0.009 ms
```

This block is **statically verified**: the format comes from `man ping` (iputils), and the times are illustrative. The lab container is not allowed to send ICMP packets. Without `-c 3`, `ping` runs forever on Linux and you stop it with `Ctrl+C`.

Two important traps:

- **Many servers and firewalls block ICMP.** A `ping` with no answer does **not** prove the service is down. A successful `curl` on port 443 is better evidence.
- **The first line shows which IP the name resolved to.** If `api.internal.local` resolves to a different IP than you expected, the problem is DNS or `/etc/hosts` (in the LMS seed, `10.0.0.15 api.internal.local`). You check the resolution without sending any packets with `getent hosts api.internal.local` (statically verified).

![Photo 4 — Mike Muuss (1958–2000), author of the ping program](/images/sessions/linux-for-testing/photos/lx_s5_muuss.jpg)

*Photo 4 — Mike Muuss (1958–2000), a researcher at the US Army Ballistic Research Laboratory, wrote the `ping` program in a single night in December 1983 to debug a network problem. The name comes from the sound of sonar. Source: Lee Butler, Wikimedia Commons, licence CC0*

#### 🕵️ The Tester's Eye: "works on localhost, fails in CI"

The developer starts the service on their laptop, runs the tests and everything is green. In CI the same service runs in one container and the tests, in another container, get "Connection refused". A frequent cause: the service listens on `127.0.0.1` (the default for the development servers of many frameworks, Flask or Vite for example), and "localhost" in the test container is not the same as "localhost" in the service container. The evidence is a single line: `ss -tlnp` in the service container shows `127.0.0.1:8080` instead of `0.0.0.0:8080`. The fix is `--host 0.0.0.0` (or the equivalent), plus a start-up test that checks exactly that.

#### ⌨️ QualiAdept Terminal: map your ports

On your machine, start two instances of the lab server and map them:

```console
qa@ubuntu:~/qa-lab$ ./fake_api.pl 8080 > logs/a.out 2>&1 &
qa@ubuntu:~/qa-lab$ ./fake_api.pl 9090 > logs/b.out 2>&1 &
qa@ubuntu:~/qa-lab$ ss -tlnp | grep perl
qa@ubuntu:~/qa-lab$ ./fake_api.pl 8080; echo "exit=$?"     # a third instance: what code do you get?
qa@ubuntu:~/qa-lab$ (echo > /dev/tcp/127.0.0.1/7070) 2>/dev/null || echo "7070 closed"
qa@ubuntu:~/qa-lab$ kill %1 %2
```

- The third instance must die with `bind: Address already in use` and `exit=98`.
- After `kill %1 %2`, `ss -tlnp | grep perl` prints nothing.

---

## **Chapter 8: curl and jq: testing the API from the terminal 🌐**

**🧠 Perspective**

In the QA Manual Masterclass you tested APIs with Postman, and in Python for Testing with `requests`. On a test server, in a CI container or in an SSH session at 2 a.m. you have neither Postman nor an IDE. But you almost always have `curl`. It is the most widespread HTTP tool in the world: it runs on Linux, macOS and Windows 10+, in routers, cars, game consoles and even in the Ingenuity helicopter on Mars.

### 8.1 The first GET

We work with the **hapifyMe** training API (`https://apps.qualiadept.eu/hapifyme/api/v1`), which you have already used in the API courses. To avoid repeating the long address, we put it in a variable (Session 6 covers variables in detail):

```console
qa@ubuntu:~$ API=https://apps.qualiadept.eu/hapifyme/api/v1
qa@ubuntu:~$ curl $API/health
{"success":true,"status":200,"data":{"status":"healthy","service":"hapifyMe REST API v1","database":"connected","latency_ms":0.06,"php_version":"8.1.34","timestamp":"2026-12-05T14:32:36+02:00"}}
```

The response is the **real** one, captured on 5 December 2026 at 14:32. Without any option, `curl` performs a `GET` and prints only the response **body**. You see neither the status code nor the headers. For a tester that is too little, so the first thing you learn are the options.

![Photo 5 — Daniel Stenberg, author and lead maintainer of curl since 1998](/images/sessions/linux-for-testing/photos/lx_s5_stenberg.jpg)

*Photo 5 — Daniel Stenberg, the Swedish developer who created curl in 1998 and has maintained it for more than 25 years. The libcurl library runs today on more than 20 billion devices. Source: Daniel Stenberg, Wikimedia Commons, licence CC BY-SA 3.0*

### 8.2 A tester's options

![Fig. 13 — Anatomy of a tester's curl command (hapifyMe, real response)](/images/sessions/linux-for-testing/lx_s5_en/fig13_curl_anatomy.png)

*Fig. 13 — Anatomy of a tester's curl command (hapifyMe, real response):*

- **`-s`** (silent) hides the progress bar, which otherwise appears on stderr when the result goes to a file or a pipe.
- **`-o file`** saves the body to a file. With `-o /dev/null` you throw it away, when you only care about the code.
- **`-w '%{http_code}\n'`** (write-out) prints, after the transfer, variables about the response: HTTP code, time, size.
- **`-X POST`** chooses the method. **`-H`** adds a header. **`-d`** sends a body (and implies `POST`).

| Option | What it does | Example |
|---|---|---|
| `-i` | include the response headers in the output | `curl -i $API/health` |
| `-I` | send `HEAD`: headers only | `curl -I https://example.com` |
| `-v` | the whole dialogue: DNS, TLS, request, response | debugging |
| `-s` / `-S` | silent / but still show errors | `curl -sS ...` in scripts |
| `-o FILE` | body to a file | `-o body.json` |
| `-w FORMAT` | information after the transfer | `-w '%{http_code} %{time_total}\n'` |
| `-X METHOD` | the HTTP method | `-X DELETE` |
| `-H 'Name: value'` | a header | `-H "Authorization: Bearer $TOKEN"` |
| `-d DATA` / `-d @file` | body (implicit `POST`) | `-d @login.json` |
| `-L` | follow 3xx redirects | pages that redirect |
| `--max-time N` | give up after N seconds | every automated test |
| `-f` / `--fail` | exit 22 on HTTP ≥ 400 | CI scripts |
| `--retry N` | retry on temporary errors | health check at start-up |
| `-k` | **ignore the TLS certificate** | lab **only** (see Chapter 11) |

### 8.3 Response headers: `-i`

With `-i`, `curl` prints the status line and the headers, then the body. Here is exactly what our lab server sends (the same bytes we read for real with `/dev/tcp` in Chapter 7):

```console
qa@ubuntu:~/qa-lab$ curl -i http://127.0.0.1:8080/health
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 34
Connection: close

{"status":"UP","version":"1.4.2"}
```

What you check in the headers, as a tester:

- **the status line:** the HTTP version and the code (`200 OK`);
- **`Content-Type`:** a JSON API must return `application/json`. hapifyMe returns `application/json; charset=utf-8`. A `text/html` on an error usually means that the web server or a proxy answered, not the application;
- **cache and security headers:** hapifyMe sends `Cache-Control: no-store, no-cache, must-revalidate`, correct for an API with personal data;
- **`Content-Length`:** does it match the body? A truncated response is a real defect.

### 8.4 Only the status code: `-s -o /dev/null -w`

The most used combination in test scripts is the one that prints **only the HTTP code**:

```console
qa@ubuntu:~$ curl -s -o /dev/null -w '%{http_code}\n' $API/health
200
qa@ubuntu:~$ curl -s -o /dev/null -w '%{http_code}\n' $API/auth/me
401
qa@ubuntu:~$ curl -s -o /dev/null -w '%{http_code}\n' $API/nu-exista
404
```

All three are real codes, received live. The value can go straight into a variable and be compared (Session 6):

```bash
CODE=$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$API/health")
if [ "$CODE" = "200" ]; then echo "PASS health"; else echo "FAIL health: $CODE"; fi
```

Other useful `-w` variables (statically verified, `man curl`): `%{time_total}` (total duration, in seconds), `%{time_connect}` (how long the TCP connection took), `%{time_starttransfer}` (up to the first byte of the response, i.e. TTFB), `%{size_download}` (body size) and `%{remote_ip}`. In our live measurements, `/health` answered in about 0.9 seconds on the first request (new TLS connection) and the following requests in 0.1–0.2 seconds.

### 8.5 POST with JSON: `-X`, `-H`, `-d`

The hapifyMe login needs a `POST` to `/auth/login` with a JSON body. Here is an attempt with wrong credentials, with the real response:

```console
qa@ubuntu:~$ curl -s -X POST "$API/auth/login" \
>   -H 'Content-Type: application/json' \
>   -d '{"email":"nu.exista@qualiadept.eu","password":"gresit123"}' \
>   -w '\nHTTP %{http_code}\n'
{"success":false,"status":401,"message":"Invalid credentials"}
HTTP 401
```

- **`\` at the end of a line** continues the command on the next line (`>` is the shell's continuation prompt).
- **The single quotes** around the JSON are mandatory: inside double quotes, the shell would try to interpret `$`, `!` and the inner quotes.
- **Without `-H 'Content-Type: application/json'`**, `curl -d` sends `application/x-www-form-urlencoded`, and many APIs answer with 400 or 415.
- **Note the generic message** "Invalid credentials": the server doesn't say whether the e-mail or the password is wrong. That is correct security practice, and you check it explicitly.

For larger bodies, keep the JSON in a file and send it with `-d @file`:

```console
qa@ubuntu:~/qa-lab$ cat data/register.json
{"first_name":"QA","last_name":"Linux","email":"qa.lx.s5.1796473974540@qualiadept.eu","password":"Linux2026!"}
qa@ubuntu:~/qa-lab$ curl -s -X POST "$API/auth/register" -H 'Content-Type: application/json' -d @data/register.json
{"success":true,"status":201,"data":{"token":"eyJ…(truncated)","token_type":"Bearer","expires_in":2592000,"user":{"id":341,"username":"qa_linux","first_name":"QA","last_name":"Linux","email":"qa.lx.s5.1796473974540@qualiadept.eu","profile_pic":"assets/images/profile_pics/defaults/head_sun_flower.png","num_posts":0,"num_likes":0}}}
```

The response is real (`201 Created`). We created a test account with a unique e-mail, generated from the current time, and closed it at the end of the demonstration with `POST /users/close-account`, which answered `200` and `"Account closed successfully"`. The token is deliberately truncated: a valid token is a temporary password and is never published (see Chapter 11).

### 8.6 Authentication with a Bearer token

Protected endpoints require the `Authorization: Bearer <token>` header. We checked the three possible situations live:

| Request | Code | Real message |
|---|---|---|
| `GET /auth/me` without the header | `401` | `Unauthorized: Missing Bearer token in Authorization header` |
| `GET /auth/me` with a made-up token | `401` | `Unauthorized: Invalid or expired token` |
| `GET /auth/me` with the token received at login | `200` | `data.user` with `id`, `username`, `email`, `friends_count`… |

```bash
TOKEN=$(curl -s -X POST "$API/auth/login" -H 'Content-Type: application/json' \
          -d @data/login.json | jq -r '.data.token')
curl -s "$API/auth/me" -H "Authorization: Bearer $TOKEN"
```

Here the quotes are **double**, on purpose: we want the shell to replace `$TOKEN` with its value. With single quotes, the server would receive the literal text `$TOKEN` and answer `401 Invalid or expired token`. Almost every beginner makes this mistake.

### 8.7 `jq`: from JSON to the field you need

A single-line JSON response is hard to read, and `grep` on JSON is fragile. `jq` is a command-line JSON processor (`sudo apt install jq`). It takes JSON as input and applies a **filter**.

![Fig. 14 — jq: from raw JSON to exactly the field you need](/images/sessions/linux-for-testing/lx_s5_en/fig14_jq.png)

*Fig. 14 — jq: from raw JSON to exactly the field you need:*

- **`.`** is the identity filter: it prints the whole JSON, formatted and indented.
- **`.data.status`** walks down the object, field by field.
- **`-r`** (raw) removes the quotes around text, so you can use it in a variable.
- **`-e`** sets the exit code from the result: 1 if the last result is `false` or `null`. Perfect for assertions in scripts.

On the real `/health` response:

```console
qa@ubuntu:~$ curl -s $API/health | jq .
{
  "success": true,
  "status": 200,
  "data": {
    "status": "healthy",
    "service": "hapifyMe REST API v1",
    "database": "connected",
    "latency_ms": 0.06,
    "php_version": "8.1.34",
    "timestamp": "2026-12-05T14:32:36+02:00"
  }
}
qa@ubuntu:~$ curl -s $API/health | jq -r '.data.status'
healthy
qa@ubuntu:~$ curl -s $API/health | jq '.data | keys'
[
  "database",
  "latency_ms",
  "php_version",
  "service",
  "status",
  "timestamp"
]
qa@ubuntu:~$ curl -s $API/auth/me | jq -r '.message'
Unauthorized: Missing Bearer token in Authorization header
qa@ubuntu:~$ curl -s $API/auth/me | jq -e '.success'; echo "exit=$?"
false
exit=1
```

The `jq` outputs are **computed on the real responses** saved during the session, following the rules of the jq 1.7 manual (statically verified; `jq` does not exist in the lab container). Note that `keys` returns the keys **sorted alphabetically**, not in response order.

`jq` filters you will use often:

| Filter | What it does | Sample result |
|---|---|---|
| `.data.user.email` | one field, deep inside | `"qa.lx.s5…@qualiadept.eu"` |
| `.data.items[0]` | the first element of a list | an object |
| `.data.items \| length` | how many elements the list has | `20` |
| `.data.items[] \| .id` | the `id` field of each element | `101`, `100`, … |
| `select(.status == "PENDING")` | filters the elements | only the pending orders |
| `{status, msg: .message}` | builds a new object | `{"status":401,"msg":"…"}` |
| `.data.user \| "\(.id) \(.username)"` | text with interpolation | `341 qa_linux` |

#### 🕵️ The Tester's Eye: `grep` on JSON lies to you

You could check health with `curl -s $API/health | grep healthy`. It seems to work, but it also passes for `{"status":"unhealthy"}`, because "unhealthy" contains "healthy". It would even pass for an HTML error page that contains the word "healthy" somewhere. `jq -e '.data.status == "healthy"'` checks **the right field** and **the exact value** and returns an exit code the pipeline can use directly. The rule: `grep` for logs (text), `jq` for JSON (structure).

#### ⌨️ QualiAdept Terminal: a mini smoke test with curl

The script below (in the archive, `scripts/api_smoke.sh`) checks three hapifyMe endpoints and prints PASS or FAIL. Run it on your machine, which has internet access:

```bash
#!/usr/bin/env bash
set -euo pipefail
API="${API:-https://apps.qualiadept.eu/hapifyme/api/v1}"
check() {   # check METHOD PATH EXPECTED_CODE
  local code
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 -X "$1" "$API$2")
  if [ "$code" = "$3" ]; then echo "PASS $1 $2 -> $code"; else echo "FAIL $1 $2 -> $code (expected $3)"; return 1; fi
}
check GET /health 200
check GET /auth/me 401
check GET /nu-exista 404
```

- With the real responses of 5 December, the output is three `PASS` lines.
- The `check` function and `set -euo pipefail` are the subject of Session 6. Here, just note the idea: **the HTTP code becomes an assertion**.

---

## **Chapter 9: Case study: the backend refuses connections 🕵️**

**🧠 Perspective**

We learned the commands one by one. Now we chain them into a complete investigation, in exactly the triage order from Chapter 1. The scenario is one of the most frequent in test environments, and it is this session's central challenge.

### 9.1 The scenario

Monday, 09:10. The nightly pipeline has deployed the new version of the `orders-api` backend to the QA environment. The smoke suite fails completely:

```text
FAILED tests/smoke/test_orders.py::test_health - requests.exceptions.ConnectionError:
HTTPConnectionPool(host='127.0.0.1', port=8080): Max retries exceeded with url: /health
(Caused by NewConnectionError('Failed to establish a new connection: [Errno 111] Connection refused'))
```

`Errno 111` is `ECONNREFUSED`: nothing is listening on that port. The DevOps colleague is on holiday. You have SSH access to the machine and 15 minutes before stand-up.

### 9.2 The investigation, run for real

In the lab, `fake_api.pl` plays the backend. An **old** instance is still running on 8080, and the deploy tries to start the new instance:

```console
qa@ubuntu:~/qa-lab$ perl fake_api.pl 8080; echo "exit=$?"
bind: Address already in use
exit=98
qa@ubuntu:~/qa-lab$ ss -tlnp | grep ":8080"
LISTEN 0      5          127.0.0.1:8080      0.0.0.0:*    users:(("perl",pid=8,fd=3))
qa@ubuntu:~/qa-lab$ PID=$(pgrep -f "fake_api.pl 8080"); echo "PID=$PID"
PID=8
qa@ubuntu:~/qa-lab$ ps -o pid,ppid,etime,cmd -p "$PID"
    PID    PPID     ELAPSED CMD
      8       2       00:01 perl fake_api.pl 8080
qa@ubuntu:~/qa-lab$ kill -15 "$PID"; sleep 1; ps -p "$PID" > /dev/null || echo "process $PID stopped"
process 8 stopped
qa@ubuntu:~/qa-lab$ ss -tln | grep ":8080" || echo "port 8080 is free"
port 8080 is free
qa@ubuntu:~/qa-lab$ perl fake_api.pl 8080 > logs/api.out 2>&1 & sleep 1; cat logs/api.out
fake-api listening on 127.0.0.1:8080 (pid 19)
qa@ubuntu:~/qa-lab$ exec 3<>/dev/tcp/127.0.0.1/8080; printf "GET /health HTTP/1.1\r\nHost: localhost\r\n\r\n" >&3; cat <&3
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 34
Connection: close

{"status":"UP","version":"1.4.2"}
```

![Fig. 15 — Case study: the backend refuses connections – the real steps](/images/sessions/linux-for-testing/lx_s5_en/fig15_case_study.png)

*Fig. 15 — Case study: the backend refuses connections – the real steps:*

- **Step 1:** the new instance doesn't start (`bind: Address already in use`, exit 98). In the deploy log, this is the line you are looking for.
- **Steps 2–4:** `ss` shows **who** holds the port (PID 8), `pgrep -f` confirms that it is also `fake_api.pl 8080`, and `ps -o etime` shows how long it has been running.
- **Step 5:** a **clean** stop, with `SIGTERM`. No `kill -9` was needed.
- **Steps 6–7:** the port is free, the new instance starts, and `/health` answers `200 OK`.

> 💡 Did you know? On a real server, the "old instance" is often a process someone started by hand for quick debugging (`java -jar app.jar &` in an SSH session), which stayed alive after the session closed (adopted by PID 1, Chapter 2). `ps -o pid,ppid,user,etime,cmd -p PID` shows who started it and when. `PPID 1` plus a human user instead of `app` or `root` is the classic signature.

### 9.3 The "system service" variant

In production and in serious QA environments the backend is not started with `&`, but as a **systemd service** or a **Docker container**. The diagnostic steps are the same, but the control commands differ (statically verified, `man systemctl`, `docker ps --help`):

```console
qa@ubuntu:~$ systemctl status orders-api            # running? since when? last log lines
qa@ubuntu:~$ journalctl -u orders-api -n 50 --no-pager   # the service log
qa@ubuntu:~$ sudo systemctl restart orders-api      # sends SIGTERM, then starts it again
qa@ubuntu:~$ docker ps --format '{{.Names}}\t{{.Ports}}' | grep 8080   # which container publishes 8080?
qa@ubuntu:~$ docker logs --tail 50 orders-api
```

The common-sense rule: **a service managed by systemd or Docker is stopped through systemd or Docker**, not with `kill`. Otherwise the manager restarts it immediately (for example with `Restart=always`) and you get the impression that `kill` "doesn't work".

### 9.4 The report you write

What you found out in 5 minutes becomes a short incident report, with evidence:

```text
Title: [QA env] orders-api doesn't start after deploy: port 8080 held by an old instance

Environment: qa-01, deploy #482 (Monday 09:02)
Symptom: smoke 0/12, "Connection refused" on 127.0.0.1:8080
Evidence:
  - deploy.log: "bind: Address already in use" (exit 98)
  - ss -tlnp: 127.0.0.1:8080 LISTEN users:(("java",pid=4127,fd=45))
  - ps -o pid,ppid,user,etime,cmd -p 4127: PPID 1, user dan.dev, ELAPSED 3-01:12:40, java -jar orders-api-1.3.9.jar
Action: kill -15 4127 (clean stop in 2 s), service restart -> /health 200 in 118 ms, smoke 12/12
Probable cause: instance started by hand on Friday for debugging, left running
Proposal: the deploy should check the port before start and fail explicitly; forbid manual starts on qa-01
```

Note what the report does **not** contain: "the app doesn't work", "maybe it's the network", "I ran kill -9 on everything that was java". It contains facts, commands, outputs and a prevention proposal. The example (PID 4127, user `dan.dev`) is illustrative.

#### 🕵️ The Tester's Eye: prevention is part of the test

A good tester doesn't stop at "fixed it". They ask: **which test would have caught this automatically?** Here, a *pre-flight* step in the pipeline (Session 6) that checks before start-up that the port is free and, after start-up, that `/health` answers 200 with the **new** version (`"version":"1.4.2"`, not `1.3.9`). The second check also catches the most treacherous case: the old instance answers 200, the tests pass, but they are testing **the wrong version**.

---

## **Chapter 10: The QualiAdept Decision Matrix 🧭**

**🧠 Perspective**

Every session in this course ends with a matrix: the symptom you see, the first command you run, what you look for in the output and whom you send the problem to. It is the "on-call card" you can print and stick next to your monitor.

### 10.1 From symptom to command

| Symptom in the test | First command | What you look for | Conclusion / who gets it |
|---|---|---|---|
| `Connection refused` | `ss -tulpn \| grep :PORT` | is there a `LISTEN` on the port? | nothing → service stopped: `pgrep`, logs, deploy |
| `Address already in use` at start-up | `ss -tlnp 'sport = :PORT'` | the PID holding the port | old instance → `kill -15`, then root cause |
| works locally, not from another container | `ss -tlnp` | `127.0.0.1:PORT` vs `0.0.0.0:PORT` | wrong host configuration → dev/DevOps |
| timeout | `ping -c 3 HOST`, `curl --max-time 5 -v` | DNS, route, firewall | network / infrastructure |
| `curl` gets 5xx | `curl -s -i URL`, the application log | stack trace, `ERROR` | application bug → developers |
| unexpected `401` / `403` | `curl -s URL -H "Authorization: Bearer $TOKEN" \| jq -r .message` | missing / expired / wrong token | test data or authorisation defect |
| everything is slow | `uptime`, `nproc`, `top -b -n 1` | load ≫ cores, `wa`, `st` | overloaded machine → don't report performance |
| `No space left on device` | `df -h`, then `du -h --max-depth=1 \| sort -h` | partition at 100 %, the culprit directory | logs, artifacts → clean-up + rotation |
| exit 137 / "Killed" in CI | `dmesg \| grep -i "out of memory"` (sudo), `free -h` | OOM killer | not enough memory on the runner |
| exit 124 | the step duration | `timeout` stopped the command | stuck test or limit too low |
| the test passes, but on another version | `curl -s URL/health \| jq -r .version` | the version that answers | failed deploy, old instance active |
| the process doesn't stop on `kill` | `ps -o pid,stat,cmd -p PID` | `D` (I/O) or automatic restart | stuck storage / systemd service |

### 10.2 The five golden rules

1. **Triage before the ticket.** Process → port → resources → network/API. It takes two minutes.
2. **`SIGTERM` before `SIGKILL`.** Always. Wait a few seconds, then confirm.
3. **Don't kill what isn't yours.** `pgrep -af` before any `pkill`. On a shared server, check the user and the PPID.
4. **`jq` for JSON, `grep` for text.** Assertions on JSON are made on fields, not on substrings.
5. **Every network command has a timeout.** `curl --max-time`, `timeout`. A test that can wait forever will, one day, wait forever.

---

## **Chapter 11: 🛡️ The Tester's Eye & AI Guardrails**

**🧠 Perspective**

AI assistants (ChatGPT, Copilot, Claude, Gemini) are excellent at reminding you of an `ss` option or a `jq` filter. They are also very confident when they suggest commands that, run on a shared server, do more harm than the original problem. System diagnostics is exactly the area where a wrong command costs the most: you work on live machines, with other people's processes.

### 11.1 "Quick" commands AI frequently suggests

| What the AI suggests | Why it is dangerous | What you do instead |
|---|---|---|
| `sudo kill -9 $(sudo lsof -t -i :8080)` | kills whatever holds the port, without knowing what it is; no clean-up | `ss -tlnp`, `ps -o pid,user,etime,cmd`, then `kill -15` |
| `sudo fuser -k 8080/tcp` | same thing, sends `SIGKILL` by default | identify the process first |
| `pkill -f java` / `killall node` | stops **every** Java/Node process: Jenkins, Elasticsearch, your colleague's IDE | `pgrep -af "orders-api.*8080"`, then targeted |
| `kill -9 -1` | sends `SIGKILL` to all your processes; as root, practically to all | never |
| `curl -k https://...` "to make it work" | disables TLS verification: hides expired certificates or a MITM attack | report the certificate; `-k` only in the lab, documented |
| `curl -s https://site/install.sh \| sudo bash` | runs unseen code, as root | download, read, then run |
| `sudo rm -rf /var/log/*` "to free space" | you lose the evidence; processes keep the files open, so the space is not freed | `du` + `truncate -s 0` on the culprit file, rotation |
| `echo 3 \| sudo tee /proc/sys/vm/drop_caches` "to free RAM" | empties a useful cache; `available` already showed the real memory | read `available`, not `free` |
| `chmod 777` on a socket or a log directory | opens access to everyone (Session 4) | the minimal permissions needed |

### 11.2 What you never paste into an AI chat

- **The output of `curl -v`**: it contains the `Authorization: Bearer ...` header, i.e. your valid token.
- **Tokens, API keys, passwords** from `.env` files or from `config.json`.
- **A full `ps aux`** from a production server: command lines often contain passwords (`--db-password=...`), internal URLs, customer names.
- **Logs with personal data** (e-mails, phone numbers, customer IPs), without anonymisation (Session 2).

Anonymise first: `sed -E 's/(Bearer )[A-Za-z0-9._-]+/\1<REDACTED>/'` (Session 3), and replace internal hosts with `internal-host`.

### 11.3 Checklist before running a command suggested by AI

1. **Do I understand every option?** If not, `man command` or `command --help`. You don't run what you can't explain to a colleague.
2. **Which machine am I on?** Look at `hostname` and the prompt. `qa-01` is not `prod-db-01`.
3. **What does it affect?** Only my process, or other people's too? One PID, or every process matching a pattern?
4. **Is it reversible?** `kill -15` + restart is reversible. `kill -9` on a database in the middle of a write, or `rm` on logs, is not.
5. **Run the "just look" variant first.** `pgrep -af` before `pkill`, `ls` before `rm`, `curl -I` before `curl -X DELETE`.
6. **Did I leave a trace?** Write the command and its result in the ticket. A diagnosis without a trace can't be verified.

#### 🕵️ The Tester's Eye: the AI doesn't see your machine

An AI model doesn't know what runs on your server, who else works on it and what PID 4127 means. It gives you the **statistically likely** answer to the question you asked, not the **correct** answer for your situation. Use it like a colleague who knows many commands by heart but has never seen the server: you ask it for the syntax, and you make the decision yourself, based on your own evidence (`ss`, `ps`, logs).

---

## **Chapter 12: 💻 Interactive Terminal Challenges**

**🧠 Perspective**

You have seen every command run on a real Bash. Now it is your turn. The challenges below are the same as on the session page of the QualiAdept LMS (`lms.qualiadept.eu`), where you solve them straight in the browser, in the `<LinuxTerminal>` virtual terminal, and the LMS checks the result automatically.

### Challenge 1: Find the Backend Process

**Scenario:** E2E tests time out. First triage step: is the service running? With which PID? You will use the PID in the next steps (logs, kill).

**Difficulty:** easy · **Concepts:** ps aux · grep -v grep · pgrep -f · >  
**Material:** Session 5 – chapter “💻 Interactive Terminal Challenges”

<LinuxTerminal
  challenge-id="linux-s5-c1"
  :title="linux_s5_c1_title"
  :description="linux_s5_c1_description"
  :initial-code="linux_s5_c1_initialCode"
  :test-cases="linux_s5_c1_tests"
  :solution="linux_s5_c1_solution"
  :hint="linux_s5_c1_hint"
/>

---

### Challenge 2: Who Is Listening on Port 8080?

**Scenario:** Tests report “Connection refused” on 8080. You check whether the port is open and which process holds it – before opening a bug.

**Difficulty:** easy · **Concepts:** ss -tlnp · lsof -i · porturi / ports  
**Material:** Session 5 – chapter “💻 Interactive Terminal Challenges”

<LinuxTerminal
  challenge-id="linux-s5-c2"
  :title="linux_s5_c2_title"
  :description="linux_s5_c2_description"
  :initial-code="linux_s5_c2_initialCode"
  :test-cases="linux_s5_c2_tests"
  :solution="linux_s5_c2_solution"
  :hint="linux_s5_c2_hint"
/>

---

### Challenge 3: Health Check With HTTP Code and Saved Evidence

**Scenario:** The pipeline’s “wait-for-it” step: tests start only when the service answers 200 and reports UP.

**Difficulty:** medium · **Concepts:** curl -s -o -w · %{http_code} · grep -q · &&  
**Material:** Session 5 – chapter “💻 Interactive Terminal Challenges”

<LinuxTerminal
  challenge-id="linux-s5-c3"
  :title="linux_s5_c3_title"
  :description="linux_s5_c3_description"
  :initial-code="linux_s5_c3_initialCode"
  :test-cases="linux_s5_c3_tests"
  :solution="linux_s5_c3_solution"
  :hint="linux_s5_c3_hint"
/>

---

### Challenge 4: Restart the Hung Service

**Scenario:** Staging is “stuck” after a load test. A controlled restart is a standard procedure before re-running the suite.

**Difficulty:** advanced · **Concepts:** kill · curl exit 7 · nohup … & · pgrep -f  
**Material:** Session 5 – chapter “💻 Interactive Terminal Challenges”

<LinuxTerminal
  challenge-id="linux-s5-c4"
  :title="linux_s5_c4_title"
  :description="linux_s5_c4_description"
  :initial-code="linux_s5_c4_initialCode"
  :test-cases="linux_s5_c4_tests"
  :solution="linux_s5_c4_solution"
  :hint="linux_s5_c4_hint"
/>

---

### Challenge 5: 404 or Server Down? Read the Exit Code

**Scenario:** The CI script must tell “wrong endpoint” (test or routing bug) from “service down” (environment problem) – they are different tickets.

**Difficulty:** advanced · **Concepts:** curl -f · exit code 22 vs 7 · $? · triaj / triage  
**Material:** Session 5 – chapter “💻 Interactive Terminal Challenges”

<LinuxTerminal
  challenge-id="linux-s5-c5"
  :title="linux_s5_c5_title"
  :description="linux_s5_c5_description"
  :initial-code="linux_s5_c5_initialCode"
  :test-cases="linux_s5_c5_tests"
  :solution="linux_s5_c5_solution"
  :hint="linux_s5_c5_hint"
/>

## **Chapter 13: Recap: cheat-sheet & Practical mission 🎯**

**🧠 Perspective**

You have walked the whole triage path: process, port, resources, network, API. The recap below is the session's "pocket card", and the practical mission brings everything together in a single script you will reuse.

### 13.1 Cheat-sheet: the session's commands

| Command | What it does | Typical example |
|---|---|---|
| `ps aux` | every process, with CPU/RAM | `ps aux \| grep [j]ava` |
| `ps -ef --forest` | the process tree, with PPID | who started the process |
| `ps -o pid,etime,cmd -p PID` | columns of your choice | how long it has been running |
| `pgrep -af pattern` | search by command line | `pgrep -af "app.jar"` |
| `pkill -f pattern` | send a signal by pattern | after `pgrep -af` |
| `top -b -n 1` / `htop` | live load | `top -b -n 1 \| head -15` |
| `uptime`, `nproc` | load average, cores | load relative to cores |
| `kill -15 PID` | clean stop (`SIGTERM`) | first choice |
| `kill -9 PID` | forced stop (`SIGKILL`) | last resort |
| `kill -l` | list of signals | `kill -l 15` → `TERM` |
| `cmd &`, `$!`, `jobs -l`, `fg`, `bg`, `wait` | background jobs | `./server & PID=$!` |
| `nohup cmd > log 2>&1 &` | survives the terminal closing | lab servers |
| `timeout -k 10 300 cmd` | time limit (exit 124) | every CI step |
| `df -h` / `df -i` | partition space / inodes | is the disk full? |
| `du -sh DIR` / `du -h --max-depth=1 \| sort -h` | who uses the space | logs, artifacts |
| `free -h` | memory; read `available` | RAM exhausted? |
| `ss -tulpn` | ports in LISTEN + process | who holds 8080? |
| `netstat -tulpn`, `lsof -i :PORT` | the same information, classic tools | old servers |
| `echo > /dev/tcp/HOST/PORT` | port test, Bash only | containers without curl |
| `ping -c 3 HOST`, `getent hosts HOST` | reachability, DNS resolution | timeout? |
| `curl -s -o /dev/null -w '%{http_code}'` | only the HTTP code | assertions in scripts |
| `curl -i` / `-v` | headers / the whole dialogue | debugging |
| `curl -X POST -H ... -d @f.json` | POST with JSON | login, create a resource |
| `jq -r '.data.status'` | extract a JSON field | `jq -e` for assertions |

### 13.2 Exit codes to remember

| Code | Source | Interpretation |
|---|---|---|
| `0` | any command | success |
| `1` | `grep`, `pgrep`, tests | "not found" / failed test |
| `7` | `curl` | could not connect (connection refused) |
| `22` | `curl -f` | the server answered, but with HTTP ≥ 400 |
| `98` | `bind` (EADDRINUSE) | the port is already taken |
| `124` | `timeout` | the command exceeded the limit |
| `130` | `SIGINT` | Ctrl+C |
| `137` | `SIGKILL` | `kill -9` or OOM killer |
| `143` | `SIGTERM` | stop requested from outside |

### 13.3 Practical mission: the `diag_report.sh` triage script

Write a `diag_report.sh` script that automates the four triage questions for a service and produces a text report you can attach straight to a ticket.

**Requirements:**

1. It takes three optional arguments: the process pattern (default `fake_api.pl`), the port (default `8080`) and the report file (default `logs/diag_<date>_<time>.txt`).
2. The report starts with the date, the machine name, the number of cores and the load average.
3. **Section 1:** the processes matching the pattern (or "not running").
4. **Section 2:** whether something listens on the port and which process (or "nothing listens on PORT").
5. **Section 3:** the disk (percentage used, free space) and memory (`available` out of the total).
6. **Section 4:** the first line of the response to `GET /health` on `127.0.0.1:PORT` (or "connection refused"). Use `/dev/tcp`, so the script also works without `curl`.
7. A final verdict line: `process=OK|FAIL port=OK|FAIL http=OK|FAIL`.
8. The script's exit code: **0** only if all three are OK, otherwise **1**.
9. Test it in two scenarios: with `fake_api.pl 8080` running and after you stop it.

**Success criteria:** in the "UP" scenario the verdict is `process=OK port=OK http=OK` and `exit=0`. In the "DOWN" scenario the verdict is `process=FAIL port=FAIL http=FAIL` and `exit=1`. Be careful with section 1: what does `pgrep -af fake_api.pl` find when it runs **from inside** a script that received `fake_api.pl` as an argument?

The model solution, run for real in both scenarios, is in the Appendix.

## **Bonus Chapter: Three incidents where diagnostics mattered 📜**

**🧠 Perspective**

The commands in this session look modest: a `ps`, an `ss`, a `kill`. The industry's history shows, however, that exactly these questions ("what is running?", "who is talking to whom?", "what do we see when the monitoring tools themselves are affected?") decided how long a crisis lasted. Here are three real incidents, from the early days of the Internet to today.

### B.1 The Morris worm (2 November 1988): processes that would not stop

On the evening of 2 November 1988, Robert Tappan Morris, a student at Cornell, released a program that copied itself from one Unix machine to another, exploiting vulnerabilities in `sendmail`, `fingerd` and weak passwords. The program was supposed to check whether a machine was already infected, but, so that it couldn't be stopped easily, it reinstalled itself anyway in part of the cases. The result: the same machine ended up running dozens of copies of the worm, until its processor and memory were completely exhausted and the system stopped responding.

According to the FBI, about 6,000 of the roughly 60,000 computers then connected to the Internet were hit within 24 hours. Administrators at Berkeley, MIT and other universities worked for days, with the basic tools of the time (`ps`, analysis of processes and network connections), to understand what was running and how it spread. Morris became the first person convicted in the US under the Computer Fraud and Abuse Act.

![Photo 6 — Floppy disk with the Morris worm source code, on display at the Museum of Science in Boston](/images/sessions/linux-for-testing/photos/lx_s5_morris.jpg)

*Photo 6 — Floppy disk with the source code of the Morris worm (1988), on display at the Museum of Science in Boston. Source: Go Card USA from Boston, Wikimedia Commons, licence CC BY-SA 2.0*

**The lesson for testers:** an abnormal number of identical processes (`pgrep -c name`), a load average that grows for no reason and a machine that "gets slower and slower" are symptoms, not causes. The first step is always to find out **what** is running and **how many** copies of it there are. The same principle applies to a test that accidentally starts a new browser on every retry.

### B.2 Roblox (28–31 October 2021): 73 hours of diagnosis under pressure

On 28 October 2021 the Roblox platform, with almost 50 million daily active users, went down completely and stayed unavailable for about 73 hours. In the analysis published afterwards ("Roblox Return to Service"), the team explained that the problem had started in the **Consul** cluster, the internal system that told services where the other services were. Under heavy load, a new *streaming* feature in Consul, combined with a pathological performance issue in the BoltDB database it used internally, made the cluster slower and slower, until it blocked.

The diagnosis took so long because the symptoms pointed to other causes, one after another: hardware was suspected first, then load. On top of that, Roblox's monitoring tools themselves depended on the failed system. The engineers had to go down to basic commands on individual machines to measure CPU usage, latency and the behaviour of the Consul processes.

**The lesson for testers:** when "everything" seems broken, go back to the vital signs of a single machine (`top`, `ss`, the latency of one request with `curl -w '%{time_total}'`) and compare them with a healthy machine. And check whether your observation tools (dashboards, health checks) depend on the very component that is sick.

### B.3 GitHub (21–22 October 2018): 43 seconds, 24 hours

On 21 October 2018, during routine maintenance work, a failing optical device was replaced, and the network connection between GitHub's US East Coast network hub and its primary US East Coast data center was lost for **43 seconds**. In that window, the automatic failover system for the MySQL databases (Orchestrator) promoted servers on the West Coast to become the new primaries. When connectivity came back, both data centres held writes that were not replicated to the other.

According to the post-incident analysis published by GitHub, the team chose to protect the integrity of user data over a fast recovery: it deliberately paused some features and carefully restored and reconciled the data. The result: **24 hours and 11 minutes** of degraded service (delayed webhooks, pages with stale data), starting from a network interruption of less than a minute.

**The lesson for testers:** a very short network problem can have very long effects. The difference between "timeout", "connection refused" and "an answer with stale data" (Chapter 7) matters. Just as important, your tests should check **which version and which data** you receive, not only that you receive a `200`.

## **Appendix: Solutions**

### A.1 Answers to the reflection exercises

**Chapter 1 (triage):** usually you can check all four questions yourself if you have read-only SSH access: `pgrep -af`, `ss -tlnp`, `df -h` / `free -h` / `uptime`, `curl -s -o /dev/null -w '%{http_code}'`. The evidence to attach: the outputs of these commands, with the time they were run, plus the error line from the test.

**Chapter 2 (three PIDs):** `ps -o pid,ppid,user,lstart,etime,cmd -p "$(pgrep -d, -f app.jar)"`. `pgrep -d,` separates the PIDs with commas, exactly as `ps -p` wants them. `lstart` shows the exact start date and time, `etime` the duration, and `user` and `ppid` who started it and from which process.

**Chapter 4 (why not `kill -9`):** (1) the test runner never gets to write the JUnit/Allure report, so the run shows up as an error, without details; (2) a test database (PostgreSQL, H2 on disk) stopped brutally can be left with inconsistent files and goes into recovery at start-up; (3) `.lock` files and PID files are not removed, so the next start-up refuses with "already running"; (4) connections are not closed cleanly, and the port may stay in `TIME_WAIT` for a while; (5) `trap ... EXIT` doesn't run, so servers started by the test are left orphaned.

**Chapter 6 (upload failing in staging):** `df -h` (is the partition uploads are written to, often `/var` or `/tmp`, at 100 %?), `df -i` (did it run out of inodes?), `du -h --max-depth=1 /var | sort -h` (who filled it). Optionally `free -h`, if large files are processed in memory.

### A.2 The practical mission: `diag_report.sh`

The first version we wrote looked correct. Run for real with the service up, it still gave an odd result in section 1:

```console
qa@ubuntu:~/qa-lab$ ./diag_report.sh fake_api.pl 8080 logs/diag_up.txt; echo "exit=$?"
=== QA diagnostic report: 2026-12-05 13:05:38 ===
host=70e48c444b49 cpus=2 load average: 15.27, 16.26, 15.76
--- 1. process (fake_api.pl)
10 perl fake_api.pl 8080
12 bash ./diag_report.sh fake_api.pl 8080 logs/diag_up.txt
--- 2. port 8080
LISTEN 0      5          127.0.0.1:8080      0.0.0.0:*    users:(("perl",pid=10,fd=3))
--- 3. resources
disk 80% used, 11G free
mem  952Mi available of 1.9Gi
--- 4. HTTP GET /health
HTTP/1.1 200 OK
=== verdict: process=OK port=OK http=OK
exit=0
```

Besides `perl fake_api.pl 8080`, `pgrep -af fake_api.pl` also found **the script itself** (`bash ./diag_report.sh fake_api.pl 8080 ...`), because its arguments contain exactly the text being searched for. Worse, in the "DOWN" scenario the verdict was `process=OK` although the service was stopped:

```console
qa@ubuntu:~/qa-lab$ pkill -f "fake_api.pl 8080"; sleep 1; ./diag_report.sh fake_api.pl 8080 logs/diag_down.txt; echo "exit=$?"
=== QA diagnostic report: 2026-12-05 13:05:40 ===
host=70e48c444b49 cpus=2 load average: 15.27, 16.26, 15.76
--- 1. process (fake_api.pl)
35 bash ./diag_report.sh fake_api.pl 8080 logs/diag_down.txt
--- 2. port 8080
nothing listens on 8080
--- 3. resources
disk 80% used, 11G free
mem  955Mi available of 1.9Gi
--- 4. HTTP GET /health
connection refused
=== verdict: process=OK port=FAIL http=FAIL
exit=1
```

This is a classic **false positive**: a health check that "sees" itself reports a stopped service as alive. The fix excludes the lines containing the script's name (`$(basename "$0")`) from the results. Here is the final version (in the archive: `solutions/diag_report.sh`):

```bash
#!/usr/bin/env bash
# diag_report.sh - triage report: process, port, resources, HTTP /health
# usage: ./diag_report.sh [process_pattern] [port] [report_file]
set -euo pipefail
NAME="${1:-fake_api.pl}"
PORT="${2:-8080}"
OUT="${3:-logs/diag_$(date +%Y%m%d_%H%M%S).txt}"
PROC=FAIL; PORTST=FAIL; HTTP=FAIL
{
  echo "=== QA diagnostic report: $(date '+%Y-%m-%d %H:%M:%S') ==="
  echo "host=$(hostname) cpus=$(nproc) $(uptime | sed 's/.*load/load/')"
  echo "--- 1. process ($NAME)"
  # v2: exclude the script itself (its arguments contain the same text!)
  MATCHES=$(pgrep -af -- "$NAME" | grep -v -- "$(basename "$0")" || true)
  if [[ -n "$MATCHES" ]]; then echo "$MATCHES"; PROC=OK; else echo "not running"; fi
  echo "--- 2. port $PORT"
  if ss -tln | grep ":$PORT " > /dev/null; then
    ss -tlnp | grep ":$PORT "; PORTST=OK
  else
    echo "nothing listens on $PORT"
  fi
  echo "--- 3. resources"
  df -h . | awk 'NR==2 {print "disk " $5 " used, " $4 " free"}'
  free -h | awk '/^Mem/ {print "mem  " $7 " available of " $2}'
  echo "--- 4. HTTP GET /health"
  if (echo > "/dev/tcp/127.0.0.1/$PORT") 2>/dev/null; then
    exec 3<>"/dev/tcp/127.0.0.1/$PORT"
    printf 'GET /health HTTP/1.1\r\nHost: localhost\r\n\r\n' >&3
    STATUS=$(head -n 1 <&3 | tr -d '\r'); exec 3<&-
    echo "$STATUS"
    [[ "$STATUS" == *" 200 "* ]] && HTTP=OK
  else
    echo "connection refused"
  fi
  echo "=== verdict: process=$PROC port=$PORTST http=$HTTP"
} > "$OUT" 2>&1
cat "$OUT"
[[ "$PROC$PORTST$HTTP" == "OKOKOK" ]]
```

Run for real in both scenarios:

```console
qa@ubuntu:~/qa-lab$ ./diag_report.sh fake_api.pl 8080 logs/diag_up.txt > /dev/null; echo "exit=$?"; tail -n 2 logs/diag_up.txt
exit=0
HTTP/1.1 200 OK
=== verdict: process=OK port=OK http=OK
qa@ubuntu:~/qa-lab$ pkill -f "fake_api.pl 8080"; sleep 1; ./diag_report.sh fake_api.pl 8080 logs/diag_down.txt; echo "exit=$?"
=== QA diagnostic report: 2026-12-05 13:06:36 ===
host=e1de6d226468 cpus=2 load average: 16.10, 16.41, 15.85
--- 1. process (fake_api.pl)
not running
--- 2. port 8080
nothing listens on 8080
--- 3. resources
disk 80% used, 11G free
mem  1.1Gi available of 1.9Gi
--- 4. HTTP GET /health
connection refused
=== verdict: process=FAIL port=FAIL http=FAIL
exit=1
```

Details worth remembering from the solution:

- **`set -euo pipefail`** stops the script at the first unexpected error. That is why the checks that are allowed to "fail" are inside an `if`, and `pgrep ... | grep -v ...` has `|| true` (Session 6).
- **`grep ":$PORT " > /dev/null` instead of `grep -q`**: with `pipefail`, `grep -q` can quit before `ss` has finished writing, and `ss` may receive `SIGPIPE` (exit 141). The pipeline would then "fail" at random. We come back to this detail in Session 6.
- **`(echo > /dev/tcp/...) 2>/dev/null`** tests the port in a subshell, without stopping the script if the port is closed.
- **The last line, `[[ ... == "OKOKOK" ]]`**, decides the script's exit code: 0 or 1. A CI pipeline can use this code directly.

### A.3 Solutions to the interactive challenges

**Challenge 1: Find the Backend Process** (`linux-s5-c1`)

```bash
ps aux | grep app.server | grep -v grep
pgrep -f app.server > /tmp/backend.pid
cat /tmp/backend.pid
```

Output in the LMS terminal:

```text
qa-tester    542  0.1  0.5 892300 45210 ?        Ssl  09:15   0:05 python3 -m app.server --port 8080
542
```

**Challenge 2: Who Is Listening on Port 8080?** (`linux-s5-c2`)

```bash
ss -tlnp | grep 8080
lsof -i :8080
```

Output in the LMS terminal:

```text
tcp   LISTEN 0      128          0.0.0.0:8080      0.0.0.0:*     users:(("python3",pid=542,fd=5))
COMMAND  PID      USER   FD   TYPE DEVICE SIZE/OFF NODE NAME
python3   542 qa-tester  5u  IPv4  31337      0t0  TCP *:8080 (LISTEN)
```

**Challenge 3: Health Check With HTTP Code and Saved Evidence** (`linux-s5-c3`)

```bash
curl -s -o /tmp/health.json -w "%{http_code}\n" http://localhost:8080/health
grep -q '"status": "UP"' /tmp/health.json && echo HEALTH_OK
```

Output in the LMS terminal:

```text
200
HEALTH_OK
```

**Challenge 4: Restart the Hung Service** (`linux-s5-c4`)

```bash
kill $(pgrep -f app.server)
curl -s http://localhost:8080/health || echo "DOWN rc=$?"
nohup python3 -m app.server --port 8080 > /tmp/server.log 2>&1 &
sleep 1
echo "NEW PID: $(pgrep -f app.server)"
curl -s http://localhost:8080/health
```

Output in the LMS terminal:

```text
DOWN rc=7
NEW PID: 2048
{"status": "UP", "version": "1.4.2"}
```

**Challenge 5: 404 or Server Down? Read the Exit Code** (`linux-s5-c5`)

```bash
curl -sf http://localhost:8080/api/v1/missing; echo "missing rc=$?"
kill 542
curl -sf http://localhost:8080/health; echo "down rc=$?"
# 22 = the server answered, but with an HTTP error (404); 7 = nobody is listening on the port
```

Output in the LMS terminal:

```text
missing rc=22
down rc=7
```

