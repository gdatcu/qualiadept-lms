---
title: "AI-ul nu a micșorat QA-ul. L-a făcut mai mare."
description: "AI-ul scrie cod tot mai bun, dar mult mai mult decât putem verifica. Descoperă de ce a crescut munca de verificare, cum un test generat din cod poate fixa un bug și ce înseamnă asta pentru rolul de QA."
ogImage: "/images/articles/ai-didnt-shrink-qa-og.jpg"
---

# 🔍 AI-ul nu a micșorat QA-ul. L-a făcut mai mare.

*(Și nu sunt sigur că asta e o veste bună pentru testeri.)*

*Publicat de comunitatea QualiAdept • 27 Noiembrie 2026 • ⏱️ 8 min lectură*

![AI-ul nu a micșorat QA-ul. L-a făcut mai mare. – Decalatul de verificare și Oracle Problem](/images/articles/ai-didnt-shrink-qa-hero.jpg)
<span class="image-caption">Fig. 1 — AI-ul generează cod la un volum fără precedent, dar un test verde derivat din implementare poate ascunde un bug subtil de specificație</span>

---

*„Dacă AI-ul scrie codul și testele, mai avem nevoie de atâția testeri?”*

Aud întrebarea asta din ce în ce mai des. O pun juniorii când se întreabă dacă mai merită să intre în QA. O pun managerii când își planifică bugetul pe anul viitor.

Recunosc ceva din start: am început articolul ăsta cu concluzia deja decisă. Lucrez în QA și intervievez oameni pentru QA, deci evident că vreau ca răspunsul să fie „da, încă aveți nevoie de noi”. Așa că am încercat să-mi pun propria teză sub presiune, inclusiv cu date care nu-mi plac. Le găsești în secțiunea **Unde aș putea să greșesc**.

Iată teza, cât mai precis formulată: **AI-ul a crescut volumul muncii de verificare.** Nu pentru că scrie cod prost — scrie cod tot mai bun în fiecare an. Ci pentru că scrie mult mai mult decât poate citi oricine cu atenție. Dacă asta înseamnă automat și mai mulți *testeri* e o altă întrebare, și nu o să pretind că știu răspunsul.

---

## 📊 1. Paradoxul: mai mult cod, aceeași viteză de livrare

[Faros AI](https://www.faros.ai/blog/key-takeaways-from-the-dora-report-2025) a analizat telemetria de la peste 10.000 de developeri. Cu asistenți AI, developerii au finalizat cu **21% mai multe task-uri** și au făcut merge la cu **98% mai multe pull request-uri**. Metricile de livrare la nivel de organizație au rămas neschimbate.

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 16px; margin: 24px 0;">
  <div style="background: rgba(99, 102, 241, 0.1); border: 1px solid rgba(99, 102, 241, 0.35); border-radius: 14px; padding: 18px;">
    <div style="font-size: 2rem; font-weight: 800; color: #38bdf8; line-height: 1.1;">+98%</div>
    <div style="font-weight: 700; margin-top: 6px;">mai multe PR-uri</div>
    <div style="font-size: 0.85rem; opacity: 0.8; margin-top: 4px;">Și <strong>+21%</strong> task-uri finalizate, dar livrarea la nivel de organizație a rămas plată (Faros AI, 10.000+ devs).</div>
  </div>
  <div style="background: rgba(168, 85, 247, 0.1); border: 1px solid rgba(168, 85, 247, 0.35); border-radius: 14px; padding: 18px;">
    <div style="font-size: 2rem; font-weight: 800; color: #c084fc; line-height: 1.1;">66%</div>
    <div style="font-weight: 700; margin-top: 6px;">frustrarea „aproape corect”</div>
    <div style="font-size: 0.85rem; opacity: 0.8; margin-top: 4px;">Principala problemă cu AI; <strong>45%</strong> spun că debugging-ul pe cod AI durează mai mult (Stack Overflow 2025).</div>
  </div>
  <div style="background: rgba(244, 63, 94, 0.1); border: 1px solid rgba(244, 63, 94, 0.35); border-radius: 14px; padding: 18px;">
    <div style="font-size: 2rem; font-weight: 800; color: #fb7185; line-height: 1.1;">~38%</div>
    <div style="font-weight: 700; margin-top: 6px;">rată de vulnerabilități</div>
    <div style="font-size: 0.85rem; opacity: 0.8; margin-top: 4px;">În scădere de la 44%, dar peste o treime din task-urile AI încă introduc probleme de securitate (Veracode 2026).</div>
  </div>
</div>

Dacă se scrie mai mult cod, dar nimic nu se livrează mai repede, timpul se duce undeva. Se duce în review, testare, debugging și *„stai puțin, de ce face asta?”*.

Raportul [DORA 2025](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report) numește AI-ul un **amplificator**. Face echipele puternice mai puternice și face problemele echipelor cu dificultăți mult mai vizibile. Fără sisteme solide de control (testare automată robustă, version control matur, bucle rapide de feedback), un volum mai mare de schimbări înseamnă mai multă instabilitate.

Matematica e simplă. O echipă care deschidea 20 de PR-uri pe săptămână deschide acum 40. Dacă capacitatea de verificare nu s-a schimbat, se întâmplă unul din două lucruri: fiecare PR primește jumătate din atenție, sau se formează o coadă.

---

## 🐛 2. „Aproape corect” este cel mai scump bug

Un bug care face aplicația să crape e ieftin: îl vezi imediat și îl repari. Bug-ul scump arată corect, trece de review, trece de testele existente și calculează totalul greșit în 3% din cazuri.

În [Stack Overflow Developer Survey 2025](https://www.infoworld.com/article/4031673/ai-use-among-software-developers-grows-but-trust-remains-an-issue-stack-overflow-survey.html), cea mai mare frustrare a developerilor legată de AI (**66%** dintre respondenți) a fost exact asta: soluții *„aproape corecte, dar nu chiar”*. **45%** au spus că debugging-ul pe cod generat de AI le ia mai mult timp. În [2026](https://survey.stackoverflow.co/2026/ai/data), **83%** folosesc cel puțin un tool AI, iar aproape jumătate au încredere în el doar când pot verifica rezultatul. Doar **6,6%** au încredere în AI pentru decizii importante.

Și securitatea are nevoie de verificare. În [raportul Veracode 2026](https://www.veracode.com/blog/2026-genai-code-security-report-ai-risk/), aproximativ **44%** dintre task-urile de generare de cod cu AI au introdus o vulnerabilitate cu risc. În [actualizarea din toamnă](https://www.veracode.com/blog/fall-2026-genai-code-security/), procentul a scăzut la circa **38%**. E un progres real, dar peste o treime din cazuri încă au nevoie de cineva care să prindă problema.

![Decalajul de Verificare AI: Volumul Crește, Încrederea și Livrarea Nu](/images/articles/verification-gap-chart-ro.svg)
<span class="image-caption">Fig. 2 — Volumul de cod și PR-uri crește masiv cu AI, în timp ce livrarea rămâne plată, iar bug-urile „aproape corecte” și vulnerabilitățile mențin presiunea pe verificare</span>

---

## 🧠 3. Problema nu e că AI-ul e prost. Ci că nu știe ce ar trebui să facă sistemul.

Aș putea să-ți arăt un test generat care face doar `assertNotNull(total)`. Ar fi ușor — și nedrept: modelele bune scriu teste mult mai bune de atât. Problema reală e mai subtilă.

Specificația spune: *„Comenzile de minimum 100 lei primesc 10% reducere.”* Implementarea:

```java
public BigDecimal calculateTotal(Order order) {
    BigDecimal subtotal = order.items().stream()
        .map(i -> i.price().multiply(BigDecimal.valueOf(i.quantity())))
        .reduce(BigDecimal.ZERO, BigDecimal::add);

    if (subtotal.compareTo(DISCOUNT_THRESHOLD) > 0) {   // bug: "minimum 100" înseamnă >=
        subtotal = subtotal.multiply(new BigDecimal("0.90"));
    }
    return subtotal.setScale(2, RoundingMode.HALF_UP);
}
```

Îi dai clasa unui AI și îi ceri teste. Primești teste bune, cu nume clare, valori concrete și chiar un caz de limită:

```java
@Test
void appliesDiscountAboveThreshold() {
    Order order = orderOf(item("book", 3, "50.00"));   // 150.00
    assertThat(pricingService.calculateTotal(order)).isEqualByComparingTo("135.00");
}

@Test
void noDiscountAtExactly100() {
    Order order = orderOf(item("book", 2, "50.00"));   // 100.00
    assertThat(pricingService.calculateTotal(order)).isEqualByComparingTo("100.00");
}
```

> [!WARNING]
> **Testul fixează bug-ul în cod.** Al doilea test e periculos tocmai pentru că e precis. Valoarea așteptată a fost derivată din cod, nu din specificație. Testul nu prinde bug-ul — **îl fixează** și îl etichetează drept comportament dorit, chiar în numele testului.

Mutation testing-ul nu te salvează aici. **[PIT](https://pitest.org/)** (standardul pentru Java/JVM) modifică intenționat codul și verifică dacă testele observă. Dacă schimbă `>` în `>=`, `noDiscountAtExactly100` pică, deci mutantul e „omorât” și scorul tău arată excelent. Exact tool-ul pe care l-aș fi recomandat ca soluție îți spune că suita e solidă.

Testul corect pornește din specificație:

```java
@Test
void appliesDiscountAtExactly100() {   // "minimum 100" => 100 primește reducerea
    Order order = orderOf(item("book", 2, "50.00"));
    assertThat(pricingService.calculateTotal(order)).isEqualByComparingTo("90.00");
}
```

> [!IMPORTANT]
> **Oracle Problem:** De unde știi care este rezultatul corect? Un model care vede doar codul nu are de unde să știe. Problema nu dispare pe măsură ce modelele devin mai bune, atâta timp cât intenția nu e scrisă nicăieri.

![Oracle Problem: De ce un test verde poate fixa un bug în cod](/images/articles/oracle-problem-flow-ro.svg)
<span class="image-caption">Fig. 3 — Testele AI derivate din cod trec de mutation testing (PIT) în timp ce fixează bug-ul, pe când testele derivate din specificație îl prind imediat</span>

PIT rămâne foarte util pentru o altă problemă: să găsești teste care nu verifică nimic. Adaugă-l ca quality gate pe modulele critice:

```xml
<configuration>
  <targetClasses><param>com.shop.pricing.*</param></targetClasses>
  <mutationThreshold>70</mutationThreshold>
</configuration>
```

```bash
mvn test-compile org.pitest:pitest-maven:mutationCoverage
```

Ține minte doar ce măsoară: dacă testele tale observă schimbările din cod. Nu măsoară dacă testele tale au dreptate.

---

## ⚖️ 4. Unde aș putea să greșesc

Iată datele care nu îmi susțin teza:

- **AI-ul se îmbunătățește rapid.** În actualizarea Veracode din toamna lui 2026, rata medie de trecere la securitate a urcat de la 56% la 62%, iar cele mai bune modele ajung la 73%. Ce scriu azi despre calitate s-ar putea să nu mai fie valabil peste un an.
- **AI-ul și verifică, nu doar produce.** Meta a descris un sistem ([ACH](https://arxiv.org/abs/2501.12862)) în care LLM-urile generează defecte simulate pentru un obiectiv specific, precum confidențialitatea, și apoi generează teste care le prind. Inginerii au acceptat 73% dintre testele generate. Agentul [Big Sleep](https://projectzero.google/2024/10/from-naptime-to-big-sleep.html) al Google a găsit o vulnerabilitate reală, exploatabilă, în SQLite, care a fost reparată în aceeași zi.
- **Sursele mele au interese.** Faros vinde analytics pentru inginerie, Veracode vinde scanare de securitate, iar unele articole despre „tendințe în testare” vin de la companii care vând echipe de inginerie. Și eu am un interes: lucrez în QA.
- **Mai multă muncă de verificare nu înseamnă automat mai mulți oameni de QA.** Munca ar putea fi absorbită de developeri care lucrează cu agenți, fără un rol separat de tester. Sincer, acesta e scenariul care mă îngrijorează.
- **Paradoxul productivității poate fi temporar.** Poate echipele încă își adaptează procesele, iar în doi ani livrarea chiar va fi mai rapidă.

Ce rămâne după toate astea? Volumul de lucruri de verificat continuă să crească, iar *oracle problem* nu dispare cu modele mai bune. Cineva trebuie să știe ce înseamnă „corect”. Nu există însă nicio garanție că acel cineva va purta titlul de *QA Engineer*.

---

## 🧭 5. Încotro se mută munca de verificare

![Încotro Se Mută Munca de Verificare în Era AI](/images/articles/verification-shift-map-ro.svg)
<span class="image-caption">Fig. 4 — Cinci direcții cu impact ridicat unde munca umană de verificare aduce cea mai mare valoare</span>

- **Specificarea intenției.** Criterii de acceptare clare, exemple concrete, specificații executabile. AI-ul poate scrie testele, dar are nevoie de cineva care să-i spună ce înseamnă „corect”.
- **Risc înainte de coverage.** Prima întrebare devine: *ce se întâmplă dacă asta e greșit?* Codul care taxează clienții primește teste serioase. Un ecran intern de setări primește foarte puține.
- **Review pe teste la fel ca pe cod.** Pentru fiecare test generat, întreabă de unde a venit valoarea așteptată: din specificație sau din implementare?
- **Quality gates în CI:** mutation score, SAST, contract tests.
- **Testarea funcționalităților AI în sine**, cu evals, date de test adversariale și verificări pe traiectoria unui agent, nu doar pe răspunsul lui final.

---

## 🎯 6. Ce le-aș spune managerilor și candidaților

- **Managerilor:** nu tăiați capacitatea de verificare doar pentru că *„AI-ul scrie testele acum”*. Cine face verificarea (un rol QA, developerii, agenții) e o decizie de organizare. Faptul că cineva își asumă ownership-ul ei nu e negociabil.
- **Candidaților:** nu pariați pe a fi omul care scrie teste. Oricine poate face asta acum. Ca interviewer, caut omul care vede testul de mai sus și întreabă imediat: *„De unde știm că la 100 nu se aplică reducerea?”*

---

## 🛠️ Exercițiul tău pentru săptămâna asta

Alege 5 teste generate de AI din proiectul tău. Pentru fiecare:

1. Află de unde a venit valoarea așteptată: **din specificație sau din cod?**
2. Strică intenționat codul testat: schimbă un `>` în `>=` sau returnează o valoare hardcodată.
3. Rulează testul. **A picat?**

Spune-mi în comentarii ce ai găsit, mai ales dacă testele tale au rezistat și mi-au demontat teza.

---

## 📌 Concluzii cheie

- AI-ul a crescut munca de verificare, chiar dacă scrie cod mai bun, pentru că scrie mult mai mult cod.
- Cel mai periculos cod generat nu e codul greșit. E codul **„aproape corect”**.
- Un test generat din implementare poate fixa un bug în loc să-l prindă și să treacă inclusiv de mutation testing.
- Valoarea umană se mută spre definirea a ceea ce înseamnă „corect”: specificații, risc, review, ownership.
- Mai multă muncă de verificare nu garantează mai multe joburi de QA. Rolul se schimbă, iar cine nu se schimbă odată cu el rămâne în urmă.

---

## Concluzie

Nu cred că AI-ul e prost la testare. Cred că e foarte bun la a face ce i se cere, și nu are cum să știe ce *ar fi trebuit* să i se ceară. **Exact în diferența asta stă încă munca noastră.**

La voi în echipă cum arată lucrurile: munca de verificare a crescut, a scăzut sau doar s-a mutat la alți oameni? 👇

---

### Surse

1. [Faros AI — *DORA Report 2025 Key Takeaways*](https://www.faros.ai/blog/key-takeaways-from-the-dora-report-2025)
2. [Google Cloud — *Announcing the 2025 DORA Report*](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report)
3. [DORA — *2025 State of AI-assisted Software Development* (PDF)](https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf)
4. [InfoWorld — *AI use among software developers grows, but trust remains an issue (2025 Stack Overflow Survey)*](https://www.infoworld.com/article/4031673/ai-use-among-software-developers-grows-but-trust-remains-an-issue-stack-overflow-survey.html)
5. [Stack Overflow — *2026 Developer Survey Press Release (AI Trust Conditional)*](https://try.stackoverflow.co/company/press/archive/stack-overflow-annual-developer-survey-ai-trust-conditional)
6. [Stack Overflow Developer Survey 2026 — AI Data](https://survey.stackoverflow.co/2026/ai/data)
7. [Veracode — *2026 GenAI Code Security Report*](https://www.veracode.com/blog/2026-genai-code-security-report-ai-risk/)
8. [Veracode — *Fall 2026 GenAI Code Security Update*](https://www.veracode.com/blog/fall-2026-genai-code-security/)
9. [Meta — *Mutation-Guided LLM-based Test Generation at Meta* (arXiv)](https://arxiv.org/abs/2501.12862)
10. [Google Project Zero — *From Naptime to Big Sleep*](https://projectzero.google/2024/10/from-naptime-to-big-sleep.html)
11. [PIT Mutation Testing](https://pitest.org/)

<ArticleInteractions />
