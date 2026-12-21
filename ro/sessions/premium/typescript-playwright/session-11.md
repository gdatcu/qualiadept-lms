---
qaReading:
  words: 17640
  chapters: 8
---

# Sesiunea 11: Filosofia Localizatorilor (Locators)

*Modulul 5 – Strategii de Localizare și Asertări · getByRole, getByLabel, getByText, getByTestId · modul strict, chaining și filter · auto-waiting · Zero Fragile Selectors Policy*

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/premium/typescript-playwright/session-11.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="https://youtube.com/live/D5U-6XRXBfs" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 22c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 2c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z"/></svg>Vezi înregistrarea pe YouTube</a>
</div>

::: info 🎥 Înregistrarea Sesiunii Live
Mai jos regăsești înregistrarea video completă a sesiunii live. Poți urmări explicațiile pas cu pas, demonstrațiile practice și exercițiile de live coding direct din browser.
:::

<div style="position: relative; width: 100%; padding-bottom: 56.25%; height: 0; margin: 1.5rem 0; overflow: hidden; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
  <iframe 
    src="https://www.youtube.com/embed/D5U-6XRXBfs" 
    title="Sesiunea 11: Filosofia Localizatorilor (Locators) - Înregistrare Live" 
    frameborder="0" 
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
    referrerpolicy="strict-origin-when-cross-origin" 
    style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" 
    allowfullscreen>
  </iframe>
</div>

::: info 📊 Prezentare PowerPoint
Mai jos regăsești prezentarea PowerPoint interactivă aferentă acestei sesiuni. Poți parcurge slide-urile direct din browser sau poți descărca suportul de curs în format PDF folosind butonul de mai sus.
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

::: info 🗓️ Cum citești etichetele 🟢 Live și 📘 Studiu individual
Sesiunea live durează 2 ore și 30 de minute, iar materialul conține mai mult decât putem parcurge împreună. Exemplele și exercițiile marcate **🟢 Live** le facem în sesiune. Cele marcate **📘 Studiu individual** le parcurgi acasă, în ritmul tău; au rezolvare completă imediat după enunț, la fel ca celelalte.
:::

**🗓️ Agenda sesiunii live (150 de minute)**

| Interval | Ce facem | Unde găsești în material |
|---|---|---|
| 0:00–0:10 | Podul S10 → S11: locatorii fragili din suita M10, ce este un Locator | 1.1–1.2 |
| 0:10–0:30 | Modul strict și scara priorităților | 1.3–1.4 |
| 0:30–1:00 | `getByRole`: roluri implicite, `name`, `exact`, opțiunile de stare | 2.1–2.3 |
| 1:00–1:20 | `getByLabel`, `getByPlaceholder`, `getByText`, `getByTestId` | 3.1–3.4 |
| 1:20–1:30 | Pauză | – |
| 1:30–1:55 | Chaining și `filter({ hasText, has })`, liste | 4.1–4.2, 4.6 |
| 1:55–2:15 | Refactorizarea suitei M10 și Zero Fragile Selectors Policy | 5.2–5.3, 5.6 |
| 2:15–2:30 | Prezentarea temei (Modulul 11, evaluare în două etape) și întrebări | 6 |

---

<PremiumLesson course="typescript-playwright" lesson="session-11" />
