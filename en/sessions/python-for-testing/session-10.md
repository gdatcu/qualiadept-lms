# Session 10: Selene, the Page Object Model and the Final Framework (Allure + GitHub Actions)

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/python-for-testing/session-10-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="/downloads/python-for-testing/session-10-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download Source Code (ZIP)</a>
  <a href="/downloads/python-for-testing/QA_Python_Framework_Final.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download Final Framework (ZIP)</a>
</div>

::: info 🎯 Learning Objectives
By the end of this session you will be able to:

- explain what problem Selene solves on top of Selenium WebDriver and why its “fluent” syntax makes tests more stable and easier to read;
- write UI tests with `browser.element(...)`, `browser.all(...)`, `should(...)`, `be.*` and `have.*`, without a single `time.sleep()`;
- compare, line by line, the same test written in “plain” Selenium and in Selene, and choose the right tool for a project;
- build the course's final framework on the **Page Object Model** architecture: configuration, pages, reusable components, fixtures and tests;
- generate **Allure** reports with steps, metadata, and a screenshot plus the page HTML attached automatically on failure;
- run the whole suite (unit, API, UI) automatically in **GitHub Actions**, in a Chrome with no visible window (headless), keeping the results and the report as artifacts;
- recognise the security risks of a CI/CD pipeline and know how to protect it;
- publish on GitHub a portfolio project you can show in an interview.
:::

> 💡 Did you know? Every example in this session was checked. The “plain” Python code was run, and the results in the `# → ...` comments are exactly what it printed. Selene, Selenium and Allure code cannot run without a real browser, so it was checked in two ways: (1) every function and condition name was compared with the official documentation of the versions current in December 2026, and (2) the whole framework was run against a simulator of the OrangeHRM application that uses **exactly the selectors verified in the real application**. On the simulator, all 26 tests passed, and all 5 defects introduced on purpose were caught.

---

## Chapter 1: Why Selene? From Selenium to Selenide and Selene 🧪

::: info 🧠 Perspective
In Sessions 8 and 9 we built UI tests with Selenium WebDriver: we chose CSS and XPath selectors, learned why `time.sleep()` is a trap, and wrote explicit waits with `WebDriverWait` and `expected_conditions`. The tests worked, but every step needed a few lines of “scaffolding”: find the element, wait for it, check it, then act. In a suite with hundreds of tests, that scaffolding becomes the main code to maintain. Selene starts from a simple question: *what if every action and every check waited on its own, implicitly, exactly as long as needed?* And if you come from the QA Manual Masterclass, you will recognise the idea straight away: a good test describes **the user's behaviour**, not the browser's mechanics.
:::


### 1.1 The problem: UI tests that fail “out of nowhere”

Every automation tester has lived this scenario: the test passes ten times on the laptop, fails once in CI, then passes again without anyone changing anything. Such a test is called **flaky**. Most flaky UI tests share the same cause: **a synchronisation problem** between the test and the page.

The OrangeHRM page we test is a modern application. After you click “Login”, the browser sends a request to the server, waits for the response, then builds the Dashboard dynamically. A few hundred milliseconds, sometimes a few seconds, pass between the click and the appearance of the “Dashboard” title. If the test looks for the title too early, it does not find it. If it finds it but the text has not been filled in yet, it reads an empty string. If it finds it and the JavaScript framework redraws the page, the old element disappears and Selenium throws `StaleElementReferenceException`.

Selenium gives you every tool to handle these situations, but it leaves you to apply them **by hand, at every step**. That is exactly where Selene comes in.

### 1.2 A family of tools with an unusual history

![Fig. 1 — The Selenium family: from JavaScriptTestRunner to Selene](/images/sessions/python-for-testing/py_s10_en/fig01_selenium_family_timeline.png)
<span class="image-caption">**Fig. 1** — The Selenium family: from JavaScriptTestRunner to Selene:</span>

- **2004, ThoughtWorks, Chicago**: Jason Huggins writes a small JavaScript tool, “JavaScriptTestRunner”, to test an internal time-and-expenses application written, of all things, in Python (Plone). The tool becomes **Selenium Core**.
- **WebDriver (Simon Stewart)**: a different approach that drives the browser “from the outside”, through each browser's native driver. In 2011 the two projects merge into **Selenium 2**.
- **Selenium 4 (2021)**: browser communication follows the **W3C WebDriver** standard we studied in Session 8. Since Selenium 4.6 (late 2022), **Selenium Manager** downloads the right driver for the installed browser automatically.
- **Selenide (Java)**: a library on top of Selenium, created around 2011–2012 by Andrei Solntsev, with the slogan “concise UI tests”: concise tests with automatic waiting.
- **Selene (Python)**: the Python “port” of Selenide, developed by Iakiv Kramarenko (known in the community as *yashaka*). The version we use is **2.0.0rc10**, released in May 2026.

![Photo 1 — Selenium crystals: glassy black and amorphous red](/images/sessions/python-for-testing/photos/py_s10_selenium_element.jpg)
<span class="image-caption">**Photo 1** — Selenium crystals: glassy black (left) and amorphous red (right). Chemical element number 34 gave its name to the most widely used web automation tool in the world. Source: W. Oelen, Wikimedia Commons, licence CC BY-SA 3.0.</span>

> 💡 Did you know? The name “Selenium” started as a joke. The testing tools market was then dominated by a company called **Mercury Interactive**. According to the story told by the people on the project, Jason Huggins remarked in an e-mail that selenium is used as an antidote to mercury poisoning, and the name stuck. Mercury was bought by HP in 2006; Selenium became the industry standard.

![Photo 2 — Liquid mercury poured into a Petri dish](/images/sessions/python-for-testing/photos/py_s10_mercury.jpg)
<span class="image-caption">**Photo 2** — Liquid mercury poured into a Petri dish. The “mercury” Jason Huggins was joking about was a software company, not the metal. Source: Bionerd, Wikimedia Commons, licence CC BY 3.0.</span>

### 1.3 What Selene adds on top of Selenium

Selene does not replace Selenium. It uses it underneath: every Selene click ends up as a Selenium click, and the WebDriver driver controls the browser exactly as in Sessions 8 and 9.

![Fig. 2 — Where Selene sits in a test architecture](/images/sessions/python-for-testing/py_s10_en/fig02_selene_architecture.png)
<span class="image-caption">**Fig. 2** — Where Selene sits in a test architecture:</span>

- **Your test (pytest)** describes the scenario: “open login, fill in, check the title”.
- **Selene** turns each step into a Selenium command and **retries it automatically** until it succeeds or the configured time runs out (`config.timeout`, 4 seconds by default).
- **Selenium WebDriver** sends the command to the driver over the W3C protocol.
- **The driver** (chromedriver, geckodriver, msedgedriver), downloaded automatically by Selenium Manager, controls the browser.
- **For the tester**: when a test fails, Selene tells you exactly *what* it was waiting for and *how long* it waited, not just that an element “was not found”.

The main advantages, in short:

| What Selene does | What it would look like in plain Selenium | Why it matters to a tester |
|---|---|---|
| Waits implicitly on every action and check | `WebDriverWait(...).until(EC...)` at every step | Less code, fewer flaky tests |
| “Lazy” elements, looked up only when used | The element is looked up at once, on `find_element` | You can define elements in a Page Object before the page exists |
| Looks the element up again on every try | `StaleElementReferenceException` after a redraw | Stable tests on React, Vue, Angular apps |
| Readable conditions: `be.visible`, `have.exact_text(...)` | Separate `EC.*` functions and `assert` | The test reads like a specification |
| Detailed error messages, with a screenshot | Generic exceptions | Faster diagnosis in CI |
| Automatic browser management | You create and close the driver yourself | Minimal setup |

### 1.4 Installation and versions

Selene 2 is officially still a “release candidate” (`rc`), even though the community has used it in production for years. That is why pip does not install it by default: you need the `--pre` option or the exact version.

```bash
python -m venv .venv
.venv\Scripts\activate             # Windows (macOS/Linux: source .venv/bin/activate)
pip install "selene==2.0.0rc10" "allure-pytest==2.16.2" pytest
pip show selene selenium           # check which versions were installed
```

| Component | Version used in the course | Note |
|---|---|---|
| Python | 3.10 or newer (3.12 recommended) | Selene 2.0.0rc10 supports Python 3.10–3.14 |
| Selene | 2.0.0rc10 (May 2026) | A *pre-release*: pin it exactly in `requirements.txt` |
| Selenium | 4.43 or newer, but below 5 | Selene rc10 fixed compatibility with Selenium 4.40+ |
| allure-pytest | 2.16.2 (September 2026) | The Allure integration for pytest |
| Browser | Chrome, Firefox or Edge | The driver is downloaded automatically by Selenium Manager |

::: tip 💡 QualiAdept Analogy: “The automatic gearbox”
Selenium is like a car with a manual gearbox: you can do absolutely anything, but you have to press the clutch and change gear at every traffic light. An experienced driver does it without thinking; a beginner stalls right in the middle of the junction. Selene is the automatic gearbox: the engine and the wheels are the same (Selenium and WebDriver), but changing gear, that is waiting, happens on its own, at the right moment. You can concentrate on the road, meaning the test scenario. And if you need fine control, you can always switch to “manual” through `browser.driver`.
:::


#### 🕵️ The Tester's Eye: a *pre-release* dependency in the project

An attentive tester immediately notices the letters `rc` in the version. “Release candidate” means the API can still change slightly between versions. The practical conclusion is not “don't use Selene” but **pin the exact version** (`selene==2.0.0rc10`, not `selene>=2.0.0rc1`). Otherwise an automatic update on a Monday morning can change how the suite behaves without anyone touching the test code. You will see the same principle applied to GitHub actions in Chapter 6.

![Photo 3 — The main hall at Selenium Conference 2013](/images/sessions/python-for-testing/photos/py_s10_seconf_audience.jpg)
<span class="image-caption">**Photo 3** — The main hall at Selenium Conference 2013. The Selenium community meets every year at SeConf, where exactly the topics of this session are discussed: Page Objects, flaky tests, running in CI. Source: Zeljko.filipin, Wikimedia Commons, licence CC BY-SA 3.0.</span>

#### 🧪 Reflection Exercise

Think about the last UI test that failed “for no reason”, on your machine or in a project you followed. Was it a synchronisation problem (the element had not appeared yet), a selector problem (the element had changed) or a real defect in the application? How could you have told the difference **from the test report**, without running it again?

## Chapter 2: Selene in Practice: the Browser, Elements and Conditions 🎯

::: info 🧠 Perspective
In Session 4 we learned that an object has state and behaviour, and in Sessions 5 and 6 we saw how pytest turns simple assertions into clear reports. Selene applies the same ideas to the browser: `browser` is an object with configuration and behaviour, every element is a “lazy” object, and every check is a **condition** that is retried until it becomes true. Once you understand these three pieces, you can read any Selene test.
:::


### 2.1 The first test: logging into OrangeHRM

Our practice application is the public OrangeHRM demo (version 5.9.1 when we checked it), with the user `Admin` and the password `admin123`, shown right on the login page. Here is the whole login scenario:

```python
from selene import browser, be, have

browser.config.base_url = "https://opensource-demo.orangehrmlive.com"
browser.config.timeout = 6

browser.open("/web/index.php/auth/login")
browser.element("[name=username]").should(be.visible).type("Admin")
browser.element("[name=password]").type("admin123").press_enter()
browser.element("h6.oxd-topbar-header-breadcrumb-module").should(have.exact_text("Dashboard"))
print("Logged in")   # → Logged in
```

Read the code out loud and you will notice it sounds almost like a test case in Jira: *I open the login page; the username field is visible, I type “Admin”; in the password field I type “admin123” and press Enter; the title must be exactly “Dashboard”*. There is no `sleep`, no `WebDriverWait`, no driver created by hand. The first `browser.open(...)` starts Chrome automatically.

The selectors are not chosen at random. We checked them directly in the application with DevTools, just as in Session 7:

| Element | Selector | What it contains |
|---|---|---|
| Username field | `[name=username]` | `<input name="username">` |
| Password field | `[name=password]` | `<input name="password" type="password">` |
| Login button | `button[type=submit]` | the text “Login” |
| Error message | `.oxd-alert-content-text` | “Invalid credentials” |
| Field errors | `.oxd-input-field-error-message` | “Required” |
| Module title | `h6.oxd-topbar-header-breadcrumb-module` | “Dashboard”, “PIM”, “Admin”, ... |
| Menu items | `.oxd-main-menu-item` | “Admin”, “PIM”, “Leave”, ... |

### 2.2 Elements are “lazy”

When you write `browser.element("[name=username]")`, Selene **does not look anything up yet**. It only creates a “recipe” for finding the element. The real lookup happens only when you ask the element for something: a click, a text, a check. And, very importantly, the lookup is done **again on every try**.

```python
from selene import browser, have

header = browser.element("h6.oxd-topbar-header-breadcrumb-module")   # nothing is looked up yet

browser.open("/web/index.php/auth/login")
browser.element("[name=username]").type("Admin")
browser.element("[name=password]").type("admin123")
browser.element("button[type=submit]").click()

header.should(have.exact_text("Dashboard"))   # only now is the title looked up, patiently
print("The title appeared")   # → The title appeared
```

We defined the `header` variable **before** the Dashboard page existed, and even before we opened the browser. In plain Selenium, `driver.find_element(...)` would have thrown `NoSuchElementException` immediately. This very property makes the Page Object Model of Chapter 4 possible: we can declare all the elements of a page in its constructor, without caring when the page loads.

### 2.3 Smart waiting: how `should` works

![Fig. 3 — Selene's automatic waiting, step by step](/images/sessions/python-for-testing/py_s10_en/fig03_auto_wait_timeline.png)
<span class="image-caption">**Fig. 3** — Selene's automatic waiting, step by step:</span>

- **Moment 0**: the test clicks “Login”; the page starts to change.
- **The tries**: Selene looks for the title and checks its text repeatedly, at short intervals. If the element is missing or the text is not “Dashboard” yet, it does not stop: it waits a little and tries again.
- **Success**: the first try in which the condition is true ends the wait. The test moves on **immediately**, without wasting time.
- **Failure**: if after `config.timeout` seconds the condition still is not met, Selene raises a `TimeoutException` that describes the element, the condition and the last state it saw, then saves a screenshot and the page source.
- **Comparison**: `time.sleep(5)` **always** waits 5 seconds, even if the page was ready after 0.3 seconds, and can still fail if the page needs 6.

You can change the waiting time at three levels:

```python
from selene import browser, have

browser.config.timeout = 4                        # global: for every wait

browser.open("/web/index.php/auth/login")
browser.element("[name=username]").type("Admin")
browser.element("[name=password]").type("admin123").press_enter()

header = browser.element("h6.oxd-topbar-header-breadcrumb-module")
header.with_(timeout=10).should(have.exact_text("Dashboard"))   # only for this check
print("Done")   # → Done
```

> 💡 Did you know? `with_(timeout=...)` does not modify the original element; it creates a **copy** with a different configuration. It is the same principle of immutable objects we met with strings in Session 1: an operation returns a new object and leaves the original unchanged.

### 2.4 Conditions: `be` and `have`

![Fig. 4 — Anatomy of a Selene check](/images/sessions/python-for-testing/py_s10_en/fig04_selene_anatomy.png)
<span class="image-caption">**Fig. 4** — Anatomy of a Selene check:</span>

- **`browser.element(selector)`**: what we check (a lazy element).
- **`.should(...)`**: how we check: repeatedly, up to `timeout`.
- **`be.*`**: a state of the element (“to be visible”, “to be enabled”).
- **`have.*`**: a property with a value (“to have the exact text...”, “to have the size...”).
- **The chain**: `should` returns the same element, so you can continue with an action: `.should(be.visible).type("Admin")`.

The most used conditions, all checked against the Selene 2.0.0rc10 source code:

| Condition | Applies to | What it checks |
|---|---|---|
| `be.visible` / `be.hidden` | element | the element is (or is not) displayed |
| `be.enabled` / `be.disabled` | element | the element can be interacted with |
| `be.blank` | element | the field is empty (no text and no value) |
| `be.present_in_dom` | element | the element exists in the DOM, even if hidden |
| `have.exact_text("...")` | element | the text is exactly the given one |
| `have.text("...")` | element | the text **contains** the given fragment |
| `have.value("...")` | element | the value of an `<input>` field |
| `have.attribute("href").value("...")` | element | the value of an attribute |
| `have.css_class("...")` | element | the element has the given CSS class |
| `have.size(n)` | collection | the collection has exactly `n` elements |
| `have.size_greater_than(n)` | collection | it has more than `n` elements |
| `have.exact_texts("a", "b")` | collection | the exact texts, in order |
| `have.url_containing("...")` | browser | the current URL contains the fragment |
| `have.title("...")` | browser | the title of the page (tab) |

Negation is written with `.not_`: `browser.element(".oxd-alert").should(be.visible.not_)`.

#### 🕵️ The Tester's Eye: `have.text` vs. `have.exact_text`

`have.text("Dash")` passes for “Dashboard”, for “Dashboard (old)” and for “Dash”. It is a **containment** check, just like Python's `in` operator. For titles, error messages and labels, use `have.exact_text`. An assertion that is too permissive is a test that cannot fail, and a test that cannot fail tests nothing. We saw this in Session 5 with mutation testing: a weak assertion lets the “mutants” survive.

### 2.5 Collections: `browser.all`

Many checks are about **lists** of elements: the rows of a table, the options of a menu, the error messages. For those we use `browser.all(selector)`, which returns a collection, just as lazy as elements.

```python
from selene import browser, be, have

menu = browser.all(".oxd-main-menu-item")
menu.should(have.size_greater_than(5))
menu.element_by(have.exact_text("PIM")).click()

browser.element("h6.oxd-topbar-header-breadcrumb-module").should(have.exact_text("PIM"))
browser.all(".oxd-table-card").first.should(be.visible)
print("The employee list is displayed")   # → The employee list is displayed
```

![Fig. 5 — Filtering a collection with element_by](/images/sessions/python-for-testing/py_s10_en/fig05_collection_filter.png)
<span class="image-caption">**Fig. 5** — Filtering a collection with element_by:</span>

- **`browser.all(".oxd-main-menu-item")`**: all 12 modules of the side menu.
- **`.element_by(have.exact_text("PIM"))`**: the first element of the collection that meets the condition.
- **The advantage over XPath**: instead of one long selector such as `//a[contains(@class,'oxd-main-menu-item')][normalize-space()='PIM']`, you write two simple steps. If the test fails, the message tells you exactly which step did not succeed: “there is no collection” or “the collection exists, but no element has the text PIM”.
- **`.first`**: the first element, handy for “the table has at least one row”.

### 2.6 Configuring the browser

All the settings live in a single object, `browser.config`. In the final framework we read them from environment variables, so the same tests run locally, with a window, and in CI, without one.

```python
from selene import browser
from selenium import webdriver

options = webdriver.ChromeOptions()
options.add_argument("--headless=new")           # no window, as in CI
options.add_argument("--window-size=1440,900")

browser.config.driver_options = options
browser.config.base_url = "https://opensource-demo.orangehrmlive.com"
browser.config.timeout = 8
browser.config.save_screenshot_on_failure = True  # default: True
print(options.arguments)   # → ['--headless=new', '--window-size=1440,900']
```

| `browser.config` option | Default | What it is for |
|---|---|---|
| `base_url` | `""` | the prefix for `browser.open("/path")` |
| `timeout` | 4 seconds | the maximum time of every wait |
| `driver_options` | `None` | Selenium options: browser, headless, window size |
| `driver_remote_url` | `None` | running on Selenium Grid or in the cloud |
| `window_width`, `window_height` | `None` | the window size on `browser.open` |
| `save_screenshot_on_failure` | `True` | saves a screenshot on failure |
| `save_page_source_on_failure` | `True` | saves the page HTML on failure |
| `reports_folder` | `~/.selene/screenshots/...` | where the screenshots are saved |
| `hold_driver_at_exit` | `False` | leaves the browser open after the test (useful when debugging) |

::: tip 💡 QualiAdept Analogy: “The waiter who doesn't rush you”
A good waiter does not come to the table every three seconds to ask whether you have chosen, but does not disappear for an hour either. He walks past the table now and then and comes over exactly when you close the menu. If after a reasonable time you still have not decided, he politely asks whether you need help. `should()` is that waiter: it checks discreetly, at short intervals, reacts the moment you are ready, and after `timeout` tells you clearly what did not happen. `time.sleep(5)` is the waiter who stands motionless next to the table for exactly five seconds, whether you chose after one or after ten.
:::


#### 🧪 Reflection Exercise

On the PIM page, the table loads after the “PIM” title appears. Write (on paper or in your editor) two checks: one that confirms the table has **at least one row** and one that confirms **no** error message (`.oxd-toast--error`) is displayed. Which `be`/`have` conditions did you use? What would happen if you checked the exact number of rows, on a demo environment where other users add employees every day?

## Chapter 3: Selenium vs. Selene: the Same Test, Two Styles ⚖️

::: info 🧠 Perspective
A fair comparison uses the same scenario, the same data and the same application. In this chapter we write the login test from Chapter 2 twice: once with plain Selenium WebDriver, exactly in the style of Session 9, and once with Selene. The goal is not to crown a winner, but to see concretely what each tool does for you and what it leaves to you. A good tester chooses tools by context, not by fashion.
:::


### 3.1 The test in plain Selenium

```python
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

BASE = "https://opensource-demo.orangehrmlive.com"

driver = webdriver.Chrome()                      # Selenium Manager downloads chromedriver by itself
wait = WebDriverWait(driver, 10)
try:
    driver.get(BASE + "/web/index.php/auth/login")
    wait.until(EC.visibility_of_element_located((By.NAME, "username"))).send_keys("Admin")
    driver.find_element(By.NAME, "password").send_keys("admin123")
    driver.find_element(By.CSS_SELECTOR, "button[type=submit]").click()
    wait.until(EC.url_contains("/dashboard"))
    header = wait.until(EC.visibility_of_element_located(
        (By.CSS_SELECTOR, "h6.oxd-topbar-header-breadcrumb-module")))
    assert header.text == "Dashboard", f"Unexpected title: {header.text!r}"
finally:
    driver.quit()
```

The code is correct and, for Selenium, even elegant. But notice how many decisions the author had to make: where to wait and where not to (the `password` field has no `wait`, because “it appears together with username”), which `EC` condition fits each step, how to close the browser in case of an error too (`try/finally`). There is also a hidden trap: `header.text` is read **only once**, as soon as the element becomes visible. If the application shows the title empty and fills it in 200 milliseconds later, the assertion fails even though the application works correctly.

### 3.2 The same test in Selene

```python
from selene import browser, be, have

browser.config.base_url = "https://opensource-demo.orangehrmlive.com"

browser.open("/web/index.php/auth/login")
browser.element("[name=username]").should(be.visible).type("Admin")
browser.element("[name=password]").type("admin123")
browser.element("button[type=submit]").click()
browser.should(have.url_containing("/dashboard"))
browser.element("h6.oxd-topbar-header-breadcrumb-module").should(have.exact_text("Dashboard"))
print("The same scenario, Selene style")   # → The same scenario, Selene style
```

![Fig. 6 — The same scenario, in both styles](/images/sessions/python-for-testing/py_s10_en/fig06_selenium_vs_selene.png)
<span class="image-caption">**Fig. 6** — The same scenario, in both styles:</span>

- **Lines of code**: about half, for exactly the same coverage. The chart counts the effective lines of the two examples above, without imports and blank lines.
- **Explicit waits**: in Selenium, 3 hand-written `wait.until(...)` calls; in Selene, none written by hand, yet **every** step waits implicitly.
- **The read-once trap** disappears: `have.exact_text` re-checks the text up to `timeout`.
- **Closing the browser** is handled automatically (when the process exits) or by the fixture in Chapter 4.

### 3.3 The Selenium → Selene translation dictionary

| Selenium WebDriver | Selene | Note |
|---|---|---|
| `driver = webdriver.Chrome()` | automatic, on the first `browser.open()` | or `browser.config.driver_options = ...` |
| `driver.get(BASE + "/login")` | `browser.open("/login")` | with `config.base_url` |
| `driver.find_element(By.CSS_SELECTOR, "x")` | `browser.element("x")` | lazy; XPath detected automatically |
| `driver.find_elements(...)` | `browser.all("x")` | lazy collection |
| `WebDriverWait(driver, 10).until(EC.visibility_of_element_located(...))` | `.should(be.visible)` | implicit on every action |
| `element.send_keys("text")` | `.type("text")` / `.set_value("text")` | `set_value` clears the field first |
| `element.text == "x"` | `.should(have.exact_text("x"))` | with retrying |
| `EC.url_contains("x")` | `browser.should(have.url_containing("x"))` | |
| `len(driver.find_elements(...)) == 3` | `browser.all("x").should(have.size(3))` | |
| `driver.quit()` | `browser.quit()` | or automatic |
| the `driver` object | `browser.driver` | for any Selenium API |

### 3.4 Error messages: where you save the most time

When a check fails, Selene reports **which element**, **which condition**, **how long it waited** and **what it actually found**, then saves the screenshot and the page source. A typical message looks roughly like this (the exact format differs slightly between versions):

```text
selene.core.exceptions.TimeoutException: Message:

Timed out after 4s, while waiting for:
browser.element(('css selector', '.oxd-alert-content-text')).has exact text 'Invalid login'

Reason: ConditionMismatch: actual text: Invalid credentials
Screenshot: file:///home/runner/.selene/screenshots/1733313123456/1733313123456.png
PageSource: file:///home/runner/.selene/screenshots/1733313123456/1733313123456.html
```

From these lines alone you know the page showed an error message, but a **different** one from the expected message. It is not a synchronisation problem, but either a defect or a changed requirement. By comparison, plain Selenium would have reported an `AssertionError` or a `TimeoutException` without context, and you would have had to run the test again with your eyes on the screen.

### 3.5 When to stay with Selenium after all

Selene is not the right choice for every project. A few situations where it is worth staying with plain Selenium, or combining the two:

- **Polyglot teams**: if the rest of the company writes tests in Java or C#, some teams prefer the same Selenium API in every language, to share knowledge.
- **Fine control of the protocol**: network interception through BiDi, performance profiling, browser-specific commands. You can always use them through `browser.driver`, without giving up Selene.
- **Strict dependency rules**: some organisations do not accept *pre-release* libraries in regulated projects. Then a thin layer of your own on top of Selenium (with a `wait_until` function, as in Challenge 1 of Chapter 7) is a good compromise.

```python
from selene import browser

driver = browser.driver                  # the Selenium WebDriver object underneath Selene
png = driver.get_screenshot_as_png()     # every Selenium method remains available
print(png[:4] == b"\x89PNG")             # → True
```

::: tip 💡 QualiAdept Analogy: “Grandma's recipe and the food processor”
Grandma's recipe (Selenium) tells you every gesture: “beat the egg whites to stiff peaks, add the sugar gradually, check the consistency with your finger”. The food processor (Selene) has a “meringue” programme: it starts, checks the consistency by itself and stops at the right moment. The ingredients and the chemistry are the same. A good pastry chef knows to use the processor 95% of the time, but remembers the recipe when the processor does not have the programme he needs.
:::


#### 🕵️ The Tester's Eye: always check the effect, not just the action

Both versions check two things after the click: the **URL** (`/dashboard`) and the **title** (“Dashboard”). One indicator is not enough. The URL can change before the page is usable. The title can appear on an error page with the same header too. Combining two independent indicators is a technique from manual testing that we discussed with exit criteria in Session 2 of the QA Manual course: pieces of evidence confirm each other.

#### 🧪 Reflection Exercise

Rewrite in Selene style, on paper, the “invalid login” test from Session 9: user `Admin`, a wrong password, checking the “Invalid credentials” message. How many lines did you save? What check would you add to make sure the user stayed on the login page and did not reach the Dashboard?

## Chapter 4: The Final Framework: the Page Object Model 🏗️

::: info 🧠 Perspective
In Session 4 we built the `BasePage` class and a login page “on paper”, with a simulated browser, to learn inheritance and composition. In Sessions 5–7 we added pytest, fixtures, parametrisation and API testing. In Sessions 8–9 we touched the real browser. Now we bring all the pieces together in a single project, organised the way the industry does it. This is the project you will publish on GitHub and show in an interview, so every structural decision matters.
:::


### 4.1 Why the Page Object Model

Imagine 80 UI tests that use the selector `[name=username]`. The front-end team renames the field to `[name=login]`. Without structure, you change 80 files. With the **Page Object Model (POM)**, you change **a single line**, in the `LoginPage` class.

The basic rule of POM is a clear separation of responsibilities:

- **Tests** say **what** we check, in the language of the business: “a valid user reaches the Dashboard”.
- **Pages** say **how** it is done, in the language of the interface: which selectors, which fields, which buttons.
- **Components** are pieces of interface repeated on several pages: the top bar, the side menu, a table, a dialog.
- **Configuration** and **data** live apart from the code, so the same tests run on different environments.

![Fig. 7 — The layers of the final framework](/images/sessions/python-for-testing/py_s10_en/fig07_pom_layers.png)
<span class="image-caption">**Fig. 7** — The layers of the final framework:</span>

- **Tests** (`tests/ui`, `tests/api`, `tests/unit`): short scenarios, no selectors, no `sleep`.
- **Fixtures** (`conftest.py`): prepare the browser, the settings and the data; clean up at the end.
- **Page Objects** (`src/pages`): one class per page; action methods (`login_as`) and check methods (`should_show_error`).
- **Components** (`src/pages/components`): `TopBar` and `SideMenu`, used by every page after login.
- **Selene + Selenium**: the only layer that “talks” to the browser.
- **Configuration and data** (`src/config.py`, `data/`): URL, users, timeouts, test cases.

![Photo 4 — The session schedule board at Selenium Conference 2013](/images/sessions/python-for-testing/photos/py_s10_seconf_pageobjects.jpg)
<span class="image-caption">**Photo 4** — The session schedule board at Selenium Conference 2013. Among the titles are “Improve Your Page Objects” and “A highly configurable Page Object generator”: for more than a decade, the Page Object Model has been one of the central topics of the automation community. Source: Zeljko.filipin, Wikimedia Commons, licence CC BY-SA 3.0.</span>

### 4.2 The project layout

![Fig. 8 — The portfolio repository layout](/images/sessions/python-for-testing/py_s10_en/fig08_repo_tree.png)
<span class="image-caption">**Fig. 8** — The portfolio repository layout:</span>

- **`src/`** holds all the reusable code. `pytest.ini` adds it to the import path automatically (`pythonpath = src`), so the tests simply write `from pages.login_page import LoginPage`.
- **`src/qa_utils/`** (Sessions 1–3), **`src/api/`** (Session 7) and **`src/pages/`** (Sessions 4 and 8–10) are built over the course and brought together in the final archive.
- **`tests/`** is split by level: `unit`, `api`, `ui`. That way you can run each level on its own: `pytest -m unit`, `pytest -m ui`.
- **`.github/workflows/tests.yml`** is the CI pipeline from Chapter 6.
- **`allure-results/`** and **`allure-report/`** are generated at run time and are **not** committed to Git (see `.gitignore`).

The project configuration files:

`requirements.txt`

```text
# Versions checked in December 2026 (see README)
pytest>=8.3,<10
requests>=2.32
jsonschema>=4.23
selenium>=4.43,<5
selene==2.0.0rc10
allure-pytest==2.16.2
```
`pytest.ini`

```ini
[pytest]
pythonpath = src
testpaths = tests
addopts = -ra --strict-markers
markers =
    unit: fast unit tests, no browser and no network
    api: API tests (Simple Books API)
    ui: browser UI tests (OrangeHRM)
    smoke: the minimal set, run on every commit
```
The `--strict-markers` option turns a typo (`@pytest.mark.smoek`) into an immediate error instead of a marker silently ignored. We saw in Session 5 why that matters: a “wrongly marked” test never runs in the smoke set, and nobody notices.

### 4.3 Configuration: a single source of truth

`src/config.py`

```python
"""Framework configuration, read from environment variables.

The defaults target the public OrangeHRM demo, so the tests run out of the box.
In CI, the same values come from the repository secrets.
"""
from __future__ import annotations

import os
from dataclasses import dataclass

TRUE_VALUES = {"1", "true", "yes", "on", "da"}


def as_bool(value: str | None, default: bool) -> bool:
    """Turns the text of an environment variable into a bool."""
    if value is None or value.strip() == "":
        return default
    return value.strip().lower() in TRUE_VALUES


@dataclass(frozen=True)
class Settings:
    base_url: str = "https://opensource-demo.orangehrmlive.com"
    username: str = "Admin"
    password: str = "admin123"
    headless: bool = True
    timeout: float = 8.0
    window_width: int = 1440
    window_height: int = 900

    @classmethod
    def from_env(cls, env: dict | None = None) -> Settings:
        env = os.environ if env is None else env
        return cls(
            base_url=env.get("HRM_BASE_URL", cls.base_url).rstrip("/"),
            username=env.get("HRM_USER", cls.username),
            password=env.get("HRM_PASS", cls.password),
            headless=as_bool(env.get("HEADLESS"), True),
            timeout=float(env.get("UI_TIMEOUT", cls.timeout)),
        )
```
A few important decisions:

- **`@dataclass(frozen=True)`**: the settings cannot be changed by accident during the run (Session 4).
- **Defaults for the demo**: anyone who clones the project can run the tests immediately, with no setup.
- **`from_env(env)` optionally takes a dictionary**: we can unit-test it without touching the real environment variables. The unit tests in `tests/unit/test_framework_units.py` do exactly that.
- **`rstrip("/")`**: an `HRM_BASE_URL` written with a trailing “/” will not produce URLs such as `...com//web/index.php`.

### 4.4 The base page and the login page

`src/pages/base_page.py`

```python
"""The base class for every OrangeHRM page."""
from __future__ import annotations

import allure
from selene import browser, have


class BasePage:
    URL = "/"

    def open(self):
        with allure.step(f"Open page {self.URL}"):
            browser.open(self.URL)
        return self

    def should_have_url(self, fragment: str):
        browser.should(have.url_containing(fragment))
        return self
```
`src/pages/login_page.py`

```python
"""The OrangeHRM login page."""
from __future__ import annotations

import allure
from selene import browser, be, have

from pages.base_page import BasePage
from pages.dashboard_page import DashboardPage


class LoginPage(BasePage):
    URL = "/web/index.php/auth/login"

    def __init__(self):
        self.username = browser.element("[name=username]")
        self.password = browser.element("[name=password]")
        self.submit = browser.element("button[type=submit]")
        self.error = browser.element(".oxd-alert-content-text")
        self.field_errors = browser.all(".oxd-input-field-error-message")

    def should_be_opened(self):
        self.should_have_url("/auth/login")
        self.username.should(be.visible)
        return self

    @allure.step("Log in as {username}")
    def login_as(self, username: str, password: str) -> DashboardPage:
        self._submit_credentials(username, password)
        return DashboardPage().should_be_opened()

    @allure.step("Try to log in with: {username!r}")
    def login_expecting_error(self, username: str, password: str) -> LoginPage:
        self._submit_credentials(username, password)
        return self

    def _submit_credentials(self, username: str, password: str) -> None:
        self.username.should(be.visible).set_value(username)
        self.password.set_value(password)
        self.submit.click()

    @allure.step("Check the error message: {message}")
    def should_show_error(self, message: str = "Invalid credentials"):
        self.error.should(have.exact_text(message))
        return self

    def should_show_required_errors(self, count: int = 2):
        self.field_errors.should(have.exact_texts(*["Required"] * count))
        return self
```
Notice the pattern of the methods:

- **Action methods return a page**. `login_as` returns a `DashboardPage`, and `login_expecting_error` returns a `LoginPage` again. That way the test can “chain” the steps (*fluent* style) and, more importantly, **the returned type documents the expected outcome**.
- **`login_as` checks by itself that it reached the Dashboard** (`should_be_opened()`). If login fails, the test fails exactly at the login step, with a clear message, not three steps later on a missing Dashboard element.
- **`set_value` rather than `type`**: `type` appends text to what is already in the field, while `set_value` clears the field first. For forms, you almost always want `set_value`.
- **`@allure.step`**: every method appears as a step in the Allure report. `{username}` is replaced automatically with the value of the argument.
- **Check methods start with `should_`**. Pages may contain *page-specific* checks (“the error message is...”); business decisions (“this user is allowed”) stay in the tests.

### 4.5 Components: the top bar and the side menu

`src/pages/components/top_bar.py`

```python
"""The top bar: the module title and the user menu."""
from __future__ import annotations

import allure
from selene import browser, have


class TopBar:
    def __init__(self):
        self.header = browser.element("h6.oxd-topbar-header-breadcrumb-module")
        self.user_menu = browser.element(".oxd-userdropdown-tab")
        self.logout_link = browser.element("a[href$='/auth/logout']")

    @allure.step("Check the module title: {title}")
    def should_show_module(self, title: str):
        self.header.should(have.exact_text(title))
        return self

    @allure.step("Log out")
    def logout(self):
        from pages.login_page import LoginPage  # local import: avoids a circular import

        self.user_menu.click()
        self.logout_link.click()
        return LoginPage()
```
`src/pages/components/side_menu.py`

```python
"""The side menu with the application modules."""
from __future__ import annotations

import allure
from selene import browser, be, have


class SideMenu:
    def __init__(self):
        self.items = browser.all(".oxd-main-menu-item")

    @allure.step("Go to the {module} module")
    def open_module(self, module: str):
        self.items.element_by(have.exact_text(module)).click()
        return self

    def should_have_modules(self, *modules: str):
        self.items.should(have.size_greater_than_or_equal(len(modules)))
        for module in modules:
            self.items.element_by(have.exact_text(module)).should(be.visible)
        return self
```
The top bar and the menu appear on **every** page after login. If we had copied them into every Page Object, we would have broken the DRY principle (*Don't Repeat Yourself*). Through **composition** (Session 4), `DashboardPage` and `PimPage` *have* a top bar instead of *being* a top bar.

Importing `LoginPage` inside the `logout` method is not carelessness. `login_page.py` imports `dashboard_page.py`, which imports `top_bar.py`. If `top_bar.py` in turn imported `login_page.py` at the top, we would have a **circular import**. The local import delays loading until the moment of the call, when all the modules already exist.

### 4.6 The Dashboard and the employee list (PIM)

`src/pages/dashboard_page.py`

```python
"""The Dashboard page, the first page after logging in."""
from __future__ import annotations

from pages.base_page import BasePage
from pages.components.side_menu import SideMenu
from pages.components.top_bar import TopBar
from pages.pim_page import PimPage


class DashboardPage(BasePage):
    URL = "/web/index.php/dashboard/index"

    def __init__(self):
        self.top_bar = TopBar()
        self.menu = SideMenu()

    def should_be_opened(self):
        self.should_have_url("/dashboard")
        self.top_bar.should_show_module("Dashboard")
        return self

    def go_to_pim(self) -> PimPage:
        self.menu.open_module("PIM")
        return PimPage().should_be_opened()
```
`src/pages/pim_page.py`

```python
"""The employee list in the PIM module."""
from __future__ import annotations

import re

import allure
from selene import browser, be, have

from pages.base_page import BasePage
from pages.components.top_bar import TopBar

RECORDS = re.compile(r"\((\d+)\) Records? Found")
PAGE_SIZE = 50  # OrangeHRM shows at most 50 rows per page


def parse_records(label: str) -> int:
    """'(8) Records Found' -> 8, 'No Records Found' -> 0."""
    if "No Records" in label:
        return 0
    match = RECORDS.search(label)
    if match is None:
        raise AssertionError(f"Unexpected label format: {label!r}")
    return int(match.group(1))


class PimPage(BasePage):
    URL = "/web/index.php/pim/viewEmployeeList"

    def __init__(self):
        self.top_bar = TopBar()
        self.rows = browser.all(".oxd-table-card")
        self.records_label = browser.element("//span[contains(normalize-space(.), 'Record')]")

    def should_be_opened(self):
        self.should_have_url("/pim/")
        self.top_bar.should_show_module("PIM")
        return self

    def records_found(self) -> int:
        label = self.records_label.should(be.visible).locate().text
        return parse_records(label)

    @allure.step("Check the table has as many rows as the label says")
    def should_list_as_many_rows_as_records(self):
        expected = min(self.records_found(), PAGE_SIZE)
        self.rows.should(have.size(expected))
        return self
```
![Fig. 9 — Navigating between Page Objects](/images/sessions/python-for-testing/py_s10_en/fig09_page_flow.png)
<span class="image-caption">**Fig. 9** — Navigating between Page Objects:</span>

- **The arrows** are methods: `login_as()` goes from `LoginPage` to `DashboardPage`, `go_to_pim()` goes to `PimPage`, `top_bar.logout()` brings you back to `LoginPage`.
- **Every page checks itself** on arrival (`should_be_opened()`): URL plus title.
- **The red loop**: `login_expecting_error()` stays on `LoginPage`, because for invalid data that is the correct behaviour.
- **For the tester**: the diagram is in fact a **state transition diagram**, exactly the technique from Session 5 of the QA Manual course. Every arrow can become a test case.

The `parse_records` function is kept outside the class on purpose: it is pure logic, with no browser, so we can unit-test it in milliseconds for every format of the label (“(8) Records Found”, “(1) Record Found”, “No Records Found”). That is the `test_parse_records` test in the suite.

### 4.7 Fixtures and tests

`conftest.py`

```python
"""Fixtures and hooks shared by the whole suite."""
from __future__ import annotations

import platform
from pathlib import Path

import allure
import pytest
from selene import browser
from selenium import webdriver

from config import Settings


@pytest.fixture(scope="session")
def settings() -> Settings:
    return Settings.from_env()


@pytest.fixture
def app(settings: Settings):
    """Sets up the Selene browser for one UI test and closes it at the end."""
    options = webdriver.ChromeOptions()
    if settings.headless:
        options.add_argument("--headless=new")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")

    browser.config.driver_options = options
    browser.config.base_url = settings.base_url
    browser.config.timeout = settings.timeout
    browser.config.window_width = settings.window_width
    browser.config.window_height = settings.window_height
    yield browser
    browser.quit()


@pytest.hookimpl(hookwrapper=True)
def pytest_runtest_makereport(item, call):
    """When a UI test fails, attach the screenshot and the page HTML to Allure."""
    outcome = yield
    report = outcome.get_result()
    if report.when == "call" and report.failed and "app" in item.fixturenames:
        driver = browser.driver
        allure.attach(driver.get_screenshot_as_png(), name="screenshot",
                      attachment_type=allure.attachment_type.PNG)
        allure.attach(driver.page_source, name="page-source",
                      attachment_type=allure.attachment_type.HTML)
        allure.attach(driver.current_url, name="url",
                      attachment_type=allure.attachment_type.TEXT)


def allure_environment(**values) -> str:
    """The content of environment.properties, shown on the report's first page."""
    return "".join(f"{key}={value}\n" for key, value in values.items())


def pytest_sessionfinish(session):
    """At the end of the run, write the test environment into the Allure folder (if requested)."""
    results_dir = session.config.getoption("--alluredir", default=None)
    if not results_dir:
        return
    path = Path(results_dir)
    path.mkdir(parents=True, exist_ok=True)
    s = Settings.from_env()
    (path / "environment.properties").write_text(allure_environment(
        Base_URL=s.base_url,
        Browser="Chrome (headless)" if s.headless else "Chrome",
        Python=platform.python_version(),
    ), encoding="utf-8")
```
The `app` fixture is the only place in the project that knows we use Chrome. If tomorrow we move to Firefox or to a cloud Selenium Grid, we change only this. The `pytest_runtest_makereport` hook runs after every test: if a UI test failed, it attaches the screenshot, the page HTML and the current URL to the Allure report. We talk about Allure at length in Chapter 5.

The test data lives in a JSON file, as in Session 3:

`data/invalid_logins.json`

```json
[
  {"id": "wrong-password", "username": "Admin", "password": "wrong-password-123"},
  {"id": "unknown-user", "username": "qa-unknown-user", "password": "admin123"},
  {"id": "username-case", "username": "ADMIN-X", "password": "admin123"}
]
```
`tests/ui/test_login.py`

```python
"""UI tests for logging in."""
import json
from pathlib import Path

import allure
import pytest

from pages.login_page import LoginPage

pytestmark = pytest.mark.ui
INVALID = json.loads((Path(__file__).parents[2] / "data" / "invalid_logins.json").read_text(encoding="utf-8"))


@allure.epic("OrangeHRM")
@allure.feature("Login")
class TestLogin:

    @pytest.mark.smoke
    @allure.title("A valid login opens the Dashboard")
    @allure.severity(allure.severity_level.BLOCKER)
    def test_valid_login_opens_dashboard(self, app, settings):
        LoginPage().open().login_as(settings.username, settings.password)

    @allure.title("Invalid credentials: {case[id]}")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.parametrize("case", INVALID, ids=[c["id"] for c in INVALID])
    def test_invalid_credentials_show_error(self, app, case):
        (LoginPage().open()
            .login_expecting_error(case["username"], case["password"])
            .should_show_error("Invalid credentials"))

    @allure.title("Empty form: both fields are required")
    def test_empty_form_shows_required(self, app):
        LoginPage().open().login_expecting_error("", "").should_show_required_errors(2)

    @allure.title("Logging out returns to the login page")
    def test_logout_returns_to_login(self, app, settings):
        dashboard = LoginPage().open().login_as(settings.username, settings.password)
        dashboard.top_bar.logout().should_be_opened()
```
`tests/ui/test_navigation.py`

```python
"""UI tests for the side menu."""
import allure
import pytest

from pages.login_page import LoginPage

pytestmark = pytest.mark.ui


@pytest.fixture
def dashboard(app, settings):
    """Every navigation test starts logged in, on the Dashboard."""
    return LoginPage().open().login_as(settings.username, settings.password)


@allure.feature("Navigation")
def test_side_menu_shows_main_modules(dashboard):
    dashboard.menu.should_have_modules("Admin", "PIM", "Leave", "Time", "Recruitment")


@allure.feature("Navigation")
@pytest.mark.parametrize("module", ["Admin", "PIM", "Leave", "Directory"])
def test_each_module_opens_with_its_title(dashboard, module):
    dashboard.menu.open_module(module)
    dashboard.top_bar.should_show_module(module)
```
`tests/ui/test_pim.py`

```python
"""UI tests for the employee list (PIM)."""
import allure
import pytest

from pages.login_page import LoginPage

pytestmark = pytest.mark.ui


@allure.feature("PIM")
@allure.title("The 'Records Found' label matches the table rows")
def test_records_label_matches_table_rows(app, settings):
    pim = LoginPage().open().login_as(settings.username, settings.password).go_to_pim()
    pim.should_list_as_many_rows_as_records()
```
And the framework's unit tests, which run with no browser and no network:

`tests/unit/test_framework_units.py`

```python
"""Unit tests for the framework parts that need no browser."""
import pytest

from config import Settings, as_bool
from pages.pim_page import parse_records

pytestmark = pytest.mark.unit


@pytest.mark.parametrize("text, default, expected", [
    (None, True, True), ("", False, False), ("true", False, True), ("DA", False, True),
    ("0", True, False), ("no", True, False), ("  Yes ", False, True),
])
def test_as_bool(text, default, expected):
    assert as_bool(text, default) is expected


def test_settings_defaults_target_the_public_demo():
    s = Settings.from_env({})
    assert s.base_url == "https://opensource-demo.orangehrmlive.com"
    assert (s.username, s.password, s.headless) == ("Admin", "admin123", True)


def test_settings_read_and_clean_environment():
    s = Settings.from_env({"HRM_BASE_URL": "http://localhost:8080/", "HEADLESS": "false", "UI_TIMEOUT": "2.5"})
    assert s.base_url == "http://localhost:8080"      # no trailing '/'
    assert s.headless is False and s.timeout == 2.5


@pytest.mark.parametrize("label, expected", [
    ("(8) Records Found", 8), ("(1) Record Found", 1), ("No Records Found", 0), ("(120) Records Found", 120),
])
def test_parse_records(label, expected):
    assert parse_records(label) == expected


def test_parse_records_rejects_unknown_format():
    with pytest.raises(AssertionError):
        parse_records("Showing 1-8")
```
Running by level, from the terminal:

```bash
pytest -m unit -q                          # a few milliseconds, no browser
pytest -m "ui and smoke" -q                # the minimal UI test
HEADLESS=false pytest -m ui -k login -v    # on Windows: set HEADLESS=false  then pytest ...
pytest --alluredir=allure-results          # the whole suite, with results for Allure
```

### 4.8 The golden rules of a POM framework

| Rule | Why | What the mistake looks like |
|---|---|---|
| No selectors in tests | a UI change is fixed in one place | `browser.element("#btn")` directly in `test_*.py` |
| No `time.sleep()` | implicit waits are faster and safer | `sleep(3)` “just in case” |
| Action methods return the next page | the test documents the flow | methods that return `None` |
| A page checks itself on arrival | the failure appears exactly where the cause is | the test fails three steps later |
| Data outside the code | the same tests on different data and environments | passwords written in tests |
| Tests are independent | they can run in any order, in parallel | test B depends on what test A created |
| Business checks live in tests | pages stay reusable | `LoginPage` decides which user “is allowed” |

::: tip 💡 QualiAdept Analogy: “The TV remote control”
A Page Object is a remote control. You press “Channel 5” and you don't care what infrared signal the remote sends, nor how the TV decodes it. If the manufacturer changes the codes, you get a new remote, but your finger still presses “Channel 5”. The tests are the finger: they press `login_as("Admin", ...)`. The Page Object is the remote, which knows the selectors. The TV is the application. When a new version of the interface comes out, you change the remote, not the finger.
:::


#### 🕵️ The Tester's Eye: what we found while checking the real application

While preparing this chapter, we checked every selector directly in the OrangeHRM demo. Two observations are worth noting:

1. **The demo data keeps changing.** The number of employees in PIM was 4, then 5, then 8 within the same hour, because thousands of learners around the world use the same server. That is why our test does not check a fixed number but a **consistency rule**: the “(N) Records Found” label must match the rows in the table. It is a check that stays true whatever the data.
2. **A possible validation problem.** When we typed `QA-NOPE-999` into the “Employee Id” field and pressed “Search”, the application showed the notification “Error – Invalid Parameter” instead of “No Records Found”. For a tester, this is an observation to report: a technical, internal message reaches the user. Write it up as in Session 4 of the QA Manual course: steps, expected result, actual result, environment (OrangeHRM OS 5.9.1, public demo, December 2026).

We then checked the framework against **5 defects introduced on purpose** (a wrong selector, a different error message, a missing row in the table, a page that loads too slowly, a logout that does not work). All 5 were caught by the tests, and on every UI failure the report automatically received the screenshot, the page source and the URL.

#### 🧪 Reflection Exercise

Add a new page, on paper: `AddEmployeePage` (the PIM menu → “Add Employee”). Which elements do you declare in the constructor? What does the `save_employee(first, last)` method return: `AddEmployeePage` again, or the new employee's profile page? Which check do you put in `should_be_opened()`? And which test would you write to make sure the new employee then appears in the `PimPage` list?

## Chapter 5: Allure Report: Reports Anyone Can Understand 📊

::: info 🧠 Perspective
In the QA Manual course (Session 10) we generated an HTML report with Newman for the API tests. The idea was the same: the result of an automated run must be readable by a Product Owner, a developer or a manual QA colleague, not only by the author of the tests. For pytest, the industry standard is **Allure Report**. Allure does not change how the tests run, but how they are *told*: steps, screenshots, history, defect categories.
:::


### 5.1 How Allure works

![Fig. 10 — The data path: from pytest to the Allure report](/images/sessions/python-for-testing/py_s10_en/fig10_allure_flow.png)
<span class="image-caption">**Fig. 10** — The data path: from pytest to the Allure report:</span>

- **Phase 1, collection**: during the run, the `allure-pytest` plugin writes one JSON file per test into the `allure-results/` folder. Results add up: you can run several suites (unit, API, UI) into the same folder.
- **Phase 2, visualisation**: the Allure command-line tool reads the files and builds a static HTML site in `allure-report/`.
- **Separating the phases** is the big advantage: in CI, different jobs produce results, and at the end a single job generates a single report.
- **Allure Report 3** (current) is written in TypeScript and installed with `npm`. **Allure 2**, the previous version, needed Java. The pytest plugin and the `allure-results` files are the same for both.

```bash
pip install allure-pytest==2.16.2           # the pytest plugin
pytest --alluredir=allure-results           # phase 1: the raw results (JSON)

# phase 2: Allure Report 3 needs Node.js
npx --yes allure generate ./allure-results  # creates ./allure-report
npx --yes allure open                       # opens the report in the browser
```

### 5.2 Metadata: titles, severity, hierarchies

By default, Allure shows the name of the test function (`test_invalid_credentials_show_error`). With decorators, the test gets a human title, a severity and a place in a hierarchy of features:

```python
import allure
import pytest


@allure.epic("OrangeHRM")
@allure.feature("Login")
@allure.story("Locked user")
@allure.title("A locked account gets a clear message")
@allure.severity(allure.severity_level.CRITICAL)
@allure.link("https://lms.qualiadept.eu", name="Requirement in the LMS")
@allure.issue("HRM-142")
@pytest.mark.ui
def test_blocked_account_message(app):
    allure.dynamic.description("An example of Allure metadata; the test body is omitted.")
    ...  # the test steps, as in tests/ui/test_login.py
```

| Decorator | Where it shows in the report | Example |
|---|---|---|
| `@allure.title` | the test name | “Invalid credentials: wrong-password” |
| `@allure.severity` | severity filter and chart | `BLOCKER`, `CRITICAL`, `NORMAL`, `MINOR`, `TRIVIAL` |
| `@allure.epic` / `feature` / `story` | the “Behaviors” tree | OrangeHRM → Login → Invalid login |
| `@allure.link` / `issue` / `testcase` | links in the test details | the Jira ticket, the TestRail case |
| `@allure.tag` | tags | “smoke”, “regression” |
| `allure.dynamic.*` | the same fields, set at run time | a title built from data |

In parametrised tests, Allure shows the parameter values automatically. The title `"Invalid credentials: {case[id]}"` in `test_login.py` becomes, for each row of the JSON, “Invalid credentials: wrong-password”, “Invalid credentials: unknown-user” and so on.

### 5.3 Steps: the story of the test

Steps are the most valuable Allure feature for a tester. You have two options, and our framework uses both:

```python
import allure


@allure.step("Log in as {username}")             # 1. a decorator on a method
def login(username, password):
    with allure.step("Fill in the form"):        # 2. a with block, for an ad-hoc step
        pass
    with allure.step("Click the Login button"):
        pass
    return "dashboard"


print(login("Admin", "admin123"))   # → dashboard
```

In the report, a UI test from the framework looks like a small manual test case:

![Fig. 11 — A framework test as it appears in the Allure report](/images/sessions/python-for-testing/py_s10_en/fig11_allure_report_mock.png)
<span class="image-caption">**Fig. 11** — A framework test as it appears in the Allure report:</span>

- **The header**: the human title, the severity, the duration and the status (green = passed, red = failed, yellow = *broken*, meaning an unexpected error rather than an assertion).
- **The steps**: they come straight from `@allure.step` on the Page Object methods. The failed step is marked in red, with the Selene message underneath.
- **The attachments**: the screenshot, the page HTML and the URL, added automatically by the hook in `conftest.py`.
- **The parameters**: the values of the parametrised case (`case = wrong-password`).
- **For the tester**: a colleague who did not write the test can understand what happened **without opening the code**. It is, in fact, a defect report ready to attach in Jira.

> 💡 Did you know? The difference between **failed** and **broken** is useful for triage. *Failed* means an assertion did not pass: the application probably has a defect. *Broken* means an unexpected exception (a wrong selector, a network error, broken test code): the problem is probably in the test or the environment. Allure colours them differently, so you know where to start the investigation.

### 5.4 Attachments: the screenshot on failure

The hook in `conftest.py` (Chapter 4) uses `allure.attach`. You can attach anything: the JSON of an API request, a CSV file, a log.

```python
import json
import allure

payload = {"bookId": 1, "customerName": "QualiAdept"}
allure.attach(json.dumps(payload, indent=2), name="request-body",
              attachment_type=allure.attachment_type.JSON)
print("Attached")   # → Attached
```

| Type (`allure.attachment_type`) | Used for |
|---|---|
| `PNG` | screenshots (`browser.driver.get_screenshot_as_png()`) |
| `HTML` | the page source (`browser.driver.page_source`) |
| `JSON` | API request and response bodies (Session 7) |
| `TEXT` | URLs, logs, messages |
| `CSV` | test data |

### 5.5 The run environment on the report's first page

Allure shows the content of the `allure-results/environment.properties` file on its main page. We write it automatically at the end of the run, from the `pytest_sessionfinish` hook in `conftest.py`. The logic that builds the text is a pure function, easy to check:

```python
def allure_environment(**values) -> str:
    """The content of the environment.properties file."""
    return "".join(f"{key}={value}\n" for key, value in values.items())


text = allure_environment(Browser="Chrome (headless)",
                          Base_URL="https://opensource-demo.orangehrmlive.com",
                          Python="3.12")
print(text, end="")
# → Browser=Chrome (headless)
# → Base_URL=https://opensource-demo.orangehrmlive.com
# → Python=3.12
```

::: tip 💡 QualiAdept Analogy: “The aircraft's black box”
After an aviation incident, investigators do not start from what the crew remembers, but from the black box: the flight parameters, second by second, and the cockpit recording. The Allure report is the black box of the test suite. The steps are the flight parameters, the screenshot and the HTML are the cockpit recording, and `environment.properties` says which aircraft flew and in what weather. Without it, after a failure in CI at 5 in the morning, you only have a “FAILED” and a lot of guesswork.
:::


#### 🕵️ The Tester's Eye: a report does not replace a defect report

An Allure report shows **that** a test failed and provides evidence. It does not say **why** it matters to the user, nor how urgent it is. When you find a real defect, you create the ticket in Jira (Session 4 of QA Manual) with severity, priority and reproduction steps, and the Allure report becomes the **attachment** or the link in the ticket. Conversely, a test that failed because of the environment (*broken*) is not an application defect: fix the test or the environment, do not open false tickets.

#### 🧪 Reflection Exercise

Which of the framework's 26 tests would you mark `BLOCKER`, which `CRITICAL` and which `NORMAL`? Think of the question a Release Manager asks: “If this test fails, do we stop the release?”. How does the answer relate to the risk analysis in Session 1 of the QA Manual course?

## Chapter 6: CI/CD with GitHub Actions: Tests That Run by Themselves 🚀

::: info 🧠 Perspective
In Session 10 of the QA Manual course we ran Postman collections with Newman in a CI pipeline. Now we take the same step for the whole Python framework: on every `push`, on every Pull Request and every morning, a GitHub server starts a clean Linux virtual machine, installs Python and the dependencies, runs the unit and API tests, then the UI tests in a Chrome with no window, and keeps the results and the Allure report. Nobody has to remember to run the tests, and a defect introduced today is flagged within minutes, not a month later.
:::


### 6.1 Anatomy of the workflow

![Fig. 12 — The framework pipeline in GitHub Actions](/images/sessions/python-for-testing/py_s10_en/fig12_github_actions_pipeline.png)
<span class="image-caption">**Fig. 12** — The framework pipeline in GitHub Actions:</span>

- **Triggers (`on`)**: `push` to `main`, any `pull_request`, a manual run (`workflow_dispatch`) and a scheduled one (`schedule`, Monday to Friday).
- **The `unit-api` job**: fast, no browser. It runs first. If it fails, we don't waste time on the UI tests.
- **The `ui` job**: depends on the first (`needs: unit-api`). It runs the UI tests in headless Chrome.
- **The `report` job**: always runs (`if: always()`), even if the tests failed. It gathers the results of both jobs and generates a single Allure report.
- **The artifacts**: the raw results and the HTML report, kept for 14 and 30 days respectively, downloadable from the run page.

`.github/workflows/tests.yml`

```yaml
name: tests

on:
  push:
    branches: [main]
  pull_request:
  workflow_dispatch:
  schedule:
    - cron: "0 5 * * 1-5"   # Monday–Friday, 05:00 UTC

permissions:
  contents: read

concurrency:
  group: tests-${{ github.ref }}
  cancel-in-progress: true

jobs:
  unit-api:
    name: Unit + API
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-python@v7
        with:
          python-version: "3.12"
          cache: pip
      - run: pip install -r requirements.txt
      - name: Unit and API tests
        run: pytest -m "unit or api" --alluredir=allure-results
      - uses: actions/upload-artifact@v7
        if: always()
        with:
          name: allure-results-unit-api
          path: allure-results
          retention-days: 14

  ui:
    name: UI (headless Chrome)
    runs-on: ubuntu-latest
    needs: unit-api
    timeout-minutes: 30
    env:
      HEADLESS: "true"
      HRM_USER: ${{ secrets.HRM_USER || 'Admin' }}
      HRM_PASS: ${{ secrets.HRM_PASS || 'admin123' }}
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-python@v7
        with:
          python-version: "3.12"
          cache: pip
      - run: pip install -r requirements.txt
      - name: UI tests
        run: pytest -m ui --alluredir=allure-results
      - uses: actions/upload-artifact@v7
        if: always()
        with:
          name: allure-results-ui
          path: allure-results
          retention-days: 14

  report:
    name: Allure report
    runs-on: ubuntu-latest
    needs: [unit-api, ui]
    if: always()
    steps:
      - uses: actions/checkout@v7
      - uses: actions/download-artifact@v8
        with:
          pattern: allure-results-*
          path: allure-results
          merge-multiple: true
      - uses: actions/setup-node@v7
        with:
          node-version: "24"
      - name: Generate the Allure report
        run: npx --yes allure generate ./allure-results
      - uses: actions/upload-artifact@v7
        with:
          name: allure-report
          path: allure-report
          retention-days: 30
```
What the main blocks do:

| Block | What it does | Why |
|---|---|---|
| `permissions: contents: read` | the job's automatic token can only read the code | least privilege: a compromised step cannot modify the repository |
| `concurrency` | a new run on the same branch cancels the old one | we don't pay minutes for results that are already out of date |
| `timeout-minutes` | stops a stuck job | a hung test does not keep the runner busy for 6 hours |
| `actions/setup-python@v7` with `cache: pip` | installs Python 3.12 and reuses downloaded packages | faster runs |
| `secrets.HRM_USER \|\| 'Admin'` | uses the secret if it exists, otherwise the demo value | the same workflow for the demo and for a real environment |
| `if: always()` when uploading results | the results are kept even when the tests fail | that is exactly when you need them |
| `download-artifact@v8` with `pattern` and `merge-multiple` | gathers `allure-results-*` into a single folder | a single report for the whole suite |

> 💡 Did you know? The action versions in the workflow (`checkout@v7`, `setup-python@v7`, `upload-artifact@v7`, `download-artifact@v8`, `setup-node@v7`) are the current ones in December 2026. GitHub moved the official actions to Node.js 24, and the old versions based on Node.js 20 are deprecated. A workflow copied from a 2023 tutorial, with `@v3`, may not run at all any more.

### 6.2 UI tests in a Chrome with no window

The `ubuntu-latest` runner comes with Google Chrome pre-installed. Selenium Manager downloads the matching chromedriver automatically, so we install nothing extra. The only difference from your laptop is the `HEADLESS: "true"` variable, read by `Settings.from_env()` and turned by the `app` fixture into the `--headless=new` option. The `--no-sandbox` and `--disable-dev-shm-usage` options avoid two classic Chrome problems in Linux containers: sandbox restrictions and too little shared memory.

### 6.3 We check the workflow too, like any code

A wrong YAML file gives no errors at commit time. It only fails on GitHub, after the `push`. Because the workflow is code too, we can check it automatically with Python:

```python
import yaml   # pip install pyyaml

with open(".github/workflows/tests.yml", encoding="utf-8") as f:
    wf = yaml.safe_load(f)

triggers = wf.get("on", wf.get(True))   # the YAML 1.1 trap: the key "on" is read as True!
print(sorted(triggers))                 # → ['pull_request', 'push', 'schedule', 'workflow_dispatch']
print(list(wf["jobs"]))                 # → ['unit-api', 'ui', 'report']
print(wf["jobs"]["ui"]["needs"])        # → unit-api
print(wf["jobs"]["report"]["if"])       # → always()
```

#### 🕵️ The Tester's Eye: the trap of the word “on”

The PyYAML library follows the YAML 1.1 specification, in which `on`, `off`, `yes` and `no` are boolean values. The workflow's `on:` key becomes, after `yaml.safe_load`, the key `True`. GitHub does not have this problem, because it reads its own files, but any script of your own that checks the workflow does. That is why the code above looks for both variants. It is exactly the kind of edge case we learned in Session 5 of the QA Manual course: the data looks the same to a human, but not to a machine.

### 6.4 Flaky tests in CI

In CI, UI tests fail more often than on a laptop: the machine is slower, the network more variable, and the demo server is used by thousands of people at the same time.

![Fig. 13 — The causes of flaky tests and their cures](/images/sessions/python-for-testing/py_s10_en/fig13_flaky_causes.png)
<span class="image-caption">**Fig. 13** — The causes of flaky tests and their cures:</span>

- **Synchronisation** (the most common): the element is not ready. Cure: `should` conditions instead of `sleep`, a longer `timeout` only where needed.
- **Shared data**: another test or user changed the data. Cure: unique data per test, consistency checks (as in `test_pim.py`), cleanup in fixtures.
- **Test order**: one test depends on the effect of another. Cure: independent tests, with `scope="function"` fixtures.
- **Environment**: window resolution, time zone, browser language. Cure: explicit configuration (`window_width`, `window_height`) and `environment.properties` in the report.
- **Fragile selectors**: absolute XPath, generated classes. Cure: stable attributes (`name`, `data-testid`) agreed with the developers.

A plugin such as `pytest-rerunfailures` can rerun a failed test automatically (`pytest --reruns 2`). Use it with care: a rerun hides the symptom, it does not cure the disease. A good rule is that any test that needed a rerun is marked in the report and investigated every week.

![Fig. 14 — The test pyramid in the final framework](/images/sessions/python-for-testing/py_s10_en/fig14_test_pyramid.png)
<span class="image-caption">**Fig. 14** — The test pyramid in the final framework:</span>

- **The base, unit tests**: many, fast, no browser. They catch logic defects (parsing, configuration, validation) in milliseconds.
- **The middle, API tests**: they check business rules directly on the server (Session 7), without the fragility of the interface.
- **The top, UI tests**: few, slow, but the only ones that confirm the user can really do what they need to.
- **For the tester**: if your suite has more UI tests than unit tests, the pyramid has turned upside down. The pipeline will be slow and unstable. It is exactly the principle from Session 2 of the QA Manual course, now applied in code.

### 6.5 Pipeline security

A CI pipeline has access to the source code, to secrets (passwords, tokens) and often to production environments. For attackers, it is a target as valuable as the application itself. Four simple rules:

1. **Least privilege**: `permissions: contents: read` at workflow level; extra rights only on the job that really needs them.
2. **Secrets are never printed**: no `echo ${{ secrets.X }}`. GitHub masks known values, but a transformed value (for example base64-encoded) can slip through.
3. **Third-party actions are pinned to the full commit SHA**, not just a tag (`@v7`). A tag can be moved to other code; a 40-character SHA cannot be moved. For the official `actions/*` actions, the major tag is a compromise many teams accept; for third-party actions, the SHA is a must. You will see why it matters so much in the Bonus Chapter.
4. **Python dependencies are pinned** in `requirements.txt` (Chapter 1), and updates are made deliberately, for example with Dependabot, through Pull Requests that go through the tests too.

![Photo 5 — Industrial robots on a car assembly line (BMW Leipzig)](/images/sessions/python-for-testing/photos/py_s10_robots.jpg)
<span class="image-caption">**Photo 5** — KUKA industrial robots welding BMW 3 Series bodies at the Leipzig plant. A CI/CD pipeline is an assembly line for software: every commit goes through the same inspection stations, in the same order, every time. Source: BMW Werk Leipzig, Wikimedia Commons, licence CC BY-SA 2.0 de.</span>

::: tip 💡 QualiAdept Analogy: “Quality control at the end of the line”
In a car factory, no body leaves through the gate without going through the same inspection stations: welding, paint, sealing, electronics. Nobody “remembers” to check. The line does not move without the check. GitHub Actions is the line: every `push` goes through the same stations (unit, API, UI, report). And if a station raises the alarm, the body does not move on, but goes to the repair shop, meaning the Pull Request with the red cross.
:::


#### 🧪 Reflection Exercise

Our workflow runs the UI tests on the public demo, with the data of thousands of other users. What would change if you had your own test environment (for example OrangeHRM in a Docker container started right in the pipeline)? Which tests could you add then that you cannot write now? Think about the data created and deleted by tests, as in Session 13 of the QA Manual course.

## Chapter 7: 💻 Hands-on Coding Challenges (Compiler Challenges)

::: info 🧠 Perspective
Selene, Allure and GitHub Actions look like “magic” until you build a small version of each yourself. The challenges below do exactly that, in pure Python, with no browser and no internet, so they run directly in the compiler on the course page. You will write the waiting engine behind `should()`, a Page Object on top of a simulated browser, an Allure-style step recorder and an auditor for GitHub Actions workflows. Each challenge has **starter code** and **verification tests**. The solutions are in the Appendix, but try on your own first.
:::


### 7.1 Challenge 1: the waiting engine behind `should()`

**Scenario:** your team is not allowed to use a *pre-release* library and asks you for a waiting utility of your own, on top of Selenium.

**Task:** write `wait_until(condition, timeout, poll, clock, sleep)`, which calls `condition()` repeatedly until it returns `True`. The function returns the number of attempts. If `condition()` raises an exception (for example, the element is not in the DOM yet), the exception is treated as “not yet” and the call is retried. When the time runs out, the function raises `TimeoutError` with a message that contains the timeout value. The `clock` and `sleep` parameters allow testing without real waiting.

```python
# Starter code – Challenge 1
def wait_until(condition, timeout=4.0, poll=0.1, clock=None, sleep=None):
    """Repeat condition() until it returns True or the time runs out.
    Returns the number of attempts; on timeout raises TimeoutError."""
    pass
```

```python
# Verification tests – Challenge 1
class FakeClock:
    def __init__(self):
        self.now = 0.0

    def time(self):
        return self.now

    def sleep(self, seconds):
        self.now += seconds


clock = FakeClock()
attempts = wait_until(lambda: clock.time() >= 1.0, timeout=4, poll=0.25, clock=clock.time, sleep=clock.sleep)
assert attempts == 5            # attempts at 0, 0.25, 0.5, 0.75 and 1.0 seconds
assert clock.now == 1.0         # it did not wait a moment longer

clock2 = FakeClock()
try:
    wait_until(lambda: False, timeout=1, poll=0.25, clock=clock2.time, sleep=clock2.sleep)
    raise RuntimeError("TimeoutError was expected")
except TimeoutError as error:
    assert "1" in str(error)
assert clock2.now >= 1.0

calls = []
def appears_on_third_try():
    calls.append(1)
    if len(calls) < 3:
        raise LookupError("the element is not in the DOM yet")
    return True

clock3 = FakeClock()
assert wait_until(appears_on_third_try, timeout=2, poll=0.1, clock=clock3.time, sleep=clock3.sleep) == 3
print("Challenge 1: all tests passed")   # → Challenge 1: all tests passed
```

**Hint:** compute the deadline at the start: `deadline = clock() + timeout`. Check for the timeout **after** each attempt, so that the last attempt happens exactly at the deadline.

### 7.2 Challenge 2: a Page Object on top of a simulated browser

**Scenario:** you want to practise the Page Object Model without Chrome. The starter code contains `FakeBrowser`, a “browser” that imitates the OrangeHRM login page.

**Task:** write the `LoginPage` and `DashboardPage` classes:

- `LoginPage(browser).open()` opens `/web/index.php/auth/login` and returns the page;
- `login_as(username, password)` fills in the form, clicks the button and returns a `DashboardPage`. If the Dashboard was not reached, it raises `AssertionError` with a message that contains the word “Dashboard”;
- `login_expecting_error(username, password)` returns the text of the error message;
- `DashboardPage(browser).title()` returns the module title.

```python
# Test data for Challenge 2 – a simplified "browser", no Selenium
class FakeBrowser:
    VALID = ("Admin", "admin123")

    def __init__(self):
        self.url, self.fields, self.alert, self.log = None, {}, None, []

    def open(self, path):
        self.url, self.fields, self.alert = path, {}, None
        self.log.append(f"open {path}")

    def fill(self, selector, text):
        self.fields[selector] = text
        self.log.append(f"fill {selector}")

    def click(self, selector):
        self.log.append(f"click {selector}")
        if selector == "button[type=submit]" and self.url.endswith("/auth/login"):
            creds = (self.fields.get("[name=username]", ""), self.fields.get("[name=password]", ""))
            if creds == self.VALID:
                self.url = "/web/index.php/dashboard/index"
            else:
                self.alert = "Invalid credentials"

    def text_of(self, selector):
        if selector == ".oxd-alert-content-text":
            return self.alert
        if selector == "h6.oxd-topbar-header-breadcrumb-module" and "/dashboard" in self.url:
            return "Dashboard"
        return None


# Starter code – Challenge 2
class DashboardPage:
    def __init__(self, browser):
        self.browser = browser

    def title(self):
        pass


class LoginPage:
    URL = "/web/index.php/auth/login"

    def __init__(self, browser):
        self.browser = browser

    def open(self):
        pass

    def login_as(self, username, password):
        pass

    def login_expecting_error(self, username, password):
        pass
```

```python
# Verification tests – Challenge 2
b = FakeBrowser()
dashboard = LoginPage(b).open().login_as("Admin", "admin123")
assert isinstance(dashboard, DashboardPage)
assert dashboard.title() == "Dashboard"
assert b.log[0] == "open /web/index.php/auth/login"

assert LoginPage(b).open().login_expecting_error("Admin", "wrong-password") == "Invalid credentials"

failed_clearly = False
try:
    LoginPage(b).open().login_as("Admin", "wrong-password")
except AssertionError as error:
    failed_clearly = "dashboard" in str(error).lower()
assert failed_clearly, "login_as must raise AssertionError when it does not reach the Dashboard"

filled = {entry.split(" ", 1)[1] for entry in b.log if entry.startswith("fill")}
assert filled == {"[name=username]", "[name=password]"}
print("Challenge 2: all tests passed")   # → Challenge 2: all tests passed
```

### 7.3 Challenge 3: an Allure-style step recorder

**Scenario:** you want to understand how `@allure.step` builds the tree of steps in the report.

**Task:** write the `step(title)` decorator, which adds a `{"title", "status", "children"}` dictionary to `REPORT` for each call:

- `{name}` in the title is filled in from the **keyword arguments** of the call;
- a step called from inside another step becomes its “child” (`children`);
- `status` is `"passed"` or `"failed"`; if the function raises an exception, the step becomes `"failed"` and the exception is raised further.

```python
# Starter code – Challenge 3
REPORT = []   # the top-level steps; each step: {"title": ..., "status": ..., "children": [...]}

def step(title):
    """A decorator that records a step, like @allure.step."""
    pass
```

```python
# Verification tests – Challenge 3
REPORT.clear()

@step("Open {path}")
def open_page(path):
    return path

@step("Log in as {user}")
def login(user, password):
    open_page(path="/auth/login")
    return "dashboard"

@step("Check the title {expected}")
def check_title(expected, actual):
    assert actual == expected, f"{actual!r} != {expected!r}"

assert login(user="Admin", password="admin123") == "dashboard"
try:
    check_title(expected="Dashboard", actual="PIM")
except AssertionError:
    pass
else:
    raise RuntimeError("the exception should have been raised further")

assert [s["title"] for s in REPORT] == ["Log in as Admin", "Check the title Dashboard"]
assert REPORT[0]["status"] == "passed" and REPORT[1]["status"] == "failed"
assert REPORT[0]["children"][0]["title"] == "Open /auth/login"
assert REPORT[0]["children"][0]["children"] == []
print("Challenge 3: all tests passed")   # → Challenge 3: all tests passed
```

**Hint:** keep a **stack** (a list) of the steps in progress. A new step is added to the children of the top of the stack or, if the stack is empty, directly to `REPORT`. Use `try/except/finally` so that the step is removed from the stack even when the function fails.

### 7.4 Challenge 4: the GitHub Actions workflow auditor

**Scenario:** the team has dozens of repositories and you want to check automatically that every workflow follows the rules from Chapter 6.

**Task:** write `audit_workflow(wf)`, which receives the workflow as a dictionary (the result of `yaml.safe_load`) and returns the list of problems. Each problem starts with the code of the rule:

- **R1**: every job contains `actions/checkout`;
- **R2**: the actions in `MIN_MAJOR` have at least the required major version; a reference pinned to the full SHA (40 hexadecimal characters) is accepted;
- **R3**: an `actions/upload-artifact` step that uploads results (`results` in `path`) has `if: always()`;
- **R4**: the workflow declares the `permissions` block;
- **R5**: no `run` step prints a secret with `echo`.

```python
# Starter code – Challenge 4
MIN_MAJOR = {"actions/checkout": 5, "actions/setup-python": 6,
             "actions/upload-artifact": 5, "actions/download-artifact": 5}

def audit_workflow(wf: dict) -> list:
    """Return the list of problems found, each starting with R1..R5."""
    pass
```

```python
# Verification tests – Challenge 4
GOOD = {
    "permissions": {"contents": "read"},
    "jobs": {"ui": {"steps": [
        {"uses": "actions/checkout@v7"},
        {"uses": "actions/setup-python@v7", "with": {"python-version": "3.12"}},
        {"run": "pytest -m ui --alluredir=allure-results"},
        {"uses": "actions/upload-artifact@v7", "if": "always()", "with": {"path": "allure-results"}},
    ]}},
}
assert audit_workflow(GOOD) == []

BAD = {"jobs": {
    "ui": {"steps": [
        {"uses": "actions/setup-python@v4"},
        {"run": "echo ${{ secrets.HRM_PASS }}"},
        {"uses": "actions/upload-artifact@v3", "with": {"path": "allure-results"}},
    ]},
    "lint": {"steps": [{"uses": "actions/checkout@v4.2.2"}, {"run": "ruff check ."}]},
}}
problems = audit_workflow(BAD)
assert sorted({p.split()[0] for p in problems}) == ["R1", "R2", "R3", "R4", "R5"], problems
assert any(p.startswith("R1") and "ui" in p for p in problems)
assert sum(p.startswith("R2") for p in problems) == 3

PINNED = {"permissions": {}, "jobs": {"x": {"steps": [
    {"uses": "actions/checkout@0123456789abcdef0123456789abcdef01234567"}]}}}
assert audit_workflow(PINNED) == []
print("Challenge 4: all tests passed")   # → Challenge 4: all tests passed
```

**Hint:** `"actions/checkout@v4.2.2".partition("@")` returns `("actions/checkout", "@", "v4.2.2")`. For the major version, use `re.match(r"v?(\d+)", ref)`.

#### 🕵️ The Tester's Eye: verification tests are code too

The tests of Challenge 2 contain a classic trap we avoided on purpose. A test written “naively”, as `try: login_as(...); raise AssertionError("should have failed") except AssertionError: pass`, **always passes**: its own `AssertionError` is caught by the same `except`. Instead, we used a variable (`failed_clearly`) and checked it after the block. Test your tests: break the solution on purpose and confirm that the test fails.

## Chapter 8: Recap, Conclusions and the Final Mission 🎯

::: info 🧠 Perspective
You have reached the end of the “Python for Test Automation” course. In Session 1 you started from variables, strings and regular expressions, and now you have a complete framework, with unit, API and UI tests, Allure reports and continuous integration. More important than any library is the way of thinking: every test must be able to fail, every failure must tell a clear story, and every run must be reproducible. The tools will change; these principles stay.
:::


### 8.1 Recap

| Concept | What to remember | The classic trap |
|---|---|---|
| Selene | a layer on top of Selenium: implicit waits, lazy elements, readable conditions | mixing `time.sleep()` with `should()` |
| Versions | Selene 2.0.0rc10 is a *pre-release* | unpinned dependencies in `requirements.txt` |
| `should` + `be`/`have` | a check repeated up to `timeout` | `have.text` (contains) instead of `have.exact_text` |
| Collections | `browser.all(...)`, `element_by`, `have.size` | long XPaths that are hard to diagnose |
| Selenium vs. Selene | the same car, a different “gearbox” | `header.text` read only once |
| Page Object Model | tests = *what*, pages = *how*, reusable components | selectors directly in tests |
| Fixtures | `app` sets up and closes the browser | a browser left open after a failure |
| Allure | steps, metadata, attachments, environment | reports without screenshots |
| GitHub Actions | unit → UI → report, `if: always()` | results lost exactly when the tests fail |
| CI security | minimal `permissions`, hidden secrets, pinned actions | `echo ${{ secrets.X }}`, movable tags |
| Flaky tests | synchronisation, data, order, environment, selectors | reruns that hide the problem |

### 8.2 The final mission: the portfolio project

1. **Create the repository** `qualiadept-python-for-testing` on your GitHub account, public, and upload the `QA_Python_Framework_Final.zip` archive (unpacked).
2. **Run locally** `pytest -m unit`, then `pytest -m ui -k login` with `HEADLESS=false`, to watch the browser at work.
3. **Enable GitHub Actions** and check the first run. Download the `allure-report` artifact and open the report.
4. **Add the status badge** to the README: `![tests](https://github.com/<user>/qualiadept-python-for-testing/actions/workflows/tests.yml/badge.svg)`.
5. **Extend the framework** with `AddEmployeePage` (the exercise from Chapter 4) and with an API test that creates an order in the Simple Books API (Session 7).
6. **Break a selector on purpose** in a Pull Request and confirm that the pipeline turns red and the Allure report contains the screenshot.
7. **Write a portfolio README**: what the project tests, how to run it, what you learned, what you would do differently. A recruiter reads the README before the code.

![Photo 6 — The “Is your company hiring?” board at Selenium Conference 2013](/images/sessions/python-for-testing/photos/py_s10_seconf_hiring.jpg)
<span class="image-caption">**Photo 6** — The “Is your company hiring?” board at Selenium Conference 2013, where companies wrote down their open positions for automation specialists. A public repository, with tests that run and a clear report, is the best business card at a board like this. Source: Zeljko.filipin, Wikimedia Commons, licence CC BY-SA 3.0.</span>

### 8.3 What comes next

- **Playwright for Python**: the same way of thinking (automatic waiting, lazy locators), with a different engine. You will recognise the concepts from this session immediately.
- **Running tests in parallel** with `pytest-xdist`: only if the tests are truly independent.
- **Contract testing** and **performance testing**, building on the API tests from Session 7.
- **The ISTQB Advanced Test Automation Engineer certification**, which formalises exactly the architecture built here: the test layer, the adapters, the reporting.

> 💡 Did you know? The `QA_Python_Session_10_Source_Code.zip` archive contains this session's framework, the challenges, the solutions and their tests. The `QA_Python_Framework_Final.zip` archive brings together the code of all 10 sessions in a single repository, ready to publish on GitHub.

## Bonus Chapter: When the Pipeline Becomes the Target 🛡️

::: info 🧠 Perspective
Throughout this session we treated the CI pipeline as an ally: it runs the tests, keeps the reports, warns us. The three stories below show the other side: a pipeline, a GitHub action or a monitoring system that is compromised or “blind” can do more harm than any defect in the application. For a QA Automation Engineer the lesson is twofold: protect your own test infrastructure, and test what you *cannot* see, not only what you can.
:::


### B.1 tj-actions/changed-files: the tag that was moved (March 2025)

`tj-actions/changed-files` was a popular GitHub action, used, according to GitHub's security advisory, in **more than 23,000 repositories** to find out which files changed in a commit. On 14 March 2025, attackers gained access to the action's repository and **retroactively moved several version tags** (including the “major” ones, such as `@v45`) to a malicious commit.

The malicious code read the memory of the runner process and **wrote the secrets into the workflow logs**: tokens, access keys, passwords. For public repositories, the logs were visible to anyone. The incident was given the identifier **CVE-2025-30066**, and the exposure window was estimated at about 15 hours.

Those who had pinned the action to the full SHA of a safe commit were not affected: a SHA cannot be moved. Those who used a tag, even an “exact” one, automatically ran the attacker's code.

**The lesson for the tester:** the `@v7` reference in a workflow is a promise, not a guarantee. For third-party actions, pin the SHA and let a tool (Dependabot, Renovate) propose updates through Pull Requests. Rule R2 in Challenge 4 accepts exactly this case.

![Fig. 15 — Tag vs. SHA: why the way you pin a GitHub Action matters](/images/sessions/python-for-testing/py_s10_en/fig15_tag_vs_sha.png)
<span class="image-caption">**Fig. 15** — Tag vs. SHA: why the way you pin a GitHub Action matters:</span>

- **Left**: a tag (`@v45`) is just a label. Anyone with write access to the action's repository can move it to another commit, and from that moment every workflow that uses it runs the new code.
- **Right**: a full SHA identifies a single commit, forever. The code run today is exactly the code reviewed yesterday.
- **The compromise**: SHAs are hard to read, so add a comment with the version (`# v45.0.6`) and let Dependabot propose updates, which then go through the same tests.

![Photo 7 — The letterbox of GitHub's Amsterdam office](/images/sessions/python-for-testing/photos/py_s10_github_letterbox.jpg)
<span class="image-caption">**Photo 7** — The letterbox of GitHub's office in Spuistraat, Amsterdam. The platform on which millions of pipelines run is, at the same time, a target for software “supply chain” attacks. Source: Rrustema, Wikimedia Commons, licence CC0.</span>

### B.2 SolarWinds: when the build signs the attacker's code (2020)

SolarWinds makes Orion, a network monitoring platform used by thousands of companies and government institutions. In 2020, attackers planted a program called **SUNSPOT** on the company's build server. It watched the compilation process and, at exactly the right moment, replaced a source file with a version containing the **SUNBURST** backdoor, then put the original file back.

The result: between March and June 2020, **perfectly legitimate** Orion updates, compiled by the official pipeline and **digitally signed** by SolarWinds, contained the attacker's code. According to the company, up to about **18,000 customers** downloaded the affected versions, although the attackers' follow-up activity focused on a much smaller number of targets. The attack became public in December 2020.

**The lesson for the tester:** the source code can be correct and the tests can pass, and yet the product shipped can be compromised if the **build process** is not protected. The pipeline is production too: restricted access, isolated jobs, integrity checks on artifacts. A useful and often forgotten test compares what was built with what was reviewed.

![Photo 8 — Rows of servers in a data centre](/images/sessions/python-for-testing/photos/py_s10_datacenter.jpg)
<span class="image-caption">**Photo 8** — Rows of servers in a data centre. Build servers and CI runners look exactly like these, and often have access to an organisation's most sensitive secrets. Source: Carl Lender, Wikimedia Commons, licence CC BY 2.0.</span>

### B.3 Equifax: the monitoring system that no longer saw anything (2017)

In 2017, attackers broke into the network of Equifax, one of the three big US credit reporting agencies, through a vulnerability in the Apache Struts framework (**CVE-2017-5638**). The fix had been available for about two months but had not been applied to the affected server. The data of about **147 million people** was exposed.

The most instructive part for a tester comes from the later official reports: the device that inspected network traffic, and that should have noticed the large volumes of data leaving the network, **had not been working for about 19 months**, because a digital certificate it needed **had expired**. The surveillance system existed, looked fine, but no longer saw anything. When the certificate was renewed, in July 2017, the suspicious traffic was noticed almost immediately.

**The lesson for the tester:** a green pipeline does not necessarily mean the tests ran. A suite in which `pytest` collects 0 tests, a wrong marker that excludes every UI test, or a job silently skipped looks just as “green” as a perfect suite. Check the **checking tools** too: the number of tests run must appear in the report (Allure shows it on the first page), and a sudden drop must be an alarm, not a reason to celebrate.

::: tip 💡 QualiAdept Analogy: “The smoke detector without a battery”
A smoke detector with a flat battery looks exactly like a working one: it is on the ceiling, it has the little light, it is “there”. Only when you need it do you discover that silence did not mean safety. That is why detectors have a test button and beep when the battery is low. Your test suite needs the same button: a test that fails on purpose (Chapter 4), the number of tests in the report, an alarm when the pipeline has not run for two days.
:::


## Appendix: Challenge Solutions 🔑

::: info 🧠 Perspective
The solutions below are **one** of the correct variants. If your solution passes all the verification tests, it is a good solution. Still, compare the approaches: where you handled exceptions differently, which error messages you chose, how easy the code is for a colleague to read.
:::


### A.1 Solution to Challenge 1

```python
import time


def wait_until(condition, timeout=4.0, poll=0.1, clock=None, sleep=None):
    clock = clock or time.monotonic
    sleep = sleep or time.sleep
    deadline = clock() + timeout
    attempts, last_error = 0, None
    while True:
        attempts += 1
        try:
            if condition():
                return attempts
            last_error = None
        except Exception as error:          # the element is still missing: try again
            last_error = error
        if clock() >= deadline:
            reason = f"; last error: {last_error!r}" if last_error else ""
            raise TimeoutError(f"The condition was not met within {timeout} s ({attempts} attempts){reason}")
        sleep(poll)
```

### A.2 Solution to Challenge 2

```python
class DashboardPage:
    HEADER = "h6.oxd-topbar-header-breadcrumb-module"

    def __init__(self, browser):
        self.browser = browser

    def title(self):
        return self.browser.text_of(self.HEADER)


class LoginPage:
    URL = "/web/index.php/auth/login"
    USERNAME, PASSWORD = "[name=username]", "[name=password]"
    SUBMIT, ERROR = "button[type=submit]", ".oxd-alert-content-text"

    def __init__(self, browser):
        self.browser = browser

    def open(self):
        self.browser.open(self.URL)
        return self

    def _submit(self, username, password):
        self.browser.fill(self.USERNAME, username)
        self.browser.fill(self.PASSWORD, password)
        self.browser.click(self.SUBMIT)

    def login_as(self, username, password):
        self._submit(username, password)
        if "/dashboard" not in (self.browser.url or ""):
            raise AssertionError(f"Did not reach the Dashboard after logging in as {username!r}; URL: {self.browser.url}")
        return DashboardPage(self.browser)

    def login_expecting_error(self, username, password):
        self._submit(username, password)
        error = self.browser.text_of(self.ERROR)
        if error is None:
            raise AssertionError("An error message was expected, but none appeared")
        return error
```

### A.3 Solution to Challenge 3

```python
import re

REPORT = []
_STACK = []
_PLACEHOLDER = re.compile(r"\{(\w+)\}")


def step(title):
    def decorator(func):
        def wrapper(*args, **kwargs):
            name = _PLACEHOLDER.sub(lambda m: str(kwargs.get(m.group(1), m.group(0))), title)
            node = {"title": name, "status": "passed", "children": []}
            (_STACK[-1]["children"] if _STACK else REPORT).append(node)
            _STACK.append(node)
            try:
                return func(*args, **kwargs)
            except Exception:
                node["status"] = "failed"
                raise
            finally:
                _STACK.pop()
        return wrapper
    return decorator
```

### A.4 Solution to Challenge 4

```python
import re

MIN_MAJOR = {"actions/checkout": 5, "actions/setup-python": 6,
             "actions/upload-artifact": 5, "actions/download-artifact": 5}
FULL_SHA = re.compile(r"^[0-9a-f]{40}$")
SECRET_ECHO = re.compile(r"echo\s+.*\$\{\{\s*secrets\.", re.IGNORECASE)


def audit_workflow(wf: dict) -> list:
    problems = []
    if "permissions" not in wf:
        problems.append("R4 workflow: the permissions block is missing (least privilege)")
    for job_name, job in wf.get("jobs", {}).items():
        steps = job.get("steps", [])
        if not any(s.get("uses", "").startswith("actions/checkout@") for s in steps):
            problems.append(f"R1 {job_name}: actions/checkout is missing")
        for s in steps:
            action, _, ref = s.get("uses", "").partition("@")
            if action in MIN_MAJOR and not FULL_SHA.match(ref):
                match = re.match(r"v?(\d+)", ref)
                if match is None or int(match.group(1)) < MIN_MAJOR[action]:
                    problems.append(f"R2 {job_name}: {action}@{ref} is too old (minimum v{MIN_MAJOR[action]})")
            path = str(s.get("with", {}).get("path", ""))
            if action == "actions/upload-artifact" and "results" in path and "always()" not in str(s.get("if", "")):
                problems.append(f"R3 {job_name}: results are kept only if the tests pass (if: always() is missing)")
            if SECRET_ECHO.search(s.get("run", "")):
                problems.append(f"R5 {job_name}: a step prints a secret to the log")
    return problems
```

<script setup>
const challenge1Initial = `def evaluate_selene_checks(element: dict, checks: list[str]) -> str:
    # TODO: Evaluate each condition in order:
    # 'be.visible' -> element['visible']
    # 'be.enabled' -> element['enabled']
    # 'have.exact_text:<txt>' -> element['text'] == <txt>
    # 'have.text:<txt>' -> <txt> in element['text']
    # Return 'OK' or the first failing check string
    pass

el = {"visible": True, "enabled": True, "text": "Dashboard"}
print(evaluate_selene_checks(el, ["be.visible", "have.exact_text:Dashboard"]))
`

const challenge1TestCases = [
  {
    "name": "All conditions pass",
    "call": "evaluate_selene_checks({'visible': True, 'enabled': True, 'text': 'Dashboard'}, ['be.visible', 'be.enabled', 'have.exact_text:Dashboard'])",
    "expected": "OK"
  },
  {
    "name": "Fails on exact_text mismatch",
    "call": "evaluate_selene_checks({'visible': True, 'enabled': True, 'text': 'Dashboard v2'}, ['be.visible', 'have.exact_text:Dashboard'])",
    "expected": "have.exact_text:Dashboard"
  },
  {
    "name": "Passes on have.text substring",
    "call": "evaluate_selene_checks({'visible': True, 'enabled': False, 'text': 'Welcome Admin'}, ['be.visible', 'have.text:Admin'])",
    "expected": "OK"
  },
  {
    "name": "Hidden element fails first check",
    "call": "evaluate_selene_checks({'visible': False, 'enabled': True, 'text': 'OK'}, ['be.visible', 'be.enabled'])",
    "expected": "be.visible"
  }
]

const challenge1Solution = `def evaluate_selene_checks(element: dict, checks: list[str]) -> str:
    for check in checks:
        if check == "be.visible":
            if not element.get("visible"):
                return check
        elif check == "be.enabled":
            if not element.get("enabled"):
                return check
        elif check.startswith("have.exact_text:"):
            expected = check.split(":", 1)[1]
            if element.get("text") != expected:
                return check
        elif check.startswith("have.text:"):
            expected = check.split(":", 1)[1]
            if expected not in element.get("text", ""):
                return check
    return "OK"
`

const challenge2Initial = `def evaluate_ci_gate(report: dict) -> str:
    # TODO: 'FAIL' if total == 0 or failed > 0 or duration_sec > 600
    # TODO: 'WARN' if flaky > 0
    # TODO: 'PASS' otherwise
    pass

print(evaluate_ci_gate({"total": 26, "passed": 26, "failed": 0, "flaky": 0, "duration_sec": 140}))
`

const challenge2TestCases = [
  {
    "name": "Clean green pipeline (PASS)",
    "call": "evaluate_ci_gate({'total': 26, 'passed': 26, 'failed': 0, 'flaky': 0, 'duration_sec': 140})",
    "expected": "PASS"
  },
  {
    "name": "No failures but flaky tests (WARN)",
    "call": "evaluate_ci_gate({'total': 26, 'passed': 26, 'failed': 0, 'flaky': 2, 'duration_sec': 180})",
    "expected": "WARN"
  },
  {
    "name": "One failing test (FAIL)",
    "call": "evaluate_ci_gate({'total': 26, 'passed': 25, 'failed': 1, 'flaky': 0, 'duration_sec': 120})",
    "expected": "FAIL"
  },
  {
    "name": "Suite too slow > 600s (FAIL)",
    "call": "evaluate_ci_gate({'total': 26, 'passed': 26, 'failed': 0, 'flaky': 0, 'duration_sec': 650})",
    "expected": "FAIL"
  },
  {
    "name": "Zero tests executed (FAIL)",
    "call": "evaluate_ci_gate({'total': 0, 'passed': 0, 'failed': 0, 'flaky': 0, 'duration_sec': 5})",
    "expected": "FAIL"
  }
]

const challenge2Solution = `def evaluate_ci_gate(report: dict) -> str:
    if report["total"] == 0 or report["failed"] > 0 or report["duration_sec"] > 600:
        return "FAIL"
    if report["flaky"] > 0:
        return "WARN"
    return "PASS"
`
</script>

---

## 💻 Hands-On Coding Challenges (Browser Compiler)

Practice **fluent Selene-style conditions (`be.*` / `have.*`) and CI/CD Quality Gate evaluation** directly in your browser.

### Challenge 1: Fluent Selene-Style Condition Evaluator
**Scenario:** In Selene you write readable chains: `be.visible`, `be.enabled`, `have.exact_text:Dashboard`, or `have.text:Dash`. When a condition fails, Selene stops and reports the exact failing expectation.  
**Requirement:** Implement `evaluate_selene_checks(element: dict, checks: list[str]) -> str` checking each condition in order and returning `'OK'` if all pass, or the first failing condition string.

<PythonCompiler
  challenge-id="py-s10-c1"
  title="Challenge 1: Fluent Selene-Style Condition Evaluator"
  description="Simulate Selene's fluent `be.*` and `have.*` condition evaluation chain."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Iterate over checks: check element['visible'] for 'be.visible', element['text'] == X for 'have.exact_text:X', X in element['text'] for 'have.text:X'."
/>

---

### Challenge 2: GitHub Actions CI Quality Gate Evaluator
**Scenario:** At the end of a GitHub Actions run, a quality gate inspects the Allure summary (`{'total': int, 'passed': int, 'failed': int, 'flaky': int, 'duration_sec': int}`).  
**Requirement:** Implement `evaluate_ci_gate(report: dict) -> str`: return `'FAIL'` if `total == 0`, `failed > 0`, or `duration_sec > 600`; return `'WARN'` if `failed == 0` and `flaky > 0`; otherwise return `'PASS'`.

<PythonCompiler
  challenge-id="py-s10-c2"
  title="Challenge 2: GitHub Actions CI Quality Gate Evaluator"
  description="Implement automated PASS / WARN / FAIL gating logic for a CI/CD pipeline."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="Check FAIL conditions first (total == 0 or failed &gt; 0 or duration_sec &gt; 600), then flaky &gt; 0 for WARN, else PASS."
/>
