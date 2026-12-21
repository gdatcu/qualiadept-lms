---
qaReading:
  words: 20278
  chapters: 8
---

# Session 10: Navigation and Basic Actions

*Module 4 – Playwright Fundamentals · The first E2E test written by hand · click, fill, check, selectOption · Playwright Inspector*

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/premium/typescript-playwright/session-10-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View the PDF version of Session 10</a>
  <a href="https://youtube.com/live/LF5uhGzONxA" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 22c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 2c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z"/></svg>Watch Session Recording on YouTube</a>
</div>

::: info 🎥 Session Recording
Below you will find the full recording of the live session. You can follow along with the explanations, live code demonstrations, and practical exercises directly in your browser.
:::

<div style="position: relative; width: 100%; padding-bottom: 56.25%; height: 0; margin: 1.5rem 0; overflow: hidden; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
  <iframe 
    src="https://www.youtube.com/embed/LF5uhGzONxA" 
    title="Session 10: Navigation and Basic Actions - Live Recording" 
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
    src="https://docs.google.com/presentation/d/e/2PACX-1vSem-XKq-6M2sT_IqGy39HZzWLIIyOluPYIknFO7c28cxYu581kMUsi3BH_0xO7XA/pubembed?start=true&loop=true&delayms=3000" 
    frameborder="0" 
    style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" 
    allowfullscreen="true" 
    mozallowfullscreen="true" 
    webkitallowfullscreen="true">
  </iframe>
</div>

::: info 🗓️ How to read the 🟢 Live and 📘 Self-study labels
The live session lasts 2 hours and 30 minutes, and the material contains more than we can cover together. The examples and exercises marked **🟢 Live** are done in the session. The ones marked **📘 Self-study** you go through at home, at your own pace; they have a complete solution right after the statement, just like the others.
:::

**🗓️ Live session agenda (150 minutes)**

| Time slot | What we do | Where to find it in the material |
|---|---|---|
| 0:00–0:10 | The S9 → S10 bridge, checking the setup and the v1.1 application | 1.1–1.2 |
| 0:10–0:30 | Anatomy of a hand-written test, `test.describe` and hooks | 1.3–1.4 |
| 0:30–0:45 | Navigation: `goto`, `reload`, `toHaveURL`, `toHaveTitle` | 2.1–2.3, 2.5 |
| 0:45–1:20 | Actions: actionability, `fill`, `clear`, `press`, `click`, form validation | 3.1–3.6 |
| 1:20–1:30 | Break | – |
| 1:30–1:50 | Checkbox and select: `check`, `uncheck`, `selectOption` | 4.1–4.4 |
| 1:50–2:15 | Playwright Inspector: `--debug`, Pick Locator, `page.pause()`, debugging a broken test | 5.2–5.5, 5.7 |
| 2:15–2:30 | Homework presentation (Module 10) and questions | 6 |

---

<PremiumLesson course="typescript-playwright" lesson="session-10" />
