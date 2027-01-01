---
title: "Agentic Product Engineering Kit (Ediția 2027)"
description: "Kit scris, model-agnostic, pentru lucrul cu agenți AI de cod sub control: economia tokenilor, context și securitate (EU AI Act / GDPR), AGENTS.md și Agentic Harness, PR Risk Classifier, Coherence Engineering. 3 sesiuni gratuite + modulele PRO."
---

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/agentic-product-engineering/syllabus.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă programa (PDF)</a>
  <a href="https://github.com/gdatcu/qualiadept-agentic-lab" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02A9.58 9.58 0 0 1 12 6.84c.85 0 1.7.11 2.5.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5A10 10 0 0 0 22 12 10 10 0 0 0 12 2z"/></svg>Repo de practică FacturaFlow Lite (GitHub)</a>
</div>

- 🧭 **Format:** 7 module scrise · teorie, laboratoare ghidate pe un repo real, exerciții cu verificare · fără video
- 🎯 **Nivel:** Intermediar · pentru QA, SDET, dezvoltatori și PM-i care lucrează deja cu cod
- ⏱️ **Durată:** 3 sesiuni gratuite (~3–4 ore fiecare, cu laboratoarele) + 5 module PRO
- 🔓 **Gratuit:** Sesiunile 1, 2 și 3 (Modulele 1, 2 și 3-Lite). Cu un cont gratuit îți salvezi progresul.
- ⭐ **PRO:** Modulul 3 complet și Modulele 4–7, acces pe viață, cu actualizările incluse
- 🔑 **BYOK** (*Bring Your Own Key*): lucrezi cu unealta și cheia ta (Claude Code, Codex, Gemini CLI, Grok Build — fostul Cursor —, GitHub Copilot sau un model local). Kit-ul nu depinde de un singur furnizor.

<CourseProgress :total="30" lang="ro" />

## **🎯 Obiectivele Programului**

Agenții de cod scriu repede. Fără reguli, teste și review, scriu repede și greșit. Kit-ul te învață să pui în jurul lor un **Agentic Harness**: instrucțiuni clare, verificări automate, permisiuni și un mod de lucru în care tu rămâi responsabil pentru ce ajunge în producție.

La finalul kit-ului vei putea să:
- calculezi **costul real per task** al unui agent și să alegi modelul potrivit, în loc de „cel mai bun model” pentru orice;
- explici de ce greșește un LLM (halucinații, *lost in the middle*, *context rot*) și să lucrezi cu **igienă de context**;
- decizi ce date pot ajunge într-un model din cloud, conform **GDPR** și **EU AI Act**, și să te aperi de **prompt injection** și scurgeri de secrete;
- scrii un **`AGENTS.md`** ca sursă unică de adevăr pentru orice unealtă și să verifici că agentul chiar îl respectă;
- construiești un **PR Risk Classifier** și un flux de **Adversarial Review** care blochează automat schimbările riscante (PRO);
- duci un prototip „vibe-coded” la standard de producție și lucrezi într-un **Pod de 3** cu Business și Coherence Engineering (PRO).

Toate laboratoarele folosesc același proiect: **[FacturaFlow Lite](https://github.com/gdatcu/qualiadept-agentic-lab)**, un mini-API de facturare în TypeScript (Node 24, zero dependențe), cu bug-uri plantate, date și secrete false, scripturi de măsurare și CI.

---

## **📅 Structura Curriculei (Syllabus)**

### **🔓 Sesiunile gratuite**

> * **[Sesiunea 1 — Modulul 1: Resetarea & Economia Tokenilor](/ro/sessions/agentic-product-engineering/session-1)** <SessionBadge :challenges="['ape-s1-1','ape-s1-2','ape-s1-3','ape-s1-4','ape-s1-5','ape-s1-6','ape-s1-7','ape-s1-8','ape-s1-9','ape-s1-10']" lang="ro" />
>   * Cele 4 stagii ale adopției AI (Fear → Curiosity → Experimentation → Systematization) și autoevaluarea ta.
>   * De la „tichete Jira pontate” la Product Ownership: livrabile, nu ore.
>   * Ce este un token, cum se facturează și cât costă un task: abonamente vs. API vs. modele locale.
>   * *Laboratoare:* tokeni RO vs. EN, costul a 3 task-uri reale, același bug reparat cu două modele, jurnal de tokeni pe 5 zile.
>   * *Artefacte:* `career-audit-template.md`, `model-cost-calculator`, cheatsheet. *Exercițiul ex-01:* auditul propriului workflow.
>
> * **[Sesiunea 2 — Modulul 2: „Psihologia” LLM-urilor, Contextul & Securitatea Enterprise](/ro/sessions/agentic-product-engineering/session-2)** <SessionBadge :challenges="['ape-s2-1','ape-s2-2','ape-s2-3','ape-s2-4','ape-s2-5','ape-s2-6','ape-s2-7','ape-s2-8','ape-s2-9','ape-s2-10']" lang="ro" />
>   * Next-token prediction, temperatură, halucinații de cod și *slopsquatting*.
>   * *Lost in the middle*, *context rot*, compactarea contextului și protocolul de reset.
>   * GDPR și EU AI Act pentru ingineri, prompt injection, secrete în cod și transcripturi, modele locale vs. Frontier.
>   * *Laboratoare:* lost in the middle pe viu, prompt injection într-un sandbox, vânătoarea de secrete, clasificarea datelor.
>   * *Artefacte:* `data-privacy-routing-matrix.md`, `context-hygiene-checklist.md`, cheatsheet. *Exercițiul ex-02:* curățarea unui context „otrăvit”.
>
> * **[Sesiunea 3 — Modulul 3-Lite: Agentic Harness — primul tău AGENTS.md](/ro/sessions/agentic-product-engineering/session-3-lite)** <SessionBadge :challenges="['ape-s3l-1','ape-s3l-2','ape-s3l-3','ape-s3l-4','ape-s3l-5','ape-s3l-6','ape-s3l-7','ape-s3l-8','ape-s3l-9','ape-s3l-10']" lang="ro" />
>   * Codebase-ul ca „cutie neagră” și cele 4 inele ale harness-ului.
>   * `AGENTS.md` ca sursă unică de adevăr și cum îl citesc azi Codex, Claude Code, Gemini CLI, Grok Build și GitHub Copilot.
>   * Ce pui și ce nu pui în fișier; Spec-Driven Development; Skills și MCP la nivel de concept.
>   * *Laboratoare:* AGENTS.md + testul de ascultare, exportul CSV pornind de la specificație, același bug cu și fără AGENTS.md.
>   * *Artefacte:* `AGENTS.template.md`, două exemple completate, checklist, cheatsheet. *Exercițiul ex-03-lite:* verifici că agentul respectă fișierul.

### **⭐ Modulele PRO**

> * **[Modulul 3 complet: Agentic Harness model-agnostic](/ro/sessions/premium/agentic-product-engineering/session-3)** 🔒 · 3 sesiuni
>   * *Sesiunea 3.1 (disponibilă):* harness-ul complet pe toate uneltele: adaptoare pentru Codex, Claude Code, Gemini CLI, Grok Build și GitHub Copilot, verificate pe versiunile curente; permisiuni și un hook care transformă regulile „Never do” în bariere; structura nested pentru monorepo; verificarea automată a contradicțiilor (drift) în CI.
>   * *[Sesiunea 3.2](/ro/sessions/premium/agentic-product-engineering/session-3-2) (disponibilă):* Spec-Driven Development complet, de la o cerință vagă de business la un spec executabil pe FacturaFlow Lite, și 5 skill-uri de producție (generare teste, migrare de date, refactoring modular, documentare API, debugging).
>   * *Sesiunea 3.3 (în pregătire):* configurație MCP sigură (GitHub + bază de date read-only) și regulile de siguranță aferente.
>   * *Exercițiul ex-03*, în trei părți: instalezi Harness-ul (3.1), scrii spec-ul, testele roșii și skill-urile (3.2), apoi livrezi primul feature cap-coadă din spec, cu verificare automată (3.3).
>
> * **[Modulul 4: Controlul calității la viteză 5x — Adversarial Review & PR Risk Classifier](/ro/sessions/premium/agentic-product-engineering/session-4)** 🔒
>   * Ce rămâne valabil din Clean Code (modularizare, coeziune, SRP, CQRS) când codul e scris de agenți.
>   * Adversarial Agents: un agent „atacă” codul scris de alt agent înainte de review-ul uman.
>   * PR Risk Classifier pe două straturi: reguli deterministe + strat LLM opțional; Low / Mid / High Risk.
>   * *Artefacte:* `pr-risk-classifier.yml`, skill-ul `adversarial-review`. *Exercițiul ex-04:* un PR vulnerabil, blocat automat.
>
> * **[Modulul 5: Vibe Fixing, Sandbox pentru non-tehnici & Migrări „la firul ierbii”](/ro/sessions/premium/agentic-product-engineering/session-5)** 🔒
>   * Protocolul Vibe Fixing: un prototip generat de un PM sau fondator, adus la standard de producție.
>   * Sandbox izolat pentru Business/PM și metoda „Vertical Spike” pentru migrarea sistemelor legacy.
>   * *Exercițiul ex-05:* o mini-aplicație „vibe-coded” cu probleme plantate, adusă la standard de producție.
>
> * **[Modulul 6: Pod-ul de 3, Coherence Engineering & Human Skills](/ro/sessions/premium/agentic-product-engineering/session-6)** 🔒
>   * Pod-ul de 3: Business/PM + Product Engineer + Coherence Engineer; product pruning; proactive prototyping.
>   * *Artefacte:* `stakeholder-discovery-script.md`, `product-pruning-audit.md`, `impact-brag-doc-template.md`. *Exercițiul ex-06.*
>
> * **[Modulul 7: Învățare 10x, System Design & Provocarea „Primii 500 RON”](/ro/sessions/premium/agentic-product-engineering/session-7)** 🔒
>   * Mini-Lab zilnic (max 200 de linii) cu AI-ul ca mentor de System Design; regula 30/70; automatizări pentru industrii non-tech.
>   * Proiect final la alegere: Track Angajat sau Track Antreprenor („Primii 500 RON”).

---

## **🏆 Livrabilele Finale ale Cursanților (Portofoliu GitHub)**

- Fork-ul tău de **FacturaFlow Lite** cu cele 4 bug-uri reparate, testele trecute și exportul CSV construit din spec.
- Un **`AGENTS.md`** funcțional pentru proiectul tău, cu dovada „testului de ascultare” în cel puțin două unelte.
- **Auditul de workflow** (ex-01) cu bugetul lunar de tokeni și primele 3 task-uri delegate.
- **Matricea de rutare a datelor** completată pentru echipa ta și un context de proiect curățat (ex-02).
- *PRO:* PR Risk Classifier în GitHub Actions, raportul de Adversarial Review și proiectul final.

---

## **🔑 Cum funcționează accesul PRO**

<div class="qa-play-hide">

1. Cumperi kit-ul din shop-ul QualiAdept de pe Buy Me a Coffee.
2. Te autentifici pe qualiadept.eu cu **aceeași adresă de e-mail** pe care ai folosit-o la plată.
3. Modulele PRO se deschid automat. Nu trebuie să aștepți un e-mail de confirmare de la mine.

::: tip 💬 Ai cumpărat și nu se deschide?
Cel mai des, e-mailul de la plată diferă de cel cu care te autentifici. Scrie-mi de pe adresa folosită la plată și rezolv manual.
:::

</div>
<div class="qa-play-only">

Sesiunile PRO se deschid pentru conturile cu acces PRO. Ai deja acces? Autentifică-te cu adresa ta de e-mail și deschide prima sesiune PRO.

</div>

## **⚖️ Ce nu este acest kit**

- Nu este un curs video și nu are sesiuni live.
- Nu promite câștiguri sau un loc de muncă. Te învață un mod de lucru pe care îl aplici tu.
- Capitolele despre EU AI Act și GDPR explică regulile pe înțelesul echipelor tehnice. Nu sunt consultanță juridică.
