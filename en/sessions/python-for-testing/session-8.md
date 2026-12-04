# Session 8: Introduction to Selenium WebDriver & Locator Strategies

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/python-for-testing/session-8-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="/downloads/python-for-testing/session-8-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download Source Code (ZIP)</a>
</div>

::: info 🎯 Learning Objectives
By the end of this session you will be able to:

- explain what Selenium is, which components it is made of and where it sits in the test pyramid;
- describe the Selenium 4 architecture: the path of a Python command through the **W3C WebDriver** protocol, through the driver (for example `chromedriver`) and into the browser;
- understand what **Selenium Manager** does and why you no longer download drivers by hand;
- start Chrome from Python, normally or *headless*, and close the session correctly (`close()` vs. `quit()`);
- use the 8 locator strategies and choose the right strategy for each element;
- write **advanced CSS selectors** and **relative XPath** (axes, `normalize-space()`, `contains()`), avoiding the classic traps;
- recognise fragile selectors (generated attributes, indexes, absolute XPath) and build robust selectors for dynamic elements;
- interact with elements (`click()`, `send_keys()`, `clear()`, `text`, `get_attribute()`) and read Selenium's exceptions correctly;
- write your first UI tests for the OrangeHRM login page, organised with the Page Object model.
:::

> 💡 Did you know? Every selector in this session was checked **live**, on the OrangeHRM demo application (`https://opensource-demo.orangehrmlive.com`) and on the practice site `https://the-internet.herokuapp.com`, in December 2026. The Python examples that do not need a browser were run, and their results appear in the `# → ...` comments. The code that starts a browser was checked against the official Selenium 4 documentation (current documentation version: 4.53) and compiles without errors. You run it on your own computer.

---

## Chapter 1: From the Manual Click to a Browser Driven by Code 🌐

::: info 🧠 Perspective
In the QA Manual Masterclass (Session 7) you did a complete GUI audit of OrangeHRM: you inspected the DOM in DevTools and checked alignment, colours and error messages. Then, in Sessions 5–7 of this course, you learned to write tests with `pytest` and to check an API with `requests`. Now we join the two worlds: we ask Python to do exactly what you used to do with the mouse and the keyboard. Open the browser, fill in the fields, press the button, read the message. The tool that has been doing this for more than 20 years is **Selenium WebDriver**.
:::


### 1.1 What Selenium actually is

“Selenium” is not a single program but a **family of open-source projects** for browser automation:

| Component | What it does | When you use it |
|---|---|---|
| Selenium WebDriver | The library through which your code (Python, Java, C#, JavaScript, Ruby) controls a real browser | Automated UI tests, the subject of Sessions 8–10 |
| Selenium Grid | Runs tests on several machines and browsers in parallel | Large suites, cross-browser runs in CI |
| Selenium IDE | A browser extension that records and replays steps | Quick prototypes, reproducing a bug |
| Selenium Manager | A built-in tool that finds and downloads the right driver | Automatically, every time the browser starts |

![Fig. 1 — The Selenium ecosystem](/images/sessions/python-for-testing/py_s8_en/fig01_selenium_ecosystem.png)
<span class="image-caption">**Fig. 1** — The Selenium ecosystem:</span>

- **In the centre**: Selenium WebDriver, the library we import from Python (`pip install selenium`).
- **Left**: the officially supported languages. The same test can be written in Python, Java, C#, JavaScript or Ruby, because they all speak the same protocol with the browser.
- **Right**: the major browsers, each with its own driver (`chromedriver`, `geckodriver`, `msedgedriver`, `safaridriver`).
- **Bottom**: Grid (scaling), IDE (recording) and Selenium Manager (automatic drivers).
- **For the tester**: when you say “I have a Selenium test”, you usually mean a test written with WebDriver. The other components are helper tools.

### 1.2 Why we automate the interface (and why we don't automate everything)

UI tests are the closest to the user's real experience: if the “Login” button cannot be pressed, no API test will save you. At the same time, they are **the slowest and most fragile** tests in the project. That is why, in the test pyramid you learned about in QA Manual (Session 2), they sit at the top: few, well chosen, for the critical flows.

| Test type | Typical speed | Fragility | Example on OrangeHRM |
|---|---|---|---|
| Unit (pytest) | milliseconds | very low | the function that calculates leave days |
| API (requests) | tens–hundreds of ms | low | a `POST` that creates an employee |
| UI (Selenium) | seconds | high | login → PIM → searching for an employee |

The QualiAdept rule: **automate in the UI only what you cannot check lower in the pyramid.** Data validation is tested at API or database level (Session 7 and QA Manual 11–14). In the UI you keep the end-to-end flows and the checks that really belong to the interface: the error message appears, the button is disabled, the user lands on the right page.

::: tip 💡 QualiAdept Analogy: “The test-drive robot”
Imagine a car manufacturer. The engine, the brakes and the airbags are tested separately, on test benches, thousands of times a day: these are the unit and API tests. But before the car reaches the customer, someone has to get behind the wheel, start the engine, press the pedals and check that everything works **together**. Selenium is a robot that does this test drive on your web application: it gets into the browser, presses the pedals and reports what it saw. You don't ask it to test every screw, because it would take forever. You ask it to drive the important routes.
:::


### 1.3 Selenium, Playwright, Selene: where we stand

You have probably heard of **Playwright** or **Cypress**. They are modern, very good tools. Selenium remains the industry standard for three reasons: it is based on a **W3C standard** (Chapter 2), it is officially supported by every browser vendor and it exists in almost every company with a mature test suite. If you understand Selenium, you also understand what the newer tools do “under the hood”.

In Session 10 we move to **Selene**, a Python library built on top of Selenium, with a fluent syntax and automatic waiting. To appreciate what Selene gives you, you first have to know how to work with WebDriver directly. That is what we do in Sessions 8 and 9.

![Photo 1 — A sample of selenium, the chemical element that gave the tool its name](/images/sessions/python-for-testing/photos/py_s8_selenium_element.jpg)
<span class="image-caption">**Photo 1** — A sample of selenium (Se, atomic number 34). The name of the testing tool is a joke: in 2004 the leading commercial testing product was QuickTest from Mercury Interactive, and selenium is known as an antidote to mercury poisoning. The full story is in the Bonus Chapter. Source: W. Oelen, Wikimedia Commons, licence CC BY-SA 3.0.</span>

#### 🕵️ The Tester's Eye: a UI test for every bug found manually? No.

When you find a bug in the UI, the instinct is to immediately write a Selenium test that reproduces it. Stop and ask: **where did the defect actually appear?** If the “Invalid credentials” message was missing because the authentication API answered incorrectly, the right test is an API test. If the message was in the response but was not shown on screen, then yes: that is a job for a UI test. A good tester chooses the level of the test as carefully as its steps.

#### 🧪 Reflection Exercise

Think about the last project you worked on (or about OrangeHRM). Pick three scenarios you would test in the UI with Selenium and three you would move to API or database level. For each one, write a sentence explaining why.

## Chapter 2: The Selenium 4 Architecture and the W3C WebDriver Protocol 🏗️

::: info 🧠 Perspective
In the IT Masterclass (Session 7) you saw how an HTTP request travels through the network, and in QA Manual (Session 8) you sent requests yourself from Postman. The surprise of this chapter: **Selenium is, in essence, also an HTTP client.** Every `driver.find_element(...)` in Python becomes an HTTP request with a JSON body, sent to a small local server (the driver), which translates it into commands for the browser. If you have understood APIs, you already understand half of Selenium.
:::


### 2.1 The path of a command: from Python to pixel

![Fig. 2 — Selenium 4 architecture: from the Python test to the browser](/images/sessions/python-for-testing/py_s8_en/fig02_architecture.png)
<span class="image-caption">**Fig. 2** — Selenium 4 architecture: from the Python test to the browser:</span>

- **1. Your test** calls a method of the `selenium` library (for example `driver.get(url)`).
- **2. The client library** (*language binding*) turns the call into a standard HTTP request, defined by the W3C WebDriver specification.
- **3. The driver** (`chromedriver.exe`) is an HTTP server running on your computer, usually on a random port, and it understands this protocol.
- **4. The browser** receives the commands from the driver through an internal channel (for Chrome, the Chrome DevTools Protocol) and performs the action: it navigates, finds the element, clicks.
- **5. The answer** travels back as JSON: a page title, an element reference or a standardised error (for example `no such element`).
- **For the tester**: every command is a round trip. That is why a test with 300 small commands is visibly slower than one with 30 well-chosen commands.

### 2.2 The W3C WebDriver protocol: a “REST API” for browsers

Since June 2018, **WebDriver has been an official W3C standard** (*W3C Recommendation*), just like HTML or CSS. This means that Google, Mozilla, Microsoft and Apple have implemented the same contract in their drivers. Here is what some commands from the specification look like. You would recognise them immediately from a Postman collection:

| Python command | W3C method and route | What it returns |
|---|---|---|
| `webdriver.Chrome()` | `POST /session` | a unique `sessionId` |
| `driver.get(url)` | `POST /session/{id}/url` | nothing (`null`) |
| `driver.title` | `GET /session/{id}/title` | the page title |
| `driver.find_element(...)` | `POST /session/{id}/element` | an element reference |
| `element.click()` | `POST /session/{id}/element/{elementId}/click` | nothing (`null`) |
| `element.text` | `GET /session/{id}/element/{elementId}/text` | the visible text |
| `driver.quit()` | `DELETE /session/{id}` | the session closes |

To see that there is nothing magic about it, here is what the JSON body of a “Find Element” request and the driver's answer look like. The code below does not start any browser. It only builds the messages, exactly as the `selenium` library builds them:

```python
import json

# The request sent by find_element(By.CSS_SELECTOR, "input[name='username']")
request_body = {"using": "css selector", "value": "input[name='username']"}
print("POST /session/7f3c.../element")
print(json.dumps(request_body))

# A typical answer from chromedriver: the element is identified by a standard key
W3C_ELEMENT_KEY = "element-6066-11e4-a52e-4f735466cecf"
response = {"value": {W3C_ELEMENT_KEY: "f.4A1C...d.9E2B.e.12"}}
element_id = response["value"][W3C_ELEMENT_KEY]
print("Element ID:", element_id)
# → POST /session/7f3c.../element
# → {"using": "css selector", "value": "input[name='username']"}
# → Element ID: f.4A1C...d.9E2B.e.12
```

![Fig. 3 — A single find_element command, seen as an HTTP request](/images/sessions/python-for-testing/py_s8_en/fig03_w3c_request.png)
<span class="image-caption">**Fig. 3** — A single `find_element` command, seen as an HTTP request:</span>

- **Top**: the line of Python you write.
- **Middle**: the `POST /session/{id}/element` request, with the strategy (`using`) and the value (`value`) in the JSON body.
- **Bottom**: the answer. The element is not “sent” to Python. You only receive an **identifier** (a reference), under the standard key `element-6066-11e4-a52e-4f735466cecf`.
- **For the tester**: the `WebElement` object in Python is only a label pointing to an element in the browser. If the page reloads and the element is recreated, the label no longer points to anything. This is the origin of the famous `StaleElementReferenceException` (Chapter 8).

> 💡 Did you know? The odd key `element-6066-11e4-a52e-4f735466cecf` is fixed by the W3C specification and is identical for every browser. It is, in practice, a UUID chosen once by the authors of the standard, so that it can never be confused with an ordinary field of a JSON answer.

The eight locator strategies we will study in Chapter 4 appear in the request with exactly these names, defined by the standard. In Python, the constants of the `By` class are these very strings:

```python
# The real values of the constants in selenium.webdriver.common.by.By
W3C_STRATEGIES = {
    "ID": "id", "NAME": "name", "CLASS_NAME": "class name", "TAG_NAME": "tag name",
    "LINK_TEXT": "link text", "PARTIAL_LINK_TEXT": "partial link text",
    "CSS_SELECTOR": "css selector", "XPATH": "xpath",
}
for const, value in W3C_STRATEGIES.items():
    print(f"By.{const:<18} -> {value!r}")
# → By.ID                 -> 'id'
# → By.NAME               -> 'name'
# → By.CLASS_NAME         -> 'class name'
# → By.TAG_NAME           -> 'tag name'
# → By.LINK_TEXT          -> 'link text'
# → By.PARTIAL_LINK_TEXT  -> 'partial link text'
# → By.CSS_SELECTOR       -> 'css selector'
# → By.XPATH              -> 'xpath'
```

> 💡 Did you know? The W3C specification actually defines only five strategies: `css selector`, `link text`, `partial link text`, `tag name` and `xpath`. The `id`, `name` and `class name` strategies are translated by the Selenium library into CSS selectors before they are sent (for example `By.ID, "x"` becomes `[id="x"]`). For you, as a user, all eight work the same way.

### 2.3 Selenium 3 vs. Selenium 4: what changed

Selenium 4, released on 13 October 2021, was the first version built **entirely** on the W3C protocol. Older versions used their own protocol (*JSON Wire Protocol*), and the drivers had to translate between the two, which caused subtle differences between browsers. A few changes you will meet in old code, for example in AI-generated answers:

| Old code (Selenium 3) | Current code (Selenium 4) |
|---|---|
| `driver.find_element_by_id("x")` | `driver.find_element(By.ID, "x")` |
| `driver.find_elements_by_css_selector("a")` | `driver.find_elements(By.CSS_SELECTOR, "a")` |
| `webdriver.Chrome(executable_path="chromedriver.exe")` | `webdriver.Chrome()`, the driver is found by Selenium Manager |
| `options.headless = True` | `options.add_argument("--headless=new")` |
| `DesiredCapabilities` for everything | browser-specific `Options` objects |

The `find_element_by_*` methods were **removed completely** in Selenium 4.3 (2022). If a tutorial or an AI assistant suggests them, the code will fail immediately with `AttributeError`.

#### 🕵️ The Tester's Eye: AI and Selenium code “from 2019”

Language models learned from millions of tutorials written before Selenium 4. When you ask an AI assistant for “a login test with Selenium”, you often get `find_element_by_xpath(...)` or an `executable_path` pointing to a driver downloaded by hand. The code looks plausible, but it does not run. Your golden rule from Session 1 still applies: **you don't accept code you cannot explain line by line**, and you check every API in the official documentation (`selenium.dev`), not in a model's memory.

### 2.4 Selenium Manager: the end of hand-downloaded drivers

Until 2022, the first step of any Selenium project was downloading, by hand, the driver matching the browser version. The problem: Chrome **updates itself** (*evergreen*). The test that worked on Monday with Chrome 113 and `chromedriver` 113 failed on Tuesday, after Chrome moved to 114, with the message `session not created: This version of ChromeDriver only supports Chrome version 113`.

Since Selenium 4.6, every release includes **Selenium Manager**, a small tool written in Rust that automatically performs four steps:

![Fig. 4 — The four steps of Selenium Manager](/images/sessions/python-for-testing/py_s8_en/fig04_selenium_manager.png)
<span class="image-caption">**Fig. 4** — The four steps of Selenium Manager:</span>

- **1. It discovers the version of the browser** installed on the machine (for example Chrome 143).
- **2. It finds out the compatible driver version**, from the metadata published by the vendor (for Chrome: *Chrome for Testing*).
- **3. It downloads the driver** and unzips it.
- **4. It keeps it in the cache** (`~/.cache/selenium`, on Windows `C:\Users\<name>\.cache\selenium`), so that the next run downloads nothing.
- **Bonus**: since Selenium 4.11 it can also download the **browser** (Chrome for Testing) if it is missing from the machine. This is very useful on CI servers.
- **For the tester**: Selenium Manager steps in **only if** it does not already find a configured driver (in `PATH` or given explicitly). If a colleague left an old `chromedriver.exe` in `PATH`, Selenium will use that one, and the version error comes back.

```bash
# Installing the library (in the project's virtual environment)
pip install "selenium>=4.27"

# Checking the installed version
python -c "import selenium; print(selenium.__version__)"
```

::: tip 💡 QualiAdept Analogy: “The embassy interpreter”
Think of an international conference. You speak Romanian (Python), the delegation speaks Japanese (Chrome). Between you sits an accredited interpreter: **the driver**. The W3C specification is the embassy's rulebook, which says exactly how each request is phrased, so that any accredited interpreter can understand it. Selenium Manager is the secretariat that, before the meeting, checks which dialect the delegation speaks that day and calls the right interpreter. Without it, you would turn up with last year's interpreter and the meeting would end before it started.
:::


#### 🧪 Reflection Exercise

Look again at the table in section 2.2. If a test makes, on average, 4 commands per step and has 25 steps, how many HTTP requests does it send to the driver? If each takes 40 ms on average, how much time is lost in communication alone? What would you change in the test to reduce this time without losing coverage?

## Chapter 3: The First Script: Starting the Browser 🚀

::: info 🧠 Perspective
In Session 6 you learned that an opened resource must be closed and that *fixtures* with `yield` are the perfect place for this. A browser started by Selenium is exactly such a resource: a heavy process that uses hundreds of megabytes of memory. A test that forgets to close it leaves behind “zombie” processes which, after a night of CI runs, can block the server. In this chapter we start the first browser and learn to stop it correctly.
:::


### 3.1 The smallest Selenium script

```python
from selenium import webdriver

driver = webdriver.Chrome()          # Selenium Manager finds the driver automatically
try:
    driver.get("https://opensource-demo.orangehrmlive.com/web/index.php/auth/login")
    print(driver.title)              # → OrangeHRM
    print(driver.current_url)        # → https://opensource-demo.orangehrmlive.com/web/index.php/auth/login
finally:
    driver.quit()                    # closes ALL windows and the driver process
```

Run the script on your computer (`python first_script.py`). A Chrome window opens, with an information bar along the lines of “Chrome is being controlled by automated test software”. The page loads, and after a few seconds the window disappears.

Three things to notice:

1. **`driver.get()` waits for the page to load.** The command returns only when the document reaches the `complete` state (the default load strategy, `page_load_strategy = "normal"`). Careful: this does **not** mean the application has finished displaying everything. OrangeHRM is a Vue.js application: after the HTML loads, JavaScript keeps building the form for a few hundred milliseconds. We will deal with this using the waits of Session 9.
2. **`try/finally` guarantees the shutdown.** Even if a line in the middle raises an exception, `driver.quit()` runs.
3. **The title is “OrangeHRM” on every page of the application.** We checked: the title does not change between login, dashboard and PIM. A test that checks only the title does not prove that you reached the right page. For that you need an element specific to the page (Chapter 9).

![Fig. 5 — The life cycle of a WebDriver session](/images/sessions/python-for-testing/py_s8_en/fig05_session_lifecycle.png)
<span class="image-caption">**Fig. 5** — The life cycle of a WebDriver session:</span>

- **Start**: `webdriver.Chrome(options)` creates the session (`POST /session`). This is the slowest step, usually 1–3 seconds.
- **Navigation**: `get(url)`, `back()`, `forward()`, `refresh()`.
- **Interaction**: you find elements and act on them, as many times as you need.
- **`close()`**: closes **only the current window**. If it was the last one, the session may be left in an undefined state.
- **`quit()`**: closes **all** windows and stops the driver (`DELETE /session/{id}`). At the end of a test you **always** use `quit()`.

### 3.2 Browser options: `ChromeOptions`

Almost every real project configures the browser. Options are passed through an `Options` object:

```python
from selenium import webdriver

options = webdriver.ChromeOptions()
options.add_argument("--headless=new")          # no visible window (the modern headless mode)
options.add_argument("--window-size=1920,1080") # the same resolution on the laptop and in CI
options.add_argument("--lang=en-US")            # interface language, for predictable texts
options.page_load_strategy = "normal"           # the default; other values: "eager", "none"

driver = webdriver.Chrome(options=options)
try:
    driver.get("https://the-internet.herokuapp.com/checkboxes")
    print(driver.title)                          # → The Internet
    print(driver.get_window_size())              # → {'width': 1920, 'height': 1080}
finally:
    driver.quit()
```

| Option | What it is for | Careful |
|---|---|---|
| `--headless=new` | Runs Chrome without a graphical interface (CI servers, Docker) | The “old” headless mode was removed in Chrome 132. `--headless` and `--headless=new` now start the same mode |
| `--window-size=1920,1080` | Fixes the window size | In headless mode the default size can be small. A “hamburger” menu then hides the links the test is looking for |
| `--lang=en-US` | Fixes the interface language | Without it, on a laptop set to Romanian, some browser texts may appear in Romanian |
| `--incognito` | A clean profile, without history | Rarely needed: Selenium already starts a temporary, clean profile for every session |
| `page_load_strategy` | How long `get()` waits: `normal` (everything), `eager` (DOM ready), `none` | `eager` speeds up tests but increases the need for explicit waits |

#### 🕵️ The Tester's Eye: “it works on my laptop”, the Selenium edition

The most common reason a test passes locally and fails in CI is not the code but the **environment**: the window has a different size in headless mode, the language is different, the network is slower. Fix the window size and the language explicitly in **every** environment, not only in CI, and read these values from a single place (a *fixture*, Session 6). And when a test fails only in headless mode, the first thing you do is take a screenshot on failure. We will automate that in Session 9.

### 3.3 The browser as a pytest *fixture*

We combine what you learned in Session 6 with Selenium. In `conftest.py` we define a *fixture* that starts the browser before the test and closes it afterwards, whether the test passed or not:

```python
# conftest.py
import os
import pytest
from selenium import webdriver


@pytest.fixture
def driver():
    options = webdriver.ChromeOptions()
    if os.getenv("HEADLESS", "1") == "1":         # headless by default; HEADLESS=0 to see the browser
        options.add_argument("--headless=new")
    options.add_argument("--window-size=1920,1080")
    options.add_argument("--lang=en-US")
    drv = webdriver.Chrome(options=options)
    yield drv                                      # the test runs here
    drv.quit()                                     # teardown: runs even if the test failed
```

```python
# tests/ui/test_smoke.py
def test_login_page_opens(driver):
    driver.get("https://opensource-demo.orangehrmlive.com/web/index.php/auth/login")
    assert driver.title == "OrangeHRM"
    assert "/auth/login" in driver.current_url
```

```bash
# Running with the browser visible (Windows PowerShell), then headless
$env:HEADLESS="0"; pytest tests/ui -v
$env:HEADLESS="1"; pytest tests/ui -v
```

> 💡 Did you know? The default scope of a *fixture* is `function`: every test gets a new browser. It is the safest choice, because tests do not inherit each other's cookies or state. With `scope="session"` you gain speed (a single browser for the whole suite), but you risk exactly the isolation problems discussed in Session 6. Start with `function`. Optimise only when you have measured that starting the browser really is the bottleneck.

::: tip 💡 QualiAdept Analogy: “The rental car”
A browser started by Selenium is like a car rented for a single trip. You pick it up clean from the agency (`webdriver.Chrome()`), use it for your route (the test) and return it at the end (`quit()`), even if the trip ended with a flat tyre (the test failed). If you abandon it in the car park, the agency keeps charging you. In CI, the “bill” is paid in memory and blocked processes. The *fixture* with `yield` is the contract that guarantees the return.
:::


#### 🧪 Reflection Exercise

Run the script from section 3.1, but comment out the `driver.quit()` line and run it five times. Open Task Manager (Windows) and look for the `chrome.exe` and `chromedriver.exe` processes. What do you notice? What would happen on a CI server that runs 500 tests every night?

## Chapter 4: The Anatomy of the DOM and the 8 Locator Strategies 🔎

::: info 🧠 Perspective
To press a button, Selenium first has to **find** it. You, as a human, see the blue “Login” button. Selenium sees a tree of HTML nodes: the **DOM** (*Document Object Model*), which you already explored in DevTools in QA Manual, Session 7. A **locator** is the postal address of an element in this tree. The quality of your locators decides, more than anything else, whether your test suite will be stable or a maintenance nightmare.
:::


### 4.1 The OrangeHRM login page DOM, as Selenium sees it

Here is an excerpt from the **real** DOM of the OrangeHRM login page (checked in December 2026). We kept the structure and the important attributes:

```html
<form class="oxd-form" method="post" action="/web/index.php/auth/validate" novalidate>
  <div class="oxd-input-group oxd-input-field-bottom-space" data-v-957b4417="">
    <div class="oxd-input-group__label-wrapper">
      <i class="oxd-icon bi-person oxd-input-group__label-icon"></i>
      <label class="oxd-label" data-v-30ff22b1="">Username</label>
    </div>
    <div>
      <input class="oxd-input oxd-input--active" name="username" placeholder="Username" autofocus data-v-1f99f73c="">
    </div>
  </div>
  <!-- ... the Password group has the same structure, with name="password" and type="password" ... -->
  <button type="submit" class="oxd-button oxd-button--medium oxd-button--main orangehrm-login-button"> Login </button>
</form>
```

![Fig. 6 — The OrangeHRM login form DOM, as a tree](/images/sessions/python-for-testing/py_s8_en/fig06_dom_tree.png)
<span class="image-caption">**Fig. 6** — The OrangeHRM login form DOM, as a tree:</span>

- **The root** is `form.oxd-form`. Under it, each field has its own `div.oxd-input-group`.
- **Each group** has two branches: a `div` with the label (`label`) and a `div` with the field (`input`). The label and the field are **cousins**, not siblings. This matters enormously when we build XPaths (Chapter 6).
- **The stable attributes** (green): `name="username"`, `type="submit"`, the visible text “Username”, the class `orangehrm-login-button`.
- **The unstable attributes** (red): `data-v-957b4417`, `data-v-1f99f73c`. They are *hashes* generated by Vue.js every time the application is compiled, and they may change with the next release.
- **For the tester**: a good locator holds on to the green branches and ignores the red ones completely.

### 4.2 The 8 strategies

| Strategy (`By.`) | Example on our applications | When it is a good choice | The trap |
|---|---|---|---|
| `ID` | `By.ID, "dropdown"` (the-internet) | The ID exists, is unique and fixed | OrangeHRM has almost no IDs on its fields. Some frameworks generate IDs (`ember1234`) |
| `NAME` | `By.NAME, "username"` (OrangeHRM) | Form fields with a `name` | Several elements can share the same `name` (for example radio buttons) |
| `CLASS_NAME` | `By.CLASS_NAME, "orangehrm-login-button"` | A single, descriptive class | Does not accept compound classes: `"oxd-button oxd-button--main"` raises an error |
| `TAG_NAME` | `By.TAG_NAME, "h5"` | Elements unique on the page, lists of children | Rarely unique. Useful mostly with `find_elements` |
| `LINK_TEXT` | `By.LINK_TEXT, "Click Here"` (the-internet) | `<a>` links with fixed text | Only for `<a>`. Breaks when the interface is translated |
| `PARTIAL_LINK_TEXT` | `By.PARTIAL_LINK_TEXT, "Elemental"` | Long or variable link text | May match several links. It takes the first one |
| `CSS_SELECTOR` | `By.CSS_SELECTOR, "input[name='username']"` | Most cases: fast and expressive | Cannot search by text and cannot “climb” the tree |
| `XPATH` | `By.XPATH, "//button[normalize-space()='Login']"` | Searching by text, complex relationships | Easy to write in a fragile way. Absolute XPath is forbidden |

```python
from selenium import webdriver
from selenium.webdriver.common.by import By

driver = webdriver.Chrome()
try:
    driver.get("https://opensource-demo.orangehrmlive.com/web/index.php/auth/login")
    driver.implicitly_wait(10)  # only for this first example; in Session 9 we replace it with explicit waits

    username = driver.find_element(By.NAME, "username")
    password = driver.find_element(By.CSS_SELECTOR, "input[type='password']")
    login_btn = driver.find_element(By.CLASS_NAME, "orangehrm-login-button")
    title = driver.find_element(By.TAG_NAME, "h5")
    forgot = driver.find_element(By.XPATH, "//p[normalize-space()='Forgot your password?']")

    print(title.text)                                # → Login
    print(username.get_attribute("placeholder"))     # → Username
    print(login_btn.text)                            # → Login
    print(forgot.text)                               # → Forgot your password?
finally:
    driver.quit()
```

![Fig. 7 — The 8 strategies, from the most stable to the riskiest](/images/sessions/python-for-testing/py_s8_en/fig07_strategies.png)
<span class="image-caption">**Fig. 7** — The 8 strategies, from the most stable to the riskiest:</span>

- **Left (green)**: attributes created specifically for identification: a fixed `id`, `name`, test attributes (`data-testid`).
- **Centre (yellow)**: CSS and relative XPath built on stable attributes and visible text.
- **Right (red)**: style classes, position indexes, absolute XPath, generated attributes.
- **For the tester**: a strategy is not “good” or “bad” in itself. `By.ID` on a generated ID (`ember1234`) is more fragile than a relative XPath built on a label's text.

### 4.3 `find_element` vs. `find_elements`: an exception or an empty list

The difference between the singular and the plural is one of the most important in Selenium:

| | `find_element` (singular) | `find_elements` (plural) |
|---|---|---|
| Returns | the **first** element found (`WebElement`) | a **list** of all elements (`list[WebElement]`) |
| If it finds nothing | raises `NoSuchElementException` | returns `[]`, **without an exception** |
| If it finds several | takes the first one, **silently** | returns all of them |
| Typical use | actions (click, typing) | counting, checking absence, tables |

To see the behaviour without starting a browser, we build an **offline lab**: with the `lxml` library we load an excerpt of the real DOM of the PIM › Employee List page of OrangeHRM and simulate the two methods. Run the examples locally, after `pip install lxml`. The blocks in this chapter and in Chapter 6 are run **in order**, in the same file or in the same Python session:

```python
from lxml import html   # pip install lxml

# A simplified excerpt of the real OrangeHRM DOM: PIM > Employee List (December 2026)
PAGE = """<html><body>
<div class="oxd-table-filter">
  <h5 class="oxd-text oxd-text--h5 oxd-table-filter-title">Employee Information</h5>
  <form class="oxd-form">
    <div class="oxd-grid-item oxd-grid-item--gutters">
      <div class="oxd-input-group oxd-input-field-bottom-space" data-v-957b4417="">
        <div class="oxd-input-group__label-wrapper"><label class="oxd-label">Employee Id</label></div>
        <div><input class="oxd-input oxd-input--active" data-v-1f99f73c=""></div>
      </div>
    </div>
    <div class="oxd-grid-item oxd-grid-item--gutters">
      <div class="oxd-input-group oxd-input-field-bottom-space" data-v-957b4417="">
        <div class="oxd-input-group__label-wrapper"><label class="oxd-label">Employment Status</label></div>
        <div><div class="oxd-select-wrapper"><div class="oxd-select-text oxd-select-text--active">
          <div class="oxd-select-text-input" tabindex="0">-- Select --</div></div></div></div>
      </div>
    </div>
    <div class="oxd-form-actions">
      <button type="reset" class="oxd-button oxd-button--medium oxd-button--ghost"> Reset </button>
      <button type="submit" class="oxd-button oxd-button--medium oxd-button--secondary orangehrm-left-space"> Search </button>
    </div>
  </form>
</div>
<div class="oxd-table orangehrm-employee-list" role="table">
  <div class="oxd-table-header" role="rowgroup">
    <div class="oxd-table-row oxd-table-row--with-border" role="row">
      <div class="oxd-table-header-cell" role="columnheader">Id</div>
      <div class="oxd-table-header-cell" role="columnheader">First (&amp; Middle) Name</div>
      <div class="oxd-table-header-cell" role="columnheader">Last Name</div>
    </div>
  </div>
  <div class="oxd-table-body">
    <div class="oxd-table-card">
      <div class="oxd-table-row oxd-table-row--with-border oxd-table-row--clickable" role="row">
        <div class="oxd-table-cell" role="cell"><div>0420</div></div>
        <div class="oxd-table-cell" role="cell"><div>Lucas</div></div>
        <div class="oxd-table-cell" role="cell"><div>Andrade</div></div>
        <div class="oxd-table-cell" role="cell">
          <button class="oxd-icon-button"><i class="oxd-icon bi-trash"></i></button>
          <button class="oxd-icon-button"><i class="oxd-icon bi-pencil-fill"></i></button>
        </div>
      </div>
    </div>
    <div class="oxd-table-card">
      <div class="oxd-table-row oxd-table-row--with-border oxd-table-row--clickable" role="row">
        <div class="oxd-table-cell" role="cell"><div>0421</div></div>
        <div class="oxd-table-cell" role="cell"><div>John</div></div>
        <div class="oxd-table-cell" role="cell"><div>Tester2806</div></div>
        <div class="oxd-table-cell" role="cell">
          <button class="oxd-icon-button"><i class="oxd-icon bi-trash"></i></button>
          <button class="oxd-icon-button"><i class="oxd-icon bi-pencil-fill"></i></button>
        </div>
      </div>
    </div>
  </div>
</div>
</body></html>"""

doc = html.document_fromstring(PAGE)

def show(xpath):
    """Prints how many elements an XPath finds in the offline lab."""
    found = doc.xpath(xpath)
    print(f"{len(found)} element(s)  {xpath}")
    return found

show("//h5")
show("//button")
show("//button[@type='submit']")
show("//div[@role='row']")
# → 1 element(s)  //h5
# → 6 element(s)  //button
# → 1 element(s)  //button[@type='submit']
# → 3 element(s)  //div[@role='row']
```

Now we simulate the two Selenium methods, with the same semantics:

```python
class NoSuchElementException(Exception):
    """The same idea as selenium.common.exceptions.NoSuchElementException."""


def find_element(xpath):
    found = doc.xpath(xpath)
    if not found:
        raise NoSuchElementException(f"no such element: {xpath}")
    return found[0]            # as in Selenium: the FIRST element, even if there are several


def find_elements(xpath):
    return doc.xpath(xpath)    # a list, possibly empty, NEVER an exception


print(find_element("//button").text_content().strip())   # → Reset
print(len(find_elements("//a[@id='does-not-exist']")))   # → 0
try:
    find_element("//a[@id='does-not-exist']")
except NoSuchElementException as e:
    print("Exception:", e)
# → Exception: no such element: //a[@id='does-not-exist']
```

Look at the first line: we asked for “a button” and got **Reset**, the first button in the document, although we were probably thinking of **Search**. `find_element` does not warn you when your locator matches several elements. It simply picks the first one.

#### 🕵️ The Tester's Eye: check that every new locator is unique

Before putting a locator into a test, check in the DevTools console how many elements it finds. For CSS you write `document.querySelectorAll("button[type='submit']").length`, and for XPath you write `$x("//button[normalize-space()='Search']").length`. The result must be exactly `1`. If it is `2`, one day your test will press the wrong button. In the offline lab, the same check is done with the `show()` function. Later we will automate it inside the Page Object itself (Chapter 9).

::: tip 💡 QualiAdept Analogy: “The courier and the ambiguous address”
A courier gets a parcel for “the block on Florilor Street”. There are three blocks on Florilor Street. The conscientious courier (`find_elements`) comes back and tells you: “I found three, which one do you want?”. The hasty courier (`find_element`) leaves the parcel at the first block and walks off whistling. Nobody finds out about the mistake until the real recipient calls to ask where the parcel is. A good locator is a complete address: street, number, block, entrance, flat.
:::


![Photo 2 — An American letter carrier on his round, in the first half of the 20th century](/images/sessions/python-for-testing/photos/py_s8_postman.jpg)
<span class="image-caption">**Photo 2** — An American letter carrier on his round, in the first half of the 20th century. The postal system only works if every address leads to **a single** door, exactly like a good locator. Source: Smithsonian Institution, Wikimedia Commons, licence CC0.</span>

#### 🧪 Reflection Exercise

In the offline lab, `//div[@role='row']` finds 3 elements, although the table has only 2 employees. Where does the third one come from? Write an XPath that finds **only** the rows with employees. Hint: look at the parent of the rows in the header and of those in the table body.

## Chapter 5: Advanced CSS Selectors 🎯

::: info 🧠 Perspective
You met CSS in QA Manual (Session 7) as a styling language: colours, margins, fonts. The part of CSS that says **who** a style applies to is called a *selector*, and the browser uses it to find elements extremely fast. Selenium reuses exactly this engine. A well-written CSS selector is usually your first tool: short, fast and easy to read.
:::


### 5.1 The anatomy of a CSS selector

![Fig. 8 — Anatomy of a CSS selector](/images/sessions/python-for-testing/py_s8_en/fig08_css_anatomy.png)
<span class="image-caption">**Fig. 8** — Anatomy of a CSS selector:</span>

- **Tag** (`button`): the type of element.
- **Class** (`.orangehrm-login-button`): a dot followed by the class name. Several classes written together (`.a.b`) mean the element must have all of them.
- **ID** (`#dropdown`): a hash sign followed by the ID.
- **Attribute** (`[type='submit']`): any HTML attribute, with various comparison operators.
- **Combinator** (space, `>`, `+`, `~`): the relationship between two elements.
- **Pseudo-class** (`:nth-child(2)`, `:not(...)`, `:checked`): a state or a position.
- **For the tester**: read the selector **from right to left**. The element you are looking for is always the last segment, and the rest are conditions about its ancestors.

### 5.2 Attribute selectors: the five comparisons

| Operator | Means | Example checked live | Finds |
|---|---|---|---|
| `[attr='v']` | exactly equal | `input[name='username']` | the Username field (1) |
| `[attr^='v']` | starts with | `input[placeholder^='Type for']` | the 2 autocomplete fields in PIM |
| `[attr$='v']` | ends with | `a[href$='viewPimModule']` | the PIM link in the menu (1) |
| `[attr*='v']` | contains | `a[href*='/pim/']` | the 2 links to the PIM module (menu and “My Info”) |
| `[attr~='v']` | contains the **word** `v` (space-separated) | `div[class~='oxd-input-group']` | the 7 field groups of the PIM filter |

The last operator is less known, but very valuable. `[class~='x']` is the exact equivalent of `.x`: it looks for the whole word in the list of classes. `[class*='x']` looks for **any substring**, including inside other classes. On the real PIM page, `div[class~='oxd-input-group']` finds **7** elements (the field groups), while `div[class*='oxd-input-group']` finds **14**, because it also catches the 7 `div.oxd-input-group__label-wrapper` inside them. You will see in Chapter 6 how expensive an accidentally caught substring can be.

### 5.3 Combinators: the relationships between elements

| Combinator | Syntax | Means | OrangeHRM example |
|---|---|---|---|
| Descendant | `A B` | B anywhere inside A | `.oxd-table-card .oxd-table-cell` |
| Direct child | `A > B` | B is a direct child of A | `.oxd-form-actions > button` |
| Adjacent sibling | `A + B` | B comes **immediately** after A, same parent | `button[type='reset'] + button` (Search) |
| General sibling | `A ~ B` | B comes anywhere after A, same parent | `.oxd-table-header ~ .oxd-table-body` |

### 5.4 Pseudo-classes useful for testing

| Pseudo-class | Example | Use |
|---|---|---|
| `:nth-child(n)` | `.oxd-table-card .oxd-table-cell:nth-child(2)` | the second cell (the Id column) of every row |
| `:first-child` / `:last-child` | `.oxd-form-actions > button:last-child` | the last button in the action bar (Search) |
| `:not(...)` | `.oxd-table-row:not(.oxd-table-row--clickable)` | the header row, which is not clickable |
| `:checked` | `#checkboxes input:checked` (the-internet) | the ticked checkboxes |
| `:disabled` / `:enabled` | `button:disabled` | disabled buttons |

```python
from selenium.webdriver.common.by import By

# We assume a driver that is already logged in, on the PIM > Employee List page
search_btn = driver.find_element(By.CSS_SELECTOR, "button[type='reset'] + button")
id_cells = driver.find_elements(By.CSS_SELECTOR, ".oxd-table-card .oxd-table-cell:nth-child(2)")
pim_link = driver.find_element(By.CSS_SELECTOR, "a[href$='viewPimModule']")

print(search_btn.text)                   # → Search
print([c.text for c in id_cells][:2])    # the first two IDs in the table (they change from hour to hour)
print(pim_link.text)                     # → PIM
```

> 💡 Did you know? On the PIM page, the number of rows and the IDs change **from one hour to the next**. The OrangeHRM demo is used simultaneously by people all over the world, who add and delete employees. While we were checking this course, one December evening in 2026, the table had 4 employees. A few minutes later a fifth had appeared (ID `0423`), and an hour after that there were 15, with IDs such as `00000` or `309c3e`. The lesson: on a shared environment you never check exact data created by others. You check the structure, or the data **that your own test created**.

### 5.5 What CSS cannot do

CSS has two important limitations for testing:

1. **It cannot search by text.** There is no standard CSS selector of the kind “the button containing the text Search”. The `:contains()` pseudo-class you sometimes see in tutorials comes from jQuery and does **not** work in Selenium.
2. **It cannot “climb” the tree in the classic way.** From the `Username` label you cannot, with classic CSS, get to its parent and then to the field next to it. Modern browsers support `:has()`, which solves part of the problem (`div.oxd-input-group:has(label)`), but searching by text is still impossible.

For both situations we use XPath.

#### 🕵️ The Tester's Eye: `CLASS_NAME` does not accept spaces

One of the most common mistakes at the beginning: you copy the attribute `class="oxd-button oxd-button--medium oxd-button--main orangehrm-login-button"` from DevTools and write `By.CLASS_NAME, "oxd-button oxd-button--main"`. Selenium answers with an invalid selector error, because `CLASS_NAME` accepts **a single** class. You have two correct options: choose the most descriptive class (`By.CLASS_NAME, "orangehrm-login-button"`) or write a CSS selector with the classes joined (`By.CSS_SELECTOR, ".oxd-button.orangehrm-login-button"`).

::: tip 💡 QualiAdept Analogy: “The filters of an online shop”
A CSS selector works like the filters on the left side of an online shop. “Shoes” (tag), “brand X” (class), “size 42” (attribute), “only those in the Sale section” (ancestor). Every filter you add shortens the list. You are done when **a single product** remains. If you add too many filters, for example “the third product on the second shelf” (`:nth-child`), the list is right today but wrong tomorrow, when the shop rearranges its shelves.
:::


#### 🧪 Reflection Exercise

Open the PIM page in OrangeHRM and the DevTools console. Write a CSS selector for the **Reset** button without using its text and without `:nth-child`. Then write a selector for **all** the cells with last names (the Last Name column). Check each one with `document.querySelectorAll(...)`.

## Chapter 6: Relative XPath, Axes and Traps 🧭

::: info 🧠 Perspective
XPath (*XML Path Language*) is a query language for XML and HTML trees, standardised by the W3C in 1999, long before Selenium. It has a bad reputation among testers, because it is easy to misuse: an absolute 15-level XPath copied from DevTools breaks at the first design change. Used correctly, however, relative XPath is the most expressive locating tool you have. It can search by text, it can climb the tree and it can express relationships that CSS cannot.
:::


### 6.1 Absolute vs. relative

- **An absolute XPath** starts with a single `/` from the root of the document and describes every step: `/html/body/div[2]/div[2]/div[1]/div/div[1]/div`. It is the equivalent of the directions “go three streets, turn left, the second house”.
- **A relative XPath** starts with `//` (“anywhere in the document”) and describes the element by **what it is**, not by **where it is**: `//div[@role='cell']/div[normalize-space()='0420']`.

Let us see in the offline lab what happens to the two when the page gets a small change: a maintenance banner added at the top of the page.

```python
ABSOLUTE = "/html/body/div[2]/div[2]/div[1]/div/div[1]/div"
RELATIVE = "//div[@role='cell']/div[normalize-space()='0420']"

print([e.text_content() for e in doc.xpath(ABSOLUTE)])   # → ['0420']
print([e.text_content() for e in doc.xpath(RELATIVE)])   # → ['0420']

# The same page, after the front-end team adds a banner at the top
PAGE_V2 = PAGE.replace("<body>", '<body><div class="oxd-alert">Maintenance tonight</div>', 1)
doc_v2 = html.document_fromstring(PAGE_V2)

print([e.text_content() for e in doc_v2.xpath(ABSOLUTE)])   # → []
print([e.text_content() for e in doc_v2.xpath(RELATIVE)])   # → ['0420']
```

One `div` added at the top and the absolute XPath no longer finds anything. The test would fail without the application having any defect. This is exactly the kind of “false positive” that destroys a team's trust in a test suite.

### 6.2 The essential vocabulary

| Construct | Means | Example |
|---|---|---|
| `//tag` | any `tag` element, anywhere | `//button` |
| `[@attr='v']` | the attribute has the value `v` | `//input[@name='username']` |
| `[text()='v']` | a direct text node of the element is exactly `v` | `//label[text()='Username']` |
| `[normalize-space()='v']` | the full text, without leading/trailing spaces and with multiple spaces collapsed | `//button[normalize-space()='Search']` |
| `contains(x, 'v')` | `x` contains the substring `v` | `//p[contains(., 'Forgot')]` |
| `starts-with(x, 'v')` | `x` starts with `v` | `//input[starts-with(@placeholder,'Type')]` |
| `[.//x]` | has an `x` descendant (a filter) | `//div[@role='row'][.//div[text()='0420']]` |
| `and`, `or`, `not()` | logical combinations | `//button[@type='submit' and not(@disabled)]` |
| `(...)[n]` | the n-th of the **whole** result | `(//div[@role='row'])[2]` |

The difference between `text()` and `normalize-space()` matters more often than you would think. In OrangeHRM, the button texts have spaces around them (`<button> Search </button>`), and `text()='Search'` finds nothing:

```python
show("//button[text()='Search']")
show("//button[normalize-space()='Search']")
show("//button[contains(., 'Search')]")
# → 0 element(s)  //button[text()='Search']
# → 1 element(s)  //button[normalize-space()='Search']
# → 1 element(s)  //button[contains(., 'Search')]
```

### 6.3 Axes: how you “climb” and “descend” the tree

XPath's special power is its **axes**: the directions in which you can move, starting from an element.

![Fig. 9 — XPath axes, starting from the “Employee Id” label](/images/sessions/python-for-testing/py_s8_en/fig09_xpath_axes.png)
<span class="image-caption">**Fig. 9** — XPath axes, starting from the “Employee Id” label:</span>

- **`parent::`**: the direct parent (`div.oxd-input-group__label-wrapper`).
- **`ancestor::`**: all ancestors, up to the root (including `div.oxd-input-group` and `form`).
- **`following-sibling::`** / **`preceding-sibling::`**: the siblings after or before it, with the same parent.
- **`descendant::`** (shortened to `//` inside an expression): all descendants.
- **The typical path**: from the label you climb to the common group (`ancestor::div[...]`), then descend to the field (`//input`). This is how you find a field by **the text of its label**, the way a human finds it.

```python
# From the visible label to the field next to it, through the common ancestor
show("//label[normalize-space()='Employee Id']/parent::div/following-sibling::div//input")
show("//label[normalize-space()='Employee Id']/ancestor::div[@class='oxd-input-group oxd-input-field-bottom-space']//input")
# → 1 element(s)  //label[normalize-space()='Employee Id']/parent::div/following-sibling::div//input
# → 1 element(s)  //label[normalize-space()='Employee Id']/ancestor::div[@class='oxd-input-group oxd-input-field-bottom-space']//input
```

Both work, but the second has a hidden problem: it compares the **whole** `class` attribute with an exact string. If the application adds a new class to the group (for example `--error` after a failed validation), `@class='...'` no longer matches. We need a comparison on **words**. And this is where the most insidious XPath trap appears.

### 6.4 The `contains(@class, ...)` trap: found live on OrangeHRM

The “obvious” solution is `contains(@class, 'oxd-input-group')`. While checking this course we ran it on the real PIM page, and the result was **2 elements**, not 1. The reason: `contains()` looks for a **substring**, and `oxd-input-group` also appears in the class name `oxd-input-group__label-wrapper`, which is the label's parent.

```python
TRAP = "//label[normalize-space()='Employment Status']/ancestor::div[contains(@class,'oxd-input-group')]"
for el in doc.xpath(TRAP):
    print(el.get("class"))
# → oxd-input-group oxd-input-field-bottom-space
# → oxd-input-group__label-wrapper
```

If your test used `find_element` with this XPath and then searched for the field inside the result, it got the **first** element in document order, which is the right group. Luckily, everything looked fine. But any code using `[last()]`, or counting the results, would have worked with the wrong element. The classic solution, used by professionals for more than 20 years, turns the list of classes into a string surrounded by spaces and looks for the whole word, also surrounded by spaces:

```python
TOKEN = ("//label[normalize-space()='Employment Status']/ancestor::div"
         "[contains(concat(' ', normalize-space(@class), ' '), ' oxd-input-group ')]")
for el in doc.xpath(TOKEN):
    print(el.get("class"))
# → oxd-input-group oxd-input-field-bottom-space
```

![Fig. 10 — Why contains(@class) finds too much](/images/sessions/python-for-testing/py_s8_en/fig10_contains_trap.png)
<span class="image-caption">**Fig. 10** — Why `contains(@class)` finds too much:</span>

- **Top**: the class lists of two real OrangeHRM elements.
- **Red**: `contains(@class,'oxd-input-group')` finds the substring in **both**, including in `oxd-input-group__label-wrapper`.
- **Green**: `concat(' ', normalize-space(@class), ' ')` adds spaces at both ends, and searching for `' oxd-input-group '` (with spaces) finds only the whole word.
- **The CSS equivalent**: `div.oxd-input-group` or `div[class~='oxd-input-group']`, which do the word comparison automatically.

### 6.5 Indexes: `//x[1]` is not “the first x on the page”

Another classic trap, easy to demonstrate in the lab:

```python
show("//div[@role='row'][2]")
show("(//div[@role='row'])[2]")
# → 0 element(s)  //div[@role='row'][2]
# → 1 element(s)  (//div[@role='row'])[2]
```

- `//div[@role='row'][2]` means “a row that is **the second row of its parent**”. In OrangeHRM each row sits alone in its own `div.oxd-table-card`, so no parent has two rows: result **0**.
- `(//div[@role='row'])[2]` means “take **all** the rows on the page, then the second one in the list”: result **1**, the first row with data, after the header row.

Indexes are, in any case, a last resort. The order of the rows changes when sorting, when paging or, on the OrangeHRM demo, with every new employee added by another visitor. Find the row by its **content**:

```python
row = doc.xpath("//div[@role='row'][.//div[normalize-space()='0421']]")[0]
cells = [c.text_content().strip() for c in row.xpath(".//div[@role='cell']")]
print(cells)
# → ['0421', 'John', 'Tester2806', '']
```

### 6.6 Selenium 4 relative locators (in brief)

Selenium 4 also introduced **relative locators**, which find elements by their visual position on the screen: `above()`, `below()`, `to_left_of()`, `to_right_of()`, `near()`.

```python
from selenium.webdriver.common.by import By
from selenium.webdriver.support.relative_locator import locate_with

label = driver.find_element(By.XPATH, "//label[normalize-space()='Username']")
field = driver.find_elements(locate_with(By.TAG_NAME, "input").below(label))[0]
```

They are useful for simple forms, but they depend on **the layout of the page**: the same page, shown on a narrow screen, may rearrange its fields, and “below” becomes “next to”. For our tests we prefer the relationships in the DOM (XPath axes), which do not depend on the resolution.

::: tip 💡 QualiAdept Analogy: “GPS vs. directions from the petrol station”
An absolute XPath is like the directions you get at a petrol station: “the third on the right, then the second on the left, the house with the green gate”. It works until the town hall opens a new street. A relative XPath is like GPS: “12 Florilor Street”. It doesn't care which way you come from, or how many new streets have appeared in the meantime, because the address describes **the destination**, not the route.
:::


![Photo 3 — A car navigation system](/images/sessions/python-for-testing/photos/py_s8_navigation.jpg)
<span class="image-caption">**Photo 3** — A car navigation system. You give it the destination, and it recalculates the route by itself when a street is closed, just as a relative XPath finds the element even if the page has been reorganised. Source: Raimond Spekking, Wikimedia Commons, licence CC BY-SA 4.0.</span>

#### 🕵️ The Tester's Eye: “Copy XPath” in DevTools is not a locator

Right-click on an element in DevTools › *Copy* › *Copy full XPath* gives you an absolute XPath, and *Copy XPath* often gives you something like `//*[@id="app"]/div[1]/div[2]/div[2]/div/div[1]`. Both describe **the route**, not the element. Use them at most as a starting point, to see where the element is, then rewrite the locator using a stable attribute or the visible text. The same applies to locators generated by AI or by recording tools. They are a sketch, not a solution.

#### 🧪 Reflection Exercise

In the offline lab, write an XPath that finds **the edit button** (the `bi-pencil-fill` icon) in the row of the employee with ID `0420`, without any numeric index. Then think: if the table were sorted by name, would it still work? And if two employees with the same ID existed on different pages?

## Chapter 7: Fragile vs. Robust Selectors and Dynamic Elements 🧱

::: info 🧠 Perspective
A UI test that fails while the application has no defect is more dangerous than having no test at all: it teaches the team to ignore red in the report. In QA Manual (Session 1) we talked about *false positives*. In web automation, their most common cause is a **fragile locator**: one that describes an implementation detail that changes often, instead of the element the user sees. In this chapter we learn to tell the two kinds apart and to choose deliberately.
:::


### 7.1 The robustness ladder

![Fig. 11 — The locator robustness ladder](/images/sessions/python-for-testing/py_s8_en/fig11_robustness_ladder.png)
<span class="image-caption">**Fig. 11** — The locator robustness ladder, from the bottom (fragile) to the top (robust):</span>

- **Step 1, absolute XPath**: breaks whenever a new element is added above.
- **Step 2, indexes and positions** (`[3]`, `:nth-child(3)`): break with sorting, paging or new data.
- **Step 3, generated attributes** (`data-v-1f99f73c`, `id="ember1234"`): change with every build.
- **Step 4, style classes** (`.oxd-button--main`): change with a redesign.
- **Step 5, visible text** (`normalize-space()='Login'`): stable as long as the text or the language does not change.
- **Step 6, semantic attributes** (`name`, `type`, `role`, `aria-label`): tied to functionality, rarely changed.
- **Step 7, dedicated test attributes** (`data-testid`, `data-qa`): created especially for you, with the promise that they will not change without notice.

### 7.2 The QualiAdept Decision Matrix: which locator do I choose?

| The situation in the DOM | The recommended choice | Example |
|---|---|---|
| There is a `data-testid` / `data-qa` | The dedicated attribute, through CSS | `[data-testid='login-submit']` |
| A form field with a unique `name` | `By.NAME` or CSS on `name` | `By.NAME, "username"` |
| A fixed, human-written ID | `By.ID` | `By.ID, "dropdown"` |
| A button or link with unique text, single-language application | XPath by normalised text | `//button[normalize-space()='Search']` |
| A field identified only by its label | XPath: label → common ancestor → field | Chapter 6.3 |
| A table row | XPath by the content of a key cell | `//div[@role='row'][.//div[normalize-space()='0420']]` |
| Nothing stable | **Ask the development team for a `data-testid`** | a Jira ticket labelled `testability` |

The last row is not a joke. A senior tester does not fight a hostile DOM forever. They open a ticket and ask for test attributes. For a developer it is a one-minute change, and for the test suite it means years of stability.

### 7.3 The fragility detector

We can turn the rules above into a Python function that “reads” a locator and flags the problems. This is exactly the kind of check you can run automatically over all the locators of a project, for example in a code review:

```python
import re

RED_FLAGS = [
    (r"^/html|^/body", "absolute XPath: describes the route, not the element"),
    (r"data-v-[0-9a-f]{6,}", "attribute generated by the framework (Vue hash)"),
    (r"\[\d+\]", "position index"),
    (r":nth-(child|of-type)\(", "CSS position (:nth-child)"),
    (r"(#|id=['\"]?)[A-Za-z_-]*\d{3,}", "ID with generated digits"),
    (r"contains\(@class", "contains(@class) matches substrings"),
]
GREEN_FLAGS = [
    (r"data-(testid|test|qa)", "dedicated test attribute"),
    (r"@name=|\[name=", "name attribute"),
    (r"normalize-space\(\)=", "visible, normalised text"),
    (r"@type=|\[type=", "type attribute"),
    (r"@role=|\[role=", "accessibility role"),
]


def rate_locator(value):
    problems = [why for pattern, why in RED_FLAGS if re.search(pattern, value)]
    strengths = [why for pattern, why in GREEN_FLAGS if re.search(pattern, value)]
    if problems:
        return "FRAGILE", problems
    if strengths:
        return "ROBUST", strengths
    return "TO CHECK", ["no rule applies: ask the team whether it is stable"]


EXAMPLES = [
    "/html/body/div/div[1]/div[2]/div[2]/div/div/form/div[1]/div/div[2]/input",
    "input[data-v-1f99f73c]",
    "input[name='username']",
    "//button[normalize-space()='Login']",
    ".oxd-table-card:nth-child(3) .oxd-table-cell",
    "//div[contains(@class,'oxd-input-group')]",
    "#emp_input_1739",
    "[data-testid='login-submit']",
    ".orangehrm-login-button",
]
for loc in EXAMPLES:
    verdict, reasons = rate_locator(loc)
    print(f"{verdict:<12} | {loc} | {'; '.join(reasons)}")
# → FRAGILE      | /html/body/div/div[1]/div[2]/div[2]/div/div/form/div[1]/div/div[2]/input | absolute XPath: describes the route, not the element; position index
# → FRAGILE      | input[data-v-1f99f73c] | attribute generated by the framework (Vue hash)
# → ROBUST       | input[name='username'] | name attribute
# → ROBUST       | //button[normalize-space()='Login'] | visible, normalised text
# → FRAGILE      | .oxd-table-card:nth-child(3) .oxd-table-cell | CSS position (:nth-child)
# → FRAGILE      | //div[contains(@class,'oxd-input-group')] | contains(@class) matches substrings
# → FRAGILE      | #emp_input_1739 | ID with generated digits
# → ROBUST       | [data-testid='login-submit'] | dedicated test attribute
# → TO CHECK     | .orangehrm-login-button | no rule applies: ask the team whether it is stable
```

The detector is not perfect, and it does not have to be. A regex does not understand intent. The last example, `.orangehrm-login-button`, is in fact a fairly stable class: it describes the button's function, not its style. The role of such a tool is to **draw your attention**; the final decision is still yours.

### 7.4 Generated attributes: `data-v-…` and their friends

On OrangeHRM almost every element has attributes like `data-v-957b4417` or `data-v-1f99f73c`. **Vue.js** puts them there for the *scoped* styles of the components: a *hash* computed from the component's content. Change a single line of CSS in the “input” component and, at the next build, `data-v-1f99f73c` becomes something else. Other frameworks have their own equivalents: Angular (`_ngcontent-c12`), Ember (`id="ember1234"`), React with CSS Modules (`class="Button_primary__3xK2a"`), Material UI (`id="mui-37"`).

The rule: if an attribute looks like a **random string of letters and digits**, it is not for you.

### 7.5 Dynamic elements: parametrised locators

Many elements do not have a fixed locator, because they depend on data: the row of employee `0420`, the field labelled “Employment Status”, the “Full-Time Permanent” option of a dropdown. The professional solution is a **locator template**: a function that receives the data and builds the locator. We continue in the offline lab from Chapter 4:

```python
FIELD = ("//*[self::input or contains(concat(' ', normalize-space(@class), ' '), "
         "' oxd-select-text-input ')]")


def field_by_label(label):
    """The field (input or dropdown) of the group with the given label, the way a human finds it."""
    group = (f"//label[normalize-space()='{label}']/ancestor::div"
             "[contains(concat(' ', normalize-space(@class), ' '), ' oxd-input-group ')]")
    return group + FIELD


def row_by_cell(text):
    """The table row that contains a cell with the given text."""
    return f"//div[@role='row'][.//div[@role='cell']/div[normalize-space()='{text}']]"


for label in ["Employee Id", "Employment Status"]:
    found = doc.xpath(field_by_label(label))
    print(label, "->", len(found), found[0].tag, found[0].get("class"))
# → Employee Id -> 1 input oxd-input oxd-input--active
# → Employment Status -> 1 div oxd-select-text-input

print(len(doc.xpath(row_by_cell("0421"))), len(doc.xpath(row_by_cell("Tester2806"))))
# → 1 1
```

The `field_by_label()` function works for **all** 7 fields of the PIM filter, without a single locator written separately. When the team adds a new field, the test finds it by its label. Notice one limit, too: the function puts the text directly between apostrophes. A label such as “Employee's Name” would break the XPath. You solve this in Challenge 2.

#### 🕵️ The Tester's Eye: AI Guardrails for locators

When an AI assistant or a recording tool suggests locators to you, check three things before accepting them:

1. **Do they exist?** Language models frequently invent plausible attributes (`#login-button`, `[data-test='username']`) that do not exist in your application. On OrangeHRM there is no `id` on the login button.
2. **Are they unique?** Check the number of results in DevTools: it must be exactly 1.
3. **Are they stable?** Run them through the rules in 7.3. A `data-v-…` or an automatically generated absolute XPath is a time bomb.

A locator copied without checking is code you cannot explain, and the golden rule from Session 1 stays the same.

::: tip 💡 QualiAdept Analogy: “How you find your friend at a concert”
You tell a friend: “I'm in row 14, the seventh seat from the left”. It works, until the organisers add a row in front. You say: “I'm next to the pillar with the blue flag”. It works, until someone moves the flag. You say: “I'm the one with the T-shirt that says QualiAdept”. That always works, because it describes **what you are**, not **where you sit**. `data-testid` attributes are the T-shirt with your name on it; indexes are the row and the seat.
:::


#### 🧪 Reflection Exercise

Open the **Admin › User Management** page of OrangeHRM and choose three elements: a filter field, a button and a table row. For each one, write down the locator you would use and its step on the ladder in Fig. 11. What would you ask the development team for, so that each locator climbs at least one step?

## Chapter 8: Basic Interactions and Selenium Exceptions 🖱️

::: info 🧠 Perspective
Once you have found the element, comes the part the user sees: a click, typing, reading a message. The commands are simple, but each has a few subtleties that make the difference between a stable test and one that “sometimes fails”. This is also where we learn to read Selenium's **exceptions**. Each one tells you exactly what happened, if you know how to listen.
:::


### 8.1 The fundamental actions

```python
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys

username = driver.find_element(By.NAME, "username")
username.click()                       # focus on the field (simulates a real click)
username.send_keys("Admin")            # types character by character
username.send_keys(Keys.TAB)           # special keys: TAB, ENTER, ESCAPE, arrows, etc.

password = driver.find_element(By.NAME, "password")
password.send_keys("admin123", Keys.ENTER)   # several arguments: text, then ENTER (submits the form)
```

| Method / property | What it does | Practical note |
|---|---|---|
| `click()` | Clicks the centre of the element | The element must be visible and not covered by another one |
| `send_keys(*values)` | Types text and/or special keys | For `<input type="file">`, you send the file path (upload) |
| `clear()` | Empties an editable field | In Vue/React applications it may not trigger the application's events (see 8.3) |
| `submit()` | Submits the element's form | Prefer a click on the button: that way you test what the user does |
| `text` | The **visible** text of the element | For `input` fields it is almost always empty |
| `get_attribute(name)` | The property or attribute with that name | Combined behaviour, see 8.2 |
| `get_dom_attribute(name)` | The **exact** attribute from the HTML | The value written in the code, not the current one |
| `get_property(name)` | The **current** property in the DOM | What the user typed, the checked state, etc. |
| `is_displayed()` / `is_enabled()` / `is_selected()` | The state of the element | `is_selected()` for checkboxes, radios, options |
| `value_of_css_property(name)` | The computed style | For example the colour of an error message |
| `screenshot(path)` | A screenshot of the element alone | Excellent for bug reports |

### 8.2 `text` vs. `value`: the form-field trap

This difference produces more wrong tests than any other command. We checked it on the OrangeHRM login page, whose `username` field has **no** `value` attribute in the HTML:

```python
username = driver.find_element(By.NAME, "username")
username.send_keys("Admin")

print(repr(username.text))                        # → ''        (an input has no visible text)
print(username.get_attribute("value"))            # → Admin     (the current property)
print(username.get_property("value"))             # → Admin     (the current property, explicitly)
print(username.get_dom_attribute("value"))        # → None      (the attribute does not exist in the HTML)
print(username.get_dom_attribute("placeholder"))  # → Username
```

- **`text`** returns the text shown **between** an element's tags, like `<button> Login </button>`. An `<input>` has no content, so its text is empty.
- **`get_property("value")`** returns what is in the field **now**, including what the user typed.
- **`get_dom_attribute("value")`** returns the value **written in the HTML**, that is the initial value, if there is one.
- **`get_attribute("value")`** tries the property first, then the attribute. It is convenient but ambiguous. In new tests, the Selenium documentation recommends choosing one of the other two methods explicitly.

#### 🕵️ The Tester's Eye: the assertion that always passes

`assert username.text == ""` passes **always**, whatever the user typed, because `text` is always empty for an `input`. A test that checks that “the form was reset” this way checks nothing. This is exactly the assertion hallucination from Session 1, Chapter 6: a test that cannot fail. For fields, check `get_property("value")`.

### 8.3 `clear()` and modern applications

In applications built with Vue or React, the value of a field is kept in the **component's state**, not only in the DOM. `clear()` empties the DOM directly, and some components do not notice the change: the field looks empty, but on submit the application uses the old value. The approach that behaves like a human is to select all the text and delete it from the keyboard:

```python
from selenium.webdriver.common.keys import Keys

field = driver.find_element(By.NAME, "username")
field.send_keys(Keys.CONTROL, "a")     # on macOS: Keys.COMMAND
field.send_keys(Keys.BACKSPACE)
field.send_keys("Admin")
```

### 8.4 Exceptions: what each one tells you

| Exception (from selenium.common.exceptions) | What happened | What you check first |
|---|---|---|
| `NoSuchElementException` | The locator found nothing in the DOM | A mistake in the locator? Does the element appear later (S9)? Is it inside an iframe (S9)? |
| `InvalidSelectorException` | The CSS selector / XPath has a syntax error | Quotes, brackets, `By.CLASS_NAME` with spaces |
| `ElementNotInteractableException` | The element exists but cannot be used (hidden, zero size) | Are there several elements and did you catch the hidden one? |
| `ElementClickInterceptedException` | Another element covers the click point (overlay, cookie banner) | A spinner or a modal on top? Is the window too small? |
| `StaleElementReferenceException` | The element was found, but has since disappeared from the DOM | Was the page re-rendered? Find the element again |
| `TimeoutException` | An explicit wait expired (Session 9) | Is the condition right? Is the time realistic? |
| `SessionNotCreatedException` | The browser could not start | Incompatible driver/browser versions, an old driver in `PATH` |

### 8.5 `StaleElementReferenceException`, demonstrated

Remember Fig. 3: in Python you keep only a **reference** to an element in the browser. What happens when the application re-renders the page? We simulate it in the offline lab: we “reload” the page by building a new DOM from the same HTML.

```python
old_ref = find_element("//button[normalize-space()='Search']")
doc = html.document_fromstring(PAGE)            # the page is re-rendered: a new DOM, the same content

print(old_ref.getroottree().getroot() is doc)   # → False
new_ref = find_element("//button[normalize-space()='Search']")
print(old_ref is new_ref)                       # → False
print(new_ref.text_content().strip())           # → Search
```

The old reference points to a tree that no longer exists. In the browser, Selenium would raise `StaleElementReferenceException` for any operation on it. The right solution is **not** a `try/except` that retries forever, but a design in which **you find the element right before you use it**. This is one more reason why the Page Object in Chapter 9 keeps locators (tuples), not elements found in advance.

::: tip 💡 QualiAdept Analogy: “The cloakroom ticket”
When you leave your coat at a theatre cloakroom, you get a ticket with the number 47. The ticket is not the coat, it is a reference to it. If during the interval the attendant moves all the coats to another room and renumbers them, ticket 47 no longer means anything. That is a “stale reference”. You don't insist at the counter with the old ticket; you describe the coat again: “the black one, with a red scarf”. A good locator is the description of the coat, and the `WebElement` is the ticket.
:::


![Photo 4 — The cloakroom of a concert venue in Hamburg](/images/sessions/python-for-testing/photos/py_s8_cloakroom.jpg)
<span class="image-caption">**Photo 4** — The cloakroom of a concert venue in Hamburg. Every hanger has a number, and the number on the ticket is only a reference, valid as long as the coats are not moved. Source: Frank Schwichtenberg, Wikimedia Commons, licence CC BY-SA 3.0.</span>

#### 🧪 Reflection Exercise

On the page `https://the-internet.herokuapp.com/checkboxes`, the second checkbox is ticked initially. Write (on paper or in your editor) three assertions: one with `is_selected()`, one with `get_property("checked")` and one with `get_dom_attribute("checked")`. What does each one return **after** you click the checkbox? Which of them describes the real state, and which describes the initial HTML?

## Chapter 9: Practice: The First OrangeHRM Login Tests 🧪

::: info 🧠 Perspective
We have gathered all the pieces: the browser started from a *fixture* (Session 6), robust locators (Chapters 4–7) and correct interactions (Chapter 8). In Session 4 you built a `BasePage` class and a “toy” `LoginPage`, without a browser. Now we bring them to life: the same **Page Object** model (POM), this time with real Selenium. In Session 10 we will turn it into the final framework, with Selene.
:::


### 9.1 The project structure

```text
qualiadept-python-for-testing/
├── pytest.ini
├── conftest.py                 # the driver fixture (Chapter 3.3)
├── src/
│   └── pages/
│       ├── web_base_page.py    # WebBasePage: the common operations
│       ├── login_page.py       # LoginPage: the locators and actions of the login page
│       └── dashboard_page.py   # DashboardPage: what we check after logging in
└── tests/
    └── ui/
        └── test_login.py       # three tests: valid login, wrong password, empty form
```

```ini
# pytest.ini
[pytest]
pythonpath = src
testpaths = tests
markers =
    ui: tests that start a real browser (slower)
```

![Fig. 12 — Page Object Model for the login page](/images/sessions/python-for-testing/py_s8_en/fig12_pom_login.png)
<span class="image-caption">**Fig. 12** — Page Object Model for the login page:</span>

- **The test** speaks the user's language: “log in with Admin / admin123 and check the title”. It contains no locators.
- **`LoginPage` and `DashboardPage`** know **where** the elements are (the locators) and **how** an action is done (the methods).
- **`WebBasePage`** contains the operations common to all pages: opening, finding, clicking, typing.
- **The driver** is the only one that talks to the browser.
- **For the tester**: when OrangeHRM changes its login button, you change **a single line**, in `LoginPage`. The tests stay untouched.

### 9.2 The base class

```python
# src/pages/web_base_page.py
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


class WebBasePage:
    BASE_URL = "https://opensource-demo.orangehrmlive.com"
    PATH = "/"

    def __init__(self, driver, timeout=10):
        self.driver = driver
        self.wait = WebDriverWait(driver, timeout)   # the details in Session 9

    def open(self):
        self.driver.get(self.BASE_URL + self.PATH)
        return self

    def find(self, locator):
        """Waits until the element is visible, then returns it."""
        return self.wait.until(EC.visibility_of_element_located(locator))

    def find_all(self, locator):
        return self.driver.find_elements(*locator)

    def click(self, locator):
        self.wait.until(EC.element_to_be_clickable(locator)).click()

    def type(self, locator, text):
        field = self.find(locator)
        field.send_keys(Keys.CONTROL, "a")
        field.send_keys(Keys.BACKSPACE)
        field.send_keys(text)

    def text_of(self, locator):
        return self.find(locator).text
```

You have probably noticed `WebDriverWait`: it is an **explicit wait**. OrangeHRM is a Vue application, and the form appears a few hundred milliseconds after `driver.get()` returns. Without a wait, the first `find_element` would search a page that is still empty and fail, sometimes yes, sometimes no. We included it here so that the tests are stable from day one. In Session 9 we will study it in detail, together with the traps of `time.sleep()`.

### 9.3 The pages

```python
# src/pages/login_page.py
from selenium.webdriver.common.by import By

from pages.dashboard_page import DashboardPage
from pages.web_base_page import WebBasePage


class LoginPage(WebBasePage):
    PATH = "/web/index.php/auth/login"

    USERNAME = (By.NAME, "username")
    PASSWORD = (By.NAME, "password")
    SUBMIT = (By.CSS_SELECTOR, "button[type='submit']")
    ERROR_ALERT = (By.CSS_SELECTOR, ".oxd-alert-content-text")
    REQUIRED_MESSAGES = (By.CSS_SELECTOR, "span.oxd-input-field-error-message")

    def login(self, username, password):
        self.type(self.USERNAME, username)
        self.type(self.PASSWORD, password)
        self.click(self.SUBMIT)
        return DashboardPage(self.driver)

    def submit_empty(self):
        self.click(self.SUBMIT)
        return self

    def error_message(self):
        return self.text_of(self.ERROR_ALERT)

    def required_messages(self):
        self.find(self.REQUIRED_MESSAGES)              # waits for the first message
        return [e.text for e in self.find_all(self.REQUIRED_MESSAGES)]
```

```python
# src/pages/dashboard_page.py
from selenium.webdriver.common.by import By

from pages.web_base_page import WebBasePage


class DashboardPage(WebBasePage):
    PATH = "/web/index.php/dashboard/index"
    HEADER = (By.CSS_SELECTOR, "h6.oxd-topbar-header-breadcrumb-module")

    def header_text(self):
        return self.text_of(self.HEADER)
```

All the locators above were checked live on OrangeHRM, in December 2026:

| Locator | Element found | Result checked |
|---|---|---|
| `By.NAME, "username"` | the Username field | 1 element |
| `By.NAME, "password"` | the Password field (`type="password"`) | 1 element |
| `button[type='submit']` | the Login button | 1 element, text “Login” |
| `.oxd-alert-content-text` | the error message | “Invalid credentials”, inside a `div` with `role="alert"` |
| `span.oxd-input-field-error-message` | the required-field messages | 2 × “Required” when the empty form is submitted |
| `h6.oxd-topbar-header-breadcrumb-module` | the title of the current section | “Dashboard” after login, “PIM” on the PIM page |

### 9.4 The tests

```python
# tests/ui/test_login.py
import pytest

from pages.login_page import LoginPage


@pytest.mark.ui
def test_valid_login_opens_dashboard(driver):
    dashboard = LoginPage(driver).open().login("Admin", "admin123")
    assert dashboard.header_text() == "Dashboard"
    assert "/dashboard/index" in driver.current_url


@pytest.mark.ui
def test_wrong_password_shows_error(driver):
    page = LoginPage(driver).open()
    page.login("Admin", "wrong_password")
    assert page.error_message() == "Invalid credentials"


@pytest.mark.ui
def test_empty_form_shows_required_messages(driver):
    page = LoginPage(driver).open().submit_empty()
    assert page.required_messages() == ["Required", "Required"]
```

```bash
pip install "selenium>=4.27" "pytest>=8.0"
pytest -m ui -v
```

Run the tests on your computer. The expected result is `3 passed`, usually in 15–30 seconds. The duration depends heavily on the speed of the OrangeHRM demo, which is a public server used by many visitors at the same time.

> 💡 Did you know? The `Admin` / `admin123` credentials are shown on the demo's login page itself and are public. In a real project you **never** write passwords in code. You read them from environment variables (`os.getenv("HRM_PASSWORD")`) or from a CI server *secret*. We will do that in Session 10, in GitHub Actions.

### 9.5 The Page Object logic, run without a browser

So that you can check the logic of the pages anywhere, even in the in-browser compiler, here are the same classes run against a **simulated driver** (*FakeDriver*), as in Session 4. The constants are the real values of `By` (Chapter 2.2), and the simulated driver imitates the behaviour of the OrangeHRM login page that we observed:

```python
CSS, NAME = "css selector", "name"          # the real values of selenium.webdriver.common.by.By


class FakeElement:
    def __init__(self, text="", on_click=None):
        self.text, self.value, self._on_click = text, "", on_click

    def clear(self):
        self.value = ""

    def send_keys(self, text):
        self.value += text

    def click(self):
        if self._on_click:
            self._on_click()


class FakeOrangeHRM:
    """Imitates the login page: right credentials -> Dashboard; wrong -> alert; empty -> Required."""

    def __init__(self):
        self.user, self.pwd = FakeElement(), FakeElement()
        self.elements = {(NAME, "username"): self.user, (NAME, "password"): self.pwd,
                         (CSS, "button[type='submit']"): FakeElement("Login", self._submit)}
        self.messages = {}

    def _submit(self):
        self.messages = {}
        if not self.user.value or not self.pwd.value:
            self.messages[(CSS, "span.oxd-input-field-error-message")] = [
                FakeElement("Required") for f in (self.user, self.pwd) if not f.value]
        elif (self.user.value, self.pwd.value) == ("Admin", "admin123"):
            self.elements[(CSS, "h6.oxd-topbar-header-breadcrumb-module")] = FakeElement("Dashboard")
        else:
            self.elements[(CSS, ".oxd-alert-content-text")] = FakeElement("Invalid credentials")

    def find_element(self, by, value):
        if (by, value) in self.messages:
            return self.messages[(by, value)][0]
        if (by, value) not in self.elements:
            raise LookupError(f"no such element: {value}")
        return self.elements[(by, value)]

    def find_elements(self, by, value):
        return self.messages.get((by, value), [])


class LoginPageModel:
    USERNAME, PASSWORD = (NAME, "username"), (NAME, "password")
    SUBMIT = (CSS, "button[type='submit']")
    ERROR_ALERT = (CSS, ".oxd-alert-content-text")
    REQUIRED = (CSS, "span.oxd-input-field-error-message")
    HEADER = (CSS, "h6.oxd-topbar-header-breadcrumb-module")

    def __init__(self, driver):
        self.driver = driver

    def type(self, locator, text):
        field = self.driver.find_element(*locator)
        field.clear()
        field.send_keys(text)

    def login(self, username, password):
        self.type(self.USERNAME, username)
        self.type(self.PASSWORD, password)
        self.driver.find_element(*self.SUBMIT).click()
        return self

    def text_of(self, locator):
        return self.driver.find_element(*locator).text


def check(name, condition):
    print(f"{name:<40} {'PASS' if condition else 'FAIL'}")


page = LoginPageModel(FakeOrangeHRM()).login("Admin", "admin123")
check("valid login -> Dashboard", page.text_of(page.HEADER) == "Dashboard")

page = LoginPageModel(FakeOrangeHRM()).login("Admin", "wrong_password")
check("wrong password -> Invalid credentials", page.text_of(page.ERROR_ALERT) == "Invalid credentials")

page = LoginPageModel(FakeOrangeHRM()).login("", "")
check("empty form -> 2 x Required",
      [e.text for e in page.driver.find_elements(*page.REQUIRED)] == ["Required", "Required"])
# → valid login -> Dashboard                 PASS
# → wrong password -> Invalid credentials    PASS
# → empty form -> 2 x Required               PASS
```

The simulated driver does not replace the real test. It does not check rendering, speed or the application's JavaScript. It does, however, let you check in a few milliseconds that the **logic** of the pages is right: the order of the steps, the locators used, what each method returns. This is, in miniature, the idea behind unit tests for an automation framework.

#### 🕵️ The Tester's Eye: the demo's shared data

On the dashboard page, while we were checking, the name of the logged-in user appeared as “!@#$% asda” and later as “Lucas Aldebaran”. Other visitors had changed the profile of the Admin account. That is why the tests above check the section title (“Dashboard”) and the URL, which belong to the application, and not the user name, which belongs to the data. On any shared environment (a public demo, a staging server used by the whole team), your assertions must survive other people's data.

::: tip 💡 QualiAdept Analogy: “The restaurant menu”
The customer (the test) orders from the menu: “a soup, a dessert”. They don't walk into the kitchen to look for the pot on the third shelf. The cook (the Page Object) knows where the ingredients are (the locators) and how each dish is cooked (the methods). When the kitchen is reorganised, the menu stays the same, and the customer notices nothing. A test that contains locators is like a customer cooking their own soup in the restaurant's kitchen: it works, but at the first rearrangement of the shelves it is chaos.
:::


#### 🧪 Reflection Exercise

Add a `forgot_password()` method to `LoginPage` that clicks the text “Forgot your password?”. Which locator do you choose? The page you land on has the title “Reset Password”. Write a test that checks this, using a new class, `ResetPasswordPage`.

## Chapter 10: 💻 Practical Coding Challenges (Compiler Challenges)

::: info 🧠 Perspective
An automation framework is, first of all, **Python code**: functions that build locators, classes that model pages, transformations of data read from tables. All of it can be written and tested without a browser. The four challenges below can be solved entirely in the in-browser Python compiler. Each one has starter code, verification tests and a reference solution in the Appendix. Try on your own first.
:::


### 10.1 Challenge 1: the CSS selector generator

Write the function `css_attr(tag, **attrs)`, which builds a CSS selector from a tag and any number of attributes. Rules:

- each attribute becomes `[name='value']`, in the order in which it was given;
- in attribute names, `_` becomes `-` (in Python you cannot write `data-testid=` as an argument, so you write `data_testid=`);
- an apostrophe in the value must be escaped as `\'`, otherwise the selector becomes invalid;
- without attributes, the function returns only the tag.

```python
# Starter code – Challenge 1
def css_attr(tag, **attrs):
    """Builds a CSS selector of the form tag[attribute='value'][...]."""
    pass
```

```python
# Verification tests – Challenge 1
assert css_attr("input", name="username") == "input[name='username']"
assert css_attr("button", type="submit") == "button[type='submit']"
assert css_attr("button", data_testid="login-submit") == "button[data-testid='login-submit']"
assert css_attr("input", placeholder="Type for hints...") == "input[placeholder='Type for hints...']"
assert css_attr("input", type="password", name="password") == "input[type='password'][name='password']"
assert css_attr("a", title="O'Brien") == "a[title='O\\'Brien']"
assert css_attr("div") == "div"
print("Challenge 1: all tests passed")   # → Challenge 1: all tests passed
```

### 10.2 Challenge 2: XPath by text, without broken quotes

XPath 1.0, the version used by browsers, **has no escape character** for quotes. A text that contains an apostrophe (`Don't save`) cannot be placed between apostrophes, and one that contains both kinds of quotes needs the `concat()` function. Write:

- `xpath_literal(text)`: returns the text as a valid XPath literal: between apostrophes if it contains no apostrophe, between double quotes if it contains no double quotes, otherwise as a `concat(...)` of pieces, with the apostrophe placed separately between double quotes;
- `button_by_text(text)`: returns `//button[normalize-space()=LITERAL]`.

```python
# Starter code – Challenge 2
def xpath_literal(text):
    """Turns any text into a valid XPath 1.0 literal."""
    pass


def button_by_text(text):
    """XPath for the button with the given visible text."""
    pass
```

```python
# Verification tests – Challenge 2
assert xpath_literal("Admin") == "'Admin'"
assert xpath_literal("O'Brien") == '"O\'Brien"'
assert xpath_literal('He said "it\'s ok"') == 'concat(\'He said "it\', "\'", \'s ok"\')'
assert button_by_text("Search") == "//button[normalize-space()='Search']"
assert button_by_text("Don't save") == '//button[normalize-space()="Don\'t save"]'
print("Challenge 2: all tests passed")   # → Challenge 2: all tests passed
```

### 10.3 Challenge 3: reading a table correctly

In Chapter 8 you saw that `row.text` returns the visible text of a row, with the cells separated by new lines. The problem: **empty cells disappear** from this text, and the columns “shift”. The correct approach reads each cell separately (`row.find_elements(By.CSS_SELECTOR, ".oxd-table-cell")`) and gets one list of texts per row. Starting from these lists, write:

- `rows_to_dicts(headers, rows)`: turns each row into a dictionary `{header: value}`. Values are stripped of spaces, and empty text becomes `None`. A row with a different number of cells than the headers raises `ValueError`;
- `find_row(records, criteria)`: returns the first dictionary that matches **all** the pairs in `criteria`, or `None`.

```python
# Starter code – Challenge 3
def rows_to_dicts(headers, rows):
    """A list of rows (lists of texts) -> a list of dictionaries."""
    pass


def find_row(records, criteria):
    """The first row that matches all the criteria, otherwise None."""
    pass
```

```python
# Verification tests – Challenge 3
headers = ["Id", "First (& Middle) Name", "Last Name"]
rows = [["0420", "Lucas", "Andrade"], ["0421", " John ", "Tester2806"], ["0422", "John", ""]]
records = rows_to_dicts(headers, rows)
assert records[0] == {"Id": "0420", "First (& Middle) Name": "Lucas", "Last Name": "Andrade"}
assert records[1]["First (& Middle) Name"] == "John"
assert records[2]["Last Name"] is None
assert find_row(records, {"Id": "0421"})["Last Name"] == "Tester2806"
assert find_row(records, {"First (& Middle) Name": "John", "Last Name": None})["Id"] == "0422"
assert find_row(records, {"Id": "9999"}) is None
try:
    rows_to_dicts(headers, [["0423", "Ana"]])
    raise AssertionError("ValueError was expected")
except ValueError:
    pass
print("Challenge 3: all tests passed")   # → Challenge 3: all tests passed
```

### 10.4 Challenge 4: a Page Object for the PIM search

The starter code contains a simulated driver that imitates the PIM filter of OrangeHRM: an “Employee Id” field, the “Search” button and the rows of the table. Complete the `EmployeeSearchPanel` class:

- `search_by_id(emp_id)`: **empties** the field, types the ID and presses Search;
- `result_ids()`: returns the list of IDs shown (the text of the first cell in each row).

Watch the third test: if you forget to empty the field, the second search types on top of the first one.

```python
# Starter code – Challenge 4
CSS, XPATH = "css selector", "xpath"   # the real values of selenium.webdriver.common.by.By
ID_FIELD = ("//label[normalize-space()='Employee Id']/ancestor::div"
            "[contains(concat(' ', normalize-space(@class), ' '), ' oxd-input-group ')]//input")


# --- The simulated driver (do not modify) ---
class FakeElement:
    def __init__(self, text="", on_click=None, children=None):
        self.text, self.value = text, ""
        self._on_click, self._children = on_click, children or []

    def clear(self):
        self.value = ""

    def send_keys(self, text):
        self.value += text

    def click(self):
        if self._on_click:
            self._on_click()

    def find_elements(self, by, value):
        return self._children if (by, value) == (CSS, ".oxd-table-cell") else []


class FakePimDriver:
    EMPLOYEES = [("0420", "Lucas", "Andrade"), ("0421", "John", "Tester2806"), ("0422", "John", "Tester571")]

    def __init__(self):
        self.id_field = FakeElement()
        self.search_button = FakeElement("Search", on_click=self._search)
        self.rows = self._rows(self.EMPLOYEES)

    def _rows(self, employees):
        return [FakeElement(children=[FakeElement(cell) for cell in e]) for e in employees]

    def _search(self):
        wanted = self.id_field.value.strip()
        self.rows = self._rows([e for e in self.EMPLOYEES if not wanted or e[0] == wanted])

    def find_element(self, by, value):
        if (by, value) == (XPATH, ID_FIELD):
            return self.id_field
        if (by, value) == (CSS, "button[type='submit']"):
            return self.search_button
        raise LookupError(f"no such element: {value}")

    def find_elements(self, by, value):
        return self.rows if (by, value) == (CSS, ".oxd-table-card") else []


# --- Your code ---
class EmployeeSearchPanel:
    EMPLOYEE_ID = (XPATH, ID_FIELD)
    SEARCH = (CSS, "button[type='submit']")
    ROWS = (CSS, ".oxd-table-card")
    CELLS = (CSS, ".oxd-table-cell")

    def __init__(self, driver):
        self.driver = driver

    def search_by_id(self, emp_id):
        pass

    def result_ids(self):
        pass
```

```python
# Verification tests – Challenge 4
panel = EmployeeSearchPanel(FakePimDriver())
assert panel.result_ids() == ["0420", "0421", "0422"]
panel.search_by_id("0421")
assert panel.result_ids() == ["0421"]
panel.search_by_id("0420")
assert panel.result_ids() == ["0420"]
panel.search_by_id("9999")
assert panel.result_ids() == []
panel.search_by_id("")
assert len(panel.result_ids()) == 3
print("Challenge 4: all tests passed")   # → Challenge 4: all tests passed
```

#### 🕵️ The Tester's Eye: the simulated driver is test code too

`FakePimDriver` is a **test double**: an object that imitates the behaviour of a real dependency. Your tests are only as good as the double they use. If the simulated driver ignored the empty field, or treated the ID `" 0421 "` differently from OrangeHRM, the tests would pass on behaviour that does not exist in reality. When you build a double, check its behaviour at least once against the real application. That is exactly what we did, live, for every locator in this session.

## Chapter 11: Recap, Conclusions and the Practical Mission 🎯

::: info 🧠 Perspective
You have covered the whole road: from what Selenium is and how a command travels through the W3C protocol, to the first real tests, organised with the Page Object Model. In Session 9 we solve the biggest source of unstable tests in web automation, **synchronisation**: explicit waits, alerts, windows, iframes, dropdowns and automatic screenshots on failure.
:::


### 11.1 Recap

| Concept | What you need to remember |
|---|---|
| Selenium WebDriver | A library for controlling a real browser, based on the W3C WebDriver standard (2018) |
| The architecture | Python → HTTP/JSON request → driver (`chromedriver`) → browser. Every command is a round trip |
| Selenium Manager | Since 4.6 it finds, downloads and caches the right driver. Since 4.11 it can also download the browser |
| Start / stop | `webdriver.Chrome(options)` … `driver.quit()`, inside a *fixture* with `yield` |
| Headless | `--headless=new` + a fixed `--window-size`. The old mode was removed in Chrome 132 |
| The 8 strategies | `ID`, `NAME`, `CLASS_NAME`, `TAG_NAME`, `LINK_TEXT`, `PARTIAL_LINK_TEXT`, `CSS_SELECTOR`, `XPATH` |
| `find_element` / `find_elements` | The first element or an exception / a list, possibly empty |
| CSS | Fast and expressive. `^=`, `$=`, `*=`, `~=`, combinators, `:nth-child`. Cannot search by text |
| Relative XPath | Text (`normalize-space()`), axes (`ancestor::`, `following-sibling::`), filters `[.//x]` |
| XPath traps | `contains(@class)` catches substrings, `//x[2]` ≠ `(//x)[2]`, `text()` vs. `normalize-space()` |
| Robustness | `data-testid` > semantic attributes > text > classes > generated attributes > indexes > absolute XPath |
| Interactions | `click`, `send_keys`, `clear` (careful with Vue/React), `text` vs. `get_property("value")` |
| Exceptions | `NoSuchElement`, `ElementNotInteractable`, `ElementClickIntercepted`, `StaleElementReference` |
| Page Object | The test speaks the user's language. Locators live in a single place |

### 11.2 The practical mission

1. **Set up the project** from Chapter 9.1 on your computer and run the three login tests. Run them once with the browser visible (`HEADLESS=0`) and once headless.
2. **Extend `LoginPage`** with the `forgot_password()` method and create `ResetPasswordPage`. The page title is an `h6` with the text “Reset Password”, and the page has the buttons “Cancel” and “Reset Password”. Write a test that checks the title and a test that checks that the “Cancel” button takes you back to the login page.
3. **Build `PimPage`** with locators for: the “Employee Id” field (using `field_by_label`), the “Search” and “Reset” buttons and the table rows. Write a test that searches for an employee **you created** beforehand through the interface and checks that exactly one row appears.
4. **Audit your locators**: run all of them through the `rate_locator()` function from Chapter 7.3. For every “FRAGILE” result, rewrite the locator or note in the README why you kept it.
5. **Deliverable**: a GitHub repository with the code, a `README.md` with the run instructions and a table of the locators used and their step on the robustness ladder.

> 💡 Did you know? The OrangeHRM demo is reset periodically by the OrangeHRM team, so the employees you create may disappear overnight. For point 3, the ideal test **creates its own data** (through the interface or, better, through the API) before searching. This is the *test data setup* idea from Session 6.

## Bonus Chapter: Three Stories about Browsers Driven by Code 🕰️

::: info 🧠 Perspective
Every tool we use today has a history made of real problems and improvised solutions that became standards. The three stories below explain why Selenium looks the way it does: a project born from a joke, unified through an unexpected alliance and saved, in 2023, by a tool written exactly for the problem that blocked thousands of pipelines in a single week.
:::


### B.1 A joke about mercury (2004)

In 2004, **Jason Huggins**, a programmer at the consulting company ThoughtWorks in Chicago, had a mundane problem: the internal time-and-expenses application had to be retested by hand after every change. He wrote a JavaScript library that ran **inside** the page and pressed the buttons by itself. He called it, simply, *JavaScriptTestRunner*.

The market was dominated at the time by QuickTest Professional, an expensive commercial product from the company **Mercury Interactive**. According to the story told by the community, the idea for the name started from a joke: the new tool could be a “Mercury killer”. Huggins noticed that **selenium** is used as an antidote in mercury poisoning, and the name stuck. The project became open source, and its first form (Selenium Core, then Selenium RC) had a major limitation: because it ran as JavaScript in the page, it ran into the browser's security rules (the *same-origin policy*) and needed an intermediate server to get around them.

**The lesson for the tester:** many big tools were born from the frustration of a single person who refused to repeat the same test by hand for the tenth time. If you do something more than three times, ask yourself whether it can be automated.

![Photo 5 — Liquid mercury](/images/sessions/python-for-testing/photos/py_s8_mercury.jpg)
<span class="image-caption">**Photo 5** — Liquid mercury, poured into a dish. Mercury Interactive, the company whose product dominated automated testing in 2004, unintentionally gave its name to the competitor that would become the industry standard. Source: Bionerd, Wikimedia Commons, licence CC BY 3.0.</span>

### B.2 Two rivals become a standard (2006–2021)

In parallel, **Simon Stewart**, also from ThoughtWorks and later from Google, was building a completely different approach: **WebDriver**. Instead of running JavaScript in the page, WebDriver controlled the browser **from the outside**, through each browser's native mechanisms. It was more stable and did not have Selenium RC's security problems, but it covered fewer browsers.

In 2009, Huggins and Stewart **merged the two projects**: Selenium 2 brought the WebDriver API under the Selenium name. The next step was even more ambitious: turning the protocol into an **open standard**. After years of work in the W3C *Browser Testing and Tools* group, with the participation of the browser vendors, the WebDriver specification became a **W3C Recommendation** on 5 June 2018. Selenium 4, released on 13 October 2021, was the first version built entirely on this standard.

**The lesson for the tester:** standardisation is the reason your test written for Chrome runs, with minimal changes, on Firefox, Edge or Safari too. When you choose a tool, ask yourself what happens to it if its vendor disappears tomorrow. An open standard outlives products.

![Photo 6 — The Stata Center building at MIT, in Cambridge, Massachusetts](/images/sessions/python-for-testing/photos/py_s8_stata.jpg)
<span class="image-caption">**Photo 6** — The Stata Center building at MIT, in Cambridge (Massachusetts). For decades, MIT was one of the hosts of the W3C consortium, the organisation that standardised HTML, CSS, XPath and, in 2018, the WebDriver protocol. Source: Tony Webster, Wikimedia Commons, licence CC BY 2.0.</span>

### B.3 The week Chrome 115 stopped the pipelines (July 2023)

Until the summer of 2023, the drivers for Chrome were published in a single place, `chromedriver.storage.googleapis.com`, and popular libraries such as `webdriver-manager` for Python downloaded them automatically from there. With **Chrome 115**, the Chrome team moved driver distribution to the new **Chrome for Testing** system, with different addresses. The old endpoint stopped at version 114.

The result appeared overnight, together with Chrome's automatic update on computers and CI servers all over the world: thousands of test suites failed at start-up, with errors like `There is no such driver by url .../LATEST_RELEASE_115...`. The identical questions on Stack Overflow in the second half of July 2023 number in the dozens. The teams that were already using **Selenium Manager** (included since Selenium 4.6, with Chrome for Testing support since 4.11) went through the change without noticing anything.

**The lesson for the tester:** your tests depend on much more than your code: on the browser, on the driver, on the servers the driver is downloaded from. Pin the versions you control (`requirements.txt`) and use officially maintained tools for the ones you don't control. And when the whole suite fails on the same morning, without any code change, the first suspect is **the environment**, not the application.

::: tip 💡 QualiAdept Analogy: “The key that changes by itself”
Imagine that the lock on your office door (the browser) changes its shape by itself every month, and every time you have to get a new key cut (the driver). For years, everybody ordered their keys from the same locksmith. One day the locksmith moves without telling all their customers, and half the town is locked out. Selenium Manager is the doorman who always knows where the locksmith has moved and brings you the right key before you reach the door.
:::


## Appendix: Solutions to the Challenges 🔑

::: info 🧠 Perspective
Compare your solution with the reference one. There is no single correct version: if the verification tests pass and you can explain every line, your solution is good. Still, look at the details below, because each one solves a real trap.
:::


### A.1 Solution to Challenge 1

```python
def css_attr(tag, **attrs):
    parts = [tag]
    for name, value in attrs.items():
        name = name.replace("_", "-")
        value = str(value).replace("\\", "\\\\").replace("'", "\\'")
        parts.append(f"[{name}='{value}']")
    return "".join(parts)
```

The order of the attributes is preserved because, since Python 3.7, dictionaries (including `**attrs`) keep their insertion order. The backslash is escaped **before** the apostrophe, otherwise the escaped apostrophes would be broken again.

### A.2 Solution to Challenge 2

```python
def xpath_literal(text):
    if "'" not in text:
        return f"'{text}'"
    if '"' not in text:
        return f'"{text}"'
    parts = text.split("'")
    return "concat(" + ", \"'\", ".join(f"'{p}'" for p in parts) + ")"


def button_by_text(text):
    return f"//button[normalize-space()={xpath_literal(text)}]"
```

The idea for the case with both kinds of quotes: you cut the text at every apostrophe, put each piece between apostrophes and reinsert the apostrophe as a separate literal, between double quotes (`"'"`). `concat()` glues everything back together.

### A.3 Solution to Challenge 3

```python
def rows_to_dicts(headers, rows):
    records = []
    for row in rows:
        if len(row) != len(headers):
            raise ValueError(f"the row has {len(row)} cells, the header has {len(headers)}")
        values = [cell.strip() or None for cell in row]
        records.append(dict(zip(headers, values)))
    return records


def find_row(records, criteria):
    for record in records:
        if all(record.get(key) == value for key, value in criteria.items()):
            return record
    return None
```

The length check is the most important part: without it, `zip()` would silently cut the extra cells or leave columns missing, and the test would compare values from the wrong columns without warning you.

### A.4 Solution to Challenge 4

```python
class EmployeeSearchPanel:
    EMPLOYEE_ID = (XPATH, ID_FIELD)
    SEARCH = (CSS, "button[type='submit']")
    ROWS = (CSS, ".oxd-table-card")
    CELLS = (CSS, ".oxd-table-cell")

    def __init__(self, driver):
        self.driver = driver

    def search_by_id(self, emp_id):
        field = self.driver.find_element(*self.EMPLOYEE_ID)
        field.clear()
        field.send_keys(emp_id)
        self.driver.find_element(*self.SEARCH).click()

    def result_ids(self):
        rows = self.driver.find_elements(*self.ROWS)
        return [row.find_elements(*self.CELLS)[0].text for row in rows]
```

On the real OrangeHRM, the first cell of each row is the selection checkbox, and the ID is in the **second** cell (`[1]`). The simulated driver has only the data columns, which is why we use `[0]` here. This is exactly the kind of difference between a double and reality that we talked about in Chapter 10. In your real `PimPage`, check the index against the application.

<script setup>
const challenge1Initial = `def score_locator(locator: str) -> int:
    # TODO: Return the robustness score:
    # '/html...' -> 10
    # contains 'nth-child' -> 40
    # contains 'data-testid' or starts with '#' -> 100
    # contains 'name=' or 'aria-label=' -> 85
    # starts with '//' -> 70
    # otherwise -> 50
    pass

print(score_locator("[data-testid='login-btn']"))
print(score_locator("/html/body/div[2]/button"))
`

const challenge1TestCases = [
  {
    "name": "data-testid (most resilient)",
    "call": "score_locator(\"[data-testid='login-btn']\")",
    "expected": 100
  },
  {
    "name": "ID selector (#submit)",
    "call": "score_locator('#submit')",
    "expected": 100
  },
  {
    "name": "Attribute name= selector",
    "call": "score_locator(\"input[name='username']\")",
    "expected": 85
  },
  {
    "name": "Relative XPath",
    "call": "score_locator(\"//button[@type='submit']\")",
    "expected": 70
  },
  {
    "name": "Fragile CSS with nth-child",
    "call": "score_locator('ul > li:nth-child(3) > a')",
    "expected": 40
  },
  {
    "name": "Absolute XPath (anti-pattern)",
    "call": "score_locator('/html/body/div[1]/form/button')",
    "expected": 10
  }
]

const challenge1Solution = `def score_locator(locator: str) -> int:
    if locator.startswith("/html"):
        return 10
    if "nth-child" in locator:
        return 40
    if "data-testid" in locator or locator.startswith("#"):
        return 100
    if "name=" in locator or "aria-label=" in locator:
        return 85
    if locator.startswith("//"):
        return 70
    return 50
`

const challenge2Initial = `def find_texts_by_attr(nodes: list[dict], attr_name: str, attr_value: str) -> list[str]:
    # TODO: Return a list of node['text'] where attrs[attr_name] == attr_value
    pass

dom = [
    {"tag": "button", "attrs": {"data-testid": "save"}, "text": "Save"},
    {"tag": "button", "attrs": {"data-testid": "cancel"}, "text": "Cancel"},
]
print(find_texts_by_attr(dom, "data-testid", "save"))
`

const challenge2TestCases = [
  {
    "name": "Find button by data-testid",
    "call": "find_texts_by_attr([{'tag': 'button', 'attrs': {'data-testid': 'save'}, 'text': 'Save'}, {'tag': 'button', 'attrs': {'data-testid': 'cancel'}, 'text': 'Cancel'}], 'data-testid', 'save')",
    "expected": [
      "Save"
    ]
  },
  {
    "name": "Multiple matches by role",
    "call": "find_texts_by_attr([{'tag': 'a', 'attrs': {'role': 'menuitem'}, 'text': 'Admin'}, {'tag': 'a', 'attrs': {'role': 'menuitem'}, 'text': 'PIM'}], 'role', 'menuitem')",
    "expected": [
      "Admin",
      "PIM"
    ]
  },
  {
    "name": "No matches",
    "call": "find_texts_by_attr([{'tag': 'div', 'attrs': {}, 'text': 'Hi'}], 'id', 'missing')",
    "expected": []
  }
]

const challenge2Solution = `def find_texts_by_attr(nodes: list[dict], attr_name: str, attr_value: str) -> list[str]:
    return [
        node["text"]
        for node in nodes
        if node.get("attrs", {}).get(attr_name) == attr_value
    ]
`
</script>

---

## 💻 Hands-On Coding Challenges (Browser Compiler)

Practice **Selenium locator robustness auditing and DOM attribute querying** directly in your browser.

### Challenge 1: Automated Locator Robustness Scorer
**Scenario:** Apply the locator robustness ladder: `data-testid` or `#id` scores **100**, CSS with `name=` or `aria-label=` scores **85**, relative XPath (`//...`) scores **70**, CSS with `nth-child` scores **40**, and absolute XPath (`/html/...`) scores **10**.  
**Requirement:** Implement `score_locator(locator: str) -> int` checking in order: `/html` -> 10, `nth-child` -> 40, `data-testid` or `#` -> 100, `name=` or `aria-label=` -> 85, `//` -> 70, else 50.

<PythonCompiler
  challenge-id="py-s8-c1"
  title="Challenge 1: Automated Locator Robustness Scorer"
  description="Score CSS and XPath locators automatically during QA test code reviews."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Check .startswith('/html') for 10, 'nth-child' in locator for 40, 'data-testid' in locator or locator.startswith('#') for 100, etc."
/>

---

### Challenge 2: Mini DOM Attribute Matcher
**Scenario:** You are given a list of DOM nodes represented as dicts (`{'tag': 'button', 'attrs': {'data-testid': 'save'}, 'text': 'Save'}`).  
**Requirement:** Implement `find_texts_by_attr(nodes, attr_name, attr_value) -> list[str]` returning the text of all nodes where `attrs[attr_name] == attr_value`.

<PythonCompiler
  challenge-id="py-s8-c2"
  title="Challenge 2: Mini DOM Attribute Matcher"
  description="Simulate how WebDriver queries DOM elements by HTML attributes."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="Use a list comprehension: [n['text'] for n in nodes if n.get('attrs', {}).get(attr_name) == attr_value]."
/>
