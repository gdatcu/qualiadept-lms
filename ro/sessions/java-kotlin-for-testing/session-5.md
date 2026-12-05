---
title: "Sesiunea 5: Unit Testing & Aserțiuni cu JUnit 5 & Kotest"
description: "Unit testing și aserțiuni moderne cu JUnit 5, AssertJ și Kotest: ciclu de viață, teste parametrizate, tag-uri Maven Surefire și 6 provocări interactive."
---

<script setup>
// jvm-s5-c1
const jvm_s5_c1_title = "Provocarea 1: Mesajul de Eșec al lui assertEquals"
const jvm_s5_c1_description = "Implementează assertEqualsMessage(expected, actual) care returnează \"PASS\" dacă cele două coduri sunt egale și, altfel, exact mesajul în stilul JUnit 5: \"expected: <200> but was: <404>\"."
const jvm_s5_c1_hint = "Primul argument este valoarea AȘTEPTATĂ, al doilea cea OBȚINUTĂ. Construiește textul exact: \"expected: <\" + expected + \"> but was: <\" + actual + \">\". În Kotlin: \"expected: <$expected> but was: <$actual>\"."
const jvm_s5_c1_initialJava = `public class AssertMessages {
    // "PASS" sau "expected: <E> but was: <A>" (formatul JUnit 5)
    public static String assertEqualsMessage(int expected, int actual) {
        // TODO: compara valorile si construieste mesajul
        return "PASS";
    }

    public static void main(String[] args) {
        System.out.println(assertEqualsMessage(200, 200));
        System.out.println(assertEqualsMessage(200, 404));
    }
}`
const jvm_s5_c1_initialKotlin = `// "PASS" sau "expected: <E> but was: <A>" (formatul JUnit 5)
fun assertEqualsMessage(expected: Int, actual: Int): String {
    // TODO: compara valorile si construieste mesajul cu un String template
    return "PASS"
}

fun main() {
    println(assertEqualsMessage(200, 200))
    println(assertEqualsMessage(200, 404))
}`
const jvm_s5_c1_javaSolution = `public class AssertMessages {
    public static String assertEqualsMessage(int expected, int actual) {
        if (expected == actual) {
            return "PASS";
        }
        return "expected: <" + expected + "> but was: <" + actual + ">";
    }
}`
const jvm_s5_c1_kotlinSolution = `fun assertEqualsMessage(expected: Int, actual: Int): String {
    if (expected == actual) {
        return "PASS"
    }
    return "expected: <$expected> but was: <$actual>"
}`
const jvm_s5_c1_tests = [
  {
    "name": "Valori egale: PASS",
    "call": "assertEqualsMessage(200, 200)",
    "expected": "PASS"
  },
  {
    "name": "200 așteptat, 404 obținut",
    "call": "assertEqualsMessage(200, 404)",
    "expected": "expected: <200> but was: <404>"
  },
  {
    "name": "Ordinea contează: argumentele inversate dau alt mesaj",
    "call": "assertEqualsMessage(404, 200)",
    "expected": "expected: <404> but was: <200>"
  },
  {
    "name": "201 așteptat după POST, 500 obținut",
    "call": "assertEqualsMessage(201, 500)",
    "expected": "expected: <201> but was: <500>"
  }
]

// jvm-s5-c2
const jvm_s5_c2_title = "Provocarea 2: Linia de Sumar a lui Maven Surefire"
const jvm_s5_c2_description = "Implementează surefireSummary(results) care primește statusurile testelor (\"PASSED\", \"FAILED\", \"ERROR\", \"SKIPPED\") și returnează exact linia \"Tests run: <total>, Failures: <f>, Errors: <e>, Skipped: <s>\". Tests run include toate testele din listă."
const jvm_s5_c2_hint = "Ține câte un contor pentru FAILED, ERROR și SKIPPED, crește-l într-o buclă for, iar total este dimensiunea listei: results.size() în Java, results.size în Kotlin."
const jvm_s5_c2_initialJava = `import java.util.List;

public class SurefireReport {
    // "Tests run: X, Failures: F, Errors: E, Skipped: S"
    public static String surefireSummary(List<String> results) {
        // TODO: numara FAILED, ERROR si SKIPPED intr-o bucla
        return "Tests run: " + results.size() + ", Failures: 0, Errors: 0, Skipped: 0";
    }

    public static void main(String[] args) {
        System.out.println(surefireSummary(List.of("PASSED", "FAILED", "ERROR", "SKIPPED", "PASSED")));
    }
}`
const jvm_s5_c2_initialKotlin = `// "Tests run: X, Failures: F, Errors: E, Skipped: S"
fun surefireSummary(results: List<String>): String {
    // TODO: numara FAILED, ERROR si SKIPPED intr-o bucla
    return "Tests run: \${results.size}, Failures: 0, Errors: 0, Skipped: 0"
}

fun main() {
    val run = listOf("PASSED", "FAILED", "ERROR", "SKIPPED", "PASSED")
    println(surefireSummary(run))
}`
const jvm_s5_c2_javaSolution = `import java.util.List;

public class SurefireReport {
    public static String surefireSummary(List<String> results) {
        int failures = 0;
        int errors = 0;
        int skipped = 0;
        for (String status : results) {
            if (status.equals("FAILED")) {
                failures++;
            } else if (status.equals("ERROR")) {
                errors++;
            } else if (status.equals("SKIPPED")) {
                skipped++;
            }
        }
        return "Tests run: " + results.size() + ", Failures: " + failures
            + ", Errors: " + errors + ", Skipped: " + skipped;
    }
}`
const jvm_s5_c2_kotlinSolution = `fun surefireSummary(results: List<String>): String {
    var failures = 0
    var errors = 0
    var skipped = 0
    for (status in results) {
        if (status == "FAILED") {
            failures++
        } else if (status == "ERROR") {
            errors++
        } else if (status == "SKIPPED") {
            skipped++
        }
    }
    return "Tests run: \${results.size}, Failures: $failures, Errors: $errors, Skipped: $skipped"
}`
const jvm_s5_c2_tests = [
  {
    "name": "Rulare mixtă de 5 teste",
    "call": "surefireSummary([\"PASSED\", \"FAILED\", \"ERROR\", \"SKIPPED\", \"PASSED\"])",
    "expected": "Tests run: 5, Failures: 1, Errors: 1, Skipped: 1"
  },
  {
    "name": "Totul verde",
    "call": "surefireSummary([\"PASSED\", \"PASSED\", \"PASSED\"])",
    "expected": "Tests run: 3, Failures: 0, Errors: 0, Skipped: 0"
  },
  {
    "name": "Mediul a căzut: doar Errors",
    "call": "surefireSummary([\"ERROR\", \"ERROR\"])",
    "expected": "Tests run: 2, Failures: 0, Errors: 2, Skipped: 0"
  },
  {
    "name": "Testele SKIPPED intră în Tests run",
    "call": "surefireSummary([\"SKIPPED\", \"FAILED\", \"SKIPPED\"])",
    "expected": "Tests run: 3, Failures: 1, Errors: 0, Skipped: 2"
  },
  {
    "name": "Nicio rulare",
    "call": "surefireSummary([])",
    "expected": "Tests run: 0, Failures: 0, Errors: 0, Skipped: 0"
  }
]

// jvm-s5-c3
const jvm_s5_c3_title = "Provocarea 3: Aserțiune cu Toleranță pentru Valori double"
const jvm_s5_c3_description = "Implementează isWithinTolerance(expected, actual, delta) care returnează true dacă diferența absolută dintre expected și actual este mai mică sau egală cu delta. Așa funcționează assertEquals(expected, actual, delta) din JUnit 5."
const jvm_s5_c3_hint = "Folosește Math.abs(expected - actual) <= delta. În Kotlin, pe JVM, poți apela tot Math.abs(...)."
const jvm_s5_c3_initialJava = `public class Tolerance {
    // true daca |expected - actual| <= delta
    public static boolean isWithinTolerance(double expected, double actual, double delta) {
        // TODO: BUG – compararea cu == pica pentru 0.1 + 0.2 vs 0.3
        return expected == actual;
    }

    public static void main(String[] args) {
        System.out.println("0.1 + 0.2 = " + (0.1 + 0.2));
        System.out.println(isWithinTolerance(0.3, 0.1 + 0.2, 0.000001));
    }
}`
const jvm_s5_c3_initialKotlin = `// true daca |expected - actual| <= delta
fun isWithinTolerance(expected: Double, actual: Double, delta: Double): Boolean {
    // TODO: BUG – compararea cu == pica pentru 0.1 + 0.2 vs 0.3
    return expected == actual
}

fun main() {
    val sum = 0.1 + 0.2
    println("0.1 + 0.2 = $sum")
    println(isWithinTolerance(0.3, sum, 0.000001))
}`
const jvm_s5_c3_javaSolution = `public class Tolerance {
    public static boolean isWithinTolerance(double expected, double actual, double delta) {
        return Math.abs(expected - actual) <= delta;
    }
}`
const jvm_s5_c3_kotlinSolution = `fun isWithinTolerance(expected: Double, actual: Double, delta: Double): Boolean {
    return Math.abs(expected - actual) <= delta
}`
const jvm_s5_c3_tests = [
  {
    "name": "0.1 + 0.2 este 0.3 cu o toleranță mică",
    "call": "isWithinTolerance(0.3, 0.1 + 0.2, 0.000001)",
    "expected": true
  },
  {
    "name": "Valori identice",
    "call": "isWithinTolerance(99.99, 99.99, 0.0)",
    "expected": true
  },
  {
    "name": "Diferență de 1 ban peste toleranță",
    "call": "isWithinTolerance(100.0, 100.01, 0.001)",
    "expected": false
  },
  {
    "name": "Diferența egală cu delta este acceptată",
    "call": "isWithinTolerance(10.0, 10.5, 0.5)",
    "expected": true
  },
  {
    "name": "Ordinea nu contează (valoarea absolută)",
    "call": "isWithinTolerance(10.5, 10.0, 0.5)",
    "expected": true
  }
]

// jvm-s5-c4
const jvm_s5_c4_title = "Provocarea 4: Ce Teste Rulează cu -Dgroups=smoke?"
const jvm_s5_c4_description = "Fiecare test este descris ca \"nume#tag1#tag2\" (ex.: \"loginTest#smoke#api\"). Implementează filterByTag(tests, tag) care returnează doar NUMELE testelor (partea dinaintea primului #) care au exact tag-ul cerut. Atenție: tag-ul \"smoke\" nu trebuie să selecteze un test etichetat \"smoke-ui\"."
const jvm_s5_c4_hint = "Ca să eviți potrivirile parțiale, caută \"#\" + tag + \"#\" în textul (test + \"#\"). Numele este test.substring(0, test.indexOf(\"#\")). În Kotlin scrie lambda-urile cu parametru numit: tests.filter { t -> ... }.map { t -> ... }."
const jvm_s5_c4_initialJava = `import java.util.List;

public class TagFilter {
    // "nume#tag1#tag2" -> numele testelor care au exact tag-ul cerut
    public static List<String> filterByTag(List<String> tests, String tag) {
        // TODO: BUG – contains(tag) prinde si "smoke-ui"; si returneaza tot textul, nu doar numele
        return tests.stream().filter(t -> t.contains(tag)).toList();
    }

    public static void main(String[] args) {
        List<String> suite = List.of("loginTest#smoke#api", "searchTest#regression", "cartTest#smoke-ui");
        System.out.println(filterByTag(suite, "smoke"));
    }
}`
const jvm_s5_c4_initialKotlin = `// "nume#tag1#tag2" -> numele testelor care au exact tag-ul cerut
fun filterByTag(tests: List<String>, tag: String): List<String> {
    // TODO: BUG – contains(tag) prinde si "smoke-ui"; si returneaza tot textul, nu doar numele
    return tests.filter { t -> t.contains(tag) }
}

fun main() {
    val suite = listOf("loginTest#smoke#api", "searchTest#regression", "cartTest#smoke-ui")
    println(filterByTag(suite, "smoke"))
}`
const jvm_s5_c4_javaSolution = `import java.util.List;

public class TagFilter {
    public static List<String> filterByTag(List<String> tests, String tag) {
        return tests.stream()
            .filter(t -> (t + "#").contains("#" + tag + "#"))
            .map(t -> t.substring(0, t.indexOf("#")))
            .toList();
    }
}`
const jvm_s5_c4_kotlinSolution = `fun filterByTag(tests: List<String>, tag: String): List<String> {
    return tests
        .filter { t -> (t + "#").contains("#" + tag + "#") }
        .map { t -> t.substring(0, t.indexOf("#")) }
}`
const jvm_s5_c4_tests = [
  {
    "name": "Selectează doar testele smoke (fără smoke-ui)",
    "call": "filterByTag([\"loginTest#smoke#api\", \"searchTest#regression\", \"cartTest#smoke-ui\"], \"smoke\")",
    "expected": [
      "loginTest"
    ]
  },
  {
    "name": "Tag-ul poate fi oriunde în listă",
    "call": "filterByTag([\"payTest#api#smoke\", \"profileTest#smoke\", \"reportTest#ui\"], \"smoke\")",
    "expected": [
      "payTest",
      "profileTest"
    ]
  },
  {
    "name": "Exact tag-ul smoke-ui",
    "call": "filterByTag([\"cartTest#smoke-ui\", \"loginTest#smoke\"], \"smoke-ui\")",
    "expected": [
      "cartTest"
    ]
  },
  {
    "name": "Niciun test cu tag-ul cerut",
    "call": "filterByTag([\"a#ui\", \"b#api\"], \"smoke\")",
    "expected": []
  },
  {
    "name": "Suită goală",
    "call": "filterByTag([], \"smoke\")",
    "expected": []
  }
]

// jvm-s5-c5
const jvm_s5_c5_title = "Provocarea 5: Prețul final cu reducere (valori-limită)"
const jvm_s5_c5_description = "Implementează finalPrice(priceCents, percent): aplică reducerea procentuală și rotunjește la cel mai apropiat ban. Dacă prețul e negativ sau procentul nu e între 0 și 100, întoarce -1."
const jvm_s5_c5_hint = "Validează întâi intrările (return -1), apoi calculează Math.round(priceCents * (100 - percent) / 100.0)."
const jvm_s5_c5_initialJava = `class Main {
    static long finalPrice(int priceCents, int percent) {
        // TODO: validează intrările (preț negativ, procent în afara 0..100 → -1)
        return Math.round(priceCents * (100 - percent) / 100.0);
    }

    public static void main(String[] args) {
        System.out.println(finalPrice(19999, 15));
    }
}`
const jvm_s5_c5_initialKotlin = `fun finalPrice(priceCents: Int, percent: Int): Long {
    // TODO: validează intrările (preț negativ, procent în afara 0..100 → -1)
    return Math.round(priceCents * (100 - percent) / 100.0)
}

fun main() {
    println(finalPrice(19999, 15))
}`
const jvm_s5_c5_javaSolution = `class Main {
    static long finalPrice(int priceCents, int percent) {
        if (priceCents < 0 || percent < 0 || percent > 100) {
            return -1;
        }
        return Math.round(priceCents * (100 - percent) / 100.0);
    }

    public static void main(String[] args) {
        System.out.println(finalPrice(19999, 15));
    }
}`
const jvm_s5_c5_kotlinSolution = `fun finalPrice(priceCents: Int, percent: Int): Long {
    if (priceCents < 0 || percent < 0 || percent > 100) {
        return -1
    }
    return Math.round(priceCents * (100 - percent) / 100.0)
}

fun main() {
    println(finalPrice(19999, 15))
}`
const jvm_s5_c5_tests = [
  {
    "name": "Reducere 20%",
    "call": "finalPrice(10000, 20)",
    "expected": 8000
  },
  {
    "name": "Rotunjire la ban",
    "call": "finalPrice(19999, 15)",
    "expected": 16999
  },
  {
    "name": "Limita 0%",
    "call": "finalPrice(4550, 0)",
    "expected": 4550
  },
  {
    "name": "Limita 100%",
    "call": "finalPrice(4550, 100)",
    "expected": 0
  },
  {
    "name": "Procent 101% → -1",
    "call": "finalPrice(4550, 101)",
    "expected": -1
  },
  {
    "name": "Procent negativ → -1",
    "call": "finalPrice(4550, -1)",
    "expected": -1
  },
  {
    "name": "Preț negativ → -1",
    "call": "finalPrice(-1, 10)",
    "expected": -1
  }
]

// jvm-s5-c6
const jvm_s5_c6_title = "Provocarea 6: Detectorul de teste instabile"
const jvm_s5_c6_description = "Implementează flakyTests(runs). Fiecare element are forma numeTest=REZULTAT (PASS sau FAIL), din mai multe rulări ale aceleiași suite. Întoarce numele testelor care au avut în istoric și PASS, și FAIL, separate prin virgulă, în ordinea primei apariții și fără duplicate (\"\" dacă nu există)."
const jvm_s5_c6_hint = "Parcurge rulările; pentru fiecare nume verifică dacă lista conține atât nume=PASS, cât și nume=FAIL, și adaugă-l la rezultat doar dacă nu e deja acolo."
const jvm_s5_c6_initialJava = `import java.util.List;

class Main {
    static String flakyTests(List<String> runs) {
        // TODO: un test e instabil doar dacă are ȘI PASS, ȘI FAIL; fără duplicate
        String result = "";
        for (String run : runs) {
            if (run.contains("FAIL")) {
                result = result.equals("") ? run : result + "," + run;
            }
        }
        return result;
    }

    public static void main(String[] args) {
        System.out.println(flakyTests(List.of("login=PASS", "login=FAIL", "cart=FAIL")));
    }
}`
const jvm_s5_c6_initialKotlin = `fun flakyTests(runs: List<String>): String {
    // TODO: un test e instabil doar dacă are ȘI PASS, ȘI FAIL; fără duplicate
    var result = ""
    for (run in runs) {
        if (run.contains("FAIL")) {
            if (result == "") {
                result = run
            } else {
                result = result + "," + run
            }
        }
    }
    return result
}

fun main() {
    println(flakyTests(listOf("login=PASS", "login=FAIL", "cart=FAIL")))
}`
const jvm_s5_c6_javaSolution = `import java.util.List;

class Main {
    static String nameOf(String run) {
        return run.substring(0, run.indexOf("="));
    }

    static String flakyTests(List<String> runs) {
        String result = "";
        for (String run : runs) {
            String name = nameOf(run);
            boolean flaky = runs.contains(name + "=PASS") && runs.contains(name + "=FAIL");
            boolean seen = ("," + result + ",").contains("," + name + ",");
            if (flaky && !seen) {
                result = result.equals("") ? name : result + "," + name;
            }
        }
        return result;
    }

    public static void main(String[] args) {
        System.out.println(flakyTests(List.of("login=PASS", "login=FAIL", "cart=FAIL")));
    }
}`
const jvm_s5_c6_kotlinSolution = `fun nameOf(run: String): String = run.substring(0, run.indexOf("="))

fun flakyTests(runs: List<String>): String {
    var result = ""
    for (run in runs) {
        val name = nameOf(run)
        val flaky = runs.contains(name + "=PASS") && runs.contains(name + "=FAIL")
        val seen = ("," + result + ",").contains("," + name + ",")
        if (flaky && !seen) {
            if (result == "") {
                result = name
            } else {
                result = result + "," + name
            }
        }
    }
    return result
}

fun main() {
    println(flakyTests(listOf("login=PASS", "login=FAIL", "cart=FAIL")))
}`
const jvm_s5_c6_tests = [
  {
    "name": "Un test instabil",
    "call": "flakyTests([\"login=PASS\", \"login=FAIL\", \"cart=FAIL\"])",
    "expected": "login"
  },
  {
    "name": "Pică mereu ≠ instabil",
    "call": "flakyTests([\"cart=FAIL\", \"cart=FAIL\"])",
    "expected": ""
  },
  {
    "name": "Fără duplicate",
    "call": "flakyTests([\"a=FAIL\", \"a=PASS\", \"a=FAIL\", \"a=PASS\"])",
    "expected": "a"
  },
  {
    "name": "Ordinea primei apariții",
    "call": "flakyTests([\"b=PASS\", \"a=PASS\", \"a=FAIL\", \"b=FAIL\"])",
    "expected": "b,a"
  },
  {
    "name": "Totul verde",
    "call": "flakyTests([\"x=PASS\", \"y=PASS\"])",
    "expected": ""
  },
  {
    "name": "Listă goală",
    "call": "flakyTests([])",
    "expected": ""
  }
]

// jvm-s5-ch1
const jvm_s5_ch1_title = "Mini-Lab Cap. 1: Structura Arrange-Act-Assert (aaaSummary)"
const jvm_s5_ch1_description = "Returnează \"PASS\" dacă toate cele 3 faze sunt true; altfel returnează prima fază eșuată: \"FAIL_ARRANGE\", \"FAIL_ACT\" sau \"FAIL_ASSERT\"."
const jvm_s5_ch1_hint = "Verifică pe rând !arrangeOk, !actOk, !assertOk."
const jvm_s5_ch1_initialJava = `public class AaaChecker {
    public static String aaaSummary(boolean arrangeOk, boolean actOk, boolean assertOk) {
        // TODO: verifica fazele AAA in ordine
        return "PASS";
    }

    public static void main(String[] args) {
        System.out.println(aaaSummary(true, true, false));
    }
}`
const jvm_s5_ch1_initialKotlin = `fun aaaSummary(arrangeOk: Boolean, actOk: Boolean, assertOk: Boolean): String {
    // TODO: verifica fazele AAA in ordine
    return "PASS"
}

fun main() {
    println(aaaSummary(true, true, false))
}`
const jvm_s5_ch1_javaSolution = `public class AaaChecker {
    public static String aaaSummary(boolean arrangeOk, boolean actOk, boolean assertOk) {
        if (!arrangeOk) return "FAIL_ARRANGE";
        if (!actOk) return "FAIL_ACT";
        if (!assertOk) return "FAIL_ASSERT";
        return "PASS";
    }
}`
const jvm_s5_ch1_kotlinSolution = `fun aaaSummary(arrangeOk: Boolean, actOk: Boolean, assertOk: Boolean): String {
    if (!arrangeOk) return "FAIL_ARRANGE"
    if (!actOk) return "FAIL_ACT"
    if (!assertOk) return "FAIL_ASSERT"
    return "PASS"
}`
const jvm_s5_ch1_tests = [
  {
    "name": "Toate OK -> PASS",
    "call": "aaaSummary(true, true, true)",
    "expected": "PASS"
  },
  {
    "name": "Assert picat",
    "call": "aaaSummary(true, true, false)",
    "expected": "FAIL_ASSERT"
  },
  {
    "name": "Arrange picat",
    "call": "aaaSummary(false, true, true)",
    "expected": "FAIL_ARRANGE"
  }
]

// jvm-s5-ch2
const jvm_s5_ch2_title = "Mini-Lab Cap. 2: Numărul de Hook-uri JUnit 5 (lifecycleCallCount)"
const jvm_s5_ch2_description = "O clasă cu testCount teste are @BeforeAll (1), @AfterAll (1), plus @BeforeEach și @AfterEach pentru fiecare test. Returnează totalul apelurilor de hook (0 dacă testCount <= 0)."
const jvm_s5_ch2_hint = "Dacă testCount <= 0 returnează 0; altfel 2 + 2 * testCount."
const jvm_s5_ch2_initialJava = `public class LifecycleMath {
    public static int lifecycleCallCount(int testCount) {
        // TODO: 2 + 2 * testCount (sau 0 daca testCount <= 0)
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(lifecycleCallCount(5));
    }
}`
const jvm_s5_ch2_initialKotlin = `fun lifecycleCallCount(testCount: Int): Int {
    // TODO: 2 + 2 * testCount (sau 0 daca testCount <= 0)
    return 0
}

fun main() {
    println(lifecycleCallCount(5))
}`
const jvm_s5_ch2_javaSolution = `public class LifecycleMath {
    public static int lifecycleCallCount(int testCount) {
        if (testCount <= 0) return 0;
        return 2 + 2 * testCount;
    }
}`
const jvm_s5_ch2_kotlinSolution = `fun lifecycleCallCount(testCount: Int): Int {
    if (testCount <= 0) return 0
    return 2 + 2 * testCount
}`
const jvm_s5_ch2_tests = [
  {
    "name": "5 teste -> 12 hook-uri",
    "call": "lifecycleCallCount(5)",
    "expected": 12
  },
  {
    "name": "1 test -> 4 hook-uri",
    "call": "lifecycleCallCount(1)",
    "expected": 4
  },
  {
    "name": "0 teste -> 0",
    "call": "lifecycleCallCount(0)",
    "expected": 0
  }
]

// jvm-s5-ch3
const jvm_s5_ch3_title = "Mini-Lab Cap. 3: Aserțiune Fluentă Null-Safe (checkContains)"
const jvm_s5_ch3_description = "Returnează true dacă actual nu este null și conține subșirul expectedSubstr, false altfel."
const jvm_s5_ch3_hint = "Verifică actual != null && actual.contains(expectedSubstr)."
const jvm_s5_ch3_initialJava = `public class SoftAssert {
    public static boolean checkContains(String actual, String expectedSubstr) {
        // TODO: verificare null-safe contains
        return false;
    }

    public static void main(String[] args) {
        System.out.println(checkContains("Order #42 confirmed", "#42"));
    }
}`
const jvm_s5_ch3_initialKotlin = `fun checkContains(actual: String?, expectedSubstr: String): Boolean {
    // TODO: verificare null-safe contains
    return false
}

fun main() {
    println(checkContains("Order #42 confirmed", "#42"))
}`
const jvm_s5_ch3_javaSolution = `public class SoftAssert {
    public static boolean checkContains(String actual, String expectedSubstr) {
        return actual != null && actual.contains(expectedSubstr);
    }
}`
const jvm_s5_ch3_kotlinSolution = `fun checkContains(actual: String?, expectedSubstr: String): Boolean {
    if (actual == null) return false
    return actual.contains(expectedSubstr)
}`
const jvm_s5_ch3_tests = [
  {
    "name": "Subșir prezent",
    "call": "checkContains(\"Order #42 confirmed\", \"#42\")",
    "expected": true
  },
  {
    "name": "Actual null -> false",
    "call": "checkContains(null, \"#42\")",
    "expected": false
  },
  {
    "name": "Subșir absent -> false",
    "call": "checkContains(\"Order failed\", \"#42\")",
    "expected": false
  }
]

// jvm-s5-ch4
const jvm_s5_ch4_title = "Mini-Lab Cap. 4: Valori-Limită BVA (isValidBoundaryAge)"
const jvm_s5_ch4_description = "Returnează true dacă age se află în intervalul valid [18, 65] inclusiv, false altfel."
const jvm_s5_ch4_hint = "Java: age >= 18 && age <= 65. Kotlin: age in 18..65."
const jvm_s5_ch4_initialJava = `public class AgeValidator {
    public static boolean isValidBoundaryAge(int age) {
        // TODO: interval valid 18..65 inclusiv
        return false;
    }

    public static void main(String[] args) {
        System.out.println(isValidBoundaryAge(18));
    }
}`
const jvm_s5_ch4_initialKotlin = `fun isValidBoundaryAge(age: Int): Boolean {
    // TODO: interval valid 18..65 inclusiv
    return false
}

fun main() {
    println(isValidBoundaryAge(18))
}`
const jvm_s5_ch4_javaSolution = `public class AgeValidator {
    public static boolean isValidBoundaryAge(int age) {
        return age >= 18 && age <= 65;
    }
}`
const jvm_s5_ch4_kotlinSolution = `fun isValidBoundaryAge(age: Int): Boolean = age in 18..65`
const jvm_s5_ch4_tests = [
  {
    "name": "Limita inferioară 18 -> true",
    "call": "isValidBoundaryAge(18)",
    "expected": true
  },
  {
    "name": "Sub limită 17 -> false",
    "call": "isValidBoundaryAge(17)",
    "expected": false
  },
  {
    "name": "Limita superioară 65 -> true",
    "call": "isValidBoundaryAge(65)",
    "expected": true
  },
  {
    "name": "Peste limită 66 -> false",
    "call": "isValidBoundaryAge(66)",
    "expected": false
  }
]

// jvm-s5-ch5
const jvm_s5_ch5_title = "Mini-Lab Cap. 5: Filtrare Tag-uri Excluse Surefire (shouldRunTest)"
const jvm_s5_ch5_description = "Returnează true dacă lista de tag-uri ale testului NU conține tag-ul exclus (excludedTag)."
const jvm_s5_ch5_hint = "Returnează !tags.contains(excludedTag)."
const jvm_s5_ch5_initialJava = `import java.util.List;

public class SurefireFilter {
    public static boolean shouldRunTest(List<String> tags, String excludedTag) {
        // TODO: ruleaza doar daca nu contine excludedTag
        return false;
    }

    public static void main(String[] args) {
        System.out.println(shouldRunTest(List.of("smoke", "api"), "slow"));
    }
}`
const jvm_s5_ch5_initialKotlin = `fun shouldRunTest(tags: List<String>, excludedTag: String): Boolean {
    // TODO: ruleaza doar daca nu contine excludedTag
    return false
}

fun main() {
    println(shouldRunTest(listOf("smoke", "api"), "slow"))
}`
const jvm_s5_ch5_javaSolution = `import java.util.List;

public class SurefireFilter {
    public static boolean shouldRunTest(List<String> tags, String excludedTag) {
        return !tags.contains(excludedTag);
    }
}`
const jvm_s5_ch5_kotlinSolution = `fun shouldRunTest(tags: List<String>, excludedTag: String): Boolean = !tags.contains(excludedTag)`
const jvm_s5_ch5_tests = [
  {
    "name": "Nu are tag-ul exclus -> true",
    "call": "shouldRunTest([\"smoke\", \"api\"], \"slow\")",
    "expected": true
  },
  {
    "name": "Are tag-ul exclus -> false",
    "call": "shouldRunTest([\"ui\", \"slow\"], \"slow\")",
    "expected": false
  }
]

// jvm-s5-ch6
const jvm_s5_ch6_title = "Mini-Lab Cap. 6: Detector de Tautologii AI (detectTautology)"
const jvm_s5_ch6_description = "Returnează true dacă linia de cod conține o comparație tautologică care nu poate pica: \"true == true\" sau \"1 == 1\"."
const jvm_s5_ch6_hint = "Folosește .contains(...) pentru ambele variante."
const jvm_s5_ch6_initialJava = `public class TautologyCheck {
    public static boolean detectTautology(String assertionCode) {
        // TODO: detecteaza "true == true" sau "1 == 1"
        return false;
    }

    public static void main(String[] args) {
        System.out.println(detectTautology("check(true == true);"));
    }
}`
const jvm_s5_ch6_initialKotlin = `fun detectTautology(assertionCode: String): Boolean {
    // TODO: detecteaza "true == true" sau "1 == 1"
    return false
}

fun main() {
    println(detectTautology("check(true == true)"))
}`
const jvm_s5_ch6_javaSolution = `public class TautologyCheck {
    public static boolean detectTautology(String assertionCode) {
        return assertionCode.contains("true == true") || assertionCode.contains("1 == 1");
    }
}`
const jvm_s5_ch6_kotlinSolution = `fun detectTautology(assertionCode: String): Boolean {
    return assertionCode.contains("true == true") || assertionCode.contains("1 == 1")
}`
const jvm_s5_ch6_tests = [
  {
    "name": "true == true detectat",
    "call": "detectTautology(\"check(true == true);\")",
    "expected": true
  },
  {
    "name": "1 == 1 detectat",
    "call": "detectTautology(\"expect(1 == 1);\")",
    "expected": true
  },
  {
    "name": "Aserțiune reală -> false",
    "call": "detectTautology(\"expect(status == 200);\")",
    "expected": false
  }
]
</script>

# **Sesiunea 5: Unit Testing & Aserțiuni cu JUnit 5 & Kotest**

<CourseProgress :total="8" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/java-kotlin-for-testing/session-5.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/java-kotlin-for-testing/session-5-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă codul sursă (ZIP)</a>
</div>


## **Capitolul 1: De ce scrie un tester teste unitare? 🧪**

**🧠 Perspectivă**

În primele patru sesiuni am învățat limbajul: variabile și null safety (S1), colecții (S2), funcții și excepții (S3), clase și data classes (S4). Am scris mult cod, dar l-am verificat „cu ochiul”, printr-un `main` și câteva `println`. Din această sesiune nu mai facem asta. Codul nostru de test devine el însuși un produs, iar un produs se verifică automat, cu un motor de testare. În Masterclass QA Manual (Sesiunea 5) ai învățat tehnicile de design ale testelor, adică partiționarea în clase de echivalență și valorile-limită. Acum le transformăm în teste care rulează singure, de sute de ori pe zi.

### 1.1 Un tester care scrie teste unitare? Da, și iată de ce

Când spunem „test unitar”, mulți se gândesc la ceva ce scriu doar programatorii. În automatizare însă, tu scrii zilnic cod de sine stătător: un parser pentru răspunsurile API, un generator de date de test, un calculator de prețuri care îți spune ce total ar trebui să afișeze coșul, un helper care așteaptă un element. Dacă helper-ul tău are un bug, toate testele care îl folosesc mint. Un test de UI care pică „din cauza aplicației”, când de fapt `parsePrice("1.250,50")` întoarce 1.25, costă ore de investigație.

Testul unitar verifică o bucată mică de cod, izolat: fără rețea, fără browser, fără bază de date. Rulează în milisecunde și, când pică, îți spune exact unde e problema.

![Fig. 1 — Cât costă un răspuns: test unitar, API, UI](/images/sessions/java-kotlin-for-testing/jk_s5/fig01_cost_feedback.png)

*Fig. 1 — Cât costă un răspuns: test unitar, API, UI:*

- **Testul unitar** răspunde în milisecunde, pentru că nu atinge nimic din afara codului.
- **Testul de API** (Sesiunea 6) are nevoie de un server pornit și de rețea.
- **Testul de UI** (Sesiunea 7) pornește un browser, randează pagini și așteaptă elemente.
- **Concluzia:** cu cât verifici mai jos, cu atât afli mai repede și mai precis.

#### 💡 Analogia QualiAdept: „Verifici ingredientele înainte să coci tortul”

Un cofetar nu află abia la final, când gustă tortul, că zahărul era de fapt sare. Gustă ingredientele pe rând, înainte să le amestece. Testul unitar e gustul ingredientului: verifici fiecare componentă separat, ca atunci când „tortul” (testul end-to-end) iese prost să știi că rețeta e de vină, nu ingredientele.

### 1.2 Familia xUnit și locul lui JUnit 5

Ideea unui framework de teste unitare vine de la Kent Beck, care a scris SUnit pentru Smalltalk în anii '90. În 1997, Kent Beck și Erich Gamma au adus ideea pe Java, într-un zbor spre conferința OOPSLA: așa s-a născut JUnit. De atunci, aproape orice limbaj are un framework „xUnit” cu aceeași structură: o metodă de test, pregătire înainte, curățenie după și aserțiuni care compară rezultatul cu așteptarea.

![Foto 1 — Kent Beck, unul dintre autorii JUnit, la o conferință din 2005](/images/sessions/java-kotlin-for-testing/photos/jk_s5_kent_beck.jpg)

*Foto 1 — Kent Beck, unul dintre autorii JUnit, la o conferință din 2005. Sursa: Barry Mulling, Wikimedia Commons, licență CC BY-SA 2.0*

![Fig. 2 — Familia xUnit pe JVM](/images/sessions/java-kotlin-for-testing/jk_s5/fig03_xunit_timeline.png)

*Fig. 2 — Familia xUnit pe JVM:*

- **JUnit (1997)** a pornit totul pe Java; **JUnit 4 (2006)** a adus adnotările `@Test`.
- **TestNG (2004)** a venit cu grupuri, dependențe între teste și rulare paralelă, idei preluate ulterior de JUnit 5.
- **JUnit 5 (2017)** a rescris arhitectura: o platformă comună și motoare separate.
- **Kotest** (fost KotlinTest, redenumit în 2020) e framework-ul nativ al lumii Kotlin.
- **JUnit 6 (2025)** continuă linia lui JUnit 5, dar cere Java 17 și Kotlin 2.2 sau mai nou.

> 💡 Știai că? În acest curs folosim **JUnit 5.14.5** (ultima versiune din linia 5, publicată pe 27 noiembrie 2026) și **Kotest 5.9.1**. Motivul e practic: proiectul nostru folosește Kotlin 2.0, iar JUnit 6 și Kotest 6 cer versiuni mai noi de Kotlin. Adnotările și aserțiunile pe care le înveți aici sunt aceleași în JUnit 6, deci trecerea ulterioară e de câteva minute.

### 1.3 Arhitectura JUnit 5: platformă și motoare

JUnit 5 nu e un singur JAR, ci trei piese:

![Fig. 3 — Arhitectura JUnit 5: o platformă, mai multe motoare](/images/sessions/java-kotlin-for-testing/jk_s5/fig02_junit5_architecture.png)

*Fig. 3 — Arhitectura JUnit 5: o platformă, mai multe motoare:*

- **JUnit Platform** descoperă testele și le lansează. Cu ea vorbesc IntelliJ, Maven Surefire, Gradle și consola din CI.
- **JUnit Jupiter** e motorul cu adnotările moderne (`@Test`, `@ParameterizedTest`, `@BeforeEach`). Funcționează la fel în Java și în Kotlin.
- **JUnit Vintage** rulează testele vechi JUnit 3 și 4, ca să poți migra treptat un proiect mare.
- **Kotest** are propriul motor, care se conectează la aceeași platformă. De aceea un singur `mvn test` rulează și testele Java, și spec-urile Kotest.

### 1.4 Proiectul Maven al sesiunii

Lucrăm în proiectul multi-modul al cursului, `qualiadept-java-kotlin-for-testing`: modulul `java-tests` pentru Java și `kotlin-tests` pentru Kotlin. Dependențele de test se declară în `pom.xml` cu `scope` `test`, ca să nu ajungă în codul de producție.

```xml
<!-- pom.xml (părinte) – versiunile într-un singur loc -->
<properties>
    <maven.compiler.release>21</maven.compiler.release>
    <kotlin.version>2.0.21</kotlin.version>
    <junit.version>5.14.5</junit.version>
    <assertj.version>3.27.7</assertj.version>
    <kotest.version>5.9.1</kotest.version>
</properties>

<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.junit</groupId>
            <artifactId>junit-bom</artifactId>
            <version>${junit.version}</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>

<build>
    <pluginManagement>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-surefire-plugin</artifactId>
                <version>3.5.2</version>
            </plugin>
        </plugins>
    </pluginManagement>
</build>
```

```xml
<!-- java-tests/pom.xml -->
<dependencies>
    <dependency>
        <groupId>org.junit.jupiter</groupId>
        <artifactId>junit-jupiter</artifactId>
        <scope>test</scope>
    </dependency>
    <dependency>
        <groupId>org.assertj</groupId>
        <artifactId>assertj-core</artifactId>
        <version>${assertj.version}</version>
        <scope>test</scope>
    </dependency>
</dependencies>
```

```xml
<!-- kotlin-tests/pom.xml -->
<dependencies>
    <dependency>
        <groupId>io.kotest</groupId>
        <artifactId>kotest-runner-junit5-jvm</artifactId>
        <version>${kotest.version}</version>
        <scope>test</scope>
    </dependency>
    <dependency>
        <groupId>io.kotest</groupId>
        <artifactId>kotest-assertions-core-jvm</artifactId>
        <version>${kotest.version}</version>
        <scope>test</scope>
    </dependency>
    <dependency>
        <groupId>io.kotest</groupId>
        <artifactId>kotest-framework-datatest-jvm</artifactId>
        <version>${kotest.version}</version>
        <scope>test</scope>
    </dependency>
    <dependency>
        <groupId>org.junit.jupiter</groupId>
        <artifactId>junit-jupiter</artifactId>
        <scope>test</scope>
    </dependency>
</dependencies>
```

Convenția Maven: codul de producție stă în `src/main/java` (sau `src/main/kotlin`), testele în `src/test/java` (sau `src/test/kotlin`). Surefire rulează automat clasele de test ale căror nume se termină în `Test`, `Tests` sau `TestCase` ori încep cu `Test`. Pentru spec-urile Kotest, motorul Kotest le găsește singur, pe platformă.

### 1.5 Codul pe care îl testăm

Toată sesiunea lucrăm cu două piese mici, dar foarte „QA”: un calculator de prețuri cu reducere și TVA și o verificare de cod HTTP. Le scriem în ambele limbaje.

```java
package eu.qualiadept.jvm.s5;

import java.math.BigDecimal;
import java.math.RoundingMode;

public class PriceCalculator {
    public static final BigDecimal VAT = new BigDecimal("0.21");

    public BigDecimal withDiscount(BigDecimal price, int percent) {
        if (price == null || price.signum() < 0) {
            throw new IllegalArgumentException("Preț invalid: " + price);
        }
        if (percent < 0 || percent > 100) {
            throw new IllegalArgumentException("Reducere invalidă: " + percent + "%");
        }
        BigDecimal factor = BigDecimal.valueOf(100 - percent).divide(BigDecimal.valueOf(100));
        return price.multiply(factor).setScale(2, RoundingMode.HALF_UP);
    }

    public BigDecimal withVat(BigDecimal net) {
        return net.add(net.multiply(VAT)).setScale(2, RoundingMode.HALF_UP);
    }
}
```

```java
package eu.qualiadept.jvm.s5;

public final class Http {
    private Http() { }

    public static boolean isSuccess(int code) {
        return code >= 200 && code <= 299;
    }
}
```

```kotlin
package eu.qualiadept.jvm.s5

import java.math.BigDecimal
import java.math.RoundingMode

class PriceCalculator {
    fun withDiscount(price: BigDecimal, percent: Int): BigDecimal {
        require(price.signum() >= 0) { "Preț invalid: $price" }
        require(percent in 0..100) { "Reducere invalidă: $percent%" }
        val factor = BigDecimal(100 - percent).divide(BigDecimal(100))
        return (price * factor).setScale(2, RoundingMode.HALF_UP)
    }

    fun withVat(net: BigDecimal): BigDecimal =
        (net + net * VAT).setScale(2, RoundingMode.HALF_UP)

    companion object {
        val VAT = BigDecimal("0.21")
    }
}

fun isSuccess(code: Int): Boolean = code in 200..299
```

#### ⚔️ Compară Java vs. Kotlin

| Aspect | ☕ Java 21 | 🟣 Kotlin 2.0 |
|---|---|---|
| Validarea intrărilor | `if (...) throw new IllegalArgumentException(...)` | `require(condiție) { "mesaj" }` aruncă aceeași excepție |
| Operații cu `BigDecimal` | `price.multiply(factor)` | `price * factor` (operatori supraîncărcați) |
| Constante | `public static final` | `companion object { val ... }` |
| Funcții simple | metodă `static` într-o clasă | funcție de nivel superior: `fun isSuccess(...)` |

### 1.6 Primul test: Arrange – Act – Assert

Orice test bun are trei părți, chiar dacă nu le scrii mereu ca etichete: pregătești datele (**Arrange**), apelezi codul (**Act**) și verifici rezultatul (**Assert**).

![Fig. 4 — Anatomia unui test: Arrange – Act – Assert](/images/sessions/java-kotlin-for-testing/jk_s5/fig04_aaa.png)

*Fig. 4 — Anatomia unui test: Arrange – Act – Assert:*

- **Arrange (verde):** creezi obiectele și datele de intrare.
- **Act (albastru):** un singur apel, cel pe care îl testezi.
- **Assert (roșu):** compari rezultatul obținut cu cel așteptat.
- **Aceeași structură** apare în JUnit 5 și în Kotest, doar sintaxa diferă.

Iată primul nostru test în Java, cu JUnit 5:

```java
package eu.qualiadept.jvm.s5;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class HttpTest {

    @Test
    void codul200EsteSucces() {
        assertTrue(Http.isSuccess(200));
    }

    @Test
    void codul404NuEsteSucces() {
        assertFalse(Http.isSuccess(404));
    }

    @Test
    void reducereaDe20LaSutaSeAplica() {
        // Arrange
        PriceCalculator calc = new PriceCalculator();
        // Act
        var result = calc.withDiscount(new java.math.BigDecimal("100.00"), 20);
        // Assert
        assertEquals(new java.math.BigDecimal("80.00"), result);
    }
}
```

Și echivalentul în Kotlin, cu Kotest (stilul `FunSpec`):

```kotlin
package eu.qualiadept.jvm.s5

import io.kotest.core.spec.style.FunSpec
import io.kotest.matchers.shouldBe
import java.math.BigDecimal

class HttpSpec : FunSpec({

    test("codul 200 este succes") {
        isSuccess(200) shouldBe true
    }

    test("codul 404 nu este succes") {
        isSuccess(404) shouldBe false
    }

    test("reducerea de 20% se aplică") {
        val calc = PriceCalculator()                               // Arrange
        val result = calc.withDiscount(BigDecimal("100.00"), 20)   // Act
        result shouldBe BigDecimal("80.00")                        // Assert
    }
})
```

> 💡 Știai că? Motoarele JUnit și Kotest nu există pe serverele online pe care am rulat exemplele acestui curs. Ca să-ți arăt rezultate reale, nu inventate, am scris un mini-runner QualiAdept care imită adnotările și aserțiunile folosite aici. Codul de test pe care îl vezi a fost compilat și rulat pe **Java 21** (Compiler Explorer) și **Kotlin 2.0.21** (Kotlin Playground), iar ieșirile din acest capitol sunt exact cele obținute. Formatul arborelui de rezultate e al mini-runner-ului; în IntelliJ sau în `mvn test` vei vedea aceleași teste și aceleași mesaje de eșec, aranjate puțin altfel.

Rezultatul rulării în Java:

```text
└─ HttpTest
   ├─ codul200EsteSucces() ✔
   ├─ codul404NuEsteSucces() ✔
   ├─ reducereaDe20LaSutaSeAplica() ✔
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0
```

Rezultatul rulării în Kotlin:

```text
└─ HttpSpec
   ├─ codul 200 este succes ✔
   ├─ codul 404 nu este succes ✔
   ├─ reducerea de 20% se aplică ✔
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0
```

#### ⚔️ Compară Java vs. Kotlin

| Aspect | ☕ JUnit 5 (Java) | 🟣 Kotest (Kotlin) |
|---|---|---|
| Ce este un test | o metodă adnotată cu `@Test` | un apel `test("nume") { ... }` |
| Numele testului | numele metodei sau `@DisplayName` | un șir de caractere liber, cu spații și diacritice |
| Aserțiune | `assertEquals(expected, actual)` | `actual shouldBe expected` |
| Unde se scrie | o clasă cu metode | un „spec” care primește o funcție lambda |

#### 🕵️ Ochiul de Tester: numele testului este primul tău raport de bug

Peste trei luni, în pipeline-ul de CI, vei vedea doar numele testului care a picat. `test1()` nu îți spune nimic. `reducereaDe20LaSutaSeAplica()` sau `"reducerea de 20% se aplică"` îți spune exact ce comportament s-a stricat, fără să deschizi codul. Scrie numele ca pe o propoziție despre comportament, nu despre implementare.

#### 🧪 Exercițiu de reflexie

Gândește-te la ultimul tău proiect de automatizare. Care helper (parser, generator de date, calcul de totaluri) ar fi meritat un test unitar? Ce s-ar fi întâmplat dacă helper-ul ar fi avut un bug?


---

### ⚡ Mini-Lab Cap. 1: Structura Arrange-Act-Assert (aaaSummary)

<JavaKotlinCompiler
  challenge-id="jvm-s5-ch1"
  :title="jvm_s5_ch1_title"
  :description="jvm_s5_ch1_description"
  :initial-java="jvm_s5_ch1_initialJava"
  :initial-kotlin="jvm_s5_ch1_initialKotlin"
  :java-solution="jvm_s5_ch1_javaSolution"
  :kotlin-solution="jvm_s5_ch1_kotlinSolution"
  :hint="jvm_s5_ch1_hint"
  :test-cases="jvm_s5_ch1_tests"
/>

---

## **Capitolul 2: Ciclul de viață al unui test ♻️**

**🧠 Perspectivă**

În Sesiunea 4 am construit clase cu constructori și stare internă. Un test are și el o „viață”: se pregătește, rulează, face curățenie. Dacă înțelegi exact când se creează și când dispare obiectul de test, scapi de cea mai frecventă sursă de teste instabile: starea care „se scurge” dintr-un test în altul.

### 2.1 Cele patru adnotări de ciclu de viață

| Adnotare JUnit 5 | Când rulează | Folosire tipică în automatizare |
|---|---|---|
| `@BeforeAll` | o singură dată, înainte de toate testele clasei (metodă `static`) | pornești un server fals, încarci configurația, creezi un client HTTP |
| `@BeforeEach` | înainte de **fiecare** test | date de test proaspete, login, coș gol |
| `@AfterEach` | după **fiecare** test, chiar dacă testul a picat | ștergi datele create, logout, captură de ecran |
| `@AfterAll` | o singură dată, la final (metodă `static`) | închizi resursele scumpe |

![Fig. 5 — Ciclul de viață JUnit 5 (o clasă cu 2 teste)](/images/sessions/java-kotlin-for-testing/jk_s5/fig05_lifecycle.png)

*Fig. 5 — Ciclul de viață JUnit 5 (o clasă cu 2 teste):*

- **`@BeforeAll` și `@AfterAll`** rulează o singură dată pentru toată clasa, de aceea sunt `static`.
- **Pentru fiecare test**, JUnit creează o **instanță nouă** a clasei, apoi rulează `@BeforeEach`, testul și `@AfterEach`.
- **Consecința:** câmpurile clasei pornesc „curate” în fiecare test.

![Foto 2 — O programatoare scrie cod Java împreună cu testele JUnit care îl verifică](/images/sessions/java-kotlin-for-testing/photos/jk_s5_junit_programmer.jpg)

*Foto 2 — O programatoare scrie cod Java împreună cu testele JUnit care îl verifică: fiecare metodă nouă vine cu testul ei. Sursa: Joonspoon, Wikimedia Commons, licență CC BY-SA 4.0*

De aici vine și termenul englezesc *test fixture*: tot ce pregătești ca testul să pornească mereu din aceeași stare cunoscută.

### 2.2 Ciclul de viață, rulat

Clasa de mai jos afișează fiecare etapă. Ambele teste adaugă un produs în coș și verifică faptul că, în coș, e exact un produs.

```java
package eu.qualiadept.jvm.s5;

import org.junit.jupiter.api.*;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

@DisplayName("Ciclul de viață JUnit 5")
class LifecycleDemoTest {

    private final List<String> cart = new ArrayList<>();

    @BeforeAll
    static void pornesteResursaScumpa() {
        System.out.println("@BeforeAll  → o singură dată, înainte de toate testele");
    }

    @BeforeEach
    void login() {
        System.out.println("@BeforeEach → login; coșul are " + cart.size() + " produse");
    }

    @Test
    @DisplayName("adaug o carte în coș")
    void adaugCarte() {
        cart.add("Carte Java");
        System.out.println("@Test       → coș: " + cart);
        assertEquals(1, cart.size());
    }

    @Test
    @DisplayName("adaug o cană în coș")
    void adaugCana() {
        cart.add("Cană QA");
        System.out.println("@Test       → coș: " + cart);
        assertEquals(1, cart.size());
    }

    @AfterEach
    void logout() {
        System.out.println("@AfterEach  → logout");
    }

    @AfterAll
    static void inchideResursa() {
        System.out.println("@AfterAll   → o singură dată, la final");
    }
}
```

```text
└─ Ciclul de viață JUnit 5
@BeforeAll  → o singură dată, înainte de toate testele
@BeforeEach → login; coșul are 0 produse
@Test       → coș: [Cană QA]
@AfterEach  → logout
   ├─ adaug o cană în coș ✔
@BeforeEach → login; coșul are 0 produse
@Test       → coș: [Carte Java]
@AfterEach  → logout
   ├─ adaug o carte în coș ✔
@AfterAll   → o singură dată, la final
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
```

Observă trei lucruri:

1. **`@BeforeAll` și `@AfterAll`** apar o singură dată.
2. **Coșul are 0 produse** la începutul fiecărui test, deși primul test a adăugat deja unul. E dovada că JUnit a creat o instanță nouă.
3. **Ordinea testelor:** mini-runner-ul nostru le rulează alfabetic. JUnit 5 folosește implicit o ordine deterministă, dar „intenționat neevidentă”. Nu te baza pe ea: un test nu trebuie să depindă de altul. Dacă ai neapărat nevoie de ordine, există `@TestMethodOrder(MethodOrderer.OrderAnnotation.class)` cu `@Order(1)`, dar e de obicei un semn că testele nu sunt independente.

#### 💡 Analogia QualiAdept: „Mise en place”

În bucătăriile profesioniste, înainte de fiecare comandă, bucătarul își pregătește stația: ingrediente tăiate, ustensile la locul lor. După fiecare farfurie, stația se curăță. `@BeforeEach` este *mise en place*-ul testului, iar `@AfterEach` e curățenia de după. Dacă sari peste curățenie, următoarea farfurie va avea gustul celei dinainte.

![Foto 3 — Mise en place într-o bucătărie profesionistă: totul pregătit înainte de fiecare comandă](/images/sessions/java-kotlin-for-testing/photos/jk_s5_mise_en_place.jpg)

*Foto 3 — Mise en place într-o bucătărie profesionistă: totul pregătit înainte de fiecare comandă. Sursa: Charles Haynes, Wikimedia Commons, licență CC BY-SA 2.0*

### 2.3 Același ciclu în Kotest: atenție la izolare

Kotest are funcții cu nume asemănătoare: `beforeSpec`, `beforeTest`, `afterTest`, `afterSpec`. Diferența importantă e alta: **implicit, Kotest creează o singură instanță a spec-ului pentru toate testele** (modul `SingleInstance`). O variabilă declarată în spec e deci partajată.

```kotlin
package eu.qualiadept.jvm.s5

import io.kotest.core.spec.style.FunSpec
import io.kotest.matchers.collections.shouldHaveSize

class LifecycleDemoSpec : FunSpec({

    val cart = mutableListOf<String>()   // ATENȚIE: o singură instanță pentru toată spec-ul

    beforeSpec { println("beforeSpec → o singură dată, înainte de toate testele") }

    beforeTest {
        cart.clear()                      // fără asta, al doilea test ar vedea 2 produse
        println("beforeTest → login; coșul are ${cart.size} produse")
    }

    test("adaug o carte în coș") {
        cart += "Carte Kotlin"
        println("test       → coș: $cart")
        cart shouldHaveSize 1
    }

    test("adaug o cană în coș") {
        cart += "Cană QA"
        println("test       → coș: $cart")
        cart shouldHaveSize 1
    }

    afterTest { println("afterTest  → logout") }

    afterSpec { println("afterSpec  → o singură dată, la final") }
})
```

```text
└─ LifecycleDemoSpec
beforeSpec → o singură dată, înainte de toate testele
beforeTest → login; coșul are 0 produse
test       → coș: [Carte Kotlin]
afterTest  → logout
   ├─ adaug o carte în coș ✔
beforeTest → login; coșul are 0 produse
test       → coș: [Cană QA]
afterTest  → logout
   ├─ adaug o cană în coș ✔
afterSpec  → o singură dată, la final
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
```

Fără `cart.clear()` din `beforeTest`, al doilea test ar fi văzut două produse și ar fi picat. În Kotest testele rulează în ordinea în care le-ai scris.

![Fig. 6 — Izolarea: JUnit 5 vs. Kotest](/images/sessions/java-kotlin-for-testing/jk_s5/fig06_isolation.png)

*Fig. 6 — Izolarea: JUnit 5 vs. Kotest:*

- **JUnit 5 (`PER_METHOD`):** fiecare test primește o instanță nouă, deci starea se resetează singură.
- **Kotest (`SingleInstance`):** toate testele unui spec folosesc aceeași instanță, deci resetezi tu starea.
- **Alternativa în Kotest:** `override fun isolationMode() = IsolationMode.InstancePerTest` în spec. E mai lent, dar fiecare test pornește de la zero.

```kotlin
class IzolatSpec : FunSpec({
    // fiecare test primește o instanță nouă a spec-ului
    isolationMode = IsolationMode.InstancePerTest

    val cart = mutableListOf<String>()
    test("primul test") { cart += "A"; cart shouldHaveSize 1 }
    test("al doilea test") { cart += "B"; cart shouldHaveSize 1 }
})
```

### 2.4 JUnit 5 scris în Kotlin

Nu ești obligat să folosești Kotest în Kotlin. JUnit 5 funcționează perfect și în Kotlin, iar multe echipe îl preferă ca să aibă același framework în ambele module. Singura particularitate: Kotlin nu are `static`, așa că metodele `@BeforeAll` stau într-un `companion object`, marcate cu `@JvmStatic`.

```kotlin
package eu.qualiadept.jvm.s5

import org.junit.jupiter.api.AfterEach
import org.junit.jupiter.api.BeforeAll
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.DisplayName
import org.junit.jupiter.api.Nested
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.assertThrows
import org.junit.jupiter.api.Assertions.assertEquals
import java.math.BigDecimal

@DisplayName("PriceCalculator (JUnit 5 în Kotlin)")
class PriceCalculatorJUnitTest {

    private lateinit var calc: PriceCalculator

    companion object {
        @JvmStatic
        @BeforeAll
        fun incarcaConfiguratia() {
            println("@BeforeAll în companion object, cu @JvmStatic")
        }
    }

    @BeforeEach
    fun setUp() {
        calc = PriceCalculator()
    }

    @Test
    fun `reducerea de 20 la suta se aplica`() {
        assertEquals(BigDecimal("80.00"), calc.withDiscount(BigDecimal("100"), 20))
    }

    @Nested
    inner class `Intrari invalide` {
        @Test
        fun `reducerea de 101 la suta este respinsa`() {
            val e = assertThrows<IllegalArgumentException> {
                calc.withDiscount(BigDecimal("100"), 101)
            }
            assertEquals("Reducere invalidă: 101%", e.message)
        }
    }

    @AfterEach
    fun tearDown() {
        println("curățenie după test")
    }
}
```

Câteva detalii utile:

- **Numele cu backtick-uri** (`` `reducerea de 20 la suta se aplica` ``) sunt nume de funcții valide în Kotlin pe JVM și apar ca atare în raport, fără să mai ai nevoie de `@DisplayName`.
- **`assertThrows<IllegalArgumentException> { ... }`** este varianta Kotlin (cu tip reificat) din `org.junit.jupiter.api`, mai scurtă decât `assertThrows(X.class, () -> ...)`.
- **`@Nested inner class`** grupează testele pe scenarii. În Kotlin trebuie să fie `inner`, ca să aibă acces la `calc`.
- **`lateinit var`** spune compilatorului: „promit că o inițializez înainte de folosire”, adică în `@BeforeEach`.

#### ⚔️ Compară Java vs. Kotlin

| Nevoie | ☕ JUnit 5 în Java | 🟣 JUnit 5 în Kotlin | 🟣 Kotest |
|---|---|---|---|
| O dată pe clasă | `@BeforeAll static void` | `companion object` + `@JvmStatic` | `beforeSpec { }` |
| Înainte de fiecare test | `@BeforeEach` | `@BeforeEach` | `beforeTest { }` |
| Nume lizibil | `@DisplayName("...")` | nume cu backtick-uri | `test("...")` |
| Grupare | `@Nested class` | `@Nested inner class` | `context("...") { }` |
| Izolare implicită | instanță nouă pe test | instanță nouă pe test | o singură instanță pe spec |

### 2.5 `@TestInstance(PER_CLASS)`: când vrei o singură instanță și în JUnit

Uneori pregătirea e scumpă (pornești un server fals, încarci un fișier mare de date) și vrei s-o faci o singură dată, dar fără `static`. JUnit 5 îți permite asta cu `@TestInstance(TestInstance.Lifecycle.PER_CLASS)`: o singură instanță pentru toată clasa, iar `@BeforeAll` poate fi o metodă obișnuită. Prețul e același ca în Kotest: resetezi tu starea în `@BeforeEach`.

```java
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class CatalogApiTest {

    private FakeCatalogServer server;   // scump de pornit

    @BeforeAll
    void pornesteServerul() {           // nu mai trebuie să fie static
        server = FakeCatalogServer.start();
    }

    @BeforeEach
    void resetData() {
        server.reset();                 // obligatoriu: instanța e partajată
    }

    @AfterAll
    void opresteServerul() {
        server.stop();
    }
}
```

#### 🕵️ Ochiul de Tester: `@AfterEach` rulează și când testul pică

Folosește asta în favoarea ta: în `@AfterEach` poți salva o captură de ecran, log-urile serverului sau răspunsul HTTP complet, exact în momentul în care testul a eșuat. În Sesiunea 7 vom face asta automat pentru testele de UI. Ce **nu** e bine să pui în `@AfterEach`: aserțiuni. Dacă o aserțiune din curățenie pică, ascunde eroarea reală a testului.

#### 🧪 Exercițiu de reflexie

Ai o suită de 200 de teste API care, fiecare, creează un utilizator nou prin `POST /users`. Unde ai pune crearea utilizatorului și unde ștergerea lui? Ce s-ar întâmpla dacă ai folosi `@BeforeAll` pentru crearea unui singur utilizator, partajat de toate testele?


---

### ⚡ Mini-Lab Cap. 2: Numărul de Hook-uri JUnit 5 (lifecycleCallCount)

<JavaKotlinCompiler
  challenge-id="jvm-s5-ch2"
  :title="jvm_s5_ch2_title"
  :description="jvm_s5_ch2_description"
  :initial-java="jvm_s5_ch2_initialJava"
  :initial-kotlin="jvm_s5_ch2_initialKotlin"
  :java-solution="jvm_s5_ch2_javaSolution"
  :kotlin-solution="jvm_s5_ch2_kotlinSolution"
  :hint="jvm_s5_ch2_hint"
  :test-cases="jvm_s5_ch2_tests"
/>

---

## **Capitolul 3: Aserțiunile – inima oricărui test ✅**

**🧠 Perspectivă**

Un test fără aserțiune e un script care rulează cod. Abia aserțiunea transformă rularea într-o verificare. În Sesiunea 3 am văzut cum aruncă Java și Kotlin excepții. Acum vedem cum le prindem în teste, cum comparăm valori fără capcane și cum scriem mesaje de eșec care economisesc ore de investigație.

### 3.1 Aserțiunile JUnit 5 de bază

Clasa `org.junit.jupiter.api.Assertions` conține tot ce îți trebuie zilnic. Le importăm static, ca să scriem direct `assertEquals(...)`.

| Aserțiune | Ce verifică | Exemplu |
|---|---|---|
| `assertEquals(expected, actual)` | egalitate prin `equals()` | `assertEquals(200, status)` |
| `assertNotEquals(unexpected, actual)` | diferență | `assertNotEquals("", token)` |
| `assertTrue(cond)` / `assertFalse(cond)` | o condiție booleană | `assertTrue(Http.isSuccess(204))` |
| `assertNull(x)` / `assertNotNull(x)` | prezența unei valori | `assertNotNull(response.body())` |
| `assertIterableEquals(exp, act)` | aceleași elemente, în aceeași ordine | liste de ID-uri |
| `assertThrows(Tip.class, () -> ...)` | că o excepție de un anumit tip e aruncată | intrări invalide |
| `assertDoesNotThrow(() -> ...)` | că nu e aruncată nicio excepție | parsare de date valide |
| `assertAll("titlu", () -> ..., () -> ...)` | rulează toate verificările și raportează toate eșecurile | validarea unui obiect întreg |
| `assertTimeout(Duration, () -> ...)` | că un bloc se termină sub o durată | SLA local |

Fiecare aserțiune are și o variantă cu mesaj, ca ultim argument: `assertEquals(200, status, "codul de răspuns pentru GET /books")`. Dacă mesajul e scump de construit (de exemplu, serializezi tot răspunsul), folosește un `Supplier<String>`: `() -> "răspuns: " + body`. Mesajul se construiește doar dacă aserțiunea pică.

### 3.2 Capcana ordinii: expected, apoi actual

Prima regulă, pe care o încalcă aproape toți la început: **în JUnit, valoarea așteptată vine prima**.

![Fig. 7 — Capcana ordinii: assertEquals(expected, actual)](/images/sessions/java-kotlin-for-testing/jk_s5/fig07_order_trap.png)

*Fig. 7 — Capcana ordinii: assertEquals(expected, actual):*

- **Corect:** `assertEquals(200, response.statusCode())` dă mesajul `expected: <200> but was: <500>`. Mesajul spune clar că serverul a răspuns greșit.
- **Inversat:** `assertEquals(response.statusCode(), 200)` dă `expected: <500> but was: <200>`. Colegul care citește raportul la 2 noaptea va crede că testul așteaptă 500.
- **AssertJ și Kotest** evită problema: încep mereu cu valoarea reală (`assertThat(actual)`, `actual shouldBe expected`).

### 3.3 Aserțiunile în acțiune (și eșecurile lor)

Exemplul de mai jos are două teste care trec și două care pică intenționat, ca să vezi cum arată mesajele de eșec.

```java
package eu.qualiadept.jvm.s5;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

class AssertionsDemoTest {

    private final PriceCalculator calc = new PriceCalculator();

    @Test
    void reducereaSeAplica() {
        assertEquals(new BigDecimal("80.00"), calc.withDiscount(new BigDecimal("100"), 20));
    }

    @Test
    void bigDecimalComparaSiScala() {
        assertEquals(new BigDecimal("80"), calc.withDiscount(new BigDecimal("100"), 20),
                "80 și 80.00 nu sunt egale pentru BigDecimal.equals()");
    }

    @Test
    void reducereaInvalidaAruncaExceptie() {
        IllegalArgumentException e = assertThrows(IllegalArgumentException.class,
                () -> calc.withDiscount(new BigDecimal("100"), 101));
        assertEquals("Reducere invalidă: 101%", e.getMessage());
    }

    @Test
    void rezumatulCosului() {
        assertAll("rezumatul coșului",
                () -> assertEquals(3, 2 + 1),
                () -> assertEquals("RON", "EUR", "moneda"),
                () -> assertTrue(false, "cuponul ar trebui să fie activ"));
    }
}
```

```text
└─ AssertionsDemoTest
   ├─ bigDecimalComparaSiScala() ✘ 80 și 80.00 nu sunt egale pentru BigDecimal.equals() ==> expected: <80> but was: <80.00>
   ├─ reducereaInvalidaAruncaExceptie() ✔
   ├─ reducereaSeAplica() ✔
   ├─ rezumatulCosului() ✘ rezumatul coșului (2 failures)
	org.opentest4j.AssertionFailedError: moneda ==> expected: <RON> but was: <EUR>
	org.opentest4j.AssertionFailedError: cuponul ar trebui să fie activ ==> expected: <true> but was: <false>
Tests run: 4, Failures: 2, Errors: 0, Skipped: 0
```

Ce ne învață ieșirea:

1. **`BigDecimal` compară și scala.** `new BigDecimal("80")` și `new BigDecimal("80.00")` au aceeași valoare, dar `equals()` spune că sunt diferite, pentru că diferă numărul de zecimale. În testele de prețuri, compară cu aceeași scală (`"80.00"`) sau folosește `compareTo` (AssertJ are `isEqualByComparingTo`).
2. **`assertThrows` întoarce excepția.** Așa poți verifica și mesajul, nu doar tipul. Un test care verifică doar tipul trece și dacă excepția e aruncată din alt motiv.
3. **`assertAll` raportează toate eșecurile odată:** aici, 2 din 3. Cu aserțiuni simple, ai fi aflat doar de primul.

![Fig. 8 — Aserțiuni simple vs. assertAll / assertSoftly](/images/sessions/java-kotlin-for-testing/jk_s5/fig08_assertall.png)

*Fig. 8 — Aserțiuni simple vs. assertAll / assertSoftly:*

- **Aserțiunile simple** se opresc la primul eșec. Verificările de după nici nu rulează.
- **`assertAll` (JUnit 5) și `assertSoftly` (Kotest)** rulează toate verificările și le raportează pe toate.
- **Când le folosești:** când verifici mai multe câmpuri ale aceluiași obiect (un răspuns API, un formular). Ca să repari, vrei lista completă.

#### 💡 Analogia QualiAdept: „Inspectorul auto care se oprește la prima problemă”

Imaginează-ți un inspector ITP care, când vede că un far nu merge, oprește inspecția și te trimite acasă. Repari farul, revii și afli că și frânele au o problemă. Apoi revii a treia oară pentru anvelope. `assertAll` este inspectorul care verifică tot și îți dă la final lista completă.

### 3.4 AssertJ: aserțiuni fluente pentru Java

AssertJ e biblioteca de aserțiuni preferată în multe echipe de automatizare Java. Începi cu `assertThat(valoareReală)`, apoi înlănțui verificări specifice tipului. IntelliJ îți propune doar metodele care au sens pentru acel tip.

```java
package eu.qualiadept.jvm.s5;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class AssertJDemoTest {

    @Test
    void verificariFluente() {
        List<String> roles = List.of("ADMIN", "QA");
        assertThat(roles).hasSize(2).contains("QA").doesNotContain("GUEST");
        assertThat("Bearer eyJhbGciOi.abc").startsWith("Bearer ").contains(".");
        assertThat(new BigDecimal("80.00")).isEqualByComparingTo("80");
    }

    @Test
    void mesajCuDescriere() {
        assertThat(List.of("ADMIN", "QA"))
                .as("rolurile utilizatorului ana@qualiadept.eu")
                .contains("GUEST");
    }

    @Test
    void exceptiaEsteVerificataFluent() {
        assertThatThrownBy(() -> new PriceCalculator().withDiscount(new BigDecimal("-1"), 10))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Preț invalid");
    }
}
```

```text
└─ AssertJDemoTest
   ├─ exceptiaEsteVerificataFluent() ✔
   ├─ mesajCuDescriere() ✘ [rolurile utilizatorului ana@qualiadept.eu] 
Expecting ArrayList:
  [ADMIN, QA]
to contain:
  [GUEST]
but could not find the following element(s):
  [GUEST]
   ├─ verificariFluente() ✔
Tests run: 3, Failures: 1, Errors: 0, Skipped: 0
```

- **`.as("...")`** adaugă context în mesaj, aici e-mailul utilizatorului. E cel mai ieftin mod de a face un raport de eșec ușor de investigat.
- **`isEqualByComparingTo("80")`** rezolvă capcana `BigDecimal` din secțiunea anterioară.
- **`assertThatThrownBy`** verifică tipul și mesajul excepției într-o singură frază.
- **Notă despre ieșire:** mesajul real AssertJ afișează elementele listei între ghilimele (`["ADMIN", "QA"]`); mini-runner-ul nostru le afișează fără ghilimele, dar structura mesajului e aceeași.

### 3.5 Kotest: matchers și `assertSoftly`

În Kotlin, Kotest oferă matchers infix: se citesc aproape ca o propoziție în engleză. Pentru „soft assertions” există `assertSoftly`.

```kotlin
package eu.qualiadept.jvm.s5

import io.kotest.assertions.assertSoftly
import io.kotest.assertions.throwables.shouldThrow
import io.kotest.core.spec.style.FunSpec
import io.kotest.matchers.collections.shouldContain
import io.kotest.matchers.shouldBe
import java.math.BigDecimal

class AssertionsDemoSpec : FunSpec({

    val calc = PriceCalculator()

    test("reducerea se aplică") {
        calc.withDiscount(BigDecimal("100"), 20) shouldBe BigDecimal("80.00")
    }

    test("BigDecimal compară și scala") {
        calc.withDiscount(BigDecimal("100"), 20) shouldBe BigDecimal("80")
    }

    test("reducerea invalidă aruncă excepție") {
        val e = shouldThrow<IllegalArgumentException> {
            calc.withDiscount(BigDecimal("100"), 101)
        }
        e.message shouldBe "Reducere invalidă: 101%"
    }

    test("rezumatul coșului (soft)") {
        assertSoftly {
            (2 + 1) shouldBe 3
            "EUR" shouldBe "RON"
            listOf("ADMIN") shouldContain "QA"
        }
    }
})
```

```text
└─ AssertionsDemoSpec
   ├─ reducerea se aplică ✔
   ├─ BigDecimal compară și scala ✘ expected:<80> but was:<80.00>
   ├─ reducerea invalidă aruncă excepție ✔
   ├─ rezumatul coșului (soft) ✘ The following 2 assertions failed:
1) expected:<"RON"> but was:<"EUR">
2) Collection should contain element <"QA"> but did not; listing elements [ADMIN]
Tests run: 4, Failures: 2, Errors: 0, Skipped: 0
```

- **`shouldBe`** folosește `equals()`, deci capcana `BigDecimal` există și aici.
- **`shouldThrow<T> { }`** întoarce excepția, exact ca `assertThrows` în JUnit.
- **`assertSoftly { }`** strânge toate eșecurile din bloc: aici, 2 din 3.
- **Matchers pentru colecții** (`shouldContain`, `shouldHaveSize`, `shouldBeEmpty`) dau mesaje care listează conținutul colecției.

![Fig. 9 — Aceeași verificare în trei stiluri](/images/sessions/java-kotlin-for-testing/jk_s5/fig09_three_styles.png)

*Fig. 9 — Aceeași verificare în trei stiluri:*

- **JUnit 5 Assertions:** inclus în framework, simplu, fără dependențe în plus.
- **AssertJ:** fluent, cu verificări specifice tipului și mesaje bogate.
- **Kotest matchers:** idiomatic în Kotlin, se citesc ca o propoziție.

#### ⚔️ Compară Java vs. Kotlin

| Verificare | ☕ JUnit 5 | ☕ AssertJ | 🟣 Kotest |
|---|---|---|---|
| Egalitate | `assertEquals(e, a)` | `assertThat(a).isEqualTo(e)` | `a shouldBe e` |
| Excepție | `assertThrows(X.class, () -> f())` | `assertThatThrownBy(() -> f()).isInstanceOf(X.class)` | `shouldThrow<X> { f() }` |
| Mai multe verificări | `assertAll(...)` | `SoftAssertions.assertSoftly(s -> ...)` | `assertSoftly { ... }` |
| Context în mesaj | ultimul argument: `"mesaj"` | `.as("context")` | `withClue("context") { ... }` |
| Colecții | `assertIterableEquals` | `.contains(...)`, `.hasSize(n)` | `shouldContain`, `shouldHaveSize` |

#### 🕵️ Ochiul de Tester: un mesaj de eșec bun răspunde la trei întrebări

Când un test pică în CI, raportul trebuie să spună singur: **ce** verificai, **ce** așteptai și **ce** ai primit. JUnit îți dă automat ultimele două. Prima o adaugi tu, prin mesaj, `.as()` sau `withClue()`. Comparația e evidentă:

- `expected: <true> but was: <false>` nu spune nimic;
- `cuponul BLACKFRIDAY ar trebui să fie activ pentru ana@qualiadept.eu ==> expected: <true> but was: <false>` spune tot.

### 3.6 `kotlin.test` și aserțiunile JUnit din Kotlin

Dacă folosești JUnit 5 în Kotlin, ai două variante de aserțiuni: cele din `org.junit.jupiter.api` (inclusiv `assertThrows<T>` cu tip reificat și `assertAll` pentru lambda-uri Kotlin) și biblioteca standard `kotlin.test` (`assertEquals`, `assertFailsWith<T>`, `assertNotNull`). Ambele funcționează. Important e să alegi una și s-o folosești peste tot în proiect.

```kotlin
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import org.junit.jupiter.api.Test
import java.math.BigDecimal

class KotlinTestStyleTest {
    private val calc = PriceCalculator()

    @Test
    fun `TVA de 21 la suta`() {
        assertEquals(BigDecimal("121.00"), calc.withVat(BigDecimal("100.00")))
    }

    @Test
    fun `pretul negativ este respins`() {
        val e = assertFailsWith<IllegalArgumentException> {
            calc.withDiscount(BigDecimal("-5"), 10)
        }
        assertEquals("Preț invalid: -5", e.message)
    }
}
```

#### 🧪 Exercițiu de reflexie

Ia un răspuns JSON de la un API pe care îl testezi des: un utilizator, o comandă. Scrie pe hârtie 5 verificări pe care le-ai pune într-un `assertAll`. Care dintre ele ar trebui să oprească testul imediat, înaintea celorlalte (de exemplu, codul de status sau un body gol)?


---

### ⚡ Mini-Lab Cap. 3: Aserțiune Fluentă Null-Safe (checkContains)

<JavaKotlinCompiler
  challenge-id="jvm-s5-ch3"
  :title="jvm_s5_ch3_title"
  :description="jvm_s5_ch3_description"
  :initial-java="jvm_s5_ch3_initialJava"
  :initial-kotlin="jvm_s5_ch3_initialKotlin"
  :java-solution="jvm_s5_ch3_javaSolution"
  :kotlin-solution="jvm_s5_ch3_kotlinSolution"
  :hint="jvm_s5_ch3_hint"
  :test-cases="jvm_s5_ch3_tests"
/>

---

## **Capitolul 4: Teste parametrizate – un test, multe date 🔁**

**🧠 Perspectivă**

În Masterclass QA Manual (Sesiunea 5) ai învățat tehnicile blackbox: partiționarea în clase de echivalență și analiza valorilor-limită. Acolo le scriai într-un tabel. Aici tabelul devine cod: un singur test parametrizat primește un rând de date la fiecare execuție, iar raportul afișează separat fiecare rând.

### 4.1 De la copy-paste la `@ParameterizedTest`

Fără parametrizare, ai scrie `reducere0()`, `reducere15()`, `reducere100()`… zece metode aproape identice. La fiecare schimbare de API le modifici pe toate zece. Cu `@ParameterizedTest` ai o singură metodă și o sursă de date. Pentru asta e nevoie de modulul `junit-jupiter-params`, inclus deja în dependența `junit-jupiter`.

![Fig. 10 — Un test parametrizat = multe execuții](/images/sessions/java-kotlin-for-testing/jk_s5/fig10_parameterized.png)

*Fig. 10 — Un test parametrizat = multe execuții:*

- **O metodă, mai multe rânduri de date:** fiecare rând devine o execuție separată în raport.
- **Când pică un rând,** știi exact care: `[2] 100.00, 15 → 85.00`.
- **Sursele principale în JUnit 5:** `@ValueSource`, `@CsvSource`, `@CsvFileSource`, `@MethodSource`, `@EnumSource`, `@NullAndEmptySource`.
- **În Kotest,** același lucru se face cu `withData(...)`.

### 4.2 Sursele de date în JUnit 5

```java
package eu.qualiadept.jvm.s5;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;

import java.math.BigDecimal;
import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.*;

class ParametrizedDemoTest {

    private final PriceCalculator calc = new PriceCalculator();

    @ParameterizedTest(name = "HTTP {0} este succes")
    @ValueSource(ints = {200, 201, 204, 299})
    void coduriDeSucces(int code) {
        assertTrue(Http.isSuccess(code));
    }

    @ParameterizedTest(name = "{0} lei cu {1}% → {2} lei")
    @CsvSource({
            "100.00,   0, 100.00",
            "100.00,  15,  85.00",
            "199.99,  15, 169.99",
            "  4.55, 100,   0.00"
    })
    void reduceri(BigDecimal price, int percent, BigDecimal expected) {
        assertEquals(expected, calc.withDiscount(price, percent));
    }

    static Stream<Arguments> intrariInvalide() {
        return Stream.of(
                Arguments.of(new BigDecimal("-0.01"), 10),
                Arguments.of(new BigDecimal("10"), 101),
                Arguments.of(new BigDecimal("10"), -1));
    }

    @ParameterizedTest(name = "[{index}] preț={0}, reducere={1}% → excepție")
    @MethodSource("intrariInvalide")
    void respingeIntrarileInvalide(BigDecimal price, int percent) {
        assertThrows(IllegalArgumentException.class, () -> calc.withDiscount(price, percent));
    }
}
```

```text
└─ ParametrizedDemoTest
   ├─ coduriDeSucces()
   │  ├─ HTTP 200 este succes ✔
   │  ├─ HTTP 201 este succes ✔
   │  ├─ HTTP 204 este succes ✔
   │  ├─ HTTP 299 este succes ✔
   ├─ reduceri()
   │  ├─ 100.00 lei cu 0% → 100.00 lei ✔
   │  ├─ 100.00 lei cu 15% → 85.00 lei ✔
   │  ├─ 199.99 lei cu 15% → 169.99 lei ✔
   │  ├─ 4.55 lei cu 100% → 0.00 lei ✔
   ├─ respingeIntrarileInvalide()
   │  ├─ [1] preț=-0.01, reducere=10% → excepție ✔
   │  ├─ [2] preț=10, reducere=101% → excepție ✔
   │  ├─ [3] preț=10, reducere=-1% → excepție ✔
Tests run: 11, Failures: 0, Errors: 0, Skipped: 0
```

- **`@ValueSource(ints = {...})`:** un singur parametru simplu (`int`, `String`, `long`, `double`…).
- **`@CsvSource`:** mai mulți parametri pe rând, separați prin virgulă. JUnit convertește automat textul în tipul parametrului, inclusiv în `BigDecimal`. Spațiile de la margini se elimină. O valoare goală înseamnă `null`, iar `''` înseamnă șir gol.
- **`@MethodSource("numeMetoda")`:** o metodă `static` care întoarce un `Stream<Arguments>`. O folosești când datele sunt obiecte complexe sau sunt calculate.
- **`name = "..."`:** controlează cum apare fiecare execuție în raport. `{0}`, `{1}` sunt argumentele, `{index}` e numărul rândului.

Alte surse utile pe care le vei întâlni:

```java
@ParameterizedTest
@NullAndEmptySource
@ValueSource(strings = {"  ", "\t"})
void tokenulGolEsteRespins(String token) {
    assertThrows(IllegalArgumentException.class, () -> AuthHeader.bearer(token));
}

@ParameterizedTest
@EnumSource(value = Role.class, names = {"ADMIN", "QA"})
void rolurilePrivilegiateVadRapoartele(Role role) {
    assertTrue(Permissions.canSeeReports(role));
}

@ParameterizedTest(name = "{0}: {1} → {2}")
@CsvFileSource(resources = "/data/discounts.csv", numLinesToSkip = 1)
void reduceriDinFisier(String caz, BigDecimal price, int percent, BigDecimal expected) {
    assertEquals(expected, new PriceCalculator().withDiscount(price, percent));
}
```

### 4.3 Valorile-limită, transformate în date

Regula „reducerea e între 0 și 100%” are două margini. Tehnica valorilor-limită spune să testăm fiecare margine și vecinii ei.

![Fig. 11 — Valorile-limită pentru reducerea procentuală](/images/sessions/java-kotlin-for-testing/jk_s5/fig11_bva.png)

*Fig. 11 — Valorile-limită pentru reducerea procentuală:*

- **Invalide:** −1 și 101 trebuie să arunce excepție.
- **Valide la margine:** 0 și 100 (plus 1 și 99, dacă aplici varianta cu trei valori).
- **O valoare din mijloc** (50) e suficientă pentru toată clasa de echivalență validă.
- **Testul cu 100** prinde greșeala clasică `>` scrisă `>=`. O vom vedea în Capitolul 6.

### 4.4 Parametrizarea în Kotest: `withData`

În Kotest, testele parametrizate se scriu cu `withData`, din modulul `kotest-framework-datatest`. Datele pot fi valori simple, `Pair`-uri sau, cel mai lizibil, `data class`-uri. Numele fiecărui test se generează din `toString()`, iar pentru data classes asta înseamnă toate câmpurile.

```kotlin
package eu.qualiadept.jvm.s5

import io.kotest.assertions.throwables.shouldThrow
import io.kotest.core.spec.style.FunSpec
import io.kotest.datatest.withData
import io.kotest.matchers.shouldBe
import java.math.BigDecimal

data class DiscountCase(val price: String, val percent: Int, val expected: String)

class DiscountSpec : FunSpec({

    val calc = PriceCalculator()

    context("coduri HTTP de succes") {
        withData(200, 201, 204, 299) { code ->
            isSuccess(code) shouldBe true
        }
    }

    context("reduceri valide") {
        withData(
            DiscountCase("100.00", 0, "100.00"),
            DiscountCase("100.00", 15, "85.00"),
            DiscountCase("199.99", 15, "169.99"),
            DiscountCase("4.55", 100, "0.00"),
        ) { (price, percent, expected) ->
            calc.withDiscount(BigDecimal(price), percent) shouldBe BigDecimal(expected)
        }
    }

    context("intrări invalide") {
        withData(
            nameFn = { "preț=${it.first}, reducere=${it.second}% → excepție" },
            listOf("-0.01" to 10, "10" to 101, "10" to -1)
        ) { (price, percent) ->
            shouldThrow<IllegalArgumentException> { calc.withDiscount(BigDecimal(price), percent) }
        }
    }
})
```

```text
└─ DiscountSpec
   ├─ coduri HTTP de succes -- 200 ✔
   ├─ coduri HTTP de succes -- 201 ✔
   ├─ coduri HTTP de succes -- 204 ✔
   ├─ coduri HTTP de succes -- 299 ✔
   ├─ reduceri valide -- DiscountCase(price=100.00, percent=0, expected=100.00) ✔
   ├─ reduceri valide -- DiscountCase(price=100.00, percent=15, expected=85.00) ✔
   ├─ reduceri valide -- DiscountCase(price=199.99, percent=15, expected=169.99) ✔
   ├─ reduceri valide -- DiscountCase(price=4.55, percent=100, expected=0.00) ✔
   ├─ intrări invalide -- preț=-0.01, reducere=10% → excepție ✔
   ├─ intrări invalide -- preț=10, reducere=101% → excepție ✔
   ├─ intrări invalide -- preț=10, reducere=-1% → excepție ✔
Tests run: 11, Failures: 0, Errors: 0, Skipped: 0
```

- **`withData(200, 201, 204, 299)`** e echivalentul lui `@ValueSource`.
- **Cu o `data class`**, destructurarea `(price, percent, expected)` face corpul testului foarte lizibil.
- **`nameFn`** îți controlează numele testelor, exact ca `name = "..."` din JUnit.
- **`context("...")`** grupează datele pe scenarii în raport.

#### ⚔️ Compară Java vs. Kotlin

| Nevoie | ☕ JUnit 5 | 🟣 Kotest |
|---|---|---|
| Valori simple | `@ValueSource(ints = {...})` | `withData(1, 2, 3) { }` |
| Tabel de date | `@CsvSource({...})` | `withData(DataClass(...), ...)` |
| Date calculate / obiecte | `@MethodSource` + `Stream<Arguments>` | orice listă Kotlin: `withData(lista) { }` |
| Numele execuției | `name = "{0} → {1}"` | `nameFn = { ... }` sau `toString()` |
| Valori nule / goale | `@NullAndEmptySource` | `withData(null, "") { }` |

#### 🕵️ Ochiul de Tester: datele de test sunt și ele cod

Un `@CsvSource` cu 40 de rânduri, fără nicio explicație, e greu de întreținut. Trei reguli simple ajută:

- **Pune în nume intenția**, nu doar valorile: `name = "{0}: {1}% → {2}"`, cu o primă coloană de tip „caz” (`"limita superioară"`, `"preț zero"`).
- **Păstrează un rând per clasă de echivalență și per margine.** 40 de rânduri din aceeași clasă nu cresc acoperirea, doar timpul de rulare.
- **Mută tabelele mari în fișiere** (`@CsvFileSource`), versionate în Git. Analistul de business le poate revizui fără să citească Java.

#### 🧪 Exercițiu de reflexie

Regula de validare a parolei din hapifyMe cere minimum 8 caractere, o cifră și o majusculă. Construiește un tabel `@CsvSource` cu cel mult 6 rânduri care acoperă toate clasele de echivalență și marginea de 8 caractere. Ce rând ți-ar lipsi dacă ai testa doar parole valide?


---

### ⚡ Mini-Lab Cap. 4: Valori-Limită BVA (isValidBoundaryAge)

<JavaKotlinCompiler
  challenge-id="jvm-s5-ch4"
  :title="jvm_s5_ch4_title"
  :description="jvm_s5_ch4_description"
  :initial-java="jvm_s5_ch4_initialJava"
  :initial-kotlin="jvm_s5_ch4_initialKotlin"
  :java-solution="jvm_s5_ch4_javaSolution"
  :kotlin-solution="jvm_s5_ch4_kotlinSolution"
  :hint="jvm_s5_ch4_hint"
  :test-cases="jvm_s5_ch4_tests"
/>

---

## **Capitolul 5: Tag-uri, teste dezactivate și rularea cu Maven Surefire 🏷️**

**🧠 Perspectivă**

O suită reală are sute sau mii de teste. Nu le rulezi pe toate la fiecare commit: înainte de un deploy vrei un „smoke” de două minute, noaptea rulezi regresia completă, iar testele lente sau dependente de mediu le izolezi. Tag-urile, dezactivările și presupunerile sunt uneltele cu care controlezi ce rulează, fără să modifici codul testelor. Ideea e aceeași cu marker-ele din cursul Python for Test Automation (Sesiunea 5).

### 5.1 `@Tag`, `@Disabled` și presupunerile

```java
package eu.qualiadept.jvm.s5;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assumptions.assumeTrue;

@Tag("api")
class CatalogTest {

    @Test
    @Tag("smoke")
    void healthCheck() {
        assertTrue(Http.isSuccess(200));
    }

    @Test
    void catalogulComplet() {
        assertTrue(Http.isSuccess(206));
    }

    @Test
    @Disabled("BUG-142: sortarea după preț este greșită pe staging")
    void sortareDupaPret() {
    }

    @Test
    void doarPeStaging() {
        assumeTrue("staging".equals(System.getProperty("env", "local")), "rulează doar cu -Denv=staging");
        assertTrue(Http.isSuccess(200));
    }
}
```

Rularea completă (`mvn test`):

```text
└─ CatalogTest
   ├─ catalogulComplet() ✔
   ├─ doarPeStaging() ■ Assumption failed: rulează doar cu -Denv=staging
   ├─ healthCheck() ✔
   ├─ sortareDupaPret() ↷ BUG-142: sortarea după preț este greșită pe staging
Tests run: 3, Failures: 0, Errors: 0, Skipped: 2
```

Rularea doar a testelor `smoke` (`mvn test -Dgroups=smoke`):

```text
└─ CatalogTest
   ├─ healthCheck() ✔
Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
```

- **`@Tag("api")` pe clasă** se aplică tuturor metodelor. `@Tag("smoke")` pe metodă se adaugă la acesta.
- **`@Disabled("motiv")`** sare testul și afișează motivul în raport. Scrie mereu motivul și ID-ul bug-ului, altfel testul dezactivat devine un mormânt uitat.
- **`assumeTrue(...)`** abandonează testul (*aborted*), nu îl pică. E potrivit pentru condiții de mediu: rulează doar pe staging, doar cu un anumit browser, doar dacă serviciul extern e disponibil.
- **În raportul Surefire,** testele dezactivate și cele abandonate apar amândouă la `Skipped`.

### 5.2 Maven Surefire: cum rulezi ce vrei

Surefire e plugin-ul Maven care rulează testele în faza `test`. Comenzile pe care le vei folosi zilnic:

| Comandă | Ce face |
|---|---|
| `mvn test` | compilează și rulează toate testele |
| `mvn test -Dtest=PriceCalculatorTest` | o singură clasă |
| `mvn test -Dtest=PriceCalculatorTest#reduceri` | o singură metodă (inclusiv toate execuțiile parametrizate) |
| `mvn test -Dgroups=smoke` | doar testele cu tag-ul `smoke` |
| `mvn test -DexcludedGroups=slow` | totul, mai puțin testele `slow` |
| `mvn test -Dgroups="smoke & api"` | expresie de tag-uri: ambele tag-uri |
| `mvn test -Dsurefire.rerunFailingTestsCount=2` | reîncearcă de cel mult 2 ori testele picate (vezi capitolul 6) |
| `mvn -pl kotlin-tests test` | doar modulul Kotlin, din proiectul multi-modul |

![Fig. 12 — Tag-uri: alegi ce rulezi, fără să modifici codul](/images/sessions/java-kotlin-for-testing/jk_s5/fig12_tags.png)

*Fig. 12 — Tag-uri: alegi ce rulezi, fără să modifici codul:*

- **`-Dgroups=smoke`** selectează doar testele marcate `smoke`.
- **`-DexcludedGroups=slow`** rulează tot, mai puțin testele lente.
- **Tag-urile se compară exact:** `smoke` nu selectează `smoke-ui`. Exact asta implementezi în Provocarea 4.

Ca să nu scrii mereu parametrii, îi poți fixa în `pom.xml`, cu posibilitatea de a-i suprascrie din linia de comandă:

```xml
<properties>
    <groups></groups>
    <excludedGroups>slow</excludedGroups>
</properties>

<plugin>
    <groupId>org.apache.maven.plugins</groupId>
    <artifactId>maven-surefire-plugin</artifactId>
    <configuration>
        <groups>${groups}</groups>
        <excludedGroups>${excludedGroups}</excludedGroups>
    </configuration>
</plugin>
```

Rapoartele se scriu în `target/surefire-reports/`: un fișier `.txt` și unul `.xml` (format JUnit XML) pentru fiecare clasă. Formatul XML e cel pe care îl citesc Jenkins, GitLab și GitHub Actions. În Sesiunea 8 îl vom transforma în raport Allure.

La final, în consolă, vei vedea un rezumat de forma:

```text
[INFO] Tests run: 3, Failures: 0, Errors: 0, Skipped: 2
[INFO] BUILD SUCCESS
```

Diferența dintre **Failure** și **Error** contează la triaj:

- **Failure:** o aserțiune a picat. Codul a făcut altceva decât așteptai.
- **Error:** testul a aruncat o excepție neprevăzută (`NullPointerException`, timeout). Adesea e o problemă de mediu sau chiar a testului.

### 5.3 Tag-uri în Kotest

În Kotest, un tag e un obiect, iar testele se configurează cu `.config(...)`. Filtrarea se face cu proprietatea de sistem `kotest.tags`.

```kotlin
import io.kotest.core.Tag
import io.kotest.core.spec.style.FunSpec
import io.kotest.matchers.shouldBe

object Smoke : Tag()
object Slow : Tag()

class CatalogSpec : FunSpec({

    tags(ApiTag)                                   // tag pentru tot spec-ul

    test("health check").config(tags = setOf(Smoke)) {
        isSuccess(200) shouldBe true
    }

    test("export PDF complet").config(tags = setOf(Slow)) {
        // ...
    }

    test("sortare după preț").config(enabled = false) {
        // BUG-142 – dezactivat până la fix
    }
})

object ApiTag : Tag()
```

```bash
mvn test -Dkotest.tags=Smoke
mvn test -Dkotest.tags='!Slow'
mvn test -Dkotest.tags='Smoke & ApiTag'
```

#### ⚔️ Compară Java vs. Kotlin

| Nevoie | ☕ JUnit 5 | 🟣 Kotest |
|---|---|---|
| Marcare | `@Tag("smoke")` | `object Smoke : Tag()` + `.config(tags = setOf(Smoke))` |
| Dezactivare | `@Disabled("motiv")` | `.config(enabled = false)` sau `xtest("...")` |
| Condiție de mediu | `assumeTrue(...)`, `@EnabledIfSystemProperty` | `.config(enabledIf = { ... })` |
| Filtrare | `-Dgroups=smoke` / `-DexcludedGroups=slow` | `-Dkotest.tags='Smoke & !Slow'` |
| Timp maxim | `@Timeout(5)` | `.config(timeout = 5.seconds)` |

#### 🕵️ Ochiul de Tester: un test dezactivat e o datorie, nu o soluție

Fiecare `@Disabled` ascunde o întrebare fără răspuns: e bug în aplicație sau în test? Păstrează o regulă de echipă: niciun `@Disabled` fără ID de ticket în motiv, iar la fiecare sprint cineva verifică lista lor (`grep -rn "@Disabled" src/test`). Un test dezactivat de 6 luni nu mai testează nimic, dar dă impresia de acoperire.

#### 🧪 Exercițiu de reflexie

Ai 1.200 de teste. 40 sunt `smoke`, 300 sunt `slow` (peste 10 secunde fiecare), iar 25 au nevoie de un serviciu extern care nu e mereu pornit. Ce rulezi la fiecare pull request, ce rulezi noaptea și cum marchezi cele 25 de teste ca să nu blocheze pipeline-ul?


---

### ⚡ Mini-Lab Cap. 5: Filtrare Tag-uri Excluse Surefire (shouldRunTest)

<JavaKotlinCompiler
  challenge-id="jvm-s5-ch5"
  :title="jvm_s5_ch5_title"
  :description="jvm_s5_ch5_description"
  :initial-java="jvm_s5_ch5_initialJava"
  :initial-kotlin="jvm_s5_ch5_initialKotlin"
  :java-solution="jvm_s5_ch5_javaSolution"
  :kotlin-solution="jvm_s5_ch5_kotlinSolution"
  :hint="jvm_s5_ch5_hint"
  :test-cases="jvm_s5_ch5_tests"
/>

---

## **Capitolul 6: Matricea de Decizie QualiAdept, Ochiul de Tester & AI Guardrails 🧭**

**🧠 Perspectivă**

Am învățat uneltele. Rămân două întrebări de inginer: **pe care** o aleg pentru proiectul meu și **cum știu că testele mele chiar prind defecte**? A doua întrebare a devenit urgentă de când o bună parte din teste sunt generate cu ajutorul AI-ului: un asistent scrie repede zeci de teste care trec, dar „verde” nu înseamnă „verificat”.

### 6.1 Matricea de Decizie QualiAdept

| Situația ta | Recomandare | De ce |
|---|---|---|
| Proiect Java existent, echipă Java | **JUnit 5 + AssertJ** | standardul industriei; AssertJ dă mesaje mult mai bune decât aserțiunile de bază |
| Modul Kotlin nou, echipă care iubește Kotlin | **Kotest** (FunSpec / StringSpec) + matchers | idiomatic, `withData` și `assertSoftly` foarte lizibile |
| Proiect mixt Java + Kotlin, aceeași echipă | **JUnit 5 în ambele module**, eventual cu matchers Kotest în Kotlin | un singur framework de învățat, aceleași rapoarte, aceleași tag-uri |
| Teste vechi JUnit 4 | **JUnit 5 + Vintage**, migrare treptată | rulezi totul pe aceeași platformă cât timp migrezi |
| Ai nevoie de multe date de test | `@ParameterizedTest` / `withData`, cu fișiere CSV pentru tabelele mari | un test, multe date, raport separat pe rând |
| Validezi obiecte cu multe câmpuri (răspunsuri API) | `assertAll` / `SoftAssertions` / `assertSoftly` | vezi toate diferențele dintr-o singură rulare |

### 6.2 Testele care nu pot pica

Cel mai periculos test e cel care trece mereu. Trei tipare frecvente, mai ales în codul generat de AI:

1. **Fără aserțiune.** Testul apelează codul și se termină. Trece cât timp nu apare nicio excepție.
2. **Aserțiune trivială.** `assertNotNull(result)` pe o metodă care nu întoarce niciodată `null`.
3. **Aserțiune pe aceeași sursă.** Valoarea așteptată e calculată cu aceeași formulă ca în codul de producție (`assertEquals(price * 0.8, calc.discount(price))`), deci reproduce bug-ul în loc să-l prindă.

Pentru a demonstra, am construit un mutant al calculatorului: am schimbat `percent > 100` în `percent >= 100`. E exact genul de greșeală de o literă pe care o face un om obosit sau un AI grăbit. Apoi am rulat aceleași două suite pe codul original și pe mutant.

```java
package eu.qualiadept.jvm.s5;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

class WeakDiscountTest {
    @Test
    void reducerea() {
        new PriceCalculator().withDiscount(new BigDecimal("100"), 20);   // nicio aserțiune!
    }

    @Test
    void reducereaMare() {
        BigDecimal r = new PriceCalculator().withDiscount(new BigDecimal("100"), 99);
        assertNotNull(r);                                                  // aproape nimic
    }
}

class StrongDiscountTest {
    private final PriceCalculator calc = new PriceCalculator();

    @Test
    void reducerea() {
        assertEquals(new BigDecimal("80.00"), calc.withDiscount(new BigDecimal("100"), 20));
    }

    @Test
    void limitaDe100LaSutaEsteAcceptata() {
        assertEquals(new BigDecimal("0.00"), calc.withDiscount(new BigDecimal("100"), 100));
    }

    @Test
    void peste100LaSutaEsteRespinsa() {
        assertThrows(IllegalArgumentException.class, () -> calc.withDiscount(new BigDecimal("100"), 101));
    }
}
```

Pe codul original:

```text
└─ WeakDiscountTest
   ├─ reducerea() ✔
   ├─ reducereaMare() ✔
└─ StrongDiscountTest
   ├─ limitaDe100LaSutaEsteAcceptata() ✔
   ├─ peste100LaSutaEsteRespinsa() ✔
   ├─ reducerea() ✔
Tests run: 5, Failures: 0, Errors: 0, Skipped: 0
```

Pe mutant (`percent >= 100`):

```text
└─ WeakDiscountTest
   ├─ reducerea() ✔
   ├─ reducereaMare() ✔
└─ StrongDiscountTest
   ├─ limitaDe100LaSutaEsteAcceptata() ✘ java.lang.IllegalArgumentException: Reducere invalidă: 100%
   ├─ peste100LaSutaEsteRespinsa() ✔
   ├─ reducerea() ✔
Tests run: 5, Failures: 1, Errors: 0, Skipped: 0
```

`WeakDiscountTest` e verde în ambele cazuri: nu poate deosebi codul corect de cel greșit. `StrongDiscountTest` prinde mutantul prin testul de la limita de 100%. Fără valoarea-limită din Capitolul 4, și suita „puternică” ar fi ratat defectul.

![Fig. 13 — Mutation testing: îți testează testele](/images/sessions/java-kotlin-for-testing/jk_s5/fig13_mutation.png)

*Fig. 13 — Mutation testing: îți testează testele:*

- **Un instrument de mutation testing** (pe JVM: **PIT / pitest**) modifică automat mici bucăți din codul de producție: `>` în `>=`, `+` în `-`, `return x` în `return 0`.
- **Pentru fiecare mutant, rulează testele.** Dacă un test pică, mutantul e „ucis”. Dacă toate trec, mutantul „supraviețuiește” și ai găsit o gaură în suită.
- **Scorul de mutație** spune cât din cod e cu adevărat *verificat*, nu doar *rulat*. Acoperirea de cod (JaCoCo) ar fi raportat 100% și pentru `WeakDiscountTest`.

Configurația minimă PIT pentru modulul Java, ca să încerci singur:

```xml
<plugin>
    <groupId>org.pitest</groupId>
    <artifactId>pitest-maven</artifactId>
    <version>1.17.0</version>
    <dependencies>
        <dependency>
            <groupId>org.pitest</groupId>
            <artifactId>pitest-junit5-plugin</artifactId>
            <version>1.2.1</version>
        </dependency>
    </dependencies>
    <configuration>
        <targetClasses>
            <param>eu.qualiadept.jvm.s5.*</param>
        </targetClasses>
    </configuration>
</plugin>
```

```bash
mvn test org.pitest:pitest-maven:mutationCoverage
# raportul HTML: target/pit-reports/index.html
```

### 6.3 The Tester's Eye & AI Guardrails

Un asistent AI poate scrie în 30 de secunde 20 de teste JUnit sau Kotest. E un câștig real, cu o condiție: tu rămâi cel care decide ce înseamnă „corect”. Înainte să accepți teste generate, verifică aceste reguli:

1. **Fiecare test are cel puțin o aserțiune** despre un rezultat observabil (valoare, excepție, stare), nu doar „nu a crăpat”.
2. **Valorile așteptate sunt literale** (`"80.00"`), nu recalculate cu formula din producție.
3. **Marginile sunt acoperite:** 0, 100, −1, 101, `null`, șir gol, diacritice. AI-ul testează de obicei „drumul fericit”.
4. **Mesajul de eroare e verificat**, nu doar tipul excepției.
5. **Testele sunt independente:** niciun câmp `static` modificat de un test și citit de altul.
6. **Numele descrie comportamentul**, nu metoda (`reducerea de 101% este respinsă`, nu `testWithDiscount2`).
7. **Pentru codul critic** (prețuri, plăți, permisiuni), rulezi și mutation testing: dacă un mutant supraviețuiește, ceri sau scrii testul care lipsește.

#### 💡 Analogia QualiAdept: „Alarma care sună mereu verde”

Un detector de fum care nu are baterie nu sună niciodată. Arată perfect pe tavan, dar nu te apără de nimic. Un test fără aserțiune e același detector: verde la fiecare rulare, inutil în ziua incendiului. Mutation testing-ul e butonul „Test” de pe detector: simulează un incendiu ca să vezi dacă sună.

#### 🕵️ Ochiul de Tester: reîncercările ascund, nu repară

`rerunFailingTestsCount` din Surefire și `retry` din Kotest sunt utile ca plasă de siguranță pentru testele de UI cu rețea instabilă. Surefire marchează însă un test care trece la a doua încercare drept *flaky*, iar acel raport trebuie citit, nu ignorat. Un test unitar nu are voie să fie instabil: nu are rețea, nu are browser. Dacă unul pică „din când în când”, aproape sigur depinde de ora curentă, de ordinea testelor, de `Random` fără seed sau de o stare partajată. În Provocarea 6 construiești un detector de teste instabile.

#### 🧪 Exercițiu de reflexie

Cere unui asistent AI să genereze teste JUnit 5 pentru `PriceCalculator.withDiscount`. Aplică lista de 7 reguli de mai sus: câte teste trec de toate regulile? Ce mutant ar supraviețui suitei generate?


---

### ⚡ Mini-Lab Cap. 6: Detector de Tautologii AI (detectTautology)

<JavaKotlinCompiler
  challenge-id="jvm-s5-ch6"
  :title="jvm_s5_ch6_title"
  :description="jvm_s5_ch6_description"
  :initial-java="jvm_s5_ch6_initialJava"
  :initial-kotlin="jvm_s5_ch6_initialKotlin"
  :java-solution="jvm_s5_ch6_javaSolution"
  :kotlin-solution="jvm_s5_ch6_kotlinSolution"
  :hint="jvm_s5_ch6_hint"
  :test-cases="jvm_s5_ch6_tests"
/>

---

## **Capitolul 7: Laborator practic – provocări în Java și Kotlin 💻**

**🧠 Perspectivă**

Toate provocările de mai jos sunt și în laboratorul interactiv de pe LMS (componenta „Java vs. Kotlin”), cu aceleași ID-uri, ca să-ți poți salva progresul. Fiecare se rezolvă de două ori: o dată în Java, o dată în Kotlin. Primești codul de pornire, tabelul de teste și un indiciu. Soluțiile complete sunt în Anexă. Toate au fost rulate pe Java 21 și Kotlin 2.0.21 reale, apoi verificate cu motorul de testare al LMS-ului.

Pentru fiecare provocare ai două sarcini:

1. **Implementează funcția**, până trec toate testele din tabel.
2. **Scrie suita de teste** în proiectul Maven al sesiunii: o clasă JUnit 5 în Java și un spec Kotest în Kotlin, cu un test parametrizat (`@CsvSource` / `withData`) care conține exact rândurile din tabel. Arhiva cu codul sursă al sesiunii conține deja aceste suite, ca să te poți verifica.

> 💡 Știai că? Compilatorul interactiv de pe LMS rulează în browser un subset de Java și Kotlin. De aceea funcțiile din provocări primesc și întorc doar tipuri simple (`int`, `double`, `String`, liste de `String`). Codul e însă Java și Kotlin perfect valid, pe care îl poți copia direct în IntelliJ.

### Provocarea 1: Mesajul de Eșec al lui assertEquals

**Scenariu:** Un coleg a scris assertEquals(response.statusCode(), 200) – cu argumentele inversate. Raportul spunea „expected: &lt;404&gt; but was: &lt;200&gt;” și toată echipa a căutat bug-ul în locul greșit. Construiești mesajul corect ca să vezi de ce contează ordinea.

**Dificultate:** ușor · **Concepte:** mesajele de eroare ale aserțiunilor · assertEquals(expected, actual) · ordinea argumentelor expected / actual  
**Material:** Sesiunea 5 – Aserțiuni cu JUnit 5, AssertJ și Kotest

<JavaKotlinCompiler
  challenge-id="jvm-s5-c1"
  :title="jvm_s5_c1_title"
  :description="jvm_s5_c1_description"
  :initial-java="jvm_s5_c1_initialJava"
  :initial-kotlin="jvm_s5_c1_initialKotlin"
  :java-solution="jvm_s5_c1_javaSolution"
  :kotlin-solution="jvm_s5_c1_kotlinSolution"
  :hint="jvm_s5_c1_hint"
  :test-cases="jvm_s5_c1_tests"
/>

---

### Provocarea 2: Linia de Sumar a lui Maven Surefire

**Scenariu:** În consola CI, după mvn test, prima privire merge la linia de sumar. „Failures” înseamnă o aserțiune picată (bug sau test greșit), „Errors” înseamnă o excepție neprevăzută (de obicei mediul sau setup-ul). Un QA senior le citește diferit.

**Dificultate:** mediu · **Concepte:** agregarea rezultatelor · raportul Maven Surefire · diferența dintre Failure și Error  
**Material:** Sesiunea 5 – Rularea testelor cu Maven Surefire

<JavaKotlinCompiler
  challenge-id="jvm-s5-c2"
  :title="jvm_s5_c2_title"
  :description="jvm_s5_c2_description"
  :initial-java="jvm_s5_c2_initialJava"
  :initial-kotlin="jvm_s5_c2_initialKotlin"
  :java-solution="jvm_s5_c2_javaSolution"
  :kotlin-solution="jvm_s5_c2_kotlinSolution"
  :hint="jvm_s5_c2_hint"
  :test-cases="jvm_s5_c2_tests"
/>

---

### Provocarea 3: Aserțiune cu Toleranță pentru Valori double

**Scenariu:** Testul de checkout compara totalul calculat (0.1 + 0.2) cu 0.3 folosind == și pica la fiecare rulare, deși aplicația era corectă. În virgulă mobilă, 0.1 + 0.2 este 0.30000000000000004. Scrii verificarea corectă.

**Dificultate:** mediu · **Concepte:** aritmetica în virgulă mobilă · assertEquals(expected, actual, delta) · Math.abs · toleranța în aserțiuni  
**Material:** Sesiunea 5 – Tehnici avansate de aserțiuni

<JavaKotlinCompiler
  challenge-id="jvm-s5-c3"
  :title="jvm_s5_c3_title"
  :description="jvm_s5_c3_description"
  :initial-java="jvm_s5_c3_initialJava"
  :initial-kotlin="jvm_s5_c3_initialKotlin"
  :java-solution="jvm_s5_c3_javaSolution"
  :kotlin-solution="jvm_s5_c3_kotlinSolution"
  :hint="jvm_s5_c3_hint"
  :test-cases="jvm_s5_c3_tests"
/>

---

### Provocarea 4: Ce Teste Rulează cu -Dgroups=smoke?

**Scenariu:** Pipeline-ul de pull request rulează doar testele @Tag("smoke"), iar cel de noapte rulează tot. Vrei să verifici dinainte, fără să pornești Maven, ce teste ar fi selectate de -Dgroups=smoke.

**Dificultate:** avansat · **Concepte:** filtrarea testelor după @Tag · Stream API: filter + map · substring / indexOf · capcana potrivirii parțiale  
**Material:** Sesiunea 5 – Tag-uri și rularea selectivă (mvn test -Dgroups=...)

<JavaKotlinCompiler
  challenge-id="jvm-s5-c4"
  :title="jvm_s5_c4_title"
  :description="jvm_s5_c4_description"
  :initial-java="jvm_s5_c4_initialJava"
  :initial-kotlin="jvm_s5_c4_initialKotlin"
  :java-solution="jvm_s5_c4_javaSolution"
  :kotlin-solution="jvm_s5_c4_kotlinSolution"
  :hint="jvm_s5_c4_hint"
  :test-cases="jvm_s5_c4_tests"
/>

---

### Provocarea 5: Prețul final cu reducere (valori-limită)

**Scenariu:** Magazinul online aplică cupoane de reducere, iar bug-urile apar mereu la margini: 0%, 100%, 101%. Lucrezi în bani (cenți), ca să eviți surprizele de rotunjire ale lui double. Fiecare test parametrizat din capitol devine aici un rând din tabel.

**Dificultate:** ușor · **Concepte:** @ParameterizedTest · analiza valorilor-limită · Math.round  
**Material:** Sesiunea 5, Capitolul 7, Provocarea 2

<JavaKotlinCompiler
  challenge-id="jvm-s5-c5"
  :title="jvm_s5_c5_title"
  :description="jvm_s5_c5_description"
  :initial-java="jvm_s5_c5_initialJava"
  :initial-kotlin="jvm_s5_c5_initialKotlin"
  :java-solution="jvm_s5_c5_javaSolution"
  :kotlin-solution="jvm_s5_c5_kotlinSolution"
  :hint="jvm_s5_c5_hint"
  :test-cases="jvm_s5_c5_tests"
/>

---

### Provocarea 6: Detectorul de teste instabile

**Scenariu:** După o săptămână de rulări nocturne, unele teste pică „din când în când” fără nicio modificare în cod. Înainte să adaugi rerunFailingTestsCount în Surefire, trebuie să știi exact care sunt. Un test care pică mereu nu e instabil, e un defect, așa că nu îl raportezi aici.

**Dificultate:** avansat · **Concepte:** teste instabile (flaky) · rerun · istoric de rulări  
**Material:** Sesiunea 5, Capitolul 7, Provocarea 6

<JavaKotlinCompiler
  challenge-id="jvm-s5-c6"
  :title="jvm_s5_c6_title"
  :description="jvm_s5_c6_description"
  :initial-java="jvm_s5_c6_initialJava"
  :initial-kotlin="jvm_s5_c6_initialKotlin"
  :java-solution="jvm_s5_c6_javaSolution"
  :kotlin-solution="jvm_s5_c6_kotlinSolution"
  :hint="jvm_s5_c6_hint"
  :test-cases="jvm_s5_c6_tests"
/>

## **Capitolul 8: Recapitulare, concluzii și misiunea practică 🎯**

**🧠 Perspectivă**

Ai trecut de la „rulez și mă uit” la „rulez și mașina îmi spune”. Din Sesiunea 6, fiecare test de API pe care îl vei scrie cu RestAssured va folosi exact ce ai învățat aici: ciclul de viață pentru client și date, aserțiuni soft pentru răspunsuri și teste parametrizate pentru coduri de status și payload-uri.

### 8.1 Recapitulare

| Concept | ☕ Java (JUnit 5 / AssertJ) | 🟣 Kotlin (Kotest) | Ideea de reținut |
|---|---|---|---|
| Test | `@Test void ...()` | `test("...") { }` | un comportament, un nume clar |
| Pregătire / curățenie | `@BeforeEach`, `@AfterEach` | `beforeTest { }`, `afterTest { }` | fiecare test pornește dintr-o stare cunoscută |
| O dată pe clasă | `@BeforeAll static` | `beforeSpec { }` | doar pentru resurse scumpe |
| Izolare | instanță nouă pe test | o instanță pe spec | în Kotest resetezi starea |
| Egalitate | `assertEquals(exp, act)` / `assertThat(act).isEqualTo(exp)` | `act shouldBe exp` | ordinea contează în JUnit |
| Excepții | `assertThrows` / `assertThatThrownBy` | `shouldThrow<T> { }` | verifică și mesajul |
| Verificări multiple | `assertAll` / `SoftAssertions` | `assertSoftly { }` | toate eșecurile odată |
| Parametrizare | `@ValueSource`, `@CsvSource`, `@MethodSource` | `withData(...)` | un rând = o execuție în raport |
| Filtrare | `@Tag`, `-Dgroups` | `Tag`, `-Dkotest.tags` | smoke, regression, slow |
| Calitatea testelor | PIT (mutation testing) | PIT pe bytecode | verde ≠ verificat |

### 8.2 Concluzii

1. **Codul de automatizare are nevoie de teste.** Un helper netestat face ca toate testele care îl folosesc să mintă.
2. **JUnit 5 e platforma, Jupiter și Kotest sunt motoare.** Un singur `mvn test` le rulează pe toate.
3. **Atenție la izolare:** JUnit creează o instanță nouă pe test, Kotest nu.
4. **Ordinea `expected, actual` din JUnit** e o capcană pe care AssertJ și Kotest o evită.
5. **`BigDecimal.equals` compară și scala:** compară prețurile cu aceeași scală sau cu `compareTo`.
6. **Testele parametrizate transformă** tabelele de clase de echivalență și valori-limită direct în cod.
7. **Un test verde nu e neapărat un test bun:** mutation testing-ul îți arată ce nu verifici.

### 8.3 Misiunea practică

În proiectul `qualiadept-java-kotlin-for-testing` (arhiva sesiunii):

1. **Scrie `PriceCalculatorTest`** (Java, JUnit 5 + AssertJ) cu:
   - un `@ParameterizedTest` cu `@CsvSource` pentru cel puțin 6 cazuri (cele 4 valori-limită plus două valori din mijloc);
   - un `@MethodSource` pentru intrările invalide, care verifică și mesajul excepției;
   - un test pentru `withVat`, cu `assertAll` pe trei prețuri.
2. **Scrie `PriceCalculatorSpec`** (Kotlin, Kotest) cu aceleași cazuri, folosind `withData` și `assertSoftly`.
3. **Marchează** testele de limită cu tag-ul `boundary` și rulează doar acele teste: `mvn test -Dgroups=boundary` pentru Java, `-Dkotest.tags=Boundary` pentru Kotlin.
4. **Rulează PIT** pe modulul Java. Dacă supraviețuiește vreun mutant în `PriceCalculator`, scrie testul care îl ucide și notează în `README.md` ce ai adăugat.
5. **Bonus:** convertește suita Kotest la JUnit 5 în Kotlin (`@Test` cu backtick-uri, `assertThrows<T>`) și compară cele două variante ca lizibilitate.

## **Capitolul Bonus: Trei defecte pe care un test unitar le-ar fi prins 📚**

**🧠 Perspectivă**

Fiecare dintre poveștile de mai jos a ajuns la milioane de oameni. Nu din cauza unui algoritm complicat, ci a unui detaliu pe care un test unitar mic, cu date alese bine, l-ar fi prins în câteva milisecunde.

### B.1 Twitter și anul „de săptămână” (29 decembrie 2014)

Pe 29 decembrie 2014, mulți utilizatori ai aplicației Twitter pentru Android au fost deconectați și nu s-au mai putut autentifica timp de câteva ore. Cauza descrisă public de comunitate: un format de dată scris `YYYY` în loc de `yyyy`. În `SimpleDateFormat` din Java (și în standardul Unicode pentru formate de dată), `y` înseamnă anul calendaristic, iar `Y` înseamnă „anul săptămânii” ISO, care pentru zilele de la sfârșitul lui decembrie poate fi deja anul următor. Pe 29 decembrie 2014, codul „credea” că e 2015.

![Foto 4 — Un calendar: zilele de la sfârșitul lui decembrie sunt exact cele la care Y și y diferă](/images/sessions/java-kotlin-for-testing/photos/jk_s5_calendar.jpg)

*Foto 4 — Un calendar: zilele de la sfârșitul lui decembrie sunt exact cele la care Y și y diferă. Sursa: Fluff, Wikimedia Commons, licență CC BY-SA 3.0*

Diferența se vede imediat dacă formatezi câteva date de la sfârșitul lui decembrie cu ambele modele. Am rulat programul de mai jos pe Java 21:

```java
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

class WeekYearDemo {
    public static void main(String[] args) {
        for (String s : new String[]{"2014-12-27", "2014-12-28", "2014-12-29", "2014-12-31", "2015-01-01"}) {
            LocalDate d = LocalDate.parse(s);
            System.out.println(s
                    + " yyyy=" + d.format(DateTimeFormatter.ofPattern("yyyy", Locale.US))
                    + " YYYY(US)=" + d.format(DateTimeFormatter.ofPattern("YYYY", Locale.US))
                    + " YYYY(RO)=" + d.format(DateTimeFormatter.ofPattern("YYYY", Locale.forLanguageTag("ro-RO"))));
        }
    }
}
```

```text
2014-12-27 yyyy=2014 YYYY(US)=2014 YYYY(RO)=2014
2014-12-28 yyyy=2014 YYYY(US)=2015 YYYY(RO)=2014
2014-12-29 yyyy=2014 YYYY(US)=2015 YYYY(RO)=2015
2014-12-31 yyyy=2014 YYYY(US)=2015 YYYY(RO)=2015
2015-01-01 yyyy=2015 YYYY(US)=2015 YYYY(RO)=2015
```

Ieșirea mai arată o capcană: „anul săptămânii” depinde și de regiune. În SUA săptămâna începe duminică, deci 28 decembrie e deja „2015”. În România săptămâna începe luni (ca în standardul ISO), deci „2015” apare de pe 29 decembrie. Un test unitar cu aceste date ar fi prins defectul:

```java
@ParameterizedTest(name = "{0} formatat cu yyyy → {1}")
@CsvSource({"2014-12-28, 2014", "2014-12-29, 2014", "2014-12-31, 2014", "2015-01-01, 2015"})
void anulCalendaristic(String date, String expectedYear) {
    var d = java.time.LocalDate.parse(date);
    var f = java.time.format.DateTimeFormatter.ofPattern("yyyy", java.util.Locale.US);
    assertEquals(expectedYear, d.format(f));
    // cu "YYYY" (anul săptămânii), primele trei rânduri ar pica: ar da 2015
}
```

**Lecția pentru tester:** valorile-limită nu sunt doar numere. Și datele calendaristice au margini: ultima săptămână a anului, 29 februarie, schimbarea orei, 31 decembrie la 23:59:59. Un `@CsvSource` cu aceste date ar fi prins defectul.

### B.2 Secunda intercalară (30 iunie 2012)

În noaptea de 30 iunie spre 1 iulie 2012, la ceasurile atomice ale lumii s-a adăugat o secundă: ora 23:59:60 UTC. Imediat după, mai multe servicii mari au avut probleme: Reddit, LinkedIn, Mozilla și altele au raportat servere cu procesorul la 100% sau aplicații blocate, mai ales pe Linux, cu aplicații Java, Hadoop și Cassandra. Cauza raportată a fost o problemă din nucleul Linux, la tratarea secundei suplimentare, care afecta firele de execuție ce foloseau temporizatoare. Java era printre victimele cele mai vizibile.

![Foto 5 — Secunda intercalară din 2012 afișată de un ceas din Portugalia: 00:59:60, adică 23:59:60 UTC](/images/sessions/java-kotlin-for-testing/photos/jk_s5_leap_second_2012.jpg)

*Foto 5 — Secunda intercalară din 2012, surprinsă pe ceasul unui calculator din Portugalia: timpul nu curge întotdeauna „normal”. Sursa: Japf, Wikimedia Commons, licență CC BY-SA 3.0*

**Lecția pentru tester:** codul care depinde de ceasul sistemului e greu de testat și fragil. Pe JVM soluția e simplă: nu apela `Instant.now()` direct, ci primește un `java.time.Clock` în constructor. În test îi dai un `Clock.fixed(...)` setat exact pe momentul periculos (sfârșit de an, 29 februarie, schimbarea orei) și verifici comportamentul. Testele devin deterministe, iar marginile de timp devin cazuri de test obișnuite.

```kotlin
class SessionPolicy(private val clock: java.time.Clock) {
    fun isExpired(issuedAt: java.time.Instant, ttlSeconds: Long): Boolean =
        java.time.Instant.now(clock).isAfter(issuedAt.plusSeconds(ttlSeconds))
}

class SessionPolicySpec : FunSpec({
    test("token-ul expiră exact după TTL, nu mai devreme") {
        val issued = java.time.Instant.parse("2026-12-31T23:59:00Z")
        val clock = java.time.Clock.fixed(issued.plusSeconds(60), java.time.ZoneOffset.UTC)
        SessionPolicy(clock).isExpired(issued, 60) shouldBe false
        SessionPolicy(java.time.Clock.offset(clock, java.time.Duration.ofSeconds(1))).isExpired(issued, 60) shouldBe true
    }
})
```

### B.3 Debian și linia care „făcea zgomot” (2006–2008)

În 2006, un administrator Debian a observat că instrumentul Valgrind afișa avertismente despre „memorie neinițializată” în OpenSSL. Ca să elimine avertismentele, a comentat două linii din cod. Una dintre ele adăuga, de fapt, entropie generatorului de numere aleatoare. Efectul a fost descoperit abia în mai 2008 (CVE-2008-0166): pe sistemele Debian și Ubuntu afectate, cheile criptografice generate depindeau practic doar de ID-ul procesului. Asta însemna doar câteva zeci de mii de chei posibile pentru fiecare tip și dimensiune. Toate cheile generate în acea perioadă au trebuit înlocuite.

**Lecția pentru tester:** o schimbare făcută ca să „liniștească” un instrument nu e o schimbare neutră. Un test care verifică proprietatea esențială (două chei generate consecutiv sunt diferite, iar valorile au o distribuție plauzibilă) ar fi picat imediat după patch. Și în automatizare, „am comentat linia care dădea warning” e un semnal de alarmă: întreabă-te ce comportament verifica acea linie.

## **Anexă: Soluțiile provocărilor 🔑**

Toate soluțiile au trecut pe Java 21 (Compiler Explorer), pe Kotlin 2.0.21 (Kotlin Playground) și în motorul de testare al LMS-ului. Fiecare cod de pornire pică cel puțin un test, cum trebuie.

### Provocarea 1: Mesajul de Eșec al lui assertEquals

**Soluție – Java:**

```java
public class AssertMessages {
    public static String assertEqualsMessage(int expected, int actual) {
        if (expected == actual) {
            return "PASS";
        }
        return "expected: <" + expected + "> but was: <" + actual + ">";
    }
}
```

**Soluție – Kotlin:**

```kotlin
fun assertEqualsMessage(expected: Int, actual: Int): String {
    if (expected == actual) {
        return "PASS"
    }
    return "expected: <$expected> but was: <$actual>"
}
```

### Provocarea 2: Linia de Sumar a lui Maven Surefire

**Soluție – Java:**

```java
import java.util.List;

public class SurefireReport {
    public static String surefireSummary(List<String> results) {
        int failures = 0;
        int errors = 0;
        int skipped = 0;
        for (String status : results) {
            if (status.equals("FAILED")) {
                failures++;
            } else if (status.equals("ERROR")) {
                errors++;
            } else if (status.equals("SKIPPED")) {
                skipped++;
            }
        }
        return "Tests run: " + results.size() + ", Failures: " + failures
            + ", Errors: " + errors + ", Skipped: " + skipped;
    }
}
```

**Soluție – Kotlin:**

```kotlin
fun surefireSummary(results: List<String>): String {
    var failures = 0
    var errors = 0
    var skipped = 0
    for (status in results) {
        if (status == "FAILED") {
            failures++
        } else if (status == "ERROR") {
            errors++
        } else if (status == "SKIPPED") {
            skipped++
        }
    }
    return "Tests run: ${results.size}, Failures: $failures, Errors: $errors, Skipped: $skipped"
}
```

### Provocarea 3: Aserțiune cu Toleranță pentru Valori double

**Soluție – Java:**

```java
public class Tolerance {
    public static boolean isWithinTolerance(double expected, double actual, double delta) {
        return Math.abs(expected - actual) <= delta;
    }
}
```

**Soluție – Kotlin:**

```kotlin
fun isWithinTolerance(expected: Double, actual: Double, delta: Double): Boolean {
    return Math.abs(expected - actual) <= delta
}
```

### Provocarea 4: Ce Teste Rulează cu -Dgroups=smoke?

**Soluție – Java:**

```java
import java.util.List;

public class TagFilter {
    public static List<String> filterByTag(List<String> tests, String tag) {
        return tests.stream()
            .filter(t -> (t + "#").contains("#" + tag + "#"))
            .map(t -> t.substring(0, t.indexOf("#")))
            .toList();
    }
}
```

**Soluție – Kotlin:**

```kotlin
fun filterByTag(tests: List<String>, tag: String): List<String> {
    return tests
        .filter { t -> (t + "#").contains("#" + tag + "#") }
        .map { t -> t.substring(0, t.indexOf("#")) }
}
```

### Provocarea 5: Prețul final cu reducere (valori-limită)

**Soluție – Java:**

```java
class Main {
    static long finalPrice(int priceCents, int percent) {
        if (priceCents < 0 || percent < 0 || percent > 100) {
            return -1;
        }
        return Math.round(priceCents * (100 - percent) / 100.0);
    }

    public static void main(String[] args) {
        System.out.println(finalPrice(19999, 15));
    }
}
```

**Soluție – Kotlin:**

```kotlin
fun finalPrice(priceCents: Int, percent: Int): Long {
    if (priceCents < 0 || percent < 0 || percent > 100) {
        return -1
    }
    return Math.round(priceCents * (100 - percent) / 100.0)
}

fun main() {
    println(finalPrice(19999, 15))
}
```

### Provocarea 6: Detectorul de teste instabile

**Soluție – Java:**

```java
import java.util.List;

class Main {
    static String nameOf(String run) {
        return run.substring(0, run.indexOf("="));
    }

    static String flakyTests(List<String> runs) {
        String result = "";
        for (String run : runs) {
            String name = nameOf(run);
            boolean flaky = runs.contains(name + "=PASS") && runs.contains(name + "=FAIL");
            boolean seen = ("," + result + ",").contains("," + name + ",");
            if (flaky && !seen) {
                result = result.equals("") ? name : result + "," + name;
            }
        }
        return result;
    }

    public static void main(String[] args) {
        System.out.println(flakyTests(List.of("login=PASS", "login=FAIL", "cart=FAIL")));
    }
}
```

**Soluție – Kotlin:**

```kotlin
fun nameOf(run: String): String = run.substring(0, run.indexOf("="))

fun flakyTests(runs: List<String>): String {
    var result = ""
    for (run in runs) {
        val name = nameOf(run)
        val flaky = runs.contains(name + "=PASS") && runs.contains(name + "=FAIL")
        val seen = ("," + result + ",").contains("," + name + ",")
        if (flaky && !seen) {
            if (result == "") {
                result = name
            } else {
                result = result + "," + name
            }
        }
    }
    return result
}

fun main() {
    println(flakyTests(listOf("login=PASS", "login=FAIL", "cart=FAIL")))
}
```
