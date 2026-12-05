---
title: "Session 5: Unit Testing & Assertions with JUnit 5 & Kotest"
description: "Unit testing and modern assertions with JUnit 5, AssertJ, and Kotest: lifecycle annotations, parameterized tests, Maven Surefire tags, and 6 interactive challenges."
---

<script setup>
// jvm-s5-c1
const jvm_s5_c1_title = "Challenge 1: assertEquals's Failure Message"
const jvm_s5_c1_description = "Implement assertEqualsMessage(expected, actual) that returns \"PASS\" if the two codes are equal and, otherwise, exactly the JUnit 5-style message: \"expected: <200> but was: <404>\"."
const jvm_s5_c1_hint = "The first argument is the EXPECTED value, the second the ACTUAL one. Build the exact text: \"expected: <\" + expected + \"> but was: <\" + actual + \">\". In Kotlin: \"expected: <$expected> but was: <$actual>\"."
const jvm_s5_c1_initialJava = `public class AssertMessages {
    // "PASS" or "expected: <E> but was: <A>" (the JUnit 5 format)
    public static String assertEqualsMessage(int expected, int actual) {
        // TODO: compare the values and build the message
        return "PASS";
    }

    public static void main(String[] args) {
        System.out.println(assertEqualsMessage(200, 200));
        System.out.println(assertEqualsMessage(200, 404));
    }
}`
const jvm_s5_c1_initialKotlin = `// "PASS" or "expected: <E> but was: <A>" (the JUnit 5 format)
fun assertEqualsMessage(expected: Int, actual: Int): String {
    // TODO: compare the values and build the message with a String template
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
    "name": "Equal values: PASS",
    "call": "assertEqualsMessage(200, 200)",
    "expected": "PASS"
  },
  {
    "name": "200 expected, 404 received",
    "call": "assertEqualsMessage(200, 404)",
    "expected": "expected: <200> but was: <404>"
  },
  {
    "name": "Order matters: swapped arguments give another message",
    "call": "assertEqualsMessage(404, 200)",
    "expected": "expected: <404> but was: <200>"
  },
  {
    "name": "201 expected after POST, 500 received",
    "call": "assertEqualsMessage(201, 500)",
    "expected": "expected: <201> but was: <500>"
  }
]

// jvm-s5-c2
const jvm_s5_c2_title = "Challenge 2: Maven Surefire's Summary Line"
const jvm_s5_c2_description = "Implement surefireSummary(results) that receives test statuses (\"PASSED\", \"FAILED\", \"ERROR\", \"SKIPPED\") and returns exactly the line \"Tests run: <total>, Failures: <f>, Errors: <e>, Skipped: <s>\". Tests run includes every test in the list."
const jvm_s5_c2_hint = "Keep one counter each for FAILED, ERROR and SKIPPED, increase them in a for loop, and total is the list size: results.size() in Java, results.size in Kotlin."
const jvm_s5_c2_initialJava = `import java.util.List;

public class SurefireReport {
    // "Tests run: X, Failures: F, Errors: E, Skipped: S"
    public static String surefireSummary(List<String> results) {
        // TODO: count FAILED, ERROR and SKIPPED in a loop
        return "Tests run: " + results.size() + ", Failures: 0, Errors: 0, Skipped: 0";
    }

    public static void main(String[] args) {
        System.out.println(surefireSummary(List.of("PASSED", "FAILED", "ERROR", "SKIPPED", "PASSED")));
    }
}`
const jvm_s5_c2_initialKotlin = `// "Tests run: X, Failures: F, Errors: E, Skipped: S"
fun surefireSummary(results: List<String>): String {
    // TODO: count FAILED, ERROR and SKIPPED in a loop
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
    "name": "A mixed run of 5 tests",
    "call": "surefireSummary([\"PASSED\", \"FAILED\", \"ERROR\", \"SKIPPED\", \"PASSED\"])",
    "expected": "Tests run: 5, Failures: 1, Errors: 1, Skipped: 1"
  },
  {
    "name": "All green",
    "call": "surefireSummary([\"PASSED\", \"PASSED\", \"PASSED\"])",
    "expected": "Tests run: 3, Failures: 0, Errors: 0, Skipped: 0"
  },
  {
    "name": "The environment went down: Errors only",
    "call": "surefireSummary([\"ERROR\", \"ERROR\"])",
    "expected": "Tests run: 2, Failures: 0, Errors: 2, Skipped: 0"
  },
  {
    "name": "SKIPPED tests count in Tests run",
    "call": "surefireSummary([\"SKIPPED\", \"FAILED\", \"SKIPPED\"])",
    "expected": "Tests run: 3, Failures: 1, Errors: 0, Skipped: 2"
  },
  {
    "name": "No run",
    "call": "surefireSummary([])",
    "expected": "Tests run: 0, Failures: 0, Errors: 0, Skipped: 0"
  }
]

// jvm-s5-c3
const jvm_s5_c3_title = "Challenge 3: An Assertion with Tolerance for double Values"
const jvm_s5_c3_description = "Implement isWithinTolerance(expected, actual, delta) that returns true if the absolute difference between expected and actual is less than or equal to delta. That is how JUnit 5's assertEquals(expected, actual, delta) works."
const jvm_s5_c3_hint = "Use Math.abs(expected - actual) <= delta. In Kotlin on the JVM you can call Math.abs(...) as well."
const jvm_s5_c3_initialJava = `public class Tolerance {
    // true if |expected - actual| <= delta
    public static boolean isWithinTolerance(double expected, double actual, double delta) {
        // TODO: BUG – comparing with == fails for 0.1 + 0.2 vs 0.3
        return expected == actual;
    }

    public static void main(String[] args) {
        System.out.println("0.1 + 0.2 = " + (0.1 + 0.2));
        System.out.println(isWithinTolerance(0.3, 0.1 + 0.2, 0.000001));
    }
}`
const jvm_s5_c3_initialKotlin = `// true if |expected - actual| <= delta
fun isWithinTolerance(expected: Double, actual: Double, delta: Double): Boolean {
    // TODO: BUG – comparing with == fails for 0.1 + 0.2 vs 0.3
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
    "name": "0.1 + 0.2 is 0.3 within a small tolerance",
    "call": "isWithinTolerance(0.3, 0.1 + 0.2, 0.000001)",
    "expected": true
  },
  {
    "name": "Identical values",
    "call": "isWithinTolerance(99.99, 99.99, 0.0)",
    "expected": true
  },
  {
    "name": "A 1-cent difference above the tolerance",
    "call": "isWithinTolerance(100.0, 100.01, 0.001)",
    "expected": false
  },
  {
    "name": "A difference equal to delta is accepted",
    "call": "isWithinTolerance(10.0, 10.5, 0.5)",
    "expected": true
  },
  {
    "name": "Order does not matter (absolute value)",
    "call": "isWithinTolerance(10.5, 10.0, 0.5)",
    "expected": true
  }
]

// jvm-s5-c4
const jvm_s5_c4_title = "Challenge 4: Which Tests Run with -Dgroups=smoke?"
const jvm_s5_c4_description = "Every test is described as \"name#tag1#tag2\" (e.g. \"loginTest#smoke#api\"). Implement filterByTag(tests, tag) that returns only the NAMES of the tests (the part before the first #) that have exactly the requested tag. Careful: the tag \"smoke\" must not select a test tagged \"smoke-ui\"."
const jvm_s5_c4_hint = "To avoid partial matches, look for \"#\" + tag + \"#\" in the text (test + \"#\"). The name is test.substring(0, test.indexOf(\"#\")). In Kotlin write the lambdas with a named parameter: tests.filter { t -> ... }.map { t -> ... }."
const jvm_s5_c4_initialJava = `import java.util.List;

public class TagFilter {
    // "name#tag1#tag2" -> names of the tests that have exactly the requested tag
    public static List<String> filterByTag(List<String> tests, String tag) {
        // TODO: BUG – contains(tag) also matches "smoke-ui"; and it returns the whole text, not just the name
        return tests.stream().filter(t -> t.contains(tag)).toList();
    }

    public static void main(String[] args) {
        List<String> suite = List.of("loginTest#smoke#api", "searchTest#regression", "cartTest#smoke-ui");
        System.out.println(filterByTag(suite, "smoke"));
    }
}`
const jvm_s5_c4_initialKotlin = `// "name#tag1#tag2" -> names of the tests that have exactly the requested tag
fun filterByTag(tests: List<String>, tag: String): List<String> {
    // TODO: BUG – contains(tag) also matches "smoke-ui"; and it returns the whole text, not just the name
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
    "name": "Selects only the smoke tests (not smoke-ui)",
    "call": "filterByTag([\"loginTest#smoke#api\", \"searchTest#regression\", \"cartTest#smoke-ui\"], \"smoke\")",
    "expected": [
      "loginTest"
    ]
  },
  {
    "name": "The tag can be anywhere in the list",
    "call": "filterByTag([\"payTest#api#smoke\", \"profileTest#smoke\", \"reportTest#ui\"], \"smoke\")",
    "expected": [
      "payTest",
      "profileTest"
    ]
  },
  {
    "name": "Exactly the smoke-ui tag",
    "call": "filterByTag([\"cartTest#smoke-ui\", \"loginTest#smoke\"], \"smoke-ui\")",
    "expected": [
      "cartTest"
    ]
  },
  {
    "name": "No test with the requested tag",
    "call": "filterByTag([\"a#ui\", \"b#api\"], \"smoke\")",
    "expected": []
  },
  {
    "name": "Empty suite",
    "call": "filterByTag([], \"smoke\")",
    "expected": []
  }
]

// jvm-s5-c5
const jvm_s5_c5_title = "Challenge 5: Final price with a discount (boundary values)"
const jvm_s5_c5_description = "Implement finalPrice(priceCents, percent): apply the percentage discount and round to the nearest cent. If the price is negative or the percentage is not between 0 and 100, return -1."
const jvm_s5_c5_hint = "Validate the inputs first (return -1), then compute Math.round(priceCents * (100 - percent) / 100.0)."
const jvm_s5_c5_initialJava = `class Main {
    static long finalPrice(int priceCents, int percent) {
        // TODO: validate the inputs (negative price, percent outside 0..100 → -1)
        return Math.round(priceCents * (100 - percent) / 100.0);
    }

    public static void main(String[] args) {
        System.out.println(finalPrice(19999, 15));
    }
}`
const jvm_s5_c5_initialKotlin = `fun finalPrice(priceCents: Int, percent: Int): Long {
    // TODO: validate the inputs (negative price, percent outside 0..100 → -1)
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
    "name": "20% discount",
    "call": "finalPrice(10000, 20)",
    "expected": 8000
  },
  {
    "name": "Rounding to the cent",
    "call": "finalPrice(19999, 15)",
    "expected": 16999
  },
  {
    "name": "Boundary 0%",
    "call": "finalPrice(4550, 0)",
    "expected": 4550
  },
  {
    "name": "Boundary 100%",
    "call": "finalPrice(4550, 100)",
    "expected": 0
  },
  {
    "name": "Percent 101% → -1",
    "call": "finalPrice(4550, 101)",
    "expected": -1
  },
  {
    "name": "Negative percent → -1",
    "call": "finalPrice(4550, -1)",
    "expected": -1
  },
  {
    "name": "Negative price → -1",
    "call": "finalPrice(-1, 10)",
    "expected": -1
  }
]

// jvm-s5-c6
const jvm_s5_c6_title = "Challenge 6: The flaky-test detector"
const jvm_s5_c6_description = "Implement flakyTests(runs). Each item looks like testName=RESULT (PASS or FAIL), taken from several runs of the same suite. Return the names of the tests that have both PASS and FAIL in their history, separated by commas, in order of first appearance and without duplicates (\"\" if there are none)."
const jvm_s5_c6_hint = "Walk through the runs; for each name check whether the list contains both name=PASS and name=FAIL, and add it to the result only if it is not there yet."
const jvm_s5_c6_initialJava = `import java.util.List;

class Main {
    static String flakyTests(List<String> runs) {
        // TODO: a test is flaky only if it has BOTH PASS and FAIL; no duplicates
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
    // TODO: a test is flaky only if it has BOTH PASS and FAIL; no duplicates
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
    "name": "One flaky test",
    "call": "flakyTests([\"login=PASS\", \"login=FAIL\", \"cart=FAIL\"])",
    "expected": "login"
  },
  {
    "name": "Always failing ≠ flaky",
    "call": "flakyTests([\"cart=FAIL\", \"cart=FAIL\"])",
    "expected": ""
  },
  {
    "name": "No duplicates",
    "call": "flakyTests([\"a=FAIL\", \"a=PASS\", \"a=FAIL\", \"a=PASS\"])",
    "expected": "a"
  },
  {
    "name": "Order of first appearance",
    "call": "flakyTests([\"b=PASS\", \"a=PASS\", \"a=FAIL\", \"b=FAIL\"])",
    "expected": "b,a"
  },
  {
    "name": "All green",
    "call": "flakyTests([\"x=PASS\", \"y=PASS\"])",
    "expected": ""
  },
  {
    "name": "Empty list",
    "call": "flakyTests([])",
    "expected": ""
  }
]

// jvm-s5-ch1
const jvm_s5_ch1_title = "Mini-Lab Ch. 1: Arrange-Act-Assert Check (aaaSummary)"
const jvm_s5_ch1_description = "Return \"PASS\" if all 3 phases are true; otherwise return the first failing phase: \"FAIL_ARRANGE\", \"FAIL_ACT\", or \"FAIL_ASSERT\"."
const jvm_s5_ch1_hint = "Check !arrangeOk, !actOk, !assertOk in order."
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
    "name": "All OK -> PASS",
    "call": "aaaSummary(true, true, true)",
    "expected": "PASS"
  },
  {
    "name": "Assert failed",
    "call": "aaaSummary(true, true, false)",
    "expected": "FAIL_ASSERT"
  },
  {
    "name": "Arrange failed",
    "call": "aaaSummary(false, true, true)",
    "expected": "FAIL_ARRANGE"
  }
]

// jvm-s5-ch2
const jvm_s5_ch2_title = "Mini-Lab Ch. 2: JUnit 5 Lifecycle Hook Count (lifecycleCallCount)"
const jvm_s5_ch2_description = "A test class with testCount tests runs @BeforeAll (1), @AfterAll (1), plus @BeforeEach and @AfterEach per test. Return total hook calls (0 if testCount <= 0)."
const jvm_s5_ch2_hint = "If testCount <= 0 return 0; otherwise 2 + 2 * testCount."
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
    "name": "5 tests -> 12 hooks",
    "call": "lifecycleCallCount(5)",
    "expected": 12
  },
  {
    "name": "1 test -> 4 hooks",
    "call": "lifecycleCallCount(1)",
    "expected": 4
  },
  {
    "name": "0 tests -> 0",
    "call": "lifecycleCallCount(0)",
    "expected": 0
  }
]

// jvm-s5-ch3
const jvm_s5_ch3_title = "Mini-Lab Ch. 3: Null-Safe Fluent Assertion (checkContains)"
const jvm_s5_ch3_description = "Return true if actual is not null and contains expectedSubstr, false otherwise."
const jvm_s5_ch3_hint = "Check actual != null && actual.contains(expectedSubstr)."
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
    "name": "Substring present",
    "call": "checkContains(\"Order #42 confirmed\", \"#42\")",
    "expected": true
  },
  {
    "name": "Null actual -> false",
    "call": "checkContains(null, \"#42\")",
    "expected": false
  },
  {
    "name": "Substring missing -> false",
    "call": "checkContains(\"Order failed\", \"#42\")",
    "expected": false
  }
]

// jvm-s5-ch4
const jvm_s5_ch4_title = "Mini-Lab Ch. 4: Boundary Value Analysis (isValidBoundaryAge)"
const jvm_s5_ch4_description = "Return true if age is within the valid inclusive range [18, 65], false otherwise."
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
    "name": "Lower bound 18 -> true",
    "call": "isValidBoundaryAge(18)",
    "expected": true
  },
  {
    "name": "Below bound 17 -> false",
    "call": "isValidBoundaryAge(17)",
    "expected": false
  },
  {
    "name": "Upper bound 65 -> true",
    "call": "isValidBoundaryAge(65)",
    "expected": true
  },
  {
    "name": "Above bound 66 -> false",
    "call": "isValidBoundaryAge(66)",
    "expected": false
  }
]

// jvm-s5-ch5
const jvm_s5_ch5_title = "Mini-Lab Ch. 5: Surefire Excluded Tags Filter (shouldRunTest)"
const jvm_s5_ch5_description = "Return true if the test's tags list does NOT contain excludedTag."
const jvm_s5_ch5_hint = "Return !tags.contains(excludedTag)."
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
    "name": "Does not have excluded tag -> true",
    "call": "shouldRunTest([\"smoke\", \"api\"], \"slow\")",
    "expected": true
  },
  {
    "name": "Has excluded tag -> false",
    "call": "shouldRunTest([\"ui\", \"slow\"], \"slow\")",
    "expected": false
  }
]

// jvm-s5-ch6
const jvm_s5_ch6_title = "Mini-Lab Ch. 6: AI Tautology Detector (detectTautology)"
const jvm_s5_ch6_description = "Return true if the code line contains a tautological comparison that can never fail: \"true == true\" or \"1 == 1\"."
const jvm_s5_ch6_hint = "Use .contains(...) for both patterns."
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
    "name": "true == true detected",
    "call": "detectTautology(\"check(true == true);\")",
    "expected": true
  },
  {
    "name": "1 == 1 detected",
    "call": "detectTautology(\"expect(1 == 1);\")",
    "expected": true
  },
  {
    "name": "Real assertion -> false",
    "call": "detectTautology(\"expect(status == 200);\")",
    "expected": false
  }
]
</script>

# **Session 5: Unit Testing & Assertions with JUnit 5 & Kotest**

<CourseProgress :total="8" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/java-kotlin-for-testing/session-5-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View course handbook (PDF)</a>
  <a href="/downloads/java-kotlin-for-testing/session-5-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download source code (ZIP)</a>
</div>


## **Chapter 1: Why does a tester write unit tests? 🧪**

**🧠 Perspective**

In the first four sessions we learned the language: variables and null safety (S1), collections (S2), functions and exceptions (S3), classes and data classes (S4). We wrote a lot of code, but we checked it “by eye”, through a `main` and a few `println` calls. From this session on, we stop doing that. Our test code becomes a product in its own right, and a product is checked automatically, by a test engine. In the QA Manual Masterclass (Session 5) you learned test design techniques: equivalence partitioning and boundary values. Now we turn them into tests that run on their own, hundreds of times a day.

### 1.1 A tester writing unit tests? Yes, and here is why

When people hear “unit test”, many think of something only developers write. In automation, though, you write standalone code every day: a parser for API responses, a test data generator, a price calculator that tells you what total the cart should show, a helper that waits for an element. If your helper has a bug, every test that uses it lies. A UI test that fails “because of the application” when in fact `parsePrice("1.250,50")` returns 1.25 costs hours of investigation.

A unit test checks a small piece of code in isolation: no network, no browser, no database. It runs in milliseconds and, when it fails, it tells you exactly where the problem is.

![Fig. 1 — What an answer costs: unit, API and UI tests](/images/sessions/java-kotlin-for-testing/jk_s5_en/fig01_cost_feedback.png)

*Fig. 1 — What an answer costs: unit, API and UI tests:*

- **A unit test** answers in milliseconds, because it touches nothing outside the code.
- **An API test** (Session 6) needs a running server and a network.
- **A UI test** (Session 7) starts a browser, renders pages and waits for elements.
- **The takeaway:** the lower you check, the faster and more precisely you find out.

#### 💡 QualiAdept Analogy: “You check the ingredients before you bake the cake”

A pastry chef does not find out only at the end, when tasting the cake, that the sugar was actually salt. They taste the ingredients one by one, before mixing them. A unit test is that taste of an ingredient: you check each component separately, so that when the “cake” (the end-to-end test) turns out badly you know the recipe is to blame, not the ingredients.

### 1.2 The xUnit family and where JUnit 5 fits

The idea of a unit testing framework comes from Kent Beck, who wrote SUnit for Smalltalk in the 1990s. In 1997, Kent Beck and Erich Gamma brought the idea to Java on a flight to the OOPSLA conference, and JUnit was born. Since then almost every language has an “xUnit” framework with the same structure: a test method, setup before, cleanup after, and assertions that compare the result with the expectation.

![Photo 1 — Kent Beck, one of the authors of JUnit, at a 2005 conference](/images/sessions/java-kotlin-for-testing/photos/jk_s5_kent_beck.jpg)

*Photo 1 — Kent Beck, one of the authors of JUnit, at a 2005 conference. Source: Barry Mulling, Wikimedia Commons, licence CC BY-SA 2.0*

![Fig. 2 — The xUnit family on the JVM](/images/sessions/java-kotlin-for-testing/jk_s5_en/fig03_xunit_timeline.png)

*Fig. 2 — The xUnit family on the JVM:*

- **JUnit (1997)** started it all on Java; **JUnit 4 (2006)** brought the `@Test` annotations.
- **TestNG (2004)** came with groups, dependencies between tests and parallel runs, ideas later adopted by JUnit 5.
- **JUnit 5 (2017)** rewrote the architecture: a common platform and separate engines.
- **Kotest** (formerly KotlinTest, renamed in 2020) is the native framework of the Kotlin world.
- **JUnit 6 (2025)** continues the JUnit 5 line but requires Java 17 and Kotlin 2.2 or newer.

> 💡 Did you know? In this course we use **JUnit 5.14.5** (the latest release of the 5 line, published on 27 November 2026) and **Kotest 5.9.1**. The reason is practical: our project uses Kotlin 2.0, while JUnit 6 and Kotest 6 require newer Kotlin versions. The annotations and assertions you learn here are the same in JUnit 6, so moving later takes a few minutes.

### 1.3 The JUnit 5 architecture: platform and engines

JUnit 5 is not a single JAR but three pieces:

![Fig. 3 — JUnit 5 architecture: one platform, several engines](/images/sessions/java-kotlin-for-testing/jk_s5_en/fig02_junit5_architecture.png)

*Fig. 3 — JUnit 5 architecture: one platform, several engines:*

- **JUnit Platform** discovers the tests and launches them. IntelliJ, Maven Surefire, Gradle and the CI console all talk to it.
- **JUnit Jupiter** is the engine with the modern annotations (`@Test`, `@ParameterizedTest`, `@BeforeEach`). It works the same way in Java and in Kotlin.
- **JUnit Vintage** runs old JUnit 3 and 4 tests, so you can migrate a large project gradually.
- **Kotest** has its own engine, which plugs into the same platform. That is why a single `mvn test` runs both the Java tests and the Kotest specs.

### 1.4 The session's Maven project

We work in the course's multi-module project, `qualiadept-java-kotlin-for-testing`: the `java-tests` module for Java and `kotlin-tests` for Kotlin. Test dependencies are declared in `pom.xml` with `test` scope, so they never end up in production code.

```xml
<!-- pom.xml (parent) – versions in a single place -->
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

The Maven convention: production code lives in `src/main/java` (or `src/main/kotlin`), tests in `src/test/java` (or `src/test/kotlin`). Surefire automatically runs test classes whose names end in `Test`, `Tests` or `TestCase`, or start with `Test`. The Kotest engine finds Kotest specs on its own, on the platform.

### 1.5 The code we are testing

Throughout the session we work with two small but very “QA” pieces: a price calculator with a discount and VAT, and an HTTP status check. We write them in both languages.

```java
package eu.qualiadept.jvm.s5;

import java.math.BigDecimal;
import java.math.RoundingMode;

public class PriceCalculator {
    public static final BigDecimal VAT = new BigDecimal("0.21");

    public BigDecimal withDiscount(BigDecimal price, int percent) {
        if (price == null || price.signum() < 0) {
            throw new IllegalArgumentException("Invalid price: " + price);
        }
        if (percent < 0 || percent > 100) {
            throw new IllegalArgumentException("Invalid discount: " + percent + "%");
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
        require(price.signum() >= 0) { "Invalid price: $price" }
        require(percent in 0..100) { "Invalid discount: $percent%" }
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

#### ⚔️ Compare Java vs. Kotlin

| Aspect | ☕ Java 21 | 🟣 Kotlin 2.0 |
|---|---|---|
| Input validation | `if (...) throw new IllegalArgumentException(...)` | `require(condition) { "message" }` throws the same exception |
| `BigDecimal` arithmetic | `price.multiply(factor)` | `price * factor` (overloaded operators) |
| Constants | `public static final` | `companion object { val ... }` |
| Simple functions | a `static` method in a class | a top-level function: `fun isSuccess(...)` |

### 1.6 The first test: Arrange – Act – Assert

Every good test has three parts, even if you do not always write them as labels: prepare the data (**Arrange**), call the code (**Act**) and check the result (**Assert**).

![Fig. 4 — Anatomy of a test: Arrange – Act – Assert](/images/sessions/java-kotlin-for-testing/jk_s5_en/fig04_aaa.png)

*Fig. 4 — Anatomy of a test: Arrange – Act – Assert:*

- **Arrange (green):** you create the objects and the input data.
- **Act (blue):** a single call, the one you are testing.
- **Assert (red):** you compare the actual result with the expected one.
- **The same structure** appears in JUnit 5 and in Kotest; only the syntax differs.

Here is our first test in Java, with JUnit 5:

```java
package eu.qualiadept.jvm.s5;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class HttpTest {

    @Test
    void status200IsSuccess() {
        assertTrue(Http.isSuccess(200));
    }

    @Test
    void status404IsNotSuccess() {
        assertFalse(Http.isSuccess(404));
    }

    @Test
    void twentyPercentDiscountIsApplied() {
        // Arrange
        PriceCalculator calc = new PriceCalculator();
        // Act
        var result = calc.withDiscount(new java.math.BigDecimal("100.00"), 20);
        // Assert
        assertEquals(new java.math.BigDecimal("80.00"), result);
    }
}
```

And its equivalent in Kotlin, with Kotest (the `FunSpec` style):

```kotlin
package eu.qualiadept.jvm.s5

import io.kotest.core.spec.style.FunSpec
import io.kotest.matchers.shouldBe
import java.math.BigDecimal

class HttpSpec : FunSpec({

    test("status 200 is a success") {
        isSuccess(200) shouldBe true
    }

    test("status 404 is not a success") {
        isSuccess(404) shouldBe false
    }

    test("the 20% discount is applied") {
        val calc = PriceCalculator()                               // Arrange
        val result = calc.withDiscount(BigDecimal("100.00"), 20)   // Act
        result shouldBe BigDecimal("80.00")                        // Assert
    }
})
```

> 💡 Did you know? The JUnit and Kotest engines are not available on the online servers where the examples in this course were run. To show you real results instead of invented ones, I wrote a QualiAdept mini-runner that imitates the annotations and assertions used here. The test code you see was compiled and run on **Java 21** (Compiler Explorer) and **Kotlin 2.0.21** (Kotlin Playground), and the outputs in this chapter are exactly the ones obtained. The layout of the result tree comes from the mini-runner; in IntelliJ or `mvn test` you will see the same tests and the same failure messages, arranged slightly differently.

The Java run:

```text
└─ HttpTest
   ├─ status200IsSuccess() ✔
   ├─ status404IsNotSuccess() ✔
   ├─ twentyPercentDiscountIsApplied() ✔
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0
```

The Kotlin run:

```text
└─ HttpSpec
   ├─ status 200 is a success ✔
   ├─ status 404 is not a success ✔
   ├─ the 20% discount is applied ✔
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0
```

#### ⚔️ Compare Java vs. Kotlin

| Aspect | ☕ JUnit 5 (Java) | 🟣 Kotest (Kotlin) |
|---|---|---|
| What a test is | a method annotated with `@Test` | a call `test("name") { ... }` |
| Test name | the method name or `@DisplayName` | a free string, with spaces and diacritics |
| Assertion | `assertEquals(expected, actual)` | `actual shouldBe expected` |
| Where it lives | a class with methods | a “spec” that receives a lambda |

#### 🕵️ The Tester's Eye: the test name is your first bug report

Three months from now, in the CI pipeline, you will only see the name of the test that failed. `test1()` tells you nothing. `twentyPercentDiscountIsApplied()` or `"the 20% discount is applied"` tells you exactly which behaviour broke, without opening the code. Write the name as a sentence about behaviour, not about implementation.

#### 🧪 Reflection Exercise

Think about your latest automation project. Which helper (parser, data generator, total calculation) would have deserved a unit test? What would have happened if that helper had a bug?


---

### ⚡ Mini-Lab Ch. 1: Arrange-Act-Assert Check (aaaSummary)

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

## **Chapter 2: The lifecycle of a test ♻️**

**🧠 Perspective**

In Session 4 we built classes with constructors and internal state. A test also has a “life”: it gets ready, runs, and cleans up. If you understand exactly when the test object is created and when it goes away, you avoid the most common source of flaky tests: state that “leaks” from one test into another.

### 2.1 The four lifecycle annotations

| JUnit 5 annotation | When it runs | Typical use in automation |
|---|---|---|
| `@BeforeAll` | once, before all the tests of the class (`static` method) | start a fake server, load the configuration, create an HTTP client |
| `@BeforeEach` | before **every** test | fresh test data, login, empty cart |
| `@AfterEach` | after **every** test, even when the test failed | delete created data, logout, screenshot |
| `@AfterAll` | once, at the end (`static` method) | close expensive resources |

![Fig. 5 — The JUnit 5 lifecycle (a class with 2 tests)](/images/sessions/java-kotlin-for-testing/jk_s5_en/fig05_lifecycle.png)

*Fig. 5 — The JUnit 5 lifecycle (a class with 2 tests):*

- **`@BeforeAll` and `@AfterAll`** run once for the whole class, which is why they are `static`.
- **For every test**, JUnit creates a **new instance** of the class, then runs `@BeforeEach`, the test and `@AfterEach`.
- **The consequence:** the class fields start “clean” in every test.

![Photo 2 — A programmer writes Java code together with the JUnit tests that check it](/images/sessions/java-kotlin-for-testing/photos/jk_s5_junit_programmer.jpg)

*Photo 2 — A programmer writes Java code together with the JUnit tests that check it: every new method comes with its test. Source: Joonspoon, Wikimedia Commons, licence CC BY-SA 4.0*

That is where the term *test fixture* comes from: everything you prepare so that the test always starts from the same known state.

### 2.2 The lifecycle, run for real

The class below prints every stage. Both tests add a product to the cart and check that the cart contains exactly one product.

```java
package eu.qualiadept.jvm.s5;

import org.junit.jupiter.api.*;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

@DisplayName("The JUnit 5 lifecycle")
class LifecycleDemoTest {

    private final List<String> cart = new ArrayList<>();

    @BeforeAll
    static void startExpensiveResource() {
        System.out.println("@BeforeAll  → once, before all the tests");
    }

    @BeforeEach
    void login() {
        System.out.println("@BeforeEach → login; the cart has " + cart.size() + " items");
    }

    @Test
    @DisplayName("add a book to the cart")
    void addBook() {
        cart.add("Java book");
        System.out.println("@Test       → cart: " + cart);
        assertEquals(1, cart.size());
    }

    @Test
    @DisplayName("add a mug to the cart")
    void addMug() {
        cart.add("QA mug");
        System.out.println("@Test       → cart: " + cart);
        assertEquals(1, cart.size());
    }

    @AfterEach
    void logout() {
        System.out.println("@AfterEach  → logout");
    }

    @AfterAll
    static void closeResource() {
        System.out.println("@AfterAll   → once, at the end");
    }
}
```

```text
└─ The JUnit 5 lifecycle
@BeforeAll  → once, before all the tests
@BeforeEach → login; the cart has 0 items
@Test       → cart: [Java book]
@AfterEach  → logout
   ├─ add a book to the cart ✔
@BeforeEach → login; the cart has 0 items
@Test       → cart: [QA mug]
@AfterEach  → logout
   ├─ add a mug to the cart ✔
@AfterAll   → once, at the end
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
```

Notice three things:

1. **`@BeforeAll` and `@AfterAll`** appear only once.
2. **The cart has 0 items** at the start of each test, even though the first test already added one. That is the proof that JUnit created a new instance.
3. **Test order:** our mini-runner runs them alphabetically. By default JUnit 5 uses an order that is deterministic but “intentionally nonobvious”. Do not rely on it: a test must not depend on another one. If you really need an order, there is `@TestMethodOrder(MethodOrderer.OrderAnnotation.class)` with `@Order(1)`, but it is usually a sign that the tests are not independent.

#### 💡 QualiAdept Analogy: “Mise en place”

In professional kitchens, before every order the cook prepares the station: ingredients chopped, utensils in place. After every plate, the station is cleaned. `@BeforeEach` is the test's *mise en place*, and `@AfterEach` is the cleanup afterwards. Skip the cleanup and the next plate will taste like the previous one.

![Photo 3 — Mise en place in a professional kitchen: everything prepared before each order](/images/sessions/java-kotlin-for-testing/photos/jk_s5_mise_en_place.jpg)

*Photo 3 — Mise en place in a professional kitchen: everything prepared before each order. Source: Charles Haynes, Wikimedia Commons, licence CC BY-SA 2.0*

### 2.3 The same lifecycle in Kotest: watch the isolation

Kotest has functions with similar names: `beforeSpec`, `beforeTest`, `afterTest`, `afterSpec`. The important difference is elsewhere: **by default, Kotest creates a single instance of the spec for all its tests** (`SingleInstance` mode). A variable declared in the spec is therefore shared.

```kotlin
package eu.qualiadept.jvm.s5

import io.kotest.core.spec.style.FunSpec
import io.kotest.matchers.collections.shouldHaveSize

class LifecycleDemoSpec : FunSpec({

    val cart = mutableListOf<String>()   // CAREFUL: a single instance for the whole spec

    beforeSpec { println("beforeSpec → once, before all the tests") }

    beforeTest {
        cart.clear()                      // without this, the second test would see 2 items
        println("beforeTest → login; the cart has ${cart.size} items")
    }

    test("add a book to the cart") {
        cart += "Kotlin book"
        println("test       → cart: $cart")
        cart shouldHaveSize 1
    }

    test("add a mug to the cart") {
        cart += "QA mug"
        println("test       → cart: $cart")
        cart shouldHaveSize 1
    }

    afterTest { println("afterTest  → logout") }

    afterSpec { println("afterSpec  → once, at the end") }
})
```

```text
└─ LifecycleDemoSpec
beforeSpec → once, before all the tests
beforeTest → login; the cart has 0 items
test       → cart: [Kotlin book]
afterTest  → logout
   ├─ add a book to the cart ✔
beforeTest → login; the cart has 0 items
test       → cart: [QA mug]
afterTest  → logout
   ├─ add a mug to the cart ✔
afterSpec  → once, at the end
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
```

Without the `cart.clear()` in `beforeTest`, the second test would have seen two products and failed. In Kotest, tests run in the order you wrote them.

![Fig. 6 — Isolation: JUnit 5 vs. Kotest](/images/sessions/java-kotlin-for-testing/jk_s5_en/fig06_isolation.png)

*Fig. 6 — Isolation: JUnit 5 vs. Kotest:*

- **JUnit 5 (`PER_METHOD`):** every test gets a new instance, so the state resets on its own.
- **Kotest (`SingleInstance`):** all the tests of a spec share the same instance, so you reset the state yourself.
- **The Kotest alternative:** `isolationMode = IsolationMode.InstancePerTest` in the spec. It is slower, but every test starts from scratch.

```kotlin
class IsolatedSpec : FunSpec({
    // every test gets a new instance of the spec
    isolationMode = IsolationMode.InstancePerTest

    val cart = mutableListOf<String>()
    test("first test") { cart += "A"; cart shouldHaveSize 1 }
    test("second test") { cart += "B"; cart shouldHaveSize 1 }
})
```

### 2.4 JUnit 5 written in Kotlin

You do not have to use Kotest in Kotlin. JUnit 5 works perfectly in Kotlin too, and many teams prefer it so they have the same framework in both modules. The only quirk: Kotlin has no `static`, so `@BeforeAll` methods live in a `companion object`, marked with `@JvmStatic`.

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

@DisplayName("PriceCalculator (JUnit 5 in Kotlin)")
class PriceCalculatorJUnitTest {

    private lateinit var calc: PriceCalculator

    companion object {
        @JvmStatic
        @BeforeAll
        fun loadConfiguration() {
            println("@BeforeAll in a companion object, with @JvmStatic")
        }
    }

    @BeforeEach
    fun setUp() {
        calc = PriceCalculator()
    }

    @Test
    fun `a 20 percent discount is applied`() {
        assertEquals(BigDecimal("80.00"), calc.withDiscount(BigDecimal("100"), 20))
    }

    @Nested
    inner class `Invalid inputs` {
        @Test
        fun `a 101 percent discount is rejected`() {
            val e = assertThrows<IllegalArgumentException> {
                calc.withDiscount(BigDecimal("100"), 101)
            }
            assertEquals("Invalid discount: 101%", e.message)
        }
    }

    @AfterEach
    fun tearDown() {
        println("cleanup after the test")
    }
}
```

A few useful details:

- **Names in backticks** (`` `a 20 percent discount is applied` ``) are valid Kotlin function names on the JVM and show up as-is in the report, with no need for `@DisplayName`.
- **`assertThrows<IllegalArgumentException> { ... }`** is the Kotlin variant (with a reified type) from `org.junit.jupiter.api`, shorter than `assertThrows(X.class, () -> ...)`.
- **`@Nested inner class`** groups tests by scenario. In Kotlin it must be `inner` to access `calc`.
- **`lateinit var`** tells the compiler: “I promise to initialise it before use”, that is, in `@BeforeEach`.

#### ⚔️ Compare Java vs. Kotlin

| Need | ☕ JUnit 5 in Java | 🟣 JUnit 5 in Kotlin | 🟣 Kotest |
|---|---|---|---|
| Once per class | `@BeforeAll static void` | `companion object` + `@JvmStatic` | `beforeSpec { }` |
| Before every test | `@BeforeEach` | `@BeforeEach` | `beforeTest { }` |
| Readable name | `@DisplayName("...")` | names in backticks | `test("...")` |
| Grouping | `@Nested class` | `@Nested inner class` | `context("...") { }` |
| Default isolation | new instance per test | new instance per test | one instance per spec |

### 2.5 `@TestInstance(PER_CLASS)`: when you want a single instance in JUnit too

Sometimes setup is expensive (you start a fake server, load a large data file) and you want to do it once, but without `static`. JUnit 5 allows this with `@TestInstance(TestInstance.Lifecycle.PER_CLASS)`: one instance for the whole class, and `@BeforeAll` can be an ordinary method. The price is the same as in Kotest: you reset the state yourself in `@BeforeEach`.

```java
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class CatalogApiTest {

    private FakeCatalogServer server;   // expensive to start

    @BeforeAll
    void startServer() {                // no longer has to be static
        server = FakeCatalogServer.start();
    }

    @BeforeEach
    void resetData() {
        server.reset();                 // mandatory: the instance is shared
    }

    @AfterAll
    void stopServer() {
        server.stop();
    }
}
```

#### 🕵️ The Tester's Eye: `@AfterEach` runs even when the test fails

Use it to your advantage: in `@AfterEach` you can save a screenshot, the server logs or the full HTTP response, right when the test failed. In Session 7 we will do this automatically for UI tests. What you should **not** put in `@AfterEach`: assertions. If an assertion in the cleanup fails, it hides the real error of the test.

#### 🧪 Reflection Exercise

You have a suite of 200 API tests that each create a new user through `POST /users`. Where would you put the user creation and where the deletion? What would happen if you used `@BeforeAll` to create a single user shared by all the tests?


---

### ⚡ Mini-Lab Ch. 2: JUnit 5 Lifecycle Hook Count (lifecycleCallCount)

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

## **Chapter 3: Assertions – the heart of every test ✅**

**🧠 Perspective**

A test without an assertion is just a script that runs code. The assertion is what turns a run into a check. In Session 3 we saw how Java and Kotlin throw exceptions. Now we see how to catch them in tests, how to compare values without traps and how to write failure messages that save hours of investigation.

### 3.1 The basic JUnit 5 assertions

The class `org.junit.jupiter.api.Assertions` has everything you need day to day. We import it statically, so we can write `assertEquals(...)` directly.

| Assertion | What it checks | Example |
|---|---|---|
| `assertEquals(expected, actual)` | equality through `equals()` | `assertEquals(200, status)` |
| `assertNotEquals(unexpected, actual)` | difference | `assertNotEquals("", token)` |
| `assertTrue(cond)` / `assertFalse(cond)` | a boolean condition | `assertTrue(Http.isSuccess(204))` |
| `assertNull(x)` / `assertNotNull(x)` | whether a value is present | `assertNotNull(response.body())` |
| `assertIterableEquals(exp, act)` | the same elements, in the same order | lists of IDs |
| `assertThrows(Type.class, () -> ...)` | that an exception of a given type is thrown | invalid inputs |
| `assertDoesNotThrow(() -> ...)` | that no exception is thrown | parsing valid data |
| `assertAll("title", () -> ..., () -> ...)` | runs every check and reports every failure | validating a whole object |
| `assertTimeout(Duration, () -> ...)` | that a block finishes within a duration | a local SLA |

Every assertion also has a variant with a message as the last argument: `assertEquals(200, status, "status code for GET /books")`. If the message is expensive to build (for example, you serialise the whole response), use a `Supplier<String>`: `() -> "response: " + body`. The message is built only if the assertion fails.

### 3.2 The order trap: expected, then actual

The first rule, which almost everyone breaks at the beginning: **in JUnit, the expected value comes first**.

![Fig. 7 — The order trap: assertEquals(expected, actual)](/images/sessions/java-kotlin-for-testing/jk_s5_en/fig07_order_trap.png)

*Fig. 7 — The order trap: assertEquals(expected, actual):*

- **Correct:** `assertEquals(200, response.statusCode())` gives the message `expected: <200> but was: <500>`. The message says clearly that the server answered wrongly.
- **Swapped:** `assertEquals(response.statusCode(), 200)` gives `expected: <500> but was: <200>`. The colleague reading the report at 2 a.m. will think the test expects 500.
- **AssertJ and Kotest** avoid the problem: they always start with the actual value (`assertThat(actual)`, `actual shouldBe expected`).

### 3.3 Assertions in action (and their failures)

The example below has two tests that pass and two that fail on purpose, so you can see what failure messages look like.

```java
package eu.qualiadept.jvm.s5;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

class AssertionsDemoTest {

    private final PriceCalculator calc = new PriceCalculator();

    @Test
    void discountIsApplied() {
        assertEquals(new BigDecimal("80.00"), calc.withDiscount(new BigDecimal("100"), 20));
    }

    @Test
    void bigDecimalComparesScaleToo() {
        assertEquals(new BigDecimal("80"), calc.withDiscount(new BigDecimal("100"), 20),
                "80 and 80.00 are not equal for BigDecimal.equals()");
    }

    @Test
    void invalidDiscountThrows() {
        IllegalArgumentException e = assertThrows(IllegalArgumentException.class,
                () -> calc.withDiscount(new BigDecimal("100"), 101));
        assertEquals("Invalid discount: 101%", e.getMessage());
    }

    @Test
    void cartSummary() {
        assertAll("cart summary",
                () -> assertEquals(3, 2 + 1),
                () -> assertEquals("RON", "EUR", "currency"),
                () -> assertTrue(false, "the coupon should be active"));
    }
}
```

```text
└─ AssertionsDemoTest
   ├─ bigDecimalComparesScaleToo() ✘ 80 and 80.00 are not equal for BigDecimal.equals() ==> expected: <80> but was: <80.00>
   ├─ cartSummary() ✘ cart summary (2 failures)
	org.opentest4j.AssertionFailedError: currency ==> expected: <RON> but was: <EUR>
	org.opentest4j.AssertionFailedError: the coupon should be active ==> expected: <true> but was: <false>
   ├─ discountIsApplied() ✔
   ├─ invalidDiscountThrows() ✔
Tests run: 4, Failures: 2, Errors: 0, Skipped: 0
```

What the output teaches us:

1. **`BigDecimal` compares the scale too.** `new BigDecimal("80")` and `new BigDecimal("80.00")` have the same value, but `equals()` says they are different, because the number of decimals differs. In price tests, compare with the same scale (`"80.00"`) or use `compareTo` (AssertJ has `isEqualByComparingTo`).
2. **`assertThrows` returns the exception.** That way you can check the message too, not just the type. A test that checks only the type also passes when the exception is thrown for a different reason.
3. **`assertAll` reports every failure at once:** here, 2 out of 3. With plain assertions you would only have learnt about the first.

![Fig. 8 — Plain assertions vs. assertAll / assertSoftly](/images/sessions/java-kotlin-for-testing/jk_s5_en/fig08_assertall.png)

*Fig. 8 — Plain assertions vs. assertAll / assertSoftly:*

- **Plain assertions** stop at the first failure. The checks after it don't even run.
- **`assertAll` (JUnit 5) and `assertSoftly` (Kotest)** run every check and report all of them.
- **When to use them:** when you check several fields of the same object (an API response, a form). To fix things, you want the complete list.

#### 💡 QualiAdept Analogy: "The car inspector who stops at the first problem"

Imagine a roadworthiness inspector who sees that one headlight doesn't work, stops the inspection and sends you home. You fix the headlight, come back and learn that the brakes have a problem too. Then you come back a third time for the tyres. `assertAll` is the inspector who checks everything and gives you the complete list at the end.

### 3.4 AssertJ: fluent assertions for Java

AssertJ is the assertion library many Java automation teams prefer. You start with `assertThat(actualValue)`, then chain checks specific to that type. IntelliJ only suggests the methods that make sense for that type.

```java
package eu.qualiadept.jvm.s5;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class AssertJDemoTest {

    @Test
    void fluentChecks() {
        List<String> roles = List.of("ADMIN", "QA");
        assertThat(roles).hasSize(2).contains("QA").doesNotContain("GUEST");
        assertThat("Bearer eyJhbGciOi.abc").startsWith("Bearer ").contains(".");
        assertThat(new BigDecimal("80.00")).isEqualByComparingTo("80");
    }

    @Test
    void messageWithDescription() {
        assertThat(List.of("ADMIN", "QA"))
                .as("roles of user ana@qualiadept.eu")
                .contains("GUEST");
    }

    @Test
    void exceptionIsCheckedFluently() {
        assertThatThrownBy(() -> new PriceCalculator().withDiscount(new BigDecimal("-1"), 10))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Invalid price");
    }
}
```

```text
└─ AssertJDemoTest
   ├─ exceptionIsCheckedFluently() ✔
   ├─ fluentChecks() ✔
   ├─ messageWithDescription() ✘ [roles of user ana@qualiadept.eu] 
Expecting ArrayList:
  [ADMIN, QA]
to contain:
  [GUEST]
but could not find the following element(s):
  [GUEST]
Tests run: 3, Failures: 1, Errors: 0, Skipped: 0
```

- **`.as("...")`** adds context to the message, here the user's e-mail. It is the cheapest way to make a failure report easy to investigate.
- **`isEqualByComparingTo("80")`** solves the `BigDecimal` trap from the previous section.
- **`assertThatThrownBy`** checks the type and the message of the exception in a single sentence.
- **A note on the output:** the real AssertJ message shows list elements in quotes (`["ADMIN", "QA"]`); our mini-runner shows them without quotes, but the structure of the message is the same.

### 3.5 Kotest: matchers and `assertSoftly`

In Kotlin, Kotest offers infix matchers that read almost like an English sentence. For "soft assertions" there is `assertSoftly`.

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

    test("the discount is applied") {
        calc.withDiscount(BigDecimal("100"), 20) shouldBe BigDecimal("80.00")
    }

    test("BigDecimal compares the scale too") {
        calc.withDiscount(BigDecimal("100"), 20) shouldBe BigDecimal("80")
    }

    test("an invalid discount throws") {
        val e = shouldThrow<IllegalArgumentException> {
            calc.withDiscount(BigDecimal("100"), 101)
        }
        e.message shouldBe "Invalid discount: 101%"
    }

    test("cart summary (soft)") {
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
   ├─ the discount is applied ✔
   ├─ BigDecimal compares the scale too ✘ expected:<80> but was:<80.00>
   ├─ an invalid discount throws ✔
   ├─ cart summary (soft) ✘ The following 2 assertions failed:
1) expected:<"RON"> but was:<"EUR">
2) Collection should contain element <"QA"> but did not; listing elements [ADMIN]
Tests run: 4, Failures: 2, Errors: 0, Skipped: 0
```

- **`shouldBe`** uses `equals()`, so the `BigDecimal` trap exists here too.
- **`shouldThrow<T> { }`** returns the exception, exactly like `assertThrows` in JUnit.
- **`assertSoftly { }`** collects every failure in the block: here, 2 out of 3.
- **Collection matchers** (`shouldContain`, `shouldHaveSize`, `shouldBeEmpty`) give messages that list the contents of the collection.

![Fig. 9 — The same check in three styles](/images/sessions/java-kotlin-for-testing/jk_s5_en/fig09_three_styles.png)

*Fig. 9 — The same check in three styles:*

- **JUnit 5 Assertions:** built into the framework, simple, no extra dependency.
- **AssertJ:** fluent, with type-specific checks and rich messages.
- **Kotest matchers:** idiomatic in Kotlin, they read like a sentence.

#### ⚔️ Compare Java vs. Kotlin

| Check | ☕ JUnit 5 | ☕ AssertJ | 🟣 Kotest |
|---|---|---|---|
| Equality | `assertEquals(e, a)` | `assertThat(a).isEqualTo(e)` | `a shouldBe e` |
| Exception | `assertThrows(X.class, () -> f())` | `assertThatThrownBy(() -> f()).isInstanceOf(X.class)` | `shouldThrow<X> { f() }` |
| Several checks | `assertAll(...)` | `SoftAssertions.assertSoftly(s -> ...)` | `assertSoftly { ... }` |
| Context in the message | last argument: `"message"` | `.as("context")` | `withClue("context") { ... }` |
| Collections | `assertIterableEquals` | `.contains(...)`, `.hasSize(n)` | `shouldContain`, `shouldHaveSize` |

#### 🕵️ The Tester's Eye: a good failure message answers three questions

When a test fails in CI, the report should tell you on its own: **what** you were checking, **what** you expected and **what** you got. JUnit gives you the last two automatically. You add the first one yourself, through the message, `.as()` or `withClue()`. The difference is obvious:

- `expected: <true> but was: <false>` says nothing;
- `the BLACKFRIDAY coupon should be active for ana@qualiadept.eu ==> expected: <true> but was: <false>` says everything.

### 3.6 `kotlin.test` and JUnit assertions from Kotlin

If you use JUnit 5 in Kotlin, you have two families of assertions: the ones in `org.junit.jupiter.api` (including `assertThrows<T>` with a reified type and `assertAll` for Kotlin lambdas) and the standard library `kotlin.test` (`assertEquals`, `assertFailsWith<T>`, `assertNotNull`). Both work. What matters is to pick one and use it everywhere in the project.

```kotlin
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import org.junit.jupiter.api.Test
import java.math.BigDecimal

class KotlinTestStyleTest {
    private val calc = PriceCalculator()

    @Test
    fun `21 percent VAT`() {
        assertEquals(BigDecimal("121.00"), calc.withVat(BigDecimal("100.00")))
    }

    @Test
    fun `a negative price is rejected`() {
        val e = assertFailsWith<IllegalArgumentException> {
            calc.withDiscount(BigDecimal("-5"), 10)
        }
        assertEquals("Invalid price: -5", e.message)
    }
}
```

#### 🧪 Reflection Exercise

Take a JSON response from an API you test often: a user, an order. Write down 5 checks you would put inside an `assertAll`. Which of them should stop the test immediately, before the others (for example, the status code or an empty body)?


---

### ⚡ Mini-Lab Ch. 3: Null-Safe Fluent Assertion (checkContains)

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

## **Chapter 4: Parameterized tests – one test, lots of data 🔁**

**🧠 Perspective**

In the QA Manual Masterclass (Session 5) you learnt the black-box techniques: equivalence partitioning and boundary value analysis. There you wrote them in a table. Here the table becomes code: a single parameterized test receives one row of data per execution, and the report shows every row separately.

### 4.1 From copy-paste to `@ParameterizedTest`

Without parameterization you would write `discount0()`, `discount15()`, `discount100()`… ten almost identical methods. Every time the API changes, you edit all ten. With `@ParameterizedTest` you have a single method and a data source. You need the `junit-jupiter-params` module for this, which is already included in the `junit-jupiter` dependency.

![Fig. 10 — One parameterized test = many executions](/images/sessions/java-kotlin-for-testing/jk_s5_en/fig10_parameterized.png)

*Fig. 10 — One parameterized test = many executions:*

- **One method, several rows of data:** each row becomes a separate execution in the report.
- **When a row fails,** you know exactly which one: `[2] 100.00, 15 → 85.00`.
- **The main sources in JUnit 5:** `@ValueSource`, `@CsvSource`, `@CsvFileSource`, `@MethodSource`, `@EnumSource`, `@NullAndEmptySource`.
- **In Kotest,** the same thing is done with `withData(...)`.

### 4.2 Data sources in JUnit 5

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

    @ParameterizedTest(name = "HTTP {0} is a success")
    @ValueSource(ints = {200, 201, 204, 299})
    void successCodes(int code) {
        assertTrue(Http.isSuccess(code));
    }

    @ParameterizedTest(name = "{0} lei with {1}% → {2} lei")
    @CsvSource({
            "100.00,   0, 100.00",
            "100.00,  15,  85.00",
            "199.99,  15, 169.99",
            "  4.55, 100,   0.00"
    })
    void discounts(BigDecimal price, int percent, BigDecimal expected) {
        assertEquals(expected, calc.withDiscount(price, percent));
    }

    static Stream<Arguments> invalidInputs() {
        return Stream.of(
                Arguments.of(new BigDecimal("-0.01"), 10),
                Arguments.of(new BigDecimal("10"), 101),
                Arguments.of(new BigDecimal("10"), -1));
    }

    @ParameterizedTest(name = "[{index}] price={0}, discount={1}% → exception")
    @MethodSource("invalidInputs")
    void rejectsInvalidInputs(BigDecimal price, int percent) {
        assertThrows(IllegalArgumentException.class, () -> calc.withDiscount(price, percent));
    }
}
```

```text
└─ ParametrizedDemoTest
   ├─ discounts()
   │  ├─ 100.00 lei with 0% → 100.00 lei ✔
   │  ├─ 100.00 lei with 15% → 85.00 lei ✔
   │  ├─ 199.99 lei with 15% → 169.99 lei ✔
   │  ├─ 4.55 lei with 100% → 0.00 lei ✔
   ├─ rejectsInvalidInputs()
   │  ├─ [1] price=-0.01, discount=10% → exception ✔
   │  ├─ [2] price=10, discount=101% → exception ✔
   │  ├─ [3] price=10, discount=-1% → exception ✔
   ├─ successCodes()
   │  ├─ HTTP 200 is a success ✔
   │  ├─ HTTP 201 is a success ✔
   │  ├─ HTTP 204 is a success ✔
   │  ├─ HTTP 299 is a success ✔
Tests run: 11, Failures: 0, Errors: 0, Skipped: 0
```

- **`@ValueSource(ints = {...})`:** a single simple parameter (`int`, `String`, `long`, `double`…).
- **`@CsvSource`:** several parameters per row, separated by commas. JUnit automatically converts the text to the parameter type, including `BigDecimal`. Leading and trailing spaces are removed. An empty value means `null`, and `''` means an empty string.
- **`@MethodSource("methodName")`:** a `static` method that returns a `Stream<Arguments>`. You use it when the data are complex objects or are computed.
- **`name = "..."`:** controls how each execution appears in the report. `{0}`, `{1}` are the arguments, `{index}` is the row number.

Other useful sources you will come across:

```java
@ParameterizedTest
@NullAndEmptySource
@ValueSource(strings = {"  ", "\t"})
void blankTokenIsRejected(String token) {
    assertThrows(IllegalArgumentException.class, () -> AuthHeader.bearer(token));
}

@ParameterizedTest
@EnumSource(value = Role.class, names = {"ADMIN", "QA"})
void privilegedRolesSeeTheReports(Role role) {
    assertTrue(Permissions.canSeeReports(role));
}

@ParameterizedTest(name = "{0}: {1} → {2}")
@CsvFileSource(resources = "/data/discounts.csv", numLinesToSkip = 1)
void discountsFromFile(String scenario, BigDecimal price, int percent, BigDecimal expected) {
    assertEquals(expected, new PriceCalculator().withDiscount(price, percent));
}
```

### 4.3 Boundary values, turned into data

The rule "the discount is between 0 and 100%" has two edges. The boundary value technique says to test each edge and its neighbours.

![Fig. 11 — Boundary values for the percentage discount](/images/sessions/java-kotlin-for-testing/jk_s5_en/fig11_bva.png)

*Fig. 11 — Boundary values for the percentage discount:*

- **Invalid:** −1 and 101 must throw an exception.
- **Valid at the edge:** 0 and 100 (plus 1 and 99, if you use the three-value variant).
- **One value from the middle** (50) is enough for the whole valid equivalence class.
- **The test with 100** catches the classic mistake of writing `>` as `>=`. We will see it in Chapter 6.

### 4.4 Parameterization in Kotest: `withData`

In Kotest, parameterized tests are written with `withData`, from the `kotest-framework-datatest` module. The data can be simple values, `Pair`s or, most readably, `data class`es. The name of each test is generated from `toString()`, and for data classes that means every field.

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

    context("successful HTTP codes") {
        withData(200, 201, 204, 299) { code ->
            isSuccess(code) shouldBe true
        }
    }

    context("valid discounts") {
        withData(
            DiscountCase("100.00", 0, "100.00"),
            DiscountCase("100.00", 15, "85.00"),
            DiscountCase("199.99", 15, "169.99"),
            DiscountCase("4.55", 100, "0.00"),
        ) { (price, percent, expected) ->
            calc.withDiscount(BigDecimal(price), percent) shouldBe BigDecimal(expected)
        }
    }

    context("invalid inputs") {
        withData(
            nameFn = { "price=${it.first}, discount=${it.second}% → exception" },
            listOf("-0.01" to 10, "10" to 101, "10" to -1)
        ) { (price, percent) ->
            shouldThrow<IllegalArgumentException> { calc.withDiscount(BigDecimal(price), percent) }
        }
    }
})
```

```text
└─ DiscountSpec
   ├─ successful HTTP codes -- 200 ✔
   ├─ successful HTTP codes -- 201 ✔
   ├─ successful HTTP codes -- 204 ✔
   ├─ successful HTTP codes -- 299 ✔
   ├─ valid discounts -- DiscountCase(price=100.00, percent=0, expected=100.00) ✔
   ├─ valid discounts -- DiscountCase(price=100.00, percent=15, expected=85.00) ✔
   ├─ valid discounts -- DiscountCase(price=199.99, percent=15, expected=169.99) ✔
   ├─ valid discounts -- DiscountCase(price=4.55, percent=100, expected=0.00) ✔
   ├─ invalid inputs -- price=-0.01, discount=10% → exception ✔
   ├─ invalid inputs -- price=10, discount=101% → exception ✔
   ├─ invalid inputs -- price=10, discount=-1% → exception ✔
Tests run: 11, Failures: 0, Errors: 0, Skipped: 0
```

- **`withData(200, 201, 204, 299)`** is the equivalent of `@ValueSource`.
- **With a `data class`**, destructuring `(price, percent, expected)` makes the body of the test very readable.
- **`nameFn`** controls the names of the tests, exactly like `name = "..."` in JUnit.
- **`context("...")`** groups the data into scenarios in the report.

#### ⚔️ Compare Java vs. Kotlin

| Need | ☕ JUnit 5 | 🟣 Kotest |
|---|---|---|
| Simple values | `@ValueSource(ints = {...})` | `withData(1, 2, 3) { }` |
| A data table | `@CsvSource({...})` | `withData(DataClass(...), ...)` |
| Computed data / objects | `@MethodSource` + `Stream<Arguments>` | any Kotlin list: `withData(list) { }` |
| Name of the execution | `name = "{0} → {1}"` | `nameFn = { ... }` or `toString()` |
| Null / empty values | `@NullAndEmptySource` | `withData(null, "") { }` |

#### 🕵️ The Tester's Eye: test data is code too

A `@CsvSource` with 40 rows and no explanation is hard to maintain. Three simple rules help:

- **Put the intent in the name**, not just the values: `name = "{0}: {1}% → {2}"`, with a first "scenario" column (`"upper boundary"`, `"zero price"`).
- **Keep one row per equivalence class and per edge.** 40 rows from the same class don't increase coverage, only the run time.
- **Move large tables into files** (`@CsvFileSource`), versioned in Git. The business analyst can review them without reading Java.

#### 🧪 Reflection Exercise

The password validation rule in hapifyMe requires at least 8 characters, one digit and one capital letter. Build a `@CsvSource` table of at most 6 rows that covers every equivalence class and the 8-character edge. Which row would you be missing if you tested only valid passwords?


---

### ⚡ Mini-Lab Ch. 4: Boundary Value Analysis (isValidBoundaryAge)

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

## **Chapter 5: Tags, disabled tests and running with Maven Surefire 🏷️**

**🧠 Perspective**

A real suite has hundreds or thousands of tests. You don't run all of them on every commit: before a deploy you want a two-minute "smoke", at night you run the full regression, and you isolate slow or environment-dependent tests. Tags, disabling and assumptions are the tools that control what runs, without changing the test code. The idea is the same as the markers in the Python for Test Automation course (Session 5).

### 5.1 `@Tag`, `@Disabled` and assumptions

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
    void fullCatalog() {
        assertTrue(Http.isSuccess(206));
    }

    @Test
    @Disabled("BUG-142: sorting by price is wrong on staging")
    void sortByPrice() {
    }

    @Test
    void onlyOnStaging() {
        assumeTrue("staging".equals(System.getProperty("env", "local")), "runs only with -Denv=staging");
        assertTrue(Http.isSuccess(200));
    }
}
```

The full run (`mvn test`):

```text
└─ CatalogTest
   ├─ fullCatalog() ✔
   ├─ healthCheck() ✔
   ├─ onlyOnStaging() ■ Assumption failed: runs only with -Denv=staging
   ├─ sortByPrice() ↷ BUG-142: sorting by price is wrong on staging
Tests run: 3, Failures: 0, Errors: 0, Skipped: 2
```

Running only the `smoke` tests (`mvn test -Dgroups=smoke`):

```text
└─ CatalogTest
   ├─ healthCheck() ✔
Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
```

- **`@Tag("api")` on the class** applies to every method. `@Tag("smoke")` on a method is added to it.
- **`@Disabled("reason")`** skips the test and shows the reason in the report. Always write the reason and the bug ID, otherwise the disabled test becomes a forgotten grave.
- **`assumeTrue(...)`** aborts the test (*aborted*), it does not fail it. It suits environment conditions: run only on staging, only with a certain browser, only if the external service is available.
- **In the Surefire report,** disabled and aborted tests both appear under `Skipped`.

### 5.2 Maven Surefire: running what you want

Surefire is the Maven plugin that runs the tests in the `test` phase. The commands you will use every day:

| Command | What it does |
|---|---|
| `mvn test` | compiles and runs every test |
| `mvn test -Dtest=PriceCalculatorTest` | a single class |
| `mvn test -Dtest=PriceCalculatorTest#discounts` | a single method (including every parameterized execution) |
| `mvn test -Dgroups=smoke` | only the tests tagged `smoke` |
| `mvn test -DexcludedGroups=slow` | everything except the `slow` tests |
| `mvn test -Dgroups="smoke & api"` | a tag expression: both tags |
| `mvn test -Dsurefire.rerunFailingTestsCount=2` | retries failed tests at most 2 times (see Chapter 6) |
| `mvn -pl kotlin-tests test` | only the Kotlin module of the multi-module project |

![Fig. 12 — Tags: choose what you run without changing the code](/images/sessions/java-kotlin-for-testing/jk_s5_en/fig12_tags.png)

*Fig. 12 — Tags: choose what you run without changing the code:*

- **`-Dgroups=smoke`** selects only the tests tagged `smoke`.
- **`-DexcludedGroups=slow`** runs everything except the slow tests.
- **Tags are compared exactly:** `smoke` does not select `smoke-ui`. This is exactly what you implement in Challenge 4.

So you don't have to type the parameters every time, you can set them in `pom.xml` and still override them from the command line:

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

Reports are written to `target/surefire-reports/`: one `.txt` file and one `.xml` file (JUnit XML format) per class. The XML format is the one Jenkins, GitLab and GitHub Actions read. In Session 8 we will turn it into an Allure report.

At the end, in the console, you will see a summary like this:

```text
[INFO] Tests run: 3, Failures: 0, Errors: 0, Skipped: 2
[INFO] BUILD SUCCESS
```

The difference between **Failure** and **Error** matters during triage:

- **Failure:** an assertion failed. The code did something other than you expected.
- **Error:** the test threw an unexpected exception (`NullPointerException`, a timeout). Often it is a problem with the environment or with the test itself.

### 5.3 Tags in Kotest

In Kotest, a tag is an object, and tests are configured with `.config(...)`. Filtering uses the `kotest.tags` system property.

```kotlin
import io.kotest.core.Tag
import io.kotest.core.spec.style.FunSpec
import io.kotest.matchers.shouldBe

object Smoke : Tag()
object Slow : Tag()

class CatalogSpec : FunSpec({

    tags(ApiTag)                                   // tag for the whole spec

    test("health check").config(tags = setOf(Smoke)) {
        isSuccess(200) shouldBe true
    }

    test("full PDF export").config(tags = setOf(Slow)) {
        // ...
    }

    test("sort by price").config(enabled = false) {
        // BUG-142 – disabled until the fix
    }
})

object ApiTag : Tag()
```

```bash
mvn test -Dkotest.tags=Smoke
mvn test -Dkotest.tags='!Slow'
mvn test -Dkotest.tags='Smoke & ApiTag'
```

#### ⚔️ Compare Java vs. Kotlin

| Need | ☕ JUnit 5 | 🟣 Kotest |
|---|---|---|
| Marking | `@Tag("smoke")` | `object Smoke : Tag()` + `.config(tags = setOf(Smoke))` |
| Disabling | `@Disabled("reason")` | `.config(enabled = false)` or `xtest("...")` |
| Environment condition | `assumeTrue(...)`, `@EnabledIfSystemProperty` | `.config(enabledIf = { ... })` |
| Filtering | `-Dgroups=smoke` / `-DexcludedGroups=slow` | `-Dkotest.tags='Smoke & !Slow'` |
| Maximum time | `@Timeout(5)` | `.config(timeout = 5.seconds)` |

#### 🕵️ The Tester's Eye: a disabled test is a debt, not a solution

Every `@Disabled` hides an unanswered question: is the bug in the application or in the test? Keep a team rule: no `@Disabled` without a ticket ID in the reason, and every sprint someone reviews the list (`grep -rn "@Disabled" src/test`). A test disabled for 6 months no longer tests anything, but it still gives the impression of coverage.

#### 🧪 Reflection Exercise

You have 1,200 tests. 40 are `smoke`, 300 are `slow` (over 10 seconds each), and 25 need an external service that isn't always up. What do you run on every pull request, what do you run at night, and how do you mark the 25 tests so they don't block the pipeline?


---

### ⚡ Mini-Lab Ch. 5: Surefire Excluded Tags Filter (shouldRunTest)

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

## **Chapter 6: The QualiAdept Decision Matrix, The Tester's Eye & AI Guardrails 🧭**

**🧠 Perspective**

We have learnt the tools. Two engineering questions remain: **which one** do I choose for my project, and **how do I know my tests actually catch defects**? The second question has become urgent since a good share of tests are generated with the help of AI: an assistant quickly writes dozens of tests that pass, but "green" does not mean "verified".

### 6.1 The QualiAdept Decision Matrix

| Your situation | Recommendation | Why |
|---|---|---|
| Existing Java project, Java team | **JUnit 5 + AssertJ** | the industry standard; AssertJ gives much better messages than the basic assertions |
| New Kotlin module, a team that loves Kotlin | **Kotest** (FunSpec / StringSpec) + matchers | idiomatic, very readable `withData` and `assertSoftly` |
| Mixed Java + Kotlin project, same team | **JUnit 5 in both modules**, possibly with Kotest matchers in Kotlin | one framework to learn, the same reports, the same tags |
| Old JUnit 4 tests | **JUnit 5 + Vintage**, gradual migration | you run everything on the same platform while you migrate |
| You need lots of test data | `@ParameterizedTest` / `withData`, with CSV files for big tables | one test, lots of data, a separate report per row |
| You validate objects with many fields (API responses) | `assertAll` / `SoftAssertions` / `assertSoftly` | you see every difference in a single run |

### 6.2 Tests that cannot fail

The most dangerous test is the one that always passes. Three common patterns, especially in AI-generated code:

1. **No assertion.** The test calls the code and ends. It passes as long as no exception appears.
2. **A trivial assertion.** `assertNotNull(result)` on a method that never returns `null`.
3. **An assertion from the same source.** The expected value is computed with the same formula as in the production code (`assertEquals(price * 0.8, calc.discount(price))`), so it reproduces the bug instead of catching it.

To demonstrate, we built a mutant of the calculator: we changed `percent > 100` into `percent >= 100`. It is exactly the kind of one-character mistake a tired human or a hasty AI makes. Then we ran the same two suites on the original code and on the mutant.

```java
package eu.qualiadept.jvm.s5;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

class WeakDiscountTest {
    @Test
    void discount() {
        new PriceCalculator().withDiscount(new BigDecimal("100"), 20);   // no assertion at all!
    }

    @Test
    void bigDiscount() {
        BigDecimal r = new PriceCalculator().withDiscount(new BigDecimal("100"), 99);
        assertNotNull(r);                                                  // next to nothing
    }
}

class StrongDiscountTest {
    private final PriceCalculator calc = new PriceCalculator();

    @Test
    void discount() {
        assertEquals(new BigDecimal("80.00"), calc.withDiscount(new BigDecimal("100"), 20));
    }

    @Test
    void hundredPercentBoundaryIsAccepted() {
        assertEquals(new BigDecimal("0.00"), calc.withDiscount(new BigDecimal("100"), 100));
    }

    @Test
    void aboveHundredPercentIsRejected() {
        assertThrows(IllegalArgumentException.class, () -> calc.withDiscount(new BigDecimal("100"), 101));
    }
}
```

On the original code:

```text
└─ WeakDiscountTest
   ├─ bigDiscount() ✔
   ├─ discount() ✔
└─ StrongDiscountTest
   ├─ aboveHundredPercentIsRejected() ✔
   ├─ discount() ✔
   ├─ hundredPercentBoundaryIsAccepted() ✔
Tests run: 5, Failures: 0, Errors: 0, Skipped: 0
```

On the mutant (`percent >= 100`):

```text
└─ WeakDiscountTest
   ├─ bigDiscount() ✔
   ├─ discount() ✔
└─ StrongDiscountTest
   ├─ aboveHundredPercentIsRejected() ✔
   ├─ discount() ✔
   ├─ hundredPercentBoundaryIsAccepted() ✘ java.lang.IllegalArgumentException: Invalid discount: 100%
Tests run: 5, Failures: 1, Errors: 0, Skipped: 0
```

`WeakDiscountTest` is green in both cases: it cannot tell the correct code from the wrong one. `StrongDiscountTest` catches the mutant through the test at the 100% boundary. Without the boundary value from Chapter 4, the "strong" suite would have missed the defect too.

![Fig. 13 — Mutation testing: it tests your tests](/images/sessions/java-kotlin-for-testing/jk_s5_en/fig13_mutation.png)

*Fig. 13 — Mutation testing: it tests your tests:*

- **A mutation testing tool** (on the JVM: **PIT / pitest**) automatically changes small pieces of the production code: `>` into `>=`, `+` into `-`, `return x` into `return 0`.
- **For every mutant, it runs the tests.** If a test fails, the mutant is "killed". If they all pass, the mutant "survives" and you have found a hole in the suite.
- **The mutation score** tells you how much of the code is really *verified*, not just *executed*. Code coverage (JaCoCo) would have reported 100% for `WeakDiscountTest` too.

The minimal PIT configuration for the Java module, so you can try it yourself:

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
# the HTML report: target/pit-reports/index.html
```

### 6.3 The Tester's Eye & AI Guardrails

An AI assistant can write 20 JUnit or Kotest tests in 30 seconds. That is a real gain, on one condition: you remain the one who decides what "correct" means. Before you accept generated tests, check these rules:

1. **Every test has at least one assertion** about an observable result (a value, an exception, a state), not just "it didn't crash".
2. **Expected values are literals** (`"80.00"`), not recomputed with the production formula.
3. **The edges are covered:** 0, 100, −1, 101, `null`, an empty string, diacritics. AI usually tests the "happy path".
4. **The error message is checked**, not just the exception type.
5. **The tests are independent:** no `static` field changed by one test and read by another.
6. **The name describes the behaviour**, not the method (`a 101% discount is rejected`, not `testWithDiscount2`).
7. **For critical code** (prices, payments, permissions), you also run mutation testing: if a mutant survives, you ask for or write the missing test.

#### 💡 QualiAdept Analogy: "The alarm that is always green"

A smoke detector without a battery never goes off. It looks perfect on the ceiling, but it protects you from nothing. A test without an assertion is the same detector: green on every run, useless on the day of the fire. Mutation testing is the "Test" button on the detector: it simulates a fire so you can see whether it rings.

#### 🕵️ The Tester's Eye: retries hide, they don't fix

`rerunFailingTestsCount` in Surefire and `retry` in Kotest are useful as a safety net for UI tests on an unstable network. However, Surefire marks a test that passes on the second attempt as *flaky*, and that report has to be read, not ignored. A unit test is not allowed to be flaky: it has no network and no browser. If one fails "every now and then", it almost certainly depends on the current time, on the order of the tests, on a `Random` without a seed or on shared state. In Challenge 6 you build a flaky-test detector.

#### 🧪 Reflection Exercise

Ask an AI assistant to generate JUnit 5 tests for `PriceCalculator.withDiscount`. Apply the 7 rules above: how many tests pass all of them? Which mutant would survive the generated suite?


---

### ⚡ Mini-Lab Ch. 6: AI Tautology Detector (detectTautology)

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

## **Chapter 7: Hands-on lab – challenges in Java and Kotlin 💻**

**🧠 Perspective**

All the challenges below are also in the interactive lab on the LMS (the "Java vs. Kotlin" component), with the same IDs, so you can save your progress. Each one is solved twice: once in Java, once in Kotlin. You get the starter code, the table of tests and a hint. The complete solutions are in the Appendix. Every solution was run on real Java 21 and Kotlin 2.0.21, then checked with the LMS test engine.

For each challenge you have two tasks:

1. **Implement the function** until every test in the table passes.
2. **Write the test suite** in the session's Maven project: a JUnit 5 class in Java and a Kotest spec in Kotlin, with a parameterized test (`@CsvSource` / `withData`) that contains exactly the rows of the table. The session's source-code archive already contains these suites, so you can check yourself.

> 💡 Did you know? The interactive compiler on the LMS runs a subset of Java and Kotlin in the browser. That is why the challenge functions only take and return simple types (`int`, `double`, `String`, lists of `String`). The code is still perfectly valid Java and Kotlin, which you can copy straight into IntelliJ.

### Challenge 1: assertEquals's Failure Message

**Scenario:** A colleague wrote assertEquals(response.statusCode(), 200) – with the arguments swapped. The report said “expected: &lt;404&gt; but was: &lt;200&gt;” and the whole team looked for the bug in the wrong place. You build the correct message to see why the order matters.

**Difficulty:** easy · **Concepts:** assertion failure messages · assertEquals(expected, actual) · expected / actual argument order  
**Course material:** Session 5 – Assertions with JUnit 5, AssertJ and Kotest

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

### Challenge 2: Maven Surefire's Summary Line

**Scenario:** In the CI console, after mvn test, your eyes go first to the summary line. “Failures” means a failed assertion (a bug or a wrong test), “Errors” means an unexpected exception (usually the environment or the setup). A senior QA reads them differently.

**Difficulty:** medium · **Concepts:** aggregating results · the Maven Surefire report · the difference between a Failure and an Error  
**Course material:** Session 5 – Running tests with Maven Surefire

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

### Challenge 3: An Assertion with Tolerance for double Values

**Scenario:** The checkout test compared the computed total (0.1 + 0.2) with 0.3 using == and failed on every run, although the application was correct. In floating point, 0.1 + 0.2 is 0.30000000000000004. You write the correct check.

**Difficulty:** medium · **Concepts:** floating-point arithmetic · assertEquals(expected, actual, delta) · Math.abs · tolerance in assertions  
**Course material:** Session 5 – Advanced assertion techniques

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

### Challenge 4: Which Tests Run with -Dgroups=smoke?

**Scenario:** The pull-request pipeline runs only the @Tag("smoke") tests, while the nightly one runs everything. You want to check up front, without starting Maven, which tests -Dgroups=smoke would select.

**Difficulty:** advanced · **Concepts:** filtering tests by @Tag · Stream API: filter + map · substring / indexOf · the partial-match trap  
**Course material:** Session 5 – Tags and selective runs (mvn test -Dgroups=...)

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

### Challenge 5: Final price with a discount (boundary values)

**Scenario:** The online shop applies discount coupons, and bugs always appear at the edges: 0%, 100%, 101%. You work in cents to avoid double rounding surprises. Each parameterised test from the chapter becomes one row of the table here.

**Difficulty:** easy · **Concepts:** @ParameterizedTest · boundary value analysis · Math.round  
**Course material:** Session 5, Chapter 7, Challenge 2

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

### Challenge 6: The flaky-test detector

**Scenario:** After a week of nightly runs, some tests fail “now and then” with no code change. Before adding rerunFailingTestsCount to Surefire, you need to know exactly which ones they are. A test that always fails is not flaky, it is a defect, so you do not report it here.

**Difficulty:** advanced · **Concepts:** flaky tests · rerun · run history  
**Course material:** Session 5, Chapter 7, Challenge 6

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

## **Chapter 8: Recap, conclusions and the practical mission 🎯**

**🧠 Perspective**

You have moved from "I run it and look" to "I run it and the machine tells me". From Session 6 on, every API test you write with RestAssured will use exactly what you learnt here: the lifecycle for the client and the data, soft assertions for responses and parameterized tests for status codes and payloads.

### 8.1 Recap

| Concept | ☕ Java (JUnit 5 / AssertJ) | 🟣 Kotlin (Kotest) | The idea to remember |
|---|---|---|---|
| Test | `@Test void ...()` | `test("...") { }` | one behaviour, one clear name |
| Setup / clean-up | `@BeforeEach`, `@AfterEach` | `beforeTest { }`, `afterTest { }` | every test starts from a known state |
| Once per class | `@BeforeAll static` | `beforeSpec { }` | only for expensive resources |
| Isolation | a new instance per test | one instance per spec | in Kotest you reset the state |
| Equality | `assertEquals(exp, act)` / `assertThat(act).isEqualTo(exp)` | `act shouldBe exp` | order matters in JUnit |
| Exceptions | `assertThrows` / `assertThatThrownBy` | `shouldThrow<T> { }` | check the message too |
| Multiple checks | `assertAll` / `SoftAssertions` | `assertSoftly { }` | every failure at once |
| Parameterization | `@ValueSource`, `@CsvSource`, `@MethodSource` | `withData(...)` | one row = one execution in the report |
| Filtering | `@Tag`, `-Dgroups` | `Tag`, `-Dkotest.tags` | smoke, regression, slow |
| Test quality | PIT (mutation testing) | PIT on bytecode | green ≠ verified |

### 8.2 Conclusions

1. **Automation code needs tests.** An untested helper makes every test that uses it lie.
2. **JUnit 5 is the platform, Jupiter and Kotest are engines.** A single `mvn test` runs them all.
3. **Watch out for isolation:** JUnit creates a new instance per test, Kotest doesn't.
4. **The `expected, actual` order in JUnit** is a trap that AssertJ and Kotest avoid.
5. **`BigDecimal.equals` compares the scale too:** compare prices with the same scale or with `compareTo`.
6. **Parameterized tests turn** equivalence class and boundary value tables directly into code.
7. **A green test is not necessarily a good test:** mutation testing shows you what you don't verify.

### 8.3 The practical mission

In the `qualiadept-java-kotlin-for-testing` project (the session archive):

1. **Write `PriceCalculatorTest`** (Java, JUnit 5 + AssertJ) with:
   - a `@ParameterizedTest` with `@CsvSource` for at least 6 cases (the 4 boundary values plus two values from the middle);
   - a `@MethodSource` for the invalid inputs, which also checks the exception message;
   - a test for `withVat`, with `assertAll` on three prices.
2. **Write `PriceCalculatorSpec`** (Kotlin, Kotest) with the same cases, using `withData` and `assertSoftly`.
3. **Tag** the boundary tests with `boundary` and run only those tests: `mvn test -Dgroups=boundary` for Java, `-Dkotest.tags=Boundary` for Kotlin.
4. **Run PIT** on the Java module. If a mutant survives in `PriceCalculator`, write the test that kills it and note in `README.md` what you added.
5. **Bonus:** convert the Kotest suite to JUnit 5 in Kotlin (`@Test` with backticks, `assertThrows<T>`) and compare the two versions for readability.

## **Bonus Chapter: Three defects a unit test would have caught 📚**

**🧠 Perspective**

Each of the stories below reached millions of people. Not because of a complicated algorithm, but because of a detail that a small unit test, with well-chosen data, would have caught in a few milliseconds.

### B.1 Twitter and the "week-based" year (29 December 2014)

On 29 December 2014, many users of the Twitter app for Android were logged out and could not sign in again for several hours. The cause described publicly by the community: a date format written as `YYYY` instead of `yyyy`. In Java's `SimpleDateFormat` (and in the Unicode standard for date formats), `y` means the calendar year, while `Y` means the ISO "week-based year", which for the last days of December can already be the following year. On 29 December 2014, the code "thought" it was 2015.

![Photo 4 — A calendar: the last days of December are exactly when Y and y differ](/images/sessions/java-kotlin-for-testing/photos/jk_s5_calendar.jpg)

*Photo 4 — A calendar: the last days of December are exactly when Y and y differ. Source: Fluff, Wikimedia Commons, licence CC BY-SA 3.0*

The difference shows up immediately if you format a few late-December dates with both patterns. We ran the program below on Java 21:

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

The output shows one more trap: the "week-based year" also depends on the region. In the US the week starts on Sunday, so 28 December is already "2015". In Romania the week starts on Monday (as in the ISO standard), so "2015" appears from 29 December. A unit test with these dates would have caught the defect:

```java
@ParameterizedTest(name = "{0} formatted with yyyy → {1}")
@CsvSource({"2014-12-28, 2014", "2014-12-29, 2014", "2014-12-31, 2014", "2015-01-01, 2015"})
void calendarYear(String date, String expectedYear) {
    var d = java.time.LocalDate.parse(date);
    var f = java.time.format.DateTimeFormatter.ofPattern("yyyy", java.util.Locale.US);
    assertEquals(expectedYear, d.format(f));
    // with "YYYY" (the week-based year), the first three rows would fail: they would give 2015
}
```

**The lesson for the tester:** boundary values are not only numbers. Dates have edges too: the last week of the year, 29 February, the daylight-saving change, 31 December at 23:59:59. A `@CsvSource` with these dates would have caught the defect.

### B.2 The leap second (30 June 2012)

In the night of 30 June to 1 July 2012, one second was added to the world's atomic clocks: 23:59:60 UTC. Right after it, several large services had problems: Reddit, LinkedIn, Mozilla and others reported servers with the CPU at 100% or frozen applications, mainly on Linux, with Java, Hadoop and Cassandra applications. The reported cause was a problem in the Linux kernel's handling of the extra second, which affected threads using timers. Java was among the most visible victims.

![Photo 5 — The 2012 leap second shown by a clock in Portugal: 00:59:60, i.e. 23:59:60 UTC](/images/sessions/java-kotlin-for-testing/photos/jk_s5_leap_second_2012.jpg)

*Photo 5 — The 2012 leap second, caught on a computer clock in Portugal: time doesn't always flow "normally". Source: Japf, Wikimedia Commons, licence CC BY-SA 3.0*

**The lesson for the tester:** code that depends on the system clock is hard to test and fragile. On the JVM the solution is simple: don't call `Instant.now()` directly, receive a `java.time.Clock` in the constructor instead. In the test you pass a `Clock.fixed(...)` set exactly at the dangerous moment (end of year, 29 February, the daylight-saving change) and check the behaviour. The tests become deterministic, and time edges become ordinary test cases.

```kotlin
class SessionPolicy(private val clock: java.time.Clock) {
    fun isExpired(issuedAt: java.time.Instant, ttlSeconds: Long): Boolean =
        java.time.Instant.now(clock).isAfter(issuedAt.plusSeconds(ttlSeconds))
}

class SessionPolicySpec : FunSpec({
    test("the token expires exactly after the TTL, not earlier") {
        val issued = java.time.Instant.parse("2026-12-31T23:59:00Z")
        val clock = java.time.Clock.fixed(issued.plusSeconds(60), java.time.ZoneOffset.UTC)
        SessionPolicy(clock).isExpired(issued, 60) shouldBe false
        SessionPolicy(java.time.Clock.offset(clock, java.time.Duration.ofSeconds(1))).isExpired(issued, 60) shouldBe true
    }
})
```

### B.3 Debian and the line that "made noise" (2006–2008)

In 2006, a Debian maintainer noticed that the Valgrind tool showed warnings about "uninitialised memory" in OpenSSL. To get rid of the warnings, he commented out two lines of code. One of them was actually adding entropy to the random number generator. The effect was discovered only in May 2008 (CVE-2008-0166): on the affected Debian and Ubuntu systems, the generated cryptographic keys depended practically only on the process ID. That meant only a few tens of thousands of possible keys for each type and size. Every key generated during that period had to be replaced.

**The lesson for the tester:** a change made to "quieten" a tool is not a neutral change. A test that checks the essential property (two keys generated one after the other are different, and the values have a plausible distribution) would have failed right after the patch. In automation too, "I commented out the line that gave a warning" is an alarm signal: ask yourself what behaviour that line was checking.

## **Appendix: Solutions to the challenges 🔑**

Every solution passed on Java 21 (Compiler Explorer), on Kotlin 2.0.21 (Kotlin Playground) and in the LMS test engine. Every piece of starter code fails at least one test, as it should.

### Challenge 1: assertEquals's Failure Message

**Solution – Java:**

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

**Solution – Kotlin:**

```kotlin
fun assertEqualsMessage(expected: Int, actual: Int): String {
    if (expected == actual) {
        return "PASS"
    }
    return "expected: <$expected> but was: <$actual>"
}
```

### Challenge 2: Maven Surefire's Summary Line

**Solution – Java:**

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

**Solution – Kotlin:**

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

### Challenge 3: An Assertion with Tolerance for double Values

**Solution – Java:**

```java
public class Tolerance {
    public static boolean isWithinTolerance(double expected, double actual, double delta) {
        return Math.abs(expected - actual) <= delta;
    }
}
```

**Solution – Kotlin:**

```kotlin
fun isWithinTolerance(expected: Double, actual: Double, delta: Double): Boolean {
    return Math.abs(expected - actual) <= delta
}
```

### Challenge 4: Which Tests Run with -Dgroups=smoke?

**Solution – Java:**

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

**Solution – Kotlin:**

```kotlin
fun filterByTag(tests: List<String>, tag: String): List<String> {
    return tests
        .filter { t -> (t + "#").contains("#" + tag + "#") }
        .map { t -> t.substring(0, t.indexOf("#")) }
}
```

### Challenge 5: Final price with a discount (boundary values)

**Solution – Java:**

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

**Solution – Kotlin:**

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

### Challenge 6: The flaky-test detector

**Solution – Java:**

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

**Solution – Kotlin:**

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
