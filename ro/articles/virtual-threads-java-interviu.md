---
title: "O singură proprietate pornește virtual threads. Interviul începe după aceea."
description: "Ce se schimbă după spring.threads.virtual.enabled=true: pinning pe Java 21 față de 25, un benchmark pe JDK 25 (37,8 s față de 5,1 s), capcane cu ScopedValue și întrebările pe care le pun la interviu."
ogImage: "/images/articles/java-virtual-threads-og-ro.jpg"
---

# O singură proprietate pornește virtual threads. Interviul începe după aceea.

*Ce vreau să aud după ce pornești virtual threads, măsurat într-un mic lab pe JDK 25.*

*Publicat de George Datcu • 29 Decembrie 2026 • 9 min lectură*

---

![Copertă: spring.threads.virtual.enabled=true. O singură proprietate pornește virtual threads. Interviul începe după aceea. 37,8 s cu un pool de 20 de thread-uri față de 5,1 s cu virtual threads, JDK 25](/images/articles/java-virtual-threads-01-cover-ro.png)

Țin interviuri tehnice pentru roluri de Java și QA/Test Automation, în jur de 200 de candidați până acum. Virtual threads apar tot mai des în interviurile de Java senior, în parte pentru că în Spring Boot le pornești cu o singură linie:

```properties
spring.threads.virtual.enabled=true
```

Linia asta e partea ușoară. Ce vreau să aud e ce se întâmplă după deploy: ce a devenit mai rapid, ce nu, ce se mai poate strica și cum ți-ai da seama.

Ca să-mi verific propriile explicații, am construit un mic lab în jurul lor și l-am rulat pe JDK 25. Cifrele și graficele din articol vin din acel lab, iar mai jos spun de unde vin și ce nu dovedesc.

Dacă preferi să dai click în loc să citești, aceleași idei sunt într-o lecție interactivă gratuită (în engleză): **[Virtual threads, Java 21 → 25](https://gdatcu.github.io/career-radar-lab/lessons/java-virtual-threads/)**. Are pași animați, un simulator de throughput, un quiz și un exercițiu de interviu de 15 minute.

## Ce schimbă de fapt virtual threads, în trei rânduri

- **Blocarea devine ieftină.** Un virtual thread care așteaptă I/O își eliberează thread-ul de OS („carrierul”), iar stiva lui stă pe heap până vine răspunsul. Câțiva carrieri, implicit câte unul pe core, pot ține în lucru mii de task-uri care așteaptă. Au devenit finale în Java 21 (JEP 444).
- **Munca de CPU nu devine mai rapidă.** Dacă un task nu așteaptă niciodată, nu ai ce suprapune. Opt core-uri rămân opt core-uri.
- **Limitele din aval rămân acolo.** Limita de thread-uri era doar prima de care te loveai. Pool-ul de conexiuni la baza de date, rate limit-ul partenerului și query-ul lent așteaptă toate în spatele ei.

![Diagramă: fiecare platform thread ține un thread de OS cât așteaptă; virtual threads se parchează pe heap, iar câțiva carrieri servesc mii](/images/articles/java-virtual-threads-02-threading-models-ro.png)
*Toată ideea într-o imagine: un virtual thread care așteaptă își dă înapoi thread-ul de OS.*

Iată cum arată pas cu pas. Urmărește unde revine A.

![Diagramă în patru pași: A rulează pe carrierul 1, se parchează în timpul unui apel HTTP, carrierul 1 rulează C, A reia pe carrierul 2](/images/articles/java-virtual-threads-03-mount-unmount-ro.png)
*Un virtual thread poate relua pe alt carrier. Codul care presupune „același thread de OS” se strică fără zgomot.*

## Capcana care a ajuns în producție: pinning

Pe Java 21, un virtual thread care se bloca într-un bloc `synchronized` nu-și putea elibera carrierul. Era „pinned”, iar carrierul rămânea blocat odată cu el. Cu destule astfel de cazuri simultan, un serviciu pe virtual threads se poartă pe nesimțite ca un pool fix, de mărimea numărului de CPU-uri.

Nu a fost doar teorie. Netflix a descris servicii Spring Boot 3 pe Java 21 care nu mai serveau trafic, deși JVM-ul rămânea pornit. Patru virtual threads erau pinned în `synchronized`, fiecare așteptând același lock, pe o mașină cu exact patru carrieri. Lock-ul era deja liber. Următorul la rând să-l ia era un al cincilea virtual thread, care nu a mai primit niciodată un carrier pe care să ruleze. Un lock, patru carrieri, nimeni nu se mișcă.

![Comparație: pe JDK 21–23 toți cei patru carrieri sunt pinned și health check-ul așteaptă; pe JDK 24 și 25 thread-urile se parchează, iar carrierii rămân liberi. Încărcarea și inițializarea claselor și apelurile înapoi din cod nativ încă fac pinning](/images/articles/java-virtual-threads-04-pinning-ro.png)
*JDK 24 (JEP 491) a eliberat `synchronized`. Câteva cazuri încă fac pinning pe Java 25.*

JDK 24 a reparat cazul `synchronized` (JEP 491), iar Java 25, LTS-ul actual, include reparația. **Nu** a reparat toate cazurile. Un virtual thread încă face pinning când se blochează în timp ce o clasă e încărcată sau inițializată (inclusiv când așteaptă ca alt thread să termine inițializarea ei) sau când codul nativ apelat de el (JNI sau Foreign Function & Memory API) apelează înapoi cod Java care se blochează. Vechiul flag `-Djdk.tracePinnedThreads` a dispărut. Acum pinning-ul îl vezi cu evenimentul JFR `jdk.VirtualThreadPinned`. E activ în setările implicite JFR, cu un prag de 20 ms, deci apare imediat ce pornești o înregistrare (de exemplu cu `-XX:StartFlightRecording`).

## Ce am văzut când l-am construit

Lab-ul e un agregator de prețuri: 1.000 de produse, 3 furnizori, fiecare apel durează între 100 și 400 ms (simulat cu `sleep`, deci măsoară așteptarea, nu comportamentul real al rețelei). Furnizorul B acceptă cel mult 50 de apeluri simultan. Rularea a fost pe OpenJDK 25.0.5.1, într-o mașină virtuală în cloud.

**Pool fix de 20 de platform threads: 37.805 ms. Virtual threads cu B limitat la 50: 5.102 ms.** Adică de 7,4 ori mai rapid.

![Grafic cu bare: pool fix 37,8 s, virtual threads 5,1 s, limita teoretică 5,0 s](/images/articles/java-virtual-threads-05-benchmark-ro.png)
*Măsurat pe JDK 25. Bara hașurată e cel mai bun rezultat posibil pentru orice design, cu furnizorul B limitat la 50.*

Înainte să o spună cineva în comentarii: un pool de vreo 150 de platform threads, plus același `Semaphore`, ar ajunge și el aproape de 5 secunde. Am rulat o simulare care reproduce exact rularea mea de 37,8 secunde: cu 150 de platform threads obții 5,3 secunde, cu 100 obții 7,8, cu 50 obții 15. Fiecare thread care așteaptă permisiunea furnizorului B ține ocupat un platform thread, deci numărul potrivit depinde de limita lui B, de latența lui B și de traficul tău, și se schimbă când se schimbă oricare dintre ele. Câștigul nu e că virtual threads sunt mai rapide. E că nu a trebuit să aleg eu 150. Cu virtual threads, mărimea pool-ului nu mai e un buton de reglat, iar ce îți rămâne de urmărit e limita reală: furnizorul B.

Ce nu am măsurat: memoria, CPU-ul și GC-ul. Un benchmark bazat pe `sleep` nu ți le poate arăta, iar în producție acolo stă de obicei răspunsul la „ce a devenit mai lent”.

**Plafonul nu erau thread-urile.** Furnizorul B procesează 1.000 de apeluri de 250 ms în medie, câte 50 odată, deci limita minimă e de aproximativ 5.000 ms (legea lui Little). Rularea a ieșit cu circa 2% peste ea. Odată ce thread-urile nu mai sunt limita, limita devine dependența cea mai constrânsă. B nu e mai lent decât A sau C. Doar acceptă cele mai puține apeluri simultan.

![Grafic: limita minimă a lotului scade de la 25 s la un plafon de 10 la 1,25 s la 200; valoarea măsurată de 5,1 s stă pe curbă la 50; cele 37,8 s ale pool-ului fix sunt o linie punctată deasupra](/images/articles/java-virtual-threads-06-bottleneck-ro.png)
*Crește plafonul lui B și limita scade. Păstrează-l, și oricâte thread-uri ai adăuga nu ajută. (Model, cu cele două puncte măsurate.)*

**Plafonul s-a respectat exact.** Numărul maxim de apeluri simultane la B a fost 50, impus cu un `Semaphore`, nu cu un pool de 50 de virtual threads.

**Pinning-ul a apărut și pe Java 25.** Am plantat o capcană: un catalog de prețuri al cărui inițializator static doarme 100 ms. Primele apeluri care l-au atins, pe virtual threads, au produs 4 evenimente pinned. Când am mutat încărcarea lentă din inițializatorul static, au ajuns la zero.

![Output JFR cu patru evenimente jdk.VirtualThreadPinned și un grafic: 4 evenimente pinned cu capcana, 0 după reparație](/images/articles/java-virtual-threads-07-jfr-pinning-trap-ro.png)
*Output JFR real din rularea lab-ului. Inițializarea claselor încă face pinning pe Java 25.*

Încă un lucru pe care lab-ul l-a făcut concret: un `ScopedValue` (final în Java 25, JEP 506) legat de apelant **nu** e văzut de task-urile trimise unui `ExecutorService`. Doar subtask-urile create cu fork într-un `StructuredTaskScope` îl moștenesc, iar acest API e încă în preview în Java 25. Dacă după o migrare îți dispare din loguri id-ul cererii sau al tenantului, verifică asta mai întâi.

![Diagramă: un task de executor vede ScopedValue ca nelegat; subtask-urile StructuredTaskScope văd req-42](/images/articles/java-virtual-threads-08-scopedvalue-ro.png)
*Ambele rulează pe virtual threads noi. Doar unul moștenește valoarea.*

## Ce nu mă mai impresionează

- **„Am pornit virtual threads și a devenit mai rapid.”** Mai rapid la ce, măsurat cum, și ce a devenit mai lent?
- **„Java 24 a reparat pinning-ul, deci `synchronized` e în regulă peste tot.”** A reparat o cauză. Le poți numi pe cele rămase și cum le-ai prinde?
- **Un pool de virtual threads folosit ca să limiteze apelurile.** Merge, oarecum, dar îmi arată că limita și thread-urile s-au amestecat. Virtual threads sunt făcute să fie create per task și aruncate. Limita ține de resursă, deci ar trebui impusă de un `Semaphore` sau de pool-ul de conexiuni al clientului.

## Întrebările pe care le pun

Le păstrez generale, dar sunt de felul celor pe care le folosesc:

1. **„Explică-mi ce se întâmplă când un virtual thread apelează un client HTTP blocant.”** Un răspuns bun acoperă parcarea, mutarea stivei pe heap, întoarcerea carrierului în pool și faptul că thread-ul poate relua pe alt carrier.
2. **„Ai pornit virtual threads, throughput-ul s-a triplat în testul de load, iar p99 în producție a crescut. Unde te uiți?”** Vreau să aud „s-a mutat bottleneck-ul”: un pool de conexiuni la baza de date, ascuns până atunci în spatele celor 200 de thread-uri Tomcat, e lovit acum de mii de cereri. Mărimea maximă implicită a pool-ului HikariCP e 10. Apoi: ce metrici sau ce thread dump ar confirma asta.
3. **„Ce mai face pinning unui virtual thread pe Java 25?”** Încărcarea și inițializarea claselor, codul nativ care apelează înapoi cod Java blocant, plus cum le-ai detecta cu JFR.
4. **„Cum ai demonstra, într-un test, că limita ta de concurență se respectă?”** Cei care au testat concurență vorbesc despre numărarea apelurilor în lucru și verificarea maximului, și despre limite de timp destul de largi ca testul să nu pice aleatoriu pe un runner CI lent.

## Pentru inginerii QA

E și un subiect de QA. „E mai rapid cu virtual threads” e o afirmație, iar afirmațiile au nevoie de teste.

![Cinci verificări: rulează pe un virtual thread, task-urile în așteptare se suprapun, limita se respectă, fără pinning, contextul ajunge în fiecare log](/images/articles/java-virtual-threads-09-five-checks-ro.png)
*Un tester care poate scrie aceste cinci verificări e deja înainte în conversația asta.*

## Cum te pregătești în două ore

Citind despre virtual threads nu vei avea răspunsuri pentru întrebările 2 și 4. Construind ceva, da.

Lab-ul e gratuit: **[gdatcu/lab02-price-aggregator](https://github.com/gdatcu/lab02-price-aggregator)** (Maven, JDK 25, JUnit 5; în engleză). Majoritatea testelor pornesc roșii intenționat. Le faci să treacă fără să le modifici: virtual threads, limita cu `Semaphore`, id-ul cererii prin `ScopedValue`, o sondă JFR care trebuie să găsească capcana de pinning și o extensie opțională cu `StructuredTaskScope`.

Înainte să scrii cod, [lecția vizuală](https://gdatcu.github.io/career-radar-lab/lessons/java-virtual-threads/) te ghidează prin tot. Poți parcurge singur montarea, pas cu pas:

![Captură din lecția live: montare și demontare pas cu pas, pasul 3 din 8](/images/articles/java-virtual-threads-10-lesson-mount.png)
*Din [lecția interactivă](https://gdatcu.github.io/career-radar-lab/lessons/java-virtual-threads/) gratuită de pe site-ul meu Career Radar & Lab (în engleză).*

...și te poți juca cu un model de throughput ca să vezi unde virtual threads nu mai ajută:

![Captură din lecția live: simulator de throughput cu glisoare pentru task-uri, așteptare, CPU și mărimea pool-ului](/images/articles/java-virtual-threads-11-lesson-simulator.png)
*Un model interactiv, pentru învățare, nu măsurătoarea de mai sus. Crește „CPU per task” și avantajul dispare.*

Se încheie cu un exercițiu de interviu de 15 minute, cu cronometru și note de la 1 la 4 pe fiecare parte, ca într-un formular de feedback după un interviu tehnic:

![Captură din lecția live: exercițiu de interviu de 15 minute, în patru părți](/images/articles/java-virtual-threads-12-lesson-drill.png)
*Code review, incident în producție, design, întrebări rapide. Ghidul de notare apare când se oprește cronometrul.*

Cea mai utilă parte pentru un interviu e întrebarea din README-ul de la finalul lab-ului: cât de aproape ai ajuns de minimul teoretic și ce explică diferența?

## Ce să reții

- Virtual threads fac așteptarea ieftină. Nu fac calculul mai rapid și nu îți ridică limitele din aval.
- Java 24 a eliminat pinning-ul din `synchronized`. Încărcarea claselor, inițializarea claselor și apelurile înapoi din cod nativ încă fac pinning, iar JFR le arată.
- Limitează resursele cu un `Semaphore` sau cu pool-ul clientului, nu cu un pool de virtual threads.
- `ScopedValue` nu trece singur în task-urile de executor.
- Cel mai bun răspuns la interviu e o cifră pe care ai măsurat-o și un bottleneck pe care îl poți numi.

## Concluzie

Ca să pornești virtual threads îți trebuie o singură proprietate. Interviul e despre cât de bine explici ce s-a schimbat.

Developeri Java și intervievatori: care e primul lucru pe care îl verificați după ce porniți virtual threads?

## Surse

- [JEP 444: Virtual Threads (final în JDK 21) – OpenJDK](https://openjdk.org/jeps/444)
- [JEP 491: Synchronize Virtual Threads without Pinning (JDK 24) – OpenJDK](https://openjdk.org/jeps/491)
- [JEP 506: Scoped Values (final în JDK 25) – OpenJDK](https://openjdk.org/jeps/506)
- [JEP 505: Structured Concurrency, Fifth Preview (JDK 25) – OpenJDK](https://openjdk.org/jeps/505) și [JEP 525, Sixth Preview (JDK 26)](https://openjdk.org/jeps/525)
- Netflix Technology Blog, „Java 21 Virtual Threads – Dude, Where's My Lock?”, 29 iul. 2024 (sursa primară). Rezumat: InfoQ, „Netflix Adopts Virtual Threads: a Case Study on Performance and Pitfalls”, aug. 2024.
- InfoQ, „Virtual Threads after JDK 24: What Changed for Production Java”, iul. 2026 (cazurile de pinning rămase, detectarea cu JFR).
- Măsurători din lab: [gdatcu/lab02-price-aggregator](https://github.com/gdatcu/lab02-price-aggregator), rulat pe OpenJDK 25.0.5.1, 29 dec. 2026. Latență simulată; un benchmark didactic, nu unul de producție. Cifrele pentru mărimile de pool: simulare cu evenimente discrete a aceluiași workload, calibrată pe rulările măsurate. Toate graficele și diagramele: ale mele, din aceste surse și din acea rulare.
- Lecția interactivă (în engleză): [Virtual threads, Java 21 → 25](https://gdatcu.github.io/career-radar-lab/lessons/java-virtual-threads/)

<ArticleInteractions />
