---
qaReading:
  words: 24454
  chapters: 8
---

# Sesiunea 12: Web-First Assertions (expect)

*Modulul 5 – Strategii de Localizare și Asertări · asertări web-first · stare, conținut și atribute · iFrames și ferestre multiple · dialoguri native · Zero Non-Retrying Assertions Policy*

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/premium/typescript-playwright/session-12.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/premium/typescript-playwright/session-12-summary.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>Rezumat Sesiune (PDF)</a>
  <a href="/pdfs/sessions/premium/typescript-playwright/session-12-ppt.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă Prezentarea PDF (Slide-uri)</a>
  <a href="/pdfs/sessions/premium/typescript-playwright/playwright-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>Cheatsheet Playwright (PDF)</a>
  <a href="/downloads/typescript-playwright/session-12-lab-e2e.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M20 6h-8l-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-2 10h-2v2h-2v-2h-2v-2h2v-2h2v2h2v2z"/></svg>Descarcă Laborator E2E (ZIP)</a>
  <a href="https://youtube.com/live/TzCL23vqXdk" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 22c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 2c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z"/></svg>Vezi înregistrarea pe YouTube</a>
</div>

::: info 🎥 Înregistrarea Sesiunii Live
Mai jos regăsești înregistrarea video completă a sesiunii live. Poți urmări explicațiile pas cu pas, demonstrațiile practice și exercițiile de live coding direct din browser.
:::

<div style="position: relative; width: 100%; padding-bottom: 56.25%; height: 0; margin: 1.5rem 0; overflow: hidden; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
  <iframe 
    src="https://www.youtube.com/embed/TzCL23vqXdk" 
    title="Sesiunea 12: Web-First Assertions (expect) - Înregistrare Live" 
    frameborder="0" 
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
    referrerpolicy="strict-origin-when-cross-origin" 
    style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" 
    allowfullscreen>
  </iframe>
</div>

::: info 📊 Prezentare PowerPoint
Mai jos regăsești prezentarea PowerPoint interactivă aferentă acestei sesiuni. Poți parcurge slide-urile direct din browser sau poți descărca suportul de curs și prezentarea în format PDF folosind butoanele de mai sus.
:::

<div style="position: relative; width: 100%; padding-bottom: 56.25%; height: 0; margin: 1.5rem 0; overflow: hidden; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
  <iframe 
    src="https://docs.google.com/presentation/d/e/2PACX-1vQhvCE5RXszA43AEse2X26H42Px2Hf6n2Y0mNlhmpFOe7v1wJvYGwEC_xejrJ2Srw/pubembed?start=true&loop=true&delayms=3000" 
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

::: info 🆕 Task Tracker v1.2
Pentru această sesiune, aplicația de la `https://tasktracker.qualiadept.eu` a primit două elemente noi: linkul **Raport**, care deschide într-un tab nou totalul task-urilor și câte sunt finalizate, și cardul **Ghid rapid**, încărcat într-un iframe sub listă. Tot ce exista în v1.1 a rămas neschimbat: aceleași 5 task-uri, aceleași texte, aceleași butoane. Suitele tale din S10 și S11 trec în continuare.
:::

**🗓️ Agenda sesiunii live (150 de minute)**

| Interval | Ce facem | Unde găsești în material |
|---|---|---|
| 0:00–0:10 | Podul S11 → S12: ce nu verifică suita M11, cum se reîncearcă o asertare | 1.1–1.2 |
| 0:10–0:25 | Anti-pattern-ul „fotografiei”, Zero Non-Retrying Assertions, `.not` și `expect.soft` | 1.3–1.4 |
| 0:25–0:50 | Starea elementelor: vizibil, activ, bifat, focalizat, gol | 2.1–2.3 |
| 0:50–1:10 | Conținut, valori, număr, atribute, clase și pagină | 3.1–3.4, 3.6 |
| 1:10–1:20 | Pauză | – |
| 1:20–1:45 | iFrame-ul „Ghid rapid” și raportul în tab nou | 4.1–4.2, 4.4 |
| 1:45–2:10 | Dialoguri native: alerta offline, bug-ul TT-61, confirm și prompt | 5.1–5.3 |
| 2:10–2:30 | Prezentarea temei (Modulul 12, evaluare în două etape) și întrebări | 6 |

---

<PremiumLesson course="typescript-playwright" lesson="session-12" />
