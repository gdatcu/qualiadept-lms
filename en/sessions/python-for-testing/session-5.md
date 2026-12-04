# Session 5: Pytest Fundamentals & Native Assertions

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/python-for-testing/session-5-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="/downloads/python-for-testing/session-5-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download Source Code (ZIP)</a>
</div>

::: info 🎯 Learning Objectives
By the end of this session you will be able to:

- explain why pytest has become the de facto standard for testing in Python and how it differs from the standard `unittest` module;
- install pytest in a virtual environment and organise a test project with `src/`, `tests/` and a `pytest.ini` configuration file;
- apply the naming conventions pytest uses to **discover** tests on its own (files, functions, classes) and avoid tests that never run;
- write native assertions with `assert` and read pytest's failure reports line by line;
- check exceptions with `pytest.raises` and decimal numbers with `pytest.approx`, without the traps from Session 1;
- run tests from the command line and choose exactly what runs, with `-v`, `-q`, `-s`, `-k`, `-m`, `-x`, `--lf` and `--co`;
- label tests with markers (`smoke`, `regression`, `skip`, `skipif`, `xfail`) and register them correctly;
- recognise AI-generated tests that **cannot fail** and fix them;
- solve four practical challenges on a real price-with-discount component.
:::

> 💡 Did you know? Every Python code example in this session was run and verified before being included in the course. The results in the comments (`# → ...`) are exactly what Python prints. The `pytest` console output in the blocks marked `$ pytest ...` comes from runs of the same tests; a few header details (versions, project path, run time) naturally differ from one computer to another. From this session on we work **locally**, in your editor and terminal: the browser compiler is still handy for short examples.

---

## Chapter 1: Why pytest? 🧪

::: info 🧠 Perspective
In Session 4 we wrote our first tests over Page Objects and ran them "by hand": a `for` loop, one call per function and a `print("PASSED")` each time. That works for three tests. It does not work for three hundred: someone has to find every test function, run each one in isolation, catch failures without the first one stopping the rest, explain **why** each one failed and allow running only part of the suite. In Manual QA (Session 4) we saw how a test management tool such as TestRail or Zephyr organises manual test cases. A *test runner* does the same for automated tests, and in the Python world it is, almost always, pytest.
:::


### 1.1 What running tests "by hand" is missing

![Fig. 1 — Manual runs from Session 4 vs. pytest](/images/sessions/python-for-testing/py_s5_en/fig01_manual_vs_pytest.png)
<span class="image-caption">**Fig. 1** — Manual runs from Session 4 vs. pytest:</span>

- **Left (manual run)**: you choose the list of tests, you call them, you write the messages. If you forget to add a new test to the list, it never runs and nobody notices.
- **Right (pytest)**: pytest **discovers** the tests by name, runs them in isolation, collects the results and produces a report with the reason for each failure.
- **Selection**: with pytest you can run only the tests whose name contains a word (`-k`), only those labelled "smoke" (`-m`) or only those that failed last time (`--lf`).
- **For the tester**: a runner does not just "execute" tests. It is the infrastructure that makes the suite **trustworthy**: a forgotten test or a swallowed failure is, for quality, as bad as a bug in the application.

### 1.2 The component under test: price calculation with discounts

Throughout this session we will test a real module from the portfolio project, `src/qa_utils/pricing.py`. It has three functions: a percentage discount, the total of an order with a coupon and VAT, and the formatting of a price in Romanian style. The last one has, on purpose, a known bug that we will use in the chapter on markers.

```python
"""Price calculation with discounts – the component tested in Session 5 (src/qa_utils/pricing.py)."""

VAT_RATE = 0.21                       # Romania's standard VAT rate, since 1 August 2025
COUPONS = {"QA10": 10, "QA20": 20}    # code -> discount percentage


def apply_discount(price: float, percent: float) -> float:
    """The price after a percentage discount, rounded to 2 decimals."""
    if price < 0:
        raise ValueError(f"The price cannot be negative: {price}")
    if not 0 <= percent <= 100:
        raise ValueError(f"The percentage must be between 0 and 100, not {percent}")
    return round(price * (100 - percent) / 100, 2)


def order_total(items: list, coupon: str | None = None, vat_rate: float = VAT_RATE) -> float:
    """The order total: subtotal, minus the coupon, plus VAT, rounded to 2 decimals."""
    subtotal = 0.0
    for price, quantity in items:
        if not isinstance(quantity, int) or quantity < 1:
            raise ValueError(f"Invalid quantity: {quantity!r}")
        subtotal += price * quantity
    if coupon is not None:
        code = coupon.strip().upper()
        if code not in COUPONS:
            raise ValueError(f"Invalid coupon: {coupon}")
        subtotal = subtotal * (100 - COUPONS[code]) / 100
    return round(subtotal * (1 + vat_rate), 2)


def format_price_ro(value: float) -> str:
    """The price in Romanian format, for example 1.234,50 lei (has a known bug: BUG-217)."""
    return f"{value:.2f}".replace(".", ",") + " lei"
```

```python
# (continued) – uses the functions from pricing.py above
print(apply_discount(200.0, 10))                         # → 180.0
print(order_total([(100.0, 2)], coupon="qa10"))          # → 217.8
print(order_total([(19.99, 3)]))                         # → 72.56
print(format_price_ro(1234.5))                           # → 1234,50 lei
```

The last result should be `1.234,50 lei`: the thousands separator is missing. This is exactly the kind of bug a tester reports in Jira (let's call it `BUG-217`) and which, until it is fixed, we want to track without turning the whole suite "red". We will see how in Chapter 5.

> 💡 Did you know? Romania's standard VAT rate rose from 19% to 21% on 1 August 2025 (Law no. 141/2025). For a tester, a legislative change like this is a classic regression scenario: every test that had "19%" baked into its expected value becomes wrong overnight. That is why our module keeps the rate in a single constant, `VAT_RATE`.

### 1.3 The xUnit family and the standard unittest module

Python ships with a testing framework out of the box: the `unittest` module. It belongs to the **xUnit** family, inspired by SUnit, the framework Kent Beck wrote for Smalltalk, and by JUnit, the Java version written by Kent Beck and Erich Gamma in 1997. In the xUnit style, tests are **methods** of a class that inherits from `TestCase`, and checks are made through special methods (`assertEqual`, `assertRaises`, `assertAlmostEqual`):

```python
# (continued) – uses the functions from pricing.py
import io
import unittest


class TestApplyDiscount(unittest.TestCase):
    def test_ten_percent_discount(self):
        self.assertEqual(apply_discount(200.0, 10), 180.0)

    def test_negative_price(self):
        with self.assertRaises(ValueError):
            apply_discount(-1.0, 10)

    def test_total_with_coupon(self):
        self.assertAlmostEqual(order_total([(100.0, 2)], coupon="qa10"), 217.8, places=2)


suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestApplyDiscount)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print(result.testsRun, "tests run, success:", result.wasSuccessful())   # → 3 tests run, success: True
```

The code works and is perfectly valid. Notice, though, how much "scaffolding" it needs: a class, inheritance from `TestCase`, `self` everywhere and a different method for each kind of check (`assertEqual`, `assertRaises`, `assertAlmostEqual` and thirty-odd more).

### 1.4 The same tests, pytest style

In pytest, a test is a plain **function** whose name starts with `test`, and the check is made with the language's own `assert` statement:

```python
# (continued) – uses the functions from pricing.py
import pytest


def test_ten_percent_discount():
    assert apply_discount(200.0, 10) == 180.0


def test_negative_price():
    with pytest.raises(ValueError):
        apply_discount(-1.0, 10)


def test_total_with_coupon():
    assert order_total([(100.0, 2)], coupon="qa10") == pytest.approx(217.8)
```

![Fig. 2 — The same test in unittest and in pytest](/images/sessions/python-for-testing/py_s5_en/fig02_unittest_vs_pytest.png)
<span class="image-caption">**Fig. 2** — The same test in `unittest` and in pytest:</span>

- **Left (`unittest`)**: a mandatory class, inheritance from `TestCase`, specialised assertion methods. The style comes from Java and Smalltalk.
- **Right (pytest)**: a function and an `assert`. The test reads like a sentence: "a 10% discount on 200 is 180".
- **The failure report**: `unittest` tells you what `assertEqual` compared; pytest shows you **every** intermediate value in the `assert` expression, including the result of the function call.
- **Compatibility**: pytest also runs tests written with `unittest` without any problem. You can migrate an old suite gradually, file by file.

| Criterion | `unittest` | pytest |
|---|---|---|
| Installation | included in Python | `pip install pytest` |
| Shape of a test | a method in a `TestCase` class | a plain function (or a method in a `Test…` class) |
| Assertions | `self.assertEqual`, `self.assertTrue` etc. | a plain `assert`, with a detailed report |
| Exceptions | `self.assertRaises(...)` | `pytest.raises(..., match=...)` |
| Decimal numbers | `assertAlmostEqual(places=...)` | `pytest.approx(...)` |
| Preparing data | `setUp` / `tearDown` | *fixtures* (Session 6) |
| Tests with multiple data sets | `subTest` | `@pytest.mark.parametrize` (Session 6) |
| Selection and labels | limited | `-k`, `-m`, custom markers |
| Extensions | few | hundreds of plugins (HTML reports, Allure, parallel runs) |

### 1.5 The history, briefly

![Fig. 3 — The xUnit family and the road to pytest](/images/sessions/python-for-testing/py_s5_en/fig03_xunit_timeline.png)
<span class="image-caption">**Fig. 3** — The xUnit family and the road to pytest:</span>

- **SUnit (1990s)**: in Smalltalk, Kent Beck formalises the idea of an automated test written by the programmer, with test classes and assertions.
- **JUnit (1997)**: Kent Beck and Erich Gamma port the idea to Java. JUnit becomes the model for dozens of "xUnit" frameworks.
- **PyUnit / `unittest` (2001)**: the Python version, written by Steve Purcell, enters the standard library with Python 2.1.
- **py.test (mid-2000s)**: Holger Krekel creates it within the PyPy project, as a simpler, less "ceremonious" alternative to `unittest`.
- **pytest (today)**: an independent, community-maintained project; the 9 series arrived in November 2025 and brought, among other things, native TOML configuration and a "strict mode".

![Photo 1 — Kent Beck, one of the fathers of automated unit testing](/images/sessions/python-for-testing/photos/py_s5_kent_beck.jpg)
<span class="image-caption">**Photo 1** — Kent Beck in 2006. Author of the SUnit framework, co-author of JUnit (with Erich Gamma) and one of the creators of Extreme Programming and Test-Driven Development. Almost every modern unit-testing framework, pytest included, carries some of his ideas. Source: Improve It, Wikimedia Commons, licence CC BY-SA 2.0.</span>

![Photo 2 — The pytest project logo](/images/sessions/python-for-testing/photos/py_s5_pytest_logo.jpg)
<span class="image-caption">**Photo 2** — The logo of the pytest project, created by Holger Krekel, the framework's original author. The coloured bars are reminiscent of a test suite running. Source: Holger Krekel, Wikimedia Commons, licence CC BY 2.5.</span>

### 1.6 Installation and the first run

From this session on we work locally, in the portfolio project. The virtual environment (which we prepared in theory in Session 1) is now mandatory:

```bash
# in the qualiadept-python-for-testing project folder
python -m venv .venv
.venv\Scripts\activate            # Windows
source .venv/bin/activate         # macOS / Linux
pip install -r requirements.txt   # contains: pytest>=9.1
pytest --version                  # for example: pytest 9.2.0
pytest -q                         # runs every test in tests/
```

> 💡 Did you know? pytest 9 dropped Python 3.9, so it needs Python 3.10 or newer. The course uses Python 3.11 or 3.12, so you are covered. If you work on an older project with pytest 8, almost everything we learn today works the same; we point out the configuration differences as we go.

::: tip 💡 QualiAdept Analogy: "The orchestra conductor"
Each test is a good musician who knows the score. Without a conductor, though, nobody knows who comes in first, who played a wrong note and whether everyone reached the end. pytest is the conductor: it takes the roll call (test discovery), sets the tempo (runs each test in isolation), hears the wrong note at once (the failure report) and can ask just the violin section to repeat a passage (`-k`, `-m`). A good conductor does not play an instrument, but without one the concert would not last two minutes.
:::


#### 🕵️ The Tester's Eye: old unittest suites do not need rewriting

In real projects you will often meet suites written with `unittest`, sometimes years old. The temptation is to rewrite all of them "pytest style" before anything else. There is no need: pytest discovers and runs them exactly as they are, and the unified report shows everything in one place. You migrate gradually, test by test, whenever you touch the code anyway. An experienced tester values an old suite that **runs** more than a new, elegant suite that is not finished.

---

#### 🧪 Reflection exercise

Think back to the "by hand" run in Session 4. What would have happened if the first test had raised an uncaught exception? What information would you have lacked to write a bug report about the second test? Write down three things you expect a *test runner* to do, then check, as the session goes on, whether pytest does all of them.

## Chapter 2: Naming Conventions and Test Discovery 🔎

::: info 🧠 Perspective
pytest does not read the project documentation and does not guess which functions are tests. It **discovers** them (*test discovery*) using a set of simple rules applied to file, function and class names. The rules are easy to follow, but also easy to break by accident. And a test that breaks the convention does not fail: it simply does not run. In Manual QA (Session 2) we talked about traceability: every requirement must have a test. Here the problem is the reverse, and more insidious: a test that was written, reviewed and committed to the repository, but which the runner never sees.
:::


### 2.1 The default discovery rules

| What pytest looks for | Default rule | Collected example | Ignored example |
|---|---|---|---|
| Files | `test_*.py` or `*_test.py` | `test_pricing.py`, `pricing_test.py` | `tests_pricing.py`, `pricing.py` |
| Functions | the name starts with `test` | `test_discount()` | `check_discount()` |
| Classes | the name starts with `Test` and the class has **no** `__init__` | `class TestCheckout:` | `class CheckoutTests:` |
| Methods | in collected classes, the name starts with `test` | `def test_total(self):` | `def verify_total(self):` |

We can simulate them in a small program to see them at work on concrete names. The functions below apply exactly the default rules from the table (pytest uses *glob*-style patterns, configurable through the `python_files`, `python_functions` and `python_classes` options):

```python
def is_test_file(filename: str) -> bool:
    return filename.endswith(".py") and (filename.startswith("test_") or filename.endswith("_test.py"))

def is_test_function(name: str) -> bool:
    return name.startswith("test")

def is_test_class(name: str, has_init: bool) -> bool:
    return name.startswith("Test") and not has_init


for f in ["test_pricing.py", "pricing_test.py", "tests_pricing.py", "testpricing.py", "pricing.py"]:
    print(f"{f:<18} {'collected' if is_test_file(f) else 'ignored'}")
# → test_pricing.py    collected
# → pricing_test.py    collected
# → tests_pricing.py   ignored
# → testpricing.py     ignored
# → pricing.py         ignored
print([n for n in ["test_total", "testTotal", "check_total", "Test_total"] if is_test_function(n)])   # → ['test_total', 'testTotal']
print(is_test_class("TestCheckout", has_init=False), is_test_class("TestCheckout", has_init=True))   # → True False
```

Two details are worth remembering: `testTotal` is collected (the prefix is `test`, with no mandatory underscore), while `Test_total` is not (the function rule is case-sensitive). The QualiAdept team convention is simple and has no exceptions: `test_` plus a description in words separated by underscores.

![Fig. 4 — How pytest finds its tests](/images/sessions/python-for-testing/py_s5_en/fig04_discovery.png)
<span class="image-caption">**Fig. 4** — How pytest finds its tests:</span>

- **Step 1**: pytest determines the root directory (`rootdir`) and the configuration file (`pytest.ini`), then the folders to search (`testpaths = tests`).
- **Step 2**: it walks the folders recursively and keeps only the files that match the `test_*.py` / `*_test.py` pattern.
- **Step 3**: it imports each file and looks for `test*` functions and `Test*` classes (without `__init__`), with their `test*` methods.
- **Step 4**: every test found gets a **unique identifier** (*node ID*), such as `tests/unit/test_pricing.py::test_no_discount`.
- **For the tester**: if a test does not appear in the collected list, it will never run. `pytest --co` shows you the list before the run.

### 2.2 The project layout and the pytest.ini file

The application code and the test code live in separate folders. This separation (often called the *src layout*) stops tests from accidentally "seeing" files that are not part of the application:

```text
qualiadept-python-for-testing/
├── pytest.ini                  # pytest configuration
├── requirements.txt            # pytest>=9.1
├── src/
│   ├── qa_utils/
│   │   └── pricing.py          # the component tested in this session
│   └── pages/                  # Page Objects from Session 4
└── tests/
    └── unit/
        ├── test_pricing.py     # the pricing tests
        ├── test_checkout.py    # the checkout tests, with markers
        └── test_pages.py       # the Page Object tests from Session 4
```

![Fig. 5 — The portfolio project layout after Session 5](/images/sessions/python-for-testing/py_s5_en/fig05_project_layout.png)
<span class="image-caption">**Fig. 5** — The portfolio project layout after Session 5:</span>

- **`src/`**: the framework's "production" code: utilities (`qa_utils`), pages (`pages`) and, from Session 7, the API client (`api`).
- **`tests/`**: tests only, organised by level (`unit/` today, `api/` and `ui/` in the next sessions).
- **`pytest.ini`**: a single place for the rules: where the tests are, which options always apply and which markers are allowed.
- **Imports**: the tests import the code with `from src.qa_utils.pricing import ...`, thanks to the `pythonpath = .` option in `pytest.ini`.

Here is the complete configuration file, which we will also use in the following sessions:

```ini
[pytest]
pythonpath = .
testpaths = tests
addopts = -ra
strict_markers = true
markers =
    smoke: critical tests, run on every commit
    regression: the full regression suite
    slow: slow tests (over one second)
```

- `pythonpath = .` adds the project root to the import paths, so `import src...` works from any test;
- `testpaths = tests` tells pytest where to look for tests when you simply run `pytest` with no arguments;
- `addopts = -ra` adds the `-ra` option to every run: a final summary for everything that did not pass normally (skipped, expected failures and so on);
- `strict_markers = true` turns any unregistered marker into an error (Chapter 5);
- `markers =` registers the team's own markers, each with a description.

> 💡 Did you know? Since pytest 9, configuration can also be written in TOML format, in a `pytest.toml` file or in the `[tool.pytest]` section of `pyproject.toml`. `pytest.ini` remains fully supported and is the easiest to read for a beginner. What matters is having **a single** configuration file: if pytest finds several, it uses only one and shows a warning. On a project with pytest 8, the `strict_markers = true` option is written as `addopts = -ra --strict-markers`.

### 2.3 The list of discovered tests and their identifiers

Before running anything, you can ask pytest to show you **only** what it discovered, with the `--collect-only` option (`--co` for short):

```text
$ pytest --co -q
tests/unit/test_checkout.py::test_simple_total
tests/unit/test_checkout.py::test_coupon_qa20
tests/unit/test_checkout.py::test_invalid_coupon
tests/unit/test_checkout.py::test_large_order
tests/unit/test_checkout.py::test_price_format_with_thousands
tests/unit/test_checkout.py::test_card_payment
tests/unit/test_pricing.py::test_no_discount
tests/unit/test_pricing.py::test_ten_percent_discount
tests/unit/test_pricing.py::test_full_discount
tests/unit/test_pricing.py::test_rounding_to_two_decimals
tests/unit/test_pricing.py::test_total_with_coupon
tests/unit/test_pricing.py::test_total_with_standard_vat

12 tests collected in 0.02s
```

Each line is a *node ID*: the file path, then `::` and the test name (and if the test is in a class, `::ClassName::test_name`). With a node ID you can run exactly one test, for example when you fix a bug and want a quick check:

```bash
pytest tests/unit/test_pricing.py::test_ten_percent_discount      # a single test
pytest tests/unit/test_pricing.py                                 # a single file
pytest tests/unit                                                 # a whole folder
```

::: tip 💡 QualiAdept Analogy: "The census"
Test discovery is like a census. The census taker knocks on every door in the street (the files in `tests/`), but only writes down the people who answer with the right formula ("test_…"). Whoever answers "verify_…" or "check_…" does not officially exist for the statistics, however real they are. `pytest --co` is the final census list: if your test is not on it, it does not exist as far as pytest is concerned.
:::


#### 🕵️ The Tester's Eye: three ways a test "disappears"

1. **The wrong name**: `def check_discount():` or a file named `tests/discount.py`. There is no error, just a test missing from the report. Check the number of collected tests regularly; if it drops after a commit, ask why.
2. **The class with `__init__`**: a `class TestCheckout:` with a constructor is not collected. pytest shows a warning such as `PytestCollectionWarning: cannot collect test class 'TestCheckout' because it has a __init__ constructor`, easy to miss in a long log. Data preparation is done with *fixtures* (Session 6), not in `__init__`.
3. **The test that returns a value**: a test function that does `return apply_discount(200, 10) == 180` instead of `assert` checks nothing. Since pytest 8.4, such a test **fails**, with a message suggesting you use `assert`. It is a good safeguard, but you will meet the pattern often in AI-generated code.

---

#### 🧪 Reflection exercise

In your project, temporarily rename `test_full_discount` to `verify_full_discount` and run `pytest --co -q`. How many tests appear now? What warning did you get? Then think of a rule you could add to CI (Session 10) to automatically catch the situation where the number of collected tests suddenly drops.

## Chapter 3: Native Assertions and Failure Reports ✅

::: info 🧠 Perspective
A test is worth exactly as much as its assertion. If the assertion is too weak, the test passes on broken code too; if the failure report is hard to read, you lose minutes (or hours) working out what happened. In Manual QA (Session 4) we learned that a good bug report contains the expected result, the actual result and the steps to reproduce. A well-read pytest failure report gives you exactly those three things, generated automatically. In Session 4 we prepared the ground with `__repr__` and `__eq__`; now we see what pytest does with them.
:::


### 3.1 The assert statement in "plain" Python

`assert condition` raises `AssertionError` if the expression is false. Outside pytest, however, the error is "mute": it does not say which values were compared.

```python
# (continued) – uses the functions from pricing.py
try:
    assert apply_discount(100.0, 10) == 91.0
except AssertionError as error:
    print(repr(error))           # → AssertionError()

try:
    assert apply_discount(100.0, 10) == 91.0, "a 10% discount on 100 must be 91"
except AssertionError as error:
    print(error)                 # → a 10% discount on 100 must be 91
```

A hand-written message helps, but it still does not say **what** the function returned. In the past you needed `print` calls everywhere, or special methods such as `assertEqual`, for that. pytest solves the problem differently.

### 3.2 Assertion rewriting

When it imports a test file, pytest **rewrites** its `assert` statements before running them: it transforms them so that, on failure, they keep and display the value of every sub-expression. You write an ordinary `assert`; pytest gives you a complete report.

![Fig. 6 — What pytest does with an ordinary assert](/images/sessions/python-for-testing/py_s5_en/fig06_assert_rewriting.png)
<span class="image-caption">**Fig. 6** — What pytest does with an ordinary `assert`:</span>

- **Step 1**: you write `assert order_total([(100.0, 2)]) == 238.0` in a `test_*.py` file.
- **Step 2**: on import, pytest rewrites the statement so that it remembers the result of the call (`242.0`) and the expected value (`238.0`).
- **Step 3**: if the assertion fails, the report shows both values and where each one comes from (`+  where 242.0 = order_total(...)`).
- **Careful**: rewriting applies only to collected test files (and `conftest.py` files). An `assert` in a helper module in `src/` does not get the detailed report; one more reason to keep assertions in tests, not in pages (Session 4, Chapter 6).

Here is the test file for our component. The last test contains, on purpose, a real mistake: it was written before August 2025, with 19% VAT.

```python
"""Unit tests for src/qa_utils/pricing.py (tests/unit/test_pricing.py)."""
import pytest
from src.qa_utils.pricing import apply_discount, order_total


def test_no_discount():
    assert apply_discount(250.0, 0) == 250.0


def test_ten_percent_discount():
    assert apply_discount(200.0, 10) == 180.0


def test_full_discount():
    assert apply_discount(99.99, 100) == 0.0


def test_rounding_to_two_decimals():
    assert apply_discount(19.99, 15) == 16.99


def test_total_with_coupon():
    assert order_total([(100.0, 2)], coupon="qa10") == pytest.approx(217.8)


def test_total_with_standard_vat():
    assert order_total([(100.0, 2)]) == 238.0
```

Running it looks like this:

```text
$ pytest -q tests/unit/test_pricing.py
.....F                                                                    [100%]
=================================== FAILURES ===================================
_________________________ test_total_with_standard_vat _________________________

    def test_total_with_standard_vat():
>       assert order_total([(100.0, 2)]) == 238.0
E       assert 242.0 == 238.0
E        +  where 242.0 = order_total([(100.0, 2)])

tests/unit/test_pricing.py:27: AssertionError
=========================== short test summary info ============================
FAILED tests/unit/test_pricing.py::test_total_with_standard_vat - assert 242....
1 failed, 5 passed in 0.05s
```

Read the report from top to bottom, like a bug report:

- **The progress line** (`.....F`): five passed tests (`.`) and one failed (`F`), in file order.
- **The `FAILURES` section**: one block for each failed test, with its name in the title.
- **The line with `>`**: exactly the statement that failed.
- **The lines with `E`**: the explanation. `assert 242.0 == 238.0` is the comparison with the real values, and `+  where 242.0 = order_total([(100.0, 2)])` says where `242.0` comes from.
- **`tests/unit/test_pricing.py:27`**: the file and line, which your editor usually turns into a link.
- **`short test summary info`**: the summary, one line for each test that did not pass, useful when you have dozens of failures. On a narrow terminal (80 columns, as in many CI environments), pytest shortens the message and ends it with `...`; with `-vv` you see it in full.

The diagnosis takes ten seconds: the application correctly computes 21% VAT, and the **test** is out of date. Not every red test means a bug in the application; sometimes the bug is in the test. Telling the two apart is a core skill of an automation tester.

![Fig. 7 — Anatomy of a pytest failure report](/images/sessions/python-for-testing/py_s5_en/fig07_failure_anatomy.png)
<span class="image-caption">**Fig. 7** — Anatomy of a pytest failure report:</span>

- **The block title**: the name of the failed test, that is, which requirement is not met.
- **The code with `>`**: where the test stopped.
- **The `E` lines**: expected vs. actual result, plus the origin of each value.
- **The location**: file and line, so you go straight to the code.
- **The summary**: a short list you can paste straight into a Jira ticket.

### 3.3 Comparing collections

For lists, dictionaries and long strings, pytest does not settle for "they are different": it shows you **where** they differ. For an API response compared with the expected value, the report looks roughly like this (the exact format varies slightly between pytest versions):

```text
>       assert response == {"id": 7, "status": "confirmed", "total": 217.8}
E       AssertionError: assert {'id': 7, 'status': 'pending', 'total': 217.8} == {'id': 7, 'status': 'confirmed', 'total': 217.8}
E
E         Omitting 2 identical items, use -vv to show
E         Differing items:
E         {'status': 'pending'} != {'status': 'confirmed'}
E         Use -v to get more diff
```

The report skips the identical keys and shows only the problem key: the order stayed in the `pending` state. With `-vv` you get the full diff, line by line.

### 3.4 Expected exceptions: pytest.raises

A negative test checks that the application correctly **rejects** invalid data. With `pytest.raises` we check both the exception type and (with `match`) the text of the message:

```python
# (continued) – uses the functions from pricing.py
import pytest

with pytest.raises(ValueError, match="negative") as excinfo:
    apply_discount(-5.0, 10)
print(excinfo.type.__name__)   # → ValueError
print(excinfo.value)           # → The price cannot be negative: -5.0

with pytest.raises(ValueError, match=r"between 0 and 100, not 120"):
    apply_discount(100.0, 120)
print("the message contains the wrong value")   # → the message contains the wrong value
```

Two important rules:

- `match` is a **regular expression** (Session 1) searched with `re.search` in the exception text. Special characters (`.`, `(`, `+`, `?`) must be escaped or wrapped with `re.escape(...)`.
- If the block does **not** raise the exception, the test fails with the message `DID NOT RAISE ValueError`. That is exactly the behaviour we want: the application accepted a value it should have rejected.

```python
# (continued)
try:
    with pytest.raises(ValueError):
        apply_discount(100.0, 10)          # valid data: nothing is raised
except BaseException as outcome:           # demonstration only: in tests you NEVER catch this outcome
    print(type(outcome).__name__, "-", outcome)   # → Failed - DID NOT RAISE ValueError
```

### 3.5 Decimal numbers: pytest.approx

In Session 1 we saw that `0.1 + 0.2` is not exactly `0.3`, because `float` numbers are binary approximations. `pytest.approx` compares with a **tolerance**: by default, a relative difference of at most one millionth (`1e-6`) of the expected value.

```python
# (continued)
print(0.1 + 0.2 == 0.3)                                       # → False
print(0.1 + 0.2 == pytest.approx(0.3))                        # → True
print(0.3001 == pytest.approx(0.3))                           # → False
print(0.3001 == pytest.approx(0.3, rel=1e-3))                 # → True
print([0.1 + 0.2, 0.2 + 0.4] == pytest.approx([0.3, 0.6]))    # → True
print(order_total([(19.99, 3)]) == pytest.approx(72.56, abs=0.01))   # → True
```

- `rel` sets the relative (percentage) tolerance, `abs` the absolute one (for example, one cent: `abs=0.01`).
- If you give only `abs`, pytest no longer applies the default relative tolerance.
- `approx` also works on lists, tuples and dictionaries with numeric values.

> 💡 Did you know? In real financial applications, amounts are usually computed with `decimal.Decimal`, not `float`, precisely to avoid rounding errors. `pytest.approx` does not fix a wrong calculation: it only lets you correctly compare results that are, by their nature, approximate. If your application works with `Decimal`, compare exact `Decimal` values.

### 3.6 Assertions that cannot fail

The most dangerous assertion is the one that **always passes**. Here is the classic parentheses trap:

```python
# (continued)
assert (apply_discount(100.0, 10) == 91.0, "wrong discount")   # a non-empty tuple: always "true"
print("the assertion “passed” even though the result is wrong")   # → the assertion “passed” even though the result is wrong
```

The parentheses turn the expression into a two-element **tuple**, and a non-empty tuple is always *truthy* (Session 1). Python does show a compile-time warning (`SyntaxWarning: assertion is always true, perhaps remove parentheses?`), but in a long CI log it is easily missed. The correct form has no parentheses: `assert apply_discount(100.0, 10) == 91.0, "wrong discount"`.

::: tip 💡 QualiAdept Analogy: "The referee and VAR"
A plain `assert`, without pytest, is the referee who blows the whistle and nothing more: you know something was wrong, but not what. An `assert` rewritten by pytest is VAR: it replays the incident in slow motion, shows you each player's position (the intermediate values) and the offside line (the exact difference). Nobody accepts an important match without VAR any more. Do not accept a test suite whose failure reports you cannot read in ten seconds.
:::


#### 🕵️ The Tester's Eye: vague assertions

`assert result`, `assert len(items) > 0` or `assert response.status_code != 500` are assertions that pass for almost any result. The first passes for any non-zero number, the second for any non-empty list, the third for a 404 or a 401. Always ask yourself: "what **exact** value do I expect?". If you do not know it, you have not understood the requirement yet, and your test is, at best, a smoke test. The legitimate exception: when the exact value cannot be known (a generated ID, a timestamp), you check its shape (type, length, a regex), not just its existence.

---

#### 🧪 Reflection exercise

Write down on paper the failure report you expect for `assert apply_discount(19.99, 15) == 17.0`. Which value will appear on the `+  where` line? Then run the test and compare. Bonus: which test would you write to check that `apply_discount` rounds **correctly**, not just that it returns "something close"?

## Chapter 4: Running Tests from the Command Line ⌨️

::: info 🧠 Perspective
In Manual QA (Session 4) we learned to filter Jira tickets with JQL: "all critical bugs in the current sprint, unresolved". The pytest command line is the JQL of automated tests. The same suite can be run in full, before a release, or only in part: the checkout tests, the critical tests, the tests that failed yesterday. An efficient automation tester spends more time in the terminal than in any other tool, and mastering a handful of options saves hours every week.
:::


### 4.1 The possible outcomes of a test

![Fig. 8 — The possible outcomes of a pytest test](/images/sessions/python-for-testing/py_s5_en/fig08_outcomes.png)
<span class="image-caption">**Fig. 8** — The possible outcomes of a pytest test:</span>

- **`.` passed**: the test passed.
- **`F` failed**: an assertion failed or the test raised an unexpected exception.
- **`E` error**: an error outside the test itself, for example while preparing data (a *fixture*, Session 6).
- **`s` skipped**: the test was skipped on purpose (the `skip`/`skipif` markers).
- **`x` xfailed**: the test failed, but it **was expected** to fail (a known bug, the `xfail` marker).
- **`X` xpassed**: the test marked "expected to fail" passed. It usually means the bug was fixed and the marker must be removed.

### 4.2 More or less detail: -q and -v

`-q` (*quiet*) shows only the progress line and the summary, as we saw above. `-v` (*verbose*) shows one line per test, with the full name and the result:

```text
$ pytest -v tests/unit/test_pricing.py
============================= test session starts ==============================
platform win32 -- Python 3.12.x, pytest-9.x.x, pluggy-1.x.x -- C:\proiecte\qualiadept-python-for-testing\.venv\Scripts\python.exe
cachedir: .pytest_cache
rootdir: C:\proiecte\qualiadept-python-for-testing
configfile: pytest.ini
collected 6 items

tests/unit/test_pricing.py::test_no_discount PASSED                       [ 17%]
tests/unit/test_pricing.py::test_ten_percent_discount PASSED              [ 33%]
tests/unit/test_pricing.py::test_full_discount PASSED                     [ 50%]
tests/unit/test_pricing.py::test_rounding_to_two_decimals PASSED          [ 67%]
tests/unit/test_pricing.py::test_total_with_coupon PASSED                 [ 83%]
tests/unit/test_pricing.py::test_total_with_standard_vat FAILED           [100%]

=================================== FAILURES ===================================
_________________________ test_total_with_standard_vat _________________________

    def test_total_with_standard_vat():
>       assert order_total([(100.0, 2)]) == 238.0
E       assert 242.0 == 238.0
E        +  where 242.0 = order_total([(100.0, 2)])

tests/unit/test_pricing.py:27: AssertionError
=========================== short test summary info ============================
FAILED tests/unit/test_pricing.py::test_total_with_standard_vat - assert 242....
========================= 1 failed, 5 passed in 0.05s ==========================
```

In CI, `-q` keeps the logs short. Locally, when you investigate, `-v` (or `-vv`, for full diffs) shows you exactly what ran.

### 4.3 Program output: -s

By default, pytest **captures** everything the tests write with `print()` and shows it only for failed tests, in a `Captured stdout call` section. That way, the logs of passing tests do not clutter your terminal. With `-s` (short for `--capture=no`), the messages appear immediately, in real time, which is useful when you debug a slow test or follow the steps of a UI test.

```bash
pytest -s tests/unit/test_pricing.py::test_total_with_coupon     # see the prints in real time
```

### 4.4 Selecting by name: -k

The `-k` option takes an **expression** and runs only the tests whose names match. Matching is done on pieces of text (*substrings*), ignoring case, and applies to the test name, the class name and the file name (as well as marker names). Expressions can combine words with `and`, `or`, `not` and parentheses:

```text
$ pytest -v -k "discount and not full" tests/unit/test_pricing.py
============================= test session starts ==============================
platform win32 -- Python 3.12.x, pytest-9.x.x, pluggy-1.x.x -- C:\proiecte\qualiadept-python-for-testing\.venv\Scripts\python.exe
cachedir: .pytest_cache
rootdir: C:\proiecte\qualiadept-python-for-testing
configfile: pytest.ini
collected 6 items / 4 deselected / 2 selected

tests/unit/test_pricing.py::test_no_discount PASSED                       [ 50%]
tests/unit/test_pricing.py::test_ten_percent_discount PASSED              [100%]

======================= 2 passed, 4 deselected in 0.02s ========================
```

![Fig. 9 — How -k picks the tests that run](/images/sessions/python-for-testing/py_s5_en/fig09_k_selection.png)
<span class="image-caption">**Fig. 9** — How `-k` picks the tests that run:</span>

- **All collected tests**: the six tests in `test_pricing.py`.
- **`discount`**: keeps the tests whose name contains the word "discount" (three tests).
- **`and not full`**: removes `test_full_discount` from them.
- **The result**: two tests selected, four deselected. Deselected tests are not "skipped": they are simply not part of this run.
- **The trap**: substring matching can catch more than you want. `-k "act"` selects both `test_update_contact` and `test_activate_account`. Choose words that are specific enough and check the selection with `--co` before running.

### 4.5 Stopping and re-running: -x, --maxfail, --lf, --ff

| Option | What it does | When you use it |
|---|---|---|
| `-x` | stops at the first failed test | a chain failure (for example, the application does not start) would produce hundreds of identical errors |
| `--maxfail=3` | stops after 3 failures | you want a few examples, not the whole report |
| `--lf` (*last failed*) | runs only the tests that failed in the previous run | you fix a bug and want to check just those tests quickly |
| `--ff` (*failed first*) | runs last time's failures first, then the rest | you want quick feedback and also the full run |
| `--co` | only lists the tests, does not run them | you check what a `-k` or `-m` expression would run |

pytest remembers the results in the `.pytest_cache` folder at the project root. Add it to `.gitignore`: it is local memory, not code.

### 4.6 Terminal reports: -r, --durations, --tb

- `-r` plus letters chooses what appears in the final summary: `f` failures, `E` errors, `s` skipped, `x` xfail, `X` xpass, `a` everything except passes, `A` absolutely everything. Our project has `-ra` in `pytest.ini`.
- `--durations=5` shows the 5 slowest tests. A unit test that takes a second is almost certainly a badly written test.
- `--tb=short`, `--tb=line` and `--tb=no` shorten (or remove) the *traceback* blocks, which helps when you have dozens of failures and want the big picture first.

![Fig. 10 — Command-line options map](/images/sessions/python-for-testing/py_s5_en/fig10_cli_map.png)
<span class="image-caption">**Fig. 10** — Command-line options map:</span>

- **Detail**: `-q`, `-v`, `-vv`, `-s`.
- **Selection**: paths and node IDs, `-k`, `-m`, `--co`.
- **Stop and re-run**: `-x`, `--maxfail`, `--lf`, `--ff`.
- **Reports**: `-r`, `--durations`, `--tb`, and from Session 10 HTML and Allure reports.

::: tip 💡 QualiAdept Analogy: "Jira filters"
Think of `-k` and `-m` as saved filters in Jira. "All critical bugs in the Payments module" is a JQL query; "all smoke tests for checkout" is `pytest -m smoke -k checkout`. As in Jira, the power does not lie in knowing them all by heart, but in having three or four good filters you use every day and knowing exactly what each one returns.
:::


#### 🕵️ The Tester's Eye: local options do not belong in CI

`-k`, `--lf`, `-x` and `-s` are tools for **local** work. If one of them accidentally ends up in `addopts` in `pytest.ini` or in the CI script, the suite runs only part of the tests and the report stays green. We have seen projects where a `-k smoke` forgotten in the configuration meant that, for months, only 8 tests out of 600 ran. The rule: in CI you run **everything** (or explicitly documented marker sets, as in Chapter 5), and the number of tests run appears in the report and is tracked.

---

#### 🧪 Reflection exercise

Write the pytest commands for three real situations: (1) you fixed a bug and want to run only the tests that failed yesterday; (2) you want all the coupon tests, with the full name of each; (3) the application seems not to start at all and you do not want 300 identical errors. Check each command with `--co` before running it.

## Chapter 5: Markers: smoke, skip, skipif and xfail 🏷️

::: info 🧠 Perspective
A mature suite has hundreds of tests, but they are not all equally important and they cannot all run at any time. Some are critical and must run on every commit (*smoke*), others make up the full regression run before a release, a few are slow, and others depend on an environment that is not always available. In Manual QA (Session 2) we discussed test prioritisation in the test plan. Markers are how we write that prioritisation **directly in the code**, so that pytest can apply it on its own.
:::


### 5.1 Custom markers: smoke, regression, slow

A marker is a decorator of the form `@pytest.mark.name`. A test can have several markers. Here are the project's checkout tests, labelled:

```python
"""The checkout tests, labelled with markers (tests/unit/test_checkout.py)."""
import pytest
from src.qa_utils.pricing import apply_discount, order_total, format_price_ro

PAYMENT_SANDBOX_URL = None      # the address of the payment test environment; not configured here


@pytest.mark.smoke
def test_simple_total():
    assert order_total([(10.0, 1)]) == 12.1


@pytest.mark.smoke
@pytest.mark.regression
def test_coupon_qa20():
    assert order_total([(100.0, 1)], coupon="QA20") == 96.8


@pytest.mark.regression
def test_invalid_coupon():
    with pytest.raises(ValueError, match="Invalid coupon"):
        order_total([(100.0, 1)], coupon="FAKE")


@pytest.mark.regression
@pytest.mark.slow
def test_large_order():
    items = [(0.99, 1)] * 10_000
    assert order_total(items) == pytest.approx(11979.0)


@pytest.mark.xfail(reason="BUG-217: the thousands separator is missing", strict=True)
def test_price_format_with_thousands():
    assert format_price_ro(1234.5) == "1.234,50 lei"


@pytest.mark.skipif(PAYMENT_SANDBOX_URL is None, reason="the payment test environment is not configured")
def test_card_payment():
    assert False, "must not run without PAYMENT_SANDBOX_URL"
```

Custom markers (`smoke`, `regression`, `slow`) must be **registered** in `pytest.ini`, in the `markers` section, with a description. With `strict_markers = true`, a misspelt marker (`@pytest.mark.smok`) no longer goes unnoticed: collection stops with an error such as `'smok' not found in markers configuration option`. Without this option, pytest only shows a warning, and your "smoke" test silently disappears from the smoke run.

### 5.2 Selecting by marker: -m

The `-m` option takes an expression with **marker names**, combined with `and`, `or` and `not`:

```text
$ pytest -v -m smoke tests/unit/test_checkout.py
============================= test session starts ==============================
platform win32 -- Python 3.12.x, pytest-9.x.x, pluggy-1.x.x -- C:\proiecte\qualiadept-python-for-testing\.venv\Scripts\python.exe
cachedir: .pytest_cache
rootdir: C:\proiecte\qualiadept-python-for-testing
configfile: pytest.ini
collected 6 items / 4 deselected / 2 selected

tests/unit/test_checkout.py::test_simple_total PASSED                     [ 50%]
tests/unit/test_checkout.py::test_coupon_qa20 PASSED                      [100%]

======================= 2 passed, 4 deselected in 0.02s ========================
```

```text
$ pytest -q -m "regression and not slow" tests/unit/test_checkout.py
..                                                                        [100%]
2 passed, 4 deselected in 0.02s
```

The difference from `-k`: `-m` looks **only** at markers, and the match is exact (`smoke`, not "smo"). For stable, documented test sets (what we run on every commit, what we run at night), use markers. For quick, ad hoc selections, use `-k`.

![Fig. 11 — Choosing between skip, skipif and xfail](/images/sessions/python-for-testing/py_s5_en/fig11_markers_decision.png)
<span class="image-caption">**Fig. 11** — Choosing between `skip`, `skipif` and `xfail`:</span>

- **Does the test make no sense right now, wherever it runs?** (feature not implemented, test temporarily disabled) → `skip`, always with a reason.
- **Does it make no sense only under certain conditions?** (another operating system, a missing test service, a Python version) → `skipif(condition, reason=...)`.
- **Does the test describe the requirement correctly, but the application has a known bug?** → `xfail(reason="BUG-...", strict=True)`.
- **Otherwise**: the test runs normally. A marker fixes nothing; it only documents a decision.

### 5.3 skip and skipif: skipped, but visible tests

`test_card_payment` needs the payment processor's test environment, which is not configured here. With `skipif`, the test is skipped **with a reason**, and the reason appears in the summary thanks to the `-ra` option:

```text
$ pytest -q tests/unit/test_checkout.py
....xs                                                                    [100%]
=========================== short test summary info ============================
SKIPPED [1] tests/unit/test_checkout.py:37: the payment test environment is not configured
XFAIL tests/unit/test_checkout.py::test_price_format_with_thousands - BUG-217: the thousands separator is missing
4 passed, 1 skipped, 1 xfailed in 0.04s
```

The `SKIPPED` line says which test was skipped and why; the `XFAIL` line says that a test failed, as expected, because of bug `BUG-217`. Neither of them turns the suite red, but neither is hidden.

### 5.4 xfail: tracking a known bug

`test_price_format_with_thousands` describes the requirement correctly (`1.234,50 lei`), but the application still has bug `BUG-217`. We have three bad options and one good one:

- **delete** the test: we lose the requirement from the suite and forget the bug;
- **change** the expected value to `1234,50 lei`: the test becomes a lie;
- leave it **red**: the whole suite is red, and the team gets used to ignoring red;
- mark it **`xfail` with `strict=True`**: the test runs, its failure is expected and reported separately, and on the day the bug is fixed the test **passes** and, because the marker is strict, the run fails with a clear message.

Suppose a developer fixes the function:

```python
def format_price_ro(value: float) -> str:
    """The price in Romanian format, for example 1.234,50 lei (BUG-217 fixed)."""
    return f"{value:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".") + " lei"

print(format_price_ro(1234.5))       # → 1.234,50 lei
print(format_price_ro(1234567.891))  # → 1.234.567,89 lei
print(format_price_ro(5))            # → 5,00 lei
```

On the next run, the test marked `xfail` passes, and pytest reports it as a failure, precisely so that no stale marker remains in the code:

```text
$ pytest -q tests/unit/test_checkout.py
....Fs                                                                    [100%]
=================================== FAILURES ===================================
_______________________ test_price_format_with_thousands _______________________
[XPASS(strict)] BUG-217: the thousands separator is missing
=========================== short test summary info ============================
SKIPPED [1] tests/unit/test_checkout.py:37: the payment test environment is not configured
FAILED tests/unit/test_checkout.py::test_price_format_with_thousands
1 failed, 4 passed, 1 skipped in 0.04s
```

The `[XPASS(strict)]` message means: "the test you marked as a known bug has passed". The right action is to remove the `xfail` marker and close ticket `BUG-217` in Jira. That is exactly the role of `strict=True`: to turn the marker into a reminder that cannot be ignored.

> 💡 Did you know? Since pytest 9, you can make every `xfail` marker strict by default with the `strict_xfail = true` option in the configuration file, or switch on the full "strict mode" (`strict = true`), which enables `strict_config`, `strict_markers`, `strict_parametrization_ids` and `strict_xfail` at once. Full strict mode is recommended only if you pin the exact pytest version you use, because future versions may add new rules.

::: tip 💡 QualiAdept Analogy: "Triage in the emergency room"
In the emergency room, every patient gets a colour: red, yellow, green. The doctor does not treat patients "less", just in a different order. Markers are your suite's triage: `smoke` are the red cases, checked on every commit; `regression` are all the cases, checked before a release; `skip` is the patient sent to another clinic with a referral letter (the reason); and `xfail` is the patient with a known diagnosis, under observation, who must be re-assessed as soon as their condition changes.
:::


#### 🕵️ The Tester's Eye: xfail is not a rug to sweep bugs under

The fastest way to get a "green" suite is to mark everything that fails with `skip` or `xfail`. A few hygiene rules we apply in every project:

- every `skip` and every `xfail` has a `reason`, and every `xfail` has the **ticket ID** (`BUG-217`) in its reason;
- `xfail` is used with `strict=True` (or globally, with `strict_xfail = true`);
- the number of `skipped` and `xfailed` tests is tracked over time, like any other quality indicator; if it only grows, the suite is degrading;
- an `xfail` with no linked ticket, older than one sprint, is discussed at the retrospective.

---

#### 🧪 Reflection exercise

Look at the last three bugs reported in your project (or invent three for OrangeHRM). For each one, decide: do you write a new test marked `xfail(strict=True)`, a `skipif` test, or a normal test that must fail until the fix? Justify the choice in one sentence, as in a comment on the Jira ticket.

## Chapter 6: 🛡️ The Tester's Eye & AI Guardrails

::: info 🧠 Perspective
AI assistants write pytest tests very quickly: dozens of `test_...` functions, with nice names and docstrings. The problem is that an automatically generated test can be **green for the wrong reasons**. In Session 1 we saw assertions that pass on broken code; in Session 4, tests that do not notice shared state. Here we gather all the patterns into a checklist and learn the technique any tester can use to prove, in a few minutes, that a suite really tests something: *mutation testing*.
:::


### 6.1 Tests that cannot fail

Four patterns come up again and again in AI-generated tests:

```python
# (continued) – four tests that always pass, whatever the code does
def test_discount_ai_1():
    assert (apply_discount(200.0, 10) == 999, "discount")     # tuple: always true

def test_discount_ai_2():
    result = apply_discount(200.0, 10)                         # the assertion is missing

def test_discount_ai_3():
    assert apply_discount(200.0, 10)                           # any non-zero number passes

def test_discount_ai_4():
    try:
        assert apply_discount(200.0, 10) == 999
    except AssertionError:
        pass                                                   # the failure is "swallowed"


for test in (test_discount_ai_1, test_discount_ai_2, test_discount_ai_3, test_discount_ai_4):
    test()
print("all four “passed”, even though 999 is wrong")   # → all four “passed”, even though 999 is wrong
```

A fifth pattern is subtler: the test that **recomputes** the expected result with the same formula as the application (`expected = round(price * (100 - percent) / 100, 2)`). If the application's formula is wrong, the test copies it, and the mistake goes unnoticed. The expected value must come from the **requirement** (a price table, an example from the Product Owner, a calculation done separately), not from the code.

### 6.2 Mutation testing: testing the tests

The idea is simple: we deliberately introduce a small defect into the code (a **mutant**) and run the suite. If at least one test fails, the mutant has been "killed" and the suite did its job. If all the tests pass, the mutant "survives": we have found an area of the code that the tests do not actually check.

Let's try it on `apply_discount`, with a weak suite of only two tests:

```python
# (continued) – uses apply_discount from pricing.py
original = apply_discount

def m_no_rounding(price, percent):
    if price < 0: raise ValueError("negative")
    if not 0 <= percent <= 100: raise ValueError("percent")
    return price * (100 - percent) / 100

def m_limit_100(price, percent):
    if price < 0: raise ValueError("negative")
    if not 0 <= percent < 100: raise ValueError("percent")      # < instead of <=
    return round(price * (100 - percent) / 100, 2)

def m_negative_price_accepted(price, percent):
    if not 0 <= percent <= 100: raise ValueError("percent")
    return round(price * (100 - percent) / 100, 2)

def m_absolute_subtraction(price, percent):
    if price < 0: raise ValueError("negative")
    if not 0 <= percent <= 100: raise ValueError("percent")
    return round(price - percent, 2)

MUTANTS = {"no rounding": m_no_rounding, "100% limit": m_limit_100,
           "negative price accepted": m_negative_price_accepted, "absolute subtraction": m_absolute_subtraction}

def is_killed(mutant, tests):
    """Runs the suite on the mutant: True if at least one test fails."""
    globals()["apply_discount"] = mutant
    try:
        for test in tests:
            try:
                test()
            except BaseException:        # also covers the "DID NOT RAISE" outcome of pytest.raises
                return True
        return False
    finally:
        globals()["apply_discount"] = original

def test_discount_10():
    assert apply_discount(200.0, 10) == 180.0

def test_no_discount():
    assert apply_discount(250.0, 0) == 250.0

weak_suite = [test_discount_10, test_no_discount]
for name, mutant in MUTANTS.items():
    print(f"{name:<24} {'killed' if is_killed(mutant, weak_suite) else 'SURVIVES'}")
# → no rounding              SURVIVES
# → 100% limit               SURVIVES
# → negative price accepted  SURVIVES
# → absolute subtraction     killed
```

Three mutants out of four survive. The suite "passes", but it would catch neither the missing rounding, nor an error at the 100% boundary value, nor the acceptance of a negative price. We add three tests, designed exactly as in Manual QA (Session 5): a value that needs rounding, the boundary value and an invalid equivalence class:

```python
# (continued) – uses MUTANTS, is_killed and weak_suite from above
import pytest

def test_rounding_to_two_decimals():
    assert apply_discount(19.99, 15) == 16.99

def test_full_discount():
    assert apply_discount(99.99, 100) == 0.0

def test_negative_price():
    with pytest.raises(ValueError):
        apply_discount(-1.0, 10)

strong_suite = weak_suite + [test_rounding_to_two_decimals, test_full_discount, test_negative_price]
killed = sum(is_killed(m, strong_suite) for m in MUTANTS.values())
print(f"Mutants killed: {killed}/{len(MUTANTS)}")   # → Mutants killed: 4/4
```

![Fig. 12 — Mutant matrix: weak suite vs. strengthened suite](/images/sessions/python-for-testing/py_s5_en/fig12_mutation_matrix.png)
<span class="image-caption">**Fig. 12** — Mutant matrix: weak suite vs. strengthened suite:</span>

- **The rows**: the four mutants of the `apply_discount` function.
- **The columns**: the tests. A red cell means that test caught ("killed") the mutant.
- **The weak suite**: only the 10% test kills a mutant; three survive.
- **The strengthened suite**: every mutant is killed by at least one new test, designed around a boundary value or an equivalence class.
- **In practice**: tools such as `mutmut` automatically generate and run hundreds of mutants. The principle is the one shown here.

### 6.3 Checklist for AI-generated tests

| Question | Warning sign |
|---|---|
| Does every test have at least one `assert` or `pytest.raises`? | tests with no check at all |
| Does the assertion compare with an **exact** value taken from the requirement? | `assert result`, `assert len(x) > 0`, a value recomputed with the code's formula |
| Are there parentheses around the assertion? | `assert (a == b, "message")` |
| Is there a `try/except` in the test? | the failure may be "swallowed" |
| Do the tests cover boundary values and invalid data? | only the "happy path" |
| If I deliberately break the code, does at least one test fail? | surviving mutants |
| Do skipped or `xfail` tests have a reason and a ticket? | `skip` without `reason`, `xfail` without a bug ID |

#### 🕵️ The Tester's Eye: the five-minute rule

Before you accept a set of AI-generated tests, give it five minutes of "sabotage": change a `<=` into `<`, delete a rounding, invert a condition. Run the tests after each change. If nothing fails, you have found a gap and you know exactly where to add the missing test. Five minutes of sabotage are worth more than an hour of reading code.

---

#### 🧪 Reflection exercise

Think of a fifth mutant for `apply_discount` that would survive **even** the strengthened suite above (hint: what happens with a percentage between 100 and 101, or with a price of exactly 0?). Which test would you add to kill it?

## Chapter 7: 💻 Practical Coding Challenges

::: info 🧠 Perspective
The challenges in this session are different from the ones so far: in two of them **you write the tests**, and the verification code tests your... tests, by running them on broken versions of the application. That is the real work of an automation engineer. Work locally: create a `test_challenge_N.py` file for each one, copy the starter code into it, complete it, then add the verification tests at the end and run the file with `python test_challenge_N.py` (or with `pytest -q test_challenge_N.py`, so that your own tests run too). The complete solutions are in the Appendix.
:::


### 7.1 Challenge 1: the test suite for apply_discount

**Scenario:** you have received the `apply_discount` function and must write its unit test suite.

**Requirement:** write **at least six** test functions (`test_...`) that pass on the correct implementation and that, together, kill all five mutants in the verification tests. Use `pytest.raises` for invalid data.

```python
# Starter code – Challenge 1
import pytest


def apply_discount(price: float, percent: float) -> float:
    """The price after a percentage discount, rounded to 2 decimals."""
    if price < 0:
        raise ValueError(f"The price cannot be negative: {price}")
    if not 0 <= percent <= 100:
        raise ValueError(f"The percentage must be between 0 and 100, not {percent}")
    return round(price * (100 - percent) / 100, 2)


# Write your tests here: test_..., test_..., (at least 6)
def test_example():
    pass
```

```python
# Verification tests – Challenge 1
_REAL = apply_discount

def _m_no_rounding(price, percent):
    if price < 0 or not 0 <= percent <= 100:
        return _REAL(price, percent)
    return price * (100 - percent) / 100

def _m_100_rejected(price, percent):
    if percent == 100:
        raise ValueError("percent")
    return _REAL(price, percent)

def _m_over_100_accepted(price, percent):
    if 100 < percent <= 200:
        return 0.0
    return _REAL(price, percent)

def _m_negative_price_accepted(price, percent):
    if price < 0 and 0 <= percent <= 100:
        return round(price * (100 - percent) / 100, 2)
    return _REAL(price, percent)

def _m_absolute_subtraction(price, percent):
    if price < 0 or not 0 <= percent <= 100:
        return _REAL(price, percent)
    return round(price - percent, 2)

_MUTANTS = {"no rounding": _m_no_rounding, "100% rejected": _m_100_rejected,
            "percentage over 100 accepted": _m_over_100_accepted,
            "negative price accepted": _m_negative_price_accepted, "absolute subtraction": _m_absolute_subtraction}
_tests = [f for n, f in list(globals().items()) if n.startswith("test_") and callable(f)]
assert len(_tests) >= 6, f"you only have {len(_tests)} tests; write at least 6"
def _suite_passes(impl):
    globals()["apply_discount"] = impl
    try:
        for t in _tests:
            try:
                t()
            except BaseException:
                return False
        return True
    finally:
        globals()["apply_discount"] = _REAL
assert _suite_passes(_REAL), "the tests must pass on the correct implementation"
_survivors = [name for name, m in _MUTANTS.items() if _suite_passes(m)]
assert not _survivors, f"surviving mutants: {_survivors}"
print("Challenge 1: all tests passed")   # → Challenge 1: all tests passed
```

**Hint:** think about each mutant in turn: which input value would give a different result? You need a value that requires rounding, the 0% and 100% limits, a percentage slightly above 100 and a negative price.

### 7.2 Challenge 2: implement from the tests (TDD)

**Scenario:** the product team has defined the delivery rules and a colleague has already written the tests. You write the function until the tests pass. This is the classic *Test-Driven Development* cycle: first the test (red), then the code (green).

**Rules for `shipping_cost(weight_kg, country="RO", express=False)`:**

- Romania (`RO`): 15 lei for up to 2 kg, plus 5 lei for each additional kilogram **started**;
- deliverable EU countries (`DE`, `FR`, `IT`, `HU`, `BG`): 45 lei for up to 2 kg, plus 10 lei for each additional kilogram started;
- `express=True` multiplies the cost by 1.5; the result is rounded to 2 decimals;
- the country code ignores case and surrounding spaces;
- a weight less than or equal to 0 raises `ValueError` with the message "Weight must be positive"; a non-deliverable country raises `ValueError` with the message "Country not deliverable: XX".

```python
# Starter code – Challenge 2
import math
import pytest


def shipping_cost(weight_kg: float, country: str = "RO", express: bool = False) -> float:
    # 1. Validate the weight and normalise the country code
    # 2. Pick the base rate and the rate per additional kilogram
    # 3. Additional kilograms started: math.ceil(weight_kg - 2), if weight_kg > 2
    # 4. Apply express and round to 2 decimals
    pass
```

```python
# Verification tests – Challenge 2
assert shipping_cost(1.5) == 15.0
assert shipping_cost(2) == 15.0                       # the boundary value: exactly 2 kg
assert shipping_cost(2.01) == 20.0                    # one additional kilogram started
assert shipping_cost(4.5) == 30.0                     # 2.5 additional kg -> 3 kg started
assert shipping_cost(3, "de") == 55.0
assert shipping_cost(2, express=True) == pytest.approx(22.5)
assert shipping_cost(5, " fr ", express=True) == pytest.approx(112.5)
with pytest.raises(ValueError, match="positive"):
    shipping_cost(0)
with pytest.raises(ValueError, match="Country not deliverable: US"):
    shipping_cost(1, "us")
print("Challenge 2: all tests passed")   # → Challenge 2: all tests passed
```

**Hint:** keep the rates in a dictionary, for example `RATES = {"RO": (15.0, 5.0), "DE": (45.0, 10.0), ...}`. That way a new country is added with one line, and the tests do not change.

### 7.3 Challenge 3: fix the AI-generated tests

**Scenario:** an AI assistant wrote four tests for the `apply_coupon` function. They all pass. The problem is that they would also pass on a completely wrong implementation.

**Requirement:** rewrite the four tests so that they correctly check the requirement (QA10 = 10% discount, QA20 = 20%, the code ignores case, an unknown code raises `ValueError`). The verification tests run them on the correct implementation (they must pass) and on four broken implementations (they must fail).

```python
# Starter code – Challenge 3
import pytest

COUPONS = {"QA10": 10, "QA20": 20}


def apply_coupon(total: float, code: str) -> float:
    key = code.strip().upper()
    if key not in COUPONS:
        raise ValueError(f"Invalid coupon: {code}")
    return round(total * (100 - COUPONS[key]) / 100, 2)


# The AI-generated tests – fix all four, keeping their names
def test_qa10():
    assert (apply_coupon(100.0, "QA10") == 90.0, "QA10 must give 10%")

def test_qa20():
    result = apply_coupon(100.0, "QA20")

def test_invalid_coupon():
    try:
        apply_coupon(100.0, "FAKE")
    except ValueError:
        pass

def test_lowercase():
    assert apply_coupon(100.0, "qa10")
```

```python
# Verification tests – Challenge 3
_REAL = apply_coupon
_BROKEN = {
    "QA10 without discount": lambda t, c: t if c.strip().upper() == "QA10" else _REAL(t, c),
    "QA20 gives only 10%": lambda t, c: _REAL(t, "QA10") if c.strip().upper() == "QA20" else _REAL(t, c),
    "unknown code accepted": lambda t, c: _REAL(t, c) if c.strip().upper() in COUPONS else t,
    "lowercase ignored": lambda t, c: t if c != c.upper() else _REAL(t, c),
}
_tests = [test_qa10, test_qa20, test_invalid_coupon, test_lowercase]
def _all_pass(impl):
    globals()["apply_coupon"] = impl
    try:
        for t in _tests:
            try:
                t()
            except BaseException:
                return False
        return True
    finally:
        globals()["apply_coupon"] = _REAL
assert _all_pass(_REAL), "the fixed tests must pass on the correct implementation"
_survivors = [name for name, impl in _BROKEN.items() if _all_pass(impl)]
assert not _survivors, f"undetected wrong implementations: {_survivors}"
print("Challenge 3: all tests passed")   # → Challenge 3: all tests passed
```

**Hint:** each original test has one of the patterns from Chapter 6: a tuple, a missing assertion, a "swallowed" failure, a vague assertion.

### 7.4 Challenge 4: label the suite with markers

**Scenario:** the checkout suite has grown, and the team wants to be able to run it in parts. The tests are written; the markers and the configuration are missing.

**Requirement:**

- `test_admin_login` and `test_card_payment` → the `smoke` **and** `regression` markers;
- `test_order_history` → `regression` only;
- `test_pdf_invoice_export` → strict `xfail`, with the reason "BUG-342: the PDF does not contain VAT";
- `test_paypal_payment` → `skip`, with a reason (PayPal is not configured in the test environment);
- the `PYTEST_INI` text must register the `smoke` and `regression` markers and enable `strict_markers = true`.

```python
# Starter code – Challenge 4
import pytest

PYTEST_INI = """
[pytest]
testpaths = tests
"""


def test_admin_login():
    assert "Admin".lower() == "admin"

def test_card_payment():
    assert round(100 * 1.21, 2) == 121.0

def test_order_history():
    assert sorted([3, 1, 2]) == [1, 2, 3]

def test_pdf_invoice_export():
    assert "VAT" in "Invoice no. 17 - total 121.00 lei"

def test_paypal_payment():
    raise RuntimeError("PayPal is not available")
```

```python
# Verification tests – Challenge 4
def _names(func):
    return sorted(m.name for m in getattr(func, "pytestmark", []))
def _mark(func, name):
    return [m for m in getattr(func, "pytestmark", []) if m.name == name][0]
assert _names(test_admin_login) == ["regression", "smoke"]
assert _names(test_card_payment) == ["regression", "smoke"]
assert _names(test_order_history) == ["regression"]
xf = _mark(test_pdf_invoice_export, "xfail")
assert xf.kwargs.get("strict") is True and "BUG-342" in xf.kwargs.get("reason", "")
assert _mark(test_paypal_payment, "skip").kwargs.get("reason")
assert "strict_markers = true" in PYTEST_INI
assert "smoke:" in PYTEST_INI and "regression:" in PYTEST_INI
print("Challenge 4: all tests passed")   # → Challenge 4: all tests passed
```

**Hint:** markers are read from the bottom up, but their order does not matter to pytest. Then run `pytest -m smoke -v` and `pytest -m "regression and not smoke" -v` locally and check for yourself which tests are selected.

#### 🕵️ The Tester's Eye: the Challenge 1 verification is itself a small framework

Look once more at the verification tests of Challenge 1. In short, they do what a *mutation testing* tool does: they replace the function under test with broken variants, run your suite and count the survivors. You do not need a special tool to apply the idea: a few small functions and a loop are enough to prove to a sceptical colleague that a suite is good, or that it has gaps.

## Chapter 8: Recap, Conclusions and the Practical Mission 🎯

::: info 🧠 Perspective
From this session on, your tests are no longer scripts you start by hand: they are a **suite** that a tool discovers, runs, filters and reports on. Everything that follows in the course builds on this: in Session 6 we will prepare test data with *fixtures* and run the same test on dozens of combinations with `parametrize`, in Session 7 we will test real APIs, and from Session 8 we will drive the browser. All of them will be pytest tests.
:::


### 8.1 Recap

| Concept | What to remember | The classic trap |
|---|---|---|
| pytest vs. `unittest` | plain functions and `assert`; pytest also runs `unittest` tests | rewriting an old suite that works |
| Test discovery | `test_*.py`, `test*` functions, `Test*` classes without `__init__` | tests with the wrong name, which never run |
| Project layout | `src/` + `tests/` + `pytest.ini` | several configuration files side by side |
| `pytest.ini` | `pythonpath`, `testpaths`, `addopts`, `strict_markers`, `markers` | local working options (`-k`, `-x`) forgotten in `addopts` |
| Native assertions | `assert` rewritten by pytest, with intermediate values | `assert (a == b, "message")` |
| Failure reports | `>` the statement, `E` the explanation, file:line, summary | believing every red test is a bug in the application |
| `pytest.raises` | the exception type + `match` (regex) | a `try/except` that swallows the failure |
| `pytest.approx` | relative tolerance `1e-6` by default; `rel` and `abs` | `==` on a `float` |
| Command line | `-q`, `-v`, `-s`, `-k`, `-m`, `-x`, `--lf`, `--co`, `-ra` | "partial" selections in CI |
| Markers | `smoke`, `regression`, `slow`, registered and strict | misspelt markers, silently ignored |
| `skip` / `skipif` | always with a `reason` | tests skipped without a reason, forgotten for years |
| `xfail` | a known bug, with a ticket ID and `strict=True` | `xfail` as a place to hide failures |
| Mutation testing | you deliberately break the code and check that the tests fail | green suites that test nothing |

### 8.2 The practical mission

1. **Solve the four challenges** from Chapter 7, locally, in the portfolio project. Put each solution in a separate file in `tests/unit/`.
2. **Fix the outdated test** `test_total_with_standard_vat` in `test_pricing.py`, so that it no longer depends on a VAT rate baked into the expected value (hint: use `VAT_RATE` or compute the value from the requirement, explicitly, in the test).
3. **Make the suite stable in CI**: enable `strict_markers` and check, with `pytest --co -q | tail -1` (or `Select-Object -Last 1` in PowerShell), how many tests are collected. Write the number down: from Session 10 we will track it automatically.
4. **An AI audit**: ask an AI assistant for "pytest tests for `order_total`". Run the result through the checklist in Chapter 6 and against three mutants you write yourself. How many survive?
5. **Preparing for Session 6**: look at your tests. How many of them repeat the same three lines of set-up? How many are practically the same test with different data? These are exactly the problems we will solve with *fixtures* and `@pytest.mark.parametrize`.

> 💡 Did you know? The complete code for this session (the `src/qa_utils/pricing.py` module, the `tests/unit/test_pricing.py` and `tests/unit/test_checkout.py` tests, `pytest.ini`, the challenge starter code, the solutions and the verification tests) is in the `QA_Python_Session_5_Source_Code.zip` archive. After `pip install -r requirements.txt`, the `pytest` command runs everything. Note: the `test_total_with_standard_vat` test fails on purpose, so you can practise reading the report.

## Bonus Chapter: Three Pricing Bugs a Test Would Have Caught 💸

::: info 🧠 Perspective
Prices are perhaps the most sensitive data in an application: a mistake of one decimal place means real money, lost or given back, within minutes. The three incidents below have one thing in common: each breaks a simple business rule that could have been written as a test. A price does not drop below a threshold, a displayed value equals the computed value, a first-class ticket does not cost less than an economy one. Testers call these **invariants**: truths that must hold whatever the input data.
:::


### B.1 Amazon UK: an hour of products at one penny (12 December 2014)

On 12 December 2014, two weeks before Christmas, the prices of thousands of products sold by independent merchants on Amazon UK dropped, for about an hour, to **1 penny**. The culprit was not Amazon but a *repricing* program from a company in Londonderry (Derry), RepricerExpress, which the merchants used to adjust their prices automatically according to the competition. A defect in the program pushed prices down to the lowest possible value.

The orders were processed automatically and, according to reports in the British press, many products had already been picked up for delivery before the mistake was stopped. Some small merchants, family businesses, reported losses of tens of thousands of pounds. The software company publicly apologised.

![Photo 3 — The one-penny coin, the price thousands of products dropped to](/images/sessions/python-for-testing/photos/py_s5_penny.jpg)
<span class="image-caption">**Photo 3** — The British one-penny coin (here the 1971 version, the first year of decimal currency). In December 2014, for about an hour, this was the price shown for thousands of products on Amazon UK. Source: brismike (Numista), Wikimedia Commons, public domain.</span>

For a tester, the lesson is one of **boundary values and invariants**. A repricing algorithm has, by its nature, a dangerous direction: "lower the price while the competition is cheaper". The test that would have caught the problem is trivial: "the computed price never goes below the minimum threshold configured by the seller", checked both on ordinary cases and on extreme ones (a competitor priced at 0, a competitor with a negative price, missing competitor data).

### B.2 Excel 2007: 850 × 77.1 = 100,000 (September 2007)

In September 2007, users noticed that Excel 2007 showed **100,000** as the result of the formula `=850*77.1`, instead of 65,535. The oddity became even more interesting when someone multiplied the result by 2: Excel correctly showed 131,070. The **computed** value was therefore correct; only its **display** was wrong.

Microsoft confirmed it was a **display** error: the defect was in the code that converts the binary number to text for the screen, and it appeared only for a few values extremely close to 65,535 and 65,536, that is, to 2¹⁶. The fix was published a few weeks after the discovery, in the autumn of 2007.

The lesson is twofold. First, **the calculation layer and the display layer are tested separately**, exactly as we separated `order_total` (the calculation) from `format_price_ro` (the display) in this session. Second, the values around powers of 2 (255/256, 65,535/65,536, 2,147,483,647) are classic boundary values for software and always deserve a test, even if the requirement does not mention them.

### B.3 Cathay Pacific: first class at economy prices (1 January 2019)

On New Year's Eve between 2018 and 2019, the airline Cathay Pacific mistakenly put first-class and business-class tickets from Vietnam to North American cities on sale for about **675 dollars** return, when the usual fare could reach, according to the press, around 16,000 dollars. Bargain hunters in travel communities quickly spotted the fare and bought tickets before it was withdrawn.

The airline later announced that it would honour the tickets already issued, elegantly turning a costly mistake into a goodwill gesture.

![Photo 4 — A Cathay Pacific Airbus A350](/images/sessions/python-for-testing/photos/py_s5_cathay.jpg)
<span class="image-caption">**Photo 4** — A Cathay Pacific Airbus A350-900 at Düsseldorf airport in December 2017. A year later, the airline would mistakenly sell first-class seats at the price of economy tickets. Source: BriYYZ, Wikimedia Commons, licence CC BY-SA 2.0.</span>

For testing, the case illustrates the power of **business invariant tests**: whatever the route, date or promotion, a first-class ticket must not cost less than a business-class one, and that in turn must not cost less than an economy one. Such a test does not need to know the "correct" price; it only needs a relation that must always be true.

![Fig. 13 — Three invariants that would have caught three incidents](/images/sessions/python-for-testing/py_s5_en/fig13_price_invariants.png)
<span class="image-caption">**Fig. 13** — Three invariants that would have caught three incidents:</span>

- **The minimum threshold (Amazon, 2014)**: `price >= min_price`, for any combination of competitor prices.
- **Display = calculation (Excel, 2007)**: `parse(format(value)) == value`, including the values around 2¹⁶.
- **The order of the classes (Cathay Pacific, 2019)**: `first >= business >= economy`, for every route and every date.
- **For the tester**: invariants are cheap tests that do not depend on an exact result and that catch whole classes of defects. In Session 6 we will run them on dozens of data combinations, with `parametrize`.

::: tip 💡 QualiAdept Analogy: "The cashier's common sense"
An experienced cashier does not work out every receipt in their head, but notices at once when a television costs one leu or when a 50-lei receipt gives 200 in change. They do not know the exact value, but they know what **cannot** be true. Invariant tests are the cashier's common sense, put into code: they do not replace exact tests, but they catch the absurdities that exact tests, written only for the "normal" cases, miss.
:::


---

## Appendix: Solutions to the Challenges 🔑

::: info 🧠 Perspective
The solutions below are **one** of the correct variants. For Challenges 1 and 3 especially, there are many good suites: what matters is that your tests pass on the correct code and fail on every broken variant. Each solution assumes you have already run the challenge's starter code.
:::


### A.1 Solution to Challenge 1

```python
def test_no_discount():
    assert apply_discount(250.0, 0) == 250.0

def test_ten_percent_discount():
    assert apply_discount(200.0, 10) == 180.0

def test_rounding_to_two_decimals():
    assert apply_discount(19.99, 15) == 16.99

def test_full_discount():
    assert apply_discount(99.99, 100) == 0.0

def test_percentage_over_100():
    with pytest.raises(ValueError, match="between 0 and 100"):
        apply_discount(100.0, 100.5)

def test_negative_percentage():
    with pytest.raises(ValueError):
        apply_discount(100.0, -1)

def test_negative_price():
    with pytest.raises(ValueError, match="negative"):
        apply_discount(-0.01, 10)
```

### A.2 Solution to Challenge 2

```python
RATES = {"RO": (15.0, 5.0), "DE": (45.0, 10.0), "FR": (45.0, 10.0),
         "IT": (45.0, 10.0), "HU": (45.0, 10.0), "BG": (45.0, 10.0)}


def shipping_cost(weight_kg: float, country: str = "RO", express: bool = False) -> float:
    if weight_kg <= 0:
        raise ValueError("Weight must be positive")
    code = country.strip().upper()
    if code not in RATES:
        raise ValueError(f"Country not deliverable: {code}")
    base, per_kg = RATES[code]
    extra_kg = math.ceil(weight_kg - 2) if weight_kg > 2 else 0
    cost = base + extra_kg * per_kg
    if express:
        cost *= 1.5
    return round(cost, 2)
```

### A.3 Solution to Challenge 3

```python
def test_qa10():
    assert apply_coupon(100.0, "QA10") == 90.0, "QA10 must give 10%"

def test_qa20():
    assert apply_coupon(100.0, "QA20") == 80.0

def test_invalid_coupon():
    with pytest.raises(ValueError, match="Invalid coupon"):
        apply_coupon(100.0, "FAKE")

def test_lowercase():
    assert apply_coupon(100.0, "qa10") == 90.0
```

### A.4 Solution to Challenge 4

```python
PYTEST_INI = """
[pytest]
testpaths = tests
strict_markers = true
markers =
    smoke: critical tests, run on every commit
    regression: the full regression suite
"""


@pytest.mark.smoke
@pytest.mark.regression
def test_admin_login():
    assert "Admin".lower() == "admin"

@pytest.mark.smoke
@pytest.mark.regression
def test_card_payment():
    assert round(100 * 1.21, 2) == 121.0

@pytest.mark.regression
def test_order_history():
    assert sorted([3, 1, 2]) == [1, 2, 3]

@pytest.mark.xfail(reason="BUG-342: the PDF does not contain VAT", strict=True)
def test_pdf_invoice_export():
    assert "VAT" in "Invoice no. 17 - total 121.00 lei"

@pytest.mark.skip(reason="PayPal is not configured in the test environment")
def test_paypal_payment():
    raise RuntimeError("PayPal is not available")
```

> 💡 Did you know? All the solutions above, together with the verification tests from Chapter 7, are in the source code archive, in the `solutions/` and `tests/` folders. In the portfolio project, Challenge 4 is also a working example of the markers we will use in CI, in Session 10.

<script setup>
const challenge1Initial = `def calculate_final_price(subtotal: float, coupon: str | None = None) -> float:
    # TODO: If subtotal < 0, raise ValueError("Invalid subtotal")
    # TODO: If subtotal >= 100.0, apply 10% discount (* 0.90)
    # TODO: If coupon == "VIP20", apply an extra 20% discount (* 0.80)
    # TODO: Return the result rounded to 2 decimal places
    pass

print("At 100.0:", calculate_final_price(100.0))
print("At 150.0 + VIP20:", calculate_final_price(150.0, "VIP20"))
`

const challenge1TestCases = [
  {
    "name": "Exact boundary 100.0 (>=)",
    "call": "calculate_final_price(100.0)",
    "expected": 90.0
  },
  {
    "name": "Just below boundary 99.99",
    "call": "calculate_final_price(99.99)",
    "expected": 99.99
  },
  {
    "name": "Above threshold + VIP20 coupon",
    "call": "calculate_final_price(150.0, 'VIP20')",
    "expected": 108.0
  },
  {
    "name": "Unknown coupon ignored",
    "call": "calculate_final_price(200.0, 'INVALID')",
    "expected": 180.0
  }
]

const challenge1Solution = `def calculate_final_price(subtotal: float, coupon: str | None = None) -> float:
    if subtotal < 0:
        raise ValueError("Invalid subtotal")
    price = subtotal
    if subtotal >= 100.0:
        price *= 0.90
    if coupon == "VIP20":
        price *= 0.80
    return round(price, 2)
`

const challenge2Initial = `def classify_test_outcomes(results: list[str]) -> dict[str, int]:
    # TODO: Map:
    # 'pass' -> 'passed'
    # 'assert_fail' -> 'failed'
    # 'exception' -> 'errors'
    # 'skip' -> 'skipped'
    pass

sample = ['pass', 'pass', 'assert_fail', 'exception', 'skip']
print(classify_test_outcomes(sample))
`

const challenge2TestCases = [
  {
    "name": "Mixed test run",
    "call": "classify_test_outcomes(['pass', 'pass', 'assert_fail', 'exception', 'skip'])",
    "expected": {
      "passed": 2,
      "failed": 1,
      "errors": 1,
      "skipped": 1
    }
  },
  {
    "name": "All green suite",
    "call": "classify_test_outcomes(['pass', 'pass', 'pass'])",
    "expected": {
      "passed": 3,
      "failed": 0,
      "errors": 0,
      "skipped": 0
    }
  },
  {
    "name": "Empty run",
    "call": "classify_test_outcomes([])",
    "expected": {
      "passed": 0,
      "failed": 0,
      "errors": 0,
      "skipped": 0
    }
  }
]

const challenge2Solution = `def classify_test_outcomes(results: list[str]) -> dict[str, int]:
    mapping = {
        "pass": "passed",
        "assert_fail": "failed",
        "exception": "errors",
        "skip": "skipped",
    }
    counts = {"passed": 0, "failed": 0, "errors": 0, "skipped": 0}
    for item in results:
        if item in mapping:
            counts[mapping[item]] += 1
    return counts
`
</script>

---

## 💻 Hands-On Coding Challenges (Browser Compiler)

Practice **pytest, native assertions, and boundary conditions** directly in your browser using the interactive Python compiler below. Your code and completion progress are saved automatically.

### Challenge 1: Discount & Coupon Price Calculator
**Scenario:** The specification states: orders with `subtotal >= 100.0` automatically get a **10% discount**. If coupon `"VIP20"` is also applied, an extra **20%** is taken off the remaining price. A negative subtotal must raise `ValueError`.  
**Requirement:** Implement `calculate_final_price(subtotal, coupon=None)` and return the final price rounded to 2 decimals (`round(..., 2)`).

<PythonCompiler
  challenge-id="py-s5-c1"
  title="Challenge 1: Discount &amp; Coupon Price Calculator"
  description="Implement the pricing logic respecting the exact &gt;= 100.0 boundary and 2-decimal rounding."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Check subtotal &lt; 0 -&gt; raise ValueError first. Multiply by 0.90 if subtotal &gt;= 100.0, then by 0.80 if coupon == 'VIP20', and return round(price, 2)."
/>

---

### Challenge 2: Pytest Outcome Classifier (Pass / Fail / Error / Skip)
**Scenario:** Test runners like `pytest` distinguish between a **passed** test, an assertion failure (`assert_fail` -> `failed`), an unexpected crash (`exception` -> `errors`), and a **skipped** test.  
**Requirement:** Complete `classify_test_outcomes(results)` to count each outcome into a dictionary with keys `passed`, `failed`, `errors`, `skipped`.

<PythonCompiler
  challenge-id="py-s5-c2"
  title="Challenge 2: Pytest Outcome Classifier (Pass / Fail / Error / Skip)"
  description="Aggregate test execution statuses into standard pytest outcome categories."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="Initialize counts = {'passed': 0, 'failed': 0, 'errors': 0, 'skipped': 0} and map each status string."
/>
