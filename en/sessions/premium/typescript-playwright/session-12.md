---
qaReading:
  words: 26946
  chapters: 8
---

# Session 12: Web-First Assertions (expect)

*Module 5 – Locator Strategies and Assertions · web-first assertions · state, content and attributes · iFrames and multiple windows · native dialogs · Zero Non-Retrying Assertions Policy*

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/premium/typescript-playwright/session-12-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View the PDF version of Session 12</a>
  <a href="/pdfs/sessions/premium/typescript-playwright/session-12-summary-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>Session Summary (PDF)</a>
  <a href="/pdfs/sessions/premium/typescript-playwright/session-12-ppt-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download PDF Presentation (Slides)</a>
  <a href="/pdfs/sessions/premium/typescript-playwright/playwright-cheatsheet-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>Playwright Cheatsheet (PDF)</a>
  <a href="/downloads/typescript-playwright/session-12-lab-e2e-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M20 6h-8l-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-2 10h-2v2h-2v-2h-2v-2h2v-2h2v2h2v2z"/></svg>Download E2E Lab (ZIP)</a>
  <a href="https://youtube.com/live/TzCL23vqXdk" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 22c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 2c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z"/></svg>Watch Session Recording on YouTube</a>
</div>

::: info 🎥 Session Recording
Below you will find the full recording of the live session. You can follow along with the explanations, live code demonstrations, and practical exercises directly in your browser.
:::

<div style="position: relative; width: 100%; padding-bottom: 56.25%; height: 0; margin: 1.5rem 0; overflow: hidden; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
  <iframe 
    src="https://www.youtube.com/embed/TzCL23vqXdk" 
    title="Session 12: Web-First Assertions (expect) - Live Recording" 
    frameborder="0" 
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
    referrerpolicy="strict-origin-when-cross-origin" 
    style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" 
    allowfullscreen>
  </iframe>
</div>

::: info 📊 PowerPoint Presentation
Below you will find the interactive PowerPoint presentation for this session. You can browse the slides directly in your browser or download the course material and slides in PDF format using the buttons above.
:::

<div style="position: relative; width: 100%; padding-bottom: 56.25%; height: 0; margin: 1.5rem 0; overflow: hidden; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
  <iframe 
    src="https://docs.google.com/presentation/d/e/2PACX-1vQmUQK9pvVECqOWdDfX8AUcXKz3vvbzTxuTjOc62ZnJlNleAAcYwE9h0Ew1Zhfz9Q/pubembed?start=true&loop=true&delayms=3000" 
    frameborder="0" 
    style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" 
    allowfullscreen="true" 
    mozallowfullscreen="true" 
    webkitallowfullscreen="true">
  </iframe>
</div>

::: info 🗓️ How to read the 🟢 Live and 📘 Self-study labels
The live session lasts 2 hours and 30 minutes, and the material contains more than we can cover together. The examples and exercises marked **🟢 Live** are done in the session. The ones marked **📘 Self-study** you go through at home, at your own pace; they have a complete solution right after the task, just like the others.
:::

::: info 🆕 Task Tracker v1.2
For this session, the app at `https://tasktracker.qualiadept.eu` received two new elements: the **Raport** link, which opens in a new tab the total number of tasks and how many are completed, and the **Ghid rapid** card, loaded in an iframe below the list. Everything that existed in v1.1 is unchanged: the same 5 tasks, the same texts, the same buttons. Your suites from S10 and S11 still pass.
:::

**🗓️ Live session agenda (150 minutes)**

| Time slot | What we do | Where to find it in the material |
|---|---|---|
| 0:00–0:10 | The S11 → S12 bridge: what the M11 suite does not check, how an assertion is retried | 1.1–1.2 |
| 0:10–0:25 | The "snapshot" anti-pattern, Zero Non-Retrying Assertions, `.not` and `expect.soft` | 1.3–1.4 |
| 0:25–0:50 | Element state: visible, enabled, checked, focused, empty | 2.1–2.3 |
| 0:50–1:10 | Content, values, count, attributes, classes and page | 3.1–3.4, 3.6 |
| 1:10–1:20 | Break | – |
| 1:20–1:45 | The "Ghid rapid" iFrame and the report in a new tab | 4.1–4.2, 4.4 |
| 1:45–2:10 | Native dialogs: the offline alert, bug TT-61, confirm and prompt | 5.1–5.3 |
| 2:10–2:30 | Homework presentation (Module 12, two-stage evaluation) and questions | 6 |

---

<PremiumLesson course="typescript-playwright" lesson="session-12" />
