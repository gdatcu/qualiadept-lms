# Sesiunea 3.2 (PRO): Spec-Driven Development complet și 5 Skills de producție

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/premium/agentic-product-engineering/session-3-2.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/premium/agentic-product-engineering/session-3-2-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="https://github.com/gdatcu/qualiadept-agentic-lab" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02A9.58 9.58 0 0 1 12 6.84c.85 0 1.7.11 2.5.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5A10 10 0 0 0 22 12 10 10 0 0 0 12 2z"/></svg>Repo de practică (GitHub)</a>
</div>

După Sesiunea 3.1, fork-ul FacturaFlow Lite are un harness complet: adaptoare, permisiuni și hook-ul `agent-guard`, fișiere nested în `tests/` și `scripts/`, verificarea de drift `harness-check` în CI. Harness-ul răspunde la **„ce are voie agentul să facă?”**; Sesiunea 3.2 răspunde la **„ce trebuie să facă acum, exact?”** și **„cum repetă la fel o procedură din fiecare sprint?”**.

Prima jumătate este **Spec-Driven Development complet**, pornind de la ce primește de obicei un QA: o propoziție a PM-ului în chat, *„Vrem să putem anula o factură”*. Faci discovery, afli ce spune legislația despre stornare, scrii spec-ul executabil cu criterii `AC-1`, `AC-2`, … și îl transformi, după review, în **teste roșii, înainte de cod**, cu legătura criteriu → test verificată de un script nou, `spec-trace`.

A doua jumătate e despre **skills**: formatul deschis `SKILL.md`, unde îl găsește fiecare unealtă, riscul de securitate și verificarea cu al doilea script nou, `skill-check`. Construiești și testezi cinci skills de producție.

Un lucru nu se întâmplă aici: **implementarea stornării**. Codul din `src/storno.ts` vine în Sesiunea 3.3. Pe `main` CI-ul rămâne verde, iar `AGENTS.md` interzice `todo` sau `skip` adăugate ca să treacă rularea, așa că testele roșii stau pe branch-ul `ex-03/storno-red`.

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- **rulezi** discovery pe o cerere vagă, cu Example Mapping și cu agentul ca partener care întreabă;
- **scrii** un spec executabil complet, cu criterii Given / When / Then cu ID-uri `AC-n` și tabel de exemple;
- **faci review** unui spec înainte de „aprobat”;
- **transformi** criteriile de acceptanță în teste roșii înainte de cod și **verifici** automat trasabilitatea AC → test cu `spec-trace`, local și în CI;
- **scrii** un skill în formatul deschis `SKILL.md`, cu progressive disclosure;
- **spui** unde încarcă skills fiecare dintre cele cinci unelte și **păstrezi** o singură sursă în `.agents/skills/`, verificată cu `skill-check`;
- **construiești** cele cinci skills de producție: `test-from-spec`, `data-migration`, `modular-refactor`, `api-docs` și `debug-bug`;
- **testezi** un skill: declanșare, rezultat de referință, două unelte;
- **livrezi** ex-03, partea a 2-a: spec-ul storno aprobat și trasabil, cele cinci skills verificate în CI, BUG-3 reparat cu `debug-bug` și raportul completat.
:::

> 💡 Știai că? Sesiunea PRO nu are arhivă ZIP: spec-ul, testele și skills-urile apar integral în lecție și le copiezi cu butonul din colțul blocului, în fork, pe branch-ul laboratorului.

::: info 🗺️ Unde ești în Modulul 3 PRO
- **3.1 (publicată):** harness-ul complet pe toate uneltele.
- **3.2 (aici):** SDD complet pe cererea de stornare și cinci skills `SKILL.md`, cu `spec-trace` și `skill-check` în CI.
- **3.3:** MCP sigur, verificări obligatorii în CI și stornarea implementată din spec-ul aprobat aici.

**ex-03, partea a 2-a** (Capitolul 8) continuă același fork, același PR și același raport, `docs/ex-03-report.md`.
:::

::: tip 🔑 BYOK: două unelte, ca în 3.1
Pentru discovery și spec ajunge **orice** unealtă cu un mod fără scriere; toate cinci au unul (2.4). Pentru skills ai nevoie de **două** unelte, cu propriul cont, pentru că un skill se testează pe cel puțin două (6.7); a doua poate fi gratuită sau un model local.
:::

---

<PremiumLesson course="agentic-product-engineering" lesson="session-3-2" />
