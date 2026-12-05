# Session 8: API Testing Fundamentals and Postman

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-8-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
</div>

---

## Chapter 1: What an API Is and Why We Test It Directly 🔌

::: info 🧠 Perspective
In Session 7 we tested the application's "shop window", the graphical interface. Towards the end we opened the *Network* tab in DevTools and noticed that, behind every click, the browser holds discreet conversations with the server. Today we step into those conversations. They take place through an **API**, and a tester who knows how to listen to them and trigger them directly can find defects earlier, faster and more precisely than through the interface. This is where we go one floor down in the testing pyramid from Session 2.
:::

### 1.1 A definition everyone can understand

**API** stands for *Application Programming Interface*. If the graphical interface is how a **human** talks to an application, the API is how **one application talks to another**.

An API defines a **contract**:

- **What you can ask for** (for example "the list of books", "the details of order 42", "create a new order").
- **How you must phrase the request** (address, method, parameters, data format, authentication).
- **What you will get back** (response structure, status codes, error messages).

When you open your banking app on your phone, the app does not contain your account balance. It sends a request through an API to the bank's servers, receives a response with the data and displays it nicely on the screen. The same bank probably has a website, a tablet app and a payment service for shops. Behind the scenes, they all use **the same APIs**.

![Fig. 1 — The API as the common layer between interfaces and backend](/images/sessions/masterclass-qa-manual/qa_s8_en/fig01_api_layers.png)
<span class="image-caption">**Fig. 1** — The API as the common layer between interfaces and backend:</span>

- **Top**: several "faces" of the same product: the website, the mobile app and partner integrations.
- **Middle**: the API layer, the only entry gate to logic and data.
- **Bottom**: the business services and the database, which we will test directly in Module 4 (SQL).
- **For the tester**: a defect in the API affects **every** interface at once. A good API-level test protects the website, the app and the partners at the same time.

::: tip 💡 QualiAdept Analogy: "The waiter in the restaurant"
In a restaurant, you (the customer) do not walk into the kitchen to cook for yourself. You look at the **menu**, which tells you what you can order and how, then you give your order to the **waiter**. The waiter takes it to the **kitchen**, and the kitchen prepares the food. Then the waiter brings you the plate or, if a dish has run out, comes back with a message: "Sorry, we are out of salmon."

- **The customer** is the application making the request (the browser, the mobile app, Postman).
- **The menu** is the **API documentation**.
- **The waiter** is the **API**.
- **The kitchen** is the **server** with the business logic and the database.
- **The plate** is the **response**, and "we are out of salmon" is an **error code**.

The API tester is a demanding customer. They order exactly what is on the menu and check that they get exactly what was promised. Then they order things that are **not** on the menu and check that the waiter refuses politely, instead of panicking or bringing something else.
:::

---

![Photo 1 — A waiter in a Paris café](/images/sessions/masterclass-qa-manual/photos/qa_s8_waiter.jpg)
<span class="image-caption">**Photo 1** — A waiter in a Paris café. In the QualiAdept analogy, the waiter is the API: he takes the customer's order, carries it to the kitchen and brings back exactly what was requested, or a clear message when something is not available. Source: Florian Plag, Wikimedia Commons, licence CC BY 2.0.</span>

### 1.2 Why we test at API level and not only through the interface

| Criterion | Testing through the GUI | Testing through the API |
|---|---|---|
| **Speed** | Seconds or minutes per test (page loads, animations) | Milliseconds per request |
| **Stability** | Fragile when the design changes | Stable as long as the contract does not change |
| **Moment in the development cycle** | Only after the interface is ready | As soon as the endpoint exists, often before the interface |
| **Coverage of negative cases** | Limited by what the interface allows (fields validated in the browser) | Complete: you can send any data, including invalid data |
| **Precision of the diagnosis** | "Saving doesn't work" | "POST /orders returns 500 when `customerName` has more than 255 characters" |
| **What it CANNOT check** | — | Visual appearance, user experience |

A very important argument is that of **bypassed validations**. The browser interface may prevent you from entering a negative age in a form, but an attacker (or another client of the API) can send the request straight to the server without going through the form. If the server does not validate the data as well, you have found a serious defect, possibly a security one. This type of defect **cannot be found through the GUI**, because the interface "hides" the problem.

::: warning 🕵️ The Tester's Eye: browser validation is not validation
In OrangeHRM, the "Employee Id" field accepts at most 10 characters in the interface. Open DevTools, the *Network* tab, add an employee and look at the `POST` request sent to the API (a URL containing `/api/v2/pim/employees`). There you have exactly what the browser sent. The tester's question is: **what would happen if the same request contained a 500-character id?** The interface will not let you type it, but a tool like Postman will. If the server answers with a clear validation error (for example a code from the 4xx family), everything is fine. If it answers with 500 or, worse, saves the truncated data without saying so, you have found a defect that no GUI test would have found.
:::

---

### 1.3 API types you will meet

![Fig. 2 — The most common API styles](/images/sessions/masterclass-qa-manual/qa_s8_en/fig02_api_types.png)
<span class="image-caption">**Fig. 2** — The most common API styles:</span>

- **REST**: the most widespread style for web applications. It uses URLs for resources, HTTP methods for actions and usually JSON for data. This is the style we learn in this module.
- **SOAP**: an older, more formal protocol based on XML and a strict contract (WSDL). It is still common in banking, insurance and government systems.
- **GraphQL**: the client sends a query and asks for exactly the fields it needs, usually through a single endpoint. It is popular in applications with complex interfaces.
- **gRPC**: very fast binary communication between internal services (microservices), based on Protocol Buffers contracts.

> 💡 **Did you know?** Postman, the tool we use in this module, started in 2012 as a small Chrome extension created by an Indian engineer, Abhinav Asthana, who wanted a simpler way to test the APIs he was working on. Today it is used by tens of millions of developers and testers and supports REST, SOAP, GraphQL, gRPC and WebSocket.

### 1.4 What "API testing" means, concretely

API testing checks four big things:

1. **Functionality**: does the endpoint do what the documentation promises? Does the list of books contain only fiction when we filter with `type=fiction`?
2. **Validation and error handling**: is invalid data rejected with a correct code and message, rather than with a server error?
3. **Basic security**: do protected endpoints reject requests without authentication? Can one user see another user's orders?
4. **Basic performance**: are response times reasonable (for example under 500 ms for a simple list)?

The contract (the documentation) is the **source of truth**, just like the Figma mock-up in GUI testing. Without documentation, API testing turns into guesswork. With documentation, it becomes a systematic check of promises.

::: info 🧪 Reflection Exercise
Think of an application you use every day, for example a food delivery app. List at least five "questions" the phone app has to ask the server through the API, from opening the app to placing the order. For each question, imagine a possible error response ("the restaurant is closed", "the address is outside the delivery area"). Congratulations: you have just sketched the first negative test cases for an API.
:::

---

## Chapter 2: The Client–Server Model and the HTTP Protocol 🌐

::: info 🧠 Perspective
In the IT Masterclass (Session 7) we followed the path of a data packet through the network, from the cable up to the TCP/IP protocol. Now we look at the same path from the level at which the API tester works: **HTTP**, the "language" in which browsers, applications and servers phrase their requests and responses. We no longer care how the bits travel over optical fibre, but what the messages say.
:::

### 2.1 The client and the server

The **client–server** model divides the roles clearly:

- **The client** starts the conversation: the browser, the mobile app, Postman or another server.
- **The server** listens, processes the request and sends a response.

The conversation always has the same shape: **one request → one response**. In classic HTTP, the server never "calls" the client on its own initiative. It answers only when asked.

![Fig. 3 — The HTTP request–response cycle](/images/sessions/masterclass-qa-manual/qa_s8_en/fig03_request_response.png)
<span class="image-caption">**Fig. 3** — The HTTP request–response cycle:</span>

- **1. Name resolution (DNS)**: `simple-books-api.click` is translated into an IP address.
- **2. Secure connection (TCP + TLS)**: the client and the server set up an encrypted channel (HTTPS).
- **3. The request**: the client sends the method, the address, the headers and possibly a body.
- **4. Processing**: the server validates the request, applies the business logic and reads from or writes to the database.
- **5. The response**: the server sends the status code, the headers and the body (usually JSON).
- **For the tester**: Postman shows you the **total duration** at the end and, on request, its breakdown into these stages. This tells you whether slowness comes from the network or from the server.

![Photo 2 — Tim Berners-Lee, who created the first versions of HTTP, HTML and the URL at CERN between 1989 and 1991, the three foundations of the Web](/images/sessions/masterclass-qa-manual/photos/qa_s8_tbl.jpg)
<span class="image-caption">**Photo 2** — Tim Berners-Lee, who created the first versions of HTTP, HTML and the URL at CERN between 1989 and 1991, the three foundations of the Web. Every request you send from Postman essentially uses his ideas. Source: Internet Archive, Wikimedia Commons, public domain.</span>

### 2.2 HTTP is "stateless"

An essential property of HTTP is that every request is **independent**. The server does not, by itself, remember who you were in the previous request. If you logged in a second ago, the next request must prove again who you are, usually with a **token** sent in a header (`Authorization: Bearer ...`) or with a session **cookie**.

The consequences for the tester are practical:

- In Postman, after you obtain a token, you must attach it to **every request** that requires authentication (we will automate this in Session 9).
- A good test checks what happens with a **missing**, **wrong** or **expired** token.
- Because every request is independent, API tests can run in any order. The exception is the ones we deliberately link into a flow (*chaining*).

::: tip 💡 QualiAdept Analogy: "The counter with a goldfish memory"
Imagine a bank counter where the clerk completely forgets each customer as soon as they leave. Every time you come back, even after ten seconds, you have to show your ID card again. It seems inconvenient, but it has a huge advantage: any of the 50 clerks can serve you, because you do not depend on the memory of a single one. This is how modern servers scale. The ticket you show every time is the **token**.
:::

---

![Photo 3 — A network switch in a communications cabinet](/images/sessions/masterclass-qa-manual/photos/qa_s8_switch.jpg)
<span class="image-caption">**Photo 3** — A network switch in a communications cabinet. Every HTTP request passes through dozens of such devices on its way to the server. For the API tester, all this infrastructure boils down to a single number: the request duration. Source: J.smith, Wikimedia Commons, licence CC BY-SA 2.5.</span>

### 2.3 HTTP and HTTPS

**HTTPS** is HTTP carried over an encrypted channel with **TLS**. Two things matter for the tester:

- Any API that handles personal data or authentication **must** use HTTPS. An endpoint that also works over plain `http://`, with no redirect to `https://`, is a security issue to report.
- Expired or invalid certificates cause connection errors. Postman has an option to disable SSL certificate verification. It is useful in test environments with self-signed certificates, but it **must not be used** to "get past" a real problem in production.

![Photo 4 — The CERN data centre, where the Web was born](/images/sessions/masterclass-qa-manual/photos/qa_s8_cern_dc.jpg)
<span class="image-caption">**Photo 4** — The CERN data centre, where the Web was born. Today's servers answer billions of HTTP requests a day, following the same basic rules defined more than three decades ago. Source: Hugovanmeijeren, Wikimedia Commons, licence CC BY-SA 3.0.</span>

### 2.4 HTTP versions in brief

| Version | Year | What it brings | What it means for the tester |
|---|---|---|---|
| HTTP/0.9 and 1.0 | 1991–1996 | One request per connection, basic headers | History only |
| HTTP/1.1 | 1997–1999 | Persistent connections, the `Host` header, chunked transfer | The text format you see in Postman and in books |
| HTTP/2 | 2015 | Binary multiplexing, header compression | Same "language" (methods, codes, headers), faster transport |
| HTTP/3 | 2022 | Runs over QUIC (UDP), faster connections on mobile networks | Transparent for functional tests |

The good news: the **semantics** of HTTP (methods, status codes, headers) have stayed the same, and the current reference specification for them is **RFC 9110** (2022). What you learn today is valid whatever version the server uses.

::: info 🧪 Reflection Exercise
Open DevTools on `https://simple-books-api.click/books`, directly in the browser, and watch the *Network* tab. Click the request and find: the method used, the status code, the `content-type` header of the response and the total duration. Then open the request's *Timing* tab. How long did the connection take, and how long did you wait for the server's response (*Waiting for server response*)? Write down the values. You will compare them with the ones in Postman in Chapter 6.
:::

---


<InteractiveChallenge id="qa-s8-1" />

## Chapter 3: Anatomy of a Request – URL, Method, Headers and Body ✉️

::: info 🧠 Perspective
In Session 7 we took a web page apart into HTML, CSS and JavaScript. Now we take an HTTP request apart into its four components. Each component is a place where defects can appear and, therefore, a place where the tester must look. Think of a letter: the envelope has an address (the URL), a type of service (the method), stamps and delivery instructions (the headers) and the actual content (the body).
:::

![Fig. 4 — The four components of an HTTP request](/images/sessions/masterclass-qa-manual/qa_s8_en/fig04_request_anatomy.png)
<span class="image-caption">**Fig. 4** — The four components of an HTTP request:</span>

- **Start line**: the method (`POST`), the path (`/orders`) and the protocol version.
- **Headers**: `Name: value` pairs with metadata about the request (content type, authentication, language).
- **Blank line**: separates the headers from the body. It is mandatory.
- **Body**: the data sent, here a JSON object with `bookId` and `customerName`. `GET` requests usually have no body.

### 3.1 The URL – the address of the resource

A URL (*Uniform Resource Locator*) has several parts, each with its own role:

![Fig. 5 — Anatomy of an API URL](/images/sessions/masterclass-qa-manual/qa_s8_en/fig05_url_anatomy.png)
<span class="image-caption">**Fig. 5** — Anatomy of an API URL:</span>

- **Scheme** (`https://`): the protocol used.
- **Host** (`simple-books-api.click`): the server. Together with the scheme it forms the **base URL**, which we will put into a variable in Session 9.
- **Path** (`/books/1`): the resource requested. The `1` part is a **path parameter**, the identifier of one specific resource.
- **Query parameters** (`?type=fiction&limit=5`): filters and options, as `key=value` pairs separated by `&`.
- **Fragment** (`#section`): used only by the browser. It is never sent to the server.

| Parameter type | Example | Used for | Test ideas |
|---|---|---|---|
| Path parameter | `/books/1`, `/orders/PF6Mfl...` | Identifying a resource | Non-existent id, negative id, text id, very large id |
| Query parameter | `?type=fiction&limit=5` | Filtering, sorting, paging | Missing value, invalid value, boundaries (0, 1, 20, 21), unknown parameter |

::: warning 🕵️ The Tester's Eye: black-box techniques fit parameters perfectly
The Simple Books API documentation says that the `limit` parameter accepts values between 1 and 20. This is exactly the situation from Session 5. Apply **Boundary Value Analysis**: test 0, 1, 2, 19, 20 and 21. Then apply **Equivalence Partitioning**: a valid value (10), a text value (`abc`), a decimal value (`5.5`), a negative value (`-1`) and the parameter sent with no value (`limit=`). The `type` parameter has two valid classes (`fiction`, `non-fiction`) and an infinity of invalid ones (`poetry`, `FICTION`, empty). You already have ten well-founded test cases for a single endpoint.
:::

---

### 3.2 HTTP methods – the verb of the request

The method tells the server **what you want to do** with the resource:

![Fig. 6 — HTTP methods and CRUD operations](/images/sessions/masterclass-qa-manual/qa_s8_en/fig06_http_methods.png)
<span class="image-caption">**Fig. 6** — HTTP methods and CRUD operations:</span>

- **GET – Read**: reads a resource or a list. It must not change anything on the server.
- **POST – Create**: creates a new resource (an order, an API client).
- **PUT – Replace**: replaces an existing resource completely.
- **PATCH – Update**: changes a resource partially (only the fields sent).
- **DELETE – Delete**: deletes a resource.
- **Safe**: does not change the server's state (GET, HEAD, OPTIONS).
- **Idempotent**: if you repeat the request several times, the final effect on the server is the same as after the first request (GET, PUT, DELETE). POST is not idempotent: two identical POSTs usually create two orders.

| Method | Has a body? | Safe | Idempotent | Typical success code |
|---|---|---|---|---|
| GET | No (as a rule) | Yes | Yes | 200 OK |
| POST | Yes | No | No | 201 Created |
| PUT | Yes | No | Yes | 200 OK or 204 No Content |
| PATCH | Yes | No | Not necessarily | 200 OK or 204 No Content |
| DELETE | Usually not | No | Yes | 204 No Content or 200 OK |
| HEAD | No | Yes | Yes | 200 OK (headers only) |
| OPTIONS | No | Yes | Yes | 204 or 200 (allowed methods, CORS) |

> 💡 **Did you know?** Idempotency is not an academic detail. Imagine a payment app on an unstable mobile connection: the user presses "Pay", the request reaches the server, but the response gets lost on the way. The app retries automatically. If the operation is not protected against repetition, the customer pays twice. That is why many payment APIs accept a special header, such as `Idempotency-Key`, that lets the server recognise a repeated request. As a tester, always ask: **what happens if I send the same request twice?**

### 3.3 Headers – the instructions on the envelope

Headers are metadata: not the data itself, but information **about** the request. The most important ones for a tester:

| Header | Example | What it means | Test ideas |
|---|---|---|---|
| `Content-Type` | `application/json` | Format of the body sent | Send JSON with `text/plain`: does the server answer 415 or 400? |
| `Accept` | `application/json` | Desired format of the response | Ask for `application/xml`: what do you get? |
| `Authorization` | `Bearer eyJhbGciOi...` | Proof of identity | Missing, wrong, expired, another user's |
| `User-Agent` | `PostmanRuntime/7.x` | Who is making the request | Usually does not affect the logic |
| `Accept-Language` | `ro-RO` | Preferred language | Are error messages translated? |
| `Cache-Control` | `no-cache` | Caching rules | Is stale data served from the cache? |

The response also has its own headers, just as important: `Content-Type` (is it the announced JSON?), `Content-Length`, `Location` (after a POST, the address of the newly created resource), `Set-Cookie`, security headers (`Strict-Transport-Security`, `X-Content-Type-Options`) and rate-limiting headers such as `Retry-After`.

### 3.4 The body and the JSON format

The body contains the actual data. In modern REST APIs, the dominant format is **JSON** (*JavaScript Object Notation*), a simple text format that is easy to read for both people and programs.

![Fig. 7 — Structure of a JSON document](/images/sessions/masterclass-qa-manual/qa_s8_en/fig07_json_structure.png)
<span class="image-caption">**Fig. 7** — Structure of a JSON document:</span>

- **Object** `{ }`: a collection of `"key": value` pairs, separated by commas. Keys are **always** in double quotes.
- **Array** `[ ]`: an ordered sequence of values, for example a list of books.
- **Value types**: string (`"fiction"`), number (`12.98`), boolean (`true`/`false`), `null`, object or array.
- **Nesting**: objects can contain arrays, and arrays can contain objects, on any number of levels.
- **Common mistakes**: single quotes, a comma after the last element, unquoted keys, comments. All of them make the JSON **invalid**.

Example response for a book's details (the values in the real application may differ):

```json
{
  "id": 1,
  "name": "The Russian",
  "author": "James Patterson and James O. Born",
  "isbn": "1780899475",
  "type": "fiction",
  "price": 12.98,
  "current-stock": 12,
  "available": true
}
```

::: warning 🕵️ The Tester's Eye: the data type is part of the contract
Look carefully at the values in the JSON. `"price": 12.98` is a **number**, but `"price": "12.98"` is a **string**. To a person they are identical. To the mobile app that does calculations with the price, the difference can mean a crash or a wrong basket total. The same goes for `"available": true` (boolean) versus `"available": "true"` (string), and for `"id": 1` versus `"id": "1"`. An API tester checks not only the **values** but also the **types** and the **presence of fields**. A field that suddenly disappears from a response can "break" every client that relied on it, even if the server answers 200 OK.
:::

---

::: info 🧪 Reflection Exercise
Write on paper the complete HTTP request (start line, headers, blank line, body) for placing an order with Simple Books API: the book with id 3, for the customer "Ana Ionescu", with an imaginary access token. Then identify three places in the request where you could deliberately introduce an error, and say which status code you would expect in each case. You will check your answers in Chapter 6.
:::

---

## Chapter 4: The Response and HTTP Status Codes 🚦

::: info 🧠 Perspective
A request without a response is like a letter without an acknowledgement of receipt. In this chapter we learn to "read" the server's response. The first thing every tester looks at is a three-digit number: the **status code**. At a glance it tells you whether the request succeeded, whether the client got something wrong or whether the server had a problem. In Session 7 we already saw codes 200, 404 and 500 in the *Network* tab. Now we give them their full meaning.
:::

### 4.1 Structure of the response

Like the request, an HTTP response has four parts:

1. **The status line**: the protocol version, the status code and a short text (for example `HTTP/1.1 201 Created`).
2. **The response headers**: `Content-Type`, `Content-Length`, `Date`, `Location` and so on.
3. **The blank line**.
4. **The response body**: the requested data or an error message, usually in JSON.

### 4.2 The five families of status codes

![Fig. 8 — Map of HTTP status codes](/images/sessions/masterclass-qa-manual/qa_s8_en/fig08_status_map.png)
<span class="image-caption">**Fig. 8** — Map of HTTP status codes:</span>

- **1xx – Informational**: "received, carry on". Rarely seen in everyday testing.
- **2xx – Success**: the request was received, understood and processed.
- **3xx – Redirection**: the resource is somewhere else, or has not changed since the last request.
- **4xx – Client error**: the request has a problem: invalid data, missing authentication, non-existent resource.
- **5xx – Server error**: the request looked valid, but the server failed to process it.

The codes you will use every day:

| Code | Name | When it appears | Example in Simple Books API |
|---|---|---|---|
| **200** | OK | Successful request, with data in the response | `GET /books` |
| **201** | Created | New resource created | `POST /orders`, `POST /api-clients` |
| **204** | No Content | Success, no body in the response | `PATCH /orders/:id`, `DELETE /orders/:id` |
| **301 / 308** | Moved Permanently / Permanent Redirect | The resource has moved for good | `http://` redirected to `https://` |
| **304** | Not Modified | The resource has not changed (cache) | Repeated requests with `If-None-Match` |
| **400** | Bad Request | Invalid or missing data | `GET /books?limit=21` |
| **401** | Unauthorized | Authentication missing or invalid | `GET /orders` without a token |
| **403** | Forbidden | You are authenticated but have no rights | A regular user calls an admin endpoint |
| **404** | Not Found | The resource does not exist | `GET /books/9999` |
| **405** | Method Not Allowed | The method is not supported on that path | A write method sent to a read-only resource (the exact behaviour depends on the API) |
| **409** | Conflict | Conflict with the current state | `POST /api-clients` with an e-mail already registered |
| **415** | Unsupported Media Type | Body format not accepted | JSON sent with `Content-Type: text/plain` |
| **422** | Unprocessable Content | Correct syntax, but data that breaks the rules | Used by many APIs for business validations |
| **429** | Too Many Requests | You have exceeded the request limit | Running a load test against a public API |
| **500** | Internal Server Error | Unexpected error in the server | A code defect, an unhandled exception |
| **502 / 503 / 504** | Bad Gateway / Service Unavailable / Gateway Timeout | Infrastructure problems, server overloaded or down | An internal service has crashed |

> 💡 **Did you know?** There is even a "joke" status code: **418 I'm a teapot**. It was defined in 1998, in a document published on 1 April about an imaginary protocol for controlling coffee pots. Although it has no practical use, many libraries and servers recognise it, and a 2017 attempt to remove it was dropped after protests from the community.

### 4.3 Who is to blame? 4xx vs. 5xx

The distinction between 4xx and 5xx is fundamental for the tester, because it tells you **how to interpret** the result:

![Fig. 9 — Decision tree: how to interpret an error code](/images/sessions/masterclass-qa-manual/qa_s8_en/fig09_who_guilty.png)
<span class="image-caption">**Fig. 9** — Decision tree: how to interpret an error code:</span>

- **You deliberately sent invalid data and got a 4xx**: **correct** behaviour. Still check that the error message is clear and correct.
- **You sent valid data and got a 4xx**: a possible **defect** in validation or in the documentation. Either the server rejects correct data, or the documentation is wrong.
- **You got a 5xx, whatever the data**: almost always a **defect**. A well-built server never "crashes" because of the data it receives. It rejects it politely, with a 4xx.
- **You sent invalid data and got a 2xx**: **severe defect**. The server accepted something it should have refused.

::: warning 🕵️ The Tester's Eye: the API tester's golden rule
**A 500 is always a defect until proven otherwise.** If you send broken JSON, with a missing brace, the server should answer with 400 Bad Request and a message such as "Invalid JSON body". If it answers with 500 Internal Server Error, it means nobody handled this case and, very probably, the error reached the server logs as an unexpected exception. In some cases, the 500 error message even reveals internal details (file paths, library versions, fragments of SQL queries). That is a security issue worth reporting separately.
:::

---

### 4.4 What we check in a response – beyond the status code

A 200 code does not guarantee that the response is correct. Think of it as an envelope that arrived on time: you still do not know what is inside. The complete list of checks:

![Fig. 10 — The six levels of checking an API response](/images/sessions/masterclass-qa-manual/qa_s8_en/fig10_response_checks.png)
<span class="image-caption">**Fig. 10** — The six levels of checking an API response:</span>

- **1. Status code**: is it exactly the expected one (201, not 200, after a POST)?
- **2. Response time**: is it within the accepted limit?
- **3. Headers**: is `Content-Type` `application/json`? Are the security headers present?
- **4. Body structure (schema)**: are all the fields there, with the correct types?
- **5. Values**: is the data correct from a business point of view (does book 1 have the expected name, does the `type=fiction` filter return only fiction)?
- **6. Side effects**: after a POST, does the resource really exist? After a DELETE, has it really disappeared? In Module 4 we will use SQL here as well.

| Level | Example of a defect that passes the previous levels |
|---|---|
| Time | The response is correct, but takes 9 seconds |
| Headers | The JSON response comes with `Content-Type: text/html`, and the mobile app cannot interpret it |
| Schema | The `price` field comes as a string ("12.98") instead of a number |
| Values | `GET /books?type=fiction` also returns a `non-fiction` book |
| Side effects | `DELETE /orders/:id` returns 204, but the order still appears in `GET /orders` |

::: tip 💡 QualiAdept Analogy: "The courier parcel"
When you receive a parcel, you are not satisfied just because it arrived (code 200). You check whether it arrived on time (response time), whether the label is yours (headers), whether the box has the promised compartments (schema), whether the product in the box is exactly the one ordered, in the right size and colour (values), and whether, after you paid, the order shows as delivered in your account (side effects). An API tester opens every parcel and checks it on all six levels.
:::

---

## Chapter 5: REST and Our Training API – Simple Books API 📚

::: info 🧠 Perspective
We have learned the "grammar" of HTTP: methods, addresses, headers, codes. REST is a **style** of using this grammar, a set of conventions that make APIs predictable. Once you understand the REST conventions, you can guess how a new API works even before reading its documentation, and deviations from the conventions become the first candidates for defects.
:::

### 5.1 REST principles in brief

**REST** (*Representational State Transfer*) was described by computer scientist **Roy Fielding** in his doctoral dissertation in 2000, at the University of California, Irvine. Fielding was also one of the main authors of the HTTP/1.1 specification. The essential principles for the tester:

- **Everything is a resource**, identified by a URL: `/books`, `/books/1`, `/orders/abc123`.
- **HTTP methods express the actions** on resources. The action is not written in the URL: `DELETE /orders/42` is correct, `GET /deleteOrder?id=42` is not.
- **Stateless communication**: each request contains everything needed to process it (including authentication).
- **Representations**: a resource can be transferred in different formats (JSON, XML). In practice, almost always JSON.
- **A uniform, predictable interface**: the same rules for all resources.

![Photo 5 — Roy Fielding at the OSCON conference](/images/sessions/masterclass-qa-manual/photos/qa_s8_fielding.jpg)
<span class="image-caption">**Photo 5** — Roy Fielding at the OSCON conference. In his 2000 doctoral dissertation, Fielding described the REST architectural style on which most web APIs are based today, including Simple Books API. Source: Phil Whitehouse, Wikimedia Commons, licence CC BY 2.0.</span>

![Fig. 11 — REST resources and CRUD operations](/images/sessions/masterclass-qa-manual/qa_s8_en/fig11_rest_resources.png)
<span class="image-caption">**Fig. 11** — REST resources and CRUD operations:</span>

- **The collection** (`/orders`): `GET` for the list, `POST` to create a new item.
- **The item** (`/orders/{orderId}`): `GET` for the details, `PUT`/`PATCH` to change it, `DELETE` to delete it.
- **Naming conventions**: plural nouns, lower case, no verbs in the path.
- **For the tester**: when a new API follows the pattern, you can quickly design the full test matrix (each method × each resource × positive and negative cases).

### 5.2 Simple Books API – a map of the training ground

Throughout Module 3 we will use **Simple Books API**, a public API created specifically for learning testing with Postman. It simulates a small library: you can browse the books, register as an "API client" and place, change and delete orders.

- **Base URL**: `https://simple-books-api.click`
- **Documentation**: publicly available, including in the Postman course materials on GitHub.

![Fig. 12 — Simple Books API endpoint map](/images/sessions/masterclass-qa-manual/qa_s8_en/fig12_simple_books_map.png)
<span class="image-caption">**Fig. 12** — Simple Books API endpoint map:</span>

- **The public area** (no authentication): the API status and the book catalogue.
- **Registration**: `POST /api-clients` returns an **access token**, valid for 7 days according to the documentation.
- **The protected area** (the lock): every order operation requires the header `Authorization: Bearer <token>`.
- **The complete flow**: registration → list books → order → check → update → delete. We will automate it in Session 9.

| Method | Endpoint | Authentication | Description | Success response |
|---|---|---|---|---|
| GET | `/status` | No | API status | 200, `{"status": "OK"}` |
| GET | `/books` | No | List of books; optional `type` (fiction / non-fiction) and `limit` (1–20) | 200, list of books |
| GET | `/books/:bookId` | No | Details of a book | 200, book object |
| POST | `/api-clients` | No | Register an API client (`clientName`, `clientEmail`) | 201, `accessToken` |
| POST | `/orders` | Yes | Submit an order (`bookId`, `customerName`) | 201, `orderId` |
| GET | `/orders` | Yes | All of the client's orders | 200, list of orders |
| GET | `/orders/:orderId` | Yes | Details of an order | 200, order object |
| PATCH | `/orders/:orderId` | Yes | Change `customerName` | 204, no body |
| DELETE | `/orders/:orderId` | Yes | Delete an order | 204, no body |

> 💡 **Did you know?** Because it is a public training API, Simple Books API is used by many learners at the same time. If you get `409 Conflict` when registering, it means the name–e-mail pair is already taken. Use a unique e-mail, for example with the date and time in it (`ana.20261127.1030@example.com`). In Session 9 we will generate unique e-mails automatically with dynamic variables.

![Photo 6 — A modern data centre seen from above (Google, Council Bluffs, Iowa)](/images/sessions/masterclass-qa-manual/photos/qa_s8_google_dc.jpg)
<span class="image-caption">**Photo 6** — A modern data centre seen from above (Google, Council Bluffs, Iowa). Public APIs run on infrastructures like this, where any one of thousands of servers may process each request. This is another reason why HTTP is "stateless". Source: Chad Davis, Wikimedia Commons, licence CC BY 2.0.</span>

### 5.3 The test matrix for Simple Books API

Based on the documentation and the techniques from Session 5, we can build a test matrix before even opening Postman:

| ID | Endpoint | Scenario | Technique | Expected result |
|---|---|---|---|---|
| API-BOOKS-01 | GET `/books` | No parameters | Positive | 200, non-empty list, each book has `id`, `name`, `type`, `available` |
| API-BOOKS-02 | GET `/books?type=fiction` | Valid filter | EP | 200, every book has `type = "fiction"` |
| API-BOOKS-03 | GET `/books?type=poetry` | Invalid filter | EP | 400, error message about the allowed values |
| API-BOOKS-04 | GET `/books?limit=1` | Minimum limit | BVA | 200, exactly 1 book |
| API-BOOKS-05 | GET `/books?limit=20` | Maximum limit | BVA | 200, at most 20 books |
| API-BOOKS-06 | GET `/books?limit=21` | Above the limit | BVA | 400, message that the value cannot exceed 20 |
| API-BOOKS-07 | GET `/books?limit=0` | Below the limit | BVA | 400 |
| API-BOOKS-08 | GET `/books/1` | Existing book | Positive | 200, `id = 1`, all fields present |
| API-BOOKS-09 | GET `/books/9999` | Non-existent book | Negative | 404, message "No book with id 9999" or equivalent |
| API-AUTH-01 | POST `/api-clients` | Valid data, new e-mail | Positive | 201, non-empty `accessToken` |
| API-AUTH-02 | POST `/api-clients` | Same e-mail a second time | Negative | 409, "API client already registered" |
| API-ORD-01 | POST `/orders` | No token | Security | 401 |
| API-ORD-02 | POST `/orders` | Valid token, available book | Positive | 201, non-empty `orderId` |
| API-ORD-03 | POST `/orders` | Unavailable book (`available: false`) | Negative | 4xx error with a clear message |
| API-ORD-04 | POST `/orders` | No `customerName` | EP | 400 |

::: info 🧪 Reflection Exercise
Extend the matrix above with at least five new cases for the endpoints `GET /orders/:orderId`, `PATCH /orders/:orderId` and `DELETE /orders/:orderId`. Think about: another client's order, an already deleted order, an invented id, an empty `customerName`, a 1,000-character `customerName` and deleting the same order twice (idempotency). For each case, write down the status code you expect and why.
:::

---


<InteractiveChallenge id="qa-s8-2" />

## Chapter 6: First Steps in Postman 🚀

::: info 🧠 Perspective
So far we have done theory and tested "with pencil and paper". It is time to open the tool we will work with over the next three sessions. Postman is to the API tester what DevTools is to the GUI tester: a laboratory where you build requests, send them, inspect responses and, from Session 9 onwards, write automated checks. Everything we build in Postman today will be run from the command line in Session 10, with Newman.
:::

### 6.1 Installation and the first workspace

1. Download the Postman desktop app from the official site (`postman.com/downloads`), for Windows, macOS or Linux.
2. Create a free account or sign in. The account lets you sync collections between computers and work as a team.
3. Create a new **workspace**, for example "QualiAdept – API Testing". A workspace groups collections, environments and request history.
4. Create a new **collection**, "Simple Books API". A collection is a folder of saved requests, organised into sub-folders.

> 💡 **Did you know?** There is also a web version of Postman that runs in the browser. For public APIs it works directly. For APIs running locally on your computer (for example `localhost:3000`), the web version needs a small bridge application called the *Postman Agent*. For this course we recommend the desktop app.

### 6.2 The Postman interface, area by area

![Fig. 13 — Main areas of the Postman interface](/images/sessions/masterclass-qa-manual/qa_s8_en/fig13_postman_ui.png)
<span class="image-caption">**Fig. 13** — Main areas of the Postman interface:</span>

- **1. Sidebar**: collections, environments, history.
- **2. Request bar**: the method (drop-down), the URL and the **Send** button.
- **3. Request tabs**: *Params* (query parameters, as a table), *Authorization*, *Headers*, *Body*, *Scripts* (pre-request and post-response) and *Settings*.
- **4. Response area**: the body (Pretty, Raw, Preview), the headers, the cookies and the test results.
- **5. Response status bar**: the status code, the duration (ms) and the size (B/KB). These are the first three things you look at after every Send.
- **6. Environment selector**: you choose the active set of variables (Local, Test, Staging). We use it heavily in Session 9.

### 6.3 The first request: is the API alive?

The first test, in any project, is a smoke test: does the server answer?

1. In the collection, add a new request called "Status".
2. Method: **GET**. URL: `https://simple-books-api.click/status`.
3. Press **Send**.

The expected response is `200 OK`, with a body like:

```json
{
  "status": "OK"
}
```

Look at the status bar: the duration should be in the tens or hundreds of milliseconds. If it is several seconds, note it down. The first response may be slower if the server is "waking up" after a period of inactivity (*cold start*). Repeat the request and compare.

### 6.4 Query parameters and path parameters

**The list of books, filtered.** Create the request "List books":

- Method **GET**, URL `https://simple-books-api.click/books`.
- In the **Params** tab add `type` = `fiction` and `limit` = `5`. Notice how Postman updates the URL automatically: `/books?type=fiction&limit=5`.
- Press **Send** and check manually: are there at most 5 books? Do they all have `"type": "fiction"`?

You can temporarily disable a parameter by unticking it, without deleting it. This is very useful for negative tests: you keep `limit=21` in the table and enable it only when you need it.

**The details of a book.** Create the request "Get single book":

- URL `https://simple-books-api.click/books/:bookId`. Postman recognises the `:bookId` syntax as a **path parameter** and shows it in the Params tab, in the *Path Variables* section.
- Set `bookId` = `1` and send the request. Then try `9999`, `0`, `-1` and `abc`. Note the status code and the message for each.

::: warning 🕵️ The Tester's Eye: read error messages as if they were requirements
When you send `limit=21`, Simple Books API answers with `400 Bad Request` and a message explaining that the value cannot be greater than 20. Check three things in any error message: **is it correct** (does it describe the real problem)? **Is it useful** (does it tell the user what to do)? **Is it safe** (does it avoid revealing internal details such as table names, server paths or the stack trace)? A "Something went wrong" message for a validation error is a quality defect, even if the status code is correct.
:::

---

### 6.5 Registering and obtaining the token

For the order operations we need a token.

1. Create the request "Register API client", method **POST**, URL `https://simple-books-api.click/api-clients`.
2. In the **Body** tab choose **raw** and the **JSON** format. Postman automatically adds the header `Content-Type: application/json`.
3. Write the body, with a unique e-mail:

```json
{
  "clientName": "Ana Ionescu QA",
  "clientEmail": "ana.ionescu.qa.20261127@example.com"
}
```

4. Press **Send**. The expected response is `201 Created`, with a body like:

```json
{
  "accessToken": "a1b2c3d4e5f6..."
}
```

5. Copy the token value. Then send the same request a second time. You should get `409 Conflict`, with the message that the client is already registered. Congratulations: you have just executed your first negative test case against a real API.

### 6.6 The first order: an authenticated request

1. Create the request "Submit order", method **POST**, URL `https://simple-books-api.click/orders`.
2. In the **Authorization** tab choose the **Bearer Token** type and paste the token. Postman will automatically send the header `Authorization: Bearer <token>`.
3. Body (raw, JSON):

```json
{
  "bookId": 1,
  "customerName": "Maria Popescu"
}
```

4. Press **Send**. The expected response is `201 Created`:

```json
{
  "created": true,
  "orderId": "PF6MflPDcuhWobZcgmJy5"
}
```

5. Now test **negatively**: switch authentication off (*No Auth*) and send again. You should get `401` and a message about the missing `Authorization` header. Then try a non-existent `bookId` and an unavailable book. What codes and messages do you get?

> 💡 **Did you know?** The access token is, in practice, a temporary password. Do not paste it into screenshots, Jira tickets or chat messages. In Session 9 we will store it in an environment variable of type *secret*, and in Session 10 we will pass it to the CI pipeline through a secrets mechanism, without it ever appearing in the code.

### 6.7 From a saved request to a documented test case

Every request in the collection can become a reusable test case. At this stage the checks are still **manual**: you look at the response and compare it with the expected result. An API test case documented in Zephyr Scale or TestRail looks like this:

| Field | Content |
|---|---|
| **ID** | API-ORD-01 |
| **Title** | POST /orders without an access token is rejected with 401 |
| **Preconditions** | API available (`GET /status` returns 200) |
| **Test data** | Body: `{"bookId": 1, "customerName": "Test"}`; no Authorization header |
| **Steps** | 1. Send the POST `/orders` request with the body above, without authentication. |
| **Expected result** | Code 401; JSON body with an `error` field explaining the missing authentication; no order is created |
| **Additional check** | With a valid token, `GET /orders` contains no new order for "Test" |
| **Priority** | High (security) |

Notice the last check: we are not satisfied with the 401 code. We also check the **side effect**, the fact that no order was created. This is level 6 in Fig. 10.

::: info 🧪 Reflection Exercise
In Postman, in the "Simple Books API" collection, build one request for each of the 15 cases in the matrix from 5.3. Organise them into three folders: **Books**, **Auth** and **Orders**. Execute them manually, one by one, and record the actual result for each (code, message, duration). Mark in red any difference from the expected result. Discuss the differences with a colleague: is it a defect in the API, a mistake in the documentation or a wrong expectation on your part? In Session 9 we will turn all these manual checks into automated tests.
:::

---

## Bonus Chapter: When APIs Said Too Much – Three Real Incidents 📜

::: info 🧠 Perspective
In Chapter 1 we said that an API is an entry gate to data. The stories below show what happens when the gate is left open: millions of personal records exposed not by sophisticated attacks but by ordinary HTTP requests, the kind any learner could send from Postman at the end of this session. All three could have been discovered by a tester asking the simple question: **"what happens if I send the request without a token, or with someone else's id?"**
:::

### B.1 Optus – an endpoint without authentication (Australia, September 2022)

Optus, Australia's second-largest telecommunications operator, announced in September 2022 that the data of about **9.8 million** current and former customers had been accessed by an attacker. It included names, dates of birth, addresses, phone numbers and, for about 2.1 million people, identity document numbers.

According to public investigations and the court action later brought by the Australian communications regulator, the attacker used a **publicly exposed API that did not require authentication**. The access control had reportedly been disabled accidentally by a coding error that went undetected for years. In addition, customer identifiers were **easy to guess** (sequential), so the attacker could walk through the records one after another.

**The lesson for the tester**: test API-ORD-01 from this session ("a request without a token is rejected with 401") must be applied to **every** endpoint that returns personal data, not just to the "important" ones. And predictable identifiers (1, 2, 3…) are a signal for an extra test: can I access the resource with the next id?

### B.2 Peloton – private profiles available through the API (2021)

Peloton, the American maker of internet-connected exercise bikes, had several million users in 2021. A security researcher at the firm Pen Test Partners discovered that the API used by Peloton's apps answered **unauthenticated** requests with account data: age, gender, city, weight, workout statistics and, in some cases, birthday. This happened **even for users who had set their profile to private** in the app.

The researcher reported the problem in January 2021. According to published reports, a first fix was only partial: the company required authentication, but any authenticated user could still see other users' data. The problem was fully solved only after it became public, in May 2021.

**The lesson for the tester**: a "private profile" setting in the interface means nothing if the API does not enforce it. Test **authorisation**, not just authentication. Create two test users, A and B, and check whether A can read, change or delete B's resources. This category of defects, called *Broken Object Level Authorization* in security jargon, has been at the top of the OWASP ranking of API security risks for years.

### B.3 USPS "Informed Visibility" – 60 million accounts in plain sight (November 2018)

In November 2018, security journalist Brian Krebs revealed a serious problem on the website of the United States Postal Service (USPS). An API used by the "Informed Visibility" service, intended for businesses to track mail, allowed **any logged-in user** on usps.com to query the data of **other users**: e-mail addresses, usernames, postal addresses, phone numbers and other details. The data of about **60 million** accounts was exposed.

The API even accepted **wildcard searches**, which could return whole lists of records from a single request. According to the reports, a researcher had flagged the problem about a year earlier, without it being fixed.

**The lesson for the tester**: search and filter parameters are input data too and must be tested with the techniques from Session 5. What happens with an empty filter, with `*`, with `%` or with a very general value? Do you get only your own data, or everyone's? And a defect that is reported and ignored remains a risk. Following defects through to closure (Session 4) is as important as finding them.

> 💡 **Did you know?** In the next session we turn the manual checks into **automated tests written in JavaScript**, directly in Postman. We will chain the requests together so that the token obtained at registration is used automatically by the next order. We will also test the security scenarios from this Bonus Chapter: without a token, with a wrong token and with another client's resources.


<InteractiveChallenge id="qa-s8-3" />
