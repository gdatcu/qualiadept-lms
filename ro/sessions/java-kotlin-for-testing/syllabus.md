# **Java vs. Kotlin pentru Testare Automată: Paralelă Practică & Ecosistemul JVM** <Badge type="tip" text="Gratuit" />

::: tip 🎁 Curs 100% Gratuit
Toate sesiunile și laboratoarele interactive Java & Kotlin din browser sunt **complet gratuite**, fără cont și fără card. Poți începe studiul imediat.
:::

- ☕ **Java 21 LTS** vs 🟣 **Kotlin 2.0**
- 🎯 **Nivel:** Începător / Intermediar (QA Manual spre QA Automation & Arhitectură Testare)
- ⏱️ **Durată:** 8 Sesiuni Exhaustive
- 💻 **Focus:** Fiecare concept și provocare se rezolvă de două ori — în Java și în Kotlin, cu IDE & compilator interactiv integrat în browser!

---

## **🎯 De ce o Paralelă Java vs. Kotlin pentru QA?**

Ecosistemul **JVM (Java Virtual Machine)** este fundamentul absolut al testării automate enterprise la nivel mondial:
- **Selenium WebDriver**, **Playwright for Java**, **RestAssured**, **Appium**, **TestNG**, **JUnit 5** și **Kotest** rulează toate pe JVM.
- Timp de două decenii, **Java** a fost standardul industrial indubitabil. Însă în ingineria modernă de calitate, **Kotlin** a revoluționat productivitatea prin **concizie extremă, Null Safety la nivel de compilator, eliminarea codului boilerplate și suport nativ pentru DSL-uri de testare fluente**.
- Deoarece Java și Kotlin au **interoperabilitate 100% binară**, poți folosi biblioteci Java într-un proiect Kotlin și invers, fără overhead.

Acest curs te învață să gândești ca un adevărat inginer JVM: vei înțelege **cum se traduce fiecare linie de cod în ambele limbaje**, care sunt avantajele fiecăruia și cum să alegi unealta optimă pentru proiectele tale de testare!

---

## **📅 Structura Curriculei (Syllabus)**

### **Modulul 1: Fundamentele Limbajelor & Sintaxă Comparată**

*4 Sesiuni | De la Hello World la OOP & Null Safety*

> * **[Sesiunea 1: Primii Pași în JVM — Sintaxă, Variabile, Tipuri de Date și Structuri de Control în Java vs. Kotlin](/ro/sessions/java-kotlin-for-testing/session-1.html)** <SessionBadge :challenges="['jvm-s1-ch1', 'jvm-s1-ch2', 'jvm-s1-ch3', 'jvm-s1-ch4', 'jvm-s1-q1', 'jvm-s1-ch6', 'jvm-s1-q2', 'jvm-s1-ch8', 'jvm-s1-c1', 'jvm-s1-c2', 'jvm-s1-c3', 'jvm-s1-c4', 'jvm-s1-c5']" lang="ro" />  
>   * Arhitectura JVM pentru QA: Bytecode, JDK vs. JRE, rolul mașinii virtuale.  
>   * Structura programului & Entrypoint: `public static void main` vs. `fun main()`.  
>   * Variabile & Imutabilitate: `final` în Java vs. `val` și `var` în Kotlin.  
>   * Null Safety & Coșmarul NPE: De ce `NullPointerException` e bug-ul #1 în teste și cum îl elimină Kotlin din faza de compilare (`String?`, Elvis `?:`, safe call `?.`).  
>   * String-uri & Rapoarte: Concatenare și `String.format` vs. String Templates native `$var` și `${expr}`.  
>   * Structuri de control: `if-else` ca instrucțiune vs. `if` ca expresie și structura `when` versus `switch-case`.  
>   * Bucle și iterații: for clasic vs. for-each și range-uri Kotlin (`0..10`, `until`, `step`).  
>   * *Provocări în IDE:* 7 laboratoare interactive (validare coduri HTTP, Null Safety, clasificări, SLA și etichete API).
>
> * **[Sesiunea 2: Structuri de Date & Colecții în Testare (Java vs. Kotlin)](/ro/sessions/java-kotlin-for-testing/session-2.html)** <SessionBadge :challenges="['jvm-s2-ch1', 'jvm-s2-ch2', 'jvm-s2-q1', 'jvm-s2-q2', 'jvm-s2-ch5', 'jvm-s2-ch6', 'jvm-s2-ch7', 'jvm-s2-ch8', 'jvm-s2-c1', 'jvm-s2-c2', 'jvm-s2-c3', 'jvm-s2-c4', 'jvm-s2-c5']" lang="ro" />  
>   * Colecții imutabile vs. mutabile: `List.of` / `ArrayList` vs. `listOf` / `mutableListOf`.  
>   * Seturi (`Set`) și Dicționare (`Map` / `HashMap`): Organizarea datelor de test, header-e HTTP și payload-uri JSON.  
>   * Operații funcționale de filtrare și transformare: `Stream API` (`.filter()`, `.map()`, `.collect()`) în Java vs. funcții de extensie native în Kotlin (`.filter`, `.map`, `.associateBy`).  
>   * *Provocări în IDE:* 7 laboratoare interactive (filtrare teste flaky, deduplicare tag-uri, diferențe de seturi și rată de succes).
>
> * **[Sesiunea 3: Funcții, Metode & Gestiunea Erorilor în QA (Java vs. Kotlin)](/ro/sessions/java-kotlin-for-testing/session-3.html)** <SessionBadge :challenges="['jvm-s3-ch1', 'jvm-s3-ch2', 'jvm-s3-ch3', 'jvm-s3-ch4', 'jvm-s3-ch5', 'jvm-s3-ch6', 'jvm-s3-ch7', 'jvm-s3-c1', 'jvm-s3-c2', 'jvm-s3-c3', 'jvm-s3-c4']" lang="ro" />  
>   * Definirea metodelor: Signaturi explicite în Java vs. parametri default și parametri numiți în Kotlin (`retry(count = 3, timeoutMs = 1000)`).  
>   * Gestiunea excepțiilor: Checked Exceptions în Java vs. Unchecked Exceptions în Kotlin; blocurile `try-catch-finally`.  
>   * Noțiuni de Extension Functions în Kotlin: Cum adaugi metode noi claselor existente fără moștenire (ex: `WebElement.shouldBeVisible()`).  
>   * *Provocări în IDE:* 4 provocări interactive (mecanism de retry, logare per încercare, rezolvare host fără NPE și clasificare stabil/flaky/picat).
>
> * **[Sesiunea 4: Programare Orientată pe Obiecte (OOP) & Data Classes](/ro/sessions/java-kotlin-for-testing/session-4.html)** <SessionBadge :challenges="['jvm-s4-ch1', 'jvm-s4-ch2', 'jvm-s4-ch3', 'jvm-s4-ch4', 'jvm-s4-ch5', 'jvm-s4-ch6', 'jvm-s4-ch7', 'jvm-s4-ch8', 'jvm-s4-c1', 'jvm-s4-c2', 'jvm-s4-c3', 'jvm-s4-c4']" lang="ro" />  
>   * Clase, constructori și încapsulare: Boilerplate-ul clasic Java (getters, setters, `equals`, `hashCode`, `toString`) vs. **Java Records** & **Kotlin Data Classes** (`data class User(val email: String, val role: String)`).  
>   * Moștenire și Polimorfism: Clasa `BaseTest` și `BasePage` în arhitecturile de testare.  
>   * Interfețe și clase abstracte: Definirea contractelor de testare pentru drivere multiple (Chrome, Firefox, Mobile).  
>   * *Provocări în IDE:* 4 provocări interactive (payload JSON, reguli de validare, sold fără erori de rotunjire și argumente de browser).

---

### **Modulul 2: Arhitectură de Testare & Framework-uri Moderne**

*4 Sesiuni | JUnit 5, Mocking, RestAssured & POM*

> * **[Sesiunea 5: Unit Testing & Aserțiuni cu JUnit 5 & Kotest](/ro/sessions/java-kotlin-for-testing/session-5.html)** <SessionBadge :challenges="['jvm-s5-ch1', 'jvm-s5-ch2', 'jvm-s5-ch3', 'jvm-s5-ch4', 'jvm-s5-ch5', 'jvm-s5-ch6', 'jvm-s5-c1', 'jvm-s5-c2', 'jvm-s5-c3', 'jvm-s5-c4', 'jvm-s5-c5', 'jvm-s5-c6']" lang="ro" />  
>   * Adnotările de ciclu de viață: `@Test`, `@BeforeEach`, `@AfterEach`, `@BeforeAll`, `@AfterAll`.  
>   * Tehnici avansate de aserțiuni: `Assertions.assertEquals` vs. Fluent Matchers (`assertThat` și Kotest assertions `shouldBe`).  
>   * Teste parametrizate: `@ParameterizedTest`, `@ValueSource`, `@CsvSource` pentru Data-Driven Testing.  
>   * *Provocări în IDE:* 6 provocări interactive (mesaj `assertEquals`, sumar Maven Surefire, toleranță `double`, filtru `-Dgroups`, valori-limită și detector flaky).
>
> * **[Sesiunea 6: Testarea API-urilor REST cu RestAssured în Java & Kotlin](/ro/sessions/java-kotlin-for-testing/session-6.html)** <SessionBadge :challenges="['jvm-s6-ch1', 'jvm-s6-ch2', 'jvm-s6-ch3', 'jvm-s6-ch4', 'jvm-s6-ch5', 'jvm-s6-ch6', 'jvm-s6-c1', 'jvm-s6-c2', 'jvm-s6-c3', 'jvm-s6-c4']" lang="ro" />  
>   * Structura Given / When / Then în RestAssured.  
>   * Serializarea și deserializarea automată cu Jackson / Gson / Kotlinx Serialization.  
>   * Validarea codurilor de stare, a schemelor JSON și a timpilor de răspuns (SLA).  
>   * *Provocări în IDE:* 4 provocări interactive (header `Authorization`, extragere câmp JSON, validare SLA și potrivire status HTTP).
>
> * **[Sesiunea 7: Arhitectura Page Object Model (POM) în Selenium & Playwright](/ro/sessions/java-kotlin-for-testing/session-7.html)** <SessionBadge :challenges="['jvm-s7-ch1', 'jvm-s7-ch2', 'jvm-s7-ch3', 'jvm-s7-ch4', 'jvm-s7-ch5', 'jvm-s7-ch6', 'jvm-s7-ch7', 'jvm-s7-c1', 'jvm-s7-c2', 'jvm-s7-c3', 'jvm-s7-c4']" lang="ro" />  
>   * De ce POM rămâne standardul de aur în automatizarea Web UI.  
>   * Implementarea POM în Java: `FindBy`, inițializarea elementelor, sincronizări explicite.  
>   * Implementarea POM în Kotlin: Lazy loading (`by lazy`), proprietăți concise și DSL-uri lizibile.  
>   * *Provocări în IDE:* 4 provocări interactive (locator CSS după atribut, mapare Page Object după URL, simulare wait explicit și code review locatori fragili).
>
> * **[Sesiunea 8: Proiect Final Capstone & Integrare CI/CD](/ro/sessions/java-kotlin-for-testing/session-8.html)** <SessionBadge :challenges="['jvm-s8-ch1', 'jvm-s8-ch2', 'jvm-s8-ch3', 'jvm-s8-ch4', 'jvm-s8-ch5', 'jvm-s8-ch6', 'jvm-s8-ch7', 'jvm-s8-c1', 'jvm-s8-c2', 'jvm-s8-c3', 'jvm-s8-c4']" lang="ro" />  
>   * Construirea unui framework hibrid complet (API + UI).  
>   * Generarea rapoartelor vizuale cu Allure Report.  
>   * Rularea testelor în GitHub Actions și bune practici pentru pipeline-uri robuste.  
>   * *Provocări în IDE:* 4 provocări interactive (comandă Maven pipeline, mapare Jira → Allure, Quality Gate și trigger Pull Request).

---

## **📦 Resursă Portofoliu: Framework-ul Final (Java 21 + Kotlin 2.0)**

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.25rem 0;">
  <a href="/downloads/java-kotlin-for-testing/QA_JK_Framework_Final.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă Framework-ul Final Maven (ZIP)</a>
</div>


