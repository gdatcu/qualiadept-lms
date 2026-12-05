# Session 2: Data Structures & Control Flow in Python

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/python-for-testing/session-2-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="/downloads/python-for-testing/session-2-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download Source Code (ZIP)</a>
</div>

::: info 🎯 Learning Objectives
By the end of this session you will be able to:

- master the four essential Python data structures (`list`, `tuple`, `dict`, `set`) and know exactly when to use each one in an automated test architecture;
- parse, query and manipulate nested JSON structures returned by APIs without causing runtime errors (`KeyError`, `IndexError`);
- understand the difference between a **copy** and an **alias** of a collection and avoid "polluted test data" bugs between tests;
- use tuples as immutable test data (the basis of `@pytest.mark.parametrize`) and sets for uniqueness checks and set-difference assertions;
- write clear decision logic with `if` / `elif` / `else`, logical operators, `in`, `any()`, `all()` and `match`;
- iterate over data with `for` and `while`, with `enumerate()`, `zip()`, `break`, `continue` and time-boxed "polling" loops;
- replace verbose loops with list, dict and set comprehensions, and use `Counter` and `defaultdict` to detect anomalies;
- recognise the traps in AI-generated code that works with collections;
- solve four practical challenges directly in the in-browser Python compiler.
:::

> 💡 Did you know? Every code example in this session was run and verified before being included in the course. The results in the `# → ...` comments are exactly what Python 3.11 and newer versions print. The complete code, ready to copy, is on the session's "Code" page and in the source code archive.

---

## Chapter 1: The 4 Fundamental Data Structures in QA Automation 🗄️

::: info 🧠 Perspective
In manual testing you work with tables in Excel and JSON responses in Postman. In automated testing, the very same data becomes **structures in the script's memory**: lists with the results of a search, dictionaries that describe a user profile, tuples with configuration parameters and sets with unique permissions. In Session 1 we learned the "atomic" types (`str`, `int`, `float`, `bool`). Now we group them. Choosing the right collection gives you speed, clean code and, above all, assertions that do not become flaky. If you took the Masterclass QA Manual, you will immediately recognise the "test data matrix" from Session 5 (EP and BVA): a list of tuples is exactly that matrix, written in Python.
:::


```python
# A quick look: how the 4 collections live in automated tests
test_environments = ["staging", "uat", "production"]            # list: ordered and mutable
db_coordinates = ("db.test.local", 5432)                        # tuple: ordered and immutable
user_payload = {"id": 42, "role": "admin", "active": True}      # dict: key → value (JSON)
permissions = {"read:reports", "write:tests", "run:ci"}         # set: unique elements

for name, collection in [("list", test_environments), ("tuple", db_coordinates),
                         ("dict", user_payload), ("set", permissions)]:
    print(f"{name:<6} {type(collection).__name__:<6} {len(collection)} elements")
# → list   list   3 elements
# → tuple  tuple  2 elements
# → dict   dict   3 elements
# → set    set    3 elements
```

![Fig. 1 — The four Python collections at a glance](/images/sessions/python-for-testing/py_s2_en/fig01_four_collections.png)
<span class="image-caption">**Fig. 1** — The four Python collections at a glance:</span>

- **`list` `[ ]`**: keeps the order, can be modified, accepts duplicates. Think of the rows of a table on a page.
- **`tuple` `( )`**: keeps the order but can **not** be modified after creation. Ideal for one test case (input data + expected result).
- **`dict` `{key: value}`**: looks things up by key, not by position. It is the "Python form" of a JSON object.
- **`set` `{ }`**: keeps only unique elements and answers the question "is this element here?" instantly. It has no order.
- **Rule of thumb**: if your question is "which position?", choose a sequence (list or tuple); if it is "what is the value for X?", choose a dictionary; if it is "is X there?" or "what is missing?", choose a set.

### 1.1 Lists (`list`): ordered, mutable sequences

A list keeps the order in which elements were added and can be modified at any time. In QA Automation, lists represent the rows of an HTML table, the IDs to process one by one, or the tests discovered dynamically by the framework.

```python
# Declaring a list of smoke tests
smoke_tests = ["test_login", "test_checkout", "test_logout"]

# 1. Adding a new test to the suite
smoke_tests.append("test_password_reset")

# 2. Accessing elements: zero-based and negative indexing
print(smoke_tests[0])     # → test_login
print(smoke_tests[-1])    # → test_password_reset

# 3. Slicing: the same syntax as for strings (Session 1)
print(smoke_tests[0:2])   # → ['test_login', 'test_checkout']

# 4. Removing elements
smoke_tests.remove("test_logout")       # by value
last = smoke_tests.pop()                # removes and returns the last element
print(last)               # → test_password_reset

# 5. Sorting in place (modifies the original list)
smoke_tests.sort()
print(smoke_tests)        # → ['test_checkout', 'test_login']
```

A few operations you will use every day:

| Operation | Example | What it does |
|---|---|---|
| `append(x)` | `results.append("PASS")` | adds an element at the end |
| `extend(other)` | `all_items.extend(new)` | adds all the elements of another list |
| `insert(i, x)` | `steps.insert(0, "login")` | inserts at position `i` |
| `remove(x)` | `tests.remove("t1")` | removes the first occurrence of the value (`ValueError` if missing) |
| `pop()` / `pop(i)` | `last = queue.pop()` | removes and returns an element |
| `index(x)` | `columns.index("Status")` | position of the first occurrence |
| `count(x)` | `statuses.count(500)` | how many times the value appears |
| `sort()` / `sorted(l)` | `sorted(prices)` | sorts in place / returns a new list |
| `x in my_list` | `"Admin" in roles` | checks membership (scans the list) |

::: tip 💡 QualiAdept Analogy: "The shopping list on the fridge"
A shopping list has an order (you write the items as they come to mind), you can cross an item off at any time, you can add another at the end, and nothing stops you from writing "Milk" twice. That is exactly how `list` behaves. And when you want "the third item", you count from the top of the sheet, that is, by **position**.
:::


#### 🕵️ The Tester's Eye: negative indexing for dynamic elements

When you test a table with pagination or "infinite scrolling", you often need to check the **last** row added. Instead of `rows[len(rows) - 1]`, write `rows[-1]`. It is shorter, more readable and does not let you get a `-1` wrong. Be careful, though: on an **empty** list, `rows[-1]` raises `IndexError`. A robust test first checks that the list is not empty (`assert rows, "The table has no rows"`), so that the error message says what really happened.

### 1.2 Sorting with `key`: how to order real data

![Photo 1 — An IBM 82 punched card sorter on display at the Computer History Museum](/images/sessions/python-for-testing/photos/py_s2_card_sorter.jpg)
<span class="image-caption">**Photo 1** — An IBM 82 punched card sorter on display at the Computer History Museum. Before modern computers, "sorting by a column" was a mechanical operation: the cards went through the machine and dropped into the pocket matching the digit punched in the chosen column. Python's `key=` parameter does the same thing, but for any criterion and in a few microseconds. Source: leighklotz, Wikimedia Commons, licence CC BY 2.0.</span>

Data from APIs is rarely made of simple numbers. Most of the time you sort **dictionaries** by a field. The `key` parameter takes a function that says which criterion the comparison uses.

```python
orders = [
    {"id": "ORD-3", "total": 120.5, "created": "2026-03-02"},
    {"id": "ORD-1", "total": 980.0, "created": "2026-03-01"},
    {"id": "ORD-2", "total": 45.9,  "created": "2026-03-03"},
]

# sorted() returns a NEW list; the original stays unchanged
by_total = sorted(orders, key=lambda o: o["total"], reverse=True)
print([o["id"] for o in by_total])            # → ['ORD-1', 'ORD-3', 'ORD-2']

# ISO dates (YYYY-MM-DD) also sort correctly as text
by_date = sorted(orders, key=lambda o: o["created"])
print([o["id"] for o in by_date])             # → ['ORD-1', 'ORD-3', 'ORD-2']

# Checking that the UI shows the orders sorted by total, descending
totals_in_ui = [980.0, 120.5, 45.9]
assert totals_in_ui == sorted(totals_in_ui, reverse=True)
print("The UI sorting is correct")            # → The UI sorting is correct
```

The expression `lambda o: o["total"]` is a small, nameless function that takes an order and returns its total. We study real functions in Session 3; for now, remember the pattern `key=lambda element: criterion`.

> 💡 Did you know? Python's sort is **stable**: elements that are equal by the criterion keep their original order. That is why you can sort "in two passes": first by the secondary criterion, then by the main one. The algorithm is called **TimSort** and was written in 2002 by Tim Peters, the same author as "The Zen of Python" from Session 1. We will see in the Bonus Chapter that it, too, had a bug that stayed hidden for more than a decade.

![Photo 2 — Tim Peters at PyCon 2005, Washington DC](/images/sessions/python-for-testing/photos/py_s2_tim_peters.jpg)
<span class="image-caption">**Photo 2** — Tim Peters at PyCon 2005, Washington DC. One of the longest-standing contributors to Python, author of the TimSort algorithm (used by `sorted()` and `list.sort()`) and of "The Zen of Python" (`import this`). Source: Jhylton610, Wikimedia Commons, licence CC BY-SA 4.0.</span>

### 1.3 Names, aliases and copies: the shared-list trap

In Session 1 we learned that a variable is a **label** stuck on an object. With immutable types (`str`, `int`) this rarely matters. With lists and dictionaries, which can change, it matters a lot.

```python
base_data = ["admin", "editor"]
test_data = base_data           # NOT a copy: a second label on the same list
test_data.append("guest")
print(base_data)                # → ['admin', 'editor', 'guest']
print(test_data is base_data)   # → True

# Shallow copy: a new list with the same elements
copy_ = base_data.copy()        # equivalent: list(base_data) or base_data[:]
copy_.append("auditor")
print(base_data)                # → ['admin', 'editor', 'guest']
print(copy_)                    # → ['admin', 'editor', 'guest', 'auditor']
```

A shallow copy is not enough for **nested** data, such as JSON payloads. The new list still holds the same inner dictionaries:

```python
import copy

template = {"user": "ana", "roles": ["tester"]}
shallow = template.copy()
deep = copy.deepcopy(template)

shallow["roles"].append("admin")    # modifies the SHARED inner list
print(template["roles"])            # → ['tester', 'admin']
print(deep["roles"])                # → ['tester']
```

![Fig. 2 — Alias, shallow copy and deep copy](/images/sessions/python-for-testing/py_s2_en/fig02_alias_copy.png)
<span class="image-caption">**Fig. 2** — Alias, shallow copy and deep copy:</span>

- **Alias (`b = a`)**: two names, a single object. Any change is visible through both names.
- **Shallow copy (`a.copy()`)**: a new container, but the inner elements are the **same** objects. Enough for a list of numbers or strings.
- **Deep copy (`copy.deepcopy(a)`)**: copies everything recursively. Needed for JSON payload templates with lists and dictionaries inside.
- **For the tester**: a test data template modified "by accident" by one test makes the next test fail for no apparent reason. It is one of the most common causes of tests that pass alone but fail in the suite.

#### 🕵️ The Tester's Eye: `[[]] * 3` does not create three lists

An AI or a colleague in a hurry sometimes writes `results = [[]] * 3` to get "three empty lists", one per environment. They actually get **a single** list, referenced three times:

```python
wrong = [[]] * 3
wrong[0].append("FAIL")
print(wrong)                    # → [['FAIL'], ['FAIL'], ['FAIL']]

right = [[] for _ in range(3)]
right[0].append("FAIL")
print(right)                    # → [['FAIL'], [], []]
```

If you see a multiplication of lists that contain lists or dictionaries in a code review, stop and check.

### 1.4 Tuples (`tuple`): immutable contracts

A tuple is an ordered collection that **can no longer be modified** after creation: you cannot add, remove or replace elements. It looks like a limitation, but for an automation engineer it is a guarantee.

- **Defensive design**: a utility function cannot accidentally alter the connection coordinates or the base URLs.
- **Parametrisation in pytest**: tuples are the standard structure for "input data + expected result" in `@pytest.mark.parametrize` (Session 6).
- **Composite keys**: because they are immutable (and therefore *hashable*), tuples can be dictionary keys or set elements. Lists cannot.

```python
# Fixed server coordinates (host, port)
STAGING_SERVER = ("10.0.4.15", 8080)

# Unpacking a tuple into variables
host, port = STAGING_SERVER
print(f"Connecting to {host} on port {port}...")   # → Connecting to 10.0.4.15 on port 8080...

# Test data for a login: (email, password, expected HTTP status)
login_scenarios = [
    ("valid_user@qa.com", "Password123!", 200),
    ("blocked_user@qa.com", "Password123!", 403),
    ("invalid_user@qa.com", "Wrong", 401),
]
for email, password, expected_status in login_scenarios:
    print(f"Testing {email:<22} -> expecting HTTP {expected_status}")
# → Testing valid_user@qa.com      -> expecting HTTP 200
# → Testing blocked_user@qa.com    -> expecting HTTP 403
# → Testing invalid_user@qa.com    -> expecting HTTP 401

# Trying to modify a tuple
try:
    STAGING_SERVER[1] = 9090
except TypeError as e:
    print("TypeError -", e)   # → TypeError - 'tuple' object does not support item assignment
```

Unpacking also has a "starred" form, very handy when you receive rows with a variable number of columns:

```python
log_row = ("2026-03-14", "ERROR", "/api/v1/orders", "timeout", "retry=3")
date, level, *details = log_row
print(level, details)     # → ERROR ['/api/v1/orders', 'timeout', 'retry=3']

# A one-element tuple needs a comma!
single = ("smoke",)
not_a_tuple = ("smoke")
print(type(single).__name__, type(not_a_tuple).__name__)   # → tuple str
```

::: tip 💡 QualiAdept Analogy: "The printed boarding pass"
Your boarding pass shows your name, your seat and the gate. Once it is issued, you cannot change anything with a pen: if you want another seat, you get **another pass**. A tuple works the same way. And precisely because it does not change, security (the dictionary or the set) can check it instantly.
:::


![Photo 3 — A Western Airlines boarding pass from 1972](/images/sessions/python-for-testing/photos/py_s2_boarding_pass.jpg)
<span class="image-caption">**Photo 3** — A Western Airlines boarding pass from 22 August 1972, for flight 724 from Anchorage to Seattle, seat 12F. Flight, date and seat form a printed "tuple": they can no longer be changed once issued. Source: Western Airlines, Wikimedia Commons, public domain.</span>

### 1.5 Dictionaries (`dict`): the heart of API data

The dictionary is the undisputed king of backend testing. Every REST endpoint sends and receives JSON, and `json.loads()` turns a JSON object straight into a Python dictionary. We look at the `json` module in detail in Session 3; here we work directly with the resulting dictionary.

```python
# An API response, represented as a Python dictionary
api_response = {
    "status": "success",
    "data": {
        "user_id": 9921,
        "username": "qa_master",
        "email": "master@qualiadept.ro",
        "roles": ["tester", "admin"],
    },
    "meta": {"request_duration_ms": 48.2},
}

# 1. Accessing nested values
print(api_response["data"]["user_id"])         # → 9921
print(api_response["data"]["roles"][0])        # → tester

# 2. Defensive access with .get(): a default value instead of KeyError
print(api_response["data"].get("avatar_url", "https://default.avatar/png"))  # → https://default.avatar/png
print(api_response.get("missing_key"))         # → None

# 3. Iterating over keys and values
for key, value in api_response["data"].items():
    print(f"{key:<9} = {value}")
# → user_id   = 9921
# → username  = qa_master
# → email     = master@qualiadept.ro
# → roles     = ['tester', 'admin']
```

![Fig. 3 — A JSON response seen as a tree of dicts and lists](/images/sessions/python-for-testing/py_s2_en/fig03_json_tree.png)
<span class="image-caption">**Fig. 3** — A JSON response seen as a tree of dicts and lists:</span>

- **Every `{ }` in JSON** becomes a `dict`; every `[ ]` becomes a `list`.
- **The path to a value** is a sequence of keys and indexes: `response["data"]["roles"][0]`.
- **Every step can fail**: a missing key raises `KeyError`, an index that is too large raises `IndexError`, and an unexpected `None` raises `TypeError`.
- **For the tester**: with deep JSON, check the structure first (the keys exist, the types are right), then the values. Otherwise the test crashes with a technical error instead of reporting a business defect.

#### ⚠️ The `KeyError` trap in automated suites

In manual testing, if a field is missing from the JSON you notice it with the naked eye. In Python, if you write `response["user"]["token"]` and `"token"` is missing, the program raises `KeyError` immediately and the test stops **before** your assertions can explain what business defect appeared.

```python
response = {"user": {"id": 7, "name": "Ana"}}     # the "token" field is missing

try:
    token = response["user"]["token"]
except KeyError as e:
    print("KeyError:", e)          # → KeyError: 'token'

# The defensive version, with a message that says exactly what is missing
user = response.get("user", {})
missing = [field for field in ("id", "name", "token") if field not in user]
print("Missing fields:", missing)  # → Missing fields: ['token']
```

Practical rule: use `[key]` for **mandatory** fields (you want to know immediately if they are missing, but through an assertion with a clear message) and `.get(key, default)` for **optional** fields.

### 1.6 Building and updating dictionaries

A dictionary can be built step by step or from a template. In API tests this usually means: you start from a valid payload and change one field per negative scenario.

```python
valid_payload = {"title": "Clean Code", "author": "R. Martin", "available": True}

# The | operator (Python 3.9+) merges dictionaries and returns a NEW one
payload_without_title = valid_payload | {"title": ""}
print(payload_without_title["title"] == "", valid_payload["title"])   # → True Clean Code

# update() modifies the dictionary in place
config = {"base_url": "https://staging.qualiadept.eu", "timeout": 5}
config.update({"timeout": 10, "retries": 3})
print(config)    # → {'base_url': 'https://staging.qualiadept.eu', 'timeout': 10, 'retries': 3}

# setdefault(): creates the key only if it does not exist, then returns it
errors_per_page = {}
errors_per_page.setdefault("/login", []).append("disabled button")
errors_per_page.setdefault("/login", []).append("missing message")
print(errors_per_page)   # → {'/login': ['disabled button', 'missing message']}

# Key order is preserved (Python 3.7+), but equality IGNORES order
print({"a": 1, "b": 2} == {"b": 2, "a": 1})   # → True
```

> 💡 Did you know? Since Python 3.7, dictionaries are guaranteed to preserve the insertion order of keys. Still, two dictionaries with the same key–value pairs are **equal** regardless of order. For a test this is good news: you compare a JSON response with the expected value without caring about the order in which the server sent the fields.

### 1.7 Sets (`set`): uniqueness and instant lookup

A set is an **unordered** collection of **unique** elements. It removes duplicates automatically and answers the question "is this element here?" almost instantly. For a tester, sets are ideal for detecting duplicates, comparing expected and actual permissions, and finding the items missing from a menu.

```python
# 1. Automatically removing duplicates from a dropdown
dropdown_options = ["Romania", "Germany", "France", "Romania", "Germany", "Spain"]
unique_countries = set(dropdown_options)
print(len(dropdown_options), len(unique_countries))   # → 6 4
print(sorted(unique_countries))                        # → ['France', 'Germany', 'Romania', 'Spain']

# 2. Set operations used in assertions
expected_links = {"Home", "Courses", "Practice", "Profile", "Logout"}
links_in_ui = {"Home", "Courses", "Profile", "Logout", "Beta"}

print(expected_links - links_in_ui)        # → {'Practice'}
print(links_in_ui - expected_links)        # → {'Beta'}
print(len(expected_links & links_in_ui))   # → 4
print(sorted(expected_links ^ links_in_ui))   # → ['Beta', 'Practice']
```

![Fig. 4 — Set operations applied to a navigation menu](/images/sessions/python-for-testing/py_s2_en/fig04_set_operations.png)
<span class="image-caption">**Fig. 4** — Set operations applied to a navigation menu:</span>

- **The difference `A - B`**: what was expected but is missing from the UI (a "missing functionality" defect).
- **The reverse difference `B - A`**: what appears in the UI but was not in the spec (a "Beta" link forgotten in production).
- **The intersection `A & B`**: the correct elements, present in both.
- **The symmetric difference `A ^ B`**: all the mismatches, in both directions. A single assertion `assert not (A ^ B)` checks the whole menu.
- **Careful**: a set has no order. To print the result identically on every run, convert it with `sorted()`.

#### 🕵️ The Tester's Eye: why we print sets with `sorted()`

Have you noticed that we used `sorted()` almost everywhere with the sets above? The order in which Python prints the elements of a set of **strings** can change from one run to the next, because it depends on each string's *hash* value, and Python deliberately "shuffles" it on every start (we will see why in the Bonus Chapter). A test that compares `str(set_of_roles)` with a fixed string will pass today on your laptop and fail tomorrow in CI. Compare sets with sets (`assert actual == expected`) or sorted lists with sorted lists, never their text representation.

::: tip 💡 QualiAdept Analogy: "The VIP guest list"
At the entrance to a private event, the bouncer has a guest list. No name appears twice, and the bouncer does not read the list from top to bottom for every person: he checks on the spot whether the name is there. Nobody cares about the order of the names. That is a `set`. And the question "who was invited but did not come?" is simply `invited - present`.
:::


---

#### 🧪 Reflection Exercise

Think of the last table you tested manually (a list of orders, of employees in OrangeHRM or of books in a catalogue). Which data structure would you choose for: (1) the table rows, (2) a single row, (3) the expected column headers, (4) the set of allowed statuses? Justify each choice in one sentence, using the words "order", "modification", "uniqueness" or "lookup by key".

### ⚡ Hands-On Mini-Lab: Safe JSON Extraction (`dict.get`)

<PythonCompiler
  challenge-id="py-s2-q1"
  title="Mini-Lab: Safe JSON Payload Extraction"
  description="Extract the user role from payload[&quot;user&quot;][&quot;role&quot;] without raising KeyError when keys are missing. Return &quot;guest&quot; as the default."
  :initial-code="quick1Initial"
  :test-cases="quick1TestCases"
  :solution="quick1Solution"
  hint="Use (payload.get(&quot;user&quot;) or {}).get(&quot;role&quot;, &quot;guest&quot;)."
/>

---

## Chapter 2: The QualiAdept Decision Matrix 🧭

::: info 🧠 Perspective
In manual testing you choose the right tool for each check: an Excel table for test data, a checklist for a smoke test, a screenshot for a visual bug. In code, choosing the right data structure is exactly the same reflex. A wrong choice does not necessarily stop the code from working. It makes it slow, fragile or hard to read, and in automation all three cost just as much: tests that take too long, that fail at random, or that nobody wants to maintain.
:::


### 2.1 The comparison matrix

| Structure | Syntax | Ordered? | Mutable? | Duplicates? | Main role in QA Automation |
|---|---|---|---|---|---|
| List (`list`) | `[1, 2, 3]` | ✅ Yes | ✅ Yes | ✅ Yes | web table rows, search results, the steps of a scenario |
| Tuple (`tuple`) | `(1, 2, 3)` | ✅ Yes | ❌ No | ✅ Yes | parametrised test cases, DB coordinates, immutable settings |
| Dictionary (`dict`) | `{"a": 1}` | ✅ Yes* | ✅ Yes | keys ❌ / values ✅ | JSON payloads and responses, configuration, mappings |
| Set (`set`) | `{1, 2, 3}` | ❌ No | ✅ Yes | ❌ No | uniqueness, missing permissions, fast lookups |

\* Since Python 3.7, dictionaries preserve insertion order.

![Fig. 5 — The QualiAdept Decision Matrix as a question tree](/images/sessions/python-for-testing/py_s2_en/fig05_decision_tree.png)
<span class="image-caption">**Fig. 5** — The QualiAdept Decision Matrix as a question tree:</span>

- **First question**: do you look things up by a **key** (a field name, an ID)? Then you need a `dict`.
- **Second**: does it only matter whether an element **exists** or what is **missing**, and duplicates make no sense? Then choose a `set`.
- **Third**: must the data stay **unchanged** (a test case, a host–port pair)? Then choose a `tuple`.
- **Otherwise**: you have a sequence that grows, gets sorted or filtered, so a `list`.
- **Combinations are normal**: a list of dictionaries (the response of a "list" endpoint), a dictionary of lists (errors grouped by page), a set of tuples (unique email–role pairs).

### 2.2 Why it matters: lookup in a list vs. in a set

The `in` operator looks the same for a list and for a set, but behind it completely different things happen. In a list, Python checks the elements **one by one**, from the first to the last. In a set (and with dictionary keys), Python computes the value's *hash* and jumps straight to the right "drawer". In computer science terms, a list lookup has **O(n)** complexity (it grows with the list), and a set lookup is **O(1)** on average (it stays almost constant).

```python
import timeit

id_list = list(range(100_000))
id_set = set(id_list)
target = 99_999                      # worst case for the list: the last element

list_time = timeit.timeit(lambda: target in id_list, number=100)
set_time = timeit.timeit(lambda: target in id_set, number=100)
print(target in id_list, target in id_set)   # → True True
print(set_time < list_time)                  # → True
```

We measured the same lookup for collections of different sizes. The exact numbers depend on the computer, but the ratio says it all:

| Elements | Lookup in `list` | Lookup in `set` | How many times faster |
|---|---|---|---|
| 1,000 | ≈ 6 µs | ≈ 0.05 µs | ≈ 110× |
| 10,000 | ≈ 67 µs | ≈ 0.05 µs | ≈ 1,250× |
| 100,000 | ≈ 0.6 ms | ≈ 0.05 µs | ≈ 11,000× |
| 1,000,000 | ≈ 6 ms | ≈ 0.06 µs | ≈ 100,000× |

![Fig. 6 — List lookup grows linearly; set lookup stays constant](/images/sessions/python-for-testing/py_s2_en/fig06_membership_timing.png)
<span class="image-caption">**Fig. 6** — List lookup grows linearly; set lookup stays constant:</span>

- **The axes are logarithmic**: each step means ten times more.
- **The list line climbs** with the number of elements: ten times more data, ten times more time.
- **The set line is flat**: a million IDs are looked up as fast as a thousand.
- **For the tester**: 6 ms looks like nothing, but in a reconciliation that checks 100,000 orders against 100,000 invoices, the difference is between **a few seconds** and **a few hours**. When you compare large collections, turn one of them into a set first.

![Photo 4 — Donald Knuth at the Computer History Museum, 2011](/images/sessions/python-for-testing/photos/py_s2_knuth.jpg)
<span class="image-caption">**Photo 4** — Donald Knuth at the opening of the Computer History Museum's "Revolution" exhibition in 2011. The author of "The Art of Computer Programming", Knuth popularised the rigorous analysis of algorithms and the big-O notation (O(n), O(1)) we use today to compare lookups in a list and in a set. Volume 3 of the series is devoted entirely to sorting and searching. Source: vonguard, Wikimedia Commons, licence CC BY-SA 2.0.</span>

::: tip 💡 QualiAdept Analogy: "The phone book vs. the list on the fridge"
To find a name on the shopping list on the fridge, you read every line until you find it. In an alphabetical phone book, you open straight at the right letter. A `dict` and a `set` are even better than the phone book: the *hash* function tells you the exact page on the first try, without searching.
:::


![Photo 5 — A telephone and a phone directory at the University of Alberta, 1943](/images/sessions/python-for-testing/photos/py_s2_phonebook.jpg)
<span class="image-caption">**Photo 5** — A telephone and a phone directory at the University of Alberta, in April 1943. The phone book is the analogue ancestor of the dictionary: you look up by name (the key) and find the number (the value) without reading every page. Source: University of Alberta Archives (UAA-1972-058-974), unknown author, Wikimedia Commons, public domain.</span>

### 2.3 What can be a dictionary key or a set element?

Only **hashable** objects (in practice: immutable ones) can be dictionary keys or set elements: `str`, `int`, `float`, `bool`, `None`, `tuple` (if its elements are immutable too) and `frozenset`. A list or a dictionary cannot.

```python
coverage = {}
coverage[("Chrome", "Windows")] = "PASS"          # tuple as a composite key: OK
coverage[("Firefox", "Linux")] = "FAIL"
print(coverage[("Chrome", "Windows")])            # → PASS

try:
    coverage[["Safari", "macOS"]] = "PASS"        # list as a key: not allowed
except TypeError as e:
    print("TypeError:", e)                        # → TypeError: unhashable type: 'list'

# frozenset: an immutable set, handy as a key for a combination of permissions
roles = {frozenset({"read", "write"}): "editor", frozenset({"read"}): "viewer"}
print(roles[frozenset({"write", "read"})])        # → editor
```

#### 🕵️ The Tester's Eye: the compatibility matrix as a dictionary

A browser × operating system compatibility matrix is really a dictionary with tuple keys. You can instantly find which combinations are missing from the run report by comparing the **set** of expected keys with the set of reported keys. That turns a 30-minute manual check in Excel into a one-line assertion.

### ⚡ Hands-On Mini-Lab: Detecting Duplicate Test IDs (`set`)

<PythonCompiler
  challenge-id="py-s2-q2"
  title="Mini-Lab: Detecting Duplicate Test IDs with Set"
  description="Given a list of executed test IDs, return a sorted list of IDs that appear more than once."
  :initial-code="quick2Initial"
  :test-cases="quick2TestCases"
  :solution="quick2Solution"
  hint="Track two sets: seen and duplicates, then return sorted(duplicates)."
/>

---

## Chapter 3: Control Flow & Logical Operators 🔀

::: info 🧠 Perspective
Automated testing is, at its core, decision-making: if the status is 200, we validate the data; if it is 422, we check the error message; otherwise, the test fails immediately. In Masterclass QA Manual, Session 5, we built **decision tables** for an ATM. An `if` / `elif` / `else` chain is exactly a decision table written in code: every branch is a rule, and the order of the rules matters. Understanding how Python evaluates conditions saves you from false assertions and makes scripts easy to read.
:::


### 3.1 `if`, `elif`, `else`: routing an HTTP response

```python
def classify_status(code: int) -> str:
    if 200 <= code < 300:           # comparisons can be chained, as in maths
        return "success"
    elif code in (301, 302, 307, 308):
        return "redirect"
    elif 400 <= code < 500:
        return "client error"
    elif code >= 500:
        return "server error"
    else:
        return "unknown"

for code in (200, 201, 302, 404, 422, 503, 99):
    print(code, "->", classify_status(code))
# → 200 -> success
# → 201 -> success
# → 302 -> redirect
# → 404 -> client error
# → 422 -> client error
# → 503 -> server error
# → 99 -> unknown
```

![Fig. 7 — The if / elif / else chain as a decision table for an HTTP response](/images/sessions/python-for-testing/py_s2_en/fig07_if_elif_flow.png)
<span class="image-caption">**Fig. 7** — The if / elif / else chain as a decision table for an HTTP response:</span>

- **Conditions are evaluated from top to bottom.** The first true condition wins, and the rest are not checked.
- **Order matters**: if you put `code >= 400` before `code >= 500`, a 503 would be misclassified as a "client error".
- **The `else` branch** catches everything you did not foresee. In a test, that is the place for a `raise` or an `assert False` with a message, not a silent `pass`.
- **For the tester**: the BVA boundary values (199, 200, 299, 300, 399, 400, 499, 500) are exactly the cases that check whether these branches were written correctly.

### 3.2 Truthiness: Python evaluates collections directly

In Session 1 we saw *truthy* and *falsy* values. For collections the rule is simple: **an empty collection is false, one with at least one element is true**. There is no need for `if len(results) > 0:`.

| *Falsy* values (evaluate to `False`) | *Truthy* values (evaluate to `True`) |
|---|---|
| `0`, `0.0` | any non-zero number (`1`, `-5`, `3.14`) |
| `""` (empty string) | non-empty string (`"admin"`, even `" "`) |
| `[]`, `()` (empty sequences) | sequences with at least one element (`["value"]`) |
| `{}` (empty dictionary) | dictionary with data (`{"id": 1}`) |
| `set()` (empty set) | populated set (`{"element"}`) |
| `None` | any other object |

```python
recorded_errors = []

# Instead of: if len(recorded_errors) == 0:
if not recorded_errors:
    print("Test passed: no errors were recorded!")   # → Test passed: no errors were recorded!
else:
    print(f"Test failed with errors: {recorded_errors}")

# Careful: {} creates an empty dictionary, not an empty set!
print(type({}).__name__, type(set()).__name__)       # → dict set
```

### 3.3 The logical operators `and`, `or`, `not` and membership with `in`

```python
status_code = 200
response_time_sec = 0.45

if status_code == 200 and response_time_sec < 1.0:
    print("The functional and performance SLA is met!")
# → The functional and performance SLA is met!

error_banner = "Account locked: you exceeded the maximum number of attempts (Code: AUTH_09)"
if "locked" in error_banner and "AUTH_09" in error_banner:
    print("The correct security banner is displayed.")
# → The correct security banner is displayed.

allowed_roles = ["admin", "super_admin", "auditor"]
current_role = "tester"
if current_role not in allowed_roles:
    print(f"Access restricted for role: {current_role}")
# → Access restricted for role: tester
```

The `in` operator means different things depending on the collection, and the difference often surprises beginners:

| Expression | What it checks |
|---|---|
| `"locked" in text` | whether the text contains the **substring** `"locked"` |
| `"admin" in my_list` | whether the list has an element **equal** to `"admin"` |
| `"email" in my_dict` | whether the dictionary has the **key** `"email"` (not the value!) |
| `"read" in permission_set` | whether the set contains the element (instantly) |

```python
user = {"email": "ana@qa.ro", "role": "admin"}
print("email" in user)            # → True
print("ana@qa.ro" in user)        # → False
print("ana@qa.ro" in user.values())   # → True
print("adm" in "admin", "adm" in ["admin"])   # → True False
```

### 3.4 Short-circuiting: `and` and `or` return values, not just `True`/`False`

Python evaluates `and` and `or` from left to right and stops as soon as it knows the result. What is more, the expression does not necessarily return `True` or `False`, but **the last value evaluated**.

```python
print(0 or "default")               # → default
print("" or None or "last")         # → last
print("admin" and "access granted") # → access granted
print([] and "never reached")       # → []

# Classic guard: first check we have a dictionary, then that it has the key
response = None
print(response is not None and response.get("token") == "abc")   # → False
```

![Fig. 8 — Short-circuiting: Python stops at the first value that decides the result](/images/sessions/python-for-testing/py_s2_en/fig08_short_circuit.png)
<span class="image-caption">**Fig. 8** — Short-circuiting: Python stops at the first value that decides the result:</span>

- **`A and B`**: if `A` is false, the result is `A`, and `B` is **never evaluated**. That is how we avoid the `AttributeError` in the `response is not None and response.get(...)` example.
- **`A or B`**: if `A` is true, the result is `A`; otherwise it is `B`. Hence the idiom `value = from_config or "default"`.
- **The trap**: `timeout = settings.get("timeout") or 30` also turns a legitimate `0` into 30, because `0` is *falsy*. For fields where 0 or `""` are valid values, use `.get("timeout", 30)` or an explicit comparison with `None`.

#### 🕵️ The Tester's Eye: an `or` that hides a defect

A test checks the discount applied at checkout: `discount = response.get("discount") or 0`. If the server sends `"discount": null` (a defect: the field should have been filled in), the test sees `0` and reports "no discount", so it passes. If the server sends `"discount": 0` (correct), it also sees `0`. The two situations, one right and one wrong, have become identical. When the absence of a value is itself a bug, check explicitly: `assert response.get("discount") is not None, "The discount field is missing"`.

### 3.5 `any()` and `all()`: assertions on a whole collection

Two built-in functions turn a question about a collection into a single `True` or `False`:

- `all(...)`: do **all** the elements meet the condition? (true for an empty collection too!)
- `any(...)`: does **at least one** meet it?

```python
products = [
    {"name": "Laptop Pro", "price": 1200, "in_stock": True},
    {"name": "Mouse", "price": 25, "in_stock": False},
    {"name": "4K Monitor", "price": 450, "in_stock": True},
]
print(all(p["price"] > 0 for p in products))    # → True
print(any(not p["in_stock"] for p in products)) # → True
print(all(p["in_stock"] for p in products))     # → False

# The trap: all() on an empty list is True (there is no counter-example)
print(all(p["price"] > 0 for p in []))          # → True
```

The last line is a real trap: if the API returns an empty list by mistake, `assert all(...)` **passes**. A robust test first checks that the list has elements: `assert products and all(...)`.

### 3.6 The conditional expression and `match` (Python 3.10+)

For a simple choice between two values there is the short form `value_if_yes if condition else value_if_no`:

```python
time_ms = 850
label = "SLOW" if time_ms > 500 else "OK"
print(label)             # → SLOW
```

For more options, Python 3.10 introduced the `match` statement, which compares a value against several **patterns**. It is much more than a `switch`: it can also "unpack" the structure of a dictionary.

```python
def interpret(response: dict) -> str:
    match response:
        case {"status": 200, "data": {"token": str(token)}}:
            return f"authenticated, {len(token)}-character token"
        case {"status": 401 | 403}:
            return "access denied"
        case {"status": int(code)} if code >= 500:
            return f"server error {code}"
        case _:
            return "unexpected response"

print(interpret({"status": 200, "data": {"token": "abc123"}}))   # → authenticated, 6-character token
print(interpret({"status": 403}))                                # → access denied
print(interpret({"status": 502, "error": "bad gateway"}))        # → server error 502
print(interpret({"status": 200, "data": {}}))                    # → unexpected response
```

Note the last case: a 200 response **without** a token does not match the first pattern and ends up in `case _`. The pattern checks the status **and** the structure of the response at the same time, which is exactly what we want in an API contract test.

::: tip 💡 QualiAdept Analogy: "Triage in the emergency room"
In the emergency room, the nurse does not treat patients in order of arrival, but according to a list of criteria checked **in order**: cardiac arrest, then bleeding, then fracture, then everything else. The first criterion that matches decides. An `if` / `elif` chain or a `match` works exactly like that. If you put "headache" before "cardiac arrest", the system does not crash, but it makes dangerous decisions. The order of the rules is part of the logic.
:::


#### 🧪 Reflection Exercise

Write (on paper or in the compiler) an `if` / `elif` / `else` chain that classifies an API response time as "fast" (under 200 ms), "acceptable" (200–999 ms) and "slow" (1000 ms or more). Then list the boundary values you would test according to BVA from QA Manual, Session 5. How many test cases do you get? What happens with a negative value or with `None`?

## Chapter 4: Loops and List Comprehensions 🔁

::: info 🧠 Perspective
A manual tester checks 20 rows of a table and gets tired. A script checks 20,000 and never gets tired. The loop makes the difference. But the loop is also where most of the subtle bugs in test code appear: a skipped row, a loop that stops too early, an endless wait. In this chapter we learn to iterate over data in a "pythonic" way, without manually managed counters, and to write loops that stop exactly when they should.
:::


### 4.1 The `for` loop: iterating over a collection

In Python, `for` does not count from 0 to n as in other languages. It goes directly through the **elements** of the collection:

```python
statuses = [200, 200, 500, 201, 404]
errors = 0
for code in statuses:
    if code >= 400:
        errors += 1
print(f"{errors} errors out of {len(statuses)} requests")   # → 2 errors out of 5 requests

# Iterating over a dictionary: by key, by default
latencies_ms = {"/login": 120, "/orders": 870, "/search": 1430}
for endpoint, ms in latencies_ms.items():
    if ms > 1000:
        print(f"Slow endpoint: {endpoint} ({ms} ms)")   # → Slow endpoint: /search (1430 ms)

# range(): when you really need numbers
for page in range(1, 4):
    print(f"/api/orders?page={page}", end="  ")
print()
# → /api/orders?page=1  /api/orders?page=2  /api/orders?page=3
```

### 4.2 `enumerate()`: numbering the iterations

When you iterate over the rows of a table in the browser, you need the row number to report exactly where the test failed. Do not manage a counter by hand (`i = 0` … `i += 1`). Use `enumerate()`:

```python
user_rows = ["Ion Popescu - Active", "Maria Ionescu - Inactive", "George Radu - Active"]

for index, row in enumerate(user_rows, start=1):
    print(f"Row #{index}: validating -> {row}")
# → Row #1: validating -> Ion Popescu - Active
# → Row #2: validating -> Maria Ionescu - Inactive
# → Row #3: validating -> George Radu - Active
```

The `start=1` parameter matters: users and your QA Manual colleagues count rows from 1, not from 0. A report saying "row 0 is wrong" creates confusion at triage.

### 4.3 `zip()`: comparing two collections side by side

`zip()` walks through two (or more) collections at the same time, element by element. It is the perfect tool for comparing the expected headers with the ones displayed, or the values in the UI with the ones from the API.

```python
expected_headers = ["ID", "Client", "Amount", "Status"]
displayed_headers = ["ID", "Client", "Total", "Status"]

differences = []
for position, (expected, found) in enumerate(zip(expected_headers, displayed_headers), start=1):
    if expected != found:
        differences.append(f"column {position}: expected '{expected}', found '{found}'")
print(differences)   # → ["column 3: expected 'Amount', found 'Total'"]
```

The LMS version uses `assert expected == found` directly inside the loop. It works, but it stops at the **first** difference. Collecting all the differences in a list and making a single assertion at the end (`assert not differences, differences`) gives you a complete report from a single run, which shortens the triage cycle considerably.

#### ⚠️ The trap: `zip()` stops at the shortest collection

```python
expected = ["ID", "Client", "Amount", "Status"]
displayed = ["ID", "Client", "Amount"]       # the Status column is missing from the UI!

print(all(a == b for a, b in zip(expected, displayed)))   # → True

# Python 3.10+: strict=True turns a length difference into an error
try:
    list(zip(expected, displayed, strict=True))
except ValueError as e:
    print("ValueError:", e)   # → ValueError: zip() argument 2 is shorter than argument 1
```

The first assertion **passes**, even though a column is missing. It is a classic false positive. In tests that compare collections, use `zip(..., strict=True)` or check the lengths first.

![Fig. 9 — zip() pairs elements; without strict=True the surplus vanishes silently](/images/sessions/python-for-testing/py_s2_en/fig09_zip_strict.png)
<span class="image-caption">**Fig. 9** — zip() pairs elements; without strict=True the surplus vanishes silently:</span>

- **Each pair** is made of the elements at the same position in the two lists.
- **The "Status" column** has no partner, so a plain `zip()` simply ignores it.
- **`strict=True`** raises `ValueError` exactly when one list ends before the other.
- **For the tester**: every "element by element" comparison must also check that the number of elements is the same. Otherwise you only test the "common prefix".

### 4.4 `break`, `continue` and the loop's `else` clause

- `continue` jumps to the next iteration (for example, you skip header or total rows);
- `break` stops the loop completely (for example, you found the element you were looking for);
- `else`, placed after a loop, runs **only if the loop finished without `break`**. It sounds odd, but it is perfect for "search and report if not found".

```python
rows = ["--- header ---", "ORD-1 PAID", "ORD-2 PENDING", "--- total ---", "ORD-3 FAILED"]

for row in rows:
    if row.startswith("---"):
        continue                       # skip the decorative rows
    if row.endswith("FAILED"):
        print("First failed order:", row.split()[0])   # → First failed order: ORD-3
        break
else:
    print("No failed order")

# The same search on data without failures: the else branch runs
for row in ["ORD-7 PAID", "ORD-8 PAID"]:
    if row.endswith("FAILED"):
        break
else:
    print("No failed order")           # → No failed order
```

### 4.5 The `while` loop: polling with a time limit

`while` repeats a block **as long as** a condition is true. In automation we use it mostly for **polling**: we periodically ask a system whether it has finished an asynchronous operation (an export, a payment, a processing job). Golden rule: every `while` in test code must have a **limit**. Without one, a stuck system also blocks your CI pipeline for hours.

```python
# We simulate a service that finishes the export on the 4th query
server_responses = iter(["QUEUED", "RUNNING", "RUNNING", "DONE"])

def export_status():
    return next(server_responses, "DONE")

attempts, max_attempts = 0, 10
status = export_status()
while status != "DONE" and attempts < max_attempts:
    attempts += 1
    print(f"Attempt {attempts}: {status}, waiting...")
    # in a real test: time.sleep(interval)
    status = export_status()

assert status == "DONE", f"The export did not finish after {max_attempts} attempts"
print(f"Export finished after {attempts} retries")
# → Attempt 1: QUEUED, waiting...
# → Attempt 2: RUNNING, waiting...
# → Attempt 3: RUNNING, waiting...
# → Export finished after 3 retries
```

![Fig. 10 — Anatomy of a safe polling loop](/images/sessions/python-for-testing/py_s2_en/fig10_polling_loop.png)
<span class="image-caption">**Fig. 10** — Anatomy of a safe polling loop:</span>

- **The success condition** (`status != "DONE"`) stops the loop when the system has finished.
- **The limit** (`attempts < max_attempts` or a deadline in seconds) stops the loop when the system no longer responds.
- **The pause between attempts** (`time.sleep`) protects the server from a "barrage" of requests.
- **The assertion after the loop** makes the difference between "it finished" and "we gave up". Without it, the test would carry on as if the export had succeeded.
- **Next**: in Session 9 we will see that Selenium's `WebDriverWait` is exactly this loop, packaged professionally.

#### 🕵️ The Tester's Eye: `time.sleep(10)` is not a strategy

The most common "fix" for a flaky test is a fixed pause: `time.sleep(10)`. If the system answers in 2 seconds, you waste 8 seconds on every run. If it answers in 11, the test still fails. A time-boxed poll waits **exactly as long as needed** and reports clearly when the limit was exceeded. Across a suite of 300 tests, the difference is tens of minutes on every CI run.

### 4.6 List comprehensions: the "pythonic" superpower

A *list comprehension* builds a new list from another collection, in a single clear line: `[expression for element in collection if condition]`. In QA you use it constantly to extract one field from a list of dictionaries received from the backend.

```python
api_products = [
    {"id": 101, "name": "Laptop Pro", "price": 1200, "in_stock": True},
    {"id": 102, "name": "Wireless Mouse", "price": 25, "in_stock": False},
    {"id": 103, "name": "4K Monitor", "price": 450, "in_stock": True},
    {"id": 104, "name": "USB-C Hub", "price": 45, "in_stock": True},
]

# 1. The classic version (4 lines)
available_names = []
for p in api_products:
    if p["in_stock"]:
        available_names.append(p["name"])

# 2. The same logic as a list comprehension (1 line)
available_names = [p["name"] for p in api_products if p["in_stock"]]
print(available_names)   # → ['Laptop Pro', '4K Monitor', 'USB-C Hub']

# 3. Prices above 50
print([p["price"] for p in api_products if p["price"] > 50])   # → [1200, 450]

# 4. Transformation without a filter: price with 19% VAT, rounded to 2 decimals
print([round(p["price"] * 1.19, 2) for p in api_products])     # → [1428.0, 29.75, 535.5, 53.55]
```

![Fig. 11 — Anatomy of a list comprehension](/images/sessions/python-for-testing/py_s2_en/fig11_comprehension_anatomy.png)
<span class="image-caption">**Fig. 11** — Anatomy of a list comprehension:</span>

- **The expression** (`p["name"]`): what you put in the new list for each element.
- **The source** (`for p in api_products`): where the elements come from.
- **The filter** (`if p["in_stock"]`): optional, decides which elements get in.
- **The equivalence**: any comprehension can be rewritten as a `for` loop with `append`. If a comprehension no longer fits readably on one line or has two levels of `if`, write the classic loop. Readability beats "elegance".

### 4.7 Dict and set comprehensions, plus generator expressions

The same syntax works for dictionaries and sets too:

```python
# The same products as in the previous example
api_products = [
    {"id": 101, "name": "Laptop Pro", "price": 1200, "in_stock": True},
    {"id": 102, "name": "Wireless Mouse", "price": 25, "in_stock": False},
    {"id": 103, "name": "4K Monitor", "price": 450, "in_stock": True},
    {"id": 104, "name": "USB-C Hub", "price": 45, "in_stock": True},
]

# dict comprehension: an id -> product index, for instant lookup
product_index = {p["id"]: p for p in api_products}
print(product_index[103]["name"])      # → 4K Monitor

# dict comprehension: inverting a code -> message mapping
messages = {404: "Not Found", 500: "Server Error"}
print({text: code for code, text in messages.items()})   # → {'Not Found': 404, 'Server Error': 500}

# set comprehension: the unique email domains in the test data
emails = ["ana@qa.ro", "dan@QA.ro", "ion@test.com", "eva@qa.ro"]
print(sorted({e.split("@")[1].lower() for e in emails}))   # → ['qa.ro', 'test.com']

# generator expression: like a comprehension, but without building the list in memory
print(sum(p["price"] for p in api_products if p["in_stock"]))   # → 1695
```

A **generator** (round brackets, or directly inside a function such as `sum`, `any`, `all`, `max`) produces values one at a time, on demand. For a log file with millions of lines, that is the difference between a script that runs and one that runs out of memory.

### 4.8 `Counter` and `defaultdict`: detecting anomalies

The standard `collections` module has two tools a tester will use very often.

```python
from collections import Counter, defaultdict

# Counter: the frequency of each value
codes = [200, 200, 500, 201, 200, 503, 500, 200]
frequencies = Counter(codes)
print(frequencies.most_common(2))      # → [(200, 4), (500, 2)]
print(frequencies[404])                # → 0

# Detecting duplicates: elements with a frequency greater than 1
imported_emails = ["ana@qa.ro", "dan@qa.ro", "ana@qa.ro", "eva@qa.ro", "dan@qa.ro"]
duplicates = sorted(e for e, n in Counter(imported_emails).items() if n > 1)
print(duplicates)                      # → ['ana@qa.ro', 'dan@qa.ro']

# defaultdict: grouping without setdefault() and without KeyError
requests_log = [("/login", 120), ("/orders", 870), ("/login", 95), ("/orders", 1430)]
by_endpoint = defaultdict(list)
for endpoint, ms in requests_log:
    by_endpoint[endpoint].append(ms)
print(dict(by_endpoint))               # → {'/login': [120, 95], '/orders': [870, 1430]}
print({ep: max(v) for ep, v in by_endpoint.items()})   # → {'/login': 120, '/orders': 1430}
```

![Fig. 12 — From a raw list to a report: Counter and grouping with defaultdict](/images/sessions/python-for-testing/py_s2_en/fig12_counter_grouping.png)
<span class="image-caption">**Fig. 12** — From a raw list to a report: Counter and grouping with defaultdict:</span>

- **The raw list** of HTTP codes or emails is hard for a human to read.
- **`Counter`** turns it into a frequency table: you immediately see the dominant code and the duplicates.
- **`defaultdict(list)`** groups values by a key (here, the endpoint), creating the empty list automatically on first use.
- **For the tester**: these two tools turn a 50,000-line log into a five-line report: how many errors, on which endpoint, how slow. Exactly what a run report needs.

::: tip 💡 QualiAdept Analogy: "The sorter at the post office"
Picture a post office clerk who receives a bag of mixed letters. He does not read their contents: he only looks at the postcode on the envelope and puts the letter in the right pigeonhole. If there is no pigeonhole yet for a code, he opens one on the spot. That is what `defaultdict(list)` does. And at the end of the day, his colleague counts how many letters are in each pigeonhole: that is `Counter`.
:::


### ⚡ Hands-On Mini-Lab: Filtering Failed Endpoints with List Comprehension

<PythonCompiler
  challenge-id="py-s2-q3"
  title="Mini-Lab: Filtering Failed Endpoints (List Comprehension)"
  description="Given a list of dicts like {&quot;endpoint&quot;: &quot;/pay&quot;, &quot;status&quot;: 500}, return a list of endpoint names where status >= 400 using a list comprehension."
  :initial-code="quick3Initial"
  :test-cases="quick3TestCases"
  :solution="quick3Solution"
  hint="Use [r[&quot;endpoint&quot;] for r in results if r[&quot;status&quot;] >= 400]."
/>

---

## Chapter 5: 🛡️ The Tester's Eye & AI Guardrails

::: info 🧠 Perspective
AI assistants (ChatGPT, Copilot and others) are excellent at basic loops, but they confidently repeat a few subtle anti-patterns, especially when working with collections. The code looks right, runs without errors and produces **wrong** results, which is the most dangerous kind of bug in a test framework. As an "AI Supervisor" (Session 1, Chapter 6), your job is to recognise them at a glance.
:::


### 5.1 Trap no. 1: modifying a list while iterating over it

AI often writes `for x in my_list: if condition: my_list.remove(x)`. The result: skipped elements, with no warning, because the indexes shift during the iteration.

```python
# We want to remove ALL the tests marked as "skip"
tests = ["t1:skip", "t2:skip", "t3:run", "t4:skip", "t5:skip", "t6:run"]
for t in tests:
    if t.endswith(":skip"):
        tests.remove(t)
print(tests)    # → ['t2:skip', 't3:run', 't5:skip', 't6:run']

# Correct: we build a NEW, filtered list
tests = ["t1:skip", "t2:skip", "t3:run", "t4:skip", "t5:skip", "t6:run"]
tests = [t for t in tests if not t.endswith(":skip")]
print(tests)    # → ['t3:run', 't6:run']
```

![Fig. 13 — Why remove() during iteration skips elements](/images/sessions/python-for-testing/py_s2_en/fig13_remove_while_iterating.png)
<span class="image-caption">**Fig. 13** — Why remove() during iteration skips elements:</span>

- **Step 1**: the loop is at index 0 (`t1:skip`) and removes it. All the elements move one position to the left.
- **Step 2**: the loop moves on to index 1, where `t3:run` now sits. The element `t2:skip` has "slid" to index 0 and is **never checked**.
- **The result**: half of the elements to be removed stay in the list. On real data, that means "skip" tests that run or, the other way round, data only half cleaned.
- **The rule**: never modify the collection you are iterating over. Build a new one (comprehension) or iterate over a copy (`for t in tests[:]`).

### 5.2 Trap no. 2: assuming the keys are always there

AI assumes the API always returns the ideal schema from the documentation. If the backend renames a field, the test crashes with `KeyError` instead of reporting a contract defect.

```python
users = [
    {"id": 1, "email": "ana@qa.ro", "role": "admin"},
    {"id": 2, "mail": "dan@qa.ro", "role": "viewer"},   # field renamed by the backend!
]

# The fragile version: emails = [u["email"] for u in users]  -> KeyError: 'email'
# The defensive version: we report exactly which records break the schema
without_email = [u["id"] for u in users if "email" not in u]
print(f"Records without the 'email' field: {without_email}")   # → Records without the 'email' field: [2]
```

### 5.3 Trap no. 3: the illusion of order in sets

AI sometimes forgets that sets have no order and writes `list(permissions)[0]` to take "the first permission". The test passes today and fails tomorrow, with no code change: a classic *flaky* test.

```python
permissions = {"write:tests", "read:reports", "run:ci"}

# Fragile: list(permissions)[0] can be any of them, from one run to the next
# Stable: if you need an order, you choose it explicitly
print(sorted(permissions)[0])             # → read:reports
print("run:ci" in permissions)            # → True
```

### 5.4 Trap no. 4: `all()` and empty lists

We saw in Chapter 3 that `all([])` is `True`. AI frequently generates assertions like `assert all(p["price"] > 0 for p in products)`. If a bug makes the endpoint return an empty list, the test **passes**.

```python
def check_prices(products):
    return all(p["price"] > 0 for p in products)

def check_prices_strict(products):
    return len(products) > 0 and all(p["price"] > 0 for p in products)

print(check_prices([]), check_prices_strict([]))                       # → True False
print(check_prices([{"price": 10}]), check_prices_strict([{"price": 10}]))  # → True True
```

### 5.5 The defensive golden rule

#### 🕵️ The Tester's Eye: the checklist for code that uses collections

Before accepting a piece of code (written by you, a colleague or an AI), check that:

1. **It does not modify a collection inside the loop that iterates over it.** Use a comprehension for a filtered copy.
2. **Optional fields are read with `.get(key, default)`**; mandatory fields are checked through an assertion with a clear message.
3. **It does not rely on the order of a set**; when order matters, use `sorted()`.
4. **Element-by-element comparisons also check the length** (`zip(..., strict=True)`).
5. **`all()` is not applied to a collection that can be empty** without a separate length check.
6. **Every `while` has a limit**, and after the loop there is an assertion that says why it stopped.
7. **Test data templates are copied with `copy.deepcopy()`** before being modified.

#### 🧪 Reflection Exercise

Ask an AI assistant: "Write a Python function that removes all cancelled orders from a list of orders". Check the answer against the checklist above. Then run it on the list `["CANCELLED", "CANCELLED", "PAID", "CANCELLED"]`. If the result is not `["PAID"]`, you have found trap no. 1.

## Chapter 6: 💻 Interactive Compiler Challenges

::: info 🧠 Perspective
Theory turns into skill only through practice. The first two challenges are the ones from the LMS, and the other two are new and resemble real tasks from an automation project: comparing a table in the UI with the API data, and turning a request log into a performance report. Each challenge has **starter code** and a set of **verification tests**. Write your solution in the in-browser compiler and run the tests. If they all pass, you are done. The complete solutions are in the Appendix at the end of the session, but try on your own first.
:::


### 6.1 Challenge 1: filtering and sorting high-value orders

**Scenario:** an e-commerce API returns a list of orders. You need all the **completed** high-value orders for a reporting test.

**Task:** complete `filter_high_value_orders(orders, min_total)` so that it returns the **sorted list** of the `order_id` values for which `status == "completed"` and `total >= min_total`.

```python
# Starter code – Challenge 1
def filter_high_value_orders(orders: list, min_total: float) -> list:
    # 1. Keep only the orders with status "completed"
    # 2. ...and with a total greater than or equal to min_total
    # 3. Extract order_id and return the list sorted in ascending order
    pass
```

```python
# Verification tests – Challenge 1
orders = [
    {"order_id": "ORD-104", "status": "completed", "total": 1250.0},
    {"order_id": "ORD-101", "status": "completed", "total": 499.99},
    {"order_id": "ORD-107", "status": "pending",   "total": 3000.0},
    {"order_id": "ORD-102", "status": "completed", "total": 500.0},
    {"order_id": "ORD-109", "status": "cancelled", "total": 800.0},
]
assert filter_high_value_orders(orders, 500) == ["ORD-102", "ORD-104"]
assert filter_high_value_orders(orders, 2000) == []
assert filter_high_value_orders([], 100) == []
assert filter_high_value_orders(orders, 0) == ["ORD-101", "ORD-102", "ORD-104"]
print("Challenge 1: all tests passed")   # → Challenge 1: all tests passed
```

**Hint:** a single list comprehension with two conditions joined by `and`, then `sorted()`. Look at the `500.0` test: it is a **boundary value** (BVA), and the task says "greater than or equal".

### 6.2 Challenge 2: detecting data synchronisation anomalies

**Scenario:** you are validating account synchronisation between two services. The secondary service must contain **all** the users of the primary service, **without duplicates**.

**Task:** implement `find_user_discrepancies(primary_users, secondary_users)`, which returns a dictionary with two keys: `"missing_in_secondary"` (the primary users missing from the secondary) and `"duplicates_in_secondary"` (the users that appear more than once in the secondary). Both values are **sorted lists**, so the result is identical on every run.

```python
# Starter code – Challenge 2
from collections import Counter

def find_user_discrepancies(primary_users: list, secondary_users: list) -> dict:
    # 1. Which primary users are missing from the secondary? (set difference)
    # 2. Which users appear more than once in the secondary? (Counter)
    # 3. Return both results as sorted lists
    pass
```

```python
# Verification tests – Challenge 2
primary = ["ana", "dan", "eva", "ion", "mara"]
secondary = ["dan", "eva", "dan", "ion", "zoe", "eva", "eva"]
result = find_user_discrepancies(primary, secondary)
assert result == {"missing_in_secondary": ["ana", "mara"], "duplicates_in_secondary": ["dan", "eva"]}
assert find_user_discrepancies(["a", "b"], ["b", "a"]) == {"missing_in_secondary": [], "duplicates_in_secondary": []}
assert find_user_discrepancies([], ["x", "x"]) == {"missing_in_secondary": [], "duplicates_in_secondary": ["x"]}
print("Challenge 2: all tests passed")   # → Challenge 2: all tests passed
```

**Hint:** `set(primary) - set(secondary)` gives you what is missing. `Counter(secondary)` gives you the frequencies; keep only the keys with a frequency greater than 1. Note that `"zoe"` appears only in the secondary: the task does not ask you to report her, but it is worth noting as a question for the team.

### 6.3 Challenge 3: the UI table vs. the API data

**Scenario:** the "Orders" page shows a table. Selenium read the rows as **tuples of strings** (that is how data comes from the DOM: everything is text, sometimes with extra spaces). The same set of orders also comes from the API, as a list of dictionaries with the right types.

**Task:** implement `compare_table_with_api(ui_rows, api_items)`. Each UI row has the form `(id, client, status)`, with `id` as text. Each API item has the keys `"id"` (a number), `"client"` and `"status"`. The function returns a dictionary with:

- `"missing_in_ui"`: the IDs (numbers, sorted) from the API that do not appear in the table;
- `"extra_in_ui"`: the IDs (numbers, sorted) from the table that do not exist in the API;
- `"mismatched"`: a list of dictionaries `{"id": ..., "field": ..., "ui": ..., "api": ...}` for every field that differs, sorted by `id` and then by `field`. Before comparing, the UI strings are stripped of leading and trailing spaces.

```python
# Starter code – Challenge 3
def compare_table_with_api(ui_rows: list, api_items: list) -> dict:
    # 1. Turn the UI rows into a dictionary id (int) -> {"client": ..., "status": ...}
    #    (strip the spaces with strip())
    # 2. Build the same kind of dictionary for the API
    # 3. Key differences = missing / extra rows
    # 4. For the common IDs, compare every field
    pass
```

```python
# Verification tests – Challenge 3
ui = [
    ("1001", "Ana Pop ", "PAID"),
    ("1002", "Dan Ilie", "PENDING"),
    ("1004", "Eva Rus", "PAID"),
]
api = [
    {"id": 1001, "client": "Ana Pop", "status": "PAID"},
    {"id": 1002, "client": "Dan Ilie", "status": "PAID"},
    {"id": 1003, "client": "Ion Matei", "status": "CANCELLED"},
]
report = compare_table_with_api(ui, api)
assert report["missing_in_ui"] == [1003]
assert report["extra_in_ui"] == [1004]
assert report["mismatched"] == [{"id": 1002, "field": "status", "ui": "PENDING", "api": "PAID"}]
assert compare_table_with_api([], []) == {"missing_in_ui": [], "extra_in_ui": [], "mismatched": []}
print("Challenge 3: all tests passed")   # → Challenge 3: all tests passed
```

**Hint:** one dict comprehension per source (`{int(id_): {...} for id_, client, status in ui_rows}`), then set operations on the keys (`ui.keys() - api.keys()` works directly!). Note the space after "Ana Pop ": if you do not strip it, you report a false defect.

### 6.4 Challenge 4: the performance report per endpoint

**Scenario:** after an API test run, you have a log with all the requests sent. The test manager wants a short report: for each endpoint, how many requests there were, how many failed and how many exceeded the time SLA.

**Task:** implement `summarize_requests(entries, sla_ms)`. Each entry has the keys `"endpoint"`, `"status"` (HTTP code) and `"ms"` (duration). The function returns a dictionary with the keys **in alphabetical order** of the endpoints; for each endpoint the value is a dictionary with `"count"` (the number of requests), `"errors"` (requests with status 500 or higher), `"max_ms"` (the longest duration) and `"sla_breaches"` (requests with `ms` **strictly greater** than `sla_ms`).

```python
# Starter code – Challenge 4
from collections import defaultdict

def summarize_requests(entries: list, sla_ms: int) -> dict:
    # 1. Group the entries by endpoint (defaultdict(list))
    # 2. For each group compute count, errors, max_ms, sla_breaches
    # 3. Return a dictionary with the endpoints sorted alphabetically
    pass
```

```python
# Verification tests – Challenge 4
log = [
    {"endpoint": "/orders", "status": 200, "ms": 640},
    {"endpoint": "/login",  "status": 200, "ms": 95},
    {"endpoint": "/orders", "status": 503, "ms": 3010},
    {"endpoint": "/orders", "status": 201, "ms": 1000},
    {"endpoint": "/login",  "status": 401, "ms": 88},
    {"endpoint": "/books",  "status": 200, "ms": 1500},
]
rep = summarize_requests(log, sla_ms=1000)
assert list(rep) == ["/books", "/login", "/orders"]
assert rep["/orders"] == {"count": 3, "errors": 1, "max_ms": 3010, "sla_breaches": 1}
assert rep["/login"] == {"count": 2, "errors": 0, "max_ms": 95, "sla_breaches": 0}
assert rep["/books"]["sla_breaches"] == 1
assert summarize_requests([], 500) == {}
print("Challenge 4: all tests passed")   # → Challenge 4: all tests passed
```

**Hint:** after grouping, `sum(1 for e in group if condition)` counts the elements that meet a condition. Note the request of exactly `1000` ms on `/orders`: the task says "strictly greater", so it is not a breach. A 401 is not a server error, so it does not count towards `errors`.

#### 🕵️ The Tester's Eye: every verification test is a test case

Look at the tests above through QA Manual eyes. Every `assert` is a test case: there is a "happy" case, one with the **boundary value** (`500.0`, `1000` ms), one with **empty data** (`[]`) and one with **dirty data** (the space in "Ana Pop "). When you write your own utility functions, write the tests in the same order: first the normal case, then the boundaries, then the empty input, then the imperfect data. It is exactly EP + BVA thinking, applied to your own code.

## Chapter 7: Recap, Conclusions and the Practical Mission 🎯

::: info 🧠 Perspective
In Session 1 we learned the "words" of the language: the basic types. In this session we learned to build "sentences": collections of data and decisions taken based on them. From now on, every API response will be a dictionary, every table a list of rows and every test data suite a list of tuples. In Session 3 we will package all this logic into reusable **functions**, learn to handle errors and read test data from files.
:::


### 7.1 Recap

| Concept | What to remember | The classic trap |
|---|---|---|
| `list` | ordered, mutable, accepts duplicates | `rows[-1]` on an empty list |
| Alias vs. copy | `b = a` does not copy; `copy.deepcopy()` for nested data | `[[]] * 3`; polluted payload templates |
| `tuple` | immutable, unpacking `a, b = t` | `("smoke")` is not a tuple |
| `dict` | lookup by key, equal regardless of order | `KeyError` on optional fields |
| `set` | uniqueness, instant `in`, `-`, `&`, `^` | relying on the order of the elements |
| `in` | substring / element / **key** | `value in my_dict` searches the keys |
| `if` / `elif` / `else` | the first true condition wins | the wrong order of branches |
| `and` / `or` | short-circuiting, returns values | `x or default` turns `0` into the default |
| `any` / `all` | assertions on collections | `all([])` is `True` |
| `match` | patterns on structures (3.10+) | forgetting the `case _` branch |
| `for`, `enumerate`, `zip` | iteration without manual counters | `zip()` without `strict=True` |
| `while` | polling with a limit and a final assertion | infinite loop, fixed `sleep` |
| Comprehensions | `[expr for x in source if cond]` | too much logic on one line |
| `Counter`, `defaultdict` | frequencies and grouping | modifying the list while iterating |

### 7.2 The practical mission

1. **Solve the four challenges** in Chapter 6 in the in-browser compiler, without looking at the solutions.
2. **Extend Challenge 4**: add `"avg_ms"` for each endpoint (the average duration, rounded to one decimal) and write a new test for it.
3. **The compatibility matrix**: build a dictionary with `(browser, os)` tuple keys and `"PASS"` / `"FAIL"` values for 6 combinations. Write a comprehension that lists only the failed combinations and an assertion that checks, through a set difference, that no combination from the plan is missing.
4. **An AI audit**: ask an AI assistant for a function that compares two lists of users. Check it against the checklist in Chapter 5. How many traps did you find?
5. **Preparing for Session 3**: your Challenge 3 solution receives "perfect" data. What would happen if a UI ID were `"10O1"` (with the letter O instead of the digit 0)? Write down which error appears. In the next session we will learn to handle it gracefully.

> 💡 Did you know? The complete code of this session (the examples, the starter code, the solutions and the automated tests) is in the `QA_Python_Session_2_Source_Code.zip` archive. The challenge functions are organised in the `src/qa_utils/` package, the first module of the framework we build throughout the course.

## Bonus Chapter: Three Bugs Hidden in Collections, Sorting and Loops 🕰️

::: info 🧠 Perspective
Data structures seem boring until the day one of them gives way in production. Below are three real stories. One put almost every popular web platform of 2011 at risk, another stayed hidden for more than a decade in a sorting algorithm used by billions of devices, and the third started from a single character in a stop condition. All three relate directly to what we learned in this session.
:::


### B.1 HashDoS: when the dictionary becomes a weapon (December 2011)

In Chapter 2 we said that a dictionary finds a key "instantly", because the *hash* function tells it exactly which "drawer" to look in. That is true **on average**. If many different keys end up in the **same** drawer (a *collision*), the dictionary has to check them one by one, like a list, and the lookup becomes slow.

At the **28th Chaos Communication Congress** (28C3) in Berlin, in December 2011, researchers Alexander Klink and Julian Wälde showed that the *hash* functions then used by many languages and web platforms (PHP, Java, ASP.NET, Python and others) were **predictable**. An attacker could compute in advance thousands of parameter names that all fall into the same drawer and send them in a single HTTP POST request. The server, which automatically turns the request parameters into a dictionary, ended up doing billions of comparisons for a single request. A few requests per second were enough to keep a whole processor busy: a *denial of service* attack that needed no network of computers, just a bit of maths.

![Photo 6 — A corner of the Blinkenarea community's assembly at 28C3, Berlin, December 2011](/images/sessions/python-for-testing/photos/py_s2_28c3.jpg)
<span class="image-caption">**Photo 6** — A corner of the Blinkenarea community's assembly at 28C3, Berlin, December 2011. The HashDoS attack was presented at the same edition of the congress organised by the Chaos Computer Club. Source: Korrupt, Wikimedia Commons, licence CC BY 4.0.</span>

Python responded with **hash randomisation**: every time the interpreter starts, the *hash* values of strings get a random "secret ingredient". The option was added in the 2012 maintenance releases and became **the default from Python 3.3**. The `PYTHONHASHSEED` environment variable controls this behaviour.

```python
# hash() of small integers is stable...
print(hash(42), hash(True))     # → 42 1

# ...but for strings it changes from one interpreter start to the next.
# Run the script twice and compare:
print(f"hash('admin') in this run: {hash('admin')}")

# The practical consequence: the order of elements in a set of strings can vary between runs
roles = {"admin", "editor", "viewer", "auditor"}
print(sorted(roles))             # → ['admin', 'auditor', 'editor', 'viewer']
```

**The lesson for the tester:** now you know why, in Chapter 1, we printed sets with `sorted()`. The "random" order in sets is not a whim but a **security measure**. A test that relies on it is, by definition, flaky. And in performance and security testing, the question "what happens if I send 50,000 parameters in a single request?" is a legitimate test case, not paranoia.

### B.2 TimSort: the bug found by a mathematical proof (February 2015)

Python's sorting algorithm, **TimSort**, was written in 2002 by Tim Peters and is so good that it was also adopted by Java (for sorting objects), by the Android platform and by other languages. It is very probably one of the most used algorithms in the world.

In 2015, a team of researchers at **CWI in Amsterdam** (Stijn de Gouw and his colleagues), the very institute where Python was born, tried to **prove mathematically**, with a formal verification tool called KeY, that the Java implementation of TimSort is correct. They could not, because it was not. They found that an internal condition, meant to guarantee that certain segments of data stay "balanced", was not fully checked. For some very large, specially constructed inputs, the algorithm could overflow an internal fixed-size structure and stop with an "index out of bounds" error.

The bug had been there for more than a decade. The team built a concrete example that triggered it, proposed a fix, and the Java and Python implementations were updated. Ordinary tests, however many, had not found it, because the inputs that triggered it were extremely unlikely in practice.

**The lesson for the tester:** the ISTQB principle "testing shows the presence of defects, not their absence" (QA Manual, Session 1.2) is not abstract theory. Code used billions of times a day can hide a defect that no test has ever touched. Random-data testing (*property-based testing*, with libraries such as Hypothesis) and formal analysis catch exactly this kind of case. And for you, as a user of `sorted()`, the rule stays the same: trust the library, but check the result on your own data.

### B.3 Cloudbleed: an `==` instead of `>=` (February 2017)

Cloudflare is a company whose servers carry a significant share of the world's web traffic. Its servers modify HTML pages on the fly (for example, they hide email addresses from bots). To do that they use a parser that walks through the page text with a "pointer" that moves character by character, up to the end of the data.

The loop's stop condition checked whether the pointer had reached **exactly** the end of the data (`==`). With a particular combination of unfinished HTML, the pointer jumped **past** the end, the "equal" check was never true again, and the parser kept reading the memory beyond it, which contained other users' data: fragments of cookies, authentication tokens, private messages. These fragments ended up in pages sent to other visitors, and some were indexed by search engines.

The problem was discovered in February 2017 by Tavis Ormandy, a researcher at Google Project Zero. According to the report published by Cloudflare, the leaks started in September 2016 and peaked between 13 and 18 February 2017, and the faulty feature was disabled in less than an hour after the report. A `>=` check instead of `==` would have stopped the loop in time.

```python
def positions_read(buffer_length: int, step: int, stop) -> list:
    """Simulates a parser that moves forward by `step` characters on each iteration."""
    p, positions = 0, []
    for _ in range(12):                      # safety net: at most 12 steps
        positions.append(p)
        p += step
        if stop(p, buffer_length):
            break
    return positions

# The buffer has 5 characters (positions 0-4); the parser jumps 2 at a time
with_equal = positions_read(5, 2, lambda p, n: p == n)
with_greater = positions_read(5, 2, lambda p, n: p >= n)
print(with_greater)                              # → [0, 2, 4]
print([p for p in with_equal if p >= 5][:4])     # → [6, 8, 10, 12]
```

In the simulation, the `==` version "reads" positions that no longer belong to the buffer (6, 8, 10…) and stops only thanks to our 12-step safety net. The real parser had no such net.

**The lesson for the tester:** it is exactly the `while` loop trap from Chapter 4. A stop condition must be **robust** (`>=`, not `==`), and a loop must always have a safety limit. And, as in QA Manual, boundary values are where defects hide: here, "the end of the data" was a boundary nobody had tested with a step larger than 1.

::: tip 💡 QualiAdept Analogy: "The guard waiting for a specific number"
Picture a guard ordered to close the gate "when the 100th visitor comes in". If visitors come in two at a time, the count jumps from 99 to 101, and the guard waits forever for visitor 100, with the gate open. The right order was "when **at least** 100 have come in". That was Cloudbleed: a gate meant to close at an exact boundary, in a world where steps are not always 1.
:::


---

## Appendix: Challenge Solutions 🔑

::: info 🧠 Perspective
The solutions below are **one** of the correct versions, not the only one. If your solution passes all the verification tests, it is a good solution. Still, compare the approaches: sometimes a shorter version is also more fragile, and sometimes a longer version handles cases you had not thought of.
:::


### A.1 Solution to Challenge 1

```python
def filter_high_value_orders(orders: list, min_total: float) -> list:
    return sorted(
        o["order_id"]
        for o in orders
        if o["status"] == "completed" and o["total"] >= min_total
    )

print(filter_high_value_orders([{"order_id": "B", "status": "completed", "total": 10},
                                {"order_id": "A", "status": "completed", "total": 20}], 5))   # → ['A', 'B']
```

### A.2 Solution to Challenge 2

```python
from collections import Counter

def find_user_discrepancies(primary_users: list, secondary_users: list) -> dict:
    missing = sorted(set(primary_users) - set(secondary_users))
    duplicates = sorted(user for user, n in Counter(secondary_users).items() if n > 1)
    return {"missing_in_secondary": missing, "duplicates_in_secondary": duplicates}

print(find_user_discrepancies(["a", "b"], ["b", "b"]))   # → {'missing_in_secondary': ['a'], 'duplicates_in_secondary': ['b']}
```

### A.3 Solution to Challenge 3

```python
def compare_table_with_api(ui_rows: list, api_items: list) -> dict:
    fields = ("client", "status")
    ui = {int(id_.strip()): {"client": client.strip(), "status": status.strip()}
          for id_, client, status in ui_rows}
    api = {item["id"]: {f: item[f] for f in fields} for item in api_items}

    mismatched = [
        {"id": id_, "field": f, "ui": ui[id_][f], "api": api[id_][f]}
        for id_ in sorted(ui.keys() & api.keys())
        for f in sorted(fields)
        if ui[id_][f] != api[id_][f]
    ]
    return {
        "missing_in_ui": sorted(api.keys() - ui.keys()),
        "extra_in_ui": sorted(ui.keys() - api.keys()),
        "mismatched": mismatched,
    }

print(compare_table_with_api([("7", "Ana", "PAID")], [{"id": 7, "client": "Ana", "status": "PAID"}]))
# → {'missing_in_ui': [], 'extra_in_ui': [], 'mismatched': []}
```

### A.4 Solution to Challenge 4

```python
from collections import defaultdict

def summarize_requests(entries: list, sla_ms: int) -> dict:
    groups = defaultdict(list)
    for e in entries:
        groups[e["endpoint"]].append(e)

    report = {}
    for endpoint in sorted(groups):
        group = groups[endpoint]
        report[endpoint] = {
            "count": len(group),
            "errors": sum(1 for e in group if e["status"] >= 500),
            "max_ms": max(e["ms"] for e in group),
            "sla_breaches": sum(1 for e in group if e["ms"] > sla_ms),
        }
    return report

print(summarize_requests([{"endpoint": "/x", "status": 500, "ms": 1200}], 1000))
# → {'/x': {'count': 1, 'errors': 1, 'max_ms': 1200, 'sla_breaches': 1}}
```

> 💡 Did you know? In the project in the source code archive, these four functions live in the file `src/qa_utils/collections_checks.py`. From Session 5 we will test them with pytest, and in Session 7 we will use them directly on the real responses of an API.

---

<script setup>
const challenge1Initial = `def filter_high_value_orders(orders: list, min_total: float) -> list:
    # TODO: 1. Filter orders where status is "completed" and total >= min_total
    # TODO: 2. Extract their "order_id"s
    # TODO: 3. Return the order_ids sorted in ascending numerical order
    pass

# Sample test run:
sample_orders = [
    {"order_id": 501, "status": "completed", "total": 120.0},
    {"order_id": 502, "status": "pending", "total": 350.0},
    {"order_id": 503, "status": "completed", "total": 45.0},
    {"order_id": 504, "status": "completed", "total": 290.0},
]
print("High value orders:", filter_high_value_orders(sample_orders, 100.0))
`

const challenge1TestCases = [
  {
    name: "Filter completed orders over $100 threshold",
    call: `filter_high_value_orders([
      {"order_id": 1, "status": "completed", "total": 150.0},
      {"order_id": 2, "status": "pending", "total": 500.0},
      {"order_id": 3, "status": "completed", "total": 99.9},
      {"order_id": 4, "status": "completed", "total": 250.0}
    ], 100.0)`,
    expected: [1, 4]
  },
  {
    name: "Return empty list when no order matches criteria",
    call: `filter_high_value_orders([
      {"order_id": 10, "status": "failed", "total": 900.0},
      {"order_id": 11, "status": "cancelled", "total": 400.0}
    ], 50.0)`,
    expected: []
  },
  {
    name: "Ensure results are properly sorted ascending",
    call: `filter_high_value_orders([
      {"order_id": 99, "status": "completed", "total": 300.0},
      {"order_id": 12, "status": "completed", "total": 150.0},
      {"order_id": 55, "status": "completed", "total": 200.0}
    ], 100.0)`,
    expected: [12, 55, 99]
  }
]

const challenge1Solution = `def filter_high_value_orders(orders: list, min_total: float) -> list:
    matching_ids = [
        o["order_id"]
        for o in orders
        if o.get("status") == "completed" and o.get("total", 0.0) >= min_total
    ]
    return sorted(matching_ids)
`

const challenge2Initial = `def find_user_discrepancies(primary_users: list, secondary_users: list) -> dict:
    # TODO: 1. Identify users present in primary_users but absent in secondary_users
    # TODO: 2. Identify duplicate usernames inside secondary_users
    # TODO: 3. Return a dict with keys:
    #          "missing_in_secondary": sorted list of missing users
    #          "duplicates_in_secondary": sorted list of duplicated usernames
    pass

# Sample test run:
primary = ["alice", "bob", "charlie", "david"]
secondary = ["alice", "bob", "bob", "eve", "charlie", "charlie"]
print("Discrepancies:", find_user_discrepancies(primary, secondary))
`

const challenge2TestCases = [
  {
    name: "Detect missing users and duplicates",
    call: `find_user_discrepancies(
      ["alice", "bob", "charlie", "david"],
      ["alice", "bob", "bob", "eve", "charlie", "charlie"]
    )`,
    expected: {
      "missing_in_secondary": ["david"],
      "duplicates_in_secondary": ["bob", "charlie"]
    }
  },
  {
    name: "Clean sync with no missing users and no duplicates",
    call: `find_user_discrepancies(
      ["user1", "user2"],
      ["user1", "user2"]
    )`,
    expected: {
      "missing_in_secondary": [],
      "duplicates_in_secondary": []
    }
  },
  {
    name: "Complete mismatch between microservices",
    call: `find_user_discrepancies(
      ["alpha", "beta"],
      ["gamma", "delta", "gamma"]
    )`,
    expected: {
      "missing_in_secondary": ["alpha", "beta"],
      "duplicates_in_secondary": ["gamma"]
    }
  }
]

const challenge2Solution = `def find_user_discrepancies(primary_users: list, secondary_users: list) -> dict:
    primary_set = set(primary_users)
    secondary_set = set(secondary_users)
    
    missing = sorted(list(primary_set - secondary_set))
    
    seen = set()
    duplicates = set()
    for user in secondary_users:
        if user in seen:
            duplicates.add(user)
        else:
            seen.add(user)
            
    return {
        "missing_in_secondary": missing,
        "duplicates_in_secondary": sorted(list(duplicates))
    }
`

const quick1Initial = `def get_user_role(payload: dict) -> str:
    # TODO: Safely extract role from payload["user"]["role"], fallback "guest"
    pass

print(get_user_role({"user": {"role": "qa_lead"}}))
`
const quick1TestCases = [
  {
    "name": "Full payload with role",
    "call": "get_user_role({'user': {'role': 'qa_lead'}})",
    "expected": "qa_lead"
  },
  {
    "name": "Missing role key",
    "call": "get_user_role({'user': {'name': 'Ana'}})",
    "expected": "guest"
  },
  {
    "name": "Empty payload without KeyError",
    "call": "get_user_role({})",
    "expected": "guest"
  }
]
const quick1Solution = `def get_user_role(payload: dict) -> str:
    user = payload.get("user") or {}
    return user.get("role", "guest")
`

const quick2Initial = `def find_duplicate_ids(test_ids: list) -> list:
    # TODO: Find duplicate IDs and return them sorted
    pass

print(find_duplicate_ids(["TC-1", "TC-2", "TC-1", "TC-3", "TC-2"]))
`
const quick2TestCases = [
  {
    "name": "List with 2 duplicates",
    "call": "find_duplicate_ids(['TC-1', 'TC-2', 'TC-1', 'TC-3', 'TC-2'])",
    "expected": [
      "TC-1",
      "TC-2"
    ]
  },
  {
    "name": "No duplicates",
    "call": "find_duplicate_ids(['TC-1', 'TC-2', 'TC-3'])",
    "expected": []
  },
  {
    "name": "Duplicate repeated 3 times",
    "call": "find_duplicate_ids(['TC-9', 'TC-9', 'TC-9'])",
    "expected": [
      "TC-9"
    ]
  }
]
const quick2Solution = `def find_duplicate_ids(test_ids: list) -> list:
    seen = set()
    duplicates = set()
    for tid in test_ids:
        if tid in seen:
            duplicates.add(tid)
        else:
            seen.add(tid)
    return sorted(duplicates)
`

const quick3Initial = `def extract_failed_endpoints(results: list) -> list:
    # TODO: Return list of endpoints with status >= 400
    pass

sample = [{"endpoint": "/login", "status": 200}, {"endpoint": "/pay", "status": 500}]
print(extract_failed_endpoints(sample))
`
const quick3TestCases = [
  {
    "name": "Mix of 200, 404 and 500",
    "call": "extract_failed_endpoints([{'endpoint': '/login', 'status': 200}, {'endpoint': '/cart', 'status': 404}, {'endpoint': '/pay', 'status': 500}])",
    "expected": [
      "/cart",
      "/pay"
    ]
  },
  {
    "name": "All passed (200)",
    "call": "extract_failed_endpoints([{'endpoint': '/health', 'status': 200}])",
    "expected": []
  }
]
const quick3Solution = `def extract_failed_endpoints(results: list) -> list:
    return [r["endpoint"] for r in results if r["status"] >= 400]
`
</script>

## Chapter 6: 💻 Interactive Compiler Challenges

Test and solidify your understanding of Python data structures and control flow directly inside the browser compiler below.

### Challenge 1: Filtering and Sorting High-Value Orders
**Scenario:** An E-commerce backend returns an array of customer order dictionaries. You need to extract all verified high-value transactions.  
**Requirement:** Complete `filter_high_value_orders(orders, min_total)` to return a sorted list of `order_id`s where `status == "completed"` and `total >= min_total`.

<PythonCompiler
  challenge-id="py-s2-c1"
  title="Challenge 1: Filtering and Sorting High-Value Orders"
  description="Use list comprehensions, dictionary filtering, and sorting to extract verified order IDs."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Use a list comprehension: [o['order_id'] for o in orders if o.get('status') == 'completed' and o.get('total', 0) >= min_total], then wrap with sorted()."
/>

---

### Challenge 2: Detecting Data Discrepancies Across Services
**Scenario:** You are validating a database sync between two microservices. The secondary service must receive all users from the primary service without duplicates.  
**Requirement:** Implement `find_user_discrepancies(primary_users, secondary_users)` returning a dictionary with `"missing_in_secondary"` (users in primary but missing in secondary) and `"duplicates_in_secondary"` (users repeated in secondary).

<PythonCompiler
  challenge-id="py-s2-c2"
  title="Challenge 2: Detecting Data Discrepancies Across Services"
  description="Apply set operations and frequency tracking to detect sync anomalies."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="Use set(primary) - set(secondary) for missing users. Track duplicates by inspecting a seen set during secondary iteration."
/>
