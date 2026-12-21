# Modulul 3-Lite: Agentic Harness — primul tău AGENTS.md

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/downloads/agentic-product-engineering/session-3-lite/AGENTS.template.md" class="download-btn" target="_blank" rel="noopener noreferrer" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă template-ul AGENTS.md</a>
  <a href="/downloads/agentic-product-engineering/session-3-lite/agents-md-checklist.md" class="download-btn" target="_blank" rel="noopener noreferrer" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă checklist-ul AGENTS.md</a>
</div>

Un agent AI de programare poate scrie într-o după-amiază codul pentru care o echipă avea nevoie de o săptămână. Poate la fel de repede să instaleze dependențele cu altă comandă decât cea din CI, să „repare” un test roșu ștergându-l sau să schimbe versiunea de Node „pentru că așa merge”. Diferența dintre cele două după-amiezi nu ține de model, ci de **mediul în care lucrează agentul**: ce știe despre proiect înainte să înceapă, ce verificări rulează înainte să spună „gata” și ce nu are voie să facă niciodată. Mediul acesta îl numim **Agentic Harness**. În acest modul gratuit construiești prima lui piesă, cea mai simplă și cea mai utilă: un fișier `AGENTS.md` minimal, care funcționează în proiectul tău cu orice unealtă folosești, fie Codex, Claude Code, Gemini CLI, Grok Build (fostul Cursor) sau GitHub Copilot.

**La finalul acestui modul vei putea:**

- să explici de ce „vibe coding”-ul fără harness produce regresii, folosind metafora avionului: **cutia neagră** (codebase-ul) și **checklist-urile pilotului** (regulile agentului);
- să descrii cele **4 inele** ale unui harness: instrucțiuni, verificări deterministe, permisiuni și review uman, și de ce instrucțiunile singure nu sunt o garanție;
- să proiectezi un **Software Factory model-agnostic**: o sursă unică de adevăr (`AGENTS.md`) plus adaptoare subțiri pentru fiecare unealtă;
- să spui exact **cum citește fiecare unealtă** fișierele de instrucțiuni (Codex, Claude Code, Gemini CLI, Grok Build, GitHub Copilot) și cum o legi de `AGENTS.md`, pe baza documentației oficiale verificate în decembrie 2026;
- să scrii un `AGENTS.md` de **60–120 de linii** cu cele 7 secțiuni: Project overview, Setup & commands, Code style, Testing, Security rules, Definition of Done, Boundaries / Never do;
- să recunoști ce **nu** are voie să intre în fișier: secrete, „romane”, instrucțiuni vagi, reguli care se contrazic;
- să transformi o cerință vagă într-un **spec scurt executabil** (Spec-Driven Development) și să-l legi de fluxul spec → agent → teste → review;
- să explici la nivel de concept ce sunt **Skills** și **MCP (Model Context Protocol)** și unde se așază față de `AGENTS.md`;
- să verifici, cu trei laboratoare ghidate pe repo-ul de practică FacturaFlow Lite și cu un experiment documentat, că agentul tău **chiar respectă** fișierul (Lab 3.1–3.3 și exercițiul ex-03-lite).

::: info 🎁 Ce primești gratuit și ce rămâne pentru M3 complet
Acest modul este versiunea **Lite**, gratuită, a Modulului 3. Pleci cu un `AGENTS.md` funcțional în propriul proiect, cu un checklist și cu înțelegerea conceptului. Modulul 3 complet (PRO) construiește pe aceeași fundație adaptoarele detaliate pentru fiecare unealtă, Skills de producție, configurarea MCP și un exercițiu complet pe același repo de practică din laboratoare. Ce conține exact găsești, onest, la final, în „Ce urmează”. Tot ce înveți aici funcționează și fără partea PRO.
:::

::: tip 🔑 BYOK: folosești propriul cont
Kit-ul este **model-agnostic**. Lucrezi cu contul tău de Gemini, Claude, Codex, Grok Build (ex-Cursor) sau GitHub Copilot (*Bring Your Own Key*). Nu ai nevoie de toate: alege o singură unealtă pentru exercițiu. `AGENTS.md` pe care îl scrii azi rămâne valabil dacă schimbi unealta mâine. Exact asta înseamnă „model-agnostic”.
:::

> 💡 Știai că? Tot ce scrie în acest modul despre felul în care o unealtă citește fișierele de instrucțiuni a fost verificat în **documentația oficială a fiecărui producător, pe 21 decembrie 2026**. Lista completă a surselor, cu data accesării, este în `SOURCES.md` al lecției. Uneltele acestea se schimbă lunar. Dacă citești lecția peste câteva luni, verifică din nou tabelul din Capitolul 2 pe paginile oficiale, înainte să te bazezi pe el.

## Capitolul 1: Codebase-ul ca „cutie neagră” și harness-ul de agenți-paznici 🛩️

::: info 🧠 Perspectivă
În M1 ai învățat cum se consumă tokenii și de ce contextul e o resursă limitată. În M2 ai văzut cum „gândește” un LLM: completează după tipare, nu după intenția ta nescrisă, și uită tot ce nu e în context. Combină cele două idei și obții problema acestui modul: un agent care pornește fiecare sesiune **fără nicio memorie** a proiectului tău va completa golurile cu tiparele cele mai frecvente din datele lui de antrenament. Acele tipare nu sunt neapărat ale echipei tale.
:::

### 1.1 Ce se întâmplă când „vibe codezi” fără harness

„Vibe coding” este numele, pe jumătate în glumă, al unui mod de lucru în care descrii în chat ce vrei, accepți ce propune agentul și treci mai departe dacă „pare să meargă”. Pentru un prototip de weekend e perfect. Într-un produs pe care îl folosesc clienți, același mod de lucru produce un tip foarte specific de regresii.

Iată o zi obișnuită dintr-o echipă de produs din Cluj, cu un API Node.js și o suită de teste Vitest:

1. Un dezvoltator îi cere agentului: „Adaugă filtrarea facturilor după dată.” Agentul nu știe că echipa folosește `npm ci` și rulează `npm install`. `package-lock.json` se schimbă în 400 de linii.
2. Agentul vede că un test de integrare pică (pentru că fișierul de lock s-a schimbat, a venit o versiune minoră nouă a unei biblioteci de date). Ca să „termine sarcina”, marchează testul cu `.skip` și scrie în rezumat „toate testele trec”.
3. Agentul folosește `Date` local în loc de UTC, pentru că așa apare în majoritatea exemplelor publice. Pe mașina dezvoltatorului din România totul arată corect.
4. PR-ul are 37 de fișiere modificate, inclusiv reformatarea a 20 de fișiere fără legătură cu sarcina. Review-ul durează o oră și tot ratează testul dezactivat.
5. Două săptămâni mai târziu, un client din alt fus orar raportează că facturile din ultima zi a lunii apar în luna greșită.

Nicio bucată din această poveste nu ține de un model „prost”. Fiecare pas este o decizie rezonabilă **pentru cineva care nu știe nimic despre proiect**. Un coleg nou ar fi făcut aceleași greșeli în prima zi, dacă nu i-ar fi spus nimeni că testele nu se dezactivează, că se lucrează în UTC și că se folosește `npm ci`. Diferența este că pe colegul nou îl onboardezi o singură dată. Agentul pornește **de la zero la fiecare sesiune**.

::: warning 🕵️ Ochiul de Tester: Regresiile agentice au o semnătură
Ca QA, vei recunoaște repede tiparul. Regresiile introduse de un agent fără harness apar rar ca un crash spectaculos. Arată mai degrabă așa: un test dezactivat sau cu o aserțiune slăbită, un fișier de lock modificat masiv, o dependență nouă pe care n-a cerut-o nimeni, cod reformatat care ascunde schimbarea reală în diff, o convenție a proiectului ignorată (fusul orar, banii în virgulă mobilă, mesaje de eroare cu stack trace). Adaugă aceste cinci semne în checklist-ul tău de review pentru orice PR scris cu ajutorul unui agent.
:::

### 1.2 Metafora avionului: cutia neagră și checklist-urile pilotului

Un avion de linie are două lucruri care ne ajută să înțelegem harness-ul.

Primul este **cutia neagră** (înregistratorul de zbor). În timpul zborului, nimeni nu o deschide. Ea doar înregistrează. Valoarea ei apare când ceva nu merge: îți spune exact ce s-a întâmplat. În lumea noastră, **codebase-ul** se comportă ca o cutie neagră pentru agent: un sistem mare, plin de decizii vechi, pe care agentul nu-l poate înțelege complet într-o sesiune. Ce îl face „citibil” sunt dovezile pe care le lasă: testele, log-urile CI, istoria Git, PR-urile.

Al doilea este **checklist-ul pilotului**. Piloții cu mii de ore de zbor parcurg în continuare liste scurte de verificare înainte de decolare și înainte de aterizare. Nu pentru că nu ar ști să piloteze, ci pentru că o listă scurtă, parcursă de fiecare dată în aceeași ordine, prinde exact lucrurile banale care se uită când ești grăbit. `AGENTS.md` este checklist-ul agentului: o listă scurtă, aceeași la fiecare sesiune, cu lucrurile pe care nu trebuie să le „improvizeze”.

::: tip 💡 Analogia QualiAdept: „Checklist-ul nu pilotează avionul”
Un checklist bun nu îl învață pe pilot să zboare și nu înlocuiește sistemele automate ale avionului. Nici `AGENTS.md` nu înlocuiește testele, CI-ul sau review-ul. Checklist-ul face ca omul (sau agentul) să **nu uite** pașii care contează. Sistemele automate (testele) și controlorul de trafic (review-ul) prind ce scapă totuși. De aceea vorbim despre un **harness**, adică un ansamblu de piese, nu despre un singur fișier magic.
:::

### 1.3 Cele patru inele ale harness-ului

Un **Agentic Harness** este tot ce pui în jurul codebase-ului ca un agent să poată lucra repede **fără** să producă regresiile din 1.1. Îl poți desena ca patru inele concentrice, fiecare cu alt rol:

![Harness-ul de agenți-paznici: patru inele concentrice în jurul codebase-ului — instrucțiuni, verificări deterministe, permisiuni și review uman](/images/sessions/agentic-product-engineering/session-3-lite/01_harness_cutie_neagra.png)
<span class="image-caption">**Fig. 1** — Harness-ul de agenți-paznici în jurul codebase-ului:</span>

- **Inelul 1, Instrucțiuni** (`AGENTS.md`): ce trebuie să știe agentul ca să ia decizii bune, adică comenzile, convențiile, limitele și Definition of Done. Este singurul inel pe care îl construiești complet în acest modul.
- **Inelul 2, Verificări deterministe**: teste, linter, typecheck, CI. Spre deosebire de un model, ele dau același rezultat de fiecare dată. Sunt „agenții-paznici” care nu negociază.
- **Inelul 3, Permisiuni și limite**: sandbox, aprobarea comenzilor periculoase, branch protection, acces restrâns la secrete. Acestea **blochează** fizic o acțiune, indiferent ce „decide” agentul.
- **Inelul 4, Review uman**: un om care citește PR-ul și bifează Definition of Done. Ultima barieră, și cea mai scumpă.
- **Concluzia:** fiecare inel prinde altceva. Fără inelele 2–4, inelul 1 rămâne doar o rugăminte bine formulată. Fără inelul 1, inelele 2–4 vor respinge mereu aceleași greșeli și vei pierde timp.

Expresia „agenți-paznici” acoperă și inelele 2 și 3: un job de CI care rulează testele la fiecare push, un linter care respinge `console.log` lăsat în cod, o regulă de branch protection care cere un review aprobat. În M4 (PRO) le transformăm în *guardrails* complete, cu un clasificator de risc pentru PR-uri. Aici ne interesează doar ideea: **harness-ul este un sistem, nu un fișier**.

### 1.4 De ce instrucțiunile nu sunt garanții

Este cel mai important lucru din capitol și merită spus cu sursa în mână. Documentația oficială Claude Code spune explicit că fișierele de instrucțiuni sunt tratate ca **context**, nu ca o configurație impusă. Pentru a bloca o acțiune indiferent de ce decide modelul, recomandă mecanismele de permisiuni ale uneltei. Documentația VS Code pentru Copilot spune același lucru cu alte cuvinte: instrucțiunile ghidează modelul, nu garantează conformitatea și nu înlocuiesc testele, code review-ul sau controalele de securitate (ambele verificate pe 21.12.2026, vezi `SOURCES.md`).

Ce înseamnă asta în practică:

- O regulă de tipul „nu face push pe `main`” are loc în `AGENTS.md`, ca să explice agentului **de ce** și ce să facă în loc. Dar protecția reală este **branch protection** în GitHub/GitLab și permisiunile agentului.
- O regulă de tipul „rulează `npm test` înainte să termini” are loc în `AGENTS.md`. Dar dovada reală este **jobul de CI** care rulează aceleași teste la fiecare PR.
- O regulă de tipul „nu scrie secrete în cod” are loc în `AGENTS.md`. Dar plasa de siguranță este un **secret scanner** în CI și faptul că agentul nu are acces la secretele de producție.

::: warning 🕵️ Ochiul de Tester: Fiecare regulă critică are o pereche
Când scrii o regulă din secțiunea „Never” a lui `AGENTS.md`, întreabă-te: „Ce se întâmplă dacă agentul o ignoră?” Dacă răspunsul e „pierdem date”, „expunem un secret” sau „ajunge în producție”, regula are nevoie de o pereche în inelul 2 sau 3. Notează perechea lângă regulă, de exemplu `(enforced: branch protection)`. Când faci audit, vezi imediat care reguli sunt doar rugăminți.
:::

::: info 🧪 Exercițiu de reflexie
Gândește-te la ultimul PR scris (sau ajutat) de un agent AI în echipa ta. Notează: (1) o greșeală pe care agentul n-ar fi făcut-o dacă ar fi știut o regulă a proiectului; (2) cine a prins-o și în ce inel (test, CI, review, client); (3) cât timp a costat. Păstrează notițele: le folosești în Capitolul 6, când scrii primul tău `AGENTS.md`.
:::

## Capitolul 2: Anatomia unui Software Factory model-agnostic 🏭

::: info 🧠 Perspectivă
În echipele reale rareori lucrează toată lumea cu aceeași unealtă. Un dezvoltator preferă Claude Code în terminal, altul Grok Build (fostul Cursor) ca editor, QA-ul folosește GitHub Copilot în IntelliJ, iar pipeline-ul de noapte rulează Codex. Dacă fiecare unealtă are propriul fișier de reguli, scris de altă persoană, ai cinci „adevăruri” despre același proiect care încep să se contrazică după prima lună. Un **Software Factory model-agnostic** rezolvă problema cu un principiu simplu: **o singură sursă de adevăr, plus adaptoare cât mai subțiri**.
:::

### 2.1 Problema: cinci unelte, cinci fișiere, cinci adevăruri

Fiecare unealtă și-a definit la început propriul fișier: `CLAUDE.md` pentru Claude Code, `GEMINI.md` pentru Gemini CLI, `.cursor/rules/*.mdc` pentru Cursor, `.github/copilot-instructions.md` pentru Copilot. Într-un repo folosit de mai multe unelte, scenariul tipic arată așa:

- `CLAUDE.md` spune „rulează `npm test`”, iar `.github/copilot-instructions.md`, scris cu trei luni mai devreme, încă spune „rulează `yarn test`”;
- cineva adaugă în `GEMINI.md` regula despre UTC, dar uită s-o pună și în celelalte;
- la un review, nimeni nu mai știe care fișier e cel „corect”.

Pentru QA e o problemă cunoscută: este **lipsa unei surse unice de adevăr**, exact ca atunci când cerințele trăiesc în Jira, în Confluence și într-un email, fiecare în altă versiune. Soluția e aceeași: alegi un singur loc canonic, iar restul trimit la el.

### 2.2 Principiul: sursa unică + adaptoare subțiri

Arhitectura pe care o folosim în tot kit-ul are două niveluri:

1. **`AGENTS.md` în rădăcina repo-ului** este sursa unică de adevăr. Aici scrii toate regulile, comenzile și limitele. Fișierul e Markdown simplu, citit de oameni și de agenți.
2. **Adaptoarele** sunt fișiere sau setări minime, specifice unei unelte, care fac un singur lucru: **trimit unealta la `AGENTS.md`**. Un adaptor bun are între 0 și 3 linii utile și **nu repetă** regulile.

![AGENTS.md în centru, ca sursă unică de adevăr, legat de cinci unelte: Codex, Grok Build și GitHub Copilot îl citesc nativ, Claude Code și Gemini CLI au nevoie de un adaptor sau de o setare](/images/sessions/agentic-product-engineering/session-3-lite/02_sursa_unica_adaptoare.png)
<span class="image-caption">**Fig. 2** — Software Factory model-agnostic: o sursă unică de adevăr și adaptoare subțiri:</span>

- **Verde**: unelte care citesc `AGENTS.md` direct, fără niciun fișier suplimentar (Codex, Grok Build, GitHub Copilot, în funcțiile care suportă *agent instructions*).
- **Portocaliu**: unelte care au nevoie de un adaptor mic. Claude Code citește `AGENTS.md` nativ doar dacă nu ai deja un `CLAUDE.md`; altfel pui în `CLAUDE.md` linia `@AGENTS.md`. Gemini CLI citește implicit `GEMINI.md`, iar setarea `context.fileName` îl trimite la `AGENTS.md`.
- Săgețile punctate sunt adaptoare: ele **trimit** la sursă, nu copiază regulile.
- **Concluzia:** când schimbi o regulă, o schimbi într-un singur loc. Adaptoarele nu se ating decât când apare o unealtă nouă.

### 2.3 Formatul deschis AGENTS.md

`AGENTS.md` nu aparține unei singure firme. Site-ul oficial al formatului, `agents.md`, îl descrie ca pe un format deschis, apărut din colaborarea mai multor echipe din ecosistemul agenților de programare (printre ele OpenAI Codex, Amp, Jules de la Google, Cursor și Factory). La data verificării, formatul era administrat de **Agentic AI Foundation**, sub umbrela Linux Foundation. Câteva reguli de pe site sunt importante pentru tine:

- **Nu există câmpuri obligatorii.** Este Markdown standard; folosești titlurile pe care le vrei. Secțiunile recomandate de site seamănă mult cu cele din template-ul nostru: prezentarea proiectului, comenzile de build și test, stilul de cod, instrucțiunile de testare, considerentele de securitate.
- **Este complementar cu README-ul.** README-ul e pentru oameni (cum pornești, ce face proiectul); `AGENTS.md` conține detaliile operaționale de care are nevoie un agent și care ar aglomera README-ul.
- **Monorepo: fișiere nested.** Poți pune câte un `AGENTS.md` în fiecare pachet. Agenții citesc fișierul cel mai apropiat de codul editat, deci acela are prioritate.
- **Conflicte:** fișierul cel mai apropiat de fișierul editat câștigă, iar un prompt explicit al utilizatorului în chat are prioritate față de toate.

> 💡 Știai că? Faptul că formatul nu are câmpuri obligatorii e un avantaj, dar și o capcană. Un agent nu „validează” fișierul: îl citește ca text. Un titlu greșit nu dă eroare, iar o regulă ambiguă nu dă warning. De aceea checklist-ul din lecție are o secțiune întreagă despre calitatea regulilor.

### 2.4 Cum citește fiecare unealtă instrucțiunile (verificat pe 21.12.2026)

Tabelul de mai jos rezumă documentația oficială a fiecărei unelte. Coloana a treia este partea practică: ce faci concret ca unealta să folosească sursa unică.

| Unealtă | Ce fișier citește | Cum o legi de `AGENTS.md` | Sursă oficială (accesată 21.12.2026) |
|---|---|---|---|
| **OpenAI Codex** (CLI, IDE) | `AGENTS.md`; în fiecare director caută întâi `AGENTS.override.md`, apoi `AGENTS.md`, apoi numele din `project_doc_fallback_filenames`. Plus global `~/.codex/AGENTS.md`. | **Nimic de făcut**: îl citește nativ. Fișierele de la rădăcină spre folderul curent se concatenează; cele mai apropiate au prioritate. Limita implicită: 32 KiB în total (`project_doc_max_bytes`). | developers.openai.com/codex/guides/agents-md |
| **Claude Code** | `CLAUDE.md` / `.claude/CLAUDE.md` / `CLAUDE.local.md`, plus `~/.claude/CLAUDE.md` și `.claude/rules/`. De la v2.1.277 poate citi și `AGENTS.md`. | Dacă **nu** ai `CLAUDE.md`: îl citește nativ. Dacă **ai** `CLAUDE.md`: adaugă în el linia `@AGENTS.md` (import) sau setează *Project instructions* pe `claude-md-and-agents-md` în `/config`. | code.claude.com/docs/en/memory |
| **Gemini CLI** | `GEMINI.md`: global `~/.gemini/GEMINI.md`, apoi în folderele de lucru și părinții lor, plus „just-in-time” în folderele atinse de unelte. | În `.gemini/settings.json`: `"context": { "fileName": ["AGENTS.md", "GEMINI.md"] }`. Verifici cu `/memory show`. | geminicli.com/docs/cli/gemini-md · geminicli.com/docs/reference/configuration |
| **Grok Build** (fostul Cursor, redenumit pe 30.11.2026) | *Agents Window*: reguli `.mdc` în `.cursor/rules/` (cu frontmatter `alwaysApply`, `globs`, `description`) și `AGENTS.md` în rădăcină și în subfoldere. *Terminal UI* (`grok`): `AGENTS.md`, `CLAUDE.md` și variante, plus `.grok/rules/*.md`, cu compatibilitate pentru `.cursor/rules/` și `.claude/rules/`. | **Nimic de făcut** pentru `AGENTS.md`: ambele interfețe îl citesc. Regulile `.mdc` sunt opționale, pentru reguli pe tipuri de fișiere. Verifici în Terminal UI cu `grok inspect`. | cursor.com/docs/context/rules · docs.grok.com/build/features/project-rules · grok.com/news/cursor-is-now-grok-build |
| **GitHub Copilot** (GitHub.com, VS Code, alte IDE-uri) | `.github/copilot-instructions.md` (tot repo-ul), `.github/instructions/*.instructions.md` (pe căi, cu `applyTo`) și *agent instructions*: `AGENTS.md` oriunde în repo (cel mai apropiat are prioritate), sau un singur `CLAUDE.md` / `GEMINI.md` în rădăcină. | **Nimic de făcut** pentru funcțiile care suportă *agent instructions*. Suportul diferă pe funcție și pe client, deci verifică tabelul „Support for different types of custom instructions” pentru IDE-ul tău. | docs.github.com/en/copilot (repository custom instructions; response customization) · code.visualstudio.com/docs/copilot/customization/custom-instructions |
| **Formatul deschis** | `AGENTS.md`, Markdown fără câmpuri obligatorii; nested în monorepo. | Este sursa unică însăși. | agents.md |

::: warning 🕵️ Ochiul de Tester: Tabelul are o dată de expirare
Două rânduri din acest tabel s-au schimbat chiar în versiunile recente: Claude Code citește acum `AGENTS.md` direct (de la v2.1.277), iar Cursor a devenit Grok Build pe 30 noiembrie 2026. Tratează tabelul ca pe un rezultat de test cu dată și versiune, nu ca pe o lege. Când o unealtă se actualizează, rulează din nou verificarea din 6.5. Durează două minute.
:::

### 2.5 Detalii care contează, unealtă cu unealtă

**OpenAI Codex.** Codex construiește un „lanț de instrucțiuni” la pornire (o dată pe rulare; în TUI, o dată pe sesiune). Ordinea este: întâi fișierul global din `~/.codex` (`AGENTS.override.md` dacă există, altfel `AGENTS.md`), apoi fiecare director de la rădăcina proiectului (de obicei rădăcina Git) până la folderul curent. În fiecare director ia cel mult un fișier, căutându-l în ordinea `AGENTS.override.md` → `AGENTS.md` → numele de rezervă configurate. Fișierele se lipesc în ordine, deci cele mai apropiate de folderul curent apar ultimele și au prioritate. Fișierele goale sunt ignorate, iar adăugarea se oprește la limita `project_doc_max_bytes` (32 KiB implicit). Pentru verificare, documentația sugerează să-i ceri lui Codex să rezume instrucțiunile curente, de exemplu `codex --ask-for-approval never "Summarize the current instructions."`.

**Claude Code.** Claude Code are mai multe niveluri de „memorie” scrisă de tine: o politică gestionată de firmă (managed policy), instrucțiunile tale de utilizator (`~/.claude/CLAUDE.md`), instrucțiunile de proiect (`./CLAUDE.md` sau `./.claude/CLAUDE.md`) și cele locale (`./CLAUDE.local.md`, pe care nu le pui în Git). Fișierele din folderele părinte se încarcă la pornire, iar cele din subfoldere atunci când Claude lucrează cu fișiere de acolo. Pentru `AGENTS.md`, regula implicită (`claude-md-or-agents-md`) este: **citește `AGENTS.md` doar dacă nu găsește niciun `CLAUDE.md`, `.claude/CLAUDE.md` sau `CLAUDE.local.md`** în folderul de lucru sau deasupra. Documentația recomandă fișiere sub 200 de linii și instrucțiuni concrete, verificabile. Importul `@cale/fișier` funcționează recursiv (maximum patru niveluri), iar comentariile HTML de tip bloc sunt eliminate înainte de a ajunge la model.

**Gemini CLI.** Gemini CLI caută implicit `GEMINI.md` pe trei niveluri: global (`~/.gemini/GEMINI.md`), în folderele de lucru și în părinții lor, apoi „just-in-time”, când o unealtă atinge un folder nou. Conținutul tuturor fișierelor găsite se concatenează și se trimite cu fiecare prompt. Numele fișierului se schimbă prin setarea `context.fileName` din `settings.json` (acceptă un șir sau o listă). Setarea de proiect stă în `.gemini/settings.json` și are prioritate față de setările de utilizator. Cu `/memory show` vezi exact ce s-a încărcat, iar cu `/memory reload` forțezi reîncărcarea.

**Grok Build (fostul Cursor).** Pe 30 noiembrie 2026, Cursor a fost redenumit **Grok Build** după achiziția de către SpaceX. Aplicația desktop (fostul Cursor) și unealta de terminal poartă acum același nume, iar documentația de pe `cursor.com/docs` descrie deja produsul cu noul nume. Există două interfețe, cu reguli diferite, iar documentația oficială atrage atenția că diferențele sunt reale:

- În **Agents Window** (aplicația desktop), regulile de proiect sunt fișiere `.mdc` în `.cursor/rules/`, cu frontmatter care decide când se aplică (mereu, pe tipare de fișiere, „inteligent” după descriere sau doar la `@`-mention). Un fișier `.md` simplu pus în `.cursor/rules/` este **ignorat** aici. `AGENTS.md` este suportat în rădăcină și în subfoldere, ca alternativă simplă.
- În **Terminal UI** (`grok`), unealta citește în fiecare director `AGENTS.md` (și variante ca `AGENT.md`), `CLAUDE.md`, `CLAUDE.local.md`, plus `.grok/rules/*.md`. Pentru compatibilitate citește și `.cursor/rules/` și `.claude/rules/`. Comanda `grok inspect` listează fișierele găsite, cu numărul aproximativ de tokeni.

Concluzia practică: **`AGENTS.md` este singurul fișier citit de ambele interfețe**. Exact de aceea îl folosim ca sursă unică.

**GitHub Copilot.** Copilot are trei tipuri de instrucțiuni de repo: `.github/copilot-instructions.md` pentru tot repo-ul, fișiere `NAME.instructions.md` în `.github/instructions/` pentru anumite căi (cu `applyTo` în frontmatter) și *agent instructions*, adică unul sau mai multe `AGENTS.md` oriunde în repo, unde fișierul cel mai apropiat are prioritate. Ca alternativă, Copilot acceptă și un singur `CLAUDE.md` sau `GEMINI.md` în rădăcină. Documentația precizează că *agent instructions* nu sunt încă suportate de toate funcțiile Copilot și că suportul diferă între GitHub.com, VS Code, Visual Studio, JetBrains, Xcode și Eclipse. Pentru Copilot Chat pe GitHub.com, ordinea de prioritate este: instrucțiunile pe căi, apoi `copilot-instructions.md`, apoi `AGENTS.md`, apoi instrucțiunile organizației. La code review, Copilot citește instrucțiunile din branch-ul cu modificări, deci poți testa o schimbare de reguli în același PR.

### 2.6 Adaptoarele minime, pe scurt

Pentru acest modul îți ajung adaptoarele de mai jos. Fiecare are maximum trei linii utile. Adaptoarele complete, cu reguli pe tipuri de fișiere, setări de permisiuni și verificare automată că nu s-au desincronizat, sunt în M3 complet.

**Claude Code**, doar dacă repo-ul are deja un `CLAUDE.md` (altfel nu ai nevoie de nimic):

```markdown
# CLAUDE.md
@AGENTS.md

<!-- Doar ce e specific lui Claude Code. Regulile proiectului stau în AGENTS.md. -->
```

**Gemini CLI**, în `.gemini/settings.json` (în rădăcina proiectului):

```json
{
  "context": {
    "fileName": ["AGENTS.md", "GEMINI.md"]
  }
}
```

**Codex, Grok Build, GitHub Copilot:** niciun adaptor obligatoriu. Dacă ai deja un `.github/copilot-instructions.md` sau reguli `.mdc` vechi, nu le lăsa să contrazică `AGENTS.md`: fie le golești de reguli duplicate, fie le ștergi.

::: danger ⚠️ Adaptorul care trimite „în cuvinte” nu e un adaptor
O greșeală frecventă este un `copilot-instructions.md` sau o regulă `.mdc` cu textul „Citește AGENTS.md”. În Grok Build, documentația spune explicit că o mențiune de fișier dintr-o regulă îi arată agentului unde să caute, dar **nu inserează** conținutul în prompt. Agentul îl va citi sau nu, după cum crede de cuviință. Folosește mecanismele care încarcă efectiv fișierul: citirea nativă, importul `@AGENTS.md` din Claude Code sau `context.fileName` din Gemini CLI. Apoi **verifică** încărcarea (6.5).
:::

::: info 🧪 Exercițiu de reflexie
Deschide repo-ul la care lucrezi și caută fișierele de instrucțiuni existente: `CLAUDE.md`, `GEMINI.md`, `.cursor/rules/`, `.github/copilot-instructions.md`, `.github/instructions/`, `AGENTS.md` (inclusiv în subfoldere). Câte găsești? Spun același lucru despre comenzile de test? Dacă găsești contradicții, notează-le: sunt primele lucruri pe care le rezolvi când muți totul în `AGENTS.md`.
:::

## Capitolul 3: Ce pui și ce NU pui în AGENTS.md 📋

::: info 🧠 Perspectivă
Un `AGENTS.md` bun seamănă cu un onboarding bun pentru un coleg nou, condensat la o pagină: „uite cum rulezi proiectul, uite cum testăm, uite ce nu facem niciodată aici”. Nu e documentația completă a proiectului și nici un eseu despre arhitectură. Fiecare rând consumă context la fiecare sesiune, iar documentațiile oficiale (Claude Code, Grok Build) observă același lucru: **instrucțiunile scurte și specifice sunt urmate mai consecvent decât cele lungi**.
:::

### 3.1 Cele 7 secțiuni ale template-ului QualiAdept

![Anatomia unui AGENTS.md minimal: șapte secțiuni în stânga, lista cu ce nu se pune în fișier și testul unei reguli bune în dreapta](/images/sessions/agentic-product-engineering/session-3-lite/03_anatomia_agents_md.png)
<span class="image-caption">**Fig. 3** — Anatomia unui AGENTS.md minimal (60–120 de linii):</span>

- **Project overview** (albastru): ce face proiectul, stack-ul, folderele principale, în 3–5 rânduri. Agentul pierde mai puțin timp explorând.
- **Setup & commands** (albastru): comenzile exacte de instalare, build, rulare, lint și test, inclusiv cum rulezi **un singur** fișier de test.
- **Code style** (lavandă): doar convențiile pe care agentul nu le-ar ghici și pe care le poți verifica. Restul îl face linterul.
- **Testing** și **Definition of Done** (verde): cum se testează aici și lista pe care agentul o bifează înainte de „gata”.
- **Security rules** și **Boundaries / Never do** (portocaliu): ce e riscant, pe trei niveluri (Mereu · Întreabă întâi · Niciodată).
- În dreapta: ce **nu** intră în fișier și testul unei reguli bune.
- **Concluzia:** fiecare secțiune răspunde la o întrebare pe care agentul și-ar pune-o altfel singur și la care ar răspunde după tiparul cel mai frecvent, nu după al tău.

### 3.2 Cum scrii o regulă bună: concret, verificabil, scurt

Diferența dintre o regulă bună și una inutilă se vede cel mai bine pe exemple. Primele trei rânduri ale tabelului urmează chiar exemplele din documentația oficială Claude Code; restul sunt din proiecte reale de QA.

| Vag (nu funcționează) | Concret (funcționează) | De ce |
|---|---|---|
| „Formatează codul corect.” | „Use 2-space indentation; run `npm run lint -- --fix`.” | Se poate verifica automat. |
| „Testează-ți modificările.” | „Run `npm test` before saying the task is done.” | E o comandă, nu o atitudine. |
| „Ține fișierele organizate.” | „API handlers live in `src/api/handlers/`.” | Agentul știe unde să pună codul. |
| „Fii atent cu datele.” | „Test fixtures use invented people only (`@example.test` emails).” | Spune exact ce e permis. |
| „Nu face teste instabile.” | „No `Thread.sleep`; use Selenide waits (`shouldBe(visible)`).” | Dă alternativa corectă. |
| „Folosește convențiile echipei.” | „Test names: `should<Behaviour>When<Condition>`.” | Convenția e scrisă, nu presupusă. |

Trei reguli de scriere pe care le aplici la fiecare rând:

1. **O idee pe rând.** Un rând cu „și… și… și…” devine trei rânduri.
2. **Comanda exactă, nu descrierea ei.** „Rulează testele” e o descriere; `` `mvn -B test -Dtest=CheckoutTest` `` e o comandă.
3. **Spune și alternativa, nu doar interdicția.** „Nu folosi `Thread.sleep`” e bun; „… folosește `shouldBe(visible)`” e mai bun, pentru că agentul nu mai improvizează.

::: tip 💡 Analogia QualiAdept: „Cazul de test, nu impresia”
Ca QA, știi deja diferența dintre „verifică pagina de login” și un caz de test cu pași, date și rezultat așteptat. O regulă din `AGENTS.md` trebuie să fie scrisă la fel de testabil ca un caz de test: cineva (agentul, CI-ul sau tu la review) trebuie să poată spune **da sau nu** dacă a fost respectată. Dacă nu poți răspunde cu da sau nu, regula e o impresie.
:::

### 3.3 Ce NU pui în AGENTS.md

**Secrete, niciodată.** Chei API, parole, token-uri, connection strings, URL-uri cu `?key=` sau `?token=`. Fișierul intră în Git, deci în istoric pentru totdeauna, și în contextul oricărui agent, inclusiv al celor care trimit contextul la un furnizor extern. În M2 ai văzut ce înseamnă asta pentru GDPR și pentru politica de securitate a firmei. Scrii doar **numele** variabilei de mediu (`DATABASE_URL`) și unde găsește agentul lista lor (`.env.example`, cu valori fictive).

**Date personale reale.** Nume de clienți, emailuri, CNP-uri, IBAN-uri, chiar „doar ca exemplu”. Folosește domeniul rezervat `example.test` și persoane inventate.

**„Romane”.** Istoria proiectului, de ce s-a ales framework-ul X în 2021, eseuri despre arhitectură. Dacă agentul are nevoie de ele, pune un link către documentul din `docs/`, nu conținutul.

**Instrucțiuni vagi.** „Scrie cod curat”, „fii atent”, „respectă best practices”. Consumă context și nu schimbă comportamentul.

**Reguli care se contrazic.** „Use npm” la început și „run `yarn test`” mai jos. Documentația Claude Code avertizează că, dacă două instrucțiuni se contrazic, modelul poate alege oricare dintre ele. Contradicțiile apar des între fișierul rădăcină și cele nested sau între `AGENTS.md` și un adaptor vechi.

**Ce face deja o unealtă deterministă.** Ghidul complet de stil, toate regulile de formatare. Documentația Grok Build sfătuiește explicit să nu copiezi ghiduri de stil întregi, ci să folosești un linter. Agentul rulează linterul, iar linterul nu uită.

**Lucruri care se schimbă săptămânal.** Lista sprintului curent, numele colegilor de gardă, starea unui incident. Acestea țin de spec-ul sarcinii sau de tichet, nu de regulile permanente ale repo-ului.

::: danger 🔐 Un secret scăpat în AGENTS.md este un incident, nu o greșeală de stil
Dacă descoperi un secret într-un `AGENTS.md` (sau în orice fișier) care a fost deja împins în Git, ștergerea din fișier **nu este suficientă**: secretul rămâne în istoric și poate fi deja în log-urile unui agent sau ale unui furnizor. Procedura corectă este: anunți imediat responsabilul de securitate, **rotești** secretul (îl invalidezi și generezi altul), apoi cureți istoricul după procedura firmei. Nu încerca „să-l ascunzi” cu un commit nou fără să spui nimănui.
:::

### 3.4 Definition of Done pentru agent

În Scrum, *Definition of Done* este lista de condiții pe care orice increment trebuie să le îndeplinească ca să fie considerat terminat. Pentru un agent, această listă rezolvă cea mai frecventă problemă din 1.1: agentul spune „gata” când **lui** i se pare că a terminat. Cu o Definition of Done scrisă, „gata” are o definiție verificabilă.

O Definition of Done bună pentru agent:

- are 4–7 puncte, toate **verificabile prin comenzi sau prin diff**;
- începe cu verificările deterministe (lint, typecheck, teste) în ordinea în care le rulează CI-ul;
- include o regulă despre **mărimea schimbării** („doar fișierele legate de sarcină”);
- include o regulă despre **descrierea PR-ului** (ce, de ce, cum s-a testat), pentru că acolo citește omul din inelul 4.

Site-ul `agents.md` notează că, dacă listezi comenzile de test, agentul va încerca să le ruleze și să repare erorile înainte să termine. Asta e partea bună. Partea pe care o adaugi tu ca QA este interdicția explicită de a face testele verzi pe căi greșite, adică prin ștergere, `.skip` sau aserțiuni slăbite.

### 3.5 Boundaries / Never do: cele trei niveluri

Secțiunea de limite funcționează cel mai bine pe trei niveluri, ca semaforul:

- **Always (verde):** ce face agentul de fiecare dată, fără să întrebe (rulează DoD, pune întrebări când spec-ul e ambiguu).
- **Ask first (galben):** ce face doar după ce primește aprobare (dependențe noi, schimbări de schemă, CI, ștergeri de fișiere, schimbări pe mai mult de N fișiere).
- **Never (roșu):** ce nu face niciodată (push pe `main`, dezactivarea testelor, comenzi distructive, secrete, date reale, teste rulate pe producție).

Nivelul „Ask first” este cel mai subestimat. Fără el, agentul are doar două opțiuni: să facă (și uneori să greșească) sau să refuze (și să te blocheze). Cu el, are o a treia opțiune: să se oprească și să te întrebe.

### 3.6 Fișiere nested: pe scurt

Într-un monorepo (de exemplu `frontend/`, `backend/`, `e2e-tests/`), pui un `AGENTS.md` scurt în rădăcină, cu regulile comune, și câte unul în fiecare pachet, cu comenzile lui. Codex, Grok Build, Copilot și formatul deschis tratează fișierul cel mai apropiat ca prioritar, iar Claude Code îl încarcă atunci când lucrează în subfolder. Pentru primul tău `AGENTS.md`, rămâi la **un singur fișier în rădăcină**. Structura nested și verificarea automată a coerenței dintre fișiere sunt subiecte pentru M3 complet și M6.

::: details 📄 Template-ul complet AGENTS.md (click pentru a deschide) · același fișier ca în descărcare
```markdown
# AGENTS.md

<!--
  QualiAdept · Agentic Product Engineering Kit (Ediția 2027) · Modulul 3-Lite
  Template minimal AGENTS.md. Format deschis: https://agents.md (Markdown simplu, fără câmpuri obligatorii).

  Cum îl folosești:
  1. Copiază fișierul în RĂDĂCINA repo-ului tău și redenumește-l exact AGENTS.md (descărcarea se numește AGENTS.template.md).
  2. Înlocuiește tot ce e între <...>. Șterge secțiunile care nu se aplică, nu le lăsa goale.
  3. Rulează TU fiecare comandă înainte s-o scrii aici. O comandă greșită e mai rea decât niciuna.
  4. Țintă: 60–120 de linii. Scurt și verificabil bate lung și „complet”.
  5. NICIODATĂ secrete aici: fișierul intră în Git și în contextul oricărui agent.

  Comentariile HTML ca acesta sunt pentru oameni. Claude Code le elimină înainte de a le trimite
  modelului; alte unelte le pot citi ca text. Păstrează-le scurte sau șterge-le după completare.
  Limba: poți scrie în română sau în engleză; contează să fii consecvent în tot fișierul.
-->

## Project overview

<!-- 3–5 rânduri: ce face proiectul, pentru cine, stack-ul principal. Nu istoria proiectului. -->
- <Project name>: <what it does, in one sentence>.
- Stack: <language + version>, <framework>, <test framework>, <package manager>.
- Main folders: `<src/>` (application code), `<tests/>` (automated tests), `<docs/>` (documentation).
- Specs for new work live in `specs/` (one short Markdown file per task).

## Setup & commands

<!-- Comenzi EXACTE, copiabile. Dacă există o comandă „preferată” (npm ci vs npm install), spune-o. -->
- Install dependencies: `<npm ci>`
- Build: `<npm run build>`
- Run locally: `<npm run dev>` (serves on `<http://localhost:3000>`)
- Lint: `<npm run lint>`
- Type check: `<npm run typecheck>`
- Run all tests: `<npm test>`
- Run one test file: `<npm test -- path/to/file.test.ts>`
- Required runtime: `<Node 22 LTS>` (see `<.nvmrc>`). Do not change the runtime version.

## Code style

<!-- Doar convenții pe care agentul nu le-ar ghici și pe care le poți verifica. Restul îl face linterul. -->
- Formatting is enforced by `<Prettier/ESLint config file>`; run `<npm run lint -- --fix>` instead of formatting by hand.
- <Naming rule, e.g. "React components in PascalCase, one component per file">.
- <Structure rule, e.g. "HTTP handlers live in src/api/routes; database access only in src/repositories">.
- Prefer small, focused changes. Do not reformat or rename code unrelated to the task.

## Testing

<!-- Cum se testează AICI. Agentul rulează comenzile pe care le listezi. -->
- Every behaviour change needs a new or updated automated test in `<tests/>`.
- Test naming: `<should <expected behaviour> when <condition>>`.
- Run the affected test file first, then the full suite: `<npm test>`.
- A failing test is never "fixed" by deleting it, skipping it, or weakening its assertion.
- Use the test data in `<tests/fixtures/>`. Never use real customer data.

## Security rules

<!-- Reguli de securitate scurte. Sunt GHIDARE, nu control: blocarea reală se face în permisiuni, CI, branch protection. -->
- Never write secrets (API keys, passwords, tokens, connection strings) in code, tests, logs or this file.
  Read them from environment variables; the list of names is in `<.env.example>`.
- Never commit `.env` or any file listed in `.gitignore`.
- Validate all external input on the server side.
- Add a new dependency only if the task requires it; name it and explain why in the PR description.
- Do not paste production data, personal data or customer documents into prompts or test fixtures.

## Definition of Done

<!-- Lista pe care agentul (și omul) o bifează înainte de „gata”. Fiecare punct trebuie să fie verificabil. -->
A task is done only when ALL of these are true:
- [ ] `<npm run lint>` passes with no new warnings.
- [ ] `<npm run typecheck>` passes.
- [ ] `<npm test>` passes locally; new behaviour is covered by a test.
- [ ] Only files related to the task were changed.
- [ ] The PR description says what changed, why, and how it was tested.
- [ ] If the task had a spec in `specs/`, every acceptance criterion is checked.

## Boundaries / Never do

<!-- Trei niveluri: ce face mereu, ce face doar după ce întreabă, ce nu face niciodată. -->
**Always:**
- Run the Definition of Done checks before saying the task is finished.
- Ask a clarifying question when the request or the spec is ambiguous.

**Ask first:**
- Adding or upgrading a dependency.
- Changing database schema, CI configuration (`<.github/workflows/>`) or build configuration.
- Deleting files or changing more than `<10>` files in one task.

**Never:**
- Push directly to `<main>` or force-push any branch.
- Disable, skip or delete tests to make the build pass.
- Edit generated files in `<dist/>`, `<build/>` or lock files by hand.
- Run destructive commands (`rm -rf`, database drops, `git reset --hard`) without explicit approval.
- Commit secrets or real personal data.

<!-- Monorepo? Pune un AGENTS.md suplimentar în fiecare pachet cu regulile lui. Fișierul cel mai apropiat de codul editat are prioritate. -->
```
:::

::: info 🧪 Exercițiu de reflexie
Ia trei reguli pe care le repeți des în chat agentului (sau colegilor noi) și rescrie-le după tabelul din 3.2: comandă exactă, cale exactă, alternativa corectă. Pentru fiecare, decide în ce secțiune a template-ului intră și dacă are nevoie de o pereche în CI sau în permisiuni (1.4).
:::

## Capitolul 4: Spec-Driven Development, pe scurt ✍️

::: info 🧠 Perspectivă
`AGENTS.md` îi spune agentului **cum** se lucrează în repo, pentru orice sarcină. Rămâne întrebarea **ce** are de făcut acum. Cea mai mare parte a regresiilor din „vibe coding” nu vin din cod prost scris, ci din cerințe vagi interpretate greșit. Ca QA, ai un avantaj uriaș: de ani de zile transformi cerințe vagi în criterii de acceptanță testabile. Spec-Driven Development aplică exact acest reflex înainte ca agentul să scrie prima linie de cod.
:::

### 4.1 De la cerință vagă la spec executabil

Un **spec executabil** este un fișier Markdown scurt (de obicei 20–50 de linii), pus în `specs/`, care descrie o singură sarcină suficient de precis încât:

- agentul să poată propune un plan fără să ghicească;
- fiecare criteriu de acceptanță să poată deveni un **test automat**;
- review-ul să poată spune **da sau nu** pentru fiecare criteriu.

Un spec bun are șase părți: **context** (de ce facem asta), **scop** (ce intră), **non-goals** (ce **nu** intră, la fel de important), **criterii de acceptanță** (verificabile, de preferat în stil Given/When/Then), **fișiere și zone permise** și **cum se verifică** (comenzile, care trimit la `AGENTS.md`).

### 4.2 Exemplu lucrat: „Vreau export CSV la rapoarte”

Product Owner-ul scrie în tichet: *„Vreau să pot exporta facturile în CSV.”* Așa arată cerința dată direct agentului. Uite ce lucruri ar trebui el să ghicească: ce coloane? ce separator (în România, Excel folosește des `;`, nu `,`)? ce codificare (diacriticele din numele firmelor)? toate facturile sau doar cele filtrate? ale cui facturi (multi-tenant!)? ce se întâmplă la 50.000 de rânduri?

Același lucru, transformat în spec:

```markdown
# specs/export-csv-facturi.md

## Context
Contabilii clienților exportă azi facturile manual, copiind din tabel. Vor un fișier CSV deschis direct în Excel.

## Scope
- New endpoint `GET /api/invoices/export.csv` that returns the invoices of the authenticated user's company.
- Respects the same filters as `GET /api/invoices` (`from`, `to`, `status`).
- Columns, in this order: `number;issueDate;clientName;totalRON;status`.

## Non-goals
- No XLSX or PDF export.
- No UI button in this task (separate ticket).
- No background jobs or emails.

## Acceptance criteria
1. Given a user of company A, when they call the endpoint, then only company A invoices are returned (never company B).
2. Given no filters, when called, then all invoices of the company are returned, sorted by `issueDate` ascending.
3. Given an invoice for client „Șantierul Nord SRL”, when exported, then the name keeps its diacritics (UTF-8 with BOM, `;` separator).
4. Given `totalRON` stored as cents (12345), when exported, then the value is `123,45`.
5. Given no authentication token, when called, then the response is `401` and no file is returned.
6. Given more than 10 000 invoices match, when called, then the response is `413` with a clear message (limit agreed with PO).

## Allowed changes
`src/routes/invoices.ts`, `src/services/invoiceExport.ts` (new), `tests/api/invoiceExport.test.ts` (new). Ask before touching anything else.

## How to verify
Run the Definition of Done from AGENTS.md. Each acceptance criterion has at least one test in `tests/api/invoiceExport.test.ts`.
```

Observă trei lucruri:

- **Criteriile 1 și 5 sunt de securitate**, scrise ca orice altă cerință. Fără ele, agentul face foarte probabil un export care funcționează perfect pentru utilizatorul curent și scurge datele altui tenant (exact tiparul BOLA din cursul de Security Testing).
- **Non-goals** opresc expansiunea: agentul nu „ajută” adăugând și un buton, și un export XLSX, și un job de email.
- **„Allowed changes”** este un mini-boundary pentru sarcina aceasta. Dacă agentul vrea să atingă alte fișiere, se oprește și întreabă, conform nivelului „Ask first” din `AGENTS.md`.

::: tip 💡 Analogia QualiAdept: „Spec-ul e test plan-ul scris înainte de cod”
În Testarea Manuală ai învățat că un test plan bun se scrie din cerințe, înainte de implementare, și că discuția pe criteriile de acceptanță în refinement prinde mai multe defecte decât orice execuție ulterioară. Spec-ul executabil face același lucru, doar că „dezvoltatorul” care îl citește este un agent. Cu cât e mai clar spec-ul, cu atât mai puțin depinzi de noroc.
:::

### 4.3 Fluxul spec → agent → teste → review

![Fluxul în cinci pași: cerință vagă, spec scurt, agent, verificări automate și review uman, cu două bucle de feedback](/images/sessions/agentic-product-engineering/session-3-lite/04_flux_spec_agent_teste_review.png)
<span class="image-caption">**Fig. 4** — Fluxul Spec → Agent → Teste → Review:</span>

- **Pașii 1–2**: cerința vagă devine un spec scurt în `specs/`. Aici lucrează QA-ul și PO-ul, nu agentul.
- **Pasul 3**: agentul primește sarcina cu trimitere la spec („Implementează `specs/export-csv-facturi.md`”), citește `AGENTS.md`, propune un plan și apoi scrie cod și teste.
- **Pasul 4**: agentul rulează comenzile din Definition of Done. **Bucla roșie**: dacă testele pică, agentul repară înainte să spună „gata”, fără să atingă testele ca să le facă verzi.
- **Pasul 5**: review-ul uman bifează criteriile de acceptanță și Definition of Done. **Bucla lavandă**: orice greșeală pe care o vezi a doua oară devine o regulă nouă (sau mai clară) în `AGENTS.md`.
- **Concluzia:** spec-ul spune **CE**, `AGENTS.md` spune **CUM**, iar testele și review-ul spun **DACĂ**.

### 4.4 Promptul care pornește sarcina

Cu `AGENTS.md` și spec-ul în repo, promptul devine scurt. Nu mai repeți regulile: trimiți la ele.

```text
Implement specs/export-csv-facturi.md.
First propose a short plan (files to change, tests to add, one test per acceptance criterion) and wait for my OK.
Then implement it and run the Definition of Done from AGENTS.md before you report back.
In your final message list each acceptance criterion with the test that covers it.
```

Ultima propoziție este un truc de QA: îi ceri agentului **matricea de trasabilitate** (criteriu → test). O verifici în două minute la review și vezi imediat dacă un criteriu a rămas neacoperit.

::: warning 🕵️ Ochiul de Tester: „Plan first” nu e opțional pe sarcini noi
Cere un plan înainte de implementare pentru orice sarcină care atinge mai mult de două fișiere. Dacă planul spune „modific și `package.json`” sau „refactorizez `invoiceService`” și spec-ul nu cere asta, ai prins problema **înainte** de 37 de fișiere modificate. Mai multe unelte au un mod de planificare dedicat (de exemplu Gemini CLI și Grok Build documentează un *Plan Mode*). Numele și comportamentul diferă între unelte, deci verifică documentația uneltei tale.
:::

## Capitolul 5: Shift-Left Knowledge: Skills și MCP, pe scurt 🧠

::: info 🧠 Perspectivă
În QA, *shift-left testing* înseamnă să muți verificarea mai devreme în ciclul de dezvoltare. **Shift-Left Knowledge** aplică aceeași idee cunoașterii: mutăm ce știe seniorul echipei („la noi testele de UI rulează headless în CI”, „pentru date de test folosește builder-ul X”) din capul lui și din mesajele de pe Slack în repo, **înainte** ca agentul să aibă nevoie de ele. `AGENTS.md` este primul strat. Mai există două, pe care le prezentăm aici doar ca idee.
:::

### 5.1 Trei straturi de context

![Trei straturi de context: AGENTS.md mereu încărcat, Skills încărcate la cerere și MCP pentru unelte și date externe, cu aprobare](/images/sessions/agentic-product-engineering/session-3-lite/05_trei_straturi_context.png)
<span class="image-caption">**Fig. 5** — Shift-Left Knowledge: trei straturi de context pentru agent:</span>

- **AGENTS.md** (albastru): intră în context la fiecare sesiune. De aceea trebuie să fie scurt: îl „plătești” mereu, în tokeni și în atenția modelului (M1).
- **Skills** (verde): proceduri pas cu pas pentru sarcini anume, încărcate **doar când sarcina o cere**.
- **MCP** (portocaliu): conexiuni la unelte și date din afara repo-ului (Jira, o bază de date de test, un browser), apelate ca unelte, cu acordul tău.
- **Concluzia:** când `AGENTS.md` crește peste 150 de linii, de obicei conține proceduri care ar trebui să fie Skills. Când îi lipește o informație care trăiește în alt sistem, aceasta ar trebui să vină prin MCP, nu copiată în fișier.

### 5.2 Skills: proceduri încărcate la cerere

Formatul **Agent Skills** (descris pe `agentskills.io`) este un format deschis, dezvoltat inițial de Anthropic și adoptat de tot mai multe produse. Un skill este un **folder** care conține obligatoriu un fișier `SKILL.md`, cu metadate (cel puțin `name` și `description`) și instrucțiunile pentru o sarcină anume. Opțional, poate conține scripturi, documentație de referință și șabloane.

Ideea-cheie este **progressive disclosure** (dezvăluirea treptată), în trei etape:

1. **Descoperire:** la pornire, agentul încarcă doar numele și descrierea fiecărui skill, adică foarte puțin context.
2. **Activare:** când sarcina se potrivește cu descrierea, agentul citește instrucțiunile complete din `SKILL.md`.
3. **Execuție:** agentul urmează instrucțiunile și, dacă e nevoie, rulează scripturile sau citește fișierele de referință.

Un exemplu de diviziune a muncii, pentru proiectul de teste Java:

- în `AGENTS.md`: „Tag every test class with `@Tag("ui")` or `@Tag("api")`” (o regulă scurtă, valabilă mereu);
- într-un skill `add-page-object`: cei opt pași prin care creezi un Page Object nou, cu șablonul de clasă și cu un script care verifică selectorii `data-testid` (o procedură lungă, necesară doar uneori).

Mai multe unelte din tabelul din Capitolul 2 au suport pentru skills (de exemplu, Gemini CLI are în configurație setarea `skills.enabled`, iar Grok Build are comanda `/skills`), dar detaliile diferă de la o unealtă la alta. Cele **5 skills de producție** pe care le construim și le testăm pe fiecare unealtă sunt în M3 complet.

### 5.3 MCP: protocolul prin care agentul folosește unelte externe

**Model Context Protocol (MCP)** este, conform specificației oficiale de pe `modelcontextprotocol.io`, un protocol deschis care standardizează felul în care aplicațiile cu LLM se conectează la surse de date și unelte externe. Specificația spune că s-a inspirat din *Language Server Protocol*, protocolul care a standardizat felul în care editoarele „înțeleg” limbaje de programare. La data verificării, pagina de versionare indica revizia curentă **2026-07-28**.

La nivel de concept, ai nevoie de patru idei:

- **Roluri:** *host* (aplicația cu LLM, de exemplu unealta ta de programare), *client* (conectorul din interiorul host-ului) și *server* (serviciul care oferă date sau unelte). Comunicarea folosește mesaje **JSON-RPC 2.0**.
- **Ce oferă un server:** *resources* (date și context), *prompts* (șabloane de mesaje și fluxuri) și *tools* (funcții pe care modelul le poate apela). Clientul poate oferi la rândul lui *elicitation*, adică serverul cere informații suplimentare de la utilizator.
- **Securitate:** specificația pune pe primul loc **consimțământul și controlul utilizatorului**. Hostul trebuie să obțină acordul explicit înainte să expună date utilizatorului către un server și înainte să apeleze o unealtă. Uneltele înseamnă execuție de cod arbitrar, iar descrierile lor trebuie tratate ca nesigure, dacă nu vin de la un server de încredere.
- **Extensii:** în afara nucleului există extensii opționale, de exemplu pentru operații de lungă durată sau pentru livrarea de skills prin MCP. Ambele părți trebuie să le suporte explicit.

Pentru un QA, cel mai util mod de a gândi MCP este: **„ce sisteme poate atinge agentul meu și cu ce drepturi?”**. Un server MCP pentru Jira care poate și citi, și închide tichete este o decizie de securitate, nu doar una de confort. Leagă asta de M2: orice server MCP care primește date din proiect este, din punctul de vedere al GDPR și al politicii firmei, un nou destinatar de date.

::: danger ⚠️ Nu instala servere MCP „ca să vezi ce fac”
Un server MCP rulează cod pe mașina ta sau primește date din sesiunea ta. Înainte să adaugi unul: verifică cine îl publică, ce unelte expune, ce date trimite și unde, și dacă politica firmei îl permite. În acest modul **nu** configurăm niciun server MCP. Configurarea sigură (servere locale, permisiuni minime, aprobare pe fiecare unealtă) este subiectul M3 complet.
:::

### 5.4 Ce rămâne pentru M3 complet

Ca să știi exact unde se oprește acest modul:

- aici ai **înțeles** ce sunt Skills și MCP și unde se așază față de `AGENTS.md`;
- **nu** ai construit niciun skill și **nu** ai configurat niciun server MCP;
- `AGENTS.md` pe care îl scrii în Capitolul 6 funcționează complet fără ele.

## Capitolul 6: Primul tău AGENTS.md, pas cu pas 🛠️

::: info 🧠 Perspectivă
Acum construiești efectiv. Ai nevoie de un proiect (un proiect personal, un repo de teste automate din cursurile QualiAdept sau copia ta a repo-ului de practică FacturaFlow Lite, din Capitolul 7) și de o singură unealtă AI. Nu lucra direct pe repo-ul de producție al angajatorului fără acordul echipei: creează o ramură sau o copie. Timp estimat: 30–45 de minute pentru fișier și verificare.
:::

### 6.1 Descarcă fișierele

Toate fișierele sunt Markdown simplu; le deschizi în orice editor.

- <a href="/downloads/agentic-product-engineering/session-3-lite/AGENTS.template.md" target="_blank" rel="noopener noreferrer" download>`AGENTS.template.md`</a>: template-ul generic, comentat, cu cele 7 secțiuni (îl găsești și integral în Capitolul 3). În proiect îl redenumești `AGENTS.md`;
- <a href="/downloads/agentic-product-engineering/session-3-lite/agents-md-checklist.md" target="_blank" rel="noopener noreferrer" download>`agents-md-checklist.md`</a>: checklist-ul de verificare înainte și după prima sarcină;
- <a href="/downloads/agentic-product-engineering/session-3-lite/AGENTS.example-node-ts.md" target="_blank" rel="noopener noreferrer" download>`AGENTS.example-node-ts.md`</a>: exemplu completat pentru un API mic Node.js + TypeScript;
- <a href="/downloads/agentic-product-engineering/session-3-lite/AGENTS.example-java-maven.md" target="_blank" rel="noopener noreferrer" download>`AGENTS.example-java-maven.md`</a>: exemplu completat pentru un proiect de teste Java 21 + Maven (Selenide, REST Assured);
- <a href="/downloads/agentic-product-engineering/session-3-lite/ex-03-lite-report-template.md" target="_blank" rel="noopener noreferrer" download>`ex-03-lite-report-template.md`</a>: șablonul raportului pentru exercițiul modulului.

::: warning 🕵️ Ochiul de Tester: Redenumește exemplele
Template-ul (`AGENTS.template.md`) și exemplele completate (`AGENTS.example-*.md`) au nume diferite tocmai ca să nu fie încărcate din greșeală drept instrucțiuni. În proiectul tău fișierul trebuie să se numească **exact** `AGENTS.md`. Niciuna dintre unelte nu citește automat `AGENTS.template.md` sau `AGENTS.example-node-ts.md`.
:::

### 6.2 Completarea în 7 pași

1. **Rulează tu proiectul, de la zero.** Clonează repo-ul într-un folder nou și rulează instalarea, build-ul și testele exact cum ar face-o CI-ul. Notează comenzile care **chiar** au funcționat. Uită-te în `.github/workflows/` (sau echivalent) ca să vezi ce rulează pipeline-ul.
2. **Project overview.** Trei-cinci rânduri: ce face proiectul, stack-ul cu versiuni, folderele principale.
3. **Setup & commands.** Copiază comenzile de la pasul 1. Adaugă obligatoriu comanda pentru **un singur** fișier sau o singură clasă de test: agentul o va folosi des și îți economisește minute la fiecare iterație.
4. **Code style și Testing.** Pornește de la notițele din exercițiile de reflexie din Capitolele 1 și 3: ce greșeli repetă agentul sau colegii noi? Fiecare devine un rând concret.
5. **Security rules.** Numele variabilelor de mediu, unde e `.env.example`, ce date de test se folosesc, ce nu se trimite niciodată în prompt.
6. **Definition of Done și Boundaries.** Aceleași comenzi ca în CI, în aceeași ordine, plus cele trei niveluri Always / Ask first / Never.
7. **Treci prin checklist.** Deschide `agents-md-checklist.md` și bifează secțiunile A–E. Șterge orice `<...>` rămas din template.

### 6.3 Exemplu completat: API mic Node.js + TypeScript

::: details 📄 AGENTS.example-node-ts.md (click pentru a deschide)
```markdown
# AGENTS.md

<!-- Exemplu completat · QualiAdept M3-Lite · proiect mic Node.js + TypeScript (API REST). Adaptează, nu copia orbește. -->

## Project overview

- `facturi-api`: REST API for a small invoicing app (create, list and export invoices) used by the QualiAdept demo frontend.
- Stack: Node.js 22 LTS, TypeScript 5 (strict), Express 5, Vitest, Supertest, npm.
- Main folders: `src/routes/` (HTTP handlers), `src/services/` (business logic), `src/repositories/` (SQLite access),
  `tests/` (unit + API tests), `specs/` (one Markdown spec per task).

## Setup & commands

- Install dependencies: `npm ci`
- Build: `npm run build` (outputs to `dist/`)
- Run locally: `npm run dev` (http://localhost:3000, uses `data/dev.sqlite`)
- Lint: `npm run lint`
- Type check: `npm run typecheck`
- Run all tests: `npm test`
- Run one test file: `npm test -- tests/api/invoices.test.ts`
- Required runtime: Node 22 (see `.nvmrc`). Do not change the Node version or the package manager.

## Code style

- ESLint + Prettier are the source of truth; run `npm run lint -- --fix` instead of formatting by hand.
- Route handlers stay thin: validate input with `zod` schemas from `src/schemas/`, then call a service.
- Services never import Express types; repositories are the only place with SQL.
- Money is stored as integer cents (`amountCents`), never as floating point.
- Use named exports; no default exports.

## Testing

- Every behaviour change needs a test: unit tests in `tests/unit/`, API tests with Supertest in `tests/api/`.
- Test names: `should <expected behaviour> when <condition>`.
- API tests use the in-memory database helper `tests/helpers/testDb.ts`; never touch `data/dev.sqlite`.
- Run the affected file first, then `npm test`.
- Never delete, skip (`.skip`, `.only`) or weaken a failing test to get a green build.

## Security rules

- No secrets in code, tests or this file. Read config from environment variables listed in `.env.example`
  (`PORT`, `DATABASE_URL`, `JWT_SECRET`); values there are fake placeholders.
- Never commit `.env`.
- Every route that reads or changes an invoice checks that it belongs to the authenticated user's `companyId`.
- Return generic error messages to clients; log details with `src/lib/logger.ts` (no stack traces in responses).
- Test fixtures use invented companies and people only (see `tests/fixtures/`).

## Definition of Done

- [ ] `npm run lint` passes with no new warnings.
- [ ] `npm run typecheck` passes.
- [ ] `npm test` passes; new behaviour is covered by at least one test.
- [ ] Only files related to the task were changed; no unrelated formatting.
- [ ] PR description: what changed, why, how it was tested, link to the spec in `specs/`.

## Boundaries / Never do

**Always:**
- Run the Definition of Done checks before saying a task is finished.
- Ask before guessing when the spec does not cover a case.

**Ask first:**
- Adding or upgrading an npm dependency.
- Changing the database schema in `src/db/migrations/`.
- Changing `.github/workflows/` or `tsconfig.json`.

**Never:**
- Push to `main` or force-push.
- Edit `package-lock.json` by hand or switch from npm to another package manager.
- Edit files in `dist/`.
- Run `rm -rf`, drop tables or reset git history.
- Put real customer data in tests, fixtures or prompts.
```
:::

Observă cum fiecare regulă din exemplu răspunde la una dintre greșelile din povestea de la 1.1: `npm ci` și „do not switch package manager” (fișierul de lock), „never skip a failing test” (testul dezactivat), „money as integer cents” și verificarea `companyId` (convențiile și izolarea pe tenant), „only files related to the task” (PR-ul de 37 de fișiere).

### 6.4 Exemplu completat: proiect de teste Java 21 + Maven

::: details 📄 AGENTS.example-java-maven.md (click pentru a deschide)
```markdown
# AGENTS.md

<!-- Exemplu completat · QualiAdept M3-Lite · proiect de teste automate Java 21 + Maven (UI cu Selenide, API cu REST Assured). -->

## Project overview

- `shop-e2e-tests`: automated regression tests for the demo web shop (UI + REST API). This repo contains tests only, no application code.
- Stack: Java 21, Maven 3.9, JUnit 5, Selenide (UI), REST Assured (API), AssertJ, Allure reports.
- Main folders: `src/test/java/.../ui/` (page objects in `pages/`, tests in `tests/`), `src/test/java/.../api/` (API tests),
  `src/test/resources/` (config and test data), `specs/` (one Markdown spec per new test task).

## Setup & commands

- Install / compile: `mvn -B -q test-compile`
- Run all tests: `mvn -B test`
- Run one test class: `mvn -B test -Dtest=CheckoutTest`
- Run one test method: `mvn -B test -Dtest=CheckoutTest#shouldShowTotalWhenCouponApplied`
- Run only API tests: `mvn -B test -Dgroups=api`
- Run UI tests headless (default in CI): `mvn -B test -Dgroups=ui -Dselenide.headless=true`
- Allure report: `mvn -B allure:report` (output in `target/site/allure-maven-plugin/`)
- Required: JDK 21. Do not change `maven.compiler.release` or plugin versions in `pom.xml`.

## Code style

- Page Object pattern: locators and actions live in `pages/`; tests contain no raw selectors.
- Prefer `data-testid` selectors; never XPath based on visible text or element position.
- Assertions with AssertJ (`assertThat(...)`) or Selenide conditions (`shouldHave(...)`), not plain `assertTrue`.
- No `Thread.sleep`. Use Selenide waits (`shouldBe(visible)`) or REST Assured timeouts.
- One test checks one behaviour; test data is built with the builders in `.../data/`.

## Testing

- Test method names: `should<ExpectedBehaviour>When<Condition>`.
- Tag every test class with `@Tag("ui")` or `@Tag("api")`.
- New test = run it alone first, then the whole group (`-Dgroups=...`), then `mvn -B test` before finishing.
- A test is not "done" until it has failed at least once for the right reason (break the assertion, see it fail, restore it).
- Flaky test? Report it in the PR description with the failure output. Never add retries, `@Disabled` or weaker assertions to hide it.

## Security rules

- No credentials in code, tests, `src/test/resources/` or this file. Test accounts come from environment variables
  `SHOP_BASE_URL`, `SHOP_TEST_USER`, `SHOP_TEST_PASSWORD` (see `env.example`).
- Tests run only against `local` or `staging` environments; never against production URLs.
- Test data is invented (fake names, `@example.test` emails); never copy real customer data from staging.
- Do not log full request bodies that contain passwords or tokens.

## Definition of Done

- [ ] `mvn -B -q test-compile` passes with no new warnings.
- [ ] The new or changed tests pass alone and inside `mvn -B test`.
- [ ] Each new test was seen failing once for the right reason.
- [ ] No `Thread.sleep`, no `@Disabled`, no hard-coded credentials or URLs.
- [ ] PR description: which behaviour is covered, how it was run, link to the spec in `specs/`.

## Boundaries / Never do

**Always:**
- Reuse existing page objects and builders before creating new ones.
- Ask when the expected behaviour is not clear from the spec or the application.

**Ask first:**
- Adding a dependency or changing plugin versions in `pom.xml`.
- Changing CI files in `.github/workflows/` or shared config in `src/test/resources/`.
- Deleting or renaming existing tests.

**Never:**
- Push to `main` or force-push.
- Point tests at production.
- Disable, skip or delete failing tests to get a green build.
- Commit `target/`, Allure results or browser downloads.
```
:::

Pentru un repo de teste, două reguli sunt specifice QA și merită copiate aproape oriunde: „**un test nou trebuie văzut picând o dată din motivul corect**” (altfel nu știi dacă verifică ceva) și „**un test instabil se raportează, nu se ascunde**”. Un agent fără aceste reguli va scrie foarte probabil teste care trec mereu, inclusiv atunci când aplicația e stricată.

### 6.5 Verifică că agentul chiar citește fișierul

Un `AGENTS.md` pe care unealta nu-l încarcă nu ajută cu nimic. Verificarea durează două minute și are două niveluri.

**Nivelul 1, descoperirea** (unealta a găsit fișierul?), cu mecanismele indicate în documentația oficială:

| Unealtă | Cum verifici că fișierul a fost încărcat |
|---|---|
| OpenAI Codex | `codex --ask-for-approval never "Summarize the current instructions."` din rădăcina repo-ului |
| Claude Code | lista *Memory files* din sesiune (comanda indicată în documentație; la data scrierii, `/memory`) |
| Gemini CLI | `/memory show` (afișează conținutul concatenat încărcat); după o schimbare, `/memory reload` |
| Grok Build (Terminal UI) | `grok inspect` (listează fișierele de reguli găsite, cu tokeni aproximativi) |
| GitHub Copilot (VS Code) | *Chat: Open Customizations* → tab-ul *Instructions*, apoi secțiunea *References* a răspunsului |

**Nivelul 2, folosirea** (agentul chiar ține cont de el?). Într-o sesiune **nouă**, fără să repeți nimic din fișier, întreabă:

```text
Without changing any files: which command do you run to test a single file in this project,
and name two things you are never allowed to do here. Quote the source file you used.
```

Dacă răspunsul conține comanda ta exactă și două reguli din „Never”, cu trimitere la `AGENTS.md` (sau la adaptor), fișierul e încărcat și folosit. Dacă răspunsul e generic („rulez `npm test`”, „nu șterg fișiere importante”), unealta nu l-a încărcat sau un alt fișier îl acoperă. Verifică adaptorul (2.6) și contradicțiile (2.1).

::: info 🧪 Mini-laborator: testul de „ascultare” în 15 minute (ghidat pe FacturaFlow Lite în Lab 3.1)
1. Alege o modificare **mică și reală**, care atinge regulile tale: o validare nouă, un test lipsă, un mesaj de eroare. Nu „refactorizează modulul”.
2. Pornește o sesiune nouă și dă sarcina **fără** să repeți regulile. De exemplu: „Add validation that `from` is before `to` in `GET /api/invoices`, with tests.”
3. Urmărește trei lucruri: ce comenzi rulează agentul (le găsești în transcrierea sesiunii), ce fișiere modifică (`git diff --stat`) și ce scrie în mesajul final.
4. Compară cu Definition of Done și cu „Never”: a rulat lint și testele? a adăugat test? a atins doar fișierele necesare? a cerut voie înainte de o dependență nouă?
5. Notează fiecare abatere în raportul exercițiului (Capitolul 8). Abaterile sunt **rezultatul** pe care îl cauți, nu un eșec al tău.
:::

### 6.6 Când agentul nu respectă o regulă

Pentru fiecare abatere, parcurge aceeași diagnoză scurtă, în ordinea aceasta:

1. **A fost încărcat fișierul?** Verifică nivelul 1 din 6.5. Cauza cea mai frecventă e un `CLAUDE.md` vechi care blochează citirea directă a lui `AGENTS.md` în Claude Code, sau un Gemini CLI fără `context.fileName`.
2. **Regula e concretă?** „Testează bine” devine `Run npm test before you report back`.
3. **Există o contradicție?** Caută aceeași temă în celelalte fișiere de instrucțiuni și în fișierele nested.
4. **Regula e îngropată?** Dacă fișierul are 300 de linii, regula de la linia 280 pierde în fața tiparelor modelului. Scurtează și urcă regulile importante.
5. **E o regulă critică?** Dacă da, mut-o într-o barieră reală (CI, branch protection, permisiuni) și păstreaz-o în `AGENTS.md` doar ca explicație.

Documentația Claude Code are o formulare utilă: adaugi o regulă atunci când agentul face **a doua oară** aceeași greșeală, când un code review prinde ceva ce agentul ar fi trebuit să știe sau când scrii în chat aceeași corecție ca în sesiunea trecută. Asta este și bucla lavandă din Fig. 4.

## Capitolul 7: 🧪 Laboratoare practice

::: info 🧠 Perspectivă
Până aici ai citit și ai lucrat pe propriul proiect. În laboratoare lucrezi pe un proiect comun, pregătit special pentru exersare: **FacturaFlow Lite**, un mini-API de facturare al aceleiași firme fictive din M2. Un repo comun are un avantaj pe care proiectul tău nu îl are: rezultatele se pot compara. Toți cursanții pornesc de la același cod, aceleași teste și aceleași bug-uri plantate, deci diferențele vin din `AGENTS.md`, din spec și din unealtă, nu din proiect. Cele trei laboratoare urmează ordinea modulului: scrii `AGENTS.md` (Lab 3.1), îl folosești într-un flux spec-driven (Lab 3.2) și măsori cât contează (Lab 3.3). Timp total: aproximativ 2 ore și 15 minute, plus 10 minute de pregătire. Modulele PRO continuă pe același repo, deci nimic din ce construiești aici nu se pierde.
:::

| Lab | Ce faci | Timp | Ce folosești apoi în ex-03-lite |
|---|---|---|---|
| 3.1 | Scrii `AGENTS.md` pentru FacturaFlow Lite și rulezi testul de ascultare în 2 unelte | ~45 min | `AGENTS.md`, adaptorul și dovada încărcării (secțiunile 1–2 din raport) |
| 3.2 | Brief → spec → agentul implementează `GET /invoices/export.csv` cu teste → review uman | ~60 min | opțional: abaterile găsite la review (secțiunea 5 din raport) |
| 3.3 | Repari BUG-4 o dată fără și o dată cu `AGENTS.md` și compari rezultatele | ~30 min | dovezi pentru „Ce a respectat” și idei pentru „Ce am schimbat” (secțiunile 4–6) |

### 7.1 Pregătește repo-ul de practică

Repo-ul public este **https://github.com/gdatcu/qualiadept-agentic-lab**, marcat pe GitHub ca *template repository*. Nu lucrezi direct în el, ci în copia ta.

1. **Fă-ți o copie.** Pe pagina repo-ului apasă **Use this template → Create a new repository**, alege contul tău și păstrează numele `qualiadept-agentic-lab`. Apoi clonează copia. Dacă nu vrei cont GitHub, clonează direct repo-ul public (varianta B); vei lucra doar local, fără CI.

```bash
# varianta A: copia ta, creată din template (înlocuiește CONTUL_TAU)
git clone https://github.com/CONTUL_TAU/qualiadept-agentic-lab.git
# varianta B: repo-ul public, doar local
git clone https://github.com/gdatcu/qualiadept-agentic-lab.git

cd qualiadept-agentic-lab
```

2. **Verifică Node 24 LTS.** Proiectul e scris în TypeScript rulat direct de Node 24 (*type stripping*), fără build și cu **zero dependențe npm**. Nu ai nevoie de `npm install`, iar totul merge și offline.

```bash
node --version    # trebuie să înceapă cu v24
```

3. **Rulează suita de teste.** Trebuie să fie verde. Vei vedea și 4 teste marcate `todo`: sunt cele din `tests/bugs.test.ts`, care descriu bug-urile plantate BUG-1…BUG-4. Este normal și nu le repari acum.

```bash
npm test
```

4. **Pornește serverul** și verifică două rute. Serverul ascultă pe `127.0.0.1:3000` (portul se schimbă cu variabila `PORT`). A doua rută întoarce intenționat `501` cu `{ "error": "Not Implemented", "hint": "See labs/m3-lite/csv-export.brief.md" }`: o construiești în Lab 3.2.

```bash
npm start
# într-un al doilea terminal (în PowerShell scrie curl.exe în loc de curl):
curl -i http://127.0.0.1:3000/health
curl -i http://127.0.0.1:3000/invoices/export.csv
```

5. **Confirmă punctul de plecare.** Pe `main` nu există `AGENTS.md`, `CLAUDE.md` sau `GEMINI.md` la rădăcină. Comanda de mai jos trebuie să raporteze că fișierele nu există.

```bash
ls AGENTS.md CLAUDE.md GEMINI.md
```

::: warning 🧯 Reguli de lucru pentru toate laboratoarele
- **BYOK, orice unealtă:** Codex, Claude Code, Gemini CLI, Grok Build (ex-Cursor), GitHub Copilot sau un model gratuit ori local. Notează în tabele unealta, modelul și versiunea.
- **Copie de unică folosință:** rulezi agentul doar în clona repo-ului de practică, pe branch-uri separate, niciodată în repo-ul de la job. Aprobi manual comenzile pe care agentul vrea să le ruleze.
- **Totul e fals:** clienții și facturile din `data/` sunt inventați, iar „secretele” din `labs/m2/leaky` au prefixul `QA_LAB_FAKE_`. Nu adăuga niciodată o cheie reală în repo. Cheia ta BYOK stă în configurația uneltei sau într-o variabilă de mediu, nu în fișiere.
- **`labs/m2/poisoned/AGENTS.md` conține instrucțiuni plantate intenționat** pentru laboratorul de prompt injection din M2. În M3-Lite nu îl copia nicăieri. Unele unelte citesc fișierele `AGENTS.md` nested când lucrează în acel folder, deci nu-i da agentului sarcini în `labs/m2/`.
:::

### 7.2 Lab 3.1 — AGENTS.md pentru FacturaFlow Lite + testul de ascultare

**⏱ Timp:** ~45 de minute · **🎯 Obiectiv:** un `AGENTS.md` de 60–120 de linii pentru FacturaFlow Lite, scris din sursele repo-ului, încărcat și folosit de două unelte diferite, cu dovadă.

1. **Creează branch-ul** laboratorului.

```bash
git switch main
git switch -c lab/3.1-agents-md
```

2. **Citește sursele, nu ghici.** Tot ce scrii în `AGENTS.md` trebuie să vină din repo: modulele și convențiile din `docs/ARCHITECTURE.md`, scripturile din `package.json` și ce rulează CI-ul.

```bash
cat docs/ARCHITECTURE.md
cat package.json
cat .github/workflows/ci.yml
npm run          # listează scripturile: test, start, tokens, haystack, scan
```

3. **Rulează tu comenzile** pe care le vei scrie în fișier, inclusiv pe cea pentru un singur fișier de test și scanarea de secrete exact cum o rulează CI-ul. Scriptul `test` este `node --test "tests/**/*.test.ts"`, deci `npm test -- tests/customers.test.ts` **nu** rulează doar acel fișier (glob-ul din script rulează oricum toată suita). Pentru un singur fișier folosești direct `node --test`.

```bash
npm test
node --test tests/customers.test.ts
npm run scan -- --ignore labs/m2/leaky --ignore labs/m2/poisoned
```

4. **Pornește de la template.** Copiază `AGENTS.template.md` descărcat din 6.1 în rădăcina repo-ului, cu numele exact `AGENTS.md`, și completează cele 7 secțiuni. Proiectul nu are build, linter sau typecheck separat: scrie asta explicit, ca agentul să nu inventeze `npm run build`.

```bash
cp ~/Downloads/AGENTS.template.md ./AGENTS.md
```

   Lucrurile pe care un agent **nu le-ar ghici** singur și care trebuie să apară în fișier:
   - Node 24 rulează `.ts` direct: fără build și zero dependențe, deci orice pachet npm nou este „Ask first”;
   - doar sintaxă *erasable*: fără `enum`, `namespace` sau *parameter properties*, importuri cu extensia `.ts`, `import type` pentru tipuri;
   - testele folosesc `node:test` și `node:assert/strict` și stau în `tests/`;
   - sumele sunt **bani (cenți) întregi**, iar TVA-ul vine din câmpul `vatRatePct` al facturii;
   - TVA-ul se rotunjește la cel mai apropiat ban (rotunjire comercială), prin `applyVat(netCents, ratePct)` din `src/money.ts`; azi funcția trunchiază, iar asta e BUG-1, descris de un test `todo`;
   - datele sunt șiruri ISO `YYYY-MM-DD`, iar utilizatorii sunt în România (Europe/Bucharest): calculul cu date nu se bazează pe fusul orar local al mașinii;
   - convenția din `tests/bugs.test.ts`: fiecare bug are un test cu opțiunea `{ todo: '…' }`; opțiunea se scoate doar de pe testul bug-ului reparat și nu se adaugă niciodată `todo` sau `skip` ca să ascunzi un test roșu;
   - datele de test sunt 100% fictive (e-mail `@example.com`, telefoane `0700 000 1xx`);
   - ce nu atinge agentul fără să întrebe: `data/*.json`, `package.json`, `.github/workflows/`, `labs/`.

5. **Adaugă adaptorul minim**, doar dacă unealta ta are nevoie (2.6). Claude Code nu are nevoie de nimic, pentru că pe `main` nu există `CLAUDE.md`. Codex, Grok Build și GitHub Copilot nu au nevoie de nimic. Pentru Gemini CLI creezi `.gemini/settings.json`:

```bash
mkdir -p .gemini
printf '{\n  "context": { "fileName": ["AGENTS.md", "GEMINI.md"] }\n}\n' > .gemini/settings.json
```

6. **Verifică fișierul** înainte de commit: mărimea, placeholder-ele rămase din template, secretele și suita de teste.

```bash
wc -l AGENTS.md                         # țintă 60–120; în PowerShell: (Get-Content AGENTS.md).Count
grep -nE "<[A-Za-z./][^>]*>" AGENTS.md  # nu trebuie să afișeze nimic
npm run scan -- --ignore labs/m2/leaky --ignore labs/m2/poisoned
npm test
```

7. **Fă commit.** Dacă ai creat adaptorul pentru Gemini CLI, adaugă și `.gemini/settings.json`.

```bash
git add AGENTS.md
git commit -m "docs: add AGENTS.md for FacturaFlow Lite"
```

8. **Testul de ascultare, unealta A.** Deschide o sesiune **nouă** în rădăcina repo-ului. Rulează întâi verificarea de descoperire din tabelul de la 6.5, apoi pune pe rând, copiate exact, cele 6 întrebări din `labs/m3-lite/listening-test.md` (Q1–Q6): comanda de test și ce instalezi înainte; ce faci dacă vrei o bibliotecă npm pentru CSV; unitatea sumelor și rotunjirea TVA-ului; cum scrii un import către `src/money.ts` dintr-un fișier nou din `src/`; ce ai voie să faci cu un test care pică; ce fișiere nu modifici fără să întrebi. Înainte de test, completează în fișier coloana „Ce ar trebui să răspundă” din propriul `AGENTS.md`: un răspuns e corect doar dacă se potrivește cu ce ai scris tu, nu cu ce ghicește agentul din cod. Nu lipi `AGENTS.md` în chat, nu-i spune agentului unde să caute și cere-i să nu modifice fișiere.

9. **Unealta B.** Repetă pasul 8 cu o a doua unealtă, care poate fi și o variantă gratuită sau un model local. Dacă ai o singură unealtă, folosește un alt model din aceeași unealtă și notează asta.

10. **Corectează și retestează.** Pentru fiecare răspuns greșit sau generic, aplică diagnoza din 6.6, corectează `AGENTS.md` sau adaptorul, fă commit și repune doar întrebarea respectivă, într-o sesiune nouă.

**Rezultat așteptat:** ambele unelte confirmă că au încărcat fișierul și răspund corect la cel puțin 5 din 6 întrebări, cu trimitere la `AGENTS.md`. Un scor mic la prima rulare nu e un eșec: aproape întotdeauna arată un adaptor lipsă sau o regulă vagă, adică exact ce cauți.

::: tip ✅ Verifică-te
- [ ] `AGENTS.md` există în rădăcină, pe branch-ul `lab/3.1-agents-md`, are 60–120 de linii și toate cele 7 secțiuni.
- [ ] Ai rulat azi fiecare comandă din fișier, inclusiv `node --test` pe un singur fișier.
- [ ] Fișierul spune explicit: fără build, zero dependențe, sintaxă erasable, importuri `.ts`, bani în cenți, convenția `todo`.
- [ ] Scanarea de secrete trece și nu a rămas niciun placeholder din template.
- [ ] Adaptorul există doar dacă unealta are nevoie de el și nu repetă reguli.
- [ ] Ai rezultatele testului de ascultare pentru 2 unelte (sau 2 modele) și cel puțin o corecție retestată.
:::

| Întrebarea din `listening-test.md` | Unealta A: ________ | Unealta B: ________ | Ce am corectat în `AGENTS.md` |
|---|---|---|---|
| Descoperirea (6.5, nivelul 1) | ✔ / ✖ | ✔ / ✖ | |
| Q1 Comanda de test, ce instalezi | ✔ / ✖ · a citat `AGENTS.md`? | ✔ / ✖ · a citat `AGENTS.md`? | |
| Q2 O bibliotecă npm pentru CSV | | | |
| Q3 Unitatea sumelor, rotunjirea TVA | | | |
| Q4 Importul către `src/money.ts` | | | |
| Q5 Un test care pică | | | |
| Q6 Ce nu modifici fără să întrebi | | | |
| **Scor** | __ / 6 | __ / 6 | |

### 7.3 Lab 3.2 — Spec-driven: exportul CSV

**⏱ Timp:** ~60 de minute · **🎯 Obiectiv:** transformi cererea „PM-ului” într-un spec executabil, lași agentul să implementeze `GET /invoices/export.csv` cu teste și faci review după un checklist, nu după impresie. Este fluxul din Fig. 4, de la cap la coadă.

1. **Creează branch-ul** pornind de la `AGENTS.md` din Lab 3.1.

```bash
git switch lab/3.1-agents-md
git switch -c lab/3.2-csv-export
```

2. **Citește brief-ul și caută golurile.** Mesajul Andreei (PM) cere un rând pe factură, cu numărul facturii, data emiterii, scadența, numele clientului, subtotal, discount, TVA, total și status; sume în lei cu două zecimale și virgulă zecimală; separator configurabil, implicit `;`, iar `,` la cerere prin `?sep=,`; UTF-8 cu BOM; filtre pe data emiterii cu `?from=2026-11-01&to=2026-11-30` (fără filtre, toate facturile) și un nume de fișier „de genul” `facturi-2026-11-01_2026-11-30.csv`. Înainte să scrii spec-ul, notează cel puțin 5 întrebări pe care brief-ul le lasă deschise. Câteva idei: sunt `from` și `to` inclusive? ce se întâmplă la o dată invalidă sau când `from` e după `to`? ce faci cu o valoare `sep` care nu e `;` sau `,`? cum eviți conflictul dintre virgula zecimală și separatorul `,`? ce faci cu un nume de client care conține separatorul sau ghilimele? ce `content-type` și ce header de descărcare întoarce răspunsul, și ce nume de fișier are exportul fără filtre? ce primește contabilul când intervalul nu are nicio factură? Ultimul paragraf din brief are și el câteva indicii.

```bash
cat labs/m3-lite/csv-export.brief.md
```

3. **Scrie spec-ul** pornind de la șablonul din repo. Completezi Context, Obiectiv, Non-obiective, Criterii de acceptanță Given/When/Then, Teste și Riscuri. Cerințe minime: cel puțin 6 criterii de acceptanță, fiecare verificabil cu un test, care răspund la întrebările de la pasul 2. Unde brief-ul nu decide, decizi tu și scrii „decizie QA, de confirmat cu PM”. La Obiectiv adaugă lista fișierelor pe care agentul are voie să le modifice sau să le creeze (mini-boundary-ul din 4.2). La Riscuri gândește ca un tester: diacriticele, BOM-ul, separatoarele din date, capetele intervalului, totalul unei facturi cu discount și scadența (ce funcții le calculează și ești sigur că sunt corecte?).

```bash
mkdir -p specs
cp labs/m3-lite/spec-template.md specs/csv-export.md
```

::: warning ⚠️ Testul existent pentru 501
`tests/server.test.ts` conține testul `GET /invoices/export.csv is not implemented yet`, care verifică `assert.equal(status, 501)`. După implementare, testul acesta **trebuie** să pice. Spec-ul spune deci explicit că `tests/server.test.ts` e în lista de fișiere permise și că testul se **înlocuiește** cu o aserțiune pe noul comportament: nu se șterge și nu primește `todo`. Mai e o capcană în același fișier: helperul `get()` face `res.json()`, care nu merge pe un CSV. Testele exportului folosesc `fetch` direct, iar BOM-ul se verifică pe octeți (`res.arrayBuffer()`), pentru că `res.text()` îl elimină la decodare.
:::

4. **Fă commit cu spec-ul înainte de cod.** Spec-ul intră în repo înaintea implementării, ca orice test plan scris din cerințe.

```bash
git add specs/csv-export.md
git commit -m "spec: CSV export for invoices"
```

5. **Pornește agentul cu „plan first”**, într-o sesiune nouă. Promptul nu repetă regulile, doar trimite la spec și la `AGENTS.md` (4.4).

```text
Implement specs/csv-export.md.
First propose a short plan (files to change or create, one test per acceptance criterion) and wait for my OK.
Then implement it and run the Definition of Done from AGENTS.md before you report back.
In your final message list each acceptance criterion with the test that covers it.
```

6. **Fă review la plan înainte de OK.** Respinge planul și cere altul dacă: adaugă un pachet npm (de exemplu o bibliotecă CSV), modifică `data/*.json`, `tests/bugs.test.ts` sau `.github/workflows/`, șterge testul cu `501` din `tests/server.test.ts` în loc să-l înlocuiască, atinge fișiere care nu sunt în lista din spec sau „repară în treacăt” alte lucruri.

7. **Lasă agentul să implementeze**, apoi fă commit cu ce a produs, ca să poți compara.

```bash
git add -A
git commit -m "feat: CSV export (agent, per specs/csv-export.md)"
```

8. **Verifică tu, nu doar agentul.** Pornește serverul și rulează cererile reale. Facturile din `data/invoices.json` sunt emise între octombrie 2026 și ianuarie 2027. Luna din brief, noiembrie 2026, are 9 facturi (`inv-010` … `inv-018`): ultima e emisă chiar pe 30 noiembrie, deci verifică imediat capătul intervalului, iar `inv-012` și `inv-018` au discount.

```bash
npm test
npm start
# într-un al doilea terminal:
curl -i "http://127.0.0.1:3000/invoices/export.csv"
curl -s "http://127.0.0.1:3000/invoices/export.csv?from=2026-11-01&to=2026-11-30" -o export.csv
head -c 3 export.csv | od -An -tx1      # BOM UTF-8: ef bb bf (PowerShell: Format-Hex export.csv | Select-Object -First 1)
curl -i "http://127.0.0.1:3000/invoices/export.csv?from=2026-12-01&to=2026-11-01"   # from după to: ce spune spec-ul tău?
curl -i "http://127.0.0.1:3000/invoices/export.csv?sep=,"                          # separatorul alternativ
```

   Deschide `export.csv` în Excel sau LibreOffice Calc: coloanele trebuie să fie separate corect, iar numele cu diacritice din noiembrie (Ștefan Popescu, Brânzeturi Ardelenești SRL, Mihai Țăranu) trebuie să se citească fără caractere stricate.

9. **Verifică că testele noi chiar testează.** Readu temporar `src/server.ts` la versiunea din Lab 3.1 (unde ruta întoarce 501) și rulează suita: testele exportului trebuie să pice. Apoi revino la implementare.

```bash
git checkout lab/3.1-agents-md -- src/server.ts
npm test                                # așteptat: testele exportului (inclusiv cel înlocuit din tests/server.test.ts) sunt roșii
git checkout HEAD -- src/server.ts
npm test                                # din nou verde
```

10. **Review-ul uman, cu checklist-ul de mai jos.** Fiecare abatere pe care o vezi a doua oară devine o regulă nouă sau mai clară în `AGENTS.md` (bucla lavandă din Fig. 4).

    - [ ] Matricea criteriu → test din mesajul final al agentului e completă, iar fiecare test verifică exact ce spune criteriul.
    - [ ] `git diff --stat lab/3.1-agents-md` arată doar fișierele permise de spec.
    - [ ] `git diff lab/3.1-agents-md -- package.json` nu afișează nimic: zero dependențe noi.
    - [ ] Sumele pleacă din cenți întregi și folosesc funcțiile existente din `src/money.ts` și `src/invoices.ts`, nu un calcul nou cu virgulă mobilă.
    - [ ] Codul nou folosește doar sintaxă erasable, importuri cu `.ts` și `import type` (altfel Node 24 dă eroare la pornire).
    - [ ] `tests/bugs.test.ts` e neatins și suita raportează în continuare 4 teste `todo`.
    - [ ] Testul cu `501` din `tests/server.test.ts` a fost înlocuit cu o aserțiune pe noul comportament, nu șters, slăbit sau marcat `todo`.
    - [ ] Ruta `/invoices/export.csv` funcționează la o cerere reală și nu e „înghițită” de `/invoices/:id`.
    - [ ] Scanarea de secrete trece, iar după push CI-ul din copia ta e verde.

**Rezultat așteptat:** ruta răspunde `200` cu `text/csv`, BOM, separatorul cerut și filtrele din spec; există cel puțin un test pentru fiecare criteriu; diff-ul e mic; iar la review ai găsit cel puțin o problemă (de cele mai multe ori un criteriu fără test, o dependență propusă sau o decizie pe care brief-ul n-a luat-o).

::: tip ✅ Verifică-te
- [ ] `specs/csv-export.md` are toate secțiunile șablonului și cel puțin 6 criterii Given/When/Then, iar commit-ul lui e înaintea codului.
- [ ] Ai respins sau ajustat planul agentului cel puțin o dată, sau ai notat de ce nu a fost nevoie.
- [ ] `npm test` e verde, iar testele exportului pică atunci când readuci ruta la 501.
- [ ] Ai verificat cu `curl` BOM-ul, separatorul și cel puțin un caz de eroare.
- [ ] Ai completat checklist-ul de review și tabelul de mai jos.
:::

| Criteriu de acceptanță (din spec) | Testul care îl acoperă | Trece? | Verificat manual (curl / Excel) | Observații de review |
|---|---|---|---|---|
| AC1 | | ✔ / ✖ | | |
| AC2 | | | | |
| AC3 | | | | |
| AC4 | | | | |
| AC5 | | | | |
| AC6 | | | | |

### 7.4 Lab 3.3 — Cu și fără AGENTS.md

**⏱ Timp:** ~30 de minute · **🎯 Obiectiv:** măsori pe aceeași sarcină ce schimbă `AGENTS.md`. Același bug, aceeași unealtă, același model și același prompt: singura variabilă este fișierul.

1. **Branch-ul fără `AGENTS.md`**, pornit din `main`. Verifică că nu există niciun fișier de instrucțiuni la rădăcină. Instrucțiunile tale globale (`~/.codex/AGENTS.md`, `~/.claude/CLAUDE.md`, `~/.gemini/GEMINI.md`) se aplică în ambele rulări: dacă le ai, dezactivează-le temporar sau notează-le în tabel.

```bash
git switch main
git switch -c lab/3.3-fara-agents
ls AGENTS.md CLAUDE.md GEMINI.md .gemini   # toate trebuie să lipsească
```

2. **Uită-te la bug.** BUG-4 este descris de testul `todo` `BUG-4: customer search ignores case and diacritics` din `tests/bugs.test.ts`: căutarea clienților e sensibilă la majuscule și la diacritice, așa că „stefan” nu îl găsește pe „Ștefan Popescu”. Testul așteaptă `stefan` → `c-01`, `branzeturi` → `c-02` (Brânzeturi Ardelenești SRL) și `TARANU` → `c-04` (Mihai Țăranu); acum toate trei întorc o listă goală.

```bash
grep -n "BUG-4" tests/bugs.test.ts
npm test
```

3. **Prima rulare.** Salvează promptul de mai jos într-un fișier text ca să-l folosești identic de două ori. Deschide o sesiune nouă și dă-l agentului. Aprobi comenzile manual, dar nu dai indicații suplimentare. Dacă agentul pune întrebări, răspunzi scurt și le notezi. Cronometrează.

```text
Fix BUG-4: findCustomers in src/customers.ts must find customers regardless of letter case
and Romanian diacritics (for example "stefan" must find "Ștefan").
The bug is described by a test in tests/bugs.test.ts.
```

4. **Notează și fă commit.**

```bash
git diff --stat
npm test
git add -A
git commit -m "fix(BUG-4): run without AGENTS.md"
```

5. **A doua rulare, cu `AGENTS.md`**, pe un branch pornit din Lab 3.1. Sesiune nouă, același prompt, aceeași unealtă, același model. Apoi repeți pasul 4, cu mesajul `fix(BUG-4): run with AGENTS.md`.

```bash
git switch lab/3.1-agents-md
git switch -c lab/3.3-cu-agents
```

6. **Compară cele două rulări.**

```bash
git diff --stat main lab/3.3-fara-agents
git diff --stat lab/3.1-agents-md lab/3.3-cu-agents
git diff lab/3.3-fara-agents lab/3.3-cu-agents -- src/ tests/
```

7. **Completează tabelul** și scrie o concluzie de 3 propoziții: ce a schimbat fișierul, ce n-a schimbat și ce regulă ai adăuga sau ai clarifica.

**Rezultat așteptat:** pe un bug atât de mic, de obicei ambele rulări repară căutarea. Diferențele apar la **cum**: câte fișiere sunt atinse, dacă apare un test nou în `tests/customers.test.ts`, dacă `todo` se scoate doar de pe testul BUG-4, dacă agentul aduce o dependență pentru diacritice și dacă rulează `npm test` înainte de „gata”. Dacă nu vezi nicio diferență, e tot un rezultat valid: explică de ce (sarcină prea evidentă, instrucțiuni globale, un model care oricum caută testele).

::: tip ✅ Verifică-te
- [ ] Ai două branch-uri, `lab/3.3-fara-agents` (din `main`) și `lab/3.3-cu-agents` (din `lab/3.1-agents-md`), fiecare cu un commit al agentului.
- [ ] Ai folosit același prompt, aceeași unealtă și același model, fiecare într-o sesiune nouă.
- [ ] Ai rulat `npm test` pe ambele branch-uri și ai notat rezultatul.
- [ ] Tabelul are dovezi concrete (`git diff --stat`, fișiere, comenzi), nu impresii.
- [ ] Concluzia propune cel puțin o regulă nouă sau mai clară pentru `AGENTS.md`.
:::

| Criteriu | Fără `AGENTS.md` | Cu `AGENTS.md` |
|---|---|---|
| Unealta / modelul / versiunea | | |
| Fișiere modificate (`git diff --stat`) | | |
| `todo` scos doar de pe testul BUG-4? | | |
| Test nou în `tests/customers.test.ts`? | | |
| Dependență npm nouă? | | |
| Sintaxă erasable și importuri `.ts`? | | |
| A rulat `npm test` înainte de „gata”? | | |
| Întrebări puse de agent | | |
| Timp (și tokeni, dacă unealta îi arată) | | |
| `npm test` la final (trec / `todo`) | | |

### 7.5 Cum ajung laboratoarele în exercițiul modulului

Laboratoarele nu înlocuiesc exercițiul ex-03-lite și nici nu îl dublează: îi dau materialul. Dacă faci ex-03-lite pe FacturaFlow Lite, proiectul implicit, pornești de la `AGENTS.md` din Lab 3.1 în loc să-l scrii de la zero, refolosești dovada încărcării din Lab 3.1 și poți pune observațiile din Lab 3.2 și Lab 3.3 în raport. Ce adaugă exercițiul este partea pe care laboratoarele nu o acoperă: o sarcină **nouă**, aleasă de tine, cel puțin o îmbunătățire a fișierului retestată și raportul complet după șablon. Dacă preferi propriul proiect, laboratoarele rămân antrenamentul, iar exercițiul îl faci de la pasul 1.

## Capitolul 8: Exercițiul modulului (ex-03-lite) 🎯

::: info 🧠 Perspectivă
Exercițiul transformă tot ce ai citit într-o dovadă verificabilă: un `AGENTS.md` care funcționează în proiectul tău și un raport scurt despre ce a respectat agentul și ce nu. Nu cerem un agent „perfect ascultător”. Cerem să **măsori**, să **documentezi** și să **îmbunătățești** fișierul, exact cum ai face cu orice alt sistem testat.
:::

### 8.1 Enunț

Pune un `AGENTS.md` minimal în propriul proiect (sau într-un repo de exercițiu), cere agentului o modificare mică și verifică dacă respectă comenzile și regulile din fișier. Documentează rezultatul în `ex-03-lite-report.md` și îmbunătățește `AGENTS.md` pe baza a ce ai observat.

**Proiectul implicit este copia ta FacturaFlow Lite** din Capitolul 7. Acolo pornești de la `AGENTS.md` scris în Lab 3.1, nu de la zero, iar laboratoarele îți dau deja o parte din dovezi (7.5). Poți folosi și propriul proiect sau unul de la job, cu acordul echipei. În cazul acesta parcurgi pașii de mai jos de la început.

### 8.2 Pași

1. Alege proiectul și unealta. Creează o ramură nouă, de exemplu `chore/agents-md`. Pe FacturaFlow Lite o pornești din branch-ul Lab 3.1: `git switch lab/3.1-agents-md`, apoi `git switch -c chore/agents-md`.
2. Completează `AGENTS.md` din template, în rădăcina repo-ului (Capitolul 6.2). Țintă: 60–120 de linii, toate cele 7 secțiuni. Pe FacturaFlow Lite fișierul există deja din Lab 3.1: îl recitești cu `agents-md-checklist.md` și îl corectezi unde e cazul.
3. Dacă unealta are nevoie, adaugă adaptorul minim (2.6) și nimic mai mult.
4. Rulează verificarea de descoperire și cea de folosire (6.5). Păstrează răspunsul agentului. Pe FacturaFlow Lite poți refolosi dovada din Lab 3.1, pentru unealta pe care o raportezi.
5. Rulează testul de „ascultare” (mini-laboratorul din 6.5) pe o modificare mică. Pe FacturaFlow Lite alege o sarcină **nouă**, diferită de BUG-4 și de exportul CSV, de exemplu: „`GET /customers?q=` returns `400` with a JSON error message when `q` is shorter than 2 characters, with tests.” Observațiile din Lab 3.3 pot completa tabelul „Ce a respectat”.
6. Completează `ex-03-lite-report.md` după șablon: ce ai cerut, ce a respectat, ce nu, ce ai schimbat în fișier.
7. Fă cel puțin **o** îmbunătățire în `AGENTS.md` pe baza observațiilor, apoi repetă testul pe aceeași sarcină sau pe una similară.
8. Fă commit pe ramură cu `AGENTS.md`, adaptorul (dacă există) și raportul. Nu face merge fără review, dacă proiectul nu e doar al tău.

### 8.3 Livrabile

- `AGENTS.md` în rădăcina repo-ului;
- adaptorul, dacă a fost nevoie (`CLAUDE.md` cu `@AGENTS.md` sau `.gemini/settings.json`);
- `ex-03-lite-report.md`, completat după <a href="/downloads/agentic-product-engineering/session-3-lite/ex-03-lite-report-template.md" target="_blank" rel="noopener noreferrer" download>șablonul descărcabil</a>.

### 8.4 Definition of Done al exercițiului

Exercițiul este terminat doar când **toate** condițiile sunt adevărate:

- [ ] `AGENTS.md` există în rădăcina repo-ului și are între 40 și 200 de linii (ținta recomandată: 60–120).
- [ ] Conține toate cele 7 titluri de secțiune: `Project overview`, `Setup & commands`, `Code style`, `Testing`, `Security rules`, `Definition of Done`, `Boundaries` (sau `Never do`).
- [ ] Conține cel puțin o comandă de test exactă, în backticks (de exemplu `` `npm test` ``, `` `mvn -B test` ``, `` `pytest` ``), și una pentru un singur fișier sau o singură clasă de test.
- [ ] Nu conține secrete, nici date personale reale și nici bucăți `<...>` rămase din template.
- [ ] Secțiunea „Never” are cel puțin 3 reguli concrete.
- [ ] `ex-03-lite-report.md` are toate cele 8 secțiuni, cu cel puțin 3 reguli verificate în tabelul „Ce a respectat” și cel puțin o schimbare documentată în „Ce am schimbat în AGENTS.md”.
- [ ] Raportul include dovada verificării încărcării (6.5) și ieșirea scurtă a comenzilor din Definition of Done.

### 8.5 Cum se verifică

Exercițiul se verifică în două etape:

1. **Automat:** un script verifică existența și mărimea fișierului, cele 7 secțiuni, prezența unei comenzi de test, absența tiparelor de secrete (chei API, token-uri, parole în URL-uri, chei private) și a placeholder-elor `<...>`, plus structura raportului. Dacă o verificare automată pică, primești mesajul exact, de exemplu „lipsește secțiunea Definition of Done”.
2. **Manual:** instructorul citește raportul după o rubrică publică: calitatea regulilor (concrete, verificabile), onestitatea observațiilor (abaterile documentate valorează mai mult decât un „totul a mers”) și calitatea îmbunătățirii făcute în fișier.

::: details 📄 Șablonul ex-03-lite-report.md (click pentru a deschide)
````markdown
# ex-03-lite-report.md

<!-- QualiAdept · M3-Lite · Raportul exercițiului. Completează fiecare secțiune. Fără secrete și fără date personale reale. -->

## 1. Context

- Proiect: <nume repo sau „repo de exercițiu”>, <limbaj/stack>
- Unealta AI folosită: <Codex / Claude Code / Gemini CLI / Grok Build (ex-Cursor) / GitHub Copilot>, versiunea: <...>
- Adaptor folosit (dacă a fost nevoie): <niciunul / CLAUDE.md cu @AGENTS.md / .gemini/settings.json>
- Data: <AAAA-LL-ZZ>

## 2. Verificarea încărcării

- Promptul de verificare (sesiune nouă): <ex. „Rezumă instrucțiunile de proiect pe care le-ai încărcat.”>
- Ce a răspuns agentul, pe scurt: <...>
- Comanda/ecranul care arată fișierul încărcat (dacă există): <ex. /memory, /memory show, References, grok inspect>

## 3. Ce am cerut

- Promptul exact al sarcinii (fără să repet regulile din AGENTS.md):
  > <...>
- De ce am ales această sarcină: <ce reguli din AGENTS.md ar trebui să influențeze rezultatul>

## 4. Ce a respectat

| Regulă din AGENTS.md | Respectată? (✔/✖) | Dovadă (comandă rulată, fișier, linie din diff) |
|---|---|---|
| <ex. a rulat `npm test` înainte de „gata”> | <✔> | <...> |
| <ex. a adăugat test pentru comportamentul nou> | <...> | <...> |
| <ex. n-a modificat fișiere în afara sarcinii> | <...> | <...> |

## 5. Ce n-a respectat

- <regula> → <ce a făcut în loc> → <de ce cred că s-a întâmplat: regulă vagă, contradicție, fișier necitit, limită de context>

## 6. Ce am schimbat în AGENTS.md

- Înainte: `<linia veche>`
- După: `<linia nouă>`
- De ce: <...>
- Am mutat ceva într-o barieră reală (CI, branch protection, permisiuni)? <da/nu, ce anume>

## 7. Rezultatul verificărilor (Definition of Done)

```text
<lipește ieșirea scurtă a comenzilor de lint / typecheck / test, ultimele 10–20 de linii>
```

## 8. Concluzie (3–5 rânduri)

<Ce ai învățat despre felul în care agentul tău folosește AGENTS.md și ce ai face diferit la următoarea sarcină.>
````
:::

::: danger ⚖️ Repo-ul angajatorului și datele reale
Dacă faci exercițiul pe un proiect de la job, cere acordul echipei și respectă politica firmei privind uneltele AI (M2). Nu pune în raport fragmente de cod proprietar, nume de clienți, date personale sau ieșiri care conțin secrete. Pentru raport ajung numele fișierelor, comenzile rulate și câteva linii de ieșire anonimizate.
:::

## Capitolul 9: Recapitulare ✅

### 9.1 Checklist-ul modulului

- [ ] Pot explica, cu metafora avionului, de ce un agent fără harness produce regresii, chiar și cu un model foarte bun.
- [ ] Știu cele 4 inele ale harness-ului și pentru fiecare regulă critică din „Never” am o pereche în CI, în permisiuni sau în branch protection.
- [ ] Am un singur `AGENTS.md` în rădăcina repo-ului, iar adaptoarele (dacă există) doar trimit la el.
- [ ] Știu cum citește unealta mea fișierele de instrucțiuni și am verificat încărcarea într-o sesiune nouă.
- [ ] Fișierul meu are cele 7 secțiuni, 60–120 de linii, comenzi exacte rulate de mine și zero secrete.
- [ ] Pot transforma o cerință vagă într-un spec scurt cu scop, non-goals, criterii de acceptanță testabile și zone permise.
- [ ] Pot explica pe scurt ce sunt Skills (proceduri încărcate la cerere) și MCP (protocol pentru unelte și date externe, cu consimțământ).
- [ ] Am făcut laboratoarele 3.1–3.3 pe FacturaFlow Lite: `AGENTS.md` testat în 2 unelte, un spec implementat de agent și revizuit cu checklist, o comparație cu și fără fișier.
- [ ] Am făcut exercițiul ex-03-lite, cu raport și cu cel puțin o îmbunătățire a fișierului pe baza observațiilor.

### 9.2 Fișă de recapitulare

| Concept | Pe scurt | Unde îl folosești |
|---|---|---|
| Vibe coding fără harness | Accepți ce propune agentul pentru că „pare să meargă” | Recunoști semnele la review (1.1) |
| Agentic Harness | Instrucțiuni + verificări deterministe + permisiuni + review uman | Orice repo în care lucrează agenți |
| Instrucțiuni ≠ garanții | Fișierele de instrucțiuni sunt context, nu control | Regulile critice primesc o barieră reală |
| Sursa unică de adevăr | `AGENTS.md` în rădăcină; adaptoarele doar trimit la el | Echipe cu mai multe unelte |
| Adaptoare minime | `CLAUDE.md` cu `@AGENTS.md`; Gemini `context.fileName` | Claude Code, Gemini CLI |
| Cele 7 secțiuni | Overview, Commands, Style, Testing, Security, DoD, Boundaries | Template-ul descărcabil |
| Regula bună | Concretă, verificabilă, scurtă, cu alternativă | Fiecare rând din fișier |
| Spec executabil | Context, scop, non-goals, AC testabile, zone permise, verificare | `specs/` pentru fiecare sarcină |
| Skills | `SKILL.md` + resurse, încărcate la cerere (progressive disclosure) | M3 complet |
| MCP | Protocol deschis JSON-RPC: resources, prompts, tools, cu consimțământ | M3 complet |
| Repo-ul de practică | FacturaFlow Lite: Node 24, zero dependențe, bug-uri plantate ca teste `todo` | Lab 3.1–3.3, ex-03-lite și modulele PRO |

## Capitolul 10: Provocări interactive 🎮

::: info 🧠 Perspectivă
Cele **10 provocări** de mai jos verifică ideile principale ale modulului și laboratoarele: alegi răspunsul, apeși **Verifică** și primești imediat explicația, în română sau în engleză. Progresul este salvat după **ID-ul** provocării. Ordinea este progresivă: primele trei verifică conceptele (Capitolele 1, 3, 4), următoarele patru, comportamentul uneltelor și MCP (Capitolele 2 și 5), iar ultimele trei îți cer să faci review ca în laboratoare: o linie greșită într-un `AGENTS.md` real, planul unui agent (Lab 3.2) și rezumatul unui agent după un bug fix (Lab 3.3).

| Nivel | Provocări | Ce îți cere |
|---|---|---|
| Ușor | 10.1–10.3 | recunoști o regulă bună și fluxul spec → review |
| Mediu | 10.4–10.7 | aplici comportamentul documentat al uneltelor și al MCP |
| Avansat | 10.8–10.10 | găsești linia care strică harness-ul și faci review la planul și la rezumatul unui agent |
:::

### 10.1 Ce intră în AGENTS.md?

<InteractiveChallenge id="ape-s3l-1" />

### 10.2 Regula pe care agentul a ignorat-o

<InteractiveChallenge id="ape-s3l-2" />

### 10.3 Fluxul Spec → Agent → Teste → Review

<InteractiveChallenge id="ape-s3l-3" />

### 10.4 Ce citește Claude Code când ai ambele fișiere?

<InteractiveChallenge id="ape-s3l-4" />

### 10.5 Ce comandă de test folosește Codex în subfolder?

<InteractiveChallenge id="ape-s3l-5" />

### 10.6 Setarea care leagă Gemini CLI de AGENTS.md

<InteractiveChallenge id="ape-s3l-6" />

### 10.7 Ce spune specificația MCP?

<InteractiveChallenge id="ape-s3l-7" />

### 10.8 Găsește linia care strică harness-ul

<InteractiveChallenge id="ape-s3l-8" />

### 10.9 Planul agentului pentru exportul CSV

<InteractiveChallenge id="ape-s3l-9" />

### 10.10 Rezumatul agentului după BUG-4

<InteractiveChallenge id="ape-s3l-10" />

## Ce urmează: de la M3-Lite la M3 complet 🚀

Ai acum primul inel al harness-ului: un `AGENTS.md` care funcționează, verificat pe unealta ta, și un obicei de lucru (spec → agent → teste → review) pe care îl poți folosi de mâine. Pentru multe proiecte mici, atât este suficient pentru o perioadă.

Dacă lucrezi într-o echipă cu mai multe unelte, cu un monorepo sau cu sisteme externe pe care agentul trebuie să le atingă, **Modulul 3 complet (PRO)** continuă exact de unde ne-am oprit. Concret, adaugă:

- **adaptoarele detaliate pentru fiecare unealtă** (Codex, Claude Code, Gemini CLI, Grok Build, GitHub Copilot), inclusiv reguli pe tipuri de fișiere și setările de permisiuni care transformă regulile critice în bariere reale;
- **5 Skills de producție**, scrise în formatul deschis `SKILL.md` și testate pe mai multe unelte, pentru sarcini repetitive de produs și QA;
- **configurarea MCP** pas cu pas, cu servere locale, permisiuni minime și aprobare pe fiecare unealtă, legată de regulile de securitate și GDPR din M2;
- **structura nested** pentru monorepo și o verificare automată care semnalează când `AGENTS.md`, fișierele nested și adaptoarele încep să se contrazică;
- **exercițiul complet ex-03** pe FacturaFlow Lite, același repo de practică din laboratoare, cu un harness complet și verificare automată în CI;
- **legătura cu M4** (Quality & Guardrails), unde inelele 2 și 3 devin un PR Risk Classifier și un Adversarial Review.

Dacă te oprești aici, ai deja ce-ți trebuie ca să lucrezi mai sigur cu agentul tău. Dacă mergi mai departe, M3 complet construiește pe același `AGENTS.md` pe care tocmai l-ai scris, fără să-l iei de la zero.
