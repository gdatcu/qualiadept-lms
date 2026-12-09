# Session 7: Practical Cryptography, Data Protection (PII), Business Logic & SSRF

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/security-testing-owasp/session-7-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="https://github.com/gdatcu/qualiadept-security-testing-owasp" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>FinPulse Vulnerable/Secure Lab (GitHub)</a>
</div>

So far you have tested the "doors" of the application: the headers (S2), authentication (S3), authorisation (S4), server-side injection (S5) and client-side injection (S6). In Session 7 you look at three classes of problems that almost always slip past scanners, because they have no obvious "signature" in the traffic: **data that leaves the server although it should not** (weakly stored passwords, PII in responses, secrets in URLs and logs), **broken business rules** (a price sent by the client, a skipped approval, two simultaneous withdrawals from the same balance) and **a server tricked into making requests on the attacker's behalf** (SSRF), all the way to the application's cloud credentials. None of them needs an exotic payload. All of them need a tester's way of thinking: "what does the code assume, and how do I break the assumption?".

**By the end of this session you will be able to:**

- tell **encoding**, **hashing** and **encryption** apart and recognise the format of a password hash (MD5, SHA-1, bcrypt, Argon2id, PBKDF2) in a response or a database;
- audit **password storage** against the current OWASP recommendations (Argon2id, scrypt, bcrypt, PBKDF2, minimum parameters, salt, pepper) and explain why unsalted MD5 is as good as a plaintext password;
- find **over-fetching** (API3:2023) and **PII** leaks in responses, exports, caches and logs, and propose a minimal DTO;
- check where **secrets sent in a URL** end up (history, proxy, `Referer`, access logs) and whether logs mask sensitive data (A09);
- test **business invariants**: server-side pricing, valid quantities, the **state machine** of an order, negative amounts and decimals;
- demonstrate a **TOCTOU race condition** with controlled parallel requests and verify the fix (atomic operation, `Idempotency-Key`);
- test **SSRF** on webhooks and link previews: loopback in several notations, private networks, `file://`, redirects and the cloud metadata service `169.254.169.254`;
- write QualiAdept reports and Playwright regression tests for each problem.

::: danger ⚖️ Authorised environments only
Every request in this session goes **exclusively** to the local FinPulse lab (`http://localhost:3000` vulnerable, `http://localhost:3001` secure). Three rules on top of the previous sessions: (1) **concurrency tests** use at most 5–10 simultaneous requests, never "floods" (the lab's `parallel` script refuses more than 10); (2) **SSRF** is tested only against destinations you own: the lab never goes out to the network, and the metadata service, the AWS keys and the "external" page are **simulated**; (3) the personal data (CNP, phone, IBAN) in the lab is **fictitious**, but in reports you mask it as if it were real. On a real system, a CNP or an API key found during testing is reported and never used further.
:::

> 💡 Did you know? The three topics of this session "moved" in the OWASP Top 10:2025. **A02:2021 Cryptographic Failures** became **A04:2025**, **A04:2021 Insecure Design** became **A06:2025**, and **A10:2021 SSRF** no longer has its own category: it was merged into **A01:2025 Broken Access Control**. We keep the 2021 numbering of the syllabus (the one on the platform) and always note the 2025 equivalent. Every request shown with the `qa@finpulse-lab:~$` prompt is one of the lab's `examples/s7/` scripts, run in both modes.

## Chapter 1: Cryptography for testers: what you verify, not what you implement 🔐

::: info 🧠 Perspective
You do not need to know how to implement AES or prove theorems about elliptic curves to test an application's cryptography. Developers should not implement it either: they use vetted libraries. The real mistakes are almost always about **usage**: the right algorithm for a different problem (encryption instead of hashing for passwords), a fast algorithm where a slow one is needed, a key written in the code, sensitive data that should not have been kept at all. In the Linux course you used `sha256sum` to check the integrity of a downloaded file, and in the Python course you saw the `hashlib` module. Here the question changes: **is the operation right for this data?**
:::

### 1.1 Three operations almost everybody confuses

![Fig. 1 — Encoding, hashing, encryption: three operations with different purposes](/images/sessions/security-testing-owasp/sec_s7_en/fig01_encode_hash_encrypt.png)
<span class="image-caption">**Fig. 1** — Encoding, hashing, encryption: three operations with different purposes:</span>

- **Encoding** (Base64, URL encoding, hex) changes only the **form** of the data so that it can be transported. Anyone can reverse it, without any key. `QWxwaGEjMjAyNg==` is not "encrypted", it is `Alpha#2026` written differently.
- **Hashing** (SHA-256, MD5, Argon2id) is a **one-way** function: the same input always gives the same fixed-length fingerprint, but you cannot compute the input from the fingerprint. You use it for **integrity** (the file has not changed) and, in its slow, salted variant, for **password verification**.
- **Encryption** (AES-GCM, ChaCha20-Poly1305, RSA-OAEP) is **reversible with a key**. You use it for data you must read again: an IBAN, a document, an access token to a third-party service.
- **The tester's takeaway:** passwords are **hashed** (slowly, with a salt), data the application must display again is **encrypted** (with separately managed keys), and encoding protects nothing. Any other combination is a design bug.

| What you find | What it means | Classification |
|---|---|---|
| Plaintext or Base64 password in the database, logs or an e-mail | storage with no protection at all | A02:2021 / A04:2025 · CWE-256, CWE-261 |
| Unsalted MD5/SHA-1/SHA-256 hash for passwords | "protection" broken with dictionaries in minutes | CWE-916, CWE-759 |
| Passwords "encrypted" reversibly (AES, 3DES) with a key inside the application | whoever has the key has every password (Adobe 2013, Bonus) | CWE-257 |
| Personal data sent or kept without need | violates data minimisation (GDPR Art. 5) | CWE-359, API3:2023 |
| Keys or secrets in code, URLs, logs | the secret is no longer secret | CWE-798, CWE-598, CWE-532 |

### 1.2 Where data lives: in transit, at rest, in use

![Fig. 2 — Data states and the controls the tester checks](/images/sessions/security-testing-owasp/sec_s7_en/fig02_data_states.png)
<span class="image-caption">**Fig. 2** — Data states and the controls the tester checks:</span>

- **In transit**: between browser and server, server and database, between microservices. The main control is **TLS** (HTTPS with HSTS, checked in Session 2). The tester also checks forgotten channels: a webhook sent over `http://`, SMTP without STARTTLS, an internal health check sending tokens in clear text.
- **At rest**: the database, backups, uploaded files, CSV exports, logs, caches. The controls are **minimisation** (do not keep what you do not need), **hashing** for passwords, **encryption** for sensitive fields and **key management** (keys live in a vault or KMS, not next to the data).
- **In use**: data displayed in the UI, held in browser memory, put in `localStorage`, sent in API responses. This is where QA finds most leaks: a response that contains more than the screen shows.
- **The takeaway:** for every FinPulse data type you ask which state it is in and which control protects it in that state. A missing control in any state is a finding.

### 1.3 Classifying FinPulse data

Before you look for leaks, agree on what "sensitive" means for the application under test. The table below is the classification we use in the lab; in real projects you find it (or ask for it) in the company's classification policy and GDPR register.

| Class | FinPulse examples | Where it may appear | What you check |
|---|---|---|---|
| Public | plan names, catalogue prices | anywhere | nothing special |
| Internal | `displayName`, role, user id | in the application, for users of the same tenant | tenant isolation (S4) |
| Confidential (PII) | e-mail, phone, **CNP**, IBAN, credit limit | only for the owner and the roles that need it, masked elsewhere | over-fetching, exports, logs, cache |
| Secret | **password hash**, **API key**, tokens, JWT secret, encryption keys | **never** in responses, URLs, logs or the UI | complete absence from every output |

The practical rule: a "Secret" field appearing **in any HTTP response** is automatically a high-severity bug, whoever receives it. A "Confidential" field is a bug if it reaches someone who does not need it.

::: tip 💡 The QualiAdept analogy: the envelope, the seal and the postcard
Encoding is a **postcard** written in another alphabet: anyone who knows the alphabet reads it. Encryption is a **sealed envelope** that opens only with the right key: useful for letters the recipient must read. A password hash is the sender's **fingerprint**: you can check whether the person in front of you is the same person, but you cannot rebuild the person from the fingerprint. And a fast, unsalted hash is a fingerprint anybody can fake in seconds, because they have precomputed the fingerprints of everyone in town.
:::

![Photo 1 — The Lorenz SZ42 cipher machine on display at The National Museum of Computing (Bletchley Park)](/images/sessions/security-testing-owasp/photos/sec_s7_lorenz.jpg)
<span class="image-caption">**Photo 1** — The Lorenz SZ42 cipher machine on display at The National Museum of Computing at Bletchley Park. Germany used it for High Command messages; British cryptanalysts broke it without ever having seen the machine, starting from an operator mistake: the same message resent with the same key. To this day, cryptography almost always fails through the way it is used, not through the algorithm. Source: Farai Gandiya, Wikimedia Commons, licence CC0 (public domain dedication) (https://commons.wikimedia.org/wiki/File:Lorenz_SZ42.jpg).</span>

### 1.4 What the tester checks, in short (WSTG)

| WSTG | Test | FinPulse example | Where in the session |
|---|---|---|---|
| WSTG-CRYP-01 | weak or missing TLS | HSTS, HTTP→HTTPS redirect (S2) | S2 ch. 3 |
| WSTG-CRYP-03 | sensitive data over unencrypted channels | webhooks over `http://`, keys in URLs | ch. 4 |
| WSTG-CRYP-04 | weak cryptography | unsalted MD5 for passwords | ch. 2 |
| WSTG-ATHN-07 / ASVS V6 | password policy and storage | minimum length 12, breached-password lists | ch. 2 |
| WSTG-INFO-05 / API3:2023 | information leaked in content and responses | `passwordHash`, `cnp`, `apiKey` in `GET /users/:id` | ch. 3 |
| ASVS 5.0 V11 / V14 / V16 | cryptography, data protection, logging | algorithms, minimisation, masking in logs | ch. 1–4 |

> 💡 Did you know? ASVS 5.0 (May 2025) completely reorganised the standard into 17 chapters; for today's session the relevant ones are **V11 Cryptography**, **V14 Data Protection** and **V16 Security Logging and Error Handling**, plus **V2 Validation and Business Logic** for chapters 5 and 6. When you quote an ASVS requirement in a report, quote the version too: the 4.0.3 numbering no longer matches.

## Chapter 2: Password storage: from MD5 to Argon2id 🔑

::: info 🧠 Perspective
In Session 3 you tested authentication "from the outside": error messages, rate limiting, password reset. Now the question is what happens **after** the database reaches an attacker, through an SQL injection (S5), a forgotten backup or a disgruntled employee. The answer depends almost entirely on one implementation detail: the algorithm used to store the passwords. The difference between MD5 and Argon2id is the difference between "every simple password cracked by lunchtime" and "the attack is not worth the effort".
:::

### 2.1 Why a fast hash is a bad idea for passwords

MD5, SHA-1 and SHA-256 were designed to be **fast**: an ordinary GPU computes billions of MD5 hashes per second. For file integrity that is a feature; for passwords it is a defect, because an attacker holding the hashes tries every password in a dictionary just as fast. Three mechanisms change the picture:

- **The salt**: a random value, unique per user, added to the password before hashing and stored next to the hash. Two accounts with the same password get completely different hashes, and precomputed tables (*rainbow tables*) become useless: the attacker has to crack each account separately.
- **The work factor**: the number of iterations or the amount of memory a single computation needs. A login takes a few tens of milliseconds longer for the user, but every attacker guess costs just as much.
- **Memory-hard functions** (Argon2id, scrypt): they also need a lot of memory per computation, which makes attacks on GPUs and specialised hardware much more expensive.
- **The pepper** (optional, defence in depth): a shared secret kept **outside the database** (vault, HSM), added to the password before hashing. If only the database leaks, the hashes cannot be attacked without the pepper.

![Photo 2 — Salt crystals, close up](/images/sessions/security-testing-owasp/photos/sec_s7_salt.jpg)
<span class="image-caption">**Photo 2** — Salt crystals, close up. No two crystals look alike: exactly the property you want from a password salt. Without a salt, the same password always produces the same fingerprint, and the attacker recognises it instantly in any stolen database. Source: Nate Steiner, Wikimedia Commons, licence CC0 (public domain dedication) (https://commons.wikimedia.org/wiki/File:Salt-crystals.jpg).</span>

### 2.2 Recognising the algorithm from the format

You do not need access to the code: the format of the hash tells you almost everything. You see it in the test database, in a staging dump, in an export or, as in vulnerable FinPulse, right in an API response.

![Fig. 3 — Anatomy of a password hash: MD5 vs. Argon2id](/images/sessions/security-testing-owasp/sec_s7_en/fig03_hash_anatomy.png)
<span class="image-caption">**Fig. 3** — Anatomy of a password hash: MD5 vs. Argon2id:</span>

- **MD5**: 32 hexadecimal characters, no prefix and no salt. The same password always gives `bda3b026749ad92d716dc09e775a8369` (the MD5 of the lab password `Alpha#2026`).
- **Argon2id** in PHC format: `$argon2id$v=19$m=19456,t=2,p=1$<salt>$<hash>`. The prefix names the algorithm, `v=19` the version, `m` the memory in KiB, `t` the iterations, `p` the parallelism; then come the salt and the hash, in Base64.
- **bcrypt**: `$2b$12$` + 22 salt characters + 31 hash characters, 60 characters in total; `12` is the cost factor (2¹² iterations).
- **The takeaway:** a hash with no prefix, 32/40/64 hex characters long, is almost certainly plain MD5/SHA-1/SHA-256. Two accounts with the same password and the **same** hash mean there is no salt: a confirmed finding without any computation.

| Observed format | Length | Probable algorithm | Verdict |
|---|---|---|---|
| `5f4dcc3b5aa765d61d8327deb882cf99` | 32 hex | MD5 | ❌ unacceptable |
| `5baa61e4c9b93f3f0682250b6cf8331b7ee68fd8` | 40 hex | SHA-1 | ❌ unacceptable |
| 64 hex | 64 | plain SHA-256 | ❌ unacceptable for passwords |
| `$2b$12$…` | 60 | bcrypt, cost 12 | ✅ accepted (existing systems, cost ≥ 10) |
| `$argon2id$v=19$m=19456,t=2,p=1$…` | variable | Argon2id | ✅ recommended |
| `pbkdf2_sha256$600000$…` (Django style) | variable | PBKDF2-HMAC-SHA256 | ✅ if FIPS-140 is required, with ≥ 600,000 iterations |

### 2.3 What OWASP recommends today

The recommendations of the **OWASP Password Storage Cheat Sheet** (checked for this course) are, in short:

| Algorithm | Recommended minimum parameters | When |
|---|---|---|
| **Argon2id** | 19 MiB of memory (`m=19456`), 2 iterations (`t=2`), parallelism 1 (`p=1`) | first choice |
| **scrypt** | CPU/memory cost 2¹⁷, block size 8, parallelism 1 | if Argon2id is not available |
| **bcrypt** | work factor ≥ 10; the password is limited to 72 bytes | existing systems |
| **PBKDF2** | ≥ 600,000 iterations, HMAC-SHA-256 | when FIPS-140 compliance is required |

![Fig. 4 — The cost of one guessing attempt: why slow algorithms change the economics of the attack](/images/sessions/security-testing-owasp/sec_s7_en/fig04_guess_cost.png)
<span class="image-caption">**Fig. 4** — The cost of one guessing attempt: why slow algorithms change the economics of the attack:</span>

- The vertical axis is **logarithmic**: each step means ten times more. The values are **illustrative orders of magnitude** for a single modern GPU, not measurements; the point is the comparison.
- MD5 and SHA-256 allow billions of guesses per second: a dictionary of 10 million passwords is exhausted in a fraction of a second, for **all** accounts at once if there is no salt.
- bcrypt with cost 12 and Argon2id with the OWASP parameters drop to the order of hundreds or thousands of guesses per second, and the salt forces the attacker to start over for each account.
- **The takeaway:** you cannot make a weak password "uncrackable", but you can make the attack hundreds of thousands of times more expensive. That is exactly what you verify when you audit storage.

**Secure** FinPulse uses exactly the OWASP minimum profile: Argon2id with `m=19456,t=2,p=1` and a random 16-byte salt per user (file `lab/src/passwords.js`). **Vulnerable** FinPulse uses unsalted MD5 hex.

### 2.4 Lab: auditing password storage

The lab has an audit route, reserved for the administrator, that describes the algorithm used for each account (`GET /api/v1/admin/password-audit`). In a real project the information comes from the staging database, the architecture documentation or the authentication code. We also compare it with an MD5 computed locally, to see that the hash in the response is literally the password, without a salt.

::: info 🧪 FinPulse Lab: password storage, vulnerable vs. secure
```console
qa@finpulse-lab:~$ ADMIN=$(login admin@alpha.finpulse.test 'Admin#2026')

qa@finpulse-lab:~$ TOKEN=$ADMIN api GET /api/v1/admin/password-audit "" ".[]"
HTTP 200 {"userId":1001,"email":"alice@alpha.finpulse.test","algorithm":"md5","salted":f
alse}
{"userId":1002,"email":"admin@alpha.finpulse.test","algorithm":"md5","salted":false}
{"userId":1003,"email":"vera@alpha.finpulse.test","algorithm":"md5","salted":false}
{"userId":2001,"email":"bob@beta.finpulse.test","algorithm":"md5","salted":false}


qa@finpulse-lab:~$ VERA=$(login vera@alpha.finpulse.test 'Viewer#2026')

qa@finpulse-lab:~$ TOKEN=$VERA api GET /api/v1/admin/password-audit "" \
  "{error,message}"
HTTP 403 {"error":"forbidden","message":"Insufficient permissions"}


qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ api GET /api/v1/users/1001 "" ".passwordHash"
HTTP 200 "bda3b026749ad92d716dc09e775a8369"


qa@finpulse-lab:~$ printf '%s' 'Alpha#2026' | md5sum
bda3b026749ad92d716dc09e775a8369  -
```

The same requests in secure mode:

```console
qa@finpulse-lab:~$ ADMIN=$(login admin@alpha.finpulse.test 'Admin#2026')

qa@finpulse-lab:~$ TOKEN=$ADMIN api GET /api/v1/admin/password-audit "" ".[]"
HTTP 200 {"userId":1001,"email":"alice@alpha.finpulse.test","algorithm":"argon2id","salt
ed":true,"params":"m=19456,t=2,p=1"}
{"userId":1002,"email":"admin@alpha.finpulse.test","algorithm":"argon2id","salted":true,
"params":"m=19456,t=2,p=1"}
{"userId":1003,"email":"vera@alpha.finpulse.test","algorithm":"argon2id","salted":true,"
params":"m=19456,t=2,p=1"}
{"userId":2001,"email":"bob@beta.finpulse.test","algorithm":"argon2id","salted":true,"pa
rams":"m=19456,t=2,p=1"}


qa@finpulse-lab:~$ VERA=$(login vera@alpha.finpulse.test 'Viewer#2026')

qa@finpulse-lab:~$ TOKEN=$VERA api GET /api/v1/admin/password-audit "" \
  "{error,message}"
HTTP 403 {"error":"forbidden","message":"Insufficient permissions"}


qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ api GET /api/v1/users/1001 "" ".passwordHash"
HTTP 200 null


qa@finpulse-lab:~$ printf '%s' 'Alpha#2026' | md5sum
bda3b026749ad92d716dc09e775a8369  -
```

- **Audit as admin:** in vulnerable mode, all four accounts show `"algorithm":"md5","salted":false`. In secure mode, each shows `"algorithm":"argon2id","salted":true,"params":"m=19456,t=2,p=1"`.
- **Audit as viewer (Vera):** `403 Insufficient permissions` in both modes. The audit route is sensitive in itself and is correctly protected.
- **The hash from `GET /users/1001`:** in vulnerable mode the response contains `passwordHash`, and the value is **identical** to the `md5sum` computed locally on `Alpha#2026`. Two bugs confirmed at once: unsalted storage (any common password is found instantly in precomputed tables) and the hash exposed by the API (Chapter 3). In secure mode the field is no longer in the response (`null`).
- **What you must not do:** try to "crack" the hashes of a real system with Hashcat or John the Ripper without explicit written authorisation. In the lab it is not even needed: comparing with the locally computed MD5 is complete proof.
:::

### 2.5 Storage tests you can do without database access

As a tester you usually only have the UI and the API. There are still clear signals observable from the outside:

| Black-box test | Problem signal | What it indicates |
|---|---|---|
| "Forgot password" e-mails you your **current password** | the application can read the password | plaintext storage or reversible encryption (CWE-257) |
| An 80-character password also works with the first 72 + something else at the end | bcrypt without pre-hashing, or silent truncation | bcrypt's undocumented 72-byte limit |
| A 10,000-character password freezes login for a few seconds | cost applied to any length | DoS risk; ask for a reasonable maximum length (e.g. 128) |
| Login with a non-existent account is much faster than with a wrong password | the hash is computed only for existing accounts | timing-based enumeration (S3); secure FinPulse computes a "dummy" hash |
| A "password hint" field is displayed or exported | the hint gives the password away | Adobe 2013 (Bonus) |
| `Password123!` or `Alpha#2026` is accepted as a new password | no breached-password check | ASVS V6; secure FinPulse rejects them (S3) |

::: warning 🕵️ The Tester's Eye: Two accounts, same password
The simplest and most convincing storage test is done on staging, with the team's agreement: you create **two accounts with exactly the same password** and ask a developer (or read yourself, if you have access) the two values in the `users` table. If they are identical, the salt is missing and you have a high-severity finding without having "cracked" anything. If they differ, you check the prefix and the parameters. Note in the report **how** you obtained the values (staging export, query run by the DBA) so it is reproducible, and never copy real production hashes into tickets.
:::

::: info 🧪 Reflection exercise
A team tells you: "Passwords are safe, we encrypt them with AES-256, the strongest algorithm". In three sentences, for a Product Owner, explain why reversible encryption is weaker than a slow salted hash for passwords and which question about the key you ask immediately. Think of the Adobe incident in the Bonus chapter.
:::

## Chapter 3: PII and over-fetching: the response that says too much 📇

::: info 🧠 Perspective
In Session 4 you tested whether a user can access an **object** that does not belong to them (BOLA). Now you test the object's **properties**: even when the user may see the record, may they see **all its fields**? The OWASP API Security Top 10:2023 merged two old problems under one name, **API3:2023 Broken Object Property Level Authorization (BOPLA)**: *excessive data exposure* (the server sends fields the client does not display) and *mass assignment* (the client sends fields it may not change, S4). The first one is the topic of this chapter.
:::

### 3.1 What PII is and why minimisation matters

**PII** (*Personally Identifiable Information*) is any information that identifies a person directly or indirectly: name, e-mail, phone, address, **CNP** (the Romanian personal numeric code), IBAN, IP address, device identifiers. GDPR uses the broader term "personal data" and requires, in Article 5, **data minimisation**: you process only what the purpose needs. For a tester, the principle becomes a checkable rule:

> **Every field in a response must be justified by the screen or the client that uses it.** A field nobody displays is, at best, waste and, at worst, a leak.

The CNP deserves a special mention: in Romania it is a national identifier with a strict regime (it encodes the date of birth, sex and county) and is processed only with a clear legal basis. A CNP appearing in an API response for the profile shown in the corner of the screen is a finding, even for the user's own account.

### 3.2 Over-fetching: what the server sends vs. what the UI shows

![Fig. 5 — Over-fetching: the full database record vs. the response DTO](/images/sessions/security-testing-owasp/sec_s7_en/fig05_overfetching_dto.png)
<span class="image-caption">**Fig. 5** — Over-fetching: the full database record vs. the response DTO:</span>

- On the left, the user's **internal record**: it has everything the server needs, including `passwordHash`, `cnp`, `apiKey`, `tokenVersion`.
- In the middle, **vulnerable** mode: the controller does `res.json(user)`, so it sends the whole object. The UI shows only the name, and the rest is "visible" only in DevTools. Many developers consider this harmless, because "it does not appear on screen anyway".
- On the right, **secure** mode: an explicit **DTO** (*Data Transfer Object*) with three fields (`id`, `displayName`, `role`), built from a list of allowed fields (*allowlist*), not by deleting forbidden fields (*denylist*).
- **The takeaway:** filtering "in the frontend" protects nothing. You test the raw response (DevTools → Network → Response, `curl`, Postman), not the screen.

> 💡 Did you know? The "allowlist, not denylist" rule is the most important one in this chapter. A denylist (`delete user.passwordHash`) inevitably forgets the field added next month (`mfaSecret`, `resetToken`). An allowlist sends only what was explicitly approved; a new field does not reach the response until someone consciously adds it.

### 3.3 Lab: `GET /users/:id`, own account and another tenant

The lab uses the `api` helper from `examples/s7/tools/s7_lib.sh`: it sends the request with the token in `$TOKEN` and prints `HTTP <code>` followed by the compact JSON body, optionally filtered with `jq`. The helper's full code is in section 6.2 and in the session archive; the "raw" equivalent of the first request is `curl -s http://localhost:3000/api/v1/users/1001 -H "Authorization: Bearer $TOKEN" | jq keys`.

::: info 🧪 FinPulse Lab: over-fetching, vulnerable vs. secure
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ api GET /api/v1/users/1001 "" "keys"
HTTP 200 ["alias","apiKey","cnp","creditLimit","displayName","email","id","isVerified","
passwordHash","phone","role","tenantId","tokenVersion"]


qa@finpulse-lab:~$ api GET /api/v1/users/1001 "" \
  "{displayName, cnp, apiKey, creditLimit} | with_entries(select(.value != null))"
HTTP 200 {"displayName":"Alice Popescu","cnp":"2900101000017","apiKey":"fpk_alpha_1001_5
c2e9a71d4","creditLimit":5000}


qa@finpulse-lab:~$ api GET /api/v1/users/2001 "" \
  "{id, email, tenantId, cnp, error, message} | with_entries(select(.value != null))"
HTTP 200 {"id":2001,"email":"bob@beta.finpulse.test","tenantId":"t-beta","cnp":"18809090
00041"}
```

The same requests in secure mode:

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ api GET /api/v1/users/1001 "" "keys"
HTTP 200 ["displayName","id","role"]


qa@finpulse-lab:~$ api GET /api/v1/users/1001 "" \
  "{displayName, cnp, apiKey, creditLimit} | with_entries(select(.value != null))"
HTTP 200 {"displayName":"Alice Popescu"}


qa@finpulse-lab:~$ api GET /api/v1/users/2001 "" \
  "{id, email, tenantId, cnp, error, message} | with_entries(select(.value != null))"
HTTP 404 {"error":"not_found","message":"Resource not found"}
```

- **The response keys:** in vulnerable mode, `GET /users/1001` returns 13 fields, among them `passwordHash`, `cnp`, `apiKey`, `creditLimit`, `isVerified`, `tokenVersion`. In secure mode, exactly three: `displayName`, `id`, `role`.
- **The sensitive values:** in vulnerable mode you see Alice's fictitious CNP and **her API key** (`fpk_alpha_1001_…`). An API key is an authentication secret: whoever holds it can call the API as Alice, with the `X-API-Key` header (Chapter 4).
- **Another tenant:** in vulnerable mode Alice also reads user `2001` (Bob, Org Beta), with e-mail, tenant and CNP: over-fetching **plus** BOLA (S4). In secure mode, `404 Resource not found`, in line with the FinPulse policy "other tenant → 404".
- **The worst case:** Alice, an analyst, requests `GET /users/1002` and receives **the administrator's API key**. With it she becomes administrator. That is how a "display" bug reaches the High severity of the report below.
:::

### 3.4 Where else PII leaks, besides API responses

| Channel | What you look for | How you test |
|---|---|---|
| CSV/PDF exports | extra columns (CNP, full IBAN), exports for another tenant | download the export as each role and compare the columns (S4: `POST /admin/export`) |
| Error messages | e-mails, internal ids, values entered by other users | trigger errors (S2) and look for PII in the body |
| HTTP cache | PII responses kept by the browser or a proxy | the `Cache-Control: no-store` header on authenticated routes (the session mission) |
| Browser storage | tokens, CNP, full profile in `localStorage` | DevTools → Application → Storage |
| Logs and analytics | request bodies, URLs with personal data, e-mails in events | Chapter 4; in production, with the ops team's agreement |
| Notifications and e-mails | full data in the subject or body | the lab's test mailbox (`/__lab/mailbox`, S3) |
| Test environments | unmasked production copies on staging | ask where the test data comes from; ask for synthetic or masked data |

![Photo 3 — The mechanism of a paper shredder, opened up](/images/sessions/security-testing-owasp/photos/sec_s7_shredder.jpg)
<span class="image-caption">**Photo 3** — The mechanism of a paper shredder, opened up. The safest personal data is the data you no longer hold: minimisation and timely deletion reduce the impact of any future incident, including the ones you have not found yet. Source: Raimond Spekking, Wikimedia Commons, licence CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Paper_shredder_-_detail-9831.jpg).</span>

::: warning 🐞 QualiAdept Vulnerability Report
**FP-SEC-701 – `GET /api/v1/users/:id` returns the full record (MD5 password hash, CNP, API key) for any user, from any tenant**

| Field | Value |
|---|---|
| Classification | OWASP A02:2021 / A04:2025 Cryptographic Failures + A01:2021 (BOLA) · API3:2023 BOPLA · CWE-213 Exposure of Sensitive Information Due to Incompatible Policies · CWE-916 · WSTG-INFO-05, WSTG-ATHZ-04 · ASVS 5.0 V14 |
| Severity | **8.6 High** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N` (FIRST calculator) |
| Proposed priority | P1 – escalation to administrator through the exposed API key; PII of all customers |
| Environment | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000` |
| Account used | `tenantA_user` (alice@alpha.finpulse.test, analyst role) |

**Steps to reproduce:**

1. Log in as Alice: `POST /api/v1/auth/login` → keep the token.
2. `GET /api/v1/users/1001` with `Authorization: Bearer <token>`: the response contains `passwordHash` (32 hex, unsalted MD5 of the password), `cnp`, `apiKey`, `creditLimit`.
3. `GET /api/v1/users/2001`: the response contains Bob's record from Org Beta, with CNP and API key.
4. `GET /api/v1/users/1002`: the response contains the administrator's `apiKey`. With Alice's token, `GET /api/v1/admin/password-audit` answers `403`; with the header `X-API-Key: <the administrator's key>`, the same request answers `200` (administrator access, including routes correctly protected by role).

**Expected result:** for the own tenant, only `{"id","displayName","role"}`; for another tenant, `404 {"error":"not_found","message":"Resource not found"}`; no secret (hash, key, token) in any response.

**Actual result:** the full record for any id, including the authentication secrets (evidence: transcripts `s7_02_overfetching` and `s7_01_password_storage`; the Playwright tests *GET /users/:id returns only public fields* and *GET /users/:id of another tenant → 404*, failing in the `vulnerable` project).

**Impact:** high confidentiality (PII and CNP of every user of every tenant) and high integrity (the administrator's API key allows any administrative action). The unsalted MD5 hashes give simple passwords away in seconds, so they also compromise accounts reused on other services.

**Recommended fix:** response DTO with an allowlist (`id`, `displayName`, `role`), tenant scoping in the query (other tenant → 404), API keys stored only as hashes and shown once at creation, rotation of every exposed key, migration of passwords to Argon2id (re-hash at the next login, forced reset for inactive accounts). Regression test: `tests/s7/crypto-logic-ssrf.spec.ts` › *S7 · PII & crypto*.

**Retest:** with `FINPULSE_MODE=secure`, `GET /users/1001` returns three fields, `GET /users/2001` returns `404`, the audit shows Argon2id for every account → **fixed (verified)**.
:::

> 💡 Did you know? The vector has `VI:H` because the exposed API key allows **changes** on behalf of the administrator. If the response contained only the CNP and the e-mail, the correct vector would be `VC:H/VI:N` and the score would drop to **7.1 (High)**. The 1.5-point difference comes from a single field. That is why the report lists exactly the fields found, not "sensitive data".

## Chapter 4: Secrets in URLs and logs 📜

::: info 🧠 Perspective
An API key sent correctly, in a header, stays between client and server. The same key sent in the **query string** (`?api_key=…`) reaches places neither the developer nor the tester sees directly: the browser history, the access logs of the server, proxy and CDN, the `Referer` header sent to other sites, analytics tools, screenshots and tickets. The problem belongs to A02 (sensitive data transmitted insecurely, CWE-598) and to **A09:2021 Security Logging and Monitoring Failures** (A09:2025 Security Logging and Alerting Failures): logs must record security events, but **without** the secrets and personal data in them.
:::

### 4.1 The journey of a URL

![Fig. 6 — Where a secret placed in a URL ends up](/images/sessions/security-testing-owasp/sec_s7_en/fig06_url_leak_paths.png)
<span class="image-caption">**Fig. 6** — Where a secret placed in a URL ends up:</span>

- **The browser** keeps the full URL in its history and in address-bar suggestions; anyone with access to the device sees it.
- **The corporate proxy, load balancer and CDN** usually log the full request line, query string included. The request body and the authentication headers, usually not.
- **The application server** writes the URL to its access log, and the log goes to ELK, Splunk or Datadog, where dozens of people can see it and where it stays for months or years.
- **The `Referer` header**: if the page with the secret in its URL loads an external resource or link, the browser may send the URL (or the origin, depending on `Referrer-Policy`, S2) to the third party.
- **The takeaway:** secrets (API keys, reset tokens, session tokens, passwords) go **only** in headers or the request body, and logs mask sensitive parameters even when someone makes a mistake.

### 4.2 Lab: the API key in the query string and in the access log

FinPulse accepts the API key in the `X-API-Key` header. In vulnerable mode it also accepts it in the query string and writes the full URL to `lab/logs/access.log`; the lab route `GET /__lab/logs/access` shows the last 50 lines. The requests below carry no token (`TOKEN=` empty): authentication happens only through the key.

::: info 🧪 FinPulse Lab: secrets in URLs and logs, vulnerable vs. secure
```console
qa@finpulse-lab:~$ TOKEN= api GET \
  "/api/v1/reports?api_key=fpk_alpha_1001_5c2e9a71d4" "" \
  "{total, error, message} | with_entries(select(.value != null))"
HTTP 200 {"total":3}


qa@finpulse-lab:~$ curl -s -o /dev/null -w "HTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/reports" -H "X-API-Key: fpk_alpha_1001_5c2e9a71d4"
HTTP 200

qa@finpulse-lab:~$ sleep 0.3; curl -s "http://localhost:3000/__lab/logs/access" | \
  grep -F "/api/v1/reports"
2026-12-08T14:47:27.430Z 127.0.0.1 "GET /api/v1/reports?api_key=fpk_alpha_1001_5c2e9a71d
4" 200 0ms
2026-12-08T14:47:27.442Z 127.0.0.1 "GET /api/v1/reports" 200 1ms
```

The same requests in secure mode:

```console
qa@finpulse-lab:~$ TOKEN= api GET \
  "/api/v1/reports?api_key=fpk_alpha_1001_5c2e9a71d4" "" \
  "{total, error, message} | with_entries(select(.value != null))"
HTTP 400 {"error":"bad_request","message":"API keys must be sent in the X-API-Key header
"}


qa@finpulse-lab:~$ curl -s -o /dev/null -w "HTTP %{http_code}\n" \
  "http://localhost:3000/api/v1/reports" -H "X-API-Key: fpk_alpha_1001_5c2e9a71d4"
HTTP 200

qa@finpulse-lab:~$ sleep 0.3; curl -s "http://localhost:3000/__lab/logs/access" | \
  grep -F "/api/v1/reports"
2026-12-08T14:47:27.789Z 127.0.0.1 "GET /api/v1/reports?api_key=***" 400 1ms
2026-12-08T14:47:27.800Z 127.0.0.1 "GET /api/v1/reports" 200 0ms
```

- **The key in the query string:** in vulnerable mode the request succeeds (`200`, Alice's report list). In secure mode, `400` with the clear message `API keys must be sent in the X-API-Key header`: the server explicitly refuses the insecure channel instead of ignoring it.
- **The key in the header:** `200` in both modes. The fix did not break the legitimate integration.
- **The access log:** in vulnerable mode the line contains the key in clear text (`api_key=fpk_alpha_1001_5c2e9a71d4`). In secure mode the same line reads `api_key=***` (the timestamps and durations in the log differ on every run): the `maskSecrets()` function in `lab/src/app.js` masks `api_key`, `token`, `access_token`, `password`, `secret` **before** writing, even though the request is refused anyway.
- **Why masking matters even after the request is refused:** the misbehaving client (an old script, a partner) will keep sending the key in the URL. Without masking, the log collects the key on every attempt.
:::

### 4.3 Log hygiene: what logs must and must not contain

| Must contain (A09) | Must never contain |
|---|---|
| successful and failed logins, with user, IP, time | passwords, even wrong ones (a wrong password is often the right password with a typo) |
| authorisation refusals (`403`, cross-tenant `404`), role changes | session tokens, JWTs, API keys, reset tokens |
| administrative actions (deletions, exports, configuration changes) | CNP, card numbers, full IBAN, medical data |
| server errors with a `correlationId` (S2) | full request bodies with PII |
| financial transactions with id, amount, status | configuration secrets (full environment variables) |

For the tester, a log audit goes in two directions: (1) **is the event there?** You perform a sensitive action (a failed login, a `403`, an export) and ask the team to show you the matching log line; (2) **is it clean?** You search the log for the values you sent: the test password, the key, the test CNP. Both can be automated: the Playwright test *secrets are masked in the access log* in the lab suite does exactly the second check.

::: warning 🕵️ The Tester's Eye: Use "canaries" in your test data
Choose test values that are easy to search for and unique, for example the password `Canary-7f3a!QA` or a known test CNP, and use them in every scenario. At the end, `grep` for them in the staging logs, the exports, the e-mails in the test mailbox and the responses saved by Playwright (`trace.zip`). Any occurrence outside the field where you typed them is a leak. The technique also works for "the secret that appears in the JavaScript bundle": search the `.js` files delivered to the browser for the value of a test key (S2, routes `/.env` and `/actuator/env`).
:::

::: info 🤖 AI Co-pilot – prompt + guardrails
An AI assistant is useful for building the list of **sensitive fields** and **leak channels** from an API contract, without giving it real data:

```text
Role: you are a security tester running a data-minimisation audit (GDPR Art. 5, OWASP API3:2023).
Context: below are the OpenAPI schema of an endpoint and the list of screens that use it.
Task:
1. Classify every response field: Public / Internal / Confidential (PII) / Secret.
2. For each screen, say which fields it actually uses and which are extra (over-fetching).
3. Propose the minimal DTO (allowlist) for each screen.
4. List the channels through which Confidential/Secret fields could leak (logs, exports, cache, URL, e-mail)
   and the concrete test I use to check each channel.
Do not invent fields that are not in the schema. If a field is ambiguous, mark it "to be clarified".
<OPENAPI SCHEMA WITHOUT REAL DATA>
<LIST OF SCREENS>
```

**Guardrails:**

- Paste the **schema**, not real responses: no real CNPs, e-mails, keys, tokens or hashes, not even "as an example".
- The classification proposed by the AI is a hypothesis. The final class is set by the company's data policy and the DPO, not by the model.
- The AI does not see what the server **actually** sends. The conclusion "field X is over-fetching" is confirmed only by a real response from the lab or staging.
:::

## Chapter 5: Business logic: invariants, prices and state machines 🧩

::: info 🧠 Perspective
An automated scanner knows what an SQL injection looks like, but it does not know that a FinPulse order must be approved before payment or that the Pro plan costs 199 EUR. Business-logic flaws (**A04:2021 Insecure Design**, now **A06:2025**) appear when the application does exactly what it was told, but was told too little: it does not check a rule everybody considered "obvious". They are QA's natural territory: in the Manual Testing course you learned equivalence partitioning, boundary values and state transitions. Here you apply exactly the same techniques, with one extra question: **what happens if I do not use the UI?**
:::

### 5.1 Invariants: the rules that must never be broken

An **invariant** is a business rule that holds at every moment, whatever path led there. The first step of logic testing is to write them down explicitly, because they are rarely documented. For FinPulse:

| # | Invariant | How you break it in a test | Route |
|---|---|---|---|
| I1 | The price of an order comes from the catalogue, not from the client | send `unitPrice` and `total` in the body | `POST /orders` |
| I2 | The quantity is an integer between 1 and 100 | `0`, `-3`, `1.5`, `101`, `"2"` | `POST /orders` |
| I3 | An order is paid only after approval | `pay` straight from `draft` or `submitted` | `POST /orders/:id/pay` |
| I4 | Only the administrator approves | `approve` as an analyst | `POST /orders/:id/approve` |
| I5 | Each user pays only their own orders, in their own tenant | `pay` on order `5002` (Org Beta) | `POST /orders/:id/pay` |
| I6 | The wallet balance never becomes negative | withdrawals larger than the balance, **including simultaneous ones** | `POST /wallet/withdraw` |
| I7 | A withdrawn amount is positive and has at most two decimals | `-500`, `0`, `10.005`, `"80"` | `POST /wallet/withdraw` |
| I8 | A coupon applies once per user and only if valid | the same coupon 5 times in parallel, the expired coupon | `POST /coupons/redeem` |
| I9 | The same operation retried is not executed twice | the same withdrawal with the same `Idempotency-Key` | `POST /wallet/withdraw` |

> 💡 Did you know? WSTG has a whole section on business logic (**WSTG-BUSL-01 … 09**): business data validation (01), forging requests (02), integrity checks (03), process timing (04), limits on the number of times a function can be used (05), circumventing work flows (06), defences against application misuse (07) and unexpected uploads (08, 09, covered in S6). The invariants above map directly to 01, 02, 04, 05 and 06.

### 5.2 Price and quantity: who decides?

![Fig. 7 — The trust boundary for price: what the client computes and what the server computes](/images/sessions/security-testing-owasp/sec_s7_en/fig07_price_trust.png)
<span class="image-caption">**Fig. 7** — The trust boundary for price: what the client computes and what the server computes:</span>

- The UI displays the price and the total to inform the user. It is perfectly normal for it to compute them too, for a smooth experience.
- The problem appears when the **server accepts** the values computed by the client. Everything coming from the browser crosses trust boundary TB1 from Session 1 and can be changed: in DevTools, in Postman or with a proxy.
- In **secure** mode the client sends only `sku` and `quantity`. The server takes the price from the catalogue, validates the quantity and computes the total; any `unitPrice` or `total` sent is **ignored**.
- **The takeaway:** the test is not "can I change the price in the form?" but "what does the server do when it receives a price it should never have received?".

::: info 🧪 FinPulse Lab: client-controlled price and quantity, vulnerable vs. secure
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ api POST /api/v1/orders \
  '{"items":[{"sku":"FP-PLAN-PRO","quantity":1}]}' "{id, status, total}"
HTTP 201 {"id":5003,"status":"draft","total":199}


qa@finpulse-lab:~$ api POST /api/v1/orders \
  '{"items":[{"sku":"FP-PLAN-PRO","quantity":1,"unitPrice":0.01}],"total":0.01}' \
  "{id, items, total, error, message} | with_entries(select(.value != null))"
HTTP 201 {"id":5004,"items":[{"sku":"FP-PLAN-PRO","quantity":1,"unitPrice":0.01}],"total
":0.01}


qa@finpulse-lab:~$ api POST /api/v1/orders \
  '{"items":[{"sku":"FP-PLAN-BASIC","quantity":-3}]}' \
  "{id, total, error, message} | with_entries(select(.value != null))"
HTTP 201 {"id":5005,"total":-147}


qa@finpulse-lab:~$ api POST /api/v1/orders \
  '{"items":[{"sku":"FP-PLAN-BASIC","quantity":1.5}]}' \
  "{id, total, error, message} | with_entries(select(.value != null))"
HTTP 201 {"id":5006,"total":73.5}


qa@finpulse-lab:~$ api POST /api/v1/orders \
  '{"items":[{"sku":"FP-PLAN-GOLD","quantity":1}]}' "{error, message}"
HTTP 400 {"error":"bad_request","message":"Unknown sku: FP-PLAN-GOLD"}
```

The same requests in secure mode:

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ api POST /api/v1/orders \
  '{"items":[{"sku":"FP-PLAN-PRO","quantity":1}]}' "{id, status, total}"
HTTP 201 {"id":5003,"status":"draft","total":199}


qa@finpulse-lab:~$ api POST /api/v1/orders \
  '{"items":[{"sku":"FP-PLAN-PRO","quantity":1,"unitPrice":0.01}],"total":0.01}' \
  "{id, items, total, error, message} | with_entries(select(.value != null))"
HTTP 201 {"id":5004,"items":[{"sku":"FP-PLAN-PRO","quantity":1,"unitPrice":199}],"total"
:199}


qa@finpulse-lab:~$ api POST /api/v1/orders \
  '{"items":[{"sku":"FP-PLAN-BASIC","quantity":-3}]}' \
  "{id, total, error, message} | with_entries(select(.value != null))"
HTTP 400 {"error":"bad_request","message":"quantity must be an integer between 1 and 100
"}


qa@finpulse-lab:~$ api POST /api/v1/orders \
  '{"items":[{"sku":"FP-PLAN-BASIC","quantity":1.5}]}' \
  "{id, total, error, message} | with_entries(select(.value != null))"
HTTP 400 {"error":"bad_request","message":"quantity must be an integer between 1 and 100
"}


qa@finpulse-lab:~$ api POST /api/v1/orders \
  '{"items":[{"sku":"FP-PLAN-GOLD","quantity":1}]}' "{error, message}"
HTTP 400 {"error":"bad_request","message":"Unknown sku: FP-PLAN-GOLD"}
```

- **The reference order** (Pro, quantity 1): `201`, `total: 199` in both modes. You always need a positive case, so you know the differences below come from the payload, not from an environment problem.
- **The tampered price** (`unitPrice: 0.01`, `total: 0.01`): in vulnerable mode the order is created with the client's price, **0.01 EUR** for a 199 EUR plan. In secure mode the order is created, but with the catalogue price (`199`): the extra fields are silently ignored. Both "secure" behaviours are acceptable (ignore or `400`); what matters is that the final price never comes from the client.
- **The negative quantity** (`-3`): in vulnerable mode the total becomes **negative** (`-147`), i.e. an order that "pays" the customer. In secure mode, `400 quantity must be an integer between 1 and 100`.
- **The fractional quantity** (`1.5`): in vulnerable mode, `73.5`; in secure mode, the same `400`. The boundary values from the Manual Testing course (0, 1, 100, 101, negative, decimal, text) are security payloads here.
- **Unknown SKU:** `400 Unknown sku: FP-PLAN-GOLD` in both modes. Validation of the product's existence was already there; what was missing was validation of the business **values**.
:::

::: warning 🐞 QualiAdept Vulnerability Report
**FP-SEC-702 – `POST /api/v1/orders` accepts the unit price and total sent by the client; a 199 EUR plan can be ordered for 0.01 EUR**

| Field | Value |
|---|---|
| Classification | OWASP A04:2021 / A06:2025 Insecure Design · CWE-602 Client-Side Enforcement of Server-Side Security · CWE-20 · WSTG-BUSL-01, WSTG-BUSL-02 · ASVS 5.0 V2 |
| Severity | **7.1 High** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:N/VI:H/VA:N/SC:N/SI:N/SA:N` |
| Proposed priority | P1 – direct financial loss, exploitable by any authenticated customer |
| Environment | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000` |
| Account used | `tenantA_user` (alice@alpha.finpulse.test) |

**Steps to reproduce:**

1. Log in as Alice.
2. `POST /api/v1/orders` with `{"items":[{"sku":"FP-PLAN-PRO","quantity":1,"unitPrice":0.01}],"total":0.01}`.
3. Observe the `201` response: `items[0].unitPrice = 0.01`, `total = 0.01`.
4. Variant: `{"items":[{"sku":"FP-PLAN-BASIC","quantity":-3}]}` → `201` with `total = -147`.

**Expected result:** the unit price comes from the catalogue (`FP-PLAN-PRO` = 199), the total is computed by the server; quantities outside 1–100 or not integers get `400`.

**Actual result:** the server uses the client's values (transcript `s7_04_price_tampering`; tests *client-supplied unitPrice / total are ignored* and *quantity 0 / -3 / 1.5 is rejected*, failing in the `vulnerable` project).

**Impact:** any customer buys any plan at a price of their choosing; negative quantities produce orders with a negative total (a credit in the customer's favour if the refund flow relies on the total). The integrity of financial data is compromised.

**Recommended fix:** input DTO with only `sku` and `quantity`; price from the catalogue; type and range validation for the quantity (integer 1–100); total computed only on the server and recomputed at every transition (submit, pay); alert on any order with a total ≤ 0.

**Retest:** with `FINPULSE_MODE=secure`, the order with `unitPrice: 0.01` has `total: 199`, quantities `0`, `-3`, `1.5` get `400` → **fixed (verified)**.
:::

### 5.3 The order state machine

![Fig. 8 — The state machine of a FinPulse order: allowed transitions and the vulnerable shortcut](/images/sessions/security-testing-owasp/sec_s7_en/fig08_order_state_machine.png)
<span class="image-caption">**Fig. 8** — The state machine of a FinPulse order: allowed transitions and the vulnerable shortcut:</span>

- The correct flow has four states: `draft` → (`submit`, the owner) → `submitted` → (`approve`, **admin only**) → `approved` → (`pay`, the owner) → `paid`.
- Each transition has **two** conditions: the right current state and the right actor. A disallowed transition gets `409 invalid_state`, a disallowed actor gets `403`, an order of another tenant `404`.
- In **vulnerable** mode, `pay` only checks that the order is not already `paid`: payment works straight from `draft` or `submitted`, and approval becomes optional. This is exactly the "step 4 without steps 2 and 3" scenario on the session page in the LMS (onboarding without KYC).
- **The takeaway:** you test the state machine as a table: for every state × every action × every role, what is the expected response? The state-transition diagram from the Manual Testing course becomes a table of 4 × 3 × 3 cases here.

::: info 🧪 FinPulse Lab: paying without approval, vulnerable vs. secure
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ ADMIN=$(login admin@alpha.finpulse.test 'Admin#2026')

qa@finpulse-lab:~$ ORDER=$(curl -s -X POST "http://localhost:3000/api/v1/orders" \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"items":[{"sku":"FP-PLAN-BASIC","quantity":1}]}' | jq -r .id); echo \
  "ORDER=$ORDER"
ORDER=5003

qa@finpulse-lab:~$ api POST /api/v1/orders/$ORDER/submit "" "{id, status}"
HTTP 200 {"id":5003,"status":"submitted"}


qa@finpulse-lab:~$ api POST /api/v1/orders/$ORDER/approve "" "{error, message}"
HTTP 403 {"error":"forbidden","message":"Insufficient permissions"}


qa@finpulse-lab:~$ api POST /api/v1/orders/$ORDER/pay "" \
  "{id, status, charged, error, message} | with_entries(select(.value != null))"
HTTP 200 {"id":5003,"status":"paid","charged":49}


qa@finpulse-lab:~$ TOKEN=$ADMIN api POST /api/v1/orders/$ORDER/approve "" \
  "{id, status, approvedBy, error, message} | with_entries(select(.value != null))"
HTTP 409 {"error":"invalid_state","message":"Cannot approve an order in state paid"}


qa@finpulse-lab:~$ api POST /api/v1/orders/$ORDER/pay "" \
  "{id, status, charged, error, message} | with_entries(select(.value != null))"
HTTP 409 {"error":"invalid_state","message":"Cannot pay an order in state paid"}


qa@finpulse-lab:~$ api POST /api/v1/orders/5002/pay "" \
  "{id, tenantId, status, error, message} | with_entries(select(.value != null))"
HTTP 200 {"id":5002,"tenantId":"t-beta","status":"paid"}
```

The same requests in secure mode:

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ ADMIN=$(login admin@alpha.finpulse.test 'Admin#2026')

qa@finpulse-lab:~$ ORDER=$(curl -s -X POST "http://localhost:3000/api/v1/orders" \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d \
  '{"items":[{"sku":"FP-PLAN-BASIC","quantity":1}]}' | jq -r .id); echo \
  "ORDER=$ORDER"
ORDER=5003

qa@finpulse-lab:~$ api POST /api/v1/orders/$ORDER/submit "" "{id, status}"
HTTP 200 {"id":5003,"status":"submitted"}


qa@finpulse-lab:~$ api POST /api/v1/orders/$ORDER/approve "" "{error, message}"
HTTP 403 {"error":"forbidden","message":"Insufficient permissions"}


qa@finpulse-lab:~$ api POST /api/v1/orders/$ORDER/pay "" \
  "{id, status, charged, error, message} | with_entries(select(.value != null))"
HTTP 409 {"error":"invalid_state","message":"Cannot pay an order in state submitted"}


qa@finpulse-lab:~$ TOKEN=$ADMIN api POST /api/v1/orders/$ORDER/approve "" \
  "{id, status, approvedBy, error, message} | with_entries(select(.value != null))"
HTTP 200 {"id":5003,"status":"approved","approvedBy":1002}


qa@finpulse-lab:~$ api POST /api/v1/orders/$ORDER/pay "" \
  "{id, status, charged, error, message} | with_entries(select(.value != null))"
HTTP 200 {"id":5003,"status":"paid","charged":49}


qa@finpulse-lab:~$ api POST /api/v1/orders/5002/pay "" \
  "{id, tenantId, status, error, message} | with_entries(select(.value != null))"
HTTP 404 {"error":"not_found","message":"Resource not found"}
```

- **Approval as an analyst:** `403 Insufficient permissions` in both modes. The role check existed; the **state** check was missing.
- **Payment without approval:** in vulnerable mode, `200` with `status: paid` and `charged: 49`, although the order was only `submitted`. In secure mode, `409 {"error":"invalid_state","message":"Cannot pay an order in state submitted"}`.
- **The correct path in secure mode:** the administrator approves (`approvedBy: 1002`), then Alice pays → `200 paid`. In vulnerable mode the later approval gets `409 Cannot approve an order in state paid`: the order "jumped" over a step it can no longer go through.
- **Another tenant's order** (`5002`, Org Beta, `submitted`): in vulnerable mode Alice **pays** it (BOLA on an action, not only on a read). In secure mode, `404`. This is one of the tests of the session mission.
:::

### 5.4 Other logic flaws you look for in any financial application

- **Rounding and decimals**: a `10.005` withdrawal rounded differently at check and at write; prices with three decimals; repeated currency conversions (there and back) that "create" money.
- **Coupons and discounts**: applying the same coupon several times, combining exclusive coupons, expired coupons (FinPulse: `BLACKFRIDAY25` → `400 Coupon expired`), a discount applied after the tax calculation.
- **Refunds**: a refund larger than the payment, refunding an unpaid order, a refund followed by cancelling the refund.
- **Limits**: a daily limit checked on individual requests rather than on their sum; a credit limit changeable through mass assignment (S4: `creditLimit`).
- **Multi-step flows**: replaying a step already done (double confirmation), skipping the verification step (KYC, 2FA), going back to an earlier step after the price changed.
- **Time**: an offer valid "until midnight" in which time zone? Tokens and coupons checked against the client's clock.

::: warning 🕵️ The Tester's Eye: Write the logic test before you have the bug
For each invariant in table 5.1, write an automated test that describes the **correct** behaviour (the expected status and error body), exactly as the FinPulse suite does with `knownVulnerability()`. Logic tests are the most valuable security regression tests: no scanner finds these bugs, and an "innocent" refactoring (moving the price calculation into a new service, for example) can reintroduce them at any time.
:::

## Chapter 6: Race conditions and TOCTOU ⏱️

::: info 🧠 Perspective
So far you have tested requests **one at a time**. Many applications are correct in that model and wrong as soon as two requests arrive at the same time. A **race condition** (CWE-362) appears when the result depends on the order in which concurrent operations interleave. The classic variant in web applications is **TOCTOU** (*Time-Of-Check to Time-Of-Use*, CWE-367): the server **checks** a condition ("the balance is sufficient", "the coupon has not been used"), then, after a pause however short, **acts** on the check, which has meanwhile become false. The OWASP classification is A04:2021 / A06:2025 (design), because the fix lies in how the operation is designed, not in a missing validation.
:::

### 6.1 The race window

![Fig. 9 — The TOCTOU window: five 80 EUR withdrawals from a 100 EUR balance](/images/sessions/security-testing-owasp/sec_s7_en/fig09_race_timeline.png)
<span class="image-caption">**Fig. 9** — The TOCTOU window: five 80 EUR withdrawals from a 100 EUR balance:</span>

- Each request performs three steps: **(1) read** the balance, **(2) check** `80 ≤ balance`, **(3) write** the new balance. Between (2) and (3), vulnerable FinPulse waits 150 ms, simulating the call to the partner bank.
- All five requests arrive within the first milliseconds, so **all** of them read the balance `100` and **all** of them pass the check, before the first one writes `20`.
- The writes then follow one another: `20`, `-60`, `-140`, `-220`, `-300`. Five successful withdrawals, 400 EUR paid out of a 100 EUR balance.
- **The takeaway:** the race window does not need to be 150 ms for the bug to exist. In real systems it is a few milliseconds, and modern testing techniques (requests sent "in the same packet") make it exploitable even then.

![Photo 4 — Two cars at the finish line, inches apart](/images/sessions/security-testing-owasp/photos/sec_s7_photofinish.jpg)
<span class="image-caption">**Photo 4** — Two cars at the finish line, inches apart (NASCAR Sprint Cup practice, June 2008). In a race condition, "who arrived first" decides the outcome, and a server without synchronisation has no referee looking at the photo finish. Source: Dave Hogg, Wikimedia Commons, licence CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Photo_Finish.jpg).</span>

### 6.2 The tools: parallel requests, under control

To test a race you must send the requests **simultaneously**, not one after another: a simple `for` loop sends them sequentially and never opens the window. You have three free options:

| Tool | How you send in parallel | Notes |
|---|---|---|
| `curl` + bash | background processes (`&`) and `wait` | simple, enough for windows of tens of milliseconds |
| Playwright / Node | `Promise.all([...])` with `request.post` | ideal for regression tests in CI |
| Burp Suite Community | Repeater → tab group → *Send group in parallel* | the "single-packet" technique reduces network jitter (published by James Kettle, PortSwigger, 2023) |

In the lab we use the helpers from `examples/s7/tools/s7_lib.sh`. The `parallel` function starts N `curl` processes in the background, waits for all of them and prints the code and body of each response. It has a fixed limit of 10 requests: it is a **concurrency** test, not a load test. (The comments and messages inside the script are in Romanian, as in the course repository.)

```bash
#!/usr/bin/env bash
# QualiAdept · Security Testing (OWASP) · Session 7 · lab helpers (examples/s7/tools/s7_lib.sh)
# ⚖️ Local FinPulse lab only (default BASE http://localhost:3000). Requires curl and jq.
BASE="${BASE:-http://localhost:3000}"

# api METHOD PATH [JSON] [JQ_FILTER]
#   sends the request with the token in $TOKEN and prints "HTTP <code> <compact JSON body>"
api() {
  local method="$1" path="$2" data="${3:-}" filter="${4:-.}" out code
  out=$(mktemp)
  local args=(-g -s -o "$out" -w '%{http_code}' -X "$method" "$BASE$path")
  [ -n "${TOKEN:-}" ] && args+=(-H "Authorization: Bearer $TOKEN")
  [ -n "$data" ] && args+=(-H 'Content-Type: application/json' -d "$data")
  code=$(curl "${args[@]}")
  printf 'HTTP %s ' "$code"
  jq -c "$filter" "$out" 2>/dev/null || cat "$out"
  echo
  rm -f "$out"
}

# parallel N PATH JSON [HEADER]
#   sends N identical POST requests SIMULTANEOUSLY and prints the code + body of each
#   (a concurrency test, not a load test: at most 10 requests)
parallel() {
  local n="$1" path="$2" data="$3" extra="${4:-}" dir i
  [ "$n" -le 10 ] || { echo 'at most 10 requests: a concurrency test, not a load test'; return 1; }
  dir=$(mktemp -d)
  for i in $(seq 1 "$n"); do
    curl -s -o "$dir/$i.json" -w '%{http_code}' -X POST "$BASE$path" \
      -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
      ${extra:+-H "$extra"} -d "$data" > "$dir/$i.code" &
  done
  wait
  for i in $(seq 1 "$n"); do printf '#%s HTTP %s %s\n' "$i" "$(cat "$dir/$i.code")" "$(cat "$dir/$i.json")"; done
  rm -rf "$dir"
}

# preview URL  → GET /api/v1/link-preview?url=URL (any role); prints only the useful fields
preview() {
  api GET "/api/v1/link-preview?url=$1" '' \
    '{status, title, location, bodySnippet: (.bodySnippet // null | if . then .[0:110] else . end), redirects, error, message} | with_entries(select(.value != null))'
}

# webhook URL  → POST /api/v1/webhooks/test {"url": URL} (admin only)
webhook() {
  api POST /api/v1/webhooks/test "{\"url\":\"$1\"}" \
    '{status, contentType, bodySnippet, error, message} | with_entries(select(.value != null))'
}
```

::: danger ⚖️ Authorised environments only
Concurrency tests on a real system can create real transactions, lock accounts and trigger fraud alerts. You run them only on staging or the lab, with test accounts, after informing the team, with at most a few simultaneous requests and with a clean-up plan (data reset). A script sending hundreds of requests per second is no longer a race test, it is an unauthorised load test.
:::

### 6.3 Lab: withdrawals and coupons in parallel

::: info 🧪 FinPulse Lab: race conditions, vulnerable vs. secure
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ api GET /api/v1/wallet
HTTP 200 {"balance":100,"currency":"EUR"}


qa@finpulse-lab:~$ parallel 5 /api/v1/wallet/withdraw '{"amount":80}'
#1 HTTP 200 {"status":"ok","withdrawn":80,"balance":20}
#2 HTTP 200 {"status":"ok","withdrawn":80,"balance":-140}
#3 HTTP 200 {"status":"ok","withdrawn":80,"balance":-220}
#4 HTTP 200 {"status":"ok","withdrawn":80,"balance":-300}
#5 HTTP 200 {"status":"ok","withdrawn":80,"balance":-60}

qa@finpulse-lab:~$ api GET /api/v1/wallet
HTTP 200 {"balance":-300,"currency":"EUR"}


qa@finpulse-lab:~$ parallel 5 /api/v1/coupons/redeem '{"code":"WELCOME50"}'
#1 HTTP 200 {"message":"Coupon applied","credit":50,"balance":-250}
#2 HTTP 200 {"message":"Coupon applied","credit":50,"balance":-200}
#3 HTTP 200 {"message":"Coupon applied","credit":50,"balance":-100}
#4 HTTP 200 {"message":"Coupon applied","credit":50,"balance":-150}
#5 HTTP 200 {"message":"Coupon applied","credit":50,"balance":-50}

qa@finpulse-lab:~$ api GET /api/v1/wallet
HTTP 200 {"balance":-50,"currency":"EUR"}


qa@finpulse-lab:~$ lab_reset

qa@finpulse-lab:~$ api POST /api/v1/wallet/withdraw '{"amount":-500}'
HTTP 200 {"status":"ok","withdrawn":-500,"balance":600}


qa@finpulse-lab:~$ lab_reset

qa@finpulse-lab:~$ parallel 1 /api/v1/wallet/withdraw '{"amount":30}' \
  "Idempotency-Key: retry-0001"
#1 HTTP 200 {"status":"ok","withdrawn":30,"balance":70}

qa@finpulse-lab:~$ parallel 1 /api/v1/wallet/withdraw '{"amount":30}' \
  "Idempotency-Key: retry-0001"
#1 HTTP 200 {"status":"ok","withdrawn":30,"balance":40}

qa@finpulse-lab:~$ api GET /api/v1/wallet
HTTP 200 {"balance":40,"currency":"EUR"}
```

The same requests in secure mode:

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ api GET /api/v1/wallet
HTTP 200 {"balance":100,"currency":"EUR"}


qa@finpulse-lab:~$ parallel 5 /api/v1/wallet/withdraw '{"amount":80}'
#1 HTTP 200 {"status":"ok","withdrawn":80,"balance":20}
#2 HTTP 409 {"error":"insufficient_funds","message":"Insufficient funds"}
#3 HTTP 409 {"error":"insufficient_funds","message":"Insufficient funds"}
#4 HTTP 409 {"error":"insufficient_funds","message":"Insufficient funds"}
#5 HTTP 409 {"error":"insufficient_funds","message":"Insufficient funds"}

qa@finpulse-lab:~$ api GET /api/v1/wallet
HTTP 200 {"balance":20,"currency":"EUR"}


qa@finpulse-lab:~$ parallel 5 /api/v1/coupons/redeem '{"code":"WELCOME50"}'
#1 HTTP 200 {"message":"Coupon applied","credit":50,"balance":70}
#2 HTTP 409 {"error":"already_redeemed","message":"Coupon already redeemed"}
#3 HTTP 409 {"error":"already_redeemed","message":"Coupon already redeemed"}
#4 HTTP 409 {"error":"already_redeemed","message":"Coupon already redeemed"}
#5 HTTP 409 {"error":"already_redeemed","message":"Coupon already redeemed"}

qa@finpulse-lab:~$ api GET /api/v1/wallet
HTTP 200 {"balance":70,"currency":"EUR"}


qa@finpulse-lab:~$ lab_reset

qa@finpulse-lab:~$ api POST /api/v1/wallet/withdraw '{"amount":-500}'
HTTP 400 {"error":"bad_request","message":"amount must be a positive number with at most
 2 decimals (max 10000)"}


qa@finpulse-lab:~$ lab_reset

qa@finpulse-lab:~$ parallel 1 /api/v1/wallet/withdraw '{"amount":30}' \
  "Idempotency-Key: retry-0001"
#1 HTTP 200 {"status":"ok","withdrawn":30,"balance":70}

qa@finpulse-lab:~$ parallel 1 /api/v1/wallet/withdraw '{"amount":30}' \
  "Idempotency-Key: retry-0001"
#1 HTTP 200 {"status":"ok","withdrawn":30,"balance":70}

qa@finpulse-lab:~$ api GET /api/v1/wallet
HTTP 200 {"balance":70,"currency":"EUR"}
```

- **Five simultaneous 80 EUR withdrawals:** in vulnerable mode, in the CI run quoted here all five get `200` and the final balance is `-300` (= 100 − 5 × 80). The numbers `#1…#5` are the order in which the requests were **started**, while the `balance` field of each response shows when that request **wrote**: the request showing `20` wrote first, the one showing `-300` last. The two orders do not match, and the `balance` value on each line differs on every run (the final total does not). In secure mode **exactly one** gets `200` (`balance: 20`), the other four `409 Insufficient funds`, and the final balance is `20`; which of `#1…#5` wins also differs from run to run.
- **The `WELCOME50` coupon applied five times at once:** in vulnerable mode the coupon is applied five times (each request checks "not used yet", then waits): the balance rises from `-300` to `-50` (+5 × 50). In secure mode, a single application (`credit: 50`, balance `20` → `70`); the other four get `409 Coupon already redeemed`.
- **The negative amount** (`-500`): in vulnerable mode, "withdrawing" a negative amount is a **deposit** (`balance: 600`). In secure mode, `400 amount must be a positive number with at most 2 decimals (max 10000)`. It is not a race, but you test it on the same route: validating the amount is the first invariant of any financial operation.
- **Retry with the same `Idempotency-Key`:** in vulnerable mode the header is ignored and the withdrawal runs twice (the balance drops to `40`). In secure mode the second request gets **the same response** as the first (`withdrawn: 30`, `balance: 70`), and the balance stays at `70`. The server also adds the `Idempotent-Replayed: true` header, which the `parallel` helper does not print (it shows only the code and the body); you see it with `curl -i`.
:::

> 💡 Did you know? The `balance` values in the parallel responses and their order differ on every run: they depend on how quickly the `curl` processes start. On a slow CI runner, one of the five requests may even arrive after the first write and get `409`. That is why the race test checks the **invariant** (at most one success, balance ≥ 0), not a fixed number of successes in vulnerable mode, and is repeated 2–3 times before declaring "there is no race".

### 6.4 The fix: the atomic operation and the idempotency key

![Fig. 10 — Three fixes for TOCTOU: atomic update, locking, idempotency](/images/sessions/security-testing-owasp/sec_s7_en/fig10_atomic_idempotency.png)
<span class="image-caption">**Fig. 10** — Three fixes for TOCTOU: atomic update, locking, idempotency:</span>

- **The atomic conditional update:** the check and the write become a single database operation, for example `UPDATE wallets SET balance = balance - :amount WHERE user_id = :id AND balance >= :amount`, followed by a check of the number of modified rows (0 → `409`). There is no "in between" any more.
- **Row locking** in a transaction (`SELECT … FOR UPDATE`) or a uniqueness constraint (the key `(user_id, coupon_code)` in the redemptions table: the second insert fails at database level).
- **The idempotency key:** the client sends an `Idempotency-Key` unique per operation; the server stores the result of the first execution and returns it on any replay with the same key. It protects against retries (unstable network, double click), not against two **different** simultaneous operations, so it is combined with the atomic update.
- **The takeaway:** secure FinPulse makes the reservation (decreasing the balance, marking the coupon) **before** any `await`, i.e. before the slow call to the bank. In a single Node.js process, code with no `await` between the check and the write cannot be interrupted; in an application with several instances, the database gives the same guarantee.

![Photo 5 — A turnstile at Slussen metro station in Stockholm](/images/sessions/security-testing-owasp/photos/sec_s7_turnstile.jpg)
<span class="image-caption">**Photo 5** — A turnstile at Slussen metro station in Stockholm. The turnstile checks the ticket and lets exactly one person through in the same movement: the check and the action are atomic. A "TOCTOU" turnstile would validate the ticket, wait a second and only then turn, while the whole queue walked through. Source: Leo Johannes, Wikimedia Commons, licence public domain (https://commons.wikimedia.org/wiki/File:Turnstile_in_Stockholm_Metro_station_in_Slussen-1.jpg).</span>

### 6.5 The Playwright regression test

The test in the lab suite (`security-tests/tests/s7/crypto-logic-ssrf.spec.ts`) sends the five requests with `Promise.all` and checks the full invariant, not just the codes:

```typescript
test('race: 5 parallel withdrawals of 80 from 100 → exactly one succeeds', async ({ lab, request, labMode }) => {
  knownVulnerability(labMode, 'A04 TOCTOU double spend');
  const h = await lab.as(USERS.alice);
  const results = await Promise.all(Array.from({ length: 5 }, () => request.post('/api/v1/wallet/withdraw', { headers: h, data: { amount: 80 } })));
  const statuses = results.map((r) => r.status()).sort();
  expect(statuses).toEqual([200, 409, 409, 409, 409]);
  expect(await (await request.get('/api/v1/wallet', { headers: h })).json()).toEqual({ balance: 20, currency: 'EUR' });
});
```

- `Promise.all` starts all the requests before waiting for any response: that is what opens the race window.
- The assertion on the sorted codes requires exactly one `200` and four `409`s; the second assertion checks the final balance (`20`). Both are needed: a server answering `409` to everyone would pass the first check and fail the second.
- In the `vulnerable` project the test is marked `knownVulnerability(labMode, 'A04 TOCTOU double spend')` and fails "as expected"; in the `secure` project it must pass on every run.

::: warning 🐞 QualiAdept Vulnerability Report
**FP-SEC-703 – Race condition (TOCTOU) in `POST /api/v1/wallet/withdraw`: simultaneous requests withdraw the same balance several times**

| Field | Value |
|---|---|
| Classification | OWASP A04:2021 / A06:2025 Insecure Design · CWE-367 TOCTOU Race Condition · CWE-362 · WSTG-BUSL-04, WSTG-BUSL-05 · ASVS 5.0 V2 |
| Severity | **6.0 Medium** · `CVSS:4.0/AV:N/AC:L/AT:P/PR:L/UI:N/VC:N/VI:H/VA:N/SC:N/SI:N/SA:N` |
| Proposed priority | **P1** – direct financial loss; see the note below on severity vs. priority |
| Environment | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000` |
| Account used | `tenantA_user` (alice@alpha.finpulse.test), initial balance 100.00 EUR |

**Steps to reproduce:**

1. `POST /__lab/reset`; log in as Alice; `GET /api/v1/wallet` → `balance: 100`.
2. Send 5 simultaneous `POST /api/v1/wallet/withdraw` requests with `{"amount":80}` (`parallel 5 /api/v1/wallet/withdraw '{"amount":80}'` or the Playwright test *race: 5 parallel withdrawals…*).
3. Count the `200` responses and read the balance.

**Expected result:** exactly one `200` (`balance: 20`), four `409 {"error":"insufficient_funds","message":"Insufficient funds"}`, final balance `20`.

**Actual result:** several `200` responses (in the lab run, all five), negative final balance (`-300`). The same pattern on `POST /coupons/redeem` (the `WELCOME50` coupon applied several times).

**Impact:** a customer withdraws the same money several times (*double spend*); with coupons, unlimited credit. Exploitation needs only a script with parallel requests.

**Recommended fix:** check and write in a single atomic operation (`UPDATE … WHERE balance >= :amount` + row count), reservation of funds before the external call, a uniqueness constraint for coupon redemption, a mandatory `Idempotency-Key` for financial operations, an alert on negative balances. Regression test in CI, run several times.

**Retest:** with `FINPULSE_MODE=secure`: one `200`, four `409`, balance `20`; the coupon applies once; a retry with the same key does not double the withdrawal → **fixed (verified)**.
:::

> 💡 Did you know? CVSS 4.0 treats "a race condition must be won" as **Attack Requirements: Present** (`AT:P`), which lowers the score to 6.0 Medium. Technical severity is not business priority, though: a direct, easily automated financial loss deserves **P1** even with a Medium score. The QualiAdept report has separate fields for both precisely so you can say so explicitly, with arguments, instead of "inflating" the CVSS vector.

::: info 🧪 Reflection exercise
The team proposes a rate limit as the fix for FP-SEC-703: "at most one withdrawal per second per user". Explain why that is not enough (think of two users sharing the same company account and of requests sent in the same millisecond) and what role the rate limit can still play as a complementary measure.
:::

## Chapter 7: SSRF: the server that makes requests for you 📡

::: info 🧠 Perspective
In Session 1 you drew the trust boundaries of FinPulse. One of them is almost invisible: the boundary between the **application server** and the **internal network** around it (database, cache, admin services, the cloud's metadata service). From the Internet you cannot get there. The server can, and if a feature asks it to download a URL chosen by the user, the attacker can "borrow" the server's position. That is **SSRF** (*Server-Side Request Forgery*, CWE-918): **A10:2021**, merged into **A01:2025 Broken Access Control**, because the effect is precisely a breach of network access control, and **API7:2023** in the OWASP API Security Top 10.
:::

### 7.1 Where SSRF appears and what it can reach

![Fig. 11 — The path of an SSRF request: from the attacker, through FinPulse, into the internal network](/images/sessions/security-testing-owasp/sec_s7_en/fig11_ssrf_path.png)
<span class="image-caption">**Fig. 11** — The path of an SSRF request: from the attacker, through FinPulse, into the internal network:</span>

- **(1)** The attacker, authenticated as an ordinary user, submits a URL through a legitimate feature: a link preview, a webhook test, an "import from URL", an avatar loaded from an address, an HTML → PDF export that loads images.
- **(2)** The FinPulse server makes the request **from inside** the network, with its own identity and access.
- **(3)** Typical targets: `127.0.0.1` (admin services listening only locally), the private networks `10/8`, `172.16/12`, `192.168/16` (databases, Redis, Elasticsearch, internal dashboards) and **`169.254.169.254`**, the cloud metadata service, which hands out the machine role's temporary credentials.
- **(4)** The response comes back to the attacker, in full (*classic SSRF*, as in FinPulse) or only as a difference in time or status code (*blind SSRF*).
- **The takeaway:** any parameter containing a URL, a host name, an IP or a path to an external resource is an SSRF candidate and belongs in the Attack Surface Matrix from Session 1.

> 💡 Did you know? Metadata services gained protections precisely because of SSRF. AWS **IMDSv2** first requires a token obtained with a `PUT` request to `/latest/api/token` and then the `X-aws-ec2-metadata-token` header on every read; Google Cloud requires the `Metadata-Flavor: Google` header and Azure the `Metadata: true` header. An SSRF that only controls the URL of a `GET` request cannot add them. They are very good defence-in-depth measures, but they do not replace destination validation in the application: SSRF also reaches the rest of the internal network, not only metadata.

### 7.2 The FinPulse SSRF lab in short

The lab **never goes out to the network**. The file `lab/src/ssrf.js` contains a fake DNS resolver: `localhost`, `localtest.me` and `*.nip.io` names with an embedded IP resolve to loopback, `169.254.169.254` and `metadata.google.internal` lead to a **simulated** metadata service (`/__lab/metadata/...`, fake key `ASIAFAKEFINPULSE0001`), private networks produce a simulated timeout, and any other host gets a locally generated "external" page (*Example external page*). You therefore have a realistic environment where you can do everything an attacker does, without touching anything outside your laptop.

| Route | Who may call it | What it does |
|---|---|---|
| `GET /api/v1/link-preview?url=` | any authenticated user | downloads the URL and returns `status`, `title`, `bodySnippet` (≤ 400 characters) |
| `POST /api/v1/webhooks/test` `{"url"}` | `admin` only (in both modes) | sends a test request to the webhook URL and returns the response |

### 7.3 Lab: link previews

The `preview` helper in `s7_lib.sh` calls `GET /api/v1/link-preview?url=<URL>` with Alice's token and keeps only the useful fields (`status`, `title`, `location`, the start of `bodySnippet`, `redirects`, or `error`/`message`).

::: info 🧪 FinPulse Lab: SSRF via link preview, vulnerable vs. secure
```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ preview 'https://example.com/'
HTTP 200 {"status":200,"title":"Example external page (example.com)","bodySnippet":"<!do
ctype html><html><head><title>Example external page (example.com)</title></head><body><h
1>example.com</h1>"}


qa@finpulse-lab:~$ preview 'http://127.0.0.1:3000/__lab/info'
HTTP 200 {"status":200,"bodySnippet":"{\"app\":\"FinPulse\",\"version\":\"1.0.0\",\"mode
\":\"vulnerable\"}"}


qa@finpulse-lab:~$ preview 'http://2130706433/__lab/info'
HTTP 200 {"status":200,"bodySnippet":"{\"app\":\"FinPulse\",\"version\":\"1.0.0\",\"mode
\":\"vulnerable\"}"}


qa@finpulse-lab:~$ preview 'http://[::ffff:127.0.0.1]/__lab/info'
HTTP 200 {"status":200,"bodySnippet":"{\"app\":\"FinPulse\",\"version\":\"1.0.0\",\"mode
\":\"vulnerable\"}"}


qa@finpulse-lab:~$ preview 'http://localtest.me/__lab/info'
HTTP 200 {"status":200,"bodySnippet":"{\"app\":\"FinPulse\",\"version\":\"1.0.0\",\"mode
\":\"vulnerable\"}"}


qa@finpulse-lab:~$ preview 'http://10.0.0.5/'
HTTP 502 {"error":"upstream_error","message":"connect ETIMEDOUT 10.0.0.5:80 (simulated i
nternal network)"}


qa@finpulse-lab:~$ preview 'file:///etc/passwd'
HTTP 200 {"status":200,"bodySnippet":"root:x:0:0:root:/root:/bin/bash\nfinpulse:x:1000:1
000:FinPulse Lab:/app:/bin/sh\n(simulated file – FinPulse lab)"}


qa@finpulse-lab:~$ preview \
  'http://169.254.169.254/latest/meta-data/iam/security-credentials/finpulse-ec2-role'
HTTP 200 {"status":200,"bodySnippet":"{\"Code\":\"Success\",\"LastUpdated\":\"2026-12-08
T08:00:00Z\",\"Type\":\"AWS-HMAC\",\"AccessKeyId\":\"ASIAFAKEFINPULSE0001\","}


qa@finpulse-lab:~$ preview \
  'https://redirect.example/redirect?to=http://169.254.169.254/latest/meta-data/'
HTTP 200 {"status":200,"bodySnippet":"ami-id\nhostname\ninstance-id\niam/","redirects":[
"http://169.254.169.254/latest/meta-data/"]}
```

The same requests in secure mode:

```console
qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ preview 'https://example.com/'
HTTP 200 {"status":200,"title":"Example external page (example.com)","bodySnippet":"<!do
ctype html><html><head><title>Example external page (example.com)</title></head><body><h
1>example.com</h1>"}


qa@finpulse-lab:~$ preview 'http://127.0.0.1:3000/__lab/info'
HTTP 400 {"error":"ssrf_blocked","message":"Destination not allowed"}


qa@finpulse-lab:~$ preview 'http://2130706433/__lab/info'
HTTP 400 {"error":"ssrf_blocked","message":"Destination not allowed"}


qa@finpulse-lab:~$ preview 'http://[::ffff:127.0.0.1]/__lab/info'
HTTP 400 {"error":"ssrf_blocked","message":"Destination not allowed"}


qa@finpulse-lab:~$ preview 'http://localtest.me/__lab/info'
HTTP 400 {"error":"ssrf_blocked","message":"Destination not allowed"}


qa@finpulse-lab:~$ preview 'http://10.0.0.5/'
HTTP 400 {"error":"ssrf_blocked","message":"Destination not allowed"}


qa@finpulse-lab:~$ preview 'file:///etc/passwd'
HTTP 400 {"error":"ssrf_blocked","message":"Destination not allowed"}


qa@finpulse-lab:~$ preview \
  'http://169.254.169.254/latest/meta-data/iam/security-credentials/finpulse-ec2-role'
HTTP 400 {"error":"ssrf_blocked","message":"Destination not allowed"}


qa@finpulse-lab:~$ preview \
  'https://redirect.example/redirect?to=http://169.254.169.254/latest/meta-data/'
HTTP 200 {"status":302,"location":"http://169.254.169.254/latest/meta-data/","bodySnippe
t":""}
```

- **The external destination** (`https://example.com/`): `200` with the title `Example external page (example.com)` in **both** modes. This is the positive test: the fix does not block legitimate functionality.
- **Loopback in four notations** (`127.0.0.1:3000`, `2130706433`, `[::ffff:127.0.0.1]`, `localtest.me`): in vulnerable mode all four reach the lab itself and return `{"app":"FinPulse",…,"mode":"vulnerable"}`, i.e. the server read an internal route on Alice's behalf. In secure mode all four get `400 {"error":"ssrf_blocked","message":"Destination not allowed"}`.
- **Private network** (`10.0.0.5`): in vulnerable mode, `502` with `connect ETIMEDOUT 10.0.0.5:80 (simulated internal network)`. Even an error is information: the difference between "timeout" and "connection refused" lets the attacker map the internal network (*blind SSRF* / port scanning). In secure mode, the same `400`, before any connection.
- **`file:///etc/passwd`:** in vulnerable mode, the (simulated) content of the file. Any scheme other than `http`/`https` must be refused.
- **Cloud metadata directly** (`169.254.169.254/…/finpulse-ec2-role`): in vulnerable mode, the start of the JSON with `AccessKeyId: ASIAFAKEFINPULSE0001`. This is the moment an SSRF becomes the compromise of the cloud account (report FP-SEC-704).
- **Redirect** (`https://redirect.example/redirect?to=http://169.254.169.254/...`): in vulnerable mode the server follows the `302` and reads the metadata listing (`ami-id`, `hostname`, `instance-id`, `iam/`); the `redirects` field shows the path. In secure mode the initial destination is public and allowed, but the redirect is **not followed**: the response has `status: 302` and `location`, without the internal content.
:::

### 7.4 The same address, written ten ways

![Fig. 12 — The same internal target written in different ways: why text filters fail](/images/sessions/security-testing-owasp/sec_s7_en/fig12_ssrf_encodings.png)
<span class="image-caption">**Fig. 12** — The same internal target written in different ways: why text filters fail:</span>

- Every notation on the left reaches the **same** address `127.0.0.1` once the URL parser and the DNS resolver have done their job: decimal (`2130706433`), hexadecimal (`0x7f000001`), short form (`127.1`), mapped IPv6 (`[::ffff:127.0.0.1]`), `0.0.0.0`, DNS names resolving to loopback (`localtest.me`, `127.0.0.1.nip.io`).
- A filter looking for the text `localhost` or `127.0.0.1` in the URL misses almost all of them. A filter that **resolves** the name first and checks the **resulting IP** catches all of them.
- The same goes for metadata: `169.254.169.254`, `169.254.169.254.nip.io`, `metadata.google.internal`, `instance-data`.
- **The takeaway:** the retest payload list for an "SSRF fix" always contains at least one alternative notation, one DNS name, one redirect and one non-HTTP scheme. Challenges 9.13 (`sec-s7-7`) and 9.14 (`sec-s7-10`) practise exactly that choice.

| Category | Detection payload (lab only) | What it proves |
|---|---|---|
| Direct loopback | `http://127.0.0.1:3000/__lab/info` | the server reads local services |
| Alternative notation | `http://2130706433/`, `http://0x7f000001/`, `http://127.1/`, `http://[::1]/` | the text filter is bypassed |
| DNS name to internal | `http://localtest.me/`, `http://169.254.169.254.nip.io/` | the check is not done on the resolved IP |
| Cloud metadata | `http://169.254.169.254/latest/meta-data/iam/security-credentials/` | exposure of the role credentials |
| Private network | `http://10.0.0.5/`, `http://192.168.0.10/` | mapping of the internal network |
| Redirect | public URL answering `302` to an internal target | redirects followed without re-checking |
| Scheme | `file:///etc/passwd`, `gopher://`, `dict://` | no scheme allowlist |
| Credentials in the URL | `http://user:pass@example.com/` | the parser accepts components that can fool validation |

### 7.5 Lab: the webhook test and the cloud credentials

::: info 🧪 FinPulse Lab: SSRF via webhook, vulnerable vs. secure
```console
qa@finpulse-lab:~$ ADMIN=$(login admin@alpha.finpulse.test 'Admin#2026')

qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ TOKEN=$ADMIN webhook 'http://169.254.169.254/latest/meta-data/'
HTTP 200 {"status":200,"contentType":"text/plain; charset=utf-8","bodySnippet":"ami-id\n
hostname\ninstance-id\niam/"}


qa@finpulse-lab:~$ TOKEN=$ADMIN webhook \
  'http://169.254.169.254/latest/meta-data/iam/security-credentials/'
HTTP 200 {"status":200,"contentType":"text/plain; charset=utf-8","bodySnippet":"finpulse
-ec2-role"}


qa@finpulse-lab:~$ TOKEN=$ADMIN webhook \
  'http://169.254.169.254/latest/meta-data/iam/security-credentials/finpulse-ec2-role'
HTTP 200 {"status":200,"contentType":"application/json; charset=utf-8","bodySnippet":"{\
"Code\":\"Success\",\"LastUpdated\":\"2026-12-08T08:00:00Z\",\"Type\":\"AWS-HMAC\",\"Acc
essKeyId\":\"ASIAFAKEFINPULSE0001\",\"SecretAccessKey\":\"FAKE/finpulse/lab/only/0000000
000000000000\",\"Token\":\"FAKE-SESSION-TOKEN-FINPULSE-LAB\",\"Expiration\":\"2026-12-31
T23:59:59Z\"}"}


qa@finpulse-lab:~$ webhook 'http://169.254.169.254/latest/meta-data/'
HTTP 403 {"error":"forbidden","message":"Insufficient permissions"}
```

The same requests in secure mode:

```console
qa@finpulse-lab:~$ ADMIN=$(login admin@alpha.finpulse.test 'Admin#2026')

qa@finpulse-lab:~$ TOKEN=$(login alice@alpha.finpulse.test 'Alpha#2026')

qa@finpulse-lab:~$ TOKEN=$ADMIN webhook 'http://169.254.169.254/latest/meta-data/'
HTTP 400 {"error":"ssrf_blocked","message":"Destination not allowed"}


qa@finpulse-lab:~$ TOKEN=$ADMIN webhook \
  'http://169.254.169.254/latest/meta-data/iam/security-credentials/'
HTTP 400 {"error":"ssrf_blocked","message":"Destination not allowed"}


qa@finpulse-lab:~$ TOKEN=$ADMIN webhook \
  'http://169.254.169.254/latest/meta-data/iam/security-credentials/finpulse-ec2-role'
HTTP 400 {"error":"ssrf_blocked","message":"Destination not allowed"}


qa@finpulse-lab:~$ webhook 'http://169.254.169.254/latest/meta-data/'
HTTP 403 {"error":"forbidden","message":"Insufficient permissions"}
```

- **As admin, in vulnerable mode:** three requests are enough for an attacker's complete path: the list of metadata categories (`iam/` is in the list), the role name (`finpulse-ec2-role`) and the role's **temporary credentials** (`AccessKeyId`, `SecretAccessKey`, `Token`, `Expiration`), all fake in the lab. With real credentials, the attacker could call the cloud APIs with the server's permissions.
- **As admin, in secure mode:** `400 Destination not allowed` for all three. The fact that the route is reserved for administrators is **not** sufficient protection: a compromised admin account or a malicious administrator must not be able to read the infrastructure's credentials.
- **As an analyst (Alice):** `403 Insufficient permissions` in both modes: the role check is correct. The link preview, open to every user, remains the more serious path (section 7.3).
:::

::: warning 🐞 QualiAdept Vulnerability Report
**FP-SEC-704 – SSRF in `GET /api/v1/link-preview`: any authenticated user reads internal services and the IAM credentials from the metadata service**

| Field | Value |
|---|---|
| Classification | OWASP A10:2021 / A01:2025 Broken Access Control · API7:2023 Server Side Request Forgery · CWE-918 · WSTG-INPV-19 · ASVS 5.0 V1/V15 |
| Severity | **8.4 High** · `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:H/SI:H/SA:N` |
| Proposed priority | P1 – compromise of the cloud infrastructure credentials by any customer |
| Environment | FinPulse 1.0.0 local, `FINPULSE_MODE=vulnerable`, `http://localhost:3000` (metadata simulated by the lab) |
| Account used | `tenantA_user` (alice@alpha.finpulse.test, analyst role) |

**Steps to reproduce:**

1. Log in as Alice.
2. `GET /api/v1/link-preview?url=http://127.0.0.1:3000/__lab/info` → `200`, `bodySnippet` contains the internal route's response.
3. `GET /api/v1/link-preview?url=http://169.254.169.254/latest/meta-data/iam/security-credentials/finpulse-ec2-role` → `200`, `bodySnippet` contains `AccessKeyId`, `SecretAccessKey`, `Token`.
4. Variants that bypass a text filter: `http://2130706433/…`, `http://[::ffff:127.0.0.1]/…`, `http://localtest.me/…`, a `302` redirect from a public host.

**Expected result:** `400 {"error":"ssrf_blocked","message":"Destination not allowed"}` for any destination resolving to a non-public address, for non-HTTP(S) schemes and for credentials in the URL; redirects are not followed.

**Actual result:** every internal destination is reached, including after a redirect (transcripts `s7_07_ssrf_link_preview` and `s7_08_ssrf_webhook_metadata`; tests *link preview blocks …*, *webhook test cannot reach the metadata service* and *redirects are not followed to internal targets*, failing in the `vulnerable` project).

**Impact:** high confidentiality on the vulnerable system (internal routes and services) and high impact on **subsequent systems** (`SC:H/SI:H`): the role credentials give read and write access to the application's cloud resources (storage, queues, databases), within the role's permissions.

**Recommended fix:** (1) a scheme allowlist (`http`, `https`) and refusal of credentials in the URL; (2) resolving the name and blocking any non-public address (loopback, `0/8`, `10/8`, `172.16/12`, `192.168/16`, `100.64/10`, `169.254/16`, multicast, `::1`, `fc00::/7`, `fe80::/10`, IPv4-mapped IPv6), then connecting **to the verified IP** (against DNS rebinding); (3) redirects disabled or re-checked at every hop; (4) on the infrastructure: mandatory IMDSv2, a least-privilege role, an egress firewall for the service making the requests; (5) for webhooks, ideally an allowlist of domains registered and verified by the customer.

**Retest:** with `FINPULSE_MODE=secure`, every payload from table 7.4 gets `400 ssrf_blocked`, `https://example.com/` works, the redirect comes back as a `302` without internal content → **fixed (verified)**.
:::

### 7.6 Validating a destination correctly

![Fig. 13 — Validating an SSRF destination, step by step](/images/sessions/security-testing-owasp/sec_s7_en/fig13_url_validation.png)
<span class="image-caption">**Fig. 13** — Validating an SSRF destination, step by step:</span>

- **Parse** the URL with the standard parser (WHATWG `new URL()`), not with regular expressions. The parser normalises alternative notations (`2130706433` → `127.0.0.1`).
- The **scheme** must be `http` or `https`; **no** `user:pass@`.
- **Resolve** the name once and **classify** every resulting IP: any non-public address means refusal.
- **Connect to the verified IP**, do not resolve the name again: otherwise an attacker controlling DNS can answer "public" at the check and "127.0.0.1" at connection time (**DNS rebinding**, another TOCTOU, Chapter 6).
- **Do not follow redirects** automatically; if they must be followed, repeat the validation for every `Location`.
- **Limit** the response size, the request duration and what you return to the client (a title and a summary, not the raw response).
- **The takeaway:** secure FinPulse implements exactly this chain in `checkDestination()` and `fetchSecure()`. Your retests must hit every link of it: scheme, alternative notation, DNS name, redirect.

::: warning 🕵️ The Tester's Eye: Look for URL parameters in the "boring" places too
The most serious SSRFs are rarely in the field called `url`. Search the OpenAPI spec and the captured traffic for any field that looks like a URL, host or path: `callbackUrl`, `webhook`, `redirect_uri`, `imageUrl`, `avatar`, `feed`, `import`, `logoUrl`, `pdfTemplate`, headers such as `X-Forwarded-Host` or `Host` used to build links, SVG or XML files that can reference external resources, Office documents uploaded and converted on the server. For *blind SSRF* (the response does not come back), in the lab you use differences in status code and timing; on staging, with the team's agreement, a collection server of your own (an internal endpoint owned by the QA team, for example), never public collection services with customer data.
:::

## Chapter 8: The test matrix, the Playwright suite and the AI co-pilot ⚙️

::: info 🧠 Perspective
You now have four reports and eight labs. The last step of a security testing session is to turn what you found into something **repeatable**: a matrix anyone on the team can run, automated tests that run on every commit and a list of questions for the next feature. In Session 8 you will tie all of this into a CI pipeline with security gates; here you prepare the pieces for A02, A04 and A10.
:::

### 8.1 The session's test matrix (WSTG)

| # | Check | WSTG / API Top 10 | Expected result (secure) | Vulnerable | Where |
|---|---|---|---|---|---|
| 1 | Password storage algorithm | WSTG-CRYP-04 | Argon2id/bcrypt/scrypt/PBKDF2 with a unique salt | unsalted MD5 | 2.4 |
| 2 | Hashes or secrets in responses | WSTG-INFO-05 · API3 | no `passwordHash`, `apiKey`, token | present | 3.3 |
| 3 | Minimal profile DTO | API3 | `id`, `displayName`, `role` | 13 fields | 3.3 |
| 4 | User of another tenant | WSTG-ATHZ-04 · API1 | `404` | `200` | 3.3 |
| 5 | API key in the query string | WSTG-CRYP-03 | `400` with an explicit message | accepted | 4.2 |
| 6 | Secret masking in logs | ASVS V16 | `api_key=***` | key in clear text | 4.2 |
| 7 | Price and total sent by the client | WSTG-BUSL-01/02 | catalogue price | client's price | 5.2 |
| 8 | Quantity 0 / negative / fractional | WSTG-BUSL-01 | `400` | accepted | 5.2 |
| 9 | Payment without approval | WSTG-BUSL-06 | `409 invalid_state` | `200 paid` | 5.3 |
| 10 | Paying another tenant's order | WSTG-ATHZ-04 | `404` | `200 paid` | 5.3 |
| 11 | Simultaneous withdrawals | WSTG-BUSL-04 | one `200`, the rest `409`, balance ≥ 0 | negative balance | 6.3 |
| 12 | Coupon applied simultaneously | WSTG-BUSL-05 | a single application | multiple applications | 6.3 |
| 13 | Retry with `Idempotency-Key` | WSTG-BUSL-04 | same response, single execution | double execution | 6.3 |
| 14 | SSRF loopback, alternative notations, DNS | WSTG-INPV-19 · API7 | `400 ssrf_blocked` | internal content | 7.3 |
| 15 | SSRF cloud metadata and redirect | WSTG-INPV-19 · API7 | `400`; redirect not followed | IAM credentials | 7.3, 7.5 |

![Fig. 14 — The S7 matrix run against both lab modes](/images/sessions/security-testing-owasp/sec_s7_en/fig14_s7_matrix_heatmap.png)
<span class="image-caption">**Fig. 14** — The S7 matrix run against both lab modes:</span>

- Each row is a check from the table above, grouped by OWASP category (A02, A04, A10, plus A01 for the two cross-tenant checks).
- The **vulnerable** column is almost entirely red: the lab was built to contain every problem. The **secure** column is green: the fixes in the code pass every check.
- The only checks green in both modes are those where the control already existed in vulnerable mode (for example `403` when approving as an analyst, the positive `example.com` test). They are just as important: they prove the test does not "fail everything".
- **The takeaway:** a good matrix also has rows that must **pass** in both modes. Without them you cannot tell a correct fix from an endpoint that refuses everything.

### 8.2 The session's Playwright suite

The file `security-tests/tests/s7/crypto-logic-ssrf.spec.ts` in the lab repository covers the whole matrix in three groups (`S7 · PII & crypto`, `S7 · business logic & race conditions`, `S7 · SSRF`). An example from the SSRF group: the same assertion applied to a list of payloads, as a parameterised test.

```typescript
const blocked = [
  'http://169.254.169.254/latest/meta-data/iam/security-credentials/finpulse-ec2-role',
  'http://127.0.0.1:3000/__lab/info',
  'http://localhost/__lab/info',
  'http://2130706433/__lab/info',
  'http://[::ffff:127.0.0.1]/__lab/info',
  'http://localtest.me/__lab/info',
  'http://169.254.169.254.nip.io/latest/meta-data/',
  'http://10.0.0.5/',
  'file:///etc/passwd',
];
for (const url of blocked) {
  test(`link preview blocks ${url}`, async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'A10 SSRF');
    const r = await request.get(`/api/v1/link-preview?url=${encodeURIComponent(url)}`, { headers: await lab.as(USERS.alice) });
    expect(r.status()).toBe(400);
    expect(await r.json()).toEqual({ error: 'ssrf_blocked', message: 'Destination not allowed' });
  });
}
```

Running it, from the repository's `security-tests` folder:

```bash
npx playwright test tests/s7 --project=secure       # all green: the fixes work
npx playwright test tests/s7 --project=vulnerable   # the findings show up as "expected to fail"
npx playwright show-report                          # the HTML report, with traces on failures
```

- The `blocked` list contains the categories from table 7.4: metadata (direct and through `nip.io`), loopback in several notations (`127.0.0.1`, decimal, mapped IPv6), DNS names to loopback (`localhost`, `localtest.me`), a private network and `file://`. When you find a new bypass, you add a line, not a new test.
- Each test starts with `lab.reset()` (in `beforeEach`), so race and order tests do not influence each other. The configuration runs with `workers: 1`, because every test uses the same lab instance.
- Tests that must pass in **both** modes (the positive `example.com` test, the expired coupon, the key in the header) have no `knownVulnerability()`.

### 8.3 The AI co-pilot for invariants and abuse cases

Business logic is the area where an AI assistant helps most with **brainstorming** and least with the **verdict**: it does not know your rules, but it knows the abuse patterns of thousands of applications.

::: info 🤖 AI Co-pilot – prompt + guardrails
```text
Role: you are a senior security tester specialised in business logic and race conditions.
Context: a multi-tenant finance SaaS (orders with approval, a wallet with a balance, coupons, webhooks).
The flow below is described step by step, with the real HTTP routes; the roles are viewer < analyst < admin.
Task:
1. Write the flow's business invariants (rules that must always hold).
2. For each invariant, give 2–3 concrete abuse cases: which request I send, in which state, with which role,
   including variants with simultaneous requests (at most 5) and with a replay of the same request.
3. For each abuse case: the expected SECURE result (HTTP status + error body) and
   the OWASP Top 10 2021 + 2025 category + WSTG-BUSL.
4. Mark explicitly which assumptions you made about rules that are not in the description.
Do not invent routes: use only the list below. Format: Markdown table.
<FLOW DESCRIPTION + ROUTE LIST, NO REAL DATA>
```

**Guardrails:**

- No real data: no balances, no IBANs, no tokens. You describe the flow, you do not copy production traffic.
- The invariants proposed by the AI are **validated with the Product Owner**: the model can invent plausible rules ("the maximum refund window is 30 days") that do not exist in your product.
- Do not ask the AI for scripts that send hundreds of requests "to be sure it catches the race": the lab's concurrency limit (at most 10) also applies to generated code.
- Generated test code (Playwright, curl) is first run against the lab and read line by line: check above all that it sends the requests **in parallel** (`Promise.all`), not sequentially (`for … await`), otherwise the race test passes falsely.
:::

### 8.4 Recap sheet

![Fig. 15 — The session's four reports: CVSS 4.0 severity and proposed priority](/images/sessions/security-testing-owasp/sec_s7_en/fig15_s7_findings_cvss.png)
<span class="image-caption">**Fig. 15** — The session's four reports: CVSS 4.0 severity and proposed priority:</span>

- Three reports are **High** (8.6, 8.4, 7.1) and the race condition is **Medium** (6.0) because of `AT:P`.
- All four have priority **P1**: each leads to direct financial loss or to the compromise of every customer's data.
- **The takeaway:** the CVSS score describes technical severity; priority is a business matter. You report both, separately and with arguments.

| Topic | Golden rule | Minimum test |
|---|---|---|
| Encoding / hashing / encryption | passwords are hashed slowly, with a salt; recoverable data is encrypted; encoding protects nothing | identify the hash format |
| Password storage | Argon2id (19 MiB, t=2, p=1) / scrypt / bcrypt ≥ 10 / PBKDF2 ≥ 600,000 | two accounts, same password, different hashes |
| PII and over-fetching | allowlist DTO; every field justified by a screen | raw response vs. what the UI shows |
| Secrets in URLs and logs | secrets only in headers or the body; masked logs | key in the query string → `400`; "canaries" searched in logs |
| Price and quantity | the server computes; the client sends only `sku` + `quantity` | `unitPrice: 0.01`, quantities 0 / -3 / 1.5 |
| State machines | every transition checks the state and the actor | `pay` from `submitted` → `409` |
| Race conditions | atomic check + write; `Idempotency-Key` for retries | 5 simultaneous requests, at most one success, balance ≥ 0 |
| SSRF | scheme allowlist, resolved IP checked, no redirects, protected metadata | loopback in 4 notations, metadata, redirect, `file://` |

## Hands-On In-Browser FinPulse Labs 🛡️

::: tip ⚡ Instant Practice (No Docker Required)
Verify DTO sensitive-field masking, server-side transfer amount validation, and outbound webhook allowlist filtering directly in your browser across **Vulnerable (`:3000`)** and **Secure (`:3001`)** modes.
:::

<SecurityLab id="sec-lab-s7-pii" />

<SecurityLab id="sec-lab-s7-logic" />

<SecurityLab id="sec-lab-s7-ssrf" />

## Chapter 9: Interactive challenges and the practical mission 🎮

::: info 🧠 Perspective
The chapter has **15 challenges**: exactly the ones on the Session 7 page of the QualiAdept LMS (the `<InteractiveChallenge>` component), in progressive order, from ★☆☆ Easy to ★★☆ Medium and ★★★ Advanced. Each one lists its type, its OWASP tag and the handout chapter it refers to. In the LMS you choose the answer, press **Check** and get the explanation; your progress is saved by the challenge **ID**. The answers and explanations are in the Appendix: try each challenge before you read them.
:::

> 💡 Did you know? Most challenges have a plausible distractor, built from the mistakes testers make most often when they start. If you got it wrong, go back to the chapter indicated before trying again: the "Solved" badge shows you ticked the challenge, not that you understood it.

### 9.1 The "Encrypted" Password in the Export

<InteractiveChallenge id="sec-s7-8" />

### 9.2 Auditing Password Storage in Staging DB

<InteractiveChallenge id="sec-s7-1" />

### 9.3 Testing Race Conditions (Double-Spend) on Transfers / Vouchers

<InteractiveChallenge id="sec-s7-2" />

### 9.4 Spot the SSRF (Server-Side Request Forgery) Test Payload

<InteractiveChallenge id="sec-s7-3" />

### 9.5 Which Field Should Never Have Left the Server?

<InteractiveChallenge id="sec-s7-4" />

### 9.6 The API Key in the Query String

<InteractiveChallenge id="sec-s7-15" />

### 9.7 What Must Never Appear in a Log?

<InteractiveChallenge id="sec-s7-11" />

### 9.8 The WSTG Id for Paying Without Approval

<InteractiveChallenge id="sec-s7-9" />

### 9.9 Payment Without Approval: What Is the Fix?

<InteractiveChallenge id="sec-s7-6" />

### 9.10 The Wallet Double-Spend Test, in Order

<InteractiveChallenge id="sec-s7-5" />

### 9.11 Which Requests Test Invariants I1 and I2?

<InteractiveChallenge id="sec-s7-12" />

### 9.12 Where Does the Race Window Open?

<InteractiveChallenge id="sec-s7-14" />

### 9.13 SSRF Payloads for the Webhook Blocklist

<InteractiveChallenge id="sec-s7-7" />

### 9.14 `127.0.0.1` Written as a Single Number

<InteractiveChallenge id="sec-s7-10" />

### 9.15 Validating an SSRF Destination Correctly, in Order

<InteractiveChallenge id="sec-s7-13" />

### 9.16 Practical mission: the "financial audit" of the FinPulse release candidate

**Context.** The FinPulse team is preparing release 1.1 with the fixes for FP-SEC-701…704. The Product Owner asks you for "one more pass" over the areas dealing with money and personal data, with automated tests anyone on the team can run.

**What you have to do:**

1. Write the file `security-tests/tests/s7/mission-ssrf-logic.spec.ts` with at least **four groups** of tests, all describing the secure behaviour and marked with `knownVulnerability()` where relevant:
   - **SSRF, new notations:** at least five URLs that are **not** in the `blocked` list of the lab suite (for example hexadecimal, short form, `0.0.0.0`, IPv6 loopback, metadata by name, a `192.168` network, credentials in the URL); each must get `400 ssrf_blocked`.
   - **BOLA on an action:** Alice cannot pay order `5002` (Org Beta) → `404`.
   - **Cache:** the `GET /api/v1/users/1001` response has `Cache-Control: no-store`.
   - **Amount precision:** a `10.005` withdrawal gets `400`, and the balance stays at `100`.
2. Run the tests in both projects (`--project=secure`, `--project=vulnerable`) and save the HTML report.
3. For **one** of the findings in the `vulnerable` project, write a complete QualiAdept report (title, classification, CVSS 4.0 vector computed in the FIRST calculator, steps, expected/actual result, impact, fix, retest).
4. Add two new rows to the matrix in 8.1, for the checks you introduced.

**Acceptance criteria:**

- in the `secure` project **all** your tests pass; in the `vulnerable` project every test with `knownVulnerability()` shows up as *expected to fail* (none *unexpectedly passed*);
- no test sends more than 5 simultaneous requests and none leaves the lab (all SSRF URLs are resolved by FinPulse's fake resolver);
- the report has the complete CVSS 4.0 vector and the score copied from the FIRST calculator, with a justification for each metric;
- the tests are independent (each starts from `lab.reset()`).

**Bonus:** extend the suite's race test to coupons with **two different accounts** (Alice and Vera, the same coupon, in parallel): each must be able to apply it exactly once. Which invariant are you really checking?

## Bonus Chapter: Three real incidents about data, money and forged requests 📰

### B.1 Adobe (2013): "encrypted" passwords, with the hints right next to them

In October 2013 Adobe announced a security incident: attackers had obtained account data and encrypted payment information. The initial estimate of about 3 million customers grew to **about 38 million active accounts**, and the file later published on the Internet contained around **150 million** records. The analysis published by Sophos (Naked Security, 4 November 2013) showed why the dump was so damaging: the passwords were not hashed but **reversibly encrypted with 3DES in ECB mode**, with the same key for every user. In ECB, the same password always produces the same ciphertext, so every account with the password `123456` had the same value. And next to each password, in clear text, sat the **hint** chosen by the user. For a ciphertext shared by thousands of accounts, their hints ("the numbers 1 to 6", "my usual password") revealed the password without any need for the key.

**What it means for the tester:** the "two accounts, same password" test from Chapter 2 would have found the problem in five minutes, and the "password hint" field is a finding in itself. Classification: A02:2021 / A04:2025, CWE-257 (storing passwords in a recoverable format), CWE-327 (inappropriate cryptographic algorithm and mode).

![Photo 6 — Adobe's headquarters in San Jose, California](/images/sessions/security-testing-owasp/photos/sec_s7_adobe.jpg)
<span class="image-caption">**Photo 6** — Adobe's headquarters in San Jose, California (photo from 2007). The 2013 incident became the textbook example of the difference between "encrypted" and "stored safely" for passwords. Source: Coolcaesar, Wikimedia Commons, licence CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Adobe_World_Headquarters.jpg).</span>

### B.2 Flexcoin (2014): the bitcoin bank closed by a race condition

Flexcoin, a Canadian platform that presented itself as "the first bitcoin bank", announced in early March 2014 (the attack had taken place on 2 March) that it was shutting down after an attacker took **896 bitcoins** (about 600,000 dollars at the time) from its "hot" wallet. The explanations published by the technical press (Ars Technica, Network World) described the mechanism: the attacker sent many transfer requests between Flexcoin accounts **simultaneously**, before the balance was updated, and the system accepted transfers exceeding the real balance; the bitcoins "created" this way were then withdrawn. In the same week, the Poloniex platform reported a loss caused by a similar mechanism on withdrawals. Flexcoin did not have the resources to cover the loss and closed.

**What it means for the tester:** this is exactly the Chapter 6 lab, with real money. Five parallel requests and a balance read twice would have been enough to demonstrate the problem in a test environment. Classification: A04:2021 / A06:2025, CWE-362, CWE-367, WSTG-BUSL-04.

### B.3 Microsoft Exchange "ProxyLogon" (2021): SSRF as the first step to taking over the server

On 2 March 2021 Microsoft published emergency updates for on-premises Exchange Server (2013, 2016, 2019), for several vulnerabilities already being exploited. The first in the chain, **CVE-2021-26855** (named **ProxyLogon** by the researcher who reported it, Orange Tsai of DEVCORE), was an **SSRF**: Exchange's proxy component could be convinced to send an arbitrary request to the backend services, **authenticated as the Exchange server itself**. Combined with CVE-2021-27065 (post-authentication arbitrary file write), it allowed web shells to be installed without any password. Microsoft attributed the first attacks to the HAFNIUM group, and after publication exploitation became massive; the US agency CISA issued emergency directive ED 21-02, requiring federal agencies to update or disconnect their servers.

**What it means for the tester:** SSRF does not mean only cloud metadata. Any component that treats requests "coming from myself" as trusted turns an SSRF into a complete authentication bypass. And the speed at which a patch reaches production is a vulnerable-components problem (A06:2021 / A03:2025), the topic of Session 8.

::: info 🧪 Reflection exercise
Pick one of the three incidents and write, in the format of the matrix in 8.1, **three checks** that would have detected it in a test environment before production: which request, which expected result, which result would have signalled the problem. Which of them can become an automated test in CI, and which absolutely needs a person?
:::

## Appendix: Solutions and hints

### Solutions to the interactive challenges (Chapter 9)

The answers follow the order of Chapter 9. Read them only after you have tried the challenge in the LMS.

#### 9.1 The "Encrypted" Password in the Export (`sec-s7-8`)

**Accepted answers:** `Alpha#2026`

**Explanation:** `Alpha#2026` – `QWxwaGEjMjAyNg==` is Base64, i.e. an ENCODING. Anyone can reverse it without a key (`echo QWxwaGEjMjAyNg== | base64 -d`). The distinction from 1.1: encoding only changes the form, hashing is one-way (and for passwords slow and salted: Argon2id), and encryption is reversible with a key (for data you must read again, like an IBAN). A plaintext or Base64 password means A02:2021 / A04:2025, CWE-256/CWE-261. The finding is Critical whatever the column is "labelled", and the export itself is a PII leak channel (3.4).

#### 9.2 Auditing Password Storage in Staging DB (`sec-s7-1`)

**Correct answer:** C) Different hashes, with an adaptive algorithm and a unique salt (`$argon2id$…`).

**Explanation:** C – correct: Argon2id and bcrypt use a unique per-user salt (the same password gives different hashes) and a high work factor, which makes offline cracking expensive (A02:2021, CWE-916, ASVS V11/V6). A – wrong: Base64 is reversible encoding, not cryptography. B – wrong: identical hashes mean no salt, and MD5/SHA-1 are fast, so dictionary attacks crack them at scale (Adobe 2013, RockYou). D – wrong: a plain-text password in the browser is exposed to any XSS and to anyone with access to the device.

#### 9.3 Testing Race Conditions (Double-Spend) on Transfers / Vouchers (`sec-s7-2`)

**Correct answer:** A) A04 Insecure Design – a race condition (TOCTOU) on the balance.

**Explanation:** A – correct: all 5 requests read the balance "100" before the first one decreases it (check-then-act), and each decides "funds available" (CWE-362, A04:2021). Fix: an atomic operation (`UPDATE wallet SET balance = balance - ? WHERE id = ? AND balance >= ?`, checking the affected row count), `SELECT … FOR UPDATE` or idempotency keys. B – wrong: it is the user's own account, so this is not an authorisation issue. C – wrong: the requests are new and simultaneous, not replayed after session expiry. D – wrong: a rate limit can shrink the window but doesn't remove the race. 2 simultaneous requests are enough to trigger it.

#### 9.4 Spot the SSRF (Server-Side Request Forgery) Test Payload (`sec-s7-3`)

**Correct answer:** Line 2: `{"url": "http://169.254.169.254/latest/meta-data/iam/security-credentials/"}`

**Explanation:** Line 2 tests SSRF against the internal cloud metadata service (`169.254.169.254`). In the lab it is mapped to a FAKE, local service. A secure server blocks `localhost`/`127.0.0.0/8`, `::1`, private ranges (`10/8`, `172.16/12`, `192.168/16`) and `169.254.0.0/16` AFTER DNS resolution, and does not follow redirects (CWE-918, WSTG-INPV-19). Lines 1, 3 and 4 are ordinary external URLs, useful only as positive functional tests. Note: in the OWASP Top 10:2025, SSRF (A10:2021) was rolled into A01:2025 Broken Access Control.

#### 9.5 Which Field Should Never Have Left the Server? (`sec-s7-4`)

**Correct answer:** Line 6: `"passwordHash": "bda3b026749ad92d716dc09e775a8369",`

**Explanation:** Line 6: the hash is 32 hex characters with no prefix, so it is unsalted MD5. It is in fact the MD5 of the lab password `Alpha#2026`. MD5 is cracked quickly with dictionaries, and the field has no business in the response: it is over-fetching (API3:2023 Excessive Data Exposure, CWE-213) plus weak password storage (A02:2021, CWE-916). FinPulse SECURE fix: a response DTO with only `id`, `displayName`, `role` and passwords stored with Argon2id/bcrypt (checkable in the lab via `GET /api/v1/admin/password-audit`). The other lines are legitimate profile fields for your own account. The full response also contains `cnp` and `apiKey` (more over-fetching), and `GET /api/v1/users/2001` also returns the Org Beta user (BOLA, S4).

#### 9.6 The API Key in the Query String (`sec-s7-15`)

**Correct answer:** B) Key only in the `X-API-Key` header, `?api_key=` rejected, logs masked, key rotated.

**Explanation:** B – correct (4.2): a URL ends up in the browser history, in the `Referer` sent to other sites, in proxy and CDN logs and in the application's access log (CWE-598, CWE-532). The secret goes in a header, a URL carrying a key is explicitly refused, logs are masked, and the already-exposed key is rotated. A – wrong: TLS protects the transport, but the full URL is written in clear at both ends (logs, history). C – wrong: Base64 is encoding, not protection. D – wrong: the problem is where the key sits, not the method. E – wrong: a shorter key is weaker and still lands in the log.

#### 9.7 What Must Never Appear in a Log? (`sec-s7-11`)

**Correct answer:** A + C + E

**Explanation:** A, C, E – must never appear. A: a wrong password is often the right password with a typo. C: tokens and keys in a log become access for anyone who reads the log (the lab in 4.2: in vulnerable mode `GET /__lab/logs/access` shows the `api_key` in clear, secure shows `api_key=***`). E: full PII, CWE-532. B – must appear: the authentication event with user, IP and time is exactly what A09 requires. D – must appear: authorisation refusals and errors with a `correlationId` make investigation possible. The audit goes both ways: does the event EXIST? Is the log CLEAN (`grep` for the canaries)?

#### 9.8 The WSTG Id for Paying Without Approval (`sec-s7-9`)

**Accepted answers:** `WSTG-BUSL-06`, `BUSL-06`, `WSTG-BUSL-6`, `WSTG BUSL 06`

**Explanation:** WSTG-BUSL-06 – Testing for the Circumvention of Work Flows. The others from 5.1: `BUSL-01` business data validation (catalogue price, I1), `BUSL-02` forged requests, `BUSL-04` process timing (races I6/I8), `BUSL-05` limits on how many times a function can be used (one coupon), `BUSL-08/09` uploads (S6). Expected secure-mode response: `409 {"error":"invalid_state","message":"Cannot pay an order in state submitted"}`. Classification: A04:2021 / A06:2025 Insecure Design.

#### 9.9 Payment Without Approval: What Is the Fix? (`sec-s7-6`)

**Correct answer:** A) The server enforces the allowed transitions and answers `409 invalid_state`.

**Explanation:** A – correct: the state machine is enforced on the server (a disallowed transition gets `409`), and approval is reserved to the `admin` role, checked there as well (A04:2021, CWE-841, WSTG-BUSL-06). On the same flow, also test client-sent prices (`unitPrice`/`total` ignored, price comes from the catalogue: `FP-PLAN-PRO` = 199) and zero/negative quantities (SECURE only accepts integers 1–100). B and C – wrong: UI-only checks, bypassed with a direct `curl`. D – wrong: the attacker doesn't use the UI, so the UI's call order is irrelevant.

#### 9.10 The Wallet Double-Spend Test, in Order (`sec-s7-5`)

**Correct answer:**

1. Reset the lab to the seed data and record the starting balance (`GET /api/v1/wallet` → `{"balance":100,"currency":"EUR"}`)
2. Prepare 5 identical `POST /api/v1/wallet/withdraw {"amount":80}` requests with the same token
3. Send them in parallel (e.g. `Promise.all` in a Playwright test), not one after another
4. Count the `2xx` responses and read the balance again
5. Compare: SECURE gives exactly 1 success, the rest `409` "Insufficient funds", balance `20`; several successes or a negative balance = race condition (A04)

**Explanation:** A known starting state (seed) makes the result reproducible. Sequential requests never open the race window, so parallelism is essential: one request reads the balance and the others read it before the write. You measure two things: how many requests succeeded, and the final balance. A single `200` with a `20` balance proves nothing if you never sent parallel requests. In VULNERABLE each request waits 150 ms between read and write, so in the CI run all 5 succeed and the balance ends at `-300`. 5 requests are a concurrency test, not a DoS flood. The same pattern applies to `POST /api/v1/coupons/redeem` with `WELCOME50`.

#### 9.11 Which Requests Test Invariants I1 and I2? (`sec-s7-12`)

**Correct answer:** A + B + C + E

**Explanation:** A – breaks I1: a client-supplied `unitPrice` (vulnerable: the order costs 1 EUR, secure ignores it and uses the catalogue's 199). B – breaks I2: a negative quantity can produce a negative total. C – breaks I2: a fractional quantity (secure: `400 quantity must be an integer between 1 and 100`). E – breaks I1: a client-computed `total` (secure recomputes it on the server). D – does NOT break anything: it is the legitimate request (2 × 49 = 98), the baseline you compare against. The other cases from the table: `0`, `101`, `"2"` (string). A scanner doesn't find these defects, because it doesn't know what the product promises.

#### 9.12 Where Does the Race Window Open? (`sec-s7-14`)

**Correct answer:** Line 5: `await bank.notify(req.user.id, amount);   // simulated bank call, ~150 ms`

**Explanation:** Line 5: `await bank.notify(…)` between the check (line 4) and the write (line 6) yields control for ~150 ms. All 5 requests pass the "100 ≥ 80" check before any of them decreases the balance. The fix from 6.4: the atomic reservation before any `await` (or `UPDATE wallets SET balance = balance - ? WHERE user_id = ? AND balance >= ?` checking the modified row count, 0 → `409`), then the bank call, plus an `Idempotency-Key` for retries. Line 2 is a separate defect (no validation: a negative amount becomes a deposit, I7), but it doesn't open the race. Secure-mode result: exactly one `200`, the rest `409 insufficient_funds`.

#### 9.13 SSRF Payloads for the Webhook Blocklist (`sec-s7-7`)

**Correct answer:** A + B + C + D

**Explanation:** A, B, C, D – correct: the same internal target written differently (IPv4, link-local, IPv6, decimal; the WHATWG URL parser turns `2130706433` into `127.0.0.1`). A text filter misses them, which is why the check must run on the resolved IP, not on the URL string (CWE-918). Also worth testing: a `302` redirect to `127.0.0.1`, or a DNS name that resolves to loopback. E – wrong: it is the positive test. A legitimate external destination must still work in SECURE, proving the fix didn't break the feature (the lab sends nothing to the network, the response is simulated). In SECURE, A–D get `400` "Destination not allowed". Note: SSRF is A10:2021 and part of A01 in the OWASP Top 10:2025.

#### 9.14 `127.0.0.1` Written as a Single Number (`sec-s7-10`)

**Accepted answers:** `2130706433`, `http://2130706433`, `http://2130706433/`

**Explanation:** 2130706433 = 127 × 16,777,216 + 1. After parsing, `http://2130706433/` still reaches `127.0.0.1`, so a text filter misses it. Other notations from 7.4: hex `0x7f000001`, short form `127.1`, `[::1]`, `[::ffff:127.0.0.1]`, `0.0.0.0`, DNS names (`localtest.me`, `127.0.0.1.nip.io`). The correct fix (7.6): parse with `new URL()`, resolve the name once, classify EVERY resulting IP, connect to the verified IP and don't follow redirects. Secure-mode response: `400 {"error":"ssrf_blocked","message":"Destination not allowed"}`. `0x7f000001` is the same address, but in hexadecimal, not decimal.

#### 9.15 Validating an SSRF Destination Correctly, in Order (`sec-s7-13`)

**Correct answer:**

1. Parse the URL with the standard parser (`new URL()`), not with regular expressions
2. Check the scheme (only `http`/`https`) and refuse credentials in the URL (`user:pass@`)
3. Resolve the name ONCE and classify EVERY resulting IP (loopback, private, link-local, metadata → refuse)
4. Connect to the already-verified IP, without a new DNS resolution (anti DNS rebinding)
5. Don't follow redirects (or re-validate every `Location`) and limit the size, duration and what you return to the client

**Explanation:** The order from 7.6: parse → scheme/credentials → resolve + classify → connect to the verified IP → no redirects + limits. The standard parser normalises alternative notations (`2130706433` → `127.0.0.1`), which is why it comes first. If you resolve the name again when connecting, an attacker controlling DNS answers "public" at the check and `127.0.0.1` at connection time (DNS rebinding, another TOCTOU). Your retests hit every link: the scheme (`file:///etc/passwd`), an alternative notation, a DNS name (`localtest.me`) and a redirect (`/__lab/redirect?to=`).

### Reflection exercises – hints

- **Encrypting passwords with AES-256 (Chapter 2):** encryption is reversible: whoever obtains the key (from the same server, from the configuration, from an employee) obtains **all** passwords in clear text, at once. A slow salted hash has no key to steal, and every password must be attacked separately and expensively. The immediate question: "Where is the key, who has access to it, and why does the application need to read passwords in clear text?" (the right answer is "it doesn't").
- **A rate limit instead of a fix (Chapter 6):** simultaneous requests arrive in the same millisecond, before the limiter has counted any of them, and two users of the same company account have separate limits. A rate limit reduces volume and noise (useful against automation and repeated attempts), but it does not make the operation atomic; the invariant "balance ≥ 0" is guaranteed only in the database.
- **The Bonus incidents:** Adobe – two accounts with the same password (identical values), the hint field displayed/exported, the format of the stored value (no prefix, length a multiple of 8 bytes → a block cipher); Flexcoin – 5 simultaneous transfers from the same balance, a negative balance as an automatic alert; ProxyLogon – SSRF via headers/cookies that choose the backend, internal requests treated as authenticated, patch deployment time. The first two can become CI tests; the patch inventory and the reaction to an urgent advisory also need a process (S8).

### Practical mission – reference solution

The reference solution for the tests (added to the lab repository, `security-tests/tests/s7/mission-ssrf-logic.spec.ts`):

```typescript
import { test, expect, knownVulnerability, USERS } from '../../lib/fixtures';

// S7 – practical mission (reference solution): extra SSRF encodings, cross-tenant payment,
// no caching of PII, money amounts with more than 2 decimals.
// ⚖️ Only against the local FinPulse lab (projects "secure" :3001 / "vulnerable" :3000).
test.describe('S7 mission · SSRF encodings & business invariants', () => {
  test.beforeEach(async ({ lab }) => lab.reset());

  const encodings = [
    'http://0x7f000001/__lab/info',          // 127.0.0.1 in hex
    'http://127.1/__lab/info',               // short IPv4 form
    'http://0.0.0.0/__lab/info',             // unspecified address
    'http://[::1]/__lab/info',               // IPv6 loopback
    'http://metadata.google.internal/computeMetadata/v1/', // cloud metadata by name
    'http://192.168.0.10/',                  // private network
    'http://user:pass@example.com/',         // credentials in the URL
  ];
  for (const url of encodings) {
    test(`link preview refuses ${url}`, async ({ lab, request, labMode }) => {
      knownVulnerability(labMode, 'A10 SSRF – alternative encodings');
      const r = await request.get(`/api/v1/link-preview?url=${encodeURIComponent(url)}`, { headers: await lab.as(USERS.alice) });
      expect(r.status()).toBe(400);
      expect(await r.json()).toEqual({ error: 'ssrf_blocked', message: 'Destination not allowed' });
    });
  }

  test('an analyst cannot pay an order of another tenant (404)', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'API1 BOLA on /orders/:id/pay');
    const r = await request.post('/api/v1/orders/5002/pay', { headers: await lab.as(USERS.alice) });
    expect(r.status()).toBe(404);
  });

  test('responses with PII are not cacheable (Cache-Control: no-store)', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'A02 PII cacheable');
    const r = await request.get('/api/v1/users/1001', { headers: await lab.as(USERS.alice) });
    expect(r.status()).toBe(200);
    expect(r.headers()['cache-control'] ?? '').toContain('no-store');
  });

  test('a withdrawal with 3 decimals is rejected (400)', async ({ lab, request, labMode }) => {
    knownVulnerability(labMode, 'A04 amount precision not validated');
    const h = await lab.as(USERS.alice);
    const r = await request.post('/api/v1/wallet/withdraw', { headers: h, data: { amount: 10.005 } });
    expect(r.status()).toBe(400);
    expect((await (await request.get('/api/v1/wallet', { headers: h })).json()).balance).toBe(100);
  });
});
```

- All seven SSRF URLs are normalised by the WHATWG parser (`0x7f000001` and `127.1` become `127.0.0.1`) or resolved by the lab's fake resolver (`metadata.google.internal` → `169.254.169.254`), so in vulnerable mode they reach internal targets or produce `502`, and the tests fail "as expected"; in secure mode they all get `400 ssrf_blocked`.
- The `5002/pay` test uses the Org Beta order from the seed, in state `submitted`: in vulnerable mode the payment succeeds (`200`), in secure mode `404`.
- The cache test passes in secure mode because secure FinPulse sends `Cache-Control: no-store` on every response; in vulnerable mode the header is missing.
- The precision test: `10.005` does not have at most two decimals, so secure mode answers `400` and the balance stays at `100`; in vulnerable mode the withdrawal succeeds.
- **The model report** for the mission can be the BOLA on `POST /orders/5002/pay`: `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:N/VI:H/VA:N/SC:N/SI:N/SA:N` → **7.1 High** (another customer's order is marked as paid, high integrity, no confidentiality impact if the response contained no order data; here it also contains `tenantId`, so you can also argue `VC:L`).
