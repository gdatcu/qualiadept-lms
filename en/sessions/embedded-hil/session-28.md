---
title: "Session 28: Serial communication and the first automated test: pytest + pyserial"
description: "Serial communication and the first automated test: a line-based request-response protocol, framing, timeouts, the READY line and reset from the test,…"
---

# **Session 28: Serial communication and the first automated test: pytest + pyserial**

*Chapter 4.5 of the Embedded & HIL Lab volume*

::: info 🇷🇴 This lesson is written in Romanian
The Embedded & HIL Lab is currently available in Romanian only. Below is a short English summary; the full lesson, with learning objectives, figures, formulas, bench experiments, a bonus chapter with documented real-world incidents and self-check answers, is on the Romanian page. The PDF handout and the one-page cheatsheet are in Romanian too.

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 0.75rem 0 0.25rem 0;">
  <a href="/ro/sessions/embedded-hil/session-28" class="download-btn">Read the full lesson (Romanian)</a>
</div>
:::

## **What this session covers**

Serial communication and the first automated test: a line-based request-response protocol, framing, timeouts, the READY line and reset from the test, the command firmware, a pytest suite with fixtures and parametrised tests, a simulated board with injected defects, and the limits of a self-reported oracle.

**Topics:** request and response · framing · timeouts · READY and reset · command firmware · pytest fixtures · the tests · simulated board.

::: tip 💾 Code for this session
The projects of this session (`banc_cmd`) are in the course code repository: [the folder on GitHub](https://github.com/gdatcu/embedded-hil-lab/tree/main/modul-4-esp32-s3/sesiunea-28) or [a ZIP archive](https://github.com/gdatcu/embedded-hil-lab/raw/main/arhive/embedded-hil-sesiunea-28.zip). Comments and identifiers are in Romanian.
:::

---

- ➡️ **Next:** [Session 29: Hands-on: a firmware-driven fixture, verified automatically, with a report](/en/sessions/embedded-hil/session-29)
