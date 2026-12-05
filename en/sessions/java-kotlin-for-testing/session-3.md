---
title: "Session 3: Functions, Methods & Error Handling in QA (Java vs. Kotlin)"
description: "Functions, methods, lambdas, checked vs. unchecked exceptions, resilient retry with backoff, and extension functions in Java 21 vs. Kotlin 2.0, with 4 interactive challenges."
---

<script setup>
// jvm-s3-c1
const jvm_s3_c1_title = "Challenge 1: A Retry Mechanism for a Flaky Action"
const jvm_s3_c1_description = "Implement retryUntilSuccess(outcomes, maxAttempts). The outcomes list simulates the result of every attempt (true = the action succeeded). Return the attempt number (starting at 1) on which the action succeeds, without going over maxAttempts. If it does not succeed within the limit, return -1."
const jvm_s3_c1_hint = "Keep an attempt counter and increase it for every element in the loop; if it goes over maxAttempts return -1, and if the element is true return attempt. In Kotlin you can declare maxAttempts: Int = 3 as a default parameter."
const jvm_s3_c1_initialJava = `import java.util.List;

public class RetryHelper {
    // Returns the attempt (from 1) on which the action succeeds,
    // or -1 if it does not succeed within maxAttempts attempts
    public static int retryUntilSuccess(List<Boolean> outcomes, int maxAttempts) {
        // TODO: walk outcomes, count the attempts and respect the maxAttempts limit
        return -1;
    }

    public static void main(String[] args) {
        System.out.println("Succeeded on attempt: " + retryUntilSuccess(List.of(false, false, true), 3));
    }
}`
const jvm_s3_c1_initialKotlin = `// Returns the attempt (from 1) on which the action succeeds,
// or -1 if it does not succeed within maxAttempts attempts
fun retryUntilSuccess(outcomes: List<Boolean>, maxAttempts: Int = 3): Int {
    // TODO: walk outcomes, count the attempts and respect the maxAttempts limit
    return -1
}

fun main() {
    println("Succeeded on attempt: \${retryUntilSuccess(listOf(false, false, true), 3)}")
}`
const jvm_s3_c1_javaSolution = `import java.util.List;

public class RetryHelper {
    public static int retryUntilSuccess(List<Boolean> outcomes, int maxAttempts) {
        int attempt = 0;
        for (boolean ok : outcomes) {
            attempt++;
            if (attempt > maxAttempts) {
                return -1;
            }
            if (ok) {
                return attempt;
            }
        }
        return -1;
    }
}`
const jvm_s3_c1_kotlinSolution = `fun retryUntilSuccess(outcomes: List<Boolean>, maxAttempts: Int = 3): Int {
    var attempt = 0
    for (ok in outcomes) {
        attempt++
        if (attempt > maxAttempts) {
            return -1
        }
        if (ok) {
            return attempt
        }
    }
    return -1
}`
const jvm_s3_c1_tests = [
  {
    "name": "Succeeds on the third of 3 attempts",
    "call": "retryUntilSuccess([false, false, true], 3)",
    "expected": 3
  },
  {
    "name": "Succeeds on the first try",
    "call": "retryUntilSuccess([true, false], 3)",
    "expected": 1
  },
  {
    "name": "Would succeed on the 4th, but the limit is 3",
    "call": "retryUntilSuccess([false, false, false, true], 3)",
    "expected": -1
  },
  {
    "name": "No successful attempt",
    "call": "retryUntilSuccess([false, false], 5)",
    "expected": -1
  },
  {
    "name": "maxAttempts = 1 means no retry",
    "call": "retryUntilSuccess([false, true], 1)",
    "expected": -1
  },
  {
    "name": "Empty list of attempts",
    "call": "retryUntilSuccess([], 3)",
    "expected": -1
  }
]

// jvm-s3-c2
const jvm_s3_c2_title = "Challenge 2: The Log Line for Every Retry"
const jvm_s3_c2_description = "Implement formatRetryLog(action, attempt, maxAttempts, success) that returns exactly \"[RETRY attempt/maxAttempts] action -> OK\" when success is true and \"[RETRY attempt/maxAttempts] action -> FAILED\" otherwise."
const jvm_s3_c2_hint = "First build the status text (\"OK\" or \"FAILED\") with if, then assemble the line. In Kotlin: \"[RETRY $attempt/$maxAttempts] $action -> $status\"."
const jvm_s3_c2_initialJava = `public class RetryLog {
    // Format: "[RETRY <attempt>/<maxAttempts>] <action> -> OK" or "... -> FAILED"
    public static String formatRetryLog(String action, int attempt, int maxAttempts, boolean success) {
        // TODO: pick the status and build the log line
        return "";
    }

    public static void main(String[] args) {
        System.out.println(formatRetryLog("click Save", 2, 3, true));
        System.out.println(formatRetryLog("open Dashboard", 3, 3, false));
    }
}`
const jvm_s3_c2_initialKotlin = `// Format: "[RETRY <attempt>/<maxAttempts>] <action> -> OK" or "... -> FAILED"
fun formatRetryLog(action: String, attempt: Int, maxAttempts: Int, success: Boolean): String {
    // TODO: pick the status and build the line with a String template
    return ""
}

fun main() {
    println(formatRetryLog("click Save", 2, 3, true))
    println(formatRetryLog("open Dashboard", 3, 3, false))
}`
const jvm_s3_c2_javaSolution = `public class RetryLog {
    public static String formatRetryLog(String action, int attempt, int maxAttempts, boolean success) {
        String status = success ? "OK" : "FAILED";
        return "[RETRY " + attempt + "/" + maxAttempts + "] " + action + " -> " + status;
    }
}`
const jvm_s3_c2_kotlinSolution = `fun formatRetryLog(action: String, attempt: Int, maxAttempts: Int, success: Boolean): String {
    var status = "FAILED"
    if (success) {
        status = "OK"
    }
    return "[RETRY $attempt/$maxAttempts] $action -> $status"
}`
const jvm_s3_c2_tests = [
  {
    "name": "Succeeded on the second attempt",
    "call": "formatRetryLog(\"click Save\", 2, 3, true)",
    "expected": "[RETRY 2/3] click Save -> OK"
  },
  {
    "name": "Failed after every attempt",
    "call": "formatRetryLog(\"open Dashboard\", 3, 3, false)",
    "expected": "[RETRY 3/3] open Dashboard -> FAILED"
  },
  {
    "name": "First attempt succeeded",
    "call": "formatRetryLog(\"login\", 1, 5, true)",
    "expected": "[RETRY 1/5] login -> OK"
  },
  {
    "name": "Diacritics in the action name are kept",
    "call": "formatRetryLog(\"apasă Salvează\", 2, 2, false)",
    "expected": "[RETRY 2/2] apasă Salvează -> FAILED"
  }
]

// jvm-s3-c3
const jvm_s3_c3_title = "Challenge 3: The API Host for Each Environment (no NullPointerException)"
const jvm_s3_c3_description = "Implement resolveApiHost(env) that returns the API host of the test environment: \"dev\" -> \"localhost:8080\", \"staging\" -> \"staging.example.com\", \"prod\" -> \"apps.qualiadept.eu\". For null or any other value return \"INVALID\". The value may have spaces at either end."
const jvm_s3_c3_hint = "Check for null BEFORE calling any method (in Java a switch on a null value throws a NullPointerException), then apply trim(). In Java you can use a switch with case \"dev\": return ...; in Kotlin use if / else if (when is not supported yet in the browser lab)."
const jvm_s3_c3_initialJava = `public class EnvConfig {
    // dev / staging / prod -> API host; null or any other value -> "INVALID"
    public static String resolveApiHost(String env) {
        // TODO: check for null, apply trim() and pick the host (switch)
        return "INVALID";
    }

    public static void main(String[] args) {
        System.out.println("staging -> " + resolveApiHost("staging"));
        System.out.println("null -> " + resolveApiHost(null));
    }
}`
const jvm_s3_c3_initialKotlin = `// dev / staging / prod -> API host; null or any other value -> "INVALID"
fun resolveApiHost(env: String?): String {
    // TODO: check for null, apply trim() and pick the host (if / else if)
    return "INVALID"
}

fun main() {
    val staging = resolveApiHost("staging")
    val missing = resolveApiHost(null)
    println("staging -> $staging")
    println("null -> $missing")
}`
const jvm_s3_c3_javaSolution = `public class EnvConfig {
    public static String resolveApiHost(String env) {
        if (env == null) {
            return "INVALID";
        }
        switch (env.trim()) {
            case "dev":
                return "localhost:8080";
            case "staging":
                return "staging.example.com";
            case "prod":
                return "apps.qualiadept.eu";
            default:
                return "INVALID";
        }
    }
}`
const jvm_s3_c3_kotlinSolution = `fun resolveApiHost(env: String?): String {
    if (env == null) {
        return "INVALID"
    }
    val name = env.trim()
    if (name == "dev") {
        return "localhost:8080"
    } else if (name == "staging") {
        return "staging.example.com"
    } else if (name == "prod") {
        return "apps.qualiadept.eu"
    }
    return "INVALID"
}`
const jvm_s3_c3_tests = [
  {
    "name": "dev -> localhost",
    "call": "resolveApiHost(\"dev\")",
    "expected": "localhost:8080"
  },
  {
    "name": "staging",
    "call": "resolveApiHost(\"staging\")",
    "expected": "staging.example.com"
  },
  {
    "name": "prod -> hapifyMe",
    "call": "resolveApiHost(\"prod\")",
    "expected": "apps.qualiadept.eu"
  },
  {
    "name": "Leading and trailing spaces are ignored",
    "call": "resolveApiHost(\"  staging \")",
    "expected": "staging.example.com"
  },
  {
    "name": "null -> INVALID, no NullPointerException",
    "call": "resolveApiHost(null)",
    "expected": "INVALID"
  },
  {
    "name": "Unknown environment -> INVALID",
    "call": "resolveApiHost(\"uat\")",
    "expected": "INVALID"
  },
  {
    "name": "The comparison is case-sensitive",
    "call": "resolveApiHost(\"PROD\")",
    "expected": "INVALID"
  }
]

// jvm-s3-c4
const jvm_s3_c4_title = "Challenge 4: Stable, Flaky or Failed?"
const jvm_s3_c4_description = "Implement classifyRetryOutcome(attemptsUsed, maxAttempts, finalSuccess). Return \"INVALID\" if attemptsUsed < 1 or attemptsUsed > maxAttempts; \"STABLE\" if the test passed on the first attempt; \"FLAKY\" if it passed after several attempts; \"FAILED\" if it never passed."
const jvm_s3_c4_hint = "Validate the arguments first (INVALID), then handle the failure (FAILED); only at the end tell attemptsUsed == 1 (STABLE) apart from the rest (FLAKY)."
const jvm_s3_c4_initialJava = `public class RetryOutcome {
    // INVALID / STABLE / FLAKY / FAILED
    public static String classifyRetryOutcome(int attemptsUsed, int maxAttempts, boolean finalSuccess) {
        // TODO: validate the arguments, then classify the outcome
        return finalSuccess ? "STABLE" : "FAILED";
    }

    public static void main(String[] args) {
        System.out.println(classifyRetryOutcome(1, 3, true));
        System.out.println(classifyRetryOutcome(2, 3, true));
    }
}`
const jvm_s3_c4_initialKotlin = `// INVALID / STABLE / FLAKY / FAILED
fun classifyRetryOutcome(attemptsUsed: Int, maxAttempts: Int, finalSuccess: Boolean): String {
    // TODO: validate the arguments, then classify the outcome
    if (finalSuccess) {
        return "STABLE"
    }
    return "FAILED"
}

fun main() {
    println(classifyRetryOutcome(1, 3, true))
    println(classifyRetryOutcome(2, 3, true))
}`
const jvm_s3_c4_javaSolution = `public class RetryOutcome {
    public static String classifyRetryOutcome(int attemptsUsed, int maxAttempts, boolean finalSuccess) {
        if (attemptsUsed < 1 || attemptsUsed > maxAttempts) {
            return "INVALID";
        }
        if (!finalSuccess) {
            return "FAILED";
        }
        return attemptsUsed == 1 ? "STABLE" : "FLAKY";
    }
}`
const jvm_s3_c4_kotlinSolution = `fun classifyRetryOutcome(attemptsUsed: Int, maxAttempts: Int, finalSuccess: Boolean): String {
    if (attemptsUsed < 1 || attemptsUsed > maxAttempts) {
        return "INVALID"
    }
    if (!finalSuccess) {
        return "FAILED"
    }
    if (attemptsUsed == 1) {
        return "STABLE"
    }
    return "FLAKY"
}`
const jvm_s3_c4_tests = [
  {
    "name": "Passed first time: STABLE",
    "call": "classifyRetryOutcome(1, 3, true)",
    "expected": "STABLE"
  },
  {
    "name": "Passed on the second attempt: FLAKY",
    "call": "classifyRetryOutcome(2, 3, true)",
    "expected": "FLAKY"
  },
  {
    "name": "Passed on the last allowed attempt: FLAKY",
    "call": "classifyRetryOutcome(3, 3, true)",
    "expected": "FLAKY"
  },
  {
    "name": "Never passed: FAILED",
    "call": "classifyRetryOutcome(3, 3, false)",
    "expected": "FAILED"
  },
  {
    "name": "0 attempts: INVALID",
    "call": "classifyRetryOutcome(0, 3, true)",
    "expected": "INVALID"
  },
  {
    "name": "More attempts than the limit: INVALID",
    "call": "classifyRetryOutcome(4, 3, false)",
    "expected": "INVALID"
  }
]

// jvm-s3-ch1
const jvm_s3_ch1_title = "Mini-Lab Ch. 1: Guard Clause for Test Step (buildStepLabel)"
const jvm_s3_ch1_description = "Return \"[STEP] <stepName> (<timeoutSec>s)\". If timeoutSec <= 0, return \"INVALID\"."
const jvm_s3_ch1_hint = "Place if (timeoutSec <= 0) return \"INVALID\" on the first line (guard clause)."
const jvm_s3_ch1_initialJava = `public class StepFormatter {
    public static String buildStepLabel(String stepName, int timeoutSec) {
        // TODO: guard clause pentru timeoutSec <= 0
        return "";
    }

    public static void main(String[] args) {
        System.out.println(buildStepLabel("Click Login", 10));
    }
}`
const jvm_s3_ch1_initialKotlin = `fun buildStepLabel(stepName: String, timeoutSec: Int = 10): String {
    // TODO: guard clause pentru timeoutSec <= 0
    return ""
}

fun main() {
    println(buildStepLabel("Click Login", 10))
}`
const jvm_s3_ch1_javaSolution = `public class StepFormatter {
    public static String buildStepLabel(String stepName, int timeoutSec) {
        if (timeoutSec <= 0) return "INVALID";
        return "[STEP] " + stepName + " (" + timeoutSec + "s)";
    }
}`
const jvm_s3_ch1_kotlinSolution = `fun buildStepLabel(stepName: String, timeoutSec: Int = 10): String {
    if (timeoutSec <= 0) return "INVALID"
    return "[STEP] $stepName (\${timeoutSec}s)"
}`
const jvm_s3_ch1_tests = [
  {
    "name": "Valid step",
    "call": "buildStepLabel(\"Click Login\", 10)",
    "expected": "[STEP] Click Login (10s)"
  },
  {
    "name": "Zero timeout -> INVALID",
    "call": "buildStepLabel(\"Wait\", 0)",
    "expected": "INVALID"
  },
  {
    "name": "Negative timeout -> INVALID",
    "call": "buildStepLabel(\"Wait\", -5)",
    "expected": "INVALID"
  }
]

// jvm-s3-ch2
const jvm_s3_ch2_title = "Mini-Lab Ch. 2: Lambda Filtering (filterByPrefix)"
const jvm_s3_ch2_description = "Return only items starting with prefix using a lambda (.stream().filter(...) in Java / .filter { ... } in Kotlin)."
const jvm_s3_ch2_hint = "Use s.startsWith(prefix)."
const jvm_s3_ch2_initialJava = `import java.util.List;

public class PrefixFilter {
    public static List<String> filterByPrefix(List<String> items, String prefix) {
        // TODO: filtreaza cu lambda elementele care incep cu prefix
        return List.of();
    }

    public static void main(String[] args) {
        System.out.println(filterByPrefix(List.of("api_login", "ui_home", "api_cart"), "api_"));
    }
}`
const jvm_s3_ch2_initialKotlin = `fun filterByPrefix(items: List<String>, prefix: String): List<String> {
    // TODO: filtreaza cu lambda elementele care incep cu prefix
    return listOf()
}

fun main() {
    println(filterByPrefix(listOf("api_login", "ui_home", "api_cart"), "api_"))
}`
const jvm_s3_ch2_javaSolution = `import java.util.List;

public class PrefixFilter {
    public static List<String> filterByPrefix(List<String> items, String prefix) {
        return items.stream()
            .filter(s -> s.startsWith(prefix))
            .toList();
    }
}`
const jvm_s3_ch2_kotlinSolution = `fun filterByPrefix(items: List<String>, prefix: String): List<String> {
    return items.filter { it.startsWith(prefix) }
}`
const jvm_s3_ch2_tests = [
  {
    "name": "Filters api_",
    "call": "filterByPrefix([\"api_login\", \"ui_home\", \"api_cart\"], \"api_\")",
    "expected": [
      "api_login",
      "api_cart"
    ]
  },
  {
    "name": "No match",
    "call": "filterByPrefix([\"ui_home\"], \"db_\")",
    "expected": []
  }
]

// jvm-s3-ch3
const jvm_s3_ch3_title = "Mini-Lab Ch. 3: JVM Exception Classification (classifyErrorType)"
const jvm_s3_ch3_description = "Return \"TEST_FAILURE\" for \"AssertionError\", \"FLAKY_INFRA\" for \"TimeoutException\" or \"ConnectException\", otherwise \"UNEXPECTED\"."
const jvm_s3_ch3_hint = "Compare errorClass with .equals(...) in Java or == in Kotlin."
const jvm_s3_ch3_initialJava = `public class ErrorClassifier {
    public static String classifyErrorType(String errorClass) {
        // TODO: clasifica eroarea de test
        return "UNEXPECTED";
    }

    public static void main(String[] args) {
        System.out.println(classifyErrorType("AssertionError"));
    }
}`
const jvm_s3_ch3_initialKotlin = `fun classifyErrorType(errorClass: String): String {
    // TODO: clasifica eroarea de test
    return "UNEXPECTED"
}

fun main() {
    println(classifyErrorType("AssertionError"))
}`
const jvm_s3_ch3_javaSolution = `public class ErrorClassifier {
    public static String classifyErrorType(String errorClass) {
        if (errorClass.equals("AssertionError")) return "TEST_FAILURE";
        if (errorClass.equals("TimeoutException") || errorClass.equals("ConnectException")) return "FLAKY_INFRA";
        return "UNEXPECTED";
    }
}`
const jvm_s3_ch3_kotlinSolution = `fun classifyErrorType(errorClass: String): String {
    if (errorClass == "AssertionError") return "TEST_FAILURE"
    if (errorClass == "TimeoutException" || errorClass == "ConnectException") return "FLAKY_INFRA"
    return "UNEXPECTED"
}`
const jvm_s3_ch3_tests = [
  {
    "name": "AssertionError -> TEST_FAILURE",
    "call": "classifyErrorType(\"AssertionError\")",
    "expected": "TEST_FAILURE"
  },
  {
    "name": "TimeoutException -> FLAKY_INFRA",
    "call": "classifyErrorType(\"TimeoutException\")",
    "expected": "FLAKY_INFRA"
  },
  {
    "name": "NullPointerException -> UNEXPECTED",
    "call": "classifyErrorType(\"NullPointerException\")",
    "expected": "UNEXPECTED"
  }
]

// jvm-s3-ch4
const jvm_s3_ch4_title = "Mini-Lab Ch. 4: Capped Exponential Backoff (computeBackoffMs)"
const jvm_s3_ch4_description = "Compute the retry delay: attempt=1 -> baseMs, attempt=2 -> baseMs*2, attempt=3 -> baseMs*4, etc., capped at capMs."
const jvm_s3_ch4_hint = "Start with delay = baseMs, double (attempt - 1) times in a loop, then cap at capMs."
const jvm_s3_ch4_initialJava = `public class BackoffCalc {
    public static int computeBackoffMs(int baseMs, int attempt, int capMs) {
        // TODO: dubleaza baseMs la fiecare incercare si plafoneaza la capMs
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(computeBackoffMs(100, 3, 500));
    }
}`
const jvm_s3_ch4_initialKotlin = `fun computeBackoffMs(baseMs: Int, attempt: Int, capMs: Int): Int {
    // TODO: dubleaza baseMs la fiecare incercare si plafoneaza la capMs
    return 0
}

fun main() {
    println(computeBackoffMs(100, 3, 500))
}`
const jvm_s3_ch4_javaSolution = `public class BackoffCalc {
    public static int computeBackoffMs(int baseMs, int attempt, int capMs) {
        int delay = baseMs;
        for (int i = 1; i < attempt; i++) {
            delay = delay * 2;
        }
        if (delay > capMs) return capMs;
        return delay;
    }
}`
const jvm_s3_ch4_kotlinSolution = `fun computeBackoffMs(baseMs: Int, attempt: Int, capMs: Int): Int {
    var delay = baseMs
    for (i in 1 until attempt) {
        delay = delay * 2
    }
    if (delay > capMs) return capMs
    return delay
}`
const jvm_s3_ch4_tests = [
  {
    "name": "Attempt 1 -> 100ms",
    "call": "computeBackoffMs(100, 1, 500)",
    "expected": 100
  },
  {
    "name": "Attempt 3 -> 400ms",
    "call": "computeBackoffMs(100, 3, 500)",
    "expected": 400
  },
  {
    "name": "Attempt 4 capped -> 500ms",
    "call": "computeBackoffMs(100, 4, 500)",
    "expected": 500
  }
]

// jvm-s3-ch5
const jvm_s3_ch5_title = "Mini-Lab Ch. 5: Fluent Normalization Helper (normalizeSelector)"
const jvm_s3_ch5_description = "Trim surrounding whitespace and lowercase the selector. If raw is null, return \"\"."
const jvm_s3_ch5_hint = "Check for null first, then apply .trim().toLowerCase() in Java or .trim().lowercase() in Kotlin."
const jvm_s3_ch5_initialJava = `public class SelectorHelper {
    public static String normalizeSelector(String raw) {
        // TODO: null -> "", altfel trim + lowercase
        return "";
    }

    public static void main(String[] args) {
        System.out.println(normalizeSelector("  #Login-Btn  "));
    }
}`
const jvm_s3_ch5_initialKotlin = `fun normalizeSelector(raw: String?): String {
    // TODO: null -> "", altfel trim + lowercase
    return ""
}

fun main() {
    println(normalizeSelector("  #Login-Btn  "))
}`
const jvm_s3_ch5_javaSolution = `public class SelectorHelper {
    public static String normalizeSelector(String raw) {
        if (raw == null) return "";
        return raw.trim().toLowerCase();
    }
}`
const jvm_s3_ch5_kotlinSolution = `fun normalizeSelector(raw: String?): String {
    if (raw == null) return ""
    return raw.trim().lowercase()
}`
const jvm_s3_ch5_tests = [
  {
    "name": "Trim and lowercase",
    "call": "normalizeSelector(\"  #Login-Btn  \")",
    "expected": "#login-btn"
  },
  {
    "name": "Null -> empty string",
    "call": "normalizeSelector(null)",
    "expected": ""
  }
]

// jvm-s3-ch6
const jvm_s3_ch6_title = "Mini-Lab Ch. 6: Retry Decision Matrix (pickRetryPolicy)"
const jvm_s3_ch6_description = "Return \"RETRY\" only when the operation is idempotent (isIdempotent) AND the error is 5xx (is5xx). Otherwise return \"FAIL_FAST\"."
const jvm_s3_ch6_hint = "Use if (isIdempotent && is5xx) return \"RETRY\"."
const jvm_s3_ch6_initialJava = `public class RetryPolicy {
    public static String pickRetryPolicy(boolean isIdempotent, boolean is5xx) {
        // TODO: RETRY doar pentru operatii idempotente cu 5xx
        return "FAIL_FAST";
    }

    public static void main(String[] args) {
        System.out.println(pickRetryPolicy(true, true));
    }
}`
const jvm_s3_ch6_initialKotlin = `fun pickRetryPolicy(isIdempotent: Boolean, is5xx: Boolean): String {
    // TODO: RETRY doar pentru operatii idempotente cu 5xx
    return "FAIL_FAST"
}

fun main() {
    println(pickRetryPolicy(true, true))
}`
const jvm_s3_ch6_javaSolution = `public class RetryPolicy {
    public static String pickRetryPolicy(boolean isIdempotent, boolean is5xx) {
        if (isIdempotent && is5xx) return "RETRY";
        return "FAIL_FAST";
    }
}`
const jvm_s3_ch6_kotlinSolution = `fun pickRetryPolicy(isIdempotent: Boolean, is5xx: Boolean): String {
    if (isIdempotent && is5xx) return "RETRY"
    return "FAIL_FAST"
}`
const jvm_s3_ch6_tests = [
  {
    "name": "GET + 503 -> RETRY",
    "call": "pickRetryPolicy(true, true)",
    "expected": "RETRY"
  },
  {
    "name": "POST payment + 503 -> FAIL_FAST",
    "call": "pickRetryPolicy(false, true)",
    "expected": "FAIL_FAST"
  },
  {
    "name": "GET + 400 -> FAIL_FAST",
    "call": "pickRetryPolicy(true, false)",
    "expected": "FAIL_FAST"
  }
]

// jvm-s3-ch7
const jvm_s3_ch7_title = "Mini-Lab Ch. 7: AI Guardrails Code Audit (auditCatchBlock)"
const jvm_s3_ch7_description = "Return \"UNSAFE\" if the code snippet contains \"catch (Throwable\" or \"Thread.sleep\", otherwise return \"OK\"."
const jvm_s3_ch7_hint = "Use .contains(...) for both risky patterns."
const jvm_s3_ch7_initialJava = `public class AiCodeAudit {
    public static String auditCatchBlock(String codeSnippet) {
        // TODO: detecteaza catch (Throwable si Thread.sleep
        return "OK";
    }

    public static void main(String[] args) {
        System.out.println(auditCatchBlock("Thread.sleep(3000);"));
    }
}`
const jvm_s3_ch7_initialKotlin = `fun auditCatchBlock(codeSnippet: String): String {
    // TODO: detecteaza catch (Throwable si Thread.sleep
    return "OK"
}

fun main() {
    println(auditCatchBlock("Thread.sleep(3000)"))
}`
const jvm_s3_ch7_javaSolution = `public class AiCodeAudit {
    public static String auditCatchBlock(String codeSnippet) {
        if (codeSnippet.contains("catch (Throwable") || codeSnippet.contains("Thread.sleep")) {
            return "UNSAFE";
        }
        return "OK";
    }
}`
const jvm_s3_ch7_kotlinSolution = `fun auditCatchBlock(codeSnippet: String): String {
    if (codeSnippet.contains("catch (Throwable") || codeSnippet.contains("Thread.sleep")) {
        return "UNSAFE"
    }
    return "OK"
}`
const jvm_s3_ch7_tests = [
  {
    "name": "Thread.sleep -> UNSAFE",
    "call": "auditCatchBlock(\"Thread.sleep(2000);\")",
    "expected": "UNSAFE"
  },
  {
    "name": "catch (Throwable -> UNSAFE",
    "call": "auditCatchBlock(\"catch (Throwable t) {}\")",
    "expected": "UNSAFE"
  },
  {
    "name": "Clean code -> OK",
    "call": "auditCatchBlock(\"catch (IOException e) { throw e; }\")",
    "expected": "OK"
  }
]
</script>

# **Session 3: Functions, Methods & Error Handling in QA (Java vs. Kotlin)**

<CourseProgress :total="8" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/java-kotlin-for-testing/session-3-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View course handbook (PDF)</a>
  <a href="/downloads/java-kotlin-for-testing/session-3-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download source code (ZIP)</a>
</div>


In the first two sessions we learned the "vocabulary" of the JVM: variables, types, null safety, collections. Now we move on to the "grammar": how we package the steps of a test into **reusable functions**, how we give them clear parameters, how we pass behaviour around as a value (lambdas) and, above all, how we react when something **goes wrong**: an element that does not appear, an API that answers with 503, a data file that is missing.

The difference between a fragile test script and a professional framework shows up exactly here. The fragile script fails with a cryptic message at 3 a.m. A good framework tells you exactly *what* failed, *why* and *whether it is worth retrying*. For every concept you will see the code twice, **☕ Java 21** and **🟣 Kotlin 2.0**, and at the end you will build a resilient retry mechanism and a small library of fluent assertions.

> 💡 Did you know? All the examples in this session were compiled and run on a real JVM (Java 21 and Kotlin 2.0.21). The results in the `// →` comments are exactly what the program prints.

## **Chapter 1: The Anatomy of a Method and a Function ⚙️**

**🧠 Perspective**

In Session 1 you wrote `public static void main` and `fun main()`, and in Session 2 you passed lists through `filter` and `map`. All of these were already functions; you just used them without building them. In IT Masterclass (Session 5) we saw that every function call gets a "frame" on the stack (stack frame), with its parameters and local variables. Now we learn to design these frames ourselves: what goes in, what comes out and what promises a function makes to whoever calls it.

### 1.1 Method vs. function: where the code "lives"

In Java, **every** piece of executable code lives in a class. A standalone function is written as a `static` method. In Kotlin, functions can sit directly in the file (*top-level* functions), without a container class.

```java
class Main {
    // A static method: it belongs to the class, not to an object
    static String buildEndpoint(String baseUrl, String path) {
        return baseUrl + "/" + path;
    }

    public static void main(String[] args) {
        String url = buildEndpoint("https://api.qa.ro", "users");
        System.out.println(url); // → https://api.qa.ro/users
    }
}
```

```kotlin
// A top-level function: it needs no class at all
fun buildEndpoint(baseUrl: String, path: String): String {
    return "$baseUrl/$path"
}

fun main() {
    val url = buildEndpoint("https://api.qa.ro", "users")
    println(url) // → https://api.qa.ro/users
}
```

Both versions produce, broadly speaking, **the same bytecode**: the Kotlin compiler puts the top-level function into a hidden class (for a file `Endpoints.kt`, the class is called `EndpointsKt`). That is why, from Java, you can call the Kotlin function as `EndpointsKt.buildEndpoint(...)`.

![Fig. 1 — The anatomy of a Java method and a Kotlin function](/images/sessions/java-kotlin-for-testing/jk_s3_en/fig01_anatomy.png)

*Fig. 1 — The anatomy of a Java method and a Kotlin function:*
- **Order of the elements:** in Java the return type comes *before* the name; in Kotlin it comes *after* the parentheses (`: String`).
- **Modifiers:** `static` in Java; in Kotlin a top-level function does not need it.
- **Expression body:** Kotlin allows `= expression` for one-line functions, with no braces and no `return`.

### 1.2 The return type: `void` vs. `Unit` and the expression body

A function that returns nothing has the type `void` in Java and `Unit` in Kotlin (usually you do not even write it). For short functions, Kotlin has a compact form that is a great fit for test checks:

```java
class Main {
    static boolean isSuccess(int statusCode) {
        return statusCode >= 200 && statusCode <= 299;
    }

    static void logStep(String step) {        // void: returns nothing
        System.out.println("[STEP] " + step);
    }

    public static void main(String[] args) {
        logStep("Checking the status code"); // → [STEP] Checking the status code
        System.out.println(isSuccess(204));  // → true
        System.out.println(isSuccess(302));  // → false
    }
}
```

```kotlin
// Expression body: the return type (Boolean) is inferred automatically
fun isSuccess(statusCode: Int) = statusCode in 200..299

fun logStep(step: String) {                // implicit Unit
    println("[STEP] $step")
}

fun main() {
    logStep("Checking the status code") // → [STEP] Checking the status code
    println(isSuccess(204))             // → true
    println(isSuccess(302))             // → false
}
```

> 💡 Did you know? In Kotlin, `Unit` is a real object (it has exactly one value, `Unit`). That is why a function "with no result" can be put into a list of functions or passed as a parameter just like any other.

### 1.3 Overloading vs. default and named parameters

Say you want a `retry` function that retries an action. Sometimes you want the standard values (3 attempts, 1000 ms pause), sometimes you change them. In Java, the classic solution is **overloading**: several methods with the same name and different parameter lists.

```java
class Main {
    static String retry(String action) {
        return retry(action, 3);                 // delegates with a default value
    }
    static String retry(String action, int count) {
        return retry(action, count, 1000);
    }
    static String retry(String action, int count, long timeoutMs) {
        return action + ": " + count + " attempts, " + timeoutMs + " ms";
    }

    public static void main(String[] args) {
        System.out.println(retry("click Login"));
        // → click Login: 3 attempts, 1000 ms
        System.out.println(retry("click Login", 5));
        // → click Login: 5 attempts, 1000 ms
        System.out.println(retry("click Login", 5, 250));
        // → click Login: 5 attempts, 250 ms
    }
}
```

The problem appears when you want to change **only** the pause and keep the default number of attempts: Java has no `retry(action, timeoutMs)` variant, and if you added one it would clash with `retry(action, count)`, because both take a `String` and a number. This is the "telescoping constructor": more and more variants, harder and harder to read.

In Kotlin, a single function covers every case, through **default parameters** and **named parameters**:

```kotlin
fun retry(action: String, count: Int = 3, timeoutMs: Long = 1000): String =
    "$action: $count attempts, $timeoutMs ms"

fun main() {
    println(retry("click Login"))
    // → click Login: 3 attempts, 1000 ms
    println(retry("click Login", count = 5))
    // → click Login: 5 attempts, 1000 ms
    println(retry("click Login", timeoutMs = 250))
    // → click Login: 3 attempts, 250 ms
    println(retry(timeoutMs = 250, action = "click Login", count = 2))
    // → click Login: 2 attempts, 250 ms
}
```

![Fig. 2 — "Telescoping" overloads vs. default and named parameters](/images/sessions/java-kotlin-for-testing/jk_s3_en/fig02_overloading.png)

*Fig. 2 — "Telescoping" overloads vs. default and named parameters:*
- **Java:** every combination of parameters needs a new method; the "only the pause" combination cannot be expressed without a new name.
- **Kotlin:** a single function, and the caller chooses, by name, what to override.
- **Interoperability:** with the `@JvmOverloads` annotation, the Kotlin compiler automatically generates the overloaded variants for Java code that calls the function.

#### 💡 QualiAdept Analogy: "The pre-filled form"

Think of the order form at a coffee shop. Default parameters are the fields that are already filled in ("size: medium", "milk: regular"). You change only what you care about, and named parameters are the labels of the fields: you write "milk: oat" and nobody confuses the milk with the sugar. Java overloading is more like a menu with ten fixed combinations: if you want one that is not on the list, you have to print another menu.

#### 🕵️ The Tester's Eye: name the parameters explicitly in test data

A call like `createUser("ana", true, false, 3)` tells nothing to whoever reads the test a month from now: what does `true` mean? And `false`? In Kotlin, write `createUser(name = "ana", active = true, admin = false, retries = 3)`. In Java, which has no named parameters, use a **builder** or a configuration object (we build them in Session 4). The practical rule: if a call has two `boolean` values next to each other, it is a bug waiting to happen.

### 1.4 A variable number of arguments: `varargs` and `vararg`

When you do not know in advance how many values a function receives (for example, a test's tags), you use variable arguments. In both languages, inside the function they become an **array**.

```java
import java.util.Arrays;

class Main {
    static String tagTest(String testName, String... tags) {
        return testName + " " + Arrays.toString(tags) + " (" + tags.length + ")";
    }

    public static void main(String[] args) {
        System.out.println(tagTest("test_login"));
        // → test_login [] (0)
        System.out.println(tagTest("test_login", "smoke", "auth"));
        // → test_login [smoke, auth] (2)
        String[] fromConfig = {"regression", "ui"};
        System.out.println(tagTest("test_cart", fromConfig));
        // → test_cart [regression, ui] (2)
    }
}
```

```kotlin
fun tagTest(testName: String, vararg tags: String): String =
    "$testName ${tags.contentToString()} (${tags.size})"

fun main() {
    println(tagTest("test_login"))
    // → test_login [] (0)
    println(tagTest("test_login", "smoke", "auth"))
    // → test_login [smoke, auth] (2)
    val fromConfig = arrayOf("regression", "ui")
    println(tagTest("test_cart", *fromConfig))   // the spread operator: *
    // → test_cart [regression, ui] (2)
}
```

Notice a subtle difference: in Java you can pass a `String[]` directly where `String...` is expected; in Kotlin you must "unpack" the array explicitly with the **spread** operator (`*fromConfig`). Kotlin makes you say clearly that you want the elements, not the array as a single argument.

![Fig. 3 — How variable arguments reach the function](/images/sessions/java-kotlin-for-testing/jk_s3_en/fig03_varargs.png)

*Fig. 3 — How variable arguments reach the function:*
- **At the call:** you write the values separated by commas, any number of them (including zero).
- **Inside the function:** the compiler packs them into an array (`String[]` / `Array<out String>`).
- **The position rule:** the variable parameter must be the last one in Java; in Kotlin it can sit in another position, but then the parameters after it must be passed by name.

### 1.5 Guard clauses and results with several values

A good validation function leaves **as soon as** it finds a problem (the guard clause), instead of nesting ten levels of `if`. And when it must return more than a `boolean` (for example "valid?" and "why not?"), it uses a small, dedicated type: a `record` in Java 21, a `data class` in Kotlin.

```java
class Main {
    record Validation(boolean ok, String reason) {}

    static Validation validatePassword(String pwd) {
        if (pwd == null || pwd.isEmpty())
            return new Validation(false, "password is empty");
        if (pwd.length() < 8)
            return new Validation(false, "fewer than 8 characters");
        if (pwd.chars().noneMatch(Character::isDigit))
            return new Validation(false, "no digit");
        return new Validation(true, "ok");
    }

    public static void main(String[] args) {
        for (String p : new String[]{"", "abc", "abcdefgh", "abcdefg1"}) {
            Validation v = validatePassword(p);
            String quoted = "'" + p + "'";
            System.out.printf("%-10s %-5s %s%n", quoted, v.ok(), v.reason());
        }
        // → ''         false password is empty
        // → 'abc'      false fewer than 8 characters
        // → 'abcdefgh' false no digit
        // → 'abcdefg1' true  ok
    }
}
```

```kotlin
data class Validation(val ok: Boolean, val reason: String)

fun validatePassword(pwd: String?): Validation {
    if (pwd.isNullOrEmpty()) return Validation(false, "password is empty")
    if (pwd.length < 8) return Validation(false, "fewer than 8 characters")
    if (pwd.none { it.isDigit() }) return Validation(false, "no digit")
    return Validation(true, "ok")
}

fun main() {
    for (p in listOf("", "abc", "abcdefgh", "abcdefg1")) {
        val (ok, reason) = validatePassword(p)          // destructuring
        println("%-10s %-5s %s".format("'$p'", ok, reason))
    }
    // → ''         false password is empty
    // → 'abc'      false fewer than 8 characters
    // → 'abcdefgh' false no digit
    // → 'abcdefg1' true  ok
}
```

Two details are worth remembering. First: in Kotlin, after `if (pwd.isNullOrEmpty()) return ...`, the compiler *knows* that `pwd` can no longer be `null` (smart cast), so `pwd.length` compiles without `?.`. Second: the line `val (ok, reason) = ...` is a **destructuring declaration**, possible because a `data class` automatically generates the functions `component1()` and `component2()`. We will use them a lot in Session 4.

### 1.6 Pure functions and hidden state: the enemy of isolated tests

A **pure** function depends only on its parameters and changes nothing outside itself. If you call it twice with the same values, you get the same result. The opposite is a function that reads or modifies a static (global) variable, and that is one of the most frequent causes of tests that "pass on their own but fail in the suite".

```java
class Main {
    static int counter = 0;                       // static, shared state

    static String nextOrderIdImpure() {           // impure: depends on counter
        counter++;
        return "ORD-" + counter;
    }

    static String orderId(int sequence) {         // pure
        return "ORD-" + sequence;
    }

    public static void main(String[] args) {
        System.out.println(nextOrderIdImpure());  // → ORD-1
        System.out.println(nextOrderIdImpure());  // → ORD-2
        System.out.println(orderId(1));           // → ORD-1
        System.out.println(orderId(1));           // → ORD-1
    }
}
```

```kotlin
var counter = 0                                   // file-level state

fun nextOrderIdImpure(): String {
    counter++
    return "ORD-$counter"
}

fun orderId(sequence: Int) = "ORD-$sequence"     // pure

fun main() {
    println(nextOrderIdImpure())  // → ORD-1
    println(nextOrderIdImpure())  // → ORD-2
    println(orderId(1))           // → ORD-1
    println(orderId(1))           // → ORD-1
}
```

The test that checks `nextOrderIdImpure() == "ORD-1"` passes only if it runs **first**. In any other order, it fails. When you see "flaky" in the reports, the first question is: what shared state does the test touch?

#### 🧪 Reflection Exercise

Think about your last test framework (or the one in this course). Find a helper function that takes more than four parameters. What would its call look like in Kotlin, with named parameters? And what would you do in Java to make it just as readable? Also note down a function that reads a global variable: how would you turn it into a pure function?


---

### ⚡ Mini-Lab Ch. 1: Guard Clause for Test Step (buildStepLabel)

<JavaKotlinCompiler
  challenge-id="jvm-s3-ch1"
  :title="jvm_s3_ch1_title"
  :description="jvm_s3_ch1_description"
  :initial-java="jvm_s3_ch1_initialJava"
  :initial-kotlin="jvm_s3_ch1_initialKotlin"
  :java-solution="jvm_s3_ch1_javaSolution"
  :kotlin-solution="jvm_s3_ch1_kotlinSolution"
  :hint="jvm_s3_ch1_hint"
  :test-cases="jvm_s3_ch1_tests"
/>

---

## **Chapter 2: Lambdas and Higher-Order Functions λ**

**🧠 Perspective**

In Session 2 you already wrote `.filter(r -> r.status().equals("FAIL"))` and `.filter { it.status == "FAIL" }`. That `r -> ...` was a **lambda**: a function with no name, passed as an argument. Now we understand what happens behind the scenes and how we build our own functions that take other functions, for example a `step("Login") { ... }` that measures and reports every step of the test, the way Allure and Kotest do.

### 2.1 Lambdas and functional interfaces

Java has no real "function types". A Java lambda is a short implementation of a **functional interface**: an interface with a single abstract method. The `java.util.function` package gives you the most common ones: `Predicate<T>` (returns `boolean`), `Function<T, R>`, `Supplier<T>`, `Consumer<T>`, `Runnable`. Kotlin has native function types: `(Int) -> Boolean`, `() -> String`, `(String) -> Unit`.

```java
import java.util.function.*;

class Main {
    public static void main(String[] args) {
        Predicate<Integer> isServerError = code -> code >= 500;
        Function<String, Integer> length = s -> s.length();
        Supplier<String> token = () -> "Bearer abc";
        Consumer<String> log = msg -> System.out.println("[LOG] " + msg);

        System.out.println(isServerError.test(503));   // → true
        System.out.println(length.apply("Admin"));     // → 5
        log.accept(token.get());                       // → [LOG] Bearer abc
    }
}
```

```kotlin
fun main() {
    val isServerError: (Int) -> Boolean = { code -> code >= 500 }
    val length: (String) -> Int = { it.length }        // it = the single parameter
    val token: () -> String = { "Bearer abc" }
    val log: (String) -> Unit = { msg -> println("[LOG] $msg") }

    println(isServerError(503))   // → true
    println(length("Admin"))      // → 5
    log(token())                  // → [LOG] Bearer abc
}
```

![Fig. 4 — Java functional interfaces and Kotlin function types](/images/sessions/java-kotlin-for-testing/jk_s3_en/fig04_functional_types.png)

*Fig. 4 — Java functional interfaces and Kotlin function types:*
- **Same idea, two notations:** Java's `Predicate<Integer>` corresponds to Kotlin's `(Int) -> Boolean`.
- **The call:** in Java you call the interface's method (`test`, `apply`, `get`, `accept`); in Kotlin you call the lambda directly, like a function.
- **`it`:** when a Kotlin lambda has a single parameter, you can use it without declaring it.

### 2.2 Functions that take functions: the reported test step

A **higher-order function** takes another function as a parameter (or returns one). Here is a `step` helper that prints the start and the end of a step, runs the action it receives and returns its result. It is exactly the mechanism behind `Allure.step(...)`.

```java
import java.util.function.Supplier;

class Main {
    static <T> T step(String name, Supplier<T> action) {
        System.out.println("▶ " + name);
        T result = action.get();
        System.out.println("✔ " + name + " → " + result);
        return result;
    }

    public static void main(String[] args) {
        int status = step("GET /users/42", () -> 200);
        boolean ok = step("Checking the status", () -> status == 200);
        // → ▶ GET /users/42
        // → ✔ GET /users/42 → 200
        // → ▶ Checking the status
        // → ✔ Checking the status → true
    }
}
```

```kotlin
fun <T> step(name: String, action: () -> T): T {
    println("▶ $name")
    val result = action()
    println("✔ $name → $result")
    return result
}

fun main() {
    // A lambda passed as the last parameter can sit outside the parentheses
    val status = step("GET /users/42") { 200 }
    val ok = step("Checking the status") { status == 200 }
    // → ▶ GET /users/42
    // → ✔ GET /users/42 → 200
    // → ▶ Checking the status
    // → ✔ Checking the status → true
}
```

The Kotlin syntax `step("...") { ... }` is called a **trailing lambda**: if the last parameter is a function, the lambda can sit after the parentheses. It looks like a language block (`if`, `for`), and that is why Kotlin is such a good fit for readable test DSLs (Kotest, Ktor, Gradle Kotlin DSL).

![Fig. 5 — The flow of a higher-order function: `step(name, action)`](/images/sessions/java-kotlin-for-testing/jk_s3_en/fig05_step_flow.png)

*Fig. 5 — The flow of a higher-order function: `step(name, action)`:*
- **Step 1:** `step` prints the name of the step, before doing anything else.
- **Step 2:** it calls the lambda it received; only now does the test code run.
- **Step 3:** it reports the result and returns it to the caller, so it can be used further.

### 2.3 Method references: `Class::method` and `::function`

When the lambda only calls an existing function, you can replace it with a **reference**: in Java `Main::isSuccess`, in Kotlin `::isSuccess`.

```java
import java.util.List;

class Main {
    static boolean isSuccess(int code) { return code >= 200 && code <= 299; }

    public static void main(String[] args) {
        List<Integer> codes = List.of(200, 201, 404, 500, 204);
        long ok = codes.stream().filter(Main::isSuccess).count();
        List<String> labels = codes.stream().map(String::valueOf).toList();
        System.out.println(ok + " of " + codes.size());  // → 3 of 5
        System.out.println(labels);
        // → [200, 201, 404, 500, 204]
    }
}
```

```kotlin
fun isSuccess(code: Int) = code in 200..299

fun main() {
    val codes = listOf(200, 201, 404, 500, 204)
    val ok = codes.count(::isSuccess)
    val labels = codes.map(Int::toString)
    println("$ok of ${codes.size}")  // → 3 of 5
    println(labels)                  // → [200, 201, 404, 500, 204]
}
```

### 2.4 Kotlin's scope functions: `apply`, `also`, `let`, `run`

Kotlin has five small functions that take a lambda and "work" with an object: `let`, `run`, `with`, `apply`, `also`. In testing, two are by far the most useful: `apply` (you configure an object and get it back) and `also` (you do something extra, usually a log, without changing the chain). `let` is perfect for values that can be `null`.

```kotlin
class RequestSpec {
    var method = "GET"
    var path = "/"
    val headers = mutableMapOf<String, String>()
}

fun main() {
    val spec = RequestSpec().apply {          // this = the new object
        method = "POST"
        path = "/api/users"
        headers["Content-Type"] = "application/json"
    }.also { println("Built: ${it.method} ${it.path}") }
    // → Built: POST /api/users

    val token: String? = null
    val header = token?.let { "Bearer $it" } ?: "no authentication"
    println(header)                            // → no authentication
    println(spec.headers)
    // → {Content-Type=application/json}
}
```

In Java, the equivalent of `apply` is usually a **builder** with chained methods, which we write in Session 4.

### 2.5 What a lambda can "capture"

A lambda can use variables from the function in which it was written. Here an important difference shows up: Java allows only **effectively final** variables (not modified after initialisation), while Kotlin also allows you to modify them.

```java
// ❌ does not compile
import java.util.List;

class Main {
    public static void main(String[] args) {
        int failures = 0;
        List.of("PASS", "FAIL", "FAIL").forEach(s -> {
            if (s.equals("FAIL")) failures++;   // modified inside the lambda
        });
        System.out.println(failures);
    }
}
```

The Java compiler answers with a clear message:

```text
Main.java:8: error: local variables referenced from a lambda
expression must be final or effectively final
            if (s.equals("FAIL")) failures++;
                                  ^
1 error
```

The idiomatic solution in Java is not a "hack" (a one-element array or an `AtomicInteger`), but an operation that **computes** the result: `count()`. In Kotlin, the version with a modified variable compiles, but even there the functional version is clearer:

```java
import java.util.List;

class Main {
    public static void main(String[] args) {
        List<String> results = List.of("PASS", "FAIL", "FAIL");
        long failures = results.stream().filter(s -> s.equals("FAIL")).count();
        System.out.println(failures); // → 2
    }
}
```

```kotlin
fun main() {
    val results = listOf("PASS", "FAIL", "FAIL")
    var failures = 0
    results.forEach { if (it == "FAIL") failures++ }   // allowed in Kotlin
    println(failures)                                  // → 2
    // the preferred version: compute it directly
    println(results.count { it == "FAIL" })            // → 2
}
```

![Photo 1 — At the "pass" of a restaurant kitchen](/images/sessions/java-kotlin-for-testing/photos/jk_s3_chef.jpg)

*Photo 1 — At the "pass" of a restaurant kitchen, the head chef takes care of the serving ritual (the warm plate, the garnish, the timing), whatever the recipe: exactly the role of a higher-order function. Source: Juan Salvador Fernández Tamayo, Wikimedia Commons, licence CC BY 3.0*

#### 💡 QualiAdept Analogy: "The recipe handed to the chef"

A higher-order function is like a head chef who knows *how* to serve a dish (the warm plate, the garnish, the serving time) but receives the actual *recipe* from you. You hand over the recipe (the lambda), and the chef takes care of the ritual (logging, timing, reporting). In the same way, `step` knows how to report any step, without knowing what the step does.

#### 🕵️ The Tester's Eye: reported steps make the difference in triage

A 60-line test that fails at line 47 with `expected true but was false` forces you to read all the code. The same test, split into `step("Log in")`, `step("Add the product to the cart")`, `step("Check the total")`, tells you from the report, without opening the code, that it failed at "Check the total". That is why Allure, Kotest and Playwright all have a concept of a *step*, and now you know how one is built.

#### 🧪 Reflection Exercise

Write (on paper or in the compiler) a `measure` function that takes an action and returns how long it took, in milliseconds. What type does the parameter have in Java (`Runnable`? `Supplier<T>`?) and what type does it have in Kotlin? What happens if the action throws an exception: do you still print the duration? (The full answer comes in Chapter 3, with `finally`.)


---

### ⚡ Mini-Lab Ch. 2: Lambda Filtering (filterByPrefix)

<JavaKotlinCompiler
  challenge-id="jvm-s3-ch2"
  :title="jvm_s3_ch2_title"
  :description="jvm_s3_ch2_description"
  :initial-java="jvm_s3_ch2_initialJava"
  :initial-kotlin="jvm_s3_ch2_initialKotlin"
  :java-solution="jvm_s3_ch2_javaSolution"
  :kotlin-solution="jvm_s3_ch2_kotlinSolution"
  :hint="jvm_s3_ch2_hint"
  :test-cases="jvm_s3_ch2_tests"
/>

---

## **Chapter 3: Exceptions on the JVM: Checked vs. Unchecked 🛡️**

**🧠 Perspective**

In Session 1 you met the most famous exception on the JVM, `NullPointerException`, and saw how Kotlin prevents it right at compile time. But not every error can be prevented: the network goes down, a data file is missing, a server answers with 503. In this chapter we learn the common language of errors on the JVM: how to read a *stack trace*, what the exception hierarchy looks like and why Java and Kotlin have opposite philosophies about "checked" exceptions.

### 3.1 How to read a stack trace

When an exception is not caught, the JVM prints a **stack trace**: the type of the exception, the message and the chain of calls, from the place where the error occurred down to `main`. You read it **from top to bottom**: the first "at" line is the exact place of the problem.

```text
Exception in thread "main" java.lang.IllegalStateException: The cart is empty
    at CartPage.checkout(CartPage.java:42)        ← this is where the error occurred
    at CheckoutTest.placeOrder(CheckoutTest.java:18)
    at CheckoutTest.main(CheckoutTest.java:9)     ← this is where it all started
Caused by: java.io.IOException: empty response from /api/cart
    at ApiClient.get(ApiClient.java:77)
    ... 3 more
```

The program below reproduces the same kind of chain and prints only the method names from the stack trace, so you can see the order:

```java
class Main {
    static void checkout() {
        throw new IllegalStateException("The cart is empty");
    }
    static void placeOrder() { checkout(); }

    public static void main(String[] args) {
        try {
            placeOrder();
        } catch (IllegalStateException e) {
            System.out.println(e);
            for (StackTraceElement f : e.getStackTrace())
                System.out.println("  at " + f.getMethodName());
        }
        // → java.lang.IllegalStateException: The cart is empty
        // →   at checkout
        // →   at placeOrder
        // →   at main
    }
}
```

```kotlin
fun checkout(): Nothing = throw IllegalStateException("The cart is empty")
fun placeOrder() { checkout() }

fun main() {
    try {
        placeOrder()
    } catch (e: IllegalStateException) {
        println(e)
        e.stackTrace.take(3).forEach { println("  at ${it.methodName}") }
    }
    // → java.lang.IllegalStateException: The cart is empty
    // →   at checkout
    // →   at placeOrder
    // →   at main
}
```

Notice Kotlin's `Nothing` return type: a function that **only** throws an exception never returns normally, and the compiler uses this information to know that the code does not continue after the call.

### 3.2 The exception hierarchy on the JVM

All errors on the JVM inherit from the `Throwable` class. It has two branches: `Error` (serious problems of the virtual machine, but also `AssertionError`, thrown by the assertions in tests) and `Exception`. Below `Exception` sits `RuntimeException`, the mother of all *unchecked* exceptions.

```java
import java.io.IOException;
import java.util.concurrent.TimeoutException;

class Main {
    static String chain(Class<?> c) {
        StringBuilder sb = new StringBuilder(c.getSimpleName());
        Class<?> p = c.getSuperclass();
        while (p != Object.class) {
            sb.append(" → ").append(p.getSimpleName());
            p = p.getSuperclass();
        }
        return sb.toString();
    }

    public static void main(String[] args) {
        System.out.println(chain(NullPointerException.class));
        System.out.println(chain(IllegalArgumentException.class));
        System.out.println(chain(IOException.class));
        System.out.println(chain(TimeoutException.class));
        System.out.println(chain(AssertionError.class));
        // → NullPointerException → RuntimeException → Exception → Throwable
        // → IllegalArgumentException → RuntimeException → Exception → Throwable
        // → IOException → Exception → Throwable
        // → TimeoutException → Exception → Throwable
        // → AssertionError → Error → Throwable
    }
}
```

```kotlin
import java.io.IOException
import java.util.concurrent.TimeoutException

fun chain(c: Class<*>): String =
    generateSequence(c) { it.superclass }
        .takeWhile { it != Any::class.java }
        .joinToString(" → ") { it.simpleName }

fun main() {
    listOf(
        NullPointerException::class.java,
        IllegalArgumentException::class.java,
        IOException::class.java,
        TimeoutException::class.java,
        AssertionError::class.java,
    ).forEach { println(chain(it)) }
    // → NullPointerException → RuntimeException → Exception → Throwable
    // → IllegalArgumentException → RuntimeException → Exception → Throwable
    // → IOException → Exception → Throwable
    // → TimeoutException → Exception → Throwable
    // → AssertionError → Error → Throwable
}
```

![Fig. 6 — The JVM exception hierarchy, from a tester's point of view](/images/sessions/java-kotlin-for-testing/jk_s3_en/fig06_hierarchy.png)

*Fig. 6 — The JVM exception hierarchy, from a tester's point of view:*
- **`Error`:** not caught in production code (`OutOfMemoryError`, `StackOverflowError`); `AssertionError` lives here, and that matters enormously in tests (see 3.9).
- **Checked (orange):** `IOException`, `TimeoutException` and the other direct subclasses of `Exception`; in Java they must be handled or declared.
- **Unchecked (blue):** everything that inherits `RuntimeException`; the compiler requires nothing.

### 3.3 Checked exceptions: Java forces you, Kotlin leaves it to you

In Java, a method that can throw a *checked* exception must declare it with `throws`, and whoever calls it must either catch it or declare it further up. Otherwise the code **does not compile**:

```java
// ❌ does not compile
import java.io.IOException;

class Main {
    static String readTestData(String file) throws IOException {
        if (file.isEmpty()) throw new IOException("Missing file");
        return "{\"user\":\"ana\"}";
    }

    public static void main(String[] args) {
        // neither caught nor declared:
        String json = readTestData("users.json");
        System.out.println(json);
    }
}
```

```text
Main.java:11: error: unreported exception IOException; must be caught
or declared to be thrown
        String json = readTestData("users.json");
                                  ^
1 error
```

Kotlin dropped checked exceptions entirely. The same code compiles without `throws` and without `try`. The Kotlin team argued that, in large projects, checked exceptions often lead to empty `catch` blocks written only to silence the compiler, which is worse than not having them. For Java code that calls Kotlin functions there is the `@Throws` annotation, which adds the `throws` declaration to the bytecode:

```kotlin
import java.io.IOException

@Throws(IOException::class)       // only for Java callers
fun readTestData(file: String): String {
    if (file.isEmpty()) throw IOException("Missing file")
    return """{"user":"ana"}"""
}

fun main() {
    println(readTestData("users.json"))   // compiles without try/throws
    // → {"user":"ana"}
}
```

![Fig. 7 — Checked exceptions in Java and in Kotlin](/images/sessions/java-kotlin-for-testing/jk_s3_en/fig07_checked.png)

*Fig. 7 — Checked exceptions in Java and in Kotlin:*
- **Java:** the compiler checks the call chain; every level handles the exception or declares it with `throws`.
- **Kotlin:** no check at compile time; the responsibility is yours (and your tests').
- **The Java–Kotlin boundary:** `@Throws` makes a Kotlin function "look" right to Java code.

### 3.4 `try`, `catch`, `finally` and multi-catch blocks

The `finally` block **always** runs: after success, after a caught exception and even after an uncaught one. It is the place for cleaning up: closing a connection, deleting test data, stopping a timer. Java lets you catch several types in a single `catch`, with `|`.

```java
class Main {
    static double parseBalance(String raw, int userId) {
        try {
            if (raw == null)
                throw new IllegalStateException("the balance field is missing");
            return Double.parseDouble(raw);
        } catch (NumberFormatException | IllegalStateException e) {
            System.out.println("[ERROR] user " + userId + ": "
                + e.getMessage());
            return 0.0;
        } finally {
            System.out.println("[CLEANUP] query for user "
                + userId + " closed");
        }
    }

    public static void main(String[] args) {
        System.out.println(parseBalance("1250.5", 1));
        System.out.println(parseBalance("N/A", 2));
        System.out.println(parseBalance(null, 3));
        // → [CLEANUP] query for user 1 closed
        // → 1250.5
        // → [ERROR] user 2: For input string: "N/A"
        // → [CLEANUP] query for user 2 closed
        // → 0.0
        // → [ERROR] user 3: the balance field is missing
        // → [CLEANUP] query for user 3 closed
        // → 0.0
    }
}
```

Notice the order of the first pair of lines: `finally` runs **before** the value gets back to `main`, so the cleanup message appears before `1250.5`.

In Kotlin, `try` is an **expression**: it has a value, which you can assign directly.

```kotlin
fun parseBalance(raw: String?, userId: Int): Double = try {
    checkNotNull(raw) { "the balance field is missing" }.toDouble()
} catch (e: NumberFormatException) {
    println("[ERROR] user $userId: ${e.message}"); 0.0
} catch (e: IllegalStateException) {
    println("[ERROR] user $userId: ${e.message}"); 0.0
} finally {
    println("[CLEANUP] query for user $userId closed")
}

fun main() {
    println(parseBalance("1250.5", 1))
    println(parseBalance("N/A", 2))
    println(parseBalance(null, 3))
    // → [CLEANUP] query for user 1 closed
    // → 1250.5
    // → [ERROR] user 2: For input string: "N/A"
    // → [CLEANUP] query for user 2 closed
    // → 0.0
    // → [ERROR] user 3: the balance field is missing
    // → [CLEANUP] query for user 3 closed
    // → 0.0
}
```

![Fig. 8 — The three paths through `try`, `catch` and `finally`](/images/sessions/java-kotlin-for-testing/jk_s3_en/fig08_try_flow.png)

*Fig. 8 — The three paths through `try`, `catch` and `finally`:*
- **Success:** `try` → `finally` → the value reaches the caller.
- **Exception caught:** `try` (interrupted) → `catch` → `finally` → the value from `catch`.
- **Exception not caught:** `try` (interrupted) → `finally` → the exception continues upwards, to the caller.

#### 💡 QualiAdept Analogy: "The trapeze artist's safety net"

A trapeze act has three elements: the jump (`try`), the net underneath (`catch`) and the crew that packs up the equipment after the show, however it went (`finally`). The net must be exactly under the jump it was designed for: a net stretched over the whole arena (a `catch (Exception e)` placed anywhere) also catches things that should have fallen, so that someone could see them.

![Photo 2 — The safety net under a trapeze](/images/sessions/java-kotlin-for-testing/photos/jk_s3_safety_net.jpg)

*Photo 2 — The safety net under a trapeze, at a trapeze school: it catches exactly the fall it was stretched for. Source: edenpictures, Flickr (via Openverse), licence CC BY 2.0*

### 3.5 Throw it yourself: `throw`, `require`, `check` and custom exceptions

Good test code **fails early and clearly**. In Java, you validate arguments with `if` + `throw` or with `Objects.requireNonNull`. Kotlin has dedicated functions: `require` (wrong arguments, throws `IllegalArgumentException`), `check` (wrong state, throws `IllegalStateException`), `requireNotNull` and `error("message")`.

```java
import java.util.Objects;

class Main {
    static int addToCart(String sku, int qty) {
        Objects.requireNonNull(sku, "sku cannot be null");
        if (qty <= 0)
            throw new IllegalArgumentException(
                "Invalid quantity (must be > 0): " + qty);
        return qty;
    }

    public static void main(String[] args) {
        try { addToCart("LAPTOP-01", 0); }
        catch (IllegalArgumentException e) { System.out.println(e); }
        try { addToCart(null, 1); }
        catch (NullPointerException e) { System.out.println(e.getMessage()); }
        // → java.lang.IllegalArgumentException: Invalid quantity (must be > 0): 0
        // → sku cannot be null
    }
}
```

```kotlin
fun addToCart(sku: String?, qty: Int): Int {
    requireNotNull(sku) { "sku cannot be null" }
    require(qty > 0) { "Invalid quantity (must be > 0): $qty" }
    return qty
}

fun main() {
    runCatching { addToCart("LAPTOP-01", 0) }.onFailure { println(it) }
    runCatching { addToCart(null, 1) }.onFailure { println(it.message) }
    // → java.lang.IllegalArgumentException: Invalid quantity (must be > 0): 0
    // → sku cannot be null
}
```

In a test framework it is worth having **custom exceptions** whose names tell you whose problem it is. Three categories cover almost everything:

| Category | Example exception | What it means for the team |
|---|---|---|
| Defect in the application | `AssertionError` | Bug: it is reported in Jira |
| Environment unavailable | `EnvironmentUnavailableException` | Not a bug: restart the environment, rerun |
| Wrong test data | `TestDataException` | The problem is in the test: fix the data file |

```java
class Main {
    static class EnvironmentUnavailableException extends RuntimeException {
        EnvironmentUnavailableException(String env, int status) {
            super("The " + env + " environment is unavailable (HTTP "
                + status + ")");
        }
    }

    static void ensureEnvironment(String env, int healthStatus) {
        if (healthStatus == 503 || healthStatus == 502)
            throw new EnvironmentUnavailableException(env, healthStatus);
    }

    public static void main(String[] args) {
        for (int status : new int[]{200, 503}) {
            try {
                ensureEnvironment("UAT", status);
                System.out.println(status + " → environment available");
            } catch (EnvironmentUnavailableException e) {
                System.out.println(status + " → " + e.getMessage());
            }
        }
        // → 200 → environment available
        // → 503 → The UAT environment is unavailable (HTTP 503)
    }
}
```

```kotlin
class EnvironmentUnavailableException(env: String, status: Int) :
    RuntimeException("The $env environment is unavailable (HTTP $status)")

fun ensureEnvironment(env: String, healthStatus: Int) {
    if (healthStatus in setOf(502, 503))
        throw EnvironmentUnavailableException(env, healthStatus)
}

fun main() {
    for (status in listOf(200, 503)) {
        try {
            ensureEnvironment("UAT", status)
            println("$status → environment available")
        } catch (e: EnvironmentUnavailableException) {
            println("$status → ${e.message}")
        }
    }
    // → 200 → environment available
    // → 503 → The UAT environment is unavailable (HTTP 503)
}
```

### 3.6 Keep the cause: exception chaining

When you turn a technical exception into one that is meaningful for the test, **keep the original one** as the *cause* (the second argument of the constructor). Otherwise you lose exactly the information that tells you what actually happened.

```java
class Main {
    static class TestDataException extends RuntimeException {
        TestDataException(String msg, Throwable cause) { super(msg, cause); }
    }

    static int parseQuantity(String raw) {
        try {
            return Integer.parseInt(raw);
        } catch (NumberFormatException e) {
            throw new TestDataException(
                "The quantity '" + raw + "' in the file is not a number", e);
        }
    }

    public static void main(String[] args) {
        try {
            parseQuantity("two");
        } catch (TestDataException e) {
            System.out.println(e.getMessage());
            Throwable cause = e.getCause();
            System.out.println("cause: " + cause.getClass().getSimpleName());
        }
        // → The quantity 'two' in the file is not a number
        // → cause: NumberFormatException
    }
}
```

```kotlin
class TestDataException(msg: String, cause: Throwable? = null) :
    RuntimeException(msg, cause)

fun parseQuantity(raw: String): Int = try {
    raw.toInt()
} catch (e: NumberFormatException) {
    throw TestDataException("The quantity '$raw' in the file is not a number", e)
}

fun main() {
    try {
        parseQuantity("two")
    } catch (e: TestDataException) {
        println(e.message)
        println("cause: ${e.cause?.javaClass?.simpleName}")
    }
    // → The quantity 'two' in the file is not a number
    // → cause: NumberFormatException
}
```

### 3.7 Resources that must be closed: try-with-resources and `use {}`

Database connections, files and browser sessions must be **closed**, even if the test fails halfway. Java has *try-with-resources*: everything you declare in the parentheses of `try` that implements `AutoCloseable` is closed automatically, in the reverse order of opening. Kotlin does the same thing with the `use { }` function.

```java
class Main {
    static class FakeConnection implements AutoCloseable {
        private final String name;
        FakeConnection(String name) {
            this.name = name;
            System.out.println("open " + name);
        }
        String query(String sql) {
            if (sql.contains("DROP"))
                throw new IllegalStateException("forbidden query");
            return "3 rows";
        }
        @Override public void close() { System.out.println("close " + name); }
    }

    public static void main(String[] args) {
        try (FakeConnection db = new FakeConnection("db");
             FakeConnection cache = new FakeConnection("cache")) {
            System.out.println(db.query("SELECT * FROM users"));
            db.query("DROP TABLE users");
        } catch (IllegalStateException e) {
            System.out.println("error: " + e.getMessage());
        }
        // → open db
        // → open cache
        // → 3 rows
        // → close cache
        // → close db
        // → error: forbidden query
    }
}
```

```kotlin
class FakeConnection(private val name: String) : AutoCloseable {
    init { println("open $name") }
    fun query(sql: String): String {
        check(!sql.contains("DROP")) { "forbidden query" }
        return "3 rows"
    }
    override fun close() = println("close $name")
}

fun main() {
    try {
        FakeConnection("db").use { db ->
            FakeConnection("cache").use { _ ->
                println(db.query("SELECT * FROM users"))
                db.query("DROP TABLE users")
            }
        }
    } catch (e: IllegalStateException) {
        println("error: ${e.message}")
    }
    // → open db
    // → open cache
    // → 3 rows
    // → close cache
    // → close db
    // → error: forbidden query
}
```

![Fig. 9 — A resource's life cycle: open, use, guaranteed close](/images/sessions/java-kotlin-for-testing/jk_s3_en/fig09_resources.png)

*Fig. 9 — A resource's life cycle: open, use, guaranteed close:*
- **The closing order:** the reverse of the opening order (the last resource opened is closed first).
- **The moment:** the resources are closed *before* the `catch` block runs.
- **Suppressed exceptions:** if `close()` also throws an exception, it does not replace the main one; it is attached to it, and you find it with `getSuppressed()`.

### 3.8 Errors as values: `Result` in Kotlin and Java 21's sealed types

Sometimes you do not want an error to "jump" through the stack, but to treat it as a normal result, for example when you validate 500 rows of a data file and want the full report, not a stop at the first bad row. Kotlin has `runCatching`, which returns a `Result<T>`. In Java 21 you can model the same thing with a **sealed interface** and two `record`s, and `switch` with *pattern matching* forces you to handle both cases.

```java
import java.util.List;

class Main {
    sealed interface Parsed permits Ok, Err {}
    record Ok(int value) implements Parsed {}
    record Err(String input, String reason) implements Parsed {}

    static Parsed parse(String s) {
        try { return new Ok(Integer.parseInt(s.trim())); }
        catch (NumberFormatException e) { return new Err(s, "not a number"); }
    }

    public static void main(String[] args) {
        for (String s : List.of("42", " 7 ", "abc")) {
            String line = switch (parse(s)) {
                case Ok ok -> "OK  " + ok.value();
                case Err err -> "ERR '" + err.input() + "': " + err.reason();
            };
            System.out.println(line);
        }
        // → OK  42
        // → OK  7
        // → ERR 'abc': not a number
    }
}
```

```kotlin
fun main() {
    val results = listOf("42", " 7 ", "abc").map { s ->
        s to runCatching { s.trim().toInt() }
    }
    for ((input, r) in results) {
        val line = r.fold(
            onSuccess = { "OK  $it" },
            onFailure = { "ERR '$input': not a number" }
        )
        println(line)
    }
    val valid = results.mapNotNull { it.second.getOrNull() }
    println("valid: $valid")
    // → OK  42
    // → OK  7
    // → ERR 'abc': not a number
    // → valid: [42, 7]
}
```

![Fig. 10 — The error as a value: the two branches of a result](/images/sessions/java-kotlin-for-testing/jk_s3_en/fig10_result.png)

*Fig. 10 — The error as a value: the two branches of a result:*
- **Java 21:** `sealed interface` + `record` + exhaustive `switch`; if you add a third case, the compiler shows you every `switch` that does not handle it.
- **Kotlin:** `Result<T>` with `fold`, `getOrNull`, `getOrElse`, `onFailure`.
- **When to use it:** for "bulk" validations and for parsing, where you want all the errors, not just the first one.

### 3.9 The tester's trap: `catch (Exception e)` does not catch `AssertionError`

The assertions in JUnit, AssertJ or Kotest throw `AssertionError` (or a subclass of it). As you saw in Fig. 6, `AssertionError` inherits `Error`, **not** `Exception`. The consequence: a helper that "catches any exception" will not catch a failed test. Often that is exactly what you want (the test must fail), but sometimes developers wonder why "my catch block did not run":

```java
class Main {
    static void assertStatus(int expected, int actual) {
        if (expected != actual)
            throw new AssertionError(
                "expected status " + expected + " but was " + actual);
    }

    public static void main(String[] args) {
        try {
            try {
                assertStatus(200, 500);
            } catch (Exception e) {
                System.out.println("caught as Exception");      // does NOT run
            }
        } catch (Throwable t) {
            System.out.println("got past catch (Exception): "
                + t.getClass().getSimpleName());
        }
        // → got past catch (Exception): AssertionError
    }
}
```

```kotlin
fun assertStatus(expected: Int, actual: Int) {
    if (expected != actual)
        throw AssertionError("expected status $expected but was $actual")
}

fun main() {
    try {
        try {
            assertStatus(200, 500)
        } catch (e: Exception) {
            println("caught as Exception")                      // does NOT run
        }
    } catch (t: Throwable) {
        println("got past catch (Exception): ${t.javaClass.simpleName}")
    }
    // → got past catch (Exception): AssertionError
    // Careful: runCatching catches Throwable, so it also catches AssertionError!
    println(runCatching { assertStatus(200, 500) }.isFailure)  // → true
}
```

The last line hides a real trap: Kotlin's `runCatching` catches **any** `Throwable`, including failed assertions. If you wrap an assertion in `runCatching` and ignore the result, the test will always pass.

#### 🕵️ The Tester's Eye: never an empty `catch` in test code

The most dangerous block of code in a test framework has three lines: `try { ... } catch (Exception e) { }`. The test turns green because the error was swallowed, not because the application works. The QualiAdept rule: a `catch` in test code either **rethrows** the exception (possibly wrapped, with the cause kept), or clearly **records** what happened and marks the test as failed or skipped. It never "stays silent".

#### 🧪 Reflection Exercise

Take a helper in your framework that opens a connection (to the DB, to the browser, to a file). What happens to the connection if the test fails in the middle? Rewrite it, in your head, with try-with-resources in Java and with `use {}` in Kotlin. Then think: which exceptions should be *checked* in your API, if you wrote only in Java?


---

### ⚡ Mini-Lab Ch. 3: JVM Exception Classification (classifyErrorType)

<JavaKotlinCompiler
  challenge-id="jvm-s3-ch3"
  :title="jvm_s3_ch3_title"
  :description="jvm_s3_ch3_description"
  :initial-java="jvm_s3_ch3_initialJava"
  :initial-kotlin="jvm_s3_ch3_initialKotlin"
  :java-solution="jvm_s3_ch3_javaSolution"
  :kotlin-solution="jvm_s3_ch3_kotlinSolution"
  :hint="jvm_s3_ch3_hint"
  :test-cases="jvm_s3_ch3_tests"
/>

---

## **Chapter 4: Resilience in Tests: Retry, Backoff and Timeout 🔁**

**🧠 Perspective**

In the QA Manual course we talked about "flaky" tests: they pass sometimes and fail at other times, without any change in the code. On the JVM, almost every framework (JUnit, TestNG, Selenium, Playwright, RestAssured) has retry mechanisms, and Selenium and Playwright have smart waits. To use them correctly, you need to know how a retry works: what it retries, how many times, with what pause and, above all, **what must never be retried**.

### 4.1 Instability vs. defect: what is allowed to be retried

A retry is justified when the error is **transient**: a page is still loading, a service answers with 503 for a few seconds, a connection was reset. A retry is wrong when the error is **deterministic**: a button that is missing from the page, a wrong calculation, a failed assertion. Retrying a defect does not fix it; it only hides it and makes the run slower.

| Error | Transient? | Retry it? |
|---|---|---|
| HTTP 503 / 429, connection reset | Yes | Yes, with backoff |
| The element is not visible yet | Yes (synchronisation) | Yes, with an explicit wait |
| `AssertionError`: wrong total | No | No, never |
| HTTP 400 / 404 / 401 | No | No (the problem is in the request or in the data) |

### 4.2 A simple retry, with a limit

Here is a simulated "unstable" button: the first two clicks fail, the third succeeds. The `retry` function receives the action as a lambda and retries it a limited number of times.

```java
import java.util.function.Supplier;

class Main {
    static int clicks = 0;
    static String clickFlakyButton() {
        clicks++;
        if (clicks < 3)
            throw new IllegalStateException("element not interactable");
        return "order submitted";
    }

    static <T> T retry(int times, Supplier<T> action) {
        RuntimeException last = null;
        for (int attempt = 1; attempt <= times; attempt++) {
            try {
                return action.get();
            } catch (RuntimeException e) {
                last = e;
                System.out.println("Attempt " + attempt + "/" + times
                    + " failed: " + e.getMessage());
            }
        }
        throw last;
    }

    public static void main(String[] args) {
        System.out.println(retry(3, Main::clickFlakyButton));
        // → Attempt 1/3 failed: element not interactable
        // → Attempt 2/3 failed: element not interactable
        // → order submitted
    }
}
```

```kotlin
var clicks = 0
fun clickFlakyButton(): String {
    clicks++
    check(clicks >= 3) { "element not interactable" }
    return "order submitted"
}

fun <T> retry(times: Int = 3, action: () -> T): T {
    var last: Exception? = null
    repeat(times) { i ->
        try {
            return action()
        } catch (e: Exception) {
            last = e
            println("Attempt ${i + 1}/$times failed: ${e.message}")
        }
    }
    throw last!!
}

fun main() {
    println(retry { clickFlakyButton() })
    // → Attempt 1/3 failed: element not interactable
    // → Attempt 2/3 failed: element not interactable
    // → order submitted
}
```

Notice `return action()` inside `repeat { }` in Kotlin: because `repeat` is an *inline* function, `return` leaves `retry` directly, not just the lambda. This is called a *non-local return*, and it is one of the reasons why Kotlin's higher-order functions look like native statements.

Watch out in Java: the version above catches `RuntimeException`, so it does **not** catch `AssertionError`. That is exactly the behaviour we want (see 4.1). The Kotlin version catches `Exception`, for the same reason.

### 4.3 Exponential backoff with jitter

If every client retries **immediately** and **at the same time**, they turn a small problem into a big one: the server that has just recovered receives three times more traffic than before. The standard solution is *exponential backoff with jitter*: the pause doubles with every attempt (100 ms, 200 ms, 400 ms...), has a maximum limit and gets a random component, so the clients do not synchronise.

```java
import java.util.Random;

class Main {
    static long delayMs(int attempt, long baseMs, long capMs, Random rnd) {
        // exponential: 100, 200, 400... capped at capMs
        long exp = Math.min(capMs, baseMs * (1L << attempt));
        // jitter: a random value between exp/2 and exp
        return exp / 2 + rnd.nextInt((int) (exp / 2) + 1);
    }

    public static void main(String[] args) {
        Random rnd = new Random(42);      // fixed seed: reproducible result
        for (int attempt = 0; attempt < 6; attempt++) {
            long d = delayMs(attempt, 100, 2000, rnd);
            System.out.println("attempt " + (attempt + 1)
                + ": pause " + d + " ms");
        }
        // → attempt 1: pause 76 ms
        // → attempt 2: pause 159 ms
        // → attempt 3: pause 290 ms
        // → attempt 4: pause 554 ms
        // → attempt 5: pause 1493 ms
        // → attempt 6: pause 1459 ms
    }
}
```

```kotlin
import java.util.Random

fun delayMs(attempt: Int, rnd: Random, baseMs: Long = 100,
            capMs: Long = 2000): Long {
    val exp = minOf(capMs, baseMs * (1L shl attempt))
    return exp / 2 + rnd.nextInt((exp / 2).toInt() + 1)
}

fun main() {
    val rnd = Random(42)       // the same java.util.Random, the same seed
    for (attempt in 0 until 6) {
        val d = delayMs(attempt, rnd)
        println("attempt ${attempt + 1}: pause $d ms")
    }
    // → attempt 1: pause 76 ms
    // → attempt 2: pause 159 ms
    // → attempt 3: pause 290 ms
    // → attempt 4: pause 554 ms
    // → attempt 5: pause 1493 ms
    // → attempt 6: pause 1459 ms
}
```

> 💡 Did you know? Because both programs use the same `java.util.Random` class with the same *seed*, Java and Kotlin produce exactly the same numbers. A fixed seed in tests makes "random" results reproducible, and therefore debuggable.

![Fig. 11 — The pauses of a retry with exponential backoff and jitter](/images/sessions/java-kotlin-for-testing/jk_s3_en/fig11_backoff.png)

*Fig. 11 — The pauses of a retry with exponential backoff and jitter:*
- **The dashed line:** the exponential pause without jitter (100, 200, 400 ms...), capped at 2000 ms.
- **The bars:** the actual pause, chosen at random between half of the exponential pause and its full value.
- **Why it matters:** a thousand clients no longer hit the server in the same millisecond.

### 4.4 Retry only what is worth it: the `retryOn` filter

A professional retry also receives a rule: **which** exceptions are transient. The rest are passed on immediately, without any retry.

```java
import java.util.function.Predicate;
import java.util.function.Supplier;

class Main {
    static class TransientException extends RuntimeException {
        TransientException(String m) { super(m); }
    }

    static <T> T retry(int times, Predicate<Throwable> retryOn,
                       Supplier<T> action) {
        for (int attempt = 1; ; attempt++) {
            try {
                return action.get();
            } catch (RuntimeException e) {
                if (!retryOn.test(e) || attempt == times) throw e;
                System.out.println("transient, retrying: " + e.getMessage());
            }
        }
    }

    static int calls = 0;

    public static void main(String[] args) {
        Predicate<Throwable> onlyTransient =
            e -> e instanceof TransientException;
        String r = retry(3, onlyTransient, () -> {
            if (++calls == 1) throw new TransientException("HTTP 503");
            return "HTTP 200";
        });
        System.out.println(r);
        try {
            retry(3, onlyTransient, () -> {
                throw new IllegalArgumentException("HTTP 400: invalid email");
            });
        } catch (IllegalArgumentException e) {
            System.out.println("no retry: " + e.getMessage());
        }
        // → transient, retrying: HTTP 503
        // → HTTP 200
        // → no retry: HTTP 400: invalid email
    }
}
```

```kotlin
class TransientException(msg: String) : RuntimeException(msg)

fun <T> retry(
    times: Int = 3,
    retryOn: (Throwable) -> Boolean = { true },
    action: () -> T,
): T {
    var attempt = 1
    while (true) {
        try {
            return action()
        } catch (e: RuntimeException) {
            if (!retryOn(e) || attempt == times) throw e
            println("transient, retrying: ${e.message}")
            attempt++
        }
    }
}

fun main() {
    var calls = 0
    val onlyTransient = { e: Throwable -> e is TransientException }
    println(retry(retryOn = onlyTransient) {
        if (++calls == 1) throw TransientException("HTTP 503")
        "HTTP 200"
    })
    try {
        retry(retryOn = onlyTransient) {
            throw IllegalArgumentException("HTTP 400: invalid email")
        }
    } catch (e: IllegalArgumentException) {
        println("no retry: ${e.message}")
    }
    // → transient, retrying: HTTP 503
    // → HTTP 200
    // → no retry: HTTP 400: invalid email
}
```

### 4.5 The overall deadline: waiting with a fake clock

Besides the number of attempts, a test needs an overall **deadline**: "I wait at most 2 seconds for the element to become visible". To test this logic quickly and deterministically, we do not use the real clock but a **fake clock**, whose time we advance ourselves. It is a basic technique for testing code that depends on time.

```java
import java.util.function.BooleanSupplier;

class Main {
    static class FakeClock {
        long now = 0;
        void sleep(long ms) { now += ms; }
    }

    static boolean waitUntil(BooleanSupplier condition, long timeoutMs,
                             long pollMs, FakeClock clock) {
        long deadline = clock.now + timeoutMs;
        while (clock.now <= deadline) {
            if (condition.getAsBoolean()) return true;
            clock.sleep(pollMs);
        }
        return false;
    }

    public static void main(String[] args) {
        FakeClock clock = new FakeClock();
        long visibleAt = 700;               // the element appears after 700 ms
        boolean ok = waitUntil(() -> clock.now >= visibleAt, 2000, 250, clock);
        System.out.println(ok + " at t=" + clock.now + " ms");
        FakeClock clock2 = new FakeClock();
        boolean late = waitUntil(() -> clock2.now >= 5000, 2000, 250, clock2);
        System.out.println(late + " at t=" + clock2.now + " ms");
        // → true at t=750 ms
        // → false at t=2250 ms
    }
}
```

```kotlin
class FakeClock {
    var now = 0L
    fun sleep(ms: Long) { now += ms }
}

fun waitUntil(
    timeoutMs: Long,
    pollMs: Long,
    clock: FakeClock,
    condition: () -> Boolean,
): Boolean {
    val deadline = clock.now + timeoutMs
    while (clock.now <= deadline) {
        if (condition()) return true
        clock.sleep(pollMs)
    }
    return false
}

fun main() {
    val clock = FakeClock()
    val ok = waitUntil(2000, 250, clock) { clock.now >= 700 }
    println("$ok at t=${clock.now} ms")
    val clock2 = FakeClock()
    val late = waitUntil(2000, 250, clock2) { clock2.now >= 5000 }
    println("$late at t=${clock2.now} ms")
    // → true at t=750 ms
    // → false at t=2250 ms
}
```

This is exactly the model behind Selenium's `WebDriverWait` (Session 7) and Playwright's automatic waits: a condition, a deadline and a polling interval.

#### 💡 QualiAdept Analogy: "Ringing the neighbour's doorbell"

You ring the bell and nobody answers. You ring again after a few seconds (retry). If there is still no answer, you wait longer before ringing a third time (backoff). After a while you give up and leave a note (the deadline). But if the door says "Moved. New address: ...", you do not ring at all: that is a deterministic error, and insisting changes nothing.

#### 🕵️ The Tester's Eye: a retry nobody can see is a hidden bug

Every retry must leave traces: in the log, in the Allure report, in a "number of retries per test" metric. A test that always passes "on the third attempt" is not green, it is sick, and it often points to a real performance or synchronisation problem. Mature teams keep a list of "quarantined" tests and treat a rising number of retries as an alarm signal, not as a success.

#### 🧪 Reflection Exercise

Look at the retry configuration in your project (for example `retries` in Playwright, `rerunFailingTestsCount` in Maven Surefire or a `RetryAnalyzer` in TestNG). How many retries are allowed? Are the tests that passed only after a retry reported anywhere? What would you change after reading this chapter?


---

### ⚡ Mini-Lab Ch. 4: Capped Exponential Backoff (computeBackoffMs)

<JavaKotlinCompiler
  challenge-id="jvm-s3-ch4"
  :title="jvm_s3_ch4_title"
  :description="jvm_s3_ch4_description"
  :initial-java="jvm_s3_ch4_initialJava"
  :initial-kotlin="jvm_s3_ch4_initialKotlin"
  :java-solution="jvm_s3_ch4_javaSolution"
  :kotlin-solution="jvm_s3_ch4_kotlinSolution"
  :hint="jvm_s3_ch4_hint"
  :test-cases="jvm_s3_ch4_tests"
/>

---

## **Chapter 5: Kotlin Extension Functions (and the Java Equivalent) 🧩**

**🧠 Perspective**

In Session 2 you used functions such as `.filter`, `.associateBy` or `.groupBy` on Kotlin lists. The surprise: many of them are **not** methods of the `List` class but *extension functions* written by the Kotlin team in the standard library. Now we learn to write our own extensions: a fluent assertion such as `loginButton.shouldBeVisible()`, which reads like a sentence, exactly the style you will meet in Kotest and in Selenide.

### 5.1 What an extension function is

An extension function "adds" a method to an existing class **without modifying it and without inheritance**. You write `fun ExtendedType.functionName()`, and in its body `this` is the object it was called on. Java does not have this mechanism; the classic equivalent is a `static` method in a utility class.

```java
class Main {
    // Java: a utility class with static methods
    static class Strings {
        static String toSlug(String s) {
            return s.trim().toLowerCase().replaceAll("[^a-z0-9]+", "-")
                    .replaceAll("(^-|-$)", "");
        }
    }

    public static void main(String[] args) {
        System.out.println(Strings.toSlug("  Test Login Admin! "));
        // → test-login-admin
    }
}
```

```kotlin
// Kotlin: an extension on String; "this" is the string you call it on
fun String.toSlug(): String =
    trim().lowercase().replace(Regex("[^a-z0-9]+"), "-").trim('-')

fun main() {
    println("  Test Login Admin! ".toSlug()) // → test-login-admin
}
```

The difference is not just cosmetic. `Strings.toSlug(s)` reads "from the inside out", and when you chain three such calls it becomes `c(b(a(x)))`. Extensions chain naturally, from left to right: `x.a().b().c()`.

### 5.2 Fluent assertions on a page element

We build a **fake** page element (no browser), with a name, a text and a visibility state, and write two extensions: `shouldBeVisible()` and `shouldHaveText(...)`. Each returns the element, so you can chain them.

```kotlin
data class FakeElement(
    val locator: String,
    val text: String,
    val visible: Boolean,
)

fun FakeElement.shouldBeVisible(): FakeElement {
    if (!visible) throw AssertionError("Element $locator is not visible")
    return this
}

fun FakeElement.shouldHaveText(expected: String): FakeElement {
    val actual = text.trim()
    if (actual != expected)
        throw AssertionError(
            "Element $locator: expected '$expected', found '$actual'")
    return this
}

fun main() {
    val login = FakeElement("button#login", " Sign in ", visible = true)
    login.shouldBeVisible().shouldHaveText("Sign in")
    println("OK: ${login.locator}")
    // → OK: button#login

    val error = FakeElement("div.error", "", visible = false)
    try {
        error.shouldBeVisible()
    } catch (e: AssertionError) {
        println(e.message)
    }
    // → Element div.error is not visible
}
```

In Java you get the same reading style with a *wrapper* class and methods that return `this`. It is exactly the AssertJ model (`assertThat(x).isEqualTo(...)`):

```java
class Main {
    record FakeElement(String locator, String text, boolean visible) {}

    static class ElementAssert {
        private final FakeElement el;
        private ElementAssert(FakeElement el) { this.el = el; }
        static ElementAssert assertThat(FakeElement el) {
            return new ElementAssert(el);
        }

        ElementAssert isVisible() {
            if (!el.visible())
                throw new AssertionError("Element " + el.locator()
                    + " is not visible");
            return this;
        }
        ElementAssert hasText(String expected) {
            String actual = el.text().trim();
            if (!actual.equals(expected))
                throw new AssertionError("Element " + el.locator()
                    + ": expected '" + expected + "', found '" + actual + "'");
            return this;
        }
    }

    public static void main(String[] args) {
        FakeElement login =
            new FakeElement("button#login", " Sign in ", true);
        ElementAssert.assertThat(login).isVisible().hasText("Sign in");
        System.out.println("OK: " + login.locator());
        // → OK: button#login

        FakeElement error = new FakeElement("div.error", "", false);
        try { ElementAssert.assertThat(error).isVisible(); }
        catch (AssertionError e) { System.out.println(e.getMessage()); }
        // → Element div.error is not visible
    }
}
```

![Fig. 12 — The same fluent style, two mechanisms: an extension in Kotlin, a wrapper in Java](/images/sessions/java-kotlin-for-testing/jk_s3_en/fig12_fluent.png)

*Fig. 12 — The same fluent style, two mechanisms: an extension in Kotlin, a wrapper in Java:*
- **Kotlin:** the functions "stick" directly to `FakeElement` (or, later, to Selenium's `WebElement`).
- **Java:** the object is wrapped in an `ElementAssert`, which offers the fluent methods.
- **In both cases:** every method returns an object on which the next check can be called.

### 5.3 Extensions on nullable types and extension properties

You can also extend a type that accepts `null` (`String?`), and then the extension can be called even on `null`. You can also declare extension **properties**, computed ones (with no backing field).

```kotlin
fun String?.orDash(): String = if (isNullOrBlank()) "—" else this

val Int.isServerError: Boolean get() = this in 500..599
val Int.isClientError: Boolean get() = this in 400..499

fun main() {
    val middleName: String? = null
    println("Name: Ana ${middleName.orDash()} Pop")   // → Name: Ana — Pop
    println(503.isServerError)                        // → true
    println(404.isClientError)                        // → true
    println(listOf(200, 404, 500, 503).count { it.isServerError })  // → 2
}
```

### 5.4 The important limit: extensions are resolved statically

An extension does **not** modify the class and does not take part in polymorphism. The compiler chooses the extension by the **declared type** of the variable, not by the actual type of the object. And if a class already has a member method with the same name, the member method always wins.

```kotlin
open class Page { open fun name() = "Page" }
class LoginPage : Page() { override fun name() = "LoginPage" }

fun Page.describe() = "the extension for Page"
fun LoginPage.describe() = "the extension for LoginPage"

fun main() {
    // declared type: Page, actual object: LoginPage
    val page: Page = LoginPage()
    println(page.name())        // member method: chosen at run time
    // → LoginPage
    println(page.describe())    // extension: chosen at compile time
    // → the extension for Page
}
```

![Fig. 13 — Members are chosen at run time, extensions at compile time](/images/sessions/java-kotlin-for-testing/jk_s3_en/fig13_static_dispatch.png)

*Fig. 13 — Members are chosen at run time, extensions at compile time:*
- **`name()`:** an `open` member method; the JVM chooses the implementation by the actual object (`LoginPage`).
- **`describe()`:** an extension; the compiler chooses by the type of the variable (`Page`), before the program runs.
- **Practical conclusion:** do not use extensions where you need different behaviour in subclasses; that is what `open` and `override` methods are for (Session 4).

![Photo 3 — A Swiss Army knife](/images/sessions/java-kotlin-for-testing/photos/jk_s3_swiss_knife.jpg)

*Photo 3 — The Swiss Army knife: new tools attached to the same handle, without changing the handle. Source: Jonas Bergsten, Wikimedia Commons, public domain*

#### 💡 QualiAdept Analogy: "The phone case with a card pocket"

An extension function is like a phone case with a pocket for a card. The phone was not modified (nobody opened its body), but now it "can" hold a card. If you take it out of the case and give it to someone else, the pocket no longer exists. In the same way, the extension exists only where it is imported: it does not change the class, only the way you use it.

#### 🕵️ The Tester's Eye: the error message is half of the assertion

`shouldBeVisible()` is useful only if its message says **which** element and **what** was expected: "Element `button#login` is not visible" is triaged in ten seconds; "expected true but was false" is triaged in ten minutes. One more rule: an assertion extension must not hide a 30-second wait inside it without announcing it in its name (`shouldBeVisibleWithin(5.seconds)` is honest; a `shouldBeVisible()` that secretly waits is not).

#### 🧪 Reflection Exercise

Pick three checks you write often in tests (for example "the status is 2xx", "the list is not empty", "the text contains ..."). What would they look like as Kotlin extensions (`response.shouldBeSuccess()`)? And how would you offer them to colleagues who write in Java: as static methods or as a fluent wrapper? Which version reads better in a code review?


---

### ⚡ Mini-Lab Ch. 5: Fluent Normalization Helper (normalizeSelector)

<JavaKotlinCompiler
  challenge-id="jvm-s3-ch5"
  :title="jvm_s3_ch5_title"
  :description="jvm_s3_ch5_description"
  :initial-java="jvm_s3_ch5_initialJava"
  :initial-kotlin="jvm_s3_ch5_initialKotlin"
  :java-solution="jvm_s3_ch5_javaSolution"
  :kotlin-solution="jvm_s3_ch5_kotlinSolution"
  :hint="jvm_s3_ch5_hint"
  :test-cases="jvm_s3_ch5_tests"
/>

---

## **Chapter 6: The QualiAdept Decision Matrix 🧭**

**🧠 Perspective**

We went through a lot of tools in a single session. The matrix below puts them side by side, so you can quickly choose the right construct when you write a new test helper, in Java or in Kotlin.

### 6.1 Which construct to choose, and when

| The situation in the test | ☕ Java 21 | 🟣 Kotlin 2.0 | QualiAdept recommendation |
|---|---|---|---|
| Default values for parameters | Overloading or a builder | Default parameters | Kotlin: defaults + named; Java: a builder above 3 parameters |
| A variable number of values | `String... tags` | `vararg tags: String` | When calling with an array: `*tags` in Kotlin |
| Several return values | `record` | `data class` + destructuring | Never an `Object[]` or a catch-all `Map` |
| Behaviour passed as a parameter | Functional interface | Function type `(T) -> R` | Trailing lambda for readable steps |
| Argument error | `IllegalArgumentException` | `require(...)` | A message that includes the value received |
| State error | `IllegalStateException` | `check(...)` | Say which state was expected |
| A resource that must be closed | try-with-resources | `use { }` | No resource opened without them |
| Bulk validation | `sealed interface` + `record` | `runCatching` / `Result` | Collect all the errors, not just the first |
| Transient instability | Retry with a `Predicate` | Retry with `(Throwable) -> Boolean` | Transient errors only, with backoff and a log |
| Readable assertions | Fluent wrapper (AssertJ style) | Extension functions | Messages with the locator, expected and found |

### 6.2 Three questions before writing a new helper

1. **Can it be tested without a browser and without a network?** If the helper receives its dependencies as parameters (a clock, an element, an action), you can test it in a few milliseconds, with test doubles (fakes), as in the examples in this chapter.
2. **What happens when it fails?** Write the error message *before* the code. If you do not know what message it should show, you do not yet know what the function does.
3. **Who will call it from the other language?** A Kotlin helper used from Java needs `@JvmOverloads` (default parameters), `@Throws` (exceptions) and, sometimes, `@JvmStatic`. A Java helper used from Kotlin needs nullability annotations (`@Nullable`, `@NotNull`), otherwise Kotlin does not know whether the result can be `null`.

![Fig. 14 — Three families of errors in automated tests and the right reaction](/images/sessions/java-kotlin-for-testing/jk_s3_en/fig14_error_families.png)

*Fig. 14 — Three families of errors in automated tests and the right reaction:*
- **Defect (red):** `AssertionError`; the test fails and a bug is opened.
- **Environment (orange):** timeout, 503, connection reset; a limited retry, then an "environment unavailable" report.
- **Test data (purple):** missing file, wrong format; the test does not run, and the data is fixed.

#### 💡 QualiAdept Analogy: "The on-call doctor's kit"

The emergency doctor does not treat all patients the same way: first, they triage them. A fracture (defect) goes to surgery, a power cut in the hospital (environment) is handled by the technicians, and a wrongly filled-in form (data) goes back to reception. A good test framework does the same triage automatically: every error reaches, through its type, the people who can fix it.


---

### ⚡ Mini-Lab Ch. 6: Retry Decision Matrix (pickRetryPolicy)

<JavaKotlinCompiler
  challenge-id="jvm-s3-ch6"
  :title="jvm_s3_ch6_title"
  :description="jvm_s3_ch6_description"
  :initial-java="jvm_s3_ch6_initialJava"
  :initial-kotlin="jvm_s3_ch6_initialKotlin"
  :java-solution="jvm_s3_ch6_javaSolution"
  :kotlin-solution="jvm_s3_ch6_kotlinSolution"
  :hint="jvm_s3_ch6_hint"
  :test-cases="jvm_s3_ch6_tests"
/>

---

## **Chapter 7: 🛡️ The Tester's Eye & AI Guardrails**

**🧠 Perspective**

AI assistants (GitHub Copilot, ChatGPT, Gemini, JetBrains AI) write functions and `try/catch` blocks very quickly. This is exactly where they often go wrong, quietly: the code compiles, the tests pass, but the errors are swallowed. Your role is not to write faster than the AI, but to **verify** what it wrote. Below are the traps you will see most often in code generated for JVM tests.

### 7.1 Trap no. 1: the `catch` block that "stays silent"

```java
// ❌ Often generated by AI: the test can never fail again
try {
    cartPage.checkout();
    assertEquals(200, response.statusCode());
} catch (Exception e) {
    e.printStackTrace();        // the error shows up in the console... and that's it
}
```

`printStackTrace()` writes the error to the console, but the test continues and is reported **green**. The correct approach: let the exception out (the test fails) or rethrow it wrapped, with the cause kept.

### 7.2 Trap no. 2: `catch (Throwable)` and `runCatching` around assertions

In Kotlin, `runCatching { assertEquals(...) }` catches `AssertionError`. If the AI suggests `runCatching { ... }.getOrNull()` around a check, the test turns green even if the assertion failed. The same goes for Java with `catch (Throwable t)`. The rule: `Throwable` is caught only in infrastructure code (a reporter, a runner), never around an assertion.

### 7.3 Trap no. 3: a fixed `Thread.sleep` and a retry with no limit

```kotlin
// ❌ Two problems in a single block
while (true) {             // no limit: it can block the pipeline for hours
    try { return api.getOrder(id) }
    catch (e: Exception) {
        Thread.sleep(5000)          // a fixed 5 seconds, no backoff, no log
    }
}
```

The correct approach: a maximum number of attempts, backoff with jitter, filtering on transient errors and a log for every attempt, exactly as in Chapter 4. For page elements, not `sleep` but explicit waits (Session 7).

### 7.4 Trap no. 4: losing the cause

Run the same exception transformation in two versions and compare what is left for debugging:

```java
class Main {
    static void parse(String raw) { Integer.parseInt(raw); }

    public static void main(String[] args) {
        try {
            try { parse("x1"); }
            catch (NumberFormatException e) {
                throw new RuntimeException(e.getMessage());     // the cause is lost
            }
        } catch (RuntimeException e) {
            System.out.println("❌ cause: " + e.getCause());
        }
        try {
            try { parse("x1"); }
            catch (NumberFormatException e) {
                throw new RuntimeException("Invalid data", e);  // the cause is kept
            }
        } catch (RuntimeException e) {
            Throwable cause = e.getCause();
            System.out.println("✅ cause: " + cause.getClass().getSimpleName());
        }
        // → ❌ cause: null
        // → ✅ cause: NumberFormatException
    }
}
```

```kotlin
fun parse(raw: String) { raw.toInt() }

fun main() {
    try {
        try { parse("x1") }
        catch (e: NumberFormatException) {
            throw RuntimeException(e.message)          // the cause is lost
        }
    } catch (e: RuntimeException) {
        println("❌ cause: ${e.cause}")
    }
    try {
        try { parse("x1") }
        catch (e: NumberFormatException) {
            throw RuntimeException("Invalid data", e)  // the cause is kept
        }
    } catch (e: RuntimeException) {
        println("✅ cause: ${e.cause?.javaClass?.simpleName}")
    }
    // → ❌ cause: null
    // → ✅ cause: NumberFormatException
}
```

### 7.5 Trap no. 5: ambiguous parameters

AI often generates signatures like `retry(Runnable action, int a, int b)`. For the call `retry(click, 1000, 3)`, who still knows whether `1000` is the number of attempts or the pause? In Kotlin, ask for named parameters (`retry(times = 3, delayMs = 1000)`); in Java, use distinct types (`Duration.ofMillis(1000)`) or a configuration object. The Bonus at the end of the session (the 2017 Amazon S3 incident) shows what can happen when a parameter is mistyped.

### 7.6 The checklist for AI-generated functions and exceptions

| The check | The question you ask yourself |
|---|---|
| `catch` blocks | Does it rethrow or report? Is there any empty `catch`, or one with only `printStackTrace()`? |
| Caught types | Does it catch `Exception`/`Throwable` where a concrete type should be? |
| The cause | Do wrapped exceptions receive the original exception as the second argument? |
| Resources | Are connections, files and sessions closed with try-with-resources / `use`? |
| Retry | Does it have a limit, backoff, a filter on transient errors and a log? |
| Pauses | Are there `Thread.sleep` calls with fixed values? Can they be replaced with explicit waits? |
| Parameters | Are there two values of the same type next to each other? Can they be confused? |
| Messages | Does every error say what was expected, what was found and where? |

#### 🕵️ The Tester's Eye: test the test code

The simplest way to check an AI-generated helper: break it on purpose. Make the action throw an exception, make the assertion false, remove a resource. If the test still passes, the helper has a problem. This technique (deliberately introducing a defect to see whether the tests catch it) is called *mutation testing*, and the challenges in the next chapter use it: the starter code must **fail** the verification tests.

#### 🧪 Reflection Exercise

Ask an AI assistant to write you "a Java method that retries an HTTP request 3 times". Run the result through the list in 7.6. How many of the eight checks are met? What instructions would you add to the prompt to get the good version from the start?


---

### ⚡ Mini-Lab Ch. 7: AI Guardrails Code Audit (auditCatchBlock)

<JavaKotlinCompiler
  challenge-id="jvm-s3-ch7"
  :title="jvm_s3_ch7_title"
  :description="jvm_s3_ch7_description"
  :initial-java="jvm_s3_ch7_initialJava"
  :initial-kotlin="jvm_s3_ch7_initialKotlin"
  :java-solution="jvm_s3_ch7_javaSolution"
  :kotlin-solution="jvm_s3_ch7_kotlinSolution"
  :hint="jvm_s3_ch7_hint"
  :test-cases="jvm_s3_ch7_tests"
/>

---

## **Chapter 8: 💻 Hands-on Lab: Challenges in Java and Kotlin**

**🧠 Perspective**

Now you put everything together. The lab has two parts:

- **Challenges 1–4 are the LMS challenges** (`jvm-s3-c1` … `jvm-s3-c4`). On the platform you write only the function, and the "Check Solution" button runs the tests in the table. Here you get exactly the same code, wrapped in a mini testing framework (`check(...)`), so you can run it in any Java 21 or Kotlin 2.0 compiler: IntelliJ, godbolt.org or play.kotlinlang.org.
- **Challenges 5–8 are offline challenges**, richer ones that use lambdas, custom exceptions and extension functions, exactly the constructs the simplified in-browser compiler cannot run. You solve them in IntelliJ or in the session's Maven project.

Solve each challenge twice: once in ☕ Java, once in 🟣 Kotlin. The full solutions are in the Appendix.

> 💡 Did you know? The initial code **must** fail the tests. We checked this for every challenge, on a real JVM: if a test passed with unfinished code, it would not be testing anything.

### Challenge 1: A Retry Mechanism for a Flaky Action

**Scenario:** OrangeHRM's “Save” button sometimes reacts only on the second click because of a spinner. Before you hide the problem behind a retry, you want a helper that tells you exactly on which attempt the action succeeded, so you can report the flaky behaviour.

**Difficulty:** medium · **Concepts:** functions with parameters · default parameters (Kotlin) · early return · retry mechanism  
**Course material:** Session 3 – Defining methods; default and named parameters

<JavaKotlinCompiler
  challenge-id="jvm-s3-c1"
  :title="jvm_s3_c1_title"
  :description="jvm_s3_c1_description"
  :initial-java="jvm_s3_c1_initialJava"
  :initial-kotlin="jvm_s3_c1_initialKotlin"
  :java-solution="jvm_s3_c1_javaSolution"
  :kotlin-solution="jvm_s3_c1_kotlinSolution"
  :hint="jvm_s3_c1_hint"
  :test-cases="jvm_s3_c1_tests"
/>

---

### Challenge 2: The Log Line for Every Retry

**Scenario:** When a test passes only after 2 retries, the report must show it clearly instead of hiding the instability. Every retry helper in the framework will use the same log format, so it is easy to search in CI.

**Difficulty:** easy · **Concepts:** reusable helper functions · String templates vs. concatenation · boolean parameters  
**Course material:** Session 3 – Functions, methods and clear error messages

<JavaKotlinCompiler
  challenge-id="jvm-s3-c2"
  :title="jvm_s3_c2_title"
  :description="jvm_s3_c2_description"
  :initial-java="jvm_s3_c2_initialJava"
  :initial-kotlin="jvm_s3_c2_initialKotlin"
  :java-solution="jvm_s3_c2_javaSolution"
  :kotlin-solution="jvm_s3_c2_kotlinSolution"
  :hint="jvm_s3_c2_hint"
  :test-cases="jvm_s3_c2_tests"
/>

---

### Challenge 3: The API Host for Each Environment (no NullPointerException)

**Scenario:** The API suite reads the environment from the -Denv=... system property. In CI someone forgot the parameter and the framework crashed with a cryptic NullPointerException instead of a clear message. You write the defensive version of the function.

**Difficulty:** medium · **Concepts:** defensive programming (null guard) · switch on String (Java) · if / else if (Kotlin) · fallback values instead of exceptions  
**Course material:** Session 3 – Error handling: exceptions vs. fallback values

<JavaKotlinCompiler
  challenge-id="jvm-s3-c3"
  :title="jvm_s3_c3_title"
  :description="jvm_s3_c3_description"
  :initial-java="jvm_s3_c3_initialJava"
  :initial-kotlin="jvm_s3_c3_initialKotlin"
  :java-solution="jvm_s3_c3_javaSolution"
  :kotlin-solution="jvm_s3_c3_kotlinSolution"
  :hint="jvm_s3_c3_hint"
  :test-cases="jvm_s3_c3_tests"
/>

---

### Challenge 4: Stable, Flaky or Failed?

**Scenario:** An automatic retry can turn a real bug into a “green” test. The team decides that any test that passes only after a retry is marked FLAKY in the report and investigated, not ignored.

**Difficulty:** medium · **Concepts:** argument validation · order of conditions · classifying flaky results  
**Course material:** Session 3 – Retry mechanisms and flaky tests

<JavaKotlinCompiler
  challenge-id="jvm-s3-c4"
  :title="jvm_s3_c4_title"
  :description="jvm_s3_c4_description"
  :initial-java="jvm_s3_c4_initialJava"
  :initial-kotlin="jvm_s3_c4_initialKotlin"
  :java-solution="jvm_s3_c4_javaSolution"
  :kotlin-solution="jvm_s3_c4_kotlinSolution"
  :hint="jvm_s3_c4_hint"
  :test-cases="jvm_s3_c4_tests"
/>

---

### 8.5 The offline challenges (in IntelliJ or in the Maven project)

The following challenges take the ideas from Chapters 2–5 to the level of a real framework. Each has **starter code** that compiles but does not yet do what it should, and **verification tests** that you paste into the same file. You run them, watch the tests fail, then complete the code until they all pass.

### 8.6 Challenge 5 (offline): a resilient retry for unstable UI actions

A payment button in the application under test sometimes answers with "element not interactable" because the page is still loading. Write the `retry` function that follows these rules:

1. Run the action at most `maxAttempts` times; if `maxAttempts < 1`, throw an `IllegalArgumentException` with the message "maxAttempts must be at least 1".
2. Retry **only** the errors for which `retryOn` returns `true`. For an unrecoverable error, write `attempt N: unrecoverable error (message)` to the log and throw it immediately.
3. After every recoverable failure (except the last) write `attempt N failed (message), waiting X ms`, where X is `baseDelayMs * 2^(N-1)`. Do not actually sleep: just record the pause (that way the test runs instantly).
4. After the last failed attempt write `attempt N failed (message), giving up` and throw the last error.
5. Catch only `RuntimeException`: an `AssertionError` is never retried.

```java
// Challenge 5 – starter code
import java.util.List;
import java.util.function.Predicate;
import java.util.function.Supplier;

class RetryKit {
    static <T> T retry(int maxAttempts, long baseDelayMs,
                       Predicate<Throwable> retryOn,
                       Supplier<T> action, List<String> log) {
        // TODO: implement rules 1–5 from the statement
        return action.get();
    }
}
```

```java
// Challenge 5 – verification tests
import java.util.ArrayList;
import java.util.List;

class Main {
    static int passed = 0, total = 0;

    static void test(String name, Runnable body) {
        total++;
        try { body.run(); passed++; System.out.println("✅ PASS " + name); }
        catch (Throwable t) {
            System.out.println("❌ FAIL " + name + " – " + t.getMessage());
        }
    }

    static void expect(boolean cond, String msg) {
        if (!cond) throw new AssertionError(msg);
    }

    static class Transient extends RuntimeException {
        Transient(String m) { super(m); }
    }

    static class Flaky {               // fails `failures` times, then succeeds
        int calls = 0;
        final int failures;
        final RuntimeException error;
        Flaky(int failures, RuntimeException error) {
            this.failures = failures;
            this.error = error;
        }
        String click() {
            calls++;
            if (calls <= failures) throw error;
            return "OK";
        }
    }

    public static void main(String[] args) {
        test("succeeds after 2 failures", () -> {
            List<String> log = new ArrayList<>();
            Flaky f = new Flaky(2, new Transient("timeout"));
            String r = RetryKit.retry(3, 100,
                e -> e instanceof Transient, f::click, log);
            expect(r.equals("OK") && f.calls == 3, "calls: " + f.calls);
            expect(log.equals(List.of(
                "attempt 1 failed (timeout), waiting 100 ms",
                "attempt 2 failed (timeout), waiting 200 ms")), "log: " + log);
        });
        test("gives up after maxAttempts", () -> {
            List<String> log = new ArrayList<>();
            Flaky f = new Flaky(5, new Transient("timeout"));
            try {
                RetryKit.retry(3, 50, e -> true, f::click, log);
                expect(false, "no exception was thrown");
            } catch (Transient e) {
                expect(f.calls == 3, "calls: " + f.calls);
            }
            expect(log.size() == 3
                && log.get(2).equals("attempt 3 failed (timeout), giving up"),
                "log: " + log);
        });
        test("does not retry unrecoverable errors", () -> {
            List<String> log = new ArrayList<>();
            Flaky f = new Flaky(5, new IllegalArgumentException("HTTP 400"));
            try {
                RetryKit.retry(3, 50, e -> e instanceof Transient, f::click, log);
                expect(false, "no exception was thrown");
            } catch (IllegalArgumentException e) {
                expect(f.calls == 1, "calls: " + f.calls);
            }
            expect(log.equals(List.of(
                "attempt 1: unrecoverable error (HTTP 400)")),
                "log: " + log);
        });
        test("does not retry an AssertionError", () -> {
            int[] calls = {0};
            try {
                RetryKit.retry(3, 50, e -> true, () -> {
                    calls[0]++;
                    throw new AssertionError("wrong total");
                }, new ArrayList<>());
            } catch (AssertionError e) {
                expect(calls[0] == 1, "calls: " + calls[0]);
            }
        });
        test("rejects maxAttempts < 1", () -> {
            try {
                RetryKit.retry(0, 50, e -> true, () -> "x", new ArrayList<>());
                expect(false, "no exception was thrown");
            } catch (IllegalArgumentException e) {
                expect(e.getMessage().contains("at least 1"), e.getMessage());
            }
        });
        System.out.println("Result: " + passed + "/" + total
            + " tests passed");
        // → ✅ PASS succeeds after 2 failures
        // → ✅ PASS gives up after maxAttempts
        // → ✅ PASS does not retry unrecoverable errors
        // → ✅ PASS does not retry an AssertionError
        // → ✅ PASS rejects maxAttempts < 1
        // → Result: 5/5 tests passed
    }
}
```

```kotlin
// Challenge 5 – starter code
fun <T> retry(
    maxAttempts: Int = 3,
    baseDelayMs: Long = 100,
    retryOn: (Throwable) -> Boolean = { it is RuntimeException },
    log: MutableList<String> = mutableListOf(),
    action: () -> T,
): T {
    // TODO: implement rules 1–5 from the statement
    return action()
}
```

```kotlin
// Challenge 5 – verification tests
var tPassed = 0
var tTotal = 0

fun test(name: String, body: () -> Unit) {
    tTotal++
    try { body(); tPassed++; println("✅ PASS $name") }
    catch (t: Throwable) { println("❌ FAIL $name – ${t.message}") }
}

fun expect(cond: Boolean, msg: () -> String) {
    if (!cond) throw AssertionError(msg())
}

class Transient(msg: String) : RuntimeException(msg)

class Flaky(private val failures: Int, private val error: RuntimeException) {
    var calls = 0
    fun click(): String {
        calls++
        if (calls <= failures) throw error
        return "OK"
    }
}

fun main() {
    test("succeeds after 2 failures") {
        val log = mutableListOf<String>()
        val f = Flaky(2, Transient("timeout"))
        val r = retry(3, 100, { it is Transient }, log) { f.click() }
        expect(r == "OK" && f.calls == 3) { "calls: ${f.calls}" }
        expect(log == listOf(
            "attempt 1 failed (timeout), waiting 100 ms",
            "attempt 2 failed (timeout), waiting 200 ms")) { "log: $log" }
    }
    test("gives up after maxAttempts") {
        val log = mutableListOf<String>()
        val f = Flaky(5, Transient("timeout"))
        try {
            retry(3, 50, { true }, log) { f.click() }
            expect(false) { "no exception was thrown" }
        } catch (e: Transient) {
            expect(f.calls == 3) { "calls: ${f.calls}" }
        }
        val last = "attempt 3 failed (timeout), giving up"
        expect(log.size == 3 && log[2] == last) {
            "log: $log"
        }
    }
    test("does not retry unrecoverable errors") {
        val log = mutableListOf<String>()
        val f = Flaky(5, IllegalArgumentException("HTTP 400"))
        try {
            retry(3, 50, { it is Transient }, log) { f.click() }
            expect(false) { "no exception was thrown" }
        } catch (e: IllegalArgumentException) {
            expect(f.calls == 1) { "calls: ${f.calls}" }
        }
        expect(log == listOf("attempt 1: unrecoverable error (HTTP 400)")) {
            "log: $log"
        }
    }
    test("does not retry an AssertionError") {
        var calls = 0
        try {
            retry<String>(3, 50, { true }) {
                calls++
                throw AssertionError("wrong total")
            }
        } catch (e: AssertionError) {
            expect(calls == 1) { "calls: $calls" }
        }
    }
    test("rejects maxAttempts < 1") {
        try {
            retry(0) { "x" }
            expect(false) { "no exception was thrown" }
        } catch (e: IllegalArgumentException) {
            expect(e.message!!.contains("at least 1")) { e.message!! }
        }
    }
    println("Result: $tPassed/$tTotal tests passed")
    // → ✅ PASS succeeds after 2 failures
    // → ✅ PASS gives up after maxAttempts
    // → ✅ PASS does not retry unrecoverable errors
    // → ✅ PASS does not retry an AssertionError
    // → ✅ PASS rejects maxAttempts < 1
    // → Result: 5/5 tests passed
}
```

### 8.7 Challenge 6 (offline): "soft" assertions that report every difference

When you check an API response with ten fields, you do not want the test to stop at the first wrong field: you want the full list. Build the `SoftAssert` class:

1. `isTrue(condition, description)`: if the condition is false, record the description.
2. `areEqual(field, expected, actual)`: compare the values (including `null`) and, on a difference, record `field: expected X, got Y`.
3. Both methods return the object, so they can be chained.
4. `assertAll()` does nothing if everything is fine; otherwise it throws **a single** `AssertionError` with the message `N checks failed:` (or `1 check failed:`), followed by one line ` - failure` for every problem.

```java
// Challenge 6 – starter code
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

class SoftAssert {
    private final List<String> failures = new ArrayList<>();

    SoftAssert isTrue(boolean condition, String description) {
        // TODO: record the description if the condition is false
        return this;
    }

    SoftAssert areEqual(String field, Object expected, Object actual) {
        // TODO: use Objects.equals so that null is handled too
        return this;
    }

    List<String> failures() { return failures; }

    void assertAll() {
        // TODO: throw an AssertionError with all the failures
    }
}
```

```java
// Challenge 6 – verification tests
class Main {
    static int passed = 0, total = 0;

    static void test(String name, Runnable body) {
        total++;
        try { body.run(); passed++; System.out.println("✅ PASS " + name); }
        catch (Throwable t) {
            System.out.println("❌ FAIL " + name + " – " + t.getMessage());
        }
    }

    static void expect(boolean cond, String msg) {
        if (!cond) throw new AssertionError(msg);
    }

    static String messageOf(SoftAssert s) {
        try { s.assertAll(); return null; }
        catch (AssertionError e) { return e.getMessage(); }
    }

    public static void main(String[] args) {
        test("all correct: assertAll does not throw", () -> {
            SoftAssert s = new SoftAssert()
                .areEqual("status", 200, 200).isTrue(true, "has an id");
            expect(messageOf(s) == null && s.failures().isEmpty(),
                "" + s.failures());
        });
        test("collects two failures", () -> {
            SoftAssert s = new SoftAssert()
                .areEqual("status", 200, 500)
                .isTrue(false, "the product list is not empty")
                .areEqual("currency", "RON", "RON");
            String expected = "2 checks failed:\n"
                + " - status: expected 200, got 500\n"
                + " - the product list is not empty";
            expect(expected.equals(messageOf(s)), "message: " + messageOf(s));
        });
        test("singular for a single failure", () -> {
            SoftAssert s = new SoftAssert().isTrue(false, "token present");
            expect("1 check failed:\n - token present".equals(messageOf(s)),
                "message: " + messageOf(s));
        });
        test("compares null values correctly", () -> {
            SoftAssert s = new SoftAssert()
                .areEqual("phone", null, null)
                .areEqual("email", "ana@qa.ro", null);
            expect(s.failures().equals(java.util.List.of(
                "email: expected ana@qa.ro, got null")), "" + s.failures());
        });
        test("the methods can be chained", () -> {
            SoftAssert s = new SoftAssert();
            expect(s.isTrue(true, "x") == s && s.areEqual("a", 1, 1) == s,
                "the methods must return the same object");
        });
        System.out.println("Result: " + passed + "/" + total
            + " tests passed");
        // → ✅ PASS all correct: assertAll does not throw
        // → ✅ PASS collects two failures
        // → ✅ PASS singular for a single failure
        // → ✅ PASS compares null values correctly
        // → ✅ PASS the methods can be chained
        // → Result: 5/5 tests passed
    }
}
```

```kotlin
// Challenge 6 – starter code
class SoftAssert {
    private val _failures = mutableListOf<String>()
    val failures: List<String> get() = _failures

    fun isTrue(condition: Boolean, description: String): SoftAssert = apply {
        // TODO: record the description if the condition is false
    }

    fun areEqual(field: String, expected: Any?, actual: Any?): SoftAssert =
        apply {
        // TODO: in Kotlin, == also compares null values correctly
    }

    fun assertAll() {
        // TODO: throw an AssertionError with all the failures
    }
}
```

```kotlin
// Challenge 6 – verification tests
var tPassed = 0
var tTotal = 0

fun test(name: String, body: () -> Unit) {
    tTotal++
    try { body(); tPassed++; println("✅ PASS $name") }
    catch (t: Throwable) { println("❌ FAIL $name – ${t.message}") }
}

fun expect(cond: Boolean, msg: () -> String) {
    if (!cond) throw AssertionError(msg())
}

fun messageOf(s: SoftAssert): String? =
    try { s.assertAll(); null } catch (e: AssertionError) { e.message }

fun main() {
    test("all correct: assertAll does not throw") {
        val s = SoftAssert().areEqual("status", 200, 200).isTrue(true, "has an id")
        expect(messageOf(s) == null && s.failures.isEmpty()) { "${s.failures}" }
    }
    test("collects two failures") {
        val s = SoftAssert()
            .areEqual("status", 200, 500)
            .isTrue(false, "the product list is not empty")
            .areEqual("currency", "RON", "RON")
        val expected = "2 checks failed:\n" +
            " - status: expected 200, got 500\n" +
            " - the product list is not empty"
        expect(messageOf(s) == expected) { "message: ${messageOf(s)}" }
    }
    test("singular for a single failure") {
        val s = SoftAssert().isTrue(false, "token present")
        expect(messageOf(s) == "1 check failed:\n - token present") {
            "message: ${messageOf(s)}"
        }
    }
    test("compares null values correctly") {
        val s = SoftAssert()
            .areEqual("phone", null, null)
            .areEqual("email", "ana@qa.ro", null)
        expect(s.failures == listOf("email: expected ana@qa.ro, got null")) {
            "${s.failures}"
        }
    }
    test("the methods can be chained") {
        val s = SoftAssert()
        expect(s.isTrue(true, "x") === s && s.areEqual("a", 1, 1) === s) {
            "the methods must return the same object"
        }
    }
    println("Result: $tPassed/$tTotal tests passed")
    // → ✅ PASS all correct: assertAll does not throw
    // → ✅ PASS collects two failures
    // → ✅ PASS singular for a single failure
    // → ✅ PASS compares null values correctly
    // → ✅ PASS the methods can be chained
    // → Result: 5/5 tests passed
}
```

### 8.8 Challenge 7 (offline): defensive parsing of a duration from the configuration

The suite's configuration file contains timeouts written by humans: `"250ms"`, `"1.5s"`, `" 2 s "`, `"0,5s"`, `"3min"`. Write the `parseDurationMs` function, which returns the duration in milliseconds (rounded to the nearest integer) and fails **clearly** for bad input:

1. `null` or blank text → `IllegalArgumentException("duration is missing")`.
2. Format: a number (with `.` or `,` as the decimal separator), optional spaces, then the unit `ms`, `s` or `min` (case does not matter).
3. Any other unit → `IllegalArgumentException("unknown unit 'h' in '2h'")`.
4. Anything else (no number, a negative number, extra text) → `IllegalArgumentException("invalid format: 'abc'")`.

```java
// Challenge 7 – starter code
class Durations {
    static long parseDurationMs(String raw) {
        // TODO: handle all the formats and errors from the statement
        return Long.parseLong(raw.replace("ms", ""));
    }
}
```

```java
// Challenge 7 – verification tests
class Main {
    static int passed = 0, total = 0;

    static void test(String name, Runnable body) {
        total++;
        try { body.run(); passed++; System.out.println("✅ PASS " + name); }
        catch (Throwable t) {
            System.out.println("❌ FAIL " + name + " – " + t.getMessage());
        }
    }

    static void expect(boolean cond, String msg) {
        if (!cond) throw new AssertionError(msg);
    }

    static String errorOf(String raw) {
        try { Durations.parseDurationMs(raw); return "no error"; }
        catch (IllegalArgumentException e) { return e.getMessage(); }
    }

    public static void main(String[] args) {
        test("milliseconds and seconds", () -> {
            long a = Durations.parseDurationMs("250ms");
            long b = Durations.parseDurationMs("1.5s");
            expect(a == 250 && b == 1500, a + ", " + b);
        });
        test("spaces, comma and capitals", () -> {
            long a = Durations.parseDurationMs(" 2 s ");
            long b = Durations.parseDurationMs("0,5S");
            expect(a == 2000 && b == 500, a + ", " + b);
        });
        test("minutes", () -> {
            long a = Durations.parseDurationMs("3min");
            expect(a == 180000, "" + a);
        });
        test("missing", () -> {
            expect(errorOf(null).equals("duration is missing"), errorOf(null));
            expect(errorOf("   ").equals("duration is missing"), errorOf("   "));
        });
        test("unknown unit", () -> {
            String m = errorOf("2h");
            expect(m.equals("unknown unit 'h' in '2h'"), m);
        });
        test("invalid format", () -> {
            String a = errorOf("abc"), b = errorOf("-5s");
            expect(a.equals("invalid format: 'abc'"), a);
            expect(b.equals("invalid format: '-5s'"), b);
        });
        System.out.println("Result: " + passed + "/" + total
            + " tests passed");
        // → ✅ PASS milliseconds and seconds
        // → ✅ PASS spaces, comma and capitals
        // → ✅ PASS minutes
        // → ✅ PASS missing
        // → ✅ PASS unknown unit
        // → ✅ PASS invalid format
        // → Result: 6/6 tests passed
    }
}
```

```kotlin
// Challenge 7 – starter code
fun parseDurationMs(raw: String?): Long {
    // TODO: handle all the formats and errors from the statement
    return raw!!.removeSuffix("ms").toLong()
}
```

```kotlin
// Challenge 7 – verification tests
var tPassed = 0
var tTotal = 0

fun test(name: String, body: () -> Unit) {
    tTotal++
    try { body(); tPassed++; println("✅ PASS $name") }
    catch (t: Throwable) { println("❌ FAIL $name – ${t.message}") }
}

fun expect(cond: Boolean, msg: () -> String) {
    if (!cond) throw AssertionError(msg())
}

fun errorOf(raw: String?): String? = try {
    parseDurationMs(raw); "no error"
} catch (e: IllegalArgumentException) {
    e.message
}

fun main() {
    test("milliseconds and seconds") {
        val a = parseDurationMs("250ms"); val b = parseDurationMs("1.5s")
        expect(a == 250L && b == 1500L) { "$a, $b" }
    }
    test("spaces, comma and capitals") {
        val a = parseDurationMs(" 2 s "); val b = parseDurationMs("0,5S")
        expect(a == 2000L && b == 500L) { "$a, $b" }
    }
    test("minutes") {
        val a = parseDurationMs("3min")
        expect(a == 180_000L) { "$a" }
    }
    test("missing") {
        expect(errorOf(null) == "duration is missing") { "${errorOf(null)}" }
        expect(errorOf("   ") == "duration is missing") { "${errorOf("   ")}" }
    }
    test("unknown unit") {
        val m = errorOf("2h")
        expect(m == "unknown unit 'h' in '2h'") { "$m" }
    }
    test("invalid format") {
        expect(errorOf("abc") == "invalid format: 'abc'") { "${errorOf("abc")}" }
        expect(errorOf("-5s") == "invalid format: '-5s'") { "${errorOf("-5s")}" }
    }
    println("Result: $tPassed/$tTotal tests passed")
    // → ✅ PASS milliseconds and seconds
    // → ✅ PASS spaces, comma and capitals
    // → ✅ PASS minutes
    // → ✅ PASS missing
    // → ✅ PASS unknown unit
    // → ✅ PASS invalid format
    // → Result: 6/6 tests passed
}
```

### 8.9 Challenge 8 (offline): fluent assertions on page elements

Build a small set of assertions for the fake element `UiElement(locator, text, visible, enabled)`. In Kotlin you write them as **extension functions**; in Java, as a **fluent wrapper** `UiAssert.assertThat(element)`. Every check returns the object, so it can be chained, and on failure it throws an `AssertionError` with a precise message:

| The check (Kotlin / Java) | The failure message |
|---|---|
| `shouldBeVisible()` / `isVisible()` | `button#pay: is not visible` |
| `shouldBeEnabled()` / `isEnabled()` | `button#pay: is disabled` |
| `shouldHaveText(t)` / `hasText(t)` | `h1.title: expected text 'Cart' but was 'Card'` |

For the text, compare after removing the spaces at both ends and reducing any sequence of whitespace (including `\n`) to a single space. The "case-insensitive" variant (`ignoreCase = true` in Kotlin, `hasTextIgnoringCase` in Java) compares without taking upper and lower case into account.

```java
// Challenge 8 – starter code
record UiElement(String locator, String text, boolean visible, boolean enabled) {}

class UiAssert {
    private final UiElement el;
    private UiAssert(UiElement el) { this.el = el; }
    static UiAssert assertThat(UiElement el) { return new UiAssert(el); }

    UiAssert isVisible() { return this; }             // TODO
    UiAssert isEnabled() { return this; }             // TODO
    UiAssert hasText(String expected) { return this; }            // TODO
    UiAssert hasTextIgnoringCase(String expected) { return this; } // TODO
}
```

```java
// Challenge 8 – verification tests
class Main {
    static int passed = 0, total = 0;

    static void test(String name, Runnable body) {
        total++;
        try { body.run(); passed++; System.out.println("✅ PASS " + name); }
        catch (Throwable t) {
            System.out.println("❌ FAIL " + name + " – " + t.getMessage());
        }
    }

    static void expect(boolean cond, String msg) {
        if (!cond) throw new AssertionError(msg);
    }

    static String failureOf(Runnable check) {
        try { check.run(); return "no failure"; }
        catch (AssertionError e) { return e.getMessage(); }
    }

    public static void main(String[] args) {
        UiElement pay = new UiElement("button#pay", "Pay now", true, true);
        test("the chain passes on a correct element", () ->
            UiAssert.assertThat(pay).isVisible().isEnabled().hasText("Pay now"));
        test("invisible element", () -> {
            UiElement e = new UiElement("button#pay", "Pay now", false, true);
            String m = failureOf(() -> UiAssert.assertThat(e).isVisible());
            expect(m.equals("button#pay: is not visible"), m);
        });
        test("disabled element", () -> {
            UiElement e = new UiElement("button#pay", "Pay now", true, false);
            String m = failureOf(() -> UiAssert.assertThat(e).isEnabled());
            expect(m.equals("button#pay: is disabled"), m);
        });
        test("different text", () -> {
            UiElement e = new UiElement("h1.title", "Card", true, true);
            String m = failureOf(() -> UiAssert.assertThat(e).hasText("Cart"));
            expect(m.equals("h1.title: expected text 'Cart' but was 'Card'"), m);
        });
        test("whitespace is normalised", () -> {
            UiElement e = new UiElement("p.total", "  Total:\n   120 RON ",
                true, true);
            UiAssert.assertThat(e).hasText("Total: 120 RON");
        });
        test("case-insensitive comparison", () -> {
            UiElement e = new UiElement("span.status", "PAID", true, true);
            UiAssert.assertThat(e).hasTextIgnoringCase("paid");
            String m = failureOf(() -> UiAssert.assertThat(e).hasText("paid"));
            expect(!m.equals("no failure"),
                "hasText must be case-sensitive");
        });
        System.out.println("Result: " + passed + "/" + total
            + " tests passed");
        // → ✅ PASS the chain passes on a correct element
        // → ✅ PASS invisible element
        // → ✅ PASS disabled element
        // → ✅ PASS different text
        // → ✅ PASS whitespace is normalised
        // → ✅ PASS case-insensitive comparison
        // → Result: 6/6 tests passed
    }
}
```

```kotlin
// Challenge 8 – starter code
data class UiElement(
    val locator: String,
    val text: String,
    val visible: Boolean,
    val enabled: Boolean = true,
)

fun UiElement.shouldBeVisible(): UiElement = this                 // TODO
fun UiElement.shouldBeEnabled(): UiElement = this                 // TODO
fun UiElement.shouldHaveText(
    expected: String,
    ignoreCase: Boolean = false,
): UiElement = this                                               // TODO
```

```kotlin
// Challenge 8 – verification tests
var tPassed = 0
var tTotal = 0

fun test(name: String, body: () -> Unit) {
    tTotal++
    try { body(); tPassed++; println("✅ PASS $name") }
    catch (t: Throwable) { println("❌ FAIL $name – ${t.message}") }
}

fun expect(cond: Boolean, msg: () -> String) {
    if (!cond) throw AssertionError(msg())
}

fun failureOf(check: () -> Unit): String? =
    try { check(); "no failure" } catch (e: AssertionError) { e.message }

fun main() {
    val pay = UiElement("button#pay", "Pay now", visible = true)
    test("the chain passes on a correct element") {
        pay.shouldBeVisible().shouldBeEnabled().shouldHaveText("Pay now")
    }
    test("invisible element") {
        val m = failureOf { pay.copy(visible = false).shouldBeVisible() }
        expect(m == "button#pay: is not visible") { "$m" }
    }
    test("disabled element") {
        val m = failureOf { pay.copy(enabled = false).shouldBeEnabled() }
        expect(m == "button#pay: is disabled") { "$m" }
    }
    test("different text") {
        val title = UiElement("h1.title", "Card", visible = true)
        val m = failureOf { title.shouldHaveText("Cart") }
        expect(m == "h1.title: expected text 'Cart' but was 'Card'") { "$m" }
    }
    test("whitespace is normalised") {
        UiElement("p.total", "  Total:\n   120 RON ", visible = true)
            .shouldHaveText("Total: 120 RON")
    }
    test("case-insensitive comparison") {
        val status = UiElement("span.status", "PAID", visible = true)
        status.shouldHaveText("paid", ignoreCase = true)
        val m = failureOf { status.shouldHaveText("paid") }
        expect(m != "no failure") {
            "shouldHaveText must be case-sensitive"
        }
    }
    println("Result: $tPassed/$tTotal tests passed")
    // → ✅ PASS the chain passes on a correct element
    // → ✅ PASS invisible element
    // → ✅ PASS disabled element
    // → ✅ PASS different text
    // → ✅ PASS whitespace is normalised
    // → ✅ PASS case-insensitive comparison
    // → Result: 6/6 tests passed
}
```

#### 🕵️ The Tester's Eye: what do the tests above actually check?

Look at the tests of Challenge 5: none of them really sleeps and none opens a browser, yet they all check exactly the behaviour that matters in a real suite (how many times the action is called, what is written to the log, which exception comes out). This is the advantage of test doubles (`Flaky`, `UiElement`, `FakeClock`): the resilience logic is tested in milliseconds, and in Session 7 you will connect it to Selenium and Playwright without rewriting it.

## **Chapter 9: Recap, Conclusions and the Practical Mission 🎯**

### 9.1 Recap

| Concept | ☕ Java 21 | 🟣 Kotlin 2.0 |
|---|---|---|
| Standalone function | A `static` method in a class | A top-level function |
| Default values | Overloading, builder | `count: Int = 3` + named parameters |
| Variable arguments | `String... tags` | `vararg tags: String`, spread `*arr` |
| Composite result | `record` | `data class` + destructuring |
| Lambda | Functional interface (`Predicate`, `Supplier`...) | Function type `(T) -> R`, `it` |
| Function reference | `Main::isSuccess` | `::isSuccess` |
| Checked exceptions | Yes: `throws` is mandatory | They do not exist (`@Throws` for Java) |
| `try` | Statement | Expression (it has a value) |
| Validations | `if` + `throw`, `Objects.requireNonNull` | `require`, `check`, `requireNotNull` |
| Resources | try-with-resources | `use { }` |
| Error as a value | `sealed interface` + `record` | `runCatching`, `Result<T>` |
| Extensions | Utility class / fluent wrapper | Extension functions and properties |

Three ideas to take with you:

1. **A good test function** has parameters with clear names, returns a result (it does not just print) and fails early, with a message that says what was expected and what was found.
2. **Errors come in families:** defect, environment, data. Each has its own reaction; only transient environment errors are retried, with a limit, backoff and a log.
3. **`AssertionError` is not an `Exception`.** Do not swallow it with `catch (Throwable)` or `runCatching`, and your retry must never retry it.

### 9.2 The practical mission

In the course project (the `java-tests` and `kotlin-tests` modules, package `eu.qualiadept.jvm.s3`), build a small **"resilience kit"** that you will reuse in the following sessions:

1. **`RetryKit`** from Challenge 5, extended with backoff with jitter (Chapter 4.3) and a `Random` parameter, so the tests stay reproducible.
2. **`waitUntil`** with a deadline and an injectable clock (Chapter 4.5), plus a test that shows it expires exactly after the timeout.
3. **`SoftAssert`** from Challenge 6, used in a test that checks five fields of a simulated API response (`Map<String, Object>`).
4. A **custom exception** for each family of errors (defect, environment, data) and a `classify(Throwable)` function that returns the family.
5. A short `README.md` with a "when I use retry and when I don't" table, written for the colleagues who will use the kit.

Success criterion: every component has at least one test that fails if you deliberately break the implementation.

## **Bonus Chapter: Three Incidents about Unhandled Errors, Retries and Wrong Parameters 🕰️**

**🧠 Perspective**

All the concepts in this session (error handling, retry with backoff, parameter validation) were learned "the hard way" by systems used by hundreds of millions of people. The three incidents below are publicly documented by the companies involved. The figures are those from their reports or from the specialist press, and we present them with due caution.

### B.1 Google Cloud: an empty field, a null pointer and a restart without backoff (12 June 2025)

On 12 June 2025, at around 10:45 (Pacific time), a policy change was written into the tables used by **Service Control**, the Google Cloud component that checks the authorisation and the quotas of every API call. According to the report published by Google, the policy had unintended **blank** fields and was replicated globally within seconds. The code that read it had been added on 29 May, **without error handling and without being protected by a feature flag**. When it hit the missing value, a *null pointer* occurred, and the binary went into a crash loop, in all regions at once.

The recovery took several hours and taught a second lesson: on restart, in the large regions, the instances hit the backing database simultaneously, because **randomised exponential backoff** was missing. The "herd effect" prolonged the outage. Many services that depended on Google Cloud were affected that day.

What would the defence have looked like, in both languages? A value that can be missing is handled explicitly, and the new behaviour runs only if the flag is on:

```java
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

class Main {
    static long quotaLimit(Map<String, String> policy, boolean featureEnabled) {
        if (!featureEnabled) return 1000;          // the old behaviour
        return Optional.ofNullable(policy.get("limit"))
            .filter(s -> !s.isBlank())
            .map(Long::parseLong)
            .orElse(1000L);                        // a safe default value
    }

    public static void main(String[] args) {
        Map<String, String> broken = new HashMap<>();
        broken.put("limit", "");                   // a blank field, as in the incident
        System.out.println(quotaLimit(Map.of("limit", "250"), true)); // → 250
        System.out.println(quotaLimit(broken, true));                 // → 1000
        System.out.println(quotaLimit(broken, false));                // → 1000
    }
}
```

```kotlin
fun quotaLimit(policy: Map<String, String?>, featureEnabled: Boolean): Long {
    if (!featureEnabled) return 1000               // the old behaviour
    return policy["limit"]?.takeIf { it.isNotBlank() }?.toLongOrNull() ?: 1000
}

fun main() {
    println(quotaLimit(mapOf("limit" to "250"), true))        // → 250
    println(quotaLimit(mapOf("limit" to ""), true))           // → 1000
    println(quotaLimit(mapOf("limit" to null), true))         // → 1000
}
```

**The lesson for testers:** tests "with ugly data" (blank fields, `null`, missing values) are not optional. And new code, shipped behind a feature flag, is tested **both** with the flag off **and** with it on.

![Photo 4 — A Google data centre](/images/sessions/java-kotlin-for-testing/photos/jk_s3_google_dc.jpg)

*Photo 4 — A Google data centre: the same configuration reaches every region within seconds, mistakes included. Source: Chad Davis, Wikimedia Commons, licence CC BY 2.0*

### B.2 AWS DynamoDB: the retry storm (20 September 2015)

On the morning of 20 September 2015, in the AWS us-east-1 region (Northern Virginia), the DynamoDB database had hours of errors. According to the summary published by Amazon, the storage servers periodically ask a **metadata service** for the list of partitions they manage. The responses had become large (partly because of the recently introduced global secondary indexes), and a brief network problem caused some of the requests to exceed the time limit. The servers that got no answer took themselves out of service and **retried**, adding even more load on the metadata service, which answered even more slowly. The loop fed itself, and the engineers had to pause the requests temporarily and add capacity. Other dependent AWS services (SQS, EC2 Auto Scaling, CloudWatch) and well-known websites running there were affected too.

The simulation below shows the mechanism, simplified: a server that can answer 1000 requests per second, 1100 clients and two retry strategies.

```java
class Main {
    // every second: new requests + retries;
    // everything above the capacity fails and will be retried
    static int[] simulate(int clients, int capacity, boolean backoff,
                          int seconds) {
        int[] load = new int[seconds];
        int[] retries = new int[seconds + 8];
        for (int t = 0; t < seconds; t++) {
            load[t] = clients + retries[t];
            int failed = Math.max(0, load[t] - capacity);
            if (!backoff) {
                retries[t + 1] += failed;              // everyone retries immediately
            } else {
                for (int k = 1; k <= 4; k++)           // spread over 4 seconds
                    retries[t + k] += failed / 4;
            }
        }
        return load;
    }

    public static void main(String[] args) {
        int[] immediate = simulate(1100, 1000, false, 6);
        int[] spread = simulate(1100, 1000, true, 6);
        System.out.println(java.util.Arrays.toString(immediate));
        System.out.println(java.util.Arrays.toString(spread));
        // → [1100, 1200, 1300, 1400, 1500, 1600]
        // → [1100, 1125, 1156, 1195, 1243, 1278]
    }
}
```

```kotlin
fun simulate(clients: Int, capacity: Int, backoff: Boolean,
             seconds: Int): List<Int> {
    val load = IntArray(seconds)
    val retries = IntArray(seconds + 8)
    for (t in 0 until seconds) {
        load[t] = clients + retries[t]
        val failed = maxOf(0, load[t] - capacity)
        if (!backoff) retries[t + 1] += failed
        else for (k in 1..4) retries[t + k] += failed / 4
    }
    return load.toList()
}

fun main() {
    println(simulate(1100, 1000, backoff = false, seconds = 6))
    println(simulate(1100, 1000, backoff = true, seconds = 6))
    // → [1100, 1200, 1300, 1400, 1500, 1600]
    // → [1100, 1125, 1156, 1195, 1243, 1278]
}
```

![Fig. 15 — Server load: immediate retries vs. spread retries](/images/sessions/java-kotlin-for-testing/jk_s3_en/fig15_retry_storm.png)

*Fig. 15 — Server load: immediate retries vs. spread retries:*
- **The red line:** every client retries immediately; the load grows every second, and the overload never dies down.
- **The green line:** the retries are spread over the next four seconds; the load grows much more slowly (1516 vs. 2200 requests after 12 seconds), and the team gains time to step in, for example to add capacity.
- **The dashed line:** the server's capacity (1000 requests per second).

**The lesson for testers:** a performance test that starts 500 virtual users with immediate retry can "knock over" a healthy test environment and report a problem that does not exist, or hide one that does. The client's retry strategy is part of the scenario under test.

![Photo 5 — Data centres in Ashburn, Virginia](/images/sessions/java-kotlin-for-testing/photos/jk_s3_ashburn.jpg)

*Photo 5 — Ashburn, Northern Virginia, one of the largest concentrations of data centres in the world, the area of the AWS us-east-1 region. Source: Theodore Christopher, Wikimedia Commons, licence CC0*

### B.3 Amazon S3: a mistyped parameter (28 February 2017)

On 28 February 2017, the Amazon S3 storage service in the us-east-1 region was unavailable for about four hours, and with it a host of websites and applications. According to Amazon's report, an authorised engineer was debugging a slowdown in the billing system and ran a command from an established *playbook*, which was meant to take **a small number** of servers out of service. One of the command's parameters was **entered incorrectly**, and the command removed many more servers, including some of those supporting two critical subsystems (the index and the data placement). These had to be fully restarted, which, at the scale of the region, took hours.

Among the measures Amazon announced: the tool was changed to remove capacity **more slowly** and to **refuse** any command that would have taken a subsystem below its minimum required capacity. It is exactly a guard clause, as in Chapter 1, and in Kotlin named parameters make a wrong call much more visible:

```kotlin
fun removeServers(fleetSize: Int, toRemove: Int, minRemaining: Int): Int {
    require(toRemove in 1..fleetSize) { "invalid number of servers: $toRemove" }
    require(fleetSize - toRemove >= minRemaining) {
        "Refused: ${fleetSize - toRemove} servers would remain, " +
            "the minimum is $minRemaining"
    }
    return fleetSize - toRemove
}

fun main() {
    println(removeServers(fleetSize = 120, toRemove = 12, minRemaining = 100))
    // → 108
    runCatching {
        removeServers(fleetSize = 120, toRemove = 112, minRemaining = 100)
    }.onFailure { println(it.message) }
    // → Refused: 8 servers would remain, the minimum is 100
}
```

```java
class Main {
    static int removeServers(int fleetSize, int toRemove, int minRemaining) {
        if (toRemove < 1 || toRemove > fleetSize)
            throw new IllegalArgumentException(
                "invalid number of servers: " + toRemove);
        if (fleetSize - toRemove < minRemaining)
            throw new IllegalArgumentException("Refused: "
                + (fleetSize - toRemove) + " servers would remain, the minimum is "
                + minRemaining);
        return fleetSize - toRemove;
    }

    public static void main(String[] args) {
        System.out.println(removeServers(120, 12, 100));     // → 108
        try { removeServers(120, 112, 100); }
        catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
        // → Refused: 8 servers would remain, the minimum is 100
    }
}
```

**The lesson for testers:** internal tools (maintenance scripts, test data cleanup jobs, environment reset commands) are code too, and they must be tested, especially on boundary values. The test "what happens if I enter 112 instead of 12?" is exactly the test worth writing.

#### 💡 QualiAdept Analogy: "The pharmacist's scale"

A good pharmacist does not hand out a medicine just because it is written on the prescription. They check the dose: if the prescription says "100 pills a day" instead of "1", they refuse and call the doctor. The guard clauses in your functions are the pharmacist: they do not assume the caller wrote it correctly; they check, and politely refuse, with a clear message, anything that could do harm.

## **Appendix: Challenge Solutions 🔑**

The solutions to Challenges 1–4 are identical to the model solutions on the LMS; the results in the `// →` comments are the ones obtained by running them on a real JVM.

### A.1 Challenge 1: A Retry Mechanism for a Flaky Action

```java
// Challenge 1 – solution (Java)
import java.util.List;

class Main {
    public static int retryUntilSuccess(List<Boolean> outcomes, int maxAttempts) {
        int attempt = 0;
        for (boolean ok : outcomes) {
            attempt++;
            if (attempt > maxAttempts) {
                return -1;
            }
            if (ok) {
                return attempt;
            }
        }
        return -1;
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
        check("Succeeds on the third of 3 attempts", retryUntilSuccess(List.of(false, false, true), 3), 3);
        // → PASS Succeeds on the third of 3 attempts
        check("Succeeds on the first try", retryUntilSuccess(List.of(true, false), 3), 1);
        // → PASS Succeeds on the first try
        check("Would succeed on the 4th, but the limit is 3", retryUntilSuccess(List.of(false, false, false, true), 3), -1);
        // → PASS Would succeed on the 4th, but the limit is 3
        check("No successful attempt", retryUntilSuccess(List.of(false, false), 5), -1);
        // → PASS No successful attempt
        check("maxAttempts = 1 means no retry", retryUntilSuccess(List.of(false, true), 1), -1);
        // → PASS maxAttempts = 1 means no retry
        check("Empty list of attempts", retryUntilSuccess(List.of(), 3), -1);
        // → PASS Empty list of attempts
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 6/6 tests passed
    }
}
```

```kotlin
// Challenge 1 – solution (Kotlin)
fun retryUntilSuccess(outcomes: List<Boolean>, maxAttempts: Int = 3): Int {
    var attempt = 0
    for (ok in outcomes) {
        attempt++
        if (attempt > maxAttempts) {
            return -1
        }
        if (ok) {
            return attempt
        }
    }
    return -1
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
    check("Succeeds on the third of 3 attempts", retryUntilSuccess(listOf(false, false, true), 3), 3)
    // → PASS Succeeds on the third of 3 attempts
    check("Succeeds on the first try", retryUntilSuccess(listOf(true, false), 3), 1)
    // → PASS Succeeds on the first try
    check("Would succeed on the 4th, but the limit is 3", retryUntilSuccess(listOf(false, false, false, true), 3), -1)
    // → PASS Would succeed on the 4th, but the limit is 3
    check("No successful attempt", retryUntilSuccess(listOf(false, false), 5), -1)
    // → PASS No successful attempt
    check("maxAttempts = 1 means no retry", retryUntilSuccess(listOf(false, true), 1), -1)
    // → PASS maxAttempts = 1 means no retry
    check("Empty list of attempts", retryUntilSuccess(listOf(), 3), -1)
    // → PASS Empty list of attempts
    println("Result: $passed/$total tests passed")
    // → Result: 6/6 tests passed
}
```

### A.2 Challenge 2: The Log Line for Every Retry

```java
// Challenge 2 – solution (Java)
class Main {
    public static String formatRetryLog(String action, int attempt, int maxAttempts, boolean success) {
        String status = success ? "OK" : "FAILED";
        return "[RETRY " + attempt + "/" + maxAttempts + "] " + action + " -> " + status;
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
        check("Succeeded on the second attempt", formatRetryLog("click Save", 2, 3, true), "[RETRY 2/3] click Save -> OK");
        // → PASS Succeeded on the second attempt
        check("Failed after every attempt", formatRetryLog("open Dashboard", 3, 3, false), "[RETRY 3/3] open Dashboard -> FAILED");
        // → PASS Failed after every attempt
        check("First attempt succeeded", formatRetryLog("login", 1, 5, true), "[RETRY 1/5] login -> OK");
        // → PASS First attempt succeeded
        check("Diacritics in the action name are kept", formatRetryLog("apasă Salvează", 2, 2, false), "[RETRY 2/2] apasă Salvează -> FAILED");
        // → PASS Diacritics in the action name are kept
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 4/4 tests passed
    }
}
```

```kotlin
// Challenge 2 – solution (Kotlin)
fun formatRetryLog(action: String, attempt: Int, maxAttempts: Int, success: Boolean): String {
    var status = "FAILED"
    if (success) {
        status = "OK"
    }
    return "[RETRY $attempt/$maxAttempts] $action -> $status"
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
    check("Succeeded on the second attempt", formatRetryLog("click Save", 2, 3, true), "[RETRY 2/3] click Save -> OK")
    // → PASS Succeeded on the second attempt
    check("Failed after every attempt", formatRetryLog("open Dashboard", 3, 3, false), "[RETRY 3/3] open Dashboard -> FAILED")
    // → PASS Failed after every attempt
    check("First attempt succeeded", formatRetryLog("login", 1, 5, true), "[RETRY 1/5] login -> OK")
    // → PASS First attempt succeeded
    check("Diacritics in the action name are kept", formatRetryLog("apasă Salvează", 2, 2, false), "[RETRY 2/2] apasă Salvează -> FAILED")
    // → PASS Diacritics in the action name are kept
    println("Result: $passed/$total tests passed")
    // → Result: 4/4 tests passed
}
```

### A.3 Challenge 3: The API Host for Each Environment (no NullPointerException)

```java
// Challenge 3 – solution (Java)
class Main {
    public static String resolveApiHost(String env) {
        if (env == null) {
            return "INVALID";
        }
        switch (env.trim()) {
            case "dev":
                return "localhost:8080";
            case "staging":
                return "staging.example.com";
            case "prod":
                return "apps.qualiadept.eu";
            default:
                return "INVALID";
        }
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
        check("dev -> localhost", resolveApiHost("dev"), "localhost:8080");
        // → PASS dev -> localhost
        check("staging", resolveApiHost("staging"), "staging.example.com");
        // → PASS staging
        check("prod -> hapifyMe", resolveApiHost("prod"), "apps.qualiadept.eu");
        // → PASS prod -> hapifyMe
        check("Leading and trailing spaces are ignored", resolveApiHost("  staging "), "staging.example.com");
        // → PASS Leading and trailing spaces are ignored
        check("null -> INVALID, no NullPointerException", resolveApiHost(null), "INVALID");
        // → PASS null -> INVALID, no NullPointerException
        check("Unknown environment -> INVALID", resolveApiHost("uat"), "INVALID");
        // → PASS Unknown environment -> INVALID
        check("The comparison is case-sensitive", resolveApiHost("PROD"), "INVALID");
        // → PASS The comparison is case-sensitive
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 7/7 tests passed
    }
}
```

```kotlin
// Challenge 3 – solution (Kotlin)
fun resolveApiHost(env: String?): String {
    if (env == null) {
        return "INVALID"
    }
    val name = env.trim()
    if (name == "dev") {
        return "localhost:8080"
    } else if (name == "staging") {
        return "staging.example.com"
    } else if (name == "prod") {
        return "apps.qualiadept.eu"
    }
    return "INVALID"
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
    check("dev -> localhost", resolveApiHost("dev"), "localhost:8080")
    // → PASS dev -> localhost
    check("staging", resolveApiHost("staging"), "staging.example.com")
    // → PASS staging
    check("prod -> hapifyMe", resolveApiHost("prod"), "apps.qualiadept.eu")
    // → PASS prod -> hapifyMe
    check("Leading and trailing spaces are ignored", resolveApiHost("  staging "), "staging.example.com")
    // → PASS Leading and trailing spaces are ignored
    check("null -> INVALID, no NullPointerException", resolveApiHost(null), "INVALID")
    // → PASS null -> INVALID, no NullPointerException
    check("Unknown environment -> INVALID", resolveApiHost("uat"), "INVALID")
    // → PASS Unknown environment -> INVALID
    check("The comparison is case-sensitive", resolveApiHost("PROD"), "INVALID")
    // → PASS The comparison is case-sensitive
    println("Result: $passed/$total tests passed")
    // → Result: 7/7 tests passed
}
```

### A.4 Challenge 4: Stable, Flaky or Failed?

```java
// Challenge 4 – solution (Java)
class Main {
    public static String classifyRetryOutcome(int attemptsUsed, int maxAttempts, boolean finalSuccess) {
        if (attemptsUsed < 1 || attemptsUsed > maxAttempts) {
            return "INVALID";
        }
        if (!finalSuccess) {
            return "FAILED";
        }
        return attemptsUsed == 1 ? "STABLE" : "FLAKY";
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
        check("Passed first time: STABLE", classifyRetryOutcome(1, 3, true), "STABLE");
        // → PASS Passed first time: STABLE
        check("Passed on the second attempt: FLAKY", classifyRetryOutcome(2, 3, true), "FLAKY");
        // → PASS Passed on the second attempt: FLAKY
        check("Passed on the last allowed attempt: FLAKY", classifyRetryOutcome(3, 3, true), "FLAKY");
        // → PASS Passed on the last allowed attempt: FLAKY
        check("Never passed: FAILED", classifyRetryOutcome(3, 3, false), "FAILED");
        // → PASS Never passed: FAILED
        check("0 attempts: INVALID", classifyRetryOutcome(0, 3, true), "INVALID");
        // → PASS 0 attempts: INVALID
        check("More attempts than the limit: INVALID", classifyRetryOutcome(4, 3, false), "INVALID");
        // → PASS More attempts than the limit: INVALID
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 6/6 tests passed
    }
}
```

```kotlin
// Challenge 4 – solution (Kotlin)
fun classifyRetryOutcome(attemptsUsed: Int, maxAttempts: Int, finalSuccess: Boolean): String {
    if (attemptsUsed < 1 || attemptsUsed > maxAttempts) {
        return "INVALID"
    }
    if (!finalSuccess) {
        return "FAILED"
    }
    if (attemptsUsed == 1) {
        return "STABLE"
    }
    return "FLAKY"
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
    check("Passed first time: STABLE", classifyRetryOutcome(1, 3, true), "STABLE")
    // → PASS Passed first time: STABLE
    check("Passed on the second attempt: FLAKY", classifyRetryOutcome(2, 3, true), "FLAKY")
    // → PASS Passed on the second attempt: FLAKY
    check("Passed on the last allowed attempt: FLAKY", classifyRetryOutcome(3, 3, true), "FLAKY")
    // → PASS Passed on the last allowed attempt: FLAKY
    check("Never passed: FAILED", classifyRetryOutcome(3, 3, false), "FAILED")
    // → PASS Never passed: FAILED
    check("0 attempts: INVALID", classifyRetryOutcome(0, 3, true), "INVALID")
    // → PASS 0 attempts: INVALID
    check("More attempts than the limit: INVALID", classifyRetryOutcome(4, 3, false), "INVALID")
    // → PASS More attempts than the limit: INVALID
    println("Result: $passed/$total tests passed")
    // → Result: 6/6 tests passed
}
```

### A.5 Solution to Challenge 5

```java
// Solution to Challenge 5
import java.util.List;
import java.util.function.Predicate;
import java.util.function.Supplier;

class RetryKit {
    static <T> T retry(int maxAttempts, long baseDelayMs,
                       Predicate<Throwable> retryOn,
                       Supplier<T> action, List<String> log) {
        if (maxAttempts < 1)
            throw new IllegalArgumentException(
                "maxAttempts must be at least 1");
        for (int attempt = 1; ; attempt++) {
            try {
                return action.get();
            } catch (RuntimeException e) {   // AssertionError passes through
                String msg = e.getMessage();
                if (!retryOn.test(e)) {
                    log.add("attempt " + attempt + ": unrecoverable error ("
                        + msg + ")");
                    throw e;
                }
                if (attempt == maxAttempts) {
                    log.add("attempt " + attempt + " failed ("
                        + msg + "), giving up");
                    throw e;
                }
                long wait = baseDelayMs * (1L << (attempt - 1));
                log.add("attempt " + attempt + " failed ("
                    + msg + "), waiting " + wait + " ms");
            }
        }
    }
}
```

```kotlin
// Solution to Challenge 5
fun <T> retry(
    maxAttempts: Int = 3,
    baseDelayMs: Long = 100,
    retryOn: (Throwable) -> Boolean = { it is RuntimeException },
    log: MutableList<String> = mutableListOf(),
    action: () -> T,
): T {
    require(maxAttempts >= 1) { "maxAttempts must be at least 1" }
    var attempt = 1
    while (true) {
        try {
            return action()
        } catch (e: RuntimeException) {   // AssertionError passes through
            if (!retryOn(e)) {
                log += "attempt $attempt: unrecoverable error (${e.message})"
                throw e
            }
            if (attempt == maxAttempts) {
                log += "attempt $attempt failed (${e.message}), giving up"
                throw e
            }
            val wait = baseDelayMs shl (attempt - 1)
            log += "attempt $attempt failed (${e.message}), waiting $wait ms"
            attempt++
        }
    }
}
```

### A.6 Solution to Challenge 6

```java
// Solution to Challenge 6
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

class SoftAssert {
    private final List<String> failures = new ArrayList<>();

    SoftAssert isTrue(boolean condition, String description) {
        if (!condition) failures.add(description);
        return this;
    }

    SoftAssert areEqual(String field, Object expected, Object actual) {
        if (!Objects.equals(expected, actual))
            failures.add(field + ": expected " + expected + ", got " + actual);
        return this;
    }

    List<String> failures() { return failures; }

    void assertAll() {
        if (failures.isEmpty()) return;
        StringBuilder sb = new StringBuilder(failures.size() == 1
            ? "1 check failed:"
            : failures.size() + " checks failed:");
        for (String f : failures) sb.append("\n - ").append(f);
        throw new AssertionError(sb.toString());
    }
}
```

```kotlin
// Solution to Challenge 6
class SoftAssert {
    private val _failures = mutableListOf<String>()
    val failures: List<String> get() = _failures

    fun isTrue(condition: Boolean, description: String): SoftAssert = apply {
        if (!condition) _failures += description
    }

    fun areEqual(field: String, expected: Any?, actual: Any?): SoftAssert =
        apply {
            if (expected != actual)
                _failures += "$field: expected $expected, got $actual"
        }

    fun assertAll() {
        if (_failures.isEmpty()) return
        val head = if (_failures.size == 1) "1 check failed:"
                   else "${_failures.size} checks failed:"
        val lines = _failures.joinToString("\n") { " - $it" }
        throw AssertionError("$head\n$lines")
    }
}
```

### A.7 Solution to Challenge 7

```java
// Solution to Challenge 7
import java.util.regex.Matcher;
import java.util.regex.Pattern;

class Durations {
    private static final Pattern FORMAT =
        Pattern.compile("(\\d+(?:[.,]\\d+)?)\\s*([a-zA-Z]+)");

    static long parseDurationMs(String raw) {
        if (raw == null || raw.isBlank())
            throw new IllegalArgumentException("duration is missing");
        String s = raw.trim();
        Matcher m = FORMAT.matcher(s);
        if (!m.matches())
            throw new IllegalArgumentException("invalid format: '" + s + "'");
        double value = Double.parseDouble(m.group(1).replace(',', '.'));
        String unit = m.group(2).toLowerCase();
        double factor = switch (unit) {
            case "ms" -> 1;
            case "s" -> 1000;
            case "min" -> 60_000;
            default -> throw new IllegalArgumentException(
                "unknown unit '" + unit + "' in '" + s + "'");
        };
        return Math.round(value * factor);
    }
}
```

```kotlin
// Solution to Challenge 7
private val FORMAT = Regex("""(\d+(?:[.,]\d+)?)\s*([a-zA-Z]+)""")

fun parseDurationMs(raw: String?): Long {
    if (raw.isNullOrBlank()) throw IllegalArgumentException("duration is missing")
    val s = raw.trim()
    val m = FORMAT.matchEntire(s)
        ?: throw IllegalArgumentException("invalid format: '$s'")
    val value = m.groupValues[1].replace(',', '.').toDouble()
    val factor = when (val unit = m.groupValues[2].lowercase()) {
        "ms" -> 1.0
        "s" -> 1000.0
        "min" -> 60_000.0
        else -> throw IllegalArgumentException(
            "unknown unit '$unit' in '$s'")
    }
    return Math.round(value * factor)
}
```

### A.8 Solution to Challenge 8

```java
// Solution to Challenge 8
record UiElement(String locator, String text, boolean visible, boolean enabled) {}

class UiAssert {
    private final UiElement el;
    private UiAssert(UiElement el) { this.el = el; }
    static UiAssert assertThat(UiElement el) { return new UiAssert(el); }

    private static String norm(String s) {
        return s.trim().replaceAll("\\s+", " ");
    }
    private AssertionError fail(String what) {
        return new AssertionError(el.locator() + ": " + what);
    }

    UiAssert isVisible() {
        if (!el.visible()) throw fail("is not visible");
        return this;
    }
    UiAssert isEnabled() {
        if (!el.enabled()) throw fail("is disabled");
        return this;
    }
    UiAssert hasText(String expected) {
        return compare(expected, false);
    }
    UiAssert hasTextIgnoringCase(String expected) {
        return compare(expected, true);
    }

    private UiAssert compare(String expected, boolean ignoreCase) {
        String actual = norm(el.text()), wanted = norm(expected);
        boolean same = ignoreCase ? actual.equalsIgnoreCase(wanted)
                                  : actual.equals(wanted);
        if (!same)
            throw fail("expected text '" + expected
                + "' but was '" + actual + "'");
        return this;
    }
}
```

```kotlin
// Solution to Challenge 8
data class UiElement(
    val locator: String,
    val text: String,
    val visible: Boolean,
    val enabled: Boolean = true,
)

private fun String.normalized() = trim().replace(Regex("\\s+"), " ")

fun UiElement.shouldBeVisible(): UiElement = apply {
    if (!visible) throw AssertionError("$locator: is not visible")
}

fun UiElement.shouldBeEnabled(): UiElement = apply {
    if (!enabled) throw AssertionError("$locator: is disabled")
}

fun UiElement.shouldHaveText(
    expected: String,
    ignoreCase: Boolean = false,
): UiElement = apply {
    val actual = text.normalized()
    if (!actual.equals(expected.normalized(), ignoreCase))
        throw AssertionError(
            "$locator: expected text '$expected' but was '$actual'")
}
```
