# Sesiunea 5: Limbaje de Programare, Compilare și Execuție

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/it-made-easy/session-5.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
</div>

---

## Capitolul 1: Niveluri de Abstracție — De la Assembly la Limbaje de Înalt Nivel 🧱

::: info 🧠 Perspectivă
În sesiunile anterioare am coborât până la nivelul tranzistorului, am văzut cum se transformă curentul electric în biți, cum porțile logice iau decizii și cum Sistemul de Operare ține ordinea în haosul de procese care se luptă pentru CPU. Dar rămâne o întrebare esențială: **cum îi spunem noi, oamenii, unui procesor ce să facă?** Procesorul înțelege doar șiruri de 0 și 1. Noi gândim în cuvinte, idei și reguli. Între aceste două lumi s-a construit, în ultimii 75 de ani, o adevărată scară de traducere: **nivelurile de abstracție**.
:::

### 1.1 Codul Mașină — Limba nativă a procesorului

La cel mai de jos nivel, procesorul execută exclusiv **cod mașină** (Machine Code): instrucțiuni binare definite de fabricantul procesorului în așa-numitul **Set de Instrucțiuni** (ISA — Instruction Set Architecture).

- **Fiecare instrucțiune este un număr.** Primii biți reprezintă **Opcode-ul** (codul operației: „adună”, „mută”, „sari”), iar restul reprezintă **operanzii** (pe ce date lucrăm: un registru, o adresă din memorie sau o valoare).
- **Fiecare familie de procesoare are propria limbă.** Un procesor Intel/AMD vorbește **x86-64**, iar telefonul tău sau un MacBook modern vorbesc **ARM**. Codul mașină scris pentru unul nu funcționează pe celălalt.
- **Exemplu (x86):** secvența hexazecimală `B8 05 00 00 00` înseamnă pentru procesor: „Pune valoarea 5 în registrul EAX”. Pentru noi, este un șir de cifre fără niciun sens.

> 💡 Îți amintești de Ciclul Fetch-Decode-Execute din Sesiunea 1? Exact aceste numere sunt cele pe care Unitatea de Control (CU) le aduce din memorie, le decodifică și le trimite către ALU.

### 1.2 Assembly — Primul pas spre limbajul uman

În anii '40–'50, programatorii scriau direct în binar, folosind cartele perforate și întrerupătoare. Erorile erau inevitabile: un singur bit greșit și programul făcea cu totul altceva. Soluția a fost **Limbajul de Asamblare (Assembly)**.

![Foto 1 — Panoul frontal al calculatorului MITS Altair 8800 (1975)](/images/sessions/it-made-easy/photos/s5_altair8800.jpg)
<span class="image-caption">**Foto 1** — Panoul frontal al calculatorului MITS Altair 8800 (1975). Programul era introdus bit cu bit, ridicând și coborând întrerupătoarele: cod mașină în forma lui cea mai pură. Sursa: Cromemco, Wikimedia Commons, licență CC BY-SA 4.0.</span>

- **Ce este?** O reprezentare textuală, aproape 1:1, a codului mașină. Fiecare număr binar primește un nume scurt, ușor de memorat, numit **mnemonic**: `MOV` (mută), `ADD` (adună), `SUB` (scade), `JMP` (sari), `CMP` (compară).
- **Cine traduce?** Un program numit **Asamblor (Assembler)** transformă textul `MOV EAX, 5` înapoi în numerele `B8 05 00 00 00`.
- **Avantaj:** Control total asupra hardware-ului și viteză maximă.
- **Dezavantaj:** Este legat de un singur tip de procesor, este extrem de lung (pentru o operație banală ai nevoie de zeci de linii) și foarte greu de citit.

### 1.3 Limbajele de Înalt Nivel — Gândim ca oamenii, nu ca mașinile

În 1957, echipa IBM condusă de **John Backus** a lansat **FORTRAN**, primul limbaj de înalt nivel folosit pe scară largă. Ideea revoluționară: programatorul scrie formule matematice aproape naturale, iar un program special (compilatorul) se ocupă de traducerea lor în cod mașină. Puțin înainte, **Grace Hopper** construise primul compilator (A-0, 1952) și susținuse ideea, considerată atunci absurdă, că un calculator poate „înțelege” cuvinte în engleză.

![Foto 2 — Grace Hopper (1906–1992), contraamiral în U](/images/sessions/it-made-easy/photos/s5_grace_hopper.jpg)
<span class="image-caption">**Foto 2** — Grace Hopper (1906–1992), contraamiral în U.S. Navy, creatoarea primului compilator (A-0) și una dintre părințele limbajului COBOL (portret oficial, 1984). Sursa: James S. Davis / U.S. Navy, Wikimedia Commons, domeniu public.</span>

![Foto 3 — O cartelă perforată cu o singură instrucțiune FORTRAN: Z(1) = Y + W(1)](/images/sessions/it-made-easy/photos/s5_fortran_card.jpg)
<span class="image-caption">**Foto 3** — O cartelă perforată cu o singură instrucțiune FORTRAN: Z(1) = Y + W(1). În anii '60, fiecare linie de cod era o cartelă separată. Sursa: Arnold Reinhold, Wikimedia Commons, licență CC BY-SA 2.5.</span>

De atunci, scara abstracției a continuat să urce:

- **Nivel mediu — C (1972):** Apropiat de hardware (lucrează direct cu adrese de memorie prin pointeri), dar portabil între procesoare. Kernel-ul Linux și Windows sunt scrise în mare parte în C.

![Foto 4 — Dennis Ritchie (dreapta), creatorul limbajului C și co-creator al UNIX, alături de colegul său Doug McIlroy, la ceremonia Japan Prize din 2011](/images/sessions/it-made-easy/photos/s5_ritchie.jpg)
<span class="image-caption">**Foto 4** — Dennis Ritchie (dreapta), creatorul limbajului C și co-creator al UNIX, alături de colegul său Doug McIlroy, la ceremonia Japan Prize din 2011. Sursa: Denise Panyik-Dale, Wikimedia Commons, licență CC BY 2.0.</span>

- **Nivel înalt — Java, C#, Python, JavaScript:** Programatorul nu se mai gândește la registre sau adrese de memorie. Lucrează cu obiecte, liste, texte și reguli de business.
- **Nivel foarte înalt — SQL, platforme Low-Code, asistenți AI:** Spui **ce** vrei să obții, nu **cum** să fie obținut („Dă-mi toți clienții din București”).

![Fig. 1 — Piramida nivelurilor de abstracție: de la hardware-ul fizic (baza) la limbajele de înalt nivel (vârful)](/images/sessions/it-made-easy/s5/fig01_piramida_abstractie.png)
<span class="image-caption">**Fig. 1** — Piramida nivelurilor de abstracție: de la hardware-ul fizic (baza) la limbajele de înalt nivel (vârful):</span>

- **Baza (Hardware):** Tranzistori, porți logice, registre — lumea curentului electric.
- **Codul Mașină:** Instrucțiuni binare specifice fiecărui procesor (x86, ARM).
- **Assembly:** Mnemonice textuale, traduse 1:1 în cod mașină de asamblor.
- **Limbaje de nivel mediu (C):** Portabile, dar cu acces direct la memorie.
- **Limbaje de înalt nivel (Java, Python, JavaScript):** Apropiate de gândirea umană, independente de hardware.
- **Regula piramidei:** Cu cât urci mai sus, cu atât scrii mai puțin cod și ești mai productiv, dar pierzi controlul fin asupra mașinii.

### 1.4 Aceeași idee, trei limbi diferite

Să luăm o operație banală: „adună 5 cu 3 și păstrează rezultatul”.

**În Python (înalt nivel):**

```python
rezultat = 5 + 3
```

**În Assembly x86 (nivel scăzut):**

```asm
MOV EAX, 5      ; pune 5 în registrul EAX
ADD EAX, 3      ; adună 3 la valoarea din EAX
MOV [rezultat], EAX  ; copiază rezultatul în memorie
```

**În cod mașină (ce vede de fapt procesorul):**

```text
B8 05 00 00 00
83 C0 03
A3 ...
```

![Fig. 2 — Aceeași instrucțiune exprimată pe trei niveluri de abstracție](/images/sessions/it-made-easy/s5/fig02_trei_niveluri.png)
<span class="image-caption">**Fig. 2** — Aceeași instrucțiune exprimată pe trei niveluri de abstracție:</span>

- **Python:** o singură linie, lizibilă de orice om.
- **Assembly:** trei instrucțiuni care manipulează direct registrele procesorului.
- **Cod mașină:** octeții efectivi (în hexazecimal) încărcați în RAM și executați de CPU.

::: tip 💡 Analogia QualiAdept: „Construcția unei case”
Imaginează-ți că vrei să construiești o casă.

- **În cod mașină**, trebuie să-i spui fiecărui muncitor exact ce cărămidă să ridice, cu ce mână, la ce unghi și câți centimetri de mortar să pună.
- **În Assembly**, îi dai instrucțiuni scurte, dar tot cărămidă cu cărămidă: „ia cărămida”, „pune pe rând”, „treci la următoarea”.
- **Într-un limbaj de înalt nivel**, vorbești cu arhitectul: „Vreau o casă cu 3 camere, o bucătărie deschisă și o terasă spre sud.” Arhitectul (compilatorul) transformă dorința ta în mii de instrucțiuni precise pentru echipa de muncitori.

Nu mai trebuie să știi cum se zidește. Dar dacă arhitectul face o greșeală de calcul, casa ta va avea o problemă pe care nu o vei vedea în schiță.
:::

::: warning 🕵️ Ochiul de Tester: „Scurgerile” de abstracție (Leaky Abstractions)
Limbajele de înalt nivel ascund hardware-ul, dar nu îl pot face să dispară. Uneori, realitatea binară de dedesubt „se scurge” până în aplicație. Un tester bun recunoaște aceste situații:

- **Matematica cu virgulă:** În JavaScript, Python sau Java, expresia `0.1 + 0.2` nu dă `0.3`, ci `0.30000000000000004`. De ce? Pentru că numărul 0.1 nu poate fi reprezentat exact în binar (la fel cum 1/3 nu poate fi scris exact în zecimal: 0.3333...).
- **Impactul în testare:** Într-o aplicație de e-commerce sau de banking, un coș cu produse de 0.10 lei și 0.20 lei poate afișa un total greșit sau poate eșua la o comparație de tip `total == 0.3`. De aceea, sumele de bani se calculează în **bani întregi** (30 de bani în loc de 0.30 lei) sau cu tipuri speciale (`BigDecimal` în Java, `Decimal` în Python).
- **Regula de aur:** Când testezi calcule financiare, verifică mereu rotunjirile, totalurile cu multe produse și sumele cu zecimale „ciudate” (0.1, 0.2, 0.7, 1.15).
:::

::: info 🧪 Exercițiu de reflexie
Deschide consola browserului tău (F12 → tab-ul *Console*) și scrie `0.1 + 0.2`. Apoi scrie `0.1 + 0.2 === 0.3`. Ce rezultat primești? Cum ai formula un caz de test pentru un câmp „Total de plată” care să prindă acest tip de problemă înainte să ajungă la client?
:::

---

## Capitolul 2: Compilator vs. Interpretor — Traducerea în cod mașină 🔄

::: info 🧠 Perspectivă
Am stabilit că procesorul nu înțelege Python, Java sau C. Înțelege doar cod mașină. Prin urmare, orice program scris de un om trebuie **tradus** înainte de a putea fi executat. În lumea software există două mari strategii de traducere, iar alegerea dintre ele influențează viteza aplicației, modul în care apar erorile și chiar felul în care o testăm.
:::

### 2.1 Compilatorul — Traducătorul de cărți

Un **Compilator** citește **întregul** cod sursă al programului, îl analizează și produce un fișier nou, complet tradus în cod mașină: **fișierul executabil** (`.exe` pe Windows, fișiere ELF pe Linux, Mach-O pe macOS).

- **Traducerea se face o singură dată**, înainte de rulare. Ulterior, utilizatorul rulează direct executabilul, fără să mai aibă nevoie de codul sursă sau de compilator.
- **Viteză maximă la execuție:** Procesorul primește instrucțiuni native, deja optimizate.
- **Exemple de limbaje compilate:** C, C++, Rust, Go, Swift.
- **Dezavantaj:** Executabilul este legat de un anumit Sistem de Operare și de o anumită arhitectură de procesor. Un `.exe` compilat pentru Windows pe x86 nu va porni pe un Mac cu procesor ARM.

### 2.2 Etapele compilării — Ce se întâmplă „sub capotă”

Compilarea nu este o simplă traducere cuvânt cu cuvânt. Este o linie de producție cu mai multe stații:

1. **Analiza Lexicală (Lexer):** Codul este „tăiat” în bucăți elementare numite **Tokeni**. Linia `int x = 5 + 3;` devine: `int`, `x`, `=`, `5`, `+`, `3`, `;`.
2. **Analiza Sintactică (Parser):** Tokenii sunt verificați după regulile gramaticale ale limbajului și organizați într-un **Arbore de Sintaxă Abstractă (AST)**. Dacă ai uitat un `;` sau o paranteză, aici primești **Syntax Error**.
3. **Analiza Semantică:** Compilatorul verifică dacă instrucțiunile au sens: poți aduna un număr cu un text? Variabila folosită a fost declarată? Aici apar erorile de tip (**Type Error**).
4. **Optimizarea:** Compilatorul rescrie codul pentru a fi mai rapid. De exemplu, `5 + 3` devine direct `8` (operație numită *Constant Folding*), pentru că nu are rost să calculăm la fiecare rulare un rezultat care nu se schimbă niciodată.
5. **Generarea de Cod:** Se produce codul mașină pentru procesorul țintă.
6. **Link-editarea (Linker):** Bucățile de cod ale programului sunt unite cu bibliotecile externe (de exemplu, funcțiile de afișare pe ecran ale Sistemului de Operare) într-un singur executabil.

![Fig. 3 — Linia de producție a unui compilator](/images/sessions/it-made-easy/s5/fig03_pipeline_compilator.png)
<span class="image-caption">**Fig. 3** — Linia de producție a unui compilator:</span>

- **Intrare:** Codul sursă scris de programator (text).
- **Lexer → Parser → Analiză Semantică:** Verificarea și „înțelegerea” codului. Orice eroare de scriere oprește procesul aici.
- **Optimizator:** Rescrierea codului pentru viteză și dimensiune minimă.
- **Generator de cod + Linker:** Producerea fișierului executabil final, gata de rulare.

### 2.3 Interpretorul — Traducătorul simultan

Un **Interpretor** nu produce un fișier executabil. El citește codul sursă **în timpul rulării**, instrucțiune cu instrucțiune, și o execută imediat.

- **Fără pas de compilare separat:** Scrii codul și îl rulezi instantaneu. Ideal pentru scripturi, prototipuri rapide și automatizări.
- **Portabilitate:** Același script Python rulează pe Windows, Linux sau macOS, cu condiția să existe interpretorul instalat.
- **Exemple clasice:** Python, Ruby, PHP, Bash și, la origini, JavaScript.
- **Dezavantaj:** Execuția este mai lentă, pentru că traducerea se face din nou la fiecare rulare.
- **Nuanță importantă:** Interpretoarele moderne sunt mai inteligente decât par. Python, de exemplu, transformă întâi codul într-un format intermediar (*bytecode*, fișierele `.pyc`), iar motoarele JavaScript moderne (V8 din Chrome) folosesc tehnici de compilare din mers. Vom vedea în Capitolul 3 cum funcționează aceste modele hibride.

![Fig. 4 — Comparație între fluxul de lucru al unui Compilator și cel al unui Interpretor](/images/sessions/it-made-easy/s5/fig04_compilator_vs_interpretor.png)
<span class="image-caption">**Fig. 4** — Comparație între fluxul de lucru al unui Compilator și cel al unui Interpretor:</span>

- **Compilator:** Cod sursă → (traducere completă, o singură dată) → Executabil → Rulare rapidă.
- **Interpretor:** Cod sursă → (traducere + execuție linie cu linie, la fiecare rulare) → Rezultat.
- **Momentul erorilor:** Compilatorul raportează erorile **înainte** de rulare; interpretorul le descoperă **abia când ajunge** la linia problematică.

::: tip 💡 Analogia QualiAdept: „Traducătorul de carte vs. Interpretul de conferință”
- **Compilatorul** este ca un traducător care primește un roman în japoneză și petrece trei luni traducându-l integral în română. Rezultatul este o carte tipărită pe care o poți citi oricând, foarte repede, fără să mai ai nevoie de traducător. Dacă textul original avea greșeli, traducătorul le-a semnalat înainte de tipar.
- **Interpretorul** este ca un interpret simultan la o conferință internațională. Vorbitorul spune o frază, interpretul o traduce imediat în căștile tale. Nu trebuie să aștepți trei luni, dar fiecare frază trece prin traducere în timp real. Iar dacă vorbitorul spune o frază fără sens în minutul 45, vei afla abia în minutul 45.
:::

::: warning 🕵️ Ochiul de Tester: Erori la Compilare vs. Erori la Runtime
Diferența dintre cele două modele schimbă complet strategia de testare:

- **Compile-Time Errors (erori la compilare):** Într-un limbaj compilat și cu tipuri stricte (Java, C#), o greșeală de scriere sau un tip greșit de date sunt prinse **înainte** ca aplicația să pornească. Este cea mai ieftină eroare posibilă: nu ajunge niciodată la tester sau la client.
- **Runtime Errors (erori la rulare):** Într-un limbaj interpretat, o greșeală de scriere ascunsă într-o ramură `if` care se execută rar (de exemplu, doar pentru clienții din altă țară sau doar în ultima zi a lunii) va „exploda” **abia în momentul în care acea linie este executată**, posibil în producție, după luni de zile.

```python
def calculeaza_reducere(client):
    if client.tara == "RO":
        return 10
    else:
        return clietn.puncte * 0.5   # greșeală de scriere: „clietn”
```

Codul de mai sus pornește fără nicio problemă. Testele care folosesc doar clienți din România vor trece. Eroarea `NameError` apare doar la primul client străin.

- **Lecția pentru QA:** De aceea, **Code Coverage** (procentul de linii și ramuri executate de teste) este o metrică vitală. Un tester inteligent caută intenționat ramurile „rare”: alte țări, alte monede, conturi fără istoric, date limită.
- **„Merge pe calculatorul meu!”:** În limbajele compilate, verifică mereu că build-ul testat este compilat pentru platforma corectă (Windows/Linux/macOS, x86/ARM). Un bug care apare doar pe un Mac cu procesor Apple Silicon poate fi legat de compilarea pentru o altă arhitectură.
:::

::: info 🧪 Exercițiu de reflexie
Ai două aplicații: un joc video 3D, care trebuie să extragă fiecare picătură de performanță din placa video, și un script care redenumește automat 500 de fișiere din folderul tău de descărcări. Pentru care dintre ele ai alege un limbaj compilat și pentru care unul interpretat? Ce ai sacrifica în fiecare caz?
:::

---


<InteractiveChallenge id="it-s5-1" />

## Capitolul 3: Mașini Virtuale și Limbaje Hibride (JVM, CLR, Compilare JIT) ☕

::: info 🧠 Perspectivă
Am văzut dilema: compilatoarele oferă viteză, dar produc executabile legate de un singur tip de calculator; interpretoarele oferă portabilitate, dar sunt lente. În anii '90, odată cu explozia Internetului, industria avea nevoie de ambele: programe care să ruleze **oriunde** (pe orice Sistem de Operare și procesor) și totuși **rapid**. Răspunsul a fost un compromis genial: **Mașina Virtuală**.
:::

### 3.1 Java și promisiunea „Write Once, Run Anywhere”

În 1995, compania Sun Microsystems a lansat limbajul **Java** cu un slogan îndrăzneț: *„Scrie o dată, rulează oriunde”*. Secretul nu era limbajul în sine, ci modul în care era executat:

1. **Compilarea în Bytecode:** Programatorul scrie codul în fișiere `.java`. Compilatorul `javac` **nu** produce cod mașină pentru un procesor real, ci un cod intermediar numit **Bytecode**, salvat în fișiere `.class` (adesea împachetate în arhive `.jar`).
2. **Bytecode-ul este limba unui procesor imaginar.** Este un set de instrucțiuni simple, gândite pentru un calculator care nu există fizic.
3. **JVM (Java Virtual Machine):** Pe fiecare calculator real (Windows, Linux, macOS) se instalează o JVM, un program care „joacă rolul” acelui procesor imaginar. JVM-ul citește bytecode-ul și îl transformă în instrucțiuni reale pentru procesorul pe care rulează.

![Foto 5 — James Gosling, creatorul limbajului Java și al conceptului de Mașină Virtuală Java, în 2008](/images/sessions/it-made-easy/photos/s5_gosling.jpg)
<span class="image-caption">**Foto 5** — James Gosling, creatorul limbajului Java și al conceptului de Mașină Virtuală Java, în 2008. Sursa: Eugene Zelenko, Wikimedia Commons, licență CC BY-SA 4.0.</span>

Rezultatul: același fișier `.jar` rulează identic pe un laptop Windows, pe un server Linux și pe un Mac.

### 3.2 Cum arată Bytecode-ul?

Să luăm un fragment simplu de cod Java:

```java
public static void main(String[] args) {
    int a = 5;
    int b = 3;
    int c = a + b;
}
```

Dacă îl compilăm și inspectăm rezultatul cu instrumentul `javap -c`, vedem instrucțiunile pentru procesorul virtual:

```text
iconst_5      // pune constanta 5 pe stivă
istore_1      // salvează-o în variabila locală nr. 1 (a)
iconst_3      // pune constanta 3 pe stivă
istore_2      // salvează-o în variabila locală nr. 2 (b)
iload_1       // încarcă a pe stivă
iload_2       // încarcă b pe stivă
iadd          // adună ultimele două valori de pe stivă
istore_3      // salvează rezultatul în variabila nr. 3 (c)
```

Observi asemănarea cu Assembly-ul din Capitolul 1? Bytecode-ul este un fel de „Assembly universal”, care nu aparține niciunui producător de procesoare.

### 3.3 Compilarea JIT (Just-In-Time) — Turbo-ul Mașinii Virtuale

Dacă JVM-ul ar interpreta bytecode-ul instrucțiune cu instrucțiune, Java ar fi la fel de lent ca un limbaj interpretat clasic. Aici intervine marea inovație: **compilatorul JIT**.

- **Profilare în timp real:** În timp ce programul rulează, JVM-ul (implementarea HotSpot) monitorizează ce bucăți de cod sunt executate cel mai des. Acestea se numesc **Hot Spots** („puncte fierbinți”).
- **Compilare din mers:** Codul „fierbinte” (de exemplu, o metodă apelată de 10.000 de ori într-o buclă) este compilat în cod mașină nativ, optimizat exact pentru procesorul pe care rulează.
- **Reutilizare:** De la acel moment, JVM-ul nu mai interpretează acea metodă, ci execută direct varianta nativă, la viteză aproape egală cu a unui program scris în C.
- **Efectul de „încălzire” (Warm-up):** O aplicație Java este mai lentă în primele secunde sau minute după pornire, apoi accelerează pe măsură ce JIT-ul optimizează codul folosit des.

### 3.4 Familia Mașinilor Virtuale

Modelul Java a fost atât de reușit încât a devenit standard în industrie:

- **CLR (Common Language Runtime) — Microsoft .NET:** Limbajele C#, F# și VB.NET sunt compilate într-un cod intermediar numit **CIL** (Common Intermediate Language), executat apoi de CLR cu compilare JIT.
- **Limbaje „oaspete” pe JVM:** Kotlin (limbajul oficial pentru Android), Scala și Groovy sunt compilate tot în bytecode Java și rulează pe aceeași JVM.
- **Motoarele JavaScript (V8, SpiderMonkey):** În 2008, Google a lansat V8 în browserul Chrome, un motor care compilează JavaScript prin JIT. Așa a devenit posibil ca aplicații complexe (Gmail, Google Docs, Figma) să ruleze direct în browser. Același motor V8 stă la baza **Node.js**.
- **Python (CPython):** Codul este transformat în bytecode (`.pyc`) și executat de o mașină virtuală proprie.

![Fig. 5 — Fluxul de execuție al unui program Java, de la codul sursă până la procesor](/images/sessions/it-made-easy/s5/fig05_jvm_flux.png)
<span class="image-caption">**Fig. 5** — Fluxul de execuție al unui program Java, de la codul sursă până la procesor:</span>

- **Cod sursă (`.java`):** Scris de programator.
- **Compilatorul `javac`:** Produce Bytecode (`.class` / `.jar`), identic pentru toate platformele.
- **JVM-uri specifice platformei:** O JVM pentru Windows, una pentru Linux, una pentru macOS, fiecare citind același bytecode.
- **Interpretor + JIT:** Codul rar este interpretat; codul „fierbinte” este compilat în cod mașină nativ.
- **Procesorul real (x86 / ARM):** Execută instrucțiunile native generate de JIT.

::: tip 💡 Analogia QualiAdept: „Partitura și orchestra”
Un compozitor scrie o simfonie pe **partitură** (Bytecode). Partitura nu este sunet; este un limbaj universal, înțeles de orice orchestră din lume. Orchestra din București, cea din Tokyo și cea din New York (JVM-urile) citesc **aceeași partitură** și o transformă în muzică folosind instrumentele lor locale (procesorul real).

La prima repetiție, muzicienii citesc notele încet, măsură cu măsură (interpretare). Dar refrenul care se repetă de zece ori ajung să-l cânte din memorie, fără să se mai uite pe partitură (compilare JIT). Cu cât concertul avansează, cu atât orchestra sună mai fluent (warm-up).
:::

::: warning 🕵️ Ochiul de Tester: Warm-up, versiuni și „Works on my JVM”
Mașinile virtuale aduc trei capcane clasice pe care un QA trebuie să le cunoască:

- **Testele de performanță și warm-up-ul:** Dacă măsori timpul de răspuns al unui API Java imediat după pornirea serverului, vei obține valori nerealist de mari. Instrumentele profesioniste (JMeter, Gatling, k6) folosesc o **perioadă de warm-up** și ignoră primele cereri. Un raport de performanță care nu specifică dacă serverul era „încălzit” nu este concludent.
- **Nepotrivirea versiunilor:** Dacă un proiect a fost compilat cu Java 21, dar mediul de test rulează Java 17, aplicația nu va porni și vei vedea eroarea `UnsupportedClassVersionError`. În framework-urile de automatizare (Maven, Gradle), verifică mereu versiunea JDK configurată în proiect și pe agentul de CI.
- **Pauzele Garbage Collector-ului:** Mașina virtuală curăță periodic memoria (vom vedea detaliile în Capitolul 4). Uneori, aceste curățenii „îngheață” aplicația pentru câteva milisecunde. Dacă vezi în rezultatele testelor de performanță vârfuri izolate și regulate de latență, GC-ul este un suspect principal.
:::

::: info 🧪 Exercițiu de reflexie
Dacă ai Java instalat, deschide un terminal și rulează comanda `java -version`. Apoi gândește-te: un coleg îți spune că testele automate trec perfect pe laptopul lui, dar eșuează pe serverul de CI cu eroarea `UnsupportedClassVersionError`. Care este prima ipoteză pe care ai verifica-o și unde ai căuta?
:::

---

## Capitolul 4: Anatomia unui Program în Rulare — Stack și Heap 🗂️

::: info 🧠 Perspectivă
În Sesiunea 4 am văzut că Sistemul de Operare îi alocă fiecărui proces propriul spațiu de memorie, izolat de celelalte. Dar ce se întâmplă **în interiorul** acestui spațiu? Când dai dublu-click pe o aplicație, SO-ul nu aruncă pur și simplu codul în RAM la întâmplare. Memoria procesului este organizată în zone foarte clare, fiecare cu un rol precis. Dintre ele, două sunt protagoniștii vieții oricărui program: **Stack-ul** (Stiva) și **Heap-ul** (Grămada).
:::

### 4.1 Harta memoriei unui proces

Fiecare proces primește un spațiu de adrese virtual (amintește-ți de Paging din Sesiunea 2), împărțit în segmente:

- **Segmentul de Cod (Text):** Conține instrucțiunile programului (codul mașină). Este de obicei **doar pentru citire**, pentru ca programul să nu se poată rescrie singur din greșeală.
- **Segmentul de Date (Data / BSS):** Conține variabilele globale și statice, care există pe toată durata rulării programului.
- **Heap-ul:** Zona de memorie dinamică, pentru datele mari sau cu durată de viață imprevizibilă. Crește „în sus”, spre adrese mai mari.
- **Stack-ul:** Zona de memorie pentru apelurile de funcții și variabilele locale. Crește „în jos”, spre adrese mai mici, venind în întâmpinarea Heap-ului.

![Fig. 6 — Harta memoriei unui proces în execuție (de la adresele mici la cele mari)](/images/sessions/it-made-easy/s5/fig06_harta_memoriei.png)
<span class="image-caption">**Fig. 6** — Harta memoriei unui proces în execuție (de la adresele mici la cele mari):</span>

- **Text (Cod):** Instrucțiunile programului, protejate la scriere.
- **Data/BSS:** Variabile globale și statice.
- **Heap ↑:** Memorie dinamică, care crește în sus pe măsură ce programul creează obiecte.
- **Spațiu liber:** Zona tampon dintre Heap și Stack.
- **Stack ↓:** Cadrele de apel ale funcțiilor, care cresc în jos la fiecare apel nou.

### 4.2 Stack-ul (Stiva) — Memoria rapidă și disciplinată

Stack-ul funcționează după principiul **LIFO (Last In, First Out)**: ultimul element pus este primul scos.

- **Stack Frame (Cadrul de apel):** De fiecare dată când o funcție este apelată, pe stivă se adaugă un „cadru” care conține: parametrii funcției, variabilele ei locale și **adresa de întoarcere** (unde trebuie să revină procesorul după ce funcția se termină).
- **Curățenie automată:** Când funcția se termină, cadrul ei este eliminat instantaneu. Nu trebuie să ștergi nimic manual.
- **Viteză extremă:** Alocarea pe Stack înseamnă doar mutarea unui registru special al procesorului (**Stack Pointer**, amintește-ți de regiștrii din Sesiunea 1). Este cea mai rapidă formă de alocare a memoriei.
- **Limită strictă de dimensiune:** Stack-ul este mic, de regulă între **1 și 8 MB** per fir de execuție (thread). Ce se întâmplă când îl umplem? Vom vedea în Capitolul 5.
- **Ce se păstrează aici?** Variabile locale de dimensiune cunoscută: numere (`int`, `double`), valori logice (`boolean`) și **referințe** (adrese) către obiecte.

### 4.3 Heap-ul — Depozitul mare și flexibil

Heap-ul este zona în care programul păstrează datele mari sau pe cele care trebuie să „supraviețuiască” după ce funcția care le-a creat s-a terminat.

- **Alocare la cerere:** Când scrii în Java `new Client()` sau în JavaScript `{ nume: "Ana" }`, obiectul este creat în Heap. Pe Stack rămâne doar o **referință** (o săgeată, adică adresa obiectului din Heap).
- **Dimensiune mare:** Heap-ul poate ocupa gigabytes de memorie, limitat doar de RAM-ul disponibil și de configurația aplicației (ex: parametrul `-Xmx` la JVM).
- **Mai lent:** Găsirea unui bloc liber de memorie de dimensiunea potrivită este o operație mai complexă decât simpla mutare a Stack Pointer-ului.
- **Cine face curățenie?**
  - **În C și C++:** Programatorul, manual (`malloc`/`free`, `new`/`delete`). Dacă uită, memoria rămâne ocupată degeaba.
  - **În Java, C#, Python, JavaScript:** **Garbage Collector-ul** (GC), despre care am vorbit în Sesiunea 4. Acesta caută periodic obiectele din Heap către care nu mai arată nicio referință și le eliberează.

### 4.4 Stack și Heap în acțiune

Să urmărim ce se întâmplă în memorie când rulează acest cod Java:

```java
public static void main(String[] args) {
    int varsta = 30;                       // pe Stack (valoare simplă)
    Client client = new Client("Ana");     // referința pe Stack, obiectul în Heap
    salut(client);
}

static void salut(Client c) {
    String mesaj = "Bună, " + c.nume;      // referința pe Stack, textul în Heap
    System.out.println(mesaj);
}                                          // cadrul lui salut() dispare de pe Stack
```

1. Pornește `main()`: pe Stack apare cadrul lui `main`, cu variabila `varsta = 30`.
2. `new Client("Ana")`: obiectul este creat în Heap; pe Stack, variabila `client` păstrează doar adresa lui.
3. Apelul `salut(client)`: pe Stack se adaugă un nou cadru, peste cel al lui `main`. Parametrul `c` arată spre **același** obiect din Heap.
4. `salut()` se termină: cadrul lui dispare. Textul `mesaj` din Heap nu mai are nicio referință și devine „gunoi” pentru GC.
5. `main()` se termină: Stack-ul se golește, iar obiectul `Client` devine și el eligibil pentru curățenie.

![Fig. 7 — Instantaneu al memoriei în timpul execuției funcției `salut()`](/images/sessions/it-made-easy/s5/fig07_stack_heap.png)
<span class="image-caption">**Fig. 7** — Instantaneu al memoriei în timpul execuției funcției `salut()`:</span>

- **Stack (stânga):** Două cadre suprapuse: `salut()` deasupra (cu `c` și `mesaj`) și `main()` dedesubt (cu `varsta` și `client`).
- **Heap (dreapta):** Obiectul `Client{nume: "Ana"}` și textul `"Bună, Ana"`.
- **Săgețile:** Referințele de pe Stack (`client`, `c`, `mesaj`) arată spre obiectele din Heap. Două variabile diferite (`client` și `c`) arată spre același obiect.

::: tip 💡 Analogia QualiAdept: „Teancul de farfurii și depozitul cu garderobă”
- **Stack-ul** este ca un **teanc de farfurii** într-o bucătărie de restaurant. Pui farfuria curată deasupra și o iei tot de deasupra. Este rapid și ordonat, dar teancul are o înălțime maximă: dacă pui prea multe farfurii, teancul se prăbușește.
- **Heap-ul** este ca **garderoba unui teatru**. Lași haina (obiectul) la garderobă și primești un **bilețel cu număr** (referința). Bilețelul îl ții în buzunar (Stack), haina stă în garderobă (Heap). Garderoba este uriașă, dar găsirea unui cuier liber durează. Iar dacă spectatorii pierd bilețelele, hainele rămân pe cuiere până când vine angajatul de serviciu (Garbage Collector) să facă ordine.
:::

::: warning 🕵️ Ochiul de Tester: Referințe partajate și efecte secundare
Faptul că mai multe variabile pot arăta spre **același obiect** din Heap este o sursă clasică de bug-uri, inclusiv în codul de testare automată:

```javascript
const utilizatorStandard = { nume: "Ana", rol: "user" };
const admin = utilizatorStandard;   // NU este o copie! Este aceeași „haină”.
admin.rol = "admin";

console.log(utilizatorStandard.rol); // "admin" — datele originale au fost modificate!
```

- **Problema în testare:** Dacă mai multe teste folosesc același obiect de date de test (*fixture*) și unul dintre ele îl modifică, testele următoare vor primi date „murdare”. Rezultatul: **teste instabile (flaky tests)**, care trec când rulează singure și pică atunci când rulează împreună sau într-o altă ordine.
- **Soluția:** Fiecare test trebuie să-și creeze propriile date proaspete (de exemplu, folosind o funcție tip *factory* sau o copie completă cu `structuredClone()` în JavaScript).
- **Regula de aur:** Când un test pică doar în suita completă, dar trece singur, primul suspect este **starea partajată** dintre teste.
:::

::: info 🧪 Exercițiu de reflexie
Scrie în consola browserului codul de mai sus, apoi înlocuiește linia `const admin = utilizatorStandard;` cu `const admin = { ...utilizatorStandard };`. Ce se schimbă la rezultatul afișat? Ce crezi că se întâmplă de fapt în Heap în fiecare dintre cele două variante?
:::

---

## Capitolul 5: Erori Clasice la Runtime — Stack Overflow, Memory Leaks și Null Pointers 💥

::: info 🧠 Perspectivă
Acum că știm cum arată memoria unui program în rulare, putem înțelege de ce programele „cad”. Majoritatea erorilor grave de la runtime nu sunt mistere: sunt consecințe directe ale modului în care funcționează Stack-ul și Heap-ul. Trei dintre ele sunt atât de celebre încât au devenit parte din cultura IT: **Stack Overflow**, **Memory Leak** și **Null Pointer**. Pentru un tester, recunoașterea lor din primele simptome este o abilitate de mare valoare.
:::

### 5.1 Stack Overflow — Când teancul de farfurii se prăbușește

Am văzut că fiecare apel de funcție adaugă un cadru pe Stack, iar Stack-ul are o dimensiune limitată. Ce se întâmplă dacă o funcție se apelează pe ea însăși la nesfârșit?

- **Recursivitatea:** O funcție care se apelează pe sine se numește **recursivă**. Este o tehnică legitimă și elegantă, cu o condiție: trebuie să aibă un **caz de oprire** (*base case*).
- **Bug-ul:** Dacă acest caz de oprire lipsește sau nu este atins niciodată, cadrele se adaugă la infinit, până când Stack-ul se umple complet.
- **Simptomul:** Programul se oprește brusc cu `java.lang.StackOverflowError` (Java), `RangeError: Maximum call stack size exceeded` (JavaScript) sau `RecursionError` (Python).

```java
static int numaraInvers(int n) {
    System.out.println(n);
    return numaraInvers(n - 1);   // lipsește condiția „if (n == 0) return 0;”
}
```

> 💡 Știai că? Celebrul site de întrebări și răspunsuri pentru programatori, **Stack Overflow**, și-a luat numele exact de la această eroare.

### 5.2 Memory Leak — Robinetul care picură

O **scurgere de memorie** (*Memory Leak*) apare atunci când un program alocă memorie în Heap, dar nu o mai eliberează niciodată, deși nu mai are nevoie de ea.

- **În C/C++:** Programatorul uită să apeleze `free()` sau `delete`.
- **Și în limbajele cu Garbage Collector?** Da! GC-ul eliberează doar obiectele **fără nicio referință**. Dacă programul păstrează din greșeală referințe către obiecte inutile, GC-ul le consideră „încă în uz” și nu le atinge. Exemple clasice:
  - O listă-cache globală în care se adaugă date la fiecare cerere, dar din care nu se șterge niciodată nimic.
  - Event listener-e adăugate la fiecare deschidere a unei pagini într-o aplicație web de tip SPA, dar niciodată eliminate.
  - Conexiuni la baza de date sau fișiere deschise și neînchise.
- **Simptomul:** Insidios. Aplicația funcționează perfect în primele ore, dar consumul de memorie crește constant. După câteva zile, devine tot mai lentă (GC-ul lucrează din ce în ce mai mult), iar la final se prăbușește cu `OutOfMemoryError`.

![Fig. 8 — Graficul consumului de memorie în timp: aplicație sănătoasă vs. aplicație cu Memory Leak](/images/sessions/it-made-easy/s5/fig08_memory_leak.png)
<span class="image-caption">**Fig. 8** — Graficul consumului de memorie în timp: aplicație sănătoasă vs. aplicație cu Memory Leak:</span>

- **Aplicația sănătoasă (linia verde):** Un model de tip „dinte de fierăstrău”: memoria crește pe măsură ce se creează obiecte, apoi scade brusc la fiecare trecere a GC-ului, revenind mereu în jurul aceluiași nivel.
- **Aplicația cu Memory Leak (linia roșie):** Dinții de fierăstrău există, dar „podeaua” după fiecare curățenie este tot mai sus.
- **Limita maximă (linia punctată):** Când linia roșie o atinge, aplicația se oprește cu `OutOfMemoryError`.

### 5.3 Null Pointer — „Greșeala de un miliard de dolari”

O **referință** este, așa cum am văzut, o săgeată către un obiect din Heap. Dar ce se întâmplă dacă săgeata nu arată spre nimic?

- **Valoarea `null`:** Reprezintă absența unui obiect. Variabila există pe Stack, dar nu are niciun obiect asociat în Heap.
- **Eroarea:** Când programul încearcă să folosească un obiect inexistent (să-i citească un câmp sau să-i apeleze o metodă), apare celebra excepție:
  - Java: `NullPointerException` (NPE)
  - C#: `NullReferenceException`
  - JavaScript: `TypeError: Cannot read properties of null` (sau `undefined`)
  - C/C++: *Segmentation Fault*, programul este oprit forțat de Sistemul de Operare.

```java
Client client = cautaClientDupaEmail("nu.exista@test.ro");  // întoarce null
System.out.println(client.getNume());   // 💥 NullPointerException
```

> 💡 Fapt istoric: În 1965, informaticianul britanic **Tony Hoare** a introdus referința `null` în limbajul ALGOL W. În 2009, el și-a cerut public scuze, numind-o **„greșeala mea de un miliard de dolari”**, din cauza nenumăratelor bug-uri, vulnerabilități și căderi de sistem pe care le-a provocat de-a lungul deceniilor.

![Foto 6 — Sir Tony Hoare, informaticianul care a introdus referința null (1965) și a numit-o mai târziu „greșeala mea de un miliard de dolari”, fotografiat în 2011](/images/sessions/it-made-easy/photos/s5_hoare.jpg)
<span class="image-caption">**Foto 6** — Sir Tony Hoare, informaticianul care a introdus referința null (1965) și a numit-o mai târziu „greșeala mea de un miliard de dolari”, fotografiat în 2011. Sursa: Rama, Wikimedia Commons, licență CC BY-SA 2.0 FR.</span>

Limbajele moderne încearcă să rezolve problema: Kotlin și Swift diferențiază la compilare variabilele care pot fi `null` de cele care nu pot, iar Java a introdus tipul `Optional`.

::: tip 💡 Analogia QualiAdept: „Trei dezastre într-un restaurant”
- **Stack Overflow:** Un chelner primește o comandă și, pentru a o îndeplini, îi dă o comandă unui alt chelner, care dă o comandă altui chelner, și tot așa... Până când toate tăvile din restaurant sunt stivuite una peste alta și teancul se prăbușește.
- **Memory Leak:** La fiecare client, chelnerul pune pe masă un pahar nou, dar nu strânge niciodată paharele goale. După o săptămână, restaurantul este plin de pahare și nu mai încape niciun client nou.
- **Null Pointer:** Clientul îi dă chelnerului un bilețel de garderobă, dar pe bilețel nu este scris niciun număr. Chelnerul merge la garderobă, întinde mâna după haină... și apucă aerul.
:::

::: warning 🕵️ Ochiul de Tester: Cum provocăm intenționat aceste erori
Un tester nu așteaptă ca aceste erori să apară în producție. Le **provoacă** în mod controlat:

- **Vânătoarea de Null Pointers (Negative Testing):**
  - Lasă câmpurile opționale ale formularelor necompletate.
  - Trimite în API-uri JSON-uri cu câmpuri lipsă sau cu valoarea `null` explicită: `{ "nume": null }`.
  - Caută entități inexistente: un ID de produs care nu există, un client șters, o comandă fără adresă de livrare.
  - Un răspuns de tip **HTTP 500 Internal Server Error** la o astfel de cerere este, de cele mai multe ori, un NPE neprins în backend. Răspunsul corect ar fi un `400 Bad Request` sau un `404 Not Found` cu un mesaj clar.
- **Vânătoarea de Stack Overflow:** Testează structurile ierarhice sau circulare: un comentariu cu 10.000 de răspunsuri imbricate, o categorie de produse care devine propriul ei „părinte”, un JSON cu sute de niveluri de adâncime.
- **Vânătoarea de Memory Leaks (Soak / Endurance Testing):** Rulează aplicația sub o încărcare moderată, dar **constantă**, timp de ore sau zile, și monitorizează consumul de memorie (cu instrumente ca VisualVM, JConsole sau tab-ul *Memory* din Chrome DevTools). Un grafic de tip „rampă ascendentă” este semnalul clar al unei scurgeri de memorie.
:::

::: info 🧪 Exercițiu de reflexie
Deschide consola browserului și scrie: `function f() { return f(); } f();`. Ce eroare primești și câte milisecunde a durat până la „prăbușire”? Apoi gândește-te: ai testa altfel un server care trebuie să funcționeze neîntrerupt 30 de zile față de o aplicație de calculator care este închisă după fiecare utilizare? Ce tip de eroare devine mai periculos în primul caz?
:::

---


<InteractiveChallenge id="it-s5-2" />

## Capitolul 6: Ciclul de Viață al Software-ului — De la codul sursă la distribuție 🚀

::: info 🧠 Perspectivă
Am urmărit drumul unei singure instrucțiuni: de la textul scris de programator, prin compilator sau mașina virtuală, până la tranzistorii procesorului. Dar în lumea reală, un produs software nu înseamnă un singur fișier compilat o singură dată. Înseamnă milioane de linii de cod, zeci sau sute de programatori care lucrează simultan, biblioteci externe, teste, servere și actualizări livrate de mai multe ori pe zi. Cum ajunge codul de pe laptopul unui programator pe telefonul tău? Prin ceea ce numim **Ciclul de Viață al Software-ului**.
:::

### 6.1 Codul sursă și controlul versiunilor (Git)

Primul pas nu este compilarea, ci **colaborarea**.

- **Codul sursă** este stocat într-un **Repository** (depozit) gestionat de un sistem de control al versiunilor. Standardul absolut al industriei este **Git** (creat în 2005 de Linus Torvalds, același om care a creat kernel-ul Linux), găzduit de obicei pe platforme ca GitHub, GitLab sau Bitbucket.
- **Commit:** Fiecare modificare salvată primește un identificator unic, un autor, o dată și un mesaj. Astfel, istoria completă a proiectului poate fi parcursă pas cu pas, iar orice greșeală poate fi anulată.
- **Branch (ramură):** Fiecare programator lucrează la o funcționalitate nouă pe o ramură separată, fără să afecteze codul principal (`main`).
- **Pull Request / Merge Request:** Înainte ca modificările să fie unite (*merge*) în ramura principală, ele sunt verificate de colegi (*Code Review*) și de testele automate.

### 6.2 Build — Transformarea codului într-un produs

**Build-ul** este procesul automatizat care transformă codul sursă într-un pachet gata de instalat, numit **Artefact**.

- **Gestionarea dependențelor:** Aproape nicio aplicație modernă nu este scrisă de la zero. Ea folosește sute de biblioteci externe (*dependencies*), descărcate automat de instrumente precum **Maven** sau **Gradle** (Java), **npm** (JavaScript) sau **pip** (Python).
- **Compilarea:** Etapa pe care am studiat-o în Capitolele 2 și 3.
- **Împachetarea:** Rezultatul este un artefact: un fișier `.jar` sau `.war` pentru Java, un `.exe` sau `.msi` pentru Windows, un `.apk` sau `.aab` pentru Android, ori o **imagine Docker** care conține aplicația împreună cu tot mediul ei de rulare.
- **Versionarea:** Fiecare artefact primește o versiune, de obicei după standardul **Semantic Versioning** (`MAJOR.MINOR.PATCH`, ex: `2.4.1`):
  - **MAJOR:** Schimbări incompatibile cu versiunea anterioară.
  - **MINOR:** Funcționalități noi, compatibile cu versiunea anterioară.
  - **PATCH:** Corecturi de bug-uri.

### 6.3 Pipeline-ul CI/CD — Linia de asamblare automată

În trecut, o versiune nouă de software era lansată o dată la câteva luni, după o perioadă lungă și stresantă de integrare manuală. Astăzi, companii precum Amazon, Netflix sau Google livrează cod nou în producție de mii de ori pe zi. Secretul: **pipeline-ul CI/CD**.

- **CI (Continuous Integration — Integrare Continuă):** La fiecare commit sau Pull Request, un server (Jenkins, GitHub Actions, GitLab CI) descarcă automat codul, face build-ul și rulează toate testele automate. Dacă un singur test pică, „lumina devine roșie” și modificarea este blocată.
- **CD (Continuous Delivery / Deployment — Livrare / Implementare Continuă):** Artefactul validat este instalat automat în medii succesive:
  - **DEV:** Mediul de dezvoltare, actualizat constant.
  - **QA / TEST:** Mediul dedicat testerilor.
  - **STAGING (Pre-producție):** O copie cât mai fidelă a mediului real.
  - **PRODUCTION:** Mediul folosit de clienții reali.
- **Regula de aur a artefactului unic:** **Același artefact** (exact același fișier, cu aceeași versiune) este promovat din mediu în mediu. Nu se face un build nou pentru producție. Astfel, ceea ce a fost testat este exact ceea ce ajunge la client.

![Fig. 9 — Pipeline-ul CI/CD: drumul codului de la commit până la utilizatorul final](/images/sessions/it-made-easy/s5/fig09_cicd_pipeline.png)
<span class="image-caption">**Fig. 9** — Pipeline-ul CI/CD: drumul codului de la commit până la utilizatorul final:</span>

- **Commit / Pull Request:** Programatorul trimite modificarea în repository.
- **Build:** Descărcarea dependențelor, compilarea și împachetarea artefactului.
- **Teste automate:** Teste unitare → teste de integrare → teste E2E (end-to-end).
- **Quality Gates:** Verificări de acoperire a codului, de securitate și de calitate. Dacă una pică, pipeline-ul se oprește.
- **Deploy pe medii:** DEV → QA → STAGING → PRODUCTION.
- **Monitorizare și feedback:** Erorile și metricile din producție se întorc la echipă și pornesc un nou ciclu.

### 6.4 Distribuția — Cum ajunge software-ul la utilizator

Ultima etapă diferă în funcție de tipul de aplicație:

- **Aplicații web și servicii cloud:** Noul cod este instalat pe servere. Utilizatorul primește automat noua versiune la următoarea reîncărcare a paginii. Pentru a reduce riscul, echipele folosesc strategii precum:
  - **Blue-Green Deployment:** Există două medii de producție identice; traficul este mutat instantaneu de pe versiunea veche („Blue”) pe cea nouă („Green”), iar la nevoie poate fi mutat înapoi la fel de rapid.
  - **Canary Release:** Noua versiune este livrată întâi unui procent mic de utilizatori (ex: 5%). Dacă metricile sunt bune, procentul crește treptat până la 100%.
  - **Feature Flags:** Funcționalitățile noi sunt incluse în cod, dar ascunse în spatele unui „întrerupător” care poate fi activat sau dezactivat fără un nou deploy.
- **Aplicații mobile:** Artefactul este trimis către App Store (Apple) sau Google Play, unde trece printr-un proces de verificare. Utilizatorii actualizează aplicația în ritmul lor, deci în lume coexistă simultan mai multe versiuni.
- **Aplicații desktop:** Instalatoare descărcabile și mecanisme de actualizare automată (Windows Update, auto-update-ul din Chrome sau Visual Studio Code).

::: tip 💡 Analogia QualiAdept: „Fabrica de mașini”
Gândește-te la o fabrică modernă de automobile:

- **Planurile de proiectare** (codul sursă) sunt păstrate într-o arhivă centrală cu toate versiunile lor (Git). Fiecare inginer lucrează la propria piesă pe o copie a planului (branch).
- **Furnizorii externi** livrează roțile, scaunele și electronica (dependențele).
- **Linia de asamblare** (Build) transformă planurile și piesele într-o mașină completă, cu un număr de serie unic (versiunea artefactului).
- **Stațiile de control al calității** (testele automate și Quality Gates) verifică frânele, airbagurile și emisiile. Dacă o verificare eșuează, mașina este scoasă de pe linie.
- **Showroom-urile** (mediile de staging și producție) primesc **exact aceeași mașină** care a trecut testele, nu o mașină asamblată separat.
- **Rechemările în service** (hotfix-urile) apar atunci când clienții descoperă un defect scăpat de controlul calității.
:::

::: warning 🕵️ Ochiul de Tester: Locul QA în pipeline și „Shift-Left”
Ciclul de viață modern a schimbat fundamental rolul testerului:

- **Shift-Left Testing:** Cu cât un bug este descoperit mai târziu, cu atât costă mai mult. Un bug prins în timpul Code Review-ului costă câteva minute; același bug descoperit în producție poate costa zile de muncă, clienți pierduți și reputație. De aceea, testerii moderni se implică **de la început**: în analiza cerințelor, în scrierea criteriilor de acceptare și în automatizarea testelor care rulează în pipeline.
- **Testele automate sunt „paznicii” pipeline-ului:** Testele scrise de tine în Selenium, Playwright sau REST Assured rulează la fiecare commit. Un test instabil (*flaky*) care pică aleatoriu blochează întreaga echipă, iar un test care trece mereu, chiar și când aplicația are o problemă, oferă o falsă siguranță. Ambele sunt la fel de periculoase.
- **Verifică întotdeauna versiunea:** Înainte de a raporta un bug, notează **exact** versiunea artefactului și mediul în care l-ai găsit (ex: `v2.4.1-build.387`, mediul QA). Un raport de bug fără versiune îl obligă pe programator să ghicească.
- **Smoke Testing după deploy:** După fiecare instalare într-un mediu nou, un set scurt de teste critice (autentificare, căutare, plată) confirmă rapid că aplicația este funcțională, înainte de a începe testarea detaliată.
:::

::: info 🧪 Exercițiu de reflexie
Deschide pe telefon setările unei aplicații pe care o folosești zilnic (WhatsApp, aplicația băncii tale, Spotify) și caută secțiunea *Despre* (*About*). Ce număr de versiune vezi? Încearcă să-l interpretezi după regulile Semantic Versioning. Dacă ai găsi un bug în această aplicație, de ce ar fi acest număr prima informație pe care ai include-o în raport?
:::

---

::: tip 🔬 Continuă pe banc: Laboratorul Embedded & HIL
Ai văzut aici cum funcționează. În [Laboratorul Embedded & HIL](/ro/sessions/embedded-hil/syllabus) măsori și testezi aceleași lucruri pe o placă reală:

- [Sesiunea 25: ESP-IDF, compilarea și încărcarea primului program](/ro/sessions/embedded-hil/session-25)
:::

## Capitolul Bonus: Când compilarea și execuția distrug lumea — Bug-uri celebre din istoria software-ului 🐛

### 1. Racheta care a ascultat un singur caracter (Mariner 1 — 1962)

Pe 22 iulie 1962, NASA a lansat sonda **Mariner 1**, prima misiune americană către planeta Venus. La aproape cinci minute după decolare, racheta a deviat periculos de la traiectorie, iar ofițerul de siguranță a fost nevoit să o distrugă în zbor. Pierderea: aproximativ 18,5 milioane de dolari (valoare din 1962).

- **Cauza:** O greșeală de transcriere în software-ul de ghidare. În formula de calcul a vitezei lipsea o bară orizontală deasupra unui simbol (bara care indica faptul că valoarea trebuia **mediată** pentru a netezi fluctuațiile). Fără ea, software-ul a reacționat violent la variații normale și minuscule ale vitezei, trimițând comenzi de corecție complet greșite.
- **Lecția:** Compilatorul traduce **exact** ce i se spune, nu ce a vrut programatorul să spună. Codul era corect din punct de vedere sintactic, dar greșit din punct de vedere logic. Scriitorul de science-fiction Arthur C. Clarke l-a numit mai târziu „cea mai scumpă cratimă din istorie”.

![Foto 7 — Lansarea rachetei Atlas-Agena cu sonda Mariner 1 de la Cape Canaveral, pe 22 iulie 1962](/images/sessions/it-made-easy/photos/s5_mariner1.jpg)
<span class="image-caption">**Foto 7** — Lansarea rachetei Atlas-Agena cu sonda Mariner 1 de la Cape Canaveral, pe 22 iulie 1962. Câteva minute mai târziu, racheta avea să fie distrusă din cauza unei erori în software-ul de ghidare. Sursa: NASA, Wikimedia Commons, domeniu public.</span>

### 2. Linia de cod care a blocat telefoanele unei țări întregi (AT&T — 1990)

Pe 15 ianuarie 1990, rețeaua de telefonie la distanță a companiei americane **AT&T** a căzut timp de aproximativ nouă ore. Peste 50 de milioane de apeluri nu au putut fi efectuate.

- **Cauza:** O actualizare de software livrată cu câteva săptămâni înainte către cele 114 centrale telefonice ale rețelei. Programul, scris în limbajul C, conținea o instrucțiune `break` plasată greșit într-o structură `switch`, în interiorul unei bucle. Când o centrală se repornea și trimitea mesaje vecinilor, instrucțiunea făcea codul să sară peste o secțiune esențială, corupând datele. Centralele vecine se resetau la rândul lor, retrimiteau mesajele și infectau alte centrale: o reacție în lanț care a paralizat întreaga rețea.
- **Lecția:** O singură linie de cod, livrată simultan în toate sistemele, poate provoca un dezastru în cascadă. Exact acest risc îl reduc astăzi strategiile de tip **Canary Release** din Capitolul 6.

### 3. Pachetul de 11 linii care a „stricat Internetul” (left-pad — 2016)

În martie 2016, mii de proiecte JavaScript din întreaga lume, inclusiv cele ale unor companii precum Facebook și Netflix, au încetat brusc să mai poată face build.

- **Cauza:** Un programator independent, în urma unei dispute legate de numele unui alt pachet, și-a retras toate pachetele publicate în registrul **npm**. Printre ele se afla **left-pad**, o micuță bibliotecă de doar **11 linii de cod**, care adăuga spații la începutul unui text. Pachetul era folosit indirect de mii de alte biblioteci (inclusiv de instrumente populare precum Babel). Când a dispărut, orice build care avea nevoie să-l descarce a eșuat.
- **Remedierea:** Administratorii npm au luat decizia, fără precedent, de a republica pachetul. Apoi au schimbat regulile, astfel încât un pachet de care depind alte proiecte să nu mai poată fi retras atât de ușor.
- **Lecția:** Software-ul modern este o piramidă de dependențe. Aplicația ta poate fi stabilă, dar build-ul ei depinde de sute de piese scrise de alți oameni.

::: tip 💡 Analogia QualiAdept: „Turnul Jenga”
Imaginează-ți software-ul modern ca pe un turn Jenga uriaș. Piesele de sus (aplicația ta) se sprijină pe sute de piese mai mici, pe care nici măcar nu le vezi (biblioteci, compilatoare, mașini virtuale, sisteme de operare). Poți construi cel mai frumos etaj din lume, dar dacă cineva scoate o piesă mică de la bază, întregul turn se clatină.
:::

::: warning 🕵️ Ochiul de Tester: Cum previi aceste dezastre
- **Testează logica, nu doar sintaxa:** Un cod care compilează fără erori nu este un cod corect. Testele funcționale verifică dacă programul face ce **trebuie**, nu doar dacă „pornește”.
- **Testează recuperarea după erori (Resilience Testing):** Ce se întâmplă când un serviciu se repornește? Dar când primește mesaje neașteptate de la un serviciu vecin? Lecția AT&T este că problemele cele mai grave apar adesea în codul de **tratare a erorilor**, cel mai rar executat și, deci, cel mai puțin testat.
- **Fixează versiunile dependențelor:** Fișierele de tip *lock* (`package-lock.json`, `yarn.lock`, `poetry.lock`) garantează că build-ul de azi folosește exact aceleași versiuni ca build-ul de ieri. Un build care „pică singur”, fără ca nimeni să fi modificat codul, este de multe ori cauzat de o dependență actualizată sau dispărută.
:::

::: info 🧪 Exercițiu de reflexie
Dacă ai un proiect JavaScript pe calculatorul tău (de exemplu, un proiect Playwright), deschide fișierul `package.json` și numără câte dependențe sunt listate direct. Apoi deschide folderul `node_modules` și uită-te câte foldere conține. De ce crezi că diferența este atât de mare? Câți autori necunoscuți crezi că ai „angajat”, fără să știi, în proiectul tău?
:::


<InteractiveChallenge id="it-s5-3" />
