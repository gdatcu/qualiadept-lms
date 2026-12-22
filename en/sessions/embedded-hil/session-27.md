---
title: "Session 27: The ADC from firmware: reading TP4, noise, averaging and calibration"
description: "The ADC from firmware: successive approximation, the reference and attenuation, quantisation steps, noise and averaging, factory calibration, error…"
---

# **Session 27: The ADC from firmware: reading TP4, noise, averaging and calibration**

*Chapter 4.4 of the Embedded & HIL Lab volume*

::: info 🇷🇴 This lesson is written in Romanian
The Embedded & HIL Lab is currently available in Romanian only. Below is a short English summary; the full lesson, with learning objectives, figures, formulas, bench experiments, a bonus chapter with documented real-world incidents and self-check answers, is on the Romanian page. The PDF handout and the one-page cheatsheet are in Romanian too.

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 0.75rem 0 0.25rem 0;">
  <a href="/ro/sessions/embedded-hil/session-27" class="download-btn">Read the full lesson (Romanian)</a>
</div>
:::

## **What this session covers**

The ADC from firmware: successive approximation, the reference and attenuation, quantisation steps, noise and averaging, factory calibration, error growth through a divider, an error budget, two-point calibration on the board and verification against the UT139C.

**Topics:** SAR conversion · reference and attenuation · resolution · noise and averaging · factory calibration · error through a divider · error budget · two-point calibration.

::: tip 💾 Code for this session
The projects of this session (`adc_gpio4`) are in the course code repository: [the folder on GitHub](https://github.com/gdatcu/embedded-hil-lab/tree/main/modul-4-esp32-s3/sesiunea-27) or [a ZIP archive](https://github.com/gdatcu/embedded-hil-lab/raw/main/arhive/embedded-hil-sesiunea-27.zip). Comments and identifiers are in Romanian.
:::

---

- ➡️ **Next:** [Session 28: Serial communication and the first automated test: pytest + pyserial](/en/sessions/embedded-hil/session-28)
