---
title: "Session 24: The chip, the module and the board: what is physically on the ESP32-S3 N16R8"
description: "The ESP32-S3 N16R8 as physical hardware: chip, module and development board, the five kinds of memory, the GPIO matrix and pin map (including pins…"
---

# **Session 24: The chip, the module and the board: what is physically on the ESP32-S3 N16R8**

*Chapter 4.1 of the Embedded & HIL Lab volume*

::: info 🇷🇴 This lesson is written in Romanian
The Embedded & HIL Lab is currently available in Romanian only. Below is a short English summary; the full lesson, with learning objectives, figures, formulas, bench experiments, a bonus chapter with documented real-world incidents and self-check answers, is on the Romanian page. The PDF handout and the one-page cheatsheet are in Romanian too.

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 0.75rem 0 0.25rem 0;">
  <a href="/ro/sessions/embedded-hil/session-24" class="download-btn">Read the full lesson (Romanian)</a>
</div>
:::

## **What this session covers**

The ESP32-S3 N16R8 as physical hardware: chip, module and development board, the five kinds of memory, the GPIO matrix and pin map (including pins that are not free), the LDO regulator, the two USB ports and VID:PID, RST/BOOT, the boot sequence and DTR/RTS auto-reset, and bench checks before writing any code.

**Topics:** chip, module and board · the five memories · GPIO matrix and pin map · the LDO regulator · the two USB ports · RST and BOOT · boot sequence · bench checks.

::: tip 💾 Code for this session
The projects of this session (`porturi_seriale.py`) are in the course code repository: [the folder on GitHub](https://github.com/gdatcu/embedded-hil-lab/tree/main/modul-4-esp32-s3/sesiunea-24) or [a ZIP archive](https://github.com/gdatcu/embedded-hil-lab/raw/main/arhive/embedded-hil-sesiunea-24.zip). Comments and identifiers are in Romanian.
:::

---

- ➡️ **Next:** [Session 25: The tools: ESP-IDF in VS Code and the first program](/en/sessions/embedded-hil/session-25)
