---
title: "Embedded & HIL Lab: from the instrument to an automated test bench"
description: "A free lab course for testers: the multimeter, the soldering iron, the ESP32-S3, level shifters, MOSFETs, the logic analyser and a pytest HIL bench, with all the maths and physics explained from scratch."
---

- 🔬 **Format:** written Lab Notes with analogies, figures, formulas read step by step and bench experiments
- 🎯 **Level:** Beginner → intermediate (manual QA, QA automation, anyone who wants to test hardware)
- ⏱️ **Length:** 9 modules · 41 sessions (first 32 published) · 504 self-check questions
- 🌐 **Language:** the lessons are in **Romanian**; this syllabus and the chapter summaries are in English


::: tip 💾 Course code
The ESP-IDF firmware, Python scripts and pytest suites for Sessions 23–41 are on GitHub, organised by module and session: [github.com/gdatcu/embedded-hil-lab](https://github.com/gdatcu/embedded-hil-lab), or as a [complete ZIP archive](https://github.com/gdatcu/embedded-hil-lab/archive/refs/heads/main.zip). Comments and identifiers are in Romanian.
:::

---

## **🎯 Programme goals**

A software tester works with results that can be checked. On hardware, every check goes through an instrument: a multimeter, a logic analyser, a second board. If you do not know how the instrument works, you do not know when it is lying to you.

The course starts from **Ohm's law** and ends with a **hardware-in-the-loop (HIL) bench**: an ESP32-S3 board tested automatically with pytest, driven by stimuli from a second board, measured independently with a logic analyser, and judged by a report that accepts or rejects the board.

The rule of the course: **no concept without a definition**. Every maths or physics idea gets an analogy, a figure, the formula read aloud and a worked example before it is first used.

::: info 💬 Why this course exists
While building [IT Made Easy for Everyone](/en/sessions/it-made-easy/syllabus), I realised something: **hardware matters more today than ever**. The software we test no longer lives only in a browser or on a server. It runs on boards, sensors and chips, from phones to cars to the devices in our homes.

The Embedded & HIL Lab is the next step. There I explained how a transistor, memory or an interrupt works; here you put them on the bench, with a multimeter, an ESP32-S3 and a logic analyser. I believe a tester who can combine software with the hardware it runs on, with the same QA mindset, becomes **more resilient**: they find defects others miss and stay relevant however the technology changes.

— George Datcu
:::

### How it connects to “IT Made Easy for Everyone”

You don't have to take the other course first, but it helps: there you learn **what** each component does, here you **measure and test** it.

| In IT Made Easy | Continue here, on the bench |
|---|---|
| [Session 1: The processor and the transistor](/en/sessions/it-made-easy/session-1) | [Session 2: current, voltage and Ohm's law](/en/sessions/embedded-hil/session-2) · Session 33: the MOSFET as a switch · [Session 24: the ESP32-S3 chip, module and board](/en/sessions/embedded-hil/session-24) |
| [Session 2: Memory, Flash and BIOS](/en/sessions/it-made-easy/session-2) | [Session 4: binary prefixes (KiB, MiB)](/en/sessions/embedded-hil/session-4) · [Session 24: Flash and PSRAM on the ESP32-S3](/en/sessions/embedded-hil/session-24) |
| [Session 3: Binary, logic gates and sampling](/en/sessions/it-made-easy/session-3) | [Session 5: signals, frequency and PWM](/en/sessions/embedded-hil/session-5) · [Session 30: 3.3 V / 5 V logic levels](/en/sessions/embedded-hil/session-30) · Session 36: sampling and Nyquist with the logic analyser |
| [Session 4: Drivers and interrupts](/en/sessions/it-made-easy/session-4) | [Session 26: GPIO, buttons and interrupts in firmware](/en/sessions/embedded-hil/session-26) |
| [Session 5: Compilation and execution](/en/sessions/it-made-easy/session-5) | [Session 25: ESP-IDF, building and flashing the first program](/en/sessions/embedded-hil/session-25) |
| [Session 6: Peripherals and digital audio](/en/sessions/it-made-easy/session-6) | [Session 27: the analogue-to-digital converter (ADC) and calibration](/en/sessions/embedded-hil/session-27) |

Sessions without a link are still being prepared and appear as they are published. The lab lessons are in Romanian.

## **🧪 Beta edition** {#beta-edition}

The course has been written and checked against datasheets and manuals, and its code has been checked in simulation; the firmware compiles without errors with ESP-IDF v6.1.1, checked automatically on every change ([GitHub Actions](https://github.com/gdatcu/embedded-hil-lab/actions/workflows/firmware.yml)). **It has not yet been run end to end on hardware.** Values marked "illustrative" or "to be verified" are estimates; they are replaced by measurements as each circuit is run on the bench.

## **📅 Curriculum**

### **Module 0: Foundations**
*The maths and physics you need for the whole course, explained from scratch: functions, slope, derivative, integral, Ohm's law, Kirchhoff, prefixes and decibels, signals and RMS, ESD.*

> * **[Session 1: The maths toolkit](/en/sessions/embedded-hil/session-1)** · [Romanian lesson](/ro/sessions/embedded-hil/session-1)  
> * **[Session 2: What actually moves through a wire](/en/sessions/embedded-hil/session-2)** · [Romanian lesson](/ro/sessions/embedded-hil/session-2)  
> * **[Session 3: Schematics, Kirchhoff and the voltage divider](/en/sessions/embedded-hil/session-3)** · [Romanian lesson](/ro/sessions/embedded-hil/session-3)  
> * **[Session 4: Units, prefixes, orders of magnitude, logarithms and decibels](/en/sessions/embedded-hil/session-4)** · [Romanian lesson](/ro/sessions/embedded-hil/session-4)  
> * **[Session 5: Signals: sine, frequency, phase, RMS and crest factor](/en/sessions/embedded-hil/session-5)** · [Romanian lesson](/ro/sessions/embedded-hil/session-5)  
> * **[Session 6: ESD and bench safety](/en/sessions/embedded-hil/session-6)** · [Romanian lesson](/ro/sessions/embedded-hil/session-6)  

### **Module 1: The UNI-T UT139C multimeter**
*The instrument from the inside and how to use it without being misled: the converter, jacks, fuses, voltage, current, resistance, capacitance, frequency, uncertainty and CAT ratings.*

> * **[Session 7: Internal architecture, jacks and safety](/en/sessions/embedded-hil/session-7)** · [Romanian lesson](/ro/sessions/embedded-hil/session-7)  
> * **[Session 8: Voltage: DCV, ACV, mV, input impedance and AC coupling](/en/sessions/embedded-hil/session-8)** · [Romanian lesson](/ro/sessions/embedded-hil/session-8)  
> * **[Session 9: Current: the shunt, burden voltage, fuses and ESP32 consumption](/en/sessions/embedded-hil/session-9)** · [Romanian lesson](/ro/sessions/embedded-hil/session-9)  
> * **[Session 10: Resistance, continuity and diodes](/en/sessions/embedded-hil/session-10)** · [Romanian lesson](/ro/sessions/embedded-hil/session-10)  
> * **[Session 11: Capacitance, frequency, duty cycle, REL, HOLD and MIN/MAX](/en/sessions/embedded-hil/session-11)** · [Romanian lesson](/ro/sessions/embedded-hil/session-11)  
> * **[Session 12: Uncertainty, CAT categories and maintenance](/en/sessions/embedded-hil/session-12)** · [Romanian lesson](/ro/sessions/embedded-hil/session-12)  

### **Module 2: Soldering**
*From the physics of a joint to a procedure: the FNIRSI HS-02A iron, alloy and flux, tips and thermal mass, desoldering with wick, the bench and tools, pin headers on the ESP32-S3.*

> * **[Session 13: The FNIRSI HS-02A smart iron](/en/sessions/embedded-hil/session-13)** · [Romanian lesson](/ro/sessions/embedded-hil/session-13)  
> * **[Session 14: The physics of a joint: alloy, wetting and flux](/en/sessions/embedded-hil/session-14)** · [Romanian lesson](/ro/sessions/embedded-hil/session-14)  
> * **[Session 15: Tips, temperature and thermal mass](/en/sessions/embedded-hil/session-15)** · [Romanian lesson](/ro/sessions/embedded-hil/session-15)  
> * **[Session 16: Desoldering with wick and flux; pad repair](/en/sessions/embedded-hil/session-16)** · [Romanian lesson](/ro/sessions/embedded-hil/session-16)  
> * **[Session 17: The workbench and tools; lead and fume hygiene](/en/sessions/embedded-hil/session-17)** · [Romanian lesson](/ro/sessions/embedded-hil/session-17)  
> * **[Session 18: Hands-on: pin headers on the ESP32-S3 and inspection](/en/sessions/embedded-hil/session-18)** · [Romanian lesson](/ro/sessions/embedded-hil/session-18)  

### **Module 3: Prototyping and passives**
*The breadboard, wires and resistors as real parts: contacts, tolerances, power, pull-ups and pull-downs, the ADC divider, decoupling and the first measured circuit.*

> * **[Session 19: The breadboard, DuPont wires and crocodile clips](/en/sessions/embedded-hil/session-19)** · [Romanian lesson](/ro/sessions/embedded-hil/session-19)  
> * **[Session 20: The resistor as a component](/en/sessions/embedded-hil/session-20)** · [Romanian lesson](/ro/sessions/embedded-hil/session-20)  
> * **[Session 21: Resistors at work: current limiting, pull-up/pull-down and the ADC divider](/en/sessions/embedded-hil/session-21)** · [Romanian lesson](/ro/sessions/embedded-hil/session-21)  
> * **[Session 22: Prototype parasitics: decoupling, ground, current loops and edge speed](/en/sessions/embedded-hil/session-22)** · [Romanian lesson](/ro/sessions/embedded-hil/session-22)  
> * **[Session 23: Hands-on: the ESP32-S3 on a breadboard and the first measured circuit](/en/sessions/embedded-hil/session-23)** · [Romanian lesson](/ro/sessions/embedded-hil/session-23)  

### **Module 4: ESP32-S3 N16R8**
*The board, ESP-IDF and the first automated test: GPIO, buttons and interrupts, ADC and calibration, a serial protocol, pytest + pyserial and an auto-generated report.*

> * **[Session 24: The chip, the module and the board: what is physically on the ESP32-S3 N16R8](/en/sessions/embedded-hil/session-24)** · [Romanian lesson](/ro/sessions/embedded-hil/session-24)  
> * **[Session 25: The tools: ESP-IDF in VS Code and the first program](/en/sessions/embedded-hil/session-25)** · [Romanian lesson](/ro/sessions/embedded-hil/session-25)  
> * **[Session 26: GPIO from firmware: the button, the internal pull-up, contact bounce and interrupts](/en/sessions/embedded-hil/session-26)** · [Romanian lesson](/ro/sessions/embedded-hil/session-26)  
> * **[Session 27: The ADC from firmware: reading TP4, noise, averaging and calibration](/en/sessions/embedded-hil/session-27)** · [Romanian lesson](/ro/sessions/embedded-hil/session-27)  
> * **[Session 28: Serial communication and the first automated test: pytest + pyserial](/en/sessions/embedded-hil/session-28)** · [Romanian lesson](/ro/sessions/embedded-hil/session-28)  
> * **[Session 29: Hands-on: a firmware-driven fixture, verified automatically, with a report](/en/sessions/embedded-hil/session-29)** · [Romanian lesson](/ro/sessions/embedded-hil/session-29)  

### **Module 5: The level shifter**
*Why 3.3 V and 5 V do not talk directly, how the bidirectional MOSFET shifter works, where its speed limits are and how to measure them automatically.*

> * **[Session 30: The level problem and the bidirectional MOSFET shifter](/en/sessions/embedded-hil/session-30)** · [Romanian lesson](/ro/sessions/embedded-hil/session-30)  
> * **[Session 31: Shifter dynamics and limits; comparison with other types](/en/sessions/embedded-hil/session-31)** · [Romanian lesson](/ro/sessions/embedded-hil/session-31)  
> * **[Session 32: Hands-on: a loop through the shifter, firmware-driven and checked automatically](/en/sessions/embedded-hil/session-32)** · [Romanian lesson](/ro/sessions/embedded-hil/session-32)  

### **Module 6: MOSFET modules** · *coming soon*
*The MOSFET as a switch for real loads: the 3.3 V threshold, resistance, heat, PWM, inductive loads, the flyback diode and automatic load checks.*

> * Session 33: The MOSFET as a switch: the 3.3 V threshold, resistance, heat and the gate  
> * Session 34: Real loads: PWM, switching, inductive loads and a separate supply  
> * Session 35: Hands-on: a firmware-driven load, checked automatically  

### **Module 7: The logic analyser** · *coming soon*
*Sampling and Nyquist, thresholds and ground, automated captures with sigrok-cli from Python, and the analyser as an independent oracle in pytest.*

> * Session 36: The logic analyser: sampling, Nyquist, thresholds, ground and the first capture  
> * Session 37: Automated captures: sigrok-cli from Python, decoders and timings with uncertainty  
> * Session 38: Hands-on: the analyser as an automated oracle in pytest  

### **Module 8: The HIL bench** · *coming soon*
*A second board as a stimulus generator, one suite for the whole bench, a report that compares runs, the test session, the Lab Note and the decision.*

> * Session 39: The second board: stimulus generator and the bench self-test  
> * Session 40: Orchestration: one suite for the whole bench and a report that compares runs  
> * Session 41: Hands-on: the bench session, the Lab Note and the decision  

---

## **🧰 What you need**

| Instrument / part | Where you learn it |
|---|---|
| UNI-T UT139C multimeter | Module 1 |
| FNIRSI HS-02A iron, Sn60/Pb40 solder, flux, wick | Module 2 |
| Breadboard, DuPont wires, resistors | Module 3 |
| 2 × ESP32-S3 N16R8 | Modules 4 and 8 |
| Bidirectional level shifter | Module 5 |
| MOSFET module | Module 6 |
| 8-channel, 24 MHz logic analyser | Module 7 |
| VS Code + ESP-IDF, PulseView, Python with pytest and pyserial | Modules 4–8 |

A preparation checklist (what you have, what you need, budget) is available as an [Excel workbook](/downloads/embedded-hil/Inventar_Cursant_Embedded_HIL.xlsx) (in Romanian).
