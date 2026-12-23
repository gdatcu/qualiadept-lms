# Session 4: The Operating System - Chaos Management

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/it-made-easy/session-4-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
</div>

---

## Chapter 1: What Is an Operating System? — The Mediator Between Humans and Hardware 🧭

::: info 🧠 Perspective
In the first three sessions, we built the "body" of the computer step by step: transistors and the processor (Session 1), the memory hierarchy and buses (Session 2), and bits, logic gates, and the circuits that physically add 1 + 1 (Session 3). We now have an incredibly fast machine, yet a completely "uneducated" one. The processor blindly executes whatever instruction it receives, memory stores whatever bit it is given, and the disk, graphics card, and keyboard wait for commands in an electrical language specific to each of them. Who brings order to this chaos? Who decides which program uses the processor, where a file is written on disk, or what happens when you press a key? The answer is the most important program on any computer: the **Operating System (OS)**.
:::

### 1.1 A World Without an Operating System

In the 1950s, computers did not have an Operating System. Every program was loaded manually by a **human operator** using punched cards or magnetic tapes.

- **One program at a time:** The computer executed a single program from start to finish. Only then did the operator load the next program ("job").
- **Every program controlled the hardware on its own:** The programmer had to write the code that read from tape, sent data to the printer, or managed memory from scratch. The same low-level code was rewritten over and over again in every program.
- **Enormous wasted time:** Computers that cost millions of dollars sat idle while operators changed tapes.

![Photo 1 — Two operators working at an IBM 704 computer at the NACA Langley Research Center in 1957](/images/sessions/it-made-easy/photos/s4_ibm704.jpg)
<span class="image-caption">**Photo 1** — Two operators working at an IBM 704 computer at the NACA Langley Research Center in 1957. Back then, programs were loaded manually, one after another, by human operators. Source: NASA, Wikimedia Commons, public domain.</span>

The first Operating Systems (1950s–1960s) emerged specifically to automate the operator's work: automatically loading programs one after another (**Batch Processing**). In 1969, at Bell Labs, **Ken Thompson** and **Dennis Ritchie** created **UNIX**, a system so well designed that its ideas form the foundation of Linux, macOS, Android, and iOS today.

![Photo 2 — A DEC PDP-11/70 minicomputer from the PDP-11 family on which Ken Thompson and Dennis Ritchie developed UNIX in the 1970s (Living Computer Museum, Seattle)](/images/sessions/it-made-easy/photos/s4_pdp11_70.jpg)
<span class="image-caption">**Photo 2** — A DEC PDP-11/70 minicomputer from the PDP-11 family on which Ken Thompson and Dennis Ritchie developed UNIX in the 1970s (Living Computer Museum, Seattle). Source: Joe Mabel, Wikimedia Commons, CC BY-SA 3.0 license.</span>

### 1.2 The Three Roles of the Operating System

Every modern Operating System — whether running on a laptop, a phone, or a cloud server — fulfills three fundamental roles:

- **1. The Mediator (Hardware Abstraction):** Hides the complexity of the hardware behind simple concepts. A programmer does not need to know which magnetic sector or which NAND Flash cell holds the data. They simply say: "save the file `report.pdf`." The OS takes care of the rest.
- **2. The Referee (Resource Management):** Hundreds of programs run simultaneously on your computer, yet there is a limited number of CPU cores, RAM capacity, and disk space. The OS decides **who** gets **what** resource, **when**, and **for how long**.
- **3. The Guard (Protection and Security):** Prevents one program from reading another program's memory, prevents a regular user from deleting system files, and isolates a faulty program so that its crash does not bring down the entire computer.

### 1.3 Components of an Operating System

When we say "Windows" or "Linux," we are actually referring to a collection of components organized in layers:

- **The Kernel:** The heart of the system. It runs with full privileges over the hardware and manages processes, memory, files, and devices. We will study it in detail in Chapter 2.
- **Drivers:** Code modules that "translate" general kernel commands into commands specific to a particular device (a specific graphics card, a specific printer). We will study them in Chapter 6.
- **System Libraries and APIs:** Pre-written sets of functions made available to programmers (e.g., the Win32 API on Windows, the `libc` library on Linux).
- **The User Interface (Shell):** Can be text-based (**CLI** — Command Line Interface: Command Prompt, PowerShell, Bash) or graphical (**GUI** — Graphical User Interface: windows, icons, menus).
- **System Utilities:** Programs such as Task Manager, Explorer, Settings, or Terminal.

![Fig. 1 — The layers of a computing system, from hardware to user](/images/sessions/it-made-easy/s4/fig01_straturi_so.png)
<span class="image-caption">**Fig. 1** — The layers of a computing system, from hardware to user:</span>

- **Hardware (base):** CPU, RAM, disk, graphics card, peripherals — everything we studied in Module 1.
- **Kernel + Drivers:** The only layer that "speaks" directly to the hardware.
- **System Libraries and APIs:** The "menu" of services offered to programs.
- **Applications:** Browser, Word, games, IDEs, testing frameworks.
- **The User (top):** Interacts with applications and with the graphical or text interface without ever seeing the layers underneath.

### 1.4 Major Operating System Families

- **Windows (Microsoft):** Dominant on personal and office computers. Built on the **Windows NT** kernel.
- **The UNIX and Linux Family:** **Linux** (created in 1991 by Linus Torvalds) runs on the vast majority of Internet servers, supercomputers, and cloud environments, including CI/CD agents and Docker containers.

![Photo 3 — Linus Torvalds, creator of the Linux kernel (1991) and Git (2005), at LinuxCon Europe 2014, Düsseldorf](/images/sessions/it-made-easy/photos/s4_torvalds.jpg)
<span class="image-caption">**Photo 3** — Linus Torvalds, creator of the Linux kernel (1991) and Git (2005), at LinuxCon Europe 2014, Düsseldorf. Source: Krd, Wikimedia Commons, CC BY-SA 4.0 license.</span>

- **macOS and iOS (Apple):** Built on a UNIX-derived kernel called **XNU**.
- **Android (Google):** Built on the Linux kernel, it is the most widespread Operating System in the world by number of devices.
- **RTOS (Real-Time Operating Systems):** Specialized Operating Systems that guarantee a strict response time (in microseconds): in cars (ABS, airbags), aircraft, medical devices, or industrial robots.

::: tip 💡 QualiAdept Analogy: "The Front Desk of a Luxury Hotel"
Imagine a huge hotel. Guests (applications) have all kinds of requests: a room, room service, an airport car, laundry. Yet guests **never walk into** the kitchen, the boiler room, or the accounting office. They speak to the **front desk** (the Operating System).

- The front desk **translates** the request ("I'd like a coffee") into precise instructions for the back-of-house staff (Abstraction).
- The front desk **allocates** rooms, restaurant tables, and cars so that two guests are never assigned to the same room (Resource Management).
- The front desk **never hands** the key to room 204 to the guest staying in room 305 (Protection).

Without the front desk, every guest would barge into the kitchen to cook for themselves, and the hotel would quickly descend into chaos.
:::

::: warning 🕵️ The Tester's Eye: "It Works on Windows, It Fails on Linux!"
The Operating System is not an invisible detail for a tester. It is an essential test variable. Many of the most frustrating bugs appear only on a specific OS:

- **Path separator:** Windows uses `\` (`C:\project\data\test.json`), while Linux and macOS use `/` (`/home/ana/project/data/test.json`). An automated test with a hardcoded `\` path will work on your Windows laptop, but fail on a Linux CI agent.
- **Case sensitivity:** On Windows, `Logo.png` and `logo.png` are the same file. On Linux, they are two different files. An image that loads perfectly locally may be completely missing on the production server.
- **Line endings:** Windows ends every line of text with two invisible characters (`CRLF`), while Linux uses just one (`LF`). Text file comparisons and Bash scripts can fail because of this.
- **Compatibility matrix:** A professional test plan specifies the exact Operating Systems and versions under test (e.g., Windows 11, macOS 15, Ubuntu 24.04, Android 15, iOS 18).
:::

::: info 🧪 Reflection Exercise
Open **Task Manager** on Windows (`Ctrl + Shift + Esc`) or **Activity Monitor** on macOS. How many processes are running right now on your computer? How many of them did you consciously start yourself? Who do you think started the rest, and what role might they play?
:::

---

## Chapter 2: The Kernel — The Invisible Heart (User Space vs. Kernel Space) ❤️

::: info 🧠 Perspective
In Session 2, we saw that when a computer powers on, the BIOS or UEFI wakes up the hardware and searches the disk for a startup program (**Bootloader**). The Bootloader has a single mission: to load the **Kernel** into memory. From that moment until the computer shuts down, the kernel takes total control. It is the first program to start, the last one to stop, and the only one with unrestricted access to the hardware. Without you ever seeing it, it decides every microsecond of your computer's life.
:::

### 2.1 What Does the Kernel Do?

The kernel is the core of the Operating System and has four main responsibilities (which we will explore in detail in the upcoming chapters):

- **Process management:** Creates, schedules, and terminates programs (Chapter 3).
- **Memory management:** Decides which region of RAM belongs to each program (Chapter 4).
- **File system:** Organizes data on disk (Chapter 5).
- **Device communication:** Through drivers and interrupts (Chapter 6).

### 2.2 Protection Rings — User Space vs. Kernel Space

If every program had direct access to the hardware, a single buggy (or malicious) program could wipe the disk, read passwords from another program's memory, or lock up the processor. To prevent this, modern processors implement multiple **privilege levels** right at the hardware level (in silicon!), called **Protection Rings**.

- **Ring 0 — Kernel Mode (Kernel Space):** The maximum privilege level. Code running here can execute **any** processor instruction and access **any** memory address. This is where the kernel and most drivers run.
- **Ring 3 — User Mode (User Space):** The minimum privilege level. This is where **all applications** run: the browser, Word, your IDE, games, your automated tests. Code here **cannot** directly access hardware or the memory of other programs.
- **Rings 1 and 2:** Exist in the x86 architecture, but are rarely used by modern Operating Systems.

If an application in Ring 3 attempts to execute a privileged instruction, **the processor itself** blocks the operation and notifies the kernel, which typically terminates the application.

![Fig. 2 — Processor Protection Rings](/images/sessions/it-made-easy/s4/fig02_inele_protectie.png)
<span class="image-caption">**Fig. 2** — Processor Protection Rings:</span>

- **Center (Ring 0):** The kernel, with full access to hardware.
- **Intermediate rings (Rings 1 and 2):** Reserved, rarely used.
- **Outer ring (Ring 3):** User applications, with restricted access.
- **The rule:** The closer you get to the center, the more power you have — and the more severe the consequences of a mistake.

### 2.3 System Calls — The Gateway Between the Two Worlds

If applications cannot touch the hardware, how does a browser still manage to save a file or send data over the Internet? The answer: **it asks the kernel for permission**, through a controlled mechanism called a **System Call (Syscall)**.

Let's trace what happens when a Python program writes text to a file:

```python
with open("report.txt", "w") as f:
    f.write("Test PASSED")
```

1. **User Space:** The Python interpreter calls functions from the system library (e.g., `libc` on Linux).
2. **Crossing the boundary:** The library places the desired **system call number** (e.g., `openat`, then `write`) into a processor register and executes a special instruction (`syscall` on x86-64).
3. **Switching to Ring 0:** The processor automatically switches into Kernel Mode and jumps to a predefined fixed address inside the kernel.
4. **Kernel Space:** The kernel verifies whether the program has permission to write to that file, then forwards the command to the file system and the disk driver.
5. **Returning:** The kernel places the result (success or an error code) into a register and switches the processor back to User Mode, returning execution to the Python program.

An ordinary program makes thousands of system calls per second: opening files, allocating memory, sending network packets, reading the current time.

![Fig. 3 — The journey of a system call, from the application to the hardware and back](/images/sessions/it-made-easy/s4/fig03_system_call.png)
<span class="image-caption">**Fig. 3** — The journey of a system call, from the application to the hardware and back:</span>

- **Application (User Space):** Calls a high-level function (`f.write()`).
- **System library:** Prepares the system call (`write`).
- **User/Kernel boundary:** The `syscall` instruction switches the processor from Ring 3 to Ring 0.
- **The Kernel:** Verifies permissions and routes the request to the appropriate subsystem.
- **Driver and Hardware:** Physically execute the operation on disk.
- **Return path:** The result travels the reverse route all the way back to the application.

### 2.4 Types of Kernels

Engineers have debated for decades how "big" the kernel should be:

- **Monolithic Kernel (e.g., Linux):** Almost all services (processes, memory, files, drivers, networking) run together in Kernel Space. **Advantage:** very high speed, because components communicate directly. **Disadvantage:** a bug in a driver can crash the entire system.
- **Microkernel (e.g., QNX, MINIX):** Only the bare essentials remain in Kernel Space (process scheduling, memory, inter-process communication). Drivers and the file system run as separate programs in User Space. **Advantage:** stability and security, because a faulty driver can be restarted without bringing down the system. **Disadvantage:** communication between components is slower. QNX is used, for instance, in automotive infotainment and dashboard systems.
- **Hybrid Kernel (e.g., Windows NT, macOS's XNU):** A compromise between the two models.

::: tip 💡 QualiAdept Analogy: "The Bank Teller Window and the Vault"
Think of a bank. Customers (applications) stand in the public lobby (**User Space**). The money is kept in the vault (**the hardware**), and only authorized employees (**the kernel**, in **Kernel Space**) have access to the vault.

A customer cannot walk into the vault to take their own money. Instead, they fill out a form and step up to the **teller window** (**System Call**). The teller checks their ID and account balance (permissions), enters the vault, retrieves the cash, and hands it to the customer through the window. If the customer tries to jump over the counter, the alarm (the processor) goes off immediately and security (the kernel) escorts them out of the bank.
:::

::: warning 🕵️ The Tester's Eye: Application Crash vs. System Crash
The boundary between User Space and Kernel Space explains why some errors are "minor" while others are catastrophic:

- **Crash in User Space:** The application closes abruptly ("Application is not responding"), while the rest of the computer continues working normally. The kernel isolated the problem and reclaimed the application's resources. For the tester: collect the application **logs** and any **crash dump**.
- **Crash in Kernel Space:** If a driver or the kernel itself makes a mistake, there is nobody left to "clean up." The result is the infamous **BSOD (Blue Screen of Death)** on Windows or **Kernel Panic** on Linux and macOS. The entire system halts.
- **Testing permissions:** Many bugs appear only when the application runs under a non-administrator user account. An application that works only when launched via "Run as administrator" almost certainly has a design flaw. Always test with a standard user account as well, and ensure that errors like `Access Denied` (Windows) or `Permission denied` / `EACCES` (Linux) are handled gracefully with a clear message to the user.
:::

::: info 🧪 Reflection Exercise
Think back to the last time an application froze on you. Did only the application close, or did you have to restart the entire computer? Based on what you learned in this chapter, in which "ring" do you think the error occurred in each of the two situations?
:::

---


<InteractiveChallenge id="it-s4-1" />

## Chapter 3: Process Management — How the OS Shares CPU Time (Scheduling & Context Switching) ⏱️

::: info 🧠 Perspective
In Session 1, we learned that a single CPU core executes **only one** instruction from a single thread of execution at any given instant. And yet, right now on your computer, your browser, music player, antivirus, email client, and several hundred system processes are all running "simultaneously." How is that possible with only 4, 8, or 16 cores? The secret is an illusion seamlessly orchestrated by the Operating System: **time-sharing multitasking**.
:::

### 3.1 Program, Process, and Thread

Three terms that are often confused, yet carry very different meanings:

- **Program:** A static file on disk (e.g., `chrome.exe`). It is merely a "sleeping" list of instructions.
- **Process:** A program **in execution**. When you launch a program, the OS creates a process that receives a unique identifier (**PID** — Process ID), its own memory space, open files, and its own register state. The same program can run across multiple processes simultaneously (Chrome creates a separate process for many of its tabs).
- **Thread (Thread of Execution):** A "line of work" inside a process. A process can contain multiple threads that **share the same memory** while executing different parts of the code (e.g., one thread downloads a file while another updates the UI).

For every process, the kernel maintains an "identity card" called the **PCB (Process Control Block)**, which stores the PID, process state, saved register values, priority, and memory map.

### 3.2 The Lifecycle of a Process

Throughout its lifetime, a process transitions through several **states**:

- **New:** The process is being created.
- **Ready:** The process is ready to run and waiting in a "queue" to be assigned a CPU core.
- **Running:** The process's instructions are actively being executed by a core.
- **Waiting / Blocked:** The process is waiting for an external event: a file from disk, a packet from the network, a keystroke. During this time, it consumes **zero** CPU time.
- **Terminated:** The process has finished executing, and the OS reclaims its resources.

![Fig. 4 — Process state diagram](/images/sessions/it-made-easy/s4/fig04_stari_proces.png)
<span class="image-caption">**Fig. 4** — Process state diagram:</span>

- **New → Ready:** The process has been created and enters the ready queue.
- **Ready → Running:** The Scheduler assigns it a CPU core.
- **Running → Ready:** Its time slice expired (preemption).
- **Running → Waiting:** The process requested a slow operation (I/O).
- **Waiting → Ready:** The operation completed; the process returns to the ready queue.
- **Running → Terminated:** The process has finished.

### 3.3 The Scheduler — Conductor of Time

**The Scheduler** is the kernel component that decides, hundreds or thousands of times per second, **which process runs on which core**.

- **Time Slice (Quantum):** Each process receives a brief interval of CPU time, on the order of **milliseconds**. When the time slice expires, a hardware timer generates an interrupt, and the kernel takes the CPU away from the current process (**preemption**) and hands it to another.
- **The illusion of simultaneity:** Because these switches happen hundreds of times per second, the human eye and ear perceive execution as continuous.

Key scheduling algorithms:

- **FCFS (First Come, First Served):** Simple, but a long process blocks all shorter processes behind it (the "convoy effect").
- **SJF (Shortest Job First):** The shortest processes are served first. Efficient, but it is hard to know in advance how long a process will take.
- **Round Robin:** Each process takes turns receiving the same time slice in a circular loop. Fair and predictable.
- **Priority Scheduling:** Important processes (e.g., graphical UI, audio) receive higher priority over background tasks (e.g., file indexing).
- **In practice:** Modern systems combine these ideas. For many years, Linux used the **CFS (Completely Fair Scheduler)**, replaced in 2023 by **EEVDF**, while Windows uses a 32-level priority system.

![Fig. 5 — Comparison between FCFS and Round Robin scheduling for three processes (A = 8 ms, B = 2 ms, C = 4 ms)](/images/sessions/it-made-easy/s4/fig05_fcfs_vs_round_robin.png)
<span class="image-caption">**Fig. 5** — Comparison between FCFS and Round Robin scheduling for three processes (A = 8 ms, B = 2 ms, C = 4 ms):</span>

- **FCFS (top):** A runs for 8 ms uninterrupted, followed by B, then C. Process B, even though it only needs 2 ms, waits 8 ms before even starting.
- **Round Robin with a 2 ms time slice (bottom):** A, B, and C alternate every 2 ms. B finishes after just 4 ms, making the system feel far more "responsive."
- **Takeaway:** Round Robin does not make the processor faster, but it shares time much more fairly.

### 3.4 Context Switching

What happens at the exact moment when the scheduler takes the processor away from Process A and hands it to Process B? That transition is called a **Context Switch**:

1. **The interrupt:** The hardware timer announces that Process A's time slice has expired.
2. **Saving A's context:** The kernel copies the values of all CPU registers (including the **Program Counter**, which points to the next instruction) into Process A's PCB.
3. **Selecting the next process:** The scheduler picks Process B from the Ready queue.
4. **Restoring B's context:** The kernel loads the values previously saved in B's PCB back into the CPU registers and switches the memory map.
5. **Resuming:** Process B continues from the exact instruction where it was paused, completely unaware that it was ever interrupted.

- **The cost:** A context switch typically takes a few **microseconds**. That sounds tiny, yet the processor does no useful work during that interval. On top of that, Cache memory (Session 2) still holds data from the previous process, so the new process starts "cold." Too many context switches noticeably slow down a system.

![Fig. 6 — Timeline of a context switch between Process A and Process B](/images/sessions/it-made-easy/s4/fig06_context_switch.png)
<span class="image-caption">**Fig. 6** — Timeline of a context switch between Process A and Process B:</span>

- **Process A runs** (User Mode).
- **Timer interrupt:** Switch to Kernel Mode.
- **Save:** A's registers are written to PCB A.
- **Restore:** B's registers are read from PCB B.
- **Process B runs** (User Mode).
- **Shaded area:** CPU time "lost" to administrative overhead.

::: tip 💡 QualiAdept Analogy: "The Chess Grandmaster Playing Simultaneous Matches"
Imagine a chess grandmaster playing **simultaneously** against 30 opponents seated in a circle. They stop at each board for just a few seconds, make a move, and step to the next board. Every opponent feels as if they are playing a continuous match against the grandmaster, even though the grandmaster stands at their board for only a fraction of the time.

- **The grandmaster** is the CPU core.
- **Each board** is a process.
- **The arrangement of pieces on the board** is the **context**. Whenever the grandmaster returns to a board, they must "reload" that position into their mind (Context Switch).
- **The order** in which they visit the tables is decided by the **Scheduler**. And an opponent taking a long time to think through their move (Waiting) is simply skipped until they are ready.
:::

::: warning 🕵️ The Tester's Eye: Concurrency, Race Conditions, and Flaky Tests
The fact that the OS can interrupt any thread at any moment has direct consequences for testing:

- **Race Condition:** Occurs when two threads modify the same data simultaneously, and the outcome depends on the (unpredictable) order in which the scheduler executes them. Classic example: two customers purchase the **very last item in stock at the same time**, and the application confirms the order for both of them. The bug appears rarely, is hard to reproduce, and seemingly "vanishes" when you try to debug it.
- **Deadlock:** Thread 1 waits for a resource held by Thread 2, while Thread 2 waits for a resource held by Thread 1. Both wait forever, and the application "freezes."
- **Why tests become "flaky" on CI:** A CI agent usually has fewer cores and runs multiple jobs concurrently. Your test gets less CPU time than on your laptop. A test using fixed pauses (`sleep(2000)`) assumes the application will be ready in 2 seconds; on a heavily loaded machine, it won't be. That is why modern frameworks like **Playwright** use **smart waits (auto-waiting)** that check the application's actual state rather than sleeping for a fixed duration.
- **Testing concurrency:** For critical features (inventory, payments, bookings), a smart tester deliberately simulates **simultaneous** requests (e.g., 50 parallel requests with JMeter or k6 targeting the same resource) and verifies data integrity.
:::

::: info 🧪 Reflection Exercise
Open Task Manager, go to the *Details* tab, and look for the **PID** column. Launch Notepad twice. How many `notepad.exe` processes do you see, and what PIDs do they have? Then think: if two Notepad windows modified the exact same file at the same time, who do you think "wins," and what would happen to the other window's changes?
:::

---

## Chapter 4: Memory Management — Allocation, Protection, and Garbage Collection 🧠

::: info 🧠 Perspective
In Session 2, we saw how RAM is built and how Virtual Memory and Paging let us "extend" RAM onto disk. Now let's look at the same story from the Operating System's perspective. On a computer with 16 GB of RAM, hundreds of processes run simultaneously — each one convinced it has a massive, contiguous block of memory all to itself. How does the OS manage to share a single pool of physical memory across all these processes without them stepping on each other's toes? And who cleans up after them?
:::

![Photo 4 — A DDR4 RAM memory module](/images/sessions/it-made-easy/photos/s4_ram_ddr4.jpg)
<span class="image-caption">**Photo 4** — A DDR4 RAM memory module. The Operating System divides the capacity of these chips into 4 KB pages and distributes them among processes. Source: ElooKoN, Wikimedia Commons, CC BY-SA 4.0 license.</span>

### 4.1 Virtual Address Space — Every Process Gets "Its Own World"

The Operating System does not give processes direct access to physical addresses in RAM. Instead, each process receives its own **Virtual Address Space**:

- **The illusion of private memory:** Every process "sees" memory starting at address 0 and stretching across a vast space (hundreds of terabytes on a 64-bit system). Two different processes can use **the exact same virtual address** (e.g., `0x7FF6A000`) without colliding, because it maps to **different** locations in physical RAM.
- **Pages:** Memory is divided into fixed-size blocks called **pages** (typically 4 KB).
- **Page Table:** For every process, the kernel maintains a table stating: "virtual page #5 of this process resides in physical frame #812 in RAM."
- **MMU (Memory Management Unit):** A hardware component inside the processor that performs this translation automatically for **every single** memory access in just a few nanoseconds. To stay fast, the MMU caches recent translations in a special buffer called the **TLB** (Translation Lookaside Buffer).

![Fig. 7 — Virtual memory: two processes, one physical memory](/images/sessions/it-made-easy/s4/fig07_memorie_virtuala.png)
<span class="image-caption">**Fig. 7** — Virtual memory: two processes, one physical memory:</span>

- **Process A and Process B (left and right):** Each has its own virtual address space with its own pages.
- **Page tables:** Translate each virtual page into a physical frame in RAM.
- **Physical RAM (center):** Pages from both processes are intermingled in RAM, yet each process sees its own memory laid out neatly.
- **Shared page:** A common system library can be loaded once into RAM and "mapped" into both processes, saving memory.
- **Page on disk:** A rarely used page can be temporarily moved out to the swap file (pagefile).

### 4.2 Memory Protection — Fences Between Processes

Thanks to page tables, a process **cannot even "address"** another process's memory: its virtual addresses only map to its own pages.

- **Page permissions:** Every page carries permissions: Read, Write, and Execute. Program code is marked "read and execute only," while data is marked "read and write, no execute." This prevents an attacker from injecting malicious code into a data region and executing it.
- **Illegal access:** If a process tries to access an address that does not belong to it or write to a read-only page, the MMU blocks the operation and alerts the kernel. The kernel terminates the process with a **Segmentation Fault** (Linux / macOS) or **Access Violation** (Windows, error code `0xC0000005`).

### 4.3 Memory Allocation — From the OS to the Application

Memory allocation happens at two levels:

- **The OS level:** The kernel hands out whole pages of memory to the process via system calls (e.g., `mmap` on Linux, `VirtualAlloc` on Windows).
- **The application level:** Inside those pages, the programming language's allocator (e.g., `malloc` in C, or the Java or .NET runtime) carves memory into smaller chunks for individual objects or variables. In Session 5, we will examine in detail what this memory looks like (Stack and Heap).
- **Fragmentation:** After many allocations and deallocations, free memory becomes scattered in tiny "holes." You might have 100 MB free in total, yet be unable to allocate a single contiguous 10 MB block.
- **When memory runs short:** The OS moves rarely used pages onto disk (**swap**). If processes continuously demand more memory than physically exists, the OS ends up endlessly shuffling pages back and forth between RAM and disk. This phenomenon is called **Thrashing**: disk utilization hits 100%, and the computer becomes nearly unusable. In extreme cases on Linux, the **OOM Killer** (Out-Of-Memory Killer) steps in, selects the process consuming the most memory, and forcibly terminates it.

### 4.4 Garbage Collection — Automated Cleanup

All allocated memory must eventually be freed. Otherwise, the program consumes more and more memory until none is left. There are two philosophies:

- **Manual deallocation (C, C++):** The programmer must explicitly free every block of memory (`free`, `delete`). It is fast and predictable, but remarkably easy to get wrong. Forget to free memory: **Memory Leak**. Free it twice or use memory after freeing it: **memory corruption** and severe security vulnerabilities.
- **Automatic deallocation via a Garbage Collector (Java, C#, Python, JavaScript, Go):** A runtime mechanism automatically identifies memory that is no longer in use and reclaims it.

How does the Garbage Collector (GC) know what is safe to delete? There are two main techniques:

- **Reference Counting:** Every object keeps track of how many variables "point" to it. When that count drops to 0, the object is deleted immediately. Python uses this technique. Its weakness: two objects pointing to each other (a **circular reference**) never drop to 0.
- **Mark and Sweep:**
  1. **Mark phase:** The GC starts from the **roots** (active variables on the stack, global variables) and follows every reference, marking each reachable object.
  2. **Sweep phase:** All **unmarked** objects are treated as "garbage," and their memory is freed.
- **Generational collection:** Empirical studies show that **most objects "die young"** (they are created, used for a few milliseconds, and abandoned). Consequently, modern GCs (e.g., JVM, .NET) divide memory into a **Young Generation**, cleaned frequently and very quickly, and an **Old Generation**, cleaned infrequently, where objects that have "survived" multiple cleanup cycles are promoted.
- **"Stop-the-World" pauses:** During certain phases, the GC must briefly "freeze" all application threads so it can work safely. Modern GCs (G1, ZGC, Shenandoah in Java) shrink these pauses down to a few milliseconds or even sub-millisecond durations, though they do not eliminate them completely.

![Fig. 8 — Garbage Collection via Mark and Sweep](/images/sessions/it-made-easy/s4/fig08_mark_and_sweep.png)
<span class="image-caption">**Fig. 8** — Garbage Collection via Mark and Sweep:</span>

- **Roots (left):** The program's active variables.
- **Reachable objects (green):** Can be reached starting from the roots by following the arrows. They are marked and kept.
- **Unreachable objects (gray):** Can no longer be reached from any root — including the pair with a circular reference. They are freed during the Sweep phase.

::: tip 💡 QualiAdept Analogy: "The Hotel with Virtual Room Numbers and the Housekeeper"
Let's return to our hotel from Chapter 1. Every tour group (process) receives a brochure listing rooms numbered "Room 1, Room 2, Room 3." Only the front desk (the kernel) knows that Group A's "Room 1" is actually physical room 418, while Group B's "Room 1" is physical room 107 (**Page Table**). No tourist can wander into another group's room because they have no way of even addressing it (**Protection**).

Meanwhile, the **housekeeper** (the Garbage Collector) periodically walks down the hallway checking which rooms still have a registered guest (**Mark**). Rooms whose guests have checked out for good are cleaned and made available again (**Sweep**). Occasionally, the housekeeper asks everyone in the hallway to stand still for a brief moment so they can take an accurate inventory (**Stop-the-World**).
:::

::: warning 🕵️ The Tester's Eye: Memory as a Testable Resource
- **Monitoring memory during tests:** In Chrome DevTools (*Memory* or *Performance* tab), Task Manager, or tools like VisualVM, watch how application memory behaves across a repeated scenario (e.g., opening and closing the same modal 100 times). Memory usage should return to a stable baseline.
- **Exit code 137 in containers and on CI:** If a CI job or Docker container abruptly stops with **exit code 137**, it usually means the process was forcibly terminated by the OOM Killer for exceeding its memory limit. That is not a product bug — it is an undersized test environment.
- **Parallel tests and memory:** Every browser instance launched by Playwright or Selenium consumes hundreds of MB of RAM. If you run 16 parallel workers on an agent with 8 GB of RAM, tests will fail randomly due to memory exhaustion. Worker count must be tuned to match the machine's resources.
- **GC pauses in performance testing:** Isolated latency spikes occurring at regular intervals can be caused by Garbage Collector pauses. A thorough performance report includes GC logs as well.
:::

::: info 🧪 Reflection Exercise
Open Task Manager and go to the *Performance* tab → *Memory*. Note how much memory is currently "In use." Next, open 20 tabs in your browser and watch the graph climb. Close those tabs. Did memory immediately drop back to its initial value? What do you think happened to it?
:::

---

## Chapter 5: The File System (NTFS, ext4, APFS) — Organizing Bits on Disk 📁

::: info 🧠 Perspective
In Session 2, we learned that an HDD stores bits on magnetic platters while an SSD stores them in NAND Flash cells. To the disk itself, however, all data is just one huge, anonymous sequence of numbered **blocks**: block 0, block 1, ..., block 500,000,000. The disk has no concept of a "file," a "folder," or a "vacation photo." Who transforms this ocean of raw blocks into an orderly structure with names, folders, creation dates, and permissions? **The File System**.
:::

![Photo 5 — Inside a laptop hard disk drive: the magnetic platter where the file system organizes data blocks, and the actuator arm with the read/write head](/images/sessions/it-made-easy/photos/s4_hdd.jpg)
<span class="image-caption">**Photo 5** — Inside a laptop hard disk drive: the magnetic platter where the file system organizes data blocks, and the actuator arm with the read/write head. Source: Evan-Amos, Wikimedia Commons, CC BY-SA 3.0 license.</span>

### 5.1 What Is a File, Really?

To the Operating System, a file consists of two parts:

- **Data (Content):** The actual bits of the file (text, image pixels, program code), spread across one or more blocks on disk.
- **Metadata (Data about data):** The file's name, size, creation and last-modified timestamps, owner, permissions, and — most importantly — **the list of blocks** on disk where its content resides.

### 5.2 How Does the File System Keep Track of Everything?

Every file system maintains its own "catalog" for storing metadata:

- **The Inode (ext4, Linux/UNIX systems):** Every file has a data structure called an **inode**, identified by a unique number. The inode holds all metadata plus pointers to the data blocks. Surprisingly, **the file's name is not stored inside the inode**: it is stored in the parent directory, which is simply a list of "name → inode number" pairs.
- **MFT — Master File Table (NTFS, Windows):** A central table in which every file and folder has at least one record. Very small files (under roughly 700 bytes) can even be stored directly inside their MFT record without needing a separate data block.
- **The directory tree:** Folders form a hierarchical structure starting from a root: `C:\` on Windows or `/` on Linux and macOS.
- **Paths:**
  - **Absolute path:** starts from the root: `C:\Users\Ana\Documents\report.pdf` or `/home/ana/documents/report.pdf`.
  - **Relative path:** starts from the current working directory: `./data/test.json` or `../config/app.yml` (`..` means "parent directory").

![Fig. 9 — How the File System locates the content of a file (ext4 example)](/images/sessions/it-made-easy/s4/fig09_sistem_fisiere.png)
<span class="image-caption">**Fig. 9** — How the File System locates the content of a file (ext4 example):</span>

- **Directory tree (left):** The path `/home/ana/raport.txt` is traversed folder by folder.
- **Directory entry:** The `ana` folder contains the pair "raport.txt → inode 4127."
- **Inode 4127 (center):** Holds the metadata (size, owner, permissions, timestamps) and pointers to the blocks.
- **Data blocks (right):** The file's actual content, stored in blocks 880, 881, and 2045. Blocks do not have to be contiguous (fragmentation).

### 5.3 Deleting Doesn't Actually Erase

When you delete a file (and empty the Recycle Bin / Trash), the Operating System **does not overwrite** its content. Instead, it merely:

1. Removes the entry from the parent directory.
2. Marks the inode or MFT record as free.
3. Marks the data blocks as "available" for future files.

The file's bits physically remain on disk until overwritten by new data. That is why data-recovery tools can bring "permanently" deleted files back to life. On SSDs, the picture is different: the **TRIM** command informs the SSD that those blocks are no longer in use, allowing the controller to physically erase them fairly quickly — making recovery far harder.

### 5.4 Journaling — Protection Against Power Outages

Saving a file involves multiple steps: writing the data, updating the inode, updating the folder entry, and updating the free-block map. What happens if the power goes out right in the middle of those steps? The file system can be left in an **inconsistent** (corrupted) state.

- **The Journal:** Modern file systems (NTFS, ext4) first write a note into a dedicated area of the disk called the **journal**, describing the operations they are about to perform ("About to allocate block 2045 to raport.txt..."). Only then do they carry out the actual changes, finally marking the journal entry as complete.
- **Upon reboot after a power loss:** The OS reads the journal. Incomplete operations are either replayed or rolled back cleanly. As a result, the file system returns to a consistent state within seconds rather than requiring a full disk scan that would take hours.
- **Copy-on-Write (APFS, Btrfs, ZFS):** An even more modern approach. Modified data **never overwrites** old data in place: instead, it is written to a brand-new location, and only at the very end is the "pointer" atomically updated to reference the new version. Bonus: this technique enables instant **snapshots** (point-in-time photographs of the entire file system), used for example by Time Machine on macOS.

### 5.5 Comparison of Popular File Systems

| File System | Used By | Max File Size | Key Features |
|---|---|---|---|
| **FAT32** | Older USB flash drives, memory cards | **4 GB** | Compatible with almost every device; no journaling, no permissions |
| **exFAT** | Modern USB flash drives and SD cards | Practically unlimited | Windows/macOS compatible; no journaling |
| **NTFS** | Windows | Practically unlimited (16 TB in standard configuration) | Journaling, granular permissions (ACLs), encryption, compression |
| **ext4** | Linux, Android | 16 TB | Journaling, inodes, rock-solid stability, the standard on Linux servers |
| **APFS** | macOS, iOS | Practically unlimited | Copy-on-Write, snapshots, native encryption, SSD-optimized |

::: tip 💡 QualiAdept Analogy: "The Library with Index Cards"
Imagine a gigantic library where books are not shelved in alphabetical order, but wherever open shelf space happens to be available. Chapter 1 of a book might sit on shelf 12, while Chapter 2 sits on shelf 340.

- **The shelves** are the blocks on disk.
- **Each book's index card** (the inode / MFT record) lists its title, author, acquisition date, and — crucially — **which shelves** hold each chapter.
- **The catalog drawers**, organized into sections (Fiction → Classics → ...), are the folders.
- **The librarian's logbook** (the journal) records every planned move **before** carrying it out, so if the librarian is interrupted mid-task, they know right where to pick up.
- When a book is "deleted," the librarian simply **tears up its index card**. The physical book stays on the shelf until its spot is needed for a new book.
:::

::: warning 🕵️ The Tester's Eye: Bugs Hidden in File Names and Paths
**Upload**, **download**, **import**, and **export** features are fertile ground for file-system bugs:

- **Forbidden characters:** Windows forbids the characters `\ / : * ? " < > |` in file names. What happens if your web application generates a report named `Report 26/11/2026.pdf` and the user tries to save it on Windows?
- **Path length:** Historically, Windows limits paths to **260 characters** (`MAX_PATH`). Projects with deeply nested folders (e.g., `node_modules`) can trigger bizarre copy or delete errors.
- **The 4 GB limit on FAT32:** A user tries to copy a 5 GB video export onto a FAT32-formatted USB drive and gets a "File is too large" error — even though the drive has 64 GB of free space.
- **Unicode and diacritics:** Test uploading files named `Ședință_Țară_ăîâ.docx`, `報告.pdf`, or `🚀launch.png`. Many applications corrupt them, rename them mangled, or reject them outright.
- **Case sensitivity:** Just like in Chapter 1: on macOS (in its default configuration) and Windows, `Test.txt` and `test.txt` refer to the same file; on Linux, they do not.
- **"Weird" files:** 0-byte files, files with no extension, files with double extensions (`invoice.pdf.exe`, a classic malware trick), and hidden files (`.env`).
:::

::: info 🧪 Reflection Exercise
Open *File Explorer* (*This PC*), right-click the `C:` drive → *Properties*. Which file system does it use? Next, plug in a USB flash drive and check the same property. Then try creating a file named `test?.txt` on your Desktop. What message do you get, and why do you think Windows forbids that character?
:::

---


<InteractiveChallenge id="it-s4-2" />

## Chapter 6: Drivers and Interrupts — How the OS Communicates with Peripherals 🔌

::: info 🧠 Perspective
We have seen how the Operating System manages the processor, memory, and disk. Yet a computer is connected to dozens of other devices: keyboard, mouse, webcam, printer, network card, Bluetooth headphones, external monitors. Every manufacturer builds its devices differently, and every device "speaks" its own electrical dialect. Moreover, these devices demand attention at unpredictable moments: a key pressed, a packet arriving from the network, a printer running out of paper. How does the OS understand thousands of distinct devices and react instantaneously to each of them? Through two mechanisms: **Drivers** and **Interrupts**.
:::

### 6.1 Drivers — Specialized Translators

A **Driver** (device driver) is a software module that knows how to communicate with a specific piece of hardware.

- **The problem:** The kernel cannot possibly know the hardware intricacies of every graphics card, printer, or network adapter model ever manufactured.
- **The solution:** The kernel defines a **standard interface** ("For a printer, I expect the functions: *initialize*, *print page*, *report status*"). Each hardware manufacturer writes a driver implementing that interface for its own device.
- **The result:** When you click "Print" in Word, the application neither knows nor cares what printer you own. The request flows through the OS, and the driver translates it into the exact commands your printer understands.
- **Plug and Play:** When you plug in a new device (e.g., via USB), it introduces itself to the system using a unique identifier (Vendor ID and Product ID). The OS automatically locates and loads the matching driver.
- **Where they run:** Most drivers run in **Kernel Space** (Ring 0) so they can access hardware directly. That is the source of their great speed — and their greatest risk: a buggy driver can crash the entire system (recall the BSOD from Chapter 2).

### 6.2 Polling vs. Interrupts — How Does the CPU Know Something Happened?

Suppose the processor is waiting for you to press a key. There are two strategies:

- **Polling (Periodic Querying):** The processor repeatedly asks the keyboard: "Anything new? Anything new? Anything new?" Simple, yet wildly wasteful: the CPU burns millions of cycles polling a device that, most of the time, has nothing to report.
- **Interrupts:** The processor goes about its work undisturbed. Whenever the device actually has something to report, **it sends an electrical signal** to the processor over a dedicated line called an **IRQ (Interrupt Request)**. The processor immediately pauses its current work, handles the device, and then resumes right where it left off.

![Fig. 10 — Polling vs. Interrupts](/images/sessions/it-made-easy/s4/fig10_polling_vs_intreruperi.png)
<span class="image-caption">**Fig. 10** — Polling vs. Interrupts:</span>

- **Polling (top):** The CPU checks the device at fixed intervals. Most checks (gray) are wasted effort; the actual event (orange) is only noticed at the next scheduled check, introducing a slight delay.
- **Interrupts (bottom):** The CPU works continuously on useful tasks (blue). Only at the moment of the event does the device send an interrupt, and the CPU responds immediately.

### 6.3 Anatomy of an Interrupt — What Happens When You Press a Key

1. **The physical event:** You press the "A" key. The keyboard controller detects the press and encodes it (as a **scan code**).
2. **The interrupt request:** The controller sends an IRQ signal to the **interrupt controller** (APIC on modern systems), which forwards it to the processor.
3. **The CPU pauses:** It finishes its current instruction, quickly saves the state of the running program, and switches into Kernel Mode.
4. **The interrupt table:** The processor looks up the **Interrupt Vector Table** (IDT) to find the address of the handler routine responsible for that type of interrupt.
5. **ISR (Interrupt Service Routine):** The interrupt handler inside the keyboard driver runs. It reads the scan code and places it into a buffer. This routine must be **extremely brief**, because other operations are deferred while it runs.
6. **Resuming:** The processor restores the interrupted program's state and continues execution as if nothing happened.
7. **Shortly afterward:** The kernel delivers the "key A was pressed" event to the active application, which translates it into the character "A" (via the ASCII / Unicode table from Session 3) and displays it on screen.

All of this unfolds in just a few **microseconds**. And interrupts don't just come from peripherals: the **hardware timer** that triggers context switching in Chapter 3 is also an interrupt, firing hundreds or thousands of times every second.

![Fig. 11 — The path of an interrupt, from pressing a key to displaying the character on screen](/images/sessions/it-made-easy/s4/fig11_flux_intrerupere.png)
<span class="image-caption">**Fig. 11** — The path of an interrupt, from pressing a key to displaying the character on screen:</span>

- **Keyboard:** Generates the scan code and IRQ signal.
- **Interrupt controller (APIC):** Receives and prioritizes requests from all devices.
- **CPU:** Saves context and consults the Interrupt Vector Table.
- **ISR (keyboard driver):** Quickly reads the data and places it into a buffer.
- **Kernel → Application:** The event reaches the active application, which renders the character.

### 6.4 DMA — Data Transfer Without the Processor

For large data transfers (from an SSD into RAM, or from a network card into RAM), even interrupts aren't enough. If the processor had to personally copy every single byte, it would spend all its time hauling data around.

- **DMA (Direct Memory Access):** A mechanism allowing a hardware device to read from or write to RAM **directly**, without the CPU participating in the byte-by-byte transfer.
- **How it works:** The processor (via the driver) instructs the controller: "Copy 4 MB from the SSD to address X in RAM and let me know when you're done." The processor goes back to its own work. Once finished, the device sends **a single interrupt**: "Done!"

::: tip 💡 QualiAdept Analogy: "The Kid in the Back Seat, the Doorbell, and the Trusted Courier"
- **Polling** is like a kid in the back seat on a long road trip asking every minute: "Are we there yet? Are we there yet? Are we there yet?" The driver (the processor) wastes time and focus answering "Not yet" hundreds of times.
- **An interrupt** is like the **doorbell** at home. You don't stand by the front door all day checking whether someone is outside. You go about your day, and when the doorbell rings, you pause what you're doing, answer the door, accept the package, and pick up right where you left off.
- **DMA** is like a **trusted courier** to whom you hand the pantry key. They unload all 50 boxes straight into your pantry on their own, and send you a single text message at the end: "Delivery complete."
- **The driver** is the **translator** who explains what a foreign courier is saying, since every courier company uses its own forms and codes.
:::

::: warning 🕵️ The Tester's Eye: Real Hardware Is Unpredictable
- **Device diversity:** A mobile app that runs flawlessly on an emulator may fail on a specific phone model due to camera, fingerprint sensor, or GPS drivers. That is why QA teams rely on **real device farms** (Device Farms: BrowserStack, Sauce Labs, AWS Device Farm).
- **Interrupt testing in user workflows:** What happens to your application if, **right in the middle of an operation**:
  - you unplug the USB drive during an export?
  - Bluetooth headphones disconnect during a video call?
  - Wi-Fi drops out mid-payment?
  - an incoming phone call arrives while the user is filling out a form in your mobile app?
  - the laptop enters *Sleep* mode during a large file upload?
  These are **Interrupt Tests** — an essential category in mobile and desktop testing.
- **Drivers in test environments:** Tests involving printers, scanners, webcams, or card readers must document the exact driver version used. A bug reported without the driver version can be impossible to reproduce.
:::

::: info 🧪 Reflection Exercise
On Windows, right-click the Start button → *Device Manager*. How many device categories do you see? Pick your network adapter, double-click it, and open the *Driver* tab. What driver version does it have, and what is its date? Then think: how would you test a video-conferencing app for the scenario where a user switches headphones mid-call?
:::

---

::: tip 🔬 Continue on the bench: the Embedded & HIL Lab
Here you saw how it works. In the [Embedded & HIL Lab](/en/sessions/embedded-hil/syllabus) you measure and test the same things on a real board (lessons in Romanian):

- [Session 26: GPIO, buttons and interrupts in firmware](/en/sessions/embedded-hil/session-26)
:::

## Bonus Chapter: When the Operating System Saves (or Stops) the World — Historic Moments 🌍

### 1. The 1202 Alarms Above the Moon (Apollo 11 — 1969)

On July 20, 1969, just minutes before touching down on the Moon, unfamiliar alarm codes flashed on the Lunar Module *Eagle*'s guidance computer display: **1202** and then **1201**. Neil Armstrong and Buzz Aldrin were only a few kilometers above the lunar surface, with limited fuel remaining.

![Photo 6 — The Apollo Guidance Computer (AGC) and its DSKY display-keyboard interface, through which astronauts communicated with the onboard computer and where the 1202 and 1201 alarms appeared](/images/sessions/it-made-easy/photos/s4_agc.jpg)
<span class="image-caption">**Photo 6** — The Apollo Guidance Computer (AGC) and its DSKY display-keyboard interface, through which astronauts communicated with the onboard computer and where the 1202 and 1201 alarms appeared. Source: NASA, Wikimedia Commons, public domain.</span>

- **The cause:** The onboard computer (**AGC** — Apollo Guidance Computer, equipped with roughly 4 KB of RAM) was receiving an unexpected stream of extra interrupts from the rendezvous radar due to a switch configuration. That stream kept "stealing" CPU cycles. The computer was overloaded: it had more tasks queued up than it could execute in real time.
- **The rescue:** The onboard flight software, developed at MIT by the team led by **Margaret Hamilton**, featured a **priority-based scheduler** and built-in recovery routines. When it detected the overload, the computer **dropped low-priority tasks**, restarted cleanly in an instant, and resumed only the mission-critical jobs: navigation and landing control. Mission Control on Earth confirmed it was safe to proceed ("We're GO on that alarm!"), and *Eagle* landed safely on the Moon.
- **The lesson:** Process and priority management (Chapter 3) is far from abstract theory. A well-designed OS knows what to sacrifice in a crisis so that what truly matters survives.

![Photo 7 — Margaret Hamilton standing next to listings of the Apollo flight software source code written by her team at MIT (1969)](/images/sessions/it-made-easy/photos/s4_margaret_hamilton.jpg)
<span class="image-caption">**Photo 7** — Margaret Hamilton standing next to listings of the Apollo flight software source code written by her team at MIT (1969). Source: Draper Laboratory / NASA, restoration by Adam Cuerden, Wikimedia Commons, public domain.</span>

### 2. The Mars Rover That Kept Rebooting Itself (Mars Pathfinder — 1997)

On July 4, 1997, NASA's **Mars Pathfinder** lander touched down on Mars and began transmitting spectacular data. A few days later, however, its onboard computer started **rebooting itself** repeatedly, losing collected science data each time.

![Photo 8 — JPL engineers preparing the Mars Pathfinder lander inside a clean room prior to its 1996 launch](/images/sessions/it-made-easy/photos/s4_mars_pathfinder.jpg)
<span class="image-caption">**Photo 8** — JPL engineers preparing the Mars Pathfinder lander inside a clean room prior to its 1996 launch. Source: NASA/JPL, Wikimedia Commons, public domain.</span>

- **The cause:** A classic scheduling pathology known as **Priority Inversion**. The spacecraft ran the VxWorks real-time operating system.
  - A **low-priority** task (gathering meteorological data) acquired a shared resource (the information bus) protected by a "lock" (mutex).
  - A **high-priority** task (bus management) needed that same resource and waited for the lock to be released.
  - Meanwhile, a **medium-priority** task (communications), which did not need the lock at all, kept preempting the low-priority task — preventing it from finishing its work and releasing the lock.
  - The result: the high-priority task waited too long, a safety timer (watchdog) detected the stall, and reset the entire spacecraft.
- **The fix:** Engineers at JPL reproduced the bug on an identical replica of the spacecraft sitting on Earth. The solution was enabling **Priority Inheritance**: whenever a low-priority task holds a lock needed by a high-priority task, it temporarily "inherits" that high priority so it can finish quickly and release the lock. The patch was beamed across space via radio and applied right on Mars.

![Fig. 12 — Priority inversion aboard Mars Pathfinder](/images/sessions/it-made-easy/s4/fig12_inversiunea_prioritatilor.png)
<span class="image-caption">**Fig. 12** — Priority inversion aboard Mars Pathfinder:</span>

- **Low-priority task (blue):** Acquires the bus mutex, then gets repeatedly interrupted.
- **Medium-priority task (orange):** Doesn't need the mutex, yet monopolizes the CPU.
- **High-priority task (red):** Remains blocked, waiting on a mutex that never gets released.
- **Watchdog (red line):** Detects the hang and resets the entire system.

- **The lesson:** Concurrency bugs occur rarely and are nearly impossible to spot during ordinary testing. And the ability to reproduce a bug on an environment identical to production is priceless.

### 3. The Day 8.5 Million Computers Stopped (CrowdStrike — 2024)

On July 19, 2024, within just a few hours, millions of Windows computers around the globe displayed the **Blue Screen of Death (BSOD)** and entered endless reboot loops. Airports (thousands of canceled flights), banks, hospitals, TV broadcasters, and retailers were hit simultaneously. Microsoft estimated roughly **8.5 million devices** were affected.

- **The cause:** Cybersecurity firm **CrowdStrike** pushed out a configuration update for its endpoint protection product, Falcon Sensor. The core component of that product runs as a **Kernel Space driver** (Ring 0) so it can monitor system-wide activity. The new configuration file contained data the driver did not expect, causing the driver to read an invalid memory address.
- **Why it was so devastating:** In a regular application (User Space), such an error would have crashed only that application. In Kernel Space, however, there is no "safety net": the entire Operating System halted immediately. And because the driver loaded automatically at every boot, affected machines could no longer start up normally. Fixing the issue often required manual, hands-on intervention at each individual machine.
- **The lesson:** Running in Kernel Space carries immense responsibility. Delivering an update **simultaneously** to millions of machines without a staged rollout (Canary Release) turns a single bug into a global crisis.

![Photo 9 — Flight information display at LaGuardia Airport (New York) stuck on a BSOD on July 19, 2024, during the CrowdStrike outage](/images/sessions/it-made-easy/photos/s4_crowdstrike_bsod.jpg)
<span class="image-caption">**Photo 9** — Flight information display at LaGuardia Airport (New York) stuck on a BSOD on July 19, 2024, during the CrowdStrike outage. Source: Smishra1, Wikimedia Commons, CC BY-SA 4.0 license.</span>

::: tip 💡 QualiAdept Analogy: "The Airport Control Tower"
The Operating System is like the air traffic control tower of a busy airport. Airplanes (processes) request permission to take off and land, and controllers sequence them by priority: a plane low on fuel lands first (Apollo 11). If a small plane blocks the only open runway and cannot clear it because medium-priority planes keep cutting ahead in the radio queue, a jumbo jet stays stuck circling overhead (Mars Pathfinder). And if someone installs faulty software right inside the control tower itself, the entire airport grinds to a halt — not just a single flight (CrowdStrike).
:::

::: warning 🕵️ The Tester's Eye: What We Learn from These Incidents
- **Test Graceful Degradation:** How does your application behave under heavy overload? Does it collapse completely, or does it shed secondary features while keeping critical ones alive? **Stress Testing** should explicitly verify this behavior.
- **Test content, not just code:** In the CrowdStrike incident, the culprit wasn't a code change — it was a **configuration file**. Configuration data, translation files, business rules, and templates must be tested and validated just as rigorously as source code.
- **Advocate for progressive rollouts:** As a tester, champion strategies like Canary Releases and Feature Flags within your team to contain the blast radius of any defect to a small subset of users.
- **Production-like environments:** The Mars Pathfinder lesson endures: a bug you cannot reproduce cannot be fixed with confidence. STAGING environments must mirror production as closely as possible.
:::

::: info 🧪 Reflection Exercise
Think of a critical app you use regularly (your banking app, a ride-hailing app, or a food-delivery service). If its servers became overloaded on New Year's Eve, which features must stay available at all costs, and which ones could be temporarily disabled? How would you write a test case to verify that behavior?
:::


<InteractiveChallenge id="it-s4-3" />
