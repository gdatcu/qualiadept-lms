# Session 10: Running Collections with Newman

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-10-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
</div>

---

## Chapter 1: From a Click to the Command Line – Why We Need Newman 🖥️

::: info 🧠 Perspective
In Session 9 we built a professional Postman collection: variables, environments, automated tests, chained flows and the Collection Runner. Still, someone has to open Postman and press "Run". What happens when the team makes 30 code changes a day? Or when the release happens at 2 a.m.? Our tests become truly valuable only when they run **by themselves**, on every change, without human intervention. For that we need **Newman**: Postman without a graphical interface, driven from the command line.
:::

### 1.1 The four steps of API test automation

![Fig. 1 — The steps of automation: from a manual click to a CI/CD pipeline](/images/sessions/masterclass-qa-manual/qa_s10_en/fig01_automation_steps.png)
<span class="image-caption">**Fig. 1** — The steps of automation: from a manual click to a CI/CD pipeline:</span>

- **Step 1 – Manual requests (Session 8)**: you send each request and check the response with the naked eye.
- **Step 2 – Tests in Postman (Session 9)**: the checks are written in JavaScript, but you still run each request manually.
- **Step 3 – Collection Runner**: you run the whole collection with one click, but still from the Postman interface.
- **Step 4 – Newman in CI/CD (today)**: the collection runs automatically, from the command line, on every code change, and the results go into reports and notifications.
- **On the vertical axis**: with every step, the frequency of runs goes up and the human effort per run goes down.

### 1.2 What Newman is

**Newman** is Postman's official command-line collection runner. It is an **open-source** application written in JavaScript that runs on the **Node.js** platform. It takes the same files you export from Postman (the collection and the environment, in JSON format) and executes exactly the same requests and tests, with the same pre-request and post-response scripts.

![Fig. 2 — How Newman works](/images/sessions/masterclass-qa-manual/qa_s10_en/fig02_newman_flow.png)
<span class="image-caption">**Fig. 2** — How Newman works:</span>

- **Inputs**: the collection (`collection.json`), the environment (`environment.json`), optionally the global variables and a data file (CSV/JSON).
- **The engine**: Newman, run by Node.js, sends the requests to the API and executes the scripts.
- **Outputs**: reports produced by **reporters**: coloured text in the terminal, HTML for people, JUnit XML for CI servers, JSON for other tools.
- **The exit code**: `0` if all tests passed, non-zero (usually `1`) if at least one test failed. A CI pipeline uses it to decide whether to stop the delivery.

> 💡 **Did you know?** Besides Newman, Postman also offers its own command-line tool, **Postman CLI** (the `postman` command), launched in 2023. Postman CLI is tied to a Postman account and can run collections straight from the Postman cloud, with reporting inside the app. Newman remains account-independent, open-source and very widespread in existing pipelines. The concepts in this session apply to both, and the syntax differences are small.

### 1.3 Why the command line?

For many manual testers, the terminal looks intimidating: a black screen with no buttons. In fact, the command line has three qualities that make it ideal for automation:

| Quality | What it means | Example |
|---|---|---|
| **Repeatability** | The same command always produces the same action | `newman run collection.json -e test.json` runs identically today and in a year |
| **Composability** | Commands can be combined and scheduled | Run the tests, then e-mail the report if they failed |
| **No interface** | Runs on servers without a screen, in containers, in the cloud | A GitHub Actions CI server has neither a mouse nor a monitor |

::: tip 💡 QualiAdept Analogy: "The autopilot"
An airline pilot knows how to fly manually and does so at take-off and landing, the moments that require human judgement. For the rest of the flight, hours of cruising, the pilot uses the **autopilot**, which keeps exactly the same parameters, minute after minute, without getting tired. Postman is the control stick: you use it when you explore, build and debug tests. Newman is the autopilot: it flawlessly repeats, hundreds of times, what you built. A good tester uses both, each at the right moment.
:::

---

![Photo 1 — A DEC PDP-11/70 minicomputer, from the family on which the UNIX system was developed in the 1970s](/images/sessions/masterclass-qa-manual/photos/qa_s10_pdp11.jpg)
<span class="image-caption">**Photo 1** — A DEC PDP-11/70 minicomputer, from the family on which the UNIX system was developed in the 1970s. Today's short, composable and repeatable terminal commands, including "newman run", directly inherit the philosophy of those years. Source: Joe Mabel, Wikimedia Commons, licence CC BY-SA 3.0.</span>

::: info 🧪 Reflection Exercise
Think about your current project or an application you know. How many times a day or a week does the code change? How long does a complete manual run of the API tests in Postman take, including reading the results? Multiply the two values. The result is the time the team loses every month if the tests are not automated in a pipeline or, more realistically, the number of code changes that reach production untested.
:::

---

## Chapter 2: Installing Node.js, npm and Newman ⚙️

::: info 🧠 Perspective
In the IT Masterclass (Session 5) we saw that a program written in an interpreted language needs an "engine" to run it. Newman is written in JavaScript, so it needs the JavaScript engine that works outside the browser: **Node.js**. Together with Node.js we get **npm**, the "app store" of the JavaScript world, from which we will install Newman.
:::

### 2.1 The three pieces and how they relate

![Fig. 3 — Installation steps: Node.js → npm → Newman → HTML reporter](/images/sessions/masterclass-qa-manual/qa_s10_en/fig03_install_steps.png)
<span class="image-caption">**Fig. 3** — Installation steps: Node.js → npm → Newman → HTML reporter:</span>

- **Node.js**: the environment that runs JavaScript outside the browser. You install it once.
- **npm** (*Node Package Manager*): comes automatically with Node.js and installs packages (libraries and tools) from the public npm registry.
- **Newman**: an npm package, installed globally so it is available as a command in any folder.
- **newman-reporter-htmlextra**: an additional community-built package that generates detailed HTML reports.
- **Verification**: each step is confirmed with a version command (`node -v`, `npm -v`, `newman -v`).

![Photo 2 — Dennis Ritchie (right), co-creator of the UNIX system and the C language, with his colleague Doug McIlroy, who invented the command-line "pipe"](/images/sessions/masterclass-qa-manual/photos/qa_s10_ritchie.jpg)
<span class="image-caption">**Photo 2** — Dennis Ritchie (right), co-creator of the UNIX system and the C language, with his colleague Doug McIlroy, who invented the command-line "pipe". Their idea of small programs that do one thing well and can be chained together underpins CLI tools such as npm and Newman. Source: Denise Panyik-Dale, Wikimedia Commons, licence CC BY 2.0.</span>

### 2.2 Installing Node.js

1. Go to the official site `nodejs.org` and download the **LTS** (*Long Term Support*) version. It is the stable variant, recommended for production and for tools such as Newman.
2. Run the installer with the default options. On Windows, make sure the option to add Node.js to the **PATH** is ticked.
3. **Close and reopen** the terminal. This step is often forgotten: terminals opened before the installation do not "see" the new commands yet.
4. Check the installation:

```bash
node -v
npm -v
```

You should see two version numbers, for example `v22.x.x` and `10.x.x` (the exact versions depend on when you install).

> 💡 **Did you know?** Node.js was created in 2009 by American programmer **Ryan Dahl**. His idea was to use Google Chrome's ultra-fast JavaScript engine (V8) outside the browser as well, for servers. Today npm is the largest software package registry in the world, with millions of published packages.

![Photo 3 — Ryan Dahl, creator of the Node](/images/sessions/masterclass-qa-manual/photos/qa_s10_dahl.jpg)
<span class="image-caption">**Photo 3** — Ryan Dahl, creator of the Node.js platform (2009), on which Newman runs. His idea was to take the V8 JavaScript engine from Google Chrome and use it outside the browser. Source: David Calhoun, Wikimedia Commons, licence CC BY 2.0.</span>

### 2.3 Where you type the commands: the terminal

| Operating system | Recommended terminal | How to open it |
|---|---|---|
| Windows | **PowerShell** or Windows Terminal | Windows key → "PowerShell" |
| macOS | **Terminal** | Cmd+Space → "Terminal" |
| Linux | The distribution's terminal | Ctrl+Alt+T (on most distributions) |
| Any system | The integrated terminal in **VS Code** | View menu → Terminal |

A few basic commands, enough for this session:

| Action | Windows (PowerShell) | macOS / Linux |
|---|---|---|
| Where am I? | `pwd` (or `Get-Location`) | `pwd` |
| What files are here? | `ls` (or `dir`) | `ls` |
| Go into a folder | `cd api-tests` | `cd api-tests` |
| Go up one level | `cd ..` | `cd ..` |
| Create a folder | `mkdir reports` | `mkdir reports` |
| Clear the screen | `cls` (or `clear`) | `clear` |

### 2.4 Installing Newman and the HTML reporter

```bash
npm install -g newman
npm install -g newman-reporter-htmlextra
newman -v
```

The `-g` (*global*) option installs the package for the whole system, so that the `newman` command is available from any folder.

::: warning 🕵️ The Tester's Eye: the three most common installation problems
1. **"newman is not recognized as an internal or external command"** (Windows) or **"command not found"** (macOS/Linux): the terminal was opened before the installation, or the global npm folder is not in the PATH. Close and reopen the terminal. If the problem persists, run `npm config get prefix` to see where npm installs global packages, and add that folder to the PATH.
2. **"running scripts is disabled on this system"** (PowerShell on Windows): PowerShell's security policy blocks the scripts installed by npm. The usual fix, for the current user: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`. On a company laptop, check the IT team's rules first.
3. **Permission errors (EACCES)** on macOS/Linux during global installation: do not use `sudo npm install -g` as a quick fix. The recommended option is a Node version manager (for example `nvm`), which installs everything in the user's folder.
:::

---

### 2.5 Global or local? The professional option with package.json

Global installation is perfect for learning. In real projects, teams prefer **local** installation, in the project folder. That way every colleague and every CI server uses **exactly the same version** of Newman:

```bash
mkdir simple-books-api-tests
cd simple-books-api-tests
npm init -y
npm install --save-dev newman newman-reporter-htmlextra
```

The `npm init -y` command creates the `package.json` file, the project's "identity card". After installation, it contains the exact versions of the packages. Newman commands are then run with `npx newman ...`, which uses the project's local version instead of the global one.

::: info 🧪 Reflection Exercise
Install Node.js, Newman and the htmlextra reporter on your computer and write down the versions shown by the three `-v` commands. Then create the `simple-books-api-tests` folder and run `npm init -y`. Open `package.json` in a text editor. What information does it contain? What do you think happens if a colleague has Newman 5 and you have Newman 6, and you both run the same collection? Why is it useful for the version to be pinned in the project?
:::

---


<InteractiveChallenge id="qa-s10-1" />

## Chapter 3: The First Newman Run 🚀

::: info 🧠 Perspective
We have the tools installed and the collection exported in Session 9. It is time for the first run. You will see that, although the interface is just text, the terminal report contains the same information as the Collection Runner results: the requests, the status codes, the durations and the passed or failed tests.
:::

### 3.1 Exporting the collection and the environment from Postman

1. In Postman, right-click the collection → **Export** → format **Collection v2.1** (recommended) → save as `simple-books.postman_collection.json`.
2. In the Environments section, click the three dots next to the environment → **Export** → save as `simple-books.postman_environment.json`.
3. Copy both files into the project folder `simple-books-api-tests`.

> 💡 **Did you know?** On export, Postman writes the **initial values** of the variables into the environment file, not the current ones (remember the difference from Session 9). If you put the token only in the current value, as you should, the exported file does not contain the token. This is exactly what we want: the file can be saved in Git without exposing secrets. The token will be obtained automatically by the registration request or passed in by the pipeline from outside.

### 3.2 The basic command

```bash
newman run simple-books.postman_collection.json -e simple-books.postman_environment.json
```

- `newman run`: runs a collection.
- The first argument: the path to the collection file. It can also be a URL, for example the public link of a collection or a link through the Postman API.
- `-e` (or `--environment`): the environment file.

### 3.3 How to read the terminal report

![Fig. 4 — Anatomy of the Newman terminal report](/images/sessions/masterclass-qa-manual/qa_s10_en/fig04_cli_output.png)
<span class="image-caption">**Fig. 4** — Anatomy of the Newman terminal report:</span>

- **1. Collection structure**: each folder (`❏`) and each request (`→`), in execution order.
- **2. The request line**: the method, the URL with variables already replaced, the status code, the duration and the size of the response.
- **3. The tests**: `✓` for passed tests and a number for failed ones (details appear at the end).
- **4. The summary table**: iterations, requests, scripts, tests and assertions, each with the number of executions and failures.
- **5. The total duration and the average response time** (with minimum, maximum and standard deviation).
- **6. The list of failures**: for each failed test, its name, the request in which it failed and the assertion message (for example `expected 404 to equal 200`).

Example summary table:

```text
┌─────────────────────────┬───────────────────┬──────────────────┐
│                         │          executed │           failed │
├─────────────────────────┼───────────────────┼──────────────────┤
│              iterations │                 1 │                0 │
│                requests │                14 │                0 │
│            test-scripts │                28 │                0 │
│      prerequest-scripts │                16 │                0 │
│              assertions │                47 │                1 │
├─────────────────────────┴───────────────────┴──────────────────┤
│ total run duration: 4.2s                                       │
│ average response time: 182ms [min: 74ms, max: 611ms]           │
└────────────────────────────────────────────────────────────────┘
  #  failure          detail
 1.  AssertionError   Order has the data sent
                      expected '1' to deeply equal 1
                      at assertion:2 in test-script
                      inside "02 – E2E Order Flow / Get order"
```

### 3.4 The exit code – the "traffic light" of automation

Every command-line program ends with an **exit code**, a number that the operating system passes back to the program that started it. For Newman, the rule is simple:

![Fig. 5 — The exit code decides whether the pipeline continues](/images/sessions/masterclass-qa-manual/qa_s10_en/fig05_exit_codes.png)
<span class="image-caption">**Fig. 5** — The exit code decides whether the pipeline continues:</span>

- **Exit code 0**: all tests passed. The pipeline turns **green** and moves on to the next step (for example delivery to Staging).
- **Exit code 1**: at least one test failed or a run error occurred. The pipeline turns **red** and stops.
- **For the tester**: a failed test in Newman **blocks delivery**. That is why unstable (*flaky*) tests, which fail at random, are extremely harmful: the team ends up ignoring the red colour.

You can see the exit code right after the run:

```bash
# Windows PowerShell
echo $LASTEXITCODE

# macOS / Linux
echo $?
```

::: warning 🕵️ The Tester's Eye: green does not mean "defect-free"
A green pipeline means that the **existing tests** passed, not that the application has no defects. If a new endpoint has no tests at all, the pipeline stays green however broken the endpoint is. The ISTQB principle from Session 1.2 ("testing shows the presence of defects, not their absence") applies perfectly here. Besides the colour of the pipeline, keep an eye on **coverage**: how many endpoints in the documentation have at least one positive and one negative test in the collection?
:::

---

::: info 🧪 Reflection Exercise
Run the collection exported in Session 9 with Newman and compare the numbers in the summary table with those in the Collection Runner (Session 9, Chapter 6). Are they identical? Then deliberately break a test (for example change the expected status code for `GET /status` to 299), export the collection again, run it and check the exit code. What is its value in each case?
:::

---

## Chapter 4: Newman Options – Full Control over the Run 🎛️

::: info 🧠 Perspective
The basic command runs everything, once, with the default report. In practice you need more: run only one folder, repeat the tests with different data, override a variable, stop at the first failure or generate an HTML report for the manager. All of this is done with **options** (*flags*) added to the command.
:::

### 4.1 Anatomy of a complete command

![Fig. 6 — Anatomy of a complete Newman command](/images/sessions/masterclass-qa-manual/qa_s10_en/fig06_command_anatomy.png)
<span class="image-caption">**Fig. 6** — Anatomy of a complete Newman command:</span>

- **The command and the collection**: `newman run simple-books.postman_collection.json`.
- **The context**: the environment (`-e`), overridden variables (`--env-var`) and the data file (`-d`).
- **The selection**: only one folder (`--folder`) and the number of iterations (`-n`).
- **The behaviour**: the delay between requests (`--delay-request`), the time limit (`--timeout-request`) and stopping at the first failure (`--bail`).
- **The reporting**: the reporters (`-r`) and where the reports are saved (`--reporter-...-export`).

### 4.2 The options you will use most often

| Option | Short form | What it does | Example |
|---|---|---|---|
| `--environment` | `-e` | The environment file | `-e test.postman_environment.json` |
| `--globals` | `-g` | The file with global variables | `-g globals.json` |
| `--iteration-data` | `-d` | CSV/JSON data file (one iteration per row) | `-d data/customers.csv` |
| `--iteration-count` | `-n` | Number of iterations | `-n 3` |
| `--folder` | — | Runs only the folder (or request) with this name; can be repeated | `--folder "01 – Books"` |
| `--env-var` | — | Overrides an environment variable | `--env-var "baseUrl=https://staging.api"` |
| `--global-var` | — | Overrides a global variable | `--global-var "debug=true"` |
| `--delay-request` | — | Pause (ms) between requests | `--delay-request 200` |
| `--timeout-request` | — | Maximum time (ms) to wait for a request | `--timeout-request 5000` |
| `--bail` | — | Stops the run at the first failure | `--bail` |
| `--insecure` | `-k` | Ignores SSL certificate errors (test environments only) | `-k` |
| `--export-environment` | — | Saves the environment at the end (with values changed by scripts) | `--export-environment out-env.json` |
| `--reporters` | `-r` | The reporters used | `-r cli,htmlextra,junit` |
| `--suppress-exit-code` | `-x` | Always returns exit code 0 (use with great care) | `-x` |
| `--verbose` | — | Shows full details of requests and responses | `--verbose` |
| `--color off` | — | Disables colours (useful in CI logs) | `--color off` |

The full list of options is shown with `newman run -h`.

> 💡 **Did you know?** The `--suppress-exit-code` (`-x`) option makes Newman report **success** even when tests fail. It has legitimate uses, for example when you want to generate the report and decide separately what to do with the result. Used for convenience, to "make the pipeline pass", it turns the whole automation into decoration. If you see it in a pipeline, always ask why it is there.

### 4.3 Practical examples on Simple Books API

```bash
# 1. Only the catalogue tests, quickly (smoke test)
newman run simple-books.postman_collection.json \
  -e simple-books.postman_environment.json \
  --folder "01 – Books"

# 2. The complete order flow, repeated 3 times, with a pause between requests
newman run simple-books.postman_collection.json \
  -e simple-books.postman_environment.json \
  --folder "00 – Setup" --folder "02 – E2E Order Flow" \
  -n 3 --delay-request 200

# 3. The same tests against another server, without editing the environment file
newman run simple-books.postman_collection.json \
  -e simple-books.postman_environment.json \
  --env-var "baseUrl=https://staging.simple-books.example"

# 4. Stop at the first failure, with a time limit per request
newman run simple-books.postman_collection.json \
  -e simple-books.postman_environment.json \
  --bail --timeout-request 5000
```

The `\` character at the end of a line lets you write a long command over several lines in macOS and Linux terminals. In PowerShell, the equivalent character is the backtick, usually found on the key below Esc. You can also write everything on a single line.

### 4.4 Data-driven testing with CSV files

**Data-driven** testing runs **the same tests with different data**. It is the direct, automated application of the techniques from Session 5: equivalence classes and boundary values become rows in a file.

![Fig. 7 — Every row in the CSV file becomes an iteration](/images/sessions/masterclass-qa-manual/qa_s10_en/fig07_data_driven.png)
<span class="image-caption">**Fig. 7** — Every row in the CSV file becomes an iteration:</span>

- **The CSV file**: the first row contains the column names, which become **variable names**.
- **Every following row** is a complete iteration of the collection (or of the selected folder).
- **In requests** you use the variables with the usual syntax: `{{customerName}}`, `{{bookId}}`, `{{expectedStatus}}`.
- **In tests** you read the values with `pm.iterationData.get("expectedStatus")`.
- **The result**: 6 rows × 1 folder = 6 complete runs, each with its own data and its own result in the report.

The file `data/orders.csv`:

```text
caseId,bookId,customerName,expectedStatus
ORD-DD-01,1,Maria Popescu,201
ORD-DD-02,1,Ștefan Țurcanu,201
ORD-DD-03,1,O'Brien,201
ORD-DD-04,1,A,201
ORD-DD-05,9999,Ion Ionescu,404
ORD-DD-06,abc,Ion Ionescu,400
```

The body of the "Submit order – data driven" request:

```json
{
  "bookId": {{bookId}},
  "customerName": "{{customerName}}"
}
```

The test, which reads the expected result from the file:

```javascript
const expected = Number(pm.iterationData.get("expectedStatus"));
const caseId = pm.iterationData.get("caseId");

pm.test(`${caseId}: status ${expected}`, () => {
    pm.response.to.have.status(expected);
});

if (expected === 201) {
    pm.test(`${caseId}: non-empty orderId`, () => {
        pm.expect(pm.response.json().orderId).to.be.a("string").and.not.be.empty;
    });
}
```

Running it:

```bash
newman run simple-books.postman_collection.json \
  -e simple-books.postman_environment.json \
  --folder "04 – Data Driven" \
  -d data/orders.csv
```

::: warning 🕵️ The Tester's Eye: the data file is a test artefact
The `orders.csv` file is, in fact, a **table of test cases**, just like the decision tables from Session 5. Treat it as such: give every row an identifier (`caseId`), keep it in Git next to the collection and discuss it in reviews. Watch out for two technical traps. First: save the file in **UTF-8** encoding, otherwise diacritics ("Ștefan Țurcanu") reach the server as strange symbols. Second: values containing commas must be put in quotes (`"Popescu, Maria"`). Otherwise the row gets an extra column and the data shifts.
:::

---

## Chapter 5: Reports – Results Everyone Can Understand 📊

::: info 🧠 Perspective
The terminal report is perfect for you, at the moment of the run. But the project manager, the client or the colleague investigating last night's failure need something else: a document they can open, read and archive. Newman meets this need through **reporters**, modules that turn the results into different formats.
:::

### 5.1 The available reporters

![Fig. 8 — One result, four report formats](/images/sessions/masterclass-qa-manual/qa_s10_en/fig08_reporters.png)
<span class="image-caption">**Fig. 8** — One result, four report formats:</span>

- **cli** (default): the text report in the terminal. It is for the person running the command.
- **json**: every detail of the run in a JSON file. It is for other programs and scripts.
- **junit**: a standard XML format understood by almost every CI server (Jenkins, GitLab, Azure DevOps). The results appear directly in the pipeline interface.
- **htmlextra** (additional package): an interactive HTML report with a summary, charts, filters and the details of each request. It is for people: managers, colleagues, clients.

```bash
newman run simple-books.postman_collection.json \
  -e simple-books.postman_environment.json \
  -r cli,htmlextra,junit \
  --reporter-htmlextra-export reports/simple-books-report.html \
  --reporter-htmlextra-title "Simple Books API – Regression report" \
  --reporter-junit-export reports/simple-books-junit.xml
```

### 5.2 What the htmlextra report contains

- **The dashboard**: the total number of iterations, requests, passed and failed assertions, the total duration and the average response time.
- **The Requests tab**: every request, with the complete request (URL, headers, body) and the complete response. This is the information you need in a bug report.
- **The Failed Tests tab**: only the failed tests, with the assertion message and the request in which they failed.
- **Useful options**: `--reporter-htmlextra-darkTheme`, `--reporter-htmlextra-logs` (includes the `console.log` messages from scripts) and `--reporter-htmlextra-browserTitle`.

::: tip 💡 QualiAdept Analogy: "The blood test results"
When you have a blood test, the lab gives you a results sheet with every value, the normal range and a clear marking of values outside the limits. The doctor does not need to see the test tubes. The sheet is enough to make a decision. The htmlextra report is your API's blood test sheet: every test, the expected value, the value obtained and the red marking of problems. The release manager makes the "ship or not" decision based on it, without opening Postman.
:::

---

> 💡 **Did you know?** HTML reports can contain sensitive data: tokens in `Authorization` headers, personal data in bodies. Before publishing a report (for example as a public pipeline artefact or on a chat channel), check what it contains. The htmlextra reporter has options to hide certain headers or bodies, for example `--reporter-htmlextra-skipHeaders "Authorization"`.

![Photo 4 — Standardised shipping containers on the vessel Edith Maersk](/images/sessions/masterclass-qa-manual/photos/qa_s10_containers.jpg)
<span class="image-caption">**Photo 4** — Standardised shipping containers on the vessel Edith Maersk. Just as the standard container revolutionised freight transport, standard report formats (JUnit XML, HTML) let Newman results "travel" between different tools without repackaging. Source: Maersk Line, Wikimedia Commons, licence CC BY-SA 2.0.</span>

::: info 🧪 Reflection Exercise
Generate an htmlextra report for the whole collection, with 2 iterations. Open the report in a browser and find: the total duration, the slowest request and the full details of a `POST /orders` request. Then look for the value of the access token in the report. Does it appear? Where? Run again with the option that hides the `Authorization` header and check the difference.
:::

---


<InteractiveChallenge id="qa-s10-2" />

## Chapter 6: CI/CD Integration – Tests That Run by Themselves 🏭

::: info 🧠 Perspective
In Session 4 we saw how an Agile team works in Jira: short sprints, frequent deliveries. Frequent deliveries are possible only if quality checks are also **frequent and automatic**. CI/CD is the "conveyor belt" that takes every code change, builds it, tests it and delivers it. Newman is one of the inspection stations on this belt.
:::

### 6.1 CI, CD and the pipeline in plain words

- **CI – Continuous Integration**: every code change is integrated often (several times a day) into the shared branch and checked automatically with a build and tests.
- **CD – Continuous Delivery**: code that passes all the checks is automatically prepared for release. The final step into production may require human approval.
- **CD – Continuous Deployment**: the extreme variant, in which code that passes all the checks reaches production **automatically**, with no human intervention.
- **Pipeline**: the sequence of automated stages a change goes through (build → tests → delivery), usually described in a file in the project.

![Fig. 9 — A CI/CD pipeline with API tests as a quality gate](/images/sessions/masterclass-qa-manual/qa_s10_en/fig09_ci_pipeline.png)
<span class="image-caption">**Fig. 9** — A CI/CD pipeline with API tests as a quality gate:</span>

- **1. Commit / Pull Request**: a developer pushes a change to Git.
- **2. Build and unit tests**: the application is compiled and the unit tests (the base of the pyramid) run in a few minutes.
- **3. Deploy to the Test environment**: the application is installed automatically on a test server.
- **4. Newman – API tests**: the collection runs against the Test environment. This is the **quality gate**: exit code `1` stops the pipeline.
- **5. Reports**: htmlextra and JUnit are saved as artefacts and the team receives notifications.
- **6. Deploy to Staging / Production**: only if every gate has been passed.

![Photo 5 — Linus Torvalds, creator of the Linux kernel (1991) and of the Git version-control system (2005)](/images/sessions/masterclass-qa-manual/photos/qa_s10_torvalds.jpg)
<span class="image-caption">**Photo 5** — Linus Torvalds, creator of the Linux kernel (1991) and of the Git version-control system (2005). Almost every modern CI/CD pipeline starts from a Git event: a commit, a push or a pull request. Source: Krd, Wikimedia Commons, licence CC BY-SA 4.0.</span>

::: tip 💡 QualiAdept Analogy: "The assembly line with inspection stations"
A modern car factory does not check the car only at the end, when it is finished. It has **inspection stations** along the line: after the body is welded, after painting, after the engine is fitted. If a station finds a problem, the line stops before the defect is "buried" under ten other components, where it would cost ten times more to fix. The CI/CD pipeline is software's assembly line, and Newman is an inspection station. It is the "early testing" principle from Session 1.2, turned into an automated process.
:::

---

![Photo 6 — The assembly line at Ford's Highland Park plant in 1913](/images/sessions/masterclass-qa-manual/photos/qa_s10_ford.jpg)
<span class="image-caption">**Photo 6** — The assembly line at Ford's Highland Park plant in 1913. The idea of moving the product through a sequence of specialised stations also underlies CI/CD pipelines, where every stage, including the Newman tests, checks one aspect of quality. Source: unknown author, Wikimedia Commons, public domain.</span>

### 6.2 GitHub Actions – a complete example

**GitHub Actions** is the CI/CD service built into GitHub. A pipeline (called a *workflow* here) is described in a YAML file in the project's `.github/workflows/` folder.

![Fig. 10 — Structure of a GitHub Actions workflow](/images/sessions/masterclass-qa-manual/qa_s10_en/fig10_github_actions.png)
<span class="image-caption">**Fig. 10** — Structure of a GitHub Actions workflow:</span>

- **`on`**: the events that start the workflow: a `push`, a `pull_request`, a schedule (`schedule`) or a manual start (`workflow_dispatch`).
- **`jobs`**: one or more sets of steps, each run on a fresh virtual machine (`runs-on: ubuntu-latest`).
- **`steps`**: the steps, in order: checking out the code, installing Node.js, installing Newman, running the tests, saving the reports.
- **`secrets`**: sensitive values (tokens, passwords) are stored encrypted in the repository settings and read with `${{ secrets.NAME }}`. They never appear in the code or in the logs.

The file `.github/workflows/api-tests.yml`:

```yaml
name: API tests – Simple Books

on:
  push:
    branches: [ main ]
  pull_request:
  schedule:
    - cron: "0 5 * * 1-5"      # every working day at 05:00 UTC
  workflow_dispatch:            # manual start from the GitHub interface

jobs:
  newman:
    runs-on: ubuntu-latest
    steps:
      - name: Check out the code
        uses: actions/checkout@v4

      - name: Install Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 22

      - name: Install Newman and the HTML reporter
        run: npm ci

      - name: Run the API tests
        run: >
          npx newman run collections/simple-books.postman_collection.json
          -e environments/simple-books.postman_environment.json
          --env-var "baseUrl=${{ vars.SB_BASE_URL }}"
          -r cli,htmlextra,junit
          --reporter-htmlextra-export reports/report.html
          --reporter-junit-export reports/junit.xml
          --color off

      - name: Save the reports
        if: always()            # even when the tests failed
        uses: actions/upload-artifact@v4
        with:
          name: newman-reports
          path: reports/
```

A few details that matter for the tester:

- **`npm ci`** installs exactly the versions in `package-lock.json`, so the run is reproducible.
- **`if: always()`** on saving the reports is essential: without it, the step would be skipped precisely when the tests fail, which is exactly when you need the report most.
- **`schedule`** allows regular runs (*nightly* or daily), useful for detecting problems with the environment or external services even on days without code changes.
- The value `cron: "0 5 * * 1-5"` means: minute 0, hour 5 (UTC), any day of the month, any month, Monday to Friday.

> 💡 **Did you know?** The term *continuous integration* was used by Grady Booch as early as 1991, and the practice became popular in the late 1990s through the Extreme Programming methodology. One of the best-known open-source CI servers, **Jenkins**, started in 2004 as the Hudson project, created by Kohsuke Kawaguchi at Sun Microsystems, and received its current name in 2011.

![Photo 7 — Martin Fowler, author of one of the most widely read articles on continuous integration ("Continuous Integration", first published in 2000 and later updated), which contributed decisively to spreading the practice](/images/sessions/masterclass-qa-manual/photos/qa_s10_fowler.jpg)
<span class="image-caption">**Photo 7** — Martin Fowler, author of one of the most widely read articles on continuous integration ("Continuous Integration", first published in 2000 and later updated), which contributed decisively to spreading the practice. Source: Ade Oshineye, Wikimedia Commons, licence CC BY 2.0.</span>

### 6.3 The same principle, other platforms

| Platform | Pipeline file | Newman command | Displaying results |
|---|---|---|---|
| **GitHub Actions** | `.github/workflows/*.yml` | `npx newman run ...` | Artefacts + summary in the Actions tab |
| **GitLab CI/CD** | `.gitlab-ci.yml` | `npx newman run ... -r junit` | `artifacts:reports:junit` → the pipeline's Tests tab |
| **Jenkins** | `Jenkinsfile` | `sh 'npx newman run ...'` | The JUnit plugin → trend chart |
| **Azure DevOps** | `azure-pipelines.yml` | `script: npx newman run ...` | The PublishTestResults task (JUnit) |

The conclusion: once you know how to run the collection with a single command, integrating it into **any** CI platform comes down to putting that command in a pipeline step.

### 6.4 The run strategy: which tests, when?

Not every test has to run on every change. A balanced strategy, inspired by the testing pyramid:

![Fig. 11 — Which suite runs when](/images/sessions/masterclass-qa-manual/qa_s10_en/fig11_run_strategy.png)
<span class="image-caption">**Fig. 11** — Which suite runs when:</span>

- **On every Pull Request – smoke (under 2 minutes)**: `GET /status`, the catalogue, a minimal order flow. Fast feedback for the developer.
- **On every merge to main – full API regression (5–15 minutes)**: every folder, including Security.
- **Nightly – full regression + data-driven**: every test, with the large data files and more iterations.
- **After deploying to Production – read-only smoke**: safe checks that neither create nor delete real data.
- **The rule**: the more often a test runs, the faster and more stable it must be.

::: warning 🕵️ The Tester's Eye: flaky tests are enemy number one
A test that fails "every now and then", with no code change, destroys trust in the pipeline. After a few false alarms the team starts ignoring red, and a real defect will slip through unnoticed. Typical causes in API tests are data shared between runs (repeated e-mails → 409), ordering dependencies, time limits that are too tight for a slow environment and unstable external services. The cure: unique data (Session 9), independent tests, realistic time limits (`--timeout-request`) and **quarantine**. An unstable test is temporarily taken out of the quality gate and gets its own Jira ticket, not a `-x` that hides everything.
:::

---

## Chapter 7: Practice – the Simple Books API Automation Project 🧪

::: info 🧠 Perspective
We have gone through all the pieces: installation, running, options, reports and CI/CD. In this chapter we assemble them into a complete project, with the structure used by professional teams. It is also a dress rehearsal for the course's **Final Project**, in which you will deliver a Postman collection run with Newman as part of the end-to-end testing.
:::

### 7.1 The project structure

![Fig. 12 — Structure of an API test project with Newman](/images/sessions/masterclass-qa-manual/qa_s10_en/fig12_project_structure.png)
<span class="image-caption">**Fig. 12** — Structure of an API test project with Newman:</span>

- **`collections/`**: the collection exported from Postman (Collection v2.1).
- **`environments/`**: the environment files (Test, Staging), **with no secrets** in the initial values.
- **`data/`**: the CSV/JSON files for data-driven testing.
- **`reports/`**: the generated reports. The folder is excluded from Git via `.gitignore`.
- **`package.json` and `package-lock.json`**: the pinned versions of Newman and the reporters, plus the run scripts.
- **`.github/workflows/`**: the CI pipeline.
- **`README.md`**: how to install and run the project, in five lines.

### 7.2 npm scripts: long commands with short names

In `package.json`, the `scripts` section lets you define commands with short names:

```json
{
  "name": "simple-books-api-tests",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "test:smoke": "newman run collections/simple-books.postman_collection.json -e environments/test.postman_environment.json --folder \"01 – Books\"",
    "test:api": "newman run collections/simple-books.postman_collection.json -e environments/test.postman_environment.json -r cli,htmlextra --reporter-htmlextra-export reports/report.html",
    "test:data": "newman run collections/simple-books.postman_collection.json -e environments/test.postman_environment.json --folder \"04 – Data Driven\" -d data/orders.csv"
  },
  "devDependencies": {
    "newman": "^6.0.0",
    "newman-reporter-htmlextra": "^1.23.0"
  }
}
```

Anyone on the team can now run the tests with a simple command, without remembering the options:

```bash
npm run test:smoke
npm run test:api
npm run test:data
```

The versions in `devDependencies` are only an example. Use the ones that `npm install` actually writes into your file.

### 7.3 The quality checklist for a Newman project

| # | Check | Why |
|---|---|---|
| 1 | The collection runs successfully from scratch, on a clean computer | It does not depend on data "left over" locally |
| 2 | No secrets in the collection, the environment files or Git | Security |
| 3 | Every run generates unique data | Repeated runs without 409 |
| 4 | Independent tests are kept apart from chained flows | One failure does not hide the rest |
| 5 | The exit code is not suppressed (`-x`) without a documented reason | The quality gate works |
| 6 | Reports are saved even on failure (`if: always()`) | Diagnosis is possible |
| 7 | Newman and reporter versions are pinned in `package.json` | Reproducible runs |
| 8 | The README explains installation and running | Any colleague can take over the project |
| 9 | The smoke suite runs in under 2 minutes | Fast feedback on Pull Requests |
| 10 | Flaky tests have tickets and are quarantined | Trust in the pipeline |

::: warning 🕵️ The Tester's Eye: the perfect failure report
When the pipeline fails, your Jira bug report (Session 4) now has very strong evidence. Include the link to the pipeline run, the attached htmlextra report, the exact request and the response received (from the report), the commit that triggered the run and the result of the last successful run. The last piece of information is especially valuable: if the 10:00 run passed and the 10:30 run failed, the developer knows the defect lies in one of the changes made in those 30 minutes.
:::

---

::: info 🧪 Reflection Exercise
Build the complete `simple-books-api-tests` project with the structure in Fig. 12, the three npm scripts and a data file with at least 8 cases (including diacritics, an apostrophe, a one-character name, a non-existent and an invalid `bookId`). If you have a GitHub account, publish the project in a private repository, add the workflow from 6.2 and watch the first automatic run in the Actions tab. Download the artefact with the HTML report. Congratulations: you have built your first automated testing pipeline.
:::

---

## Bonus Chapter: When Automation Moved Too Fast – Three Real Incidents 📜

::: info 🧠 Perspective
CI/CD and automation are extraordinary tools, but they also have a dark side: an automated mistake spreads at the speed of automation. The stories below show how a configuration, a regular expression and a compromised CI script affected millions of people and thousands of companies within minutes. Their lessons translate directly into good practices for your pipeline.
:::

### B.1 Fastly – one customer takes down part of the internet (8 June 2021)

Fastly is a content delivery network (CDN) used by major websites around the world to serve pages quickly from servers close to the user. On 8 June 2021, around 10:00 UTC, sites such as Amazon, Reddit, The New York Times, The Guardian, GOV.UK and many others became unreachable, showing **503** errors.

The cause, explained publicly by Fastly on the same day: in May 2021 the company had shipped a software update containing a **latent defect**. On 8 June, a single customer made a **valid** configuration change, perfectly legitimate. It triggered the defect, and about **85% of Fastly's network** started returning errors. The problem was identified in about a minute, and most services recovered in less than an hour.

**The lesson for the tester**: the defect was not in the customer's change, but in the software shipped a month earlier, which had not been tested with that combination of configurations. Data-driven testing (Chapter 4) exists precisely for such situations: valid but unusual combinations of input data. And a well-built system must not "fall over" on valid data. It is the "5xx = defect" rule from Session 8, on a global scale.

### B.2 Cloudflare and the regular expression that choked the processors (2 July 2019)

On 2 July 2019, Cloudflare, one of the largest security and CDN networks in the world, suffered a global outage of about **27 minutes**. Millions of sites protected by Cloudflare showed **502 Bad Gateway** errors.

The cause: a new rule for the web application firewall (WAF), written as a **regular expression**, contained a pattern that caused a phenomenon called *catastrophic backtracking*. For certain texts, the regular-expression engine made an explosive number of attempts, and server processors around the globe hit **100% load**. The rule was deployed **simultaneously across the whole network**, not gradually, so there was no small group of servers on which the problem could be noticed first. In its detailed public report, Cloudflare then announced process changes, including gradual rule rollouts and protections against excessive CPU usage.

**The lesson for the tester**: a good CI/CD pipeline does not deliver "everything, everywhere, at once". Gradual delivery (*staged rollout*, *canary release*), with automated smoke tests after each stage (Fig. 11), limits the impact. And basic performance tests, such as `--timeout-request` and `responseTime` checks, can catch a performance regression before it reaches production.

![Photo 8 — An information screen at LaGuardia Airport (New York) stuck on a "blue screen" on 19 July 2024, during the CrowdStrike incident, when an update delivered simultaneously to millions of computers crashed Windows systems worldwide](/images/sessions/masterclass-qa-manual/photos/qa_s10_bsod.jpg)
<span class="image-caption">**Photo 8** — An information screen at LaGuardia Airport (New York) stuck on a "blue screen" on 19 July 2024, during the CrowdStrike incident, when an update delivered simultaneously to millions of computers crashed Windows systems worldwide. It is one more argument for staged rollouts with automated checks after each stage. Source: Smishra1, Wikimedia Commons, licence CC BY-SA 4.0.</span>

### B.3 Codecov – the CI script that sent the secrets to someone else (2021)

Codecov is a popular service that measures code coverage by tests (the concept from Session 6). Thousands of companies used it in their CI pipelines through a small script, the **Bash Uploader**, downloaded and run automatically on every build.

In April 2021, Codecov announced that attackers had gained access to its infrastructure and had **modified the script** starting at the end of January 2021. The compromised version did everything it used to do but, in addition, **quietly sent the pipeline's environment variables** (including tokens, access keys and passwords stored as CI secrets) to a server controlled by the attackers. For about two months, every build of the customers using the script potentially exposed those secrets. Many companies had to rotate (change) their keys and tokens.

**The lesson for the tester**: the CI pipeline is a privileged environment with access to secrets. Every tool and script you add to it (including Newman reporters or npm packages) is code that runs with access to those secrets. The good practices in this session are also security measures: pinned and verified versions (`package-lock.json`, `npm ci`), secrets passed only through the dedicated mechanism (`${{ secrets.… }}`), tokens with minimal rights and short lifetimes, and reports checked before publishing.

> 💡 **Did you know?** This session concludes **Module 3 – Web and API Testing**. You started from the pixels of the graphical interface (Session 7), went down into the HTTP conversations (Session 8), automated them in Postman (Session 9) and turned them into a safety net that runs by itself (Session 10). In Module 4 we go down one more floor, to the foundation of every application: **the database**. You will learn to check directly, with SQL, that what the API "said" is exactly what was saved.


<InteractiveChallenge id="qa-s10-3" />
