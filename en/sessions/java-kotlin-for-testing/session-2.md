---
title: "Session 2: Data Structures & Collections in Testing — Lists, Sets, Maps and Functional Operations (Java Streams vs. Kotlin Collections)"
description: "Data structures and collections in Java 21 vs. Kotlin 2.0: List, Set, Map, Stream API vs. native functional operations, Sequence, classic traps, and 7 interactive challenges."
---

<script setup>
const challenge1Java = `import java.util.List;

public class TestFilter {
    // Filters and returns only test cases that contain "FAIL" or "FLAKY":
    public static List<String> getProblematicTests(List<String> testResults) {
        // TODO: Filter and return only elements containing "FAIL" or "FLAKY"
        return List.of();
    }

    public static void main(String[] args) {
        List<String> sample = List.of("LOGIN_PASS", "CHECKOUT_FAIL", "API_FLAKY", "SEARCH_PASS");
        System.out.println("Problems: " + getProblematicTests(sample));
    }
}`

const challenge1Kotlin = `// Filters and returns only test cases that contain "FAIL" or "FLAKY":
fun getProblematicTests(testResults: List<String>): List<String> {
    // TODO: Filter and return only elements containing "FAIL" or "FLAKY" (hint: .filter { ... })
    return listOf()
}

fun main() {
    val sample = listOf("LOGIN_PASS", "CHECKOUT_FAIL", "API_FLAKY", "SEARCH_PASS")
    println("Problems: \${getProblematicTests(sample)}")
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
    "name": "Filters FAIL and FLAKY from mixed test results",
    "call": "getProblematicTests([\"LOGIN_PASS\", \"PAYMENT_FAIL\", \"CART_FLAKY\", \"PROFILE_PASS\"])",
    "expected": [
      "PAYMENT_FAIL",
      "CART_FLAKY"
    ]
  },
  {
    "name": "Returns empty list when all tests are PASS",
    "call": "getProblematicTests([\"T1_PASS\", \"T2_PASS\", \"T3_PASS\"])",
    "expected": []
  },
  {
    "name": "Preserves all items when all tests are failures",
    "call": "getProblematicTests([\"AUTH_FAIL\", \"DB_FAIL\"])",
    "expected": [
      "AUTH_FAIL",
      "DB_FAIL"
    ]
  }
]

const challenge2Java = `import java.util.List;

public class TagExtractor {
    // Cleans up a test tag list:
    // 1. Deduplicates tags using a Set or .distinct()
    // 2. Converts each tag to uppercase (toUpperCase)
    // Returns the clean list of unique uppercase tags
    public static List<String> getUniqueUpperTags(List<String> rawTags) {
        // TODO: Deduplicate tags and convert each to uppercase
        return List.of();
    }

    public static void main(String[] args) {
        List<String> tags = List.of("smoke", "regression", "smoke", "api", "api");
        System.out.println("Unique tags: " + getUniqueUpperTags(tags));
    }
}`

const challenge2Kotlin = `// Cleans up a test tag list:
// 1. Converts each tag to uppercase (uppercase())
// 2. Deduplicates tags (using .distinct() or toSet())
fun getUniqueUpperTags(rawTags: List<String>): List<String> {
    // TODO: Deduplicate tags and convert each to uppercase
    return listOf()
}

fun main() {
    val tags = listOf("smoke", "regression", "smoke", "api", "api")
    println("Unique tags: \${getUniqueUpperTags(tags)}")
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
    "name": "Deduplicates tags and normalizes to uppercase",
    "call": "getUniqueUpperTags([\"smoke\", \"regression\", \"smoke\"])",
    "expected": [
      "SMOKE",
      "REGRESSION"
    ]
  },
  {
    "name": "Handles already unique tag list",
    "call": "getUniqueUpperTags([\"e2e\", \"ui\"])",
    "expected": [
      "E2E",
      "UI"
    ]
  },
  {
    "name": "Returns empty list for empty input",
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
    "name": "List with duplicates",
    "call": "countUnique([\"ana\", \"dan\", \"ana\", \"ion\"])",
    "expected": 3
  },
  {
    "name": "All identical",
    "call": "countUnique([\"bot\", \"bot\", \"bot\"])",
    "expected": 1
  },
  {
    "name": "Empty list",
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
    "name": "Valid Bearer token",
    "call": "hasBearerAuth(\"Bearer eyJhbGci\")",
    "expected": true
  },
  {
    "name": "Bearer prefix with no token",
    "call": "hasBearerAuth(\"Bearer \")",
    "expected": false
  },
  {
    "name": "Wrong auth scheme (Basic)",
    "call": "hasBearerAuth(\"Basic abc123\")",
    "expected": false
  },
  {
    "name": "Missing header (null)",
    "call": "hasBearerAuth(null)",
    "expected": false
  }
]

// jvm-s2-c3
const jvm_s2_c3_title = "Challenge 3: The First Failed Test in the Report"
const jvm_s2_c3_description = "Implement findFirstFailure(results) that returns the FIRST element of the list that contains \"FAIL\". If no test failed, return \"NONE\"."
const jvm_s2_c3_hint = "In Java: results.stream().filter(r -> r.contains(\"FAIL\")).findFirst().orElse(\"NONE\"). In Kotlin walk the list with for and return the first match; after the loop return \"NONE\"."
const jvm_s2_c3_initialJava = `import java.util.List;

public class FailureFinder {
    // Returns the first result that contains "FAIL", otherwise "NONE"
    public static String findFirstFailure(List<String> results) {
        // TODO: stream() + filter(...) + findFirst() + orElse("NONE")
        return "NONE";
    }

    public static void main(String[] args) {
        List<String> run = List.of("LOGIN_PASS", "CART_FAIL", "PAYMENT_FAIL");
        System.out.println("First failure: " + findFirstFailure(run));
    }
}`
const jvm_s2_c3_initialKotlin = `// Returns the first result that contains "FAIL", otherwise "NONE"
fun findFirstFailure(results: List<String>): String {
    // TODO: walk the list with for and return the first element that contains "FAIL"
    return "NONE"
}

fun main() {
    val run = listOf("LOGIN_PASS", "CART_FAIL", "PAYMENT_FAIL")
    println("First failure: \${findFirstFailure(run)}")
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
    "name": "Returns the first failure, not the last",
    "call": "findFirstFailure([\"LOGIN_PASS\", \"CART_FAIL\", \"PAYMENT_FAIL\"])",
    "expected": "CART_FAIL"
  },
  {
    "name": "The failure can be the very first element",
    "call": "findFirstFailure([\"AUTH_FAIL\", \"SEARCH_PASS\"])",
    "expected": "AUTH_FAIL"
  },
  {
    "name": "No failures: NONE",
    "call": "findFirstFailure([\"A_PASS\", \"B_PASS\"])",
    "expected": "NONE"
  },
  {
    "name": "Empty list: NONE",
    "call": "findFirstFailure([])",
    "expected": "NONE"
  },
  {
    "name": "FLAKY is not FAIL",
    "call": "findFirstFailure([\"API_FLAKY\", \"UI_FAIL\"])",
    "expected": "UI_FAIL"
  }
]

// jvm-s2-c4
const jvm_s2_c4_title = "Challenge 4: Which Planned Tests Never Ran?"
const jvm_s2_c4_description = "Implement findNotExecuted(planned, executed) that returns, in the order of planned, the planned test IDs that do NOT appear in the executed list."
const jvm_s2_c4_hint = "Filter the planned list and keep only the elements for which executed.contains(id) is false. In Kotlin write the lambda with a named parameter: planned.filter { id -> !executed.contains(id) }."
const jvm_s2_c4_initialJava = `import java.util.List;

public class CoverageGap {
    // Returns the IDs from planned that are missing from executed (in planned order)
    public static List<String> findNotExecuted(List<String> planned, List<String> executed) {
        // TODO: planned.stream().filter(id -> ...).toList()
        return List.of();
    }

    public static void main(String[] args) {
        List<String> planned = List.of("TC-101", "TC-102", "TC-103", "TC-104");
        List<String> executed = List.of("TC-101", "TC-103");
        System.out.println("Not executed: " + findNotExecuted(planned, executed));
    }
}`
const jvm_s2_c4_initialKotlin = `// Returns the IDs from planned that are missing from executed (in planned order)
fun findNotExecuted(planned: List<String>, executed: List<String>): List<String> {
    // TODO: planned.filter { id -> ... }
    return listOf()
}

fun main() {
    val planned = listOf("TC-101", "TC-102", "TC-103", "TC-104")
    val executed = listOf("TC-101", "TC-103")
    println("Not executed: \${findNotExecuted(planned, executed)}")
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
    "name": "Two skipped cases, in plan order",
    "call": "findNotExecuted([\"TC-101\", \"TC-102\", \"TC-103\", \"TC-104\"], [\"TC-101\", \"TC-103\"])",
    "expected": [
      "TC-102",
      "TC-104"
    ]
  },
  {
    "name": "Every case ran",
    "call": "findNotExecuted([\"TC-1\", \"TC-2\"], [\"TC-2\", \"TC-1\"])",
    "expected": []
  },
  {
    "name": "Nothing ran",
    "call": "findNotExecuted([\"TC-7\", \"TC-8\"], [])",
    "expected": [
      "TC-7",
      "TC-8"
    ]
  },
  {
    "name": "Extra tests in executed are ignored",
    "call": "findNotExecuted([\"TC-5\"], [\"TC-5\", \"TC-99\"])",
    "expected": []
  },
  {
    "name": "Empty plan",
    "call": "findNotExecuted([], [\"TC-1\"])",
    "expected": []
  }
]

// jvm-s2-c5
const jvm_s2_c5_title = "Challenge 5: The Run's Pass Rate (the Integer-Division Trap)"
const jvm_s2_c5_description = "Implement passRate(results) that returns the percentage of \"PASS\" entries in the list, rounded to the nearest whole number (Math.round). For an empty list return 0. Watch out: 2 / 3 * 100 in integer arithmetic gives 0!"
const jvm_s2_c5_hint = "Count the \"PASS\" entries with a loop, then divide using 100.0 (not 100): Math.round(passed * 100.0 / results.size()). In Kotlin use results.size (a property, no parentheses). Check the empty list first!"
const jvm_s2_c5_initialJava = `import java.util.List;

public class PassRate {
    // Percentage of "PASS" rounded with Math.round; 0 for an empty list
    public static long passRate(List<String> results) {
        int passed = 0;
        for (String r : results) {
            if (r.equals("PASS")) {
                passed++;
            }
        }
        // TODO: BUG – integer division drops the decimals. Fix it and handle the empty list.
        return passed / results.size() * 100;
    }

    public static void main(String[] args) {
        System.out.println("Rate: " + passRate(List.of("PASS", "PASS", "FAIL")) + "%");
    }
}`
const jvm_s2_c5_initialKotlin = `// Percentage of "PASS" rounded with Math.round; 0 for an empty list
fun passRate(results: List<String>): Long {
    var passed = 0
    for (r in results) {
        if (r == "PASS") {
            passed++
        }
    }
    // TODO: compute the percentage with Math.round(passed * 100.0 / results.size)
    // and handle the empty list (careful: passed / results.size * 100 gives 0!)
    return 0
}

fun main() {
    val run = listOf("PASS", "PASS", "FAIL")
    println("Rate: \${passRate(run)}%")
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
    "name": "2 of 3 passed: 67%",
    "call": "passRate([\"PASS\", \"PASS\", \"FAIL\"])",
    "expected": 67
  },
  {
    "name": "1 of 3 passed: 33%",
    "call": "passRate([\"PASS\", \"FAIL\", \"FAIL\"])",
    "expected": 33
  },
  {
    "name": "All passed: 100%",
    "call": "passRate([\"PASS\", \"PASS\"])",
    "expected": 100
  },
  {
    "name": "None passed: 0%",
    "call": "passRate([\"FAIL\", \"SKIPPED\"])",
    "expected": 0
  },
  {
    "name": "Empty list: 0, no division by zero",
    "call": "passRate([])",
    "expected": 0
  },
  {
    "name": "7 of 8 passed: 88% (87.5 rounds up)",
    "call": "passRate([\"PASS\", \"PASS\", \"PASS\", \"PASS\", \"PASS\", \"PASS\", \"PASS\", \"FAIL\"])",
    "expected": 88
  }
]

// jvm-s2-ch1
const jvm_s2_ch1_title = "Mini-Lab Ch. 1: Quick Failure Detector (hasFailures)"
const jvm_s2_ch1_description = "Return true if the statuses list contains at least one \"FAIL\" entry, false otherwise."
const jvm_s2_ch1_hint = "Use statuses.contains(\"FAIL\") in both Java and Kotlin."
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
    "name": "Detects FAIL in list",
    "call": "hasFailures([\"PASS\", \"FAIL\", \"PASS\"])",
    "expected": true
  },
  {
    "name": "All PASS -> false",
    "call": "hasFailures([\"PASS\", \"PASS\"])",
    "expected": false
  },
  {
    "name": "Empty list -> false",
    "call": "hasFailures([])",
    "expected": false
  }
]

// jvm-s2-ch2
const jvm_s2_ch2_title = "Mini-Lab Ch. 2: First and Last Test in a List (firstAndLast)"
const jvm_s2_ch2_description = "Return \"<first> -> <last>\" for a non-empty list, or \"EMPTY\" if the list is empty."
const jvm_s2_ch2_hint = "Iterate with for-each tracking first and last, returning \"EMPTY\" if no items were seen."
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
    "name": "List of 3 items",
    "call": "firstAndLast([\"T1\", \"T2\", \"T3\"])",
    "expected": "T1 -> T3"
  },
  {
    "name": "Single-item list",
    "call": "firstAndLast([\"ONLY\"])",
    "expected": "ONLY -> ONLY"
  },
  {
    "name": "Empty list",
    "call": "firstAndLast([])",
    "expected": "EMPTY"
  }
]

// jvm-s2-ch5
const jvm_s2_ch5_title = "Mini-Lab Ch. 5: Functional Pipeline Stream vs. Kotlin (extractSlowNames)"
const jvm_s2_ch5_description = "Given log entries (e.g. \"SLOW:checkout\", \"OK:login\"), return only the test names starting with \"SLOW:\" with the prefix stripped."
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
    "name": "Extracts only SLOW tests",
    "call": "extractSlowNames([\"SLOW:checkout\", \"OK:login\", \"SLOW:search\"])",
    "expected": [
      "checkout",
      "search"
    ]
  },
  {
    "name": "No slow tests -> empty list",
    "call": "extractSlowNames([\"OK:a\", \"OK:b\"])",
    "expected": []
  }
]

// jvm-s2-ch6
const jvm_s2_ch6_title = "Mini-Lab Ch. 6: Short-Circuit Search (firstMatchingTag)"
const jvm_s2_ch6_description = "Return the first tag in the list starting with prefix (stopping immediately), or \"NONE\" if none matches."
const jvm_s2_ch6_hint = "Use a for-each loop with an immediate return when t.startsWith(prefix) is true."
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
    "name": "Finds first @api tag",
    "call": "firstMatchingTag([\"@ui\", \"@api-v1\", \"@api-v2\"], \"@api\")",
    "expected": "@api-v1"
  },
  {
    "name": "No match -> NONE",
    "call": "firstMatchingTag([\"@ui\", \"@smoke\"], \"@db\")",
    "expected": "NONE"
  }
]

// jvm-s2-ch7
const jvm_s2_ch7_title = "Mini-Lab Ch. 7: Non-Mutating Cleanup (removeEmptyEntries)"
const jvm_s2_ch7_description = "Return a new list keeping only non-blank strings (after .trim()), without mutating the original list."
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
    "name": "Removes empty and whitespace",
    "call": "removeEmptyEntries([\"smoke\", \"\", \"  \", \"api\"])",
    "expected": [
      "smoke",
      "api"
    ]
  },
  {
    "name": "All blank -> empty list",
    "call": "removeEmptyEntries([\"\", \"   \"])",
    "expected": []
  }
]

// jvm-s2-ch8
const jvm_s2_ch8_title = "Mini-Lab Ch. 8: Report Status Counter (countByStatus)"
const jvm_s2_ch8_description = "Count how many items in statuses equal target."
const jvm_s2_ch8_hint = "Use a for-each loop and a counter; compare strings with .equals(target)."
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
    "name": "Counts PASS",
    "call": "countByStatus([\"PASS\", \"FAIL\", \"PASS\", \"SKIP\"], \"PASS\")",
    "expected": 2
  },
  {
    "name": "Missing status -> 0",
    "call": "countByStatus([\"PASS\", \"PASS\"], \"FAIL\")",
    "expected": 0
  }
]
</script>

# **Session 2: Data Structures & Collections in Testing — Lists, Sets, Maps and Functional Operations (Java Streams vs. Kotlin Collections)**

<CourseProgress :total="8" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/java-kotlin-for-testing/session-2-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View course handbook (PDF)</a>
  <a href="/downloads/java-kotlin-for-testing/session-2-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download source code (ZIP)</a>
</div>


In any serious test automation project, whether you work with Selenium, Playwright, RestAssured or Appium, data never comes one value at a time. A real test handles **groups of values**:

- the list with the results of the 50 tests in a nightly run;
- the set of unique tags (`@Smoke`, `@Regression`, `@Checkout`) the CI uses to decide what runs;
- the dictionary (map) of HTTP headers (`Authorization`, `Content-Type`) or of configuration parameters for each test environment;
- the hundreds of rows of an HTML table or the fields of a JSON payload, which you have to check one by one.

In this session we look, side by side, at how **☕ Java 21** (through the Collections Framework and the Stream API) and **🟣 Kotlin 2.0** (through native read-only collections and higher-order functions) solve exactly the same problems. These are the most used tools in test code: once you master them, half of the assertions you will ever write become a single clear line.

As in Session 1, **every code example has been compiled and run on a real JVM**: Java on JDK 21 (Compiler Explorer) and Kotlin on the official 2.0.21 compiler (Kotlin Playground). The results in the `// →` comments are exactly what the program printed.

> 💡 Did you know? The LMS page of this session has two interactive challenges, while the extended version in this course material has five. All five use the same IDs, the same code and the same tests as the LMS (`jvm-s2-c1` … `jvm-s2-c5`), so you can work wherever you like: in the browser, in IntelliJ IDEA or in the Maven project from the session archive.

---

## **Chapter 1: Why collections in testing? 📦**

**🧠 Perspective**

In Session 1 we worked with isolated values: an HTTP code, a test name, a duration. In Python for Test Automation (Session 2) you have already met `list`, `set` and `dict`, and in QA Manual you learned that a single test case is rarely enough: you work with equivalence classes, boundary values and decision tables. All of these mean **collections of data**. Now we see how the two JVM languages model them and, above all, where they can trick you.

### 1.1 Three questions, three collections

Almost every data structure in test code answers one of three questions:

1. **"Does the order matter, and can there be duplicates?"** → **list** (`List`). The results of a run, the steps of a scenario, the rows of a table.
2. **"Does it only matter whether an element is present, exactly once?"** → **set** (`Set`). Tags, IDs that must be unique, the error codes encountered.
3. **"Am I looking up a value by a key?"** → **map** (`Map`). HTTP headers, per-environment configuration, the number of tests for each status.

![Fig. 1 — List, set, map: three shapes for test data](/images/sessions/java-kotlin-for-testing/jk_s2_en/fig01_list_set_map.png)

*Fig. 1 — List, set, map: three shapes for test data:*
- **The list** keeps order and duplicates; access is by position (index).
- **The set** keeps each value only once; the typical question is "does it contain?".
- **The map** associates a value with each unique key; the typical question is "what value does key X have?".
- **Under each shape:** the matching QA example (the results of a run, the tags, the headers).

### 1.2 The same classes, two ways of looking at them

The good news: Java and Kotlin use **the same collection classes**, the ones from the `java.util` package. When you create a mutable list in Kotlin, at runtime you get an ordinary `java.util.ArrayList`. The difference lies in the **type system** that the compiler puts on top of these classes.

**☕ Java** has a single `List` interface, which includes both the read methods (`get`, `size`, `contains`) and the modification methods (`add`, `remove`, `set`). If a particular list does not accept changes, you only find out at runtime, through an exception.

**🟣 Kotlin** splits every interface in two: `List` (read-only, no `add`) and `MutableList` (read and write). The same goes for `Set`/`MutableSet` and `Map`/`MutableMap`. The compiler rejects any `add` on a list declared read-only.

![Fig. 2 — The collections family: Java interfaces and Kotlin types](/images/sessions/java-kotlin-for-testing/jk_s2_en/fig02_collections_family.png)

*Fig. 2 — The collections family: Java interfaces and Kotlin types:*
- **Left, Java:** `Collection` → `List` and `Set`, plus a separate `Map`; all of them have modification methods.
- **Right, Kotlin:** every interface has a read-only / mutable pair (`List` / `MutableList`).
- **Bottom, at runtime:** both end up with the same implementations from `java.util`: `ArrayList`, `LinkedHashSet`, `HashMap`, `LinkedHashMap`.

We can check directly which classes we get, with one line of code:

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

Notice two things. First: Java's `List.of(...)` is not an `ArrayList`, but a special internal JDK class, which is immutable. Second: in Kotlin, `mutableSetOf` and `mutableMapOf` produce the **"Linked"** variants, which **keep insertion order**. We come back to this detail in the chapters about sets and maps, because it explains a great many flaky tests.

#### 💡 QualiAdept Analogy: "The same library, two librarians"

Picture a library where the books sit on the same shelves, no matter who serves you. The Java librarian gives you the key to every cupboard and says "please don't move anything"; you only find out you got it wrong when the alarm goes off. The Kotlin librarian gives you, depending on the case, either a reader's card (you can only read) or a librarian's card (you can also rearrange things). The books and the shelves are the same. Only the card you get at the door is different.

### 1.3 Where collections show up in a test framework

In real suites, collections are everywhere, even where you do not see them directly:

- **The input data of parameterized tests** (Session 5): a list of "input → expected result" pairs.
- **API responses** (Session 6): a JSON with a list of orders becomes a `List<Order>`, and the response headers become a `Map<String, String>`.
- **The elements on a page** (Session 7): `driver.findElements(...)` returns a `List<WebElement>`.
- **Reports** (Session 8): the number of tests per status, the ten slowest tests, the tags that failed.

#### 🕵️ The Tester's Eye: the assertion that compares "almost" correctly

In an API test, a tester checks that a user's list of roles is `[admin, editor]`. They write the assertion by comparing text: `roles.toString().equals("[admin, editor]")`. The test passes for months. One day the backend changes the order in which it returns the roles, and the test fails, even though **the data is correct**. The right testing question was "does the user have exactly these roles?", not "are they shown in this order?". It is a **set** question, not a list question. In this chapter you learn to choose the collection that asks the right question.

#### 🧪 Reflection Exercise

Think about the last test you wrote or ran manually. What input data did it have? What did it check? Try to classify each group of data: is it a list (order matters), a set (only presence matters) or a map (you look up by key)? If you found a group that you checked as a list even though the order did not matter, you have just identified a possible source of flaky tests.

---


---

### ⚡ Mini-Lab Ch. 1: Quick Failure Detector (hasFailures)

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

## **Chapter 2: Lists: immutability vs. mutability 📋**

**🧠 Perspective**

A **list** is an ordered collection that allows duplicates and access by index. It is the collection you will use most often. In Session 1 (section 4.3) we already saw a first trap: `final` and `val` lock the variable, not the contents of the list. Now we go further: how to create lists that really cannot be changed, and why that matters for the stability of your test suite.

### 2.1 Immutable lists for fixed test data

**☕ In Java**, since version 9 we have the factory method `List.of(...)`, which creates an **immutable** list. Any attempt to modify it throws `UnsupportedOperationException` at runtime:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> environments = List.of("staging", "preprod", "production");
        System.out.println(environments.get(0) + " / total: " + environments.size()); // → staging / total: 3

        try {
            environments.add("dev");
        } catch (UnsupportedOperationException e) {
            System.out.println("add() failed: " + e.getClass().getSimpleName()); // → add() failed: UnsupportedOperationException
        }
    }
}
```

**🟣 In Kotlin**, `listOf(...)` creates a **read-only** list. Its type, `List<String>`, has no `add` method at all, so the mistake never makes it to runtime:

```kotlin
fun main() {
    val environments = listOf("staging", "preprod", "production")
    println("${environments[0]} / total: ${environments.size}") // → staging / total: 3
    println(environments.last())                                // → production
}
```

```kotlin
// ❌ Does NOT compile
fun main() {
    val environments = listOf("staging", "preprod", "production")
    environments.add("dev")
}
```

```text
Unresolved reference 'add'.
```

#### ⚔️ Compare Java vs. Kotlin

| | ☕ Java 21 | 🟣 Kotlin 2.0 |
|---|---|---|
| Fixed list | `List.of("a", "b")` | `listOf("a", "b")` |
| Access by index | `list.get(0)` | `list[0]` |
| Size | `list.size()` | `list.size` |
| First / last element | `list.get(0)`, `list.get(list.size() - 1)`, `getFirst()`/`getLast()` since Java 21 | `list.first()`, `list.last()` |
| What happens on `add` | Exception at **runtime** | Error at **compile time** |

For a tester, the difference in the last row matters enormously: in Java, a test that accidentally modifies a configuration list fails only when that branch of code runs, maybe only in the nightly pipeline. In Kotlin, the code does not even compile.

### 2.2 Mutable lists for results collected dynamically

When you accumulate results during a run, you need a list that grows:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> failedTests = new ArrayList<>();
        failedTests.add("test_checkout_coupon");
        failedTests.add("test_login_invalid_password");
        failedTests.add(0, "test_smoke_homepage");      // insert at the beginning
        System.out.println(failedTests);                // → [test_smoke_homepage, test_checkout_coupon, test_login_invalid_password]

        failedTests.remove("test_checkout_coupon");
        failedTests.set(0, "test_smoke_home_v2");       // replace by index
        System.out.println(failedTests + " -> " + failedTests.size()); // → [test_smoke_home_v2, test_login_invalid_password] -> 2
    }
}
```

```kotlin
fun main() {
    val failedTests = mutableListOf<String>()
    failedTests.add("test_checkout_coupon")
    failedTests += "test_login_invalid_password"     // the += operator
    failedTests.add(0, "test_smoke_homepage")
    println(failedTests)                             // → [test_smoke_homepage, test_checkout_coupon, test_login_invalid_password]

    failedTests -= "test_checkout_coupon"            // the -= operator
    failedTests[0] = "test_smoke_home_v2"            // replace with []
    println("$failedTests -> ${failedTests.size}")   // → [test_smoke_home_v2, test_login_invalid_password] -> 2
}
```

### 2.3 Safe access: the index that does not exist

A classic mistake in UI tests: you take "the third row of the table", but the table has only two rows. **☕ Java** throws `IndexOutOfBoundsException`. **🟣 Kotlin** throws the same exception with `[]`, but it also offers safe variants that return `null` or a default value:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> rows = List.of("Ana Pop", "Ion Ionescu");
        try {
            System.out.println(rows.get(2));
        } catch (IndexOutOfBoundsException e) {
            System.out.println("Error: " + e.getMessage()); // → Error: Index: 2 Size: 2
        }
        String third = rows.size() > 2 ? rows.get(2) : "<missing>";
        System.out.println("Third row: " + third);      // → Third row: <missing>
    }
}
```

```kotlin
fun main() {
    val rows = listOf("Ana Pop", "Ion Ionescu")
    println("Third row: ${rows.getOrNull(2)}")              // → Third row: null
    println("Third row: ${rows.getOrElse(2) { "<missing>" }}") // → Third row: <missing>
    println("First row: ${rows.firstOrNull() ?: "<empty table>"}") // → First row: Ana Pop
}
```

The Java exception message tells you exactly what happened (the requested index and the real size). When a UI test fails with this message, the problem is almost always one of two things: the page had not finished loading the table (a synchronisation problem, which we solve in Session 7), or the test data is no longer what you assumed.

### 2.4 Three kinds of "it doesn't change"

Here comes a subtlety that even experienced programmers mix up. There are three different things that sound the same:

1. **Immutable list** – nobody can modify it, ever: `List.of(...)`, `List.copyOf(...)`.
2. **Unmodifiable view** – you cannot modify it, but it reflects the changes made to the original list: `Collections.unmodifiableList(original)`.
3. **Read-only list in Kotlin** – the type does not let you modify it, but the object underneath may be mutable.

![Fig. 3 — Three levels of "it doesn't change"](/images/sessions/java-kotlin-for-testing/jk_s2_en/fig03_three_immutability.png)

*Fig. 3 — Three levels of "it doesn't change":*
- **Immutable (`List.of`, `List.copyOf`):** a frozen copy; no reference can change it any more.
- **View (`Collections.unmodifiableList`):** a window onto the original list; if the original changes, the change is visible through the window.
- **Read-only in Kotlin:** a promise made by the type, not by the object; a cast (`as MutableList`) can bypass it.

Let's see all three in action:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> source = new ArrayList<>(List.of("TC-1", "TC-2"));
        List<String> view = Collections.unmodifiableList(source);
        List<String> snapshot = List.copyOf(source);

        source.add("TC-3");                    // we modify the original
        System.out.println("view:     " + view);     // → view:     [TC-1, TC-2, TC-3]
        System.out.println("snapshot: " + snapshot); // → snapshot: [TC-1, TC-2]
    }
}
```

```kotlin
fun main() {
    val backing = mutableListOf("TC-1", "TC-2")
    val readOnly: List<String> = backing      // the same list, seen as read-only
    backing.add("TC-3")
    println("readOnly: $readOnly")             // → readOnly: [TC-1, TC-2, TC-3]

    // a forced cast bypasses the protection of the type
    (readOnly as MutableList<String>).add("TC-4")
    println("backing:  $backing")              // → backing:  [TC-1, TC-2, TC-3, TC-4]

    val frozen = backing.toList()             // a new, independent copy
    backing.clear()
    println("frozen:   $frozen")               // → frozen:   [TC-1, TC-2, TC-3, TC-4]
}
```

The practical conclusion for test code: when you want a set of data to stay **guaranteed** unchanged (for example, the input data of a parameterized test, read once from a file), make an immutable **copy**: `List.copyOf(...)` in Java, `toList()` in Kotlin. A view or a read-only variable does not protect you from code that still has access to the mutable original.

#### 🕵️ The Tester's Eye: the list shared between tests

A UI framework keeps, in a static variable, the list of test users that have been "used up", so they are not used twice. Every test adds the user it used. Run one after another, the tests pass. Run in parallel (for example with `junit.jupiter.execution.parallel.enabled=true`), random errors appear: two identical users, sometimes an exception from inside `ArrayList`. The cause is a mutable list **shared** between threads. The solutions, in order of preference: separate test data for each test, collections created inside each test (Session 5, `@BeforeEach`) or, if sharing is unavoidable, thread-safe collections from `java.util.concurrent`.

### 2.5 The rules of the factory methods: `null` and duplicates

Java's `List.of`, `Set.of` and `Map.of` have a few strict rules that often surprise people:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        try {
            List<String> roles = List.of("admin", null);
        } catch (NullPointerException e) {
            System.out.println("List.of with null: NullPointerException"); // → List.of with null: NullPointerException
        }

        List<String> roles = List.of("admin", "editor");
        try {
            System.out.println(roles.contains(null));
        } catch (NullPointerException e) {
            System.out.println("contains(null) on List.of: NullPointerException"); // → contains(null) on List.of: NullPointerException
        }

        List<String> withNull = Arrays.asList("admin", null);   // here null is allowed
        System.out.println("Arrays.asList: " + withNull + ", contains(null)=" + withNull.contains(null)); // → Arrays.asList: [admin, null], contains(null)=true
    }
}
```

```kotlin
fun main() {
    val roles = listOf("admin", null)            // the type becomes List<String?>
    println("$roles, contains null: ${null in roles}")  // → [admin, null], contains null: true

    val strict: List<String> = listOf("admin", "editor")
    println(strict.contains("viewer"))           // → false
}
```

The first rule makes sense: `List.of` rejects `null` values, to warn you early about incomplete data. The second is a real trap: on a list created with `List.of`, even the **question** `contains(null)` throws `NullPointerException`. If a test utility checks "does the list of roles contain the role received from the API?" and the role comes back `null`, the test does not fail with a clear message, it crashes with an exception. Exactly this trap showed up in one of the LMS challenges of Session 4.

In Kotlin, `null` is part of the type (Session 1, Chapter 5): `listOf("admin", null)` has the type `List<String?>`, and the question `null in roles` is perfectly legal.

![Fig. 4 — The rules of the factory methods](/images/sessions/java-kotlin-for-testing/jk_s2_en/fig04_factory_rules.png)

*Fig. 4 — The rules of the factory methods:*
- **`List.of`:** no `null` (neither at creation nor in `contains(null)`), duplicates allowed, order kept.
- **`Set.of`:** no `null`, **no duplicates at creation** (throws `IllegalArgumentException`), iteration order **undefined**.
- **`Map.of`:** no `null` keys or values, no duplicate keys, at most 10 pairs (beyond that: `Map.ofEntries`).
- **Kotlin:** `listOf`/`setOf`/`mapOf` accept `null` if the type allows it; for sets and maps, duplicates are **silently removed** (the last value wins).

#### 🧪 Reflection Exercise

You have a CSV file with test data from which you read a list of e-mail addresses. One of the cells is empty and reaches the program as `null`. What happens if you build the list with `List.of(...)` in Java? And if you build it with `listOf(...)` in Kotlin and declare it `List<String>`? Which of the two behaviours seems more useful to a tester, and why?

---


---

### ⚡ Mini-Lab Ch. 2: First and Last Test in a List (firstAndLast)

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

## **Chapter 3: Sets: uniqueness and fast lookup 🏷️**

**🧠 Perspective**

A **set** does not allow duplicate elements and answers the question "does it contain X?" very quickly. In testing, sets are the right tool for three situations: checking that an API does not return duplicate IDs, extracting the unique tags of a suite, and comparing two groups of values when you do not care about order. In QA Manual we talked about equivalence-class testing: a set is exactly the in-code representation of a mathematical "set".

![Photo 1 — A luggage tag](/images/sessions/java-kotlin-for-testing/photos/jk_s2_luggage_tag.jpg)

*Photo 1 — A luggage tag: one unique code for each suitcase, exactly like an element in a set. Source: Tony Webster, Wikimedia Commons, licence CC BY-SA 4.0*

### 3.1 Creating sets and removing duplicates automatically

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        Set<String> collectedUsers = new HashSet<>();
        System.out.println(collectedUsers.add("user_qa_1")); // → true
        System.out.println(collectedUsers.add("user_qa_2")); // → true
        System.out.println(collectedUsers.add("user_qa_1")); // → false
        System.out.println("Unique users: " + collectedUsers.size()); // → Unique users: 2

        Set<String> criticalTags = Set.of("@Smoke", "@Security", "@Payment");
        System.out.println("Is smoke? " + criticalTags.contains("@Smoke")); // → Is smoke? true
    }
}
```

```kotlin
fun main() {
    val collectedUsers = mutableSetOf<String>()
    println(collectedUsers.add("user_qa_1")) // → true
    println(collectedUsers.add("user_qa_2")) // → true
    println(collectedUsers.add("user_qa_1")) // → false
    println("Unique users: ${collectedUsers.size}") // → Unique users: 2

    val criticalTags = setOf("@Smoke", "@Security", "@Payment")
    println("Is smoke? ${"@Smoke" in criticalTags}") // → Is smoke? true
}
```

Notice the value returned by `add`: `true` if the element was new, `false` if it already existed. It is a free duplicate detector: if `add` returns `false`, you have found a duplicate.

### 3.2 Detecting duplicates in an API response

A very common case: the `/users` endpoint must return users with unique IDs. We want to find out not only **whether** there are duplicates, but also **which** ones:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<Integer> ids = List.of(101, 102, 103, 102, 104, 101);
        Set<Integer> seen = new HashSet<>();
        Set<Integer> duplicates = new TreeSet<>();     // TreeSet: sorted, so we print it in a stable order
        for (int id : ids) {
            if (!seen.add(id)) {
                duplicates.add(id);
            }
        }
        System.out.println("Unique IDs: " + seen.size() + " of " + ids.size()); // → Unique IDs: 4 of 6
        System.out.println("Duplicates: " + duplicates);                             // → Duplicates: [101, 102]
    }
}
```

```kotlin
fun main() {
    val ids = listOf(101, 102, 103, 102, 104, 101)
    val duplicates = ids.groupingBy { it }.eachCount().filter { it.value > 1 }.keys
    println("Unique IDs: ${ids.toSet().size} of ${ids.size}") // → Unique IDs: 4 of 6
    println("Duplicates: $duplicates")                              // → Duplicates: [101, 102]
    println("No duplicates? ${ids.size == ids.toSet().size}")     // → No duplicates? false
}
```

The Kotlin version uses `groupingBy { }.eachCount()`, which we explain in detail in Chapter 5. The last line is a classic assertion in a single expression: "the list has as many elements as its set". If they differ, there are duplicates.

### 3.3 Why a `HashSet` is fast

To find out whether a list contains an element, the program must, in the worst case, check all of them. A `HashSet` computes a number from the element (its hash code) and goes straight to the matching "drawer". For 10 elements you will not feel the difference. For a list of 100,000 IDs, checked for each of another 100,000 IDs, the difference is between a few milliseconds and a few minutes of run time.

![Fig. 5 — Lookup in a list vs. in a HashSet](/images/sessions/java-kotlin-for-testing/jk_s2_en/fig05_hash_lookup.png)

*Fig. 5 — Lookup in a list vs. in a HashSet:*
- **Top, the list:** `contains` compares the element you are looking for with every element, one by one, until it finds it.
- **Bottom, HashSet:** the element's hash code points straight to the drawer (bucket) where it must be looked for.
- **The conclusion:** for repeated membership checks, first turn the list into a set (`new HashSet<>(list)` / `list.toSet()`).

> 💡 Did you know? Inside, a Java `HashSet` is a `HashMap` in which the elements of the set are the keys, and the values are a fixed, ignored object. That is why sets and maps have exactly the same rules about `equals`, `hashCode` and order.

### 3.4 Order: three sets, three behaviours

This is one of the most frequent sources of flaky tests in Java projects. A `HashSet` **guarantees no iteration order at all**. A `LinkedHashSet` keeps insertion order. A `TreeSet` keeps the elements sorted:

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

![Fig. 6 — The same elements, three different orders](/images/sessions/java-kotlin-for-testing/jk_s2_en/fig06_set_order.png)

*Fig. 6 — The same elements, three different orders:*
- **`HashSet`:** the order depends on the hash codes and on the internal capacity; it can differ between JDK versions.
- **`LinkedHashSet`** (the default in Kotlin for `setOf`/`mutableSetOf`): the order in which you added the elements.
- **`TreeSet`** (`toSortedSet()` in Kotlin): natural order, alphabetical for text.

The order shown above for `HashSet` is the one on the JDK where we ran the example. **Do not rely on it.** The specification says explicitly that it is not guaranteed, and the Bonus Chapter shows what happened to thousands of tests that relied on it anyway. What is more, for sets created with `Set.of(...)`, the JDK **deliberately shuffles** the order every time the JVM starts, to force you not to depend on it: the same program can print different orders in two consecutive runs.

#### 🕵️ The Tester's Eye: compare sets, not text

You have a test that checks the tags of an article, received from an API. The fragile version: `assertEquals("[api, smoke]", tags.toString())`. The robust version compares **sets**: `assertEquals(Set.of("api", "smoke"), new HashSet<>(tags))`. Equality of two sets ignores order, and the failure message shows clearly what is missing. In Kotlin: `tags.toSet() shouldBe setOf("api", "smoke")` (with Kotest, in Session 5). If the order **really matters** (for example, the tags must be shown alphabetically in the UI), then the test must say so explicitly and compare lists.

### 3.5 Set operations: union, intersection, difference

Sets allow the operations from mathematics, which are extremely useful when you compare what "should be" with what "is":

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        Set<String> planned = new TreeSet<>(List.of("smoke", "api", "ui", "checkout"));
        Set<String> executed = new TreeSet<>(List.of("smoke", "api", "search"));

        Set<String> common = new TreeSet<>(planned);
        common.retainAll(executed);                       // intersection
        Set<String> notRun = new TreeSet<>(planned);
        notRun.removeAll(executed);                       // difference
        Set<String> all = new TreeSet<>(planned);
        all.addAll(executed);                             // union

        System.out.println("Run from plan:   " + common); // → Run from plan:   [api, smoke]
        System.out.println("Not run:         " + notRun); // → Not run:         [checkout, ui]
        System.out.println("All tags:        " + all);    // → All tags:        [api, checkout, search, smoke, ui]
        System.out.println("Plan covered?    " + executed.containsAll(planned)); // → Plan covered?    false
    }
}
```

```kotlin
fun main() {
    val planned = setOf("smoke", "api", "ui", "checkout")
    val executed = setOf("smoke", "api", "search")

    println("Run from plan:   ${planned intersect executed}") // → Run from plan:   [smoke, api]
    println("Not run:         ${planned subtract executed}")  // → Not run:         [ui, checkout]
    println("All tags:        ${planned union executed}")     // → All tags:        [smoke, api, ui, checkout, search]
    println("Extra:           ${executed - planned}")         // → Extra:           [search]
    println("Plan covered?    ${executed.containsAll(planned)}") // → Plan covered?    false
}
```

![Fig. 7 — Set operations applied to tags](/images/sessions/java-kotlin-for-testing/jk_s2_en/fig07_set_ops.png)

*Fig. 7 — Set operations applied to tags:*
- **The intersection** (`retainAll` / `intersect`): what was in the plan and also ran.
- **The difference** (`removeAll` / `subtract`, `-`): what was in the plan and did **not** run, which is exactly the coverage gap.
- **The union** (`addAll` / `union`): all the tags encountered, from both sources.

Notice an important difference in style: in Java, `retainAll`, `removeAll` and `addAll` **modify** the set they are called on, which is why we make a copy first. In Kotlin, `intersect`, `subtract` and `union` return **new sets** and leave the originals untouched.

#### ⚔️ Compare Java vs. Kotlin

| Operation | ☕ Java 21 | 🟣 Kotlin 2.0 |
|---|---|---|
| Fixed set | `Set.of(...)` (undefined order) | `setOf(...)` (insertion order) |
| Mutable set | `new HashSet<>()` | `mutableSetOf()` |
| Membership | `set.contains(x)` | `x in set` |
| Intersection | `copy.retainAll(other)` (modifies) | `a intersect b` (new set) |
| Difference | `copy.removeAll(other)` | `a subtract b`, `a - b` |
| Union | `copy.addAll(other)` | `a union b`, `a + b` |
| Duplicates at creation | `Set.of("a", "a")` throws an exception | `setOf("a", "a")` removes them |

### 3.6 Your own objects in sets: the role of `equals` and `hashCode`

A set decides that two elements are "the same element" using the `equals` and `hashCode` methods. For text and numbers, this works out of the box. For your own objects, it works only if you define them correctly. The simplest way: a **`record`** in Java and a **`data class`** in Kotlin, which generate both methods automatically (we study them in detail in Session 4):

```java
import java.util.*;

class Main {
    record User(String email, String role) {}
    static class LegacyUser {                      // class without equals/hashCode
        final String email;
        LegacyUser(String email) { this.email = email; }
    }

    public static void main(String[] args) {
        Set<User> users = new HashSet<>();
        users.add(new User("ana@qa.ro", "admin"));
        users.add(new User("ana@qa.ro", "admin"));
        System.out.println("record:  " + users.size() + " element(s)");   // → record:  1 element(s)

        Set<LegacyUser> legacy = new HashSet<>();
        legacy.add(new LegacyUser("ana@qa.ro"));
        legacy.add(new LegacyUser("ana@qa.ro"));
        System.out.println("plain class: " + legacy.size() + " element(s)"); // → plain class: 2 element(s)
    }
}
```

```kotlin
data class User(val email: String, val role: String)
class LegacyUser(val email: String)

fun main() {
    val users = setOf(User("ana@qa.ro", "admin"), User("ana@qa.ro", "admin"))
    println("data class: ${users.size} element(s)")       // → data class: 1 element(s)

    val legacy = setOf(LegacyUser("ana@qa.ro"), LegacyUser("ana@qa.ro"))
    println("plain class: ${legacy.size} element(s)")    // → plain class: 2 element(s)
}
```

The "plain" class inherits `equals` from `Object`, which compares **identity** (the address in memory), not contents. Two objects created separately, with exactly the same data, are considered different, and the set does not remove the duplicate. In a test that checks "the API does not return duplicate users", such a class makes the assertion pass every time, even when there are duplicates. It is a test that cannot fail, the most dangerous kind of test.

#### 💡 QualiAdept Analogy: "The check at the event entrance"

At the entrance to a conference, volunteers check the guest list. If they check by **the name on each person's badge**, nobody gets in twice (that is what an `equals` based on data does, as with `record` and `data class`). If they only check "have I already seen **exactly this person** today?", someone who leaves, changes their jacket and comes back gets in again (that is what the `equals` inherited from `Object` does). The set is just the volunteer: correctness depends on the comparison rule you gave it.

---


---

### ⚡ Hands-On Mini-Lab: Counting Unique Users (`countUnique`)

<JavaKotlinCompiler
  challenge-id="jvm-s2-q1"
  title="Mini-Lab: Counting Unique Elements (countUnique)"
  description="Implement countUnique(items) returning the number of distinct elements in a list of strings."
  :initial-java="quick1Java"
  :initial-kotlin="quick1Kotlin"
  :java-solution="quick1JavaSolution"
  :kotlin-solution="quick1KotlinSolution"
  hint="Use items.stream().distinct().toList().size() in Java or items.distinct().size in Kotlin."
  :test-cases="quick1Tests"
/>

---

## **Chapter 4: Maps: headers, configuration and counters 🗺️**

**🧠 Perspective**

A **map** (dictionary) associates a **value** with each **unique key**. If the list answers "what is at position 3?", the map answers "what value does `Content-Type` have?". In API testing, maps are everywhere: the headers of the request and of the response, the query parameters, the body of a simple JSON, the configuration for each environment. In Python you worked with `dict`. In Java and Kotlin the idea is the same, but with stricter rules about types and about missing values.

### 4.1 Fixed headers and a mutable test context

**☕ In Java**, `Map.of(key1, value1, key2, value2, ...)` creates an immutable map, and `HashMap` a mutable one:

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
        testContext.put("browser", "firefox");           // put on an existing key = overwrite

        System.out.println("Browser: " + testContext.get("browser"));                   // → Browser: firefox
        System.out.println("Token: " + testContext.getOrDefault("token", "ANON_TOKEN")); // → Token: ANON_TOKEN
        System.out.println("Has timeout? " + testContext.containsKey("timeoutMs"));      // → Has timeout? true
    }
}
```

**🟣 In Kotlin**, pairs are written with the `to` operator, and reading and writing are done with `[]`:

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
    println("Has timeout? ${"timeoutMs" in testContext}")                // → Has timeout? true
}
```

In Kotlin, `testContext["token"]` returns `String?`/`Any?`, so it **can be `null`**, and the compiler forces you to handle that case. The Elvis operator `?:` (Session 1) does this in a very readable way.

![Fig. 8 — The anatomy of a map of HTTP headers](/images/sessions/java-kotlin-for-testing/jk_s2_en/fig08_map_headers.png)

*Fig. 8 — The anatomy of a map of HTTP headers:*
- **Left column:** the keys, which are unique (`Content-Type`, `Accept`, `Authorization`).
- **Right column:** the values, which can repeat (two keys can have the same value `application/json`).
- **The arrows:** `get(key)` goes straight to the value; a missing key returns `null` (or the default value, with `getOrDefault`).

### 4.2 The missing key: three behaviours

What happens when you ask for a key that does not exist? The answer differs, and it is important to choose it consciously:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        Map<String, String> headers = new HashMap<>(Map.of("Accept", "application/json"));

        System.out.println(headers.get("Authorization"));                     // → null
        System.out.println(headers.getOrDefault("Authorization", "<none>")); // → <none>

        String auth = Objects.requireNonNullElse(headers.get("Authorization"), "Bearer anon");
        System.out.println(auth);                                            // → Bearer anon

        headers.putIfAbsent("Accept", "text/html");      // does not overwrite
        headers.putIfAbsent("User-Agent", "QualiAdept-Tests/1.0");
        System.out.println(new TreeMap<>(headers));      // → {Accept=application/json, User-Agent=QualiAdept-Tests/1.0}
    }
}
```

```kotlin
fun main() {
    val headers = mutableMapOf("Accept" to "application/json")

    println(headers["Authorization"])                        // → null
    println(headers.getOrElse("Authorization") { "<none>" }) // → <none>
    try {
        headers.getValue("Authorization")                    // requires the key to exist
    } catch (e: NoSuchElementException) {
        println("getValue: ${e.message}")                    // → getValue: Key Authorization is missing in the map.
    }

    headers.putIfAbsent("Accept", "text/html")
    headers.getOrPut("User-Agent") { "QualiAdept-Tests/1.0" }
    println(headers)                                         // → {Accept=application/json, User-Agent=QualiAdept-Tests/1.0}
}
```

For a tester, Kotlin's `getValue` is very useful in an assertion: if a mandatory header is missing, the test fails immediately, with a message that names the key. With `get`, you would get `null` and an error later on, which is harder to understand.

### 4.3 The header trap: upper and lower case

According to the HTTP standard, header names **are case-insensitive**: `Content-Type`, `content-type` and `CONTENT-TYPE` are the same header. HTTP/2 even requires them to be sent in lower case. An ordinary `HashMap`, on the other hand, does make the distinction:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        Map<String, String> plain = new HashMap<>();
        plain.put("content-type", "application/json");   // this is how it arrives over HTTP/2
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

#### 🕵️ The Tester's Eye: the test that failed after the switch to HTTP/2

The infrastructure team enables HTTP/2 on the API gateway. The next day, dozens of API tests fail with `expected application/json but was null`. Nobody changed the test code. The cause: the tests read the headers into a plain `HashMap`, with the key `"Content-Type"`, and the server was now sending `content-type`. Mature libraries (RestAssured, OkHttp, the JDK's HTTP client) already treat header names case-insensitively. The problem appears when you **copy** the headers into a map of your own. The rule: for headers, use the methods of the HTTP library or a map that ignores case differences.

### 4.4 Iterating over a map and the order of the keys

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        Map<String, Integer> durations = new LinkedHashMap<>();   // keeps insertion order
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
            if (ms > 1000) System.out.println("SLOW: " + name); 
        });
        // → SLOW: search
        // → SLOW: checkout
    }
}
```

```kotlin
fun main() {
    val durations = mapOf("login" to 420, "search" to 1310, "checkout" to 2875)

    for ((name, ms) in durations) {          // destructuring of the key-value pair
        println("$name -> $ms ms")
    }
    // → login -> 420 ms
    // → search -> 1310 ms
    // → checkout -> 2875 ms
    durations.filterValues { it > 1000 }.keys.forEach { println("SLOW: $it") }
    // → SLOW: search
    // → SLOW: checkout
}
```

Here too the order matters: Kotlin's `mapOf` and Java's `LinkedHashMap` keep insertion order. `HashMap` and `Map.of` do not guarantee it. If your report has to show the tests in the order they ran, choose a `LinkedHashMap` explicitly. If it has to be sorted by name, choose a `TreeMap`.

### 4.5 Counters: how many tests for each status

One of the most frequent operations in test reports: counting occurrences. Each language has an idiomatic form:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> statuses = List.of("PASS", "FAIL", "PASS", "SKIP", "PASS", "FAIL");
        Map<String, Integer> counts = new TreeMap<>();
        for (String s : statuses) {
            counts.merge(s, 1, Integer::sum);     // if present, add 1; otherwise put 1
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

#### ⚔️ Compare Java vs. Kotlin

| Operation | ☕ Java 21 | 🟣 Kotlin 2.0 |
|---|---|---|
| Fixed map | `Map.of("k", "v")` (max. 10 pairs) | `mapOf("k" to "v")` |
| Mutable map | `new HashMap<>()` | `mutableMapOf()` |
| Read | `map.get(k)` | `map[k]` (nullable type) |
| Write | `map.put(k, v)` | `map[k] = v` |
| Default value | `getOrDefault(k, d)` | `getOrDefault`, `getOrElse { }`, `?:` |
| Mandatory key | manual check | `getValue(k)` (clear exception) |
| Iteration | `for (var e : map.entrySet())` | `for ((k, v) in map)` |
| Counter | `merge(k, 1, Integer::sum)` | `groupingBy { }.eachCount()` |
| Default order | `HashMap`: undefined | `mutableMapOf`: insertion |

#### 💡 QualiAdept Analogy: "The hotel reception"

A map is the key board at a hotel reception. Every hook has a unique room number (the key), and the room key hangs on the hook (the value). The receptionist does not search through all the hooks: they go straight to the number you asked for. If someone hangs a new key on an occupied hook, the old one disappears (that is what `put` on an existing key does). And if you ask for room 999, which does not exist, you get either "we don't have it" (`null`), or a spare room (`getOrDefault`), or an immediate alarm (`getValue`). You choose the rule.

![Photo 2 — A hotel key rack](/images/sessions/java-kotlin-for-testing/photos/jk_s2_key_rack.jpg)

*Photo 2 — A hotel key rack: each numbered hook (the key) holds a single room key (the value). Source: Nan Palmero, Wikimedia Commons, licence CC BY 2.0*

#### 🧪 Reflection Exercise

An API response contains the `Set-Cookie` header twice, with different values (a perfectly valid situation in HTTP). What happens if you copy it into a `Map<String, String>`? What type of map would keep both values? Hint: the value of a map can itself be a list, `Map<String, List<String>>`, exactly as the `HttpHeaders` class of the JDK's HTTP client does.

---


---

### ⚡ Hands-On Mini-Lab: Authorization Header Check (`hasBearerAuth`)

<JavaKotlinCompiler
  challenge-id="jvm-s2-q2"
  title="Mini-Lab: Validating Bearer Auth Header"
  description="Check that authHeader is not null, starts with &quot;Bearer &quot;, and has a non-empty token after the prefix (length > 7)."
  :initial-java="quick2Java"
  :initial-kotlin="quick2Kotlin"
  :java-solution="quick2JavaSolution"
  :kotlin-solution="quick2KotlinSolution"
  hint="Check authHeader != null && authHeader.startsWith(&quot;Bearer &quot;) && authHeader.length() > 7 (in Kotlin .length)."
  :test-cases="quick2Tests"
/>

---

## **Chapter 5: Functional operations: Stream API vs. Kotlin collections 🌊**

**🧠 Perspective**

So far we have gone through collections with `for` loops and decided by hand what to keep. That is correct, but verbose. Both languages offer a more expressive style: you describe **what** you want to get ("only the failed tests, only their names"), and the library takes care of **how**. In Python you did this with list comprehensions. In Java, the tools are the **Stream API** (since Java 8) and **lambda** expressions. In Kotlin, the same operations are methods directly on the collections. Both versions use functions received as parameters, which we study in depth in Session 3.

![Photo 3 — The Java platform architects (Mark Reinhold, Stuart Marks, Brian Goetz, Alan Bateman and Maurizio Cimadamore) at Devoxx Belgium 2018](/images/sessions/java-kotlin-for-testing/photos/jk_s2_devoxx.jpg)

*Photo 3 — The Java platform architects (Mark Reinhold, Stuart Marks, Brian Goetz, Alan Bateman and Maurizio Cimadamore) at Devoxx Belgium 2018. Brian Goetz led the specification that brought lambda expressions and the Stream API to Java 8. Source: Stephan Janssen (Stephanjanssen), Wikimedia Commons, licence CC BY-SA 4.0*

### 5.1 The first pipeline: filtering and transforming

Let's take the raw results of a run, in the form `MODULE_STATUS`, and extract the modules that failed:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> rawResults = List.of("AUTH_PASS", "PAYMENT_FAIL", "CART_PASS", "ORDER_FAIL");

        List<String> failedModules = rawResults.stream()          // 1. the source
            .filter(r -> r.endsWith("_FAIL"))                     // 2. keep only FAIL
            .map(r -> r.replace("_FAIL", ""))                     // 3. extract the module
            .toList();                                            // 4. collect the result

        System.out.println("Failed modules: " + failedModules);    // → Failed modules: [PAYMENT, ORDER]
    }
}
```

```kotlin
fun main() {
    val rawResults = listOf("AUTH_PASS", "PAYMENT_FAIL", "CART_PASS", "ORDER_FAIL")

    val failedModules = rawResults
        .filter { it.endsWith("_FAIL") }
        .map { it.removeSuffix("_FAIL") }

    println("Failed modules: $failedModules")                      // → Failed modules: [PAYMENT, ORDER]
}
```

In Kotlin two things disappear: the `.stream()` call at the beginning and the `.toList()` collection at the end. `filter` and `map` are methods directly on the list and return a new list directly. And inside the lambda, the single parameter is implicitly called `it`.

![Fig. 9 — The pipeline of a Stream](/images/sessions/java-kotlin-for-testing/jk_s2_en/fig09_stream_pipeline.png)

*Fig. 9 — The pipeline of a Stream:*
- **The source:** the collection we start from (`rawResults.stream()`).
- **The intermediate operations:** `filter`, `map`, `sorted`, `distinct`; each produces a new stream and does nothing until the end.
- **The terminal operation:** `toList`, `count`, `anyMatch`, `collect`; only this one actually starts the processing.
- **Kotlin:** the same stages, but each operation immediately produces a new list (or, with `asSequence()`, it behaves like a stream).

![Photo 4 — A bottling line](/images/sessions/java-kotlin-for-testing/photos/jk_s2_bottling.jpg)

*Photo 4 — A bottling line: every bottle goes through the same stages, one after another, exactly like the elements of a stream through `filter` and `map`. Source: Olivier Lemoine (Photo-Terroir.fr), Wikimedia Commons, licence CC BY-SA 4.0*

### 5.2 The Java ↔ Kotlin translation dictionary

The most used operations have direct equivalents. The following table is a working sheet worth keeping at hand:

| Purpose | ☕ Java 21 (Stream API) | 🟣 Kotlin 2.0 |
|---|---|---|
| Starting the pipeline | `list.stream()` | not needed |
| Filtering | `.filter(x -> ...)` | `.filter { ... }` |
| Transforming | `.map(x -> ...)` | `.map { ... }` |
| Collecting into a list | `.toList()` (Java 16+) / `.collect(Collectors.toList())` | implicit |
| Counting with a condition | `.filter(...).count()` (returns `long`) | `.count { ... }` (returns `Int`) |
| Is there at least one? | `.anyMatch(...)` | `.any { ... }` |
| Do all match? | `.allMatch(...)` | `.all { ... }` |
| None? | `.noneMatch(...)` | `.none { ... }` |
| The first one that matches | `.filter(...).findFirst()` → `Optional` | `.firstOrNull { ... }` → nullable type |
| No duplicates | `.distinct()` | `.distinct()` |
| Sorting | `.sorted(Comparator...)` | `.sortedBy { ... }`, `.sortedDescending()` |
| The first N | `.limit(n)` | `.take(n)` |
| Sum | `.mapToLong(...).sum()` | `.sumOf { ... }` |
| Grouping | `Collectors.groupingBy(...)` | `.groupBy { ... }` |
| Splitting in two | `Collectors.partitioningBy(...)` | `.partition { ... }` |
| Joining into text | `Collectors.joining(", ")` | `.joinToString(", ")` |

![Fig. 10 — Dictionary of operations: Stream API ↔ Kotlin](/images/sessions/java-kotlin-for-testing/jk_s2_en/fig10_op_mapping.png)

*Fig. 10 — Dictionary of operations: Stream API ↔ Kotlin:*
- **Left column:** the Java pipeline, framed by `stream()` at the beginning and a terminal operation at the end.
- **Right column:** the same operations in Kotlin, called directly on the collection.
- **The connecting lines:** the direct equivalents (`anyMatch` ↔ `any`, `findFirst` ↔ `firstOrNull`, `limit` ↔ `take`).

### 5.3 Quick questions about a run: `count`, `any`, `all`, `none`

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
        System.out.println("Any FAIL? " + anyFailure); // → Any FAIL? true
        System.out.println("All green? " + allGreen);  // → All green? false
        System.out.println("No SKIP? " + noSkips);     // → No SKIP? true
    }
}
```

```kotlin
fun main() {
    val statuses = listOf("PASS", "FAIL", "PASS", "FLAKY", "PASS")

    println("PASS: ${statuses.count { it == "PASS" }}")      // → PASS: 3
    println("Any FAIL? ${statuses.any { it == "FAIL" }}")  // → Any FAIL? true
    println("All green? ${statuses.all { it == "PASS" }}") // → All green? false
    println("No SKIP? ${statuses.none { it == "SKIP" }}")  // → No SKIP? true
}
```

A logical trap, valid in both languages: on an **empty** collection, `allMatch` / `all` returns `true`. Mathematically it is correct ("all the elements of an empty set satisfy any condition"), but in a test report it can be misleading:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> statuses = List.of();          // not a single test ran!
        boolean allGreen = statuses.stream().allMatch(s -> s.equals("PASS"));
        System.out.println("Green build? " + allGreen);                         // → Green build? true
        System.out.println("Green build (correct)? " + (!statuses.isEmpty() && allGreen)); // → Green build (correct)? false
    }
}
```

```kotlin
fun main() {
    val statuses = emptyList<String>()
    println("Green build? ${statuses.all { it == "PASS" }}")                          // → Green build? true
    println("Green build (correct)? ${statuses.isNotEmpty() && statuses.all { it == "PASS" }}") // → Green build (correct)? false
}
```

#### 🕵️ The Tester's Eye: the green build with no tests at all

A pipeline marks the build as green if "all the tests passed". One day, someone accidentally changes the tag filter in the Maven configuration, and the suite no longer finds any test. The list of results is empty, `allMatch` returns `true`, and the build stays green for days without a single test having run. The golden rule for any quality gate: first check that **the number of tests that ran is greater than zero** (or than an expected minimum), and only then that they all passed.

### 5.4 The first element that matches a condition: `Optional` vs. nullable type

When you look for "the first failed test", there might be none. **☕ Java** models this possibility with `Optional<T>`. **🟣 Kotlin** models it directly through the nullable type `T?`:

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

Challenge `jvm-s2-c3` in Chapter 9 builds exactly such a function: the name of the first test with status `FAIL`, or `"NONE"`.

### 5.5 Sorting and "top N": the slowest tests

For operations on objects, let's use a simple model of a test result: a `record` in Java and a `data class` in Kotlin.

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
        System.out.println("Total: " + total + " ms, average: " + avg + " ms"); // → Total: 7795 ms, average: 1559.0 ms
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

    println("Total: ${run.sumOf { it.durationMs }} ms, average: ${run.map { it.durationMs }.average()} ms") // → Total: 7795 ms, average: 1559.0 ms
    println("Slowest: ${run.maxByOrNull { it.durationMs }?.name}") // → Slowest: CheckoutTest
}
```

### 5.6 Grouping: from a list to a report

`groupingBy` (Java) and `groupBy` (Kotlin) turn a list into a map of groups. It is exactly what a test report does when it shows "3 PASS, 1 FAIL, 1 FLAKY":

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
        System.out.println("Passed: " + split.get(true) + " | The rest: " + split.get(false)); // → Passed: [LoginTest, SearchTest, ProfileTest] | The rest: [CheckoutTest, CartTest]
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
    println("Passed: ${passed.map { it.name }} | The rest: ${others.map { it.name }}") // → Passed: [LoginTest, SearchTest, ProfileTest] | The rest: [CheckoutTest, CartTest]
}
```

![Fig. 11 — groupingBy / groupBy: from a list to a report](/images/sessions/java-kotlin-for-testing/jk_s2_en/fig11_groupby.png)

*Fig. 11 — groupingBy / groupBy: from a list to a report:*
- **Left:** the list of results, in the order of the run.
- **Middle:** the grouping function (`status`) sorts each result into the "box" of its status.
- **Right:** the final map, ready to be shown in the report: `PASS → 3`, `FAIL → 1`, `FLAKY → 1`.

![Photo 5 — The mail sorting room of the General Post Office in Wellington, around 1900](/images/sessions/java-kotlin-for-testing/photos/jk_s2_mail_sorting.jpg)

*Photo 5 — The mail sorting room of the General Post Office in Wellington, around 1900: every letter ends up in the "box" of its destination, as with `groupBy`. Source: Archives New Zealand, Wikimedia Commons, licence CC BY-SA 2.0*

Notice the order again: in Java we explicitly asked for a `TreeMap::new`, so that the result is sorted alphabetically and stable. Without it, `groupingBy` creates a `HashMap`, with an undefined order. In Kotlin, `groupBy` and `groupingBy` keep the order in which the keys first appeared.

### 5.7 Multi-level transformations: `flatMap`

Every test has a list of tags. We want all the unique tags in the suite, sorted:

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

`map` turns each element into one value. `flatMap` turns each element into a **list** of values and "flattens" all of them into a single list. It is the operation you need whenever the data is nested: orders with products, pages with rows, tests with tags.

### 5.8 Joining into text for error messages

A good assertion tells you not only that it failed, but also **what** failed. `joining` / `joinToString` build the message in a single line:

```java
import java.util.*;
import java.util.stream.Collectors;

class Main {
    public static void main(String[] args) {
        List<String> missing = List.of("email", "phone", "address");
        String msg = missing.stream().collect(Collectors.joining(", ", "Missing fields: [", "]"));
        System.out.println(msg); // → Missing fields: [email, phone, address]
    }
}
```

```kotlin
fun main() {
    val missing = listOf("email", "phone", "address")
    println(missing.joinToString(", ", prefix = "Missing fields: [", postfix = "]")) // → Missing fields: [email, phone, address]
    println(missing.joinToString(" | ") { it.uppercase() })                             // → EMAIL | PHONE | ADDRESS
}
```

#### ⚔️ Compare Java vs. Kotlin

| Aspect | ☕ Stream API | 🟣 Functions on collections |
|---|---|---|
| Ceremony | `stream()` + terminal operation | none |
| Evaluation | lazy (only at the terminal operation) | eager (every step creates a list); lazy with `asSequence()` |
| Missing result | `Optional<T>` | `T?` + `?:` |
| `count` | returns `long` | returns `Int` |
| Reuse | a stream can be consumed only once | a list can be reused as many times as you like |
| Parallelism | `parallelStream()` | through coroutines / Java streams |
| Readability in tests | good, but verbose | very good, almost natural language |

Our recommendation: in Kotlin, use the functions on collections directly. In Java, the Stream API is the modern standard and is preferable to `for` loops with nested `if`s, but don't force it where a simple loop is clearer.

---


---

### ⚡ Mini-Lab Ch. 5: Functional Pipeline Stream vs. Kotlin (extractSlowNames)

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

## **Chapter 6: Lazy evaluation, `Sequence` and the collectors that surprise you ⏳**

**🧠 Perspective**

Java streams and Kotlin lists look almost the same in code, but **they work differently underneath**. The difference matters when you process a lot of data (thousands of log lines, all the responses of a paginated API), when the operations have side effects (an HTTP call, a write to a log) or when a collector has strict rules about duplicates. In this chapter we see what actually happens, step by step.

### 6.1 Eager or lazy: the real order of the operations

We add a `println` at every stage, to see in what order each version works:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> ids = List.of("T1", "T2", "T3", "T4");
        Optional<String> first = ids.stream()
            .filter(id -> { System.out.println("filter " + id); return !id.equals("T1"); })
            .map(id -> { System.out.println("map " + id); return id.toLowerCase(); })
            .findFirst();
        System.out.println("result: " + first.get());
        // → filter T1
        // → filter T2
        // → map T2
        // → result: t2
    }
}
```

```kotlin
fun main() {
    val ids = listOf("T1", "T2", "T3", "T4")

    println("--- List (eager) ---")
    val eager = ids.filter { println("filter $it"); it != "T1" }
                   .map { println("map $it"); it.lowercase() }
                   .first()
    println("result: $eager")
    // → --- List (eager) ---
    // → filter T1
    // → filter T2
    // → filter T3
    // → filter T4
    // → map T2
    // → map T3
    // → map T4
    // → result: t2

    println("--- Sequence (lazy) ---")
    val lazy = ids.asSequence()
                  .filter { println("filter $it"); it != "T1" }
                  .map { println("map $it"); it.lowercase() }
                  .first()
    println("result: $lazy")
    // → --- Sequence (lazy) ---
    // → filter T1
    // → filter T2
    // → map T2
    // → result: t2
}
```

![Fig. 12 — Eager evaluation vs. lazy evaluation](/images/sessions/java-kotlin-for-testing/jk_s2_en/fig12_eager_lazy.png)

*Fig. 12 — Eager evaluation vs. lazy evaluation:*
- **Top, a Kotlin `List` (eager):** `filter` goes through all 4 elements and creates an intermediate list, then `map` transforms all 3 of them, and `first` takes only the first one.
- **Bottom, a Java `Stream` and a Kotlin `Sequence` (lazy):** each element goes through the whole chain before the next one does; once `findFirst`/`first` gets a result, processing stops.
- **The conclusion:** the lazy version did 3 operations instead of 7.

For 4 elements the difference is negligible. But imagine that `map` makes an HTTP call for each ID (for example, it checks a detail of the order): the eager version would make three calls, the lazy version only one. For small collections and simple operations, Kotlin lists are perfect and easier to debug. For large volumes or expensive operations, use `asSequence()`.

### 6.2 A stream can be consumed only once

A list can be iterated as many times as you like. A Java stream cannot. After the terminal operation, it is "consumed":

```java
import java.util.*;
import java.util.stream.*;

class Main {
    public static void main(String[] args) {
        Stream<String> failed = Stream.of("PAYMENT", "ORDER");
        System.out.println("Failed: " + failed.count()); // → Failed: 2
        try {
            failed.forEach(System.out::println);
        } catch (IllegalStateException e) {
            System.out.println("Second use: " + e.getMessage()); // → Second use: stream has already been operated upon or closed
        }
    }
}
```

The practical rule: do not keep streams in variables or fields. Keep the **collection** and create a new stream every time you need one (`list.stream()`). In Kotlin the problem does not appear with lists. An ordinary `Sequence` can be iterated several times, except for those created from an iterator, which have the same limit as streams.

### 6.3 `toList()` vs. `Collectors.toList()`: mutable or not?

Since Java 16 there is the shortcut `stream.toList()`. It looks the same as the old `collect(Collectors.toList())`, but it does not behave the same:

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
            System.out.println("Stream.toList(): immutable"); // → Stream.toList(): immutable
        }
    }
}
```

`Stream.toList()` returns an unmodifiable list. `Collectors.toList()` returns, in practice, a modifiable `ArrayList`, although the documentation promises nothing about mutability. If an older test utility adds elements to the list it receives, and someone "modernises" the code by replacing `collect(Collectors.toList())` with `toList()`, the tests start failing with `UnsupportedOperationException`. When you definitely need a modifiable list, ask for it explicitly: `Collectors.toCollection(ArrayList::new)`. In Kotlin, the choice is visible in the type: `toList()` gives a `List`, `toMutableList()` gives a `MutableList`.

### 6.4 Building a map from a list: duplicates

You turn the list of users from an API response into an "email → role" map, to check the roles quickly. What happens if the API, because of a bug, returns the same e-mail address twice?

```java
import java.util.*;
import java.util.stream.*;

class Main {
    record User(String email, String role) {}

    public static void main(String[] args) {
        List<User> users = List.of(
            new User("ana@qa.ro", "admin"),
            new User("ion@qa.ro", "viewer"),
            new User("ana@qa.ro", "editor")       // duplicate: a bug in the API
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
    println("Users: ${users.size}, keys: ${roles.size}") // → Users: 3, keys: 2
}
```

Here the two languages have **opposite** philosophies, and for a tester the difference is critical. **☕ Java** throws an exception that names the duplicate key and both values: the bug in the API comes to light immediately. **🟣 Kotlin** silently keeps the **last** value: `ana@qa.ro` becomes `editor`, and the `admin` role disappears without a trace. A test that later checks "does Ana have a valid role?" passes, even though the data is corrupt.

#### 🕵️ The Tester's Eye: check uniqueness before you build the map

When you build a map from data received from the system under test, **do not assume** that the keys are unique. That is actually one of the things you have to check. In Kotlin, add an explicit assertion first: `require(users.map { it.email }.toSet().size == users.size) { "Duplicate e-mail addresses in the response" }`, or use `groupBy`, which keeps all the values for each key. In Java, `toMap` without a merge function is in fact a free uniqueness assertion. Do not "fix" it by adding `(a, b) -> b` without asking yourself why the duplicate appeared.

#### 🧪 Reflection Exercise

Rewrite the Kotlin example so that it prints the list of duplicate e-mail addresses (`[ana@qa.ro]`) instead of building the map. Which functions do you use? Compare your solution with the one in section 3.2, which detected duplicate IDs.

---


---

### ⚡ Mini-Lab Ch. 6: Short-Circuit Search (firstMatchingTag)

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

## **Chapter 7: Classic collection traps in test code 🪤**

**🧠 Perspective**

Collections are so common that mistakes with them easily get through code review. This chapter gathers the traps you meet most often in Java and Kotlin test suites. Each of them has produced, in real projects, flaky tests or, worse, tests that pass even when the application is wrong.

### 7.1 Removing while iterating: `ConcurrentModificationException`

You want to remove the tests marked `SKIP` from a list while you iterate over it:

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
            System.out.println("Error: " + e.getClass().getSimpleName()); // → Error: ConcurrentModificationException
        }

        List<String> fixed = new ArrayList<>(List.of("LoginTest", "SKIP_SearchTest", "CartTest", "SKIP_ProfileTest"));
        fixed.removeIf(t -> t.startsWith("SKIP_"));          // the correct solution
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
        println("Error: ${e::class.simpleName}")             // → Error: ConcurrentModificationException
    }

    val all = listOf("LoginTest", "SKIP_SearchTest", "CartTest", "SKIP_ProfileTest")
    println("filterNot: ${all.filterNot { it.startsWith("SKIP_") }}") // → filterNot: [LoginTest, CartTest]
}
```

![Fig. 13 — ConcurrentModificationException: removing while iterating](/images/sessions/java-kotlin-for-testing/jk_s2_en/fig13_cme.png)

*Fig. 13 — ConcurrentModificationException: removing while iterating:*
- **Step 1:** the iterator goes through the list and remembers how many modifications it "knows" have been made (`modCount`).
- **Step 2:** a `remove` directly on the list changes the structure of the list without the iterator knowing.
- **Step 3:** at the next step, the iterator notices the difference and stops everything with `ConcurrentModificationException`, so that it does not skip elements or read the wrong positions.
- **The solutions:** `removeIf` (Java), `filterNot`/`removeAll { }` (Kotlin) or a new list.

The name of the exception is misleading: you do not need multiple threads to get it. It is enough to modify a collection while you iterate over it with a for-each. The cleanest version in tests: do not modify the original list, **create a new**, filtered one.

### 7.2 `Arrays.asList`: the "half-modifiable" list

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        String[] browsers = {"chrome", "firefox"};
        List<String> list = Arrays.asList(browsers);

        list.set(0, "chromium");                    // allowed: it also changes the array!
        System.out.println(Arrays.toString(browsers)); // → [chromium, firefox]
        try {
            list.add("webkit");
        } catch (UnsupportedOperationException e) {
            System.out.println("add() is not allowed on Arrays.asList"); // → add() is not allowed on Arrays.asList
        }
    }
}
```

`Arrays.asList` creates a **fixed-size** list that is a "window" over the array: you can replace elements (and the change also reaches the array), but you cannot add or remove. It is a hybrid that often causes confusion. If you want a fixed list, use `List.of`. If you want a modifiable one, `new ArrayList<>(Arrays.asList(...))`. In Kotlin, `arrayOf(...).toList()` makes an independent copy, while `asList()` creates the same window as in Java.

### 7.3 Equality of collections: contents, not type

Good news, valid in both languages: two lists are equal (`equals` / `==`) if they have **the same elements, in the same order**, regardless of the concrete class. Two sets are equal if they have the same elements, regardless of order. But a list is **never** equal to a set:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> expected = List.of("admin", "editor");
        List<String> actual = new ArrayList<>(List.of("admin", "editor"));
        List<String> reversed = List.of("editor", "admin");

        System.out.println("List.of vs ArrayList: " + expected.equals(actual));    // → List.of vs ArrayList: true
        System.out.println("different order:      " + expected.equals(reversed));  // → different order:      false
        System.out.println("as sets:              " + Set.copyOf(expected).equals(Set.copyOf(reversed))); // → as sets:              true
        System.out.println("list vs set:          " + expected.equals(Set.copyOf(expected))); // → list vs set:          false
    }
}
```

```kotlin
fun main() {
    val expected = listOf("admin", "editor")
    val actual = mutableListOf("admin", "editor")
    val reversed = listOf("editor", "admin")

    println("listOf vs mutableListOf: ${expected == actual}")                 // → listOf vs mutableListOf: true
    println("different order:         ${expected == reversed}")               // → different order:         false
    println("as sets:                 ${expected.toSet() == reversed.toSet()}") // → as sets:                 true
    println("sorted:                  ${expected.sorted() == reversed.sorted()}") // → sorted:                  true
}
```

The last Kotlin version (`sorted() == sorted()`) is useful when you want to ignore order but **keep** duplicates in the comparison: `[a, a, b]` and `[a, b, b]` are equal as sets, but different as sorted lists.

### 7.4 "Boxed" numbers in collections and the `==` operator

In Session 1 (Chapter 6) we saw that Java's `==` compares **references** to objects. Java collections cannot contain primitive types, so a `List<Integer>` contains `Integer` objects. The trap appears when you compare two elements taken out of lists:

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

In Java, `Integer` keeps a cache of the objects for the values from −128 to 127. The values 200 and 1000 are outside this range, so each `List.of(...)` call created **its own** `Integer` objects, and `==` compares two different objects: the result is `false` even though the numbers are equal. For values up to 127, the same code would print `true`, which makes the bug even more treacherous: the test passes with the small numbers of the examples and fails only with real data (product codes, IDs, amounts). The rule stays simple: in Java, compare objects with `equals` (or, in tests, with `assertEquals`). In Kotlin, `==` automatically calls `equals`, so the trap does not exist.

### 7.5 State shared between tests

The last trap is not about the language, but about the architecture of the suite: a **static** mutable collection used by several tests.

```java
import java.util.*;

class Main {
    static final List<String> CART = new ArrayList<>();    // shared by the "tests"

    static void testAddBook() {
        CART.add("Book");
        System.out.println("testAddBook:  cart=" + CART + " -> " + (CART.size() == 1 ? "PASS" : "FAIL"));
    }
    static void testAddMug() {
        CART.add("Mug");
        System.out.println("testAddMug:   cart=" + CART + " -> " + (CART.size() == 1 ? "PASS" : "FAIL"));
    }

    public static void main(String[] args) {
        testAddBook();
        testAddMug();
        // → testAddBook:  cart=[Book] -> PASS
        // → testAddMug:   cart=[Book, Mug] -> FAIL
    }
}
```

```kotlin
object TestState { val cart = mutableListOf<String>() }

fun testAddBook() {
    TestState.cart += "Book"
    println("testAddBook:  cart=${TestState.cart} -> ${if (TestState.cart.size == 1) "PASS" else "FAIL"}")
}
fun testAddMug() {
    TestState.cart += "Mug"
    println("testAddMug:   cart=${TestState.cart} -> ${if (TestState.cart.size == 1) "PASS" else "FAIL"}")
}

fun main() {
    testAddMug()       // a different run order
    testAddBook()
    // → testAddMug:   cart=[Mug] -> PASS
    // → testAddBook:  cart=[Mug, Book] -> FAIL
}
```

Each test is correct **on its own**. Together, the second one fails, and **which** of them fails depends on the run order. JUnit 5 does not guarantee any particular order of the test methods, so exactly this kind of code produces "random" failures that disappear when you run the test on its own. The solution, which we apply systematically from Session 5 onwards: each test creates its own collections (`@BeforeEach` in JUnit 5, `beforeTest` in Kotest).

#### ⚔️ Compare Java vs. Kotlin

| Trap | ☕ Java 21 | 🟣 Kotlin 2.0 |
|---|---|---|
| Modification while iterating | `ConcurrentModificationException` | the same exception (the same classes at runtime) |
| Idiomatic solution | `removeIf`, a new stream | `filterNot`, `removeAll { }` |
| "Hybrid" lists | `Arrays.asList` (fixed size) | `asList()` the same; `toList()` copies |
| Comparing elements | `==` on `Integer` is dangerous | `==` is always value equality |
| Duplicates in `toMap` | clear exception | the last value wins, silently |
| Shared state | `static` fields | `object`, top-level variables |

#### 💡 QualiAdept Analogy: "The whiteboard in the meeting room"

A shared static collection is like the whiteboard in a meeting room used by every team. The first team writes its plan. The second one comes in, does not wipe the board and adds its own notes. The third one reads the board and makes decisions based on a mix of information from three different meetings. The solution is not "let's be careful", but for every team to get a clean board at the start of the meeting. That is exactly what `@BeforeEach` does.

---


---

### ⚡ Mini-Lab Ch. 7: Non-Mutating Cleanup (removeEmptyEntries)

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

## **Chapter 8: Collections in real test data 🧾**

**🧠 Perspective**

We have looked at each collection separately. In real tests they appear **together**: an HTML table becomes a list of maps, a JSON response becomes a list of objects, and an assertion compares what you received with what you expected, field by field. In this chapter we combine everything we have learned in three scenarios that you will meet in Sessions 6 and 7, with RestAssured and Playwright/Selenium.

### 8.1 An HTML table as a list of maps

A UI test reads a table of users. Every row becomes a "column → value" map, and the table becomes a list of rows. We simulate the extracted data as text, to focus on the collections:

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
        System.out.println("Active: " + activeNames);                                 // → Active: [Ana Pop, Maria Dobre]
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
    println("Active: ${table.filter { it["status"] == "active" }.map { it["name"] }}") // → Active: [Ana Pop, Maria Dobre]
}
```

Notice Kotlin's `zip` function: it takes two lists and "closes them like a zipper" into a list of pairs (`name` with `Ana Pop`, `role` with `admin`...), which `toMap()` turns directly into a map. In Java, the same result needs an `IntStream` over the indexes. And a reminder from Session 1: Java's `split` takes a regular expression, so the vertical bar must be written `"\\|"`. In Kotlin, `split("|")` takes plain text.

### 8.2 Checking that a table is sorted

A classic UI testing scenario: the user clicks the header of the "Duration" column, and the table must be sorted in descending order. How do you check it? You compare the displayed list with **the same list, sorted by you**:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<Integer> displayed = List.of(2875, 2210, 980, 1310, 420);   // what we see on the page

        List<Integer> expected = new ArrayList<>(displayed);
        expected.sort(Comparator.reverseOrder());

        System.out.println("Correctly sorted? " + displayed.equals(expected)); // → Correctly sorted? false
        for (int i = 0; i < displayed.size() - 1; i++) {
            if (displayed.get(i) < displayed.get(i + 1)) {
                System.out.println("First inversion at position " + i + ": " + displayed.get(i) + " < " + displayed.get(i + 1)); // → First inversion at position 2: 980 < 1310
                break;
            }
        }
    }
}
```

```kotlin
fun main() {
    val displayed = listOf(2875, 2210, 980, 1310, 420)

    println("Correctly sorted? ${displayed == displayed.sortedDescending()}") // → Correctly sorted? false
    val firstBreak = displayed.zipWithNext().indexOfFirst { (a, b) -> a < b }
    println("First inversion at position $firstBreak: ${displayed.zipWithNext()[firstBreak]}") // → First inversion at position 2: (980, 1310)
}
```

A good test does not stop at "it is not sorted". It says **where** the sorting breaks: here, between 980 and 1310. Kotlin's `zipWithNext()` produces the pairs of neighbours, exactly what such a check needs.

### 8.3 The "expected vs. actual" comparison, field by field

When you check a JSON object returned by an API, a plain "they are not equal" does not help with debugging. We build a report of the differences between two maps:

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
                System.out.println(key + ": expected=" + e + ", actual=" + a);
            }
        }
        // → coupon: expected=null, actual=QA10
        // → currency: expected=RON, actual=null
        // → status: expected=PAID, actual=PENDING
    }
}
```

```kotlin
fun main() {
    val expected = mapOf("id" to 42, "status" to "PAID", "currency" to "RON", "total" to 199.99)
    val actual = mapOf("id" to 42, "status" to "PENDING", "total" to 199.99, "coupon" to "QA10")

    val diffs = (expected.keys + actual.keys).sorted()
        .filter { expected[it] != actual[it] }
        .map { "$it: expected=${expected[it]}, actual=${actual[it]}" }
    diffs.forEach(::println)
    // → coupon: expected=null, actual=QA10
    // → currency: expected=RON, actual=null
    // → status: expected=PAID, actual=PENDING
}
```

The report says exactly three things: one field has the wrong value (`status`), one is missing (`currency`) and one is extra (`coupon`). Exactly this kind of message is what modern assertion libraries (AssertJ, Kotest) produce, and we use them from Session 5. Now you know what they do underneath.

### 8.4 Parameterized test data: a list of cases

In Session 5 we will write parameterized tests with `@ParameterizedTest` (JUnit 5) and `withData` (Kotest). The basic idea is a list of test cases, each with an input and an expected result. Here is a minimal version, with no framework, for a password validation rule:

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
        System.out.println(cases.size() + " cases, " + failures + " failures"); // → 4 cases, 0 failures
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
    println("${cases.size} cases, ${failures.size} failures") // → 4 cases, 0 failures
}
```

The four cases were not picked at random: they are **boundary values** and **equivalence classes** from QA Manual. A text that is too short, one of exactly 8 characters with no digit, one of 8 characters with a digit, and one of 7 characters made only of digits. The list of cases is, in fact, your test design table turned into code.

![Fig. 14 — Which collection do I choose? A decision tree](/images/sessions/java-kotlin-for-testing/jk_s2_en/fig14_choose_collection.png)

*Fig. 14 — Which collection do I choose? A decision tree:*
- **Are you looking up by a key?** → map: `LinkedHashMap` / `mutableMapOf` if order matters, `TreeMap` if it must be sorted, `HashMap` otherwise.
- **Does only presence matter, with no duplicates?** → set: `LinkedHashSet` / `setOf`, `TreeSet` / `toSortedSet`, `HashSet`.
- **Does order matter, or do you need duplicates?** → list: `List.of` / `listOf` for fixed data, `ArrayList` / `mutableListOf` for collected data.
- **At the end, the same question:** does it need to change? If not, choose the immutable or read-only version.

---


---

### ⚡ Mini-Lab Ch. 8: Report Status Counter (countByStatus)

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

## **Chapter 9: Practical lab: collection challenges in Java and Kotlin 💻**

**🧠 Perspective**

You have all the pieces: lists, sets, maps and the functional operations that connect them. Now you use them in five challenges taken from the everyday work of a test automation engineer: filtering problematic tests, cleaning up tags, finding the first failure, comparing the plan with what actually ran, and calculating the pass rate. All five are also on the LMS, with the same IDs (`jvm-s2-c1` … `jvm-s2-c5`), the same code and the same tests. The first two already existed on the session page, the other three are new. Each one has starter code in **both languages** and verification tests included, and the reference solutions are in the Appendix.

**How to work:**
1. Copy the starter code (from the document, from the HTML "Copy code" page or from the source-code archive) into the in-browser compiler on the LMS, into IntelliJ IDEA or into any online compiler for Java 21 or Kotlin 2.0.
2. Run it as it is: you will see `FAIL` lines. That is normal, the tests are waiting for you.
3. Complete the function marked with `TODO` until all the lines become `PASS`.
4. Solve the challenge in both languages and compare: what was shorter? What was clearer?

#### 🕵️ The Tester's Eye: we tested the challenges too

Before they went into this course material, the code of the first two LMS challenges was run on a real JDK 21. The result: the Java version on the page used `List` without `import java.util.List;`, so it **did not compile** outside the in-browser simulator (`cannot find symbol: class List`). On top of that, the reference solution of challenge 2 used the method reference `String::toUpperCase`, which is perfectly valid in Java but which the LMS simulator did not understand, and `toUpperCase()` in Kotlin, a function deprecated since Kotlin 1.5. The versions below are the corrected ones, which run identically on the real JVM and on the LMS, with the same IDs and the same tests. This is exactly a tester's job: even learning material goes through verification.

### Challenge 1: Filtering Flaky and Failing Tests

<JavaKotlinCompiler
  challenge-id="jvm-s2-c1"
  title="Challenge 1: Filtering Flaky and Failing Tests"
  description="Implement getProblematicTests(testResults) taking a list of test run strings and returning only elements that contain 'FAIL' or 'FLAKY'. Solve in Java or Kotlin and verify your solution against the test runner!"
  :initial-java="challenge1Java"
  :initial-kotlin="challenge1Kotlin"
  :java-solution="challenge1JavaSolution"
  :kotlin-solution="challenge1KotlinSolution"
  hint="In Java use 'testResults.stream().filter(t -> t.contains(\'FAIL\') || t.contains(\'FLAKY\')).toList()'. In Kotlin use 'testResults.filter { it.contains(\'FAIL\') || it.contains(\'FLAKY\') }'!"
  :test-cases="challenge1Tests"
/>

---

### Challenge 2: QA Tag Deduplication and Normalization

<JavaKotlinCompiler
  challenge-id="jvm-s2-c2"
  title="Challenge 2: QA Tag Deduplication and Normalization"
  description="Implement getUniqueUpperTags(rawTags) taking a list of tags (e.g. ['smoke', 'regression', 'smoke']), converting each to uppercase, and removing all duplicates!"
  :initial-java="challenge2Java"
  :initial-kotlin="challenge2Kotlin"
  :java-solution="challenge2JavaSolution"
  :kotlin-solution="challenge2KotlinSolution"
  hint="In Java you can use stream().map(t -> t.toUpperCase()).distinct().toList(). In Kotlin simply write 'rawTags.map { it.uppercase() }.distinct()' (toUpperCase() has been deprecated since Kotlin 1.5)!"
  :test-cases="challenge2Tests"
/>

---

### Challenge 3: The First Failed Test in the Report

**Scenario:** When the regression suite fails, the first failure is usually the cause of the others (a broken login blocks everything after it). You want the team channel's bot to show that first failure straight away.

**Difficulty:** easy · **Concepts:** Stream API: filter + findFirst + orElse · for loop with early return · default values  
**Course material:** Session 2 – Functional operations: Stream API vs. Kotlin collection functions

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

### Challenge 4: Which Planned Tests Never Ran?

**Scenario:** The regression plan in Zephyr has 40 cases, but the pipeline's execution report has only 37. Before the release is signed off you must know exactly which cases were skipped.

**Difficulty:** medium · **Concepts:** filter + contains across two lists · set difference · lambda with a named parameter (Kotlin)  
**Course material:** Session 2 – Sets and filtering operations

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

### Challenge 5: The Run's Pass Rate (the Integer-Division Trap)

**Scenario:** The quality dashboard showed a 0% pass rate for a run with 2 of 3 tests passing. The cause: a division between two ints. You write the correct function that feeds the badge in the README.

**Difficulty:** medium · **Concepts:** aggregation with a loop · integer vs. floating-point division · Math.round · the empty-list case  
**Course material:** Session 2 – Collections in test reports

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

## **Chapter 10: Recap, cheat sheet and the practical mission 🎯**

**🧠 Perspective**

You have learned to choose the right collection for each testing question and to process it in a declarative style, in both languages. From now on, almost all the test code you write will use these operations: in Session 3 we combine them with functions and exceptions, in Session 4 with model classes, and from Session 5 we use them in JUnit 5 and Kotest assertions.

### 10.1 Cheat sheet: collections in Java 21 vs. Kotlin 2.0

| Concept | ☕ Java 21 LTS | 🟣 Kotlin 2.0 | Advantage in testing |
|---|---|---|---|
| Fixed list | `List.of(a, b)` | `listOf(a, b)` | Kotlin: `add` does not compile |
| Mutable list | `new ArrayList<>()` | `mutableListOf()` | Equivalent |
| Safe copy | `List.copyOf(list)` | `list.toList()` | Test data stays unchanged |
| Access | `list.get(i)`, `getFirst()` | `list[i]`, `first()`, `getOrNull(i)` | Kotlin: safe access without an exception |
| Set | `Set.of`, `HashSet`, `LinkedHashSet`, `TreeSet` | `setOf`, `mutableSetOf`, `toSortedSet()` | `setOf` keeps order |
| Set operations | `retainAll`, `removeAll`, `addAll` (modify) | `intersect`, `subtract`, `union` (new set) | Kotlin: no side effects |
| Map | `Map.of`, `HashMap`, `LinkedHashMap`, `TreeMap` | `mapOf("k" to v)`, `mutableMapOf()` | Kotlin: `[]` and `to` |
| Missing value | `getOrDefault`, `Objects.requireNonNullElse` | `?:`, `getOrElse`, `getValue` | `getValue`: a clear failure in tests |
| Counter | `merge(k, 1, Integer::sum)` | `groupingBy { }.eachCount()` | Reports in one line |
| Filtering / transforming | `stream().filter().map().toList()` | `filter { }.map { }` | Kotlin: no ceremony |
| Questions | `anyMatch`, `allMatch`, `noneMatch`, `count` | `any`, `all`, `none`, `count { }` | Watch out for the empty collection |
| First element | `findFirst()` → `Optional` | `firstOrNull { }` → `T?` | Kotlin: integrated with `?:` |
| Grouping | `Collectors.groupingBy`, `partitioningBy` | `groupBy`, `partition` | Order: `TreeMap::new` in Java |
| Map from a list | `Collectors.toMap` (exception on duplicate) | `associate`, `associateBy` (the last one wins) | Java detects duplicates |
| Lazy evaluation | the default in `Stream` | `asSequence()` | For large volumes |
| Safe removal | `removeIf` | `filterNot`, `removeAll { }` | No `ConcurrentModificationException` |

### 10.2 The practical mission: the report of a run

1. **Open the project from this session's archive** (`QA_JK_Session_2_Source_Code.zip`): a Maven project with two modules, `java-tests` and `kotlin-tests`. Run `mvn test` from the main folder. The included JUnit 5 tests check the reference solutions of the five challenges, in both languages.
2. **Solve the challenges yourself** in the files under `challenges/`, then compare with the solutions in `solutions/`.
3. **Build a run report**, in both languages, starting from a list of results `TestResult(name, status, durationMs, tags)` with at least 10 elements. The report must show: the number of tests for each status (sorted alphabetically), the pass rate as a percentage, the 3 slowest tests, all the unique tags, and the list of failed tests, joined into a single message.
4. **Add a quality gate**: the function `isReleaseReady(results)` returns `true` only if at least 5 tests ran, no test has the status `FAIL` and the pass rate is at least 95%. Write three test cases for it, including the empty list.
5. **Extra challenge:** write the function `findDuplicateIds(ids)`, which returns the IDs that appear more than once, sorted in ascending order. For `[3, 1, 3, 2, 1, 3]` it must return `[1, 3]`.
6. **Write down in your course journal** two situations from your project where you used a list even though the right question was a set or a map question.

> 💡 Did you know? Java's Collections Framework appeared in Java 1.2, in December 1998, and its main architect was Joshua Bloch, the author of *Effective Java*, whom you met in the Bonus Chapter of Session 1. The `List`, `Set` and `Map` interfaces you used today have essentially had the same shape for more than 25 years.

---

## **Bonus Chapter: Three stories about collections 📜**

**🧠 Perspective**

Collections look like the quietest classes in any language: you put elements in, you take them out, you iterate over them. The stories below show that precisely the "quiet" things end up everywhere and can have enormous effects: a collections library that opened attack doors in servers all over the world, an iteration order that nobody had ever promised, and a sorting rule that a new JDK suddenly started to check.

### B.1 Apache Commons Collections and the "deserialization apocalypse" (2015)

**Apache Commons Collections** is an open-source library that extends Java's standard collections. It was so useful that it sat on the classpath of countless enterprise applications. On 6 November 2015, **Stephen Breen**, of the company FoxGlove Security, published an article that set the industry on fire: it showed how servers such as **Oracle WebLogic, IBM WebSphere, JBoss, Jenkins and OpenNMS** could be taken over remotely by sending them a single, specially crafted serialized Java object. The technique had been presented earlier that year by the researchers Chris Frohoff and Gabriel Lawrence, but it was the concrete demonstrations on real products that turned it into an emergency. Among other identifiers, the vulnerability received **CVE-2015-7501**.

The mechanism in brief: Java **deserialization** (`ObjectInputStream.readObject`) rebuilds an object from bytes and, during the rebuild, automatically calls methods of the classes involved. Some classes in Commons Collections (for example `InvokerTransformer`) could be chained so that rebuilding a "harmless" map ended up running a command on the server. The application did not even have to use these classes; it was enough for the library to be on the classpath and for the server to accept serialized objects from the network.

The lesson for testing: every point where the system **receives structured data** (serialized objects, XML, JSON, YAML) is an attack surface. Since Java 9 there has been a standard defence mechanism, deserialization filters (`ObjectInputFilter`), which allow only the classes on an allow list. The following example is completely harmless: it serializes a list and an object of our own, then reads them back through a filter that accepts only the classes from `java.util` and `java.lang`:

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
            return "accepted: " + in.readObject();
        } catch (InvalidClassException e) {
            return "rejected: " + e.getMessage();
        } catch (Exception e) {
            return "error: " + e;
        }
    }

    public static void main(String[] args) throws IOException {
        System.out.println(readWithFilter(serialize(new ArrayList<>(List.of("TC-1", "TC-2"))))); // → accepted: [TC-1, TC-2]
        System.out.println(readWithFilter(serialize(new Payload())));                           // → rejected: filter status: REJECTED
    }
}
```

The Kotlin version uses the same API, but asks the filter **directly**, for each class, what it would decide. On the Kotlin Playground server you cannot install a filter on a stream (the server's security manager blocks the operation), and this form is the best fit for a unit test of the filter configuration anyway:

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

#### 🕵️ The Tester's Eye: ask "what do we receive from the network?"

In a security test plan, one simple question opens many doors: **which data formats does the system accept from outside?** If the answer includes serialized Java objects (for example through RMI, JMX or old cookies), ask to see the list of libraries and the configuration of the deserialization filters. Dependency analysis tools (OWASP Dependency-Check, Snyk, Dependabot) automatically flag vulnerable versions of the Commons Collections library. Running them in the pipeline is a test, even if it does not look like one.

### B.2 The order nobody had promised: HashMap, Java 8 and flaky tests

The documentation of the `HashMap` class has said explicitly, since the very first version, that it guarantees no order of the elements and not even that the order will stay the same over time. Despite this, thousands of tests in open-source projects compared, for years, the `toString()` result of a `HashMap` or a `HashSet` with a fixed text. They passed, because the JDK implementation in fact always produced the same order.

When **Java 8** (2014) changed the internal implementation of `HashMap`, including the way the keys are spread across the drawers, the iteration order changed for many data sets. Projects moving to the new JDK suddenly discovered tests that failed, even though nobody had changed the code. The problem was so widespread that researchers at the University of Illinois (Alex Gyori, Ben Lambeth, August Shi, Owolabi Legunsen and Darko Marinov) built a dedicated tool, **NonDex**, presented in 2016 at the FSE conference. NonDex runs the tests with a variant of the JDK that **deliberately shuffles** non-deterministic behaviours (the order in `HashMap`/`HashSet`, the order of `getDeclaredFields()` and so on). A later study by the same research community ran NonDex on 200 open-source Java projects and found 275 tests that failed because of such wrong assumptions, most of them related to iterating over a `HashMap` or a `HashSet`.

We can reproduce the phenomenon without changing the JDK: it is enough to change the **initial capacity** of the set. The same elements, two orders:

```java
import java.util.*;

class Main {
    public static void main(String[] args) {
        List<String> tags = List.of("smoke", "api", "regression", "ui", "checkout", "payment");
        Set<String> small = new HashSet<>(16);
        Set<String> large = new HashSet<>(256);
        small.addAll(tags);
        large.addAll(tags);

        System.out.println("capacity 16:     " + small);                  // → capacity 16:     [ui, regression, smoke, payment, api, checkout]
        System.out.println("capacity 256:    " + large);                  // → capacity 256:    [payment, api, ui, checkout, smoke, regression]
        System.out.println("toString equal?  " + small.toString().equals(large.toString())); // → toString equal?  false
        System.out.println("sets equal?      " + small.equals(large));    // → sets equal?      true
    }
}
```

```kotlin
fun main() {
    val tags = listOf("smoke", "api", "regression", "ui", "checkout", "payment")
    val small = HashSet<String>(16).apply { addAll(tags) }
    val large = HashSet<String>(256).apply { addAll(tags) }

    println("capacity 16:     $small")                              // → capacity 16:     [ui, regression, smoke, payment, api, checkout]
    println("capacity 256:    $large")                              // → capacity 256:    [payment, api, ui, checkout, smoke, regression]
    println("toString equal?  ${small.toString() == large.toString()}") // → toString equal?  false
    println("sets equal?      ${small == large}")                   // → sets equal?      true
}
```

This is exactly what happened in the move to Java 8: the elements were the same, the sets were equal, but the printed text was different. The tests that compared text failed; the ones that compared sets passed.

### B.3 Java 7 and the sort that started checking the rules (2011)

In **Java 7** (July 2011), the `Arrays.sort` and `Collections.sort` methods for objects got a new algorithm, **TimSort**, originally created by Tim Peters for the Python language in 2002. It was faster, but it had one important difference: it could **detect** comparators that break the mathematical rules of comparison and, in that case, it threw an exception with a message that became famous: `IllegalArgumentException: Comparison method violates its general contract!`. The old algorithm silently ignored such comparators and simply produced a wrong order.

The Java 7 compatibility notes documented the change and offered a temporary back door, the system property `java.util.Arrays.useLegacyMergeSort=true`, which brought back the old algorithm. In the following years, forums filled up with questions from teams whose applications, reports or tests worked perfectly on Java 6 and crashed at random on Java 7, only for certain data sets.

![Fig. 15 — The contract of a Comparator: three rules](/images/sessions/java-kotlin-for-testing/jk_s2_en/fig15_comparator_contract.png)

*Fig. 15 — The contract of a Comparator: three rules:*
- **Antisymmetry:** if `a` comes before `b`, then `b` comes after `a` (the signs of `compare(a, b)` and `compare(b, a)` are opposite).
- **Transitivity:** if `a > b` and `b > c`, then `a > c`; the order cannot go "round in circles".
- **Consistency on equality:** if `compare(a, b) == 0`, then `a` and `b` compare the same way with any other element.
- **Bottom:** a comparator that never returns 0 breaks the first rule for equal elements.

A tester can check these rules directly, like any other requirement. The code below checks antisymmetry for a wrong comparator and for a correct one, then tries to sort, with each of them, a list with many equal values (durations rounded to the second):

```java
import java.util.*;

class Main {
    static int sgn(int x) { return Integer.signum(x); }

    static String checkAntisymmetry(Comparator<Integer> c, List<Integer> values) {
        for (int a : values)
            for (int b : values)
                if (sgn(c.compare(a, b)) != -sgn(c.compare(b, a)))
                    return "violated for (" + a + ", " + b + ")";
        return "respected";
    }

    static String trySort(Comparator<Integer> c) {
        Random random = new Random(42);
        List<Integer> durations = new ArrayList<>();
        for (int i = 0; i < 2000; i++) durations.add(random.nextInt(5));
        try {
            durations.sort(c);
            return "sort succeeded";
        } catch (IllegalArgumentException e) {
            return "IllegalArgumentException: " + e.getMessage();
        }
    }

    public static void main(String[] args) {
        Comparator<Integer> bad = (a, b) -> a < b ? -1 : 1;     // never returns 0
        Comparator<Integer> good = Integer::compare;

        System.out.println("bad:  " + checkAntisymmetry(bad, List.of(1, 2, 2))); // → bad:  violated for (1, 1)
        System.out.println("good: " + checkAntisymmetry(good, List.of(1, 2, 2))); // → good: respected
        System.out.println("bad:  " + trySort(bad));   // → bad:  IllegalArgumentException: Comparison method violates its general contract!
        System.out.println("good: " + trySort(good));  // → good: sort succeeded
    }
}
```

```kotlin
import kotlin.random.Random
import kotlin.math.sign

fun checkAntisymmetry(c: Comparator<Int>, values: List<Int>): String {
    for (a in values) for (b in values)
        if (c.compare(a, b).sign != -c.compare(b, a).sign) return "violated for ($a, $b)"
    return "respected"
}

fun main() {
    val bad = Comparator<Int> { a, b -> if (a < b) -1 else 1 }
    val good = Comparator<Int> { a, b -> a.compareTo(b) }
    println("bad:  ${checkAntisymmetry(bad, listOf(1, 2, 2))}")  // → bad:  violated for (1, 1)
    println("good: ${checkAntisymmetry(good, listOf(1, 2, 2))}") // → good: respected
    println("sorted correctly: ${listOf(3, 1, 2, 2).sortedWith(good)}") // → sorted correctly: [1, 2, 2, 3]
    println("sorted with sortedBy: ${listOf(3, 1, 2, 2).sortedBy { it }}") // → sorted with sortedBy: [1, 2, 2, 3]
}
```

The real run on JDK 21 reproduced exactly the 2011 problem: the wrong comparator fails the antisymmetry test even for the pair `(1, 1)` (an element compared with itself should give 0), and sorting 2,000 durations with many equal values throws `IllegalArgumentException: Comparison method violates its general contract!`. Notice that the exception does not appear for every list: on small lists, or lists without equal values, the same comparator "works". That is exactly why the bug slipped past tests with little data for years and came to light in production, on real data.

The correct version is never written "by hand" with `<` and `>`: in Java you use `Integer::compare`, `Comparator.comparing(...)`, `comparingLong(...)`; in Kotlin, `compareBy { }`, `sortedBy { }` or `compareTo`. All of them respect the three rules automatically.

#### 🧪 Reflection Exercise

The three stories have something in common: in each of them the real behaviour of the system changed (a new library on the classpath, a new JDK), and code that "worked" turned out to rely on something undocumented or unsafe. Think about the test suite you work on: what would happen if tomorrow it ran on a new JDK, on another operating system or in parallel? Which tests would fail first? Write them down: it is an excellent list of things to check proactively, for example with NonDex.

---

## **Appendix: Challenge solutions**

Each solution below was run on the JVM: Java 21 and Kotlin 2.0.21. The output shown is the real one. Try on your own first, then compare.

### A.1 Challenge 1: Filtering Flaky and Failing Tests

```java
// Challenge 1 – solution (Java)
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
        String details = ok ? "" : " | expected: " + expected + ", got: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("Filters FAIL and FLAKY from mixed test results", getProblematicTests(List.of("LOGIN_PASS", "PAYMENT_FAIL", "CART_FLAKY", "PROFILE_PASS")), List.of("PAYMENT_FAIL", "CART_FLAKY"));
        // → PASS Filters FAIL and FLAKY from mixed test results
        check("Returns empty list when all tests are PASS", getProblematicTests(List.of("T1_PASS", "T2_PASS", "T3_PASS")), List.of());
        // → PASS Returns empty list when all tests are PASS
        check("Preserves all items when all tests are failures", getProblematicTests(List.of("AUTH_FAIL", "DB_FAIL")), List.of("AUTH_FAIL", "DB_FAIL"));
        // → PASS Preserves all items when all tests are failures
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 3/3 tests passed
    }
}
```

```kotlin
// Challenge 1 – solution (Kotlin)
fun getProblematicTests(testResults: List<String>): List<String> {
    return testResults.filter { it.contains("FAIL") || it.contains("FLAKY") }
}

var passed = 0
var total = 0
fun check(name: String, actual: Any?, expected: Any?) {
    total++
    val ok = actual == expected
    if (ok) passed++
    val details = if (ok) "" else " | expected: $expected, got: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("Filters FAIL and FLAKY from mixed test results", getProblematicTests(listOf("LOGIN_PASS", "PAYMENT_FAIL", "CART_FLAKY", "PROFILE_PASS")), listOf("PAYMENT_FAIL", "CART_FLAKY"))
    // → PASS Filters FAIL and FLAKY from mixed test results
    check("Returns empty list when all tests are PASS", getProblematicTests(listOf("T1_PASS", "T2_PASS", "T3_PASS")), emptyList<Any?>())
    // → PASS Returns empty list when all tests are PASS
    check("Preserves all items when all tests are failures", getProblematicTests(listOf("AUTH_FAIL", "DB_FAIL")), listOf("AUTH_FAIL", "DB_FAIL"))
    // → PASS Preserves all items when all tests are failures
    println("Result: $passed/$total tests passed")
    // → Result: 3/3 tests passed
}
```

### A.2 Challenge 2: QA Tag Deduplication and Normalization

```java
// Challenge 2 – solution (Java)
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
        String details = ok ? "" : " | expected: " + expected + ", got: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("Deduplicates tags and normalizes to uppercase", getUniqueUpperTags(List.of("smoke", "regression", "smoke")), List.of("SMOKE", "REGRESSION"));
        // → PASS Deduplicates tags and normalizes to uppercase
        check("Handles already unique tag list", getUniqueUpperTags(List.of("e2e", "ui")), List.of("E2E", "UI"));
        // → PASS Handles already unique tag list
        check("Returns empty list for empty input", getUniqueUpperTags(List.of()), List.of());
        // → PASS Returns empty list for empty input
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 3/3 tests passed
    }
}
```

```kotlin
// Challenge 2 – solution (Kotlin)
fun getUniqueUpperTags(rawTags: List<String>): List<String> {
    return rawTags.map { it.uppercase() }.distinct()
}

var passed = 0
var total = 0
fun check(name: String, actual: Any?, expected: Any?) {
    total++
    val ok = actual == expected
    if (ok) passed++
    val details = if (ok) "" else " | expected: $expected, got: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("Deduplicates tags and normalizes to uppercase", getUniqueUpperTags(listOf("smoke", "regression", "smoke")), listOf("SMOKE", "REGRESSION"))
    // → PASS Deduplicates tags and normalizes to uppercase
    check("Handles already unique tag list", getUniqueUpperTags(listOf("e2e", "ui")), listOf("E2E", "UI"))
    // → PASS Handles already unique tag list
    check("Returns empty list for empty input", getUniqueUpperTags(listOf()), emptyList<Any?>())
    // → PASS Returns empty list for empty input
    println("Result: $passed/$total tests passed")
    // → Result: 3/3 tests passed
}
```

### A.3 Challenge 3: The First Failed Test in the Report

```java
// Challenge 3 – solution (Java)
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
        String details = ok ? "" : " | expected: " + expected + ", got: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("Returns the first failure, not the last", findFirstFailure(List.of("LOGIN_PASS", "CART_FAIL", "PAYMENT_FAIL")), "CART_FAIL");
        // → PASS Returns the first failure, not the last
        check("The failure can be the very first element", findFirstFailure(List.of("AUTH_FAIL", "SEARCH_PASS")), "AUTH_FAIL");
        // → PASS The failure can be the very first element
        check("No failures: NONE", findFirstFailure(List.of("A_PASS", "B_PASS")), "NONE");
        // → PASS No failures: NONE
        check("Empty list: NONE", findFirstFailure(List.of()), "NONE");
        // → PASS Empty list: NONE
        check("FLAKY is not FAIL", findFirstFailure(List.of("API_FLAKY", "UI_FAIL")), "UI_FAIL");
        // → PASS FLAKY is not FAIL
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 5/5 tests passed
    }
}
```

```kotlin
// Challenge 3 – solution (Kotlin)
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
    val details = if (ok) "" else " | expected: $expected, got: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("Returns the first failure, not the last", findFirstFailure(listOf("LOGIN_PASS", "CART_FAIL", "PAYMENT_FAIL")), "CART_FAIL")
    // → PASS Returns the first failure, not the last
    check("The failure can be the very first element", findFirstFailure(listOf("AUTH_FAIL", "SEARCH_PASS")), "AUTH_FAIL")
    // → PASS The failure can be the very first element
    check("No failures: NONE", findFirstFailure(listOf("A_PASS", "B_PASS")), "NONE")
    // → PASS No failures: NONE
    check("Empty list: NONE", findFirstFailure(listOf()), "NONE")
    // → PASS Empty list: NONE
    check("FLAKY is not FAIL", findFirstFailure(listOf("API_FLAKY", "UI_FAIL")), "UI_FAIL")
    // → PASS FLAKY is not FAIL
    println("Result: $passed/$total tests passed")
    // → Result: 5/5 tests passed
}
```

### A.4 Challenge 4: Which Planned Tests Never Ran?

```java
// Challenge 4 – solution (Java)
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
        String details = ok ? "" : " | expected: " + expected + ", got: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("Two skipped cases, in plan order", findNotExecuted(List.of("TC-101", "TC-102", "TC-103", "TC-104"), List.of("TC-101", "TC-103")), List.of("TC-102", "TC-104"));
        // → PASS Two skipped cases, in plan order
        check("Every case ran", findNotExecuted(List.of("TC-1", "TC-2"), List.of("TC-2", "TC-1")), List.of());
        // → PASS Every case ran
        check("Nothing ran", findNotExecuted(List.of("TC-7", "TC-8"), List.of()), List.of("TC-7", "TC-8"));
        // → PASS Nothing ran
        check("Extra tests in executed are ignored", findNotExecuted(List.of("TC-5"), List.of("TC-5", "TC-99")), List.of());
        // → PASS Extra tests in executed are ignored
        check("Empty plan", findNotExecuted(List.of(), List.of("TC-1")), List.of());
        // → PASS Empty plan
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 5/5 tests passed
    }
}
```

```kotlin
// Challenge 4 – solution (Kotlin)
fun findNotExecuted(planned: List<String>, executed: List<String>): List<String> {
    return planned.filter { id -> !executed.contains(id) }
}

var passed = 0
var total = 0
fun check(name: String, actual: Any?, expected: Any?) {
    total++
    val ok = actual == expected
    if (ok) passed++
    val details = if (ok) "" else " | expected: $expected, got: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("Two skipped cases, in plan order", findNotExecuted(listOf("TC-101", "TC-102", "TC-103", "TC-104"), listOf("TC-101", "TC-103")), listOf("TC-102", "TC-104"))
    // → PASS Two skipped cases, in plan order
    check("Every case ran", findNotExecuted(listOf("TC-1", "TC-2"), listOf("TC-2", "TC-1")), emptyList<Any?>())
    // → PASS Every case ran
    check("Nothing ran", findNotExecuted(listOf("TC-7", "TC-8"), listOf()), listOf("TC-7", "TC-8"))
    // → PASS Nothing ran
    check("Extra tests in executed are ignored", findNotExecuted(listOf("TC-5"), listOf("TC-5", "TC-99")), emptyList<Any?>())
    // → PASS Extra tests in executed are ignored
    check("Empty plan", findNotExecuted(listOf(), listOf("TC-1")), emptyList<Any?>())
    // → PASS Empty plan
    println("Result: $passed/$total tests passed")
    // → Result: 5/5 tests passed
}
```

### A.5 Challenge 5: The Run's Pass Rate (the Integer-Division Trap)

```java
// Challenge 5 – solution (Java)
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
        String details = ok ? "" : " | expected: " + expected + ", got: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("2 of 3 passed: 67%", passRate(List.of("PASS", "PASS", "FAIL")), 67L);
        // → PASS 2 of 3 passed: 67%
        check("1 of 3 passed: 33%", passRate(List.of("PASS", "FAIL", "FAIL")), 33L);
        // → PASS 1 of 3 passed: 33%
        check("All passed: 100%", passRate(List.of("PASS", "PASS")), 100L);
        // → PASS All passed: 100%
        check("None passed: 0%", passRate(List.of("FAIL", "SKIPPED")), 0L);
        // → PASS None passed: 0%
        check("Empty list: 0, no division by zero", passRate(List.of()), 0L);
        // → PASS Empty list: 0, no division by zero
        check("7 of 8 passed: 88% (87.5 rounds up)", passRate(List.of("PASS", "PASS", "PASS", "PASS", "PASS", "PASS", "PASS", "FAIL")), 88L);
        // → PASS 7 of 8 passed: 88% (87.5 rounds up)
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 6/6 tests passed
    }
}
```

```kotlin
// Challenge 5 – solution (Kotlin)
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
    val details = if (ok) "" else " | expected: $expected, got: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("2 of 3 passed: 67%", passRate(listOf("PASS", "PASS", "FAIL")), 67L)
    // → PASS 2 of 3 passed: 67%
    check("1 of 3 passed: 33%", passRate(listOf("PASS", "FAIL", "FAIL")), 33L)
    // → PASS 1 of 3 passed: 33%
    check("All passed: 100%", passRate(listOf("PASS", "PASS")), 100L)
    // → PASS All passed: 100%
    check("None passed: 0%", passRate(listOf("FAIL", "SKIPPED")), 0L)
    // → PASS None passed: 0%
    check("Empty list: 0, no division by zero", passRate(listOf()), 0L)
    // → PASS Empty list: 0, no division by zero
    check("7 of 8 passed: 88% (87.5 rounds up)", passRate(listOf("PASS", "PASS", "PASS", "PASS", "PASS", "PASS", "PASS", "FAIL")), 88L)
    // → PASS 7 of 8 passed: 88% (87.5 rounds up)
    println("Result: $passed/$total tests passed")
    // → Result: 6/6 tests passed
}
```

Congratulations! You have finished the second session. You now know how to choose between a list, a set and a map based on the question the test asks, how to process collections with the Stream API and with Kotlin's functions, and how to recognise the traps that produce flaky tests: the order in a `HashSet`, the duplicates "swallowed" by `associate`, `allMatch` on an empty list, collections shared between tests.

**In Session 3** we move on to **functions and exceptions**: we will turn the logic from this session into reusable functions, with default parameters, lambdas and extension functions in Kotlin, and we will see how to handle errors so that tests fail with clear messages, not cryptic stack traces.
