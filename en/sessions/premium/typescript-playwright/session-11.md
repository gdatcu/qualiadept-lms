---
qaReading:
  words: 18964
  chapters: 8
---

# Session 11: Locator Philosophy (Locators)

*Module 5 – Locator Strategies and Assertions · getByRole, getByLabel, getByText, getByTestId · strict mode, chaining and filter · auto-waiting · Zero Fragile Selectors Policy*

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/premium/typescript-playwright/session-11-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View the PDF version of Session 11</a>
  <a href="https://youtube.com/live/D5U-6XRXBfs" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 22c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 2c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z"/></svg>Watch Session Recording on YouTube</a>
</div>

::: info 🎥 Session Recording
Below you will find the full recording of the live session. You can follow along with the explanations, live code demonstrations, and practical exercises directly in your browser.
:::

<div style="position: relative; width: 100%; padding-bottom: 56.25%; height: 0; margin: 1.5rem 0; overflow: hidden; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
  <iframe 
    src="https://www.youtube.com/embed/D5U-6XRXBfs" 
    title="Session 11: Locator Philosophy (Locators) - Live Recording" 
    frameborder="0" 
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
    referrerpolicy="strict-origin-when-cross-origin" 
    style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" 
    allowfullscreen>
  </iframe>
</div>

::: info 📊 PowerPoint Presentation
Below you will find the interactive PowerPoint presentation for this session. You can browse the slides directly in your browser or download the course material in PDF format using the button above.
:::

<div style="position: relative; width: 100%; padding-bottom: 56.25%; height: 0; margin: 1.5rem 0; overflow: hidden; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
  <iframe 
    src="https://docs.google.com/presentation/d/e/2PACX-1vQGUPw8xvkhq1MIvuMIpCw8kEs69pKhvp2qi1DqZ-SVr1OX7i-5M82FJiOX9Ez7Rw/pubembed?start=true&loop=true&delayms=3000" 
    frameborder="0" 
    style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" 
    allowfullscreen="true" 
    mozallowfullscreen="true" 
    webkitallowfullscreen="true">
  </iframe>
</div>

::: info 🗓️ How to read the 🟢 Live and 📘 Self-study labels
The live session lasts 2 hours and 30 minutes, and the material contains more than we can cover together. The examples and exercises marked **🟢 Live** are done in the session. Those marked **📘 Self-study** you go through at home, at your own pace; they have a complete solution right after the statement, just like the others.
:::

**🗓️ Live session agenda (150 minutes)**

| Interval | What we do | Where to find it in the material |
|---|---|---|
| 0:00–0:10 | The S10 → S11 bridge: the fragile locators in the M10 suite, what a Locator is | 1.1–1.2 |
| 0:10–0:30 | Strict mode and the priority ladder | 1.3–1.4 |
| 0:30–1:00 | `getByRole`: implicit roles, `name`, `exact`, the state options | 2.1–2.3 |
| 1:00–1:20 | `getByLabel`, `getByPlaceholder`, `getByText`, `getByTestId` | 3.1–3.4 |
| 1:20–1:30 | Break | – |
| 1:30–1:55 | Chaining and `filter({ hasText, has })`, lists | 4.1–4.2, 4.6 |
| 1:55–2:15 | Refactoring the M10 suite and the Zero Fragile Selectors Policy | 5.2–5.3, 5.6 |
| 2:15–2:30 | Homework presentation (Module 11, two-stage evaluation) and questions | 6 |

---

<PremiumLesson course="typescript-playwright" lesson="session-11" />
