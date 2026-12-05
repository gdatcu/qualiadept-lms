---
title: "Sesiunea 2: Structuri de Date & Colecții în Testare — Liste, Seturi, Map-uri și Operații Funcționale (Java Streams vs. Kotlin Collections)"
description: "Structuri de date și colecții în Java 21 vs. Kotlin 2.0: List, Set, Map, Stream API vs. operații funcționale native, Sequence, capcane clasice și 7 provocări interactive."
---

<script setup>
const challenge1Java = `import java.util.List;

public class TestFilter {
    // Filtreaza si returneaza doar testele care contin "FAIL" sau "FLAKY":
    public static List<String> getProblematicTests(List<String> testResults) {
        // TODO: Filtreaza si returneaza doar elementele care contin "FAIL" sau "FLAKY"
        return List.of();
    }

    public static void main(String[] args) {
        List<String> sample = List.of("LOGIN_PASS", "CHECKOUT_FAIL", "API_FLAKY", "SEARCH_PASS");
        System.out.println("Probleme: " + getProblematicTests(sample));
    }
}`

const challenge1Kotlin = `// Filtreaza si returneaza doar testele care contin "FAIL" sau "FLAKY":
fun getProblematicTests(testResults: List<String>): List<String> {
    // TODO: Filtreaza si returneaza doar elementele care contin "FAIL" sau "FLAKY" (indiciu: .filter { ... })
    return listOf()
}

fun main() {
    val sample = listOf("LOGIN_PASS", "CHECKOUT_FAIL", "API_FLAKY", "SEARCH_PASS")
    println("Probleme: \${getProblematicTests(sample)}")
}`

const challenge1JavaSolution = `import java.util.List;

public class TestFilter {
    public static List<String> getProblematicTests(List<String> testResults) {
        return testResults.stream()
            .filter(t -> t.contains("FAIL") || t.contains("FLAKY"))
            .toList();
    }
}`

const challenge1KotlinSolution = `fun getProblematicTests(testResults: List<String>): List<String> {
    return testResults.filter { it.contains("FAIL") || it.contains("FLAKY") }
}`

const challenge1Tests = [
  {
    "name": "Filtrează corect FAIL și FLAKY dintr-o suită mixtă",
    "call": "getProblematicTests([\"LOGIN_PASS\", \"PAYMENT_FAIL\", \"CART_FLAKY\", \"PROFILE_PASS\"])",
    "expected": [
      "PAYMENT_FAIL",
      "CART_FLAKY"
    ]
  },
  {
    "name": "Returnează listă goală când toate testele sunt PASS",
    "call": "getProblematicTests([\"T1_PASS\", \"T2_PASS\", \"T3_PASS\"])",
    "expected": []
  },
  {
    "name": "Păstrează toate elementele când toate sunt eșuate",
    "call": "getProblematicTests([\"AUTH_FAIL\", \"DB_FAIL\"])",
    "expected": [
      "AUTH_FAIL",
      "DB_FAIL"
    ]
  }
]

const challenge2Java = `import java.util.List;

public class TagExtractor {
    // Curata o lista de tag-uri:
    // 1. Elimina duplicatele (folosind Set sau .distinct())
    // 2. Converteste fiecare tag la majuscule (toUpperCase)
    // Returneaza lista de tag-uri unice
    public static List<String> getUniqueUpperTags(List<String> rawTags) {
        // TODO: Elimina duplicatele si trece tag-urile la majuscule
        return List.of();
    }

    public static void main(String[] args) {
        List<String> tags = List.of("smoke", "regression", "smoke", "api", "api");
        System.out.println("Tag-uri unice: " + getUniqueUpperTags(tags));
    }
}`

const challenge2Kotlin = `// Curata o lista de tag-uri:
// 1. Converteste fiecare tag la majuscule (uppercase())
// 2. Elimina duplicatele (folosind .distinct() sau toSet())
fun getUniqueUpperTags(rawTags: List<String>): List<String> {
    // TODO: Elimina duplicatele si trece tag-urile la majuscule
    return listOf()
}

fun main() {
    val tags = listOf("smoke", "regression", "smoke", "api", "api")
    println("Tag-uri unice: \${getUniqueUpperTags(tags)}")
}`

const challenge2JavaSolution = `import java.util.List;

public class TagExtractor {
    public static List<String> getUniqueUpperTags(List<String> rawTags) {
        return rawTags.stream()
            .map(t -> t.toUpperCase())
            .distinct()
            .toList();
    }
}`

const challenge2KotlinSolution = `fun getUniqueUpperTags(rawTags: List<String>): List<String> {
    return rawTags.map { it.uppercase() }.distinct()
}`

const challenge2Tests = [
  {
    "name": "Elimină duplicatele și trece la majuscule",
    "call": "getUniqueUpperTags([\"smoke\", \"regression\", \"smoke\"])",
    "expected": [
      "SMOKE",
      "REGRESSION"
    ]
  },
  {
    "name": "Funcționează corect pe o listă deja unică",
    "call": "getUniqueUpperTags([\"e2e\", \"ui\"])",
    "expected": [
      "E2E",
      "UI"
    ]
  },
  {
    "name": "Returnează listă goală pentru input gol",
    "call": "getUniqueUpperTags([])",
    "expected": []
  }
]

const quick1Java = `public class UniqueCounter {
    public static int countUnique(List<String> items) {
        // TODO: Returneaza numarul de elemente unice din lista
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(countUnique(List.of("ana", "dan", "ana")));
    }
}`
const quick1Kotlin = `fun countUnique(items: List<String>): Int {
    // TODO: Returneaza numarul de elemente unice din lista
    return 0
}

fun main() {
    println(countUnique(listOf("ana", "dan", "ana")))
}`
const quick1JavaSolution = `public class UniqueCounter {
    public static int countUnique(List<String> items) {
        return items.stream().distinct().toList().size();
    }
}`
const quick1KotlinSolution = `fun countUnique(items: List<String>): Int {
    return items.distinct().size
}`
const quick1Tests = [
  {
    "name": "Listă cu duplicate",
    "call": "countUnique([\"ana\", \"dan\", \"ana\", \"ion\"])",
    "expected": 3
  },
  {
    "name": "Toate identice",
    "call": "countUnique([\"bot\", \"bot\", \"bot\"])",
    "expected": 1
  },
  {
    "name": "Listă goală",
    "call": "countUnique([])",
    "expected": 0
  }
]

const quick2Java = `public class AuthHeaderCheck {
    public static boolean hasBearerAuth(String authHeader) {
        // TODO: Returneaza true daca incepe cu "Bearer " si are token nevid
        return false;
    }

    public static void main(String[] args) {
        System.out.println(hasBearerAuth("Bearer eyJhbGci"));
    }
}`
const quick2Kotlin = `fun hasBearerAuth(authHeader: String?): Boolean {
    // TODO: Returneaza true daca incepe cu "Bearer " si are token nevid
    return false
}

fun main() {
    println(hasBearerAuth("Bearer eyJhbGci"))
}`
const quick2JavaSolution = `public class AuthHeaderCheck {
    public static boolean hasBearerAuth(String authHeader) {
        return authHeader != null && authHeader.startsWith("Bearer ") && authHeader.length() > 7;
    }
}`
const quick2KotlinSolution = `fun hasBearerAuth(authHeader: String?): Boolean {
    return authHeader != null && authHeader.startsWith("Bearer ") && authHeader.length > 7
}`
const quick2Tests = [
  {
    "name": "Bearer token valid",
    "call": "hasBearerAuth(\"Bearer eyJhbGci\")",
    "expected": true
  },
  {
    "name": "Prefix Bearer fără token",
    "call": "hasBearerAuth(\"Bearer \")",
    "expected": false
  },
  {
    "name": "Alt tip de auth (Basic)",
    "call": "hasBearerAuth(\"Basic abc123\")",
    "expected": false
  },
  {
    "name": "Header lipsă (null)",
    "call": "hasBearerAuth(null)",
    "expected": false
  }
]

// jvm-s2-c3
const jvm_s2_c3_title = "Provocarea 3: Primul Test Picat din Raport"
const jvm_s2_c3_description = "Implementează findFirstFailure(results) care returnează PRIMUL element din listă care conține \"FAIL\". Dacă nu există niciun test picat, returnează \"NONE\"."
const jvm_s2_c3_hint = "În Java: results.stream().filter(r -> r.contains(\"FAIL\")).findFirst().orElse(\"NONE\"). În Kotlin parcurge lista cu for și fă return la primul rezultat găsit; după buclă returnează \"NONE\"."
const jvm_s2_c3_initialJava = `import java.util.List;

public class FailureFinder {
    // Returneaza primul rezultat care contine "FAIL", altfel "NONE"
    public static String findFirstFailure(List<String> results) {
        // TODO: stream() + filter(...) + findFirst() + orElse("NONE")
        return "NONE";
    }

    public static void main(String[] args) {
        List<String> run = List.of("LOGIN_PASS", "CART_FAIL", "PAYMENT_FAIL");
        System.out.println("Primul esec: " + findFirstFailure(run));
    }
}`
const jvm_s2_c3_initialKotlin = `// Returneaza primul rezultat care contine "FAIL", altfel "NONE"
fun findFirstFailure(results: List<String>): String {
    // TODO: parcurge lista cu for si returneaza primul element care contine "FAIL"
    return "NONE"
}

fun main() {
    val run = listOf("LOGIN_PASS", "CART_FAIL", "PAYMENT_FAIL")
    println("Primul esec: \${findFirstFailure(run)}")
}`
const jvm_s2_c3_javaSolution = `import java.util.List;

public class FailureFinder {
    public static String findFirstFailure(List<String> results) {
        return results.stream()
            .filter(r -> r.contains("FAIL"))
            .findFirst()
            .orElse("NONE");
    }
}`
const jvm_s2_c3_kotlinSolution = `fun findFirstFailure(results: List<String>): String {
    for (result in results) {
        if (result.contains("FAIL")) {
            return result
        }
    }
    return "NONE"
}`
const jvm_s2_c3_tests = [
  {
    "name": "Returnează primul eșec, nu ultimul",
    "call": "findFirstFailure([\"LOGIN_PASS\", \"CART_FAIL\", \"PAYMENT_FAIL\"])",
    "expected": "CART_FAIL"
  },
  {
    "name": "Eșecul poate fi chiar primul element",
    "call": "findFirstFailure([\"AUTH_FAIL\", \"SEARCH_PASS\"])",
    "expected": "AUTH_FAIL"
  },
  {
    "name": "Fără eșecuri: NONE",
    "call": "findFirstFailure([\"A_PASS\", \"B_PASS\"])",
    "expected": "NONE"
  },
  {
    "name": "Listă goală: NONE",
    "call": "findFirstFailure([])",
    "expected": "NONE"
  },
  {
    "name": "FLAKY nu este FAIL",
    "call": "findFirstFailure([\"API_FLAKY\", \"UI_FAIL\"])",
    "expected": "UI_FAIL"
  }
]

// jvm-s2-c4
const jvm_s2_c4_title = "Provocarea 4: Ce Teste Planificate N-au Rulat?"
const jvm_s2_c4_description = "Implementează findNotExecuted(planned, executed) care returnează, în ordinea din planned, ID-urile de teste planificate care NU apar în lista executed."
const jvm_s2_c4_hint = "Filtrează lista planned și păstrează doar elementele pentru care executed.contains(id) este false. În Kotlin scrie lambda-ul cu parametru numit: planned.filter { id -> !executed.contains(id) }."
const jvm_s2_c4_initialJava = `import java.util.List;

public class CoverageGap {
    // Returneaza ID-urile din planned care lipsesc din executed (in ordinea din planned)
    public static List<String> findNotExecuted(List<String> planned, List<String> executed) {
        // TODO: planned.stream().filter(id -> ...).toList()
        return List.of();
    }

    public static void main(String[] args) {
        List<String> planned = List.of("TC-101", "TC-102", "TC-103", "TC-104");
        List<String> executed = List.of("TC-101", "TC-103");
        System.out.println("Nerulate: " + findNotExecuted(planned, executed));
    }
}`
const jvm_s2_c4_initialKotlin = `// Returneaza ID-urile din planned care lipsesc din executed (in ordinea din planned)
fun findNotExecuted(planned: List<String>, executed: List<String>): List<String> {
    // TODO: planned.filter { id -> ... }
    return listOf()
}

fun main() {
    val planned = listOf("TC-101", "TC-102", "TC-103", "TC-104")
    val executed = listOf("TC-101", "TC-103")
    println("Nerulate: \${findNotExecuted(planned, executed)}")
}`
const jvm_s2_c4_javaSolution = `import java.util.List;

public class CoverageGap {
    public static List<String> findNotExecuted(List<String> planned, List<String> executed) {
        return planned.stream()
            .filter(id -> !executed.contains(id))
            .toList();
    }
}`
const jvm_s2_c4_kotlinSolution = `fun findNotExecuted(planned: List<String>, executed: List<String>): List<String> {
    return planned.filter { id -> !executed.contains(id) }
}`
const jvm_s2_c4_tests = [
  {
    "name": "Două cazuri sărite, în ordinea planului",
    "call": "findNotExecuted([\"TC-101\", \"TC-102\", \"TC-103\", \"TC-104\"], [\"TC-101\", \"TC-103\"])",
    "expected": [
      "TC-102",
      "TC-104"
    ]
  },
  {
    "name": "Toate cazurile au rulat",
    "call": "findNotExecuted([\"TC-1\", \"TC-2\"], [\"TC-2\", \"TC-1\"])",
    "expected": []
  },
  {
    "name": "Nimic n-a rulat",
    "call": "findNotExecuted([\"TC-7\", \"TC-8\"], [])",
    "expected": [
      "TC-7",
      "TC-8"
    ]
  },
  {
    "name": "Testele în plus din executed sunt ignorate",
    "call": "findNotExecuted([\"TC-5\"], [\"TC-5\", \"TC-99\"])",
    "expected": []
  },
  {
    "name": "Plan gol",
    "call": "findNotExecuted([], [\"TC-1\"])",
    "expected": []
  }
]

// jvm-s2-c5
const jvm_s2_c5_title = "Provocarea 5: Rata de Succes a Rulării (Capcana Împărțirii Întregi)"
const jvm_s2_c5_description = "Implementează passRate(results) care returnează procentul de teste \"PASS\" din listă, rotunjit la cel mai apropiat întreg (Math.round). Pentru o listă goală returnează 0. Atenție: 2 / 3 * 100 în aritmetică întreagă dă 0!"
const jvm_s2_c5_hint = "Numără testele \"PASS\" cu o buclă, apoi împarte la 100.0 (nu la 100): Math.round(passed * 100.0 / results.size()). În Kotlin folosește results.size (proprietate, fără paranteze). Verifică întâi lista goală!"
const jvm_s2_c5_initialJava = `import java.util.List;

public class PassRate {
    // Procentul de "PASS" rotunjit cu Math.round; 0 pentru lista goala
    public static long passRate(List<String> results) {
        int passed = 0;
        for (String r : results) {
            if (r.equals("PASS")) {
                passed++;
            }
        }
        // TODO: BUG – impartirea intreaga pierde zecimalele. Repar-o si trateaza lista goala.
        return passed / results.size() * 100;
    }

    public static void main(String[] args) {
        System.out.println("Rata: " + passRate(List.of("PASS", "PASS", "FAIL")) + "%");
    }
}`
const jvm_s2_c5_initialKotlin = `// Procentul de "PASS" rotunjit cu Math.round; 0 pentru lista goala
fun passRate(results: List<String>): Long {
    var passed = 0
    for (r in results) {
        if (r == "PASS") {
            passed++
        }
    }
    // TODO: calculeaza procentul cu Math.round(passed * 100.0 / results.size)
    // si trateaza lista goala (atentie: passed / results.size * 100 da 0!)
    return 0
}

fun main() {
    val run = listOf("PASS", "PASS", "FAIL")
    println("Rata: \${passRate(run)}%")
}`
const jvm_s2_c5_javaSolution = `import java.util.List;

public class PassRate {
    public static long passRate(List<String> results) {
        if (results.size() == 0) {
            return 0;
        }
        int passed = 0;
        for (String r : results) {
            if (r.equals("PASS")) {
                passed++;
            }
        }
        return Math.round(passed * 100.0 / results.size());
    }
}`
const jvm_s2_c5_kotlinSolution = `fun passRate(results: List<String>): Long {
    if (results.size == 0) {
        return 0
    }
    var passed = 0
    for (r in results) {
        if (r == "PASS") {
            passed++
        }
    }
    return Math.round(passed * 100.0 / results.size)
}`
const jvm_s2_c5_tests = [
  {
    "name": "2 din 3 trecute: 67%",
    "call": "passRate([\"PASS\", \"PASS\", \"FAIL\"])",
    "expected": 67
  },
  {
    "name": "1 din 3 trecute: 33%",
    "call": "passRate([\"PASS\", \"FAIL\", \"FAIL\"])",
    "expected": 33
  },
  {
    "name": "Toate trecute: 100%",
    "call": "passRate([\"PASS\", \"PASS\"])",
    "expected": 100
  },
  {
    "name": "Niciunul trecut: 0%",
    "call": "passRate([\"FAIL\", \"SKIPPED\"])",
    "expected": 0
  },
  {
    "name": "Listă goală: 0, fără împărțire la zero",
    "call": "passRate([])",
    "expected": 0
  },
  {
    "name": "7 din 8 trecute: 88% (87,5 se rotunjește în sus)",
    "call": "passRate([\"PASS\", \"PASS\", \"PASS\", \"PASS\", \"PASS\", \"PASS\", \"PASS\", \"FAIL\"])",
    "expected": 88
  }
]

// jvm-s2-ch1
const jvm_s2_ch1_title = "Mini-Lab Cap. 1: Detector Rapid de Eșecuri (hasFailures)"
const jvm_s2_ch1_description = "Returnează true dacă lista statuses conține cel puțin un element egal cu \"FAIL\", false altfel."
const jvm_s2_ch1_hint = "Folosește statuses.contains(\"FAIL\") atât în Java cât și în Kotlin."
const jvm_s2_ch1_initialJava = `import java.util.List;

public class SuiteHealth {
    public static boolean hasFailures(List<String> statuses) {
        // TODO: returneaza true daca lista contine "FAIL"
        return false;
    }

    public static void main(String[] args) {
        System.out.println(hasFailures(List.of("PASS", "FAIL", "PASS")));
    }
}`
const jvm_s2_ch1_initialKotlin = `fun hasFailures(statuses: List<String>): Boolean {
    // TODO: returneaza true daca lista contine "FAIL"
    return false
}

fun main() {
    println(hasFailures(listOf("PASS", "FAIL", "PASS")))
}`
const jvm_s2_ch1_javaSolution = `import java.util.List;

public class SuiteHealth {
    public static boolean hasFailures(List<String> statuses) {
        return statuses.contains("FAIL");
    }
}`
const jvm_s2_ch1_kotlinSolution = `fun hasFailures(statuses: List<String>): Boolean = statuses.contains("FAIL")`
const jvm_s2_ch1_tests = [
  {
    "name": "Detectează FAIL în listă",
    "call": "hasFailures([\"PASS\", \"FAIL\", \"PASS\"])",
    "expected": true
  },
  {
    "name": "Toate PASS -> false",
    "call": "hasFailures([\"PASS\", \"PASS\"])",
    "expected": false
  },
  {
    "name": "Listă goală -> false",
    "call": "hasFailures([])",
    "expected": false
  }
]

// jvm-s2-ch2
const jvm_s2_ch2_title = "Mini-Lab Cap. 2: Capetele unei Liste de Teste (firstAndLast)"
const jvm_s2_ch2_description = "Returnează \"<primul> -> <ultimul>\" pentru o listă nevidă, sau \"EMPTY\" dacă lista este goală."
const jvm_s2_ch2_hint = "Parcurge lista cu for-each reținând first și last, sau verifică dimensiunea 0."
const jvm_s2_ch2_initialJava = `import java.util.List;

public class ListBounds {
    public static String firstAndLast(List<String> items) {
        // TODO: returneaza "<first> -> <last>" sau "EMPTY"
        return "EMPTY";
    }

    public static void main(String[] args) {
        System.out.println(firstAndLast(List.of("T1", "T2", "T3")));
    }
}`
const jvm_s2_ch2_initialKotlin = `fun firstAndLast(items: List<String>): String {
    // TODO: returneaza "<first> -> <last>" sau "EMPTY"
    return "EMPTY"
}

fun main() {
    println(firstAndLast(listOf("T1", "T2", "T3")))
}`
const jvm_s2_ch2_javaSolution = `import java.util.List;

public class ListBounds {
    public static String firstAndLast(List<String> items) {
        String first = null;
        String last = null;
        for (String item : items) {
            if (first == null) first = item;
            last = item;
        }
        if (first == null) return "EMPTY";
        return first + " -> " + last;
    }
}`
const jvm_s2_ch2_kotlinSolution = `fun firstAndLast(items: List<String>): String {
    var first: String? = null
    var last: String? = null
    for (item in items) {
        if (first == null) first = item
        last = item
    }
    if (first == null) return "EMPTY"
    return "$first -> $last"
}`
const jvm_s2_ch2_tests = [
  {
    "name": "Listă cu 3 elemente",
    "call": "firstAndLast([\"T1\", \"T2\", \"T3\"])",
    "expected": "T1 -> T3"
  },
  {
    "name": "Listă cu 1 element",
    "call": "firstAndLast([\"ONLY\"])",
    "expected": "ONLY -> ONLY"
  },
  {
    "name": "Listă goală",
    "call": "firstAndLast([])",
    "expected": "EMPTY"
  }
]

// jvm-s2-ch5
const jvm_s2_ch5_title = "Mini-Lab Cap. 5: Pipeline Funcțional Stream vs. Kotlin (extractSlowNames)"
const jvm_s2_ch5_description = "Primește o listă de log-uri (ex: \"SLOW:checkout\", \"OK:login\") și returnează doar numele testelor care încep cu \"SLOW:\", fără prefixul \"SLOW:\"."
const jvm_s2_ch5_hint = "Java: entries.stream().filter(e -> e.startsWith(\"SLOW:\")).map(e -> e.substring(5)).toList(). Kotlin: entries.filter { it.startsWith(\"SLOW:\") }.map { it.substring(5) }."
const jvm_s2_ch5_initialJava = `import java.util.List;

public class SlowExtractor {
    public static List<String> extractSlowNames(List<String> entries) {
        // TODO: filtreaza prefixul "SLOW:" si extrage numele
        return List.of();
    }

    public static void main(String[] args) {
        System.out.println(extractSlowNames(List.of("SLOW:checkout", "OK:login", "SLOW:search")));
    }
}`
const jvm_s2_ch5_initialKotlin = `fun extractSlowNames(entries: List<String>): List<String> {
    // TODO: filtreaza prefixul "SLOW:" si extrage numele
    return listOf()
}

fun main() {
    println(extractSlowNames(listOf("SLOW:checkout", "OK:login", "SLOW:search")))
}`
const jvm_s2_ch5_javaSolution = `import java.util.List;

public class SlowExtractor {
    public static List<String> extractSlowNames(List<String> entries) {
        return entries.stream()
            .filter(e -> e.startsWith("SLOW:"))
            .map(e -> e.substring(5))
            .toList();
    }
}`
const jvm_s2_ch5_kotlinSolution = `fun extractSlowNames(entries: List<String>): List<String> {
    return entries.filter { it.startsWith("SLOW:") }.map { it.substring(5) }
}`
const jvm_s2_ch5_tests = [
  {
    "name": "Extrage doar testele SLOW",
    "call": "extractSlowNames([\"SLOW:checkout\", \"OK:login\", \"SLOW:search\"])",
    "expected": [
      "checkout",
      "search"
    ]
  },
  {
    "name": "Fără teste lente -> listă goală",
    "call": "extractSlowNames([\"OK:a\", \"OK:b\"])",
    "expected": []
  }
]

// jvm-s2-ch6
const jvm_s2_ch6_title = "Mini-Lab Cap. 6: Căutare Scurtcircuitată (firstMatchingTag)"
const jvm_s2_ch6_description = "Returnează primul tag din listă care începe cu prefix (oprindu-se imediat ce îl găsește), sau \"NONE\" dacă nu există."
const jvm_s2_ch6_hint = "Folosește o buclă for-each cu return imediat când t.startsWith(prefix) este true."
const jvm_s2_ch6_initialJava = `import java.util.List;

public class TagFinder {
    public static String firstMatchingTag(List<String> tags, String prefix) {
        // TODO: returneaza primul tag care incepe cu prefix sau "NONE"
        return "NONE";
    }

    public static void main(String[] args) {
        System.out.println(firstMatchingTag(List.of("@ui", "@api-v1", "@api-v2"), "@api"));
    }
}`
const jvm_s2_ch6_initialKotlin = `fun firstMatchingTag(tags: List<String>, prefix: String): String {
    // TODO: returneaza primul tag care incepe cu prefix sau "NONE"
    return "NONE"
}

fun main() {
    println(firstMatchingTag(listOf("@ui", "@api-v1", "@api-v2"), "@api"))
}`
const jvm_s2_ch6_javaSolution = `import java.util.List;

public class TagFinder {
    public static String firstMatchingTag(List<String> tags, String prefix) {
        for (String t : tags) {
            if (t.startsWith(prefix)) {
                return t;
            }
        }
        return "NONE";
    }
}`
const jvm_s2_ch6_kotlinSolution = `fun firstMatchingTag(tags: List<String>, prefix: String): String {
    for (t in tags) {
        if (t.startsWith(prefix)) {
            return t
        }
    }
    return "NONE"
}`
const jvm_s2_ch6_tests = [
  {
    "name": "Găsește primul @api",
    "call": "firstMatchingTag([\"@ui\", \"@api-v1\", \"@api-v2\"], \"@api\")",
    "expected": "@api-v1"
  },
  {
    "name": "Niciun match -> NONE",
    "call": "firstMatchingTag([\"@ui\", \"@smoke\"], \"@db\")",
    "expected": "NONE"
  }
]

// jvm-s2-ch7
const jvm_s2_ch7_title = "Mini-Lab Cap. 7: Curățare Fără Mutare (removeEmptyEntries)"
const jvm_s2_ch7_description = "Returnează o listă nouă care păstrează doar string-urile ne-goale (după .trim()), fără a modifica lista originală."
const jvm_s2_ch7_hint = "Java: values.stream().filter(s -> !s.trim().equals(\"\")).toList(). Kotlin: values.filter { !it.trim().equals(\"\") }."
const jvm_s2_ch7_initialJava = `import java.util.List;

public class CleanList {
    public static List<String> removeEmptyEntries(List<String> values) {
        // TODO: elimina elementele goale sau doar cu spatii
        return List.of();
    }

    public static void main(String[] args) {
        System.out.println(removeEmptyEntries(List.of("smoke", "", "  ", "api")));
    }
}`
const jvm_s2_ch7_initialKotlin = `fun removeEmptyEntries(values: List<String>): List<String> {
    // TODO: elimina elementele goale sau doar cu spatii
    return listOf()
}

fun main() {
    println(removeEmptyEntries(listOf("smoke", "", "  ", "api")))
}`
const jvm_s2_ch7_javaSolution = `import java.util.List;

public class CleanList {
    public static List<String> removeEmptyEntries(List<String> values) {
        return values.stream()
            .filter(s -> !s.trim().equals(""))
            .toList();
    }
}`
const jvm_s2_ch7_kotlinSolution = `fun removeEmptyEntries(values: List<String>): List<String> {
    return values.filter { it.trim() != "" }
}`
const jvm_s2_ch7_tests = [
  {
    "name": "Elimină gol și spații",
    "call": "removeEmptyEntries([\"smoke\", \"\", \"  \", \"api\"])",
    "expected": [
      "smoke",
      "api"
    ]
  },
  {
    "name": "Toate goale -> listă goală",
    "call": "removeEmptyEntries([\"\", \"   \"])",
    "expected": []
  }
]

// jvm-s2-ch8
const jvm_s2_ch8_title = "Mini-Lab Cap. 8: Contor Statusuri Raport (countByStatus)"
const jvm_s2_ch8_description = "Numără câte elemente din lista statuses sunt egale cu target."
const jvm_s2_ch8_hint = "Folosește o buclă for-each și un contor; compară string-urile cu .equals(target)."
const jvm_s2_ch8_initialJava = `import java.util.List;

public class StatusCounter {
    public static int countByStatus(List<String> statuses, String target) {
        // TODO: numara cate elemente sunt egale cu target
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(countByStatus(List.of("PASS", "FAIL", "PASS", "SKIP"), "PASS"));
    }
}`
const jvm_s2_ch8_initialKotlin = `fun countByStatus(statuses: List<String>, target: String): Int {
    // TODO: numara cate elemente sunt egale cu target
    return 0
}

fun main() {
    println(countByStatus(listOf("PASS", "FAIL", "PASS", "SKIP"), "PASS"))
}`
const jvm_s2_ch8_javaSolution = `import java.util.List;

public class StatusCounter {
    public static int countByStatus(List<String> statuses, String target) {
        int count = 0;
        for (String s : statuses) {
            if (s.equals(target)) {
                count++;
            }
        }
        return count;
    }
}`
const jvm_s2_ch8_kotlinSolution = `fun countByStatus(statuses: List<String>, target: String): Int {
    var count = 0
    for (s in statuses) {
        if (s == target) {
            count++
        }
    }
    return count
}`
const jvm_s2_ch8_tests = [
  {
    "name": "Numără PASS",
    "call": "countByStatus([\"PASS\", \"FAIL\", \"PASS\", \"SKIP\"], \"PASS\")",
    "expected": 2
  },
  {
    "name": "Status absent -> 0",
    "call": "countByStatus([\"PASS\", \"PASS\"], \"FAIL\")",
    "expected": 0
  }
]
</script>

# **Sesiunea 2: Structuri de Date & Colecții în Testare — Liste, Seturi, Map-uri și Operații Funcționale (Java Streams vs. Kotlin Collections)**

<CourseProgress :total="8" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/java-kotlin-for-testing/session-2.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/java-kotlin-for-testing/session-2-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă codul sursă (ZIP)</a>
</div>


În orice proiect serios de testare automată, fie că lucrezi cu Selenium, Playwright, RestAssured sau Appium, datele nu vin niciodată câte una. Un test real manipulează **grupuri de valori**:

- lista cu rezultatele celor 50 de teste dintr-o rulare de noapte;
- setul de tag-uri unice (`@Smoke`, `@Regression`, `@Checkout`) după care CI-ul alege ce rulează;
- dicționarul (map-ul) de headere HTTP (`Authorization`, `Content-Type`) sau de parametri de configurare pentru fiecare mediu de test;
- sutele de rânduri ale unui tabel HTML sau câmpurile unui payload JSON, pe care trebuie să le verifici unul câte unul.

În această sesiune vedem, în paralel, cum rezolvă **☕ Java 21** (prin Collections Framework și Stream API) și **🟣 Kotlin 2.0** (prin colecții read-only native și funcții de ordin superior) exact aceleași probleme. Sunt cele mai folosite instrumente din codul de test: dacă le stăpânești, jumătate din aserțiunile pe care le vei scrie vreodată devin o singură linie clară.

Ca și în Sesiunea 1, **fiecare exemplu de cod a fost compilat și rulat pe un JVM real**: Java pe JDK 21 (Compiler Explorer) și Kotlin pe compilatorul oficial 2.0.21 (Kotlin Playground). Rezultatele din comentariile `// →` sunt cele afișate efectiv.

> 💡 Știai că? Pagina acestei sesiuni de pe LMS are două provocări interactive, iar varianta extinsă din acest suport de curs are cinci. Toate cinci folosesc aceleași ID-uri, același cod și aceleași teste ca pe LMS (`jvm-s2-c1` … `jvm-s2-c5`), așa că poți lucra oriunde vrei: în browser, în IntelliJ IDEA sau în proiectul Maven din arhiva sesiunii.

---

## **Capitolul 1: De ce colecții în testare? 📦**

**🧠 Perspectivă**

În Sesiunea 1 am lucrat cu valori izolate: un cod HTTP, un nume de test, o durată. În Python for Test Automation (Sesiunea 2) ai întâlnit deja `list`, `set` și `dict`, iar în QA Manual ai învățat că un singur caz de test rareori e suficient: lucrezi cu clase de echivalență, cu valori-limită și cu tabele de decizie. Toate acestea înseamnă **colecții de date**. Acum vedem cum le modelează cele două limbaje ale JVM-ului și, mai ales, unde te pot păcăli.

### 1.1 Trei întrebări, trei colecții

Aproape orice structură de date din codul de test răspunde la una dintre trei întrebări:

1. **„Contează ordinea și pot avea duplicate?”** → **listă** (`List`). Rezultatele unei rulări, pașii unui scenariu, rândurile unui tabel.
2. **„Contează doar dacă un element există, o singură dată?”** → **set** (`Set`). Tag-uri, ID-uri care trebuie să fie unice, codurile de eroare întâlnite.
3. **„Caut o valoare după o cheie?”** → **map** (`Map`). Headere HTTP, configurații pe medii, numărul de teste pe fiecare status.

![Fig. 1 — Listă, set, map: trei forme pentru date de test](/images/sessions/java-kotlin-for-testing/jk_s2/fig01_list_set_map.png)

*Fig. 1 — Listă, set, map: trei forme pentru date de test:*
- **Lista** păstrează ordinea și duplicatele; accesul se face după poziție (index).
- **Setul** păstrează fiecare valoare o singură dată; întrebarea tipică este „conține?”.
- **Map-ul** asociază fiecărei chei unice o valoare; întrebarea tipică este „ce valoare are cheia X?”.
- **Sub fiecare formă:** exemplul QA corespunzător (rezultatele unei rulări, tag-urile, headerele).

### 1.2 Aceleași clase, două priviri asupra lor

Vestea bună: Java și Kotlin folosesc **aceleași clase de colecții**, cele din pachetul `java.util`. Când creezi o listă mutabilă în Kotlin, la rulare primești un `java.util.ArrayList` obișnuit. Diferența este în **sistemul de tipuri** pe care compilatorul îl pune peste aceste clase.

**☕ Java** are o singură interfață `List`, care include atât metodele de citire (`get`, `size`, `contains`), cât și pe cele de modificare (`add`, `remove`, `set`). Dacă o anumită listă nu acceptă modificări, afli asta abia la rulare, printr-o excepție.

**🟣 Kotlin** împarte fiecare interfață în două: `List` (doar citire, fără `add`) și `MutableList` (citire și scriere). La fel pentru `Set`/`MutableSet` și `Map`/`MutableMap`. Compilatorul refuză orice `add` pe o listă declarată doar pentru citire.

![Fig. 2 — Familia colecțiilor: interfețele Java și tipurile Kotlin](/images/sessions/java-kotlin-for-testing/jk_s2/fig02_collections_family.png)

*Fig. 2 — Familia colecțiilor: interfețele Java și tipurile Kotlin:*
- **Stânga, Java:** `Collection` → `List` și `Set`, plus `Map` separat; toate au metode de modificare.
- **Dreapta, Kotlin:** fiecare interfață are o pereche read-only / mutabilă (`List` / `MutableList`).
- **Jos, la rulare:** ambele ajung la aceleași implementări din `java.util`: `ArrayList`, `LinkedHashSet`, `HashMap`, `LinkedHashMap`.

Putem verifica direct ce clase primim, cu o linie de cod:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        System.out.println(new ArrayList<String>().getClass().getName());     // → java.util.ArrayList
        System.out.println(List.of("a", "b").getClass().getName());            // → java.util.ImmutableCollections$List12
        System.out.println(new HashMap<String, Integer>().getClass().getName()); // → java.util.HashMap
    }
}
```

```kotlin
fun main() {
    println(mutableListOf("a").javaClass.name)     // → java.util.ArrayList
    println(listOf("a", "b").javaClass.name)       // → java.util.Arrays$ArrayList
    println(mutableSetOf("a").javaClass.name)      // → java.util.LinkedHashSet
    println(mutableMapOf("k" to 1).javaClass.name) // → java.util.LinkedHashMap
}
```

Observă două lucruri. Primul: `List.of(...)` din Java nu este un `ArrayList`, ci o clasă internă specială a JDK-ului, imutabilă. Al doilea: în Kotlin, `mutableSetOf` și `mutableMapOf` produc variantele **„Linked”**, care **păstrează ordinea de inserare**. Revenim la acest detaliu în capitolele despre seturi și map-uri, pentru că explică o mulțime de teste instabile.

#### 💡 Analogia QualiAdept: „Aceeași bibliotecă, doi bibliotecari”

Imaginează-ți o bibliotecă în care cărțile stau pe aceleași rafturi, indiferent cine te servește. Bibliotecarul Java îți dă cheia de la toate dulapurile și îți spune „te rog să nu muți nimic”; afli că ai greșit abia când sună alarma. Bibliotecarul Kotlin îți dă, după caz, fie un card de cititor (poți doar să citești), fie unul de bibliotecar (poți și să rearanjezi). Cărțile și rafturile sunt aceleași. Diferă doar cardul primit la intrare.

### 1.3 Unde apar colecțiile într-un framework de testare

În suitele reale, colecțiile sunt peste tot, chiar și acolo unde nu le vezi direct:

- **Datele de intrare ale testelor parametrizate** (Sesiunea 5): o listă de perechi „input → rezultat așteptat”.
- **Răspunsurile API** (Sesiunea 6): un JSON cu o listă de comenzi devine `List<Order>`, iar headerele răspunsului devin `Map<String, String>`.
- **Elementele de pe o pagină** (Sesiunea 7): `driver.findElements(...)` întoarce o `List<WebElement>`.
- **Rapoartele** (Sesiunea 8): numărul de teste pe status, cele mai lente zece teste, tag-urile care au picat.

#### 🕵️ Ochiul de Tester: aserțiunea care compară „aproape” corect

Un tester verifică într-un test de API că lista de roluri ale unui utilizator este `[admin, editor]`. Scrie aserțiunea comparând textul: `roles.toString().equals("[admin, editor]")`. Testul trece luni de zile. Într-o zi, backend-ul schimbă ordinea în care întoarce rolurile, iar testul pică, deși **datele sunt corecte**. Întrebarea corectă de testare era „are utilizatorul exact aceste roluri?”, nu „sunt afișate în această ordine?”. Este o întrebare de **set**, nu de listă. În acest capitol înveți să alegi colecția care pune întrebarea potrivită.

#### 🧪 Exercițiu de reflexie

Gândește-te la ultimul test pe care l-ai scris sau l-ai executat manual. Ce date de intrare avea? Ce verifica? Încearcă să clasifici fiecare grup de date: este o listă (contează ordinea), un set (contează doar prezența) sau un map (cauți după cheie)? Dacă ai găsit un grup pe care îl verificai ca listă, deși ordinea nu conta, tocmai ai identificat o sursă posibilă de teste instabile.

---


---

### ⚡ Mini-Lab Cap. 1: Detector Rapid de Eșecuri (hasFailures)

<JavaKotlinCompiler
  challenge-id="jvm-s2-ch1"
  :title="jvm_s2_ch1_title"
  :description="jvm_s2_ch1_description"
  :initial-java="jvm_s2_ch1_initialJava"
  :initial-kotlin="jvm_s2_ch1_initialKotlin"
  :java-solution="jvm_s2_ch1_javaSolution"
  :kotlin-solution="jvm_s2_ch1_kotlinSolution"
  :hint="jvm_s2_ch1_hint"
  :test-cases="jvm_s2_ch1_tests"
/>

---

## **Capitolul 2: Liste: imutabilitate vs. mutabilitate 📋**

**🧠 Perspectivă**

O **listă** este o colecție ordonată, care permite duplicate și acces după index. Este colecția pe care o vei folosi cel mai des. În Sesiunea 1 (capitolul 4.3) am văzut deja o primă capcană: `final` și `val` blochează variabila, nu conținutul listei. Acum mergem mai departe: cum creezi liste care chiar nu se pot modifica și de ce contează asta pentru stabilitatea suitei de teste.

### 2.1 Liste imutabile pentru date de test fixe

**☕ În Java**, de la versiunea 9 avem metoda fabrică `List.of(...)`, care creează o listă **imutabilă**. Orice încercare de modificare aruncă `UnsupportedOperationException` la rulare:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> environments = List.of("staging", "preprod", "production");
        System.out.println(environments.get(0) + " / total: " + environments.size()); // → staging / total: 3

        try {
            environments.add("dev");
        } catch (UnsupportedOperationException e) {
            System.out.println("add() a esuat: " + e.getClass().getSimpleName()); // → add() a esuat: UnsupportedOperationException
        }
    }
}
```

**🟣 În Kotlin**, `listOf(...)` creează o listă **doar pentru citire**. Tipul ei, `List<String>`, nu are deloc metoda `add`, deci greșeala nu ajunge niciodată la rulare:

```kotlin
fun main() {
    val environments = listOf("staging", "preprod", "production")
    println("${environments[0]} / total: ${environments.size}") // → staging / total: 3
    println(environments.last())                                // → production
}
```

```kotlin
// ❌ NU compilează
fun main() {
    val environments = listOf("staging", "preprod", "production")
    environments.add("dev")
}
```

```text
Unresolved reference 'add'.
```

#### ⚔️ Compară Java vs. Kotlin

| | ☕ Java 21 | 🟣 Kotlin 2.0 |
|---|---|---|
| Listă fixă | `List.of("a", "b")` | `listOf("a", "b")` |
| Acces după index | `list.get(0)` | `list[0]` |
| Dimensiune | `list.size()` | `list.size` |
| Primul / ultimul element | `list.get(0)`, `list.get(list.size() - 1)`, `getFirst()`/`getLast()` din Java 21 | `list.first()`, `list.last()` |
| Ce se întâmplă la `add` | Excepție la **rulare** | Eroare la **compilare** |

Pentru un tester, diferența din ultimul rând contează enorm: în Java, un test care modifică din greșeală o listă de configurare pică doar când rulează acea ramură de cod, poate abia în pipeline-ul de noapte. În Kotlin, codul nici nu se compilează.

### 2.2 Liste mutabile pentru rezultate colectate dinamic

Când acumulezi rezultate în timpul unei rulări, ai nevoie de o listă care crește:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> failedTests = new ArrayList<>();
        failedTests.add("test_checkout_coupon");
        failedTests.add("test_login_invalid_password");
        failedTests.add(0, "test_smoke_homepage");      // inserare la început
        System.out.println(failedTests);                // → [test_smoke_homepage, test_checkout_coupon, test_login_invalid_password]

        failedTests.remove("test_checkout_coupon");
        failedTests.set(0, "test_smoke_home_v2");       // înlocuire după index
        System.out.println(failedTests + " -> " + failedTests.size()); // → [test_smoke_home_v2, test_login_invalid_password] -> 2
    }
}
```

```kotlin
fun main() {
    val failedTests = mutableListOf<String>()
    failedTests.add("test_checkout_coupon")
    failedTests += "test_login_invalid_password"     // operatorul +=
    failedTests.add(0, "test_smoke_homepage")
    println(failedTests)                             // → [test_smoke_homepage, test_checkout_coupon, test_login_invalid_password]

    failedTests -= "test_checkout_coupon"            // operatorul -=
    failedTests[0] = "test_smoke_home_v2"            // înlocuire cu []
    println("$failedTests -> ${failedTests.size}")   // → [test_smoke_home_v2, test_login_invalid_password] -> 2
}
```

### 2.3 Accesul sigur: indexul care nu există

O greșeală clasică în testele de UI: iei „al treilea rând din tabel”, dar tabelul are doar două rânduri. **☕ Java** aruncă `IndexOutOfBoundsException`. **🟣 Kotlin** aruncă aceeași excepție cu `[]`, dar îți oferă și variante sigure, care întorc `null` sau o valoare implicită:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> rows = List.of("Ana Pop", "Ion Ionescu");
        try {
            System.out.println(rows.get(2));
        } catch (IndexOutOfBoundsException e) {
            System.out.println("Eroare: " + e.getMessage()); // → Eroare: Index: 2 Size: 2
        }
        String third = rows.size() > 2 ? rows.get(2) : "<lipsa>";
        System.out.println("Al treilea rand: " + third);      // → Al treilea rand: <lipsa>
    }
}
```

```kotlin
fun main() {
    val rows = listOf("Ana Pop", "Ion Ionescu")
    println("Al treilea rand: ${rows.getOrNull(2)}")              // → Al treilea rand: null
    println("Al treilea rand: ${rows.getOrElse(2) { "<lipsa>" }}") // → Al treilea rand: <lipsa>
    println("Primul rand: ${rows.firstOrNull() ?: "<tabel gol>"}") // → Primul rand: Ana Pop
}
```

Mesajul excepției din Java îți spune exact ce s-a întâmplat (indexul cerut și dimensiunea reală). Când un test de UI pică cu acest mesaj, problema e aproape mereu una dintre două: pagina nu terminase de încărcat tabelul (o problemă de sincronizare, pe care o rezolvăm în Sesiunea 7) sau datele de test nu mai sunt cele presupuse.

### 2.4 Trei feluri de „nu se modifică”

Aici apare o subtilitate pe care chiar și programatorii experimentați o încurcă. Există trei lucruri diferite care sună la fel:

1. **Listă imutabilă** – nimeni nu o poate modifica, niciodată: `List.of(...)`, `List.copyOf(...)`.
2. **Vedere nemodificabilă** (unmodifiable view) – tu nu o poți modifica, dar ea reflectă modificările listei originale: `Collections.unmodifiableList(original)`.
3. **Listă read-only în Kotlin** – tipul nu-ți permite să o modifici, dar obiectul de dedesubt poate fi mutabil.

![Fig. 3 — Trei niveluri de „nu se modifică”](/images/sessions/java-kotlin-for-testing/jk_s2/fig03_three_immutability.png)

*Fig. 3 — Trei niveluri de „nu se modifică”:*
- **Imutabilă (`List.of`, `List.copyOf`):** o copie înghețată; nicio referință nu o mai poate schimba.
- **Vedere (`Collections.unmodifiableList`):** o fereastră spre lista originală; dacă originalul se schimbă, schimbarea se vede prin fereastră.
- **Read-only în Kotlin:** o promisiune a tipului, nu a obiectului; o conversie (`as MutableList`) o poate ocoli.

Să le vedem pe toate trei în acțiune:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> source = new ArrayList<>(List.of("TC-1", "TC-2"));
        List<String> view = Collections.unmodifiableList(source);
        List<String> snapshot = List.copyOf(source);

        source.add("TC-3");                    // modificăm originalul
        System.out.println("view:     " + view);     // → view:     [TC-1, TC-2, TC-3]
        System.out.println("snapshot: " + snapshot); // → snapshot: [TC-1, TC-2]
    }
}
```

```kotlin
fun main() {
    val backing = mutableListOf("TC-1", "TC-2")
    val readOnly: List<String> = backing      // aceeași listă, văzută doar pentru citire
    backing.add("TC-3")
    println("readOnly: $readOnly")             // → readOnly: [TC-1, TC-2, TC-3]

    // o conversie forțată ocolește protecția tipului
    (readOnly as MutableList<String>).add("TC-4")
    println("backing:  $backing")              // → backing:  [TC-1, TC-2, TC-3, TC-4]

    val frozen = backing.toList()             // copie nouă, independentă
    backing.clear()
    println("frozen:   $frozen")               // → frozen:   [TC-1, TC-2, TC-3, TC-4]
}
```

Concluzia practică pentru codul de test: când vrei ca un set de date să rămână **sigur** neschimbat (de exemplu, datele de intrare ale unui test parametrizat, citite o singură dată din fișier), fă o **copie** imutabilă: `List.copyOf(...)` în Java, `toList()` în Kotlin. O vedere sau o variabilă read-only nu te protejează de codul care are încă acces la originalul mutabil.

#### 🕵️ Ochiul de Tester: lista partajată între teste

Un framework de UI ține într-o variabilă statică lista de utilizatori de test „consumați”, ca să nu fie folosiți de două ori. Fiecare test adaugă utilizatorul folosit. Rulate pe rând, testele trec. Rulate în paralel (de exemplu cu `junit.jupiter.execution.parallel.enabled=true`), apar erori aleatorii: doi utilizatori identici, uneori o excepție din interiorul `ArrayList`. Cauza este o listă mutabilă **partajată** între fire de execuție. Soluțiile, în ordinea preferinței: date de test separate pentru fiecare test, colecții create în fiecare test (Sesiunea 5, `@BeforeEach`) sau, dacă partajarea e inevitabilă, colecții sigure pentru fire de execuție, din `java.util.concurrent`.

### 2.5 Regulile metodelor fabrică: `null` și duplicatele

Metodele `List.of`, `Set.of` și `Map.of` din Java au câteva reguli stricte, care surprind adesea:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        try {
            List<String> roles = List.of("admin", null);
        } catch (NullPointerException e) {
            System.out.println("List.of cu null: NullPointerException"); // → List.of cu null: NullPointerException
        }

        List<String> roles = List.of("admin", "editor");
        try {
            System.out.println(roles.contains(null));
        } catch (NullPointerException e) {
            System.out.println("contains(null) pe List.of: NullPointerException"); // → contains(null) pe List.of: NullPointerException
        }

        List<String> withNull = Arrays.asList("admin", null);   // aici null e permis
        System.out.println("Arrays.asList: " + withNull + ", contains(null)=" + withNull.contains(null)); // → Arrays.asList: [admin, null], contains(null)=true
    }
}
```

```kotlin
fun main() {
    val roles = listOf("admin", null)            // tipul devine List<String?>
    println("$roles, contine null: ${null in roles}")  // → [admin, null], contine null: true

    val strict: List<String> = listOf("admin", "editor")
    println(strict.contains("viewer"))           // → false
}
```

Prima regulă e de înțeles: `List.of` refuză valorile `null`, ca să-ți semnaleze devreme datele incomplete. A doua e o capcană adevărată: pe o listă creată cu `List.of`, chiar și **întrebarea** `contains(null)` aruncă `NullPointerException`. Dacă un utilitar de test verifică „lista de roluri conține rolul primit din API?” și rolul vine `null`, testul nu pică cu un mesaj clar, ci se prăbușește cu o excepție. Exact această capcană a apărut la una dintre provocările LMS ale Sesiunii 4.

În Kotlin, `null` face parte din tip (Sesiunea 1, capitolul 5): `listOf("admin", null)` are tipul `List<String?>`, iar întrebarea `null in roles` e perfect legală.

![Fig. 4 — Regulile metodelor fabrică](/images/sessions/java-kotlin-for-testing/jk_s2/fig04_factory_rules.png)

*Fig. 4 — Regulile metodelor fabrică:*
- **`List.of`:** fără `null` (nici la creare, nici la `contains(null)`), duplicatele permise, ordinea păstrată.
- **`Set.of`:** fără `null`, **fără duplicate la creare** (aruncă `IllegalArgumentException`), ordinea de parcurgere **nedefinită**.
- **`Map.of`:** fără chei sau valori `null`, fără chei duplicate, maximum 10 perechi (peste: `Map.ofEntries`).
- **Kotlin:** `listOf`/`setOf`/`mapOf` acceptă `null` dacă tipul o permite; la seturi și map-uri, duplicatele sunt **eliminate în tăcere** (ultima valoare câștigă).

#### 🧪 Exercițiu de reflexie

Ai un fișier CSV cu date de test din care citești o listă de e-mailuri. Una dintre celule e goală și ajunge în program ca `null`. Ce se întâmplă dacă construiești lista cu `List.of(...)` în Java? Dar dacă o construiești cu `listOf(...)` în Kotlin și o declari `List<String>`? Care dintre cele două comportamente ți se pare mai util pentru un tester și de ce?

---


---

### ⚡ Mini-Lab Cap. 2: Capetele unei Liste de Teste (firstAndLast)

<JavaKotlinCompiler
  challenge-id="jvm-s2-ch2"
  :title="jvm_s2_ch2_title"
  :description="jvm_s2_ch2_description"
  :initial-java="jvm_s2_ch2_initialJava"
  :initial-kotlin="jvm_s2_ch2_initialKotlin"
  :java-solution="jvm_s2_ch2_javaSolution"
  :kotlin-solution="jvm_s2_ch2_kotlinSolution"
  :hint="jvm_s2_ch2_hint"
  :test-cases="jvm_s2_ch2_tests"
/>

---

## **Capitolul 3: Seturi: unicitate și căutare rapidă 🏷️**

**🧠 Perspectivă**

Un **set** nu permite elemente duplicate și răspunde foarte repede la întrebarea „conține X?”. În testare, seturile sunt unealta potrivită pentru trei situații: verifici că un API nu întoarce ID-uri duplicate, extragi tag-urile unice dintr-o suită și compari două grupuri de valori fără să te intereseze ordinea. În QA Manual am vorbit despre testarea pe clase de echivalență: un set e chiar reprezentarea în cod a unei „mulțimi” matematice.

![Foto 1 — O etichetă de bagaj](/images/sessions/java-kotlin-for-testing/photos/jk_s2_luggage_tag.jpg)

*Foto 1 — O etichetă de bagaj: un cod unic pentru fiecare valiză, exact ca un element într-un set. Sursa: Tony Webster, Wikimedia Commons, licență CC BY-SA 4.0*

### 3.1 Crearea seturilor și eliminarea automată a duplicatelor

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        Set<String> collectedUsers = new HashSet<>();
        System.out.println(collectedUsers.add("user_qa_1")); // → true
        System.out.println(collectedUsers.add("user_qa_2")); // → true
        System.out.println(collectedUsers.add("user_qa_1")); // → false
        System.out.println("Useri unici: " + collectedUsers.size()); // → Useri unici: 2

        Set<String> criticalTags = Set.of("@Smoke", "@Security", "@Payment");
        System.out.println("E smoke? " + criticalTags.contains("@Smoke")); // → E smoke? true
    }
}
```

```kotlin
fun main() {
    val collectedUsers = mutableSetOf<String>()
    println(collectedUsers.add("user_qa_1")) // → true
    println(collectedUsers.add("user_qa_2")) // → true
    println(collectedUsers.add("user_qa_1")) // → false
    println("Useri unici: ${collectedUsers.size}") // → Useri unici: 2

    val criticalTags = setOf("@Smoke", "@Security", "@Payment")
    println("E smoke? ${"@Smoke" in criticalTags}") // → E smoke? true
}
```

Observă valoarea întoarsă de `add`: `true` dacă elementul era nou, `false` dacă exista deja. E un detector de duplicate gratuit: dacă `add` întoarce `false`, ai găsit un duplicat.

### 3.2 Detectarea duplicatelor într-un răspuns API

Un caz foarte frecvent: endpoint-ul `/users` trebuie să întoarcă utilizatori cu ID-uri unice. Vrem nu doar să aflăm **dacă** există duplicate, ci și **care** sunt:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<Integer> ids = List.of(101, 102, 103, 102, 104, 101);
        Set<Integer> seen = new HashSet<>();
        Set<Integer> duplicates = new TreeSet<>();     // TreeSet: sortat, ca să afișăm stabil
        for (int id : ids) {
            if (!seen.add(id)) {
                duplicates.add(id);
            }
        }
        System.out.println("ID-uri unice: " + seen.size() + " din " + ids.size()); // → ID-uri unice: 4 din 6
        System.out.println("Duplicate: " + duplicates);                             // → Duplicate: [101, 102]
    }
}
```

```kotlin
fun main() {
    val ids = listOf(101, 102, 103, 102, 104, 101)
    val duplicates = ids.groupingBy { it }.eachCount().filter { it.value > 1 }.keys
    println("ID-uri unice: ${ids.toSet().size} din ${ids.size}") // → ID-uri unice: 4 din 6
    println("Duplicate: $duplicates")                              // → Duplicate: [101, 102]
    println("Fara duplicate? ${ids.size == ids.toSet().size}")     // → Fara duplicate? false
}
```

Varianta Kotlin folosește `groupingBy { }.eachCount()`, pe care o explicăm pe larg în capitolul 5. Ultima linie e o aserțiune clasică într-o singură expresie: „lista are tot atâtea elemente câte are setul ei”. Dacă diferă, există duplicate.

### 3.3 De ce e rapid un `HashSet`

Pentru a afla dacă o listă conține un element, programul trebuie, în cel mai rău caz, să le verifice pe toate. Un `HashSet` calculează din element un număr (codul hash) și merge direct la „sertarul” corespunzător. Pentru 10 elemente, diferența nu se simte. Pentru o listă de 100.000 de ID-uri, verificată pentru fiecare dintre alte 100.000 de ID-uri, diferența este între câteva milisecunde și câteva minute de rulare.

![Fig. 5 — Căutarea într-o listă vs. într-un HashSet](/images/sessions/java-kotlin-for-testing/jk_s2/fig05_hash_lookup.png)

*Fig. 5 — Căutarea într-o listă vs. într-un HashSet:*
- **Sus, lista:** `contains` compară elementul căutat cu fiecare element, pe rând, până îl găsește.
- **Jos, HashSet:** codul hash al elementului indică direct sertarul (bucket-ul) în care trebuie căutat.
- **Concluzia:** pentru verificări repetate de apartenență, transformă întâi lista în set (`new HashSet<>(list)` / `list.toSet()`).

> 💡 Știai că? Un `HashSet` din Java este, în interior, un `HashMap` în care elementele setului sunt cheile, iar valorile sunt un obiect fix, ignorat. De aceea seturile și map-urile au exact aceleași reguli despre `equals`, `hashCode` și ordine.

### 3.4 Ordinea: trei seturi, trei comportamente

Aici e una dintre cele mai frecvente surse de teste instabile din proiectele Java. Un `HashSet` **nu garantează nicio ordine** de parcurgere. Un `LinkedHashSet` păstrează ordinea de inserare. Un `TreeSet` păstrează elementele sortate:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> tags = List.of("smoke", "api", "regression", "ui", "checkout");
        System.out.println("HashSet:       " + new HashSet<>(tags));       // → HashSet:       [ui, regression, smoke, api, checkout]
        System.out.println("LinkedHashSet: " + new LinkedHashSet<>(tags)); // → LinkedHashSet: [smoke, api, regression, ui, checkout]
        System.out.println("TreeSet:       " + new TreeSet<>(tags));       // → TreeSet:       [api, checkout, regression, smoke, ui]
    }
}
```

```kotlin
fun main() {
    val tags = listOf("smoke", "api", "regression", "ui", "checkout")
    println("setOf:     ${tags.toSet()}")          // → setOf:     [smoke, api, regression, ui, checkout]
    println("hashSetOf: ${hashSetOf(*tags.toTypedArray())}") // → hashSetOf: [smoke, api, ui, checkout, regression]
    println("sortedSet: ${tags.toSortedSet()}")    // → sortedSet: [api, checkout, regression, smoke, ui]
}
```

![Fig. 6 — Aceleași elemente, trei ordini diferite](/images/sessions/java-kotlin-for-testing/jk_s2/fig06_set_order.png)

*Fig. 6 — Aceleași elemente, trei ordini diferite:*
- **`HashSet`:** ordinea depinde de codurile hash și de capacitatea internă; poate diferi între versiuni de JDK.
- **`LinkedHashSet`** (implicit în Kotlin pentru `setOf`/`mutableSetOf`): ordinea în care ai adăugat elementele.
- **`TreeSet`** (`toSortedSet()` în Kotlin): ordinea naturală, alfabetică pentru text.

Ordinea afișată mai sus pentru `HashSet` este cea de pe JDK-ul pe care am rulat exemplul. Observă că `hashSetOf` din Kotlin, care creează tot un `java.util.HashSet`, a afișat **altă ordine** pentru exact aceleași elemente: setul a fost construit cu altă capacitate internă, deci elementele au ajuns în alte sertare. **Nu te baza pe ordinea unui `HashSet`.** Specificația spune explicit că nu e garantată, iar Capitolul Bonus arată ce s-a întâmplat cu mii de teste care s-au bazat totuși pe ea. Mai mult, la seturile create cu `Set.of(...)`, JDK-ul **amestecă intenționat** ordinea la fiecare pornire a JVM-ului, ca să te oblige să nu depinzi de ea: același program poate afișa ordini diferite la două rulări consecutive.

#### 🕵️ Ochiul de Tester: compară seturi, nu texte

Ai un test care verifică tag-urile unui articol, primite dintr-un API. Varianta fragilă: `assertEquals("[api, smoke]", tags.toString())`. Varianta robustă compară **seturi**: `assertEquals(Set.of("api", "smoke"), new HashSet<>(tags))`. Egalitatea a două seturi ignoră ordinea, iar mesajul de eșec arată clar ce lipsește. În Kotlin: `tags.toSet() shouldBe setOf("api", "smoke")` (cu Kotest, în Sesiunea 5). Dacă ordinea **chiar contează** (de exemplu, tag-urile trebuie afișate alfabetic în interfață), atunci testul trebuie să o spună explicit și să compare liste.

### 3.5 Operații pe mulțimi: reuniune, intersecție, diferență

Seturile permit operațiile din matematică, extrem de utile când compari ce „ar trebui” cu ce „este”:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        Set<String> planned = new TreeSet<>(List.of("smoke", "api", "ui", "checkout"));
        Set<String> executed = new TreeSet<>(List.of("smoke", "api", "search"));

        Set<String> common = new TreeSet<>(planned);
        common.retainAll(executed);                       // intersecție
        Set<String> notRun = new TreeSet<>(planned);
        notRun.removeAll(executed);                       // diferență
        Set<String> all = new TreeSet<>(planned);
        all.addAll(executed);                             // reuniune

        System.out.println("Rulate din plan: " + common); // → Rulate din plan: [api, smoke]
        System.out.println("Nerulate:        " + notRun); // → Nerulate:        [checkout, ui]
        System.out.println("Toate tag-urile: " + all);    // → Toate tag-urile: [api, checkout, search, smoke, ui]
        System.out.println("Plan acoperit?   " + executed.containsAll(planned)); // → Plan acoperit?   false
    }
}
```

```kotlin
fun main() {
    val planned = setOf("smoke", "api", "ui", "checkout")
    val executed = setOf("smoke", "api", "search")

    println("Rulate din plan: ${planned intersect executed}") // → Rulate din plan: [smoke, api]
    println("Nerulate:        ${planned subtract executed}")  // → Nerulate:        [ui, checkout]
    println("Toate tag-urile: ${planned union executed}")     // → Toate tag-urile: [smoke, api, ui, checkout, search]
    println("In plus:         ${executed - planned}")         // → In plus:         [search]
    println("Plan acoperit?   ${executed.containsAll(planned)}") // → Plan acoperit?   false
}
```

![Fig. 7 — Operații pe mulțimi aplicate pe tag-uri](/images/sessions/java-kotlin-for-testing/jk_s2/fig07_set_ops.png)

*Fig. 7 — Operații pe mulțimi aplicate pe tag-uri:*
- **Intersecția** (`retainAll` / `intersect`): ce era în plan și a și rulat.
- **Diferența** (`removeAll` / `subtract`, `-`): ce era în plan și **nu** a rulat, adică exact lacuna de acoperire.
- **Reuniunea** (`addAll` / `union`): toate tag-urile întâlnite, din ambele surse.

Observă o diferență de stil importantă: în Java, `retainAll`, `removeAll` și `addAll` **modifică** setul pe care sunt apelate, de aceea facem întâi o copie. În Kotlin, `intersect`, `subtract` și `union` întorc **seturi noi** și lasă originalele neatinse.

#### ⚔️ Compară Java vs. Kotlin

| Operație | ☕ Java 21 | 🟣 Kotlin 2.0 |
|---|---|---|
| Set fix | `Set.of(...)` (ordine nedefinită) | `setOf(...)` (ordinea de inserare) |
| Set mutabil | `new HashSet<>()` | `mutableSetOf()` |
| Apartenență | `set.contains(x)` | `x in set` |
| Intersecție | `copie.retainAll(alt)` (modifică) | `a intersect b` (set nou) |
| Diferență | `copie.removeAll(alt)` | `a subtract b`, `a - b` |
| Reuniune | `copie.addAll(alt)` | `a union b`, `a + b` |
| Duplicate la creare | `Set.of("a", "a")` aruncă excepție | `setOf("a", "a")` le elimină |

### 3.6 Obiecte proprii în seturi: rolul lui `equals` și `hashCode`

Un set decide că două elemente sunt „același element” cu ajutorul metodelor `equals` și `hashCode`. Pentru text și numere, funcționează de la sine. Pentru obiectele tale, funcționează doar dacă le definești corect. Cea mai simplă cale: **`record`** în Java și **`data class`** în Kotlin, care generează automat ambele metode (le studiem în detaliu în Sesiunea 4):

```java
import java.util.*;

class Main {
    record User(String email, String role) {}
    static class LegacyUser {                      // clasă fără equals/hashCode
        final String email;
        LegacyUser(String email) { this.email = email; }
    }

    public static void main(String[] args) {
        Set<User> users = new HashSet<>();
        users.add(new User("ana@qa.ro", "admin"));
        users.add(new User("ana@qa.ro", "admin"));
        System.out.println("record:  " + users.size() + " element(e)");   // → record:  1 element(e)

        Set<LegacyUser> legacy = new HashSet<>();
        legacy.add(new LegacyUser("ana@qa.ro"));
        legacy.add(new LegacyUser("ana@qa.ro"));
        System.out.println("clasa simpla: " + legacy.size() + " element(e)"); // → clasa simpla: 2 element(e)
    }
}
```

```kotlin
data class User(val email: String, val role: String)
class LegacyUser(val email: String)

fun main() {
    val users = setOf(User("ana@qa.ro", "admin"), User("ana@qa.ro", "admin"))
    println("data class: ${users.size} element(e)")       // → data class: 1 element(e)

    val legacy = setOf(LegacyUser("ana@qa.ro"), LegacyUser("ana@qa.ro"))
    println("clasa simpla: ${legacy.size} element(e)")    // → clasa simpla: 2 element(e)
}
```

Clasa „simplă” moștenește `equals` de la `Object`, care compară **identitatea** (adresa din memorie), nu conținutul. Două obiecte create separat, cu exact aceleași date, sunt considerate diferite, iar setul nu elimină duplicatul. Într-un test care verifică „API-ul nu întoarce utilizatori duplicați”, o astfel de clasă face ca aserțiunea să treacă mereu, chiar și când există duplicate. E un test care nu poate pica, cel mai periculos tip de test.

#### 💡 Analogia QualiAdept: „Verificarea la intrarea în eveniment”

La intrarea într-o conferință, voluntarii verifică lista de invitați. Dacă verifică după **numele de pe ecusonul** fiecăruia, nimeni nu intră de două ori (asta face `equals` bazat pe date, ca la `record` și `data class`). Dacă verifică doar „am mai văzut **exact această persoană** azi?”, cineva care iese, își schimbă haina și revine trece din nou (asta face `equals` moștenit de la `Object`). Setul e doar voluntarul: corectitudinea depinde de regula de comparare pe care i-ai dat-o.

---


---

### ⚡ Mini-Lab Practic: Numărare Utilizatori Unici cu Set/Distinct (`countUnique`)

<JavaKotlinCompiler
  challenge-id="jvm-s2-q1"
  title="Mini-Lab: Numărare Elemente Unice (countUnique)"
  description="Implementează funcția countUnique(items) care returnează numărul de elemente distincte dintr-o listă de string-uri."
  :initial-java="quick1Java"
  :initial-kotlin="quick1Kotlin"
  :java-solution="quick1JavaSolution"
  :kotlin-solution="quick1KotlinSolution"
  hint="Folosește items.stream().distinct().toList().size() în Java sau items.distinct().size în Kotlin."
  :test-cases="quick1Tests"
/>

---

## **Capitolul 4: Map-uri: headere, configurații și contoare 🗺️**

**🧠 Perspectivă**

Un **map** (dicționar) asociază fiecărei **chei unice** o **valoare**. Dacă lista răspunde la „ce e pe poziția 3?”, map-ul răspunde la „ce valoare are `Content-Type`?”. În testarea API, map-urile sunt peste tot: headerele cererii și ale răspunsului, parametrii de query, corpul unui JSON simplu, configurația pentru fiecare mediu. În Python ai lucrat cu `dict`. În Java și Kotlin, ideea e aceeași, dar cu reguli mai stricte despre tipuri și despre valorile lipsă.

### 4.1 Headere fixe și context de test mutabil

**☕ În Java**, `Map.of(cheie1, valoare1, cheie2, valoare2, ...)` creează un map imutabil, iar `HashMap` unul mutabil:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        Map<String, String> defaultHeaders = Map.of(
            "Content-Type", "application/json",
            "Accept", "application/json",
            "X-Client-Version", "2.4.0"
        );
        System.out.println("Accept: " + defaultHeaders.get("Accept")); // → Accept: application/json

        Map<String, Object> testContext = new HashMap<>();
        testContext.put("browser", "chromium");
        testContext.put("headless", true);
        testContext.put("timeoutMs", 5000);
        testContext.put("browser", "firefox");           // put pe cheie existentă = suprascriere

        System.out.println("Browser: " + testContext.get("browser"));                   // → Browser: firefox
        System.out.println("Token: " + testContext.getOrDefault("token", "ANON_TOKEN")); // → Token: ANON_TOKEN
        System.out.println("Are timeout? " + testContext.containsKey("timeoutMs"));      // → Are timeout? true
    }
}
```

**🟣 În Kotlin**, perechile se scriu cu operatorul `to`, iar citirea și scrierea se fac cu `[]`:

```kotlin
fun main() {
    val defaultHeaders = mapOf(
        "Content-Type" to "application/json",
        "Accept" to "application/json",
        "X-Client-Version" to "2.4.0"
    )
    println("Accept: ${defaultHeaders["Accept"]}") // → Accept: application/json

    val testContext = mutableMapOf<String, Any>(
        "browser" to "chromium",
        "headless" to true,
        "timeoutMs" to 5000
    )
    testContext["browser"] = "firefox"

    println("Browser: ${testContext["browser"]}")                        // → Browser: firefox
    println("Token: ${testContext.getOrDefault("token", "ANON_TOKEN")}")  // → Token: ANON_TOKEN
    println("Token: ${testContext["token"] ?: "ANON_TOKEN"}")            // → Token: ANON_TOKEN
    println("Are timeout? ${"timeoutMs" in testContext}")                // → Are timeout? true
}
```

În Kotlin, `testContext["token"]` întoarce `String?`/`Any?`, adică **poate fi `null`**, iar compilatorul te obligă să tratezi cazul. Operatorul Elvis `?:` (Sesiunea 1) face asta într-un mod foarte lizibil.

![Fig. 8 — Anatomia unui map de headere HTTP](/images/sessions/java-kotlin-for-testing/jk_s2/fig08_map_headers.png)

*Fig. 8 — Anatomia unui map de headere HTTP:*
- **Coloana din stânga:** cheile, unice (`Content-Type`, `Accept`, `Authorization`).
- **Coloana din dreapta:** valorile, care se pot repeta (două chei pot avea aceeași valoare `application/json`).
- **Săgețile:** `get(cheie)` duce direct la valoare; o cheie care lipsește întoarce `null` (sau valoarea implicită, cu `getOrDefault`).

### 4.2 Cheia care lipsește: trei comportamente

Ce se întâmplă când ceri o cheie care nu există? Răspunsul diferă și e important să-l alegi conștient:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        Map<String, String> headers = new HashMap<>(Map.of("Accept", "application/json"));

        System.out.println(headers.get("Authorization"));                     // → null
        System.out.println(headers.getOrDefault("Authorization", "<fara>")); // → <fara>

        String auth = Objects.requireNonNullElse(headers.get("Authorization"), "Bearer anon");
        System.out.println(auth);                                            // → Bearer anon

        headers.putIfAbsent("Accept", "text/html");      // nu suprascrie
        headers.putIfAbsent("User-Agent", "QualiAdept-Tests/1.0");
        System.out.println(new TreeMap<>(headers));      // → {Accept=application/json, User-Agent=QualiAdept-Tests/1.0}
    }
}
```

```kotlin
fun main() {
    val headers = mutableMapOf("Accept" to "application/json")

    println(headers["Authorization"])                        // → null
    println(headers.getOrElse("Authorization") { "<fara>" }) // → <fara>
    try {
        headers.getValue("Authorization")                    // cere ca cheia să existe
    } catch (e: NoSuchElementException) {
        println("getValue: ${e.message}")                    // → getValue: Key Authorization is missing in the map.
    }

    headers.putIfAbsent("Accept", "text/html")
    headers.getOrPut("User-Agent") { "QualiAdept-Tests/1.0" }
    println(headers)                                         // → {Accept=application/json, User-Agent=QualiAdept-Tests/1.0}
}
```

Pentru un tester, `getValue` din Kotlin e foarte util într-o aserțiune: dacă headerul obligatoriu lipsește, testul pică imediat, cu un mesaj care numește cheia. Cu `get`, ai primi `null` și o eroare mai târziu, mai greu de înțeles.

### 4.3 Capcana headerelor: majuscule și minuscule

Conform standardului HTTP, numele headerelor **nu țin cont de majuscule**: `Content-Type`, `content-type` și `CONTENT-TYPE` sunt același header. HTTP/2 chiar le transmite obligatoriu cu litere mici. Un `HashMap` obișnuit, în schimb, face diferența:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        Map<String, String> plain = new HashMap<>();
        plain.put("content-type", "application/json");   // așa vine prin HTTP/2
        System.out.println("HashMap:  " + plain.get("Content-Type")); // → HashMap:  null

        Map<String, String> headers = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
        headers.put("content-type", "application/json");
        System.out.println("TreeMap:  " + headers.get("Content-Type")); // → TreeMap:  application/json
        System.out.println("CONTENT:  " + headers.get("CONTENT-TYPE")); // → CONTENT:  application/json
    }
}
```

```kotlin
import java.util.TreeMap

fun main() {
    val plain = mapOf("content-type" to "application/json")
    println("mapOf:    ${plain["Content-Type"]}")   // → mapOf:    null

    val headers = TreeMap<String, String>(String.CASE_INSENSITIVE_ORDER)
    headers["content-type"] = "application/json"
    println("TreeMap:  ${headers["Content-Type"]}") // → TreeMap:  application/json
}
```

#### 🕵️ Ochiul de Tester: testul care a picat după trecerea la HTTP/2

Echipa de infrastructură activează HTTP/2 pe gateway-ul de API. A doua zi, zeci de teste de API pică cu `expected application/json but was null`. Nimeni nu a schimbat codul testelor. Cauza: testele citeau headerele într-un `HashMap` simplu, cu cheia `"Content-Type"`, iar serverul trimitea acum `content-type`. Bibliotecile mature (RestAssured, OkHttp, clientul HTTP din JDK) tratează deja numele headerelor fără diferență de majuscule. Problema apare când **copiezi** headerele într-un map propriu. Regula: pentru headere, folosește metodele bibliotecii HTTP sau un map care ignoră diferențele de majuscule.

### 4.4 Parcurgerea unui map și ordinea cheilor

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        Map<String, Integer> durations = new LinkedHashMap<>();   // păstrează ordinea inserării
        durations.put("login", 420);
        durations.put("search", 1310);
        durations.put("checkout", 2875);

        for (Map.Entry<String, Integer> e : durations.entrySet()) {
            System.out.println(e.getKey() + " -> " + e.getValue() + " ms");
        }
        // → login -> 420 ms
        // → search -> 1310 ms
        // → checkout -> 2875 ms
        durations.forEach((name, ms) -> {
            if (ms > 1000) System.out.println("LENT: " + name); 
        });
        // → LENT: search
        // → LENT: checkout
    }
}
```

```kotlin
fun main() {
    val durations = mapOf("login" to 420, "search" to 1310, "checkout" to 2875)

    for ((name, ms) in durations) {          // destructurare a perechii cheie-valoare
        println("$name -> $ms ms")
    }
    // → login -> 420 ms
    // → search -> 1310 ms
    // → checkout -> 2875 ms
    durations.filterValues { it > 1000 }.keys.forEach { println("LENT: $it") }
    // → LENT: search
    // → LENT: checkout
}
```

Și aici ordinea contează: `mapOf` din Kotlin și `LinkedHashMap` din Java păstrează ordinea inserării. `HashMap` și `Map.of` nu o garantează. Dacă raportul tău trebuie să afișeze testele în ordinea rulării, alege explicit un `LinkedHashMap`. Dacă trebuie sortat după nume, alege un `TreeMap`.

### 4.5 Contoare: câte teste pe fiecare status

Una dintre cele mai frecvente operații în rapoartele de testare: numărarea aparițiilor. Fiecare limbaj are o formă idiomatică:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> statuses = List.of("PASS", "FAIL", "PASS", "SKIP", "PASS", "FAIL");
        Map<String, Integer> counts = new TreeMap<>();
        for (String s : statuses) {
            counts.merge(s, 1, Integer::sum);     // dacă există, adună 1; altfel pune 1
        }
        System.out.println(counts); // → {FAIL=2, PASS=3, SKIP=1}
    }
}
```

```kotlin
fun main() {
    val statuses = listOf("PASS", "FAIL", "PASS", "SKIP", "PASS", "FAIL")

    val counts = mutableMapOf<String, Int>()
    for (s in statuses) {
        counts[s] = counts.getOrDefault(s, 0) + 1
    }
    println(counts)                                   // → {PASS=3, FAIL=2, SKIP=1}
    println(statuses.groupingBy { it }.eachCount())   // → {PASS=3, FAIL=2, SKIP=1}
}
```

#### ⚔️ Compară Java vs. Kotlin

| Operație | ☕ Java 21 | 🟣 Kotlin 2.0 |
|---|---|---|
| Map fix | `Map.of("k", "v")` (max. 10 perechi) | `mapOf("k" to "v")` |
| Map mutabil | `new HashMap<>()` | `mutableMapOf()` |
| Citire | `map.get(k)` | `map[k]` (tip nullable) |
| Scriere | `map.put(k, v)` | `map[k] = v` |
| Valoare implicită | `getOrDefault(k, d)` | `getOrDefault`, `getOrElse { }`, `?:` |
| Cheie obligatorie | verificare manuală | `getValue(k)` (excepție clară) |
| Parcurgere | `for (var e : map.entrySet())` | `for ((k, v) in map)` |
| Contor | `merge(k, 1, Integer::sum)` | `groupingBy { }.eachCount()` |
| Ordinea implicită | `HashMap`: nedefinită | `mutableMapOf`: inserare |

#### 💡 Analogia QualiAdept: „Recepția hotelului”

Un map e panoul cu chei de la recepția unui hotel. Fiecare cârlig are un număr unic de cameră (cheia), iar pe cârlig atârnă cheia camerei (valoarea). Recepționerul nu caută prin toate cârligele: merge direct la numărul cerut. Dacă cineva agață o cheie nouă pe un cârlig ocupat, cea veche dispare (asta face `put` pe o cheie existentă). Iar dacă ceri camera 999, care nu există, primești fie „nu avem” (`null`), fie o cameră de rezervă (`getOrDefault`), fie o alarmă imediată (`getValue`). Tu alegi regula.

![Foto 2 — Panoul cu chei al unui hotel](/images/sessions/java-kotlin-for-testing/photos/jk_s2_key_rack.jpg)

*Foto 2 — Panoul cu chei al unui hotel: fiecare cârlig numerotat (cheia) ține o singură cheie de cameră (valoarea). Sursa: Nan Palmero, Wikimedia Commons, licență CC BY 2.0*

#### 🧪 Exercițiu de reflexie

Un răspuns API conține headerul `Set-Cookie` de două ori, cu valori diferite (situație perfect validă în HTTP). Ce se întâmplă dacă îl copiezi într-un `Map<String, String>`? Ce tip de map ar păstra ambele valori? Indiciu: valoarea unui map poate fi chiar o listă, `Map<String, List<String>>`, exact cum face clasa `HttpHeaders` din clientul HTTP al JDK-ului.

---


---

### ⚡ Mini-Lab Practic: Validare Header Authorization (`hasBearerAuth`)

<JavaKotlinCompiler
  challenge-id="jvm-s2-q2"
  title="Mini-Lab: Validare Header Bearer Token"
  description="Verifică dacă authHeader nu este null, începe cu &quot;Bearer &quot; și are un token nevid după prefix (lungime > 7)."
  :initial-java="quick2Java"
  :initial-kotlin="quick2Kotlin"
  :java-solution="quick2JavaSolution"
  :kotlin-solution="quick2KotlinSolution"
  hint="Verifică authHeader != null && authHeader.startsWith(&quot;Bearer &quot;) && authHeader.length() > 7 (în Kotlin .length)."
  :test-cases="quick2Tests"
/>

---

## **Capitolul 5: Operații funcționale: Stream API vs. colecțiile Kotlin 🌊**

**🧠 Perspectivă**

Până acum am parcurs colecțiile cu bucle `for` și am decis manual ce păstrăm. E corect, dar verbos. Ambele limbaje oferă un stil mai expresiv: descrii **ce** vrei să obții („doar testele picate, doar numele lor”), iar biblioteca se ocupă de **cum**. În Python ai făcut asta cu list comprehensions. În Java, uneltele sunt **Stream API** (din Java 8) și expresiile **lambda**. În Kotlin, aceleași operații sunt metode direct pe colecții. Ambele variante folosesc funcții primite ca parametru, pe care le studiem în profunzime în Sesiunea 3.

![Foto 3 — Arhitecții platformei Java (Mark Reinhold, Stuart Marks, Brian Goetz, Alan Bateman și Maurizio Cimadamore) la Devoxx Belgium 2018](/images/sessions/java-kotlin-for-testing/photos/jk_s2_devoxx.jpg)

*Foto 3 — Arhitecții platformei Java (Mark Reinhold, Stuart Marks, Brian Goetz, Alan Bateman și Maurizio Cimadamore) la Devoxx Belgium 2018. Brian Goetz a condus specificația care a adus expresiile lambda și Stream API în Java 8. Sursa: Stephan Janssen (Stephanjanssen), Wikimedia Commons, licență CC BY-SA 4.0*

### 5.1 Primul pipeline: filtrare și transformare

Să luăm rezultatele brute ale unei rulări, sub forma `MODUL_STATUS`, și să extragem modulele care au picat:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> rawResults = List.of("AUTH_PASS", "PAYMENT_FAIL", "CART_PASS", "ORDER_FAIL");

        List<String> failedModules = rawResults.stream()          // 1. sursa
            .filter(r -> r.endsWith("_FAIL"))                     // 2. păstrăm doar FAIL
            .map(r -> r.replace("_FAIL", ""))                     // 3. extragem modulul
            .toList();                                            // 4. colectăm rezultatul

        System.out.println("Module picate: " + failedModules);    // → Module picate: [PAYMENT, ORDER]
    }
}
```

```kotlin
fun main() {
    val rawResults = listOf("AUTH_PASS", "PAYMENT_FAIL", "CART_PASS", "ORDER_FAIL")

    val failedModules = rawResults
        .filter { it.endsWith("_FAIL") }
        .map { it.removeSuffix("_FAIL") }

    println("Module picate: $failedModules")                      // → Module picate: [PAYMENT, ORDER]
}
```

În Kotlin dispar două lucruri: apelul `.stream()` la început și colectarea `.toList()` la final. `filter` și `map` sunt metode directe pe listă și întorc direct o listă nouă. Iar în interiorul lambdei, parametrul unic se numește implicit `it`.

![Fig. 9 — Pipeline-ul unui Stream](/images/sessions/java-kotlin-for-testing/jk_s2/fig09_stream_pipeline.png)

*Fig. 9 — Pipeline-ul unui Stream:*
- **Sursa:** colecția de la care pornim (`rawResults.stream()`).
- **Operațiile intermediare:** `filter`, `map`, `sorted`, `distinct`; fiecare produce un nou stream și nu face nimic până la final.
- **Operația terminală:** `toList`, `count`, `anyMatch`, `collect`; abia ea pornește efectiv procesarea.
- **Kotlin:** aceleași etape, dar fiecare operație produce imediat o listă nouă (sau, cu `asSequence()`, se comportă ca un stream).

![Foto 4 — O linie de îmbuteliere](/images/sessions/java-kotlin-for-testing/photos/jk_s2_bottling.jpg)

*Foto 4 — O linie de îmbuteliere: fiecare sticlă trece prin aceleași etape, una după alta, exact ca elementele unui stream prin `filter` și `map`. Sursa: Olivier Lemoine (Photo-Terroir.fr), Wikimedia Commons, licență CC BY-SA 4.0*

### 5.2 Dicționarul de traducere Java ↔ Kotlin

Cele mai folosite operații au echivalente directe. Tabelul următor e o fișă de lucru pe care merită s-o ai la îndemână:

| Scop | ☕ Java 21 (Stream API) | 🟣 Kotlin 2.0 |
|---|---|---|
| Pornirea pipeline-ului | `list.stream()` | nu e nevoie |
| Filtrare | `.filter(x -> ...)` | `.filter { ... }` |
| Transformare | `.map(x -> ...)` | `.map { ... }` |
| Colectare în listă | `.toList()` (Java 16+) / `.collect(Collectors.toList())` | implicit |
| Numărare cu condiție | `.filter(...).count()` (întoarce `long`) | `.count { ... }` (întoarce `Int`) |
| Există cel puțin unul? | `.anyMatch(...)` | `.any { ... }` |
| Toate îndeplinesc? | `.allMatch(...)` | `.all { ... }` |
| Niciunul? | `.noneMatch(...)` | `.none { ... }` |
| Primul care îndeplinește | `.filter(...).findFirst()` → `Optional` | `.firstOrNull { ... }` → tip nullable |
| Fără duplicate | `.distinct()` | `.distinct()` |
| Sortare | `.sorted(Comparator...)` | `.sortedBy { ... }`, `.sortedDescending()` |
| Primele N | `.limit(n)` | `.take(n)` |
| Sumă | `.mapToLong(...).sum()` | `.sumOf { ... }` |
| Grupare | `Collectors.groupingBy(...)` | `.groupBy { ... }` |
| Împărțire în două | `Collectors.partitioningBy(...)` | `.partition { ... }` |
| Unire în text | `Collectors.joining(", ")` | `.joinToString(", ")` |

![Fig. 10 — Dicționar de operații: Stream API ↔ Kotlin](/images/sessions/java-kotlin-for-testing/jk_s2/fig10_op_mapping.png)

*Fig. 10 — Dicționar de operații: Stream API ↔ Kotlin:*
- **Coloana stângă:** pipeline-ul Java, încadrat de `stream()` la început și o operație terminală la final.
- **Coloana dreaptă:** aceleași operații în Kotlin, apelate direct pe colecție.
- **Liniile de legătură:** echivalențele directe (`anyMatch` ↔ `any`, `findFirst` ↔ `firstOrNull`, `limit` ↔ `take`).

### 5.3 Întrebări rapide despre o rulare: `count`, `any`, `all`, `none`

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> statuses = List.of("PASS", "FAIL", "PASS", "FLAKY", "PASS");

        long passed = statuses.stream().filter(s -> s.equals("PASS")).count();
        boolean anyFailure = statuses.stream().anyMatch(s -> s.equals("FAIL"));
        boolean allGreen = statuses.stream().allMatch(s -> s.equals("PASS"));
        boolean noSkips = statuses.stream().noneMatch(s -> s.equals("SKIP"));

        System.out.println("PASS: " + passed);         // → PASS: 3
        System.out.println("Vreun FAIL? " + anyFailure); // → Vreun FAIL? true
        System.out.println("Toate verzi? " + allGreen);  // → Toate verzi? false
        System.out.println("Fara SKIP? " + noSkips);     // → Fara SKIP? true
    }
}
```

```kotlin
fun main() {
    val statuses = listOf("PASS", "FAIL", "PASS", "FLAKY", "PASS")

    println("PASS: ${statuses.count { it == "PASS" }}")      // → PASS: 3
    println("Vreun FAIL? ${statuses.any { it == "FAIL" }}")  // → Vreun FAIL? true
    println("Toate verzi? ${statuses.all { it == "PASS" }}") // → Toate verzi? false
    println("Fara SKIP? ${statuses.none { it == "SKIP" }}")  // → Fara SKIP? true
}
```

O capcană logică, valabilă în ambele limbaje: pe o colecție **goală**, `allMatch` / `all` întoarce `true`. Matematic e corect („toate elementele unei mulțimi vide îndeplinesc orice condiție”), dar într-un raport de testare poate fi înșelător:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> statuses = List.of();          // nu a rulat niciun test!
        boolean allGreen = statuses.stream().allMatch(s -> s.equals("PASS"));
        System.out.println("Build verde? " + allGreen);                         // → Build verde? true
        System.out.println("Build verde (corect)? " + (!statuses.isEmpty() && allGreen)); // → Build verde (corect)? false
    }
}
```

```kotlin
fun main() {
    val statuses = emptyList<String>()
    println("Build verde? ${statuses.all { it == "PASS" }}")                          // → Build verde? true
    println("Build verde (corect)? ${statuses.isNotEmpty() && statuses.all { it == "PASS" }}") // → Build verde (corect)? false
}
```

#### 🕵️ Ochiul de Tester: build-ul verde fără niciun test

Un pipeline marchează build-ul ca verde dacă „toate testele au trecut”. Într-o zi, cineva schimbă din greșeală filtrul de tag-uri din configurația Maven, iar suita nu mai găsește niciun test. Lista de rezultate e goală, `allMatch` întoarce `true`, iar build-ul e verde zile la rând, fără să fi rulat un singur test. Regula de aur pentru orice „poartă de calitate” (quality gate): verifică întâi că **numărul de teste rulate este mai mare decât zero** (sau decât un minim așteptat) și abia apoi că toate au trecut.

### 5.4 Primul element care îndeplinește o condiție: `Optional` vs. tip nullable

Când cauți „primul test picat”, s-ar putea să nu existe niciunul. **☕ Java** modelează această posibilitate cu `Optional<T>`. **🟣 Kotlin** o modelează direct prin tipul nullable `T?`:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> names = List.of("LoginTest", "SearchTest", "CheckoutTest");
        List<String> statuses = List.of("PASS", "FLAKY", "FAIL");

        Optional<String> firstNotPass = statuses.stream().filter(s -> !s.equals("PASS")).findFirst();
        System.out.println(firstNotPass);                     // → Optional[FLAKY]
        System.out.println(firstNotPass.orElse("NONE"));      // → FLAKY

        Optional<String> firstSkip = statuses.stream().filter(s -> s.equals("SKIP")).findFirst();
        System.out.println(firstSkip.isPresent() + " / " + firstSkip.orElse("NONE")); // → false / NONE
        System.out.println(names.stream().filter(n -> n.startsWith("Check")).findFirst().map(String::toUpperCase).orElse("-")); // → CHECKOUTTEST
    }
}
```

```kotlin
fun main() {
    val names = listOf("LoginTest", "SearchTest", "CheckoutTest")
    val statuses = listOf("PASS", "FLAKY", "FAIL")

    val firstNotPass = statuses.firstOrNull { it != "PASS" }
    println(firstNotPass)                                    // → FLAKY
    println(statuses.firstOrNull { it == "SKIP" } ?: "NONE") // → NONE
    println(names.firstOrNull { it.startsWith("Check") }?.uppercase() ?: "-") // → CHECKOUTTEST
}
```

Provocarea `jvm-s2-c3` din capitolul 9 construiește exact o astfel de funcție: numele primului test cu status `FAIL` sau `"NONE"`.

### 5.5 Sortare și „top N”: cele mai lente teste

Pentru operațiile pe obiecte, să folosim un model simplu al rezultatului unui test: un `record` în Java și o `data class` în Kotlin.

```java
import java.util.*;

class Main {
    record TestResult(String name, String status, long durationMs) {}

    public static void main(String[] args) {
        List<TestResult> run = List.of(
            new TestResult("LoginTest", "PASS", 420),
            new TestResult("SearchTest", "PASS", 1310),
            new TestResult("CheckoutTest", "FAIL", 2875),
            new TestResult("ProfileTest", "PASS", 980),
            new TestResult("CartTest", "FLAKY", 2210)
        );

        List<String> slowest = run.stream()
            .sorted(Comparator.comparingLong(TestResult::durationMs).reversed())
            .limit(3)
            .map(t -> t.name() + " (" + t.durationMs() + " ms)")
            .toList();
        System.out.println(slowest); // → [CheckoutTest (2875 ms), CartTest (2210 ms), SearchTest (1310 ms)]

        long total = run.stream().mapToLong(TestResult::durationMs).sum();
        double avg = run.stream().mapToLong(TestResult::durationMs).average().orElse(0);
        System.out.println("Total: " + total + " ms, medie: " + avg + " ms"); // → Total: 7795 ms, medie: 1559.0 ms
    }
}
```

```kotlin
data class TestResult(val name: String, val status: String, val durationMs: Long)

fun main() {
    val run = listOf(
        TestResult("LoginTest", "PASS", 420),
        TestResult("SearchTest", "PASS", 1310),
        TestResult("CheckoutTest", "FAIL", 2875),
        TestResult("ProfileTest", "PASS", 980),
        TestResult("CartTest", "FLAKY", 2210)
    )

    val slowest = run.sortedByDescending { it.durationMs }
        .take(3)
        .map { "${it.name} (${it.durationMs} ms)" }
    println(slowest) // → [CheckoutTest (2875 ms), CartTest (2210 ms), SearchTest (1310 ms)]

    println("Total: ${run.sumOf { it.durationMs }} ms, medie: ${run.map { it.durationMs }.average()} ms") // → Total: 7795 ms, medie: 1559.0 ms
    println("Cel mai lent: ${run.maxByOrNull { it.durationMs }?.name}") // → Cel mai lent: CheckoutTest
}
```

### 5.6 Gruparea: de la listă la raport

`groupingBy` (Java) și `groupBy` (Kotlin) transformă o listă într-un map de grupuri. Este exact ce face un raport de testare atunci când afișează „3 PASS, 1 FAIL, 1 FLAKY”:

```java
import java.util.*;
import java.util.stream.Collectors;

class Main {
    record TestResult(String name, String status, long durationMs) {}

    public static void main(String[] args) {
        List<TestResult> run = List.of(
            new TestResult("LoginTest", "PASS", 420),
            new TestResult("SearchTest", "PASS", 1310),
            new TestResult("CheckoutTest", "FAIL", 2875),
            new TestResult("ProfileTest", "PASS", 980),
            new TestResult("CartTest", "FLAKY", 2210)
        );

        Map<String, Long> perStatus = run.stream()
            .collect(Collectors.groupingBy(TestResult::status, TreeMap::new, Collectors.counting()));
        System.out.println(perStatus); // → {FAIL=1, FLAKY=1, PASS=3}

        Map<String, List<String>> namesPerStatus = run.stream()
            .collect(Collectors.groupingBy(TestResult::status, TreeMap::new,
                     Collectors.mapping(TestResult::name, Collectors.toList())));
        System.out.println(namesPerStatus); // → {FAIL=[CheckoutTest], FLAKY=[CartTest], PASS=[LoginTest, SearchTest, ProfileTest]}

        Map<Boolean, List<String>> split = run.stream()
            .collect(Collectors.partitioningBy(t -> t.status().equals("PASS"),
                     Collectors.mapping(TestResult::name, Collectors.toList())));
        System.out.println("Trecute: " + split.get(true) + " | Restul: " + split.get(false)); // → Trecute: [LoginTest, SearchTest, ProfileTest] | Restul: [CheckoutTest, CartTest]
    }
}
```

```kotlin
data class TestResult(val name: String, val status: String, val durationMs: Long)

fun main() {
    val run = listOf(
        TestResult("LoginTest", "PASS", 420),
        TestResult("SearchTest", "PASS", 1310),
        TestResult("CheckoutTest", "FAIL", 2875),
        TestResult("ProfileTest", "PASS", 980),
        TestResult("CartTest", "FLAKY", 2210)
    )

    println(run.groupingBy { it.status }.eachCount())                      // → {PASS=3, FAIL=1, FLAKY=1}
    println(run.groupBy({ it.status }, { it.name }))                        // → {PASS=[LoginTest, SearchTest, ProfileTest], FAIL=[CheckoutTest], FLAKY=[CartTest]}

    val (passed, others) = run.partition { it.status == "PASS" }
    println("Trecute: ${passed.map { it.name }} | Restul: ${others.map { it.name }}") // → Trecute: [LoginTest, SearchTest, ProfileTest] | Restul: [CheckoutTest, CartTest]
}
```

![Fig. 11 — groupingBy / groupBy: de la listă la raport](/images/sessions/java-kotlin-for-testing/jk_s2/fig11_groupby.png)

*Fig. 11 — groupingBy / groupBy: de la listă la raport:*
- **Stânga:** lista de rezultate, în ordinea rulării.
- **Mijloc:** funcția de grupare (`status`) sortează fiecare rezultat în „cutia” statusului său.
- **Dreapta:** map-ul final, gata de afișat în raport: `PASS → 3`, `FAIL → 1`, `FLAKY → 1`.

![Foto 5 — Sala de sortare a corespondenței din Oficiul Poștal General din Wellington, în jurul anului 1900](/images/sessions/java-kotlin-for-testing/photos/jk_s2_mail_sorting.jpg)

*Foto 5 — Sala de sortare a corespondenței din Oficiul Poștal General din Wellington, în jurul anului 1900: fiecare scrisoare ajunge în „cutia” destinației sale, ca la `groupBy`. Sursa: Archives New Zealand, Wikimedia Commons, licență CC BY-SA 2.0*

Observă din nou ordinea: în Java am cerut explicit un `TreeMap::new`, ca rezultatul să fie sortat alfabetic și stabil. Fără el, `groupingBy` creează un `HashMap`, cu ordine nedefinită. În Kotlin, `groupBy` și `groupingBy` păstrează ordinea în care au apărut cheile prima dată.

### 5.7 Transformări pe niveluri: `flatMap`

Fiecare test are o listă de tag-uri. Vrem toate tag-urile unice din suită, sortate:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        Map<String, List<String>> tagsPerTest = new LinkedHashMap<>();
        tagsPerTest.put("LoginTest", List.of("smoke", "auth"));
        tagsPerTest.put("CheckoutTest", List.of("regression", "payment", "smoke"));
        tagsPerTest.put("SearchTest", List.of("regression"));

        List<String> allTags = tagsPerTest.values().stream()
            .flatMap(tags -> tags.stream())
            .distinct()
            .sorted()
            .toList();
        System.out.println(allTags); // → [auth, payment, regression, smoke]
    }
}
```

```kotlin
fun main() {
    val tagsPerTest = mapOf(
        "LoginTest" to listOf("smoke", "auth"),
        "CheckoutTest" to listOf("regression", "payment", "smoke"),
        "SearchTest" to listOf("regression")
    )
    println(tagsPerTest.values.flatten().distinct().sorted())  // → [auth, payment, regression, smoke]
    println(tagsPerTest.flatMap { (test, tags) -> tags.map { "$test:$it" } }.take(3)) // → [LoginTest:smoke, LoginTest:auth, CheckoutTest:regression]
}
```

`map` transformă fiecare element într-o valoare. `flatMap` transformă fiecare element într-o **listă** de valori și le „aplatizează” pe toate într-o singură listă. E operația de care ai nevoie ori de câte ori datele sunt imbricate: comenzi cu produse, pagini cu rânduri, teste cu tag-uri.

### 5.8 Unirea în text pentru mesaje de eroare

O aserțiune bună spune nu doar că a picat, ci și **ce** a picat. `joining` / `joinToString` construiesc mesajul dintr-o singură linie:

```java
import java.util.*;
import java.util.stream.Collectors;

class Main {
    public static void main(String[] args) {
        List<String> missing = List.of("email", "phone", "address");
        String msg = missing.stream().collect(Collectors.joining(", ", "Lipsesc campurile: [", "]"));
        System.out.println(msg); // → Lipsesc campurile: [email, phone, address]
    }
}
```

```kotlin
fun main() {
    val missing = listOf("email", "phone", "address")
    println(missing.joinToString(", ", prefix = "Lipsesc campurile: [", postfix = "]")) // → Lipsesc campurile: [email, phone, address]
    println(missing.joinToString(" | ") { it.uppercase() })                             // → EMAIL | PHONE | ADDRESS
}
```

#### ⚔️ Compară Java vs. Kotlin

| Aspect | ☕ Stream API | 🟣 Funcții pe colecții |
|---|---|---|
| Ceremonie | `stream()` + operație terminală | niciuna |
| Evaluare | leneșă (abia la operația terminală) | imediată (fiecare pas creează o listă); leneșă cu `asSequence()` |
| Lipsa rezultatului | `Optional<T>` | `T?` + `?:` |
| `count` | întoarce `long` | întoarce `Int` |
| Reutilizare | un stream se consumă o singură dată | o listă se poate refolosi oricât |
| Paralelism | `parallelStream()` | prin corutine / Java streams |
| Lizibilitate în teste | bună, dar verbosă | foarte bună, aproape limbaj natural |

Recomandarea noastră: în Kotlin, folosește direct funcțiile pe colecții. În Java, Stream API e standardul modern și e preferabil buclelor `for` cu `if`-uri imbricate, dar nu-l forța acolo unde o buclă simplă e mai clară.

---


---

### ⚡ Mini-Lab Cap. 5: Pipeline Funcțional Stream vs. Kotlin (extractSlowNames)

<JavaKotlinCompiler
  challenge-id="jvm-s2-ch5"
  :title="jvm_s2_ch5_title"
  :description="jvm_s2_ch5_description"
  :initial-java="jvm_s2_ch5_initialJava"
  :initial-kotlin="jvm_s2_ch5_initialKotlin"
  :java-solution="jvm_s2_ch5_javaSolution"
  :kotlin-solution="jvm_s2_ch5_kotlinSolution"
  :hint="jvm_s2_ch5_hint"
  :test-cases="jvm_s2_ch5_tests"
/>

---

## **Capitolul 6: Evaluare leneșă, `Sequence` și colectorii care surprind ⏳**

**🧠 Perspectivă**

Stream-urile Java și listele Kotlin arată aproape la fel în cod, dar **funcționează diferit pe dedesubt**. Diferența contează când procesezi multe date (mii de rânduri de log, toate răspunsurile unei paginări), când operațiile au efecte secundare (un apel HTTP, o scriere în log) sau când un colector are reguli stricte despre duplicate. În acest capitol vedem ce se întâmplă efectiv, pas cu pas.

### 6.1 Imediat sau leneș: ordinea reală a operațiilor

Adăugăm un `println` în fiecare etapă, ca să vedem în ce ordine lucrează fiecare variantă:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> ids = List.of("T1", "T2", "T3", "T4");
        Optional<String> first = ids.stream()
            .filter(id -> { System.out.println("filter " + id); return !id.equals("T1"); })
            .map(id -> { System.out.println("map " + id); return id.toLowerCase(); })
            .findFirst();
        System.out.println("rezultat: " + first.get());
        // → filter T1
        // → filter T2
        // → map T2
        // → rezultat: t2
    }
}
```

```kotlin
fun main() {
    val ids = listOf("T1", "T2", "T3", "T4")

    println("--- List (imediat) ---")
    val eager = ids.filter { println("filter $it"); it != "T1" }
                   .map { println("map $it"); it.lowercase() }
                   .first()
    println("rezultat: $eager")
    // → --- List (imediat) ---
    // → filter T1
    // → filter T2
    // → filter T3
    // → filter T4
    // → map T2
    // → map T3
    // → map T4
    // → rezultat: t2

    println("--- Sequence (lenes) ---")
    val lazy = ids.asSequence()
                  .filter { println("filter $it"); it != "T1" }
                  .map { println("map $it"); it.lowercase() }
                  .first()
    println("rezultat: $lazy")
    // → --- Sequence (lenes) ---
    // → filter T1
    // → filter T2
    // → map T2
    // → rezultat: t2
}
```

![Fig. 12 — Evaluare imediată vs. evaluare leneșă](/images/sessions/java-kotlin-for-testing/jk_s2/fig12_eager_lazy.png)

*Fig. 12 — Evaluare imediată vs. evaluare leneșă:*
- **Sus, `List` în Kotlin (imediat):** `filter` parcurge toate cele 4 elemente și creează o listă intermediară, apoi `map` le transformă pe toate 3, iar `first` ia doar primul.
- **Jos, `Stream` în Java și `Sequence` în Kotlin (leneș):** fiecare element trece prin tot lanțul înainte să treacă următorul; după ce `findFirst`/`first` primește un rezultat, procesarea se oprește.
- **Concluzia:** varianta leneșă a făcut 3 operații în loc de 7.

Pentru 4 elemente, diferența e neglijabilă. Dar imaginează-ți că `map` face un apel HTTP pentru fiecare ID (de exemplu, verifică un detaliu al comenzii): varianta imediată ar face trei apeluri, varianta leneșă doar unul. Pentru colecții mici și operații simple, listele Kotlin sunt perfecte și mai ușor de depanat. Pentru volume mari sau operații costisitoare, folosește `asSequence()`.

### 6.2 Un stream se consumă o singură dată

O listă poate fi parcursă de câte ori vrei. Un stream Java, nu. După operația terminală, e „consumat”:

```java
import java.util.*;
import java.util.stream.*;

class Main {
    public static void main(String[] args) {
        Stream<String> failed = Stream.of("PAYMENT", "ORDER");
        System.out.println("Picate: " + failed.count()); // → Picate: 2
        try {
            failed.forEach(System.out::println);
        } catch (IllegalStateException e) {
            System.out.println("A doua folosire: " + e.getMessage()); // → A doua folosire: stream has already been operated upon or closed
        }
    }
}
```

Regula practică: nu păstra stream-uri în variabile sau câmpuri. Păstrează **colecția** și creează un stream nou de fiecare dată când ai nevoie (`list.stream()`). În Kotlin problema nu apare la liste. Un `Sequence` obișnuit se poate parcurge de mai multe ori, cu excepția celor create dintr-un iterator, care au aceeași limită ca stream-urile.

### 6.3 `toList()` vs. `Collectors.toList()`: mutabil sau nu?

Din Java 16 există scurtătura `stream.toList()`. Arată la fel ca vechiul `collect(Collectors.toList())`, dar nu se comportă la fel:

```java
import java.util.*;
import java.util.stream.*;

class Main {
    public static void main(String[] args) {
        List<String> a = Stream.of("T1", "T2").collect(Collectors.toList());
        a.add("T3");
        System.out.println("Collectors.toList(): " + a);   // → Collectors.toList(): [T1, T2, T3]

        List<String> b = Stream.of("T1", "T2").toList();
        try {
            b.add("T3");
        } catch (UnsupportedOperationException e) {
            System.out.println("Stream.toList(): imutabila"); // → Stream.toList(): imutabila
        }
    }
}
```

`Stream.toList()` întoarce o listă nemodificabilă. `Collectors.toList()` întoarce, în practică, un `ArrayList` modificabil, deși documentația nu promite nimic despre mutabilitate. Dacă un utilitar de test mai vechi adaugă elemente în lista primită, iar cineva „modernizează” codul înlocuind `collect(Collectors.toList())` cu `toList()`, testele încep să pice cu `UnsupportedOperationException`. Când ai nevoie sigur de o listă modificabilă, cere-o explicit: `Collectors.toCollection(ArrayList::new)`. În Kotlin, alegerea e vizibilă în tip: `toList()` dă `List`, `toMutableList()` dă `MutableList`.

### 6.4 Construirea unui map dintr-o listă: duplicatele

Transformi lista de utilizatori dintr-un răspuns API într-un map „email → rol”, ca să verifici rapid rolurile. Ce se întâmplă dacă API-ul întoarce, din cauza unui bug, același e-mail de două ori?

```java
import java.util.*;
import java.util.stream.*;

class Main {
    record User(String email, String role) {}

    public static void main(String[] args) {
        List<User> users = List.of(
            new User("ana@qa.ro", "admin"),
            new User("ion@qa.ro", "viewer"),
            new User("ana@qa.ro", "editor")       // duplicat: bug în API
        );
        try {
            Map<String, String> roles = users.stream()
                .collect(Collectors.toMap(User::email, User::role));
            System.out.println(roles);
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage()); // → Duplicate key ana@qa.ro (attempted merging values admin and editor)
        }
    }
}
```

```kotlin
data class User(val email: String, val role: String)

fun main() {
    val users = listOf(
        User("ana@qa.ro", "admin"),
        User("ion@qa.ro", "viewer"),
        User("ana@qa.ro", "editor")
    )
    val roles = users.associate { it.email to it.role }
    println(roles)                              // → {ana@qa.ro=editor, ion@qa.ro=viewer}
    println("Utilizatori: ${users.size}, chei: ${roles.size}") // → Utilizatori: 3, chei: 2
}
```

Aici cele două limbaje au filozofii **opuse**, iar pentru un tester diferența este critică. **☕ Java** aruncă o excepție care numește cheia duplicată și ambele valori: bug-ul din API iese imediat la iveală. **🟣 Kotlin** păstrează în tăcere **ultima** valoare: `ana@qa.ro` devine `editor`, iar rolul `admin` dispare fără nicio urmă. Un test care verifică ulterior „Ana are un rol valid?” trece, deși datele sunt corupte.

#### 🕵️ Ochiul de Tester: verifică unicitatea înainte de a construi map-ul

Când construiești un map din date primite de la sistemul testat, **nu presupune** că cheile sunt unice. Asta e chiar unul dintre lucrurile pe care trebuie să le verifici. În Kotlin, adaugă o aserțiune explicită înainte: `require(users.map { it.email }.toSet().size == users.size) { "E-mailuri duplicate în răspuns" }`, sau folosește `groupBy`, care păstrează toate valorile pentru fiecare cheie. În Java, `toMap` fără funcție de îmbinare (merge function) e, de fapt, o aserțiune gratuită de unicitate. Nu o „repara” adăugând `(a, b) -> b` fără să te întrebi de ce a apărut duplicatul.

#### 🧪 Exercițiu de reflexie

Rescrie exemplul Kotlin astfel încât să afișeze lista e-mailurilor duplicate (`[ana@qa.ro]`) în loc să construiască map-ul. Ce funcții folosești? Compară soluția ta cu cea din capitolul 3.2, care detecta ID-urile duplicate.

---


---

### ⚡ Mini-Lab Cap. 6: Căutare Scurtcircuitată (firstMatchingTag)

<JavaKotlinCompiler
  challenge-id="jvm-s2-ch6"
  :title="jvm_s2_ch6_title"
  :description="jvm_s2_ch6_description"
  :initial-java="jvm_s2_ch6_initialJava"
  :initial-kotlin="jvm_s2_ch6_initialKotlin"
  :java-solution="jvm_s2_ch6_javaSolution"
  :kotlin-solution="jvm_s2_ch6_kotlinSolution"
  :hint="jvm_s2_ch6_hint"
  :test-cases="jvm_s2_ch6_tests"
/>

---

## **Capitolul 7: Capcane clasice cu colecții în codul de test 🪤**

**🧠 Perspectivă**

Colecțiile sunt atât de comune încât greșelile cu ele trec ușor de code review. Acest capitol adună capcanele pe care le întâlnești cel mai des în suitele de testare Java și Kotlin. Fiecare dintre ele a produs, în proiecte reale, teste instabile sau, mai rău, teste care trec chiar și atunci când aplicația e greșită.

### 7.1 Ștergerea în timpul parcurgerii: `ConcurrentModificationException`

Vrei să elimini testele marcate `SKIP` dintr-o listă, în timp ce o parcurgi:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> tests = new ArrayList<>(List.of("LoginTest", "SKIP_SearchTest", "CartTest", "SKIP_ProfileTest"));
        try {
            for (String t : tests) {
                if (t.startsWith("SKIP_")) tests.remove(t);
            }
        } catch (ConcurrentModificationException e) {
            System.out.println("Eroare: " + e.getClass().getSimpleName()); // → Eroare: ConcurrentModificationException
        }

        List<String> fixed = new ArrayList<>(List.of("LoginTest", "SKIP_SearchTest", "CartTest", "SKIP_ProfileTest"));
        fixed.removeIf(t -> t.startsWith("SKIP_"));          // soluția corectă
        System.out.println("removeIf: " + fixed);               // → removeIf: [LoginTest, CartTest]
    }
}
```

```kotlin
fun main() {
    val tests = mutableListOf("LoginTest", "SKIP_SearchTest", "CartTest", "SKIP_ProfileTest")
    try {
        for (t in tests) {
            if (t.startsWith("SKIP_")) tests.remove(t)
        }
    } catch (e: ConcurrentModificationException) {
        println("Eroare: ${e::class.simpleName}")             // → Eroare: ConcurrentModificationException
    }

    val all = listOf("LoginTest", "SKIP_SearchTest", "CartTest", "SKIP_ProfileTest")
    println("filterNot: ${all.filterNot { it.startsWith("SKIP_") }}") // → filterNot: [LoginTest, CartTest]
}
```

![Fig. 13 — ConcurrentModificationException: ștergerea în timpul parcurgerii](/images/sessions/java-kotlin-for-testing/jk_s2/fig13_cme.png)

*Fig. 13 — ConcurrentModificationException: ștergerea în timpul parcurgerii:*
- **Pasul 1:** iteratorul parcurge lista și reține câte modificări „știe” că s-au făcut (`modCount`).
- **Pasul 2:** `remove` direct pe listă schimbă structura listei fără știrea iteratorului.
- **Pasul 3:** la următorul pas, iteratorul observă diferența și oprește totul cu `ConcurrentModificationException`, ca să nu sară elemente sau să citească poziții greșite.
- **Soluțiile:** `removeIf` (Java), `filterNot`/`removeAll { }` (Kotlin) sau o listă nouă.

Numele excepției e înșelător: nu e nevoie de fire de execuție multiple ca s-o obții. E suficient să modifici o colecție în timp ce o parcurgi cu un for-each. Varianta cea mai curată în teste: nu modifica lista originală, ci **creează una nouă**, filtrată.

### 7.2 `Arrays.asList`: lista „pe jumătate” modificabilă

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        String[] browsers = {"chrome", "firefox"};
        List<String> list = Arrays.asList(browsers);

        list.set(0, "chromium");                    // permis: modifică și tabloul!
        System.out.println(Arrays.toString(browsers)); // → [chromium, firefox]
        try {
            list.add("webkit");
        } catch (UnsupportedOperationException e) {
            System.out.println("add() nu e permis pe Arrays.asList"); // → add() nu e permis pe Arrays.asList
        }
    }
}
```

`Arrays.asList` creează o listă de **dimensiune fixă**, care e o „fereastră” peste tablou: poți înlocui elemente (iar modificarea ajunge și în tablou), dar nu poți adăuga sau șterge. E un hibrid care încurcă des. Dacă vrei o listă fixă, folosește `List.of`. Dacă vrei una modificabilă, `new ArrayList<>(Arrays.asList(...))`. În Kotlin, `arrayOf(...).toList()` face o copie independentă, iar `asList()` creează aceeași fereastră ca în Java.

### 7.3 Egalitatea colecțiilor: conținut, nu tip

O veste bună, valabilă în ambele limbaje: două liste sunt egale (`equals` / `==`) dacă au **aceleași elemente, în aceeași ordine**, indiferent de clasa concretă. Două seturi sunt egale dacă au aceleași elemente, indiferent de ordine. Dar o listă **nu** este niciodată egală cu un set:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> expected = List.of("admin", "editor");
        List<String> actual = new ArrayList<>(List.of("admin", "editor"));
        List<String> reversed = List.of("editor", "admin");

        System.out.println("List.of vs ArrayList: " + expected.equals(actual));    // → List.of vs ArrayList: true
        System.out.println("ordine diferita:      " + expected.equals(reversed));  // → ordine diferita:      false
        System.out.println("ca seturi:            " + Set.copyOf(expected).equals(Set.copyOf(reversed))); // → ca seturi:            true
        System.out.println("lista vs set:         " + expected.equals(Set.copyOf(expected))); // → lista vs set:         false
    }
}
```

```kotlin
fun main() {
    val expected = listOf("admin", "editor")
    val actual = mutableListOf("admin", "editor")
    val reversed = listOf("editor", "admin")

    println("listOf vs mutableListOf: ${expected == actual}")                 // → listOf vs mutableListOf: true
    println("ordine diferita:         ${expected == reversed}")               // → ordine diferita:         false
    println("ca seturi:               ${expected.toSet() == reversed.toSet()}") // → ca seturi:               true
    println("sortate:                 ${expected.sorted() == reversed.sorted()}") // → sortate:                 true
}
```

Ultima variantă Kotlin (`sorted() == sorted()`) e utilă când vrei să ignori ordinea, dar **să păstrezi** duplicatele în comparație: `[a, a, b]` și `[a, b, b]` sunt seturi egale, dar liste sortate diferite.

### 7.4 Numerele „împachetate” din colecții și operatorul `==`

În Sesiunea 1 (capitolul 6) am văzut că `==` din Java compară **referințe** la obiecte. Colecțiile Java nu pot conține tipuri primitive, deci un `List<Integer>` conține obiecte `Integer`. Capcana apare când compari două elemente extrase din liste:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<Integer> expectedCodes = List.of(200, 1000);
        List<Integer> actualCodes = new ArrayList<>(List.of(200, 1000));

        System.out.println("200 == 200:   " + (expectedCodes.get(0) == actualCodes.get(0)));  // → 200 == 200:   false
        System.out.println("1000 == 1000: " + (expectedCodes.get(1) == actualCodes.get(1)));  // → 1000 == 1000: false
        System.out.println("equals:       " + expectedCodes.get(1).equals(actualCodes.get(1))); // → equals:       true
    }
}
```

```kotlin
fun main() {
    val expectedCodes = listOf(200, 1000)
    val actualCodes = mutableListOf(200, 1000)

    println("200 == 200:   ${expectedCodes[0] == actualCodes[0]}")   // → 200 == 200:   true
    println("1000 == 1000: ${expectedCodes[1] == actualCodes[1]}")   // → 1000 == 1000: true
}
```

În Java, `Integer` păstrează în cache obiectele pentru valorile de la −128 la 127. Valorile 200 și 1000 sunt în afara acestui interval, așa că fiecare apel `List.of(...)` a creat **propriile** obiecte `Integer`, iar `==` compară două obiecte diferite: rezultatul e `false` chiar dacă numerele sunt egale. Pentru valori de până la 127, același cod ar afișa `true`, ceea ce face bug-ul și mai perfid: testul trece cu datele mici din exemple și pică abia cu datele reale (coduri de produs, ID-uri, sume). Regula rămâne simplă: în Java, compară obiectele cu `equals` (sau, în teste, cu `assertEquals`). În Kotlin, `==` apelează automat `equals`, deci capcana nu există.

### 7.5 Starea partajată între teste

Ultima capcană nu ține de limbaj, ci de arhitectura suitei: o colecție mutabilă **statică**, folosită de mai multe teste.

```java
import java.util.*;

class Main {
    static final List<String> CART = new ArrayList<>();    // partajat de „teste”

    static void testAddBook() {
        CART.add("Book");
        System.out.println("testAddBook:  cos=" + CART + " -> " + (CART.size() == 1 ? "PASS" : "FAIL"));
    }
    static void testAddMug() {
        CART.add("Mug");
        System.out.println("testAddMug:   cos=" + CART + " -> " + (CART.size() == 1 ? "PASS" : "FAIL"));
    }

    public static void main(String[] args) {
        testAddBook();
        testAddMug();
        // → testAddBook:  cos=[Book] -> PASS
        // → testAddMug:   cos=[Book, Mug] -> FAIL
    }
}
```

```kotlin
object TestState { val cart = mutableListOf<String>() }

fun testAddBook() {
    TestState.cart += "Book"
    println("testAddBook:  cos=${TestState.cart} -> ${if (TestState.cart.size == 1) "PASS" else "FAIL"}")
}
fun testAddMug() {
    TestState.cart += "Mug"
    println("testAddMug:   cos=${TestState.cart} -> ${if (TestState.cart.size == 1) "PASS" else "FAIL"}")
}

fun main() {
    testAddMug()       // altă ordine de rulare
    testAddBook()
    // → testAddMug:   cos=[Mug] -> PASS
    // → testAddBook:  cos=[Mug, Book] -> FAIL
}
```

Fiecare test e corect **luat separat**. Împreună, al doilea pică, iar **care** dintre ele pică depinde de ordinea de rulare. JUnit 5 nu garantează o ordine anume a metodelor de test, așa că exact acest tip de cod produce eșecuri „aleatorii” care dispar când rulezi testul singur. Soluția, pe care o aplicăm sistematic din Sesiunea 5: fiecare test își creează propriile colecții (`@BeforeEach` în JUnit 5, `beforeTest` în Kotest).

#### ⚔️ Compară Java vs. Kotlin

| Capcană | ☕ Java 21 | 🟣 Kotlin 2.0 |
|---|---|---|
| Modificare în timpul parcurgerii | `ConcurrentModificationException` | aceeași excepție (aceleași clase la rulare) |
| Soluție idiomatică | `removeIf`, stream nou | `filterNot`, `removeAll { }` |
| Liste „hibrid” | `Arrays.asList` (dimensiune fixă) | `asList()` la fel; `toList()` copiază |
| Comparare de elemente | `==` pe `Integer` e periculos | `==` e mereu egalitate de valoare |
| Duplicate la `toMap` | excepție clară | ultima valoare câștigă, în tăcere |
| Stare partajată | câmpuri `static` | `object`, variabile de nivel superior |

#### 💡 Analogia QualiAdept: „Tabla albă din sala de ședințe”

O colecție statică partajată seamănă cu tabla albă dintr-o sală de ședințe folosită de toate echipele. Prima echipă își scrie planul. A doua intră, nu șterge tabla și își adaugă propriile notițe. A treia citește tabla și ia decizii pe baza unui amestec de informații de la trei ședințe diferite. Soluția nu e „să fim atenți”, ci ca fiecare echipă să primească tabla curată, la începutul ședinței. Exact asta face `@BeforeEach`.

---


---

### ⚡ Mini-Lab Cap. 7: Curățare Fără Mutare (removeEmptyEntries)

<JavaKotlinCompiler
  challenge-id="jvm-s2-ch7"
  :title="jvm_s2_ch7_title"
  :description="jvm_s2_ch7_description"
  :initial-java="jvm_s2_ch7_initialJava"
  :initial-kotlin="jvm_s2_ch7_initialKotlin"
  :java-solution="jvm_s2_ch7_javaSolution"
  :kotlin-solution="jvm_s2_ch7_kotlinSolution"
  :hint="jvm_s2_ch7_hint"
  :test-cases="jvm_s2_ch7_tests"
/>

---

## **Capitolul 8: Colecțiile în date de test reale 🧾**

**🧠 Perspectivă**

Am văzut fiecare colecție separat. În testele reale, ele apar **împreună**: un tabel HTML devine o listă de map-uri, un răspuns JSON devine o listă de obiecte, iar o aserțiune compară ce ai primit cu ce te așteptai, câmp cu câmp. În acest capitol combinăm tot ce am învățat în trei scenarii pe care le vei întâlni în Sesiunile 6 și 7, cu RestAssured și Playwright/Selenium.

### 8.1 Un tabel HTML ca listă de map-uri

Un test de UI citește un tabel de utilizatori. Fiecare rând devine un map „coloană → valoare”, iar tabelul devine o listă de rânduri. Simulăm datele extrase ca text, ca să ne concentrăm pe colecții:

```java
import java.util.*;
import java.util.stream.*;

class Main {
    public static void main(String[] args) {
        List<String> header = List.of("name", "role", "status");
        List<String> rawRows = List.of(
            "Ana Pop|admin|active",
            "Ion Ionescu|viewer|inactive",
            "Maria Dobre|editor|active"
        );

        List<Map<String, String>> table = rawRows.stream()
            .map(line -> line.split("\\|"))
            .map(cells -> IntStream.range(0, header.size()).boxed()
                .collect(Collectors.toMap(header::get, i -> cells[i], (a, b) -> a, LinkedHashMap::new)))
            .collect(Collectors.toList());

        System.out.println(table.get(1));                                             // → {name=Ion Ionescu, role=viewer, status=inactive}
        List<String> activeNames = table.stream()
            .filter(r -> r.get("status").equals("active"))
            .map(r -> r.get("name"))
            .toList();
        System.out.println("Activi: " + activeNames);                                 // → Activi: [Ana Pop, Maria Dobre]
    }
}
```

```kotlin
fun main() {
    val header = listOf("name", "role", "status")
    val rawRows = listOf(
        "Ana Pop|admin|active",
        "Ion Ionescu|viewer|inactive",
        "Maria Dobre|editor|active"
    )

    val table: List<Map<String, String>> = rawRows.map { line -> header.zip(line.split("|")).toMap() }

    println(table[1])                                                              // → {name=Ion Ionescu, role=viewer, status=inactive}
    println("Activi: ${table.filter { it["status"] == "active" }.map { it["name"] }}") // → Activi: [Ana Pop, Maria Dobre]
}
```

Observă funcția `zip` din Kotlin: ia două liste și le „închide ca un fermoar” într-o listă de perechi (`name` cu `Ana Pop`, `role` cu `admin`...), pe care `toMap()` o transformă direct în map. În Java, același rezultat cere un `IntStream` peste indici. Și o reamintire din Sesiunea 1: `split` din Java primește o expresie regulată, deci bara verticală trebuie scrisă `"\\|"`. În Kotlin, `split("|")` primește text simplu.

### 8.2 Verificarea sortării unui tabel

Un scenariu clasic de testare UI: utilizatorul apasă pe antetul coloanei „Durată”, iar tabelul trebuie să fie sortat descrescător. Cum verifici? Compari lista afișată cu **aceeași listă, sortată de tine**:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<Integer> displayed = List.of(2875, 2210, 980, 1310, 420);   // ce vedem pe pagină

        List<Integer> expected = new ArrayList<>(displayed);
        expected.sort(Comparator.reverseOrder());

        System.out.println("Sortat corect? " + displayed.equals(expected)); // → Sortat corect? false
        for (int i = 0; i < displayed.size() - 1; i++) {
            if (displayed.get(i) < displayed.get(i + 1)) {
                System.out.println("Prima inversiune la pozitia " + i + ": " + displayed.get(i) + " < " + displayed.get(i + 1)); // → Prima inversiune la pozitia 2: 980 < 1310
                break;
            }
        }
    }
}
```

```kotlin
fun main() {
    val displayed = listOf(2875, 2210, 980, 1310, 420)

    println("Sortat corect? ${displayed == displayed.sortedDescending()}") // → Sortat corect? false
    val firstBreak = displayed.zipWithNext().indexOfFirst { (a, b) -> a < b }
    println("Prima inversiune la pozitia $firstBreak: ${displayed.zipWithNext()[firstBreak]}") // → Prima inversiune la pozitia 2: (980, 1310)
}
```

Un test bun nu se oprește la „nu e sortat”. Spune **unde** se strică sortarea: aici, între 980 și 1310. `zipWithNext()` din Kotlin produce perechile de vecini, exact ce trebuie pentru o astfel de verificare.

### 8.3 Comparația „așteptat vs. obținut”, câmp cu câmp

Când verifici un obiect JSON întors de API, un simplu „nu sunt egale” nu ajută la depanare. Construim un raport de diferențe între două map-uri:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        Map<String, Object> expected = new TreeMap<>(Map.of("id", 42, "status", "PAID", "currency", "RON", "total", 199.99));
        Map<String, Object> actual = new TreeMap<>(Map.of("id", 42, "status", "PENDING", "total", 199.99, "coupon", "QA10"));

        Set<String> allKeys = new TreeSet<>(expected.keySet());
        allKeys.addAll(actual.keySet());
        for (String key : allKeys) {
            Object e = expected.get(key), a = actual.get(key);
            if (!Objects.equals(e, a)) {
                System.out.println(key + ": asteptat=" + e + ", obtinut=" + a);
            }
        }
        // → coupon: asteptat=null, obtinut=QA10
        // → currency: asteptat=RON, obtinut=null
        // → status: asteptat=PAID, obtinut=PENDING
    }
}
```

```kotlin
fun main() {
    val expected = mapOf("id" to 42, "status" to "PAID", "currency" to "RON", "total" to 199.99)
    val actual = mapOf("id" to 42, "status" to "PENDING", "total" to 199.99, "coupon" to "QA10")

    val diffs = (expected.keys + actual.keys).sorted()
        .filter { expected[it] != actual[it] }
        .map { "$it: asteptat=${expected[it]}, obtinut=${actual[it]}" }
    diffs.forEach(::println)
    // → coupon: asteptat=null, obtinut=QA10
    // → currency: asteptat=RON, obtinut=null
    // → status: asteptat=PAID, obtinut=PENDING
}
```

Raportul spune exact trei lucruri: un câmp are valoare greșită (`status`), unul lipsește (`currency`) și unul e în plus (`coupon`). Exact acest tip de mesaj îl produc bibliotecile de aserțiuni moderne (AssertJ, Kotest), pe care le folosim din Sesiunea 5. Acum știi ce fac ele pe dedesubt.

### 8.4 Date de test parametrizate: o listă de cazuri

În Sesiunea 5 vom scrie teste parametrizate cu `@ParameterizedTest` (JUnit 5) și `withData` (Kotest). Ideea de bază e o listă de cazuri de test, fiecare cu intrare și rezultat așteptat. Iată o versiune minimală, fără framework, pentru o regulă de validare a parolei:

```java
import java.util.*;

class Main {
    record Case(String password, boolean expectedValid) {}

    static boolean isValid(String p) {
        return p.length() >= 8 && p.chars().anyMatch(Character::isDigit);
    }

    public static void main(String[] args) {
        List<Case> cases = List.of(
            new Case("abc", false),
            new Case("abcdefgh", false),
            new Case("abcdefg1", true),
            new Case("1234567", false)
        );
        long failures = cases.stream()
            .filter(c -> isValid(c.password()) != c.expectedValid())
            .peek(c -> System.out.println("FAIL: " + c))
            .count();
        System.out.println(cases.size() + " cazuri, " + failures + " esecuri"); // → 4 cazuri, 0 esecuri
    }
}
```

```kotlin
data class Case(val password: String, val expectedValid: Boolean)

fun isValid(p: String) = p.length >= 8 && p.any { it.isDigit() }

fun main() {
    val cases = listOf(
        Case("abc", false),
        Case("abcdefgh", false),
        Case("abcdefg1", true),
        Case("1234567", false)
    )
    val failures = cases.filter { isValid(it.password) != it.expectedValid }
    failures.forEach { println("FAIL: $it") }
    println("${cases.size} cazuri, ${failures.size} esecuri") // → 4 cazuri, 0 esecuri
}
```

Cele patru cazuri nu au fost alese la întâmplare: sunt **valori-limită** și **clase de echivalență** din QA Manual. Un text prea scurt, unul de exact 8 caractere fără cifră, unul de 8 caractere cu cifră și unul de 7 caractere format doar din cifre. Lista de cazuri e, de fapt, tabelul tău de proiectare a testelor, transformat în cod.

![Fig. 14 — Ce colecție aleg? Arbore de decizie](/images/sessions/java-kotlin-for-testing/jk_s2/fig14_choose_collection.png)

*Fig. 14 — Ce colecție aleg? Arbore de decizie:*
- **Cauți după o cheie?** → map: `LinkedHashMap` / `mutableMapOf` dacă ordinea contează, `TreeMap` dacă trebuie sortat, `HashMap` altfel.
- **Contează doar prezența, fără duplicate?** → set: `LinkedHashSet` / `setOf`, `TreeSet` / `toSortedSet`, `HashSet`.
- **Contează ordinea sau ai nevoie de duplicate?** → listă: `List.of` / `listOf` pentru date fixe, `ArrayList` / `mutableListOf` pentru date colectate.
- **La final, aceeași întrebare:** trebuie să se modifice? Dacă nu, alege varianta imutabilă sau read-only.

---


---

### ⚡ Mini-Lab Cap. 8: Contor Statusuri Raport (countByStatus)

<JavaKotlinCompiler
  challenge-id="jvm-s2-ch8"
  :title="jvm_s2_ch8_title"
  :description="jvm_s2_ch8_description"
  :initial-java="jvm_s2_ch8_initialJava"
  :initial-kotlin="jvm_s2_ch8_initialKotlin"
  :java-solution="jvm_s2_ch8_javaSolution"
  :kotlin-solution="jvm_s2_ch8_kotlinSolution"
  :hint="jvm_s2_ch8_hint"
  :test-cases="jvm_s2_ch8_tests"
/>

---

## **Capitolul 9: Laborator practic: provocări cu colecții în Java și Kotlin 💻**

**🧠 Perspectivă**

Ai toate piesele: liste, seturi, map-uri și operațiile funcționale care le leagă. Acum le folosești în cinci provocări luate din munca de zi cu zi a unui tester de automatizare: filtrarea testelor problematice, curățarea tag-urilor, găsirea primului eșec, compararea planului cu ce a rulat și calculul ratei de succes. Toate cinci sunt și pe LMS, cu aceleași ID-uri (`jvm-s2-c1` … `jvm-s2-c5`), același cod și aceleași teste. Primele două existau deja pe pagina sesiunii, celelalte trei sunt noi. Fiecare are cod de pornire în **ambele limbaje** și teste de verificare incluse, iar soluțiile de referință sunt în Anexă.

**Cum lucrezi:**
1. Copiază codul de pornire (din document, din pagina HTML „Copiază codul” sau din arhiva cu codul sursă) în compilatorul din browser de pe LMS, în IntelliJ IDEA sau în orice compilator online pentru Java 21 sau Kotlin 2.0.
2. Rulează-l așa cum e: vei vedea linii `FAIL`. E normal, testele te așteaptă pe tine.
3. Completează funcția marcată cu `TODO` până când toate liniile devin `PASS`.
4. Rezolvă provocarea în ambele limbaje și compară: ce a fost mai scurt? Ce a fost mai clar?

#### 🕵️ Ochiul de Tester: am testat și provocările

Înainte să intre în acest suport de curs, codul primelor două provocări de pe LMS a fost rulat pe un JDK 21 real. Rezultatul: varianta Java de pe pagină folosea `List` fără `import java.util.List;`, deci **nu se compila** în afara simulatorului din browser (`cannot find symbol: class List`). Soluția de referință de la provocarea 2 folosea, în plus, referința de metodă `String::toUpperCase`, perfect validă în Java, dar pe care simulatorul LMS nu o înțelegea, și `toUpperCase()` în Kotlin, funcție depreciată din Kotlin 1.5. Versiunile de mai jos sunt cele corectate, care rulează identic pe JVM-ul real și pe LMS, cu aceleași ID-uri și aceleași teste. Este exact munca unui tester: chiar și materialul de învățare trece prin verificare.

### Provocarea 1: Filtrarea Testelor Eșuate și Flaky

<JavaKotlinCompiler
  challenge-id="jvm-s2-c1"
  title="Provocarea 1: Filtrarea Testelor Eșuate și Flaky"
  description="Construiește funcția getProblematicTests(testResults) care primește o listă de string-uri cu rezultate și returnează doar acele elemente care conțin 'FAIL' sau 'FLAKY'. Rezolvă în Java sau în Kotlin și validează aserțiunile!"
  :initial-java="challenge1Java"
  :initial-kotlin="challenge1Kotlin"
  :java-solution="challenge1JavaSolution"
  :kotlin-solution="challenge1KotlinSolution"
  hint="În Java folosește 'testResults.stream().filter(t -> t.contains(\'FAIL\') || t.contains(\'FLAKY\')).toList()'. În Kotlin scrie direct 'testResults.filter { it.contains(\'FAIL\') || it.contains(\'FLAKY\') }'!"
  :test-cases="challenge1Tests"
/>

---

### Provocarea 2: Deduplicarea și Normalizarea Tag-urilor QA

<JavaKotlinCompiler
  challenge-id="jvm-s2-c2"
  title="Provocarea 2: Deduplicarea și Normalizarea Tag-urilor QA"
  description="Implementează metoda getUniqueUpperTags(rawTags) care primește o listă de tag-uri (ex: ['smoke', 'regression', 'smoke']), convertește fiecare tag la majuscule și elimină toate duplicatele!"
  :initial-java="challenge2Java"
  :initial-kotlin="challenge2Kotlin"
  :java-solution="challenge2JavaSolution"
  :kotlin-solution="challenge2KotlinSolution"
  hint="În Java poți folosi stream().map(t -> t.toUpperCase()).distinct().toList(). În Kotlin scrie direct 'rawTags.map { it.uppercase() }.distinct()' (toUpperCase() este depreciat din Kotlin 1.5)!"
  :test-cases="challenge2Tests"
/>

---

### Provocarea 3: Primul Test Picat din Raport

**Scenariu:** Când suita de regresie pică, primul eșec este de obicei cauza celorlalte (un login stricat blochează tot restul). Vrei ca botul de pe canalul echipei să afișeze imediat acest prim eșec.

**Dificultate:** ușor · **Concepte:** Stream API: filter + findFirst + orElse · bucla for cu return timpuriu · valori implicite  
**Material:** Sesiunea 2 – Operații funcționale: Stream API vs. funcțiile colecțiilor Kotlin

<JavaKotlinCompiler
  challenge-id="jvm-s2-c3"
  :title="jvm_s2_c3_title"
  :description="jvm_s2_c3_description"
  :initial-java="jvm_s2_c3_initialJava"
  :initial-kotlin="jvm_s2_c3_initialKotlin"
  :java-solution="jvm_s2_c3_javaSolution"
  :kotlin-solution="jvm_s2_c3_kotlinSolution"
  :hint="jvm_s2_c3_hint"
  :test-cases="jvm_s2_c3_tests"
/>

---

### Provocarea 4: Ce Teste Planificate N-au Rulat?

**Scenariu:** Planul de regresie din Zephyr conține 40 de cazuri, dar raportul de execuție din pipeline are doar 37. Înainte de semnarea release-ului trebuie să știi exact care cazuri au fost sărite.

**Dificultate:** mediu · **Concepte:** filter + contains între două liste · diferența de mulțimi · lambda cu parametru numit (Kotlin)  
**Material:** Sesiunea 2 – Seturi și operații de filtrare

<JavaKotlinCompiler
  challenge-id="jvm-s2-c4"
  :title="jvm_s2_c4_title"
  :description="jvm_s2_c4_description"
  :initial-java="jvm_s2_c4_initialJava"
  :initial-kotlin="jvm_s2_c4_initialKotlin"
  :java-solution="jvm_s2_c4_javaSolution"
  :kotlin-solution="jvm_s2_c4_kotlinSolution"
  :hint="jvm_s2_c4_hint"
  :test-cases="jvm_s2_c4_tests"
/>

---

### Provocarea 5: Rata de Succes a Rulării (Capcana Împărțirii Întregi)

**Scenariu:** Dashboard-ul de calitate afișa 0% succes pentru o rulare cu 2 teste trecute din 3. Cauza: o împărțire între două int-uri. Scrii funcția corectă care alimentează badge-ul din README.

**Dificultate:** mediu · **Concepte:** agregare cu buclă · împărțire întreagă vs. reală · Math.round · cazul listei goale  
**Material:** Sesiunea 2 – Colecții în rapoartele de testare

<JavaKotlinCompiler
  challenge-id="jvm-s2-c5"
  :title="jvm_s2_c5_title"
  :description="jvm_s2_c5_description"
  :initial-java="jvm_s2_c5_initialJava"
  :initial-kotlin="jvm_s2_c5_initialKotlin"
  :java-solution="jvm_s2_c5_javaSolution"
  :kotlin-solution="jvm_s2_c5_kotlinSolution"
  :hint="jvm_s2_c5_hint"
  :test-cases="jvm_s2_c5_tests"
/>

## **Capitolul 10: Recapitulare, cheat sheet și misiunea practică 🎯**

**🧠 Perspectivă**

Ai învățat să alegi colecția potrivită pentru fiecare întrebare de testare și să o prelucrezi într-un stil declarativ, în ambele limbaje. De acum înainte, aproape orice cod de test pe care îl scrii va folosi aceste operații: în Sesiunea 3 le combinăm cu funcții și excepții, în Sesiunea 4 cu clase de model, iar din Sesiunea 5 le folosim în aserțiuni JUnit 5 și Kotest.

### 10.1 Cheat sheet: colecții în Java 21 vs. Kotlin 2.0

| Concept | ☕ Java 21 LTS | 🟣 Kotlin 2.0 | Avantaj în testare |
|---|---|---|---|
| Listă fixă | `List.of(a, b)` | `listOf(a, b)` | Kotlin: `add` nu compilează |
| Listă mutabilă | `new ArrayList<>()` | `mutableListOf()` | Echivalente |
| Copie sigură | `List.copyOf(list)` | `list.toList()` | Date de test neschimbate |
| Acces | `list.get(i)`, `getFirst()` | `list[i]`, `first()`, `getOrNull(i)` | Kotlin: acces sigur fără excepție |
| Set | `Set.of`, `HashSet`, `LinkedHashSet`, `TreeSet` | `setOf`, `mutableSetOf`, `toSortedSet()` | `setOf` păstrează ordinea |
| Operații pe seturi | `retainAll`, `removeAll`, `addAll` (modifică) | `intersect`, `subtract`, `union` (set nou) | Kotlin: fără efecte secundare |
| Map | `Map.of`, `HashMap`, `LinkedHashMap`, `TreeMap` | `mapOf("k" to v)`, `mutableMapOf()` | Kotlin: `[]` și `to` |
| Valoare lipsă | `getOrDefault`, `Objects.requireNonNullElse` | `?:`, `getOrElse`, `getValue` | `getValue`: eșec clar în teste |
| Contor | `merge(k, 1, Integer::sum)` | `groupingBy { }.eachCount()` | Rapoarte într-o linie |
| Filtrare / transformare | `stream().filter().map().toList()` | `filter { }.map { }` | Kotlin: fără ceremonie |
| Întrebări | `anyMatch`, `allMatch`, `noneMatch`, `count` | `any`, `all`, `none`, `count { }` | Atenție la colecția goală |
| Primul element | `findFirst()` → `Optional` | `firstOrNull { }` → `T?` | Kotlin: integrat cu `?:` |
| Grupare | `Collectors.groupingBy`, `partitioningBy` | `groupBy`, `partition` | Ordinea: `TreeMap::new` în Java |
| Map din listă | `Collectors.toMap` (excepție la duplicat) | `associate`, `associateBy` (ultima câștigă) | Java detectează duplicatele |
| Evaluare leneșă | implicit în `Stream` | `asSequence()` | Pentru volume mari |
| Ștergere sigură | `removeIf` | `filterNot`, `removeAll { }` | Fără `ConcurrentModificationException` |

### 10.2 Misiunea practică: raportul unei rulări

1. **Deschide proiectul din arhiva acestei sesiuni** (`QA_JK_Sesiunea_2_Cod_Sursa.zip`): un proiect Maven cu două module, `java-tests` și `kotlin-tests`. Rulează `mvn test` din folderul principal. Testele JUnit 5 incluse verifică soluțiile de referință ale celor cinci provocări, în ambele limbaje.
2. **Rezolvă singur provocările** în fișierele din `provocari/`, apoi compară cu soluțiile din `solutii/`.
3. **Construiește un raport de rulare**, în ambele limbaje, pornind de la o listă de rezultate `TestResult(name, status, durationMs, tags)` cu cel puțin 10 elemente. Raportul trebuie să afișeze: numărul de teste pe fiecare status (sortat alfabetic), rata de succes în procente, cele mai lente 3 teste, toate tag-urile unice și lista testelor eșuate, unite într-un singur mesaj.
4. **Adaugă o „poartă de calitate”**: funcția `isReleaseReady(results)` întoarce `true` doar dacă au rulat cel puțin 5 teste, niciun test nu are status `FAIL` și rata de succes e de cel puțin 95%. Scrie trei cazuri de test pentru ea, inclusiv lista goală.
5. **Provocare suplimentară:** scrie funcția `findDuplicateIds(ids)` care întoarce ID-urile care apar de mai multe ori, sortate crescător. Pentru `[3, 1, 3, 2, 1, 3]` trebuie să întoarcă `[1, 3]`.
6. **Notează în jurnalul de curs** două situații din proiectul tău în care ai folosit o listă, deși întrebarea corectă era de set sau de map.

> 💡 Știai că? Cadrul de colecții din Java (Collections Framework) a apărut în Java 1.2, în decembrie 1998, iar arhitectul lui principal a fost Joshua Bloch, autorul cărții *Effective Java*, pe care l-ai întâlnit în Capitolul Bonus al Sesiunii 1. Interfețele `List`, `Set` și `Map` pe care le-ai folosit azi au, în esență, aceeași formă de peste 25 de ani.

---

## **Capitolul Bonus: Trei povești despre colecții 📜**

**🧠 Perspectivă**

Colecțiile par cele mai liniștite clase din orice limbaj: pui elemente, le scoți, le parcurgi. Poveștile de mai jos arată că tocmai lucrurile „liniștite” ajung peste tot și pot avea efecte enorme: o bibliotecă de colecții care a deschis porți de atac în servere din toată lumea, o ordine de parcurgere pe care nimeni nu o promisese și o regulă de sortare pe care un JDK nou a început brusc să o verifice.

### B.1 Apache Commons Collections și „apocalipsa deserializării” (2015)

**Apache Commons Collections** este o bibliotecă open-source care extinde colecțiile standard din Java. Era atât de utilă încât se găsea pe classpath-ul a nenumărate aplicații enterprise. Pe 6 noiembrie 2015, **Stephen Breen**, de la firma FoxGlove Security, a publicat un articol care a pus pe jar industria: arăta cum servere precum **Oracle WebLogic, IBM WebSphere, JBoss, Jenkins și OpenNMS** puteau fi preluate de la distanță trimițându-le un singur obiect Java serializat, special construit. Tehnica fusese prezentată la începutul aceluiași an de cercetătorii Chris Frohoff și Gabriel Lawrence, dar abia demonstrațiile concrete pe produse reale au transformat-o într-o urgență. Vulnerabilitatea a primit, printre altele, identificatorul **CVE-2015-7501**.

Mecanismul pe scurt: **deserializarea** Java (`ObjectInputStream.readObject`) reconstruiește un obiect din octeți și, în timpul reconstrucției, apelează automat metode ale claselor implicate. Unele clase din Commons Collections (de exemplu, `InvokerTransformer`) puteau fi înlănțuite astfel încât reconstrucția unui map „inofensiv” să ajungă să execute o comandă pe server. Aplicația nici nu trebuia să folosească aceste clase; era suficient ca biblioteca să fie pe classpath și serverul să accepte obiecte serializate din rețea.

Lecția pentru testare: orice punct prin care sistemul **primește date structurate** (obiecte serializate, XML, JSON, YAML) e o suprafață de atac. Din Java 9 există un mecanism de apărare standard, filtrele de deserializare (`ObjectInputFilter`), care permit doar clasele dintr-o listă albă. Exemplul următor e complet inofensiv: serializează o listă și un obiect propriu, apoi le citește înapoi printr-un filtru care acceptă doar clasele din `java.util` și `java.lang`:

```java
import java.io.*;
import java.util.*;

class Main {
    static class Payload implements Serializable { String cmd = "calc"; }

    static byte[] serialize(Object o) throws IOException {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        try (ObjectOutputStream out = new ObjectOutputStream(bytes)) { out.writeObject(o); }
        return bytes.toByteArray();
    }

    static String readWithFilter(byte[] data) {
        try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(data))) {
            in.setObjectInputFilter(ObjectInputFilter.Config.createFilter("java.util.*;java.lang.*;!*"));
            return "acceptat: " + in.readObject();
        } catch (InvalidClassException e) {
            return "respins: " + e.getMessage();
        } catch (Exception e) {
            return "eroare: " + e;
        }
    }

    public static void main(String[] args) throws IOException {
        System.out.println(readWithFilter(serialize(new ArrayList<>(List.of("TC-1", "TC-2"))))); // → acceptat: [TC-1, TC-2]
        System.out.println(readWithFilter(serialize(new Payload())));                           // → respins: filter status: REJECTED
    }
}
```

Varianta Kotlin folosește același API, dar întreabă filtrul **direct**, pentru fiecare clasă, ce ar decide. Pe serverul Kotlin Playground nu se poate instala un filtru pe un stream (managerul de securitate al serverului blochează operația), iar această formă e oricum cea mai potrivită pentru un test unitar al configurării filtrului:

```kotlin
import java.io.ObjectInputFilter
import java.io.Serializable

class Payload : Serializable { val cmd = "calc" }

fun statusFor(filter: ObjectInputFilter, cls: Class<*>): ObjectInputFilter.Status =
    filter.checkInput(object : ObjectInputFilter.FilterInfo {
        override fun serialClass(): Class<*> = cls
        override fun arrayLength(): Long = -1
        override fun depth(): Long = 1
        override fun references(): Long = 0
        override fun streamBytes(): Long = 0
    })

fun main() {
    val filter = ObjectInputFilter.Config.createFilter("java.util.*;java.lang.*;!*")
    println("ArrayList: ${statusFor(filter, java.util.ArrayList::class.java)}") // → ArrayList: ALLOWED
    println("String:    ${statusFor(filter, String::class.java)}")              // → String:    ALLOWED
    println("Payload:   ${statusFor(filter, Payload::class.java)}")             // → Payload:   REJECTED
}
```

#### 🕵️ Ochiul de Tester: întreabă „ce primim din rețea?”

Într-un plan de testare de securitate, o întrebare simplă deschide multe uși: **ce formate de date acceptă sistemul de la exterior?** Dacă răspunsul include obiecte Java serializate (de exemplu, prin RMI, JMX sau cookie-uri vechi), cere să vezi lista de biblioteci și configurarea filtrelor de deserializare. Instrumentele de analiză a dependențelor (OWASP Dependency-Check, Snyk, Dependabot) semnalează automat versiunile vulnerabile ale bibliotecii Commons Collections. Rularea lor în pipeline e un test, chiar dacă nu arată ca unul.

### B.2 Ordinea pe care nimeni nu o promisese: HashMap, Java 8 și testele instabile

Documentația clasei `HashMap` spune explicit, încă de la prima versiune, că nu garantează nicio ordine a elementelor și nici că ordinea va rămâne aceeași în timp. Cu toate acestea, mii de teste din proiecte open-source au comparat, ani la rând, rezultatul `toString()` al unui `HashMap` sau `HashSet` cu un text fix. Au trecut, pentru că implementarea JDK-ului producea, de fapt, mereu aceeași ordine.

Când **Java 8** (2014) a schimbat implementarea internă a lui `HashMap`, inclusiv modul în care sunt distribuite cheile în sertare, ordinea de parcurgere s-a schimbat pentru multe seturi de date. Proiectele care treceau la noul JDK au descoperit dintr-odată teste care picau, deși nimeni nu modificase codul. Problema era atât de răspândită încât cercetătorii de la University of Illinois (Alex Gyori, Ben Lambeth, August Shi, Owolabi Legunsen și Darko Marinov) au construit un instrument dedicat, **NonDex**, prezentat în 2016 la conferința FSE. NonDex rulează testele cu o variantă a JDK-ului care **amestecă intenționat** comportamentele nedeterminate (ordinea din `HashMap`/`HashSet`, ordinea din `getDeclaredFields()` etc.). Un studiu ulterior al aceleiași comunități de cercetare a rulat NonDex pe 200 de proiecte Java open-source și a găsit 275 de teste care picau din cauza unor astfel de presupuneri greșite, cele mai multe legate de parcurgerea unui `HashMap` sau `HashSet`.

Putem reproduce fenomenul fără să schimbăm JDK-ul: e suficient să schimbăm **capacitatea inițială** a setului. Aceleași elemente, două ordini:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> tags = List.of("smoke", "api", "regression", "ui", "checkout", "payment");
        Set<String> small = new HashSet<>(16);
        Set<String> large = new HashSet<>(256);
        small.addAll(tags);
        large.addAll(tags);

        System.out.println("capacitate 16:  " + small);                  // → capacitate 16:  [ui, regression, smoke, payment, api, checkout]
        System.out.println("capacitate 256: " + large);                  // → capacitate 256: [payment, api, ui, checkout, smoke, regression]
        System.out.println("toString egal?  " + small.toString().equals(large.toString())); // → toString egal?  false
        System.out.println("seturi egale?   " + small.equals(large));    // → seturi egale?   true
    }
}
```

```kotlin
fun main() {
    val tags = listOf("smoke", "api", "regression", "ui", "checkout", "payment")
    val small = HashSet<String>(16).apply { addAll(tags) }
    val large = HashSet<String>(256).apply { addAll(tags) }

    println("capacitate 16:  $small")                              // → capacitate 16:  [ui, regression, smoke, payment, api, checkout]
    println("capacitate 256: $large")                              // → capacitate 256: [payment, api, ui, checkout, smoke, regression]
    println("toString egal?  ${small.toString() == large.toString()}") // → toString egal?  false
    println("seturi egale?   ${small == large}")                   // → seturi egale?   true
}
```

Exact asta s-a întâmplat la trecerea pe Java 8: elementele erau aceleași, seturile erau egale, dar textul afișat diferea. Testele care comparau text au picat; cele care comparau seturi au trecut.

### B.3 Java 7 și sortarea care a început să verifice regulile (2011)

În **Java 7** (iulie 2011), metodele `Arrays.sort` și `Collections.sort` pentru obiecte au primit un algoritm nou, **TimSort**, creat inițial de Tim Peters pentru limbajul Python, în 2002. Era mai rapid, dar avea o diferență importantă: putea **detecta** comparatorii care încalcă regulile matematice ale comparării și, în acest caz, arunca o excepție cu un mesaj devenit celebru: `IllegalArgumentException: Comparison method violates its general contract!`. Vechiul algoritm ignora în tăcere astfel de comparatori și producea, pur și simplu, o ordine greșită.

Notele de compatibilitate ale Java 7 au documentat schimbarea și au oferit o portiță temporară, proprietatea de sistem `java.util.Arrays.useLegacyMergeSort=true`, care readucea vechiul algoritm. În anii următori, forumurile s-au umplut de întrebări de la echipe ale căror aplicații, rapoarte sau teste mergeau perfect pe Java 6 și se prăbușeau aleatoriu pe Java 7, doar pentru anumite seturi de date.

![Fig. 15 — Contractul unui Comparator: trei reguli](/images/sessions/java-kotlin-for-testing/jk_s2/fig15_comparator_contract.png)

*Fig. 15 — Contractul unui Comparator: trei reguli:*
- **Antisimetrie:** dacă `a` e înaintea lui `b`, atunci `b` e după `a` (semnele lui `compare(a, b)` și `compare(b, a)` sunt opuse).
- **Tranzitivitate:** dacă `a > b` și `b > c`, atunci `a > c`; ordinea nu poate face „cercuri”.
- **Consecvență la egalitate:** dacă `compare(a, b) == 0`, atunci `a` și `b` se compară la fel cu orice alt element.
- **Jos:** un comparator care nu întoarce niciodată 0 încalcă prima regulă pentru elementele egale.

Un tester poate verifica direct aceste reguli, ca pe orice altă cerință. Codul de mai jos verifică antisimetria pentru un comparator greșit și pentru unul corect, apoi încearcă să sorteze cu fiecare o listă cu multe valori egale (durate rotunjite la secundă):

```java
import java.util.*;

class Main {
    static int sgn(int x) { return Integer.signum(x); }

    static String checkAntisymmetry(Comparator<Integer> c, List<Integer> values) {
        for (int a : values)
            for (int b : values)
                if (sgn(c.compare(a, b)) != -sgn(c.compare(b, a)))
                    return "incalcat pentru (" + a + ", " + b + ")";
        return "respectat";
    }

    static String trySort(Comparator<Integer> c) {
        Random random = new Random(42);
        List<Integer> durations = new ArrayList<>();
        for (int i = 0; i < 2000; i++) durations.add(random.nextInt(5));
        try {
            durations.sort(c);
            return "sortare reusita";
        } catch (IllegalArgumentException e) {
            return "IllegalArgumentException: " + e.getMessage();
        }
    }

    public static void main(String[] args) {
        Comparator<Integer> bad = (a, b) -> a < b ? -1 : 1;     // nu întoarce niciodată 0
        Comparator<Integer> good = Integer::compare;

        System.out.println("bad:  " + checkAntisymmetry(bad, List.of(1, 2, 2))); // → bad:  incalcat pentru (1, 1)
        System.out.println("good: " + checkAntisymmetry(good, List.of(1, 2, 2))); // → good: respectat
        System.out.println("bad:  " + trySort(bad));   // → bad:  IllegalArgumentException: Comparison method violates its general contract!
        System.out.println("good: " + trySort(good));  // → good: sortare reusita
    }
}
```

```kotlin
import kotlin.random.Random
import kotlin.math.sign

fun checkAntisymmetry(c: Comparator<Int>, values: List<Int>): String {
    for (a in values) for (b in values)
        if (c.compare(a, b).sign != -c.compare(b, a).sign) return "incalcat pentru ($a, $b)"
    return "respectat"
}

fun main() {
    val bad = Comparator<Int> { a, b -> if (a < b) -1 else 1 }
    val good = Comparator<Int> { a, b -> a.compareTo(b) }
    println("bad:  ${checkAntisymmetry(bad, listOf(1, 2, 2))}")  // → bad:  incalcat pentru (1, 1)
    println("good: ${checkAntisymmetry(good, listOf(1, 2, 2))}") // → good: respectat
    println("sortat corect: ${listOf(3, 1, 2, 2).sortedWith(good)}") // → sortat corect: [1, 2, 2, 3]
    println("sortat cu sortedBy: ${listOf(3, 1, 2, 2).sortedBy { it }}") // → sortat cu sortedBy: [1, 2, 2, 3]
}
```

Rularea reală pe JDK 21 a reprodus exact problema din 2011: comparatorul greșit pică testul de antisimetrie chiar pentru perechea `(1, 1)` (un element comparat cu el însuși ar trebui să dea 0), iar sortarea a 2.000 de durate cu multe valori egale aruncă `IllegalArgumentException: Comparison method violates its general contract!`. Observă că excepția nu apare la orice listă: pe liste mici sau fără valori egale, același comparator „merge”. Exact de aceea bug-ul a scăpat ani de zile de testele cu date puține și a ieșit la iveală în producție, pe date reale.

Varianta corectă nu se scrie niciodată „de mână” cu `<` și `>`: în Java folosești `Integer::compare`, `Comparator.comparing(...)`, `comparingLong(...)`; în Kotlin, `compareBy { }`, `sortedBy { }` sau `compareTo`. Toate respectă automat cele trei reguli.

#### 🧪 Exercițiu de reflexie

Cele trei povești au ceva în comun: în fiecare, comportamentul real al sistemului s-a schimbat (o bibliotecă nouă pe classpath, un JDK nou), iar codul care „mergea” s-a dovedit că se baza pe ceva nedocumentat sau nesigur. Gândește-te la suita de teste la care lucrezi: ce s-ar întâmpla dacă mâine ar rula pe un JDK nou, pe un alt sistem de operare sau în paralel? Ce teste ar pica primele? Notează-le: e o listă excelentă de lucruri de verificat proactiv, de exemplu cu NonDex.

---

## **Anexă: Soluțiile provocărilor**

Fiecare soluție de mai jos a fost rulată pe JVM: Java 21 și Kotlin 2.0.21. Rezultatul afișat e cel real. Încearcă întâi singur, apoi compară.

### A.1 Provocarea 1: Filtrarea Testelor Eșuate și Flaky

```java
// Provocarea 1 – solutie (Java)
import java.util.List;

class Main {
    public static List<String> getProblematicTests(List<String> testResults) {
        return testResults.stream()
            .filter(t -> t.contains("FAIL") || t.contains("FLAKY"))
            .toList();
    }

    static int passed = 0, total = 0;
    static void check(String name, Object actual, Object expected) {
        total++;
        boolean ok = java.util.Objects.equals(actual, expected);
        if (ok) passed++;
        String details = ok ? "" : " | asteptat: " + expected + ", primit: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("Filtreaza corect FAIL si FLAKY dintr-o suita mixta", getProblematicTests(List.of("LOGIN_PASS", "PAYMENT_FAIL", "CART_FLAKY", "PROFILE_PASS")), List.of("PAYMENT_FAIL", "CART_FLAKY"));
        // → PASS Filtreaza corect FAIL si FLAKY dintr-o suita mixta
        check("Returneaza lista goala cand toate testele sunt PASS", getProblematicTests(List.of("T1_PASS", "T2_PASS", "T3_PASS")), List.of());
        // → PASS Returneaza lista goala cand toate testele sunt PASS
        check("Pastreaza toate elementele cand toate sunt esuate", getProblematicTests(List.of("AUTH_FAIL", "DB_FAIL")), List.of("AUTH_FAIL", "DB_FAIL"));
        // → PASS Pastreaza toate elementele cand toate sunt esuate
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 3/3 teste trecute
    }
}
```

```kotlin
// Provocarea 1 – solutie (Kotlin)
fun getProblematicTests(testResults: List<String>): List<String> {
    return testResults.filter { it.contains("FAIL") || it.contains("FLAKY") }
}

var passed = 0
var total = 0
fun check(name: String, actual: Any?, expected: Any?) {
    total++
    val ok = actual == expected
    if (ok) passed++
    val details = if (ok) "" else " | asteptat: $expected, primit: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("Filtreaza corect FAIL si FLAKY dintr-o suita mixta", getProblematicTests(listOf("LOGIN_PASS", "PAYMENT_FAIL", "CART_FLAKY", "PROFILE_PASS")), listOf("PAYMENT_FAIL", "CART_FLAKY"))
    // → PASS Filtreaza corect FAIL si FLAKY dintr-o suita mixta
    check("Returneaza lista goala cand toate testele sunt PASS", getProblematicTests(listOf("T1_PASS", "T2_PASS", "T3_PASS")), emptyList<Any?>())
    // → PASS Returneaza lista goala cand toate testele sunt PASS
    check("Pastreaza toate elementele cand toate sunt esuate", getProblematicTests(listOf("AUTH_FAIL", "DB_FAIL")), listOf("AUTH_FAIL", "DB_FAIL"))
    // → PASS Pastreaza toate elementele cand toate sunt esuate
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 3/3 teste trecute
}
```

### A.2 Provocarea 2: Deduplicarea și Normalizarea Tag-urilor QA

```java
// Provocarea 2 – solutie (Java)
import java.util.List;

class Main {
    public static List<String> getUniqueUpperTags(List<String> rawTags) {
        return rawTags.stream()
            .map(t -> t.toUpperCase())
            .distinct()
            .toList();
    }

    static int passed = 0, total = 0;
    static void check(String name, Object actual, Object expected) {
        total++;
        boolean ok = java.util.Objects.equals(actual, expected);
        if (ok) passed++;
        String details = ok ? "" : " | asteptat: " + expected + ", primit: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("Elimina duplicatele si trece la majuscule", getUniqueUpperTags(List.of("smoke", "regression", "smoke")), List.of("SMOKE", "REGRESSION"));
        // → PASS Elimina duplicatele si trece la majuscule
        check("Functioneaza corect pe o lista deja unica", getUniqueUpperTags(List.of("e2e", "ui")), List.of("E2E", "UI"));
        // → PASS Functioneaza corect pe o lista deja unica
        check("Returneaza lista goala pentru input gol", getUniqueUpperTags(List.of()), List.of());
        // → PASS Returneaza lista goala pentru input gol
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 3/3 teste trecute
    }
}
```

```kotlin
// Provocarea 2 – solutie (Kotlin)
fun getUniqueUpperTags(rawTags: List<String>): List<String> {
    return rawTags.map { it.uppercase() }.distinct()
}

var passed = 0
var total = 0
fun check(name: String, actual: Any?, expected: Any?) {
    total++
    val ok = actual == expected
    if (ok) passed++
    val details = if (ok) "" else " | asteptat: $expected, primit: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("Elimina duplicatele si trece la majuscule", getUniqueUpperTags(listOf("smoke", "regression", "smoke")), listOf("SMOKE", "REGRESSION"))
    // → PASS Elimina duplicatele si trece la majuscule
    check("Functioneaza corect pe o lista deja unica", getUniqueUpperTags(listOf("e2e", "ui")), listOf("E2E", "UI"))
    // → PASS Functioneaza corect pe o lista deja unica
    check("Returneaza lista goala pentru input gol", getUniqueUpperTags(listOf()), emptyList<Any?>())
    // → PASS Returneaza lista goala pentru input gol
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 3/3 teste trecute
}
```

### A.3 Provocarea 3: Primul Test Picat din Raport

```java
// Provocarea 3 – solutie (Java)
import java.util.List;

class Main {
    public static String findFirstFailure(List<String> results) {
        return results.stream()
            .filter(r -> r.contains("FAIL"))
            .findFirst()
            .orElse("NONE");
    }

    static int passed = 0, total = 0;
    static void check(String name, Object actual, Object expected) {
        total++;
        boolean ok = java.util.Objects.equals(actual, expected);
        if (ok) passed++;
        String details = ok ? "" : " | asteptat: " + expected + ", primit: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("Returneaza primul esec, nu ultimul", findFirstFailure(List.of("LOGIN_PASS", "CART_FAIL", "PAYMENT_FAIL")), "CART_FAIL");
        // → PASS Returneaza primul esec, nu ultimul
        check("Esecul poate fi chiar primul element", findFirstFailure(List.of("AUTH_FAIL", "SEARCH_PASS")), "AUTH_FAIL");
        // → PASS Esecul poate fi chiar primul element
        check("Fara esecuri: NONE", findFirstFailure(List.of("A_PASS", "B_PASS")), "NONE");
        // → PASS Fara esecuri: NONE
        check("Lista goala: NONE", findFirstFailure(List.of()), "NONE");
        // → PASS Lista goala: NONE
        check("FLAKY nu este FAIL", findFirstFailure(List.of("API_FLAKY", "UI_FAIL")), "UI_FAIL");
        // → PASS FLAKY nu este FAIL
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 5/5 teste trecute
    }
}
```

```kotlin
// Provocarea 3 – solutie (Kotlin)
fun findFirstFailure(results: List<String>): String {
    for (result in results) {
        if (result.contains("FAIL")) {
            return result
        }
    }
    return "NONE"
}

var passed = 0
var total = 0
fun check(name: String, actual: Any?, expected: Any?) {
    total++
    val ok = actual == expected
    if (ok) passed++
    val details = if (ok) "" else " | asteptat: $expected, primit: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("Returneaza primul esec, nu ultimul", findFirstFailure(listOf("LOGIN_PASS", "CART_FAIL", "PAYMENT_FAIL")), "CART_FAIL")
    // → PASS Returneaza primul esec, nu ultimul
    check("Esecul poate fi chiar primul element", findFirstFailure(listOf("AUTH_FAIL", "SEARCH_PASS")), "AUTH_FAIL")
    // → PASS Esecul poate fi chiar primul element
    check("Fara esecuri: NONE", findFirstFailure(listOf("A_PASS", "B_PASS")), "NONE")
    // → PASS Fara esecuri: NONE
    check("Lista goala: NONE", findFirstFailure(listOf()), "NONE")
    // → PASS Lista goala: NONE
    check("FLAKY nu este FAIL", findFirstFailure(listOf("API_FLAKY", "UI_FAIL")), "UI_FAIL")
    // → PASS FLAKY nu este FAIL
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 5/5 teste trecute
}
```

### A.4 Provocarea 4: Ce Teste Planificate N-au Rulat?

```java
// Provocarea 4 – solutie (Java)
import java.util.List;

class Main {
    public static List<String> findNotExecuted(List<String> planned, List<String> executed) {
        return planned.stream()
            .filter(id -> !executed.contains(id))
            .toList();
    }

    static int passed = 0, total = 0;
    static void check(String name, Object actual, Object expected) {
        total++;
        boolean ok = java.util.Objects.equals(actual, expected);
        if (ok) passed++;
        String details = ok ? "" : " | asteptat: " + expected + ", primit: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("Doua cazuri sarite, in ordinea planului", findNotExecuted(List.of("TC-101", "TC-102", "TC-103", "TC-104"), List.of("TC-101", "TC-103")), List.of("TC-102", "TC-104"));
        // → PASS Doua cazuri sarite, in ordinea planului
        check("Toate cazurile au rulat", findNotExecuted(List.of("TC-1", "TC-2"), List.of("TC-2", "TC-1")), List.of());
        // → PASS Toate cazurile au rulat
        check("Nimic n-a rulat", findNotExecuted(List.of("TC-7", "TC-8"), List.of()), List.of("TC-7", "TC-8"));
        // → PASS Nimic n-a rulat
        check("Testele in plus din executed sunt ignorate", findNotExecuted(List.of("TC-5"), List.of("TC-5", "TC-99")), List.of());
        // → PASS Testele in plus din executed sunt ignorate
        check("Plan gol", findNotExecuted(List.of(), List.of("TC-1")), List.of());
        // → PASS Plan gol
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 5/5 teste trecute
    }
}
```

```kotlin
// Provocarea 4 – solutie (Kotlin)
fun findNotExecuted(planned: List<String>, executed: List<String>): List<String> {
    return planned.filter { id -> !executed.contains(id) }
}

var passed = 0
var total = 0
fun check(name: String, actual: Any?, expected: Any?) {
    total++
    val ok = actual == expected
    if (ok) passed++
    val details = if (ok) "" else " | asteptat: $expected, primit: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("Doua cazuri sarite, in ordinea planului", findNotExecuted(listOf("TC-101", "TC-102", "TC-103", "TC-104"), listOf("TC-101", "TC-103")), listOf("TC-102", "TC-104"))
    // → PASS Doua cazuri sarite, in ordinea planului
    check("Toate cazurile au rulat", findNotExecuted(listOf("TC-1", "TC-2"), listOf("TC-2", "TC-1")), emptyList<Any?>())
    // → PASS Toate cazurile au rulat
    check("Nimic n-a rulat", findNotExecuted(listOf("TC-7", "TC-8"), listOf()), listOf("TC-7", "TC-8"))
    // → PASS Nimic n-a rulat
    check("Testele in plus din executed sunt ignorate", findNotExecuted(listOf("TC-5"), listOf("TC-5", "TC-99")), emptyList<Any?>())
    // → PASS Testele in plus din executed sunt ignorate
    check("Plan gol", findNotExecuted(listOf(), listOf("TC-1")), emptyList<Any?>())
    // → PASS Plan gol
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 5/5 teste trecute
}
```

### A.5 Provocarea 5: Rata de Succes a Rulării (Capcana Împărțirii Întregi)

```java
// Provocarea 5 – solutie (Java)
import java.util.List;

class Main {
    public static long passRate(List<String> results) {
        if (results.size() == 0) {
            return 0;
        }
        int passed = 0;
        for (String r : results) {
            if (r.equals("PASS")) {
                passed++;
            }
        }
        return Math.round(passed * 100.0 / results.size());
    }

    static int passed = 0, total = 0;
    static void check(String name, Object actual, Object expected) {
        total++;
        boolean ok = java.util.Objects.equals(actual, expected);
        if (ok) passed++;
        String details = ok ? "" : " | asteptat: " + expected + ", primit: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("2 din 3 trecute: 67%", passRate(List.of("PASS", "PASS", "FAIL")), 67L);
        // → PASS 2 din 3 trecute: 67%
        check("1 din 3 trecute: 33%", passRate(List.of("PASS", "FAIL", "FAIL")), 33L);
        // → PASS 1 din 3 trecute: 33%
        check("Toate trecute: 100%", passRate(List.of("PASS", "PASS")), 100L);
        // → PASS Toate trecute: 100%
        check("Niciunul trecut: 0%", passRate(List.of("FAIL", "SKIPPED")), 0L);
        // → PASS Niciunul trecut: 0%
        check("Lista goala: 0, fara impartire la zero", passRate(List.of()), 0L);
        // → PASS Lista goala: 0, fara impartire la zero
        check("7 din 8 trecute: 88% (87,5 se rotunjeste in sus)", passRate(List.of("PASS", "PASS", "PASS", "PASS", "PASS", "PASS", "PASS", "FAIL")), 88L);
        // → PASS 7 din 8 trecute: 88% (87,5 se rotunjeste in sus)
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 6/6 teste trecute
    }
}
```

```kotlin
// Provocarea 5 – solutie (Kotlin)
fun passRate(results: List<String>): Long {
    if (results.size == 0) {
        return 0
    }
    var passed = 0
    for (r in results) {
        if (r == "PASS") {
            passed++
        }
    }
    return Math.round(passed * 100.0 / results.size)
}

var passed = 0
var total = 0
fun check(name: String, actual: Any?, expected: Any?) {
    total++
    val ok = actual == expected
    if (ok) passed++
    val details = if (ok) "" else " | asteptat: $expected, primit: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("2 din 3 trecute: 67%", passRate(listOf("PASS", "PASS", "FAIL")), 67L)
    // → PASS 2 din 3 trecute: 67%
    check("1 din 3 trecute: 33%", passRate(listOf("PASS", "FAIL", "FAIL")), 33L)
    // → PASS 1 din 3 trecute: 33%
    check("Toate trecute: 100%", passRate(listOf("PASS", "PASS")), 100L)
    // → PASS Toate trecute: 100%
    check("Niciunul trecut: 0%", passRate(listOf("FAIL", "SKIPPED")), 0L)
    // → PASS Niciunul trecut: 0%
    check("Lista goala: 0, fara impartire la zero", passRate(listOf()), 0L)
    // → PASS Lista goala: 0, fara impartire la zero
    check("7 din 8 trecute: 88% (87,5 se rotunjeste in sus)", passRate(listOf("PASS", "PASS", "PASS", "PASS", "PASS", "PASS", "PASS", "FAIL")), 88L)
    // → PASS 7 din 8 trecute: 88% (87,5 se rotunjeste in sus)
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 6/6 teste trecute
}
```

Felicitări! Ai terminat a doua sesiune. Acum știi să alegi între listă, set și map după întrebarea pe care o pune testul, să prelucrezi colecții cu Stream API și cu funcțiile Kotlin și să recunoști capcanele care produc teste instabile: ordinea din `HashSet`, duplicatele „înghițite” de `associate`, `allMatch` pe o listă goală, colecțiile partajate între teste.

**În Sesiunea 3** trecem la **funcții și excepții**: vom transforma logica din această sesiune în funcții reutilizabile, cu parametri impliciți, lambda-uri și funcții de extensie în Kotlin, și vom vedea cum tratăm erorile ca să obținem teste care pică cu mesaje clare, nu cu stack trace-uri criptice.
