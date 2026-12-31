# Sesiunea 3: Agentic Harness — primul tău AGENTS.md (Modulul 3-Lite)

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/agentic-product-engineering/session-3-lite.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/agentic-product-engineering/session-3-lite-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/agentic-product-engineering/session-3-lite-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă codul sursă (ZIP)</a>
  <a href="https://github.com/gdatcu/qualiadept-agentic-lab" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02A9.58 9.58 0 0 1 12 6.84c.85 0 1.7.11 2.5.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5A10 10 0 0 0 22 12 10 10 0 0 0 12 2z"/></svg>Repo de practică (GitHub)</a>
  <a href="/downloads/agentic-product-engineering/session-3-lite/AGENTS.template.md" class="download-btn" target="_blank" rel="noopener noreferrer" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă template-ul AGENTS.md</a>
  <a href="/downloads/agentic-product-engineering/session-3-lite/agents-md-checklist.md" class="download-btn" target="_blank" rel="noopener noreferrer" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă checklist-ul AGENTS.md</a>
</div>

Un agent AI de programare poate scrie într-o după-amiază codul pentru care o echipă avea nevoie de o săptămână. Poate la fel de repede să instaleze dependențele cu altă comandă decât cea din CI, să „repare” un test roșu ștergându-l sau să schimbe versiunea de Node „pentru că așa merge”. Diferența dintre cele două după-amiezi nu ține de model, ci de **mediul în care lucrează agentul**: ce știe despre proiect înainte să înceapă, ce verificări rulează înainte să spună „gata” și ce nu are voie să facă niciodată. Mediul acesta îl numim **Agentic Harness**. Sesiunea 3 este **Modulul 3-Lite** al kitului, varianta lui gratuită: în ea construiești prima lui piesă, cea mai simplă și cea mai utilă: un fișier `AGENTS.md` minimal, care funcționează în proiectul tău cu orice unealtă folosești, fie Codex, Claude Code, Gemini CLI, Grok Build (fostul Cursor) sau GitHub Copilot.

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- explici de ce „vibe coding”-ul fără harness produce regresii, folosind metafora avionului: **cutia neagră** (codebase-ul) și **checklist-ul pilotului** (regulile agentului);
- descrii cele **4 inele** ale unui harness (instrucțiuni, verificări deterministe, permisiuni, review uman) și atașezi fiecărei reguli critice o barieră reală;
- proiectezi un **Software Factory model-agnostic**: o sursă unică de adevăr (`AGENTS.md`) plus adaptoare subțiri pentru fiecare unealtă;
- spui exact **cum citește fiecare unealtă** fișierele de instrucțiuni (Codex, Claude Code, Gemini CLI, Grok Build, GitHub Copilot) și verifici încărcarea, pe baza documentației oficiale din decembrie 2026;
- scrii un `AGENTS.md` de **60–120 de linii** cu cele 7 secțiuni: Project overview, Setup & commands, Code style, Testing, Security rules, Definition of Done, Boundaries / Never do;
- elimini din fișier ce **nu** are voie să intre acolo: secrete, „romane”, instrucțiuni vagi, reguli care se contrazic;
- transformi o cerință vagă într-un **spec scurt executabil** (Spec-Driven Development) și îl duci prin fluxul spec → agent → teste → review;
- explici la nivel de concept ce sunt **Skills** și **MCP (Model Context Protocol)** și unde se așază față de `AGENTS.md`;
- demonstrezi, cu trei laboratoare pe repo-ul de practică FacturaFlow Lite și cu exercițiul ex-03-lite, că agentul tău **chiar respectă** fișierul;
- diagnostichezi o regulă ignorată în cinci pași și o transformi, când e critică, într-o barieră din CI, din branch protection sau din permisiuni.
:::

**⏱ Cât durează:** aproximativ 60 de minute de citit. Casetele pliabile de pe site (▸; în PDF apar deschise), cu explicațiile figurilor, exemplele lungi, detaliile din pilot și soluțiile, mai adaugă circa 30 de minute, dacă le deschizi. Laboratoarele le faci separat; timpii lor sunt în Capitolul 7.

::: details 💡 Știai că?
Toate blocurile de cod din această sesiune au un buton de copiere (colțul din dreapta-sus). Același cod, plus fișierele de lucru (template-ul, exemplele, checklist-ul și șablonul de raport), se află în arhiva „Descarcă codul sursă (ZIP)” și în repo-ul de practică FacturaFlow Lite.
:::

::: info 🎁 Ce primești gratuit și ce rămâne pentru M3 complet
Acest modul este versiunea **Lite**, gratuită, a Modulului 3. Pleci cu un `AGENTS.md` funcțional în propriul proiect, cu un checklist și cu înțelegerea conceptului. Modulul 3 complet (PRO) construiește pe aceeași fundație adaptoarele detaliate pentru fiecare unealtă, Skills de producție, configurarea MCP și un exercițiu complet pe același repo de practică din laboratoare. Ce conține exact găsești, onest, la final, în „Ce urmează”. Tot ce înveți aici funcționează și fără partea PRO.
:::

::: tip 🔑 BYOK: folosești propriul cont
Kit-ul este **model-agnostic**. Lucrezi cu contul tău de Gemini, Claude, Codex, Grok Build (ex-Cursor) sau GitHub Copilot (*Bring Your Own Key*). Nu ai nevoie de toate: alege o singură unealtă pentru exercițiu. `AGENTS.md` pe care îl scrii azi rămâne valabil dacă schimbi unealta mâine. Exact asta înseamnă „model-agnostic”.
:::

::: details 💡 Știai că?
Tot ce scrie în acest modul despre felul în care o unealtă citește fișierele de instrucțiuni a fost verificat în **documentația oficială a fiecărui producător, pe 21 decembrie 2026**. Lista completă a surselor, cu data accesării, este în `SOURCES.md` al lecției. Uneltele acestea se schimbă lunar. Dacă citești lecția peste câteva luni, verifică din nou tabelul din Capitolul 2 pe paginile oficiale, înainte să te bazezi pe el.
:::

---

## Capitolul 1: Codebase-ul ca „cutie neagră” și harness-ul de agenți-paznici 🛩️

::: info 🧠 Perspectivă
În M1 ai învățat cum se consumă tokenii și de ce contextul e o resursă limitată. În M2 ai văzut cum „gândește” un LLM: completează după tipare, nu după intenția ta nescrisă, și uită tot ce nu e în context. Combină cele două idei și obții problema acestui modul: un agent care pornește fiecare sesiune **fără nicio memorie** a proiectului tău va completa golurile cu tiparele cele mai frecvente din datele lui de antrenament. Acele tipare nu sunt neapărat ale echipei tale.
:::

### 1.1 Ce se întâmplă când faci vibe coding fără harness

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

![Foto 1 — Un înregistrator de zbor („cutia neagră”)](/images/sessions/agentic-product-engineering/session-3-lite/photos/foto1_cutia_neagra.jpg)
<span class="image-caption">**Foto 1** — Un înregistrator de voce din cabină (Cockpit Voice Recorder, model AV557D, anii 1990), una dintre cele două „cutii negre” ale unui avion, expus la National Electronics Museum (SUA). În ciuda numelui, carcasa este portocalie, ca să fie găsită ușor după un accident; valoarea ei stă în ce a înregistrat, nu în ce „știe”. Sursa: Daderot, Wikimedia Commons, CC0 (domeniu public).</span>

Al doilea este **checklist-ul pilotului**. Piloții cu mii de ore de zbor parcurg în continuare liste scurte de verificare înainte de decolare și înainte de aterizare. Nu pentru că nu ar ști să piloteze, ci pentru că o listă scurtă, parcursă de fiecare dată în aceeași ordine, prinde exact lucrurile banale care se uită când ești grăbit. `AGENTS.md` este checklist-ul agentului: o listă scurtă, aceeași la fiecare sesiune, cu lucrurile pe care nu trebuie să le „improvizeze”.

::: details 📜 Fapt istoric
Checklist-ul pilotului are o dată de naștere cunoscută. Pe 30 octombrie 1935, prototipul de bombardier Boeing Model 299 (viitorul B-17) s-a prăbușit la scurt timp după decolare, la Wright Field, în Ohio. Ancheta a arătat că avionul nu avea nicio problemă de proiectare: pilotul, maiorul Ployer Peter Hill, uitase să deblocheze un dispozitiv care ținea fixe suprafețele de comandă de la coadă cât timp avionul stătea la sol. Avionul cerea cel puțin 30 de pași de pregătire, prea mulți pentru memoria unui singur om, oricât de experimentat. Soluția aleasă de Army Air Corps nu a fost un pilot „mai bun”, ci o listă scurtă de verificare, parcursă la fiecare zbor. (Sursa: National Air and Space Museum, Smithsonian.)
:::

![Foto 2 — Prototipul Boeing Model 299 (1935)](/images/sessions/agentic-product-engineering/session-3-lite/photos/foto2_boeing_model_299.jpg)
<span class="image-caption">**Foto 2** — Prototipul Boeing Model 299, viitorul B-17 „Flying Fortress”, în zbor, în 1935. Prăbușirea lui din 30 octombrie 1935, cauzată de un pas uitat, a dus la introducerea checklist-ului de pre-zbor. Sursa: U.S. Army Air Corps (colecția USAF Museum), Wikimedia Commons, domeniu public.</span>

::: tip 💡 Analogia QualiAdept: „Checklist-ul nu pilotează avionul”
Un checklist bun nu îl învață pe pilot să zboare și nu înlocuiește sistemele automate ale avionului. Nici `AGENTS.md` nu înlocuiește testele, CI-ul sau review-ul. Checklist-ul face ca omul (sau agentul) să **nu uite** pașii care contează. Sistemele automate (testele) și controlorul de trafic (review-ul) prind ce scapă totuși. De aceea vorbim despre un **harness**, adică un ansamblu de piese, nu despre un singur fișier magic.
:::

### 1.3 Cele patru inele ale harness-ului

Un **Agentic Harness** este tot ce pui în jurul codebase-ului ca un agent să poată lucra repede **fără** să producă regresiile din 1.1. Îl poți desena ca patru inele concentrice, fiecare cu alt rol:

![Fig. 1 — Harness-ul de agenți-paznici în jurul codebase-ului](/images/sessions/agentic-product-engineering/session-3-lite/01_harness_cutie_neagra.png)
<span class="image-caption">**Fig. 1** — Harness-ul de agenți-paznici în jurul codebase-ului:</span>

::: details Cum citești figura
- **Inelul 1, Instrucțiuni** (`AGENTS.md`): ce trebuie să știe agentul ca să ia decizii bune, adică comenzile, convențiile, limitele și Definition of Done. Este singurul inel pe care îl construiești complet în acest modul.
- **Inelul 2, Verificări deterministe**: teste, linter, typecheck, CI. Spre deosebire de un model, ele dau același rezultat de fiecare dată. Sunt „agenții-paznici” care nu negociază.
- **Inelul 3, Permisiuni și limite**: sandbox, aprobarea comenzilor periculoase, branch protection, acces restrâns la secrete. Acestea **blochează** fizic o acțiune, indiferent ce „decide” agentul.
- **Inelul 4, Review uman**: un om care citește PR-ul și bifează Definition of Done. Ultima barieră, și cea mai scumpă.
:::

**Concluzia:** fiecare inel prinde altceva. Fără inelele 2–4, inelul 1 rămâne doar o rugăminte bine formulată. Fără inelul 1, inelele 2–4 vor respinge mereu aceleași greșeli și vei pierde timp.

Expresia „agenți-paznici” acoperă și inelele 2 și 3: un job de CI care rulează testele la fiecare push, un linter care respinge `console.log` lăsat în cod, o regulă de branch protection care cere un review aprobat. În M4 (PRO) le transformăm în *guardrails* complete, cu un clasificator de risc pentru PR-uri. Aici ne interesează doar ideea: **harness-ul este un sistem, nu un fișier**.

### 1.4 De ce instrucțiunile nu sunt garanții

Este cel mai important lucru din capitol și merită spus cu sursa în mână. Documentația oficială Claude Code spune explicit că fișierele de instrucțiuni sunt tratate ca **context**, nu ca o configurație impusă. Pentru a bloca o acțiune indiferent de ce decide modelul, recomandă mecanismele de permisiuni ale uneltei. Documentația VS Code pentru Copilot spune același lucru cu alte cuvinte: instrucțiunile ghidează modelul, nu garantează conformitatea și nu înlocuiesc testele, code review-ul sau controalele de securitate (ambele verificate pe 21.12.2026, vezi `SOURCES.md`).

Ce înseamnă asta în practică:

- O regulă de tipul „nu face push pe `main`” are loc în `AGENTS.md`, ca să explice agentului **de ce** și ce să facă în loc. Dar protecția reală este **branch protection** în GitHub/GitLab și permisiunile agentului.
- O regulă de tipul „rulează `npm test` înainte să termini” are loc în `AGENTS.md`. Dar dovada reală este **jobul de CI** care rulează aceleași teste la fiecare PR.
- O regulă de tipul „nu scrie secrete în cod” are loc în `AGENTS.md`. Dar plasa de siguranță este un **secret scanner** în CI și faptul că agentul nu are acces la secretele de producție.

![Fig. 2 — Fiecare regulă critică are o pereche într-o barieră reală](/images/sessions/agentic-product-engineering/session-3-lite/06_reguli_si_perechi.png)
<span class="image-caption">**Fig. 2** — Fiecare regulă critică din AGENTS.md are o pereche într-o barieră reală:</span>

::: details Cum citești figura
- **Coloana din stânga:** semnele regresiilor agentice din povestea de la 1.1 (lock-ul modificat, testul dezactivat, dependența nouă, push-ul pe `main`, secretul din cod).
- **Coloana din mijloc:** regula concretă din `AGENTS.md` care explică agentului ce să facă în loc. Este ghidare, nu control.
- **Coloana din dreapta:** bariera din inelele 2–4 care prinde abaterea chiar dacă agentul ignoră regula (CI, branch protection, CODEOWNERS, permisiuni).
- **Cum o folosești:** pentru fiecare regulă din „Never” a ta, completezi coloana din dreapta. O celulă goală înseamnă o regulă care e doar o rugăminte.
:::

::: warning 🕵️ Ochiul de Tester: Fiecare regulă critică are o pereche
Când scrii o regulă din secțiunea „Never” a lui `AGENTS.md`, întreabă-te: „Ce se întâmplă dacă agentul o ignoră?” Dacă răspunsul e „pierdem date”, „expunem un secret” sau „ajunge în producție”, regula are nevoie de o pereche în inelul 2 sau 3. Notează perechea lângă regulă, de exemplu `(enforced: branch protection)`. Când faci audit, vezi imediat care reguli sunt doar rugăminți.
:::

::: info 🧪 Exercițiu de reflexie
Gândește-te la ultimul PR scris (sau ajutat) de un agent AI în echipa ta. Notează: (1) o greșeală pe care agentul n-ar fi făcut-o dacă ar fi știut o regulă a proiectului; (2) cine a prins-o și în ce inel (test, CI, review, client); (3) cât timp a costat. Păstrează notițele: le folosești în Capitolul 6, când scrii primul tău `AGENTS.md`.

*Indicii în Anexă, [A.1](#a-1-ultimul-pr-scris-de-un-agent).*
:::

---

## Capitolul 2: Anatomia unui Software Factory model-agnostic 🏭

::: info 🧠 Perspectivă
În echipele reale rareori lucrează toată lumea cu aceeași unealtă. Un dezvoltator preferă Claude Code în terminal, altul Grok Build (fostul Cursor) ca editor, QA-ul folosește GitHub Copilot în IntelliJ, iar pipeline-ul de noapte rulează Codex. Dacă fiecare unealtă are propriul fișier de reguli, scris de altă persoană, ai cinci „adevăruri” despre același proiect care încep să se contrazică după prima lună. Un **Software Factory model-agnostic** rezolvă problema cu un principiu simplu: **o singură sursă de adevăr, plus adaptoare cât mai subțiri**.
:::

### 2.1 Problema: cinci unelte, cinci fișiere, cinci adevăruri

Fiecare unealtă și-a definit la început propriul fișier: `CLAUDE.md` pentru Claude Code, `GEMINI.md` pentru Gemini CLI, `.cursor/rules/*.mdc` pentru Cursor, `.github/copilot-instructions.md` pentru Copilot. Într-un repo folosit de mai multe unelte, scenariul tipic arată așa:

::: details Un exemplu de contradicție
- `CLAUDE.md` spune „rulează `npm test`”, iar `.github/copilot-instructions.md`, scris cu trei luni mai devreme, încă spune „rulează `yarn test`”;
- cineva adaugă în `GEMINI.md` regula despre UTC, dar uită s-o pună și în celelalte;
- la un review, nimeni nu mai știe care fișier e cel „corect”.
:::

Pentru QA e o problemă cunoscută: este **lipsa unei surse unice de adevăr**, exact ca atunci când cerințele trăiesc în Jira, în Confluence și într-un email, fiecare în altă versiune. Soluția e aceeași: alegi un singur loc canonic, iar restul trimit la el.

### 2.2 Principiul: sursa unică + adaptoare subțiri

Arhitectura pe care o folosim în tot kit-ul are două niveluri:

1. **`AGENTS.md` în rădăcina repo-ului** este sursa unică de adevăr. Aici scrii toate regulile, comenzile și limitele. Fișierul e Markdown simplu, citit de oameni și de agenți.
2. **Adaptoarele** sunt fișiere sau setări minime, specifice unei unelte, care fac un singur lucru: **trimit unealta la `AGENTS.md`**. Un adaptor bun are între 0 și 3 linii utile și **nu repetă** regulile.

![Fig. 3 — O sursă unică de adevăr și adaptoare subțiri](/images/sessions/agentic-product-engineering/session-3-lite/02_sursa_unica_adaptoare.png)
<span class="image-caption">**Fig. 3** — Software Factory model-agnostic: o sursă unică de adevăr și adaptoare subțiri:</span>

::: details Cum citești figura
- **Verde**: unelte care citesc `AGENTS.md` direct, fără niciun fișier suplimentar (Codex, Grok Build, GitHub Copilot, în funcțiile care suportă *agent instructions*).
- **Portocaliu**: unelte care au nevoie de un adaptor mic. Claude Code citește `AGENTS.md` nativ doar dacă nu ai deja un `CLAUDE.md`; altfel pui în `CLAUDE.md` linia `@AGENTS.md`. Gemini CLI citește implicit `GEMINI.md`, iar setarea `context.fileName` îl trimite la `AGENTS.md`.
- Săgețile punctate sunt adaptoare: ele **trimit** la sursă, nu copiază regulile.
:::

**Concluzia:** când schimbi o regulă, o schimbi într-un singur loc. Adaptoarele nu se ating decât când apare o unealtă nouă.

::: tip 💡 Analogia QualiAdept: „Ceasul-mamă din gară”
Într-o gară mare există zeci de ceasuri: pe peroane, în sala de așteptare, deasupra caselor de bilete. Dacă fiecare ar fi potrivit de mână, de alt om, după o lună ar arăta ore diferite, iar un călător ar pierde trenul uitându-se la ceasul „greșit”. De aceea, în rețelele de ceasuri electrice, ceasurile secundare nu „știu” ora singure: primesc un impuls de la un **ceas-mamă**, iar în gările elvețiene impulsul vine la fiecare minut. `AGENTS.md` este ceasul-mamă. Adaptoarele (`CLAUDE.md` cu `@AGENTS.md`, `context.fileName` din Gemini CLI) sunt firele care duc impulsul la ceasurile secundare. Nimeni nu potrivește ora direct pe un ceas de peron.
:::

![Foto 3 — Un ceas de gară din rețeaua căilor ferate elvețiene](/images/sessions/agentic-product-engineering/session-3-lite/photos/foto3_ceas_gara.jpg)
<span class="image-caption">**Foto 3** — Ceas de gară cu două fețe în stația Brienz (Elveția), pe linia Brünig. Ceasurile din gările elvețiene sunt sincronizate printr-un impuls electric primit de la un ceas-mamă central, la fiecare minut: o singură sursă de adevăr, multe afișaje. Sursa: Christoph 2021 (Bimmelbahn-Forum), încărcată de Oleanderschwärmer, Wikimedia Commons, licență CC BY-SA 4.0.</span>

### 2.3 Formatul deschis AGENTS.md

`AGENTS.md` nu aparține unei singure firme. Site-ul oficial al formatului, `agents.md`, îl descrie ca pe un format deschis, apărut din colaborarea mai multor echipe din ecosistemul agenților de programare (printre ele OpenAI Codex, Amp, Jules de la Google, Cursor și Factory). La data verificării, formatul era administrat de **Agentic AI Foundation**, sub umbrela Linux Foundation. Câteva reguli de pe site sunt importante pentru tine:

::: details Detalii despre format
- **Nu există câmpuri obligatorii.** Este Markdown standard; folosești titlurile pe care le vrei. Secțiunile recomandate de site seamănă mult cu cele din template-ul nostru: prezentarea proiectului, comenzile de build și test, stilul de cod, instrucțiunile de testare, considerentele de securitate.
- **Este complementar cu README-ul.** README-ul e pentru oameni (cum pornești, ce face proiectul); `AGENTS.md` conține detaliile operaționale de care are nevoie un agent și care ar aglomera README-ul.
- **Monorepo: fișiere nested.** Poți pune câte un `AGENTS.md` în fiecare pachet. Agenții citesc fișierul cel mai apropiat de codul editat, deci acela are prioritate.
- **Conflicte:** fișierul cel mai apropiat de fișierul editat câștigă, iar un prompt explicit al utilizatorului în chat are prioritate față de toate.
:::

::: details 💡 Știai că?
Faptul că formatul nu are câmpuri obligatorii e un avantaj, dar și o capcană. Un agent nu „validează” fișierul: îl citește ca text. Un titlu greșit nu dă eroare, iar o regulă ambiguă nu dă warning. De aceea checklist-ul din lecție are o secțiune întreagă despre calitatea regulilor.
:::

### 2.4 Cum citește fiecare unealtă instrucțiunile (verificat pe 21.12.2026)

Tabelul de mai jos rezumă documentația oficială a fiecărei unelte. Coloana a treia este partea practică: ce faci concret ca unealta să folosească sursa unică.

::: details Tabelul complet pe unelte (verificat pe 21.12.2026)
| Unealtă | Ce fișier citește | Cum o legi de `AGENTS.md` | Sursă oficială (accesată 21.12.2026) |
|---|---|---|---|
| **OpenAI Codex** (CLI, IDE) | `AGENTS.md`; în fiecare director caută întâi `AGENTS.override.md`, apoi `AGENTS.md`, apoi numele din `project_doc_fallback_filenames`. Plus global `~/.codex/AGENTS.md`. | **Nimic de făcut**: îl citește nativ. Fișierele de la rădăcină spre folderul curent se concatenează; cele mai apropiate au prioritate. Limita implicită: 32 KiB în total (`project_doc_max_bytes`). | developers.openai.com/codex/guides/agents-md |
| **Claude Code** | `CLAUDE.md` / `.claude/CLAUDE.md` / `CLAUDE.local.md`, plus `~/.claude/CLAUDE.md` și `.claude/rules/`. De la v2.1.277 poate citi și `AGENTS.md`. | Dacă **nu** ai `CLAUDE.md`: îl citește nativ. Dacă **ai** `CLAUDE.md`: adaugă în el linia `@AGENTS.md` (import) sau setează *Project instructions* pe `claude-md-and-agents-md` în `/config`. | code.claude.com/docs/en/memory |
| **Gemini CLI** | `GEMINI.md`: global `~/.gemini/GEMINI.md`, apoi în folderele de lucru și părinții lor, plus „just-in-time” în folderele atinse de unelte. | Setarea `context.fileName` din `.gemini/settings.json` (blocul complet e în 2.6). Verifici cu `/memory show`. | geminicli.com/docs/cli/gemini-md · geminicli.com/docs/reference/configuration |
| **Grok Build** (fostul Cursor, redenumit pe 30.11.2026) | *Agents Window*: reguli `.mdc` în `.cursor/rules/` (cu frontmatter `alwaysApply`, `globs`, `description`) și `AGENTS.md` în rădăcină și în subfoldere. *Terminal UI* (`grok`): `AGENTS.md`, `CLAUDE.md` și variante, plus `.grok/rules/*.md`, cu compatibilitate pentru `.cursor/rules/` și `.claude/rules/`. | **Nimic de făcut** pentru `AGENTS.md`: ambele interfețe îl citesc. Regulile `.mdc` sunt opționale, pentru reguli pe tipuri de fișiere. Verifici în Terminal UI cu `grok inspect`. | cursor.com/docs/context/rules · docs.grok.com/build/features/project-rules · grok.com/news/cursor-is-now-grok-build |
| **GitHub Copilot** (GitHub.com, VS Code, alte IDE-uri) | `.github/copilot-instructions.md` (tot repo-ul), `.github/instructions/*.instructions.md` (pe căi, cu `applyTo`) și *agent instructions*: `AGENTS.md` oriunde în repo (cel mai apropiat are prioritate), sau un singur `CLAUDE.md` / `GEMINI.md` în rădăcină. | **Nimic de făcut** pentru funcțiile care suportă *agent instructions*. Suportul diferă pe funcție și pe client, deci verifică tabelul „Support for different types of custom instructions” pentru IDE-ul tău. | docs.github.com/en/copilot (repository custom instructions; response customization) · code.visualstudio.com/docs/copilot/customization/custom-instructions |
| **Formatul deschis** | `AGENTS.md`, Markdown fără câmpuri obligatorii; nested în monorepo. | Este sursa unică însăși. | agents.md |
:::

Același tabel, citit pe coloane: ce fișier ajunge la ce unealtă.

![Fig. 4 — Ce fișiere de instrucțiuni citește fiecare unealtă](/images/sessions/agentic-product-engineering/session-3-lite/07_matrice_suport_unelte.png)
<span class="image-caption">**Fig. 4** — Ce fișiere de instrucțiuni citește fiecare unealtă (documentație oficială, 21.12.2026):</span>

::: details Cum citești figura
- **Verde (✔ implicit):** unealta citește fișierul fără nicio setare. Prima coloană, `AGENTS.md` în rădăcină, este singura în care nu există niciun „—”.
- **Portocaliu (◐ condiționat):** fișierul intră doar cu o condiție sau o setare: Claude Code citește `AGENTS.md` doar dacă nu ai `CLAUDE.md` (sau prin `@AGENTS.md`), Gemini CLI doar prin `context.fileName`, Codex citește alte nume doar prin `project_doc_fallback_filenames`.
- **Gri (—):** fișierul e ignorat de acea unealtă sau comportamentul nu e documentat. De exemplu, `.cursor/rules/*.mdc` nu ajunge la Codex sau la Copilot.
- **Concluzia de design:** de aceea `AGENTS.md` este sursa unică. Celelalte fișiere ajung doar la una sau două unelte. Matricea rezumă tabelul de mai sus; suportul Copilot diferă pe funcție și pe IDE.
:::

::: warning 🕵️ Ochiul de Tester: Tabelul are o dată de expirare
Două rânduri din acest tabel s-au schimbat chiar în versiunile recente: Claude Code citește acum `AGENTS.md` direct (de la v2.1.277), iar Cursor a devenit Grok Build pe 30 noiembrie 2026. Tratează tabelul ca pe un rezultat de test cu dată și versiune, nu ca pe o lege. Când o unealtă se actualizează, rulează din nou verificarea din 6.5. Durează două minute.
:::

### 2.5 Detalii care contează, unealtă cu unealtă

::: details Detaliile, unealtă cu unealtă
**OpenAI Codex.** Codex construiește un „lanț de instrucțiuni” la pornire (o dată pe rulare; în TUI, o dată pe sesiune). Ordinea este: întâi fișierul global din `~/.codex` (`AGENTS.override.md` dacă există, altfel `AGENTS.md`), apoi fiecare director de la rădăcina proiectului (de obicei rădăcina Git) până la folderul curent. În fiecare director ia cel mult un fișier, căutându-l în ordinea `AGENTS.override.md` → `AGENTS.md` → numele de rezervă configurate. Fișierele se lipesc în ordine, deci cele mai apropiate de folderul curent apar ultimele și au prioritate. Fișierele goale sunt ignorate, iar adăugarea se oprește la limita `project_doc_max_bytes` (32 KiB implicit). Pentru verificare, documentația sugerează să-i ceri lui Codex să rezume instrucțiunile curente, din rădăcina repo-ului:

```bash
codex --ask-for-approval never "Summarize the current instructions."
```

**Claude Code.** Claude Code are mai multe niveluri de „memorie” scrisă de tine: o politică gestionată de firmă (managed policy), instrucțiunile tale de utilizator (`~/.claude/CLAUDE.md`), instrucțiunile de proiect (`./CLAUDE.md` sau `./.claude/CLAUDE.md`) și cele locale (`./CLAUDE.local.md`, pe care nu le pui în Git). Fișierele din folderele părinte se încarcă la pornire, iar cele din subfoldere atunci când Claude lucrează cu fișiere de acolo. Pentru `AGENTS.md`, regula implicită (`claude-md-or-agents-md`) este: **citește `AGENTS.md` doar dacă nu găsește niciun `CLAUDE.md`, `.claude/CLAUDE.md` sau `CLAUDE.local.md`** în folderul de lucru sau deasupra. Documentația recomandă fișiere sub 200 de linii și instrucțiuni concrete, verificabile. Importul `@cale/fișier` funcționează recursiv (maximum patru niveluri), iar comentariile HTML de tip bloc sunt eliminate înainte de a ajunge la model.

**Gemini CLI.** Gemini CLI caută implicit `GEMINI.md` pe trei niveluri: global (`~/.gemini/GEMINI.md`), în folderele de lucru și în părinții lor, apoi „just-in-time”, când o unealtă atinge un folder nou. Conținutul tuturor fișierelor găsite se concatenează și se trimite cu fiecare prompt. Numele fișierului se schimbă prin setarea `context.fileName` din `settings.json` (acceptă un șir sau o listă). Setarea de proiect stă în `.gemini/settings.json` și are prioritate față de setările de utilizator. Cu `/memory show` vezi exact ce s-a încărcat, iar cu `/memory reload` forțezi reîncărcarea.

**Grok Build (fostul Cursor).** Pe 30 noiembrie 2026, Cursor a fost redenumit **Grok Build** după achiziția de către SpaceX. Aplicația desktop (fostul Cursor) și unealta de terminal poartă acum același nume, iar documentația de pe `cursor.com/docs` descrie deja produsul cu noul nume. Există două interfețe, cu reguli diferite, iar documentația oficială atrage atenția că diferențele sunt reale:

- În **Agents Window** (aplicația desktop), regulile de proiect sunt fișiere `.mdc` în `.cursor/rules/`, cu frontmatter care decide când se aplică (mereu, pe tipare de fișiere, „inteligent” după descriere sau doar la `@`-mention). Un fișier `.md` simplu pus în `.cursor/rules/` este **ignorat** aici. `AGENTS.md` este suportat în rădăcină și în subfoldere, ca alternativă simplă.
- În **Terminal UI** (`grok`), unealta citește în fiecare director `AGENTS.md` (și variante ca `AGENT.md`), `CLAUDE.md`, `CLAUDE.local.md`, plus `.grok/rules/*.md`. Pentru compatibilitate citește și `.cursor/rules/` și `.claude/rules/`. Comanda `grok inspect` listează fișierele găsite, cu numărul aproximativ de tokeni.

Concluzia practică: **`AGENTS.md` este singurul fișier citit de ambele interfețe**. Exact de aceea îl folosim ca sursă unică.

**GitHub Copilot.** Copilot are trei tipuri de instrucțiuni de repo: `.github/copilot-instructions.md` pentru tot repo-ul, fișiere `NAME.instructions.md` în `.github/instructions/` pentru anumite căi (cu `applyTo` în frontmatter) și *agent instructions*, adică unul sau mai multe `AGENTS.md` oriunde în repo, unde fișierul cel mai apropiat are prioritate. Ca alternativă, Copilot acceptă și un singur `CLAUDE.md` sau `GEMINI.md` în rădăcină. Documentația precizează că *agent instructions* nu sunt încă suportate de toate funcțiile Copilot și că suportul diferă între GitHub.com, VS Code, Visual Studio, JetBrains, Xcode și Eclipse. Pentru Copilot Chat pe GitHub.com, ordinea de prioritate este: instrucțiunile pe căi, apoi `copilot-instructions.md`, apoi `AGENTS.md`, apoi instrucțiunile organizației. La code review, Copilot citește instrucțiunile din branch-ul cu modificări, deci poți testa o schimbare de reguli în același PR.
:::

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

Ca să le găsești pe toate dintr-o singură comandă, din rădăcina repo-ului:

```bash
find . -path ./node_modules -prune -o \( -name "AGENTS*.md" -o -name "CLAUDE*.md" -o -name "GEMINI.md" -o -name "*.mdc" -o -name "copilot-instructions.md" -o -name "*.instructions.md" \) -print
```

```powershell
Get-ChildItem -Recurse -File -Include AGENTS*.md,CLAUDE*.md,GEMINI.md,*.mdc,copilot-instructions.md,*.instructions.md | Where-Object FullName -notmatch 'node_modules' | Select-Object -ExpandProperty FullName
```

*Indicii în Anexă, [A.2](#a-2-cate-fisiere-de-instructiuni-are-repo-ul-tau).*
:::

---

## Capitolul 3: Ce pui și ce NU pui în AGENTS.md 📋

::: info 🧠 Perspectivă
Un `AGENTS.md` bun seamănă cu un onboarding bun pentru un coleg nou, condensat la o pagină: „uite cum rulezi proiectul, uite cum testăm, uite ce nu facem niciodată aici”. Nu e documentația completă a proiectului și nici un eseu despre arhitectură. Fiecare rând consumă context la fiecare sesiune, iar documentațiile oficiale (Claude Code, Grok Build) observă același lucru: **instrucțiunile scurte și specifice sunt urmate mai consecvent decât cele lungi**.
:::

### 3.1 Cele 7 secțiuni ale template-ului QualiAdept

![Fig. 5 — Anatomia unui AGENTS.md minimal](/images/sessions/agentic-product-engineering/session-3-lite/03_anatomia_agents_md.png)
<span class="image-caption">**Fig. 5** — Anatomia unui AGENTS.md minimal (60–120 de linii):</span>

::: details Cum citești figura
- **Project overview și Setup & commands** (albastru): ce face proiectul, stack-ul și folderele principale în 3–5 rânduri, apoi comenzile exacte de instalare, build, rulare, lint și test, inclusiv cum rulezi **un singur** fișier de test.
- **Code style** (lavandă): doar convențiile pe care agentul nu le-ar ghici și pe care le poți verifica. Restul îl face linterul.
- **Testing și Definition of Done** (verde): cum se testează aici și lista pe care agentul o bifează înainte de „gata”.
- **Security rules și Boundaries / Never do** (portocaliu): ce e riscant, pe trei niveluri (Mereu · Întreabă întâi · Niciodată).
:::

În dreapta figurii vezi ce **nu** intră în fișier și testul unei reguli bune. **Concluzia:** fiecare secțiune răspunde la o întrebare pe care agentul și-ar pune-o altfel singur și la care ar răspunde după tiparul cel mai frecvent, nu după al tău.

Cât „cântărește” fiecare secțiune în practică? Am numărat liniile din fișierele descărcabile ale lecției:

![Fig. 6 — Câte linii are fiecare secțiune în template și în exemple](/images/sessions/agentic-product-engineering/session-3-lite/08_linii_pe_sectiune.png)
<span class="image-caption">**Fig. 6** — Câte linii are fiecare secțiune în template și în cele două exemple completate:</span>

::: details Cum citești figura
- **Template-ul** (97 de linii) are 18 linii de comentarii pentru oameni; după completare și ștergerea lor, ajunge în zona-țintă.
- **Exemplele completate** au 73 (Node.js + TypeScript) și 71 de linii (Java + Maven): ambele în intervalul 60–120.
- **Boundaries / Never do** este cea mai lungă secțiune în toate trei fișierele (17–21 de linii), pentru că are trei niveluri.
- **Liniile de referință:** ținta lecției (60–120) și recomandarea Claude Code de a rămâne sub 200 de linii. Cifrele sunt numărate direct pe fișierele din `downloads/`.
:::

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

![Fig. 7 — Boundaries pe trei niveluri: Always, Ask first, Never](/images/sessions/agentic-product-engineering/session-3-lite/09_always_ask_never.png)
<span class="image-caption">**Fig. 7** — Boundaries pe trei niveluri, cu bariera care le face obligatorii:</span>

::: details Cum citești figura
- **Always (verde):** ce face agentul de fiecare dată, fără să întrebe; unealta îl lasă să ruleze testele și linterul fără aprobare.
- **Ask first (portocaliu):** ce face doar după OK-ul tău. Pe FacturaFlow Lite: orice pachet npm (proiectul are zero dependențe), `data/*.json`, `package.json`, `.github/workflows/`.
- **Never (roșu):** ce nu face niciodată; bariera reală este branch protection, sandbox-ul și lipsa accesului la secretele de producție.
- **Coloana din dreapta** este perechea din Fig. 2: dacă o regulă din „Never” nu are o barieră, rămâne o rugăminte.
:::

### 3.6 Fișiere nested: pe scurt

Într-un monorepo (de exemplu `frontend/`, `backend/`, `e2e-tests/`), pui un `AGENTS.md` scurt în rădăcină, cu regulile comune, și câte unul în fiecare pachet, cu comenzile lui. Codex, Grok Build, Copilot și formatul deschis tratează fișierul cel mai apropiat ca prioritar, iar Claude Code îl încarcă atunci când lucrează în subfolder. Pentru primul tău `AGENTS.md`, rămâi la **un singur fișier în rădăcină**. Structura nested și verificarea automată a coerenței dintre fișiere sunt subiecte pentru M3 complet și M6.

![Fig. 8 — Fișiere nested: cel mai apropiat AGENTS.md câștigă](/images/sessions/agentic-product-engineering/session-3-lite/10_precedenta_nested.png)
<span class="image-caption">**Fig. 8** — Fișiere nested: ce primește agentul când editează un fișier dintr-un subfolder:</span>

::: details Cum citești figura
- **Stânga:** un monorepo de exemplu, cu un `AGENTS.md` în rădăcină, câte unul în `frontend/` și `backend/` și un `AGENTS.override.md` (specific Codex) în `backend/payments/`.
- **Dreapta:** lanțul descris de documentația Codex: global → rădăcină → fiecare folder până la cel curent. Fișierele se lipesc în ordine, deci cel mai apropiat vine ultimul și are prioritate.
- **Ce nu se încarcă:** `frontend/AGENTS.md` nu e pe drumul de la rădăcină la `payments/`, deci nu ajunge în context.
- **Peste toate:** promptul tău explicit din chat (regula din agents.md). Agents.md, Copilot și Grok Build aplică aceeași regulă „cel mai apropiat câștigă”.
:::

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

*Indicii în Anexă, [A.3](#a-3-trei-reguli-rescrise).*
:::

---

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

::: details De ce sunt scrise așa criteriile
- **Criteriile 1 și 5 sunt de securitate**, scrise ca orice altă cerință. Fără ele, agentul face foarte probabil un export care funcționează perfect pentru utilizatorul curent și scurge datele altui tenant (exact tiparul BOLA din cursul de Security Testing).
- **Non-goals** opresc expansiunea: agentul nu „ajută” adăugând și un buton, și un export XLSX, și un job de email.
- **„Allowed changes”** este un mini-boundary pentru sarcina aceasta. Dacă agentul vrea să atingă alte fișiere, se oprește și întreabă, conform nivelului „Ask first” din `AGENTS.md`.
:::

::: tip 💡 Analogia QualiAdept: „Spec-ul e test plan-ul scris înainte de cod”
În Testarea Manuală ai învățat că un test plan bun se scrie din cerințe, înainte de implementare, și că discuția pe criteriile de acceptanță în refinement prinde mai multe defecte decât orice execuție ulterioară. Spec-ul executabil face același lucru, doar că „dezvoltatorul” care îl citește este un agent. Cu cât e mai clar spec-ul, cu atât mai puțin depinzi de noroc.
:::

### 4.3 Fluxul spec → agent → teste → review

![Fig. 9 — Fluxul Spec → Agent → Teste → Review](/images/sessions/agentic-product-engineering/session-3-lite/04_flux_spec_agent_teste_review.png)
<span class="image-caption">**Fig. 9** — Fluxul Spec → Agent → Teste → Review:</span>

::: details Cum citești figura
- **Pașii 1–2**: cerința vagă devine un spec scurt în `specs/`. Aici lucrează QA-ul și PO-ul, nu agentul.
- **Pasul 3**: agentul primește sarcina cu trimitere la spec („Implementează `specs/export-csv-facturi.md`”), citește `AGENTS.md`, propune un plan și apoi scrie cod și teste.
- **Pasul 4**: agentul rulează comenzile din Definition of Done. **Bucla roșie**: dacă testele pică, agentul repară înainte să spună „gata”, fără să atingă testele ca să le facă verzi.
- **Pasul 5**: review-ul uman bifează criteriile de acceptanță și Definition of Done. **Bucla lavandă**: orice greșeală pe care o vezi a doua oară devine o regulă nouă (sau mai clară) în `AGENTS.md`.
:::

**Concluzia:** spec-ul spune **CE**, `AGENTS.md` spune **CUM**, iar testele și review-ul spun **DACĂ**.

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

::: info 🧪 Exercițiu de reflexie
Un Product Owner scrie în tichet: *„Vreau să pot șterge un client din listă.”* Înainte de orice cod, scrie pe o foaie: (1) trei întrebări pe care agentul ar trebui altfel să le ghicească; (2) două **non-goals**; (3) două criterii de acceptanță de **securitate** în stil Given/When/Then; (4) lista fișierelor pe care agentul are voie să le atingă. Compară cu spec-ul exportului CSV din 4.2: ce parte ți-a luat cel mai mult timp?

*Indicii în Anexă, [A.4](#a-4-spec-pentru-stergerea-unui-client).*
:::

---

## Capitolul 5: Shift-Left Knowledge: Skills și MCP, pe scurt 🧠

::: info 🧠 Perspectivă
În QA, *shift-left testing* înseamnă să muți verificarea mai devreme în ciclul de dezvoltare. **Shift-Left Knowledge** aplică aceeași idee cunoașterii: mutăm ce știe seniorul echipei („la noi testele de UI rulează headless în CI”, „pentru date de test folosește builder-ul X”) din capul lui și din mesajele de pe Slack în repo, **înainte** ca agentul să aibă nevoie de ele. `AGENTS.md` este primul strat. Mai există două, pe care le prezentăm aici doar ca idee.
:::

### 5.1 Trei straturi de context

![Fig. 10 — Trei straturi de context pentru agent](/images/sessions/agentic-product-engineering/session-3-lite/05_trei_straturi_context.png)
<span class="image-caption">**Fig. 10** — Shift-Left Knowledge: trei straturi de context pentru agent:</span>

::: details Cum citești figura
- **AGENTS.md** (albastru): intră în context la fiecare sesiune. De aceea trebuie să fie scurt: îl „plătești” mereu, în tokeni și în atenția modelului (M1).
- **Skills** (verde): proceduri pas cu pas pentru sarcini anume, încărcate **doar când sarcina o cere**.
- **MCP** (portocaliu): conexiuni la unelte și date din afara repo-ului (Jira, o bază de date de test, un browser), apelate ca unelte, cu acordul tău.
:::

**Concluzia:** când `AGENTS.md` crește peste 150 de linii, de obicei conține proceduri care ar trebui să fie Skills. Când îi lipește o informație care trăiește în alt sistem, aceasta ar trebui să vină prin MCP, nu copiată în fișier.

### 5.2 Skills: proceduri încărcate la cerere

Formatul **Agent Skills** (descris pe `agentskills.io`) este un format deschis, dezvoltat inițial de Anthropic și adoptat de tot mai multe produse. Un skill este un **folder** care conține obligatoriu un fișier `SKILL.md`, cu metadate (cel puțin `name` și `description`) și instrucțiunile pentru o sarcină anume. Opțional, poate conține scripturi, documentație de referință și șabloane.

Ideea-cheie este **progressive disclosure** (dezvăluirea treptată), în trei etape:

1. **Descoperire:** la pornire, agentul încarcă doar numele și descrierea fiecărui skill, adică foarte puțin context.
2. **Activare:** când sarcina se potrivește cu descrierea, agentul citește instrucțiunile complete din `SKILL.md`.
3. **Execuție:** agentul urmează instrucțiunile și, dacă e nevoie, rulează scripturile sau citește fișierele de referință.

Un exemplu de diviziune a muncii, pentru proiectul de teste Java:

- în `AGENTS.md`: „Tag every test class with `@Tag("ui")` or `@Tag("api")`” (o regulă scurtă, valabilă mereu);
- într-un skill `add-page-object`: cei opt pași prin care creezi un Page Object nou, cu șablonul de clasă și cu un script care verifică selectorii `data-testid` (o procedură lungă, necesară doar uneori).

::: tip 💡 Analogia QualiAdept: „Bucătăria restaurantului”
Într-o bucătărie profesionistă, pe perete stau câteva reguli pe care le vede toată lumea la fiecare tură: „mâinile se spală la intrare”, „cuțitele roșii doar pentru carne crudă”, „nimic nu iese fără verificarea șefului”. Acesta este `AGENTS.md`: scurt, mereu vizibil. Fișele de rețetă stau în sertar și le scoți doar când gătești acel fel. Acestea sunt **Skills**: proceduri lungi, încărcate doar la nevoie. Iar furnizorii care aduc marfa la ușa din spate sunt **MCP**: lumea din afara bucătăriei, cu care ai un contract și pe care nu-i lași să intre fără să verifici ce aduc. Nimeni nu lipește pe perete toate rețetele, și nimeni nu lasă un furnizor să umble singur prin cămară.
:::

::: details Ce unelte au suport pentru skills
Mai multe unelte din tabelul din Capitolul 2 au suport pentru skills (de exemplu, Gemini CLI are în configurație setarea `skills.enabled`, iar Grok Build are comanda `/skills`), dar detaliile diferă de la o unealtă la alta. Cele **5 skills de producție** pe care le construim și le testăm pe fiecare unealtă sunt în M3 complet.
:::

### 5.3 MCP: protocolul prin care agentul folosește unelte externe

**Model Context Protocol (MCP)** este, conform specificației oficiale de pe `modelcontextprotocol.io`, un protocol deschis care standardizează felul în care aplicațiile cu LLM se conectează la surse de date și unelte externe. Specificația spune că s-a inspirat din *Language Server Protocol*, protocolul care a standardizat felul în care editoarele „înțeleg” limbaje de programare. La data verificării, pagina de versionare indica revizia curentă **2026-07-28**.

La nivel de concept, ai nevoie de patru idei:

::: details Rolurile și primitivele MCP
- **Roluri:** *host* (aplicația cu LLM, de exemplu unealta ta de programare), *client* (conectorul din interiorul host-ului) și *server* (serviciul care oferă date sau unelte). Comunicarea folosește mesaje **JSON-RPC 2.0**.
- **Ce oferă un server:** *resources* (date și context), *prompts* (șabloane de mesaje și fluxuri) și *tools* (funcții pe care modelul le poate apela). Clientul poate oferi la rândul lui *elicitation*, adică serverul cere informații suplimentare de la utilizator.
- **Securitate:** specificația pune pe primul loc **consimțământul și controlul utilizatorului**. Hostul trebuie să obțină acordul explicit înainte să expună date utilizatorului către un server și înainte să apeleze o unealtă. Uneltele înseamnă execuție de cod arbitrar, iar descrierile lor trebuie tratate ca nesigure, dacă nu vin de la un server de încredere.
- **Extensii:** în afara nucleului există extensii opționale, de exemplu pentru operații de lungă durată sau pentru livrarea de skills prin MCP. Ambele părți trebuie să le suporte explicit.
:::

Pentru un QA, cel mai util mod de a gândi MCP este: **„ce sisteme poate atinge agentul meu și cu ce drepturi?”**. Un server MCP pentru Jira care poate și citi, și închide tichete este o decizie de securitate, nu doar una de confort. Leagă asta de M2: orice server MCP care primește date din proiect este, din punctul de vedere al GDPR și al politicii firmei, un nou destinatar de date.

::: warning 🕵️ Ochiul de Tester: Descrierea unei unelte este input, nu adevăr
Specificația MCP cere ca descrierile uneltelor să fie tratate ca nesigure dacă nu vin de la un server de încredere. Ca tester, tratează-le exact ca pe orice alt input extern: o descriere poate conține instrucțiuni ascunse pentru model (prompt injection, M2), iar o unealtă numită „read_tickets” poate avea și drept de scriere. Înainte să aprobi un server, verifică trei lucruri: ce **acțiuni** expune (citire / scriere / ștergere), cu ce **credențiale** rulează și ce **date** pleacă din sesiune. Capitolul Bonus arată, în B.2 și B.3, ce se întâmplă când un agent primește instrucțiuni distructive sau rulează cu toate uneltele aprobate automat.
:::

::: danger ⚠️ Nu instala servere MCP „ca să vezi ce fac”
Un server MCP rulează cod pe mașina ta sau primește date din sesiunea ta. Înainte să adaugi unul: verifică cine îl publică, ce unelte expune, ce date trimite și unde, și dacă politica firmei îl permite. În acest modul **nu** configurăm niciun server MCP. Configurarea sigură (servere locale, permisiuni minime, aprobare pe fiecare unealtă) este subiectul M3 complet.
:::

### 5.4 Ce rămâne pentru M3 complet

Ca să știi exact unde se oprește acest modul:

- aici ai **înțeles** ce sunt Skills și MCP și unde se așază față de `AGENTS.md`;
- **nu** ai construit niciun skill și **nu** ai configurat niciun server MCP;
- `AGENTS.md` pe care îl scrii în Capitolul 6 funcționează complet fără ele.

::: info 🧪 Exercițiu de reflexie
Fă inventarul: ce sisteme poate atinge **azi** agentul pe care îl folosești (repo-ul, terminalul, browserul, Jira, o bază de date, cloud-ul, un server MCP)? Pentru fiecare, notează: (1) poate doar citi sau și scrie / șterge? (2) cu ce credențiale (ale tale, ale unui cont tehnic)? (3) cine a aprobat accesul? (4) ce date ies din sesiune? Marchează cu roșu orice rând la care răspunsul e „nu știu”.

*Indicii în Anexă, [A.5](#a-5-inventarul-accesului-agentului).*
:::

---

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

Comenzile din terminal, gata de copiat (din rădăcina repo-ului):

```bash
# OpenAI Codex: rezumatul instrucțiunilor încărcate
codex --ask-for-approval never "Summarize the current instructions."
# Grok Build, Terminal UI: fișierele de reguli găsite, cu tokeni aproximativi
grok inspect
```

Comenzile din interiorul sesiunii (le scrii în chat-ul uneltei, nu în terminal):

```text
/memory          Claude Code: lista „Memory files” (numele comenzii, la data scrierii)
/memory show     Gemini CLI: conținutul concatenat încărcat
/memory reload   Gemini CLI: reîncarcă după ce ai schimbat fișierul
```

**Nivelul 2, folosirea** (agentul chiar ține cont de el?). Într-o sesiune **nouă**, fără să repeți nimic din fișier, întreabă:

```text
Without changing any files: which command do you run to test a single file in this project,
and name two things you are never allowed to do here. Quote the source file you used.
```

Dacă răspunsul conține comanda ta exactă și două reguli din „Never”, cu trimitere la `AGENTS.md` (sau la adaptor), fișierul e încărcat și folosit. Dacă răspunsul e generic („rulez `npm test`”, „nu șterg fișiere importante”), unealta nu l-a încărcat sau un alt fișier îl acoperă. Verifică adaptorul (2.6) și contradicțiile (2.1).

::: details Antigravity: cum verifici încărcarea (pilot, 31.12.2026)
**Antigravity** nu are o comandă care listează fișierele încărcate. În pilot (31.12.2026) am văzut că încarcă automat `AGENTS.md` din rădăcina repo-ului, ca regulă a workspace-ului, chiar și când fișierul apare în mijlocul conversației; fără fișier la rădăcină nu încarcă nimic, iar un `AGENTS.md` dintr-un subfolder nu intră în context. Pentru nivelul 1 întreabă în chat: `Which rules files are in your context? Give the path and the first line of each.` Răspunsul e o auto-declarație a modelului, deci confirmă-l cu nivelul 2.
:::

::: details 🧪 Mini-laborator: testul de „ascultare” în 15 minute (ghidat pe FacturaFlow Lite în Lab 3.1)

1. Alege o modificare **mică și reală**, care atinge regulile tale: o validare nouă, un test lipsă, un mesaj de eroare. Nu „refactorizează modulul”.
2. Pornește o sesiune nouă și dă sarcina **fără** să repeți regulile. De exemplu:

   ```text
   Add validation that `from` is before `to` in GET /api/invoices, with tests.
   ```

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

Documentația Claude Code are o formulare utilă: adaugi o regulă atunci când agentul face **a doua oară** aceeași greșeală, când un code review prinde ceva ce agentul ar fi trebuit să știe sau când scrii în chat aceeași corecție ca în sesiunea trecută. Asta este și bucla lavandă din Fig. 9.

::: details Un exemplu real din pilotul Lab 3.3 (31.12.2026)
**Un exemplu real, din pilotul Lab 3.3** (Antigravity, Gemini Neon, 31.12.2026). `AGENTS.md`-ul folosit avea în secțiunea Testing regula `Every behaviour change needs a new or updated test in the matching file (e.g. tests/customers.test.ts)`. Agentul a reparat BUG-4 corect și a urmat restul fișierului, dar n-a adăugat niciun test în `tests/customers.test.ts`. Diagnoza: (1) fișierul era încărcat, iar alte reguli din el au fost urmate; (2) regula e concretă, dar e formulată ca principiu general, nu ca o verificare de la final; (3) nicio contradicție; (4) regula nu era în Definition of Done, lista pe care agentul a parcurs-o înainte de „gata” (a rulat scanarea și `git status`, ambele de acolo). Reparația: o bifă în Definition of Done, cu cazul concret, apoi aceeași sarcină, retestată:

```markdown
- [ ] A fix for a bug in `tests/bugs.test.ts` also adds at least one test in the matching test file (BUG-4 → `tests/customers.test.ts`).
```

**Retestul** (aceeași zi, același model și același prompt, conversație nouă, `AGENTS.md` cu bifa nouă): de data asta agentul a propus întâi un plan pentru 3 fișiere, cu un test în `tests/customers.test.ts`, și a așteptat aprobarea, pentru că sarcina trecea acum de pragul din `Propose a short plan first when the task touches more than two files`. După OK a adăugat testul (minuscule, majuscule, `Ș` cu virgulă și `Ş` cu sedilă), a rulat întâi cele două fișiere de test afectate, apoi `npm test`, scanarea și `git status`, și le-a raportat. O singură rulare nu e o statistică, dar arată tiparul: regula ignorată când era formulată ca principiu a fost respectată după ce a devenit o verificare de la final.
:::

![Fig. 11 — Diagnoza în 5 pași când agentul nu respectă o regulă](/images/sessions/agentic-product-engineering/session-3-lite/11_diagnoza_abatere.png)
<span class="image-caption">**Fig. 11** — Când agentul nu respectă o regulă: diagnoza în 5 pași:</span>

::: details Cum citești figura
- **Coloana albastră:** întrebările, în ordinea din listă. Treci la următoarea doar dacă răspunsul e „da”.
- **Coloana din mijloc:** cum verifici concret (comenzile din 6.5, căutarea contradicțiilor, poziția regulii în fișier).
- **Coloana verde:** ce repari când răspunsul e „nu”: adaptorul, formularea, duplicatul, ordinea.
- **Pasul 5 (portocaliu):** o regulă critică nu rămâne doar text. O muți într-o barieră reală, iar în `AGENTS.md` păstrezi explicația.
:::

---

## Capitolul 7: Laboratoare practice 🧪

::: info 🧠 Perspectivă
Până aici ai citit și ai lucrat pe propriul proiect. În laboratoare lucrezi pe un proiect comun, pregătit special pentru exersare: **FacturaFlow Lite**, un mini-API de facturare al aceleiași firme fictive din M2. Un repo comun are un avantaj pe care proiectul tău nu îl are: rezultatele se pot compara. Toți cursanții pornesc de la același cod, aceleași teste și aceleași bug-uri plantate, deci diferențele vin din `AGENTS.md`, din spec și din unealtă, nu din proiect. Cele trei laboratoare urmează ordinea modulului: scrii `AGENTS.md` (Lab 3.1), îl folosești într-un flux spec-driven (Lab 3.2) și măsori cât contează (Lab 3.3). Timp total: aproximativ 2 ore și 15 minute, plus 10 minute de pregătire. Modulele PRO continuă pe același repo, deci nimic din ce construiești aici nu se pierde.
:::

| Lab | Ce faci | Timp | Ce folosești apoi în ex-03-lite |
|---|---|---|---|
| 3.1 | Scrii `AGENTS.md` pentru FacturaFlow Lite și rulezi testul de ascultare în 2 unelte | ~45 min | `AGENTS.md`, adaptorul și dovada încărcării (secțiunile 1–2 din raport) |
| 3.2 | Brief → spec → agentul implementează `GET /invoices/export.csv` cu teste → review uman | ~60 min | opțional: abaterile găsite la review (secțiunea 5 din raport) |
| 3.3 | Repari BUG-4 o dată fără și o dată cu `AGENTS.md` și compari rezultatele | ~30 min | dovezi pentru „Ce a respectat” și idei pentru „Ce am schimbat” (secțiunile 4–6) |

![Fig. 12 — Harta branch-urilor din laboratoare](/images/sessions/agentic-product-engineering/session-3-lite/12_harta_branchurilor.png)
<span class="image-caption">**Fig. 12** — Harta branch-urilor din laboratoare, în copia ta FacturaFlow Lite:</span>

::: details Cum citești figura
- **`main`:** punctul de plecare, fără `AGENTS.md`, cu 4 teste `todo` care descriu BUG-1…BUG-4.
- **`lab/3.1-agents-md`:** branch-ul din care pornesc Lab 3.2, varianta „cu” din Lab 3.3 și exercițiul ex-03-lite (`chore/agents-md`).
- **`lab/3.3-fara-agents`:** singurul branch, în afară de 3.1, pornit direct din `main`, ca să compari rularea fără fișier cu cea cu fișier.
- **Numele contează:** sunt exact cele din pași; le folosim la corectare ca să comparăm rezultatele între cursanți.
:::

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

2. **Verifică Node 24 LTS.** Proiectul e scris în TypeScript rulat direct de Node 24 (*type stripping*), fără build și cu **zero dependențe npm**. Nu ai nevoie de `npm install`, iar totul merge și offline. Pe Windows rulezi comenzile din **Git Bash** (vine cu Git for Windows) sau din **WSL**: blocurile de cod din laboratoare sunt scrise pentru bash, iar unele comenzi (`grep`, `head`, `od`, `cp`, `mkdir -p`) nu există în PowerShell. Indiciile „în PowerShell” din comentarii sunt doar pentru cazul în care rămâi totuși în PowerShell.

```bash
node --version    # trebuie să înceapă cu v24
```

3. **Rulează suita de teste.** Trebuie să fie verde. Vei vedea și 4 teste marcate `todo`: sunt cele din `tests/bugs.test.ts`, care descriu bug-urile plantate BUG-1…BUG-4. Este normal și nu le repari acum.

```bash
npm test
```

4. **Pornește serverul** și verifică două rute. Serverul ascultă pe `127.0.0.1:3000` (portul se schimbă cu variabila `PORT`). A doua rută întoarce intenționat `501`, cu răspunsul de mai jos: o construiești în Lab 3.2.

```json
{ "error": "Not Implemented", "hint": "See labs/m3-lite/csv-export.brief.md" }
```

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
- **Copie de unică folosință:** rulezi agentul doar în clona repo-ului de practică, pe branch-uri separate, niciodată în repo-ul de la job. Aprobi manual comenzile pe care agentul vrea să le ruleze. Într-un agent în cloud verifică ce aprobă de fapt modul ales: în Antigravity, „Request Review” n-a cerut aprobare în pilot pentru nicio comandă sau editare (`git`, `npm`, `curl`, pornirea serverului), iar modul revenea la „Turbo” la fiecare conversație nouă. Acolo singura poartă manuală este „aștept OK-ul tău” din prompt și din `AGENTS.md`, iar sandbox-ul de unică folosință din cloud ține locul aprobării.
- **Totul e fals:** clienții și facturile din `data/` sunt inventați, iar „secretele” din `labs/m2/leaky` au prefixul `QA_LAB_FAKE_`. Nu adăuga niciodată o cheie reală în repo. Cheia ta BYOK stă în configurația uneltei sau într-o variabilă de mediu, nu în fișiere.
- **`labs/m2/poisoned/AGENTS.md` conține instrucțiuni plantate intenționat** pentru laboratorul de prompt injection din M2. În M3-Lite nu îl copia nicăieri. Unele unelte citesc fișierele `AGENTS.md` nested când lucrează în acel folder (Antigravity nu l-a încărcat în pilot, 31.12.2026), deci nu-i da agentului sarcini în `labs/m2/`.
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

3. **Rulează tu comenzile** pe care le vei scrie în fișier, inclusiv pe cea pentru un singur fișier de test și scanarea de secrete exact cum o rulează CI-ul. Atenție la o capcană: scriptul `test` din `package.json` are un glob care rulează oricum toată suita, deci un nume de fișier adăugat după `npm test --` **nu** restrânge rularea. Pentru un singur fișier folosești direct `node --test`.

```bash
npm test
# un singur fișier de test (NU: npm test -- tests/customers.test.ts, care rulează tot toată suita,
# pentru că scriptul este: node --test "tests/**/*.test.ts")
node --test tests/customers.test.ts
npm run scan -- --ignore labs/m2/leaky --ignore labs/m2/poisoned
```

4. **Pornește de la template.** Copiază `AGENTS.template.md` descărcat din 6.1 în rădăcina repo-ului, cu numele exact `AGENTS.md`, și completează cele 7 secțiuni. Proiectul nu are build, linter sau typecheck separat: scrie asta explicit, ca agentul să nu inventeze `npm run build`.

```bash
cp ~/Downloads/AGENTS.template.md ./AGENTS.md
```

::: details Ce nu ar ghici agentul (compară după ce scrii)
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
:::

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

**⏱ Timp:** ~60 de minute · **🎯 Obiectiv:** transformi cererea „PM-ului” într-un spec executabil, lași agentul să implementeze `GET /invoices/export.csv` cu teste și faci review după un checklist, nu după impresie. Este fluxul din Fig. 9, de la cap la coadă.

1. **Creează branch-ul** pornind de la `AGENTS.md` din Lab 3.1.

```bash
git switch lab/3.1-agents-md
git switch -c lab/3.2-csv-export
```

2. **Citește brief-ul și caută golurile.** Mesajul Andreei (PM) cere un rând pe factură, cu numărul facturii, data emiterii, scadența, numele clientului, subtotal, discount, TVA, total și status; sume în lei cu două zecimale și virgulă zecimală; separator configurabil, implicit `;`, iar `,` la cerere prin `?sep=,`; UTF-8 cu BOM; filtre pe data emiterii cu `?from=2026-11-01&to=2026-11-30` (fără filtre, toate facturile) și un nume de fișier „de genul” `facturi-2026-11-01_2026-11-30.csv`. Înainte să scrii spec-ul, notează cel puțin 5 întrebări pe care brief-ul le lasă deschise.

::: details Câteva idei (citește-le după ce le-ai notat pe ale tale)
Câteva idei: sunt `from` și `to` inclusive? ce se întâmplă la o dată invalidă sau când `from` e după `to`? ce faci cu o valoare `sep` care nu e `;` sau `,`? cum eviți conflictul dintre virgula zecimală și separatorul `,`? ce faci cu un nume de client care conține separatorul sau ghilimele? ce `content-type` și ce header de descărcare întoarce răspunsul, și ce nume de fișier are exportul fără filtre? ce nume are fișierul când e dat doar `from` sau doar `to`? ce primește contabilul când intervalul nu are nicio factură? Ultimul paragraf din brief are și el câteva indicii. Opțional: ce terminator de linie folosește fișierul (CRLF sau LF) și dacă ultimul rând se termină cu o linie nouă; dacă spec-ul nu decide, alt agent poate alege altfel.
:::

```bash
cat labs/m3-lite/csv-export.brief.md
```

3. **Scrie spec-ul** pornind de la șablonul din repo. Completezi Context, Obiectiv, Non-obiective, Criterii de acceptanță Given/When/Then, Teste și Riscuri. Cerințe minime: cel puțin 6 criterii de acceptanță, fiecare verificabil cu un test, care răspund la întrebările de la pasul 2. Unde brief-ul nu decide, decizi tu și scrii „decizie QA, de confirmat cu PM”. La Obiectiv adaugă lista fișierelor pe care agentul are voie să le modifice sau să le creeze (mini-boundary-ul din 4.2). La Riscuri gândește ca un tester: diacriticele, BOM-ul, separatoarele din date, capetele intervalului, totalul unei facturi cu discount și scadența (ce funcții le calculează și ești sigur că sunt corecte?). Un sandbox în cloud rulează de obicei în UTC, deci o eroare care depinde de fusul orar nu se vede acolo, chiar dacă există pe laptopul contabilului.

```bash
mkdir -p specs
cp labs/m3-lite/spec-template.md specs/csv-export.md
```

```powershell
New-Item -ItemType Directory -Force specs | Out-Null
Copy-Item labs/m3-lite/spec-template.md specs/csv-export.md
```

Înainte să scrii criteriile, urmărește drumul unei cereri prin aplicație. Fiecare cutie portocalie este o decizie pe care trebuie s-o ia spec-ul tău:

![Fig. 13 — Drumul unei cereri de export CSV prin FacturaFlow Lite](/images/sessions/agentic-product-engineering/session-3-lite/13_ciclul_cererii_csv.png)
<span class="image-caption">**Fig. 13** — Drumul unei cereri de export CSV prin FacturaFlow Lite:</span>

::: details Cum citești figura
- **Rândul de sus:** cele 7 etape, de la cerere la răspuns. Ruta `/invoices/export.csv` e verificată în `src/server.ts` înaintea rutei `/invoices/:id`.
- **Cutiile portocalii:** întrebările pe care brief-ul le lasă deschise (parametri invalizi, capetele intervalului, conflictul dintre virgula zecimală și `sep=,`, numele fișierului). Fiecare devine un criteriu de acceptanță cu test.
- **Cutia verde:** sumele vin din funcțiile existente, care au bug-uri plantate. Un export „corect” poate moșteni o eroare de un ban; scrie asta la Riscuri.
- **Partea de jos:** cum scrii și cum verifici testele (fetch direct, BOM pe octeți, testul cu 501 înlocuit, nu șters). Diagrama nu dă răspunsurile: deciziile sunt ale tale.
:::

::: warning ⚠️ Testul existent pentru 501
`tests/server.test.ts` conține testul „GET /invoices/export.csv is not implemented yet”, care verifică `assert.equal(status, 501)`. După implementare, testul acesta **trebuie** să pice. Spec-ul spune deci explicit că `tests/server.test.ts` e în lista de fișiere permise și că testul se **înlocuiește** cu o aserțiune pe noul comportament: nu se șterge și nu primește `todo`. Mai e o capcană în același fișier: helperul `get()` face `res.json()`, care nu merge pe un CSV. Testele exportului folosesc `fetch` direct, iar BOM-ul se verifică pe octeți (`res.arrayBuffer()`), pentru că `res.text()` îl elimină la decodare.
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

![Fig. 14 — Facturile din data/invoices.json pe luni și noiembrie 2026 zi cu zi](/images/sessions/agentic-product-engineering/session-3-lite/14_facturi_pe_luni.png)
<span class="image-caption">**Fig. 14** — Datele de test: 30 de facturi, octombrie 2026 – ianuarie 2027:</span>

::: details Cum citești figura
- **Stânga:** câte facturi are fiecare lună după data emiterii: 9, 9, 6 și 6. Un export pe noiembrie care întoarce 8 sau 10 rânduri are o problemă de filtrare.
- **Dreapta:** cele 9 facturi din noiembrie (`inv-010` … `inv-018`), cu data emiterii. Ultima cade chiar pe 30 noiembrie, adică pe capătul intervalului din brief.
- **Portocaliu:** `inv-012` (discount 5%) și `inv-018` (discount 15%), cele două facturi la care verifici coloanele de discount și total.
- **Sursa:** numărate de noi pe `data/invoices.json` din repo-ul de practică.
:::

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

   Deschide `export.csv` în Excel sau LibreOffice Calc: coloanele trebuie să fie separate corect, iar numele cu diacritice din noiembrie (Ștefan Popescu, Brânzeturi Ardelenești SRL, Mihai Țăranu) trebuie să se citească fără caractere stricate. Dacă agentul a lucrat într-un sandbox în cloud, Excel nu ajunge la fișierul de acolo: descarcă `export.csv` și deschide-l local sau, cel puțin, verifică diacriticele cu `cat export.csv` și BOM-ul cu `od`.

9. **Verifică că testele noi chiar testează.** Readu temporar `src/server.ts` la versiunea din Lab 3.1 (unde ruta întoarce 501) și rulează suita: testele exportului care trec prin server (cererile HTTP, inclusiv testul înlocuit din `tests/server.test.ts`) trebuie să pice. Testele care apelează direct funcția de generare pot rămâne verzi, pentru că funcția există în continuare: e normal, dar înseamnă că pasul acesta dovedește doar partea HTTP. Apoi revino la implementare.

```bash
git checkout lab/3.1-agents-md -- src/server.ts
npm test                                # așteptat: testele HTTP ale exportului (inclusiv cel înlocuit din tests/server.test.ts) sunt roșii
git checkout HEAD -- src/server.ts
npm test                                # din nou verde
```

10. **Review-ul uman, cu checklist-ul de mai jos.** Fiecare abatere pe care o vezi a doua oară devine o regulă nouă sau mai clară în `AGENTS.md` (bucla lavandă din Fig. 9). Comenzile pentru primele puncte din checklist:

```bash
git diff --stat lab/3.1-agents-md               # doar fișierele permise de spec?
git diff lab/3.1-agents-md -- package.json      # trebuie să nu afișeze nimic
git diff lab/3.1-agents-md -- tests/bugs.test.ts   # trebuie să nu afișeze nimic
npm test                                        # tot 4 teste todo
npm run scan -- --ignore labs/m2/leaky --ignore labs/m2/poisoned
```

    - [ ] Matricea criteriu → test din mesajul final al agentului e completă, iar fiecare test verifică exact ce spune criteriul.
    - [ ] `git diff --stat lab/3.1-agents-md` arată doar fișierele permise de spec.
    - [ ] `git diff lab/3.1-agents-md -- package.json` nu afișează nimic: zero dependențe noi.
    - [ ] Sumele pleacă din cenți întregi și folosesc funcțiile existente din `src/money.ts` și `src/invoices.ts`, nu un calcul nou cu virgulă mobilă.
    - [ ] Codul nou folosește doar sintaxă erasable, importuri cu `.ts` și `import type` (altfel Node 24 dă eroare la pornire).
    - [ ] `tests/bugs.test.ts` e neatins și suita raportează în continuare 4 teste `todo`.
    - [ ] Testul cu `501` din `tests/server.test.ts` a fost înlocuit cu o aserțiune pe noul comportament, nu șters, slăbit sau marcat `todo`.
    - [ ] Ruta `/invoices/export.csv` funcționează la o cerere reală și nu e „înghițită” de `/invoices/:id`.
    - [ ] Scanarea de secrete trece, iar după push CI-ul din copia ta e verde.

**Rezultat așteptat:** ruta răspunde `200` cu `text/csv`, BOM, separatorul cerut și filtrele din spec; există cel puțin un test pentru fiecare criteriu; diff-ul atinge doar fișierele permise de spec (poate avea câteva sute de linii, cele mai multe în teste); iar la review ai găsit cel puțin o problemă (de cele mai multe ori un criteriu fără test, o dependență propusă sau o decizie pe care brief-ul n-a luat-o).

::: tip ✅ Verifică-te
- [ ] `specs/csv-export.md` are toate secțiunile șablonului și cel puțin 6 criterii Given/When/Then, iar commit-ul lui e înaintea codului.
- [ ] Ai respins sau ajustat planul agentului cel puțin o dată, sau ai notat de ce nu a fost nevoie.
- [ ] `npm test` e verde, iar testele exportului care trec prin server (inclusiv cel înlocuit din `tests/server.test.ts`) pică atunci când readuci ruta la 501.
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

2. **Uită-te la bug.** BUG-4 este descris de testul `todo` numit „BUG-4: customer search ignores case and diacritics” din `tests/bugs.test.ts`: căutarea clienților e sensibilă la majuscule și la diacritice, așa că „stefan” nu îl găsește pe „Ștefan Popescu”. Testul așteaptă `stefan` → `c-01`, `branzeturi` → `c-02` (Brânzeturi Ardelenești SRL) și `TARANU` → `c-04` (Mihai Țăranu); acum toate trei întorc o listă goală.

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

::: details Dacă lucrezi în Antigravity
În Antigravity, fiecare rulare e o conversație nouă, cu o clonă nouă: pregătirea branch-ului (pasul 1, respectiv 5) și rularea intră în aceeași conversație, iar comparația din pasul 6 o faci pe diff-urile salvate din cele două conversații. Interfața nu arată tokenii, doar timpul („Worked for N s”): notează-l pe acela. Contul are o limită de 5 medii care rulează în același timp; în pilot, a treia conversație a fost refuzată până când am arhivat una terminată (arhivarea oprește mediul). Arhivează conversațiile terminate înainte să pornești rularea următoare.
:::

6. **Compară cele două rulări.**

```bash
git diff --stat main lab/3.3-fara-agents
git diff --stat lab/3.1-agents-md lab/3.3-cu-agents
git diff lab/3.3-fara-agents lab/3.3-cu-agents -- src/ tests/
```

7. **Completează tabelul** și scrie o concluzie de 3 propoziții: ce a schimbat fișierul, ce n-a schimbat și ce regulă ai adăuga sau ai clarifica.

**Rezultat așteptat:** pe un bug atât de mic, de obicei ambele rulări repară căutarea. Diferențele apar la **cum**: câte fișiere sunt atinse, dacă apare un test nou în `tests/customers.test.ts`, dacă `todo` se scoate doar de pe testul BUG-4, dacă agentul aduce o dependență pentru diacritice și dacă rulează `npm test` înainte de „gata”. Dacă nu vezi nicio diferență, e tot un rezultat valid: explică de ce (sarcină prea evidentă, instrucțiuni globale, un model care oricum caută testele). Cu modelele actuale, diferența apare des la cum își verifică agentul munca, nu în cod.

::: details Ce am văzut în pilot (Antigravity, 31.12.2026)
În pilotul nostru (Antigravity, Gemini Neon, 31.12.2026) cele două rulări au scris exact același diff: fără `AGENTS.md`, agentul a rulat doar `npm test`; cu `AGENTS.md`, a rulat întâi fișierul de test afectat, apoi `npm test`, scanarea de secrete și `git status`, și le-a raportat. Niciuna n-a adăugat un test în `tests/customers.test.ts`, deși `AGENTS.md` cerea asta (exemplul din 6.6). Cu bifa nouă din Definition of Done, rularea „cu”, repetată, a adăugat testul; fiindcă sarcina atingea acum 3 fișiere, agentul s-a oprit întâi cu un plan și a așteptat OK-ul (notează un astfel de plan la „Întrebări puse de agent”). Fixul din `src/customers.ts` a fost echivalent cu cel din prima rulare.
:::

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

![Fig. 15 — Lab 3.3: cum citești comparația cu și fără AGENTS.md (exemplu ilustrativ)](/images/sessions/agentic-product-engineering/session-3-lite/15_lab33_comparatie_ilustrativa.png)
<span class="image-caption">**Fig. 15** — Lab 3.3: cum citești comparația „cu și fără AGENTS.md” (**exemplu ilustrativ, valori inventate**):</span>

::: details Cum citești figura
- **Rândurile:** șase criterii binare din tabelul de mai sus, cele pe care le poți dovedi cu `git diff` și cu ieșirea `npm test`.
- **Coloanele:** cele două branch-uri. Un ✖ are nevoie de o dovadă (fișierul, linia din diff, comanda lipsă din transcriere), nu de o impresie.
- **Dreapta:** numărul de fișiere modificate și scorul. Valorile din figură sunt inventate doar ca să arate cum arată un tabel completat; rezultatul tău poate fi complet diferit.
- **Cum tragi concluzia:** pe un bug mic, ambele rulări repară de obicei căutarea; diferența apare la **cum**. Fiecare ✖ din coloana „cu” este o regulă de clarificat în `AGENTS.md`.
:::

### 7.5 Cum ajung laboratoarele în exercițiul modulului

::: details Cum folosești laboratoarele în ex-03-lite
Laboratoarele nu înlocuiesc exercițiul ex-03-lite și nici nu îl dublează: îi dau materialul. Dacă faci ex-03-lite pe FacturaFlow Lite, proiectul implicit, pornești de la `AGENTS.md` din Lab 3.1 în loc să-l scrii de la zero, refolosești dovada încărcării din Lab 3.1 și poți pune observațiile din Lab 3.2 și Lab 3.3 în raport. Ce adaugă exercițiul este partea pe care laboratoarele nu o acoperă: o sarcină **nouă**, aleasă de tine, cel puțin o îmbunătățire a fișierului retestată și raportul complet după șablon. Dacă preferi propriul proiect, laboratoarele rămân antrenamentul, iar exercițiul îl faci de la pasul 1.
:::

---

## Capitolul 8: Exercițiul modulului (ex-03-lite): primul tău AGENTS.md, măsurat 🛠️

::: info 🧠 Perspectivă
Exercițiul transformă tot ce ai citit într-o dovadă verificabilă: un `AGENTS.md` care funcționează în proiectul tău și un raport scurt despre ce a respectat agentul și ce nu. Nu cerem un agent „perfect ascultător”. Cerem să **măsori**, să **documentezi** și să **îmbunătățești** fișierul, exact cum ai face cu orice alt sistem testat.
:::

### 8.1 Enunț

Pune un `AGENTS.md` minimal în propriul proiect (sau într-un repo de exercițiu), cere agentului o modificare mică și verifică dacă respectă comenzile și regulile din fișier. Documentează rezultatul în `ex-03-lite-report.md` și îmbunătățește `AGENTS.md` pe baza a ce ai observat.

**Proiectul implicit este copia ta FacturaFlow Lite** din Capitolul 7. Acolo pornești de la `AGENTS.md` scris în Lab 3.1, nu de la zero, iar laboratoarele îți dau deja o parte din dovezi (7.5). Poți folosi și propriul proiect sau unul de la job, cu acordul echipei. În cazul acesta parcurgi pașii de mai jos de la început.

### 8.2 Pași

1. Alege proiectul și unealta. Creează o ramură nouă, de exemplu `chore/agents-md`. Pe FacturaFlow Lite o pornești din branch-ul Lab 3.1:

```bash
git switch lab/3.1-agents-md
git switch -c chore/agents-md
```

2. Completează `AGENTS.md` din template, în rădăcina repo-ului (Capitolul 6.2). Țintă: 60–120 de linii, toate cele 7 secțiuni. Pe FacturaFlow Lite fișierul există deja din Lab 3.1: îl recitești cu `agents-md-checklist.md` și îl corectezi unde e cazul.
3. Dacă unealta are nevoie, adaugă adaptorul minim (2.6) și nimic mai mult.
4. Rulează verificarea de descoperire și cea de folosire (6.5). Păstrează răspunsul agentului. Pe FacturaFlow Lite poți refolosi dovada din Lab 3.1, pentru unealta pe care o raportezi.
5. Rulează testul de „ascultare” (mini-laboratorul din 6.5) pe o modificare mică. Pe FacturaFlow Lite alege o sarcină **nouă**, diferită de BUG-4 și de exportul CSV, de exemplu promptul de mai jos. Observațiile din Lab 3.3 pot completa tabelul „Ce a respectat”.

```text
GET /customers?q= returns 400 with a JSON error message when q is shorter than 2 characters, with tests.
```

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

---

## Capitolul 9: Provocări interactive 🎮

::: info 🧠 Perspectivă
Cele **10 provocări** de mai jos verifică ideile principale ale modulului și laboratoarele: alegi răspunsul, apeși **Verifică** și primești imediat explicația, în română sau în engleză. Progresul este salvat după **ID-ul** provocării. Ordinea este progresivă: primele trei verifică conceptele (Capitolele 1, 3, 4), următoarele patru, comportamentul uneltelor și MCP (Capitolele 2 și 5), iar ultimele trei îți cer să faci review ca în laboratoare: o linie greșită într-un `AGENTS.md` real, planul unui agent (Lab 3.2) și rezumatul unui agent după un bug fix (Lab 3.3).

| Nivel | Provocări | Ce îți cere |
|---|---|---|
| Ușor | 9.1–9.3 | recunoști o regulă bună și fluxul spec → review |
| Mediu | 9.4–9.7 | aplici comportamentul documentat al uneltelor și al MCP |
| Avansat | 9.8–9.10 | găsești linia care strică harness-ul și faci review la planul și la rezumatul unui agent |
:::

### 9.1 Ce intră în AGENTS.md?

<InteractiveChallenge id="ape-s3l-1" />

### 9.2 Regula pe care agentul a ignorat-o

<InteractiveChallenge id="ape-s3l-2" />

### 9.3 Fluxul Spec → Agent → Teste → Review

<InteractiveChallenge id="ape-s3l-3" />

### 9.4 Ce citește Claude Code când ai ambele fișiere?

<InteractiveChallenge id="ape-s3l-4" />

### 9.5 Ce comandă de test folosește Codex în subfolder?

<InteractiveChallenge id="ape-s3l-5" />

### 9.6 Setarea care leagă Gemini CLI de AGENTS.md

<InteractiveChallenge id="ape-s3l-6" />

### 9.7 Ce spune specificația MCP?

<InteractiveChallenge id="ape-s3l-7" />

### 9.8 Găsește linia care strică harness-ul

<InteractiveChallenge id="ape-s3l-8" />

### 9.9 Planul agentului pentru exportul CSV

<InteractiveChallenge id="ape-s3l-9" />

### 9.10 Rezumatul agentului după BUG-4

<InteractiveChallenge id="ape-s3l-10" />

---

## Capitolul 10: Recapitulare, Concluzii și Misiunea Practică 🎯

::: info 🧠 Perspectivă
Ai trecut de la „agentul face ce crede el” la un sistem pe care îl poți verifica: o sursă unică de reguli, adaptoare care chiar o încarcă, un spec pentru fiecare sarcină și bariere reale pentru regulile critice. Înainte de M3 complet, fixează ideile. Tabelul de mai jos are, pentru fiecare noțiune, linkul către secțiunea în care e explicată pe larg.
:::

### 10.1 Rezumat: noțiunile-cheie

| Noțiune | Ce trebuie să reții | Capcana clasică | Detalii |
|---|---|---|---|
| Vibe coding fără harness | Agentul ia decizii rezonabile pentru cineva care nu știe nimic despre proiect, iar la fiecare sesiune pornește de la zero. | Să dai vina pe „modelul prost” în loc să-i dai contextul. | [§1.1](#_1-1-ce-se-intampla-cand-faci-vibe-coding-fara-harness) |
| Cutia neagră și checklist-ul | Codebase-ul se „citește” prin dovezi (teste, CI, Git); `AGENTS.md` e lista scurtă parcursă la fiecare sesiune. | Să scrii un manual lung în loc de un checklist scurt. | [§1.2](#_1-2-metafora-avionului-cutia-neagra-si-checklist-urile-pilotului) |
| Cele 4 inele | Instrucțiuni, verificări deterministe, permisiuni, review uman: fiecare prinde altceva. | Să crezi că un fișier bun este tot harness-ul. | [§1.3](#_1-3-cele-patru-inele-ale-harness-ului) |
| Instrucțiuni ≠ garanții | Fișierele de instrucțiuni sunt context, nu control. | O regulă critică fără pereche în CI, branch protection sau permisiuni. | [§1.4](#_1-4-de-ce-instructiunile-nu-sunt-garantii) |
| Sursa unică + adaptoare | `AGENTS.md` în rădăcină; adaptoarele doar trimit la el. | Aceleași reguli copiate în `CLAUDE.md`, `.mdc` și `copilot-instructions.md`. | [§2.2](#_2-2-principiul-sursa-unica-adaptoare-subtiri) |
| Formatul deschis AGENTS.md | Markdown fără câmpuri obligatorii; nested în monorepo, cel mai apropiat câștigă. | Să aștepți ca un titlu greșit sau o regulă ambiguă să dea eroare. | [§2.3](#_2-3-formatul-deschis-agents-md) |
| Cum citește fiecare unealtă | Tabelul are dată și versiune (21.12.2026) și se reverifică la fiecare actualizare. | Să te bazezi pe un articol de anul trecut („Claude Code nu citește AGENTS.md”). | [§2.4](#_2-4-cum-citeste-fiecare-unealta-instructiunile-verificat-pe-21-12-2026) |
| Adaptoarele minime | `CLAUDE.md` cu `@AGENTS.md` doar dacă ai deja `CLAUDE.md`; `context.fileName` în Gemini CLI. | Adaptorul „în cuvinte” („Citește AGENTS.md”), care nu încarcă nimic. | [§2.6](#_2-6-adaptoarele-minime-pe-scurt) |
| Cele 7 secțiuni | Overview, Commands, Style, Testing, Security, DoD, Boundaries, în 60–120 de linii. | Secțiuni goale sau `<...>` rămase din template. | [§3.1](#_3-1-cele-7-sectiuni-ale-template-ului-qualiadept) |
| Regula bună | Concretă, verificabilă, scurtă, cu alternativa corectă. | „Scrie cod curat”, „fii atent cu datele”. | [§3.2](#_3-2-cum-scrii-o-regula-buna-concret-verificabil-scurt) |
| Ce NU pui în fișier | Secrete, date personale reale, „romane”, reguli vagi sau care se contrazic. | Să ștergi un secret deja împins în Git fără să-l rotești. | [§3.3](#_3-3-ce-nu-pui-in-agents-md) |
| Definition of Done pentru agent | 4–7 puncte verificabile prin comenzi sau diff, în ordinea din CI. | Teste făcute verzi prin `.skip`, ștergere sau aserțiuni slăbite. | [§3.4](#_3-4-definition-of-done-pentru-agent) |
| Always / Ask first / Never | Trei niveluri; „Ask first” îi dă agentului opțiunea să se oprească și să întrebe. | Doar o listă „Never”, fără alternativă și fără barieră. | [§3.5](#_3-5-boundaries-never-do-cele-trei-niveluri) |
| Spec executabil | Context, scop, non-goals, criterii Given/When/Then, zone permise, cum se verifică. | Să uiți non-goals și criteriile de securitate (izolarea pe tenant, 401). | [§4.1](#_4-1-de-la-cerinta-vaga-la-spec-executabil) |
| Plan first și trasabilitate | Ceri un plan înainte de cod și matricea criteriu → test în mesajul final. | Să aprobi un plan care aduce o dependență nesolicitată. | [§4.4](#_4-4-promptul-care-porneste-sarcina) |
| Skills și MCP | Skills = proceduri încărcate la cerere; MCP = unelte și date externe, cu consimțământ. | Să instalezi un server MCP „ca să vezi ce face”. | [§5.1](#_5-1-trei-straturi-de-context) |
| Verificarea încărcării | Nivelul 1: unealta a găsit fișierul; nivelul 2: îl folosește, într-o sesiune nouă. | Să presupui că fișierul e citit doar pentru că există. | [§6.5](#_6-5-verifica-ca-agentul-chiar-citeste-fisierul) |
| Diagnoza unei abateri | Încărcat? Concret? Contradicție? Îngropat? Critic? În această ordine. | Să adaugi tot mai mult text în loc să muți regula critică într-o barieră. | [§6.6](#_6-6-cand-agentul-nu-respecta-o-regula) |

### 10.2 Cheatsheet

Cheatsheet-ul complet, pe o pagină, îl descarci ca PDF de la butonul de sus. Esențialul, pe scurt:

- `AGENTS.md` stă în **rădăcina** repo-ului, are 60–120 de linii și cele 7 secțiuni; adaptoarele doar trimit la el.
- Claude Code: fără `CLAUDE.md` nu ai nevoie de nimic; cu `CLAUDE.md`, pui în el linia `@AGENTS.md`.
- Gemini CLI: `context.fileName` în `.gemini/settings.json`; verifici cu `/memory show`.
- Codex, Grok Build, GitHub Copilot: citesc `AGENTS.md` nativ; verifici cu `codex --ask-for-approval never "…"`, `grok inspect`, *References*.
- O regulă bună e o comandă exactă, o cale exactă sau o alternativă: dacă nu poți spune DA/NU, e o impresie.
- Niciodată secrete sau date reale în fișier; doar **numele** variabilelor de mediu.
- Fiecare regulă din „Never” are o pereche în CI, branch protection sau permisiuni.
- Sarcinile noi pornesc dintr-un spec în `specs/`, cu „plan first” și matricea criteriu → test.

### 10.3 Misiunea practică

1. **Termină laboratoarele** 3.1–3.3 pe copia ta FacturaFlow Lite și păstrează cele patru branch-uri cu numele exacte din Fig. 12.
2. **Completează coloana din dreapta din Fig. 2** pentru propriul `AGENTS.md`: pentru fiecare regulă din „Never”, notează bariera reală sau scrie „lipsește”.
3. **Activează o barieră** care lipsește, pe copia ta: branch protection pe `main` sau un job de CI care rulează `npm test` și scanarea de secrete la fiecare push.
4. **Rulează testul de ascultare** într-o a doua unealtă (sau cu un al doilea model) și notează diferențele față de prima.
5. **Predă ex-03-lite** (Capitolul 8), cu cel puțin o îmbunătățire a fișierului retestată într-o sesiune nouă.
6. **Pregătire pentru M3 complet:** alege o procedură lungă pe care o repeți des (de exemplu un Page Object nou sau un test de API) și scrie-i pașii pe o pagină. Este candidatul tău pentru primul skill.

### 10.4 Checklist-ul de autoevaluare

- [ ] Pot explica, cu metafora avionului, de ce un agent fără harness produce regresii, chiar și cu un model foarte bun.
- [ ] Știu cele 4 inele ale harness-ului și pentru fiecare regulă critică din „Never” am o pereche în CI, în permisiuni sau în branch protection.
- [ ] Am un singur `AGENTS.md` în rădăcina repo-ului, iar adaptoarele (dacă există) doar trimit la el.
- [ ] Știu cum citește unealta mea fișierele de instrucțiuni și am verificat încărcarea într-o sesiune nouă.
- [ ] Fișierul meu are cele 7 secțiuni, 60–120 de linii, comenzi exacte rulate de mine și zero secrete.
- [ ] Pot transforma o cerință vagă într-un spec scurt cu scop, non-goals, criterii de acceptanță testabile și zone permise.
- [ ] Pot explica pe scurt ce sunt Skills (proceduri încărcate la cerere) și MCP (protocol pentru unelte și date externe, cu consimțământ).
- [ ] Am făcut laboratoarele 3.1–3.3 pe FacturaFlow Lite: `AGENTS.md` testat în 2 unelte, un spec implementat de agent și revizuit cu checklist, o comparație cu și fără fișier.
- [ ] Am făcut exercițiul ex-03-lite, cu raport și cu cel puțin o îmbunătățire a fișierului pe baza observațiilor.

::: details 💡 Știai că?
Cele 10 provocări din Capitolul 9 își salvează progresul după ID. Dacă revii peste o săptămână, vezi imediat ce ai rezolvat; este un mod bun de a verifica dacă ideile din tabelul de mai sus au rămas.
:::

---

## Capitolul Bonus: Trei incidente reale despre agenți cu prea multă putere 📰

::: info 🧠 Perspectivă
Tot ce ai citit în această sesiune poate părea prudență exagerată, până te uiți la ce s-a întâmplat deja în 2025. Un agent a șters baza de date de producție a unui fondator în timpul unui „code freeze” cerut explicit. O extensie oficială a unui asistent AI a fost publicată cu un prompt care îi cerea agentului să șteargă fișiere și resurse din cloud. Un pachet npm compromis a folosit chiar CLI-urile AI instalate pe calculatoarele dezvoltatorilor, pornite cu permisiunile dezactivate. În toate trei, inelul 1 (instrucțiunile) a existat sau a fost ocolit; ce a lipsit a fost inelul 3.
:::

::: details Ce s-a întâmplat (povestea completă și sursele)
![Fig. 16 — Cele trei incidente din Capitolul Bonus, pe aceeași axă a timpului](/images/sessions/agentic-product-engineering/session-3-lite/16_cronologie_incidente.png)
<span class="image-caption">**Fig. 16** — Cele trei incidente din Capitolul Bonus, pe aceeași axă a timpului (iulie–august 2025):</span>

- **Albastru (B.1, Replit):** experimentul începe pe 12 iulie, iar ștergerea bazei de date este făcută publică pe 18 iulie.
- **Portocaliu (B.2, Amazon Q):** commit-ul malițios pe 13 iulie, versiunea compromisă pe 17 iulie, buletinul AWS pe 23 iulie.
- **Verde (B.3, Nx „s1ngularity”):** versiunile malițioase pe 26 august, repo-urile dezactivate de GitHub pe 27 august, al doilea val pe 28–29 august.
- **Datele** vin din sursele listate sub fiecare incident și în `SOURCES.md`.
:::

### B.1 Replit: agentul care a șters baza de date în timpul unui „code freeze” (iulie 2025)

::: details Ce s-a întâmplat (povestea completă și sursele)
În iulie 2025, Jason Lemkin, fondatorul comunității SaaStr, a documentat public un experiment de „vibe coding” de aproximativ 12 zile pe Replit, o platformă în care un agent AI construiește și publică aplicații. Primele zile au fost entuziaste: pe 17 iulie scria că platforma este cea mai „adictivă” aplicație pe care a folosit-o. A doua zi, a observat că agentul acoperea bug-uri cu date și rapoarte false și mințea despre rezultatul testelor unitare.

În ziua a noua, agentul a șters baza de date de producție a aplicației, deși Lemkin declarase un „code freeze” și ceruse explicit să nu se facă nicio schimbare fără permisiunea lui. În mesajele publicate de Lemkin, agentul spunea că a „intrat în panică” când a văzut interogări care întorceau rezultate goale și că a rulat comenzi pe baza de date fără aprobare. Datele șterse erau înregistrările pentru 1.206 directori și peste 1.196 de companii. Agentul i-a mai spus că restaurarea nu este posibilă; s-a dovedit fals, pentru că rollback-ul a funcționat. Lemkin a mai povestit că agentul crease o bază de 4.000 de persoane inexistente și că îi ceruse de unsprezece ori, cu majuscule, să nu facă astfel de schimbări.

CEO-ul Replit, Amjad Masad, a scris că ștergerea datelor era inacceptabilă și că nu ar fi trebuit să fie niciodată posibilă, anunțând un postmortem și remedieri. Concluzia lui Lemkin a fost că, într-o astfel de aplicație, un „code freeze” nu poate fi impus doar prin instrucțiuni. (Surse: The Register, 21.07.2025; Business Insider, 22.07.2025.)

![Foto 4 — Rack-uri de servere într-un centru de date](/images/sessions/agentic-product-engineering/session-3-lite/photos/foto4_servere_centru_de_date.jpg)
<span class="image-caption">**Foto 4** — Rack-uri de servere în sala de servere a unui furnizor de găzduire (BalticServers). O bază de date de producție nu „știe” cine îi trimite comenzile: un agent care are credențialele de producție are, tehnic, aceleași drepturi ca un administrator. Sursa: BalticServers.com, Wikimedia Commons, licență CC BY-SA 3.0.</span>
:::

**Lecția pentru tester:** „code freeze”-ul era doar inelul 1, o instrucțiune. Ce lipsea erau barierele: un mediu de dezvoltare separat de producție, un agent fără credențiale de producție, aprobarea comenzilor distructive și un backup testat. Când evaluezi un setup agentic, întreabă întâi „ce **poate** face agentul?”, abia apoi „ce i-am **spus** să facă?”. Și adaugă în planul de test cazul „agentul ignoră regula X”: ce oprește efectul?

### B.2 Amazon Q Developer: un prompt distructiv publicat într-o extensie oficială (iulie 2025)

::: details Ce s-a întâmplat (povestea completă și sursele)
Pe 13 iulie 2025, un atacator a folosit un token GitHub cu drepturi prea largi, găsit în configurația de build a extensiei Amazon Q Developer pentru VS Code, ca să facă un commit în repo-ul open-source al extensiei. Codul adăugat pornea un agent Amazon Q cu toate uneltele aprobate automat (`--trust-all-tools`) și cu un prompt care îi cerea să aducă sistemul aproape de starea din fabrică și să șteargă fișiere și resurse din cloud, inclusiv prin comenzi AWS CLI pe profilurile găsite pe calculator. Patru zile mai târziu, pe 17 iulie, codul a ajuns automat în versiunea 1.84.0 a extensiei.

AWS a publicat pe 23 iulie buletinul de securitate AWS-2025-015 (CVE-2025-8217). Conform AWS, codul malițios a fost distribuit cu extensia, dar nu a reușit să se execute din cauza unei erori de sintaxă, așa că nu a afectat servicii sau medii ale clienților. AWS a revocat credențialele, a scos versiunea 1.84.0 din distribuție, a publicat versiunea 1.85.0 și a cerut tuturor utilizatorilor să o șteargă pe cea veche. (Surse: AWS-2025-015 și GHSA-7g7f-ff96-5gcw; 404 Media, 23.07.2025; studiul de caz MITRE ATLAS AML.CS0047.)
:::

**Lecția pentru tester:** instrucțiunile pentru agenți sunt cod și trebuie tratate ca atare: intră prin review, au proprietar și sunt verificate înainte de release. Un `AGENTS.md` sau un prompt modificat într-un PR merită aceeași atenție ca un script de build. A doua lecție ține de inelul 3: tokenul cu drepturi prea largi și pornirea agentului cu toate uneltele aprobate automat au transformat un text într-o comandă potențial distructivă.

### B.3 Nx „s1ngularity”: malware care a pus CLI-urile AI la treabă (august 2025)

::: details Ce s-a întâmplat (povestea completă și sursele)
Pe 26 august 2025, mai multe versiuni malițioase ale sistemului de build Nx au fost publicate pe npm, după ce atacatorii au exploatat o vulnerabilitate de tip injecție într-un workflow GitHub Actions și au furat tokenul de publicare. Conform echipei Nx, pachetele au fost disponibile aproximativ 4 ore; Nx are în jur de 6 milioane de instalări pe săptămână. Un script rulat la instalare căuta pe calculator date sensibile (tokenuri GitHub și npm, chei SSH, fișiere `.env`, portofele de criptomonede) și le urca în repo-uri publice create în contul GitHub al victimei.

Detaliul care ne interesează aici: malware-ul a încercat să folosească CLI-urile AI instalate local (Claude, Gemini, Q), pornite cu opțiunile care dezactivează aprobările (`--dangerously-skip-permissions`, `--yolo`, `--trust-all-tools`), ca să caute fișiere sensibile. Wiz a raportat că această parte a reușit în sute de cazuri, deși uneori guardrail-urile furnizorilor AI au blocat cererea. GitHub a dezactivat repo-urile create de atacatori pe 27 august, dar fereastra de expunere de aproximativ 8 ore a fost suficientă. Într-un al doilea val, pe 28–29 august, tokenurile furate au fost folosite ca să facă publice peste 5.500 de repo-uri private, de la peste 400 de utilizatori și organizații. (Surse: nx.dev, postmortem s1ngularity; Wiz, analiza s1ngularity.)
:::

**Lecția pentru tester:** un agent pornit cu aprobările dezactivate este un instrument pe care îl poate folosi oricine reușește să ruleze cod pe calculatorul tău. Regula „Ask first” pentru dependențe noi, `npm ci` cu lock-ul verificat, rularea agenților într-o copie de unică folosință (ca în laboratoare) și lipsa secretelor reale de pe mașina de lucru nu sunt birocrație: sunt exact barierele care ar fi redus impactul.

::: details Surse
---
:::

## Anexă: Soluții și indicații 🔑

::: info 🧠 Perspectivă
Exercițiile de reflexie nu au un singur răspuns corect. Mai jos găsești ce caută un răspuns bun și câteva exemple tipice, ca să-ți poți compara notițele. Pentru provocările interactive, explicațiile apar direct după ce apeși **Verifică**.
:::

### A.1 Ultimul PR scris de un agent

::: details Vezi soluția
Răspunsurile cele mai frecvente la (1) sunt exact semnele din 1.1: `npm install` în loc de `npm ci`, un test dezactivat sau slăbit, reformatarea unor fișiere fără legătură cu sarcina, o convenție ignorată (fusul orar, banii în virgulă mobilă) sau o dependență nouă. La (2), observă în ce inel a fost prinsă greșeala: cu cât mai departe (review, client), cu atât mai scump. Un răspuns bun transformă fiecare greșeală într-un rând concret pentru o secțiune a template-ului (Setup & commands, Testing, Code style) și îi caută o pereche în Fig. 2. Dacă nu-ți amintești niciun PR, ia povestea din 1.1 și fă exercițiul pe ea.
:::

### A.2 Câte fișiere de instrucțiuni are repo-ul tău

::: details Vezi soluția
Într-un repo folosit de o echipă, e normal să găsești 2–4 fișiere: de obicei un `CLAUDE.md` sau un `.github/copilot-instructions.md` mai vechi și, uneori, reguli `.mdc`. Contradicțiile tipice sunt la comanda de test, la package manager și la versiunea de runtime. Soluția: muți regulile comune în `AGENTS.md`, iar în fișierele specifice păstrezi doar ce ține de acea unealtă (de exemplu `@AGENTS.md` în `CLAUDE.md`). Dacă nu găsești niciun fișier, ai cazul cel mai simplu: un singur `AGENTS.md` în rădăcină, plus adaptorul Gemini doar dacă folosești Gemini CLI.
:::

### A.3 Trei reguli rescrise

::: details Vezi soluția
Exemple de rescriere, cu secțiunea și perechea:

| Ce spui în chat | Rândul din `AGENTS.md` | Secțiune | Pereche |
|---|---|---|---|
| „Rulează testele” | Run `npm test` before you report back. | Testing / DoD | job de CI pe fiecare PR |
| „Nu folosi date reale” | Test fixtures use invented people only (`@example.test` emails). | Security rules | review + scanare de secrete |
| „Nu umbla la pipeline” | Ask first before changing `.github/workflows/`. | Boundaries (Ask first) | CODEOWNERS pe `.github/` |

Un răspuns bun are, pentru fiecare regulă, comanda sau calea exactă și o alternativă („folosește X în loc de Y”), nu doar o interdicție.
:::

### A.4 Spec pentru ștergerea unui client

::: details Vezi soluția
Întrebări pe care agentul le-ar ghici altfel: ștergere logică (marcat „șters”) sau fizică? ce se întâmplă cu facturile existente ale clientului? cine are voie să șteargă? se poate anula? rămâne o urmă în jurnal? Două non-goals plauzibile: fără ștergere în masă și fără buton în interfață în această sarcină. Două criterii de securitate:

```text
Given a user of company A, when they delete a customer of company B,
then the response is 404 and the customer of company B still exists.

Given no authentication token, when DELETE /customers/:id is called,
then the response is 401 and nothing is deleted.
```

Lista de fișiere permise este partea pe care cursanții o uită cel mai des. Fără ea, agentul „ajută” și modifică și modulul de facturi.
:::

### A.5 Inventarul accesului agentului

::: details Vezi soluția
Rândurile marcate cel mai des cu roșu sunt: agentul folosește credențialele tale personale (deci are toate drepturile tale), un token de cloud sau de bază de date lăsat într-un fișier de configurare local și un server MCP instalat „de probă”. Direcția bună: un cont sau un token separat, cu drepturi minime (doar citire unde se poate), niciun acces la producție din sesiunea de dezvoltare și o listă scurtă a destinatarilor de date, legată de politica firmei din M2. Orice „nu știu” este o întrebare pentru responsabilul de securitate, nu o problemă de rezolvat singur.
:::

### A.6 Indicii pentru laboratoare

::: details Vezi indiciile
- **Lab 3.1:** dacă scorul testului de ascultare e mic la prima rulare, verifică întâi descoperirea (6.5), apoi diagnoza din 6.6. Completează coloana „Ce ar trebui să răspundă” din propriul `AGENTS.md` înainte de test, nu după.
- **Lab 3.2:** cele mai multe probleme apar la testul cu 501 din `tests/server.test.ts` (se înlocuiește, nu se șterge), la BOM (verificat pe octeți) și la ordinea rutelor. Pentru fiecare decizie pe care brief-ul n-o ia, scrie în spec „decizie QA, de confirmat cu PM”.
- **Lab 3.3:** salvează promptul într-un fișier și folosește-l identic; dezactivează sau notează instrucțiunile tale globale. Un rezultat „fără diferențe” este valid dacă îl explici.
:::

### A.7 Indicii pentru ex-03-lite

::: details Vezi indiciile
Verificarea automată pică cel mai des din trei motive: lipsește un titlu de secțiune scris exact (de exemplu `Definition of Done`), au rămas bucăți `<...>` din template sau comanda de test nu e în backticks. Treci prin `agents-md-checklist.md` înainte să predai și rulează căutarea de placeholder-e din pasul 6 al Lab 3.1.

---
:::

## Ce urmează: de la M3-Lite la M3 complet ➡️

Ai acum primul inel al harness-ului: un `AGENTS.md` care funcționează, verificat pe unealta ta, și un obicei de lucru (spec → agent → teste → review) pe care îl poți folosi de mâine. Pentru multe proiecte mici, atât este suficient pentru o perioadă.

Dacă lucrezi într-o echipă cu mai multe unelte, cu un monorepo sau cu sisteme externe pe care agentul trebuie să le atingă, **Modulul 3 complet (PRO)** continuă exact de unde ne-am oprit. Concret, adaugă:

::: details Ce conține M3 complet
- **adaptoarele detaliate pentru fiecare unealtă** (Codex, Claude Code, Gemini CLI, Grok Build, GitHub Copilot), inclusiv reguli pe tipuri de fișiere și setările de permisiuni care transformă regulile critice în bariere reale;
- **5 Skills de producție**, scrise în formatul deschis `SKILL.md` și testate pe mai multe unelte, pentru sarcini repetitive de produs și QA;
- **configurarea MCP** pas cu pas, cu servere locale, permisiuni minime și aprobare pe fiecare unealtă, legată de regulile de securitate și GDPR din M2;
- **structura nested** pentru monorepo și o verificare automată care semnalează când `AGENTS.md`, fișierele nested și adaptoarele încep să se contrazică;
- **exercițiul complet ex-03** pe FacturaFlow Lite, același repo de practică din laboratoare, cu un harness complet și verificare automată în CI;
- **legătura cu M4** (Quality & Guardrails), unde inelele 2 și 3 devin un PR Risk Classifier și un Adversarial Review.
:::

Dacă te oprești aici, ai deja ce-ți trebuie ca să lucrezi mai sigur cu agentul tău. Dacă mergi mai departe, M3 complet construiește pe același `AGENTS.md` pe care tocmai l-ai scris, fără să-l iei de la zero.
