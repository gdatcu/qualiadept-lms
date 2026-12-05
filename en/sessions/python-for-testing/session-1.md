# Session 1: First Steps in Python & Fundamental Data Types

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/python-for-testing/session-1-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="/downloads/python-for-testing/session-1-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download Source Code (ZIP)</a>
</div>

::: info 🎯 Learning Objectives
By the end of this session you will be able to:

- explain why Python has become the language of choice for modern test automation frameworks, and how a Python script actually runs;
- work with the primitive types (`str`, `int`, `float`, `bool`) and with `None` without falling into the traps of dynamic typing in your assertions;
- understand the difference between a **name** and an **object**, between `==` and `is`, and why some values are immutable;
- apply "surgical" text-handling techniques (indexing, slicing, `strip`, `split`, `replace`, f-strings) to data extracted from the DOM and from APIs;
- use regular expressions (the `re` module) to extract tokens, status codes and IDs from logs and responses;
- validate real-world formats: an e-mail address and a Romanian personal numeric code (CNP), including its check digit;
- apply a tester's critical thinking to spot the traps in AI-generated code;
- solve four practical challenges directly in the in-browser Python compiler.
:::

> 💡 Did you know? Every code example in this session was run and verified before being included in the course. The results you see in the comments (`# → ...`) are exactly what Python prints. The complete code, ready to copy, is on the session's "Code" page and in the source code archive.

---

## Chapter 1: Why Python in QA Automation? 🐍

::: info 🧠 Perspective
In quality engineering, the time it takes to write, read and maintain a test matters as much as how fast it runs. A test written in a verbose language, full of syntactic "noise", quickly becomes a burden that nobody wants to touch. Python won over the QA world precisely because it shrinks the distance between **the idea of a test** and **its execution**. If you took the IT Masterclass, you already know from Session 5 what an interpreter does; if you come from the Masterclass QA Manual, you know what a good test case looks like. Now we bring the two worlds together: we write tests that the machine can run on its own.
:::


### 1.1 "Pythonic" code: why it reads almost like English

While other languages demand a lot of "scaffolding" code (type declarations, mandatory classes, rigid configuration even for a three-line script), Python starts from a few simple principles collected in **The Zen of Python** (PEP 20). You can print them at any time by typing `import this` in the console. Two of them are fundamental for a tester:

- **"Readability counts"**;
- **"Simple is better than complex"**.

A Python test can be read almost like a sentence. That means test scenarios can be reviewed not only by developers, but also by manual QA colleagues, the Product Owner or the Business Analyst. Here is a complete four-line API test:

```python
# Checking an API endpoint (requires an internet connection and the requests library)
import requests

response = requests.get("https://api.github.com")
assert response.status_code == 200
print("The API responds correctly!")
```

The example needs the `requests` library (`pip install requests`) and internet access, so run it on your own computer; the in-browser compiler usually cannot make direct HTTP requests. We will come back to it in detail in Session 7.

The same test in Java would need a class, a method, imports for the HTTP client and a declared type for every variable. This is not about a "good" or a "bad" language: Java is excellent for large applications. For a tester, though, every extra line is a line that has to be read, understood and maintained.

![Fig. 1 — Python in the test automation stack](/images/sessions/python-for-testing/py_s1_en/fig01_python_in_stack.png)
<span class="image-caption">**Fig. 1** — Python in the test automation stack:</span>

- **The language**: Python and its standard library (`re`, `json`, `datetime`, `pathlib`), which we use starting with this very session.
- **The test runner**: `pytest`, the de facto standard in the Python ecosystem (Sessions 5–6).
- **The automation libraries**: `requests` for APIs (Session 7), Selenium WebDriver and Selene for web interfaces (Sessions 8–10). Playwright also has an excellent Python client.
- **Reporting and CI/CD**: Allure Report and GitHub Actions, which run the tests automatically on every code change (Session 10).

### 1.2 The golden ecosystem for testing

1. **A world-class test runner.** `pytest` is considered the industry standard thanks to its modular *fixtures* system, elegant parametrisation and native assertions: you simply write `assert a == b`, and pytest shows you exactly what was different.
2. **Modern web automation.** Selenium WebDriver officially supports Python, and Selene adds a fluent syntax with smart waits. Playwright for Python is a fast and stable alternative.
3. **API automation and mocking.** With `requests` or `httpx`, checking a JSON response takes a few lines. Libraries such as `responses` or `unittest.mock` let you simulate external services.
4. **Data and reporting.** `csv`, `json` and, when needed, `pandas` let you generate and compare large test data sets.

### 1.3 How a Python script actually runs

When you type `python test_login.py`, more happens than meets the eye. The reference implementation of the language, **CPython**, does not execute your text directly. It first turns it into an intermediate form called **bytecode**, and then a "virtual machine" executes that bytecode instruction by instruction.

![Fig. 2 — The journey of a Python script, from the .py file to execution](/images/sessions/python-for-testing/py_s1_en/fig02_interpreter_flow.png)
<span class="image-caption">**Fig. 2** — The journey of a Python script, from the .py file to execution:</span>

- **Source code (`.py`)**: the text you wrote, readable by humans.
- **The bytecode compiler**: checks the syntax and translates the code into simple instructions. A syntax mistake (`SyntaxError`) is caught here, **before** a single line runs.
- **Bytecode (`.pyc`)**: instructions for the virtual machine, kept in the `__pycache__` folder so they are not regenerated on every run.
- **Python Virtual Machine (PVM)**: executes the bytecode. Errors such as `TypeError` or `ValueError` only appear here, **at runtime**, on the line that causes them.
- **For the tester**: the difference matters. A test with a syntax mistake does not start at all; a test with a type mistake starts, gets through the first steps and fails right in the middle of the scenario.

You can look at the bytecode of a function yourself with the `dis` module:

```python
import dis

def is_success(status):
    return 200 <= status < 300

dis.dis(is_success)  # prints the bytecode instructions of the function
print(is_success(201))  # → True
```

You do not need to understand every instruction it prints. What matters is knowing that Python is an **interpreted language with compilation to bytecode**, exactly like the hybrid model from IT Masterclass, Session 5.

> 💡 Did you know? The Python compiler on this course's page runs **entirely in your browser**, without a server. It is CPython 3.11 compiled to WebAssembly (WASM). Every example in this session works the same way in Python 3.11 and in newer versions.

### 1.4 The working environment: where we write code

For this session the in-browser compiler is enough. From Session 5 we will also work locally, so it is good to know now what a professional setup looks like:

| Element | What it is | Why it matters to a tester |
|---|---|---|
| Python 3.11+ | The interpreter, from python.org | Old versions (2.x) have received no updates since 2020 |
| Virtual environment (`venv`) | An isolated folder with the project's libraries | Tests run the same way on your laptop and in CI |
| `requirements.txt` | The list of libraries and versions | Anyone can reproduce your exact environment |
| Editor (VS Code, PyCharm) | You write, run and debug code | Syntax highlighting, autocompletion, debugger |
| Terminal | You run `python` and `pytest` | This is exactly how the CI server runs them too |

```bash
# Creating and activating a virtual environment (Windows / macOS / Linux)
python -m venv .venv
.venv\Scripts\activate        # Windows
source .venv/bin/activate     # macOS / Linux
pip install -r requirements.txt
```

::: tip 💡 QualiAdept Analogy: "Everyday English vs. medieval Latin"
Think about how you would order a coffee. In Java, to check a simple piece of text, you have to build a small cathedral: a public class, a static method, the type of every variable and a few imports. It is like drafting a notarial deed in medieval Latin just to order an espresso. In Python you simply say `if "Success" in response.text: print("Valid!")`. That is everyday English: anyone understands the intention immediately, and the risk of introducing bugs into the test code itself drops noticeably.
:::


---

![Photo 1 — Guido van Rossum, the creator of the Python language](/images/sessions/python-for-testing/photos/py_s1_guido.jpg)
<span class="image-caption">**Photo 1** — Guido van Rossum, the creator of the Python language. He started working on the language in December 1989 at the CWI institute in Amsterdam, as a "hobby project" for the Christmas holidays. The first public version (0.9.0) came out in February 1991. Source: Daniel Stroud (retouching: Deedub1983, HarJIT), Wikimedia Commons, licence CC BY-SA 4.0.</span>

> 💡 Did you know? The language is not named after the reptile but after the British comedy group **Monty Python's Flying Circus**, which Guido was watching while he wrote the first versions. Hence the tradition of "spam" and "eggs" examples in the official documentation. Today Python is widely used at companies such as Google, Netflix, Instagram and Dropbox, and at agencies such as NASA, for automation, data analysis and internal tools.

![Photo 2 — The "World Origin Site" plaque that humorously marks the London spot where Monty Python's Flying Circus is said to have been born](/images/sessions/python-for-testing/photos/py_s1_monty_plaque.jpg)
<span class="image-caption">**Photo 2** — The "World Origin Site" plaque that humorously marks the London spot where Monty Python's Flying Circus is said to have been born, in May 1969. Without this comedy group, today's favourite language among testers would probably have a different name. Source: Matt Brown, Wikimedia Commons, licence CC BY 4.0.</span>

![Photo 3 — The CWI building (Centrum Wiskunde & Informatica) in Amsterdam](/images/sessions/python-for-testing/photos/py_s1_cwi.jpg)
<span class="image-caption">**Photo 3** — The CWI building (Centrum Wiskunde & Informatica) in Amsterdam, the Dutch national research institute for mathematics and computer science where Python was born. The ABC language was also developed here, and Python inherited from it the idea of indentation as part of the syntax. Source: Robvanroo, Wikimedia Commons, licence CC BY-SA 4.0.</span>

### 1.5 Indentation: the rule that surprises everyone

In Python, **the spaces at the start of a line are part of the syntax**. There are no braces `{ }` delimiting blocks, as in Java or JavaScript. The block of an `if`, a function or a loop is made of the lines indented at the same level (the convention is 4 spaces).

```python
status = 503
if status >= 500:
    print("Server error")            # part of the if block
    print("Sending an alert to Slack")
print("End of the check")            # always runs, not part of the if
# → Server error
# → Sending an alert to Slack
# → End of the check
```

#### 🕵️ The Tester's Eye: mixed tabs and spaces

A script copied from an e-mail, a Jira ticket or a chat can contain an invisible mix of tabs and spaces. Python 3 refuses to run such code and raises `TabError` or `IndentationError`. Configure your editor to turn tabs into 4 spaces automatically and to show invisible characters. As a tester, you already learned in the QA Manual course that invisible details produce the most frustrating bugs. In Python, the first such detail is indentation itself.

---

#### 🧪 Reflection Exercise

Run `import this` in the in-browser compiler and read the 19 aphorisms. Pick the three you consider most important for **test code** (not for application code) and explain, in one sentence each, why. For example: why would "Errors should never pass silently" be a golden rule for a testing framework?

## Chapter 2: Variables, Memory and Primitive Data Types 🧱

::: info 🧠 Perspective
Raw data sits at the heart of every system: the price of a subscription, a session ID, a response time, a flag saying that the user is logged in. In the IT Masterclass (Session 3) we saw that in memory everything is, in the end, a sequence of bits. Python hides those bits behind typed **objects**. Understanding how Python stores and compares these objects is the first step towards correct assertions, that is, towards tests that fail only when the application really has a problem.
:::


### 2.1 Names and objects: what a variable really is

In many languages a variable is a "box" of a certain size into which you put a value. In Python a variable is a **name** (a label) bound to an **object** in memory. The object has a type, a value and an identity; the name simply points to it.

```python
expected_status = 200
actual_status = expected_status         # a second name, the SAME object

print(actual_status is expected_status)  # → True
print(type(expected_status).__name__)    # → int

expected_status = 404                    # we move the label to another object
print(actual_status, expected_status)    # → 200 404
```

![Fig. 3 — Names and objects: the variable as a label](/images/sessions/python-for-testing/py_s1_en/fig03_names_objects.png)
<span class="image-caption">**Fig. 3** — Names and objects: the variable as a label:</span>

- **Left**: two names, `expected_status` and `actual_status`, point to the same object `200`.
- **Middle**: after `expected_status = 404`, the label moves to a new object. The object `200` does not change.
- **Right**: with a list (a **mutable** object), two names can modify **the same** object. A change made through `b` is visible through `a` as well.
- **For the tester**: when several tests share the same test data, one test can "dirty" the data of another without you noticing. We come back to this in Session 2 and to fixtures in Session 6.

```python
default_roles = ["employee"]
admin_roles = default_roles        # NOT a copy, it is the same object
admin_roles.append("admin")
print(default_roles)               # → ['employee', 'admin']

safe_roles = default_roles.copy()  # a real copy
safe_roles.append("auditor")
print(default_roles)               # → ['employee', 'admin']
print(safe_roles)                  # → ['employee', 'admin', 'auditor']
```

### 2.2 `==` versus `is`: value or identity?

- `==` asks: **do they have the same value?**
- `is` asks: **are they exactly the same object in memory?**

In assertions you almost always use `==`. The `is` operator has one established use: comparing with `None` (`if token is None:`), because `None` exists only once in the whole program.

```python
expected = [200, 201]
actual = [200, 201]
print(expected == actual)   # → True   (same value)
print(expected is actual)   # → False  (two different lists in memory)

token = None
print(token is None)        # → True   (the recommended form for None)
```

> 💡 Did you know? For performance reasons, CPython keeps a single copy in memory of small integers (roughly between -5 and 256) and of some short strings. That is why `x is 200` may sometimes "work" by accident. Do not rely on it: Python 3.8+ even prints a warning (`SyntaxWarning`) if you use `is` with a literal value.

### 2.3 Dynamic but strong typing

Python has **dynamic** and **strong** typing:

- **Dynamic**: you do not declare the type of a variable (`int status = 200` does not exist in Python). The interpreter works it out at runtime from the object the name points to.
- **Strong**: Python refuses risky conversions between incompatible types. `"200" + 5` immediately raises `TypeError`, whereas JavaScript, a weakly typed language, would silently produce the text `"2005"`.

```python
try:
    result = "200" + 5
except TypeError as error:
    print(type(error).__name__, "-", error)
# → TypeError - can only concatenate str (not "int") to str
```

![Fig. 4 — The typing map: static/dynamic and strong/weak](/images/sessions/python-for-testing/py_s1_en/fig04_typing_map.png)
<span class="image-caption">**Fig. 4** — The typing map: static/dynamic and strong/weak:</span>

- **Horizontal axis**: when the type is checked. *Static* means at compile time (Java, C#, TypeScript), *dynamic* means at runtime (Python, JavaScript, Ruby).
- **Vertical axis**: how strict the language is about mixing types. *Strong* means it refuses (Python, Java), *weak* means it performs implicit conversions (JavaScript, PHP, C).
- **Python** sits in the "dynamic + strong" quadrant: you write fast, without declarations, but type mistakes surface instead of hiding.
- **For the tester**: dynamic typing means a type mistake only appears at runtime. That makes automated tests all the more valuable in Python projects.

### 2.4 The four primitive types and `None`

```python
# 1. Strings (str)
endpoint = "/api/v1/orders"
auth_scheme = "Bearer"

# 2. Integers (int) – no size limit in Python
expected_status = 200
retry_count = 3
big_id = 2**63            # does not "overflow" as in other languages

# 3. Floating-point numbers (float)
response_time_seconds = 0.425
threshold_limit = 1.50

# 4. Booleans (bool)
is_authenticated = True
has_errors = False

# The absence of a value
session_token = None

for value in (endpoint, expected_status, response_time_seconds, is_authenticated, session_token):
    print(type(value).__name__, repr(value))
# → str '/api/v1/orders'
# → int 200
# → float 0.425
# → bool True
# → NoneType None
```

![Fig. 5 — Python's basic types at a glance](/images/sessions/python-for-testing/py_s1_en/fig05_types_table.png)
<span class="image-caption">**Fig. 5** — Python's basic types at a glance:</span>

- **`str`**: Unicode text, immutable. Everything that comes from the DOM, a CSV file or HTTP headers arrives as `str`.
- **`int`**: integers of any size. HTTP codes, IDs and counters.
- **`float`**: real numbers in IEEE 754 format (64 bits). Response times, percentages. **Not** for money (see 2.7).
- **`bool`**: `True` or `False`. In Python, `bool` is actually a subclass of `int`: `True + True` is `2`.
- **`None`**: "no value". A missing field, a token not yet generated, a function that returns nothing.

### 2.5 "Truthy" and "falsy" values

Any value can be evaluated in a boolean context, for example in an `if`. A few values are automatically considered **falsy**:

- `None` and `False`;
- zero in any form: `0`, `0.0`;
- empty collections and empty text: `""`, `[]`, `()`, `{}`, `set()`.

Everything else is **truthy**, including text that contains only a space (`" "`), the number `-1` or the string `"False"`.

```python
for value in [None, False, 0, 0.0, "", [], {}, " ", -1, "False", "0", [0]]:
    print(f"{value!r:>7} -> {bool(value)}")
# →    None -> False
# →   False -> False
# →       0 -> False
# →     0.0 -> False
# →      '' -> False
# →      [] -> False
# →      {} -> False
# →     ' ' -> True
# →      -1 -> True
# → 'False' -> True
# →     '0' -> True
# →     [0] -> True
```

### 2.6 Type conversions (type casting)

In testing, data extracted from the user interface (DOM), from CSV files or from URL parameters **always arrives as text**, even when it represents numbers or logical values. We convert it explicitly:

```python
raw_price = "149.99"
raw_quantity = "3"

unit_price = float(raw_price)   # 149.99
quantity = int(raw_quantity)    # 3
total = unit_price * quantity

print(total)                    # → 449.97
print(int("  42 \n"))           # → 42      (int() ignores surrounding whitespace)
print(float("1e3"))             # → 1000.0  (scientific notation is accepted)
print(int("1F", 16))            # → 31      (conversion from hexadecimal)
```

Conversions can fail, and a tester has to know exactly **how**:

```python
for raw in ["3.5", "1,450", "", "abc"]:
    try:
        print(int(raw))
    except ValueError as error:
        print("ValueError:", error)
# → ValueError: invalid literal for int() with base 10: '3.5'
# → ValueError: invalid literal for int() with base 10: '1,450'
# → ValueError: invalid literal for int() with base 10: ''
# → ValueError: invalid literal for int() with base 10: 'abc'
```

::: tip 💡 QualiAdept Analogy: "The toolbox with movable labels"
In static languages such as C++ or Java, a variable is a cast-iron box: once it has been stamped "Integers", you can never put text in it without breaking the box. In Python, a variable is just a **paper label** temporarily stuck on an object. The name `status` is stuck on the object `200` today; tomorrow you can peel it off and stick it on the text `"OK"`. The object itself, however, knows its nature very well: a number will never behave like text without a conscious transformation made by you.
:::


---

### 2.7 The floating-point trap

Try this in the compiler: `0.1 + 0.2 == 0.3`. The result is `False`. This is not a Python bug but a consequence of how the processor represents decimal fractions **in base 2**, according to the IEEE 754 standard. The number `0.1` has no exact binary representation, just as `1/3` has no exact decimal representation (`0.3333...`).

```python
import math
from decimal import Decimal, ROUND_HALF_UP

print(0.1 + 0.2)                          # → 0.30000000000000004
print(0.1 + 0.2 == 0.3)                   # → False
print(math.isclose(0.1 + 0.2, 0.3))       # → True
print(round(0.1 + 0.2, 2) == 0.3)         # → True

# For money: Decimal, built from TEXT, not from a float
print(Decimal("0.1") + Decimal("0.2") == Decimal("0.3"))  # → True

# "Banker's rounding": round() rounds to the nearest EVEN number
print(round(0.5), round(1.5), round(2.5))  # → 0 2 2
print(round(2.675, 2))                     # → 2.67  (2.675 is stored as 2.67499999...)
print(Decimal("2.675").quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))  # → 2.68
```

![Fig. 6 — Why 0.1 + 0.2 is not exactly 0.3](/images/sessions/python-for-testing/py_s1_en/fig06_float_trap.png)
<span class="image-caption">**Fig. 6** — Why 0.1 + 0.2 is not exactly 0.3:</span>

- **Top**: the decimal value 0.1 becomes an infinite repeating fraction in binary, cut off after 52 bits of mantissa.
- **Middle**: the tiny error in 0.1 and the one in 0.2 add up: the result is 0.30000000000000004.
- **Bottom**: the three correct ways to compare real values in tests: `math.isclose()` with a tolerance, `round()` to the number of decimals in the requirement, and `Decimal` for amounts of money.
- **For the tester**: always ask, in the requirements, for the expected **precision** (2 decimals for currency, 4 for exchange rates) and the **rounding rule**. Without them, the test has no clear expected result.

#### 🕵️ The Tester's Eye: the traps of dynamic typing and the illusion of equality

The most dangerous bugs in automated tests come from wrong assumptions about types:

- **The illusion `"200" == 200`.** The expression returns `False`. If you read the status from an HTML attribute (which arrives as `"200"`) and write `assert actual_status == 200`, the test fails for no good reason (*false failure*), and the team loses an hour looking for a bug that does not exist. Convert explicitly: `int(actual_status) == 200`.
- **The `float` trap with money.** Never use `==` on `float` values when checking prices, fees or VAT. Use `round()` to the precision in the requirement, `math.isclose()` with an explicit tolerance, or `Decimal`.
- **The `bool("False")` trap.** Any non-empty text is `True`, including `"False"`, `"false"`, `"0"` and `"no"`. The only text that becomes `False` is the empty one, `""`.
- **The `round()` trap.** `round(2.5)` is `2`, not `3`. If the requirement says "round half up" (as invoices usually do), `round()` is not the right function.

---

#### 🧪 Reflection Exercise: the `bool()` trap in APIs

You are testing a payments API. An optional URL parameter is `?is_discount_applied=false`. A junior developer wrote this in the backend:

```python
query_params = {"is_discount_applied": "false"}   # this is how the URL parameter arrives

is_discount = bool(query_params.get("is_discount_applied"))
print(is_discount)   # → True  ← every customer gets the discount!

# The correct version: compare the text explicitly
is_discount = str(query_params.get("is_discount_applied", "")).strip().lower() in ("true", "1", "yes")
print(is_discount)   # → False
```

Why does every customer get the discount, even though the parameter was explicitly sent as `false`? Write at least **six** test cases for this parameter (think of `true`, `True`, `TRUE`, `1`, `0`, `false`, `""`, a missing parameter, `"da"`, extra spaces) and, for each one, the expected result according to the requirement.

### ⚡ Hands-On Mini-Lab: Price Normalization & Budget Check (`float`)

<PythonCompiler
  challenge-id="py-s1-q1"
  title="Mini-Lab: Price Normalization & Budget Check"
  description="You receive a product price as text (e.g., &quot;199.90&quot;) and a max budget. Convert the price to float and check if it is within budget (<=)."
  :initial-code="quick1Initial"
  :test-cases="quick1TestCases"
  :solution="quick1Solution"
  hint="Use float(price_str.strip()) <= max_budget."
/>

---

## Chapter 3: Working with Text (Strings) in Real-World Testing 🔍

::: info 🧠 Perspective
A large part of an automation engineer's job is, in fact, text processing: cleaning up text extracted from web pages, isolating tokens from HTTP headers, building dynamic selectors and reading logs. In the IT Masterclass (Session 3) we saw how letters become bits through ASCII and Unicode. In the QA Manual (Sessions 7–9) we inspected the DOM and JSON responses. Now we learn to "operate" on text with surgical precision, so that our assertions compare exactly what they should, no more and no less.
:::


### 3.1 Indexing and slicing

A string (`str`) is an **ordered, immutable sequence**. Every character has an index from `0` to `len(text) - 1`, and also a **negative index** counted from the right (`-1` is the last character).

```python
status_raw = "STATUS:503_SERVICE_UNAVAILABLE"

print(len(status_raw))    # → 30
print(status_raw[0])      # → S
print(status_raw[-1])     # → E
print(status_raw[7:10])   # → 503
print(status_raw[:6])     # → STATUS
print(status_raw[-11:])   # → UNAVAILABLE
print(status_raw[::-1][:5])  # → ELBAL   (a step of -1 reverses the text)
```

![Fig. 7 — Positive and negative indices in a string](/images/sessions/python-for-testing/py_s1_en/fig07_string_indexing.png)
<span class="image-caption">**Fig. 7** — Positive and negative indices in a string:</span>

- **Top row**: positive indices, starting at `0` on the left. They are useful when the format has a **fixed prefix** (`STATUS:`).
- **Bottom row**: negative indices, starting at `-1` on the right. They are useful when the format has a **fixed suffix** (a file extension, a currency).
- **Slicing `[start:stop]`**: includes `start` but **excludes** `stop`. `[7:10]` returns the characters at positions 7, 8 and 9.
- **For the tester**: slicing on fixed positions is fragile. If tomorrow the message becomes `STATUS: 503` (with a space), `[7:10]` returns `" 50"`. For formats that may change we use `split()` or regular expressions.

A slice never raises an error when it goes past the end of the text; a plain index does:

```python
code = "503"
print(code[1:100])   # → 03   (the slice simply stops at the end)
try:
    print(code[10])
except IndexError as error:
    print("IndexError:", error)
# → IndexError: string index out of range
```

### 3.2 Immutability: methods return a NEW string

A `str` cannot be changed in place. Methods such as `strip()`, `upper()` or `replace()` **do not change** the original text; they return a new one. It is one of the most common mistakes in first test scripts:

```python
label = "  Save  "
label.strip()              # the result is thrown away!
print(repr(label))         # → '  Save  '

label = label.strip()      # correct: we keep the result
print(repr(label))         # → 'Save'

try:
    label[0] = "s"
except TypeError as error:
    print("TypeError:", error)
# → TypeError: 'str' object does not support item assignment
```

### 3.3 The essential methods for a tester

| Method | What it does | Typical use in testing |
|---|---|---|
| `strip()`, `lstrip()`, `rstrip()` | removes whitespace (including `\n`, `\t`) at the ends | the text of a button extracted from the DOM |
| `lower()`, `upper()`, `casefold()` | changes the letter case | case-insensitive comparisons |
| `replace(a, b)` | replaces every occurrence of `a` with `b` | removing the currency symbol |
| `split(sep)` | splits the text into a list | the header `Authorization: Bearer <token>` |
| `join(list)` | glues list items together with a separator | building a CSV line or a path |
| `startswith()`, `endswith()` | checks the beginning or the end | the URL starts with `https://` |
| `in` | checks whether one text contains another | the success message appears on the page |
| `find()`, `index()` | position of a substring (`find` returns -1 if absent) | locating a marker in a log |
| `count()` | how many times a substring appears | the number of `ERROR` lines in a log |
| `isdigit()`, `isalpha()` | checks the nature of the characters | a "postcode" field contains only digits |

```python
header = "Authorization: Bearer abc.def.ghi"
scheme, token = header.split(": ", 1)[1].split(" ", 1)
print(scheme, "|", token)                 # → Bearer | abc.def.ghi

url = "https://staging.qualiadept.eu/api/v1/orders?page=2"
print(url.startswith("https://"))         # → True
print(url.split("?")[0].rstrip("/").split("/")[-1])   # → orders

log = "INFO ok\nERROR db timeout\nINFO ok\nERROR 503"
print(log.count("ERROR"))                 # → 2
print(", ".join(["smoke", "api", "ui"]))  # → smoke, api, ui
```

### 3.4 f-strings: modern formatting

**f-strings** (the `f` prefix before the quotes) are the recommended way to build messages, URLs and dynamic selectors. The expressions inside the braces `{ }` are evaluated and inserted directly into the text.

```python
env = "staging"
user_id = 9481
test_run_id = "RUN-2026-X"

target_url = f"https://{env}.qualiadept.eu/api/users/{user_id}/orders"
log_entry = f"[{test_run_id}] Sending request to {target_url}"
print(log_entry)
# → [RUN-2026-X] Sending request to https://staging.qualiadept.eu/api/users/9481/orders
```

After `:` you can add a **format specifier**, which is extremely useful in reports:

```python
response_time = 0.42567
pass_rate = 0.873
print(f"{response_time:.2f}s | {response_time * 1000:.0f} ms")   # → 0.43s | 426 ms
print(f"Pass rate: {pass_rate:.1%}")                             # → Pass rate: 87.3%
print(f"TC-{7:03d} | {'PASS':<6}| {1450.5:,.2f} RON")            # → TC-007 | PASS  | 1,450.50 RON

status = 503
print(f"{status=}")       # → status=503   (the "debug" form, since Python 3.8)
```

![Fig. 8 — Anatomy of an f-string with a format specifier](/images/sessions/python-for-testing/py_s1_en/fig08_fstring_anatomy.png)
<span class="image-caption">**Fig. 8** — Anatomy of an f-string with a format specifier:</span>

- **The `f` prefix**: tells Python to evaluate the expressions inside the braces.
- **The expression**: any valid Python expression: a variable, a calculation, a function call.
- **The specifier after `:`**: alignment (`<`, `>`, `^`), width, thousands separator (`,`), number of decimals (`.2f`) or percentage (`%`).
- **`{variable=}`**: prints both the name and the value. Ideal for assertion error messages.
- **For the tester**: the `:,.2f` format produces the English separator (`1,450.50`). If the application shows the Romanian or German format (`1.450,50`), do not compare the f-string output with the UI text without an explicit conversion.

### 3.5 Cleaning DOM data: `strip()`, `replace()`, `split()`

Text extracted from web pages with Selenium or Playwright often contains whitespace, line breaks, tabs or currency symbols that get in the way of assertions:

```python
raw_dom_text = "   \n Total Plată: $1,450.00 RON \t "

trimmed = raw_dom_text.strip()
print(repr(trimmed))      # → 'Total Plată: $1,450.00 RON'

numeric_part = trimmed.replace("Total Plată: $", "").replace(" RON", "").replace(",", "")
print(float(numeric_part))   # → 1450.0

print(trimmed.split(": "))   # → ['Total Plată', '$1,450.00 RON']
```

(The label `Total Plată` means "Total Payment": we keep the text exactly as a Romanian shop would show it, diacritics included.)

![Fig. 9 — The cleaning pipeline for text extracted from the DOM](/images/sessions/python-for-testing/py_s1_en/fig09_cleaning_pipeline.png)
<span class="image-caption">**Fig. 9** — The cleaning pipeline for text extracted from the DOM:</span>

- **Step 1 – normalise invisible characters**: replace the non-breaking space `\u00a0` with an ordinary space.
- **Step 2 – `strip()`**: remove spaces, `\n` and `\t` at the ends.
- **Step 3 – isolate the useful part**: `split()` or a regular expression, not fixed positions.
- **Step 4 – normalise the separators**: in the Romanian (continental European) format `2.450,50`, the dot separates thousands and the comma marks the decimals.
- **Step 5 – convert and compare**: `float()` or `Decimal()`, then the assertion with the right tolerance.

::: tip 💡 QualiAdept Analogy: "The airport baggage belt"
Picture a string as the conveyor belt at the airport. Index `[0]` is the first suitcase that appears on the belt; index `[-1]` is the last one at the back, without having to count all those in front of it. The slice `[2:5]` is the customs officer who stops only the suitcases in positions 2, 3 and 4 for scanning. And `.strip()` is the cleaning crew that sweeps away the dust and torn labels at both ends of the belt, so the suitcases reach their owners clean.
:::


---

### 3.6 Unicode, diacritics and invisible characters

![Photo 4 — A Teletype Model 33 ASR teleprinter from 1968](/images/sessions/python-for-testing/photos/py_s1_teletype.jpg)
<span class="image-caption">**Photo 4** — A Teletype Model 33 ASR teleprinter from 1968, one of the terminals that spread the 7-bit ASCII code. The "invisible" characters \r (carriage return) and \n (line feed), which we clean up today with strip(), originally commanded real mechanical movements of this machine. Source: Dennis van Zuijlekom, Wikimedia Commons, licence CC BY-SA 2.0.</span>

In Python 3, `str` means **Unicode text**. Every character is a single element of the string, no matter how many bytes it takes when saved as UTF-8. This solved much of the nightmare called **mojibake** (the "broken" text of the form `È˜tefan`), so common in the Python 2 era.

```python
name = "Ștefan Țăranu"
print(len(name))                   # → 13   (characters)
print(len(name.encode("utf-8")))   # → 16   (bytes: Ș, Ț and ă take 2 each)
```

There are, however, two traps that a tester working with Romanian (or any accented) text will hit sooner or later:

```python
import unicodedata

name = "Ștefan Țăranu"

# 1. Ș with a comma below (correct) vs. Ş with a cedilla (old, from 1990s encodings)
print("Ș" == "Ş")                  # → False
print(unicodedata.name("Ș"))       # → LATIN CAPITAL LETTER S WITH COMMA BELOW
print(unicodedata.name("Ş"))       # → LATIN CAPITAL LETTER S WITH CEDILLA

# 2. The same letter, two representations: precomposed (NFC) vs. letter + mark (NFD)
decomposed = unicodedata.normalize("NFD", name)
print(len(decomposed), decomposed == name)                   # → 16 False
print(unicodedata.normalize("NFC", decomposed) == name)      # → True

# 3. The non-breaking space from HTML (&nbsp;)
dom_value = "100\u00a0RON"
print(dom_value == "100 RON", repr(dom_value))               # → False '100\xa0RON'
print(dom_value.replace("\u00a0", " ") == "100 RON")         # → True
```

#### 🕵️ The Tester's Eye: the traps of invisible characters in the DOM

Why does a test fail in CI/CD when everything looks perfect on screen?

- **The non-breaking space (`\u00a0`)**: in HTML, the space between an amount and its currency (`100 RON`) is often written as `&nbsp;`, so the text does not break across two lines. It is the Unicode character U+00A0 (code 160), different from the ordinary keyboard space (code 32). `assert element.text == "100 RON"` fails with an error message in which both texts look identical. Fix: `element.text.replace("\u00a0", " ").strip()`.
- **Ș and Ț with a cedilla**: old databases, Excel imports or misconfigured keyboards produce `Ş` and `Ţ` (with a cedilla) instead of `Ș` and `Ț` (with a comma below). To a human they are the same letter; to `==`, they are not. When a name-search test in OrangeHRM "cannot find" an existing employee, check the diacritics first.
- **NFC vs. NFD**: macOS and some browsers can send decomposed text (letter + combining mark). Normalise both sides of the assertion with `unicodedata.normalize("NFC", text)`.
- **Zero-width characters** (`\u200b`, `\ufeff`): they appear after copy-pasting from documents or at the start of CSV files saved "with BOM". Print the text with `repr()` to see them.

---

#### 🧪 Reflection Exercise: diacritics and encoding

A reporting system extracts a user's name, "Ștefan Țăranu", and checks that it does not exceed a field limit of 15 characters. The Python 3 calculation gives 13 characters, so the test passes. The database, however, defines the column in **bytes**, not characters, and the text saved as UTF-8 takes 16 bytes. Which expected result should you write in the test case? Which question should you ask the development team before writing the test? (We come back to field limits in QA Manual, Session 12.)

### ⚡ Hands-On Mini-Lab: Formatting Bug Tags with F-Strings

<PythonCompiler
  challenge-id="py-s1-q2"
  title="Mini-Lab: Formatting Bug Tags with F-Strings"
  description="Implement format_bug_tag(env, ticket_id) returning a standardized string: &quot;[STAGING] #QA-1042&quot; (uppercase environment, trimmed)."
  :initial-code="quick2Initial"
  :test-cases="quick2TestCases"
  :solution="quick2Solution"
  hint="Use an f-string: f&quot;[{env.strip().upper()}] #QA-{ticket_id}&quot;"
/>

---

## Chapter 4: Regular Expressions (re) for Validating Responses 🧩

::: info 🧠 Perspective
`split()` and slicing work very well when the format is fixed. In the real world, however, IDs have variable lengths, logs contain dozens of fields and tokens are generated at random. For such text we need a language of **patterns**: regular expressions (*regex* for short). The idea comes from the 1950s, from automata theory (Stephen Kleene), and Ken Thompson brought it into everyday programming at the end of the 1960s, in the QED and ed editors. Today it exists in almost every language, Python included, through the `re` module.
:::


![Photo 5 — Stephen Cole Kleene, the American mathematician who defined "regular expressions" in the 1950s](/images/sessions/python-for-testing/photos/py_s1_kleene.jpg)
<span class="image-caption">**Photo 5** — Stephen Cole Kleene, the American mathematician who defined "regular expressions" in the 1950s, as a language for describing the patterns recognised by finite automata. The asterisk in every regex still carries his name today: the "Kleene star". Source: Konrad Jacobs, Erlangen (© MFO, Mathematisches Forschungsinstitut Oberwolfach), Wikimedia Commons, licence CC BY-SA 2.0 de.</span>

### 4.1 The first pattern: extracting a transaction ID

```python
import re

log_message = "2026-10-11 [INFO] Utilizatorul 741 a generat tranzacția TXN-984211 cu succes."

match = re.search(r"TXN-\d+", log_message)
if match:
    print(match.group(0))   # → TXN-984211
    print(match.span())     # → (56, 66)
```

(The log line is in Romanian, as it would be in a Romanian application: "User 741 generated transaction TXN-984211 successfully.")

- `r"..."` is a **raw string**: the backslash `\` is no longer interpreted by Python and reaches the regex engine unchanged. **Always** use raw strings for patterns.
- `\d` means "a digit", and `+` means "one or more".
- `re.search()` returns a `Match` object, or `None` if the pattern does not appear. That is why we check `if match:` before reading the result.

### 4.2 The basic vocabulary

| Symbol | Meaning | Example | Matches |
|---|---|---|---|
| `\d` | a digit (0–9) | `\d{3}` | `503` |
| `\w` | a letter, digit or `_` | `\w+` | `order_id` |
| `\s` | whitespace (space, tab, `\n`) | `\s+` | multiple spaces |
| `.` | any character except `\n` | `a.c` | `abc`, `a-c` |
| `[abc]`, `[A-Z]` | one character from a set / range | `[45]\d\d` | `404`, `503` |
| `[^...]` | one character NOT in the set | `[^\]]+` | everything up to `]` |
| `*`, `+`, `?` | 0 or more / 1 or more / 0 or 1 | `colou?r` | `color`, `colour` |
| `{n}`, `{n,m}` | exactly n / between n and m repetitions | `\d{2,4}` | `12`, `2026` |
| `^`, `$` | the start / the end of the text | `^HTTP` | text that starts with HTTP |
| `\b` | a word boundary | `\b404\b` | `404`, but not `14042` |
| `( )` | a capturing group | `(\d{3}) ms` | extracts just the number |
| `(?P<name>...)` | a named group | `(?P<status>\d{3})` | `m["status"]` |

The list has one more important symbol that you will see often: the **vertical bar**, which means "or". The pattern `GET|POST|DELETE` matches any of the three HTTP methods. We use it in the log example below.

### 4.3 The functions of the `re` module

```python
import re

print(re.match(r"\d{4}", "2026-10-11 [INFO]").group())   # → 2026   (only at the START)
print(re.match(r"INFO", "2026-10-11 [INFO]"))             # → None
print(re.search(r"INFO", "2026-10-11 [INFO]").group())    # → INFO   (anywhere in the text)
print(bool(re.fullmatch(r"\d{3}", "503")))                # → True   (the WHOLE text)
print(bool(re.fullmatch(r"\d{3}", "5034")))               # → False

print(re.findall(r"\b[45]\d{2}\b", "codes: 200 404 503 201 418 5000"))    # → ['404', '503', '418']
print(re.split(r"\s*[,;]\s*", "smoke , regression;api ,ui"))              # → ['smoke', 'regression', 'api', 'ui']
print(re.sub(r"\d{4}-\d{4}-\d{4}-(\d{4})", r"****-****-****-\1", "card 4111-1111-1111-1234 ok"))
# → card ****-****-****-1234 ok
print(re.search(r"error", "Fatal ERROR here", re.IGNORECASE).group())     # → ERROR
```

- **`re.match`** looks only at the **start** of the text; **`re.search`** looks **anywhere**; **`re.fullmatch`** requires the **whole** text to fit the pattern. For format validation (e-mail, CNP, postcode) almost always use `fullmatch`.
- **`re.findall`** returns every match; **`re.sub`** replaces them. `re.sub` is ideal for **masking sensitive data** in logs and reports.
- **`re.compile`** prepares the pattern once, for when you use it many times (for example on every line of a 100,000-line log).

### 4.4 Named groups: parsing a log line

A real log line has many fields. Named groups turn the line straight into a dictionary:

```python
import re

LOG_PATTERN = re.compile(
    r"^(?P<date>\d{4}-\d{2}-\d{2}) (?P<time>\d{2}:\d{2}:\d{2}),\d{3} "
    r"(?P<level>[A-Z]+) \[(?P<service>[\w-]+)\] "
    r"HTTP (?P<status>\d{3}) (?P<method>GET|POST|PUT|PATCH|DELETE) (?P<path>\S+) "
    r"took (?P<ms>\d+)ms"
)

line = "2026-10-11 14:03:27,512 ERROR [order-service] HTTP 503 POST /api/v1/orders took 2350ms req_id=7f3a9c"
m = LOG_PATTERN.match(line)
print(m["level"], m["status"], m["path"], int(m["ms"]))   # → ERROR 503 /api/v1/orders 2350
print(m.groupdict()["service"])                            # → order-service
```

![Fig. 10 — Anatomy of a regex pattern for a log line](/images/sessions/python-for-testing/py_s1_en/fig10_regex_anatomy.png)
<span class="image-caption">**Fig. 10** — Anatomy of a regex pattern for a log line:</span>

- **The `^` anchor**: the pattern must match from the start of the line.
- **The named groups** (`date`, `level`, `service`, `status`, `ms`): each field becomes a key in the dictionary.
- **The alternation `GET|POST|...`**: accepts only valid HTTP methods. A line with an unknown method does not match, and that in itself is information for the tester.
- **`\S+` for the path**: "anything but whitespace", so we do not depend on the exact URL structure.
- **For the tester**: write the pattern on several lines and test it on real lines, including lines **that should not** match.

### 4.5 Greedy vs. lazy

The quantifiers `*` and `+` are **greedy**: they try to take as much text as possible. Add `?` after them (`*?`, `+?`) and they become **lazy**: they take as little as possible.

```python
import re

text = "[TAG: A] alt text [TAG: B]"
print(re.search(r"\[TAG: (.*)\]", text).group(1))    # → A] alt text [TAG: B
print(re.search(r"\[TAG: (.*?)\]", text).group(1))   # → A
print(re.findall(r"\[TAG: ([^\]]+)\]", text))        # → ['A', 'B']
```

![Fig. 11 — Greedy vs. lazy: what each pattern "swallows"](/images/sessions/python-for-testing/py_s1_en/fig11_greedy_lazy.png)
<span class="image-caption">**Fig. 11** — Greedy vs. lazy: what each pattern "swallows":</span>

- **`.*` (greedy)**: starts at the first `[TAG: ` and runs to the **last** `]` in the whole text.
- **`.*?` (lazy)**: stops at the **first** `]` it meets.
- **`[^\]]+` (negated set)**: "any character that is not `]`". It is the most explicit option and usually the fastest.
- **For the tester**: when a regex extracts "too much", the culprit is almost always a greedy `.*`.

### 4.6 Validating an e-mail address: realism, not perfection

The official standard for e-mail addresses (RFC 5322) is so permissive that a "complete" regex is hundreds of characters long. In testing we need something simpler: a pattern that rejects the **obvious** mistakes and that we can actually read.

```python
import re

EMAIL_PATTERN = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}")

def is_valid_email(email: str) -> bool:
    return EMAIL_PATTERN.fullmatch(email) is not None

for email in ["ana.pop@qualiadept.eu", "qa+test@mail.co.uk", "ana@@x.ro",
              "fara-arond.ro", "a@b.c", "x@domeniu", ".x@y.ro"]:
    print(f"{email:<22} {is_valid_email(email)}")
# → ana.pop@qualiadept.eu  True
# → qa+test@mail.co.uk     True
# → ana@@x.ro              False
# → fara-arond.ro          False
# → a@b.c                  False
# → x@domeniu              False
# → .x@y.ro                True
```

The last line matters: `.x@y.ro` starts with a dot, which the standard does not allow, but our simple pattern accepts it. That is not an unforgivable mistake, it is a **documented limitation**. A good tester knows exactly what their pattern checks and what it does not.

### 4.7 Validating a Romanian personal numeric code (CNP)

The Romanian *Cod Numeric Personal* (CNP) has 13 digits with a precise structure and a **check digit** computed with a well-known algorithm. It is a perfect example of the combination "regex for the format + logic for the rules".

![Fig. 12 — The structure of a CNP and its check digit](/images/sessions/python-for-testing/py_s1_en/fig12_cnp_structure.png)
<span class="image-caption">**Fig. 12** — The structure of a CNP and its check digit:</span>

- **S (1 digit)**: sex and century of birth: 1/2 for 1900–1999, 3/4 for 1800–1899, 5/6 for 2000–2099; 7/8 for foreign residents, 9 for foreign persons.
- **YY MM DD**: the year (last two digits), month and day of birth. The date must exist in the calendar (29 February only in leap years).
- **JJ**: the county code: 01–46 (40 = Bucharest, 41–46 = sectors 1–6), 51 = Călărași, 52 = Giurgiu. Codes 47 and 48 (former sectors 7 and 8) are historical, and code 70 is used for some categories of foreign residents. Our example rejects them, for simplicity.
- **NNN**: a serial number.
- **C**: the check digit. Each of the first 12 digits is multiplied by the matching digit of the constant `279146358279`, the products are added up and the sum is divided by 11. The remainder is the check digit; if the remainder is 10, the check digit is 1.

```python
import re
from datetime import date

CONTROL_KEY = "279146358279"
CENTURY = {"1": 1900, "2": 1900, "3": 1800, "4": 1800, "5": 2000, "6": 2000}
VALID_COUNTIES = {f"{i:02d}" for i in range(1, 47)} | {"51", "52"}

def cnp_control_digit(first12: str) -> int:
    total = sum(int(digit) * int(key) for digit, key in zip(first12, CONTROL_KEY))
    rest = total % 11
    return 1 if rest == 10 else rest

def is_valid_cnp(cnp: str) -> bool:
    if not re.fullmatch(r"[1-9]\d{12}", cnp):
        return False
    s, yy, mm, dd, county = cnp[0], cnp[1:3], cnp[3:5], cnp[5:7], cnp[7:9]
    if s in CENTURY:
        try:
            date(CENTURY[s] + int(yy), int(mm), int(dd))
        except ValueError:
            return False
    if county not in VALID_COUNTIES:
        return False
    return int(cnp[12]) == cnp_control_digit(cnp[:12])

def make_test_cnp(s, yy, mm, dd, county, serial):
    """Generates a FICTITIOUS, structurally valid CNP for test data."""
    first12 = f"{s}{yy:02d}{mm:02d}{dd:02d}{county}{serial:03d}"
    return first12 + str(cnp_control_digit(first12))

cnp = make_test_cnp(1, 90, 5, 15, "40", 123)
print(cnp, is_valid_cnp(cnp))                     # → 1900515401234 True
print(is_valid_cnp(cnp[:12] + "5"))               # → False   (wrong check digit)
print(is_valid_cnp(make_test_cnp(6, 5, 2, 29, "12", 11)))   # → False   (29.02.2005 does not exist)
print(is_valid_cnp(make_test_cnp(5, 4, 2, 29, "52", 501)))  # → True    (2004 is a leap year)
print(is_valid_cnp("123"))                        # → False
```

For the first CNP the calculation goes like this: the products of the digits `1 9 0 0 5 1 5 4 0 1 2 3` with `2 7 9 1 4 6 3 5 8 2 7 9` are `2 63 0 0 20 6 15 20 0 2 14 27`, their sum is 169, and 169 divided by 11 leaves a remainder of **4**. The check digit is 4, so the CNP is structurally valid.

> 💡 Did you know? The CNPs in this course are **artificially generated** by the `make_test_cnp()` function; they do not belong to any known real people. A CNP is personal data: in testing, never copy real CNPs from production into test environments, Jira tickets or screenshots. Generate them.

#### 🕵️ The Tester's Eye: a correct regex can "kill" a server

Regexes are powerful, but they have a performance trap called **catastrophic backtracking**. An apparently harmless pattern such as `\s+$` (whitespace at the end of the text) needs a time that grows **with the square of the length** when the text contains many spaces followed by another character. On our test machine, 2,000 spaces were checked in under 20 milliseconds, while 20,000 spaces took about a second and a half. The `rstrip()` method does the same job in microseconds. In the Bonus Chapter you will see how exactly this pattern brought Stack Overflow down in 2016.

---

![Fig. 13 — The time for \s+$ grows with the square of the text length](/images/sessions/python-for-testing/py_s1_en/fig13_backtracking.png)
<span class="image-caption">**Fig. 13** — The time for `\s+$` grows with the square of the text length:</span>

- **Orange curve**: the measured time for `re.search(r"\s+$", text)`, where the text has N spaces followed by the letter `x`.
- **Green curve**: the time for `text.rstrip()`, practically zero at this scale.
- **Why**: the engine tries a match starting from every space, runs to the end of the sequence, finds an `x` and starts again from the next space: N + (N-1) + ... + 1 attempts.
- **For the tester**: a form field that accepts free text is a good place for a performance test with **long, pathological data** (tens of thousands of spaces, repeated characters).

#### 🧪 Reflection Exercise

You receive the requirement: "An order code has the format `ORD-` followed by a 4-digit year, a hyphen and a 6-digit number (for example `ORD-2026-004521`)." Write the pattern with `re.fullmatch()`. Then write **five** texts that should be rejected and check that your pattern really rejects them: a 3-digit year, a 7-digit number, lower-case letters (`ord-`), a trailing space, a missing hyphen. What do you do about the year `0000`? Is that a question for the tester or for the Product Owner?

### ⚡ Hands-On Mini-Lab: Validating Test Emails with Regex (`re.match`)

<PythonCompiler
  challenge-id="py-s1-q3"
  title="Mini-Lab: Validating Test Emails with Regex"
  description="Check whether a test email address has a valid format (e.g., &quot;qa.user@qualiadept.eu&quot;) using the re module."
  :initial-code="quick3Initial"
  :test-cases="quick3TestCases"
  :solution="quick3Solution"
  hint="Use bool(re.match(r'^[\w.-]+@[\w.-]+\.[a-zA-Z]{2,}$', email.strip()))"
/>

---

## Chapter 5: 📖 The Applied Story: When a Type Conversion Costs Millions 💸

::: info 🧠 Perspective
Developers tend to assume the ideal scenario: the data is always valid, numbers never exceed their limits and formats are always respected. In the real world, software quality is measured on contact with chaos. The two stories below are not about Python, but about exactly the concepts of this session: **a value that means something other than we think** and **a format limit silently ignored**. In the QA Manual course we analysed them from the angle of test techniques; here we look at them through the eyes of an automation engineer.
:::


### 5.1 Knight Capital: the same flag, a different meaning (2012)

On 1 August 2012, the American trading firm Knight Capital put new order-routing software into production. The new code **reused a flag** which, in the old version, activated a feature that had been out of use for years. On one of the eight servers the new code had not been installed. When the flag was switched on, that server interpreted the value "in the old sense" and started the old logic, which sent buy and sell orders in a loop.

In about 45 minutes the system executed millions of unwanted trades, and the loss was estimated at around 440 million dollars. The company survived only thanks to an emergency capital injection, and the following year it was taken over by a competitor.

**The lesson for automation:** a value (a flag, a status code, a `"1"` or `"true"`) has no meaning on its own, only **in the context** in which it is interpreted. An automated regression test checking after every deployment that **all** instances run the same version, and that a flag produces its documented effect, would have flagged the problem before the market opened.

### 5.2 COVID cases lost in an Excel file (United Kingdom, 2020)

In autumn 2020, the British health authorities discovered that almost **16,000** positive results had not been reported on time and that the people in contact with them had not been notified. Laboratories sent their data as CSV files, but an automated step in the process imported them into an Excel file in the old `.xls` format. That format accepts at most **65,536 rows** (2 to the power of 16). Rows beyond the limit were **silently dropped**, without any error.

**The lesson for automation:** an import script that does not check at the end that **the number of records in equals the number of records out** is a ticking time bomb. It is exactly the kind of assertion we will write in Session 3, when we read CSV and JSON files: `assert len(rows_out) == len(rows_in)`.

![Fig. 14 — Two defects, one pattern: data changes meaning or silently disappears](/images/sessions/python-for-testing/py_s1_en/fig14_two_stories.png)
<span class="image-caption">**Fig. 14** — Two defects, one pattern: data changes meaning or silently disappears:</span>

- **Left – Knight Capital**: the same flag value, two interpretations (old code and new code), because one server had not been updated.
- **Right – the `.xls` file**: the input data exceeds the format's limit, and the surplus disappears without any error.
- **Bottom – the checks that would have caught them**: comparing versions after deployment, checking the effect of each flag and reconciling record counts (in = out).
- **For the tester**: "no error" does not mean "no defect". The most expensive bugs are often the **silent** ones.

#### 🕵️ The Tester's Eye: the reconciliation test

Whenever a system moves data from one place to another (import, export, migration, synchronisation), write three assertions: the **number** of records is the same, the **checksum** on a numeric column is the same (for example the total of the amounts) and **a sample** of records, taken from the beginning, the middle and the **end** of the file, is identical. The row-limit bug always hides at the end.

---

## Chapter 6: 🤖 How Do We Survive AI? (AI vs. QA Automation) 🛡️

::: info 🧠 Perspective
Today anyone can open ChatGPT, Copilot or Claude and type: "Write me a Python script that tests a login form." In a few seconds they get code with impeccable syntax, nicely indented and commented. If AI writes code that fast, why does a team still need an automation engineer? Because AI produces **syntax**, but it does not understand the **reality** of your application, and it is not accountable for what goes into the repository. Every notion from this session (types, `==` vs. `is`, `bool("False")`, `float`, greedy regex) is exactly what you have to check in generated code.
:::


### 6.1 The assertion hallucination (the "false positive" trap)

Language models are trained to give plausible answers. When they generate tests, they often produce **trivial or tautological assertions** that pass no matter what the application does:

```python
# Typical carelessly generated code:
# response = client.post("/api/login", json=payload)
# assert response.status_code is not None   # ALWAYS passes, even if the server crashed
# assert "token" in response.text           # also passes for the text "token invalid"!

# A demonstration, without a server: a discount function and two tests
def apply_discount(price, percent):
    return round(price * (1 - percent / 100), 2)

def broken_apply_discount(price, percent):        # the "mutant": the sign was flipped
    return round(price * (1 + percent / 100), 2)

def weak_test(fn):
    result = fn(100, 20)
    assert result is not None and isinstance(result, float)

def strict_test(fn):
    assert fn(100, 20) == 80.0
    assert fn(149.99, 0) == 149.99

for fn in (apply_discount, broken_apply_discount):
    for test in (weak_test, strict_test):
        try:
            test(fn)
            verdict = "PASS"
        except AssertionError:
            verdict = "FAIL"
        print(f"{fn.__name__:<22} {test.__name__:<12} {verdict}")
# → apply_discount         weak_test    PASS
# → apply_discount         strict_test  PASS
# → broken_apply_discount  weak_test    PASS
# → broken_apply_discount  strict_test  FAIL
```

The weak test **also passes on the broken code**. That is the very definition of a useless test: it protects no one, but it creates an illusion of safety.

### 6.2 The missing adversarial instinct

AI has been trained on millions of conventional examples, that is, on the "happy path": the model user who enters a correct e-mail and a strong password. A good tester is paid precisely because they think like an attacker and like chaos:

- What happens if the password has 10,000 characters or contains Chinese characters and emoji?
- What happens if the user clicks "Pay" twice, 5 milliseconds apart?
- What happens if the database connection drops halfway through the transaction?
- What happens if an "optional" field is missing from the JSON altogether, not just empty?

### 6.3 The survival formula: become an "AI Supervisor"

![Fig. 15 — The AI workflow loop: generate, audit, challenge, approve](/images/sessions/python-for-testing/py_s1_en/fig15_ai_supervisor.png)
<span class="image-caption">**Fig. 15** — The AI workflow loop: generate, audit, challenge, approve:</span>

- **Generate**: AI is a very fast junior assistant. Let it write the draft.
- **Audit the assertions**: every assertion must be **deterministic** and **strict**: an exact value, an exact type, an explicit tolerance.
- **Challenge the test (mutation testing)**: deliberately break the application (or a copy of the function) and check that the test fails. If it does not fail, the test is worthless.
- **Approve**: only code you can explain line by line goes into the repository.

#### 🕵️ The Tester's Eye: the golden rule of AI-assisted code

"If you cannot explain, without hesitation, every line of code the AI generated, you are not allowed to add it to the team's test repository." An automated test you do not master down to the last character is more dangerous than having no test at all, because it gives the whole team a **false sense of security**.

---

#### 🧪 Reflection Exercise

Ask an AI assistant to write a Python function that validates a CNP. Then audit the result using Chapter 4: check whether the function computes the check digit, whether it rejects non-existent dates (31 April, 29 February in a non-leap year), whether it handles the remainder 10, and whether it uses `fullmatch` or only `match`. Write three fictitious CNPs, generated with `make_test_cnp()`, that "fool" the generated function. How many did you find?

## Chapter 7: 💻 Practical Coding Challenges (Compiler Challenges)

::: info 🧠 Perspective
Theory turns into skill only through practice. The challenges below are built on real situations from automation projects: a price in Romanian format extracted from a shopping cart, a token from an activation e-mail, a server log and the validation of a registration form. Each challenge has **starter code** and a set of **verification tests**. Write your solution in the in-browser compiler and run the tests. If they all pass, you are done. The full solutions are in the Appendix at the end of the session, but try on your own first.
:::


### 7.1 Challenge 1: cleaning and validating the cart price

**Scenario:** a Selenium test extracted the raw text `" Preț Total: 2.450,50 RON \n"` from a Romanian shop's cart ("Preț Total" means "Total Price"). The price uses the Romanian (continental European) format: the dot separates thousands and the comma marks the decimals.

**Requirement:** complete the `parse_cart_price(raw_text)` function so that it returns the numeric value as a `float` (`2450.5`). If the text contains no price, the function raises `ValueError`.

```python
# Starter code
import re

def parse_cart_price(raw_text: str) -> float:
    # 1. Replace non-breaking spaces and strip whitespace at the ends
    # 2. Find the amount in Romanian format (e.g. 2.450,50)
    # 3. Remove the dots (thousands separator), turn the comma into a dot
    # 4. Return a float; if no amount is found, raise ValueError
    pass
```

```python
# Verification tests – Challenge 1
assert parse_cart_price(" Preț Total: 2.450,50 RON \n") == 2450.5
assert parse_cart_price("Preț Total: 99,90 RON") == 99.9
assert parse_cart_price("Preț Total:\u00a01.234.567,00\u00a0RON") == 1234567.0
try:
    parse_cart_price("Coșul este gol")
    raise AssertionError("ValueError was expected")
except ValueError:
    pass
print("Challenge 1: all tests passed")   # → Challenge 1: all tests passed
```

**Hint:** the pattern `(\d{1,3}(?:\.\d{3})*|\d+),(\d{2})` finds the integer part (with or without dots) and the two decimals. `(?:...)` is a group that does **not** capture. ("Coșul este gol" means "The cart is empty".)

### 7.2 Challenge 2: extracting the confirmation token

**Scenario:** when a user registers, the test server sends a simulated e-mail (in Romanian):
`"Activează contul tău folosind codul de securitate: [AUTH-TOKEN: 894-321-AB] valabil 15 minute."` ("Activate your account using the security code: [...] valid for 15 minutes.")

**Requirement:** write the `extract_auth_token(email_body)` function, which returns the clean code (`"894-321-AB"`), or `None` if the e-mail contains no token.

```python
# Starter code
import re

def extract_auth_token(email_body: str):
    # Look for the [AUTH-TOKEN: ...] pattern and return only the code inside
    pass
```

```python
# Verification tests – Challenge 2
body = "Activează contul tău folosind codul de securitate: [AUTH-TOKEN: 894-321-AB] valabil 15 minute."
assert extract_auth_token(body) == "894-321-AB"
assert extract_auth_token("[AUTH-TOKEN:   777-000-ZZ]") == "777-000-ZZ"
assert extract_auth_token("Welcome! No code needed.") is None
assert extract_auth_token("[AUTH-TOKEN: 111-222-AA] and [AUTH-TOKEN: 333-444-BB]") == "111-222-AA"
print("Challenge 2: all tests passed")   # → Challenge 2: all tests passed
```

### 7.3 Challenge 3: parsing a server log

**Scenario:** after a load-test run, you receive an excerpt of the order service's log. The team wants a summary: how many requests there were, how many got server errors (5xx), which was the slowest request and how many lines do not follow the format.

```python
# Test data for Challenge 3
SERVER_LOG = """\
2026-10-11 14:03:21,118 INFO [order-service] HTTP 200 GET /api/v1/orders took 182ms req_id=a1
2026-10-11 14:03:22,904 INFO [order-service] HTTP 201 POST /api/v1/orders took 410ms req_id=a2
2026-10-11 14:03:25,377 WARN [order-service] HTTP 404 GET /api/v1/orders/999 took 35ms req_id=a3
2026-10-11 14:03:27,512 ERROR [order-service] HTTP 503 POST /api/v1/orders took 2350ms req_id=a4
### heartbeat ok ###
2026-10-11 14:03:29,006 INFO [order-service] HTTP 200 GET /api/v1/orders/12 took 97ms req_id=a5
2026-10-11 14:03:31,640 ERROR [order-service] HTTP 500 DELETE /api/v1/orders/12 took 1210ms req_id=a6
"""

# Starter code
import re

def parse_log_line(line: str):
    # Return a dictionary with the keys level, status (int), method, path, ms (int)
    # or None if the line does not follow the format
    pass

def summarize_log(text: str) -> dict:
    # Return {"requests": ..., "server_errors": ..., "slowest": {"path": ..., "ms": ...}, "invalid_lines": ...}
    pass
```

```python
# Verification tests – Challenge 3
summary = summarize_log(SERVER_LOG)
assert summary["requests"] == 6
assert summary["server_errors"] == 2
assert summary["slowest"] == {"path": "/api/v1/orders", "ms": 2350}
assert summary["invalid_lines"] == 1
assert parse_log_line("### heartbeat ok ###") is None
assert parse_log_line(SERVER_LOG.splitlines()[0])["status"] == 200
print("Challenge 3: all tests passed")   # → Challenge 3: all tests passed
```

### 7.4 Challenge 4: validating a registration form (e-mail and CNP)

**Scenario:** the registration form of an HR application asks for an e-mail address and a CNP. The QA team wants a function that validates the test data **before** it is sent to the application, so that a failing test points to an application defect, not to bad test data.

**Requirement:** write `is_valid_email(email)` and `is_valid_cnp(cnp)`, following the rules in Chapter 4 (including the calendar date and the check digit). Use `make_test_cnp()` to generate test data.

```python
# Starter code
import re
from datetime import date

CONTROL_KEY = "279146358279"

def cnp_control_digit(first12: str) -> int:
    pass

def make_test_cnp(s, yy, mm, dd, county, serial):
    first12 = f"{s}{yy:02d}{mm:02d}{dd:02d}{county}{serial:03d}"
    return first12 + str(cnp_control_digit(first12))

def is_valid_email(email: str) -> bool:
    pass

def is_valid_cnp(cnp: str) -> bool:
    pass
```

```python
# Verification tests – Challenge 4
assert is_valid_email("ana.pop@qualiadept.eu")
assert not is_valid_email("ana@@qualiadept.eu")
assert not is_valid_email("ana.pop@qualiadept")
valid = make_test_cnp(2, 1, 2, 28, "12", 7)
assert valid == "2010228120079" and is_valid_cnp(valid)
assert not is_valid_cnp(valid[:12] + "0")                    # wrong check digit
assert not is_valid_cnp(make_test_cnp(1, 85, 4, 31, "40", 1))  # 31 April does not exist
assert not is_valid_cnp(make_test_cnp(1, 85, 4, 30, "49", 1))  # non-existent county
assert not is_valid_cnp("19005154012")                       # too short
assert cnp_control_digit("190051540003") == 1                # remainder 10 becomes 1
print("Challenge 4: all tests passed")   # → Challenge 4: all tests passed
```

#### 🕵️ The Tester's Eye: verification tests are code too

Look at the tests above once more. Each one **covers an equivalence class or a boundary value** (QA Manual, Session 5): a valid case, a wrong check digit, a non-existent date, a non-existent county, a text that is too short and the special case of remainder 10. Good tests for a validation function are not written at random: they are designed exactly like manual tests, only they run in milliseconds.

---

## Chapter 8: Recap, Conclusions and the Practical Mission 🎯

::: info 🧠 Perspective
In this session we built the foundation for the rest of the course: every pytest test, every `requests` call and every Selenium interaction will handle exactly the data types, texts and patterns we learned today. Before moving on, let us pin down the main ideas.
:::


### 8.1 Recap

| Concept | What to remember | The classic trap |
|---|---|---|
| Python in QA | readable, mature ecosystem: pytest, requests, Selenium, Selene | judging a language only by execution speed |
| Execution | source code → bytecode → PVM; type errors appear at runtime | believing "it started" means "it is correct" |
| Variables | names (labels) bound to objects | changing a shared list through a second name |
| `==` vs. `is` | value vs. identity; `is` only with `None` | `x is 200` that "works" by accident |
| Typing | dynamic but strong | `"200" == 200` is `False` |
| Truthy / falsy | empty and zero are falsy | `bool("False")` is `True` |
| `float` | IEEE 754 binary approximation | `==` on prices; `round(2.5)` is `2` |
| Strings | immutable; methods return new text | `label.strip()` without assignment |
| f-strings | `{value:format}`, `{x=}` for debugging | English format vs. Romanian format |
| Unicode | `len()` counts characters, not bytes | Ș/Ț with a cedilla, `\u00a0`, NFC vs. NFD |
| Regex | `fullmatch` for validation, named groups | greedy `.*`, catastrophic backtracking |
| AI | an assistant, not an authority | assertions that pass on broken code |

### 8.2 The practical mission

1. **Solve the four challenges** in Chapter 7 in the in-browser compiler without looking at the solutions. Note how long each one took you.
2. **Extend Challenge 3**: add to the summary the percentage of successful requests (2xx), formatted with an f-string with one decimal (for example `Success rate: 50.0%`).
3. **A "mutant" test**: pick one of your solutions and break it on purpose (for example change `>` to `>=` or one digit of `CONTROL_KEY`). Run the tests. If no test fails, add one that catches the mutation.
4. **An AI audit**: ask an AI assistant for a function that cleans prices in Romanian format. Run the Challenge 1 tests against it and note what it got wrong.
5. **Getting ready for Session 2**: think about how you would store *several* parsed log lines, so you could filter only the errors or group the requests by endpoint. The answer involves lists and dictionaries, the topic of the next session.

> 💡 Did you know? The complete code of this session (every example, the starter code of the challenges, the solutions and the automated tests) is in the archive `QA_Python_Session_1_Source_Code.zip`. The tests in `tests/test_s1.py` run with `pytest -q`, the command we will learn in detail in Session 5.

## Bonus Chapter: Three Bugs Hidden in Text, Numbers and Patterns 🕰️

::: info 🧠 Perspective
Every concept in this session has, somewhere in history, an incident that made it famous. A one-line regex took down one of the most visited websites among programmers. A "harmless" rounding cut a stock index in half. A string of characters rebooted millions of phones. None of these defects looked spectacular in the code; all of them were spectacular in their effects. That is exactly what being a tester means: seeing the effect before it happens.
:::


### B.1 The regex that took down Stack Overflow (20 July 2016)

Stack Overflow, the site almost every programmer has used at least once, was unavailable for about **34 minutes**. The cause was neither an attack nor a hardware failure, but a post containing a comment with roughly **20,000 consecutive whitespace characters**.

To display post text, the site removed whitespace at the start and end of lines with a regular expression of the form `\s+$`. On that text, according to the analysis published by the team, the regex engine performed close to **200 million** checks, exactly the mechanism shown in Fig. 13. The post appeared on the home page, and the home page was used by the load balancer to check whether the servers were "healthy". The servers answered too slowly, the load balancer took them out of rotation one by one, and the site went down.

The final fix was to replace the regex with a simple whitespace-trimming function, along the lines of `rstrip()`.

**The lesson for the tester:** performance testing is not only about "many users". A single user with **pathological input** (very long, repetitive, full of special characters) can be just as dangerous. Include texts tens of thousands of characters long in the test data for every free-text field.

### B.2 The Vancouver Stock Exchange index that "melted" on its own (1982–1983)

In January 1982, the Vancouver Stock Exchange launched a new index with a starting value of **1,000.000** points. The index was recalculated thousands of times a day, on every price change, and after each recalculation the result was **truncated** (not rounded) to three decimals.

Each truncation lost a tiny fraction, at most a thousandth of a point. Multiplied by thousands of recalculations a day for almost two years, however, the error became huge. By November 1983 the index had fallen to around **524** points, even though the market had risen in the meantime. After the correct recalculation, the "true" value was above **1,000** points (sources mention roughly 1,098).

**The lesson for the tester:** a rounding or truncation operation is not tested once, but **cumulatively**. For any value calculated repeatedly (interest, balances, loyalty points, aggregated timings), write a test that runs the calculation thousands of times and compares the result with a reference computed exactly, for example with `Decimal`.

```python
from decimal import Decimal
import math

index_float = 1000.0
index_exact = Decimal("1000")
for _ in range(10_000):
    change = 1.0001                                       # a small rise at every step
    index_float = math.floor(index_float * change * 1000) / 1000   # truncation to 3 decimals
    index_exact = index_exact * Decimal("1.0001")

print(round(index_float, 3), round(float(index_exact), 3))   # → 2709.573 2718.146
```

After only 10,000 steps the difference is already visible; in Vancouver the steps ran into the millions, and some of the changes were falls, which made the effect worse.

![Photo 6 — The building of the former Vancouver Stock Exchange](/images/sessions/python-for-testing/photos/py_s1_vse.jpg)
<span class="image-caption">**Photo 6** — The building of the former Vancouver Stock Exchange. The exchange's index lost almost half of its value without the market falling, purely because of repeated truncation to three decimals. Source: mafue, Wikimedia Commons, licence CC BY-SA 3.0.</span>

### B.3 "Effective Power": the message that rebooted iPhones (May 2015)

In May 2015, iPhone users discovered that a particular text message, containing the English words "effective power" followed by a sequence of Arabic characters and other complex scripts, made the receiving phone **restart**. The recipient did not even have to open the message: it was enough for the notification to appear on the screen.

Analyses published at the time showed that the problem occurred when the system tried to **shorten** the text for display in the notification and the cut fell in the middle of a sequence of characters that, in Arabic script, must be drawn together. The text-drawing component crashed and the phone's interface restarted. Apple published a temporary workaround and fixed the problem for good in a system update at the end of June 2015.

**The lesson for the tester:** `len()`, slicing and "cutting" a text to N characters look like trivial operations, but Unicode has composed characters, combining marks and right-to-left scripts. Every function that **shortens** text (notifications, previews, fields with a length limit) must be tested with diacritics, emoji, Arabic, Hebrew and combining characters, not just with `"abc"`.

```python
import unicodedata

text = "Notificare: Ștefan a trimis 👍🏽"
print(len(text))                         # → 30
print(text[:29])                         # → Notificare: Ștefan a trimis 👍
print(unicodedata.name(text[-1]))        # → EMOJI MODIFIER FITZPATRICK TYPE-4
```

(The text reads "Notification: Ștefan sent 👍🏽".) Cutting the text at 29 characters separated the "👍" emoji from its skin-tone modifier. Python did not crash, but the result is not what the user meant to send. In a more fragile system, exactly this kind of cut can cause a crash.

![Photo 7 — An iPhone 6, one of the models affected by the "Effective Power" bug in 2015](/images/sessions/python-for-testing/photos/py_s1_iphone6.jpg)
<span class="image-caption">**Photo 7** — An iPhone 6, one of the models that could be restarted by the 2015 "Effective Power" bug just by receiving a message. Source: Beamish4, Wikimedia Commons, licence CC BY-SA 4.0.</span>

::: tip 💡 QualiAdept Analogy: "The dripping tap"
One drop per second from a faulty tap looks insignificant. After a year, though, it adds up to thousands of litres of water. The Vancouver truncation, the Stack Overflow regex and the iPhone text cut are exactly such drops: a tiny effect for a single case, devastating when the case repeats millions of times or when it meets the "right" input. The tester is the plumber who listens to the tap **before** the water bill arrives.
:::


---

## Appendix: Solutions to the Challenges 🔑

::: info 🧠 Perspective
The solutions below are **one** of the correct options, not the only one. If your solution passes every verification test, it is a good solution. Still, compare the approaches: sometimes a shorter version is also more fragile, and sometimes a longer one handles cases you had not thought of.
:::


### A.1 Solution to Challenge 1

```python
import re

PRICE_RO = re.compile(r"(\d{1,3}(?:\.\d{3})*|\d+),(\d{2})")

def parse_cart_price(raw_text: str) -> float:
    text = raw_text.replace("\u00a0", " ").strip()
    match = PRICE_RO.search(text)
    if match is None:
        raise ValueError(f"No price found in the text {raw_text!r}")
    integer_part = match.group(1).replace(".", "")
    return float(f"{integer_part}.{match.group(2)}")

print(parse_cart_price(" Preț Total: 2.450,50 RON \n"))   # → 2450.5
```

### A.2 Solution to Challenge 2

```python
import re

TOKEN_PATTERN = re.compile(r"\[AUTH-TOKEN:\s*([A-Z0-9-]+)\]")

def extract_auth_token(email_body: str):
    match = TOKEN_PATTERN.search(email_body)
    return match.group(1) if match else None

print(extract_auth_token("Code: [AUTH-TOKEN: 894-321-AB] valid for 15 minutes."))   # → 894-321-AB
```

### A.3 Solution to Challenge 3

```python
import re

LOG_PATTERN = re.compile(
    r"^(?P<date>\d{4}-\d{2}-\d{2}) (?P<time>\d{2}:\d{2}:\d{2}),\d{3} "
    r"(?P<level>[A-Z]+) \[(?P<service>[\w-]+)\] "
    r"HTTP (?P<status>\d{3}) (?P<method>GET|POST|PUT|PATCH|DELETE) (?P<path>\S+) "
    r"took (?P<ms>\d+)ms"
)

def parse_log_line(line: str):
    match = LOG_PATTERN.match(line.strip())
    if match is None:
        return None
    return {
        "level": match["level"],
        "status": int(match["status"]),
        "method": match["method"],
        "path": match["path"],
        "ms": int(match["ms"]),
    }

def summarize_log(text: str) -> dict:
    requests_count = server_errors = invalid_lines = 0
    slowest = None
    for line in text.splitlines():
        if not line.strip():
            continue
        entry = parse_log_line(line)
        if entry is None:
            invalid_lines += 1
            continue
        requests_count += 1
        if entry["status"] >= 500:
            server_errors += 1
        if slowest is None or entry["ms"] > slowest["ms"]:
            slowest = {"path": entry["path"], "ms": entry["ms"]}
    return {"requests": requests_count, "server_errors": server_errors,
            "slowest": slowest, "invalid_lines": invalid_lines}

print(summarize_log("2026-10-11 14:03:27,512 ERROR [order-service] HTTP 503 POST /api/v1/orders took 2350ms"))
# → {'requests': 1, 'server_errors': 1, 'slowest': {'path': '/api/v1/orders', 'ms': 2350}, 'invalid_lines': 0}
```

### A.4 Solution to Challenge 4

```python
import re
from datetime import date

CONTROL_KEY = "279146358279"
CENTURY = {"1": 1900, "2": 1900, "3": 1800, "4": 1800, "5": 2000, "6": 2000}
VALID_COUNTIES = {f"{i:02d}" for i in range(1, 47)} | {"51", "52"}
EMAIL_PATTERN = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}")

def cnp_control_digit(first12: str) -> int:
    total = sum(int(digit) * int(key) for digit, key in zip(first12, CONTROL_KEY))
    rest = total % 11
    return 1 if rest == 10 else rest

def make_test_cnp(s, yy, mm, dd, county, serial):
    first12 = f"{s}{yy:02d}{mm:02d}{dd:02d}{county}{serial:03d}"
    return first12 + str(cnp_control_digit(first12))

def is_valid_email(email: str) -> bool:
    return EMAIL_PATTERN.fullmatch(email) is not None

def is_valid_cnp(cnp: str) -> bool:
    if not re.fullmatch(r"[1-9]\d{12}", cnp):
        return False
    s, yy, mm, dd, county = cnp[0], cnp[1:3], cnp[3:5], cnp[5:7], cnp[7:9]
    if s in CENTURY:
        try:
            date(CENTURY[s] + int(yy), int(mm), int(dd))
        except ValueError:
            return False
    if county not in VALID_COUNTIES:
        return False
    return int(cnp[12]) == cnp_control_digit(cnp[:12])

print(make_test_cnp(2, 1, 2, 28, "12", 7), is_valid_cnp("2010228120079"))   # → 2010228120079 True
```

> 💡 Did you know? All the solutions above, together with the verification tests from Chapter 7, are in the source code archive, in the `solutions/` and `tests/` folders. The `pytest -q` command runs them all in less than a second.

---

<script setup>
const challenge1Initial = `def parse_cart_price(raw_text: str) -> float:
    # TODO: 1. Clean whitespace with strip()
    # TODO: 2. Remove prefix "Total Price: $" and suffix " USD"
    # TODO: 3. Remove comma "," separators
    # TODO: 4. Cast to float and return
    pass

# Verification run:
test_sample = "  Total Price: $2,450.50 USD \\n"
print("Your function result:", parse_cart_price(test_sample))
`

const challenge1TestCases = [
  {
    name: "Price with thousands and decimals",
    call: "parse_cart_price('  Total Price: $2,450.50 USD \\n')",
    expected: 2450.50
  },
  {
    name: "Simple price without thousands",
    call: "parse_cart_price('Total Price: $99.99 USD')",
    expected: 99.99
  },
  {
    name: "Large rounded price",
    call: "parse_cart_price('   Total Price: $10,000.00 USD  ')",
    expected: 10000.0
  }
]

const challenge1Solution = `def parse_cart_price(raw_text: str) -> float:
    cleaned = raw_text.strip().replace("Total Price: $", "").replace(" USD", "")
    normalized = cleaned.replace(",", "")
    return float(normalized)
`

const challenge2Initial = `import re

def extract_auth_token(email_body: str) -> str:
    # TODO: Use re.search() to locate the pattern [AUTH-TOKEN: ...]
    # TODO: Extract and return only the inner code
    pass

sample_email = "Activate your account using security code: [AUTH-TOKEN: 894-321-AB] valid for 15 minutes."
print("Extracted token:", extract_auth_token(sample_email))
`

const challenge2TestCases = [
  {
    name: "Standard token extraction",
    call: "extract_auth_token('Activate your account using security code: [AUTH-TOKEN: 894-321-AB] valid for 15 minutes.')",
    expected: "894-321-AB"
  },
  {
    name: "Token with extra whitespace",
    call: "extract_auth_token('Your verification code is [AUTH-TOKEN:  XYZ-999-QA  ]. Do not share it.')",
    expected: "XYZ-999-QA"
  },
  {
    name: "Message with no token (negative test)",
    call: "extract_auth_token('Standard confirmation message without token attached.')",
    expected: ""
  }
]

const challenge2Solution = `import re

def extract_auth_token(email_body: str) -> str:
    match = re.search(r"\\[AUTH-TOKEN:\\s*([^\\]]+)\\]", email_body)
    if match:
        return match.group(1).strip()
    return ""
`

const quick1Initial = `def is_within_budget(price_str: str, max_budget: float) -> bool:
    # TODO: Convert price_str to float and compare with max_budget (<=)
    pass

print(is_within_budget("199.90", 200.0))
`
const quick1TestCases = [
  {
    "name": "Price under budget",
    "call": "is_within_budget('199.90', 200.0)",
    "expected": true
  },
  {
    "name": "Price equal to budget (BVA boundary)",
    "call": "is_within_budget(' 200.00 ', 200.0)",
    "expected": true
  },
  {
    "name": "Price over budget",
    "call": "is_within_budget('200.01', 200.0)",
    "expected": false
  }
]
const quick1Solution = `def is_within_budget(price_str: str, max_budget: float) -> bool:
    return float(price_str.strip()) <= max_budget
`

const quick2Initial = `def format_bug_tag(env: str, ticket_id: int) -> str:
    # TODO: Return "[ENV] #QA-ticket_id" with uppercase env
    pass

print(format_bug_tag("staging", 1042))
`
const quick2TestCases = [
  {
    "name": "Standard staging env",
    "call": "format_bug_tag('staging', 1042)",
    "expected": "[STAGING] #QA-1042"
  },
  {
    "name": "Env with spaces & mixed case",
    "call": "format_bug_tag('  Prod ', 7)",
    "expected": "[PROD] #QA-7"
  }
]
const quick2Solution = `def format_bug_tag(env: str, ticket_id: int) -> str:
    return f"[{env.strip().upper()}] #QA-{ticket_id}"
`

const quick3Initial = `import re

def is_valid_qa_email(email: str) -> bool:
    # TODO: Validate the email format with re.match and return True/False
    pass

print(is_valid_qa_email("qa.tester@qualiadept.eu"))
`
const quick3TestCases = [
  {
    "name": "Valid dotted email",
    "call": "is_valid_qa_email('qa.tester@qualiadept.eu')",
    "expected": true
  },
  {
    "name": "Invalid missing domain",
    "call": "is_valid_qa_email('qa.tester@')",
    "expected": false
  },
  {
    "name": "Invalid missing @",
    "call": "is_valid_qa_email('invalid.email.com')",
    "expected": false
  }
]
const quick3Solution = `import re

def is_valid_qa_email(email: str) -> bool:
    return bool(re.match(r'^[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}$', email.strip()))
`
</script>

## Chapter 6: 💻 Interactive Compiler Challenges

Write, run, and verify your Python code **directly in your browser** using the interactive compiler below. Your code and completion progress are automatically preserved.

### Challenge 1: Sanitizing and Parsing Cart Prices
**Scenario:** A Selenium/Playwright script extracted the raw text `"  Total Price: $2,450.50 USD \n"` from the checkout page.  
**Requirement:** Complete the `parse_cart_price(raw_text)` function to return the numeric `float` value (`2450.50`).

<PythonCompiler
  challenge-id="py-s1-c1"
  title="Challenge 1: Sanitizing and Parsing Cart Prices"
  description="Write logic to sanitize DOM text and cast it to float for reliable automated assertions."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Use .strip(), eliminate the prefix and suffix with .replace(), remove thousands separators ',', then return float()."
/>

---

### Challenge 2: Extracting Authentication Tokens
**Scenario:** Upon user registration, a mocked email service delivers:  
`"Activate your account using security code: [AUTH-TOKEN: 894-321-AB] valid for 15 minutes."`  
**Requirement:** Write `extract_auth_token(email_body)` returning the clean token string (`"894-321-AB"`).

<PythonCompiler
  challenge-id="py-s1-c2"
  title="Challenge 2: Extracting Authentication Tokens"
  description="Use the re module to extract the security token inside [AUTH-TOKEN: ...]."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="Use re.search with a capture group: r'\\[AUTH-TOKEN:\\s*([^\\]]+)\\]' and call .strip() on group(1)."
/>
