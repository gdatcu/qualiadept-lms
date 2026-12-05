---
title: "Session 1: First Steps in the JVM — Syntax, Variables, Data Types and Control Structures in Java vs. Kotlin"
description: "Comprehensive side-by-side Java 21 vs. Kotlin 2.0 guide for test automation: JVM architecture, variables, types, null safety, strings, control flow, and 7 interactive challenges."
---

<script setup>
const challenge1Java = `public class StatusCodeValidator {
    // Validates if an HTTP response status code indicates success (200 to 299 inclusive):
    public static boolean isSuccess(int statusCode) {
        // TODO: Return true if statusCode is in 200..299 range, false otherwise
        return false;
    }

    public static void main(String[] args) {
        System.out.println("200 -> " + isSuccess(200));
        System.out.println("404 -> " + isSuccess(404));
    }
}`

const challenge1Kotlin = `// Validates if an HTTP response status code indicates success (200 to 299 inclusive):
fun isSuccess(statusCode: Int): Boolean {
    // TODO: In Kotlin you can use the 'in' range operator directly (e.g. statusCode in 200..299)
    return false
}

fun main() {
    println("200 -> \${isSuccess(200)}")
    println("404 -> \${isSuccess(404)}")
}`

const challenge1JavaSolution = `public class StatusCodeValidator {
    public static boolean isSuccess(int statusCode) {
        return statusCode >= 200 && statusCode <= 299;
    }
}`

const challenge1KotlinSolution = `fun isSuccess(statusCode: Int): Boolean = statusCode in 200..299

fun main() {
    println("200 -> \${isSuccess(200)}")
    println("404 -> \${isSuccess(404)}")
}`

const challenge1Tests = [
  { name: '200 OK is success code', call: 'isSuccess(200)', expected: true },
  { name: '201 Created is success code', call: 'isSuccess(201)', expected: true },
  { name: '204 No Content is success code', call: 'isSuccess(204)', expected: true },
  { name: '299 Upper boundary success', call: 'isSuccess(299)', expected: true },
  { name: '301 Redirect is not success', call: 'isSuccess(301)', expected: false },
  { name: '400 Bad Request is not success', call: 'isSuccess(400)', expected: false },
  { name: '404 Not Found is not success', call: 'isSuccess(404)', expected: false },
  { name: '500 Server Error is not success', call: 'isSuccess(500)', expected: false }
]

const challenge2Java = `public class ReportFormatter {
    // Formats a test log with null-pointer protection:
    // Required format: "[TEST: <name>] Status: <status>, Duration: <ms>ms"
    // If testName is null, replace it safely with "UNKNOWN"
    public static String formatTestLog(String testName, String status, int durationMs) {
        // TODO: Write implementation here
        return "";
    }

    public static void main(String[] args) {
        System.out.println(formatTestLog("LOGIN_API", "PASSED", 120));
        System.out.println(formatTestLog(null, "FAILED", 450));
    }
}`

const challenge2Kotlin = `// Formats a test log with Null Safety:
// Required format: "[TEST: <name>] Status: <status>, Duration: <ms>ms"
// If testName is null, use the Elvis operator ?: with fallback "UNKNOWN"
fun formatTestLog(testName: String?, status: String, durationMs: Int): String {
    // TODO: Write implementation here (hint: Elvis operator ?: and string templates)
    return ""
}

fun main() {
    println(formatTestLog("LOGIN_API", "PASSED", 120))
    println(formatTestLog(null, "FAILED", 450))
}`

const challenge2JavaSolution = `public class ReportFormatter {
    public static String formatTestLog(String testName, String status, int durationMs) {
        String safeName = (testName != null) ? testName : "UNKNOWN";
        return "[TEST: " + safeName + "] Status: " + status + ", Duration: " + durationMs + "ms";
    }
}`

const challenge2KotlinSolution = `fun formatTestLog(testName: String?, status: String, durationMs: Int): String {
    val safeName = testName ?: "UNKNOWN"
    return "[TEST: $safeName] Status: $status, Duration: \${durationMs}ms"
}`

const challenge2Tests = [
  { 
    name: 'Valid log with supplied name', 
    call: 'formatTestLog("CHECKOUT_FLOW", "PASSED", 250)', 
    expected: '[TEST: CHECKOUT_FLOW] Status: PASSED, Duration: 250ms' 
  },
  { 
    name: 'Defensive log when test name is null', 
    call: 'formatTestLog(null, "FAILED", 600)', 
    expected: '[TEST: UNKNOWN] Status: FAILED, Duration: 600ms' 
  },
  { 
    name: 'Log for timeout test case', 
    call: 'formatTestLog("PAYMENT_GATEWAY", "TIMEOUT", 5000)', 
    expected: '[TEST: PAYMENT_GATEWAY] Status: TIMEOUT, Duration: 5000ms' 
  }
]

const quick1Java = `public class EnvConfig {
    public static String resolveEnv(String env) {
        // TODO: Returneaza "staging" daca env este null sau gol, altfel env
        return "";
    }

    public static void main(String[] args) {
        System.out.println(resolveEnv(null));
    }
}`
const quick1Kotlin = `fun resolveEnv(env: String?): String {
    // TODO: Returneaza "staging" daca env este null sau gol, altfel env
    return ""
}

fun main() {
    println(resolveEnv(null))
}`
const quick1JavaSolution = `public class EnvConfig {
    public static String resolveEnv(String env) {
        if (env == null || env.isEmpty()) {
            return "staging";
        }
        return env;
    }
}`
const quick1KotlinSolution = `fun resolveEnv(env: String?): String {
    if (env == null || env.isEmpty()) {
        return "staging"
    }
    return env
}`
const quick1Tests = [
  {
    "name": "Null falls back to staging",
    "call": "resolveEnv(null)",
    "expected": "staging"
  },
  {
    "name": "Empty string falls back to staging",
    "call": "resolveEnv(\"\")",
    "expected": "staging"
  },
  {
    "name": "Valid value is preserved",
    "call": "resolveEnv(\"production\")",
    "expected": "production"
  }
]

const quick2Java = `public class SeverityClassifier {
    public static String classifySeverity(int code) {
        // TODO: 500-599 -> CRITICAL, 400-499 -> WARNING, 200-299 -> OK, altfel UNKNOWN
        return "UNKNOWN";
    }

    public static void main(String[] args) {
        System.out.println(classifySeverity(503));
    }
}`
const quick2Kotlin = `fun classifySeverity(code: Int): String {
    // TODO: 500..599 -> CRITICAL, 400..499 -> WARNING, 200..299 -> OK, altfel UNKNOWN
    return "UNKNOWN"
}

fun main() {
    println(classifySeverity(503))
}`
const quick2JavaSolution = `public class SeverityClassifier {
    public static String classifySeverity(int code) {
        if (code >= 500 && code <= 599) return "CRITICAL";
        if (code >= 400 && code <= 499) return "WARNING";
        if (code >= 200 && code <= 299) return "OK";
        return "UNKNOWN";
    }
}`
const quick2KotlinSolution = `fun classifySeverity(code: Int): String {
    if (code >= 500 && code <= 599) return "CRITICAL"
    if (code >= 400 && code <= 499) return "WARNING"
    if (code >= 200 && code <= 299) return "OK"
    return "UNKNOWN"
}`
const quick2Tests = [
  {
    "name": "HTTP 503 -> CRITICAL",
    "call": "classifySeverity(503)",
    "expected": "CRITICAL"
  },
  {
    "name": "HTTP 404 -> WARNING",
    "call": "classifySeverity(404)",
    "expected": "WARNING"
  },
  {
    "name": "HTTP 201 -> OK",
    "call": "classifySeverity(201)",
    "expected": "OK"
  },
  {
    "name": "HTTP 100 -> UNKNOWN",
    "call": "classifySeverity(100)",
    "expected": "UNKNOWN"
  }
]

// jvm-s1-c3
const jvm_s1_c3_title = "Challenge 3: Grouping HTTP Status Codes by Family"
const jvm_s1_c3_description = "Implement classifyStatus(code) that returns the HTTP status family: \"SUCCESS\" (200–299), \"REDIRECT\" (300–399), \"CLIENT_ERROR\" (400–499), \"SERVER_ERROR\" (500–599) or \"UNKNOWN\" for any other value."
const jvm_s1_c3_hint = "Check the ranges one by one with if / else if. In Kotlin you can write the condition directly as `code in 400..499`."
const jvm_s1_c3_initialJava = `public class StatusClassifier {
    // Returns the HTTP status family:
    // SUCCESS (200-299), REDIRECT (300-399), CLIENT_ERROR (400-499),
    // SERVER_ERROR (500-599), otherwise UNKNOWN
    public static String classifyStatus(int code) {
        // TODO: use if / else if for every range
        return "UNKNOWN";
    }

    public static void main(String[] args) {
        System.out.println("201 -> " + classifyStatus(201));
        System.out.println("404 -> " + classifyStatus(404));
        System.out.println("503 -> " + classifyStatus(503));
    }
}`
const jvm_s1_c3_initialKotlin = `// Returns the HTTP status family:
// SUCCESS (200..299), REDIRECT (300..399), CLIENT_ERROR (400..499),
// SERVER_ERROR (500..599), otherwise UNKNOWN
fun classifyStatus(code: Int): String {
    // TODO: use if / else if and ranges (e.g. code in 200..299)
    return "UNKNOWN"
}

fun main() {
    println("201 -> \${classifyStatus(201)}")
    println("404 -> \${classifyStatus(404)}")
    println("503 -> \${classifyStatus(503)}")
}`
const jvm_s1_c3_javaSolution = `public class StatusClassifier {
    public static String classifyStatus(int code) {
        if (code >= 200 && code <= 299) {
            return "SUCCESS";
        } else if (code >= 300 && code <= 399) {
            return "REDIRECT";
        } else if (code >= 400 && code <= 499) {
            return "CLIENT_ERROR";
        } else if (code >= 500 && code <= 599) {
            return "SERVER_ERROR";
        }
        return "UNKNOWN";
    }
}`
const jvm_s1_c3_kotlinSolution = `fun classifyStatus(code: Int): String {
    if (code in 200..299) {
        return "SUCCESS"
    } else if (code in 300..399) {
        return "REDIRECT"
    } else if (code in 400..499) {
        return "CLIENT_ERROR"
    } else if (code in 500..599) {
        return "SERVER_ERROR"
    }
    return "UNKNOWN"
}`
const jvm_s1_c3_tests = [
  {
    "name": "201 Created is SUCCESS",
    "call": "classifyStatus(201)",
    "expected": "SUCCESS"
  },
  {
    "name": "Boundary 299 is still SUCCESS",
    "call": "classifyStatus(299)",
    "expected": "SUCCESS"
  },
  {
    "name": "302 Found is REDIRECT",
    "call": "classifyStatus(302)",
    "expected": "REDIRECT"
  },
  {
    "name": "400 Bad Request is CLIENT_ERROR",
    "call": "classifyStatus(400)",
    "expected": "CLIENT_ERROR"
  },
  {
    "name": "404 Not Found is CLIENT_ERROR",
    "call": "classifyStatus(404)",
    "expected": "CLIENT_ERROR"
  },
  {
    "name": "503 Service Unavailable is SERVER_ERROR",
    "call": "classifyStatus(503)",
    "expected": "SERVER_ERROR"
  },
  {
    "name": "199 is UNKNOWN (below range)",
    "call": "classifyStatus(199)",
    "expected": "UNKNOWN"
  },
  {
    "name": "600 is UNKNOWN (above range)",
    "call": "classifyStatus(600)",
    "expected": "UNKNOWN"
  }
]

// jvm-s1-c4
const jvm_s1_c4_title = "Challenge 4: How Many Tests Break the SLA?"
const jvm_s1_c4_description = "Implement countSlowTests(durationsMs, slaMs) that receives the list of test durations (in milliseconds) and the SLA threshold, and returns how many tests took STRICTLY longer than the threshold."
const jvm_s1_c4_hint = "Start a counter at 0 and walk the list with a for-each loop; increase it only when the duration is greater than slaMs (not greater or equal)."
const jvm_s1_c4_initialJava = `import java.util.List;

public class SlaChecker {
    // Counts how many durations are STRICTLY greater than slaMs
    public static int countSlowTests(List<Integer> durationsMs, int slaMs) {
        // TODO: walk the list with for-each and count the slow tests
        return 0;
    }

    public static void main(String[] args) {
        List<Integer> durations = List.of(850, 2400, 1999, 2000, 3100);
        System.out.println("Slow tests: " + countSlowTests(durations, 2000));
    }
}`
const jvm_s1_c4_initialKotlin = `// Counts how many durations are STRICTLY greater than slaMs
fun countSlowTests(durationsMs: List<Int>, slaMs: Int): Int {
    // TODO: walk the list with for (d in durationsMs) and count the slow tests
    return 0
}

fun main() {
    val durations = listOf(850, 2400, 1999, 2000, 3100)
    println("Slow tests: \${countSlowTests(durations, 2000)}")
}`
const jvm_s1_c4_javaSolution = `import java.util.List;

public class SlaChecker {
    public static int countSlowTests(List<Integer> durationsMs, int slaMs) {
        int count = 0;
        for (int duration : durationsMs) {
            if (duration > slaMs) {
                count++;
            }
        }
        return count;
    }
}`
const jvm_s1_c4_kotlinSolution = `fun countSlowTests(durationsMs: List<Int>, slaMs: Int): Int {
    var count = 0
    for (duration in durationsMs) {
        if (duration > slaMs) {
            count++
        }
    }
    return count
}`
const jvm_s1_c4_tests = [
  {
    "name": "Two tests above the 2000 ms threshold",
    "call": "countSlowTests([850, 2400, 1999, 2000, 3100], 2000)",
    "expected": 2
  },
  {
    "name": "A duration equal to the threshold is NOT slow",
    "call": "countSlowTests([2000, 2000], 2000)",
    "expected": 0
  },
  {
    "name": "All tests are slow",
    "call": "countSlowTests([501, 900, 1200], 500)",
    "expected": 3
  },
  {
    "name": "An empty list means 0",
    "call": "countSlowTests([], 1000)",
    "expected": 0
  },
  {
    "name": "Very high threshold: no slow tests",
    "call": "countSlowTests([100, 200, 300], 60000)",
    "expected": 0
  }
]

// jvm-s1-c5
const jvm_s1_c5_title = "Challenge 5: A User Label from the API Response (Null Safety)"
const jvm_s1_c5_description = "Implement buildUserLabel(email, role) that returns the text \"<email> (<role>)\". If email is null use \"ANONYMOUS\"; if role is null use \"GUEST\". The function must never throw a NullPointerException."
const jvm_s1_c5_hint = "In Java use the ternary operator: (email != null) ? email : \"ANONYMOUS\". In Kotlin write val safeEmail = email ?: \"ANONYMOUS\" and then use a String template."
const jvm_s1_c5_initialJava = `public class UserLabel {
    // Builds the label "<email> (<role>)":
    // null email -> "ANONYMOUS", null role -> "GUEST"
    public static String buildUserLabel(String email, String role) {
        // TODO: handle null values before concatenating
        return email + " (" + role + ")";
    }

    public static void main(String[] args) {
        System.out.println(buildUserLabel("ana.pop@qualiadept.eu", "admin"));
        System.out.println(buildUserLabel(null, null));
    }
}`
const jvm_s1_c5_initialKotlin = `// Builds the label "<email> (<role>)":
// null email -> "ANONYMOUS", null role -> "GUEST"
fun buildUserLabel(email: String?, role: String?): String {
    // TODO: use the Elvis operator ?: for the default values
    return "$email ($role)"
}

fun main() {
    println(buildUserLabel("ana.pop@qualiadept.eu", "admin"))
    println(buildUserLabel(null, null))
}`
const jvm_s1_c5_javaSolution = `public class UserLabel {
    public static String buildUserLabel(String email, String role) {
        String safeEmail = (email != null) ? email : "ANONYMOUS";
        String safeRole = (role != null) ? role : "GUEST";
        return safeEmail + " (" + safeRole + ")";
    }
}`
const jvm_s1_c5_kotlinSolution = `fun buildUserLabel(email: String?, role: String?): String {
    val safeEmail = email ?: "ANONYMOUS"
    val safeRole = role ?: "GUEST"
    return "$safeEmail ($safeRole)"
}`
const jvm_s1_c5_tests = [
  {
    "name": "Both fields present",
    "call": "buildUserLabel(\"ana.pop@qualiadept.eu\", \"admin\")",
    "expected": "ana.pop@qualiadept.eu (admin)"
  },
  {
    "name": "Role is missing (null)",
    "call": "buildUserLabel(\"qa.bot@qualiadept.eu\", null)",
    "expected": "qa.bot@qualiadept.eu (GUEST)"
  },
  {
    "name": "Email is missing (null)",
    "call": "buildUserLabel(null, \"viewer\")",
    "expected": "ANONYMOUS (viewer)"
  },
  {
    "name": "Both fields are missing",
    "call": "buildUserLabel(null, null)",
    "expected": "ANONYMOUS (GUEST)"
  },
  {
    "name": "An empty string is not null: it stays as it is",
    "call": "buildUserLabel(\"\", \"admin\")",
    "expected": " (admin)"
  }
]

// jvm-s1-ch1
const jvm_s1_ch1_title = "Mini-Lab Ch. 1: The JVM Ecosystem (isJvmTool)"
const jvm_s1_ch1_description = "Return true if toolName belongs to the JVM testing ecosystem (\"Selenium\", \"RestAssured\", \"JUnit\", \"Kotest\", \"Appium\"), false otherwise."
const jvm_s1_ch1_hint = "Check equality with .equals(...) in Java or listOf(...).contains(toolName) in Kotlin."
const jvm_s1_ch1_initialJava = `public class JvmEcosystem {
    public static boolean isJvmTool(String toolName) {
        // TODO: returneaza true pentru Selenium, RestAssured, JUnit, Kotest, Appium
        return false;
    }

    public static void main(String[] args) {
        System.out.println(isJvmTool("RestAssured"));
    }
}`
const jvm_s1_ch1_initialKotlin = `fun isJvmTool(toolName: String): Boolean {
    // TODO: returneaza true pentru Selenium, RestAssured, JUnit, Kotest, Appium
    return false
}

fun main() {
    println(isJvmTool("RestAssured"))
}`
const jvm_s1_ch1_javaSolution = `import java.util.List;

public class JvmEcosystem {
    public static boolean isJvmTool(String toolName) {
        List<String> jvmTools = List.of("Selenium", "RestAssured", "JUnit", "Kotest", "Appium");
        return jvmTools.contains(toolName);
    }
}`
const jvm_s1_ch1_kotlinSolution = `fun isJvmTool(toolName: String): Boolean {
    val jvmTools = listOf("Selenium", "RestAssured", "JUnit", "Kotest", "Appium")
    return jvmTools.contains(toolName)
}`
const jvm_s1_ch1_tests = [
  {
    "name": "RestAssured runs on the JVM",
    "call": "isJvmTool(\"RestAssured\")",
    "expected": true
  },
  {
    "name": "Kotest runs on the JVM",
    "call": "isJvmTool(\"Kotest\")",
    "expected": true
  },
  {
    "name": "Pytest is not a JVM tool",
    "call": "isJvmTool(\"Pytest\")",
    "expected": false
  }
]

// jvm-s1-ch2
const jvm_s1_ch2_title = "Mini-Lab Ch. 2: JDK LTS Version Check (isSupportedJdk)"
const jvm_s1_ch2_description = "Return true if the JDK version is a modern LTS release (17 or 21), false otherwise."
const jvm_s1_ch2_hint = "Check version == 17 || version == 21."
const jvm_s1_ch2_initialJava = `public class JdkCheck {
    public static boolean isSupportedJdk(int version) {
        // TODO: accepta doar JDK 17 sau JDK 21
        return false;
    }

    public static void main(String[] args) {
        System.out.println(isSupportedJdk(21));
    }
}`
const jvm_s1_ch2_initialKotlin = `fun isSupportedJdk(version: Int): Boolean {
    // TODO: accepta doar JDK 17 sau JDK 21
    return false
}

fun main() {
    println(isSupportedJdk(21))
}`
const jvm_s1_ch2_javaSolution = `public class JdkCheck {
    public static boolean isSupportedJdk(int version) {
        return version == 17 || version == 21;
    }
}`
const jvm_s1_ch2_kotlinSolution = `fun isSupportedJdk(version: Int): Boolean = version == 17 || version == 21`
const jvm_s1_ch2_tests = [
  {
    "name": "JDK 21 LTS supported",
    "call": "isSupportedJdk(21)",
    "expected": true
  },
  {
    "name": "JDK 17 LTS supported",
    "call": "isSupportedJdk(17)",
    "expected": true
  },
  {
    "name": "JDK 8 outdated",
    "call": "isSupportedJdk(8)",
    "expected": false
  }
]

// jvm-s1-ch3
const jvm_s1_ch3_title = "Mini-Lab Ch. 3: Suite Startup Banner (buildBanner)"
const jvm_s1_ch3_description = "Return the exact text \"[QA-JVM] Running: <suiteName>\" for the given suite name."
const jvm_s1_ch3_hint = "In Java use \"[QA-JVM] Running: \" + suiteName; in Kotlin \"[QA-JVM] Running: $suiteName\"."
const jvm_s1_ch3_initialJava = `public class SuiteBanner {
    public static String buildBanner(String suiteName) {
        // TODO: returneaza "[QA-JVM] Running: " + suiteName
        return "";
    }

    public static void main(String[] args) {
        System.out.println(buildBanner("SmokeAPI"));
    }
}`
const jvm_s1_ch3_initialKotlin = `fun buildBanner(suiteName: String): String {
    // TODO: returneaza "[QA-JVM] Running: $suiteName"
    return ""
}

fun main() {
    println(buildBanner("SmokeAPI"))
}`
const jvm_s1_ch3_javaSolution = `public class SuiteBanner {
    public static String buildBanner(String suiteName) {
        return "[QA-JVM] Running: " + suiteName;
    }
}`
const jvm_s1_ch3_kotlinSolution = `fun buildBanner(suiteName: String): String = "[QA-JVM] Running: $suiteName" `
const jvm_s1_ch3_tests = [
  {
    "name": "SmokeAPI banner",
    "call": "buildBanner(\"SmokeAPI\")",
    "expected": "[QA-JVM] Running: SmokeAPI"
  },
  {
    "name": "Regression banner",
    "call": "buildBanner(\"Regression\")",
    "expected": "[QA-JVM] Running: Regression"
  }
]

// jvm-s1-ch4
const jvm_s1_ch4_title = "Mini-Lab Ch. 4: Money Without Float Errors (totalBudgetCents)"
const jvm_s1_ch4_description = "Calculate total amount in cents: priceCents * qty. If priceCents < 0 or qty < 0, return 0."
const jvm_s1_ch4_hint = "Use int / Int and a guard check before multiplying."
const jvm_s1_ch4_initialJava = `public class CartMath {
    public static int totalBudgetCents(int priceCents, int qty) {
        // TODO: evita valori negative si returneaza priceCents * qty
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(totalBudgetCents(1999, 3));
    }
}`
const jvm_s1_ch4_initialKotlin = `fun totalBudgetCents(priceCents: Int, qty: Int): Int {
    // TODO: evita valori negative si returneaza priceCents * qty
    return 0
}

fun main() {
    println(totalBudgetCents(1999, 3))
}`
const jvm_s1_ch4_javaSolution = `public class CartMath {
    public static int totalBudgetCents(int priceCents, int qty) {
        if (priceCents < 0 || qty < 0) return 0;
        return priceCents * qty;
    }
}`
const jvm_s1_ch4_kotlinSolution = `fun totalBudgetCents(priceCents: Int, qty: Int): Int {
    if (priceCents < 0 || qty < 0) return 0
    return priceCents * qty
}`
const jvm_s1_ch4_tests = [
  {
    "name": "3 items x 1999 cents",
    "call": "totalBudgetCents(1999, 3)",
    "expected": 5997
  },
  {
    "name": "Zero quantity",
    "call": "totalBudgetCents(500, 0)",
    "expected": 0
  },
  {
    "name": "Negative price -> 0",
    "call": "totalBudgetCents(-100, 2)",
    "expected": 0
  }
]

// jvm-s1-ch6
const jvm_s1_ch6_title = "Mini-Lab Ch. 6: URL Builder Without Double Slash (buildEndpointUrl)"
const jvm_s1_ch6_description = "Join baseUrl and path with exactly one '/' between them (e.g. \"https://api.test/\" + \"/users\" -> \"https://api.test/users\")."
const jvm_s1_ch6_hint = "Strip trailing '/' from baseUrl and leading '/' from path using endsWith/startsWith/substring."
const jvm_s1_ch6_initialJava = `public class UrlBuilder {
    public static String buildEndpointUrl(String baseUrl, String path) {
        // TODO: normalizeaza slash-ul dintre baseUrl si path
        return "";
    }

    public static void main(String[] args) {
        System.out.println(buildEndpointUrl("https://api.test/", "/users"));
    }
}`
const jvm_s1_ch6_initialKotlin = `fun buildEndpointUrl(baseUrl: String, path: String): String {
    // TODO: normalizeaza slash-ul dintre baseUrl si path
    return ""
}

fun main() {
    println(buildEndpointUrl("https://api.test/", "/users"))
}`
const jvm_s1_ch6_javaSolution = `public class UrlBuilder {
    public static String buildEndpointUrl(String baseUrl, String path) {
        String cleanBase = baseUrl.endsWith("/") ? baseUrl.substring(0, baseUrl.length() - 1) : baseUrl;
        String cleanPath = path.startsWith("/") ? path.substring(1) : path;
        return cleanBase + "/" + cleanPath;
    }
}`
const jvm_s1_ch6_kotlinSolution = `fun buildEndpointUrl(baseUrl: String, path: String): String {
    var cleanBase = baseUrl
    if (cleanBase.endsWith("/")) {
        cleanBase = cleanBase.substring(0, cleanBase.length - 1)
    }
    var cleanPath = path
    if (cleanPath.startsWith("/")) {
        cleanPath = cleanPath.substring(1)
    }
    return "$cleanBase/$cleanPath"
}`
const jvm_s1_ch6_tests = [
  {
    "name": "Both have slashes",
    "call": "buildEndpointUrl(\"https://api.test/\", \"/users\")",
    "expected": "https://api.test/users"
  },
  {
    "name": "Neither has slash",
    "call": "buildEndpointUrl(\"https://api.test\", \"orders\")",
    "expected": "https://api.test/orders"
  },
  {
    "name": "Only path has slash",
    "call": "buildEndpointUrl(\"https://api.test\", \"/health\")",
    "expected": "https://api.test/health"
  }
]

// jvm-s1-ch8
const jvm_s1_ch8_title = "Mini-Lab Ch. 8: Sum of Within-SLA Durations (sumPassingDurations)"
const jvm_s1_ch8_description = "Loop over durationsMs and return the sum of all durations that are <= limitMs."
const jvm_s1_ch8_hint = "Initialize sum = 0 and add each d in the list when d <= limitMs."
const jvm_s1_ch8_initialJava = `import java.util.List;

public class SlaSum {
    public static int sumPassingDurations(List<Integer> durationsMs, int limitMs) {
        // TODO: sumeaza duratele <= limitMs
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(sumPassingDurations(List.of(120, 450, 800, 200), 500));
    }
}`
const jvm_s1_ch8_initialKotlin = `fun sumPassingDurations(durationsMs: List<Int>, limitMs: Int): Int {
    // TODO: sumeaza duratele <= limitMs
    return 0
}

fun main() {
    println(sumPassingDurations(listOf(120, 450, 800, 200), 500))
}`
const jvm_s1_ch8_javaSolution = `import java.util.List;

public class SlaSum {
    public static int sumPassingDurations(List<Integer> durationsMs, int limitMs) {
        int sum = 0;
        for (int d : durationsMs) {
            if (d <= limitMs) {
                sum = sum + d;
            }
        }
        return sum;
    }
}`
const jvm_s1_ch8_kotlinSolution = `fun sumPassingDurations(durationsMs: List<Int>, limitMs: Int): Int {
    var sum = 0
    for (d in durationsMs) {
        if (d <= limitMs) {
            sum = sum + d
        }
    }
    return sum
}`
const jvm_s1_ch8_tests = [
  {
    "name": "Sums only tests <= 500ms",
    "call": "sumPassingDurations([120, 450, 800, 200], 500)",
    "expected": 770
  },
  {
    "name": "Includes exact boundary value",
    "call": "sumPassingDurations([500, 501], 500)",
    "expected": 500
  },
  {
    "name": "Empty list -> 0",
    "call": "sumPassingDurations([], 500)",
    "expected": 0
  }
]
</script>

# **Session 1: First Steps in the JVM — Syntax, Variables, Data Types and Control Structures in Java vs. Kotlin**

<CourseProgress :total="8" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/java-kotlin-for-testing/session-1-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View course handbook (PDF)</a>
  <a href="/downloads/java-kotlin-for-testing/session-1-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download source code (ZIP)</a>
</div>


Welcome to the JVM universe! If you have ever written a test with Selenium, Playwright for Java, RestAssured or Appium, you have already stepped into the most widespread test automation ecosystem in large companies. Maybe you have worked with Python so far, or you came straight from manual testing. Wherever you start from, in this session you lay the foundation that the rest of the course builds on.

We are not learning a single language, but **two programming philosophies, side by side**:

1. **☕ Java 21 LTS** – the classic, explicit, strictly typed language that has been running most enterprise test suites for more than two decades.
2. **🟣 Kotlin 2.0** – the modern language created by JetBrains and recommended by Google for Android, which brings conciseness, `null` safety checked by the compiler and much less repetitive "boilerplate" code.

The golden rule of this course: **every concept and every challenge is solved twice** – once in Java, once in Kotlin. After each pair of examples you will find a **⚔️ Compare Java vs. Kotlin** box, where we put the differences on the table and say plainly what we choose in a test project.

All the code examples in this session have been **compiled and run on a real JVM**: Java on JDK 21 (Compiler Explorer) and Kotlin on the official Kotlin 2.0.21 compiler (Kotlin Playground). The results in the `// →` comments are exactly what the program printed.

> 💡 Did you know? In the Romanian edition of this course, the messages printed by the examples are written without diacritics. That is not a mistake: many CI consoles and some online compilers use a character encoding that turns letters like "ș" or "ț" into "?". In Chapter 6 we see why this happens and how to fix it.

---

## **Chapter 1: Why the JVM in test automation? ☕**

**🧠 Perspective**

In IT Masterclass (Session 5) we saw the difference between a compiler and an interpreter and met the idea of a virtual machine for the first time. In Python for Test Automation we wrote tests in an interpreted language, with types checked only at runtime. Now we step into the compiled, strongly typed world of the JVM, where the compiler becomes your first testing colleague: it catches some of the mistakes before the test ever runs.

### 1.1 The JVM ecosystem: where the testing tools live

Think about the tools you see most often in QA Automation job ads: **Selenium WebDriver**, **Playwright for Java**, **RestAssured**, **Appium**, **JUnit 5**, **TestNG**, **Kotest**, **Allure**, **Cucumber-JVM**. They all have something in common: they run on the **JVM (Java Virtual Machine)**. So do the tools that drive them: **Maven** and **Gradle** for the build, **Jenkins** or **GitHub Actions** for the pipeline.

![Fig. 1 — The JVM ecosystem in test automation](/images/sessions/java-kotlin-for-testing/jk_s1_en/fig01_jvm_ecosystem.png)

*Fig. 1 — The JVM ecosystem in test automation:*
- **At the centre:** the JVM, which runs the same bytecode whether it was written in Java or in Kotlin.
- **The first ring:** the languages (Java, Kotlin, plus Groovy and Scala, which you will meet less often in testing).
- **The second ring:** the test libraries we use in this course: JUnit 5 and Kotest (Session 5), RestAssured (Session 6), Selenium and Playwright (Session 7), Allure (Session 8).
- **The outer ring:** the build and CI/CD (Maven, Gradle, GitHub Actions), which run the tests on any server.

Why does it matter to you, as a tester? Because a company whose application is written in Java or Kotlin (banks, telecoms, many e-commerce platforms, almost all Android apps) usually wants its automated tests in the same ecosystem. Developers can read and run the tests, and testers can reuse the model classes, HTTP clients and utilities written by the development team.

### 1.2 Two languages, one machine

**Java** appeared in 1995 at Sun Microsystems, created by the team led by **James Gosling**. Its promise was "Write Once, Run Anywhere": you write the code once, compile it to bytecode and run it on any system that has a JVM. Today Java is maintained by Oracle and the OpenJDK community and gets a new version every six months. Every two years there is an **LTS (Long-Term Support)** version: 8, 11, 17, **21** (September 2023) and 25 (September 2025). In this course we use **Java 21**, the LTS version you will find in most current projects.

![Photo 1 — James Gosling, the creator of the Java language](/images/sessions/java-kotlin-for-testing/photos/jk_s1_gosling.jpg)

*Photo 1 — James Gosling, the creator of the Java language, in 2008. Source: Peter Campbell, Wikimedia Commons, licence CC BY-SA 4.0*

**Kotlin** was announced by **JetBrains** (the company behind IntelliJ IDEA) in 2011, and version 1.0 came out in February 2016. The team wanted a language that kept the whole Java ecosystem but removed frequent sources of bugs and repetitive code. In 2017 Google announced it as an official language for Android, and in 2019 it declared Android development "Kotlin-first". **Kotlin 2.0** (May 2024) brought the new **K2** compiler, faster and stricter.

![Fig. 2 — The Java and Kotlin timeline](/images/sessions/java-kotlin-for-testing/jk_s1_en/fig02_timeline.png)

*Fig. 2 — The Java and Kotlin timeline:*
- **Top, Java:** from the 1995 launch to the LTS versions 8, 11, 17, 21 and 25.
- **Bottom, Kotlin:** from the 2011 announcement to Kotlin 1.0 (2016), official Android language status (2017), "Kotlin-first" (2019) and Kotlin 2.0 with the K2 compiler (2024).
- **The shaded band:** 2016–2024, the period in which Kotlin entered test automation at scale (Kotest, RestAssured with Kotlin extensions, Playwright and Selenium used from Kotlin).

> 💡 Did you know? Both languages are named after islands. "Java" comes from the Indonesian island of Java, famous for its coffee (hence the cup in the language's logo). "Kotlin" is an island in the Gulf of Finland, near Saint Petersburg, where JetBrains had one of its development teams.

![Photo 2 — A coffee plantation on the island of Java, around 1915](/images/sessions/java-kotlin-for-testing/photos/jk_s1_java_coffee.jpg)

*Photo 2 — A coffee plantation on the island of Java, around 1915: this is where the language's name comes from. Source: Ohannes Kurkdjian, Wikimedia Commons, public domain*

![Photo 3 — Kotlin Island, in the Gulf of Finland](/images/sessions/java-kotlin-for-testing/photos/jk_s1_kotlin_island.jpg)

*Photo 3 — Kotlin Island, in the Gulf of Finland, which gave the language its name. Source: Pavlikhin, Wikimedia Commons, licence CC BY-SA 4.0*

### 1.3 How to read this course

Every topic has the same structure:

1. **☕ Java 21** – the Java version, complete and runnable.
2. **🟣 Kotlin 2.0** – the same problem solved in Kotlin.
3. **⚔️ Compare Java vs. Kotlin** – a short table with the differences and a practical recommendation.

This is not a contest in which one language has to win. In real projects you will meet both, sometimes even in the same repository: an older suite in Java and the new tests in Kotlin, calling the existing Java classes without any problem.

#### 💡 QualiAdept Analogy: "Two languages, the same airport"

Picture an international airport. Passengers speak Romanian or English, but they all go through the same gates, with the same boarding passes and the same security rules. Java and Kotlin are the two languages. The bytecode is the boarding pass, and the JVM is the airport. Once you have the pass, nobody asks you which language you used at the check-in desk.

#### 🕵️ The Tester's Eye: why a QA engineer reads both languages

Say you join an e-commerce project. The existing API tests were written in Java, with RestAssured, five years ago. The Android team writes everything in Kotlin, and the new UI tests are written in Kotlin, with Kotest. A checkout bug goes through both: a Java class `OrderBuilder` creates the order, and a Kotlin test checks the response. If you can read only one of the languages, you see only half of the story. A tester who reads both can follow the bug end to end and suggest the fix in the right place.

#### 🧪 Reflection Exercise

Open three job ads for "QA Automation" or "SDET" in your country. Note which languages they ask for (Java, Kotlin, Python, TypeScript) and which tools (Selenium, RestAssured, Appium). How many of these tools run on the JVM? Keep the list: at the end of the course you will tick how many of them you already know how to use.

---


---

### ⚡ Mini-Lab Ch. 1: The JVM Ecosystem (isJvmTool)

<JavaKotlinCompiler
  challenge-id="jvm-s1-ch1"
  :title="jvm_s1_ch1_title"
  :description="jvm_s1_ch1_description"
  :initial-java="jvm_s1_ch1_initialJava"
  :initial-kotlin="jvm_s1_ch1_initialKotlin"
  :java-solution="jvm_s1_ch1_javaSolution"
  :kotlin-solution="jvm_s1_ch1_kotlinSolution"
  :hint="jvm_s1_ch1_hint"
  :test-cases="jvm_s1_ch1_tests"
/>

---

## **Chapter 2: JVM architecture: from source code to bytecode 🏗️**

**🧠 Perspective**

In IT Masterclass, Session 5, we compared a compiler to a translator who translates the whole book before the launch, and an interpreter to a simultaneous interpreter. The JVM combines both ideas: the compiler (`javac` or `kotlinc`) translates your code once, into an intermediate language called bytecode, and the JVM runs it and optimises it while it runs. Understanding this journey explains many errors you will see in CI pipelines.

### 2.1 The journey of the code: `.java` and `.kt` become `.class`

Here is what happens when you run a test written in Java or Kotlin:

![Fig. 3 — The journey of the code: from source to the JVM](/images/sessions/java-kotlin-for-testing/jk_s1_en/fig03_compile_pipeline.png)

*Fig. 3 — The journey of the code: from source to the JVM:*
- **Compilation:** `javac` turns `.java` files, and `kotlinc` turns `.kt` files, into `.class` files that contain **bytecode**. This is where compile errors are caught: wrong types, a reassigned `val`, a `null` passed where it is not allowed.
- **Loading and verification:** the JVM loads the classes (class loader) and verifies the bytecode before running it.
- **Execution:** the interpreter starts immediately, and the **JIT (Just-In-Time)** compiler turns frequently used parts into native machine code, for speed.
- **Memory:** the **Garbage Collector** automatically frees objects that are no longer used.
- **Portability:** the same `.class` runs on your Windows laptop, on the Linux runner in GitHub Actions and on a Mac.

Because both compilers produce the same bytecode format, **interoperability between Java and Kotlin is complete**: a Kotlin test can directly call a utility class written in Java ten years ago, without any adapter. The other way round, Java code can use Kotlin classes.

### 2.2 JDK, JRE and JVM: who does what

Three acronyms that keep appearing in installation docs and CI errors:

![Fig. 4 — JDK, JRE and JVM, one inside the other](/images/sessions/java-kotlin-for-testing/jk_s1_en/fig04_jdk_jre_jvm.png)

*Fig. 4 — JDK, JRE and JVM, one inside the other:*
- **JVM (Java Virtual Machine):** the engine that runs bytecode and manages memory and threads.
- **JRE (Java Runtime Environment):** the JVM plus the standard libraries (`java.util`, `java.time`, `java.net.http` and so on). It is enough to *run* an already compiled program.
- **JDK (Java Development Kit):** the JRE plus the development tools: the `javac` compiler, `javap` (the disassembler), `jshell`, the debugger. On your machine and on the CI runner you need a JDK, because the tests must be compiled first.

| Component | What it contains | Where you need it in testing |
|---|---|---|
| JVM | Execution engine, JIT, Garbage Collector | Wherever the tests run |
| JRE | JVM + the Java standard library | Only to run something already compiled (rarely shipped separately in modern projects) |
| JDK | JRE + `javac`, `javap`, `jshell`, debugger | On your laptop and on the CI/CD runner |
| The Kotlin compiler | `kotlinc` (or the Kotlin plugin of Maven/Gradle) | **Not** part of the JDK: the project build brings it |

> 💡 Did you know? The Kotlin compiler does not come with the JDK. In a real project you do not even install it separately: the `kotlin-maven-plugin` (or the Gradle plugin) downloads it automatically on the first build. All you need on the machine is a JDK, for example Eclipse Temurin 21.

### 2.3 Bytecode, seen with your own eyes

Bytecode is not an abstract concept. You can see it with the `javap -c` tool, which ships with the JDK. Let's take a tiny method:

```java
class Main {
    static int add(int a, int b) {
        return a + b;
    }

    public static void main(String[] args) {
        System.out.println(add(2, 3));
        // → 5
    }
}
```

Here is what `javap -c` produces for this class (real output, obtained with JDK 21):

```text
static int add(int, int);
     0: iload_0
     1: iload_1
     2: iadd
     3: ireturn

public static void main(java.lang.String[]);
     0: getstatic     #7   // Field java/lang/System.out:Ljava/io/PrintStream;
     3: iconst_2
     4: iconst_3
     5: invokestatic  #13  // Method add:(II)I
     8: invokevirtual #19  // Method java/io/PrintStream.println:(I)V
    11: return
```

You do not have to learn bytecode, but it is worth recognising a few things:
- `iload_0` and `iload_1` load the two `int` parameters onto the stack, `iadd` adds them, and `ireturn` returns the result.
- In `main`, `iconst_2` and `iconst_3` push the constants 2 and 3, and `invokestatic` calls the `add` method.
- The equivalent Kotlin code (`fun add(a: Int, b: Int) = a + b`) produces almost exactly the same instructions. That is what "binary interoperability" means.

### 2.4 Versions and compatibility: the error that breaks your pipeline

Every `.class` file carries a version number. Java 17 produces version 61, **Java 21 produces version 65**. An older JVM refuses to load a class newer than itself.

![Photo 4 — The Sun Microsystems campus in Santa Clara, California](/images/sessions/java-kotlin-for-testing/photos/jk_s1_sun_campus.jpg)

*Photo 4 — The Sun Microsystems campus in Santa Clara, California, where Java was developed until Oracle acquired Sun in 2010. Source: Coolcaesar at English Wikipedia, Wikimedia Commons, licence CC BY-SA 3.0*

#### 🕵️ The Tester's Eye: `UnsupportedClassVersionError` in CI

On your laptop the test suite passes. On the CI runner, the same commit fails instantly, without running a single test, with a message like:

```text
java.lang.UnsupportedClassVersionError: eu/qualiadept/jvm/s1/LoginTest
has been compiled by a more recent version of the Java Runtime (class file version 65.0),
this version of the Java Runtime only recognizes class file versions up to 61.0
```

Translation: the code was compiled with Java 21 (65), but the runner runs Java 17 (61). It is neither an application bug nor a test bug, but an environment problem. A good tester recognises it in ten seconds and reports it correctly: "the runner needs JDK 21", not "the login test is broken". In Session 8 we pin the version in `pom.xml` (`maven.compiler.release=21`) and in GitHub Actions (`actions/setup-java` with `java-version: '21'`).

#### 💡 QualiAdept Analogy: "The score and the orchestra"

Bytecode is like a musical score. The composer (the compiler) writes it once, and any orchestra (JVM) in the world can play it. But a score written in a notation invented this year cannot be read by an orchestra that learned its notation ten years ago. That is exactly what `UnsupportedClassVersionError` tells you.

#### 🧪 Reflection Exercise

On your computer, run `java -version` and `javac -version` in a terminal. Do you get the same version for both? If `javac` is not recognised, you installed only a JRE, not a JDK. What would that mean for a CI runner configured the same way?

---


---

### ⚡ Mini-Lab Ch. 2: JDK LTS Version Check (isSupportedJdk)

<JavaKotlinCompiler
  challenge-id="jvm-s1-ch2"
  :title="jvm_s1_ch2_title"
  :description="jvm_s1_ch2_description"
  :initial-java="jvm_s1_ch2_initialJava"
  :initial-kotlin="jvm_s1_ch2_initialKotlin"
  :java-solution="jvm_s1_ch2_javaSolution"
  :kotlin-solution="jvm_s1_ch2_kotlinSolution"
  :hint="jvm_s1_ch2_hint"
  :test-cases="jvm_s1_ch2_tests"
/>

---

## **Chapter 3: Program structure: "Hello, QA World!" 🚀**

**🧠 Perspective**

In Python, a file with a single line `print("Hello")` is already a program. In Java the rules are stricter: all code lives in a class, and the program starts from a method with an exact signature. Kotlin keeps compatibility with the JVM but removes much of this ceremony. Let's look at the smallest possible program in each language.

### 3.1 ☕ Java 21: the class and the `main` method

In Java, every piece of code must live in a class. The entry point is the `public static void main(String[] args)` method:

```java
public class HelloWorldQA {
    public static void main(String[] args) {
        System.out.println("Test suite started successfully!");
        // → Test suite started successfully!
    }
}
```

Every word has a purpose:
- **`public class HelloWorldQA`:** a public class. The Java rule: a `public` class must live in a file with exactly the same name, `HelloWorldQA.java`.
- **`public static void main(String[] args)`:** `public` (the JVM can call it from outside), `static` (no object is needed to call it), `void` (it returns nothing), `String[] args` (the command-line arguments).
- **`System.out.println(...)`:** prints a text and moves to the next line.

![Fig. 5 — Anatomy of the entry point in Java and Kotlin](/images/sessions/java-kotlin-for-testing/jk_s1_en/fig05_entrypoint.png)

*Fig. 5 — Anatomy of the entry point in Java and Kotlin:*
- **Left, Java:** five lines and five keywords before the first `println`.
- **Right, Kotlin:** a top-level function, with no class.
- **Bottom:** both produce a JVM class with a static `main` method. For Kotlin, the compiler automatically creates a class named after the file (`HelloKt` for `Hello.kt`).

> 💡 Did you know? If you paste the example above into an online compiler that saves the code in a file with a different name, you get the real error "`class HelloWorldQA is public, should be declared in a file named HelloWorldQA.java`". That is why, in single-file online compilers (and in most runnable examples in this course), we write just `class Main`, without `public`. In a real Maven project, test classes are `public` and each one lives in its own file.

### 3.2 🟣 Kotlin 2.0: a top-level function

Kotlin does not force you to create a class just to run a function. It allows **top-level functions**:

```kotlin
fun main() {
    println("Test suite started successfully!")
    // → Test suite started successfully!
}
```

For a single statement you can even write an expression function, on one line:

```kotlin
fun main() = println("Smoke test: OK")
// → Smoke test: OK
```

If you need the command-line arguments, add the `args` parameter:

```kotlin
fun main(args: Array<String>) {
    val env = args.firstOrNull { it.isNotBlank() } ?: "staging"
    println("Running the tests on environment: $env")
    // → Running the tests on environment: staging
}
```

### 3.3 Modern Java: less ceremony

Java has recognised the problem too. In Java 21, **JEP 445** introduced, as a *preview* feature (experimental, explicitly enabled), unnamed classes and instance `main` methods, that is a file containing only `void main() { System.out.println("Hi"); }`. The feature was refined in later versions and became standard in **Java 25** (JEP 512, "compact source files"). For this course, which uses Java 21 without *preview* options, we stay with the classic `public static void main` form. You will see it in every existing project.

### 3.4 Comments, packages and files

A few organisation rules common to both languages:

```java
// Single-line comment
/* Comment
   on several lines */
/** Documentation comment (Javadoc), read by the IDE and the doc generator */
class Main {
    public static void main(String[] args) {
        System.out.println("Comments are not executed");
        // → Comments are not executed
    }
}
```

| Aspect | ☕ Java | 🟣 Kotlin |
|---|---|---|
| Package declaration | `package eu.qualiadept.jvm.s1;` (with `;`) | `package eu.qualiadept.jvm.s1` (no `;`) |
| Classes per file | One `public` class, named like the file | Any number of classes and functions, free file name |
| Semicolon | Required at the end of statements | Optional, almost never used |
| Entry point | `public static void main(String[] args)` | `fun main()` or `fun main(args: Array<String>)` |
| Comments | `//`, `/* */`, `/** */` (Javadoc) | `//`, `/* */`, `/** */` (KDoc) |

#### ⚔️ Compare Java vs. Kotlin

| Criterion | ☕ Java 21 | 🟣 Kotlin 2.0 |
|---|---|---|
| Lines for "Hello" | 5 | 3 (or 1) |
| Class required | Yes | No |
| File name imposed | Yes, for the `public` class | No |
| What it means for tests | Predictable structure, easy to follow in large projects | Test utility files without "empty" classes |

**The QA takeaway:** in the tests themselves (JUnit 5 or Kotest), the structural difference matters less, because tests live in classes anyway. Kotlin's real gain shows up in the support code: utilities, test data, small validation functions.

#### 🕵️ The Tester's Eye: a `main` that does nothing

A colleague sends you a script "that quickly checks the test environment". You run it, nothing appears in the console, and the program ends successfully. A frequent cause: the method is called `Main` (capitalised) or has another signature, for example `public void main()` without `static`. In Java 21 without preview, the JVM does not recognise it as an entry point and reports that it cannot find the `main` method. If the script is run by an IDE or a plugin that starts another class, you may not see any error at all. The rule: a utility that "passes" without printing anything is not a utility that works. Make it print explicitly what it checked.

#### 🧪 Reflection Exercise

Write, in both languages, a program that prints on three lines: your name, the test environment (`staging`) and the suite version (`1.0.0`). How many lines does each version have? Which lines of the Java version have no counterpart in Kotlin?

---


---

### ⚡ Mini-Lab Ch. 3: Suite Startup Banner (buildBanner)

<JavaKotlinCompiler
  challenge-id="jvm-s1-ch3"
  :title="jvm_s1_ch3_title"
  :description="jvm_s1_ch3_description"
  :initial-java="jvm_s1_ch3_initialJava"
  :initial-kotlin="jvm_s1_ch3_initialKotlin"
  :java-solution="jvm_s1_ch3_javaSolution"
  :kotlin-solution="jvm_s1_ch3_kotlinSolution"
  :hint="jvm_s1_ch3_hint"
  :test-cases="jvm_s1_ch3_tests"
/>

---

## **Chapter 4: Variables, data types and immutability 🧱**

**🧠 Perspective**

In Python, a variable is a label that can be moved onto any type of object, and type mistakes show up only at runtime. In Java and Kotlin every variable has a **fixed type, known at compile time**. It sounds more rigid, but for a tester it is an advantage: a whole class of bugs ("I sent a text where a number was expected") is caught before the suite starts. And even more important for test reliability: both languages let you declare that a value **never changes again**.

### 4.1 Mutable or immutable: `final` vs. `val`/`var`

A golden rule in test automation: a test's configuration data (the base URL, credentials, timeouts) **must not be modified by accident** during the run. If one test changes `baseUrl` and the next test reads it, you have a flaky test that is hard to debug.

**☕ In Java** you declare the type before the name, and you ask for immutability explicitly, with `final`. Since Java 10 you can let the compiler infer the type with `var`:

```java
class Main {
    public static void main(String[] args) {
        int retryCount = 0;            // mutable: can be reassigned
        retryCount = retryCount + 1;
        retryCount++;

        final String baseUrl = "https://staging.api.qualiadept.eu"; // immutable
        final int defaultTimeoutSeconds = 30;

        var environment = "staging";   // the compiler infers the type String

        System.out.println("retry=" + retryCount + ", timeout=" + defaultTimeoutSeconds + "s");
        // → retry=2, timeout=30s
        System.out.println(environment + " -> " + baseUrl);
        // → staging -> https://staging.api.qualiadept.eu
    }
}
```

If you try to reassign a `final` variable, the code does not even compile:

```java
// ❌ DOES NOT compile
class Main {
    public static void main(String[] args) {
        final String baseUrl = "https://staging.api.qualiadept.eu";
        baseUrl = "https://prod.api.qualiadept.eu";
    }
}
```

```text
error: cannot assign a value to final variable baseUrl
        baseUrl = "https://prod.api.qualiadept.eu";
        ^
```

**🟣 In Kotlin** immutability is part of the very word you declare the variable with: **`val`** (value, read-only) or **`var`** (variable, read and write). The type is inferred automatically, but you can write it explicitly after the name, with `:`:

```kotlin
fun main() {
    var retryCount = 0                 // mutable
    retryCount += 1
    retryCount++

    val baseUrl = "https://staging.api.qualiadept.eu"   // immutable
    val defaultTimeoutSeconds = 30
    val token: String = "eyJhbGciOiJIUzI1NiJ9"          // explicit type, optional

    println("retry=$retryCount, timeout=${defaultTimeoutSeconds}s")
    // → retry=2, timeout=30s
    println(baseUrl)
    // → https://staging.api.qualiadept.eu
    println("token starts with: ${token.take(6)}")
    // → token starts with: eyJhbG
}
```

```kotlin
// ❌ DOES NOT compile
fun main() {
    val baseUrl = "https://staging.api.qualiadept.eu"
    baseUrl = "https://prod.api.qualiadept.eu"
}
```

```text
'val' cannot be reassigned.
```

In Kotlin the practical rule is simple: **always start with `val`** and switch to `var` only when the compiler shows you that you need it. In test code, more than 90% of variables are `val`.

### 4.2 Configuration constants

For fixed values used across the whole suite (the default timeout, the maximum number of retries), both languages have a kind of constant at class or file level:

```java
class TestConfig {
    static final int DEFAULT_TIMEOUT_MS = 5_000;
    static final String DEFAULT_BROWSER = "chrome";
}

class Main {
    public static void main(String[] args) {
        System.out.println("Default timeout: " + TestConfig.DEFAULT_TIMEOUT_MS + " ms");
        // → Default timeout: 5000 ms
        System.out.println("Browser: " + TestConfig.DEFAULT_BROWSER);
        // → Browser: chrome
    }
}
```

```kotlin
const val DEFAULT_TIMEOUT_MS = 5_000
const val DEFAULT_BROWSER = "chrome"

fun main() {
    println("Default timeout: $DEFAULT_TIMEOUT_MS ms")
    // → Default timeout: 5000 ms
    println("Browser: $DEFAULT_BROWSER")
    // → Browser: chrome
}
```

The underscore in `5_000` is only for readability, in both languages. The compiler ignores it.

### 4.3 The trap: "immutable" refers to the variable, not the object

`final` and `val` block **reassigning the variable**, not the contents of the object it points to. A list declared `final` or `val` can still be modified if it is a mutable list:

```java
import java.util.ArrayList;
import java.util.List;

class Main {
    public static void main(String[] args) {
        final List<String> roles = new ArrayList<>();
        roles.add("employee");
        // allowed: we change the object, not the variable
        roles.add("admin");
        System.out.println(roles);
        // → [employee, admin]

        final List<String> fixedRoles = List.of("employee");
        try {
            fixedRoles.add("admin");
        } catch (UnsupportedOperationException e) {
            System.out.println("List.of(...) is immutable: " + e.getClass().getSimpleName());
            // → List.of(...) is immutable: UnsupportedOperationException
        }
    }
}
```

```kotlin
fun main() {
    val roles = mutableListOf("employee")
    roles.add("admin")                 // allowed: the list is mutable
    println(roles)
    // → [employee, admin]

    val fixedRoles = listOf("employee")
    // fixedRoles.add("admin")         // does not compile: Kotlin's List has no add method

    // creates a NEW list, the original stays unchanged
    println(fixedRoles + "admin")
    // → [employee, admin]
    println(fixedRoles)
    // → [employee]
}
```

The difference matters: in Java, `List.of(...)` is immutable **at runtime** (it throws an exception if you try `add`), but the `List` type has an `add` method, so the compiler does not stop you. In Kotlin, `List` does not even have an `add` method, so the mistake is caught **at compile time**. We come back to collections in depth in Session 2.

### 4.4 Data types: what fits and what does not

**☕ Java** has eight **primitive types** (`byte`, `short`, `int`, `long`, `float`, `double`, `char`, `boolean`) and, for each one, a "wrapper" class: `Integer`, `Long`, `Double` and so on. **🟣 Kotlin** has a single set of types (`Int`, `Long`, `Double`, `Boolean`, `Char`…), and the compiler decides on its own when to use the JVM primitive and when to use the object.

![Fig. 6 — Numeric types in Java and Kotlin](/images/sessions/java-kotlin-for-testing/jk_s1_en/fig06_types.png)

*Fig. 6 — Numeric types in Java and Kotlin:*
- **The Java / Kotlin columns:** the pairs of types, for example `int` ↔ `Int`, `long` ↔ `Long`.
- **Bits and range:** an `int` has 32 bits (from −2,147,483,648 to 2,147,483,647), a `long` has 64 bits.
- **In testing:** HTTP codes and counters → `int`/`Int`; millisecond timestamps and large IDs → `long`/`Long`; amounts of money → `BigDecimal`, never `double`.

Let's look at the ranges straight from the JVM:

```java
class Main {
    public static void main(String[] args) {
        System.out.println("byte:  " + Byte.MIN_VALUE + " .. " + Byte.MAX_VALUE);
        // → byte:  -128 .. 127
        System.out.println("short: " + Short.MIN_VALUE + " .. " + Short.MAX_VALUE);
        // → short: -32768 .. 32767
        System.out.println("int:   " + Integer.MIN_VALUE + " .. " + Integer.MAX_VALUE);
        // → int:   -2147483648 .. 2147483647
        System.out.println("long:  " + Long.MIN_VALUE + " .. " + Long.MAX_VALUE);
        // → long:  -9223372036854775808 .. 9223372036854775807
        System.out.println("double max: " + Double.MAX_VALUE);
        // → double max: 1.7976931348623157E308
        System.out.println("char 'A' = " + (int) 'A');
        // → char 'A' = 65
    }
}
```

```kotlin
fun main() {
    println("Int:  ${Int.MIN_VALUE} .. ${Int.MAX_VALUE}")
    // → Int:  -2147483648 .. 2147483647
    println("Long: ${Long.MIN_VALUE} .. ${Long.MAX_VALUE}")
    // → Long: -9223372036854775808 .. 9223372036854775807
    println("Double max: ${Double.MAX_VALUE}")
    // → Double max: 1.7976931348623157E308
    println("'A'.code = ${'A'.code}")
    // → 'A'.code = 65
    val timeoutMs = 30_000L
    println("timeoutMs is of type ${timeoutMs::class.simpleName}")
    // → timeoutMs is of type Long
}
```

### 4.5 Overflow: the number that "rolls over"

What happens when you add 1 to the largest possible `int`? Neither Java nor Kotlin throws an error. The number "rolls over" and becomes the smallest possible `int`, like an odometer going from 999,999 to 000,000.

![Fig. 7 — Int overflow: the circle of 32-bit numbers](/images/sessions/java-kotlin-for-testing/jk_s1_en/fig07_overflow.png)

*Fig. 7 — Int overflow: the circle of 32-bit numbers:*
- **Top:** 0, the starting point.
- **Right:** the positive values grow up to `2,147,483,647` (`Integer.MAX_VALUE`).
- **The fatal step:** one more `+1` throws you straight to `−2,147,483,648` (`Integer.MIN_VALUE`).
- **The takeaway:** an "innocent" multiplication of `int`s (for example the number of milliseconds in a year) can give a wrong result, with no warning at runtime.

```java
class Main {
    public static void main(String[] args) {
        int max = Integer.MAX_VALUE;
        System.out.println(max + 1);                 // → -2147483648

        long millisPerYear = 365 * 24 * 60 * 60 * 1000;     // computed in int!
        System.out.println(millisPerYear);           // → 1471228928

        // L turns the calculation into long
        long correct = 365L * 24 * 60 * 60 * 1000;
        System.out.println(correct);                 // → 31536000000

        System.out.println(Math.addExact(max, 1));   // throws instead of lying
        // → Exception in thread "main" java.lang.ArithmeticException: integer overflow
    }
}
```

```kotlin
fun main() {
    val max = Int.MAX_VALUE
    println(max + 1)                                  // → -2147483648

    // computed in Int, then converted
    val wrong: Long = (365 * 24 * 60 * 60 * 1000).toLong()
    println(wrong)                                    // → 1471228928

    val millisPerYear = 365L * 24 * 60 * 60 * 1000
    println(millisPerYear)                            // → 31536000000

    println(Math.addExact(max, 1))
    // → Exception in thread "main" java.lang.ArithmeticException: integer overflow
}
```

Look at the result `1471228928`: it is a positive, plausible number. Nothing "looks" wrong. That is exactly what makes overflow a dangerous bug: nothing crashes, only the data is wrong. `Math.addExact`, `Math.multiplyExact` and their relatives throw `ArithmeticException` instead of returning a false value. In the Bonus Chapter you will see an overflow that stayed hidden for nine years in the Java standard library.

> 💡 Did you know? The Kotlin compiler shows you a warning ("This operation has led to an overflow") when a calculation with constants overflows the type, as `365 * 24 * 60 * 60 * 1000` does. The Java compiler does not warn you in this case.

### 4.6 Conversions: Java widens automatically, Kotlin wants you to be explicit

Java automatically converts an `int` into a `long` (a "widening" conversion). Kotlin refuses any implicit conversion between numeric types. It seems inconvenient, but it removes a source of confusion:

```java
class Main {
    public static void main(String[] args) {
        int statusCode = 200;
        long asLong = statusCode;            // allowed in Java
        double asDouble = statusCode;        // allowed in Java
        System.out.println(asLong + " " + asDouble);
        // → 200 200.0
    }
}
```

```kotlin
// ❌ DOES NOT compile
fun main() {
    val statusCode: Int = 200
    val asLong: Long = statusCode
}
```

```text
Initializer type mismatch: expected 'kotlin.Long', actual 'kotlin.Int'.
```

```kotlin
fun main() {
    val statusCode = 200
    val asLong: Long = statusCode.toLong()      // explicit conversion
    val asDouble = statusCode.toDouble()
    val fromText = "404".toInt()                // from text to number
    val safeParse = "abc".toIntOrNull()         // null instead of an exception
    println("$asLong $asDouble $fromText $safeParse")
    // → 200 200.0 404 null
}
```

`toIntOrNull()` is very useful in testing: when you parse a field from a response or a log, you do not want the test to crash with `NumberFormatException`. You want a `null` you can handle and a clear assertion message.

### 4.7 Floating-point numbers: why `0.1 + 0.2` is not `0.3`

`double` (and `float`) represent numbers in base 2, and most decimal fractions cannot be represented exactly. We saw the phenomenon in IT Masterclass, when we talked about number representation, and in Python. On the JVM it is identical:

```java
import java.math.BigDecimal;

class Main {
    public static void main(String[] args) {
        System.out.println(0.1 + 0.2);                         // → 0.30000000000000004
        System.out.println(0.1 + 0.2 == 0.3);                  // → false
        System.out.println(Math.abs((0.1 + 0.2) - 0.3) < 1e-9); // → true
        System.out.println(new BigDecimal("0.10").add(new BigDecimal("0.20")));
        // → 0.30
        System.out.println(10 / 4);                            // → 2
        System.out.println(10 / 4.0);                          // → 2.5
    }
}
```

```kotlin
fun main() {
    println(0.1 + 0.2)                                    // → 0.30000000000000004
    println(0.1 + 0.2 == 0.3)                             // → false
    println(kotlin.math.abs((0.1 + 0.2) - 0.3) < 1e-9)    // → true
    println("0.10".toBigDecimal() + "0.20".toBigDecimal()) // → 0.30
    println(10 / 4)                                       // → 2
    println(10 / 4.0)                                     // → 2.5
}
```

Two lessons for assertions: compare `double` values **with a tolerance** (JUnit has `assertEquals(expected, actual, delta)`, which we use in Session 5), and for money use **`BigDecimal` built from text** (`new BigDecimal("0.10")`), not from a `double`. Also watch out for integer division: `10 / 4` gives `2`, not `2.5`.

### 4.8 Equality: `==`, `equals` and `===`

This is where Java and Kotlin differ in the most counter-intuitive way, and the difference produces real bugs in tests.

![Fig. 8 — Equality in Java and Kotlin](/images/sessions/java-kotlin-for-testing/jk_s1_en/fig08_equality.png)

*Fig. 8 — Equality in Java and Kotlin:*
- **Java `==` on objects:** compares **references** (the same object in memory?), not the contents.
- **Java `.equals()`:** compares the contents. For `String`, `Integer` and the others, this is what you want almost every time.
- **Kotlin `==`:** compares the contents (it calls `equals` behind the scenes, safely for `null`).
- **Kotlin `===`:** compares references, the equivalent of Java's `==` for objects.
- **The `Integer` trap:** Java caches `Integer` objects from −128 to 127, so `==` "seems" to work for small values and fails for 128.

```java
class Main {
    public static void main(String[] args) {
        String expected = "PASSED";
        // another object, same contents
        String actual = new String("PASSED");
        System.out.println(expected == actual);           // → false
        System.out.println(expected.equals(actual));      // → true

        Integer a = 127, b = 127;
        System.out.println(a == b);                       // → true
        Integer c = 128, d = 128;
        System.out.println(c == d);                       // → false
        System.out.println(c.equals(d));                  // → true
    }
}
```

```kotlin
fun main() {
    val expected = "PASSED"
    val actual = String("PASSED".toCharArray())   // another object, same contents
    println(expected == actual)                   // → true
    println(expected === actual)                  // → false

    val c: Int? = 128
    val d: Int? = 128
    println(c == d)                               // → true
    println(c === d)                              // → false
}
```

#### 🕵️ The Tester's Eye: the test that passes only for small IDs

A test checks whether the order ID in the API response is the same as the one saved on the confirmation page: `if (orderIdFromApi == orderIdFromUi)`, with both of type `Integer`. In the test environment, where IDs are 1, 2, 3, the test always passes. In staging, where IDs go above 127, the test fails intermittently, even though the values printed in the log are identical. The cause is the `Integer` cache from Figure 8. The fix in Java: `orderIdFromApi.equals(orderIdFromUi)` or, even better, `Objects.equals(a, b)`, which is also safe for `null`. In Kotlin the problem does not occur, because `==` compares the values.

#### 💡 QualiAdept Analogy: "Two tickets for the same seat"

Two concert tickets printed separately, with the same row and the same seat, are **equal** in value (`equals` / Kotlin's `==`), but they are **two different sheets of paper** (Java's `==`, Kotlin's `===`). The usher at the door checks the seat on the ticket, not whether you hold the exact sheet he printed. That is how your assertions should compare too.

#### 🧪 Reflection Exercise

Search a Java test suite you have access to (or an open-source project on GitHub) for expressions like `getText() == "..."` or `status == expectedStatus`, with `String` or `Integer`. How many do you find? For each one, decide: should it have been `equals`?

---


---

### ⚡ Mini-Lab Ch. 4: Money Without Float Errors (totalBudgetCents)

<JavaKotlinCompiler
  challenge-id="jvm-s1-ch4"
  :title="jvm_s1_ch4_title"
  :description="jvm_s1_ch4_description"
  :initial-java="jvm_s1_ch4_initialJava"
  :initial-kotlin="jvm_s1_ch4_initialKotlin"
  :java-solution="jvm_s1_ch4_javaSolution"
  :kotlin-solution="jvm_s1_ch4_kotlinSolution"
  :hint="jvm_s1_ch4_hint"
  :test-cases="jvm_s1_ch4_tests"
/>

---

## **Chapter 5: Null Safety and the NullPointerException nightmare 💥**

**🧠 Perspective**

Ask any QA engineer who works in Java what the most frequent exception in an automated suite is. The answer is almost always `java.lang.NullPointerException` (NPE): a field missing from the JSON response, a page element that did not load, an environment variable not set on the runner. Kotlin was designed largely to remove this class of errors from your code. It is probably the most important reason why testing teams move to Kotlin.

### 5.1 Where `null` comes from

`null` means "no value, the reference points to no object". The concept was introduced in 1965 by the British computer scientist **Tony Hoare**, in the ALGOL W language. In 2009 Hoare called this decision "my billion-dollar mistake". The full story is in the Bonus Chapter.

In testing, `null` usually shows up in three places:
- **API responses:** an optional field is missing or has the value `null` in the JSON.
- **Environment and configuration:** `System.getenv("API_TOKEN")` returns `null` if the variable is not set on the runner.
- **Java libraries:** many methods return `null` as a signal ("not found"), for example `Map.get(key)` or Selenium's `getAttribute("data-id")`.

### 5.2 ☕ Java: any object can be `null`

In Java, any object variable can hold `null`, and the compiler does not warn you. If you call a method on a `null` reference, the program stops:

```java
class Main {
    static String getAuthTokenFromApi(boolean apiIsUp) {
        // if the API is down, we get null
        return apiIsUp ? "Bearer eyJhbGciOi" : null;
    }

    public static void main(String[] args) {
        String token = getAuthTokenFromApi(false);
        System.out.println("Token received: " + token);    // → Token received: null
        if (token.startsWith("Bearer")) {                  // 💥 NullPointerException
            System.out.println("Authentication valid");
        }

        // → Exception in thread "main" java.lang.NullPointerException: Cannot invoke "String.startsWith(String)" because "<local1>" is null
    }
}
```

The error message is a "helpful" one (helpful NullPointerException, introduced in Java 14 by JEP 358): it tells you exactly which call failed. You see `"<local1>"` instead of the variable name because the example was compiled without debug information. In a Maven project, where classes are compiled with debug information, you will see `because "token" is null` directly.

The defensive solutions in Java exist, but you have to apply them manually, everywhere:

```java
import java.util.Objects;
import java.util.Optional;

class Main {
    static String getAuthTokenFromApi(boolean apiIsUp) {
        return apiIsUp ? "Bearer eyJhbGciOi" : null;
    }

    public static void main(String[] args) {
        String token = getAuthTokenFromApi(false);

        // 1. Explicit check (the && short-circuit stops the evaluation if token is null)

        if (token != null && token.startsWith("Bearer")) {
            System.out.println("Authentication valid");
        } else {
            System.out.println("Token missing or invalid");
            // → Token missing or invalid
        }

        // 2. Fallback value
        String safe = Objects.requireNonNullElse(token, "ANONYMOUS_GUEST");
        System.out.println(safe);
        // → ANONYMOUS_GUEST

        // 3. Optional: a "container" that may be empty
        int length = Optional.ofNullable(token).map(String::length).orElse(0);
        System.out.println("Length: " + length);                     // → Length: 0

        // 4. The "reversed" comparison: the constant on the left cannot be null
        System.out.println("Bearer".equals(token));                  // → false
    }
}
```

### 5.3 🟣 Kotlin: `null` is part of the type

Kotlin strictly separates types that can **never** be `null` (`String`) from those that **can** be `null` (`String?`). The compiler refuses to put `null` into a `String`:

```kotlin
// ❌ DOES NOT compile
fun main() {
    var userEmail: String = "tester@qualiadept.eu"
    userEmail = null
}
```

```text
Null cannot be a value of a non-null type 'kotlin.String'.
```

And on a `String?` you cannot call methods directly, because it might be `null`:

```kotlin
// ❌ DOES NOT compile
fun main() {
    val authToken: String? = System.getProperty("qa.api.token")
    println(authToken.length)
}
```

```text
Only safe (?.) or non-null asserted (!!.) calls are allowed on a nullable receiver of type 'kotlin.String?'.
```

Kotlin gives you four tools to work with values that may be missing:

```kotlin
fun getAuthTokenFromApi(apiIsUp: Boolean): String? = if (apiIsUp) "Bearer eyJhbGciOi" else null

fun main() {
    val token: String? = getAuthTokenFromApi(false)

    // 1. The safe call ?. : runs only if token is not null, otherwise returns null
    println(token?.length)                            // → null

    // 2. The Elvis operator ?: : a fallback value
    val finalToken = token ?: "ANONYMOUS_GUEST"
    println(finalToken)                               // → ANONYMOUS_GUEST
    println(token?.startsWith("Bearer") == true)      // → false

    // 3. let : runs a block only if the value exists
    val upToken = getAuthTokenFromApi(true)
    upToken?.let { println("Header: Authorization=$it") }
    // → Header: Authorization=Bearer eyJhbGciOi

    // 4. Smart cast: after the != null check, the compiler treats it as a String
    if (upToken != null) {
        println(upToken.length)                       // → 17
    }
}
```

And there is a fifth tool, which you should use as rarely as possible: **`!!`** ("trust me, it is not null"). If you are wrong, you get exactly the NPE you wanted to avoid:

```kotlin
fun main() {
    val token: String? = java.util.Properties().getProperty("token.that.does.not.exist")
    println("Before !!")                              // → Before !!
    println(token!!.length)
    // → Exception in thread "main" java.lang.NullPointerException
}
```

![Fig. 9 — How to choose the right operator for a value that may be missing](/images/sessions/java-kotlin-for-testing/jk_s1_en/fig09_null_flow.png)

*Fig. 9 — How to choose the right operator for a value that may be missing:*
- **Do you have a reasonable default value?** Use `?:` (for example `browser ?: "chrome"`).
- **Do you just want to go further down a chain of properties?** Use `?.` (`response?.data?.user?.email`).
- **Do you want to run a block only if the value exists?** Use `?.let { }`.
- **Is the missing value a test error?** Throw an exception with a clear message (`?: error("The token is missing")`), not `!!`.
- **`!!`:** only when you have an external guarantee and you have checked it. In test code, almost never.

### 5.4 Safe navigation through nested responses

The classic situation in API testing: the response has the shape `{"data": {"user": {"email": "..."}}}`, but any level may be missing. We model the response with simple data classes (we go deeper into them in Session 4) and extract the email safely:

```kotlin
data class User(val email: String?)
data class Data(val user: User?)
data class ApiResponse(val status: Int, val data: Data?)

fun emailOf(response: ApiResponse?): String = response?.data?.user?.email ?: "missing"

fun main() {
    val ok = ApiResponse(200, Data(User("tester@qualiadept.eu")))
    val noUser = ApiResponse(200, Data(null))
    val noData = ApiResponse(500, null)

    println(emailOf(ok))        // → tester@qualiadept.eu
    println(emailOf(noUser))    // → missing
    println(emailOf(noData))    // → missing
    println(emailOf(null))      // → missing
}
```

The Java equivalent uses `Optional` and `record`s (data classes introduced in Java 16):

```java
import java.util.Optional;

class Main {
    record User(String email) {}
    record Data(User user) {}
    record ApiResponse(int status, Data data) {}

    static String emailOf(ApiResponse response) {
        return Optional.ofNullable(response)
                .map(ApiResponse::data)
                .map(Data::user)
                .map(User::email)
                .orElse("missing");
    }

    public static void main(String[] args) {
        System.out.println(emailOf(new ApiResponse(200, new Data(new User("tester@qualiadept.eu")))));
        // → tester@qualiadept.eu
        System.out.println(emailOf(new ApiResponse(200, new Data(null))));
        // → missing
        System.out.println(emailOf(new ApiResponse(500, null)));
        // → missing
        System.out.println(emailOf(null));
        // → missing
    }
}
```

Both versions are correct. The difference: in Kotlin, safety is checked by the compiler at every step. In Java, it depends on the discipline of whoever writes the code. If someone writes `response.data().user().email()`, the compiler says nothing.

### 5.5 "Platform" types: when Kotlin talks to Java

Kotlin can call any Java code. But Java code does not say whether a method may return `null`. For values coming from Java, Kotlin uses a **platform type**, shown in the IDE as `String!`: "I don't know, it is your decision".

![Fig. 10 — The Java ↔ Kotlin border: platform types](/images/sessions/java-kotlin-for-testing/jk_s1_en/fig10_platform_types.png)

*Fig. 10 — The Java ↔ Kotlin border: platform types:*
- **Left:** a Java method (`System.getenv`, `Properties.getProperty`, Selenium's `getAttribute`, `Map.get`) that may return `null`.
- **The border:** in Kotlin the result has the type `String!`, and the compiler does not force you to check.
- **The safe option (green):** you declare it `String?` and use `?:` or `?.`.
- **The risky option (red):** you declare it `String` and get an exception right on the assignment line if the value is `null`.

In the runnable examples we use a `java.util.Properties` object, exactly the Java class from which test frameworks load their `config.properties` file. Its `getProperty(key)` method returns `null` when the key is missing, just as `System.getenv` returns `null` for an environment variable that is not set.

```kotlin
fun main() {
    // as after loading config.properties
    val config = java.util.Properties()
    val env = config.getProperty("target.env")          // platform type: String!
    println(env)                                        // → null
    val safeEnv: String = env ?: "staging"              // the safe decision
    println(safeEnv)                                    // → staging
    val browser = config.getProperty("browser") ?: "chrome"
    println(browser)                                    // → chrome
}
```

```kotlin
fun main() {
    val config = java.util.Properties()
    println("Reading the configuration...")
    // → Reading the configuration...
    // declared non-null, but it is null
    val forced: String = config.getProperty("target.env")
    println(forced.length)

    // → Exception in thread "main" java.lang.NullPointerException: getProperty(...) must not be null
}
```

Notice where the exception appears in the second example: right on the assignment, with a message that names the guilty Java method (`getProperty(...) must not be null`). It is much easier to debug than an NPE that shows up ten lines further down.

#### 🕵️ The Tester's Eye: the missing attribute in Selenium

In Selenium, `element.getAttribute("data-order-id")` returns `null` if the attribute does not exist on the element. In a Kotlin test, `val id: String = element.getAttribute("data-order-id")` throws an exception exactly on that line when the frontend forgot the attribute. That is actually a good thing: you found a UI defect. The mature version, however, turns the absence into a readable assertion: `val id = element.getAttribute("data-order-id") ?: error("The order element has no data-order-id attribute")`. The test report then shows a clear business cause, not a technical NPE. We write the real Selenium code in Session 7.

#### 💡 QualiAdept Analogy: "The box labelled «may be empty»"

In Java, all the boxes in the warehouse look the same, and some of them are empty. You find out only when you put your hand in and find nothing. In Kotlin, the boxes that may be empty carry a red label (`?`), and the warehouse rules (the compiler) do not let you open them without checking first. `?:` means "if it is empty, take a spare one", and `!!` means "I tear off the label and put my hand in at my own risk".

#### 🧪 Reflection Exercise

Take the last JSON response you checked in an API test (for example a user from the hapifyMe application). Mark each field as "mandatory" or "may be missing". If you modelled it in Kotlin, which fields would have a type with `?`? What fallback value (or what error message) would you use for each one?

---


---

### ⚡ Hands-On Mini-Lab: Null Safety & Default Environment (`resolveEnv`)

<JavaKotlinCompiler
  challenge-id="jvm-s1-q1"
  title="Mini-Lab: Null Safety with resolveEnv (Java & Kotlin)"
  description="Return env if it is neither null nor empty; otherwise return &quot;staging&quot;."
  :initial-java="quick1Java"
  :initial-kotlin="quick1Kotlin"
  :java-solution="quick1JavaSolution"
  :kotlin-solution="quick1KotlinSolution"
  hint="In Java: (env != null && !env.isEmpty()) ? env : &quot;staging&quot;. In Kotlin: if (env == null || env.isEmpty()) &quot;staging&quot; else env."
  :test-cases="quick1Tests"
/>

---

## **Chapter 6: Strings and test reports 📝**

**🧠 Perspective**

A good test does not just pass or fail: it **explains**. Assertion messages, logs and reports are the text your colleague reads at 9 a.m., when the nightly pipeline is red. In Python we used f-strings. On the JVM you have several options: classic concatenation, `String.format`, the text blocks of modern Java and Kotlin's native templates, which look a lot like f-strings.

### 6.1 ☕ Java: concatenation, `String.format` and `formatted()`

```java
class Main {
    public static void main(String[] args) {
        String testCase = "AUTH_LOGIN_01";
        int statusCode = 200;
        long durationMs = 145L;

        // 1. Concatenation with +
        String log1 = "Test " + testCase + " returned code " + statusCode + " in " + durationMs + "ms";
        // 2. String.format, with placeholders: %s text, %d integer, %.2f decimal
        String log2 = String.format("Test %s returned code %d in %dms", testCase, statusCode, durationMs);
        // 3. formatted(), the same idea, called on the template (Java 15+)
        String log3 = "Test %s -> %d (%dms)".formatted(testCase, statusCode, durationMs);

        System.out.println(log1);   // → Test AUTH_LOGIN_01 returned code 200 in 145ms
        System.out.println(log2);   // → Test AUTH_LOGIN_01 returned code 200 in 145ms
        System.out.println(log3);   // → Test AUTH_LOGIN_01 -> 200 (145ms)

        // The concatenation trap: evaluated from left to right
        System.out.println("Total: " + 1 + 2);      // → Total: 12
        System.out.println("Total: " + (1 + 2));    // → Total: 3
    }
}
```

For JSON payloads or request bodies, Java 15 brought **text blocks**, delimited by three double quotes. You no longer need `\n` and quotes escaped as `\"`:

```java
class Main {
    public static void main(String[] args) {
        String email = "tester@qualiadept.eu";
        String payload = """
                {
                  "email": "%s",
                  "role": "QA"
                }
                """.formatted(email);
        System.out.print(payload);
        // → {
        // →   "email": "tester@qualiadept.eu",
        // →   "role": "QA"
        // → }
    }
}
```

The common indentation of the lines is removed automatically, based on the position of the closing quotes.

### 6.2 🟣 Kotlin: native `$var` and `${expression}` templates

Kotlin puts variables straight into the text, with `$`. For expressions you use `${...}`:

```kotlin
fun main() {
    val testCase = "AUTH_LOGIN_01"
    val statusCode = 200
    val durationMs = 145L

    val log = "Test $testCase returned code $statusCode in ${durationMs}ms " +
        "(Status: ${if (statusCode == 200) "PASS" else "FAIL"})"
    println(log)
    // → Test AUTH_LOGIN_01 returned code 200 in 145ms (Status: PASS)

    println("Total: ${1 + 2}")       // → Total: 3
    println("Price: \$49.99")        // → Price: $49.99
}
```

The equivalent of Java's text blocks is the **raw string** with three double quotes, cleaned up with `trimIndent()`:

```kotlin
fun main() {
    val email = "tester@qualiadept.eu"
    val payload = """
        {
          "email": "$email",
          "role": "QA"
        }
    """.trimIndent()
    println(payload)
    // → {
    // →   "email": "tester@qualiadept.eu",
    // →   "role": "QA"
    // → }
}
```

An important detail for API testing: the `$` sign often appears in JSON Schema or in JSONPath expressions. When `$` is followed by a letter, Kotlin treats it as the start of a template. In other cases it stays an ordinary character:

```kotlin
fun main() {
    // $ followed by a dot: an ordinary character
    val jsonPath = "$.data.user.email"
    println(jsonPath)                         // → $.data.user.email
    // $ followed by a letter: must be "escaped"
    val schemaKey = "${'$'}schema"
    println(schemaKey)                        // → $schema
}
```

![Fig. 11 — The same report message, built four ways](/images/sessions/java-kotlin-for-testing/jk_s1_en/fig11_string_build.png)

*Fig. 11 — The same report message, built four ways:*
- **Concatenation (`+`):** simple, but hard to read when you have many variables and easy to get wrong (see `"Total: " + 1 + 2`).
- **`String.format` / `formatted()`:** separates the template from the values and controls number formatting (`%.2f`, `%5d`).
- **Kotlin template (`$var`, `${expr}`):** the most readable, the values sit exactly where they appear in the text.
- **Text blocks / raw strings:** for multi-line texts, for example JSON payloads and SQL queries.

### 6.3 Everyday text operations: the same ideas, different names

Cleaning and analysing text appears in almost every test: you read a message from the UI, a line from a log or a field from a response. Let's analyse the same log line in both languages:

```java
class Main {
    public static void main(String[] args) {
        String raw = "  Status: PASSED | Duration: 120ms  ";
        // removes the spaces at both ends
        String clean = raw.strip();
        System.out.println("[" + clean + "]");
        // → [Status: PASSED | Duration: 120ms]

        // split takes a REGULAR EXPRESSION
        String[] parts = clean.split("\\|");
        System.out.println(parts.length);                         // → 2
        String status = parts[0].replace("Status:", "").strip();
        System.out.println(status);                               // → PASSED
        System.out.println(status.equalsIgnoreCase("passed"));    // → true
        System.out.println(clean.contains("120ms"));              // → true
        System.out.println(clean.substring(0, 6));                // → Status
        System.out.println(clean.toLowerCase().startsWith("status")); // → true

        int durationMs = Integer.parseInt(parts[1].replace("Duration:", "").replace("ms", "").strip());
        System.out.println(durationMs + 5);                       // → 125
    }
}
```

```kotlin
fun main() {
    val raw = "  Status: PASSED | Duration: 120ms  "
    val clean = raw.trim()
    println("[$clean]")
    // → [Status: PASSED | Duration: 120ms]

    // split takes ORDINARY TEXT
    val parts = clean.split("|")
    println(parts.size)                                       // → 2
    val status = parts[0].removePrefix("Status:").trim()
    println(status)                                           // → PASSED
    println(status.equals("passed", ignoreCase = true))       // → true
    println("120ms" in clean)                                 // → true
    println(clean.substring(0, 6))                            // → Status
    println(clean.lowercase().startsWith("status"))           // → true

    val durationMs = parts[1].substringAfter("Duration:").trim().removeSuffix("ms").toInt()
    println(durationMs + 5)                                   // → 125
}
```

Look at the `split` line. In Java, `split` takes a **regular expression**, and `|` means "or" in a regex. That is why we wrote it as `"\\|"`. Forget it and the result is surprising:

```java
class Main {
    public static void main(String[] args) {
        System.out.println("PASSED|FAILED".split("|").length);     // → 13
        System.out.println("PASSED|FAILED".split("\\|").length);   // → 2
    }
}
```

`split("|")` cuts the text after every character, so you get 13 pieces instead of 2. In Kotlin, `split("|")` uses the exact text, and for a regex you write `split(Regex("..."))` explicitly. We studied regular expressions in depth in Session 1 of Python for Test Automation. Their syntax is almost identical on the JVM.

### 6.4 Multi-line reports: `StringBuilder` and `buildString`

When you build a report line by line, repeated concatenation with `+` creates many intermediate objects. Java has `StringBuilder`, and Kotlin has `buildString`, which also uses a `StringBuilder` but with a shorter syntax:

```java
class Main {
    public static void main(String[] args) {
        String[] names = {"LOGIN", "SEARCH", "CHECKOUT"};
        String[] statuses = {"PASSED", "FAILED", "PASSED"};
        StringBuilder sb = new StringBuilder();
        sb.append(String.format("%-10s | %s%n", "TEST", "STATUS"));
        for (int i = 0; i < names.length; i++) {
            sb.append(String.format("%-10s | %s%n", names[i], statuses[i]));
        }
        System.out.print(sb);
        // → TEST       | STATUS
        // → LOGIN      | PASSED
        // → SEARCH     | FAILED
        // → CHECKOUT   | PASSED
    }
}
```

```kotlin
fun main() {
    val results = listOf("LOGIN" to "PASSED", "SEARCH" to "FAILED", "CHECKOUT" to "PASSED")
    val report = buildString {
        appendLine("${"TEST".padEnd(10)} | STATUS")
        for ((name, status) in results) {
            appendLine("${name.padEnd(10)} | $status")
        }
    }
    print(report)
    // → TEST       | STATUS
    // → LOGIN      | PASSED
    // → SEARCH     | FAILED
    // → CHECKOUT   | PASSED
}
```

`%-10s` means "text aligned to the left, on 10 characters", and `padEnd(10)` does the same in Kotlin. The pairs `"LOGIN" to "PASSED"` and unpacking them in `for ((name, status) in results)` come back in Session 2.

### 6.5 The regional settings (Locale) trap: the comma that breaks the assertion

`String.format` uses the **system's regional settings** (Locale). On a laptop configured in Romanian (or German, French…), the decimal separator is a comma. On the CI runner it is usually a dot:

```java
import java.util.Locale;

class Main {
    public static void main(String[] args) {
        double passRate = 87.5;
        System.out.println(String.format(Locale.US, "%.2f%%", passRate));
        // → 87.50%
        System.out.println(String.format(Locale.forLanguageTag("ro-RO"), "%.2f%%", passRate));
        // → 87,50%
        System.out.println(String.format(Locale.ROOT, "%.2f%%", passRate));
        // → 87.50%
    }
}
```

```kotlin
import java.util.Locale

fun main() {
    val passRate = 87.5
    println("%.2f%%".format(Locale.US, passRate))                       // → 87.50%
    println("%.2f%%".format(Locale.forLanguageTag("ro-RO"), passRate))   // → 87,50%
    println("%.2f%%".format(Locale.ROOT, passRate))                     // → 87.50%
}
```

(`%%` prints a single `%` sign.)

#### 🕵️ The Tester's Eye: the test that passes only in CI

A test checks the text of a generated report: `assertEquals("Pass rate: 87.50%", report)`. It passes in the pipeline, but on a colleague's laptop it fails with `87,50%`. It is not an application bug but a test bug: the expected text depends on the machine's regional settings. The fix is to pin the Locale explicitly, with `Locale.ROOT` for technical formats or with the locale the requirement asks for ("for users in Romania we show a comma"). Encoding problems show up in the same way: a CI console that prints `?` instead of `ș` uses an old encoding (ASCII), not UTF-8. Since Java 18 the default file encoding is UTF-8 (JEP 400), but the console may still be configured differently. That is why the messages in the Romanian edition's examples have no diacritics.

#### 💡 QualiAdept Analogy: "The form with blank spaces"

`String.format` is a printed form: "Test ___ returned code ___". You fill in the blanks, in order, and the form stays the same for every test. A Kotlin template is a letter in which you write the name directly into the sentence: "Test $testCase returned…". Both produce the same text. The form is better when the same template is used in many places, and the letter is easier to read for a message written once.

#### 🧪 Reflection Exercise

Think about the last error message from an automated test that you did not understand at first glance. Rewrite it, in both languages, so that it contains: what was checked, which value was expected, which value arrived and on which environment. How long does it get? Which version seems easier to maintain?

---


---

### ⚡ Mini-Lab Ch. 6: URL Builder Without Double Slash (buildEndpointUrl)

<JavaKotlinCompiler
  challenge-id="jvm-s1-ch6"
  :title="jvm_s1_ch6_title"
  :description="jvm_s1_ch6_description"
  :initial-java="jvm_s1_ch6_initialJava"
  :initial-kotlin="jvm_s1_ch6_initialKotlin"
  :java-solution="jvm_s1_ch6_javaSolution"
  :kotlin-solution="jvm_s1_ch6_kotlinSolution"
  :hint="jvm_s1_ch6_hint"
  :test-cases="jvm_s1_ch6_tests"
/>

---

## **Chapter 7: Control structures: decisions in testing 🔀**

**🧠 Perspective**

A test's logic is full of decisions: what do we do if the status is 2xx, and what if it is 4xx? What priority does a "Blocker" bug get? In QA Manual, Session 5, we learned equivalence partitioning and boundary value analysis. Control structures are where those partitions become code, and their boundaries are exactly where bugs hide.

### 7.1 Classifying HTTP codes

HTTP status codes fall into five classes, which we saw in QA Manual, Session 8:

![Fig. 12 — HTTP status classes and their ranges](/images/sessions/java-kotlin-for-testing/jk_s1_en/fig12_http_classes.png)

*Fig. 12 — HTTP status classes and their ranges:*
- **1xx (100–199):** informational, rarely seen in tests.
- **2xx (200–299):** success, for example 200 OK, 201 Created, 204 No Content.
- **3xx (300–399):** redirects, for example 301, 302, 304.
- **4xx (400–499):** client error, for example 400, 401, 403, 404, 422.
- **5xx (500–599):** server error, for example 500, 502, 503.
- **The boundaries (199/200, 299/300…):** the places where it is worth writing a test case, as in boundary value analysis.

**☕ In Java**, the classic version uses `if` / `else if`:

```java
class Main {
    static String evaluate(int status) {
        if (status >= 200 && status < 300) {
            return "SUCCESS";
        } else if (status >= 300 && status < 400) {
            return "REDIRECT";
        } else if (status >= 400 && status < 500) {
            return "CLIENT_ERROR";
        } else if (status >= 500 && status < 600) {
            return "SERVER_ERROR";
        } else {
            return "UNKNOWN";
        }
    }

    public static void main(String[] args) {
        System.out.println(evaluate(201));   // → SUCCESS
        System.out.println(evaluate(302));   // → REDIRECT
        System.out.println(evaluate(404));   // → CLIENT_ERROR
        System.out.println(evaluate(503));   // → SERVER_ERROR
        System.out.println(evaluate(999));   // → UNKNOWN

        int status = 200;
        String verdict = status == 200 ? "PASSED" : "FAILED";   // the ternary operator
        System.out.println(verdict);         // → PASSED
    }
}
```

**🟣 In Kotlin**, `if` is an **expression**: it returns a value, so there is no ternary operator `? :` (it is not needed). Instead of `switch` you have **`when`**, which accepts ranges:

```kotlin
fun evaluate(status: Int): String = when (status) {
    in 200..299 -> "SUCCESS"
    in 300..399 -> "REDIRECT"
    in 400..499 -> "CLIENT_ERROR"
    in 500..599 -> "SERVER_ERROR"
    else -> "UNKNOWN"
}

fun main() {
    println(evaluate(201))   // → SUCCESS
    println(evaluate(302))   // → REDIRECT
    println(evaluate(404))   // → CLIENT_ERROR
    println(evaluate(503))   // → SERVER_ERROR
    println(evaluate(999))   // → UNKNOWN

    val status = 200
    val verdict = if (status == 200) "PASSED" else "FAILED"   // if as an expression
    println(verdict)         // → PASSED
}
```

> 💡 Did you know? In the LMS version of this example, the Java branch for server errors was `status >= 500`, while the Kotlin one was `in 500..599`. For 999, Java answered `SERVER_ERROR` and Kotlin `UNKNOWN`. Two "equivalent" implementations that give different results at the boundary are exactly the kind of difference a tester catches by writing a test case for the value 600. Here we aligned both versions to the 500–599 range.

### 7.2 `switch`: from the classic trap to the expressions of Java 14+

The classic Java `switch` has a famous trap: if you forget `break`, execution "falls through" into the next branch:

```java
class Main {
    static String priorityOld(String severity) {
        String p;
        switch (severity) {
            case "BLOCKER":
                p = "P1";                 // missing break: execution continues below!
            case "CRITICAL":
                p = "P2";
                break;
            default:
                p = "P3";
        }
        return p;
    }

    static String priorityNew(String severity) {
        return switch (severity) {        // switch as an expression, no fall-through
            case "BLOCKER" -> "P1";
            case "CRITICAL", "MAJOR" -> "P2";
            default -> "P3";
        };
    }

    public static void main(String[] args) {
        System.out.println(priorityOld("BLOCKER"));   // → P2
        System.out.println(priorityNew("BLOCKER"));   // → P1
        System.out.println(priorityNew("MAJOR"));     // → P2
        System.out.println(priorityNew("MINOR"));     // → P3
    }
}
```

A "Blocker" bug got priority P2: exactly the kind of logic defect that gets through review if it has no test. The arrow form (`->`), standard since Java 14, has no fall-through and can be used as an expression. Always use it in new code.

```kotlin
fun priority(severity: String): String = when (severity) {
    "BLOCKER" -> "P1"
    "CRITICAL", "MAJOR" -> "P2"
    else -> "P3"
}

fun main() {
    println(priority("BLOCKER"))   // → P1
    println(priority("MAJOR"))     // → P2
    println(priority("MINOR"))     // → P3
}
```

### 7.3 Decisions by type: pattern matching in Java 21 and `when` with `is`

Sometimes you do not know in advance what type of value you will get, for example when you read a field from generically parsed JSON: it may be a number, a text or `null`. **Java 21** made **pattern matching for `switch`** standard (JEP 441), including extra conditions with `when` and the `case null` branch:

```java
class Main {
    static String describe(Object value) {
        return switch (value) {
            case null -> "missing (null)";
            case Integer code when code >= 500 -> "server error: " + code;
            case Integer code -> "HTTP code: " + code;
            case String text when text.isBlank() -> "empty text";
            case String text -> "text: " + text;
            default -> "unknown type: " + value.getClass().getSimpleName();
        };
    }

    public static void main(String[] args) {
        System.out.println(describe(null));    // → missing (null)
        System.out.println(describe(503));     // → server error: 503
        System.out.println(describe(200));     // → HTTP code: 200
        System.out.println(describe("   "));   // → empty text
        System.out.println(describe("OK"));    // → text: OK
        System.out.println(describe(3.14));    // → unknown type: Double
    }
}
```

```kotlin
fun describe(value: Any?): String = when (value) {
    null -> "missing (null)"
    is Int -> if (value >= 500) "server error: $value" else "HTTP code: $value"
    is String -> if (value.isBlank()) "empty text" else "text: $value"
    else -> "unknown type: ${value::class.simpleName}"
}

fun main() {
    println(describe(null))    // → missing (null)
    println(describe(503))     // → server error: 503
    println(describe(200))     // → HTTP code: 200
    println(describe("   "))   // → empty text
    println(describe("OK"))    // → text: OK
    println(describe(3.14))    // → unknown type: Double
}
```

After `is Int`, Kotlin already knows that `value` is an `Int` (smart cast), so you can compare `value >= 500` directly, without a conversion. Java does the same through the pattern variable (`Integer code`).

### 7.4 `when` without an argument: verdict rules

When the conditions are not about a single value, `when` without an argument becomes a list of rules, evaluated from top to bottom:

```kotlin
fun verdict(status: Int, durationMs: Long, slaMs: Long): String = when {
    status !in 200..299 -> "FAILED (status $status)"
    durationMs > slaMs -> "SLOW (${durationMs}ms > ${slaMs}ms)"
    else -> "PASSED"
}

fun main() {
    println(verdict(200, 120, 500))    // → PASSED
    println(verdict(200, 820, 500))    // → SLOW (820ms > 500ms)
    println(verdict(503, 40, 500))     // → FAILED (status 503)
}
```

```java
class Main {
    static String verdict(int status, long durationMs, long slaMs) {
        if (status < 200 || status > 299) return "FAILED (status " + status + ")";
        if (durationMs > slaMs) return "SLOW (" + durationMs + "ms > " + slaMs + "ms)";
        return "PASSED";
    }

    public static void main(String[] args) {
        System.out.println(verdict(200, 120, 500));   // → PASSED
        System.out.println(verdict(200, 820, 500));   // → SLOW (820ms > 500ms)
        System.out.println(verdict(503, 40, 500));    // → FAILED (status 503)
    }
}
```

**The order of the rules matters.** A 503 response that also arrived slowly must be reported as `FAILED`, not as `SLOW`, so the status rule comes first.

#### ⚔️ Compare Java vs. Kotlin

| Construct | ☕ Java 21 | 🟣 Kotlin 2.0 | Recommendation for tests |
|---|---|---|---|
| Simple decision | `if` (statement) + ternary `? :` | `if` as an expression | Kotlin: `val x = if (...) a else b` |
| Fixed values | `switch` with `->` | `when (x) { "A" -> ... }` | Equivalent; avoid the classic `switch` with `break` |
| Ranges | `x >= 200 && x < 300` | `x in 200..299` | Kotlin reads better at boundary values |
| By type | `case Integer i when ...` (Java 21) | `is Int ->` + smart cast | Both good; Java 21 closed the gap |
| Cascading rules | successive `if`s with `return` | `when { cond -> ... }` | Kotlin, for verdicts and classifications |

#### 🕵️ The Tester's Eye: check the boundaries, not just the middle

For the status classifier, testing 200, 404 and 500 is not enough. Test the **boundary values**: 199, 200, 299, 300, 399, 400, 499, 500, 599 and 600. Every way of writing `status < 300` vs. `status <= 300` or `in 200..299` vs. `in 200..300` produces a bug on exactly one of these values. It is the same boundary value analysis from QA Manual, applied to code. In Session 5 we turn the list above into a JUnit 5 parameterised test (`@ParameterizedTest` with `@CsvSource`).

#### 💡 QualiAdept Analogy: "Triage in the Emergency Room"

The triage nurse does not read the patient's whole file: she applies rules, in order. "Not breathing? Red. Bleeding heavily? Red. High fever? Yellow. Otherwise, green." The order of the rules is vital: a patient with a fever who is not breathing must never end up in yellow. A `when` without an argument is exactly a triage list, and the tester checks the order of the rules.

#### 🧪 Reflection Exercise

Write the list of test cases for the function `verdict(status, durationMs, slaMs)`: at least eight combinations, including the cases where `durationMs` is exactly equal to `slaMs`. What result do you expect for `verdict(200, 500, 500)`? Is that the behaviour the Product Owner would want?

---


---

### ⚡ Hands-On Mini-Lab: HTTP Severity Classifier (`classifySeverity`)

<JavaKotlinCompiler
  challenge-id="jvm-s1-q2"
  title="Mini-Lab: Classify Severity by HTTP Status Code"
  description="Return &quot;CRITICAL&quot; for 500..599, &quot;WARNING&quot; for 400..499, &quot;OK&quot; for 200..299, and &quot;UNKNOWN&quot; otherwise."
  :initial-java="quick2Java"
  :initial-kotlin="quick2Kotlin"
  :java-solution="quick2JavaSolution"
  :kotlin-solution="quick2KotlinSolution"
  hint="Use if/else if in Java or when(code) in Kotlin."
  :test-cases="quick2Tests"
/>

---

## **Chapter 8: Loops, ranges and test data 🔁**

**🧠 Perspective**

Data-driven testing, retries, walking through the pages of a paginated API, periodically checking (polling) an order until it becomes "COMPLETED": they are all loops. In Python you used `for ... in range(...)`. On the JVM you will recognise the ideas immediately, plus a tool that Kotlin makes very elegant: **ranges**.

### 8.1 Walking through test data

```java
import java.util.List;

class Main {
    public static void main(String[] args) {
        List<String> endpoints = List.of("/api/users", "/api/orders", "/api/products");

        for (String endpoint : endpoints) {                  // for-each
            System.out.println("Checking the SLA for: " + endpoint);
        }
        // → Checking the SLA for: /api/users
        // → Checking the SLA for: /api/orders
        // → Checking the SLA for: /api/products

        for (int attempt = 1; attempt <= 3; attempt++) {     // for with a counter
            System.out.println("Attempt #" + attempt);
        }
        // → Attempt #1
        // → Attempt #2
        // → Attempt #3
    }
}
```

```kotlin
fun main() {
    val endpoints = listOf("/api/users", "/api/orders", "/api/products")

    for (endpoint in endpoints) println("Checking the SLA for: $endpoint")
    // → Checking the SLA for: /api/users
    // → Checking the SLA for: /api/orders
    // → Checking the SLA for: /api/products

    for (attempt in 1..3) println("Attempt #$attempt")
    // → Attempt #1
    // → Attempt #2
    // → Attempt #3

    for ((index, endpoint) in endpoints.withIndex()) println("$index -> $endpoint")
    // → 0 -> /api/users
    // → 1 -> /api/orders
    // → 2 -> /api/products

    repeat(2) { println("Warm-up #${it + 1}") }
    // → Warm-up #1
    // → Warm-up #2
}
```

### 8.2 Kotlin ranges and their Java equivalents

![Fig. 13 — Kotlin ranges on the number line](/images/sessions/java-kotlin-for-testing/jk_s1_en/fig13_ranges.png)

*Fig. 13 — Kotlin ranges on the number line:*
- **`1..5`:** closed, includes both ends: 1, 2, 3, 4, 5.
- **`1 until 5` / `1..<5`:** open on the right, without 5. This is the right form for indices (`0 until list.size`).
- **`10 downTo 1 step 3`:** descending, in steps of 3: 10, 7, 4, 1.
- **`0..10 step 5`:** 0, 5, 10.
- **`x in a..b`:** the membership test, used in `when` and in conditions.

```kotlin
fun main() {
    println((1..5).toList())                  // → [1, 2, 3, 4, 5]
    println((1 until 5).toList())             // → [1, 2, 3, 4]
    println((1..<5).toList())                 // → [1, 2, 3, 4]
    println((10 downTo 1 step 3).toList())    // → [10, 7, 4, 1]
    println((0..10 step 5).toList())          // → [0, 5, 10]
    println(404 in 400..499)                  // → true
    println(200 !in 400..499)                 // → true
    println(('a'..'e').joinToString(""))      // → abcde
}
```

```java
import java.util.stream.IntStream;

class Main {
    public static void main(String[] args) {
        System.out.println(IntStream.rangeClosed(1, 5).boxed().toList());
        // → [1, 2, 3, 4, 5]
        System.out.println(IntStream.range(1, 5).boxed().toList());
        // → [1, 2, 3, 4]
        StringBuilder down = new StringBuilder();
        for (int i = 10; i >= 1; i -= 3) down.append(i).append(' ');
        System.out.println(down.toString().strip());
        // → 10 7 4 1
        int status = 404;
        System.out.println(status >= 400 && status <= 499);                 // → true
    }
}
```

Java has no ranges as a language type. You have `IntStream.range` (open) and `IntStream.rangeClosed` (closed), from the Stream API, which we cover in Session 2, plus the classic `for` loop.

### 8.3 Polling: "check until…", with a limit

A common scenario: you place an order through the API, and processing it is asynchronous. The test must check the status periodically, until it becomes `COMPLETED`, but **never forever**. The `do ... while` loop checks once and then decides whether to repeat. Here we simulate the server's successive responses with a list:

```java
class Main {
    public static void main(String[] args) {
        String[] responses = {"PENDING", "PENDING", "PROCESSING", "COMPLETED"};
        int poll = 0;
        String status;
        do {
            status = responses[poll];
            System.out.println("Poll " + (poll + 1) + ": " + status);
            poll++;
        } while (!status.equals("COMPLETED") && poll < 10);    // the safety limit
        System.out.println("Order completed after " + poll + " checks");
        // → Poll 1: PENDING
        // → Poll 2: PENDING
        // → Poll 3: PROCESSING
        // → Poll 4: COMPLETED
        // → Order completed after 4 checks
    }
}
```

```kotlin
fun main() {
    val responses = listOf("PENDING", "PENDING", "PROCESSING", "COMPLETED")
    var poll = 0
    var status: String
    do {
        status = responses[poll]
        println("Poll ${poll + 1}: $status")
        poll++
    } while (status != "COMPLETED" && poll < 10)
    println("Order completed after $poll checks")
    // → Poll 1: PENDING
    // → Poll 2: PENDING
    // → Poll 3: PROCESSING
    // → Poll 4: COMPLETED
    // → Order completed after 4 checks
}
```

In a real test there is a pause between checks (`Thread.sleep(500)` or, better, a waiting library such as Awaitility), and the limit is in time, not just in number of attempts. The principle stays: **a waiting loop without a limit is a test that can block the pipeline for hours**.

### 8.4 `break` and `continue`, including from nested loops

We look for a user in a paginated result (a list of pages, each with a list of names) and stop at the first match. To exit both loops at once we use a **label**:

```java
class Main {
    public static void main(String[] args) {
        String[][] pages = {{"Ana", "Ion"}, {"Maria", "TARGET", "Dan"}, {"Vlad"}};
        outer:
        for (int p = 0; p < pages.length; p++) {
            for (String name : pages[p]) {
                if (name.isBlank()) continue;          // skips empty entries
                if (name.equals("TARGET")) {
                    System.out.println("Found on page " + (p + 1));
                    // → Found on page 2
                    break outer;                       // exits both loops
                }
            }
        }
    }
}
```

```kotlin
fun main() {
    val pages = listOf(listOf("Ana", "Ion"), listOf("Maria", "TARGET", "Dan"), listOf("Vlad"))
    outer@ for ((p, page) in pages.withIndex()) {
        for (name in page) {
            if (name.isBlank()) continue
            if (name == "TARGET") {
                println("Found on page ${p + 1}")      // → Found on page 2
                break@outer
            }
        }
    }
}
```

### 8.5 The "off-by-one" bug

The most frequent mistake in loops: a range end included or excluded wrongly. A test that walks through all the pages of a report but stops one page too early:

```kotlin
fun main() {
    val totalPages = 3
    val visitedBug = (1 until totalPages).toList()   // forgets the last page
    val visitedOk = (1..totalPages).toList()
    println("With bug: $visitedBug")                 // → With bug: [1, 2]
    println("Correct: $visitedOk")                   // → Correct: [1, 2, 3]
}
```

```java
import java.util.ArrayList;
import java.util.List;

class Main {
    public static void main(String[] args) {
        int totalPages = 3;
        List<Integer> visitedBug = new ArrayList<>();
        // < instead of <=
        for (int page = 1; page < totalPages; page++) visitedBug.add(page);
        List<Integer> visitedOk = new ArrayList<>();
        for (int page = 1; page <= totalPages; page++) visitedOk.add(page);
        System.out.println("With bug: " + visitedBug);   // → With bug: [1, 2]
        System.out.println("Correct: " + visitedOk);     // → Correct: [1, 2, 3]
    }
}
```

#### 🕵️ The Tester's Eye: the pagination that "loses" the last page

You are testing an export endpoint, `/api/employees?page=N`, which returns 20 employees per page. There are 47 employees, so 3 pages. Your regression test only checks that each page has 20 elements, and it passes, because it walks `1 until 3`, that is pages 1 and 2. The real bug in the application, an empty last page instead of 7 employees, is never caught. The rule: a pagination test explicitly checks **the last page** and **the total number** of elements (here, 47). The formula for the number of pages is a classic off-by-one spot too: `(total + pageSize - 1) / pageSize`.

#### 💡 QualiAdept Analogy: "The fence posts"

A 10-metre fence with a post every metre has 11 posts, not 10. The "fencepost error" is older than computers, and the `..` and `until` ranges are Kotlin's way of forcing you to say clearly: do I count the last post or not?

#### 🧪 Reflection Exercise

Write, in both languages, a loop that prints the page numbers for `total = 47` and `pageSize = 20`, computing the number of pages with the formula above. Then check the boundary cases: `total = 0`, `total = 20`, `total = 21`. How many pages do you expect in each case?

---


---

### ⚡ Mini-Lab Ch. 8: Sum of Within-SLA Durations (sumPassingDurations)

<JavaKotlinCompiler
  challenge-id="jvm-s1-ch8"
  :title="jvm_s1_ch8_title"
  :description="jvm_s1_ch8_description"
  :initial-java="jvm_s1_ch8_initialJava"
  :initial-kotlin="jvm_s1_ch8_initialKotlin"
  :java-solution="jvm_s1_ch8_javaSolution"
  :kotlin-solution="jvm_s1_ch8_kotlinSolution"
  :hint="jvm_s1_ch8_hint"
  :test-cases="jvm_s1_ch8_tests"
/>

---

## **Chapter 9: Hands-on lab: challenges in Java and Kotlin 💻**

**🧠 Perspective**

You have seen all the pieces: types, `null`, strings, decisions and loops. Now you put them together in five challenges inspired by the daily work of a test automation engineer. All five are also on the LMS, with the same IDs (`jvm-s1-c1` … `jvm-s1-c5`), the same code and the same tests: the first two already existed, the other three are new. The sixth one (9.6) is an extra exercise for offline work in IntelliJ IDEA or Maven. Each one has starter code in **both languages**, with verification tests included. The reference solutions are in the Appendix, at the end of the session.

**How to work:**
1. Copy the starter code (from the document, from the "Copy the code" HTML page or from the source code archive) into the in-browser compiler on the LMS, into IntelliJ IDEA or into any online compiler for Java 21 or Kotlin 2.0.
2. Run it as it is: you will see `FAIL` lines. That is normal, the tests are waiting for you.
3. Complete the function marked with `TODO` until all the lines become `PASS`.
4. Solve the challenge in both languages and compare: which was shorter? Which was clearer?

The `check(...)` function at the end of each program is a mini testing framework: it compares the actual value with the expected one and prints `PASS` or `FAIL`. In Session 5 we replace it with JUnit 5 and Kotest, but the idea stays the same.

### Challenge 1: HTTP Response Status Code Validation (Java & Kotlin)

<JavaKotlinCompiler
  challenge-id="jvm-s1-c1"
  title="Challenge 1: HTTP Response Status Code Validation"
  description="Implement the isSuccess(statusCode) function/method returning true if the HTTP status code is within 200..299 inclusive, and false otherwise. You can solve in Java or Kotlin and press 'Verify Solution'!"
  :initial-java="challenge1Java"
  :initial-kotlin="challenge1Kotlin"
  :java-solution="challenge1JavaSolution"
  :kotlin-solution="challenge1KotlinSolution"
  hint="In Java use 'statusCode >= 200 && statusCode <= 299'. In Kotlin use the clean range expression: 'statusCode in 200..299'!"
  :test-cases="challenge1Tests"
/>

---

### Challenge 2: Test Report Formatting & Null Safety

<JavaKotlinCompiler
  challenge-id="jvm-s1-c2"
  title="Challenge 2: Test Report Formatting & Null Safety"
  description="Construct formatTestLog(testName, status, durationMs) generating a log line in the format '[TEST: name] Status: status, Duration: ms'. If testName is null, safely fall back to 'UNKNOWN'!"
  :initial-java="challenge2Java"
  :initial-kotlin="challenge2Kotlin"
  :java-solution="challenge2JavaSolution"
  :kotlin-solution="challenge2KotlinSolution"
  hint="In Java check '(testName != null) ? testName : \'UNKNOWN\''. In Kotlin use the Elvis operator: 'val safeName = testName ?: \'UNKNOWN\'' along with string templates!"
  :test-cases="challenge2Tests"
/>

---

### Challenge 3: Grouping HTTP Status Codes by Family

**Scenario:** The API suite's execution report shows a raw HTTP status for every request. The team wants failures grouped by family, so they can see at a glance whether the problem is on the client side (4xx) or on the server (5xx).

**Difficulty:** easy · **Concepts:** if / else if · Kotlin ranges (in a..b) · integer comparisons  
**Course material:** Session 1 – Control flow: if, when, switch

<JavaKotlinCompiler
  challenge-id="jvm-s1-c3"
  :title="jvm_s1_c3_title"
  :description="jvm_s1_c3_description"
  :initial-java="jvm_s1_c3_initialJava"
  :initial-kotlin="jvm_s1_c3_initialKotlin"
  :java-solution="jvm_s1_c3_javaSolution"
  :kotlin-solution="jvm_s1_c3_kotlinSolution"
  :hint="jvm_s1_c3_hint"
  :test-cases="jvm_s1_c3_tests"
/>

---

### Challenge 4: How Many Tests Break the SLA?

**Scenario:** The regression pipeline keeps getting slower. Before optimising anything, you want one clear number: how many tests exceed the 2-second threshold the team agreed on?

**Difficulty:** easy · **Concepts:** for-each loop · mutable variables (var) · comparisons  
**Course material:** Session 1 – Loops and iteration

<JavaKotlinCompiler
  challenge-id="jvm-s1-c4"
  :title="jvm_s1_c4_title"
  :description="jvm_s1_c4_description"
  :initial-java="jvm_s1_c4_initialJava"
  :initial-kotlin="jvm_s1_c4_initialKotlin"
  :java-solution="jvm_s1_c4_javaSolution"
  :kotlin-solution="jvm_s1_c4_kotlinSolution"
  :hint="jvm_s1_c4_hint"
  :test-cases="jvm_s1_c4_tests"
/>

---

### Challenge 5: A User Label from the API Response (Null Safety)

**Scenario:** The /users endpoint in the test environment sometimes returns missing (null) fields for accounts created by old scripts. The test report still has to show a readable label instead of crashing with a NullPointerException.

**Difficulty:** medium · **Concepts:** Null safety · Elvis operator ?: · ternary operator · String templates  
**Course material:** Session 1 – Null safety and the NPE nightmare

<JavaKotlinCompiler
  challenge-id="jvm-s1-c5"
  :title="jvm_s1_c5_title"
  :description="jvm_s1_c5_description"
  :initial-java="jvm_s1_c5_initialJava"
  :initial-kotlin="jvm_s1_c5_initialKotlin"
  :java-solution="jvm_s1_c5_javaSolution"
  :kotlin-solution="jvm_s1_c5_kotlinSolution"
  :hint="jvm_s1_c5_hint"
  :test-cases="jvm_s1_c5_tests"
/>

---

### 9.6 Extra challenge (offline): the retry schedule with a cap

**The scenario:** a UI test clicks a button that sometimes is not active yet. The framework retries the action with **pauses that double** (exponential backoff): 500 ms, 1000 ms, 2000 ms… So that it does not wait forever, every pause has a **cap** (maxMs).

**The requirement:** implement `retrySchedule(attempts, baseMs, maxMs)`, which returns the list of pauses:
- pause number `i` (counting from 0) is `baseMs × 2^i`, but never larger than `maxMs`;
- if `attempts` is 0 or negative, return an empty list;
- the function must also work correctly for 40 attempts: watch out for overflow (Chapter 4.5)!

```java
// Challenge 6 – starter code (Java)
import java.util.ArrayList;
import java.util.List;

class Main {
    // ---- Your solution ----
    static List<Integer> retrySchedule(int attempts, int baseMs, int maxMs) {
        List<Integer> delays = new ArrayList<>();
        // TODO: add one pause for each attempt: min(baseMs * 2^i, maxMs)
        return delays;
    }

    // ---- Verification tests (do not modify) ----
    static int passed = 0, total = 0;
    static void check(String name, Object actual, Object expected) {
        total++;
        boolean ok = java.util.Objects.equals(actual, expected);
        if (ok) passed++;
        String details = ok ? "" : " | expected: " + expected + ", got: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("3 attempts", retrySchedule(3, 500, 10000), List.of(500, 1000, 2000));
        check("cap reached",
              retrySchedule(5, 1000, 5000),
              List.of(1000, 2000, 4000, 5000, 5000));
        check("zero attempts", retrySchedule(0, 1000, 5000), List.of());
        check("base above cap", retrySchedule(1, 250, 100), List.of(100));
        List<Integer> many = retrySchedule(40, 1000, 30000);
        check("40 attempts: size", many.size(), 40);
        check("40 attempts: last pause",
              many.isEmpty() ? null : many.get(39),
              30000);
        check("40 attempts: no negative values",
              many.stream().allMatch(d -> d > 0),
              true);
        System.out.println("Result: " + passed + "/" + total + " tests passed");
    }
}
```

```kotlin
// Challenge 6 – starter code (Kotlin)
// ---- Your solution ----
fun retrySchedule(attempts: Int, baseMs: Int, maxMs: Int): List<Int> {
    val delays = mutableListOf<Int>()
    // TODO: add one pause for each attempt: min(baseMs * 2^i, maxMs)
    return delays
}

// ---- Verification tests (do not modify) ----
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
    check("3 attempts", retrySchedule(3, 500, 10000), listOf(500, 1000, 2000))
    check("cap reached",
          retrySchedule(5, 1000, 5000),
          listOf(1000, 2000, 4000, 5000, 5000))
    check("zero attempts", retrySchedule(0, 1000, 5000), emptyList<Int>())
    check("base above cap", retrySchedule(1, 250, 100), listOf(100))
    val many = retrySchedule(40, 1000, 30000)
    check("40 attempts: size", many.size, 40)
    check("40 attempts: last pause", many.lastOrNull(), 30000)
    check("40 attempts: no negative values", many.all { it > 0 }, true)
    println("Result: $passed/$total tests passed")
}
```

**Hint:** keep the current pause in a `long` variable (`Long` in Kotlin) and cap it at every step, before you double it again. That way you never reach a number that overflows the type.

#### 🕵️ The Tester's Eye: why challenge 4 has a test with 40 attempts

A naive implementation (`int delay = baseMs; delay *= 2;`) passes the first four tests and fails at 40 attempts. After about 21 doublings, `1000 × 2^21` exceeds `Integer.MAX_VALUE`, the pause becomes negative, and `Math.min(negative, maxMs)` returns the negative value. A `Thread.sleep(-1)` throws `IllegalArgumentException`, and the test that was supposed to be "resilient" fails exactly when it is needed: on a very slow environment. The test case with 40 attempts is a boundary value of the input domain, chosen deliberately to force the overflow. That is how a tester thinks.

---

## **Chapter 10: Recap, cheat sheet and practical mission 🎯**

**🧠 Perspective**

You have covered the fundamentals of both languages: how code gets onto the JVM, how you declare safe values, how you live with `null`, how you build clear messages and how you control the flow of a test. The rest of the course builds on these pieces: collections in Session 2, functions and exceptions in Session 3, classes in Session 4, then the test frameworks.

### 10.1 Cheat sheet: Java 21 vs. Kotlin 2.0

| Concept | ☕ Java 21 LTS | 🟣 Kotlin 2.0 | Advantage in testing |
|---|---|---|---|
| Entry point | `public static void main(String[] args)` in a class | Top-level `fun main()` | Kotlin: test utilities without "empty" classes |
| Immutable variable | `final int count = 5;` | `val count = 5` | `val` is the default, it encourages stable test data |
| Mutable variable | `int count = 5;` / `var count = 5;` | `var count = 5` | Equivalent |
| Constant | `static final int MAX = 3;` | `const val MAX = 3` | Equivalent |
| Null safety | Conventions, `Optional`, `Objects.requireNonNullElse` | `String` vs. `String?`, `?.`, `?:`, `let` | Kotlin catches NPEs at compile time |
| Value equality | `a.equals(b)` / `Objects.equals(a, b)` | `a == b` | Kotlin removes Java's `==` trap |
| Reference equality | `a == b` (on objects) | `a === b` | Rarely needed in tests |
| Numeric conversions | Automatic widening (`int` → `long`) | Only explicit (`toLong()`) | Kotlin: no surprise conversions |
| Formatted text | `String.format`, `formatted()`, text blocks | `"Test $id: ${status}"`, `"""...""".trimIndent()` | Kotlin templates are the most readable |
| `split` | Takes a regex (`split("\\.")`) | Takes text (`split(".")`) | Kotlin avoids a classic trap |
| Decisions | `if`/`else`, ternary, `switch` with `->` | `if` as an expression, `when` | `when` accepts ranges and types |
| Pattern matching | `case Integer i when i > 500 ->` (Java 21) | `is Int ->` + smart cast | Parity in the modern versions |
| Loops | `for (int i = 0; i <= 10; i++)`, for-each | `for (i in 0..10)`, `repeat(n)` | Ranges make the boundaries explicit |
| Ranges | `IntStream.range` / `rangeClosed` | `1..5`, `1 until 5`, `downTo`, `step` | Kotlin, for retries and pagination |

![Fig. 14 — When to choose Java and when to choose Kotlin for a test project](/images/sessions/java-kotlin-for-testing/jk_s1_en/fig14_choose.png)

*Fig. 14 — When to choose Java and when to choose Kotlin for a test project:*
- **Choose Java** when the development team writes Java, the existing suite is in Java or your QA colleagues are just starting with programming and want as many learning resources as possible.
- **Choose Kotlin** when the application is Android or Kotlin, you are starting a new suite from scratch or you want concise tests, with null safety and readable DSLs (Kotest, RestAssured Kotlin).
- **The combination** is perfectly valid: a Java module for the existing code, a Kotlin module for the new tests, in the same Maven project. That is exactly how this course's project is built.

### 10.2 The practical mission: your JVM lab

1. **Install a JDK 21** (for example Eclipse Temurin 21 from adoptium.net) and check in a terminal: `java -version` and `javac -version` must show 21.
2. **Install IntelliJ IDEA Community Edition**, which supports both languages natively.
3. **Open the project from this session's archive** (`QA_JK_Session_1_Source_Code.zip`): a Maven project with two modules, `java-tests` and `kotlin-tests`. Run `mvn test` from the main folder. The included JUnit 5 tests check the reference solutions of the six challenges, in both languages.
4. **Solve the challenges yourself** in the files in `challenges/`, then compare with the solutions.
5. **Extra challenge:** write, in both languages, a function `maskToken(token)` that shows only the first 4 characters of a token, followed by `****` (for safe logs). For `null` return `<missing>`, and for tokens of at most 4 characters return just `****`.
6. **Write down in your course journal** three differences between Java and Kotlin that surprised you and, for each, a testing situation in which it matters.

> 💡 Did you know? The official mascot of the Java language is called **Duke** and was drawn in 1992 by Joe Palrang, at Sun Microsystems. In 2006, when the Java source code was opened, Duke also received a free licence (BSD).

![Photo 5 — Duke, the mascot of the Java language](/images/sessions/java-kotlin-for-testing/photos/jk_s1_duke.jpg)

*Photo 5 — Duke, the mascot of the Java language, in a 3D version. Source: Joe Palrang, Wikimedia Commons, licence BSD*

### 10.3 What comes next

In **Session 2** we step into data structures: lists, sets and dictionaries (`List`, `Set`, `Map`). We compare the Java Stream API (`filter`, `map`, `collect`) with Kotlin's collection functions (`filter`, `map`, `associateBy`, `groupBy`) and turn the raw results of a test suite into useful reports: the failed tests, fast lookup by tags and organising HTTP headers.

---

## **Bonus Chapter: Three stories about numbers, text and null 📜**

**🧠 Perspective**

What you learned in this session looks elementary: an `int` has 32 bits, a text is turned into a number, a reference can be `null`. That is exactly why the stories below are instructive. All three happened in the most widely used code on the planet, written by very good people, and all three come down to one of the ideas in this session.

### B.1 The binary search that was wrong for nine years (2006)

In June 2006, **Joshua Bloch**, one of the main authors of the Java collections library (`java.util`), published an article on the Google Research blog with a provocative title: "nearly all binary searches and mergesorts are broken". The bug was in the very code he had written for `java.util.Arrays.binarySearch`, where it had stayed hidden for about nine years. Its root was even older: the same line appeared in the "proven correct" binary search in Jon Bentley's classic book *Programming Pearls*, from the 1980s.

![Photo 6 — Joshua Bloch, author of the Java collections](/images/sessions/java-kotlin-for-testing/photos/jk_s1_bloch.jpg)

*Photo 6 — Joshua Bloch, one of the authors of the Java collections library. Source: Bob Lee, Wikimedia Commons, licence CC BY 2.0*

The guilty line computed the middle of the search interval: `int mid = (low + high) / 2;`. For an array with more than about a billion elements, the sum `low + high` exceeds `Integer.MAX_VALUE`, becomes negative, and the search throws `ArrayIndexOutOfBoundsException`. When the code was written, arrays that large were almost impossible to fit in memory. By 2006 they no longer were.

![Fig. 15 — The binary search bug: the sum that overflows the int](/images/sessions/java-kotlin-for-testing/jk_s1_en/fig15_binary_search_overflow.png)

*Fig. 15 — The binary search bug: the sum that overflows the int:*
- **Top:** `low = 1,500,000,000` and `high = 2,000,000,000` are valid indices, both below the `int` limit.
- **Middle:** their sum, 3,500,000,000, passes 2,147,483,647 and "rolls over" to −794,967,296.
- **Bottom:** the fix, `low + (high - low) / 2`, never exceeds the limit.

```java
class Main {
    public static void main(String[] args) {
        int low = 1_500_000_000;
        int high = 2_000_000_000;
        System.out.println((low + high) / 2);          // → -397483648
        System.out.println(low + (high - low) / 2);    // → 1750000000
        System.out.println((low + high) >>> 1);        // → 1750000000
    }
}
```

```kotlin
fun main() {
    val low = 1_500_000_000
    val high = 2_000_000_000
    println((low + high) / 2)          // → -397483648
    println(low + (high - low) / 2)    // → 1750000000
    println((low + high) ushr 1)       // → 1750000000
}
```

**The lesson for testers:** the code had been reviewed, "proven" and used by millions of programs. The tests had not caught the bug because nobody had tested the boundary values of the input domain (huge arrays). Boundary values are not just 0 and 1, but also "the largest thing the system can receive".

### B.2 The number that froze the JVM (2011)

At the beginning of 2011, floating-point arithmetic specialist Rick Regan (the *Exploring Binary* blog) reported something hard to believe: in Java, converting the text `"2.2250738585072012e-308"` into a `double` **never finished**. `Double.parseDouble(...)` went into an infinite loop, and the thread stayed stuck at 100% CPU. A few weeks earlier, PHP had had a very similar problem with an almost identical number.

The number was not chosen at random. It is very close to `Double.MIN_NORMAL`, the smallest "normal" `double`, and the conversion's correction algorithm oscillated forever between two neighbouring values. The problem received the security identifier **CVE-2010-4476**, and Oracle published a security alert and a fix in February 2011. There was an even stranger variant: the **`javac` compiler** itself froze if it found this number written directly in the code.

Why was it a security problem and not just a curiosity? Because web applications turn text into numbers all the time: URL parameters, form fields, HTTP headers. An attacker could send a few requests with this number and block all the threads of a Java server (a Denial of Service attack). Today, the conversion finishes instantly:

```java
class Main {
    public static void main(String[] args) {
        long start = System.nanoTime();
        double d = Double.parseDouble("2.2250738585072012e-308");
        long elapsedMs = (System.nanoTime() - start) / 1_000_000;
        System.out.println(d);                              // → 2.2250738585072014E-308
        System.out.println(d == Double.MIN_NORMAL);         // → true
        System.out.println("Under one second: " + (elapsedMs < 1000));
        // → Under one second: true
    }
}
```

```kotlin
fun main() {
    val d = "2.2250738585072012e-308".toDouble()
    println(d)                                 // → 2.2250738585072014E-308
    println(d == java.lang.Double.MIN_NORMAL)  // → true
}
```

**The lesson for testers:** "weird" input data is not just very long texts or special characters. For numeric fields, your list of test values should also include extreme numbers: very large, very small, with an exponent, with many decimals. Fuzz testing (automatically generated data, at the limits) finds exactly this kind of problem.

### B.3 "My billion-dollar mistake" (1965 / 2009)

In 1965, **Tony Hoare** was designing the type system for the ALGOL W language. He added the `null` reference then, because it was very easy to implement. In March 2009, at the QCon conference in London, Hoare gave a talk titled "Null References: The Billion Dollar Mistake", in which he called his decision "my billion-dollar mistake". The estimate refers to the cumulative cost of the errors, vulnerabilities and system crashes caused by `null` references in the decades that followed.

![Photo 7 — Sir Tony Hoare](/images/sessions/java-kotlin-for-testing/photos/jk_s1_hoare.jpg)

*Photo 7 — Sir Tony Hoare, inventor of the Quicksort algorithm and of the null reference. Source: Rama, Wikimedia Commons, licence CC BY-SA 2.0 fr*

The irony: Hoare is one of the most respected computer scientists in history. He invented the Quicksort sorting algorithm and Hoare logic, used to prove programs correct, and he received the Turing Award in 1980. Yet a single design decision, taken for convenience, influenced almost every popular language that followed: C, C++, Java, C#, JavaScript.

Kotlin is part of a generation of languages that try to fix this mistake (alongside Swift, Rust or TypeScript in strict mode). It does not remove `null` completely, but turns it into an explicit decision, visible in the type: `String` or `String?`. Java took another path, with `Optional` (Java 8) and with the clearer error messages of Java 14 ("helpful NullPointerExceptions"), but in Java any object reference can still be `null`.

**The lesson for testers:** for every field, parameter or response, the question "what happens if it is missing?" is a test case. If the project is in Java, these tests are irreplaceable. If it is in Kotlin, the compiler helps you, but the border with Java code (the platform types from Chapter 5.5) remains the place where `null` can still slip in.

---

## **Appendix: Challenge solutions**

Every solution below was run on the JVM: Java 21 and Kotlin 2.0.21. The output shown is the real one. Try on your own first, then compare.

### A.1 Challenge 1: HTTP Response Status Code Validation

```java
// Challenge 1 – solution (Java)
class Main {
    public static boolean isSuccess(int statusCode) {
        return statusCode >= 200 && statusCode <= 299;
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
        check("200 OK is success code", isSuccess(200), true);
        // → PASS 200 OK is success code
        check("201 Created is success code", isSuccess(201), true);
        // → PASS 201 Created is success code
        check("204 No Content is success code", isSuccess(204), true);
        // → PASS 204 No Content is success code
        check("299 Upper boundary success", isSuccess(299), true);
        // → PASS 299 Upper boundary success
        check("301 Redirect is not success", isSuccess(301), false);
        // → PASS 301 Redirect is not success
        check("400 Bad Request is not success", isSuccess(400), false);
        // → PASS 400 Bad Request is not success
        check("404 Not Found is not success", isSuccess(404), false);
        // → PASS 404 Not Found is not success
        check("500 Server Error is not success", isSuccess(500), false);
        // → PASS 500 Server Error is not success
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 8/8 tests passed
    }
}
```

```kotlin
// Challenge 1 – solution (Kotlin)
fun isSuccess(statusCode: Int): Boolean = statusCode in 200..299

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
    check("200 OK is success code", isSuccess(200), true)
    // → PASS 200 OK is success code
    check("201 Created is success code", isSuccess(201), true)
    // → PASS 201 Created is success code
    check("204 No Content is success code", isSuccess(204), true)
    // → PASS 204 No Content is success code
    check("299 Upper boundary success", isSuccess(299), true)
    // → PASS 299 Upper boundary success
    check("301 Redirect is not success", isSuccess(301), false)
    // → PASS 301 Redirect is not success
    check("400 Bad Request is not success", isSuccess(400), false)
    // → PASS 400 Bad Request is not success
    check("404 Not Found is not success", isSuccess(404), false)
    // → PASS 404 Not Found is not success
    check("500 Server Error is not success", isSuccess(500), false)
    // → PASS 500 Server Error is not success
    println("Result: $passed/$total tests passed")
    // → Result: 8/8 tests passed
}
```

In Java you need two comparisons joined with `&&`; in Kotlin, `in 200..299` reads exactly like the specification. Both versions include the ends of the range. The test for 299 is the one that catches the classic `statusCode < 299` mistake.

### A.2 Challenge 2: Test Report Formatting & Null Safety

```java
// Challenge 2 – solution (Java)
class Main {
    public static String formatTestLog(String testName, String status, int durationMs) {
        String safeName = (testName != null) ? testName : "UNKNOWN";
        return "[TEST: " + safeName + "] Status: " + status + ", Duration: " + durationMs + "ms";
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
        check("Valid log with supplied name", formatTestLog("CHECKOUT_FLOW", "PASSED", 250), "[TEST: CHECKOUT_FLOW] Status: PASSED, Duration: 250ms");
        // → PASS Valid log with supplied name
        check("Defensive log when test name is null", formatTestLog(null, "FAILED", 600), "[TEST: UNKNOWN] Status: FAILED, Duration: 600ms");
        // → PASS Defensive log when test name is null
        check("Log for timeout test case", formatTestLog("PAYMENT_GATEWAY", "TIMEOUT", 5000), "[TEST: PAYMENT_GATEWAY] Status: TIMEOUT, Duration: 5000ms");
        // → PASS Log for timeout test case
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 3/3 tests passed
    }
}
```

```kotlin
// Challenge 2 – solution (Kotlin)
fun formatTestLog(testName: String?, status: String, durationMs: Int): String {
    val safeName = testName ?: "UNKNOWN"
    return "[TEST: $safeName] Status: $status, Duration: ${durationMs}ms"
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
    check("Valid log with supplied name", formatTestLog("CHECKOUT_FLOW", "PASSED", 250), "[TEST: CHECKOUT_FLOW] Status: PASSED, Duration: 250ms")
    // → PASS Valid log with supplied name
    check("Defensive log when test name is null", formatTestLog(null, "FAILED", 600), "[TEST: UNKNOWN] Status: FAILED, Duration: 600ms")
    // → PASS Defensive log when test name is null
    check("Log for timeout test case", formatTestLog("PAYMENT_GATEWAY", "TIMEOUT", 5000), "[TEST: PAYMENT_GATEWAY] Status: TIMEOUT, Duration: 5000ms")
    // → PASS Log for timeout test case
    println("Result: $passed/$total tests passed")
    // → Result: 3/3 tests passed
}
```

The Java version uses the ternary operator, while Kotlin does it all with `?:` and a string template. Notice that the `String?` type in the Kotlin signature already documents that the test name may be missing; in Java, the same information lives only in a comment.

### A.3 Challenge 3: Grouping HTTP Status Codes by Family

```java
// Challenge 3 – solution (Java)
class Main {
    public static String classifyStatus(int code) {
        if (code >= 200 && code <= 299) {
            return "SUCCESS";
        } else if (code >= 300 && code <= 399) {
            return "REDIRECT";
        } else if (code >= 400 && code <= 499) {
            return "CLIENT_ERROR";
        } else if (code >= 500 && code <= 599) {
            return "SERVER_ERROR";
        }
        return "UNKNOWN";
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
        check("201 Created is SUCCESS", classifyStatus(201), "SUCCESS");
        // → PASS 201 Created is SUCCESS
        check("Boundary 299 is still SUCCESS", classifyStatus(299), "SUCCESS");
        // → PASS Boundary 299 is still SUCCESS
        check("302 Found is REDIRECT", classifyStatus(302), "REDIRECT");
        // → PASS 302 Found is REDIRECT
        check("400 Bad Request is CLIENT_ERROR", classifyStatus(400), "CLIENT_ERROR");
        // → PASS 400 Bad Request is CLIENT_ERROR
        check("404 Not Found is CLIENT_ERROR", classifyStatus(404), "CLIENT_ERROR");
        // → PASS 404 Not Found is CLIENT_ERROR
        check("503 Service Unavailable is SERVER_ERROR", classifyStatus(503), "SERVER_ERROR");
        // → PASS 503 Service Unavailable is SERVER_ERROR
        check("199 is UNKNOWN (below range)", classifyStatus(199), "UNKNOWN");
        // → PASS 199 is UNKNOWN (below range)
        check("600 is UNKNOWN (above range)", classifyStatus(600), "UNKNOWN");
        // → PASS 600 is UNKNOWN (above range)
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 8/8 tests passed
    }
}
```

```kotlin
// Challenge 3 – solution (Kotlin)
fun classifyStatus(code: Int): String {
    if (code in 200..299) {
        return "SUCCESS"
    } else if (code in 300..399) {
        return "REDIRECT"
    } else if (code in 400..499) {
        return "CLIENT_ERROR"
    } else if (code in 500..599) {
        return "SERVER_ERROR"
    }
    return "UNKNOWN"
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
    check("201 Created is SUCCESS", classifyStatus(201), "SUCCESS")
    // → PASS 201 Created is SUCCESS
    check("Boundary 299 is still SUCCESS", classifyStatus(299), "SUCCESS")
    // → PASS Boundary 299 is still SUCCESS
    check("302 Found is REDIRECT", classifyStatus(302), "REDIRECT")
    // → PASS 302 Found is REDIRECT
    check("400 Bad Request is CLIENT_ERROR", classifyStatus(400), "CLIENT_ERROR")
    // → PASS 400 Bad Request is CLIENT_ERROR
    check("404 Not Found is CLIENT_ERROR", classifyStatus(404), "CLIENT_ERROR")
    // → PASS 404 Not Found is CLIENT_ERROR
    check("503 Service Unavailable is SERVER_ERROR", classifyStatus(503), "SERVER_ERROR")
    // → PASS 503 Service Unavailable is SERVER_ERROR
    check("199 is UNKNOWN (below range)", classifyStatus(199), "UNKNOWN")
    // → PASS 199 is UNKNOWN (below range)
    check("600 is UNKNOWN (above range)", classifyStatus(600), "UNKNOWN")
    // → PASS 600 is UNKNOWN (above range)
    println("Result: $passed/$total tests passed")
    // → Result: 8/8 tests passed
}
```

The ranges do not overlap, so the order of the branches does not change the result. The boundary tests (299, 199, 600) check exactly the ends of the ranges, where most bugs hide. In Kotlin you can also write the same code with `when` (Chapter 7); on the LMS we kept the `if` version, which the in-browser compiler supports.

### A.4 Challenge 4: How Many Tests Break the SLA?

```java
// Challenge 4 – solution (Java)
import java.util.List;

class Main {
    public static int countSlowTests(List<Integer> durationsMs, int slaMs) {
        int count = 0;
        for (int duration : durationsMs) {
            if (duration > slaMs) {
                count++;
            }
        }
        return count;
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
        check("Two tests above the 2000 ms threshold", countSlowTests(List.of(850, 2400, 1999, 2000, 3100), 2000), 2);
        // → PASS Two tests above the 2000 ms threshold
        check("A duration equal to the threshold is NOT slow", countSlowTests(List.of(2000, 2000), 2000), 0);
        // → PASS A duration equal to the threshold is NOT slow
        check("All tests are slow", countSlowTests(List.of(501, 900, 1200), 500), 3);
        // → PASS All tests are slow
        check("An empty list means 0", countSlowTests(List.of(), 1000), 0);
        // → PASS An empty list means 0
        check("Very high threshold: no slow tests", countSlowTests(List.of(100, 200, 300), 60000), 0);
        // → PASS Very high threshold: no slow tests
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 5/5 tests passed
    }
}
```

```kotlin
// Challenge 4 – solution (Kotlin)
fun countSlowTests(durationsMs: List<Int>, slaMs: Int): Int {
    var count = 0
    for (duration in durationsMs) {
        if (duration > slaMs) {
            count++
        }
    }
    return count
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
    check("Two tests above the 2000 ms threshold", countSlowTests(listOf(850, 2400, 1999, 2000, 3100), 2000), 2)
    // → PASS Two tests above the 2000 ms threshold
    check("A duration equal to the threshold is NOT slow", countSlowTests(listOf(2000, 2000), 2000), 0)
    // → PASS A duration equal to the threshold is NOT slow
    check("All tests are slow", countSlowTests(listOf(501, 900, 1200), 500), 3)
    // → PASS All tests are slow
    check("An empty list means 0", countSlowTests(listOf(), 1000), 0)
    // → PASS An empty list means 0
    check("Very high threshold: no slow tests", countSlowTests(listOf(100, 200, 300), 60000), 0)
    // → PASS Very high threshold: no slow tests
    println("Result: $passed/$total tests passed")
    // → Result: 5/5 tests passed
}
```

The comparison is strict (`>`): a test that takes exactly as long as the SLA is not considered slow. The "duration equal to the threshold" test catches the `>=` mistake, and the empty list checks that the function does not crash when nothing ran. In Session 2 you will write the same function on a single line, with `count { it > slaMs }` in Kotlin and `stream().filter(...).count()` in Java.

### A.5 Challenge 5: A User Label from the API Response (Null Safety)

```java
// Challenge 5 – solution (Java)
class Main {
    public static String buildUserLabel(String email, String role) {
        String safeEmail = (email != null) ? email : "ANONYMOUS";
        String safeRole = (role != null) ? role : "GUEST";
        return safeEmail + " (" + safeRole + ")";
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
        check("Both fields present", buildUserLabel("ana.pop@qualiadept.eu", "admin"), "ana.pop@qualiadept.eu (admin)");
        // → PASS Both fields present
        check("Role is missing (null)", buildUserLabel("qa.bot@qualiadept.eu", null), "qa.bot@qualiadept.eu (GUEST)");
        // → PASS Role is missing (null)
        check("Email is missing (null)", buildUserLabel(null, "viewer"), "ANONYMOUS (viewer)");
        // → PASS Email is missing (null)
        check("Both fields are missing", buildUserLabel(null, null), "ANONYMOUS (GUEST)");
        // → PASS Both fields are missing
        check("An empty string is not null: it stays as it is", buildUserLabel("", "admin"), " (admin)");
        // → PASS An empty string is not null: it stays as it is
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 5/5 tests passed
    }
}
```

```kotlin
// Challenge 5 – solution (Kotlin)
fun buildUserLabel(email: String?, role: String?): String {
    val safeEmail = email ?: "ANONYMOUS"
    val safeRole = role ?: "GUEST"
    return "$safeEmail ($safeRole)"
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
    check("Both fields present", buildUserLabel("ana.pop@qualiadept.eu", "admin"), "ana.pop@qualiadept.eu (admin)")
    // → PASS Both fields present
    check("Role is missing (null)", buildUserLabel("qa.bot@qualiadept.eu", null), "qa.bot@qualiadept.eu (GUEST)")
    // → PASS Role is missing (null)
    check("Email is missing (null)", buildUserLabel(null, "viewer"), "ANONYMOUS (viewer)")
    // → PASS Email is missing (null)
    check("Both fields are missing", buildUserLabel(null, null), "ANONYMOUS (GUEST)")
    // → PASS Both fields are missing
    check("An empty string is not null: it stays as it is", buildUserLabel("", "admin"), " (admin)")
    // → PASS An empty string is not null: it stays as it is
    println("Result: $passed/$total tests passed")
    // → Result: 5/5 tests passed
}
```

The starter code concatenates directly and produces the text `null (admin)`, exactly the bug you see in real reports ("User: null"). Watch the last test: the empty string is not `null`, so it stays unchanged. That is the difference between "missing" and "empty", which a tester must always ask about.

### A.6 Extra challenge: `retrySchedule`

```java
// Challenge 6 – solution (Java)
import java.util.ArrayList;
import java.util.List;

class Main {
    static List<Integer> retrySchedule(int attempts, int baseMs, int maxMs) {
        List<Integer> delays = new ArrayList<>();
        // long: never overflows
        long delay = baseMs;
        for (int i = 0; i < attempts; i++) {
            delays.add((int) Math.min(delay, maxMs));
            // cap before the next doubling
            delay = Math.min(delay * 2, maxMs);
        }
        return delays;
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
        check("3 attempts", retrySchedule(3, 500, 10000), List.of(500, 1000, 2000));
        // → PASS 3 attempts
        check("cap reached",
              retrySchedule(5, 1000, 5000),
              List.of(1000, 2000, 4000, 5000, 5000));
        // → PASS cap reached
        check("zero attempts", retrySchedule(0, 1000, 5000), List.of());
        // → PASS zero attempts
        check("base above cap", retrySchedule(1, 250, 100), List.of(100));
        // → PASS base above cap
        List<Integer> many = retrySchedule(40, 1000, 30000);
        check("40 attempts: size", many.size(), 40);
        // → PASS 40 attempts: size
        check("40 attempts: last pause",
              many.isEmpty() ? null : many.get(39),
              30000);
        // → PASS 40 attempts: last pause
        check("40 attempts: no negative values",
              many.stream().allMatch(d -> d > 0),
              true);
        // → PASS 40 attempts: no negative values
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 7/7 tests passed
    }
}
```

```kotlin
// Challenge 6 – solution (Kotlin)
fun retrySchedule(attempts: Int, baseMs: Int, maxMs: Int): List<Int> {
    val delays = mutableListOf<Int>()
    // Long: never overflows
    var delay = baseMs.toLong()
    // repeat(0) or repeat(-1) does nothing
    repeat(attempts) {
        delays.add(minOf(delay, maxMs.toLong()).toInt())
        delay = minOf(delay * 2, maxMs.toLong())
    }
    return delays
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
    check("3 attempts", retrySchedule(3, 500, 10000), listOf(500, 1000, 2000))
    // → PASS 3 attempts
    check("cap reached",
          retrySchedule(5, 1000, 5000),
          listOf(1000, 2000, 4000, 5000, 5000))
    // → PASS cap reached
    check("zero attempts", retrySchedule(0, 1000, 5000), emptyList<Int>())
    // → PASS zero attempts
    check("base above cap", retrySchedule(1, 250, 100), listOf(100))
    // → PASS base above cap
    val many = retrySchedule(40, 1000, 30000)
    check("40 attempts: size", many.size, 40)
    // → PASS 40 attempts: size
    check("40 attempts: last pause", many.lastOrNull(), 30000)
    // → PASS 40 attempts: last pause
    check("40 attempts: no negative values", many.all { it > 0 }, true)
    // → PASS 40 attempts: no negative values
    println("Result: $passed/$total tests passed")
    // → Result: 7/7 tests passed
}
```

Congratulations! You have finished the first session. You now have a common vocabulary for the two languages of the JVM and an eye trained for their traps: overflow, `==` on objects, `null`, regional settings and range boundaries. See you in Session 2, for collections.
