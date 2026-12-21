---
title: "Embedded & HIL Lab: from the instrument to an automated test bench"
description: "A free lab course for testers: the multimeter, the soldering iron, the ESP32-S3, level shifters, MOSFETs, the logic analyser and a pytest HIL bench, with all the maths and physics explained from scratch."
---

- 🔬 **Format:** written Lab Notes with analogies, figures, formulas read step by step and bench experiments
- 🎯 **Level:** Beginner → intermediate (manual QA, QA automation, anyone who wants to test hardware)
- ⏱️ **Length:** 9 modules · 41 chapters · 504 self-check questions
- 🌐 **Language:** the lessons are in **Romanian**; this syllabus and the chapter summaries are in English

---

## **🎯 Programme goals**

A software tester works with results that can be checked. On hardware, every check goes through an instrument: a multimeter, a logic analyser, a second board. If you do not know how the instrument works, you do not know when it is lying to you.

The course starts from **Ohm's law** and ends with a **hardware-in-the-loop (HIL) bench**: an ESP32-S3 board tested automatically with pytest, driven by stimuli from a second board, measured independently with a logic analyser, and judged by a report that accepts or rejects the board.

The rule of the course: **no concept without a definition**. Every maths or physics idea gets an analogy, a figure, the formula read aloud and a worked example before it is first used.

## **🧪 Beta edition** {#beta-edition}

The course has been written and checked against datasheets and manuals, and its code has been checked in simulation. **It has not yet been run end to end on hardware.** Values marked "illustrative" or "to be verified" are estimates; they are replaced by measurements as each circuit is run on the bench.

## **📅 Curriculum**

### **Module 0: Foundations**
*The maths and physics you need for the whole course, explained from scratch: functions, slope, derivative, integral, Ohm's law, Kirchhoff, prefixes and decibels, signals and RMS, ESD.*

> * **[Chapter 0.0: The maths toolkit](/en/sessions/embedded-hil/session-0-0)** · [Romanian lesson](/ro/sessions/embedded-hil/session-0-0)  
> * **[Chapter 0.1: What actually moves through a wire](/en/sessions/embedded-hil/session-0-1)** · [Romanian lesson](/ro/sessions/embedded-hil/session-0-1)  
> * **[Chapter 0.2: Schematics, Kirchhoff and the voltage divider](/en/sessions/embedded-hil/session-0-2)** · [Romanian lesson](/ro/sessions/embedded-hil/session-0-2)  
> * **[Chapter 0.3: Units, prefixes, orders of magnitude, logarithms and decibels](/en/sessions/embedded-hil/session-0-3)** · [Romanian lesson](/ro/sessions/embedded-hil/session-0-3)  
> * **[Chapter 0.4: Signals: sine, frequency, phase, RMS and crest factor](/en/sessions/embedded-hil/session-0-4)** · [Romanian lesson](/ro/sessions/embedded-hil/session-0-4)  
> * **[Chapter 0.5: ESD and bench safety](/en/sessions/embedded-hil/session-0-5)** · [Romanian lesson](/ro/sessions/embedded-hil/session-0-5)  

### **Module 1: The UNI-T UT139C multimeter** · *coming soon*
*The instrument from the inside and how to use it without being misled: the converter, jacks, fuses, voltage, current, resistance, capacitance, frequency, uncertainty and CAT ratings.*

> * Chapter 1.1: Internal architecture, jacks and safety  
> * Chapter 1.2: Voltage: DCV, ACV, mV, input impedance and AC coupling  
> * Chapter 1.3: Current: the shunt, burden voltage, fuses and ESP32 consumption  
> * Chapter 1.4: Resistance, continuity and diodes  
> * Chapter 1.5: Capacitance, frequency, duty cycle, REL, HOLD and MIN/MAX  
> * Chapter 1.6: Uncertainty, CAT categories and maintenance  

### **Module 2: Soldering** · *coming soon*
*From the physics of a joint to a procedure: the FNIRSI HS-02A iron, alloy and flux, tips and thermal mass, desoldering with wick, the bench and tools, pin headers on the ESP32-S3.*

> * Chapter 2.1: The FNIRSI HS-02A smart iron  
> * Chapter 2.2: The physics of a joint: alloy, wetting and flux  
> * Chapter 2.3: Tips, temperature and thermal mass  
> * Chapter 2.4: Desoldering with wick and flux; pad repair  
> * Chapter 2.5: The workbench and tools; lead and fume hygiene  
> * Chapter 2.6: Hands-on: pin headers on the ESP32-S3 and inspection  

### **Module 3: Prototyping and passives** · *coming soon*
*The breadboard, wires and resistors as real parts: contacts, tolerances, power, pull-ups and pull-downs, the ADC divider, decoupling and the first measured circuit.*

> * Chapter 3.1: The breadboard, DuPont wires and crocodile clips  
> * Chapter 3.2: The resistor as a part  
> * Chapter 3.3: Resistors at work: current limiting, pull-ups and pull-downs, the ADC divider  
> * Chapter 3.4: Parasitics in a prototype: decoupling, common ground, current loops, edge speed  
> * Chapter 3.5: Hands-on: the ESP32-S3 on a breadboard, power and the first measured circuit  

### **Module 4: ESP32-S3 N16R8** · *coming soon*
*The board, ESP-IDF and the first automated test: GPIO, buttons and interrupts, ADC and calibration, a serial protocol, pytest + pyserial and an auto-generated report.*

> * Chapter 4.1: Chip, module and board: what is physically on the ESP32-S3 N16R8  
> * Chapter 4.2: The tools: ESP-IDF in VS Code and the first program  
> * Chapter 4.3: GPIO from firmware: buttons, internal pull-ups, contact bounce and interrupts  
> * Chapter 4.4: ADC from firmware: reading TP4, noise, averaging and calibration  
> * Chapter 4.5: Serial communication and the first automated test: pytest + pyserial  
> * Chapter 4.6: Hands-on: a firmware-driven circuit, checked automatically, with a report  

### **Module 5: The level shifter** · *coming soon*
*Why 3.3 V and 5 V do not talk directly, how the bidirectional MOSFET shifter works, where its speed limits are and how to measure them automatically.*

> * Chapter 5.1: The level problem and the bidirectional MOSFET shifter  
> * Chapter 5.2: Shifter dynamics and limits; comparison with other types  
> * Chapter 5.3: Hands-on: a loop through the shifter, firmware-driven and checked automatically  

### **Module 6: MOSFET modules** · *coming soon*
*The MOSFET as a switch for real loads: the 3.3 V threshold, resistance, heat, PWM, inductive loads, the flyback diode and automatic load checks.*

> * Chapter 6.1: The MOSFET as a switch: the 3.3 V threshold, resistance, heat and the gate  
> * Chapter 6.2: Real loads: PWM, switching, inductive loads and a separate supply  
> * Chapter 6.3: Hands-on: a firmware-driven load, checked automatically  

### **Module 7: The logic analyser** · *coming soon*
*Sampling and Nyquist, thresholds and ground, automated captures with sigrok-cli from Python, and the analyser as an independent oracle in pytest.*

> * Chapter 7.1: The logic analyser: sampling, Nyquist, thresholds, ground and the first capture  
> * Chapter 7.2: Automated captures: sigrok-cli from Python, decoders and timings with uncertainty  
> * Chapter 7.3: Hands-on: the analyser as an automated oracle in pytest  

### **Module 8: The HIL bench** · *coming soon*
*A second board as a stimulus generator, one suite for the whole bench, a report that compares runs, the test session, the Lab Note and the decision.*

> * Chapter 8.1: The second board: stimulus generator and the bench self-test  
> * Chapter 8.2: Orchestration: one suite for the whole bench and a report that compares runs  
> * Chapter 8.3: Hands-on: the bench session, the Lab Note and the decision  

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
