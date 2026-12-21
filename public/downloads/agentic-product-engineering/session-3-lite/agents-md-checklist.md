# Checklist AGENTS.md · QualiAdept M3-Lite

Folosește lista înainte să faci commit la `AGENTS.md` și din nou după prima sarcină dată agentului.
Fiecare punct se poate verifica în mai puțin de un minut.

## A. Locație și format

- [ ] Fișierul se numește exact `AGENTS.md` și stă în rădăcina repo-ului.
- [ ] Este Markdown simplu: titluri `##`, liste scurte, blocuri de cod pentru comenzi.
- [ ] Are între 60 și 120 de linii (sub 200, în orice caz).
- [ ] Nu conține bucăți `<...>` rămase din template.

## B. Secțiuni obligatorii (cele 7)

- [ ] `Project overview`: ce face proiectul și stack-ul, în 3–5 rânduri.
- [ ] `Setup & commands`: install, build, run, lint, test, cu comenzi exacte.
- [ ] `Code style`: doar convenții care nu se văd din linter.
- [ ] `Testing`: cum rulezi testele și ce test adaugi la o schimbare.
- [ ] `Security rules`: fără secrete, date de test, dependențe noi.
- [ ] `Definition of Done`: o listă bifabilă, fiecare punct verificabil.
- [ ] `Boundaries / Never do`: Mereu · Întreabă întâi · Niciodată.

## C. Comenzi

- [ ] Am rulat EU fiecare comandă din fișier, pe mașina mea, azi.
- [ ] Există o comandă de test pentru toată suita ȘI una pentru un singur fișier.
- [ ] Comanda de instalare e cea din CI (de exemplu `npm ci`, nu `npm install`; `mvn -B`).
- [ ] Versiunea de runtime e precizată (Node, Java, Python) și interzisă la schimbare.

## D. Calitatea regulilor

- [ ] Fiecare regulă e concretă: o comandă, o cale, un nume, un număr.
- [ ] Nicio regulă vagă de tipul „scrie cod curat”, „fii atent”, „testează bine”.
- [ ] Nicio regulă care o contrazice pe alta (inclusiv în fișierele nested sau în adaptoare).
- [ ] Nu am copiat README-ul, ghidul de stil sau istoria proiectului.

## E. Securitate și date

- [ ] Zero secrete: chei API, parole, token-uri, connection strings, URL-uri cu `?key=`.
- [ ] Zero date personale reale (nume de clienți, emailuri, CNP-uri, IBAN-uri).
- [ ] Variabilele de mediu sunt doar NUMITE (de ex. `DB_PASSWORD`), cu valori în `.env.example` fictive.
- [ ] Știu că AGENTS.md e ghidare, nu control: regulile critice au și o barieră reală
      (branch protection, permisiuni ale agentului, verificări în CI).

## F. Adaptoare (doar dacă folosești unelte care au nevoie)

- [ ] Claude Code: dacă repo-ul are deja `CLAUDE.md`, acesta conține linia `@AGENTS.md`.
- [ ] Gemini CLI: `.gemini/settings.json` are `"context": { "fileName": ["AGENTS.md", "GEMINI.md"] }`.
- [ ] Adaptoarele nu repetă regulile din AGENTS.md; doar trimit la el.

## G. Verificarea că agentul îl citește

- [ ] Am deschis o sesiune NOUĂ și am cerut: „Rezumă instrucțiunile de proiect pe care le-ai încărcat.”
- [ ] Rezumatul conține comenzile mele de test și cel puțin o regulă din „Never”.
- [ ] Am dat o sarcină mică și am verificat că agentul a rulat comenzile din Definition of Done.
- [ ] Ce n-a respectat agentul a devenit o regulă mai clară în fișier (sau o barieră în CI).
