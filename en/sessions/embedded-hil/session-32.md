---
title: "Session 32: Hands-on: a loop through the shifter, firmware-driven and checked automatically"
description: "Hands-on: a loop from GPIO7 through two shifter channels back to GPIO8, a direct-wire control, the pulse counter (PCNT) with a measured gate time,…"
---

# **Session 32: Hands-on: a loop through the shifter, firmware-driven and checked automatically**

*Chapter 5.3 of the Embedded & HIL Lab volume*

::: info 🇷🇴 This lesson is written in Romanian
The Embedded & HIL Lab is currently available in Romanian only. Below is a short English summary; the full lesson, with learning objectives, figures, formulas, bench experiments, a bonus chapter with documented real-world incidents and self-check answers, is on the Romanian page. The PDF handout and the one-page cheatsheet are in Romanian too.

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 0.75rem 0 0.25rem 0;">
  <a href="/ro/sessions/embedded-hil/session-32" class="download-btn">Read the full lesson (Romanian)</a>
</div>
:::

## **What this session covers**

Hands-on: a loop from GPIO7 through two shifter channels back to GPIO8, a direct-wire control, the pulse counter (PCNT) with a measured gate time, the 16-bit counter wrap-around found at review, a three-node prediction, and a pytest suite that separates the requirement test from characterisation, checked on a simulated loop with injected defects.

**Topics:** the loop · the control · pulse counter and gate · counter wrap-around · prediction · requirement vs characterisation · simulated loop · the report.

::: tip 💾 Code for this session
The projects of this session (`bucla_convertor`) are in the course code repository: [the folder on GitHub](https://github.com/gdatcu/embedded-hil-lab/tree/main/modul-5-convertor-nivel/sesiunea-32) or [a ZIP archive](https://github.com/gdatcu/embedded-hil-lab/raw/main/arhive/embedded-hil-sesiunea-32.zip). Comments and identifiers are in Romanian.
:::

---

- ➡️ **Next:** Module 6, the MOSFET modules (Session 33, coming soon). See the [syllabus](/en/sessions/embedded-hil/syllabus).
