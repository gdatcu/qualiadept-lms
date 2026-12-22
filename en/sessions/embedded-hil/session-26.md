---
title: "Session 26: GPIO from firmware: the button, the internal pull-up, contact bounce and interrupts"
description: "GPIO from firmware: full pin configuration with gpio_config, internal versus external pull-up, contact bounce, polling and counting debounce,…"
---

# **Session 26: GPIO from firmware: the button, the internal pull-up, contact bounce and interrupts**

*Chapter 4.3 of the Embedded & HIL Lab volume*

::: info 🇷🇴 This lesson is written in Romanian
The Embedded & HIL Lab is currently available in Romanian only. Below is a short English summary; the full lesson, with learning objectives, figures, formulas, bench experiments, a bonus chapter with documented real-world incidents and self-check answers, is on the Romanian page. The PDF handout and the one-page cheatsheet are in Romanian too.

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 0.75rem 0 0.25rem 0;">
  <a href="/ro/sessions/embedded-hil/session-26" class="download-btn">Read the full lesson (Romanian)</a>
</div>
:::

## **What this session covers**

GPIO from firmware: full pin configuration with gpio_config, internal versus external pull-up, contact bounce, polling and counting debounce, interrupts and what an ISR may do, the pdMS_TO_TICKS(5) = 0 trap, volatile, and a verification script with a mutant test.

**Topics:** gpio_config · pull-ups · contact bounce · polling · debouncing · interrupts · the program · verification script.

::: tip 💾 Code for this session
The projects of this session (`buton_gpio6`) are in the course code repository: [the folder on GitHub](https://github.com/gdatcu/embedded-hil-lab/tree/main/modul-4-esp32-s3/sesiunea-26) or [a ZIP archive](https://github.com/gdatcu/embedded-hil-lab/raw/main/arhive/embedded-hil-sesiunea-26.zip). Comments and identifiers are in Romanian.
:::

---

- ➡️ **Next:** [Session 27: The ADC from firmware: reading TP4, noise, averaging and calibration](/en/sessions/embedded-hil/session-27)
