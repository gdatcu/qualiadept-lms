# Session 6: Fixtures, Parametrization & Configuration Files

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/python-for-testing/session-6-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="/downloads/python-for-testing/session-6-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download Source Code (ZIP)</a>
</div>

::: info 🎯 Learning Objectives
By the end of this session you will be able to:

- explain what a pytest **fixture** is and why it replaced the classic `setUp` / `tearDown` model;
- write fixtures with `yield` that prepare the data **and** clean up after the test, even when the test fails;
- choose the right **scope** for a fixture (`function`, `class`, `module`, `session`) and avoid the shared-state trap between tests;
- organise your team's shared fixtures in **`conftest.py`** files and add your own command-line options (`--env`);
- turn a single test into dozens of scenarios with **`@pytest.mark.parametrize`**, with readable IDs and known defects marked `xfail`;
- build **data-driven tests**, with the scenarios read from a JSON file;
- configure the project with **`pytest.ini`**, environment files (`dev`, `staging`, `prod`) and **`requirements.txt`**, without putting passwords in code;
- solve four practical challenges inspired by real automation projects.
:::

> 💡 Did you know? All the code in this session is part of the course project, `qualiadept-python-for-testing`, and was run before being included here. The terminal outputs you see (`$ pytest ...`) are the ones produced by actually running the tests. On your computer, the header with the versions (platform, Python, pytest) and the durations will look slightly different; the results (`passed`, `failed`, `xfailed`) must be the same.

---

## Chapter 1: From setUp/tearDown to Fixtures – How We Prepare the Ground for a Test 🧰

::: info 🧠 Perspective
In Session 5 we wrote our first tests with pytest: simple functions starting with `test_`, with native `assert` statements. Those tests had a luxury real tests rarely have: they needed nothing before they ran. A real login test needs a running application, test users, maybe an open session, and at the end someone has to delete the data that was created. In QA Manual (Session 2) we called these the **preconditions** and **postconditions** of a test case. In automation, this part is called a **test fixture**, and the way pytest handles it is probably the main reason pytest became the industry standard.
:::


### 1.1 The problem: the same preparation, copied into every test

Let us start from an example you will often see in beginners' projects. The application under test is a simplified authentication service, `AuthService`, which mimics the rules of a real login module (OrangeHRM, for example): the username is not case-sensitive, the password is, and after three wrong passwords the account is locked. Each test builds its own service and users:

```python
# file: examples/s6/test_without_fixtures.py
"""Anti-example: the same preparation, copied into every test (Session 6, Chapter 1)."""
import pytest

from src.qa_utils.auth import AuthError, AuthService


def test_admin_can_log_in():
    service = AuthService()
    service.register("Admin", "QaAdmin#2026", role="Admin")
    token = service.login("Admin", "QaAdmin#2026")
    assert service.whoami(token) == "admin"


def test_wrong_password_is_rejected():
    service = AuthService()
    service.register("Admin", "QaAdmin#2026", role="Admin")
    with pytest.raises(AuthError):
        service.login("Admin", "wrong-password")


def test_inactive_user_is_rejected():
    service = AuthService()
    service.register("former.employee", "Left#2024", active=False)
    with pytest.raises(AuthError):
        service.login("former.employee", "Left#2024")
```

The tests pass, but look at them with a tester's eye:

- **The preparation code is repeated** in every test. If tomorrow the admin password in the test environment changes, you edit it in three places (or three hundred).
- **The intent of the test gets lost.** Out of five lines, only two say what we are checking. The rest is "scaffolding".
- **There is no cleanup.** If the service were a real database, every run would leave test users behind.

### 1.2 The four phases of an automated test

Every well-written test, in any language, goes through the same four phases. The literature (Gerard Meszaros, *xUnit Test Patterns*) calls this the **four-phase test**:

![Fig. 1 — The four phases of an automated test](/images/sessions/python-for-testing/py_s6_en/fig02_four_phases.png)
<span class="image-caption">**Fig. 1** — The four phases of an automated test:</span>

- **Setup**: we prepare the "world" the test needs: the application, the users, the data, an open session.
- **Exercise**: we run the action under test, for example `login("Admin", ...)`.
- **Verify**: we compare the actual result with the expected one, using `assert`.
- **Teardown**: we clean up what we created, so the next test starts from scratch.
- **Arrange – Act – Assert (AAA)**, the pattern you saw in Session 5, is the same thing, with the teardown implied.

The **Exercise** and **Verify** phases are unique to each test. **Setup** and **Teardown**, on the other hand, repeat almost identically from one test to the next. Those are exactly the parts we want to take out of the test and put in a shared place.

### 1.3 The classic xUnit model: `setUp()` and `tearDown()`

The first widely used solution came from **Kent Beck**, who in the 1990s wrote the SUnit testing framework for the Smalltalk language and then, together with Erich Gamma, JUnit for Java. This family of frameworks is called **xUnit**, and the `unittest` module in Python's standard library belongs to it. The idea: tests live in a class, and the class has two special methods, `setUp()` (run before each test) and `tearDown()` (run after each test).

```python
import io
import unittest


class TestLoginUnittest(unittest.TestCase):
    def setUp(self):
        self.users = {"admin": "QaAdmin#2026"}
        print("setUp")

    def tearDown(self):
        self.users.clear()
        print("tearDown")

    def test_admin_password(self):
        print("  test_admin_password")
        self.assertEqual(self.users["admin"], "QaAdmin#2026")

    def test_unknown_user(self):
        print("  test_unknown_user")
        self.assertNotIn("nobody", self.users)


suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestLoginUnittest)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print(result.testsRun, "tests,", len(result.failures), "failures")
# → setUp
# →   test_admin_password
# → tearDown
# → setUp
# →   test_unknown_user
# → tearDown
# → 2 tests, 0 failures
```

The model works, and `unittest` is still used in many projects today. It has, however, three limitations that become noticeable as the suite grows:

1. **All or nothing.** `setUp()` prepares *everything* that *any* test in the class might need, even if a test uses only part of it.
2. **Inheritance instead of composition.** To reuse the preparation you create base classes (`BaseApiTest`, `BaseUiTest`), and these hierarchies quickly become hard to follow.
3. **A single lifetime.** Want a connection created once for the whole run and a new user for each test? `unittest` has `setUpClass` and `setUpModule`, but combining them quickly gets awkward.

![Photo 1 — Kent Beck, creator of SUnit and co-author of JUnit, speaking in public in 2005](/images/sessions/python-for-testing/photos/py_s6_kent_beck.jpg)
<span class="image-caption">**Photo 1** — Kent Beck, creator of SUnit and co-author of JUnit, speaking in public in 2005. The `setUp` / `tearDown` model he proposed is the basis of almost every modern testing framework, including Python's `unittest`. Beck is also one of the signatories of the *Agile Manifesto* (2001) and the person who popularised Test-Driven Development (TDD). Source: Barry Mulling, Wikimedia Commons, licence CC BY-SA 2.0.</span>

### 1.4 The pytest idea: a fixture is a dependency requested by name

pytest turned the model upside down. Instead of a class preparing everything, **each test declares its dependencies as parameters**. If a test has a parameter called `auth_service`, pytest looks for a fixture with that name, runs it, and the returned value becomes the test's argument. The mechanism is called *dependency injection*, and for you as a tester it means something simple: **the test asks for what it needs, and pytest brings it**.

![Fig. 2 — From setUp/tearDown to fixtures](/images/sessions/python-for-testing/py_s6_en/fig01_setup_vs_fixtures.png)
<span class="image-caption">**Fig. 2** — From setUp/tearDown to fixtures:</span>

- **On the left**, the xUnit model: a single `setUp()` method prepares everything for all the tests in the class, and `tearDown()` cleans everything.
- **On the right**, the pytest model: small, independent fixtures (`config`, `auth_service`, `admin_session`, `make_user`), each with a single responsibility.
- **Each test picks** exactly the fixtures it needs, by name. A login test asks only for `auth_service`; a report test asks for `admin_session`.
- **Fixtures can be combined**: `admin_session` itself uses `auth_service`. We will see the full graph in Chapter 2.

Here are the same tests from 1.1, rewritten with a fixture. The `auth_service` fixture lives in the `conftest.py` file at the root of the project (we discuss it in Chapter 4), and the tests simply ask for it:

```python
# file: conftest.py
@pytest.fixture(scope="session")
def users_data():
    """The test users, read from data/users.json."""
    with open(DATA_DIR / "users.json", encoding="utf-8") as f:
        return json.load(f)


@pytest.fixture
def auth_service(users_data):
    """A NEW authentication service for every test, with the test users."""
    service = AuthService()
    for user in users_data:
        service.register(**user)
    return service
```

```python
# file: tests/unit/test_auth_basic.py
@pytest.mark.smoke
def test_admin_can_log_in(auth_service):
    token = auth_service.login("Admin", "QaAdmin#2026")
    assert auth_service.whoami(token) == "admin"


@pytest.mark.smoke
def test_wrong_password_is_rejected(auth_service):
    with pytest.raises(AuthError) as exc_info:
        auth_service.login("Admin", "wrong-password")
    assert exc_info.value.code == "INVALID_CREDENTIALS"
```

The tests are left with the essentials: the action and the check. The preparation now has **one single place** in the whole project, and each test receives a **new**, clean service, so the tests cannot influence each other.

::: tip 💡 QualiAdept Analogy: "Mise en place"
Professional kitchens have a sacred rule called *mise en place* ("everything in its place"): before service, every cook prepares the ingredients, cut, weighed and laid out in bowls, exactly as needed. When the order comes in, they cook; they do not search the pantry for onions. Fixtures are the *mise en place* of your tests: the preparation is done once, in a known place, and the test only "cooks" the scenario. And at the end, someone washes the bowls: that is the teardown.
:::


![Photo 2 — Mise en place in a professional kitchen: ingredients prepared in bowls before service](/images/sessions/python-for-testing/photos/py_s6_mise_en_place.jpg)
<span class="image-caption">**Photo 2** — Mise en place in a professional kitchen: ingredients prepared in bowls before service. That is exactly what fixtures do for your tests: they prepare the data, users and sessions, so the test can focus on the scenario. Source: Charles Haynes, Wikimedia Commons, licence CC BY-SA 2.0.</span>

#### 🕵️ The Tester's Eye: hidden preparation is a quality risk

When the preparation lives inside every test, two kinds of defects appear in the test suite itself. First: **copies that drift apart**. In one test someone updates the admin password, in another they forget, and the "old" test fails for a reason unrelated to the application. Second: **tests that pass for the wrong reasons**. If a test creates its own user with different permissions from the real one (for example, it forgets to make the user inactive), the test can pass without checking anything useful. A shared fixture means the whole team tests on *the same* starting data, documented in one place.

#### 🧪 Reflection Exercise

Think of a manual test case you wrote for OrangeHRM (for example, "An ESS employee can submit a leave request"). Write down: the preconditions (what must exist beforehand), the action, the check, and what should be deleted at the end. The preconditions and the cleanup are your candidates for fixtures.

---

## Chapter 2: The First Fixture – Anatomy, yield and Cleanup 🧹

::: info 🧠 Perspective
Technically, a fixture is an ordinary Python function decorated with `@pytest.fixture`. Everything you learned in Session 3 about functions (parameters, return values, exceptions) and in Session 4 about objects applies directly. In this chapter we learn the three basic forms: the fixture that **returns** a value, the fixture that **cleans up** with `yield`, and the **factory** fixture, which creates as many objects as the test needs.
:::


### 2.1 The anatomy of a fixture

```python
# file: conftest.py
@pytest.fixture
def auth_service(users_data):
    """A NEW authentication service for every test, with the test users."""
    service = AuthService()
    for user in users_data:
        service.register(**user)
    return service
```

- **`@pytest.fixture`** turns the function into a fixture. Without the decorator, pytest would treat it as an ordinary function.
- **The function name** (`auth_service`) is the name tests use to request the fixture. Choose it like a variable name: a clear noun, without the `test_` prefix.
- **The fixture's parameters** (`users_data`) are themselves other fixtures. pytest resolves them recursively.
- **The returned value** (`service`) is exactly the object the test receives.
- **The docstring** appears in `pytest --fixtures`, the command that lists all available fixtures. It is worth writing.

> 💡 Did you know? You never call a fixture directly, like a function (`auth_service()`). pytest calls it for you. If you try to call it directly, pytest stops the test with an error that tells you exactly that: fixtures are requested through parameters.

### 2.2 `yield`: setup before, teardown after

Many fixtures also need to clean up: close a session, delete a file, close a browser (Session 8). For that, instead of `return`, we use **`yield`**. Everything *before* `yield` is setup; the value after `yield` goes to the test; everything *after* `yield` is teardown.

```python
# file: conftest.py
@pytest.fixture
def admin_session(auth_service):
    """A logged-in administrator: setup = login, teardown = logout."""
    token = auth_service.login("Admin", "QaAdmin#2026")
    yield token
    auth_service.logout(token)
```

To understand what pytest does "behind the scenes", here is the same mechanism with a plain Python generator, without pytest. `yield` pauses the function halfway, and `next()` resumes it:

```python
def admin_session():
    print("SETUP: login")
    token = "tok-0001"
    yield token
    print("TEARDOWN: logout")


gen = admin_session()
token = next(gen)          # pytest: runs the SETUP part and takes the value
print("TEST uses", token)
next(gen, None)            # pytest: resumes the function after yield, i.e. TEARDOWN
# → SETUP: login
# → TEST uses tok-0001
# → TEARDOWN: logout
```

![Fig. 3 — The life of a yield fixture](/images/sessions/python-for-testing/py_s6_en/fig03_yield_lifecycle.png)
<span class="image-caption">**Fig. 3** — The life of a yield fixture:</span>

- **SETUP**: pytest runs the fixture's code up to `yield`. Here we log the admin in.
- **TEST**: the value from `yield` (the token) becomes the test's argument.
- **TEARDOWN**: after the test, pytest resumes the fixture exactly where it stopped and runs the code after `yield`. Here we log out.
- **The test fails?** The teardown runs anyway. This is the big advantage over a `logout()` written at the end of the test, which would no longer run after a failed `assert`.
- **The setup fails (exception before `yield`)?** The teardown does **not** run, because the fixture never reached `yield`. That is why what comes before `yield` must be short and safe. We come back to this in Challenge 2.

### 2.3 See the order yourself: `pytest --setup-show`

pytest has an extremely useful option for learning and debugging: **`--setup-show`** shows, for each test, which fixtures were created (`SETUP`) and destroyed (`TEARDOWN`), with their scope (`S` = session, `F` = function):

```text
$ pytest --setup-show tests/unit/test_auth_basic.py
======================== test session starts =========================
collected 5 items

tests/unit/test_auth_basic.py 
SETUP    S users_data
        SETUP    F auth_service (fixtures used: users_data)
        tests/unit/test_auth_basic.py::test_admin_can_log_in (fixtures used: auth_service, users_data).
        TEARDOWN F auth_service
        SETUP    F auth_service (fixtures used: users_data)
        tests/unit/test_auth_basic.py::test_wrong_password_is_rejected (fixtures used: auth_service, users_data).
        TEARDOWN F auth_service
        SETUP    F auth_service (fixtures used: users_data)
        SETUP    F admin_session (fixtures used: auth_service)
        tests/unit/test_auth_basic.py::test_admin_session_is_active (fixtures used: admin_session, auth_service, users_data).
        TEARDOWN F admin_session
        TEARDOWN F auth_service
        SETUP    F auth_service (fixtures used: users_data)
        SETUP    F make_user (fixtures used: auth_service)
        tests/unit/test_auth_basic.py::test_temporary_user_can_log_in (fixtures used: auth_service, make_user, users_data).
        TEARDOWN F make_user
        TEARDOWN F auth_service
        SETUP    F auth_service (fixtures used: users_data)
        tests/unit/test_auth_basic.py::test_account_locks_after_three_failures (fixtures used: auth_service, users_data).
        TEARDOWN F auth_service
TEARDOWN S users_data


========================= 5 passed in 0.08s ==========================
```

Read the output from top to bottom and you will see everything we discussed:

- **`users_data`** (scope `S`, session) is created **only once**, at the start, and destroyed at the end.
- **`auth_service`** (scope `F`, function) is created and destroyed **for every test**: five tests, five new services.
- **`admin_session`** appears only for the test that requests it and is destroyed **before** `auth_service`, which it depends on. Teardown happens in the reverse order of creation, like a stack of plates.
- **The dot at the end of each test line** means `PASSED`.

### 2.4 Fixtures that use other fixtures

Because a fixture can request its dependencies through parameters, fixtures form a **graph**. pytest walks it automatically and creates each fixture only once per lifetime, even if several others request it.

![Fig. 4 — The fixture graph in conftest.py](/images/sessions/python-for-testing/py_s6_en/fig04_fixture_graph.png)
<span class="image-caption">**Fig. 4** — The fixture graph in conftest.py:</span>

- **The arrows** show "who uses whom": `admin_session` and `make_user` depend on `auth_service`, which depends on `users_data`.
- **`request`** is a special fixture provided by pytest, through which a fixture learns details about the current test and the command-line options. `config` uses it.
- **One instance per test**: the test `test_admin_session_is_active` asks for both `auth_service` and `admin_session`. Both receive the **same** `auth_service` object, so the token created by `admin_session` is valid in the service used by the test.

```python
# file: tests/unit/test_auth_basic.py
def test_admin_session_is_active(auth_service, admin_session):
    assert auth_service.whoami(admin_session) == "admin"
```

### 2.5 The factory fixture: "factory as fixture"

Sometimes the test does not know in advance how many users it needs or with what data. The elegant solution is a fixture that returns **a function**: the test calls it as many times as it wants, and the fixture remembers everything it created, so it can clean up at the end.

```python
# file: conftest.py
@pytest.fixture
def make_user(auth_service):
    """A factory of temporary users: deletes all of them at the end of the test."""
    created = []

    def _make_user(username, password="Temporary#123", role="ESS"):
        user = auth_service.register(username, password, role)
        created.append(user.username)
        return user

    yield _make_user
    for username in created:
        auth_service.delete_user(username)
```

```python
# file: tests/unit/test_auth_basic.py
def test_temporary_user_can_log_in(auth_service, make_user):
    user = make_user("temporary.tester")
    token = auth_service.login(user.username, "Temporary#123")
    assert auth_service.whoami(token) == "temporary.tester"
```

![Fig. 5 — Factory as fixture](/images/sessions/python-for-testing/py_s6_en/fig08_factory_fixture.png)
<span class="image-caption">**Fig. 5** — Factory as fixture:</span>

- **`make_user`** creates nothing at startup. It returns the inner function `_make_user`.
- **The test decides** how many users to create and with what data (`username`, `password`, `role`).
- **The `created` list** remembers every user, and the teardown deletes all of them, even if the test failed halfway.
- **You will use this pattern constantly** in API testing (Session 7): a factory of orders, books or clients that deletes through the API everything it created.

### 2.6 The fixtures built into pytest

pytest comes with a few ready-made fixtures. You request them exactly like your own, by name:

| Fixture | What it provides | Example use in QA |
|---|---|---|
| `tmp_path` | a new temporary folder, unique to each test (`pathlib.Path`) | configuration or export files generated in the test |
| `tmp_path_factory` | creates temporary folders from fixtures with a wider scope | a data set shared by the whole session |
| `monkeypatch` | temporarily changes environment variables, attributes, dictionaries; undone automatically | `QA_ENV=dev` for one test only |
| `capsys` | captures what the code prints with `print()` | checking the messages of a CLI script |
| `request` | information about the current test, the command-line options, a fixture's parameters | `request.config.getoption("--env")` |

We will use all of them in Chapter 6, when we test the project's configuration.

### 2.7 What happens when the test fails? The teardown runs anyway

Let us verify the claim from Fig. 3 with a test that fails **on purpose**. The fixture creates a temporary account, and the test makes a wrong assertion:

```python
# file: examples/s6/test_teardown_on_failure.py
"""Demo: the teardown runs even when the test fails (this test fails ON PURPOSE)."""
import pytest

from src.qa_utils.auth import AuthService


@pytest.fixture
def temp_account():
    service = AuthService()
    service.register("demo.user", "Demo#2026")
    yield service
    service.delete_user("demo.user")          # runs even after a failed test


def test_intentionally_failing(temp_account):
    token = temp_account.login("demo.user", "Demo#2026")
    assert temp_account.whoami(token) == "other.user", "this test fails on purpose"
```

```text
$ pytest --setup-show --tb=no examples/s6/test_teardown_on_failure.py
======================== test session starts =========================
collected 1 item

examples/s6/test_teardown_on_failure.py 
        SETUP    F temp_account
        examples/s6/test_teardown_on_failure.py::test_intentionally_failing (fixtures used: temp_account)F
        TEARDOWN F temp_account

====================== short test summary info =======================
FAILED examples/s6/test_teardown_on_failure.py::test_intentionally_failing - AssertionError: this test fails on purpose

========================= 1 failed in 0.04s ==========================
```

- **The `F` at the end of the test line** means `FAILED`.
- **`TEARDOWN F temp_account` appears after the failure**: the temporary account was deleted, so the next test finds no "leftovers".
- **`--tb=no`** hides the full traceback, so only the order is visible. In day-to-day work you will want the traceback: pytest shows you the exact line and the values that were compared.

![Photo 3 — The pins of a "test fixture" in the electronics industry](/images/sessions/python-for-testing/photos/py_s6_test_fixture.jpg)
<span class="image-caption">**Photo 3** — The pins of a "test fixture" in the electronics industry. The term comes from here: in electronics factories, a fixture is the mechanical device in which the circuit board is clamped, so that the spring-loaded pins touch exactly the measurement points. The board can be tested only after it has been "fixed" correctly, and at the end it is taken out of the fixture. In software, the idea stayed the same: we prepare the exact context in which the test can run. Source: Test wiz, Wikimedia Commons, licence CC BY-SA 4.0.</span>

::: tip 💡 QualiAdept Analogy: "The hotel room"
When you arrive at a hotel, the room is ready: the bed made, clean towels, the minibar full. That is the setup. You use it however you like (the test). When you leave, housekeeping comes in **whether or not** you enjoyed your stay and returns the room to its initial state (teardown). The next guest never finds out you were there. A `yield` fixture is exactly this contract: every test receives a clean "room" and leaves it clean, however it ends.
:::


#### 🕵️ The Tester's Eye: the teardown that never runs

The most common defect in fixtures written by beginners is a long, multi-step setup before `yield`. If step three of five raises an exception, the fixture never reaches `yield`, so the teardown does not run, and steps one and two are left "orphaned": a user created, an order placed. On a staging environment shared by the whole team, the mess piles up day after day. Two simple rules: **keep the setup as short as possible** (one fixture, one resource) and, if that is not possible, **manually clean up what you already created** when the setup fails, exactly as you will in Challenge 2.

#### 🧪 Reflection Exercise

Mentally run `pytest --setup-show` for a test that asks for `make_user` and `admin_session`. In what order do the `SETUP` lines appear? And the `TEARDOWN` lines? Which fixture is created only once, even though two fixtures depend on it?

---

## Chapter 3: Scope – How Long a Fixture Lives ⏳

::: info 🧠 Perspective
So far all our `function` fixtures were created and destroyed for every test. That is safe, but not always efficient. Imagine a fixture that starts a browser (Session 8) or connects to a database (QA Manual, Sessions 11–14): we do not want to do that 500 times in one run. The **scope** says how long a fixture lives, and it is the most important design decision you make when writing a fixture: a wrong choice makes the suite either too slow or unreliable.
:::


### 3.1 The five scope levels

| Scope | When it is created | When it is destroyed | Typical example |
|---|---|---|---|
| `function` (default) | before each test | after each test | a new user, an empty shopping cart |
| `class` | before the first test in the class | after the last test in the class | a page opened for a group of related tests |
| `module` | before the first test in the file | after the last test in the file | a data set loaded for one test file |
| `package` | at the first test in the package (folder) | after the last test in the package | rarely used; resources for a whole folder |
| `session` | once, at the start of the run | at the end of the run | the environment configuration, an API token, a browser |

The scope is declared in the decorator: `@pytest.fixture(scope="session")`.

### 3.2 The demonstration: how many times does each fixture run?

The following file has three fixtures with different scopes. Each counts how many times it was called, and the three tests check the count:

```python
# file: tests/unit/test_scopes.py
"""How often does a fixture run? A scope demonstration (Session 6, Chapter 3)."""
import pytest

CALLS = {"function": 0, "module": 0, "session": 0}


@pytest.fixture
def per_test():
    CALLS["function"] += 1
    return CALLS["function"]


@pytest.fixture(scope="module")
def per_module():
    CALLS["module"] += 1
    return CALLS["module"]


@pytest.fixture(scope="session")
def per_session():
    CALLS["session"] += 1
    return CALLS["session"]


def test_first(per_test, per_module, per_session):
    assert (per_test, per_module, per_session) == (1, 1, 1)


def test_second(per_test, per_module, per_session):
    assert (per_test, per_module, per_session) == (2, 1, 1)   # only the function fixture ran again


def test_third(per_test, per_module, per_session):
    assert (per_test, per_module, per_session) == (3, 1, 1)
```

```text
$ pytest --setup-show tests/unit/test_scopes.py
======================== test session starts =========================
collected 3 items

tests/unit/test_scopes.py 
SETUP    S per_session
    SETUP    M per_module
        SETUP    F per_test
        tests/unit/test_scopes.py::test_first (fixtures used: per_module, per_session, per_test).
        TEARDOWN F per_test
        SETUP    F per_test
        tests/unit/test_scopes.py::test_second (fixtures used: per_module, per_session, per_test).
        TEARDOWN F per_test
        SETUP    F per_test
        tests/unit/test_scopes.py::test_third (fixtures used: per_module, per_session, per_test).
        TEARDOWN F per_test
    TEARDOWN M per_module
TEARDOWN S per_session


========================= 3 passed in 0.04s ==========================
```

![Fig. 6 — Scope: how long a fixture lives](/images/sessions/python-for-testing/py_s6_en/fig05_scope_timeline.png)
<span class="image-caption">**Fig. 6** — Scope: how long a fixture lives:</span>

- **`per_session`** (S) is created once, before everything else, and destroyed last.
- **`per_module`** (M) is created once for the whole `test_scopes.py` file.
- **`per_test`** (F) is created and destroyed three times, once for each test.
- **The indentation** in the `--setup-show` output reflects the same thing: the wider the scope, the further left the line.

### 3.3 The trade-off: speed versus isolation

![Fig. 7 — The trade-off: speed vs. isolation](/images/sessions/python-for-testing/py_s6_en/fig06_speed_vs_isolation.png)
<span class="image-caption">**Fig. 7** — The trade-off: speed vs. isolation:</span>

- **Towards `session`**: the expensive resource is created once, so the suite runs faster.
- **Towards `function`**: each test receives a fresh resource, so the tests cannot influence each other.
- **The QualiAdept rule**: always start from `function`. Widen the scope only for resources that are **expensive** and **that tests do not modify** (configuration, connections, read-only tokens).

**The QualiAdept Decision Matrix: which scope do I choose?**

| Resource | Do tests modify it? | How expensive is creating it? | Recommended scope |
|---|---|---|---|
| The environment configuration (`config`) | no | small, but the same for everyone | `session` |
| Test data read from a file (`users_data`) | no (read-only) | small | `session` |
| The service / application under test (`auth_service`) | **yes** (login, account lockout) | small | `function` |
| A user or an order created in the test | **yes** | small | `function` (+ teardown) |
| A read-only API token | no | medium (one HTTP request) | `session` |
| A Selenium browser | yes (navigation, cookies) | large (seconds) | `session` for the browser + `function` for a clean page / context |
| A database connection | no, but the data in it does | large | `session` for the connection + `function` for a transaction rolled back at the end |

### 3.4 The shared-state trap

What happens if a fixture with a wide scope returns a **mutable** object (a list, a dictionary) and the tests modify it? The next file is an example that is **wrong on purpose**:

```python
# file: tests/unit/test_shared_state.py
"""The shared-state trap: a class-scoped fixture, used WRONGLY (Session 6, Chapter 3)."""
import pytest


@pytest.fixture(scope="class")
def shared_cart():
    return []


class TestSharedCart:
    def test_add_one_book(self, shared_cart):
        shared_cart.append("book")
        assert shared_cart == ["book"]

    def test_second_test_sees_the_same_cart(self, shared_cart):
        # ⚠️ This test depends on the previous one: it passes only if they run in this order.
        assert shared_cart == ["book"]
```

Run in the normal order, the suite passes:

```text
$ pytest -v tests/unit/test_shared_state.py
======================== test session starts =========================
collected 2 items

tests/unit/test_shared_state.py::TestSharedCart::test_add_one_book PASSED [ 50%]
tests/unit/test_shared_state.py::TestSharedCart::test_second_test_sees_the_same_cart PASSED [100%]

========================= 2 passed in 0.04s ==========================
```

But the second test depends on the first. Run it on its own, as a colleague who wants to quickly check just that test would, and it fails:

```text
$ pytest -v --tb=no tests/unit/test_shared_state.py::TestSharedCart::test_second_test_sees_the_same_cart
======================== test session starts =========================
collected 1 item

tests/unit/test_shared_state.py::TestSharedCart::test_second_test_sees_the_same_cart FAILED [100%]
====================== short test summary info =======================
FAILED tests/unit/test_shared_state.py::TestSharedCart::test_second_test_sees_the_same_cart - AssertionError: assert [] == ['book']

========================= 1 failed in 0.04s ==========================
```

- **Tests that depend on order** are one of the main causes of "flaky" (unstable) tests: they pass today, fail tomorrow, with no change in the application.
- **Where the problem comes from**: the `shared_cart` fixture has `class` scope, so both tests receive **the same** list. The first modifies it, the second relies on the modification.
- **The fix**: `function` scope for everything tests modify. If the resource is expensive, keep it at a wide scope, but add a `function` fixture that restores it to its initial state before each test.

> 💡 Did you know? There are pytest plugins that run the tests in a random order on every run (for example `pytest-randomly`), precisely to expose hidden dependencies between tests. Many teams use them in CI, and a test that fails only in a certain order is treated as a defect of the suite, not as "bad luck".

### 3.5 `autouse`: fixtures that run on their own

A fixture with `autouse=True` runs for every test in its area of visibility **without being requested**. Use it for preparations that must always happen, for example isolating the tests from the settings of the computer they run on:

```python
# file: examples/s6/test_autouse.py
"""Demo: an autouse fixture isolates the tests from your computer's settings."""
import pytest

from src.qa_utils.config import resolve_env


@pytest.fixture(autouse=True)
def no_env_from_my_machine(monkeypatch):
    monkeypatch.delenv("QA_ENV", raising=False)


def test_default_env_is_staging():
    assert resolve_env() == "staging"


def test_cli_value_still_wins():
    assert resolve_env("dev") == "dev"
```

```text
$ pytest -v examples/s6/test_autouse.py
======================== test session starts =========================
collected 2 items

examples/s6/test_autouse.py::test_default_env_is_staging PASSED [ 50%]
examples/s6/test_autouse.py::test_cli_value_still_wins PASSED   [100%]

========================= 2 passed in 0.04s ==========================
```

Without the autouse fixture, a colleague who has `QA_ENV=dev` set permanently on their laptop would see the first test fail, even though the code is correct. Use `autouse` sparingly, though: a fixture that runs "invisibly" for hundreds of tests is hard to discover when someone is debugging a test.

::: tip 💡 QualiAdept Analogy: "Tap water and the open bottle"
A glass of water poured from the tap right now is `function` scope: everyone gets fresh water. A bottle of water opened in the morning and put on the table for the whole team is `session` scope: it is practical, everyone helps themselves quickly. But if someone drinks straight from the bottle (modifies the shared object), everyone else drinks "after them". For water that does not change (configuration, read-only data), the bottle is perfect. For anything that changes, everyone gets their own glass.
:::


#### 🕵️ The Tester's Eye: the signs of a wrong scope

Three symptoms should make you suspicious. **A test passes on its own but fails in the suite** (or vice versa): shared state between tests. **The results differ between the local run and CI**: the order or the parallelisation of the tests is different. **The suite takes ten times longer than it should**: an expensive resource (browser, connection) has `function` scope for no reason. Run `pytest --setup-show` on the suspicious test and look at how many times `SETUP` appears for each fixture.

#### 🧪 Reflection Exercise

You have a fixture that opens a browser (2–3 seconds) and a fixture that creates a new employee in OrangeHRM through the API. Which scope do you choose for each? What would happen if you gave the employee `session` scope?

---

## Chapter 4: conftest.py – Fixtures Shared with the Whole Team 🗂️

::: info 🧠 Perspective
A fixture defined in a test file is visible only in that file. In a real project, however, the same fixtures (the configuration, the API client, the browser, the test users) are used by dozens of files. Copying them would bring back exactly the problem from Chapter 1. pytest solves this with a file with a special name, **`conftest.py`**, which becomes the "fixture library" of a whole folder. In our course project, the root `conftest.py` will grow from one session to the next: today it holds the configuration and authentication, in Session 7 it gets the API client, and in Sessions 8–10, the browser.
:::


### 4.1 What `conftest.py` is

- **An ordinary Python file**, with a name pytest recognises automatically.
- **It is never imported.** pytest finds it and loads it on its own before the tests. If you write `from conftest import auth_service`, you are making a mistake: fixtures are requested through parameters, not through imports.
- **The fixtures in it are visible** to all the tests in its folder and in its subfolders.
- **It can also contain hooks**, special functions through which you customise pytest (for example, new command-line options).

Here is our project's `conftest.py`, in full:

```python
# file: conftest.py
"""The shared fixtures of the whole test suite (Session 6)."""
import json
from pathlib import Path

import pytest

from src.qa_utils.auth import AuthService
from src.qa_utils.config import load_config

DATA_DIR = Path(__file__).parent / "data"


def pytest_addoption(parser):
    parser.addoption(
        "--env", action="store", default=None,
        help="Test environment: dev, staging or prod (default: QA_ENV or staging)",
    )


@pytest.fixture(scope="session")
def config(request):
    """The environment configuration, loaded ONCE per session."""
    return load_config(env=request.config.getoption("--env"))


@pytest.fixture(scope="session")
def users_data():
    """The test users, read from data/users.json."""
    with open(DATA_DIR / "users.json", encoding="utf-8") as f:
        return json.load(f)


@pytest.fixture
def writable_env(config):
    """Stops tests that change data on protected environments (prod or read_only)."""
    if config.is_production or config.read_only:
        pytest.skip(f"Environment {config.name!r} is protected: tests that change data do not run here")
    return config


@pytest.fixture
def auth_service(users_data):
    """A NEW authentication service for every test, with the test users."""
    service = AuthService()
    for user in users_data:
        service.register(**user)
    return service


@pytest.fixture
def admin_session(auth_service):
    """A logged-in administrator: setup = login, teardown = logout."""
    token = auth_service.login("Admin", "QaAdmin#2026")
    yield token
    auth_service.logout(token)


@pytest.fixture
def make_user(auth_service):
    """A factory of temporary users: deletes all of them at the end of the test."""
    created = []

    def _make_user(username, password="Temporary#123", role="ESS"):
        user = auth_service.register(username, password, role)
        created.append(user.username)
        return user

    yield _make_user
    for username in created:
        auth_service.delete_user(username)
```

### 4.2 The hierarchy: one `conftest.py` per level

![Fig. 8 — Fixture visibility from conftest.py](/images/sessions/python-for-testing/py_s6_en/fig07_conftest_visibility.png)
<span class="image-caption">**Fig. 8** — Fixture visibility from conftest.py:</span>

- **The root `conftest.py`** holds the fixtures used by the whole suite: `config`, `auth_service`, `make_user`, `writable_env`.
- **`tests/api/conftest.py`** (Session 7) will add `api_client`, visible only to the API tests.
- **`tests/ui/conftest.py`** (Sessions 8–10) will add the browser, visible only to the UI tests.
- **Overriding**: if a deeper `conftest.py` defines a fixture with the same name as one higher up, the tests in that folder receive the closest one. That way you can have, for example, a special `config` for performance tests.

### 4.3 The project structure at the end of Session 6

```text
qualiadept-python-for-testing/
├── conftest.py                  ← the shared fixtures + the --env option
├── pytest.ini                   ← the pytest configuration (Chapter 6)
├── requirements.txt             ← the dependencies, with pinned versions
├── config/
│   ├── dev.json
│   ├── staging.json
│   └── prod.json
├── data/
│   ├── users.json               ← the test users
│   └── login_cases.json         ← the login scenarios (Chapter 5)
├── src/
│   └── qa_utils/
│       ├── auth.py              ← the application under test: AuthService
│       └── config.py            ← loading the environment configuration
├── tests/
│   └── unit/
│       ├── test_auth_basic.py
│       ├── test_config.py
│       ├── test_login_data_driven.py
│       ├── test_login_parametrize.py
│       ├── test_scopes.py
│       └── test_shared_state.py
└── examples/s6/                 ← the course demos (some fail on purpose)
```

### 4.4 Hooks: a new command-line option

The first function in `conftest.py` is not a fixture but a **hook**: `pytest_addoption`. pytest calls it at startup and gives it a `parser` object, through which we add new options, exactly like the built-in `-v` or `-k`:

```python
# file: conftest.py
def pytest_addoption(parser):
    parser.addoption(
        "--env", action="store", default=None,
        help="Test environment: dev, staging or prod (default: QA_ENV or staging)",
    )


@pytest.fixture(scope="session")
def config(request):
    """The environment configuration, loaded ONCE per session."""
    return load_config(env=request.config.getoption("--env"))
```

- **`parser.addoption("--env", ...)`** declares the option. `default=None` means "if you do not give it, someone else decides" (the environment variable or the default value, see Chapter 6).
- **`request.config.getoption("--env")`** reads the value in the fixture.
- **The run** becomes `pytest --env dev` or `pytest --env staging`, and the same tests run on different environments without any code change.
- **`pytest --help`** shows the new option, together with the `help=` text, in the "custom options" section. A new colleague discovers it on their own.

> 💡 Did you know? The command **`pytest --fixtures`** lists all the fixtures available for a folder (yours and those built into pytest), together with the docstring of each. It is the fastest way to find out "what can I request in a test" when you join a new project.

::: tip 💡 QualiAdept Analogy: "The notice board in the hallway"
In an office, information for everyone (the schedule, the emergency numbers, the guest Wi-Fi password) is not e-mailed to each person; it goes on the notice board in the hallway. Each department also has a board of its own, with information just for them. The root `conftest.py` is the notice board in the hallway; `tests/api/conftest.py` is the API team's board. Nobody "imports" the notice board: you walk past it and read it.
:::


#### 🕵️ The Tester's Eye: the 2,000-line `conftest.py`

In large projects, the root `conftest.py` tends to become a junk drawer: unused fixtures, duplicates with slightly different names (`admin`, `admin_user`, `logged_admin`), autouse fixtures nobody understands any more. Three hygiene rules: **move specific fixtures** into the `conftest.py` of the folder that uses them; **name them consistently** (nouns: `admin_session`, not `login_admin`); **delete** what nobody uses any more. A fixture is production code of the QA team too, and deserves the same attention in code review.

#### 🧪 Reflection Exercise

Your project has API tests for the Simple Books API and UI tests for OrangeHRM. Where would you put an `api_token` fixture? And a `browser` fixture? And `config`? Draw the folder tree with the `conftest.py` files you need.

---

## Chapter 5: Parametrization – One Test, Dozens of Scenarios 🔁

::: info 🧠 Perspective
In QA Manual (Session 5) we learned the design techniques: **equivalence partitioning** and **boundary value analysis**. Their result is a *table* of test cases: the same action, with different data and different expected results. Writing a separate test for each row would be wasteful and a source of copy-paste. **Parametrization** translates the table directly into code: you write the test logic once, and pytest runs it for each row, as an independent test.
:::


### 5.1 `@pytest.mark.parametrize`: the first example

The rule: the username ignores case and leading/trailing spaces. Four variants, the same expected result:

```python
# file: tests/unit/test_login_parametrize.py
@pytest.mark.parametrize("username", ["Admin", "admin", "ADMIN", "  Admin  "])
def test_username_ignores_case_and_spaces(auth_service, username):
    token = auth_service.login(username, "QaAdmin#2026")
    assert auth_service.whoami(token) == "admin"
```

- **The first argument** (`"username"`) is the name of the parameter, exactly as it appears in the test's signature.
- **The second argument** is the list of values. pytest creates one test for each.
- **Fixtures and parameters combine freely**: the test receives both `auth_service` (fixture) and `username` (parameter).

![Fig. 9 — @pytest.mark.parametrize: one function, several tests](/images/sessions/python-for-testing/py_s6_en/fig09_parametrize_expansion.png)
<span class="image-caption">**Fig. 9** — @pytest.mark.parametrize: one function, several tests:</span>

- **One function, four tests**: each value becomes a separate test, with its ID in square brackets.
- **Independence**: if the `[  Admin  ]` variant fails, the other three still run and report. In a `for` loop inside a single test, the first failure would have hidden the others.
- **The case ID** appears in the report and in CI, so you know exactly which scenario failed without opening the code.

### 5.2 Several parameters and readable IDs

When a scenario has several pieces of data (user, password, expected result), we pass them as tuples. Because the automatically generated IDs become hard to read, we give them explicitly with `ids=[...]`:

```python
# file: tests/unit/test_login_parametrize.py
@pytest.mark.parametrize(
    "username, password, expected_code",
    [
        ("Admin", "qaadmin#2026", "INVALID_CREDENTIALS"),
        ("nobody", "Anything#123", "INVALID_CREDENTIALS"),
        ("", "QaAdmin#2026", "REQUIRED"),
        ("Admin", "", "REQUIRED"),
        ("former.employee", "Left#2024", "INACTIVE"),
    ],
    ids=["password-wrong-case", "unknown-user", "empty-user", "empty-password", "inactive-account"],
)
def test_login_is_rejected(auth_service, username, password, expected_code):
    with pytest.raises(AuthError) as exc_info:
        auth_service.login(username, password)
    assert exc_info.value.code == expected_code
```

Without `ids`, pytest would build the IDs from the values, joined with hyphens. Here is what the automatic IDs look like for a similar test:

```text
$ pytest -q --collect-only examples/s6/test_default_ids.py
examples/s6/test_default_ids.py::test_ids_without_names[Admin-qaadmin#2026-INVALID_CREDENTIALS]
examples/s6/test_default_ids.py::test_ids_without_names[-QaAdmin#2026-REQUIRED]
examples/s6/test_default_ids.py::test_ids_without_names[ana.popescu-p\xe4ssword-INVALID_CREDENTIALS]

3 tests collected in 0.04s
```

- **`[-QaAdmin#2026-REQUIRED]`**: an empty string becomes "nothing" between hyphens, hard to notice.
- **`[ana.popescu-p\xe4ssword-INVALID_CREDENTIALS]`**: non-ASCII characters (ä, é, ș) are shown by default as escape codes (`\x..`, `\u....`). One more reason to choose **short IDs, without accented letters**, that describe the *scenario*, not the data: `empty-password`, `inactive-account`.
- **The password appears in the ID**: in CI reports, IDs are visible to the whole team. Do not put sensitive data in parameters that end up in the ID.

The result of running the whole file:

```text
$ pytest -v tests/unit/test_login_parametrize.py
======================== test session starts =========================
collected 15 items

tests/unit/test_login_parametrize.py::test_username_ignores_case_and_spaces[Admin] PASSED [  6%]
tests/unit/test_login_parametrize.py::test_username_ignores_case_and_spaces[admin] PASSED [ 13%]
tests/unit/test_login_parametrize.py::test_username_ignores_case_and_spaces[ADMIN] PASSED [ 20%]
tests/unit/test_login_parametrize.py::test_username_ignores_case_and_spaces[  Admin  ] PASSED [ 26%]
tests/unit/test_login_parametrize.py::test_login_is_rejected[password-wrong-case] PASSED [ 33%]
tests/unit/test_login_parametrize.py::test_login_is_rejected[unknown-user] PASSED [ 40%]
tests/unit/test_login_parametrize.py::test_login_is_rejected[empty-user] PASSED [ 46%]
tests/unit/test_login_parametrize.py::test_login_is_rejected[empty-password] PASSED [ 53%]
tests/unit/test_login_parametrize.py::test_login_is_rejected[inactive-account] PASSED [ 60%]
tests/unit/test_login_parametrize.py::test_password_rules[exactly-8-chars] PASSED [ 66%]
tests/unit/test_login_parametrize.py::test_password_rules[7-chars] PASSED [ 73%]
tests/unit/test_login_parametrize.py::test_password_rules[no-uppercase] PASSED [ 80%]
tests/unit/test_login_parametrize.py::test_password_rules[no-lowercase] PASSED [ 86%]
tests/unit/test_login_parametrize.py::test_password_rules[no-digit] PASSED [ 93%]
tests/unit/test_login_parametrize.py::test_password_rules[with-diacritics] XFAIL [100%]

=================== 14 passed, 1 xfailed in 0.04s ====================
```

### 5.3 `pytest.param`: a case with its own ID and marker

The last test in the file uses **`pytest.param(...)`**, which lets you give each case an ID and, when needed, a **marker**. The `with-diacritics` case documents a known defect: the application rejects passwords with accented letters, even though the security policy allows them. Instead of deleting the test or letting it fail every day, we mark it `xfail` ("expected to fail"), with the defect reference:

```python
# file: tests/unit/test_login_parametrize.py
@pytest.mark.parametrize(
    "password, is_valid",
    [
        pytest.param("Scurta#1", True, id="exactly-8-chars"),
        pytest.param("Scurt#1", False, id="7-chars"),
        pytest.param("faramajuscula#1", False, id="no-uppercase"),
        pytest.param("FARAMINUSCULA#1", False, id="no-lowercase"),
        pytest.param("FaraCifra#", False, id="no-digit"),
        pytest.param("Pässword#2026", True, id="with-diacritics",
                     marks=pytest.mark.xfail(reason="BUG-142: passwords with diacritics are rejected")),
    ],
)
def test_password_rules(password, is_valid):
    if is_valid:
        validate_password(password)        # must not raise any exception
    else:
        with pytest.raises(ValueError):
            validate_password(password)
```

- **`XFAIL`** in the report means: the test failed, exactly as we expected, and the suite stays green.
- **The neighbouring cases** (`exactly-8-chars`, `7-chars`) are the boundary values of the "at least 8 characters" rule, straight from QA Manual, Session 5.
- **`xfail_strict = true`** in `pytest.ini` (Chapter 6) means that on the day the developers fix the defect, the test becomes **FAILED** with the message `XPASS(strict)`. You find out immediately that the defect was closed and you remove the marker. Without strict mode, the test would quietly pass as `XPASS`, and the old marker would stay there for months.

> 💡 Did you know? You can stack several `@pytest.mark.parametrize` decorators on the same test. pytest then builds the **Cartesian product**: 3 values × 2 values = 6 tests. This is useful for combinations such as "role × environment", but it grows quickly. For hundreds of combinations, the reduction techniques from QA Manual (for example pairwise testing) are a better fit.

### 5.4 Parametrized fixtures

Parametrization can also live in a fixture, with the `params` argument. Any test that requests the fixture automatically runs once for each value, and the current value is read from `request.param`. The example below validates all three configuration files without writing three tests:

```python
# file: tests/unit/test_config.py
@pytest.fixture(params=VALID_ENVS)
def env_config(request):
    """Parametrized fixture: every test that requests it runs once per environment."""
    return load_config(request.param, environ={})


def test_every_env_has_a_valid_base_url(env_config):
    assert env_config.base_url.startswith(("https://", "http://localhost"))


def test_every_env_has_a_reasonable_timeout(env_config):
    assert 0 < env_config.timeout <= 30
```

Two tests × three environments = six tests. When someone adds a new environment to `VALID_ENVS`, the tests cover it automatically.

### 5.5 Data-driven tests: the scenarios in a JSON file

Sometimes the scenarios should not live in the code at all: a business analyst maintains them, they come from a Jira or TestRail export (Session 4), or there are simply many of them. We put them in a data file:

```json
[
  {
    "id": "admin-valid",
    "username": "Admin",
    "password": "QaAdmin#2026",
    "expected": "OK"
  },
  {
    "id": "username-uppercase",
    "username": "ADMIN",
    "password": "QaAdmin#2026",
    "expected": "OK"
  },
  {
    "id": "username-with-spaces",
    "username": "  Admin ",
    "password": "QaAdmin#2026",
    "expected": "OK"
  },
  {
    "id": "password-wrong-case",
    "username": "Admin",
    "password": "qaadmin#2026",
    "expected": "INVALID_CREDENTIALS"
  },
  {
    "id": "unknown-user",
    "username": "nobody",
    "password": "Anything#123",
    "expected": "INVALID_CREDENTIALS"
  },
  {
    "id": "empty-password",
    "username": "Admin",
    "password": "",
    "expected": "REQUIRED"
  },
  {
    "id": "inactive-account",
    "username": "former.employee",
    "password": "Left#2024",
    "expected": "INACTIVE"
  }
]
```

The test reads them at collection time and turns them into `pytest.param`, with the ID from the file:

```python
# file: tests/unit/test_login_data_driven.py
"""Data-driven tests: the login cases come from data/login_cases.json (Chapter 5)."""
import json
from pathlib import Path

import pytest

from src.qa_utils.auth import AuthError

CASES_FILE = Path(__file__).resolve().parents[2] / "data" / "login_cases.json"


def load_login_cases():
    cases = json.loads(CASES_FILE.read_text(encoding="utf-8"))
    return [
        pytest.param(c["username"], c["password"], c["expected"], id=c["id"])
        for c in cases
    ]


@pytest.mark.regression
@pytest.mark.parametrize("username, password, expected", load_login_cases())
def test_login_from_data_file(auth_service, username, password, expected):
    if expected == "OK":
        token = auth_service.login(username, password)
        assert auth_service.whoami(token) == username.strip().lower()
    else:
        with pytest.raises(AuthError) as exc_info:
            auth_service.login(username, password)
        assert exc_info.value.code == expected
```

```text
$ pytest -q --collect-only tests/unit/test_login_data_driven.py
tests/unit/test_login_data_driven.py::test_login_from_data_file[admin-valid]
tests/unit/test_login_data_driven.py::test_login_from_data_file[username-uppercase]
tests/unit/test_login_data_driven.py::test_login_from_data_file[username-with-spaces]
tests/unit/test_login_data_driven.py::test_login_from_data_file[password-wrong-case]
tests/unit/test_login_data_driven.py::test_login_from_data_file[unknown-user]
tests/unit/test_login_data_driven.py::test_login_from_data_file[empty-password]
tests/unit/test_login_data_driven.py::test_login_from_data_file[inactive-account]

7 tests collected in 0.04s
```

![Fig. 10 — Data-driven tests: from JSON into pytest](/images/sessions/python-for-testing/py_s6_en/fig10_data_driven.png)
<span class="image-caption">**Fig. 10** — Data-driven tests: from JSON into pytest:</span>

- **The JSON file** contains only data: ID, user, password, expected result.
- **`load_login_cases()`** runs only once, when pytest collects the tests, and creates one `pytest.param` for each case.
- **Each row becomes a test**, with the ID from the file.
- **A new case** means a new row in the JSON. The Python code does not change, so the risk of breaking the test goes down.

### 5.6 Parametrization is QA Manual test design, written in code

| The QA Manual technique (Session 5) | How it shows up in pytest |
|---|---|
| Equivalence partitioning (EP) | one `pytest.param` case per class: valid, unknown user, wrong password, empty field, inactive account |
| Boundary value analysis (BVA) | `7-chars` (invalid) and `exactly-8-chars` (valid) for the "at least 8" rule |
| Decision tables | each column of the table becomes a row in the parameter list |
| Known defects | `pytest.param(..., marks=pytest.mark.xfail(reason="BUG-142: ..."))` |
| Requirements traceability | the case ID (`inactive-account`) or the test name linked to the Jira requirement |

![Photo 4 — An old cookie cutter](/images/sessions/python-for-testing/photos/py_s6_cookie_cutters.jpg)
<span class="image-caption">**Photo 4** — An old cookie cutter. With the same cutter you cut dozens of cookies from different doughs; with the same parametrized test you check dozens of scenarios with different data. Source: ktk17028, Wikimedia Commons, licence CC BY 2.0.</span>

::: tip 💡 QualiAdept Analogy: "The cookie cutter"
You do not carve each cookie with a knife. You make a good cutter, once, and then press it into the dough as many times as you like: plain dough, cocoa, walnut. The parametrized test is the cutter: the verification logic, carefully written once. The parameters are the doughs. If the cutter is crooked, every cookie comes out crooked: that is why a parametrized test deserves double attention in code review.
:::


#### 🕵️ The Tester's Eye: ten green tests can check nothing

Parametrization multiplies everything in the test, weaknesses included. A test with `assert response is not None` parametrized over 50 cases reports 50 green tests that check almost nothing. Before adding cases, check the test on a single case and **break the application on purpose** (for example, invert the account-lockout condition). If the test does not fail, do not parametrize it: fix the assertion first. And check the IDs: two cases with the same ID in the report almost always mean a case that was copied and not changed.

#### 🧪 Reflection Exercise

The "Number of leave days" field in OrangeHRM accepts values between 0.5 and 30. Write the table of cases (EP + BVA) as a list of `pytest.param`, with readable IDs. How many tests result? Which of them would deserve an `xfail` marker if the application rejects the value 0.5 today?

---

## Chapter 6: Configuration Files – pytest.ini, Environments and requirements.txt ⚙️

::: info 🧠 Perspective
A professional test framework runs the same way on your laptop, on your colleague's laptop and on the CI server (Session 10). For that, all the "settings" must be written in files versioned in Git, not in someone's head: which folders contain tests, which markers are allowed, which environment we run on, which library versions we use. And the secrets (passwords, tokens) must live **outside** those files. In this chapter we build the three layers: the pytest configuration, the configuration of the test environments, and the project's dependencies.
:::


### 6.1 `pytest.ini`, line by line

```ini
[pytest]
testpaths = tests
pythonpath = .
addopts = --strict-markers
markers =
    smoke: fast, critical tests, run on every commit
    regression: the full regression suite
    security: security tests (account lockout, error messages)
    slow: slow tests, run only in the nightly build
xfail_strict = true
```

| Option | What it does | Why we want it |
|---|---|---|
| `[pytest]` | the section pytest reads | without it, the file is ignored |
| `testpaths = tests` | where pytest looks for tests when you just run `pytest` | fast collection, without going into `examples/` or `.venv/` |
| `pythonpath = .` | adds the project root to the import path | `from src.qa_utils.auth import ...` works from any test |
| `addopts = --strict-markers` | options added automatically to every run | the whole team runs with the same rules |
| `markers = ...` | the list of allowed markers, with a description | living documentation: `pytest --markers` shows them |
| `xfail_strict = true` | an `xfail` test that passes becomes FAILED | we find out immediately when a known defect has been fixed |

### 6.2 Registered markers and `--strict-markers`

Markers (`@pytest.mark.smoke`, `@pytest.mark.regression`, `@pytest.mark.security`) let you run only part of the suite, with the **`-m`** option you saw in Session 5:

```text
$ pytest -v -m smoke
======================== test session starts =========================
collected 46 items / 44 deselected / 2 selected

tests/unit/test_auth_basic.py::test_admin_can_log_in PASSED     [ 50%]
tests/unit/test_auth_basic.py::test_wrong_password_is_rejected PASSED [100%]

================== 2 passed, 44 deselected in 0.08s ==================
```

But what happens if someone misspells a marker name?

```python
# file: examples/s6/test_marker_typo.py
"""Demo: a typo in a marker, caught by --strict-markers."""
import pytest


@pytest.mark.smok          # should be: smoke
def test_login_page_opens():
    assert True
```

Without `--strict-markers`, pytest would only show a warning, and the test would never be selected by `-m smoke`: a smoke test that silently does not run in the pipeline. With `--strict-markers`, the run stops with a clear error:

```text
$ pytest -q examples/s6/test_marker_typo.py
=============================== ERRORS ===============================
__________ ERROR collecting examples/s6/test_marker_typo.py __________
'smok' not found in `markers` configuration option
====================== short test summary info =======================
ERROR examples/s6/test_marker_typo.py - Failed: 'smok' not found in `markers` configuration option
!!!!!!!!!!!!!!! Interrupted: 1 error during collection !!!!!!!!!!!!!!!
1 error in 0.04s
```

> 💡 Did you know? Starting with **pytest 9.0**, the configuration can also live in a **`pytest.toml`** file or in the **`[tool.pytest]`** section of `pyproject.toml`, with native TOML types (lists, numbers, booleans). Since version 9 there is also a `strict` option that switches on all the strict checks in one go. At the same time, the `xfail_strict` option got a new name, `strict_xfail`, for consistency; the old name is still accepted. `pytest.ini` remains fully supported; we use it in the course because it works identically on all recent pytest versions. If your team already uses `pyproject.toml`, you can move the configuration there.

```toml
# pyproject.toml – the pytest.ini equivalent in native TOML format (pytest 9+)
[tool.pytest]
testpaths = ["tests"]
pythonpath = ["."]
addopts = ["--strict-markers"]
xfail_strict = true
markers = [
    "smoke: fast, critical tests, run on every commit",
    "regression: the full regression suite",
]
```

### 6.3 Configuration per environment: dev, staging, prod

The same tests must run on several environments: locally (`dev`), on the team's shared test environment (`staging`) and sometimes, for read-only checks only, on production (`prod`). The differences between environments (addresses, timeouts, what you are allowed to do) live in separate JSON files:

```json
{
  "base_url": "https://opensource-demo.orangehrmlive.com",
  "api_base_url": "https://simple-books-api.click",
  "timeout": 10,
  "read_only": false,
  "admin_user": "Admin"
}
```

```json
{
  "base_url": "https://hr.qualiadept.example",
  "api_base_url": "https://api.qualiadept.example",
  "timeout": 15,
  "read_only": true,
  "admin_user": "qa.readonly"
}
```

The code that loads them, `src/qa_utils/config.py`:

```python
# file: src/qa_utils/config.py
"""Environment configuration (dev / staging / prod) of the test framework.

Priority order for choosing the environment:
1. the command-line option:   pytest --env dev
2. the environment variable:  QA_ENV=dev
3. the default value:         staging
Secrets (passwords, tokens) do NOT live in the JSON files, but in environment variables.
"""
import json
import os
from dataclasses import dataclass
from pathlib import Path

CONFIG_DIR = Path(__file__).resolve().parents[2] / "config"
VALID_ENVS = ("dev", "staging", "prod")
DEFAULT_ENV = "staging"


@dataclass(frozen=True)
class EnvConfig:
    name: str
    base_url: str
    api_base_url: str
    timeout: float
    read_only: bool
    admin_user: str
    admin_password: str | None

    @property
    def is_production(self) -> bool:
        return self.name == "prod"


def resolve_env(cli_value=None, environ=None) -> str:
    environ = os.environ if environ is None else environ
    env = (cli_value or environ.get("QA_ENV") or DEFAULT_ENV).strip().lower()
    if env not in VALID_ENVS:
        raise ValueError(f"Unknown environment: {env!r}. Allowed values: {', '.join(VALID_ENVS)}")
    return env


def load_config(env=None, environ=None, config_dir=CONFIG_DIR) -> EnvConfig:
    environ = os.environ if environ is None else environ
    name = resolve_env(env, environ)
    data = json.loads((Path(config_dir) / f"{name}.json").read_text(encoding="utf-8"))
    return EnvConfig(
        name=name,
        base_url=data["base_url"].rstrip("/"),
        api_base_url=data["api_base_url"].rstrip("/"),
        timeout=float(environ.get("QA_TIMEOUT", data.get("timeout", 10))),
        read_only=bool(data.get("read_only", False)),
        admin_user=data.get("admin_user", "Admin"),
        admin_password=environ.get("QA_ADMIN_PASSWORD"),   # the secret comes from the environment, not from the file
    )
```

![Fig. 11 — Which environment do we run? The priority order](/images/sessions/python-for-testing/py_s6_en/fig11_env_priority.png)
<span class="image-caption">**Fig. 11** — Which environment do we run? The priority order:</span>

- **1. The command line** (`pytest --env dev`) has the highest priority: an explicit decision, for one run.
- **2. The environment variable** `QA_ENV` is usually set in the CI pipeline or, permanently, on a tester's computer.
- **3. The default value** (`staging`) is used when nobody said anything. Choose the safest environment for tests as the default, never production.
- **Secrets** do not live in the JSON. `admin_password` comes **only** from the `QA_ADMIN_PASSWORD` environment variable, set locally or in the "secrets" of the CI system.
- **`EnvConfig` is `frozen=True`**: a test cannot accidentally modify the session's shared configuration (Chapter 3, the shared-state trap).

### 6.4 Secrets never go into Git

A password written in a versioned file stays in the Git history forever, even if you delete it in the next commit. The standard practice:

- **Locally**: you set the variable in the terminal or in a `.env` file listed in `.gitignore`.
- **In CI** (Session 10): you define it as a *secret* in GitHub Actions, and the system injects it as an environment variable, masked in the logs.
- **In code**: you read it from the environment and check that it exists, with a clear message if it is missing.

```bash
# Windows (PowerShell)
$env:QA_ENV = "dev"
$env:QA_ADMIN_PASSWORD = "your-local-password"
pytest -m smoke

# macOS / Linux
QA_ENV=dev QA_ADMIN_PASSWORD="your-local-password" pytest -m smoke
```

### 6.5 We test the configuration too: `monkeypatch` and `tmp_path`

The configuration logic is code, so it needs tests. The fixtures built into pytest let us simulate environment variables and files without touching the computer or the real project:

```python
# file: tests/unit/test_config.py
@pytest.mark.parametrize(
    "cli_value, env_var, expected",
    [
        (None, None, "staging"),
        (None, "dev", "dev"),
        ("prod", "dev", "prod"),
        ("  STAGING ", None, "staging"),
    ],
    ids=["default", "from-QA_ENV", "command-line-wins", "normalised"],
)
def test_resolve_env_priority(monkeypatch, cli_value, env_var, expected):
    if env_var is None:
        monkeypatch.delenv("QA_ENV", raising=False)
    else:
        monkeypatch.setenv("QA_ENV", env_var)
    assert resolve_env(cli_value) == expected


def test_unknown_env_is_rejected():
    with pytest.raises(ValueError, match="Unknown environment"):
        resolve_env("productie", environ={})


def test_secret_comes_from_environment(tmp_path, monkeypatch):
    (tmp_path / "dev.json").write_text(json.dumps({
        "base_url": "http://localhost:8080/",
        "api_base_url": "http://localhost:3000",
    }), encoding="utf-8")
    monkeypatch.setenv("QA_ADMIN_PASSWORD", "Secret#2026")
    cfg = load_config("dev", config_dir=tmp_path)
    assert cfg.base_url == "http://localhost:8080"     # the trailing slash was removed
    assert cfg.admin_password == "Secret#2026"
    assert cfg.timeout == 10.0                         # the default value from the code


def test_session_config_is_staging_by_default(config):
    assert config.name == "staging"
    assert config.read_only is False
```

- **`monkeypatch.setenv` / `delenv`** change the `QA_ENV` variable only for the duration of the test. At the end, pytest restores the original value.
- **`tmp_path`** provides a temporary folder where we write a test `dev.json`. The real project stays untouched.
- **`pytest.raises(..., match=...)`** also checks the text of the error, not just its type: a clear message is a requirement too.
- **`test_session_config_is_staging_by_default`** uses the session fixture `config` from `conftest.py`.

```text
$ pytest -v tests/unit/test_config.py
======================== test session starts =========================
collected 14 items

tests/unit/test_config.py::test_resolve_env_priority[default] PASSED [  7%]
tests/unit/test_config.py::test_resolve_env_priority[from-QA_ENV] PASSED [ 14%]
tests/unit/test_config.py::test_resolve_env_priority[command-line-wins] PASSED [ 21%]
tests/unit/test_config.py::test_resolve_env_priority[normalised] PASSED [ 28%]
tests/unit/test_config.py::test_unknown_env_is_rejected PASSED  [ 35%]
tests/unit/test_config.py::test_secret_comes_from_environment PASSED [ 42%]
tests/unit/test_config.py::test_session_config_is_staging_by_default PASSED [ 50%]
tests/unit/test_config.py::test_every_env_has_a_valid_base_url[dev] PASSED [ 57%]
tests/unit/test_config.py::test_every_env_has_a_valid_base_url[staging] PASSED [ 64%]
tests/unit/test_config.py::test_every_env_has_a_valid_base_url[prod] PASSED [ 71%]
tests/unit/test_config.py::test_every_env_has_a_reasonable_timeout[dev] PASSED [ 78%]
tests/unit/test_config.py::test_every_env_has_a_reasonable_timeout[staging] PASSED [ 85%]
tests/unit/test_config.py::test_every_env_has_a_reasonable_timeout[prod] PASSED [ 92%]
tests/unit/test_config.py::test_destructive_flow_runs_only_on_writable_env PASSED [100%]

========================= 14 passed in 0.31s =========================
```

### 6.6 The safety fence for production

The configuration has a `read_only` field. The `writable_env` fixture in `conftest.py` uses it to stop tests that change data on protected environments:

```python
# file: conftest.py
@pytest.fixture
def writable_env(config):
    """Stops tests that change data on protected environments (prod or read_only)."""
    if config.is_production or config.read_only:
        pytest.skip(f"Environment {config.name!r} is protected: tests that change data do not run here")
    return config
```

```python
# file: tests/unit/test_config.py
@pytest.mark.regression
def test_destructive_flow_runs_only_on_writable_env(writable_env, make_user, auth_service):
    make_user("qa.cleanup.check")
    assert auth_service.exists("qa.cleanup.check")
```

On `staging` the test runs (you can see it `PASSED` in the run above). On `prod`, it is skipped automatically, with the reason shown:

```text
$ pytest -v --env prod tests/unit/test_config.py::test_destructive_flow_runs_only_on_writable_env
======================== test session starts =========================
collected 1 item

tests/unit/test_config.py::test_destructive_flow_runs_only_on_writable_env SKIPPED [100%]

========================= 1 skipped in 0.05s =========================
```

![Fig. 12 — The safety fence for production environments](/images/sessions/python-for-testing/py_s6_en/fig13_production_guard.png)
<span class="image-caption">**Fig. 12** — The safety fence for production environments:</span>

- **Destructive tests** (which create or delete data) request the `writable_env` fixture.
- **On `dev` and `staging`** the fixture returns the configuration, and the test runs normally.
- **On `prod` or any environment marked `read_only`**, the fixture calls `pytest.skip(...)`, and the test never gets to touch anything.
- **The decision is centralised**: it does not depend on each tester's attention, but on a single fixture, checked in code review. The Bonus Chapter shows why this matters.

### 6.7 `requirements.txt`: the same versions, everywhere

```text
# Project dependencies – pinned versions, for identical runs locally and in CI
pytest==9.2.0
requests==2.34.2
jsonschema==4.26.0
```

![Fig. 13 — requirements.txt: how strictly do we pin versions?](/images/sessions/python-for-testing/py_s6_en/fig12_version_pinning.png)
<span class="image-caption">**Fig. 13** — requirements.txt: how strictly do we pin versions?:</span>

- **`==`** pins exactly the version. Runs are identical on any computer, and upgrading is a conscious decision, in a separate commit.
- **`~=9.2.0`** accepts only patch releases (9.2.1, 9.2.2), not 9.3.
- **`>=9.0`** accepts any new version, including a future version 10, with possible incompatible changes.
- **Without a version**, every installation takes the latest version available at that moment: the classic source of "it works on my machine".

The full workflow, recapped from Session 1, plus the two maintenance commands:

```bash
python -m venv .venv
.venv\Scripts\activate          # Windows  (macOS/Linux: source .venv/bin/activate)
pip install -r requirements.txt
pytest -q

pip list --outdated             # which libraries have newer versions
pip freeze > requirements-lock.txt   # a complete snapshot, with all indirect dependencies
```

> 💡 Did you know? `pip freeze` writes **all** the installed packages, including the indirect dependencies (for example `pluggy` and `iniconfig`, which pytest needs). Many teams keep a short, hand-written `requirements.txt` with the libraries they use directly, and an automatically generated "lock" file, for 100% reproducible runs in CI.

![Photo 5 — The overhead panel above the pilots in an Airbus A320](/images/sessions/python-for-testing/photos/py_s6_overhead_panel.jpg)
<span class="image-caption">**Photo 5** — The overhead panel above the pilots in an Airbus A320, in cruise. Every switch has a documented position for each phase of flight, and the pilots check them against a written checklist, not from memory. Configuration files play the same role for the test suite. Source: Olivier Cleynen, Wikimedia Commons, licence CC BY-SA 3.0.</span>

::: tip 💡 QualiAdept Analogy: "The pilot's checklist"
A pilot with 20,000 flying hours still reads the checklist before take-off. Not because they do not know the job, but because a forgotten setting is unforgiving. `pytest.ini`, `config/*.json` and `requirements.txt` are your suite's checklist: they say, in writing, how it runs, on which environment and with which versions. A new tester on the team does not need to ask anyone "how do I start the tests?": they read the files and run `pytest`.
:::


#### 🕵️ The Tester's Eye: where secrets hide

In any project you take over, search first of all for: `password`, `token`, `secret`, `apikey` in the `.py`, `.json` and `.ini` files and in the Git history. A real token found in a test repository is a security incident, even if "it was only for staging": staging environments often contain copies of real data. And if you find one, deleting it from the file is not enough: the token must be **revoked** and replaced, because it stays in the history.

#### 🧪 Reflection Exercise

Your colleague suggests putting `admin_password` directly in `config/staging.json`, "so we don't have to set variables every time". What three arguments do you give them? What convenient alternative do you suggest for working locally?

---

## Chapter 7: 🛡️ The Tester's Eye & AI Guardrails – AI-Generated Fixtures

::: info 🧠 Perspective
AI assistants write fixtures very quickly and, most of the time, they "work". The problem is that a wrong fixture does not fail itself: it makes dozens of tests that use it fail or, worse, pass. Because a fixture sits underneath dozens of tests, a mistake in it spreads everywhere. In Session 1 we learned to audit the assertions generated by AI; now you audit the infrastructure the tests stand on.
:::


### 7.1 A fixture "that works", with five problems

Here is a typical example of code an AI assistant might generate for the request "write me a pytest fixture for logging in to OrangeHRM". **Do not use it as it is**:

```python
# ⚠️ AI-generated code with deliberate problems – DO NOT use it as it is
import pytest
from src.qa_utils.auth import AuthService

USERS = [{"username": "Admin", "password": "admin123", "role": "Admin"}]

@pytest.fixture(scope="session")
def logged_in_admin():
    service = AuthService()
    for u in USERS:
        service.register(**u)
    token = service.login("Admin", "admin123")
    return service, token
```

| # | The problem | Why it matters | How to fix it |
|---|---|---|---|
| 1 | `scope="session"` for an object the tests modify | a test that locks the account locks it for all the following tests | `scope="function"` for the service; `session` only for read-only data |
| 2 | `return` instead of `yield` | there is no logout, sessions pile up | `yield token`, then `service.logout(token)` |
| 3 | the password written in code | it ends up in Git and in its history | read it from `config` / the environment variable |
| 4 | returns a tuple `(service, token)` | tests write `logged_in_admin[0]`, hard to read | two fixtures: `auth_service` and `admin_session` |
| 5 | the duplicated `USERS` list | it drifts away from `data/users.json` | reuse the `users_data` fixture |

### 7.2 The QualiAdept checklist for fixtures (generated or hand-written)

1. **Scope**: is the returned object modified by any test? If so, `function`.
2. **Cleanup**: does it create anything? Then it has `yield` and a teardown. Is the setup short enough not to leave orphaned resources?
3. **Secrets**: is any password, key or token written in the code?
4. **Single responsibility**: does the fixture do one thing? Does its name say exactly what it does?
5. **Duplication**: is there already a fixture doing the same thing (`pytest --fixtures`)?
6. **Environment**: can it run on production? If it changes data, it requests `writable_env`.
7. **Verification**: did you run `pytest --setup-show` and see how many times it is created?

#### 🕵️ The Tester's Eye: ask the AI about the teardown

A simple and effective trick: after the assistant generates a fixture, ask it explicitly "What happens to the data created if the test fails? And if the setup fails halfway?". Often the answer makes it correct its own code. But the final decision is yours: run the test with an assertion broken on purpose and check with `--setup-show` that the teardown really runs.

#### 🧪 Reflection Exercise

Ask an AI assistant for a fixture that "creates a new employee in OrangeHRM through the API and deletes it after the test". Run it through the checklist above. How many of the seven points does it meet on the first try?

---

## Chapter 8: 💻 Practical Coding Challenges (Compiler Challenges)

::: info 🧠 Perspective
The challenges in this session practise the **thinking** behind fixtures and parametrization, not just the pytest syntax. That is why they are written so they run in the in-browser compiler too, without pytest installed: the scenario tables are checked with a loop, and the `yield` fixtures are "started" by hand with `next()`, exactly as pytest does behind the scenes (Chapter 2). In the source code archive you will also find, for each challenge, the "pytest" version of the tests, ready to run locally with `pytest -q`. The full solutions are in the Appendix, but try on your own first.
:::


### 8.1 Challenge 1: the scenario table for login

**Scenario:** you received the function `login_result(username, password)`, a simplified version of the course's authentication service. It returns `"OK"` or an error code.

**Task:** fill in the `LOGIN_CASES` list with **at least 8 scenarios**, in the form `(id, username, password, expected_result)`, so that you cover every possible result, a username written in capitals, one with leading/trailing spaces, and a password whose letter case differs from the correct one. The IDs must be unique.

```python
# Starter code – Challenge 1
USERS = {
    "admin": {"password": "QaAdmin#2026", "active": True},
    "ana.popescu": {"password": "Parola#Ana1", "active": True},
    "former.employee": {"password": "Left#2024", "active": False},
}


def login_result(username, password):
    """Returns "OK" or the error code: REQUIRED, INVALID_CREDENTIALS, INACTIVE."""
    key = (username or "").strip().lower()
    if not key or not password:
        return "REQUIRED"
    user = USERS.get(key)
    if user is None:
        return "INVALID_CREDENTIALS"
    if not user["active"]:
        return "INACTIVE"
    if user["password"] != password:
        return "INVALID_CREDENTIALS"
    return "OK"


# Fill in the scenario table: (id, username, password, expected_result)
LOGIN_CASES = [
    ("admin-valid", "Admin", "QaAdmin#2026", "OK"),
    # add at least 7 more scenarios
]
```

```python
# Verification tests – Challenge 1
ids = [case[0] for case in LOGIN_CASES]
assert len(LOGIN_CASES) >= 8, "you need at least 8 scenarios"
assert len(ids) == len(set(ids)), "the IDs must be unique"
assert all(case_id.isascii() and " " not in case_id for case_id in ids), "short IDs, no accents or spaces"
assert {case[3] for case in LOGIN_CASES} >= {"OK", "REQUIRED", "INVALID_CREDENTIALS", "INACTIVE"}, "cover every result"
assert any(case[1].strip().isupper() and case[3] == "OK" for case in LOGIN_CASES), "missing an uppercase username"
assert any(case[1] != case[1].strip() and case[3] == "OK" for case in LOGIN_CASES), "missing a username with spaces"
assert any(case[2].lower() == "qaadmin#2026" and case[2] != "QaAdmin#2026" for case in LOGIN_CASES), "missing the wrong-case password"
for case_id, username, password, expected in LOGIN_CASES:
    actual = login_result(username, password)
    assert actual == expected, f"{case_id}: expected {expected}, got {actual}"
print("Challenge 1: all tests passed")   # → Challenge 1: all tests passed
```

**Hint:** think in equivalence classes (QA Manual, Session 5): a basic valid case, the "odd" valid variants (capitals, spaces), then one case for each error code. What happens if both the username and the password are empty?

### 8.2 Challenge 2: a fixture with guaranteed cleanup

**Scenario:** the API tests create temporary users in a store (`UserStore`). At the end of each test, the users must be deleted, **in the reverse order of creation**, even if the test fails. What is more: if the setup fails halfway (the second user already exists), the first user, already created, must be deleted immediately, because pytest does not run the teardown of a fixture that never reached `yield`.

**Task:** complete the generator function `temporary_users(store, usernames)`. It will be used as a fixture: it creates the users, yields their list, then deletes them.

```python
# Starter code – Challenge 2
class UserStore:
    def __init__(self):
        self.users = {}
        self.log = []

    def create(self, username):
        if username in self.users:
            raise ValueError(f"{username} already exists")
        self.users[username] = {"username": username}
        self.log.append(f"create {username}")

    def delete(self, username):
        self.users.pop(username, None)
        self.log.append(f"delete {username}")


def temporary_users(store, usernames):
    """Generator fixture: creates the users, hands them to the test, then deletes them in reverse order."""
    # 1. create each user in `usernames` and remember what you created
    # 2. if a creation fails, delete what you already created and re-raise the error
    # 3. yield the list of created users
    # 4. after yield: delete them in the REVERSE order of creation
    pass
```

```python
# Verification tests – Challenge 2
store = UserStore()
gen = temporary_users(store, ["ana", "ion"])
created = next(gen)                               # SETUP, exactly like pytest
assert created == ["ana", "ion"]
assert set(store.users) == {"ana", "ion"}
next(gen, None)                                   # TEARDOWN
assert store.users == {}
assert store.log == ["create ana", "create ion", "delete ion", "delete ana"]

store2 = UserStore()
gen2 = temporary_users(store2, ["tester"])
next(gen2)
try:
    raise AssertionError("the test failed")        # we simulate a failed test
except AssertionError:
    pass
finally:
    next(gen2, None)                              # pytest runs the teardown anyway
assert store2.users == {}

store3 = UserStore()
store3.create("ion")                              # "ion" already exists
gen3 = temporary_users(store3, ["ana", "ion"])
try:
    next(gen3)
    raise AssertionError("ValueError expected")
except ValueError:
    pass
assert set(store3.users) == {"ion"}, "ana must be deleted when the setup fails halfway"
print("Challenge 2: all tests passed")   # → Challenge 2: all tests passed
```

**Hint:** a `created` list and a `try` / `except` block around the creation loop. In `except`, walk `reversed(created)`, delete, then write a bare `raise`, so the error reaches pytest.

### 8.3 Challenge 3: the scenarios come from a JSON file

**Scenario:** the business analyst maintains the login scenarios in a JSON file. Before they become tests, the framework must validate them: a wrong file must stop the run with a clear message, not produce "odd" tests.

**Task:** complete `load_cases(json_text)`. The function returns a list of tuples `(id, username, password, expected)`, in file order, and raises `ValueError` if: a required key is missing, an ID is repeated, an ID has accented letters or spaces, or `expected` is not an allowed result.

```python
# Starter code – Challenge 3
import json

ALLOWED_RESULTS = {"OK", "REQUIRED", "INVALID_CREDENTIALS", "INACTIVE", "LOCKED"}
REQUIRED_KEYS = ("id", "username", "password", "expected")


def load_cases(json_text):
    """Returns [(id, username, password, expected), ...] or raises ValueError."""
    pass
```

```python
# Verification tests – Challenge 3
good = '[{"id": "admin-valid", "username": "Admin", "password": "QaAdmin#2026", "expected": "OK"},' \
       ' {"id": "empty-password", "username": "Admin", "password": "", "expected": "REQUIRED"}]'
assert load_cases(good) == [("admin-valid", "Admin", "QaAdmin#2026", "OK"),
                            ("empty-password", "Admin", "", "REQUIRED")]
bad_files = {
    "missing key": '[{"id": "x", "username": "Admin", "expected": "OK"}]',
    "duplicate id": '[{"id": "x", "username": "a", "password": "b", "expected": "OK"},'
                    ' {"id": "x", "username": "c", "password": "d", "expected": "OK"}]',
    "id with accents": '[{"id": "pässword-empty", "username": "a", "password": "", "expected": "REQUIRED"}]',
    "unknown result": '[{"id": "x", "username": "a", "password": "b", "expected": "SUCCESS"}]',
}
for problem, text in bad_files.items():
    try:
        load_cases(text)
        raise AssertionError(f"ValueError expected for: {problem}")
    except ValueError:
        pass
print("Challenge 3: all tests passed")   # → Challenge 3: all tests passed
```

**Hint:** `json.loads()` turns the text into a list of dictionaries. Keep the IDs in a `set` to detect repetitions. `str.isascii()` helps with accented letters.

### 8.4 Challenge 4: the right environment, at the right time

**Scenario:** the framework must decide which environment it runs on and refuse destructive tests on protected environments (the HBO Max lesson in the Bonus Chapter).

**Task:** complete two functions:

- `resolve_env(cli_value=None, environ=None)` returns the environment, with the priority: the command-line value, then `environ["QA_ENV"]`, then `"staging"`. Normalise the value (no leading/trailing spaces, lowercase) and raise `ValueError` for an unknown environment.
- `ensure_writable(env_name, read_only=False)` raises `PermissionError` if the environment is protected (`prod`) or `read_only` is `True`; otherwise it returns the environment name.

```python
# Starter code – Challenge 4
VALID_ENVS = ("dev", "staging", "prod")
PROTECTED_ENVS = {"prod"}


def resolve_env(cli_value=None, environ=None):
    """Priority: cli_value > environ["QA_ENV"] > "staging"."""
    pass


def ensure_writable(env_name, read_only=False):
    """Raises PermissionError for protected or read_only environments."""
    pass
```

```python
# Verification tests – Challenge 4
assert resolve_env() == "staging"
assert resolve_env(environ={}) == "staging"
assert resolve_env(environ={"QA_ENV": "dev"}) == "dev"
assert resolve_env("prod", environ={"QA_ENV": "dev"}) == "prod"
assert resolve_env("  STAGING ") == "staging"
assert resolve_env(None, environ={"QA_ENV": ""}) == "staging"
try:
    resolve_env("production")
    raise AssertionError("ValueError expected")
except ValueError:
    pass
assert ensure_writable("dev") == "dev"
assert ensure_writable("staging") == "staging"
for env_name, read_only in [("prod", False), ("staging", True)]:
    try:
        ensure_writable(env_name, read_only)
        raise AssertionError(f"PermissionError expected for {env_name}")
    except PermissionError:
        pass
print("Challenge 4: all tests passed")   # → Challenge 4: all tests passed
```

**Hint:** the expression `a or b or c` returns the first "truthy" value (Session 1, truthy and falsy values). An empty string `""` is falsy, so it automatically moves on to the next option.

#### 🕵️ The Tester's Eye: verification tests are scenario tables too

Look at the tests for Challenge 4: each line covers a priority rule or a boundary value (empty string, spaces, capitals, unknown environment). They are exactly the rows you would put in a `@pytest.mark.parametrize`. In the source code archive, the files in `examples/s6/` contain the same tests written with parametrization, so you can see the difference in readability.

---

## Chapter 9: Recap, Conclusions and the Practical Mission 🎯

::: info 🧠 Perspective
With fixtures, parametrization and configuration, our course project has stopped being a collection of scripts and has become a **framework**: it has a single place for preparing data, runs on several environments, refuses to break production and pins its dependencies. In Session 7 we use it for the first "real" layer of the application: the REST API.
:::


### 9.1 Recap

| Concept | What to remember | The classic trap |
|---|---|---|
| Fixture | a dependency requested by name, as a test parameter | calling the fixture directly, like a function |
| `yield` | before = setup, after = teardown; the teardown runs after a failed test too | a long setup that leaves orphaned resources when it fails |
| Fixture graph | a fixture can request other fixtures; one instance per lifetime | circular dependencies, ambiguous names |
| Factory | a fixture that returns a function and cleans up everything it created | forgetting the `created` list |
| Scope | `function` < `class` < `module` < `session` | a mutable object at a wide scope: order-dependent tests |
| `autouse` | runs without being requested | invisible magic, hard to debug |
| `conftest.py` | fixtures shared by a folder, without importing | a huge `conftest.py` with duplicated fixtures |
| `pytest_addoption` | your own options: `--env` | a dangerous default value (`prod`) |
| `parametrize` | one test, N independent scenarios | automatic, unreadable IDs or IDs with sensitive data |
| `pytest.param` + `xfail` | a known defect, documented in the suite | an `xfail` forgotten after the defect is fixed (hence `xfail_strict`) |
| Data-driven | the scenarios in JSON, the test reads them | unvalidated data that produces meaningless tests |
| `pytest.ini` | `testpaths`, `addopts`, `markers`, `xfail_strict` | unregistered markers, without `--strict-markers` |
| Environments | CLI > `QA_ENV` > default; secrets from the environment | passwords in Git, destructive tests on production |
| `requirements.txt` | versions pinned with `==` | "it works on my machine" |

### 9.2 The practical mission

1. **Solve the four challenges** in Chapter 8 in the in-browser compiler, then run their pytest version locally, with `pytest -q`.
2. **A new fixture**: add a `locked_user` fixture to `conftest.py` that creates a user and locks it (three wrong passwords). Write a test checking that a locked user gets the `LOCKED` code even with the correct password.
3. **Parametrization with purpose**: turn the test `test_account_locks_after_three_failures` into a test parametrized by the number of wrong attempts (1, 2, 3, 4), with the expected result for each. What are the boundary values?
4. **A new environment**: add a `qa` environment to `VALID_ENVS` and the file `config/qa.json`. How many new tests appear automatically, without you writing any? (Hint: Chapter 5.4.)
5. **A configuration audit**: search your projects (or the course project) for any password written in code. Move it to an environment variable and check, with a test and `monkeypatch`, that the error message is clear when the variable is missing.
6. **Preparing for Session 7**: read the Simple Books API documentation (`https://simple-books-api.click`) and think about which fixtures you would need to test placing an order: what data is created and what must be deleted at the end?

> 💡 Did you know? All the code for this session (the full project, the demos in `examples/s6/`, the challenges with their solutions and the pytest versions of the tests) is in the archive `QA_Python_Session_6_Source_Code.zip`. Run with `pytest -q`, the project reports all the tests in `tests/` as passed, plus one `xfailed`: the known defect BUG-142.

---

## Bonus Chapter: Three Incidents about Environments, Test Data and Configuration 🗓️

::: info 🧠 Perspective
Fixtures, parametrization and configuration look like "technical" topics, internal to the QA team. The incidents below show that they are not. A test environment connected to real data sent an odd e-mail to the customers of a streaming platform. A calendar date nobody had put in a test data set stopped a cloud platform. A wrong configuration value blocked sign-in to Google's services for almost an hour. None of these defects would have been spectacular to fix. All of them were spectacularly visible.
:::


### B.1 "Integration Test Email #1" – HBO Max (17 June 2021)

One Thursday evening, some HBO Max subscribers received an e-mail with the subject **"Integration Test Email #1"** and a single line of content, saying the template is used only by integration tests. The message went viral on social media within hours. The company apologised publicly the next day, confirmed that the test e-mail had been sent by mistake to part of the subscriber list and added, with humour, that an intern was responsible, and that the team was standing by them.

The technical details were not published, but the pattern is one every tester recognises: **an integration test that, at that moment, had access to real data**, either through a wrong environment configuration or through a production recipient list used in a test context.

**The lesson for testers:** tests that send e-mails, text messages, payments or notifications must run on isolated environments, with test recipients (for example, a test SMTP server or addresses on your own domain). The protection must not depend on one person's attention, but on code: a fixture like `writable_env`, an allow-list of e-mail domains permitted in tests, an automatic check that the environment is not `prod`. And if it happens anyway, the way HBO Max reacted (owning it publicly, without a witch hunt) is an example of a healthy quality culture.

### B.2 The leap day that stopped Azure (29 February 2012)

On 29 February 2012, the Windows Azure cloud platform suffered an outage that affected several regions for many hours. The analysis Microsoft published afterwards showed the cause: a component running in every virtual machine generated a certificate valid for one year, computing the expiry date **simply: the current year plus one, the same day and the same month**. On 29 February 2012, the result was 29 February 2013, a date that does not exist. Certificate creation failed, the virtual machines could not start correctly, and the automatic recovery mechanisms amplified the problem, spreading it to more and more servers.

Here is the naive logic and a correct version, in Python:

```python
from datetime import date


def cert_valid_to_naive(created: date) -> date:
    return created.replace(year=created.year + 1)        # the logic from the incident


def cert_valid_to_safe(created: date) -> date:
    try:
        return created.replace(year=created.year + 1)
    except ValueError:                                    # 29 February → 28 February
        return created.replace(year=created.year + 1, day=28)


for d in [date(2026, 3, 15), date(2028, 2, 28), date(2028, 2, 29)]:
    try:
        naive = cert_valid_to_naive(d)
    except ValueError as e:
        naive = f"ValueError: {e}"
    print(d, "|", naive, "|", cert_valid_to_safe(d))
# → 2026-03-15 | 2027-03-15 | 2027-03-15
# → 2028-02-28 | 2029-02-28 | 2029-02-28
# → 2028-02-29 | ValueError: day is out of range for month | 2029-02-28
```

The parametrized test that would have caught the defect, with IDs that say exactly what they check:

```python
# file: examples/s6/test_leap_day.py
"""Bonus Chapter: the Azure incident of 29 February 2012, turned into parametrized tests."""
from datetime import date

import pytest


def cert_valid_to(created: date) -> date:
    """The expiry date of a certificate valid for one year, correct in leap years too."""
    try:
        return created.replace(year=created.year + 1)
    except ValueError:                       # 29 February does not exist in the following year
        return created.replace(year=created.year + 1, day=28)


@pytest.mark.parametrize(
    "created, expected",
    [
        (date(2026, 3, 15), date(2027, 3, 15)),
        (date(2028, 2, 28), date(2029, 2, 28)),
        (date(2028, 2, 29), date(2029, 2, 28)),
        (date(2027, 12, 31), date(2028, 12, 31)),
    ],
    ids=["ordinary-day", "28-february", "29-february-leap-year", "end-of-year"],
)
def test_certificate_valid_for_one_year(created, expected):
    assert cert_valid_to(created) == expected
```

```text
$ pytest -v examples/s6/test_leap_day.py
======================== test session starts =========================
collected 4 items

examples/s6/test_leap_day.py::test_certificate_valid_for_one_year[ordinary-day] PASSED [ 25%]
examples/s6/test_leap_day.py::test_certificate_valid_for_one_year[28-february] PASSED [ 50%]
examples/s6/test_leap_day.py::test_certificate_valid_for_one_year[29-february-leap-year] PASSED [ 75%]
examples/s6/test_leap_day.py::test_certificate_valid_for_one_year[end-of-year] PASSED [100%]

========================= 4 passed in 0.04s ==========================
```

![Photo 6 — A diary page at the end of February, in a leap year](/images/sessions/python-for-testing/photos/py_s6_leap_calendar.jpg)
<span class="image-caption">**Photo 6** — A diary page at the end of February, in a leap year. 29 February comes round once every four years, so a defect linked to it can hide in the code for years, until the calendar "activates" it. Source: Fluff, Wikimedia Commons, licence CC BY-SA 3.0.</span>

**The lesson for testers:** calendar dates are a classic field for boundary value analysis: 29 February, 31 December, 1 January, the switch to daylight saving time, time zones. Put them **explicitly** in your parametrization tables. A test that runs only with "today's date" checks a single case, and that case changes from one day to the next.

### B.3 The storage quota that blocked Google sign-in (14 December 2020)

One Monday morning, for about **47 minutes**, users around the world could not use the Google services that require sign-in: Gmail, YouTube, Google Drive, Google Workspace and part of Google Cloud. The report Google published afterwards explained the chain: the system that manages user identities had been moved, a few months earlier, to a new storage quota management system, but parts of the old system remained active and reported a usage of **zero** for this service. After a grace period expired, the automatic system reduced the identity service's storage quota based on this wrong value. The service could no longer write data, and authenticated requests started to fail.

**The lesson for testers:** configuration is code and needs tests: from `pytest.ini` to the quotas of a distributed system. The questions to ask in every configuration test are the same as in Chapter 6: what happens with the default value? What happens when a configuration source reports an impossible value (zero, empty, negative)? Who wins when two sources contradict each other? A single assertion along the lines of "the quota can never drop below the actual usage" would have turned the incident into a failed test.

::: tip 💡 QualiAdept Analogy: "The fire drill"
Serious buildings run fire drills not because they expect a fire tomorrow, but because, on the day it comes, nobody has time to read the instructions. 29 February, the production environment, a configuration value equal to zero are software's rare "fires". The fixtures that guard the environments, the parameters that include the odd dates and the configuration tests are the fire drills: they cost little, repeat automatically and make the difference on the day that counts.
:::


---

## Appendix: Solutions to the Challenges 🔑

::: info 🧠 Perspective
The solutions below are **one** of the correct versions. If your solution passes all the verification tests, it is a good solution. Still, compare the approaches, especially for Challenge 2: handling a setup that fails halfway is exactly the detail that makes the difference in a framework used by a whole team.
:::


### A.1 Solution to Challenge 1

```python
# Solution to Challenge 1
LOGIN_CASES = [
    ("admin-valid", "Admin", "QaAdmin#2026", "OK"),
    ("username-uppercase", "ADMIN", "QaAdmin#2026", "OK"),
    ("username-with-spaces", "  admin  ", "QaAdmin#2026", "OK"),
    ("ess-valid", "ana.popescu", "Parola#Ana1", "OK"),
    ("password-wrong-case", "Admin", "qaadmin#2026", "INVALID_CREDENTIALS"),
    ("unknown-user", "nobody", "Anything#123", "INVALID_CREDENTIALS"),
    ("empty-username", "", "QaAdmin#2026", "REQUIRED"),
    ("empty-password", "Admin", "", "REQUIRED"),
    ("both-empty", "", "", "REQUIRED"),
    ("inactive-account", "former.employee", "Left#2024", "INACTIVE"),
]
print(len(LOGIN_CASES), "scenarios")   # → 10 scenarios
```

The pytest version of the same table, from the source code archive:

```python
# file: examples/s6/test_challenge_1_login_cases.py
"""Challenge 1, pytest version: the scenario table becomes a list of pytest.param."""
import pytest

USERS = {
    "admin": {"password": "QaAdmin#2026", "active": True},
    "ana.popescu": {"password": "Parola#Ana1", "active": True},
    "former.employee": {"password": "Left#2024", "active": False},
}


def login_result(username, password):
    key = (username or "").strip().lower()
    if not key or not password:
        return "REQUIRED"
    user = USERS.get(key)
    if user is None:
        return "INVALID_CREDENTIALS"
    if not user["active"]:
        return "INACTIVE"
    if user["password"] != password:
        return "INVALID_CREDENTIALS"
    return "OK"


LOGIN_CASES = [
    ("admin-valid", "Admin", "QaAdmin#2026", "OK"),
    ("username-uppercase", "ADMIN", "QaAdmin#2026", "OK"),
    ("username-with-spaces", "  admin  ", "QaAdmin#2026", "OK"),
    ("ess-valid", "ana.popescu", "Parola#Ana1", "OK"),
    ("password-wrong-case", "Admin", "qaadmin#2026", "INVALID_CREDENTIALS"),
    ("unknown-user", "nobody", "Anything#123", "INVALID_CREDENTIALS"),
    ("empty-username", "", "QaAdmin#2026", "REQUIRED"),
    ("empty-password", "Admin", "", "REQUIRED"),
    ("both-empty", "", "", "REQUIRED"),
    ("inactive-account", "former.employee", "Left#2024", "INACTIVE"),
]


@pytest.mark.parametrize(
    "username, password, expected",
    [pytest.param(u, p, e, id=case_id) for case_id, u, p, e in LOGIN_CASES],
)
def test_login_result(username, password, expected):
    assert login_result(username, password) == expected
```

### A.2 Solution to Challenge 2

```python
# Solution to Challenge 2
def temporary_users(store, usernames):
    created = []
    try:
        for name in usernames:
            store.create(name)
            created.append(name)
    except Exception:
        for name in reversed(created):     # setup failed halfway: clean up what we managed to create
            store.delete(name)
        raise
    yield list(created)
    for name in reversed(created):         # teardown: in the reverse order of creation
        store.delete(name)
```

Used as a pytest fixture, the generator becomes:

```python
# file: examples/s6/test_challenge_2_temporary_users.py
@pytest.fixture
def temp_users(store):
    yield from temporary_users(store, ["ana", "ion"])


def test_temporary_users_exist_during_the_test(store, temp_users):
    assert temp_users == ["ana", "ion"]
    assert set(store.users) == {"ana", "ion"}
```

### A.3 Solution to Challenge 3

```python
# Solution to Challenge 3
def load_cases(json_text):
    data = json.loads(json_text)
    cases, seen = [], set()
    for i, item in enumerate(data, start=1):
        missing = [k for k in REQUIRED_KEYS if k not in item]
        if missing:
            raise ValueError(f"case {i}: missing key {missing[0]!r}")
        case_id = item["id"]
        if case_id in seen:
            raise ValueError(f"case {i}: ID {case_id!r} is repeated")
        if not case_id.isascii() or " " in case_id:
            raise ValueError(f"case {i}: ID {case_id!r} must be ASCII, without spaces")
        if item["expected"] not in ALLOWED_RESULTS:
            raise ValueError(f"case {i}: unknown result {item['expected']!r}")
        seen.add(case_id)
        cases.append((case_id, item["username"], item["password"], item["expected"]))
    return cases
```

### A.4 Solution to Challenge 4

```python
# Solution to Challenge 4
def resolve_env(cli_value=None, environ=None):
    environ = {} if environ is None else environ
    env = (cli_value or environ.get("QA_ENV") or "staging").strip().lower()
    if env not in VALID_ENVS:
        raise ValueError(f"Unknown environment: {env!r}")
    return env


def ensure_writable(env_name, read_only=False):
    if env_name in PROTECTED_ENVS or read_only:
        raise PermissionError(f"Environment {env_name!r} is protected: destructive tests do not run here")
    return env_name


print(resolve_env("  DEV "), ensure_writable("staging"))   # → dev staging
```

> 💡 Did you know? In the solution to Challenge 4, `environ` defaults to `{}`, not `os.environ`. That makes the function **deterministic**: the result depends only on the arguments, not on the computer it runs on. In the course project (`src/qa_utils/config.py`) the default is `os.environ`, for convenience, and the tests use `monkeypatch` to control the environment. Both approaches are correct; what matters is that the test knows exactly what goes into the function.

<script setup>
const challenge1Initial = `def is_valid_credentials(username: str, password: str) -> bool:
    # TODO: non-empty username with no spaces
    # TODO: password >= 8 chars, no spaces, at least one digit
    pass

print(is_valid_credentials("qa_user", "Secure123"))
print(is_valid_credentials("qa user", "Secure123"))
`

const challenge1TestCases = [
  {
    "name": "Valid credentials",
    "call": "is_valid_credentials('qa_user', 'Secure123')",
    "expected": true
  },
  {
    "name": "Password too short (7 chars)",
    "call": "is_valid_credentials('qa_user', 'Pass123')",
    "expected": false
  },
  {
    "name": "Password missing digit",
    "call": "is_valid_credentials('qa_user', 'PasswordOnly')",
    "expected": false
  },
  {
    "name": "Username contains space",
    "call": "is_valid_credentials('qa user', 'Secure123')",
    "expected": false
  },
  {
    "name": "Empty username",
    "call": "is_valid_credentials('', 'Secure123')",
    "expected": false
  }
]

const challenge1Solution = `def is_valid_credentials(username: str, password: str) -> bool:
    if not username or " " in username:
        return False
    if len(password) < 8 or " " in password:
        return False
    return any(ch.isdigit() for ch in password)
`

const challenge2Initial = `def resolve_test_config(defaults: dict, file_cfg: dict, env_vars: dict) -> dict:
    # TODO: Merge defaults < file_cfg < env_vars
    # TODO: Add 'blocked' = True if env == 'prod' and allow_destructive is True
    pass

print(resolve_test_config({"env": "dev", "timeout": 5}, {"env": "staging"}, {"timeout": 15}))
`

const challenge2TestCases = [
  {
    "name": "Priority env_vars > file_cfg > defaults",
    "call": "resolve_test_config({'env': 'dev', 'timeout': 5, 'allow_destructive': False}, {'env': 'staging'}, {'timeout': 15})",
    "expected": {
      "env": "staging",
      "timeout": 15,
      "allow_destructive": false,
      "blocked": false
    }
  },
  {
    "name": "Production guard triggered",
    "call": "resolve_test_config({'env': 'dev', 'allow_destructive': False}, {'env': 'prod'}, {'allow_destructive': True})",
    "expected": {
      "env": "prod",
      "allow_destructive": true,
      "blocked": true
    }
  },
  {
    "name": "Read-only prod allowed",
    "call": "resolve_test_config({'env': 'dev', 'allow_destructive': False}, {'env': 'prod'}, {})",
    "expected": {
      "env": "prod",
      "allow_destructive": false,
      "blocked": false
    }
  }
]

const challenge2Solution = `def resolve_test_config(defaults: dict, file_cfg: dict, env_vars: dict) -> dict:
    merged = {**defaults, **file_cfg, **env_vars}
    merged["blocked"] = merged.get("env") == "prod" and bool(merged.get("allow_destructive"))
    return merged
`
</script>

---

## 💻 Hands-On Coding Challenges (Browser Compiler)

Practice **parametrized data-driven testing and layered configuration resolution** directly in your browser.

### Challenge 1: Parametrized Credentials Validator
**Scenario:** For a `@pytest.mark.parametrize` test matrix, validate whether a `(username, password)` pair satisfies the security policy: non-empty `username` with no spaces, `password` at least 8 characters, no spaces, and at least one digit.  
**Requirement:** Implement `is_valid_credentials(username, password) -> bool`.

<PythonCompiler
  challenge-id="py-s6-c1"
  title="Challenge 1: Parametrized Credentials Validator"
  description="Validate credential pairs against strict security rules for data-driven tests."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Check bool(username) and ' ' not in username, len(password) &gt;= 8, ' ' not in password, and any(c.isdigit() for c in password)."
/>

---

### Challenge 2: Config Priority Resolver with Production Guard
**Scenario:** In production-grade test frameworks, configuration merges by priority: `env_vars` overrides `file_cfg`, which overrides `defaults`. If the resolved config has `env == 'prod'` and `allow_destructive` is `True`, it must be flagged with `blocked: True`.  
**Requirement:** Implement `resolve_test_config(defaults, file_cfg, env_vars)` returning the merged dict plus `'blocked'` (`True` when `env == 'prod'` and `allow_destructive` is truthy, else `False`).

<PythonCompiler
  challenge-id="py-s6-c2"
  title="Challenge 2: Config Priority Resolver with Production Guard"
  description="Merge layered config dictionaries and enforce a production safety guard."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="Merge with merged = {**defaults, **file_cfg, **env_vars} and set merged['blocked'] = (merged.get('env') == 'prod' and bool(merged.get('allow_destructive')))."
/>
