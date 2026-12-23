---
title: "Session 30: The level problem and the bidirectional MOSFET shifter"
description: "Why a logic "1" is a voltage: the ESP32-S3 output against TTL and CMOS 5 V input thresholds, 5 V on a 3.3 V pin and back-powering through the…"
---

# **Session 30: The level problem and the bidirectional MOSFET shifter**

*Chapter 5.1 of the Embedded & HIL Lab volume*

::: info 🇷🇴 This lesson is written in Romanian
The Embedded & HIL Lab is currently available in Romanian only. Below is a short English summary; the full lesson, with learning objectives, figures, formulas, bench experiments, a bonus chapter with documented real-world incidents and self-check answers, is on the Romanian page. The PDF handout and the one-page cheatsheet are in Romanian too.

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 0.75rem 0 0.25rem 0;">
  <a href="/ro/sessions/embedded-hil/session-30" class="download-btn">Read the full lesson (Romanian)</a>
</div>
:::

## **What this session covers**

Why a logic "1" is a voltage: the ESP32-S3 output against TTL and CMOS 5 V input thresholds, 5 V on a 3.3 V pin and back-powering through the protection diode, the N-channel MOSFET and its body diode, the BSS138 bidirectional channel and its three states, wired-AND, driver conflict, identifying the shifter on the bench and static checks with the UT139C.

**Topics:** logic levels and thresholds · 5 V on a 3.3 V pin · the N-channel MOSFET · the body diode · one transistor, two resistors · the three states · wired-AND · driver conflict · static bench checks.

---

- ➡️ **Next:** [Session 31: Shifter dynamics and limits; comparison with other types](/en/sessions/embedded-hil/session-31)
