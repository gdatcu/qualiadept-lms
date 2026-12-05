# Session 3: Functions, Error Handling & Files (I/O) in Testing

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/python-for-testing/session-3-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="/downloads/python-for-testing/session-3-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download Source Code (ZIP)</a>
</div>

::: info 🎯 Learning Objectives
By the end of this session you will be able to:

- structure modular, reusable code with Python functions (`def`), using positional and keyword parameters, default values, `*args` and `**kwargs`;
- use *type hints* to make the "contract" of every utility function clear and get full autocompletion in the IDE;
- understand and avoid the mutable default argument trap, a subtle bug that often compromises test suites;
- read a *traceback* correctly and build resilient code with `try`, `except`, `else`, `finally` and `raise`;
- create custom exceptions that separate **application defects** from **infrastructure problems** in run reports;
- write time-boxed *retry* logic that does not hide real defects;
- work with text, CSV and JSON files through `with open(...)`, with `encoding="utf-8"` and with `pathlib.Path`, so that tests run identically on Windows, macOS and in the Linux containers used by CI;
- recognise the traps in AI-generated code for functions, exceptions and files;
- solve four practical challenges directly in the in-browser Python compiler.
:::

> 💡 Did you know? Every code example in this session was run and verified before being included in the course. The results in the `# → ...` comments are exactly what Python 3.11 and newer versions print. The examples that work with files use a **temporary folder**, created and deleted automatically, so you can run them anywhere, including the in-browser compiler.

---

## Chapter 1: The Anatomy of Reusable Functions in Testing ⚙️

::: info 🧠 Perspective
In manual testing, if you have to go through ten repetitive steps to create a user account before every test case, you lose precious time. In automated testing, if you copy the same 15 lines of code into every test, you create a time bomb: the moment a selector or an API field changes, you have to fix dozens of files. **Functions** are the building blocks that turn manual steps into modular, safe and easy-to-maintain actions. In Session 2 we already wrote simple functions for the challenges; now we study them properly. If you took IT Masterclass, Session 5, you will recognise the idea of the **call stack**: every function call gets its own "frame" in memory, with its own variables.
:::


A function is defined with `def`, followed by the name, the list of parameters in brackets and a colon. The function body is indented, exactly as with `if` and `for`.

```python
def assert_response_sla(duration_seconds: float, max_threshold: float = 1.0) -> None:
    """Checks whether a request's duration meets the performance SLA."""
    assert duration_seconds <= max_threshold, (
        f"SLA exceeded! The response took {duration_seconds:.2f}s "
        f"(allowed limit: {max_threshold:.2f}s)"
    )

assert_response_sla(0.42)           # uses the default threshold of 1.0 s
assert_response_sla(1.85, 2.0)      # overrides the threshold to 2.0 s
try:
    assert_response_sla(1.20)
except AssertionError as e:
    print(e)    # → SLA exceeded! The response took 1.20s (allowed limit: 1.00s)
```

![Fig. 1 — Anatomy of a Python function](/images/sessions/python-for-testing/py_s3_en/fig01_function_anatomy.png)
<span class="image-caption">**Fig. 1** — Anatomy of a Python function:</span>

- **`def` and the name**: the name describes an action (`assert_response_sla`, `build_auth_header`, `load_users`). The Python convention is *snake_case*.
- **The parameters**: the input data. Those with a default value (`max_threshold=1.0`) can be left out of the call.
- **Type hints** (`: float`, `-> None`): say which type is expected and what is returned. Python does not check them at runtime, but the IDE and tools such as `mypy` use them.
- **The docstring** (`"""..."""`): the function's documentation. It appears in the IDE when you hover over a call and in `help(function)`.
- **The body**: the indented block. It ends with `return value` or, if that is missing, the function implicitly returns `None`.

### 1.1 `return` vs. `print`: the most common confusion

`print()` **displays** text for a human. `return` **hands** a value back to the code that called the function. A test function that only prints its result cannot be used in an assertion.

```python
def status_text_print(code):
    print(f"HTTP {code}")

def status_text_return(code):
    return f"HTTP {code}"

result = status_text_print(404)           # → HTTP 404
print(result)                             # → None
print(status_text_return(404) == "HTTP 404")   # → True
```

The function without `return` printed the text, but returned `None`. If you had written `assert status_text_print(404) == "HTTP 404"`, the assertion would have failed with a confusing message. The rule: utility functions **return** values; only the code at the edge of the program (a report, a log) prints them.

### 1.2 Positional vs. keyword parameters

Parameters can be passed either by **position** or by explicitly specifying the **name** (`parameter_name=value`).

```python
def build_auth_header(token: str, token_type: str = "Bearer", prefix_env: str = "PROD") -> dict:
    return {"Authorization": f"{token_type} {token}", "X-Environment-Tag": prefix_env}

# 1. Positional call (order matters)
print(build_auth_header("xyz-secret-token", "ApiKey", "STAGING"))
# → {'Authorization': 'ApiKey xyz-secret-token', 'X-Environment-Tag': 'STAGING'}

# 2. Call by name (readable; order no longer matters)
print(build_auth_header(prefix_env="DEV", token="abc-admin-key"))
# → {'Authorization': 'Bearer abc-admin-key', 'X-Environment-Tag': 'DEV'}

# 3. Default values
print(build_auth_header("standard-token"))
# → {'Authorization': 'Bearer standard-token', 'X-Environment-Tag': 'PROD'}

# 4. A missing required parameter
try:
    build_auth_header(prefix_env="DEV")
except TypeError as e:
    print("TypeError:", e)   # → TypeError: build_auth_header() missing 1 required positional argument: 'token'
```

#### 🕵️ The Tester's Eye: name the parameters explicitly in tests

When you read a run report or review a Pull Request, a line such as `create_order("cart_99", 5, True, False, 120.0)` is obscure. What does `True` mean? And `False`? The version `create_order(cart_id="cart_99", items_count=5, apply_discount=True, express_delivery=False, total_price=120.0)` makes the scenario **self-documenting**, transparent for the whole team. You can even **force** callers to use names by putting an asterisk `*` in the parameter list: everything after it is *keyword-only*.

```python
def create_order(cart_id: str, *, apply_discount: bool = False, express: bool = False) -> str:
    return f"{cart_id}: discount={apply_discount}, express={express}"

print(create_order("cart_99", apply_discount=True))   # → cart_99: discount=True, express=False
try:
    create_order("cart_99", True, False)               # "anonymous" booleans: not allowed
except TypeError as e:
    print("TypeError:", e)   # → TypeError: create_order() takes 1 positional argument but 3 were given
```

### 1.3 The deadly trap: mutable default arguments

This is one of the most common errors in code written by beginner testers and, often, in code generated by careless AI assistants. In Python, **default values are evaluated only once**, when the function is defined, **not** on every call. If you use a list `[]` or a dictionary `{}` as a default value, every call that omits the parameter **shares the same object**.

```python
# ❌ WRONG: every test pollutes the same shared list!
def register_test_log(message: str, log_collector: list = []) -> list:
    log_collector.append(message)
    return log_collector

test_1_logs = register_test_log("Error at step 1: button unavailable")
print(test_1_logs)   # → ['Error at step 1: button unavailable']

test_2_logs = register_test_log("Error at step 2: API timeout")
print(test_2_logs)   # → ['Error at step 1: button unavailable', 'Error at step 2: API timeout']
print(test_1_logs is test_2_logs)   # → True
```

Nasty surprise: test 2's log also contains test 1's errors. The correct version uses `None` as a "sentinel" and creates the collection **inside** the function:

```python
# ✅ CORRECT: None as a sentinel, the list is created on every call
def register_test_log(message: str, log_collector: list | None = None) -> list:
    if log_collector is None:
        log_collector = []
    log_collector.append(message)
    return log_collector

print(register_test_log("Error at step 1: button unavailable"))   # → ['Error at step 1: button unavailable']
print(register_test_log("Error at step 2: API timeout"))          # → ['Error at step 2: API timeout']
```

![Fig. 2 — The mutable default argument trap](/images/sessions/python-for-testing/py_s3_en/fig02_mutable_default.png)
<span class="image-caption">**Fig. 2** — The mutable default argument trap:</span>

- **At definition time**, Python creates a single empty list and "attaches" it to the function as the default value.
- **The first call** without the second argument writes into that list.
- **The second call** receives the **same** list, already populated. Data "flows" from one test into another.
- **The `None` version** creates a new list on every call, so every test gets its own clean log.
- **The link to Session 2**: it is exactly the alias trap (`b = a`), only hidden in the function signature.

### 1.4 Dynamic parameters: `*args` and `**kwargs`

When you build flexible utilities for the framework, you do not always know in advance how many arguments each test will send.

- `*args` collects the extra positional arguments into a **tuple**;
- `**kwargs` collects the extra keyword arguments into a **dictionary**.

```python
def assert_all_tags_present(page_title: str, *required_tags: str) -> bool:
    print(f"Checking page '{page_title}' for the tags: {required_tags}")
    for tag in required_tags:
        assert len(tag) > 0, "A tag cannot be empty!"
    return True

assert_all_tags_present("Payment Page", "checkout", "payment", "v2")
# → Checking page 'Payment Page' for the tags: ('checkout', 'payment', 'v2')

def build_request_payload(endpoint: str, **custom_fields) -> dict:
    payload = {"target": endpoint, "timestamp_utc": "2026-10-31T20:00:00Z", "client": "QA_Automation_Core"}
    payload.update(custom_fields)          # custom_fields is a dictionary
    return payload

print(build_request_payload("/api/users", username="alex_qa", role="admin", quota_limit=500))
# → {'target': '/api/users', 'timestamp_utc': '2026-10-31T20:00:00Z', 'client': 'QA_Automation_Core', 'username': 'alex_qa', 'role': 'admin', 'quota_limit': 500}
```

The stars also work **the other way round**, at call time: `*my_list` unpacks a list into positional arguments, and `**my_dict` unpacks a dictionary into keyword arguments. This lets you keep test data in structures (Session 2) and send it straight to functions:

```python
def build_auth_header(token: str, token_type: str = "Bearer", prefix_env: str = "PROD") -> dict:
    return {"Authorization": f"{token_type} {token}", "X-Environment-Tag": prefix_env}

test_data = {"token": "t-123", "prefix_env": "UAT"}
print(build_auth_header(**test_data))
# → {'Authorization': 'Bearer t-123', 'X-Environment-Tag': 'UAT'}

codes = [200, 201, 204]
print(max(*codes), min(codes))   # → 204 200
```

![Fig. 3 — How Python packs and unpacks arguments with * and **](/images/sessions/python-for-testing/py_s3_en/fig03_args_kwargs.png)
<span class="image-caption">**Fig. 3** — How Python packs and unpacks arguments with * and **:</span>

- **At definition, `*args`** gathers all the "extra" positional arguments into a tuple.
- **At definition, `**kwargs`** gathers all the "extra" keyword arguments into a dictionary.
- **At call time, `*my_list`** spreads a list or tuple into separate positional arguments.
- **At call time, `**my_dict`** spreads a dictionary into keyword arguments: the keys become the parameter names.
- **For the tester**: `**kwargs` is the basis of every flexible "payload builder", and `**test_data` is the bridge between test data files and your functions.

### 1.5 Returning several values and "guard clauses"

A function can return several values at once: in fact, it returns a **tuple**, which you unpack at the call. And validity checks read most clearly **at the start** of the function, as "guards" that exit early.

```python
def validate_password(password: str) -> tuple[bool, str]:
    if not password:
        return False, "the password is empty"
    if len(password) < 8:
        return False, "the password has fewer than 8 characters"
    if not any(ch.isdigit() for ch in password):
        return False, "the password contains no digit"
    return True, "ok"

for p in ["", "abc", "abcdefgh", "abcdefg1"]:
    valid, reason = validate_password(p)
    print(f"{p!r:<12} {valid!s:<5} {reason}")
# → ''           False the password is empty
# → 'abc'        False the password has fewer than 8 characters
# → 'abcdefgh'   False the password contains no digit
# → 'abcdefg1'   True  ok
```

Every early `return` removes a level of indentation. Compared with a "pyramid" of nested `if`s, the code reads from top to bottom, like a list of rules. Exactly like the decision tables in QA Manual.

### 1.6 Scope: where a variable "lives"

A variable created **inside** a function is **local**: it exists only for the duration of the call. Python looks for a name in four places, in order: **L**ocal, **E**nclosing (the containing function), **G**lobal (the module), **B**uilt-in (`len`, `print`...). The rule is called **LEGB**.

```python
ENV = "staging"                        # global

def base_url():
    prefix = "https://"                # local
    return f"{prefix}{ENV}.qualiadept.eu"

print(base_url())                      # → https://staging.qualiadept.eu
try:
    print(prefix)
except NameError as e:
    print("NameError:", e)             # → NameError: name 'prefix' is not defined
```

![Fig. 4 — The LEGB rule: where Python looks for a name](/images/sessions/python-for-testing/py_s3_en/fig04_scope_legb.png)
<span class="image-caption">**Fig. 4** — The LEGB rule: where Python looks for a name:</span>

- **Local**: the variables created in the current function. They disappear at the end of the call.
- **Enclosing**: the variables of the "parent" function, if the function is defined inside another function.
- **Global**: the variables at file (module) level, for example configuration constants.
- **Built-in**: the names provided by Python (`len`, `print`, `sorted`).
- **For the tester**: a function that reads or, worse, **modifies** global variables behaves differently depending on the order in which tests run. Pass data as parameters and return results: "pure" functions are the easiest to test.

::: tip 💡 QualiAdept Analogy: "The recipe in the chef's notebook"
A function is a recipe. The parameters are the ingredients you bring each time (flour, eggs), the default values are what the recipe assumes unless you say otherwise ("a pinch of salt"), and `return` is the cake you take out of the oven. A good chef does not rewrite the recipe for every cake and does not take ingredients "from the neighbour's table" (global variables). And if the recipe says "use the bowl on the shelf" (the mutable default argument), every chef ends up mixing in the same bowl.
:::


### 1.7 Type hints: clear contracts between test steps

Python is a dynamically typed language (Session 1), but type annotations bring three big advantages to an automation project:

1. **Autocompletion in the IDE**: when you type `user.`, the editor knows which methods and keys exist.
2. **Static validation** with `mypy` or the IDE's checker: type errors are caught **before** the test runs in the pipeline.
3. **Clarity**: colleagues immediately understand what a utility function takes and returns.

```python
def parse_http_codes(raw_codes: list[int | str]) -> dict[str, int]:
    """Turns a mixed list of HTTP codes into a statistical report."""
    summary = {"success": 0, "client_error": 0, "server_error": 0}
    for item in raw_codes:
        code = int(item)
        if 200 <= code < 300:
            summary["success"] += 1
        elif 400 <= code < 500:
            summary["client_error"] += 1
        elif code >= 500:
            summary["server_error"] += 1
    return summary

print(parse_http_codes([200, "201", 404, "503", 500]))
# → {'success': 2, 'client_error': 1, 'server_error': 2}

# Python does NOT check types at runtime: the annotation is only a promise.
# A tuple instead of a list works without any error:
print(parse_http_codes(("200", 500)))
# → {'success': 1, 'client_error': 0, 'server_error': 1}

# The annotations can be read from code (that is how the IDE and mypy use them)
from typing import get_type_hints
print(get_type_hints(parse_http_codes)["return"])   # → dict[str, int]
```

> 💡 Did you know? The modern syntax `list[int]`, `dict[str, int]` and `int | str` works out of the box from Python 3.10. In older code you will meet the same ideas written with the `typing` module: `List[int]`, `Dict[str, int]`, `Union[int, str]` and `Optional[str]` (that is, `str | None`). They mean exactly the same thing; the new form is just shorter.

#### 🧪 Reflection Exercise

Choose three steps you often repeat in manual testing (for example: logging in, creating an employee in OrangeHRM, searching for an order). For each one, write **only the signature** of a Python function: the name, the parameters with types and default values, and the return type. Which parameters did you make mandatory, and why? Which parameters did you put after `*`, so that they can only be used by name?

### ⚡ Hands-On Mini-Lab: API URL Builder with `**kwargs`

<PythonCompiler
  challenge-id="py-s3-q1"
  title="Mini-Lab: API URL Builder with **kwargs"
  description="Write build_api_url(base_url, **params) that appends query parameters sorted alphabetically by key. If no params are passed, return base_url unchanged."
  :initial-code="quick1Initial"
  :test-cases="quick1TestCases"
  :solution="quick1Solution"
  hint="If params is empty return base_url; otherwise &quot;&&quot;.join(f&quot;{k}={params[k]}&quot; for k in sorted(params))."
/>

---

## Chapter 2: Robustness & Defensive Error Handling 🛡️

::: info 🧠 Perspective
In the real world of testing, environments go down, servers lag, database connections time out and web pages load their components asynchronously. A naive script that crashes uncontrollably at the first problem produces *flaky* tests and erodes the team's trust in automation. A script that, on the contrary, "swallows" every error reports green when the application is broken, which is even worse. A mature automation engineer knows how to tell the difference: which errors to handle (an unstable network), which errors to let through (a real defect) and how to release resources whatever happened. In QA Manual, Session 1, we learned the **error → defect → failure** chain; here we learn how code "sees" it.
:::


### 2.1 How to read a traceback

When an exception is not handled, Python stops the program and prints a **traceback**: the list of calls, from the oldest to the most recent, and, on the **last line**, the error type and message. Beginners read from top to bottom and get lost. Professionals read **from the bottom up**.

```text
Traceback (most recent call last):
  File "tests/test_orders.py", line 14, in test_order_total
    total = get_order_total(response)
  File "src/qa_utils/orders.py", line 6, in get_order_total
    return float(response["data"]["total"])
KeyError: 'total'
```

- **The last line** says *what* happened: the `"total"` key is missing.
- **The line above** says *where*: in `orders.py`, line 6.
- **The lines at the top** say *how* we got there: the test `test_order_total` called the function.
- **For the tester**: a `KeyError` in test code is not (yet) an application defect. It may be a changed API contract, a mistake in the test, or a server error response read as a success response. The traceback tells you where to start the investigation.

### 2.2 Python's exception hierarchy

All errors in Python are classes derived from `BaseException`. In everyday code we catch the subclasses of `Exception`.

```python
for exc in (KeyError, IndexError, ValueError, FileNotFoundError, TimeoutError, AssertionError):
    parents = exc.mro()[1:-1]          # the chain of parent classes, without `object`
    print(f"{exc.__name__:<18} ->", " -> ".join(c.__name__ for c in parents))
# → KeyError           -> LookupError -> Exception -> BaseException
# → IndexError         -> LookupError -> Exception -> BaseException
# → ValueError         -> Exception -> BaseException
# → FileNotFoundError  -> OSError -> Exception -> BaseException
# → TimeoutError       -> OSError -> Exception -> BaseException
# → AssertionError     -> Exception -> BaseException
```

![Fig. 5 — The exception hierarchy a tester meets most often](/images/sessions/python-for-testing/py_s3_en/fig05_exception_hierarchy.png)
<span class="image-caption">**Fig. 5** — The exception hierarchy a tester meets most often:</span>

- **`BaseException`** is the root. Below it sit `KeyboardInterrupt` (Ctrl+C) and `SystemExit` too, which you **never** want to catch.
- **`Exception`** is the base of "ordinary" errors, the ones we handle in code.
- **`LookupError`** groups `KeyError` (missing key) and `IndexError` (index outside the list): a single `except LookupError` catches both.
- **`OSError`** groups system errors: `FileNotFoundError`, `PermissionError`, `TimeoutError`, `ConnectionError`.
- **`AssertionError`** is "a test failure". If an `except Exception` swallows it, the test can never fail.

#### ⚠️ The golden rule: never a bare `except:`

Never write a bare `except:` without specifying the error type, and never use `except Exception: pass` to "hide" the problem. A bare `except:` also catches `KeyboardInterrupt` (you can no longer stop the script with Ctrl+C) and even `AssertionError`, so the tests keep running and report **false green**, hiding serious bugs.

```python
def check_total(response):
    try:
        assert response["total"] > 0, "the total must be positive"
        return "PASS"
    except:                      # ❌ catches ANYTHING, including the failed assertion
        return "PASS"            #    (this is what code generated "so it doesn't crash" looks like)

print(check_total({"total": -50}))      # → PASS
print(check_total({}))                  # → PASS
```

A negative total and a response without a total both pass. The test no longer tests anything.

### 2.3 The full structure: `try`, `except`, `else`, `finally`

Python offers a four-part structure for handling flows safely:

```python
class FakeApiClient:
    """A simulated client: returns responses prepared in advance, without a network."""
    def __init__(self, responses):
        self.responses = responses
    def get_user(self, user_id):
        return self.responses[user_id]

def fetch_user_balance_safe(api_client, user_id: int) -> float:
    try:
        response = api_client.get_user(user_id)            # 1. the risky block
        balance = float(response["account"]["balance"])
    except KeyError as err:                                # 2. a field missing from the JSON
        print(f"[API SCHEMA ERROR] The field {err} is missing from the response!")
        raise
    except ValueError as err:                              # 3. a failed conversion
        print(f"[FORMAT ERROR] The balance cannot be converted to a number: {err}")
        return 0.0
    else:                                                  # 4. ONLY if no exception occurred
        print(f"[SUCCESS] The balance of user {user_id} was validated: {balance} RON")
        return balance
    finally:                                               # 5. ALWAYS
        print(f"[CLEANUP] The query for user #{user_id} was closed.")

client = FakeApiClient({
    1: {"account": {"balance": "1250.50"}},
    2: {"account": {"balance": "N/A"}},
    3: {"account": {}},
})
print(fetch_user_balance_safe(client, 1))
# → [SUCCESS] The balance of user 1 was validated: 1250.5 RON
# → [CLEANUP] The query for user #1 was closed.
# → 1250.5
print(fetch_user_balance_safe(client, 2))
# → [FORMAT ERROR] The balance cannot be converted to a number: could not convert string to float: 'N/A'
# → [CLEANUP] The query for user #2 was closed.
# → 0.0
try:
    fetch_user_balance_safe(client, 3)
except KeyError:
    print("The test fails, and the cause is clear in the log.")
# → [API SCHEMA ERROR] The field 'balance' is missing from the response!
# → [CLEANUP] The query for user #3 was closed.
# → The test fails, and the cause is clear in the log.
```

![Fig. 6 — The paths through try / except / else / finally](/images/sessions/python-for-testing/py_s3_en/fig06_try_flow.png)
<span class="image-caption">**Fig. 6** — The paths through try / except / else / finally:</span>

- **The green path** (no exception): `try` → `else` → `finally`. The value from `else` is returned.
- **The orange path** (handled exception): `try` stops at the line that failed → the matching `except` → `finally`.
- **The red path** (exception re-raised with `raise`): `except` writes to the log, then the exception "climbs" further, and `finally` runs **before** it leaves the function.
- **`finally`** runs on every path, even after a `return`. It is the place for *teardown*: closing the connection, deleting the test data, saving a screenshot.
- **Why `else`?** The code in `else` is not protected by `except`. If you put it in `try`, an error raised there could be caught by mistake by an `except` written for something else.

::: tip 💡 QualiAdept Analogy: "The fuses in the electrical panel"
An electrical panel has one breaker per circuit: kitchen, bedroom, office. When a faulty appliance causes a short circuit in the kitchen, **only** the kitchen breaker trips; the rest of the house still has power, and you know exactly where to look for the problem. A specific `except` is such a breaker. A bare `except:` is like replacing every breaker with a thick wire: nothing ever trips again, until the day the wiring catches fire.
:::


![Photo 1 — An open electrical panel, with a breaker for each circuit](/images/sessions/python-for-testing/photos/py_s3_breaker.jpg)
<span class="image-caption">**Photo 1** — An open electrical panel, with a breaker for each circuit. Each breaker isolates a problem in a single place, exactly like an `except` that catches a single type of error. Source: BrokenSphere, Wikimedia Commons, licence CC BY-SA 3.0.</span>

### 2.4 `raise`: signal the problem yourself, with a good message

`raise` throws an exception. In test code you use it to stop execution **with a message that explains** which condition was broken. And `raise ... from err` keeps the original exception as the "cause", so that the traceback shows both levels, linked by the message *"The above exception was the direct cause of the following exception"*.

```python
import traceback

def parse_quantity(raw: str) -> int:
    try:
        value = int(raw)
    except ValueError as err:
        raise ValueError(f"The cart quantity {raw!r} is not a whole number") from err
    if value <= 0:
        raise ValueError(f"The quantity must be positive, not {value}")
    return value

print(parse_quantity("3"))          # → 3
for raw in ["0", "two"]:
    try:
        parse_quantity(raw)
    except ValueError as e:
        tb = "".join(traceback.format_exception(e))
        print("ValueError:", e)
        print("   the traceback keeps the original cause:", "direct cause" in tb)
# → ValueError: The quantity must be positive, not 0
# →    the traceback keeps the original cause: False
# → ValueError: The cart quantity 'two' is not a whole number
# →    the traceback keeps the original cause: True
```

> 💡 Did you know? Python encourages the **EAFP** style ("Easier to Ask for Forgiveness than Permission"): you try the operation and handle the exception, instead of checking every condition in advance (**LBYL**, "Look Before You Leap"). For example, `try: int(text) except ValueError:` instead of `if text.isdigit():`. Both styles are correct; EAFP automatically covers the cases you did not think of (a minus sign, spaces, Unicode digits).

### 2.5 Custom exceptions for the test framework

When a precondition fails, a generic `ValueError` does not give enough context in CI reports. The difference between "**the application has a defect**" and "**the test environment is down**" matters enormously: in the first case you open a bug, in the second you notify the infrastructure team and retry. You can create your own exception classes, organised in a hierarchy:

```python
class AutomationFrameworkError(Exception):
    """The base of all errors in the test framework."""

class TestDataCorruptedError(AutomationFrameworkError):
    """The test data read from a file or from the database is invalid."""

class EnvironmentUnavailableError(AutomationFrameworkError):
    """The test environment is not responding (502/503/504): not an application defect."""

def verify_test_environment(status_code: int) -> None:
    if status_code in (502, 503, 504):
        raise EnvironmentUnavailableError(
            f"The UAT environment is unavailable (HTTP {status_code}). The run was stopped."
        )

for code in (200, 503):
    try:
        verify_test_environment(code)
        print(code, "-> environment available")
    except EnvironmentUnavailableError as e:
        print(code, "->", type(e).__name__, "-", e)
    except AutomationFrameworkError:
        print(code, "-> another framework problem")
# → 200 -> environment available
# → 503 -> EnvironmentUnavailableError - The UAT environment is unavailable (HTTP 503). The run was stopped.

print(issubclass(EnvironmentUnavailableError, AutomationFrameworkError))   # → True
```

![Fig. 7 — An exception hierarchy that separates defects from infrastructure problems](/images/sessions/python-for-testing/py_s3_en/fig07_custom_exceptions.png)
<span class="image-caption">**Fig. 7** — An exception hierarchy that separates defects from infrastructure problems:</span>

- **`AutomationFrameworkError`** is the base: a single `except` catches it, together with all its subclasses.
- **`EnvironmentUnavailableError`** means "not the application's fault". In CI, the test can be marked as *blocked* rather than failed, and the infrastructure team gets the alert.
- **`TestDataCorruptedError`** means "the test data is wrong". The test must not run on it.
- **`AssertionError`** stays reserved for **real defects** of the application: a result different from the expected one.
- **For the tester**: in the run report you immediately see how many failures are bugs and how many are infrastructure noise. Exactly the distinction between "failure" and "environment incident" from QA Manual.

![Photo 2 — Barbara Liskov, professor at MIT, in 2010](/images/sessions/python-for-testing/photos/py_s3_liskov.jpg)
<span class="image-caption">**Photo 2** — Barbara Liskov, professor at MIT, in 2010. The CLU language, created by her team in the 1970s, was among the first to treat exceptions as a natural part of the language, with explicit signalling and handling, ideas later inherited by languages such as Python, Java and C#. Liskov received the Turing Award in 2008. Source: Kenneth C. Zirkel, Wikimedia Commons, licence CC BY-SA 3.0.</span>

### 2.6 Retries with a limit: we handle instability, not defects

An unstable network can produce a transient error: a `TimeoutError` or a `ConnectionError` that disappears on the second try. For these, a **time-boxed retry** is legitimate. For an `AssertionError` or a `KeyError`, retrying only hides the problem.

```python
def call_with_retry(action, max_attempts: int = 3, retry_on=(TimeoutError, ConnectionError)):
    """Runs action(); retries ONLY on transient errors, at most max_attempts times."""
    for attempt in range(1, max_attempts + 1):
        try:
            return action()
        except retry_on as err:
            print(f"Attempt {attempt}/{max_attempts} failed: {type(err).__name__}")
            if attempt == max_attempts:
                raise
            # in a real test: time.sleep(0.5 * 2 ** (attempt - 1))   (exponential backoff)

responses = iter([TimeoutError("timeout"), ConnectionError("reset"), {"status": 200}])
def unstable_call():
    r = next(responses)
    if isinstance(r, Exception):
        raise r
    return r

print(call_with_retry(unstable_call))
# → Attempt 1/3 failed: TimeoutError
# → Attempt 2/3 failed: ConnectionError
# → {'status': 200}

def call_with_defect():
    raise KeyError("total")          # a real defect: not retried
try:
    call_with_retry(call_with_defect)
except KeyError as e:
    print("The defect surfaced immediately:", e)   # → The defect surfaced immediately: 'total'
```

![Fig. 8 — Retry with a limit and exponential backoff](/images/sessions/python-for-testing/py_s3_en/fig08_retry_backoff.png)
<span class="image-caption">**Fig. 8** — Retry with a limit and exponential backoff:</span>

- **Only transient errors** (`TimeoutError`, `ConnectionError`, a 503) enter the retry loop.
- **The pause grows** with every attempt (0.5 s, 1 s, 2 s...), so an overloaded server has time to recover.
- **After the last attempt**, the error is re-raised with `raise`, so the test fails with the real cause.
- **Any other error** (`KeyError`, `AssertionError`) goes straight through, without a retry: it is a defect, not instability.
- **For the tester**: record in the report how many retries were needed. A test that always passes "only on the third try" signals a performance or stability problem that deserves its own bug.

### 2.7 `assert` vs. `raise`: when to use each

| Situation | Use | Why |
|---|---|---|
| You check the application's **result** in a test | `assert actual == expected, "message"` | it is a test case; pytest reports the difference nicely |
| You validate the **input** of a utility function | `raise ValueError(...)` / `TypeError(...)` | `assert` can be disabled with `python -O`; validation must always run |
| A broken environment precondition | `raise EnvironmentUnavailableError(...)` | separates the environment incident from a defect |
| Invalid test data | `raise TestDataCorruptedError(...)` | the test must not run on wrong data |
| A transient network error | `try/except` + time-boxed retry | instability is not a functional defect |

#### 🕵️ The Tester's Eye: error messages are for the person on call at 3 a.m.

A pipeline fails at night, and the colleague on call sees only the last line of the log. An `AssertionError` without a message tells them nothing. `AssertionError: Order ORD-1042 has status 'PENDING' after 30 s; expected 'PAID' (environment: UAT, user: qa_buyer_7)` tells them what, where, with which data and on which environment. Every `assert` and every `raise` in your code needs a message that answers the basic questions of a defect report from QA Manual, Session 4.

#### 🧪 Reflection Exercise

Think about the last three tests that failed in your project (or in the QA Manual exercises). For each one, decide: was it an application **defect**, an **environment problem** or **wrong test data**? Which custom exception would you have used for each case, so that the report shows the difference without any manual investigation?

### ⚡ Hands-On Mini-Lab: Defensive HTTP Status Parsing (`try / except`)

<PythonCompiler
  challenge-id="py-s3-q2"
  title="Mini-Lab: Defensive HTTP Status Parsing"
  description="Convert raw_status to int. If the value is malformed (e.g., &quot;TIMEOUT&quot; or None), catch ValueError/TypeError and return -1."
  :initial-code="quick2Initial"
  :test-cases="quick2TestCases"
  :solution="quick2Solution"
  hint="Use try: return int(raw_status) / except (ValueError, TypeError): return -1."
/>

---

## Chapter 3: Working with Files & External Data (File I/O) 📂

::: info 🧠 Perspective
Data-Driven Testing is the cornerstone of scalable automation. Instead of writing 50 almost identical tests for 50 data combinations, you write **a single** test that reads the combinations from an external file (JSON, CSV) and checks the application for each one. The benefit is not only technical: a CSV file can be filled in by a QA Manual colleague or a business analyst, without touching the code. In Session 2 we prepared the data in lists and dictionaries; now we learn to read it from disk and write the results back, safely.
:::


### 3.1 The `with open(...)` context manager

When you work with files, never call `f = open(...)` followed by a manual `f.close()`. If an assertion raises an error before `close()`, the file stays open, and on Windows it even stays **locked**: the next test can no longer delete or rewrite it. Always use `with open(...) as f:`. The `with` block closes the file automatically, **whatever happens**, even if an exception occurs.

```python
import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as tmp:          # a temporary folder, deleted automatically at the end
    log_file = Path(tmp) / "run.log"

    with open(log_file, mode="w", encoding="utf-8") as f:     # "w" = write (overwrites)
        for line in ["PASS test_login", "FAIL test_checkout"]:
            f.write(f"{line}\n")

    with open(log_file, mode="a", encoding="utf-8") as f:     # "a" = append at the end
        f.write("[AUDIT] run finished\n")

    with open(log_file, encoding="utf-8") as f:               # default "r" = read
        for number, line in enumerate(f, start=1):
            print(number, line.rstrip("\n"))
    print("The file is closed:", f.closed)
# → 1 PASS test_login
# → 2 FAIL test_checkout
# → 3 [AUDIT] run finished
# → The file is closed: True
```

| Mode | What it does | If the file does not exist | If the file exists |
|---|---|---|---|
| `"r"` (default) | read | `FileNotFoundError` | reads from the start |
| `"w"` | write | creates it | **empties it** and writes from scratch |
| `"a"` | append | creates it | writes at the end, keeps the content |
| `"x"` | exclusive create | creates it | `FileExistsError` (protection against overwriting) |
| `"rb"` / `"wb"` | binary read / write | as above | for images, PDFs, archives |

![Fig. 9 — What the with block guarantees: the file is closed on every path](/images/sessions/python-for-testing/py_s3_en/fig09_with_context_manager.png)
<span class="image-caption">**Fig. 9** — What the with block guarantees: the file is closed on every path:</span>

- **Entering `with`** opens the file and binds it to the name `f`.
- **The body of the block** reads or writes. If all goes well, the file is closed on exit.
- **If an exception occurs** in the body, Python closes the file **before** the exception moves on, exactly like an automatically written `finally`.
- **Without `with`**, the exception "jumps" over `close()`, and the file stays open (and locked on Windows) until the process ends.
- **The same pattern** appears with database connections, HTTP sessions (`requests.Session`) and browser drivers: any resource that must be released.

### 3.2 Character encoding: why `encoding="utf-8"` is not optional

In IT Masterclass, Session 3, and in Session 1 of this course we saw that text is stored as bytes according to an **encoding**. On Windows, if you do not specify `encoding`, Python has historically used the system's regional encoding (for example `cp1252`), not UTF-8. A Romanian name such as "Ștefan" or "Timișoara" can then cause an error or, worse, text silently corrupted.

```python
name = "Ștefan from Timișoara"

# 1. cp1252 (the old Western Windows encoding) has no letter Ș
try:
    name.encode("cp1252")
except UnicodeEncodeError as e:
    print("UnicodeEncodeError:", e.reason)     # → UnicodeEncodeError: character maps to <undefined>

# 2. UTF-8 bytes read wrongly as cp1252: "mojibake"
raw_bytes = name.encode("utf-8")
print(raw_bytes.decode("cp1252", errors="replace"))   # → È˜tefan from TimiÈ™oara

# 3. The correct version: the same encoding for writing and reading
print(raw_bytes.decode("utf-8"))                      # → Ștefan from Timișoara
```

#### 🕵️ The Tester's Eye: "works on my machine" and diacritics

A test that reads a JSON file with Romanian names passes on your macOS laptop (where UTF-8 is the default) and fails on the Windows CI agent with `UnicodeDecodeError`. Or, worse, it does not fail, but compares "È˜tefan" with "Ștefan" and reports a false defect. The rule is simple: **every** `open()` on a text file gets `encoding="utf-8"`. It is the first thing you check in a code review.

### 3.3 JSON files: the `json` module

JSON is the common language of modern APIs. The `json` module in the standard library has four essential functions:

| Function | Direction | Source / Destination |
|---|---|---|
| `json.loads(text)` | JSON text → Python object | a response received from the server, a string from the console |
| `json.load(f)` | file → Python object | a `.json` file opened with `open()` |
| `json.dumps(obj)` | Python object → JSON text | a payload to send, text to display |
| `json.dump(obj, f)` | Python object → file | saving test data or results |

A memory aid: the functions ending in **s** (`loads`, `dumps`) work with a **string**.

```python
import json, tempfile
from pathlib import Path

# 1. json.loads(): parsing a response received from the server
raw = '{"status": 200, "user": {"id": 101, "email": "alex@qa.ro", "active": true, "phone": null}}'
data = json.loads(raw)
print(data["user"]["email"], data["user"]["active"], data["user"]["phone"])   # → alex@qa.ro True None

# 2. json.dumps(): serialising a payload, with or without escaping diacritics
payload = {"name": "Maria Pop", "city": "Brașov", "roles": ["tester"]}
print(json.dumps(payload))
# → {"name": "Maria Pop", "city": "Bra\u0219ov", "roles": ["tester"]}
print(json.dumps(payload, ensure_ascii=False))
# → {"name": "Maria Pop", "city": "Brașov", "roles": ["tester"]}

# 3. json.dump() and json.load(): saving and loading test data
with tempfile.TemporaryDirectory() as tmp:
    path = Path(tmp) / "test_credentials.json"
    with open(path, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)
    with open(path, encoding="utf-8") as f:
        loaded = json.load(f)
assert loaded == payload
print("The data was saved and reloaded identically")   # → The data was saved and reloaded identically
```

![Fig. 10 — The four json functions and the JSON ↔ Python type mapping](/images/sessions/python-for-testing/py_s3_en/fig10_json_functions.png)
<span class="image-caption">**Fig. 10** — The four json functions and the JSON ↔ Python type mapping:</span>

- **`loads` / `dumps`** work with text; **`load` / `dump`** work directly with an open file.
- **JSON object `{}`** ↔ `dict`; **array `[]`** ↔ `list`; **string** ↔ `str`; **number** ↔ `int` or `float`.
- **`true` / `false`** in JSON become `True` / `False`, and **`null`** becomes `None`.
- **The tuple trap**: a tuple saved with `json.dump` comes back as a **list** when read (JSON has no tuples), so `assert loaded == original` can fail even though the data is fine.
- **`ensure_ascii=False`** keeps diacritics readable in the file; `indent=2` makes it easy to read in a code review.

When the text is not valid JSON, `json.loads` raises `json.JSONDecodeError`, which also says **where** it found the problem. It is a subclass of `ValueError`, so an `except ValueError` catches it too.

```python
import json

broken_response = '{\n  "id": 7,\n  "email": "ana@qa.ro",\n}'      # an extra comma before }
try:
    json.loads(broken_response)
except json.JSONDecodeError as e:
    print(f"Invalid JSON at line {e.lineno}, column {e.colno}: {e.msg}")
# → Invalid JSON at line 4, column 1: Expecting property name enclosed in double quotes
print(issubclass(json.JSONDecodeError, ValueError))      # → True
```

### 3.4 CSV files: `csv.DictReader` and `csv.DictWriter`

For large tables of test data (users, postcodes, products), CSV files are very popular because anyone on the team can edit them in Excel or Google Sheets. `csv.DictReader` turns each row into a dictionary keyed by the header.

```python
import csv, tempfile
from pathlib import Path

content = """username,password,expected_status
admin_qa,Pass123!,200
standard_user,User987!,200
blocked_user,WrongPass,401
"""

with tempfile.TemporaryDirectory() as tmp:
    path = Path(tmp) / "users_test_data.csv"
    path.write_text(content, encoding="utf-8")

    with open(path, newline="", encoding="utf-8") as f:
        cases = list(csv.DictReader(f))

print(cases[0])
# → {'username': 'admin_qa', 'password': 'Pass123!', 'expected_status': '200'}
print(type(cases[0]["expected_status"]).__name__)    # → str
print(cases[0]["expected_status"] == 200)            # → False
print(int(cases[0]["expected_status"]) == 200)       # → True
```

Look at the lines in the middle: **every value read from a CSV is text**. `"200" == 200` is `False` (Session 1), so an assertion that compares the HTTP status directly with the CSV value always fails. Type conversion is your responsibility. The `newline=""` parameter is recommended by the official documentation so that the `csv` module handles line endings itself (otherwise, on Windows, extra blank rows can appear when writing).

![Fig. 11 — csv.DictReader: every row becomes a dict, and every value is text](/images/sessions/python-for-testing/py_s3_en/fig11_csv_dictreader.png)
<span class="image-caption">**Fig. 11** — csv.DictReader: every row becomes a dict, and every value is text:</span>

- **The first row** of the file becomes the list of keys (the header).
- **Every following row** becomes a dictionary: `{"username": "admin_qa", ...}`.
- **All values are `str`**, including `"200"` and `"true"`. Conversion (`int()`, comparison with `"true"`) is explicit.
- **A row with fewer columns** gets `None` for the missing columns; an empty cell becomes `""`.
- **For the tester**: validate the data file **before** the run (complete header, convertible types), otherwise 50 tests fail with the same data error and the report looks like an application disaster.

Writing results back to a CSV, for example as a report for the test manager, is done with `csv.DictWriter`:

```python
import csv, io

results = [
    {"test": "test_login", "status": "PASS", "duration_ms": 412},
    {"test": "test_checkout", "status": "FAIL", "duration_ms": 1830},
]
buffer = io.StringIO()                     # an in-memory "file", so we can see the result
writer = csv.DictWriter(buffer, fieldnames=["test", "status", "duration_ms"], lineterminator="\n")
writer.writeheader()
writer.writerows(results)
print(buffer.getvalue(), end="")
# → test,status,duration_ms
# → test_login,PASS,412
# → test_checkout,FAIL,1830
```

### 3.5 Modern paths with `pathlib.Path` (cross-platform)

One of the most common headaches in QA teams appears when a script written on Windows (`C:\tests\data\file.json`) runs in the Linux container of GitHub Actions (`/tests/data/file.json`) and fails with `FileNotFoundError`. The standard `pathlib` library solves the problem with path objects, composed with the `/` operator:

```python
from pathlib import Path

DATA_DIR = Path("tests") / "data"
DATA_FILE = DATA_DIR / "users.json"

print(DATA_FILE.as_posix())          # → tests/data/users.json
print(DATA_FILE.name)                # → users.json
print(DATA_FILE.stem, DATA_FILE.suffix)   # → users .json
print(DATA_FILE.parent.as_posix())   # → tests/data
print(DATA_FILE.with_suffix(".csv").name)   # → users.csv
```

![Fig. 12 — Anatomy of a pathlib path and why the / operator is portable](/images/sessions/python-for-testing/py_s3_en/fig12_pathlib.png)
<span class="image-caption">**Fig. 12** — Anatomy of a pathlib path and why the / operator is portable:</span>

- **`Path("tests") / "data" / "users.json"`** builds the path with the right separator for the system it runs on (`\` on Windows, `/` on Linux and macOS).
- **`.name`, `.stem`, `.suffix`, `.parent`** extract the components without `split()` on text.
- **`.exists()`, `.is_file()`, `.glob("*.json")`** check and search for files.
- **`.read_text(encoding="utf-8")` and `.write_text(...)`** read or write a small file in a single line.
- **The project anchor**: in a `.py` file, `Path(__file__).resolve().parent` is the folder of the current file, whichever directory you run the tests from.

The last point is essential. **Relative** paths (`Path("tests/data")`) are computed from the directory you run the command in, not from the test file. If you run `pytest` from another folder, the path is no longer right. In a real test file you write:

```python
from pathlib import Path

# In a .py file, __file__ is the path of the current file.
# In the in-browser compiler or the console it does not exist, so we have a fallback.
BASE_DIR = Path(__file__).resolve().parent if "__file__" in globals() else Path.cwd()
DATA_FILE = BASE_DIR / "data" / "user_data.json"

print(BASE_DIR.is_dir())             # → True
print(DATA_FILE.name)                # → user_data.json
```

::: tip 💡 QualiAdept Analogy: "A postal address vs. 'the third house after the bakery'"
Describing a path as `"C:\\Users\\Ana\\Desktop\\data.json"` is like telling the courier "the third house after the bakery next to me". It only works if they start from your place. `Path(__file__).parent / "data"` is a complete address, with street and number, relative to the project: any courier (any computer, any CI server) reaches the same door.
:::


### 3.6 Temporary files in tests

You may have noticed that the examples above use `tempfile.TemporaryDirectory()`. A test that writes files into the project folder leaves "rubbish" behind and can interfere with other tests running in parallel. A temporary folder is created clean for every test and **deleted automatically** when you leave the `with` block, even if the test failed.

```python
import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as tmp:
    report = Path(tmp) / "report.txt"
    report.write_text("3 PASS, 1 FAIL\n", encoding="utf-8")
    print(report.exists(), report.read_text(encoding="utf-8").strip())   # → True 3 PASS, 1 FAIL
print(report.exists())                                                   # → False
```

In Session 6 we will see that pytest offers exactly this mechanism, ready-made, through the `tmp_path` fixture.

### ⚡ Hands-On Mini-Lab: JSON Contract Validation (`json.loads`)

<PythonCompiler
  challenge-id="py-s3-q3"
  title="Mini-Lab: Validating Required JSON Fields"
  description="Parse json_str with json.loads() and return a sorted list of keys from required_keys that are missing from the JSON object."
  :initial-code="quick3Initial"
  :test-cases="quick3TestCases"
  :solution="quick3Solution"
  hint="data = json.loads(json_str); return sorted([k for k in required_keys if k not in data])"
/>

---

## Chapter 4: The QualiAdept Decision Matrix 🧭

::: info 🧠 Perspective
As in Session 2, the matrix below is not a list of rules to memorise but a tool for quick decisions. When you write a new utility function for the framework, look at your scenario and choose the right approach the first time, instead of discovering it after three flaky tests.
:::


| QA scenario | Recommended approach | Why? |
|---|---|---|
| API payloads with optional fields | a function with `**kwargs` or parameters defaulting to `None` | each test overrides only the relevant fields |
| A function with many boolean parameters | *keyword-only* parameters (after `*`) | calls become self-documenting |
| A collection as a default value | `param=None`, then `if param is None: param = []` | avoids the trap of an object shared between calls |
| Unstable server (random timeouts) | `try/except (TimeoutError, ConnectionError)` + time-boxed retry | prevents false failures caused by the network |
| Test environment down (502/503/504) | custom exception `EnvironmentUnavailableError` | separates the environment incident from a real defect |
| Validating the input of a utility function | `raise ValueError` / `TypeError` with a clear message | always runs, unlike `assert` |
| Tabular test data, edited by colleagues | `csv.DictReader` + explicit type conversion | easy to edit in Excel; types stay under control |
| Hierarchical data (API contracts) | `.json` files with `json.load()` | preserves structure, numbers and booleans |
| Locating data files in CI | `Path(__file__).resolve().parent / "data"` | works regardless of the current directory and system |
| Files created by a test | `tempfile.TemporaryDirectory()` (pytest: `tmp_path`) | automatic clean-up, no interference between tests |

![Photo 3 — Artist's concept of a Mars Exploration Rover on the surface of Mars](/images/sessions/python-for-testing/photos/py_s3_mer_rover.jpg)
<span class="image-caption">**Photo 3** — Artist's concept of a Mars Exploration Rover on the surface of Mars. The twin rovers Spirit and Opportunity landed in January 2004. In the Bonus Chapter we will see how too many forgotten files in Spirit's memory almost ended the mission after only 18 days. Source: NASA/JPL/Cornell University, Maas Digital LLC, Wikimedia Commons, public domain.</span>

## Chapter 5: 🛡️ The Tester's Eye & AI Guardrails

::: info 🧠 Perspective
AI assistants often produce "shallow" code when asked for a test utility function: it looks professional, runs on the example from the request and gives way at the first real case. In Session 1 we learned to be an "AI Supervisor", and in Session 2 we saw the collection traps. Here are the traps specific to functions, exceptions and files.
:::


### 5.1 Trap no. 1: `except Exception: pass`

The most destructive anti-pattern in QA. If the API returns an error or the file is missing, the function silently carries on, and the test validates null or non-existent data. We saw in Chapter 2 how a bare `except:` turns a negative total into a "PASS". The AI-generated version usually looks like this:

```python
import json

def load_config_ai(text):
    try:
        return json.loads(text)
    except Exception:
        pass                         # ❌ the error disappears, the function returns None

def load_config_safe(text):
    try:
        return json.loads(text)
    except json.JSONDecodeError as err:
        raise ValueError(f"The configuration is not valid JSON: {err.msg} (line {err.lineno})") from err

print(load_config_ai("{timeout: 5}"))          # → None
try:
    load_config_safe("{timeout: 5}")
except ValueError as e:
    print(e)    # → The configuration is not valid JSON: Expecting property name enclosed in double quotes (line 1)
```

With the first version, the test receives `None`, and the next line (`config["timeout"]`) fails with a `TypeError` that has no apparent link to the cause. With the second, the message says exactly what is wrong and where.

### 5.2 Trap no. 2: ignoring the encoding (`encoding="utf-8"`)

On Windows, without `encoding`, Python can use the system's regional encoding. AI almost always leaves the parameter out, because the examples it learned from ran on Linux. The result: `UnicodeDecodeError` on the CI agent, or diacritics silently corrupted (Chapter 3.2).

### 5.3 Trap no. 3: "hard-coded" absolute paths

AI often generates `open("C:/Users/tester/Documents/data.json")`. The code does not work on colleagues' computers or on any cloud agent.

```python
from pathlib import Path

ai_path = Path("C:/Users/tester/Documents/data.json")
print(ai_path.exists())                      # → False
good_path = Path("data") / "data.json"        # relative to the project (anchored with __file__ in the real file)
print(good_path.as_posix())                  # → data/data.json
```

### 5.4 Trap no. 4: files opened without `with`

`f = open(...)` without `with` leaves the file open if an exception occurs before `close()`. On Windows, open files are locked, and cleaning the temporary folder at the end of the run fails.

### 5.5 Trap no. 5: the mutable default argument

`def add_step(step, steps=[])` appears surprisingly often in generated code. The first test passes; the second "inherits" the steps of the first (Chapter 1.3).

### 5.6 The code review checklist

#### 🕵️ The Tester's Eye: the checklist for functions, exceptions and files

Before you include a function in the automation suite, check:

- [ ] Does it have parameters with mutable default values (`[]` or `{}`)? If so, refactor with `None`.
- [ ] Does it have type annotations for the parameters and the return value?
- [ ] Does it return values (rather than just printing them)?
- [ ] Are the caught exceptions **specific** (`KeyError`, `ValueError`, `json.JSONDecodeError`), not a generous `except Exception`?
- [ ] Does no `except` "swallow" an `AssertionError`?
- [ ] Do re-raised errors keep their cause (`raise ... from err`) and carry a useful message?
- [ ] Do retries have a limit and apply only to transient errors?
- [ ] Are files opened exclusively with `with open(..., encoding="utf-8")`?
- [ ] Are paths built with `pathlib.Path`, relative to the current file?
- [ ] Do the files created by tests go into a temporary folder?

#### 🧪 Reflection Exercise

Ask an AI assistant: "Write a Python function that reads test users from a JSON file". Run the answer through the checklist above and count the missing ticks. Then test the function with three files: a correct one, one with an extra comma and one with a name with diacritics saved in UTF-8. How many of them produce an error message that actually helps you?

## Chapter 6: 💻 Interactive Compiler Challenges

::: info 🧠 Perspective
The first two challenges are the ones from the LMS, and the other two build the piece our framework was missing: a robust **test data loader** that reads JSON and CSV files and explains clearly what is wrong with them. Each challenge has **starter code** and a set of **verification tests**. The tests that work with files create their own data in a temporary folder, so they run the same in the in-browser compiler and on your computer. The solutions are in the Appendix, but try on your own first.
:::


### 6.1 Challenge 1: defensive parsing and validation of a JSON payload

**Scenario:** an import module receives raw JSON responses from an external service. You need a defensive function that parses the payload and checks the data's integrity **before** the assertions.

**Task:** implement `parse_and_validate_user(raw_payload)`:

- if the text is not valid JSON, raise `InvalidPayloadError` with a message starting with `"Invalid JSON"`;
- if the JSON is not an object (dictionary), raise `InvalidPayloadError("The payload must be a JSON object")`;
- if the mandatory fields `user_id`, `email` or `role` are missing, raise `InvalidPayloadError` with the message `"Missing fields: "` followed by the missing fields, sorted alphabetically and separated by commas;
- if `user_id` is not a whole number (careful: `True` does not count as a number!), raise `InvalidPayloadError("user_id must be an integer")`;
- otherwise, return a dictionary with `user_id`, `email` (stripped and lowercased) and `role`.

```python
# Starter code – Challenge 1
import json

class InvalidPayloadError(ValueError):
    """The received payload does not respect the expected contract."""

def parse_and_validate_user(raw_payload: str) -> dict:
    # 1. json.loads inside a try/except json.JSONDecodeError
    # 2. Check the type (dict) and the mandatory fields
    # 3. Check the type of user_id (int, but not bool)
    # 4. Return the normalised data
    pass
```

```python
# Verification tests – Challenge 1
user = parse_and_validate_user('{"user_id": 7, "email": "  Ana.Pop@QA.ro ", "role": "admin", "extra": 1}')
assert user == {"user_id": 7, "email": "ana.pop@qa.ro", "role": "admin"}

def error_message(raw):
    try:
        parse_and_validate_user(raw)
    except InvalidPayloadError as e:
        return str(e)
    return "no error"

assert error_message('{"user_id": 7,}').startswith("Invalid JSON")
assert error_message('[1, 2, 3]') == "The payload must be a JSON object"
assert error_message('{"user_id": 7}') == "Missing fields: email, role"
assert error_message('{"user_id": "7", "email": "a@b.ro", "role": "x"}') == "user_id must be an integer"
assert error_message('{"user_id": true, "email": "a@b.ro", "role": "x"}') == "user_id must be an integer"
assert issubclass(InvalidPayloadError, ValueError)
print("Challenge 1: all tests passed")   # → Challenge 1: all tests passed
```

**Hint:** `isinstance(True, int)` is `True` in Python, because `bool` is a subclass of `int`. Check explicitly: `isinstance(x, int) and not isinstance(x, bool)`.

### 6.2 Challenge 2: execution metrics with `*args`

**Scenario:** after every run, the individual test results are collected for the report sent to the team.

**Task:** implement `build_execution_metrics(*test_results)`. Each result is a dictionary with `"name"`, `"status"` (`"passed"` or `"failed"`) and `"duration_ms"`. The function returns a dictionary with `total_tests`, `passed_tests`, `failed_tests` and `average_duration_ms` (the average, rounded to one decimal; `0.0` if there are no results). If a result has any other status, raise `ValueError` with the test name in the message.

```python
# Starter code – Challenge 2
def build_execution_metrics(*test_results: dict) -> dict:
    # 1. test_results is a tuple of dictionaries
    # 2. Count the statuses; validate that they are only "passed" / "failed"
    # 3. Compute the average duration (beware of dividing by zero!)
    pass
```

```python
# Verification tests – Challenge 2
r1 = {"name": "test_login", "status": "passed", "duration_ms": 420}
r2 = {"name": "test_checkout", "status": "failed", "duration_ms": 1830}
r3 = {"name": "test_logout", "status": "passed", "duration_ms": 95}
assert build_execution_metrics(r1, r2, r3) == {
    "total_tests": 3, "passed_tests": 2, "failed_tests": 1, "average_duration_ms": 781.7}
assert build_execution_metrics() == {
    "total_tests": 0, "passed_tests": 0, "failed_tests": 0, "average_duration_ms": 0.0}
results = [r1, r3]
assert build_execution_metrics(*results)["passed_tests"] == 2
try:
    build_execution_metrics({"name": "test_x", "status": "PASS", "duration_ms": 1})
    raise AssertionError("a ValueError was expected")
except ValueError as e:
    assert "test_x" in str(e)
print("Challenge 2: all tests passed")   # → Challenge 2: all tests passed
```

**Hint:** `build_execution_metrics()` with no arguments must work: first check whether the `test_results` tuple is empty, before dividing by `len(test_results)`.

### 6.3 Challenge 3: the reusable JSON test data loader

**Scenario:** your suite reads the test users from a `users.json` file. When the file is missing or broken, you want a **clear** message at load time, not 50 tests failing with `KeyError`.

**Task:** implement `load_test_data(path, required_fields)`. The function takes the file path (text or `Path`) and a tuple of mandatory fields. Every error is signalled with `InvalidTestDataError`, with a message starting with the **file name** followed by `": "`:

- the file does not exist → `"users.json: the file does not exist"`;
- invalid JSON → `"users.json: invalid JSON at line N"`;
- the content is not a list → `"users.json: a list of records was expected"`;
- one or more records have missing fields → `"users.json: missing fields -> #2: email; #3: email, role"` (numbering from 1, fields sorted alphabetically).

Otherwise, return the list of records.

```python
# Starter code – Challenge 3
import json
from pathlib import Path

class InvalidTestDataError(Exception):
    """The test data file is missing or does not respect the expected format."""

def load_test_data(path, required_fields: tuple) -> list:
    # 1. Turn path into a Path and check .exists()
    # 2. Read with encoding="utf-8" and json.loads, catch json.JSONDecodeError (e.lineno)
    # 3. Check the type (list) and the mandatory fields of every record
    pass
```

```python
# Verification tests – Challenge 3
import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as tmp:
    folder = Path(tmp)
    good = folder / "users.json"
    good.write_text('[{"email": "ana@qa.ro", "role": "admin"}, {"email": "Ștefan@qa.ro", "role": "viewer"}]', encoding="utf-8")
    assert load_test_data(good, ("email", "role"))[1]["email"] == "Ștefan@qa.ro"
    assert load_test_data(str(good), ()) == load_test_data(good, ())

    def message(file_name, content=None, fields=("email", "role")):
        p = folder / file_name
        if content is not None:
            p.write_text(content, encoding="utf-8")
        try:
            load_test_data(p, fields)
        except InvalidTestDataError as e:
            return str(e)
        return "no error"

    assert message("missing.json") == "missing.json: the file does not exist"
    assert message("broken.json", '[\n  {"email": "a@b.ro",}\n]') == "broken.json: invalid JSON at line 2"
    assert message("object.json", '{"email": "a@b.ro"}') == "object.json: a list of records was expected"
    assert message("incomplete.json", '[{"email": "a", "role": "x"}, {"role": "y"}, {}]') == \
        "incomplete.json: missing fields -> #2: email; #3: email, role"
print("Challenge 3: all tests passed")   # → Challenge 3: all tests passed
```

**Hint:** `Path(path)` accepts both a string and a `Path`, so it solves the first test on its own. For messages use `p.name` (just the file name), not the full path: the temporary path is different on every run, and the name is not.

### 6.4 Challenge 4: test cases from a CSV file, with an error report

**Scenario:** your QA Manual colleagues fill in a CSV with the login combinations to test. Some write `"OK"` by mistake instead of `200` for the expected status. You do not want a single wrong cell to stop the whole suite, but you want to know exactly where the problem is.

**Task:** implement `load_csv_cases(path)`. The file has the header `username,password,expected_status`. The function returns a **tuple** `(cases, errors)`:

- `cases`: the list of valid rows, as dictionaries, with `expected_status` converted to `int`;
- `errors`: the list of messages for the invalid rows, in the form `"line 4: expected_status 'OK' is not a number"` (the line number in the file, with the header on line 1);
- if the header does not contain all three columns, raise `ValueError` with the message `"Incomplete header, missing: "` followed by the missing columns, sorted and separated by commas.

```python
# Starter code – Challenge 4
import csv
from pathlib import Path

REQUIRED_COLUMNS = ("username", "password", "expected_status")

def load_csv_cases(path) -> tuple:
    # 1. Open with newline="" and encoding="utf-8", use csv.DictReader
    # 2. Check reader.fieldnames against REQUIRED_COLUMNS
    # 3. For every row: try int(...) on expected_status; on ValueError add a message
    #    (reader.line_num is the current line in the file)
    pass
```

```python
# Verification tests – Challenge 4
import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as tmp:
    f = Path(tmp) / "login_cases.csv"
    f.write_text("username,password,expected_status\n"
                 "admin_qa,Pass123!,200\n"
                 "blocked_user,Pass123!,403\n"
                 "typo_user,x,OK\n"
                 "ion.ștefan,Parolă1!, 401 \n", encoding="utf-8")
    cases, errors = load_csv_cases(f)
    assert [c["username"] for c in cases] == ["admin_qa", "blocked_user", "ion.ștefan"]
    assert cases[2]["expected_status"] == 401
    assert errors == ["line 4: expected_status 'OK' is not a number"]

    g = Path(tmp) / "no_status.csv"
    g.write_text("username,parola\nana,x\n", encoding="utf-8")
    try:
        load_csv_cases(g)
        raise AssertionError("a ValueError was expected")
    except ValueError as e:
        assert str(e) == "Incomplete header, missing: expected_status, password"
print("Challenge 4: all tests passed")   # → Challenge 4: all tests passed
```

**Hint:** `int(" 401 ")` works (Python ignores leading and trailing spaces), so the row with diacritics and spaces is valid. `reader.fieldnames` is `None` only for a completely empty file; handle that case too.

#### 🕵️ The Tester's Eye: a good loader is the first test of the suite

Challenges 3 and 4 do something worth remembering: they validate the **test data** before the **application** is tested. In CI, this means that a broken data file produces **a single** clear message ("`users.json: missing fields -> #3: email`"), not 50 red tests that look like an application disaster. It is the difference between a report that sends the development team chasing a non-existent bug and one that says exactly what to fix, and who should fix it.

## Chapter 7: Recap, Conclusions and the Practical Mission 🎯

::: info 🧠 Perspective
With this session we close **Module 1: Python Fundamentals for QA**. You now know the basic types (Session 1), collections and control flow (Session 2), and how to package logic into robust functions that read data from files (Session 3). In Session 4 we take the step towards object-oriented programming: we will group functions and data into **classes**, the first step towards the Page Object Model architecture used in web testing.
:::


### 7.1 Recap

| Concept | What to remember | The classic trap |
|---|---|---|
| `def` and `return` | functions return values | a function that only prints (`None`) |
| Keyword parameters and `*` | self-documenting calls | `create_order("c", True, False)` |
| Default values | evaluated **only once** | `param=[]` shared between tests |
| `*args`, `**kwargs` | tuple / dictionary of extra arguments | forgetting to unpack `**data` at the call |
| Scope (LEGB) | local variables disappear after the call | functions that modify global variables |
| Type hints | clear contracts, checked by the IDE / mypy | believing Python checks them at runtime |
| Traceback | read from the bottom up | reading only the first line |
| `try/except/else/finally` | `finally` always runs | a bare `except:` that also catches `AssertionError` |
| `raise ... from err` | new message, cause preserved | losing the original exception |
| Custom exceptions | defect vs. environment vs. data | a generic `ValueError` for everything |
| Retry | transient errors only, with a limit | retrying an `AssertionError` |
| `with open(...)` | the file closes on every path | `f = open()` without `close()` |
| `encoding="utf-8"` | mandatory for text | corrupted diacritics on Windows |
| JSON | `loads`/`dumps` (text), `load`/`dump` (file) | tuples come back as lists |
| CSV | `DictReader`, `newline=""` | every value is a `str` |
| `pathlib.Path` | portable paths, anchored with `__file__` | "hard-coded" absolute paths |

### 7.2 The practical mission

1. **Solve the four challenges** in Chapter 6 in the in-browser compiler, without looking at the solutions.
2. **A JSON run report**: use `build_execution_metrics` from Challenge 2 and save the result to a `run_report.json` file (with `indent=2`), then reload it and check with an assertion that it is identical.
3. **Exceptions in action**: change `load_test_data` so that it raises a different message for an **empty** file (0 bytes). Write the test for this case before you write the code.
4. **An AI audit**: ask an AI assistant for a retry function for HTTP requests. Check: does it have a limit? Does it also retry on `AssertionError`? Does it keep the cause of the last error?
5. **Preparing for Session 4**: look at the functions in Challenges 3 and 4. Both take a path, read a file and validate data. How would you group them into a single "tool" with a shared configuration (the data folder, the mandatory fields)? The answer is called a **class**.

> 💡 Did you know? The complete code of this session is in the `QA_Python_Session_3_Source_Code.zip` archive. The challenge functions are in `src/qa_utils/data_loaders.py`, and the sample test data files (`users.json`, `login_cases.csv`) are in the `data/` folder, ready to be used in the next sessions.

## Bonus Chapter: Three Incidents with Files, Hidden Errors and Empty Paths 🕰️

::: info 🧠 Perspective
Each of the stories below matches a trap from this session. A rover on Mars was almost lost because of forgotten **files**. A blackout that left tens of millions of people in the dark was made worse by an **error that told no one**. And a clean-up script deleted users' files because a **path** was empty. In all three, the code "worked" exactly as it had been written.
:::


### B.1 The Spirit rover and the files that no longer fitted (January 2004)

NASA's **Spirit** rover landed on Mars on 4 January 2004. On 21 January, on the 18th Martian day of the mission (*sol 18*), it stopped sending useful data. The on-board computer had entered a reboot loop: it started, tried to mount its file system from flash memory, failed and rebooted again.

The cause, later explained by NASA, was the accumulation of a very large number of **files**: thousands of files left over from the seven-month flight and from instrument calibration, plus the new files of the mission. The structure describing the file system had come to need more working memory than was available. And because flash memory keeps its data after a reboot, the problem came back on every start.

The Jet Propulsion Laboratory team managed to start the rover without mounting the flash memory, then **deleted thousands of** unnecessary **files** and reformatted the memory. Spirit was back in operation in early February and went on to work for another **six years**. Afterwards, the flight software was updated, and the procedures included regular clean-up of files and empty folders.

![Photo 4 — The first colour photograph of Mars sent by the Spirit rover, in January 2004](/images/sessions/python-for-testing/photos/py_s3_spirit_first_photo.jpg)
<span class="image-caption">**Photo 4** — The first colour photograph of Mars sent by the Spirit rover, in January 2004, taken with its panoramic camera. A few days after this image, too many forgotten files in the flash memory trapped the rover in a reboot loop. Source: NASA/JPL/Cornell, Wikimedia Commons, public domain.</span>

A test framework that saves screenshots, logs and reports on every run has exactly the same problem, on a small scale: the CI agent's disk fills up, and runs start failing "for no reason". Clean-up has to be part of the code:

```python
import tempfile
from pathlib import Path

def keep_latest_reports(folder: Path, keep: int = 3) -> list[str]:
    """Keeps only the newest `keep` reports (the names contain an ISO date) and deletes the others."""
    reports = sorted(folder.glob("report_*.html"))
    for old in reports[:-keep]:
        old.unlink()
    return [p.name for p in sorted(folder.glob("report_*.html"))]

with tempfile.TemporaryDirectory() as tmp:
    folder = Path(tmp)
    for day in range(1, 8):
        (folder / f"report_2026-03-0{day}.html").write_text("<html></html>", encoding="utf-8")
    print(keep_latest_reports(folder))
# → ['report_2026-03-05.html', 'report_2026-03-06.html', 'report_2026-03-07.html']
```

**The lesson for the tester:** the files generated by tests (screenshots, logs, reports) need a **retention** policy, just like production data. And a test that checks "what happens when the disk or a file quota fills up" is a legitimate test case, rarely written.

### B.2 The 2003 blackout and the alarm that went silent (August 2003)

On 14 August 2003, a blackout left about **55 million** people in the north-eastern United States and the Canadian province of Ontario without electricity, some areas for several days. The investigation by the US–Canada task force found a chain of causes: high-voltage lines touching untrimmed trees, an overloaded grid and operators who did not react in time.

An essential link in the chain was the **alarm system** in the control room of the FirstEnergy company in Ohio. A software defect in the alarm processor of the XA/21 system (a *race condition*, found later in a code audit) caused it to stall. New alarms stopped appearing on the screens, and **no one was told that the alarms were no longer working**. For more than an hour, the operators watched "quiet" screens, believing the situation was under control, while lines were tripping one after another.

![Photo 5 — Satellite image of the lights of north-eastern North America on the night before the 2003 blackout](/images/sessions/python-for-testing/photos/py_s3_blackout_before.jpg)
<span class="image-caption">**Photo 5** — Satellite image of the lights of north-eastern North America on the night of 13 August 2003, before the blackout. Source: National Oceanic and Atmospheric Administration (NOAA) / Defense Meteorological Satellite Program, Wikimedia Commons, public domain.</span>

![Photo 6 — The same region on the night of 14 August 2003, during the blackout](/images/sessions/python-for-testing/photos/py_s3_blackout_after.jpg)
<span class="image-caption">**Photo 6** — The same region on the night of 14 August 2003, at 9:03 p.m., during the blackout. Large areas around New York, Detroit, Cleveland and Toronto remained in the dark. Source: National Oceanic and Atmospheric Administration (NOAA) / Defense Meteorological Satellite Program, Wikimedia Commons, public domain.</span>

The problem was not only the defect, but the fact that it **failed silently**. Exactly what an `except: pass` does. The antidote is called a *heartbeat*: a critical component regularly reports that it is alive, and the absence of the report is itself an alarm.

```python
def alarm_status(last_heartbeat_s: float, now_s: float, max_silence_s: float = 30) -> str:
    """An alarm system that has not reported for too long is considered DOWN."""
    silence = now_s - last_heartbeat_s
    if silence > max_silence_s:
        return f"ALERT: the alarm processor has not reported for {silence:.0f} s"
    return "OK"

print(alarm_status(last_heartbeat_s=1000, now_s=1012))    # → OK
print(alarm_status(last_heartbeat_s=1000, now_s=4600))    # → ALERT: the alarm processor has not reported for 3600 s
```

**The lesson for the tester:** "Errors should never pass silently" (Zen of Python, Session 1) is not a figure of speech. A monitor, a test or an alarm that reports nothing does not mean "all is well". Also test the scenario in which the **monitoring component** goes down: does the system tell you, or does it just go quiet?

### B.3 Steam for Linux and the empty variable (January 2015)

In January 2015, users of the **Steam for Linux** client reported that, after moving the application folder and restarting it, Steam had **deleted all the files** the user had access to: documents, photos, sometimes even mounted external drives.

The cause was a line in the `steam.sh` start-up script, used when resetting the application: `rm -rf "$STEAMROOT/"*`, that is, "delete the whole content of the Steam folder". The `STEAMROOT` variable was computed from the location of the script. After the folder was moved, the computation failed, and the variable was left **empty**. The command became `rm -rf "/"*`, that is, "delete everything that can be deleted, starting from the root of the system". Ironically, right next to that line, the script's author had left the comment `# Scary!`: the risk had been noticed, but not handled in code. Valve fixed the script with extra checks on the variable.

```python
from pathlib import Path

def cleanup_target_naive(root: str) -> str:
    return f"{root}/*"                       # what the delete command receives

print(cleanup_target_naive("/home/ana/.local/share/Steam"))   # → /home/ana/.local/share/Steam/*
print(cleanup_target_naive(""))                                # → /*

def cleanup_target_safe(root: str) -> Path:
    if not root or not root.strip():
        raise ValueError("Refusing to delete: the application folder variable is empty")
    path = Path(root)
    if path == Path(path.anchor):
        raise ValueError(f"Refusing to delete the root of the system: {path}")
    return path

for value in ["/home/ana/.local/share/Steam", "", "/"]:
    try:
        print("OK:", cleanup_target_safe(value).as_posix())
    except ValueError as e:
        print("ValueError:", e)
# → OK: /home/ana/.local/share/Steam
# → ValueError: Refusing to delete: the application folder variable is empty
# → ValueError: Refusing to delete the root of the system: /
```

**The lesson for the tester:** any function that deletes, moves or overwrites files must validate its input with `raise`, rather than assume that "the variable surely has a value". The obvious but rarely written test cases are exactly the boundary values of a path: **empty**, **the system root**, **the user's folder**, **a path with spaces**. And the clean-up scripts in CI pipelines (which delete reports, screenshots, temporary folders) are code just as dangerous as Steam's.

::: tip 💡 QualiAdept Analogy: "The note for the cleaner"
Imagine leaving a note for the cleaner: "Throw away everything in room ___". If you forget to write the name of the room, a person would ask. A script does not ask: it throws away everything it finds, in the whole house. Input validation (`if not root: raise ...`) is the question the script has to ask in place of the person.
:::


---

## Appendix: Challenge Solutions 🔑

::: info 🧠 Perspective
The solutions below are **one** of the correct versions, not the only one. If your solution passes all the verification tests, it is a good solution. Still, compare the error messages: in a test framework, the quality of a message matters as much as the logic.
:::


### A.1 Solution to Challenge 1

```python
import json

class InvalidPayloadError(ValueError):
    """The received payload does not respect the expected contract."""

REQUIRED_USER_FIELDS = ("user_id", "email", "role")

def parse_and_validate_user(raw_payload: str) -> dict:
    try:
        data = json.loads(raw_payload)
    except json.JSONDecodeError as err:
        raise InvalidPayloadError(f"Invalid JSON: {err.msg} (line {err.lineno})") from err
    if not isinstance(data, dict):
        raise InvalidPayloadError("The payload must be a JSON object")
    missing = sorted(f for f in REQUIRED_USER_FIELDS if f not in data)
    if missing:
        raise InvalidPayloadError("Missing fields: " + ", ".join(missing))
    user_id = data["user_id"]
    if not isinstance(user_id, int) or isinstance(user_id, bool):
        raise InvalidPayloadError("user_id must be an integer")
    return {"user_id": user_id, "email": str(data["email"]).strip().lower(), "role": data["role"]}

print(parse_and_validate_user('{"user_id": 1, "email": "A@B.RO", "role": "qa"}'))
# → {'user_id': 1, 'email': 'a@b.ro', 'role': 'qa'}
```

### A.2 Solution to Challenge 2

```python
def build_execution_metrics(*test_results: dict) -> dict:
    passed = failed = 0
    for result in test_results:
        status = result.get("status")
        if status == "passed":
            passed += 1
        elif status == "failed":
            failed += 1
        else:
            raise ValueError(f"Unknown status {status!r} for test {result.get('name')!r}")
    total = len(test_results)
    average = round(sum(r["duration_ms"] for r in test_results) / total, 1) if total else 0.0
    return {"total_tests": total, "passed_tests": passed, "failed_tests": failed, "average_duration_ms": average}

print(build_execution_metrics({"name": "t", "status": "passed", "duration_ms": 10}))
# → {'total_tests': 1, 'passed_tests': 1, 'failed_tests': 0, 'average_duration_ms': 10.0}
```

### A.3 Solution to Challenge 3

```python
import json
from pathlib import Path

class InvalidTestDataError(Exception):
    """The test data file is missing or does not respect the expected format."""

def load_test_data(path, required_fields: tuple) -> list:
    path = Path(path)
    if not path.exists():
        raise InvalidTestDataError(f"{path.name}: the file does not exist")
    try:
        records = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as err:
        raise InvalidTestDataError(f"{path.name}: invalid JSON at line {err.lineno}") from err
    if not isinstance(records, list):
        raise InvalidTestDataError(f"{path.name}: a list of records was expected")
    problems = []
    for index, record in enumerate(records, start=1):
        missing = sorted(f for f in required_fields if f not in record)
        if missing:
            problems.append(f"#{index}: " + ", ".join(missing))
    if problems:
        raise InvalidTestDataError(f"{path.name}: missing fields -> " + "; ".join(problems))
    return records
```

### A.4 Solution to Challenge 4

```python
import csv
from pathlib import Path

REQUIRED_COLUMNS = ("username", "password", "expected_status")

def load_csv_cases(path) -> tuple:
    cases, errors = [], []
    with open(Path(path), newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        missing = sorted(set(REQUIRED_COLUMNS) - set(reader.fieldnames or []))
        if missing:
            raise ValueError("Incomplete header, missing: " + ", ".join(missing))
        for row in reader:
            raw = row["expected_status"]
            try:
                status = int(raw)
            except (TypeError, ValueError):
                errors.append(f"line {reader.line_num}: expected_status {raw!r} is not a number")
                continue
            cases.append({**row, "expected_status": status})
    return cases, errors
```

> 💡 Did you know? In the project in the source code archive, these functions live in `src/qa_utils/data_loaders.py`, next to the Session 2 functions (`collections_checks.py`). From Session 5 we will test them with pytest, and in Session 6 we will use them to load the data for parametrised tests.

---

<script setup>
const challenge1Initial = `import json

def parse_and_validate_user(raw_payload: str) -> dict:
    # TODO: 1. Parse raw_payload using json.loads()
    #       If invalid JSON syntax is encountered (raises json.JSONDecodeError),
    #       return: {"valid": False, "error": "Invalid JSON format"}
    #
    # TODO: 2. Check for the presence of mandatory keys: "user_id", "email", and "role"
    #       If any mandatory key is missing,
    #       return: {"valid": False, "error": "Missing mandatory keys"}
    #
    # TODO: 3. If payload is valid, return:
    #       {"valid": True, "user_id": user_id, "email": email, "role": role}
    pass

# Sample test run:
sample_good = '{"user_id": 404, "email": "tester@qa.com", "role": "admin"}'
print("Valid payload parsed:", parse_and_validate_user(sample_good))
`

const challenge1TestCases = [
  {
    name: "Successfully parse and validate compliant payload",
    call: `parse_and_validate_user('{"user_id": 101, "email": "ana@test.com", "role": "tester"}')`,
    expected: {
      "valid": true,
      "user_id": 101,
      "email": "ana@test.com",
      "role": "tester"
    }
  },
  {
    name: "Catch invalid JSON syntax",
    call: `parse_and_validate_user('{"user_id": 102, "email": invalid_no_quotes}')`,
    expected: {
      "valid": false,
      "error": "Invalid JSON format"
    }
  },
  {
    name: "Detect missing mandatory key ('role')",
    call: `parse_and_validate_user('{"user_id": 103, "email": "george@qa.com"}')`,
    expected: {
      "valid": false,
      "error": "Missing mandatory keys"
    }
  },
  {
    name: "Empty or corrupted string input",
    call: `parse_and_validate_user('')`,
    expected: {
      "valid": false,
      "error": "Invalid JSON format"
    }
  }
]

const challenge1Solution = `import json

def parse_and_validate_user(raw_payload: str) -> dict:
    try:
        data = json.loads(raw_payload)
    except (json.JSONDecodeError, TypeError):
        return {"valid": False, "error": "Invalid JSON format"}
        
    required_keys = {"user_id", "email", "role"}
    if not required_keys.issubset(data.keys()):
        return {"valid": False, "error": "Missing mandatory keys"}
        
    return {
        "valid": True,
        "user_id": data["user_id"],
        "email": data["email"],
        "role": data["role"]
    }
`

const challenge2Initial = `def build_execution_metrics(*test_results: dict) -> dict:
    # TODO: Receives a variable number of test result dictionaries (*args).
    # Each dictionary has the format: {"test_name": str, "passed": bool, "duration_ms": float}
    #
    # Calculate and return a summary dictionary with:
    # - "total_tests": total number of tests (int)
    # - "passed_tests": number of tests where passed == True (int)
    # - "failed_tests": number of tests where passed == False (int)
    # - "average_duration_ms": average test duration rounded to 2 decimal places (float)
    #
    # If no tests are supplied (*test_results is empty), return:
    # {"total_tests": 0, "passed_tests": 0, "failed_tests": 0, "average_duration_ms": 0.0}
    pass

# Sample test run:
t1 = {"test_name": "test_login", "passed": True, "duration_ms": 120.5}
t2 = {"test_name": "test_checkout", "passed": False, "duration_ms": 340.0}
print("Metrics calculated:", build_execution_metrics(t1, t2))
`

const challenge2TestCases = [
  {
    name: "Calculate metrics for mixed test execution suite",
    call: `build_execution_metrics(
      {"test_name": "t1", "passed": True, "duration_ms": 100.0},
      {"test_name": "t2", "passed": True, "duration_ms": 200.0},
      {"test_name": "t3", "passed": False, "duration_ms": 300.0}
    )`,
    expected: {
      "total_tests": 3,
      "passed_tests": 2,
      "failed_tests": 1,
      "average_duration_ms": 200.0
    }
  },
  {
    name: "Handle edge case with zero supplied test arguments",
    call: `build_execution_metrics()`,
    expected: {
      "total_tests": 0,
      "passed_tests": 0,
      "failed_tests": 0,
      "average_duration_ms": 0.0
    }
  },
  {
    name: "All passing tests with precise durations",
    call: `build_execution_metrics(
      {"test_name": "smoke_1", "passed": True, "duration_ms": 45.25},
      {"test_name": "smoke_2", "passed": True, "duration_ms": 54.75}
    )`,
    expected: {
      "total_tests": 2,
      "passed_tests": 2,
      "failed_tests": 0,
      "average_duration_ms": 50.0
    }
  }
]

const challenge2Solution = `def build_execution_metrics(*test_results: dict) -> dict:
    total = len(test_results)
    if total == 0:
        return {
            "total_tests": 0,
            "passed_tests": 0,
            "failed_tests": 0,
            "average_duration_ms": 0.0
        }
        
    passed = sum(1 for t in test_results if t.get("passed") is True)
    failed = total - passed
    total_duration = sum(t.get("duration_ms", 0.0) for t in test_results)
    avg_duration = round(total_duration / total, 2)
    
    return {
        "total_tests": total,
        "passed_tests": passed,
        "failed_tests": failed,
        "average_duration_ms": avg_duration
    }
`

const quick1Initial = `def build_api_url(base_url: str, **params) -> str:
    # TODO: Build URL with query params sorted alphabetically by key
    pass

print(build_api_url("https://api.test/orders", status="paid", limit=10))
`
const quick1TestCases = [
  {
    "name": "URL with 2 sorted params",
    "call": "build_api_url('https://api.test/orders', status='paid', limit=10)",
    "expected": "https://api.test/orders?limit=10&status=paid"
  },
  {
    "name": "URL without params",
    "call": "build_api_url('https://api.test/health')",
    "expected": "https://api.test/health"
  }
]
const quick1Solution = `def build_api_url(base_url: str, **params) -> str:
    if not params:
        return base_url
    query = "&".join(f"{k}={params[k]}" for k in sorted(params))
    return f"{base_url}?{query}"
`

const quick2Initial = `def safe_parse_status(raw_status) -> int:
    # TODO: Convert to int and return -1 on ValueError or TypeError
    pass

print(safe_parse_status("201"), safe_parse_status("TIMEOUT"))
`
const quick2TestCases = [
  {
    "name": "Valid numeric string",
    "call": "safe_parse_status('201')",
    "expected": 201
  },
  {
    "name": "Corrupted text returns -1",
    "call": "safe_parse_status('TIMEOUT')",
    "expected": -1
  },
  {
    "name": "None returns -1",
    "call": "safe_parse_status(None)",
    "expected": -1
  }
]
const quick2Solution = `def safe_parse_status(raw_status) -> int:
    try:
        return int(raw_status)
    except (ValueError, TypeError):
        return -1
`

const quick3Initial = `import json

def find_missing_keys(json_str: str, required_keys: list) -> list:
    # TODO: Parse JSON and return missing required keys sorted alphabetically
    pass

print(find_missing_keys('{"id": 1}', ["id", "email", "token"]))
`
const quick3TestCases = [
  {
    "name": "2 missing fields",
    "call": "find_missing_keys('{\"id\": 1}', ['id', 'email', 'token'])",
    "expected": [
      "email",
      "token"
    ]
  },
  {
    "name": "Full contract satisfied",
    "call": "find_missing_keys('{\"id\": 1, \"email\": \"a@b.com\"}', ['id', 'email'])",
    "expected": []
  }
]
const quick3Solution = `import json

def find_missing_keys(json_str: str, required_keys: list) -> list:
    data = json.loads(json_str)
    return sorted([k for k in required_keys if k not in data])
`
</script>

## Chapter 6: 💻 Interactive Compiler Challenges

Test and sharpen your understanding of functions, defensive error handling, and structured data handling directly inside the browser compiler below.

### Challenge 1: Defensive JSON Parsing and Schema Validation
**Scenario:** A data ingestion module receives raw JSON payloads from an external service. You need a defensive parser that validates data integrity before downstream assertions run.  
**Requirement:** Implement `parse_and_validate_user(raw_payload)` per the instructions, catching `json.JSONDecodeError` and asserting the presence of mandatory keys (`user_id`, `email`, `role`).

<PythonCompiler
  challenge-id="py-s3-c1"
  title="Challenge 1: Defensive JSON Parsing and Schema Validation"
  description="Handle JSON decoding exceptions and validate schemas to protect against fatal KeyError crashes."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Wrap json.loads in a try/except block. Then check required_keys.issubset(data.keys()) to verify schema integrity."
/>

---

### Challenge 2: Dynamic Test Execution Metrics Generator (`*args`)
**Scenario:** Following an automated test run, individual test result dictionaries must be aggregated into an executive summary report.  
**Requirement:** Implement `build_execution_metrics(*test_results)` accepting variable arguments and generating statistics (`total_tests`, `passed_tests`, `failed_tests`, `average_duration_ms`).

<PythonCompiler
  challenge-id="py-s3-c2"
  title="Challenge 2: Dynamic Test Execution Metrics Generator (*args)"
  description="Build a flexible aggregator using *args to calculate test pass rates and average execution times."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="Check if not test_results for the empty case. Otherwise count passed/failed tests and compute the average duration."
/>
