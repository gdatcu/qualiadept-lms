# Session 4: Classes, Objects and the Relationships Between Them (OOP in Testing)

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/python-for-testing/session-4-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="/downloads/python-for-testing/session-4-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download Source Code (ZIP)</a>
</div>

::: info 🎯 Learning Objectives
By the end of this session you will be able to:

- explain why Object-Oriented Programming (OOP) is the industry standard for test automation architectures: the Page Object Model (POM), API clients and test data models;
- define robust Python classes, mastering the `__init__` constructor, the role of the `self` parameter and the difference between instance attributes and class attributes;
- use the `@property`, `@staticmethod` and `@classmethod` method decorators correctly, to build clean and safe interfaces;
- write special methods (`__repr__`, `__str__`, `__eq__`, `__len__`, `__contains__`) and `@dataclass` classes, so that assertions on objects are simple and failure reports are readable;
- apply the 4 pillars of OOP (encapsulation, inheritance, polymorphism, abstraction) exactly where they help a test framework;
- build a reusable `BasePage` class and concrete pages that inherit from it, with `super().__init__()`;
- understand why **composition** is often preferred to inheritance in UI automation (headers, tables, widgets);
- test the logic of a Page Object **without a browser**, using a test double (`FakeDriver`) that we will replace with Selenium in Session 8;
- recognise the typical traps in AI-generated OOP code: deep hierarchies, a forgotten `super()`, state shared between tests;
- solve four practical challenges directly in the in-browser Python compiler.
:::

> 💡 Did you know? Every code example in this session was run and verified before being included in the course. The results you see in the comments (`# → ...`) are exactly what Python prints. The complete code, ready to copy, is on the session's "Code" page and in the source code archive. Blocks that start with `# (continued)` use the classes defined in the block before them: run them one after another, in the same compiler session.

---

## Chapter 1: Why OOP in QA Automation? 🏛️

::: info 🧠 Perspective
In the first three sessions we wrote code "from the bottom up": variables and types (Session 1), collections and loops (Session 2), then functions, exceptions and files (Session 3). With them you can already write a test script that works. The trouble starts when the script becomes a suite: dozens of tests, hundreds of selectors, four people changing the same code. In the IT Masterclass (Session 5) we saw that programming languages evolved precisely to manage complexity; in QA Manual (Session 2) we learned that a good test plan has structure. OOP is the structure for test **code**: it lets us model web pages, users and API services as smart, reusable entities, with a single place where each detail changes.
:::


### 1.1 The problem with procedural scripts

Imagine three tests for the OrangeHRM application, written procedurally, with the selectors directly in the test:

```python
# Three "procedural" tests: each one repeats the same selectors
def test_login_admin(driver):
    driver.type("input[name='username']", "Admin")
    driver.type("input[name='password']", "admin123")
    driver.click("button[type='submit']")

def test_login_wrong_password(driver):
    driver.type("input[name='username']", "Admin")
    driver.type("input[name='password']", "wrong")
    driver.click("button[type='submit']")

def test_login_empty_field(driver):
    driver.type("input[name='username']", "")
    driver.click("button[type='submit']")

print("3 tests defined")   # → 3 tests defined
```

Everything looks fine until the development team changes the attribute `name='username'` to `name='user'`. Now you have to find and change **every** occurrence of the selector, in every test file. In a real project, that means hundreds of places. Miss a single one and you have a red test that has nothing to do with a real bug.

![Fig. 1 — Procedural script vs. Page Object: where the selectors live](/images/sessions/python-for-testing/py_s4_en/fig01_procedural_vs_oop.png)
<span class="image-caption">**Fig. 1** — Procedural script vs. Page Object: where the selectors live:</span>

- **Left (procedural)**: every test contains its own copy of the selectors. A change in the interface means N changes, in N files.
- **Right (OOP)**: the selectors and the technical steps live once, in the `LoginPage` class. The tests only ask "log in with this data".
- **The effect**: when the interface changes, you fix **one** line. The tests stay untouched, because they describe behaviour, not technical details.
- **For the tester**: a test that describes the intention (`login_page.login("Admin", "admin123")`) can also be read by a colleague from QA Manual, exactly like a test case written in TestRail.

### 1.2 Classes vs. objects: the architect's plan vs. the house that was built

- A **class** (`class`) is the template (the *blueprint*). It describes what **data** (attributes) and what **behaviour** (methods) every entity of that type will have.
- An **object** (an instance) is a concrete realisation of the template, in memory, with its own values.

```python
class TestUser:
    """A test user, with its data and its actions."""

    def __init__(self, username: str, email: str, role: str = "viewer"):
        # Instance attributes: every user has its own values
        self.username = username
        self.email = email
        self.role = role
        self.is_authenticated = False

    def login(self) -> None:
        """Simulates the user's login."""
        self.is_authenticated = True
        print(f"User '{self.username}' logged in as {self.role}.")


admin_user = TestUser(username="andrei_admin", email="admin@qa.ro", role="admin")
tester_user = TestUser(username="elena_qa", email="elena@qa.ro")

admin_user.login()                    # → User 'andrei_admin' logged in as admin.
print(admin_user.is_authenticated)    # → True
print(tester_user.is_authenticated)   # → False
print(type(tester_user).__name__)     # → TestUser
print(tester_user.role)               # → viewer
```

We created **two** objects from the **same** class. Each one has its own values: logging in `admin_user` does not also log in `tester_user`.

![Fig. 2 — One class, many objects](/images/sessions/python-for-testing/py_s4_en/fig02_class_vs_object.png)
<span class="image-caption">**Fig. 2** — One class, many objects:</span>

- **Top**: the `TestUser` class defines the attributes (`username`, `email`, `role`, `is_authenticated`) and the `login()` method. The class has no concrete values yet.
- **Bottom**: each `TestUser(...)` call builds a new object with its own values. The objects are independent of each other.
- **The `login()` method** is written once, in the class, but works on the data of the object it is called on.
- **For the tester**: a set of test data (an admin, a regular user, a locked user) becomes a list of objects built from the same class, not three hand-written dictionaries, each with a different typo.

![Photo 1 — Alan Kay, one of the pioneers of object-oriented programming](/images/sessions/python-for-testing/photos/py_s4_alan_kay.jpg)
<span class="image-caption">**Photo 1** — Alan Kay, one of the pioneers of object-oriented programming. At Xerox PARC, in the 1970s, his team created the Smalltalk language, in which "everything is an object" that communicates through messages. Kay is usually credited with popularising the term "object-oriented". Source: Marcin Wichary, Wikimedia Commons, licence CC BY 2.0.</span>

> 💡 Did you know? The first language with classes and objects was **Simula 67**, created in Norway by Ole-Johan Dahl and Kristen Nygaard at the Norwegian Computing Center, for simulations (queues at counters, traffic, industrial processes). The ideas of Simula inspired Smalltalk, C++, Java and, later, Python. Dahl and Nygaard received the 2001 Turing Award for these ideas.

![Photo 2 — The "Simulatavla" plaque at the University of Oslo](/images/sessions/python-for-testing/photos/py_s4_simula_tavla.jpg)
<span class="image-caption">**Photo 2** — The "Simulatavla" ("the Simula board") plaque in a room at the University of Oslo, a reminder of the work of Ole-Johan Dahl and Kristen Nygaard on the Simula language, the ancestor of every language with classes and objects. Source: Gunhild M. Haugnes/UiO, Wikimedia Commons, licence CC BY 4.0.</span>

### 1.3 The role of `self` and of the `__init__` constructor

The special method `__init__` is the class **constructor**, or more precisely its initialiser. Python calls it automatically on every instantiation (`TestUser(...)`), right after it has created the empty object. Its job is to put the object into a **valid initial state**.

The `self` parameter is the current object. Through `self`, a method knows **which** object's data it is working on. Python passes it automatically as the first argument: the call `user.login()` is really `TestUser.login(user)`.

```python
class TestUser:
    def __init__(self, username: str):
        self.username = username
        self.is_authenticated = False

    def login(self) -> None:
        self.is_authenticated = True


user = TestUser("elena_qa")
user.login()               # the usual form
TestUser.login(user)       # exactly the same call, written "in full"
print(user.is_authenticated)        # → True
print(type(user).login is TestUser.login)  # → True  (the method lives in the class)
```

![Fig. 3 — What Python does when you write user.login()](/images/sessions/python-for-testing/py_s4_en/fig03_self_binding.png)
<span class="image-caption">**Fig. 3** — What Python does when you write `user.login()`:</span>

- **Step 1**: Python looks up the `login` method in the object's class (`TestUser`).
- **Step 2**: it "binds" it to the object, that is, it prepares the call with the object as the first argument.
- **Step 3**: it runs `TestUser.login(user)`. Inside the method, `self` is exactly `user`.
- **The consequence**: if you forget `self` in the method signature (`def login():`), the call `user.login()` raises `TypeError`, because Python sends an argument the method does not expect.

```python
class Broken:
    def login():            # self is missing
        return "ok"

try:
    Broken().login()
except TypeError as error:
    print(error)   # → Broken.login() takes 0 positional arguments but 1 was given
```

> 💡 Did you know? The name `self` is only a convention, not a reserved word. You can write `def login(this):` and the code will work. Don't do it, though: every tool (editors, linters, your colleagues) expects `self`, and test code must be predictable above all else.

### 1.4 Instance attributes vs. class attributes

- An **instance attribute** is created in `__init__`, through `self.name = ...`. Every object has its own copy.
- A **class attribute** is declared directly in the class body, outside the methods. It exists **only once** and is shared by all objects.

Class attributes are useful for shared **constants**: the application's base address, a default timeout, a selector that never changes. They become a dangerous trap, however, when they hold a **mutable** collection (list, dictionary, set):

```python
# ❌ DANGEROUS: the list belongs to the class, so it is shared by every session!
class BrokenSession:
    visited_urls = []

s1 = BrokenSession()
s1.visited_urls.append("/dashboard")

s2 = BrokenSession()
print(s2.visited_urls)                        # → ['/dashboard']
print(s1.visited_urls is s2.visited_urls)     # → True
```

Session `s2` "visited" a page it never opened. In a test suite, this means test B sees the data left behind by test A. Test B passes or fails depending on the **order** in which the tests run: exactly the definition of an unstable (*flaky*) test.

```python
# ✅ CORRECT: the list is created in __init__, one for every object
class SafeSession:
    BASE_URL = "https://opensource-demo.orangehrmlive.com"   # a constant: fine as a class attribute

    def __init__(self):
        self.visited_urls = []

    def visit(self, path: str) -> None:
        self.visited_urls.append(self.BASE_URL + path)


a = SafeSession()
a.visit("/web/index.php/dashboard/index")
b = SafeSession()
print(len(a.visited_urls), len(b.visited_urls))   # → 1 0
print(SafeSession.BASE_URL == a.BASE_URL)         # → True
```

![Fig. 4 — Class attribute vs. instance attribute](/images/sessions/python-for-testing/py_s4_en/fig04_class_vs_instance_attrs.png)
<span class="image-caption">**Fig. 4** — Class attribute vs. instance attribute:</span>

- **Left**: in `BrokenSession`, the `visited_urls` list belongs to the class. Both objects only have a label pointing to the **same** list (exactly the name–object phenomenon from Session 1, chapter 2).
- **Right**: in `SafeSession`, every object gets its own list in `__init__`. Changing one does not touch the other.
- **The `BASE_URL` constant** can safely stay a class attribute, because a `str` is immutable: nobody can change it "in place".
- **The practical rule**: class attributes only for immutable values (texts, numbers, tuples). Everything that changes during the test is created in `__init__`.

::: tip 💡 QualiAdept Analogy: "The cookie cutter and the dough"
The class is the cookie cutter: a single cutter, with a precise outline. The objects are the cookies cut with it: they all have the same shape, but each has its own dough, its own icing and its own decorations. An instance attribute is the icing on one cookie. A mutable class attribute is as if all the cookies shared the **same** icing: take a bite of one and the icing disappears from all of them. Nobody wants cookies like that, and no tester wants tests like that.
:::


#### 🕵️ The Tester's Eye: the mutable default argument in `__init__`

The same trap has a better-hidden variant: a list used as the **default value** of a parameter. The default value is created **only once**, when Python reads the function definition, not on every call.

```python
class TestUserBuggy:
    def __init__(self, username: str, roles: list = []):   # ❌ the default list is shared!
        self.username = username
        self.roles = roles

u1 = TestUserBuggy("ana")
u1.roles.append("admin")
u2 = TestUserBuggy("bogdan")
print(u2.roles)   # → ['admin']


class TestUserFixed:
    def __init__(self, username: str, roles: list | None = None):   # ✅
        self.username = username
        self.roles = list(roles) if roles is not None else []

f1 = TestUserFixed("ana")
f1.roles.append("admin")
f2 = TestUserFixed("bogdan")
print(f2.roles)   # → []
```

User `bogdan` became an administrator without anyone granting him that right. Imagine what this means in a permissions test: the test "a regular user does not see the Admin menu" fails only sometimes, and the bug report reaches the developers, who lose a day hunting for a problem that does not exist in the application. The golden rule: **the default value is `None`**, and the list is created in the body of the method. AI assistants frequently generate the wrong form; always look for it in code review.

---

#### 🧪 Reflection exercise

Think of the last testing project you saw (or of OrangeHRM). Which **three** entities would you model as classes? For each one, write down two attributes and two methods. For example: `LeaveRequest` with the attributes `employee` and `days`, and the methods `submit()` and `cancel()`. Which of your attributes would naturally be class attributes?

### ⚡ Hands-On Mini-Lab: Modeling a `TestCase` with State (`__init__` & `self`)

<PythonCompiler
  challenge-id="py-s4-q1"
  title="Mini-Lab: TestCase Class with State Transitions"
  description="Implement TestCase(name) with initial status &quot;PENDING&quot;, mark_passed() (-> &quot;PASSED&quot;), and mark_failed(reason) (-> &quot;FAILED&quot; and stores self.reason)."
  :initial-code="quick1Initial"
  :test-cases="quick1TestCases"
  :solution="quick1Solution"
  hint="In __init__ set self.name, self.status = &quot;PENDING&quot;, self.reason = &quot;&quot;."
/>

---

## Chapter 2: The Anatomy of a Class: Methods, Decorators and Special Methods 🎛️

::: info 🧠 Perspective
In Session 3 we learned to write reusable functions, with parameters, default values and type hints. A method is, technically, still a function, except that it lives inside a class and receives the object as its first argument. Python, however, offers several **kinds** of methods, each with a different role. We choose between them with one simple question: what information does the method need? The object's data, the class as a whole, or neither? The right answer makes the difference between a class your colleagues use intuitively and one they use wrongly.
:::


### 2.1 Instance methods: the object's behaviour

Most methods are **instance methods**: they receive `self`, and read and change the object's state. In a Page Object, they correspond to the user's actions: fill in a field, press a button, read a message.

A useful trick is for a method to return `self`. That way the calls can be chained into a fluent sentence (a *fluent interface*):

```python
class SearchForm:
    def __init__(self):
        self.criteria = {}

    def with_name(self, name: str) -> "SearchForm":
        self.criteria["name"] = name
        return self                      # we return the object, so the chain can continue

    def with_status(self, status: str) -> "SearchForm":
        self.criteria["status"] = status
        return self

    def build_query(self) -> str:
        return "&".join(f"{key}={value}" for key, value in sorted(self.criteria.items()))


query = SearchForm().with_name("Linda").with_status("Full-Time").build_query()
print(query)   # → name=Linda&status=Full-Time
```

### 2.2 Properties with `@property`: computed state, read like an attribute

The `@property` decorator turns a method into a "computed" attribute: you read it without parentheses, but the value is computed on every read. It is ideal for state checks:

```python
class ApiTestClient:
    def __init__(self, base_url: str, token: str | None = None):
        self.base_url = base_url.rstrip("/")
        self.token = token

    @property
    def is_authenticated(self) -> bool:
        """Computed on every read: do we have a long enough token?"""
        return bool(self.token and len(self.token) > 10)


client = ApiTestClient("https://simple-books-api.click/", token="eyJhbGciOiJIUzI1NiIsInR5cCI6")
print(client.base_url)            # → https://simple-books-api.click
print(client.is_authenticated)    # → True
client.token = None
print(client.is_authenticated)    # → False

try:
    client.is_authenticated = True    # a property without a setter cannot be overwritten
except AttributeError as error:
    print(error)   # → property 'is_authenticated' of 'ApiTestClient' object has no setter
```

The last block shows an important advantage: a property without a *setter* is **read-only**. A test cannot "trick" the client by declaring it authenticated; it can only give it a token.

A property can also have a *setter*, in which we **validate** the value before accepting it. A wrong configuration fails immediately, with a clear message, not twenty minutes later, in the middle of the suite:

```python
class BrowserConfig:
    def __init__(self, timeout_s: float = 10):
        self.timeout_s = timeout_s        # goes through the setter below

    @property
    def timeout_s(self) -> float:
        return self._timeout_s

    @timeout_s.setter
    def timeout_s(self, value: float) -> None:
        if value <= 0:
            raise ValueError(f"timeout_s must be positive, not {value}")
        self._timeout_s = float(value)


config = BrowserConfig()
config.timeout_s = 30
print(config.timeout_s)    # → 30.0
try:
    BrowserConfig(timeout_s=0)
except ValueError as error:
    print(error)   # → timeout_s must be positive, not 0
```

### 2.3 Static methods with `@staticmethod`

A static method receives neither `self` nor the class. It is an ordinary function, grouped logically in the class it belongs to. We use it for stateless helpers:

```python
class LocatorHelper:
    @staticmethod
    def by_test_id(test_id: str) -> str:
        """Builds the standard data-testid selector."""
        return f"[data-testid='{test_id}']"

    @staticmethod
    def by_name(name: str) -> str:
        return f"input[name='{name}']"


print(LocatorHelper.by_test_id("submit-order-button"))   # → [data-testid='submit-order-button']
print(LocatorHelper.by_name("username"))                 # → input[name='username']
```

### 2.4 Class methods with `@classmethod`: alternative constructors

A class method receives the **class** (by convention `cls`), not the object. Its most useful application in testing is the **alternative constructor**: a method that builds an object from another data source, for example from an API's JSON response or from a row of a CSV file.

```python
class TestUser:
    def __init__(self, username: str, email: str, role: str = "viewer"):
        self.username = username
        self.email = email
        self.role = role

    @classmethod
    def from_api(cls, payload: dict) -> "TestUser":
        """Builds a TestUser from the API's JSON response."""
        return cls(username=payload["userName"], email=payload["email"], role=payload.get("role", "viewer"))

    @classmethod
    def admin(cls) -> "TestUser":
        """A "factory" for the most frequently used test user."""
        return cls("Admin", "admin@orangehrm.test", "admin")


api_response = {"userName": "linda.anderson", "email": "linda@orangehrm.test"}
linda = TestUser.from_api(api_response)
print(linda.username, linda.role)   # → linda.anderson viewer
print(TestUser.admin().role)        # → admin
```

Because it uses `cls(...)`, not `TestUser(...)`, the alternative constructor also works correctly in subclasses: `AdminUser.from_api(...)` will build an `AdminUser`.

![Fig. 5 — The four kinds of methods and what they receive](/images/sessions/python-for-testing/py_s4_en/fig05_method_types.png)
<span class="image-caption">**Fig. 5** — The four kinds of methods and what they receive:</span>

- **Instance method**: receives `self`, the object. It reads and changes its state. Example: `login_page.login(...)`.
- **`@property`**: still an instance method, but read like an attribute, without parentheses. Example: `client.is_authenticated`.
- **`@classmethod`**: receives `cls`, the class. It builds new objects. Example: `TestUser.from_api(payload)`.
- **`@staticmethod`**: receives nothing implicitly. It is a helper grouped in the class. Example: `LocatorHelper.by_test_id("save")`.
- **The deciding question**: what does the code need? The object → an instance method or a property; the class → `@classmethod`; nothing → `@staticmethod` (or a plain module-level function).

### 2.5 Special methods: `__repr__`, `__str__` and `__eq__`

Special methods (*dunder methods*, from *double underscore*) are called by Python in specific situations. Three of them radically change the quality of your tests:

- `__repr__` produces the "technical" representation of the object, the one shown in the console and in pytest's **failure reports**;
- `__str__` produces the "friendly" text, used by `print()` and by f-strings;
- `__eq__` decides what `a == b` means.

Without `__eq__`, Python compares objects by **identity**, exactly like the `is` operator from Session 1. Two objects with the same data are therefore "different":

```python
class UserProfileNaive:
    def __init__(self, user_id: int, email: str):
        self.user_id = user_id
        self.email = email

expected = UserProfileNaive(10, "dan@qa.ro")
actual = UserProfileNaive(10, "dan@qa.ro")
print(expected == actual)   # → False
print(expected)             # prints something like <__main__.UserProfileNaive object at 0x7f…>
```

The `False` result surprises beginners, and a message with a memory address helps nobody in a bug report. Here is the professional version:

```python
class UserProfile:
    def __init__(self, user_id: int, email: str, role: str):
        self.user_id = user_id
        self.email = email
        self.role = role

    def __repr__(self) -> str:
        return f"UserProfile(user_id={self.user_id}, email={self.email!r}, role={self.role!r})"

    def __str__(self) -> str:
        return f"{self.email} ({self.role})"

    def __eq__(self, other) -> bool:
        if not isinstance(other, UserProfile):
            return NotImplemented
        return (self.user_id, self.email, self.role) == (other.user_id, other.email, other.role)


u1 = UserProfile(10, "dan@qa.ro", "admin")
u2 = UserProfile(10, "dan@qa.ro", "admin")
u3 = UserProfile(10, "dan@qa.ro", "viewer")
print(u1 == u2)       # → True
print(u1 == u3)       # → False
print(repr(u3))       # → UserProfile(user_id=10, email='dan@qa.ro', role='viewer')
print(f"Profile: {u1}")   # → Profile: dan@qa.ro (admin)
assert u1 == u2
```

Two finer details:

- `return NotImplemented` (not `False`) when the other object is of a different type lets Python also try the comparison "from the other side". The final result is still `False`, but the code behaves correctly with other classes too.
- When an assertion fails, pytest shows the `repr()` of both objects. With a well-written `__repr__`, the report tells you at once what changed: `role='viewer'` instead of `role='admin'`. We will see this in detail in Session 5.

![Fig. 6 — What happens on assert u1 == u2](/images/sessions/python-for-testing/py_s4_en/fig06_dunder_assert.png)
<span class="image-caption">**Fig. 6** — What happens on `assert u1 == u2`:</span>

- **Step 1**: Python turns `u1 == u2` into the call `u1.__eq__(u2)`.
- **Without `__eq__`**: the default comparison, by identity, is used. Two objects created separately are never "equal".
- **With `__eq__`**: we compare the business fields we choose (ID, e-mail, role).
- **On failure**: the report shows the objects' `__repr__`. A clear `__repr__` turns a cryptic message into a one-line diagnosis.

> 💡 Did you know? If a class defines `__eq__` but not `__hash__`, Python automatically makes it **unhashable**: its objects can no longer go into a `set` and cannot be dictionary keys. Try `{u1}` and you will get `TypeError: unhashable type: 'UserProfile'`. This is a safeguard: mutable objects that compare by value should not change their "place" in a set after a modification. The `@dataclass(frozen=True)` classes in the next section solve the problem elegantly.

### 2.6 Your own containers: `__len__` and `__contains__`

Two lesser-known special methods make test objects read naturally in assertions: `__len__` (for `len(obj)`) and `__contains__` (for the `in` operator).

```python
class ShoppingCart:
    def __init__(self):
        self._items = {}          # product name -> quantity

    def add(self, product: str, quantity: int = 1) -> None:
        self._items[product] = self._items.get(product, 0) + quantity

    def __len__(self) -> int:
        return sum(self._items.values())

    def __contains__(self, product: str) -> bool:
        return product in self._items


cart = ShoppingCart()
cart.add("Laptop")
cart.add("Mouse", 2)
print(len(cart))           # → 3
print("Mouse" in cart)     # → True
print("Monitor" in cart)   # → False
assert len(cart) == 3 and "Laptop" in cart
```

### 2.7 Data classes with `@dataclass`

For objects that are, first of all, **bundles of data** (test data, payloads, expected results), writing `__init__`, `__repr__` and `__eq__` by hand gets repetitive. The standard `dataclasses` module generates them automatically:

```python
from dataclasses import dataclass, field

@dataclass
class Employee:
    first_name: str
    last_name: str
    employee_id: str
    skills: list[str] = field(default_factory=list)   # a NEW list for every object

    @property
    def full_name(self) -> str:
        return f"{self.first_name} {self.last_name}"


e1 = Employee("Linda", "Anderson", "0001")
e2 = Employee("Linda", "Anderson", "0001")
e1.skills.append("SQL")
print(e1)                    # → Employee(first_name='Linda', last_name='Anderson', employee_id='0001', skills=['SQL'])
print(e2.skills)             # → []
print(e1 == Employee("Linda", "Anderson", "0001", ["SQL"]))   # → True
print(e1.full_name)          # → Linda Anderson
```

`field(default_factory=list)` is the correct version of the trap from chapter 1: every object gets its own list. In fact, `dataclass` even refuses a list as a direct default value (`skills: list = []`) and raises `ValueError` when the class is defined.

With `frozen=True`, the objects become **immutable** and, as a bonus, hashable. It is the ideal form for test data that must **not** change during the run:

```python
from dataclasses import dataclass, FrozenInstanceError

@dataclass(frozen=True)
class Credentials:
    username: str
    password: str

ADMIN = Credentials("Admin", "admin123")
try:
    ADMIN.password = "something-else"
except FrozenInstanceError as error:
    print(error)                        # → cannot assign to field 'password'
print(len({ADMIN, Credentials("Admin", "admin123")}))   # → 1
```

::: tip 💡 QualiAdept Analogy: "The TV remote control"
A well-designed class is like a remote control. The buttons are the instance methods: you press "Volume +" and the TV changes its state. The small display showing the current channel is a `@property`: you read it, you don't press it. The "Factory reset" button is a `@classmethod`: it builds a complete, new configuration. And the little torch built into the remote is a `@staticmethod`: useful and close at hand, but unrelated to the state of the TV. Nobody wants a remote on which the volume is set from the factory-reset menu.
:::


#### 🕵️ The Tester's Eye: which fields does `__eq__` compare?

`__eq__` is really a **testing decision**. If a data model includes fields that change on every run (`created_at`, a server-generated ID, a token), an automatically generated `__eq__` will compare them too, and the test `assert actual == expected` will always fail. You have three sound options: compare only the business fields (a hand-written `__eq__`, as in `UserProfile`); exclude the volatile fields with `field(compare=False)` in a `dataclass`; or compare the important fields explicitly in the test. What you must never do is "fix" the test by removing the assertion.

```python
from dataclasses import dataclass, field

@dataclass
class Booking:
    book_id: int
    customer: str
    created_at: str = field(compare=False)   # ignored by ==, but shown in repr

expected = Booking(3, "Ana Pop", created_at="(any)")
actual = Booking(3, "Ana Pop", created_at="2026-12-04T19:55:01Z")
print(actual == expected)   # → True
```

---

#### 🧪 Reflection exercise

A colleague gave you the class below. What kind of method should each of these three be, and why? `def slugify(text)` (turns "Linda Anderson" into "linda-anderson"), `def from_csv_row(row)` (builds an employee from a CSV row) and `def is_active(self)` (checks whether the employee has an active contract). Bonus: what would pytest show on a failure if the class had no `__repr__`?

### ⚡ Hands-On Mini-Lab: Computed Pass Rate with `@property`

<PythonCompiler
  challenge-id="py-s4-q2"
  title="Mini-Lab: @property pass_rate Getter"
  description="Implement @property pass_rate on TestSuiteStats(passed, failed) returning the percentage rounded to 1 decimal place (or 0.0 if total is 0)."
  :initial-code="quick2Initial"
  :test-cases="quick2TestCases"
  :solution="quick2Solution"
  hint="total = self.passed + self.failed; return 0.0 if total == 0 else round((self.passed / total) * 100, 1)"
/>

---

## Chapter 3: The 4 Pillars of OOP Applied to QA Automation 🏛️

::: info 🧠 Perspective
OOP theory is usually taught with examples about animals and cars: a `Dog` that "inherits" from `Animal` and "barks" polymorphically. For a tester, such examples are about as useful as a test plan for an application that does not exist. Each of the four pillars of OOP has, however, a very concrete use in a test framework: **encapsulation** hides the selectors, **inheritance** puts shared behaviour into a `BasePage`, **polymorphism** lets us run the same test against different implementations, and **abstraction** forces every new page to respect the same contract. In QA Manual (Session 3) we talked about static testing and coding standards; the pillars of OOP are, at heart, the architectural standards of test code.
:::


![Fig. 7 — The 4 OOP pillars, in the tester's language](/images/sessions/python-for-testing/py_s4_en/fig07_four_pillars.png)
<span class="image-caption">**Fig. 7** — The 4 OOP pillars, in the tester's language:</span>

- **Encapsulation**: the test does not see the selectors, only business methods (`login()`, `apply_coupon()`). The technical details change in a single place.
- **Inheritance**: `BasePage` holds what all pages have in common (opening, clicking, typing, reading text, logging). Concrete pages add only what is specific to them.
- **Polymorphism**: the same call (`page.is_loaded()`, `reporter.report(...)`) does different things for different objects. The test does not need to know which implementation it is working with.
- **Abstraction**: an abstract base class defines the contract. A new page that forgets a required method cannot even be instantiated.

### 3.1 Encapsulation: separating the selectors from the test scenarios

Encapsulation means grouping the data and the methods that work on it **in the same class**, hiding the implementation details. The test calls a clear business method, not a series of selectors and clicks:

```python
class CartComponent:
    def __init__(self):
        # The selectors are internal details of the component (the _ prefix signals that)
        self._promo_input = "input[name='coupon']"
        self._apply_button = "#btn-apply-coupon"
        self._applied = []

    def apply_coupon(self, coupon_code: str) -> None:
        """The test asks "apply the coupon", without knowing the field's ID."""
        print(f"Typing coupon '{coupon_code}' into {self._promo_input} and pressing {self._apply_button}")
        self._applied.append(coupon_code.upper())

    @property
    def applied_coupons(self) -> tuple:
        return tuple(self._applied)       # an immutable copy: the test cannot change the internal list


cart = CartComponent()
cart.apply_coupon("qa20")   # → Typing coupon 'qa20' into input[name='coupon'] and pressing #btn-apply-coupon
print(cart.applied_coupons)   # → ('QA20',)
```

Python has no `private` or `protected` keywords like Java or C#. Instead it has two conventions:

- **a single underscore** (`_promo_input`): "internal detail, don't use it from outside". It is an agreement between programmers, not a prohibition;
- **two underscores** (`__secret`): Python automatically renames the attribute (*name mangling*) to `_ClassName__secret`, to avoid name collisions in subclasses.

```python
class TokenStore:
    def __init__(self, token: str):
        self.__token = token

    def masked(self) -> str:
        return self.__token[:4] + "…" + self.__token[-2:]


store = TokenStore("eyJhbGciOiJIUzI1NiJ9.abc")
print(store.masked())   # → eyJh…bc
try:
    print(store.__token)
except AttributeError as error:
    print(error)   # → 'TokenStore' object has no attribute '__token'
print(store._TokenStore__token[:6])   # → eyJhbG
```

The last line shows that name mangling is not security: anyone can read the attribute if they know the mangled name. For a test framework, a single underscore is almost always enough.

![Fig. 8 — The layers of encapsulation in a UI test](/images/sessions/python-for-testing/py_s4_en/fig08_encapsulation_layers.png)
<span class="image-caption">**Fig. 8** — The layers of encapsulation in a UI test:</span>

- **The test layer**: describes the scenario in business language (`login_page.login("Admin", "admin123")`, `assert dashboard.title == "Dashboard"`).
- **The pages layer**: translates the intention into technical steps and knows the selectors (`input[name='username']`).
- **The driver layer**: talks to the browser (in this session, `FakeDriver`; from Session 8, Selenium WebDriver).
- **The rule**: each layer only talks to the layer below it. The test never touches the driver directly, and the page makes no business assertions.

### 3.2 Inheritance: the `BasePage` architecture

Inheritance lets a **child** class (*subclass*) take over the attributes and methods of a **parent** class (*superclass*) and add its own methods. In UI testing it is the foundation of page classes:

```python
class BasePage:
    """The parent class: the behaviour shared by every page of the application."""

    def __init__(self, driver, base_url: str = "https://opensource-demo.orangehrmlive.com/web/index.php"):
        self.driver = driver
        self.base_url = base_url

    def navigate_to(self, path: str) -> None:
        print(f"[Driver] Navigating to {self.base_url}{path}")

    def find_element(self, locator: str) -> str:
        print(f"[Driver] Locating element: {locator}")
        return f"Element({locator})"


class LoginPage(BasePage):
    def __init__(self, driver):
        super().__init__(driver)          # the parent's constructor sets driver and base_url
        self.username_input = "input[name='username']"
        self.password_input = "input[name='password']"
        self.submit_button = "button[type='submit']"

    def open(self) -> None:
        self.navigate_to("/auth/login")

    def login(self, user: str, password: str) -> None:
        for locator in (self.username_input, self.password_input, self.submit_button):
            self.find_element(locator)
        print(f"[Login] Login triggered for {user}")


page = LoginPage(driver="simulated-driver")
page.open()   # → [Driver] Navigating to https://opensource-demo.orangehrmlive.com/web/index.php/auth/login
page.login("Admin", "admin123")
# → [Driver] Locating element: input[name='username']
# → [Driver] Locating element: input[name='password']
# → [Driver] Locating element: button[type='submit']
# → [Login] Login triggered for Admin
print(isinstance(page, BasePage))                  # → True
print([cls.__name__ for cls in LoginPage.mro()])   # → ['LoginPage', 'BasePage', 'object']
```

`LoginPage.mro()` (*Method Resolution Order*) shows the order in which Python looks up a method: first in `LoginPage`, then in `BasePage`, then in `object`, the root of all classes. When you write `page.navigate_to(...)`, Python does not find the method in `LoginPage`, so it climbs to `BasePage` and uses the one there.

A subclass can also **override** a method of its parent. With `super().method(...)` it can still call the parent's version, adding only what is missing:

```python
# (continued) – uses BasePage from the previous block
class AuditedPage(BasePage):
    def navigate_to(self, path: str) -> None:
        print(f"[Audit] {type(self).__name__} opens {path}")
        super().navigate_to(path)          # then the standard behaviour


AuditedPage(driver=None).navigate_to("/pim/viewEmployeeList")
# → [Audit] AuditedPage opens /pim/viewEmployeeList
# → [Driver] Navigating to https://opensource-demo.orangehrmlive.com/web/index.php/pim/viewEmployeeList
```

![Fig. 9 — The page hierarchy: one level of inheritance](/images/sessions/python-for-testing/py_s4_en/fig09_inheritance_tree.png)
<span class="image-caption">**Fig. 9** — The page hierarchy: one level of inheritance:</span>

- **The root**: `BasePage` holds the shared methods (`open`, `type`, `click`, `text_of`) and the reference to the driver.
- **The leaves**: `LoginPage`, `DashboardPage`, `PimPage` and `LeavePage` inherit `BasePage` and add their own selectors and actions.
- **The depth**: a single level. Every page can be understood by reading two classes: itself and `BasePage`.
- **For the tester**: a new method added to `BasePage` (for example, a screenshot on failure) instantly becomes available on every page.

#### 🕵️ The Tester's Eye: a forgotten `super().__init__()`

If a subclass defines its own `__init__` and **forgets** to call `super().__init__(...)`, the parent's constructor no longer runs. The attributes it used to set (here, `driver`) do not exist, and the test fails at the first step, with a message that seems unrelated to the cause:

```python
# (continued) – uses BasePage from the previous blocks
class BrokenLoginPage(BasePage):
    def __init__(self, driver):
        # missing: super().__init__(driver)
        self.username_input = "input[name='username']"

    def open(self) -> None:
        print(self.driver)


try:
    BrokenLoginPage(driver="simulated-driver").open()
except AttributeError as error:
    print(error)   # → 'BrokenLoginPage' object has no attribute 'driver'
```

When you see `object has no attribute 'driver'` (or `'page'`, `'session'`, `'client'`) in a subclass, the first question to ask is: "was `super().__init__()` called?". It is one of the most frequent errors in AI-generated Page Object code.

---

![Photo 3 — Barbara Liskov, the author of the substitution principle](/images/sessions/python-for-testing/photos/py_s4_liskov.jpg)
<span class="image-caption">**Photo 3** — Barbara Liskov, professor at MIT. The principle that bears her name (the Liskov Substitution Principle, stated in her keynote "Data Abstraction and Hierarchy", 1987) says, in short, that a subclass must be able to replace its parent class without breaking the program. She received the Turing Award in 2008. Source: Kenneth C. Zirkel, Wikimedia Commons, licence CC BY-SA 3.0.</span>

> 💡 Did you know? Liskov's principle translates directly into testing: **every test written for `BasePage` must also pass for each subclass**. If `DashboardPage.open()` returns something other than what `BasePage.open()` promises, or raises an exception the parent never raises, the hierarchy is wrong, even if each class "works" on its own.

### 3.3 Polymorphism: the same call, different behaviour

Polymorphism means that objects of different types respond to the **same message** (the same method name), each in its own way. The code that uses them does not need to know which type it is working with. In Python, polymorphism comes naturally, through *duck typing*: "if it walks like a duck and quacks like a duck, then it is a duck". What matters is which methods the object has, not which class it comes from.

A classic example from testing: reporting results. The same results can be shown in the console for a human or exported as JSON for a CI system:

```python
import json

class ConsoleReporter:
    def report(self, results: dict) -> str:
        passed = sum(1 for ok in results.values() if ok)
        return f"{passed}/{len(results)} tests passed"


class JsonReporter:
    def report(self, results: dict) -> str:
        failed = [name for name, ok in results.items() if not ok]
        return json.dumps({"total": len(results), "failed": failed})


def publish(reporter, results: dict) -> None:
    """Does not know which kind of reporter it gets: it only asks it to report."""
    print(reporter.report(results))


results = {"test_login_valid": True, "test_login_invalid": True, "test_logout": False}
for reporter in (ConsoleReporter(), JsonReporter()):
    publish(reporter, results)
# → 2/3 tests passed
# → {"total": 3, "failed": ["test_logout"]}
```

The `publish` function works with any object that has a `report(results)` method. Tomorrow you can add a `SlackReporter` or an `HtmlReporter` without changing a single line of `publish`. This is also the principle behind **test doubles**: a `FakeDriver` and a real Selenium driver have the same methods, so a page can work with either of them.

### 3.4 Abstraction: the `BasePage` contract with `abc`

Abstraction means describing **what** a class must do, without saying **how** yet. The standard `abc` module (*Abstract Base Classes*) lets us declare required methods. A subclass that does not implement all of them cannot be instantiated:

```python
from abc import ABC, abstractmethod

class Page(ABC):
    @abstractmethod
    def is_loaded(self) -> bool:
        """Every page must know how to check whether it has loaded."""


class DashboardPage(Page):
    def is_loaded(self) -> bool:
        return True


class IncompletePage(Page):
    pass                                   # forgot to implement is_loaded()


print(DashboardPage().is_loaded())   # → True
try:
    IncompletePage()
except TypeError as error:
    print(error)   # → Can't instantiate abstract class IncompletePage without an implementation for abstract method 'is_loaded'
```

The error appears **when the object is built**, not ten test steps later, when someone would have called `is_loaded()` for the first time. It is exactly the philosophy of static testing from QA Manual, Session 3: we find the defect as early as possible, while it is cheap to fix.

> 💡 Did you know? The exact text of this error differs slightly between versions. Python 3.12 (used to verify the examples) says "without an implementation for abstract method 'is_loaded'", while Python 3.11 (the in-browser compiler) says "with abstract method is_loaded". The error type, `TypeError`, is the same. That is why a robust test checks the exception type and, at most, a stable fragment of the message (for example the method name), not the whole text.

::: tip 💡 QualiAdept Analogy: "The standard socket"
Abstraction is the standard for the socket in the wall. It does not care which appliance you plug into it: a hair dryer, a laptop or a vacuum cleaner. It only requires the plug to have the standard shape. Polymorphism is the fact that each appliance does something different with the same current. Inheritance is the shared wiring behind the wall, done once for the whole house. Encapsulation is the appliance's casing: you do not need to know what the circuits in the hair dryer look like to use it. An electrician who ran separate wiring for every appliance would be the equivalent of a test framework without a `BasePage`.
:::


---

#### 🧪 Reflection exercise

Think of three OrangeHRM pages: Login, PIM (the employee list) and Leave (leave requests). Which methods should go in `BasePage`, because all of them use them? Which method would deserve to be **abstract**, so that every page is forced to implement it? And which method has no place in `BasePage`, even though two of the pages would use it?

### ⚡ Hands-On Mini-Lab: Clean Object Assertions with `__eq__`

<PythonCompiler
  challenge-id="py-s4-q3"
  title="Mini-Lab: Comparing API Entities with __eq__"
  description="Implement __eq__ on ApiUser(user_id, email) so two instances are equal if and only if their user_id and email match."
  :initial-code="quick3Initial"
  :test-cases="quick3TestCases"
  :solution="quick3Solution"
  hint="Check isinstance(other, ApiUser) and self.user_id == other.user_id and self.email == other.email."
/>

---

## Chapter 4: Composition vs. Inheritance and the Page Object Model Architecture 🧩

::: info 🧠 Perspective
Inheritance is a powerful tool, but also the most misused one in all of OOP. The book that influenced a generation of programmers, *Design Patterns* (Gamma, Helm, Johnson and Vlissides, 1994), already stated the rule: favour object composition over class inheritance. In UI automation, this rule separates the frameworks that survive for years from those the team rewrites at every redesign. In this chapter we build, step by step, a complete Page Object Model architecture and test it **without a browser**, with a test double. In Session 8 we will keep exactly the same pages and change only the driver.
:::


### 4.1 "A page **has** a header", not "a page **is** a header"

A Checkout page **is not** a Header and **is not** a Footer. The page **has** a header and **has** a footer. When we use inheritance for everything, we end up with hierarchies that cannot be maintained, with names like `CheckoutPageWithHeaderAndCartAndFooter`. Composition solves the problem: the components become **attributes** of the page.

```python
class NavigationHeader:
    def click_logo(self) -> None:
        print("Navigating to Home")

    def search(self, query: str) -> None:
        print(f"Searching for: {query}")


class CheckoutPage:
    def __init__(self, driver):
        self.driver = driver
        self.header = NavigationHeader()          # composition: the page HAS a header
        self.order_summary = "#order-summary"


checkout = CheckoutPage("simulated-driver")
checkout.header.search("iPhone 15")   # → Searching for: iPhone 15
```

The same `NavigationHeader` can now be placed on ten different pages without any of them inheriting from it.

![Fig. 10 — Deep inheritance vs. composition](/images/sessions/python-for-testing/py_s4_en/fig10_composition.png)
<span class="image-caption">**Fig. 10** — Deep inheritance vs. composition:</span>

- **Left (to avoid)**: a chain of five classes, each adding a piece of interface. A change at the top of the chain affects every class below, and anyone reading `CheckoutPage` has to go through five files.
- **Right (recommended)**: `CheckoutPage` inherits only from `BasePage` and **contains** components: `Header`, `CartWidget`, `Footer`.
- **Reuse**: the components can be used on any page that displays them, independently of the hierarchy.
- **Testing**: each component can be tested separately, with its own tests, like a Lego brick checked before assembly.

![Photo 4 — Lego bricks, the perfect image of composition](/images/sessions/python-for-testing/photos/py_s4_lego.jpg)
<span class="image-caption">**Photo 4** — Lego bricks of every shape and colour. A Lego house does not "inherit" from a brick: it is composed of standard bricks, which fit together because they respect the same interface (the studs on top and the holes underneath). That is exactly how a page is built from components. Source: Alan Chia, Wikimedia Commons, licence CC BY-SA 2.0.</span>

### 4.2 Test doubles: a `FakeDriver` instead of a browser

To test the logic of Page Objects without a real browser, we use a **test double**: an object that behaves similarly enough to the real one to let us check our own code. The testing literature (Gerard Meszaros, *xUnit Test Patterns*, 2007) distinguishes several kinds:

| Kind of double | What it does | Example in our framework |
|---|---|---|
| Dummy | Is only passed around, never used | a `driver=None` for a test that does not touch the browser |
| Stub | Returns fixed answers | an API client that always returns the same JSON |
| Spy | Records how it was used | the `actions` list in `FakeDriver` |
| Mock | Checks the expectations about calls itself | `unittest.mock.Mock` (Session 7) |
| Fake | A simplified but working implementation | `FakeDriver`, which simulates the OrangeHRM login |

The `FakeDriver` below simulates the login page of the OrangeHRM demo application. It has only five methods, the same ones our pages will use: `get`, `type`, `click`, `text_of` and the `current_url` attribute. The selectors are those of the real application at the time of writing; in Session 8 we will check them in DevTools.

```python
class FakeDriver:
    """Test double (fake + spy) for the browser: simulates the OrangeHRM login, without a browser."""

    BASE = "https://opensource-demo.orangehrmlive.com/web/index.php"
    USERS = {"Admin": "admin123"}

    def __init__(self):
        self.current_url = ""
        self._fields = {}
        self._texts = {}
        self.actions = []                       # the "spy": everything that happened, in order

    def get(self, url: str) -> None:
        self.current_url = url
        self._fields.clear()
        self._texts.clear()
        self.actions.append("GET " + url.replace(self.BASE, ""))

    def type(self, selector: str, text: str) -> None:
        self._fields[selector] = text
        shown = "***" if "password" in selector else text      # never write passwords to the log!
        self.actions.append(f"TYPE {selector} <- {shown!r}")

    def click(self, selector: str) -> None:
        self.actions.append(f"CLICK {selector}")
        if selector == "button[type='submit']" and self.current_url.endswith("/auth/login"):
            user = self._fields.get("input[name='username']", "")
            password = self._fields.get("input[name='password']", "")
            if not user or not password:
                self._texts[".oxd-input-field-error-message"] = "Required"
            elif self.USERS.get(user) == password:
                self.get(self.BASE + "/dashboard/index")
                self._texts["h6.oxd-topbar-header-breadcrumb-module"] = "Dashboard"
            else:
                self._texts[".oxd-alert-content-text"] = "Invalid credentials"

    def text_of(self, selector: str) -> str:
        return self._texts.get(selector, "")


driver = FakeDriver()
driver.get(FakeDriver.BASE + "/auth/login")
driver.type("input[name='username']", "Admin")
driver.type("input[name='password']", "admin123")
driver.click("button[type='submit']")
print(driver.current_url.endswith("/dashboard/index"))   # → True
for action in driver.actions:
    print(action)
# → GET /auth/login
# → TYPE input[name='username'] <- 'Admin'
# → TYPE input[name='password'] <- '***'
# → CLICK button[type='submit']
# → GET /dashboard/index
```

![Fig. 11 — The test double: same pages, two drivers](/images/sessions/python-for-testing/py_s4_en/fig11_fake_driver.png)
<span class="image-caption">**Fig. 11** — The test double: same pages, two drivers:</span>

- **Centre**: the page classes (`LoginPage`, `DashboardPage`) only use the methods `get`, `type`, `click`, `text_of`.
- **Left (today)**: `FakeDriver` implements these methods in memory. The tests run in milliseconds, anywhere, including in the in-browser compiler.
- **Right (Session 8)**: an adapter over Selenium WebDriver implements **the same** methods, but drives a real Chrome.
- **Polymorphism in practice**: the pages do not know, and do not need to know, which driver they are working with. We swap the driver, not the pages.

### 4.3 `BasePage` and the first real pages

Now we write the "production" version of `BasePage` and of the pages, on top of `FakeDriver`:

```python
# (continued) – uses the FakeDriver class from the previous block
class BasePage:
    """The behaviour shared by every OrangeHRM page."""

    BASE_URL = "https://opensource-demo.orangehrmlive.com/web/index.php"
    PATH = ""

    def __init__(self, driver):
        self.driver = driver

    def open(self):
        self.driver.get(self.BASE_URL + self.PATH)
        return self

    def type(self, selector: str, text: str) -> None:
        self.driver.type(selector, text)

    def click(self, selector: str) -> None:
        self.driver.click(selector)

    def text_of(self, selector: str) -> str:
        return self.driver.text_of(selector)

    @property
    def url(self) -> str:
        return self.driver.current_url

    def is_loaded(self) -> bool:
        return self.url.endswith(self.PATH)


class DashboardPage(BasePage):
    PATH = "/dashboard/index"
    TITLE = "h6.oxd-topbar-header-breadcrumb-module"

    @property
    def title(self) -> str:
        return self.text_of(self.TITLE)


class LoginPage(BasePage):
    PATH = "/auth/login"
    USERNAME = "input[name='username']"
    PASSWORD = "input[name='password']"
    SUBMIT = "button[type='submit']"
    ERROR = ".oxd-alert-content-text"

    def login(self, username: str, password: str):
        """The user's intention: "log me in". Returns the page we land on."""
        self.type(self.USERNAME, username)
        self.type(self.PASSWORD, password)
        self.click(self.SUBMIT)
        dashboard = DashboardPage(self.driver)
        return dashboard if dashboard.is_loaded() else self

    @property
    def error_message(self) -> str:
        return self.text_of(self.ERROR)


driver = FakeDriver()
dashboard = LoginPage(driver).open().login("Admin", "admin123")
print(type(dashboard).__name__, "|", dashboard.title)   # → DashboardPage | Dashboard

login_page = LoginPage(FakeDriver()).open()
result = login_page.login("Admin", "wrong-password")
print(result is login_page, "|", result.error_message)   # → True | Invalid credentials
```

Notice three design decisions:

- the selectors are **class attributes** (immutable texts, shared by every object), as we learned in chapter 1;
- `open()` returns `self`, so we can write `LoginPage(driver).open().login(...)`;
- `login()` returns **the page the user lands on**: `DashboardPage` on success, the same `LoginPage` on failure. The test "navigates" through the application by following the returned objects.

### 4.4 The first tests on top of Page Objects

With the pages and `FakeDriver` ready, the tests become short and read like a test case in TestRail. For now we write them as plain functions with `assert` and call them by hand; from Session 5, pytest will discover and run them by itself.

```python
# (continued) – uses FakeDriver, LoginPage and DashboardPage from above
def test_login_valid():
    dashboard = LoginPage(FakeDriver()).open().login("Admin", "admin123")
    assert isinstance(dashboard, DashboardPage)
    assert dashboard.title == "Dashboard"

def test_login_wrong_password():
    page = LoginPage(FakeDriver()).open().login("Admin", "wrong")
    assert page.error_message == "Invalid credentials"

def test_password_not_in_log():
    driver = FakeDriver()
    LoginPage(driver).open().login("Admin", "admin123")
    assert all("admin123" not in action for action in driver.actions)


for test in (test_login_valid, test_login_wrong_password, test_password_not_in_log):
    test()
    print("PASSED", test.__name__)
# → PASSED test_login_valid
# → PASSED test_login_wrong_password
# → PASSED test_password_not_in_log
```

The third test deserves a special mention: it checks a **security** requirement (passwords do not end up in the logs), not a functional one. A test like this does not write itself; it is written by a tester who thought about the fact that CI logs are visible to dozens of people.

### 4.5 Reusable components through composition

The main menu of OrangeHRM appears on every page after login. We model it as a **component**, which we compose into pages:

```python
# (continued)
class MainMenu:
    """Component: the left-hand menu, present on every page after login."""
    def __init__(self, driver):
        self.driver = driver

    @staticmethod
    def item(module: str) -> str:
        return f"a.oxd-main-menu-item[href*='{module}']"

    def go_to(self, module: str) -> None:
        self.driver.click(self.item(module))


class PimPage(BasePage):
    PATH = "/pim/viewEmployeeList"

    def __init__(self, driver):
        super().__init__(driver)
        self.menu = MainMenu(driver)           # composition


driver = FakeDriver()
pim = PimPage(driver).open()
pim.menu.go_to("leave")
print(driver.actions[-1])   # → CLICK a.oxd-main-menu-item[href*='leave']
print(pim.is_loaded())      # → True
```

### 4.6 The golden rules of the Page Object Model

![Fig. 12 — The Page Object Model architecture, from test to browser](/images/sessions/python-for-testing/py_s4_en/fig12_pom_architecture.png)
<span class="image-caption">**Fig. 12** — The Page Object Model architecture, from test to browser:</span>

- **The tests** (`tests/`): describe scenarios and contain **all** the business assertions.
- **The pages** (`src/pages/`): offer methods that match the user's intentions and return the next page.
- **The components** (`src/pages/components/`): reusable pieces of the interface (menu, header, table, pagination), composed into pages.
- **The driver**: the only layer that talks to the browser. It can be `FakeDriver` or Selenium, without the rest changing.
- **The direction of dependencies**: top-down only. A page never imports a test, and the driver knows nothing about pages.

The six rules we will follow throughout the course:

1. **One method = one user intention.** `login(user, password)`, not `type_username()` + `type_password()` + `click_submit()` exposed separately to the test.
2. **The selectors live in one place**: in the page or component they belong to. Never in the test.
3. **Pages make no business assertions.** They return information (`title`, `error_message`), and the test decides whether it is correct. The accepted exception: technical checks such as "the page has loaded".
4. **Navigation methods return the next page.** The test follows the application, it does not guess it.
5. **No test data in pages.** Credentials, employee names and amounts come from the test or from data files (Session 3), they are not written into classes.
6. **Inheritance with a single level, composition for the rest.** `BasePage` → concrete page, and shared elements become components.

The code from this session finds its place in the course portfolio project like this:

```text
qualiadept-python-for-testing/
├── src/
│   └── pages/
│       ├── __init__.py
│       ├── fake_driver.py         # FakeDriver – the test double (today)
│       ├── base_page.py           # BasePage
│       ├── login_page.py          # LoginPage
│       ├── dashboard_page.py      # DashboardPage
│       └── components/
│           └── main_menu.py       # MainMenu – a component composed into pages
└── tests/
    └── unit/
        └── test_pages.py          # the tests above, run by pytest from Session 5
```

::: tip 💡 QualiAdept Analogy: "The tour guide and the map"
A good test is like a trip with a tour guide. You say "I want to get to the cathedral", and the guide (the Page Object) knows which streets to take, where to cross and which bus to catch. If the city closes a street for works (the developers change a selector), the guide changes the route, and you still reach the cathedral, without even learning there was a problem. A procedural test is the tourist who learned every street by heart: at the first closed street, they get lost.
:::


#### 🕵️ The Tester's Eye: one selector changed, zero tests touched

Try the experiment: in `LoginPage`, change `USERNAME = "input[name='username']"` to `"input[name='user']"` and run the three tests again. All of them will fail (because `FakeDriver` simulates the application with the old selector), but you will fix **a single line**, not three tests. Now imagine 300 tests for login, registration and password reset. That is the difference between a framework you maintain in an hour and one you maintain in a week. In a code review, the standard question is: "if this element changes in the interface, how many files have to be changed?". The right answer is "one".

---

#### 🧪 Reflection exercise

Draw the architecture for OrangeHRM's Leave List page on a sheet of paper: which page class it would be, which components it would contain (date filters, results table, pagination) and what the `search(from_date, to_date)` method would return. Which of the components could be reused on the PIM page as well?

## Chapter 5: The QualiAdept Decision Matrix 🧭

::: info 🧠 Perspective
A beginner in OOP usually makes one of two mistakes: either they do not use classes at all and stay with long scripts, or they turn everything into a class, including a three-line function that adds two numbers. Both extremes make test code harder to read. The matrix below, built on the experience of real automation projects, helps you pick the right structure for each problem. It is the code equivalent of the decision tables in QA Manual (Session 5): a clear question, a clear answer.
:::


### 5.1 Which structure we choose, and when

| Structure | When we use it in QA | Typical example | Warning sign |
|---|---|---|---|
| Plain function (`def`) | stateless operations: parsing, transforming, calculating | `parse_price()`, `extract_token()` | a function with 6 parameters that always travel together |
| Full class (`class`) | entities with state and behaviour | `LoginPage`, `ApiClient`, `DbSession` | a class with a single method and no attributes |
| `@dataclass` | data bundles: test data, payloads, results | `Employee`, `Credentials`, `Booking` | a `@dataclass` with 15 business methods |
| `@property` | computed state, read like an attribute | `client.is_authenticated`, `page.title` | a property that makes slow HTTP calls |
| `@classmethod` | alternative constructors | `TestUser.from_api()`, `Config.from_env()` | a class method that changes a mutable class attribute |
| `@staticmethod` | helpers logically tied to the class | `LocatorHelper.by_test_id()` | a static method used everywhere, not just in its class |
| Abstract class (`ABC`) | required contracts for a family of classes | `Page.is_loaded()`, `Reporter.report()` | an abstract class with a single subclass |
| Inheritance (`BasePage`) | behaviour shared by **all** pages | navigation, click, typing, screenshot on failure | more than one level of inheritance |
| Composition (components) | pieces of interface present on several pages | `MainMenu`, `DataTable`, `Pagination` | a component that knows which page it is on |

### 5.2 Three questions before writing a class

1. **Does it have state that changes?** If not, a function or a `@staticmethod` is probably enough.
2. **Is it "a kind of" or "has a"?** "LoginPage **is** a page" → inheritance from `BasePage`. "The page **has** a menu" → composition.
3. **Who will read it?** A test is read dozens of times more often than it is written. If a colleague from QA Manual cannot understand the method names, the names are wrong, however elegant the code may be.

::: tip 💡 QualiAdept Analogy: "The plumber's toolbox"
A good plumber does not fix a tap with a sledgehammer and does not knock down a wall with a screwdriver. Every tool in the box has a purpose: the adjustable spanner for nuts, the PTFE tape for threads, the pliers for thin pipes. The decision matrix is the label on each compartment of the toolbox. At first you read it every time; after a few months, your hand knows by itself which tool to take.
:::


---

## Chapter 6: 🛡️ The Tester's Eye & AI Guardrails

::: info 🧠 Perspective
AI assistants generate OOP code very quickly and, at first sight, very convincingly: classes with docstrings, type hints and elegant names. In Session 1 we saw that AI can write assertions that pass even on broken code. In OOP the traps are subtler, because they are **architectural**: the code works today, but becomes fragile, unstable or impossible to maintain three months from now. Your role is that of an *AI Supervisor*: you accept the speed, but you check the structure.
:::


### 6.1 Deep and fragile inheritance hierarchies

AI models tend to create long chains: `LoginPage` → `SecurePage` → `FormPage` → `Page` → `Base`. Each level adds a method, and a change at the top can break dozens of pages below. You can measure the problem directly:

```python
class Base: ...
class Page(Base): ...
class FormPage(Page): ...
class SecurePage(FormPage): ...
class AiGeneratedLoginPage(SecurePage): ...

class LoginPage: ...          # in reality it would inherit directly from BasePage

depth = len(AiGeneratedLoginPage.mro()) - 1      # without the class itself
print(f"Levels above the AI-generated page: {depth}")   # → Levels above the AI-generated page: 5
print(f"Levels above the recommended page: {len(LoginPage.mro()) - 1}")   # → Levels above the recommended page: 1
```

The QualiAdept rule: **at most one level** between `BasePage` and the concrete page. Everything shared by only some pages becomes a component.

### 6.2 A forgotten `super().__init__()`

We saw the error in chapter 3: `AttributeError: '...' object has no attribute 'driver'`. AI produces it especially when you ask it to "add a constructor" to an existing page: it writes a new `__init__` with the requested attributes and forgets about the parent's constructor. Always check that every `__init__` in a subclass starts with `super().__init__(...)`.

### 6.3 State that leaks between tests

Besides the mutable class attributes from chapter 1, AI produces another dangerous variant: a page object created **only once**, at module level, and reused by every test.

```python
class Driver:
    def __init__(self):
        self.cart = []

shared_driver = Driver()            # ❌ created only once, when the module is imported

def test_add_laptop():
    shared_driver.cart.append("Laptop")
    assert shared_driver.cart == ["Laptop"]

def test_cart_empty_at_start():
    assert shared_driver.cart == [], f"the cart is not empty: {shared_driver.cart}"

for test in (test_cart_empty_at_start, test_add_laptop, test_cart_empty_at_start):
    try:
        test()
        print("PASSED", test.__name__)
    except AssertionError as error:
        print("FAILED", test.__name__, "-", error)
# → PASSED test_cart_empty_at_start
# → PASSED test_add_laptop
# → FAILED test_cart_empty_at_start - the cart is not empty: ['Laptop']
```

The same test passes or fails depending on the order of execution. In CI, where tests can run in parallel or in a different order, the failure looks random. The solution is for each test to create its own driver and its own pages; in Session 6 we will do this elegantly, with pytest *fixtures*.

### 6.4 The "God object" and hidden assertions

Two warning signs often appear in AI-generated `BasePage` classes:

- **The God object**: a `BasePage` with 60–80 methods, from "read a CSV" to "send an e-mail". Everything that does not concern **all** pages must be moved into components or helper modules.
- **Assertions and pauses hidden in pages**: a `login()` method that contains `assert "Dashboard" in ...` and a `time.sleep(5)`. The hidden assertion makes the test hard to understand (the test seems to check nothing, yet it fails), and the fixed pause makes the suite slow and still unstable. Assertions belong in the test; we will learn smart waits in Session 9.

### 6.5 The checklist for AI-generated OOP code

![Fig. 13 — Six red flags in AI-generated OOP code](/images/sessions/python-for-testing/py_s4_en/fig13_ai_review_checklist.png)
<span class="image-caption">**Fig. 13** — Six red flags in AI-generated OOP code:</span>

- **Deep inheritance**: more than one level between `BasePage` and the page.
- **Missing `super()`**: an `__init__` in a subclass that does not call the parent's constructor.
- **Shared state**: lists or dictionaries as class attributes, mutable default values, reused global objects.
- **Assertions in pages**: business `assert`s or `time.sleep()` in page methods.
- **A careless `__eq__`**: comparisons that include volatile fields (timestamps, generated IDs), and therefore tests that always fail.
- **The God object**: a base class that knows how to do everything.

| Code review question | Healthy answer |
|---|---|
| How many levels does the hierarchy have? | 1 (`BasePage` → page) |
| Does every `__init__` in a subclass call `super().__init__()`? | yes |
| Are there mutable class attributes or `def f(x=[])`? | no |
| Do the pages contain `assert` or `time.sleep`? | no |
| If a selector changes, how many files do I edit? | one |
| Does `__repr__` show the object's important data? | yes |

#### 🕵️ The Tester's Eye: test the test code

A safe way to check an AI-generated Page Object is to **break it on purpose**: change a selector in `FakeDriver`, invert a condition, delete the `super().__init__()` call. If your tests keep passing, they are not testing what you think. The technique is called *mutation testing*, and we already tried it by hand in the practical mission of Session 1. A test that cannot fail is worthless, however nicely it is written.

---

#### 🧪 Reflection exercise

Ask an AI assistant: "Write a Python Page Object for the OrangeHRM login page, with a base class." Run the answer through the checklist above. How many of the six red flags did you find? Then rewrite the code so that it passes every check and works with `FakeDriver`.

## Chapter 7: 💻 Practical Coding Challenges (Compiler Challenges)

::: info 🧠 Perspective
The challenges below are built on real situations from an automation framework: a login Page Object, a catalogue page that inherits from `BasePage`, a model for an API's responses and a checkout page composed of widgets. Each challenge has **starter code** and a set of **verification tests**. Copy the starter code into the in-browser compiler, complete it, then paste the tests underneath and run them. If the final message appears, you are done. The full solutions are in the Appendix, but try on your own first.
:::


### 7.1 Challenge 1: modelling the login panel (`LoginPage`)

**Scenario:** you have to write the Page Object for the login form. The simplified driver `FakeLoginDriver` accepts only the user `Admin` with the password `admin123`.

**Task:** implement the `LoginPage` class: the selectors as attributes, the `is_logged_in` state and the `attempts` counter, then the `perform_login(username, password)` method. An attempt with an empty field raises `ValueError` and does **not** reach the driver.

```python
# Starter code – Challenge 1
class FakeLoginDriver:
    """Simplified double: accepts only Admin / admin123."""

    def __init__(self):
        self.fields = {}
        self.clicks = []
        self.logged_in = False

    def type(self, selector: str, text: str) -> None:
        self.fields[selector] = text

    def click(self, selector: str) -> None:
        self.clicks.append(selector)
        if selector == "button[type='submit']":
            self.logged_in = (self.fields.get("input[name='username']") == "Admin"
                              and self.fields.get("input[name='password']") == "admin123")


class LoginPage:
    def __init__(self, driver):
        # 1. Store the driver and define the selectors: username_input, password_input, submit_button
        # 2. Initialise the state: is_logged_in = False, attempts = 0
        pass

    def perform_login(self, username: str, password: str) -> bool:
        # 3. If username or password is empty, raise ValueError (without touching the driver)
        # 4. Fill in the fields, press the button, increase attempts
        # 5. Update is_logged_in from driver.logged_in and return the value
        pass
```

```python
# Verification tests – Challenge 1
driver = FakeLoginDriver()
page = LoginPage(driver)
assert page.is_logged_in is False and page.attempts == 0
assert page.perform_login("Admin", "wrong") is False
assert page.perform_login("Admin", "admin123") is True
assert page.is_logged_in is True and page.attempts == 2
assert driver.clicks == ["button[type='submit']", "button[type='submit']"]
try:
    page.perform_login("", "admin123")
    raise AssertionError("ValueError was expected")
except ValueError:
    pass
assert page.attempts == 2                      # the invalid attempt did not reach the driver
assert LoginPage(FakeLoginDriver()).is_logged_in is False   # the state does not leak between objects
print("Challenge 1: all tests passed")   # → Challenge 1: all tests passed
```

**Hint:** validate the data **before** the first call to the driver. Then `self.is_logged_in = self.driver.logged_in`.

### 7.2 Challenge 2: inheriting `BasePage` and managing the catalogue

**Scenario:** an online shop's catalogue page must inherit from `BasePage`, which already normalises the address and provides the `log_action` logging method.

**Task:** complete `ProductCatalogPage`: call `super().__init__(base_url)`, keep the products in a list of each page's own, add products (a negative price raises `ValueError`) and filter the products in stock, sorted alphabetically. Every action is recorded with the inherited `log_action` method.

```python
# Starter code – Challenge 2
class BasePage:
    def __init__(self, base_url: str):
        self.base_url = base_url.rstrip("/")
        self.logs = []

    def log_action(self, message: str) -> None:
        self.logs.append(f"[{type(self).__name__}] {message}")


class ProductCatalogPage(BasePage):
    def __init__(self, base_url: str):
        # 1. Call the parent's constructor
        # 2. Create the product list (one for each page!)
        pass

    def add_product(self, name: str, price: float, in_stock: bool = True) -> None:
        # 3. A negative price -> ValueError; otherwise add {"name", "price", "in_stock"}
        # 4. log_action(f"Added: {name}")
        pass

    def filter_in_stock(self) -> list:
        # 5. The names of the products in stock, sorted alphabetically; log_action(f"Filtered: {n} in stock")
        pass
```

```python
# Verification tests – Challenge 2
page = ProductCatalogPage("https://shop.test/")
assert page.base_url == "https://shop.test"
page.add_product("Mouse", 49.9)
page.add_product("Laptop", 4299.0)
page.add_product("Monitor", 899.0, in_stock=False)
assert page.filter_in_stock() == ["Laptop", "Mouse"]
assert page.logs == ["[ProductCatalogPage] Added: Mouse", "[ProductCatalogPage] Added: Laptop",
                     "[ProductCatalogPage] Added: Monitor", "[ProductCatalogPage] Filtered: 2 in stock"]
assert ProductCatalogPage("https://shop.test").filter_in_stock() == []    # no inherited products
try:
    page.add_product("Cable", -5)
    raise AssertionError("ValueError was expected")
except ValueError:
    pass
print("Challenge 2: all tests passed")   # → Challenge 2: all tests passed
```

**Hint:** notice that the class name in the log comes from `type(self).__name__`, that is from the **child** class, even though the method is written in the parent. That is polymorphism "for free".

### 7.3 Challenge 3: a model for API responses (`ApiResponse`)

**Scenario:** the framework's HTTP client (Session 7) returns raw dictionaries of the form `{"status": 201, "json": {...}, "time_ms": 87}`. We want an object with a clean interface, easy to use in assertions.

**Task:** complete `ApiResponse`: an alternative constructor `from_dict`, the `is_success` property (any 2xx code), the `get(path, default)` method that reads a nested value along a dotted path (`"order.items.0.sku"`), then `__eq__` (the status and the body matter, the time does **not**) and `__repr__`.

```python
# Starter code – Challenge 3
class ApiResponse:
    def __init__(self, status_code: int, body: dict | None = None, elapsed_ms: float = 0.0):
        # 1. Store the values; default body = a NEW, empty dictionary
        pass

    @classmethod
    def from_dict(cls, raw: dict) -> "ApiResponse":
        # 2. Build from {"status": ..., "json": ..., "time_ms": ...}
        pass

    @property
    def is_success(self) -> bool:
        # 3. True only for codes 200–299
        pass

    def get(self, path: str, default=None):
        # 4. Walk the body along the dot-separated keys; list indices are numbers
        pass

    def __eq__(self, other):
        # 5. Equal if they have the same status and the same body
        pass

    def __repr__(self) -> str:
        # 6. ApiResponse(status=201, keys=['id', 'order'])
        pass
```

```python
# Verification tests – Challenge 3
raw = {"status": 201, "json": {"id": 7, "order": {"items": [{"sku": "QA-01", "qty": 2}]}}, "time_ms": 87}
response = ApiResponse.from_dict(raw)
assert response.status_code == 201 and response.elapsed_ms == 87
assert response.is_success
assert not ApiResponse(404).is_success and not ApiResponse(302).is_success
assert response.get("order.items.0.sku") == "QA-01"
assert response.get("order.items.5.sku", "missing") == "missing"
assert response.get("id") == 7 and response.get("does.not.exist") is None
same_body = {"id": 7, "order": {"items": [{"sku": "QA-01", "qty": 2}]}}
assert response == ApiResponse(201, same_body, elapsed_ms=999)      # the time does not matter
assert response != ApiResponse(200, same_body)
assert repr(response) == "ApiResponse(status=201, keys=['id', 'order'])"
first, second = ApiResponse(200), ApiResponse(200)
first.body["x"] = 1
assert second.body == {}                                           # no shared default dictionary
print("Challenge 3: all tests passed")   # → Challenge 3: all tests passed
```

**Hint:** for `get`, walk `path.split(".")`; if the current value is a list, turn the key into an `int`. Catch `KeyError`, `IndexError`, `ValueError` and `TypeError` and return `default`.

### 7.4 Challenge 4: a checkout page composed of widgets

**Scenario:** the checkout page has a shopping cart and a promo-code field. Each is a separate component, testable on its own. `PromoWidget` is already written.

**Task:** complete `CartWidget` (adding items, `subtotal`, `__len__` = the total number of pieces, `__contains__`) and `CheckoutPage`, which **contains** a cart and a promo widget. `total` = the subtotal minus the discount, rounded to 2 decimals.

```python
# Starter code – Challenge 4
class PromoWidget:
    CODES = {"QA10": 10, "QA20": 20}          # code -> discount percentage

    def __init__(self):
        self.applied = None

    def apply(self, code: str) -> bool:
        code = code.strip().upper()
        if code in self.CODES:
            self.applied = code
            return True
        return False                            # an invalid code does not cancel a valid one already applied

    @property
    def discount_percent(self) -> int:
        return self.CODES.get(self.applied, 0)


class CartWidget:
    def __init__(self):
        # 1. Its own list of lines: (product, unit price, quantity)
        pass

    def add(self, product: str, unit_price: float, quantity: int = 1) -> None:
        pass

    @property
    def subtotal(self) -> float:
        # 2. The sum of price × quantity, rounded to 2 decimals
        pass

    def __len__(self) -> int:
        # 3. The total number of pieces in the cart
        pass

    def __contains__(self, product: str) -> bool:
        pass


class CheckoutPage:
    def __init__(self):
        # 4. Composition: self.cart (CartWidget) and self.promo (PromoWidget)
        pass

    @property
    def total(self) -> float:
        # 5. Subtotal minus the promotional discount, rounded to 2 decimals
        pass
```

```python
# Verification tests – Challenge 4
page = CheckoutPage()
assert isinstance(page.cart, CartWidget) and isinstance(page.promo, PromoWidget)
page.cart.add("Laptop", 4299.0)
page.cart.add("Mouse", 49.9, 2)
assert len(page.cart) == 3
assert "Mouse" in page.cart and "Monitor" not in page.cart
assert page.cart.subtotal == 4398.8
assert page.total == 4398.8
assert page.promo.apply(" qa10 ") is True
assert page.total == 3958.92
assert page.promo.apply("FAKE") is False and page.total == 3958.92
assert CheckoutPage().total == 0.0                       # a new page has an empty cart
print("Challenge 4: all tests passed")   # → Challenge 4: all tests passed
```

**Hint:** `CheckoutPage` inherits from neither `CartWidget` nor `PromoWidget`. It creates them in `__init__` and uses them. Exactly the "has a" rule, not "is a".

#### 🕵️ The Tester's Eye: what do the tests above actually check?

Look at the last lines of each set of tests. All four check the same category of defect: **state leaking between objects** (`LoginPage(FakeLoginDriver()).is_logged_in is False`, the new catalogue without products, `second.body == {}`, the empty cart of the new page). It is no coincidence. It is the most frequent defect of OOP test code and, most of the time, it goes unnoticed until the suite runs in parallel. A good test does not only check the "happy path", but also the hidden assumptions of the design.

## Chapter 8: Recap, Conclusions and the Practical Mission 🎯

::: info 🧠 Perspective
In this session we moved from scripts to **architecture**. Classes, objects and the pillars of OOP are not an end in themselves: they are how we keep a suite of 500 tests easy to read, easy to fix and stable. Everything we build from now on, from pytest fixtures (Session 6) and the API client (Session 7) to the final framework with Selenium and Selene (Sessions 8–10), rests on today's ideas.
:::


### 8.1 Recap

| Concept | What to remember | The classic trap |
|---|---|---|
| Class vs. object | the class is the template, the object is the instance with its own values | believing that two objects "with the same data" are the same object |
| `self` and `__init__` | `obj.m()` means `Class.m(obj)`; `__init__` gives a valid initial state | `self` missing from the method signature |
| Class attributes | only for immutable constants | lists or dictionaries shared by every object |
| Default values | `None`, then create the collection in the method body | `def __init__(self, roles=[])` |
| `@property` | computed state; no setter = read-only | properties that do slow operations |
| `@classmethod` | alternative constructors (`from_api`, `from_csv`) | `TestUser(...)` instead of `cls(...)` |
| `@staticmethod` | a helper logically tied to the class | a static method that should be an instance method |
| `__repr__` / `__eq__` | readable reports; equality on business fields | an `__eq__` that compares timestamps |
| `@dataclass` | test data without repetitive code; `frozen=True` for immutability | forgetting `field(default_factory=list)` |
| Encapsulation | selectors and technical steps live in pages | selectors directly in tests |
| Inheritance | `BasePage` → page, a single level | hierarchies of 4–5 levels |
| Polymorphism | the same call, different implementations (`FakeDriver` / Selenium) | `if isinstance(...)` everywhere |
| Abstraction | `ABC` + `@abstractmethod` = a required contract | abstract classes with a single subclass |
| Composition | the page **has** reusable components | inheritance for "has a" |
| Test doubles | `FakeDriver` tests the pages without a browser | a fake that does not resemble the real application |

### 8.2 The practical mission

1. **Solve the four challenges** in Chapter 7 in the in-browser compiler, without looking at the solutions. Write down where you got stuck: that is your personal lesson.
2. **Extend `FakeDriver`** with the PIM page: after login, `click("a.oxd-main-menu-item[href*='pim']")` must lead to `/pim/viewEmployeeList`. Then write `PimPage` and a test that checks the Login → Dashboard → PIM navigation.
3. **A mutant test**: in the solution to Challenge 4, replace `round(..., 2)` with `int(...)` or flip the sign of the discount. Which test fails first? If none does, add one that catches the mutation.
4. **An AI audit**: ask an AI assistant for a Page Object for the Leave page of the OrangeHRM application and run it through the checklist in Chapter 6. Write down how many red flags you found.
5. **Preparing for Session 5**: so far we have run the tests "by hand", with a `for` loop and `print("PASSED")`. Think about what you would need from a tool that does this automatically: discovering the tests, the failure report, selecting a subset of tests. That is exactly what pytest does.

> 💡 Did you know? The complete code of this session (every example, the starter code of the challenges, the solutions, the `src/pages/` module with `FakeDriver`, `BasePage`, `LoginPage`, `DashboardPage` and `MainMenu`, plus the tests in `tests/unit/test_pages.py`) is in the archive `QA_Python_Session_4_Source_Code.zip`. Its layout follows the course portfolio project, and from Session 5 the tests will run with a single command: `pytest -q`.

## Bonus Chapter: Three Incidents About State, Initialisation and Composition 🕰️

::: info 🧠 Perspective
Every lesson in this session has, somewhere in history, an incident that cost dearly. State that should have belonged to a single user was served to everybody. An object was "initialised" with a value read at the wrong moment. Three components, each correct on its own, together created a security breach. None of these defects would have been caught by a unit test of a single class. All of them could have been caught by a tester who asks: "what happens when **two** objects, or two components, meet?".
:::


### B.1 Steam: your account page, shown to someone else (25 December 2015)

On Christmas Day 2015, Valve's Steam store was already very busy because of the winter sale. On top of the normal traffic came a *denial of service* attack: according to the explanation Valve later published, traffic reached roughly 20 times the usual level. To cope, the team hurriedly applied an additional *caching* configuration: copies of pages served quickly, without reaching the main servers.

The configuration had a defect: it also cached **the pages of logged-in users**. For about an hour and a half (between 11:50 and 13:20, Pacific time), requests for the account and checkout pages of roughly 34,000 users could be served to other users. Depending on the page, strangers could see the billing address, the purchase history, the e-mail address or the last digits of the card or phone number. Valve stated that no actions could be performed on someone else's behalf; data could only be viewed.

![Fig. 14 — "Instance" state treated as "class" state: the cache that does not know who is asking](/images/sessions/python-for-testing/py_s4_en/fig14_state_leak.png)
<span class="image-caption">**Fig. 14** — "Instance" state treated as "class" state: the cache that does not know who is asking:</span>

- **Correct**: each user's account page is built for them, like an instance attribute. The cache keeps only the public pages, identical for everyone.
- **The defect**: the cache key did not include the user's identity. The first page generated became "everybody's", exactly like a list declared as a class attribute.
- **The link with this session**: `BrokenSession.visited_urls` from chapter 1 is the same mistake, on a small scale. One object's data reaches another because it lives in a shared place.
- **The test that would have caught it**: two different users, logged in in parallel, request the same account page; each must see their own data.

### B.2 Boeing Starliner: a clock initialised at the wrong moment (20 December 2019)

On 20 December 2019, the uncrewed Boeing CST-100 Starliner capsule lifted off on an Atlas V rocket for its first test flight to the International Space Station (the *Orbital Flight Test*). About half an hour after launch, the capsule was supposed to fire its engines to enter its transfer orbit. It did not.

The cause, confirmed by the joint NASA–Boeing investigation: the capsule's mission clock (the *Mission Elapsed Timer*, MET) had taken its time from the rocket **about 11 hours earlier** than it should have, at the wrong moment in the countdown. The capsule "believed" it was in a different phase of the mission. It used too much fuel for attitude corrections, and the rendezvous with the station was cancelled. During the flight, the teams also discovered and fixed a second software defect, related to the separation of the service module, which could have caused a collision during re-entry. The capsule landed safely on 22 December, in the White Sands desert. The investigation also revealed a process problem: the software had been tested in pieces, not end to end, in a complete simulation of the mission.

![Photo 5 — The Starliner capsule descending under its parachutes over the White Sands desert, 22 December 2019](/images/sessions/python-for-testing/photos/py_s4_starliner.jpg)
<span class="image-caption">**Photo 5** — The Starliner capsule descending under its parachutes over the White Sands desert, New Mexico, on 22 December 2019, after the test flight was cut short because of the mission clock. Source: NASA/Aubrey Gemignani, Wikimedia Commons, public domain.</span>

For a tester, the lesson has two layers. The first concerns **initialisation**: an object that reads its initial state from another object, at the wrong moment, starts in an invalid state, even though each component's code is "correct". That is exactly the role of `__init__`: to put the object into a valid **and verifiable** state. The second concerns **integration**: components tested separately do not guarantee that the composed system works. Unit tests on classes and integration tests on composed objects complement each other; neither replaces the other.

### B.3 Facebook "View As": three correct components, one serious breach (September 2018)

Facebook's "View As" feature showed you your profile **as someone else sees it**. It was, by definition, a **read-only** view. On 28 September 2018, the company announced that attackers had exploited a combination of three defects:

1. In "View As" mode, in some situations, the component for posting a video appeared (for example, the "Happy birthday" message box), which had no place in a read-only view.
2. The new version of the video upload tool, launched in July 2017, generated an access *token* with the permissions of the Facebook mobile app.
3. In "View As" mode, the token was generated not for you, but for **the person you were viewing the profile as**.

Each component, taken separately, had defensible logic. Composed, they let the attackers obtain tokens for another person's account and then repeat the procedure from account to account. Facebook preventively logged out about 90 million accounts. The initial estimate of 50 million affected accounts was later revised to about 29 million accounts whose tokens had actually been stolen.

The OOP lesson is one of **composition**. A "read-only" page composed with a component that **writes** is no longer read-only. A component that takes its context (the current user) from the host page without checking it inherits, without knowing, every mistake of its host. In testing, this translates into concrete questions: which components appear in each mode of the page? What permissions does each component have? On **whose** behalf does it actually act?

::: tip 💡 QualiAdept Analogy: "The spare key in the flowerpot"
Each of these incidents resembles a spare key left in the flowerpot next to the door. The key is not faulty, the flowerpot is not faulty, and the door is a good door. The problem appears only when you put the three things together and someone works out where to look. The tester is the person who walks past the house and asks: "if I were a burglar, where would I look?". For OOP code, the question becomes: "what state do these objects share, and who else has access to it?".
:::


---

## Appendix: Solutions to the Challenges 🔑

::: info 🧠 Perspective
The solutions below are **one** of the correct options, not the only one. If your solution passes every verification test, it is a good solution. Still, compare the approaches: sometimes a shorter version is also more fragile, and sometimes a longer one handles cases you had not thought of. Each solution assumes you have already run the challenge's starter code (for example `FakeLoginDriver`, `BasePage` or `PromoWidget`).
:::


### A.1 Solution to Challenge 1

```python
class LoginPage:
    def __init__(self, driver):
        self.driver = driver
        self.username_input = "input[name='username']"
        self.password_input = "input[name='password']"
        self.submit_button = "button[type='submit']"
        self.is_logged_in = False
        self.attempts = 0

    def perform_login(self, username: str, password: str) -> bool:
        if not username or not password:
            raise ValueError("username and password are required")
        self.driver.type(self.username_input, username)
        self.driver.type(self.password_input, password)
        self.driver.click(self.submit_button)
        self.attempts += 1
        self.is_logged_in = self.driver.logged_in
        return self.is_logged_in
```

### A.2 Solution to Challenge 2

```python
class ProductCatalogPage(BasePage):
    def __init__(self, base_url: str):
        super().__init__(base_url)
        self.products = []

    def add_product(self, name: str, price: float, in_stock: bool = True) -> None:
        if price < 0:
            raise ValueError(f"The price cannot be negative: {price}")
        self.products.append({"name": name, "price": price, "in_stock": in_stock})
        self.log_action(f"Added: {name}")

    def filter_in_stock(self) -> list:
        names = sorted(p["name"] for p in self.products if p["in_stock"])
        self.log_action(f"Filtered: {len(names)} in stock")
        return names
```

### A.3 Solution to Challenge 3

```python
class ApiResponse:
    def __init__(self, status_code: int, body: dict | None = None, elapsed_ms: float = 0.0):
        self.status_code = status_code
        self.body = body if body is not None else {}
        self.elapsed_ms = elapsed_ms

    @classmethod
    def from_dict(cls, raw: dict) -> "ApiResponse":
        return cls(raw["status"], raw.get("json"), raw.get("time_ms", 0.0))

    @property
    def is_success(self) -> bool:
        return 200 <= self.status_code < 300

    def get(self, path: str, default=None):
        value = self.body
        try:
            for key in path.split("."):
                value = value[int(key)] if isinstance(value, list) else value[key]
        except (KeyError, IndexError, ValueError, TypeError):
            return default
        return value

    def __eq__(self, other):
        if not isinstance(other, ApiResponse):
            return NotImplemented
        return (self.status_code, self.body) == (other.status_code, other.body)

    def __repr__(self) -> str:
        return f"ApiResponse(status={self.status_code}, keys={sorted(self.body)})"
```

### A.4 Solution to Challenge 4

```python
class CartWidget:
    def __init__(self):
        self._lines = []

    def add(self, product: str, unit_price: float, quantity: int = 1) -> None:
        self._lines.append((product, unit_price, quantity))

    @property
    def subtotal(self) -> float:
        return round(sum(price * qty for _, price, qty in self._lines), 2)

    def __len__(self) -> int:
        return sum(qty for _, _, qty in self._lines)

    def __contains__(self, product: str) -> bool:
        return any(name == product for name, _, _ in self._lines)


class CheckoutPage:
    def __init__(self):
        self.cart = CartWidget()
        self.promo = PromoWidget()

    @property
    def total(self) -> float:
        discount = self.cart.subtotal * self.promo.discount_percent / 100
        return round(self.cart.subtotal - discount, 2)
```

> 💡 Did you know? All the solutions above, together with the verification tests from Chapter 7, are in the source code archive, in the `solutions/` and `tests/` folders. There you will also find the `src/pages/` module, which we will extend in the coming sessions up to the final portfolio framework.

---

<script setup>
const challenge1Initial = `class LoginPage:
    def __init__(self):
        # TODO: 1. Initialize instance locators:
        #          - self.username_selector = "#user-input"
        #          - self.password_selector = "#pass-input"
        #          - self.login_button_selector = "#submit-btn"
        # TODO: 2. Initialize instance state:
        #          - self.is_logged_in = False
        #          - self.logged_in_username = None
        pass

    def perform_login(self, username: str, password: str) -> bool:
        # TODO: 3. If username is not empty and password has at least 6 characters:
        #          - set self.is_logged_in = True
        #          - set self.logged_in_username = username
        #          - return True
        #       Otherwise:
        #          - return False
        pass

# Sample test run:
page = LoginPage()
print("Login successful?:", page.perform_login("alex_qa", "Secur3Pass!"))
print("Current logged user:", page.logged_in_username)
`

const challenge1TestCases = [
  {
    name: "Successful login with valid credentials",
    call: `LoginPage().perform_login("alex_qa", "Secur3Pass!")`,
    expected: true
  },
  {
    name: "Reject short password (< 6 chars)",
    call: `LoginPage().perform_login("maria", "123")`,
    expected: false
  },
  {
    name: "Reject empty username",
    call: `LoginPage().perform_login("", "ValidPassword99!")`,
    expected: false
  }
]

const challenge1Solution = `class LoginPage:
    def __init__(self):
        self.username_selector = "#user-input"
        self.password_selector = "#pass-input"
        self.login_button_selector = "#submit-btn"
        self.is_logged_in = False
        self.logged_in_username = None

    def perform_login(self, username: str, password: str) -> bool:
        if username and len(password) >= 6:
            self.is_logged_in = True
            self.logged_in_username = username
            return True
        return False
`

const challenge2Initial = `class BasePage:
    def __init__(self, base_url: str):
        self.base_url = base_url.rstrip("/")
        self.actions_log = []

    def log_action(self, action_name: str) -> None:
        self.actions_log.append(action_name)

class ProductCatalogPage(BasePage):
    def __init__(self, base_url: str):
        # TODO: 1. Call parent class constructor using super()
        # TODO: 2. Initialize an instance list: self.products_list = []
        pass

    def add_product(self, product_id: int, product_name: str, in_stock: bool) -> None:
        # TODO: 3. Append dictionary with all 3 properties to self.products_list
        # TODO: 4. Record action by invoking self.log_action(f"Added {product_name}")
        pass

    def get_in_stock_products(self) -> list:
        # TODO: 5. Return list of product names where in_stock == True
        pass

def check_catalog_stock(items: list) -> list:
    page = ProductCatalogPage("https://store.com")
    for pid, name, in_stock in items:
        page.add_product(pid, name, in_stock)
    return page.get_in_stock_products()

# Sample test run:
sample_items = [(1, "Laptop", True), (2, "Headphones", False), (3, "Monitor", True)]
print("In stock:", check_catalog_stock(sample_items))
`

const challenge2TestCases = [
  {
    name: "Inheritance and in-stock product filtering",
    call: `check_catalog_stock([(10, "4K Monitor", True), (20, "Keyboard", False), (30, "Mouse", True)])`,
    expected: ["4K Monitor", "Mouse"]
  },
  {
    name: "Catalog with zero in-stock products",
    call: `check_catalog_stock([(1, "Out of Stock Item", False)])`,
    expected: []
  },
  {
    name: "All products available in stock",
    call: `check_catalog_stock([(101, "Gaming Headset", True), (102, "HD Webcam", True)])`,
    expected: ["Gaming Headset", "HD Webcam"]
  }
]

const challenge2Solution = `class BasePage:
    def __init__(self, base_url: str):
        self.base_url = base_url.rstrip("/")
        self.actions_log = []

    def log_action(self, action_name: str) -> None:
        self.actions_log.append(action_name)

class ProductCatalogPage(BasePage):
    def __init__(self, base_url: str):
        super().__init__(base_url)
        self.products_list = []

    def add_product(self, product_id: int, product_name: str, in_stock: bool) -> None:
        self.products_list.append({
            "id": product_id,
            "name": product_name,
            "in_stock": in_stock
        })
        self.log_action(f"Added {product_name}")

    def get_in_stock_products(self) -> list:
        return [p["name"] for p in self.products_list if p["in_stock"]]

def check_catalog_stock(items: list) -> list:
    page = ProductCatalogPage("https://store.com")
    for pid, name, in_stock in items:
        page.add_product(pid, name, in_stock)
    return page.get_in_stock_products()
`

const quick1Initial = `class TestCase:
    def __init__(self, name: str):
        # TODO: Initialize self.name, self.status = "PENDING", self.reason = ""
        pass

    def mark_passed(self):
        # TODO: Set status to "PASSED"
        pass

    def mark_failed(self, reason: str):
        # TODO: Set status to "FAILED" and store reason
        pass

tc = TestCase("TC_Login")
tc.mark_passed()
print(tc.name, tc.status)
`
const quick1TestCases = [
  {
    "name": "Initial status is PENDING",
    "call": "TestCase('TC_1').status",
    "expected": "PENDING"
  },
  {
    "name": "Transitions to PASSED",
    "call": "(lambda t: (t.mark_passed(), t.status)[1])(TestCase('TC_2'))",
    "expected": "PASSED"
  },
  {
    "name": "Transitions to FAILED with reason",
    "call": "(lambda t: (t.mark_failed('Timeout'), (t.status, t.reason))[1])(TestCase('TC_3'))",
    "expected": [
      "FAILED",
      "Timeout"
    ]
  }
]
const quick1Solution = `class TestCase:
    def __init__(self, name: str):
        self.name = name
        self.status = "PENDING"
        self.reason = ""

    def mark_passed(self):
        self.status = "PASSED"

    def mark_failed(self, reason: str):
        self.status = "FAILED"
        self.reason = reason
`

const quick2Initial = `class TestSuiteStats:
    def __init__(self, passed: int, failed: int):
        self.passed = passed
        self.failed = failed

    @property
    def pass_rate(self) -> float:
        # TODO: Return pass percentage rounded to 1 decimal place (0.0 if total == 0)
        pass

print(TestSuiteStats(8, 2).pass_rate)
`
const quick2TestCases = [
  {
    "name": "8 passed of 10 -> 80.0%",
    "call": "TestSuiteStats(8, 2).pass_rate",
    "expected": 80
  },
  {
    "name": "2 passed of 3 -> 66.7%",
    "call": "TestSuiteStats(2, 1).pass_rate",
    "expected": 66.7
  },
  {
    "name": "Empty suite (0/0) -> 0.0%",
    "call": "TestSuiteStats(0, 0).pass_rate",
    "expected": 0
  }
]
const quick2Solution = `class TestSuiteStats:
    def __init__(self, passed: int, failed: int):
        self.passed = passed
        self.failed = failed

    @property
    def pass_rate(self) -> float:
        total = self.passed + self.failed
        return 0.0 if total == 0 else round((self.passed / total) * 100, 1)
`

const quick3Initial = `class ApiUser:
    def __init__(self, user_id: int, email: str):
        self.user_id = user_id
        self.email = email

    def __eq__(self, other) -> bool:
        # TODO: Compare user_id and email only if other is an ApiUser
        pass

print(ApiUser(1, "qa@test.com") == ApiUser(1, "qa@test.com"))
`
const quick3TestCases = [
  {
    "name": "Two instances with identical data are equal",
    "call": "ApiUser(1, 'qa@test.com') == ApiUser(1, 'qa@test.com')",
    "expected": true
  },
  {
    "name": "Different email -> False",
    "call": "ApiUser(1, 'qa@test.com') == ApiUser(1, 'dev@test.com')",
    "expected": false
  },
  {
    "name": "Comparison with another type -> False",
    "call": "ApiUser(1, 'qa@test.com') == 'not-a-user'",
    "expected": false
  }
]
const quick3Solution = `class ApiUser:
    def __init__(self, user_id: int, email: str):
        self.user_id = user_id
        self.email = email

    def __eq__(self, other) -> bool:
        if not isinstance(other, ApiUser):
            return False
        return self.user_id == other.user_id and self.email == other.email
`
</script>

## Chapter 6: 💻 Interactive Compiler Challenges

Solidify your OOP and Page Object architecture skills directly inside the browser compiler below.

### Challenge 1: Modeling the Login Page Object (`LoginPage`)
**Scenario:** Build a Page Object class dedicated to a web application login form.  
**Requirement:** Implement the `LoginPage` class, defining instance locators, tracking authentication state (`is_logged_in`), and implementing validation logic in `perform_login(username, password)`.

<PythonCompiler
  challenge-id="py-s4-c1"
  title="Challenge 1: Modeling the Login Page Object (LoginPage)"
  description="Build a Page Object class with instance attributes and login validation logic."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Define self.username_selector etc. in __init__. In perform_login check if username and len(password) >= 6: update state and return True."
/>

---

### Challenge 2: `BasePage` Inheritance & Catalog Management
**Scenario:** Create a `ProductCatalogPage` that inherits base navigation and action tracking from `BasePage`, while providing catalog filtering operations.  
**Requirement:** Call `super().__init__(base_url)`, manage the instance product list, and invoke the inherited `log_action` method.

<PythonCompiler
  challenge-id="py-s4-c2"
  title="Challenge 2: BasePage Inheritance & Catalog Management"
  description="Apply OOP inheritance with super() and filter in-stock products from instance collections."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="In __init__ invoke super().__init__(base_url). In get_in_stock_products use [p['name'] for p in self.products_list if p['in_stock']]."
/>
