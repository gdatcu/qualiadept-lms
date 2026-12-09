# Session 8: Automating Security Testing in QA — SCA, Playwright Gates, AI Co-Pilot & Playbook

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/security-testing-owasp/session-8-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="https://github.com/gdatcu/qualiadept-security-testing-owasp" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>FinPulse Vulnerable/Secure Lab (GitHub)</a>
</div>

In the last seven sessions you learned to find security problems: on the map (S1), in the headers (S2), in authentication (S3) and authorisation (S4), in injections (S5, S6), in data, money and forged requests (S7). Every finding got a report and a Playwright test. The final session answers the question any Engineering Manager will ask you: **"How do we make sure it doesn't happen again?"** The answer has three parts. First: your code is not only your code but also the hundreds of packages, images and CI actions it brings along, so you check them automatically (**SCA**, Dependabot, pipeline integrity). Second: everything you tested manually becomes an **automated gate** in CI that stops a release if a control regressed (npm audit, Trivy, ZAP baseline, the Playwright suite). Third: a **shared standard** for reporting and a formal release decision, the **QualiAdept Security Sign-Off**, plus an AI co-pilot used under clear rules.

**By the end of this session you will be able to:**

- explain the software supply chain (direct and transitive dependencies, lockfiles, registries, CI actions, CDN scripts) and where each part sits in OWASP 2021 (A06, A08) and 2025 (A03, A08);
- run and interpret **npm audit**, **pip-audit** and **Trivy**, choose the right threshold (`--audit-level`, `--severity`) and triage an SCA finding (reachability, available fix, accepted risk);
- configure and review **Dependabot** (version vs. security updates, groups, `ignore`) and know what to check in an update PR;
- verify **pipeline integrity**: actions pinned by SHA, least privilege, `npm ci`, signatures, SRI, using the March 2026 `trivy-action` compromise as a case study;
- read and extend a **security gate** in GitHub Actions (`security-gates.yml`) and tell a blocking job from a demonstration one;
- run **OWASP ZAP baseline** locally and in CI, configure `rules.tsv` and triage the alerts;
- turn any finding into a **Playwright regression test** with the `secure`/`vulnerable` projects and `knownVulnerability()`;
- use an **AI co-pilot** for brainstorming, tests and reports, with guardrails that protect you from leaked data and invented answers;
- write a report to the **QualiAdept standard** (CVSS 4.0, severity vs. priority, retest) and complete a **Security Sign-Off** with a GO / GO with conditions / NO-GO decision.

::: danger ⚖️ Authorised environments only
Automation multiplies both good tests and mistakes. Rules for this session: (1) active and passive scanners (ZAP, Playwright, the curl scripts) run **only** against the FinPulse lab started in the same CI job or on your laptop, never against a production URL "to see what comes out"; (2) SCA (npm audit, pip-audit, Trivy) reads only your project files and sends the registries the list of packages and versions, not code; (3) no secrets, tokens, personal data or proprietary code go into AI prompts; (4) a security pipeline itself has access to secrets: you treat it like a production system (least privilege, pinned actions, no command copied blindly from a README).
:::

> 💡 Did you know? In the OWASP Top 10:2025, **A06:2021 Vulnerable and Outdated Components** became **A03:2025 Software Supply Chain Failures**, a broader category covering the whole chain: dependencies, the build system, CI/CD and distribution. **A08 Software and Data Integrity Failures** stays at number 8, and **A09:2021 Security Logging and Monitoring Failures** becomes **A09:2025 Security Logging and Alerting Failures**, with the emphasis on alerting. We keep the syllabus's 2021 numbering and note the 2025 equivalent. Commands with the `qa@finpulse-lab:~$` prompt are the `examples/s8/` scripts; the ZAP, Trivy and Playwright outputs come from the artifacts of the lab's workflows.

::: info 🧪 FinPulse Lab: the CI runs all of this session's outputs come from
Every output in this session is **real**, copied from the GitHub Actions runs of the lab repository, on the final commit `175f143` (lab v4, 8 December 2026):

| Workflow | Run | Result |
|---|---|---|
| `security-gates.yml` (blocking gate, SECURE mode) | https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083 | ✅ npm audit `found 0 vulnerabilities` · Trivy 0 · Playwright **239/239** · ZAP `FAIL-NEW: 0` `WARN-NEW: 0` `IGNORE: 6` `PASS: 65` · Docker build + smoke |
| `vulnerable-demo.yml` (demonstration, VULNERABLE mode) | https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363 | ✅ npm audit: lodash *high*, minimist *critical* · Trivy 7 CVEs · Playwright **180** expected failures + 56 passed + 3 skipped, **0** unexpected · ZAP 19 alert types |
| `transcripts.yml` (the `examples/` scripts) | https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303 | ✅ 72 scripts × 2 modes = 144 transcripts, all with exit code 0 |

Volatile values (CSP nonces, tokens, dates, durations) differ on every run; likewise, the number of advisories reported by SCA grows over time as new vulnerabilities are published. The outputs below are those of 8 December 2026. The scripts' messages and comments are in English in the EN source ZIP (`examples/s8/`); their output is the real transcript with those messages translated.
:::

## Chapter 1: The software supply chain, seen by a tester 🔗

::: info 🧠 Perspective
In the Linux course you installed packages with `apt`, in the Python course with `pip`, in the automation courses with `npm` and Maven. Each time you brought into the project code written by someone else, which you did not read. That is not a problem in itself: nobody can read everything. The problem starts when you do not know **what** you brought in, **from where**, and **whether it has changed** since the last check. For a security tester, the supply chain is one more trust boundary from Session 1, only it is crossed by code, not by HTTP requests.
:::

### 1.1 What gets into your application without you writing it

![Fig. 1 — The FinPulse supply chain: where the code that reaches production comes from](/images/sessions/security-testing-owasp/sec_s8_en/fig01_supply_chain_map.png)
<span class="image-caption">**Fig. 1** — The FinPulse supply chain: where the code that reaches production comes from:</span>

- **Direct dependencies** in `package.json` (Express, jsonwebtoken, multer, sql.js, lodash, minimist) and their **transitive dependencies**, i.e. the packages they depend on, usually several times as many.
- The **registry** (npmjs.com, PyPI) and the **lockfile** (`package-lock.json`), which pins the exact version and the integrity hash of every package.
- The **build and CI system**: the GitHub Actions runners, third-party actions (`actions/checkout`, `aquasecurity/trivy-action`, `zaproxy/action-baseline`), the base Docker images (`node:22`).
- **Delivery to the browser**: scripts and stylesheets loaded from CDNs or third parties (analytics, chat, payments).
- **The takeaway:** each arrow in the figure is a place where an attacker can introduce code (a malicious new version, a moved tag, a bought domain) or where a known vulnerability can stay unpatched. SCA sees only part of the picture: the declared dependencies.

### 1.2 Transitive dependencies and the lockfile

![Fig. 2 — The dependency tree: one line in package.json, dozens of packages in node_modules](/images/sessions/security-testing-owasp/sec_s8_en/fig02_dependency_tree.png)
<span class="image-caption">**Fig. 2** — The dependency tree: one line in package.json, dozens of packages in node_modules:</span>

- `express` brings dozens of packages with it (`body-parser`, `qs`, `cookie`, `debug`, …). A vulnerability in `qs` affects you even if you never wrote `require('qs')`.
- The **lockfile** pins every node of the tree: exact version, source and the `integrity` field (a SHA-512 hash of the archive). `npm ci` installs **exactly** the lockfile and fails if it does not match `package.json`; `npm install` may change it.
- Version ranges (`^5.1.0`, `~1.4.7`) allow automatic updates at install time; exact versions (`4.17.15`) do not. The FinPulse vulnerable profile intentionally pins `lodash 4.17.15` and `minimist 1.2.5`.
- **The takeaway:** in CI you always use `npm ci` (reproducible install), and the lockfile is reviewed in the PR like any code. A lockfile diff with hundreds of lines for "a small update" deserves a question.

### 1.3 The lifecycle of a known vulnerability

![Fig. 3 — From discovery to production: the lifecycle of a vulnerability in a dependency](/images/sessions/security-testing-owasp/sec_s8_en/fig03_vuln_lifecycle.png)
<span class="image-caption">**Fig. 3** — From discovery to production: the lifecycle of a vulnerability in a dependency:</span>

- **(1)** A researcher finds the problem and reports it to the maintainers (*coordinated disclosure*). **(2)** An advisory is published: a **CVE** identifier and, for open-source ecosystems, a **GHSA** entry in the GitHub Advisory Database and in **OSV**, with the affected version range and the fixed version.
- **(3)** SCA tools (npm audit, pip-audit, Trivy, Dependabot) start reporting the problem **in projects that already have the vulnerable version**: nothing changed in your code, but today's build fails.
- **(4)** Dependabot opens a PR with the fixed version; **(5)** the tests (including the security ones) confirm the update breaks nothing; **(6)** the release reaches production.
- **The takeaway:** the metric you track is not "how many vulnerabilities do we have" but **how long it takes from (2) to (6)**. ProxyLogon (S7, Bonus) showed what happens when step (6) takes weeks.

> 💡 Did you know? A package "safe" for years can become vulnerable overnight. `lodash 4.17.21` was the last 4.x release for several years and was considered fixed; then new advisories appeared: CVE-2025-13465 (prototype pollution in `_.unset` and `_.omit`, fixed in `4.17.23`) and CVE-2026-4800 (code execution through the `imports` keys of `_.template`, fixed in `4.18.0`). In December 2026, `npm audit` reports the affected range `lodash <=4.17.23` and proposes `4.18.1` (`4.18.0` was deprecated). That is exactly why SCA runs on **every** build, not only when a dependency is added. The lab's secure profile has `lodash 4.18.1` and `minimist 1.2.8`.

![Photo 1 — The standardised FDA Nutrition Facts label (2016 format)](/images/sessions/security-testing-owasp/photos/sec_s8_nutrition.jpg)
<span class="image-caption">**Photo 1** — The standardised FDA Nutrition Facts label (2016 format). An SBOM (Software Bill of Materials) is an application's "ingredients label": the complete list of components and their versions, in a standard format (CycloneDX, SPDX) that any tool can read. Without it, you cannot answer the question "are we affected?" when a new advisory comes out. Source: U.S. Food and Drug Administration, Wikimedia Commons, licence public domain (https://commons.wikimedia.org/wiki/File:FDA_Nutrition_Facts_Label_2016.png).</span>

### 1.4 SBOM: the list of ingredients

An **SBOM** lists every component (name, version, source, licence, hash) in a standard format. It is useful at three moments: at release (what are we shipping?), on a new advisory (are we affected, and where?) and at audit time (which licences do we use?). The tools in this session can generate it:

| Tool | Command (examples, from the official documentation) | Format |
|---|---|---|
| npm (≥ 9.5) | `npm sbom --sbom-format cyclonedx` | CycloneDX / SPDX |
| pip-audit | `pip-audit -r requirements.txt -f cyclonedx-json` | CycloneDX |
| Trivy | `trivy fs --format cyclonedx --output sbom.json .` | CycloneDX / SPDX |

::: tip 💡 The QualiAdept analogy: the restaurant kitchen
The code your team writes is the recipe. The dependencies are the ingredients bought from suppliers. A serious restaurant does not taste every sack of flour, but it **knows** whom it bought it from, which batch it is and what the label says (SBOM), checks the seal on delivery (integrity, the lockfile hash), receives batch-recall alerts from the authority (CVE/GHSA advisories) and has a procedure to take the product off the menu quickly (Dependabot + CI). The security tester checks that the procedure actually works, not just that it is written down.
:::

## Chapter 2: SCA in practice: npm audit, pip-audit and Trivy 📦

::: info 🧠 Perspective
**SCA** (*Software Composition Analysis*) compares the list of your components with databases of known vulnerabilities. It is the cheapest security check you can automate: it runs in seconds, needs no running application and finds real problems. It is also the noisiest: it reports every advisory for every version, whether or not the application uses the vulnerable function. The tester's job is the triage.
:::

### 2.1 The session's three free tools

![Fig. 4 — The session's SCA tools: what they scan, where their data comes from, how you use them in CI](/images/sessions/security-testing-owasp/sec_s8_en/fig04_sca_tools.png)
<span class="image-caption">**Fig. 4** — The session's SCA tools: what they scan, where their data comes from, how you use them in CI:</span>

- **npm audit** is built into npm: it sends the registry the list of packages and versions from the lockfile (the *bulk advisory* endpoint) and receives the matching advisories. The failure threshold is set with `--audit-level` (`low`, `moderate`, `high`, `critical`); the option changes **only** the exit code, not the report.
- **pip-audit** (PyPA) audits the current environment or a `requirements.txt` file, using the Python Packaging Advisory Database (via the PyPI API) or OSV (`-s osv`). It has JSON output (`-f json`), can generate an SBOM and can propose fixes (`--fix`).
- **Trivy** (Aqua Security) scans filesystems, container images and repositories for vulnerabilities, secrets, misconfigurations and licences (`--scanners`). It is useful because it covers several ecosystems in a single command (npm, pip, Maven, Go, the operating-system packages inside an image).
- **The takeaway:** in CI you run at least the ecosystem's native tool (npm audit / pip-audit) and one cross-cutting tool (Trivy) on the image that goes to production.

| Option | npm audit | pip-audit | Trivy |
|---|---|---|---|
| Failure threshold | `--audit-level=high` | `--strict` (also fails on collection errors); any vulnerability → exit ≠ 0 | `--severity HIGH,CRITICAL --exit-code 1` |
| Production only | `--omit=dev` | audit the production file | — |
| No installation | `--package-lock-only` | `--no-deps` / `--disable-pip` (with pinned versions) | `trivy fs` reads the lockfile |
| Machine output | `--json` | `-f json`, `-f cyclonedx-json` | `--format json`, `sarif`, `cyclonedx` |
| Documented ignore | (none; use overrides or process exceptions) | `--ignore-vuln ID` | `.trivyignore`, `--ignore-unfixed` |

### 2.2 Lab: npm audit on the two FinPulse profiles

The lab has two dependency profiles: `lab/package.json` (vulnerable, with `lodash 4.17.15` and `minimist 1.2.5` intentionally pinned) and `lab/profiles/secure/package.json` (the same dependencies with the fixed versions). The script picks the profile from `BASE`: `:3000` → vulnerable, `:3001` → secure. The commands use `--package-lock-only`, so they audit the lockfile without installing anything. (The script's comments are in Romanian, as in the course repository.)

::: info 🧪 FinPulse Lab: npm audit, vulnerable vs. secure profile
```console
qa@finpulse-lab:~$ echo "profile: $PROFILE"
profile: vulnerable

qa@finpulse-lab:~$ (cd "$LAB_DIR" && npm ls lodash minimist --package-lock-only \
  2>/dev/null | tail -n +2)
├── lodash@4.17.15
└── minimist@1.2.5


qa@finpulse-lab:~$ (cd "$LAB_DIR" && npm audit --package-lock-only \
  --audit-level=high); echo "npm audit exit code: $?"
# npm audit report

lodash  <=4.17.23
Severity: high
Command Injection in lodash - https://github.com/advisories/GHSA-35jh-r3h4-6jhm
Prototype Pollution in lodash - https://github.com/advisories/GHSA-p6mc-m468-83gw
Regular Expression Denial of Service (ReDoS) in lodash -
https://github.com/advisories/GHSA-29mw-wpgm-hmr9
lodash vulnerable to Code Injection via `_.template` imports key names -
https://github.com/advisories/GHSA-r5fr-rjxr-66jc
Lodash has Prototype Pollution Vulnerability in `_.unset`, `_.omit`, and `_.pullAt`
functions - https://github.com/advisories/GHSA-xxjr-mmjv-4gpg
fix available via `npm audit fix --force`
Will install lodash@4.18.1, which is outside the stated dependency range
node_modules/lodash

minimist  1.0.0 - 1.2.5
Severity: critical
Prototype Pollution in minimist - https://github.com/advisories/GHSA-xvch-5gv4-984h
fix available via `npm audit fix --force`
Will install minimist@1.2.8, which is outside the stated dependency range
node_modules/minimist

2 vulnerabilities (1 high, 1 critical)

To address all issues, run:
  npm audit fix --force
npm audit exit code: 1

qa@finpulse-lab:~$ (cd "$LAB_DIR" && npm audit --package-lock-only --json | jq -c \
  ".metadata.vulnerabilities")
{"info":0,"low":0,"moderate":0,"high":1,"critical":1,"total":2}

qa@finpulse-lab:~$ (cd "$LAB_DIR" && npm audit --package-lock-only --json | jq -r \
  ".vulnerabilities | to_entries[] | [.key, .value.severity, .value.range] | @tsv")
lodash	high	<=4.17.23
minimist	critical	1.0.0 - 1.2.5
```

The same commands on the secure profile:

```console
qa@finpulse-lab:~$ echo "profile: $PROFILE"
profile: secure

qa@finpulse-lab:~$ (cd "$LAB_DIR" && npm ls lodash minimist --package-lock-only \
  2>/dev/null | tail -n +2)
├── lodash@4.18.1
└── minimist@1.2.8


qa@finpulse-lab:~$ (cd "$LAB_DIR" && npm audit --package-lock-only \
  --audit-level=high); echo "npm audit exit code: $?"
found 0 vulnerabilities
npm audit exit code: 0

qa@finpulse-lab:~$ (cd "$LAB_DIR" && npm audit --package-lock-only --json | jq -c \
  ".metadata.vulnerabilities")
{"info":0,"low":0,"moderate":0,"high":0,"critical":0,"total":0}

qa@finpulse-lab:~$ (cd "$LAB_DIR" && npm audit --package-lock-only --json | jq -r \
  ".vulnerabilities | to_entries[] | [.key, .value.severity, .value.range] | @tsv")
```

- **`npm ls`** shows where the two packages come from: `lodash@4.17.15` and `minimist@1.2.5` are **direct** dependencies in the vulnerable profile (`lodash@4.18.1` and `minimist@1.2.8` in the secure one). In real projects the vulnerable package is most often **transitive**, and `npm ls <package>` shows the full chain up to the direct dependency that brings it in.
- **`npm audit --audit-level=high`**, vulnerable profile: `lodash <=4.17.23` with severity **high** and **five** GHSA advisories (command injection, prototype pollution, ReDoS, code injection through `_.template`, prototype pollution in `_.unset`/`_.omit`/`_.pullAt`), plus `minimist 1.0.0 - 1.2.5` with severity **critical** (GHSA-xvch-5gv4-984h, i.e. CVE-2021-44906). The last line, `2 vulnerabilities (1 high, 1 critical)`, counts **packages**, not advisories: the five lodash advisories are reported as a single *high* vulnerability. The exit code is **1**: a CI gate would stop the build.
- **`fix available via npm audit fix --force`** and **`Will install lodash@4.18.1, which is outside the stated dependency range`**: the vulnerable profile pins exact versions (`"lodash": "4.17.15"`), so the fix falls outside the declared range and npm asks for `--force`. In a real project you do not run `--force` in CI: you change `package.json` in a PR, with the green gate as evidence (exactly the difference between the lab's two profiles).
- **Secure profile:** `found 0 vulnerabilities` and exit code **0**.
- **The JSON summary** (`.metadata.vulnerabilities`): `{"high":1,"critical":1,"total":2}` on the vulnerable profile and `"total":0` on the secure one. It is the shape you put in a dashboard or a Sign-Off report.
- **The per-package list** (`.vulnerabilities`) has the severity and the affected range of each package (`lodash high <=4.17.23`, `minimist critical 1.0.0 - 1.2.5`); on the secure profile the list is empty. The `fixAvailable` field of the full JSON says whether `npm audit fix` can repair it automatically and whether the fix falls outside the declared range or is a *major* version (which can break the API).

The lab's CI variant is the `sca-vulnerable` job in `vulnerable-demo.yml`, which saves the report as an artifact:

```text
# npm audit report

lodash  <=4.17.23
Severity: high
Command Injection in lodash - https://github.com/advisories/GHSA-35jh-r3h4-6jhm
Prototype Pollution in lodash - https://github.com/advisories/GHSA-p6mc-m468-83gw
Regular Expression Denial of Service (ReDoS) in lodash - https://github.com/advisories/GHSA-29mw-wpgm-hmr9
lodash vulnerable to Code Injection via `_.template` imports key names - https://github.com/advisories/GHSA-r5
Lodash has Prototype Pollution Vulnerability in `_.unset`, `_.omit`, and `_.pullAt` functions - https://github
fix available via `npm audit fix --force`
Will install lodash@4.18.1, which is outside the stated dependency range
node_modules/lodash

minimist  1.0.0 - 1.2.5
Severity: critical
Prototype Pollution in minimist - https://github.com/advisories/GHSA-xvch-5gv4-984h
fix available via `npm audit fix --force`
Will install minimist@1.2.8, which is outside the stated dependency range
node_modules/minimist

2 vulnerabilities (1 high, 1 critical)

To address all issues, run:
  npm audit fix --force
```

The report in the artifact (run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363) is identical to the transcript above: the same advisory database, queried on the same day. On the secure profile, the `npm-audit-secure` artifact of the blocking gate (run 48085329083) contains a single line: `found 0 vulnerabilities`.
:::

### 2.3 Lab: pip-audit on a demonstration requirements.txt

FinPulse is a Node.js application, but most QA teams also have Python projects (test frameworks, data scripts, services). The file `examples/s8/python/requirements-demo.txt` intentionally pins four old versions with published vulnerabilities. The script creates a temporary virtual environment, installs `pip-audit` and audits the file without installing its packages (`--no-deps --disable-pip`, possible because every version is pinned with `==`). The commands do not depend on the lab mode.

::: info 🧪 FinPulse Lab: pip-audit on pinned Python dependencies
```console
qa@finpulse-lab:~$ cat python/requirements-demo.txt
# QualiAdept · Session 8 · DEMO requirements with old, intentionally vulnerable
versions
# ⚖️ Do not install these versions in a real project; the file exists only so you
can audit it with pip-audit.
requests==2.19.1
urllib3==1.24.1
PyYAML==5.3
Jinja2==2.10

qa@finpulse-lab:~$ python3 -m venv /tmp/pip-audit-venv && \
  /tmp/pip-audit-venv/bin/pip install --quiet --disable-pip-version-check \
  pip-audit && /tmp/pip-audit-venv/bin/pip-audit --version
pip-audit 2.10.1

qa@finpulse-lab:~$ /tmp/pip-audit-venv/bin/pip-audit --no-deps --disable-pip -r \
  python/requirements-demo.txt --desc off; echo "pip-audit exit code: $?"
WARNING:pip_audit._cli:--no-deps is supported, but users are encouraged to fully
hash their pinned dependencies
WARNING:pip_audit._cli:Consider using a tool like `pip-compile`:
https://pip-tools.readthedocs.io/en/latest/#using-hashes
Found 51 known vulnerabilities in 4 packages
Name     Version ID              Fix Versions
-------- ------- --------------- -------------
requests 2.19.1  PYSEC-2018-28   2.20.0
requests 2.19.1  PYSEC-2018-28   2.20.0
requests 2.19.1  PYSEC-2023-74   2.31.0
requests 2.19.1  PYSEC-2023-74   2.31.0
requests 2.19.1  PYSEC-2026-1873 2.32.0
requests 2.19.1  PYSEC-2026-1872 2.32.4
requests 2.19.1  PYSEC-2026-2275 2.33.0
requests 2.19.1  PYSEC-2026-1873 2.32.0
requests 2.19.1  PYSEC-2026-1872 2.32.4
requests 2.19.1  PYSEC-2026-2275 2.33.0
urllib3  1.24.1  PYSEC-2019-133  1.24.2
urllib3  1.24.1  PYSEC-2019-132  1.24.3
urllib3  1.24.1  PYSEC-2020-148  1.25.9
urllib3  1.24.1  PYSEC-2019-133  1.24.2
urllib3  1.24.1  PYSEC-2020-148  1.25.9
urllib3  1.24.1  PYSEC-2019-132  1.24.3
urllib3  1.24.1  PYSEC-2026-1995 1.26.19,2.2.2
urllib3  1.24.1  PYSEC-2023-192  1.26.17,2.0.6
urllib3  1.24.1  PYSEC-2023-192  1.26.17,2.0.6
urllib3  1.24.1  PYSEC-2023-207  1.24.2
urllib3  1.24.1  PYSEC-2023-212  1.26.18,2.0.7
urllib3  1.24.1  PYSEC-2023-207  1.24.2
urllib3  1.24.1  PYSEC-2023-212  1.26.18,2.0.7
urllib3  1.24.1  PYSEC-2026-1999 2.5.0
urllib3  1.24.1  PYSEC-2026-1998 2.6.0
urllib3  1.24.1  PYSEC-2026-1994 2.6.0
urllib3  1.24.1  PYSEC-2026-1996 2.6.3
urllib3  1.24.1  PYSEC-2026-141  2.7.0
urllib3  1.24.1  PYSEC-2026-141  2.7.0
urllib3  1.24.1  PYSEC-2026-1999 2.5.0
urllib3  1.24.1  PYSEC-2026-1998 2.6.0
urllib3  1.24.1  PYSEC-2026-1995 1.26.19,2.2.2
urllib3  1.24.1  PYSEC-2026-1994 2.6.0
urllib3  1.24.1  PYSEC-2026-1996 2.6.3
urllib3  1.24.1  PYSEC-2026-4177 2.8.0
pyyaml   5.3     PYSEC-2020-96   5.3.1
pyyaml   5.3     PYSEC-2021-142  5.4
pyyaml   5.3     PYSEC-2021-142  5.4
pyyaml   5.3     PYSEC-2020-96   5.3.1
jinja2   2.10    PYSEC-2021-66   2.11.3
jinja2   2.10    PYSEC-2019-217  2.10.1
jinja2   2.10    PYSEC-2019-217  2.10.1
jinja2   2.10    PYSEC-2021-66   2.11.3
jinja2   2.10    PYSEC-2026-1473 3.1.3
jinja2   2.10    PYSEC-2026-1474 3.1.4
jinja2   2.10    PYSEC-2026-1475 3.1.5
jinja2   2.10    PYSEC-2026-1471 3.1.6
jinja2   2.10    PYSEC-2026-1473 3.1.3
jinja2   2.10    PYSEC-2026-1471 3.1.6
jinja2   2.10    PYSEC-2026-1474 3.1.4
jinja2   2.10    PYSEC-2026-1475 3.1.5
pip-audit exit code: 1

qa@finpulse-lab:~$ /tmp/pip-audit-venv/bin/pip-audit --no-deps --disable-pip -r \
  python/requirements-demo.txt -f json 2>/dev/null | jq -c \
  ".dependencies[] | {name, version, vulns: [.vulns[].id]}"
{"name":"requests","version":"2.19.1","vulns":["PYSEC-2018-28","PYSEC-2018-28",
"PYSEC-2023-74","PYSEC-2023-74","PYSEC-2026-1873","PYSEC-2026-1872",
"PYSEC-2026-2275","PYSEC-2026-1873","PYSEC-2026-1872","PYSEC-2026-2275"]}
{"name":"urllib3","version":"1.24.1","vulns":["PYSEC-2019-133","PYSEC-2019-132",
"PYSEC-2020-148","PYSEC-2019-133","PYSEC-2020-148","PYSEC-2019-132",
"PYSEC-2026-1995","PYSEC-2023-192","PYSEC-2023-192","PYSEC-2023-207",
"PYSEC-2023-212","PYSEC-2023-207","PYSEC-2023-212","PYSEC-2026-1999",
"PYSEC-2026-1998","PYSEC-2026-1994","PYSEC-2026-1996","PYSEC-2026-141",
"PYSEC-2026-141","PYSEC-2026-1999","PYSEC-2026-1998","PYSEC-2026-1995",
"PYSEC-2026-1994","PYSEC-2026-1996","PYSEC-2026-4177"]}
{"name":"pyyaml","version":"5.3","vulns":["PYSEC-2020-96","PYSEC-2021-142",
"PYSEC-2021-142","PYSEC-2020-96"]}
{"name":"jinja2","version":"2.10","vulns":["PYSEC-2021-66","PYSEC-2019-217",
"PYSEC-2019-217","PYSEC-2021-66","PYSEC-2026-1473","PYSEC-2026-1474",
"PYSEC-2026-1475","PYSEC-2026-1471","PYSEC-2026-1473","PYSEC-2026-1471",
"PYSEC-2026-1474","PYSEC-2026-1475"]}
```

- **The real result:** `pip-audit 2.10.1` reports `Found 51 known vulnerabilities in 4 packages` and exit code **1**. On each row: the package, the version, the advisory identifier (here all from the PyPA database, `PYSEC-…`) and the fixed version (*Fix Versions*; `1.26.19,2.2.2` means "either of the two branches").
- **Read the list before you count:** almost every identifier appears **twice** (for example `PYSEC-2018-28` for `requests`). The 51 rows actually correspond to **26 distinct identifiers**: 5 for `requests`, 13 for `urllib3`, 2 for `pyyaml`, 6 for `jinja2`. In a report or a ticket you count the distinct advisories (`jq '[.dependencies[].vulns[].id] | unique | length'`), not the rows.
- The two `WARNING` lines are not errors: `--no-deps` works, but pip-audit recommends dependencies pinned **with hashes** (`pip-compile --generate-hashes`), the equivalent of the `integrity` field in the npm lockfile (1.2).
- The JSON output, filtered with `jq`, gives the list of identifiers per dependency (with the same duplicates): you can attach it to the Sign-Off report or compare it between two builds. The script does not depend on the lab mode: the transcript in secure mode is identical.
- **The fix** is not "the latest version of everything": you choose the minimum fixed version compatible with the project (the *Fix Versions* column) and run the test suite. `pip-audit --fix` does this automatically for the current environment, but in a real project you change the dependency file and go through a PR.
:::

### 2.4 Trivy: one command for several ecosystems

Trivy is not part of the transcript runner's image, so the lab runs it through the official action in both workflows: blocking on the secure profile (`security-gates.yml`, job `trivy`) and report-only on the vulnerable profile (`vulnerable-demo.yml`). The equivalent command, if you have Trivy installed locally:

```bash
trivy fs --scanners vuln --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 lab/profiles/secure
trivy fs --scanners vuln,secret --severity MEDIUM,HIGH,CRITICAL --exit-code 0 --format table lab
```

The CI report for the vulnerable profile (artifact `sca-vulnerable`, run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363, Trivy 0.70, `--severity MEDIUM,HIGH,CRITICAL`). The start of the report, exactly as it appears:

```text
Report Summary

┌───────────────────────────────────┬──────┬─────────────────┐
│              Target               │ Type │ Vulnerabilities │
├───────────────────────────────────┼──────┼─────────────────┤
│ package-lock.json                 │ npm  │        7        │
├───────────────────────────────────┼──────┼─────────────────┤
│ profiles/secure/package-lock.json │ npm  │        0        │
└───────────────────────────────────┴──────┴─────────────────┘

package-lock.json (npm)
=======================
Total: 7 (MEDIUM: 2, HIGH: 4, CRITICAL: 1)
```

The detail table (drawn with borders, 130 columns wide, in the report; rendered here as a table with the same values):

| Library | Vulnerability | Severity | Installed | Fixed Version | Title (from the report) |
|---|---|---|---|---|---|
| lodash | CVE-2020-8203 | HIGH | 4.17.15 | 4.17.19 | prototype pollution in zipObjectDeep function |
| lodash | CVE-2021-23337 | HIGH | 4.17.15 | 4.17.21 | command injection via template |
| lodash | CVE-2026-4800 | HIGH | 4.17.15 | 4.18.0 | Arbitrary code execution via untrusted input in template imports |
| lodash | NSWG-ECO-516 | HIGH | 4.17.15 | >=4.17.19 | Allocation of Resources Without Limits or Throttling |
| lodash | CVE-2020-28500 | MEDIUM | 4.17.15 | 4.17.21 | ReDoS via the toNumber, trim and trimEnd functions |
| lodash | CVE-2025-13465 | MEDIUM | 4.17.15 | 4.17.23 | prototype pollution in _.unset and _.omit functions |
| minimist | CVE-2021-44906 | CRITICAL | 1.2.5 | 1.2.6, 0.2.4 | prototype pollution |

The blocking gate runs the same tool on `lab/profiles/secure`, with `--severity HIGH,CRITICAL --exit-code 1`; the `trivy-secure` artifact of run 48085329083 has a single target: `package-lock.json │ npm │ 0`.

- **Same lockfile, two counts:** npm audit reports **2** vulnerabilities (one per package), Trivy **7** (one per identifier: six for lodash, one for minimist). Both are correct; in your report you say what you counted.
- **The fixed version differs per row:** to close all six lodash rows you need the maximum of the *Fixed Version* column (`4.18.0`); npm proposes `4.18.1` because `4.18.0` was deprecated. `NSWG-ECO-516` is an old Node Security Working Group identifier (npm advisory 1523), not a CVE.
- Trivy scanned the whole `lab/` folder, so it also found the secure profile's lockfile (`profiles/secure/package-lock.json`, **0**): one report shows both profiles.

- **`--scanners vuln`** limits the scan to vulnerabilities; by default Trivy also looks for **secrets** in files, useful to catch a `.env` committed by mistake (S2).
- **`--ignore-unfixed`** hides vulnerabilities for which no fixed version exists yet. It is a policy choice: the gate blocks only what you can fix today, and the rest goes into the accepted-risk list of the Sign-Off.
- On a container image (`trivy image finpulse:1.0.0`), Trivy also sees the operating-system packages of the base image, which npm audit does not.

![Photo 2 — The screens of an X-ray luggage scanner at Suvarnabhumi Airport, Bangkok](/images/sessions/security-testing-owasp/photos/sec_s8_luggage.jpg)
<span class="image-caption">**Photo 2** — The screens of an X-ray luggage scanner at Suvarnabhumi Airport, Bangkok. SCA is the pipeline's luggage scanner: it does not open every suitcase, but it quickly recognises objects known to be dangerous. And like any scanner, it needs a person who decides which alarms are real. Source: User:Mattes, Wikimedia Commons, licence public domain (https://commons.wikimedia.org/wiki/File:Luggage_screening_at_VTBS.JPG).</span>

### 2.5 Triaging an SCA finding

An SCA report with 40 rows does not mean 40 bugs. For each row you answer five questions, in order:

| # | Question | Where you find the answer | Typical decision |
|---|---|---|---|
| 1 | Does the package reach production? | `npm ls`, `--omit=dev`, the final image | dev/test only → low priority |
| 2 | Is there a fixed version? | `fixAvailable`, *Fix Versions*, the advisory | yes → update in a PR; no → accepted risk with a deadline |
| 3 | Does our code reach the vulnerable function? | the advisory (affected function), code search, tests | no → lower priority, but fix it anyway |
| 4 | Does attacker input get there? | the DFD from S1, the trust boundaries | yes → the advisory's severity applies |
| 5 | What does the score say in our context? | the advisory's CVSS + our environment | recompute with environmental metrics if needed |

::: warning 🕵️ The Tester's Eye: Don't report "npm audit found 12 vulnerabilities"
A "SCA: 12 vulnerabilities" report gets ignored by the second week. Report **one cause** per ticket, with the package, the version, the advisory (CVE/GHSA), the path in the tree (`npm ls`), whether it reaches production, the fixed version and the test that proves the update does not break the application. For vulnerable FinPulse: one ticket for `minimist` (critical, fixed in `1.2.6`) and one for `lodash` (several advisories, fixed in `4.18.1`), each with the Playwright suite result after the update.
:::

::: info 🧪 Reflection exercise
Your team proposes running `npm audit --audit-level=critical` in CI, "so we don't block the build for trivia". What do you gain and what do you lose compared with `--audit-level=high`? How would you combine the CI threshold with a complete, unfiltered report that someone reviews weekly?

The real result of the gate on the final commit (run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083):

| Job | Result | Evidence (from the log or artifact) |
|---|---|---|
| `unit-sca` | ✅ | self-check + `node --test` green; npm audit: `found 0 vulnerabilities` (artifact `npm-audit-secure`) |
| `trivy` | ✅ | `package-lock.json │ npm │ 0` (artifact `trivy-secure`) |
| `playwright` | ✅ | **239 passed**, 0 failed, 0 skipped, 1 worker, ~2 minutes (artifact `playwright-secure`) |
| `zap-baseline` | ✅ | `FAIL-NEW: 0  FAIL-INPROG: 0  WARN-NEW: 0  WARN-INPROG: 0  INFO: 0  IGNORE: 6  PASS: 65` (artifact `zap-baseline-secure`) |
| `docker` | ✅ | both images built; smoke: `"mode":"vulnerable"` on :3000, `"mode":"secure"` on :3001, `/.env` → `404` on secure |
:::

## Chapter 3: Dependabot and controlled updates 🔄

::: info 🧠 Perspective
SCA tells you that you have a problem; someone also has to fix it, repeatedly, for dozens of dependencies, without breaking the application. **Dependabot** (built into GitHub) automates the mechanical part: it follows advisories and new versions and opens pull requests with the updates. For QA, every Dependabot PR is a small code change that must be tested, and the security suite of this session is exactly the safety net that makes frequent updates possible.
:::

### 3.1 Two different mechanisms: security alerts/updates and version updates

| Mechanism | What it does | Where it is configured |
|---|---|---|
| **Dependabot alerts** | flags dependencies with known advisories in the *Security* tab | repository settings (*Code security*) |
| **Dependabot security updates** | automatically opens PRs that fix an alert, at the minimum fixed version | repository settings |
| **Dependabot version updates** | opens periodic PRs for new versions, even without an advisory | the `.github/dependabot.yml` file |

The lab's `dependabot.yml` (copied verbatim from the repository):

```yaml
# Dependabot version updates (security updates are configured in the repository settings).
# The vulnerable profile (lab/package.json) pins lodash 4.17.15 and minimist 1.2.5 ON PURPOSE – they are ignored there.
version: 2
updates:
  - package-ecosystem: npm
    directory: /lab
    schedule:
      interval: weekly
    ignore:
      - dependency-name: lodash
      - dependency-name: minimist
      # @noble/hashes 2.x is a breaking (ESM-only) major – the lab uses the 1.x CommonJS API.
      # Observed in CI (8 Dec 2026): the Dependabot PR to 2.4.0 failed the security gate. Majors are migrated by hand.
      - dependency-name: '@noble/hashes'
        update-types: ['version-update:semver-major']
    labels: [dependencies, lab-vulnerable-profile]
  - package-ecosystem: npm
    directory: /lab/profiles/secure
    schedule:
      interval: weekly
    ignore:
      - dependency-name: '@noble/hashes'
        update-types: ['version-update:semver-major']
    labels: [dependencies, lab-secure-profile]
  - package-ecosystem: npm
    directory: /security-tests
    schedule:
      interval: weekly
    groups:
      playwright:
        patterns: ['@playwright/*', 'typescript', '@types/node']
  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: weekly
```

![Fig. 5 — The flow of a Dependabot update, from advisory to merge](/images/sessions/security-testing-owasp/sec_s8_en/fig05_dependabot_flow.png)
<span class="image-caption">**Fig. 5** — The flow of a Dependabot update, from advisory to merge:</span>

- **`version: 2`** and the **`updates`** list are mandatory; each entry has `package-ecosystem` (`npm`, `pip`, `docker`, `github-actions`…), `directory` (where the manifest lives) and `schedule.interval` (`daily`, `weekly`, `monthly`…).
- The lab has **four** entries: the vulnerable profile (`/lab`), the secure profile (`/lab/profiles/secure`), the test suite (`/security-tests`, with Playwright, TypeScript and `@types/node` **grouped** into a single PR) and the GitHub actions (`github-actions`), so that pinned SHAs also get updates.
- **`ignore`** on `lodash` and `minimist` in the vulnerable profile: the old versions are intentional. In real projects every `ignore` needs a written reason and a deadline, exactly like an accepted risk in the Sign-Off.
- **`ignore` with `update-types`** on `@noble/hashes`: a real story from the lab. On 8 December 2026 Dependabot opened a PR raising `@noble/hashes` to `2.4.0`, a *major* version that drops the CommonJS API the lab uses; the `security-gates.yml` gate failed on the PR, so the update did **not** reach `main`. The answer was not "disable the gate" but a narrow rule (only `version-update:semver-major`, with the reason in a comment) and manual migration of major versions. Minor and security updates keep coming automatically.
- **The takeaway:** a Dependabot PR goes through the same CI gate as any other PR (Chapter 5). If the gate is green and the diff makes sense, the merge can be quick; if it is red, you caught a regression before production.

### 3.2 What you check in an update PR

1. **Release notes and changelog:** is it a security fix, a *major* version (possibly with API changes), an abandoned package or one taken over by a new maintainer (Bonus: event-stream)?
2. **The lockfile diff:** does only the expected package change, or do new, unknown transitive dependencies appear? A new package with a name similar to a known one (*typosquatting*) is a red flag.
3. **Install scripts:** does the new package have a `postinstall`? In CI the lab installs with `npm ci --ignore-scripts`, so install scripts do not run.
4. **The CI gate:** npm audit, Trivy, the Playwright `secure` suite and ZAP baseline must be green.
5. **The finding's regression test:** if the update fixes an advisory you reported, the associated test must exist and pass.

::: warning 🕵️ The Tester's Eye: Measure time, not just counts
Ask the team for two monthly figures: **how many Dependabot security PRs have been open for more than 14 days** and **the median time from opening to merge**. A project with zero alerts but three-month-old security PRs does not have a tooling problem, it has a process problem. The figures go straight into the "Automated evidence" section of the Sign-Off.
:::

## Chapter 4: Pipeline and delivered-code integrity (A08) 🔏

::: info 🧠 Perspective
**A08:2021 Software and Data Integrity Failures** (kept as **A08:2025**) is about the assumption that code or data was not modified on the way: an update, a dependency, a script loaded from a CDN, a build artefact, a CI action. Unlike A06, there is not necessarily a known vulnerability here: there is a **trust channel** that can be hijacked. For the tester, the question is: "if someone replaces this component with a malicious one, does anyone notice before it runs?".
:::

### 4.1 Case study: the `trivy-action` tags, March 2026

On 19 March 2026, an attacker used compromised credentials of the Trivy project to publish a malicious binary release (`v0.69.4`) and to **force-push 76 of the 77 tags** of the `aquasecurity/trivy-action` action, plus all 7 tags of `aquasecurity/setup-trivy`, to commits containing an *infostealer* (advisory GHSA-69fq-xp46-6x23, **CVE-2026-33634**). The malicious code ran before the legitimate scan and searched the runner for secrets (process memory, SSH keys, cloud credentials, Kubernetes tokens, `.env` files), which it sent to the attacker's infrastructure. The exposure window for the action was about 12 hours.

![Fig. 6 — Mutable tag vs. pinned SHA: why `@v0.34.2` ran the attacker's code and `@<sha>` did not](/images/sessions/security-testing-owasp/sec_s8_en/fig06_tag_vs_sha.png)
<span class="image-caption">**Fig. 6** — Mutable tag vs. pinned SHA: why `@v0.34.2` ran the attacker's code and `@<sha>` did not:</span>

- A Git **tag** (`v0.34.2`) is a label that anyone with write access to the repository can move to another commit (*force-push*). A workflow with `uses: aquasecurity/trivy-action@v0.34.2` runs whatever the tag points to **at that moment**.
- A **full SHA** (40 hex characters) identifies a single, immutable commit. A workflow pinned to a safe SHA was not affected by the moved tags (with the nuance in the advisory for very old commits, which in turn downloaded `setup-trivy` by tag).
- The advisory lists as safe, among others, the action's `0.35.0` tag (protected by GitHub's *immutable releases* feature, enabled before it was published) and pinning to safe SHAs.
- **The takeaway:** third-party actions are pinned to a full SHA, with the version in a comment (`@ed142f… # v0.36.0`), and Dependabot (`package-ecosystem: github-actions`) proposes updates as reviewable PRs. That is exactly what the lab's workflows look like.

> 💡 Did you know? The irony of the incident is that the compromised tool was a **security scanner**, run precisely in the most security-conscious pipelines. A scanner usually has access to all the code and, often, to the pipeline's secrets: it is one of the most privileged "users" in CI. The very first comment in the lab's `security-gates.yml` refers to this incident.

### 4.2 The integrity controls you check in any pipeline

The header of the lab's security workflow:

```yaml
# Security gates – BLOCKING. Everything here runs against FinPulse in SECURE mode and must be green.
#  1. unit tests + "no child_process" self-check + npm audit (secure dependency profile)
#  2. Trivy filesystem scan (secure profile lockfile) – HIGH/CRITICAL fail the build
#  3. Playwright security regression suite vs SECURE mode
#  4. OWASP ZAP baseline (passive) scan vs SECURE mode, rules in .zap/rules.tsv
#  5. Docker images build + smoke test (both profiles)
# Third-party actions are pinned to full commit SHAs (lesson of the March 2026 trivy-action tag hijack, CVE-2026-33634).
name: security-gates

on:
  push:
    branches: [main]
    paths-ignore: ['examples/**', 'docs/**', '**/*.md']
  pull_request:
  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: security-gates-${{ github.ref }}
  cancel-in-progress: true
```

| Control | What you check | In FinPulse |
|---|---|---|
| Actions pinned by SHA | no `uses: …@v1` / `@main` for third-party actions | every action has a SHA + a comment with the version |
| Least privilege | `permissions: contents: read` at workflow level; extra rights only per job | `contents: read` globally |
| No persisted credentials | `actions/checkout` with `persist-credentials: false` | present in every job |
| Reproducible install | `npm ci` (exact lockfile), `--ignore-scripts` where possible | `npm ci --ignore-scripts --no-audit --no-fund` |
| Package integrity | `npm audit signatures` checks registry signatures and provenance attestations | recommended as an extra step |
| Safe triggers | beware of `pull_request_target` and PR inputs used in `run:` | only `push`, `pull_request`, `workflow_dispatch` |
| Secrets | secrets do not appear in logs and are not available to fork PRs | the lab uses no secrets |

### 4.3 Lab: the scripts loaded by pages, and SRI

In the browser, integrity is checked through **Subresource Integrity (SRI)**: the `integrity="sha384-…"` attribute on `<script>` or `<link>` tells the browser to refuse the resource if the hash does not match. It is exactly the control that would have limited the polyfill.io and British Airways incidents in the Bonus chapter, for scripts on third-party domains. FinPulse loads no third-party resources, and the lab shows how you check that:

::: info 🧪 FinPulse Lab: scripts, nonce and SRI, vulnerable vs. secure
```console
qa@finpulse-lab:~$ curl -s "http://localhost:3000/login" | grep -oE \
  "<script[^>]*>|<link[^>]*>"
<link rel="stylesheet" href="/static/app.css">
<script nonce="JkLUMOsy+lQMVXiS56I4oA==">

qa@finpulse-lab:~$ curl -s -o /dev/null -D - "http://localhost:3000/login" | grep \
  -i "^content-security-policy" | tr -d "\r" | cut -c1-140

qa@finpulse-lab:~$ curl -s "http://localhost:3000/login" | grep -c "integrity=" ; \
  echo "(external scripts with SRI: 0 – FinPulse loads no third-party resources)"
0
(external scripts with SRI: 0 – FinPulse loads no third-party resources)
```

The same requests in secure mode:

```console
qa@finpulse-lab:~$ curl -s "http://localhost:3001/login" | grep -oE \
  "<script[^>]*>|<link[^>]*>"
<link rel="stylesheet" href="/static/app.css">
<script nonce="UDud+IiUcJW+7rkUY6y9JA==">

qa@finpulse-lab:~$ curl -s -o /dev/null -D - "http://localhost:3001/login" | grep \
  -i "^content-security-policy" | tr -d "\r" | cut -c1-140
Content-Security-Policy: default-src 'self'; script-src 'self'
'nonce-wyanXBXY/MqBlUNAseGywg=='; object-src 'none'; base-uri 'self'; frame-a

qa@finpulse-lab:~$ curl -s "http://localhost:3001/login" | grep -c "integrity=" ; \
  echo "(external scripts with SRI: 0 – FinPulse loads no third-party resources)"
0
(external scripts with SRI: 0 – FinPulse loads no third-party resources)
```

- **Scripts and styles:** in both modes the login page has a single inline `<script nonce="…">` and a local stylesheet (`/static/app.css`); no resource from another domain, so `grep -c "integrity="` gives `0`, and that is correct. For a local resource SRI is not needed: if the attacker can modify the server's files, they can modify the page too.
- **A nonce without a CSP protects nothing:** in vulnerable mode the script also carries a `nonce` attribute, but the command looking for the `Content-Security-Policy` header prints nothing (the empty line in the transcript). The browser runs any script, with or without a nonce.
- **CSP:** in secure mode the policy (cut at 140 characters by `cut`) starts with `default-src 'self'; script-src 'self' 'nonce-…'; object-src 'none'; base-uri 'self'; frame-a…` (`frame-ancestors`, S6), so an injected script or one loaded from a foreign domain does not run. The nonce in the HTML (`UDud+…`) and the one in the header (`wyanXB…`) **differ**: the script makes two separate requests and every response gets a new nonce (S2). The values differ on every run.
- **What you do on a real application:** list every `<script src>` and `<link href>` to other domains (DevTools → Network, filtered on *3rd-party*), check that each one has `integrity` + `crossorigin="anonymous"`, that an **exact version** is pinned (a `latest`-style URL cannot have a stable SRI) and that the CSP allows only the domains needed.
:::

![Photo 3 — A tamper-evident seal on a bottle of capsules](/images/sessions/security-testing-owasp/photos/sec_s8_seal.jpg)
<span class="image-caption">**Photo 3** — A tamper-evident seal on a bottle of capsules. It does not stop anyone from opening the bottle, but it shows at once whether it has been opened. Lockfile hashes, the SHAs of pinned actions and the `integrity` attribute for scripts play exactly the same role in the software chain. Source: Rlsheehan, Wikimedia Commons, licence CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Tamper_evident_seal_on_OTC_pharmaceutical.jpg).</span>

## Chapter 5: The security gate in GitHub Actions 🚦

::: info 🧠 Perspective
In the Linux course you ran scripts in CI and learned that a non-zero exit code stops the pipeline. A **security gate** is exactly that: a set of CI jobs that must be green before a PR can be merged or a release can ship. Its power comes from two properties: it runs **on every change** and it is **blocking**. Its weakness appears when it becomes noisy: the team works around it, and the gate no longer stops anything.
:::

### 5.1 The structure of the FinPulse gate

![Fig. 7 — The lab's security gate: the jobs in security-gates.yml and the dependencies between them](/images/sessions/security-testing-owasp/sec_s8_en/fig07_ci_gate_pipeline.png)
<span class="image-caption">**Fig. 7** — The lab's security gate: the jobs in security-gates.yml and the dependencies between them:</span>

- **`unit-sca`** (first): the lab's unit tests, the check that there is no `child_process` in `lab/src`, and **npm audit `--audit-level=high`** on the secure profile; the report is published in the *job summary* and as an artifact (`npm-audit-secure`), and the step exits with npm audit's real exit code (`exit $rc`).
- **`trivy`** (in parallel): the HIGH/CRITICAL vulnerability scan on the secure profile, with `exit-code: '1'`; the table report becomes the `trivy-secure` artifact.
- After `unit-sca`, in parallel: **`playwright`** (the full S1–S8 suite, `secure` project), **`zap-baseline`** (passive scan, rules in `.zap/rules.tsv`) and **`docker`** (building the images and a smoke test on both modes).
- **The takeaway:** each job checks a different class of problems (components, functional security regressions, HTTP configuration, build). A single red job means a closed gate.

The first job, with the SCA steps:

```yaml
  unit-sca:
    name: Unit tests + npm audit (secure profile)
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: '22'
      - name: Use the SECURE dependency profile
        working-directory: lab
        run: cp profiles/secure/package.json profiles/secure/package-lock.json .
      - name: npm ci
        working-directory: lab
        run: npm ci --ignore-scripts --no-audit --no-fund
      - name: Self-check (modules load, no child_process anywhere in lab/src)
        working-directory: lab
        run: npm run selfcheck
      - name: Unit tests (simulated shell, sanitiser, query matcher, SSRF resolver)
        working-directory: lab
        run: npm run test:unit
      - name: npm audit – fail on high/critical
        working-directory: lab
        run: |
          set +e
          npm audit --audit-level=high > npm-audit-secure.txt; rc=$?
          npm audit --json > npm-audit-secure.json
          cat npm-audit-secure.txt
          { echo '## npm audit – secure profile'; echo '```'; cat npm-audit-secure.txt; echo '```'; } >> "$GITHUB_STEP_SUMMARY"
          exit $rc
      - uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        if: always()
        with:
          name: npm-audit-secure
          path: |
            lab/npm-audit-secure.txt
            lab/npm-audit-secure.json
          retention-days: 30
```

The Trivy job, with the action pinned by SHA:

```yaml
  trivy:
    name: Trivy fs (secure profile)
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Trivy filesystem scan
        uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          scan-type: fs
          scan-ref: lab/profiles/secure
          scanners: vuln
          severity: HIGH,CRITICAL
          ignore-unfixed: true
          exit-code: '1'
          format: table
          output: trivy-secure.txt
      - name: Trivy report → log + summary
        if: always()
        run: |
          cat trivy-secure.txt || true
          { echo '## Trivy fs – lab/profiles/secure'; echo '```'; cat trivy-secure.txt; echo '```'; } >> "$GITHUB_STEP_SUMMARY" || true
      - uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        if: always()
        with:
          name: trivy-secure
          path: trivy-secure.txt
          retention-days: 30
```

### 5.2 Blocking vs. demonstration: two workflows with different roles

![Fig. 8 — The same toolset, two workflows: the blocking gate on SECURE and the demonstration on VULNERABLE](/images/sessions/security-testing-owasp/sec_s8_en/fig08_blocking_vs_demo.png)
<span class="image-caption">**Fig. 8** — The same toolset, two workflows: the blocking gate on SECURE and the demonstration on VULNERABLE:</span>

- **`security-gates.yml`** runs everything against **secure** mode and must be green. It is the real gate.
- **`vulnerable-demo.yml`** runs the same tools against **vulnerable** mode and **does not block**: it proves the tools really find the problems. In run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363: npm audit reports `2 vulnerabilities (1 high, 1 critical)`, Trivy 7 CVEs, the Playwright suite has **180** expected failures (`knownVulnerability()`), 56 passed tests (the positive controls and the tests with no vulnerability in vulnerable mode), 3 intentionally skipped and **0** unexpected results, and ZAP reports 19 alert types (3 Medium, 7 Low, 9 Informational).
- Without the second workflow, a green gate proves nothing: it may also be green because the tests no longer check anything. It is the "positive test and negative test" rule from S7, at pipeline scale.
- **The takeaway:** in real projects you do not have a vulnerable version of the application, but you have the equivalent: mutation tests, a branch with a deliberately introduced bug, or a periodic check that the gate fails when it should.

The npm audit step of the demonstration workflow, which does **not** fail and publishes the report in the *job summary*:

```yaml
      - name: npm audit (vulnerable profile)
        working-directory: lab
        run: |
          set +e
          npm audit --package-lock-only --audit-level=high > "$RUNNER_TEMP/npm-audit.txt"
          echo "npm audit exit code: $?"
          npm audit --package-lock-only --json > "$RUNNER_TEMP/npm-audit.json"
          cat "$RUNNER_TEMP/npm-audit.txt"
          { echo '## npm audit – vulnerable profile'; echo '```'; cat "$RUNNER_TEMP/npm-audit.txt"; echo '```'; } >> "$GITHUB_STEP_SUMMARY"
      - name: The intended findings are present (lodash + minimist)
        run: |
          grep -q 'lodash' "$RUNNER_TEMP/npm-audit.txt"
          grep -q 'minimist' "$RUNNER_TEMP/npm-audit.txt"
```

> 💡 Did you know? The difference between a real gate and a decorative one can be four characters: `npm audit --audit-level=high || true` runs the audit, prints the report and **ignores** the exit code. The pipeline stays green whatever it finds. Challenge `sec-s8-4` (10.10) asks you to find exactly that line. The lab's demonstration workflow gets the same effect explicitly, with `set +e` and a comment, and then checks separately that the expected findings exist (`grep -q 'lodash'`). The blocking gate also uses `set +e`, so it can save the report as an artifact, but it ends with `exit $rc`, i.e. exactly npm audit's exit code.

### 5.3 Lab: the gate, in curl form

The `s8_03_gate_smoke.sh` script reproduces, with `curl`, three checks from the Playwright suite `s8/security-gate.spec.ts`: the security headers on the main pages, the RBAC matrix on an administration route and the absence of 5xx errors with stack traces on invalid input.

::: info 🧪 FinPulse Lab: the gate smoke test, vulnerable vs. secure
```console
qa@finpulse-lab:~$ for p in / /login /dashboard /settings/delete-account; do \
  printf "%-26s %s\n" "$p" \
  "$(curl -s -o /dev/null -D - "http://localhost:3000$p" | grep -ioE "^(content-security-policy|x-frame-options|x-content-type-options|x-powered-by)" | tr "A-Z" "a-z" | paste -sd "," -)"; \
  done
/                          x-powered-by
/login                     x-powered-by
/dashboard                 x-powered-by
/settings/delete-account   x-powered-by

qa@finpulse-lab:~$ VERA=$(login vera@alpha.finpulse.test 'Viewer#2026'); \
  ADMIN=$(login admin@alpha.finpulse.test 'Admin#2026')

qa@finpulse-lab:~$ for who in anon VERA ADMIN; do h=""; [ "$who" != anon ] && \
  h="Authorization: Bearer ${!who}"; printf "%-7s GET /api/v1/admin/users → " \
  "$who"; curl -s -o /dev/null -w "%{http_code}\n" \
  "http://localhost:3000/api/v1/admin/users" ${h:+-H "$h"}; done
anon    GET /api/v1/admin/users → 401
VERA    GET /api/v1/admin/users → 200
ADMIN   GET /api/v1/admin/users → 200

qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -o /tmp/r.json -w "HTTP %{http_code}  " \
  "http://localhost:3000/api/v1/reports/abc" -H "Authorization: Bearer $TOKEN"; \
  head -c 100 /tmp/r.json; echo
HTTP 500  {"error":"internal_error","message":"invalid input syntax for type
integer: \"abc\"","stack":"Error:

qa@finpulse-lab:~$ curl -s -o /tmp/r.json -w "HTTP %{http_code}  " -X POST \
  "http://localhost:3000/api/v1/auth/login" -H "Content-Type: application/json" -d \
  '{"email":'; head -c 100 /tmp/r.json; echo
HTTP 400  {"error":"bad_request","message":"Unexpected end of JSON input",
"stack":"SyntaxError: Unexpected end
```

The same requests in secure mode:

```console
qa@finpulse-lab:~$ for p in / /login /dashboard /settings/delete-account; do \
  printf "%-26s %s\n" "$p" \
  "$(curl -s -o /dev/null -D - "http://localhost:3001$p" | grep -ioE "^(content-security-policy|x-frame-options|x-content-type-options|x-powered-by)" | tr "A-Z" "a-z" | paste -sd "," -)"; \
  done
/                          content-security-policy,x-frame-options,
x-content-type-options
/login                     content-security-policy,x-frame-options,
x-content-type-options
/dashboard                 content-security-policy,x-frame-options,
x-content-type-options
/settings/delete-account   content-security-policy,x-frame-options,
x-content-type-options

qa@finpulse-lab:~$ VERA=$(login vera@alpha.finpulse.test 'Viewer#2026'); \
  ADMIN=$(login admin@alpha.finpulse.test 'Admin#2026')

qa@finpulse-lab:~$ for who in anon VERA ADMIN; do h=""; [ "$who" != anon ] && \
  h="Authorization: Bearer ${!who}"; printf "%-7s GET /api/v1/admin/users → " \
  "$who"; curl -s -o /dev/null -w "%{http_code}\n" \
  "http://localhost:3001/api/v1/admin/users" ${h:+-H "$h"}; done
anon    GET /api/v1/admin/users → 401
VERA    GET /api/v1/admin/users → 403
ADMIN   GET /api/v1/admin/users → 200

qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -o /tmp/r.json -w "HTTP %{http_code}  " \
  "http://localhost:3001/api/v1/reports/abc" -H "Authorization: Bearer $TOKEN"; \
  head -c 100 /tmp/r.json; echo
HTTP 400  {"error":"bad_request","message":"Invalid report id"}

qa@finpulse-lab:~$ curl -s -o /tmp/r.json -w "HTTP %{http_code}  " -X POST \
  "http://localhost:3001/api/v1/auth/login" -H "Content-Type: application/json" -d \
  '{"email":'; head -c 100 /tmp/r.json; echo
HTTP 400  {"error":"bad_request","message":"Malformed JSON body"}
```

- **The headers:** in vulnerable mode each page has only `x-powered-by`; in secure mode each has `content-security-policy`, `x-frame-options`, `x-content-type-options` and no longer has `x-powered-by` (S2).
- **The RBAC matrix** on `GET /api/v1/admin/users`: anonymous → `401` in both modes; Vera (viewer) → `200` in vulnerable mode (BFLA, S4) and `403` in secure mode; the administrator → `200` in both. The last line is the positive test: the fix did not block legitimate access.
- **Invalid input:** in vulnerable mode `GET /reports/abc` answers `500` with the database's internal message (`invalid input syntax for type integer: "abc"`) and a `stack` field. The broken JSON at login gets a correct status, `400`, but the body still contains `"stack":"SyntaxError: Unexpected end…"`: a correct status code does not mean a safe response. In secure mode: `400 Invalid report id` and `400 Malformed JSON body`, with no internal details (S2, A10:2025).
:::

![Photo 4 — A barrier on a forest road in Arinsal, Andorra](/images/sessions/security-testing-owasp/photos/sec_s8_barrier.jpg)
<span class="image-caption">**Photo 4** — A barrier on a forest road in Arinsal, Andorra. A security gate is useful only when it is down: a barrier permanently raised "so it doesn't get in the way of traffic" is mere decoration. Source: Андрей Романенко, Wikimedia Commons, licence CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:A_boom_barrier_in_Arinsal.jpg).</span>

### 5.4 How to keep the gate useful: noise, exceptions, time

| Problem | Symptom | Recommended practice |
|---|---|---|
| Too many alerts | the team adds `\|\| true` or disables the job | a clear threshold (`high`), a separate full report, weekly triage |
| ZAP false positives | the same alert on every run | an `IGNORE` rule in `.zap/rules.tsv`, **with the reason in a comment** |
| Advisory without a fix | build blocked for days | `--ignore-unfixed` for Trivy + an accepted risk with a deadline in the Sign-Off |
| Slow gate | developers avoid it | parallel jobs, `concurrency` with `cancel-in-progress`, a timeout per job |
| Unstable (*flaky*) test | "just run it again" | fix it or remove it from the gate the same day; a flaky test teaches the team to ignore red |
| Undocumented exceptions | `ignore` without explanation | every exception has an owner, a reason and an expiry date |

::: warning 🐞 QualiAdept Vulnerability Report
**FP-SEC-801 – The `lab/package.json` dependency profile includes `minimist 1.2.5` and `lodash 4.17.15`, with published prototype-pollution advisories; the SCA gate would block the release**

| Field | Value |
|---|---|
| Classification | OWASP A06:2021 Vulnerable and Outdated Components / A03:2025 Software Supply Chain Failures · CWE-1395 Dependency on Vulnerable Third-Party Component · CWE-1321 (prototype pollution, in the advisories) · ASVS 5.0 V15 |
| Severity | **5.3 Medium** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:N/VI:L/VA:N/SC:N/SI:N/SA:N` (in the FinPulse context; see the note) |
| Proposed priority | P2 – fix available, no exploitation demonstrated in the application; blocking for release through the gate policy |
| Environment | the lab repository, profile `lab/package.json`, `npm audit --package-lock-only` (Node.js 22, npm 10+) |
| Source | transcript `s8_01_npm_audit` (vulnerable), artifact `sca-vulnerable` from `vulnerable-demo.yml` |

**Steps to reproduce:**

1. `cd lab && npm audit --package-lock-only --audit-level=high` → the report lists `minimist` and `lodash`; the exit code is non-zero.
2. `npm ls lodash minimist --package-lock-only` → both are direct dependencies.
3. Code search: `lodash` is used in `lab/src` (for example `_.pick` in `routes/api.js`, `_.cloneDeep` in `store.js`); `minimist` is used only in `lab/src/config.js`, for the command-line arguments (`--mode`, `--port`), not for HTTP input.

**Expected result:** `npm audit --audit-level=high` → `found 0 vulnerabilities`, exit code 0 (as in `lab/profiles/secure`).

**Actual result:** `lodash <=4.17.23` → **high** (five GHSA advisories, including GHSA-p6mc-m468-83gw / CVE-2020-8203 and GHSA-35jh-r3h4-6jhm / CVE-2021-23337), `minimist 1.0.0 - 1.2.5` → **critical** (GHSA-xvch-5gv4-984h / CVE-2021-44906); `2 vulnerabilities (1 high, 1 critical)`, exit code `1`. Trivy, on the same lockfile: `Total: 7 (MEDIUM: 2, HIGH: 4, CRITICAL: 1)`. Evidence: the `s8_01_npm_audit` transcript (vulnerable) and the `sca-vulnerable` artifact of run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363.

**Impact:** in FinPulse, the code uses only `_.pick` (with a fixed list of fields) and `_.cloneDeep` (on the seed data), not `_.template`, `_.unset` or `_.zipObjectDeep`; the functions named in the advisories receive no attacker-controlled structures, so the demonstrated impact is limited (`VI:L`). The real risk is the chain risk: any new code that uses an affected function inherits the vulnerability, and the advisory's (higher) score applies immediately.

**Recommended fix:** update to `lodash ^4.18.1` and `minimist ^1.2.8` (the secure profile), run the full gate, remove the `minimist` dependency if it is not needed. For the intentionally vulnerable profile: a documented exception (`ignore` in Dependabot) with the reason "lab profile".

**Retest:** `npm run audit:secure` → `found 0 vulnerabilities`, exit code 0; the `security-gates.yml` gate green on commit `175f143` (run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083: npm audit 0, Trivy 0) → **fixed (verified on the secure profile)**; the vulnerable profile intentionally stays unchanged (accepted risk for the lab).
:::

> 💡 Did you know? The CVSS score published in an advisory is computed for the **worst case**, without knowing your application (minimist has a Critical advisory). In your report you can and should justify a different vector for your context, but you note both values: "advisory: Critical; in FinPulse: 5.3 Medium, because…". Whoever reads the report must see that the difference is an analysis, not an excuse.

## Chapter 6: OWASP ZAP baseline: passive scanning in CI 🔎

::: info 🧠 Perspective
In Session 2 you audited the headers with `curl` and a 30-line script. **OWASP ZAP** does the same thing at scale: a *spider* discovers the application's pages, and passive rules analyse every response (missing headers, cookies without attributes, information leaked in content, versions in headers). The **baseline scan** is the safest mode: it sends no attacks, it only browses and observes, so it fits perfectly into a CI gate. It does not replace your tests: it complements them on the HTTP-configuration side, on every page, on every build.
:::

### 6.1 How the baseline works

![Fig. 9 — ZAP baseline: spider, passive rules, the rules file and the exit code](/images/sessions/security-testing-owasp/sec_s8_en/fig09_zap_baseline_flow.png)
<span class="image-caption">**Fig. 9** — ZAP baseline: spider, passive rules, the rules file and the exit code:</span>

- The `zap-baseline.py` script (in the official Docker image `ghcr.io/zaproxy/zaproxy:stable`) starts ZAP, runs the spider against the target `-t` (1 minute by default, `-m`) and waits for the passive scan to finish.
- Each passive rule produces `PASS`, `WARN` or `FAIL`. By default every alert is a `WARN`; a configuration file (`-c` locally or `rules_file_name` in the GitHub action) turns a rule into `IGNORE`, `INFO` or `FAIL`. The `-a` option also includes the *alpha* passive rules.
- **The exit code:** `0` = success, `1` = at least one `FAIL`, `2` = at least one `WARN` and no `FAIL`, `3` = any other failure. The `-I` option makes warnings no longer count as failure.
- **The takeaway:** in the `zaproxy/action-baseline` action, `fail_action: true` turns any remaining alert (after the rules) into a red job. The quality of the gate depends on the rules file: what you ignore, why, and for how long.

### 6.2 The lab's configuration

The job in `security-gates.yml` (blocking, against secure mode):

```yaml
  zap-baseline:
    name: OWASP ZAP baseline vs SECURE
    needs: unit-sca
    runs-on: ubuntu-latest
    timeout-minutes: 20
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: '22'
      - name: Install the lab with the SECURE dependency profile
        working-directory: lab
        run: |
          cp profiles/secure/package.json profiles/secure/package-lock.json .
          npm ci --ignore-scripts --no-audit --no-fund
      - name: Start FinPulse (secure) on :3001
        working-directory: lab
        run: |
          nohup node src/server.js --mode secure --port 3001 > "$RUNNER_TEMP/finpulse-secure.log" 2>&1 &
          for i in $(seq 1 60); do curl -sf http://localhost:3001/__lab/info && exit 0; sleep 1; done
          cat "$RUNNER_TEMP/finpulse-secure.log"; exit 1
      - name: ZAP baseline scan
        uses: zaproxy/action-baseline@de8ad967d3548d44ef623df22cf95c3b0baf8b25 # v0.15.0
        with:
          target: http://localhost:3001/
          rules_file_name: .zap/rules.tsv
          cmd_options: '-a'
          fail_action: true
          allow_issue_writing: false
          artifact_name: zap-baseline-secure
```

The rules file `.zap/rules.tsv` (rule ID, action, name in parentheses, separated by tabs):

```text
10049	IGNORE	(Storable and Cacheable Content / Non-Storable Content – informational)
10027	IGNORE	(Information Disclosure - Suspicious Comments – inline lab scripts)
10109	IGNORE	(Modern Web Application – informational)
10104	IGNORE	(User Agent Fuzzer – informational)
10111	IGNORE	(Authentication Request Identified – informational)
10112	IGNORE	(Session Management Response Identified – informational)
10015	IGNORE	(Re-examine Cache-control Directives – informational)
90004	IGNORE	(Insufficient Site Isolation Against Spectre – COEP/CORP not required for the lab)
90005	IGNORE	(Sec-Fetch-* request headers missing – the rule inspects ZAP's own spider requests, not a FinPulse response)
10031	IGNORE	(User Controllable HTML Element Attribute – /search?q is reflected HTML-encoded in secure mode; verified by tests/s6 reflected-XSS specs)
```

- The file has **10** entries, each with its reason written in parentheses. All of them are **informational** rules or rules that do not fit a local lab (for example Spectre site isolation, 90004). No real security rule (CSP, anti-framing, `nosniff`, cookies, anti-CSRF) is ignored. Rule **10202** (Absence of Anti-CSRF Tokens) was in the file until lab v3 and was **removed** once the defect was fixed (the full story in 6.5).
- On the final gate run only **6** of these rules fired, and the report counts them as `IGNORE: 6`. The log line and the justification of each:

| Log line (run 48085329083) | Why it is ignored |
|---|---|
| `IGNORE: User Controllable HTML Element Attribute (Potential XSS) [10031] x 1` | `/search?q` is reflected **HTML-encoded** in secure mode; the S6 XSS tests check exactly that |
| `IGNORE: Non-Storable Content [10049] x 5` | informational: it describes the caching policy, not a vulnerability (caching of sensitive responses is tested by `tests/s2/mission-cache-control.spec.ts`) |
| `IGNORE: Authentication Request Identified [10111] x 1` | informational: ZAP recognised the login form |
| `IGNORE: Session Management Response Identified [10112] x 3` | informational: ZAP recognised session cookies; since v4 the new `fp_csrf` cookie triggers it too |
| `IGNORE: Cross-Origin-Embedder-Policy Header Missing or Invalid [90004] x 10` | cross-origin isolation (COEP/CORP) is not needed for the lab |
| `IGNORE: Sec-Fetch-Dest Header is Missing [90005] x 8` | the rule inspects the ZAP spider's **requests**, not a FinPulse response |

- The other four entries did not fire on this run: 10015, 10027 and 10109 appear as `PASS` in the same log, and 10104 (User Agent Fuzzer) is an **active** rule that the baseline never runs. You keep them because a rules file is a policy, not a snapshot of one run: what you ignore and why must be written down before the alert appears.
- `allow_issue_writing: false`: the action does not create GitHub issues automatically. In a real project you may leave the option on, but then the issues need an owner.
- Vulnerable mode is scanned by `vulnerable-demo.yml` with `fail_action: false` and **no** rules file: the report must contain the alerts you found manually in S2 and S6, including the ones the gate ignores.

### 6.3 Running it locally, on your laptop

```bash
# ZAP baseline against secure FinPulse, from your laptop (Docker Desktop); the HTML report lands in the current folder
docker run --rm -v "$(pwd)":/zap/wrk/:rw -t ghcr.io/zaproxy/zaproxy:stable \
  zap-baseline.py -t http://host.docker.internal:3001 -c rules.tsv -a -r zap-secure.html
# on Linux, with the lab on the same host: --network host and -t http://localhost:3001
```

- `host.docker.internal` is the name through which a Docker Desktop container (Windows, macOS) reaches the laptop. On Linux you use `--network host`.
- The files (`-c rules.tsv`, `-r zap-secure.html`) are read and written in `/zap/wrk`, which is why you mount the current folder there.
- Run it **once** against vulnerable (`:3000`) and secure (`:3001`) and compare the reports: the difference is the list of configuration problems that were fixed.

The baseline report for vulnerable mode, from the CI artifact `zap-baseline-vulnerable` (run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363, `report_md.md`). The summary, exactly as it appears:

```text
## Summary of Alerts

| Risk Level | Number of Alerts |
| --- | --- |
| High | 0 |
| Medium | 3 |
| Low | 7 |
| Informational | 9 |
```

The list of the 19 alert types (the *Name*, *Risk Level* and *Number of Instances* columns of the report; the rule ID comes from each alert's link):

| Alert (ID) | Risk | Instances |
|---|---|---|
| Absence of Anti-CSRF Tokens (10202) | Medium | 3 |
| Content Security Policy (CSP) Header Not Set (10038) | Medium | Systemic |
| Missing Anti-clickjacking Header (10020) | Medium | Systemic |
| Cross-Origin-Embedder-Policy / -Opener-Policy / -Resource-Policy Header Missing or Invalid (90004) | Low | 3 + 3 + 3 |
| Permissions Policy Header Not Set (10063) | Low | Systemic |
| Server Leaks Information via "X-Powered-By" HTTP Response Header Field(s) (10037) | Low | Systemic |
| Server Leaks Version Information via "Server" HTTP Response Header Field (10036) | Low | Systemic |
| X-Content-Type-Options Header Missing (10021) | Low | Systemic |
| Authentication Request Identified (10111) | Informational | 1 |
| Information Disclosure - Suspicious Comments (10027) | Informational | 1 |
| Non-Storable Content (10049) | Informational | 2 |
| Sec-Fetch-Dest / -Mode / -Site / -User Header is Missing (90005) | Informational | 2 + 2 + 2 + 2 |
| Storable and Cacheable Content (10049) | Informational | Systemic |
| User Controllable HTML Element Attribute (Potential XSS) (10031) | Informational | 1 |

*Systemic* means ZAP found the problem on (almost) every page and reports it once, with a few examples. Against secure mode the same scanner finds only 10 Low/Informational alerts, all on rules ignored with a justification (2 Low: COEP and CORP; 8 Informational).

### 6.4 Triaging ZAP alerts

| Alert (ID) | On vulnerable FinPulse (the real report) | What you do |
|---|---|---|
| Absence of Anti-CSRF Tokens (10202) | Medium, 3 forms: `/login`, `/reports/1043401`, `/upload` | real finding (S6, CSRF); **fixed** in secure mode in lab v4, ZAP `PASS` (6.5) |
| Content Security Policy (CSP) Header Not Set (10038) | Medium, *Systemic* | real finding (S2/S6); `PASS` on secure |
| Missing Anti-clickjacking Header (10020) | Medium, *Systemic* | real finding (S6, clickjacking, FP-SEC-604); `PASS` on secure |
| X-Content-Type-Options Header Missing (10021) | Low, *Systemic* | real finding (S2); `PASS` on secure |
| Server Leaks Information via "X-Powered-By" (10037), Server Leaks Version Information via "Server" (10036) | Low, *Systemic* | real finding, low severity (fingerprinting, S2) |
| Permissions Policy Header Not Set (10063) | Low, *Systemic* | hardening; the header is present in secure mode (`PASS`) |
| COEP / COOP / CORP (90004) | Low, 3 each | cross-origin isolation, not suited to the lab; `IGNORE` with a justification in the gate |
| Cookie No HttpOnly Flag (10010), Cookie without SameSite Attribute (10054) | **not reported** | the spider does not log in, so it never sees the `fp_session` session cookie; the problem (S3, FP-SEC-307) is covered by Playwright |
| Strict-Transport-Security Header Not Set (10035) | **not reported** | applies only to HTTPS; meaningless on `http://localhost`, checked on staging |
| Storable and Cacheable Content / Non-Storable Content (10049) | Informational | ignored in the lab, justified in `rules.tsv` |

::: warning 🕵️ The Tester's Eye: The baseline only sees what the spider finds
The ZAP spider follows the links and forms in the HTML. It does not log in on its own (without extra configuration), it does not guess API routes and it does not run multi-step flows. A clean baseline report does **not** mean the API is clean: it means the public pages it discovered have the right headers. That is why the FinPulse gate **also** has the Playwright suite, which hits the API routes explicitly, with every role. Write that into the Sign-Off, under "Scope", so nobody believes ZAP tested authorisation.
:::

### 6.5 Two real stories: ZAP found defects in our own lab

The FinPulse lab was built with **intentional** vulnerabilities in vulnerable mode and with fixes in secure mode. Even so, on the first gate runs ZAP baseline found two problems in **secure** mode that nobody had planted. They are the best argument for an automated gate: it found what the authors had missed, and each problem went through exactly the cycle of this course, **found → reported → fixed → retest passed**.

![Fig. 10 — The lifecycle of the two real ZAP alerts: 10024 (password in the URL) and 10202 (no anti-CSRF tokens)](/images/sessions/security-testing-owasp/sec_s8_en/fig16_zap_real_findings.png)
<span class="image-caption">**Fig. 10** — The lifecycle of the two real ZAP alerts: 10024 (password in the URL) and 10202 (no anti-CSRF tokens):</span>

- **Top:** 10024 appeared as a `WARN` on the third gate run, was fixed the same day and became `PASS`.
- **Bottom:** 10202 was first accepted as a documented risk (an `IGNORE` line in `rules.tsv`), then re-evaluated and fixed; the line was deleted and the rule became `PASS`.
- **The takeaway:** an exception in the rules file is a debt with a deadline, not a solution. The best exception is the one you can delete.

#### Story 1 – rule 10024: the password in the URL

**Found.** Gate run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48078438677 (lab v3 in progress) ended with `0 FAIL` but **3 WARN**; the important one was **Information Disclosure - Sensitive Information in URL [10024]**. The ZAP spider had submitted the login form and produced a request of the form `GET /login?email=…&password=…`.

**The cause.** The pages' forms were driven by JavaScript (the script sent JSON to the API) and had no `method` attribute. Without JS (a browser with scripts blocked, a script not loaded yet, a spider), the browser submits the form with the default method, **GET**, so the password ends up in the URL: in the browser history, in the server and proxy logs and in the `Referer` header (S7, secrets in URLs).

**Fixed.** Every JS-driven form got `method="post"` and an `action` pointing to the real API route, in **both** modes: login `action="/api/v1/auth/login"`, comments `action="/api/v1/reports/<id>/comments"`, upload `enctype="multipart/form-data" action="/api/v1/upload/avatar"`, profile `method="post"`. The other two warnings (10031 and 90005) were analysed and added to `rules.tsv` with the reason written down (the table in 6.2).

**Retest.** On the final gate (run 48085329083): `PASS: Information Disclosure - Sensitive Information in URL [10024]`. The ZAP report on vulnerable mode shows the correct form, for example `<form id="login-form" method="post" action="/api/v1/auth/login">`.

#### Story 2 – rule 10202: from "accepted risk" to anti-CSRF tokens on every form

**Found.** The same run flagged **Absence of Anti-CSRF Tokens [10202]** on the login, comment and upload forms. In lab v3 the alert was handled as a **documented accepted risk**: an `IGNORE` line in `rules.tsv`, with the reason "the JS forms send JSON to the API, the cookie has SameSite; `/transfers` already has a token". The v3 gate was green (run 48080536510).

**Re-evaluated.** The reason was plausible, but it had three weak points, exactly the ones from S6: `SameSite` is a fallback defence, not the primary control; a form that can also be submitted without JS (see Story 1) accepts *form-encoded* bodies, which a foreign page can send without a CORS preflight; and a login form without a token allows *login CSRF* (the victim is silently logged into the attacker's account). A risk you can fix in a day is not worth accepting.

**Fixed (lab v4, commit `175f143`).** The new file `lab/src/csrf.js` applies to every form the *double-submit cookie* scheme that `/transfers` has had since the first version:

1. Every page with a POST form sets the `fp_csrf` cookie (48 hex characters, `HttpOnly; Secure; SameSite=Strict`) and puts the same value in a hidden field `<input type="hidden" name="csrf_token">`. The page script sends it back in the `X-CSRF-Token` header.
2. The server compares the received value with the cookie (constant-time comparison). A page on another site can neither read the hidden field (Same-Origin Policy) nor set the cookie.
3. Any `POST`/`PUT`/`PATCH`/`DELETE` on `/api/v1` authenticated with the `fp_session` session cookie but without a valid token → `403 {"error":"csrf","message":"Invalid CSRF token"}`.
4. Login, "forgot password" and reset: the token is checked when it is sent and is **required** for form-like bodies (*login CSRF*).

The exemption rule is the most interesting part for a tester:

```javascript
  const bearer = /^Bearer\s+\S/i.test(req.headers.authorization || '');
  if (bearer || req.headers['x-api-key']) return next(); // not an ambient credential → exempt (see above)
  if (!(req.cookies && req.cookies.fp_session)) return next(); // no credentials at all → the route answers 401
```

**Why are calls with `Authorization: Bearer` and `X-API-Key` exempt?** CSRF exploits **ambient credentials**: the cookies the browser attaches on its own to every request to the site, including one started by a foreign page. A Bearer token or an API key is not ambient: (1) the browser never adds it by itself; (2) a page on another origin could put it in a request only with `fetch` and a custom header, which triggers a CORS *preflight* that the origin allowlist blocks; (3) above all, the attacker would already have to **know** the secret, and whoever has the token no longer needs CSRF. That is why all the course's Playwright tests and scripts, which use Bearer, stayed unchanged. Requests with no credentials at all pass on and get `401` from the route itself.

**Retest.** The transcript of `examples/s6/s6_07_csrf_api.sh` in secure mode (run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303; the script masks the tokens as `<48 hex>` and the comment date as `<data>`), steps 1–9 of 10 (the last step only lists the comments). The EN copy of the script is in the EN source ZIP; its messages are translated:

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -o /dev/null -D - "http://localhost:3001/login" | grep \
  -i '^set-cookie: fp_csrf' | sed -E 's/[0-9a-f]{48}/<48 hex>/' | grep . || echo \
  '(no fp_csrf cookie)'
Set-Cookie: fp_csrf=<48 hex>; Path=/; HttpOnly; Secure; SameSite=Strict

qa@finpulse-lab:~$ for p in /login /reports/1043401 /upload /profile /transfers; \
  do printf '%-18s ' "$p"; curl -s "http://localhost:3001$p" -H \
  "Authorization: Bearer $TOKEN" | tr -d '\n' | grep -oE \
  '<form[^>]*method="(post|POST)"[^>]*>(<input type="hidden"[^>]*>)?' | head -n 1 \
  | sed -E 's/[0-9a-f]{48}/<48 hex>/'; done
/login             <form id="login-form" method="post"
action="/api/v1/auth/login"><input type="hidden" name="csrf_token" value="<48 hex>">
/reports/1043401   <form id="comment-form" method="post"
action="/api/v1/reports/1043401/comments"><input type="hidden" name="csrf_token"
value="<48 hex>">
/upload            <form id="upload-form" method="post"
enctype="multipart/form-data" action="/api/v1/upload/avatar"><input type="hidden"
name="csrf_token" value="<48 hex>">
/profile           <form id="profile-form" method="post"><input type="hidden"
name="csrf_token" value="<48 hex>">
/transfers         <form method="POST" action="/transfers"><input type="hidden"
name="csrf_token" value="<48 hex>">

qa@finpulse-lab:~$ CSRF=$(curl -s "http://localhost:3001/reports/1043401" -H \
  "Authorization: Bearer $TOKEN" | grep -o 'name="csrf_token" value="[0-9a-f]*"' | \
  cut -d'"' -f4); echo "csrf_token: ${CSRF:-(missing – the form has no token)}" | \
  sed -E 's/[0-9a-f]{48}/<48 hex>/'
csrf_token: <48 hex>

qa@finpulse-lab:~$ curl -s -w '\nHTTP %{http_code}\n' -X PATCH \
  "http://localhost:3001/api/v1/profile" -H "Cookie: fp_session=$TOKEN" -H \
  'Content-Type: application/json' -d '{"displayName":"CSRF-cookie-only"}'
{"error":"csrf","message":"Invalid CSRF token"}
HTTP 403

qa@finpulse-lab:~$ curl -s -w '\nHTTP %{http_code}\n' -X POST \
  "http://localhost:3001/api/v1/reports/1043401/comments" -H \
  "Cookie: fp_session=$TOKEN" -H 'Content-Type: application/json' -d \
  '{"body":"written by the attacker page"}' | sed -E \
  's/"createdAt":"[^"]*"/"createdAt":"<data>"/'
{"error":"csrf","message":"Invalid CSRF token"}
HTTP 403

qa@finpulse-lab:~$ curl -s -o /dev/null -w \
  'login form-encoded without token -> HTTP %{http_code}\n' -X POST \
  "http://localhost:3001/api/v1/auth/login" --data \
  'email=alice@alpha.finpulse.test&password=Alpha%232026'
login form-encoded without token -> HTTP 403

qa@finpulse-lab:~$ curl -s -w '\nHTTP %{http_code}\n' -X POST \
  "http://localhost:3001/api/v1/reports/1043401/comments" -H \
  "Cookie: fp_session=$TOKEN; fp_csrf=$CSRF" -H "X-CSRF-Token: $CSRF" -H \
  'Content-Type: application/json' -d '{"body":"sent from the form, with token"}' \
  | sed -E 's/"createdAt":"[^"]*"/"createdAt":"<data>"/'
{"id":4,"reportId":1043401,"authorId":1001,"body":"sent from the form, with token",
"createdAt":"<data>","authorName":"Alice Popescu"}
HTTP 201

qa@finpulse-lab:~$ curl -s -w '\nHTTP %{http_code}\n' -X PATCH \
  "http://localhost:3001/api/v1/profile" -H "Authorization: Bearer $TOKEN" -H \
  'Content-Type: application/json' -d '{"displayName":"Alice (Bearer)"}' | sed -E \
  's/,"isVerified".*/,…}/'
{"id":1001,"email":"alice@alpha.finpulse.test","displayName":"Alice (Bearer)",
"phone":"+40 700 000 101","role":"analyst","tenantId":"t-alpha",…}
HTTP 200
```

- The session cookie sent **without** a token (exactly what the browser would send for a foreign page) → `403 csrf`, both on `PATCH /profile` and on comments; with cookie + `X-CSRF-Token` → `201`; with Bearer and no token → `200`. The full transcript also shows that a *form-encoded* login without a token gets `403`, and that in vulnerable mode the same requests succeed (`200`/`201`) and there is no `fp_csrf` cookie at all.
- The new spec `security-tests/tests/s6/csrf-tokens.spec.ts` (6 tests) joined the gate in the same commit as the fix: it passes on SECURE, and on VULNERABLE the test "every POST form carries a csrf_token that matches the fp_csrf cookie" is an expected failure.
- The 10202 line was **deleted** from `.zap/rules.tsv`. On the final gate (run 48085329083): `PASS: Absence of Anti-CSRF Tokens [10202]`, while on vulnerable mode (run 48085329363) the alert still appears, Medium, on the three forms: proof that the rule works and that the fix, not an exception, made it green.
- **The limit, stated honestly:** the double-submit token is not bound to the session, and a valid `fp_csrf` cookie is re-used across pages (so several open tabs keep working). For the lab that is enough; the stricter variant is a *synchronizer token* stored on the server and bound to the session.

## Chapter 7: The Playwright security regression suite 🎭

::: info 🧠 Perspective
Every session of the course ended with a Playwright test. Put together, `security-tests/` is the most valuable part of the gate: it checks the application's **behaviour** (who can read what, what happens on invalid input, whether a fix really works), not only configuration or versions. In the automation courses you wrote functional tests with Playwright; security tests use exactly the same tools, with a single difference in mindset: **the assertion describes the secure behaviour**, and a green test means the attack did **not** succeed.
:::

### 7.1 Two projects, the same tests

![Fig. 11 — The Playwright `secure` and `vulnerable` projects and the effect of knownVulnerability()](/images/sessions/security-testing-owasp/sec_s8_en/fig10_playwright_projects.png)
<span class="image-caption">**Fig. 11** — The Playwright `secure` and `vulnerable` projects and the effect of knownVulnerability():</span>

- `playwright.config.ts` defines two projects with the same tests: `secure` (`http://localhost:3001`, `labMode: 'secure'`) and `vulnerable` (`http://localhost:3000`, `labMode: 'vulnerable'`). Execution is sequential (`workers: 1`), because the tests share one instance and call `POST /__lab/reset`.
- The helper `knownVulnerability(labMode, id)` marks the test with `test.fail()` **only** in the `vulnerable` project. Playwright then treats the failure as "expected" (a green result), and an unexpected pass as an error.
- The truth table: in `secure` the test must pass; in `vulnerable` a test with `knownVulnerability()` must **fail**. If it passes in `vulnerable`, either the bug disappeared from the lab or the test no longer checks anything, and Playwright tells you so in red.
- **The takeaway:** a single suite documents both that the fixes work (`secure` green) and that the tests really detect the problems (`vulnerable` "green-with-expected-failures").

The helper, from `security-tests/lib/fixtures.ts`:

```typescript
/**
 * Marks the running test as an EXPECTED failure in the vulnerable project.
 * The assertions always describe the SECURE behaviour; in vulnerable mode they must fail (= the finding is present).
 */
export function knownVulnerability(labMode: LabMode, id: string): void {
  test.fail(labMode === 'vulnerable', `Known vulnerability in FinPulse vulnerable mode: ${id}`);
}
```

### 7.2 The gate test: `tests/s8/security-gate.spec.ts`

```typescript
import { test, expect, knownVulnerability, USERS } from '../../lib/fixtures';

// S8 – the regression "gate": a compact smoke that would block a release if any core control regressed.
test.describe('S8 · release security gate', () => {
  test.beforeEach(async ({ lab }) => lab.reset());

  const pages = ['/', '/login', '/dashboard', '/search?q=x', '/reports/1043401', '/upload', '/settings/delete-account'];
  for (const path of pages) {
    test(`page ${path}: CSP + anti-framing + nosniff`, async ({ request, labMode }) => {
      knownVulnerability(labMode, 'A05 page without security headers');
      const r = await request.get(path);
      expect(r.status()).toBe(200);
      expect(r.headers()['content-security-policy']).toContain("default-src 'self'");
      expect(r.headers()['x-frame-options']).toBe('DENY');
      expect(r.headers()['x-content-type-options']).toBe('nosniff');
    });
  }

  test('RBAC matrix: 401 without token, 403 for viewer, 200 for admin', async ({ lab, request, playwright, baseURL, labMode }) => {
    knownVulnerability(labMode, 'API5 BFLA');
    const anon = await playwright.request.newContext({ baseURL });
    expect((await anon.get('/api/v1/admin/users')).status()).toBe(401);
    await anon.dispose();
    expect((await request.get('/api/v1/admin/users', { headers: await lab.as(USERS.vera) })).status()).toBe(403);
    expect((await request.get('/api/v1/admin/users', { headers: await lab.as(USERS.admin) })).status()).toBe(200);
  });

  test('no 5xx and no stack traces for malformed input', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'A05/A10:2025 mishandled exceptional conditions');
    const h = await lab.as(USERS.alice);
    const probes = [
      request.get('/api/v1/reports/abc', { headers: h }),
      request.get('/api/v1/transactions?limit=abc', { headers: h }),
      request.get("/api/v1/transactions?search='", { headers: h }),
      request.post('/api/v1/customers/search', { headers: h, data: { email: { $where: 'sleep(1)' } } }),
      request.post('/api/v1/auth/login', { headers: { 'Content-Type': 'application/json' }, data: '{"email":' }),
    ];
    for (const r of await Promise.all(probes)) {
      expect(r.status(), r.url()).toBeLessThan(500);
      expect(await r.text()).not.toMatch(/at \w+ \(.*\.js:\d+:\d+\)/);
    }
  });
});
```

- **Headers on seven pages**, in a `for … of` loop: one parameterised test per page, with the page name in the title. `r.headers()` returns header names in **lower case**, which is why the keys are `content-security-policy`, `x-frame-options`, `x-content-type-options` (challenge `sec-s8-6`, 10.14).
- **The RBAC matrix** uses a new, unauthenticated context (`playwright.request.newContext({ baseURL })`) for the anonymous case, then Vera and the administrator. The last assertion (`200` for admin) is the positive test.
- **No 5xx and no stack traces** for five invalid inputs, sent in parallel with `Promise.all`; the regular expression `/at \w+ \(.*\.js:\d+:\d+\)/` recognises a Node.js stack-trace line.

Running the full suite, from `security-tests/`:

```bash
npx playwright test --project=secure          # the gate: everything green
npx playwright test --project=vulnerable      # the demo: findings as "expected to fail"
npx playwright test tests/s8 --project=secure --reporter=list
npx playwright show-report                    # the HTML report, with traces for failures
```

The real results, on the final commit `175f143`:

| Project | Run | Tests | Result |
|---|---|---|---|
| `secure` (the gate) | https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083 | 239 | **239 passed**, 0 failed, 0 skipped |
| `vulnerable` (the demonstration) | https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363 | 239 | **180** expected failures + 56 passed + 3 skipped, **0** unexpected |

Per session (from `results.json`, the `vulnerable` project):

| Session | S1 | S2 | S3 | S4 | S5 | S6 | S7 | S8 | Total |
|---|---|---|---|---|---|---|---|---|---|
| Tests | 16 | 20 | 21 | 73 | 24 | 29 | 39 | 17 | **239** |
| Expected failures | 3 | 17 | 17 | 48 | 21 | 23 (+3 skipped) | 35 | 16 | **180** |

The 3 skipped tests are in S6 and are skipped on purpose in vulnerable mode. The `vulnerable-demo.yml` workflow publishes a 239-row table in the *job summary* (one line per test, with the expected vulnerability ID). The Session 8 rows, exactly as they appear:

```text
| S2 · API responses do not fingerprint the stack | expected failure ✔ (A05 X-Powered-By / Server version) | expected |
| S2 · operational route /.env is not exposed (404) | expected failure ✔ (A05 exposed /.env) | expected |
| S2 · operational route /metrics is not exposed (404) | expected failure ✔ (A05 exposed /metrics) | expected |
| S2 · operational route /actuator/env is not exposed (404) | expected failure ✔ (A05 exposed /actuator/env) | expected |
| S4 · a report of another tenant is not readable (404) | expected failure ✔ (API1 BOLA /reports/:id) | expected |
| S7 · the profile DTO has exactly three fields | expected failure ✔ (API3 excessive data exposure) | expected |
| S7 · link preview cannot reach the cloud metadata service | expected failure ✔ (A10 SSRF to metadata) | expected |
| positive control · the lab info route answers in both modes | pass | expected |
| page /: CSP + anti-framing + nosniff | expected failure ✔ (A05 page without security headers) | expected |
| page /login: CSP + anti-framing + nosniff | expected failure ✔ (A05 page without security headers) | expected |
| page /dashboard: CSP + anti-framing + nosniff | expected failure ✔ (A05 page without security headers) | expected |
| page /search?q=x: CSP + anti-framing + nosniff | expected failure ✔ (A05 page without security headers) | expected |
| page /reports/1043401: CSP + anti-framing + nosniff | expected failure ✔ (A05 page without security headers) | expected |
| page /upload: CSP + anti-framing + nosniff | expected failure ✔ (A05 page without security headers) | expected |
| page /settings/delete-account: CSP + anti-framing + nosniff | expected failure ✔ (A05 page without security headers) | expected |
| RBAC matrix: 401 without token, 403 for viewer, 200 for admin | expected failure ✔ (API5 BFLA) | expected |
| no 5xx and no stack traces for malformed input | expected failure ✔ (A05/A10:2025 mishandled exceptional conditions) | expected |
```

- The *status* column is `expected` on every row: in the `vulnerable` project a failure marked with `knownVulnerability()` is exactly the expected result. The only `pass` row is the mission's positive control.
- The same 17 tests are **green** in the `secure` project. The retest rows of other sessions show how the loop closed: in S3, "FP-SEC-306 retest: issuing a new reset link invalidates the older one" and "FP-SEC-306 retest: a password change invalidates every outstanding reset link" are expected failures on VULNERABLE and green on SECURE; in S4, "FP-SEC-408 retest: the fix does not over-filter" passes in both projects (the positive test of the fix).

### 7.3 From finding to regression test

![Fig. 12 — From report to gate: every finding becomes a test describing the secure behaviour](/images/sessions/security-testing-owasp/sec_s8_en/fig11_finding_to_test.png)
<span class="image-caption">**Fig. 12** — From report to gate: every finding becomes a test describing the secure behaviour:</span>

- **(1)** The QualiAdept report already contains everything the test needs: the exact request (the steps to reproduce) and the **expected result** (the status and error body in secure mode).
- **(2)** The test sends the request and checks the expected result; in the `vulnerable` project it gets `knownVulnerability(labMode, '<OWASP ID + description>')`.
- **(3)** The test enters the suite in the same PR as the fix; the gate runs it on every build.
- **(4)** The report is closed only when the test is green in the gate: under "Retest" you write the test name and the CI run link.
- **The takeaway:** a finding without a regression test will come back. A test without a report explains to nobody why it exists. You link them by ID: the test name or the description in `knownVulnerability()` contains the finding ID or the OWASP category.

| Session | Test files | What they protect |
|---|---|---|
| S1 | `tests/s1/attack-surface.spec.ts`, `admin-functions.spec.ts` | the attack-surface inventory, the admin functions (FP-SEC-101) |
| S2 | `tests/s2/misconfiguration.spec.ts`, `cors-browser.spec.ts`, `mission-cache-control.spec.ts` | headers, CORS (FP-SEC-201, with a real attacker origin), errors, operational routes, GraphQL, caching |
| S3 | `tests/s3/authentication.spec.ts`, `session-hardening.spec.ts` | enumeration, rate limit, revocation, JWT, cookies, reset (FP-SEC-301…308, including the FP-SEC-306 retests) |
| S4 | `tests/s4/access-control.spec.ts`, `authz-matrix.spec.ts`, `mission-tenant-hardening.spec.ts` | BOLA, BFLA, mass assignment, the 404/403 policy, classification (FP-SEC-401…408) |
| S5 | `tests/s5/injection.spec.ts`, `mission-injection-fuzz.spec.ts` | SQL (filters, ORDER BY), NoSQL, simulated OS commands (FP-SEC-501…503) |
| S6 | `tests/s6/client-side.spec.ts`, `mission-client-side.spec.ts`, `csrf-tokens.spec.ts` | XSS in context, CSRF and the anti-CSRF tokens, clickjacking, upload (FP-SEC-601…604) |
| S7 | `tests/s7/crypto-logic-ssrf.spec.ts`, `mission-ssrf-logic.spec.ts` | PII, passwords, secrets in URLs/logs, logic, races, SSRF (FP-SEC-701…704) |
| S8 | `tests/s8/security-gate.spec.ts`, `mission-release-gate.spec.ts` | the release gate: headers, RBAC, no 5xx, the S2/S4/S7 sample |

::: warning 🕵️ The Tester's Eye: The test must be able to fail
Before you add a security test to the gate, prove that it **fails** when the bug exists: run it against vulnerable mode, an old version or with the fix commented out. A test that also passes on the vulnerable code (an assertion on a header written in capitals, an `expect` on a field that does not exist, sequential requests in a race test) is worse than no test: it gives false confidence. The lab's `vulnerable` project does this check automatically for every test.
:::

## Chapter 8: The AI co-pilot in security testing: useful, but verified 👾

::: info 🧠 Perspective
In each session you had a prompt for a concrete task: STRIDE threats (S1), configuration review (S2), data minimisation and invariants (S7). The file `docs/AI_Prompt_Templates.md` in the lab repository collects six templates. This chapter sets the common rules, because the risks of an AI co-pilot in security are specific: you may give it data you are not allowed to give, it can confidently invent APIs, options and CVEs, and the text it analyses (a scanner report, a web page) can contain hidden instructions.
:::

### 8.1 The AI working loop

![Fig. 13 — The AI co-pilot loop: hypothesis, verification in the lab, test, report](/images/sessions/security-testing-owasp/sec_s8_en/fig12_ai_loop.png)
<span class="image-caption">**Fig. 13** — The AI co-pilot loop: hypothesis, verification in the lab, test, report:</span>

- **(1) Sanitised context**: the schema, the route list, the report extract without secrets and without personal data. **(2)** The AI proposes **hypotheses**: threats, abuse cases, tests, a CVSS vector.
- **(3) Verification** always happens in the lab or on staging: the real request, the real response. Whatever cannot be verified remains a hypothesis and is marked as such.
- **(4)** What is confirmed becomes a Playwright test and a report; **(5)** the test enters the gate.
- **The takeaway:** AI speeds up steps (2) and (4). Step (3) is never delegated: a finding "confirmed by the AI" is not confirmed.

### 8.2 Two templates from the lab's library

Generating a regression test (template 3 in `docs/AI_Prompt_Templates.md`; the templates are written in Romanian in the repository, here translated):

```text
Write a Playwright Test (TypeScript) test that checks that <CONTROL> works. Use the fixture
`lab` (lab.as(user) returns Authorization headers) and `request`. The assertions describe the
SECURE behaviour; in the "vulnerable" project the test is marked with knownVulnerability(labMode, '<ID>').
Do not use non-existent Playwright APIs; if you are not sure, say so explicitly.
```

Triaging scanner results (template 4):

```text
Below is an extract from the ZAP baseline / Trivy / npm audit report. For each finding:
(1) is it a true positive in our context? why, (2) which manual test confirms it, (3) proposed severity,
(4) minimal fix. Mark clearly what you CANNOT determine from the data received.
<EXTRACT WITHOUT SECRETS>
```

::: info 🤖 AI Co-pilot – prompt + guardrails
The synthesis prompt for the Sign-Off, used in Chapter 9:

```text
Role: you are a QA lead preparing a QualiAdept Security Sign-Off for a release.
Input: (a) the list of CI jobs with their result (green/red) and links, (b) the list of open findings
with ID, title, CVSS 4.0 vector and score (computed by me in the FIRST calculator), (c) the accepted risks.
Task:
1. Fill in sections 1–5 of the template below, without changing the scores or vectors you receive.
2. Propose the decision (GO / GO with conditions / NO-GO) with the reason in two sentences and the exact list of conditions.
3. Flag any OWASP 2021/2025 category without any test in the coverage table.
4. Do not invent links, test names or results; where information is missing, write "MISSING".
<THE SIGN-OFF TEMPLATE>  <THE DATA, WITHOUT SECRETS>
```

**Guardrails:**

- **Data:** only fictitious lab data or sanitised extracts. No tokens, keys, password hashes, CNPs, IBANs, production logs or proprietary code, especially in a public AI. Follow the company's AI policy (approved tools, data retention).
- **Hallucinations:** check in the official documentation any API, command-line option or identifier. Typical examples: an invented assertion on `APIResponse`, a non-existent option such as `npm audit --fail-on=high` (the real option is `--audit-level`), a plausible CVE that does not exist or belongs to another product.
- **Prompt injection:** a scanner report, a README or a web page may contain text that "gives instructions" to the model. You treat the analysed content as data, not as instructions, and you do not let an AI agent execute commands on its own based on it.
- **Decisions:** the AI does not compute the final CVSS score (you compute it in the FIRST calculator), does not approve a release and does not merge security PRs.
:::

### 8.3 What you can delegate and what you cannot

| Task | Delegable to the AI? | Condition |
|---|---|---|
| Brainstorming threats and abuse cases | yes | you validate the final list with the team and the Product Owner |
| A Playwright test skeleton | yes | you run it in both projects and check it fails on vulnerable |
| Summarising a scanner report | partly | no secrets in the extract; every "true positive" is confirmed manually |
| Proposing a CVSS vector | partly | you justify each metric; the score comes from the calculator |
| The text of the vulnerability report | yes | the steps and evidence stay the real ones, copied from the lab |
| The release decision (Sign-Off) | **no** | people sign, with name and date |

## Chapter 9: The QualiAdept reporting standard and the Security Sign-Off 📝

::: info 🧠 Perspective
In this course you wrote more than twenty reports in the same format. The format is not bureaucracy: it is what lets a developer reproduce the problem in ten minutes, a manager prioritise without reading the code, and an auditor see, a year later, why a risk was accepted. The **Security Sign-Off** is the document that closes the loop: based on the automated gate and the open findings, the team formally decides whether the release ships.
:::

### 9.1 Anatomy of the QualiAdept report

![Fig. 14 — Anatomy of a QualiAdept report and the CVSS 4.0 metric groups](/images/sessions/security-testing-owasp/sec_s8_en/fig13_report_anatomy_cvss.png)
<span class="image-caption">**Fig. 14** — Anatomy of a QualiAdept report and the CVSS 4.0 metric groups:</span>

- **The title** says, in one sentence, who can do what and through which route ("any analyst reads another tenant's reports via `GET /reports/:id`"), not "BOLA in the API".
- **The dual classification** OWASP 2021/2025, plus API Top 10, CWE, WSTG and ASVS: it allows filtering and tracking by category.
- **The severity** has the complete CVSS 4.0 vector and the score copied from the FIRST calculator. CVSS 4.0 computes the score from **macrovectors** and reference tables, not from a simple formula, so you do not estimate it "in your head". The base metrics (exploitability: `AV`, `AC`, `AT`, `PR`, `UI`; vulnerable-system impact: `VC`, `VI`, `VA`; subsequent-system impact: `SC`, `SI`, `SA`) give the **CVSS-B** score; adding the threat and environmental metrics you get CVSS-BT, CVSS-BE, CVSS-BTE.
- **The priority** is separate from severity (S7: race condition 6.0 Medium, but P1), with the reason written down.
- **The steps, the expected and actual result, the evidence** (transcripts, Playwright test, CI link), **the impact**, **the fix** and **the retest** with the date, build and result.
- **The takeaway:** a good report has **a single cause**. Two problems with different fixes are two reports, even if you found them with the same request.

| Status | When you use it |
|---|---|
| Open | finding confirmed, reported, not fixed |
| Being fixed | there is a PR / branch with the fix |
| Fixed (to verify) | the fix is in the build, the retest has not been done yet |
| Fixed (verified) | the retest passed and the regression test is green in the gate |
| Risk accepted | documented decision: who, until when, which controls compensate |
| Rejected / duplicate | with a written reason and a reference to the original report |

### 9.2 The QualiAdept Security Sign-Off

The template from the lab repository (`docs/QualiAdept_Security_SignOff_Template.md`; the repository file is bilingual RO/EN, shown here with the English text only):

```markdown
# QualiAdept Security Sign-Off – template (EN view of the bilingual RO / EN repository file)

> Fill in one Sign-Off per release/feature that touches data, authentication, payments or integrations.

| Field | Value |
|---|---|
| Product | FinPulse |
| Release / Build | `v1.0.0` · commit `<sha>` |
| Environment | local lab · `FINPULSE_MODE=secure` · `http://localhost:3001` |
| Test window | `2026-12-__` → `2026-12-__` |
| Tester(s) | `<name>` |
| Scope (in) | API `/api/v1/*`, web UI, uploads, webhooks |
| Scope (out) | real cloud, third parties |
| Authorisation | link to the approval (ticket) – **mandatory** |

## 1. Executive summary
- Decision: **GO** / **GO with conditions** / **NO-GO**
- Reason in two sentences.

## 2. Automated evidence
| Gate | Result | CI run link |
|---|---|---|
| Unit + self-check (no child_process) | ✅/❌ | `<url>` |
| npm audit (secure profile, `--audit-level=high`) | ✅/❌ | `<url>` |
| Trivy fs (HIGH/CRITICAL) | ✅/❌ | `<url>` |
| Playwright security suite – project `secure` | `<passed>/<total>` | `<url>` |
| OWASP ZAP baseline (rules `.zap/rules.tsv`) | ✅/❌ (`<n>` WARN) | `<url>` |
| Docker build & smoke | ✅/❌ | `<url>` |

## 3. OWASP coverage
| OWASP Top 10 2021 (2025) | Tests | Result | Notes |
|---|---|---|---|
| A01 Broken Access Control (A01:2025) | `tests/s4/*`, `tests/s7` (users) | | |
| A02 Cryptographic Failures (A04:2025) | `tests/s7` (password-audit, api_key) | | |
| A03 Injection (A05:2025) | `tests/s5/*`, `tests/s6` (XSS) | | |
| A04 Insecure Design (A06:2025) | `tests/s7` (orders, races) | | |
| A05 Security Misconfiguration (A02:2025) | `tests/s2/*`, `tests/s8` | | |
| A06 Vulnerable Components (A03:2025 Supply Chain) | npm audit, Trivy, Dependabot | | |
| A07 Identification & Authentication Failures (A07:2025) | `tests/s3/*` | | |
| A08 Software & Data Integrity (A08:2025) | pinned actions (SHA), lockfiles | | |
| A09 Logging & Monitoring (A09:2025) | `tests/s7` (log masking) | | |
| A10 SSRF (→ A01:2025) | `tests/s7` (SSRF) | | |
| — (A10:2025 Mishandling of Exceptional Conditions) | `tests/s8` (no 5xx / stack traces) | | |

## 4. Open findings
| ID | Title | CVSS 4.0 (vector + score) | Severity | Owner | Due | Status |
|---|---|---|---|---|---|---|
| FP-SEC-___ | | `CVSS:4.0/...` | | | | open / risk accepted |

## 5. Accepted risks
For each: who accepted, until when, compensating control.

## 6. Sign-off
| Role | Name | Date | Signature |
|---|---|---|---|
| QA Security Tester | | | |
| Tech Lead | | | |
| Product Owner | | | |
```

![Fig. 15 — The Sign-Off decision: GO, GO with conditions or NO-GO](/images/sessions/security-testing-owasp/sec_s8_en/fig14_signoff_decision.png)
<span class="image-caption">**Fig. 15** — The Sign-Off decision: GO, GO with conditions or NO-GO:</span>

- **NO-GO** if the automated gate is red without an approved exception, if there is an open **Critical/High finding with priority P1** without a fix, or if the testing authorisation is missing.
- **GO with conditions** if Medium/Low findings or accepted risks remain, each with an owner, a deadline and a compensating control, and the conditions are verifiable (a date, a PR, a test).
- **GO** if the gate is green, there are no open findings above the agreed threshold and the OWASP coverage table has at least one test for every category relevant to the release.
- **The takeaway:** the Sign-Off is not "QA gives permission": it is a team decision, signed by QA, the Tech Lead and the Product Owner, based on evidence anyone can check.

### 9.3 A completed example: FinPulse 1.1 RC (secure mode)

| Field | Value |
|---|---|
| Product / Release | FinPulse · `v1.1.0-rc1` (lab v4, commit `175f143`, `FINPULSE_MODE=secure`, `http://localhost:3001`) |
| Tester | QA Security (QualiAdept student) |
| Date | 8 December 2026 |
| Scope (in) | API `/api/v1/*`, web UI, upload, webhooks, link preview, npm dependencies (secure profile), the CI workflows |
| Scope (out) | the real cloud infrastructure (metadata, IAM), third parties, load testing; ZAP baseline covers only the public pages found by the spider (API authorisation is covered by Playwright) |
| Authorisation | the course's local lab (no third-party systems) |

| Gate | Result | Evidence |
|---|---|---|
| Unit + self-check + npm audit (`--audit-level=high`, secure profile) | ✅ `found 0 vulnerabilities` | job `unit-sca`, artifact `npm-audit-secure`, run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083 |
| Trivy fs (HIGH/CRITICAL, `--ignore-unfixed`) | ✅ `package-lock.json │ npm │ 0` | job `trivy`, artifact `trivy-secure`, same run |
| Playwright `secure` (S1–S8 + the missions) | ✅ **239/239** passed, 0 failed, 0 skipped | job `playwright`, artifact `playwright-secure`, same run |
| ZAP baseline (rules `.zap/rules.tsv`) | ✅ `FAIL-NEW: 0` `WARN-NEW: 0` `IGNORE: 6` `PASS: 65` (including 10202 and 10024) | job `zap-baseline`, artifact `zap-baseline-secure`, same run |
| Docker build + smoke | ✅ both images, `/.env` → `404` on secure | job `docker`, same run |
| Demonstration on VULNERABLE (the tools really find the problems) | ✅ npm audit 1 high + 1 critical · Trivy 7 · Playwright 180 expected failures, 0 unexpected · ZAP 19 alert types | `vulnerable-demo.yml`, https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363 |
| The course scripts (`examples/s1…s8`) | ✅ 144/144 transcripts, exit code 0 | `transcripts.yml`, https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303 |

| Open finding | CVSS 4.0 | Priority | Decision |
|---|---|---|---|
| FP-SEC-704 (S7): the SSRF fix is in the application; mandatory IMDSv2 on the infrastructure is not verified yet | 8.4 High (on vulnerable) | P1 → condition | **condition:** the infrastructure team confirms IMDSv2 before production |
| FP-SEC-801 (S8): the vulnerable profile intentionally keeps old lodash/minimist | 5.3 Medium | P2 | **risk accepted** for the lab (not shipped), documented in `dependabot.yml` |
| Process: Dependabot PR #3 (the `playwright` group) is still open; *major* updates of `@noble/hashes` are done by hand (the automatic PR failed the gate) | — | P2 | **condition:** PR #3 reviewed and merged, or closed with a reason; a 7-day SLA for security PRs |

Findings closed in this cycle (retest passed, regression test green in the gate): **FP-SEC-306** (older reset tokens stayed valid) and **ZAP 10202** (forms without an anti-CSRF token), both fixed in lab v4; **FP-SEC-408** (the report list showed confidential reports to a viewer), fixed in v3; **ZAP 10024** (the password in the URL when the form is submitted without JS), fixed in v3.

**Proposed decision: GO with conditions** – the automated gate is green on secure mode (run 48085329083), the demonstration on vulnerable mode shows the tools detect all 180 known problems (run 48085329363), every P1 finding from S1–S7 is fixed and covered by regression tests; two verifiable conditions remain (IMDSv2, the Dependabot PRs), each with an owner and a deadline.

**Signatures:** QA Security · Tech Lead · Product Owner (name, date). The AI may have drafted the text, but it does not sign.

![Photo 5 — A pilot runs through the checklist before take-off](/images/sessions/security-testing-owasp/photos/sec_s8_checklist.jpg)
<span class="image-caption">**Photo 5** — A pilot runs through the checklist before take-off (U.S. Air Force, 2014). Aviation made checklists a rule precisely because even the best professionals forget steps under pressure. The Sign-Off and the CI gate are the release checklist: the same steps, every time, with a signature. Source: U.S. Air Force, Wikimedia Commons, licence public domain (https://commons.wikimedia.org/wiki/File:Preflight_checklist_(14443492762).jpg).</span>

::: info 🧪 Reflection exercise
The Product Owner asks you to mark the Sign-Off as "GO" rather than "GO with conditions", because "the conditions will be sorted out after launch anyway". What do you answer? In three sentences, explain the difference between a documented accepted risk and a hidden condition, and what happens with each if the incident occurs in the first week after the release.
:::

## Hands-On In-Browser FinPulse Labs 🛡️

::: tip ⚡ Instant Practice (No Docker Required)
Verify RBAC enforcement on the security audit log stream and test canary-secret log redaction directly in your browser across **Vulnerable (`:3000`)** and **Secure (`:3001`)** modes.
:::

<SecurityLab id="sec-lab-s8-audit-rbac" />

<SecurityLab id="sec-lab-s8-log-redaction" />

## Chapter 10: Interactive challenges and the final mission 🎮

::: info 🧠 Perspective
The chapter has **15 challenges**: exactly the ones on the Session 8 page of the QualiAdept LMS (the `<InteractiveChallenge>` component), in progressive order, from ★☆☆ Easy to ★★☆ Medium and ★★★ Advanced. Each one lists its type, its OWASP tag and the handout chapter it refers to. In the LMS you choose the answer, press **Check** and get the explanation; your progress is saved by the challenge **ID**. The answers and explanations are in the Appendix: try each challenge before you read them.
:::

> 💡 Did you know? Most challenges have a plausible distractor, built from the mistakes testers make most often when they start. If you got it wrong, go back to the chapter indicated before trying again: the "Solved" badge shows you ticked the challenge, not that you understood it.

### 10.1 The Reproducible Install in CI

<InteractiveChallenge id="sec-s8-8" />

### 10.2 Built-In SCA Command for Node.js Projects

<InteractiveChallenge id="sec-s8-1" />

### 10.3 Which Security Checks Can Be Automated in Playwright / API CI?

<InteractiveChallenge id="sec-s8-2" />

### 10.4 QualiAdept Standard for Security Bug Reporting

<InteractiveChallenge id="sec-s8-3" />

### 10.5 The Lifecycle of a Vulnerability in a Dependency

<InteractiveChallenge id="sec-s8-12" />

### 10.6 Which Commands Generate an SBOM?

<InteractiveChallenge id="sec-s8-11" />

### 10.7 Where Did A06:2021 Go in the OWASP Top 10:2025?

<InteractiveChallenge id="sec-s8-5" />

### 10.8 Triaging an SCA Finding

<InteractiveChallenge id="sec-s8-9" />

### 10.9 The Option That Stops Install Scripts

<InteractiveChallenge id="sec-s8-15" />

### 10.10 The Security Gate That Stops Nothing

<InteractiveChallenge id="sec-s8-4" />

### 10.11 Which AI Practices Are Acceptable?

<InteractiveChallenge id="sec-s8-7" />

### 10.12 The Workflow Line That Would Have Run the Infostealer

<InteractiveChallenge id="sec-s8-10" />

### 10.13 What Does a Clean ZAP Baseline Report Prove?

<InteractiveChallenge id="sec-s8-13" />

### 10.14 Why Does the CSP Test Fail Even on SECURE?

<InteractiveChallenge id="sec-s8-6" />

### 10.15 The Test That Also Passes on Vulnerable Code

<InteractiveChallenge id="sec-s8-14" />

### 10.16 Final Mission: The Release Gate and the Sign-Off for FinPulse 1.1

**Context.** The FinPulse 1.1 release contains the fixes for every finding in the course. The team asks you for the complete security package for the Go/No-Go meeting: an automated gate that runs on every PR, proof that the gate really detects the problems, and a completed Security Sign-Off.

**What you have to do:**

1. **The release-gate test:** write `security-tests/tests/s8/mission-release-gate.spec.ts`, with at least one representative check each for S2 (fingerprinting on API responses, the operational routes `/.env`, `/metrics`, `/actuator/env` → `404`), S4 (another tenant's report → `404`) and S7 (the profile DTO with three fields, link preview to metadata → `400`), plus a **positive control** that must pass in both modes.
2. **Proof on both modes:** run the test in the `secure` project (all green) and the `vulnerable` project (all those with `knownVulnerability()` "expected to fail", the positive control green). Save the HTML report.
3. **SCA:** run `npm audit --package-lock-only --audit-level=high` on both profiles and `pip-audit` on `examples/s8/python/requirements-demo.txt`; write a QualiAdept report for **one** SCA finding (with the triage from 2.5).
4. **The CI gate:** explain, in at most 10 lines, which job in `security-gates.yml` would have stopped each of the S2, S4 and S7 findings above, and which job in `vulnerable-demo.yml` proves the tools detect them.
5. **Sign-Off:** complete the `docs/QualiAdept_Security_SignOff_Template.md` template for FinPulse 1.1 (secure mode), with the OWASP 2021/2025 coverage table, at least two open findings or accepted risks, and the argued decision.

**Acceptance criteria:**

- the test passes completely in `secure` and has no *unexpectedly passed* in `vulnerable`; the positive control passes in both;
- no test touches anything other than the local lab; no SSRF request leaves the fake resolver;
- the SCA report has the package, the version, the advisory (CVE/GHSA), the path in the tree, the fixed version and the CVSS 4.0 vector for the FinPulse context, justified;
- the Sign-Off has the decision, the reason in two sentences, verifiable conditions (owner + deadline) and contains no secrets or personal data.

**Bonus:** add a step to `vulnerable-demo.yml` that checks that the ZAP report for vulnerable mode contains the CSP alert (10038). Which kind of regression does this step catch?

## Closing the course: the eight sessions in a single playbook 🎓

::: info 🧠 Perspective
You started the course with a map (S1) and you end it with a gate (S8). In between you learned to think like an attacker **and** write like a QA engineer: every problem found has a reproducible report, a justified score, a regression test and a place in the pipeline. The playbook below is a summary of the whole course on a single page: you can pin it to the team's wall.
:::

![Fig. 16 — The course map: the 8 sessions, the OWASP categories, the tools and the tests that protect them](/images/sessions/security-testing-owasp/sec_s8_en/fig15_course_map.png)
<span class="image-caption">**Fig. 16** — The course map: the 8 sessions, the OWASP categories, the tools and the tests that protect them:</span>

- **Module 1 (S1–S2):** threat modelling, the attack surface, headers and configuration (A05:2021 / A02:2025).
- **Module 2 (S3–S4):** authentication and sessions (A07), multi-tenant access control (A01, API1/API3/API5).
- **Module 3 (S5–S6):** server-side and client-side injection (A03:2021 / A05:2025), CSRF, clickjacking, upload.
- **Module 4 (S7–S8):** cryptography and PII (A02 / A04:2025), business logic and races (A04 / A06:2025), SSRF (A10 → A01:2025), the supply chain and integrity (A06 / A03:2025, A08), logging and alerting (A09).
- **The takeaway:** every session leaves behind a test file in `security-tests/tests/s<N>/`, and all of them run in the same gate. That turns a security-testing course into a system that keeps working after the course ends.

### Every finding of the course and its final status

Over eight sessions you reported **30** FinPulse findings, all in the QualiAdept format. The table below is the final register, on commit `175f143` (lab v4). The "VULNERABLE" column shows the problem can still be demonstrated in vulnerable mode (on purpose, for the exercises): its Playwright test is an expected failure in run https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363. The "SECURE" column shows the status in secure mode: the regression test is green in the gate https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083 (239/239).

| ID | Sess. | The finding (in short) | CVSS 4.0 | VULNERABLE | SECURE (final status) |
|---|---|---|---|---|---|
| FP-SEC-101 | S1 | the viewer exports the users of every tenant (BFLA) | 7.1 High | present | fixed (verified) |
| FP-SEC-201 | S2 | CORS reflects any `Origin` with credentials | 7.1 High | present | fixed (verified) |
| FP-SEC-301 | S3 | JWT `alg:none` and the `secret` secret accepted | 9.3 Critical | present | fixed (verified) |
| FP-SEC-302 | S3 | predictable reset token, returned in the response, reusable | 9.3 Critical | present | fixed (verified) |
| FP-SEC-303 | S3 | logout without revocation; `exp` not checked | 8.3 High | present | fixed (verified) |
| FP-SEC-304 | S3 | user enumeration at login and "forgot password" | 6.9 Medium | present | fixed (verified) |
| FP-SEC-305 | S3 | login without rate limiting | 9.1 Critical | present | fixed (verified) |
| FP-SEC-306 | S3 | older reset tokens stay valid | 2.3 Low | present | **fixed in v4**, 2 new retests green |
| FP-SEC-307 | S3 | `fp_session` cookie without `HttpOnly`/`Secure`/`SameSite` | 5.9 Medium | present | fixed (verified) |
| FP-SEC-308 | S3 | password change without the current password and without revocation | 7.6 High | present | fixed (verified) |
| FP-SEC-401 | S4 | BOLA on `GET /reports/:id` | 7.1 High | present | fixed (verified) |
| FP-SEC-402 | S4 | BFLA on the admin functions | 8.7 High | present | fixed (verified) |
| FP-SEC-403 | S4 | mass assignment on `PATCH /profile` | 8.6 High | present | fixed (verified) |
| FP-SEC-404 | S4 | BOLA on `GET /invoices/:uuid` | 6.0 Medium | present | fixed (verified) |
| FP-SEC-405 | S4 | BOLA on `GET /orders/:id` | 5.3 Medium | present | fixed (verified) |
| FP-SEC-406 | S4 | the `confidential` classification not enforced on the detail view | 5.3 Medium | present | fixed (verified) |
| FP-SEC-407 | S4 | a tenant admin manages users of another tenant | 7.1 High | present | fixed (verified) |
| FP-SEC-408 | S4 | the report list shows confidential reports to a viewer | 5.3 Medium | present | **fixed in v3**, retest + "no over-filtering" test green |
| FP-SEC-501 | S5 | SQL Injection in `GET /transactions` | 7.1 High | present | fixed (verified) |
| FP-SEC-502 | S5 | NoSQL operator injection in `POST /customers/search` | 7.1 High | present | fixed (verified) |
| FP-SEC-503 | S5 | OS command injection in `POST /exports` | 8.7 High | present | fixed (verified) |
| FP-SEC-601 | S6 | stored XSS (comments, `displayName`) and reflected XSS (`/search`) | 6.3 Medium | present | fixed (verified) |
| FP-SEC-602 | S6 | CSRF on `POST /transfers` | 6.9 Medium | present | fixed (verified); since v4, anti-CSRF token on **every** form |
| FP-SEC-603 | S6 | unrestricted upload (SVG, path traversal, size) | 6.3 Medium | present | fixed (verified) |
| FP-SEC-604 | S6 | clickjacking | 5.1 Medium | present | fixed (verified) |
| FP-SEC-701 | S7 | over-fetching on `GET /users/:id` (hash, CNP [Romanian personal ID number], API key) | 8.6 High | present | fixed (verified) |
| FP-SEC-702 | S7 | the price sent by the client is accepted | 7.1 High | present | fixed (verified) |
| FP-SEC-703 | S7 | race condition on withdrawal (TOCTOU), P1 | 6.0 Medium | present | fixed (verified) |
| FP-SEC-704 | S7 | SSRF in link preview to the metadata service | 8.4 High | present | fixed in the application; **condition** IMDSv2 on the infrastructure |
| FP-SEC-801 | S8 | dependencies with advisories (lodash, minimist) | 5.3 Medium | present (npm audit, Trivy) | fixed in the secure profile (npm audit 0, Trivy 0); vulnerable profile = accepted risk for the lab |

In addition, the gate found **two real defects** that nobody had planted (6.5): ZAP 10024 (the password in the URL, fixed in v3) and ZAP 10202 (forms without an anti-CSRF token, fixed in v4). The last two findings that had stayed open in secure mode, **FP-SEC-306** and **FP-SEC-408**, also went through the full cycle: found → reported → fixed → retest passed. At the end of the course, secure mode has no open finding left in the application; only the infrastructure condition of FP-SEC-704 and the accepted risk FP-SEC-801 remain, both documented in the Sign-Off.

### The QualiAdept playbook, in short

| Phase | What you do | Deliverable | Session |
|---|---|---|---|
| 1. Understand | DFD, trust boundaries, STRIDE-lite, the Attack Surface Matrix, abuse cases | the map + the prioritised threat list | S1 |
| 2. Observe | HTTP forensics, headers, errors, CORS, operational routes | the 5-minute audit | S2 |
| 3. Test identity | enumeration, rate limit, sessions, JWT, reset | the authentication matrix | S3 |
| 4. Test access | 4 accounts × 2 tenants: BOLA, BFLA, mass assignment | the RBAC matrix | S4 |
| 5. Test input | SQL/NoSQL/OS (non-destructive detection), XSS in context, CSRF, upload | detection payloads + evidence | S5–S6 |
| 6. Test data and rules | passwords, PII, secrets, invariants, states, races, SSRF | FP-SEC reports + tests | S7 |
| 7. Automate | SCA, Dependabot, CI integrity, ZAP baseline, Playwright in the gate | a green `security-gates.yml` + the vulnerable demo | S8 |
| 8. Decide and report | the QualiAdept standard, CVSS 4.0, severity vs. priority, Sign-Off | a signed Sign-Off | S8 |

![Photo 6 — The Alcatraz lighthouse at night](/images/sessions/security-testing-owasp/photos/sec_s8_lighthouse.jpg)
<span class="image-caption">**Photo 6** — The Alcatraz lighthouse (San Francisco), at night. A lighthouse does not stop storms, but it keeps lighting up the same known dangers for everyone who passes. The security gate, the alerts and the regression tests play the same role: a light that does not go out once the project is finished. Source: Stan Fong, Wikimedia Commons, licence CC BY-SA 3.0 (https://commons.wikimedia.org/wiki/File:The_Alcatraz_Lighthouse_and_Warden%27s_Mansion.jpg).</span>

#### 🎓 The course's closing message

Security is neither a phase at the end of a project nor the job of a single team. It is a property of the product that you check continuously, like performance or accessibility, and the QA engineer is the person best placed to do it: you know how to think in edge cases, how to automate, how to write a report someone can fix. From this course, keep four reflexes. **Ask "what does the code assume?"** before "which payload do I send?". **Test only where you are allowed to**, with payloads that detect without destroying. **Every finding becomes a test** that describes the secure behaviour and runs on every build. **Report to get it fixed, not to be right**: one cause per report, reproducible steps, a justified score, an argued priority. The FinPulse lab stays yours: add your own vulnerabilities to it, write their tests and use it as a training ground for everything you will learn from now on. Good luck, and see you at the next QualiAdept course!

## Bonus Chapter: Three real supply-chain incidents 📰

### B.1 event-stream / flatmap-stream (2018): the package handed to a stranger

`event-stream` was a very popular npm package (millions of downloads a week), maintained by a single author who no longer worked on it actively. In the autumn of 2018 a new user, who offered to maintain it, was given publishing rights. He then added a new dependency, `flatmap-stream`, whose version `0.1.1` contained encrypted malicious code activated only in a very precise context: the build of a bitcoin wallet application (Copay), where it tried to steal users' funds. The code was discovered in November 2018 by a developer investigating a deprecation warning, and discussed publicly in issue #116 of the project; the malicious package was removed from the registry.

**What it means for the tester:** no SCA tool had an advisory at publication time, so `npm audit` was clean. The signals were different, all checkable in an update PR (Chapter 3): a **new transitive dependency**, recently published, by a new maintainer, with no history. Classification: A06:2021 / A03:2025, A08 (integrity), CWE-506 (Embedded Malicious Code).

### B.2 polyfill.io (2024): one bought domain, more than a hundred thousand sites

The `polyfill.io` service delivered from a CDN a script that filled in missing features in old browsers; tens of thousands of sites included it directly, with `<script src="https://cdn.polyfill.io/…">`. In February 2024 the domain and the project's GitHub account were bought by a new company. In June 2024 the security firm Sansec reported that the script served by the domain had been modified to inject malicious code that redirected some mobile visitors to fraudulent sites; more than 100,000 sites included the script. The registrar suspended the domain, and Cloudflare and Fastly offered safe mirrors.

**What it means for the tester:** a script from a third-party domain runs with all the rights of your page. The test in Chapter 4 (the list of third-party resources, SRI, pinned versions, a CSP allowing only the domains needed) would have flagged the dependency as a risk before the incident. A "latest version" URL cannot have a stable SRI. Classification: A08:2021 / A08:2025, A06 / A03:2025, CWE-829 (Inclusion of Functionality from Untrusted Control Sphere).

### B.3 British Airways (2018): 22 lines of JavaScript and 15 days of skimming

Between 21 August and 5 September 2018, the attackers (attributed to *Magecart*-type groups) modified a legitimate script on the British Airways website, a Modernizr library served by the company's own servers, adding a few dozen lines that copied the data entered in the payment form and sent it to a similarly named domain controlled by the attackers. The company found out from a third party. The UK data protection authority (ICO) found that about 429,000 people were affected, including full card data for some of them, and fined the company £20 million in October 2020 (the originally proposed fine had been more than £183 million).

**What it means for the tester:** the integrity of browser code matters for your own files too. Monitoring changes to the scripts on payment pages, a CSP with a restrictive `connect-src` (the data could not have gone to a non-allowed domain), SRI for versioned static resources and alerting on changes (A09) would have shortened the 15 days. Classification: A08:2021 / A08:2025, A09, CWE-494, CWE-353.

![Photo 7 — A British Airways Boeing 777-200ER landing at Washington Dulles](/images/sessions/security-testing-owasp/photos/sec_s8_ba.jpg)
<span class="image-caption">**Photo 7** — A British Airways Boeing 777-200ER landing at Washington Dulles. The 2018 incident became one of the reference examples for the risk of modified scripts on payment pages and for GDPR fines related to web application security. Source: Acroterion, Wikimedia Commons, licence CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:British_Airways_Boeing_777-200ER_G-VIIH_IAD_VA1.jpg).</span>

::: info 🧪 Reflection exercise
For each of the three incidents, name the **automated control** from this session that would have detected it earliest (SCA, lockfile review, SRI/CSP, the CI gate, monitoring) and the **moment** at which it would have acted: at PR, at build, at deploy or in production. Which of them could not be caught by any advisory-based tool, and why?
:::

## Appendix: Solutions and hints

### Solutions to the interactive challenges (Chapter 10)

The answers follow the order of Chapter 10. Read them only after you have tried the challenge in the LMS.

#### 10.1 The Reproducible Install in CI (`sec-s8-8`)

**Accepted answers:** `npm ci`, `npm ci --ignore-scripts`, `npm ci --ignore-scripts --no-audit --no-fund`, `npm clean-install`

**Explanation:** `npm ci` (clean install) – it installs exactly the lockfile, deletes `node_modules` first and fails if the lockfile and `package.json` don't match. In the lab: `npm ci --ignore-scripts --no-audit --no-fund` (no install scripts). `npm install` / `npm i` may resolve `^`/`~` ranges to newer versions and rewrite the lockfile, and `npm update` upgrades on purpose. The lockfile is reviewed in the PR like any code: a diff of hundreds of lines for "a small update" deserves a question (typosquatting, new transitive dependencies).

#### 10.2 Built-In SCA Command for Node.js Projects (`sec-s8-1`)

**Accepted answers:** `npm audit`, `npm audit --audit-level=high`, `npm audit --omit=dev`, `npm audit --audit-level=critical`, `npm audit --audit-level=moderate`, `npm audit --json`, `npm audit --omit=dev --audit-level=high`, `npm audit --audit-level=high --omit=dev`

**Explanation:** `npm audit` sends the dependency tree from `package-lock.json` to the npm registry's advisories endpoint (data from the GitHub Advisory Database) and exits non-zero when it finds vulnerabilities at the requested level (`--audit-level=high` or `critical`), so it can fail the pipeline (A06:2021, A03:2025 Software Supply Chain Failures). `--omit=dev` skips dev dependencies. `npm audit fix` changes dependencies, so it is remediation, not a gate. `npm outdated` only shows old versions, not CVEs.

#### 10.3 Which Security Checks Can Be Automated in Playwright / API CI? (`sec-s8-2`)

**Correct answer:** A + B + C

**Explanation:** A, B, C – correct. Headers (presence and value), the 401/403 matrix with two tokens and XSS canary payloads (with a `page.on('dialog')` listener) are deterministic checks to run on every PR against the lab started in CI in SECURE mode. D – wrong: automation doesn't replace threat modelling, architecture review or manual business-logic testing. It catches regressions, not new classes of problems.

#### 10.4 QualiAdept Standard for Security Bug Reporting (`sec-s8-3`)

**Correct answer:**

1. Title + OWASP Category + Severity (e.g., [A01 BOLA] Critical — Tenant A reads Tenant B’s reports)
2. Test environment & preconditions (Staging URL, involved test accounts and roles)
3. Exact reproduction steps + `curl`/HTTP request and actual vulnerable response evidence
4. Business impact, expected secure behavior, and retest acceptance criteria

**Explanation:** A structured security report removes guesswork for developers, clarifies risk for Product, and locks in objective retest criteria.

#### 10.5 The Lifecycle of a Vulnerability in a Dependency (`sec-s8-12`)

**Correct answer:**

1. A researcher finds the problem and reports it to the maintainers (coordinated disclosure)
2. The advisory is published: a CVE + the GHSA / OSV entry, with the affected version range and the fixed version
3. SCA tools (npm audit, pip-audit, Trivy, Dependabot) start reporting the problem in projects that already have the vulnerable version
4. Dependabot opens a PR with the fixed version
5. The tests (including the gate's security tests) confirm the update breaks nothing
6. The release reaches production

**Explanation:** The order from 1.3: (1) coordinated report, (2) CVE/GHSA/OSV advisory, (3) SCA reports it (today's build fails without any code change), (4) Dependabot PR, (5) tests confirm, (6) production. The metric to track is not "how many vulnerabilities do we have" but HOW LONG it takes from (2) to (6). Ask the team how many security PRs have been open for more than 14 days and the median time to merge. A package "safe" for years can become vulnerable overnight (e.g. `lodash`, fixed in `4.18.1`), which is why SCA runs on EVERY build.

#### 10.6 Which Commands Generate an SBOM? (`sec-s8-11`)

**Correct answer:** A + C + D

**Explanation:** A, C, D – correct (table in 1.4): `npm sbom` (npm ≥ 9.5, CycloneDX or SPDX), `pip-audit … -f cyclonedx-json` and `trivy fs --format cyclonedx` write the complete inventory (name, version, source, licence, hash). B – wrong: `npm audit` reports only known vulnerabilities, not every component. E – wrong: `npm outdated` only shows packages with newer versions. An SBOM helps at release (what are we shipping?), on a new advisory (are we affected, and where?) and at audit time (which licences do we use?).

#### 10.7 Where Did A06:2021 Go in the OWASP Top 10:2025? (`sec-s8-5`)

**Correct answer:** A) In A03:2025 Software Supply Chain Failures (broadened to the whole chain).

**Explanation:** A – correct: in 2025, A06:2021 became A03:2025 Software Supply Chain Failures, which now covers the whole delivery chain: compromised dependencies, build, pipelines, distribution. Other moves worth knowing for reports: SSRF (A10:2021) goes into A01:2025, A05:2021 Misconfiguration becomes A02:2025, A02:2021 Crypto becomes A04:2025, A03:2021 Injection becomes A05:2025, A04:2021 Insecure Design becomes A06:2025, and A10:2025 is a new category (Mishandling of Exceptional Conditions). B – wrong: A10:2025 is the new category about error handling. C – wrong: A06:2025 is Insecure Design (formerly A04:2021). D – wrong: the risk was broadened, not removed.

#### 10.8 Triaging an SCA Finding (`sec-s8-9`)

**Correct answer:** D) Triage: not in production, but fixable → one ticket for this cause and an update in a PR.

**Explanation:** D – correct (2.5): question 1 (does it reach production?) → no, so lower priority. Question 2 (is there a fix?) → yes, so update in a PR. Report ONE cause per ticket with all the details, and the gate's tests confirm the update breaks nothing. A – wrong: a ticket saying "npm audit found X" without context gets ignored, and the severity in context is lower. B – wrong: development tools also run on machines and in CI with access to code and secrets, so "lower" doesn't mean "zero". C – wrong: `|| true` turns the gate into decoration (see `sec-s8-4`). E – wrong: context is expressed through the environmental metrics (CVSS-BE), argued, not through an arbitrary 0.0.

#### 10.9 The Option That Stops Install Scripts (`sec-s8-15`)

**Accepted answers:** `--ignore-scripts`, `ignore-scripts`, `npm ci --ignore-scripts`, `--ignore-scripts=true`

**Explanation:** `--ignore-scripts` – in the lab: `npm ci --ignore-scripts --no-audit --no-fund`. A `postinstall` runs arbitrary code on the runner, with access to the source and sometimes to secrets, which is exactly the mechanism of many supply-chain attacks (Bonus: event-stream). The other checks in an update PR (3.2): release notes (major version? new maintainer?), the lockfile diff (new transitive packages, typosquatting), a green gate and the finding's regression test. `--no-audit` and `--no-fund` only silence messages, and `--omit=dev` excludes dev packages, but the remaining packages' scripts still run.

#### 10.10 The Security Gate That Stops Nothing (`sec-s8-4`)

**Correct answer:** Line 4: `- run: npm audit --audit-level=high || true`

**Explanation:** Line 4: `|| true` turns any non-zero exit code of `npm audit` into 0, so the step is always green and the gate blocks no merge. Correct: `npm audit --audit-level=high` without `|| true`. Accepted exceptions are documented explicitly (advisory, reason, deadline), not hidden. The same pattern applies to Trivy (`--exit-code 1 --severity HIGH,CRITICAL`) and ZAP (`fail_action`). Lines 1–3 and 5 are normal steps: checkout, Node, lockfile install (`npm ci`), tests.

#### 10.11 Which AI Practices Are Acceptable? (`sec-s8-7`)

**Correct answer:** A + B + C

**Explanation:** A, B, C – correct: minimise the data you send (nothing secret, nothing personal), verify every idea with a reproducible test, and keep the same ethics rules as for any payload. D – wrong: an ORM doesn't prevent BOLA, mass assignment or dynamic `ORDER BY`, and AI can hallucinate guarantees. Without a test you have no evidence. E – wrong: a production token is a live secret, and sending it to an external service becomes a security incident (cf. Okta 2023, sessions leaked from HAR files).

#### 10.12 The Workflow Line That Would Have Run the Infostealer (`sec-s8-10`)

**Correct answer:** Line 6: `- uses: aquasecurity/trivy-action@v0.34.2`

**Explanation:** Line 6: `@v0.34.2` is a mutable Git tag, and the workflow runs whatever the tag points to AT THAT MOMENT. In March 2026 the tag was moved to a commit that searched the runner for secrets and sent them to the attacker. Fix: a full SHA (40 hex) + the version in a comment (`@<sha> # v0.36.0`), with Dependabot (`package-ecosystem: github-actions`) proposing updates as PRs. Lines 3 and 7 are SHA-pinned (correct). Lines 1–2 apply least privilege, line 4 keeps the token out of `.git/config`, and line 5 is a reproducible install without install scripts.

#### 10.13 What Does a Clean ZAP Baseline Report Prove? (`sec-s8-13`)

**Correct answer:** A) The passive baseline checked the public pages the spider found; API authorisation is covered by Playwright.

**Explanation:** A – correct (6.4): the baseline is PASSIVE, i.e. it only analyses responses from pages found by following links and forms. It doesn't log in on its own, doesn't guess API routes, doesn't run multi-step flows and sends no payloads. That is why the FinPulse gate also has the Playwright suite, which hits the API routes explicitly with every role. B, C – wrong: a conclusion like "the application is secure" goes beyond what the tool tested. D – wrong: active scanning (which sends payloads) is different from the baseline. E – wrong: the lab's IGNORE rules are informational (e.g. 10049, 10109) or don't fit a local lab (90004 Spectre). Each exception has a written reason, but none is an accepted security risk.

#### 10.14 Why Does the CSP Test Fail Even on SECURE? (`sec-s8-6`)

**Correct answer:** A) `headers()` has lower-case keys: `['content-security-policy']`, plus assertions on the value.

**Explanation:** A – correct: `APIResponse.headers()` returns an object with lower-cased keys (unlike `headersArray()`, which keeps the original casing), so `['Content-Security-Policy']` is always `undefined`. A useful test also checks the value: a `default-src *` CSP would pass `toBeDefined()` (see `sec-s2-4`). The same test must fail on VULNERABLE and pass on SECURE. B – wrong: the lab sends CSP on public pages too, and the problem is the key. C – wrong: headers are part of the HTTP response, whoever makes the request. D – wrong: with the wrong key the value stays `undefined`, so `toBeTruthy()` fails as well.

#### 10.15 The Test That Also Passes on Vulnerable Code (`sec-s8-14`)

**Correct answer:** Line 5: `expect(r.headers()['X-Powered-By']).toBeUndefined();`

**Explanation:** Line 5: `r.headers()` returns header names in LOWER CASE, so `['X-Powered-By']` is always `undefined` and the test also passes on vulnerable code. Correct: `r.headers()['x-powered-by']`. This is exactly the trap from 7.3: "the test must be able to fail". Run it against vulnerable mode first (or with the fix commented out), and the `vulnerable` project does this check automatically, because `knownVulnerability()` expects a failure. Lines 1–4 are right: the title carries the category, `knownVulnerability` documents the finding and the status is checked.

### Reflection exercises – hints

- **`--audit-level=critical` vs. `high` (Chapter 2):** you gain fewer blocked builds and lose every High advisory (most of the exploitable ones). The recommended combination: the gate on `high` + `--omit=dev` if dev dependencies do not reach production, plus a complete report (`--json`, all severities) archived as an artifact and reviewed weekly, with the exceptions documented.
- **"GO" instead of "GO with conditions" (Chapter 9):** a documented accepted risk has an owner, a deadline and a compensating control, and if the incident happens the team knew and decided consciously. A hidden condition turns the same problem into a surprise, with no owner, no plan and no written trace. The answer to the PO: "I can mark GO only if the two conditions become accepted risks signed by you, with a deadline."
- **The Bonus incidents:** event-stream – lockfile review in the PR (a new transitive dependency, a new maintainer), at PR time; no advisory-based tool could catch it at publication, because the advisory appeared after the discovery. polyfill.io – the inventory of third-party scripts + SRI + CSP, at build/deploy (a Playwright test or ZAP on the public pages). British Airways – a CSP with a restrictive `connect-src` (it blocks the exfiltration) and integrity monitoring of the scripts on payment pages, in production (A09).

### Final mission – reference solution for the gate test

The reference solution (added to the lab repository, `security-tests/tests/s8/mission-release-gate.spec.ts`):

```typescript
import { test, expect, knownVulnerability, USERS, IDS } from '../../lib/fixtures';

// S8 – final mission (reference solution): a "release gate" that samples one critical control per session
// and the operational surface. Every assertion describes the SECURE behaviour.
// ⚖️ Only against the local FinPulse lab (projects "secure" :3001 / "vulnerable" :3000).
test.describe('S8 mission · release gate across sessions', () => {
  test.beforeEach(async ({ lab }) => lab.reset());

  test('S2 · API responses do not fingerprint the stack', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'A05 X-Powered-By / Server version');
    const r = await request.get('/api/v1/reports', { headers: await lab.as(USERS.alice) });
    expect(r.status()).toBe(200);
    expect(r.headers()['x-powered-by']).toBeUndefined();
    expect(r.headers()['server'] ?? '').not.toMatch(/\d+\.\d+/);
  });

  for (const path of ['/.env', '/metrics', '/actuator/env']) {
    test(`S2 · operational route ${path} is not exposed (404)`, async ({ request, labMode }) => {
      knownVulnerability(labMode, `A05 exposed ${path}`);
      expect((await request.get(path)).status()).toBe(404);
    });
  }

  test('S4 · a report of another tenant is not readable (404)', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'API1 BOLA /reports/:id');
    const r = await request.get(`/api/v1/reports/${IDS.reportBeta}`, { headers: await lab.as(USERS.alice) });
    expect(r.status()).toBe(404);
  });

  test('S7 · the profile DTO has exactly three fields', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'API3 excessive data exposure');
    const r = await request.get('/api/v1/users/1001', { headers: await lab.as(USERS.alice) });
    expect(Object.keys(await r.json()).sort()).toEqual(['displayName', 'id', 'role']);
  });

  test('S7 · link preview cannot reach the cloud metadata service', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'A10 SSRF to metadata');
    const url = 'http://169.254.169.254/latest/meta-data/iam/security-credentials/finpulse-ec2-role';
    const r = await request.get(`/api/v1/link-preview?url=${encodeURIComponent(url)}`, { headers: await lab.as(USERS.alice) });
    expect(r.status()).toBe(400);
    expect(await r.text()).not.toContain('ASIAFAKEFINPULSE0001');
  });

  test('positive control · the lab info route answers in both modes', async ({ request, labMode }) => {
    const r = await request.get('/__lab/info');
    expect(r.status()).toBe(200);
    expect((await r.json()).mode).toBe(labMode);
  });
});
```

- **S2:** vulnerable responses carry `X-Powered-By: Express` and `Server: FinPulse/1.0.0 (Node.js v22)`, and `/.env`, `/metrics`, `/actuator/env` answer `200`; secure mode drops the headers and answers `404`.
- **S4:** report `1043402` belongs to Org Beta; Alice gets `200` (vulnerable) vs `404` (secure).
- **S7:** the profile has 13 fields (vulnerable) vs 3 (secure); the metadata link preview returns the fake credentials vs `400 ssrf_blocked`.
- **The positive control** (`/__lab/info`, `mode` equal to the project) passes in both: a failure elsewhere is not a stopped lab or a wrong URL.
- **Step 4 (the CI gate):** the `playwright` job in `security-gates.yml` would have stopped all three (`s2/misconfiguration`, `s4/access-control`, `s7/crypto-logic-ssrf` and the mission test), and ZAP baseline would also flag the S2 fingerprinting. In `vulnerable-demo.yml`, `playwright-vulnerable` and `zap-vulnerable` publish the expected failures and the ZAP report.
- **The bonus:** `grep -q '10038' report_md.md` on the vulnerable ZAP report catches a regression of the **tool**: a scanner gone "blind" to the missing CSP, with a green gate.
