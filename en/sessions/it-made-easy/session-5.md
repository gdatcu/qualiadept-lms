# Session 5: Programming Languages, Compilation and Execution

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/it-made-easy/session-5-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
</div>

---

## Chapter 1: Levels of Abstraction — From Assembly to High-Level Languages 🧱

::: info 🧠 Perspective
In previous sessions we went all the way down to the transistor level, saw how electric current turns into bits, how logic gates make decisions, and how the Operating System keeps order amid the chaos of processes competing for the CPU. Yet one essential question remains: **how do we, humans, tell a processor what to do?** The processor only understands strings of 0s and 1s. We think in words, ideas, and rules. Between these two worlds, over the past 75 years, a true ladder of translation has been built: **levels of abstraction**.
:::

### 1.1 Machine Code — The Processor's Native Language

At the very lowest level, the processor executes exclusively **machine code**: binary instructions defined by the processor manufacturer in the **Instruction Set Architecture** (ISA).

- **Every instruction is a number.** The first bits represent the **Opcode** (the operation code: "add", "move", "jump"), while the remaining bits represent the **operands** (what data we are working on: a register, a memory address, or a value).
- **Every processor family speaks its own language.** An Intel/AMD processor speaks **x86-64**, while your phone or a modern MacBook speaks **ARM**. Machine code written for one will not run on the other.
- **Example (x86):** the hexadecimal sequence `B8 05 00 00 00` means to the processor: "Put the value 5 into the EAX register." To us, it is just a meaningless string of digits.

> 💡 Remember the Fetch-Decode-Execute Cycle from Session 1? These exact numbers are what the Control Unit (CU) fetches from memory, decodes, and sends to the ALU.

### 1.2 Assembly — The First Step Toward Human Language

In the 1940s and 1950s, programmers wrote directly in binary, using punched cards and toggle switches. Errors were inevitable: a single wrong bit and the program did something completely different. The solution was **Assembly Language**.

![Photo 1 — Front panel of the MITS Altair 8800 computer (1975)](/images/sessions/it-made-easy/photos/s5_altair8800.jpg)
<span class="image-caption">**Photo 1** — Front panel of the MITS Altair 8800 computer (1975). The program was entered bit by bit by flipping switches up and down: machine code in its purest form. Source: Cromemco, Wikimedia Commons, CC BY-SA 4.0 license.</span>

- **What is it?** A nearly 1:1 textual representation of machine code. Each binary number gets a short, easy-to-remember name called a **mnemonic**: `MOV` (move), `ADD` (add), `SUB` (subtract), `JMP` (jump), `CMP` (compare).
- **Who translates it?** A program called an **Assembler** converts the text `MOV EAX, 5` back into the numbers `B8 05 00 00 00`.
- **Advantage:** Total control over the hardware and maximum speed.
- **Disadvantage:** It is tied to a single type of processor, extremely verbose (a trivial operation requires dozens of lines), and very hard to read.

### 1.3 High-Level Languages — Thinking Like Humans, Not Machines

In 1957, an IBM team led by **John Backus** released **FORTRAN**, the first widely used high-level language. Its revolutionary idea: the programmer writes nearly natural mathematical formulas, and a special program (the compiler) handles translating them into machine code. Shortly before that, **Grace Hopper** had built the first compiler (A-0, 1952) and championed the idea—considered absurd at the time—that a computer could "understand" English words.

![Photo 2 — Grace Hopper (1906–1992), Rear Admiral in the U.S. Navy, creator of the first compiler (A-0)](/images/sessions/it-made-easy/photos/s5_grace_hopper.jpg)
<span class="image-caption">**Photo 2** — Grace Hopper (1906–1992), Rear Admiral in the U.S. Navy, creator of the first compiler (A-0) and one of the pioneers of the COBOL language (official portrait, 1984). Source: James S. Davis / U.S. Navy, Wikimedia Commons, public domain.</span>

![Photo 3 — A punched card holding a single FORTRAN statement: Z(1) = Y + W(1)](/images/sessions/it-made-easy/photos/s5_fortran_card.jpg)
<span class="image-caption">**Photo 3** — A punched card holding a single FORTRAN statement: Z(1) = Y + W(1). In the 1960s, every line of code was a separate card. Source: Arnold Reinhold, Wikimedia Commons, CC BY-SA 2.5 license.</span>

Since then, the ladder of abstraction has continued to climb:

- **Mid-level — C (1972):** Close to the hardware (works directly with memory addresses via pointers), yet portable across processors. The Linux and Windows kernels are written largely in C.

![Photo 4 — Dennis Ritchie (right), creator of the C language and co-creator of UNIX, alongside his colleague Doug McIlroy at the 2011 Japan Prize ceremony](/images/sessions/it-made-easy/photos/s5_ritchie.jpg)
<span class="image-caption">**Photo 4** — Dennis Ritchie (right), creator of the C language and co-creator of UNIX, alongside his colleague Doug McIlroy at the 2011 Japan Prize ceremony. Source: Denise Panyik-Dale, Wikimedia Commons, CC BY 2.0 license.</span>

- **High-level — Java, C#, Python, JavaScript:** Programmers no longer think about registers or memory addresses. They work with objects, lists, strings, and business rules.
- **Very high-level — SQL, Low-Code platforms, AI assistants:** You state **what** you want to get, not **how** to get it ("Give me all customers from Bucharest").

![Fig. 1 — The abstraction pyramid: from physical hardware (base) to high-level languages (top)](/images/sessions/it-made-easy/s5/fig01_piramida_abstractie.png)
<span class="image-caption">**Fig. 1** — The abstraction pyramid: from physical hardware (base) to high-level languages (top):</span>

- **Base (Hardware):** Transistors, logic gates, registers — the world of electric current.
- **Machine Code:** Binary instructions specific to each processor (x86, ARM).
- **Assembly:** Textual mnemonics translated 1:1 into machine code by the assembler.
- **Mid-level languages (C):** Portable, yet with direct memory access.
- **High-level languages (Java, Python, JavaScript):** Close to human thinking, hardware-independent.
- **The pyramid rule:** The higher you climb, the less code you write and the more productive you become, at the cost of losing fine-grained control over the machine.

### 1.4 The Same Idea, Three Different Languages

Let's take a trivial operation: "add 5 and 3, and store the result."

**In Python (high-level):**

```python
result = 5 + 3
```

**In x86 Assembly (low-level):**

```asm
MOV EAX, 5          ; put 5 in the EAX register
ADD EAX, 3          ; add 3 to the value in EAX
MOV [result], EAX   ; copy the result to memory
```

**In machine code (what the processor actually sees):**

```text
B8 05 00 00 00
83 C0 03
A3 ...
```

![Fig. 2 — The same instruction expressed across three levels of abstraction](/images/sessions/it-made-easy/s5/fig02_trei_niveluri.png)
<span class="image-caption">**Fig. 2** — The same instruction expressed across three levels of abstraction:</span>

- **Python:** a single line, readable by any human.
- **Assembly:** three instructions that directly manipulate processor registers.
- **Machine code:** the actual bytes (in hexadecimal) loaded into RAM and executed by the CPU.

::: tip 💡 QualiAdept Analogy: "Building a House"
Imagine you want to build a house.

- **In machine code**, you have to tell every worker the exact brick to pick up, with which hand, at what angle, and how many centimeters of mortar to apply.
- **In Assembly**, you give short instructions, still brick by brick: "pick up brick," "place on row," "move to next."
- **In a high-level language**, you talk to the architect: "I want a three-bedroom house, an open kitchen, and a south-facing terrace." The architect (the compiler) turns your request into thousands of precise instructions for the construction crew.

You no longer need to know how to lay bricks. However, if the architect makes a calculation error, your house will have a flaw that you won't spot in the blueprint.
:::

::: warning 🕵️ The Tester's Eye: Leaky Abstractions
High-level languages hide the hardware, but they cannot make it disappear. Sometimes, the underlying binary reality "leaks" all the way up into the application. A good tester recognizes these situations:

- **Floating-point math:** In JavaScript, Python, or Java, the expression `0.1 + 0.2` does not evaluate to `0.3`, but to `0.30000000000000004`. Why? Because the number 0.1 cannot be represented exactly in binary (just as 1/3 cannot be written cleanly in decimal: 0.3333...).
- **Testing impact:** In an e-commerce or banking application, a shopping cart containing items priced at $0.10 and $0.20 may display an incorrect total or fail a comparison like `total == 0.3`. That is why monetary amounts are calculated in **integer cents** (30 cents instead of $0.30) or using specialized types (`BigDecimal` in Java, `Decimal` in Python).
- **Golden rule:** Whenever you test financial calculations, always check rounding, totals with many items, and amounts with "tricky" decimals (0.1, 0.2, 0.7, 1.15).
:::

::: info 🧪 Reflection Exercise
Open your browser's console (F12 → *Console* tab) and type `0.1 + 0.2`. Then type `0.1 + 0.2 === 0.3`. What result do you get? How would you design a test case for a "Total Due" field to catch this kind of issue before it reaches the customer?
:::

---

## Chapter 2: Compiler vs. Interpreter — Translating into Machine Code 🔄

::: info 🧠 Perspective
We have established that the processor does not understand Python, Java, or C. It only understands machine code. Therefore, every program written by a human must be **translated** before it can be executed. In the software world there are two major translation strategies, and choosing between them shapes an application's speed, how errors surface, and even how we test it.
:::

### 2.1 The Compiler — The Book Translator

A **Compiler** reads the program's **entire** source code, analyzes it, and produces a brand-new file completely translated into machine code: the **executable file** (`.exe` on Windows, ELF files on Linux, Mach-O on macOS).

- **Translation happens only once**, ahead of execution. Afterward, the user runs the executable directly, without needing the source code or the compiler.
- **Maximum execution speed:** The processor receives native, pre-optimized instructions.
- **Examples of compiled languages:** C, C++, Rust, Go, Swift.
- **Disadvantage:** The executable is tied to a specific Operating System and processor architecture. An `.exe` compiled for Windows on x86 will not start on an ARM-based Mac.

### 2.2 Stages of Compilation — What Happens "Under the Hood"

Compilation is not a simple word-for-word translation. It is a multi-station assembly line:

1. **Lexical Analysis (Lexer):** The code is sliced into elementary pieces called **Tokens**. The line `int x = 5 + 3;` becomes: `int`, `x`, `=`, `5`, `+`, `3`, `;`.
2. **Syntax Analysis (Parser):** The tokens are checked against the language's grammar rules and organized into an **Abstract Syntax Tree (AST)**. If you forgot a `;` or a parenthesis, this is where you get a **Syntax Error**.
3. **Semantic Analysis:** The compiler checks whether the instructions make sense: can you add a number to a string? Has the variable been declared? Type mismatches surface here (**Type Error**).
4. **Optimization:** The compiler rewrites code to make it faster. For instance, `5 + 3` directly becomes `8` (an operation called *Constant Folding*), because there is no point recalculating a constant result every single time the program runs.
5. **Code Generation:** Machine code for the target processor is produced.
6. **Linking (Linker):** Your program's code chunks are combined with external libraries (for example, the Operating System's screen-output functions) into a single executable.

![Fig. 3 — The assembly line of a compiler](/images/sessions/it-made-easy/s5/fig03_pipeline_compilator.png)
<span class="image-caption">**Fig. 3** — The assembly line of a compiler:</span>

- **Input:** The source code written by the programmer (text).
- **Lexer → Parser → Semantic Analysis:** Checking and "understanding" the code. Any mistake in writing stops the process right here.
- **Optimizer:** Rewriting code for maximum speed and minimal size.
- **Code Generator + Linker:** Producing the final executable file, ready to run.

### 2.3 The Interpreter — The Simultaneous Translator

An **Interpreter** does not produce an executable file. It reads source code **at runtime**, statement by statement, and executes each one immediately.

- **No separate compilation step:** You write the code and run it instantly. Ideal for scripts, rapid prototypes, and automation.
- **Portability:** The exact same Python script runs on Windows, Linux, or macOS, provided the interpreter is installed.
- **Classic examples:** Python, Ruby, PHP, Bash, and—originally—JavaScript.
- **Disadvantage:** Execution is slower because translation happens all over again every time the program runs.
- **Important nuance:** Modern interpreters are smarter than they look. Python, for example, first compiles code into an intermediate format (*bytecode*, `.pyc` files), and modern JavaScript engines (Chrome's V8) use on-the-fly compilation techniques. We will see how these hybrid models work in Chapter 3.

![Fig. 4 — Workflow comparison between a Compiler and an Interpreter](/images/sessions/it-made-easy/s5/fig04_compilator_vs_interpretor.png)
<span class="image-caption">**Fig. 4** — Workflow comparison between a Compiler and an Interpreter:</span>

- **Compiler:** Source code → (complete, one-time translation) → Executable → Fast execution.
- **Interpreter:** Source code → (line-by-line translation + execution on every run) → Result.
- **When errors surface:** The compiler reports errors **before** execution; the interpreter discovers them **only when it reaches** the problematic line.

::: tip 💡 QualiAdept Analogy: "The Book Translator vs. The Conference Interpreter"
- **The Compiler** is like a translator who receives a novel in Japanese and spends three months translating it in full into English. The result is a printed book you can read anytime, very quickly, without needing the translator anymore. If the original text contained errors, the translator flagged them before going to print.
- **The Interpreter** is like a simultaneous interpreter at an international conference. The speaker utters a sentence, and the interpreter immediately translates it into your headset. You don't have to wait three months, but every sentence goes through real-time translation. And if the speaker says something nonsensical at minute 45, you won't find out until minute 45.
:::

::: warning 🕵️ The Tester's Eye: Compile-Time Errors vs. Runtime Errors
The difference between these two models completely changes your testing strategy:

- **Compile-Time Errors:** In a compiled, statically typed language (Java, C#), a typo or wrong data type is caught **before** the application ever starts. This is the cheapest error possible: it never reaches the tester or the customer.
- **Runtime Errors:** In an interpreted language, a typo hidden inside a rarely executed `if` branch (for example, only for foreign customers or only on the last day of the month) will "blow up" **only at the exact moment that line is executed**—potentially in production, months later.

```python
def calculate_discount(customer):
    if customer.country == "RO":
        return 10
    else:
        return custoemr.points * 0.5   # typo: "custoemr"
```

The code above starts up without any issues. Tests that only use customers from Romania will pass. The `NameError` only appears on the very first foreign customer.

- **Lesson for QA:** That is why **Code Coverage** (the percentage of lines and branches executed by tests) is a vital metric. A smart tester deliberately hunts down "rare" branches: other countries, other currencies, accounts with no history, boundary dates.
- **"It works on my machine!":** In compiled languages, always verify that the build under test is compiled for the right platform (Windows/Linux/macOS, x86/ARM). A bug that only appears on an Apple Silicon Mac may stem from compiling for a different architecture.
:::

::: info 🧪 Reflection Exercise
You have two applications: a 3D video game that needs to squeeze every drop of performance out of the graphics card, and a script that automatically renames 500 files in your Downloads folder. For which one would you choose a compiled language, and for which one an interpreted language? What trade-off would you accept in each case?
:::

---


<InteractiveChallenge id="it-s5-1" />

## Chapter 3: Virtual Machines and Hybrid Languages (JVM, CLR, JIT Compilation) ☕

::: info 🧠 Perspective
We have seen the dilemma: compilers deliver speed, yet produce executables tied to a single type of computer; interpreters deliver portability, yet are slow. In the 1990s, with the explosion of the Internet, the industry needed both: programs that could run **anywhere** (on any Operating System and processor) and still run **fast**. The answer was a brilliant compromise: the **Virtual Machine**.
:::

### 3.1 Java and the "Write Once, Run Anywhere" Promise

In 1995, Sun Microsystems launched the **Java** language under a bold slogan: *"Write Once, Run Anywhere."* The secret was not the language itself, but how it was executed:

1. **Compiling to Bytecode:** The programmer writes code in `.java` files. The `javac` compiler does **not** output machine code for a physical processor; instead, it outputs an intermediate code called **Bytecode**, saved in `.class` files (often packaged into `.jar` archives).
2. **Bytecode is the language of an imaginary processor.** It is a set of simple instructions designed for a computer that does not physically exist.
3. **JVM (Java Virtual Machine):** On every real computer (Windows, Linux, macOS), a JVM is installed—a program that "plays the role" of that imaginary processor. The JVM reads bytecode and translates it into real instructions for the processor it is running on.

![Photo 5 — James Gosling, creator of the Java language and of the Java Virtual Machine concept, in 2008](/images/sessions/it-made-easy/photos/s5_gosling.jpg)
<span class="image-caption">**Photo 5** — James Gosling, creator of the Java language and of the Java Virtual Machine concept, in 2008. Source: Eugene Zelenko, Wikimedia Commons, CC BY-SA 4.0 license.</span>

The result: the exact same `.jar` file runs identically on a Windows laptop, a Linux server, and a Mac.

### 3.2 What Does Bytecode Look Like?

Let's take a simple snippet of Java code:

```java
public static void main(String[] args) {
    int a = 5;
    int b = 3;
    int c = a + b;
}
```

If we compile it and inspect the output using `javap -c`, we see the instructions for the virtual processor:

```text
iconst_5      // push constant 5 onto the stack
istore_1      // store it in local variable #1 (a)
iconst_3      // push constant 3 onto the stack
istore_2      // store it in local variable #2 (b)
iload_1       // load a onto the stack
iload_2       // load b onto the stack
iadd          // add the top two values on the stack
istore_3      // store the result in local variable #3 (c)
```

Notice the resemblance to the Assembly code in Chapter 1? Bytecode is a kind of "universal Assembly" that does not belong to any single processor manufacturer.

### 3.3 JIT (Just-In-Time) Compilation — The Virtual Machine's Turbocharger

If the JVM merely interpreted bytecode instruction by instruction, Java would be just as slow as a classic interpreted language. That is where the major innovation steps in: the **JIT compiler**.

- **Real-time profiling:** While the program runs, the JVM (specifically the HotSpot implementation) monitors which sections of code are executed most frequently. These are called **Hot Spots**.
- **On-the-fly compilation:** "Hot" code (for instance, a method called 10,000 times inside a loop) is compiled into native machine code optimized specifically for the processor it is running on.
- **Reuse:** From that point onward, the JVM no longer interprets that method—it executes the native version directly, at speeds nearly matching a program written in C.
- **The Warm-up effect:** A Java application runs slower during the first few seconds or minutes after startup, then accelerates as the JIT compiler optimizes frequently used code paths.

### 3.4 The Family of Virtual Machines

Java's model proved so successful that it became an industry standard:

- **CLR (Common Language Runtime) — Microsoft .NET:** C#, F#, and VB.NET are compiled into an intermediate code called **CIL** (Common Intermediate Language), which is then executed by the CLR using JIT compilation.
- **"Guest" languages on the JVM:** Kotlin (the official language for Android), Scala, and Groovy also compile down to Java bytecode and run on the exact same JVM.
- **JavaScript engines (V8, SpiderMonkey):** In 2008, Google launched V8 inside the Chrome browser—an engine that JIT-compiles JavaScript. That made it possible for complex applications (Gmail, Google Docs, Figma) to run right inside the browser. The very same V8 engine powers **Node.js**.
- **Python (CPython):** Source code is transformed into bytecode (`.pyc`) and executed by Python's own virtual machine.

![Fig. 5 — Execution flow of a Java program, from source code to the processor](/images/sessions/it-made-easy/s5/fig05_jvm_flux.png)
<span class="image-caption">**Fig. 5** — Execution flow of a Java program, from source code to the processor:</span>

- **Source code (`.java`):** Written by the programmer.
- **The `javac` compiler:** Produces Bytecode (`.class` / `.jar`), identical across all platforms.
- **Platform-specific JVMs:** One JVM for Windows, one for Linux, one for macOS—each reading the exact same bytecode.
- **Interpreter + JIT:** Rarely run code is interpreted; "hot" code is compiled into native machine code.
- **Physical processor (x86 / ARM):** Executes the native instructions generated by the JIT compiler.

::: tip 💡 QualiAdept Analogy: "The Sheet Music and the Orchestra"
A composer writes a symphony on **sheet music** (Bytecode). Sheet music is not sound; it is a universal notation understood by any orchestra in the world. The orchestra in Bucharest, the one in Tokyo, and the one in New York (the JVMs) all read the **exact same sheet music** and turn it into music using their local instruments (the physical processor).

At the first rehearsal, the musicians read the notes slowly, measure by measure (interpretation). Yet the chorus that repeats ten times soon gets played from memory, without looking at the score anymore (JIT compilation). As the concert progresses, the orchestra sounds smoother and faster (warm-up).
:::

::: warning 🕵️ The Tester's Eye: Warm-up, Versions, and "Works on My JVM"
Virtual machines introduce three classic pitfalls every QA engineer needs to know:

- **Performance testing and warm-up:** If you measure a Java API's response time immediately after starting the server, you will get unrealistically high numbers. Professional load-testing tools (JMeter, Gatling, k6) use a **warm-up period** and discard the initial requests. A performance report that fails to mention whether the server was "warmed up" is inconclusive.
- **Version mismatches:** If a project was compiled with Java 21, yet the test environment runs Java 17, the application will refuse to start and throw `UnsupportedClassVersionError`. In test automation build tools (Maven, Gradle), always check the JDK version configured both in the project and on the CI agent.
- **Garbage Collector pauses:** The virtual machine periodically cleans up memory (we will cover the details in Chapter 4). Sometimes, these cleanups briefly "freeze" the application for several milliseconds. If you spot isolated, regular latency spikes in your performance test results, the GC is a prime suspect.
:::

::: info 🧪 Reflection Exercise
If you have Java installed, open a terminal and run `java -version`. Then think about this scenario: a teammate tells you that automated tests pass flawlessly on their laptop, yet fail on the CI server with `UnsupportedClassVersionError`. What is the very first hypothesis you would check, and where would you look?
:::

---

## Chapter 4: Anatomy of a Running Program — Stack and Heap 🗂️

::: info 🧠 Perspective
In Session 4 we saw that the Operating System allocates each process its own isolated memory space, shielded from all other processes. But what happens **inside** that space? When you double-click an application, the OS does not simply dump code into RAM at random. A process's memory is organized into distinct regions, each serving a precise role. Among them, two are the protagonists of every program's life: the **Stack** and the **Heap**.
:::

### 4.1 A Process's Memory Map

Every process receives a virtual address space (remember Paging from Session 2), divided into segments:

- **Code Segment (Text):** Holds the program's instructions (machine code). It is typically **read-only**, preventing the program from accidentally overwriting itself.
- **Data Segment (Data / BSS):** Holds global and static variables that live for the entire duration of the program's execution.
- **The Heap:** Dynamic memory region for large data structures or objects with an unpredictable lifetime. It grows "upward" toward higher memory addresses.
- **The Stack:** Memory region for function calls and local variables. It grows "downward" toward lower memory addresses, moving toward the Heap.

![Fig. 6 — Memory map of a running process (from low addresses to high addresses)](/images/sessions/it-made-easy/s5/fig06_harta_memoriei.png)
<span class="image-caption">**Fig. 6** — Memory map of a running process (from low addresses to high addresses):</span>

- **Text (Code):** Program instructions, write-protected.
- **Data/BSS:** Global and static variables.
- **Heap ↑:** Dynamic memory that grows upward as the program creates objects.
- **Free space:** Buffer zone between the Heap and the Stack.
- **Stack ↓:** Function call frames that grow downward with every new call.

### 4.2 The Stack — Fast and Disciplined Memory

The Stack operates on the **LIFO (Last In, First Out)** principle: the last item pushed on is the first item popped off.

- **Stack Frame:** Every time a function is called, a "frame" is pushed onto the stack containing: the function's parameters, its local variables, and the **return address** (where the processor must jump back once the function finishes).
- **Automatic cleanup:** As soon as the function finishes, its frame is instantly popped off. Nothing needs to be deleted manually.
- **Extreme speed:** Allocating memory on the Stack simply means moving a special processor register (**Stack Pointer**—remember registers from Session 1). It is the fastest form of memory allocation.
- **Strict size limit:** The Stack is small, typically between **1 and 8 MB** per execution thread. What happens if we fill it up? We will find out in Chapter 5.
- **What is stored here?** Local variables of known size: numbers (`int`, `double`), boolean values (`boolean`), and **references** (addresses) pointing to objects.

### 4.3 The Heap — The Large and Flexible Warehouse

The Heap is where a program stores large data or objects that need to "outlive" the function that created them.

- **On-demand allocation:** When you write `new Client()` in Java or `{ name: "Ana" }` in JavaScript, the object is created on the Heap. Only a **reference** (an arrow—specifically, the object's address on the Heap) stays on the Stack.
- **Large capacity:** The Heap can span gigabytes of memory, limited only by available RAM and application configuration (e.g., the `-Xmx` flag on the JVM).
- **Slower access:** Finding a free memory block of the right size is a more complex operation than simply moving the Stack Pointer.
- **Who cleans up?**
  - **In C and C++:** The programmer, manually (`malloc`/`free`, `new`/`delete`). If they forget, that memory stays occupied for nothing.
  - **In Java, C#, Python, JavaScript:** The **Garbage Collector** (GC), which we discussed in Session 4. It periodically scans the Heap for objects that no longer have any references pointing to them and frees their memory.

### 4.4 Stack and Heap in Action

Let's trace what happens in memory when this Java code runs:

```java
public static void main(String[] args) {
    int age = 30;                          // on the Stack (primitive value)
    Client client = new Client("Ana");     // reference on the Stack, object on the Heap
    greet(client);
}

static void greet(Client c) {
    String message = "Hello, " + c.name;   // reference on the Stack, string on the Heap
    System.out.println(message);
}                                          // greet()'s frame disappears from the Stack
```

1. `main()` starts: `main`'s frame is pushed onto the Stack, holding the variable `age = 30`.
2. `new Client("Ana")`: the object is created on the Heap; on the Stack, the variable `client` stores only its address.
3. Calling `greet(client)`: a new frame is pushed onto the Stack, right on top of `main`'s frame. Parameter `c` points to the **exact same** object on the Heap.
4. `greet()` finishes: its frame disappears. The `message` string on the Heap no longer has any reference pointing to it and becomes "garbage" for the GC.
5. `main()` finishes: the Stack is now empty, and the `Client` object also becomes eligible for cleanup.

![Fig. 7 — Memory snapshot during the execution of the greet() function](/images/sessions/it-made-easy/s5/fig07_stack_heap.png)
<span class="image-caption">**Fig. 7** — Memory snapshot during the execution of the `greet()` function:</span>

- **Stack (left):** Two stacked frames: `greet()` on top (holding `c` and `message`) and `main()` underneath (holding `age` and `client`).
- **Heap (right):** The `Client{name: "Ana"}` object and the `"Hello, Ana"` string.
- **Arrows:** References on the Stack (`client`, `c`, `message`) point to objects on the Heap. Two different variables (`client` and `c`) point to the exact same object.

::: tip 💡 QualiAdept Analogy: "The Stack of Plates and the Coatroom"
- **The Stack** is like a **stack of plates** in a restaurant kitchen. You place a clean plate on top and take one from the top. It is fast and orderly, yet the stack has a maximum height: stack too many plates, and the whole pile topples over.
- **The Heap** is like a **theater coatroom**. You hand over your coat (the object) at the counter and receive a **numbered ticket** (the reference). You keep the ticket in your pocket (the Stack), while your coat hangs in the coatroom (the Heap). The coatroom is huge, though finding an empty hanger takes time. And if theatergoers lose their tickets, those coats remain hanging there until the attendant on duty (the Garbage Collector) comes by to clear them out.
:::

::: warning 🕵️ The Tester's Eye: Shared References and Side Effects
The fact that multiple variables can point to the **exact same object** on the Heap is a classic source of bugs—including inside test automation code:

```javascript
const standardUser = { name: "Ana", role: "user" };
const admin = standardUser;   // NOT a copy! It points to the exact same "coat."
admin.role = "admin";

console.log(standardUser.role); // "admin" — the original data was mutated!
```

- **The testing problem:** If multiple tests share the same test-data object (*fixture*) and one test mutates it, subsequent tests will receive "dirty" data. The result: **flaky tests** that pass when run in isolation, yet fail when run together or in a different order.
- **The solution:** Every test must create its own fresh data (for example, using a *factory* function or creating a deep copy via `structuredClone()` in JavaScript).
- **Golden rule:** Whenever a test fails only inside the full suite yet passes on its own, the number-one suspect is **shared state** across tests.
:::

::: info 🧪 Reflection Exercise
Run the JavaScript snippet above in your browser console, then replace the line `const admin = standardUser;` with `const admin = { ...standardUser };`. How does the printed output change? What do you think is actually happening on the Heap in each of the two versions?
:::

---

## Chapter 5: Classic Runtime Errors — Stack Overflow, Memory Leaks, and Null Pointers 💥

::: info 🧠 Perspective
Now that we know what a running program's memory looks like, we can understand why programs "crash." Most severe runtime errors are no mystery: they are direct consequences of how the Stack and the Heap operate. Three of them are so famous that they have become part of IT culture: **Stack Overflow**, **Memory Leak**, and **Null Pointer**. For a tester, recognizing them from their earliest symptoms is an invaluable skill.
:::

### 5.1 Stack Overflow — When the Stack of Plates Collapses

We saw that every function call pushes a frame onto the Stack, and that the Stack has a limited size. What happens if a function calls itself endlessly?

- **Recursion:** A function that calls itself is called **recursive**. It is a legitimate and elegant programming technique, on one condition: it must have a **base case** (stopping condition).
- **The bug:** If that base case is missing or never reached, frames keep piling up indefinitely until the Stack completely runs out of space.
- **The symptom:** The program aborts abruptly with `java.lang.StackOverflowError` (Java), `RangeError: Maximum call stack size exceeded` (JavaScript), or `RecursionError` (Python).

```java
static int countdown(int n) {
    System.out.println(n);
    return countdown(n - 1);   // missing stopping condition: "if (n == 0) return 0;"
}
```

> 💡 Did you know? The famous Q&A website for programmers, **Stack Overflow**, took its name directly from this exact error.

### 5.2 Memory Leak — The Dripping Faucet

A **Memory Leak** occurs when a program allocates memory on the Heap and never releases it, even though it no longer needs that data.

- **In C/C++:** The programmer forgets to call `free()` or `delete`.
- **Even in languages with a Garbage Collector?** Yes! The GC only frees objects that have **zero references** pointing to them. If the program accidentally keeps references to unneeded objects, the GC treats them as "still in use" and leaves them untouched. Classic examples:
  - A global in-memory cache list where items are appended on every request, without ever evicting old entries.
  - Event listeners attached every time a view opens in a Single-Page Application (SPA), without ever removing them.
  - Database connections or file handles opened and never closed.
- **The symptom:** Insidious. The application runs smoothly for the first few hours, yet memory usage climbs steadily. After a few days, it grows increasingly sluggish (as the GC works harder and harder), and eventually crashes with `OutOfMemoryError`.

![Fig. 8 — Memory usage over time: healthy application vs. application with a Memory Leak](/images/sessions/it-made-easy/s5/fig08_memory_leak.png)
<span class="image-caption">**Fig. 8** — Memory usage over time: healthy application vs. application with a Memory Leak:</span>

- **Healthy application (green line):** A classic "sawtooth" pattern: memory rises as objects are created, then drops sharply on each GC pass, always returning to roughly the same baseline.
- **Application with a Memory Leak (red line):** The sawtooth teeth are still visible, yet the "floor" after every cleanup keeps creeping higher.
- **Maximum limit (dotted line):** Once the red line hits this ceiling, the application crashes with `OutOfMemoryError`.

### 5.3 Null Pointer — "The Billion-Dollar Mistake"

A **reference**, as we saw, is an arrow pointing to an object on the Heap. What happens if that arrow points to nothing at all?

- **The `null` value:** Represents the absence of an object. The variable exists on the Stack, yet has no object associated with it on the Heap.
- **The error:** When the program tries to use a nonexistent object (reading one of its fields or calling a method on it), the infamous exception is thrown:
  - Java: `NullPointerException` (NPE)
  - C#: `NullReferenceException`
  - JavaScript: `TypeError: Cannot read properties of null` (or `undefined`)
  - C/C++: *Segmentation Fault*—the program is forcibly terminated by the Operating System.

```java
Client client = findClientByEmail("does.not.exist@test.com");  // returns null
System.out.println(client.getName());   // 💥 NullPointerException
```

> 💡 Historical fact: In 1965, British computer scientist **Tony Hoare** introduced the `null` reference in the ALGOL W language. In 2009, he publicly apologized for it, calling it **"my billion-dollar mistake"** because of the countless bugs, security vulnerabilities, and system crashes it has caused over the decades.

![Photo 6 — Sir Tony Hoare, the computer scientist who introduced the null reference (1965) and later called it "my billion-dollar mistake," photographed in 2011](/images/sessions/it-made-easy/photos/s5_hoare.jpg)
<span class="image-caption">**Photo 6** — Sir Tony Hoare, the computer scientist who introduced the null reference (1965) and later called it "my billion-dollar mistake," photographed in 2011. Source: Rama, Wikimedia Commons, CC BY-SA 2.0 FR license.</span>

Modern languages strive to eliminate this pitfall: Kotlin and Swift distinguish at compile time between variables that are allowed to be `null` and those that are not, while Java introduced the `Optional` wrapper type.

::: tip 💡 QualiAdept Analogy: "Three Disasters in a Restaurant"
- **Stack Overflow:** A waiter takes an order and, to fulfill it, hands an order to another waiter, who hands an order to yet another waiter, and so on... until every tray in the restaurant is piled one on top of another and the tower crashes down.
- **Memory Leak:** For every customer, the waiter places a fresh glass on the table, yet never clears away empty glasses. After a week, the entire restaurant is packed with dirty glasses and not a single new guest can fit inside.
- **Null Pointer:** A customer hands the waiter a coatroom ticket, except there is no number written on it. The waiter walks into the coatroom, reaches out for the coat... and grabs thin air.
:::

::: warning 🕵️ The Tester's Eye: How to Intentionally Trigger These Errors
A tester does not wait around for these errors to happen in production. Instead, a tester **triggers** them under controlled conditions:

- **Hunting for Null Pointers (Negative Testing):**
  - Leave optional form fields blank.
  - Send API payloads with missing JSON fields or explicit `null` values: `{ "name": null }`.
  - Query nonexistent entities: a product ID that does not exist, a deleted customer, an order missing a shipping address.
  - Receiving an **HTTP 500 Internal Server Error** in response to such a request is, more often than not, an unhandled NPE in the backend. The proper response should be `400 Bad Request` or `404 Not Found` with a clear error message.
- **Hunting for Stack Overflows:** Test deeply nested or circular structures: a comment thread with 10,000 nested replies, a product category assigned as its own "parent," or a JSON payload hundreds of levels deep.
- **Hunting for Memory Leaks (Soak / Endurance Testing):** Run the application under moderate yet **sustained** load for hours or days while monitoring memory consumption (using tools such as VisualVM, JConsole, or Chrome DevTools' *Memory* tab). A steadily climbing ramp on the memory graph is the telltale signature of a memory leak.
:::

::: info 🧪 Reflection Exercise
Open your browser console and run: `function f() { return f(); } f();`. What error message do you get, and how many milliseconds did it take to "crash"? Next, think about this: would you test a backend server expected to run non-stop for 30 days differently from a desktop utility closed right after each use? Which type of error becomes far more dangerous in the first scenario?
:::

---


<InteractiveChallenge id="it-s5-2" />

## Chapter 6: The Software Lifecycle — From Source Code to Distribution 🚀

::: info 🧠 Perspective
We have traced the journey of a single instruction: from text written by a programmer, through a compiler or virtual machine, all the way down to the processor's transistors. Yet in the real world, a software product is never a single file compiled once. It involves millions of lines of code, dozens or hundreds of developers working concurrently, third-party libraries, automated tests, servers, and updates shipped multiple times a day. How does code get from a developer's laptop onto your phone? Through what we call the **Software Lifecycle**.
:::

### 6.1 Source Code and Version Control (Git)

The very first step is not compilation—it is **collaboration**.

- **Source code** lives in a **Repository** managed by a version control system. The undisputed industry standard is **Git** (created in 2005 by Linus Torvalds, the same engineer who created the Linux kernel), typically hosted on platforms such as GitHub, GitLab, or Bitbucket.
- **Commit:** Every saved change receives a unique identifier, an author, a timestamp, and a commit message. This makes it possible to walk through the project's entire history step by step and revert any mistake.
- **Branch:** Each developer builds a new feature on an isolated branch without disturbing the main codebase (`main`).
- **Pull Request / Merge Request:** Before changes are merged into the main branch, they undergo peer review (*Code Review*) and automated testing.

### 6.2 Build — Turning Code into a Product

A **Build** is the automated process that turns raw source code into an installable package called an **Artifact**.

- **Dependency management:** Almost no modern application is written from scratch. It relies on hundreds of external libraries (*dependencies*), automatically fetched by package managers and build tools like **Maven** or **Gradle** (Java), **npm** (JavaScript), or **pip** (Python).
- **Compilation:** The translation stage we explored in Chapters 2 and 3.
- **Packaging:** The output is an artifact: a `.jar` or `.war` file for Java, an `.exe` or `.msi` installer for Windows, an `.apk` or `.aab` bundle for Android, or a **Docker image** bundling the application together with its entire runtime environment.
- **Versioning:** Every artifact is stamped with a version number, typically following **Semantic Versioning** (`MAJOR.MINOR.PATCH`, e.g., `2.4.1`):
  - **MAJOR:** Breaking changes incompatible with previous versions.
  - **MINOR:** Backward-compatible new features.
  - **PATCH:** Backward-compatible bug fixes.

### 6.3 The CI/CD Pipeline — The Automated Assembly Line

In the past, a new software release went out once every few months, following a long, stressful manual integration phase. Today, companies like Amazon, Netflix, and Google ship new code to production thousands of times a day. Their secret: the **CI/CD pipeline**.

- **CI (Continuous Integration):** On every commit or Pull Request, an automation server (Jenkins, GitHub Actions, GitLab CI) automatically checks out the code, runs the build, and executes the entire automated test suite. If even a single test fails, the pipeline "turns red" and blocks the change.
- **CD (Continuous Delivery / Deployment):** The validated artifact is automatically deployed across progressive environments:
  - **DEV:** The development environment, updated constantly.
  - **QA / TEST:** The dedicated environment for testers.
  - **STAGING (Pre-production):** A mirror image of the real production environment.
  - **PRODUCTION:** The live environment serving real customers.
- **The golden rule of the single artifact:** **The exact same artifact** (the identical binary file with the identical version number) is promoted from one environment to the next. You never recompile a separate build for production. That guarantees that what was tested is strictly identical to what reaches the customer.

![Fig. 9 — The CI/CD pipeline: the journey of code from commit to end user](/images/sessions/it-made-easy/s5/fig09_cicd_pipeline.png)
<span class="image-caption">**Fig. 9** — The CI/CD pipeline: the journey of code from commit to end user:</span>

- **Commit / Pull Request:** The developer pushes a change to the repository.
- **Build:** Fetching dependencies, compiling code, and packaging the artifact.
- **Automated tests:** Unit tests → integration tests → end-to-end (E2E) tests.
- **Quality Gates:** Code coverage, security, and static quality checks. If any gate fails, the pipeline halts.
- **Environment deployments:** DEV → QA → STAGING → PRODUCTION.
- **Monitoring and feedback:** Production errors and telemetry flow back to the team, kicking off the next cycle.

### 6.4 Distribution — How Software Reaches the User

The final delivery step depends on the type of application:

- **Web applications and cloud services:** New code is deployed onto servers, so users automatically receive the latest version the next time they refresh the page. To minimize risk, engineering teams rely on rollout strategies such as:
  - **Blue-Green Deployment:** Two identical production environments run side by side; live traffic is switched instantaneously from the old version ("Blue") to the new one ("Green"), and can be switched right back just as fast if needed.
  - **Canary Release:** The new version is initially rolled out to a tiny slice of users (e.g., 5%). If health metrics look good, traffic gradually ramps up to 100%.
  - **Feature Flags:** New features ship inside the codebase hidden behind a runtime "toggle" that can be flipped on or off without redeploying.
- **Mobile applications:** The artifact is submitted to Apple's App Store or Google Play, where it undergoes review. Because users update apps at their own pace, multiple versions coexist in the wild at any given time.
- **Desktop applications:** Downloadable installers paired with auto-update mechanisms (Windows Update, or silent background updates in Chrome and Visual Studio Code).

::: tip 💡 QualiAdept Analogy: "The Car Factory"
Picture a modern automobile factory:

- **Engineering blueprints** (source code) are stored in a central archive tracking every revision (Git). Each engineer works on their own component using a copy of the blueprint (branch).
- **External suppliers** deliver wheels, seats, and electronics (dependencies).
- **The assembly line** (Build) turns blueprints and parts into a finished car stamped with a unique serial number (artifact version).
- **Quality control stations** (automated tests and Quality Gates) test the brakes, airbags, and emissions. If any check fails, the car is pulled off the line.
- **Dealership showrooms** (staging and production environments) receive **the exact same car** that passed inspection—never a car hastily assembled on the side.
- **Safety recalls** (hotfixes) happen whenever customers uncover a defect that slipped past quality control.
:::

::: warning 🕵️ The Tester's Eye: QA's Place in the Pipeline and "Shift-Left"
The modern software lifecycle has fundamentally reshaped the tester's role:

- **Shift-Left Testing:** The later a bug is discovered, the more expensive it becomes to fix. A bug caught during Code Review costs a few minutes; that same bug discovered in production can cost days of firefighting, lost customers, and damaged reputation. That is why modern testers get involved **right from the start**: reviewing requirements, writing acceptance criteria, and automating tests that run inside the pipeline.
- **Automated tests are the pipeline's "gatekeepers":** The tests you write in Selenium, Playwright, or REST Assured execute on every commit. An unstable (*flaky*) test that fails randomly stalls the entire engineering team, while a test that always passes even when the app is broken creates a false sense of security. Both are equally dangerous.
- **Always record the version:** Before filing a bug report, note down the **exact** artifact version and environment where you reproduced it (e.g., `v2.4.1-build.387`, QA environment). A bug report without a version forces the developer to guess.
- **Post-deploy Smoke Testing:** Right after every deployment to a new environment, a brief suite of critical tests (login, search, checkout) quickly confirms the application is alive and healthy before deeper testing begins.
:::

::: info 🧪 Reflection Exercise
Open the settings of an app you use daily on your phone (WhatsApp, your banking app, Spotify) and look for the *About* section. What version number do you see? Try interpreting it using Semantic Versioning rules. If you discovered a bug in that app, why would that version number be the very first piece of information to include in your bug report?
:::

---

::: tip 🔬 Continue on the bench: the Embedded & HIL Lab
Here you saw how it works. In the [Embedded & HIL Lab](/en/sessions/embedded-hil/syllabus) you measure and test the same things on a real board (lessons in Romanian):

- [Session 25: ESP-IDF, building and flashing the first program](/en/sessions/embedded-hil/session-25)
:::

## Bonus Chapter: When Compilation and Execution Break the World — Famous Bugs in Software History 🐛

### 1. The Rocket That Obeyed a Single Character (Mariner 1 — 1962)

On July 22, 1962, NASA launched **Mariner 1**, America's first spacecraft mission to Venus. Nearly five minutes after liftoff, the rocket veered dangerously off course, forcing the Range Safety Officer to issue a self-destruct command mid-flight. Total loss: roughly $18.5 million (in 1962 dollars).

- **The cause:** A transcription error in the guidance software specification. A mathematical formula for calculating velocity was missing a single overbar above a symbol (the bar indicating that raw radar readings should be **smoothed/averaged** over time). Without it, the software reacted violently to normal, tiny velocity fluctuations, issuing wild steering corrections.
- **The lesson:** A compiler translates **strictly** what you tell it, never what you meant to say. The code was syntactically valid, yet logically flawed. Science-fiction author Arthur C. Clarke later dubbed it "the most expensive hyphen in history."

![Photo 7 — Launch of the Atlas-Agena rocket carrying the Mariner 1 probe from Cape Canaveral on July 22, 1962](/images/sessions/it-made-easy/photos/s5_mariner1.jpg)
<span class="image-caption">**Photo 7** — Launch of the Atlas-Agena rocket carrying the Mariner 1 probe from Cape Canaveral on July 22, 1962. Minutes later, the rocket had to be destroyed due to an error in its guidance software. Source: NASA, Wikimedia Commons, public domain.</span>

### 2. The Line of Code That Crashed an Entire Country's Phones (AT&T — 1990)

On January 15, 1990, **AT&T**'s long-distance telephone network across the United States went down for roughly nine hours. Over 50 million calls failed to connect.

- **The cause:** A software update rolled out a few weeks earlier to all 114 switching centers in the network. Written in C, the program contained a misplaced `break` statement inside a `switch` block nested within a loop. Whenever a switch briefly reset and notified its neighbors, that `break` caused execution to skip an essential variable assignment, corrupting memory. Neighboring switches crashed upon receiving the follow-up traffic, reset themselves, and cascaded the fault across every switch—paralyzing the entire nationwide network.
- **The lesson:** A single flawed line of code deployed simultaneously to every node can trigger a cascading meltdown. Preventing this exact scenario is why teams today use **Canary Releases** from Chapter 6.

### 3. The 11-Line Package That "Broke the Internet" (left-pad — 2016)

In March 2016, thousands of JavaScript projects worldwide—including builds at major tech companies like Facebook and Netflix—suddenly began failing to build.

- **The cause:** Following a naming dispute over another package, an independent developer unpublished all of his packages from the **npm** registry. Among them sat **left-pad**, a tiny **11-line** utility library that padded strings with leading spaces. Thousands of other libraries (including popular build tools like Babel) depended on it transitively. Once it vanished, every build attempting to fetch it crashed immediately.
- **The fix:** In an unprecedented move, npm administrators restored the unpublished package version and changed registry policies so widely depended-upon packages could no longer be abruptly deleted.
- **The lesson:** Modern software is a towering pyramid of dependencies. Your own application code might be rock-solid, yet its build relies on hundreds of tiny pieces written by strangers.

::: tip 💡 QualiAdept Analogy: "The Jenga Tower"
Picture modern software as a giant Jenga tower. The blocks at the very top (your application) rest upon hundreds of smaller blocks you rarely even see (third-party libraries, compilers, virtual machines, operating systems). You can build the finest top floor in the world, yet if someone pulls out one tiny block near the bottom, the entire tower wobbles.
:::

::: warning 🕵️ The Tester's Eye: How to Prevent These Disasters
- **Test logic, not just syntax:** Code that compiles cleanly is not necessarily correct code. Functional testing verifies that the program does what it **should**, not merely that it boots up.
- **Test error recovery (Resilience Testing):** What happens when a service restarts? Or when it receives malformed or unexpected messages from a neighboring service? AT&T's outage proved that the deadliest bugs often lurk inside **error-handling code**—the code executed least frequently and therefore tested least thoroughly.
- **Pin dependency versions:** Lockfiles (`package-lock.json`, `yarn.lock`, `poetry.lock`) guarantee that today's build installs the exact same dependency versions as yesterday's build. Whenever a build "breaks on its own" without a single code change, an updated or missing dependency is frequently the culprit.
:::

::: info 🧪 Reflection Exercise
If you have a JavaScript project on your computer (for example, a Playwright test suite), open `package.json` and count how many direct dependencies are listed. Then open the `node_modules` folder and see how many folders live inside it. Why do you think the gap between those two numbers is so huge? How many unknown authors have you unknowingly "hired" into your project?
:::


<InteractiveChallenge id="it-s5-3" />
