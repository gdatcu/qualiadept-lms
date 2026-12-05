# Session 8: Cloud, Cryptography and Artificial Intelligence

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/it-made-easy/session-8-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
</div>

---

## Chapter 1: What Is the Cloud, Really? (IaaS, PaaS, SaaS, and Virtualization/Containers) ☁️

::: info 🧠 Perspective
In Session 7 we traced how data travels through cables, routers, and radio waves. But where does all this data actually end up? When you save your photos "in the cloud," check your email, or run an automated test pipeline, the data does not float somewhere in the atmosphere. It arrives inside giant, heavily guarded buildings filled with hundreds of thousands of servers just like the ones we have discussed throughout this course: processors (Session 1), memory and disks (Session 2), and Operating Systems (Session 4). As the famous IT joke goes: "**There is no cloud. It's just someone else's computer.**" In this chapter we see how "someone else's computer" became the most critical infrastructure of the digital world.
:::

### 1.1 From the server closet to the data center

Up until the 2000s, a company that wanted to launch a website or an application had to buy its own servers, install them in an air-conditioned room (often ironically called the "server closet"), administer them, repair them, and replace them after a few years. If the application suddenly became popular, the servers crashed. If it did not, money had been wasted on idle equipment.

**Cloud computing** completely changed this model:

- **On-demand resources:** You spin up a server in minutes, from a browser or through a single line of code, and shut it down when you no longer need it.
- **Pay-as-you-go pricing:** You pay only for what you use, often billed by the second, just like an electricity bill.
- **Elastic scalability:** If traffic grows tenfold on Black Friday, you can automatically launch ten times as many servers, then turn them off the next day.
- **Global reach:** Major providers operate data centers on every continent, organized into **regions** (e.g., Frankfurt, Ireland, Virginia) and, within each region, into **Availability Zones**: physically separate data centers with independent power and networking, so that a failure in one does not bring down the others.
- **The major players:** **Amazon Web Services (AWS)**, launched in 2006, **Microsoft Azure**, and **Google Cloud**, followed by numerous regional providers.

![Photo 1 — Google data center in Council Bluffs](/images/sessions/it-made-easy/photos/s8_google_dc.jpg)
<span class="image-caption">**Photo 1** — Aerial view of Google's data center in Council Bluffs, Iowa (USA). Warehouse-sized buildings house tens of thousands of servers, cooling systems, and dedicated backup generators: physically, this is "the cloud." Source: Chad Davis, Wikimedia Commons, CC BY 2.0 license.</span>

### 1.2 Service models: IaaS, PaaS, and SaaS

Cloud providers offer services at different levels of abstraction, much like programming languages offer different levels of abstraction above hardware (Session 5):

- **IaaS (Infrastructure as a Service):** You get "virtual hardware": virtual machines, disks, and networks. You install and manage the Operating System, databases, and applications yourself. Examples: Amazon EC2, Azure Virtual Machines, Google Compute Engine.
- **PaaS (Platform as a Service):** You get a ready-made platform into which you simply upload your code. The provider takes care of the servers, Operating System, updates, and scaling. Examples: AWS Elastic Beanstalk, Azure App Service, Google App Engine, Heroku, and managed databases (Amazon RDS).
- **SaaS (Software as a Service):** You get the finished application directly, ready to use in your browser. You do not manage anything technical. Examples: Gmail, Microsoft 365, Teams, Jira, Salesforce, Zoom.
- **FaaS / Serverless:** An extreme form of PaaS: you write just a function, and the provider runs it automatically whenever an event occurs (e.g., an uploaded file or an HTTP request). You pay only for the milliseconds of execution time. Examples: AWS Lambda, Azure Functions.

![Fig. 1 — Who manages what: On-Premises, IaaS, PaaS, SaaS](/images/sessions/it-made-easy/s8/fig01_cloud_models.png)
<span class="image-caption">**Fig. 1** — Division of responsibilities between the customer and the cloud provider:</span>

- **Columns:** The four models, from your own infrastructure (On-Premises) to SaaS.
- **Rows:** The layers of a system, from networking and physical servers (bottom) to the application and data (top).
- **Blue:** What you manage. **Green:** What the provider manages.
- **The rule:** The further right you move, the less administration work you have, but also the less control.

### 1.3 Virtualization — Multiple computers inside a single one

How can a provider rent out "servers" in a matter of seconds without anyone physically walking into a data center? Through **virtualization**.

- **Virtual Machine (VM):** A complete computer simulated in software: it has a virtual processor, virtual memory, a virtual disk, and its own Operating System (Windows or Linux), even though it runs on the exact same physical server alongside dozens of other virtual machines.
- **Hypervisor:** The software that creates and manages virtual machines. It divides the server's real hardware resources (CPU cores, RAM, disks) among the virtual machines and isolates them from one another, much like an Operating System isolates processes (Session 4), only one level deeper.
  - **Type 1 (bare-metal):** Runs directly on the hardware, with no host Operating System underneath. Examples: VMware ESXi, Microsoft Hyper-V, KVM (in Linux), AWS Nitro. These are used in data centers.
  - **Type 2 (hosted):** Runs like a regular application on top of an existing Operating System. Examples: VirtualBox, VMware Workstation. These are used on laptops for testing.
- **Hardware support:** Modern processors include special virtualization instructions (Intel VT-x, AMD-V) that allow virtual machines to run at nearly the speed of bare-metal hardware.

### 1.4 Containers — Virtualization "in Bulk"

A virtual machine is heavy: each one contains a full Operating System, takes up gigabytes of disk space, and takes tens of seconds to boot. To run dozens of small services efficiently, the industry adopted a far lighter solution: **containers**.

- **What is a container?** A package containing the application and **everything it needs to run** (libraries, dependencies, configuration files), **without its own Operating System**. All containers on a server share the same kernel (Session 4), while isolation between them is enforced by Linux kernel mechanisms (*namespaces* and *cgroups*).
- **The advantages:** Containers take up megabytes instead of gigabytes, start in seconds (or less), and run **identically** on a developer's laptop, on a CI agent, and in production. You will recognize this as the solution to the "*It works on my machine!*" problem from Session 5.
- **Docker (2013):** Made containers simple and mainstream. A plain text file called a **Dockerfile** describes step by step how to build the application **image**; from that single image, any number of identical containers can be started.
- **Kubernetes (2014):** Originally a Google project, today it is the industry standard for container **orchestration**: it automatically deploys containers across tens or hundreds of servers, restarts them when they crash, scales them out when traffic spikes, and distributes incoming requests among them.

An example of a Dockerfile for a Playwright automated testing project:

```dockerfile
# Base image: Node.js + Playwright browsers, pre-installed
FROM mcr.microsoft.com/playwright:v1.49.0-jammy

WORKDIR /app                 # working directory inside the container
COPY package*.json ./        # copy the dependency manifest files
RUN npm ci                   # install the exact versions from package-lock.json
COPY . .                     # copy the test files

CMD ["npx", "playwright", "test"]   # command executed when the container starts
```

![Fig. 2 — Virtual machines vs. containers](/images/sessions/it-made-easy/s8/fig02_vm_vs_containers.png)
<span class="image-caption">**Fig. 2** — Two ways of partitioning a physical server:</span>

- **Virtual machines (left):** The hypervisor partitions the hardware; each VM runs its own complete Operating System (Guest OS), on top of which the application runs.
- **Containers (right):** A single Operating System with a single shared kernel; the container engine (e.g., Docker) runs multiple isolated containers, each holding only the application and its dependencies.
- **The trade-off:** VMs provide stronger isolation; containers are much lighter, faster, and denser.

![Photo 2 — Shipping containers on a vessel](/images/sessions/it-made-easy/photos/s8_containers.jpg)
<span class="image-caption">**Photo 2** — Shipping containers stacked aboard the vessel Edith Maersk. The standardized shipping container (invented in the 1950s) revolutionized global trade: no matter how different the cargo inside, the container always has the exact same dimensions and can be loaded onto any ship, train, or truck. Docker borrowed this exact idea—and even the name. Source: Maersk Line, Wikimedia Commons, CC BY-SA 2.0 license.</span>

::: tip 💡 QualiAdept Analogy: "Your Own House, a Rented Apartment, a Hotel, and a Restaurant"
Imagine you need a place to eat and sleep.

- **On-Premises** is **your own house**: you build it, fix the roof, pay property taxes, and replace the boiler when it breaks. Total control, total responsibility.
- **IaaS** is an **unfurnished rented apartment**: the landlord takes care of the building, plumbing, and elevator, while you bring your own furniture and appliances and do the cleaning.
- **PaaS** is a **hotel room**: the bed, towels, and housekeeping are provided; you just show up with your luggage (your code).
- **SaaS** is **dining at a restaurant**: you don't cook, wash the dishes, or buy the ingredients. You just order and eat.

And a **container** is like a **standard carry-on suitcase**, built to the exact same dimensions everywhere: you can take it into any hotel, apartment, or house, and inside you have the exact same items arranged in the exact same way.
:::

::: warning 🕵️ The Tester's Eye: The Cloud Changes How We Test
- **Ephemeral Environments:** Instead of a single shared test environment used by the entire team, many companies automatically spin up a brand-new environment for every Pull Request (using containers and infrastructure defined as code), test it, and tear it down after merge. A tester must always know which environment and which version the tests are running against.
- **Running tests in containers:** Running Playwright tests inside an official Docker image guarantees that browsers, fonts, and system dependencies are identical locally and in CI. Recall the visual regression tests from Session 6, which are sensitive to font rendering differences.
- **Auto Scaling:** Performance testing in the cloud must also verify scaling behavior: how long does it take for new instances to come online? What happens to incoming requests during those seconds?
- **Cloud costs:** In the cloud, a load test accidentally left running over the weekend or a forgotten test environment can rack up a bill of thousands of euros. Responsible testing includes shutting down resources after use.
- **Single-provider dependency:** In Session 7 you saw what happens when a single central component goes down. Major cloud provider outages (rare, yet real) can take down thousands of applications at once. Testing architectures deployed across multiple Availability Zones or regions (*multi-AZ*, *multi-region*) is a key part of resilience testing.
:::

::: info 🧪 Reflection Exercise
Make a list of five applications or services you use every day (email, file storage, music, messaging, work apps). For each one, try to guess: is it SaaS? Which cloud provider do you think it runs on? Then think: if you were the tester for a SaaS application used by customers all across Europe, what would you test differently compared to an application installed individually on each customer's computer?
:::

---

## Chapter 2: Cryptography — How We Protect Data (Symmetric vs. Asymmetric Encryption / RSA) 🔐

::: info 🧠 Perspective
In Session 7 we saw that data travels across cables, routers, and Wi-Fi networks controlled by companies and individuals we do not know. Any packet can be intercepted along the way. The only viable solution is to ensure that even though anyone may see the message, **nobody except the intended recipient can understand it**. That is the mission of **cryptography**: the art and science of hiding the meaning of a message. And its foundation is, once again, the mathematics that the processor performs on the bits from Session 3.
:::

### 2.1 Basic vocabulary

- **Plaintext:** The original, human-readable message: `My password is 1234`.
- **Ciphertext:** The transformed, seemingly meaningless message: `8f3a9c...`.
- **Encryption algorithm (Cipher):** The mathematical recipe used to perform the transformation.
- **Key:** A secret number (typically hundreds or thousands of bits long) that controls the algorithm. The exact same algorithm, given different keys, produces completely different ciphertexts.
- **Kerckhoffs's Principle (1883):** A cryptographic system must remain secure **even if everyone knows how the algorithm works**; only the key needs to remain secret. That is why modern algorithms (AES, RSA) are publicly published and scrutinized for years by thousands of cryptographers worldwide.

### 2.2 A brief history: from Caesar to Enigma

- **The Caesar Cipher (Ancient Rome):** Each letter is replaced by the letter a fixed number of positions further down the alphabet (e.g., shifted by 3 positions: A → D, B → E). The key is the number 3. Since there are only 25 possible keys, anyone can try them all in a few minutes.
- **Enigma (World War II):** An electromechanical machine used by the German military in which every keystroke sent electrical current through multiple **rotors** that stepped forward after each letter. Pressing the same letter twice encrypted it differently each time. The number of possible configurations was on the order of **10<sup>23</sup>** (one hundred sextillion), leading the Germans to believe Enigma was unbreakable.
- **Bletchley Park:** Building upon pioneering work by Polish mathematicians Marian Rejewski, Jerzy Różycki, and Henryk Zygalski, a British team of mathematicians that included **Alan Turing** constructed electromechanical machines called **Bombes**. These machines automatically tested thousands of candidate Enigma configurations. Historians estimate that breaking German ciphers shortened the war in Europe by up to two years.

![Photo 3 — The Enigma machine](/images/sessions/it-made-easy/photos/s8_enigma.jpg)
<span class="image-caption">**Photo 3** — An Enigma cipher machine (Model K, used by the Swiss Army), from the Swiss Army cryptography collection. Beneath the lid are the three rotors, and above the keyboard sits the lampboard that lit up the encrypted letter. Source: Rama, Wikimedia Commons, CC BY-SA 2.0 FR license.</span>

![Photo 4 — The Bombe at Bletchley Park](/images/sessions/it-made-easy/photos/s8_bombe.jpg)
<span class="image-caption">**Photo 4** — Close-up of a working rebuild of the Bombe machine on display at Bletchley Park (United Kingdom). Each row of rotating drums simulated the rotors of an Enigma machine, automatically testing thousands of candidate keys. Source: Antoine Taveneaux, Wikimedia Commons, CC BY-SA 3.0 license.</span>

### 2.3 Symmetric encryption — A single key

In **symmetric encryption**, the **exact same key** is used for both encryption and decryption.

- **AES (Advanced Encryption Standard, 2001):** Today's global standard. It operates on 128-bit blocks and uses 128-, 192-, or 256-bit keys. A 256-bit key has 2<sup>256</sup> possible values—a number so vast that even if every computer on Earth guessed keys continuously until the death of the Sun, they would still not come close to trying them all.
- **The advantage:** It is **extremely fast**. Modern CPUs include dedicated hardware instructions (AES-NI) capable of encrypting gigabytes of data per second. AES encrypts your laptop's drive (BitLocker, FileVault), files stored in the cloud, and HTTPS traffic.
- **The key distribution problem:** If you and your bank want to communicate securely using AES, **both of you must possess the same secret key**. How do you send that key to the bank over the Internet without someone intercepting it? If you send it unencrypted, anyone can copy it. If you want to send it encrypted... you already need a shared key. For centuries, this chicken-and-egg dilemma seemed impossible to solve.

### 2.4 Asymmetric encryption — A pair of keys

In 1976, **Whitfield Diffie** and **Martin Hellman** published a revolutionary concept: **public-key cryptography**. In 1977, **Ron Rivest**, **Adi Shamir**, and **Leonard Adleman** at MIT turned that concept into a practical algorithm named **RSA**, after their initials.

- **The key pair:** Every participant has **two keys** that are mathematically linked:
  - **The public key:** Can be shared with anyone, or even published openly on the Internet.
  - **The private key:** Kept strictly secret by its owner and never leaves their device.
- **The golden rule:** Anything encrypted with a **public key** can be decrypted **only with its matching private key**. Anyone can lock a secret message for you, but only you can unlock and read it.
- **The math behind RSA, in brief:** Multiplying two large prime numbers together is trivial for a computer, whereas reversing the operation—factoring their product back into the original two primes—is **extraordinarily hard**. Modern RSA keys are **2048 or 4096 bits** long: the product has more than 600 decimal digits, and factoring it with current classical hardware would take longer than the age of the Universe.
- **A toy example (using tiny numbers):**
  - Choose two prime numbers: p = 5 and q = 11. Their product, n = 55, forms part of both keys.
  - Public key: (n = 55, e = 3). Private key: (n = 55, d = 27).
  - Encrypting message m = 7: c = 7³ mod 55 = 343 mod 55 = **13**.
  - Decrypting: 13²⁷ mod 55 = **7**. We recovered the original message!
  - When scaled up to 600-digit numbers, nobody can feasibly compute d from n and e alone.
- **The downside:** Asymmetric encryption is **hundreds or thousands of times slower** than AES.
- **Elliptic-Curve Cryptography (ECC):** A modern alternative to RSA that achieves equivalent security with much shorter keys (a 256-bit ECC key offers comparable strength to a ~3072-bit RSA key). It is widely used on mobile devices and in HTTPS.

![Fig. 3 — Symmetric vs. asymmetric encryption](/images/sessions/it-made-easy/s8/fig03_symmetric_vs_asymmetric.png)
<span class="image-caption">**Fig. 3** — Two encryption philosophies:</span>

- **Symmetric (top):** Ana and Bogdan use the exact same secret key (AES) to encrypt and decrypt. Fast, but the key must somehow be shared securely beforehand.
- **Asymmetric (bottom):** Ana encrypts using Bogdan's public key; only Bogdan's private key can decrypt the message. The public key can be known to everyone.
- **In practice:** The two approaches are combined, as we see next.

### 2.5 The hybrid solution — What actually happens in HTTPS

Modern security engineering combines the strengths of both approaches:

1. **Asymmetric** cryptography (or the Diffie–Hellman key exchange protocol) is used **only at the very beginning** of a connection to securely establish a shared **session key**, without that key ever crossing the network in plaintext.
2. **Symmetric** cryptography (AES or ChaCha20) is then used for **the entire remainder of the conversation**, using that session key at full speed.

This is the exact TLS "handshake" we briefly previewed in Session 7.

### 2.6 Hash functions — The digital fingerprint of data

A **cryptographic hash function** (e.g., **SHA-256**) turns any amount of input data—whether a short password or a 10 GB video file—into a fixed-length "fingerprint" (256 bits, written as 64 hexadecimal characters).

- **One-way (irreversible):** You **cannot reconstruct** the original data from its hash digest.
- **Deterministic:** The exact same input always produces the exact same fingerprint.
- **The avalanche effect:** Changing even a single bit of input produces a completely unrecognizable hash:
  - `SHA-256("QualiAdept")` = `ad6dc3b835ebf1f9...`
  - `SHA-256("qualiAdept")` = `2672cfeb647c3bdb...` (just one lowercase letter instead of uppercase)
- **Key uses:**
  - **Password storage:** A reputable website **never stores your actual password**—only a hash of it (computed using deliberately slow password-hashing algorithms such as bcrypt or Argon2, combined with a unique random value called a **salt**). When you log in, the server hashes the password you typed and compares it against the stored hash.
  - **File integrity verification:** Software download pages often publish the SHA-256 checksum of an installer so users can verify the downloaded file was not corrupted or tampered with.
  - **Digital signatures** (Chapter 3) and **Git** (every commit is identified by a cryptographic hash, Session 5).
- **Encryption ≠ Hashing ≠ Encoding:** Encryption is two-way (reversible with the right key); hashing is strictly one-way; encoding (e.g., **Base64**) provides zero security—anyone can decode it instantly without a key.

![Photo 5 — Alan Turing](/images/sessions/it-made-easy/photos/s8_turing.jpg)
<span class="image-caption">**Photo 5** — Alan Turing (1912–1954), British mathematician, one of the key architects behind breaking Enigma at Bletchley Park and a founding father of theoretical computer science and artificial intelligence (1951 photograph). Source: Elliott & Fry, Wikimedia Commons, public domain.</span>

::: tip 💡 QualiAdept Analogy: "The House Key and the Locked Mailbox with a Slot"
- **Symmetric encryption** is like **your front-door key**: the same key both locks and unlocks the door. It is fast and convenient, but if you want to give a friend access, you must physically hand them a copy of the key—and if someone steals it along the way, they can walk right in anytime.
- **Asymmetric encryption** is like a **locked mailbox with a drop slot**: anyone on the street can drop a letter through the slot (**the public key**), yet only the owner holding the brass key (**the private key**) can open the box and read the letters inside. You can post the mailbox's address on billboards across town with zero risk.
- **The hybrid solution** is like dropping an envelope containing **a spare copy of your house key** through the slot of your friend's locked mailbox. Only your friend can retrieve it—and from that moment on, both of you can use the fast house key.
- **A hash function** is like a **human fingerprint**: you can immediately verify whether a person matches their record by comparing fingerprints, yet you can never reconstruct the entire person starting only from a fingerprint.
:::

::: warning 🕵️ The Tester's Eye: Cryptographic Bugs Are Invisible Until They Become Catastrophic
- **Passwords must never be exposed:** Verify that user passwords never appear in URLs (`?password=...`), application logs, API responses, confirmation emails ("Your account has been created, your password is..."), or error messages. A "Forgot password" feature must send a time-limited reset link—never the user's existing password.
- **Base64 is not encryption:** If you spot a value in a cookie or API response that looks like `dXNlcj1hbmE7cm9sZT11c2Vy`, try decoding it (using any decoder tool or `atob()` in your browser console). If it decodes to `user=ana;role=user`, the application has a severe security flaw: what happens if a user edits it to `role=admin` and re-encodes it?
- **JWT tokens:** Many modern APIs use **JWT** (JSON Web Token) bearer tokens made of three Base64-encoded parts separated by dots. Their *payload* is **readable by anyone**, but protected against tampering by a cryptographic **signature**. Test thoroughly: does the server reject a modified token? An expired token? A token whose signing algorithm header has been changed to `none`?
- **Never roll your own crypto:** If you hear that a team invented "its own custom encryption algorithm," treat it as a major red flag. The golden rule in security engineering is simple: rely exclusively on battle-tested, standardized algorithms and libraries.
:::

::: info 🧪 Reflection Exercise
Open your browser's developer console (`F12` → *Console*) and run `btoa("Password123")`. Copy the output string and pass it into `atob("...")`. What did you observe? Next, search online for a "SHA-256 online" calculator and compute the hash of `Password123`, followed by `password123`. How different are the two digests? Based on this, why should a website never be technically capable of emailing you your forgotten password?
:::

---


<InteractiveChallenge id="it-s8-1" />

## Chapter 3: SSL/TLS Certificates and Digital Signatures ✍️

::: info 🧠 Perspective
Cryptography from Chapter 2 solves one half of the problem: nobody can eavesdrop on your message in transit. Yet an equally dangerous question remains: **who am I actually talking to?** If an attacker manages to slip between you and your bank (for instance, via a rogue public Wi-Fi hotspot) and hands you **their own** public key while pretending to be the bank, you will dutifully encrypt all your secrets... straight for the attacker. We need a way to **prove identity** and guarantee that a message was not altered along the way. The answer lies in **digital signatures** and **digital certificates**.
:::

### 3.1 Digital signatures — Proof of authorship and integrity

In asymmetric cryptography, you saw that data encrypted with a public key can only be decrypted with the corresponding private key. The math also works in reverse: anything "signed" with a **private key** can be verified by anyone holding the matching **public key**.

- **Signing (performed by the sender):**
  1. Compute the cryptographic **hash** of the document (e.g., SHA-256)—its unique digital fingerprint.
  2. Cryptographically sign ("encrypt") that hash using the sender's **private key**. The resulting value is the **digital signature**, which travels alongside the document.
- **Verification (performed by anyone):**
  1. The recipient independently computes the SHA-256 hash of the received document.
  2. Using the sender's **public key**, the recipient verifies the signature to extract the original signed hash.
  3. If the two hashes match **bit for bit**, two crucial properties are proven simultaneously:
     - **Authenticity:** The document was signed by whoever possesses the private key (the genuine sender).
     - **Integrity:** Not a single bit of the document was modified after signing (otherwise the avalanche effect would yield a completely different hash).
- **Non-repudiation:** The sender cannot later deny having signed the document, since they alone hold the private key.
- **Where you encounter them every day:** Legally binding electronic contracts (across the European Union, a Qualified Electronic Signature carries the exact same legal weight as a handwritten signature under the eIDAS Regulation), Windows, macOS, and Android system updates (the OS refuses to install updates not signed by the vendor), App Store and Google Play apps, hardware drivers (Session 4), signed Git commits, and JWT tokens.

![Fig. 4 — Digital signatures: signing and verification](/images/sessions/it-made-easy/s8/fig04_digital_signature.png)
<span class="image-caption">**Fig. 4** — How a document is digitally signed and verified:</span>

- **Signing (top):** Document → hash function → digest → signed with the sender's private key → signature attached to the document.
- **Verification (bottom):** The recipient hashes the received document and checks the signature using the sender's public key.
- **Comparison:** If both digests match, the document is authentic and unaltered; if they differ, either the document was modified or the signature is forged.

### 3.2 The digital certificate — A website's "ID card"

A public key by itself is just a giant number. How does your browser know for sure that a given public key genuinely belongs to `my-bank.com`? That is the job of a **digital certificate** (the **X.509** standard): an electronic credential that binds a public key to a verified identity and is **digitally signed by a trusted third party**.

Among other fields, a certificate contains:

- **Subject:** The domain name (e.g., `lms.qualiadept.eu`) and, in some cases, the verified organization name.
- **The site's public key.**
- **Issuer:** The Certificate Authority that verified and issued it.
- **Validity period:** The "Not Before" start date and "Not After" expiration date.
- **Subject Alternative Names (SAN):** Every hostname covered by the certificate (e.g., `qualiadept.eu`, `www.qualiadept.eu`, `*.qualiadept.eu`).
- **The issuer's digital signature.**

### 3.3 Certificate Authorities and the Chain of Trust

A **Certificate Authority (CA)** is an organization (such as **DigiCert**, **Sectigo**, **GlobalSign**, or the non-profit **Let's Encrypt**) that verifies that an applicant genuinely controls a domain and digitally signs their certificate.

- **The Chain of Trust:**
  1. **Root CA certificate:** Belongs to a root Certificate Authority and comes **pre-installed** inside your Operating System or browser trust store. Right now, your computer holds a list of well over a hundred root certificates that it trusts implicitly.
  2. **Intermediate CA certificate:** Signed by the Root CA. Authorities issue customer certificates from intermediate CAs so that the ultra-sensitive root private key can remain locked away completely offline.
  3. **Leaf (End-Entity) certificate:** The website's own certificate, signed by the Intermediate CA.
- **How the browser validates it:** On every HTTPS connection, the browser walks up this chain, verifying each digital signature until it reaches a Root CA in its built-in trust store. If any link in the chain is missing, expired, or mismatched, the browser blocks access with a prominent warning such as **"Your connection is not private"** (`NET::ERR_CERT_...`).
- **Let's Encrypt (2015):** A free, fully automated Certificate Authority that played a decisive role in lifting global HTTPS adoption from under half of web traffic to well over 90%. Its certificates are valid for 90 days and renew automatically.

![Fig. 5 — A certificate's Chain of Trust](/images/sessions/it-made-easy/s8/fig05_chain_of_trust.png)
<span class="image-caption">**Fig. 5** — From the website's leaf certificate up to the trusted root:</span>

- **Website certificate (bottom):** `lms.qualiadept.eu`, signed by an Intermediate CA.
- **Intermediate certificate (middle):** Signed by the Root CA.
- **Root certificate (top):** Pre-installed in the Operating System and browser; self-signed.
- **Verification:** The browser climbs the chain verifying each signature; once it reaches a trusted root, the secure connection icon appears.

### 3.4 TLS revisited — Now with all the pieces in place

We now have every concept needed to understand the full TLS handshake (specifically modern **TLS 1.3**, standardized in 2018) that we first met in Session 7:

1. **ClientHello:** The browser sends the TLS versions and cipher suites it supports, along with its Diffie–Hellman key-share "half."
2. **ServerHello + Certificate:** The server picks the cipher suite, sends back its own Diffie–Hellman key-share "half," and presents its **digital certificate** (along with any intermediate certificates).
3. **Proof of possession:** The server **digitally signs** the handshake transcript up to that point using its **private key**. This proves it genuinely owns the private key matching the certificate—rather than merely replaying someone else's public certificate.
4. **Verification:** The browser validates the chain of trust, expiration dates, domain name (SAN), and handshake signature.
5. **Session key derivation:** From the two Diffie–Hellman halves, both sides independently compute the exact same **symmetric session key**, without that secret ever traversing the network.
6. **Encrypted data:** All subsequent HTTP traffic is symmetrically encrypted at high speed using AES or ChaCha20 with that session key.

- **SSL vs. TLS:** **SSL** (*Secure Sockets Layer*) was the original protocol designed at Netscape in the 1990s. Every version of SSL—as well as early TLS 1.0 and 1.1—is now deprecated and disabled by modern browsers. Out of habit, people still say "SSL certificate," even though the underlying protocol today is **TLS 1.2** or **TLS 1.3**.
- **Forward Secrecy:** Because ephemeral Diffie–Hellman generates a fresh temporary key for every single session, even if an attacker somehow stole a server's private key years later, they still could not decrypt past traffic they had recorded.

::: tip 💡 QualiAdept Analogy: "The ID Card, the Notary's Stamp, and the Issuing Authority"
- **A digital signature** is like a **personal wax seal** pressed onto a letter: only you hold the signet ring (private key), while anyone can compare the wax impression against your published emblem (public key). If someone steamed open the envelope and altered a single word, the broken seal immediately gives them away.
- **A digital certificate** is like a **national ID card**: it states who you are (the domain name), shows your photograph (the public key), and lists an expiration date.
- **A Certificate Authority** is like the **government agency that issues ID cards** (such as the passport office or police registry). You don't trust an ID card just because a stranger handed it to you—you trust it because it was issued by an authority you recognize, whose security features cannot easily be forged.
- **The Chain of Trust** is like a **notarized document**: you trust the local notary's stamp because the notary is licensed by the Ministry of Justice, which you trust implicitly.
:::

::: warning 🕵️ The Tester's Eye: Certificates Expire, and Testers Can Save the Day
- **Certificate expiration:** An expired TLS certificate **instantly** locks out every user without a single line of application code having changed. It remains one of the most common causes of high-profile production outages, even at tech giants. A simple automated daily check asserting that your certificate expires more than 30 days in the future can prevent a crisis.
- **Inspecting a certificate:** Click the tune/lock icon to the left of the browser's address bar → *Connection is secure* → *Certificate is valid*. Check the issuer, validity dates, and Subject Alternative Names (SAN). Always test domain variations too: `qualiadept.eu`, `www.qualiadept.eu`, and staging subdomains. A certificate issued only for `www` will trigger a scary browser warning on the bare domain without `www`.
- **Test environments and self-signed certificates:** Internal staging environments frequently use self-signed certificates, prompting teams to configure automated tests to bypass certificate checks (e.g., `ignoreHTTPSErrors: true` in Playwright). While acceptable in an isolated test environment, **that flag must never leak into production test runs**, where it would mask the exact certificate failures you need to catch.
- **Mixed Content:** An HTTPS page that loads images, stylesheets, or scripts over plain HTTP weakens security. Browsers often block those insecure subresources outright, leaving the page visually or functionally broken. Keep an eye on the browser console for *Mixed Content* warnings.
- **Code signing verification:** For mobile and desktop apps, make sure you test installing **properly signed** release builds. An unsigned or improperly signed installer may be blocked by the Operating System (Windows SmartScreen, macOS Gatekeeper) before the user can even launch it.
:::

::: info 🧪 Reflection Exercise
Open three different websites (for instance, your bank's website, Wikipedia, and a news portal) and inspect each site's certificate as described above. Note down who issued the certificate, when it expires, and how many levels appear in its Chain of Trust. Next, visit the test site **expired.badssl.com**. What warning does your browser display, and how do you think an everyday shopper would react if your online store's certificate expired on a Friday evening?
:::

---

## Chapter 4: Databases (SQL vs. NoSQL) — Where the World Stores Big Data 🗄️

::: info 🧠 Perspective
Every application we have explored so far needs to **remember** things: user accounts, orders, messages, scores, test results. In Session 4 we saw how the Operating System organizes bits on disk into files and folders. Yet an online store with ten million products and a thousand orders per minute cannot keep its data in an Excel spreadsheet. It needs specialized software capable of finding a single record among billions in milliseconds, handling thousands of simultaneous updates without tangling them together, and losing nothing even if the power goes out mid-operation. That specialized system is a **database**.
:::

### 4.1 What is a database?

- **Database:** An organized collection of data stored and accessed electronically.
- **DBMS (Database Management System):** The software engine that manages the database: it receives queries, executes them, enforces access control, maintains data consistency, and handles backups. Examples: PostgreSQL, MySQL, Microsoft SQL Server, Oracle, MongoDB, Redis.
- **The relational model (1970):** IBM computer scientist **Edgar F. Codd** published the idea that would dominate the next 50 years of computing: data is organized into **tables** (formally called *relations*) made up of **rows** (records) and **columns** (attributes), with tables linked together through shared values.

![Photo 6 — IBM 350 RAMAC](/images/sessions/it-made-easy/photos/s8_ramac.jpg)
<span class="image-caption">**Photo 6** — Disk drive mechanism of the IBM 350 RAMAC (1956), the world's first commercial hard disk drive, on display at the Computer History Museum. It used 50 platters measuring 61 cm (24 inches) in diameter to store roughly 3.75 MB of data. Today, a fingernail-sized microSD card holds more than a million times as much. Source: Arnold Reinhold, Wikimedia Commons, CC BY-SA 3.0 license.</span>

### 4.2 Relational databases and SQL

In a relational database, the structure of the data (its **schema**) is defined up front: every table has columns with strict data types (integer, text, date, monetary decimal).

- **Primary Key:** A column (commonly `id`) that **uniquely** identifies every row in a table.
- **Foreign Key:** A column that references the primary key of another table, establishing a **relationship** between them. For instance, the `customer_id` column in the `orders` table indicates which customer placed each order.
- **SQL (Structured Query Language):** The standard language used to query and modify relational data. It is a **declarative** language (recall the language pyramid from Session 5): you state **what** data you want, not **how** the engine should find it. Its core commands are `SELECT` (read), `INSERT` (create), `UPDATE` (modify), and `DELETE` (remove).

An example query: "Which customers live in Bucharest, and how many orders has each of them placed in 2026?"

```sql
SELECT c.name, COUNT(o.id) AS order_count, SUM(o.total) AS total_amount
FROM customers c
JOIN orders o ON o.customer_id = c.id
WHERE c.city = 'Bucharest'
  AND o.order_date >= '2026-01-01'
GROUP BY c.name
ORDER BY total_amount DESC;
```

- **Index:** An auxiliary data structure (most commonly a **B-Tree**) that allows the database to locate rows by a specific column rapidly—just like the alphabetical index at the back of a textbook. Without an index, looking up a customer by email in a 50-million-row table requires scanning every single row (*full table scan*); with an index, it takes a few milliseconds.

![Fig. 6 — Relational tables and the relationship between them](/images/sessions/it-made-easy/s8/fig06_relational_tables.png)
<span class="image-caption">**Fig. 6** — Two tables linked by a foreign key:</span>

- **The `customers` table (left):** Each customer has a unique `id` (primary key), a name, and a city.
- **The `orders` table (right):** Each order has its own `id` plus a `customer_id` column pointing to the customer who placed it (foreign key).
- **The relationship:** One customer can place many orders (a "one-to-many" relationship); a `JOIN` query brings them back together.

### 4.3 Transactions and ACID properties

What happens if, halfway through a 500-euro bank transfer from Ana's account to Bogdan's account, the server loses power right after the money was deducted from Ana's balance—but before it was added to Bogdan's? Relational databases prevent such disasters through **transactions**, which guarantee four properties known by the acronym **ACID**:

- **A — Atomicity:** A transaction executes **all-or-nothing**. Either both operations (the debit and the credit) succeed together, or neither takes effect (*rollback*).
- **C — Consistency:** Every transaction moves the database from one valid state to another valid state while respecting all defined constraints (e.g., an account balance may never drop below zero if that rule is enforced).
- **I — Isolation:** Concurrent transactions running at the same moment do not interfere with one another. Recall the *race conditions* from Session 4: if two shoppers click "Buy" on the very last item in stock at the exact same instant, isolation ensures only one order succeeds.
- **D — Durability:** Once a transaction is confirmed (*committed*), it stays saved permanently—even if the power fails a millisecond later. Databases achieve this using a **Write-Ahead Log**, just like the journaling file systems from Session 4.

### 4.4 NoSQL databases — When tables are no longer enough

In the 2000s, companies like Google, Amazon, and Facebook began dealing with unprecedented data volumes and concurrent user counts. Traditional relational databases—originally engineered to run on a single beefy server—were difficult to stretch across thousands of machines. That challenge gave rise to **NoSQL** ("*Not Only SQL*") databases:

- **Document databases (e.g., MongoDB, Couchbase, Amazon DocumentDB):** Store data as JSON-like documents. Each document can carry its own fields (flexible schema).
- **Key–value stores (e.g., Redis, Amazon DynamoDB):** The simplest model of all: every value is retrieved via a unique key, like a giant dictionary. Redis keeps data in RAM and responds in microseconds, making it a favorite for caching and user sessions.
- **Wide-column stores (e.g., Apache Cassandra, HBase):** Optimized for massive write throughput distributed across hundreds of nodes (e.g., chat message history, IoT sensor streams).
- **Graph databases (e.g., Neo4j):** Represent data as nodes and edges connecting them. Ideal for social networks ("friends of my friends"), recommendation engines, and fraud-ring detection.

Here is that same customer stored inside a document database:

```json
{
  "_id": "c-1042",
  "name": "Ana Popescu",
  "city": "Bucharest",
  "orders": [
    { "id": 501, "total": 349.99, "products": ["Mechanical keyboard"] },
    { "id": 517, "total": 89.50,  "products": ["Mouse", "Mousepad"] }
  ]
}
```

- **Horizontal scaling (Sharding):** Data is automatically partitioned across many servers (e.g., customers A–M on one shard, N–Z on another). Increasing capacity is as straightforward as adding more servers.
- **The CAP Theorem:** When a network partition occurs between nodes in a distributed system, the system cannot simultaneously guarantee both strict **Consistency** (every node sees the exact same data at the exact same instant) and **Availability** (every non-failing node returns a response). Many NoSQL databases prioritize availability and settle for **eventual consistency**: updates propagate across all replicas within milliseconds or a few seconds.

![Fig. 7 — SQL vs. NoSQL](/images/sessions/it-made-easy/s8/fig07_sql_vs_nosql.png)
<span class="image-caption">**Fig. 7** — Two ways of organizing the same data:</span>

- **SQL (left):** Fixed-schema tables linked by keys; full ACID transactions; typically scaled vertically (buying a bigger server).
- **NoSQL (right):** Documents, key–value pairs, wide columns, or graphs; flexible schema; scaled horizontally (adding more servers).
- **Making the choice:** Neither approach is universally "better"; most modern architectures combine them (e.g., PostgreSQL for orders and payments, Redis for caching, Elasticsearch for full-text search).

::: tip 💡 QualiAdept Analogy: "The Notary's Archive and the Box of Folders"
- **A relational database** is like **a notary's official archive**: every deed uses a strict standardized form with identical fields filled out the exact same way. Every form is numbered and cross-referenced ("see deed no. 1042"). No deed is ever half-recorded: either it is fully signed and stamped, or it does not exist at all (**ACID**). That pristine order comes at a price, though: adding a brand-new field requires updating all the forms.
- **A document NoSQL database** is like **a filing box of manila folders**: each folder can hold whatever documents you like, in whatever layout makes sense. It is super flexible, and as your collection grows you can easily split folders across dozens of boxes in separate rooms. However, if you suddenly ask for "every customer in Bucharest who ever bought a keyboard," you may have to open a lot of folders.
- **An index** is the **alphabetical directory** at the front of the archive: instead of reading every single deed from cover to cover, you flip straight to "P" and immediately see which shelf holds the Popescu file.
:::

::: warning 🕵️ The Tester's Eye: SQL Is a Tester's Superpower
- **Verifying data directly in the database:** A thorough test does not stop at seeing "Order placed successfully!" on screen. A tester comfortable with SQL queries the test database directly to confirm that exactly one row was created in the `orders` table, with the exact expected total, status, and `customer_id`. Many automated testing frameworks perform such database assertions right after UI or API steps.
- **Test data setup:** With SQL, you can craft edge-case scenarios in seconds: a customer with 0 orders, another with 1,000 orders, an item with stock equal to `1` (for the concurrency race-condition test from Session 4), or a locked account.
- **SQL Injection:** One of the oldest and most devastating vulnerabilities (OWASP Top 10, Session 7). If an application builds SQL queries by concatenating raw user input directly into a string, typing `' OR '1'='1` into a login field can trick the query condition into always evaluating to true. In your test environment, try such inputs in search bars and login forms: the application must treat them safely as literal text (via **parameterized queries / prepared statements**), never as executable SQL commands.
- **Eventual consistency in automated tests:** Against a distributed NoSQL backend, an automated test that creates a record and queries for it a millisecond later on another replica might not see it yet—causing intermittent, *flaky* failures. Tests must explicitly poll/wait for eventual consistency (with bounded retries) rather than assuming instantaneous propagation.
- **`NULL` values:** In SQL, `NULL` represents "unknown / missing value" and behaves counterintuitively: `NULL = NULL` does not evaluate to true! Always test optional fields left blank (remember Null Pointers from Session 5).
:::

::: info 🧪 Reflection Exercise
Think about a food-delivery app. Which tables would you design in a relational database (for example: `customers`, `restaurants`, `products`, `orders`)? How would they relate to one another? Next, consider the live GPS coordinates of delivery couriers on the map, updated every two seconds for tens of thousands of couriers at once. Would you store those real-time location pings in the same relational database, or pick a different kind of data store? Why?
:::

---

## Chapter 5: Fundamentals of Artificial Intelligence — Neural Networks and Data Modeling 🤖

::: info 🧠 Perspective
Throughout this entire course we have looked at computers that do **strictly** what we tell them: the CPU executes instructions (Session 1), the programmer writes explicit rules in code (Session 5), and the tester checks whether those rules were followed. Yet how would you write explicit code to recognize a cat in a photo? What rules would you write? "If it has pointy ears..." What if the cat is facing away? Curled up in dim light? For certain problems, hand-coding every rule is practically impossible. **Artificial Intelligence (AI)**—and **Machine Learning (ML)** in particular—flips the paradigm on its head: instead of feeding the computer rules, we feed it **examples**, and the machine derives the rules on its own. In this chapter we look under the hood at how a machine "learns"—and what testers need to know when a system is no longer 100% predictable.
:::

### 5.1 A brief history of artificial intelligence

- **1943:** Neurophysiologist Warren McCulloch and logician Walter Pitts propose the first mathematical model of an artificial neuron, inspired by biological brain cells and Boolean logic gates (Session 3).
- **1950:** **Alan Turing** publishes his landmark paper "*Computing Machinery and Intelligence*," opening with the question "Can machines think?" and introducing the famous **Turing Test**.
- **1956:** At the Dartmouth Summer Research Project in the United States, computer scientist John McCarthy coins the term **"Artificial Intelligence."**
- **1958:** Psychologist **Frank Rosenblatt** builds the **Perceptron**, the first machine capable of learning from examples to recognize simple visual patterns.
- **1970s and 1980s — The "AI Winters":** Overblown promises, underpowered hardware, and scarce digital data trigger waves of disillusionment and funding cuts.
- **1986:** David Rumelhart, **Geoffrey Hinton**, and Ronald Williams popularize the **backpropagation** algorithm, making it practical to train multi-layer neural networks.
- **1997:** IBM's **Deep Blue** defeats reigning World Chess Champion Garry Kasparov (in the Bonus Chapter we will see why this wasn't actually "machine learning").
- **2012 — The Deep Learning revolution:** **AlexNet**, a deep neural network trained on GPUs (Session 6), wins the ImageNet visual recognition challenge by a landslide.
- **2017:** Google researchers publish "*Attention Is All You Need*," introducing the **Transformer** architecture that underpins every modern large language model.
- **2022:** The launch of **ChatGPT** (November 30, 2022) brings **Large Language Models (LLMs)** into the daily lives of hundreds of millions of people.
- **2024:** The **Nobel Prize in Physics** is awarded to John Hopfield and Geoffrey Hinton for foundational discoveries and inventions that enabled machine learning with artificial neural networks.

![Photo 7 — The Mark I Perceptron](/images/sessions/it-made-easy/photos/s8_perceptron.jpg)
<span class="image-caption">**Photo 7** — The Mark I Perceptron, built after Frank Rosenblatt's design at the Cornell Aeronautical Laboratory and demonstrated by the U.S. Navy as an "embryo of an electronic computer that [the Navy] expects will be able to walk, talk, see, write, reproduce itself and be conscious of its existence"—starting with recognizing letters of the alphabet. A 400-photocell camera (left) served as its "eye," while electric motors physically turned potentiometers to adjust its weights. Source: National Museum of the U.S. Navy, Wikimedia Commons, public domain.</span>

### 5.2 What does it actually mean for a machine to "learn"?

- **Classical programming:** Rules + Data → Answers. A human programmer writes the explicit logic (`if amount > 1000 then require confirmation`).
- **Machine Learning:** Data + Known Answers → **Rules** (a **model**). We show the computer tens of thousands of historical card transactions labeled either "fraud" or "legitimate," and the training algorithm discovers the distinguishing statistical patterns on its own.
- **The model:** The artifact produced by training: a giant mathematical function containing millions or billions of numerical **parameters**, capable of taking unseen input data and outputting a prediction.
- **The three main paradigms of learning:**
  - **Supervised Learning:** Training examples come with **labels** (the known right answer). Examples: email spam filtering ("spam" vs. "not spam"), apartment price estimation, handwritten digit recognition.
  - **Unsupervised Learning:** Examples have **no** labels; the algorithm uncovers hidden structure and clusters on its own. Example: grouping an online store's shoppers into behavioral segments.
  - **Reinforcement Learning:** An "agent" learns by trial and error, receiving numerical rewards or penalties for its actions. This is how DeepMind's AlphaGo mastered the game of Go and how legged robots learn to walk.

### 5.3 The artificial neuron

Mathematically, a single artificial neuron is surprisingly straightforward:

1. **Inputs (x₁, x₂, ..., xₙ):** Numbers describing the input example (e.g., pixel brightness values in an image, or the amount and hour of a card transaction).
2. **Weights (w₁, w₂, ..., wₙ):** One number per input indicating **how important** that input is. Together, these weights hold the neuron's learned "knowledge," tuned during training.
3. **Weighted sum + bias:** z = w₁·x₁ + w₂·x₂ + ... + wₙ·xₙ + b. The bias (*b*) acts as an adjustable threshold that shifts the sum.
4. **Activation function:** Shapes the sum into the neuron's output signal. Today's workhorse is **ReLU** (keeps positive numbers unchanged and clamps negative numbers to 0); another classic choice, **sigmoid**, squashes any number smoothly into the range between 0 and 1, useful for expressing probabilities.

![Fig. 8 — An artificial neuron](/images/sessions/it-made-easy/s8/fig08_artificial_neuron.png)
<span class="image-caption">**Fig. 8** — Anatomy of an artificial neuron:</span>

- **Inputs (left):** Values x₁, x₂, x₃ describing the example.
- **Weights:** Each input is multiplied by its corresponding weight (w₁, w₂, w₃); larger weights signify stronger influence.
- **Sum (Σ):** All weighted products are added together along with the bias term b.
- **Activation:** An activation function (such as ReLU or sigmoid) produces the neuron's final output, passed onward to the next layer.

### 5.4 Neural networks and "depth"

A single neuron on its own can only learn trivial linear boundaries. The magic comes from **wiring thousands or millions of neurons together** across successive **layers**:

- **Input layer:** Receives the raw numerical features (e.g., the 784 pixel brightness values of a 28 × 28 grayscale image of a handwritten digit).
- **Hidden layers:** Each layer transforms the representations extracted by the previous layer. In computer vision, early layers learn to spot simple edges and gradients, middle layers assemble edges into motifs (curves, corners, loops), and deeper layers recognize whole objects (a face, a wheel, a cat).
- **Output layer:** Produces the final prediction (e.g., 10 output neurons—one for each digit 0 through 9—emitting the estimated probability that the image shows that digit).
- **Deep Learning:** Neural networks stacked with **many** hidden layers (dozens or hundreds)—hence the word "deep."
- **Why GPUs?** Evaluating an entire layer reduces to multiplying a large **matrix** of weights by a **vector** of activations—millions of independent multiply-add operations at once. That is the exact "embarrassingly parallel" workload GPUs were built for in Session 6!

![Fig. 9 — A layered neural network](/images/sessions/it-made-easy/s8/fig09_neural_network.png)
<span class="image-caption">**Fig. 9** — A simple neural network recognizing handwritten digits:</span>

- **Input layer:** Image pixels (simplified here to a handful of nodes).
- **Hidden layers:** Every neuron connects to every neuron in the preceding layer, with each connection carrying its own tunable weight.
- **Output layer:** One neuron per digit; neuron "3" lights up strongest, meaning the network predicts the image is a 3.
- **Parameters:** Even a tiny toy network like this has thousands of weights; frontier language models have hundreds of billions.

### 5.5 Training: how a network tunes its weights

Before training begins, all weights are initialized **at random**, so the network's initial guesses are pure nonsense. Training refines them by repeating a four-step loop millions of times:

1. **Forward Pass:** Feed a training example through the layers to obtain a prediction.
2. **Loss Function:** Measure **how wrong** that prediction was compared against the true label.
3. **Backpropagation:** Work backward from the output layer to compute, for every individual weight, which direction nudging it would shrink the error.
4. **Gradient Descent:** Nudge every weight by a small step downhill in the error-reducing direction. The step size is controlled by a hyperparameter called the **learning rate**.
5. **Repeat:** Move on to the next mini-*batch* of examples. One full pass through the entire training dataset is called an **epoch**.

![Fig. 10 — Gradient descent](/images/sessions/it-made-easy/s8/fig10_gradient_descent.png)
<span class="image-caption">**Fig. 10** — Stepping downhill toward minimum error during training:</span>

- **Loss curve (left):** Model error plotted against the value of a weight; the goal is reaching the valley floor.
- **Steps:** On each iteration, the weight is nudged slightly in whichever direction reduces the loss.
- **Loss over time (right):** Across epochs, training loss steadily drops; validation loss drops at first, then starts climbing back up—the classic signature of **overfitting**.

### 5.6 Data: the fuel and Achilles' heel of AI

A machine learning model is **only as good as the data** it was trained on ("*Garbage In, Garbage Out*").

- **Splitting the dataset:** Available labeled data is strictly partitioned into three separate subsets:
  - **Training Set (~70–80%):** Used directly to adjust the model's weights.
  - **Validation Set:** Used during development to tune hyperparameters and spot overfitting early.
  - **Test Set:** Held back in a vault and used **only at the end** to measure how well the model generalizes to brand-new data it has never seen. You immediately recognize this principle: no good tester validates an application solely on the happy-path examples the developer coded against!
- **Overfitting:** Instead of learning the underlying general pattern, the model "memorizes" the training examples—noise, quirks, and all. It scores near 100% on familiar training data yet falls apart on real-world inputs, just like a student who memorizes last year's exam answer key word for word without understanding the subject.
- **Algorithmic / Data Bias:** If training data underrepresents reality, the model absorbs and amplifies those blind spots. A facial-recognition model trained overwhelmingly on photographs of one demographic group will exhibit significantly higher error rates on underrepresented groups.

### 5.7 Large Language Models (LLMs)

Modern conversational AI assistants (ChatGPT, Claude, Gemini, Copilot) are **Large Language Models**:

- **Tokens:** Input text is sliced into chunks called **tokens** (whole words or sub-word pieces), each mapped to an integer ID (recall text encoding from Session 3).
- **Next-token prediction:** At its core, an LLM is pre-trained across trillions of words of text on a remarkably simple objective: **predict the most plausible next token**. By feeding each newly generated token back into its input hundreds of times in a row, the model composes fluent sentences, paragraphs, working code, and detailed explanations.
- **The Transformer architecture and "attention":** The **self-attention** mechanism lets the model dynamically weigh, for every token in a passage, how relevant every other token in the surrounding context window is.
- **Hallucinations:** Because an LLM generates what sounds statistically **probable** rather than querying a verified database of **truth**, it can state falsehoods with complete confidence: fabricated dates, nonexistent legal citations, or plausible-looking API methods that do not actually exist.
- **Temperature:** A generation setting that controls how deterministic vs. "creative" (random) token sampling is. At temperature `0`, the model greedily picks the top-ranked token every time; higher temperatures introduce variety—along with greater unpredictability.

![Photo 8 — Geoffrey Hinton](/images/sessions/it-made-easy/photos/s8_hinton.jpg)
<span class="image-caption">**Photo 8** — Geoffrey Hinton delivering his Nobel Prize lecture at Stockholm University in December 2024. His decades-long research into neural networks and backpropagation, begun in the 1980s when most of computer science had written them off, laid the groundwork for the modern deep learning revolution. Source: Jay Dixit, Wikimedia Commons, CC BY-SA 4.0 license.</span>

::: tip 💡 QualiAdept Analogy: "The Pastry Shop Apprentice"
Imagine teaching a new bakery apprentice how to spot cakes that turned out right.

- **Classical programming** means handing the apprentice a **rigid rulebook**: "sponge height must equal 4 cm, frosting thickness 1 cm, crust color golden-brown..." That works only for the exact cake varieties you anticipated in advance.
- **Machine Learning** means showing the apprentice **one thousand baked cakes**, telling them each time: "This one passed" or "This one failed" (**labeled training data**). At first, the apprentice guesses blindly (**random weights**). Every time they guess wrong, you tell them how far off they were (**loss function**), and they subtly adjust what visual cues they pay attention to (**gradient descent**). After enough practice, they reliably judge brand-new cakes they have never seen before.
- **Overfitting** happens if the apprentice memorizes the exact crumb pattern of each of those thousand training cakes instead of learning what makes a cake good—acing the practice tray while failing miserably on tomorrow's fresh batch.
- **Data bias** happens if you only ever showed them chocolate cakes: the first time a perfectly baked fruit tart rolls out of the oven, they reject it on sight.
:::

::: warning 🕵️ The Tester's Eye: How Do You Test a System That Doesn't Always Give the Same Answer?
Testing AI-powered features is one of the fastest-growing and most sought-after specializations in modern QA:

- **Non-deterministic outputs:** A traditional test asserts `result == "expected_value"`. An AI model may phrase valid answers differently on consecutive runs. Testing shifts from binary "Did this single call pass?" to statistical "**How often** does the model meet quality thresholds?" evaluated systematically across curated **evaluation datasets**.
- **Choosing the right metrics:** For classification models (such as fraud detection), raw percentage *accuracy* can be dangerously misleading. If only 1% of transactions are fraudulent, a lazy model that rubber-stamps every transaction as "legitimate" achieves **99% accuracy** while catching zero fraud! Instead, testers examine the **confusion matrix**, **precision** (of the transactions flagged as fraud, what fraction truly were fraud?), and **recall** (of all real frauds that occurred, what fraction did the model catch?).
- **Bias and Fairness testing:** Verify whether accuracy and error rates remain consistent across diverse user demographics (age, gender, language, accent, region).
- **Robustness and adversarial testing:** How gracefully does the model handle slightly perturbed inputs—typos, missing diacritics, dimly lit or rotated photos? For LLM chatbots, always test **prompt injection**: malicious user inputs crafted to trick the assistant into ignoring its system instructions or leaking sensitive context.
- **AI as a copilot for testers:** AI assistants are terrific accelerators for brainstorming test cases, generating synthetic test data, or scaffolding Playwright scripts. Yet because of hallucinations, **every line generated by AI must be reviewed by a human**: watch out for invented Playwright locators/methods, tautological assertions that always pass regardless of app behavior, or subtle logic bugs. Accountability for quality always belongs to the human tester.
:::

![Fig. 11 — The confusion matrix](/images/sessions/it-made-easy/s8/fig11_confusion_matrix.png)
<span class="image-caption">**Fig. 11** — Confusion matrix for a fraud-detection model evaluated on 10,000 test transactions:</span>

- **True Positives (TP):** Real frauds accurately caught by the model.
- **False Positives (FP):** Legitimate transactions mistakenly flagged as fraud (frustrated customers, declined cards).
- **False Negatives (FN):** Real frauds missed by the model (direct financial loss).
- **True Negatives (TN):** Legitimate transactions accurately cleared.
- **Key metrics:** Accuracy, precision, and recall are all derived from these four cells, each illuminating a different facet of model quality.

::: info 🧪 Reflection Exercise
Open an AI assistant you use (ChatGPT, Copilot, Claude, or Gemini) and ask it the exact same prompt three separate times in fresh chat sessions: "*Write 5 test cases for a login form.*" Are the three responses identical? Next, ask it: "*Which Playwright assertion checks whether an element has a specific background color?*" and cross-check its answer against the official Playwright documentation. Was it accurate? What takeaway does this give you about how a QA engineer should use AI tools day to day?
:::

---


<InteractiveChallenge id="it-s8-2" />

## Chapter 6: The Big Picture — What Happens in the Millisecond You Press Enter in Your Browser ⏎

::: info 🧠 Perspective
We have reached the culmination of our journey. Starting from a microscopic silicon transistor—a simple electrical switch—we climbed session by session through memory hierarchies, logic gates, Operating Systems, compilers, graphics pipelines, networks, and the cloud. Now it is time to connect every single piece together. One of the most famous questions asked in technical interviews across the IT industry is: "**What actually happens under the hood when you type a URL into your browser and press Enter?**" A complete answer touches **every single session** of this course. Let's trace, step by step, what unfolds when you type `lms.qualiadept.eu` and hit Enter.
:::

### 6.1 Step 1: Pressing the Enter key (Sessions 4 and 6)

- Your finger presses Enter. Beneath the keycap, the switch closes an electrical circuit at the intersection of a row and a column in the **keyboard matrix**; the keyboard's microcontroller filters out contact bounce (**debouncing**) and sends the key's scan code over **USB HID** (Session 6).
- The USB host controller raises a **hardware interrupt**; the CPU pauses its current thread, runs the keyboard driver's **Interrupt Service Routine (ISR)**, and the OS **kernel** dispatches a "key pressed: Enter" event to the active window: your browser (Session 4).

### 6.2 Step 2: The browser understands what you typed (Sessions 3 and 5)

- The browser (itself an application compiled from C++, embedding a JavaScript engine with **JIT** compilation, Session 5) parses the **UTF-8**-encoded string you typed (Session 3): is this a valid web address or a search query?
- It expands the URL to `https://lms.qualiadept.eu/` and checks its internal **HSTS** preload/cache list: if this domain previously declared HTTPS-only access, the browser never even attempts plain HTTP.
- It checks whether a fresh copy of the resource is already sitting in its local **cache** in RAM or on SSD (Session 2).

### 6.3 Step 3: Resolving the IP address (Session 7)

- To contact the server, the browser needs an IP address. It checks its own DNS cache, then the Operating System's DNS cache and local `hosts` file.
- On a cache miss, it sends a **DNS** lookup packet (typically over **UDP** port 53) to a **recursive resolver**, which—if needed—queries a **root** nameserver, then the `.eu` TLD nameserver, and finally the **authoritative** nameserver for `qualiadept.eu`. Back comes the server's IP address.

### 6.4 Step 4: Racing across the Internet (Session 7)

- Outbound packets leave your laptop's Wi-Fi network card as 5 GHz radio waves, reach your home **router**, pass through **NAT**, and enter your ISP's network.
- From there, packets hop across a dozen or more **routers**—each consulting its **routing table** populated via **BGP**—traveling as pulses of laser light through **fiber-optic** backbones and, if the server sits across an ocean, **submarine cables**.

### 6.5 Step 5: Establishing a secure connection (Sessions 7 and 8)

- Browser and server establish a reliable **TCP** connection via the three-way `SYN → SYN-ACK → ACK` handshake (or, over HTTP/3, a **QUIC** connection atop UDP).
- Immediately comes the **TLS 1.3** handshake: the server presents its **X.509 certificate**; the browser verifies the **Chain of Trust** up to a pre-installed Root CA, checks the **digital signature** and expiration date, and derives a shared symmetric **session key** via ephemeral **Diffie–Hellman**. From this point onward, every byte on the wire is encrypted with **AES** (Chapters 2 and 3).

### 6.6 Step 6: The HTTP request lands in the cloud (Sessions 5 and 8)

- Over the encrypted tunnel, the browser sends `GET / HTTP/2` along with headers such as `Host`, `Cookie`, and `Accept-Language`.
- Inside the cloud data center, the request first hits a **Load Balancer**, which forwards it to a healthy backend instance. That backend is running inside a **container** (Docker, orchestrated by Kubernetes), hosted on a **virtual machine**, running atop a **physical server** rack in an Availability Zone (Chapter 1).
- The server-side application (say, a Java service running on the **JVM** with hot code paths compiled to native machine code by the **JIT**, Session 5) handles the request: validates the user's session and applies business rules.
- It queries the **database** (Chapter 4)—checking a fast in-memory **Redis cache** first, then querying **PostgreSQL** via a B-Tree **index** to fetch user records in milliseconds.
- The server assembles an `HTTP/2 200 OK` response carrying the HTML document and streams it back, encrypted, along the reverse path.

### 6.7 Step 7: The browser builds the page (Sessions 1, 2, and 5)

- Upon receiving the HTML bytes, the browser parses them into an in-memory tree structure called the **DOM** (*Document Object Model*). For every CSS stylesheet, JavaScript bundle, image, or web font referenced by the HTML, it fetches those subresources—often multiplexed over the exact same HTTP/2 connection.
- The JavaScript engine executes page scripts using the renderer process's **Stack** and **Heap** memory (Session 5), while the CPU executes billions of machine instructions via the **Fetch–Decode–Execute** cycle (Session 1), fed continuously from **RAM** and L1/L2/L3 **caches** (Session 2).
- The rendering engine computes exact element geometry (*layout*) and determines visual draw operations (*paint*).

### 6.8 Step 8: Pixels light up on screen (Sessions 3 and 6)

- The browser hands drawing commands over to the **GPU**, which rasterizes crisp glyphs, images, and UI boxes, writing each **pixel** (three 8-bit RGB subpixels, Session 3) into the **back buffer**.
- On the next **V-Sync** interval, buffers swap seamlessly; the display scans out the **framebuffer** and turns numeric color values into physical light (Session 6).
- Photons reach your retina. The page has loaded.

Remarkably, this entire symphony typically finishes in **under one second**—and for a previously visited page with warm caches, in just a couple hundred milliseconds.

![Fig. 12 — Timeline of pressing Enter](/images/sessions/it-made-easy/s8/fig12_enter_timeline.png)
<span class="image-caption">**Fig. 12** — What happens, in order, after you press Enter (indicative latencies for a cold page load from Romania):</span>

- **Keyboard → Operating System → Browser:** ~1–10 ms.
- **DNS lookup:** ~5–50 ms (near 0 ms if already cached).
- **TCP + TLS handshake:** ~1–2 network round-trips (RTT), typically 20–80 ms.
- **HTTP request + server processing + database query:** ~20–200 ms.
- **Subresource downloads and page rendering:** ~100–500 ms.
- **Screen scanout:** on the monitor's next refresh cycle (~7–17 ms).

![Fig. 13 — Course map](/images/sessions/it-made-easy/s8/fig13_course_map.png)
<span class="image-caption">**Fig. 13** — All 8 sessions of this course viewed as layers of a single story:</span>

- **Module 1 — Hardware (Sessions 1 and 2):** Processor, memory hierarchy, and buses—the physical "body" of the computer.
- **Module 2 — Digital Logic and Core Software (Sessions 3 and 4):** Bits, Boolean logic gates, and the Operating System.
- **Module 3 — From Code to Pixels (Sessions 5 and 6):** Programming languages, compilation, graphics rendering, and peripherals.
- **Module 4 — The Interconnected World (Sessions 7 and 8):** Computer networks, the Internet, cloud computing, cryptography, databases, and artificial intelligence.
- **The vertical arrow:** Every layer stands on the shoulders of all the layers beneath it; pressing Enter traverses them all from bottom to top and back again.

::: tip 💡 QualiAdept Analogy: "Ordering from a Restaurant on Another Continent"
Imagine pressing a button at your table and, less than a second later, receiving a steaming-hot plate of food from a kitchen thousands of kilometers away.

- **The table button** is your **keyboard**, and the attentive **waiter** who immediately notices your press is the **Operating System** (hardware interrupt).
- **The directory** where the waiter looks up the restaurant's phone number is **DNS**.
- **The network of local streets, highways, and undersea tunnels** carrying your order slip is the **Internet**, with its routers and submarine fiber cables.
- **The verified ID badge** proving the restaurant is genuine and the **locked courier pouch** protecting your order are **TLS**, digital certificates, and encryption.
- **The host stand** distributing incoming orders across chefs is the **Load Balancer**; the **identical modular kitchen stations** that open or close depending on rush-hour demand are **cloud containers**; and the **pantry** is the **database**.
- **The server** who plates everything neatly in front of you is the **browser**, while the **dining-room spotlight** making the dish visible to your eyes is the **GPU** and **monitor**.

And the **QA engineer** is the health-and-quality inspector who verifies every single link in this chain before opening night.
:::

::: warning 🕵️ The Tester's Eye: Knowing the Entire Chain Makes All the Difference
- **Diagnosing issues "from Enter to pixel":** When a page feels sluggish, a tester who understands the full stack never files a vague ticket saying "the site is slow." Instead, they open Chrome DevTools → *Network* → *Timing* and inspect where time was actually spent: **DNS Lookup**, **Initial connection**, **SSL**, **Waiting for server response (TTFB)**, or **Content Download**. Each bar maps directly to a session from this course—and to the specific engineering team that can fix it.
- **User-perceived performance metrics:** Google's **Core Web Vitals** quantify real-world user experience through three key metrics: **LCP** (*Largest Contentful Paint*—how quickly the main content appears), **INP** (*Interaction to Next Paint*—how snappily the page responds to user input), and **CLS** (*Cumulative Layout Shift*—how much elements unexpectedly jump around while loading). You can measure all three right inside Chrome DevTools via **Lighthouse**.
- **Acing the classic interview question:** "What happens when you type a URL and press Enter?" comes up constantly in QA, software engineering, and DevOps interviews. There is no single "complete" answer—only answers of varying depth. Having completed this course, you can now zoom into whichever layer your interviewer cares about most.
:::

::: info 🧪 Reflection Exercise
Open Chrome DevTools (`F12`) → *Network* tab, check *Disable cache*, and reload **lms.qualiadept.eu**. Click the very first request (the main HTML document) and open its *Timing* breakdown. How many milliseconds did each phase take: DNS Lookup, Initial connection, SSL, Waiting for server response (TTFB), and Content Download? Next to each phase, jot down which session of this course explained what happens there. Finally, switch to the *Lighthouse* tab, run a performance audit, and inspect the reported LCP and CLS scores.
:::

---

## Bonus Chapter: When Data, Keys, and Machine Intelligence Went Wrong 🧯

### 1. The heartbeat that bled the Internet's secrets (Heartbleed, 2014)

On **April 7, 2014**, security researchers disclosed a catastrophic vulnerability in **OpenSSL**, the open-source cryptographic library relied upon by a huge share of the world's web servers to implement TLS (Chapter 3). Dubbed **Heartbleed** and tracked as CVE-2014-0160, it shook the entire Internet.

- **Root cause:** A TLS extension called *Heartbeat* let a client send a tiny keep-alive payload to a server along with an integer stating the payload's **length**; the server was supposed to echo that exact payload back to prove the connection was still alive. Crucially, OpenSSL's C code **never checked** whether the declared length matched the actual payload length! An attacker could send a 1-byte message while claiming it was 64 KB long—tricking the server into copying and sending back 64 KB of adjacent **server RAM**, potentially exposing TLS private keys, user passwords, and active session cookies belonging to other visitors.
- **Scale of impact:** Introduced into the codebase on New Year's Eve 2011, the bug had sat undetected for over two years and affected an estimated **17%** of all TLS-secured web servers worldwide (roughly half a million servers). Worse still, exploiting it left zero traces in server logs.
- **The takeaway:** A missing bounds check—the exact class of defect we studied in Session 3 (Boundary Value Analysis) and Session 5 (out-of-bounds memory reads in C)—inside a shared library much of the Internet depended on (reminiscent of `left-pad` in Session 5). In the wake of Heartbleed, major tech companies created dedicated funding initiatives for critical open-source infrastructure, and continuous **fuzz testing** (bombarding parsers with millions of randomized, malformed inputs) became mandatory practice for security libraries.

### 2. The day five separate backups all failed (GitLab, 2017)

On **January 31, 2017**, **GitLab.com**—used by hundreds of thousands of developers—was battling a wave of spam traffic hammering its primary database. Late at night, while trying to repair broken replication between the primary PostgreSQL server and its standby replica, an exhausted engineer ran a directory-wipe command... **on the wrong terminal window**: production instead of the replica. By the time they hit `Ctrl+C` a few seconds later, roughly **300 GB** of live production data was gone.

- **The nasty surprise:** On paper, GitLab had **five** distinct backup and replication mechanisms in place. In reality, not a single one worked as intended: automated database dumps had been silently failing for months due to a tool version mismatch (writing 4-byte empty files), failure alert emails were being rejected and going unread, disk snapshots weren't enabled on the database servers, and remaining replicas had already been wiped or broken during troubleshooting.
- **The lucky break:** Engineers eventually recovered the platform from an ad-hoc snapshot taken **by sheer luck** roughly **six hours** earlier by another engineer who happened to be testing staging changes. Everything created during that six-hour window—repositories, issues, comments, new accounts—was permanently lost.
- **Radical transparency:** GitLab livestreamed the recovery effort on YouTube and published a candid, blameless postmortem that became a landmark engineering case study.
- **The takeaway:** **An untested backup is not a backup.** Disaster-recovery procedures must be tested regularly just like product features: spinning up a clean environment, restoring data end to end, and measuring both recovery time and data loss. Equally important, destructive commands in production require guardrails, distinct visual prompts, least-privilege permissions, and four-eyes review.

### 3. The machine that beat the world champion without "learning" (Deep Blue, 1997)

In May 1997 in New York City, the **IBM Deep Blue** supercomputer defeated reigning World Chess Champion **Garry Kasparov** by a score of 3½ – 2½ across a six-game match. It marked the first time in history a reigning world chess champion lost a tournament-conditions match to a computer (Kasparov had won their earlier 1996 encounter).

- **How Deep Blue "thought":** Unlike modern AI systems (Chapter 5), Deep Blue used zero neural networks and **did not learn** from self-play. Instead, it relied on sheer **brute-force search**: 480 custom-built VLSI chess chips evaluated roughly **200 million board positions per second**, scoring each position using an evaluation function painstakingly **hand-crafted** by programmers and chess grandmasters. It was classical rule-based programming pushed to supercomputer scale.
- **The controversy:** During Game 2, Deep Blue played a quiet, subtle positional move that felt so startlingly "human" that a rattled Kasparov suspected human grandmasters had intervened mid-game. Years later, one of Deep Blue's designers suggested that an earlier baffling move at the end of Game 1 had actually been triggered by a **software bug**: unable to resolve a search fallback in time, the program picked a last-resort move at random—which Kasparov over-interpreted as unfathomable machine foresight, shaking his confidence for the rest of the match!
- **What came next:** Nearly twenty years later, in 2016, DeepMind's **AlphaGo** defeated legendary champion Lee Sedol at **Go**—an ancient board game with vastly more legal positions than chess, rendering brute-force search hopeless. AlphaGo triumphed using **deep neural networks** and reinforcement learning, honing its intuition across millions of games played against itself.
- **The takeaway:** Behavior that looks uncannily "intelligent" from the outside can have a mundane cause—sometimes even a bug. Good testers evaluate systems based on **measurable, reproducible evidence**, never mystique or impressions.

![Photo 9 — IBM Deep Blue](/images/sessions/it-made-easy/photos/s8_deep_blue.jpg)
<span class="image-caption">**Photo 9** — One of the two cabinets of the IBM Deep Blue supercomputer on display at the Computer History Museum in California. Source: Anton Chiang, Wikimedia Commons, CC BY 2.0 license.</span>

::: tip 💡 QualiAdept Analogy: "The Safe, the Spare Key, and the Chess Player"
All three stories in this finale share a common thread: **unverified assumptions**. Assuming that because everyone on Earth uses an open-source library, surely someone else checked every bounds condition (Heartbleed). Assuming that having five spare keys to a vault guarantees safety, without ever once trying to unlock the vault door with any of them (GitLab). Assuming an unexpected move must reflect genius strategy when it was actually a fallback glitch (Deep Blue). Great testers never let go of one foundational question: "**How do we actually know this works?**"
:::

::: warning 🕵️ The Tester's Eye: Lessons Learned from These Incidents
- **Always test boundaries:** Never trust client-supplied lengths, quantities, array indices, or file sizes—validate every boundary server-side, and use automated fuzzing on parsers and protocols.
- **Test recovery, not just happy-path operation:** Every critical system's test strategy should include periodic backup restores, database failover drills, and full environment rebuilds from scratch.
- **Monitor your monitoring:** Alerts routed to a dead inbox are indistinguishable from having no alerts at all.
- **Judge by evidence and metrics:** Whether evaluating an AI model or a deterministic backend, ground quality decisions in representative datasets, clear metrics, and reproducible test runs.
:::

::: info 🧪 Reflection Exercise
Think about your own most irreplaceable personal data (family photos, important documents, personal projects). Where are their backups stored right now? When was the last time you actually tried **restoring** a file from that backup onto a fresh folder or device? If your laptop vanished tomorrow morning, how much of your work would be gone forever? Draft a short, three-step "backup test plan" for your own digital life that you can carry out this week.

> 🎓 **End of course.** You have traveled the entire path: from silicon atoms and electric current, through bits, memory hierarchies, Operating Systems, programming languages, graphics pipelines, and global networks, all the way to cloud computing, cryptography, databases, and artificial intelligence. Next time you press Enter, you will know how hundreds of ingenious mechanisms—refined across more than 80 years of computer engineering—work in harmony inside that single second. And as a tester, you will know right where to look when one of them breaks.
:::


<InteractiveChallenge id="it-s8-3" />
