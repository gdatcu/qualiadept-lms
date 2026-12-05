---
title: "Sesiunea 1: Primii Pași în JVM — Sintaxă, Variabile, Tipuri de Date și Structuri de Control în Java vs. Kotlin"
description: "Comparație practică exhaustivă între Java 21 și Kotlin 2.0 pentru testare automată: arhitectura JVM, variabile, tipuri, null safety, string-uri, structuri de control și 7 provocări interactive."
---

<script setup>
const challenge1Java = `public class Solution {
    // Returneaza true daca statusCode este un cod HTTP de succes (intre 200 si 299 inclusiv)
    public static boolean isSuccess(int statusCode) {
        // TODO: Returneaza true daca statusCode este in intervalul 200..299, false altfel
        return false;
    }

    public static void main(String[] args) {
        System.out.println("Status 200: " + isSuccess(200));
        System.out.println("Status 404: " + isSuccess(404));
    }
}`

const challenge1Kotlin = `// Returneaza true daca statusCode este un cod HTTP de succes (200..299)
fun isSuccess(statusCode: Int): Boolean {
    // TODO: In Kotlin poti folosi direct operatorul 'in' (ex: statusCode in 200..299)
    return false
}

fun main() {
    println("Status 200: \${isSuccess(200)}")
    println("Status 404: \${isSuccess(404)}")
}`

const challenge1JavaSolution = `public class Solution {
    public static boolean isSuccess(int statusCode) {
        return statusCode >= 200 && statusCode <= 299;
    }

    public static void main(String[] args) {
        System.out.println("200 -> " + isSuccess(200));
        System.out.println("404 -> " + isSuccess(404));
    }
}`

const challenge1KotlinSolution = `fun isSuccess(statusCode: Int): Boolean = statusCode in 200..299

fun main() {
    println("200 -> \${isSuccess(200)}")
    println("404 -> \${isSuccess(404)}")
}`

const challenge1Tests = [
  { name: '200 OK este cod de succes', call: 'isSuccess(200)', expected: true },
  { name: '201 Created este cod de succes', call: 'isSuccess(201)', expected: true },
  { name: '204 No Content este cod de succes', call: 'isSuccess(204)', expected: true },
  { name: '299 Margine superioară succes', call: 'isSuccess(299)', expected: true },
  { name: '301 Redirect nu este succes', call: 'isSuccess(301)', expected: false },
  { name: '400 Bad Request nu este succes', call: 'isSuccess(400)', expected: false },
  { name: '404 Not Found nu este succes', call: 'isSuccess(404)', expected: false },
  { name: '500 Server Error nu este succes', call: 'isSuccess(500)', expected: false }
]

const challenge2Java = `public class ReportFormatter {
    // Formateaza un log de test cu protectie impotriva valorilor null:
    // Format cerut: "[TEST: <name>] Status: <status>, Durata: <ms>ms"
    // Daca name este null, inlocuieste-l cu "UNKNOWN"
    public static String formatTestLog(String testName, String status, int durationMs) {
        // TODO: Scrie implementarea aici
        return "";
    }

    public static void main(String[] args) {
        System.out.println(formatTestLog("LOGIN_API", "PASSED", 120));
        System.out.println(formatTestLog(null, "FAILED", 450));
    }
}`

const challenge2Kotlin = `// Formateaza un log de test cu Null Safety:
// Format cerut: "[TEST: <name>] Status: <status>, Durata: <ms>ms"
// Daca testName este null, foloseste Elvis operator ?: pentru fallback-ul "UNKNOWN"
fun formatTestLog(testName: String?, status: String, durationMs: Int): String {
    // TODO: Scrie implementarea aici (indiciu: operatorul Elvis ?: si string templates)
    return ""
}

fun main() {
    println(formatTestLog("LOGIN_API", "PASSED", 120))
    println(formatTestLog(null, "FAILED", 450))
}`

const challenge2JavaSolution = `public class ReportFormatter {
    public static String formatTestLog(String testName, String status, int durationMs) {
        String safeName = (testName != null) ? testName : "UNKNOWN";
        return "[TEST: " + safeName + "] Status: " + status + ", Durata: " + durationMs + "ms";
    }
}`

const challenge2KotlinSolution = `fun formatTestLog(testName: String?, status: String, durationMs: Int): String {
    val safeName = testName ?: "UNKNOWN"
    return "[TEST: $safeName] Status: $status, Durata: \${durationMs}ms"
}`

const challenge2Tests = [
  { 
    name: 'Log valid cu nume furnizat', 
    call: 'formatTestLog("CHECKOUT_FLOW", "PASSED", 250)', 
    expected: '[TEST: CHECKOUT_FLOW] Status: PASSED, Durata: 250ms' 
  },
  { 
    name: 'Log defensiv cand numele testului este null', 
    call: 'formatTestLog(null, "FAILED", 600)', 
    expected: '[TEST: UNKNOWN] Status: FAILED, Durata: 600ms' 
  },
  { 
    name: 'Log pentru test de timeout', 
    call: 'formatTestLog("PAYMENT_GATEWAY", "TIMEOUT", 5000)', 
    expected: '[TEST: PAYMENT_GATEWAY] Status: TIMEOUT, Durata: 5000ms' 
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
    "name": "Null revine la staging",
    "call": "resolveEnv(null)",
    "expected": "staging"
  },
  {
    "name": "String gol revine la staging",
    "call": "resolveEnv(\"\")",
    "expected": "staging"
  },
  {
    "name": "Valoare validă este păstrată",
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
const jvm_s1_c3_title = "Provocarea 3: Clasificarea Codurilor HTTP pe Familii"
const jvm_s1_c3_description = "Implementează classifyStatus(code) care returnează familia codului HTTP: \"SUCCESS\" (200–299), \"REDIRECT\" (300–399), \"CLIENT_ERROR\" (400–499), \"SERVER_ERROR\" (500–599) sau \"UNKNOWN\" pentru orice altă valoare."
const jvm_s1_c3_hint = "Verifică intervalele de sus în jos cu if / else if. În Kotlin poți scrie direct condiția `code in 400..499`."
const jvm_s1_c3_initialJava = `public class StatusClassifier {
    // Returneaza familia codului HTTP:
    // SUCCESS (200-299), REDIRECT (300-399), CLIENT_ERROR (400-499),
    // SERVER_ERROR (500-599), altfel UNKNOWN
    public static String classifyStatus(int code) {
        // TODO: foloseste if / else if pentru fiecare interval
        return "UNKNOWN";
    }

    public static void main(String[] args) {
        System.out.println("201 -> " + classifyStatus(201));
        System.out.println("404 -> " + classifyStatus(404));
        System.out.println("503 -> " + classifyStatus(503));
    }
}`
const jvm_s1_c3_initialKotlin = `// Returneaza familia codului HTTP:
// SUCCESS (200..299), REDIRECT (300..399), CLIENT_ERROR (400..499),
// SERVER_ERROR (500..599), altfel UNKNOWN
fun classifyStatus(code: Int): String {
    // TODO: foloseste if / else if si range-uri (ex: code in 200..299)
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
    "name": "201 Created este SUCCESS",
    "call": "classifyStatus(201)",
    "expected": "SUCCESS"
  },
  {
    "name": "Marginea 299 este încă SUCCESS",
    "call": "classifyStatus(299)",
    "expected": "SUCCESS"
  },
  {
    "name": "302 Found este REDIRECT",
    "call": "classifyStatus(302)",
    "expected": "REDIRECT"
  },
  {
    "name": "400 Bad Request este CLIENT_ERROR",
    "call": "classifyStatus(400)",
    "expected": "CLIENT_ERROR"
  },
  {
    "name": "404 Not Found este CLIENT_ERROR",
    "call": "classifyStatus(404)",
    "expected": "CLIENT_ERROR"
  },
  {
    "name": "503 Service Unavailable este SERVER_ERROR",
    "call": "classifyStatus(503)",
    "expected": "SERVER_ERROR"
  },
  {
    "name": "199 este UNKNOWN (sub interval)",
    "call": "classifyStatus(199)",
    "expected": "UNKNOWN"
  },
  {
    "name": "600 este UNKNOWN (peste interval)",
    "call": "classifyStatus(600)",
    "expected": "UNKNOWN"
  }
]

// jvm-s1-c4
const jvm_s1_c4_title = "Provocarea 4: Câte Teste Depășesc SLA-ul?"
const jvm_s1_c4_description = "Implementează countSlowTests(durationsMs, slaMs) care primește lista duratelor testelor (în milisecunde) și pragul SLA și returnează câte teste au durat STRICT mai mult decât pragul."
const jvm_s1_c4_hint = "Pornește cu un contor la 0 și parcurge lista cu o buclă for-each; crește contorul doar când durata e mai mare decât slaMs (nu mai mare sau egală)."
const jvm_s1_c4_initialJava = `import java.util.List;

public class SlaChecker {
    // Numara cate durate sunt STRICT mai mari decat pragul slaMs
    public static int countSlowTests(List<Integer> durationsMs, int slaMs) {
        // TODO: parcurge lista cu for-each si numara testele lente
        return 0;
    }

    public static void main(String[] args) {
        List<Integer> durations = List.of(850, 2400, 1999, 2000, 3100);
        System.out.println("Teste lente: " + countSlowTests(durations, 2000));
    }
}`
const jvm_s1_c4_initialKotlin = `// Numara cate durate sunt STRICT mai mari decat pragul slaMs
fun countSlowTests(durationsMs: List<Int>, slaMs: Int): Int {
    // TODO: parcurge lista cu for (d in durationsMs) si numara testele lente
    return 0
}

fun main() {
    val durations = listOf(850, 2400, 1999, 2000, 3100)
    println("Teste lente: \${countSlowTests(durations, 2000)}")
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
    "name": "Două teste peste pragul de 2000 ms",
    "call": "countSlowTests([850, 2400, 1999, 2000, 3100], 2000)",
    "expected": 2
  },
  {
    "name": "Durata egală cu pragul NU este lentă",
    "call": "countSlowTests([2000, 2000], 2000)",
    "expected": 0
  },
  {
    "name": "Toate testele sunt lente",
    "call": "countSlowTests([501, 900, 1200], 500)",
    "expected": 3
  },
  {
    "name": "Listă goală înseamnă 0",
    "call": "countSlowTests([], 1000)",
    "expected": 0
  },
  {
    "name": "Prag foarte mare: niciun test lent",
    "call": "countSlowTests([100, 200, 300], 60000)",
    "expected": 0
  }
]

// jvm-s1-c5
const jvm_s1_c5_title = "Provocarea 5: Eticheta Utilizatorului din Răspunsul API (Null Safety)"
const jvm_s1_c5_description = "Implementează buildUserLabel(email, role) care returnează textul \"<email> (<role>)\". Dacă email este null, folosește \"ANONYMOUS\"; dacă role este null, folosește \"GUEST\". Funcția nu are voie să arunce NullPointerException."
const jvm_s1_c5_hint = "În Java folosește operatorul ternar: (email != null) ? email : \"ANONYMOUS\". În Kotlin scrie val safeEmail = email ?: \"ANONYMOUS\" și apoi un String template."
const jvm_s1_c5_initialJava = `public class UserLabel {
    // Construieste eticheta "<email> (<role>)":
    // email null -> "ANONYMOUS", role null -> "GUEST"
    public static String buildUserLabel(String email, String role) {
        // TODO: trateaza valorile null inainte de concatenare
        return email + " (" + role + ")";
    }

    public static void main(String[] args) {
        System.out.println(buildUserLabel("ana.pop@qualiadept.eu", "admin"));
        System.out.println(buildUserLabel(null, null));
    }
}`
const jvm_s1_c5_initialKotlin = `// Construieste eticheta "<email> (<role>)":
// email null -> "ANONYMOUS", role null -> "GUEST"
fun buildUserLabel(email: String?, role: String?): String {
    // TODO: foloseste operatorul Elvis ?: pentru valorile implicite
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
    "name": "Ambele câmpuri prezente",
    "call": "buildUserLabel(\"ana.pop@qualiadept.eu\", \"admin\")",
    "expected": "ana.pop@qualiadept.eu (admin)"
  },
  {
    "name": "Rolul lipsește (null)",
    "call": "buildUserLabel(\"qa.bot@qualiadept.eu\", null)",
    "expected": "qa.bot@qualiadept.eu (GUEST)"
  },
  {
    "name": "Emailul lipsește (null)",
    "call": "buildUserLabel(null, \"viewer\")",
    "expected": "ANONYMOUS (viewer)"
  },
  {
    "name": "Ambele câmpuri lipsesc",
    "call": "buildUserLabel(null, null)",
    "expected": "ANONYMOUS (GUEST)"
  },
  {
    "name": "Șirul gol nu este null: rămâne neschimbat",
    "call": "buildUserLabel(\"\", \"admin\")",
    "expected": " (admin)"
  }
]

// jvm-s1-ch1
const jvm_s1_ch1_title = "Mini-Lab Cap. 1: Ecosistemul JVM (isJvmTool)"
const jvm_s1_ch1_description = "Returnează true dacă toolName aparține ecosistemului JVM (\"Selenium\", \"RestAssured\", \"JUnit\", \"Kotest\", \"Appium\"), false altfel."
const jvm_s1_ch1_hint = "Verifică egalitatea cu .equals(...) în Java sau == / listOf(...).contains(toolName) în Kotlin."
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
    "name": "RestAssured rulează pe JVM",
    "call": "isJvmTool(\"RestAssured\")",
    "expected": true
  },
  {
    "name": "Kotest rulează pe JVM",
    "call": "isJvmTool(\"Kotest\")",
    "expected": true
  },
  {
    "name": "Pytest nu este pe JVM",
    "call": "isJvmTool(\"Pytest\")",
    "expected": false
  }
]

// jvm-s1-ch2
const jvm_s1_ch2_title = "Mini-Lab Cap. 2: Validare Versiune JDK LTS (isSupportedJdk)"
const jvm_s1_ch2_description = "Returnează true dacă versiunea JDK este o versiune LTS modernă (17 sau 21), false altfel."
const jvm_s1_ch2_hint = "Verifică version == 17 || version == 21."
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
    "name": "JDK 21 LTS acceptat",
    "call": "isSupportedJdk(21)",
    "expected": true
  },
  {
    "name": "JDK 17 LTS acceptat",
    "call": "isSupportedJdk(17)",
    "expected": true
  },
  {
    "name": "JDK 8 depășit",
    "call": "isSupportedJdk(8)",
    "expected": false
  }
]

// jvm-s1-ch3
const jvm_s1_ch3_title = "Mini-Lab Cap. 3: Banner Pornire Suită (buildBanner)"
const jvm_s1_ch3_description = "Returnează textul exact \"[QA-JVM] Running: <suiteName>\" pentru numele suitei primit."
const jvm_s1_ch3_hint = "În Java folosește \"[QA-JVM] Running: \" + suiteName; în Kotlin \"[QA-JVM] Running: $suiteName\"."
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
    "name": "Banner SmokeAPI",
    "call": "buildBanner(\"SmokeAPI\")",
    "expected": "[QA-JVM] Running: SmokeAPI"
  },
  {
    "name": "Banner Regression",
    "call": "buildBanner(\"Regression\")",
    "expected": "[QA-JVM] Running: Regression"
  }
]

// jvm-s1-ch4
const jvm_s1_ch4_title = "Mini-Lab Cap. 4: Bani fără Erori de Virgulă (totalBudgetCents)"
const jvm_s1_ch4_description = "Calculează suma totală în cenți: priceCents * qty. Dacă priceCents < 0 sau qty < 0, returnează 0."
const jvm_s1_ch4_hint = "Folosește tipul int / Int și o verificare de gardă înainte de înmulțire."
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
    "name": "3 produse x 1999 cenți",
    "call": "totalBudgetCents(1999, 3)",
    "expected": 5997
  },
  {
    "name": "Cantitate 0",
    "call": "totalBudgetCents(500, 0)",
    "expected": 0
  },
  {
    "name": "Preț negativ -> 0",
    "call": "totalBudgetCents(-100, 2)",
    "expected": 0
  }
]

// jvm-s1-ch6
const jvm_s1_ch6_title = "Mini-Lab Cap. 6: Construcție URL fără Slash Dublu (buildEndpointUrl)"
const jvm_s1_ch6_description = "Combină baseUrl și path astfel încât să existe exact un singur '/' între ele (ex: \"https://api.test/\" + \"/users\" -> \"https://api.test/users\")."
const jvm_s1_ch6_hint = "Elimină '/' de la finalul lui baseUrl cu endsWith/substring și '/' de la începutul lui path cu startsWith/substring."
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
    "name": "Ambele au slash",
    "call": "buildEndpointUrl(\"https://api.test/\", \"/users\")",
    "expected": "https://api.test/users"
  },
  {
    "name": "Niciunul nu are slash",
    "call": "buildEndpointUrl(\"https://api.test\", \"orders\")",
    "expected": "https://api.test/orders"
  },
  {
    "name": "Doar path are slash",
    "call": "buildEndpointUrl(\"https://api.test\", \"/health\")",
    "expected": "https://api.test/health"
  }
]

// jvm-s1-ch8
const jvm_s1_ch8_title = "Mini-Lab Cap. 8: Suma Duratelor în SLA (sumPassingDurations)"
const jvm_s1_ch8_description = "Parcurge lista durationsMs și returnează suma tuturor duratelor care sunt <= limitMs."
const jvm_s1_ch8_hint = "Inițializează un sum = 0 și adună fiecare d din listă dacă d <= limitMs."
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
    "name": "Sumează doar testele <= 500ms",
    "call": "sumPassingDurations([120, 450, 800, 200], 500)",
    "expected": 770
  },
  {
    "name": "Include valoarea exactă pe limită",
    "call": "sumPassingDurations([500, 501], 500)",
    "expected": 500
  },
  {
    "name": "Listă goală -> 0",
    "call": "sumPassingDurations([], 500)",
    "expected": 0
  }
]
</script>

# **Sesiunea 1: Primii Pași în JVM — Sintaxă, Variabile, Tipuri de Date și Structuri de Control în Java vs. Kotlin**

<CourseProgress :total="8" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/java-kotlin-for-testing/session-1.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/java-kotlin-for-testing/session-1-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă codul sursă (ZIP)</a>
</div>


Bine ai venit în universul JVM! Dacă ai scris vreodată un test cu Selenium, Playwright for Java, RestAssured sau Appium, ai pășit deja în cel mai răspândit ecosistem de testare automată din companiile mari. Poate că până acum ai lucrat cu Python sau ai venit direct din testarea manuală. Indiferent de unde pornești, în această sesiune pui fundația pe care se sprijină tot restul cursului.

Nu învățăm un singur limbaj, ci **două filozofii de programare, puse față în față**:

1. **☕ Java 21 LTS** – limbajul clasic, explicit, cu tipizare strictă, pe care rulează de peste două decenii majoritatea suitelor de testare enterprise.
2. **🟣 Kotlin 2.0** – limbajul modern creat de JetBrains, recomandat de Google pentru Android, care aduce concizie, siguranță la `null` verificată de compilator și mult mai puțin cod repetitiv („boilerplate”).

Regula de aur a acestui curs: **fiecare concept și fiecare provocare se rezolvă de două ori** – o dată în Java, o dată în Kotlin. După fiecare pereche de exemple găsești o casetă **⚔️ Compară Java vs. Kotlin**, în care punem diferențele pe masă și spunem deschis ce alegem într-un proiect de testare.

Toate exemplele de cod din această sesiune au fost **compilate și rulate pe un JVM real**: Java pe JDK 21 (Compiler Explorer) și Kotlin pe compilatorul oficial Kotlin 2.0.21 (Kotlin Playground). Rezultatele din comentariile `// →` sunt exact ce a afișat programul.

> 💡 Știai că? În exemplele de cod, mesajele afișate sunt scrise fără diacritice (de exemplu „Incercarea”, nu „Încercarea”). Nu e o greșeală: multe console de CI și unele compilatoare online folosesc o codare de caractere care transformă „ș” sau „ț” în „?”. În Capitolul 6 vedem de ce se întâmplă asta și cum se repară.

---

## **Capitolul 1: De ce JVM în testarea automată? ☕**

**🧠 Perspectivă**

În IT Masterclass (Sesiunea 5) am văzut diferența dintre compilator și interpretor și am întâlnit pentru prima dată ideea de mașină virtuală. În Python for Test Automation am scris teste într-un limbaj interpretat, cu tipuri verificate abia la rulare. Acum facem pasul spre lumea compilată și puternic tipizată a JVM-ului, unde compilatorul devine primul tău coleg de testare: prinde o parte din greșeli înainte ca testul să ruleze vreodată.

### 1.1 Ecosistemul JVM: unde trăiesc uneltele de testare

Gândește-te la uneltele pe care le vezi cel mai des în anunțurile de angajare pentru QA Automation: **Selenium WebDriver**, **Playwright for Java**, **RestAssured**, **Appium**, **JUnit 5**, **TestNG**, **Kotest**, **Allure**, **Cucumber-JVM**. Toate au ceva în comun: rulează pe **JVM (Java Virtual Machine)**. La fel și instrumentele care le pun în mișcare: **Maven** și **Gradle** pentru build, **Jenkins** sau **GitHub Actions** pentru pipeline.

![Fig. 1 — Ecosistemul JVM în testarea automată](/images/sessions/java-kotlin-for-testing/jk_s1/fig01_jvm_ecosystem.png)

*Fig. 1 — Ecosistemul JVM în testarea automată:*
- **În centru:** JVM-ul, care execută același bytecode, indiferent dacă a fost scris în Java sau în Kotlin.
- **Primul inel:** limbajele (Java, Kotlin, plus Groovy și Scala, pe care le vei întâlni mai rar în testare).
- **Al doilea inel:** bibliotecile de testare pe care le folosim în acest curs: JUnit 5 și Kotest (Sesiunea 5), RestAssured (Sesiunea 6), Selenium și Playwright (Sesiunea 7), Allure (Sesiunea 8).
- **Inelul exterior:** build-ul și CI/CD (Maven, Gradle, GitHub Actions), care rulează testele pe orice server.

De ce contează pentru tine, ca tester? Pentru că o companie care are aplicația scrisă în Java sau Kotlin (băncile, telecomurile, multe platforme de e-commerce, aproape toate aplicațiile Android) vrea de obicei și testele automate în același ecosistem. Dezvoltatorii pot citi și rula testele, iar testerii pot refolosi clasele de model, clienții HTTP și utilitarele scrise de echipa de dezvoltare.

### 1.2 Două limbaje, o singură mașină

**Java** a apărut în 1995 la Sun Microsystems, creat de echipa condusă de **James Gosling**. Promisiunea lui era „Write Once, Run Anywhere”: scrii codul o dată, îl compilezi în bytecode și îl rulezi pe orice sistem care are un JVM. Astăzi Java este întreținut de Oracle și de comunitatea OpenJDK și primește o versiune nouă la fiecare șase luni. O dată la doi ani apare o versiune **LTS (Long-Term Support)**, cu suport pe termen lung: 8, 11, 17, **21** (septembrie 2023) și 25 (septembrie 2025). În acest curs folosim **Java 21**, versiunea LTS pe care o găsești în majoritatea proiectelor actuale.

![Foto 1 — James Gosling, creatorul limbajului Java](/images/sessions/java-kotlin-for-testing/photos/jk_s1_gosling.jpg)

*Foto 1 — James Gosling, creatorul limbajului Java, în 2008. Sursa: Peter Campbell, Wikimedia Commons, licență CC BY-SA 4.0*

**Kotlin** a fost anunțat de **JetBrains** (compania care face IntelliJ IDEA) în 2011, iar versiunea 1.0 a apărut în februarie 2016. Echipa voia un limbaj care să păstreze tot ecosistemul Java, dar să elimine sursele frecvente de bug-uri și de cod repetitiv. În 2017, Google l-a anunțat ca limbaj oficial pentru Android, iar în 2019 a declarat dezvoltarea Android „Kotlin-first”. **Kotlin 2.0** (mai 2024) a adus noul compilator **K2**, mai rapid și mai strict.

![Fig. 2 — Cronologia Java și Kotlin](/images/sessions/java-kotlin-for-testing/jk_s1/fig02_timeline.png)

*Fig. 2 — Cronologia Java și Kotlin:*
- **Sus, Java:** de la lansarea din 1995 la versiunile LTS 8, 11, 17, 21 și 25.
- **Jos, Kotlin:** de la anunțul din 2011 la Kotlin 1.0 (2016), statutul de limbaj oficial Android (2017), „Kotlin-first” (2019) și Kotlin 2.0 cu compilatorul K2 (2024).
- **Linia punctată:** 2016–2024, perioada în care Kotlin a intrat masiv în testarea automată (Kotest, RestAssured cu extensii Kotlin, Playwright și Selenium folosite din Kotlin).

> 💡 Știai că? Ambele limbaje au nume de insule. „Java” vine de la insula indoneziană Java, celebră pentru cafeaua ei (de aici ceașca din logo-ul limbajului). „Kotlin” este o insulă din Golful Finlandei, lângă Sankt Petersburg, unde JetBrains avea una dintre echipele de dezvoltare.

![Foto 2 — Plantație de cafea pe insula Java, în jurul anului 1915](/images/sessions/java-kotlin-for-testing/photos/jk_s1_java_coffee.jpg)

*Foto 2 — Plantație de cafea pe insula Java, în jurul anului 1915: de aici vine numele limbajului. Sursa: Ohannes Kurkdjian, Wikimedia Commons, domeniu public*

![Foto 3 — Insula Kotlin, în Golful Finlandei](/images/sessions/java-kotlin-for-testing/photos/jk_s1_kotlin_island.jpg)

*Foto 3 — Insula Kotlin, în Golful Finlandei, cea care a dat numele limbajului. Sursa: Pavlikhin, Wikimedia Commons, licență CC BY-SA 4.0*

### 1.3 Cum citești acest curs

Fiecare subiect are aceeași structură:

1. **☕ Java 21** – varianta Java, completă și rulabilă.
2. **🟣 Kotlin 2.0** – aceeași problemă rezolvată în Kotlin.
3. **⚔️ Compară Java vs. Kotlin** – un tabel scurt cu diferențele și o recomandare practică.

Nu e o competiție în care un limbaj trebuie să câștige. În proiectele reale vei întâlni ambele, uneori chiar în același repository: o suită veche în Java și testele noi în Kotlin, care apelează fără probleme clasele Java existente.

#### 💡 Analogia QualiAdept: „Două limbi, același aeroport”

Imaginează-ți un aeroport internațional. Pasagerii vorbesc română sau engleză, dar toți trec prin aceleași porți, cu aceleași cartele de îmbarcare și aceleași reguli de securitate. Java și Kotlin sunt cele două limbi. Bytecode-ul este cartela de îmbarcare, iar JVM-ul este aeroportul. Odată ce ai cartela, nimeni nu te mai întreabă în ce limbă ai cerut-o la ghișeu.

#### 🕵️ Ochiul de Tester: de ce un QA citește ambele limbaje

Să zicem că intri într-un proiect de e-commerce. Testele de API existente sunt scrise în Java, cu RestAssured, de acum cinci ani. Echipa de Android scrie totul în Kotlin, iar testele noi de UI sunt scrise în Kotlin, cu Kotest. Un bug de la checkout trece prin ambele: o clasă Java `OrderBuilder` creează comanda, iar un test Kotlin verifică răspunsul. Dacă știi să citești doar unul dintre limbaje, vezi doar jumătate din poveste. Un tester care le citește pe amândouă poate urmări bug-ul cap-coadă și poate propune corectura în locul potrivit.

#### 🧪 Exercițiu de reflexie

Deschide trei anunțuri de angajare pentru „QA Automation” sau „SDET” din România. Notează ce limbaje cer (Java, Kotlin, Python, TypeScript) și ce unelte (Selenium, RestAssured, Appium). Câte dintre aceste unelte rulează pe JVM? Păstrează lista: la finalul cursului vei bifa câte dintre ele știi deja să folosești.

---


---

### ⚡ Mini-Lab Cap. 1: Ecosistemul JVM (isJvmTool)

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

## **Capitolul 2: Arhitectura JVM: de la cod sursă la bytecode 🏗️**

**🧠 Perspectivă**

În IT Masterclass, Sesiunea 5, am comparat un compilator cu un traducător care traduce cartea întreagă înainte de lansare și un interpretor cu un translator simultan. JVM-ul combină cele două idei: compilatorul (`javac` sau `kotlinc`) traduce codul tău o dată, într-un limbaj intermediar numit bytecode, iar JVM-ul îl execută și îl optimizează în timp ce rulează. Înțelegerea acestui drum explică multe erori pe care le vei vedea în pipeline-urile de CI.

### 2.1 Drumul codului: `.java` și `.kt` devin `.class`

Iată ce se întâmplă când rulezi un test scris în Java sau în Kotlin:

![Fig. 3 — Drumul codului: de la sursă la JVM](/images/sessions/java-kotlin-for-testing/jk_s1/fig03_compile_pipeline.png)

*Fig. 3 — Drumul codului: de la sursă la JVM:*
- **Compilare:** `javac` transformă fișierele `.java`, iar `kotlinc` fișierele `.kt`, în fișiere `.class` care conțin **bytecode**. Aici sunt prinse erorile de compilare: tipuri greșite, o variabilă `val` reatribuită, un `null` trimis unde nu are voie să ajungă.
- **Încărcare și verificare:** JVM-ul încarcă clasele (class loader) și verifică bytecode-ul înainte să-l execute.
- **Execuție:** interpretorul pornește imediat, iar compilatorul **JIT (Just-In-Time)** transformă părțile folosite des în cod mașină nativ, pentru viteză.
- **Memorie:** **Garbage Collector-ul** eliberează automat obiectele care nu mai sunt folosite.
- **Portabilitate:** același `.class` rulează pe Windows-ul tău, pe runner-ul Linux din GitHub Actions și pe un Mac.

Pentru că ambele compilatoare produc același format de bytecode, **interoperabilitatea dintre Java și Kotlin este completă**: un test Kotlin poate apela direct o clasă de utilitare scrisă în Java acum zece ani, fără niciun adaptor. Invers, codul Java poate folosi clase Kotlin.

### 2.2 JDK, JRE și JVM: cine ce face

Trei acronime care apar mereu în documentația de instalare și în erorile de CI:

![Fig. 4 — JDK, JRE și JVM, una în alta](/images/sessions/java-kotlin-for-testing/jk_s1/fig04_jdk_jre_jvm.png)

*Fig. 4 — JDK, JRE și JVM, una în alta:*
- **JVM (Java Virtual Machine):** motorul care execută bytecode-ul, gestionează memoria și firele de execuție.
- **JRE (Java Runtime Environment):** JVM-ul plus bibliotecile standard (`java.util`, `java.time`, `java.net.http` etc.). E suficient ca să *rulezi* un program deja compilat.
- **JDK (Java Development Kit):** JRE-ul plus uneltele de dezvoltare: compilatorul `javac`, `javap` (dezasamblorul), `jshell`, debugger-ul. Pe mașina ta și pe runner-ul de CI ai nevoie de JDK, pentru că testele trebuie întâi compilate.

| Componentă | Ce conține | Unde îți trebuie în testare |
|---|---|---|
| JVM | Motorul de execuție, JIT, Garbage Collector | Oriunde rulează testele |
| JRE | JVM + biblioteca standard Java | Doar pentru a rula ceva deja compilat (în proiectele moderne se distribuie rar separat) |
| JDK | JRE + `javac`, `javap`, `jshell`, debugger | Pe laptopul tău și pe runner-ul de CI/CD |
| Compilatorul Kotlin | `kotlinc` (sau pluginul Kotlin din Maven/Gradle) | **Nu** face parte din JDK: îl aduce build-ul proiectului |

> 💡 Știai că? Compilatorul Kotlin nu vine cu JDK-ul. Într-un proiect real nici nu îl instalezi separat: pluginul `kotlin-maven-plugin` (sau pluginul Gradle) îl descarcă automat la primul build. Pe mașină îți trebuie doar un JDK, de exemplu Eclipse Temurin 21.

### 2.3 Bytecode-ul văzut cu ochii tăi

Bytecode-ul nu e un concept abstract. Îl poți vedea cu unealta `javap -c`, inclusă în JDK. Să luăm o metodă minusculă:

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

Iată ce produce `javap -c` pentru această clasă (rezultat real, obținut cu JDK 21):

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

Nu trebuie să înveți bytecode, dar merită să recunoști câteva lucruri:
- `iload_0` și `iload_1` încarcă cei doi parametri `int` pe stivă, `iadd` îi adună, iar `ireturn` întoarce rezultatul.
- În `main`, `iconst_2` și `iconst_3` pun constantele 2 și 3 pe stivă, iar `invokestatic` apelează metoda `add`.
- Codul echivalent în Kotlin (`fun add(a: Int, b: Int) = a + b`) produce aproape exact aceleași instrucțiuni. Asta înseamnă „interoperabilitate binară”.

### 2.4 Versiuni și compatibilitate: eroarea care îți strică pipeline-ul

Fiecare fișier `.class` poartă un număr de versiune. Java 17 produce versiunea 61, **Java 21 produce versiunea 65**. Un JVM mai vechi refuză să încarce o clasă mai nouă decât el.

![Foto 4 — Campusul Sun Microsystems din Santa Clara, California](/images/sessions/java-kotlin-for-testing/photos/jk_s1_sun_campus.jpg)

*Foto 4 — Campusul Sun Microsystems din Santa Clara, California, unde s-a dezvoltat Java până la preluarea Sun de către Oracle, în 2010. Sursa: Coolcaesar at English Wikipedia, Wikimedia Commons, licență CC BY-SA 3.0*

#### 🕵️ Ochiul de Tester: `UnsupportedClassVersionError` în CI

Pe laptopul tău, suita de teste trece. Pe runner-ul de CI, același commit pică instant, fără să ruleze niciun test, cu un mesaj de forma:

```text
java.lang.UnsupportedClassVersionError: eu/qualiadept/jvm/s1/LoginTest
has been compiled by a more recent version of the Java Runtime (class file version 65.0),
this version of the Java Runtime only recognizes class file versions up to 61.0
```

Traducerea: codul a fost compilat cu Java 21 (65), dar pe runner rulează Java 17 (61). Nu e un bug al aplicației și nici al testului, ci o problemă de mediu. Un tester bun o recunoaște în zece secunde și o raportează corect: „pe runner trebuie JDK 21”, nu „testul de login e picat”. În Sesiunea 8 fixăm versiunea în `pom.xml` (`maven.compiler.release=21`) și în GitHub Actions (`actions/setup-java` cu `java-version: '21'`).

#### 💡 Analogia QualiAdept: „Partitura și orchestra”

Bytecode-ul e ca o partitură. Compozitorul (compilatorul) o scrie o singură dată, iar orice orchestră (JVM) din lume o poate cânta. O partitură scrisă cu o notație inventată anul acesta nu poate fi însă citită de o orchestră care a învățat notația acum zece ani. Exact asta îți spune `UnsupportedClassVersionError`.

#### 🧪 Exercițiu de reflexie

Rulează pe calculatorul tău `java -version` și `javac -version`, într-un terminal. Ai aceeași versiune la amândouă? Dacă `javac` nu este recunoscut, ai instalat doar un JRE, nu un JDK. Ce ar însemna asta pentru un runner de CI configurat la fel?

---


---

### ⚡ Mini-Lab Cap. 2: Validare Versiune JDK LTS (isSupportedJdk)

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

## **Capitolul 3: Structura programului: „Hello, QA World!” 🚀**

**🧠 Perspectivă**

În Python, un fișier cu o singură linie `print("Hello")` este deja un program. În Java, regulile sunt mai stricte: tot codul stă într-o clasă, iar programul pornește dintr-o metodă cu o semnătură exactă. Kotlin păstrează compatibilitatea cu JVM-ul, dar elimină o mare parte din această ceremonie. Să vedem cel mai mic program posibil în fiecare limbaj.

### 3.1 ☕ Java 21: clasa și metoda `main`

În Java, orice bucată de cod trebuie să stea într-o clasă. Punctul de intrare este metoda `public static void main(String[] args)`:

```java
public class HelloWorldQA {
    public static void main(String[] args) {
        System.out.println("Suita de teste a pornit cu succes!");
        // → Suita de teste a pornit cu succes!
    }
}
```

Fiecare cuvânt are un rost:
- **`public class HelloWorldQA`:** o clasă publică. Regula Java: o clasă `public` trebuie să stea într-un fișier cu exact același nume, `HelloWorldQA.java`.
- **`public static void main(String[] args)`:** `public` (JVM-ul o poate apela din afară), `static` (nu e nevoie de un obiect ca să o apelezi), `void` (nu întoarce nimic), `String[] args` (argumentele din linia de comandă).
- **`System.out.println(...)`:** afișează un text și trece pe rândul următor.

![Fig. 5 — Anatomia punctului de intrare în Java și Kotlin](/images/sessions/java-kotlin-for-testing/jk_s1/fig05_entrypoint.png)

*Fig. 5 — Anatomia punctului de intrare în Java și Kotlin:*
- **Stânga, Java:** cinci linii și cinci cuvinte cheie înainte de primul `println`.
- **Dreapta, Kotlin:** o funcție de nivel superior (top-level), fără clasă.
- **Jos:** ambele variante produc o clasă JVM cu o metodă `main` statică. Pentru Kotlin, compilatorul creează automat o clasă numită după fișier (`HelloKt` pentru `Hello.kt`).

> 💡 Știai că? Dacă lipești exemplul de mai sus într-un compilator online care salvează codul într-un fișier cu alt nume, primești eroarea reală „`class HelloWorldQA is public, should be declared in a file named HelloWorldQA.java`”. De aceea, în compilatoarele online de un singur fișier (și în majoritatea exemplelor rulabile din acest curs) scriem doar `class Main`, fără `public`. Într-un proiect Maven real, clasele de test sunt `public` și fiecare stă în fișierul ei.

### 3.2 🟣 Kotlin 2.0: o funcție de nivel superior

Kotlin nu te obligă să creezi o clasă doar ca să rulezi o funcție. Permite **funcții de nivel superior (top-level functions)**:

```kotlin
fun main() {
    println("Suita de teste a pornit cu succes!")
    // → Suita de teste a pornit cu succes!
}
```

Pentru o singură instrucțiune, poți scrie chiar o funcție-expresie, pe un rând:

```kotlin
fun main() = println("Smoke test: OK")
// → Smoke test: OK
```

Dacă ai nevoie de argumentele din linia de comandă, adaugi parametrul `args`:

```kotlin
fun main(args: Array<String>) {
    val env = args.firstOrNull { it.isNotBlank() } ?: "staging"
    println("Rulez testele pe mediul: $env")
    // → Rulez testele pe mediul: staging
}
```

### 3.3 Java modern: mai puțină ceremonie

Și Java a recunoscut problema. În Java 21, **JEP 445** a introdus în regim *preview* (experimental, activat explicit) clase fără nume și metode `main` de instanță, adică un fișier cu doar `void main() { System.out.println("Hi"); }`. Funcționalitatea a fost rafinată în versiunile următoare și a devenit standard în **Java 25** (JEP 512, „compact source files”). Pentru acest curs, care folosește Java 21 fără opțiuni *preview*, rămânem la forma clasică `public static void main`. O vei vedea în orice proiect existent.

### 3.4 Comentarii, pachete și fișiere

Câteva reguli de organizare, comune ambelor limbaje:

```java
// Comentariu pe un singur rând
/* Comentariu
   pe mai multe randuri */
/** Comentariu de documentatie (Javadoc), citit de IDE si de generatorul de documentatie */
class Main {
    public static void main(String[] args) {
        System.out.println("Comentariile nu se executa");
        // → Comentariile nu se executa
    }
}
```

| Aspect | ☕ Java | 🟣 Kotlin |
|---|---|---|
| Declarația pachetului | `package eu.qualiadept.jvm.s1;` (cu `;`) | `package eu.qualiadept.jvm.s1` (fără `;`) |
| Clase pe fișier | O singură clasă `public`, cu numele fișierului | Oricâte clase și funcții, numele fișierului e liber |
| Punct și virgulă | Obligatoriu la finalul instrucțiunilor | Opțional, aproape niciodată folosit |
| Punctul de intrare | `public static void main(String[] args)` | `fun main()` sau `fun main(args: Array<String>)` |
| Comentarii | `//`, `/* */`, `/** */` (Javadoc) | `//`, `/* */`, `/** */` (KDoc) |

#### ⚔️ Compară Java vs. Kotlin

| Criteriu | ☕ Java 21 | 🟣 Kotlin 2.0 |
|---|---|---|
| Linii pentru „Hello” | 5 | 3 (sau 1) |
| Clasă obligatorie | Da | Nu |
| Nume fișier impus | Da, pentru clasa `public` | Nu |
| Ce înseamnă pentru teste | Structură previzibilă, ușor de urmărit în proiecte mari | Fișiere de utilitare de test fără clase „goale” |

**Concluzia QA:** în testele propriu-zise (JUnit 5 sau Kotest), diferența de structură contează mai puțin, pentru că testele stau oricum în clase. Câștigul real al Kotlin apare în codul de suport: utilitare, date de test, funcții mici de validare.

#### 🕵️ Ochiul de Tester: un `main` care nu face nimic

Un coleg îți trimite un script „care verifică rapid mediul de test”. Îl rulezi, iar în consolă nu apare nimic și programul se termină cu succes. Cauza frecventă: metoda se numește `Main` (cu majusculă) sau are altă semnătură, de exemplu `public void main()` fără `static`. În Java 21 fără preview, JVM-ul nu o recunoaște ca punct de intrare și raportează că nu găsește metoda `main`. Dacă scriptul e rulat de un IDE sau de un plugin care pornește altă clasă, s-ar putea să nu vezi nicio eroare. Regula: un utilitar care „trece” fără să afișeze nimic nu e un utilitar care funcționează. Fă-l să afișeze explicit ce a verificat.

#### 🧪 Exercițiu de reflexie

Scrie, în ambele limbaje, un program care afișează pe trei rânduri: numele tău, mediul de test (`staging`) și versiunea suitei (`1.0.0`). Câte linii are fiecare variantă? Ce linii din varianta Java nu au niciun corespondent în Kotlin?

---


---

### ⚡ Mini-Lab Cap. 3: Banner Pornire Suită (buildBanner)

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

## **Capitolul 4: Variabile, tipuri de date și imutabilitate 🧱**

**🧠 Perspectivă**

În Python, o variabilă e o etichetă care poate fi mutată pe orice tip de obiect, iar greșelile de tip apar abia la rulare. În Java și Kotlin, fiecare variabilă are un **tip fix, cunoscut la compilare**. Sună mai rigid, dar pentru un tester e un avantaj: o clasă întreagă de bug-uri („am trimis un text unde trebuia un număr”) e prinsă înainte ca suita să pornească. Și mai important pentru fiabilitatea testelor: ambele limbaje îți permit să declari că o valoare **nu se mai schimbă**.

### 4.1 Mutabil sau imutabil: `final` vs. `val`/`var`

O regulă de aur în testarea automată: datele de configurare ale unui test (URL-ul de bază, credențialele, timeout-urile) **nu trebuie modificate accidental** în timpul rulării. Dacă un test schimbă `baseUrl` și următorul test îl citește, ai un test instabil (flaky) greu de depanat.

**☕ În Java** declari tipul înaintea numelui, iar imutabilitatea o ceri explicit, cu `final`. Din Java 10 poți lăsa compilatorul să deducă tipul cu `var`:

```java
class Main {
    public static void main(String[] args) {
        int retryCount = 0;            // mutabil: poate fi reatribuit
        retryCount = retryCount + 1;
        retryCount++;

        final String baseUrl = "https://staging.api.qualiadept.eu"; // imutabil
        final int defaultTimeoutSeconds = 30;

        var environment = "staging";   // compilatorul deduce tipul String

        System.out.println("retry=" + retryCount + ", timeout=" + defaultTimeoutSeconds + "s");
        // → retry=2, timeout=30s
        System.out.println(environment + " -> " + baseUrl);
        // → staging -> https://staging.api.qualiadept.eu
    }
}
```

Dacă încerci să reatribui o variabilă `final`, codul nici nu se compilează:

```java
// ❌ NU compilează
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

**🟣 În Kotlin** imutabilitatea face parte din chiar cuvântul cu care declari variabila: **`val`** (value, doar citire) sau **`var`** (variable, citire și scriere). Tipul e dedus automat, dar îl poți scrie explicit după nume, cu `:`:

```kotlin
fun main() {
    var retryCount = 0                 // mutabil
    retryCount += 1
    retryCount++

    val baseUrl = "https://staging.api.qualiadept.eu"   // imutabil
    val defaultTimeoutSeconds = 30
    val token: String = "eyJhbGciOiJIUzI1NiJ9"          // tip explicit, opțional

    println("retry=$retryCount, timeout=${defaultTimeoutSeconds}s")
    // → retry=2, timeout=30s
    println(baseUrl)
    // → https://staging.api.qualiadept.eu
    println("token incepe cu: ${token.take(6)}")
    // → token incepe cu: eyJhbG
}
```

```kotlin
// ❌ NU compilează
fun main() {
    val baseUrl = "https://staging.api.qualiadept.eu"
    baseUrl = "https://prod.api.qualiadept.eu"
}
```

```text
'val' cannot be reassigned.
```

În Kotlin, regula practică este simplă: **pornește mereu cu `val`** și treci la `var` doar când compilatorul îți arată că ai nevoie. În codul de test, peste 90% dintre variabile sunt `val`.

### 4.2 Constante de configurare

Pentru valorile fixe folosite în toată suita (timeout implicit, număr maxim de reîncercări), ambele limbaje au o formă de constantă la nivel de clasă sau de fișier:

```java
class TestConfig {
    static final int DEFAULT_TIMEOUT_MS = 5_000;
    static final String DEFAULT_BROWSER = "chrome";
}

class Main {
    public static void main(String[] args) {
        System.out.println("Timeout implicit: " + TestConfig.DEFAULT_TIMEOUT_MS + " ms");
        // → Timeout implicit: 5000 ms
        System.out.println("Browser: " + TestConfig.DEFAULT_BROWSER);
        // → Browser: chrome
    }
}
```

```kotlin
const val DEFAULT_TIMEOUT_MS = 5_000
const val DEFAULT_BROWSER = "chrome"

fun main() {
    println("Timeout implicit: $DEFAULT_TIMEOUT_MS ms")
    // → Timeout implicit: 5000 ms
    println("Browser: $DEFAULT_BROWSER")
    // → Browser: chrome
}
```

Liniuța de jos din `5_000` e doar pentru lizibilitate, în ambele limbaje. Compilatorul o ignoră.

### 4.3 Capcana: „imutabil” se referă la variabilă, nu la obiect

`final` și `val` blochează **reatribuirea variabilei**, nu conținutul obiectului spre care arată. O listă declarată `final` sau `val` poate fi în continuare modificată, dacă e o listă mutabilă:

```java
import java.util.ArrayList;
import java.util.List;

class Main {
    public static void main(String[] args) {
        final List<String> roles = new ArrayList<>();
        roles.add("employee");
        roles.add("admin");            // permis: modificăm obiectul, nu variabila
        System.out.println(roles);
        // → [employee, admin]

        final List<String> fixedRoles = List.of("employee");
        try {
            fixedRoles.add("admin");
        } catch (UnsupportedOperationException e) {
            System.out.println("List.of(...) este imutabila: " + e.getClass().getSimpleName());
            // → List.of(...) este imutabila: UnsupportedOperationException
        }
    }
}
```

```kotlin
fun main() {
    val roles = mutableListOf("employee")
    roles.add("admin")                 // permis: lista e mutabilă
    println(roles)
    // → [employee, admin]

    val fixedRoles = listOf("employee")
    // fixedRoles.add("admin")         // nu compilează: List din Kotlin nu are metoda add

    // creează o listă NOUĂ, originalul rămâne neschimbat
    println(fixedRoles + "admin")
    // → [employee, admin]
    println(fixedRoles)
    // → [employee]
}
```

Diferența e importantă: în Java, `List.of(...)` e imutabilă **la rulare** (aruncă excepție dacă încerci `add`), dar tipul `List` are metoda `add`, deci compilatorul nu te oprește. În Kotlin, `List` nici nu are metoda `add`, deci greșeala e prinsă **la compilare**. Revenim pe larg la colecții în Sesiunea 2.

### 4.4 Tipurile de date: ce încape și ce nu

**☕ Java** are opt **tipuri primitive** (`byte`, `short`, `int`, `long`, `float`, `double`, `char`, `boolean`) și, pentru fiecare, o clasă „înveliș” (wrapper): `Integer`, `Long`, `Double` etc. **🟣 Kotlin** are un singur set de tipuri (`Int`, `Long`, `Double`, `Boolean`, `Char`…), iar compilatorul decide singur când folosește primitivul JVM și când obiectul.

![Fig. 6 — Tipurile numerice în Java și Kotlin](/images/sessions/java-kotlin-for-testing/jk_s1/fig06_types.png)

*Fig. 6 — Tipurile numerice în Java și Kotlin:*
- **Coloana Java / Kotlin:** perechile de tipuri, de exemplu `int` ↔ `Int`, `long` ↔ `Long`.
- **Biți și interval:** un `int` are 32 de biți (de la −2.147.483.648 la 2.147.483.647), un `long` are 64 de biți.
- **În testare:** coduri HTTP și contoare → `int`/`Int`; timestamp-uri în milisecunde și ID-uri mari → `long`/`Long`; sume de bani → `BigDecimal`, niciodată `double`.

Să vedem intervalele direct din JVM:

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
    println("timeoutMs este de tip ${timeoutMs::class.simpleName}")
    // → timeoutMs este de tip Long
}
```

### 4.5 Depășirea (overflow): numărul care „se dă peste cap”

Ce se întâmplă când aduni 1 la cel mai mare `int` posibil? Nici Java, nici Kotlin nu aruncă o eroare. Numărul „se dă peste cap” și devine cel mai mic `int` posibil, ca un contor de kilometri care trece de la 999.999 la 000.000.

![Fig. 7 — Depășirea unui int: cercul numerelor pe 32 de biți](/images/sessions/java-kotlin-for-testing/jk_s1/fig07_overflow.png)

*Fig. 7 — Depășirea unui int: cercul numerelor pe 32 de biți:*
- **Sus:** 0, punctul de plecare.
- **Dreapta:** valorile pozitive cresc până la `2.147.483.647` (`Integer.MAX_VALUE`).
- **Pasul fatal:** încă un `+1` te aruncă direct la `−2.147.483.648` (`Integer.MIN_VALUE`).
- **Concluzia:** o înmulțire „nevinovată” între `int`-uri (de exemplu numărul de milisecunde dintr-un an) poate da un rezultat greșit, fără niciun avertisment la rulare.

```java
class Main {
    public static void main(String[] args) {
        int max = Integer.MAX_VALUE;
        System.out.println(max + 1);                 // → -2147483648

        long millisPerYear = 365 * 24 * 60 * 60 * 1000;     // calcul făcut în int!
        System.out.println(millisPerYear);           // → 1471228928

        // L transformă calculul în long
        long correct = 365L * 24 * 60 * 60 * 1000;
        System.out.println(correct);                 // → 31536000000

        System.out.println(Math.addExact(max, 1));   // aruncă excepție în loc să mintă
        // → Exception in thread "main" java.lang.ArithmeticException: integer overflow
    }
}
```

```kotlin
fun main() {
    val max = Int.MAX_VALUE
    println(max + 1)                                  // → -2147483648

    // calcul în Int, apoi conversie
    val wrong: Long = (365 * 24 * 60 * 60 * 1000).toLong()
    println(wrong)                                    // → 1471228928

    val millisPerYear = 365L * 24 * 60 * 60 * 1000
    println(millisPerYear)                            // → 31536000000

    println(Math.addExact(max, 1))
    // → Exception in thread "main" java.lang.ArithmeticException: integer overflow
}
```

Observă rezultatul `1471228928`: e un număr pozitiv, plauzibil. Nimic nu „pare” greșit. Exact asta face din overflow un bug periculos: nu se prăbușește nimic, doar datele sunt greșite. `Math.addExact`, `Math.multiplyExact` și rudele lor aruncă `ArithmeticException` în loc să returneze o valoare falsă. În Capitolul Bonus vei vedea un overflow care a stat ascuns nouă ani în biblioteca standard Java.

> 💡 Știai că? Compilatorul Kotlin îți arată un avertisment („This operation has led to an overflow”) când calculul cu constante depășește tipul, cum e `365 * 24 * 60 * 60 * 1000`. Compilatorul Java nu te avertizează în acest caz.

### 4.6 Conversii: Java lărgește automat, Kotlin cere să fii explicit

Java convertește automat un `int` într-un `long` (conversie de lărgire, „widening”). Kotlin refuză orice conversie implicită între tipuri numerice. Pare incomod, dar elimină o sursă de confuzie:

```java
class Main {
    public static void main(String[] args) {
        int statusCode = 200;
        long asLong = statusCode;            // permis în Java
        double asDouble = statusCode;        // permis în Java
        System.out.println(asLong + " " + asDouble);
        // → 200 200.0
    }
}
```

```kotlin
// ❌ NU compilează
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
    val asLong: Long = statusCode.toLong()      // conversie explicită
    val asDouble = statusCode.toDouble()
    val fromText = "404".toInt()                // din text în număr
    val safeParse = "abc".toIntOrNull()         // null în loc de excepție
    println("$asLong $asDouble $fromText $safeParse")
    // → 200 200.0 404 null
}
```

`toIntOrNull()` e foarte util în testare: când parsezi un câmp dintr-un răspuns sau dintr-un log, nu vrei ca testul să se prăbușească cu `NumberFormatException`. Vrei un `null` pe care să-l tratezi și un mesaj de aserțiune clar.

### 4.7 Numere cu virgulă: de ce `0.1 + 0.2` nu este `0.3`

`double` (și `float`) reprezintă numerele în baza 2, iar majoritatea fracțiilor zecimale nu pot fi reprezentate exact. Am văzut fenomenul în IT Masterclass, la reprezentarea numerelor, și în Python. Pe JVM e identic:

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

Două lecții pentru aserțiuni: compară valorile `double` **cu o toleranță** (JUnit are `assertEquals(expected, actual, delta)`, pe care îl folosim în Sesiunea 5), iar pentru bani folosește **`BigDecimal` construit din text** (`new BigDecimal("0.10")`), nu din `double`. Atenție și la împărțirea între întregi: `10 / 4` dă `2`, nu `2.5`.

### 4.8 Egalitatea: `==`, `equals` și `===`

Aici Java și Kotlin diferă în cel mai neintuitiv mod, iar diferența produce bug-uri reale în teste.

![Fig. 8 — Egalitatea în Java și Kotlin](/images/sessions/java-kotlin-for-testing/jk_s1/fig08_equality.png)

*Fig. 8 — Egalitatea în Java și Kotlin:*
- **Java `==` pe obiecte:** compară **referințele** (același obiect în memorie?), nu conținutul.
- **Java `.equals()`:** compară conținutul. Pentru `String`, `Integer` și celelalte, asta vrei aproape mereu.
- **Kotlin `==`:** compară conținutul (apelează `equals` în spate, sigur la `null`).
- **Kotlin `===`:** compară referințele, echivalentul lui `==` din Java pentru obiecte.
- **Capcana `Integer`:** Java păstrează în cache obiectele `Integer` de la −128 la 127, așa că `==` „pare” să funcționeze pentru valori mici și eșuează pentru 128.

```java
class Main {
    public static void main(String[] args) {
        String expected = "PASSED";
        String actual = new String("PASSED");            // alt obiect, același conținut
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
    val actual = String("PASSED".toCharArray())   // alt obiect, același conținut
    println(expected == actual)                   // → true
    println(expected === actual)                  // → false

    val c: Int? = 128
    val d: Int? = 128
    println(c == d)                               // → true
    println(c === d)                              // → false
}
```

#### 🕵️ Ochiul de Tester: testul care trece doar pentru ID-uri mici

Un test verifică dacă ID-ul comenzii din răspunsul API e același cu cel salvat în pagina de confirmare: `if (orderIdFromApi == orderIdFromUi)`, cu ambele de tip `Integer`. În mediul de test, unde ID-urile sunt 1, 2, 3, testul trece mereu. În staging, unde ID-urile trec de 127, testul pică intermitent, deși valorile afișate în log sunt identice. Cauza e cache-ul de `Integer` din figura 8. Corectura în Java: `orderIdFromApi.equals(orderIdFromUi)` sau, și mai bine, `Objects.equals(a, b)`, care e sigur și la `null`. În Kotlin problema nu apare, pentru că `==` compară valorile.

#### 💡 Analogia QualiAdept: „Două bilete pentru același loc”

Două bilete de concert tipărite separat, cu același rând și același loc, sunt **egale** ca valoare (`equals` / `==` din Kotlin), dar sunt **două foi diferite** (`==` din Java, `===` din Kotlin). Controlorul de la intrare verifică locul de pe bilet, nu dacă ai exact foaia pe care a tipărit-o el. Așa trebuie să compare și aserțiunile tale.

#### 🧪 Exercițiu de reflexie

Caută într-o suită de teste Java la care ai acces (sau într-un proiect open-source de pe GitHub) expresii de forma `getText() == "..."` sau `status == expectedStatus`, cu `String` sau `Integer`. Câte găsești? Pentru fiecare, decide: ar fi trebuit `equals`?

---


---

### ⚡ Mini-Lab Cap. 4: Bani fără Erori de Virgulă (totalBudgetCents)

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

## **Capitolul 5: Null Safety și coșmarul NullPointerException 💥**

**🧠 Perspectivă**

Întreabă orice inginer QA care lucrează în Java care este cea mai frecventă excepție dintr-o suită automată. Răspunsul este aproape mereu `java.lang.NullPointerException` (NPE): un câmp care lipsește din răspunsul JSON, un element de pagină care nu s-a încărcat, o variabilă de mediu nesetată pe runner. Kotlin a fost proiectat în mare parte pentru a scoate această clasă de erori din codul tău. Este probabil cel mai important motiv pentru care echipele de testare trec la Kotlin.

### 5.1 De unde vine `null`

`null` înseamnă „nicio valoare, referința nu arată spre niciun obiect”. Conceptul a fost introdus în 1965 de informaticianul britanic **Tony Hoare**, în limbajul ALGOL W. În 2009, Hoare a numit această decizie „greșeala mea de un miliard de dolari”. Povestea completă e în Capitolul Bonus.

În testare, `null` apare de obicei în trei locuri:
- **Răspunsuri API:** un câmp opțional lipsește sau are valoarea `null` în JSON.
- **Mediu și configurare:** `System.getenv("API_TOKEN")` întoarce `null` dacă variabila nu e setată pe runner.
- **Biblioteci Java:** multe metode întorc `null` ca semnal („nu am găsit”), de exemplu `Map.get(cheie)` sau `getAttribute("data-id")` din Selenium.

### 5.2 ☕ Java: orice obiect poate fi `null`

În Java, orice variabilă de tip obiect poate conține `null`, iar compilatorul nu te avertizează. Dacă apelezi o metodă pe o referință `null`, programul se oprește:

```java
class Main {
    static String getAuthTokenFromApi(boolean apiIsUp) {
        // dacă API-ul pică, primim null
        return apiIsUp ? "Bearer eyJhbGciOi" : null;
    }

    public static void main(String[] args) {
        String token = getAuthTokenFromApi(false);
        System.out.println("Token primit: " + token);      // → Token primit: null
        if (token.startsWith("Bearer")) {                  // 💥 NullPointerException
            System.out.println("Autentificare valida");
        }

        // → Exception in thread "main" java.lang.NullPointerException: Cannot invoke "String.startsWith(String)" because "<local1>" is null
    }
}
```

Mesajul de eroare e unul „ajutător” (helpful NullPointerException, introdus în Java 14 prin JEP 358): îți spune exact ce apel a eșuat. Aici apare `"<local1>"` în loc de numele variabilei pentru că exemplul a fost compilat fără informații de depanare. Într-un proiect Maven, unde clasele sunt compilate cu informații de depanare, vei vedea direct `because "token" is null`.

Soluțiile defensive din Java există, dar trebuie aplicate manual, peste tot:

```java
import java.util.Objects;
import java.util.Optional;

class Main {
    static String getAuthTokenFromApi(boolean apiIsUp) {
        return apiIsUp ? "Bearer eyJhbGciOi" : null;
    }

    public static void main(String[] args) {
        String token = getAuthTokenFromApi(false);

        // 1. Verificare explicită (scurtcircuitul && oprește evaluarea dacă token e null)

        if (token != null && token.startsWith("Bearer")) {
            System.out.println("Autentificare valida");
        } else {
            System.out.println("Token lipsa sau invalid");
            // → Token lipsa sau invalid
        }

        // 2. Valoare de rezervă
        String safe = Objects.requireNonNullElse(token, "ANONYMOUS_GUEST");
        System.out.println(safe);
        // → ANONYMOUS_GUEST

        // 3. Optional: un „recipient” care poate fi gol
        int length = Optional.ofNullable(token).map(String::length).orElse(0);
        System.out.println("Lungime: " + length);                    // → Lungime: 0

        // 4. Comparația „inversată”: constanta în stânga nu poate fi null
        System.out.println("Bearer".equals(token));                  // → false
    }
}
```

### 5.3 🟣 Kotlin: `null` face parte din tip

Kotlin separă strict tipurile care **nu pot fi niciodată** `null` (`String`) de cele care **pot fi** `null` (`String?`). Compilatorul refuză să pună `null` într-un `String`:

```kotlin
// ❌ NU compilează
fun main() {
    var userEmail: String = "tester@qualiadept.eu"
    userEmail = null
}
```

```text
Null cannot be a value of a non-null type 'kotlin.String'.
```

Iar pe un `String?` nu poți apela direct metode, pentru că ar putea fi `null`:

```kotlin
// ❌ NU compilează
fun main() {
    val authToken: String? = System.getProperty("qa.api.token")
    println(authToken.length)
}
```

```text
Only safe (?.) or non-null asserted (!!.) calls are allowed on a nullable receiver of type 'kotlin.String?'.
```

Kotlin îți dă patru unelte pentru a lucra cu valori care pot lipsi:

```kotlin
fun getAuthTokenFromApi(apiIsUp: Boolean): String? = if (apiIsUp) "Bearer eyJhbGciOi" else null

fun main() {
    val token: String? = getAuthTokenFromApi(false)

    // 1. Apelul sigur ?. : execută doar dacă token nu e null, altfel întoarce null
    println(token?.length)                            // → null

    // 2. Operatorul Elvis ?: : valoare de rezervă
    val finalToken = token ?: "ANONYMOUS_GUEST"
    println(finalToken)                               // → ANONYMOUS_GUEST
    println(token?.startsWith("Bearer") == true)      // → false

    // 3. let : rulează un bloc doar dacă valoarea există
    val upToken = getAuthTokenFromApi(true)
    upToken?.let { println("Header: Authorization=$it") }
    // → Header: Authorization=Bearer eyJhbGciOi

    // 4. Smart cast: după verificarea != null, compilatorul îl tratează ca String
    if (upToken != null) {
        println(upToken.length)                       // → 17
    }
}
```

Și există o a cincea unealtă, pe care e bine s-o folosești cât mai rar: **`!!`** („știu eu mai bine, nu e null”). Dacă te înșeli, primești exact NPE-ul de care voiai să scapi:

```kotlin
fun main() {
    val token: String? = java.util.Properties().getProperty("token.care.nu.exista")
    println("Inainte de !!")                          // → Inainte de !!
    println(token!!.length)
    // → Exception in thread "main" java.lang.NullPointerException
}
```

![Fig. 9 — Cum alegi operatorul potrivit pentru o valoare care poate lipsi](/images/sessions/java-kotlin-for-testing/jk_s1/fig09_null_flow.png)

*Fig. 9 — Cum alegi operatorul potrivit pentru o valoare care poate lipsi:*
- **Ai o valoare implicită rezonabilă?** Folosește `?:` (de exemplu `browser ?: "chrome"`).
- **Vrei doar să mergi mai departe pe un lanț de proprietăți?** Folosește `?.` (`response?.data?.user?.email`).
- **Vrei să rulezi un bloc doar dacă valoarea există?** Folosește `?.let { }`.
- **Lipsa valorii e o eroare de test?** Aruncă o excepție cu mesaj clar (`?: error("Tokenul lipseste")`), nu `!!`.
- **`!!`:** doar când ai o garanție externă și ai verificat-o. În codul de test aproape niciodată.

### 5.4 Navigarea sigură prin răspunsuri imbricate

Situația clasică în testarea API: răspunsul are forma `{"data": {"user": {"email": "..."}}}`, dar oricare nivel poate lipsi. Modelăm răspunsul cu clase simple de date (le aprofundăm în Sesiunea 4) și extragem emailul în siguranță:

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

Echivalentul Java folosește `Optional` și `record`-uri (clase de date introduse în Java 16):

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

Ambele variante sunt corecte. Diferența: în Kotlin, siguranța e verificată de compilator la fiecare pas. În Java, ea depinde de disciplina celui care scrie codul. Dacă cineva scrie `response.data().user().email()`, compilatorul nu spune nimic.

### 5.5 Tipurile „platformă”: când Kotlin vorbește cu Java

Kotlin poate apela orice cod Java. Dar codul Java nu spune dacă o metodă poate întoarce `null`. Pentru valorile venite din Java, Kotlin folosește un **tip platformă**, afișat în IDE ca `String!`: „nu știu, decizia e a ta”.

![Fig. 10 — Granița dintre Java și Kotlin: tipurile platformă](/images/sessions/java-kotlin-for-testing/jk_s1/fig10_platform_types.png)

*Fig. 10 — Granița dintre Java și Kotlin: tipurile platformă:*
- **Stânga:** o metodă Java (`System.getenv`, `Properties.getProperty`, `getAttribute` din Selenium, `Map.get`) care poate întoarce `null`.
- **Granița:** în Kotlin, rezultatul are tipul `String!`, iar compilatorul nu te obligă să verifici.
- **Varianta sigură (verde):** îl declari `String?` și folosești `?:` sau `?.`.
- **Varianta riscantă (roșie):** îl declari `String` și primești o excepție chiar pe linia atribuirii, dacă valoarea e `null`.

În exemplele rulabile folosim un obiect `java.util.Properties`, exact clasa Java din care framework-urile de testare își încarcă fișierul `config.properties`. Metoda lui `getProperty(cheie)` întoarce `null` când cheia lipsește, la fel cum `System.getenv` întoarce `null` pentru o variabilă de mediu nesetată.

```kotlin
fun main() {
    val config = java.util.Properties()                // ca după încărcarea config.properties
    val env = config.getProperty("target.env")          // tip platformă: String!
    println(env)                                        // → null
    val safeEnv: String = env ?: "staging"              // decizia sigură
    println(safeEnv)                                    // → staging
    val browser = config.getProperty("browser") ?: "chrome"
    println(browser)                                    // → chrome
}
```

```kotlin
fun main() {
    val config = java.util.Properties()
    println("Citesc configuratia...")                   // → Citesc configuratia...
    // declarat non-null, dar e null
    val forced: String = config.getProperty("target.env")
    println(forced.length)

    // → Exception in thread "main" java.lang.NullPointerException: getProperty(...) must not be null
}
```

Observă unde apare excepția în al doilea exemplu: chiar la atribuire, cu un mesaj care numește metoda Java vinovată (`getProperty(...) must not be null`). E mult mai ușor de depanat decât un NPE apărut zece linii mai jos.

#### 🕵️ Ochiul de Tester: atributul care lipsește în Selenium

În Selenium, `element.getAttribute("data-order-id")` întoarce `null` dacă atributul nu există pe element. Într-un test Kotlin, `val id: String = element.getAttribute("data-order-id")` va arunca o excepție exact pe acea linie când frontend-ul a uitat atributul. Asta e, de fapt, un lucru bun: ai găsit un defect de UI. Varianta matură, însă, transformă lipsa într-o aserțiune lizibilă: `val id = element.getAttribute("data-order-id") ?: error("Elementul comenzii nu are atributul data-order-id")`. Raportul de test va arăta o cauză de business clară, nu un NPE tehnic. Codul real cu Selenium îl scriem în Sesiunea 7.

#### 💡 Analogia QualiAdept: „Cutia cu eticheta «poate fi goală»”

În Java, toate cutiile din depozit arată la fel, iar unele sunt goale. Afli asta doar când bagi mâna și nu găsești nimic. În Kotlin, cutiile care pot fi goale au o etichetă roșie (`?`), iar regulamentul depozitului (compilatorul) nu te lasă să le deschizi fără să verifici întâi. `?:` înseamnă „dacă e goală, ia una de rezervă”, iar `!!` înseamnă „rup eticheta și bag mâna pe propria răspundere”.

#### 🧪 Exercițiu de reflexie

Ia ultimul răspuns JSON pe care l-ai verificat într-un test de API (de exemplu un utilizator din aplicația hapifyMe). Marchează fiecare câmp cu „obligatoriu” sau „poate lipsi”. Dacă l-ai modela în Kotlin, care câmpuri ar avea tip cu `?`? Ce valoare de rezervă (sau ce mesaj de eroare) ai folosi pentru fiecare?

---


---

### ⚡ Mini-Lab Practic: Null Safety & Valoare Implicită de Mediu (`resolveEnv`)

<JavaKotlinCompiler
  challenge-id="jvm-s1-q1"
  title="Mini-Lab: Null Safety cu resolveEnv (Java & Kotlin)"
  description="Returnează env dacă nu este null și nu este gol; altfel returnează &quot;staging&quot;."
  :initial-java="quick1Java"
  :initial-kotlin="quick1Kotlin"
  :java-solution="quick1JavaSolution"
  :kotlin-solution="quick1KotlinSolution"
  hint="În Java: (env != null && !env.isEmpty()) ? env : &quot;staging&quot;. În Kotlin: if (env.isNullOrEmpty()) &quot;staging&quot; else env."
  :test-cases="quick1Tests"
/>

---

## **Capitolul 6: String-uri și rapoarte de testare 📝**

**🧠 Perspectivă**

Un test bun nu doar trece sau pică: **explică**. Mesajele de aserțiune, log-urile și rapoartele sunt textul pe care îl citește colegul tău la 9 dimineața, când pipeline-ul de noapte e roșu. În Python am folosit f-string-uri. Pe JVM ai mai multe variante: concatenarea clasică, `String.format`, blocurile de text din Java modern și template-urile native din Kotlin, care seamănă foarte mult cu f-string-urile.

### 6.1 ☕ Java: concatenare, `String.format` și `formatted()`

```java
class Main {
    public static void main(String[] args) {
        String testCase = "AUTH_LOGIN_01";
        int statusCode = 200;
        long durationMs = 145L;

        // 1. Concatenare cu +
        String log1 = "Testul " + testCase + " a returnat codul " + statusCode + " in " + durationMs + "ms";
        // 2. String.format, cu marcaje: %s text, %d întreg, %.2f zecimal
        String log2 = String.format("Testul %s a returnat codul %d in %dms", testCase, statusCode, durationMs);
        // 3. formatted(), aceeași idee, apelată pe șablon (Java 15+)
        String log3 = "Testul %s -> %d (%dms)".formatted(testCase, statusCode, durationMs);

        System.out.println(log1);
        // → Testul AUTH_LOGIN_01 a returnat codul 200 in 145ms
        System.out.println(log2);
        // → Testul AUTH_LOGIN_01 a returnat codul 200 in 145ms
        System.out.println(log3);   // → Testul AUTH_LOGIN_01 -> 200 (145ms)

        // Capcana concatenării: evaluare de la stânga la dreapta
        System.out.println("Total: " + 1 + 2);      // → Total: 12
        System.out.println("Total: " + (1 + 2));    // → Total: 3
    }
}
```

Pentru payload-uri JSON sau corpuri de request, Java 15 a adus **blocurile de text (text blocks)**, delimitate de trei ghilimele. Nu mai ai nevoie de `\n` și de ghilimele „scăpate” cu `\"`:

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

Indentarea comună a liniilor este eliminată automat, pe baza poziției ghilimelelor de închidere.

### 6.2 🟣 Kotlin: template-uri native `$var` și `${expresie}`

Kotlin pune variabilele direct în text, cu `$`. Pentru expresii, folosești `${...}`:

```kotlin
fun main() {
    val testCase = "AUTH_LOGIN_01"
    val statusCode = 200
    val durationMs = 145L

    val log = "Testul $testCase a returnat codul $statusCode in ${durationMs}ms " +
        "(Status: ${if (statusCode == 200) "PASS" else "FAIL"})"
    println(log)
    // → Testul AUTH_LOGIN_01 a returnat codul 200 in 145ms (Status: PASS)

    println("Total: ${1 + 2}")       // → Total: 3
    println("Pret: \$49.99")         // → Pret: $49.99
}
```

Echivalentul blocurilor de text Java este **string-ul brut (raw string)** cu trei ghilimele, curățat cu `trimIndent()`:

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

Un detaliu important pentru testarea API: în JSON Schema sau în expresii JSONPath apare des semnul `$`. Când `$` e urmat de o literă, Kotlin îl tratează ca început de template. În celelalte cazuri rămâne un caracter obișnuit:

```kotlin
fun main() {
    val jsonPath = "$.data.user.email"       // $ urmat de punct: caracter obișnuit
    println(jsonPath)                         // → $.data.user.email
    val schemaKey = "${'$'}schema"            // $ urmat de literă: trebuie „scăpat”
    println(schemaKey)                        // → $schema
}
```

![Fig. 11 — Același mesaj de raport, construit în patru feluri](/images/sessions/java-kotlin-for-testing/jk_s1/fig11_string_build.png)

*Fig. 11 — Același mesaj de raport, construit în patru feluri:*
- **Concatenare (`+`):** simplă, dar greu de citit când ai multe variabile și ușor de greșit (vezi `"Total: " + 1 + 2`).
- **`String.format` / `formatted()`:** separă șablonul de valori și controlează formatarea numerelor (`%.2f`, `%5d`).
- **Template Kotlin (`$var`, `${expr}`):** cel mai lizibil, valorile stau exact unde apar în text.
- **Blocuri de text / string-uri brute:** pentru texte pe mai multe linii, de exemplu payload-uri JSON și interogări SQL.

### 6.3 Operații uzuale pe text: aceleași idei, alte nume

Curățarea și analiza textului apar în aproape orice test: citești un mesaj din UI, un rând dintr-un log sau un câmp dintr-un răspuns. Să analizăm același rând de log în ambele limbaje:

```java
class Main {
    public static void main(String[] args) {
        String raw = "  Status: PASSED | Durata: 120ms  ";
        // elimină spațiile de la capete
        String clean = raw.strip();
        System.out.println("[" + clean + "]");
        // → [Status: PASSED | Durata: 120ms]

        // split primește o EXPRESIE REGULATĂ
        String[] parts = clean.split("\\|");
        System.out.println(parts.length);                         // → 2
        String status = parts[0].replace("Status:", "").strip();
        System.out.println(status);                               // → PASSED
        System.out.println(status.equalsIgnoreCase("passed"));    // → true
        System.out.println(clean.contains("120ms"));              // → true
        System.out.println(clean.substring(0, 6));                // → Status
        System.out.println(clean.toLowerCase().startsWith("status")); // → true

        int durationMs = Integer.parseInt(parts[1].replace("Durata:", "").replace("ms", "").strip());
        System.out.println(durationMs + 5);                       // → 125
    }
}
```

```kotlin
fun main() {
    val raw = "  Status: PASSED | Durata: 120ms  "
    val clean = raw.trim()
    println("[$clean]")
    // → [Status: PASSED | Durata: 120ms]

    // split primește un TEXT obișnuit
    val parts = clean.split("|")
    println(parts.size)                                       // → 2
    val status = parts[0].removePrefix("Status:").trim()
    println(status)                                           // → PASSED
    println(status.equals("passed", ignoreCase = true))       // → true
    println("120ms" in clean)                                 // → true
    println(clean.substring(0, 6))                            // → Status
    println(clean.lowercase().startsWith("status"))           // → true

    val durationMs = parts[1].substringAfter("Durata:").trim().removeSuffix("ms").toInt()
    println(durationMs + 5)                                   // → 125
}
```

Observă linia cu `split`. În Java, `split` primește o **expresie regulată**, iar `|` înseamnă „sau” în regex. De aceea l-am scris `"\\|"`. Uită de asta și rezultatul e surprinzător:

```java
class Main {
    public static void main(String[] args) {
        System.out.println("PASSED|FAILED".split("|").length);     // → 13
        System.out.println("PASSED|FAILED".split("\\|").length);   // → 2
    }
}
```

`split("|")` taie textul după fiecare caracter, deci obții 13 bucăți în loc de 2. În Kotlin, `split("|")` folosește textul exact, iar pentru regex scrii explicit `split(Regex("..."))`. Regex-urile le-am aprofundat în Sesiunea 1 din Python for Test Automation. Sintaxa lor e aproape identică pe JVM.

### 6.4 Rapoarte pe mai multe rânduri: `StringBuilder` și `buildString`

Când construiești un raport rând cu rând, concatenarea repetată cu `+` creează multe obiecte intermediare. Java are `StringBuilder`, iar Kotlin are `buildString`, care folosește tot un `StringBuilder`, dar cu o sintaxă mai scurtă:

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

`%-10s` înseamnă „text aliniat la stânga, pe 10 caractere”, iar `padEnd(10)` face același lucru în Kotlin. Perechile `"LOGIN" to "PASSED"` și desfacerea lor în `for ((name, status) in results)` le reluăm în Sesiunea 2.

### 6.5 Capcana setărilor regionale (Locale): virgula care strică aserțiunea

`String.format` folosește **setările regionale ale sistemului** (Locale). Pe un laptop configurat în română, separatorul zecimal e virgula. Pe runner-ul de CI, de obicei, e punctul:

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

(`%%` afișează un singur semn `%`.)

#### 🕵️ Ochiul de Tester: testul care trece doar în CI

Un test verifică textul unui raport generat: `assertEquals("Rata de succes: 87.50%", report)`. În pipeline trece, dar pe laptopul unei colege pică cu `87,50%`. Nu e un bug al aplicației, ci al testului: textul așteptat depinde de setările regionale ale mașinii. Corectura e să fixezi Locale explicit, cu `Locale.ROOT` pentru formatele tehnice sau cu locale-ul pe care îl cere cerința („pentru utilizatorii din România afișăm virgula”). În același stil apar și problemele de codare: consola CI care afișează `?` în loc de `ș` folosește o codare veche (ASCII), nu UTF-8. Din Java 18, codarea implicită a fișierelor e UTF-8 (JEP 400), dar consola poate rămâne configurată altfel. De aceea mesajele din exemplele noastre nu au diacritice.

#### 💡 Analogia QualiAdept: „Formularul cu spații goale”

`String.format` e un formular tipărit: „Testul ___ a returnat codul ___”. Completezi spațiile goale, în ordine, iar formularul rămâne la fel pentru toate testele. Template-ul Kotlin e o scrisoare în care scrii direct numele în frază: „Testul $testCase a returnat…”. Ambele produc același text. Formularul e mai bun când același șablon e folosit în multe locuri, iar scrisoarea e mai ușor de citit pentru un mesaj scris o singură dată.

#### 🧪 Exercițiu de reflexie

Gândește-te la ultimul mesaj de eroare dintr-un test automat pe care nu l-ai înțeles din prima. Rescrie-l, în ambele limbaje, ca să conțină: ce s-a verificat, ce valoare era așteptată, ce valoare a sosit și pe ce mediu. Cât de lung devine? Care variantă ți se pare mai ușor de întreținut?

---


---

### ⚡ Mini-Lab Cap. 6: Construcție URL fără Slash Dublu (buildEndpointUrl)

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

## **Capitolul 7: Structuri de control: decizii în testare 🔀**

**🧠 Perspectivă**

Logica unui test e plină de decizii: ce facem dacă statusul e 2xx, dar și dacă e 4xx? Ce prioritate primește un bug „Blocker”? În QA Manual, Sesiunea 5, am învățat partiționarea în clase de echivalență și analiza valorilor limită. Structurile de control sunt locul unde aceste clase devin cod, iar limitele lor sunt exact locurile unde se ascund bug-urile.

### 7.1 Clasificarea codurilor HTTP

Codurile de stare HTTP se împart în cinci clase, pe care le-am văzut în QA Manual, Sesiunea 8:

![Fig. 12 — Clasele de coduri HTTP și intervalele lor](/images/sessions/java-kotlin-for-testing/jk_s1/fig12_http_classes.png)

*Fig. 12 — Clasele de coduri HTTP și intervalele lor:*
- **1xx (100–199):** informaționale, rar întâlnite în teste.
- **2xx (200–299):** succes, de exemplu 200 OK, 201 Created, 204 No Content.
- **3xx (300–399):** redirecționări, de exemplu 301, 302, 304.
- **4xx (400–499):** eroare a clientului, de exemplu 400, 401, 403, 404, 422.
- **5xx (500–599):** eroare a serverului, de exemplu 500, 502, 503.
- **Limitele (199/200, 299/300…):** locurile în care merită să scrii câte un test, ca la analiza valorilor limită.

**☕ În Java**, varianta clasică folosește `if` / `else if`:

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
        String verdict = status == 200 ? "PASSED" : "FAILED";   // operatorul ternar
        System.out.println(verdict);         // → PASSED
    }
}
```

**🟣 În Kotlin**, `if` e o **expresie**: întoarce o valoare, deci nu există operatorul ternar `? :` (nu e nevoie de el). În locul lui `switch` ai **`when`**, care acceptă intervale:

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
    val verdict = if (status == 200) "PASSED" else "FAILED"   // if ca expresie
    println(verdict)         // → PASSED
}
```

> 💡 Știai că? În varianta de pe LMS a acestui exemplu, ramura Java pentru erori de server era `status >= 500`, iar cea Kotlin `in 500..599`. Pentru 999, Java răspundea `SERVER_ERROR`, iar Kotlin `UNKNOWN`. Două implementări „echivalente” care dau rezultate diferite la limită sunt exact genul de diferență pe care un tester o prinde scriind un caz de test pentru valoarea 600. Aici am aliniat ambele variante la intervalul 500–599.

### 7.2 `switch`: de la capcana clasică la expresiile din Java 14+

`switch`-ul clasic din Java are o capcană celebră: dacă uiți `break`, execuția „cade” în ramura următoare (fall-through):

```java
class Main {
    static String priorityOld(String severity) {
        String p;
        switch (severity) {
            case "BLOCKER":
                p = "P1";                 // lipsește break: execuția continuă mai jos!
            case "CRITICAL":
                p = "P2";
                break;
            default:
                p = "P3";
        }
        return p;
    }

    static String priorityNew(String severity) {
        return switch (severity) {        // switch ca expresie, fără fall-through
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

Un bug „Blocker” a primit prioritatea P2: exact tipul de defect logic care trece de review dacă nu are un test. Forma cu săgeată (`->`), standard din Java 14, nu are fall-through și poate fi folosită ca expresie. Folosește-o mereu în codul nou.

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

### 7.3 Decizii după tip: pattern matching în Java 21 și `when` cu `is`

Uneori nu știi dinainte ce tip de valoare primești, de exemplu când citești un câmp dintr-un JSON parsat generic: poate fi număr, text sau `null`. **Java 21** a făcut standard **pattern matching pentru `switch`** (JEP 441), inclusiv condiții suplimentare cu `when` și ramura `case null`:

```java
class Main {
    static String describe(Object value) {
        return switch (value) {
            case null -> "lipseste (null)";
            case Integer code when code >= 500 -> "eroare de server: " + code;
            case Integer code -> "cod HTTP: " + code;
            case String text when text.isBlank() -> "text gol";
            case String text -> "text: " + text;
            default -> "tip necunoscut: " + value.getClass().getSimpleName();
        };
    }

    public static void main(String[] args) {
        System.out.println(describe(null));    // → lipseste (null)
        System.out.println(describe(503));     // → eroare de server: 503
        System.out.println(describe(200));     // → cod HTTP: 200
        System.out.println(describe("   "));   // → text gol
        System.out.println(describe("OK"));    // → text: OK
        System.out.println(describe(3.14));    // → tip necunoscut: Double
    }
}
```

```kotlin
fun describe(value: Any?): String = when (value) {
    null -> "lipseste (null)"
    is Int -> if (value >= 500) "eroare de server: $value" else "cod HTTP: $value"
    is String -> if (value.isBlank()) "text gol" else "text: $value"
    else -> "tip necunoscut: ${value::class.simpleName}"
}

fun main() {
    println(describe(null))    // → lipseste (null)
    println(describe(503))     // → eroare de server: 503
    println(describe(200))     // → cod HTTP: 200
    println(describe("   "))   // → text gol
    println(describe("OK"))    // → text: OK
    println(describe(3.14))    // → tip necunoscut: Double
}
```

După `is Int`, Kotlin știe deja că `value` e un `Int` (smart cast), deci poți compara direct `value >= 500`, fără conversie. Java face același lucru prin variabila de pattern (`Integer code`).

### 7.4 `when` fără argument: reguli de verdict

Când condițiile nu privesc o singură valoare, `when` fără argument devine o listă de reguli, evaluate de sus în jos:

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

**Ordinea regulilor contează.** Un răspuns 503 care a venit și lent trebuie raportat ca `FAILED`, nu ca `SLOW`, deci regula pentru status stă prima.

#### ⚔️ Compară Java vs. Kotlin

| Construcție | ☕ Java 21 | 🟣 Kotlin 2.0 | Recomandare pentru teste |
|---|---|---|---|
| Decizie simplă | `if` (instrucțiune) + ternar `? :` | `if` ca expresie | Kotlin: `val x = if (...) a else b` |
| Valori fixe | `switch` cu `->` | `when (x) { "A" -> ... }` | Echivalente; evită `switch` clasic cu `break` |
| Intervale | `x >= 200 && x < 300` | `x in 200..299` | Kotlin e mai lizibil la valori limită |
| După tip | `case Integer i when ...` (Java 21) | `is Int ->` + smart cast | Ambele bune; Java 21 a recuperat diferența |
| Reguli în cascadă | `if` succesive cu `return` | `when { cond -> ... }` | Kotlin, pentru verdicte și clasificări |

#### 🕵️ Ochiul de Tester: verifică limitele, nu doar mijlocul

Pentru clasificatorul de status, nu e suficient să testezi 200, 404 și 500. Testează **valorile limită**: 199, 200, 299, 300, 399, 400, 499, 500, 599 și 600. Fiecare scriere de forma `status < 300` vs. `status <= 300` sau `in 200..299` vs. `in 200..300` produce un bug exact pe una dintre aceste valori. E aceeași analiză a valorilor limită din QA Manual, aplicată pe cod. În Sesiunea 5 transformăm lista de mai sus într-un test parametrizat JUnit 5 (`@ParameterizedTest` cu `@CsvSource`).

#### 💡 Analogia QualiAdept: „Triajul de la Urgențe”

Asistenta de la triaj nu citește tot dosarul pacientului: aplică reguli, în ordine. „Nu respiră? Roșu. Sângerează abundent? Roșu. Febră mare? Galben. Altfel, verde.” Ordinea regulilor e vitală: un pacient cu febră care nu respiră nu are voie să ajungă la galben. `when` fără argument e exact o listă de triaj, iar testerul verifică ordinea regulilor.

#### 🧪 Exercițiu de reflexie

Scrie lista de cazuri de test pentru funcția `verdict(status, durationMs, slaMs)`: cel puțin opt combinații, inclusiv cazurile în care `durationMs` e exact egal cu `slaMs`. Ce rezultat te aștepți pentru `verdict(200, 500, 500)`? E acesta comportamentul pe care l-ar dori Product Owner-ul?

---


---

### ⚡ Mini-Lab Practic: Clasificare Severitate HTTP (`classifySeverity`)

<JavaKotlinCompiler
  challenge-id="jvm-s1-q2"
  title="Mini-Lab: Clasificare Severitate după Cod HTTP"
  description="Returnează &quot;CRITICAL&quot; pentru 500..599, &quot;WARNING&quot; pentru 400..499, &quot;OK&quot; pentru 200..299 și &quot;UNKNOWN&quot; pentru restul."
  :initial-java="quick2Java"
  :initial-kotlin="quick2Kotlin"
  :java-solution="quick2JavaSolution"
  :kotlin-solution="quick2KotlinSolution"
  hint="Folosește if/else if în Java sau when(code) în Kotlin."
  :test-cases="quick2Tests"
/>

---

## **Capitolul 8: Bucle, intervale și date de test 🔁**

**🧠 Perspectivă**

Testarea condusă de date (data-driven testing), reîncercările (retry), parcurgerea paginilor dintr-un API cu paginare, verificarea periodică (polling) a unei comenzi până devine „COMPLETED”: toate sunt bucle. În Python ai folosit `for ... in range(...)`. Pe JVM vei recunoaște imediat ideile, plus o unealtă pe care Kotlin o face foarte elegantă: **intervalele (ranges)**.

### 8.1 Parcurgerea datelor de test

```java
import java.util.List;

class Main {
    public static void main(String[] args) {
        List<String> endpoints = List.of("/api/users", "/api/orders", "/api/products");

        for (String endpoint : endpoints) {                  // for-each
            System.out.println("Verificare SLA pentru: " + endpoint);
        }
        // → Verificare SLA pentru: /api/users
        // → Verificare SLA pentru: /api/orders
        // → Verificare SLA pentru: /api/products

        for (int attempt = 1; attempt <= 3; attempt++) {     // for cu contor
            System.out.println("Incercarea #" + attempt);
        }
        // → Incercarea #1
        // → Incercarea #2
        // → Incercarea #3
    }
}
```

```kotlin
fun main() {
    val endpoints = listOf("/api/users", "/api/orders", "/api/products")

    for (endpoint in endpoints) println("Verificare SLA pentru: $endpoint")
    // → Verificare SLA pentru: /api/users
    // → Verificare SLA pentru: /api/orders
    // → Verificare SLA pentru: /api/products

    for (attempt in 1..3) println("Incercarea #$attempt")
    // → Incercarea #1
    // → Incercarea #2
    // → Incercarea #3

    for ((index, endpoint) in endpoints.withIndex()) println("$index -> $endpoint")
    // → 0 -> /api/users
    // → 1 -> /api/orders
    // → 2 -> /api/products

    repeat(2) { println("Warm-up #${it + 1}") }
    // → Warm-up #1
    // → Warm-up #2
}
```

### 8.2 Intervalele din Kotlin și echivalentele Java

![Fig. 13 — Intervalele Kotlin pe axa numerelor](/images/sessions/java-kotlin-for-testing/jk_s1/fig13_ranges.png)

*Fig. 13 — Intervalele Kotlin pe axa numerelor:*
- **`1..5`:** închis, include ambele capete: 1, 2, 3, 4, 5.
- **`1 until 5` / `1..<5`:** deschis la dreapta, fără 5. Este forma potrivită pentru indici (`0 until list.size`).
- **`10 downTo 1 step 3`:** descrescător, din 3 în 3: 10, 7, 4, 1.
- **`0..10 step 5`:** 0, 5, 10.
- **`x in a..b`:** testul de apartenență, folosit în `when` și în condiții.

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

Java nu are intervale ca tip de limbaj. Ai `IntStream.range` (deschis) și `IntStream.rangeClosed` (închis), din Stream API, pe care îl detaliem în Sesiunea 2, plus bucla `for` clasică.

### 8.3 Polling: „verifică până când…”, cu limită

Un scenariu des întâlnit: plasezi o comandă prin API, iar procesarea ei e asincronă. Testul trebuie să verifice statusul periodic, până devine `COMPLETED`, dar **niciodată la infinit**. Bucla `do ... while` verifică o dată, apoi decide dacă repetă. Aici simulăm răspunsurile succesive ale serverului cu o listă:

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
        } while (!status.equals("COMPLETED") && poll < 10);    // limita de siguranță
        System.out.println("Comanda finalizata dupa " + poll + " verificari");
        // → Poll 1: PENDING
        // → Poll 2: PENDING
        // → Poll 3: PROCESSING
        // → Poll 4: COMPLETED
        // → Comanda finalizata dupa 4 verificari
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
    println("Comanda finalizata dupa $poll verificari")
    // → Poll 1: PENDING
    // → Poll 2: PENDING
    // → Poll 3: PROCESSING
    // → Poll 4: COMPLETED
    // → Comanda finalizata dupa 4 verificari
}
```

Într-un test real, între verificări ai o pauză (`Thread.sleep(500)` sau, mai bine, o bibliotecă de așteptare ca Awaitility), iar limita e de timp, nu doar de număr de încercări. Principiul rămâne: **o buclă de așteptare fără limită e un test care poate bloca pipeline-ul ore întregi**.

### 8.4 `break` și `continue`, inclusiv din bucle imbricate

Căutăm un utilizator într-un rezultat paginat (o listă de pagini, fiecare cu o listă de nume) și ne oprim la prima apariție. Pentru a ieși din ambele bucle deodată, folosim o **etichetă**:

```java
class Main {
    public static void main(String[] args) {
        String[][] pages = {{"Ana", "Ion"}, {"Maria", "TARGET", "Dan"}, {"Vlad"}};
        outer:
        for (int p = 0; p < pages.length; p++) {
            for (String name : pages[p]) {
                if (name.isBlank()) continue;          // sare peste intrările goale
                if (name.equals("TARGET")) {
                    System.out.println("Gasit pe pagina " + (p + 1));
                    // → Gasit pe pagina 2
                    break outer;                       // iese din ambele bucle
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
                println("Gasit pe pagina ${p + 1}")    // → Gasit pe pagina 2
                break@outer
            }
        }
    }
}
```

### 8.5 Bug-ul „cu unu pe lângă” (off-by-one)

Cea mai frecventă greșeală în bucle: un capăt de interval inclus sau exclus greșit. Un test care parcurge toate paginile unui raport, dar se oprește cu o pagină prea devreme:

```kotlin
fun main() {
    val totalPages = 3
    val visitedBug = (1 until totalPages).toList()   // uită ultima pagină
    val visitedOk = (1..totalPages).toList()
    println("Cu bug: $visitedBug")                   // → Cu bug: [1, 2]
    println("Corect: $visitedOk")                    // → Corect: [1, 2, 3]
}
```

```java
import java.util.ArrayList;
import java.util.List;

class Main {
    public static void main(String[] args) {
        int totalPages = 3;
        List<Integer> visitedBug = new ArrayList<>();
        // < în loc de <=
        for (int page = 1; page < totalPages; page++) visitedBug.add(page);
        List<Integer> visitedOk = new ArrayList<>();
        for (int page = 1; page <= totalPages; page++) visitedOk.add(page);
        System.out.println("Cu bug: " + visitedBug);   // → Cu bug: [1, 2]
        System.out.println("Corect: " + visitedOk);    // → Corect: [1, 2, 3]
    }
}
```

#### 🕵️ Ochiul de Tester: paginarea care „pierde” ultima pagină

Testezi un endpoint de export, `/api/employees?page=N`, care întoarce câte 20 de angajați pe pagină. Există 47 de angajați, deci 3 pagini. Testul tău de regresie verifică doar că fiecare pagină are 20 de elemente și trece, pentru că parcurge `1 until 3`, adică paginile 1 și 2. Bug-ul real din aplicație, ultima pagină goală în loc de 7 angajați, nu e prins niciodată. Regula: un test de paginare verifică explicit **ultima pagină** și **numărul total** de elemente (aici, 47). Formula pentru numărul de pagini e și ea un loc clasic de off-by-one: `(total + pageSize - 1) / pageSize`.

#### 💡 Analogia QualiAdept: „Gardul cu stâlpi”

Un gard de 10 metri, cu un stâlp la fiecare metru, are 11 stâlpi, nu 10. Problema „stâlpilor de gard” (fencepost error) e mai veche decât calculatoarele, iar intervalele `..` și `until` sunt felul în care Kotlin te obligă să spui clar: număr și ultimul stâlp sau nu?

#### 🧪 Exercițiu de reflexie

Scrie, în ambele limbaje, o buclă care afișează numerele paginilor pentru `total = 47` și `pageSize = 20`, calculând numărul de pagini cu formula de mai sus. Verifică apoi cazurile limită: `total = 0`, `total = 20`, `total = 21`. Câte pagini te aștepți în fiecare caz?

---


---

### ⚡ Mini-Lab Cap. 8: Suma Duratelor în SLA (sumPassingDurations)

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

## **Capitolul 9: Laborator practic: provocări în Java și Kotlin 💻**

**🧠 Perspectivă**

Ai văzut toate piesele: tipuri, `null`, string-uri, decizii și bucle. Acum le pui cap la cap în cinci provocări inspirate din munca de zi cu zi a unui tester de automatizare. Toate cinci sunt și pe LMS, cu aceleași ID-uri (`jvm-s1-c1` … `jvm-s1-c5`), același cod și aceleași teste: primele două existau deja, celelalte trei sunt noi. A șasea (9.6) e un exercițiu suplimentar, pentru lucru offline în IntelliJ IDEA sau Maven. Fiecare are un cod de pornire în **ambele limbaje**, cu teste de verificare incluse. Soluțiile de referință sunt în Anexă, la finalul sesiunii.

**Cum lucrezi:**
1. Copiază codul de pornire (din document, din pagina HTML „Copiază codul” sau din arhiva cu codul sursă) în compilatorul din browser de pe LMS, în IntelliJ IDEA sau în orice compilator online pentru Java 21 sau Kotlin 2.0.
2. Rulează-l așa cum e: vei vedea linii `FAIL`. Asta e normal, testele te așteaptă pe tine.
3. Completează funcția marcată cu `TODO` până când toate liniile devin `PASS`.
4. Rezolvă provocarea în ambele limbaje și compară: ce a fost mai scurt? Ce a fost mai clar?

Funcția `check(...)` de la finalul fiecărui program e un mini-framework de testare: compară valoarea primită cu cea așteptată și afișează `PASS` sau `FAIL`. În Sesiunea 5 o înlocuim cu JUnit 5 și Kotest, dar ideea rămâne aceeași.

### Provocarea 1: Validarea Codurilor HTTP de Răspuns (Java & Kotlin)

<JavaKotlinCompiler
  challenge-id="jvm-s1-c1"
  title="Provocarea 1: Validarea Codurilor HTTP de Răspuns"
  description="Implementează metoda/funcția isSuccess(statusCode) care returnează true dacă codul HTTP este în intervalul 200..299 (inclusiv) și false altfel. Poți rezolva în Java sau în Kotlin și să apeși 'Verifică Soluția'!"
  :initial-java="challenge1Java"
  :initial-kotlin="challenge1Kotlin"
  :java-solution="challenge1JavaSolution"
  :kotlin-solution="challenge1KotlinSolution"
  hint="În Java folosește 'statusCode >= 200 && statusCode <= 299'. În Kotlin poți scrie direct expresia curată: 'statusCode in 200..299'!"
  :test-cases="challenge1Tests"
/>

---

### Provocarea 2: Formatarea Raportului de Execuție & Null Safety

<JavaKotlinCompiler
  challenge-id="jvm-s1-c2"
  title="Provocarea 2: Formatarea Raportului de Execuție & Null Safety"
  description="Construiește funcția formatTestLog(testName, status, durationMs) care generează un șir de log în formatul '[TEST: name] Status: status, Durata: ms'. Dacă testName este null, înlocuiește-l sigur cu 'UNKNOWN'!"
  :initial-java="challenge2Java"
  :initial-kotlin="challenge2Kotlin"
  :java-solution="challenge2JavaSolution"
  :kotlin-solution="challenge2KotlinSolution"
  hint="În Java verifică '(testName != null) ? testName : \'UNKNOWN\''. În Kotlin folosește operatorul Elvis: 'val safeName = testName ?: \'UNKNOWN\'' împreună cu string templates!"
  :test-cases="challenge2Tests"
/>

---

### Provocarea 3: Clasificarea Codurilor HTTP pe Familii

**Scenariu:** Raportul de execuție al suitei de API afișează pentru fiecare cerere un cod HTTP brut. Echipa vrea să grupeze eșecurile pe familii, ca să vadă imediat dacă problema e la client (4xx) sau la server (5xx).

**Dificultate:** ușor · **Concepte:** if / else if · range-uri Kotlin (in a..b) · comparații de întregi  
**Material:** Sesiunea 1 – Structuri de control: if, when, switch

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

### Provocarea 4: Câte Teste Depășesc SLA-ul?

**Scenariu:** Pipeline-ul de regresie a început să dureze tot mai mult. Înainte să optimizezi ceva, vrei o cifră clară: câte teste trec de pragul de 2 secunde stabilit de echipă?

**Dificultate:** ușor · **Concepte:** bucla for-each · variabile mutabile (var) · comparații  
**Material:** Sesiunea 1 – Bucle și iterații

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

### Provocarea 5: Eticheta Utilizatorului din Răspunsul API (Null Safety)

**Scenariu:** Endpoint-ul /users din mediul de test returnează uneori câmpuri lipsă (null) pentru conturile create de scripturi vechi. Raportul de test trebuie să afișeze totuși o etichetă lizibilă, fără să pice cu NullPointerException.

**Dificultate:** mediu · **Concepte:** Null Safety · operatorul Elvis ?: · operatorul ternar · String templates  
**Material:** Sesiunea 1 – Null Safety &amp; coșmarul NPE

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

### 9.6 Provocare suplimentară (offline): programul de reîncercări cu plafon

**Scenariul:** un test de UI face click pe un buton care, uneori, nu e încă activ. Framework-ul reîncearcă acțiunea cu **pauze care se dublează** (backoff exponențial): 500 ms, 1000 ms, 2000 ms… Ca să nu aștepte la nesfârșit, fiecare pauză are un **plafon** (maxMs).

**Cerința:** implementează `retrySchedule(attempts, baseMs, maxMs)`, care întoarce lista pauzelor:
- pauza numărul `i` (numărând de la 0) este `baseMs × 2^i`, dar niciodată mai mare decât `maxMs`;
- dacă `attempts` este 0 sau negativ, întoarce o listă goală;
- funcția trebuie să funcționeze corect și pentru 40 de încercări: atenție la overflow (Capitolul 4.5)!

```java
// Provocarea 6 – cod de pornire (Java)
import java.util.ArrayList;
import java.util.List;

class Main {
    // ---- Solutia ta ----
    static List<Integer> retrySchedule(int attempts, int baseMs, int maxMs) {
        List<Integer> delays = new ArrayList<>();
        // TODO: adauga cate o pauza pentru fiecare incercare: min(baseMs * 2^i, maxMs)
        return delays;
    }

    // ---- Teste de verificare (nu le modifica) ----
    static int passed = 0, total = 0;
    static void check(String name, Object actual, Object expected) {
        total++;
        boolean ok = java.util.Objects.equals(actual, expected);
        if (ok) passed++;
        String details = ok ? "" : " | asteptat: " + expected + ", primit: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("3 incercari", retrySchedule(3, 500, 10000), List.of(500, 1000, 2000));
        check("plafon atins",
              retrySchedule(5, 1000, 5000),
              List.of(1000, 2000, 4000, 5000, 5000));
        check("zero incercari", retrySchedule(0, 1000, 5000), List.of());
        check("baza peste plafon", retrySchedule(1, 250, 100), List.of(100));
        List<Integer> many = retrySchedule(40, 1000, 30000);
        check("40 de incercari: dimensiune", many.size(), 40);
        check("40 de incercari: ultima pauza",
              many.isEmpty() ? null : many.get(39),
              30000);
        check("40 de incercari: fara valori negative",
              many.stream().allMatch(d -> d > 0),
              true);
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
    }
}
```

```kotlin
// Provocarea 6 – cod de pornire (Kotlin)
// ---- Solutia ta ----
fun retrySchedule(attempts: Int, baseMs: Int, maxMs: Int): List<Int> {
    val delays = mutableListOf<Int>()
    // TODO: adauga cate o pauza pentru fiecare incercare: min(baseMs * 2^i, maxMs)
    return delays
}

// ---- Teste de verificare (nu le modifica) ----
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
    check("3 incercari", retrySchedule(3, 500, 10000), listOf(500, 1000, 2000))
    check("plafon atins",
          retrySchedule(5, 1000, 5000),
          listOf(1000, 2000, 4000, 5000, 5000))
    check("zero incercari", retrySchedule(0, 1000, 5000), emptyList<Int>())
    check("baza peste plafon", retrySchedule(1, 250, 100), listOf(100))
    val many = retrySchedule(40, 1000, 30000)
    check("40 de incercari: dimensiune", many.size, 40)
    check("40 de incercari: ultima pauza", many.lastOrNull(), 30000)
    check("40 de incercari: fara valori negative", many.all { it > 0 }, true)
    println("Rezultat: $passed/$total teste trecute")
}
```

**Indiciu:** ține pauza curentă într-o variabilă de tip `long` (`Long` în Kotlin) și plafonează-o la fiecare pas, înainte să o dublezi din nou. Așa nu ajungi niciodată la un număr care depășește tipul.

#### 🕵️ Ochiul de Tester: de ce provocarea 4 are un test cu 40 de încercări

O implementare naivă (`int delay = baseMs; delay *= 2;`) trece primele patru teste și pică la 40 de încercări. După aproximativ 21 de dublări, `1000 × 2^21` depășește `Integer.MAX_VALUE`, pauza devine negativă, iar `Math.min(negativ, maxMs)` întoarce valoarea negativă. Un `Thread.sleep(-1)` aruncă `IllegalArgumentException`, iar testul care ar fi trebuit să fie „rezilient” pică exact când e nevoie de el: la un mediu foarte lent. Cazul de test cu 40 de încercări e o valoare limită a domeniului de intrare, aleasă deliberat pentru a forța overflow-ul. Așa gândește un tester.

---

## **Capitolul 10: Recapitulare, cheat sheet și misiunea practică 🎯**

**🧠 Perspectivă**

Ai parcurs fundamentele ambelor limbaje: cum ajunge codul pe JVM, cum declari valori sigure, cum trăiești cu `null`, cum construiești mesaje clare și cum controlezi fluxul unui test. Restul cursului construiește peste aceste piese: colecții în Sesiunea 2, funcții și excepții în Sesiunea 3, clase în Sesiunea 4, apoi framework-urile de testare.

### 10.1 Cheat sheet: Java 21 vs. Kotlin 2.0

| Concept | ☕ Java 21 LTS | 🟣 Kotlin 2.0 | Avantaj în testare |
|---|---|---|---|
| Punct de intrare | `public static void main(String[] args)` în clasă | `fun main()` de nivel superior | Kotlin: utilitare de test fără clase „goale” |
| Variabilă imutabilă | `final int count = 5;` | `val count = 5` | `val` e implicit, încurajează date de test stabile |
| Variabilă mutabilă | `int count = 5;` / `var count = 5;` | `var count = 5` | Echivalente |
| Constantă | `static final int MAX = 3;` | `const val MAX = 3` | Echivalente |
| Null safety | Convenții, `Optional`, `Objects.requireNonNullElse` | `String` vs. `String?`, `?.`, `?:`, `let` | Kotlin prinde NPE-urile la compilare |
| Egalitate de valoare | `a.equals(b)` / `Objects.equals(a, b)` | `a == b` | Kotlin elimină capcana `==` din Java |
| Egalitate de referință | `a == b` (pe obiecte) | `a === b` | Rar necesar în teste |
| Conversii numerice | Lărgire automată (`int` → `long`) | Doar explicit (`toLong()`) | Kotlin: fără conversii surpriză |
| Text formatat | `String.format`, `formatted()`, text blocks | `"Test $id: ${status}"`, `"""...""".trimIndent()` | Template-urile Kotlin sunt cele mai lizibile |
| `split` | Primește regex (`split("\\.")`) | Primește text (`split(".")`) | Kotlin evită o capcană clasică |
| Decizii | `if`/`else`, ternar, `switch` cu `->` | `if` ca expresie, `when` | `when` acceptă intervale și tipuri |
| Pattern matching | `case Integer i when i > 500 ->` (Java 21) | `is Int ->` + smart cast | Paritate în versiunile moderne |
| Bucle | `for (int i = 0; i <= 10; i++)`, for-each | `for (i in 0..10)`, `repeat(n)` | Intervalele fac limitele explicite |
| Intervale | `IntStream.range` / `rangeClosed` | `1..5`, `1 until 5`, `downTo`, `step` | Kotlin, pentru retry și paginare |

![Fig. 14 — Când alegi Java și când alegi Kotlin pentru un proiect de testare](/images/sessions/java-kotlin-for-testing/jk_s1/fig14_choose.png)

*Fig. 14 — Când alegi Java și când alegi Kotlin pentru un proiect de testare:*
- **Alege Java** când echipa de dezvoltare scrie în Java, suita existentă e în Java sau colegii QA abia încep cu programarea și vor cât mai multe resurse de învățare.
- **Alege Kotlin** când aplicația e Android sau Kotlin, pornești o suită nouă de la zero sau vrei teste concise, cu null safety și DSL-uri lizibile (Kotest, RestAssured Kotlin).
- **Combinația** e perfect validă: modul Java pentru codul existent, modul Kotlin pentru testele noi, în același proiect Maven. Exact așa e construit proiectul acestui curs.

### 10.2 Misiunea practică: laboratorul tău JVM

1. **Instalează un JDK 21** (de exemplu Eclipse Temurin 21 de pe adoptium.net) și verifică într-un terminal: `java -version` și `javac -version` trebuie să afișeze 21.
2. **Instalează IntelliJ IDEA Community Edition**, care suportă nativ ambele limbaje.
3. **Deschide proiectul din arhiva acestei sesiuni** (`QA_JK_Sesiunea_1_Cod_Sursa.zip`): un proiect Maven cu două module, `java-tests` și `kotlin-tests`. Rulează `mvn test` din folderul principal. Testele JUnit 5 incluse verifică soluțiile de referință ale celor șase provocări, în ambele limbaje.
4. **Rezolvă singur provocările** în fișierele din `provocari/`, apoi compară cu soluțiile.
5. **Provocare suplimentară:** scrie, în ambele limbaje, o funcție `maskToken(token)` care afișează doar primele 4 caractere ale unui token, urmate de `****` (pentru log-uri sigure). Pentru `null` întoarce `<lipsa>`, iar pentru tokenuri de cel mult 4 caractere întoarce doar `****`.
6. **Notează în jurnalul tău de curs** trei diferențe dintre Java și Kotlin care te-au surprins și câte o situație de testare în care fiecare contează.

> 💡 Știai că? Mascota oficială a limbajului Java se numește **Duke** și a fost desenată în 1992 de Joe Palrang, la Sun Microsystems. În 2006, odată cu deschiderea codului sursă Java, Duke a primit și el o licență liberă (BSD).

![Foto 5 — Duke, mascota limbajului Java](/images/sessions/java-kotlin-for-testing/photos/jk_s1_duke.jpg)

*Foto 5 — Duke, mascota limbajului Java, într-o versiune 3D. Sursa: Joe Palrang, Wikimedia Commons, licență BSD*

### 10.3 Ce urmează

În **Sesiunea 2** intrăm în structurile de date: liste, seturi și dicționare (`List`, `Set`, `Map`). Vom compara Java Stream API (`filter`, `map`, `collect`) cu funcțiile pe colecții din Kotlin (`filter`, `map`, `associateBy`, `groupBy`) și vom transforma rezultatele brute ale unei suite de teste în rapoarte utile: testele picate, căutarea rapidă după tag-uri și organizarea header-elor HTTP.

---

## **Capitolul Bonus: Trei povești despre numere, text și null 📜**

**🧠 Perspectivă**

Ce ai învățat în această sesiune pare elementar: un `int` are 32 de biți, un text se transformă în număr, o referință poate fi `null`. Tocmai de aceea poveștile de mai jos sunt instructive. Toate trei s-au întâmplat în cel mai folosit cod de pe planetă, scris de oameni foarte buni, și toate trei se reduc la una dintre ideile din acest capitol.

### B.1 Căutarea binară care a mers greșit nouă ani (2006)

În iunie 2006, **Joshua Bloch**, unul dintre principalii autori ai bibliotecii de colecții Java (`java.util`), a publicat pe blogul de cercetare Google un articol cu un titlu provocator: „aproape toate căutările binare și sortările prin interclasare sunt greșite”. Bug-ul era chiar în codul scris de el pentru `java.util.Arrays.binarySearch`, unde stătuse ascuns în jur de nouă ani. Rădăcina lui era și mai veche: aceeași linie apărea în căutarea binară „demonstrată corectă” din cartea clasică *Programming Pearls* a lui Jon Bentley, din anii '80.

![Foto 6 — Joshua Bloch, autorul colecțiilor Java](/images/sessions/java-kotlin-for-testing/photos/jk_s1_bloch.jpg)

*Foto 6 — Joshua Bloch, unul dintre autorii bibliotecii de colecții Java. Sursa: Bob Lee, Wikimedia Commons, licență CC BY 2.0*

Linia vinovată calcula mijlocul intervalului de căutare: `int mid = (low + high) / 2;`. Pentru un tablou cu peste aproximativ un miliard de elemente, suma `low + high` depășește `Integer.MAX_VALUE`, devine negativă, iar căutarea aruncă `ArrayIndexOutOfBoundsException`. Pe vremea când a fost scris codul, tablourile atât de mari erau aproape imposibile în memorie. În 2006 nu mai erau.

![Fig. 15 — Bug-ul din căutarea binară: suma care depășește int-ul](/images/sessions/java-kotlin-for-testing/jk_s1/fig15_binary_search_overflow.png)

*Fig. 15 — Bug-ul din căutarea binară: suma care depășește int-ul:*
- **Sus:** `low = 1.500.000.000` și `high = 2.000.000.000` sunt indici valizi, ambii sub limita `int`.
- **Mijloc:** suma lor, 3.500.000.000, trece de 2.147.483.647 și „se dă peste cap” la −794.967.296.
- **Jos:** corectura, `low + (high - low) / 2`, nu depășește niciodată limita.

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

**Lecția pentru testeri:** codul fusese revizuit, „demonstrat” și folosit de milioane de programe. Testele nu prinseseră bug-ul pentru că nimeni nu testase valorile limită ale domeniului de intrare (tablouri uriașe). Valorile limită nu sunt doar 0 și 1, ci și „cel mai mare lucru pe care sistemul îl poate primi”.

### B.2 Numărul care bloca JVM-ul (2011)

La începutul lui 2011, specialistul în aritmetică în virgulă mobilă Rick Regan (blogul *Exploring Binary*) a semnalat ceva greu de crezut: în Java, conversia textului `"2.2250738585072012e-308"` într-un `double` **nu se termina niciodată**. `Double.parseDouble(...)` intra într-o buclă infinită, iar firul de execuție rămânea blocat la 100% CPU. Cu câteva săptămâni înainte, PHP avusese o problemă foarte asemănătoare cu un număr aproape identic.

Numărul nu era ales la întâmplare. Este foarte aproape de `Double.MIN_NORMAL`, cel mai mic `double` „normal”, iar algoritmul de corecție al conversiei oscila la nesfârșit între două valori vecine. Problema a primit identificatorul de securitate **CVE-2010-4476**, iar Oracle a publicat o alertă de securitate și o corectură în februarie 2011. Exista și o variantă și mai ciudată: chiar **compilatorul `javac`** se bloca dacă găsea acest număr scris direct în cod.

De ce era o problemă de securitate și nu doar o curiozitate? Pentru că aplicațiile web transformă tot timpul text în numere: parametri din URL, câmpuri din formulare, header-e HTTP. Un atacator putea trimite câteva cereri cu acest număr și bloca toate firele unui server Java (un atac de tip Denial of Service). Astăzi, conversia se termină instant:

```java
class Main {
    public static void main(String[] args) {
        long start = System.nanoTime();
        double d = Double.parseDouble("2.2250738585072012e-308");
        long elapsedMs = (System.nanoTime() - start) / 1_000_000;
        System.out.println(d);                              // → 2.2250738585072014E-308
        System.out.println(d == Double.MIN_NORMAL);         // → true
        System.out.println("Sub o secunda: " + (elapsedMs < 1000));
        // → Sub o secunda: true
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

**Lecția pentru testeri:** datele de intrare „ciudate” nu sunt doar textele foarte lungi sau caracterele speciale. Pentru câmpurile numerice, lista ta de valori de test merită să includă și numere extreme: foarte mari, foarte mici, cu exponent, cu multe zecimale. Testarea de tip fuzzing (date generate automat, la limită) găsește exact astfel de probleme.

### B.3 „Greșeala mea de un miliard de dolari” (1965 / 2009)

În 1965, **Tony Hoare** proiecta sistemul de tipuri pentru limbajul ALGOL W. A adăugat atunci referința `null`, pentru că era foarte ușor de implementat. În martie 2009, la conferința QCon din Londra, Hoare a ținut o prezentare cu titlul „Null References: The Billion Dollar Mistake”, în care și-a numit decizia „greșeala mea de un miliard de dolari”. Estimarea se referă la costul cumulat al erorilor, vulnerabilităților și căderilor de sistem provocate de referințe `null` în deceniile care au urmat.

![Foto 7 — Sir Tony Hoare](/images/sessions/java-kotlin-for-testing/photos/jk_s1_hoare.jpg)

*Foto 7 — Sir Tony Hoare, inventatorul algoritmului Quicksort și al referinței null. Sursa: Rama, Wikimedia Commons, licență CC BY-SA 2.0 fr*

Ironia: Hoare e unul dintre cei mai respectați informaticieni din istorie. A inventat algoritmul de sortare Quicksort și logica Hoare, folosită pentru a demonstra corectitudinea programelor, și a primit Premiul Turing în 1980. Totuși, o singură decizie de proiectare, luată pentru comoditate, a influențat aproape toate limbajele populare care au urmat: C, C++, Java, C#, JavaScript.

Kotlin face parte dintr-o generație de limbaje care încearcă să repare această greșeală (alături de Swift, Rust sau TypeScript în modul strict). Nu elimină complet `null`, ci îl transformă într-o decizie explicită, vizibilă în tip: `String` sau `String?`. Java a ales altă cale, cu `Optional` (Java 8) și cu mesajele de eroare mai clare din Java 14 („helpful NullPointerExceptions”), dar în Java orice referință de obiect poate fi în continuare `null`.

**Lecția pentru testeri:** pentru fiecare câmp, parametru sau răspuns, întrebarea „ce se întâmplă dacă lipsește?” este un caz de test. Dacă proiectul e în Java, aceste teste sunt de neînlocuit. Dacă e în Kotlin, compilatorul te ajută, dar granița cu codul Java (tipurile platformă din Capitolul 5.5) rămâne locul în care `null` încă se poate strecura.

---

## **Anexă: Soluțiile provocărilor**

Fiecare soluție de mai jos a fost rulată pe JVM: Java 21 și Kotlin 2.0.21. Rezultatul afișat e cel real. Încearcă întâi singur, apoi compară.

### A.1 Provocarea 1: Validarea Codurilor HTTP de Răspuns

```java
// Provocarea 1 – solutie (Java)
class Main {
    public static boolean isSuccess(int statusCode) {
        return statusCode >= 200 && statusCode <= 299;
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
        check("200 OK este cod de succes", isSuccess(200), true);
        // → PASS 200 OK este cod de succes
        check("201 Created este cod de succes", isSuccess(201), true);
        // → PASS 201 Created este cod de succes
        check("204 No Content este cod de succes", isSuccess(204), true);
        // → PASS 204 No Content este cod de succes
        check("299 Margine superioara succes", isSuccess(299), true);
        // → PASS 299 Margine superioara succes
        check("301 Redirect nu este succes", isSuccess(301), false);
        // → PASS 301 Redirect nu este succes
        check("400 Bad Request nu este succes", isSuccess(400), false);
        // → PASS 400 Bad Request nu este succes
        check("404 Not Found nu este succes", isSuccess(404), false);
        // → PASS 404 Not Found nu este succes
        check("500 Server Error nu este succes", isSuccess(500), false);
        // → PASS 500 Server Error nu este succes
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 8/8 teste trecute
    }
}
```

```kotlin
// Provocarea 1 – solutie (Kotlin)
fun isSuccess(statusCode: Int): Boolean = statusCode in 200..299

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
    check("200 OK este cod de succes", isSuccess(200), true)
    // → PASS 200 OK este cod de succes
    check("201 Created este cod de succes", isSuccess(201), true)
    // → PASS 201 Created este cod de succes
    check("204 No Content este cod de succes", isSuccess(204), true)
    // → PASS 204 No Content este cod de succes
    check("299 Margine superioara succes", isSuccess(299), true)
    // → PASS 299 Margine superioara succes
    check("301 Redirect nu este succes", isSuccess(301), false)
    // → PASS 301 Redirect nu este succes
    check("400 Bad Request nu este succes", isSuccess(400), false)
    // → PASS 400 Bad Request nu este succes
    check("404 Not Found nu este succes", isSuccess(404), false)
    // → PASS 404 Not Found nu este succes
    check("500 Server Error nu este succes", isSuccess(500), false)
    // → PASS 500 Server Error nu este succes
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 8/8 teste trecute
}
```

În Java ai două comparații legate cu `&&`; în Kotlin, `in 200..299` se citește exact ca specificația. Ambele variante includ capetele intervalului. Testul pentru 299 e cel care prinde greșeala clasică `statusCode < 299`.

### A.2 Provocarea 2: Formatarea Raportului de Execuție & Null Safety

```java
// Provocarea 2 – solutie (Java)
class Main {
    public static String formatTestLog(String testName, String status, int durationMs) {
        String safeName = (testName != null) ? testName : "UNKNOWN";
        return "[TEST: " + safeName + "] Status: " + status + ", Durata: " + durationMs + "ms";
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
        check("Log valid cu nume furnizat", formatTestLog("CHECKOUT_FLOW", "PASSED", 250), "[TEST: CHECKOUT_FLOW] Status: PASSED, Durata: 250ms");
        // → PASS Log valid cu nume furnizat
        check("Log defensiv cand numele testului este null", formatTestLog(null, "FAILED", 600), "[TEST: UNKNOWN] Status: FAILED, Durata: 600ms");
        // → PASS Log defensiv cand numele testului este null
        check("Log pentru test de timeout", formatTestLog("PAYMENT_GATEWAY", "TIMEOUT", 5000), "[TEST: PAYMENT_GATEWAY] Status: TIMEOUT, Durata: 5000ms");
        // → PASS Log pentru test de timeout
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 3/3 teste trecute
    }
}
```

```kotlin
// Provocarea 2 – solutie (Kotlin)
fun formatTestLog(testName: String?, status: String, durationMs: Int): String {
    val safeName = testName ?: "UNKNOWN"
    return "[TEST: $safeName] Status: $status, Durata: ${durationMs}ms"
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
    check("Log valid cu nume furnizat", formatTestLog("CHECKOUT_FLOW", "PASSED", 250), "[TEST: CHECKOUT_FLOW] Status: PASSED, Durata: 250ms")
    // → PASS Log valid cu nume furnizat
    check("Log defensiv cand numele testului este null", formatTestLog(null, "FAILED", 600), "[TEST: UNKNOWN] Status: FAILED, Durata: 600ms")
    // → PASS Log defensiv cand numele testului este null
    check("Log pentru test de timeout", formatTestLog("PAYMENT_GATEWAY", "TIMEOUT", 5000), "[TEST: PAYMENT_GATEWAY] Status: TIMEOUT, Durata: 5000ms")
    // → PASS Log pentru test de timeout
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 3/3 teste trecute
}
```

Varianta Java folosește operatorul ternar, iar Kotlin rezolvă totul cu `?:` și un template de string. Observă că tipul `String?` din semnătura Kotlin documentează deja că numele testului poate lipsi; în Java, aceeași informație stă doar în comentariu.

### A.3 Provocarea 3: Clasificarea Codurilor HTTP pe Familii

```java
// Provocarea 3 – solutie (Java)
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
        String details = ok ? "" : " | asteptat: " + expected + ", primit: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("201 Created este SUCCESS", classifyStatus(201), "SUCCESS");
        // → PASS 201 Created este SUCCESS
        check("Marginea 299 este inca SUCCESS", classifyStatus(299), "SUCCESS");
        // → PASS Marginea 299 este inca SUCCESS
        check("302 Found este REDIRECT", classifyStatus(302), "REDIRECT");
        // → PASS 302 Found este REDIRECT
        check("400 Bad Request este CLIENT_ERROR", classifyStatus(400), "CLIENT_ERROR");
        // → PASS 400 Bad Request este CLIENT_ERROR
        check("404 Not Found este CLIENT_ERROR", classifyStatus(404), "CLIENT_ERROR");
        // → PASS 404 Not Found este CLIENT_ERROR
        check("503 Service Unavailable este SERVER_ERROR", classifyStatus(503), "SERVER_ERROR");
        // → PASS 503 Service Unavailable este SERVER_ERROR
        check("199 este UNKNOWN (sub interval)", classifyStatus(199), "UNKNOWN");
        // → PASS 199 este UNKNOWN (sub interval)
        check("600 este UNKNOWN (peste interval)", classifyStatus(600), "UNKNOWN");
        // → PASS 600 este UNKNOWN (peste interval)
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 8/8 teste trecute
    }
}
```

```kotlin
// Provocarea 3 – solutie (Kotlin)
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
    val details = if (ok) "" else " | asteptat: $expected, primit: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("201 Created este SUCCESS", classifyStatus(201), "SUCCESS")
    // → PASS 201 Created este SUCCESS
    check("Marginea 299 este inca SUCCESS", classifyStatus(299), "SUCCESS")
    // → PASS Marginea 299 este inca SUCCESS
    check("302 Found este REDIRECT", classifyStatus(302), "REDIRECT")
    // → PASS 302 Found este REDIRECT
    check("400 Bad Request este CLIENT_ERROR", classifyStatus(400), "CLIENT_ERROR")
    // → PASS 400 Bad Request este CLIENT_ERROR
    check("404 Not Found este CLIENT_ERROR", classifyStatus(404), "CLIENT_ERROR")
    // → PASS 404 Not Found este CLIENT_ERROR
    check("503 Service Unavailable este SERVER_ERROR", classifyStatus(503), "SERVER_ERROR")
    // → PASS 503 Service Unavailable este SERVER_ERROR
    check("199 este UNKNOWN (sub interval)", classifyStatus(199), "UNKNOWN")
    // → PASS 199 este UNKNOWN (sub interval)
    check("600 este UNKNOWN (peste interval)", classifyStatus(600), "UNKNOWN")
    // → PASS 600 este UNKNOWN (peste interval)
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 8/8 teste trecute
}
```

Intervalele nu se suprapun, așa că ordinea ramurilor nu schimbă rezultatul. Testele pe margini (299, 199, 600) verifică exact capetele intervalelor, unde se ascund cele mai multe bug-uri. În Kotlin poți scrie același cod și cu `when` (Capitolul 7); pe LMS am păstrat varianta cu `if`, pe care compilatorul din browser o suportă.

### A.4 Provocarea 4: Câte Teste Depășesc SLA-ul?

```java
// Provocarea 4 – solutie (Java)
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
        String details = ok ? "" : " | asteptat: " + expected + ", primit: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("Doua teste peste pragul de 2000 ms", countSlowTests(List.of(850, 2400, 1999, 2000, 3100), 2000), 2);
        // → PASS Doua teste peste pragul de 2000 ms
        check("Durata egala cu pragul NU este lenta", countSlowTests(List.of(2000, 2000), 2000), 0);
        // → PASS Durata egala cu pragul NU este lenta
        check("Toate testele sunt lente", countSlowTests(List.of(501, 900, 1200), 500), 3);
        // → PASS Toate testele sunt lente
        check("Lista goala inseamna 0", countSlowTests(List.of(), 1000), 0);
        // → PASS Lista goala inseamna 0
        check("Prag foarte mare: niciun test lent", countSlowTests(List.of(100, 200, 300), 60000), 0);
        // → PASS Prag foarte mare: niciun test lent
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 5/5 teste trecute
    }
}
```

```kotlin
// Provocarea 4 – solutie (Kotlin)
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
    val details = if (ok) "" else " | asteptat: $expected, primit: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("Doua teste peste pragul de 2000 ms", countSlowTests(listOf(850, 2400, 1999, 2000, 3100), 2000), 2)
    // → PASS Doua teste peste pragul de 2000 ms
    check("Durata egala cu pragul NU este lenta", countSlowTests(listOf(2000, 2000), 2000), 0)
    // → PASS Durata egala cu pragul NU este lenta
    check("Toate testele sunt lente", countSlowTests(listOf(501, 900, 1200), 500), 3)
    // → PASS Toate testele sunt lente
    check("Lista goala inseamna 0", countSlowTests(listOf(), 1000), 0)
    // → PASS Lista goala inseamna 0
    check("Prag foarte mare: niciun test lent", countSlowTests(listOf(100, 200, 300), 60000), 0)
    // → PASS Prag foarte mare: niciun test lent
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 5/5 teste trecute
}
```

Comparația e strictă (`>`): un test care durează exact cât SLA-ul nu e considerat lent. Testul „Durata egală cu pragul” prinde greșeala `>=`, iar lista goală verifică faptul că funcția nu se prăbușește când nu a rulat nimic. În Sesiunea 2 vei scrie aceeași funcție pe un singur rând, cu `count { it > slaMs }` în Kotlin și `stream().filter(...).count()` în Java.

### A.5 Provocarea 5: Eticheta Utilizatorului din Răspunsul API (Null Safety)

```java
// Provocarea 5 – solutie (Java)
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
        String details = ok ? "" : " | asteptat: " + expected + ", primit: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("Ambele campuri prezente", buildUserLabel("ana.pop@qualiadept.eu", "admin"), "ana.pop@qualiadept.eu (admin)");
        // → PASS Ambele campuri prezente
        check("Rolul lipseste (null)", buildUserLabel("qa.bot@qualiadept.eu", null), "qa.bot@qualiadept.eu (GUEST)");
        // → PASS Rolul lipseste (null)
        check("Emailul lipseste (null)", buildUserLabel(null, "viewer"), "ANONYMOUS (viewer)");
        // → PASS Emailul lipseste (null)
        check("Ambele campuri lipsesc", buildUserLabel(null, null), "ANONYMOUS (GUEST)");
        // → PASS Ambele campuri lipsesc
        check("Sirul gol nu este null: ramane neschimbat", buildUserLabel("", "admin"), " (admin)");
        // → PASS Sirul gol nu este null: ramane neschimbat
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 5/5 teste trecute
    }
}
```

```kotlin
// Provocarea 5 – solutie (Kotlin)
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
    val details = if (ok) "" else " | asteptat: $expected, primit: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("Ambele campuri prezente", buildUserLabel("ana.pop@qualiadept.eu", "admin"), "ana.pop@qualiadept.eu (admin)")
    // → PASS Ambele campuri prezente
    check("Rolul lipseste (null)", buildUserLabel("qa.bot@qualiadept.eu", null), "qa.bot@qualiadept.eu (GUEST)")
    // → PASS Rolul lipseste (null)
    check("Emailul lipseste (null)", buildUserLabel(null, "viewer"), "ANONYMOUS (viewer)")
    // → PASS Emailul lipseste (null)
    check("Ambele campuri lipsesc", buildUserLabel(null, null), "ANONYMOUS (GUEST)")
    // → PASS Ambele campuri lipsesc
    check("Sirul gol nu este null: ramane neschimbat", buildUserLabel("", "admin"), " (admin)")
    // → PASS Sirul gol nu este null: ramane neschimbat
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 5/5 teste trecute
}
```

Codul de pornire concatenează direct și produce textul `null (admin)`, exact bug-ul pe care îl vezi în rapoartele reale („Utilizator: null”). Atenție la ultimul test: șirul gol nu e `null`, deci rămâne neschimbat. Asta e diferența dintre „lipsește” și „e gol”, pe care testerul trebuie s-o întrebe întotdeauna.

### A.6 Provocarea suplimentară: `retrySchedule`

```java
// Provocarea 6 – solutie (Java)
import java.util.ArrayList;
import java.util.List;

class Main {
    static List<Integer> retrySchedule(int attempts, int baseMs, int maxMs) {
        List<Integer> delays = new ArrayList<>();
        // long: nu depaseste niciodata limita
        long delay = baseMs;
        for (int i = 0; i < attempts; i++) {
            delays.add((int) Math.min(delay, maxMs));
            // plafonam inainte de urmatoarea dublare
            delay = Math.min(delay * 2, maxMs);
        }
        return delays;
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
        check("3 incercari", retrySchedule(3, 500, 10000), List.of(500, 1000, 2000));
        // → PASS 3 incercari
        check("plafon atins",
              retrySchedule(5, 1000, 5000),
              List.of(1000, 2000, 4000, 5000, 5000));
        // → PASS plafon atins
        check("zero incercari", retrySchedule(0, 1000, 5000), List.of());
        // → PASS zero incercari
        check("baza peste plafon", retrySchedule(1, 250, 100), List.of(100));
        // → PASS baza peste plafon
        List<Integer> many = retrySchedule(40, 1000, 30000);
        check("40 de incercari: dimensiune", many.size(), 40);
        // → PASS 40 de incercari: dimensiune
        check("40 de incercari: ultima pauza",
              many.isEmpty() ? null : many.get(39),
              30000);
        // → PASS 40 de incercari: ultima pauza
        check("40 de incercari: fara valori negative",
              many.stream().allMatch(d -> d > 0),
              true);
        // → PASS 40 de incercari: fara valori negative
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 7/7 teste trecute
    }
}
```

```kotlin
// Provocarea 6 – solutie (Kotlin)
fun retrySchedule(attempts: Int, baseMs: Int, maxMs: Int): List<Int> {
    val delays = mutableListOf<Int>()
    // Long: nu depaseste niciodata limita
    var delay = baseMs.toLong()
    // repeat(0) sau repeat(-1) nu face nimic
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
    val details = if (ok) "" else " | asteptat: $expected, primit: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("3 incercari", retrySchedule(3, 500, 10000), listOf(500, 1000, 2000))
    // → PASS 3 incercari
    check("plafon atins",
          retrySchedule(5, 1000, 5000),
          listOf(1000, 2000, 4000, 5000, 5000))
    // → PASS plafon atins
    check("zero incercari", retrySchedule(0, 1000, 5000), emptyList<Int>())
    // → PASS zero incercari
    check("baza peste plafon", retrySchedule(1, 250, 100), listOf(100))
    // → PASS baza peste plafon
    val many = retrySchedule(40, 1000, 30000)
    check("40 de incercari: dimensiune", many.size, 40)
    // → PASS 40 de incercari: dimensiune
    check("40 de incercari: ultima pauza", many.lastOrNull(), 30000)
    // → PASS 40 de incercari: ultima pauza
    check("40 de incercari: fara valori negative", many.all { it > 0 }, true)
    // → PASS 40 de incercari: fara valori negative
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 7/7 teste trecute
}
```

Felicitări! Ai terminat prima sesiune. Ai acum un vocabular comun pentru cele două limbaje ale JVM-ului și un ochi format pentru capcanele lor: overflow, `==` pe obiecte, `null`, setările regionale și limitele intervalelor. Ne vedem în Sesiunea 2, la colecții.
