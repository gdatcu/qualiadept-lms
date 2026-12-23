---
title: "Session 31: Shifter dynamics and limits; comparison with other types"
description: "Shifter dynamics: active falling and passive rising edges, the channel time constant, rise time to threshold and maximum frequency, I²C rise-time…"
---

# **Session 31: Shifter dynamics and limits; comparison with other types**

*Chapter 5.2 of the Embedded & HIL Lab volume*

::: info 🇷🇴 This lesson is written in Romanian
The Embedded & HIL Lab is currently available in Romanian only. Below is a short English summary; the full lesson, with learning objectives, figures, formulas, bench experiments, a bonus chapter with documented real-world incidents and self-check answers, is on the Romanian page. The PDF handout and the one-page cheatsheet are in Romanian too.

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 0.75rem 0 0.25rem 0;">
  <a href="/ro/sessions/embedded-hil/session-31" class="download-btn">Read the full lesson (Romanian)</a>
</div>
:::

## **What this session covers**

Shifter dynamics: active falling and passive rising edges, the channel time constant, rise time to threshold and maximum frequency, I²C rise-time limits, measuring speed without an oscilloscope (frequency and DCV average of an LEDC square wave, with the probe as part of the circuit), loads on the 5 V side, a series resistor against driver conflict, and the three families of level shifters.

**Topics:** asymmetric edges · time constant · maximum frequency · I²C · measuring without an oscilloscope · LEDC generator · a pull-up is not a source · series resistor · choosing a shifter.

::: tip 💾 Code for this session
The projects of this session (`generator_ledc`) are in the course code repository: [the folder on GitHub](https://github.com/gdatcu/embedded-hil-lab/tree/main/modul-5-convertor-nivel/sesiunea-31) or [a ZIP archive](https://github.com/gdatcu/embedded-hil-lab/raw/main/arhive/embedded-hil-sesiunea-31.zip). Comments and identifiers are in Romanian.
:::

---

- ➡️ **Next:** [Session 32: Hands-on: a loop through the shifter, firmware-driven and checked automatically](/en/sessions/embedded-hil/session-32)
