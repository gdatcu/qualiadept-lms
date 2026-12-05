# Session 7: Networks, Internet and Protocols

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/it-made-easy/session-7-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
</div>

---

## Chapter 1: What Is a Network? The OSI Model and the TCP/IP Stack Explained Simply 🌐

::: info 🧠 Perspective
Over the first six sessions we built, layer by layer, a complete computer: transistors and the processor, memory, bits and logic gates, the Operating System, programs, and finally the images and sound we interact with. Yet an isolated computer today is almost useless. Nearly everything we do (an email, a video call, a search, an automated test running on a cloud server) requires two or more computers to exchange data with each other, sometimes across different continents, within milliseconds. How do billions of devices, built by thousands of different manufacturers, manage to "talk" to one another without getting confused? The answer is a combination of cables, radio waves, and above all, **very precise rules** called **protocols**.
:::

### 1.1 What Is a Computer Network?

A **network** is a collection of devices (computers, phones, servers, printers, sensors) connected together to exchange data and share resources.

- **Nodes:** The devices in the network. Those that send or receive data are called **hosts**, while those that simply forward it along (switches, routers) are called **network devices**.
- **Links:** The media through which data travels: copper cable, optical fiber, or radio waves (Wi-Fi, 4G/5G).
- **Types of networks by size:**
  - **LAN (Local Area Network):** The network inside a home, an office, or a single building.
  - **WAN (Wide Area Network):** Networks spanning cities, countries, or continents.
  - **The Internet:** Not a single network, but a **network of networks**: tens of thousands of independent networks (belonging to Internet service providers, companies, and universities) that have agreed to use the same protocols to exchange data with one another.

### 1.2 A Brief History: From ARPANET to the Internet

- **1969 — ARPANET:** The U.S. research agency ARPA funds an experimental network linking computers at four universities. The specialized machines connecting the computers to the network were called **IMPs (Interface Message Processors)**, the ancestors of today's routers. On October 29, 1969, the very first message is sent (we will see what happened in the Bonus Chapter).
- **1974 — TCP/IP:** **Vint Cerf** and **Robert Kahn** publish the specification of a protocol capable of interconnecting different networks: **TCP/IP**. On **January 1, 1983**, the entire ARPANET switches over to TCP/IP, a date widely considered the "birthday of the Internet."
- **1989–1991 — World Wide Web:** At CERN in Switzerland, **Tim Berners-Lee** invents the Web: HTML pages, URL addresses, and the HTTP protocol (Chapter 5). The Internet had already existed for years, but the Web made it accessible to everyone.

![Photo 1 — Interface Message Processor](/images/sessions/it-made-easy/photos/s7_imp.jpg)
<span class="image-caption">**Photo 1** — The front panel of the first Interface Message Processor (IMP), built by BBN and installed in 1969 at UCLA. The very first message in ARPANET history departed from this device. Source: FastLizard4, Wikimedia Commons, CC BY-SA 3.0 license.</span>

### 1.3 Protocols — The Common Language of Machines

A **protocol** is a set of rules specifying **how** messages must be formatted and **what** each side must do at every moment of communication.

- **Everyday example:** When you call someone on the phone, the protocol goes like this: you dial → the other person answers "Hello?" → you introduce yourself → you take turns speaking → you say goodbye → you hang up. If someone starts talking before the other person picks up, communication fails.
- **In networking:** A protocol defines the exact format of every message (which fields it has, how many bits each field occupies, and in what order), how a conversation begins and ends, and what happens when a message gets lost.
- **Open standards:** Most Internet protocols are public and documented in papers called **RFCs (Requests for Comments)**, published by the IETF organization. Anyone can build a device that "speaks" TCP/IP, provided they follow the RFCs.

### 1.4 The OSI Model — The 7 Layers of Communication

Network communication is an enormous problem. To make it manageable, engineers divided it into **layers**, each with a clear responsibility. The best-known theoretical framework is the **OSI Model (Open Systems Interconnection)**, published by ISO in 1984:

- **Layer 7 — Application:** Protocols used directly by applications: HTTP (Web), SMTP (email), DNS (domain names).
- **Layer 6 — Presentation:** Data formatting: character encoding (UTF-8, Session 3), compression, encryption.
- **Layer 5 — Session:** Opening, maintaining, and closing a "conversation" between two applications.
- **Layer 4 — Transport:** Delivering data between **two programs** on different computers: TCP and UDP (Chapter 5). This is where **ports** appear.
- **Layer 3 — Network:** Finding the path across different networks: **IP addresses** and **routers** (Chapters 2 and 4).
- **Layer 2 — Data Link:** Delivering data between two devices on the **same local network**: **MAC addresses**, Ethernet, Wi-Fi, and **switches**.
- **Layer 1 — Physical:** The raw bits themselves, converted into electrical signals, pulses of light, or radio waves (Chapter 7).

> 💡 **Memory trick:** To remember the order of the layers from bottom to top (Physical, Data Link, Network, Transport, Session, Presentation, Application), students worldwide use the phrase: "**P**lease **D**o **N**ot **T**hrow **S**ausage **P**izza **A**way."

### 1.5 The TCP/IP Stack — The Model That Actually Runs the Internet

The OSI model is great for learning and diagnosing issues, but the real-world Internet uses a simpler model with just **4 layers**: the **TCP/IP Stack**.

- **Application** (corresponds to OSI layers 5, 6, and 7): HTTP, HTTPS, DNS, SMTP, SSH, FTP.
- **Transport** (layer 4): TCP and UDP.
- **Internet** (layer 3): IP (IPv4 and IPv6), ICMP (used by the `ping` command).
- **Network Access** (layers 1 and 2): Ethernet, Wi-Fi, optical fiber.

![Fig. 1 — OSI Model vs. TCP/IP Stack](/images/sessions/it-made-easy/s7/fig01_osi_tcpip.png)
<span class="image-caption">**Fig. 1** — The OSI Model (7 layers) and the TCP/IP Stack (4 layers), side by side:</span>

- **Left column:** The 7 layers of the theoretical OSI model, from Physical (bottom) to Application (top).
- **Middle column:** The 4 layers of the TCP/IP stack and how they map to the OSI layers.
- **Right column:** Concrete examples of protocols and devices for each layer.
- **The rule:** Each layer uses the services of the layer beneath it and provides services to the layer above it, without caring about the internal details of the others.

### 1.6 Encapsulation — An Envelope Inside an Envelope

What happens to a message as it travels down through these layers? Each layer adds its own **header** containing the information it needs, like placing an envelope inside another envelope. This process is called **encapsulation**.

1. **Application** produces the data (e.g., an HTTP request for a web page).
2. **Transport** adds a TCP header with the source and destination ports and a sequence number. The result is called a **segment**.
3. **Internet** adds an IP header with the source and destination IP addresses. The result is called a **packet**.
4. **Network Access** adds an Ethernet or Wi-Fi header with the MAC addresses, plus an error-checking "trailer." The result is called a **frame**.
5. **Physical layer** converts the frame into bits and transmits them over a cable or through the air.

At the destination, the process runs in reverse (**decapsulation**): each layer reads and strips off "its" header, then hands the remainder up to the layer above.

![Fig. 2 — Data Encapsulation](/images/sessions/it-made-easy/s7/fig02_encapsulation.png)
<span class="image-caption">**Fig. 2** — How a message grows as it moves down the stack:</span>

- **Data (Application):** The actual content, for example the request `GET /index.html`.
- **Segment (Transport):** The TCP header is added: source port, destination port (443), sequence number.
- **Packet (Internet):** The IP header is added: sender and recipient IP addresses.
- **Frame (Network Access):** The Ethernet header (MAC addresses) is added at the front and the checksum (FCS) at the end.
- **Bits (Physical):** The complete frame is transmitted as a stream of electrical, optical, or radio pulses.

![Photo 2 — Vint Cerf](/images/sessions/it-made-easy/photos/s7_cerf.jpg)
<span class="image-caption">**Photo 2** — Vint Cerf, co-creator alongside Robert Kahn of the TCP/IP protocols, often called one of the "fathers of the Internet" (2010). Source: Veni Markovski, Wikimedia Commons, CC BY 3.0 license.</span>

::: tip 💡 QualiAdept Analogy: "International Mail"
Imagine sending a letter from Bucharest to a friend in Tokyo.

- **You write the letter** (Application layer). You don't care how it gets there, only what it says.
- **You put it in an envelope** and write your friend's name and apartment number on it (the port, Transport layer).
- **On the envelope you write the full street address**: country, city, street (the IP address, Internet layer).
- **Your neighborhood mail carrier** only takes the envelope to the local post office along their usual route (the MAC address, Data Link layer). At every sorting center along the way, the mailbag gets a new local transit tag, while the final address written on the envelope stays the same.
- **Airplanes, trains, and trucks** (Physical layer) physically carry the envelope.

None of the mail carriers open your letter, and none of them need to know what is written inside. Each one handles only their own layer.
:::

::: warning 🕵️ The Tester's Eye: Bottom-Up Troubleshooting
The layered model is a tester's best diagnostic tool. When "the app isn't working," the right question to ask is: **at which layer did communication break?**

- **Layer 1 (Physical):** Is the cable plugged in? Is Wi-Fi turned on? Is the network card LED blinking?
- **Layer 3 (Network):** Does the server respond to `ping`? Did I get a valid IP address (`ipconfig` on Windows, `ip addr` on Linux)?
- **Layer 4 (Transport):** Is the application port open? (e.g., `Test-NetConnection example.com -Port 443` in PowerShell or `telnet example.com 443`)
- **Layer 7 (Application):** The server responds, but with what HTTP status code? (`curl -v https://example.com`)
- **The golden rule:** A bug report saying "The website doesn't work" is almost useless. A bug report saying "`ping` responds, port 443 is open, but the server returns `HTTP 502 Bad Gateway` for the `/api/orders` endpoint" tells the team immediately where to look.
- **The essential tool:** The *Network* tab in Chrome DevTools (`F12`) shows every request made by the page, its status, response time, and headers. It is the very first place a web tester checks.
:::

::: info 🧪 Reflection Exercise
Open a terminal (Command Prompt or PowerShell on Windows) and run the command `ping google.com`. What information do you get back? What does `time=...ms` mean? Next, run `tracert google.com` (on Windows) or `traceroute google.com` (on Linux/macOS). How many "hops" (routers) sit between you and Google's server?
:::

---

## Chapter 2: IP Addresses (IPv4 vs. IPv6) and the MAC Address — Network Identity 🏷️

::: info 🧠 Perspective
For a message to reach its destination, the sender must know **where** to send it. In the physical world we have street addresses and phone numbers; in networking we have two kinds of "identity," each with its own job: the **MAC address**, which identifies the network card inside the local network, and the **IP address**, which identifies the device across the entire Internet. Let's see how these addresses are built, why the world ran out of IPv4 addresses, and how your home router manages to hide dozens of devices behind a single public address.
:::

### 2.1 The MAC Address — The Network Card's "National ID Number"

Every network interface card (Ethernet or Wi-Fi) has a unique address burned in at the factory: its **MAC address (Media Access Control)**.

- **Format:** 48 bits, written as 6 pairs of hexadecimal digits (remember Session 3): `00:1A:2B:3C:4D:5E`.
- **Structure:** The first 3 bytes (**OUI** — *Organizationally Unique Identifier*) identify the manufacturer (e.g., Intel, Apple, Samsung). The last 3 bytes are the card's serial number, assigned by that manufacturer.
- **Where it operates:** A MAC address is used **only inside the local network** (Layer 2). Once a packet passes through a router and heads out toward the Internet, your computer's MAC address is no longer visible.
- **ARP (Address Resolution Protocol):** How does a computer learn the MAC address of another device on the local network when it only knows its IP address? It sends a *broadcast* message to the entire local network: "Who has IP address 192.168.1.1? Tell me your MAC address!" Only the device holding that IP address replies.
- **Randomized MAC addresses:** To protect user privacy, modern phones (iOS, Android) and Windows 10/11 use a **randomized** MAC address by default—a different one for each Wi-Fi network. That way, stores or airports cannot track you from one network to another.

![Photo 3 — Network cable with RJ45 connector](/images/sessions/it-made-easy/photos/s7_rj45.jpg)
<span class="image-caption">**Photo 3** — A network patch cable with an RJ45 connector, used for wired Ethernet connections. At the other end, the computer's network card has its own unique MAC address. Source: heimnetzwerke.net, Wikimedia Commons, CC BY 4.0 license.</span>

### 2.2 The IPv4 Address — 32 Bits for the Entire Planet

**IPv4** (Internet Protocol version 4), standardized in 1981, uses **32-bit** addresses.

- **Format:** Those 32 bits are split into 4 bytes (octets), each written in decimal (0–255) and separated by dots: `192.168.1.10`. This notation is called **dotted decimal**.
- **Why a maximum of 255?** Because each group has 8 bits, and the maximum value of an 8-bit number is 255. You probably recognized that "magic number" from Session 3.
- **Total number of addresses:** 2<sup>32</sup> = **4,294,967,296**—just over 4 billion addresses for a planet of more than 8 billion people and tens of billions of connected devices.

### 2.3 Network and Host: The Subnet Mask

An IP address has two parts: the **network part** (which network) and the **host part** (which device on that network). The boundary between them is defined by the **subnet mask**.

- **Example:** Address `192.168.1.10` with mask `255.255.255.0`:
  - The first 24 bits (`192.168.1`) identify the **network**.
  - The last 8 bits (`.10`) identify the **device** within that network.
- **CIDR notation:** A shorter way to write the exact same thing: `192.168.1.10/24`, where `/24` means "the first 24 bits are the network portion."
- **How many devices fit?** With 8 bits for the host we get 256 combinations, but two are reserved: `.0` (the network address itself) and `.255` (the *broadcast* address, which sends a message to everyone on the subnet). That leaves **254 usable addresses**.
- **Default Gateway:** The IP address of the router on the local network (usually `192.168.1.1` or `192.168.0.1`). Any packet addressed to a destination outside the local network is handed to it.

![Fig. 3 — Structure of an IPv4 address](/images/sessions/it-made-easy/s7/fig03_ipv4_structure.png)
<span class="image-caption">**Fig. 3** — The address 192.168.1.10/24 viewed in binary:</span>

- **The 4 octets:** Each decimal number corresponds to an 8-bit group.
- **The /24 mask:** The first 24 bits (blue) form the network portion; the last 8 bits (orange) form the host portion.
- **The result:** All devices with addresses between 192.168.1.1 and 192.168.1.254 belong to the same local network and can communicate directly without going through a router.

### 2.4 Public Addresses, Private Addresses, and NAT

How has IPv4 survived until today with only 4 billion addresses? Thanks to two clever ideas:

- **Private addresses (RFC 1918):** Three address ranges are reserved exclusively for local networks and are **never routed on the public Internet**: `10.0.0.0/8`, `172.16.0.0/12`, and `192.168.0.0/16`. Millions of home networks around the world use the exact same `192.168.1.x` addresses without any conflict, because those addresses never "leave" the house.
- **NAT (Network Address Translation):** Your home router receives **a single public IP address** from your Internet provider. When your phone (`192.168.1.23`) visits a website, the router replaces the private address with its own public address and records in a table which port it used for that connection. When the reply comes back, the router checks its table and forwards the packet to the right phone.
- **Special addresses worth remembering:**
  - `127.0.0.1` (*localhost*): Your computer talking to itself. Developers routinely run local apps on `http://localhost:3000` or `http://127.0.0.1:8080`.
  - `169.254.x.x` (APIPA): An address a computer assigns to itself **when it fails to receive an address** from a router. If you see this, your network connection isn't working properly.
- **DHCP (Dynamic Host Configuration Protocol):** The protocol through which the router automatically assigns every newly connected device an IP address, subnet mask, default gateway, and DNS servers. Without DHCP, you would have to type those settings manually on every phone and laptop.

![Fig. 4 — NAT in a home network](/images/sessions/it-made-easy/s7/fig04_nat.png)
<span class="image-caption">**Fig. 4** — How a router hides multiple devices behind a single public IP address:</span>

- **Local network (left):** The laptop, phone, and smart TV hold private addresses (192.168.1.x) assigned via DHCP.
- **Router (center):** Has two faces—one facing the home (192.168.1.1) and one facing the Internet (its public IP, e.g., 86.120.45.17).
- **NAT table:** Every outgoing connection from inside the home is mapped to a unique port on the public address.
- **The Internet (right):** External servers see all requests coming from that single public address.

### 2.5 IPv6 — An Address for Every Grain of Sand

As early as the 1990s it was obvious that IPv4 addresses would eventually run out (IANA's central pool was officially exhausted in **February 2011**). The long-term solution is **IPv6**.

- **128 bits:** Four times as many bits as IPv4, giving 2<sup>128</sup> ≈ **340 undecillion** (3.4 × 10<sup>38</sup>) addresses. Enough to assign billions of addresses to every person, every object, and quite literally every grain of sand on Earth.
- **Format:** 8 groups of 4 hexadecimal digits separated by colons: `2001:0db8:85a3:0000:0000:8a2e:0370:7334`.
- **Shorthand rules:** Leading zeros in each group can be omitted, and a single contiguous run of all-zero groups can be replaced with `::`. The address above shortens to `2001:db8:85a3::8a2e:370:7334`. The localhost address in IPv6 is simply `::1`.
- **Advantages:** NAT is no longer needed (every device can have its own globally unique address), automatic configuration is simpler, and packet headers are streamlined for routers.
- **Coexistence:** The transition has been underway for over 25 years. Today, most networks run **dual-stack**: devices hold both an IPv4 address and an IPv6 address simultaneously.

::: tip 💡 QualiAdept Analogy: "Your National ID Number, Home Address, and Building Reception"
- **Your MAC address** is like your **national ID number**: it is unique, assigned to you at "birth," and does not change when you move. Yet nobody mails you a letter using only your ID number—it identifies *who* you are, not *where* you live.
- **Your IP address** is like your **home address**: it changes whenever you move (when you connect your laptop to a different Wi-Fi network) and tells the postal system exactly where to deliver the message.
- **The subnet mask** is like **splitting the address** into "street name" (the network) and "house number" (the host).
- **NAT** is like the **front reception desk of a large office building**: every outgoing and incoming letter carries the building's main street address, and the receptionist knows exactly which internal office each letter belongs to.
:::

::: warning 🕵️ The Tester's Eye: IP Addresses in Testing
- **`localhost` is not "for everyone":** An app running on your laptop at `http://localhost:3000` cannot be opened from a colleague's machine or from a phone on the same Wi-Fi network. To test on a phone, you must use your laptop's local IP address (e.g., `http://192.168.1.15:3000`), and the server must be configured to listen on all interfaces (`0.0.0.0`).
- **Validating IP address input fields:** If an application has an input field where users enter an IP address (such as an IP allowlist), test boundary values (`0.0.0.0`, `255.255.255.255`), invalid values (`256.1.1.1`, `192.168.1`, `192.168.1.1.1`), full and compressed IPv6 addresses (`::1`, `2001:db8::1`), and leading or trailing spaces.
- **Testing from another country:** Many applications display different prices, languages, or legal notices based on the user's IP address (*geolocation*). Testers verify these scenarios using VPNs or cloud device farms with endpoints in multiple countries.
- **IPv6:** Remember to test on an IPv6-only network too (Apple, for example, requires App Store apps to work on IPv6 networks). An app with a hardcoded IPv4 address in its source code will fail.
:::

::: info 🧪 Reflection Exercise
Run `ipconfig /all` (on Windows) or `ip addr` (on Linux). Identify: your local IPv4 address, the subnet mask, the default gateway address, your network card's MAC address, and—if present—your IPv6 address. Then search Google for "what is my ip." Why is the IP address shown by Google different from the one in `ipconfig`?
:::

---


<InteractiveChallenge id="it-s7-1" />

## Chapter 3: DNS (Domain Name System) — The Phonebook of the Internet 📖

::: info 🧠 Perspective
We have seen that computers need IP addresses in order to communicate. Humans, however, don't memorize numbers like `142.250.180.206` or `2a00:1450:4017:80b::200e`. We remember names: `google.com`, `wikipedia.org`, `qualiadept.eu`. Who translates these names into IP addresses, billions of times a day, in just a few milliseconds? A globally distributed system without which the Internet as we know it would grind to a halt: **DNS (Domain Name System)**.
:::

### 3.1 From the HOSTS File to DNS

- **The 1970s — A single file:** In the early days of ARPANET, the mapping between names and addresses was kept in a single text file called `HOSTS.TXT`, maintained manually at the Stanford Research Institute. Every computer on the network periodically downloaded a fresh copy of this file.
- **1983 — DNS:** As the network grew, a single central file became impossible to maintain. Computer scientist **Paul Mockapetris** designed a **distributed and hierarchical** system in which responsibility for each naming "zone" is delegated to the organization that owns it.
- **The HOSTS file still exists today:** On Windows it lives at `C:\Windows\System32\drivers\etc\hosts`, and on Linux/macOS at `/etc/hosts`. The operating system checks it **before** querying any DNS server, which makes it very handy for testing (as we will see shortly).

### 3.2 Anatomy of a Domain Name

A domain name is read **from right to left**, from most general to most specific. Take `lms.qualiadept.eu`:

- **The Root (`.`):** Every fully qualified domain name ends with an invisible trailing dot: `lms.qualiadept.eu.`. That dot represents the very top of the DNS hierarchy.
- **TLD (Top-Level Domain):** `.eu`. It can be generic (`.com`, `.org`, `.net`) or country-code / regional (`.ro`, `.de`, `.eu`).
- **Second-level domain:** `qualiadept`. This is the part an organization registers ("rents") through a domain registrar.
- **Subdomain:** `lms`. Once an organization owns a domain, it can create as many subdomains as it wants (`www`, `api`, `test`, `staging`).

### 3.3 How a DNS Query Works

When you type `lms.qualiadept.eu` into your browser, the following steps happen behind the scenes (usually in under 50 milliseconds):

1. **Local cache:** Both the browser and the Operating System check whether they already know the answer from a recent visit.
2. **Recursive resolver:** If not, the query goes to a **recursive DNS server** (typically run by your ISP, or a public one such as Google's `8.8.8.8` or Cloudflare's `1.1.1.1`). This server does all the "detective work" on your behalf.
3. **Root server:** The resolver asks one of the world's **13 root server clusters**: "Where can I find `lms.qualiadept.eu`?" The reply: "I don't know, ask the servers in charge of `.eu`."
4. **TLD server:** The resolver asks the `.eu` name servers. The reply: "I don't know the exact IP, but here are the **authoritative** DNS servers for `qualiadept.eu`."
5. **Authoritative name server:** The resolver asks the server that holds the official records for that domain. The reply: "`lms.qualiadept.eu` has IP address `X.X.X.X`."
6. **Final answer:** The resolver sends the IP address back to your computer and caches it for future queries. Only now can your browser open a connection to the web server.

![Fig. 5 — Resolving a domain name](/images/sessions/it-made-easy/s7/fig05_dns_resolution.png)
<span class="image-caption">**Fig. 5** — The journey of a DNS query for lms.qualiadept.eu:</span>

- **Step 1:** Your computer asks the recursive resolver (e.g., 1.1.1.1).
- **Steps 2–3:** The resolver asks a root server, which points it to the `.eu` TLD servers.
- **Steps 4–5:** The `.eu` servers point it to the authoritative name server for `qualiadept.eu`.
- **Steps 6–7:** The authoritative server replies with the IP address, and the resolver passes it back to your computer.
- **Caching:** At each level, answers are cached for a set duration (TTL) so subsequent lookups return almost instantly.

> 💡 **Did you know?** The 13 root "servers" (labeled A through M) are not actually 13 individual machines. Using a routing technique called **Anycast**, each letter is backed by dozens or hundreds of identical mirror servers spread across every continent. Altogether, more than 1,700 root server instances operate worldwide—including in Romania.

### 3.4 Types of DNS Records

A domain's authoritative server stores several types of **DNS records**:

- **A:** Maps a domain name to an **IPv4** address. (`lms.qualiadept.eu → 185.x.x.x`)
- **AAAA:** Maps a domain name to an **IPv6** address.
- **CNAME:** An "alias"—a name that points to another name. (`www.example.com → example.com`)
- **MX (Mail Exchange):** Specifies which server receives email for that domain.
- **TXT:** Free-form text, widely used for domain ownership checks and email security (such as SPF and DKIM, which prove an email came from an authorized server).
- **NS (Name Server):** Lists the authoritative DNS servers for the domain.
- **TTL (Time To Live):** Every record carries an expiration time in seconds. A TTL of 3600 means resolvers may cache the answer for one hour before asking again.

### 3.5 DNS Propagation — Why Changes Are Not Instantaneous

When a team migrates a website to a new server and updates its A record, users around the world don't all see the change at the exact same moment. Resolvers everywhere still hold the old answer in cache and won't ask again until its TTL expires. This waiting period is informally called **"DNS propagation"** and can take anywhere from a few minutes to 48 hours. That is why experienced engineering teams lower the TTL several days ahead of a planned migration.

![Photo 4 — CERN Data Center](/images/sessions/it-made-easy/photos/s7_cern_datacenter.jpg)
<span class="image-caption">**Photo 4** — The data center at CERN (Geneva), home to the organization's web, compute, and mail servers, among others. Every domain name ultimately resolves to the IP address of a server sitting in a room like this. Source: Hugovanmeijeren, Wikimedia Commons, CC BY-SA 3.0 license.</span>

::: tip 💡 QualiAdept Analogy: "Your Contacts List and Directory Assistance"
Imagine you want to call a restaurant in Tokyo, knowing only its name.

- First you check your **personal contacts list** (local cache). It's not there.
- You call **directory assistance** (the recursive resolver) and ask the operator to find the number.
- The operator calls the **international switchboard** (root server), which provides the number for **Japan's national switchboard** (TLD server).
- Japan's switchboard provides the number for the **Tokyo restaurant registry** (authoritative server).
- The registry finally gives the operator the restaurant's phone number (the IP address).
- The operator reads the number back to you and jots it down on a sticky note (cache) so the next caller asking for the same restaurant gets an immediate answer. After an hour (TTL), the sticky note is thrown away.
:::

::: warning 🕵️ The Tester's Eye: DNS, the Tester's Friend and Foe
- **Using the HOSTS file for testing:** Want to test a new version of a site deployed on a brand-new server before the live domain is officially switched over? Add a line like `10.20.30.40 www.shop.com` to your `hosts` file. Your computer will connect to the new server while the rest of the world still sees the old one. Just don't forget to remove that line once you finish testing!
- **"It's always DNS":** There is a famous haiku among sysadmins: *"It's not DNS / There's no way it's DNS / It was DNS."* Many major outages in Internet history came down to DNS (we will examine a famous one in the Bonus Chapter).
- **Stale cache traps:** Right after a migration, two teammates might see two different versions of the same site. Before filing a bug, check which IP address the domain resolves to on your machine (`nslookup www.shop.com`) and flush your local DNS cache (`ipconfig /flushdns` on Windows).
- **Test environments:** Using subdomains (`test.shop.com`, `staging.shop.com`) to separate the environments we discussed in Session 5 is standard practice. Always double-check the address bar to make sure you are testing the **right environment**. Accidentally launching a load test against production can cause a real outage.
:::

::: info 🧪 Reflection Exercise
Open a terminal and run `nslookup wikipedia.org`. Which IP addresses do you receive (IPv4 and IPv6)? Next, run `nslookup -type=MX gmail.com`. What does the output tell you about the servers that receive Gmail messages? Think about it: what would happen to an online store if its DNS records were accidentally deleted?
:::

---

## Chapter 4: The Journey of Data — Packets, Routers, Switches, and Submarine Cables 🚢

::: info 🧠 Perspective
We now know that every device has an IP address, and DNS tells us the address of the server we want to reach. Yet between your laptop in Bucharest and a server in Virginia (USA) lie thousands of kilometers, an ocean, and dozens of networks owned by different companies. There is no "direct wire" between those two computers. How does data find its way? Who decides which path it takes? And how does it physically cross to another continent? Let's follow the journey of a single packet.
:::

### 4.1 Packet Switching — The Idea That Made the Internet Possible

Traditional telephone networks relied on **circuit switching**: for the entire duration of a call, a dedicated electrical circuit was reserved exclusively between the two callers—even during moments of silence.

The Internet is built on a radically different idea, developed independently in the early 1960s by **Paul Baran** (in the US) and **Donald Davies** (in the UK): **packet switching**.

- **Splitting into packets:** Every message (a web page, a photo, an email) is chopped into small chunks called **packets**. On an Ethernet network, a single packet is typically at most **1,500 bytes** (a limit known as the **MTU — Maximum Transmission Unit**). A 3 MB photo therefore becomes more than 2,000 separate packets.
- **Each packet finds its own way:** Every packet carries the destination address in its IP header and can, in principle, travel along a different route than the packet right before it.
- **Reassembly:** At the destination, the packets are put back into the right order (using TCP sequence numbers, Chapter 5), and any missing ones are requested again.
- **The advantage:** Network links are used far more efficiently (millions of conversations share the same cables simultaneously), and the system is **fault-tolerant**: if a router or cable fails, packets simply route around the damaged area.

![Fig. 6 — Packet switching](/images/sessions/it-made-easy/s7/fig06_packet_switching.png)
<span class="image-caption">**Fig. 6** — How a message travels across the network:</span>

- **Sender (left):** The message is split into packets 1, 2, 3, and 4.
- **Mesh of routers (center):** Each packet is forwarded independently; packets may take different paths depending on link congestion.
- **Failed link (X):** An unavailable link is automatically bypassed.
- **Recipient (right):** Packets arrive out of order (3, 1, 4, 2) and are reassembled in the proper sequence.

### 4.2 The Switch — The Local Network's Mail Carrier

Inside a local network (an office, a home, a data center), devices are typically wired into a **switch**.

- **Works with MAC addresses (Layer 2):** A switch learns which MAC address sits behind each of its physical ports by inspecting the frames passing through it, building a **MAC address table**.
- **Targeted delivery:** When a frame arrives, the switch checks the destination MAC address and forwards the frame **only** out of the matching port. If it hasn't learned that address yet, it floods the frame to all ports once, then learns from the reply.
- **Its ancestor, the hub:** Old **hubs** blindly repeated every incoming frame out of **every** port, like a megaphone. The network congested quickly, and anyone could eavesdrop on everyone else's traffic.

### 4.3 The Router — The Guide Between Networks

Whenever a packet needs to reach a **different** network, the **router** steps onto the stage.

- **Works with IP addresses (Layer 3):** A router connects distinct networks together—your home network to your ISP's network, or major ISP networks to one another.
- **Routing Table:** Every router maintains a table that says: "For packets headed to network X, hand them to neighboring router Y." A router **does not know the entire end-to-end path** to the destination; it only knows the **next hop**.
- **TTL (Time To Live), revisited:** Every IP packet carries a TTL field (typically starting between 64 and 128). Each router along the way subtracts 1 from this value. If TTL hits 0, the packet is discarded and the sender is notified—preventing packets caught in a routing loop from circulating forever. The `tracert` / `traceroute` command cleverly exploits this exact mechanism to discover every router along a path, one hop at a time.
- **BGP (Border Gateway Protocol) — The glue holding the Internet together:** The Internet consists of over **75,000 Autonomous Systems**, each identified by its own number (ASN). Border routers between these networks use **BGP** to announce to one another: "You can reach networks A, B, and C through me." BGP is effectively the global "road map" of the Internet—and historically it was built on **trust**. In the Bonus Chapter we will see what happens when a major company accidentally erases its own roads from that map.

![Fig. 7 — Switch and router](/images/sessions/it-made-easy/s7/fig07_switch_vs_router.png)
<span class="image-caption">**Fig. 7** — The roles of the switch and the router:</span>

- **Local network (left):** Computers connect to a switch, which delivers frames using its MAC address table (Layer 2).
- **Router (center):** Connects the local network to the Internet and decides where each packet goes next using its routing table and IP addresses (Layer 3).
- **The Internet (right):** A mesh of routers operated by different providers exchanging route announcements via BGP.

![Photo 5 — A network switch](/images/sessions/it-made-easy/photos/s7_switch.jpg)
<span class="image-caption">**Photo 5** — A gigabit network switch mounted in a telecom rack, surrounded by patch cables. Each port maps to a learned MAC address, allowing the switch to send frames only to the intended port. Source: J.smith, Wikimedia Commons, CC BY-SA 2.5 license.</span>

### 4.4 Submarine Cables — The Backbone of the Internet

Many people picture intercontinental data bouncing off satellites in space. In reality, **more than 95% of international data traffic** travels through **fiber-optic cables laid across the ocean floor**.

- **The global web:** There are over **500 active submarine cables**, with a combined length of more than 1.4 million kilometers—enough to wrap around Earth more than 35 times.
- **Construction:** At the heart of a cable sit a few pairs of **optical fibers**, each thinner than a human hair. Surrounding them are protective layers: a steel tube, a copper conductor (carrying power to undersea repeaters), polyethylene insulation, and—near coastlines where hazards are greatest—heavy steel-wire armor. Out in the deep ocean, a cable is roughly the thickness of a garden hose.
- **Repeaters:** Every 50–100 km, the light signal weakens. Optical amplifiers called **repeaters** are spliced along the cable and powered by high-voltage DC electricity fed from shore stations.
- **Capacity:** A single modern cable—such as **MAREA** (running from Bilbao, Spain to Virginia Beach, USA, placed into service in 2018 by Microsoft, Meta, and Telxius)—can carry tens or hundreds of **terabits per second**.
- **Hazards:** Submarine cables suffer more than 100 faults per year on average, most commonly caused by **ship anchors and fishing trawlers**. Specialized cable-repair ships locate the break, grapple the cable up to the surface, splice the fibers back together, and lower it back to the seabed.
- **The speed of light as a hard limit:** Light travels through glass fiber at roughly **200,000 km/s** (about two-thirds the speed of light in a vacuum). A packet crossing the Atlantic (~6,000 km) needs at least **30 ms** one-way just for the physics of travel, and over 60 ms round-trip. No software optimization can ever beat that physical floor.

![Photo 6 — Submarine cable samples](/images/sessions/it-made-easy/photos/s7_submarine_cables.jpg)
<span class="image-caption">**Photo 6** — Cross-section samples of submarine telecommunications cables, ranging from heavily double-armored shallow-water cable (left) to lightweight deep-sea cable (right). At the very center of each, thinner than a human hair, sit the optical fibers that carry the data. Source: Lonnie Hagadorn, Wikimedia Commons, CC BY-SA 4.0 license.</span>

### 4.5 Latency, Bandwidth, and Packet Loss

Three essential metrics define the quality of any network connection:

- **Bandwidth:** How much data can pass through the connection per second (e.g., 1 Gbps). Think of it as the **width of the highway**.
- **Latency:** How long a single packet takes to travel from source to destination. It is usually measured as **RTT (Round-Trip Time)**—the there-and-back time reported by `ping`. Think of it as the **travel time** along the highway.
- **Packet Loss:** The percentage of packets that never reach their destination (due to congestion, Wi-Fi interference, or faulty hardware).
- **Jitter:** How much latency fluctuates from one packet to the next. High jitter is devastating for voice/video calls and online gaming.

A 1 Gbps connection with 300 ms of latency (via a geostationary satellite) will download a huge movie file very quickly, yet feel terrible during a live video call or fast-paced online game.

::: tip 💡 QualiAdept Analogy: "Moving House with Trucks"
Imagine moving from Bucharest to Lisbon and shipping all your belongings through a moving company.

- **Packet switching:** Everything you own won't fit into a single van, so it is packed into **numbered boxes** (packets). Every box bears the same destination address, yet different boxes may leave on different trucks taking different highways.
- **The switch** is the **warehouse coordinator** at the local depot who knows exactly which loading dock each truck is parked at.
- **Routers** are the **regional dispatchers in each city** along the way. A dispatcher in Vienna doesn't know the street-by-street route all the way to Lisbon; they simply know that anything bound for Portugal goes onto the next highway toward Munich.
- **Submarine cables** are the **ferry** crossing the sea. You rarely think about it, yet without it not a single truck could reach the other shore.
- At the destination, the boxes are **unpacked in numerical order**, even if they arrived jumbled. If box #14 went missing along the way, the company dispatches a replacement.
:::

::: warning 🕵️ The Tester's Eye: The Perfect Network Does Not Exist
Your application runs flawlessly on the office gigabit fiber connection. Your real users, however, open it on a train, in the subway, on congested hotel Wi-Fi, or in a rural village with weak 4G reception.

- **Browser network throttling:** Inside Chrome DevTools (*Network* tab), you can simulate slow connections ("Slow 4G", "3G") or complete disconnection ("Offline"). Test what happens: do loading spinners appear? Are submit buttons disabled while a request is in flight? What happens if an impatient user clicks "Pay" twice because the screen looks frozen?
- **Throttling in automated tests:** Both Playwright and Selenium let you simulate degraded network conditions and offline mode (`context.setOffline(true)` in Playwright) so you can verify how the app behaves when connectivity drops.
- **Timeouts:** What if the server takes 30 seconds to respond? Does the app show a clear, helpful message, or hang forever? Every network call should define an explicit **timeout**, and testers must verify what happens when that timeout expires.
- **Latency in performance testing:** Running a load test from a machine inside the exact same data center as the application server will report artificially tiny response times. Real users on another continent will experience tens or hundreds of additional milliseconds of network latency on every request.
:::

::: info 🧪 Reflection Exercise
Run `ping` against three servers in different parts of the world: one in Romania (e.g., `ping www.gov.ro`), one in the United States, and one in Australia (search online for government or university domains in those countries). Write down the average round-trip times. Using the speed of light in optical fiber (~200,000 km/s), calculate the theoretical minimum round-trip time for each destination. How close are your real-world measurements to that physical limit?
:::

---

## Chapter 5: Web Protocols — HTTP/HTTPS and TCP vs. UDP 🔁

::: info 🧠 Perspective
We have traced how a packet finds its way across the network. Individual packets, however, are "blind": some get dropped along the way, others arrive out of order, and the IP layer guarantees nothing. Built on top of this chaotic foundation, we need rules that turn raw packets into a reliable conversation between two programs. One step higher still, we need a shared language through which a browser asks for a web page and a server sends it back. In this chapter we climb up the TCP/IP stack into the two layers a software tester works with every single day: **Transport** (TCP and UDP) and **Application** (HTTP and HTTPS).
:::

### 5.1 Ports — The "Apartments" Inside a Computer

An IP address identifies a **computer**. Yet dozens of networked programs run on that computer at the same time: your browser, email client, Teams, Spotify. How does the Operating System know which program an incoming packet belongs to?

- **The port:** A 16-bit number (from 0 to 65,535—another "magic number" from Session 3) that identifies a specific **program** (service) on a machine. An IP address combined with a port (e.g., `142.250.180.206:443`) is called a **socket**.
- **Well-known ports (0–1023):** Standardized for classic network services:
  - **80:** HTTP · **443:** HTTPS · **22:** SSH · **25:** SMTP (email) · **53:** DNS · **3389:** Remote Desktop (RDP).
- **Common ports in software development:** `3000` (Node.js / React), `4200` (Angular), `5432` (PostgreSQL), `3306` (MySQL), `8080` (Java servers, Tomcat).
- **Ephemeral ports:** The client (your browser) picks a temporary port at random from a high range (typically 49152–65535) for each new outgoing connection.

### 5.2 TCP — Guaranteed Delivery

**TCP (Transmission Control Protocol)** turns the unreliable packets of the IP layer into a **reliable, ordered, and complete** stream of data.

- **Connection setup (Three-Way Handshake):** Before exchanging data, client and server "shake hands" in three steps:
  1. **SYN:** Client: "Let's talk. My starting sequence number is X."
  2. **SYN-ACK:** Server: "Agreed. I received X. My starting sequence number is Y."
  3. **ACK:** Client: "I received Y. We can begin."
- **Sequence numbers:** Every transmitted byte carries a sequence number, allowing the recipient to reassemble data in the exact right order even when packets arrive scrambled.
- **Acknowledgments (ACK) and retransmission:** The recipient periodically acknowledges what it has received. If the sender does not receive an acknowledgment within a set window, it **retransmits** the missing segment.
- **Flow control and congestion control:** TCP automatically adjusts its sending speed—starting cautiously (*slow start*), ramping up as long as packets get through cleanly, and backing off the moment it detects packet loss, which signals network congestion.
- **Closing the connection:** Handled gracefully via an exchange of **FIN** and **ACK** messages.
- **The price:** All these guarantees add **latency** (at least one extra round trip for the handshake) and protocol **overhead**.

![Fig. 8 — TCP Three-Way Handshake](/images/sessions/it-made-easy/s7/fig08_tcp_handshake.png)
<span class="image-caption">**Fig. 8** — Opening a TCP connection and transferring data:</span>

- **SYN → SYN-ACK → ACK:** The three steps of the handshake. Only after they complete is the connection open.
- **Data transfer:** The client sends its request; the server sends back the response across multiple segments, each acknowledged (ACK).
- **Lost segment:** Any segment not acknowledged in time is automatically retransmitted.
- **The cost:** Before the very first byte of application payload leaves, one full round-trip time (RTT) has already elapsed.

### 5.3 UDP — Speed Over Certainty

**UDP (User Datagram Protocol)** is the polar opposite of TCP: a minimalist, connectionless protocol with zero delivery guarantees.

- **"Fire and Forget":** There is no handshake, no acknowledgment, no retransmission, and no ordering. Each datagram is simply sent on its way.
- **Tiny header:** Just 8 bytes (compared to at least 20 bytes for TCP).
- **When is it preferred?** Whenever **low latency matters more than perfection** and late data is worse than no data at all:
  - **Voice and video calls (Teams, Zoom, WhatsApp):** A snippet of audio arriving one second late is useless; it is better to skip it and keep the live conversation flowing.
  - **Online gaming:** Where a player stood 200 ms ago no longer matters to anyone.
  - **DNS:** A tiny query with a tiny reply. If it gets lost, the client simply asks again.
  - **Live broadcasts (streaming).**
- **QUIC and HTTP/3:** The modern **QUIC** protocol, originally developed at Google and standardized in 2021, builds its own reliability and encryption mechanisms directly on top of UDP, sidestepping several of TCP's historical delays. It forms the foundation of **HTTP/3**, already used by Google, YouTube, Facebook, and Cloudflare.

![Fig. 9 — TCP vs. UDP](/images/sessions/it-made-easy/s7/fig09_tcp_vs_udp.png)
<span class="image-caption">**Fig. 9** — Two transport philosophies side by side:</span>

- **TCP (left):** Connection-oriented, guaranteed order, retransmission, congestion control. Ideal for web pages, email, file transfers, and APIs.
- **UDP (right):** Connectionless, no acknowledgments, no guaranteed order, minimal latency. Ideal for calls, games, live streaming, and DNS.
- **A dropped packet:** In TCP it is retransmitted (the stream waits); in UDP it is simply skipped (the stream keeps moving).

### 5.4 HTTP — The Language of the Web

**HTTP (HyperText Transfer Protocol)**, invented by Tim Berners-Lee at CERN between 1989 and 1991, is the protocol browsers (and every other client—mobile apps, automated test suites, Postman) use to request resources from servers.

- **Request–response model:** The client sends a **request** and the server returns a **response**. Every request stands on its own (HTTP is **stateless**—"without memory"); to remember a logged-in user across requests, applications rely on **cookies** or **tokens**.
- **Anatomy of a request:**
  - **Method:** What action we want to perform: `GET` (read), `POST` (create), `PUT` / `PATCH` (update), `DELETE` (remove).
  - **URL (path):** Which resource we are targeting (e.g., `/api/products/42`).
  - **Headers:** Metadata key-value pairs such as `Host`, `Accept`, `Authorization`, `Content-Type`, `User-Agent`, `Cookie`.
  - **Body:** Payload data sent along with the request (commonly JSON), used by methods that create or update data.
- **Anatomy of a response:**
  - **Status Code:** A three-digit number summarizing the outcome.
  - **Headers:** `Content-Type`, `Content-Length`, `Cache-Control`, `Set-Cookie`.
  - **Body:** The HTML document, JSON payload, or image file.

Here is an example of an HTTP exchange, just like what you inspect in the browser's *Network* tab:

```http
GET /api/products/42 HTTP/1.1
Host: shop.qualiadept.eu
Accept: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Content-Length: 90
Cache-Control: max-age=60

{"id": 42, "name": "Mechanical keyboard", "price": 349.99, "currency": "RON", "stock": 12}
```

![Fig. 10 — Anatomy of an HTTP request and response](/images/sessions/it-made-easy/s7/fig10_http_anatomy.png)
<span class="image-caption">**Fig. 10** — An HTTP request and response broken down into their components:</span>

- **Start line:** Method, path, and protocol version (in the request); protocol version and status code (in the response).
- **Headers:** `Name: Value` pairs carrying metadata about the request, client, authentication, and data format.
- **Blank line:** Separates the headers from the body.
- **Body:** The actual payload—shown here in JSON format.

**HTTP status code families:**

| Family | Meaning | Common examples |
|---|---|---|
| **1xx** | Informational | `101 Switching Protocols` (upgrading to WebSocket) |
| **2xx** | Success | `200 OK`, `201 Created`, `204 No Content` |
| **3xx** | Redirection | `301 Moved Permanently`, `302 Found`, `304 Not Modified` |
| **4xx** | Client error | `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `429 Too Many Requests` |
| **5xx** | Server error | `500 Internal Server Error`, `502 Bad Gateway`, `503 Service Unavailable`, `504 Gateway Timeout` |

![Photo 7 — The world's first Web server](/images/sessions/it-made-easy/photos/s7_first_web_server.jpg)
<span class="image-caption">**Photo 7** — The NeXT computer used by Tim Berners-Lee at CERN as the world's very first Web server (1990). Stuck to its case is a handwritten label reading: "This machine is a server. DO NOT POWER IT DOWN!!" Source: Coolcaesar, Wikimedia Commons, CC BY-SA 3.0 license.</span>

### 5.5 HTTP Versions

- **HTTP/1.1 (1997):** Plain, human-readable text. A single TCP connection handles one request at a time; browsers typically open up to 6 parallel TCP connections per domain to work around this.
- **HTTP/2 (2015):** Binary framing and **multiplexing**: dozens of requests and responses travel simultaneously over a single TCP connection, and repetitive headers are compressed.
- **HTTP/3 (2022):** Runs over **QUIC/UDP** instead of TCP, eliminating head-of-line blocking from single dropped packets and speeding up connection establishment.

### 5.6 HTTPS — HTTP Inside an Encrypted Tunnel

Without encryption, every HTTP request travels across the network like an **open postcard**: anyone along the path (your ISP, a compromised router, someone sitting on the same café Wi-Fi) can read or alter its contents—passwords included.

**HTTPS** is simply HTTP sent through an encrypted tunnel provided by **TLS (Transport Layer Security)**:

- **Confidentiality:** Payloads are encrypted; an eavesdropper can see *which* server you are talking to, but not *what* is being exchanged.
- **Integrity:** Any tampering with data in transit is immediately detected.
- **Authentication:** The server proves its identity using a **digital certificate** signed by a trusted Certificate Authority, assuring you that you are genuinely talking to `my-bank.com` and not an impostor.
- **The TLS handshake in brief:** Client and server announce the protocol versions and cipher suites they support, the server presents its certificate, and together they agree on a shared secret session key used to encrypt the rest of the conversation. We will explore the cryptography behind this (symmetric vs. asymmetric encryption, digital signatures, and Certificate Authorities) in depth in Session 8.
- **Today:** Over 90% of pages loaded in Chrome use HTTPS, and modern browsers explicitly flag plain HTTP sites as *Not Secure*.

![Fig. 11 — HTTPS at a glance](/images/sessions/it-made-easy/s7/fig11_https_tls.png)
<span class="image-caption">**Fig. 11** — What happens before the very first HTTPS request leaves your browser:</span>

- **TCP Handshake:** The underlying TCP connection opens (`SYN`, `SYN-ACK`, `ACK`).
- **TLS Handshake:** The client proposes cipher suites (`ClientHello`), the server replies and presents its certificate (`ServerHello` + Certificate), and both sides derive a shared session key.
- **Certificate verification:** The browser checks that the certificate has not expired, matches the domain name, and is signed by a trusted authority.
- **Encrypted data:** Only now does the actual HTTP request travel across the wire—fully encrypted.

::: tip 💡 QualiAdept Analogy: "Registered Mail, the Megaphone, and the Postcard"
- **TCP** is like **registered mail with a signed return receipt**: the courier won't walk away until you sign; if a letter goes missing, a replacement is sent; numbered envelopes are opened strictly in sequence. Reliable, though slower and heavier.
- **UDP** is like **shouting announcements through a megaphone** in a bustling town square: everyone hears you right away, and if someone misses a word, nobody stops to repeat it. For a live sports commentator, that is exactly what you want.
- **HTTP** is like a **postcard**: neatly structured (address on one side, message on the other), yet readable by anyone who handles it along the route.
- **HTTPS** is that same postcard sealed inside a **wax-stamped envelope**, whose official seal (the certificate) proves who sent it and immediately reveals if anyone pried it open along the way.
:::

::: warning 🕵️ The Tester's Eye: HTTP Status Codes Are the Application's Contract
API testing largely boils down to verifying that the server **returns the right status code for the right situation**:

- **Returning `200 OK` on an error is a bug:** An API that responds with `200 OK` while burying `{"error": "User does not exist"}` inside the JSON body violates the HTTP contract. Mobile apps, downstream microservices, and automated test suites rely on the status code to decide how to handle responses.
- **`401` vs. `403`:** `401 Unauthorized` means "I don't know who you are" (missing credentials or expired token). `403 Forbidden` means "I know exactly who you are, and you're not allowed in here" (insufficient permissions). Test both scenarios on every protected endpoint.
- **`500` is always a bug:** Any malformed input sent by a client should yield a clean `4xx` response with a clear validation message. A `500 Internal Server Error` means the server crashed on an unhandled case (remember the Null Pointer crashes from Session 5).
- **Idempotency:** `GET`, `PUT`, and `DELETE` requests must be **idempotent**: sending the exact same request twice (for instance, due to a network retry) must leave the system in the exact same final state. `POST` is *not* idempotent—sent twice, it may create two duplicate orders. Pair this check with the double-click UI test from Session 6!
- **Certificates in test environments:** Staging servers often use self-signed certificates, training testers to click past browser security warnings out of habit. On production, however, an expired TLS certificate locks out every single user overnight. Monitoring certificate expiration dates is a simple, high-value check that is easy to automate.
- **Essential tools:** Postman, `curl`, REST Assured (Java), or Playwright's `request` API let you fire HTTP requests directly—bypassing the UI—and assert on status codes, headers, and response bodies.
:::

::: info 🧪 Reflection Exercise
Open Chrome DevTools (`F12`) → *Network* tab, then load the homepage of a major news site. How many individual HTTP requests did that single page trigger? Sort them by the *Status* column—do you spot any `3xx` or `4xx` codes? Click any request and inspect its *Headers* (or enable the *Protocol* column): which HTTP version is it using (`h2` for HTTP/2 or `h3` for HTTP/3)?
:::

---


<InteractiveChallenge id="it-s7-2" />

## Chapter 6: Network Security — Firewalls, VPNs, and DDoS Attacks 🛡️

::: info 🧠 Perspective
The Internet was originally built in the 1970s by university researchers who knew and trusted one another. Its foundational protocols (IP, TCP, DNS, BGP) were designed to *work*, not to *defend themselves*. Today, that very same network serves billions of citizens, banks, hospitals, and governments—alongside cybercriminals, state-sponsored spies, and armies of hijacked devices. Security had to be bolted on after the fact, layer by layer, like building defensive walls, gates, and guard towers around an already bustling city. In this chapter we examine three cornerstones of network defense: the **firewall**, which filters traffic; the **VPN**, which shields it in transit; and the **DDoS attack**, which tries to suffocate it.
:::

### 6.1 The Firewall — The Gatekeeper

A **firewall** is a hardware appliance or software service that inspects network traffic and decides, based on a set of **rules**, what is allowed in or out of a network or computer.

- **Packet Filtering:** The simplest form. Every packet is checked against rules matching source/destination IP addresses, port numbers, and protocols. Example rule set:
  - "Allow incoming TCP traffic to port **443** (HTTPS) on the web server."
  - "Block all external connections to port **3389** (Remote Desktop)."
  - "Block everything else." (**Default Deny**—anything not explicitly permitted is forbidden.)
- **Stateful Firewall:** Keeps track of active connections. If your laptop requested a web page from an external server, the firewall lets that server's reply back in, while blocking unsolicited incoming connections from strangers. Both your home router and Windows Defender Firewall work this way.
- **WAF (Web Application Firewall — Layer 7):** A specialized firewall that "understands" HTTP. It inspects request payloads and blocks classic web attacks such as **SQL Injection** (malicious SQL commands slipped into form fields), **Cross-Site Scripting / XSS** (rogue JavaScript injected into pages), or suspicious bursts of login attempts.
- **Network segmentation:** Corporate networks are split into isolated zones separated by internal firewalls: employee office networks, production server networks, guest Wi-Fi, and a buffer zone (**DMZ — Demilitarized Zone**) for public-facing servers. That way, if an attacker compromises a single laptop, they cannot freely roam into the database servers.

![Fig. 12 — Firewall and VPN](/images/sessions/it-made-easy/s7/fig12_firewall_vpn.png)
<span class="image-caption">**Fig. 12** — Two network guardians: the firewall and the VPN tunnel:</span>

- **Firewall (top):** Incoming Internet traffic is evaluated against rules; HTTPS requests to port 443 pass through, while attempts to reach internal management ports (e.g., 3389) are dropped.
- **VPN tunnel (bottom):** An employee working from public Wi-Fi sends all traffic through an encrypted tunnel straight to the company's VPN gateway.
- **What an eavesdropper on public Wi-Fi sees:** Only indecipherable encrypted traffic heading to the VPN server, with both payload and final destination hidden.

### 6.2 The VPN — A Private Tunnel Across a Public Network

A **VPN (Virtual Private Network)** establishes an **encrypted tunnel** between your device and a VPN server. All traffic travels inside that tunnel just as if your computer were physically plugged into the network at the far end.

- **Corporate VPN (Remote Access VPN):** Remote employees connect into their company's internal network to reach internal tools, staging environments, or databases that are deliberately hidden from the public Internet. Examples: Cisco AnyConnect, GlobalProtect, OpenVPN.
- **Site-to-Site VPN:** Permanently links the local networks of two branch offices of the same company across the public Internet.
- **Consumer VPN:** Masks a user's real IP address and encrypts traffic away from local ISPs or untrusted public Wi-Fi hotspots. Websites see the VPN server's IP address rather than yours.
- **What a VPN does NOT do:** It does not make you anonymous on websites where you log into your personal account, it does not protect you from malware downloads or phishing scams, and it rarely makes your connection faster (usually adding slight overhead due to encryption and a longer physical detour).
- **Modern VPN protocols:** **WireGuard** (fast, lean, and built in just a few thousand lines of auditable code), **IPsec**, and **OpenVPN**.
- **Zero Trust:** Modern enterprise security increasingly adopts a **Zero Trust** model ("never trust, always verify"): merely sitting inside the corporate network (even over VPN) no longer grants blanket access—every request to every internal application is authenticated and authorized individually.

### 6.3 DDoS Attacks — Overwhelming Through Sheer Numbers

A **DoS (Denial of Service)** attack aims to make an online service unavailable to legitimate users by overwhelming its capacity. Its big brother, **DDoS (Distributed Denial of Service)**, coordinates thousands or millions of machines attacking at once.

- **The botnet:** An "army" of malware-infected devices (home PCs, routers, security cameras, smart TVs) remotely controlled by an attacker—usually without their owners having the slightest clue.
- **Main categories of DDoS attacks:**
  - **Volumetric attacks (Layers 3–4):** Flood the target's network pipe with sheer traffic volume (tens or hundreds of gigabits per second of UDP packets). Many leverage **amplification**: the attacker sends tiny DNS queries with a spoofed source IP (the victim's IP) to thousands of open DNS resolvers, which dutifully blast responses dozens of times larger back at the victim.
  - **Protocol attacks:** Abuse state tables in network equipment. In a **SYN Flood**, the attacker fires millions of `SYN` packets (Step 1 of the TCP handshake from Chapter 5) and never completes Step 3, exhausting the server's memory with half-open connections.
  - **Application-layer attacks (Layer 7):** Send seemingly legitimate HTTP requests targeting expensive server operations (complex database searches, PDF report generation). Because they mimic real users, they are the hardest to filter out.
- **Defenses:**
  - **CDNs and DDoS mitigation networks** (Cloudflare, Akamai, AWS Shield) operate globally distributed scrubbing centers with hundreds of terabits per second of capacity, absorbing and filtering attack floods before they ever reach the origin server.
  - **Rate Limiting:** Caps how many requests a single client can send per minute, returning `429 Too Many Requests` once exceeded.
  - **Challenges:** CAPTCHAs and invisible browser challenges separate real humans from automated scripts.

![Fig. 13 — Anatomy of a DDoS attack](/images/sessions/it-made-easy/s7/fig13_ddos.png)
<span class="image-caption">**Fig. 13** — How a DDoS attack unfolds and how defenses stop it:</span>

- **Attacker (left):** Sends attack instructions to a Command & Control (C&C) server.
- **Botnet:** Thousands of hijacked devices (PCs, IP cameras, home routers) receive the command and simultaneously bombard the target.
- **Legitimate users:** Their genuine requests get crowded out by the flood of bogus traffic.
- **Mitigation layer (right):** An anti-DDoS scrubbing network filters out malicious floods and forwards only clean traffic to the application server.

::: tip 💡 QualiAdept Analogy: "The Medieval Castle"
Picture a company's network as a walled medieval castle.

- **The firewall** is the **castle gatehouse manned by guards**: merchants bringing goods (HTTPS traffic) are allowed into the marketplace, while nobody from outside is permitted anywhere near the royal treasury tower (the database port). The guards follow a strict scroll: if you aren't on the list, you don't get in.
- **The WAF** is the **guard who inspects inside the merchants' baskets**, making sure no dagger is hidden underneath the apples.
- **The VPN** is a **secret underground tunnel** dug from a trusted courier's house straight inside the castle walls. The courier can travel safely beneath a bandit-infested forest (public Wi-Fi) without anyone spotting them or seeing what they carry.
- **A DDoS attack** is an **enormous hired mob** paid to crowd the castle gatehouse and endlessly ask trivial questions. Nobody steals anything or swings a sword, yet real merchants can no longer get through the gate. The defense is building a vast outer courtyard where the crowd can be sorted before ever reaching the main drawbridge.
:::

::: warning 🕵️ The Tester's Eye: Security as Part of Quality
Dedicated *penetration testing* is a specialized career path of its own, yet every QA engineer needs solid security fundamentals:

- **⚠️ Rule #1: Always get explicit written permission.** Scanning ports, attempting authentication bypasses, or firing high-volume traffic against any system **without explicit written authorization** is **illegal** in most jurisdictions (including Romania, the EU, and the US). Security and load tests must only ever target approved environments within clearly agreed boundaries.
- **Testing rate limiting:** In your test environment, try logging in with a wrong password 20 times in a row. The app should temporarily lock the account, slow down responses, or trigger a CAPTCHA, and the API should start returning `429 Too Many Requests`. Allowing unlimited rapid guesses leaves the door wide open to *brute-force* password attacks.
- **Overly talkative error messages:** Returning `"Wrong password for user ana@company.com"` confirms to an attacker that Ana's email account exists. The safe response is generic: `"Invalid email address or password."` Likewise, a `500 Internal Server Error` dumping a raw stack trace onto the page (Session 5) hands attackers a blueprint of your backend frameworks and database libraries.
- **OWASP Top 10:** The non-profit OWASP Foundation regularly publishes the top ten most critical web application security risks (broken access control, injection flaws, security misconfigurations, and more). It is the gold-standard starting point for any tester expanding into security testing.
- **Automated tests and VPNs:** CI runners executing automated test suites need network access to your staging environment. When staging sits behind a corporate VPN or IP allowlist, the CI agent must be provisioned accordingly—a classic reason tests pass on a developer's laptop yet fail in the CI pipeline.
:::

::: info 🧪 Reflection Exercise
On Windows, open **Windows Security** → *Firewall & network protection* → *Advanced settings*, and click *Inbound Rules*. Roughly how many rules do you see? Can you spot rules created automatically by apps installed on your machine (such as Teams, Zoom, or Steam)? Why would a video-conferencing app need permission to accept incoming connections from outside?
:::

---

## Chapter 7: Wireless Transmission — Wi-Fi, 5G, and Optical Fiber 📡

::: info 🧠 Perspective
So far we have talked about addresses, protocols, and packets—the abstract "language" of networking. Yet what *is* a traveling bit in physical reality? Down at Layer 1 of the OSI model, bits become **electromagnetic waves**: electrical voltage pulses in copper wires, radio waves through the air, or flashes of light inside glass fibers. Every transmission medium comes with its own strengths, physical trade-offs, and clever engineering tricks. In this final chapter we come full circle back to physics—just as we began Session 1 with the transistor.
:::

### 7.1 Electromagnetic Waves — The Carriers of Bits

Radio waves, microwaves, visible light, and X-rays are all **electromagnetic waves**. What distinguishes them is simply their **frequency** (how many oscillations per second they make, measured in Hz) and, inversely, their **wavelength**.

- **The fundamental trade-off of wireless transmission:**
  - **Lower frequencies** (hundreds of MHz) have long wavelengths: they **travel far** and **penetrate walls well**, but carry **less data**.
  - **Higher frequencies** (tens of GHz) can carry **massive amounts of data**, but have **short range** and are **easily blocked** by walls, foliage, rain, or even a human hand.
- **Modulation:** Bits are "imprinted" onto a carrier wave by varying its amplitude, frequency, or phase. Modern schemes such as **QAM (Quadrature Amplitude Modulation)** combine amplitude and phase shifts to pack multiple bits into every single wave symbol—Wi-Fi 6 uses 1024-QAM, encoding 10 bits per symbol.
- **Spectrum is a scarce public resource:** Radio frequencies are allocated by national regulators (in Romania, by **ANCOM**) and auctioned off. Mobile carriers pay huge sums for the right to operate in specific frequency bands.

![Fig. 14 — Wireless transmission spectrum](/images/sessions/it-made-easy/s7/fig14_wireless_spectrum.png)
<span class="image-caption">**Fig. 14** — Where Wi-Fi, 4G, 5G, and optical fiber sit on the electromagnetic spectrum:</span>

- **Horizontal axis:** Frequency on a logarithmic scale, from hundreds of MHz up to hundreds of THz.
- **Cellular bands:** 4G/5G low-band (700–900 MHz), 5G mid-band (3.5 GHz), and 5G mmWave (24–40 GHz).
- **Wi-Fi bands:** 2.4 GHz, 5 GHz, and 6 GHz.
- **Optical fiber:** Infrared light around 193 THz (1550 nm wavelength).
- **The trade-off:** Moving left gives wider coverage and better obstacle penetration; moving right gives huge data capacity over shorter distances.

### 7.2 Wi-Fi — The Wireless Local Network

**Wi-Fi** is the commercial brand name for the **IEEE 802.11** family of wireless networking standards, first introduced in 1997.

- **Wi-Fi generations:**
  - **Wi-Fi 4 (802.11n, 2009):** Operates on 2.4 and 5 GHz; up to ~600 Mbps.
  - **Wi-Fi 5 (802.11ac, 2014):** 5 GHz band; multi-gigabit speeds.
  - **Wi-Fi 6 / 6E (802.11ax, 2019 / 2021):** Dramatically better efficiency in crowded environments (airports, stadiums, open-plan offices); 6E opens up the spacious new 6 GHz band.
  - **Wi-Fi 7 (802.11be, 2024):** Combines multiple bands simultaneously (*Multi-Link Operation*) with ultra-wide channels, reaching theoretical speeds above 40 Gbps.
- **Frequency bands in everyday life:**
  - **2.4 GHz:** Reaches further and passes through walls better, but is **heavily congested** (shared with microwave ovens, Bluetooth devices, and every neighbor's router) and offers only 3 non-overlapping channels.
  - **5 GHz and 6 GHz:** Much faster speeds and plenty of clean channels, at the cost of shorter indoor range.
- **A shared medium:** Unlike a dedicated cable, open air is **shared**. Every device connected to your router—plus neighboring routers on the same channel—must take turns transmitting. That explains why Wi-Fi slows down noticeably inside dense apartment buildings.
- **Security:** Modern Wi-Fi networks encrypt wireless traffic using **WPA2** or the newer **WPA3** standard. An open, password-free café Wi-Fi network does not encrypt the air link between your device and the access point—making HTTPS and VPNs (Chapter 6) essential.

![Photo 8 — Hedy Lamarr](/images/sessions/it-made-easy/photos/s7_lamarr.jpg)
<span class="image-caption">**Photo 8** — Actress Hedy Lamarr in a 1940 MGM publicity portrait. In 1942, together with composer George Antheil, she patented a "frequency-hopping" system designed to keep radio-guided torpedoes from being jammed. That foundational concept underpins modern Bluetooth and helped shape early Wi-Fi technology. Source: MGM, Wikimedia Commons, public domain.</span>

### 7.3 Cellular Networks — From 1G to 5G

A mobile network divides geographic areas into **cells**, each served by a **base station** (the sector antennas mounted on towers and building rooftops). As you travel across town, your phone seamlessly hands off from one cell to the next (*handover*) without dropping your call.

- **1G (1980s):** Analog voice calls, zero encryption.
- **2G (1990s, GSM):** Digital voice calls and **SMS text messaging**. In Romania, the first GSM networks launched in 1997.
- **3G (2000s):** Made mobile web browsing practical for the first time.
- **4G / LTE (2010s):** True mobile broadband—powering HD video streaming, video calls, and real-time mobile apps.
- **5G (from 2019):** Built around three core pillars:
  - **Enhanced Mobile Broadband (eMBB):** Multi-gigabit peak speeds under ideal conditions.
  - **Ultra-Reliable Low-Latency Communications (URLLC):** Sub-10 ms latency (targeting ~1 ms over the air) for autonomous vehicles, remote surgery, and factory robotics.
  - **Massive Machine-Type Communications (mMTC):** Supporting up to one million connected devices per square kilometer for Internet of Things (IoT) sensors.
- **The three 5G tiers:** **Low-band** (sub-1 GHz: wide rural coverage, moderate speeds), **mid-band** (around 3.5 GHz: the sweet spot balancing speed and coverage, and the primary 5G band deployed across Europe), and **mmWave** (24–40 GHz: extreme multi-gigabit speeds, but covering only a few hundred meters and easily blocked even by a hand gripping the phone).

![Photo 9 — Cellular antennas](/images/sessions/it-made-easy/photos/s7_cell_antenna.jpg)
<span class="image-caption">**Photo 9** — Cellular base-station antennas mounted on a rooftop. Each rectangular panel covers one directional sector of the cell, working together to serve every mobile phone in the surrounding neighborhood. Source: Mnalis, Wikimedia Commons, CC BY-SA 4.0 license.</span>

### 7.4 Optical Fiber — Data at the Speed of Light

Optical fiber carries data as rapid **pulses of light** down a strand of ultra-pure glass roughly **125 micrometers** thick—barely wider than a human hair.

- **Total internal reflection:** A fiber consists of an inner **core** surrounded by an outer **cladding** made of glass with a slightly lower refractive index. Whenever light strikes the boundary between core and cladding at a shallow angle, 100% of it reflects back inside the core, bouncing forward in a tight zigzag for tens of kilometers without leaking out.
- **Two main types of fiber:**
  - **Multi-mode:** Wider core (50–62.5 µm) allowing light to bounce along multiple paths simultaneously. Inexpensive over short distances (inside office buildings and data centers).
  - **Single-mode:** Microscopic core (~9 µm) guiding light down a single straight path. Built for long-haul links, including transoceanic submarine cables.
- **Why does glass beat copper hands down?**
  - **Immense bandwidth:** Using **WDM (*Wavelength Division Multiplexing*)**, a single strand of glass carries dozens of distinct "colors" (wavelengths) of laser light at the exact same time—each acting as an independent multi-gigabit channel.
  - **Minimal signal loss:** Light travels tens of kilometers before needing amplification, whereas copper Ethernet cables max out around ~100 meters.
  - **Complete immunity to electromagnetic interference:** Glass fibers are completely unaffected by heavy electric motors, lightning strikes, or high-voltage power lines running right next to them.
- **FTTH (Fiber To The Home):** Optical fiber brought all the way into individual apartments. Romania boasts one of Europe's densest FTTH rollouts and consistently ranks among the top countries worldwide for fixed broadband speeds.
- **Nobel recognition:** Physicist **Charles K. Kao** was awarded the **2009 Nobel Prize in Physics** for his pioneering discoveries showing how ultra-pure glass fibers could carry light across vast distances.

![Fig. 15 — Total internal reflection in optical fiber](/images/sessions/it-made-easy/s7/fig15_fiber_tir.png)
<span class="image-caption">**Fig. 15** — How an optical fiber traps light inside:</span>

- **Core (center):** Higher-refractive-index glass down which the light pulses travel.
- **Cladding:** Slightly lower-refractive-index glass surrounding the core.
- **Light ray:** Hits the core–cladding boundary at a shallow angle and reflects completely back into the core thousands of times per meter.
- **Buffer coating:** A protective polymer jacket shielding the delicate glass strand from physical damage.

![Photo 10 — Light in optical fiber](/images/sessions/it-made-easy/photos/s7_fiber.jpg)
<span class="image-caption">**Photo 10** — A green laser beam propagating down an optical fiber in a laboratory demonstration. The light stays trapped inside the curved strand thanks to total internal reflection. Source: AZToshkov, Wikimedia Commons, CC BY-SA 3.0 license.</span>

::: tip 💡 QualiAdept Analogy: "Talking in a Park, Radio Stations, and a Flashlight in a Mirrored Hose"
- **Wi-Fi** is like **chatting with friends in a crowded park**: it works great across a few meters, yet the more groups start talking nearby (your neighbors' routers), the louder and slower you have to speak to be understood. The 2.4 GHz band is a deep bass voice that carries into the next room; the 5 GHz band is a crisp higher voice that carries more detail but stops at the closed door.
- **A cellular network** is like a **chain of local FM radio towers**, each covering one neighborhood. As you drive across town, your car stereo automatically retunes to the strongest local tower without missing a beat of the song.
- **Optical fiber** is like **shining a flashlight down a long hose lined with perfect mirrors**: none of the light escapes, it emerges nearly as bright at the far end, and by shining red, green, and blue flashlights simultaneously, you can send dozens of independent messages down the exact same hose at once.
:::

::: warning 🕵️ The Tester's Eye: A Mobile Network Is Not an Office Network
- **Network handoffs:** What happens to your mobile app when a user walks out their front door and their phone switches from home Wi-Fi onto 4G/5G right in the middle of a file upload or card payment? The phone's IP address changes on the spot, snapping existing TCP connections. A resilient app retries seamlessly; a brittle one throws a cryptic error—or worse, freezes mid-payment.
- **Airplane mode and dead zones:** Test your app in airplane mode, inside an elevator, or underground on the subway. What feedback does the user get? Is text they already typed preserved locally until connectivity returns?
- **Mobile latency and jitter:** Even on 5G, real-world latency in a busy city center fluctuates widely by tens of milliseconds. Always test time-sensitive features (live chat, real-time notifications, live auctions) under realistic mobile jitter.
- **Data usage and battery drain:** On metered mobile plans, every megabyte counts. Serving uncompressed 5 MB photos for tiny 100 × 100 pixel thumbnails is a genuine performance and UX bug—even if the screen "looks fine."
- **Testing tools:** Android Studio and Xcode simulators let you emulate lossy or high-latency cellular links. For true confidence, cloud device farms (Session 4) let you run tests on physical phones connected to live carrier networks across different countries.
:::

::: info 🧪 Reflection Exercise
Install a speed-testing app on your phone (such as Speedtest by Ookla) and run three tests: standing right next to your Wi-Fi router, standing in the farthest room of your home, and outside on mobile data (with Wi-Fi turned off). Record download speed, upload speed, and latency (*ping*) for each run. Which number changes the most? How can you explain your results using the frequency rule from Section 7.1?
:::

---

## Bonus Chapter: Moments When the Internet Broke 🌍

### 1. "LO": The Very First Message in Internet History (ARPANET, 1969)

On **October 29, 1969**, around 10:30 PM, student programmer **Charley Kline**, working in Professor **Leonard Kleinrock**'s lab at UCLA, attempted the first remote login to a computer at the Stanford Research Institute roughly 500 kilometers away. The plan was straightforward: type the command `LOGIN` one letter at a time while his colleague at SRI, Bill Duvall, confirmed each letter over a regular telephone call.

- Kline typed **"L"**. "Did you get the L?" "Yep, got the L!"
- He typed **"O"**. "Did you get the O?" "Yep, got the O!"
- He typed **"G"**... and the SRI computer **crashed**.

Thus, the very first message ever transmitted across the network destined to become the Internet was simply **"LO"**—as in *"Lo and behold!"* Roughly an hour later, after patching the buffer bug, the full `LOGIN` succeeded.

- **The lesson:** Even the very first test in Internet history uncovered a bug! Step-by-step testing, verifying every intermediate state along the way, pinpointed the exact moment the system failed.

### 2. The Army of Security Cameras (Mirai and the Attack on Dyn, 2016)

On **October 21, 2016**, millions of people across North America and Europe suddenly lost access for hours to major services including **Twitter, Netflix, Reddit, GitHub, Spotify**, and **Amazon**.

- **The target:** None of those companies' own web servers had crashed. Instead, attackers struck **Dyn**, the managed DNS provider they all relied on. Without DNS (Chapter 3), browsers could no longer look up the IP addresses for those domain names—even though the websites themselves were up and healthy.
- **The weapon:** A botnet named **Mirai**, built from more than a hundred thousand hijacked **IoT** devices—Internet-connected security cameras, DVRs, and home routers. Mirai infected them simply by scanning the public Internet and logging in using a tiny list of a few dozen **factory-default usernames and passwords** (like `admin/admin` or `root/12345`) that owners had never bothered to change.
- **The scale:** Successive waves of junk DNS traffic peaked above an estimated 1 Tbps.
- **The culprits:** An FBI investigation revealed Mirai had originally been written by three young American college-age scammers trying to knock rival *Minecraft* servers offline. After they leaked the source code online a few weeks earlier, copycat attackers aimed it at Dyn.
- **The lesson:** Ecosystem security is only as strong as its weakest link. A cheap webcam shipped with a hardcoded default password can help take down services used by hundreds of millions. Regulators eventually responded: since 2024, the UK bans selling connected consumer devices with universal default passwords, and the European Union's *Cyber Resilience Act* mandates "secure by default" requirements across digital products.

### 3. The Day Facebook Erased Itself from the Map (2021)

On **October 4, 2021**, **Facebook, Instagram, WhatsApp, and Messenger** went completely dark worldwide for roughly **six hours**, cutting off more than three billion users.

- **The root cause:** During routine maintenance, an engineering command intended to assess global *backbone* capacity accidentally disconnected **every** link connecting Meta's data centers to the wider network. Worse still, an automated safety-audit tool designed to block dangerous commands contained a bug of its own and failed to stop it.
- **The domino effect:** Facebook's authoritative DNS servers had a built-in fail-safe: if they ever lost contact with the internal data centers, they would automatically withdraw their **BGP route announcements** (Chapter 4) so traffic wouldn't pile up at dead endpoints. Every single DNS server dutifully withdrew its routes at once. Instantly, the paths to Facebook's servers **vanished from the Internet's routing map**—the rest of the world no longer knew how to reach them.
- **Why recovery took six hours:** Engineers could no longer remotely log into the routers to fix the mistake because their remote management tools ran over the very network that had just gone down. On-site teams had to physically travel into high-security data centers—where even the electronic badge readers relied on the unreachable internal network!
- **The lesson:** Monitoring, emergency access, and recovery tools must never depend on the very infrastructure they are meant to rescue. And automated safety checks (including automated tests!) need testing too: a "guard" with a bug creates a false sense of security more dangerous than having no guard at all.

![Photo 11 — Tim Berners-Lee](/images/sessions/it-made-easy/photos/s7_berners_lee.jpg)
<span class="image-caption">**Photo 11** — Tim Berners-Lee, inventor of the World Wide Web, speaking in 2016. Built atop the already running Internet, his open Web transformed an academic research network into an everyday utility for the entire planet. Source: Internet Archive, Wikimedia Commons, public domain.</span>

::: tip 💡 QualiAdept Analogy: "The City with a Single Bridge"
Picture a vast metropolis of millions of homes and shops connected to the outside world by dozens of bridges. The Internet was engineered so that whenever one bridge collapses, traffic **automatically detours across another bridge**. Yet all three stories above show how easily everyone can end up unknowingly depending on **a single hidden bridge**: one remote computer crashing on the letter "G," one shared DNS provider, or one company accidentally pulling up all of its own drawbridges at once. A great tester's job is spotting those single points of failure before they collapse in production.
:::

::: warning 🕵️ The Tester's Eye: Lessons from These Incidents
- **Map out external dependencies:** Your application relies on DNS providers, CDNs, payment gateways, and third-party APIs. What happens when one of them stops responding? Does your app degrade gracefully with a clear message, or crash altogether? Deliberately testing failure modes (*resilience testing* / *chaos engineering*) is now standard practice at mature engineering organizations.
- **Test configuration changes, not just application code:** Just like the global CrowdStrike outage we studied in Session 4, Facebook's historic blackout was triggered by a configuration command—not a code deployment.
- **Audit default credentials:** Any software or device shipping with an administrator account should force a password change on first login. It is one of the simplest and highest-impact security test cases you can run.
- **Test step by step with intermediate assertions:** The 1969 `LO` lesson remains timeless: when a long end-to-end integration test fails, assert on each intermediate step in sequence so you immediately see which link in the chain snapped.
:::

::: info 🧪 Reflection Exercise
Think about the apps and websites you use every single day. How many of them likely depend on the same cloud provider or the same identity service (such as "Sign in with Google")? If that single service went down for six hours, what could you still get done—and what would grind to a halt? How would you design a test plan to verify how your application behaves when an external third-party service stops responding?
:::


<InteractiveChallenge id="it-s7-3" />
