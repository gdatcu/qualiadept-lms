---
title: "Session 4: Permissions, Users and Security"
description: "Linux permissions, users, groups, symbolic and octal chmod, umask, sudo, SSH keys, and .env secrets for QA, with 5 interactive terminal challenges."
---

<script setup>
// linux-s4-c1
const linux_s4_c1_title = "Challenge 1: Secure the Runner’s SSH Key"
const linux_s4_c1_description = "Create the /home/qa-tester/.ssh directory (owner-only access: 700) and an id_rsa file inside it (owner read/write only: 600). Check with ls -la."
const linux_s4_c1_hint = "mkdir /home/qa-tester/.ssh && chmod 700 /home/qa-tester/.ssh; touch .../id_rsa && chmod 600 .../id_rsa."
const linux_s4_c1_initialCode = `# 1. Create /home/qa-tester/.ssh with permissions 700
# 2. Create id_rsa inside it with permissions 600
# 3. Check: ls -la /home/qa-tester/.ssh
`
const linux_s4_c1_solution = `mkdir /home/qa-tester/.ssh
chmod 700 /home/qa-tester/.ssh
touch /home/qa-tester/.ssh/id_rsa
chmod 600 /home/qa-tester/.ssh/id_rsa
ls -la /home/qa-tester/.ssh
`
const linux_s4_c1_tests = [{"name": ".ssh has permissions 700", "type": "file_mode", "expected": "700", "expectedPath": "/home/qa-tester/.ssh"}, {"name": "id_rsa has permissions 600", "type": "file_mode", "expected": "600", "expectedPath": "/home/qa-tester/.ssh/id_rsa"}, {"name": "ls -la shows rw------- for id_rsa", "type": "stdout_regex", "expected": "-rw-------.*id_rsa"}]

// linux-s4-c2
const linux_s4_c2_title = "Challenge 2: The Smoke Script That “Won’t Start”"
const linux_s4_c2_description = "The /home/qa-tester/run_smoke.sh script exists, but ./run_smoke.sh gives “Permission denied”. Run it once to see the error, give the execute right to the owner only (symbolic, u+x) and run it again."
const linux_s4_c2_hint = "./run_smoke.sh; echo \"rc=$?\" shows 126. Then chmod u+x run_smoke.sh and ./run_smoke.sh. Result: 644 + u+x = 744."
const linux_s4_c2_initialCode = `# Setup (do not change): the script without the execute right
cd /home/qa-tester
echo '#!/bin/bash' > run_smoke.sh
echo 'echo "SMOKE OK: 3/3 checks passed"' >> run_smoke.sh
chmod 644 run_smoke.sh
# 1. Run ./run_smoke.sh and print the exit code (echo "rc=$?")
# 2. Give the execute right to the owner only (symbolic notation)
# 3. Run the script again
`
const linux_s4_c2_solution = `# Setup (do not change): the script without the execute right
cd /home/qa-tester
echo '#!/bin/bash' > run_smoke.sh
echo 'echo "SMOKE OK: 3/3 checks passed"' >> run_smoke.sh
chmod 644 run_smoke.sh
./run_smoke.sh; echo "rc=$?"
chmod u+x run_smoke.sh
./run_smoke.sh
`
const linux_s4_c2_tests = [{"name": "First run: Permission denied", "type": "stderr_contains", "expected": "Permission denied"}, {"name": "Exit code 126 was printed", "type": "stdout_contains", "expected": "rc=126"}, {"name": "The script is now 744", "type": "file_mode", "expected": "744", "expectedPath": "/home/qa-tester/run_smoke.sh"}, {"name": "The second run succeeds", "type": "stdout_contains", "expected": "SMOKE OK"}]

// linux-s4-c3
const linux_s4_c3_title = "Challenge 3: The Config Is Not for Everyone"
const linux_s4_c3_description = "/app/config.json is 644 (anyone can read it). Set in octal: owner read/write, group read only, others nothing. Confirm with stat -c \"%a %A\"."
const linux_s4_c3_hint = "rw- = 4+2 = 6, r-- = 4, --- = 0 → chmod 640 /app/config.json; stat -c \"%a %A\" /app/config.json."
const linux_s4_c3_initialCode = `stat -c "%a %A" /app/config.json
# TODO: octal chmod for rw-r----- and check again with stat
`
const linux_s4_c3_solution = `stat -c "%a %A" /app/config.json
chmod 640 /app/config.json
stat -c "%a %A" /app/config.json
`
const linux_s4_c3_tests = [{"name": "config.json is 640", "type": "file_mode", "expected": "640", "expectedPath": "/app/config.json"}, {"name": "stat confirms rw-r-----", "type": "stdout_contains", "expected": "640 -rw-r-----"}]

// linux-s4-c4
const linux_s4_c4_title = "Challenge 4: Fix the 777 Report With Symbolic Notation"
const linux_s4_c4_description = "The /tmp/report.html report was created with 777. No digits: use one symbolic chmod for u=rw, g=r, o= (nothing). Then do the same for /tmp/run_tests.sh but keep execution for owner and group (u=rwx,g=rx,o=). Print both with stat -c \"%a %n\"."
const linux_s4_c4_hint = "chmod u=rw,g=r,o= /tmp/report.html and chmod u=rwx,g=rx,o= /tmp/run_tests.sh. Check: 640 and 750."
const linux_s4_c4_initialCode = `# Setup (do not change)
touch /tmp/report.html /tmp/run_tests.sh
chmod 777 /tmp/report.html /tmp/run_tests.sh
# TODO 1: report.html -> u=rw, g=r, o= (one command, no digits)
# TODO 2: run_tests.sh -> u=rwx, g=rx, o=
stat -c "%a %n" /tmp/report.html /tmp/run_tests.sh
`
const linux_s4_c4_solution = `# Setup (do not change)
touch /tmp/report.html /tmp/run_tests.sh
chmod 777 /tmp/report.html /tmp/run_tests.sh
chmod u=rw,g=r,o= /tmp/report.html
chmod u=rwx,g=rx,o= /tmp/run_tests.sh
stat -c "%a %n" /tmp/report.html /tmp/run_tests.sh
`
const linux_s4_c4_tests = [{"name": "report.html is 640", "type": "file_mode", "expected": "640", "expectedPath": "/tmp/report.html"}, {"name": "run_tests.sh is 750", "type": "file_mode", "expected": "750", "expectedPath": "/tmp/run_tests.sh"}, {"name": "stat prints both values", "type": "stdout_regex", "expected": "640 /tmp/report.html\\n750 /tmp/run_tests.sh"}]

// linux-s4-c5
const linux_s4_c5_title = "Challenge 5: The Pipeline Deploy Kit"
const linux_s4_c5_description = "Prepare /tmp/ci: the directory 700, the secrets file /tmp/ci/.env.ci with API_TOKEN=qa-demo-token and permissions 600, the script /tmp/ci/deploy.sh (prints “DEPLOY staging”) with permissions 750. Finally run ./deploy.sh from /tmp/ci."
const linux_s4_c5_hint = "mkdir /tmp/ci && chmod 700 /tmp/ci; echo API_TOKEN=qa-demo-token > /tmp/ci/.env.ci && chmod 600 ...; echo 'echo \"DEPLOY staging\"' > /tmp/ci/deploy.sh && chmod 750 ...; cd /tmp/ci && ./deploy.sh."
const linux_s4_c5_initialCode = `# 1. /tmp/ci with permissions 700
# 2. /tmp/ci/.env.ci with API_TOKEN=qa-demo-token, permissions 600
# 3. /tmp/ci/deploy.sh that prints DEPLOY staging, permissions 750
# 4. cd /tmp/ci and run ./deploy.sh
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
const linux_s4_c5_tests = [{"name": "/tmp/ci is 700", "type": "file_mode", "expected": "700", "expectedPath": "/tmp/ci"}, {"name": ".env.ci is 600", "type": "file_mode", "expected": "600", "expectedPath": "/tmp/ci/.env.ci"}, {"name": ".env.ci contains the token", "type": "file_contains", "expected": "API_TOKEN=qa-demo-token", "expectedPath": "/tmp/ci/.env.ci"}, {"name": "deploy.sh is 750", "type": "file_mode", "expected": "750", "expectedPath": "/tmp/ci/deploy.sh"}, {"name": "The deploy ran", "type": "stdout_contains", "expected": "DEPLOY staging"}]
</script>

# **Session 4: Permissions, Users and Security**

<CourseProgress :total="6" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/linux-for-testing/session-4-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View course handbook (PDF)</a>
  <a href="/downloads/linux-for-testing/session-4-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download session scripts (ZIP)</a>
</div>


So far you have read, searched and transformed files without asking **who** is allowed to do it. On your laptop you are the only user. On a test server, a CI runner or in a container, every file has an **owner**, a **group** and strict rules about who may read, modify or execute it. When the rules are too strict, the test script says **`Permission denied`** and the pipeline fails. When they are too loose, access keys and staging passwords end up in anyone's hands. In this session you learn to read and write these rules like a tester: to fix a failed job quickly and to find a security problem before somebody else does.

**By the end of this session you will be able to:**

- explain the Unix security model: **users**, **groups** and **others**, plus the special **root** user;
- find out who you are and which groups you belong to with `whoami`, `id` and `groups`, and read `/etc/passwd` and `/etc/group`;
- decode any `ls -l` line (the type, the three `rwx` triplets, the owner, the group) and know what `r`, `w`, `x` mean for a **file** and for a **directory**;
- change permissions with `chmod` in **symbolic** (`u+x`, `go-w`, `u=rw,g=r,o=`) and **octal** notation (`755`, `644`, `600`, `640`, `700`);
- diagnose a **`Permission denied`** when running a test script (status 126) and tell it apart from `command not found` (127) and from a broken shebang;
- explain what **`umask`** does and why new files appear with `644`;
- understand `chown` and `chgrp`, the **setgid** bit on shared directories and the **sticky** bit on `/tmp`;
- apply the **principle of least privilege**: why you don't run tests as `root`, what `sudo` does and why a test container should run as a regular user;
- secure **SSH keys** (`700` / `600`) and **secrets files** (`.env`) and audit a runner's permissions automatically.

> 💡 Did you know? All commands shown with a `qa-tester@ubuntu` prompt were **run on real bash** (GNU Bash 5.2.21, GNU coreutils), as a **regular user without root rights**, in a lab that reproduces the files of the LMS terminal plus a few new ones (`/app/.env`, `/app/smoke_test.sh`, a demo SSH key in `~/.ssh`). The lab's real user was called `wandbox` (uid 999); in the outputs we show it as `qa-tester`, as in the LMS. Commands that require administrator rights (`sudo`, `useradd`, changing the owner to another user) appear as **illustrative examples**, marked "statically verified" (checked against the official manual pages, man7.org and manpages.ubuntu.com).

## **Chapter 1: Users, groups and "who you are" 👤**

**🧠 Perspective**

In IT Masterclass (Session 4) you saw that the operating system decides who has access to what. Unix was designed from the start as a **multi-user** system: dozens of people worked on the same computer, through different terminals. Each of them needed their own files, protected from the others. The model invented back then, at Bell Labs, has stayed almost unchanged. It is used by every Linux server, every Docker container and every CI runner on which you run tests.

### 1.1 Three commands that tell you who you are

The first thing you do when you land on an unknown machine (a staging server, a failing container, a CI runner) is to find out **which identity you are running with**:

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

- `whoami` prints only the **name** of the current user.
- `id` prints the **complete identity**: `uid` (*user ID*, the user's number), `gid` (the primary group) and `groups` (all groups you belong to). For the Linux kernel, the **numbers** matter, not the names: `999` is the user, `qa-tester` is just its label.
- `groups` prints only the group names.
- `$HOME` is your home directory, the place where you may write anything.

![Fig. 1 — The Unix security model: owner, group and others](/images/sessions/linux-for-testing/lx_s4_en/fig01_multiuser.png)

*Fig. 1 — The Unix security model: owner, group and others:*

- Every file has **one owner** (a user) and **one group**.
- For every file there are three sets of rules: for the **owner** (*user*, `u`), for the members of the **group** (*group*, `g`) and for **everyone else** (*others*, `o`).
- When a process tries to open a file, the kernel checks **a single** category: if you are the owner, the owner's rules apply; otherwise, if you are in the group, the group's rules; otherwise, the rules for others.
- **root** (uid 0) is the exception: the kernel allows it almost anything, regardless of the rules.
- **Conclusion:** the question "can I read this file?" always has three possible answers. First find out which category you are in.

### 1.2 `/etc/passwd`: the list of users

The system's users are described in the text file `/etc/passwd`. Despite its name, it **contains no passwords** (see section 7.1). Each line is a user, with fields separated by `:`. You recognise the tools from Session 3:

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

![Fig. 2 — Anatomy of a line in /etc/passwd](/images/sessions/linux-for-testing/lx_s4_en/fig02_passwd_line.png)

*Fig. 2 — Anatomy of a line in `/etc/passwd`:*

- **Field 1** is the user name (`root`, `daemon`, `qa-tester`).
- **Field 2** is `x`: the password is no longer kept here but in `/etc/shadow`, which regular users cannot read.
- **Fields 3 and 4** are `uid` and `gid`. `0` means root. System users have small numbers, and people usually get 1000 and up.
- **Field 6** is the home directory, and **field 7** is the login shell. `/usr/sbin/nologin` means "service account, nobody can log in interactively with it".
- **Conclusion:** `cut -d: -f1,3,6,7 /etc/passwd` gives you the map of a machine's users in one second.

On every server you will find, besides people, **service users**: `www-data` (the web server), `postgres` (the database), `nobody` (the "no rights" identity). The applications you test run under such accounts, and many environment bugs come from there: the application runs as `www-data`, but the configuration file belongs to `root` and has `600`.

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

`root` always has `uid=0`. `id -u` prints only your number, and `id -un` only your name. Both are useful in scripts, for example to refuse to run as root (Chapter 7).

### 1.3 Groups: how you give a team access

A group is a list of users who receive the same rights **together**. Groups are described in `/etc/group`:

```console
qa-tester@ubuntu:~$ grep -E '^(root|sudo|adm):' /etc/group
root:x:0:
adm:x:4:ubuntu
sudo:x:27:ubuntu
qa-tester@ubuntu:~$ id -Gn
qa-tester
```

The line `sudo:x:27:ubuntu` says that the `sudo` group has gid 27 and a single member, `ubuntu`. On Ubuntu, members of the `sudo` group can run commands as administrator. `adm` gives read access to the system logs in `/var/log`. Our lab user only belongs to their own group, so they can do none of these things.

Adding a user to a group requires administrator rights. The example below is **illustrative**:

```text
qa-tester@ubuntu:~$ sudo usermod -aG docker qa-tester     # append (-a) the docker group to the existing groups (-G)
qa-tester@ubuntu:~$ id -Gn                                 # the effect only appears in a new session
qa-tester
qa-tester@ubuntu:~$ newgrp docker                          # or log out and log in again
qa-tester@ubuntu:~$ id -Gn
docker qa-tester
```

> 💡 Did you know? The example above is **statically verified** against `man usermod` and `man newgrp`. The classic trap is `usermod -G docker` **without** `-a`: the command **replaces** all of the user's groups with `docker`, and the user loses, for example, their access to `sudo`. The second trap: new groups don't apply to the session that is already open, so "I added the user to the group but still get `Permission denied`" is most of the time a re-login problem, not a configuration one.

#### 💡 The QualiAdept Analogy: "The office building with badges"

Think of a company headquarters. Every employee has a **badge** (uid). The badge also shows the **department** (the groups). Every door has a reader that makes a single check: "are you the occupant of this office? are you from the department that has access? if not, what are visitors allowed to do?". Your office opens only for you, the QA team's meeting room for the whole department, the lobby for anyone. And the building's security guard (root) has a **master key** that opens every door. That is exactly why you don't give it to just anyone.

---

#### 🕵️ The Tester's Eye: "it works on my laptop" can be an identity problem

A test that passes locally and fails on the runner may have nothing to do with the code: locally you run as yourself (with access to all of `$HOME`), on the runner you run as a service user (`runner`, `jenkins`, `gitlab-runner`) or, in containers, even as `root`. The first line of any environment investigation should be `id`. Put it at the start of your CI test scripts. It costs one line and saves you an hour.

---

#### ⌨️ QualiAdept Terminal: your identity

In the LMS terminal (or on any Linux):

1. Print your name, your uid and your groups.
2. Print the names of all users whose shell is `/usr/sbin/nologin` (hint: `grep` on field 7 or `awk -F:`).
3. How many users does the machine have? (hint: `wc -l`)

The solutions are in the Appendix (Exercise 4.1).

#### 🧪 Reflection Exercise

The application you test probably has **users and roles** too (admin, editor, visitor). Which authorisation tests do you write for it: a "visitor" user trying an admin action, a user trying to read someone else's data? The Unix owner/group/others model is, in fact, the oldest example of **role-based access control** you will ever test.

## **Chapter 2: Reading permissions: `ls -l` decoded 🔍**

**🧠 Perspective**

In Session 1 you used `ls -l` and quickly skipped over the first ten characters of each line, the ones that look like a secret code: `-rw-r--r--`, `drwxr-xr-x`. In this chapter we learn to read them fluently. Once you can read them, a `Permission denied` is no longer a mystery: you look at the `ls -l` line and immediately see who is not allowed to do what.

### 2.1 The ten characters

Here is the lab's application directory, in long format:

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

![Fig. 3 — Anatomy of an ls -l line: the type, the three rwx triplets, the owner and the group](/images/sessions/linux-for-testing/lx_s4_en/fig03_ls_l_anatomy.png)

*Fig. 3 — Anatomy of an `ls -l` line: the type, the three `rwx` triplets, the owner and the group:*

- **Character 1** is the **type**: `-` regular file, `d` directory, `l` symbolic link.
- **Characters 2–4** are the rights of the **owner** (`u`), **5–7** of the **group** (`g`), **8–10** of the **others** (`o`).
- In every triplet the positions are always in the same order: `r` (*read*), `w` (*write*), `x` (*execute*). A dash `-` means "missing".
- Then come the number of links, the **owner** (`qa-tester`) and the **group** (`qa-tester`), the size, the date and the name.
- **Conclusion:** `-rwxr-xr-x ... run_tests.sh` reads "file; the owner can read, write and execute; the group and others can read and execute".

A few remarks about the listing above:

- `run_tests.sh` has `x`, and `smoke_test.sh` **does not**. The second one cannot be run directly (Chapter 4).
- `.env` (the file with the staging passwords) has `-rw-r--r--`: **anyone** on the machine can read it. It is exactly the kind of problem we will fix in Chapter 8.
- The `/tmp` directory has `drwxrwxrwt`: everyone can write, and the final `t` is the **sticky** bit (Chapter 6).

For scripts and automated checks, `stat` gives the same information in a format you choose:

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

`stat -c '%A %a %U:%G %n'` prints the permissions symbolically (`%A`), in octal (`%a`, see Chapter 3), the owner and group, then the name. It is the ideal form for a test: `[ "$(stat -c %a /app/.env)" = 600 ]`. Without `-c`, `stat` prints the complete record, including the line `Access: (0644/-rw-r--r--)`. The private SSH key has `0644`, and in Chapter 8 you will see why the SSH client would refuse it.

### 2.2 `r`, `w`, `x` for files

For a **file**, the three rights mean exactly what their names suggest. We don't have to take it on trust: we test them one by one on a file we control.

```console
qa-tester@ubuntu:~$ echo 'test data' > /tmp/note.txt
qa-tester@ubuntu:~$ chmod 000 /tmp/note.txt
qa-tester@ubuntu:~$ ls -l /tmp/note.txt
---------- 1 qa-tester qa-tester 10 Dec  5 14:38 /tmp/note.txt
qa-tester@ubuntu:~$ cat /tmp/note.txt
cat: /tmp/note.txt: Permission denied
qa-tester@ubuntu:~$ chmod 400 /tmp/note.txt
qa-tester@ubuntu:~$ cat /tmp/note.txt
test data
qa-tester@ubuntu:~$ echo 'new line' >> /tmp/note.txt
bash: /tmp/note.txt: Permission denied
qa-tester@ubuntu:~$ chmod 600 /tmp/note.txt
qa-tester@ubuntu:~$ echo 'new line' >> /tmp/note.txt
qa-tester@ubuntu:~$ cat /tmp/note.txt
test data
new line
```

1. With `000`, not even the owner can read: `cat` says `Permission denied`. If it had run as **root**, `cat` would have succeeded (Chapter 7).
2. With `400` (only `r` for the owner), reading works, but appending a line with `>>` is refused by the shell.
3. With `600` (`rw-`), both work.

### 2.3 `r`, `w`, `x` for directories: where everybody gets confused

For Unix, a **directory** is a list of names. That is why the three rights mean something else:

![Fig. 4 — What r, w and x mean for a file and for a directory](/images/sessions/linux-for-testing/lx_s4_en/fig04_rwx_file_vs_dir.png)

*Fig. 4 — What `r`, `w` and `x` mean for a file and for a directory:*

- `r` on a directory = you can **list the names** in it (`ls`).
- `w` on a directory = you can **create, delete and rename** entries in it. Careful: the right to delete a file comes from the **directory**, not from the file.
- `x` on a directory = you can **enter** it (`cd`) and **reach** the files in it, if you know their names.
- Without `x`, `r` is almost useless: you see the names but can't open anything.
- **Conclusion:** to read `/tmp/reports/run1.txt` you need `x` on **every** directory in the path **and** `r` on the file.

Let's check, step by step:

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

- With `644` (`rw-` without `x`), `ls` still sees the name `run1.txt`, but `cat` and `cd` are refused: the right to "pass through" the directory is missing.
- With `311` (`-wx` for the owner), `ls` is refused (no `r`), but `cat` on a known name **works**. The directory is "blind", but not locked.
- With `555` (`r-x`), you can read everything but you **can neither create nor delete** files: `touch` and `rm` are refused, although the file `run1.txt` itself has `rw-`.
- With `755`, everything is back to normal.

| Right | On a file | On a directory |
|---|---|---|
| `r` | read the content (`cat`, `less`) | list the names (`ls`) |
| `w` | change the content (`>`, `>>`, editor) | create, delete, rename entries (`touch`, `rm`, `mv`) |
| `x` | run the file as a program (`./script.sh`) | enter (`cd`) and access the files in it |

#### 💡 The QualiAdept Analogy: "The filing cabinet"

A directory is a **filing cabinet**, and the files are the **folders** in it. `r` on the cabinet means you can read the labels on the drawers, `x` means you have the key to the cabinet door, and `w` means you are allowed to put folders in or take them out. The `r` right on a **folder** lets you read it, once you have reached it. That is why you can be allowed to read a folder but never reach it (without the cabinet key), and you can throw away a folder you cannot read (if you have write rights on the cabinet).

---

#### 🕵️ The Tester's Eye: a "Permission denied" always has a path

When a test says `Permission denied` on `/srv/data/fixtures/users.csv`, don't look only at the file. Check **every** directory in the path: `ls -ld /srv /srv/data /srv/data/fixtures` and then `ls -l` on the file. The command `namei -l /srv/data/fixtures/users.csv` (from the `util-linux` package) shows the whole path with the permissions of each level in one step. An intermediate directory without `x` for the CI user is a very frequent cause and a very hard one to guess.

---

#### ⌨️ QualiAdept Terminal: read, then check

1. Without running anything, read the permissions: `-rwxr-x---`, `drwx------`, `-rw-rw-r--`. Who can do what?
2. Check in the terminal: `ls -l /app` and `ls -ld /tmp`. Which file in `/app` can be run directly?
3. Create `/tmp/demo.txt`, remove all its rights with `chmod 000`, try `cat`, then give the rights back with `chmod 644`.

The solutions are in the Appendix (Exercise 4.2).

## **Chapter 3: `chmod`: symbolic and octal notation 🔢**

**🧠 Perspective**

`chmod` (*change mode*) is the command that changes permissions. It has two "languages": the **symbolic** notation (`u+x`, `go-w`), which describes a **change**, and the **octal** notation (`755`, `600`), which describes the **complete final state**. You will meet both in documentation, Dockerfiles and CI scripts. A tester must read both and know when one or the other is safer.

### 3.1 The symbolic notation: who, which operation, which right

![Fig. 5 — Anatomy of the symbolic notation chmod u+x, go-w, u=rw,g=r,o=](/images/sessions/linux-for-testing/lx_s4_en/fig05_symbolic.png)

*Fig. 5 — Anatomy of the symbolic notation `chmod u+x`, `go-w`, `u=rw,g=r,o=`:*

- **Who:** `u` (the owner), `g` (the group), `o` (others), `a` (all = `ugo`).
- **The operation:** `+` adds, `-` removes, `=` sets exactly (whatever is not written disappears).
- **The right:** `r`, `w`, `x` (and `X`, `s`, `t`, see below).
- Several changes are separated by **commas, without spaces**: `u+x,g-w`.
- **Conclusion:** the symbolic notation is ideal when you want to change **one single thing** and leave the rest untouched.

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

Notice the difference between `+`/`-` and `=`: `chmod a=r` wiped **all** other rights, including the owner's `x`. `chmod u=rwx,go=rx` then set exactly the desired state, whatever it was before.

### 3.2 The octal notation: one digit per category

In the octal notation, each right has a value, and the values are **added up** for each category:

![Fig. 6 — The arithmetic of octal notation: r=4, w=2, x=1](/images/sessions/linux-for-testing/lx_s4_en/fig06_octal_math.png)

*Fig. 6 — The arithmetic of octal notation: `r=4`, `w=2`, `x=1`:*

- `r` = **4**, `w` = **2**, `x` = **1**, missing = **0**.
- For each triplet you add up: `rwx` = 4+2+1 = **7**, `r-x` = 4+1 = **5**, `rw-` = 4+2 = **6**, `r--` = **4**, `---` = **0**.
- The three digits are, in order, the **owner**, the **group** and **others**: `755` = `rwx` `r-x` `r-x`.
- The digits go from 0 to 7, which is why the notation is called **octal** (base 8).
- **Conclusion:** the octal notation describes the **whole** state at once. It is ideal in scripts and Dockerfiles, where you want a guaranteed result whatever the previous state.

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

### 3.3 The modes you will use 95% of the time

![Fig. 7 — The most used modes: 755, 644, 600, 700, 640, 750 and the 777 anti-pattern](/images/sessions/linux-for-testing/lx_s4_en/fig07_common_modes.png)

*Fig. 7 — The most used modes: `755`, `644`, `600`, `700`, `640`, `750` and the `777` anti-pattern:*

- **755** for scripts and programs that anyone must be able to run, and for ordinary directories.
- **644** for ordinary files: public configuration, test data, reports.
- **600** for **secrets**: private SSH keys, `.env` files, tokens.
- **700** for private directories: `~/.ssh`, working directories with sensitive data.
- **640** and **750** when a team (the group) must read or run, but the rest of the world must not.
- **777** almost never. It means "anyone can modify anything", including the script that CI runs.
- **Conclusion:** if you don't know which mode to choose, start from the strictest one that works and open only as much as needed.

| Mode | Symbolic | Where you use it in QA |
|---|---|---|
| `755` | `rwxr-xr-x` | test scripts (`run_tests.sh`), project directories |
| `750` | `rwxr-x---` | deploy scripts run only by the team |
| `700` | `rwx------` | `~/.ssh`, runner directories holding secrets |
| `644` | `rw-r--r--` | data files, configuration without secrets, reports |
| `640` | `rw-r-----` | configuration with internal data, read by the application's group |
| `600` | `rw-------` | private keys, `.env`, `credentials.json` |
| `400` | `r--------` | secrets that not even the owner should modify (for example `.pem` keys in the cloud) |
| `777` | `rwxrwxrwx` | **avoid**: a sign that someone "fixed" a `Permission denied` without understanding it |

### 3.4 `-v`, `-c` and `-R`: see what you change and be careful with recursion

```console
qa-tester@ubuntu:~$ chmod -v 750 /app/run_tests.sh
mode of '/app/run_tests.sh' changed from 0755 (rwxr-xr-x) to 0750 (rwxr-x---)
qa-tester@ubuntu:~$ chmod -c 750 /app/run_tests.sh
qa-tester@ubuntu:~$ chmod -c 755 /app/run_tests.sh
mode of '/app/run_tests.sh' changed from 0750 (rwxr-x---) to 0755 (rwxr-xr-x)
```

`-v` (*verbose*) reports every file, `-c` (*changes*) only the files that really **changed**. The second command printed nothing, because the file already had `750`. In an environment-preparation script, `-c` shows you exactly what it fixed.

With `-R`, `chmod` applies **recursively** to a directory and everything in it. Here lies a trap: a `chmod -R 755` also makes data files executable, and a `chmod -R 644` makes directories impossible to traverse (no `x`). The solution is `X` (capital), which adds `x` **only** to directories and to files that were already executable:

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

`find -printf '%m %y %p\n'` prints the octal mode (`%m`), the type (`%y`: `d` directory, `f` file) and the path. After `chmod -R u=rwX,go=rX`, the directories have `755`, the script (which already had `x`) got `755`, and the data files ended up with `644`, not an absurd `755`. Notice the side effect too: `users.csv` had `600` and became readable by everyone. A `chmod -R` applied blindly over a project can **expose** files that were deliberately private.

> 💡 Did you know? Dennis Ritchie, co-creator of Unix and of the C language, obtained US patent 4,135,240 for the **setuid** bit (Chapter 7) in 1979. It is one of the few software patents of the 1970s, and Bell Labs later made it freely available to everyone. The idea of storing rights as **bits** attached to every file, which you use every time you write `chmod 755`, comes from the same period.

![Photo 1 — Dennis Ritchie, co-creator of Unix and author of the setuid-bit patent](/images/sessions/linux-for-testing/photos/lx_s4_ritchie.jpg)

*Photo 1 — Dennis Ritchie, co-creator of Unix and of the C language. Source: Denise Panyik-Dale, Wikimedia Commons, licence CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Dennis_Ritchie_2011.jpg).*

#### 💡 The QualiAdept Analogy: "The thermostat with buttons and the thermostat with digits"

The symbolic notation is like a thermostat with buttons: "+1 degree", "−1 degree". You change something relative to the current state, without necessarily knowing what it is. The octal notation is like a thermostat on which you **type** "21": it doesn't matter what it was before, the result is always the same. When you fix one thing by hand, the buttons are clearer (`chmod u+x`). When you write a script that must give the same result on any machine, you type the number (`chmod 750`).

---

#### 🕵️ The Tester's Eye: `chmod 777` is not a fix, it is a new bug

When you see a `chmod 777` (or `chmod -R 777`) added "to make it work" in a pull request, a Dockerfile or a CI script, treat it as a security defect. Ask: **who** needed access and **to what**? Almost always the right answer is `755` for a script, `750` for a team directory, or changing the **owner** (Chapter 6). A 777 file can be modified by any process on the machine, including a test or a compromised dependency, and CI will execute it without blinking.

---

#### ⌨️ QualiAdept Terminal: translations and repairs

1. Translate to octal: `rwxr-x---`, `rw-r--r--`, `rw-------`, `rwx------`.
2. Translate to symbolic: `750`, `640`, `711`.
3. Create `/tmp/report.html` with `777` and bring it to `rw-r-----` with **a single** symbolic command, then check with `stat -c '%a %A'`.

The solutions are in the Appendix (Exercise 4.3).

#### 🧪 Reflection Exercise

You have received an environment-preparation script that contains `chmod -R 755 /opt/app`. Which files in `/opt/app` could be affected in an unwanted way (think of `.env`, keys, SQLite databases, files uploaded by users)? How would you rewrite the command to be more precise?

## **Chapter 4: "Permission denied" in test scripts ⚙️**

**🧠 Perspective**

It is the most frequent error message in the first weeks of a tester who automates: a colleague put a script `run_smoke.sh` in the repository, you run it with `./run_smoke.sh`, and the terminal answers `Permission denied`. On the CI runner the same thing shows up as "Process completed with exit code 126". In this chapter we find out why it happens, how to fix it properly and how to tell it apart from two other errors that look similar.

### 4.1 The missing `x` bit and status 126

In the lab, `/app/smoke_test.sh` was created without the execute right, exactly as happens when a file is created with an editor or downloaded from an artifact:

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

1. `ls -l` shows `-rw-r--r--`: nobody has `x`.
2. Running it directly gives `Permission denied`, with **exit status 126**: "the file exists but cannot be executed" (the table in Session 3).
3. `bash /app/smoke_test.sh` **works** without `x`. Why? Because the program being executed is now `bash`, which has `x`, and the script is just a file that `bash` **reads** (it needs `r`).
4. After `chmod +x`, the script runs directly and ends with 0.

> 💡 Did you know? The fact that `bash script.sh` works without the `x` bit is sometimes used as a "workaround" in CI. It is acceptable for scripts you run explicitly yourself, but it hides the problem: if another step, a Git hook or a `Makefile` calls the script directly (`./script.sh`), it will fail again. The correct fix is the `x` bit saved in the repository (section 4.4).

### 4.2 `command not found` (127): the problem is not the permission but the path

A related error appears when you type just the script name, without `./`:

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

The shell looks for commands without a `/` in their name **only** in the directories listed in the `PATH` variable (`/usr/local/bin`, `/usr/bin`, `/bin`…). The current directory is not there, for security reasons: otherwise a malicious file called `ls` placed in a directory would run instead of the real command. That is why you write `./smoke_test.sh`: `./` means "the file in the current directory". Status 127 tells you it never even got to checking permissions.

### 4.3 The shebang broken by Windows: `bad interpreter`

The third error of the family is the most confusing, because the file **has** `x` and **exists**:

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

The first line of a script, `#!/usr/bin/env bash`, is called the **shebang** and tells the kernel which program to use to run it. If the script was saved on Windows, every line ends with `\r\n` instead of `\n`. The kernel then looks for a program literally called `bash\r`, which doesn't exist. `od -c` makes the invisible `\r` at the end of the first line visible. `sed -i 's/\r$//'` removes it and the script starts. Status 127 comes here from `env`, which didn't find the program.

![Fig. 8 — Three errors when running a script: 126, 127 and the broken interpreter](/images/sessions/linux-for-testing/lx_s4_en/fig08_exec_failures.png)

*Fig. 8 — Three errors when running a script: 126, 127 and the broken interpreter:*

- **`command not found` (127):** you typed `script.sh` without `./`, and the directory is not in `PATH`. Use `./script.sh` or the full path.
- **`Permission denied` (126):** the file exists but has no `x` for you. Use `chmod u+x` or `chmod 755` and save the bit in Git.
- **`bad interpreter` / `bash\r` (126 or 127):** the shebang points to a program that doesn't exist, usually because of Windows line endings. Use `sed -i 's/\r$//'` or `dos2unix` and configure `.gitattributes`.
- **Conclusion:** always read the **exact message** and the **exit status**. Three errors that "look the same" have three different fixes.

### 4.4 The `x` bit must reach Git, not just the disk

Git stores the execute bit for every file too (mode `100755` or `100644`). If the script was added without `x`, every colleague and every CI runner will receive it without `x`, even if you ran `chmod +x` locally. On Windows, where the file system has no `x` bit, the only way is to tell Git directly. The following example is **illustrative, statically verified** against the official `git update-index` and `git ls-files` documentation (our lab has no Git installed):

```text
qa-tester@ubuntu:~/repo$ git ls-files -s smoke_test.sh
100644 3f2a9c1e... 0	smoke_test.sh
qa-tester@ubuntu:~/repo$ git update-index --chmod=+x smoke_test.sh
qa-tester@ubuntu:~/repo$ git ls-files -s smoke_test.sh
100755 3f2a9c1e... 0	smoke_test.sh
qa-tester@ubuntu:~/repo$ git commit -m "smoke_test.sh: executable"
```

The first number (`100644` / `100755`) is the mode stored by Git. Only after the commit will the CI runner receive the script as executable.

> 💡 Did you know? CI artifacts can "lose" permissions too. For example, the `actions/upload-artifact` action in GitHub Actions packs files into a ZIP archive, and its documentation explicitly warns that file permissions **are not preserved**. A script built in one job and downloaded in another will need `chmod +x` again. The recommended solution is to archive the files yourself with `tar` (which keeps the modes) before uploading.

#### 💡 The QualiAdept Analogy: "The recipe and the cook"

A script is a **recipe**. `./script.sh` means "the recipe cooks itself", which is only allowed if it says "may be cooked" on it (the `x` bit). `bash script.sh` means "the cook `bash` reads the recipe and cooks it", and for that it is enough for the recipe to be **readable**. And the shebang on the first line is the cook's name: if it says "Bash␍" with a hidden character, nobody in the kitchen answers to that name.

---

#### 🕵️ The Tester's Eye: a CI step that fails with 126 deserves an automated test

If your team has already had a pipeline fail because of a missing `x` bit, add a check step that runs before the tests: `find scripts -name '*.sh' ! -perm -u=x` must print nothing, and `grep -l $'\r' scripts/*.sh` must find no Windows line endings. Two lines that turn a frustrating error into a clear message, at the right moment.

---

#### ⌨️ QualiAdept Terminal: the script that won't start

1. Create `/tmp/check.sh` with two lines: `#!/bin/bash` and `echo "CHECK OK"`.
2. Run it with `/tmp/check.sh` and print `echo "rc=$?"`. Which status do you get?
3. Give the execute right to the owner only, in symbolic notation, and run it again. Which octal mode does it have now?

The solution is in the Appendix (Exercise 4.4).

## **Chapter 5: `umask`: where default permissions come from 🎭**

**🧠 Perspective**

Have you noticed that every new file appears with `644` and every new directory with `755`, without you asking for anything? That is no coincidence but the effect of a process setting called **`umask`** (*user file-creation mode mask*). For a tester it matters for two reasons: it explains why scripts create files that are "too open" (for example a file with a token, readable by everyone) and why the same script behaves differently on two machines.

### 5.1 How it is computed

At creation, programs ask for a "generous" mode: `666` (`rw-rw-rw-`) for files and `777` for directories. `umask` says which bits **to remove**:

![Fig. 9 — umask: the mask's bits are removed from 666/777](/images/sessions/linux-for-testing/lx_s4_en/fig09_umask.png)

*Fig. 9 — `umask`: the mask's bits are removed from `666`/`777`:*

- With `umask 022`, `w` is removed for the group and for others: files become `666 − 022 = 644`, directories `777 − 022 = 755`.
- With `umask 077`, all rights are removed for the group and others: files become `600`, directories `700`.
- Technically it is not a subtraction but a bit mask (the bits in `umask` are **cleared**), but for the usual values the result is the same.
- `umask` never adds `x` to a file. New files are not executable unless you give them `chmod +x`.
- **Conclusion:** `umask` decides permissions **at creation**. It doesn't change existing files.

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

`umask` without an argument prints the current mask (`0022`), and `umask -S` shows it symbolically, as the **remaining rights** (`u=rwx,g=rx,o=rx`). After `umask 077`, the newly created file and directory came out private straight away. The last command restores the usual value.

### 5.2 Secrets created by scripts: `umask` in a subshell

A script that writes a token to a file creates it, by default, with `644`: readable by anyone, for a few milliseconds or forever, if you forget the `chmod`. The safe solution is to create the file **directly** with the right permissions, by changing `umask` only for that command, in a `( ... )` subshell:

```console
qa-tester@ubuntu:~$ (umask 077; echo 'API_TOKEN=qa_tok_demo' > /tmp/token.env)
qa-tester@ubuntu:~$ ls -l /tmp/token.env
-rw------- 1 qa-tester qa-tester 22 Dec  5 14:40 /tmp/token.env
qa-tester@ubuntu:~$ umask
0022
```

The parentheses start a subshell: `umask 077` applies only inside, and the file appears directly with `600`. In your shell, `umask` stayed `0022`. It is safer than "create the file and then `chmod 600`", because there is no moment at which the file is open to everyone.

> 💡 Did you know? The default `umask` depends on the distribution and on how the process starts. On Ubuntu, regular users usually have `0002` or `0022` (set through PAM and `/etc/login.defs`), and many Docker images and services start with `0022`. A test that checks "the exported file has 644" can pass locally and fail on a runner configured with `0002` (which gives `664`). If permissions matter for the test, set `umask` explicitly in the script or use `chmod` after creation.

#### 💡 The QualiAdept Analogy: "The stamp stencil"

Imagine every new folder automatically receives the stamp "ACCESS: EVERYONE". `umask` is a **stencil** laid over the stamp that covers certain words: with `022` it covers "write for the group and others", with `077` it covers everything that isn't yours. The stencil doesn't change the folders already stamped, only the ones that come next.

---

#### 🕵️ The Tester's Eye: test the permissions of the files the application produces

If the application you test generates files (CSV exports, PDF reports, keys, logs), their permissions are part of its behaviour. An export with personal data saved with `644` in a shared directory is a defect, even if the content is perfect. Add a simple check to the integration tests: `stat -c %a export.csv` must be `600` or `640`, as required.

---

#### ⌨️ QualiAdept Terminal: compute before you run

1. Which permissions will a new file and a new directory have when created with `umask 027`? Compute, then check in the terminal.
2. Write a command that creates `/tmp/creds.json` with the content `{}` and permissions `600`, **without** using `chmod`.

The solutions are in the Appendix (Exercise 4.5).

## **Chapter 6: Owners: `chown`, `chgrp` and the special bits 👥**

**🧠 Perspective**

Permissions say **what** the owner, the group and others can do. But who **is** the owner? Sometimes the problem isn't the file's mode but the fact that the file belongs to someone else: it was created by `root` in a container, by another CI job or by a colleague. In this chapter we see how owner and group are changed, why a regular user isn't allowed to do it, and how teams work in shared directories.

### 6.1 `chown` and `chgrp`: only the administrator gives files to others

`chown USER[:GROUP] file` changes the owner (and, optionally, the group), and `chgrp GROUP file` changes only the group. Try them as a regular user:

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

Both attempts to give the file to `root` were refused with **`Operation not permitted`** (status 1). On Linux, only `root` can change a file's owner. Otherwise anyone could "dump" files on someone else's account or get around disk quotas. The last command succeeds because it changes nothing: the file is already ours.

> 💡 Did you know? Notice the difference between the messages: `Permission denied` means "the access rules don't allow this operation on this file", while `Operation not permitted` means "the operation itself is forbidden to you, whatever the file" (you need privileges). The distinction tells you immediately whether the solution is `chmod` or `sudo`.

With administrator rights, `chown` is the command you use to repair files created with the wrong identity. The examples are **illustrative, statically verified** against `man chown`:

```text
qa-tester@ubuntu:~$ sudo chown qa-tester:qa-tester /srv/test-data/users.csv     # user and group
qa-tester@ubuntu:~$ sudo chown -R www-data:www-data /var/www/staging            # recursive, for the web server
qa-tester@ubuntu:~$ sudo chgrp qa-team /srv/test-data                           # group only
qa-tester@ubuntu:~$ ls -ld /srv/test-data
drwxrwsr-x 2 root qa-team 4096 Dec  5 09:00 /srv/test-data
```

The classic situation in which a tester needs `chown`: a Docker container running as `root` wrote the test reports into a directory mounted from the runner (`-v $PWD/reports:/reports`). On the runner the files appear as belonging to `root`, and the next pipeline step, running as a regular user, can neither delete nor archive them. The right fix is not a `chmod 777` but running the container with the runner's identity (Chapter 7).

### 6.2 Shared directories: the setgid bit

When a team works in a shared directory (for example `/srv/test-data`), each new file would get the primary group of whoever created it, and colleagues would lose access. The **setgid** bit set on a **directory** solves the problem: files created in it **inherit the directory's group**.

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

`chmod 2775` = setgid (the leading `2`) + `rwxrwxr-x`. In `ls -ld`, setgid appears as `s` in place of the group's `x`: `drwxrwsr-x`. In our lab the user has a single group, so the effect isn't visible in the last `ls -l`. On a server with a `qa-team` group, `report.txt` would have appeared with the `qa-team` group, not with its author's personal group.

### 6.3 `/tmp` and the sticky bit

`/tmp` must be writable by everyone, but nobody may delete other people's files. That is what the **sticky** bit does:

```console
qa-tester@ubuntu:~$ ls -ld /tmp
drwxrwxrwt 2 qa-tester qa-tester 4096 Dec  5 09:00 /tmp
qa-tester@ubuntu:~$ stat -c '%a %A %n' /tmp
1777 drwxrwxrwt /tmp
```

`1777` = sticky (the leading `1`) + `rwxrwxrwx`. It appears as `t` in place of the last `x`: `drwxrwxrwt`. In a directory with the sticky bit, a file can be deleted or renamed **only** by its owner (or by the directory's owner, or by root), even if everyone has `w` on the directory. Without it, any process could delete your tests' temporary files.

![Fig. 10 — The special bits: setuid (s for the owner), setgid (s for the group) and sticky (t)](/images/sessions/linux-for-testing/lx_s4_en/fig10_special_bits.png)

*Fig. 10 — The special bits: setuid (`s` for the owner), setgid (`s` for the group) and sticky (`t`):*

- **setuid** (`4xxx`, `s` in the owner's triplet) on a **program**: the program runs with the identity of its **owner**, not of whoever launches it. Example: `/usr/bin/passwd` (Chapter 7).
- **setgid** (`2xxx`, `s` in the group's triplet) on a **directory**: new files inherit the directory's group.
- **sticky** (`1xxx`, `t` in the others' triplet) on a **directory**: only the owner can delete their own files. Example: `/tmp`.
- Capital letters (`S`, `T`) mean the special bit is set but the `x` underneath is missing, usually a mistake.
- **Conclusion:** the first digit of a four-digit mode (`2775`, `1777`, `4755`) adds up the special bits: setuid = 4, setgid = 2, sticky = 1.

#### 💡 The QualiAdept Analogy: "The team meeting room"

The directory with **setgid** is the QA team's meeting room: any document left there automatically gets the "QA team" stamp, whoever brought it. `/tmp` with the **sticky bit** is a theatre cloakroom: anyone can leave a coat, but **only** the person holding its ticket can take it back.

---

#### 🕵️ The Tester's Eye: files left behind by `root` are a signal, not a detail

When a CI job fails at clean-up with `Permission denied` or `Operation not permitted` on files in the workspace, check the owner: `ls -ln` (with `-n` you see the uid/gid numbers, useful when the user doesn't exist on the host machine). If you see `0 0`, a container wrote as root. Report the cause (the container's identity), not just the symptom. Otherwise the team will add a `sudo rm -rf` to the pipeline, and the problem moves elsewhere.

---

#### ⌨️ QualiAdept Terminal: the special bits

1. Print the permissions of `/tmp` in octal and symbolically. Which special bit does it have?
2. Create `/tmp/team_reports` with mode `2770` and check with `ls -ld`. Which character appears in the group's triplet?
3. Why would `chmod 777 /tmp/team_reports` be a bad idea?

The solutions are in the Appendix (Exercise 4.6).

#### 🧪 Reflection Exercise

In your team, where is the shared test data kept (CSV files, database dumps, fixtures)? Who can modify it? If a colleague accidentally broke a shared file, would you find out? How would you organise the permissions (owner, group, setgid, modes) so that everyone can add data but nobody can delete other people's?

## **Chapter 7: root, sudo and the principle of least privilege 🛡️**

**🧠 Perspective**

`root` is the user with uid 0, for whom the Linux kernel ignores almost all permission checks. It is necessary for administration (installing packages, configuring services), but dangerous as an everyday working state: every mistake, every faulty script and every compromised dependency then runs without any safety net. For a tester there is another, subtler reason: **tests run as root lie**. A test that checks "the user cannot read file X" passes on your laptop and fails in the CI container running as root, or the other way round.

### 7.1 How the kernel decides: owner, group, others and the root exception

![Fig. 11 — How the kernel decides whether an operation is allowed](/images/sessions/linux-for-testing/lx_s4_en/fig11_permission_check.png)

*Fig. 11 — How the kernel decides whether an operation is allowed:*

- If the process runs as **root** (uid 0), reading and writing are almost always allowed. For execution, root needs at least one category to have `x`.
- Otherwise, if the process's uid is the file's **owner**, **only** the owner's triplet applies, even if the group or others would have more rights.
- Otherwise, if the process is in the file's **group**, the group's triplet applies.
- Otherwise, the **others** triplet applies.
- **Conclusion:** rights are not "added up" across categories. **A single** category is chosen, the first that matches.

Here is what a regular user sees when trying to read the file holding the system's passwords:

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

`/etc/shadow` has `rw-r-----`, owner `root`, group `shadow`: our user falls into the "others" category, which has no rights at all, hence `Permission denied`. On the same listing you also see `/usr/bin/passwd` with `-rwsr-xr-x`: the `s` is the **setuid** bit. The program runs with the identity of its owner (`root`), so that a regular user can change their password, i.e. write into `/etc/shadow` without having access to the file themselves.

The same experiment, run as root in a throw-away container, shows the exception. The example is **illustrative, statically verified** against `man 7 capabilities` (`CAP_DAC_OVERRIDE`), because our lab has no root rights:

```text
root@3f9c2a1b7e0d:/# echo "test data" > /tmp/note.txt
root@3f9c2a1b7e0d:/# chmod 000 /tmp/note.txt
root@3f9c2a1b7e0d:/# ls -l /tmp/note.txt
---------- 1 root root 10 Dec  5 09:00 /tmp/note.txt
root@3f9c2a1b7e0d:/# cat /tmp/note.txt
test data
```

For root, `000` means nothing. That is why a test that checks "the application correctly reports an unreadable file" **cannot be run as root**: it will always go through the "the file can be read" branch.

### 7.2 `sudo`: privileges only when needed, only for what is needed

`sudo` (*superuser do*) runs **a single command** with another user's rights (root by default), after checking in `/etc/sudoers` that you are allowed to. Every use is recorded in the system logs. In our lab `sudo` isn't even installed, a very common situation in minimal Docker images:

```console
qa-tester@ubuntu:~$ command -v sudo
qa-tester@ubuntu:~$ sudo -n true
bash: sudo: command not found
qa-tester@ubuntu:~$ echo $?
127
```

On an ordinary Ubuntu server things look like this. The example is **illustrative, statically verified** against `man sudo` and `man sudoers`:

```text
qa-tester@ubuntu:~$ sudo -l
User qa-tester may run the following commands on ubuntu:
    (root) NOPASSWD: /usr/bin/systemctl restart qa-app
qa-tester@ubuntu:~$ sudo systemctl restart qa-app        # allowed: exactly the command in sudoers
qa-tester@ubuntu:~$ sudo cat /etc/shadow
Sorry, user qa-tester is not allowed to execute '/usr/bin/cat /etc/shadow' as root on ubuntu.
```

`sudo -l` shows you **what** you may run. The configuration above is a good example of least privilege for a tester: they can restart the test application after a deploy, but cannot read the system passwords and cannot become root. The rule is written in a file in `/etc/sudoers.d/`, edited **only** with `visudo`, which checks the syntax before saving (a syntax error in sudoers can block all administrator access):

```text
# /etc/sudoers.d/qa-tester   (edited with: sudo visudo -f /etc/sudoers.d/qa-tester)
qa-tester ALL=(root) NOPASSWD: /usr/bin/systemctl restart qa-app
```

> 💡 Did you know? Even `sudo` has had serious bugs. In January 2021, researchers at Qualys published **Baron Samedit** (CVE-2021-3156): a bug in sudo, present since 2011, through which **any** local user, even without sudo rights, could become root. The full story and the quick test that tells you whether a server is vulnerable are in the Bonus Chapter.

### 7.3 Least privilege in containers and in CI

The **principle of least privilege** says that every program, user or job must have **exactly** the rights it needs, nothing more. In the container world, the first step is simple: **don't run as root**.

![Fig. 12 — Least privilege: the same container run as root and as a regular user](/images/sessions/linux-for-testing/lx_s4_en/fig12_least_privilege.png)

*Fig. 12 — Least privilege: the same container run as root and as a regular user:*

- Docker images start **as root by default**, unless the `Dockerfile` says otherwise.
- A root process in the container that escapes through a vulnerability has a much more dangerous starting point on the host machine.
- Files written as root into directories mounted from the runner (`-v`) end up belonging to root on the runner (Chapter 6).
- Permission tests run as root always pass, even if the application has access bugs.
- **Conclusion:** the test container runs with a dedicated user (`USER tester`) or with the runner's identity (`--user "$(id -u):$(id -g)"`).

Here is what a test Dockerfile that respects the principle looks like in practice. The example is **illustrative, statically verified** against the Docker documentation (the `USER` and `COPY --chown` instructions):

```dockerfile
FROM python:3.12-slim
RUN useradd --create-home --uid 1000 tester
WORKDIR /home/tester/tests
COPY --chown=tester:tester . .
RUN pip install --no-cache-dir -r requirements.txt
USER tester
CMD ["pytest", "-q", "--junitxml=/home/tester/tests/reports/junit.xml"]
```

And running it with the runner's identity, so that the mounted reports belong to it (also **illustrative**):

```text
qa-tester@ubuntu:~/proj$ docker run --rm --user "$(id -u):$(id -g)" -v "$PWD/reports:/reports" qa-tests:latest
qa-tester@ubuntu:~/proj$ ls -ln reports/
-rw-r--r-- 1 1000 1000 18234 Dec  5 09:00 junit.xml
```

In Kubernetes, the same principle is expressed in `securityContext`: `runAsNonRoot: true`, `runAsUser: 1000`, `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`. You don't need to know these keys by heart, but when you review a manifest for the test environment, their absence is a legitimate question.

A test script can check by itself that it isn't running as root. One line that prevents a whole class of false results:

```bash
if [ "$(id -u)" -eq 0 ]; then
  echo "ERROR: don't run the tests as root (permission results would be false)" >&2
  exit 2
fi
```

#### 💡 The QualiAdept Analogy: "The security guard's master key"

The building's guard has a key that opens every door. You wouldn't give it to a courier so they can drop a parcel at reception. You give them a temporary badge, valid only for reception, only today. A strictly configured `sudo` is the temporary badge, and `root` is the master key. And if you want to check that the doors lock properly, you don't send the guard to try the handles: they will open them all, and your report will say "no door locked".

---

#### 🕵️ The Tester's Eye: run negative access tests as the right user

For any requirement of the kind "user X must **not** be able to…", the test must run **as user X** or as a regular user, never as root. Check `id` in the CI job log. If you see `uid=0(root)`, the negative permission tests in that job prove nothing, and the report should say so.

---

#### ⌨️ QualiAdept Terminal: finding files that are too open

The `find` command with `-perm` finds files by their permissions. Run it on the lab:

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

`-perm -o=r` means "others have **at least** `r`", and `-perm -o=w` means "anyone can write". The result shows that `.env` and the private key `id_ed25519` are readable by everyone. We fix them in Chapter 8. `/tmp` shows up in the second search, which is normal, since it has the sticky bit.

## **Chapter 8: Secrets and keys: `600`, `700` and `.env` 🔐**

**🧠 Perspective**

Automated tests need secrets: an SSH key to connect to the staging server, a token to call the API, a password for the test database. Each of them is a **real access key** to one of the company's environments. A tester who handles secrets properly does three things: keeps them in files with **strict permissions**, **never** writes them in code or logs, and **automatically** checks that the rules are respected.

### 8.1 SSH keys: `~/.ssh` with `700`, the private key with `600`

SSH uses a key pair: the **private** key (`id_ed25519`), which never leaves your machine, and the **public** key (`id_ed25519.pub`), which you put on the servers you want to access. In the lab, the keys were left with the wrong permissions, exactly how they end up when copied from a USB stick, an e-mail or an artifact:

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

![Fig. 13 — The right permissions for ~/.ssh](/images/sessions/linux-for-testing/lx_s4_en/fig13_ssh_perms.png)

*Fig. 13 — The right permissions for `~/.ssh`:*

- `~/.ssh` → **700** (`drwx------`): only you can enter and list it.
- `id_ed25519` (the private key) → **600** (`-rw-------`): only you can read it.
- `id_ed25519.pub` (the public key) → **644**: it isn't secret, anyone can see it.
- `authorized_keys` (the keys allowed to log in as you) and `config` → **600**.
- **Conclusion:** if the private key can be read by someone else, the SSH client **refuses to use it**.

The SSH client checks the key's permissions itself and ignores it if they are too wide. The message below is **illustrative, statically verified** against the OpenSSH source code and documentation (our lab doesn't have the `ssh` client installed):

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

The last line is the one that appears in the CI log and confuses everyone: `Permission denied (publickey)` looks like a server problem, but the cause is on the runner, three lines above. `chmod 600` on the key solves it.

![Photo 2 — A key left in the lock: a private SSH key with 644 is exactly that](/images/sessions/linux-for-testing/photos/lx_s4_keys.jpg)

*Photo 2 — A key left in the lock: a private SSH key with `644` is exactly that. Source: Andrew Bone from Weymouth, England, Wikimedia Commons, licence CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Stefano%27s_keys_(51283387583).jpg).*

### 8.2 `.env` files and other secrets

Modern applications read their secret configuration from `.env` files (format `KEY=value`). In the lab, `/app/.env` contains the staging database password and an API token, and it was readable by everyone:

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

`chmod 600` makes it private. The last command shows a good habit for reports and tickets: when you need to show **which keys** exist in a configuration file, mask the values with `sed` (the technique from Session 3).

Rules for the secrets of a test project:

1. **`.env` does not go into Git.** Add it to `.gitignore` and keep only a `.env.example` with fake values in the repository.
2. **Permissions `600`** for any file holding secrets, `700` for the directories containing them.
3. **In CI, secrets come from the platform's vault** (GitHub Actions Secrets, GitLab CI Variables, Jenkins Credentials), not from files put in the repository. The platforms automatically mask their values in logs (`***`).
4. **Never print them**, not even "temporarily, for debugging".

### 8.3 How a secret leaks into a log: `set -x`

The `set -x` option (or `bash -x`) prints every command before executing it, **with the variables already substituted**. It is excellent for debugging and dangerous for secrets:

```console
qa-tester@ubuntu:~$ bash -x -c 'TOKEN=qa_tok_9f2c71d0b8e4; echo "Calling the staging API..."; test -n "$TOKEN"'
+ TOKEN=qa_tok_9f2c71d0b8e4
+ echo 'Calling the staging API...'
Calling the staging API...
+ test -n qa_tok_9f2c71d0b8e4
```

The lines starting with `+` are the traces of `-x`, written to stderr. The token appears **in clear**, although the script never printed it with `echo`. In a CI job, these lines end up in the pipeline's public log. The platform's automatic masking only works for the secrets it knows about. A token read from a file or built in the script will not be masked. If you need `set -x`, turn it off (`set +x`) around the lines that use secrets.

![Fig. 14 — The life cycle of a secret in the test pipeline](/images/sessions/linux-for-testing/lx_s4_en/fig14_secrets_lifecycle.png)

*Fig. 14 — The life cycle of a secret in the test pipeline:*

- **Source:** the CI platform's secret vault (not the repository, not the Dockerfile).
- **Delivery:** as an environment variable of the job, or written to a file created with `umask 077` (permissions `600`).
- **Use:** read by the test, never printed. No `set -x` around it, no debug `echo`.
- **Clean-up:** the temporary file deleted at the end (`trap 'rm -f "$F"' EXIT`, Session 6), and the token is short-lived with minimal rights.
- **Conclusion:** a well-managed secret appears in clear in one place only, the vault, and lives on the runner only while the job runs.

### 8.4 Auditing permissions automatically

What you checked by hand can be checked automatically at the start of every job. `find -perm /077` finds the files on which **the group or others** have **any** right, the most useful test for secrets:

```console
qa-tester@ubuntu:~$ find /app /home/qa-tester \( -name '.env' -o -name '*.env' -o -name 'id_*' ! -name '*.pub' \) -type f -perm /077 -printf '%m %p\n'
644 /app/.env
644 /home/qa-tester/.ssh/id_ed25519
qa-tester@ubuntu:~$ chmod 600 /app/.env ~/.ssh/id_ed25519
qa-tester@ubuntu:~$ find /app /home/qa-tester \( -name '.env' -o -name '*.env' -o -name 'id_*' ! -name '*.pub' \) -type f -perm /077 -printf '%m %p\n' | wc -l
0
```

`-perm /077` (with `/`) means "**any** of the group or others bits is set", unlike `-perm -o=r` (with `-`), which means "**all** the requested bits are set". Before the fix, the command finds two exposed secrets. After `chmod 600`, the result is 0. In a CI step, "no lines" = green, "any line" = red.

![Photo 3 — A bank vault door: secrets live in a single, well-guarded place](/images/sessions/linux-for-testing/photos/lx_s4_vault.jpg)

*Photo 3 — A bank vault door: secrets are kept in a single, well-guarded place. Source: Buffy May, Wikimedia Commons, licence CC BY-SA 2.0 (https://commons.wikimedia.org/wiki/File:Vault_door_-_Reserve_Bank_Museum_-_Wellington,_New_Zealand.jpg).*

#### 💡 The QualiAdept Analogy: "The sealed envelope"

A staging password is like a **sealed envelope** with the safe's combination. You keep it in a locked drawer (`600`), you don't stick it on the monitor (`644`), you don't photocopy it into the project folder (Git) and you don't read it out loud in a meeting (`set -x`, `echo`). And when you no longer need it, you destroy it, and change the combination if you suspect someone saw it.

---

#### 🕵️ The Tester's Eye: hunt for secrets like you hunt for bugs

During an audit or a review of an automation project, explicitly look for: `.env`, `*.pem`, `id_rsa`, `credentials*.json` files with wide permissions (`find ... -perm /077`), secrets in the Git history (`git log -p | grep -i -E 'password|token|secret'`, or dedicated tools such as gitleaks), `ENV` with passwords in a Dockerfile, `set -x` in scripts that use tokens. A secret found is a high-severity defect even if "it's only the test environment": test environments are often the gateway to the rest of the network.

---

#### ⌨️ QualiAdept Terminal: secure the runner

On the lab (or in the LMS terminal, on the equivalent paths):

1. List `~/.ssh` and fix the permissions of the directory and of the private key.
2. Make `/app/.env` private and check with `stat -c '%a %n'`.
3. Write the `find` command that confirms there is no `.env` or private key left with rights for the group or others.

The solutions are in the Appendix (Exercise 4.7).

## **Chapter 9: The QualiAdept Decision Matrix 🧭**

**🧠 Perspective**

Permission-related error messages are few and repetitive, but each has a precise cause and fix. The matrix below starts from the **symptom** you see in the terminal or in the CI log and leads you to the right fix, avoiding the "fixes" that create new problems.

| Symptom | Likely cause | Diagnosis | The right fix | Anti-pattern |
|---|---|---|---|---|
| `./script.sh: Permission denied` (126) | the `x` bit is missing | `ls -l script.sh` | `chmod u+x` / `755` and `git update-index --chmod=+x` | `chmod 777`, `sudo ./script.sh` |
| `script.sh: command not found` (127) | `./` missing, the directory isn't in `PATH` | `echo $PATH` | `./script.sh` or the full path | adding `.` to `PATH` |
| `bash\r: No such file` / `bad interpreter` | Windows line endings | `head -n 1 f \| od -c` | `sed -i 's/\r$//'`, `.gitattributes` | running with `bash` as a permanent workaround |
| `cat: f: Permission denied` | `r` missing for your category | `ls -l f`, `id` | `chmod`, the right group | `chmod 777` |
| `cd: dir: Permission denied` | `x` missing on the directory | `ls -ld dir`, `namei -l path` | `chmod u+x dir` / `755` | `chmod -R 777` |
| can't create/delete files in a directory | `w` missing on the **directory** | `ls -ld dir` | `chmod u+w dir` or the right owner | `sudo rm` |
| `Operation not permitted` on `chown` | only root changes the owner | `id` | `sudo chown` (with rights) or the container with `--user` | `sudo` everywhere in the pipeline |
| `root` files in the CI workspace | container run as root | `ls -ln` | `USER` in the Dockerfile, `--user "$(id -u):$(id -g)"` | `sudo rm -rf` at clean-up |
| `UNPROTECTED PRIVATE KEY FILE` | the private key is readable by others | `ls -l ~/.ssh` | `chmod 700 ~/.ssh`, `chmod 600` on the key | `StrictModes no`, password-less keys copied everywhere |
| secret readable by everyone | `umask 022` at creation | `find -perm /077` | `(umask 077; …)`, `chmod 600` | "it's only the test environment" |
| negative access tests always pass | the tests run as root | `id` in the log | a regular user in the container | ignoring the tests "that pass anyway" |

#### 🧪 Reflection Exercise

Think of the last CI job that failed because of an environment problem. How would you have diagnosed it with the matrix above? What would the tempting "quick fix" have been, and what new problem would it have created?

## **Chapter 10: 🛡️ The Tester's Eye & AI Guardrails**

**🧠 Perspective**

When you paste a `Permission denied` into an AI assistant, you almost always get an answer that "makes the error go away". The problem is that in the world of permissions, the fastest way to make an error go away is to **switch security off**: `chmod 777`, `sudo`, running as root. The command works, the test passes, and the security defect stays in the pipeline for months.

### 10.1 Eight AI suggestions that "solve" the problem the wrong way

| # | AI suggestion (problematic) | What is wrong | The correct version |
|---|---|---|---|
| 1 | `chmod -R 777 /opt/app` | anyone can modify anything, including the scripts run by CI | minimal permissions: `755` on scripts, `644` on data, the right owner |
| 2 | `sudo ./run_tests.sh` | the tests run as root: false permission results, root files in the workspace | `chmod u+x run_tests.sh`, run as a regular user |
| 3 | `sudo chmod 666 /var/run/docker.sock` | access to Docker = root access on the machine for anyone | adding the user to the `docker` group (understanding the risk) or rootless Docker |
| 4 | `chmod 600 ~/.ssh` | the directory without `x` can no longer be traversed, SSH can't find the keys | `chmod 700 ~/.ssh`, `chmod 600` on the private key |
| 5 | `ssh -o StrictHostKeyChecking=no ...` in CI | switches off the server identity check (man-in-the-middle attack) | `known_hosts` prepared in a separate step, from a trusted source |
| 6 | `ENV DB_PASSWORD=...` in the Dockerfile | the password stays in the image layers, visible with `docker history` | a secret injected at run time (CI variable, `--env-file` with `600`) |
| 7 | `echo "Token: $API_TOKEN"` or `set -x` "for debugging" | the secret ends up in the pipeline log | print only the length (`${#API_TOKEN}`) or a "set/not set" indicator |
| 8 | `curl -fsSL https://.../install.sh \| sudo bash` | unread code, run immediately as root | download, read, verify the checksum, then run without `sudo` if possible |

### 10.2 The control questions before applying a permission "fix"

1. **Who** needs access and **to what**? Write the answer before you write the command.
2. Does the proposed command give **wider** access than needed (`777`, `-R`, `sudo`, `--privileged`)?
3. What happens to the **negative tests** if I apply the change (do they still prove anything)?
4. Does the change reach **Git** / the image, or only my machine?
5. Have I pasted **real data** into the chat (keys, tokens, internal hosts)? If so, consider the secret compromised and rotate it.

#### 🕵️ The Tester's Eye: ask the AI assistant for the "why", not just the "how"

A better prompt than "how do I get rid of Permission denied?" is: "**which user** runs the process, **which right is missing** and what is the **most restrictive** change that solves the problem?". An assistant that answers such a question with `chmod 777` shows you exactly how much to trust it.

---

> 💡 Did you know? Never paste the content of a `.env` file, a private key or a token into a chat (AI or not) "to see if it's formatted correctly". From the moment a secret has left the controlled environment, the correct procedure is to consider it compromised and replace it (*rotation*). For questions about format, give examples with fake values: `API_TOKEN=xxxx`.

## **Chapter 11: 💻 Interactive Terminal Challenges**

**🧠 Perspective**

Theory without practice fades within days. The challenges below run directly in the **interactive terminal of the LMS** (the Session 4 page on lms.qualiadept.eu): you type the commands in the editor, press **Run** to see the output, then **Check**, and the LMS runs the automatic tests listed for each challenge. Every challenge starts from the same lab file system (`/var/log/app.log`, `/var/log/nginx_access.log`, `/app/users.csv`, `/app/config.json`, an empty `/tmp`), so whatever you created in one challenge is not there in the next.

> 💡 Did you know? The LMS tests check the **result**, not the exact form of your command: the output (stdout), the error messages (stderr), the files you created and **their exact permissions** (the `file_mode` test, which reads the octal mode, like `stat -c %a`). Any correct solution passes, not only the one in the Appendix. The reference solutions were also run on **real bash 5.2**, starting from the same files, and their output is shown in the Appendix.

### Challenge 1: Secure the Runner’s SSH Key

**Scenario:** The SSH client refuses private keys with too-open permissions (“UNPROTECTED PRIVATE KEY FILE”) – the test deploy fails before it starts.

**Difficulty:** easy · **Concepts:** chmod 700 · chmod 600 · mkdir · ls -la  
**Material:** Session 4 – chapter “💻 Interactive Terminal Challenges”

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

### Challenge 2: The Smoke Script That “Won’t Start”

**Scenario:** A colleague committed the script without the x bit. The CI job fails with exit code 126 – you fix the cause instead of working around it with sudo.

**Difficulty:** easy · **Concepts:** ./script · Permission denied · chmod u+x · shebang  
**Material:** Session 4 – chapter “💻 Interactive Terminal Challenges”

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

### Challenge 3: The Config Is Not for Everyone

**Scenario:** The security audit found the config file (with the database host) readable by any user on the test server.

**Difficulty:** medium · **Concepts:** chmod 640 · stat -c %a · octal  
**Material:** Session 4 – chapter “💻 Interactive Terminal Challenges”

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

### Challenge 4: Fix the 777 Report With Symbolic Notation

**Scenario:** 777 “just to make it work” is a classic anti-pattern on test environments. Symbolic notation makes the intent explicit at code review.

**Difficulty:** medium · **Concepts:** chmod u=,g=,o= · chmod go-w · simbolic vs octal / symbolic vs octal  
**Material:** Session 4 – chapter “💻 Interactive Terminal Challenges”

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

### Challenge 5: The Pipeline Deploy Kit

**Scenario:** The runner is shared by several teams: the secrets must not be readable by others and the deploy script must be executable only by your team.

**Difficulty:** advanced · **Concepts:** chmod 700/600/750 · secrete CI / CI secrets · bash script.sh vs ./script.sh · [ -x ]  
**Material:** Session 4 – chapter “💻 Interactive Terminal Challenges”

<LinuxTerminal
  challenge-id="linux-s4-c5"
  :title="linux_s4_c5_title"
  :description="linux_s4_c5_description"
  :initial-code="linux_s4_c5_initialCode"
  :test-cases="linux_s4_c5_tests"
  :solution="linux_s4_c5_solution"
  :hint="linux_s4_c5_hint"
/>

## **Chapter 12: Recap, command sheet and practical mission 🎯**

**🧠 Perspective**

Permissions look like a topic for administrators at first, but you have seen that each of them translates into a testing scenario: a CI job failing with 126, an SSH key being ignored, a report written by root, a negative test that lies, a token ending up in the log. Here is everything on a single page.

### 12.1 The session's command sheet

| Command | What it does | Example from the session |
|---|---|---|
| `whoami` / `id` / `groups` | who you are, uid, gid, groups | `id` → `uid=999(qa-tester) ...` |
| `/etc/passwd`, `/etc/group` | the system's users and groups | `cut -d: -f1,3,6,7 /etc/passwd` |
| `ls -l` / `ls -ld` / `ls -la` | permissions, owner, group | `ls -ld /tmp` → `drwxrwxrwt` |
| `stat -c '%a %A %U:%G %n'` | permissions in octal and symbolic, for scripts | `stat -c %a /app/.env` → `600` |
| `chmod u+x`, `go-w`, `u=rw,g=r,o=` | symbolic change | `chmod u+x run_smoke.sh` |
| `chmod 755 / 644 / 600 / 700 / 640 / 750` | complete state, octal | `chmod 600 ~/.ssh/id_ed25519` |
| `chmod -c`, `-v`, `-R`, `X` | reporting, recursive, `x` only on directories | `chmod -R u=rwX,go=rX proj` |
| `umask` / `(umask 077; …)` | default permissions at creation | `(umask 077; echo T > /tmp/t.env)` |
| `chown` / `chgrp` | change the owner / group (root only) | `sudo chown -R tester:tester reports` |
| `chmod 2775 dir` / `1777` | setgid on a directory / sticky | `/tmp` → `1777` |
| `sudo -l` / `sudo cmd` | what you may run as root / run a command | `sudo systemctl restart qa-app` |
| `find -perm -o=w` / `-perm /077` | find files that are too open | `find /app -name .env -perm /077` |
| `head -n 1 f \| od -c` / `sed -i 's/\r$//'` | detect / fix Windows `\r` | shebang `bash\r` |
| `USER`, `--user "$(id -u):$(id -g)"` | containers without root | test Dockerfile |

### 12.2 The five ideas to remember

1. **Three categories, a single check:** owner, group or others, the first that matches. Root is the exception.
2. **On a directory, `x` means "I can pass through", and `w` means "I can create and delete".** Deleting a file depends on the directory.
3. **126 = no `x`, 127 = not found (or `bash\r`).** Fix the cause (the `x` bit in Git, the line endings), don't work around it with `sudo`.
4. **Secrets: `700` on the directory, `600` on the file, created directly with `umask 077`, never in Git or in a log.**
5. **Least privilege:** tests and containers run as a regular user; `777` and `sudo` everywhere are defects, not fixes.

### 12.3 The practical mission: auditing the test runner

**Context.** The team's shared runner was configured in a hurry. The smoke pipeline fails with `Permission denied`, the SSH connection to staging is refused, and the security audit flagged "secrets files readable by everyone". You are asked for a script that **checks** the essential permissions and, on request, **repairs** them.

**Requirements.** Write the script `audit_perms.sh` that:

1. checks the exact modes: `~/.ssh` = `700`, the private key = `600`, the public key = `644`, `/app/.env` = `600`, `/app/smoke_test.sh` and `/app/run_tests.sh` = `755`, `/app/reports` = `750`;
2. prints `OK` or `WRONG` for each, with the mode found and the expected one;
3. searches `/app` and `$HOME` for any file or directory that **anyone** can write;
4. with the variable `FIX=1`, repairs everything it found;
5. ends with status 0 if everything is fine and 1 if there are problems (so the CI step turns red).

**Success criteria.** On the "broken" lab (`/app/reports` 777, `/app/.env` 666, `~/.ssh` 755, the key 644, `smoke_test.sh` 644), the first run reports 7 problems and status 1. After `FIX=1`, a new run reports 0 problems and status 0. The script starts with `set -euo pipefail` and uses neither `sudo` nor `777`.

**Hints.** `stat -c '%a'` for the current mode, a function `check <path> <mode>`, `find ... -perm -o=w` for the third part, `[[ ... ]]` for the final exit status. The complete solution, run on real bash, is in the Appendix.

### 12.4 What comes next

In Session 5 we move from files to **processes**: what is running on the machine, how to find the process that holds a port, how to stop a test service cleanly and how to diagnose a machine that "runs slowly". You will meet the users of this session again: every process runs with a user's identity, and `ps` shows you which.

## **Bonus Chapter: Real incidents 🔥**

**🧠 Perspective**

The three incidents below have something in common: none of them needed a spectacular attack on cryptography. A secret left in the wrong place, a bug in a highly privileged program and a role with more rights than it needed were enough.

### Incident 1: Uber: access keys in a code repository (2016)

**What happened.** In 2016, two attackers gained access to a private GitHub code repository used by Uber engineers. In the code they found **AWS access keys** written directly in files. With them they got into the company's cloud storage and downloaded data on about **57 million** riders and drivers, including the driver's licence numbers of some 600,000 US drivers. The company paid the attackers 100,000 dollars, presented as a "bug bounty", and made the breach public only in November 2017. A 148-million-dollar settlement with the US states followed, an expanded settlement with the Federal Trade Commission (FTC) and, in 2022, the conviction of the former head of security for concealing the incident.

**The link with the session.** The access key was a **secret**, and its place was not a code file but a secrets vault, with minimal rights and periodic rotation. All the rules in Chapter 8 ("not in Git", "minimal rights", "short life") existed back then too.

**The lesson for testers.** Test-automation projects are **exactly** the place where secrets appear in code: "temporary" staging keys, API tokens copied into a `config.py`, passwords in test-data files. Add a secret scanner to the pipeline and treat any key found as a critical defect, even if "it's only for testing".

![Photo 4 — Uber's offices in Mission Bay, San Francisco](/images/sessions/linux-for-testing/photos/lx_s4_uber.jpg)

*Photo 4 — Uber's offices in Mission Bay, San Francisco (2020). The 2016 breach started from access keys left in code. Source: HaeB, Wikimedia Commons, licence CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Uber_offices,_Mission_Bay_(July_2020)_-2.jpg).*

### Incident 2: Baron Samedit: a bug in `sudo`, hidden for almost 10 years (2021)

**What happened.** On 26 January 2021, the research team of **Qualys** published the vulnerability **CVE-2021-3156**, nicknamed "Baron Samedit". It was a heap buffer overflow in the way `sudo` parsed arguments ending in a backslash when running in `sudoedit -s` mode. Through it, **any local user**, even one **not** listed in `sudoers`, could obtain root rights. The vulnerable code had been introduced in July 2011 (sudo 1.8.2) and affected versions up to 1.9.5p1, i.e. almost every Linux distribution of the previous ten years. The fix came in sudo 1.9.5p2.

**The link with the session.** `sudo` is the program that decides who becomes root. It runs setuid root (Chapter 7), so any bug in it becomes a security bug. That is why least privilege doesn't only mean "few people in sudoers", but also "as few programs as possible running as root" and **updates** applied quickly.

**The lesson for testers.** Qualys also published a simple test that any user can run without risk: `sudoedit -s /`. On a vulnerable system the answer starts with `sudoedit:` (an error about the file), while on a patched one it prints the usage message (`usage:`). The example is **statically verified** against the advisory published by Qualys. A tester with access to the test environments can include such version checks in the environment checklist, just as they check the application's version.

### Incident 3: Capital One: a role with too many permissions (2019)

**What happened.** In March 2019, a former employee of a cloud provider exploited a misconfigured **web application firewall** used by the US bank **Capital One**. Through a server-side request forgery (SSRF) vulnerability, she made the server reveal the temporary credentials of the **role** the firewall ran with. The decisive problem: the role had the right to **list and read** hundreds of data storage buckets, which a firewall had no need for. Information on about **106 million** people in the US and Canada was exposed. The breach was announced on 29 July 2019, and the US banking regulator (OCC) fined the bank 80 million dollars in 2020.

**The link with the session.** It is the **principle of least privilege** at cloud scale. A firewall role with access to customer data is the equivalent of a `chmod -R 777` or of a test container run as root: everything works until someone finds a door.

**The lesson for testers.** In security and configuration tests, don't only check that a component **can** do what it must, but also that it **cannot** do what it must not: can the token used by the API tests delete data? Can the application's service account read other databases? These negative authorisation tests are the ones that would have caught the problem.

![Photo 5 — Capital One headquarters in McLean, Virginia](/images/sessions/linux-for-testing/photos/lx_s4_capitalone.jpg)

*Photo 5 — Capital One headquarters in McLean, Virginia. In 2019, a role with too many rights turned a misconfiguration into a major breach. Source: ajay_suresh, Wikimedia Commons, licence CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Capital_One_Headquarters_(53890423203).jpg).*

## **Appendix: Solutions**

### Exercise 4.1: your identity (Chapter 1)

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

On the lab machine, 16 accounts have the `/usr/sbin/nologin` shell: they are service accounts (`www-data`, `nobody`, `_apt`…) that cannot be used for interactive login. The machine has 20 users in total.

### Exercise 4.2: read, then check (Chapter 2)

`-rwxr-x---`: file; the owner reads, writes, executes; the group reads and executes; others nothing. `drwx------`: the owner's private directory. `-rw-rw-r--`: the owner and the group read and write, others only read.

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

The only file in `/app` that can be run directly is `run_tests.sh` (it has `x`). `/tmp` has the sticky bit (`t`).

### Exercise 4.3: translations and repairs (Chapter 3)

`rwxr-x---` = **750**, `rw-r--r--` = **644**, `rw-------` = **600**, `rwx------` = **700**. `750` = `rwxr-x---`, `640` = `rw-r-----`, `711` = `rwx--x--x`.

```console
qa-tester@ubuntu:~$ touch /tmp/report.html
qa-tester@ubuntu:~$ chmod 777 /tmp/report.html
qa-tester@ubuntu:~$ chmod u=rw,g=r,o= /tmp/report.html
qa-tester@ubuntu:~$ stat -c '%a %A %n' /tmp/report.html
640 -rw-r----- /tmp/report.html
```

### Exercise 4.4: the script that won't start (Chapter 4)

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

The first run gives `Permission denied` and status **126**. `u+x` adds `x` only for the owner: `644` becomes **`744`** (`rwxr--r--`).

### Exercise 4.5: compute before you run (Chapter 5)

With `umask 027`: the file = `666 − 027` → **640** (`rw-r-----`), the directory = `777 − 027` → **750** (`rwxr-x---`).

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

### Exercise 4.6: the special bits (Chapter 6)

```console
qa-tester@ubuntu:~$ stat -c '%a %A %n' /tmp
1777 drwxrwxrwt /tmp
qa-tester@ubuntu:~$ mkdir /tmp/team_reports
qa-tester@ubuntu:~$ chmod 2770 /tmp/team_reports
qa-tester@ubuntu:~$ ls -ld /tmp/team_reports
drwxrws--- 2 qa-tester qa-tester 4096 Dec  5 14:44 /tmp/team_reports
```

`/tmp` has the **sticky bit** (`1777`, `t` at the end). `2770` produces `drwxrws---`: `s` in the group's triplet (setgid), and others have no access. `chmod 777` would remove setgid and give write access to anyone, including the possibility of deleting other people's reports (no sticky bit).

### Exercise 4.7: secure the runner (Chapter 8)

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

### The practical mission: auditing the runner (Chapter 12)

```bash
#!/usr/bin/env bash
# audit_perms.sh – checks (and, with FIX=1, repairs) the permissions of a test runner's sensitive files
set -euo pipefail

FIX="${FIX:-0}"
problems=0

check() {                       # check <path> <expected-mode>
  local path="$1" want="$2" have
  if [[ ! -e "$path" ]]; then
    echo "MISSING $path" >&2; problems=$((problems + 1)); return 0
  fi
  have="$(stat -c '%a' "$path")"
  if [[ "$have" == "$want" ]]; then
    printf 'OK      %4s  %s\n' "$have" "$path"
  else
    printf 'WRONG   %4s  %s (expected %s)\n' "$have" "$path" "$want"
    problems=$((problems + 1))
    if [[ "$FIX" == "1" ]]; then chmod "$want" "$path"; printf '        → fixed: %s\n' "$want"; fi
  fi
}

check "$HOME/.ssh"                700
check "$HOME/.ssh/id_ed25519"     600
check "$HOME/.ssh/id_ed25519.pub" 644
check /app/.env                   600
check /app/smoke_test.sh          755
check /app/run_tests.sh           755
check /app/reports                750

# Nothing in /app or in HOME may be writable by everyone
while IFS= read -r f; do
  printf 'WRONG   %4s  %s (world-writable)\n' "$(stat -c '%a' "$f")" "$f"
  problems=$((problems + 1))
  if [[ "$FIX" == "1" ]]; then chmod o-w "$f"; echo "        → fixed: o-w"; fi
done < <(find /app "$HOME" -perm -o=w ! -type l)

echo "Problems found: $problems"
[[ "$FIX" == "1" || "$problems" -eq 0 ]]
```

The run on the "broken" lab (`/app/reports` 777, `/app/.env` 666, `~/.ssh` 755):

```console
qa-tester@ubuntu:~$ bash audit_perms.sh
WRONG    755  /home/qa-tester/.ssh (expected 700)
WRONG    644  /home/qa-tester/.ssh/id_ed25519 (expected 600)
OK       644  /home/qa-tester/.ssh/id_ed25519.pub
WRONG    666  /app/.env (expected 600)
WRONG    644  /app/smoke_test.sh (expected 755)
OK       755  /app/run_tests.sh
WRONG    777  /app/reports (expected 750)
WRONG    666  /app/.env (world-writable)
WRONG    777  /app/reports (world-writable)
Problems found: 7
qa-tester@ubuntu:~$ echo $?
1
qa-tester@ubuntu:~$ FIX=1 bash audit_perms.sh
WRONG    755  /home/qa-tester/.ssh (expected 700)
        → fixed: 700
WRONG    644  /home/qa-tester/.ssh/id_ed25519 (expected 600)
        → fixed: 600
OK       644  /home/qa-tester/.ssh/id_ed25519.pub
WRONG    666  /app/.env (expected 600)
        → fixed: 600
WRONG    644  /app/smoke_test.sh (expected 755)
        → fixed: 755
OK       755  /app/run_tests.sh
WRONG    777  /app/reports (expected 750)
        → fixed: 750
Problems found: 5
qa-tester@ubuntu:~$ bash audit_perms.sh
OK       700  /home/qa-tester/.ssh
OK       600  /home/qa-tester/.ssh/id_ed25519
OK       644  /home/qa-tester/.ssh/id_ed25519.pub
OK       600  /app/.env
OK       755  /app/smoke_test.sh
OK       755  /app/run_tests.sh
OK       750  /app/reports
Problems found: 0
qa-tester@ubuntu:~$ echo $?
0
```

The first run finds 7 problems (5 wrong modes and 2 world-writable items) and ends with 1. In `FIX=1` mode, the script repairs the modes, and the "world-writable" search no longer finds anything, because `chmod 600` and `chmod 750` have already removed the `w` for others. That is why it reports 5. The third run confirms: 0 problems, status 0.

### Solutions to the interactive challenges (Chapter 11)

#### Challenge 1 – Secure the Runner’s SSH Key (`linux-s4-c1`)

Reference solution, run on real bash:

```console
qa-tester@ubuntu:~$ mkdir /home/qa-tester/.ssh
qa-tester@ubuntu:~$ chmod 700 /home/qa-tester/.ssh
qa-tester@ubuntu:~$ touch /home/qa-tester/.ssh/id_rsa
qa-tester@ubuntu:~$ chmod 600 /home/qa-tester/.ssh/id_rsa
qa-tester@ubuntu:~$ ls -la /home/qa-tester/.ssh
total 8
drwx------ 2 qa-tester qa-tester 4096 Dec  5 14:47 .
drwxr-xr-x 3 qa-tester qa-tester 4096 Dec  5 14:47 ..
-rw------- 1 qa-tester qa-tester    0 Dec  5 14:47 id_rsa
```

#### Challenge 2 – The Smoke Script That “Won’t Start” (`linux-s4-c2`)

Reference solution, run on real bash:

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

#### Challenge 3 – The Config Is Not for Everyone (`linux-s4-c3`)

Reference solution, run on real bash:

```console
qa-tester@ubuntu:~$ stat -c "%a %A" /app/config.json
644 -rw-r--r--
qa-tester@ubuntu:~$ chmod 640 /app/config.json
qa-tester@ubuntu:~$ stat -c "%a %A" /app/config.json
640 -rw-r-----
```

#### Challenge 4 – Fix the 777 Report With Symbolic Notation (`linux-s4-c4`)

Reference solution, run on real bash:

```console
qa-tester@ubuntu:~$ touch /tmp/report.html /tmp/run_tests.sh
qa-tester@ubuntu:~$ chmod 777 /tmp/report.html /tmp/run_tests.sh
qa-tester@ubuntu:~$ chmod u=rw,g=r,o= /tmp/report.html
qa-tester@ubuntu:~$ chmod u=rwx,g=rx,o= /tmp/run_tests.sh
qa-tester@ubuntu:~$ stat -c "%a %n" /tmp/report.html /tmp/run_tests.sh
640 /tmp/report.html
750 /tmp/run_tests.sh
```

#### Challenge 5 – The Pipeline Deploy Kit (`linux-s4-c5`)

Reference solution, run on real bash:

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
