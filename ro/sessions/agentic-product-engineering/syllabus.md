---
title: "Agentic Product Engineering Kit (Ediția 2027)"
---

- 🧭 **Format:** 7 module scrise · playbook, artefacte gata de folosit și exerciții cu verificare · fără video
- 🔓 **Gratuit:** Modulul 1, Modulul 2 și Modulul 3-Lite (cu un cont gratuit îți salvezi progresul)
- ⭐ **PRO:** Modulul 3 complet și Modulele 4–7, acces pe viață, cu actualizările incluse
- 🔑 **BYOK** (*Bring Your Own Key*): lucrezi cu contul tău de Gemini, Claude, Codex sau Cursor. Kit-ul nu depinde de un singur furnizor.
- 🎯 **Pentru:** QA, SDET, dezvoltatori și PM-i care vor să lucreze cu agenți AI în mod controlat, nu la noroc

<CourseProgress :total="24" lang="ro" />

::: info 🧪 De ce există kit-ul
Agenții de cod scriu repede. Fără reguli, teste și review, scriu repede și greșit. Kit-ul te învață să pui în jurul lor un „harness”: instrucțiuni clare, verificări automate și un mod de lucru în care tu rămâi responsabil pentru ce ajunge în producție.
:::

---

## **📅 Structura kit-ului**

### **🔓 Modulele gratuite**

> * **[Modulul 1: Resetarea & Economia Tokenilor](/ro/sessions/agentic-product-engineering/session-1)** <SessionBadge :challenges="['ape-s1-1','ape-s1-2','ape-s1-3','ape-s1-4','ape-s1-5','ape-s1-6','ape-s1-7','ape-s1-8']" lang="ro" />
>   * Cele 4 stagii ale adopției AI (Fear → Curiosity → Experimentation → Systematization) și autoevaluarea ta.
>   * De la „tichete Jira pontate” la Product Ownership: livrabile, nu ore.
>   * Economia reală: abonamente consumer vs. bugete API vs. modele locale, cu un calcul de cost per task.
>   * Artefacte: `career-audit-template.md` și `model-cost-calculator.md`. Exercițiul ex-01: cele 3 task-uri pe care le delegi agenților.
>
> * **[Modulul 2: „Psihologia” LLM-urilor, Contextul & Securitatea Enterprise](/ro/sessions/agentic-product-engineering/session-2)** <SessionBadge :challenges="['ape-s2-1','ape-s2-2','ape-s2-3','ape-s2-4','ape-s2-5','ape-s2-6','ape-s2-7','ape-s2-8']" lang="ro" />
>   * Intuiția tehnică: tokeni, natura probabilistică, halucinații și de ce calitatea scade în sesiunile lungi.
>   * Context management: ce se pierde la compaction, memoria de proiect, întrebările puse pe rând.
>   * EU AI Act și GDPR pentru echipele care folosesc agenți: ce date nu pleacă în cloud, prompt injection, modele locale vs. Frontier.
>   * Artefacte: `data-privacy-routing-matrix.md` și `context-hygiene-checklist.md`. Exercițiul ex-02: un context „otrăvit” de reparat.
>
> * **[Modulul 3-Lite: Agentic Harness — primul tău AGENTS.md](/ro/sessions/agentic-product-engineering/session-3-lite)** <SessionBadge :challenges="['ape-s3l-1','ape-s3l-2','ape-s3l-3','ape-s3l-4','ape-s3l-5','ape-s3l-6','ape-s3l-7','ape-s3l-8']" lang="ro" />
>   * Codebase-ul ca „cutie neagră” îmbrăcată într-un Harness de agenți-paznici.
>   * `AGENTS.md` ca sursă unică de adevăr și cum îl citesc azi Codex, Claude Code, Gemini CLI, Cursor și Copilot.
>   * Ce pui și ce nu pui în fișier; Spec-Driven Development pe scurt; Skills și MCP la nivel de concept.
>   * Artefact: un `AGENTS.md` minimal, gata de pus în proiectul tău. Exercițiul ex-03-lite: verifici că agentul îl respectă.

### **⭐ Modulele PRO**

> * **[Modulul 3: Agentic Harness complet (model-agnostic)](/ro/sessions/premium/agentic-product-engineering/session-3)** 🔒
>   * Arhitectura completă: `AGENTS.md` ca sursă unică de adevăr + adaptoare pentru Claude Code, Gemini CLI, Codex, Cursor și GitHub Copilot, verificate pe versiunile curente.
>   * Spec-Driven Development: de la o cerință vagă de business la un spec executabil de agenți, pe aplicația demo a kit-ului.
>   * Shift-Left Knowledge: 5 skill-uri de producție (generare teste, migrare DB, refactoring modular, documentare API, debugging).
>   * Configurație template pentru servere MCP (GitHub + bază de date read-only) și regulile de siguranță aferente.
>   * Exercițiul ex-03: instalezi Harness-ul pe aplicația demo și livrezi primul feature cap-coadă din spec, cu verificare automată.
>
> * **[Modulul 4: Controlul calității la viteză 5x — Adversarial Review & PR Risk Classifier](/ro/sessions/premium/agentic-product-engineering/session-4)** 🔒
>   * Ce rămâne valabil din Clean Code (modularizare, coeziune, decuplare, SRP, CQRS) când codul e scris de agenți.
>   * Adversarial Agents: un agent „atacă” codul scris de alt agent (securitate, edge cases, performanță) înainte de review-ul uman.
>   * PR Risk Classifier pe două straturi: reguli deterministe (fără cheie API) + strat LLM opțional cu cheia ta; Low / Mid / High Risk.
>   * Menținerea modelului mental: diagrame Mermaid generate automat și jurnalul cognitiv săptămânal.
>   * Artefacte: workflow GitHub Actions `pr-risk-classifier.yml` și skill-ul `adversarial-review`. Exercițiul ex-04: un PR vulnerabil intenționat, blocat automat.
>
> * **[Modulul 5: Vibe Fixing, Sandbox pentru non-tehnici & Migrări „la firul ierbii”](/ro/sessions/premium/agentic-product-engineering/session-5)** 🔒
>   * Protocolul Vibe Fixing: preiei un prototip generat de un PM sau fondator și îl aduci la standard de producție (logging, error handling, auth, teste).
>   * Workspace cu „betoane” pentru Business/PM: un sandbox izolat în care se poate prototipa fără să fie atins core-ul.
>   * Metoda „Vertical Spike”: migrezi un sistem legacy lustruind manual un singur feature vertical, apoi îl folosești ca șablon pentru agenți.
>   * Artefacte: `vibe-to-prod-audit-checklist.md`, `safe-prototyping-workspace/`, `vertical-spike-migration-guide.md`.
>   * Exercițiul ex-05: o mini-aplicație „vibe-coded” cu probleme plantate, adusă la standard de producție.
>
> * **[Modulul 6: Pod-ul de 3, Coherence Engineering & Human Skills](/ro/sessions/premium/agentic-product-engineering/session-6)** 🔒
>   * Dinamica Pod-ului de 3: Business/PM + Product Engineer + Coherence Engineer.
>   * Coherence Engineering (noul QA): product pruning, ca să nu se fragmenteze produsul când feature-urile se livrează de 5 ori mai repede.
>   * Proactive Prototyping: discuți direct cu stakeholderii, validezi un prototip făcut în 15 minute și vii cu soluția.
>   * Negocierea pe bază de Impact Case Study, nu de vechime.
>   * Artefacte: `stakeholder-discovery-script.md`, `product-pruning-audit.md`, `impact-brag-doc-template.md`. Exercițiul ex-06.
>
> * **[Modulul 7: Învățare 10x, System Design & Provocarea „Primii 500 RON”](/ro/sessions/premium/agentic-product-engineering/session-7)** 🔒
>   * Metoda „Mini-Lab zilnic (max 200 de linii)”: AI-ul ca mentor de System Design în pastile de 15 minute pe zi.
>   * Regula 30/70 în piața software: unde se poate intra cu un micro-produs și unde nu.
>   * Arbitrajul white-collar: automatizarea fluxurilor din industrii non-tech (notariate, contabilitate, legal, clinici).
>   * Artefacte: `daily-200-line-lab-prompt.md`, `micro-product-validation-sheet.md`, `white-collar-automation-blueprints.md`.
>   * Proiect final la alegere: Track Angajat (Harness + Risk Classifier la job sau în portofoliu) sau Track Antreprenor („Primii 500 RON”).

---

## **🔑 Cum funcționează accesul PRO**

1. Cumperi kit-ul din shop-ul QualiAdept de pe Buy Me a Coffee.
2. Te autentifici pe qualiadept.eu cu **aceeași adresă de e-mail** pe care ai folosit-o la plată.
3. Modulele PRO se deschid automat. Nu trebuie să aștepți un e-mail de confirmare de la mine.

::: tip 💬 Ai cumpărat și nu se deschide?
Cel mai des, e-mailul de la plată diferă de cel cu care te autentifici. Scrie-mi de pe adresa folosită la plată și rezolv manual.
:::

## **⚖️ Ce nu este acest kit**

- Nu este un curs video și nu are sesiuni live.
- Nu promite câștiguri sau un loc de muncă. Te învață un mod de lucru pe care îl aplici tu.
- Capitolele despre EU AI Act și GDPR explică regulile pe înțelesul echipelor tehnice. Nu sunt consultanță juridică.
