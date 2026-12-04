# Session 9: Explicit Waits & Advanced Web Interactions

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/python-for-testing/session-9-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="/downloads/python-for-testing/session-9-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download Source Code (ZIP)</a>
</div>

::: info 🎯 Learning Objectives
By the end of this session you will be able to:

- explain why UI tests fail “sometimes” and what a **synchronisation** problem between the test and the browser means;
- recognise the `time.sleep()` trap and calculate how much time and stability it costs you;
- understand what `implicitly_wait()` does, why it is never mixed with explicit waits and why its recommended value is 0;
- use `WebDriverWait` with `expected_conditions` and write your own conditions, including one for the OrangeHRM PIM table;
- work with **multiple windows and tabs**, with **native alerts** (alert, confirm, prompt) and with **iFrames**, including nested ones;
- choose correctly between the `Select` class (native dropdowns) and a Page Object for dropdowns built from `div`s, as in OrangeHRM;
- set checkboxes idempotently, scroll the page with the **JavaScript Executor** and know when a JavaScript click hides a bug;
- automatically save a **screenshot** and the page HTML for every failed test, with a pytest *hook* in `conftest.py`.
:::

> 💡 Did you know? Every behaviour described in this session was checked **live**, in December 2026, on the OrangeHRM demo and on the practice site `https://the-internet.herokuapp.com`. The Selenium APIs were checked against the official documentation (current version: 4.53), and the pytest hook against the official pytest documentation. The examples that don't need a browser were run, and their results appear in the `# → ...` comments. They use a **simulated clock**, so they run instantly, even when they “wait” for tens of seconds.

---

## Chapter 1: Why Tests Fail “Sometimes”: Synchronisation 🕰️

::: info 🧠 Perspective
In Session 8 we put a `WebDriverWait` into `WebBasePage` and promised to explain it later. Now is the time. The most common complaint about UI tests is not “the test found a bug”, but “the test fails now and then, for no reason”. Almost every time, the reason exists and has a name: **synchronisation**. The test and the browser are two runners who cannot see each other. If the test reaches the finish line before the page, it fails. In this session we learn to make it wait exactly as long as needed, no more and no less.
:::


### 1.1 The page is not ready when `get()` returns

In Session 8 you saw that `driver.get()` waits for the document to load. A modern application such as OrangeHRM (built with Vue.js), however, carries on living long after that moment:

![Fig. 1 — What happens after driver.get() returns](/images/sessions/python-for-testing/py_s9_en/fig01_page_timeline.png)
<span class="image-caption">**Fig. 1** — What happens after `driver.get()` returns:</span>

- **0 ms, `get()` returns**: the HTML document is loaded (`document.readyState == "complete"`), but the form may still be empty.
- **A few hundred ms, JavaScript builds the interface**: Vue creates the fields, the buttons and the menu.
- **Requests to the server (AJAX)**: the PIM table asks for its data through an API. Until the answer arrives, a loading indicator is shown (`.oxd-table-loader`, checked live).
- **Final rendering**: the rows appear, the animations finish, the buttons become clickable.
- **For the tester**: between “the document has loaded” and “my element is ready to use” there are usually between tens of milliseconds and a few seconds, and the duration **varies on every run**.

On the OrangeHRM demo we watched exactly this film live: after you press **Search** in PIM, the old table rows disappear from the DOM, `.oxd-table-loader` appears with an `.oxd-loading-spinner`, and a fraction of a second later the new rows appear, together with the text “(2) Records Found”. A test that reads the table right after the click sees, depending on luck, the old rows, an empty table or the new rows. The result depends on how fast the server answered in that particular second.

### 1.2 The *flaky* test: when the same code gives different results

An **unstable** (*flaky*) test is a test that, on **the same code** and in **the same environment**, sometimes passes and sometimes fails. In the Bonus Chapter you will see how big the problem is at Google's scale: about 16% of tests showed some degree of flakiness. The typical causes in UI tests:

| Cause | Example on our applications | The solution in this session |
|---|---|---|
| The element does not exist yet | The Vue login form, right after `get()` | Explicit wait for presence/visibility (Ch. 4) |
| The element exists but is hidden | `#finish` on `/dynamic_loading/1`, with `display:none` | Wait for visibility, not presence (Ch. 4.4) |
| The element is covered | A spinner over the table | `element_to_be_clickable` / `invisibility_of_element_located` |
| The data is old | The PIM rows from before the search | Wait for the old row to go “stale” (`staleness_of`) (Ch. 11) |
| The wrong context | The element is in an iFrame or in another window | `switch_to.frame()` / `switch_to.window()` (Ch. 5 and 7) |
| A dialog blocks the page | The native JavaScript alert | `switch_to.alert` (Ch. 6) |

### 1.3 The race between the test and the browser, simulated

To see the phenomenon without a browser, we build a **simulated page** in which the login button appears only after 350 ms, and a **simulated clock**: time passes only when someone “sleeps”. That way the examples run instantly and always give the same result. The offline blocks in this session are run **in order**, in the same file or in the same Python session.

```python
class FakeClock:
    """A simulated clock: time passes only when someone “sleeps”. The examples run instantly."""

    def __init__(self):
        self.now = 0.0

    def sleep(self, seconds):
        self.now += seconds


class NoSuchElementException(Exception):
    """The same idea as selenium.common.exceptions.NoSuchElementException."""


class FakeVuePage:
    """Imitates a Vue page: the element we look for appears only after `render_ms` milliseconds."""

    def __init__(self, clock, render_ms):
        self.clock, self.render_ms = clock, render_ms

    def find_element(self, by, value):
        if self.clock.now * 1000 < self.render_ms:
            raise NoSuchElementException(f"no such element: {value} (t={self.clock.now:.2f}s)")
        return f"<button {value}>"


clock = FakeClock()
page = FakeVuePage(clock, render_ms=350)
try:
    page.find_element("css selector", "button[type='submit']")
except NoSuchElementException as e:
    print("Right after get():", e)
clock.sleep(0.5)
print("After 0.5 s:", page.find_element("css selector", "button[type='submit']"))
# → Right after get(): no such element: button[type='submit'] (t=0.00s)
# → After 0.5 s: <button button[type='submit']>
```

The same code, two different results, depending on a single thing: **the moment** at which we ask. In the real browser, `render_ms` is not fixed. It is 200 ms on your laptop, 900 ms on a busy CI server, 3 seconds on the day the OrangeHRM demo is crowded.

::: tip 💡 QualiAdept Analogy: “The train and the platform”
The station board says: “Train to Brașov, 12:44, platform 7”. The time on the board is an **estimate**, not a guarantee. The careless traveller jumps out of the carriage at exactly 12:44, whether the train has reached the station or not. The careful traveller looks out of the window and gets off **when the train has stopped and the doors have opened**. A good test is the careful traveller: it doesn't get off at a given time, but when the condition is met.
:::


![Photo 1 — The departures board at Berlin Ostbahnhof station](/images/sessions/python-for-testing/photos/py_s9_departure_board.jpg)
<span class="image-caption">**Photo 1** — The departures board at Berlin Ostbahnhof station. The times shown are a promise, and the delays appear right next to them, in the notes column on the right. In the same way, a web page has no fixed time at which it is “ready”. Source: Tony Webster, Wikimedia Commons, licence CC BY-SA 4.0.</span>

#### 🕵️ The Tester's Eye: “run it again until it's green” is not a fix

When a test fails in CI and passes on the second run, the temptation is to add an automatic retry and move on. The retry hides the problem but does not solve it, and worse, it can hide a real performance or concurrency bug in the application. The QualiAdept rule: a *flaky* test is treated as a **defect of the test**. You analyse it (the screenshot taken on failure, Chapter 10, helps enormously), find the condition it was implicitly waiting for and turn it into an explicit wait.

#### 🧪 Reflection Exercise

Think about the last web application you tested by hand. List three moments when you, as a human, waited for something without realising it: a spinner, a list loading, a button becoming active. For each one, write down which element or state a test could check to know that it can carry on.

## Chapter 2: The `time.sleep()` Trap ⏳

::: info 🧠 Perspective
The first solution anyone thinks of is a pause: “I'll put `time.sleep(2)` after the click and that's it”. It works today, on your laptop. It is, in fact, the most expensive line of code in an automation framework, because it fails in both directions: it is **too short** on slow days and **too long** on all the others.
:::


### 2.1 Why a fixed pause fails in both directions

- **Too short**: if the page needs 2.1 seconds and you wait 2, the test fails. On CI, under load, this happens often.
- **Too long**: if the page needs 0.4 seconds, you have lost 1.6 seconds. Multiply that by every step of every test, on every run.

Let's measure it over 1000 simulated runs, in which the page needs a random time between 0.3 and 1.6 seconds (we fixed the generator's “seed” so that you get exactly the same numbers):

```python
import random

rng = random.Random(2026)                                   # fixed seed: reproducible results
load_times = [rng.uniform(0.3, 1.6) for _ in range(1000)]   # 1000 runs, loading between 0.3 and 1.6 s


def with_sleep(seconds):
    failures = sum(1 for t in load_times if t > seconds)
    return failures, seconds * len(load_times)


def with_polling(poll=0.25):
    total = 0.0
    for t in load_times:
        waited = 0.0
        while waited < t:          # we check every 0.25 s until the element appears
            waited += poll
        total += waited
    return 0, total


for label, (fail, total) in [("sleep(1)", with_sleep(1)), ("sleep(2)", with_sleep(2)),
                             ("polling 0.25 s", with_polling())]:
    print(f"{label:<15} failures: {fail:>3} / 1000   total waiting time: {total / 60:5.1f} min")
# → sleep(1)        failures: 457 / 1000   total waiting time:  16.7 min
# → sleep(2)        failures:   0 / 1000   total waiting time:  33.3 min
# → polling 0.25 s  failures:   0 / 1000   total waiting time:  17.9 min
```

The conclusion is brutal. `sleep(1)` fails in almost half the runs. `sleep(2)` does not fail, but costs you almost twice as much as a wait that checks the condition periodically. And the periodic wait (*polling*) has both advantages: it doesn't fail, and on average it loses at most one checking interval.

![Fig. 2 — time.sleep() vs. waiting with periodic checks](/images/sessions/python-for-testing/py_s9_en/fig02_sleep_vs_polling.png)
<span class="image-caption">**Fig. 2** — `time.sleep()` vs. waiting with periodic checks:</span>

- **Top, `sleep(2)` on a fast day**: the element appears at 0.4 s, but the test sleeps until 2 s. The grey time is lost.
- **Middle, `sleep(2)` on a slow day**: the element appears at 2.3 s, the test wakes up at 2 s and fails.
- **Bottom, the explicit wait**: the test checks every 0.5 s and moves on at the first successful check. The 10 s limit is only a safety net, not the normal waiting time.
- **For the tester**: with an explicit wait, a large *timeout* does not slow down the tests that pass. It only matters for those that fail.

### 2.2 The real cost, at the scale of a suite

A back-of-the-envelope calculation for a modest suite: 300 UI tests, each with 4 pauses of 2 seconds.

```python
tests, sleeps_per_test, seconds = 300, 4, 2
per_run = tests * sleeps_per_test * seconds
runs_per_day = 6                     # on every important push + the nightly run
print(f"Per run: {per_run / 60:.0f} min of sleep; per day: {per_run * runs_per_day / 3600:.0f} h; "
      f"per year (250 working days): {per_run * runs_per_day * 250 / 3600:.0f} h")
# → Per run: 40 min of sleep; per day: 4 h; per year (250 working days): 1000 h
```

A thousand hours a year in which the CI servers do nothing but wait, while the developers wait too, for the result they need before they can ship their code.

> 💡 Did you know? There is only one situation in which `time.sleep()` is acceptable in a test: when you **really** are testing the passage of time. For example, you check that a session expires after exactly 30 seconds of inactivity. Even then, in a mature project you prefer a controllable clock (exactly like `FakeClock` in our examples) to real waiting.

::: tip 💡 QualiAdept Analogy: “The kitchen hourglass”
The recipe says “boil the pasta for 8 minutes”. The beginner cook turns the hourglass over and takes the pasta out when the sand has run through, cooked or not. The experienced cook **tastes** it every minute, starting from minute 6, and takes it out exactly when it is *al dente*. The hourglass is `time.sleep()`: it measures time, not state. Tasting is the explicit wait: it checks the state, at short intervals.
:::


![Photo 2 — A sand hourglass](/images/sessions/python-for-testing/photos/py_s9_hourglass.jpg)
<span class="image-caption">**Photo 2** — A sand hourglass. It measures the passage of time perfectly, but knows nothing about what is happening in the pot. Source: John Morgan, Wikimedia Commons, licence CC BY 2.0.</span>

#### 🕵️ The Tester's Eye: `sleep` in AI-generated code

Ask an AI assistant for “a Selenium test that waits for the page to load” and you will very often get `time.sleep(3)`. The code passes on the first run, so it looks correct. It is exactly the kind of code the golden rule from Session 1 teaches you not to accept: it is not syntactically wrong, it is **conceptually** wrong. In code review, treat `time.sleep` in UI tests as a serious mistake. Every occurrence must be justified or replaced with an explicit wait.

#### 🧪 Reflection Exercise

Run the simulation from 2.1 again, but with loading times between 0.3 and **3** seconds (`rng.uniform(0.3, 3.0)`). Which `sleep` value would you have to choose to get no failures at all? How much time do you lose in that case, compared with the periodic-check version?

## Chapter 3: The Implicit Wait and Its Traps ⚠️

::: info 🧠 Perspective
Selenium offers two waiting mechanisms, with similar names and very different behaviours. The **implicit wait** is a global driver setting: “when you look for an element and don't find it, keep trying for a while”. It seems convenient, because you set it once and it “works everywhere”. That is exactly what makes it dangerous: it hides synchronisation instead of making it visible, and it interacts unpredictably with explicit waits.
:::


### 3.1 What `implicitly_wait()` does

```python
from selenium import webdriver

driver = webdriver.Chrome()
driver.implicitly_wait(10)       # applies to EVERY find_element / find_elements call in the session
```

| Property | Behaviour |
|---|---|
| Default value | **0**: without it, `find_element` searches once and immediately raises `NoSuchElementException` |
| Where it applies | To the whole driver session, for every `find_element` / `find_elements` |
| What it waits for | Only for the element to **exist in the DOM**. Not for it to be visible, enabled or clickable |
| What it does not cover | Alerts, new windows, changing texts, URLs, elements that must **disappear** |

### 3.2 Trap no. 1: checking for absence becomes slow

A test often checks that something does **not** appear. For example, after a successful login the “Invalid credentials” message must not exist. With `implicitly_wait(10)`, a `find_elements` that finds nothing **waits the full 10 seconds** before returning the empty list. We simulate it with the clock from Chapter 1:

```python
class ImplicitWaitDriver:
    """Imitates find_elements with implicitly_wait: if it finds nothing, it keeps trying until the timeout."""

    def __init__(self, clock, implicit, appears_at=None):
        self.clock, self.implicit, self.appears_at = clock, implicit, appears_at

    def find_elements(self, by, value):
        deadline = self.clock.now + self.implicit
        while True:
            if self.appears_at is not None and self.clock.now >= self.appears_at:
                return ["<div class='oxd-alert'>"]
            if self.clock.now >= deadline:
                return []
            self.clock.sleep(0.25)


clock = FakeClock()
driver_sim = ImplicitWaitDriver(clock, implicit=10)        # the alert never appears: successful login
start = clock.now
assert driver_sim.find_elements("css selector", ".oxd-alert") == []
print(f"The absence check took {clock.now - start:.1f} s")
# → The absence check took 10.0 s
```

Ten seconds for a check that, written correctly, takes a few milliseconds. Multiplied by all the absence checks in a suite, the result is a “mysteriously slow” suite.

### 3.3 Trap no. 2: mixing implicit + explicit

The official Selenium documentation gives an explicit warning: **do not mix implicit and explicit waits**. The example in the documentation: with an implicit wait of 10 seconds and an explicit one of 15, an element that never appears produces a *timeout* only after about 20 seconds. The reason: at every check, the explicit wait calls `find_element`, which “swallows” up to 10 seconds because of the implicit wait. We simulate the same logic:

```python
class TimeoutException(Exception):
    """The same idea as selenium.common.exceptions.TimeoutException."""


def explicit_wait(clock, condition, timeout, poll=0.5):
    """A simplified loop, with the same logic as WebDriverWait.until()."""
    end = clock.now + timeout
    while True:
        try:
            value = condition()
            if value:
                return value
        except NoSuchElementException:
            pass
        if clock.now > end:
            raise TimeoutException(f"timeout after {clock.now:.1f} s")
        clock.sleep(poll)


class SlowFindDriver:
    """find_element with implicitly_wait: it searches as long as the implicit wait allows, then gives up."""

    def __init__(self, clock, implicit):
        self.clock, self.implicit = clock, implicit

    def find_element(self, by, value):
        self.clock.sleep(self.implicit)
        raise NoSuchElementException(value)


clock = FakeClock()
slow = SlowFindDriver(clock, implicit=10)
try:
    explicit_wait(clock, lambda: slow.find_element("css selector", "#missing"), timeout=15)
except TimeoutException as e:
    print("We expected 15 s ->", e)
# → We expected 15 s -> timeout after 20.5 s
```

![Fig. 3 — What happens when you mix implicit (10 s) with explicit (15 s)](/images/sessions/python-for-testing/py_s9_en/fig03_implicit_explicit_mix.png)
<span class="image-caption">**Fig. 3** — What happens when you mix implicit (10 s) with explicit (15 s):</span>

- **The first check** of the explicit wait starts at 0 s. `find_element` searches for 10 s, then gives up.
- **At 10 s**, the explicit wait sees it still has time (the limit is at 15 s) and pauses for 0.5 s.
- **The second check** starts at 10.5 s and “swallows” another 10 s. It ends at 20.5 s, well after the 15 s limit.
- **The result**: a *timeout* after about 20 seconds instead of 15. With other values or other drivers, the delay can be even harder to predict.
- **For the tester**: a test that “should” fail in 15 seconds and fails in 20 is not a cosmetic issue. Across a whole suite, such delays add up and make it impossible to estimate how long a run will take.

### 3.4 The QualiAdept rule

| Situation | The choice |
|---|---|
| New project | `implicitly_wait` stays at **0** (the default). All waits are explicit, in the Page Objects |
| Inherited project with `implicitly_wait(10)` everywhere | Don't add explicit waits on top of it. Plan the migration: remove it and put explicit waits in `WebBasePage` |
| Checking that an element is absent | `find_elements(...) == []` **with** implicit 0, or `EC.invisibility_of_element_located` |
| A quick demo example (as in Session 8, 4.2) | Acceptable, as long as it doesn't end up in the framework |

#### 🕵️ The Tester's Eye: who set the implicit wait?

In a large project, `implicitly_wait` can be set in a place you would never think of: an old *fixture*, a base class, a utility function called only once. Its effect persists for the whole driver session. If you see *timeouts* longer than the ones written in the code, search the whole project for `implicitly_wait` and `timeouts`. You can read the current value with `driver.timeouts.implicit_wait` (a property available in Selenium 4).

::: tip 💡 QualiAdept Analogy: “The assistant who waits at every door”
You have an assistant to whom you said, on the first day: “if you can't find someone, wait another 10 minutes”. The rule sounds reasonable, until you send them to check that the meeting room is **empty**. The assistant waits patiently for 10 minutes in front of the empty room, because that is what you told them. A general rule, applied without context, turns a one-second check into a ten-minute one.
:::


#### 🧪 Reflection Exercise

Run the simulation from 3.3 with `implicit=3` and `timeout=15`. After how many seconds does the *timeout* happen? Explain the result step by step, with a sheet of paper and a time axis, then compare it with the correct version, in which the implicit wait is 0.

## Chapter 4: `WebDriverWait` and `expected_conditions` 🎯

::: info 🧠 Perspective
The explicit wait phrases synchronisation as a **question**: “wait **until** the Login button is clickable, but at most 10 seconds”. It is local (you use it exactly where it is needed), readable (the condition has a name) and fast (it moves on at the first successful check). It is the main tool of this session and the foundation that Selene (Session 10) automates completely.
:::


### 4.1 The anatomy of an explicit wait

```python
from selenium.common.exceptions import TimeoutException
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.wait import WebDriverWait

wait = WebDriverWait(driver, timeout=10, poll_frequency=0.5)
login = wait.until(EC.element_to_be_clickable((By.CSS_SELECTOR, "button[type='submit']")),
                   "The Login button did not become clickable within 10 s")
login.click()
```

| Parameter / method | What it means | Default value |
|---|---|---|
| `timeout` | The maximum duration of the wait, in seconds | required |
| `poll_frequency` | The pause between two checks | 0.5 s |
| `ignored_exceptions` | Exceptions treated as “not yet”, not as an error | `NoSuchElementException` |
| `until(method, message)` | Repeats `method(driver)` until it returns a “truthy” value and **returns that value** | — |
| `until_not(method, message)` | The opposite: waits until the condition becomes false | — |
| On expiry | Raises `TimeoutException`, with your message | — |

Two details that make a difference in practice:

1. **`until()` returns the result of the condition.** For `element_to_be_clickable` you get the element itself, so you don't need a separate `find_element`.
2. **The message is for the person reading the report.** “TimeoutException” on its own says nothing, while “The Login button did not become clickable within 10 s” says exactly what happened.

### 4.2 How it works on the inside

`WebDriverWait` is nothing magic: it is a loop that calls a function, catches certain exceptions and pauses. We build a teaching version, with the same contract, on the simulated clock:

```python
class MiniWait:
    """A teaching version of WebDriverWait: the same idea, on a simulated clock."""

    def __init__(self, driver, timeout, clock, poll_frequency=0.5,
                 ignored_exceptions=(NoSuchElementException,)):
        self.driver, self.timeout, self.clock = driver, timeout, clock
        self.poll, self.ignored = poll_frequency, tuple(ignored_exceptions)
        self.calls = 0

    def until(self, method, message=""):
        end = self.clock.now + self.timeout
        while True:
            self.calls += 1
            try:
                value = method(self.driver)
                if value:
                    return value
            except self.ignored:
                pass
            if self.clock.now > end:
                raise TimeoutException(message or f"timeout after {self.timeout} s")
            self.clock.sleep(self.poll)


def presence_of_element_located(locator):
    """The same shape as EC.presence_of_element_located: a function that receives the driver."""
    def _predicate(driver):
        return driver.find_element(*locator)
    return _predicate


clock = FakeClock()
page = FakeVuePage(clock, render_ms=1200)
wait = MiniWait(page, timeout=10, clock=clock)
button = wait.until(presence_of_element_located(("css selector", "button[type='submit']")))
print(button, f"| found after {clock.now:.1f} s, in {wait.calls} attempts")
# → <button button[type='submit']> | found after 1.5 s, in 4 attempts
```

And the case in which the condition is never met:

```python
clock = FakeClock()
never = FakeVuePage(clock, render_ms=60_000)                  # the page never finishes loading
try:
    MiniWait(never, timeout=2, clock=clock).until(
        presence_of_element_located(("css selector", "#welcome")), "The dashboard did not load")
except TimeoutException as e:
    print(f"TimeoutException: {e} (after {clock.now:.1f} s)")
# → TimeoutException: The dashboard did not load (after 2.5 s)
```

![Fig. 4 — The loop of an explicit wait](/images/sessions/python-for-testing/py_s9_en/fig04_wait_loop.png)
<span class="image-caption">**Fig. 4** — The loop of an explicit wait:</span>

- **Check**: call the condition, for example “does the button exist?”.
- **Success**: return the condition's value immediately (the element, the text, the alert), with no extra pause.
- **An ignored exception** (`NoSuchElementException`): treated as “not yet”, not as an error.
- **Has the time run out?**: if so, raise `TimeoutException` with your message. If not, pause for `poll_frequency` and loop again.
- **For the tester**: an explicit wait costs as long as the condition actually takes, plus at most one pause. The *timeout* is only the safety limit.

::: tip 💡 QualiAdept Analogy: “The attentive waiter”
A bad waiter comes to the table every ten seconds to ask if you have chosen (overly aggressive *polling*, which loads the system for nothing). Another bad waiter leaves you the menu and comes back an hour later (`time.sleep(3600)`). The good waiter glances at the table every few minutes, comes over as soon as you close the menu and, if after a while you still haven't decided, politely asks whether you need help (`TimeoutException` with a clear message).
:::


![Photo 3 — A waiter in a Paris restaurant](/images/sessions/python-for-testing/photos/py_s9_waiter.jpg)
<span class="image-caption">**Photo 3** — A waiter in a Paris restaurant. His job is, in the end, a well-calibrated explicit wait: he discreetly watches the state of the table and steps in exactly when the condition is met. Source: Florian Plag, Wikimedia Commons, licence CC BY 2.0.</span>

### 4.3 The most used conditions

![Fig. 5 — Present, visible, clickable: three different conditions](/images/sessions/python-for-testing/py_s9_en/fig05_ec_ladder.png)
<span class="image-caption">**Fig. 5** — Present, visible, clickable: three different conditions:</span>

- **`presence_of_element_located`**: the element exists in the DOM. It may still be hidden (`display:none`) or covered.
- **`visibility_of_element_located`**: it exists **and** is displayed, with a size greater than zero. It is the right condition for reading a text.
- **`element_to_be_clickable`**: it is visible **and** enabled (no `disabled`). It is the right condition before a click.
- **For the tester**: choose the condition that describes exactly what you are about to do. To read a text, wait for visibility. To click, wait for it to be clickable. Presence alone is enough only for elements you don't touch (for example, counting rows).

| Condition (`EC.`) | Waits until... | Returns |
|---|---|---|
| `presence_of_element_located(loc)` | the element exists in the DOM | the element |
| `visibility_of_element_located(loc)` | the element is visible | the element |
| `element_to_be_clickable(loc)` | the element is visible and enabled | the element |
| `invisibility_of_element_located(loc)` | the element has disappeared or is hidden | `True` / the element |
| `presence_of_all_elements_located(loc)` | at least one element exists | the list |
| `text_to_be_present_in_element(loc, text)` | the element's text contains `text` | `True` |
| `url_contains(fragment)` / `title_is(t)` | the URL contains the fragment / the title is exactly `t` | `True` |
| `staleness_of(element)` | the old element has been removed from the DOM | `True` |
| `number_of_windows_to_be(n)` | exactly `n` windows are open | `True` |
| `alert_is_present()` | a native alert has appeared | the alert |
| `frame_to_be_available_and_switch_to_it(loc)` | the iFrame exists, and the driver has entered it | `True` |
| `any_of(c1, c2, ...)` / `all_of(...)` / `none_of(...)` | combines conditions (Selenium 4) | the first result / the list / `True` |

![Photo 4 — An LED traffic light on red](/images/sessions/python-for-testing/photos/py_s9_traffic_light.jpg)
<span class="image-caption">**Photo 4** — An LED traffic light on red. A driver doesn't set off “after 30 seconds”, but when the light turns green. Every `expected_condition` is such a traffic light: a precise, checked state, not a duration. Source: Kevin Payravi, Wikimedia Commons, licence CC BY-SA 4.0.</span>

### 4.4 Practice: the two kinds of dynamic loading

The-internet has two pages created exactly for this topic. We checked them live: both have a **Start** button, and after a few seconds of loading the text “Hello World!” appears. The difference is subtle and very instructive:

| Page | The initial state of `#finish` | The correct condition |
|---|---|---|
| `/dynamic_loading/1` | exists in the DOM, but is **hidden** (`display:none`) | `visibility_of_element_located` |
| `/dynamic_loading/2` | **does not exist** in the DOM until loading finishes | `visibility_of_element_located` (or `presence_...` if you only count) |

```python
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.wait import WebDriverWait

driver = webdriver.Chrome()
try:
    wait = WebDriverWait(driver, 10)
    driver.get("https://the-internet.herokuapp.com/dynamic_loading/1")
    driver.find_element(By.CSS_SELECTOR, "#start button").click()

    # Wrong: the element already exists (hidden), so “presence” is satisfied immediately
    hidden = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "#finish h4")))
    print(repr(hidden.text))         # → ''  (the text of a hidden element is empty)

    # Right: we wait for it to become visible
    shown = wait.until(EC.visibility_of_element_located((By.CSS_SELECTOR, "#finish h4")))
    print(shown.text)                # → Hello World!
finally:
    driver.quit()
```

The first wait “succeeds” instantly, because the hidden element exists from the start, and `text` returns an empty string, because Selenium reports only **visible** text. A test checking `hidden.text == "Hello World!"` would fail, while one that only checks that the element “exists” would pass without having tested anything.

### 4.5 Your own conditions

Any object that can be called with the driver and returns a “truthy” value when ready can be a condition: a function, a `lambda` or a class with a `__call__` method. For the PIM table, for example, we want “at least N rows”:

```python
class rows_at_least:
    """Custom condition: at least `n` rows in the table. Returns the list, so you can use it directly."""

    def __init__(self, locator, n):
        self.locator, self.n = locator, n

    def __call__(self, driver):
        rows = driver.find_elements(*self.locator)
        return rows if len(rows) >= self.n else False


class FakeTableDriver:
    """The table fills up gradually: a new row every 0.5 s, at most 5."""

    def __init__(self, clock):
        self.clock = clock

    def find_elements(self, by, value):
        return ["row"] * min(5, int(self.clock.now / 0.5))


clock = FakeClock()
rows = MiniWait(FakeTableDriver(clock), timeout=10, clock=clock).until(
    rows_at_least(("css selector", ".oxd-table-card"), 3))
print(len(rows), "rows after", clock.now, "s")
# → 3 rows after 1.5 s
```

With real Selenium, the same class is used in exactly the same way: `WebDriverWait(driver, 10).until(rows_at_least((By.CSS_SELECTOR, ".oxd-table-card"), 3))`. For short conditions, a `lambda` is enough:

```python
from selenium.webdriver.common.by import By
from selenium.webdriver.support.wait import WebDriverWait

wait = WebDriverWait(driver, 10)
# The “(N) Records Found” text above the PIM table, checked live: “(2) Records Found”
records = wait.until(lambda d: d.find_element(
    By.CSS_SELECTOR, ".orangehrm-horizontal-padding span.oxd-text").text)
print(records)
```

#### 🕵️ The Tester's Eye: present does not mean ready

The most frequent mistake with explicit waits is not their absence, but **the wrong condition**. `presence_of_element_located` before a click leads to `ElementClickInterceptedException` when a spinner is still over the button, and before reading a text it leads to an empty string. When a test fails “sometimes” even though it has waits, first check whether it waits for the state that matches the action that follows.

#### 🧪 Reflection Exercise

On `/dynamic_loading/2`, the `#finish` element does not exist until loading finishes. What happens if you use `presence_of_element_located` there? Is it enough? In what situation would it become a problem? Think of a page in which the element appears in the DOM before its entry animation has finished.

## Chapter 5: Multiple Windows and Tabs 🖥️

::: info 🧠 Perspective
A link with `target="_blank"`, an “Open the report” button, a sign-in through Google or Microsoft: they all open a new window. The user immediately sees the new window in front. Selenium, on the other hand, **stays in the old window** until you explicitly tell it to move to the new one. Most errors of the “the element is clearly on the screen, but Selenium cannot find it” kind come from here or from iFrames (Chapter 7).
:::


### 5.1 Window identifiers (*window handles*)

WebDriver makes no distinction between windows and tabs: for it, both are “windows”, each with a **unique identifier** (*handle*), a string valid for the whole session.

| Command | What it does |
|---|---|
| `driver.current_window_handle` | The identifier of the window the driver is in **now** |
| `driver.window_handles` | The list of identifiers of all open windows |
| `driver.switch_to.window(handle)` | Moves the driver to the window with that identifier |
| `driver.switch_to.new_window("tab")` / `("window")` | Opens a new tab or window and moves the driver there (Selenium 4) |
| `driver.close()` | Closes the **current** window. The driver stays “nowhere” until you call `switch_to.window` |
| `driver.quit()` | Closes all the windows and the session |

![Fig. 6 — The driver stays in the old window until you move it explicitly](/images/sessions/python-for-testing/py_s9_en/fig06_window_handles.png)
<span class="image-caption">**Fig. 6** — The driver stays in the old window until you move it explicitly:</span>

- **Step 1**: on `/windows`, the driver is in the original window (identifier `A`).
- **Step 2**: click on “Click Here”. The browser opens `/windows/new` in window `B` and brings it to the front, **but the driver is still in `A`**.
- **Step 3**: we wait for `number_of_windows_to_be(2)`, compute the new window as a **set difference** and call `switch_to.window(B)`.
- **Step 4**: after the checks, `close()` closes `B`, and `switch_to.window(A)` takes us back home.
- **For the tester**: never assume the order of `window_handles`. Compute the new window as “whatever did not exist before the click”.

### 5.2 Practice on the-internet: `/windows`

On the `/windows` page (checked live), the `h3` heading is “Opening a new window”, and the “Click Here” link has `target="_blank"` and opens `/windows/new`, a page whose title and `h3` are “New Window”:

```python
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.wait import WebDriverWait

driver = webdriver.Chrome()
try:
    wait = WebDriverWait(driver, 10)
    driver.get("https://the-internet.herokuapp.com/windows")
    original = driver.current_window_handle
    known = set(driver.window_handles)

    driver.find_element(By.LINK_TEXT, "Click Here").click()
    wait.until(EC.number_of_windows_to_be(len(known) + 1))
    new_handle = (set(driver.window_handles) - known).pop()
    driver.switch_to.window(new_handle)

    wait.until(EC.title_is("New Window"))
    print(driver.find_element(By.TAG_NAME, "h3").text)    # → New Window

    driver.close()                                         # closes ONLY the new window
    driver.switch_to.window(original)
    print(driver.find_element(By.TAG_NAME, "h3").text)    # → Opening a new window
finally:
    driver.quit()
```

### 5.3 The switching logic, tested without a browser

The logic “find the new window and move into it” deserves its own function, with strict checks. We test it with a simulated browser:

```python
class FakeSwitchTo:
    def __init__(self, browser):
        self.browser = browser

    def window(self, handle):
        if handle not in self.browser.windows:
            raise LookupError(f"no such window: {handle}")
        self.browser.current_window_handle = handle


class FakeBrowser:
    def __init__(self):
        self.windows = {"A": "The Internet"}
        self.current_window_handle = "A"
        self.switch_to = FakeSwitchTo(self)

    @property
    def window_handles(self):
        return list(self.windows)

    @property
    def title(self):
        return self.windows[self.current_window_handle]

    def click_open_link(self):                        # imitates the “Click Here” link (target=_blank)
        self.windows["B"] = "New Window"


def switch_to_new_window(driver, known_handles):
    """Moves into the only window that appeared after `known_handles`. Otherwise, a clear error."""
    new = set(driver.window_handles) - set(known_handles)
    if len(new) != 1:
        raise RuntimeError(f"expected exactly one new window, found {len(new)}")
    handle = new.pop()
    driver.switch_to.window(handle)
    return handle


browser = FakeBrowser()
before = browser.window_handles
browser.click_open_link()
print(switch_to_new_window(browser, before), "->", browser.title)
try:
    switch_to_new_window(browser, browser.window_handles)   # no new window
except RuntimeError as e:
    print("Error:", e)
# → B -> New Window
# → Error: expected exactly one new window, found 0
```

#### 🕵️ The Tester's Eye: `window_handles[1]` works... until it doesn't

Many tutorials (and even the Java example in the Selenium documentation) use `window_handles[1]` as “the new window”. In a test with two windows, it usually works. In a test that opens a third window, or that runs in a browser with an extension tab open, the index points to another window. The Python example in the official documentation correctly uses the set difference: `set(driver.window_handles) - {original}`. Do the same.

::: tip 💡 QualiAdept Analogy: “The hotel reception”
Every hotel room has a number, and you hold the key to room 214. If you move to room 305, it is not enough for your luggage to go into 305. **You** have to go there, with the new key. And when you leave 305, you don't automatically return to 214: you have to explicitly ask for the key back. `switch_to.window()` is the walk down the corridor with the right key in your hand.
:::


#### 🧪 Reflection Exercise

What happens if, after `driver.close()`, you call `driver.title` directly, without `switch_to.window(original)`? Form a hypothesis, then check it on your computer. Which exception do you get, and how would you describe it in a bug report to the colleague who wrote the test?

## Chapter 6: Native Alerts and Pop-ups 🔔

::: info 🧠 Perspective
There are two kinds of “windows that appear over the page”, and for Selenium they are completely different things. **Native alerts** (JavaScript's `alert()`, `confirm()`, `prompt()`) are drawn by the browser, are not part of the DOM and block any other interaction until you close them. **HTML dialogs** (modals, cookie banners, OrangeHRM's confirmation windows) are ordinary DOM elements, which you find with normal locators.
:::


### 6.1 Three kinds of native alerts

![Fig. 7 — Alert, confirm, prompt and what you can do with each](/images/sessions/python-for-testing/py_s9_en/fig07_alert_types.png)
<span class="image-caption">**Fig. 7** — Alert, confirm, prompt and what you can do with each:</span>

- **`alert()`**: a message and a single OK button. You read it (`text`) and accept it (`accept()`).
- **`confirm()`**: a message, with OK and Cancel. `accept()` = OK, `dismiss()` = Cancel.
- **`prompt()`**: a message and a text field. `send_keys("...")`, then `accept()` or `dismiss()`.
- **All three** are obtained with `driver.switch_to.alert` (or, more safely, with `WebDriverWait(...).until(EC.alert_is_present())`, which returns the alert itself).
- **For the tester**: while a native alert is open, any other command may raise `UnexpectedAlertPresentException`. And if you ask for an alert that doesn't exist, you get `NoAlertPresentException`.

On the `/javascript_alerts` page (checked live) there are three buttons: “Click for JS Alert”, “Click for JS Confirm” and “Click for JS Prompt”. The alert texts are “I am a JS Alert”, “I am a JS Confirm” and “I am a JS prompt”, and the result of the action appears in the `p#result` paragraph:

| Action | Text in `#result` |
|---|---|
| Alert → OK | You successfully clicked an alert |
| Confirm → OK / Cancel | You clicked: Ok / You clicked: Cancel |
| Prompt → text “QualiAdept” + OK | You entered: QualiAdept |

```python
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.wait import WebDriverWait

driver = webdriver.Chrome()
try:
    wait = WebDriverWait(driver, 10)
    driver.get("https://the-internet.herokuapp.com/javascript_alerts")
    result = (By.ID, "result")

    driver.find_element(By.XPATH, "//button[normalize-space()='Click for JS Confirm']").click()
    alert = wait.until(EC.alert_is_present())
    print(alert.text)                                      # → I am a JS Confirm
    alert.dismiss()                                        # Cancel
    print(driver.find_element(*result).text)               # → You clicked: Cancel

    driver.find_element(By.XPATH, "//button[normalize-space()='Click for JS Prompt']").click()
    alert = wait.until(EC.alert_is_present())
    alert.send_keys("QualiAdept")
    alert.accept()
    print(driver.find_element(*result).text)               # → You entered: QualiAdept
finally:
    driver.quit()
```

### 6.2 The alert flow, tested without a browser

We simulate the `/javascript_alerts` page with the same texts, plus a helper function that handles any kind of alert:

```python
class NoAlertPresentException(Exception):
    """The same idea as selenium.common.exceptions.NoAlertPresentException."""


class FakeAlert:
    def __init__(self, page, kind, text):
        self.page, self.kind, self.text, self.typed = page, kind, text, None

    def send_keys(self, value):
        self.typed = value

    def accept(self):
        self.page.close_alert(self, ok=True)

    def dismiss(self):
        self.page.close_alert(self, ok=False)


class FakeAlertsPage:
    TEXTS = {"alert": "I am a JS Alert", "confirm": "I am a JS Confirm", "prompt": "I am a JS prompt"}

    def __init__(self):
        self.open_alert, self.result = None, ""

    def click(self, kind):
        self.open_alert = FakeAlert(self, kind, self.TEXTS[kind])

    @property
    def alert(self):                                   # like driver.switch_to.alert
        if self.open_alert is None:
            raise NoAlertPresentException("no such alert")
        return self.open_alert

    def close_alert(self, alert, ok):
        if alert.kind == "alert":
            self.result = "You successfully clicked an alert"
        elif alert.kind == "confirm":
            self.result = f"You clicked: {'Ok' if ok else 'Cancel'}"
        else:
            self.result = f"You entered: {alert.typed}" if ok else "You entered: null"
        self.open_alert = None


def handle_alert(page, accept=True, text=None):
    """Reads the alert, optionally types text, then accepts or dismisses it. Returns the alert text."""
    alert = page.alert
    message = alert.text
    if text is not None:
        alert.send_keys(text)
    if accept:
        alert.accept()
    else:
        alert.dismiss()
    return message


page = FakeAlertsPage()
for kind, accept, text in [("alert", True, None), ("confirm", False, None), ("prompt", True, "QualiAdept")]:
    page.click(kind)
    print(f"{handle_alert(page, accept, text):<18} -> {page.result}")
try:
    page.alert
except NoAlertPresentException as e:
    print("After closing:", e)
# → I am a JS Alert    -> You successfully clicked an alert
# → I am a JS Confirm  -> You clicked: Cancel
# → I am a JS prompt   -> You entered: QualiAdept
# → After closing: no such alert
```

> 💡 Did you know? When the user presses Cancel, the JavaScript `prompt()` function returns `null`, not an empty string. In the simulation we assumed that the page displays this value as it is (“You entered: null”). On the real site, check the assumption in the exercise at the end of the chapter: it is exactly the kind of detail a good tester doesn't take for granted without seeing it.

### 6.3 HTML pop-ups: they are not alerts

A cookie banner, an application's “Are you sure?” confirmation window or a notification *toast* are **HTML elements**. On them, `switch_to.alert` raises `NoAlertPresentException`, because the browser has no alert open. You treat them like any other element: wait for them to be visible, click the right button, then wait for them to disappear. On OrangeHRM we saw such an element live: the notification container `div.oxd-toast-container`, permanently present on the page, in which the application shows its short success or error messages.

| | Native alert | HTML pop-up (modal, banner, toast) |
|---|---|---|
| Who draws it | The browser | The application, in the DOM |
| How you find it | `driver.switch_to.alert` / `EC.alert_is_present()` | Ordinary locators |
| Blocks the page | Yes, completely | Sometimes visually (overlay), not for WebDriver |
| The typical error | `UnexpectedAlertPresentException` | `ElementClickInterceptedException` |
| Can be inspected in DevTools | No | Yes |

::: tip 💡 QualiAdept Analogy: “The doorman at the entrance”
A native alert is like the doorman who stops you at the entrance of the building: until you answer him, you don't go any further, however much you insist. An HTML pop-up is a poster stuck on the office door: you see it, you can read it, you can move it aside, but it is part of the building. Selenium talks to the doorman through a special channel (`switch_to.alert`) and reads the poster like any other object in the room.
:::


#### 🕵️ The Tester's Eye: the alert that “doesn't appear” in CI

Some alerts appear with a small delay, after a request to the server. A test that calls `driver.switch_to.alert` immediately after the click may get `NoAlertPresentException` only on the slower CI server. The solution is not a `sleep`, but `wait.until(EC.alert_is_present())`. The official Selenium documentation uses exactly this pattern in all its alert examples.

#### 🧪 Reflection Exercise

On `/javascript_alerts`, open the prompt and press **Cancel** (`dismiss()`). Which text appears in `#result`? Compare it with our simulation. Then write a test that checks this case, and think: is it a bug in the page or acceptable behaviour? How would you report it?

## Chapter 7: iFrames: Pages within Pages 🧩

::: info 🧠 Perspective
An `<iframe>` is a complete HTML document, with its own DOM, embedded in another page: a text editor (TinyMCE, CKEditor), a map, a payment form, a chat widget. For the browser they are two separate documents. Selenium searches **only in the current document**, so an element inside an iFrame is invisible to `find_element` until you “enter” that iFrame.
:::


### 7.1 The basic commands

| Command | What it does |
|---|---|
| `driver.switch_to.frame(element)` | Enters the iFrame given as a `WebElement` (the recommended form) |
| `driver.switch_to.frame("name_or_id")` | Enters by the `name` or `id` attribute |
| `driver.switch_to.frame(0)` | Enters by index (fragile, avoid it) |
| `driver.switch_to.parent_frame()` | Goes up one level only |
| `driver.switch_to.default_content()` | Returns to the main document, from anywhere |
| `EC.frame_to_be_available_and_switch_to_it(loc)` | Waits for the iFrame **and** enters it |

![Fig. 8 — The frame tree of /nested_frames](/images/sessions/python-for-testing/py_s9_en/fig08_frame_tree.png)
<span class="image-caption">**Fig. 8** — The frame tree of `/nested_frames` (checked live):</span>

- **The main document** contains two frames: `frame-top` and `frame-bottom` (the text “BOTTOM”).
- **`frame-top`** in turn contains three frames: `frame-left`, `frame-middle` (with `div#content` “MIDDLE”) and `frame-right`.
- **To read “MIDDLE”**: you enter `frame-top`, then `frame-middle`. To reach “BOTTOM”, you go out to the main document (`default_content()`) and enter `frame-bottom`.
- **For the tester**: in DevTools, an iFrame appears as a new `#document` node in the tree. If your element sits under such a node, you need `switch_to.frame`.

### 7.2 Practice: the TinyMCE editor on `/iframe`

On `/iframe` (checked live), the editor is the iFrame `iframe#mce_0_ifr` (titled “Rich Text Area”), which appears after the page loads. Inside it, the editable content is `body#tinymce`, with the paragraph “Your content goes here.”:

```python
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.wait import WebDriverWait

driver = webdriver.Chrome()
try:
    wait = WebDriverWait(driver, 10)
    driver.get("https://the-internet.herokuapp.com/iframe")
    print(driver.find_elements(By.ID, "tinymce"))           # → []  (we are outside the iFrame)

    wait.until(EC.frame_to_be_available_and_switch_to_it((By.ID, "mce_0_ifr")))
    print(driver.find_element(By.ID, "tinymce").text)       # → Your content goes here.

    driver.switch_to.default_content()
    print(driver.find_element(By.TAG_NAME, "h3").text)      # → An iFrame containing the TinyMCE WYSIWYG Editor

    driver.get("https://the-internet.herokuapp.com/nested_frames")
    driver.switch_to.frame("frame-top")
    driver.switch_to.frame("frame-middle")
    print(driver.find_element(By.ID, "content").text)       # → MIDDLE
    driver.switch_to.default_content()
    driver.switch_to.frame("frame-bottom")
    print(driver.find_element(By.TAG_NAME, "body").text)    # → BOTTOM
finally:
    driver.quit()
```

### 7.3 A guaranteed way out of the iFrame: a *context manager*

The most frequent mistake with iFrames is not getting in, but **forgetting to get out**: a step fails inside the iFrame, and the next command searches the wrong document. In Session 6 you saw how `yield` guarantees the clean-up in a *fixture*. The same mechanism, with `contextlib.contextmanager`, guarantees the exit from the iFrame:

```python
from contextlib import contextmanager


class FakeFrameSwitch:
    def __init__(self, driver):
        self.driver = driver

    def frame(self, ref):
        self.driver.context.append(ref)

    def default_content(self):
        self.driver.context.clear()


class FakeFrameDriver:
    def __init__(self):
        self.context = []                     # an empty list = the main document
        self.switch_to = FakeFrameSwitch(self)

    def where(self):
        return " > ".join(["document"] + self.context)


@contextmanager
def inside_frame(driver, frame_ref):
    """Enters the iFrame and guarantees the return to the main document, even if the block fails."""
    driver.switch_to.frame(frame_ref)
    try:
        yield driver
    finally:
        driver.switch_to.default_content()


drv = FakeFrameDriver()
with inside_frame(drv, "mce_0_ifr"):
    print("Inside:", drv.where())
try:
    with inside_frame(drv, "frame-top"):
        drv.switch_to.frame("frame-middle")
        print("Inside:", drv.where())
        raise AssertionError("a check failed inside the iFrame")
except AssertionError:
    pass
print("After: ", drv.where())
# → Inside: document > mce_0_ifr
# → Inside: document > frame-top > frame-middle
# → After:  document
```

![Photo 5 — Matryoshka dolls](/images/sessions/python-for-testing/photos/py_s9_matryoshka.jpg)
<span class="image-caption">**Photo 5** — Matryoshka dolls. Each doll contains another one, just as an iFrame contains a whole document, which can in turn contain other iFrames. To reach the little one, you open all the ones around it, one by one. Source: Wilfredo Rodríguez (Wilfredor), Wikimedia Commons, licence CC0.</span>

::: tip 💡 QualiAdept Analogy: “The Matryoshka”
The little doll exists, you know it, but you cannot touch it while it is shut inside the others. You open them one by one, from the outside in (`switch_to.frame`), and when you are done, you close them again so that you can pick another doll from the shelf (`default_content()`). If you leave one open, next time you look for the wrong doll in the wrong place.
:::


#### 🕵️ The Tester's Eye: `NoSuchElementException` on an element you can see

When DevTools clearly shows you the element, the locator is correct, and Selenium still raises `NoSuchElementException`, check in this order: 1) Is the element in an iFrame? Go up the DOM tree and look for `#document`. 2) Is it in another window or tab? 3) Does it appear only later, so you need a wait? In QualiAdept audits, the first two causes explain most cases of “Selenium doesn't see what I see”.

#### 🧪 Reflection Exercise

Rewrite the `/nested_frames` part of 7.2 using `inside_frame`. Do you need a nested `with`? What would happen if, instead of `default_content()`, the context manager used `parent_frame()`? When would each version be preferable?

## Chapter 8: Dropdowns, Checkboxes and Radio Buttons 🗂️

::: info 🧠 Perspective
Forms are where UI tests spend most of their time. For text fields, `send_keys` is enough. For option lists, however, there are two worlds: the native HTML `<select>` element, for which Selenium offers a dedicated class, and dropdowns “built” from `div`s, like OrangeHRM's, for which that class doesn't work at all.
:::


### 8.1 The native dropdown: the `Select` class

On `/dropdown` (checked live) there is a `select#dropdown` with three options: “Please select an option” (disabled, selected initially, `value=""`), “Option 1” (`value="1"`) and “Option 2” (`value="2"`).

```python
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.select import Select

driver = webdriver.Chrome()
try:
    driver.get("https://the-internet.herokuapp.com/dropdown")
    dropdown = Select(driver.find_element(By.ID, "dropdown"))

    print([o.text for o in dropdown.options])        # → ['Please select an option', 'Option 1', 'Option 2']
    print(dropdown.first_selected_option.text)       # → Please select an option

    dropdown.select_by_visible_text("Option 2")
    print(dropdown.first_selected_option.text)       # → Option 2
    dropdown.select_by_value("1")
    print(dropdown.first_selected_option.get_attribute("value"))   # → 1
    print(dropdown.is_multiple)                      # → None (not a multiple select)
finally:
    driver.quit()
```

| Method / property | What it does | When to use it |
|---|---|---|
| `select_by_visible_text(text)` | Selects by the displayed text | Closest to the user |
| `select_by_value(value)` | Selects by the `value` attribute | When the text is translated or changes |
| `select_by_index(i)` | Selects by position | Rarely: fragile, like any index |
| `options` / `first_selected_option` / `all_selected_options` | Reads the options and the selection | Checks |
| `deselect_by_*` / `deselect_all()` | Deselects | Only for `<select multiple>` |
| `is_multiple` | Tells whether the select allows multiple selection | — |

The official documentation adds two useful points. Since Selenium 4.5 you cannot create a `Select` object on a disabled `<select>`, and an attempt to select a disabled **option** raises an exception.

### 8.2 The dropdown built from `div`s: OrangeHRM

The PIM filter in OrangeHRM has four lists (Employment Status, Include, Job Title, Sub Unit) and **not a single `<select>` element**. We checked the structure live: a `div.oxd-select-text-input` which, on a real click, opens a `div[role=listbox].oxd-select-dropdown` with `div[role=option]` options: “-- Select --”, “Freelance”, “Full-Time Contract”, “Full-Time Permanent”, “Full-Time Probation”. After an option is chosen, the list closes and the field shows the chosen text.

![Fig. 9 — Native dropdown vs. a dropdown built from divs](/images/sessions/python-for-testing/py_s9_en/fig09_native_vs_custom_dropdown.png)
<span class="image-caption">**Fig. 9** — Native dropdown vs. a dropdown built from `div`s:</span>

- **Left, native `<select>`**: the options are always in the DOM, as `<option>` elements. The `Select` class picks them directly, without opening the list.
- **Right, OrangeHRM**: the options **don't exist** in the DOM until the click. The list is created by JavaScript, positioned over the page and destroyed when it closes.
- **The steps for the right-hand version**: click the field → wait for the list (`role=listbox`) → click the option with the wanted text → wait for the list to close → check the text shown in the field.
- **For the tester**: `Select(div)` raises `UnexpectedTagNameException`, because the class works only on `<select>` elements. For everything else you need your own Page Object (Challenge 4).

```python
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.wait import WebDriverWait

# We assume a logged-in driver, on the PIM > Employee List page
wait = WebDriverWait(driver, 10)
group = ("//label[normalize-space()='Employment Status']/ancestor::div"
         "[contains(concat(' ', normalize-space(@class), ' '), ' oxd-input-group ')]")
field = (By.XPATH, group + "//div[contains(concat(' ', normalize-space(@class), ' '), ' oxd-select-text-input ')]")
option = (By.XPATH, "//div[@role='listbox']//div[@role='option'][normalize-space()='Full-Time Permanent']")

wait.until(EC.element_to_be_clickable(field)).click()            # opens the list
wait.until(EC.element_to_be_clickable(option)).click()           # picks the option
wait.until(EC.invisibility_of_element_located((By.CSS_SELECTOR, "div[role='listbox']")))
print(driver.find_element(*field).text)                          # → Full-Time Permanent
```

> 💡 Did you know? While checking this course, we tried to open the OrangeHRM dropdown with a “synthetic” JavaScript click (`element.click()`), and the list did **not** open. With a real mouse click, it opened immediately. The component listens for mouse events that a JavaScript click does not produce. Selenium sends real clicks, through the WebDriver protocol, which is why the code above works. Keep this detail in mind for Chapter 9.

### 8.3 Checkboxes and radio buttons: idempotent setting

On `/checkboxes` (checked live) there are two checkboxes, and the second one is ticked initially. A click **inverts** the state, so a test that “clicks the checkbox to tick it” unticks it if it was already ticked. The solution is an **idempotent** function: you can call it any number of times, with the same result.

```python
class FakeCheckbox:
    def __init__(self, checked):
        self.checked, self.clicks = checked, 0

    def is_selected(self):
        return self.checked

    def click(self):
        self.checked, self.clicks = not self.checked, self.clicks + 1


def set_checkbox(element, wanted):
    """Brings the checkbox into the wanted state. Clicks only if needed."""
    if element.is_selected() != wanted:
        element.click()
    return element.is_selected()


boxes = [FakeCheckbox(False), FakeCheckbox(True)]          # as on /checkboxes: the second one is ticked
print([set_checkbox(b, True) for b in boxes], [b.clicks for b in boxes])
print([set_checkbox(b, True) for b in boxes], [b.clicks for b in boxes])
# → [True, True] [1, 0]
# → [True, True] [1, 0]
```

The second call makes no click at all, because the state is already the wanted one. The same function works unchanged with real Selenium elements, which have exactly the `is_selected()` and `click()` methods. Radio buttons are handled the same way, with one difference: a radio cannot be unticked with a click, only by choosing another radio in the same group.

#### 🕵️ The Tester's Eye: the hidden checkbox

In many component libraries (including the one used by OrangeHRM), the real `<input type="checkbox">` is visually hidden, and on screen you see a styled label. A direct click on the `input` can give `ElementNotInteractableException`, and a JavaScript one “succeeds” even though the user could never do the same. You click the **visible** element, the one a person would use, and check the state on the `input` with `is_selected()`.

::: tip 💡 QualiAdept Analogy: “The two-position light switch”
You are asked: “make sure the light is on”. You don't press the switch blindly, because if it was already on, you have just turned it off. You look at the bulb first. That is what `set_checkbox` does: it looks at the state, then acts only if necessary.
:::


#### 🧪 Reflection Exercise

Write a version of `set_checkbox` for a group of radio buttons, `choose_radio(radios, value)`, which chooses the radio with the given `value` attribute and then checks that **only** that one is selected. What should the function do if the value doesn't exist in the group?

## Chapter 9: JavaScript Executor: Scrolling and Other Tricks 📜

::: info 🧠 Perspective
`driver.execute_script()` runs JavaScript code directly in the page and gives you back the result in Python. It is a powerful tool, useful for scrolling, for reading information WebDriver does not expose and for diagnosis. Used badly, it is a shortcut that makes tests pass where the real user would get stuck.
:::


### 9.1 `execute_script`: arguments and return values

```python
from selenium.webdriver.common.by import By

# Return values: numbers, strings, lists, dictionaries, even elements
print(driver.execute_script("return document.readyState"))            # → complete
print(driver.execute_script("return window.innerWidth > 1000"))        # → True (with --window-size=1920,1080)

# The arguments reach JavaScript as arguments[0], arguments[1], ...
button = driver.find_element(By.CSS_SELECTOR, "button[type='submit']")
print(driver.execute_script("return arguments[0].innerText.trim()", button))   # → Login
```

![Fig. 10 — The journey of an execute_script call](/images/sessions/python-for-testing/py_s9_en/fig10_js_executor.png)
<span class="image-caption">**Fig. 10** — The journey of an `execute_script` call:</span>

- **Python** sends the script and the arguments. A `WebElement` is passed as a reference (the same W3C key as in Session 8).
- **The browser** runs the script as a function. The elements become real DOM nodes in `arguments[...]`.
- **The `return` value** comes back as JSON and becomes an `int`, `str`, `list`, `dict` or `WebElement` in Python.
- **For the tester**: without `return`, the result is `None`. It is the most frequent mistake on first contact with `execute_script`.

### 9.2 Scrolling the page

Selenium scrolls to the element automatically before `click()` and `send_keys()`. You need explicit scrolling in three situations: elements loaded “lazily” (*lazy loading*) when you scroll, screenshots of a particular area and pages with fixed navigation bars that cover the element after the automatic scroll.

```python
from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.common.by import By

footer = driver.find_element(By.TAG_NAME, "footer")

# Option 1: JavaScript, the element ends up in the middle of the screen
driver.execute_script("arguments[0].scrollIntoView({block: 'center'});", footer)

# Option 2: scroll by a number of pixels
driver.execute_script("window.scrollBy(0, 600);")
print(driver.execute_script("return window.pageYOffset"))

# Option 3: the Actions API (Selenium 4), scrolling “like the mouse wheel”
ActionChains(driver).scroll_to_element(footer).perform()
```

The official documentation points out an important detail for Option 3: the Actions API does **not** scroll automatically before its actions, so `scroll_to_element` is needed when the element is off-screen. Option 1 is more precise (you choose where the element ends up), and Option 3 is the closest to a real user.

### 9.3 The JavaScript click: when it is cheating

`driver.execute_script("arguments[0].click()", element)` “succeeds” even when the element is hidden, covered by a spinner or visually disabled. That is exactly what makes it dangerous: the test passes, and the real user, who **cannot** press the button, is stuck. Moreover, you saw in Chapter 8 that some components (the OrangeHRM dropdown) **do not react** to a synthetic click, so the test can fail for reasons that have nothing to do with the application.

| Situation | Real click (`element.click()`) | JavaScript click |
|---|---|---|
| A button covered by a spinner | `ElementClickInterceptedException`: **the right signal** | Passes: hides the problem |
| A hidden button (`display:none`) | `ElementNotInteractableException`: **the right signal** | Passes: tests something impossible for a person |
| The OrangeHRM dropdown | Works (checked live) | The list doesn't open (checked live) |
| An element under a fixed bar after scrolling | May be intercepted | Passes |
| QualiAdept recommendation | **The default** | Only documented, with a comment explaining why |

::: tip 💡 QualiAdept Analogy: “The building manager's master key”
The building manager has a key that opens any door, even those blocked by furniture or a power cut. If you test access to the offices with his key, the report says “all the doors open”, and the next day the employees can't get in. The JavaScript click is the master key: useful for maintenance, but a lie when you claim to be testing the user experience.
:::


#### 🕵️ The Tester's Eye: `execute_script` in AI suggestions

When a test fails with `ElementClickInterceptedException`, AI assistants very often propose the “fix” `driver.execute_script("arguments[0].click();", el)`. The error disappears and the test turns green. In fact, the test had just **found** a problem (an overlay, a spinner that doesn't go away, a layout broken at a certain resolution), and you have told it to be quiet. Ask yourself first: what is covering the button, and why?

#### 🧪 Reflection Exercise

On the OrangeHRM login page, run `driver.execute_script("return document.title")` and `driver.title`. Are they identical? Then write a script that returns, in a single call, a dictionary with the window width, the scroll position and the number of buttons on the page. What type does the result have in Python?

## Chapter 10: Automatic Screenshots on Failure 📸

::: info 🧠 Perspective
A UI test that fails at 3 a.m. on the CI server leaves behind only a message: `TimeoutException: The Login button did not become clickable`. What was on the screen at that moment? A maintenance banner, a 500 error, a half-loaded page, an unexpected pop-up? Without a screenshot, you try to reproduce a moment that will not happen again. With a 20-line pytest *hook*, every failure saves its own evidence.
:::


### 10.1 The capture methods

| Method | What it saves |
|---|---|
| `driver.save_screenshot("path.png")` | The visible area of the window, as a PNG file. Returns `True` or `False` |
| `driver.get_screenshot_as_png()` | The same image, as `bytes` (useful for HTML or Allure reports) |
| `element.screenshot("path.png")` | Only the element |
| `driver.page_source` | The page HTML, at the moment of the call |

### 10.2 How a *fixture* finds out that the test failed

A *fixture* (Session 6) does not know by default whether the test it served passed or failed. The official pytest documentation describes, in the section “Making test result information available in fixtures”, an exact pattern for this: a `pytest_runtest_makereport` *hook* that saves the result of each phase (`setup`, `call`, `teardown`) into `item.stash`, from where the *fixture* reads it after `yield`.

![Fig. 11 — How the test result reaches the driver fixture](/images/sessions/python-for-testing/py_s9_en/fig11_screenshot_hook.png)
<span class="image-caption">**Fig. 11** — How the test result reaches the `driver` fixture:</span>

- **1. Setup**: the *fixture* starts the browser and calls `yield`.
- **2. Call**: the test runs. At the end, pytest builds a report (`passed` / `failed` / `skipped`).
- **3. The `pytest_runtest_makereport` hook** receives the report and saves it in `item.stash[phase_report_key]["call"]`.
- **4. Teardown**: the code after `yield` reads the report. If the `call` phase failed, it saves the screenshot and the HTML, **then** closes the browser.
- **For the tester**: the order matters. The screenshot must be taken **before** `driver.quit()`, otherwise there is nothing left to capture.

### 10.3 The complete `conftest.py`

```python
# conftest.py  (the Session 9 version)
import os
import re
from datetime import datetime
from pathlib import Path

import pytest
from pytest import CollectReport, StashKey
from selenium import webdriver

ARTIFACTS = Path("artifacts")
phase_report_key = StashKey[dict[str, CollectReport]]()


@pytest.hookimpl(wrapper=True, tryfirst=True)
def pytest_runtest_makereport(item, call):
    rep = yield                                        # let the other hooks build the report
    item.stash.setdefault(phase_report_key, {})[rep.when] = rep
    return rep


def _safe_name(nodeid):
    """tests/ui/test_login.py::test_x[chrome] -> test_login__test_x_chrome"""
    path, _, test = nodeid.replace("\\", "/").partition("::")
    module = path.rsplit("/", 1)[-1].removesuffix(".py")
    base = f"{module}__{test.replace('::', '__')}" if test else module
    return re.sub(r"[^A-Za-z0-9_-]", "_", base).rstrip("_")[:80]


@pytest.fixture
def driver(request):
    options = webdriver.ChromeOptions()
    if os.getenv("HEADLESS", "1") == "1":
        options.add_argument("--headless=new")
    options.add_argument("--window-size=1920,1080")
    options.add_argument("--lang=en-US")
    drv = webdriver.Chrome(options=options)
    yield drv

    report = request.node.stash.get(phase_report_key, {})
    if "call" in report and report["call"].failed:
        ARTIFACTS.mkdir(exist_ok=True)
        stem = ARTIFACTS / f"{_safe_name(request.node.nodeid)}__{datetime.now():%Y%m%d-%H%M%S}"
        drv.save_screenshot(f"{stem}.png")
        Path(f"{stem}.html").write_text(drv.page_source, encoding="utf-8")
        print(f"\n[QualiAdept] Evidence saved: {stem}.png / .html")
    drv.quit()
```

A few details, all checked against the pytest documentation:

- `@pytest.hookimpl(wrapper=True)` is the modern form of “wrapper” *hooks*: `yield` returns the report built by pytest, which you save and pass on with `return`.
- `StashKey` is the official mechanism through which plugins and `conftest.py` attach data to a test, without inventing new attributes on the object.
- We use `stash.get(..., {})`, not `stash[...]`, so that the *fixture* does not fail if, for some unforeseen reason, the report is missing.

The decision logic in the *fixture* can be tested without pytest and without a browser:

```python
class Report:
    """A minimal report: in pytest, the real object has many more fields."""

    def __init__(self, failed):
        self.failed = failed


def should_capture(reports):
    """Capture only if the test itself (the `call` phase) failed."""
    return "call" in reports and reports["call"].failed


print(should_capture({"setup": Report(failed=False), "call": Report(failed=True)}))    # failed test
print(should_capture({"setup": Report(failed=False), "call": Report(failed=False)}))   # passed test
print(should_capture({"setup": Report(failed=True)}))                                  # the setup failed
# → True
# → False
# → False
```

In the last case, the test never even started: the preparation failed (for example, the browser didn't start). A screenshot would have nothing to show, and if `driver` was never created, you would have nothing to take it with.

### 10.4 Running it and the result

```bash
pytest -m ui -v
# For a failed test, in the console:
# [QualiAdept] Evidence saved: artifacts/test_login__test_wrong_password_shows_error__20261204-101500.png / .html
```

Add `artifacts/` to `.gitignore`. In Session 10, the GitHub Actions pipeline will automatically upload this folder as a run *artifact*, so that you can download the evidence straight from the GitHub interface.

#### 🕵️ The Tester's Eye: the screenshot that shows nothing

A screenshot taken in headless mode, in an 800×600 window, may show only the “hamburger” menu and half a form. Fix the window size (`--window-size`, Session 8) and **also** save `page_source`: the HTML shows you the hidden elements, the error messages in the DOM and the exact state of the fields, which the image cannot show.

::: tip 💡 QualiAdept Analogy: “The aircraft's black box”
An aircraft does not record its flight parameters only when it thinks it is about to have an incident. It records them all the time, and after an incident the black box is the first thing people look for. The capture *hook* is the black box of your suite: it costs you nothing when the tests pass, and it tells you exactly what happened when they fail.
:::


#### 🧪 Reflection Exercise

Change the *fixture* so that it also saves the evidence when the `setup` phase fails for a test that already uses the driver (for example, another *fixture* that logs into OrangeHRM). Which extra check do you need to add? What happens if `webdriver.Chrome()` itself raised the exception?

## Chapter 11: Practice: A Framework that Knows How to Wait 🧪

::: info 🧠 Perspective
We have gathered all the pieces: explicit waits, windows, alerts, iFrames, dropdowns, scrolling and automatic evidence on failure. Now we put them where they belong: in Page Objects. The tests stay short and written in the user's language. All the synchronisation lives in a single place, `WebBasePage`, and every page knows by itself how to wait on it.
:::


### 11.1 The QualiAdept Decision Matrix: which wait do I choose?

| What you are about to do | The right condition | Example in the framework |
|---|---|---|
| Click a button or a link | `element_to_be_clickable` | `WebBasePage.click()` |
| Read a text | `visibility_of_element_located` | `WebBasePage.text_of()` |
| Type into a field | `visibility_of_element_located` | `WebBasePage.type()` |
| Wait for a spinner or a list to disappear | `invisibility_of_element_located` | `WebBasePage.wait_gone()` |
| Wait for a table to reload | `staleness_of(old_row)` + the loader disappearing | `PimPage.search()` |
| Wait for a new window | `number_of_windows_to_be(n)` | `WindowsPage.open_new_window()` |
| Wait for a native alert | `alert_is_present()` | `AlertsPage._trigger()` |
| Enter an iFrame | `frame_to_be_available_and_switch_to_it` | `IframePage.editor_text()` |
| Check navigation | `url_contains` / `title_is` | `WebBasePage.wait_url_contains()` |
| None of the above | A custom condition (a class with `__call__`, or a `lambda`) | `rows_at_least` (Ch. 4.5) |

### 11.2 The project structure

```text
qualiadept-python-for-testing/
├── pytest.ini
├── conftest.py                       # driver + the capture-on-failure hook (Ch. 10.3)
├── src/
│   └── pages/
│       ├── web_base_page.py          # WebBasePage v2: a wait for every action
│       ├── login_page.py             # from Session 8, unchanged
│       ├── dashboard_page.py         # from Session 8, unchanged
│       ├── pim_page.py               # PimPage: div dropdowns, search with a reloading table
│       └── internet_pages.py         # the-internet: alerts, windows, iFrame, dropdown, checkbox, dynamic loading
└── tests/
    └── ui/
        ├── test_login.py             # from Session 8
        ├── test_advanced_interactions.py
        └── test_pim_filters.py
```

![Fig. 12 — The framework after Session 9](/images/sessions/python-for-testing/py_s9_en/fig12_pom_s9.png)
<span class="image-caption">**Fig. 12** — The framework after Session 9:</span>

- **The tests** stay short and describe only what the user does and what they must see.
- **The pages** know where the elements are and how to wait on each page: alerts, windows, iFrames, dropdowns.
- **`WebBasePage` v2** puts an explicit wait, with a message, before every action.
- **`conftest.py`** starts the browser and, on failure, saves the screenshot and the HTML into `artifacts/`.
- **For the tester**: when a page becomes slower or changes its structure, you change a single class, and the tests stay untouched.

```ini
# pytest.ini
[pytest]
pythonpath = src
testpaths = tests
markers =
    ui: tests that start a real browser (slower)
```

### 11.3 `WebBasePage`, version 2

```python
# src/pages/web_base_page.py  (the Session 9 version)
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.wait import WebDriverWait


class WebBasePage:
    BASE_URL = "https://opensource-demo.orangehrmlive.com"
    PATH = "/"

    def __init__(self, driver, timeout=10):
        self.driver = driver
        self.wait = WebDriverWait(driver, timeout)

    def open(self):
        self.driver.get(self.BASE_URL + self.PATH)
        return self

    def find(self, locator):
        return self.wait.until(EC.visibility_of_element_located(locator), f"{locator} did not become visible")

    def find_all(self, locator):
        return self.driver.find_elements(*locator)

    def click(self, locator):
        self.wait.until(EC.element_to_be_clickable(locator), f"{locator} did not become clickable").click()

    def type(self, locator, text):
        field = self.find(locator)
        field.send_keys(Keys.CONTROL, "a")
        field.send_keys(Keys.BACKSPACE)
        field.send_keys(text)

    def text_of(self, locator):
        return self.find(locator).text

    def wait_gone(self, locator):
        self.wait.until(EC.invisibility_of_element_located(locator), f"{locator} did not disappear")

    def wait_url_contains(self, fragment):
        self.wait.until(EC.url_contains(fragment), f"the URL does not contain {fragment!r}")

    def scroll_into_view(self, element):
        self.driver.execute_script("arguments[0].scrollIntoView({block: 'center'});", element)
        return element
```

Three things changed compared with Session 8. Every wait now has a **message** that appears in the report. The `wait_gone()` and `wait_url_contains()` methods have appeared. And scrolling has a single implementation, used by all the pages. `LoginPage` and `DashboardPage` from Session 8 work unchanged on top of this version.

### 11.4 The-internet pages

```python
# src/pages/internet_pages.py
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.select import Select

from pages.web_base_page import WebBasePage


class InternetPage(WebBasePage):
    BASE_URL = "https://the-internet.herokuapp.com"


class AlertsPage(InternetPage):
    PATH = "/javascript_alerts"
    RESULT = (By.ID, "result")

    def _trigger(self, button_text):
        self.click((By.XPATH, f"//button[normalize-space()='{button_text}']"))
        return self.wait.until(EC.alert_is_present(), "the alert did not appear")

    def accept_alert(self):
        alert = self._trigger("Click for JS Alert")
        text = alert.text
        alert.accept()
        return text

    def answer_confirm(self, accept):
        alert = self._trigger("Click for JS Confirm")
        text = alert.text
        if accept:
            alert.accept()
        else:
            alert.dismiss()
        return text

    def answer_prompt(self, answer):
        alert = self._trigger("Click for JS Prompt")
        alert.send_keys(answer)
        alert.accept()

    def result(self):
        return self.text_of(self.RESULT)


class WindowsPage(InternetPage):
    PATH = "/windows"
    LINK = (By.LINK_TEXT, "Click Here")
    HEADING = (By.TAG_NAME, "h3")

    def open_new_window(self):
        original = self.driver.current_window_handle
        known = set(self.driver.window_handles)
        self.click(self.LINK)
        self.wait.until(EC.number_of_windows_to_be(len(known) + 1), "the new window did not open")
        new_handle = (set(self.driver.window_handles) - known).pop()
        self.driver.switch_to.window(new_handle)
        return original, new_handle

    def heading(self):
        return self.text_of(self.HEADING)


class IframePage(InternetPage):
    PATH = "/iframe"
    FRAME = (By.ID, "mce_0_ifr")
    BODY = (By.ID, "tinymce")

    def editor_text(self):
        self.wait.until(EC.frame_to_be_available_and_switch_to_it(self.FRAME), "the editor iFrame is missing")
        try:
            return self.text_of(self.BODY)
        finally:
            self.driver.switch_to.default_content()


class DropdownPage(InternetPage):
    PATH = "/dropdown"
    SELECT = (By.ID, "dropdown")

    def choose(self, visible_text):
        Select(self.find(self.SELECT)).select_by_visible_text(visible_text)

    def selected(self):
        return Select(self.find(self.SELECT)).first_selected_option.text


class CheckboxesPage(InternetPage):
    PATH = "/checkboxes"
    BOXES = (By.CSS_SELECTOR, "#checkboxes input[type='checkbox']")

    def states(self):
        self.find(self.BOXES)
        return [box.is_selected() for box in self.find_all(self.BOXES)]

    def set_state(self, index, wanted):
        box = self.find_all(self.BOXES)[index]
        if box.is_selected() != wanted:
            box.click()


class DynamicLoadingPage(InternetPage):
    PATH = "/dynamic_loading/1"
    START = (By.CSS_SELECTOR, "#start button")
    FINISH = (By.CSS_SELECTOR, "#finish h4")

    def start_and_read(self):
        self.click(self.START)
        return self.text_of(self.FINISH)              # text_of() waits for visibility, not just presence
```

### 11.5 `PimPage`: dropdowns built from `div`s and a table that reloads

All the locators below were checked live. The table header has the columns `["", "Id", "First (& Middle) Name", "Last Name", "Job Title", "Employment Status", "Sub Unit", "Supervisor", "Actions"]`, so “Employment Status” is the column with index 5. After **Search**, the old rows are removed from the DOM, `.oxd-table-loader` appears, and then the new rows.

```python
# src/pages/pim_page.py
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC

from pages.web_base_page import WebBasePage


def has_class(name):
    """XPath predicate for a whole class (Session 8, Ch. 6.4)."""
    return f"contains(concat(' ', normalize-space(@class), ' '), ' {name} ')"


class PimPage(WebBasePage):
    PATH = "/web/index.php/pim/viewEmployeeList"
    HEADER = (By.CSS_SELECTOR, "h6.oxd-topbar-header-breadcrumb-module")
    SEARCH = (By.CSS_SELECTOR, "button[type='submit']")
    ROWS = (By.CSS_SELECTOR, ".oxd-table-card")
    CELLS = (By.CSS_SELECTOR, ".oxd-table-cell")
    LOADER = (By.CSS_SELECTOR, ".oxd-table-loader")
    LISTBOX = (By.CSS_SELECTOR, "div[role='listbox']")
    RECORDS = (By.CSS_SELECTOR, ".orangehrm-horizontal-padding span.oxd-text")
    STATUS_COLUMN = 5

    def _select_field(self, label):
        return (By.XPATH, f"//label[normalize-space()='{label}']/ancestor::div[{has_class('oxd-input-group')}]"
                          f"//div[{has_class('oxd-select-text-input')}]")

    def is_loaded(self):
        return self.text_of(self.HEADER) == "PIM"

    def choose_option(self, label, option):
        field = self._select_field(label)
        self.click(field)
        self.click((By.XPATH, f"//div[@role='listbox']//div[@role='option'][normalize-space()='{option}']"))
        self.wait_gone(self.LISTBOX)
        return self.text_of(field)

    def search(self):
        old_rows = self.find_all(self.ROWS)
        self.click(self.SEARCH)
        if old_rows:
            self.wait.until(EC.staleness_of(old_rows[0]), "the table did not reload after Search")
        self.wait_gone(self.LOADER)
        return self

    def records_text(self):
        return self.text_of(self.RECORDS)

    def column(self, index):
        return [row.find_elements(*self.CELLS)[index].text for row in self.find_all(self.ROWS)]
```

The `search()` method deserves a second read. Before the click, it keeps a reference to the first old row. After the click, it waits for that row to go “stale” (`staleness_of`), that is, to be removed from the DOM, and then waits for the loading indicator to disappear. Only then are the rows it reads certainly the new ones. This is exactly the `StaleElementReferenceException` from Session 8, used this time **in our favour**.

### 11.6 The tests

```python
# tests/ui/test_advanced_interactions.py
import os

import pytest

from pages.internet_pages import (AlertsPage, CheckboxesPage, DropdownPage, DynamicLoadingPage,
                                  IframePage, WindowsPage)

pytestmark = pytest.mark.ui


def test_dynamic_loading_shows_hello_world(driver):
    assert DynamicLoadingPage(driver).open().start_and_read() == "Hello World!"


def test_js_alert_is_accepted(driver):
    page = AlertsPage(driver).open()
    assert page.accept_alert() == "I am a JS Alert"
    assert page.result() == "You successfully clicked an alert"


@pytest.mark.parametrize("accept, expected", [(True, "You clicked: Ok"), (False, "You clicked: Cancel")])
def test_js_confirm(driver, accept, expected):
    page = AlertsPage(driver).open()
    assert page.answer_confirm(accept) == "I am a JS Confirm"
    assert page.result() == expected


def test_js_prompt_echoes_text(driver):
    page = AlertsPage(driver).open()
    page.answer_prompt("QualiAdept")
    assert page.result() == "You entered: QualiAdept"


def test_new_window_and_back(driver):
    page = WindowsPage(driver).open()
    original, _ = page.open_new_window()
    assert page.heading() == "New Window"
    driver.close()
    driver.switch_to.window(original)
    assert page.heading() == "Opening a new window"


def test_text_inside_iframe(driver):
    assert IframePage(driver).open().editor_text() == "Your content goes here."


def test_native_dropdown(driver):
    page = DropdownPage(driver).open()
    page.choose("Option 2")
    assert page.selected() == "Option 2"


def test_checkboxes_are_set_idempotently(driver):
    page = CheckboxesPage(driver).open()
    assert page.states() == [False, True]
    for _ in range(2):                                   # the second pass must not change anything
        page.set_state(0, True)
        page.set_state(1, True)
    assert page.states() == [True, True]


@pytest.mark.skipif(os.getenv("DEMO_FAIL") != "1", reason="demo: set DEMO_FAIL=1 to see the screenshot")
def test_demo_failure_creates_screenshot(driver):
    AlertsPage(driver).open()
    assert driver.title == "A deliberately wrong title"
```

```python
# tests/ui/test_pim_filters.py
import pytest

from pages.login_page import LoginPage
from pages.pim_page import PimPage

pytestmark = pytest.mark.ui


@pytest.fixture
def pim(driver):
    LoginPage(driver).open().login("Admin", "admin123").header_text()
    page = PimPage(driver).open()
    assert page.is_loaded()
    return page


def test_employment_status_dropdown_shows_choice(pim):
    assert pim.choose_option("Employment Status", "Full-Time Permanent") == "Full-Time Permanent"


def test_filter_returns_only_matching_status(pim):
    pim.choose_option("Employment Status", "Full-Time Permanent")
    statuses = pim.search().column(PimPage.STATUS_COLUMN)
    assert all(status == "Full-Time Permanent" for status in statuses)
```

```bash
pip install "selenium>=4.27" "pytest>=8.0"
pytest -m ui -v                                    # all the UI tests
$env:DEMO_FAIL="1"; pytest -k demo -v              # see a screenshot in artifacts/
```

The last PIM test does not check a fixed number of results. On the shared demo, when we checked, the “Full-Time Permanent” filter returned 2 employees, but tomorrow there may be 0 or 20. The test checks the business rule, which holds regardless of the data: **every** row shown has the requested status.

#### 🕵️ The Tester's Eye: AI Guardrails for synchronisation

Before accepting synchronisation code generated by an AI assistant, check five things:

1. **There is no `time.sleep()`** in the tests or in the Page Objects (Chapter 2).
2. **There is no `implicitly_wait()`** combined with `WebDriverWait` (Chapter 3).
3. **The condition matches the action**: clickable before a click, visible before reading (Chapter 4).
4. **There are no JavaScript clicks** without a written justification (Chapter 9).
5. **Every `switch_to` has a way back**: `default_content()` after an iFrame, `switch_to.window(original)` after a new window (Chapters 5 and 7).

Language models learned from millions of examples written in a hurry, and these five mistakes are among the most frequent in them.

::: tip 💡 QualiAdept Analogy: “The orchestra conductor”
The musicians in an orchestra don't count seconds to know when to come in. They watch the conductor, who gives them the signal exactly when the music has got there. `WebBasePage` is the conductor of your suite: each test “comes in” only when the page has given it the signal. And if the signal doesn't come, the conductor stops the piece with a clear message, instead of letting the orchestra play by guesswork.
:::


#### 🧪 Reflection Exercise

Add a `reset()` method to `PimPage` that presses the **Reset** button and waits for the “Employment Status” dropdown to return to “-- Select --”. Which condition do you use? Is there a suitable one in `expected_conditions`, or do you write your own?

## Chapter 12: 💻 Practical Coding Challenges (Compiler Challenges)

::: info 🧠 Perspective
All four challenges can be solved entirely in the in-browser Python compiler, without Selenium: a waiting mechanism on a simulated clock, two functions that interpret texts that tests read from the page, and a Page Object for the OrangeHRM dropdown, with a simulated driver. Each one has starter code, verification tests and a reference solution in the Appendix.
:::


### 12.1 Challenge 1: your own explicit wait

Write `poll_until(condition, timeout, interval=0.5, clock=None, ignored=())`:

- call `condition()` immediately; if it returns a “truthy” value, return it;
- exceptions in `ignored` mean “not yet”; any other exception propagates, unchanged;
- after a failed attempt, if at least `timeout` seconds have passed since the start, raise `TimeoutError` with a message that contains the duration (for example “... within 2 s”); otherwise call `clock.sleep(interval)` and try again;
- without `clock`, use real time (`time.monotonic()` and `time.sleep()`).

```python
# Starter code – Challenge 1
class FakeClock:
    def __init__(self):
        self.now = 0.0

    def sleep(self, seconds):
        self.now += seconds


def poll_until(condition, timeout, interval=0.5, clock=None, ignored=()):
    """Calls condition() until it returns a truthy value or the time runs out."""
    pass
```

```python
# Verification tests – Challenge 1
clock = FakeClock()
calls = []


def ready_after_1_2s():
    calls.append(clock.now)
    return "OK" if clock.now >= 1.2 else None


assert poll_until(ready_after_1_2s, timeout=5, interval=0.5, clock=clock) == "OK"
assert calls == [0.0, 0.5, 1.0, 1.5]

clock = FakeClock()
try:
    poll_until(lambda: False, timeout=2, interval=0.5, clock=clock)
    raise AssertionError("TimeoutError was expected")
except TimeoutError as e:
    assert "2 s" in str(e)
assert clock.now == 2.0

clock = FakeClock()
attempts = iter([LookupError("not yet"), LookupError("not yet"), "done"])


def flaky():
    value = next(attempts)
    if isinstance(value, Exception):
        raise value
    return value


assert poll_until(flaky, timeout=5, clock=clock, ignored=(LookupError,)) == "done"
try:
    poll_until(lambda: 1 / 0, timeout=5, clock=FakeClock())
    raise AssertionError("ZeroDivisionError should have propagated")
except ZeroDivisionError:
    pass
print("Challenge 1: all tests passed")   # → Challenge 1: all tests passed
```

### 12.2 Challenge 2: interpreting the result on `/javascript_alerts`

Write `parse_alert_result(text)`, which turns the text of `p#result` into a dictionary:

- “You successfully clicked an alert” → `{"type": "alert", "value": None}`;
- “You clicked: Ok” / “You clicked: Cancel” → `{"type": "confirm", "value": True}` / `False`;
- “You entered: X” → `{"type": "prompt", "value": "X"}` (including the empty value);
- leading and trailing spaces are ignored; any other text raises `ValueError`.

```python
# Starter code – Challenge 2
def parse_alert_result(text):
    """The text of p#result -> {'type': ..., 'value': ...}."""
    pass
```

```python
# Verification tests – Challenge 2
assert parse_alert_result("You successfully clicked an alert") == {"type": "alert", "value": None}
assert parse_alert_result("You clicked: Ok") == {"type": "confirm", "value": True}
assert parse_alert_result(" You clicked: Cancel \n") == {"type": "confirm", "value": False}
assert parse_alert_result("You entered: QualiAdept") == {"type": "prompt", "value": "QualiAdept"}
assert parse_alert_result("You entered: Ana Pop") == {"type": "prompt", "value": "Ana Pop"}
assert parse_alert_result("You entered:") == {"type": "prompt", "value": ""}
for bad in ["You clicked: Maybe", "", "Hello World!"]:
    try:
        parse_alert_result(bad)
        raise AssertionError(f"ValueError was expected for {bad!r}")
    except ValueError:
        pass
print("Challenge 2: all tests passed")   # → Challenge 2: all tests passed
```

### 12.3 Challenge 3: how many records does OrangeHRM say it found?

Above the PIM table there is a text like “(12) Records Found” (checked live: “(12) Records Found”, then “(2) Records Found” after filtering). Write `records_found(text)`, which returns the number:

- “(12) Records Found” → `12`; also accept the singular form, “(1) Record Found” → `1`;
- “No Records Found” → `0`;
- spaces at the ends and differences in letter case are ignored; any other format raises `ValueError`.

```python
# Starter code – Challenge 3
def records_found(text):
    """'(12) Records Found' -> 12; 'No Records Found' -> 0."""
    pass
```

```python
# Verification tests – Challenge 3
assert records_found("(12) Records Found") == 12
assert records_found("(2) Records Found") == 2
assert records_found("  (1) Record Found ") == 1
assert records_found("No Records Found") == 0
assert records_found("(0) records found") == 0
for bad in ["12 Records Found", "(abc) Records Found", "Records Found", ""]:
    try:
        records_found(bad)
        raise AssertionError(f"ValueError was expected for {bad!r}")
    except ValueError:
        pass
print("Challenge 3: all tests passed")   # → Challenge 3: all tests passed
```

### 12.4 Challenge 4: a Page Object for the OrangeHRM dropdown

The starter code contains a simulated driver that imitates exactly the behaviour checked live: the options (`div[role=option]`) exist only while the list is open, a click on the field opens or closes it, and a click on an option picks it and closes the list. Complete the `CustomSelect` class:

- `selected_text()`: the text shown in the field;
- `options()`: the texts of the options, **without** “-- Select --”, leaving the list **closed** at the end;
- `choose(text)`: opens the list, picks the option and returns the text shown after the choice; if the option doesn't exist, closes the list and raises `ValueError` with the list of available options in the message.

```python
# Starter code – Challenge 4
CSS, XPATH = "css selector", "xpath"   # the real values of selenium.webdriver.common.by.By
STATUS_FIELD = (XPATH, "//label[normalize-space()='Employment Status']/ancestor::div"
                       "[contains(concat(' ', normalize-space(@class), ' '), ' oxd-input-group ')]"
                       "//div[contains(concat(' ', normalize-space(@class), ' '), ' oxd-select-text-input ')]")
OPTIONS = (XPATH, "//div[@role='listbox']//div[@role='option']")


# --- The simulated driver (do not modify) ---
class FakeElement:
    def __init__(self, text="", on_click=None):
        self.text, self._on_click = text, on_click

    def click(self):
        if self._on_click:
            self._on_click(self)


class FakeOrangeSelectDriver:
    CHOICES = ["-- Select --", "Freelance", "Full-Time Contract", "Full-Time Permanent", "Full-Time Probation"]

    def __init__(self):
        self.is_open = False
        self.field = FakeElement("-- Select --", on_click=self._toggle)

    def _toggle(self, _):
        self.is_open = not self.is_open

    def _pick(self, option):
        self.field.text = option.text
        self.is_open = False

    def find_element(self, by, value):
        if (by, value) == STATUS_FIELD:
            return self.field
        raise LookupError(f"no such element: {value}")

    def find_elements(self, by, value):
        if (by, value) == OPTIONS and self.is_open:
            return [FakeElement(text, on_click=self._pick) for text in self.CHOICES]
        return []


# --- Your code ---
class CustomSelect:
    PLACEHOLDER = "-- Select --"

    def __init__(self, driver, field_locator):
        self.driver, self.field_locator = driver, field_locator

    def selected_text(self):
        pass

    def options(self):
        pass

    def choose(self, text):
        pass
```

```python
# Verification tests – Challenge 4
drv = FakeOrangeSelectDriver()
status = CustomSelect(drv, STATUS_FIELD)
assert status.selected_text() == "-- Select --"
assert status.options() == ["Freelance", "Full-Time Contract", "Full-Time Permanent", "Full-Time Probation"]
assert drv.is_open is False
assert status.choose("Full-Time Permanent") == "Full-Time Permanent"
assert drv.is_open is False
try:
    status.choose("Part-Time")
    raise AssertionError("ValueError was expected")
except ValueError as e:
    assert "Freelance" in str(e)
assert drv.is_open is False
assert status.selected_text() == "Full-Time Permanent"
print("Challenge 4: all tests passed")   # → Challenge 4: all tests passed
```

#### 🕵️ The Tester's Eye: what the simulated driver doesn't know

The simulated driver opens the list **instantly**, while the real one needs a few tens of milliseconds. On top of Selenium, every `find_elements(OPTIONS)` after a click becomes a wait, as in `PimPage.choose_option()`. The double tests the logic, while only the real application tests the synchronisation.

## Chapter 13: Recap, Conclusions and the Practical Mission 🎯

::: info 🧠 Perspective
You have learned to make tests wait for **conditions**, not **seconds**, and to work with everything that falls outside a page's ordinary flow: new windows, alerts, embedded documents, lists that exist only while they are open. Your framework now has automatic evidence for every failure. In Session 10 we turn it into its final form: Selene, with automatic waits for every action, centralised configuration and runs in GitHub Actions.
:::


### 13.1 Recap

| Concept | What you need to remember |
|---|---|
| Synchronisation | The page is not ready when `get()` returns. The duration varies on every run |
| *Flaky* test | The same code, different results. Treated as a defect, not with retries |
| `time.sleep()` | Too short on slow days, too long otherwise. Forbidden in the framework |
| `implicitly_wait()` | Default 0. Only presence in the DOM. Never mixed with explicit waits (≈ 20 s instead of 15) |
| `WebDriverWait` | `until(condition, message)`, returns the condition's result, `poll_frequency` 0.5 s, `TimeoutException` |
| Conditions | Present ≠ visible ≠ clickable. `invisibility_of`, `staleness_of`, `alert_is_present`, `frame_to_be_...`, `any_of` |
| Custom conditions | Any function or class with `__call__(driver)` that returns a truthy value |
| Windows | `window_handles`, set difference, `switch_to.window()`, `close()` + the way back |
| Native alerts | `EC.alert_is_present()`, `text`, `accept()`, `dismiss()`, `send_keys()`. HTML pop-ups are not alerts |
| iFrames | `switch_to.frame()`, `parent_frame()`, `default_content()`, a context manager for a guaranteed exit |
| Dropdowns | `Select` only for `<select>`. For `div`s: click → list → option → closing |
| Checkbox | Idempotent setting: click only if the state differs |
| JavaScript | `execute_script` + `return`, `scrollIntoView`, `ActionChains.scroll_to_element`. A JS click = the last resort |
| Evidence on failure | `pytest_runtest_makereport` + `StashKey` + screenshot and HTML before `quit()` |

### 13.2 The practical mission

1. **Run the suite** from Chapter 11 on your computer: once with the browser visible and once headless. Then run the demo test with `DEMO_FAIL=1` and open the screenshot in `artifacts/`.
2. **Remove every `time.sleep()`** from your Session 8 project and replace it with a suitable condition, using the Decision Matrix from 11.1. Note every replacement in the README.
3. **Extend `PimPage`**: the `reset()` method (the exercise in Chapter 11) and a `records_count()` method, which uses `records_found()` from Challenge 3. Write a test that checks that the number shown above the table is at least the number of rows on the first page.
4. **The `/nested_frames` page**: write a `NestedFramesPage` Page Object with a `text_of_frame(*path)` method, for example `text_of_frame("frame-top", "frame-middle")` → “MIDDLE”, which uses `inside_frame` and always leaves the driver in the main document.
5. **Deliverable**: a *pull request* in your repository, with the new tests, demo screenshots and a README section with the table of the conditions used.

> 💡 Did you know? Selene, the library in Session 10, automatically does what you wrote by hand in this session: every `browser.element(...).click()` waits by default for the element to be visible and clickable, with a *timeout* configured once. After Session 9 you will know exactly what Selene does “behind the scenes”, and when something doesn't work, you will know where to look.

## Bonus Chapter: Three Stories about Time and Concurrency ⏱️

::: info 🧠 Perspective
Synchronisation problems are not a curiosity of UI tests. They appear wherever two processes read and change the same state without coordinating: a test and a browser, a stock exchange and thousands of orders, a server and two requests sent in the same millisecond. The three stories below show their cost, from the time lost by Google engineers to the largest fine ever imposed on an American stock exchange.
:::


### B.1 Google and the cost of flaky tests (2016)

In May 2016, John Micco, of Google's test infrastructure team, published an article on the Google Testing Blog about flaky tests in the internal continuous integration system. The numbers were surprising for a company with such a mature testing culture: about **1.5%** of all test runs reported a flaky result, almost **16%** of tests had some degree of flakiness, and about **84%** of the transitions of a test from “passed” to “failed” involved a flaky test, not a new bug.

In other words: when a test suddenly turned red, in most cases nothing had broken in the code. Engineers lost time investigating false alarms, and trust in red signals dropped. Google responded with tools that automatically re-ran only the failed tests, that flagged and isolated flaky tests and that reported flakiness statistics to each team. A later article, from 2017, spoke of about 4.2 million tests and roughly 63,000 flaky tests per week, under 2%, but enough to keep the problem a top priority.

**The lesson for the tester:** at large scale, even a small percentage of flakiness produces hundreds of false alarms every day. Every `time.sleep()` and every wrong wait condition is a small source of noise. Your suite is useful only as long as red really means “something is broken”.

### B.2 The Facebook listing and the race inside NASDAQ's system (18 May 2012)

Facebook's listing on the NASDAQ exchange, on 18 May 2012, was one of the most anticipated initial public offerings in history. The opening price was to be set by a special calculation, called the *cross*, which gathers all the buy and sell orders received up to a certain moment. During the calculation, investors kept modifying and cancelling their orders. The system checked whether the order book had changed in the meantime and, every time it found a change, it restarted the calculation. It entered a loop it could not get out of.

To unblock the situation, NASDAQ's engineers removed **a few lines of code**, exactly the check that was stopping the calculation, without fully understanding the cause. Trading started about 19 minutes late, and the calculation took into account only the orders received up to 11:11. More than 38,000 orders were left out: about 8,000 were entered only at 11:30, and roughly 30,000 remained stuck for more than two hours. Confirmations to brokers were delayed, and NASDAQ's error account ended up with a short position of more than 3 million shares, which the exchange later closed at a profit of about 10.8 million dollars. On 29 May 2013, the American regulator, the SEC, fined NASDAQ **10 million dollars**, the largest fine imposed on an exchange up to that point.

**The lesson for the tester:** a synchronisation problem (a state read while it is changing) was “solved” by removing the check that reported it, exactly as a test failing with `ElementClickInterceptedException` is “fixed” with a JavaScript click. When a check complains, first find out why.

![Photo 6 — The NASDAQ MarketSite studio in Times Square, New York](/images/sessions/python-for-testing/photos/py_s9_nasdaq.jpg)
<span class="image-caption">**Photo 6** — The NASDAQ MarketSite studio in Times Square, New York. Behind the screens full of quotes run systems that process millions of orders, and a fraction of a second of desynchronisation can cost millions of dollars. Source: Luca Marfè, Wikimedia Commons, licence CC BY 2.0.</span>

### B.3 Starbucks gift cards and simultaneous requests (May 2015)

In May 2015, security researcher Egor Homakov, from the firm Sakurity, tested the balance-transfer feature between Starbucks gift cards. He bought three cards of 5 dollars each and noticed that moving money from one card to another was not protected against **simultaneous** requests. By sending the same transfer request several times, in parallel, he managed to have the transfer executed twice, even though the source card's balance covered only one. That is how extra credit appeared out of nothing. Homakov reported the problem to the company and put back the money obtained this way.

This kind of defect is called a *race condition*: the result depends on the order in which two operations that overlap in time are executed. A test that sends the requests one by one, neatly, in order, will never find it.

**The lesson for the tester:** synchronisation is a problem of tests, but also of applications. The UI tests in this session learn to wait for the application. Concurrency tests (Session 7, through the API) provoke it deliberately, with simultaneous requests, to see whether it stays consistent. A complete tester masters both.

::: tip 💡 QualiAdept Analogy: “Two cashiers and a single safe”
Two cashiers receive, in the same second, two withdrawal requests of 100 lei from the same account holding 100 lei. Both look in the ledger, see 100 lei, approve and hand out the money. The ledger ends up at minus 100. Each cashier worked correctly, taken separately, but neither of them “waited” for the other to finish. That is a race condition, and the solution, at the bank and in code, is the same: **a clear rule about who waits for whom**.
:::


## Appendix: Solutions to the Challenges 🔑

::: info 🧠 Perspective
Compare your solution with the reference one. If the verification tests pass and you can explain every line, your solution is good. Still, look at the details: each one solves a real trap from working with Selenium.
:::


### A.1 Solution to Challenge 1

```python
import time


class _RealClock:
    @property
    def now(self):
        return time.monotonic()

    def sleep(self, seconds):
        time.sleep(seconds)


def poll_until(condition, timeout, interval=0.5, clock=None, ignored=()):
    clock = clock or _RealClock()
    start = clock.now
    while True:
        try:
            value = condition()
            if value:
                return value
        except ignored:
            pass
        if clock.now - start >= timeout:
            raise TimeoutError(f"condition not met within {timeout} s")
        clock.sleep(interval)
```

`except ignored:` also works with an empty tuple: `except ():` catches nothing, so every exception propagates. The time check is done **after** the attempt, so that the last attempt happens right at the limit. The injected clock (`clock`) is the technique that lets you test time-dependent code without actually waiting.

### A.2 Solution to Challenge 2

```python
import re


def parse_alert_result(text):
    t = text.strip()
    if t == "You successfully clicked an alert":
        return {"type": "alert", "value": None}
    m = re.fullmatch(r"You clicked: (Ok|Cancel)", t)
    if m:
        return {"type": "confirm", "value": m.group(1) == "Ok"}
    m = re.fullmatch(r"You entered: ?(.*)", t, re.DOTALL)
    if m:
        return {"type": "prompt", "value": m.group(1)}
    raise ValueError(f"unknown result: {text!r}")
```

`re.fullmatch` requires **the whole** text to match the pattern, so “You clicked: Maybe” does not pass. The optional space (` ?`) in the last pattern also accepts the empty version “You entered:”, left over after `strip()`.

### A.3 Solution to Challenge 3

```python
import re


def records_found(text):
    t = text.strip()
    if re.fullmatch(r"No Records? Found", t, re.IGNORECASE):
        return 0
    m = re.fullmatch(r"\((\d+)\) Records? Found", t, re.IGNORECASE)
    if not m:
        raise ValueError(f"unexpected text: {text!r}")
    return int(m.group(1))
```

`Records?` also accepts the singular, and `re.IGNORECASE` accepts differences in letter case. The parentheses are escaped (`\(` and `\)`), because unescaped they would form a group and would no longer look for the “(” character in the text.

### A.4 Solution to Challenge 4

```python
class CustomSelect:
    PLACEHOLDER = "-- Select --"

    def __init__(self, driver, field_locator):
        self.driver, self.field_locator = driver, field_locator

    def _field(self):
        return self.driver.find_element(*self.field_locator)

    def _open(self):
        if not self.driver.find_elements(*OPTIONS):
            self._field().click()
        return self.driver.find_elements(*OPTIONS)

    def _close(self):
        if self.driver.find_elements(*OPTIONS):
            self._field().click()

    def selected_text(self):
        return self._field().text

    def options(self):
        texts = [o.text for o in self._open() if o.text != self.PLACEHOLDER]
        self._close()
        return texts

    def choose(self, text):
        opts = self._open()
        for option in opts:
            if option.text == text:
                option.click()
                return self.selected_text()
        available = [o.text for o in opts if o.text != self.PLACEHOLDER]
        self._close()
        raise ValueError(f"Option {text!r} does not exist. Available: {available}")
```

`_open()` and `_close()` check the state before clicking, for the same reason as `set_checkbox()` in Chapter 8: a click on the field **inverts** the state of the list. The error message includes the available options, so the report of a failed test says straight away “Part-Time doesn't exist, here is what does”, with no investigation needed.

<script setup>
const challenge1Initial = `def poll_until(timeline: list[dict], condition: str, max_polls: int) -> int:
    # TODO: Iterate (1-based) over timeline[:max_polls]
    # TODO: 'visible' -> state['visible']
    # TODO: 'clickable' -> state['visible'] and state['enabled']
    # TODO: 'has_text' -> bool(state['text'].strip())
    # TODO: Return the 1-based index or -1 on timeout
    pass

states = [
    {"visible": False, "enabled": False, "text": ""},
    {"visible": True, "enabled": False, "text": "Loading"},
    {"visible": True, "enabled": True, "text": "Submit"},
]
print("Clickable at poll:", poll_until(states, "clickable", 5))
`

const challenge1TestCases = [
  {
    "name": "Becomes clickable on poll 3",
    "call": "poll_until([{'visible': False, 'enabled': False, 'text': ''}, {'visible': True, 'enabled': False, 'text': ''}, {'visible': True, 'enabled': True, 'text': 'OK'}], 'clickable', 5)",
    "expected": 3
  },
  {
    "name": "Times out before becoming clickable",
    "call": "poll_until([{'visible': False, 'enabled': False, 'text': ''}, {'visible': True, 'enabled': False, 'text': ''}, {'visible': True, 'enabled': True, 'text': 'OK'}], 'clickable', 2)",
    "expected": -1
  },
  {
    "name": "has_text ignores whitespace-only strings",
    "call": "poll_until([{'visible': True, 'enabled': True, 'text': '   '}, {'visible': True, 'enabled': True, 'text': 'Dashboard'}], 'has_text', 3)",
    "expected": 2
  }
]

const challenge1Solution = `def poll_until(timeline: list[dict], condition: str, max_polls: int) -> int:
    for idx, state in enumerate(timeline[:max_polls], start=1):
        if condition == "visible" and state["visible"]:
            return idx
        if condition == "clickable" and state["visible"] and state["enabled"]:
            return idx
        if condition == "has_text" and bool(state["text"].strip()):
            return idx
    return -1
`

const challenge2Initial = `def resolve_frame_path(commands: list[str]) -> str:
    # TODO: Start with stack = ["root"]
    # TODO: "frame:<name>" -> push <name>
    # TODO: "parent" -> pop (never remove "root")
    # TODO: "default" -> reset to ["root"]
    # TODO: Return "/".join(stack)
    pass

print(resolve_frame_path(["frame:checkout", "frame:card", "parent"]))
`

const challenge2TestCases = [
  {
    "name": "Descend 2 levels then parent_frame",
    "call": "resolve_frame_path(['frame:checkout', 'frame:card', 'parent'])",
    "expected": "root/checkout"
  },
  {
    "name": "Full reset via default_content",
    "call": "resolve_frame_path(['frame:a', 'frame:b', 'default', 'frame:c'])",
    "expected": "root/c"
  },
  {
    "name": "Parent at root stays at root",
    "call": "resolve_frame_path(['parent', 'parent'])",
    "expected": "root"
  }
]

const challenge2Solution = `def resolve_frame_path(commands: list[str]) -> str:
    stack = ["root"]
    for cmd in commands:
        if cmd.startswith("frame:"):
            stack.append(cmd.split(":", 1)[1])
        elif cmd == "parent":
            if len(stack) > 1:
                stack.pop()
        elif cmd == "default":
            stack = ["root"]
    return "/".join(stack)
`
</script>

---

## 💻 Hands-On Coding Challenges (Browser Compiler)

Practice **explicit `WebDriverWait` polling loops and nested iFrame context switching** directly in your browser.

### Challenge 1: Explicit Wait Polling Engine (`WebDriverWait`)
**Scenario:** An explicit wait repeatedly polls an element's state (`{'visible': bool, 'enabled': bool, 'text': str}`) until a condition is satisfied or `max_polls` is reached.  
**Requirement:** Implement `poll_until(timeline, condition, max_polls) -> int` returning the 1-based poll index when `condition` (`'visible'` -> `visible`, `'clickable'` -> `visible and enabled`, `'has_text'` -> `bool(text.strip())`) is met, or `-1` on timeout.

<PythonCompiler
  challenge-id="py-s9-c1"
  title="Challenge 1: Explicit Wait Polling Engine (`WebDriverWait`)"
  description="Simulate the exact polling behavior of Selenium WebDriverWait and expected_conditions."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Use enumerate(timeline[:max_polls], start=1) and check the requested condition for each state."
/>

---

### Challenge 2: iFrame Context Stack Tracker (`switch_to`)
**Scenario:** When automating nested iFrames in Selenium, you descend with `frame:<name>`, step up with `parent`, or jump back to the main document with `default`.  
**Requirement:** Implement `resolve_frame_path(commands: list[str]) -> str` starting at `'root'`. Return the final path joined by `'/'` (e.g., `'root/checkout/card'`). Calling `parent` at `'root'` stays at `'root'`.

<PythonCompiler
  challenge-id="py-s9-c2"
  title="Challenge 2: iFrame Context Stack Tracker (`switch_to`)"
  description="Track the active iFrame stack just like `driver.switch_to.frame / parent_frame / default_content`."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="Keep stack = ['root']. Push on 'frame:X', pop on 'parent' if len(stack) &gt; 1, reset on 'default'."
/>
