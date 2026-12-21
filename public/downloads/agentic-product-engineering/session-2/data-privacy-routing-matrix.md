# Data Privacy Routing Matrix: ce date pot ajunge într-un model AI și unde

> QualiAdept · Agentic Product Engineering Kit (Ediția 2027) · Modulul 2 · versiunea 1.0 (21 decembrie 2026)
>
> **Nu este consultanță juridică.** Matricea e un punct de pornire pentru o discuție internă între echipa tehnică, CTO și Responsabilul cu protecția datelor (DPO). Decizia finală aparține organizației tale, pe baza contractelor, a politicilor interne și, unde e cazul, a unui aviz juridic. Articolele citate sunt din Regulamentul (UE) 2016/679 (GDPR), text oficial pe EUR-Lex. Termenii furnizorilor AI se schimbă des: verifică paginile oficiale la data folosirii.

## 1. Cum folosești matricea

1. Identifici **tipul de date** pe care vrei să-l pui într-un prompt, într-un fișier citit de agent sau într-un tool conectat (MCP, conector, plugin).
2. Alegi **destinația**: una dintre cele trei coloane de mai jos.
3. Citești verdictul: ✔ **Permis** · ⚠ **Condiționat** (doar cu bază legală documentată, contract și controalele din coloana „Controale”) · ✖ **Interzis**.
4. Dacă verdictul e ⚠, verifici **toate** controalele înainte de utilizare. Dacă nu poți bifa unul, tratezi rândul ca ✖.
5. Orice excepție de la ✖ se aprobă în scris de DPO și se trece în registrul de excepții (secțiunea 5).

## 2. Cele trei destinații

| Destinație | Ce înseamnă | Exemple de oferte (verifică termenii actuali) | Precondiții minime |
|---|---|---|---|
| **A. Frontier cloud cu DPA** | Model comercial de top, folosit printr-un cont **de organizație** cu termeni comerciali și acord de prelucrare a datelor (DPA, art. 28 GDPR) | API-urile furnizorilor; planuri Team/Business/Enterprise; modele oferite prin platforma cloud a companiei | DPA încheiat sau încorporat în termeni; datele de business nu sunt folosite la antrenare (confirmat în documentația oficială); retenție cunoscută și setată; lista de subprocesatori revizuită; mecanism de transfer pentru date în afara SEE (decizie de adecvare sau clauze contractuale standard, art. 44–46); SSO și control de acces; logare a utilizării |
| **B. Cloud consumer** | Cont **personal** (Free, Plus, Pro, Max etc.), termeni de consumator | Aplicațiile de chat și CLI-urile folosite cu contul personal | Nu există DPA între organizație și furnizor. Setarea de antrenare poate fi activă implicit sau la alegerea utilizatorului; retenția poate fi de ani de zile. Pentru date ale angajatorului se folosește doar dacă politica internă permite explicit |
| **C. Local / air-gapped** | Model open-weights rulat pe infrastructura ta (laptop de serviciu, server intern, mediu fără ieșire la internet) | Modele open-weights servite local (ex. prin Ollama, LM Studio, vLLM) | Mașina e administrată de organizație (criptare disc, EDR, conturi nominale); licența modelului permite utilizarea; traficul de ieșire blocat sau controlat; transcripturile și log-urile au retenție și acces definite. **Local nu înseamnă automat conform GDPR**: prelucrarea are în continuare nevoie de bază legală și de securitate (art. 5, 6, 32) |

## 3. Matricea

| # | Tip de date | Exemple | A. Frontier cloud cu DPA | B. Cloud consumer | C. Local / air-gapped | Bază legală & întrebări (GDPR) | Controale necesare |
|---|---|---|---|---|---|---|---|
| 1 | Cod sursă propriu, fără secrete | Repo intern, teste, config fără credențiale | ✔ Permis | ⚠ Doar dacă politica internă permite; antrenarea dezactivată | ✔ Permis | De regulă nu sunt date personale. Verifici proprietatea intelectuală și politica internă | Scanare de secrete înainte (pre-commit, `gitleaks`); fișier de ignorare pentru agent; fără fișiere `.env` în context |
| 2 | Cod sau documente ale unui client | Proiect livrat sub NDA, cod licențiat de terți | ⚠ Doar dacă contractul cu clientul permite subprocesatori AI | ✖ Interzis | ⚠ Dacă NDA permite prelucrarea pe infrastructura ta | Obligație contractuală, nu doar GDPR. Dacă documentele conțin date personale ale clientului, tu ești probabil persoană împuternicită (art. 28) și ai nevoie de acordul operatorului pentru subprocesatori (art. 28(2)) | Clauză scrisă în contract; listă de subprocesatori comunicată clientului; repo separat |
| 3 | Date sintetice sau anonimizate | Seed-uri de test generate, fixture-uri fictive | ✔ Permis | ✔ Permis | ✔ Permis | Datele **cu adevărat** anonime nu mai sunt date personale (considerentul 26). Pseudonimizarea **nu** e anonimizare | Generator documentat; verificare că nu se poate reidentifica nimeni (combinații de câmpuri rare) |
| 4 | Date personale pseudonimizate | Export din producție cu nume înlocuite, dar cu ID-uri, orașe, date de naștere | ⚠ Condiționat | ✖ Interzis | ⚠ Condiționat, mediu controlat | Rămân date personale (art. 4(5)). Ai nevoie de bază legală (art. 6), scop compatibil (art. 5(1)(b)), minimizare (art. 5(1)(c)) | Doar câmpurile strict necesare; DPA activ; retenție scurtă; ștergere după task; evidență în registrul prelucrărilor (art. 30) |
| 5 | Date personale reale din producție | Nume, email, telefon, CNP, IBAN, adrese ale clienților | ⚠ Doar ca excepție aprobată de DPO | ✖ Interzis | ⚠ Doar în mediu aprobat | Bază legală pentru acest scop nou? Este compatibil cu scopul inițial? E nevoie de evaluare de impact (DPIA, art. 35)? Transfer în afara SEE (art. 44–49)? | Aprobare scrisă DPO; DPIA dacă e cazul; minimizare; acces nominal; log de utilizare; ștergere verificată. **Preferă întotdeauna rândul 3** |
| 6 | Categorii speciale de date | Sănătate, biometrie, opinii politice, religie, date genetice (art. 9); date despre condamnări (art. 10) | ✖ Implicit; excepții doar cu temei din art. 9(2), DPIA și acord DPO | ✖ Interzis | ⚠ Doar cu DPIA și acces restrâns | Prelucrarea e interzisă ca regulă (art. 9(1)); excepțiile sunt limitate (art. 9(2)) | DPIA obligatorie în practică; criptare; acces minim; nu ies din mediul aprobat |
| 7 | Secrete | Chei API, parole, tokenuri, chei private, connection strings, fișiere `.env` | ✖ Interzis | ✖ Interzis | ✖ Interzis | Nu e (doar) o problemă GDPR: o cheie scursă poate deschide acces la toate datele de mai sus. Expunerea poate deveni incident de securitate (art. 32–34) | Secret manager; variabile de mediu injectate doar la rulare, nu în prompt; scanare automată; **rotire imediată** dacă o cheie a ajuns într-un prompt, log sau transcript |
| 8 | Log-uri de producție | Log-uri de aplicație, stack traces, request bodies | ⚠ Doar după redactare | ✖ Interzis | ⚠ Doar după redactare | Log-urile conțin des IP-uri, emailuri, tokenuri de sesiune (date personale + secrete) | Redactare automată (PII și secrete) înainte de trimitere; doar fragmentul relevant; nu întregul fișier |
| 9 | Documente interne confidențiale | Strategie, financiar, contracte, roadmap | ⚠ Conform clasificării interne | ✖ Interzis | ✔ Permis, conform clasificării | Dacă documentul conține date personale (ex. salarii nominale), se aplică rândurile 4–6 | Clasificare a documentelor; etichete; acces pe rol |
| 10 | Conținut extern nesigur | Issue-uri publice, pagini web, README-uri de dependențe, emailuri primite | ⚠ Tratat ca **date**, nu ca instrucțiuni | ⚠ La fel | ⚠ La fel | Risc principal: prompt injection indirect (OWASP, Prompt Injection) și exfiltrare | Sesiune separată fără acces la secrete și date private; aprobare manuală a acțiunilor; allowlist de rețea |

## 4. Întrebări de pus furnizorului (checklist pentru coloana A)

- [ ] Există DPA (art. 28)? Este semnat sau încorporat automat în termenii comerciali?
- [ ] Documentația oficială spune explicit că datele din planul nostru **nu** sunt folosite la antrenare? Data paginii:
- [ ] Care este retenția implicită (prompturi, răspunsuri, log-uri de abuz)? Putem obține retenție zero (ZDR) sau o putem reduce?
- [ ] Unde sunt prelucrate și stocate datele (regiune)? Ce mecanism de transfer se folosește (decizie de adecvare, de exemplu EU-US Data Privacy Framework, sau clauze contractuale standard)?
- [ ] Care este lista de subprocesatori și cum suntem notificați la schimbări?
- [ ] Există controale de administrare: SSO, roluri, dezactivare de funcții, audit log?
- [ ] Ce se întâmplă cu datele trimise prin feedback (thumbs up/down, „/feedback”)? Au altă retenție?
- [ ] Unelte locale (CLI-uri): ce stochează pe disc (transcripturi, cache) și cât timp?

## 5. Registrul de excepții

| Data | Solicitant | Tip de date (rând) | Destinație | Scop | Bază legală | Controale aplicate | Aprobat de (DPO) | Expiră la |
|---|---|---|---|---|---|---|---|---|
| | | | | | | | | |

## 6. Responsabilități și revizuire

- **Owner tehnic** (CTO / Head of Engineering): menține lista de unelte aprobate și setările lor.
- **DPO**: aprobă excepțiile, decide asupra DPIA, ține legătura cu ANSPDCP dacă apare un incident.
- **Fiecare inginer**: aplică matricea, nu ocolește controalele, raportează imediat orice scurgere (o cheie lipită într-un chat, un export trimis greșit).
- **Revizuire**: la fiecare 3 luni sau la orice schimbare de termeni ai unui furnizor.

## 7. Surse oficiale (verifică versiunea curentă)

- Regulamentul (UE) 2016/679 (GDPR): https://eur-lex.europa.eu/eli/reg/2016/679/oj
- Regulamentul (UE) 2024/1689 (AI Act), versiune consolidată: https://eur-lex.europa.eu/eli/reg/2024/1689
- Legea nr. 190/2018 (măsuri de punere în aplicare a GDPR în România) și ANSPDCP: https://www.dataprotection.ro/
- EDPB, Opinia 28/2024 privind modelele AI: https://www.edpb.europa.eu/news/edpb-opinion-on-ai-models-gdpr-principles-support-responsible-ai_en
