# Modulul 1: Resetarea & Economia Tokenilor

Mulți colegi din QA, din dezvoltare și din product management au astăzi aceeași senzație: au la îndemână unelte AI tot mai capabile, dar nu știu exact ce să facă cu ele. O parte se tem pentru job, o parte au încercat de câteva ori, au primit un răspuns slab și au tras concluzia că „nu merge pe proiectul nostru”, iar o parte plătesc un abonament pe care îl folosesc la jumătate din potențial. Modulul acesta nu încearcă să te convingă că AI-ul rezolvă totul. Face un lucru mai modest și mai util: te ajută să vezi unde ești acum, să înțelegi cum se schimbă felul în care se măsoară munca noastră și să faci calculul concret, în dolari și în tokeni, pentru fiecare task pe care vrei să-l delegi unui agent. La final vei avea un audit al propriului workflow și primele trei task-uri candidate, alese cu cap, nu din entuziasm.

**La finalul acestui modul vei putea:**

- să-ți identifici stadiul de adopție AI (**Fear → Curiosity → Experimentation → Systematization**) cu o autoevaluare punctată și să alegi pasul următor potrivit pentru tine;
- să explici, fără alarmism, de ce munca se măsoară tot mai des în **livrabile verificabile** și mai rar în **ore pontate**, și ce înseamnă asta concret pentru un QA, un dev și un PM;
- să explici ce este un **token**, diferența dintre tokenii de **input**, **output**, **cached** și de **raționament**, și de ce același text în română poate costa mai mulți tokeni decât în engleză;
- să compari cele trei moduri de a plăti pentru AI: **abonamente consumer**, **API cu plată per token** și **modele locale / open-weights**, cu avantajele și limitele fiecăruia;
- să calculezi **costul per task** din prețul per milion de tokeni, inclusiv efectul iterațiilor și al istoricului de conversație;
- să alegi **nivelul de model** potrivit pentru un task cu un tabel de decizie, în loc să folosești „cel mai bun model” pentru orice;
- să aplici trei obiceiuri care reduc risipa de tokeni: **context curat**, **sesiuni scurte** și **prompturi refolosibile**;
- să **măsori singur**, pe un repo de practică comun, tokenii unui prompt în română și în engleză, costul unor task-uri reale și diferența dintre un model ieftin și unul scump pe același bug;
- să completezi **auditul propriului workflow** și să alegi **3 task-uri repetitive** pe care le delegi agenților, fiecare cu cost estimat și mod de verificare.

::: info 🔑 BYOK: aduci propriul cont
Kit-ul este **model-agnostic**. Folosești contul pe care îl ai deja: Gemini, Claude, ChatGPT/Codex, Cursor sau altul. Nu îți cerem să cumperi nimic pentru acest modul. Toate exercițiile merg și cu planurile gratuite, doar că vei atinge mai repede limitele de utilizare. Acolo unde dăm prețuri, le dăm ca să poți face calculul pentru **contul tău**, nu ca recomandare de cumpărare.
:::

::: warning 📅 Prețurile se schimbă des
Toate prețurile, numele de modele și limitele din acest modul au fost verificate pe paginile oficiale ale furnizorilor la **21 decembrie 2026**. Furnizorii își schimbă ofertele de mai multe ori pe an, uneori cu promoții care expiră la o dată fixă. Înainte să iei o decizie de buget, deschide pagina oficială de prețuri (linkurile sunt în calculator și în lista de surse a cursului). Formula de calcul rămâne aceeași; se schimbă doar cifrele pe care le introduci în ea.
:::

## Capitolul 1: Unde ești acum: cele 4 stagii ale adopției AI 🧭

::: info 🧠 Perspectivă
În cursurile de testare ai învățat că nu poți îmbunătăți ce nu măsori. Același principiu se aplică felului în care lucrezi cu AI. Înainte să alegi unelte, modele sau abonamente, merită să știi de unde pornești. Nu e un test de inteligență și nici un clasament. E o hartă: îți arată ce pas are sens să faci acum și ce pas e prea devreme.
:::

### 1.1 Modelul QualiAdept în patru stagii

În ultimii ani, de la cursanți, de la colegii din echipe și din interviurile tehnice, am observat că oamenii trec prin aceleași patru stări atunci când încep să lucreze cu AI. Le-am sistematizat într-un model simplu, pe care îl folosim în tot kit-ul. Nu este un standard al industriei, ci un instrument de lucru: te ajută să pui un nume situației tale și să alegi pasul următor.

- **Fear (Teamă).** AI-ul e perceput ca o amenințare sau ca un risc. Fie nu îl folosești deloc, fie îl folosești pe ascuns, fără să spui echipei. Reacția tipică: „o să ne ia jobul” sau „sigur scoate prostii, nu merită”. Problema nu e prudența (prudența e sănătoasă), ci faptul că decizia se ia fără date.
- **Curiosity (Curiozitate).** Ai încercat. Întrebi lucruri ocazionale, ceri un email sau o explicație, uneori lipești un log de eroare. Nu ai prompturi salvate, nu știi cât te costă și nu ai măsurat dacă economisești timp. Rezultatele variază mult de la o zi la alta.
- **Experimentation (Experimentare).** Alegi deliberat task-uri reale din munca ta și le încerci cu AI-ul. Compari cu felul în care le-ai fi făcut manual, notezi ce a mers și ce nu, ajustezi promptul. Începi să știi ce modele merg pentru ce și unde nu ai încredere în rezultat.
- **Systematization (Sistematizare).** Ai fluxuri repetabile: prompturi sau instrucțiuni versionate, agenți cu reguli clare, un mod de a verifica ieșirea, un buget și o metrică. Alți colegi pot folosi ce ai construit. AI-ul a devenit parte din procesul echipei, nu un truc personal.

![Cele 4 stagii ale adopției AI: Fear, Curiosity, Experimentation, Systematization, cu semnele tipice ale fiecăruia și pasul următor](/images/sessions/agentic-product-engineering/session-1/01_stagii_adoptie.png)
<span class="image-caption">**Fig. 1** — Cele 4 stagii ale adopției AI și pasul care te mută în stagiul următor:</span>

- Fiecare coloană descrie un stagiu: cum arată în practică și ce întrebare îți pui de obicei acolo.
- Săgețile de jos arată **pasul de trecere**: din Fear treci în Curiosity printr-un experiment mic și sigur; din Curiosity în Experimentation printr-un task real ales deliberat; din Experimentation în Systematization printr-un flux documentat și măsurat.
- **Concluzia:** modulul acesta te scoate din Fear sau Curiosity direct în Experimentation. Systematization vine în modulele următoare, când construim harness-ul agentic.

### 1.2 De ce sărim direct în Experimentation

Cei mai mulți oameni rămân blocați în Curiosity luni de zile. Motivul e simplu: Curiosity nu produce dovezi. Dacă întrebi ocazional ceva și primești un răspuns bun, ai o anecdotă. Dacă primești un răspuns prost, ai altă anecdotă. Niciuna nu îți spune dacă AI-ul te ajută **în munca ta**.

Experimentation înseamnă să schimbi întrebarea. Nu mai întrebi „e bun AI-ul?”, ci „pentru task-ul X, pe care îl fac de 5 ori pe săptămână și îmi ia 40 de minute, poate un agent să producă o primă variantă pe care eu o verific în 10 minute, la un cost de câțiva cenți?”. La o astfel de întrebare poți răspunde cu da sau nu, cu cifre. Exercițiul modulului este construit exact pe acest tip de întrebare.

::: tip 💡 Analogia QualiAdept: „De la turist la inspector”
Un turist intră într-un oraș nou, se uită în jur, face câteva poze și pleacă cu o impresie. Un inspector vine cu o listă: ce verifică, cum măsoară, ce consideră acceptabil. Pleacă cu un raport. În Curiosity ești turist în lumea AI. În Experimentation devii inspector: aceleași unelte, dar cu o listă de verificare și cu un rezultat pe care îl poți arăta altcuiva. Ca tester, ai deja reflexele inspectorului; doar le aplici pe un alt obiect.
:::

### 1.3 Autoevaluarea: unde ești, cu un scor

Răspunde sincer la cele 10 afirmații de mai jos. Pentru fiecare, acordă-ți între **0** și **3** puncte: **0** = deloc adevărat, **1** = rareori, **2** = de cele mai multe ori, **3** = da, constant. Notează punctajul. Același chestionar se află și în fișierul descărcabil `career-audit-template.md` (Capitolul 7), ca să îl poți reface peste o lună și să compari.

| # | Afirmație | Punctaj (0–3) |
|---|---|---|
| 1 | Folosesc un asistent AI cel puțin o dată pe zi pentru o sarcină de **muncă**, nu doar personală. | |
| 2 | Știu ce plan am (gratuit, abonament, API) și ce limite de utilizare are. | |
| 3 | Am cel puțin **3 prompturi sau instrucțiuni salvate** pe care le refolosesc. | |
| 4 | Pentru cel puțin un task am comparat timpul „cu AI” cu timpul „fără AI”. | |
| 5 | Verific sistematic ieșirea AI (teste, review, surse) înainte să o folosesc. | |
| 6 | Știu ce date **nu** am voie să pun într-un asistent AI la locul de muncă. | |
| 7 | Aleg modelul în funcție de task (rapid și ieftin vs. puternic și scump). | |
| 8 | Am estimat măcar o dată costul în tokeni sau în bani al unui task. | |
| 9 | Am un flux AI pe care l-a folosit și **altcineva** din echipă. | |
| 10 | Am cel puțin un agent sau o automatizare care rulează fără să scriu promptul de la zero de fiecare dată. | |

**Cum citești scorul (0–30):**

| Scor | Stagiu | Ce înseamnă | Pasul următor recomandat |
|---|---|---|---|
| 0–7 | **Fear** | Folosești puțin sau deloc AI, sau îl folosești fără reguli clare. | Un experiment mic, sigur, pe date publice sau inventate: rezumatul unei documentații, explicarea unui mesaj de eroare. |
| 8–15 | **Curiosity** | Folosești AI ocazional, fără măsurare și fără prompturi salvate. | Alege **un** task real, repetitiv, și măsoară-l înainte și după (exercițiul ex-01). |
| 16–23 | **Experimentation** | Testezi deliberat, ai început să știi ce merge. | Documentează fluxul, calculează costul, salvează prompturile ca fișiere versionate. |
| 24–30 | **Systematization** | Ai fluxuri repetabile, măsurate, partajate. | Treci la harness-ul agentic (M3) și la guardrails de calitate (M4). |

::: warning 🕵️ Ochiul de Tester: scorul nu e o notă
Afirmațiile 5 și 6 contează mai mult decât par. Un scor mare obținut cu 0 la verificare (5) sau la date sensibile (6) nu înseamnă Systematization, ci risc sistematizat. Dacă ai 0 sau 1 la oricare dintre ele, consideră-te cu un stagiu mai jos, indiferent de total. Regulile despre date confidențiale, GDPR și EU AI Act le tratăm în detaliu în **Modulul 2**.
:::

### 1.4 Ce faci cu rezultatul

Scorul tău nu îți spune ce valoare ai ca profesionist. Îți spune doar unde ești **cu acest tip de unelte**, astăzi. Un QA senior cu 10 ani de experiență poate fi foarte bine în Fear, iar un junior în Systematization. Experiența de domeniu (să știi ce înseamnă un test bun, un cod bun, o cerință bună) e exact ce face diferența în stagiul 3 și 4: AI-ul produce variante, tu decizi care e corectă.

Păstrează scorul. Îl vei trece în secțiunea **Profil** a exercițiului ex-01 și îl vei reface la finalul kit-ului.

::: info 🧪 Exercițiu de reflexie
Gândește-te la ultima dată când ai folosit un asistent AI pentru muncă. Ce task era? Cât timp ți-a luat cu AI, inclusiv verificarea? Cât crezi că ți-ar fi luat fără? Dacă nu știi răspunsul la a doua sau a treia întrebare, ești aproape sigur în Curiosity. E un loc perfect normal din care să pornești.
:::

## Capitolul 2: De la „9-to-5 pe tichete Jira” la Product Ownership 🧩

::: info 🧠 Perspectivă
Mulți dintre noi am crescut profesional într-un model clar: primești tichete, le rezolvi, pontezi orele, iar la sfârșitul lunii numărul de ore e principala dovadă a muncii. Modelul acesta nu dispare peste noapte și nici nu e „greșit”. Dar se schimbă ce se consideră o dovadă bună de valoare. Capitolul acesta descrie schimbarea cât mai realist, fără să promită nimic și fără să sperie pe nimeni.
:::

### 2.1 Ce se schimbă, de fapt

Când o parte din munca de execuție poate fi făcută de un agent în câteva minute, ora pontată devine un indicator mai slab al valorii. Nu pentru că oamenii lucrează mai puțin, ci pentru că aceeași oră poate produce rezultate foarte diferite, în funcție de cum este folosită. Două exemple:

- Un tester scrie manual 30 de cazuri de test pentru un modul nou, în 6 ore. Un alt tester generează o primă variantă cu un agent în 20 de minute, apoi petrece 2 ore verificând-o, eliminând dublurile și adăugând cazurile de risc pe care agentul nu le-a văzut. Ambele variante pot fi bune. Dar dacă singura măsură e numărul de ore, a doua pare „mai puțină muncă”, deși poate fi mai valoroasă.
- Un dezvoltator închide 8 tichete într-un sprint. Un altul închide 3, dar unul dintre ele elimină o clasă întreagă de bug-uri și scurtează pipeline-ul cu 10 minute pentru toată echipa. Numărul de tichete nu spune povestea.

Pe scurt: când execuția devine mai ieftină, **judecata**, **verificarea** și **responsabilitatea pentru rezultat** devin partea care contează. Asta numim, în acest kit, **Product Ownership**: nu rolul formal de Product Owner din Scrum, ci atitudinea de a fi proprietarul unui livrabil de la cap la coadă.

### 2.2 Ce rămâne la fel (și de ce nu e cazul de panică)

Ar fi nerealist să spunem că modelul „9-to-5” dispare. Contractele de muncă, normele de pontaj, contractele de outsourcing facturate pe oră, procesele de HR și de evaluare se schimbă lent. Multe companii vor continua să plătească pe oră sau pe lună, și e în regulă. Ce se schimbă mai repede este **conversația din interiorul echipei**: la retrospective, la evaluarea anuală, la interviu. Întrebările „ce ai livrat?”, „cum ai verificat?”, „ce risc ai redus?” apar mai des decât „câte ore ai lucrat?”.

Pentru tine, asta înseamnă un lucru practic: chiar dacă ești plătit pe oră, merită să-ți descrii munca în livrabile. Te ajută la evaluare, la interviu și în negocieri, indiferent de forma contractului.

::: warning ⚠️ Ce nu promitem
Nu promitem că, adoptând AI, vei câștiga mai mult sau că vei lucra mai puțin. Nu știm cum va arăta piața peste doi ani și nici nu are cineva un răspuns sigur. Promitem doar ce poate fi verificat: la finalul acestui modul vei ști exact ce task-uri din munca ta pot fi delegate, cu ce cost și cu ce risc.
:::

### 2.3 Ce este un livrabil (și ce nu este)

Un **livrabil** are patru proprietăți. Dacă una lipsește, ai o activitate, nu un livrabil:

1. **Are un proprietar** (o persoană care răspunde de el).
2. **Are o definiție de „gata”** (*Definition of Done*) scrisă înainte să începi.
3. **Poate fi verificat** de altcineva, fără să te întrebe pe tine.
4. **Produce o valoare** pe care o poți numi: un risc redus, un timp economisit, o decizie făcută posibilă.

| Activitate (ore) | Livrabil (rezultat verificabil) |
|---|---|
| „Am testat modulul de plăți toată ziua.” | „Raport de risc pentru release-ul 4.2: 3 defecte blocante, 2 riscuri acceptate de PO, suita de regresie pentru checkout verde în CI.” |
| „Am lucrat la automatizare.” | „12 teste Playwright noi pentru fluxul de retur, rulează în CI în sub 4 minute și blochează merge-ul la eșec.” |
| „Am scris user stories.” | „5 stories pentru onboarding, fiecare cu criterii de acceptanță testabile, validate în refinement cu QA și dev.” |
| „Am făcut code review.” | „Review la PR-ul #318: identificat un caz de race condition, propus test de regresie, PR aprobat după fix.” |

![Comparație între munca descrisă în ore pontate și munca descrisă în livrabile: proprietar, Definition of Done, verificabil, valoare](/images/sessions/agentic-product-engineering/session-1/02_ore_vs_livrabile.png)
<span class="image-caption">**Fig. 2** — Aceeași muncă descrisă în ore și în livrabile:</span>

- În stânga, munca e descrisă prin **timp**: e greu de verificat și greu de comparat.
- În dreapta, aceeași muncă e descrisă prin **cele patru proprietăți** ale unui livrabil: proprietar, Definition of Done, verificare, valoare.
- Agenții AI intră în partea de execuție (zona din mijloc). Proprietarul, DoD-ul și verificarea rămân la om.
- **Concluzia:** cu cât delegi mai mult execuția, cu atât trebuie să fii mai clar la capete: ce ceri și cum verifici.

### 2.4 Ce înseamnă concret pentru un QA, un dev și un PM

**Pentru un QA.** Partea care se automatizează cel mai repede este generarea primei variante: cazuri de test din cerințe, date de test, scenarii Gherkin, rezumate de loguri, primul draft al unui raport de bug. Partea care crește în valoare: analiza de risc (ce merită testat și ce nu), verificarea ieșirii agenților, designul testelor care prind problemele reale și decizia de release. Un QA care poate spune „am verificat 40 de cazuri generate, am eliminat 12 irelevante și am adăugat 5 de risc” are un argument mai bun decât „am scris 33 de cazuri”.

**Pentru un dev.** Agenții de cod scriu repede funcții, teste unitare, migrări simple și cod repetitiv. Ce rămâne greu: arhitectura, compromisurile, înțelegerea contextului de business, review-ul atent al codului generat (care arată corect și trece testele scrise pentru același comportament). Dev-ul devine tot mai mult cel care **specifică** și **validează**, nu doar cel care tastează.

**Pentru un PM.** Agenții pot produce rapid drafturi de stories, sinteze de feedback, analize de competitori, prototipuri. Riscul e să produci mult și să decizi prost. Valoarea PM-ului se mută spre **ipoteze clare**, **metrici de rezultat** și **decizii** pe care le poate argumenta. Un backlog de 200 de stories generate nu e un livrabil; o ipoteză validată cu o metrică este.

::: tip 💡 Analogia QualiAdept: „Șeful de șantier, nu cel cu lopata”
Pe un șantier modern, excavatorul sapă în o oră cât zece oameni într-o zi. Nimeni nu mai măsoară valoarea șefului de șantier în câte lopeți a ridicat. O măsoară în fundația turnată la cotă, verificată, la timp. Agenții AI sunt excavatorul. Tu rămâi cel care știe unde se sapă, cât de adânc și cum verifici că fundația e bună. Dacă excavatorul sapă în locul greșit, răspunderea e tot a ta.
:::

::: info 🧪 Exercițiu de reflexie
Ia ultimele trei activități din pontajul tău (sau din daily-ul de ieri) și rescrie-le ca livrabile, cu cele patru proprietăți. Unde nu poți completa „cum se verifică”, ai găsit un loc în care munca ta e invizibilă pentru alții. Vom folosi aceeași tehnică în secțiunea 2 a exercițiului ex-01.
:::

## Capitolul 3: Ce este un token și de ce contează 🔤

::: info 🧠 Perspectivă
Ca să vorbești despre costul AI-ului, ai nevoie de unitatea de măsură. Modelele de limbaj nu citesc cuvinte și nu numără caractere: procesează **tokeni**. Abonamentele își măsoară limitele în ceva apropiat de tokeni, API-urile facturează în tokeni, iar fereastra de context a unui model se măsoară tot în tokeni. Cine înțelege tokenii înțelege și factura.
:::

### 3.1 Definiția, pe scurt

Un **token** este o bucată de text cu care lucrează modelul: poate fi un cuvânt întreg, o parte de cuvânt, un semn de punctuație sau chiar un spațiu urmat de un cuvânt. Textul tău este împărțit în tokeni de un **tokenizer**, iar fiecare familie de modele are tokenizer-ul ei. Documentația OpenAI precizează explicit că numărul de tokeni nu este același cu numărul de cuvinte și că același text poate da un număr diferit de tokeni în funcție de model, de codificare și de limbă.

Pentru textul **în engleză**, OpenAI dă câteva estimări rapide (la data scrierii):

- 1 token ≈ 4 caractere;
- 1 token ≈ ¾ dintr-un cuvânt;
- 100 de tokeni ≈ 75 de cuvinte.

Sunt aproximări, nu reguli. OpenAI însuși subliniază că alte limbi au alte raporturi între caractere, cuvinte și tokeni.

### 3.2 Româna vs. engleza: formulat prudent

Tokenizer-ele populare au fost construite în principal pe text în engleză, așa că un text în altă limbă se împarte, de obicei, în **mai mulți** tokeni pentru același conținut. Pentru română nu am găsit, la data scrierii, o măsurătoare oficială publicată de furnizori. Avem însă un reper apropiat: un studiu publicat pe arXiv în septembrie 2026 a măsurat șapte tokenizer-e de modele folosite larg în 2026 și a găsit că **franceza**, o limbă romanică la fel ca româna, are nevoie de **31% până la 58% mai mulți tokeni** decât engleza pentru același conținut.

Ce putem spune cu prudență:

- e foarte probabil ca un prompt în română să consume **mai mulți tokeni** decât traducerea lui în engleză;
- diferența exactă **depinde de model** și de tipul textului (diacriticele, termenii tehnici, codul și JSON-ul se tokenizează diferit);
- singura cifră corectă pentru contul tău e cea **măsurată** cu tokenizer-ul modelului pe care îl folosești.

Practic: nu e nevoie să scrii totul în engleză. Pentru conversații scurte, diferența e de cenți sau mai puțin. Pentru instrucțiuni lungi, refolosite de sute de ori (fișiere de reguli pentru agenți, system prompts, șabloane), merită să măsori ambele variante și să alegi informat.

::: tip 💡 Cum măsori, nu ghicești
OpenAI oferă un Tokenizer online și biblioteca `tiktoken`, plus un endpoint de numărare a tokenilor de input pentru Responses API, care, conform documentației, nu se facturează. Anthropic oferă endpoint-ul `count_tokens`, care numără tokenii unui mesaj (cu system prompt, unelte, imagini) înainte să îl trimiți. Pune același text în română și în engleză, notează ambele cifre și calculează diferența procentuală. Vei folosi cifra ta în calculator. Faci exact această măsurătoare, pas cu pas, în **Lab 1.1** (Capitolul 8).
:::

```bash
# Anthropic: numără tokenii unui mesaj înainte să-l trimiți (necesită cheie API)
curl https://api.anthropic.com/v1/messages/count_tokens \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "content-type: application/json" \
  -H "anthropic-version: 2026-10-21" \
  -d '{
    "model": "claude-sonnet-5-5",
    "messages": [{"role": "user", "content": "Generează cazuri de test pentru formularul de login."}]
  }'
# Răspuns de forma: { "input_tokens": <număr> }
```

::: warning 🕵️ Ochiul de Tester: tokenizer nou, numărătoare nouă
Documentația Anthropic notează că modelele Claude începând cu generația 4.7 folosesc un tokenizer mai nou, care produce **aproximativ 30% mai mulți tokeni** pentru același text decât modelele anterioare (diferența exactă depinde de conținut). Concluzia pentru tine: dacă schimbi modelul, **renumeri** tokenii. Nu refolosi o estimare făcută pe alt model, nici măcar din aceeași familie.
:::

### 3.3 Patru tipuri de tokeni pe factură

Când citești o pagină de prețuri, vei întâlni cel puțin patru categorii. Merită să le știi din prima zi:

| Tip | Ce este | De ce contează |
|---|---|---|
| **Input** (*prompt tokens*) | Tot ce trimiți modelului: instrucțiunile, fișierele, istoricul conversației, descrierea uneltelor. | La agenți, inputul crește la fiecare pas, pentru că istoricul este retrimis. |
| **Output** (*completion tokens*) | Ce generează modelul. | De obicei e de **câteva ori mai scump** decât inputul (la modelele Claude actuale, de 5 ori). |
| **Cached input** | Input refolosit prin *prompt caching* (același început de prompt, trimis din nou într-un interval scurt). | Poate fi mult mai ieftin decât inputul normal; regulile (durata, costul scrierii în cache) diferă de la furnizor la furnizor. |
| **Reasoning** (tokeni de raționament) | Tokenii pe care un model de raționament îi folosește intern înainte de răspunsul vizibil. | Nu îi vezi ca text, dar, conform documentației OpenAI, se **facturează ca output**. Un răspuns scurt poate costa mult. |

### 3.4 Fereastra de context și efectul istoricului

**Fereastra de context** este numărul maxim de tokeni cu care modelul poate lucra într-o singură cerere: instrucțiuni, istoric, fișiere și răspuns la un loc. Câteva repere verificate la 21 decembrie 2026:

- Pagina de prețuri ChatGPT afișează, pentru modelele de raționament, o fereastră totală de **256K** tokeni pe Go și Plus și **400K** pe Pro; pentru modelul „Instant”, între **27K** (Free) și **128K** (Pro). Pagina precizează că spațiul disponibil pentru inputul tău e mai mic decât fereastra totală, pentru că o parte e ocupată de instrucțiuni de sistem, memorie și raționament.
- În API-ul OpenAI, cererile cu peste **272.000** de tokeni de input trec la tarifele „Long”, mai mari.
- În API-ul Anthropic, Haiku 5.5 are un tarif pentru prompturi de până la **100K** tokeni și alt tarif, de 5 ori mai mare, peste acest prag.
- Ollama, unealta populară pentru modele locale, folosește implicit o fereastră de context de **4.096** tokeni, pe care o poți mări prin configurare.

Cel mai important lucru de reținut e însă **efectul istoricului**. Într-o conversație sau într-o sesiune agentică, la fiecare mesaj nou modelul primește din nou **tot** ce s-a spus până atunci (sau o mare parte din el). Asta înseamnă că al zecelea mesaj dintr-o sesiune costă mult mai mult decât primul, chiar dacă tu ai scris o singură propoziție.

![Creșterea tokenilor de input într-o sesiune de 12 pași, comparată cu două sesiuni scurte de câte 6 pași cu un rezumat între ele](/images/sessions/agentic-product-engineering/session-1/03_crestere_context_sesiune.png)
<span class="image-caption">**Fig. 3** — Cum crește inputul într-o sesiune lungă (exemplu calculat):</span>

- Scenariul: un context de bază de **8.000** de tokeni (instrucțiuni și fișiere), iar la fiecare pas scrii aproximativ **400** de tokeni și modelul răspunde cu aproximativ **800**.
- În sesiunea lungă (bare albastre), inputul pornește de la **8.400** de tokeni la primul pas și ajunge la **21.600** la pasul 12, adică de peste 2,5 ori mai mult pentru aceeași propoziție scrisă de tine. Total pe sesiune: **180.000** de tokeni de input.
- În varianta cu două sesiuni scurte (bare verzi), după pasul 6 ceri un rezumat de aproximativ 1.000 de tokeni și pornești o sesiune nouă de la el. Total: **142.800** de tokeni de input, cu aproximativ **21%** mai puțin, pentru aceeași muncă.
- **Concluzia:** sesiunile scurte nu sunt doar mai ieftine. Un context mai curat înseamnă, de obicei, și răspunsuri mai precise. Revenim la asta în Capitolul 6.

## Capitolul 4: Economia reală: trei moduri de a plăti pentru AI 💶

::: info 🧠 Perspectivă
Există trei moduri principale prin care ajungi la un model AI: un **abonament** lunar (ChatGPT, Claude, Gemini, Cursor și altele), un **API** plătit per token (de obicei prin contul companiei) și un **model local** rulat pe hardware propriu. Nu există o variantă „cea mai bună”. Există varianta potrivită pentru un anumit volum, un anumit tip de date și un anumit buget. Capitolul acesta îți dă cifrele și formula ca să decizi singur.
:::

### 4.1 Abonamentele consumer: preț fix, limite elastice

Abonamentele sunt cel mai simplu mod de a începe: plătești o sumă fixă pe lună și primești acces la aplicație, de obicei și la unelte de cod (Claude Code, Codex, Antigravity, Cursor). Planurile de mai jos au fost verificate pe paginile oficiale la **21 decembrie 2026**. Unele pagini afișează prețuri în euro pentru vizitatorii din UE, altele în dolari; am păstrat moneda afișată. Prețurile pot să nu includă TVA.

| Furnizor | Plan | Preț afișat (21.12.2026) | Ce reține un utilizator tehnic |
|---|---|---|---|
| **OpenAI (ChatGPT)** | Free / Go / Plus / Pro | Free €0 · Go €8/lună · Plus €23/lună · Pro de la €103/lună | Go poate include reclame. Plus aduce modelele de raționament și acces extins la Codex. Pro are trei niveluri de utilizare și include credite API lunare (conform paginii, între €103 și €510, cu condiții de eligibilitate). |
| **Anthropic (Claude)** | Free / Pro / Max / Ultra | Pro $20/lună (sau $200/an) · Max $100/lună · Ultra $200/lună | Limitele se resetează pe o fereastră de 5 ore, iar planurile plătite au și limite săptămânale. Claude Code e inclus în toate planurile plătite și consumă din **același** bazin de utilizare ca și chatul. |
| **Anthropic (Claude)** | Team / Enterprise | Team Standard $25/loc/lună (lunar) · Enterprise $20/loc/lună + utilizare la tarife API, minim 20 de locuri | Pentru echipe: administrare centralizată, SSO, iar pagina precizează că implicit conținutul nu e folosit pentru antrenare. |
| **Google (Gemini)** | AI Plus / AI Pro / AI Ultra | Plus €4,99/lună · Pro €21,99/lună · Ultra de la €99,99/lună (€219,99 pentru nivelul cu limite de 20 de ori mai mari decât Pro) | Limitele din aplicația Gemini se reîmprospătează la 5 ore, până la o limită săptămânală. Pro și Ultra includ limite extinse în Google Antigravity și AI Studio. |
| **Cursor** | Free / Plus / Premium / Super / Ultra | $0 · $8 · $30 · $100 · $200 pe lună | Oferta s-a schimbat în toamna lui 2026; pagina oficială afișa la data verificării aceste cinci niveluri. Verifică ce modele și ce volum include fiecare înainte să alegi. |

Trei lucruri pe care paginile de prețuri le spun explicit și pe care merită să le știi:

1. **Limitele nu sunt un număr fix de mesaje.** Anthropic precizează că nu există un număr fix de mesaje și că limita depinde de lungimea conversațiilor, de modelul ales și de funcțiile folosite. Google spune același lucru despre limitele bazate pe calcul din aplicația Gemini. O sesiune lungă, cu fișiere mari și un model puternic, consumă limita mult mai repede.
2. **Chatul și unealta de cod pot împărți același bazin.** La Claude, munca din terminal (Claude Code) și conversațiile din aplicație consumă din aceeași limită. Dacă rulezi un agent de cod toată dimineața, te poți trezi că nu mai ai limită pentru chat după-amiază.
3. **Când atingi limita, ai trei opțiuni:** aștepți resetarea, treci la un plan superior sau, unde e disponibil, plătești utilizarea suplimentară la tarife API.

::: warning ⚠️ Abonamentul personal și datele companiei
Faptul că un abonament e ieftin nu înseamnă că ai voie să pui în el codul sau datele clientului. Multe planuri individuale au alte reguli de folosire a datelor decât planurile de echipă și enterprise; de exemplu, pagina ChatGPT menționează la secțiunea de confidențialitate a planurilor individuale că conținutul poate fi folosit pentru antrenarea modelelor (cu setări pe care le poți modifica). Înainte să folosești un cont personal pe un proiect real, verifică politica companiei. Detaliile, inclusiv GDPR și EU AI Act, sunt în **Modulul 2**.
:::

### 4.2 API-ul: plătești exact ce consumi

Prin API plătești **per token**, separat pentru input și output, fără abonament. E modul în care companiile integrează AI-ul în produse, pipeline-uri CI sau agenți interni. Avantajul: costul e transparent și proporțional cu utilizarea. Dezavantajul: fără limite configurate, un agent scăpat de sub control poate genera o factură neplăcută.

Tarifele standard de mai jos sunt în **USD per 1 milion de tokeni** (MTok), verificate pe paginile oficiale la **21 decembrie 2026**:

| Furnizor | Model | Input / MTok | Output / MTok | Observații |
|---|---|---|---|---|
| Anthropic | Haiku 5.5 | $0,10 | $0,50 | Pentru prompturi ≤ 100K tokeni; peste prag: $0,50 / $2,50 |
| Anthropic | Sonnet 5.5 | $2 | $10 | Model general pentru cod și agenți |
| Anthropic | Opus 5.5 | $4 | $20 | Prezentat ca model de zi cu zi pentru coding agentic |
| Anthropic | Fable 5.2 | $8 | $40 | Modelul de top, pentru agenți de lungă durată |
| OpenAI | gpt-6-luna | $0,10 | $0,50 | Tarif „Short” (≤ 272K tokeni input) |
| OpenAI | gpt-6.1-terra | $1 | $5 | Tarif „Short” |
| OpenAI | gpt-6.2-sol | $2 | $10 | Tarif „Short” |
| OpenAI | gpt-6.3-astra | $8 | $40 | Flagship, tarif „Short” |

Ambii furnizori oferă reduceri importante pentru anumite moduri de lucru, la data scrierii:

- **Batch** (procesare asincronă, rezultatele vin mai târziu): Anthropic anunță o reducere de **50%**; în tabelul Batch al OpenAI, tarifele sunt la jumătate față de Standard.
- **Prompt caching** (refolosirea aceluiași început de prompt): de exemplu, la Sonnet 5.5, Anthropic afișează **$0,10/MTok** pentru citirea din cache, față de $2 pentru inputul normal, iar scrierea în cache are tariful ei. La OpenAI, inputul din cache pentru gpt-6.2-sol este tot **$0,10/MTok**.

Pentru **Gemini API**, Google publică tarifele pe `ai.google.dev`, cu un nivel gratuit (cu limite și cu condiția ca datele să poată fi folosite pentru îmbunătățirea produselor) și un nivel plătit. La data scrierii, pagina includea și tarife cu dată de schimbare (unele se modifică de la 1 ianuarie 2027), așa că nu le-am inclus în exemplul de mai jos. Folosește calculatorul cu cifrele din ziua în care faci calculul.

### 4.3 Formula costului per task

Formula este aceeași la orice furnizor:

```text
cost per apel  = (tokeni_input  × preț_input  / 1.000.000)
               + (tokeni_output × preț_output / 1.000.000)

cost per task  = suma costurilor tuturor apelurilor din task
                 (la agenți: fiecare pas e un apel, iar inputul crește cu istoricul)

cost lunar     = cost per task × de câte ori rulezi task-ul pe lună
```

Două reguli practice:

- **Tokenii de raționament intră la output.** Dacă modelul „gândește” 3.000 de tokeni înainte să-ți dea un răspuns de 2.500, plătești 5.500 de tokeni de output.
- **Iterațiile se adună.** Dacă un task cere în medie 3 runde de corecții, costul real e de cel puțin 3 ori costul unui apel, și de obicei mai mult, pentru că istoricul crește.

![Fluxul de calcul al costului per task: estimezi tokenii de input și output, înmulțești cu prețurile per milion, adaugi iterațiile și rulările lunare](/images/sessions/agentic-product-engineering/session-1/04_formula_cost_task.png)
<span class="image-caption">**Fig. 4** — Anatomia costului per task:</span>

- **Pasul 1:** estimezi tokenii de **input** (instrucțiuni + fișiere + istoric) și de **output** (răspuns vizibil + raționament).
- **Pasul 2:** înmulțești fiecare cu prețul lui per milion de tokeni și aduni.
- **Pasul 3:** înmulțești cu numărul de **iterații** (apeluri) din task și cu numărul de **rulări pe lună**.
- **Pasul 4:** compari rezultatul cu alternativa: timpul tău, abonamentul, un model mai mic.
- **Concluzia:** cele mai mari diferențe de cost nu vin din alegerea furnizorului, ci din **nivelul modelului** și din **mărimea contextului**.

### 4.4 Exemplu lucrat: cazuri de test dintr-un user story

Să luăm un task tipic de QA: pornind de la un user story cu criteriile lui de acceptanță, agentul generează o listă de cazuri de test în format tabelar.

- **Input:** story-ul (aproximativ 800 de tokeni), criteriile de acceptanță (aproximativ 1.200), instrucțiunile tale de format și regulile echipei (aproximativ 2.000), plus un exemplu de caz de test bine scris (aproximativ 2.000). Total: **~6.000 de tokeni de input**.
- **Output:** un tabel cu 20–25 de cazuri de test: **~2.500 de tokeni de output**.

Aplicăm formula pe tarifele din 4.2:

| Model | Calcul | Cost per apel |
|---|---|---|
| Haiku 5.5 / gpt-6-luna ($0,10 / $0,50) | 6.000 × 0,10 / 1M + 2.500 × 0,50 / 1M = 0,0006 + 0,00125 | **$0,00185** |
| gpt-6.1-terra ($1 / $5) | 0,006 + 0,0125 | **$0,0185** |
| Sonnet 5.5 / gpt-6.2-sol ($2 / $10) | 0,012 + 0,025 | **$0,037** |
| Opus 5.5 ($4 / $20) | 0,024 + 0,050 | **$0,074** |
| Fable 5.2 / gpt-6.3-astra ($8 / $40) | 0,048 + 0,100 | **$0,148** |

Câteva observații pe care le poți face doar cu cifrele în față:

- Diferența dintre cel mai ieftin și cel mai scump nivel este de **80 de ori** pentru același task. Pentru 200 de rulări pe lună, asta înseamnă aproximativ **$0,37** față de aproximativ **$29,60**.
- Dacă folosești un model de raționament care consumă încă **3.000** de tokeni de gândire, costul pe Sonnet 5.5 crește de la $0,037 la **$0,067** (6.000 × 2 / 1M + 5.500 × 10 / 1M), aproape dublu, deși răspunsul vizibil e același.
- Dacă nu ai nevoie de rezultat imediat (de exemplu, generezi peste noapte cazurile pentru 200 de stories din backlog), **Batch** reduce costul pe Sonnet 5.5 de la aproximativ $7,40 la aproximativ **$3,70**.
- Dacă trimiți un document mare către Haiku 5.5 (de exemplu, 150.000 de tokeni de input și 2.000 de output), treci de pragul de 100K și plătești tariful mai mare: 150.000 × 0,50 / 1M + 2.000 × 2,50 / 1M = **$0,08**. Pragurile contează.

::: tip 💡 Comparația cu abonamentul
Un abonament de $20 pe lună ar acoperi, la tarife API, aproximativ **540** de rulări ale acestui task pe Sonnet 5.5 ($20 / $0,037). Comparația e doar orientativă: abonamentele nu au un număr fix de mesaje, iar limita depinde de cât de lungi sunt sesiunile. Dar îți dă un ordin de mărime: pentru un singur om care lucrează interactiv, abonamentul e de obicei suficient; pentru un pipeline care rulează automat de sute sau mii de ori, API-ul cu un model ales atent e de obicei mai previzibil.
:::

### 4.5 Modele locale și open-weights: când au sens

Un model **open-weights** este un model ale cărui ponderi (fișierele cu parametrii) pot fi descărcate și rulate pe hardware propriu, cu unelte precum Ollama. Nu plătești per token, dar plătești altfel: hardware, curent, timp de configurare și, de obicei, o calitate mai mică decât a modelelor de top din cloud.

**Când are sens:**

- datele **nu au voie să iasă** din rețeaua companiei sau de pe laptop (politică internă, contract cu clientul);
- task-ul e **simplu și repetitiv** (clasificare, extragere de câmpuri, reformatare, rezumate scurte) și rulează de foarte multe ori;
- vrei să **experimentezi offline** sau să înveți cum funcționează un model fără să plătești per apel.

**Cât hardware îți trebuie.** O regulă de calcul utilă pentru memorie: un model cu **N miliarde de parametri** cuantizat pe **b biți** are nevoie de aproximativ **N × b / 8 GB** doar pentru ponderi, plus memorie pentru context. De exemplu, un model de 70 de miliarde de parametri pe 4 biți are nevoie de aproximativ 35 GB pentru ponderi; în documentația Ollama, exemplul de model `llama3:70b` încărcat ocupă **42 GB**. Un model de 8 miliarde pe 4 biți are nevoie de aproximativ 4 GB pentru ponderi și rulează pe multe laptopuri moderne. Ollama îți arată cu `ollama ps` dacă modelul a încăput în placa video (GPU) sau a trecut parțial pe procesor (CPU), caz în care devine mult mai lent.

**Cât costă.** Nu îți dăm un preț de hardware, pentru că depinde de ce ai deja și de piață în ziua cumpărării. Calculul corect pentru tine:

```text
cost lunar local ≈ (preț hardware / luni de folosire)
                 + (putere în kW × ore de rulare pe lună × tariful tău la curent, lei/kWh)
                 + (orele tale de configurare și întreținere × costul orei tale)
```

**Limitările pe care trebuie să le știi:**

- modelele care încap pe un laptop sunt, de obicei, **mai slabe** la raționament complex și la cod decât modelele de top din cloud;
- fereastra de context implicită poate fi mică (Ollama pornește implicit cu **4.096** tokeni) și mărirea ei cere mai multă memorie;
- tu răspunzi de actualizări, de securitatea mașinii și de licența modelului (licențele open-weights diferă și unele au restricții de folosire comercială; citește-le).

### 4.6 Rezumatul celor trei moduri

| Criteriu | Abonament consumer | API per token | Model local |
|---|---|---|---|
| Cost | Fix pe lună | Proporțional cu utilizarea | Hardware + curent + timpul tău |
| Previzibilitate | Mare la cost, mică la limite | Mare dacă setezi limite de buget | Mare la cost, variabilă la performanță |
| Calitate maximă disponibilă | Mare | Mare (alegi orice model) | Medie, depinde de hardware |
| Date | Depinde de plan și de setări (vezi M2) | Reguli contractuale ale contului | Rămân la tine |
| Potrivit pentru | Lucru interactiv, o persoană | Pipeline-uri, agenți, volum mare | Date sensibile, task-uri simple, volum mare |

## Capitolul 5: Modelul potrivit pe task 🎯

::: info 🧠 Perspectivă
În testare nu rulezi suita completă end-to-end la fiecare commit; ai teste unitare rapide, teste de integrare și câteva teste end-to-end scumpe, fiecare la locul lui. Cu modelele AI e la fel. Cel mai puternic model nu e cel mai bun pentru orice; e cel mai bun pentru task-urile care chiar au nevoie de el.
:::

### 5.1 Trei niveluri de model

Ca să nu depindem de nume care se schimbă la câteva luni, în kit vorbim despre **niveluri**:

- **Nivelul 1: rapid și ieftin.** Exemple la data scrierii: Haiku 5.5, gpt-6-luna. Bun pentru task-uri clare, cu format fix: reformatare, extragere, clasificare, rezumate scurte, traduceri simple.
- **Nivelul 2: general.** Exemple: Sonnet 5.5, gpt-6.2-sol, gpt-6.1-terra. Bun pentru majoritatea muncii zilnice: cazuri de test, cod obișnuit, review-uri, documentație, analiză de loguri.
- **Nivelul 3: frontier.** Exemple: Opus 5.5, Fable 5.2, gpt-6.3-astra. Pentru raționament complex, arhitectură, bug-uri greu de reprodus, sarcini agentice lungi, decizii cu risc mare.

### 5.2 Tabelul de decizie

| Task | Nivel recomandat | De ce |
|---|---|---|
| Redenumirea a 300 de teste după o convenție (`snake_case`) | **1** | Regulă clară, format fix, verificabil automat. Un model mai mare nu aduce nimic. |
| Extragerea câmpurilor dintr-un log sau dintr-un email de bug | **1** | Structură predictibilă; rulezi de multe ori, costul per apel contează. |
| Rezumatul unui thread lung din Slack/Teams pentru daily | **1–2** | Nivelul 1 e de obicei suficient; treci la 2 dacă thread-ul are decizii tehnice subtile. |
| Cazuri de test dintr-un user story cu criterii de acceptanță | **2** | Cere înțelegerea domeniului și a cazurilor limită, dar nu raționament foarte lung. |
| Scrierea unui test Playwright pe baza unui flux descris | **2** | Cod obișnuit, cu tipare cunoscute; verificabil prin rulare. |
| Code review pe un PR mediu | **2** | Echilibru bun între calitate și cost; escaladezi la 3 doar pentru zone critice. |
| Analiza cauzei unui bug intermitent (race condition, flaky test) | **3** | Raționament pe mai mulți pași, ipoteze multiple, context mare. |
| Propunerea de arhitectură pentru un modul nou sau o migrare | **3** | Decizii cu impact lung; costul unei greșeli e mult mai mare decât costul tokenilor. |
| Un agent care lucrează autonom o oră pe un task complex | **3**, cu buget | Calitatea fiecărui pas contează; setezi o limită de cost înainte să pornești. |

![Matricea task → model: pe orizontală complexitatea task-ului, pe verticală volumul de rulări; fiecare zonă are nivelul de model recomandat](/images/sessions/agentic-product-engineering/session-1/05_matrice_task_model.png)
<span class="image-caption">**Fig. 5** — Matricea task → nivel de model:</span>

- Pe axa orizontală: **complexitatea** task-ului (de la format fix la raționament deschis).
- Pe axa verticală: **volumul** (de câte ori rulezi task-ul pe lună).
- Colțul din stânga sus (simplu, volum mare) este teritoriul **nivelului 1** și, uneori, al unui **model local**.
- Colțul din dreapta jos (complex, rar) este locul **nivelului 3**: plătești mult per apel, dar rar.
- Colțul din dreapta sus (complex și frecvent) e cel mai scump. Acolo merită să **spargi task-ul**: partea simplă la nivelul 1–2, doar decizia grea la nivelul 3.
- **Concluzia:** alegerea modelului e o decizie de inginerie, nu de gust. O iei din complexitate, volum și costul unei greșeli.

### 5.3 Trei reguli de rutare

1. **Începe de jos.** Încearcă task-ul pe nivelul cel mai mic care pare plauzibil. Urci un nivel doar dacă rezultatul nu trece verificarea ta.
2. **Escaladează cu motiv.** Notează de ce ai urcat („nivelul 2 ratează cazurile de concurență”). Motivul devine regulă pentru data viitoare.
3. **Costul greșelii bate costul tokenilor.** Pentru o decizie de arhitectură, diferența dintre $0,04 și $0,15 e irelevantă. Pentru o reformatare rulată de 10.000 de ori, e totul.

::: warning 🕵️ Ochiul de Tester: verificarea nu se deleagă
Indiferent de nivelul modelului, ieșirea trebuie verificată de cineva care înțelege domeniul. Un model mai puternic greșește mai rar, dar greșelile lui sunt adesea mai convingătoare. În **Modulul 4** construim guardrails automate (clasificarea riscului unui PR, review adversarial). Până atunci, regula e simplă: dacă nu poți spune cum verifici rezultatul, nu delega task-ul.
:::

## Capitolul 6: Cum eviți risipa de tokeni ♻️

::: info 🧠 Perspectivă
Cele mai multe facturi mari și cele mai multe limite atinse prea devreme nu vin din task-uri grele, ci din obiceiuri: aceeași conversație ținută deschisă o săptămână, tot repository-ul lipit „just in case”, același prompt rescris de la zero în fiecare zi. Vestea bună: obiceiurile se schimbă mai ușor decât bugetele.
:::

### 6.1 Context curat

Modelul folosește tot ce îi dai, inclusiv ce nu e relevant. Un context încărcat cu fișiere inutile costă mai mult **și** poate scădea calitatea răspunsului, pentru că informația importantă se pierde printre altele.

- Dă-i modelului **doar fișierele relevante** pentru task, nu tot proiectul.
- Pentru loguri, trimite **fragmentul** din jurul erorii, nu fișierul de 50 MB.
- Cere **diff-uri** sau doar funcția modificată, nu tot fișierul rescris.
- Scoate din instrucțiuni ce nu mai e valabil. Un fișier de reguli pentru agent crește în timp; revizuiește-l periodic.

### 6.2 Sesiuni scurte

Așa cum ai văzut în Fig. 3, fiecare pas dintr-o sesiune lungă plătește tot istoricul. Regula practică: **un task, o sesiune**. Când sesiunea devine lungă sau schimbi subiectul:

1. cere un **rezumat** al deciziilor și al stării curente (câteva sute de tokeni);
2. deschide o **sesiune nouă**;
3. pornește din rezumat, nu din tot istoricul.

Multe unelte agentice au comenzi dedicate pentru asta (golirea contextului, compactarea conversației). Le folosești detaliat în M2 și M3; acum e suficient să știi că există și de ce.

### 6.3 Prompturi refolosibile

Un prompt bun, salvat ca fișier, are trei avantaje: nu îl rescrii, îl poți îmbunătăți în timp și poate fi folosit de colegi. În plus, dacă începutul promptului e mereu același, poți beneficia de **prompt caching** acolo unde furnizorul îl oferă. Un șablon minimal pentru task-uri repetitive:

```markdown
# Prompt: cazuri de test din user story (v1.2)

## Rol
Ești un inginer QA senior. Scrii cazuri de test clare, verificabile, fără dubluri.

## Input
- User story: {{STORY}}
- Criterii de acceptanță: {{AC}}

## Reguli
- Un caz de test acoperă un singur comportament.
- Include cel puțin 2 cazuri negative și 1 caz limită pentru fiecare criteriu.
- Nu inventa câmpuri sau reguli care nu apar în story; dacă lipsește o informație, scrie-o la „Întrebări”.

## Format de ieșire
Tabel Markdown: ID | Titlu | Precondiții | Pași | Rezultat așteptat | Tip (pozitiv/negativ/limită)
La final: secțiunea „Întrebări pentru PO” (maximum 5).
```

Observă ce face acest șablon pentru costul tău: partea fixă (rolul, regulile, formatul) e aceeași la fiecare rulare, iar partea variabilă (story-ul) e la final. Secțiunea „Întrebări” reduce numărul de iterații, pentru că modelul nu ghicește ce nu știe.

### 6.4 Lista de verificare anti-risipă

| Obicei | Risipă tipică | Ce faci în schimb |
|---|---|---|
| Aceeași conversație zile întregi | Istoricul retrimis la fiecare mesaj | Un task, o sesiune; rezumat la schimbarea subiectului |
| „Îi dau tot proiectul, să aibă context” | Zeci de mii de tokeni irelevanți | Doar fișierele necesare; o hartă scurtă a proiectului |
| „Rescrie tot fișierul” | Output plătit pentru cod neschimbat | Cere diff sau doar funcția modificată |
| Model frontier pentru orice | Cost de 10–80 de ori mai mare decât e nevoie | Tabelul de decizie din Capitolul 5 |
| Prompt nou de fiecare dată | Rezultate inconsecvente, iterații în plus | Șabloane versionate, salvate ca fișiere |
| Rulări urgente pentru task-uri care pot aștepta | Tarif standard în loc de tarif redus | Batch pentru volume mari care nu sunt urgente |
| Fără limită de buget pe API | Facturi-surpriză de la un agent blocat în buclă | Limite de cheltuieli și alerte în consola furnizorului |

::: tip 💡 Analogia QualiAdept: „Briefingul de dimineață, nu ședința de o zi”
O echipă bună nu ține o ședință care durează toată ziua, în care toată lumea repetă tot ce s-a spus de dimineață. Face un briefing scurt, cu un rezumat clar, iar fiecare pleacă la treaba lui. Când apare ceva nou, face alt briefing scurt. Sesiunile cu un agent funcționează la fel: rezumat, task, rezultat, sesiune nouă.
:::

## Capitolul 7: Artefactele modulului 📦

Toate artefactele de mai jos sunt fișiere Markdown simple, pe care le poți deschide în orice editor, versiona în Git și adapta echipei tale. Le găsești integral și aici, în secțiunile care se deschid la click.

- [Descarcă `career-audit-template.md`](/downloads/agentic-product-engineering/session-1/career-audit-template.md): autoevaluarea pe cele 4 stagii, inventarul de activități și planul pe 30 de zile.
- [Descarcă `model-cost-calculator.md`](/downloads/agentic-product-engineering/session-1/model-cost-calculator.md): tabelul de decizie, formula de cost, tarifele de referință cu data și exemplul completat.
- [Descarcă `model-cost-calculator.csv`](/downloads/agentic-product-engineering/session-1/model-cost-calculator.csv): același exemplu în format tabelar, pentru Excel sau Google Sheets.
- [Descarcă `ex-01-audit-template.md`](/downloads/agentic-product-engineering/session-1/ex-01-audit-template.md): șablonul de răspuns pentru exercițiul modulului.

::: details career-audit-template.md (conținut integral)
```markdown
# Career Audit — Agentic Product Engineering Kit (Ediția 2027) · M1

Data: AAAA-LL-ZZ
Rol: (QA / Dev / PM / altul)
Seniorie: (junior / mid / senior / lead)

## 1. Autoevaluare: cele 4 stagii ale adopției AI
Punctează fiecare afirmație cu 0 (deloc), 1 (rareori), 2 (de cele mai multe ori), 3 (constant).

| # | Afirmație | Punctaj |
|---|---|---|
| 1 | Folosesc un asistent AI cel puțin o dată pe zi pentru o sarcină de muncă. | |
| 2 | Știu ce plan am și ce limite de utilizare are. | |
| 3 | Am cel puțin 3 prompturi/instrucțiuni salvate pe care le refolosesc. | |
| 4 | Pentru cel puțin un task am comparat timpul cu AI vs. fără AI. | |
| 5 | Verific sistematic ieșirea AI înainte să o folosesc. | |
| 6 | Știu ce date NU am voie să pun într-un asistent AI la muncă. | |
| 7 | Aleg modelul în funcție de task. | |
| 8 | Am estimat măcar o dată costul în tokeni/bani al unui task. | |
| 9 | Am un flux AI folosit și de altcineva din echipă. | |
| 10 | Am cel puțin un agent/automatizare care nu cere prompt de la zero. | |

Total: __ / 30
Stagiu: 0–7 Fear · 8–15 Curiosity · 16–23 Experimentation · 24–30 Systematization
Regulă: dacă afirmația 5 sau 6 are 0–1 puncte, coboară un stagiu.

## 2. Din ore în livrabile
Rescrie 3 activități recente ca livrabile.

| Activitate (cum o pontezi) | Livrabil | Proprietar | Definition of Done | Cum se verifică | Valoare |
|---|---|---|---|---|---|
| | | | | | |
| | | | | | |
| | | | | | |

## 3. Inventarul săptămânii
| Activitate | Frecvență / săpt. | Minute / ocurență | Total min / săpt. | Tip (repetitiv / judecată / creativ) |
|---|---|---|---|---|
| | | | | |

## 4. Competențe care cresc în valoare
Bifează unde ești puternic și unde vrei să crești:
- [ ] Analiză de risc (ce merită verificat)
- [ ] Specificare clară (DoD, criterii de acceptanță)
- [ ] Verificarea ieșirii AI (teste, review, surse)
- [ ] Alegerea modelului și estimarea costului
- [ ] Comunicarea rezultatelor în livrabile

## 5. Plan pe 30 de zile
- Săptămâna 1: (un task delegat, măsurat)
- Săptămâna 2: (prompt salvat ca fișier, versionat)
- Săptămâna 3: (cost calculat și comparat cu abonamentul)
- Săptămâna 4: (refaci autoevaluarea; scor nou: __ / 30)
```
:::

::: details model-cost-calculator.md (conținut integral)
```markdown
# Model Cost Calculator — Agentic Product Engineering Kit (Ediția 2027) · M1

Tarife verificate la: 2026-12-21. Verifică paginile oficiale înainte de orice decizie:
- Anthropic: https://claude.com/pricing
- OpenAI: https://developers.openai.com/api/docs/pricing
- Google Gemini API: https://ai.google.dev/gemini-api/docs/pricing

## 1. Formula
cost_apel  = tokeni_in × pret_in / 1_000_000 + tokeni_out × pret_out / 1_000_000
cost_task  = Σ cost_apel (toate apelurile/iterațiile task-ului)
cost_lunar = cost_task × rulari_pe_luna
Note:
- Tokenii de raționament se facturează ca output.
- La agenți, inputul crește la fiecare pas (istoricul e retrimis).
- Batch: reducere de 50% (Anthropic, OpenAI) pentru task-uri care pot aștepta.
- Atenție la praguri: Haiku 5.5 > 100K tokeni input; OpenAI „Long” > 272K tokeni input.

## 2. Tarife de referință (USD / 1M tokeni, standard, 2026-12-21)
| Nivel | Model | Input | Output |
|---|---|---|---|
| 1 | Anthropic Haiku 5.5 (≤100K) | 0.10 | 0.50 |
| 1 | OpenAI gpt-6-luna (Short) | 0.10 | 0.50 |
| 2 | OpenAI gpt-6.1-terra (Short) | 1.00 | 5.00 |
| 2 | Anthropic Sonnet 5.5 | 2.00 | 10.00 |
| 2 | OpenAI gpt-6.2-sol (Short) | 2.00 | 10.00 |
| 3 | Anthropic Opus 5.5 | 4.00 | 20.00 |
| 3 | Anthropic Fable 5.2 | 8.00 | 40.00 |
| 3 | OpenAI gpt-6.3-astra (Short) | 8.00 | 40.00 |

## 3. Tabel de decizie (task → nivel → de ce)
| Task | Nivel | De ce |
|---|---|---|
| Reformatare / redenumire după regulă | 1 | Format fix, verificabil automat |
| Extragere câmpuri din log/email | 1 | Structură predictibilă, volum mare |
| Rezumat thread pentru daily | 1–2 | Escaladezi doar dacă sunt decizii tehnice subtile |
| Cazuri de test din user story | 2 | Domeniu + cazuri limită |
| Test Playwright dintr-un flux descris | 2 | Cod cu tipare cunoscute, verificabil prin rulare |
| Code review PR mediu | 2 | Escaladezi la 3 pentru zone critice |
| Root cause bug intermitent | 3 | Raționament pe mai mulți pași |
| Arhitectură / migrare | 3 | Costul greșelii >> costul tokenilor |
| Agent autonom pe task lung | 3 + buget | Setezi limita de cost înainte |

Reguli: începe de jos · escaladează cu motiv scris · costul greșelii bate costul tokenilor.

## 4. Exemplu completat: cazuri de test din user story
Input: ~6.000 tokeni (story 800 + AC 1.200 + reguli 2.000 + exemplu 2.000)
Output: ~2.500 tokeni

| Model | Cost / apel | 200 rulări / lună |
|---|---|---|
| Haiku 5.5 / gpt-6-luna | $0.00185 | $0.37 |
| gpt-6.1-terra | $0.0185 | $3.70 |
| Sonnet 5.5 / gpt-6.2-sol | $0.037 | $7.40 |
| Sonnet 5.5 în Batch (-50%) | $0.0185 | $3.70 |
| Opus 5.5 | $0.074 | $14.80 |
| Fable 5.2 / gpt-6.3-astra | $0.148 | $29.60 |

Cu raționament (+3.000 tokeni output) pe Sonnet 5.5: 6.000×2/1M + 5.500×10/1M = $0.067
Echivalent abonament: $20 / $0.037 ≈ 540 rulări (orientativ; abonamentele nu au număr fix de mesaje).

## 5. Sesiune lungă vs. sesiuni scurte (Sonnet 5.5)
Context de bază 8.000 tokeni; per pas: 400 tokeni scriși de tine, 800 output.
- 1 sesiune × 12 pași: input 180.000, output 9.600 → $0.456
- 2 sesiuni × 6 pași (rezumat 1.000 tokeni): input 142.800, output 9.600 → $0.3816
Economie la input: ~21%.

## 6. Model local (completezi cu cifrele tale)
memorie_ponderi_GB ≈ miliarde_parametri × biti_cuantizare / 8   (+ memorie pentru context)
cost_lunar_local ≈ pret_hardware / luni_folosire + kW × ore_luna × tarif_lei_kWh + ore_intretinere × cost_ora

## 7. Calculul tău
| Task | Model | Tokeni in | Tokeni out | Iterații | Rulări/lună | Cost/task | Cost/lună |
|---|---|---|---|---|---|---|---|
| | | | | | | | |
```
:::

## Capitolul 8: Laboratoare practice 🧪

::: info 🧠 Perspectivă
Până acum ai lucrat cu formule, tabele și exemple calculate. Laboratoarele de mai jos te pun să **măsori singur**, pe un proiect mic și comun pentru toți cursanții: câți tokeni are un prompt în română față de engleză, cât costă trei task-uri reale de cod și ce primești, concret, când dai același task unui model ieftin și unuia scump. Proiectul e fictiv și sigur, așa că poți greși liniștit. Cifrele pe care le obții aici sunt ale tale, pe contul tău, și le vei folosi în exercițiul modulului (Capitolul 9).
:::

| Laborator | Ce măsori | Timp |
|---|---|---|
| **Lab 1.1** | Tokenii aceluiași text în română și în engleză | ~30 min |
| **Lab 1.2** | Costul estimat a 3 task-uri reale pe 2–3 modele | ~30 min |
| **Lab 1.3** | Același bug reparat de două modele: teste, tokeni, timp, diff | ~45 min |
| **Lab 1.4** | Jurnalul tău de tokeni, 5 zile | temă de acasă |

### 8.1 Pregătește repo-ul de practică

Toate laboratoarele din modulele gratuite (și, mai târziu, modulele PRO) folosesc același repository public: **[qualiadept-agentic-lab](https://github.com/gdatcu/qualiadept-agentic-lab)**, cu aplicația **FacturaFlow Lite**, un mini-API de facturare scris în TypeScript pentru o firmă fictivă. Aplicația rulează direct cu Node, fără build și fără dependențe npm, deci nu ai nevoie de `npm install` și poți lucra și offline.

1. **Fă-ți propria copie.** Pe pagina repo-ului apasă **Use this template → Create a new repository** (îți recomandăm un repo **privat**, pentru că în Lab 1.4 vei nota detalii despre munca ta), apoi clonează-l. Alternativ, clonezi direct repo-ul original:

   ```bash
   # varianta 1: copia ta, creată din template
   git clone https://github.com/<contul-tau>/<numele-repo-ului>.git
   cd <numele-repo-ului>
   # varianta 2: direct repo-ul original
   git clone https://github.com/gdatcu/qualiadept-agentic-lab.git
   cd qualiadept-agentic-lab
   ```

2. **Verifică Node.** Ai nevoie de **Node 24 LTS** (rulează TypeScript direct, prin *type stripping*).

   ```bash
   node --version   # trebuie să înceapă cu v24
   ```

3. **Rulează testele.** Suita trebuie să fie **verde** înainte de orice laborator.

   ```bash
   npm test
   ```

   Scriptul `test` rulează `node --test "tests/**/*.test.ts"`, adică test runner-ul inclus în Node, pe toate fișierele de test. În rezumatul de la final vei vedea `tests 28`, `fail 0` și **`todo 4`**. Cele 4 teste `todo` sunt în `tests/bugs.test.ts` și descriu patru bug-uri plantate intenționat (BUG-1…BUG-4). Fiecare are, ca al doilea argument al lui `test(...)`, o opțiune de forma `{ todo: 'BUG-1: …' }`, cu simptomul scris în română: testul rulează și pică, dar runner-ul îl raportează ca `todo`, nu ca eșec, așa că suita rămâne verde. Când repari un bug, ștergi opțiunea și testul devine unul obișnuit, care trebuie să treacă. Pe BUG-1 îl repari în Lab 1.3; BUG-4 vine în M3-Lite, iar BUG-2 și BUG-3 în modulele următoare.

4. **Alege-ți unealta (BYOK).** Merge orice unealtă și orice model: Claude Code, Codex, Gemini CLI, Cursor, un chat obișnuit în care lipești fișierele sau un model local prin Ollama. Pentru modele locale, amintește-ți din 4.5 că Ollama pornește implicit cu o fereastră de context de 4.096 de tokeni, prea mică pentru a lucra pe mai multe fișiere; mărește-o din configurare.

5. **Pentru fiecare laborator, pornește de la `main` curat.** `git status` nu trebuie să arate modificări înainte să lași un agent să lucreze.

::: warning 🧯 Agenții lucrează într-o copie de unică folosință
- Rulează agenții **doar în copia de practică**, niciodată într-un repo de la serviciu. Dacă ceva o ia razna, ștergi folderul și clonezi din nou.
- Toate datele din repo (clienți, facturi, e-mailuri `@example.com`, telefoane) și toate „secretele” (de exemplu cele cu prefixul `QA_LAB_FAKE_`, pe care le vânezi în Modulul 2) sunt **false**. Nu adăuga niciodată date reale sau chei reale în repo.
- Cheia ta API, dacă o folosești, stă **doar într-o variabilă de mediu** din terminal, nu într-un fișier din repo.
- Aprobă manual comenzile pe care agentul vrea să le ruleze, mai ales la primele laboratoare. Vrei să vezi ce face, nu doar rezultatul.
:::

### 8.2 Lab 1.1: Măsoară-ți tokenii (RO vs. EN)

**⏱ Timp:** ~30 min · **🎯 Obiectiv:** afli, cu cifre măsurate de tine, cu câte procente mai mulți (sau mai puțini) tokeni consumă aceleași 5 prompturi de lucru în română față de engleză, pe modelul pe care îl folosești.

În 3.2 am spus că, pentru română, nu există la data scrierii o măsurătoare oficială publicată de furnizori. Laboratorul acesta e locul în care îți faci propria măsurătoare.

**Pași**

1. Deschide `labs/m1/prompts.ro.md` și `labs/m1/prompts.en.md`. Fiecare are 5 prompturi reale de lucru (`## P1` … `## P5`), iar varianta în engleză este traducerea fidelă a celei în română. Citește-le pe diagonală ca să știi ce măsori.
2. Rulează **estimarea offline** (nu are nevoie de cheie și nu trimite nimic pe internet):

   ```bash
   npm run tokens -- labs/m1/prompts.ro.md labs/m1/prompts.en.md
   ```

   Pentru fiecare fișier, scriptul afișează un tabel cu câte o linie pe secțiune (`(intro)`, apoi `P1` … `P5`, adică fiecare titlu `## `) și o linie `TOTAL`. Coloanele sunt `chars`, `words`, `~tok (chars/4)`, `~tok (words*1.3)` și `exact`. La final, tabelul `# Summary` pune cele două fișiere unul sub altul. Atenție la sufixul `x1.00` de lângă numele fișierului: e raportul față de **primul** fișier din comandă (aici, cel în română), deci nu e diferența RO vs. EN pe care o cauți. Notează în tabelul tău cele două estimări de pe liniile `TOTAL` și calculează singur diferența la pasul 4.

   ```text
   file / section  chars  words  ~tok (chars/4)  ~tok (words*1.3)  exact
   --------------  -----  -----  --------------  ----------------  -----
   (intro)           ...    ...             ...               ...      -
   P1                ...    ...             ...               ...      -
   ...
   TOTAL             ...    ...             ...               ...      -
   ```
3. **Opțional, numărare exactă (BYOK).** Dacă ai o cheie Anthropic sau Gemini, scriptul cere numărul exact de tokeni de la API-ul furnizorului (`count_tokens` la Anthropic, `countTokens` la Gemini). Pui cheia doar în sesiunea curentă de terminal și alegi modelul cu variabila `TOKEN_MODEL` (ID-ul exact îl iei din documentația furnizorului):

   ```bash
   # bash / zsh / Git Bash (cheia nu rămâne în istoricul comenzilor)
   read -s ANTHROPIC_API_KEY && export ANTHROPIC_API_KEY   # sau GEMINI_API_KEY
   export TOKEN_MODEL="<id-ul-modelului>"
   npm run tokens -- labs/m1/prompts.ro.md labs/m1/prompts.en.md
   unset ANTHROPIC_API_KEY
   ```

   ```powershell
   # Windows PowerShell
   $env:ANTHROPIC_API_KEY = Read-Host "Cheia API"           # sau GEMINI_API_KEY
   $env:TOKEN_MODEL = "<id-ul-modelului>"
   npm run tokens -- labs/m1/prompts.ro.md labs/m1/prompts.en.md
   Remove-Item Env:ANTHROPIC_API_KEY
   ```

   Numărul exact apare în coloana `exact` de pe liniile `TOTAL` și din `# Summary`, de forma `1234 (anthropic)` sau `1234 (gemini)`; liniile pe secțiuni rămân cu `-`, pentru că scriptul cere numărarea exactă doar pentru fișierul întreg. Dacă ai setat ambele chei, se folosește cea Anthropic. Scriptul nu are un model implicit: dacă uiți `TOKEN_MODEL`, coloana afișează `set TOKEN_MODEL`, iar dacă API-ul refuză cererea vezi `error` și un mesaj `Exact count failed for …`. Scriptul nu salvează și nu afișează cheia. Verifică în documentația furnizorului dacă numărarea tokenilor e gratuită pe contul tău și ce limite are. Dacă nu ai cheie, poți folosi Tokenizer-ul online al OpenAI (vezi 3.2): lipești pe rând conținutul celor două fișiere și notezi cifrele.
4. **Calculează diferența**, cu engleza ca bază:

   ```text
   diferență (%) = (tokeni_RO − tokeni_EN) / tokeni_EN × 100
   ```

5. **Opțional, pe prompt.** Estimările offline pe `P1` … `P5` le ai deja în tabelul scriptului. Pentru cifre exacte pe fiecare prompt, lipești pe rând secțiunile în tokenizer-ul online sau copiezi un prompt într-un fișier temporar și rulezi `npm run tokens` pe el. Notează care prompt are cea mai mare diferență. Prompturile cu mult cod, nume de fișiere și termeni tehnici în engleză tind să difere mai puțin decât cele cu text curgător, dar verifică pe cifrele tale.
6. **Răspunde la întrebarea deschisă** (3–5 propoziții, în fișierul tău de notițe): *Ce ai măsurat pentru română, pe ce model și la ce dată? De unde crezi că vine diferența? Dacă ai un fișier de instrucțiuni pentru agent folosit de 200 de ori pe lună, l-ai scrie în română sau în engleză, și ce câștigi sau pierzi în fiecare caz (cost, claritate pentru colegi, ușurința review-ului)?*

**Rezultat așteptat.** Nu îți dăm o cifră „corectă”: tocmai pentru că nu există o măsurătoare oficială pentru română, cifra ta este rezultatul. Pe baza reperului pentru franceză din 3.2, ne așteptăm ca varianta în română să iasă **mai mare** la numărarea exactă, dar mărimea diferenței depinde de model. Observă și un lucru important: cele două estimări offline sunt reguli gândite pentru engleză. Ele reflectă doar lungimea textului, nu felul în care tokenizer-ul taie cuvintele românești. Pe aceste fișiere, foarte probabil vei vedea că estimarea „caractere / 4” aproape nu face diferența între cele două limbi, iar „cuvinte × 1,3” dă româna chiar mai „ieftină”, pentru că are mai puține cuvinte, dar mai lungi. Exact de aceea numărarea exactă contează.

::: tip ✅ Verifică-te
- [ ] Am rulat `npm run tokens` pe ambele fișiere și am notat cele două estimări offline.
- [ ] Am cel puțin o cifră **exactă** (API sau tokenizer online), cu numele modelului și data.
- [ ] Am calculat diferența cu engleza ca bază (împart la tokenii EN, nu la cei RO).
- [ ] Pot explica de ce estimarea „caractere / 4” nu e o măsurătoare pentru română.
- [ ] Am răspuns la întrebarea deschisă, inclusiv cu decizia RO/EN pentru un fișier de instrucțiuni refolosit des.
- [ ] Cheia API (dacă am folosit-o) nu apare în niciun fișier din repo (`git status` e curat).
:::

**Tabelul tău de rezultate**

| Metodă | `prompts.ro.md` | `prompts.en.md` | Diferență RO vs. EN (%) |
|---|---|---|---|
| Estimare caractere / 4 | | | |
| Estimare cuvinte × 1,3 | | | |
| Exact (model: ______, data: ______) | | | |

### 8.3 Lab 1.2: Costul a 3 task-uri reale

**⏱ Timp:** ~30 min · **🎯 Obiectiv:** estimezi tokenii de input și de output pentru trei task-uri reale pe FacturaFlow Lite, calculezi costul pe 2–3 modele și alegi nivelul de model pentru fiecare, cu motiv scris.

Ai nevoie de `labs/m1/cost-tasks.md` din repo și de calculatorul lecției, [`model-cost-calculator.csv`](/downloads/agentic-product-engineering/session-1/model-cost-calculator.csv) (sau varianta [`model-cost-calculator.md`](/downloads/agentic-product-engineering/session-1/model-cost-calculator.md)). În acest laborator **nu** rulezi încă niciun agent: doar estimezi, ca un inginer care face un deviz înainte de lucrare.

**Pași**

1. Citește `labs/m1/cost-tasks.md`. Conține trei task-uri: **T1** repară BUG-1, **T2** scrie teste pentru `dueDate`, **T3** documentează API-ul în `README.md`.
2. **Alege contextul minim** pentru fiecare task (principiul „context curat” din 6.1). Fișierul `cost-tasks.md` îl propune la fiecare task: pentru T1, `src/money.ts`, `tests/money.test.ts` și `tests/bugs.test.ts`; pentru T2 (funcția `dueDate(issueISO, days)`), `src/invoices.ts`, `tests/invoices.test.ts` și `data/invoices.json`, pentru exemple; pentru T3, `src/server.ts`, `README.md` și `docs/ARCHITECTURE.md`. Poți adăuga sau scoate fișiere, dar notează de ce.
3. **Măsoară contextul** cu scriptul din Lab 1.1:

   ```bash
   npm run tokens -- src/money.ts tests/money.test.ts tests/bugs.test.ts
   npm run tokens -- src/invoices.ts tests/invoices.test.ts data/invoices.json
   npm run tokens -- src/server.ts README.md docs/ARCHITECTURE.md
   ```

   Fișierele de cod nu au titluri `## `, deci pentru ele vei vedea doar liniile `(intro)` și `TOTAL`. Aduni valorile `~tok (chars/4)` de pe liniile `TOTAL` (sau din `# Summary`). Dacă ai setat cheia din Lab 1.1, folosește coloana `exact`.

4. **Adaugă instrucțiunile.** Peste fișiere vin promptul tău și instrucțiunile de sistem ale uneltei (la uneltele agentice pot fi câteva mii de tokeni). Dacă unealta ta afișează consumul unei sesiuni, folosește cifra ei; dacă nu, notează o presupunere explicită. Suma e **contextul de bază (B)** pe apel.
5. **Estimează iterațiile și outputul.** Câți pași crezi că îi trebuie agentului (citește, modifică, rulează testele, corectează)? Cât output produce la fiecare pas (un diff mic, un fișier de teste, o secțiune de README)? Pentru inputul total folosește același model de calcul ca în Fig. 3, unde fiecare pas retrimite istoricul:

   ```text
   n = număr de pași, B = context de bază, p = tokenii scriși de tine pe pas, o = output pe pas
   input_total  = n × B + p × n × (n + 1) / 2 + o × n × (n − 1) / 2
   output_total = n × o          (+ tokenii de raționament, dacă modelul îi folosește)
   ```

   Verificare rapidă: cu B = 8.000, p = 400, o = 800 și n = 12 obții exact cei 180.000 de tokeni din Fig. 3.
6. **Calculează costul** pe 2–3 modele: adaugă în CSV câte un rând pe combinație task × model, cu tarifele din 4.2 sau, mai bine, cu cele din ziua în care faci laboratorul (notează data în coloana `tarife_verificate_la`).
7. **Alege nivelul** pentru fiecare task, cu tabelul de decizie din 5.2 și regula „începe de jos”. Scrie motivul într-o propoziție.

**Rezultat așteptat.** Trei rânduri complete, cu formula vizibilă. Ordinele de mărime ar trebui să fie de **fracțiuni de cent** pe modelele de nivel 1 și de **câțiva cenți până la câteva zeci de cenți** pe nivelurile 2–3, pentru fiecare task. Dacă îți iese un cost de dolari pe task, verifică împărțirea la 1.000.000 și numărul de pași. Cel mai probabil vei observa că T2 (teste pentru o funcție cu date calendaristice) cere mai multă judecată decât T1 și T3, deci un nivel mai sus.

::: tip ✅ Verifică-te
- [ ] Pentru fiecare task am listat fișierele din context și am măsurat tokenii lor cu `npm run tokens`.
- [ ] Am scris explicit presupunerile: tokenii instrucțiunilor, numărul de pași, outputul pe pas.
- [ ] Inputul total ține cont de istoric (nu e doar `n × B`).
- [ ] Am calculat costul pe cel puțin 2 modele, cu tarife datate.
- [ ] Am ales un nivel pentru fiecare task și am scris motivul.
- [ ] Rezultatul e plauzibil (fracțiuni de cent până la zeci de cenți, nu dolari).
:::

**Tabelul tău de rezultate**

| Task | Fișiere în context | B (tokeni/apel) | Pași (n) | Input total | Output total | Cost model A: ___ | Cost model B: ___ | Cost model C: ___ | Nivel ales + motiv |
|---|---|---|---|---|---|---|---|---|---|
| T1 BUG-1 | | | | | | | | | |
| T2 teste `dueDate` | | | | | | | | | |
| T3 README API | | | | | | | | | |

### 8.4 Lab 1.3: Același task, două modele

**⏱ Timp:** ~45 min · **🎯 Obiectiv:** repari BUG-1 de două ori, o dată cu un model de nivel 1 (sau un model gratuit ori local) și o dată cu un model de nivel 3, pe branch-uri separate, și compari cu date: teste verzi, tokeni, timp și calitatea diff-ului.

Este testul practic al regulii „începe de jos” din 5.3. Pornești ambele încercări din **exact același punct**, cu **exact același prompt**, ca să compari modelele, nu norocul.

**Pași**

1. **Pregătește punctul de plecare comun.** Pornește de la `main` curat și creează un branch de bază:

   ```bash
   git switch main
   git status                         # fără modificări
   git switch -c lab-1-3-baseline
   ```

2. **Activează testul BUG-1.** În `tests/bugs.test.ts`, testul se numește `BUG-1: applyVat rounds VAT to the nearest ban` și verifică funcția `applyVat(netCents, ratePct)` din `src/money.ts`. Șterge al doilea argument, opțiunea `{ todo: '…' }`, și lasă restul liniei neschimbat. Celelalte trei teste rămân `todo`.

   ```ts
   // înainte
   test('BUG-1: applyVat rounds VAT to the nearest ban', { todo: 'BUG-1: la unele sume TVA-ul iese cu 1 ban mai mic' }, () => {
   // după
   test('BUG-1: applyVat rounds VAT to the nearest ban', () => {
   ```

   Rulează suita: acum trebuie să vezi **un test roșu**. Asta e Definition of Done-ul: testul trece, iar celelalte rămân verzi. Dacă vrei să rulezi doar fișierul cu bug-uri, merge și `node --test tests/bugs.test.ts`.

   ```bash
   npm test                           # așteptat: fail 1 (BUG-1), todo 3
   git commit -am "test: activez testul pentru BUG-1"
   ```

3. **Încercarea 1, model de nivel 1 / gratuit / local.** Creează branch-ul, deschide o **sesiune nouă** în unealta ta, alege modelul și notează ora de start.

   ```bash
   git switch -c lab-1-3-tier1
   ```

   Dă-i agentului promptul de mai jos, identic la ambele încercări:

   ```text
   În acest repository, testul pentru BUG-1 din tests/bugs.test.ts eșuează.
   Repară cauza în src/money.ts astfel încât `npm test` să fie complet verde.
   Reguli: nu modifica fișierele din tests/; fă schimbarea minimă necesară;
   rulează `npm test` înainte să spui că ai terminat.
   La final explică-mi cauza bug-ului în cel mult 3 propoziții.
   ```

4. **Verifică și salvează încercarea 1.** Notează ora de final, numărul de corecturi pe care a trebuit să le ceri și, dacă unealta le afișează, tokenii de input și output (altfel scrie „necunoscut” și estimează cu metoda din Lab 1.2).

   ```bash
   npm test                           # așteptat: fail 0, todo 3
   git diff --stat lab-1-3-baseline   # ce fișiere a atins agentul?
   git diff lab-1-3-baseline          # citește diff-ul linie cu linie
   git add -A && git commit -m "fix: BUG-1 (model de nivel 1)"
   ```

5. **Încercarea 2, model de nivel 3.** Te întorci la punctul comun și repeți pașii 3–4 cu un model de nivel 3, tot într-o sesiune nouă:

   ```bash
   git switch lab-1-3-baseline
   git switch -c lab-1-3-tier3
   # același prompt, sesiune nouă, alt model
   npm test
   git diff --stat lab-1-3-baseline
   git add -A && git commit -m "fix: BUG-1 (model de nivel 3)"
   ```

6. **Compară cele două reparații** direct între ele:

   ```bash
   git diff lab-1-3-tier1 lab-1-3-tier3 -- src/
   ```

7. **Calculează costul** fiecărei încercări cu [`model-cost-calculator.csv`](/downloads/agentic-product-engineering/session-1/model-cost-calculator.csv), completează tabelul și decide: pe care branch l-ai face merge și de ce? Ar fi meritat modelul scump?

**Rezultat așteptat.** BUG-1 este un bug mic, bine delimitat, cu un test roșu care spune exact ce trebuie să se întâmple. În astfel de condiții, și modelele de nivel 1 reușesc de multe ori să-l repare, la un cost mult mai mic. Diferențele apar de obicei în detalii: cât de mic e diff-ul, dacă agentul a respectat regula „nu modifica testele”, cât de clar explică cauza și câte corecturi i-ai cerut. Orice rezultat e valid, dacă e măsurat: dacă modelul ieftin a eșuat, ai un motiv scris pentru a urca un nivel la acest tip de task.

::: tip ✅ Verifică-te
- [ ] Ambele încercări au pornit din `lab-1-3-baseline`, cu același prompt, fiecare într-o sesiune nouă.
- [ ] Pe fiecare branch am rulat `npm test` și am notat rezultatul (verde sau câte teste roșii).
- [ ] Am verificat cu `git diff --stat` că agentul **nu** a modificat fișiere din `tests/`. Dacă a făcut-o, încercarea e considerată nereușită, chiar dacă testele sunt verzi.
- [ ] Am citit diff-ul și pot explica în cuvintele mele cauza bug-ului.
- [ ] Am tokeni (măsurați sau estimați), timp și cost pentru fiecare încercare.
- [ ] Am o decizie scrisă: ce branch aș face merge și ce nivel de model aș folosi data viitoare pentru un bug similar.
:::

**Tabelul tău de rezultate**

| Criteriu | Nivel 1 / gratuit / local (model: ___) | Nivel 3 (model: ___) |
|---|---|---|
| `npm test` verde? (sau câte teste roșii) | | |
| A atins doar `src/money.ts`? | | |
| `git diff --stat` (fișiere, linii +/−) | | |
| Tokeni input / output (sau „necunoscut”) | | |
| Cost estimat (calculator) | | |
| Timp până la verde (min) | | |
| Corecturi cerute de mine | | |
| Calitatea diff-ului (1–5) + motiv | | |
| Aș face merge? | | |

### 8.5 Lab 1.4: Jurnalul de tokeni (5 zile)

**⏱ Timp:** temă de acasă, ~5 min pe zi, 5 zile lucrătoare · **🎯 Obiectiv:** afli cât consumi de fapt, în tokeni și în bani, pe task-urile tale reale, ca să înlocuiești estimările din ex-01 cu cifre observate.

**Pași**

1. Deschide `labs/m1/token-log.csv`. Are deja antetul:

   ```csv
   data,unealta,model,task,tokeni_in,tokeni_out,cost_estimat,rezultat,observatii
   ```

2. **În fiecare zi lucrătoare, adaugă cel puțin 2 rânduri** pentru task-uri în care ai folosit AI. Descrie task-ul **generic**, fără nume de clienți, cod sau date ale proiectului. Exemplu:

   ```csv
   2027-01-11,Claude Code,Sonnet 5.5,cazuri de test dintr-un user story (generic),6200,2400,0.036,ok,a cerut o clarificare despre roluri
   ```

3. **De unde iei tokenii.** Din afișajul de consum al uneltei, din consola furnizorului (pentru API) sau, dacă nu ai altă sursă, estimând cu `npm run tokens` pe textul promptului salvat temporar într-un fișier. Notează la `observatii` dacă cifra e măsurată sau estimată.
4. **Calculează `cost_estimat`** cu formula din 4.3 (punct zecimal, ca să rămână CSV valid). Pe abonament, calculul îți arată cât ar fi costat la tarife API și cât din limită ai consumat, nu suma de pe factură.
5. La `rezultat` folosește una din valorile `ok`, `partial`, `esec`.
6. **După ziua 5**, deschide fișierul în Excel sau Google Sheets (în Excel cu setări românești, folosește Data → From Text/CSV și alege separatorul virgulă) și calculează: totalul de tokeni și de cost, costul mediu pe task, cele mai scumpe 3 task-uri și procentul de rezultate `ok`.
7. Scrie **o schimbare** pe care o faci săptămâna viitoare (de exemplu, „sesiune nouă la fiecare task” sau „nivel 1 pentru rezumatele de log”).

::: warning 🔒 Jurnalul descrie munca ta reală
Chiar dacă descrierile sunt generice, jurnalul spune ce faci la serviciu. Păstrează-l într-un repo **privat** sau doar local (nu face push într-un repo public) și nu trece niciodată în el prompturi întregi, nume de clienți sau fragmente de cod de la serviciu.
:::

**Rezultat așteptat.** Cel puțin 10 rânduri în 5 zile și o imagine clară despre unde se duc tokenii. La mulți cursanți, cele mai scumpe intrări nu sunt task-urile grele, ci sesiunile lungi, deschise de dimineață până seara (efectul istoricului din Fig. 3).

::: tip ✅ Verifică-te
- [ ] Am cel puțin 10 rânduri, din cel puțin 5 zile diferite, fără date confidențiale.
- [ ] Fiecare rând are model, tokeni (măsurați sau estimați, marcat la `observatii`) și cost calculat cu formula.
- [ ] Am totalul, media pe task și top 3 cele mai scumpe intrări.
- [ ] Am scris o schimbare concretă pentru săptămâna următoare.
- [ ] Jurnalul nu e într-un repo public.
:::

**Tabelul tău de rezultate**

| Zi | Nr. intrări | Tokeni input | Tokeni output | Cost estimat ($) | Cea mai scumpă intrare |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |
| 4 | | | | | |
| 5 | | | | | |
| **Total** | | | | | |

### 8.6 Cum se leagă laboratoarele de exercițiul modulului

Laboratoarele te antrenează pe un proiect comun și fictiv; exercițiul ex-01 aplică aceeași metodă pe **săptămâna ta reală**. Nu copia T1–T3 din Lab 1.2 ca task-uri în ex-01: acolo alegi task-uri din munca ta. Folosește în schimb ce ai măsurat:

- **Lab 1.1 → ex-01, secțiunea 3:** dacă prompturile tale sunt în română, estimează tokenii cu diferența RO/EN măsurată de tine, nu cu regula pentru engleză.
- **Lab 1.2 → câmpul „Cost estimat per rulare”:** aceeași metodă (context minim, pași, istoric), aplicată task-urilor tale.
- **Lab 1.3 → câmpul „Nivel model — motiv”:** experiența ta directă despre ce reușește un model ieftin pe un task bine delimitat.
- **Lab 1.4 → secțiunile 4 și 5:** bugetul lunar pornește de la consumul observat, iar primul experiment poate ținti cea mai scumpă intrare din jurnal.

## Capitolul 9: Exercițiul modulului (ex-01): auditul propriului workflow 🛠️

### 9.1 Enunț

Construiești un audit al propriei săptămâni de lucru și alegi **3 task-uri repetitive** pe care le delegi agenților AI. Pentru fiecare task, stabilești ce intră, ce trebuie să iasă, ce nivel de model folosești, cât costă o rulare și cum verifici rezultatul. Livrabilul este un singur fișier: `ex-01-audit.md`.

::: info 🔗 Laboratoarele te pregătesc pentru ex-01
Dacă ai parcurs Capitolul 8, ai deja metoda și o parte din cifre: diferența RO/EN măsurată în Lab 1.1, metoda de estimare din Lab 1.2, experiența cu două niveluri de model din Lab 1.3 și consumul real din jurnalul Lab 1.4. Folosește-le aici, pe task-urile tale reale (detalii în 8.6). Task-urile din FacturaFlow Lite nu țin locul celor 3 task-uri din ex-01: acestea trebuie să vină din săptămâna ta de lucru.
:::

::: danger ⚖️ Fără date reale ale clienților
În fișierul de exercițiu **nu** pui nume de clienți, emailuri, date personale, cod proprietar sau fragmente din documente interne. Descrii task-urile la nivel general („generez cazuri de test pentru un modul de plăți”), nu cu datele proiectului. Dacă vrei să testezi un prompt, folosește date inventate sau publice.
:::

### 9.2 Pașii

1. **Fă autoevaluarea** din Capitolul 1 și notează scorul și stagiul.
2. **Inventariază o săptămână tipică**: cel puțin **10 activități**, cu frecvență, durată și tip (repetitiv / judecată / creativ). Poți porni din calendar, din pontaj sau din istoricul de tichete.
3. **Marchează candidații**: activitățile repetitive, cu input și output clare, care îți iau cel mai mult timp total pe săptămână.
4. **Alege top 3** și completează pentru fiecare cele 7 câmpuri obligatorii (vezi șablonul).
5. **Calculează costul per rulare** cu formula din Capitolul 4, folosind tarifele din ziua în care faci exercițiul, și costul lunar. Dacă ai făcut Lab 1.2 și Lab 1.4, pornește de la metoda și de la cifrele de acolo.
6. **Compară** costul lunar cu planul pe care îl ai deja (abonament sau API).
7. **Planifică primul experiment**: ce task rulezi în următoarele 7 zile și după ce criteriu decizi dacă a reușit.

### 9.3 Șablonul de răspuns

Descarcă [`ex-01-audit-template.md`](/downloads/agentic-product-engineering/session-1/ex-01-audit-template.md), salvează-l ca `ex-01-audit.md` și completează-l. Titlurile secțiunilor și numele câmpurilor trebuie păstrate exact, pentru că verificarea automată le caută.

::: details ex-01-audit-template.md (conținut integral)
```markdown
# ex-01 — Auditul propriului workflow

## 1. Profil
- Rol: 
- Stagiu AI: (Fear / Curiosity / Experimentation / Systematization)
- Scor autoevaluare: __/30
- Plan / acces AI: (ex. abonament Claude Pro, cont API al companiei, Ollama local)

## 2. Inventarul săptămânii
| Activitate | Frecvență/săpt | Minute/ocurență | Total min/săpt | Tip |
|---|---|---|---|---|
| | | | | |
(minimum 10 rânduri; Tip = repetitiv / judecată / creativ)

## 3. Top 3 task-uri de delegat

### Task 1: <nume scurt>
- Input: 
- Output așteptat: 
- Nivel model: (1 / 2 / 3) — <model concret> — motiv: 
- Cost estimat per rulare: <tokeni_in> × <preț_in>/1M + <tokeni_out> × <preț_out>/1M = $<valoare>
- Timp actual vs. estimat: <min> → <min> (inclusiv verificarea)
- Verificare: 
- Date sensibile: (Nu / Da — măsura: ...)

### Task 2: <nume scurt>
(aceleași 7 câmpuri)

### Task 3: <nume scurt>
(aceleași 7 câmpuri)

## 4. Bugetul lunar
- Rulări estimate pe lună (toate cele 3 task-uri): 
- Cost lunar estimat: $
- Comparație cu planul actual: 
- Data la care am verificat tarifele: AAAA-LL-ZZ

## 5. Primul experiment
- Task ales: 
- Când îl rulez: 
- Criteriu de succes (măsurabil): 
- Ce fac dacă nu reușește: 
```
:::

### 9.4 Definition of Done

Exercițiul este **gata** când toate condițiile de mai jos sunt adevărate:

- [ ] Fișierul se numește `ex-01-audit.md` și conține cele **5 secțiuni** cu titlurile exacte din șablon (`## 1. Profil` … `## 5. Primul experiment`).
- [ ] Secțiunea 1 are un **stagiu** dintre cele patru și un **scor** între 0 și 30, consistent cu benzile din Capitolul 1.
- [ ] Secțiunea 2 are un tabel cu **cel puțin 10 activități**, fiecare cu tipul completat.
- [ ] Secțiunea 3 are exact **3 task-uri**, fiecare cu **toate cele 7 câmpuri** completate.
- [ ] Fiecare task are un **cost per rulare** scris ca formulă cu cifre și rezultat în dolari (sau în moneda de facturare).
- [ ] Fiecare task are un **nivel de model** (1, 2 sau 3) și un motiv.
- [ ] Fiecare task are o **metodă de verificare** concretă (nu „verific rezultatul”, ci „rulez testele generate în CI și compar cu checklist-ul X”).
- [ ] Secțiunea 4 conține **data** la care ai verificat tarifele.
- [ ] Secțiunea 5 are un **criteriu de succes măsurabil** (un număr, un prag, o condiție verificabilă).
- [ ] Fișierul **nu conține date personale sau confidențiale** (emailuri, nume de clienți, chei API, URL-uri interne).

### 9.5 Cum se verifică

Exercițiul se verifică în doi pași. Mai întâi, o **verificare automată** a structurii: titlurile secțiunilor, numărul de rânduri din inventar, prezența celor 7 câmpuri pentru fiecare task, existența unei formule de cost cu cifre și a unei date, absența tiparelor de date sensibile (adrese de email, chei de tip `sk-…`). Apoi, o **verificare umană** a calității: dacă task-urile alese sunt într-adevăr repetitive, dacă nivelul de model e justificat și dacă verificarea propusă ar prinde o ieșire greșită.

::: tip 💡 Un exemplu de task bine completat
- **Input:** user story + criterii de acceptanță (aproximativ 2.000 de tokeni) și șablonul de prompt din 6.3 (aproximativ 4.000).
- **Output așteptat:** tabel cu 20–25 de cazuri de test, cu tip pozitiv/negativ/limită, plus întrebări pentru PO.
- **Nivel model:** 2 — Sonnet 5.5 — motiv: are nevoie de cazuri limită, nu doar de reformatare.
- **Cost estimat per rulare:** 6.000 × 2/1M + 2.500 × 10/1M = $0,037.
- **Timp actual vs. estimat:** 60 min → 20 min (inclusiv verificarea).
- **Verificare:** compar cu checklist-ul de risc al modulului; elimin dublurile; verific că fiecare criteriu are minimum 2 cazuri negative.
- **Date sensibile:** Da — măsura: înlocuiesc numele clientului și datele reale cu valori fictive înainte de trimitere.
:::

## Capitolul 10: Recapitulare ✅

- [ ] Îmi cunosc **stagiul de adopție AI** și scorul, și știu ce pas mă mută în stagiul următor.
- [ ] Pot explica diferența dintre o **activitate pontată** și un **livrabil** (proprietar, DoD, verificare, valoare).
- [ ] Știu ce înseamnă Product Ownership concret pentru rolul meu (QA, dev sau PM).
- [ ] Pot explica ce este un **token** și pot numi cele patru tipuri de pe factură: input, output, cached, raționament.
- [ ] Știu că un text în română consumă, probabil, **mai mulți tokeni** decât în engleză și că cifra corectă se **măsoară**, nu se ghicește.
- [ ] Înțeleg de ce **istoricul** unei sesiuni lungi crește costul fiecărui mesaj nou.
- [ ] Pot compara **abonamentul**, **API-ul** și **modelul local** după cost, previzibilitate, calitate și date.
- [ ] Pot calcula **costul per task** cu formula și pot ține cont de iterații, raționament, praguri și Batch.
- [ ] Aleg **nivelul de model** cu tabelul de decizie: încep de jos și escaladez cu motiv.
- [ ] Aplic cele trei obiceiuri anti-risipă: **context curat**, **sesiuni scurte**, **prompturi refolosibile**.
- [ ] Am pregătit repo-ul de practică (`npm test` verde), am parcurs **Lab 1.1–1.3** și am pornit **jurnalul de tokeni** din Lab 1.4.
- [ ] Am completat `ex-01-audit.md` și am ales **3 task-uri** de delegat, fiecare cu cost și verificare.

## Capitolul 11: Provocări interactive 🎮

### 11.1 În ce stagiu de adopție este colegul tău?

<InteractiveChallenge id="ape-s1-1" />

### 11.2 Calculează costul unui apel API

<InteractiveChallenge id="ape-s1-2" />

### 11.3 Ordinea corectă a calculului de cost per task

<InteractiveChallenge id="ape-s1-3" />

### 11.4 Ce obiceiuri reduc risipa de tokeni?

<InteractiveChallenge id="ape-s1-4" />

### 11.5 Găsește rândul greșit din tabelul de decizie

<InteractiveChallenge id="ape-s1-5" />

### 11.6 Când are sens un model local?

<InteractiveChallenge id="ape-s1-6" />

### 11.7 Activitate sau livrabil?

<InteractiveChallenge id="ape-s1-7" />

### 11.8 Cum se facturează tokenii de raționament?

<InteractiveChallenge id="ape-s1-8" />

### 11.9 Cu cât e mai lung promptul în română?

<InteractiveChallenge id="ape-s1-9" />

### 11.10 Comparația corectă între două modele

<InteractiveChallenge id="ape-s1-10" />

## Ce urmează ➡️

Acum știi unde ești, cum se măsoară munca într-o echipă care folosește agenți și cât costă, în tokeni și în bani, fiecare task pe care vrei să-l delegi. Ai și primele trei task-uri candidate. Următoarea întrebare firească este: **ce se întâmplă cu informația pe care i-o dai modelului?** În **Modulul 2: „Psihologia” LLM-urilor, Contextul & Securitatea Enterprise** vedem cum „gândește” un model, de ce uită sau inventează, cum îi construiești contextul ca să răspundă corect și ce reguli de GDPR și EU AI Act trebuie să respecți atunci când lucrezi cu date reale. Păstrează fișierul `ex-01-audit.md` la îndemână: îl vom folosi ca punct de plecare. Păstrează și copia ta a repo-ului `qualiadept-agentic-lab`: laboratoarele din Modulul 2 continuă pe același proiect, FacturaFlow Lite.
