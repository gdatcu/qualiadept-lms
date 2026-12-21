# Context Hygiene Checklist pentru coding agents

> QualiAdept · Agentic Product Engineering Kit (Ediția 2027) · Modulul 2 · versiunea 1.0 (21 decembrie 2026)
> Model-agnostic: comenzile sunt date pentru Claude Code, Codex CLI și Gemini CLI, așa cum apar în documentația oficială la data scrierii. Verifică `/help` în versiunea ta.

## A. Înainte de sesiune (2 minute)

- [ ] Am **un singur task** clar, scris într-o propoziție, cu un criteriu de „gata” verificabil (un test care trece, un endpoint care răspunde cu 200, un bug care nu se mai reproduce).
- [ ] Fișierul de instrucțiuni al proiectului (`AGENTS.md` / `CLAUDE.md` / `GEMINI.md`) e la zi: fără contradicții, fără secrete, fără notițe de sesiune.
- [ ] Dacă continui o muncă începută, am un `HANDOFF.md` scurt (ce s-a făcut, ce s-a decis, ce urmează, ce NU s-a mers).
- [ ] Nu am deschis în context fișiere cu secrete (`.env`, chei, exporturi de date). Am un fișier de ignorare pentru agent unde unealta îl suportă.
- [ ] Știu ce tip de date va vedea agentul și am verificat destinația în **Data Privacy Routing Matrix**.

## B. Pornirea sesiunii

- [ ] Sesiune nouă, curată (`/clear` sau `/new`), nu continuarea unei conversații de ieri despre altceva.
- [ ] Primul mesaj: task-ul + criteriul de „gata” + fișierele relevante (nu tot repo-ul).
- [ ] Am cerut explicit: „Înainte să scrii cod, pune-mi întrebările de clarificare **pe rând, câte una**, și așteaptă răspunsul.”
- [ ] Modul de aprobare e activ (fără `--yolo` / `--dangerously-skip-permissions` pe mașina mea).

## C. În timpul sesiunii

- [ ] Fiecare decizie importantă luată în chat ajunge **în fișier** (instrucțiuni de proiect sau `HANDOFF.md`), nu doar în conversație.
- [ ] Output-urile mari (log-uri, rulări de teste) le filtrez înainte să intre în context: doar eroarea relevantă, nu 2.000 de linii.
- [ ] Verific în registry orice pachet nou propus de agent înainte de instalare (există? de cine e publicat? de când? câte descărcări?).
- [ ] Verific în documentația oficială orice API, flag sau opțiune de configurare pe care nu o recunosc.
- [ ] Citesc diff-ul înainte de commit. Nu accept „am rezolvat” fără test care să dovedească.

## D. Semnale că trebuie să resetezi („îi dă cu virgulă”)

Bifează. **Două semnale = reset.**

- [ ] Repetă o soluție deja respinsă sau un fix deja revertat.
- [ ] Contrazice o regulă din fișierul de instrucțiuni sau o decizie de acum 20 de minute.
- [ ] Inventează fișiere, funcții, endpoint-uri sau pachete care nu există.
- [ ] Răspunsurile devin mai lungi și mai vagi; „probabil”, „ar trebui să meargă”.
- [ ] Unealta a făcut deja o compactare automată și detaliile par pierdute.
- [ ] Ai schimbat subiectul de mai multe ori în aceeași sesiune.
- [ ] Ai lipit în context ceva ce nu trebuia (secret, date personale). **În acest caz: oprești, rotești secretul, anunți, abia apoi continui.**

## E. Protocolul de reset (5 minute)

1. Cere un rezumat de predare: „Scrie în `HANDOFF.md`: obiectivul, ce funcționează, ce am decis și de ce, ce am încercat și NU a mers, pașii următori, fișierele atinse. Maxim 30 de rânduri.”
2. Citește și corectează `HANDOFF.md` (agentul poate rezuma greșit).
3. Mută regulile permanente descoperite în fișierul de instrucțiuni al proiectului.
4. Resetează: `/clear` (Claude Code, Codex, Gemini CLI) sau `/new` (Codex). Folosește `/compact` (Claude Code, Codex) sau `/compress` (Gemini CLI) doar dacă vrei explicit să continui același task cu un rezumat.
5. Pornește din nou cu: task-ul + `HANDOFF.md` + fișierele relevante.

## F. La final de sesiune

- [ ] Testele relevante trec local; am rulat lint-ul.
- [ ] `HANDOFF.md` e actualizat sau șters dacă task-ul s-a încheiat.
- [ ] Nu am lăsat secrete în fișiere, commit-uri, transcripturi sau mesaje de commit.
- [ ] Știu unde își păstrează unealta transcripturile locale și cât timp (ex. Claude Code: `~/.claude/projects/`, 30 de zile implicit, conform documentației oficiale).

## G. Igiena săptămânală a fișierului de instrucțiuni

- [ ] Sub ~200 de rânduri; doar reguli stabile, nu jurnal.
- [ ] Fiecare fapt apare o singură dată (un package manager, un framework de teste, un port, un fus orar).
- [ ] Fiecare regulă e verificabilă (comandă, prag, nume de fișier), nu „scrie cod curat”.
- [ ] Nu conține secrete, date personale, URL-uri interne sensibile sau text copiat din surse externe necunoscute.
- [ ] Versiunile din fișier corespund cu `package.json` / `pyproject.toml` / Dockerfile.
- [ ] Are secțiunile: Scop & context · Stack & versiuni · Comenzi · Convenții de cod · Testare & Definition of Done · Limite & permisiuni · Securitate & date.
