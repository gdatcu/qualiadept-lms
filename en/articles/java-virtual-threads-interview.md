---
title: "One Property Turns On Virtual Threads. The Interview Starts After That."
description: "What changes after spring.threads.virtual.enabled=true: pinning on Java 21 vs 25, a JDK 25 benchmark (37.8 s vs 5.1 s), ScopedValue traps and the interview questions I ask."
ogImage: "/images/articles/java-virtual-threads-og-en.jpg"
---

# One Property Turns On Virtual Threads. The Interview Starts After That.

*What I want to hear after you turn virtual threads on, measured in a small lab on JDK 25.*

*Published by George Datcu • December 29, 2026 • 9 min read*

---

![Cover: spring.threads.virtual.enabled=true. One property turns on virtual threads. The interview starts after that. 37.8 s on a 20-thread pool vs 5.1 s on virtual threads, JDK 25](/images/articles/java-virtual-threads-01-cover-en.png)

I run technical interviews for Java and QA/Test Automation roles, around 200 candidates so far. Virtual threads come up more and more in the senior Java ones, partly because turning them on in Spring Boot takes one line:

```properties
spring.threads.virtual.enabled=true
```

That line is the easy part. What I want to hear about is what happens after you deploy it: what got faster, what didn't, what can still break, and how you'd know.

To check my own explanations, I built a small lab around them and had it run on JDK 25. The numbers and charts in this piece come from that lab, and I say below where they come from and what they don't prove.

If you'd rather click than read, the same ideas are in a free interactive lesson: **[Virtual threads, Java 21 → 25](https://gdatcu.github.io/career-radar-lab/lessons/java-virtual-threads/)**. It has step-throughs, a throughput simulator, a quiz and a 15-minute interview drill.

## What virtual threads actually change, in three lines

- **Blocking gets cheap.** A virtual thread that waits for I/O steps off its OS thread (the "carrier"), and its stack is kept on the heap until the answer arrives. A handful of carriers, one per CPU core by default, can keep thousands of waiting tasks in flight. They became final in Java 21 (JEP 444).
- **CPU work doesn't get faster.** If a task never waits, there's nothing to overlap. Eight cores are still eight cores.
- **Your downstream limits are still there.** The thread limit was just the first one you hit. The database pool, the partner's rate limit and the slow query are all still waiting behind it.

![Diagram: platform threads each hold an OS thread while waiting; virtual threads park on the heap and a few carriers serve thousands](/images/articles/java-virtual-threads-02-threading-models-en.png)
*The whole idea in one picture: a waiting virtual thread gives its OS thread back.*

Here's what that looks like step by step. Watch where A comes back.

![Diagram in four steps: A runs on carrier 1, parks during an HTTP call, carrier 1 runs C, A resumes on carrier 2](/images/articles/java-virtual-threads-03-mount-unmount-en.png)
*A virtual thread can resume on a different carrier. Code that assumes "same OS thread" breaks quietly.*

## The trap that made it to production: pinning

On Java 21, a virtual thread that blocked inside a `synchronized` block couldn't step off its carrier. It was "pinned", and the carrier sat blocked with it. With enough of those at once, a virtual-thread service quietly behaves like a fixed pool sized to your CPU count.

This wasn't only a theory. Netflix described Spring Boot 3 services on Java 21 that stopped serving traffic while the JVM stayed up. Four virtual threads were pinned inside `synchronized`, each waiting for the same lock, on a machine with exactly four carriers. The lock was already free. The thread next in line to take it was a fifth virtual thread, and it never got a carrier to run on. One lock, four carriers, nobody moving.

![Side by side: on JDK 21 to 23 all four carriers are pinned and the health check waits; on JDK 24 and 25 the threads park and carriers stay free. Class loading, class initialization and native callbacks still pin](/images/articles/java-virtual-threads-04-pinning-en.png)
*JDK 24 (JEP 491) freed `synchronized`. A few cases still pin on Java 25.*

JDK 24 fixed the `synchronized` case (JEP 491), and Java 25, the current LTS, includes that fix. It did **not** fix every case. A virtual thread still pins when it blocks while a class is being loaded or initialized (including waiting for another thread to finish initializing it), or when native code it called (JNI or the Foreign Function & Memory API) calls back into Java code that blocks. The old `-Djdk.tracePinnedThreads` flag is gone. The way to see pinning now is the JFR event `jdk.VirtualThreadPinned`. It's enabled in JFR's default settings with a 20 ms threshold, so it shows up as soon as you start a recording (for example with `-XX:StartFlightRecording`).

## What I saw when I built it

The lab is a price aggregator: 1,000 products, 3 suppliers, each call 100 to 400 ms (simulated with `sleep`, so this measures waiting, not real network behavior). Supplier B allows at most 50 calls at once. The run was on OpenJDK 25.0.5.1 in a cloud VM.

**Fixed pool of 20 platform threads: 37,805 ms. Virtual threads with B capped at 50: 5,102 ms.** That's 7.4 times faster.

![Bar chart: fixed pool 37.8 s, virtual threads 5.1 s, theoretical floor 5.0 s](/images/articles/java-virtual-threads-05-benchmark-en.png)
*Measured on JDK 25. The hatched bar is the best any design could do with supplier B capped at 50.*

Before anyone says it in the comments: a pool of about 150 platform threads, plus the same `Semaphore`, would get close to 5 seconds too. I ran a simulation that reproduces my 37.8-second run exactly: with 150 platform threads you get 5.3 seconds, with 100 you get 7.8, with 50 you get 15. Every thread waiting for supplier B's permit still holds a platform thread, so the right number depends on B's limit, B's latency and your traffic, and it moves when any of them does. The win isn't that virtual threads are faster. It's that I didn't have to pick 150. With virtual threads the pool size stops being a knob, and the real limit, supplier B, is what you're left looking at.

What I didn't measure: memory, CPU and GC. A `sleep`-based benchmark can't tell you those, and in production that's where the "what got slower" answer usually lives.

**The ceiling wasn't the threads.** Supplier B handles 1,000 calls of 250 ms on average, 50 at a time, so the floor is about 5,000 ms (Little's Law). The run landed about 2% above it. Once threads stop being the limit, the most constrained dependency is. B isn't slower than A or C. It just accepts the fewest calls at once.

![Line chart: batch time floor falls from 25 s at a cap of 10 to 1.25 s at 200; the measured 5.1 s sits on the curve at 50; the fixed pool's 37.8 s is a dashed line above](/images/articles/java-virtual-threads-06-bottleneck-en.png)
*Raise B's cap and the floor drops. Keep it, and no amount of threads helps. (Model, with the two measured points.)*

**The cap held exactly.** The maximum number of calls in flight at B was 50, enforced with a `Semaphore`, not with a pool of 50 virtual threads.

**Pinning still showed up on Java 25.** I planted one trap: a price catalog whose static initializer sleeps for 100 ms. The first calls that touched it, on virtual threads, produced 4 pinned events. Moving the slow load out of the static initializer brought it to zero.

![JFR output with four jdk.VirtualThreadPinned events, and a bar chart: 4 pinned events with the trap, 0 after the fix](/images/articles/java-virtual-threads-07-jfr-pinning-trap-en.png)
*Real JFR output from the lab run. Class initialization still pins on Java 25.*

One more thing the lab made concrete: a `ScopedValue` (final in Java 25, JEP 506) bound by the caller is **not** seen by tasks you submit to an `ExecutorService`. Only subtasks forked in a `StructuredTaskScope` inherit it, and that API is still a preview in Java 25. If your request ID or tenant ID vanishes from the logs after a migration, check that first.

![Diagram: an executor task sees the ScopedValue as unbound; StructuredTaskScope subtasks see req-42](/images/articles/java-virtual-threads-08-scopedvalue-en.png)
*Both run on new virtual threads. Only one of them inherits the binding.*

## What doesn't impress me anymore

- **"We enabled virtual threads and it got faster."** Faster at what, measured how, and what got slower?
- **"Java 24 fixed pinning, so `synchronized` is fine everywhere."** It fixed one cause. Can you name the ones that are left, and how you'd catch them?
- **A pool of virtual threads used to limit calls.** It works, sort of, but it tells me the limit and the threads are mixed up. Virtual threads are meant to be created per task and thrown away. The limit belongs to the resource, so a `Semaphore` or the client's own connection pool should enforce it.

## The questions I ask

I'm keeping these generic, but they're the kind I use:

1. **"Walk me through what happens when a virtual thread calls a blocking HTTP client."** A good answer covers parking, the stack moving to the heap, the carrier going back to the pool, and the thread possibly resuming on a different carrier.
2. **"You turned on virtual threads, throughput tripled in the load test, and production p99 went up. Where do you look?"** I want to hear "the bottleneck moved": a database pool that was hidden behind 200 Tomcat threads is now hit by thousands of requests. HikariCP's default maximum pool size is 10. Then: which metrics or thread dump would confirm it.
3. **"What still pins a virtual thread on Java 25?"** Class loading and initialization, and native code that calls back into blocking Java, plus how you'd detect them with JFR.
4. **"How would you prove, in a test, that your concurrency limit holds?"** People who have tested concurrency talk about counting calls in flight and asserting the maximum, and about timing bounds loose enough not to flake on a slow CI runner.

## For QA engineers

This is a QA topic too. "It's faster with virtual threads" is a claim, and claims need tests.

![Five checks: runs on a virtual thread, waiting tasks overlap, the limit holds, no pinning, context reaches every log line](/images/articles/java-virtual-threads-09-five-checks-en.png)
*A tester who can write these five checks is already ahead in this conversation.*

## How to prepare in two hours

Reading about virtual threads won't give you answers to questions 2 and 4. Building something will.

The lab is free: **[gdatcu/lab02-price-aggregator](https://github.com/gdatcu/lab02-price-aggregator)** (Maven, JDK 25, JUnit 5). Most tests start red on purpose. You make them pass without editing them: virtual threads, the `Semaphore` limit, the `ScopedValue` request ID, a JFR probe that has to find the pinning trap, and an optional `StructuredTaskScope` stretch.

Before you code, the [visual lesson](https://gdatcu.github.io/career-radar-lab/lessons/java-virtual-threads/) walks you through it. You can step through mounting yourself:

![Screenshot of the live lesson: step-through of mounting and unmounting, step 3 of 8](/images/articles/java-virtual-threads-10-lesson-mount.png)
*From the free [interactive lesson](https://gdatcu.github.io/career-radar-lab/lessons/java-virtual-threads/) on my Career Radar & Lab site.*

...and play with a throughput model to see where virtual threads stop helping:

![Screenshot of the live lesson: throughput simulator with sliders for tasks, waiting, CPU and pool size](/images/articles/java-virtual-threads-11-lesson-simulator.png)
*An interactive teaching model, not the measurement above. Push "CPU per task" up and the advantage disappears.*

It ends with a 15-minute timed interview drill, scored 1 to 4 on each part, like a technical-interview feedback form:

![Screenshot of the live lesson: 15-minute interview drill with four parts](/images/articles/java-virtual-threads-12-lesson-drill.png)
*Code review, production incident, design, rapid fire. The scoring guide appears when the clock stops.*

The most useful part for an interview is the README question at the end of the lab: how close did you get to the theoretical minimum, and what explains the gap?

## Key takeaways

- Virtual threads make waiting cheap. They don't make computing faster, and they don't raise your downstream limits.
- Java 24 removed `synchronized` pinning. Class loading, class initialization and native callbacks still pin, and JFR shows them.
- Limit resources with a `Semaphore` or the client's own pool, not with a pool of virtual threads.
- `ScopedValue` doesn't cross into executor tasks on its own.
- The best interview answer is a number you measured and a bottleneck you can name.

## Conclusion

Turning virtual threads on takes one property. Explaining what changed is what the interview is about.

Java developers and interviewers: what's the first thing you check after turning virtual threads on?

## Sources

- [JEP 444: Virtual Threads (final in JDK 21) – OpenJDK](https://openjdk.org/jeps/444)
- [JEP 491: Synchronize Virtual Threads without Pinning (JDK 24) – OpenJDK](https://openjdk.org/jeps/491)
- [JEP 506: Scoped Values (final in JDK 25) – OpenJDK](https://openjdk.org/jeps/506)
- [JEP 505: Structured Concurrency, Fifth Preview (JDK 25) – OpenJDK](https://openjdk.org/jeps/505) and [JEP 525, Sixth Preview (JDK 26)](https://openjdk.org/jeps/525)
- Netflix Technology Blog, "Java 21 Virtual Threads – Dude, Where's My Lock?", 29 Jul 2024 (primary). Summary: InfoQ, "Netflix Adopts Virtual Threads: a Case Study on Performance and Pitfalls", Aug 2024.
- InfoQ, "Virtual Threads after JDK 24: What Changed for Production Java", Jul 2026 (remaining pinning cases, JFR detection).
- Lab measurements: [gdatcu/lab02-price-aggregator](https://github.com/gdatcu/lab02-price-aggregator), run on OpenJDK 25.0.5.1, 29 Dec 2026. Simulated latency; a teaching benchmark, not a production one. Pool-size figures: discrete-event simulation of the same workload, calibrated to the measured runs. All charts and diagrams: my own, from these sources and that run.
- Interactive lesson: [Virtual threads, Java 21 → 25](https://gdatcu.github.io/career-radar-lab/lessons/java-virtual-threads/)

<ArticleInteractions />
