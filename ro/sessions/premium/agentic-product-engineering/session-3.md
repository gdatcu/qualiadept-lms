# Sesiunea 3.1 (PRO): Harness-ul complet pe toate uneltele: adaptoare, permisiuni, nested

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/premium/agentic-product-engineering/session-3.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/premium/agentic-product-engineering/session-3-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="https://github.com/gdatcu/qualiadept-agentic-lab" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02A9.58 9.58 0 0 1 12 6.84c.85 0 1.7.11 2.5.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5A10 10 0 0 0 22 12 10 10 0 0 0 12 2z"/></svg>Repo de practică (GitHub)</a>
</div>

M3-Lite ți-a dat un `AGENTS.md` de 82 de linii, verificat pe una sau două unelte. Pentru un om cu o singură unealtă, ajunge o vreme. O echipă reală are cinci unelte care citesc instrucțiunile fiecare altfel, subfoldere cu reguli proprii și riscuri reale: un push pe `main`, un test slăbit ca să treacă, un `.env` trimis într-un prompt. Acolo, o regulă scrisă frumos rămâne o rugăminte până când o unealtă, un check din CI sau o regulă de pe GitHub o face obligatorie. Sesiunea 3.1 transformă fișierul într-un **harness complet**: adaptoare verificate, permisiuni și un hook, fișiere nested, o verificare automată a contradicțiilor și un proprietar. Lucrezi în fork-ul tău FacturaFlow Lite, pe branch-uri noi, pornind de la același `AGENTS.md`.

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- **asociezi** fiecărei reguli critice din `AGENTS.md` o barieră reală (instrucțiune, permisiune, hook, CI, branch protection) și să numești inelul care o oprește;
- **scrii** adaptorul pentru Codex, Claude Code, Gemini CLI, Grok Build și GitHub Copilot și să **demonstrezi** că unealta l-a încărcat;
- **scrii** reguli pe căi sau tipuri de fișiere unde unealta le suportă și să **spui** unde nu le suportă;
- **configurezi** allow / ask / deny și sandbox-ul pentru fiecare unealtă, ca cele trei niveluri „Never do” să devină setări;
- **adaugi** un hook determinist care blochează o comandă interzisă și să **arăți** că o blochează;
- **proiectezi** o structură nested pentru un monorepo: ce rămâne în rădăcină, ce coboară în pachete, cum se aplică precedența;
- **rulezi** o verificare de drift între `AGENTS.md`, fișierele nested și adaptoare, local și în CI;
- **tratezi** harness-ul ca pe un produs: proprietar, review, versiune și changelog;
- **livrezi** ex-03, partea 1: harness-ul instalat pe fork-ul tău, cu dovezile.
:::

> 💡 Știai că? Toate blocurile de cod au un buton de copiere (colțul din dreapta-sus). Tot ce folosești este fie un bloc de cod din lecție, fie există deja în FacturaFlow Lite. Sesiunea PRO nu are arhivă ZIP: copiezi blocurile în fork, pe branch-ul laboratorului.

::: info 🗺️ Unde ești în Modulul 3 PRO
- **3.1 (aici):** adaptoare, permisiuni și hook-uri, structură nested, verificarea de drift, harness-ul ca produs.
- **3.2:** Spec-Driven Development complet și 5 Skills de producție în formatul `SKILL.md`.
- **3.3:** MCP sigur, verificările harness-ului obligatorii în CI și primul feature livrat cap-coadă.

**ex-03, partea 1** (Capitolul 8) adună laboratoarele: adaptoarele pentru două unelte cu dovada încărcării, regulile „Never” transformate în setări și un hook, încercările tale de a le încălca, `scripts/AGENTS.md` și verificarea de drift, roșie apoi verde, în CI.
:::

::: tip 🔑 BYOK: două unelte, nu cinci
Lecția acoperă toate cele cinci unelte, ca să poți configura harness-ul unei echipe mixte. Pentru laboratoare îți ajung **două**, cu propriul cont. A doua poate fi o variantă gratuită sau un model local: contează să compari cum încarcă două unelte aceleași fișiere și cum reacționează la aceleași bariere.
:::

---

<PremiumLesson course="agentic-product-engineering" lesson="session-3" />
