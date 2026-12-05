# Session 9: Advanced Testing in Postman

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/masterclass-qa-manual/session-9-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
</div>

---

## Chapter 1: The Complete CRUD Cycle – POST, GET, PATCH, PUT and DELETE 🔄

::: info 🧠 Perspective
In Session 8 we learned the "grammar" of HTTP and sent our first requests to Simple Books API, checking the responses with the naked eye. We obtained a token, placed an order and saw codes such as 201, 401 and 409. Now we take three big steps forward: we go through the **whole life cycle** of a resource, we turn the manual checks into **automated tests written in JavaScript**, and we link the requests into a **flow** that runs by itself. By the end of the session, your collection will be ready to run from the command line with Newman, in Session 10.
:::

### 1.1 The life of an order, from birth to deletion

A REST resource has a predictable life cycle. For an order in Simple Books API it looks like this:

![Fig. 1 — The life cycle of an order and the check at each step](/images/sessions/masterclass-qa-manual/qa_s9_en/fig01_crud_lifecycle.png)
<span class="image-caption">**Fig. 1** — The life cycle of an order and the check at each step:</span>

- **Create (POST /orders)**: the order is born. We check `201`, `created: true` and a non-empty `orderId`.
- **Read (GET /orders/:orderId)**: the order exists and has exactly the data sent (`bookId`, `customerName`).
- **Update (PATCH /orders/:orderId)**: we change the customer's name. We check `204`, then read again to confirm the change.
- **Delete (DELETE /orders/:orderId)**: the order is deleted. We check `204`.
- **The "post-mortem" check (GET after DELETE)**: the same GET request must now return `404`. Only now do we know for sure that the deletion worked.

The last step is what separates a beginner tester from an experienced one. A `204` after DELETE only means that the server **says** it deleted. A `404` on the subsequent read **proves** that the resource is gone. This is level 6 from Session 8, the level of side effects.

### 1.2 PATCH in practice

Simple Books API lets you change the customer name of an order:

```http
PATCH https://simple-books-api.click/orders/{{orderId}}
Authorization: Bearer {{accessToken}}
Content-Type: application/json

{
  "customerName": "Maria Popescu-Ionescu"
}
```

The expected response is `204 No Content`, success with no body. Notice two things:

- **You cannot check the change from the response**, because there is no body. You need a subsequent `GET`.
- Only `customerName` can be changed, according to the documentation. What happens if you also send `bookId`? Is it silently ignored, rejected with 400, or changed even though the documentation says otherwise? Whatever the answer, it must be **consistent with the documentation**.

### 1.3 PUT vs. PATCH – a difference that matters

Simple Books API uses only PATCH for updates, but in real projects you will often meet both methods. The difference matters for testing:

![Fig. 2 — PUT replaces, PATCH modifies](/images/sessions/masterclass-qa-manual/qa_s9_en/fig02_put_vs_patch.png)
<span class="image-caption">**Fig. 2** — PUT replaces, PATCH modifies:</span>

- **Initial state**: an employee with `firstName`, `lastName`, `email` and `department`.
- **PUT with an incomplete body** (only `firstName` and `email`): the resource is **replaced completely**. Fields that were not sent may be erased or reset to default values.
- **PATCH with the same body**: **only** the fields sent are changed. The rest stay untouched.
- **For the tester**: on every PUT endpoint, explicitly test what happens to the omitted fields. It is one of the most frequent sources of accidental data loss.

::: tip 💡 QualiAdept Analogy: "Renovating the flat"
**PUT** is like telling the builder: "Here is the complete plan of the flat. Make it exactly like this." If you forgot to draw the kitchen on the plan, the builder will demolish it, because it is not in the new plan. **PATCH** is like telling them: "Just change the bathroom tiles." The rest of the flat stays untouched. The tester is the person who checks, after every intervention, that the kitchen is still there.
:::

---

### 1.4 DELETE and idempotency

DELETE is, in theory, **idempotent**: if you delete the same order twice, the final state of the server is the same (the order does not exist). The response to the second deletion may differ, though: some APIs return `204` again, others `404`. Both are acceptable **if they are documented and consistent**.

| Step | Request | Expected result (Simple Books API) | What we check |
|---|---|---|---|
| 1 | `DELETE /orders/{{orderId}}` | 204 No Content | The deletion is accepted |
| 2 | `GET /orders/{{orderId}}` | 404 Not Found | The order really is gone |
| 3 | `DELETE /orders/{{orderId}}` (again) | 404 or 204, as documented | Consistent behaviour, not 500 |
| 4 | `GET /orders` | The list does not contain `{{orderId}}` | Side effect on the collection |

::: warning 🕵️ The Tester's Eye: who is allowed to delete?
Create **two** different API clients, A and B, each with its own token. With A's token, place an order. Then try to read, change and delete that order using B's token. The correct answer is `404` (the order "does not exist" for B) or `403` (the order exists, but B has no rights). If B can delete A's order, you have found exactly the type of defect from the Bonus Chapter of Session 8 (*Broken Object Level Authorization*). This is the first security test we automate in this course.
:::

---

::: info 🧪 Reflection Exercise
Draw on paper the life cycle of an **Employee** resource in OrangeHRM (create, read, update, delete) and, for each step, write three checks: one for the status code, one for the content of the response and one for the side effect. Then think about special cases: what happens if you delete an employee who already has approved leave requests? Or if you change an employee's e-mail to an address already used by someone else?
:::

---

## Chapter 2: Variables and Environments 🧩

::: info 🧠 Perspective
In Session 8 we copied the token from a response by hand and pasted it into the Authorization tab. We wrote the same base URL, `https://simple-books-api.click`, in every request. That works for ten requests. For a hundred requests, run against three different environments (Test, Staging, Production), it becomes a nightmare. Variables solve this problem: you write the value once and use it everywhere.
:::

### 2.1 The basic syntax

In Postman, you use a variable by writing its name between **double curly braces**: `{{variableName}}`. It can appear almost anywhere: in the URL, in parameters, in headers, in the body and in the authentication settings.

```http
POST {{baseUrl}}/orders
Authorization: Bearer {{accessToken}}

{
  "bookId": {{bookId}},
  "customerName": "{{customerName}}"
}
```

When you send the request, Postman replaces every `{{...}}` with its current value. If a variable is not defined, the text stays exactly as written and the URL becomes invalid (`{{baseUrl}}/orders`). It is a classic beginner's mistake and easy to spot: the variable appears **red** in the editor.

### 2.2 The five variable levels (scopes)

Postman has several "levels" at which you can define a variable, from the broadest to the narrowest:

![Fig. 3 — Variable scopes in Postman and their order of priority](/images/sessions/masterclass-qa-manual/qa_s9_en/fig03_variable_scopes.png)
<span class="image-caption">**Fig. 3** — Variable scopes in Postman and their order of priority:</span>

- **Global**: available across the whole workspace. Useful for quick test values, but easy to misuse.
- **Collection**: belong to a collection and travel with it when exported. The right place for values common to all environments.
- **Environment**: belong to an environment (Test, Staging, Production). Switch the environment and all the values change at once.
- **Data**: come from a CSV or JSON file used when running the collection (we will use this level in Session 10).
- **Local**: created from scripts with `pm.variables.set()`. They live only for the duration of one request or run.
- **The priority rule**: if the same variable exists at several levels, **the narrowest level wins** (local → data → environment → collection → global).

| Scope | Where you define it | Who sees it | Good example |
|---|---|---|---|
| Global | Environments → Globals | Every collection in the workspace | `tempDebugFlag` |
| Collection | Collection → Variables tab | Every request in the collection | default `bookId`, `apiVersion` |
| Environment | Environments → new environment | Every request, while the environment is active | `baseUrl`, `accessToken`, `clientEmail` |
| Data | CSV/JSON file at run time | Only that run | `customerName` for 50 iterations |
| Local | Script, `pm.variables.set()` | Only the current request or run | A computed intermediate value |

::: tip 💡 QualiAdept Analogy: "The labels in the restaurant kitchen"
Think of a restaurant chain. The chain's **official recipe** (global) says the soup has 5 g of salt. **A particular restaurant's menu** (collection) may say 6 g. **The kitchen in Cluj** (environment) has its own label stuck on the fridge: 4 g, for local taste. **The order from table 7** (data) asks for "no salt". The chef always follows the **most specific** instruction. This is exactly how Postman decides which value to use.
:::

---

![Photo 1 — Magnetic-core memory, the dominant computer memory technology from the 1950s to the 1970s](/images/sessions/masterclass-qa-manual/photos/qa_s9_core.jpg)
<span class="image-caption">**Photo 1** — Magnetic-core memory, the dominant computer memory technology from the 1950s to the 1970s. A variable is essentially a named place in memory. In Postman, the same name can hold different values depending on the level (scope) at which it is defined. Source: José Luis Briz Velasco / Museo de Informática Histórica (UNIZAR), Wikimedia Commons, licence CC BY-SA 4.0.</span>

### 2.3 Environments: one collection, several servers

An **environment** is a set of variables that describes a particular server or context. In real projects you usually have at least three:

![Fig. 4 — The same collection run against three environments](/images/sessions/masterclass-qa-manual/qa_s9_en/fig04_environments.png)
<span class="image-caption">**Fig. 4** — The same collection run against three environments:</span>

- **The collection** contains only `{{baseUrl}}`, `{{accessToken}}` and the other variables, never fixed values.
- **The Test environment**: the QA team's server, with test data that can be deleted at any time.
- **The Staging environment**: as faithful a copy of production as possible, used for the final check before a release.
- **The Production environment**: the real server. On it you usually run only safe, **read-only** tests (*smoke tests*), never tests that create or delete real data.
- **The environment selector** in Postman's top-right corner decides which set of values is active.

For Simple Books API we have only one server, but we can simulate the concept by creating the environment "Simple Books – Public":

| Variable | Type | Initial value | Notes |
|---|---|---|---|
| `baseUrl` | default | `https://simple-books-api.click` | No trailing `/` |
| `clientName` | default | `QualiAdept Student` | |
| `clientEmail` | default | (empty) | Will be generated automatically by a script |
| `accessToken` | **secret** | (empty) | Filled in automatically after registration; hidden on screen |
| `orderId` | default | (empty) | Filled in automatically after the order is created |

> 💡 **Did you know?** Postman distinguishes between the **initial value**, which is synced to Postman's servers and shared with colleagues in the workspace, and the **current value**, which stays only on your computer. In recent versions the labels may appear slightly differently, but the principle is the same. The golden rule: **never put real tokens, passwords or keys in the initial value**. Mark them as type *secret* and keep them only in the current value or in a secrets vault (*Postman Vault*).

### 2.4 Dynamic variables: unique data on every run

Postman has a set of predefined **dynamic variables** that automatically generate a new value every time they are used. You recognise them by the `$` sign:

| Variable | Example value | Typical use |
|---|---|---|
| `{{$guid}}` | `611c2e81-2ccb-42d8-9ddc-2d0bfa65c1b4` | Unique identifiers |
| `{{$timestamp}}` | `1764232200` | Unix timestamp (seconds) |
| `{{$isoTimestamp}}` | `2026-11-27T08:30:00.000Z` | Dates in ISO format |
| `{{$randomInt}}` | `427` | Numbers between 0 and 1000 |
| `{{$randomFullName}}` | `Jane Doe` | Test names |
| `{{$randomEmail}}` | `Kory.Hilpert@yahoo.com` | Test e-mails |
| `{{$randomUUID}}` | `6929bb52-3ab2-448a-9796-d6480ecad36b` | Unique identifiers |

For registering with Simple Books API, the `409 Conflict` problem caused by repeated e-mails is solved elegantly:

```json
{
  "clientName": "QA {{$randomFullName}}",
  "clientEmail": "qa.{{$timestamp}}.{{$randomInt}}@example.com"
}
```

::: warning 🕵️ The Tester's Eye: random data cuts both ways
Randomly generated data solves collisions, but makes tests **harder to reproduce**. If a test fails once in 50 runs because `$randomFullName` generated a name with an apostrophe ("O'Connor"), how do you reproduce the defect? Two practical rules: log the generated values (with `console.log`) so you can replay exactly the case that failed, and use random data only where uniqueness matters. For edge cases (names with apostrophes, diacritics, 255 characters), use **fixed, deliberate data**, chosen with the techniques from Session 5.
:::

---

::: info 🧪 Reflection Exercise
Create the environment "Simple Books – Public" in Postman with the variables from the table in 2.3. Replace the full URL with `{{baseUrl}}` in every request in your collection. Then duplicate the environment as "Simple Books – Wrong" and change `baseUrl` to an address that does not exist. Run one request with each environment. What error do you get in the second case, and in which area of Postman do you see it? Did you notice that it is not an HTTP status code but a connection error?
:::

---


<InteractiveChallenge id="qa-s9-1" />

## Chapter 3: Scripts and Automated Tests in Postman ⚙️

::: info 🧠 Perspective
Until now, Postman has been a "postman" that delivers letters and brings back replies, and you read every reply to decide whether the test passed. From this chapter on, Postman also becomes the **inspector** that reads the response for you. You write once, in JavaScript, what "correct" means, and Postman checks it automatically on every run. This is your first real contact with test automation. You will see that you do not need to be a programmer to write solid tests.
:::

### 3.1 The two moments when a script runs

Every request, folder or collection in Postman has a **Scripts** tab with two sections:

- **Pre-request**: runs **before** the request is sent. You use it to prepare data: generate a unique e-mail, compute a date, set a variable.
- **Post-response**: runs **after** the response arrives. This is where you write the tests (checks) and extract data for the following requests. In older versions of Postman this section was called **Tests**.

![Fig. 5 — Script execution order in Postman](/images/sessions/masterclass-qa-manual/qa_s9_en/fig05_script_order.png)
<span class="image-caption">**Fig. 5** — Script execution order in Postman:</span>

- **Before the request**: first the **collection** pre-request script runs, then the **folder** one, then the **request** one.
- **The request** is sent to the server.
- **After the response**: the collection post-response script runs, then the folder one, then the request one.
- **For the tester**: checks common to all requests (for example "response time is under 2 seconds") are written **once**, at collection level. Specific checks go at request level.

### 3.2 Anatomy of a Postman test

A Postman test uses the `pm.test()` function, which takes a **name** (what we check, in plain language) and a **function** containing the actual check:

```javascript
pm.test("Status code is 201 Created", function () {
    pm.response.to.have.status(201);
});
```

![Fig. 6 — Anatomy of a Postman test](/images/sessions/masterclass-qa-manual/qa_s9_en/fig06_test_anatomy.png)
<span class="image-caption">**Fig. 6** — Anatomy of a Postman test:</span>

- **`pm`**: Postman's main object, through which you access the response, the variables and the request.
- **`pm.test("…")`**: defines a test with a readable name. The name appears in the *Test Results* tab and, later, in the Newman reports.
- **The check function**: contains one or more **assertions**. If any assertion fails, the test is marked **FAIL**.
- **`pm.expect(...)`**: BDD-style assertions (the Chai library), which read almost like an English sentence: "expect value to equal 5".
- **The naming rule**: the test name describes the **expected behaviour**, not the action ("The new order has a non-empty orderId", not "Test 3").

### 3.3 The basic recipes: 12 tests you will write all the time

```javascript
// 1. The exact status code
pm.test("Status 200 OK", () => pm.response.to.have.status(200));

// 2. The code is one of several accepted values
pm.test("Success status (200 or 204)", () => {
    pm.expect(pm.response.code).to.be.oneOf([200, 204]);
});

// 3. Response time
pm.test("Response in less than 1000 ms", () => {
    pm.expect(pm.response.responseTime).to.be.below(1000);
});

// 4. The Content-Type header
pm.test("Response is JSON", () => {
    pm.expect(pm.response.headers.get("Content-Type")).to.include("application/json");
});

// 5. The body is valid JSON and we read it
const body = pm.response.json();

// 6. A field exists
pm.test("Response contains orderId", () => {
    pm.expect(body).to.have.property("orderId");
});

// 7. The type of a field
pm.test("orderId is a non-empty string", () => {
    pm.expect(body.orderId).to.be.a("string").and.not.be.empty;
});

// 8. The exact value
pm.test("created is true", () => {
    pm.expect(body.created).to.eql(true);
});

// 9. A text contains a value
pm.test("The error message mentions the limit", () => {
    pm.expect(body.error).to.include("20");
});

// 10. A list has the expected size
pm.test("At most 5 books", () => {
    pm.expect(body.length).to.be.within(1, 5);
});

// 11. A number within a range
pm.test("The price is positive", () => {
    pm.expect(body.price).to.be.above(0);
});

// 12. A field does NOT exist (for example sensitive data)
pm.test("The response does not expose the client's e-mail", () => {
    pm.expect(body).to.not.have.property("clientEmail");
});
```

> 💡 **Did you know?** The Postman script editor has a list of **snippets** (ready-made code fragments): "Status code: Code is 200", "Response body: JSON value check", "Response time is less than 200ms", "Set an environment variable" and others. One click on a snippet inserts the code into the editor. It is the best way to learn the syntax: start from the snippet and adapt it. Recent versions of Postman also offer an AI assistant (Postbot) that can suggest tests based on the response. Treat its suggestions as a starting point: always check whether they test the **required behaviour**, not just what the server returned today.

### 3.4 Chai assertions in brief

| Assertion | What it checks | Example |
|---|---|---|
| `.to.eql(x)` | Deep equality (including objects and arrays) | `pm.expect(body.type).to.eql("fiction")` |
| `.to.equal(x)` | Strict equality (`===`) | `pm.expect(body.id).to.equal(1)` |
| `.to.be.a("type")` | The type of the value | `.to.be.a("number")`, `.to.be.an("array")` |
| `.to.have.property("k")` | A key exists | `pm.expect(body).to.have.property("name")` |
| `.to.include(x)` | A string or array containing x | `pm.expect(body.error).to.include("limit")` |
| `.to.be.oneOf([...])` | A value from a list | `.to.be.oneOf(["fiction", "non-fiction"])` |
| `.to.be.above(n)` / `.below(n)` | Greater / smaller | `.to.be.below(500)` |
| `.to.be.within(a, b)` | Closed interval | `.to.be.within(1, 20)` |
| `.to.be.true` / `.false` / `.null` | Special values | `pm.expect(body.available).to.be.true` |
| `.to.not...` | The negation of any assertion | `.to.not.be.empty` |
| `.to.match(/regex/)` | Regular expression | `.to.match(/^[A-Za-z0-9_-]{21}$/)` |

::: warning 🕵️ The Tester's Eye: a test that cannot fail is not a test
A common early mistake is writing tests that always pass. For example, `pm.expect(body.orderId)` with no assertion at the end checks nothing. Another example is a check placed inside a `forEach` loop over an **empty** list: the loop never runs and the test "passes". The professional practice is called **"see it fail"**: after writing a test, temporarily change the expected result (for example `status(201)` → `status(299)`) and check that the test really fails. Only then put it back to the correct value. A test you have never seen fail is an assumption, not evidence.
:::

---

![Photo 2 — A punched card holding a single FORTRAN statement](/images/sessions/masterclass-qa-manual/photos/qa_s9_fortran.jpg)
<span class="image-caption">**Photo 2** — A punched card holding a single FORTRAN statement. Sixty years ago, every line of code was a cardboard card. Today, a Postman test of a few lines of JavaScript runs in milliseconds, thousands of times a day. Source: Arnold Reinhold, Wikimedia Commons, licence CC BY-SA 2.5.</span>

### 3.5 Pre-request scripts: preparing data

The pre-request script runs before the request and is the ideal place to generate data. Example for the registration request:

```javascript
// Pre-request for POST /api-clients
const stamp = Date.now();
pm.environment.set("clientName", `QualiAdept Student ${stamp}`);
pm.environment.set("clientEmail", `qa.student.${stamp}@example.com`);
console.log("Registering client:", pm.environment.get("clientEmail"));
```

The request body then uses the variables:

```json
{
  "clientName": "{{clientName}}",
  "clientEmail": "{{clientEmail}}"
}
```

The `console.log` messages appear in the **Postman Console** (*View → Show Postman Console* or the *Console* button in the bottom bar). The console also shows the exact request sent, with all variables already replaced. It is the first place to look when a test fails "inexplicably".

::: info 🧪 Reflection Exercise
Add at least five tests to the "List books" request (`GET {{baseUrl}}/books?type=fiction&limit=5`): the status code, the response time, the content type, the maximum number of books and the fact that every book has `type = "fiction"`. Then apply the "see it fail" rule: temporarily change `type=fiction` to `type=non-fiction` in the URL and check that the book-type test fails. If it does not, your test has a problem. Find out what it is.
:::

---

## Chapter 4: Parsing JSON Responses 🔍

::: info 🧠 Perspective
In Session 8 we learned the structure of JSON: objects, arrays, value types. Now we learn to **navigate** it from code. A real API response may have hundreds of fields on several levels. To write precise tests you must be able to say exactly what you want to check: "the third element in the list", "all available books", "the `city` field in the `address` object of the first employee".
:::

### 4.1 The path to a value

![Fig. 7 — Navigating a JSON response](/images/sessions/masterclass-qa-manual/qa_s9_en/fig07_json_navigation.png)
<span class="image-caption">**Fig. 7** — Navigating a JSON response:</span>

- **`pm.response.json()`** turns the response text into a JavaScript object you can explore.
- **The dot (`.`)** goes down into an object: `body.address.city`.
- **Square brackets with an index** pick an element from an array, counting from **0**: `body[0]` is the first element.
- **Square brackets with a string** are mandatory when the key name contains special characters: `body["current-stock"]`. Writing `body.current-stock` would be interpreted as a subtraction.
- **Combining**: `body.employees[2].address.city` means "the city in the address of the third employee".

Example on the response to `GET /books/1`:

```javascript
const book = pm.response.json();

pm.test("Book 1 has its basic data", () => {
    pm.expect(book.id).to.eql(1);
    pm.expect(book.name).to.be.a("string").and.not.be.empty;
    pm.expect(book.type).to.be.oneOf(["fiction", "non-fiction"]);
    pm.expect(book.price).to.be.a("number").and.to.be.above(0);
    pm.expect(book["current-stock"]).to.be.a("number").and.to.be.at.least(0);
    pm.expect(book.available).to.be.a("boolean");
});
```

![Photo 3 — Douglas Crockford, the American programmer who popularised and specified the JSON format in the early 2000s](/images/sessions/masterclass-qa-manual/photos/qa_s9_crockford.jpg)
<span class="image-caption">**Photo 3** — Douglas Crockford, the American programmer who popularised and specified the JSON format in the early 2000s. Crockford often says he did not "invent" JSON but "discovered" it, because the syntax already existed in JavaScript. Source: Robert Claypool, Wikimedia Commons, CC0.</span>

### 4.2 Working with arrays: checks on every element

The most valuable tests check **every** element in a list, not just the first. JavaScript offers a few very useful methods for testers:

| Method | What it does | Example use in tests |
|---|---|---|
| `array.length` | Number of elements | The list is not empty, respects the limit |
| `array.every(fn)` | `true` if **all** elements meet the condition | Every book is fiction |
| `array.some(fn)` | `true` if **at least one** element meets the condition | At least one book is available |
| `array.find(fn)` | The first element that meets the condition | Find the book with a given name |
| `array.filter(fn)` | All elements that meet the condition | Only the available books |
| `array.map(fn)` | A new, transformed list | The list of all ids |

```javascript
const books = pm.response.json();

pm.test("The list is not empty and respects the limit", () => {
    pm.expect(books).to.be.an("array").that.is.not.empty;
    pm.expect(books.length).to.be.at.most(5);
});

pm.test("Every book is fiction", () => {
    pm.expect(books.every(b => b.type === "fiction")).to.be.true;
});

pm.test("Every book has the mandatory fields", () => {
    books.forEach(b => {
        pm.expect(b).to.have.all.keys("id", "name", "type", "available");
    });
});

pm.test("Ids are unique", () => {
    const ids = books.map(b => b.id);
    pm.expect(new Set(ids).size).to.eql(ids.length);
});

// Save the id of the first available book for the next order
const firstAvailable = books.find(b => b.available === true);
pm.test("There is at least one available book", () => {
    pm.expect(firstAvailable, "no available book").to.exist;
});
if (firstAvailable) pm.environment.set("bookId", firstAvailable.id);
```

::: warning 🕵️ The Tester's Eye: the test's error message is for your colleague
When a test fails at 3 a.m. in a CI pipeline, the person reading the report does not have your context. The difference between `expected false to be true` and `AssertionError: book with id 7 has type "non-fiction"` is the difference between an hour of investigation and a minute. Use the second parameter of `pm.expect(value, "message")` or build the test name dynamically: `pm.test("Book " + b.id + " has type fiction", ...)`. A good test fails **explaining why**.
:::

---

### 4.3 JSON schema validation

Field-by-field checks become long when the response has dozens of fields. A professional alternative is **schema-based validation** (*JSON Schema*): you describe the correct shape of the response once (which fields exist, what types they have, which are mandatory), and Postman automatically checks any response against it.

![Fig. 8 — Validating a response against a JSON schema](/images/sessions/masterclass-qa-manual/qa_s9_en/fig08_json_schema.png)
<span class="image-caption">**Fig. 8** — Validating a response against a JSON schema:</span>

- **The schema** is the contract: types, mandatory fields, allowed values (`enum`) and limits (`minimum`).
- **The actual response** is compared with the schema automatically.
- **The result**: the test passes only if **every** rule is respected. The error message says exactly which field broke the contract.
- **Advantage**: when a developer accidentally changes `price` from a number to a string, the schema test fails immediately, even if nobody wrote a special test for `price`.

```javascript
const bookSchema = {
    type: "object",
    required: ["id", "name", "author", "type", "price", "current-stock", "available"],
    properties: {
        id:              { type: "integer", minimum: 1 },
        name:            { type: "string", minLength: 1 },
        author:          { type: "string" },
        isbn:            { type: "string" },
        type:            { type: "string", enum: ["fiction", "non-fiction"] },
        price:           { type: "number", minimum: 0 },
        "current-stock": { type: "integer", minimum: 0 },
        available:       { type: "boolean" }
    }
};

pm.test("The response matches the book schema", () => {
    pm.response.to.have.jsonSchema(bookSchema);
});
```

> 💡 **Did you know?** Older versions of Postman used a library called `tv4` for schema validation, which is now deprecated. You will still find plenty of code like `tv4.validate(...)` in old tutorials. The recommended option today is `pm.response.to.have.jsonSchema(schema)`, which uses the modern Ajv library under the hood.

![Photo 4 — Sir Tony Hoare, the computer scientist who introduced the null reference in 1965 and later called it "my billion-dollar mistake"](/images/sessions/masterclass-qa-manual/photos/qa_s9_hoare.jpg)
<span class="image-caption">**Photo 4** — Sir Tony Hoare, the computer scientist who introduced the null reference in 1965 and later called it "my billion-dollar mistake". Null values, missing fields and empty strings are still one of the most frequent sources of API defects today. Source: Rama, Wikimedia Commons, licence CC BY-SA 2.0 FR.</span>

### 4.4 Special values: `null`, missing field and empty string

Three situations that look the same to a person, but are very different to a program:

| Situation | JSON | `body.discount` | Suitable check |
|---|---|---|---|
| The field has a value | `{"discount": 10}` | `10` | `.to.eql(10)` |
| The field is explicitly empty | `{"discount": null}` | `null` | `.to.be.null` |
| The field is missing | `{}` | `undefined` | `.to.not.have.property("discount")` |
| Empty string | `{"discount": ""}` | `""` | `.to.be.empty` |

The API contract must say clearly which of these variants is correct. If the documentation says "`discount` is optional", a client may receive any of the last three variants, and the mobile app must handle all of them. Your tests check what the contract promises.

::: info 🧪 Reflection Exercise
Write a JSON schema for the response to `GET /orders/{{orderId}}` (first look at the real response in Postman: which fields it has and what types). Add the schema test to the request. Then apply the "see it fail" rule: temporarily change the schema, for example by requiring `quantity` to be a string, and check the error message. Is it clear enough for someone who has never seen the schema?
:::

---

## Chapter 5: Chaining Requests – a Flow That Runs by Itself 🔗

::: info 🧠 Perspective
We have learned to extract values from responses and save them in variables. Now we use this skill to build a **complete flow**: registration → list books → order → check → update → delete → confirmation. Each request takes from the previous one exactly what it needs, with no manual copying. This is exactly how real users work: the mobile app obtains a token at login and then uses it for every action.
:::

### 5.1 The relay principle

![Fig. 9 — The chained flow for Simple Books API](/images/sessions/masterclass-qa-manual/qa_s9_en/fig09_chaining_flow.png)
<span class="image-caption">**Fig. 9** — The chained flow for Simple Books API:</span>

- **Step 1 – Register**: the post-response script saves `accessToken` in the environment.
- **Step 2 – List books**: saves the `bookId` of the first available book.
- **Step 3 – Submit order**: uses `{{accessToken}}` and `{{bookId}}` and saves `orderId`.
- **Steps 4–6 – Get / Patch / Get**: use `{{orderId}}` and check the change.
- **Steps 7–8 – Delete / Get**: delete the order and confirm that it is gone (404).
- **The orange labels** are the variables passed from one step to the next, like the baton in a relay race.

::: tip 💡 QualiAdept Analogy: "The relay race"
In a relay race, every runner receives the baton from the one before and hands it to the one after. If one runner drops the baton, the race stops, however fast the others are. Variables are the relay baton of your test flow. A good test checks at every handover that the baton exists (`orderId` is not empty) before the next runner sets off. Otherwise you will get dozens of confusing errors ("404 for orderId undefined") instead of a single clear one: "The order was not created".
:::

---

### 5.2 The post-response scripts that pass the baton

**Step 1 – Register (`POST {{baseUrl}}/api-clients`)**

```javascript
pm.test("Client registered: 201 Created", () => pm.response.to.have.status(201));

const res = pm.response.json();
pm.test("The response contains an accessToken", () => {
    pm.expect(res.accessToken).to.be.a("string").and.not.be.empty;
});
pm.environment.set("accessToken", res.accessToken);
```

**Step 3 – Submit order (`POST {{baseUrl}}/orders`)**

Body:

```json
{
  "bookId": {{bookId}},
  "customerName": "{{$randomFullName}}"
}
```

Post-response:

```javascript
pm.test("Order created: 201 Created", () => pm.response.to.have.status(201));

const order = pm.response.json();
pm.test("created = true and orderId is not empty", () => {
    pm.expect(order.created).to.eql(true);
    pm.expect(order.orderId).to.be.a("string").and.not.be.empty;
});
pm.environment.set("orderId", order.orderId);

// Also save the name we sent, to compare it in the next step
const sent = JSON.parse(pm.request.body.raw);
pm.environment.set("customerName", sent.customerName);
```

Notice the last part: we read the **body of the request we sent** (`pm.request.body.raw`) to know which name `$randomFullName` generated. Without this step we could not check at the `GET` that the saved name is the one we sent.

**Step 4 – Get order (`GET {{baseUrl}}/orders/{{orderId}}`)**

```javascript
pm.test("The order exists: 200 OK", () => pm.response.to.have.status(200));

const o = pm.response.json();
pm.test("The order has the data we sent", () => {
    pm.expect(o.id).to.eql(pm.environment.get("orderId"));
    pm.expect(o.bookId).to.eql(Number(pm.environment.get("bookId")));
    pm.expect(o.customerName).to.eql(pm.environment.get("customerName"));
});
```

Watch out for `Number(...)`: environment variables are stored as **strings**, while `bookId` in the response is a **number**. `"1"` is not equal to `1` in the `.eql` assertion. Almost everyone falls into this trap at first.

**Step 7 – Delete and step 8 – Get after deletion**

```javascript
// Post-response on DELETE {{baseUrl}}/orders/{{orderId}}
pm.test("Order deleted: 204 No Content", () => pm.response.to.have.status(204));

// Post-response on GET {{baseUrl}}/orders/{{orderId}} (after DELETE)
pm.test("The deleted order no longer exists: 404", () => pm.response.to.have.status(404));
pm.environment.unset("orderId");   // clean up after ourselves
```

### 5.3 Negative and security tests in the same flow

A complete flow does not check only the *happy path*. Add a few dedicated requests to the collection's **Security** folder:

| Request | What we change | Expected result | Postman test |
|---|---|---|---|
| Order – no token | Authorization: *No Auth* | 401 | `pm.response.to.have.status(401)` |
| Order – invalid token | `Bearer abc123` | 401 | same, plus a non-empty error message |
| Order – other client | The token of a second API client | 404 (or 403) | `pm.expect(pm.response.code).to.be.oneOf([403, 404])` |
| Order – invalid body | `{"bookId": "one"}` | 400 | 400 + `body.error` exists |
| Order – unavailable book | `bookId` of a book with `available: false` | 4xx | `pm.expect(pm.response.code).to.be.within(400, 499)` |

For the "other client" test you need a second token. You can obtain it directly from a script, with no separate request in the collection, using `pm.sendRequest`:

```javascript
// Pre-request on the "Order – other client" request
pm.sendRequest({
    url: pm.environment.get("baseUrl") + "/api-clients",
    method: "POST",
    header: { "Content-Type": "application/json" },
    body: {
        mode: "raw",
        raw: JSON.stringify({
            clientName: "Intruder " + Date.now(),
            clientEmail: "intruder." + Date.now() + "@example.com"
        })
    }
}, (err, res) => {
    if (err) { console.error(err); return; }
    pm.variables.set("otherToken", res.json().accessToken);
});
```

In the request's Authorization tab you then use `{{otherToken}}`. The variable is **local** (`pm.variables`), so it disappears after the run and does not "pollute" the environment.

::: warning 🕵️ The Tester's Eye: hidden dependencies between tests
Chained flows are powerful, but they carry a risk: if step 3 fails, steps 4–8 fail too, in a cascade. The report then shows 6 failures instead of one. Two practices protect you. First: **check the preconditions** at the start of every dependent step and stop the flow gracefully if they are missing. Second: keep independent tests (for example "GET /books/1") **separate** from chained flows, so they can still run when the flow is broken.

```javascript
// Pre-request on "Get order": no point running without an orderId
if (!pm.environment.get("orderId")) {
    console.warn("orderId missing – skipping the request");
    pm.execution.skipRequest();
}
```
:::

---

### 5.4 Controlling the order of execution

By default, the Collection Runner runs requests **in the order of the collection**, from top to bottom. You can change the order from scripts:

```javascript
// Jump straight to a given request (by name)
pm.execution.setNextRequest("Delete order");

// Stop the run after the current request
pm.execution.setNextRequest(null);
```

In older code you will see the form `postman.setNextRequest(...)`, which still works. Use these commands sparingly. A collection whose real order is hidden in scripts becomes hard to understand and maintain. Most of the time, ordering the requests correctly in the folder is enough.

::: info 🧪 Reflection Exercise
Build the **E2E Order Flow** folder with the 8 steps in Fig. 9 and write at least two tests for each. Run the folder three times in a row. Do all the tests pass every time? If not, which data repeats between runs, and how do you make it unique? Then deliberately "break" step 3 (for example with a non-existent `bookId`) and watch how the error propagates. Add the precondition checks from 5.3 and compare the report before and after.
:::

---


<InteractiveChallenge id="qa-s9-2" />

## Chapter 6: The Collection Runner and a Professionally Organised Collection 🏃

::: info 🧠 Perspective
We have built requests, tests and flows. Now we need a way to run them **all at once**, with a single click, and read the result like a report. For this, Postman has the **Collection Runner**. It is also the last stage before Session 10, where the same collection will run without a graphical interface, from the terminal and from CI/CD pipelines.
:::

### 6.1 The structure of a maintainable collection

![Fig. 10 — Recommended structure of the Simple Books API collection](/images/sessions/masterclass-qa-manual/qa_s9_en/fig10_collection_structure.png)
<span class="image-caption">**Fig. 10** — Recommended structure of the Simple Books API collection:</span>

- **Collection level**: shared variables, default authentication (Bearer `{{accessToken}}`) and general tests (response time, Content-Type).
- **00 – Setup**: registering the client and preparing data.
- **01 – Books**: independent tests on the catalogue (positive and negative).
- **02 – E2E Order Flow**: the chained flow from Chapter 5.
- **03 – Security**: the requests without a token, with a wrong token and with a foreign token.
- **99 – Teardown**: clean-up (deleting the orders created, if any are left).
- **The numeric prefixes** keep the execution order visible and predictable.

Common tests at collection level (the collection's Scripts tab → Post-response):

```javascript
pm.test("[Global] Response time under 2000 ms", () => {
    pm.expect(pm.response.responseTime).to.be.below(2000);
});

if (pm.response.code !== 204) {
    pm.test("[Global] The response has a JSON Content-Type", () => {
        pm.expect(pm.response.headers.get("Content-Type") || "").to.include("application/json");
    });
}

pm.test("[Global] No server errors (5xx)", () => {
    pm.expect(pm.response.code).to.be.below(500);
});
```

These three tests apply automatically to **every** request in the collection, without copying them 30 times. The condition for `204` matters: a response without a body usually has no JSON Content-Type, and the test would fail for no reason.

### 6.2 Running with the Collection Runner

1. Right-click the collection (or a folder) → **Run collection**.
2. Choose the **environment** (for example "Simple Books – Public").
3. Set the **number of iterations** (how many times the whole set runs) and, optionally, a **delay** between requests (for example 200 ms, so as not to overload a public API).
4. Tick or untick the requests you want to run, and reorder them by dragging if needed.
5. Press **Run Simple Books API**.

![Fig. 11 — How to read the Collection Runner results](/images/sessions/masterclass-qa-manual/qa_s9_en/fig11_runner_results.png)
<span class="image-caption">**Fig. 11** — How to read the Collection Runner results:</span>

- **The summary**: the total number of passed and failed tests, the total duration and the average duration of a request.
- **The list of requests**: for each one, the method, URL, status code, duration and tests with PASS or FAIL.
- **The Failed filter**: shows only the failed tests. It is the first click after every run.
- **Request details**: clicking a request shows the exact request sent and the response received. Use them in your bug report.

> 💡 **Did you know?** The Collection Runner can also run the collection with a **data file** (CSV or JSON): each row of the file becomes an iteration, and the columns become *data*-level variables. This is the basis of **data-driven** testing: the same order, tested automatically with 50 different customer names (with diacritics, apostrophes, 255 characters). We will use this feature heavily from the command line in Session 10.

![Photo 5 — The mechanism of the IBM 350 RAMAC unit (1956), the first commercial hard disk, with a capacity of about 5 MB](/images/sessions/masterclass-qa-manual/photos/qa_s9_ramac.jpg)
<span class="image-caption">**Photo 5** — The mechanism of the IBM 350 RAMAC unit (1956), the first commercial hard disk, with a capacity of about 5 MB. A data file for data-driven testing with thousands of rows would have filled a whole cabinet back then. Source: Arnold Reinhold, Wikimedia Commons, licence CC BY-SA 3.0.</span>

### 6.3 Good practices for a professional collection

| Practice | Why it matters |
|---|---|
| No hard-coded URL, token or id in requests | The collection runs on any environment and does not expose secrets |
| Clear request names ("Submit order – no token") | Reports can be read without opening the collection |
| Test names that describe behaviour | A failed test explains by itself what is not working |
| Every test "seen failing" at least once | You avoid tests that always pass |
| Independent tests kept apart from chained flows | One failure does not hide the other results |
| Unique data generated automatically | Repeated runs do not get stuck on 409 Conflict |
| Clean-up after tests (teardown) | The test environment does not fill up with "junk" data |
| Descriptions (*documentation*) on the collection, folders and requests | Colleagues understand what each request tests |
| The collection saved in Git (JSON export) | History, review and running in CI (Session 10) |

::: warning 🕵️ The Tester's Eye: a collection is also living documentation
A well-organised Postman collection, with descriptions, saved response examples (*Examples*) and clear tests, often becomes **the most up-to-date documentation** of an API. Hand-written documentation goes stale. A collection that runs every day does not, because if the API changes, the tests fail and force you to update it. Many professional testers publish the collection (without secrets) for the team, as a common reference point for developers, testers and analysts.
:::

---

::: info 🧪 Reflection Exercise
Reorganise your collection following the structure in Fig. 10. Move the general tests to collection level, add the Security and Teardown folders and run the whole collection in the Collection Runner, with 3 iterations and a 200 ms delay. Note down: how many tests ran in total, how many passed, how many failed and what the average request duration was. Then export the collection and the environment as JSON files (right-click → *Export*). You will use them in Session 10.
:::

---

## Bonus Chapter: When Data Was Misinterpreted – Three True Stories 📜

::: info 🧠 Perspective
In this session we saw how important it is to handle data types correctly: `null` versus a missing field, string versus number, the limits of a list. The stories below show what happens in the real world when a system misinterprets a value: fines sent to an innocent man, thousands of COVID-19 cases lost and a whole scientific community forced to rename human genes.
:::

### B.1 The "NULL" licence plate (California, presented at DEF CON in 2019)

Joseph Tartaro, a computer security researcher, chose a personalised licence plate in California with the text **NULL**. He found the idea funny: in many computer systems, `NULL` means "no value". Perhaps, he thought, the ticketing systems would not be able to identify him.

The exact opposite happened. When officers entered tickets for cars **without a plate**, or with the plate left blank, the field stayed empty, and somewhere along the data path the empty value was stored or displayed as the text "NULL". The system then matched all those tickets to the only real plate called "NULL": Tartaro's. He received **thousands of dollars** in fines for cars he had never driven, in cities he had never been to. The story was presented at the DEF CON 27 security conference in August 2019.

**The lesson for the tester**: the difference between `null`, a missing field and the text `"NULL"` from Chapter 4 is not a technical subtlety. Explicitly test text fields with "dangerous" values that resemble special values: `NULL`, `null`, `undefined`, `None`, `N/A`, the empty string. A real surname such as "Null" must be saved and displayed correctly, not turned into a missing value.

### B.2 Public Health England and the Excel row limit (October 2020)

In early October 2020, in the middle of the pandemic, the British agency Public Health England discovered that about **16,000 positive COVID-19 cases** (15,841, according to the official figures) had not been reported in the daily statistics and, more seriously, had not been passed on in time to the teams tracing the contacts of infected people.

The cause: laboratory test results arrived as CSV files and were imported automatically into an Excel template in the old **XLS** format. This format has a limit of **65,536 rows** per sheet. Because each result took up several rows, each file could hold only about 1,400 cases. The rows beyond the limit were **simply ignored, without any error message**. The process "worked", but lost data silently.

**The lesson for the tester**: always test a system's quantitative limits (rows, items in a list, file sizes) and, above all, **what happens when they are exceeded**. The test `pm.expect(books.length).to.be.at.most(20)` from this session checks a limit. The complementary test matters just as much: when there is more data than the limit, does the system say so clearly (an error, paging) or lose it silently?

### B.3 Excel and the renamed human genes (2016–2020)

Human genes have names standardised by an international committee (HGNC). Some of them looked like dates: **SEPT1** (*septin 1*) or **MARCH1** (*membrane-associated ring-CH-type finger 1*). When researchers opened gene lists in Excel, the program automatically turned them into dates: "SEPT1" became "1 September", and "MARCH1" became "1 March". The conversion was irreversible, and the corrupted files ended up in scientific publications.

A study published in 2016 found that about **one fifth** of the scientific papers analysed that included gene lists in Excel files contained such errors. In 2020, after years of problems, the HGNC took an unprecedented decision: it **renamed** the affected genes (for example SEPT1 → **SEPTIN1**, MARCH1 → **MARCHF1**) so that they could no longer be mistaken for dates. In effect, scientists changed their nomenclature to adapt to the behaviour of a program.

**The lesson for the tester**: automatic type conversions ("guessing" the type of a value) are a classic source of defects. In APIs you meet them when `"00123"` becomes `123` (the zeros lost from postcodes or phone numbers), when `"1e5"` becomes `100000`, or when a date is interpreted in a different time zone. The type tests from Chapter 4 (`.to.be.a("string")`) and schema validation are your defence.

> 💡 **Did you know?** In the next session we take the collection out of Postman and run it with **Newman**, straight from the terminal: a single command, professional HTML reports and automatic runs on every code change, in a CI/CD pipeline. The tests you wrote today will become a "safety net" that runs by itself, day and night.


<InteractiveChallenge id="qa-s9-3" />
