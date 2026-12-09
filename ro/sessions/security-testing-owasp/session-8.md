# Sesiunea 8: Automatizarea Security Testing în QA — SCA, Playwright Gates, Co-Pilot AI & Playbook

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/security-testing-owasp/session-8.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="https://github.com/gdatcu/qualiadept-security-testing-owasp" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>Laborator FinPulse pe GitHub</a>
</div>

În ultimele șapte sesiuni ai învățat să găsești probleme de securitate: pe hartă (S1), în header-e (S2), în autentificare (S3) și autorizare (S4), în injecții (S5, S6), în date, bani și cereri falsificate (S7). Fiecare finding a avut un raport și un test Playwright. Sesiunea finală răspunde la întrebarea pe care ți-o va pune orice Engineering Manager: **„Cum ne asigurăm că nu se mai întâmplă?”** Răspunsul are trei părți. Prima: codul tău nu este doar codul tău, ci și sutele de pachete, imagini și acțiuni CI pe care le aduce cu el, deci le verifici automat (**SCA**, Dependabot, integritatea pipeline-ului). A doua: tot ce ai testat manual devine o **poartă automată** în CI, care oprește un release dacă un control a regresat (npm audit, Trivy, ZAP baseline, suita Playwright). A treia: un **standard comun** de raportare și o decizie formală de release, **QualiAdept Security Sign-Off**, plus un co-pilot AI folosit cu reguli clare.

**La finalul acestei sesiuni vei putea:**

- să explici lanțul de aprovizionare software (dependențe directe și tranzitive, lockfile-uri, registre, acțiuni CI, scripturi de pe CDN) și unde intră fiecare în OWASP 2021 (A06, A08) și 2025 (A03, A08);
- să rulezi și să interpretezi **npm audit**, **pip-audit** și **Trivy**, să alegi pragul corect (`--audit-level`, `--severity`) și să faci triajul unui finding SCA (reachability, fix disponibil, risc acceptat);
- să configurezi și să revizuiești **Dependabot** (actualizări de versiune vs. de securitate, grupuri, `ignore`) și să știi ce verifici într-un PR de actualizare;
- să verifici **integritatea pipeline-ului**: acțiuni fixate prin SHA, permisiuni minime, `npm ci`, semnături, SRI, folosind ca studiu de caz compromiterea `trivy-action` din martie 2026;
- să citești și să extinzi o **poartă de securitate** în GitHub Actions (`security-gates.yml`) și să deosebești un job blocant de unul demonstrativ;
- să rulezi **OWASP ZAP baseline** local și în CI, să configurezi `rules.tsv` și să faci triajul alertelor;
- să transformi orice finding într-un **test Playwright de regresie** cu proiectele `secure`/`vulnerable` și `knownVulnerability()`;
- să folosești un **co-pilot AI** pentru brainstorming, teste și rapoarte, cu guardrails care te protejează de date scurse și de răspunsuri inventate;
- să scrii un raport după **standardul QualiAdept** (CVSS 4.0, severitate vs. prioritate, retest) și să completezi un **Security Sign-Off** cu decizia GO / GO cu condiții / NO-GO.

::: danger ⚖️ Doar pe medii autorizate
Automatizarea înmulțește atât testele bune, cât și greșelile. Reguli pentru această sesiune: (1) scanerele active și pasive (ZAP, Playwright, scripturile curl) rulează **doar** pe laboratorul FinPulse pornit în același job CI sau pe laptopul tău, niciodată pe un URL de producție „ca să vedem ce iese”; (2) SCA-ul (npm audit, pip-audit, Trivy) citește doar fișierele proiectului tău și trimite către registre lista de pachete și versiuni, nu cod; (3) în prompturile AI nu ajung secrete, token-uri, date personale sau cod proprietar; (4) un pipeline de securitate are el însuși acces la secrete: îl tratezi ca pe un sistem de producție (permisiuni minime, acțiuni fixate, nicio comandă copiată orbește dintr-un README).
:::

> 💡 Știai că? În OWASP Top 10:2025, **A06:2021 Vulnerable and Outdated Components** a devenit **A03:2025 Software Supply Chain Failures**, o categorie mai largă, care acoperă tot lanțul: dependențe, sistemul de build, CI/CD și distribuția. **A08 Software and Data Integrity Failures** rămâne pe locul 8, iar **A09:2021 Security Logging and Monitoring Failures** devine **A09:2025 Security Logging and Alerting Failures**, cu accent pe alertare. Păstrăm numerotarea 2021 a programei și notăm echivalentul 2025. Comenzile cu promptul `qa@finpulse-lab:~$` sunt scripturile din `examples/s8/`; ieșirile ZAP, Trivy și Playwright vin din artifact-ele workflow-urilor laboratorului.

::: info 🧪 Laborator FinPulse: rulările CI din care vin toate ieșirile sesiunii
Toate ieșirile din această sesiune sunt **reale**, copiate din rulările GitHub Actions ale depozitului laboratorului, pe commit-ul final `175f143` (laboratorul v4, 8 decembrie 2026):

| Workflow | Rulare | Rezultat |
|---|---|---|
| `security-gates.yml` (poarta blocantă, mod SECURE) | https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083 | ✅ npm audit `found 0 vulnerabilities` · Trivy 0 · Playwright **239/239** · ZAP `FAIL-NEW: 0` `WARN-NEW: 0` `IGNORE: 6` `PASS: 65` · Docker build + smoke |
| `vulnerable-demo.yml` (demonstrativ, mod VULNERABLE) | https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363 | ✅ npm audit: lodash *high*, minimist *critical* · Trivy 7 CVE · Playwright **180** eșecuri așteptate + 56 trecute + 3 sărite, **0** neașteptate · ZAP 19 tipuri de alerte |
| `transcripts.yml` (scripturile `examples/`) | https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303 | ✅ 72 de scripturi × 2 moduri = 144 de transcrieri, toate cu cod de ieșire 0 |

Valorile volatile (nonce-uri CSP, token-uri, date, durate) diferă la fiecare rulare; la fel, numărul de advisory-uri raportate de SCA crește în timp, pe măsură ce se publică vulnerabilități noi. Ieșirile de mai jos sunt cele din 8 decembrie 2026.
:::

## Capitolul 1: Lanțul de aprovizionare software, văzut de un tester 🔗

::: info 🧠 Perspectivă
În cursul de Linux ai instalat pachete cu `apt`, în cursul de Python cu `pip`, în cursurile de automatizare cu `npm` și Maven. De fiecare dată ai adus în proiect cod scris de altcineva, pe care nu l-ai citit. Asta nu este o problemă în sine: nimeni nu poate citi tot. Problema apare când nu știi **ce** ai adus, **de unde** și **dacă s-a schimbat** de la ultima verificare. Pentru un tester de securitate, lanțul de aprovizionare este încă o graniță de încredere din Sesiunea 1, doar că este traversată de cod, nu de cereri HTTP.
:::

### 1.1 Ce intră în aplicația ta fără să-l scrii tu

![Fig. 1 — Lanțul de aprovizionare al FinPulse: de unde vine codul care ajunge în producție](/images/sessions/security-testing-owasp/sec_s8/fig01_supply_chain_map.png)
<span class="image-caption">**Fig. 1** — Lanțul de aprovizionare al FinPulse: de unde vine codul care ajunge în producție:</span>

- **Dependențele directe** din `package.json` (Express, jsonwebtoken, multer, sql.js, lodash, minimist) și **dependențele lor tranzitive**, adică pachetele de care depind acestea, de obicei de câteva ori mai multe.
- **Registrul** (npmjs.com, PyPI) și **lockfile-ul** (`package-lock.json`), care fixează versiunea exactă și hash-ul de integritate al fiecărui pachet.
- **Sistemul de build și CI**: runner-ele GitHub Actions, acțiunile terților (`actions/checkout`, `aquasecurity/trivy-action`, `zaproxy/action-baseline`), imaginile Docker de bază (`node:22`).
- **Livrarea către browser**: scripturile și foile de stil încărcate de pe CDN-uri sau de la terți (analytics, chat, plăți).
- **Concluzia:** fiecare săgeată din figură este un loc în care un atacator poate introduce cod (o versiune nouă malițioasă, un tag mutat, un domeniu cumpărat) sau în care o vulnerabilitate cunoscută poate rămâne nereparată. SCA-ul vede doar o parte din imagine: dependențele declarate.

### 1.2 Dependențele tranzitive și lockfile-ul

![Fig. 2 — Arborele de dependențe: o singură linie în package.json, zeci de pachete în node_modules](/images/sessions/security-testing-owasp/sec_s8/fig02_dependency_tree.png)
<span class="image-caption">**Fig. 2** — Arborele de dependențe: o singură linie în package.json, zeci de pachete în node_modules:</span>

- `express` aduce cu el zeci de pachete (`body-parser`, `qs`, `cookie`, `debug`, …). O vulnerabilitate în `qs` te afectează chiar dacă nu ai scris niciodată `require('qs')`.
- **Lockfile-ul** fixează fiecare nod din arbore: versiunea exactă, sursa și câmpul `integrity` (un hash SHA-512 al arhivei). `npm ci` instalează **exact** lockfile-ul și eșuează dacă acesta nu corespunde cu `package.json`; `npm install` îl poate modifica.
- Intervalele de versiuni (`^5.1.0`, `~1.4.7`) permit actualizări automate la instalare; versiunile exacte (`4.17.15`) nu. Profilul vulnerabil al FinPulse fixează intenționat `lodash 4.17.15` și `minimist 1.2.5`.
- **Concluzia:** în CI folosești mereu `npm ci` (instalare reproductibilă), iar lockfile-ul se revizuiește în PR ca orice cod. Un diff de lockfile cu sute de linii pentru „o mică actualizare” merită o întrebare.

### 1.3 Ciclul de viață al unei vulnerabilități cunoscute

![Fig. 3 — De la descoperire la producție: ciclul de viață al unei vulnerabilități într-o dependență](/images/sessions/security-testing-owasp/sec_s8/fig03_vuln_lifecycle.png)
<span class="image-caption">**Fig. 3** — De la descoperire la producție: ciclul de viață al unei vulnerabilități într-o dependență:</span>

- **(1)** Un cercetător descoperă problema și o raportează mentenanților (*coordinated disclosure*). **(2)** Se publică un advisory: un identificator **CVE** și, pentru ecosistemele open-source, o intrare **GHSA** în GitHub Advisory Database și în **OSV**, cu intervalul de versiuni afectate și versiunea reparată.
- **(3)** Uneltele SCA (npm audit, pip-audit, Trivy, Dependabot) încep să raporteze problema **în proiectele care au deja versiunea vulnerabilă**: nimic nu s-a schimbat în codul tău, dar build-ul de azi pică.
- **(4)** Dependabot deschide un PR cu versiunea reparată; **(5)** testele (inclusiv cele de securitate) confirmă că actualizarea nu strică nimic; **(6)** release-ul ajunge în producție.
- **Concluzia:** metrica pe care o urmărești nu este „câte vulnerabilități avem”, ci **cât durează de la (2) la (6)**. ProxyLogon (S7, Bonus) a arătat ce se întâmplă când pasul (6) durează săptămâni.

> 💡 Știai că? Un pachet „sigur” de ani de zile poate deveni vulnerabil peste noapte. `lodash 4.17.21` a fost ultima versiune 4.x timp de câțiva ani și era considerată reparată; apoi au apărut advisory-uri noi: CVE-2025-13465 (prototype pollution în `_.unset` și `_.omit`, reparat în `4.17.23`) și CVE-2026-4800 (execuție de cod prin cheile din `imports` ale `_.template`, reparat în `4.18.0`). În decembrie 2026, `npm audit` raportează intervalul afectat `lodash <=4.17.23` și propune `4.18.1` (versiunea `4.18.0` a fost depreciată). Exact de aceea SCA-ul rulează la **fiecare** build și nu doar la adăugarea unei dependențe. Profilul securizat al laboratorului are `lodash 4.18.1` și `minimist 1.2.8`.

![Foto 1 — Eticheta nutrițională standardizată a FDA (formatul din 2016)](/images/sessions/security-testing-owasp/photos/sec_s8_nutrition.jpg)
<span class="image-caption">**Foto 1** — Eticheta nutrițională standardizată a FDA (formatul din 2016). Un SBOM (Software Bill of Materials) este „eticheta cu ingrediente” a unei aplicații: lista completă a componentelor și a versiunilor lor, într-un format standard (CycloneDX, SPDX), pe care o poate citi orice unealtă. Fără ea, nu poți răspunde la întrebarea „suntem afectați?” când apare un advisory nou. Sursa: U.S. Food and Drug Administration, Wikimedia Commons, licență domeniu public (https://commons.wikimedia.org/wiki/File:FDA_Nutrition_Facts_Label_2016.png).</span>

### 1.4 SBOM: lista de ingrediente

Un **SBOM** listează fiecare componentă (nume, versiune, sursă, licență, hash) într-un format standard. Este util în trei momente: la release (ce livrăm?), la un advisory nou (suntem afectați, și unde?) și la audit (ce licențe folosim?). Uneltele din această sesiune îl pot genera:

| Unealtă | Comandă (exemple, din documentația oficială) | Format |
|---|---|---|
| npm (≥ 9.5) | `npm sbom --sbom-format cyclonedx` | CycloneDX / SPDX |
| pip-audit | `pip-audit -r requirements.txt -f cyclonedx-json` | CycloneDX |
| Trivy | `trivy fs --format cyclonedx --output sbom.json .` | CycloneDX / SPDX |

::: tip 💡 Analogia QualiAdept: bucătăria restaurantului
Codul scris de echipa ta este rețeta. Dependențele sunt ingredientele cumpărate de la furnizori. Un restaurant serios nu gustă fiecare sac de făină, dar **știe** de la cine l-a cumpărat, ce lot este și ce scrie pe etichetă (SBOM), verifică sigiliul la recepție (integritatea, hash-ul din lockfile), primește alerte de retragere a lotului de la autoritate (advisory-urile CVE/GHSA) și are o procedură pentru a scoate rapid produsul din meniu (Dependabot + CI). Testerul de securitate verifică dacă procedura chiar funcționează, nu doar dacă este scrisă.
:::

## Capitolul 2: SCA în practică: npm audit, pip-audit și Trivy 📦

::: info 🧠 Perspectivă
**SCA** (*Software Composition Analysis*) compară lista componentelor tale cu bazele de date de vulnerabilități cunoscute. Este cea mai ieftină verificare de securitate pe care o poți automatiza: rulează în câteva secunde, nu are nevoie de aplicația pornită și găsește probleme reale. Este și cea mai zgomotoasă: raportează orice advisory pentru orice versiune, indiferent dacă aplicația folosește sau nu funcția vulnerabilă. Munca testerului este triajul.
:::

### 2.1 Cele trei unelte gratuite ale sesiunii

![Fig. 4 — Uneltele SCA ale sesiunii: ce scanează, de unde iau datele, cum le folosești în CI](/images/sessions/security-testing-owasp/sec_s8/fig04_sca_tools.png)
<span class="image-caption">**Fig. 4** — Uneltele SCA ale sesiunii: ce scanează, de unde iau datele, cum le folosești în CI:</span>

- **npm audit** este integrat în npm: trimite registrului lista pachetelor și versiunilor din lockfile (endpoint-ul *bulk advisory*) și primește advisory-urile potrivite. Pragul de eșec se setează cu `--audit-level` (`low`, `moderate`, `high`, `critical`); opțiunea schimbă **doar** codul de ieșire, nu și raportul.
- **pip-audit** (PyPA) auditează mediul curent sau un fișier `requirements.txt`, folosind Python Packaging Advisory Database (prin API-ul PyPI) sau OSV (`-s osv`). Are ieșire JSON (`-f json`), poate genera SBOM și poate propune reparații (`--fix`).
- **Trivy** (Aqua Security) scanează sisteme de fișiere, imagini de container și repository-uri, pentru vulnerabilități, secrete, configurări greșite și licențe (`--scanners`). Este util pentru că acoperă mai multe ecosisteme dintr-o singură comandă (npm, pip, Maven, Go, pachetele sistemului de operare din imagine).
- **Concluzia:** în CI rulezi cel puțin unealta nativă a ecosistemului (npm audit / pip-audit) și o unealtă transversală (Trivy) pe imaginea care ajunge în producție.

| Opțiune | npm audit | pip-audit | Trivy |
|---|---|---|---|
| Prag de eșec | `--audit-level=high` | `--strict` (eșuează și la erori de colectare); orice vulnerabilitate → cod ≠ 0 | `--severity HIGH,CRITICAL --exit-code 1` |
| Doar producție | `--omit=dev` | auditezi fișierul de producție | — |
| Fără instalare | `--package-lock-only` | `--no-deps` / `--disable-pip` (cu versiuni fixate) | `trivy fs` citește lockfile-ul |
| Ieșire pentru unelte | `--json` | `-f json`, `-f cyclonedx-json` | `--format json`, `sarif`, `cyclonedx` |
| Ignorare documentată | (nu are; folosești overrides sau excepții în proces) | `--ignore-vuln ID` | `.trivyignore`, `--ignore-unfixed` |

### 2.2 Laborator: npm audit pe cele două profiluri FinPulse

Laboratorul are două profiluri de dependențe: `lab/package.json` (vulnerabil, cu `lodash 4.17.15` și `minimist 1.2.5` fixate intenționat) și `lab/profiles/secure/package.json` (aceleași dependențe, cu versiunile reparate). Scriptul alege profilul după `BASE`: `:3000` → vulnerabil, `:3001` → securizat. Comenzile folosesc `--package-lock-only`, deci auditează lockfile-ul fără să instaleze nimic.

::: info 🧪 Laborator FinPulse: npm audit, profilul vulnerabil vs. securizat
```console
qa@finpulse-lab:~$ echo "profil: $PROFILE"
profil: vulnerable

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

Aceleași comenzi pe profilul securizat:

```console
qa@finpulse-lab:~$ echo "profil: $PROFILE"
profil: secure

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

- **`npm ls`** arată de unde vin cele două pachete: `lodash@4.17.15` și `minimist@1.2.5` sunt dependențe **directe** în profilul vulnerabil (`lodash@4.18.1` și `minimist@1.2.8` în cel securizat). În proiectele reale, pachetul vulnerabil este de cele mai multe ori **tranzitiv**, iar `npm ls <pachet>` îți arată lanțul complet până la dependența directă care îl aduce.
- **`npm audit --audit-level=high`**, profilul vulnerabil: `lodash <=4.17.23` cu severitatea **high** și **cinci** advisory-uri GHSA (command injection, prototype pollution, ReDoS, injecție de cod prin `_.template`, prototype pollution în `_.unset`/`_.omit`/`_.pullAt`), plus `minimist 1.0.0 - 1.2.5` cu severitatea **critical** (GHSA-xvch-5gv4-984h, adică CVE-2021-44906). Linia finală, `2 vulnerabilities (1 high, 1 critical)`, numără **pachete**, nu advisory-uri: cele cinci advisory-uri lodash sunt raportate ca o singură vulnerabilitate *high*. Codul de ieșire este **1**: o poartă CI ar opri build-ul.
- **`fix available via npm audit fix --force`** și **`Will install lodash@4.18.1, which is outside the stated dependency range`**: profilul vulnerabil fixează versiunile exacte (`"lodash": "4.17.15"`), deci reparația iese din intervalul declarat și npm cere `--force`. Într-un proiect real nu rulezi `--force` în CI: modifici `package.json` într-un PR, cu poarta verde ca dovadă (exact diferența dintre cele două profiluri ale laboratorului).
- **Profilul securizat:** `found 0 vulnerabilities` și codul de ieșire **0**.
- **Rezumatul JSON** (`.metadata.vulnerabilities`): `{"high":1,"critical":1,"total":2}` în vulnerabil și `"total":0` în securizat. Este forma pe care o pui într-un dashboard sau într-un raport de Sign-Off.
- **Lista pe pachete** (`.vulnerabilities`) are, pentru fiecare pachet, severitatea și intervalul afectat (`lodash high <=4.17.23`, `minimist critical 1.0.0 - 1.2.5`); în securizat lista este goală. Câmpul `fixAvailable` din JSON-ul complet spune dacă `npm audit fix` poate repara automat și dacă reparația iese din intervalul declarat sau este o versiune *major* (care poate strica API-ul).

Varianta din CI a laboratorului este jobul `sca-vulnerable` din `vulnerable-demo.yml`, care salvează raportul ca artifact:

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

Raportul din artifact (rularea https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363) este identic cu transcrierea de mai sus: aceeași bază de advisory-uri, interogată în aceeași zi. Pe profilul securizat, artifact-ul `npm-audit-secure` din poarta blocantă (rularea 48085329083) conține o singură linie: `found 0 vulnerabilities`.
:::

### 2.3 Laborator: pip-audit pe un requirements.txt de demonstrație

FinPulse este o aplicație Node.js, dar majoritatea echipelor de QA au și proiecte Python (framework-uri de testare, scripturi de date, servicii). Fișierul `examples/s8/python/requirements-demo.txt` fixează intenționat patru versiuni vechi, cu vulnerabilități publicate. Scriptul creează un mediu virtual temporar, instalează `pip-audit` și auditează fișierul fără să instaleze pachetele din el (`--no-deps --disable-pip`, posibil pentru că toate versiunile sunt fixate cu `==`). Comenzile nu depind de modul laboratorului.

::: info 🧪 Laborator FinPulse: pip-audit pe dependențe Python fixate
```console
qa@finpulse-lab:~$ cat python/requirements-demo.txt
# QualiAdept · Sesiunea 8 · requirements de DEMONSTRAȚIE cu versiuni vechi,
intenționat vulnerabile
# ⚖️ Nu instala aceste versiuni într-un proiect real; fișierul există doar ca să-l
auditezi cu pip-audit.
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

- **Rezultatul real:** `pip-audit 2.10.1` raportează `Found 51 known vulnerabilities in 4 packages` și codul de ieșire **1**. Pe fiecare rând: pachetul, versiunea, identificatorul advisory-ului (aici toate din baza PyPA, `PYSEC-…`) și versiunea reparată (*Fix Versions*; `1.26.19,2.2.2` înseamnă „oricare dintre cele două ramuri”).
- **Citește lista înainte să numeri:** aproape fiecare identificator apare de **două ori** (de exemplu `PYSEC-2018-28` la `requests`). Cele 51 de rânduri corespund de fapt la **26 de identificatori distincți**: 5 la `requests`, 13 la `urllib3`, 2 la `pyyaml`, 6 la `jinja2`. Într-un raport sau într-un tichet numeri advisory-urile distincte (`jq '[.dependencies[].vulns[].id] | unique | length'`), nu rândurile.
- Cele două linii `WARNING` nu sunt erori: `--no-deps` funcționează, dar pip-audit recomandă dependențe fixate **cu hash** (`pip-compile --generate-hashes`), adică echivalentul câmpului `integrity` din lockfile-ul npm (1.2).
- Ieșirea JSON, filtrată cu `jq`, dă pentru fiecare dependență lista de identificatori (cu aceleași duplicate): o poți atașa la raportul de Sign-Off sau o poți compara între două build-uri. Scriptul nu depinde de modul laboratorului: transcrierea pe modul securizat este identică.
- **Reparația** nu este „ultima versiune din toate”: alegi versiunea minimă reparată compatibilă cu proiectul (coloana *Fix Versions*) și rulezi suita de teste. `pip-audit --fix` face asta automat pentru mediul curent, dar într-un proiect real modifici fișierul de dependențe și treci prin PR.
:::

### 2.4 Trivy: o singură comandă pentru mai multe ecosisteme

Trivy nu face parte din imaginea runner-ului de transcrieri, așa că laboratorul îl rulează prin acțiunea oficială în ambele workflow-uri: blocant pe profilul securizat (`security-gates.yml`, jobul `trivy`) și raport fără blocare pe profilul vulnerabil (`vulnerable-demo.yml`). Comanda echivalentă, dacă ai Trivy instalat local:

```bash
trivy fs --scanners vuln --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 lab/profiles/secure
trivy fs --scanners vuln,secret --severity MEDIUM,HIGH,CRITICAL --exit-code 0 --format table lab
```

Raportul din CI pentru profilul vulnerabil (artifact `sca-vulnerable`, rularea https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363, Trivy 0.70, `--severity MEDIUM,HIGH,CRITICAL`). Începutul raportului, exact cum apare:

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

Tabelul de detaliu (în raport este desenat cu borduri, pe 130 de coloane; aici îl redăm în format tabel, cu aceleași valori):

| Library | Vulnerability | Severity | Installed | Fixed Version | Title (din raport) |
|---|---|---|---|---|---|
| lodash | CVE-2020-8203 | HIGH | 4.17.15 | 4.17.19 | prototype pollution in zipObjectDeep function |
| lodash | CVE-2021-23337 | HIGH | 4.17.15 | 4.17.21 | command injection via template |
| lodash | CVE-2026-4800 | HIGH | 4.17.15 | 4.18.0 | Arbitrary code execution via untrusted input in template imports |
| lodash | NSWG-ECO-516 | HIGH | 4.17.15 | >=4.17.19 | Allocation of Resources Without Limits or Throttling |
| lodash | CVE-2020-28500 | MEDIUM | 4.17.15 | 4.17.21 | ReDoS via the toNumber, trim and trimEnd functions |
| lodash | CVE-2025-13465 | MEDIUM | 4.17.15 | 4.17.23 | prototype pollution in _.unset and _.omit functions |
| minimist | CVE-2021-44906 | CRITICAL | 1.2.5 | 1.2.6, 0.2.4 | prototype pollution |

Poarta blocantă rulează aceeași unealtă pe `lab/profiles/secure`, cu `--severity HIGH,CRITICAL --exit-code 1`; artifact-ul `trivy-secure` din rularea 48085329083 are o singură țintă: `package-lock.json │ npm │ 0`.

- **Același lockfile, două numărători:** npm audit raportează **2** vulnerabilități (câte una pe pachet), Trivy **7** (câte una pe identificator: șase pentru lodash, una pentru minimist). Ambele sunt corecte; în raportul tău spui ce ai numărat.
- **Versiunea reparată diferă pe rând:** pentru a închide toate cele șase rânduri lodash ai nevoie de maximul coloanei *Fixed Version* (`4.18.0`); npm propune `4.18.1`, pentru că `4.18.0` a fost depreciată. `NSWG-ECO-516` este un identificator vechi al Node Security Working Group (advisory npm 1523), nu un CVE.
- Trivy a scanat tot folderul `lab/`, deci a găsit și lockfile-ul profilului securizat (`profiles/secure/package-lock.json`, **0**): un singur raport arată ambele profiluri.

- **`--scanners vuln`** limitează scanarea la vulnerabilități; implicit, Trivy caută și **secrete** în fișiere, util pentru a prinde un `.env` comis din greșeală (S2).
- **`--ignore-unfixed`** ascunde vulnerabilitățile pentru care nu există încă o versiune reparată. Este o alegere de politică: poarta blochează doar ce poți repara azi, iar restul intră în lista de riscuri acceptate din Sign-Off.
- Pe o imagine de container (`trivy image finpulse:1.0.0`), Trivy vede și pachetele sistemului de operare din imaginea de bază, pe care npm audit nu le vede.

![Foto 2 — Ecranele unui scaner de bagaje cu raze X, pe aeroportul Suvarnabhumi din Bangkok](/images/sessions/security-testing-owasp/photos/sec_s8_luggage.jpg)
<span class="image-caption">**Foto 2** — Ecranele unui scaner de bagaje cu raze X, pe aeroportul Suvarnabhumi din Bangkok. SCA-ul este scanerul de bagaje al pipeline-ului: nu deschide fiecare valiză, dar recunoaște rapid obiectele cunoscute ca periculoase. Iar ca orice scaner, are nevoie de un om care decide ce alarme sunt reale. Sursa: User:Mattes, Wikimedia Commons, licență domeniu public (https://commons.wikimedia.org/wiki/File:Luggage_screening_at_VTBS.JPG).</span>

### 2.5 Triajul unui finding SCA

Un raport SCA cu 40 de rânduri nu înseamnă 40 de bug-uri. Pentru fiecare rând răspunzi, în ordine, la cinci întrebări:

| # | Întrebare | Unde găsești răspunsul | Decizie tipică |
|---|---|---|---|
| 1 | Pachetul ajunge în producție? | `npm ls`, `--omit=dev`, imaginea finală | doar în dev/test → prioritate mică |
| 2 | Există o versiune reparată? | `fixAvailable`, *Fix Versions*, advisory | da → actualizare în PR; nu → risc acceptat cu termen |
| 3 | Codul nostru atinge funcția vulnerabilă? | advisory (funcția afectată), căutare în cod, teste | nu → prioritate redusă, dar se repară oricum |
| 4 | Input-ul atacatorului ajunge acolo? | DFD-ul din S1, granițele de încredere | da → severitatea din advisory se aplică |
| 5 | Ce spune scorul în contextul nostru? | CVSS din advisory + mediul nostru | recalculezi cu metricile de mediu dacă e cazul |

::: warning 🕵️ Ochiul de Tester: Nu raporta „npm audit a găsit 12 vulnerabilități”
Un raport de tipul „SCA: 12 vulnerabilități” este ignorat în a doua săptămână. Raportează **o singură cauză** pe tichet, cu pachetul, versiunea, advisory-ul (CVE/GHSA), calea în arbore (`npm ls`), dacă ajunge în producție, versiunea reparată și testul care dovedește că actualizarea nu strică aplicația. Pentru FinPulse vulnerabil: un tichet pentru `minimist` (critic, reparat în `1.2.6`) și unul pentru `lodash` (mai multe advisory-uri, reparate în `4.18.1`), fiecare cu rezultatul suitei Playwright după actualizare.
:::

::: info 🧪 Exercițiu de reflexie
Echipa ta propune să ruleze `npm audit --audit-level=critical` în CI, „ca să nu blocăm build-ul pentru nimicuri”. Ce câștigi și ce pierzi față de `--audit-level=high`? Cum ai combina pragul din CI cu un raport complet, nefiltrat, pe care îl revizuiește cineva săptămânal?
:::

## Capitolul 3: Dependabot și actualizările controlate 🔄

::: info 🧠 Perspectivă
SCA-ul îți spune că ai o problemă; cineva trebuie să o și repare, repetat, pentru zeci de dependențe, fără să strice aplicația. **Dependabot** (integrat în GitHub) automatizează partea mecanică: urmărește advisory-urile și versiunile noi și deschide pull request-uri cu actualizările. Pentru QA, fiecare PR Dependabot este o mică schimbare de cod care trebuie testată, iar suita de securitate din această sesiune este exact plasa de siguranță care face actualizările frecvente posibile.
:::

### 3.1 Două mecanisme diferite: alerte/actualizări de securitate și actualizări de versiune

| Mecanism | Ce face | Unde se configurează |
|---|---|---|
| **Dependabot alerts** | semnalează în tab-ul *Security* dependențele cu advisory-uri cunoscute | setările repository-ului (*Code security*) |
| **Dependabot security updates** | deschide automat PR-uri care repară o alertă, la versiunea minimă reparată | setările repository-ului |
| **Dependabot version updates** | deschide PR-uri periodice pentru versiuni noi, chiar fără advisory | fișierul `.github/dependabot.yml` |

Fișierul `dependabot.yml` al laboratorului (copiat exact din depozit):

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

![Fig. 5 — Fluxul unei actualizări Dependabot, de la advisory la merge](/images/sessions/security-testing-owasp/sec_s8/fig05_dependabot_flow.png)
<span class="image-caption">**Fig. 5** — Fluxul unei actualizări Dependabot, de la advisory la merge:</span>

- **`version: 2`** și lista **`updates`** sunt obligatorii; fiecare intrare are `package-ecosystem` (`npm`, `pip`, `docker`, `github-actions`…), `directory` (unde stă manifestul) și `schedule.interval` (`daily`, `weekly`, `monthly`…).
- Laboratorul are **patru** intrări: profilul vulnerabil (`/lab`), profilul securizat (`/lab/profiles/secure`), suita de teste (`/security-tests`, cu Playwright, TypeScript și `@types/node` **grupate** într-un singur PR) și acțiunile GitHub (`github-actions`), pentru ca SHA-urile fixate să primească și ele actualizări.
- **`ignore`** pe `lodash` și `minimist` în profilul vulnerabil: versiunile vechi sunt intenționate. În proiectele reale, orice `ignore` are nevoie de un motiv scris și de un termen, exact ca un risc acceptat în Sign-Off.
- **`ignore` cu `update-types`** pe `@noble/hashes`: o poveste reală din laborator. Pe 8 decembrie 2026, Dependabot a deschis un PR care urca `@noble/hashes` la `2.4.0`, o versiune *major* care renunță la API-ul CommonJS folosit de laborator; poarta `security-gates.yml` a picat pe PR, deci actualizarea **nu** a ajuns în `main`. Răspunsul nu a fost „dezactivăm poarta”, ci o regulă îngustă (doar `version-update:semver-major`, cu motivul în comentariu) și migrarea manuală a versiunilor majore. Actualizările minore și de securitate continuă să vină automat.
- **Concluzia:** PR-ul Dependabot trece prin aceeași poartă CI ca orice alt PR (Capitolul 5). Dacă poarta este verde și diff-ul are sens, merge-ul poate fi rapid; dacă pica, ai prins o regresie înainte de producție.

### 3.2 Ce verifici într-un PR de actualizare

1. **Release notes și changelog:** este o reparație de securitate, o versiune *major* (posibil cu schimbări de API), un pachet abandonat sau preluat de alt mentenant (Bonus: event-stream)?
2. **Diff-ul lockfile-ului:** se schimbă doar pachetul așteptat sau apar dependențe tranzitive noi, necunoscute? Un pachet nou cu un nume asemănător cu unul cunoscut (*typosquatting*) este un semnal de alarmă.
3. **Scripturile de instalare:** pachetul nou are `postinstall`? În CI, laboratorul instalează cu `npm ci --ignore-scripts`, deci scripturile de instalare nu rulează.
4. **Poarta CI:** npm audit, Trivy, suita Playwright `secure` și ZAP baseline trebuie să fie verzi.
5. **Testul de regresie al finding-ului:** dacă actualizarea repară un advisory raportat de tine, testul asociat trebuie să existe și să treacă.

::: warning 🕵️ Ochiul de Tester: Măsoară timpul, nu doar numărul
Cere echipei două cifre lunare: **câte PR-uri Dependabot de securitate sunt deschise de peste 14 zile** și **timpul median de la deschidere la merge**. Un proiect cu zero alerte, dar cu PR-uri de securitate vechi de trei luni, nu are o problemă de unelte, ci una de proces. Cifrele intră direct în secțiunea „Dovezi automate” a Sign-Off-ului.
:::

## Capitolul 4: Integritatea pipeline-ului și a codului livrat (A08) 🔏

::: info 🧠 Perspectivă
**A08:2021 Software and Data Integrity Failures** (păstrată ca **A08:2025**) privește presupunerea că un cod sau o dată nu au fost modificate pe drum: o actualizare, o dependență, un script încărcat de pe CDN, un artefact de build, o acțiune CI. Spre deosebire de A06, aici nu există neapărat o vulnerabilitate cunoscută: există un **canal de încredere** care poate fi deturnat. Pentru tester, întrebarea este: „dacă cineva înlocuiește această componentă cu una malițioasă, observă cineva înainte să ruleze?”.
:::

### 4.1 Studiu de caz: tag-urile `trivy-action`, martie 2026

Pe 19 martie 2026, un atacator a folosit credențiale compromise ale proiectului Trivy ca să publice o versiune malițioasă a binarului (`v0.69.4`) și să **forțeze 76 din cele 77 de tag-uri** ale acțiunii `aquasecurity/trivy-action`, plus toate cele 7 tag-uri ale `aquasecurity/setup-trivy`, către commit-uri cu un *infostealer* (advisory GHSA-69fq-xp46-6x23, **CVE-2026-33634**). Codul malițios rula înaintea scanării legitime și căuta în runner secrete (memoria procesului, chei SSH, credențiale cloud, token-uri Kubernetes, fișiere `.env`), pe care le trimitea către infrastructura atacatorului. Fereastra de expunere pentru acțiune a fost de aproximativ 12 ore.

![Fig. 6 — Tag mutabil vs. SHA fixat: de ce `@v0.34.2` a rulat codul atacatorului, iar `@<sha>` nu](/images/sessions/security-testing-owasp/sec_s8/fig06_tag_vs_sha.png)
<span class="image-caption">**Fig. 6** — Tag mutabil vs. SHA fixat: de ce `@v0.34.2` a rulat codul atacatorului, iar `@<sha>` nu:</span>

- Un **tag** Git (`v0.34.2`) este o etichetă care poate fi mutată pe alt commit de oricine are drept de scriere în repository (*force-push*). Un workflow cu `uses: aquasecurity/trivy-action@v0.34.2` rulează ce indică tag-ul **în acel moment**.
- Un **SHA complet** (40 de caractere hex) identifică un singur commit, imutabil. Un workflow fixat pe un SHA sigur nu a fost afectat de mutarea tag-urilor (cu nuanța din advisory pentru commit-urile foarte vechi, care descărcau la rândul lor `setup-trivy` după tag).
- Advisory-ul indică drept sigure, între altele, tag-ul `0.35.0` al acțiunii (protejat de funcția *immutable releases* a GitHub, activată înainte de publicare) și fixarea pe SHA-uri sigure.
- **Concluzia:** acțiunile terților se fixează pe SHA complet, cu versiunea într-un comentariu (`@ed142f… # v0.36.0`), iar Dependabot (`package-ecosystem: github-actions`) propune actualizările ca PR-uri revizuibile. Exact așa arată workflow-urile laboratorului.

> 💡 Știai că? Ironia incidentului este că unealta compromisă era un **scaner de securitate**, rulat tocmai în pipeline-urile cele mai atente la securitate. Un scaner are de obicei acces la tot codul și, de multe ori, la secretele pipeline-ului: este unul dintre cei mai privilegiați „utilizatori” din CI. Primul comentariu din `security-gates.yml` al laboratorului face trimitere chiar la acest incident.

### 4.2 Controalele de integritate pe care le verifici în orice pipeline

Antetul workflow-ului de securitate al laboratorului:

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

| Control | Ce verifici | În FinPulse |
|---|---|---|
| Acțiuni fixate pe SHA | niciun `uses: …@v1` / `@main` pentru acțiuni de la terți | toate acțiunile au SHA + comentariu cu versiunea |
| Permisiuni minime | `permissions: contents: read` la nivel de workflow; drepturi în plus doar pe job | `contents: read` global |
| Fără credențiale persistente | `actions/checkout` cu `persist-credentials: false` | prezent în fiecare job |
| Instalare reproductibilă | `npm ci` (lockfile exact), `--ignore-scripts` unde se poate | `npm ci --ignore-scripts --no-audit --no-fund` |
| Integritatea pachetelor | `npm audit signatures` verifică semnăturile registrului și atestările de proveniență | recomandat ca pas suplimentar |
| Declanșatori siguri | atenție la `pull_request_target` și la input-uri din PR-uri externe folosite în `run:` | doar `push`, `pull_request`, `workflow_dispatch` |
| Secrete | secretele nu apar în log-uri, nu sunt disponibile pentru PR-uri din fork-uri | laboratorul nu folosește secrete |

### 4.3 Laborator: scripturile încărcate de pagini și SRI

În browser, integritatea se verifică prin **Subresource Integrity (SRI)**: atributul `integrity="sha384-…"` pe `<script>` sau `<link>` cere browserului să refuze resursa dacă hash-ul nu corespunde. Este exact controlul care ar fi limitat incidentele polyfill.io și British Airways din Bonus, pentru scripturile de pe domenii terțe. FinPulse nu încarcă nicio resursă de la terți, iar laboratorul arată cum verifici asta:

::: info 🧪 Laborator FinPulse: scripturi, nonce și SRI, vulnerabil vs. securizat
```console
qa@finpulse-lab:~$ curl -s "http://localhost:3000/login" | grep -oE \
  "<script[^>]*>|<link[^>]*>"
<link rel="stylesheet" href="/static/app.css">
<script nonce="JkLUMOsy+lQMVXiS56I4oA==">

qa@finpulse-lab:~$ curl -s -o /dev/null -D - "http://localhost:3000/login" | grep \
  -i "^content-security-policy" | tr -d "\r" | cut -c1-140

qa@finpulse-lab:~$ curl -s "http://localhost:3000/login" | grep -c "integrity=" ; \
  echo "(scripturi externe cu SRI: 0 – FinPulse nu încarcă resurse de la terți)"
0
(scripturi externe cu SRI: 0 – FinPulse nu încarcă resurse de la terți)
```

Aceleași cereri pe modul securizat:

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
  echo "(scripturi externe cu SRI: 0 – FinPulse nu încarcă resurse de la terți)"
0
(scripturi externe cu SRI: 0 – FinPulse nu încarcă resurse de la terți)
```

- **Scripturile și stilurile:** în ambele moduri, pagina de login are un singur `<script nonce="…">` inline și o foaie de stil locală (`/static/app.css`); nicio resursă de pe alt domeniu, deci `grep -c "integrity="` dă `0`, iar asta este corect. Pentru o resursă locală, SRI nu este necesar: dacă atacatorul poate modifica fișierele serverului, poate modifica și pagina.
- **Nonce-ul fără CSP nu protejează nimic:** în modul vulnerabil scriptul are și el atributul `nonce`, dar comanda care caută header-ul `Content-Security-Policy` nu afișează nimic (linia goală din transcriere). Browserul execută orice script, cu sau fără nonce.
- **CSP:** în modul securizat, politica (tăiată la 140 de caractere de `cut`) începe cu `default-src 'self'; script-src 'self' 'nonce-…'; object-src 'none'; base-uri 'self'; frame-a…` (`frame-ancestors`, S6), deci un script injectat sau încărcat de pe un domeniu străin nu rulează. Nonce-ul din HTML (`UDud+…`) și cel din header (`wyanXB…`) **diferă**: scriptul face două cereri separate, iar fiecare răspuns primește un nonce nou (S2). Valorile diferă la fiecare rulare.
- **Ce faci pe o aplicație reală:** listezi toate `<script src>` și `<link href>` către alte domenii (DevTools → Network, filtrat pe *3rd-party*), verifici pentru fiecare dacă are `integrity` + `crossorigin="anonymous"`, dacă este fixată o **versiune exactă** (un URL de tipul `latest` nu poate avea SRI stabil) și dacă CSP-ul permite doar domeniile necesare.
:::

![Foto 3 — Sigiliu de protecție pe un flacon de capsule](/images/sessions/security-testing-owasp/photos/sec_s8_seal.jpg)
<span class="image-caption">**Foto 3** — Sigiliu de protecție pe un flacon de capsule. Nu împiedică pe nimeni să deschidă flaconul, dar arată imediat dacă a fost deschis. Hash-urile din lockfile, SHA-urile acțiunilor fixate și atributul `integrity` pentru scripturi au exact același rol în lanțul software. Sursa: Rlsheehan, Wikimedia Commons, licență CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Tamper_evident_seal_on_OTC_pharmaceutical.jpg).</span>

## Capitolul 5: Poarta de securitate în GitHub Actions 🚦

::: info 🧠 Perspectivă
În cursul de Linux ai rulat scripturi în CI și ai învățat că un cod de ieșire diferit de 0 oprește pipeline-ul. O **poartă de securitate** (*security gate*) este exact asta: un set de joburi CI care trebuie să fie verzi ca un PR să poată fi integrat sau un release să poată pleca. Puterea ei vine din două proprietăți: rulează **la fiecare schimbare** și este **blocantă**. Slăbiciunea ei apare când devine zgomotoasă: echipa o ocolește, iar poarta nu mai oprește nimic.
:::

### 5.1 Structura porții FinPulse

![Fig. 7 — Poarta de securitate a laboratorului: joburile din security-gates.yml și dependențele dintre ele](/images/sessions/security-testing-owasp/sec_s8/fig07_ci_gate_pipeline.png)
<span class="image-caption">**Fig. 7** — Poarta de securitate a laboratorului: joburile din security-gates.yml și dependențele dintre ele:</span>

- **`unit-sca`** (primul): testele unitare ale laboratorului, verificarea că nu există `child_process` în `lab/src` și **npm audit `--audit-level=high`** pe profilul securizat; raportul este publicat în *job summary* și ca artifact (`npm-audit-secure`), iar pasul iese cu codul real al lui npm audit (`exit $rc`).
- **`trivy`** (în paralel): scanarea de vulnerabilități HIGH/CRITICAL pe profilul securizat, cu `exit-code: '1'`; raportul tabelar devine artifact-ul `trivy-secure`.
- După `unit-sca`, în paralel: **`playwright`** (suita completă S1–S8, proiectul `secure`), **`zap-baseline`** (scanare pasivă, reguli din `.zap/rules.tsv`) și **`docker`** (build-ul imaginilor și un smoke test pe ambele moduri).
- **Concluzia:** fiecare job verifică o altă clasă de probleme (componente, regresii funcționale de securitate, configurare HTTP, build). Un singur job roșu înseamnă poartă închisă.

Rezultatul real al porții pe commit-ul final (rularea https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083):

| Job | Rezultat | Dovada (din log sau artifact) |
|---|---|---|
| `unit-sca` | ✅ | self-check + `node --test` verzi; npm audit: `found 0 vulnerabilities` (artifact `npm-audit-secure`) |
| `trivy` | ✅ | `package-lock.json │ npm │ 0` (artifact `trivy-secure`) |
| `playwright` | ✅ | **239 passed**, 0 failed, 0 skipped, 1 worker, ~2 minute (artifact `playwright-secure`) |
| `zap-baseline` | ✅ | `FAIL-NEW: 0  FAIL-INPROG: 0  WARN-NEW: 0  WARN-INPROG: 0  INFO: 0  IGNORE: 6  PASS: 65` (artifact `zap-baseline-secure`) |
| `docker` | ✅ | ambele imagini construite; smoke: `"mode":"vulnerable"` pe :3000, `"mode":"secure"` pe :3001, `/.env` → `404` pe securizat |

Primul job, cu pașii de SCA:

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

Jobul Trivy, cu acțiunea fixată pe SHA:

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

### 5.2 Blocant vs. demonstrativ: două workflow-uri cu roluri diferite

![Fig. 8 — Același set de unelte, două workflow-uri: poarta blocantă pe SECURE și demonstrația pe VULNERABLE](/images/sessions/security-testing-owasp/sec_s8/fig08_blocking_vs_demo.png)
<span class="image-caption">**Fig. 8** — Același set de unelte, două workflow-uri: poarta blocantă pe SECURE și demonstrația pe VULNERABLE:</span>

- **`security-gates.yml`** rulează totul pe modul **securizat** și trebuie să fie verde. Este poarta reală.
- **`vulnerable-demo.yml`** rulează aceleași unelte pe modul **vulnerabil** și **nu blochează**: dovedește că uneltele chiar găsesc problemele. În rularea https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363: npm audit raportează `2 vulnerabilities (1 high, 1 critical)`, Trivy 7 CVE, suita Playwright are **180** de eșecuri așteptate (`knownVulnerability()`), 56 de teste trecute (controalele pozitive și testele care nu au o vulnerabilitate în modul vulnerabil), 3 sărite intenționat și **0** rezultate neașteptate, iar ZAP raportează 19 tipuri de alerte (3 Medium, 7 Low, 9 Informational).
- Fără al doilea workflow, o poartă verde nu dovedește nimic: poate fi verde și pentru că testele nu mai verifică nimic. Este, la scară de pipeline, regula „testul pozitiv și testul negativ” din S7.
- **Concluzia:** în proiectele reale nu ai o versiune vulnerabilă a aplicației, dar ai echivalentul: teste de mutație, un branch cu un bug introdus intenționat sau o verificare periodică a faptului că poarta pică atunci când trebuie.

Pasul de npm audit din workflow-ul demonstrativ, care **nu** eșuează și publică raportul în *job summary*:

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

> 💡 Știai că? Diferența dintre o poartă reală și una decorativă poate fi de patru caractere: `npm audit --audit-level=high || true` rulează auditul, afișează raportul și **ignoră** codul de ieșire. Pipeline-ul rămâne verde orice ar găsi. Provocarea `sec-s8-4` (10.10) îți cere exact să găsești linia aceasta. Workflow-ul demonstrativ al laboratorului obține același efect explicit, cu `set +e` și un comentariu, și verifică apoi separat că finding-urile așteptate există (`grep -q 'lodash'`). Poarta blocantă folosește tot `set +e`, ca să poată salva raportul ca artifact, dar se termină cu `exit $rc`, adică exact codul de ieșire al lui npm audit.

### 5.3 Laborator: poarta, în formă curl

Scriptul `s8_03_gate_smoke.sh` reproduce, cu `curl`, trei verificări din suita Playwright `s8/security-gate.spec.ts`: header-ele de securitate pe paginile principale, matricea RBAC pe o rută de administrare și absența erorilor 5xx cu stack trace la input invalid.

::: info 🧪 Laborator FinPulse: smoke-ul porții, vulnerabil vs. securizat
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

qa@finpulse-lab:~$ for who in anonim VERA ADMIN; do h=""; [ "$who" != anonim ] && \
  h="Authorization: Bearer ${!who}"; printf "%-7s GET /api/v1/admin/users → " \
  "$who"; curl -s -o /dev/null -w "%{http_code}\n" \
  "http://localhost:3000/api/v1/admin/users" ${h:+-H "$h"}; done
anonim  GET /api/v1/admin/users → 401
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

Aceleași cereri pe modul securizat:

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

qa@finpulse-lab:~$ for who in anonim VERA ADMIN; do h=""; [ "$who" != anonim ] && \
  h="Authorization: Bearer ${!who}"; printf "%-7s GET /api/v1/admin/users → " \
  "$who"; curl -s -o /dev/null -w "%{http_code}\n" \
  "http://localhost:3001/api/v1/admin/users" ${h:+-H "$h"}; done
anonim  GET /api/v1/admin/users → 401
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

- **Header-ele:** în vulnerabil, fiecare pagină are doar `x-powered-by`; în securizat, fiecare are `content-security-policy`, `x-frame-options`, `x-content-type-options` și nu mai are `x-powered-by` (S2).
- **Matricea RBAC** pe `GET /api/v1/admin/users`: anonim → `401` în ambele moduri; Vera (viewer) → `200` în vulnerabil (BFLA, S4) și `403` în securizat; administratorul → `200` în ambele. Ultima linie este testul pozitiv: remedierea nu a blocat și accesul legitim.
- **Input invalid:** în vulnerabil, `GET /reports/abc` răspunde `500` cu mesajul intern al bazei de date (`invalid input syntax for type integer: "abc"`) și câmpul `stack`. JSON-ul stricat la login primește un status corect, `400`, dar corpul conține tot `"stack":"SyntaxError: Unexpected end…"`: un cod de status corect nu înseamnă un răspuns sigur. În securizat: `400 Invalid report id` și `400 Malformed JSON body`, fără detalii interne (S2, A10:2025).
:::

![Foto 4 — Barieră pe un drum forestier din Arinsal, Andorra](/images/sessions/security-testing-owasp/photos/sec_s8_barrier.jpg)
<span class="image-caption">**Foto 4** — Barieră pe un drum forestier din Arinsal, Andorra. O poartă de securitate este utilă doar dacă este coborâtă: o barieră ridicată permanent „ca să nu încurce traficul” este doar decor. Sursa: Андрей Романенко, Wikimedia Commons, licență CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:A_boom_barrier_in_Arinsal.jpg).</span>

### 5.4 Cum ții poarta utilă: zgomot, excepții, timp

| Problemă | Simptom | Practica recomandată |
|---|---|---|
| Prea multe alerte | echipa adaugă `\|\| true` sau dezactivează jobul | prag clar (`high`), raport complet separat, triaj săptămânal |
| Fals pozitive ZAP | aceeași alertă la fiecare rulare | regulă `IGNORE` în `.zap/rules.tsv`, **cu motivul în comentariu** |
| Advisory fără reparație | build blocat zile întregi | `--ignore-unfixed` pentru Trivy + risc acceptat cu termen în Sign-Off |
| Poartă lentă | dezvoltatorii o evită | joburi în paralel, `concurrency` cu `cancel-in-progress`, timeout per job |
| Test instabil (*flaky*) | „mai rulează o dată” | se repară sau se scoate din poartă în aceeași zi; un test instabil învață echipa să ignore roșul |
| Excepții nedocumentate | `ignore` fără explicație | fiecare excepție are proprietar, motiv și dată de expirare |

::: warning 🐞 Raport de vulnerabilitate QualiAdept
**FP-SEC-801 – Profilul de dependențe `lab/package.json` include `minimist 1.2.5` și `lodash 4.17.15`, cu advisory-uri de prototype pollution publicate; poarta SCA ar bloca release-ul**

| Câmp | Valoare |
|---|---|
| Clasificare | OWASP A06:2021 Vulnerable and Outdated Components / A03:2025 Software Supply Chain Failures · CWE-1395 Dependency on Vulnerable Third-Party Component · CWE-1321 (prototype pollution, în advisory-uri) · ASVS 5.0 V15 |
| Severitate | **5.3 Medium** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:N/VI:L/VA:N/SC:N/SI:N/SA:N` (în contextul FinPulse; vezi nota) |
| Prioritate propusă | P2 – reparație disponibilă, fără exploatare demonstrată în aplicație; blocantă pentru release prin politica porții |
| Mediu | depozitul laboratorului, profilul `lab/package.json`, `npm audit --package-lock-only` (Node.js 22, npm 10+) |
| Sursa | transcrierea `s8_01_npm_audit` (vulnerabil), artifact `sca-vulnerable` din `vulnerable-demo.yml` |

**Pași de reproducere:**

1. `cd lab && npm audit --package-lock-only --audit-level=high` → raportul listează `minimist` și `lodash`; codul de ieșire este diferit de 0.
2. `npm ls lodash minimist --package-lock-only` → ambele sunt dependențe directe.
3. Căutare în cod: `lodash` este folosit în `lab/src` (de exemplu `_.pick` în `routes/api.js`, `_.cloneDeep` în `store.js`); `minimist` este folosit doar în `lab/src/config.js`, pentru argumentele liniei de comandă (`--mode`, `--port`), nu pentru input HTTP.

**Rezultat așteptat:** `npm audit --audit-level=high` → `found 0 vulnerabilities`, cod 0 (ca în `lab/profiles/secure`).

**Rezultat obținut:** `lodash <=4.17.23` → **high** (cinci advisory-uri GHSA, între care GHSA-p6mc-m468-83gw / CVE-2020-8203 și GHSA-35jh-r3h4-6jhm / CVE-2021-23337), `minimist 1.0.0 - 1.2.5` → **critical** (GHSA-xvch-5gv4-984h / CVE-2021-44906); `2 vulnerabilities (1 high, 1 critical)`, cod de ieșire `1`. Trivy, pe același lockfile: `Total: 7 (MEDIUM: 2, HIGH: 4, CRITICAL: 1)`. Dovezi: transcrierea `s8_01_npm_audit` (vulnerabil) și artifact-ul `sca-vulnerable` din rularea https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363.

**Impact:** în FinPulse, codul folosește doar `_.pick` (cu o listă fixă de câmpuri) și `_.cloneDeep` (pe datele seed), nu `_.template`, `_.unset` sau `_.zipObjectDeep`; funcțiile din advisory-uri nu primesc structuri controlate de atacator, deci impactul demonstrat este limitat (`VI:L`). Riscul real este cel de lanț: orice cod nou care folosește o funcție afectată moștenește vulnerabilitatea, iar scorul din advisory (mai mare) se aplică imediat.

**Recomandare de remediere:** actualizare la `lodash ^4.18.1` și `minimist ^1.2.8` (profilul securizat), rularea porții complete, eliminarea dependenței `minimist` dacă nu este necesară. Pentru profilul vulnerabil intenționat: excepție documentată (`ignore` în Dependabot) cu motivul „profil de laborator”.

**Retest:** `npm run audit:secure` → `found 0 vulnerabilities`, cod 0; poarta `security-gates.yml` verde pe commit-ul `175f143` (rularea https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083: npm audit 0, Trivy 0) → **remediat (verificat în profilul securizat)**; profilul vulnerabil rămâne intenționat neschimbat (risc acceptat pentru laborator).
:::

> 💡 Știai că? Scorul CVSS publicat într-un advisory este calculat pentru **cel mai rău caz**, fără să-ți cunoască aplicația (minimist are un advisory Critical). În raportul tău, poți și trebuie să justifici un vector diferit pentru contextul tău, dar notezi ambele valori: „advisory: Critical; în FinPulse: 5.3 Medium, pentru că…”. Cine citește raportul trebuie să vadă că diferența este o analiză, nu o scuză.

## Capitolul 6: OWASP ZAP baseline: scanarea pasivă în CI 🔎

::: info 🧠 Perspectivă
În Sesiunea 2 ai auditat header-ele cu `curl` și un script de 30 de linii. **OWASP ZAP** face același lucru la scară: un *spider* descoperă paginile aplicației, iar regulile pasive analizează fiecare răspuns (header-e lipsă, cookie-uri fără atribute, informații scăpate în conținut, versiuni în header-e). **Baseline scan** este modul cel mai sigur: nu trimite atacuri, doar navighează și observă, deci se potrivește perfect într-o poartă CI. Nu înlocuiește testele tale: le completează pe partea de configurare HTTP, pe toate paginile, la fiecare build.
:::

### 6.1 Cum funcționează baseline-ul

![Fig. 9 — ZAP baseline: spider, reguli pasive, fișierul de reguli și codul de ieșire](/images/sessions/security-testing-owasp/sec_s8/fig09_zap_baseline_flow.png)
<span class="image-caption">**Fig. 9** — ZAP baseline: spider, reguli pasive, fișierul de reguli și codul de ieșire:</span>

- Scriptul `zap-baseline.py` (din imaginea Docker oficială `ghcr.io/zaproxy/zaproxy:stable`) pornește ZAP, rulează spider-ul pe ținta `-t` (implicit 1 minut, `-m`) și așteaptă terminarea scanării pasive.
- Fiecare regulă pasivă produce `PASS`, `WARN` sau `FAIL`. Implicit toate alertele sunt `WARN`; un fișier de configurare (`-c` local sau `rules_file_name` în acțiunea GitHub) schimbă o regulă în `IGNORE`, `INFO` sau `FAIL`. Opțiunea `-a` include și regulile pasive *alpha*.
- **Codul de ieșire:** `0` = succes, `1` = cel puțin un `FAIL`, `2` = cel puțin un `WARN` și niciun `FAIL`, `3` = altă eroare. Opțiunea `-I` face ca avertismentele să nu mai fie considerate eșec.
- **Concluzia:** în acțiunea `zaproxy/action-baseline`, `fail_action: true` transformă orice alertă rămasă (după reguli) într-un job roșu. Calitatea porții depinde de fișierul de reguli: ce ignori, de ce și pentru cât timp.

### 6.2 Configurarea din laborator

Jobul din `security-gates.yml` (blocant, pe modul securizat):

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

Fișierul de reguli `.zap/rules.tsv` (ID-ul regulii, acțiunea, numele între paranteze, separate prin tab):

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

- Fișierul are **10** intrări, fiecare cu motivul scris între paranteze. Toate sunt reguli **informaționale** sau nepotrivite pentru un laborator local (de exemplu izolarea împotriva Spectre, 90004). Nicio regulă de securitate reală (CSP, anti-framing, `nosniff`, cookie-uri, anti-CSRF) nu este ignorată. Regula **10202** (Absence of Anti-CSRF Tokens) a fost în fișier până la laboratorul v3 și a fost **scoasă** după ce defectul a fost reparat (povestea completă în 6.5).
- Pe rularea finală a porții, doar **6** dintre aceste reguli s-au declanșat, iar raportul le numără ca `IGNORE: 6`. Linia din log și justificarea fiecăreia:

| Linia din log (rularea 48085329083) | De ce este ignorată |
|---|---|
| `IGNORE: User Controllable HTML Element Attribute (Potential XSS) [10031] x 1` | `/search?q` este reflectat **codificat HTML** în modul securizat; testele XSS din S6 verifică exact acest lucru |
| `IGNORE: Non-Storable Content [10049] x 5` | informațional: descrie politica de cache, nu o vulnerabilitate (cache-ul răspunsurilor sensibile e testat de `tests/s2/mission-cache-control.spec.ts`) |
| `IGNORE: Authentication Request Identified [10111] x 1` | informațional: ZAP a recunoscut formularul de login |
| `IGNORE: Session Management Response Identified [10112] x 3` | informațional: ZAP a recunoscut cookie-uri de sesiune; din v4 îl declanșează și cookie-ul nou `fp_csrf` |
| `IGNORE: Cross-Origin-Embedder-Policy Header Missing or Invalid [90004] x 10` | izolarea cross-origin (COEP/CORP) nu este necesară pentru laborator |
| `IGNORE: Sec-Fetch-Dest Header is Missing [90005] x 8` | regula inspectează **cererile** spider-ului ZAP, nu un răspuns FinPulse |

- Celelalte patru intrări nu s-au declanșat pe această rulare: 10015, 10027 și 10109 apar ca `PASS` în același log, iar 10104 (User Agent Fuzzer) este o regulă **activă**, pe care baseline-ul nu o rulează niciodată. Le păstrezi pentru că un fișier de reguli este o politică, nu o fotografie a unei rulări: ce ignori și de ce trebuie să fie scris înainte să apară alerta.
- `allow_issue_writing: false`: acțiunea nu creează tichete GitHub automat. Într-un proiect real poți lăsa opțiunea activă, dar atunci tichetele trebuie să aibă un proprietar.
- Modul vulnerabil este scanat de `vulnerable-demo.yml` cu `fail_action: false` și **fără** fișier de reguli: raportul trebuie să conțină alertele pe care le-ai găsit manual în S2 și S6, inclusiv cele pe care poarta le ignoră.

### 6.3 Rularea locală, pe laptop

```bash
# ZAP baseline pe FinPulse securizat, de pe laptop (Docker Desktop); raportul HTML apare în folderul curent
docker run --rm -v "$(pwd)":/zap/wrk/:rw -t ghcr.io/zaproxy/zaproxy:stable \
  zap-baseline.py -t http://host.docker.internal:3001 -c rules.tsv -a -r zap-secure.html
# pe Linux, cu laboratorul pe același host: --network host și -t http://localhost:3001
```

- `host.docker.internal` este numele prin care un container Docker Desktop (Windows, macOS) ajunge la laptop. Pe Linux folosești `--network host`.
- Fișierele (`-c rules.tsv`, `-r zap-secure.html`) se citesc și se scriu în `/zap/wrk`, de aceea montezi folderul curent acolo.
- Rulează **o singură dată** pe vulnerabil (`:3000`) și pe securizat (`:3001`) și compară rapoartele: diferența este lista de probleme de configurare remediate.

Raportul baseline pe modul vulnerabil, din artifact-ul CI `zap-baseline-vulnerable` (rularea https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363, `report_md.md`). Rezumatul, exact cum apare:

```text
## Summary of Alerts

| Risk Level | Number of Alerts |
| --- | --- |
| High | 0 |
| Medium | 3 |
| Low | 7 |
| Informational | 9 |
```

Lista celor 19 tipuri de alerte (coloanele *Name*, *Risk Level* și *Number of Instances* din raport; ID-ul regulii vine din link-ul fiecărei alerte):

| Alertă (ID) | Risc | Instanțe |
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

*Systemic* înseamnă că ZAP a găsit problema pe (aproape) toate paginile și o raportează o singură dată, cu câteva exemple. Pe modul securizat, același scaner găsește doar 10 alerte Low/Informational, toate pe reguli ignorate justificat (2 Low: COEP și CORP; 8 Informational).

### 6.4 Triajul alertelor ZAP

| Alertă (ID) | Pe FinPulse vulnerabil (raportul real) | Ce faci |
|---|---|---|
| Absence of Anti-CSRF Tokens (10202) | Medium, 3 formulare: `/login`, `/reports/1043401`, `/upload` | finding real (S6, CSRF); **reparat** în securizat în laboratorul v4, ZAP `PASS` (6.5) |
| Content Security Policy (CSP) Header Not Set (10038) | Medium, *Systemic* | finding real (S2/S6); pe securizat `PASS` |
| Missing Anti-clickjacking Header (10020) | Medium, *Systemic* | finding real (S6, clickjacking, FP-SEC-604); pe securizat `PASS` |
| X-Content-Type-Options Header Missing (10021) | Low, *Systemic* | finding real (S2); pe securizat `PASS` |
| Server Leaks Information via "X-Powered-By" (10037), Server Leaks Version Information via "Server" (10036) | Low, *Systemic* | finding real, severitate mică (fingerprinting, S2) |
| Permissions Policy Header Not Set (10063) | Low, *Systemic* | hardening; în securizat header-ul este prezent (`PASS`) |
| COEP / COOP / CORP (90004) | Low, câte 3 | izolare cross-origin, nepotrivită pentru laborator; `IGNORE` justificat în poartă |
| Cookie No HttpOnly Flag (10010), Cookie without SameSite Attribute (10054) | **nu apar** | spider-ul nu se autentifică, deci nu vede cookie-ul de sesiune `fp_session`; problema (S3, FP-SEC-307) este acoperită de Playwright |
| Strict-Transport-Security Header Not Set (10035) | **nu apare** | se aplică doar pe HTTPS; pe `http://localhost` nu are sens, se verifică pe staging |
| Storable and Cacheable Content / Non-Storable Content (10049) | Informational | ignorat în laborator, motivat în `rules.tsv` |

::: warning 🕵️ Ochiul de Tester: Baseline-ul vede doar ce găsește spider-ul
Spider-ul ZAP urmează link-urile și formularele din HTML. Nu se autentifică singur (fără configurare suplimentară), nu ghicește rutele API și nu execută fluxuri în mai mulți pași. Un raport baseline curat **nu** înseamnă că API-ul este curat: înseamnă că paginile publice descoperite au header-ele corecte. De aceea poarta FinPulse are **și** suita Playwright, care lovește explicit rutele API, cu fiecare rol. Scrie asta în Sign-Off, la „Scope”, ca să nu creadă nimeni că ZAP a testat autorizarea.
:::

### 6.5 Două povești reale: ZAP a găsit defecte în propriul nostru laborator

Laboratorul FinPulse a fost construit cu vulnerabilități **intenționate** în modul vulnerabil și cu remedieri în modul securizat. Cu toate acestea, la primele rulări ale porții, ZAP baseline a găsit pe modul **securizat** două probleme pe care nu le plantase nimeni. Sunt cel mai bun argument pentru o poartă automată: ea a găsit ce au ratat autorii, iar fiecare problemă a parcurs exact ciclul din acest curs, **găsit → raportat → reparat → retest trecut**.

![Fig. 10 — Ciclul de viață al celor două alerte ZAP reale: 10024 (parola în URL) și 10202 (lipsa token-urilor anti-CSRF)](/images/sessions/security-testing-owasp/sec_s8/fig16_zap_real_findings.png)
<span class="image-caption">**Fig. 10** — Ciclul de viață al celor două alerte ZAP reale: 10024 (parola în URL) și 10202 (lipsa token-urilor anti-CSRF):</span>

- **Sus:** 10024 a apărut ca `WARN` la a treia rulare a porții, a fost reparat în aceeași zi și a devenit `PASS`.
- **Jos:** 10202 a fost întâi acceptat ca risc documentat (o linie `IGNORE` în `rules.tsv`), apoi reevaluat și reparat; linia a fost ștearsă, iar regula a devenit `PASS`.
- **Concluzia:** o excepție din fișierul de reguli este o datorie cu termen, nu o soluție. Cea mai bună excepție este cea pe care o poți șterge.

#### Povestea 1 – regula 10024: parola în URL

**Găsit.** Rularea https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48078438677 a porții (laboratorul v3 în lucru) s-a terminat cu `0 FAIL`, dar cu **3 WARN**; cel important era **Information Disclosure - Sensitive Information in URL [10024]**. Spider-ul ZAP trimisese formularul de login și obținuse o cerere de forma `GET /login?email=…&password=…`.

**Cauza.** Formularele paginilor erau conduse de JavaScript (scriptul trimitea JSON către API) și nu aveau atributul `method`. Fără JS (un browser cu scripturile blocate, un script încă neîncărcat, un spider), browserul trimite formularul cu metoda implicită, **GET**, deci parola ajunge în URL: în istoricul browserului, în log-urile serverului și ale proxy-urilor și în header-ul `Referer` (S7, secrete în URL).

**Reparat.** Toate formularele conduse de JS au primit `method="post"` și `action` spre ruta API reală, în **ambele** moduri: login `action="/api/v1/auth/login"`, comentarii `action="/api/v1/reports/<id>/comments"`, upload `enctype="multipart/form-data" action="/api/v1/upload/avatar"`, profil `method="post"`. Celelalte două avertismente (10031 și 90005) au fost analizate și trecute în `rules.tsv` cu motivul scris (tabelul din 6.2).

**Retest.** Pe poarta finală (rularea 48085329083): `PASS: Information Disclosure - Sensitive Information in URL [10024]`. Raportul ZAP pe modul vulnerabil arată forma corectă a formularului, de exemplu `<form id="login-form" method="post" action="/api/v1/auth/login">`.

#### Povestea 2 – regula 10202: de la „risc acceptat” la token-uri anti-CSRF pe toate formularele

**Găsit.** Aceeași rulare a semnalat **Absence of Anti-CSRF Tokens [10202]** pe formularele de login, comentarii și upload. În laboratorul v3, alerta a fost tratată ca **risc acceptat documentat**: o linie `IGNORE` în `rules.tsv`, cu motivul „formularele JS trimit JSON către API, cookie-ul are SameSite; `/transfers` are deja token”. Poarta v3 era verde (rularea 48080536510).

**Reevaluat.** Motivul era plauzibil, dar avea trei puncte slabe, exact cele din S6: `SameSite` este o apărare de rezervă, nu controlul principal; un formular care poate fi trimis și fără JS (vezi Povestea 1) acceptă corpuri *form-encoded*, pe care o pagină străină le poate trimite fără preflight CORS; iar formularul de login fără token permite *login CSRF* (victima este autentificată, fără să știe, în contul atacatorului). Un risc pe care îl poți repara într-o zi nu merită acceptat.

**Reparat (laboratorul v4, commit `175f143`).** Fișierul nou `lab/src/csrf.js` aplică pe toate formularele schema *double-submit cookie* pe care `/transfers` o avea din prima versiune:

1. Fiecare pagină cu un formular POST setează cookie-ul `fp_csrf` (48 de caractere hex, `HttpOnly; Secure; SameSite=Strict`) și pune aceeași valoare într-un câmp ascuns `<input type="hidden" name="csrf_token">`. Scriptul paginii o trimite înapoi în header-ul `X-CSRF-Token`.
2. Serverul compară valoarea primită cu cookie-ul (comparație în timp constant). O pagină de pe alt site nu poate citi câmpul ascuns (Same-Origin Policy) și nu poate seta cookie-ul.
3. Orice `POST`/`PUT`/`PATCH`/`DELETE` pe `/api/v1` autentificat cu cookie-ul de sesiune `fp_session`, dar fără token valid → `403 {"error":"csrf","message":"Invalid CSRF token"}`.
4. Login, „am uitat parola” și resetarea: token-ul este verificat dacă este trimis și este **obligatoriu** pentru corpurile de tip formular (*login CSRF*).

Regula de excepție este partea cea mai interesantă pentru un tester:

```javascript
  const bearer = /^Bearer\s+\S/i.test(req.headers.authorization || '');
  if (bearer || req.headers['x-api-key']) return next(); // not an ambient credential → exempt (see above)
  if (!(req.cookies && req.cookies.fp_session)) return next(); // no credentials at all → the route answers 401
```

**De ce sunt exceptate apelurile cu `Authorization: Bearer` și `X-API-Key`?** CSRF exploatează **credențialele ambientale**: cookie-urile pe care browserul le atașează singur la orice cerere către site, inclusiv la una pornită de o pagină străină. Un token Bearer sau o cheie API nu sunt ambientale: (1) browserul nu le adaugă niciodată singur; (2) o pagină de pe alt origin le-ar putea pune într-o cerere doar cu `fetch` și un header personalizat, ceea ce declanșează un *preflight* CORS pe care lista de origini permise îl blochează; (3) mai ales, atacatorul ar trebui să **cunoască deja** secretul, iar cine are token-ul nu mai are nevoie de CSRF. De aceea toate testele Playwright și scripturile cursului, care folosesc Bearer, au rămas neschimbate. Cererile fără nicio credențială trec mai departe și primesc `401` de la ruta propriu-zisă.

**Retest.** Transcrierea `examples/s6/s6_07_csrf_api.sh` pe modul securizat (rularea https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303; scriptul maschează token-urile cu `<48 hex>`, iar data comentariului cu `<data>`), pașii 1–9 din 10 (ultimul pas doar listează comentariile):

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ curl -s -o /dev/null -D - "http://localhost:3001/login" | grep \
  -i '^set-cookie: fp_csrf' | sed -E 's/[0-9a-f]{48}/<48 hex>/' | grep . || echo \
  '(niciun cookie fp_csrf)'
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
  cut -d'"' -f4); echo "csrf_token: ${CSRF:-(lipsește – formularul nu are token)}" \
  | sed -E 's/[0-9a-f]{48}/<48 hex>/'
csrf_token: <48 hex>

qa@finpulse-lab:~$ curl -s -w '\nHTTP %{http_code}\n' -X PATCH \
  "http://localhost:3001/api/v1/profile" -H "Cookie: fp_session=$TOKEN" -H \
  'Content-Type: application/json' -d '{"displayName":"CSRF-cookie-only"}'
{"error":"csrf","message":"Invalid CSRF token"}
HTTP 403

qa@finpulse-lab:~$ curl -s -w '\nHTTP %{http_code}\n' -X POST \
  "http://localhost:3001/api/v1/reports/1043401/comments" -H \
  "Cookie: fp_session=$TOKEN" -H 'Content-Type: application/json' -d \
  '{"body":"scris de pagina atacatorului"}' | sed -E \
  's/"createdAt":"[^"]*"/"createdAt":"<data>"/'
{"error":"csrf","message":"Invalid CSRF token"}
HTTP 403

qa@finpulse-lab:~$ curl -s -o /dev/null -w \
  'login form-encoded fără token -> HTTP %{http_code}\n' -X POST \
  "http://localhost:3001/api/v1/auth/login" --data \
  'email=alice@alpha.finpulse.test&password=Alpha%232026'
login form-encoded fără token -> HTTP 403

qa@finpulse-lab:~$ curl -s -w '\nHTTP %{http_code}\n' -X POST \
  "http://localhost:3001/api/v1/reports/1043401/comments" -H \
  "Cookie: fp_session=$TOKEN; fp_csrf=$CSRF" -H "X-CSRF-Token: $CSRF" -H \
  'Content-Type: application/json' -d '{"body":"trimis din formular, cu token"}' | \
  sed -E 's/"createdAt":"[^"]*"/"createdAt":"<data>"/'
{"id":4,"reportId":1043401,"authorId":1001,"body":"trimis din formular, cu token",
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

- Cookie-ul de sesiune trimis **fără** token (exact ce ar trimite browserul pentru o pagină străină) → `403 csrf`, atât la `PATCH /profile`, cât și la comentarii; cu cookie + `X-CSRF-Token` → `201`; cu Bearer, fără token → `200`. Transcrierea completă mai arată că un login *form-encoded* fără token primește `403`, iar în modul vulnerabil aceleași cereri trec (`200`/`201`) și nu există niciun cookie `fp_csrf`.
- Spec-ul nou `security-tests/tests/s6/csrf-tokens.spec.ts` (6 teste) a intrat în poartă în același commit cu remedierea: pe SECURE trece, pe VULNERABLE testul „every POST form carries a csrf_token that matches the fp_csrf cookie” este un eșec așteptat.
- Linia 10202 a fost **ștearsă** din `.zap/rules.tsv`. Pe poarta finală (rularea 48085329083): `PASS: Absence of Anti-CSRF Tokens [10202]`, iar pe modul vulnerabil (rularea 48085329363) alerta apare în continuare, Medium, pe cele trei formulare: dovada că regula funcționează și că remedierea, nu o excepție, a făcut-o verde.
- **Limita, scrisă cinstit:** token-ul *double-submit* nu este legat de sesiune, iar un cookie `fp_csrf` valid este refolosit între pagini (ca să meargă mai multe tab-uri deschise). Pentru laborator este suficient; varianta mai strictă este un *synchronizer token* păstrat pe server, legat de sesiune.

## Capitolul 7: Suita Playwright de regresie pentru securitate 🎭

::: info 🧠 Perspectivă
Fiecare sesiune a cursului s-a încheiat cu un test Playwright. Pus laolaltă, `security-tests/` este cea mai valoroasă parte a porții: verifică **comportamentul** aplicației (cine poate citi ce, ce se întâmplă la input invalid, dacă un fix chiar funcționează), nu doar configurarea sau versiunile. În cursurile de automatizare ai scris teste funcționale cu Playwright; testele de securitate folosesc exact aceleași unelte, cu o singură diferență de mentalitate: **aserțiunea descrie comportamentul securizat**, iar un test verde înseamnă că atacul **nu** a reușit.
:::

### 7.1 Două proiecte, aceleași teste

![Fig. 11 — Proiectele Playwright `secure` și `vulnerable` și efectul lui knownVulnerability()](/images/sessions/security-testing-owasp/sec_s8/fig10_playwright_projects.png)
<span class="image-caption">**Fig. 11** — Proiectele Playwright `secure` și `vulnerable` și efectul lui knownVulnerability():</span>

- `playwright.config.ts` definește două proiecte cu aceleași teste: `secure` (`http://localhost:3001`, `labMode: 'secure'`) și `vulnerable` (`http://localhost:3000`, `labMode: 'vulnerable'`). Rularea este secvențială (`workers: 1`), pentru că testele folosesc aceeași instanță și apelează `POST /__lab/reset`.
- Helper-ul `knownVulnerability(labMode, id)` marchează testul cu `test.fail()` **doar** în proiectul `vulnerable`. Playwright tratează atunci eșecul ca „așteptat” (rezultat verde), iar o trecere neașteptată ca eroare.
- Tabelul de adevăr: în `secure`, testul trebuie să treacă; în `vulnerable`, testul cu `knownVulnerability()` trebuie să **pice**. Dacă trece în `vulnerable`, fie bug-ul a dispărut din laborator, fie testul nu mai verifică nimic, iar Playwright îți spune asta cu roșu.
- **Concluzia:** o singură suită documentează simultan că remedierile funcționează (`secure` verde) și că testele chiar detectează problemele (`vulnerable` „verde-cu-eșecuri-așteptate”).

Helper-ul, din `security-tests/lib/fixtures.ts`:

```typescript
/**
 * Marks the running test as an EXPECTED failure in the vulnerable project.
 * The assertions always describe the SECURE behaviour; in vulnerable mode they must fail (= the finding is present).
 */
export function knownVulnerability(labMode: LabMode, id: string): void {
  test.fail(labMode === 'vulnerable', `Known vulnerability in FinPulse vulnerable mode: ${id}`);
}
```

### 7.2 Testul porții: `tests/s8/security-gate.spec.ts`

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

- **Header-ele pe șapte pagini**, într-o buclă `for … of`: un test parametrizat pe pagină, cu numele paginii în titlu. `r.headers()` întoarce numele header-elor cu **litere mici**, de aceea cheile sunt `content-security-policy`, `x-frame-options`, `x-content-type-options` (provocarea `sec-s8-6`, 10.14).
- **Matricea RBAC** folosește un context nou, fără autentificare (`playwright.request.newContext({ baseURL })`), pentru cazul anonim, apoi Vera și administratorul. Ultima aserțiune (`200` pentru admin) este testul pozitiv.
- **Fără 5xx și fără stack trace** la cinci input-uri invalide, trimise în paralel cu `Promise.all`; expresia regulată `/at \w+ \(.*\.js:\d+:\d+\)/` recunoaște o linie de stack trace Node.js.

Rularea suitei complete, din `security-tests/`:

```bash
npx playwright test --project=secure          # poarta: totul verde
npx playwright test --project=vulnerable      # demonstrația: finding-urile ca „expected to fail”
npx playwright test tests/s8 --project=secure --reporter=list
npx playwright show-report                    # raportul HTML, cu trace-uri pentru eșecuri
```

Rezultatele reale, pe commit-ul final `175f143`:

| Proiect | Rulare | Teste | Rezultat |
|---|---|---|---|
| `secure` (poarta) | https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083 | 239 | **239 passed**, 0 failed, 0 skipped |
| `vulnerable` (demonstrația) | https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363 | 239 | **180** expected failures + 56 passed + 3 skipped, **0** unexpected |

Pe sesiuni (din `results.json`, proiectul `vulnerable`):

| Sesiune | S1 | S2 | S3 | S4 | S5 | S6 | S7 | S8 | Total |
|---|---|---|---|---|---|---|---|---|---|
| Teste | 16 | 20 | 21 | 73 | 24 | 29 | 39 | 17 | **239** |
| Eșecuri așteptate | 3 | 17 | 17 | 48 | 21 | 23 (+3 sărite) | 35 | 16 | **180** |

Cele 3 teste sărite sunt în S6 și sunt sărite intenționat în modul vulnerabil. Workflow-ul `vulnerable-demo.yml` publică în *job summary* un tabel cu 239 de rânduri (o linie pe test, cu ID-ul vulnerabilității așteptate). Rândurile Sesiunii 8, exact cum apar:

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

- Coloana *status* este `expected` pe toate rândurile: în proiectul `vulnerable`, un eșec marcat cu `knownVulnerability()` este exact rezultatul așteptat. Singurul rând `pass` este controlul pozitiv al misiunii.
- Aceleași 17 teste sunt **verzi** în proiectul `secure`. Rândurile retestelor din alte sesiuni arată cum s-a închis ciclul: în S3, „FP-SEC-306 retest: issuing a new reset link invalidates the older one” și „FP-SEC-306 retest: a password change invalidates every outstanding reset link” sunt eșecuri așteptate pe VULNERABLE și verzi pe SECURE; în S4, „FP-SEC-408 retest: the fix does not over-filter” trece în ambele proiecte (testul pozitiv al remedierii).

### 7.3 De la finding la test de regresie

![Fig. 12 — De la raport la poartă: fiecare finding devine un test care descrie comportamentul securizat](/images/sessions/security-testing-owasp/sec_s8/fig11_finding_to_test.png)
<span class="image-caption">**Fig. 12** — De la raport la poartă: fiecare finding devine un test care descrie comportamentul securizat:</span>

- **(1)** Raportul QualiAdept are deja tot ce trebuie pentru test: cererea exactă (pașii de reproducere) și **rezultatul așteptat** (statusul și corpul de eroare din modul securizat).
- **(2)** Testul trimite cererea și verifică rezultatul așteptat; în proiectul `vulnerable` primește `knownVulnerability(labMode, '<ID OWASP + descriere>')`.
- **(3)** Testul intră în suită în același PR cu remedierea; poarta îl rulează la fiecare build.
- **(4)** Raportul se închide doar când testul este verde în poartă: la „Retest” scrii numele testului și link-ul rulării CI.
- **Concluzia:** un finding fără test de regresie se va întoarce. Un test fără raport nu explică nimănui de ce există. Le legi prin ID: numele testului sau descrierea din `knownVulnerability()` conține ID-ul finding-ului sau categoria OWASP.

| Sesiune | Fișiere de teste | Ce protejează |
|---|---|---|
| S1 | `tests/s1/attack-surface.spec.ts`, `admin-functions.spec.ts` | inventarul suprafeței de atac, funcțiile de administrare (FP-SEC-101) |
| S2 | `tests/s2/misconfiguration.spec.ts`, `cors-browser.spec.ts`, `mission-cache-control.spec.ts` | header-e, CORS (FP-SEC-201, cu o origine atacatoare reală), erori, rute operaționale, GraphQL, cache |
| S3 | `tests/s3/authentication.spec.ts`, `session-hardening.spec.ts` | enumerare, rate limit, revocare, JWT, cookie-uri, resetare (FP-SEC-301…308, inclusiv retestele FP-SEC-306) |
| S4 | `tests/s4/access-control.spec.ts`, `authz-matrix.spec.ts`, `mission-tenant-hardening.spec.ts` | BOLA, BFLA, mass assignment, politica 404/403, clasificarea (FP-SEC-401…408) |
| S5 | `tests/s5/injection.spec.ts`, `mission-injection-fuzz.spec.ts` | SQL (filtre, ORDER BY), NoSQL, comenzi OS simulate (FP-SEC-501…503) |
| S6 | `tests/s6/client-side.spec.ts`, `mission-client-side.spec.ts`, `csrf-tokens.spec.ts` | XSS în contexte, CSRF și token-urile anti-CSRF, clickjacking, upload (FP-SEC-601…604) |
| S7 | `tests/s7/crypto-logic-ssrf.spec.ts`, `mission-ssrf-logic.spec.ts` | PII, parole, secrete în URL/log-uri, logică, curse, SSRF (FP-SEC-701…704) |
| S8 | `tests/s8/security-gate.spec.ts`, `mission-release-gate.spec.ts` | poarta de release: header-e, RBAC, fără 5xx, eșantionul S2/S4/S7 |

::: warning 🕵️ Ochiul de Tester: Testul trebuie să poată pica
Înainte să adaugi un test de securitate în poartă, demonstrează că **pică** atunci când bug-ul există: rulează-l pe modul vulnerabil, pe o versiune veche sau cu remedierea comentată. Un test care trece și pe codul vulnerabil (o aserțiune pe un header scris cu majuscule, un `expect` pe un câmp care nu există, cereri secvențiale într-un test de cursă) este mai rău decât niciun test: dă o siguranță falsă. Proiectul `vulnerable` al laboratorului face această verificare automat pentru fiecare test.
:::

## Capitolul 8: Co-pilotul AI în security testing: util, dar verificat 👾

::: info 🧠 Perspectivă
În fiecare sesiune ai avut un prompt pentru o sarcină concretă: amenințări STRIDE (S1), revizuirea configurației (S2), minimizarea datelor și invarianți (S7). Fișierul `docs/AI_Prompt_Templates.md` din depozitul laboratorului adună șase șabloane. Acest capitol fixează regulile comune, pentru că riscurile unui co-pilot AI în securitate sunt specifice: îi poți da date pe care nu ai voie să le dai, poate inventa cu încredere API-uri, opțiuni și CVE-uri, iar textul pe care îl analizează (un raport de scaner, o pagină web) poate conține instrucțiuni ascunse.
:::

### 8.1 Bucla de lucru cu AI

![Fig. 13 — Bucla de lucru cu co-pilotul AI: ipoteză, verificare în laborator, test, raport](/images/sessions/security-testing-owasp/sec_s8/fig12_ai_loop.png)
<span class="image-caption">**Fig. 13** — Bucla de lucru cu co-pilotul AI: ipoteză, verificare în laborator, test, raport:</span>

- **(1) Context curățat**: schema, lista de rute, extrasul de raport fără secrete și fără date personale. **(2)** AI-ul propune **ipoteze**: amenințări, abuse cases, teste, un vector CVSS.
- **(3) Verificarea** se face întotdeauna în laborator sau pe staging: cererea reală, răspunsul real. Ce nu se poate verifica rămâne ipoteză și se marchează ca atare.
- **(4)** Ce s-a confirmat devine test Playwright și raport; **(5)** testul intră în poartă.
- **Concluzia:** AI-ul accelerează pașii (2) și (4). Pasul (3) nu se deleagă: un finding „confirmat de AI” nu este confirmat.

### 8.2 Două șabloane din biblioteca laboratorului

Generarea unui test de regresie (șablonul 3 din `docs/AI_Prompt_Templates.md`):

```text
Scrie un test Playwright Test (TypeScript) care verifică că <CONTROL> funcționează. Folosește fixture-ul
`lab` (lab.as(user) returnează headere Authorization) și `request`. Aserțiunile descriu comportamentul
SECURE; în proiectul „vulnerable” testul e marcat cu knownVulnerability(labMode, '<ID>').
Nu folosi API-uri Playwright inexistente; dacă nu ești sigur, spune explicit.
```

Triajul rezultatelor unui scaner (șablonul 4):

```text
Mai jos este un extras din raportul ZAP baseline / Trivy / npm audit. Pentru fiecare constatare:
(1) e adevărat pozitiv în contextul nostru? de ce, (2) ce test manual o confirmă, (3) severitate propusă,
(4) remediere minimă. Marchează clar ce NU poți stabili din datele primite.
<EXTRAS FĂRĂ SECRETE>
```

::: info 🤖 Co-pilot AI – prompt + guardrails
Promptul de sinteză pentru Sign-Off, folosit în Capitolul 9:

```text
Rol: ești un QA lead care pregătește un QualiAdept Security Sign-Off pentru un release.
Intrare: (a) lista joburilor CI cu rezultatul (verde/roșu) și link-urile, (b) lista finding-urilor deschise
cu ID, titlu, vector CVSS 4.0 și scor (calculate de mine în calculatorul FIRST), (c) riscurile acceptate.
Sarcină:
1. Completează secțiunile 1–5 ale șablonului de mai jos, fără să modifici scorurile sau vectorii primiți.
2. Propune decizia (GO / GO cu condiții / NO-GO) cu motivul în două fraze și lista exactă de condiții.
3. Semnalează orice categorie OWASP 2021/2025 fără niciun test în tabelul de acoperire.
4. Nu inventa link-uri, nume de teste sau rezultate; unde lipsește o informație, scrie „LIPSEȘTE”.
<ȘABLONUL SIGN-OFF>  <DATELE, FĂRĂ SECRETE>
```

**Guardrails:**

- **Date:** doar date fictive de laborator sau extrase curățate. Fără token-uri, chei, hash-uri de parole, CNP-uri, IBAN-uri, loguri de producție sau cod proprietar, mai ales într-un AI public. Respectă politica de AI a companiei (instrumente aprobate, păstrarea datelor).
- **Halucinații:** verifică în documentația oficială orice API, opțiune de linie de comandă sau identificator. Exemple tipice: o aserțiune inventată pe `APIResponse`, o opțiune inexistentă de tipul `npm audit --fail-on=high` (opțiunea reală este `--audit-level`), un CVE plauzibil, dar inexistent sau pentru alt produs.
- **Prompt injection:** un raport de scaner, un README sau o pagină web pot conține text care „dă instrucțiuni” modelului. Tratezi conținutul analizat ca date, nu ca instrucțiuni, și nu lași un agent AI să execute singur comenzi pe baza lui.
- **Decizii:** AI-ul nu calculează scorul CVSS final (îl calculezi în calculatorul FIRST), nu aprobă un release și nu face merge la PR-uri de securitate.
:::

### 8.3 Ce poți delega și ce nu

| Sarcină | Delegabilă AI-ului? | Condiția |
|---|---|---|
| Brainstorming de amenințări și abuse cases | da | lista finală o validezi cu echipa și cu Product Owner-ul |
| Schelet de test Playwright | da | îl rulezi în ambele proiecte și verifici că pică pe vulnerabil |
| Rezumatul unui raport de scaner | parțial | fără secrete în extras; fiecare „adevărat pozitiv” se confirmă manual |
| Propunerea unui vector CVSS | parțial | justifici fiecare metrică; scorul vine din calculator |
| Textul raportului de vulnerabilitate | da | pașii și dovezile rămân cele reale, copiate din laborator |
| Decizia de release (Sign-Off) | **nu** | semnează oameni, cu nume și dată |

## Capitolul 9: Standardul QualiAdept de raportare și Security Sign-Off 📝

::: info 🧠 Perspectivă
În acest curs ai scris peste douăzeci de rapoarte în același format. Formatul nu este birocrație: este ce permite unui dezvoltator să reproducă problema în zece minute, unui manager să prioritizeze fără să citească codul și unui auditor să vadă, peste un an, de ce un risc a fost acceptat. **Security Sign-Off** este documentul care închide ciclul: pe baza porții automate și a finding-urilor deschise, echipa decide formal dacă release-ul pleacă.
:::

### 9.1 Anatomia raportului QualiAdept

![Fig. 14 — Anatomia unui raport QualiAdept și grupurile de metrici CVSS 4.0](/images/sessions/security-testing-owasp/sec_s8/fig13_report_anatomy_cvss.png)
<span class="image-caption">**Fig. 14** — Anatomia unui raport QualiAdept și grupurile de metrici CVSS 4.0:</span>

- **Titlul** spune, într-o frază, ce poate face cine și prin ce rută („orice analist citește rapoartele altui tenant prin `GET /reports/:id`”), nu „BOLA în API”.
- **Clasificarea dublă** OWASP 2021/2025, plus API Top 10, CWE, WSTG și ASVS: permite filtrarea și urmărirea pe categorii.
- **Severitatea** are vectorul CVSS 4.0 complet și scorul copiat din calculatorul FIRST. CVSS 4.0 calculează scorul din **macrovectori** și tabele de referință, nu dintr-o formulă simplă, deci nu îl estimezi „din cap”. Metricile de bază (exploatabilitate: `AV`, `AC`, `AT`, `PR`, `UI`; impact pe sistemul vulnerabil: `VC`, `VI`, `VA`; impact pe sistemele ulterioare: `SC`, `SI`, `SA`) dau scorul **CVSS-B**; adăugând metricile de amenințare și de mediu obții CVSS-BT, CVSS-BE, CVSS-BTE.
- **Prioritatea** este separată de severitate (S7: race condition 6.0 Medium, dar P1), cu motivul scris.
- **Pașii, rezultatul așteptat și cel obținut, dovezile** (transcrieri, test Playwright, link CI), **impactul**, **remedierea** și **retestul** cu data, build-ul și rezultatul.
- **Concluzia:** un raport bun are **o singură cauză**. Două probleme cu remedieri diferite sunt două rapoarte, chiar dacă le-ai găsit cu aceeași cerere.

| Status | Când îl folosești |
|---|---|
| Deschis | finding confirmat, raportat, neremediat |
| În remediere | există PR / branch cu remedierea |
| Remediat (de verificat) | remedierea e în build, retestul nu e încă făcut |
| Remediat (verificat) | retestul a trecut și testul de regresie e verde în poartă |
| Risc acceptat | decizie documentată: cine, până când, ce controale compensează |
| Respins / duplicat | cu motiv scris și trimitere la raportul original |

### 9.2 QualiAdept Security Sign-Off

Șablonul din depozitul laboratorului (`docs/QualiAdept_Security_SignOff_Template.md`, RO/EN):

```markdown
# QualiAdept Security Sign-Off – template (RO / EN)

> Completează un Sign-Off pentru fiecare release/feature care atinge date, autentificare, plăți sau integrări.
> Fill in one Sign-Off per release/feature that touches data, authentication, payments or integrations.

| Câmp / Field | Valoare / Value |
|---|---|
| Produs / Product | FinPulse |
| Release / Build | `v1.0.0` · commit `<sha>` |
| Mediu testat / Environment | local lab · `FINPULSE_MODE=secure` · `http://localhost:3001` |
| Perioadă / Test window | `2026-12-__` → `2026-12-__` |
| Tester(i) | `<nume>` |
| Scope (in) | API `/api/v1/*`, web UI, uploads, webhooks |
| Scope (out) | infrastructură cloud reală, terți / real cloud, third parties |
| Autorizare / Authorisation | link la aprobare (ticket) – **obligatoriu** |

## 1. Rezumat executiv / Executive summary
- Decizie / Decision: **GO** / **GO cu condiții / GO with conditions** / **NO-GO**
- Motiv în 2 fraze / Reason in two sentences.

## 2. Dovezi automate / Automated evidence
| Gate | Rezultat / Result | Link run CI |
|---|---|---|
| Unit + self-check (no child_process) | ✅/❌ | `<url>` |
| npm audit (secure profile, `--audit-level=high`) | ✅/❌ | `<url>` |
| Trivy fs (HIGH/CRITICAL) | ✅/❌ | `<url>` |
| Playwright security suite – project `secure` | `<passed>/<total>` | `<url>` |
| OWASP ZAP baseline (rules `.zap/rules.tsv`) | ✅/❌ (`<n>` WARN) | `<url>` |
| Docker build & smoke | ✅/❌ | `<url>` |

## 3. Acoperire OWASP / OWASP coverage
| OWASP Top 10 2021 (2025) | Teste / Tests | Rezultat | Observații |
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

## 4. Constatări deschise / Open findings
| ID | Titlu | CVSS 4.0 (vector + scor) | Severitate | Owner | Termen / Due | Status |
|---|---|---|---|---|---|---|
| FP-SEC-___ | | `CVSS:4.0/...` | | | | open / risk accepted |

## 5. Riscuri acceptate / Accepted risks
Pentru fiecare: cine a acceptat, până când, ce compensează riscul. / For each: who accepted, until when, compensating control.

## 6. Semnături / Sign-off
| Rol / Role | Nume | Data | Semnătură |
|---|---|---|---|
| QA Security Tester | | | |
| Tech Lead | | | |
| Product Owner | | | |
```

![Fig. 15 — Decizia de Sign-Off: GO, GO cu condiții sau NO-GO](/images/sessions/security-testing-owasp/sec_s8/fig14_signoff_decision.png)
<span class="image-caption">**Fig. 15** — Decizia de Sign-Off: GO, GO cu condiții sau NO-GO:</span>

- **NO-GO** dacă poarta automată este roșie fără o excepție aprobată, dacă există un finding deschis **Critical/High cu prioritate P1** fără remediere sau dacă lipsește autorizarea testării.
- **GO cu condiții** dacă rămân finding-uri Medium/Low sau riscuri acceptate, fiecare cu proprietar, termen și control compensator, iar condițiile sunt verificabile (o dată, un PR, un test).
- **GO** dacă poarta este verde, nu există finding-uri deschise peste pragul convenit și acoperirea OWASP din tabel are cel puțin un test pe fiecare categorie relevantă pentru release.
- **Concluzia:** Sign-Off-ul nu este „QA dă voie”: este o decizie de echipă, semnată de QA, Tech Lead și Product Owner, pe baza unor dovezi pe care oricine le poate verifica.

### 9.3 Exemplu completat: FinPulse 1.1 RC (mod securizat)

| Câmp | Valoare |
|---|---|
| Produs / Release | FinPulse · `v1.1.0-rc1` (laborator v4, commit `175f143`, `FINPULSE_MODE=secure`, `http://localhost:3001`) |
| Tester | QA Security (cursant QualiAdept) |
| Data | 8 decembrie 2026 |
| Scope (in) | API `/api/v1/*`, UI web, upload, webhook-uri, link preview, dependențe npm (profilul securizat), workflow-urile CI |
| Scope (out) | infrastructura cloud reală (metadata, IAM), terți, testele de încărcare; ZAP baseline acoperă doar paginile publice găsite de spider (autorizarea API e acoperită de Playwright) |
| Autorizare | laboratorul local al cursului (fără sisteme terțe) |

| Gate | Rezultat | Dovadă |
|---|---|---|
| Unit + self-check + npm audit (`--audit-level=high`, profil securizat) | ✅ `found 0 vulnerabilities` | job `unit-sca`, artifact `npm-audit-secure`, rularea https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083 |
| Trivy fs (HIGH/CRITICAL, `--ignore-unfixed`) | ✅ `package-lock.json │ npm │ 0` | job `trivy`, artifact `trivy-secure`, aceeași rulare |
| Playwright `secure` (S1–S8 + misiunile) | ✅ **239/239** passed, 0 failed, 0 skipped | job `playwright`, artifact `playwright-secure`, aceeași rulare |
| ZAP baseline (reguli `.zap/rules.tsv`) | ✅ `FAIL-NEW: 0` `WARN-NEW: 0` `IGNORE: 6` `PASS: 65` (inclusiv 10202 și 10024) | job `zap-baseline`, artifact `zap-baseline-secure`, aceeași rulare |
| Docker build + smoke | ✅ ambele imagini, `/.env` → `404` pe securizat | job `docker`, aceeași rulare |
| Demonstrația pe VULNERABLE (uneltele chiar găsesc problemele) | ✅ npm audit 1 high + 1 critical · Trivy 7 · Playwright 180 eșecuri așteptate, 0 neașteptate · ZAP 19 tipuri de alerte | `vulnerable-demo.yml`, https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363 |
| Scripturile cursului (`examples/s1…s8`) | ✅ 144/144 transcrieri, cod de ieșire 0 | `transcripts.yml`, https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329303 |

| Constatare deschisă | CVSS 4.0 | Prioritate | Decizie |
|---|---|---|---|
| FP-SEC-704 (S7): remedierea SSRF este în aplicație; IMDSv2 obligatoriu pe infrastructură nu este încă verificat | 8.4 High (pe vulnerabil) | P1 → condiție | **condiție:** confirmarea IMDSv2 de către echipa de infrastructură înainte de producție |
| FP-SEC-801 (S8): profilul vulnerabil păstrează intenționat lodash/minimist vechi | 5.3 Medium | P2 | **risc acceptat** pentru laborator (nu se livrează), documentat în `dependabot.yml` |
| Proces: PR-ul Dependabot #3 (grupul `playwright`) este încă deschis; actualizările *major* ale `@noble/hashes` se fac manual (PR-ul automat a picat poarta) | — | P2 | **condiție:** PR-ul #3 revizuit și integrat sau închis cu motiv; SLA de 7 zile pentru PR-urile de securitate |

Constatări închise în acest ciclu (retest trecut, test de regresie verde în poartă): **FP-SEC-306** (token-urile de resetare vechi rămâneau valide) și **ZAP 10202** (formulare fără token anti-CSRF), ambele reparate în laboratorul v4; **FP-SEC-408** (lista de rapoarte arăta rapoartele confidențiale unui viewer), reparat în v3; **ZAP 10024** (parola în URL la trimiterea formularului fără JS), reparat în v3.

**Decizie propusă: GO cu condiții** – poarta automată este verde pe modul securizat (rularea 48085329083), demonstrația pe modul vulnerabil arată că uneltele detectează toate cele 180 de probleme cunoscute (rularea 48085329363), toate finding-urile P1 din S1–S7 sunt remediate și acoperite de teste de regresie; rămân două condiții verificabile (IMDSv2, PR-urile Dependabot), cu proprietar și termen.

**Semnături:** QA Security · Tech Lead · Product Owner (nume, dată). AI-ul a putut redacta textul, dar nu semnează.

![Foto 5 — Un pilot parcurge lista de verificare înainte de decolare](/images/sessions/security-testing-owasp/photos/sec_s8_checklist.jpg)
<span class="image-caption">**Foto 5** — Un pilot parcurge lista de verificare înainte de decolare (U.S. Air Force, 2014). Aviația a făcut din listele de verificare o regulă tocmai pentru că și cei mai buni profesioniști uită pași sub presiune. Sign-Off-ul și poarta CI sunt lista de verificare a release-ului: aceiași pași, de fiecare dată, cu semnătură. Sursa: U.S. Air Force, Wikimedia Commons, licență domeniu public (https://commons.wikimedia.org/wiki/File:Preflight_checklist_(14443492762).jpg).</span>

::: info 🧪 Exercițiu de reflexie
Product Owner-ul îți cere să marchezi Sign-Off-ul ca „GO”, nu „GO cu condiții”, pentru că „condițiile se rezolvă oricum după lansare”. Ce răspunzi? Formulează în trei fraze diferența dintre un risc acceptat documentat și o condiție ascunsă, și ce se întâmplă cu fiecare dacă incidentul apare în prima săptămână după release.
:::

## Laboratoare Interactive FinPulse (în Browser) 🛡️

::: tip ⚡ Practică Instant (fără Docker necesar)
Verifică aplicarea RBAC pe fluxul de log-uri de audit și testează mascarea secretelor canar direct în browser în modurile **Vulnerabil (`:3000`)** și **Securizat (`:3001`)**.
:::

<SecurityLab id="sec-lab-s8-audit-rbac" />

<SecurityLab id="sec-lab-s8-log-redaction" />

## Capitolul 10: Provocări interactive și misiunea finală 🎮

::: info 🧠 Perspectivă
Capitolul are **15 provocări**: exact cele de pe pagina Sesiunii 8 din LMS-ul QualiAdept (componenta `<InteractiveChallenge>`), în ordine progresivă, de la ★☆☆ Ușor la ★★☆ Mediu și ★★★ Avansat. La fiecare sunt notate tipul, eticheta OWASP și capitolul din suport la care se referă. În LMS alegi răspunsul, apeși **Verifică** și primești explicația; progresul tău se salvează după **ID-ul** provocării. Răspunsurile și explicațiile sunt în Anexă: încearcă fiecare provocare înainte să le citești.
:::

> 💡 Știai că? Majoritatea provocărilor au un distractor plauzibil, construit după greșelile pe care le fac cel mai des testerii la început. Dacă ai greșit, întoarce-te la capitolul indicat înainte de o nouă încercare: insigna „Rezolvat” arată că ai bifat provocarea, nu că ai înțeles-o.

### 10.1 Instalarea reproductibilă în CI

<InteractiveChallenge id="sec-s8-8" />

### 10.2 Comanda nativă SCA pentru proiecte Node.js

<InteractiveChallenge id="sec-s8-1" />

### 10.3 Ce verificări de securitate pot fi automatizate direct în Playwright / API CI?

<InteractiveChallenge id="sec-s8-2" />

### 10.4 Standardul QualiAdept pentru Raportarea unui Bug de Securitate

<InteractiveChallenge id="sec-s8-3" />

### 10.5 Ciclul de viață al unei vulnerabilități într-o dependență

<InteractiveChallenge id="sec-s8-12" />

### 10.6 Ce comenzi generează un SBOM?

<InteractiveChallenge id="sec-s8-11" />

### 10.7 Unde a ajuns A06:2021 în OWASP Top 10:2025?

<InteractiveChallenge id="sec-s8-5" />

### 10.8 Triajul unei constatări SCA

<InteractiveChallenge id="sec-s8-9" />

### 10.9 Opțiunea care oprește scripturile de instalare

<InteractiveChallenge id="sec-s8-15" />

### 10.10 Gate-ul de securitate care nu oprește nimic

<InteractiveChallenge id="sec-s8-4" />

### 10.11 Ce practici AI sunt acceptabile?

<InteractiveChallenge id="sec-s8-7" />

### 10.12 Linia de workflow care ar fi rulat infostealer-ul

<InteractiveChallenge id="sec-s8-10" />

### 10.13 Ce dovedește un raport ZAP baseline curat?

<InteractiveChallenge id="sec-s8-13" />

### 10.14 De ce pică testul de CSP chiar și pe SECURE?

<InteractiveChallenge id="sec-s8-6" />

### 10.15 Testul care trece și pe codul vulnerabil

<InteractiveChallenge id="sec-s8-14" />

### 10.16 Misiunea finală: poarta de release și Sign-Off-ul pentru FinPulse 1.1

**Context.** Release-ul FinPulse 1.1 conține remedierile tuturor finding-urilor din curs. Echipa îți cere pachetul complet de securitate pentru ședința de Go/No-Go: o poartă automată care rulează la fiecare PR, dovada că poarta chiar detectează problemele și un Security Sign-Off completat.

**Ce ai de făcut:**

1. **Testul porții de release:** scrie `security-tests/tests/s8/mission-release-gate.spec.ts`, cu câte cel puțin o verificare reprezentativă pentru S2 (fingerprinting pe răspunsurile API, rutele operaționale `/.env`, `/metrics`, `/actuator/env` → `404`), S4 (raportul altui tenant → `404`) și S7 (DTO-ul de profil cu trei câmpuri, link preview spre metadata → `400`), plus un **control pozitiv** care trebuie să treacă în ambele moduri.
2. **Dovada pe ambele moduri:** rulează testul în proiectele `secure` (toate verzi) și `vulnerable` (toate cele cu `knownVulnerability()` „expected to fail”, controlul pozitiv verde). Salvează raportul HTML.
3. **SCA:** rulează `npm audit --package-lock-only --audit-level=high` pe ambele profiluri și `pip-audit` pe `examples/s8/python/requirements-demo.txt`; scrie un raport QualiAdept pentru **un** finding SCA (cu triajul din 2.5).
4. **Poarta CI:** explică, în cel mult 10 rânduri, ce job din `security-gates.yml` ar fi oprit fiecare dintre finding-urile S2, S4 și S7 de mai sus și ce job din `vulnerable-demo.yml` dovedește că uneltele le detectează.
5. **Sign-Off:** completează șablonul `docs/QualiAdept_Security_SignOff_Template.md` pentru FinPulse 1.1 (mod securizat), cu tabelul de acoperire OWASP 2021/2025, cel puțin două constatări deschise sau riscuri acceptate și decizia argumentată.

**Criterii de acceptanță:**

- testul trece complet în `secure` și nu are niciun *unexpectedly passed* în `vulnerable`; controlul pozitiv trece în ambele;
- niciun test nu atinge altceva decât laboratorul local; nicio cerere SSRF nu iese din rezolvitorul fals;
- raportul SCA are pachetul, versiunea, advisory-ul (CVE/GHSA), calea din arbore, versiunea reparată și vectorul CVSS 4.0 pentru contextul FinPulse, justificat;
- Sign-Off-ul are decizia, motivul în două fraze, condițiile verificabile (proprietar + termen) și nu conține secrete sau date personale.

**Bonus:** adaugă în `vulnerable-demo.yml` un pas care verifică faptul că raportul ZAP pe modul vulnerabil conține alerta CSP (10038). Ce tip de regresie prinde acest pas?

## Încheierea cursului: cele opt sesiuni, într-un singur playbook 🎓

::: info 🧠 Perspectivă
Ai început cursul cu o hartă (S1) și îl termini cu o poartă (S8). Între ele ai învățat să gândești ca un atacator **și** să scrii ca un inginer QA: fiecare problemă găsită are un raport reproductibil, un scor justificat, un test de regresie și un loc în pipeline. Playbook-ul de mai jos este rezumatul întregului curs într-o singură pagină: îl poți lipi pe peretele echipei.
:::

![Fig. 16 — Harta cursului: cele 8 sesiuni, categoriile OWASP, uneltele și testele care le protejează](/images/sessions/security-testing-owasp/sec_s8/fig15_course_map.png)
<span class="image-caption">**Fig. 16** — Harta cursului: cele 8 sesiuni, categoriile OWASP, uneltele și testele care le protejează:</span>

- **Modulul 1 (S1–S2):** modelarea amenințărilor, suprafața de atac, header-ele și configurarea (A05:2021 / A02:2025).
- **Modulul 2 (S3–S4):** autentificarea și sesiunile (A07), controlul accesului multi-tenant (A01, API1/API3/API5).
- **Modulul 3 (S5–S6):** injecțiile pe server și pe client (A03:2021 / A05:2025), CSRF, clickjacking, upload.
- **Modulul 4 (S7–S8):** criptografia și PII (A02 / A04:2025), logica de business și cursele (A04 / A06:2025), SSRF (A10 → A01:2025), lanțul de aprovizionare și integritatea (A06 / A03:2025, A08), logging-ul și alertarea (A09).
- **Concluzia:** fiecare sesiune lasă în urmă un fișier de teste în `security-tests/tests/s<N>/`, iar toate rulează în aceeași poartă. Asta transformă un curs de security testing într-un sistem care continuă să funcționeze după ce cursul se termină.

### Toate constatările cursului și starea lor finală

În opt sesiuni ai raportat **30** de constatări FinPulse, toate în formatul QualiAdept. Tabelul de mai jos este registrul final, pe commit-ul `175f143` (laboratorul v4). Coloana „VULNERABLE” arată că problema este încă demonstrabilă în modul vulnerabil (intenționat, pentru exerciții): testul ei Playwright este un eșec așteptat în rularea https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329363. Coloana „SECURE” arată starea în modul securizat: testul de regresie este verde în poarta https://github.com/gdatcu/qualiadept-security-testing-owasp/actions/runs/48085329083 (239/239).

| ID | Ses. | Constatarea (pe scurt) | CVSS 4.0 | VULNERABLE | SECURE (stare finală) |
|---|---|---|---|---|---|
| FP-SEC-101 | S1 | viewer-ul exportă utilizatorii tuturor tenanților (BFLA) | 7.1 High | prezent | remediat (verificat) |
| FP-SEC-201 | S2 | CORS reflectă orice `Origin` cu credențiale | 7.1 High | prezent | remediat (verificat) |
| FP-SEC-301 | S3 | JWT `alg:none` și secretul `secret` acceptate | 9.3 Critical | prezent | remediat (verificat) |
| FP-SEC-302 | S3 | token de resetare previzibil, returnat în răspuns, reutilizabil | 9.3 Critical | prezent | remediat (verificat) |
| FP-SEC-303 | S3 | logout fără revocare; `exp` neverificat | 8.3 High | prezent | remediat (verificat) |
| FP-SEC-304 | S3 | enumerarea utilizatorilor la login și la „am uitat parola” | 6.9 Medium | prezent | remediat (verificat) |
| FP-SEC-305 | S3 | login fără limitarea încercărilor | 9.1 Critical | prezent | remediat (verificat) |
| FP-SEC-306 | S3 | token-urile de resetare vechi rămân valide | 2.3 Low | prezent | **reparat în v4**, 2 reteste noi verzi |
| FP-SEC-307 | S3 | cookie `fp_session` fără `HttpOnly`/`Secure`/`SameSite` | 5.9 Medium | prezent | remediat (verificat) |
| FP-SEC-308 | S3 | schimbarea parolei fără parola curentă și fără revocare | 7.6 High | prezent | remediat (verificat) |
| FP-SEC-401 | S4 | BOLA pe `GET /reports/:id` | 7.1 High | prezent | remediat (verificat) |
| FP-SEC-402 | S4 | BFLA pe funcțiile de administrare | 8.7 High | prezent | remediat (verificat) |
| FP-SEC-403 | S4 | mass assignment pe `PATCH /profile` | 8.6 High | prezent | remediat (verificat) |
| FP-SEC-404 | S4 | BOLA pe `GET /invoices/:uuid` | 6.0 Medium | prezent | remediat (verificat) |
| FP-SEC-405 | S4 | BOLA pe `GET /orders/:id` | 5.3 Medium | prezent | remediat (verificat) |
| FP-SEC-406 | S4 | clasificarea `confidential` neaplicată la detaliu | 5.3 Medium | prezent | remediat (verificat) |
| FP-SEC-407 | S4 | admin-ul unui tenant gestionează utilizatori din alt tenant | 7.1 High | prezent | remediat (verificat) |
| FP-SEC-408 | S4 | lista de rapoarte arată viewer-ului rapoartele confidențiale | 5.3 Medium | prezent | **reparat în v3**, retest + test „fără supra-filtrare” verzi |
| FP-SEC-501 | S5 | SQL Injection în `GET /transactions` | 7.1 High | prezent | remediat (verificat) |
| FP-SEC-502 | S5 | NoSQL operator injection în `POST /customers/search` | 7.1 High | prezent | remediat (verificat) |
| FP-SEC-503 | S5 | OS command injection în `POST /exports` | 8.7 High | prezent | remediat (verificat) |
| FP-SEC-601 | S6 | XSS stocat (comentarii, `displayName`) și reflectat (`/search`) | 6.3 Medium | prezent | remediat (verificat) |
| FP-SEC-602 | S6 | CSRF pe `POST /transfers` | 6.9 Medium | prezent | remediat (verificat); din v4, token anti-CSRF pe **toate** formularele |
| FP-SEC-603 | S6 | upload nerestricționat (SVG, path traversal, mărime) | 6.3 Medium | prezent | remediat (verificat) |
| FP-SEC-604 | S6 | clickjacking | 5.1 Medium | prezent | remediat (verificat) |
| FP-SEC-701 | S7 | over-fetching pe `GET /users/:id` (hash, CNP, cheie API) | 8.6 High | prezent | remediat (verificat) |
| FP-SEC-702 | S7 | prețul trimis de client este acceptat | 7.1 High | prezent | remediat (verificat) |
| FP-SEC-703 | S7 | race condition la retragere (TOCTOU), P1 | 6.0 Medium | prezent | remediat (verificat) |
| FP-SEC-704 | S7 | SSRF în link preview spre metadata | 8.4 High | prezent | remediat în aplicație; **condiție** IMDSv2 pe infrastructură |
| FP-SEC-801 | S8 | dependențe cu advisory-uri (lodash, minimist) | 5.3 Medium | prezent (npm audit, Trivy) | remediat în profilul securizat (npm audit 0, Trivy 0); profilul vulnerabil = risc acceptat pentru laborator |

În plus, poarta a găsit **două defecte reale** pe care nimeni nu le plantase (6.5): ZAP 10024 (parola în URL, reparat în v3) și ZAP 10202 (formulare fără token anti-CSRF, reparat în v4). Ultimele două constatări care rămăseseră deschise în modul securizat, **FP-SEC-306** și **FP-SEC-408**, au parcurs și ele ciclul complet: găsit → raportat → reparat → retest trecut. La finalul cursului, modul securizat nu mai are nicio constatare deschisă în aplicație; rămân doar condiția de infrastructură a FP-SEC-704 și riscul acceptat FP-SEC-801, ambele documentate în Sign-Off.

### Playbook-ul QualiAdept, pe scurt

| Fază | Ce faci | Livrabil | Sesiunea |
|---|---|---|---|
| 1. Înțelege | DFD, granițe de încredere, STRIDE-lite, Matricea Suprafeței de Atac, abuse cases | harta + lista de amenințări prioritizate | S1 |
| 2. Observă | HTTP forensics, header-e, erori, CORS, rute operaționale | auditul de 5 minute | S2 |
| 3. Testează identitatea | enumerare, rate limit, sesiuni, JWT, resetare | matricea de autentificare | S3 |
| 4. Testează accesul | 4 conturi × 2 tenanți: BOLA, BFLA, mass assignment | matricea RBAC | S4 |
| 5. Testează input-ul | SQL/NoSQL/OS (detecție nedistructivă), XSS în context, CSRF, upload | payload-uri de detecție + dovezi | S5–S6 |
| 6. Testează datele și regulile | parole, PII, secrete, invarianți, stări, curse, SSRF | rapoarte FP-SEC + teste | S7 |
| 7. Automatizează | SCA, Dependabot, integritate CI, ZAP baseline, Playwright în poartă | `security-gates.yml` verde + demo pe vulnerabil | S8 |
| 8. Decide și raportează | standardul QualiAdept, CVSS 4.0, severitate vs. prioritate, Sign-Off | Sign-Off semnat | S8 |

![Foto 6 — Farul de pe insula Alcatraz, noaptea](/images/sessions/security-testing-owasp/photos/sec_s8_lighthouse.jpg)
<span class="image-caption">**Foto 6** — Farul de pe insula Alcatraz (San Francisco), noaptea. Un far nu împiedică furtunile, dar luminează continuu, pentru oricine trece, aceleași pericole cunoscute. Poarta de securitate, alertele și testele de regresie au același rol: o lumină care nu se stinge după ce ai terminat proiectul. Sursa: Stan Fong, Wikimedia Commons, licență CC BY-SA 3.0 (https://commons.wikimedia.org/wiki/File:The_Alcatraz_Lighthouse_and_Warden%27s_Mansion.jpg).</span>

#### 🎓 Mesajul de final al cursului

Securitatea nu este o fază de la sfârșitul proiectului și nici munca unei singure echipe. Este o proprietate a produsului pe care o verifici continuu, la fel ca performanța sau accesibilitatea, iar inginerul QA este omul cel mai bine poziționat să o facă: știi să gândești în cazuri limită, știi să automatizezi, știi să scrii un raport pe care cineva îl poate repara. Din acest curs păstrează patru reflexe. **Întreabă „ce presupune codul?”** înainte de „ce payload trimit?”. **Testează doar unde ai voie**, cu payload-uri care detectează fără să distrugă. **Fiecare finding devine un test** care descrie comportamentul securizat și care rulează la fiecare build. **Raportează ca să fii reparat, nu ca să ai dreptate**: o cauză pe raport, pași reproductibili, scor justificat, prioritate argumentată. Laboratorul FinPulse rămâne al tău: adaugă-i propriile vulnerabilități, scrie-le testele și folosește-l ca teren de antrenament pentru tot ce vei învăța de acum înainte. Succes, și ne vedem la următorul curs QualiAdept!

## Capitolul Bonus: Trei incidente reale din lanțul de aprovizionare 📰

### B.1 event-stream / flatmap-stream (2018): pachetul predat unui străin

`event-stream` era un pachet npm foarte popular (milioane de descărcări pe săptămână), întreținut de un singur autor care nu mai lucra activ la el. În toamna lui 2018, un utilizator nou, care s-a prezentat ca dispus să-l întrețină, a primit drepturi de publicare. A adăugat apoi o dependență nouă, `flatmap-stream`, a cărei versiune `0.1.1` conținea cod malițios criptat, activat doar într-un context foarte precis: build-ul unei aplicații de portofel bitcoin (Copay), unde încerca să fure fondurile utilizatorilor. Codul a fost descoperit în noiembrie 2018, de un dezvoltator care investiga un avertisment de depreciere, și discutat public în issue-ul #116 al proiectului; pachetul malițios a fost retras din registru.

**Ce înseamnă pentru tester:** nicio unealtă SCA nu avea un advisory în momentul publicării, deci `npm audit` era curat. Semnalele erau altele, toate verificabile într-un PR de actualizare (Capitolul 3): o **dependență tranzitivă nouă**, publicată recent, de un mentenant nou, fără istoric. Clasificare: A06:2021 / A03:2025, A08 (integritate), CWE-506 (Embedded Malicious Code).

### B.2 polyfill.io (2024): un domeniu cumpărat, peste o sută de mii de site-uri

Serviciul `polyfill.io` livra de pe CDN un script care completa funcții lipsă în browsere vechi; zeci de mii de site-uri îl includeau direct, cu `<script src="https://cdn.polyfill.io/…">`. În februarie 2024, domeniul și contul GitHub al proiectului au fost cumpărate de o companie nouă. În iunie 2024, firma de securitate Sansec a raportat că scriptul livrat de domeniu fusese modificat pentru a injecta cod malițios, care redirecționa o parte din vizitatorii pe mobil către site-uri frauduloase; peste 100 000 de site-uri includeau scriptul. Registrarul a suspendat domeniul, iar Cloudflare și Fastly au oferit copii sigure.

**Ce înseamnă pentru tester:** un script de pe un domeniu terț rulează cu toate drepturile paginii tale. Testul din Capitolul 4 (lista resurselor de la terți, SRI, versiuni fixate, CSP care permite doar domeniile necesare) ar fi semnalat dependența ca risc înainte de incident. Un URL de tip „ultima versiune” nu poate avea SRI stabil. Clasificare: A08:2021 / A08:2025, A06 / A03:2025, CWE-829 (Inclusion of Functionality from Untrusted Control Sphere).

### B.3 British Airways (2018): 22 de linii de JavaScript și 15 zile de skimming

Între 21 august și 5 septembrie 2018, atacatorii (atribuiți grupărilor de tip *Magecart*) au modificat un script legitim de pe site-ul British Airways, o bibliotecă Modernizr servită chiar de serverele companiei, adăugând câteva zeci de linii care copiau datele introduse în formularul de plată și le trimiteau către un domeniu cu nume asemănător, controlat de atacatori. Compania a aflat de la un terț. Autoritatea britanică pentru protecția datelor (ICO) a constatat că erau afectate aproximativ 429 000 de persoane, inclusiv date complete de card pentru o parte dintre ele, și a amendat compania în octombrie 2020 cu 20 de milioane de lire sterline (amenda propusă inițial fusese de peste 183 de milioane).

**Ce înseamnă pentru tester:** integritatea codului din browser contează și pentru fișierele proprii. Monitorizarea modificărilor scripturilor de pe paginile de plată, un CSP cu `connect-src` restrictiv (datele nu ar fi putut pleca spre un domeniu nepermis), SRI pentru resursele statice versionate și alertarea la modificări (A09) ar fi scurtat cele 15 zile. Clasificare: A08:2021 / A08:2025, A09, CWE-494, CWE-353.

![Foto 7 — Un Boeing 777-200ER British Airways, la aterizare pe aeroportul Washington Dulles](/images/sessions/security-testing-owasp/photos/sec_s8_ba.jpg)
<span class="image-caption">**Foto 7** — Un Boeing 777-200ER British Airways, la aterizare pe aeroportul Washington Dulles. Incidentul din 2018 a devenit unul dintre exemplele de referință pentru riscul scripturilor modificate pe paginile de plată și pentru amenzile GDPR legate de securitatea aplicațiilor web. Sursa: Acroterion, Wikimedia Commons, licență CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:British_Airways_Boeing_777-200ER_G-VIIH_IAD_VA1.jpg).</span>

::: info 🧪 Exercițiu de reflexie
Pentru fiecare dintre cele trei incidente, numește **controlul automat** din această sesiune care l-ar fi detectat cel mai devreme (SCA, revizuirea lockfile-ului, SRI/CSP, poarta CI, monitorizarea) și **momentul** în care ar fi acționat: la PR, la build, la deploy sau în producție. Care dintre ele nu putea fi prins de nicio unealtă bazată pe advisory-uri și de ce?
:::

## Anexa: Soluții și indicații

::: details 🔑 Afișează soluțiile și indicațiile (click pentru a deschide)

### Soluțiile provocărilor interactive (Capitolul 10)

Răspunsurile sunt în ordinea din Capitolul 10. Citește-le doar după ce ai încercat provocarea în LMS.

#### 10.1 Instalarea reproductibilă în CI (`sec-s8-8`)

**Variante acceptate:** `npm ci`, `npm ci --ignore-scripts`, `npm ci --ignore-scripts --no-audit --no-fund`, `npm clean-install`

**Explicație:** `npm ci` (clean install) – instalează exact lockfile-ul, șterge `node_modules` înainte și pică dacă lockfile-ul și `package.json` nu se potrivesc. În lab: `npm ci --ignore-scripts --no-audit --no-fund` (fără scripturi de instalare). `npm install` / `npm i` pot rezolva intervalele `^`/`~` la versiuni noi și pot rescrie lockfile-ul, iar `npm update` actualizează intenționat. Lockfile-ul se revizuiește în PR ca orice cod: un diff de sute de linii pentru „un mic update” merită o întrebare (typosquatting, dependențe tranzitive noi).

#### 10.2 Comanda nativă SCA pentru proiecte Node.js (`sec-s8-1`)

**Variante acceptate:** `npm audit`, `npm audit --audit-level=high`, `npm audit --omit=dev`, `npm audit --audit-level=critical`, `npm audit --audit-level=moderate`, `npm audit --json`, `npm audit --omit=dev --audit-level=high`, `npm audit --audit-level=high --omit=dev`

**Explicație:** `npm audit` trimite arborele de dependențe din `package-lock.json` către endpoint-ul de advisories al registry-ului npm (date din GitHub Advisory Database) și iese cu cod nenul când găsește vulnerabilități la nivelul cerut (`--audit-level=high` sau `critical`), deci poate opri pipeline-ul (A06:2021, A03:2025 Software Supply Chain Failures). `--omit=dev` ignoră dependențele de dezvoltare. `npm audit fix` modifică dependențele, așa că e o remediere, nu un gate. `npm outdated` arată doar versiunile vechi, nu CVE-urile.

#### 10.3 Ce verificări de securitate pot fi automatizate direct în Playwright / API CI? (`sec-s8-2`)

**Răspuns corect:** A + B + C

**Explicație:** A, B, C – corecte. Header-ele (prezență și valoare), matricea 401/403 cu două token-uri și payload-urile canary de XSS (cu listener pe `page.on('dialog')`) sunt verificări deterministe, care merg rulate la fiecare PR, pe lab-ul pornit în CI în modul SECURE. D – greșit: automatizarea nu înlocuiește threat modeling-ul, review-ul de arhitectură sau testarea manuală a logicii de business. Prinde regresii, nu clase noi de probleme.

#### 10.4 Standardul QualiAdept pentru Raportarea unui Bug de Securitate (`sec-s8-3`)

**Răspuns corect:**

1. Titlu + Categorie OWASP + Severitate (ex: [A01 BOLA] Critical — Tenant A citește rapoartele Tenant B)
2. Mediu de testare și precondiții (Staging URL, rolurile și conturile de test implicate)
3. Pași exacți de reproducere + cererea `curl`/HTTP și dovada răspunsului vulnerabil
4. Impact de business, comportament securizat așteptat și criteriu de retestare

**Explicație:** Un raport structurat elimină ambiguitatea, justifică prioritatea în fața Product Management-ului și definește exact ce va retesta QA.

#### 10.5 Ciclul de viață al unei vulnerabilități într-o dependență (`sec-s8-12`)

**Răspuns corect:**

1. Un cercetător găsește problema și o raportează coordonat mentenanților
2. Se publică advisory-ul: CVE + intrarea GHSA / OSV, cu intervalul de versiuni afectate și versiunea reparată
3. Instrumentele SCA (npm audit, pip-audit, Trivy, Dependabot) încep să raporteze problema în proiectele care au deja versiunea vulnerabilă
4. Dependabot deschide un PR cu versiunea reparată
5. Testele (inclusiv cele de securitate din gate) confirmă că update-ul nu strică nimic
6. Release-ul ajunge în producție

**Explicație:** Ordinea din 1.3: (1) raportare coordonată, (2) advisory CVE/GHSA/OSV, (3) SCA raportează (build-ul de azi pică fără nicio modificare în cod), (4) PR Dependabot, (5) testele confirmă, (6) producția. Metrica urmărită nu e „câte vulnerabilități avem”, ci CÂT DUREAZĂ de la (2) la (6). Cere echipei câte PR-uri de securitate sunt deschise de peste 14 zile și mediana timpului până la merge. Un pachet „sigur” de ani de zile poate deveni vulnerabil peste noapte (ex. `lodash`, reparat în `4.18.1`), de aceea SCA rulează la FIECARE build.

#### 10.6 Ce comenzi generează un SBOM? (`sec-s8-11`)

**Răspuns corect:** A + C + D

**Explicație:** A, C, D – corecte (tabelul din 1.4): `npm sbom` (npm ≥ 9.5, CycloneDX sau SPDX), `pip-audit … -f cyclonedx-json` și `trivy fs --format cyclonedx` scriu inventarul complet (nume, versiune, sursă, licență, hash). B – greșit: `npm audit` raportează doar vulnerabilitățile cunoscute, nu toate componentele. E – greșit: `npm outdated` arată doar pachetele cu versiuni mai noi. SBOM-ul e util la release (ce livrăm?), la un advisory nou (suntem afectați și unde?) și la audit (ce licențe folosim?).

#### 10.7 Unde a ajuns A06:2021 în OWASP Top 10:2025? (`sec-s8-5`)

**Răspuns corect:** A) În A03:2025 Software Supply Chain Failures (extins la tot lanțul).

**Explicație:** A – corect: în 2025, A06:2021 a devenit A03:2025 Software Supply Chain Failures și acoperă acum tot lanțul de livrare: dependențe compromise, build, pipeline-uri, distribuție. Alte mutări utile în rapoarte: SSRF (A10:2021) intră în A01:2025, A05:2021 Misconfiguration devine A02:2025, A02:2021 Crypto devine A04:2025, A03:2021 Injection devine A05:2025, A04:2021 Insecure Design devine A06:2025, iar A10:2025 e o categorie nouă (Mishandling of Exceptional Conditions). B – greșit: A10:2025 e categoria nouă despre tratarea erorilor. C – greșit: A06:2025 e Insecure Design (fostul A04:2021). D – greșit: riscul a fost extins, nu eliminat.

#### 10.8 Triajul unei constatări SCA (`sec-s8-9`)

**Răspuns corect:** D) Triaj: nu ajunge în producție, dar are fix → un tichet pentru această cauză și update într-un PR.

**Explicație:** D – corect (2.5): întrebarea 1 (ajunge în producție?) → nu, deci prioritate mai mică. Întrebarea 2 (există fix?) → da, deci update într-un PR. Raportezi O cauză per tichet, cu toate detaliile, iar testele din gate confirmă că update-ul nu strică nimic. A – greșit: un tichet „npm audit a găsit X” fără context e ignorat, iar severitatea în context e mai mică. B – greșit: și instrumentele de dezvoltare rulează pe mașini și în CI cu acces la cod și secrete, deci „mai mic” nu înseamnă „zero”. C – greșit: `|| true` transformă gate-ul în decor (vezi `sec-s8-4`). E – greșit: contextul se exprimă prin metricile de mediu (CVSS-BE), argumentate, nu printr-un 0.0 arbitrar.

#### 10.9 Opțiunea care oprește scripturile de instalare (`sec-s8-15`)

**Variante acceptate:** `--ignore-scripts`, `ignore-scripts`, `npm ci --ignore-scripts`, `--ignore-scripts=true`

**Explicație:** `--ignore-scripts` – în lab: `npm ci --ignore-scripts --no-audit --no-fund`. Un `postinstall` rulează cod arbitrar pe runner, cu acces la sursă și uneori la secrete, adică exact mecanismul din multe atacuri de supply chain (Bonus: event-stream). Celelalte verificări dintr-un PR de update (3.2): release notes (versiune majoră? mentenant nou?), diff-ul lockfile-ului (pachete tranzitive noi, typosquatting), gate-ul verde și testul de regresie al constatării. `--no-audit` și `--no-fund` doar elimină mesajele, iar `--omit=dev` exclude pachetele de dezvoltare, dar scripturile celor rămase rulează în continuare.

#### 10.10 Gate-ul de securitate care nu oprește nimic (`sec-s8-4`)

**Răspuns corect:** Linia 4: `- run: npm audit --audit-level=high || true`

**Explicație:** Linia 4: `|| true` transformă orice cod de ieșire nenul al lui `npm audit` în 0, deci pasul e mereu verde și gate-ul nu oprește niciun merge. Corect: `npm audit --audit-level=high` fără `|| true`. Excepțiile acceptate se documentează explicit (advisory, motiv, termen), nu se ascund. Același tipar apare la Trivy (`--exit-code 1 --severity HIGH,CRITICAL`) și la ZAP (`fail_action`). Liniile 1–3 și 5 sunt pași normali: checkout, Node, instalare din lockfile (`npm ci`), teste.

#### 10.11 Ce practici AI sunt acceptabile? (`sec-s8-7`)

**Răspuns corect:** A + B + C

**Explicație:** A, B, C – corecte: minimizezi datele trimise (nimic secret și nimic personal), verifici fiecare idee prin test reproductibil și păstrezi aceleași reguli etice ca la orice payload. D – greșit: un ORM nu previne BOLA, mass assignment sau `ORDER BY` dinamic, iar AI-ul poate halucina garanții. Fără test nu ai dovadă. E – greșit: un token de producție e un secret activ, iar trimis unui serviciu extern devine incident de securitate (vezi Okta 2023, sesiuni scurse din fișiere HAR).

#### 10.12 Linia de workflow care ar fi rulat infostealer-ul (`sec-s8-10`)

**Răspuns corect:** Linia 6: `- uses: aquasecurity/trivy-action@v0.34.2`

**Explicație:** Linia 6: `@v0.34.2` e un tag Git mutabil, iar workflow-ul rulează ce indică tag-ul ÎN ACEL MOMENT. În martie 2026 tag-ul a fost mutat spre un commit care căuta secrete pe runner și le trimitea atacatorului. Fix: SHA complet (40 hex) + versiunea în comentariu (`@<sha> # v0.36.0`), iar Dependabot (`package-ecosystem: github-actions`) propune actualizările ca PR-uri. Liniile 3 și 7 sunt fixate pe SHA (corect). Liniile 1–2 aplică privilegiul minim, linia 4 nu păstrează token-ul în `.git/config`, iar linia 5 face o instalare reproductibilă, fără scripturi de instalare.

#### 10.13 Ce dovedește un raport ZAP baseline curat? (`sec-s8-13`)

**Răspuns corect:** A) Baseline-ul pasiv a verificat paginile publice găsite de spider; autorizarea API e acoperită de Playwright.

**Explicație:** A – corect (6.4): baseline-ul e PASIV, adică analizează doar răspunsurile paginilor găsite urmând link-urile și formularele. Nu se loghează singur, nu ghicește rute API, nu rulează fluxuri cu mai mulți pași și nu trimite payload-uri. De aceea gate-ul FinPulse are și suita Playwright, care lovește explicit rutele API cu fiecare rol. B, C – greșit: o concluzie de tipul „aplicația e sigură” depășește ce a testat instrumentul. D – greșit: scanarea activă (care trimite payload-uri) e altceva decât baseline-ul. E – greșit: regulile IGNORE din lab sunt informaționale (ex. 10049, 10109) sau nepotrivite pentru un lab local (90004 Spectre). Fiecare excepție are un motiv scris, dar nu e un risc de securitate acceptat.

#### 10.14 De ce pică testul de CSP chiar și pe SECURE? (`sec-s8-6`)

**Răspuns corect:** A) `headers()` are chei cu litere mici: `['content-security-policy']`, plus aserțiuni pe valoare.

**Explicație:** A – corect: `APIResponse.headers()` întoarce un obiect cu chei lowercase (spre deosebire de `headersArray()`, care păstrează forma originală), deci `['Content-Security-Policy']` e mereu `undefined`. Un test util verifică și valoarea: un CSP `default-src *` ar trece de `toBeDefined()` (vezi `sec-s2-4`). Același test trebuie să pice pe VULNERABLE și să treacă pe SECURE. B – greșit: lab-ul trimite CSP și pe paginile publice, iar problema e cheia. C – greșit: header-ele fac parte din răspunsul HTTP, oricine ar face cererea. D – greșit: cu cheia greșită valoarea rămâne `undefined`, deci și `toBeTruthy()` pică.

#### 10.15 Testul care trece și pe codul vulnerabil (`sec-s8-14`)

**Răspuns corect:** Linia 5: `expect(r.headers()['X-Powered-By']).toBeUndefined();`

**Explicație:** Linia 5: `r.headers()` întoarce numele header-elor cu LITERE MICI, deci `['X-Powered-By']` e mereu `undefined`, iar testul trece și pe codul vulnerabil. Corect: `r.headers()['x-powered-by']`. E exact capcana din 7.3: „testul trebuie să poată pica”. Îl rulezi întâi pe modul vulnerabil (sau cu fix-ul comentat), iar proiectul `vulnerable` face automat această verificare, pentru că `knownVulnerability()` așteaptă un eșec. Liniile 1–4 sunt corecte: titlul conține categoria, `knownVulnerability` documentează constatarea, iar statusul e verificat.

### Exercițiile de reflexie – indicații

- **`--audit-level=critical` vs. `high` (Capitolul 2):** câștigi mai puține build-uri blocate, pierzi toate advisory-urile High (majoritatea celor exploatabile). Combinația recomandată: poarta pe `high` + `--omit=dev` dacă dependențele de dezvoltare nu ajung în producție, plus un raport complet (`--json`, toate severitățile) arhivat ca artifact și revizuit săptămânal, cu excepțiile documentate.
- **„GO” în loc de „GO cu condiții” (Capitolul 9):** un risc acceptat documentat are un proprietar, un termen și un control compensator, iar dacă incidentul apare, echipa știa și a decis conștient. O condiție ascunsă transformă aceeași problemă într-o surpriză, fără proprietar, fără plan și fără urmă scrisă. Răspunsul către PO: „Pot marca GO doar dacă cele două condiții devin riscuri acceptate semnate de dumneavoastră, cu termen.”
- **Incidentele din Bonus:** event-stream – revizuirea lockfile-ului în PR (dependență tranzitivă nouă, mentenant nou), la PR; nicio unealtă bazată pe advisory-uri nu îl putea prinde la publicare, pentru că advisory-ul a apărut după descoperire. polyfill.io – inventarul scripturilor terțe + SRI + CSP, la build/deploy (testul Playwright sau ZAP pe paginile publice). British Airways – CSP cu `connect-src` restrictiv (blochează exfiltrarea) și monitorizarea integrității scripturilor de pe paginile de plată, în producție (A09).

### Misiunea finală – soluție de referință pentru testul porții

Soluția de referință (adăugată în depozitul laboratorului, `security-tests/tests/s8/mission-release-gate.spec.ts`):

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

- **S2:** în vulnerabil, răspunsurile API au `X-Powered-By: Express` și `Server: FinPulse/1.0.0 (Node.js v22)`, iar `/.env`, `/metrics`, `/actuator/env` răspund `200`; în securizat, header-ele lipsesc și rutele răspund `404`.
- **S4:** raportul `1043402` aparține Org Beta; Alice primește `200` în vulnerabil și `404` în securizat.
- **S7:** profilul are 13 câmpuri în vulnerabil și 3 în securizat; link preview-ul spre metadata dă credențialele false, respectiv `400 ssrf_blocked`.
- **Controlul pozitiv** (`/__lab/info`, cu `mode` egal cu proiectul) trece în ambele: dovedește că un eșec în celelalte teste nu vine dintr-un laborator oprit sau dintr-un URL greșit.
- **Pasul 4 (poarta CI):** jobul `playwright` din `security-gates.yml` ar fi oprit toate trei (`s2/misconfiguration`, `s4/access-control`, `s7/crypto-logic-ssrf` și testul misiunii), iar ZAP baseline ar fi semnalat și fingerprinting-ul S2. În `vulnerable-demo.yml`, `playwright-vulnerable` și `zap-vulnerable` publică eșecurile așteptate și raportul ZAP.
- **Bonusul:** `grep -q '10038' report_md.md` pe raportul ZAP vulnerabil prinde regresia **uneltei**: scanerul devenit „orb” la lipsa CSP, cu poarta verde.
:::
