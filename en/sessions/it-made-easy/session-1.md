# Session 1: The Processor (CPU) - Architecture and Execution

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/it-made-easy/session-1-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
</div>

---

## Chapter 1: The Transistor - The Switch That Changed the World ⚡

::: info 🧠 Perspective
If you want to understand how a computer works, you have to forget about screens, mice, and applications. You need to go down to the microscopic level, where everything is about electricity. The "magic" of technology begins with a tiny component called the Transistor.
:::

### 1.1 What Is a Transistor?

Imagine a light switch on the wall. It has two states: **On (1)** or **Off (0)**.

A transistor is essentially the exact same thing, with three major differences:

- **Size:** It is so small that billions of transistors fit on an area the size of a fingernail.
- **Speed:** It can switch on and off billions of times in a single second.
- **Control:** It doesn't need a human finger to press it; it is activated using another electrical pulse.

![Fig. 1 — The transistor as an electrically controlled switch](/images/sessions/it-made-easy/s1/fig01_tranzistor.png)
<span class="image-caption">**Fig. 1** — The transistor as an electrically controlled switch:</span>

- **Source and Drain:** The two ends between which current can potentially flow.
- **Gate:** The electrical "button": with no voltage applied to the gate, the channel is closed and no current flows (0).
- **ON State:** A small voltage applied to the gate opens a conductive channel in the silicon, allowing current to flow (1).
- **Key Idea:** One electrical signal controls another electrical signal, with no moving parts whatsoever.

### 1.2 How Do We Turn Current into Logic?

A single transistor can't do much on its own. But if we connect two transistors together, we can create a logical rule.

- *Example:* "If transistor A is on **AND** transistor B is on, then let the current pass through." This is ground zero of computer science. By combining billions of such "switches," we can represent anything: a letter, a color in a photo, or a sound.

### 1.3 Silicon - The "Magic" Material

Transistors are made of **Silicon** (which is found in sand). Silicon is a *semiconductor*.

- **Special property:** In its natural state it does not conduct electricity, but if we add certain chemical impurities to it, we can make it conduct electricity only when we want it to. This ability to control electricity is what enables the machine to "think."

![Photo 1 — A replica of the first working transistor in history](/images/sessions/it-made-easy/photos/s1_transistor_replica.jpg)
<span class="image-caption">**Photo 1** — A replica of the first working transistor in history, built in December 1947 at Bell Labs by John Bardeen, Walter Brattain, and William Shockley (Nobel Prize in Physics, 1956). The original was palm-sized; today, a transistor measures just a few nanometers. Source: Mister rf, Wikimedia Commons, CC BY-SA 4.0 license.</span>

::: tip 💡 QualiAdept Analogy: "The Water Dam"
Imagine a canal with water flowing through it.

- The canal has a gate (the Transistor).
- If the gate is raised, the water flows through (Signal 1).
- If the gate is lowered, the water stops (Signal 0).

Now imagine a massive system with billions of these interconnected gates. Opening one gate determines whether water reaches the next gate. Through this game of "water flows / water stops," we can create complex code. A computer is nothing more than an incredibly complex hydraulic system—except instead of water, we use **electrons**.
:::

::: warning 🕵️ The Tester's Eye: Why Do They Fail?
Transistors are so tiny that they can be affected by temperature or even cosmic radiation.

- If a transistor gets "stuck" in the Off (0) state, the final calculation will be wrong.
- In modern processors, if a transistor measuring just a few nanometers burns out due to excessive heat, the entire circuit can become unusable. That is why CPU cooling is not merely an option, but a vital necessity for maintaining accurate logic.
:::

::: info 🧪 Reflection Exercise
Think about a lightbulb in your house. If you had 8 lightbulbs and could turn them on and off in different combinations, how many distinct "messages" could you send to a neighbor across the street?

*(The answer is 256 different combinations—this is the foundation of a Byte, which we will study later).*
:::

---

## Chapter 2: Von Neumann Architecture - The Foundation of Every Modern Computer 🏗️

::: info 🧠 Perspective
Until the mid-1940s, computers were physically "programmed." If you wanted the machine to perform a different calculation, you had to move cables, flip switches, and rebuild circuits. Everything changed thanks to mathematician John von Neumann, who proposed a model so efficient that it is still used today in your smartphone, your laptop, and NASA's supercomputers.
:::

### 2.1 The Revolution: The "Stored-Program Concept"

Von Neumann's greatest innovation was the idea that **instructions** (what the computer needs to do) and **data** (the numbers it works with) can be stored in the exact same place: **Memory**.

Before him, the program was "hardwired" (fixed in wires). After him, the computer became a universal machine: give it a set of math instructions, and it becomes a calculator; give it text instructions, and it becomes a word processor.

![Photo 2 — Two of the ENIAC computer's programmers preparing it for the February 1946 public demonstration](/images/sessions/it-made-easy/photos/s1_eniac.jpg)
<span class="image-caption">**Photo 2** — Two of the ENIAC computer's programmers preparing it for the February 1946 public demonstration. To change the program, ENIAC had to be manually "rewired"—the exact problem that the Von Neumann architecture solved. Source: U.S. Army, Wikimedia Commons, public domain.</span>

![Photo 3 — John von Neumann](/images/sessions/it-made-easy/photos/s1_von_neumann.jpg)
<span class="image-caption">**Photo 3** — John von Neumann (1903–1957), the mathematician who described the stored-program computer architecture in 1945, pictured on his Los Alamos ID badge (circa 1944). Source: Los Alamos National Laboratory, Wikimedia Commons, free to use with attribution.</span>

### 2.2 The 5 Fundamental Components

The Von Neumann architecture defines a system made up of 5 parts that communicate with one another:

- **Central Processing Unit (CPU):** The heart of the system (detailed in the following chapters).
- **Memory Unit:** Where instructions and data are kept (RAM).
- **Input Unit:** How we "talk" to the machine (Keyboard, Mouse, Sensors).
- **Output Unit:** How the machine answers us (Monitor, Printer, Speakers).
- **Buses:** The data "cables" or highways that connect all these parts together.

![Fig. 2 — The 5 components of the Von Neumann architecture](/images/sessions/it-made-easy/s1/fig02_von_neumann.png)
<span class="image-caption">**Fig. 2** — The 5 components of the Von Neumann architecture:</span>

- **CPU:** The Control Unit, ALU, and registers, which execute instructions.
- **Memory:** Stores both program instructions and data in the same place.
- **Input and Output:** The channels through which humans communicate with the machine and vice versa.
- **Bus:** The shared "highway" along which all information travels; because there is only one, it becomes the system's bottleneck.

### 2.3 The Von Neumann Bottleneck

Brilliant as it is, this architecture has a famous weakness. Because instructions and data travel along the same "highway" (bus) between memory and the processor, they cannot pass through at the same time.

- **The Problem:** The processor is much faster than memory. Often, the "brain" sits idle, waiting for data to arrive from memory.
- **The Modern Solution:** This led to the invention of **Cache** memory—which we will discuss in Session 2—to shorten this waiting time.

::: tip 💡 QualiAdept Analogy: "The Carpentry Workshop"
Imagine a very well-organized carpentry workshop:

- **The Carpenter (CPU):** The one who actually performs the work.
- **The Workbench (Registers):** Where they hold the piece currently being sanded right now.
- **The Materials Shelf (RAM Memory):** Here they find both the **wooden planks** (Data) and the **instruction manual** (Program).
- **The Service Door (Input/Output):** Raw lumber comes in through here, and finished furniture goes out through here.

**Von Neumann's Magic:** Previously, if the carpenter wanted to build a chair instead of a table, they had to tear down the workshop and rebuild it. In the Von Neumann model, they simply close the manual "How to Build a Table" and open the manual "How to Build a Chair." The workshop stays the same; only the instructions in memory change.
:::

::: warning 🕵️ The Tester's Eye: Where Do System Errors Occur?
Because data and instructions live in the same memory, a severe programming error can cause the processor to "confuse" data with instructions.

- **Example:** If a program accidentally writes data over the area where instructions are stored, the processor will try to "execute" a phone number or an image as if it were a command. That is the moment an application suddenly closes (Crashes) or the infamous "Blue Screen of Death" appears. A good tester verifies that the program respects memory boundaries!
:::

::: info 🧪 Reflection Exercise
Think about an ATM (cash machine).

- What represents the **Input**?
- What represents the **Data** in memory?
- What represents the **Instructions** (the Program)?
- What does the **Output** look like?

*Notice how the exact same "box" can perform a cash withdrawal, a PIN change, or a balance inquiry simply by switching the instruction manual in its memory.*
:::

---


<InteractiveChallenge id="it-s1-1" />

## Chapter 3: Internal Units - ALU and CU (The Calculator and the Manager) ⚙️

::: info 🧠 Perspective
If we open up a modern processor, we find an extremely dense structure, yet everything boils down to two major departments working in perfect symbiosis: the ALU (which does the heavy lifting) and the CU (which knows what work needs to be done). Without this division of labor, the processor would be either a genius without direction or a manager without a crew.
:::

### 3.1 ALU (Arithmetic Logic Unit) - "The Mathematician Worker"

The ALU is the heart of execution. Everything that counts as computation in the digital universe happens here. It knows how to perform two types of operations:

- **Arithmetic Operations:** Additions, subtractions, multiplications, and divisions.
  - *The QualiAdept Secret:* In reality, at the bit level, the ALU only knows how to perform **addition**. Subtraction is addition with negative numbers, and multiplication is repeated addition. Everything is reduced to its simplest form for maximum speed.
- **Logical Operations:** Comparisons such as "Is A greater than B?", "Are the two values equal?", or **AND, OR, NOT** operations.
  - These are the "decisions" the computer makes. For example: "IF the entered password IS EQUAL TO the saved password, THEN grant access."

### 3.2 CU (Control Unit) - "The Orchestra Conductor"

The Control Unit does not perform calculations. Its role is to manage data traffic and issue orders. It is "the brain of the brain."

- **Interpretation:** The CU receives the instruction from memory (Fetch) and "translates" it (Decode). It understands whether the bit pattern 0110 means "add" or "delete."
- **Synchronization:** It sends electrical signals to the ALU, Memory, or Input/Output devices to tell them when to act.
- **Flow Management:** It decides which instruction needs to be executed next.

![Fig. 3 — Collaboration between the Control Unit and the ALU](/images/sessions/it-made-easy/s1/fig03_alu_cu.png)
<span class="image-caption">**Fig. 3** — Collaboration between the Control Unit and the ALU:</span>

- **CU:** Reads and decodes the instruction, then tells the ALU which operation to perform.
- **ALU:** Receives the operands (A = 25, B = 17), executes the operation, and produces the result (42).
- **Flags:** Special bits that describe the result: zero, carry, overflow, negative.
- **Clock:** Each pulse of the clock synchronizes one step of this collaboration.

### 3.3 The Internal Clock (The System Clock)

The ALU and CU do not work chaotically. They are synchronized by a **Quartz Oscillator** (the system clock).

- Every "tick" of the clock is an opportunity for the CU to issue an order and for the ALU to perform a calculation.
- When we talk about a 3.6 GHz processor, we are talking about a "conductor" issuing 3.6 billion orders per second.

![Photo 4 — Microscope photograph of the silicon chip](/images/sessions/it-made-easy/photos/s1_die_shot.jpg)
<span class="image-caption">**Photo 4** — Microscope photograph of the silicon chip (die) of the Hitachi HD61700 microprocessor, used in the Casio PB-1000 pocket computer. The regular grid areas are memory arrays and registers; the "irregular" areas are control logic and execution units. Source: Piotr433, Wikimedia Commons, public domain (CC0).</span>

::: tip 💡 QualiAdept Analogy: "The Construction Site"
Imagine a construction site where a complex house is being built:

- **The ALU is the Worker.** They hold the tools, hammer the nails, and carry the bricks. They are the only one producing physical results. If you hand them two planks and say "join them," they get it done.
- **The CU is the Chief Engineer.** They stand holding the house blueprint (the Program). They never touch a trowel, yet they tell the Worker: "Now take brick A and place it on top of B." They also tell the crane operator (Input/Output) when to bring in new materials.

**The Magic:** If the Engineer (CU) misreads the blueprint, the Worker (ALU) will build a crooked wall without asking questions. The Worker is flawless, but blindly "obeys" the signals received.
:::

::: warning 🕵️ The Tester's Eye: Where Do Calculation Errors Occur?
In testing, ALU-related errors are rare (processors seldom get math wrong), whereas **CU** (logic) errors are common.

- **Race Conditions:** When the CU tries to issue orders faster than the ALU can execute them, or when two processes fight over the same resource.
- **Overclocking:** If you force the Clock to beat too fast, the Engineer shouts orders so rapidly that the Worker (ALU) starts dropping tools or laying bricks crookedly due to the speed. The result? An unstable system or corrupted data.
:::

::: info 🧪 Reflection Exercise
Imagine you want to calculate the average of two grades (10 and 8).

- What instructions must the **CU** give? (e.g., Fetch grade 1, Fetch grade 2, Tell the ALU to add them, Divide by 2).
- What actual calculation does the **ALU** perform?

*Do you see now why, even for a simple average, the "worker" and the "engineer" have to collaborate closely?*
:::

---

## Chapter 4: Registers - Ultra-Fast Memory Right Next to the "Heart" ⚡

::: info 🧠 Perspective
In the previous chapters, we saw that data sits in Memory (RAM) and gets processed in the ALU. However, there is a speed problem: RAM is "far away" from the processor. To perform instantaneous calculations, the processor needs tiny yet unbelievably fast internal memory. These are the Registers.
:::

### 4.1 What Is a Register?

A register is a temporary storage location built **directly inside the processor**.

- **Speed:** It is the fastest form of memory in the entire digital universe. Accessing a register takes fractions of a nanosecond.
- **Capacity:** It is extremely small. A register typically stores only a single number or a single instruction (32 or 64 bits).
- **Role:** It holds the exact data that the ALU is processing **in this very microsecond**.

### 4.2 The 5 "Star" Registers (The Processor's Bodyguards)

Although there are many registers, a few are essential to understanding how the "magic" works:

- **PC (Program Counter):** Holds the memory address of the **next** instruction. It acts like a finger always pointing to where you left off in a book.
- **IR (Instruction Register):** Holds the instruction being executed **right now** (after it has been fetched from RAM).
- **ACC (Accumulator):** The "scoreboard." This is where the ALU deposits the result of each intermediate calculation.
- **MAR (Memory Address Register):** Holds the RAM address from which we want to read or to which we want to write data.
- **MDR (Memory Data Register):** The "container" holding the actual data that has just arrived from RAM or is about to be sent to RAM.

![Fig. 4 — The 5 "star" registers during a memory read](/images/sessions/it-made-easy/s1/fig04_registre.png)
<span class="image-caption">**Fig. 4** — The 5 "star" registers during a memory read:</span>

- **PC:** Points to the address of the next instruction (here 0x0104).
- **MAR and MDR:** MAR sends the address to RAM, and MDR receives the contents stored at that address.
- **IR:** Holds the fetched instruction ("ADD R1, 5") while it is being decoded and executed.
- **ACC:** Holds the intermediate result calculated by the ALU.

### 4.3 The Speed Hierarchy: Why Not Build Everything Out of Registers?

If registers are so fast, why do we still need RAM or SSDs?

- **Cost:** A single register bit is extremely expensive to manufacture (it takes up substantial space on the silicon crystal).
- **Space:** If we built a computer purely out of registers to get 8 GB of storage, the processor would be the size of a building and consume as much electricity as an entire city.

::: tip 💡 QualiAdept Analogy: "The Chef and Their Pockets"
Let's return to our kitchen analogy:

- **Storage (SSD) is the Pantry:** Far away and spacious, but you have to walk all the way there (Slow).
- **RAM is the Countertop:** Closer at hand, fitting plenty of ingredients on it (Medium speed).
- **Registers are the Chef's Hands and Pockets:**
  - If the chef is chopping an onion, the onion is in their **hands** (Data register).
  - If they need salt right away, they pull it from their **pocket** (Another register).
  - They can't fit 10 kg of potatoes in their pockets, but they can hold the exact pinch of salt needed for the spoonful they are stirring **right now**.

**The Magic:** The processor only "thinks" with what it holds in its hands (Registers). If it needs something from the countertop (RAM), it must put down what is in its hands and make a swap.
:::

::: warning 🕵️ The Tester's Eye: "Overflow" and Data Corruption
In testing, one of the most notorious errors is **Integer Overflow**.

- **How it happens:** Every register has a fixed size (e.g., 8 bits can hold a maximum value of 255).
- **The error:** If you tell the processor to add 1 to the number 255 inside an 8-bit register, it won't become 256 (because there is no room); instead, it will "wrap around" back to **0**.
- **The impact:** Imagine a video game where your score hits the maximum and suddenly resets to 0, or a banking system where a huge sum turns negative due to register limits. A good tester always checks what happens at boundary values!
:::

::: info 🧪 Reflection Exercise
If your processor is 64-bit, that means its "hands" (registers) can grab a chunk of information 64 binary digits long in a single move.

- *Why do you think a 64-bit system is faster than a 32-bit one for complex calculations?*
:::

---

## Chapter 5: The Instruction Cycle (Fetch-Decode-Execute) 🔄

::: info 🧠 Perspective
So far, we have seen the "parts" (ALU, CU, Registers) and the "blueprint" (Von Neumann). Now it is time to see how everything works in motion. The Instruction Cycle is the heartbeat of every computer. Whether you are writing an email, watching a movie, or sending a rocket to the Moon, the processor repeats the exact same set of steps endlessly.
:::

### 5.1 The Three Fundamental Stages (Plus One)

Every software instruction goes through a mandatory circuit before producing an effect. Even though it happens in nanoseconds, the process is strictly structured:

**A. Fetch (Retrieving)**

The processor needs to find out what it has to do.

- The Control Unit (**CU**) checks the **Program Counter (PC)** to find the memory address of the next instruction.
- The address is sent across the bus to RAM.
- RAM sends back the contents of that address, which are stored in the **Instruction Register (IR)**.
- The PC increments (increases by 1) so it is ready for the next instruction.

**B. Decode (Interpreting)**

The instruction arriving from memory is just a string of bits (e.g., 01101010).

- The **Control Unit** analyzes this code.
- It translates the bits into specific electrical signals.
- *Example:* "Code 0110 means: Take the number in Register A and add it to the one in Register B."

**C. Execute (Running)**

This is the moment when the mathematical or logical "magic" happens.

- The Control Unit sends the signals to the **ALU**.
- The ALU performs the operation (addition, comparison, etc.).
- If additional data from RAM is needed, it is fetched now.

**D. Store (Writing Back - Optional)**

The result of the calculation is saved so it can be used later.

- The result in the **Accumulator (ACC)** is sent back to RAM or stays in a register for the next step.

![Fig. 5 — The Fetch–Decode–Execute–Store instruction cycle](/images/sessions/it-made-easy/s1/fig05_fetch_decode_execute.png)
<span class="image-caption">**Fig. 5** — The Fetch–Decode–Execute–Store instruction cycle:</span>

- **Fetch:** The instruction at the address in the PC is brought from RAM into the IR.
- **Decode:** The Control Unit interprets the instruction's bits.
- **Execute:** The ALU performs the calculation or the processor executes a jump.
- **Store:** The result is saved; the PC advances to the next instruction and the cycle repeats.

::: tip 💡 QualiAdept Analogy: "The Sushi Master and the Recipe"
Imagine an ultra-fast sushi master working in a restaurant:

- **Fetch:** The master looks at the order ticket list (RAM) and reads the first ticket: "Order #45."
- **Decode:** They check their recipe manual (CU) and understand that #45 means "Salmon Nigiri." They realize they need a knife, rice, and fish.
- **Execute:** They slice the fish, shape the rice, and combine them (ALU). This is the actual hands-on work.
- **Store:** They place the piece of sushi on the plate, ready to be picked up by the waiter (Output/Memory).

**The Secret:** The master does this so fast that, to an outside observer, plates seem to appear on the counter instantaneously. Yet they never skip the step of reading the recipe!
:::

::: warning 🕵️ The Tester's Eye: Infinite Loops and "Lag"
In testing and debugging, understanding this cycle helps us identify serious issues:

- **Infinite Loop:** Occurs when the instruction at step 100 tells the PC to jump back to step 50, and at step 50 there is no exit condition. The processor will execute the exact same steps forever, "freezing" the application.
- **CPU Bottleneck:** If instructions are overly complex (Execute takes a long time) or fetching them from RAM (Fetch) is slow, the processor stalls. As a tester, you notice this when CPU load sits at 100%, yet the application's interface is unresponsive.
:::

::: info 🧪 Reflection Exercise
Think about a video game. When you press the "Jump" key, the processor must run through this cycle:

- **Fetch:** Reads the code for "Check key."
- **Decode:** Understands that key X is pressed.
- **Execute:** Calculates the character's new position on the screen.
- **Store:** Saves the new position in memory so the graphics card can draw it.

*If your processor runs at 3.0 GHz, how many times can it complete this entire cycle in a single second for your character?*
:::

---


<InteractiveChallenge id="it-s1-2" />

## Chapter 6: Clock Speed, Cores, and Threads 🚀

::: info 🧠 Perspective
So far, we have studied a processor as if it were a single entity doing one thing at a time. Yet the modern world demands that a computer play music, download a file, run an antivirus scan, and render a game—all simultaneously. To achieve this, engineers turned to two strategies: increasing raw speed (Clock Speed / Frequency) and multiplying the working hands (Cores and Threads).
:::

### 6.1 Frequency (Clock Speed) - The Pace of the Steps

Frequency, measured in **Hertz (Hz)**, represents the number of Fetch-Decode-Execute cycles a processor can complete in one second.

- **1 Hz** = 1 cycle per second.
- **3.5 GHz** = 3,500,000,000 (3.5 billion) cycles per second.

**The Physical Limit:** Why don't we have 100 GHz processors? Because of heat. The faster transistors switch on and off, the more heat they generate. Beyond a certain barrier (around 5 GHz for standard silicon), the processor would melt almost instantly. That is why the industry shifted from "faster" to "more."

### 6.2 Cores - More Physical Workers

A **Core** is essentially a complete processor (with its own ALU, CU, and registers) integrated onto the same silicon die.

- **Single-core:** A single worker. To handle two tasks, it has to jump rapidly back and forth between them (Multitasking via context switching).
- **Multi-core (Dual, Quad, Octa-core):** Multiple physical workers capable of processing completely different tasks at the exact same moment (True parallelism).

### 6.3 Threads - Fine-Grained Efficiency

A **Thread** (thread of execution) is a virtual unit. Technologies like *Hyper-Threading* (Intel) or *SMT* (AMD) allow a single physical core to behave as if it were two logical cores.

- **How does it work?** While one thread waits for data to arrive from RAM (the Fetch step), the core doesn't sit idle; it uses those free nanoseconds to process instructions from a second thread.
- *The Result:* A processor with 8 cores and 16 threads can manage data flow more efficiently by eliminating idle time.

![Fig. 6 — Single-core, multi-core, and Hyper-Threading](/images/sessions/it-made-easy/s1/fig06_nuclee_threads.png)
<span class="image-caption">**Fig. 6** — Single-core, multi-core, and Hyper-Threading:</span>

- **Single-core:** Tasks alternate rapidly, but never truly run simultaneously.
- **Multi-core:** Each task gets its own "worker": true parallelism.
- **Hyper-Threading / SMT:** A physical core fills one thread's idle time (waiting on RAM, shown as hatched areas) with work from another thread.

::: tip 💡 QualiAdept Analogy: "The Multi-Chef Kitchen"
Let's return to our sushi restaurant to clarify the differences:

- **Frequency (Clock Speed):** How fast a single chef moves their hands. Move faster, finish the order faster.
- **Cores:** The number of chefs in the kitchen. If you have 4 chefs (Quad-core), you can prepare 4 sushi platters simultaneously.
- **Threads (Hyper-Threading):** Imagine one chef with two orders in front of them. While the rice for the first order is cooking (waiting for data from RAM), the chef slices fish for the second order. They still only have two hands (one physical core), but they organize the work so well that it looks like they are preparing two platters at once.

**Watch out!** If a recipe cannot be split up (for instance, two chefs cannot peel the exact same carrot at the same time), having 100 chefs won't help. Some programs are "Single-threaded" and will run just as slowly on a 64-core processor.
:::

::: warning 🕵️ The Tester's Eye: "Race Conditions" and Deadlocks
In testing, the shift to multi-core brought a whole new category of bugs: **Concurrency Issues**.

- **Race Condition:** Happens when two cores try to modify the exact same piece of data at the same time.
  - *Example:* Core 1 reads a balance of $100 and wants to subtract 10. In that exact same millisecond, Core 2 also reads $100 and wants to add 50. If they are not synchronized, the final balance could end up being $90 or $150 instead of the correct $140.
- **Deadlock:** Thread A is waiting on Thread B, while Thread B is waiting on Thread A. The system "freezes" completely, even though CPU load isn't at 100%.
:::

::: info 🧪 Reflection Exercise
Open "Task Manager" (Windows - Ctrl+Shift+Esc) or "Activity Monitor" (Mac). Go to the Performance/CPU tab.

- How many physical **Cores** do you see?
- How many **Logical Processors / Threads** do you see?
- Observe the chart: are all cores used equally while you are simply browsing the web?

*You will notice that most of the time, several cores "sleep" while a single one handles the heavy lifting for the operating system.*
:::

---

## Chapter 7: Manufacturing Process (Nanometers) and Moore's Law 🔬

::: info 🧠 Perspective
If we scaled up a modern processor to the size of a city, we would see streets and structures more intricate than anything humanity has ever built. Yet this "city" is crafted onto a sliver of silicon the size of a fingernail. How do we manage to "draw" billions of transistors in such a tiny space? And how much further can we shrink them before the laws of physics stop us?
:::

### 7.1 Photolithography: How a Processor Is "Printed"

Processors are not assembled by robots piecing tiny parts together; they are "printed" using light.

- **The Process:** It starts with a disc of pure silicon (called a *wafer*), coated with a light-sensitive chemical substance.
- **UV Light:** Extremely precise ultraviolet light is projected through a mask (similar to a photographic stencil) onto the disc. The light "etches" the circuit pattern onto the silicon.
- **Etching:** The exposed areas are then chemically treated to carve out the channels through which electrons will flow.

### 7.2 What Do Nanometers (nm) Mean?

When you hear about a "7nm" or "5nm" process, the number refers to the approximate size of the transistor's components (specifically the gate through which current flows).

- **Comparative Scale:** One nanometer is one-billionth of a meter.
  - A strand of human hair is ~80,000 nm wide.
  - A virus is ~100 nm.
  - A modern transistor is ~5 nm (roughly the width of a few dozen silicon atoms lined up end to end).

**Why is smaller better?**

1. **Density:** More transistors in the same space = greater computing power.
2. **Efficiency:** Electrons travel a shorter distance = higher speed and lower power consumption.

### 7.3 Moore's Law

In 1965, Gordon Moore (co-founder of Intel) observed that the number of transistors on a chip roughly doubles every two years while costs drop.

- This is not a law of physics, but an observation that guided the industry for decades.
- **Today's Challenge:** We are approaching the "Atomic Wall." If we shrink transistors below 1–2 nm, electrons start "jumping" right through circuit walls due to quantum physics (a phenomenon called *Quantum Tunneling*), making the processor unpredictable.

![Fig. 7 — Transistor count in processors, 1971–2023](/images/sessions/it-made-easy/s1/fig07_legea_lui_moore.png)
<span class="image-caption">**Fig. 7** — Transistor count in processors, 1971–2023:</span>

- **Vertical axis:** Logarithmic scale—each step represents 10 times more transistors.
- **Dotted line:** The doubling every two years predicted by Gordon Moore.
- **Data points:** Real-world processors, from the Intel 4004 (2,300 transistors) to the Apple M3 Max (around 92 billion).

![Photo 5 — Intel 4004](/images/sessions/it-made-easy/photos/s1_intel4004.jpg)
<span class="image-caption">**Photo 5** — Intel 4004 (1971), the first commercial microprocessor: 2,300 transistors, a clock speed of 740 kHz, and a 10-micrometer (10,000 nm) manufacturing process. Source: Thomas Nguyen, Wikimedia Commons, CC BY-SA 4.0 license.</span>

![Photo 6 — Gordon Moore](/images/sessions/it-made-easy/photos/s1_gordon_moore.jpg)
<span class="image-caption">**Photo 6** — Gordon Moore, co-founder of Intel, in his office at the company's Santa Clara headquarters (2003). Source: Intel Free Press, Wikimedia Commons, CC BY-SA 2.0 license.</span>

::: tip 💡 QualiAdept Analogy: "Drawing on a Grain of Rice"
Imagine trying to write the entire history of the world onto a single grain of rice.

- At first, you use a **regular pen** (1970s technology). You can only fit a few words.
- Next, you use a **sewing needle** (the 1990s). Now you can fit several pages.
- Today, you use a **microscopic laser** that carves letters the size of molecules.

If you try to write even smaller, you reach the point where each letter is made of a single atom. Try to go smaller than that, and the atom splits or becomes unreadable. That is the physical limit humanity has reached with silicon.
:::

::: warning 🕵️ The Tester's Eye: "Binning" – Not All Chips Are Created Equal
Inside the fabrication plant, the process is so delicate that a single speck of dust can ruin a processor. Because of this, on the very same silicon disc (wafer), some chips come out flawless while others have minor defects.

- **The Binning Process:** Manufacturers test every single chip after production.
  - Those that hit high clock speeds without overheating become **Core i9** or **Ryzen 9**.
  - Those with a defective core or instability at high speeds are factory-limited and sold as **Core i5** or **i3**.
- **Takeaway for Testers:** Sometimes a performance "bug" isn't caused by software at all, but by the physical quality of the silicon (the so-called "Silicon Lottery").
:::

::: info 🧪 Reflection Exercise
Think back to a laptop from 10 years ago. It was thick, heavy, and the battery lasted 2 hours. Today's laptop is thin, powerful, and its battery lasts 15 hours.

- *What role did "nanometers" play in this transformation? What would have happened if we had stayed on the 2010 manufacturing process?*
:::


<InteractiveChallenge id="it-s1-3" />

::: tip 🔬 Continue on the bench: the Embedded & HIL Lab
Here you saw how it works. In the [Embedded & HIL Lab](/en/sessions/embedded-hil/syllabus) you measure and test the same things on a real board (lessons in Romanian):

- [Session 2: current, voltage and Ohm's law](/en/sessions/embedded-hil/session-2)
- Session 33: the MOSFET as a switch *(coming soon)*
- [Session 24: the ESP32-S3 chip, module and board](/en/sessions/embedded-hil/session-24)
:::

