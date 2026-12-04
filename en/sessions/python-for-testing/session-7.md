# Session 7: Automated Testing of REST APIs with Python

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/python-for-testing/session-7-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="/downloads/python-for-testing/session-7-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download Source Code (ZIP)</a>
</div>

::: info 🎯 Learning Objectives
By the end of this session you will be able to:

- connect what you learned about HTTP and Postman in QA Manual (Sessions 8–9) to automated tests written in Python;
- send **GET, POST, PATCH, PUT and DELETE** requests with the **`requests`** library and read the `Response` object correctly;
- use **authentication headers**: **Bearer** tokens and API keys, without putting any secret in the code;
- check a response on every layer: the **status code**, the headers, the **response time**, the structure (**JSON Schema**, with `jsonschema`) and the business rules;
- **serialise** and **deserialise** data: from Python objects to JSON and back, avoiding the classic traps (dates, `None`, `True`, numeric types);
- build your **own `ApiClient`**, integrated with the pytest fixtures from Session 6, and write an **end-to-end** test (create – read – update – delete);
- simulate hard-to-reproduce errors (503, timeouts) with **`unittest.mock`** and with a local training server;
- solve four practical challenges inspired by real API testing projects.
:::

> 💡 Did you know? All the code in this session is part of the course project, `qualiadept-python-for-testing`, and was run before being included here. The terminal outputs (`$ pytest ...`) are the ones produced by actually running the tests. By default, the API tests run against a **local training server** (Chapter 7), built from the real responses of the Simple Books API, verified in December 2026. With the `--api-mode live` option, the same tests run against the real API, over the internet.

---

## Chapter 1: From Postman to Python – An HTTP Recap 🌐

::: info 🧠 Perspective
In QA Manual (Sessions 8–9) you tested APIs with Postman: you sent requests, read JSON responses, wrote your first tests in the *Tests* tab and ran whole collections with Newman. Postman remains an excellent tool for exploring an API and for testing it manually. But when API tests number in the hundreds, run on every commit and need prepared data, cleanup after each test and integration with the rest of the framework (fixtures, parametrization, per-environment configuration), Python code becomes the natural tool. We are not learning a new subject: we take the same HTTP concepts and write them in code, with everything we built in Sessions 5 and 6.
:::


### 1.1 Why we test the API, and why in code

In the test pyramid (QA Manual, Session 3), API tests sit in the middle: below the user interface (UI) tests, above the unit tests. The reasons a team invests heavily in this layer are practical:

- **Speed**: an API test takes tens of milliseconds, a UI test takes seconds. A suite of 500 API tests runs in a few minutes.
- **Stability**: it does not depend on moved buttons, animations or page loading. If the test fails, it is usually a real defect.
- **Business logic**: almost all the important rules (prices, stock, access rights) are applied in the backend. The interface only displays them.
- **Precision**: you can send exactly the data that is impossible to enter in the UI (a negative `bookId`, a missing field, an expired token).

| Criterion | Postman (QA Manual) | Python + pytest (this course) |
|---|---|---|
| Exploring a new API | excellent: visual, fast | possible, but slower |
| Repeatable tests, on every commit | Newman, in CI | `pytest`, in CI |
| Data prepared and cleaned up automatically | pre-request scripts, limited | fixtures with `yield` (Session 6) |
| Dozens of scenarios for the same endpoint | data files in the Collection Runner | `@pytest.mark.parametrize` |
| Complex logic, code reuse | JavaScript in each request | modules, classes, a shared `ApiClient` |
| Combining API + UI + database | difficult | natural: same language, same project |

![Photo 1 — Roy Fielding](/images/sessions/python-for-testing/photos/py_s7_roy_fielding.jpg)
<span class="image-caption">**Photo 1** — Roy Fielding, speaking at the OSCON conference, one of the authors of the HTTP/1.1 specification. In his doctoral dissertation in 2000 he described the **REST** architectural style (Representational State Transfer), on which most web APIs are based today: resources identified by URLs, operations expressed through HTTP methods and stateless responses. Source: Phil Whitehouse, Wikimedia Commons, licence CC BY 2.0.</span>

### 1.2 The anatomy of a request and a response

Every interaction with a REST API is a pair: a **request** sent by the client and a **response** sent by the server.

![Fig. 1 — The anatomy of an HTTP request and response](/images/sessions/python-for-testing/py_s7_en/fig01_http_anatomy.png)
<span class="image-caption">**Fig. 1** — The anatomy of an HTTP request and response:</span>

- **The request** has a **method** (`POST`), a **URL** (the address of the resource, possibly with query parameters after `?`), **headers** (metadata: the content type, authentication) and, optionally, a **body**, usually JSON.
- **The response** has a **status code** (`201 Created`), **headers** (for example `Content-Type: application/json`) and, optionally, a body.
- **A good test checks all three parts of the response**, not only the status code (Chapter 4).

The API we use in this session is the **Simple Books API** (`https://simple-books-api.click`), a public API created specifically for practising testing: an online bookshop with books and orders. It is the same kind of API you explored with Postman. Its endpoints, verified in December 2026:

| Method and path | What it does | Authentication |
|---|---|---|
| `GET /status` | the API status: `{"status": "OK"}` | no |
| `GET /books` | the list of books; optional filters `type` (`fiction` / `non-fiction`) and `limit` (1–20) | no |
| `GET /books/{id}` | the details of a book | no |
| `POST /api-clients/` | registers a client (`clientName`, `clientEmail`) and returns an `accessToken` | no |
| `POST /orders` | places an order (`bookId`, `customerName`) | yes (Bearer) |
| `GET /orders` | the authenticated client's orders | yes |
| `GET /orders/{orderId}` | one order | yes |
| `PATCH /orders/{orderId}` | changes the customer name on the order | yes |
| `DELETE /orders/{orderId}` | deletes the order | yes |

### 1.3 Status codes: what the server is telling us

The status code is the first thing you check, but also the easiest to check wrongly. The first digit tells you the **class** of the response.

![Fig. 2 — The classes of HTTP status codes, with examples from the Simple Books API](/images/sessions/python-for-testing/py_s7_en/fig02_status_codes.png)
<span class="image-caption">**Fig. 2** — The classes of HTTP status codes, with examples from the Simple Books API:</span>

- **2xx – success**: `200 OK` (read), `201 Created` (order created), `204 No Content` (successful update or deletion, with no body in the response).
- **3xx – redirection**: the resource is elsewhere. `requests` follows redirects automatically (except for `HEAD` requests); the list of them stays in `response.history`.
- **4xx – client error**: the request is wrong. `400` (invalid data), `401` (authentication missing or invalid), `403` (authenticated, but not allowed), `404` (the resource does not exist), `409` (conflict: the email is already registered).
- **5xx – server error**: the request may be correct, but the server failed. `500`, `502`, `503`, `504`. These are the only ones it is sometimes worth **retrying** (Chapter 7).

The real responses of the Simple Books API for a few typical situations, which we will turn into tests:

| Request | Code | Response body |
|---|---|---|
| `GET /books?limit=21` | 400 | `{"error": "Invalid value for query parameter 'limit'. Cannot be greater than 20."}` |
| `GET /books/999` | 404 | `{"error": "No book with id 999"}` |
| `GET /orders` with no token | 401 | `{"error": "Missing Authorization header."}` |
| `POST /api-clients/` with an email already used | 409 | `{"error": "API client already registered. Try a different email."}` |
| `POST /orders` for book 2 (out of stock) | 404 | `{"error": "This book is not in stock. Try again later."}` |
| successful `DELETE /orders/{id}` | 204 | (no body) |

### 1.4 HTTP methods and CRUD operations

The four basic operations on data (**C**reate, **R**ead, **U**pdate, **D**elete) map directly to HTTP methods.

![Fig. 3 — CRUD operations and HTTP methods in the Simple Books API](/images/sessions/python-for-testing/py_s7_en/fig03_crud_methods.png)
<span class="image-caption">**Fig. 3** — CRUD operations and HTTP methods in the Simple Books API:</span>

- **`POST` creates** a new resource: `POST /orders` → `201` and an `orderId`.
- **`GET` reads**, without changing anything. It is **safe** and **idempotent**: you can repeat it as many times as you like.
- **`PUT` replaces** the whole resource, **`PATCH` changes** only the fields sent. The Simple Books API accepts only `PATCH` on orders; a `PUT` gets `404` ("The resource could not be found. Check your endpoint and request method."), which we will check in a test.
- **`DELETE` deletes**. It is idempotent in its effect: after the first deletion the order no longer exists, however many requests you send. The response does change, though: the first request gets `204`, the following ones `404`.

> 💡 Did you know? **Idempotency** matters enormously in testing. An idempotent request (`GET`, `PUT`, `DELETE`) can be safely retried after a network error. A repeated `POST` can create **two** orders. That is why, in Chapter 7, the retry mechanism is used carefully for `POST`.

### 1.5 From Postman to pytest: the same concepts, a different tool

![Fig. 4 — From Postman to pytest: how the concepts map](/images/sessions/python-for-testing/py_s7_en/fig04_postman_vs_python.png)
<span class="image-caption">**Fig. 4** — From Postman to pytest: how the concepts map:</span>

- **The Postman collection** becomes a **test module** (`tests/api/test_orders_e2e.py`); each request with its tests becomes a `test_...` function.
- **The Postman environment** (`{{baseUrl}}`, `{{token}}`) becomes the **per-environment configuration** from Session 6 (`config/staging.json`) and **environment variables** for secrets.
- **Pre-request scripts** become **fixtures**: registering the client, getting the token, creating an order.
- **The Tests tab** (`pm.expect(...)`) becomes **`assert`**.
- **Newman in CI** becomes **`pytest` in CI** (Session 10).

**The QualiAdept Decision Matrix: Postman or Python?**

| The situation | Recommended choice | Why |
|---|---|---|
| You are exploring a new API, the documentation is incomplete | Postman | you see the responses immediately, with no code |
| You quickly reproduce a reported defect | Postman (or `curl`) | a single request, saved in the collection |
| The API regression suite, run on every commit | Python + pytest | fixtures, parametrization, reports, CI |
| The test needs data prepared and cleaned up | Python + pytest | fixtures with `yield` |
| The test combines API, UI and database | Python + pytest | same language and same project |
| The team does not write code but wants repeatable tests | Postman + Newman | a lower barrier at the start |

::: tip 💡 QualiAdept Analogy: "The restaurant waiter"
An API is like a waiter in a restaurant. You (the client) do not walk into the kitchen: you tell the waiter what you want, in a format you both understand (the menu = the API documentation). The waiter takes the order to the kitchen (the server) and brings back either the dish (`200`) or some news (`404`: "we're out of the soup of the day"). The API tester checks the waiter: does he bring exactly what was ordered? Does he say clearly when something is missing? Does he turn away people without a reservation (`401`)? Does he never hand one table another table's bill?
:::


#### 🕵️ The Tester's Eye: documentation versus reality

When we checked the Simple Books API for this course, two behaviours did not appear in the documentation: `GET /books?limit=abc` is not rejected but ignored (the API returns all the books, with `200`), and a `bookId` sent as text (`"1"` instead of `1`) is accepted. They are not necessarily defects, but they are **undocumented behaviours**. A good tester notes them and asks the team: is this intentional? Automated tests that pin the current behaviour should exist only once the answer is clear.

#### 🧪 Reflection Exercise

Think about the last API you tested in Postman. Which of your tests checked **only** the status code? What else should they have checked to catch a `200 OK` response with a wrong body?

---

## Chapter 2: The requests Library – Your First Requests from Python 📡

::: info 🧠 Perspective
`requests` is the de facto standard HTTP library of the Python ecosystem: simple, well documented and used everywhere, from small scripts to large testing frameworks. Its motto is "HTTP for Humans". We pinned its version in `requirements.txt` back in Session 6 (`requests==2.34.2`). In this chapter we send our first requests and learn to read a response like a tester: not "did it work?", but "what exactly did the server answer?".
:::


### 2.1 The first GET

```python
import requests

BASE_URL = "https://simple-books-api.click"

response = requests.get(f"{BASE_URL}/status", timeout=10)
print(response.status_code)               # → 200
print(response.json())                    # → {'status': 'OK'}
print(response.headers["Content-Type"])   # → application/json
```

- **`requests.get(url, timeout=10)`** sends the request and **waits** for the response (at most 10 seconds).
- **`response.status_code`** is an integer: compare it with `==`, not with text.
- **`response.json()`** turns the JSON body into a Python dictionary or list (deserialisation, Chapter 5).
- **`response.headers`** is a **case-insensitive** dictionary: `headers["content-type"]` and `headers["Content-Type"]` return the same value.

### 2.2 The Response object, in detail

```python
import requests

BASE_URL = "https://simple-books-api.click"

response = requests.get(f"{BASE_URL}/books/1", timeout=10)
book = response.json()
print(response.ok, response.reason)                   # → True OK
print(type(book).__name__, len(book), "fields")       # → dict 15 fields
print(book["name"], "|", book["author"])              # → The Russian | James Patterson and James O. Born
print(book["price"], type(book["price"]).__name__)    # → 12.98 float
print(book["current-stock"] >= 0)                     # → True
print(response.elapsed.total_seconds() < 5)           # → True
```

| Attribute / method | What it contains | Watch out |
|---|---|---|
| `status_code` | the status code (`200`, `404`) | always check it against the **exact** value |
| `ok` | `True` for any code below 400 | too permissive for an assertion: a `302` is `ok` too |
| `reason` | the code's text (`OK`, `Not Found`) | useful in error messages |
| `headers` | the response headers | a case-insensitive dictionary |
| `json()` | the body, deserialised | raises an error if the body is not JSON (for example on `204`) |
| `text` / `content` | the body as text / as bytes | useful when the response is not JSON |
| `elapsed` | the time until the headers arrived | a `timedelta`: `.total_seconds()` |
| `url` | the final URL, with its parameters | shows exactly what was sent |
| `request` | the request that was sent (method, URL, headers, body) | indispensable when debugging |

> 💡 Did you know? The `current-stock` key contains a hyphen, so it cannot be a Python attribute (`book.current-stock` would mean a subtraction). That is why JSON responses are read with square brackets: `book["current-stock"]`. In Chapter 5 we will turn these dictionaries into objects with clean Python names.

### 2.3 Query parameters: `params=`

Do not build URLs by gluing text together. `requests` builds the query string correctly, including the encoding of special characters:

```python
import requests

BASE_URL = "https://simple-books-api.click"

response = requests.get(f"{BASE_URL}/books", params={"type": "fiction", "limit": 2}, timeout=10)
print(response.url)                              # → https://simple-books-api.click/books?type=fiction&limit=2
print([b["name"] for b in response.json()])      # → ['The Russian', 'The Vanishing Half']
print({b["type"] for b in response.json()})      # → {'fiction'}
```

### 2.4 The timeout: it is not optional

Without the `timeout` parameter, `requests` waits **forever** for a server that does not answer. In testing, that means a CI pipeline blocked for hours, with no error message at all. The QualiAdept rule is simple: **every request has a timeout**. The value can be a number (the same limit for connecting and for reading) or a pair `(connect, read)`, for example `timeout=(3.05, 10)`. In our framework, the timeout comes from the environment configuration (`config.timeout`, Session 6) and is applied automatically by the `ApiClient` (Chapter 6).

### 2.5 Errors: a status code is not an exception

Something that surprises many beginners: a `404` or `500` response does **not** raise an exception in `requests`. Technically the request succeeded (the server answered), and the decision is yours:

```python
import requests

BASE_URL = "https://simple-books-api.click"

response = requests.get(f"{BASE_URL}/books/999", timeout=10)
print(response.status_code, response.json())    # → 404 {'error': 'No book with id 999'}
try:
    response.raise_for_status()
except requests.HTTPError as error:
    print("HTTPError:", error)
# → HTTPError: 404 Client Error: Not Found for url: https://simple-books-api.click/books/999
```

| The situation | What happens in `requests` |
|---|---|
| The server answers with any code (including 4xx, 5xx) | you get a normal `Response` |
| You call `raise_for_status()` on a 4xx/5xx | `requests.HTTPError` |
| The server does not exist or refuses the connection | `requests.ConnectionError` |
| The server does not answer within the time given | `requests.Timeout` |
| The body is not JSON and you call `.json()` | `requests.JSONDecodeError` |

In API **tests** we usually do **not** use `raise_for_status()`: we want to check the expected code explicitly, including for negative scenarios (`assert response.status_code == 404`). In **fixtures** and data-preparation code, on the other hand, an error must stop the test immediately, with a clear message.

### 2.6 `requests.Session`: reused connections and shared settings

Each `requests.get(...)` call opens a new connection. A `Session` object keeps the connection open between requests (keep-alive) and allows shared settings, applied to all requests:

```python
import requests

BASE_URL = "https://simple-books-api.click"

with requests.Session() as session:
    session.headers.update({"Accept": "application/json"})
    for book_id in (1, 3, 4):
        response = session.get(f"{BASE_URL}/books/{book_id}", timeout=10)
        print(book_id, response.status_code, response.json()["name"])
# → 1 200 The Russian
# → 3 200 The Vanishing Half
# → 4 200 The Midnight Library
```

![Photo 2 — A manual telephone switchboard, with operators](/images/sessions/python-for-testing/photos/py_s7_switchboard.jpg)
<span class="image-caption">**Photo 2** — A manual telephone switchboard, with operators. Every call required a physical connection to be made, with a cable. In HTTP too, setting up the connection (including the TLS negotiation for HTTPS) costs time; a `Session` keeps it open and reuses it for the following requests, which is why a suite that uses a shared session runs noticeably faster. Source: U.S. National Archives, Wikimedia Commons, public domain.</span>

::: tip 💡 QualiAdept Analogy: "The gym membership"
Without a session, every request is like going to the gym with a single-entry ticket: you queue, show your ID, get the locker key. With a session you have a membership: they recognise you at the door and you go straight to the machines. The workout is the same, but you lose far less time at reception.
:::


#### 🕵️ The Tester's Eye: `response.ok` and `json()` on an empty response

Two assertions that look right but are not. `assert response.ok` also accepts a `201` where you expected a `200`, and even a `302` to a login page. And `response.json()` on a `204 No Content` raises a decoding error, which makes the test fail with a confusing message. Check the exact code first, then, only if there is a body, read the JSON.

#### 🧪 Reflection Exercise

Run the first example from 2.1 on your computer three times and note `response.elapsed`. Does it vary? What time threshold would you put in an automated test so that it does not fail because of normal network variation?

---

## Chapter 3: Authentication – Tokens, Headers and API Keys 🔑

::: info 🧠 Perspective
Public endpoints are rare in real applications. Almost every operation that changes data requires the server to know **who** is making the request (authentication) and **what they are allowed** to do (authorisation). For a tester, authentication has two faces: it is a **precondition** of the functional tests (without a token you cannot place an order) and it is a **testing area in its own right**, one of the most sensitive from a security point of view. The incidents in the Bonus Chapter show what happens when the second face is ignored.
:::


### 3.1 The authentication flow of the Simple Books API

![Fig. 5 — The Bearer token authentication flow in the Simple Books API](/images/sessions/python-for-testing/py_s7_en/fig05_auth_flow.png)
<span class="image-caption">**Fig. 5** — The Bearer token authentication flow in the Simple Books API:</span>

- **Step 1**: the client registers with `POST /api-clients/` and receives an `accessToken` (valid for 7 days, according to the documentation).
- **Step 2**: every protected request sends the header `Authorization: Bearer <token>`.
- **With no header** the response is `401` ("Missing Authorization header."), with a **wrong token** also `401` ("Invalid bearer token.").
- **The same email cannot register twice** (`409`). That is why our tests generate a unique email on every run.

The whole flow, in Python, with `requests`:

```python
import uuid

import requests

BASE_URL = "https://simple-books-api.click"

email = f"qa.{uuid.uuid4().hex[:8]}@example.com"          # unique on every run
r = requests.post(f"{BASE_URL}/api-clients/", json={"clientName": "QualiAdept Python", "clientEmail": email}, timeout=10)
print(r.status_code, list(r.json()))                       # → 201 ['accessToken']
headers = {"Authorization": f"Bearer {r.json()['accessToken']}"}

r = requests.post(f"{BASE_URL}/orders", json={"bookId": 1, "customerName": "Ana Popescu"}, headers=headers, timeout=10)
print(r.status_code, r.json()["created"])                  # → 201 True
order_id = r.json()["orderId"]

r = requests.get(f"{BASE_URL}/orders/{order_id}", headers=headers, timeout=10)
print(r.json()["customerName"], r.json()["quantity"])      # → Ana Popescu 1

r = requests.delete(f"{BASE_URL}/orders/{order_id}", headers=headers, timeout=10)
print(r.status_code, repr(r.text))                         # → 204 ''

r = requests.get(f"{BASE_URL}/orders", timeout=10)         # no token
print(r.status_code, r.json())                             # → 401 {'error': 'Missing Authorization header.'}
```

Notice that **we never print the token**. A token printed to the console ends up in the CI logs, and CI logs are read by many more people than the code.

### 3.2 The `Authorization` header and the other forms of authentication

| Mechanism | What the request looks like | Where you meet it | What to test |
|---|---|---|---|
| **Bearer token** | `Authorization: Bearer eyJhbGciOi...` | modern APIs, OAuth 2.0, JWT | expiry, another user's token, a revoked token |
| **Basic auth** | `Authorization: Basic YWRtaW46cGFyb2xh` (user:password in Base64) | internal, older systems | Base64 is **not** encryption: HTTPS only |
| **API key in a header** | `X-API-Key: 3f9a...` | public services, system-to-system integrations | the key is, in practice, a permanent password |
| **API key in the URL** | `GET /data?api_key=3f9a...` | older APIs | URLs end up in logs and browser history: avoid it |
| **Session cookie** | `Cookie: session=abc...` | web applications with an in-page login | Session 8, with Selenium |

With `requests`, Basic auth has a shortcut: `requests.get(url, auth=("user", "password"), timeout=10)`. For Bearer tokens and API keys we build the header ourselves, exactly as above.

### 3.3 The token does not live in the code

In Session 6 we set the rule: **no secrets in Git**. For the API, the fixture that provides the token applies it like this: if the `QA_API_TOKEN` environment variable exists (set by the CI pipeline from its "secrets"), it uses it; if not, it registers a new client, **once per run** (scope `session`, Session 6):

```python
# file: tests/api/conftest.py
@pytest.fixture(scope="session")
def api_token(api):
    """The access token: from QA_API_TOKEN or, if missing, a new client, registered once per session."""
    token = os.environ.get("QA_API_TOKEN")
    if token:
        return token
    response = api.register_client("QualiAdept Python", f"qa.{uuid.uuid4().hex[:12]}@example.com")
    assert response.status_code == 201, response.text
    return response.json()["accessToken"]
```

- **`scope="session"`**: the token is valid for 7 days, so it makes no sense to register a new client for every test.
- **`uuid.uuid4().hex[:12]`** generates a unique email, to avoid a `409` on later runs.
- **`assert ... , response.text`**: if registration fails, the message shows exactly what the server answered. A fixture that fails **silently** produces dozens of red tests with no explanation at all.

### 3.4 Negative authentication tests

Authentication tests are mostly **negative tests**: we check that the server **refuses** what must be refused, with the right code and message.

```python
# file: tests/api/test_auth.py
"""Authentication: client registration and the Bearer token (Session 7, Chapter 3)."""
import uuid

import pytest

pytestmark = pytest.mark.api


def unique_email():
    return f"qa.{uuid.uuid4().hex[:12]}@example.com"


@pytest.mark.security
def test_orders_require_a_token(api):
    response = api.list_orders()
    assert response.status_code == 401
    assert response.json() == {"error": "Missing Authorization header."}


@pytest.mark.security
def test_invalid_token_is_rejected(api):
    response = api.request("GET", "/orders", headers={"Authorization": "Bearer made-up-token"})
    assert response.status_code == 401
    assert response.json() == {"error": "Invalid bearer token."}


def test_register_returns_a_token(api):
    response = api.register_client("QualiAdept Python", unique_email())
    assert response.status_code == 201
    token = response.json()["accessToken"]
    assert isinstance(token, str) and len(token) >= 32


def test_same_email_cannot_register_twice(api):
    email = unique_email()
    assert api.register_client("QualiAdept Python", email).status_code == 201
    second = api.register_client("QualiAdept Python", email)
    assert second.status_code == 409
    assert "already registered" in second.json()["error"]


@pytest.mark.parametrize(
    "name, email, message",
    [
        ("Q", unique_email(), "Invalid or missing client name."),
        ("QualiAdept Python", "not-an-email", "Invalid or missing client email."),
    ],
    ids=["name-too-short", "invalid-email"],
)
def test_register_validation(api, name, email, message):
    response = api.register_client(name, email)
    assert response.status_code == 400
    assert response.json()["error"] == message


@pytest.mark.security
def test_orders_are_private_to_each_client(api, auth_api, order_factory):
    order_id = order_factory(book_id=3, customer_name="Ion Pop")
    other_token = api.register_client("Other client", unique_email()).json()["accessToken"]
    response = api.request("GET", f"/orders/{order_id}", headers={"Authorization": f"Bearer {other_token}"})
    assert response.status_code == 404            # not 200: another client's order does not "exist" for them
    assert auth_api.get_order(order_id).status_code == 200
```

```text
$ pytest -v tests/api/test_auth.py
======================== test session starts =========================
collected 7 items

tests/api/test_auth.py::test_orders_require_a_token PASSED      [ 14%]
tests/api/test_auth.py::test_invalid_token_is_rejected PASSED   [ 28%]
tests/api/test_auth.py::test_register_returns_a_token PASSED    [ 42%]
tests/api/test_auth.py::test_same_email_cannot_register_twice PASSED [ 57%]
tests/api/test_auth.py::test_register_validation[name-too-short] PASSED [ 71%]
tests/api/test_auth.py::test_register_validation[invalid-email] PASSED [ 85%]
tests/api/test_auth.py::test_orders_are_private_to_each_client PASSED [100%]

========================= 7 passed in 0.19s ==========================
```

- **`test_orders_require_a_token`** and **`test_invalid_token_is_rejected`** check both forms of `401`, including the exact message.
- **`test_same_email_cannot_register_twice`** checks the uniqueness rule (`409`).
- **`test_register_validation`** is parametrized (Session 6) with readable IDs: a one-character name and an invalid email. Both rules were verified on the real API.
- **`test_orders_are_private_to_each_client`** is the most important test in the file, explained below.

### 3.5 Authentication is not authorisation

Authentication answers the question "who are you?", authorisation "are you allowed to do this?". An API can have flawless authentication and still let any authenticated user read **another** user's data, just by changing an ID in the URL. This defect has a well-known name: **IDOR** (Insecure Direct Object Reference), and in the OWASP API Security Top 10 it ranks first, as **Broken Object Level Authorization**.

In `test_orders_are_private_to_each_client`, client A creates an order, and client B, with its own valid token, tries to read it. The Simple Books API answers `404`, not `200` and not `403`. Choosing `404` is deliberate and correct from a security point of view: a `403` would confirm that an order with that ID **exists**, and so would give an attacker information.

![Photo 3 — An access card for a hotel room](/images/sessions/python-for-testing/photos/py_s7_hotel_keycard.jpg)
<span class="image-caption">**Photo 3** — An access card for a hotel room. The card proves you are a guest of the hotel (authentication), but it opens only your room (authorisation) and it expires on your departure date. A Bearer token works the same way. Source: Jackie, Wikimedia Commons, licence CC BY-SA 3.0.</span>

::: tip 💡 QualiAdept Analogy: "The hotel key card"
At reception you show your ID once and get a card (the token). From then on nobody asks for your ID again: the door reads the card. A good hotel has three rules, which the tester checks too: the card opens **only** your room, not the neighbour's; the card **expires** when you leave; a lost card can be **cancelled**. If any room opens with any valid card, the hotel has a serious problem, even if reception checks IDs flawlessly.
:::


#### 🕵️ The Tester's Eye: 401, 403 or 404?

Confusion between these codes is common, in APIs and in defect reports alike. **401 Unauthorized** actually means "unauthenticated": the token is missing or invalid. **403 Forbidden** means "I know who you are, but you are not allowed". **404** can deliberately hide the existence of a private resource, as in the Simple Books API. What matters for the tester: the behaviour must be **documented and consistent**, and another user's data must never appear in the response, whatever the code.

#### 🧪 Reflection Exercise

For an application you know (an online shop, a banking app), write three IDOR scenarios: which IDs appear in the URLs or in the request bodies, and what would happen if a user changed them?

---


## Chapter 4: Validating Responses – More than the Status Code ✅

::: info 🧠 Perspective
"The test only checks that it returns 200" is probably the most common weakness of API test suites. A server can answer `200 OK` with an empty body, with an error message, with a price of `0` or with another customer's data. Everything we learned in QA Manual about the expected result (Session 2) applies here: a good test case describes **completely** what a correct response means. In this chapter we build the checks layer by layer, from the simplest to the most valuable.
:::


### 4.1 The layers of validation

![Fig. 6 — The layers of API response validation](/images/sessions/python-for-testing/py_s7_en/fig06_validation_layers.png)
<span class="image-caption">**Fig. 6** — The layers of API response validation:</span>

- **The status code**: the exact value (`== 201`), not "any success".
- **The headers**: first of all `Content-Type`; sometimes the caching, security or pagination headers.
- **The response time**: a reasonable threshold that catches obvious degradation.
- **The structure**: the mandatory fields, their types, the allowed values; this is where **JSON Schema** comes in.
- **The values**: the concrete data (the book's name, the customer name on the order).
- **The business rules**: stock, access rights, consistency between endpoints (the created order appears in the list).

The higher you go, the more valuable the check, but also the more specific. A good suite combines them: every test checks the code and the structure, and dedicated tests check the rules.

### 4.2 The status code and the headers

```python
# file: tests/api/test_books.py
@pytest.mark.smoke
def test_status_is_ok(api):
    response = api.status()
    assert response.status_code == 200
    assert response.json() == {"status": "OK"}


def test_books_list_is_json(api):
    response = api.list_books()
    assert response.status_code == 200
    assert response.headers["Content-Type"].startswith("application/json")
    books = response.json()
    assert isinstance(books, list) and books, "the list of books must not be empty"
```

- **`startswith("application/json")`**, not `==`: some servers add the character set (`application/json; charset=utf-8`), and the test must not fail because of it.
- **`isinstance(books, list) and books`**: we check both the type and that the list is not empty. An empty list would pass many other checks without us noticing.

### 4.3 The response time

```python
# file: tests/api/test_books.py
def test_response_time_is_acceptable(api):
    response = api.list_books()
    assert response.elapsed.total_seconds() < 2.0, f"slow response: {response.elapsed.total_seconds():.2f} s"
```

`response.elapsed` measures the time from sending the request to receiving the response headers. A test like this **is not a performance test**: it does not measure behaviour under load and does not replace tools such as JMeter or Locust. It is a **safety net**: if an endpoint that used to answer in 300 ms suddenly starts answering in 5 seconds, you want to know at the next commit, not from your customers. The threshold is chosen with a margin (here 2 seconds, for an API that usually answers in 300–700 ms), otherwise the test becomes unstable (flaky).

### 4.4 Values and rules: Session 6 parametrization, applied to the API

Filters and limits are ideal ground for boundary value analysis (QA Manual, Session 5): `limit` accepts values from 1 to 20, so we test 1, 2, 20 (valid) and 0, 21 (invalid).

```python
# file: tests/api/test_books.py
@pytest.mark.parametrize("book_type", ["fiction", "non-fiction"])
def test_filter_by_type(api, book_type):
    books = api.list_books(book_type=book_type).json()
    assert books, f"no book of type {book_type}"
    assert {b["type"] for b in books} == {book_type}


@pytest.mark.parametrize("limit, expected_count", [(1, 1), (2, 2), (20, 6)], ids=["limit-1", "limit-2", "limit-max-20"])
def test_valid_limit(api, limit, expected_count):
    response = api.list_books(limit=limit)
    assert response.status_code == 200
    assert len(response.json()) == expected_count


@pytest.mark.parametrize(
    "params, message",
    [
        ({"limit": 0}, "Must be greater than 0"),
        ({"limit": 21}, "Cannot be greater than 20"),
        ({"book_type": "poetry"}, "Must be one of: fiction, non-fiction"),
    ],
    ids=["limit-0", "limit-21", "unknown-type"],
)
def test_invalid_query_is_rejected(api, params, message):
    response = api.list_books(**params)
    assert response.status_code == 400
    assert message in response.json()["error"]


@pytest.mark.parametrize(
    "book_id, status, message",
    [(999, 404, "No book with id 999"), ("abc", 400, "The book id must be a number.")],
    ids=["missing", "non-numeric"],
)
def test_book_errors(api, book_id, status, message):
    response = api.get_book(book_id)
    assert response.status_code == status
    assert response.json() == {"error": message}
```

```text
$ pytest -v tests/api/test_books.py
======================== test session starts =========================
collected 14 items

tests/api/test_books.py::test_status_is_ok PASSED               [  7%]
tests/api/test_books.py::test_books_list_is_json PASSED         [ 14%]
tests/api/test_books.py::test_filter_by_type[fiction] PASSED    [ 21%]
tests/api/test_books.py::test_filter_by_type[non-fiction] PASSED [ 28%]
tests/api/test_books.py::test_valid_limit[limit-1] PASSED       [ 35%]
tests/api/test_books.py::test_valid_limit[limit-2] PASSED       [ 42%]
tests/api/test_books.py::test_valid_limit[limit-max-20] PASSED  [ 50%]
tests/api/test_books.py::test_invalid_query_is_rejected[limit-0] PASSED [ 57%]
tests/api/test_books.py::test_invalid_query_is_rejected[limit-21] PASSED [ 64%]
tests/api/test_books.py::test_invalid_query_is_rejected[unknown-type] PASSED [ 71%]
tests/api/test_books.py::test_book_detail PASSED                [ 78%]
tests/api/test_books.py::test_book_errors[missing] PASSED       [ 85%]
tests/api/test_books.py::test_book_errors[non-numeric] PASSED   [ 92%]
tests/api/test_books.py::test_response_time_is_acceptable PASSED [100%]

========================= 14 passed in 0.10s =========================
```

- **`test_valid_limit[limit-max-20]`** expects 6 books: the maximum limit is not the number of results, it is a ceiling. The catalogue currently has 6 books.
- **Error messages are checked** (`"Cannot be greater than 20" in ...`). A `400` with the wrong message is still a defect: the API's client will not know what to fix.
- **`test_book_errors[non-numeric]`** uncovers a subtle difference: an ID that is not a number gets `400`, not `404`. Both are reasonable, but the test pins the chosen behaviour.

> 💡 Did you know? The assertion `assert {b["type"] for b in books} == {book_type}` checks **two** things at once: that all the books have the requested type and that the list is not empty (an empty set would not equal `{"fiction"}`). Python sets are an excellent tool for assertions on collections.

### 4.5 JSON Schema: the contract for the structure

Checking every response field by field with `assert` is tiring and easy to forget. **JSON Schema** is a standard for describing the structure of a JSON document: which fields are mandatory, what type each has, which values are allowed. The schema becomes a written **contract**, validated by the `jsonschema` library.

![Fig. 7 — A JSON schema and the document it validates](/images/sessions/python-for-testing/py_s7_en/fig07_json_schema.png)
<span class="image-caption">**Fig. 7** — A JSON schema and the document it validates:</span>

- **`required`** lists the mandatory fields; a missing field produces the error "... is a required property".
- **`properties`** describes each field: the type (`integer`, `string`, `number`, `boolean`), the allowed values (`enum`), the limits (`minimum`, `exclusiveMinimum`), the format (`pattern`).
- **`additionalProperties: false`** forbids undeclared fields. It is useful for small, stable responses, but too strict for large ones that evolve.
- **Validation** returns the first error found (`validate`) or all the errors (`iter_errors`).

The schema for a book's details, from the course project:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "Book detail (GET /books/{id})",
  "type": "object",
  "required": [
    "id",
    "name",
    "type",
    "available",
    "author",
    "isbn",
    "price",
    "current-stock"
  ],
  "properties": {
    "id": {
      "type": "integer",
      "minimum": 1
    },
    "name": {
      "type": "string",
      "minLength": 1
    },
    "type": {
      "enum": [
        "fiction",
        "non-fiction"
      ]
    },
    "available": {
      "type": "boolean"
    },
    "author": {
      "type": "string",
      "minLength": 1
    },
    "isbn": {
      "type": "string",
      "pattern": "^[0-9]{9}[0-9X]$"
    },
    "price": {
      "type": "number",
      "exclusiveMinimum": 0
    },
    "current-stock": {
      "type": "integer",
      "minimum": 0
    }
  }
}
```

And the validation, straight from Python:

```python
import jsonschema
import requests

BASE_URL = "https://simple-books-api.click"

schema = {
    "type": "object",
    "required": ["id", "name", "isbn", "price"],
    "properties": {"id": {"type": "integer"}, "isbn": {"type": "string"}, "price": {"type": "number"}},
}
jsonschema.validate(requests.get(f"{BASE_URL}/books/1", timeout=10).json(), schema)
print("book 1: valid")                                     # → book 1: valid

book2 = requests.get(f"{BASE_URL}/books/2", timeout=10).json()
try:
    jsonschema.validate(book2, schema)
except jsonschema.ValidationError as error:
    print("ValidationError:", error.message)               # → ValidationError: 'isbn' is a required property
    print("rule broken:", error.validator)                 # → rule broken: required

wrong = {"id": 1, "name": "The Russian", "isbn": "1780899475", "price": "12.98"}
errors = list(jsonschema.Draft202012Validator(schema).iter_errors(wrong))
print([(list(e.path), e.message) for e in errors])         # → [(['price'], "'12.98' is not of type 'number'")]
```

- **`error.message`** explains the problem in words; **`error.path`** shows where it is (here, the `price` field).
- **`iter_errors`** collects **all** the errors, not just the first: useful in reports.
- **A price sent as text (`"12.98"`)** is a classic serialisation error, which an `assert book["price"] > 0` would not catch (it would raise a `TypeError`, not a clear message).

### 4.6 Schemas in pytest, and a real defect

In the project, the schemas live in the `schemas/` folder, and a fixture loads them by name:

```python
# file: tests/api/conftest.py
@pytest.fixture(scope="session")
def schema():
    """Loads a JSON schema from the schemas/ folder, by name."""
    def _load(name):
        return json.loads((SCHEMAS_DIR / f"{name}.json").read_text(encoding="utf-8"))
    return _load
```

```python
# file: tests/api/test_schemas.py
"""Validating the structure of responses with JSON Schema (Session 7, Chapter 4)."""
import jsonschema
import pytest

pytestmark = pytest.mark.api


def test_every_book_in_the_list_matches_the_schema(api, schema):
    book_schema = schema("book_summary")
    for book in api.list_books().json():
        jsonschema.validate(book, book_schema)


MISSING_ISBN = pytest.mark.xfail(reason="BUG-API-7: the isbn field is missing")


@pytest.mark.parametrize("book_id", [1, *[pytest.param(i, marks=MISSING_ISBN) for i in (2, 3, 4, 5, 6)]])
def test_book_detail_matches_the_schema(api, schema, book_id):
    jsonschema.validate(api.get_book(book_id).json(), schema("book_detail"))


def test_order_matches_the_schema(auth_api, order_factory, schema):
    order_id = order_factory()
    jsonschema.validate(auth_api.get_order(order_id).json(), schema("order"))


def test_errors_have_a_consistent_shape(api, schema):
    for response in (api.get_book(999), api.list_books(limit=0), api.list_orders()):
        jsonschema.validate(response.json(), schema("error"))
```

```text
$ pytest -v tests/api/test_schemas.py
======================== test session starts =========================
collected 9 items

tests/api/test_schemas.py::test_every_book_in_the_list_matches_the_schema PASSED [ 11%]
tests/api/test_schemas.py::test_book_detail_matches_the_schema[1] PASSED [ 22%]
tests/api/test_schemas.py::test_book_detail_matches_the_schema[2] XFAIL [ 33%]
tests/api/test_schemas.py::test_book_detail_matches_the_schema[3] XFAIL [ 44%]
tests/api/test_schemas.py::test_book_detail_matches_the_schema[4] XFAIL [ 55%]
tests/api/test_schemas.py::test_book_detail_matches_the_schema[5] XFAIL [ 66%]
tests/api/test_schemas.py::test_book_detail_matches_the_schema[6] XFAIL [ 77%]
tests/api/test_schemas.py::test_order_matches_the_schema PASSED [ 88%]
tests/api/test_schemas.py::test_errors_have_a_consistent_shape PASSED [100%]

==================== 4 passed, 5 xfailed in 0.15s ====================
```

The result deserves a careful read: **only book 1 matches the schema**. For books 2–6, the real API (verified in December 2026) does not send the `isbn` field. So we have found a real data defect with a single parametrized test. We marked it `xfail` with a defect identifier (`BUG-API-7`), exactly as in Session 6. And because the project has `xfail_strict = true`, on the day the API is fixed the tests will become `XPASS`, so they will fail, and someone will have to remove the marker. The known defect does not stay forgotten in the suite.

![Photo 4 — A library card catalogue](/images/sessions/python-for-testing/photos/py_s7_card_catalog.jpg)
<span class="image-caption">**Photo 4** — A library card catalogue. Every card has the same fields, in the same order: author, title, shelf mark. The librarian can find any book precisely because all the cards follow the same "schema". A card with no shelf mark is a book lost on the shelves. Source: TBurmeister (WMF), Wikimedia Commons, licence CC BY-SA 4.0.</span>

::: tip 💡 QualiAdept Analogy: "The standard form"
A JSON schema is like a standard form at a public office: the mandatory boxes are marked with an asterisk, the "date of birth" box takes a date, not a name, and for "sex" you tick one of the options. The clerk does not read the form's content to see whether it is complete: they check the boxes first. Schema validation does the same thing, automatically, for every response.
:::


#### 🕵️ The Tester's Eye: the fields that should not be there

Look again at book 1's details from Chapter 2: the response has 15 fields, among them `PK`, `SK`, `GSI1PK` and `GSI1SK`. These are **internal database keys** (specific to Amazon DynamoDB) that leaked into the public response. They are not a serious risk here, but in another context they could reveal the internal structure of the system, and any client that starts to depend on them will have problems at the first change to the database. A schema with `additionalProperties: false` would flag them immediately. In Challenge 2 you will write exactly this check.

#### 🧪 Reflection Exercise

Write (on paper) the JSON schema for the `POST /orders` response (`{"created": true, "orderId": "..."}`). What type does `created` have? What rule would you set for `orderId`, knowing that the API generates IDs of 21 characters?

---

## Chapter 5: Serialisation and Deserialisation – From Python to JSON and Back 🔄

::: info 🧠 Perspective
Every API test constantly translates between two worlds: the Python objects in the test (dictionaries, lists, `True`, `None`, `datetime`) and the JSON text that travels over the network. The translation Python → JSON is called **serialisation**, and JSON → Python **deserialisation**. Most integration defects between systems appear exactly here: a price sent as text, a date in another time zone, a `camelCase` field written as `snake_case`.
:::


### 5.1 How the types map

![Fig. 8 — The data journey: from the Python object to the HTTP request and back](/images/sessions/python-for-testing/py_s7_en/fig08_serialization.png)
<span class="image-caption">**Fig. 8** — The data journey: from the Python object to the HTTP request and back:</span>

- **Serialisation** (`json.dumps`, or `json=` in `requests`) turns the dictionary into JSON text, sent in the request body.
- **Deserialisation** (`json.loads`, or `response.json()`) turns the received text back into dictionaries and lists.
- **Models** (dataclasses) are an optional but very useful layer: they give the fields clean Python names and centralise the conversions.

```python
import json

order = {"bookId": 1, "customerName": "Ana Popescu", "gift": True, "note": None, "tags": ("gift", "urgent")}
text = json.dumps(order)
print(text)
# → {"bookId": 1, "customerName": "Ana Popescu", "gift": true, "note": null, "tags": ["gift", "urgent"]}
back = json.loads(text)
print(back == order)                                       # → False
print(back["tags"], type(back["tags"]).__name__)           # → ['gift', 'urgent'] list
print(json.dumps({"name": "Ștefan"}))                      # → {"name": "\u0218tefan"}
print(json.dumps({"name": "Ștefan"}, ensure_ascii=False))  # → {"name": "Ștefan"}
```

| Python | JSON | Note |
|---|---|---|
| `dict` | object `{}` | keys always become text: `{1: "a"}` → `{"1": "a"}` |
| `list`, `tuple` | array `[]` | a tuple comes back as a **list**, hence `back == order` → `False` |
| `str` | string | non-ASCII letters become `\uXXXX`, unless you use `ensure_ascii=False` |
| `int`, `float` | number | JSON has no separate types for integers and decimals |
| `True` / `False` | `true` / `false` | lower case in JSON |
| `None` | `null` | |
| `datetime`, `Decimal`, `set` | (none) | `TypeError`: they must be converted explicitly |

### 5.2 Dates

JSON has no type for dates. APIs usually use either text in ISO 8601 format or a number (seconds or milliseconds since 1 January 1970). The Simple Books API uses both in the same response: `"created": "2025-07-11T13:11:30.804Z"` and `"timestamp": 1752239490804`.

```python
import json
from datetime import datetime, timezone

try:
    json.dumps({"created": datetime(2026, 12, 4, tzinfo=timezone.utc)})
except TypeError as error:
    print("TypeError:", error)          # → TypeError: Object of type datetime is not JSON serializable
print(json.dumps({"created": datetime(2026, 12, 4, tzinfo=timezone.utc).isoformat()}))
# → {"created": "2026-12-04T00:00:00+00:00"}

timestamp_ms = 1752239490804
print(datetime.fromtimestamp(timestamp_ms / 1000, tz=timezone.utc).isoformat())
# → 2025-07-11T13:11:30.804000+00:00
```

The last line confirms that the API's two fields describe the same moment: `timestamp` is in **milliseconds** (which is why we divide by 1000), and the `Z` in `created` means UTC. Without `tz=timezone.utc`, Python would use the computer's time zone, and the test would give different results on your laptop (Bucharest, UTC+2) and on the CI server (usually UTC).

### 5.3 `json=` versus `data=` in `requests`

```python
import requests

payload = {"bookId": 1, "customerName": "Ana Popescu"}
as_json = requests.Request("POST", "https://simple-books-api.click/orders", json=payload).prepare()
as_form = requests.Request("POST", "https://simple-books-api.click/orders", data=payload).prepare()
print(as_json.headers["Content-Type"], "|", as_json.body)
# → application/json | b'{"bookId": 1, "customerName": "Ana Popescu"}'
print(as_form.headers["Content-Type"], "|", as_form.body)
# → application/x-www-form-urlencoded | bookId=1&customerName=Ana+Popescu
```

- **`json=payload`** serialises the dictionary to JSON **and** sets the `Content-Type: application/json` header. For REST APIs, that is almost always what you want.
- **`data=payload`** sends the data as an HTML form. A JSON API usually rejects it with a `400`, and the mistake is hard to spot: in the code, the two versions differ by four letters.
- **`requests.Request(...).prepare()`** builds the request **without sending it**: an excellent tool for understanding (and testing) exactly what goes out on the network.

### 5.4 Models: dataclasses for requests and responses

```python
# file: src/api/models.py
"""The API data models: serialisation (Python → JSON) and deserialisation (JSON → Python)."""
from dataclasses import dataclass
from datetime import datetime, timezone


@dataclass(frozen=True)
class OrderRequest:
    book_id: int
    customer_name: str

    def to_json(self) -> dict:
        """The Python field names (snake_case) become the API ones (camelCase)."""
        return {"bookId": self.book_id, "customerName": self.customer_name}


@dataclass(frozen=True)
class Order:
    id: str
    book_id: int
    customer_name: str
    quantity: int
    created_at: datetime

    @classmethod
    def from_json(cls, data: dict) -> "Order":
        return cls(
            id=data["id"],
            book_id=int(data["bookId"]),
            customer_name=data["customerName"],
            quantity=data["quantity"],
            created_at=datetime.fromtimestamp(data["timestamp"] / 1000, tz=timezone.utc),
        )
```

- **`OrderRequest.to_json()`** translates the names: in Python we write `customer_name` (the PEP 8 convention, Session 1), the API expects `customerName`. The translation lives in a single place.
- **`Order.from_json()`** does the full deserialisation: `int(...)` for `bookId`, the conversion `timestamp` → `datetime` in UTC.
- **`frozen=True`**: an object received from the server should not be changed by the test by mistake (Session 6, `EnvConfig`).

```python
# file: tests/api/test_models.py
"""Serialisation and deserialisation: from Python to JSON and back (Session 7, Chapter 5)."""
from datetime import timezone

import pytest

from src.api.models import Order, OrderRequest

pytestmark = pytest.mark.api


def test_order_request_uses_the_api_field_names():
    assert OrderRequest(1, "Ana Popescu").to_json() == {"bookId": 1, "customerName": "Ana Popescu"}


def test_order_round_trip(auth_api, order_factory):
    payload = OrderRequest(5, "Ioana Marin").to_json()
    response = auth_api.request("POST", "/orders", json=payload)
    order = Order.from_json(auth_api.get_order(response.json()["orderId"]).json())
    auth_api.delete_order(order.id)
    assert (order.book_id, order.customer_name) == (5, "Ioana Marin")
    assert order.created_at.tzinfo is timezone.utc
```

::: tip 💡 QualiAdept Analogy: "The suitcase at the airport"
Serialisation is how you pack your suitcase: your clothes (the Python objects) cannot travel as they sit in the wardrobe, they have to be packed according to the airline's rules (the JSON format). At your destination you unpack (deserialisation). The problems arise exactly at the rules: liquids (`datetime`) do not get through security without a special bag (`isoformat()`), and what was folded one way may come out of the suitcase another way (a tuple becomes a list).
:::


#### 🕵️ The Tester's Eye: "forgiving" types

We noticed in Chapter 1 that the Simple Books API accepts `"bookId": "1"` (text) just like `1` (a number). For a client this is convenient, but for the tester it is a question: what happens with `"1.5"`, with `" 1"`, with `"1e3"`? A forgiving API usually has more edge cases than a strict one. Note them as scenarios to explore and discuss them with the team before turning them into tests.

#### 🧪 Reflection Exercise

An API returns the price `12.98`. In Python, `0.1 + 0.2 == 0.3` is `False`, because of the way computers represent decimal numbers. How would you compare, in a test, the total of an order of three books (`12.98 + 16.2 + 15.6`) with the expected value `44.78`? Which pytest tool would you use? (Hint: `pytest.approx`.)

---

## Chapter 6: Your Own ApiClient, Integrated with Fixtures 🏗️

::: info 🧠 Perspective
So far, every example has repeated the same things: the base URL, the timeout, the authentication header. In a suite of 300 tests, repetition becomes a real problem: if the environment address or the token format changes, you edit 300 places. The solution is your own **API client**, a thin layer over `requests` that keeps these details in a single place. Combined with the fixtures from Session 6, it turns an API test into a short, readable story.
:::


### 6.1 The layers of an API testing framework

![Fig. 9 — The framework layers: from the test to the network](/images/sessions/python-for-testing/py_s7_en/fig09_client_layers.png)
<span class="image-caption">**Fig. 9** — The framework layers: from the test to the network:</span>

- **The test** describes **what** is being checked, in the language of the domain: "I create an order, read it, delete it".
- **The fixtures** prepare the context: the client, the token, the test data.
- **`SimpleBooksClient`** knows **how** to talk to the API: paths, methods, headers, timeout.
- **`requests.Session`** handles the transport: connections, TLS, cookies.
- **At the end** there is either the real API, over the internet, or the local training server (Chapter 7). The test does not know which, and does not need to.

### 6.2 The client

```python
# file: src/api/client.py
"""The framework's HTTP client for the Simple Books API (Session 7)."""
import requests

DEFAULT_TIMEOUT = 10


class SimpleBooksClient:
    """A thin layer over requests: the base URL, the timeout and the token live in a single place."""

    def __init__(self, base_url: str, token: str | None = None, timeout: float = DEFAULT_TIMEOUT,
                 session: requests.Session | None = None):
        self.base_url = base_url.rstrip("/")
        self.token = token
        self.timeout = timeout
        self.session = session or requests.Session()

    def request(self, method: str, path: str, **kwargs) -> requests.Response:
        kwargs.setdefault("timeout", self.timeout)
        headers = {"Accept": "application/json", **kwargs.pop("headers", {})}
        if self.token and "Authorization" not in headers:
            headers["Authorization"] = f"Bearer {self.token}"
        return self.session.request(method, f"{self.base_url}{path}", headers=headers, **kwargs)

    # --- public endpoints
    def status(self):
        return self.request("GET", "/status")

    def list_books(self, book_type=None, limit=None):
        params = {k: v for k, v in {"type": book_type, "limit": limit}.items() if v is not None}
        return self.request("GET", "/books", params=params)

    def get_book(self, book_id):
        return self.request("GET", f"/books/{book_id}")

    def register_client(self, name: str, email: str):
        return self.request("POST", "/api-clients/", json={"clientName": name, "clientEmail": email})

    # --- endpoints that require authentication
    def create_order(self, book_id, customer_name):
        return self.request("POST", "/orders", json={"bookId": book_id, "customerName": customer_name})

    def list_orders(self):
        return self.request("GET", "/orders")

    def get_order(self, order_id):
        return self.request("GET", f"/orders/{order_id}")

    def update_order(self, order_id, customer_name):
        return self.request("PATCH", f"/orders/{order_id}", json={"customerName": customer_name})

    def delete_order(self, order_id):
        return self.request("DELETE", f"/orders/{order_id}")
```

- **`request()`** is the single place every request goes through: it applies the default `timeout`, the `Accept` header and the token. Tests can still send any "raw" request (`api.request("PUT", ...)`) for negative scenarios.
- **The domain methods** (`create_order`, `get_book`) return the **whole** `Response` object, not just the JSON. For a production client you might choose differently, but a **testing** client must let the test check the status code, the headers and the time.
- **The token belongs to the client, not to the session**: it is added to every request of the authenticated client, without being written into `session.headers`. We will see why in 6.5.

### 6.3 The API fixtures

The fixtures live in `tests/api/conftest.py`, so they are visible only to the API tests (the `conftest.py` hierarchy, Session 6). The `--api-mode` command-line option, however, lives in the `conftest.py` at the project root, because pytest reads the `pytest_addoption` hook only from the `conftest.py` files at the root of the tests:

```python
# file: conftest.py
def pytest_addoption(parser):
    parser.addoption(
        "--env", action="store", default=None,
        help="Test environment: dev, staging or prod (default: QA_ENV or staging)",
    )
    parser.addoption(
        "--api-mode", action="store", default="fake", choices=("fake", "live"),
        help="fake = the local simulated API, no network (default); live = the real Simple Books API",
    )
```

```python
# file: tests/api/conftest.py
"""The fixtures for the REST API tests (Session 7)."""
import json
import os
import uuid
from pathlib import Path

import pytest
import requests

from src.api.client import SimpleBooksClient
from src.api.fake_simple_books import FakeSimpleBooksAPI

SCHEMAS_DIR = Path(__file__).resolve().parents[2] / "schemas"


@pytest.fixture(scope="session")
def api_session(request, config):
    """A single HTTP session for the whole run (reused connections)."""
    session = requests.Session()
    if request.config.getoption("--api-mode") == "fake":
        session.mount(config.api_base_url, FakeSimpleBooksAPI())
    yield session
    session.close()


@pytest.fixture(scope="session")
def api(api_session, config):
    """A client WITHOUT authentication, for the public endpoints."""
    return SimpleBooksClient(config.api_base_url, timeout=config.timeout, session=api_session)


@pytest.fixture(scope="session")
def api_token(api):
    """The access token: from QA_API_TOKEN or, if missing, a new client, registered once per session."""
    token = os.environ.get("QA_API_TOKEN")
    if token:
        return token
    response = api.register_client("QualiAdept Python", f"qa.{uuid.uuid4().hex[:12]}@example.com")
    assert response.status_code == 201, response.text
    return response.json()["accessToken"]


@pytest.fixture(scope="session")
def auth_api(api_session, config, api_token):
    """An authenticated client (Bearer token), on the same HTTP session."""
    return SimpleBooksClient(config.api_base_url, token=api_token, timeout=config.timeout, session=api_session)


@pytest.fixture
def order_factory(auth_api):
    """An order factory: deletes them all through the API at the end of the test."""
    created = []

    def _create(book_id=1, customer_name="Ana Popescu"):
        response = auth_api.create_order(book_id, customer_name)
        assert response.status_code == 201, response.text
        order_id = response.json()["orderId"]
        created.append(order_id)
        return order_id

    yield _create
    for order_id in created:
        auth_api.delete_order(order_id)      # 204, or 404 if the test already deleted it


@pytest.fixture(scope="session")
def schema():
    """Loads a JSON schema from the schemas/ folder, by name."""
    def _load(name):
        return json.loads((SCHEMAS_DIR / f"{name}.json").read_text(encoding="utf-8"))
    return _load
```

![Fig. 10 — The API fixture graph](/images/sessions/python-for-testing/py_s7_en/fig10_api_fixture_graph.png)
<span class="image-caption">**Fig. 10** — The API fixture graph:</span>

- **`config`** (Session 6) provides the base URL and the timeout of the environment chosen with `--env`.
- **`api_session`** creates a single HTTP session per run; in `fake` mode it mounts the local training server on the API's address.
- **`api`** (no token) and **`auth_api`** (with a token) use the same session, and so the same connections.
- **`order_factory`** is a **factory fixture** (Session 6): it creates as many orders as the test asks for and **deletes them through the API** at the end, even if the test fails.

### 6.4 The end-to-end test: create – read – update – delete

![Fig. 11 — The life cycle of an order, verified by the E2E test](/images/sessions/python-for-testing/py_s7_en/fig11_e2e_lifecycle.png)
<span class="image-caption">**Fig. 11** — The life cycle of an order, verified by the E2E test:</span>

- **Every step checks** both the status code and the effect: after `PATCH`, a `GET` confirms the new name.
- **The last step matters as much as the first**: after `DELETE`, the order must **no longer exist** (`404`). A `204` without checking that it is gone proves nothing.
- **The E2E test does not use `order_factory`**: the deletion is part of what we are testing. The other tests, which just need an order, get one from the factory.

```python
# file: tests/api/test_orders_e2e.py
"""The full flow of an order: create, read, update, delete (Session 7, Chapter 6)."""
import pytest

pytestmark = pytest.mark.api


@pytest.mark.smoke
def test_order_lifecycle(auth_api):
    created = auth_api.create_order(1, "Ana Popescu")
    assert created.status_code == 201
    order_id = created.json()["orderId"]

    order = auth_api.get_order(order_id).json()
    assert (order["bookId"], order["customerName"], order["quantity"]) == (1, "Ana Popescu", 1)

    assert auth_api.update_order(order_id, "Ana Ionescu").status_code == 204
    assert auth_api.get_order(order_id).json()["customerName"] == "Ana Ionescu"

    deleted = auth_api.delete_order(order_id)
    assert deleted.status_code == 204
    assert deleted.text == ""                       # 204 No Content: no body

    missing = auth_api.get_order(order_id)
    assert missing.status_code == 404
    assert missing.json() == {"error": f"No order with id {order_id}."}


def test_new_order_appears_in_the_list(auth_api, order_factory):
    order_id = order_factory(book_id=4, customer_name="Maria Ionescu")
    ids = [o["id"] for o in auth_api.list_orders().json()]
    assert order_id in ids


@pytest.mark.parametrize(
    "payload, status, message",
    [
        ({"customerName": "Ana Popescu"}, 400, "Invalid or missing bookId."),
        ({"bookId": 999, "customerName": "Ana Popescu"}, 400, "Invalid or missing bookId."),
        ({"bookId": 1}, 400, "Invalid or missing customer name."),
        ({"bookId": 1, "customerName": "A"}, 400, "Invalid or missing customer name."),
        ({"bookId": 2, "customerName": "Ana Popescu"}, 404, "This book is not in stock. Try again later."),
    ],
    ids=["no-bookId", "unknown-book", "no-name", "name-1-char", "book-out-of-stock"],
)
def test_order_validation(auth_api, payload, status, message):
    response = auth_api.request("POST", "/orders", json=payload)
    assert response.status_code == status
    assert response.json() == {"error": message}


def test_put_is_not_supported(auth_api, order_factory):
    order_id = order_factory()
    response = auth_api.request("PUT", f"/orders/{order_id}", json={"customerName": "Other Name"})
    assert response.status_code == 404
```

```text
$ pytest -v tests/api/test_orders_e2e.py
======================== test session starts =========================
collected 8 items

tests/api/test_orders_e2e.py::test_order_lifecycle PASSED       [ 12%]
tests/api/test_orders_e2e.py::test_new_order_appears_in_the_list PASSED [ 25%]
tests/api/test_orders_e2e.py::test_order_validation[no-bookId] PASSED [ 37%]
tests/api/test_orders_e2e.py::test_order_validation[unknown-book] PASSED [ 50%]
tests/api/test_orders_e2e.py::test_order_validation[no-name] PASSED [ 62%]
tests/api/test_orders_e2e.py::test_order_validation[name-1-char] PASSED [ 75%]
tests/api/test_orders_e2e.py::test_order_validation[book-out-of-stock] PASSED [ 87%]
tests/api/test_orders_e2e.py::test_put_is_not_supported PASSED  [100%]

========================= 8 passed in 0.09s ==========================
```

- **`test_order_validation`** covers, with five rows of parameters, all the validation rules we verified on the real API: no `bookId`, an unknown book, no name, a one-character name, an out-of-stock book.
- **`test_put_is_not_supported`** documents that the API accepts only `PATCH`. If one day the team adds `PUT`, the test fails and forces a conscious decision: we update the test and the documentation.

### 6.5 The trap of the token "glued" to the session

A tempting shortcut: you write the token once into `session.headers` and every request sends it automatically. The problem is exactly the word "every":

```python
# file: examples/s7/test_header_leak.py
"""Demo (Chapter 6): a token put in the shared session also ends up in the "public" requests."""
from src.api.client import SimpleBooksClient


def test_naive_shared_session_leaks_the_token(fake_api):
    token = fake_api.register_client("QualiAdept", "leak.demo@example.com").json()["accessToken"]
    fake_api.session.headers["Authorization"] = f"Bearer {token}"     # the "convenient" shortcut
    response = fake_api.status()                                      # a public request
    leaked = "Authorization" in response.request.headers
    assert not leaked, "the public request sent the token!"


def test_token_per_client_does_not_leak(fake_api):
    token = fake_api.register_client("QualiAdept", "safe.demo@example.com").json()["accessToken"]
    private = SimpleBooksClient(fake_api.base_url, token=token, session=fake_api.session)
    assert private.list_orders().status_code == 200                   # the private client has access
    response = fake_api.status()                                      # the public client, same session
    leaked = "Authorization" in response.request.headers
    assert not leaked
```

```text
$ pytest -v examples/s7/test_header_leak.py
======================== test session starts =========================
collected 2 items

examples/s7/test_header_leak.py::test_naive_shared_session_leaks_the_token FAILED [ 50%]
examples/s7/test_header_leak.py::test_token_per_client_does_not_leak PASSED [100%]

============================== FAILURES ==============================
_____________ test_naive_shared_session_leaks_the_token ______________
AssertionError: the public request sent the token!
====================== short test summary info =======================
FAILED examples/s7/test_header_leak.py::test_naive_shared_session_leaks_the_token - AssertionError: the public request sent the token!

==================== 1 failed, 1 passed in 0.08s =====================
```

The first test fails on purpose: after the shortcut, the **public** client's requests send the token too. In a real suite this has two consequences. Negative tests (the ones that check `401` without a token) **pass by mistake**, because the token reaches the request anyway, and the security test no longer checks anything. And the token goes to every address contacted through that session. The second test shows the solution in `SimpleBooksClient`: the token is attached to the **client**, and the session stays clean.

### 6.6 Running against the real API

All the API tests run by default against the local training server, with no network. On your computer, the same tests run against the real Simple Books API with a single option:

```bash
pytest tests/api --api-mode live                # the real API, over the internet
pytest tests/api --api-mode live -m smoke       # only the smoke tests, against the real API
set QA_API_TOKEN=...                            # Windows (macOS/Linux: export QA_API_TOKEN=...)
pytest tests/api --api-mode live                # uses the existing token, no new registration
```

The project structure at the end of Session 7 (new files are marked `← S7`):

```text
qualiadept-python-for-testing/
├── conftest.py                  ← S7: the --api-mode option
├── pytest.ini                   ← S7: the api marker
├── requirements.txt
├── config/                      dev.json, staging.json, prod.json
├── data/                        users.json, login_cases.json
├── schemas/                     ← S7: book_summary, book_detail, order, error (.json)
├── src/
│   ├── qa_utils/                auth.py, config.py
│   └── api/                     ← S7
│       ├── client.py            SimpleBooksClient
│       ├── models.py            OrderRequest, Order
│       ├── retry.py             call_with_retry
│       └── fake_simple_books.py the local training server
├── tests/
│   ├── unit/                    the tests from Session 6
│   └── api/                     ← S7: conftest.py + 6 test files
└── examples/s7/                 ← S7: the demos and the pytest versions of the challenges
```

::: tip 💡 QualiAdept Analogy: "The universal remote"
Without an API client, every test is like someone who opens up the television and twists the wires by hand to change channel. With a client, they have a remote: a "New order" button, a "Delete order" button. If the television changes (the environment address, the token format), you change the remote, you do not retrain everyone to twist wires.
:::


#### 🕵️ The Tester's Eye: a client that "helps" too much

When you write a client, the temptation is to make it "smart": automatically retry any error, turn any `404` into `None`, raise exceptions for any `4xx`. In a production client that may be fine; in a **testing** client it hides exactly what you want to see. Our client is deliberately "dumb": it sends the request and returns the response as it is. The decisions stay in the test, where they are visible.

#### 🧪 Reflection Exercise

Add (on paper) a method to `SimpleBooksClient` for a new endpoint, `GET /orders?customerName=...`. Which tests would you write for it, and what would the first negative test be?

---

## Chapter 7: Mocks and Test Doubles – When the Server Is Not Available 🎭

::: info 🧠 Perspective
A test that depends on an external server inherits all of that server's problems: a slow network, maintenance windows, data changed by other users, request limits. And some situations simply cannot be provoked on demand on a real server: a `503` exactly on the second request, a timeout, a corrupted response. For these we use **test doubles**: objects that take the place of the real server in the test. The term comes from film stunt doubles, who take the actor's place in the dangerous scenes.
:::


### 7.1 The spectrum of test doubles

![Fig. 12 — The spectrum of test doubles: mock, fake, real API](/images/sessions/python-for-testing/py_s7_en/fig12_test_doubles.png)
<span class="image-caption">**Fig. 12** — The spectrum of test doubles: mock, fake, real API:</span>

- **Mock** (`unittest.mock`): an object scripted for a single test ("on the first call answer 503, on the second 200"). Very fast and precise, but it knows nothing about the API.
- **Fake** (`FakeSimpleBooksAPI`): a simplified but working implementation of the server: it keeps orders in memory, applies the validation rules, returns the same error messages.
- **The real API**: the most realistic, but slow, dependent on the network and impossible to control.
- **The QualiAdept strategy**: most tests run against the fake, on every commit; the same tests run periodically (for example, overnight) against the real API, with `--api-mode live`; mocks are used only for situations impossible to reproduce otherwise.

![Photo 5 — Crash test dummies](/images/sessions/python-for-testing/photos/py_s7_crash_test_dummy.jpg)
<span class="image-caption">**Photo 5** — Crash test dummies. Engineers do not test a seat belt with a real person: they use a dummy with the same weight and the same joints, full of sensors. An API fake is our dummy: similar enough to the original for the test to be relevant, but safe, repeatable and cheap. Source: National Institute of Standards and Technology (NIST), Wikimedia Commons, public domain.</span>

### 7.2 The local training server: `FakeSimpleBooksAPI`

The project file `src/api/fake_simple_books.py` is a **transport adapter** for `requests`: it is mounted on a session with `session.mount("https://simple-books-api.click", FakeSimpleBooksAPI())`, and from then on every request to that address is answered from memory, with no network. The code is not complicated (about 200 lines) and is worth reading in full in the source code archive. The main ideas:

- **The starting data** are the real API's 6 books, with exactly the same fields, including the defect (no `isbn` for books 2–6) and the internal keys (`PK`, `SK`).
- **The rules and the error messages** were verified one by one on the real API, in December 2026: the `limit` boundaries, names of at least 2 characters, `409` for a duplicate email, orders private to each client.
- **The request log** (`calls`) lets a test also check which requests the client **sent**, not just what it received.
- **`latency`** can simulate a slow server, for response-time tests.

### 7.3 `unittest.mock`: the situations you cannot reproduce

`unittest.mock` is part of the Python standard library. Three tools cover almost everything you need in API testing:

| Tool | What it does | Example |
|---|---|---|
| `mock.Mock(spec=requests.Session)` | a fake object with the same methods as the original | a session that sends nothing over the network |
| `side_effect` | what the mock does when called: an exception or a list of successive values | `[503, 503, 200]`, `requests.Timeout(...)` |
| `call_args`, `call_count` | how and how many times it was called | "did the client send `timeout=7`?" |

```python
# file: tests/api/test_mocking.py
"""Simulating situations that are hard to reproduce: 503 errors and timeouts (Session 7, Chapter 7)."""
from unittest import mock

import pytest
import requests

from src.api.client import SimpleBooksClient
from src.api.retry import call_with_retry

pytestmark = pytest.mark.api


def fake_response(status):
    response = requests.Response()
    response.status_code = status
    return response


def test_client_always_sends_a_timeout():
    session = mock.Mock(spec=requests.Session)
    SimpleBooksClient("https://simple-books-api.click", timeout=7, session=session).status()
    assert session.request.call_args.kwargs["timeout"] == 7


def test_timeout_reaches_the_test():
    session = mock.Mock(spec=requests.Session)
    session.request.side_effect = requests.Timeout("the server did not respond")
    client = SimpleBooksClient("https://simple-books-api.click", session=session)
    with pytest.raises(requests.Timeout):
        client.status()


def test_retry_recovers_after_temporary_errors():
    send = mock.Mock(side_effect=[fake_response(503), fake_response(503), fake_response(200)])
    pauses = []
    response = call_with_retry(send, attempts=3, delay=0.5, sleep=pauses.append)
    assert response.status_code == 200
    assert send.call_count == 3
    assert pauses == [0.5, 1.0]


def test_client_errors_are_not_retried():
    send = mock.Mock(return_value=fake_response(400))
    assert call_with_retry(send, attempts=3, sleep=lambda s: None).status_code == 400
    assert send.call_count == 1
```

```text
$ pytest -v tests/api/test_mocking.py
======================== test session starts =========================
collected 4 items

tests/api/test_mocking.py::test_client_always_sends_a_timeout PASSED [ 25%]
tests/api/test_mocking.py::test_timeout_reaches_the_test PASSED [ 50%]
tests/api/test_mocking.py::test_retry_recovers_after_temporary_errors PASSED [ 75%]
tests/api/test_mocking.py::test_client_errors_are_not_retried PASSED [100%]

========================= 4 passed in 0.17s ==========================
```

- **`test_client_always_sends_a_timeout`** checks a design rule (Chapter 2.4) without any real request: we only look at the arguments the session was called with.
- **`test_timeout_reaches_the_test`** simulates a server that does not answer. On a real server you would wait 10 seconds and depend on luck; with a mock it takes a millisecond and is deterministic.
- **`spec=requests.Session`** makes the mock strict: a wrong call (a method that does not exist, written with a typo) immediately raises `AttributeError`, instead of silently "working".

### 7.4 Controlled retry

The `502`, `503` and `504` errors are often temporary: a server restarts, a load balancer switches instance. A client can retry, but with strict rules:

```python
# file: src/api/retry.py
"""Controlled retry of a request, for temporary server errors (502, 503, 504)."""
import time

RETRY_ON = (502, 503, 504)


def call_with_retry(send, attempts=3, delay=0.5, retry_on=RETRY_ON, sleep=time.sleep):
    """Calls send() at most `attempts` times; waits delay, 2*delay, ... between attempts.
    Returns the last response. Client errors (4xx) are never retried: those are real defects."""
    if attempts < 1:
        raise ValueError("attempts must be at least 1")
    response = None
    for attempt in range(1, attempts + 1):
        response = send()
        if response.status_code not in retry_on:
            return response
        if attempt < attempts:
            sleep(delay * 2 ** (attempt - 1))
    return response
```

![Fig. 13 — Retry with a growing pause (exponential backoff)](/images/sessions/python-for-testing/py_s7_en/fig13_retry_backoff.png)
<span class="image-caption">**Fig. 13** — Retry with a growing pause (exponential backoff):</span>

- **The pauses grow** (0.5 s, then 1 s, then 2 s): an overloaded server needs time, not even more requests.
- **There is no wait after the last attempt**: there is no point.
- **`4xx` is never retried**: a wrong request stays wrong however many times you send it, and retrying would hide a real defect.
- **The `sleep` function is a parameter**: in tests we pass it `pauses.append` and check the pauses without actually waiting. This technique is called **dependency injection** and makes the code testable.

> 💡 Did you know? Retries can turn a small problem into a big one. If 10,000 clients retry at the same time, at fixed intervals, a server that is just recovering receives synchronised waves of requests and goes down again. That is why production clients also add a random component to the pauses (jitter). We saw a similar amplification mechanism in the Azure incident in Session 6.

::: tip 💡 QualiAdept Analogy: "The flight simulator"
Pilots practise engine failure in the simulator, not in the aircraft. The simulator is not the aircraft, but it faithfully reproduces the instruments and the reactions, and the instructor can trigger any failure, at any time, as often as they like. Still, no pilot gets a licence without real flying hours. The fake and the mocks are the simulator; the periodic runs with `--api-mode live` are the flying hours.
:::


#### 🕵️ The Tester's Eye: the fake that lies

The biggest risk of a fake is that it slowly drifts away from the real API. The API team changes an error message, the fake keeps the old one, and the suite stays green for months, testing an API that no longer exists. Two rules: the fake is built from **real, verified responses**, as we did for this course; and the **same tests** run periodically against the real API as well. If a `live` run fails and the `fake` one does not, either the API has a new defect or the fake needs updating. Both are valuable information.

#### 🧪 Reflection Exercise

Which of the tests in `tests/api/` would you want to run against the real API **as well**, every night, and which would be enough on the fake? What would you do with the tests that create data on a public API used by many other learners?

---


## Chapter 8: 🛡️ The Tester's Eye & AI Guardrails – AI-Generated API Tests

::: info 🧠 Perspective
API tests are among the easiest to generate with an AI assistant: you give it an endpoint's documentation and within seconds you get ten tests that "work". That is exactly why they are also among the most dangerous: a weak API test **always** passes, including when the API is broken. In Session 1 we audited generated assertions, in Session 6 fixtures. Now we audit whole tests and see, with a demo that actually runs, why it matters.
:::


### 8.1 A "green" test on a broken API

In the following demo, the training server is deliberately modified: `GET /books/1` answers `200 OK`, but sends an error in the body (`{"error": "database timeout"}`). This is not theoretical: many real APIs, especially those built in a hurry, answer `200` with an error message in the body. The first test is typical of what an AI assistant generates for the request "write a test for GET /books/{id}"; the second is the correct version:

```python
# file: examples/s7/test_weak_assertions.py
"""Demo (Chapter 8): weak assertions that pass even when the API is broken."""
import pytest
import requests

from src.api.client import SimpleBooksClient
from src.api.fake_simple_books import FakeSimpleBooksAPI


class BrokenBooksAPI(FakeSimpleBooksAPI):
    """A "broken" API: it answers 200 OK, but sends an error in the body."""

    def _get_book(self, raw_id):
        return 200, {"error": "database timeout"}


@pytest.fixture
def broken_api(config):
    session = requests.Session()
    session.mount(config.api_base_url, BrokenBooksAPI())
    return SimpleBooksClient(config.api_base_url, session=session)


def test_weak_ai_generated(broken_api):
    response = broken_api.get_book(1)
    assert response.status_code in (200, 201, 404)
    assert response.json() is not None


def test_strong(broken_api):
    response = broken_api.get_book(1)
    assert response.status_code == 200
    book = response.json()
    assert book.get("id") == 1, f"unexpected response: {book}"
    assert book.get("name") == "The Russian"
```

```text
$ pytest -v examples/s7/test_weak_assertions.py
======================== test session starts =========================
collected 2 items

examples/s7/test_weak_assertions.py::test_weak_ai_generated PASSED [ 50%]
examples/s7/test_weak_assertions.py::test_strong FAILED         [100%]

============================== FAILURES ==============================
____________________________ test_strong _____________________________
AssertionError: unexpected response: {'error': 'database timeout'}
assert None == 1
====================== short test summary info =======================
FAILED examples/s7/test_weak_assertions.py::test_strong - AssertionError: unexpected response: {'error': 'database timeout'}

==================== 1 failed, 1 passed in 0.08s =====================
```

The weak test **passes** on a broken API. It has two assertions, so it looks serious, but neither checks anything useful: `status_code in (200, 201, 404)` accepts both success and failure, and `response.json() is not None` is true for any JSON, including an error message.

### 8.2 Patterns to avoid

| # | The pattern (common in generated code) | Why it is a problem | The correct version |
|---|---|---|---|
| 1 | `assert response.status_code in (200, 201, 404)` | accepts both success and failure | the exact code: `== 200` |
| 2 | `assert response.json()` or `is not None` | true for an error message too | check concrete values or the schema |
| 3 | `requests.get(url)` with no `timeout` | a stuck server blocks the whole CI | always a `timeout`, ideally from the client |
| 4 | the token or API key written in the test | ends up in Git, in the history, in logs | an environment variable + a fixture (3.3) |
| 5 | tests depend on each other (`test_2` uses the order from `test_1`) | a changed order or a single failure breaks everything | each test creates its own data (`order_factory`) |
| 6 | the data created is not deleted | the shared environment fills up with "garbage" | a fixture with `yield` and cleanup |
| 7 | only the "happy path" | defects live in the negative scenarios | 401, 404, 400, boundaries, IDOR |
| 8 | `except Exception: pass` in a test | hides exactly the error that matters | let the exception reach pytest |

### 8.3 The QualiAdept checklist for API tests (generated or hand-written)

1. **The exact code**: every test checks a single expected status code.
2. **The body**: check at least one concrete field or validate the schema. For errors: the message.
3. **Timeout**: every request has a timeout (the client guarantees it).
4. **Secrets**: no token, no key, no password in the code or in the output.
5. **Independence**: the test can run on its own, in any order (`pytest -k test_name`).
6. **Cleanup**: everything the test creates is deleted, even if the test fails.
7. **The negatives**: for every endpoint, at least one authentication test and one validation test.
8. **Testing the test**: have you seen the test **fail** at least once, on a wrong response? A test you have never seen go red is not yet a verified test.

#### 🕵️ The Tester's Eye: ask the AI to break its own test

An effective technique: after the assistant generates a test, ask it "Give me three wrong API responses for which this test would still pass". If it finds any (and it usually does), the test needs strengthening. Then check it yourself, on the fake, with a deliberately modified server, exactly as in the demo in 8.1.

#### 🧪 Reflection Exercise

Ask an AI assistant for five tests for `POST /orders` in the Simple Books API. Run them through the checklist above. How many check the error message? How many delete the order they created? How many would pass on the broken API from 8.1?

---

## Chapter 9: 💻 Practical Coding Challenges (Compiler Challenges)

::: info 🧠 Perspective
The challenges in this session practise the **logic** of API testing: building a request correctly, validating a response, an E2E flow with guaranteed cleanup, controlled retry. They are written so they run in the in-browser compiler, with no network and no `requests`: the API is replaced by simple in-memory objects. In the source code archive you will also find, for each challenge, the pytest version (`examples/s7/test_challenge_*.py`), which runs the same logic through the framework's real client. The full solutions are in the Appendix, but try on your own first.
:::


### 9.1 Challenge 1: the request for an order

**Scenario:** before sending an order, the framework builds the request and validates the data, so that a mistake in the test is reported clearly, not as a mysterious `400` from the server.

**Task:** complete the function `build_order_request(book_id, customer_name, token)`. It returns a dictionary with the keys `method`, `url`, `headers` and `json`, and raises `ValueError` if: `book_id` is not a positive integer (careful: `True` is not a valid ID, even though in Python `True == 1`), the customer name has fewer than 2 characters after stripping the leading/trailing spaces, or the token is missing or contains spaces.

```python
# Starter code – Challenge 1
BASE_URL = "https://simple-books-api.click"


def build_order_request(book_id, customer_name, token):
    """Returns the HTTP request for placing an order:
    {"method": ..., "url": ..., "headers": {...}, "json": {...}}.
    Raises ValueError for invalid data, before anything is sent over the network."""
    pass
```

```python
# Verification tests – Challenge 1
request = build_order_request(1, "  Ana Popescu ", "abc123")
assert request == {
    "method": "POST",
    "url": "https://simple-books-api.click/orders",
    "headers": {"Authorization": "Bearer abc123", "Content-Type": "application/json", "Accept": "application/json"},
    "json": {"bookId": 1, "customerName": "Ana Popescu"},
}, f"wrong request: {request}"
assert build_order_request(6, "Ion", "t0k3n")["json"] == {"bookId": 6, "customerName": "Ion"}
invalid = [(0, "Ana", "t"), (-3, "Ana", "t"), (True, "Ana", "t"), ("1", "Ana", "t"), (1, "A", "t"),
           (1, "   ", "t"), (1, None, "t"), (1, "Ana", ""), (1, "Ana", "ab c"), (1, "Ana", None)]
for args in invalid:
    try:
        build_order_request(*args)
        raise RuntimeError(f"ValueError expected for {args}")
    except ValueError:
        pass
print("Challenge 1: all tests passed")   # → Challenge 1: all tests passed
```

**Hint:** `isinstance(True, int)` is `True`, because in Python `bool` is a subclass of `int`. Check `isinstance(book_id, bool)` first.

### 9.2 Challenge 2: validating a book, without a library

**Scenario:** in Chapter 4 we validated the books with `jsonschema`. Sometimes, though, you want a friendlier report, with all of a book's problems, in the team's own words. You write it yourself.

**Task:** complete `validate_book(book)`. The function returns the list of problems found (an empty list means a valid book), with these exact messages:

- `"missing field X"` for every missing mandatory field (the keys in `REQUIRED`);
- `"wrong type for X"` if a field exists but has a different type from the one required (here too, `True` is not a valid `int`);
- `"invalid price"` if the price is a number less than or equal to 0;
- `"unknown book type"` if `type` is not `fiction` or `non-fiction`;
- `"internal field exposed: X"` for every internal key from `INTERNAL` present in the response.

```python
# Starter code – Challenge 2
REQUIRED = {"id": int, "name": str, "type": str, "available": bool, "author": str,
            "isbn": str, "price": (int, float), "current-stock": int}
INTERNAL = ("PK", "SK", "GSI1PK", "GSI1SK", "entityType")


def validate_book(book):
    """Returns the list of problems found in the `book` dictionary (empty list = valid book)."""
    pass
```

```python
# Verification tests – Challenge 2
book_1 = {"id": 1, "entityType": "BOOK", "available": True, "timestamp": 1752239490804,
          "created": "2025-07-11T13:11:30.804Z", "isbn": "1780899475", "GSI1SK": "BOOK#1",
          "name": "The Russian", "current-stock": 12, "GSI1PK": "TYPE#fiction", "price": 12.98,
          "PK": "BOOK#1", "author": "James Patterson and James O. Born", "type": "fiction", "SK": "METADATA"}
book_2 = {k: v for k, v in book_1.items() if k != "isbn"}
book_2.update({"id": 2, "name": "Just as I Am", "author": "Cicely Tyson", "available": False,
               "current-stock": 0, "price": 20.33, "type": "non-fiction"})
internal = {f"internal field exposed: {k}" for k in INTERNAL}
assert set(validate_book(book_1)) == internal, validate_book(book_1)
assert set(validate_book(book_2)) == internal | {"missing field isbn"}, validate_book(book_2)
clean = {k: v for k, v in book_1.items() if k in REQUIRED}
assert validate_book(clean) == [], validate_book(clean)
assert set(validate_book({**clean, "id": True, "price": "12.98"})) == {"wrong type for id", "wrong type for price"}
assert validate_book({**clean, "price": 0}) == ["invalid price"]
assert validate_book({**clean, "type": "poetry"}) == ["unknown book type"]
assert len(validate_book({})) == len(REQUIRED)
print("Challenge 2: all tests passed")   # → Challenge 2: all tests passed
```

**Hint:** walk through `REQUIRED.items()`; for each key, first "is it missing?", then "does it have the right type?". The rules for the price and the type apply only if the value has the right type.

### 9.3 Challenge 3: the E2E flow create – read – delete

**Scenario:** the orders E2E test must leave the environment clean **in every situation**: if a check fails after the order has been created, the order must be deleted before the error reaches pytest.

**Task:** complete `order_lifecycle(api, token, book_id, customer_name)`. The function uses `api.send(method, path, token, json)`, which returns the pair `(status, body)`, and:

1. creates the order (`POST /orders`), expects `201`;
2. reads it (`GET /orders/{id}`), expects `200` and checks `bookId` and `customerName`;
3. deletes it (`DELETE /orders/{id}`), expects `204`;
4. reads it again, expects `404`.

It returns the list of steps, `[("create", 201), ("read", 200), ("delete", 204), ("read-after-delete", 404)]`. On any deviation it raises `AssertionError`, but an order that has already been created must be deleted **first**.

```python
# Starter code – Challenge 3
class OrdersApi:
    """An in-memory orders API, with the same status codes as the Simple Books API."""

    def __init__(self, stock):
        self.stock = dict(stock)          # book_id -> True / False (in stock)
        self.orders = {}
        self.next_id = 1

    def send(self, method, path, token=None, json=None):
        if token != "valid-token":
            return 401, {"error": "Invalid bearer token."}
        if method == "POST" and path == "/orders":
            if not self.stock.get(json.get("bookId")):
                return 404, {"error": "This book is not in stock. Try again later."}
            order_id = f"ord-{self.next_id}"
            self.next_id += 1
            self.orders[order_id] = {"id": order_id, **json, "quantity": 1}
            return 201, {"created": True, "orderId": order_id}
        order_id = path.rsplit("/", 1)[-1]
        if order_id not in self.orders:
            return 404, {"error": f"No order with id {order_id}."}
        if method == "GET":
            return 200, dict(self.orders[order_id])
        if method == "DELETE":
            del self.orders[order_id]
            return 204, None
        return 404, {"error": "The resource could not be found."}


def order_lifecycle(api, token, book_id, customer_name):
    """Creates, reads and deletes an order and checks it is gone. Returns the list of steps."""
    pass
```

```python
# Verification tests – Challenge 3
api = OrdersApi({1: True, 2: False})
steps = order_lifecycle(api, "valid-token", 1, "Ana Popescu")
assert steps == [("create", 201), ("read", 200), ("delete", 204), ("read-after-delete", 404)], steps
assert api.orders == {}
for token, book_id in [("valid-token", 2), ("other-token", 1)]:          # out of stock / wrong token
    try:
        order_lifecycle(api, token, book_id, "Ana Popescu")
        raise RuntimeError("AssertionError expected")
    except AssertionError:
        pass


class ForgetfulApi(OrdersApi):
    """An API with a defect: it "forgets" the customer name on reading."""

    def send(self, method, path, token=None, json=None):
        status, body = super().send(method, path, token, json)
        if method == "GET" and status == 200:
            body["customerName"] = "???"
        return status, body


broken = ForgetfulApi({1: True})
try:
    order_lifecycle(broken, "valid-token", 1, "Ana Popescu")
    raise RuntimeError("AssertionError expected")
except AssertionError:
    pass
assert broken.orders == {}, "the order must be deleted even if the check failed"
print("Challenge 3: all tests passed")   # → Challenge 3: all tests passed
```

**Hint:** once you have the `orderId`, put the remaining steps in a `try` / `finally` block. In `finally`, delete the order only if it has not already been deleted (remember that in a `deleted` variable).

### 9.4 Challenge 4: controlled retry

**Scenario:** a client's payments API sometimes answers `503` for a few seconds during a redeployment. The framework has to retry, but without hiding real defects and without overloading the server.

**Task:** complete `call_with_retry(send, attempts=3, delay=0.5, retry_on=(502, 503, 504), sleep=time.sleep)`. The function calls `send()` (which returns an object with a `status_code` attribute) at most `attempts` times and stops at the first code that is not in `retry_on`. Between attempts it waits `delay`, then `2 * delay`, then `4 * delay` (but not after the last attempt). It returns the last response. For `attempts < 1` it raises `ValueError`.

```python
# Starter code – Challenge 4
import time


def call_with_retry(send, attempts=3, delay=0.5, retry_on=(502, 503, 504), sleep=time.sleep):
    """Retries send() for temporary errors; returns the last response."""
    pass
```

```python
# Verification tests – Challenge 4
class Resp:
    def __init__(self, status_code):
        self.status_code = status_code


def scripted(*codes):
    calls = []
    answers = iter(codes)

    def send():
        calls.append(1)
        return Resp(next(answers))
    return send, calls


send, calls = scripted(503, 503, 200)
pauses = []
assert call_with_retry(send, attempts=3, delay=0.5, sleep=pauses.append).status_code == 200
assert len(calls) == 3 and pauses == [0.5, 1.0], (calls, pauses)
send, calls = scripted(503, 503, 503)
pauses = []
assert call_with_retry(send, attempts=3, delay=1, sleep=pauses.append).status_code == 503
assert len(calls) == 3 and pauses == [1, 2], "no pause after the last attempt"
send, calls = scripted(404)
assert call_with_retry(send, sleep=pauses.append).status_code == 404 and len(calls) == 1, "4xx is not retried"
send, calls = scripted(200)
pauses = []
call_with_retry(send, sleep=pauses.append)
assert pauses == []
try:
    call_with_retry(scripted(200)[0], attempts=0)
    raise RuntimeError("ValueError expected")
except ValueError:
    pass
print("Challenge 4: all tests passed")   # → Challenge 4: all tests passed
```

**Hint:** `delay * 2 ** (attempt - 1)` gives the sequence 0.5, 1, 2 for `attempt` = 1, 2, 3. The tests give the function `sleep=pauses.append`: instead of waiting, the function just records how long it would have waited.

#### 🕵️ The Tester's Eye: the verification tests were tested too

All the verification tests above were run twice while preparing the course: once with the solution (they must pass) and once with the starter code (they must **fail**). A test that passes on unfinished code checks nothing. It is exactly the principle from 8.3, point 8: a test you have never seen go red is not yet a verified test.

---

## Chapter 10: Recap, Conclusions and the Practical Mission 🎯

::: info 🧠 Perspective
The course framework has gained its first layer for testing a "real" application: the REST API. It has a client that keeps the transport details in a single place, fixtures that prepare and clean up data, schemas that describe the contract, a training server that makes the suite fast and network-independent, and with a single option it runs against the real API. In Session 8 we add the second layer: the web interface, with Selenium.
:::


### 10.1 Recap

| Concept | What to remember | The classic trap |
|---|---|---|
| Request / response | method, URL, headers, body / status, headers, body | checking only the status code |
| Status codes | 2xx success, 4xx client error, 5xx server error | `status_code in (200, 404)` |
| CRUD | POST, GET, PUT/PATCH, DELETE | a `PUT` on an API that accepts only `PATCH` |
| `requests` | `get/post/patch/delete`, `params=`, `json=`, `headers=` | `data=` instead of `json=` |
| Timeout | mandatory, on every request | CI blocked by a server that does not answer |
| `Session` | reused connections, shared settings | the token put in `session.headers` |
| Authentication | Bearer, Basic, API key; the token from an environment variable | a token in the code or in the logs |
| Authorisation | each client sees only its own data (IDOR) | testing only "with token / without token" |
| Validation | status, headers, time, schema, values, rules | `assert response.json()` |
| JSON Schema | the structure contract, validated with `jsonschema` | a schema too permissive or too strict |
| Serialisation | `json.dumps/loads`, `json=`, `response.json()` | `datetime`, tuples, time zones |
| `ApiClient` | a single place for the URL, timeout, token | a client that hides errors |
| API fixtures | session, a token per session, an order factory with deletion | test data left on the environment |
| Test doubles | mocks for rare situations, fakes for speed, the real API for confidence | a fake that has drifted from the API |
| Retry | only temporary 5xx, growing pauses | retrying a 4xx or a `POST` |

### 10.2 The practical mission

1. **Solve the four challenges** in Chapter 9 in the in-browser compiler, then run the pytest versions locally: `pytest -q examples/s7`.
2. **Run the suite against the real API**: `pytest tests/api --api-mode live -v`. Compare the results with the ones in the course. If there are differences, what changed: the API or the tests?
3. **A new endpoint in the fake and in the tests**: add the `GET /` endpoint (the welcome message) to `FakeSimpleBooksAPI` and `SimpleBooksClient`. Write a test and run it in both modes.
4. **The schema for `POST /orders`**: add `schemas/order_created.json` (the reflection exercise in 4.6) and a test that uses it.
5. **An IDOR test for `PATCH` and `DELETE`**: extend `test_orders_are_private_to_each_client` so that client B can neither change nor delete client A's order. Which codes do you expect?
6. **AI audit**: generate five tests for `GET /books` with an AI assistant and run them through the checklist in 8.3. Fix them and keep the final version in `tests/api/`.
7. **Preparing for Session 8**: install Google Chrome (if you do not have it) and open `https://opensource-demo.orangehrmlive.com`. Note three actions in the interface that you could check **faster** through an API.

> 💡 Did you know? All the code for this session (the full project, with the client, the schemas, the training server, the tests, the demos in `examples/s7/`, the challenges and their solutions) is in the archive `QA_Python_Session_7_Source_Code.zip`. Run with `pytest -q`, the project reports all the tests as passed, plus the 6 documented `xfailed`: BUG-142 from Session 6 and BUG-API-7 (the missing ISBN) from this session.

---

## Bonus Chapter: Three Incidents about Authentication and Authorisation in APIs 🗓️

::: info 🧠 Perspective
The three incidents below have something in common: none of them was a sophisticated attack. In one, a code defect switched off the password check. In another, an API did exactly what it was asked, for anyone who asked. In the third, predictable identifiers and missing authentication allowed a whole platform to be downloaded. Each could have been caught by an automated test of the kind written in Chapter 3.
:::


### B.1 Dropbox: four hours in which any password was correct (19 June 2011)

On 19 June 2011, a code update to the Dropbox service introduced a defect in the authentication mechanism: for about **four hours**, accounts could be accessed with **any password**. The company discovered the problem, fixed it within minutes of discovering it and closed all the sessions opened during that interval. According to the official communication, a very small number of users (under 1%) logged in during that period, and the company contacted directly those whose accounts showed activity.

**The lesson for testers:** the test `test_invalid_token_is_rejected` in Chapter 3 looks trivial: "a wrong password is rejected". That is exactly why it is the test teams write once and then stop thinking about. Negative authentication tests must run on **every** code change, not only at the feature's initial launch, and a change in the authentication module must automatically trigger the whole security suite.

### B.2 T-Mobile: an API that answered anyone (November 2022 – January 2023)

In January 2023, the US operator T-Mobile announced, in an official filing with the SEC (19 January 2023), that an attacker had obtained data on about **37 million** customer accounts by abusing a single API. The access began around 25 November 2022 and was discovered on 5 January 2023. The exposed data included names, billing addresses, email addresses, phone numbers and dates of birth; according to the company, not passwords or payment data.

**The lesson for testers:** the technical details were not published, but the pattern described (an API that returns customer data without sufficient checks on the rights of whoever is asking, used for six weeks without being noticed) matches the **Broken Object Level Authorization** and **Unrestricted Resource Consumption** risks in the OWASP API Security Top 10. Tests like `test_orders_are_private_to_each_client` are the first line of defence. The second is tests that check the limits: what happens if a single client asks for data about 10,000 accounts in an hour?

### B.3 Parler: sequential IDs and no authentication (January 2021)

In January 2021, before the Parler social network was temporarily taken offline, a group of researchers and archivists downloaded about **70 TB** of data from the platform: posts, images and videos, many with location metadata. Analyses published afterwards showed that this was possible because the platform's API exposed content through **sequential identifiers** (predictable: 1, 2, 3...), **without authentication** and **without limiting the number of requests**. Content marked as deleted was, in many cases, still accessible. A simple script could walk through all the IDs, one by one.

**The lesson for testers:** three tests would each have flagged one of the problems. An authentication test (Chapter 3.4): does the content require a token? An authorisation test (3.5): is deleted or private content still accessible by ID? And an exploratory observation, like the ones in 1.5: are the IDs predictable? The Simple Books API uses random order IDs of 21 characters (`EjTgDMMVOaN2RFovu_1rG`); the project's `order.json` schema checks exactly this format.

![Photo 6 — A padlock on a door](/images/sessions/python-for-testing/photos/py_s7_padlock.jpg)
<span class="image-caption">**Photo 6** — A padlock on a door. A good padlock does not help if the next door is open or if the same key opens every door. An API's security is measured the same way: by its weakest endpoint, not its best-protected one. Source: Quim Gil, Wikimedia Commons, licence CC0.</span>

::: tip 💡 QualiAdept Analogy: "The theatre cloakroom"
At the cloakroom you get a token with a number. If the numbers are sequential (1, 2, 3...) and the attendant hands the coat to anyone who shows a token, anyone can make a token with another number and walk off with someone else's coat. A safe cloakroom has tokens that are hard to guess (random IDs), checks the token (authentication) and gives the coat only to the person who left it (authorisation). The tester is the one who tries, in a controlled way, to take someone else's coat before anyone else does.
:::


---

## Appendix: Solutions to the Challenges 🔑

::: info 🧠 Perspective
The solutions below are **one** of the correct versions. If your solution passes all the verification tests, it is a good solution. Still, compare the approaches, especially for Challenge 3: the `try` / `finally` block that guarantees the cleanup is exactly the pattern of the `yield` fixtures from Session 6, applied inside a test.
:::


### A.1 Solution to Challenge 1

```python
# Solution to Challenge 1
def build_order_request(book_id, customer_name, token):
    if isinstance(book_id, bool) or not isinstance(book_id, int) or book_id < 1:
        raise ValueError(f"invalid bookId: {book_id!r}")
    if not isinstance(customer_name, str) or len(customer_name.strip()) < 2:
        raise ValueError(f"invalid customer name: {customer_name!r}")
    if not isinstance(token, str) or not token or " " in token:
        raise ValueError("missing or invalid token")
    return {
        "method": "POST",
        "url": f"{BASE_URL}/orders",
        "headers": {"Authorization": f"Bearer {token}", "Content-Type": "application/json", "Accept": "application/json"},
        "json": {"bookId": book_id, "customerName": customer_name.strip()},
    }
```

The error message for the token does not repeat the token's value: even a wrong token may be a real secret, pasted into the wrong field by mistake.

### A.2 Solution to Challenge 2

```python
# Solution to Challenge 2
def validate_book(book):
    problems = []
    for key, expected in REQUIRED.items():
        if key not in book:
            problems.append(f"missing field {key}")
            continue
        value = book[key]
        if (isinstance(value, bool) and expected is not bool) or not isinstance(value, expected):
            problems.append(f"wrong type for {key}")
    price = book.get("price")
    if isinstance(price, (int, float)) and not isinstance(price, bool) and price <= 0:
        problems.append("invalid price")
    if isinstance(book.get("type"), str) and book["type"] not in ("fiction", "non-fiction"):
        problems.append("unknown book type")
    problems += [f"internal field exposed: {key}" for key in INTERNAL if key in book]
    return problems
```

The pytest version in the archive (`examples/s7/test_challenge_2_book_validation.py`) applies the same function to the training server's responses and confirms what we saw in Chapter 4: only book 1 has an ISBN, and every book exposes the internal keys.

### A.3 Solution to Challenge 3

```python
# Solution to Challenge 3
def order_lifecycle(api, token, book_id, customer_name):
    steps = []
    status, body = api.send("POST", "/orders", token, {"bookId": book_id, "customerName": customer_name})
    steps.append(("create", status))
    assert status == 201, f"create: {status} {body}"
    order_id = body["orderId"]
    deleted = False
    try:
        status, order = api.send("GET", f"/orders/{order_id}", token)
        steps.append(("read", status))
        assert status == 200, f"read: {status}"
        assert (order["bookId"], order["customerName"]) == (book_id, customer_name), f"wrong data: {order}"
        status, _ = api.send("DELETE", f"/orders/{order_id}", token)
        steps.append(("delete", status))
        assert status == 204, f"delete: {status}"
        deleted = True
        status, _ = api.send("GET", f"/orders/{order_id}", token)
        steps.append(("read-after-delete", status))
        assert status == 404, f"the order still exists: {status}"
    finally:
        if not deleted:
            api.send("DELETE", f"/orders/{order_id}", token)
    return steps
```

The same function, run through `SimpleBooksClient`, with a small adapter that provides the `send(...)` interface:

```python
# file: examples/s7/test_challenge_3_order_lifecycle.py
class ClientAdapter:
    """The same send(...) interface as in the challenge, on top of SimpleBooksClient."""

    def __init__(self, client):
        self.client = client

    def send(self, method, path, token=None, json=None):
        response = self.client.request(method, path, json=json, headers={"Authorization": f"Bearer {token}"})
        return response.status_code, (response.json() if response.content else None)


def test_lifecycle_through_the_api(fake_api):
    token = fake_api.register_client("QualiAdept", "e2e.demo@example.com").json()["accessToken"]
    steps = order_lifecycle(ClientAdapter(fake_api), token, 1, "Ana Popescu")
    assert steps == [("create", 201), ("read", 200), ("delete", 204), ("read-after-delete", 404)]
    assert fake_api.request("GET", "/orders", headers={"Authorization": f"Bearer {token}"}).json() == []
```

### A.4 Solution to Challenge 4

```python
# Solution to Challenge 4
def call_with_retry(send, attempts=3, delay=0.5, retry_on=(502, 503, 504), sleep=time.sleep):
    if attempts < 1:
        raise ValueError("attempts must be at least 1")
    response = None
    for attempt in range(1, attempts + 1):
        response = send()
        if response.status_code not in retry_on:
            return response
        if attempt < attempts:
            sleep(delay * 2 ** (attempt - 1))
    return response
```

The pytest version (`examples/s7/test_challenge_4_retry.py`) checks the same logic, with `unittest.mock` and real `requests.Response` objects, in a single test parametrized with five scenarios:

```text
$ pytest -v examples/s7/test_challenge_4_retry.py
======================== test session starts =========================
collected 6 items

examples/s7/test_challenge_4_retry.py::test_retry[ok-at-once] PASSED [ 16%]
examples/s7/test_challenge_4_retry.py::test_retry[one-retry] PASSED [ 33%]
examples/s7/test_challenge_4_retry.py::test_retry[two-retries] PASSED [ 50%]
examples/s7/test_challenge_4_retry.py::test_retry[gives-up-after-3] PASSED [ 66%]
examples/s7/test_challenge_4_retry.py::test_retry[4xx-no-retry] PASSED [ 83%]
examples/s7/test_challenge_4_retry.py::test_zero_attempts_is_a_configuration_error PASSED [100%]

========================= 6 passed in 0.09s ==========================
```

> 💡 Did you know? The `requests` library also has a built-in retry mechanism, through `urllib3.util.Retry`, mounted on an `HTTPAdapter`. In real projects it is worth using. We still wrote our own function, for two reasons: it is an excellent exercise in testable design (the injected `sleep` function), and it lets us decide explicitly, in visible code, what is retried and what is not.

<script setup>
const challenge1Initial = `def validate_order_response(status_code: int, payload: dict) -> list[str]:
    # TODO: Check status_code == 201 -> else append 'BAD_STATUS'
    # TODO: Check keys {'id', 'status', 'total'} -> else append 'MISSING_KEYS' and return
    # TODO: Validate id (int > 0, not bool) -> 'INVALID_ID'
    # TODO: Validate status in {'NEW', 'PAID'} -> 'INVALID_STATUS'
    # TODO: Validate total (int/float > 0) -> 'INVALID_TOTAL'
    pass

print(validate_order_response(201, {"id": 42, "status": "NEW", "total": 120.5}))
`

const challenge1TestCases = [
  {
    "name": "Valid 201 response",
    "call": "validate_order_response(201, {'id': 42, 'status': 'NEW', 'total': 120.5})",
    "expected": []
  },
  {
    "name": "Wrong status (200 instead of 201)",
    "call": "validate_order_response(200, {'id': 42, 'status': 'PAID', 'total': 50})",
    "expected": [
      "BAD_STATUS"
    ]
  },
  {
    "name": "Missing payload keys",
    "call": "validate_order_response(201, {'id': 42})",
    "expected": [
      "MISSING_KEYS"
    ]
  },
  {
    "name": "Invalid status and negative total",
    "call": "validate_order_response(201, {'id': 1, 'status': 'DELETED', 'total': -5})",
    "expected": [
      "INVALID_STATUS",
      "INVALID_TOTAL"
    ]
  }
]

const challenge1Solution = `def validate_order_response(status_code: int, payload: dict) -> list[str]:
    errors = []
    if status_code != 201:
        errors.append("BAD_STATUS")
    if not {"id", "status", "total"}.issubset(payload.keys()):
        errors.append("MISSING_KEYS")
        return errors
    order_id = payload["id"]
    if isinstance(order_id, bool) or not isinstance(order_id, int) or order_id <= 0:
        errors.append("INVALID_ID")
    if payload["status"] not in {"NEW", "PAID"}:
        errors.append("INVALID_STATUS")
    total = payload["total"]
    if isinstance(total, bool) or not isinstance(total, (int, float)) or total <= 0:
        errors.append("INVALID_TOTAL")
    return errors
`

const challenge2Initial = `def simulate_http_retry(statuses: list[int], max_attempts: int = 3) -> dict:
    # TODO: Retry only on {429, 500, 502, 503, 504}, up to max_attempts
    # TODO: Return {'final_status': ..., 'attempts': ..., 'succeeded': ...}
    pass

print(simulate_http_retry([503, 429, 200], max_attempts=3))
print(simulate_http_retry([401, 200], max_attempts=3))
`

const challenge2TestCases = [
  {
    "name": "Succeeds on 3rd attempt after 503 & 429",
    "call": "simulate_http_retry([503, 429, 200], 3)",
    "expected": {
      "final_status": 200,
      "attempts": 3,
      "succeeded": true
    }
  },
  {
    "name": "Does not retry 401 Unauthorized",
    "call": "simulate_http_retry([401, 200], 3)",
    "expected": {
      "final_status": 401,
      "attempts": 1,
      "succeeded": false
    }
  },
  {
    "name": "Exhausts retries on 502",
    "call": "simulate_http_retry([502, 502, 502, 200], 3)",
    "expected": {
      "final_status": 502,
      "attempts": 3,
      "succeeded": false
    }
  }
]

const challenge2Solution = `def simulate_http_retry(statuses: list[int], max_attempts: int = 3) -> dict:
    transient = {429, 500, 502, 503, 504}
    attempts = 0
    final_status = 0
    for code in statuses[:max_attempts]:
        attempts += 1
        final_status = code
        if code not in transient:
            break
    return {
        "final_status": final_status,
        "attempts": attempts,
        "succeeded": 200 <= final_status < 300,
    }
`
</script>

---

## 💻 Hands-On Coding Challenges (Browser Compiler)

Practice **layered REST API contract validation and selective HTTP retries** directly in your browser.

### Challenge 1: REST API Order Response Contract Validator
**Scenario:** A `POST /orders` endpoint must return status `201` and a JSON payload with `'id'` (positive int), `'status'` (`'NEW'` or `'PAID'`), and `'total'` (number `> 0`).  
**Requirement:** Implement `validate_order_response(status_code, payload) -> list[str]` returning the list of error codes (`[]` if valid): `'BAD_STATUS'`, `'MISSING_KEYS'`, `'INVALID_ID'`, `'INVALID_STATUS'`, `'INVALID_TOTAL'`.

<PythonCompiler
  challenge-id="py-s7-c1"
  title="Challenge 1: REST API Order Response Contract Validator"
  description="Validate HTTP status and JSON contract fields across multiple layers."
  :initial-code="challenge1Initial"
  :test-cases="challenge1TestCases"
  :solution="challenge1Solution"
  hint="Check status_code != 201, then missing keys; if all keys exist, validate id (exclude bool!), status, and total."
/>

---

### Challenge 2: Selective HTTP Retry Simulator
**Scenario:** A resilient HTTP client retries **only** on transient errors (`429, 500, 502, 503, 504`), never on `400` or `401`.  
**Requirement:** Implement `simulate_http_retry(statuses, max_attempts=3)` iterating up to `max_attempts`, stopping on the first non-transient status, and returning `{'final_status': int, 'attempts': int, 'succeeded': bool}` (`succeeded` is `True` for `200 <= final_status < 300`).

<PythonCompiler
  challenge-id="py-s7-c2"
  title="Challenge 2: Selective HTTP Retry Simulator"
  description="Simulate selective HTTP retries on transient server/rate-limit codes."
  :initial-code="challenge2Initial"
  :test-cases="challenge2TestCases"
  :solution="challenge2Solution"
  hint="Loop over statuses[:max_attempts]. Break immediately if the status code is not in {429, 500, 502, 503, 504}."
/>
