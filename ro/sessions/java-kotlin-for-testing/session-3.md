---
title: "Sesiunea 3: Funcții, Metode & Gestiunea Erorilor în QA (Java vs. Kotlin)"
description: "Funcții, metode, lambda-uri, excepții checked vs. unchecked, retry cu backoff și extension functions în Java 21 vs. Kotlin 2.0, cu 4 provocări interactive."
---

<script setup>
// jvm-s3-c1
const jvm_s3_c1_title = "Provocarea 1: Mecanism de Retry pentru o Acțiune Flaky"
const jvm_s3_c1_description = "Implementează retryUntilSuccess(outcomes, maxAttempts). Lista outcomes simulează rezultatul fiecărei încercări (true = acțiunea a reușit). Returnează numărul încercării (de la 1) la care acțiunea reușește, fără să depășești maxAttempts. Dacă nu reușește în limita de încercări, returnează -1."
const jvm_s3_c1_hint = "Ține un contor attempt, crește-l la fiecare element din buclă; dacă depășește maxAttempts returnează -1, iar dacă elementul este true returnează attempt. În Kotlin poți declara maxAttempts: Int = 3 ca parametru implicit."
const jvm_s3_c1_initialJava = `import java.util.List;

public class RetryHelper {
    // Returneaza incercarea (de la 1) la care actiunea reuseste,
    // sau -1 daca nu reuseste in maxAttempts incercari
    public static int retryUntilSuccess(List<Boolean> outcomes, int maxAttempts) {
        // TODO: parcurge outcomes, numara incercarile si respecta limita maxAttempts
        return -1;
    }

    public static void main(String[] args) {
        System.out.println("Reusit la incercarea: " + retryUntilSuccess(List.of(false, false, true), 3));
    }
}`
const jvm_s3_c1_initialKotlin = `// Returneaza incercarea (de la 1) la care actiunea reuseste,
// sau -1 daca nu reuseste in maxAttempts incercari
fun retryUntilSuccess(outcomes: List<Boolean>, maxAttempts: Int = 3): Int {
    // TODO: parcurge outcomes, numara incercarile si respecta limita maxAttempts
    return -1
}

fun main() {
    println("Reusit la incercarea: \${retryUntilSuccess(listOf(false, false, true), 3)}")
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
    "name": "Reușește la a treia încercare din 3",
    "call": "retryUntilSuccess([false, false, true], 3)",
    "expected": 3
  },
  {
    "name": "Reușește din prima",
    "call": "retryUntilSuccess([true, false], 3)",
    "expected": 1
  },
  {
    "name": "Ar reuși la a 4-a, dar limita este 3",
    "call": "retryUntilSuccess([false, false, false, true], 3)",
    "expected": -1
  },
  {
    "name": "Nicio încercare reușită",
    "call": "retryUntilSuccess([false, false], 5)",
    "expected": -1
  },
  {
    "name": "maxAttempts = 1 înseamnă fără retry",
    "call": "retryUntilSuccess([false, true], 1)",
    "expected": -1
  },
  {
    "name": "Listă goală de încercări",
    "call": "retryUntilSuccess([], 3)",
    "expected": -1
  }
]

// jvm-s3-c2
const jvm_s3_c2_title = "Provocarea 2: Linia de Log pentru Fiecare Retry"
const jvm_s3_c2_description = "Implementează formatRetryLog(action, attempt, maxAttempts, success) care returnează exact textul \"[RETRY attempt/maxAttempts] action -> OK\" când success este true și \"[RETRY attempt/maxAttempts] action -> FAILED\" altfel."
const jvm_s3_c2_hint = "Construiește întâi textul pentru status (\"OK\" sau \"FAILED\") cu if, apoi asamblează linia. În Kotlin: \"[RETRY $attempt/$maxAttempts] $action -> $status\"."
const jvm_s3_c2_initialJava = `public class RetryLog {
    // Format: "[RETRY <attempt>/<maxAttempts>] <action> -> OK" sau "... -> FAILED"
    public static String formatRetryLog(String action, int attempt, int maxAttempts, boolean success) {
        // TODO: alege statusul si construieste linia de log
        return "";
    }

    public static void main(String[] args) {
        System.out.println(formatRetryLog("click Save", 2, 3, true));
        System.out.println(formatRetryLog("open Dashboard", 3, 3, false));
    }
}`
const jvm_s3_c2_initialKotlin = `// Format: "[RETRY <attempt>/<maxAttempts>] <action> -> OK" sau "... -> FAILED"
fun formatRetryLog(action: String, attempt: Int, maxAttempts: Int, success: Boolean): String {
    // TODO: alege statusul si construieste linia cu un String template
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
    "name": "Reușit la a doua încercare",
    "call": "formatRetryLog(\"click Save\", 2, 3, true)",
    "expected": "[RETRY 2/3] click Save -> OK"
  },
  {
    "name": "Eșuat după toate încercările",
    "call": "formatRetryLog(\"open Dashboard\", 3, 3, false)",
    "expected": "[RETRY 3/3] open Dashboard -> FAILED"
  },
  {
    "name": "Prima încercare reușită",
    "call": "formatRetryLog(\"login\", 1, 5, true)",
    "expected": "[RETRY 1/5] login -> OK"
  },
  {
    "name": "Diacriticele din numele acțiunii se păstrează",
    "call": "formatRetryLog(\"apasă Salvează\", 2, 2, false)",
    "expected": "[RETRY 2/2] apasă Salvează -> FAILED"
  }
]

// jvm-s3-c3
const jvm_s3_c3_title = "Provocarea 3: Host-ul API în Funcție de Mediu (fără NullPointerException)"
const jvm_s3_c3_description = "Implementează resolveApiHost(env) care returnează host-ul API pentru mediul de test: \"dev\" -> \"localhost:8080\", \"staging\" -> \"staging.example.com\", \"prod\" -> \"apps.qualiadept.eu\". Pentru null sau pentru orice altă valoare returnează \"INVALID\". Valoarea primită poate avea spații la capete."
const jvm_s3_c3_hint = "Verifică null ÎNAINTE de orice apel de metodă (în Java, un switch pe o valoare null aruncă NullPointerException), apoi aplică trim(). În Java poți folosi switch cu case \"dev\": return ...; în Kotlin folosește if / else if (în laboratorul din browser, when nu este încă suportat)."
const jvm_s3_c3_initialJava = `public class EnvConfig {
    // dev / staging / prod -> host API; null sau alta valoare -> "INVALID"
    public static String resolveApiHost(String env) {
        // TODO: verifica null, aplica trim() si alege host-ul (switch)
        return "INVALID";
    }

    public static void main(String[] args) {
        System.out.println("staging -> " + resolveApiHost("staging"));
        System.out.println("null -> " + resolveApiHost(null));
    }
}`
const jvm_s3_c3_initialKotlin = `// dev / staging / prod -> host API; null sau alta valoare -> "INVALID"
fun resolveApiHost(env: String?): String {
    // TODO: verifica null, aplica trim() si alege host-ul (if / else if)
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
    "name": "Spațiile de la capete sunt ignorate",
    "call": "resolveApiHost(\"  staging \")",
    "expected": "staging.example.com"
  },
  {
    "name": "null -> INVALID, fără NullPointerException",
    "call": "resolveApiHost(null)",
    "expected": "INVALID"
  },
  {
    "name": "Mediu necunoscut -> INVALID",
    "call": "resolveApiHost(\"uat\")",
    "expected": "INVALID"
  },
  {
    "name": "Compararea ține cont de majuscule",
    "call": "resolveApiHost(\"PROD\")",
    "expected": "INVALID"
  }
]

// jvm-s3-c4
const jvm_s3_c4_title = "Provocarea 4: Stabil, Flaky sau Picat?"
const jvm_s3_c4_description = "Implementează classifyRetryOutcome(attemptsUsed, maxAttempts, finalSuccess). Returnează \"INVALID\" dacă attemptsUsed < 1 sau attemptsUsed > maxAttempts; \"STABLE\" dacă testul a reușit din prima încercare; \"FLAKY\" dacă a reușit după mai multe încercări; \"FAILED\" dacă nu a reușit deloc."
const jvm_s3_c4_hint = "Validează întâi argumentele (INVALID), apoi tratează eșecul (FAILED); abia la final distinge între attemptsUsed == 1 (STABLE) și restul (FLAKY)."
const jvm_s3_c4_initialJava = `public class RetryOutcome {
    // INVALID / STABLE / FLAKY / FAILED
    public static String classifyRetryOutcome(int attemptsUsed, int maxAttempts, boolean finalSuccess) {
        // TODO: valideaza argumentele, apoi clasifica rezultatul
        return finalSuccess ? "STABLE" : "FAILED";
    }

    public static void main(String[] args) {
        System.out.println(classifyRetryOutcome(1, 3, true));
        System.out.println(classifyRetryOutcome(2, 3, true));
    }
}`
const jvm_s3_c4_initialKotlin = `// INVALID / STABLE / FLAKY / FAILED
fun classifyRetryOutcome(attemptsUsed: Int, maxAttempts: Int, finalSuccess: Boolean): String {
    // TODO: valideaza argumentele, apoi clasifica rezultatul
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
    "name": "Trecut din prima: STABLE",
    "call": "classifyRetryOutcome(1, 3, true)",
    "expected": "STABLE"
  },
  {
    "name": "Trecut la a doua încercare: FLAKY",
    "call": "classifyRetryOutcome(2, 3, true)",
    "expected": "FLAKY"
  },
  {
    "name": "Trecut la ultima încercare permisă: FLAKY",
    "call": "classifyRetryOutcome(3, 3, true)",
    "expected": "FLAKY"
  },
  {
    "name": "Nu a trecut deloc: FAILED",
    "call": "classifyRetryOutcome(3, 3, false)",
    "expected": "FAILED"
  },
  {
    "name": "0 încercări: INVALID",
    "call": "classifyRetryOutcome(0, 3, true)",
    "expected": "INVALID"
  },
  {
    "name": "Mai multe încercări decât limita: INVALID",
    "call": "classifyRetryOutcome(4, 3, false)",
    "expected": "INVALID"
  }
]

// jvm-s3-ch1
const jvm_s3_ch1_title = "Mini-Lab Cap. 1: Clauză de Gardă pentru Pas de Test (buildStepLabel)"
const jvm_s3_ch1_description = "Returnează \"[STEP] <stepName> (<timeoutSec>s)\". Dacă timeoutSec <= 0, returnează \"INVALID\"."
const jvm_s3_ch1_hint = "Pune verificarea if (timeoutSec <= 0) return \"INVALID\" chiar pe prima linie (guard clause)."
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
    "name": "Pas valid",
    "call": "buildStepLabel(\"Click Login\", 10)",
    "expected": "[STEP] Click Login (10s)"
  },
  {
    "name": "Timeout 0 -> INVALID",
    "call": "buildStepLabel(\"Wait\", 0)",
    "expected": "INVALID"
  },
  {
    "name": "Timeout negativ -> INVALID",
    "call": "buildStepLabel(\"Wait\", -5)",
    "expected": "INVALID"
  }
]

// jvm-s3-ch2
const jvm_s3_ch2_title = "Mini-Lab Cap. 2: Filtrare cu Lambda (filterByPrefix)"
const jvm_s3_ch2_description = "Returnează doar elementele din items care încep cu prefix, folosind lambda (.stream().filter(...) în Java / .filter { ... } în Kotlin)."
const jvm_s3_ch2_hint = "Folosește s.startsWith(prefix)."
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
    "name": "Filtrează api_",
    "call": "filterByPrefix([\"api_login\", \"ui_home\", \"api_cart\"], \"api_\")",
    "expected": [
      "api_login",
      "api_cart"
    ]
  },
  {
    "name": "Niciun rezultat",
    "call": "filterByPrefix([\"ui_home\"], \"db_\")",
    "expected": []
  }
]

// jvm-s3-ch3
const jvm_s3_ch3_title = "Mini-Lab Cap. 3: Clasificare Excepții JVM (classifyErrorType)"
const jvm_s3_ch3_description = "Returnează \"TEST_FAILURE\" pentru \"AssertionError\", \"FLAKY_INFRA\" pentru \"TimeoutException\" sau \"ConnectException\", altfel \"UNEXPECTED\"."
const jvm_s3_ch3_hint = "Compară errorClass cu .equals(...) în Java sau == în Kotlin."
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
const jvm_s3_ch4_title = "Mini-Lab Cap. 4: Backoff Exponențial Plafonat (computeBackoffMs)"
const jvm_s3_ch4_description = "Calculează pauza de retry: pentru attempt=1 -> baseMs, attempt=2 -> baseMs*2, attempt=3 -> baseMs*4 etc., fără a depăși capMs."
const jvm_s3_ch4_hint = "Pornește cu delay = baseMs, dublează de (attempt - 1) ori într-o buclă, apoi returnează delay > capMs ? capMs : delay."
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
    "name": "Încercarea 1 -> 100ms",
    "call": "computeBackoffMs(100, 1, 500)",
    "expected": 100
  },
  {
    "name": "Încercarea 3 -> 400ms",
    "call": "computeBackoffMs(100, 3, 500)",
    "expected": 400
  },
  {
    "name": "Încercarea 4 plafonată -> 500ms",
    "call": "computeBackoffMs(100, 4, 500)",
    "expected": 500
  }
]

// jvm-s3-ch5
const jvm_s3_ch5_title = "Mini-Lab Cap. 5: Helper Fluent de Normalizare (normalizeSelector)"
const jvm_s3_ch5_description = "Elimină spațiile de la capete (.trim()) și convertește selectorul la litere mici. Dacă raw este null, returnează \"\"."
const jvm_s3_ch5_hint = "Verifică null întâi, apoi aplică .trim().toLowerCase() în Java sau .trim().lowercase() în Kotlin."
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
    "name": "Trim și lowercase",
    "call": "normalizeSelector(\"  #Login-Btn  \")",
    "expected": "#login-btn"
  },
  {
    "name": "Null -> string gol",
    "call": "normalizeSelector(null)",
    "expected": ""
  }
]

// jvm-s3-ch6
const jvm_s3_ch6_title = "Mini-Lab Cap. 6: Matricea de Decizie Retry (pickRetryPolicy)"
const jvm_s3_ch6_description = "Returnează \"RETRY\" doar dacă operația este idempotentă (isIdempotent) ȘI eroarea este 5xx (is5xx). Altfel returnează \"FAIL_FAST\"."
const jvm_s3_ch6_hint = "Folosește if (isIdempotent && is5xx) return \"RETRY\"."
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
    "name": "POST plată + 503 -> FAIL_FAST",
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
const jvm_s3_ch7_title = "Mini-Lab Cap. 7: AI Guardrails Code Audit (auditCatchBlock)"
const jvm_s3_ch7_description = "Returnează \"UNSAFE\" dacă snippet-ul conține \"catch (Throwable\" sau \"Thread.sleep\", altfel returnează \"OK\"."
const jvm_s3_ch7_hint = "Folosește .contains(...) pentru ambele semnături periculoase."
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
    "name": "Cod curat -> OK",
    "call": "auditCatchBlock(\"catch (IOException e) { throw e; }\")",
    "expected": "OK"
  }
]
</script>

# **Sesiunea 3: Funcții, Metode & Gestiunea Erorilor în QA (Java vs. Kotlin)**

<CourseProgress :total="8" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/java-kotlin-for-testing/session-3.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/java-kotlin-for-testing/session-3-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă codul sursă (ZIP)</a>
</div>


În primele două sesiuni am învățat „vocabularul” JVM: variabile, tipuri, null safety, colecții. Acum trecem la „gramatică”: cum împachetăm pașii unui test în **funcții reutilizabile**, cum le dăm parametri clari, cum transmitem comportament ca pe o valoare (lambda-uri) și, mai ales, cum reacționăm când ceva **merge prost**: un element care nu apare, un API care răspunde cu 503, un fișier de date care lipsește.

Diferența dintre un script de test fragil și un framework profesionist se vede tocmai aici. Scriptul fragil pică cu un mesaj criptic la ora 3 noaptea. Framework-ul bun îți spune exact *ce* a picat, *de ce* și *dacă merită reîncercat*. La fiecare concept vei vedea codul de două ori, **☕ Java 21** și **🟣 Kotlin 2.0**, iar la final vei construi un mecanism de retry rezilient și o mică bibliotecă de aserțiuni fluente.

> 💡 Știai că? Toate exemplele din această sesiune au fost compilate și rulate pe un JVM real (Java 21 și Kotlin 2.0.21). Rezultatele din comentariile `// →` sunt exact ce afișează programul.

## **Capitolul 1: Anatomia unei Metode și a unei Funcții ⚙️**

**🧠 Perspectivă**

În Sesiunea 1 ai scris `public static void main` și `fun main()`, iar în Sesiunea 2 ai trecut liste prin `filter` și `map`. Toate acestea erau deja funcții, doar că le foloseai fără să le construiești. În IT Masterclass (Sesiunea 5) am văzut că fiecare apel de funcție primește un „cadru” pe stivă (stack frame), cu parametrii și variabilele lui locale. Acum învățăm să proiectăm noi aceste cadre: ce intră, ce iese și ce promisiuni face o funcție celui care o apelează.

### 1.1 Metodă vs. funcție: unde „trăiește” codul

În Java, **orice** bucată de cod executabil stă într-o clasă. O funcție independentă se scrie ca metodă `static`. În Kotlin, funcțiile pot sta direct în fișier (funcții *top-level*), fără clasă-container.

```java
class Main {
    // O metodă statică: aparține clasei, nu unui obiect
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
// O funcție top-level: nu are nevoie de nicio clasă
fun buildEndpoint(baseUrl: String, path: String): String {
    return "$baseUrl/$path"
}

fun main() {
    val url = buildEndpoint("https://api.qa.ro", "users")
    println(url) // → https://api.qa.ro/users
}
```

Ambele variante produc **același bytecode** în linii mari: compilatorul Kotlin pune funcția top-level într-o clasă ascunsă (pentru un fișier `Endpoints.kt`, clasa se numește `EndpointsKt`). De aceea, din Java poți apela funcția Kotlin ca `EndpointsKt.buildEndpoint(...)`.

![Fig. 1 — Anatomia unei metode Java și a unei funcții Kotlin](/images/sessions/java-kotlin-for-testing/jk_s3/fig01_anatomy.png)

*Fig. 1 — Anatomia unei metode Java și a unei funcții Kotlin:*
- **Ordinea elementelor:** în Java tipul de return vine *înaintea* numelui, în Kotlin vine *după* paranteze (`: String`).
- **Modificatorii:** `static` în Java; în Kotlin o funcție top-level nu are nevoie de el.
- **Corpul-expresie:** Kotlin permite `= expresie` pentru funcțiile de o linie, fără acolade și fără `return`.

### 1.2 Tipul de return: `void` vs. `Unit` și corpul-expresie

O funcție care nu întoarce nimic are tipul `void` în Java și `Unit` în Kotlin (de obicei nu îl mai scrii). Pentru funcțiile scurte, Kotlin are o formă compactă, foarte potrivită pentru verificări de test:

```java
class Main {
    static boolean isSuccess(int statusCode) {
        return statusCode >= 200 && statusCode <= 299;
    }

    static void logStep(String step) {        // void: nu întoarce nimic
        System.out.println("[STEP] " + step);
    }

    public static void main(String[] args) {
        logStep("Verific codul de răspuns"); // → [STEP] Verific codul de răspuns
        System.out.println(isSuccess(204));  // → true
        System.out.println(isSuccess(302));  // → false
    }
}
```

```kotlin
// Corp-expresie: tipul de return (Boolean) este dedus automat
fun isSuccess(statusCode: Int) = statusCode in 200..299

fun logStep(step: String) {                // Unit implicit
    println("[STEP] $step")
}

fun main() {
    logStep("Verific codul de răspuns") // → [STEP] Verific codul de răspuns
    println(isSuccess(204))             // → true
    println(isSuccess(302))             // → false
}
```

> 💡 Știai că? În Kotlin, `Unit` este un obiect real (are o singură valoare, `Unit`). De aceea o funcție „fără rezultat” poate fi pusă într-o listă de funcții sau trimisă ca parametru la fel ca oricare alta.

### 1.3 Supraîncărcare (overloading) vs. parametri impliciți și numiți

Să zicem că vrei o funcție `retry` care reîncearcă o acțiune. Uneori vrei valorile standard (3 încercări, 1000 ms pauză), alteori le schimbi. În Java, soluția clasică este **supraîncărcarea**: mai multe metode cu același nume și liste diferite de parametri.

```java
class Main {
    static String retry(String action) {
        return retry(action, 3);                 // delegă cu valoare implicită
    }
    static String retry(String action, int count) {
        return retry(action, count, 1000);
    }
    static String retry(String action, int count, long timeoutMs) {
        return action + ": " + count + " încercări, " + timeoutMs + " ms";
    }

    public static void main(String[] args) {
        System.out.println(retry("click Login"));
        // → click Login: 3 încercări, 1000 ms
        System.out.println(retry("click Login", 5));
        // → click Login: 5 încercări, 1000 ms
        System.out.println(retry("click Login", 5, 250));
        // → click Login: 5 încercări, 250 ms
    }
}
```

Problema apare când vrei să schimbi **doar** pauza și să păstrezi numărul implicit de încercări: Java nu are o variantă `retry(action, timeoutMs)`, iar dacă ai adăuga-o, ar intra în conflict cu `retry(action, count)`, pentru că ambele primesc un `String` și un număr. Acesta este „constructorul telescopic”: tot mai multe variante, tot mai greu de citit.

În Kotlin, o singură funcție rezolvă toate cazurile, prin **parametri impliciți** și **parametri numiți**:

```kotlin
fun retry(action: String, count: Int = 3, timeoutMs: Long = 1000): String =
    "$action: $count încercări, $timeoutMs ms"

fun main() {
    println(retry("click Login"))
    // → click Login: 3 încercări, 1000 ms
    println(retry("click Login", count = 5))
    // → click Login: 5 încercări, 1000 ms
    println(retry("click Login", timeoutMs = 250))
    // → click Login: 3 încercări, 250 ms
    println(retry(timeoutMs = 250, action = "click Login", count = 2))
    // → click Login: 2 încercări, 250 ms
}
```

![Fig. 2 — Supraîncărcarea „telescopică” vs. parametrii impliciți și numiți](/images/sessions/java-kotlin-for-testing/jk_s3/fig02_overloading.png)

*Fig. 2 — Supraîncărcarea „telescopică” vs. parametrii impliciți și numiți:*
- **Java:** fiecare combinație de parametri cere o metodă nouă; combinația „doar pauza” nu se poate exprima fără un nume nou.
- **Kotlin:** o singură funcție, iar apelantul alege ce suprascrie, după nume.
- **Interoperabilitate:** cu adnotarea `@JvmOverloads`, compilatorul Kotlin generează automat variantele supraîncărcate pentru codul Java care apelează funcția.

#### 💡 Analogia QualiAdept: „Formularul precompletat”

Gândește-te la formularul de comandă al unei cafenele. Parametrii impliciți sunt câmpurile deja completate („mărime: medie”, „lapte: normal”). Tu schimbi doar ce te interesează, iar parametrii numiți sunt etichetele câmpurilor: scrii „lapte: de ovăz” și nimeni nu confundă laptele cu zahărul. Supraîncărcarea din Java seamănă mai degrabă cu un meniu cu zece combinații fixe: dacă vrei una care nu e pe listă, trebuie să mai tipărești un meniu.

#### 🕵️ Ochiul de Tester: numește explicit parametrii în datele de test

Un apel ca `createUser("ana", true, false, 3)` nu spune nimic celui care citește testul peste o lună: ce înseamnă `true`? Dar `false`? În Kotlin scrie `createUser(name = "ana", active = true, admin = false, retries = 3)`. În Java, unde nu există parametri numiți, folosește un **builder** sau un obiect de configurare (le construim în Sesiunea 4). Regula practică: dacă un apel are două valori `boolean` una lângă alta, e un bug care așteaptă să se întâmple.

### 1.4 Număr variabil de argumente: `varargs` și `vararg`

Când nu știi dinainte câte valori primește o funcție (de exemplu, tag-urile unui test), folosești argumente variabile. În ambele limbaje, în interiorul funcției ele devin un **tablou (array)**.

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
    println(tagTest("test_cart", *fromConfig))   // operatorul spread: *
    // → test_cart [regression, ui] (2)
}
```

Observă o diferență subtilă: în Java poți trimite direct un `String[]` unde se așteaptă `String...`; în Kotlin trebuie să „desfaci” tabloul explicit cu operatorul **spread** (`*fromConfig`). Kotlin te obligă să spui clar că vrei elementele, nu tabloul ca un singur argument.

![Fig. 3 — Cum ajung argumentele variabile în funcție](/images/sessions/java-kotlin-for-testing/jk_s3/fig03_varargs.png)

*Fig. 3 — Cum ajung argumentele variabile în funcție:*
- **La apel:** scrii valorile separate prin virgulă, oricâte (inclusiv zero).
- **În funcție:** compilatorul le împachetează într-un tablou (`String[]` / `Array<out String>`).
- **Regula de poziție:** parametrul variabil trebuie să fie ultimul în Java; în Kotlin poate sta și în altă poziție, dar atunci parametrii de după el se dau obligatoriu prin nume.

### 1.5 Clauze de gardă și rezultate cu mai multe valori

O funcție de validare bună iese din funcție **imediat** ce găsește o problemă (clauza de gardă), în loc să adâncească zece niveluri de `if`. Iar când trebuie să întoarcă mai mult decât un `boolean` (de exemplu „valid?” și „de ce nu?”), folosește un tip mic, dedicat: un `record` în Java 21, o `data class` în Kotlin.

```java
class Main {
    record Validation(boolean ok, String reason) {}

    static Validation validatePassword(String pwd) {
        if (pwd == null || pwd.isEmpty())
            return new Validation(false, "parola este goală");
        if (pwd.length() < 8)
            return new Validation(false, "mai puțin de 8 caractere");
        if (pwd.chars().noneMatch(Character::isDigit))
            return new Validation(false, "nicio cifră");
        return new Validation(true, "ok");
    }

    public static void main(String[] args) {
        for (String p : new String[]{"", "abc", "abcdefgh", "abcdefg1"}) {
            Validation v = validatePassword(p);
            String quoted = "'" + p + "'";
            System.out.printf("%-10s %-5s %s%n", quoted, v.ok(), v.reason());
        }
        // → ''         false parola este goală
        // → 'abc'      false mai puțin de 8 caractere
        // → 'abcdefgh' false nicio cifră
        // → 'abcdefg1' true  ok
    }
}
```

```kotlin
data class Validation(val ok: Boolean, val reason: String)

fun validatePassword(pwd: String?): Validation {
    if (pwd.isNullOrEmpty()) return Validation(false, "parola este goală")
    if (pwd.length < 8) return Validation(false, "mai puțin de 8 caractere")
    if (pwd.none { it.isDigit() }) return Validation(false, "nicio cifră")
    return Validation(true, "ok")
}

fun main() {
    for (p in listOf("", "abc", "abcdefgh", "abcdefg1")) {
        val (ok, reason) = validatePassword(p)          // destructurare
        println("%-10s %-5s %s".format("'$p'", ok, reason))
    }
    // → ''         false parola este goală
    // → 'abc'      false mai puțin de 8 caractere
    // → 'abcdefgh' false nicio cifră
    // → 'abcdefg1' true  ok
}
```

Două detalii merită reținute. Primul: în Kotlin, după `if (pwd.isNullOrEmpty()) return ...`, compilatorul *știe* că `pwd` nu mai poate fi `null` (smart cast), așa că `pwd.length` compilează fără `?.`. Al doilea: linia `val (ok, reason) = ...` este o **destructurare**, posibilă pentru că `data class` generează automat funcțiile `component1()` și `component2()`. Le vom folosi intens în Sesiunea 4.

### 1.6 Funcții pure și starea ascunsă: dușmanul testelor izolate

O funcție **pură** depinde doar de parametrii ei și nu schimbă nimic în afara ei. Dacă o apelezi de două ori cu aceleași valori, primești același rezultat. Opusul este o funcție care citește sau modifică o variabilă statică (globală), iar asta este una dintre cele mai frecvente cauze ale testelor care „trec singure, dar pică în suită”.

```java
class Main {
    static int counter = 0;                       // stare statică, partajată

    static String nextOrderIdImpure() {           // impură: depinde de counter
        counter++;
        return "ORD-" + counter;
    }

    static String orderId(int sequence) {         // pură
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
var counter = 0                                   // stare la nivel de fișier

fun nextOrderIdImpure(): String {
    counter++
    return "ORD-$counter"
}

fun orderId(sequence: Int) = "ORD-$sequence"     // pură

fun main() {
    println(nextOrderIdImpure())  // → ORD-1
    println(nextOrderIdImpure())  // → ORD-2
    println(orderId(1))           // → ORD-1
    println(orderId(1))           // → ORD-1
}
```

Testul care verifică `nextOrderIdImpure() == "ORD-1"` trece doar dacă rulează **primul**. În altă ordine, pică. Când vezi „flaky” în rapoarte, prima întrebare este: ce stare partajată atinge testul?

#### 🧪 Exercițiu de reflexie

Gândește-te la ultimul tău framework de test (sau la cel din curs). Identifică o funcție helper care primește mai mult de patru parametri. Cum ar arăta apelul ei în Kotlin, cu parametri numiți? Și ce ai face în Java ca să-l faci la fel de lizibil? Notează și o funcție care citește o variabilă globală: cum ai transforma-o într-o funcție pură?


---

### ⚡ Mini-Lab Cap. 1: Clauză de Gardă pentru Pas de Test (buildStepLabel)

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

## **Capitolul 2: Lambda-uri și Funcții de Ordin Superior λ**

**🧠 Perspectivă**

În Sesiunea 2 ai scris deja `.filter(r -> r.status().equals("FAIL"))` și `.filter { it.status == "FAIL" }`. Acel `r -> ...` era o **lambda**: o funcție fără nume, transmisă ca argument. Acum înțelegem ce se întâmplă în spate și cum construim propriile funcții care primesc alte funcții, de exemplu un `step("Login") { ... }` care măsoară și raportează fiecare pas al testului, cum fac Allure și Kotest.

### 2.1 Lambda-urile și interfețele funcționale

Java nu are „tipuri de funcții” propriu-zise. O lambda Java este o implementare scurtă a unei **interfețe funcționale**: o interfață cu o singură metodă abstractă. Pachetul `java.util.function` îți oferă cele mai folosite: `Predicate<T>` (întoarce `boolean`), `Function<T, R>`, `Supplier<T>`, `Consumer<T>`, `Runnable`. Kotlin are tipuri de funcții native: `(Int) -> Boolean`, `() -> String`, `(String) -> Unit`.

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
    val length: (String) -> Int = { it.length }        // it = singurul parametru
    val token: () -> String = { "Bearer abc" }
    val log: (String) -> Unit = { msg -> println("[LOG] $msg") }

    println(isServerError(503))   // → true
    println(length("Admin"))      // → 5
    log(token())                  // → [LOG] Bearer abc
}
```

![Fig. 4 — Interfețele funcționale din Java și tipurile de funcții din Kotlin](/images/sessions/java-kotlin-for-testing/jk_s3/fig04_functional_types.png)

*Fig. 4 — Interfețele funcționale din Java și tipurile de funcții din Kotlin:*
- **Aceeași idee, două notații:** `Predicate<Integer>` din Java corespunde lui `(Int) -> Boolean` din Kotlin.
- **Apelul:** în Java chemi metoda interfeței (`test`, `apply`, `get`, `accept`); în Kotlin apelezi lambda direct, ca pe o funcție.
- **`it`:** când o lambda Kotlin are un singur parametru, îl poți folosi fără să-l declari.

### 2.2 Funcții care primesc funcții: pasul de test raportat

O **funcție de ordin superior** primește o altă funcție ca parametru (sau o întoarce). Iată un helper `step` care afișează începutul și sfârșitul unui pas, rulează acțiunea primită și întoarce rezultatul ei. Este exact mecanismul din spatele `Allure.step(...)`.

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
        boolean ok = step("Verific statusul", () -> status == 200);
        // → ▶ GET /users/42
        // → ✔ GET /users/42 → 200
        // → ▶ Verific statusul
        // → ✔ Verific statusul → true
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
    // Lambda trimisă ca ultim parametru poate sta în afara parantezelor
    val status = step("GET /users/42") { 200 }
    val ok = step("Verific statusul") { status == 200 }
    // → ▶ GET /users/42
    // → ✔ GET /users/42 → 200
    // → ▶ Verific statusul
    // → ✔ Verific statusul → true
}
```

Sintaxa Kotlin `step("...") { ... }` se numește **trailing lambda**: dacă ultimul parametru este o funcție, lambda poate sta după paranteze. Arată ca un bloc de limbaj (`if`, `for`), și de aceea Kotlin este atât de potrivit pentru DSL-uri de testare lizibile (Kotest, Ktor, Gradle Kotlin DSL).

![Fig. 5 — Fluxul unei funcții de ordin superior: `step(nume, acțiune)`](/images/sessions/java-kotlin-for-testing/jk_s3/fig05_step_flow.png)

*Fig. 5 — Fluxul unei funcții de ordin superior: `step(nume, acțiune)`:*
- **Pasul 1:** `step` afișează numele pasului, înainte să facă orice altceva.
- **Pasul 2:** apelează lambda primită; abia acum rulează codul testului.
- **Pasul 3:** raportează rezultatul și îl întoarce apelantului, ca să poată fi folosit mai departe.

### 2.3 Referințe la metode: `Clasa::metoda` și `::functie`

Când lambda doar apelează o funcție existentă, o poți înlocui cu o **referință**: în Java `Main::isSuccess`, în Kotlin `::isSuccess`.

```java
import java.util.List;

class Main {
    static boolean isSuccess(int code) { return code >= 200 && code <= 299; }

    public static void main(String[] args) {
        List<Integer> codes = List.of(200, 201, 404, 500, 204);
        long ok = codes.stream().filter(Main::isSuccess).count();
        List<String> labels = codes.stream().map(String::valueOf).toList();
        System.out.println(ok + " din " + codes.size());  // → 3 din 5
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
    println("$ok din ${codes.size}")  // → 3 din 5
    println(labels)                   // → [200, 201, 404, 500, 204]
}
```

### 2.4 Funcțiile de domeniu din Kotlin: `apply`, `also`, `let`, `run`

Kotlin are cinci funcții mici care primesc o lambda și „lucrează” cu un obiect: `let`, `run`, `with`, `apply`, `also`. În testare, două sunt de departe cele mai utile: `apply` (configurezi un obiect și îl primești înapoi) și `also` (faci ceva în plus, de obicei un log, fără să schimbi lanțul). `let` este perfect pentru valori care pot fi `null`.

```kotlin
class RequestSpec {
    var method = "GET"
    var path = "/"
    val headers = mutableMapOf<String, String>()
}

fun main() {
    val spec = RequestSpec().apply {          // this = obiectul nou
        method = "POST"
        path = "/api/users"
        headers["Content-Type"] = "application/json"
    }.also { println("Construit: ${it.method} ${it.path}") }
    // → Construit: POST /api/users

    val token: String? = null
    val header = token?.let { "Bearer $it" } ?: "fără autentificare"
    println(header)                            // → fără autentificare
    println(spec.headers)
    // → {Content-Type=application/json}
}
```

În Java, echivalentul lui `apply` este de obicei un **builder** cu metode înlănțuite, pe care îl scriem în Sesiunea 4.

### 2.5 Ce poate „captura” o lambda

O lambda poate folosi variabile din funcția în care a fost scrisă. Aici apare o diferență importantă: Java permite doar variabile **efectiv finale** (nemodificate după inițializare), pe când Kotlin permite și modificarea lor.

```java
// ❌ nu compilează
import java.util.List;

class Main {
    public static void main(String[] args) {
        int failures = 0;
        List.of("PASS", "FAIL", "FAIL").forEach(s -> {
            if (s.equals("FAIL")) failures++;   // modificată în lambda
        });
        System.out.println(failures);
    }
}
```

Compilatorul Java răspunde cu un mesaj clar:

```text
Main.java:8: error: local variables referenced from a lambda
expression must be final or effectively final
            if (s.equals("FAIL")) failures++;
                                  ^
1 error
```

Soluția idiomatică în Java nu este un „hack” (un tablou cu un element sau un `AtomicInteger`), ci o operație care **calculează** rezultatul: `count()`. În Kotlin, varianta cu variabilă modificată compilează, dar și acolo varianta funcțională este mai clară:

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
    results.forEach { if (it == "FAIL") failures++ }   // permis în Kotlin
    println(failures)                                  // → 2
    // varianta preferată: calculul direct
    println(results.count { it == "FAIL" })            // → 2
}
```

![Foto 1 — La „pass”-ul unei bucătării de restaurant](/images/sessions/java-kotlin-for-testing/photos/jk_s3_chef.jpg)

*Foto 1 — La „pass”-ul unei bucătării de restaurant, bucătarul-șef se ocupă de ritualul servirii (farfuria caldă, ornamentul, momentul), oricare ar fi rețeta: exact rolul unei funcții de ordin superior. Sursa: Juan Salvador Fernández Tamayo, Wikimedia Commons, licență CC BY 3.0*

#### 💡 Analogia QualiAdept: „Rețeta dată bucătarului”

O funcție de ordin superior este ca un bucătar-șef care știe *cum* să servească un fel de mâncare (farfuria caldă, ornamentul, timpul de servire), dar primește de la tine *rețeta* propriu-zisă. Tu îi dai rețeta (lambda), el se ocupă de ritual (log, cronometrare, raportare). La fel, `step` știe să raporteze orice pas, fără să știe ce face pasul.

#### 🕵️ Ochiul de Tester: pașii raportați fac diferența la triere

Un test de 60 de linii care pică la linia 47 cu `expected true but was false` te obligă să citești tot codul. Același test, împărțit în `step("Autentificare")`, `step("Adaug produsul în coș")`, `step("Verific totalul")`, îți spune din raport, fără să deschizi codul, că a picat la „Verific totalul”. De aceea Allure, Kotest și Playwright au toate un concept de *step*, iar acum știi cum se construiește unul.

#### 🧪 Exercițiu de reflexie

Scrie (pe hârtie sau în compilator) o funcție `measure` care primește o acțiune și întoarce cât a durat, în milisecunde. Ce tip are parametrul în Java (`Runnable`? `Supplier<T>`?) și ce tip are în Kotlin? Ce se întâmplă dacă acțiunea aruncă o excepție: mai afișezi durata? (Răspunsul complet vine în Capitolul 3, la `finally`.)


---

### ⚡ Mini-Lab Cap. 2: Filtrare cu Lambda (filterByPrefix)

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

## **Capitolul 3: Excepțiile pe JVM: Checked vs. Unchecked 🛡️**

**🧠 Perspectivă**

În Sesiunea 1 ai întâlnit cea mai celebră excepție de pe JVM, `NullPointerException`, și ai văzut cum o previne Kotlin încă de la compilare. Dar nu toate erorile pot fi prevenite: rețeaua cade, un fișier de date lipsește, un server răspunde cu 503. În acest capitol învățăm limbajul comun al erorilor pe JVM: cum citim un *stack trace*, cum arată ierarhia excepțiilor și de ce Java și Kotlin au filozofii opuse despre excepțiile „verificate”.

### 3.1 Cum citești un stack trace

Când o excepție nu este prinsă, JVM-ul afișează un **stack trace**: tipul excepției, mesajul și lanțul de apeluri, de la locul unde a apărut eroarea până la `main`. Se citește **de sus în jos**: prima linie „at” este locul exact al problemei.

```text
Exception in thread "main" java.lang.IllegalStateException: Coșul este gol
    at CartPage.checkout(CartPage.java:42)        ← aici a apărut eroarea
    at CheckoutTest.placeOrder(CheckoutTest.java:18)
    at CheckoutTest.main(CheckoutTest.java:9)     ← de aici a pornit totul
Caused by: java.io.IOException: răspuns gol de la /api/cart
    at ApiClient.get(ApiClient.java:77)
    ... 3 more
```

Programul de mai jos reproduce același tip de lanț și afișează doar numele metodelor din stack trace, ca să vezi ordinea:

```java
class Main {
    static void checkout() {
        throw new IllegalStateException("Coșul este gol");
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
        // → java.lang.IllegalStateException: Coșul este gol
        // →   at checkout
        // →   at placeOrder
        // →   at main
    }
}
```

```kotlin
fun checkout(): Nothing = throw IllegalStateException("Coșul este gol")
fun placeOrder() { checkout() }

fun main() {
    try {
        placeOrder()
    } catch (e: IllegalStateException) {
        println(e)
        e.stackTrace.take(3).forEach { println("  at ${it.methodName}") }
    }
    // → java.lang.IllegalStateException: Coșul este gol
    // →   at checkout
    // →   at placeOrder
    // →   at main
}
```

Observă tipul de return `Nothing` din Kotlin: o funcție care **doar** aruncă o excepție nu întoarce niciodată normal, iar compilatorul folosește această informație ca să știe că după apelul ei codul nu mai continuă.

### 3.2 Ierarhia excepțiilor de pe JVM

Toate erorile de pe JVM moștenesc clasa `Throwable`. Ea are două ramuri: `Error` (probleme grave ale mașinii virtuale, dar și `AssertionError`, aruncată de aserțiunile din teste) și `Exception`. Din `Exception` coboară `RuntimeException`, mama tuturor excepțiilor *unchecked*.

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

![Fig. 6 — Ierarhia excepțiilor de pe JVM, din perspectiva unui tester](/images/sessions/java-kotlin-for-testing/jk_s3/fig06_hierarchy.png)

*Fig. 6 — Ierarhia excepțiilor de pe JVM, din perspectiva unui tester:*
- **`Error`:** nu se prinde în codul de producție (`OutOfMemoryError`, `StackOverflowError`); `AssertionError` este aici, și asta contează enorm în teste (vezi 3.9).
- **Checked (portocaliu):** `IOException`, `TimeoutException` și restul subclaselor directe ale lui `Exception`; în Java trebuie tratate sau declarate.
- **Unchecked (albastru):** tot ce moștenește `RuntimeException`; compilatorul nu te obligă la nimic.

### 3.3 Excepțiile verificate: Java te obligă, Kotlin te lasă

În Java, o metodă care poate arunca o excepție *checked* trebuie să o declare cu `throws`, iar cine o apelează trebuie fie să o prindă, fie să o declare mai departe. Altfel, codul **nu compilează**:

```java
// ❌ nu compilează
import java.io.IOException;

class Main {
    static String readTestData(String file) throws IOException {
        if (file.isEmpty()) throw new IOException("Fișier lipsă");
        return "{\"user\":\"ana\"}";
    }

    public static void main(String[] args) {
        // nici prinsă, nici declarată:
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

Kotlin a renunțat complet la excepțiile verificate. Același cod compilează fără `throws` și fără `try`. Echipa Kotlin a argumentat că, în proiecte mari, excepțiile verificate duc des la blocuri `catch` goale, scrise doar ca să tacă compilatorul, ceea ce e mai rău decât lipsa lor. Pentru codul Java care apelează funcții Kotlin există adnotarea `@Throws`, care adaugă declarația `throws` în bytecode:

```kotlin
import java.io.IOException

@Throws(IOException::class)       // doar pentru apelanții din Java
fun readTestData(file: String): String {
    if (file.isEmpty()) throw IOException("Fișier lipsă")
    return """{"user":"ana"}"""
}

fun main() {
    println(readTestData("users.json"))   // compilează fără try/throws
    // → {"user":"ana"}
}
```

![Fig. 7 — Excepțiile verificate în Java și în Kotlin](/images/sessions/java-kotlin-for-testing/jk_s3/fig07_checked.png)

*Fig. 7 — Excepțiile verificate în Java și în Kotlin:*
- **Java:** compilatorul verifică lanțul de apeluri; fiecare nivel tratează excepția sau o declară cu `throws`.
- **Kotlin:** nicio verificare la compilare; responsabilitatea e a ta (și a testelor tale).
- **Granița Java–Kotlin:** `@Throws` face ca o funcție Kotlin să „arate” corect pentru codul Java.

### 3.4 `try`, `catch`, `finally` și blocurile multi-catch

Blocul `finally` rulează **întotdeauna**: după succes, după o excepție prinsă și chiar după una neprinsă. Este locul pentru curățenie: închiderea unei conexiuni, ștergerea datelor de test, oprirea unui cronometru. Java permite prinderea mai multor tipuri într-un singur `catch`, cu `|`.

```java
class Main {
    static double parseBalance(String raw, int userId) {
        try {
            if (raw == null)
                throw new IllegalStateException("câmpul balance lipsește");
            return Double.parseDouble(raw);
        } catch (NumberFormatException | IllegalStateException e) {
            System.out.println("[EROARE] user " + userId + ": "
                + e.getMessage());
            return 0.0;
        } finally {
            System.out.println("[CLEANUP] interogarea pentru user "
                + userId + " închisă");
        }
    }

    public static void main(String[] args) {
        System.out.println(parseBalance("1250.5", 1));
        System.out.println(parseBalance("N/A", 2));
        System.out.println(parseBalance(null, 3));
        // → [CLEANUP] interogarea pentru user 1 închisă
        // → 1250.5
        // → [EROARE] user 2: For input string: "N/A"
        // → [CLEANUP] interogarea pentru user 2 închisă
        // → 0.0
        // → [EROARE] user 3: câmpul balance lipsește
        // → [CLEANUP] interogarea pentru user 3 închisă
        // → 0.0
    }
}
```

Observă ordinea din prima pereche de linii: `finally` rulează **înainte** ca valoarea să ajungă înapoi în `main`, deci mesajul de curățenie apare înaintea lui `1250.5`.

În Kotlin, `try` este o **expresie**: are o valoare, pe care o poți atribui direct.

```kotlin
fun parseBalance(raw: String?, userId: Int): Double = try {
    checkNotNull(raw) { "câmpul balance lipsește" }.toDouble()
} catch (e: NumberFormatException) {
    println("[EROARE] user $userId: ${e.message}"); 0.0
} catch (e: IllegalStateException) {
    println("[EROARE] user $userId: ${e.message}"); 0.0
} finally {
    println("[CLEANUP] interogarea pentru user $userId închisă")
}

fun main() {
    println(parseBalance("1250.5", 1))
    println(parseBalance("N/A", 2))
    println(parseBalance(null, 3))
    // → [CLEANUP] interogarea pentru user 1 închisă
    // → 1250.5
    // → [EROARE] user 2: For input string: "N/A"
    // → [CLEANUP] interogarea pentru user 2 închisă
    // → 0.0
    // → [EROARE] user 3: câmpul balance lipsește
    // → [CLEANUP] interogarea pentru user 3 închisă
    // → 0.0
}
```

![Fig. 8 — Cele trei drumuri prin `try`, `catch` și `finally`](/images/sessions/java-kotlin-for-testing/jk_s3/fig08_try_flow.png)

*Fig. 8 — Cele trei drumuri prin `try`, `catch` și `finally`:*
- **Succes:** `try` → `finally` → valoarea ajunge la apelant.
- **Excepție prinsă:** `try` (întrerupt) → `catch` → `finally` → valoarea din `catch`.
- **Excepție neprinsă:** `try` (întrerupt) → `finally` → excepția continuă în sus, spre apelant.

#### 💡 Analogia QualiAdept: „Plasa de siguranță a trapezistului”

Un număr de trapez are trei elemente: săritura (`try`), plasa de dedesubt (`catch`) și echipa care strânge echipamentul după spectacol, indiferent cum a mers (`finally`). Plasa trebuie să fie exact sub săritura pentru care a fost gândită: o plasă întinsă peste toată arena (un `catch (Exception e)` pus oriunde) prinde și lucruri care ar fi trebuit să cadă, ca să le vadă cineva.

![Foto 2 — Plasa de siguranță de sub un trapez](/images/sessions/java-kotlin-for-testing/photos/jk_s3_safety_net.jpg)

*Foto 2 — Plasa de siguranță de sub un trapez, la o școală de trapez: prinde exact căderea pentru care a fost întinsă. Sursa: edenpictures, Flickr (via Openverse), licență CC BY 2.0*

### 3.5 Aruncă tu excepția: `throw`, `require`, `check` și excepții proprii

Codul de test bun **eșuează devreme și clar**. În Java, validezi argumentele cu `if` + `throw` sau cu `Objects.requireNonNull`. Kotlin are funcții dedicate: `require` (argumente greșite, aruncă `IllegalArgumentException`), `check` (stare greșită, aruncă `IllegalStateException`), `requireNotNull` și `error("mesaj")`.

```java
import java.util.Objects;

class Main {
    static int addToCart(String sku, int qty) {
        Objects.requireNonNull(sku, "sku nu poate fi null");
        if (qty <= 0)
            throw new IllegalArgumentException(
                "Cantitate invalidă (trebuie > 0): " + qty);
        return qty;
    }

    public static void main(String[] args) {
        try { addToCart("LAPTOP-01", 0); }
        catch (IllegalArgumentException e) { System.out.println(e); }
        try { addToCart(null, 1); }
        catch (NullPointerException e) { System.out.println(e.getMessage()); }
        // → java.lang.IllegalArgumentException: Cantitate invalidă (trebuie > 0): 0
        // → sku nu poate fi null
    }
}
```

```kotlin
fun addToCart(sku: String?, qty: Int): Int {
    requireNotNull(sku) { "sku nu poate fi null" }
    require(qty > 0) { "Cantitate invalidă (trebuie > 0): $qty" }
    return qty
}

fun main() {
    runCatching { addToCart("LAPTOP-01", 0) }.onFailure { println(it) }
    runCatching { addToCart(null, 1) }.onFailure { println(it.message) }
    // → java.lang.IllegalArgumentException: Cantitate invalidă (trebuie > 0): 0
    // → sku nu poate fi null
}
```

Într-un framework de testare merită să ai **excepții proprii**, care spun din nume a cui e problema. Trei categorii acoperă aproape tot:

| Categorie | Exemplu de excepție | Ce înseamnă pentru echipă |
|---|---|---|
| Defect în aplicație | `AssertionError` | Bug: se raportează în Jira |
| Mediu indisponibil | `EnvironmentUnavailableException` | Nu e bug: se repornește mediul, se reia rularea |
| Date de test greșite | `TestDataException` | Problema e în test: se corectează fișierul de date |

```java
class Main {
    static class EnvironmentUnavailableException extends RuntimeException {
        EnvironmentUnavailableException(String env, int status) {
            super("Mediul " + env + " este indisponibil (HTTP "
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
                System.out.println(status + " → mediu disponibil");
            } catch (EnvironmentUnavailableException e) {
                System.out.println(status + " → " + e.getMessage());
            }
        }
        // → 200 → mediu disponibil
        // → 503 → Mediul UAT este indisponibil (HTTP 503)
    }
}
```

```kotlin
class EnvironmentUnavailableException(env: String, status: Int) :
    RuntimeException("Mediul $env este indisponibil (HTTP $status)")

fun ensureEnvironment(env: String, healthStatus: Int) {
    if (healthStatus in setOf(502, 503))
        throw EnvironmentUnavailableException(env, healthStatus)
}

fun main() {
    for (status in listOf(200, 503)) {
        try {
            ensureEnvironment("UAT", status)
            println("$status → mediu disponibil")
        } catch (e: EnvironmentUnavailableException) {
            println("$status → ${e.message}")
        }
    }
    // → 200 → mediu disponibil
    // → 503 → Mediul UAT este indisponibil (HTTP 503)
}
```

### 3.6 Păstrează cauza: înlănțuirea excepțiilor

Când transformi o excepție tehnică într-una cu sens pentru test, **păstrează-o pe cea originală** ca *cauză* (al doilea argument al constructorului). Altfel, pierzi exact informația care îți spune ce s-a întâmplat de fapt.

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
                "Cantitatea '" + raw + "' din fișier nu e un număr", e);
        }
    }

    public static void main(String[] args) {
        try {
            parseQuantity("doi");
        } catch (TestDataException e) {
            System.out.println(e.getMessage());
            Throwable cause = e.getCause();
            System.out.println("cauza: " + cause.getClass().getSimpleName());
        }
        // → Cantitatea 'doi' din fișier nu e un număr
        // → cauza: NumberFormatException
    }
}
```

```kotlin
class TestDataException(msg: String, cause: Throwable? = null) :
    RuntimeException(msg, cause)

fun parseQuantity(raw: String): Int = try {
    raw.toInt()
} catch (e: NumberFormatException) {
    throw TestDataException("Cantitatea '$raw' din fișier nu e un număr", e)
}

fun main() {
    try {
        parseQuantity("doi")
    } catch (e: TestDataException) {
        println(e.message)
        println("cauza: ${e.cause?.javaClass?.simpleName}")
    }
    // → Cantitatea 'doi' din fișier nu e un număr
    // → cauza: NumberFormatException
}
```

### 3.7 Resursele care trebuie închise: try-with-resources și `use {}`

Conexiunile la baza de date, fișierele și sesiunile de browser trebuie **închise**, chiar dacă testul pică la jumătate. Java are *try-with-resources*: tot ce declari în parantezele lui `try` și implementează `AutoCloseable` se închide automat, în ordine inversă deschiderii. Kotlin face același lucru cu funcția `use { }`.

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
                throw new IllegalStateException("interogare interzisă");
            return "3 rânduri";
        }
        @Override public void close() { System.out.println("close " + name); }
    }

    public static void main(String[] args) {
        try (FakeConnection db = new FakeConnection("db");
             FakeConnection cache = new FakeConnection("cache")) {
            System.out.println(db.query("SELECT * FROM users"));
            db.query("DROP TABLE users");
        } catch (IllegalStateException e) {
            System.out.println("eroare: " + e.getMessage());
        }
        // → open db
        // → open cache
        // → 3 rânduri
        // → close cache
        // → close db
        // → eroare: interogare interzisă
    }
}
```

```kotlin
class FakeConnection(private val name: String) : AutoCloseable {
    init { println("open $name") }
    fun query(sql: String): String {
        check(!sql.contains("DROP")) { "interogare interzisă" }
        return "3 rânduri"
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
        println("eroare: ${e.message}")
    }
    // → open db
    // → open cache
    // → 3 rânduri
    // → close cache
    // → close db
    // → eroare: interogare interzisă
}
```

![Fig. 9 — Ciclul de viață al unei resurse: deschidere, folosire, închidere garantată](/images/sessions/java-kotlin-for-testing/jk_s3/fig09_resources.png)

*Fig. 9 — Ciclul de viață al unei resurse: deschidere, folosire, închidere garantată:*
- **Ordinea închiderii:** inversă ordinii deschiderii (ultima resursă deschisă se închide prima).
- **Momentul:** resursele se închid *înainte* să ruleze blocul `catch`.
- **Excepții suprimate:** dacă și `close()` aruncă o excepție, ea nu o înlocuiește pe cea principală, ci se atașează la ea și o găsești cu `getSuppressed()`.

### 3.8 Erori ca valori: `Result` în Kotlin și tipurile sigilate din Java 21

Uneori nu vrei ca o eroare să „sară” prin stivă, ci să o tratezi ca pe un rezultat normal, de exemplu când validezi 500 de rânduri dintr-un fișier de date și vrei raportul complet, nu oprirea la primul rând greșit. Kotlin are `runCatching`, care întoarce un `Result<T>`. În Java 21 poți modela același lucru cu o **interfață sigilată** (`sealed`) și două `record`-uri, iar `switch` cu *pattern matching* te obligă să tratezi ambele cazuri.

```java
import java.util.List;

class Main {
    sealed interface Parsed permits Ok, Err {}
    record Ok(int value) implements Parsed {}
    record Err(String input, String reason) implements Parsed {}

    static Parsed parse(String s) {
        try { return new Ok(Integer.parseInt(s.trim())); }
        catch (NumberFormatException e) { return new Err(s, "nu e un număr"); }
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
        // → ERR 'abc': nu e un număr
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
            onFailure = { "ERR '$input': nu e un număr" }
        )
        println(line)
    }
    val valid = results.mapNotNull { it.second.getOrNull() }
    println("valide: $valid")
    // → OK  42
    // → OK  7
    // → ERR 'abc': nu e un număr
    // → valide: [42, 7]
}
```

![Fig. 10 — Eroarea ca valoare: cele două ramuri ale unui rezultat](/images/sessions/java-kotlin-for-testing/jk_s3/fig10_result.png)

*Fig. 10 — Eroarea ca valoare: cele două ramuri ale unui rezultat:*
- **Java 21:** `sealed interface` + `record` + `switch` exhaustiv; dacă adaugi un al treilea caz, compilatorul îți arată fiecare `switch` care nu îl tratează.
- **Kotlin:** `Result<T>` cu `fold`, `getOrNull`, `getOrElse`, `onFailure`.
- **Când îl folosești:** la validări „în masă” și la parsare, unde vrei toate erorile, nu doar prima.

### 3.9 Capcana testerului: `catch (Exception e)` nu prinde `AssertionError`

Aserțiunile din JUnit, AssertJ sau Kotest aruncă `AssertionError` (sau o subclasă a ei). Cum ai văzut în Fig. 6, `AssertionError` moștenește `Error`, **nu** `Exception`. Consecința: un helper care „prinde orice excepție” nu va prinde un test picat. Adesea e exact ce vrei (testul trebuie să pice), dar uneori programatorii se miră de ce „blocul meu catch nu a rulat”:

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
                System.out.println("prins ca Exception");      // NU rulează
            }
        } catch (Throwable t) {
            System.out.println("a trecut de catch (Exception): "
                + t.getClass().getSimpleName());
        }
        // → a trecut de catch (Exception): AssertionError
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
            println("prins ca Exception")                      // NU rulează
        }
    } catch (t: Throwable) {
        println("a trecut de catch (Exception): ${t.javaClass.simpleName}")
    }
    // → a trecut de catch (Exception): AssertionError
    // Atenție: runCatching prinde Throwable, deci prinde și AssertionError!
    println(runCatching { assertStatus(200, 500) }.isFailure)  // → true
}
```

Ultima linie ascunde o capcană reală: `runCatching` din Kotlin prinde **orice** `Throwable`, inclusiv aserțiunile picate. Dacă împachetezi o aserțiune în `runCatching` și ignori rezultatul, testul va trece întotdeauna.

#### 🕵️ Ochiul de Tester: niciodată un `catch` gol în codul de test

Cel mai periculos bloc de cod dintr-un framework de testare are trei linii: `try { ... } catch (Exception e) { }`. Testul devine verde pentru că eroarea a fost înghițită, nu pentru că aplicația funcționează. Regula QualiAdept: un `catch` din codul de test fie **re-aruncă** excepția (eventual împachetată, cu cauza păstrată), fie **înregistrează** clar ce s-a întâmplat și marchează testul ca eșuat sau sărit. Niciodată nu „tace”.

#### 🧪 Exercițiu de reflexie

Ia un helper din framework-ul tău care deschide o conexiune (la DB, la browser, la un fișier). Ce se întâmplă cu conexiunea dacă testul pică la mijloc? Rescrie-l, în minte, cu try-with-resources în Java și cu `use {}` în Kotlin. Apoi gândește-te: ce excepții ar trebui să fie *checked* în API-ul tău, dacă ai scrie doar în Java?


---

### ⚡ Mini-Lab Cap. 3: Clasificare Excepții JVM (classifyErrorType)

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

## **Capitolul 4: Reziliență în Teste: Retry, Backoff și Timeout 🔁**

**🧠 Perspectivă**

În cursul de QA Manual am vorbit despre testele „flaky”: trec uneori, pică alteori, fără nicio schimbare în cod. Pe JVM, aproape fiecare framework (JUnit, TestNG, Selenium, Playwright, RestAssured) are mecanisme de reîncercare, iar Selenium și Playwright au așteptări inteligente. Ca să le folosești corect, trebuie să știi cum funcționează un retry: ce reîncearcă, de câte ori, cu ce pauză și, mai ales, **ce nu trebuie reîncercat niciodată**.

### 4.1 Instabilitate vs. defect: ce are voie să fie reîncercat

Un retry este justificat când eroarea e **tranzitorie**: o pagină încă se încarcă, un serviciu răspunde cu 503 câteva secunde, o conexiune s-a resetat. Un retry este greșit când eroarea e **deterministă**: un buton care lipsește din pagină, un calcul greșit, o aserțiune picată. Reîncercarea unui defect nu îl repară, doar îl ascunde și face rularea mai lentă.

| Eroare | Tranzitorie? | Reîncerci? |
|---|---|---|
| HTTP 503 / 429, conexiune resetată | Da | Da, cu backoff |
| Elementul încă nu e vizibil | Da (sincronizare) | Da, cu așteptare explicită |
| `AssertionError`: total greșit | Nu | Nu, niciodată |
| HTTP 400 / 404 / 401 | Nu | Nu (problema e în cerere sau în date) |

### 4.2 Un retry simplu, cu limită

Iată un buton „instabil” simulat: primele două click-uri eșuează, al treilea reușește. Funcția `retry` primește acțiunea ca lambda și o reîncearcă de un număr limitat de ori.

```java
import java.util.function.Supplier;

class Main {
    static int clicks = 0;
    static String clickFlakyButton() {
        clicks++;
        if (clicks < 3)
            throw new IllegalStateException("element not interactable");
        return "comandă trimisă";
    }

    static <T> T retry(int times, Supplier<T> action) {
        RuntimeException last = null;
        for (int attempt = 1; attempt <= times; attempt++) {
            try {
                return action.get();
            } catch (RuntimeException e) {
                last = e;
                System.out.println("Încercarea " + attempt + "/" + times
                    + " a eșuat: " + e.getMessage());
            }
        }
        throw last;
    }

    public static void main(String[] args) {
        System.out.println(retry(3, Main::clickFlakyButton));
        // → Încercarea 1/3 a eșuat: element not interactable
        // → Încercarea 2/3 a eșuat: element not interactable
        // → comandă trimisă
    }
}
```

```kotlin
var clicks = 0
fun clickFlakyButton(): String {
    clicks++
    check(clicks >= 3) { "element not interactable" }
    return "comandă trimisă"
}

fun <T> retry(times: Int = 3, action: () -> T): T {
    var last: Exception? = null
    repeat(times) { i ->
        try {
            return action()
        } catch (e: Exception) {
            last = e
            println("Încercarea ${i + 1}/$times a eșuat: ${e.message}")
        }
    }
    throw last!!
}

fun main() {
    println(retry { clickFlakyButton() })
    // → Încercarea 1/3 a eșuat: element not interactable
    // → Încercarea 2/3 a eșuat: element not interactable
    // → comandă trimisă
}
```

Observă `return action()` din interiorul lui `repeat { }` în Kotlin: pentru că `repeat` este o funcție *inline*, `return` iese direct din `retry`, nu doar din lambda. Aceasta se numește *non-local return* și este unul dintre motivele pentru care funcțiile de ordin superior din Kotlin arată ca niște instrucțiuni native.

Atenție la Java: varianta de mai sus prinde `RuntimeException`, deci **nu** prinde `AssertionError`. E exact comportamentul dorit (vezi 4.1). Varianta Kotlin prinde `Exception`, din același motiv.

### 4.3 Backoff exponențial cu jitter

Dacă toți clienții reîncearcă **imediat** și **în același timp**, transformă o problemă mică într-una mare: serverul abia revenit primește de trei ori mai mult trafic decât înainte. Soluția standard este *backoff exponențial cu jitter*: pauza se dublează la fiecare încercare (100 ms, 200 ms, 400 ms...), are o limită maximă și primește o componentă aleatorie, ca clienții să nu se sincronizeze.

```java
import java.util.Random;

class Main {
    static long delayMs(int attempt, long baseMs, long capMs, Random rnd) {
        // exponențial: 100, 200, 400... plafonat la capMs
        long exp = Math.min(capMs, baseMs * (1L << attempt));
        // jitter: o valoare aleatorie între exp/2 și exp
        return exp / 2 + rnd.nextInt((int) (exp / 2) + 1);
    }

    public static void main(String[] args) {
        Random rnd = new Random(42);      // seed fix: rezultat reproductibil
        for (int attempt = 0; attempt < 6; attempt++) {
            long d = delayMs(attempt, 100, 2000, rnd);
            System.out.println("încercarea " + (attempt + 1)
                + ": pauză " + d + " ms");
        }
        // → încercarea 1: pauză 76 ms
        // → încercarea 2: pauză 159 ms
        // → încercarea 3: pauză 290 ms
        // → încercarea 4: pauză 554 ms
        // → încercarea 5: pauză 1493 ms
        // → încercarea 6: pauză 1459 ms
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
    val rnd = Random(42)       // același java.util.Random, același seed
    for (attempt in 0 until 6) {
        val d = delayMs(attempt, rnd)
        println("încercarea ${attempt + 1}: pauză $d ms")
    }
    // → încercarea 1: pauză 76 ms
    // → încercarea 2: pauză 159 ms
    // → încercarea 3: pauză 290 ms
    // → încercarea 4: pauză 554 ms
    // → încercarea 5: pauză 1493 ms
    // → încercarea 6: pauză 1459 ms
}
```

> 💡 Știai că? Pentru că ambele programe folosesc aceeași clasă `java.util.Random` cu același *seed*, Java și Kotlin produc exact aceleași numere. Un seed fix în teste face rezultatele „aleatorii” reproductibile, deci depanabile.

![Fig. 11 — Pauzele unui retry cu backoff exponențial și jitter](/images/sessions/java-kotlin-for-testing/jk_s3/fig11_backoff.png)

*Fig. 11 — Pauzele unui retry cu backoff exponențial și jitter:*
- **Linia punctată:** pauza exponențială fără jitter (100, 200, 400 ms...), plafonată la 2000 ms.
- **Barele:** pauza efectivă, aleasă aleator între jumătatea și valoarea întreagă a pauzei exponențiale.
- **De ce contează:** o mie de clienți nu mai lovesc serverul toți în aceeași milisecundă.

### 4.4 Reîncearcă doar ce merită: filtrul `retryOn`

Un retry profesionist primește și o regulă: **ce** excepții sunt tranzitorii. Restul trec mai departe imediat, fără nicio reîncercare.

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
                System.out.println("tranzitoriu, reîncerc: " + e.getMessage());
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
                throw new IllegalArgumentException("HTTP 400: email invalid");
            });
        } catch (IllegalArgumentException e) {
            System.out.println("fără retry: " + e.getMessage());
        }
        // → tranzitoriu, reîncerc: HTTP 503
        // → HTTP 200
        // → fără retry: HTTP 400: email invalid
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
            println("tranzitoriu, reîncerc: ${e.message}")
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
            throw IllegalArgumentException("HTTP 400: email invalid")
        }
    } catch (e: IllegalArgumentException) {
        println("fără retry: ${e.message}")
    }
    // → tranzitoriu, reîncerc: HTTP 503
    // → HTTP 200
    // → fără retry: HTTP 400: email invalid
}
```

### 4.5 Termenul-limită total: așteptarea cu ceas fals

Pe lângă numărul de încercări, un test are nevoie de un **termen-limită** total: „aștept cel mult 2 secunde ca elementul să devină vizibil”. Ca să testăm această logică rapid și determinist, nu folosim ceasul real, ci un **ceas fals** (fake clock), al cărui timp îl avansăm noi. Este o tehnică de bază în testarea codului care depinde de timp.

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
        long visibleAt = 700;               // elementul apare după 700 ms
        boolean ok = waitUntil(() -> clock.now >= visibleAt, 2000, 250, clock);
        System.out.println(ok + " la t=" + clock.now + " ms");
        FakeClock clock2 = new FakeClock();
        boolean late = waitUntil(() -> clock2.now >= 5000, 2000, 250, clock2);
        System.out.println(late + " la t=" + clock2.now + " ms");
        // → true la t=750 ms
        // → false la t=2250 ms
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
    println("$ok la t=${clock.now} ms")
    val clock2 = FakeClock()
    val late = waitUntil(2000, 250, clock2) { clock2.now >= 5000 }
    println("$late la t=${clock2.now} ms")
    // → true la t=750 ms
    // → false la t=2250 ms
}
```

Exact acest model stă în spatele lui `WebDriverWait` din Selenium (Sesiunea 7) și al așteptărilor automate din Playwright: o condiție, un termen-limită și un interval de verificare.

#### 💡 Analogia QualiAdept: „Sunatul la ușa vecinului”

Suni la ușă și nu răspunde nimeni. Suni din nou după câteva secunde (retry). Dacă tot nu răspunde, aștepți mai mult înainte să suni a treia oară (backoff). După un timp renunți și lași un bilet (termenul-limită). Dar dacă pe ușă scrie „Mutat. Adresă nouă: ...”, nu mai suni deloc: asta e o eroare deterministă, iar insistența nu schimbă nimic.

#### 🕵️ Ochiul de Tester: un retry care nu se vede este un bug ascuns

Orice reîncercare trebuie să lase urme: în log, în raportul Allure, într-o metrică „număr de retry-uri pe test”. Un test care trece mereu „la a treia încercare” nu este verde, este bolnav, și arată adesea o problemă reală de performanță sau de sincronizare. Echipele mature țin o listă de teste „în carantină” și tratează creșterea numărului de retry-uri ca pe un semnal de alarmă, nu ca pe un succes.

#### 🧪 Exercițiu de reflexie

Uită-te la configurația de retry din proiectul tău (de exemplu `retries` în Playwright, `rerunFailingTestsCount` în Maven Surefire sau un `RetryAnalyzer` în TestNG). Câte reîncercări sunt permise? Se raportează undeva testele care au trecut doar după un retry? Ce ai schimba după ce ai citit acest capitol?


---

### ⚡ Mini-Lab Cap. 4: Backoff Exponențial Plafonat (computeBackoffMs)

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

## **Capitolul 5: Funcțiile de Extensie din Kotlin (și Echivalentul din Java) 🧩**

**🧠 Perspectivă**

În Sesiunea 2 ai folosit funcții precum `.filter`, `.associateBy` sau `.groupBy` pe liste Kotlin. Surpriza: multe dintre ele **nu** sunt metode ale clasei `List`, ci *funcții de extensie* scrise de echipa Kotlin în biblioteca standard. Acum învățăm să scriem propriile extensii: o aserțiune fluentă de tipul `loginButton.shouldBeVisible()`, care se citește ca o propoziție, exact stilul pe care îl vei întâlni în Kotest și în Selenide.

### 5.1 Ce este o funcție de extensie

O funcție de extensie „adaugă” o metodă unei clase existente **fără să o modifici și fără moștenire**. Scrii `fun TipulExtins.numeFunctie()`, iar în corpul ei `this` este obiectul pe care a fost apelată. Java nu are acest mecanism; echivalentul clasic este o metodă `static` într-o clasă utilitară.

```java
class Main {
    // Java: o clasă utilitară cu metode statice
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
// Kotlin: o extensie pe String; „this” este șirul pe care o apelezi
fun String.toSlug(): String =
    trim().lowercase().replace(Regex("[^a-z0-9]+"), "-").trim('-')

fun main() {
    println("  Test Login Admin! ".toSlug()) // → test-login-admin
}
```

Diferența nu e doar estetică. `Strings.toSlug(s)` se citește „din interior spre exterior”, iar când înlănțuiești trei astfel de apeluri, devine `c(b(a(x)))`. Extensiile se înlănțuiesc natural, de la stânga la dreapta: `x.a().b().c()`.

### 5.2 Aserțiuni fluente pe un element de pagină

Construim un element de pagină **fals** (fără browser), cu un nume, un text și o stare de vizibilitate, și scriem două extensii: `shouldBeVisible()` și `shouldHaveText(...)`. Fiecare întoarce elementul, ca să le poți înlănțui.

```kotlin
data class FakeElement(
    val locator: String,
    val text: String,
    val visible: Boolean,
)

fun FakeElement.shouldBeVisible(): FakeElement {
    if (!visible) throw AssertionError("Elementul $locator nu este vizibil")
    return this
}

fun FakeElement.shouldHaveText(expected: String): FakeElement {
    val actual = text.trim()
    if (actual != expected)
        throw AssertionError(
            "Elementul $locator: așteptat '$expected', găsit '$actual'")
    return this
}

fun main() {
    val login = FakeElement("button#login", " Autentificare ", visible = true)
    login.shouldBeVisible().shouldHaveText("Autentificare")
    println("OK: ${login.locator}")
    // → OK: button#login

    val error = FakeElement("div.error", "", visible = false)
    try {
        error.shouldBeVisible()
    } catch (e: AssertionError) {
        println(e.message)
    }
    // → Elementul div.error nu este vizibil
}
```

În Java obții același stil de citire cu o clasă-„învelitoare” (*wrapper*) și metode care întorc `this`. Este exact modelul AssertJ (`assertThat(x).isEqualTo(...)`):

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
                throw new AssertionError("Elementul " + el.locator()
                    + " nu este vizibil");
            return this;
        }
        ElementAssert hasText(String expected) {
            String actual = el.text().trim();
            if (!actual.equals(expected))
                throw new AssertionError("Elementul " + el.locator()
                    + ": așteptat '" + expected + "', găsit '" + actual + "'");
            return this;
        }
    }

    public static void main(String[] args) {
        FakeElement login =
            new FakeElement("button#login", " Autentificare ", true);
        ElementAssert.assertThat(login).isVisible().hasText("Autentificare");
        System.out.println("OK: " + login.locator());
        // → OK: button#login

        FakeElement error = new FakeElement("div.error", "", false);
        try { ElementAssert.assertThat(error).isVisible(); }
        catch (AssertionError e) { System.out.println(e.getMessage()); }
        // → Elementul div.error nu este vizibil
    }
}
```

![Fig. 12 — Același stil fluent, două mecanisme: extensie în Kotlin, wrapper în Java](/images/sessions/java-kotlin-for-testing/jk_s3/fig12_fluent.png)

*Fig. 12 — Același stil fluent, două mecanisme: extensie în Kotlin, wrapper în Java:*
- **Kotlin:** funcțiile se „lipesc” direct de `FakeElement` (sau, mai târziu, de `WebElement` din Selenium).
- **Java:** obiectul e împachetat într-un `ElementAssert`, care oferă metodele fluente.
- **În ambele cazuri:** fiecare metodă întoarce un obiect pe care se poate apela următoarea verificare.

### 5.3 Extensii pe tipuri nullable și proprietăți de extensie

Poți extinde și un tip care acceptă `null` (`String?`), iar atunci extensia se poate apela chiar și pe `null`. Poți declara și **proprietăți** de extensie, calculate (fără câmp propriu).

```kotlin
fun String?.orDash(): String = if (isNullOrBlank()) "—" else this

val Int.isServerError: Boolean get() = this in 500..599
val Int.isClientError: Boolean get() = this in 400..499

fun main() {
    val middleName: String? = null
    println("Nume: Ana ${middleName.orDash()} Pop")   // → Nume: Ana — Pop
    println(503.isServerError)                        // → true
    println(404.isClientError)                        // → true
    println(listOf(200, 404, 500, 503).count { it.isServerError })  // → 2
}
```

### 5.4 Limita importantă: extensiile sunt rezolvate static

O extensie **nu** modifică clasa și nu participă la polimorfism. Compilatorul alege extensia după **tipul declarat** al variabilei, nu după tipul real al obiectului. Iar dacă o clasă are deja o metodă membră cu același nume, metoda membră câștigă întotdeauna.

```kotlin
open class Page { open fun name() = "Page" }
class LoginPage : Page() { override fun name() = "LoginPage" }

fun Page.describe() = "extensia pentru Page"
fun LoginPage.describe() = "extensia pentru LoginPage"

fun main() {
    // tip declarat: Page, obiect real: LoginPage
    val page: Page = LoginPage()
    println(page.name())        // metodă membră: aleasă la rulare
    // → LoginPage
    println(page.describe())    // extensie: aleasă la compilare
    // → extensia pentru Page
}
```

![Fig. 13 — Membrii sunt aleși la rulare, extensiile la compilare](/images/sessions/java-kotlin-for-testing/jk_s3/fig13_static_dispatch.png)

*Fig. 13 — Membrii sunt aleși la rulare, extensiile la compilare:*
- **`name()`:** metodă membră `open`; JVM-ul alege implementarea după obiectul real (`LoginPage`).
- **`describe()`:** extensie; compilatorul alege după tipul variabilei (`Page`), înainte să ruleze programul.
- **Concluzie practică:** nu folosi extensii acolo unde ai nevoie de comportament diferit pe subclase; pentru asta există metodele `open` și `override` (Sesiunea 4).

![Foto 3 — Un briceag elvețian](/images/sessions/java-kotlin-for-testing/photos/jk_s3_swiss_knife.jpg)

*Foto 3 — Briceagul elvețian: unelte noi, atașate aceluiași mâner, fără să schimbi mânerul. Sursa: Jonas Bergsten, Wikimedia Commons, licență domeniu public*

#### 💡 Analogia QualiAdept: „Husa cu buzunar pentru card”

O funcție de extensie seamănă cu o husă de telefon care are un buzunar pentru card. Telefonul nu a fost modificat (nimeni nu i-a deschis carcasa), dar acum „poate” ține un card. Dacă îl scoți din husă și îl dai altcuiva, buzunarul nu mai există. La fel, extensia există doar acolo unde e importată: nu schimbă clasa, doar felul în care o folosești tu.

#### 🕵️ Ochiul de Tester: mesajul de eroare face jumătate din aserțiune

`shouldBeVisible()` e utilă doar dacă mesajul ei spune **ce** element și **ce** s-a așteptat: „Elementul `button#login` nu este vizibil” se triază în zece secunde; „expected true but was false” se triază în zece minute. Încă o regulă: o extensie de aserțiune nu are voie să ascundă în ea o așteptare de 30 de secunde fără să o anunțe în nume (`shouldBeVisibleWithin(5.seconds)` este onest, `shouldBeVisible()` care așteaptă în secret nu este).

#### 🧪 Exercițiu de reflexie

Alege trei verificări pe care le scrii des în teste (de exemplu „statusul e 2xx”, „lista nu e goală”, „textul conține ...”). Cum ar arăta ca extensii Kotlin (`response.shouldBeSuccess()`)? Și cum le-ai oferi colegilor care scriu în Java: ca metode statice sau ca wrapper fluent? Ce variantă se citește mai bine într-un raport de cod (code review)?


---

### ⚡ Mini-Lab Cap. 5: Helper Fluent de Normalizare (normalizeSelector)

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

## **Capitolul 6: Matricea de Decizie QualiAdept 🧭**

**🧠 Perspectivă**

Am parcurs multe unelte într-o singură sesiune. Matricea de mai jos le pune față în față, ca să alegi rapid construcția potrivită când scrii un helper nou de test, în Java sau în Kotlin.

### 6.1 Ce construcție alegi, și când

| Situația din test | ☕ Java 21 | 🟣 Kotlin 2.0 | Recomandarea QualiAdept |
|---|---|---|---|
| Valori implicite pentru parametri | Supraîncărcare sau builder | Parametri impliciți | Kotlin: implicite + numiți; Java: builder peste 3 parametri |
| Număr variabil de valori | `String... tags` | `vararg tags: String` | La apel din tablou: `*tags` în Kotlin |
| Mai multe valori de return | `record` | `data class` + destructurare | Niciodată `Object[]` sau `Map` „la grămadă” |
| Comportament transmis ca parametru | Interfață funcțională | Tip de funcție `(T) -> R` | Trailing lambda pentru pași lizibili |
| Eroare de argument | `IllegalArgumentException` | `require(...)` | Mesaj care include valoarea primită |
| Eroare de stare | `IllegalStateException` | `check(...)` | Spune ce stare era așteptată |
| Resursă care trebuie închisă | try-with-resources | `use { }` | Nicio resursă deschisă fără ele |
| Validare în masă | `sealed interface` + `record` | `runCatching` / `Result` | Colectează toate erorile, nu doar prima |
| Instabilitate tranzitorie | Retry cu `Predicate` | Retry cu `(Throwable) -> Boolean` | Doar erori tranzitorii, cu backoff și log |
| Aserțiuni lizibile | Wrapper fluent (stil AssertJ) | Funcții de extensie | Mesaje cu locator, așteptat și găsit |

### 6.2 Trei întrebări înainte de a scrie un helper nou

1. **Se poate testa fără browser și fără rețea?** Dacă helper-ul primește dependențele ca parametri (un ceas, un element, o acțiune), îl poți testa în câteva milisecunde, cu dubluri (fake-uri), ca în exemplele din acest capitol.
2. **Ce se întâmplă când eșuează?** Scrie mesajul de eroare *înainte* de cod. Dacă nu știi ce mesaj ar trebui să afișeze, încă nu știi ce face funcția.
3. **Cine îl va apela din celălalt limbaj?** Un helper Kotlin folosit din Java are nevoie de `@JvmOverloads` (parametri impliciți), `@Throws` (excepții) și, uneori, `@JvmStatic`. Un helper Java folosit din Kotlin are nevoie de adnotări de nulabilitate (`@Nullable`, `@NotNull`), altfel Kotlin nu știe dacă rezultatul poate fi `null`.

![Fig. 14 — Trei familii de erori în testele automate și reacția potrivită](/images/sessions/java-kotlin-for-testing/jk_s3/fig14_error_families.png)

*Fig. 14 — Trei familii de erori în testele automate și reacția potrivită:*
- **Defect (roșu):** `AssertionError`; testul pică, se deschide un bug.
- **Mediu (portocaliu):** timeout, 503, conexiune resetată; retry limitat, apoi raport „mediu indisponibil”.
- **Date de test (mov):** fișier lipsă, format greșit; testul nu rulează, se corectează datele.

#### 💡 Analogia QualiAdept: „Trusa medicului de gardă”

Medicul de la urgențe nu tratează toți pacienții la fel: întâi îi triază. O fractură (defect) merge la chirurgie, o pană de curent în spital (mediu) se rezolvă de tehnicieni, iar o fișă completată greșit (date) se întoarce la recepție. Un framework de test bun face același triaj automat: fiecare eroare ajunge, prin tipul ei, la oamenii care o pot rezolva.


---

### ⚡ Mini-Lab Cap. 6: Matricea de Decizie Retry (pickRetryPolicy)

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

## **Capitolul 7: 🛡️ The Tester's Eye & AI Guardrails**

**🧠 Perspectivă**

Asistenții AI (GitHub Copilot, ChatGPT, Gemini, JetBrains AI) scriu foarte repede funcții și blocuri `try/catch`. Tocmai aici greșesc des și discret: codul compilează, testele trec, dar erorile sunt înghițite. Rolul tău nu e să scrii mai repede decât AI-ul, ci să **verifici** ce a scris. Mai jos sunt capcanele pe care le vei vedea cel mai des în cod generat pentru teste JVM.

### 7.1 Capcana nr. 1: blocul `catch` care „tace”

```java
// ❌ Generat des de AI: testul nu mai poate pica niciodată
try {
    cartPage.checkout();
    assertEquals(200, response.statusCode());
} catch (Exception e) {
    e.printStackTrace();        // eroarea apare în consolă... și atât
}
```

`printStackTrace()` scrie eroarea în consolă, dar testul continuă și este raportat **verde**. Corect: lași excepția să iasă (testul pică) sau o re-arunci împachetată, cu cauza păstrată.

### 7.2 Capcana nr. 2: `catch (Throwable)` și `runCatching` pe aserțiuni

În Kotlin, `runCatching { assertEquals(...) }` prinde `AssertionError`. Dacă AI-ul îți propune `runCatching { ... }.getOrNull()` în jurul unei verificări, testul devine verde chiar dacă aserțiunea a picat. La fel în Java cu `catch (Throwable t)`. Regula: `Throwable` se prinde doar în codul de infrastructură (un raportor, un runner), niciodată în jurul unei aserțiuni.

### 7.3 Capcana nr. 3: `Thread.sleep` fix și retry fără limită

```kotlin
// ❌ Două probleme într-un singur bloc
while (true) {             // fără limită: poate bloca pipeline-ul ore întregi
    try { return api.getOrder(id) }
    catch (e: Exception) {
        Thread.sleep(5000)          // 5 secunde fixe, fără backoff, fără log
    }
}
```

Corect: număr maxim de încercări, backoff cu jitter, filtrare pe erorile tranzitorii și un log pentru fiecare încercare, exact ca în Capitolul 4. Pentru elemente de pagină, nu `sleep`, ci așteptări explicite (Sesiunea 7).

### 7.4 Capcana nr. 4: pierderea cauzei

Rulează aceeași transformare de excepție în două variante și compară ce rămâne pentru depanare:

```java
class Main {
    static void parse(String raw) { Integer.parseInt(raw); }

    public static void main(String[] args) {
        try {
            try { parse("x1"); }
            catch (NumberFormatException e) {
                throw new RuntimeException(e.getMessage());     // cauza se pierde
            }
        } catch (RuntimeException e) {
            System.out.println("❌ cauza: " + e.getCause());
        }
        try {
            try { parse("x1"); }
            catch (NumberFormatException e) {
                throw new RuntimeException("Date invalide", e); // cauza păstrată
            }
        } catch (RuntimeException e) {
            Throwable cause = e.getCause();
            System.out.println("✅ cauza: " + cause.getClass().getSimpleName());
        }
        // → ❌ cauza: null
        // → ✅ cauza: NumberFormatException
    }
}
```

```kotlin
fun parse(raw: String) { raw.toInt() }

fun main() {
    try {
        try { parse("x1") }
        catch (e: NumberFormatException) {
            throw RuntimeException(e.message)          // cauza se pierde
        }
    } catch (e: RuntimeException) {
        println("❌ cauza: ${e.cause}")
    }
    try {
        try { parse("x1") }
        catch (e: NumberFormatException) {
            throw RuntimeException("Date invalide", e) // cauza păstrată
        }
    } catch (e: RuntimeException) {
        println("✅ cauza: ${e.cause?.javaClass?.simpleName}")
    }
    // → ❌ cauza: null
    // → ✅ cauza: NumberFormatException
}
```

### 7.5 Capcana nr. 5: parametrii ambigui

AI-ul generează frecvent semnături ca `retry(Runnable action, int a, int b)`. La apelul `retry(click, 1000, 3)`, cine mai știe dacă `1000` este numărul de încercări sau pauza? În Kotlin cere parametri numiți (`retry(times = 3, delayMs = 1000)`); în Java, folosește tipuri distincte (`Duration.ofMillis(1000)`) sau un obiect de configurare. Bonusul de la finalul sesiunii (incidentul Amazon S3 din 2017) arată ce se poate întâmpla când un parametru e introdus greșit.

### 7.6 Lista de verificare pentru funcțiile și excepțiile generate de AI

| Verificarea | Întrebarea pe care ți-o pui |
|---|---|
| Blocuri `catch` | Re-aruncă sau raportează? Există vreun `catch` gol sau doar cu `printStackTrace()`? |
| Tipuri prinse | Prinde `Exception`/`Throwable` acolo unde ar trebui un tip concret? |
| Cauza | Excepțiile împachetate primesc excepția originală ca al doilea argument? |
| Resurse | Conexiunile, fișierele și sesiunile sunt închise cu try-with-resources / `use`? |
| Retry | Are limită, backoff, filtru pe erorile tranzitorii și log? |
| Pauze | Există `Thread.sleep` cu valori fixe? Se pot înlocui cu așteptări explicite? |
| Parametri | Sunt două valori de același tip una lângă alta? Se pot confunda? |
| Mesaje | Fiecare eroare spune ce s-a așteptat, ce s-a găsit și unde? |

#### 🕵️ Ochiul de Tester: testează codul de test

Cel mai simplu mod de a verifica un helper generat de AI: îl strici intenționat. Fă acțiunea să arunce o excepție, fă aserțiunea să fie falsă, scoate o resursă. Dacă testul tot trece, helper-ul are o problemă. Această tehnică (introducerea intenționată a unui defect ca să vezi dacă testele îl prind) se numește *mutation testing*, iar provocările din capitolul următor o folosesc: codul de pornire trebuie să **pice** testele de verificare.

#### 🧪 Exercițiu de reflexie

Cere unui asistent AI să-ți scrie „o metodă Java care face retry de 3 ori la un request HTTP”. Trece rezultatul prin lista de la 7.6. Câte dintre cele opt verificări sunt îndeplinite? Ce instrucțiuni ai adăuga în prompt ca să obții de la început varianta bună?


---

### ⚡ Mini-Lab Cap. 7: AI Guardrails Code Audit (auditCatchBlock)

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

## **Capitolul 8: 💻 Laborator Practic: Provocări în Java și Kotlin**

**🧠 Perspectivă**

Acum pui totul cap la cap. Laboratorul are două părți:

- **Provocările 1–4 sunt cele de pe LMS** (`jvm-s3-c1` … `jvm-s3-c4`). Pe platformă scrii doar funcția, iar butonul „Verifică Soluția” rulează testele din tabel. Aici primești exact același cod, împachetat într-un mini-framework de testare (`check(...)`), ca să-l poți rula în orice compilator Java 21 sau Kotlin 2.0: IntelliJ, godbolt.org sau play.kotlinlang.org.
- **Provocările 5–8 sunt provocări offline**, mai bogate, care folosesc lambda-uri, excepții proprii și funcții de extensie, adică exact construcțiile pe care compilatorul simplificat din browser nu le poate rula. Le rezolvi în IntelliJ sau în proiectul Maven al sesiunii.

Rezolvă fiecare provocare de două ori: o dată în ☕ Java, o dată în 🟣 Kotlin. Soluțiile complete sunt în Anexă.

> 💡 Știai că? Codul inițial **trebuie** să pice testele. Am verificat asta pentru fiecare provocare, pe un JVM real: dacă un test ar trece și cu codul neterminat, testul nu ar verifica nimic.

### Provocarea 1: Mecanism de Retry pentru o Acțiune Flaky

**Scenariu:** Butonul „Save” din OrangeHRM răspunde uneori abia la a doua apăsare, din cauza unui spinner. Înainte să ascunzi problema cu un retry, vrei un helper care spune exact la a câta încercare a reușit acțiunea, ca să poți raporta comportamentul flaky.

**Dificultate:** mediu · **Concepte:** funcții cu parametri · parametri impliciți (Kotlin) · return timpuriu · mecanism de retry  
**Material:** Sesiunea 3 – Definirea metodelor și parametri impliciți / numiți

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

### Provocarea 2: Linia de Log pentru Fiecare Retry

**Scenariu:** Când un test trece abia după 2 retry-uri, raportul trebuie să arate asta clar, nu să ascundă instabilitatea. Toate helper-ele de retry din framework vor folosi același format de log, ca să poată fi căutat ușor în CI.

**Dificultate:** ușor · **Concepte:** funcții helper reutilizabile · String templates vs. concatenare · parametri boolean  
**Material:** Sesiunea 3 – Funcții, metode și mesaje de eroare clare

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

### Provocarea 3: Host-ul API în Funcție de Mediu (fără NullPointerException)

**Scenariu:** Suita de API primește mediul din proprietatea de sistem -Denv=... În CI cineva a uitat parametrul, iar framework-ul a căzut cu un NullPointerException criptic în loc de un mesaj clar. Scrii varianta defensivă a funcției.

**Dificultate:** mediu · **Concepte:** programare defensivă (null guard) · switch pe String (Java) · if / else if (Kotlin) · valori de fallback în loc de excepții  
**Material:** Sesiunea 3 – Gestiunea erorilor: excepții vs. valori de fallback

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

### Provocarea 4: Stabil, Flaky sau Picat?

**Scenariu:** Un retry automat poate transforma un bug real într-un test „verde”. Echipa decide ca orice test care trece abia după retry să fie marcat FLAKY în raport și investigat, nu ignorat.

**Dificultate:** mediu · **Concepte:** validarea argumentelor · ordinea condițiilor · clasificarea rezultatelor flaky  
**Material:** Sesiunea 3 – Mecanisme de retry și testele flaky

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

### 8.5 Provocările offline (în IntelliJ sau în proiectul Maven)

Provocările următoare duc ideile din Capitolele 2–5 la nivelul unui framework real. Fiecare are un **cod de pornire** care compilează, dar nu face încă ce trebuie, și **teste de verificare** pe care le lipești în același fișier. Le rulezi, vezi testele picând, apoi completezi codul până când toate trec.

### 8.6 Provocarea 5 (offline): un retry rezilient pentru acțiuni UI instabile

Un buton de plată din aplicația testată răspunde uneori cu „element not interactable” pentru că pagina încă se încarcă. Scrie funcția `retry` care respectă regulile:

1. Rulează acțiunea de cel mult `maxAttempts` ori; dacă `maxAttempts < 1`, aruncă `IllegalArgumentException` cu mesajul „maxAttempts trebuie să fie cel puțin 1”.
2. Reîncearcă **doar** erorile pentru care `retryOn` întoarce `true`. Pentru o eroare nerecuperabilă scrie în log `încercarea N: eroare nerecuperabilă (mesaj)` și o aruncă imediat.
3. După fiecare eșec recuperabil (cu excepția ultimului) scrie `încercarea N a eșuat (mesaj), aștept X ms`, unde X este `baseDelayMs * 2^(N-1)`. Nu dormi cu adevărat: doar notezi pauza (așa testul rulează instant).
4. După ultima încercare eșuată scrie `încercarea N a eșuat (mesaj), renunț` și aruncă ultima eroare.
5. Prinde doar `RuntimeException`: un `AssertionError` nu se reîncearcă niciodată.

```java
// Provocarea 5 – cod de pornire
import java.util.List;
import java.util.function.Predicate;
import java.util.function.Supplier;

class RetryKit {
    static <T> T retry(int maxAttempts, long baseDelayMs,
                       Predicate<Throwable> retryOn,
                       Supplier<T> action, List<String> log) {
        // TODO: implementează regulile 1–5 din enunț
        return action.get();
    }
}
```

```java
// Provocarea 5 – teste de verificare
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

    static class Flaky {               // eșuează de `failures` ori, apoi reușește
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
        test("reușește după 2 eșecuri", () -> {
            List<String> log = new ArrayList<>();
            Flaky f = new Flaky(2, new Transient("timeout"));
            String r = RetryKit.retry(3, 100,
                e -> e instanceof Transient, f::click, log);
            expect(r.equals("OK") && f.calls == 3, "apeluri: " + f.calls);
            expect(log.equals(List.of(
                "încercarea 1 a eșuat (timeout), aștept 100 ms",
                "încercarea 2 a eșuat (timeout), aștept 200 ms")), "log: " + log);
        });
        test("renunță după maxAttempts", () -> {
            List<String> log = new ArrayList<>();
            Flaky f = new Flaky(5, new Transient("timeout"));
            try {
                RetryKit.retry(3, 50, e -> true, f::click, log);
                expect(false, "nu a aruncat nicio excepție");
            } catch (Transient e) {
                expect(f.calls == 3, "apeluri: " + f.calls);
            }
            expect(log.size() == 3
                && log.get(2).equals("încercarea 3 a eșuat (timeout), renunț"),
                "log: " + log);
        });
        test("nu reîncearcă erorile nerecuperabile", () -> {
            List<String> log = new ArrayList<>();
            Flaky f = new Flaky(5, new IllegalArgumentException("HTTP 400"));
            try {
                RetryKit.retry(3, 50, e -> e instanceof Transient, f::click, log);
                expect(false, "nu a aruncat nicio excepție");
            } catch (IllegalArgumentException e) {
                expect(f.calls == 1, "apeluri: " + f.calls);
            }
            expect(log.equals(List.of(
                "încercarea 1: eroare nerecuperabilă (HTTP 400)")),
                "log: " + log);
        });
        test("nu reîncearcă un AssertionError", () -> {
            int[] calls = {0};
            try {
                RetryKit.retry(3, 50, e -> true, () -> {
                    calls[0]++;
                    throw new AssertionError("total greșit");
                }, new ArrayList<>());
            } catch (AssertionError e) {
                expect(calls[0] == 1, "apeluri: " + calls[0]);
            }
        });
        test("refuză maxAttempts < 1", () -> {
            try {
                RetryKit.retry(0, 50, e -> true, () -> "x", new ArrayList<>());
                expect(false, "nu a aruncat nicio excepție");
            } catch (IllegalArgumentException e) {
                expect(e.getMessage().contains("cel puțin 1"), e.getMessage());
            }
        });
        System.out.println("Rezultat: " + passed + "/" + total
            + " teste trecute");
        // → ✅ PASS reușește după 2 eșecuri
        // → ✅ PASS renunță după maxAttempts
        // → ✅ PASS nu reîncearcă erorile nerecuperabile
        // → ✅ PASS nu reîncearcă un AssertionError
        // → ✅ PASS refuză maxAttempts < 1
        // → Rezultat: 5/5 teste trecute
    }
}
```

```kotlin
// Provocarea 5 – cod de pornire
fun <T> retry(
    maxAttempts: Int = 3,
    baseDelayMs: Long = 100,
    retryOn: (Throwable) -> Boolean = { it is RuntimeException },
    log: MutableList<String> = mutableListOf(),
    action: () -> T,
): T {
    // TODO: implementează regulile 1–5 din enunț
    return action()
}
```

```kotlin
// Provocarea 5 – teste de verificare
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
    test("reușește după 2 eșecuri") {
        val log = mutableListOf<String>()
        val f = Flaky(2, Transient("timeout"))
        val r = retry(3, 100, { it is Transient }, log) { f.click() }
        expect(r == "OK" && f.calls == 3) { "apeluri: ${f.calls}" }
        expect(log == listOf(
            "încercarea 1 a eșuat (timeout), aștept 100 ms",
            "încercarea 2 a eșuat (timeout), aștept 200 ms")) { "log: $log" }
    }
    test("renunță după maxAttempts") {
        val log = mutableListOf<String>()
        val f = Flaky(5, Transient("timeout"))
        try {
            retry(3, 50, { true }, log) { f.click() }
            expect(false) { "nu a aruncat nicio excepție" }
        } catch (e: Transient) {
            expect(f.calls == 3) { "apeluri: ${f.calls}" }
        }
        val last = "încercarea 3 a eșuat (timeout), renunț"
        expect(log.size == 3 && log[2] == last) {
            "log: $log"
        }
    }
    test("nu reîncearcă erorile nerecuperabile") {
        val log = mutableListOf<String>()
        val f = Flaky(5, IllegalArgumentException("HTTP 400"))
        try {
            retry(3, 50, { it is Transient }, log) { f.click() }
            expect(false) { "nu a aruncat nicio excepție" }
        } catch (e: IllegalArgumentException) {
            expect(f.calls == 1) { "apeluri: ${f.calls}" }
        }
        expect(log == listOf("încercarea 1: eroare nerecuperabilă (HTTP 400)")) {
            "log: $log"
        }
    }
    test("nu reîncearcă un AssertionError") {
        var calls = 0
        try {
            retry<String>(3, 50, { true }) {
                calls++
                throw AssertionError("total greșit")
            }
        } catch (e: AssertionError) {
            expect(calls == 1) { "apeluri: $calls" }
        }
    }
    test("refuză maxAttempts < 1") {
        try {
            retry(0) { "x" }
            expect(false) { "nu a aruncat nicio excepție" }
        } catch (e: IllegalArgumentException) {
            expect(e.message!!.contains("cel puțin 1")) { e.message!! }
        }
    }
    println("Rezultat: $tPassed/$tTotal teste trecute")
    // → ✅ PASS reușește după 2 eșecuri
    // → ✅ PASS renunță după maxAttempts
    // → ✅ PASS nu reîncearcă erorile nerecuperabile
    // → ✅ PASS nu reîncearcă un AssertionError
    // → ✅ PASS refuză maxAttempts < 1
    // → Rezultat: 5/5 teste trecute
}
```

### 8.7 Provocarea 6 (offline): aserțiuni „soft” care raportează toate diferențele

Când verifici un răspuns API cu zece câmpuri, nu vrei ca testul să se oprească la primul câmp greșit: vrei lista completă. Construiește clasa `SoftAssert`:

1. `isTrue(condiție, descriere)`: dacă condiția e falsă, notează descrierea.
2. `areEqual(câmp, așteptat, primit)`: compară valorile (inclusiv `null`) și, la diferență, notează `câmp: așteptat X, primit Y`.
3. Ambele metode întorc obiectul, ca să poată fi înlănțuite.
4. `assertAll()` nu face nimic dacă totul e în regulă; altfel aruncă **un singur** `AssertionError` cu mesajul `N verificări au eșuat:` (sau `1 verificare a eșuat:`), urmat de câte o linie ` - eșec` pentru fiecare problemă.

```java
// Provocarea 6 – cod de pornire
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

class SoftAssert {
    private final List<String> failures = new ArrayList<>();

    SoftAssert isTrue(boolean condition, String description) {
        // TODO: notează descrierea dacă condiția e falsă
        return this;
    }

    SoftAssert areEqual(String field, Object expected, Object actual) {
        // TODO: folosește Objects.equals ca să tratezi și null
        return this;
    }

    List<String> failures() { return failures; }

    void assertAll() {
        // TODO: aruncă un AssertionError cu toate eșecurile
    }
}
```

```java
// Provocarea 6 – teste de verificare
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
        test("totul corect: assertAll nu aruncă", () -> {
            SoftAssert s = new SoftAssert()
                .areEqual("status", 200, 200).isTrue(true, "are id");
            expect(messageOf(s) == null && s.failures().isEmpty(),
                "" + s.failures());
        });
        test("colectează două eșecuri", () -> {
            SoftAssert s = new SoftAssert()
                .areEqual("status", 200, 500)
                .isTrue(false, "lista de produse nu e goală")
                .areEqual("moneda", "RON", "RON");
            String expected = "2 verificări au eșuat:\n"
                + " - status: așteptat 200, primit 500\n"
                + " - lista de produse nu e goală";
            expect(expected.equals(messageOf(s)), "mesaj: " + messageOf(s));
        });
        test("singular pentru un singur eșec", () -> {
            SoftAssert s = new SoftAssert().isTrue(false, "token prezent");
            expect("1 verificare a eșuat:\n - token prezent".equals(messageOf(s)),
                "mesaj: " + messageOf(s));
        });
        test("compară corect valorile null", () -> {
            SoftAssert s = new SoftAssert()
                .areEqual("telefon", null, null)
                .areEqual("email", "ana@qa.ro", null);
            expect(s.failures().equals(java.util.List.of(
                "email: așteptat ana@qa.ro, primit null")), "" + s.failures());
        });
        test("metodele se pot înlănțui", () -> {
            SoftAssert s = new SoftAssert();
            expect(s.isTrue(true, "x") == s && s.areEqual("a", 1, 1) == s,
                "metodele trebuie să întoarcă același obiect");
        });
        System.out.println("Rezultat: " + passed + "/" + total
            + " teste trecute");
        // → ✅ PASS totul corect: assertAll nu aruncă
        // → ✅ PASS colectează două eșecuri
        // → ✅ PASS singular pentru un singur eșec
        // → ✅ PASS compară corect valorile null
        // → ✅ PASS metodele se pot înlănțui
        // → Rezultat: 5/5 teste trecute
    }
}
```

```kotlin
// Provocarea 6 – cod de pornire
class SoftAssert {
    private val _failures = mutableListOf<String>()
    val failures: List<String> get() = _failures

    fun isTrue(condition: Boolean, description: String): SoftAssert = apply {
        // TODO: notează descrierea dacă condiția e falsă
    }

    fun areEqual(field: String, expected: Any?, actual: Any?): SoftAssert =
        apply {
        // TODO: în Kotlin, == compară corect și valorile null
    }

    fun assertAll() {
        // TODO: aruncă un AssertionError cu toate eșecurile
    }
}
```

```kotlin
// Provocarea 6 – teste de verificare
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
    test("totul corect: assertAll nu aruncă") {
        val s = SoftAssert().areEqual("status", 200, 200).isTrue(true, "are id")
        expect(messageOf(s) == null && s.failures.isEmpty()) { "${s.failures}" }
    }
    test("colectează două eșecuri") {
        val s = SoftAssert()
            .areEqual("status", 200, 500)
            .isTrue(false, "lista de produse nu e goală")
            .areEqual("moneda", "RON", "RON")
        val expected = "2 verificări au eșuat:\n" +
            " - status: așteptat 200, primit 500\n" +
            " - lista de produse nu e goală"
        expect(messageOf(s) == expected) { "mesaj: ${messageOf(s)}" }
    }
    test("singular pentru un singur eșec") {
        val s = SoftAssert().isTrue(false, "token prezent")
        expect(messageOf(s) == "1 verificare a eșuat:\n - token prezent") {
            "mesaj: ${messageOf(s)}"
        }
    }
    test("compară corect valorile null") {
        val s = SoftAssert()
            .areEqual("telefon", null, null)
            .areEqual("email", "ana@qa.ro", null)
        expect(s.failures == listOf("email: așteptat ana@qa.ro, primit null")) {
            "${s.failures}"
        }
    }
    test("metodele se pot înlănțui") {
        val s = SoftAssert()
        expect(s.isTrue(true, "x") === s && s.areEqual("a", 1, 1) === s) {
            "metodele trebuie să întoarcă același obiect"
        }
    }
    println("Rezultat: $tPassed/$tTotal teste trecute")
    // → ✅ PASS totul corect: assertAll nu aruncă
    // → ✅ PASS colectează două eșecuri
    // → ✅ PASS singular pentru un singur eșec
    // → ✅ PASS compară corect valorile null
    // → ✅ PASS metodele se pot înlănțui
    // → Rezultat: 5/5 teste trecute
}
```

### 8.8 Provocarea 7 (offline): parsarea defensivă a unei durate din configurație

Fișierul de configurare al suitei conține timeout-uri scrise de oameni: `"250ms"`, `"1.5s"`, `" 2 s "`, `"0,5s"`, `"3min"`. Scrie funcția `parseDurationMs` care întoarce durata în milisecunde (rotunjită la cel mai apropiat întreg) și eșuează **clar** pentru intrările greșite:

1. `null` sau text gol → `IllegalArgumentException("durata lipsește")`.
2. Format: un număr (cu `.` sau `,` ca separator zecimal), spații opționale, apoi unitatea `ms`, `s` sau `min` (fără să conteze majusculele).
3. Altă unitate → `IllegalArgumentException("unitate necunoscută 'h' în '2h'")`.
4. Orice altceva (fără număr, număr negativ, text în plus) → `IllegalArgumentException("format invalid: 'abc'")`.

```java
// Provocarea 7 – cod de pornire
class Durations {
    static long parseDurationMs(String raw) {
        // TODO: tratează toate formatele și erorile din enunț
        return Long.parseLong(raw.replace("ms", ""));
    }
}
```

```java
// Provocarea 7 – teste de verificare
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
        try { Durations.parseDurationMs(raw); return "fără eroare"; }
        catch (IllegalArgumentException e) { return e.getMessage(); }
    }

    public static void main(String[] args) {
        test("milisecunde și secunde", () -> {
            long a = Durations.parseDurationMs("250ms");
            long b = Durations.parseDurationMs("1.5s");
            expect(a == 250 && b == 1500, a + ", " + b);
        });
        test("spații, virgulă și majuscule", () -> {
            long a = Durations.parseDurationMs(" 2 s ");
            long b = Durations.parseDurationMs("0,5S");
            expect(a == 2000 && b == 500, a + ", " + b);
        });
        test("minute", () -> {
            long a = Durations.parseDurationMs("3min");
            expect(a == 180000, "" + a);
        });
        test("lipsește", () -> {
            expect(errorOf(null).equals("durata lipsește"), errorOf(null));
            expect(errorOf("   ").equals("durata lipsește"), errorOf("   "));
        });
        test("unitate necunoscută", () -> {
            String m = errorOf("2h");
            expect(m.equals("unitate necunoscută 'h' în '2h'"), m);
        });
        test("format invalid", () -> {
            String a = errorOf("abc"), b = errorOf("-5s");
            expect(a.equals("format invalid: 'abc'"), a);
            expect(b.equals("format invalid: '-5s'"), b);
        });
        System.out.println("Rezultat: " + passed + "/" + total
            + " teste trecute");
        // → ✅ PASS milisecunde și secunde
        // → ✅ PASS spații, virgulă și majuscule
        // → ✅ PASS minute
        // → ✅ PASS lipsește
        // → ✅ PASS unitate necunoscută
        // → ✅ PASS format invalid
        // → Rezultat: 6/6 teste trecute
    }
}
```

```kotlin
// Provocarea 7 – cod de pornire
fun parseDurationMs(raw: String?): Long {
    // TODO: tratează toate formatele și erorile din enunț
    return raw!!.removeSuffix("ms").toLong()
}
```

```kotlin
// Provocarea 7 – teste de verificare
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
    parseDurationMs(raw); "fără eroare"
} catch (e: IllegalArgumentException) {
    e.message
}

fun main() {
    test("milisecunde și secunde") {
        val a = parseDurationMs("250ms"); val b = parseDurationMs("1.5s")
        expect(a == 250L && b == 1500L) { "$a, $b" }
    }
    test("spații, virgulă și majuscule") {
        val a = parseDurationMs(" 2 s "); val b = parseDurationMs("0,5S")
        expect(a == 2000L && b == 500L) { "$a, $b" }
    }
    test("minute") {
        val a = parseDurationMs("3min")
        expect(a == 180_000L) { "$a" }
    }
    test("lipsește") {
        expect(errorOf(null) == "durata lipsește") { "${errorOf(null)}" }
        expect(errorOf("   ") == "durata lipsește") { "${errorOf("   ")}" }
    }
    test("unitate necunoscută") {
        val m = errorOf("2h")
        expect(m == "unitate necunoscută 'h' în '2h'") { "$m" }
    }
    test("format invalid") {
        expect(errorOf("abc") == "format invalid: 'abc'") { "${errorOf("abc")}" }
        expect(errorOf("-5s") == "format invalid: '-5s'") { "${errorOf("-5s")}" }
    }
    println("Rezultat: $tPassed/$tTotal teste trecute")
    // → ✅ PASS milisecunde și secunde
    // → ✅ PASS spații, virgulă și majuscule
    // → ✅ PASS minute
    // → ✅ PASS lipsește
    // → ✅ PASS unitate necunoscută
    // → ✅ PASS format invalid
    // → Rezultat: 6/6 teste trecute
}
```

### 8.9 Provocarea 8 (offline): aserțiuni fluente pe elemente de pagină

Construiește un mic set de aserțiuni pentru elementul fals `UiElement(locator, text, visible, enabled)`. În Kotlin le scrii ca **funcții de extensie**; în Java, ca un **wrapper fluent** `UiAssert.assertThat(element)`. Fiecare verificare întoarce obiectul, ca să poată fi înlănțuită, iar la eșec aruncă `AssertionError` cu un mesaj precis:

| Verificarea (Kotlin / Java) | Mesajul la eșec |
|---|---|
| `shouldBeVisible()` / `isVisible()` | `button#pay: nu este vizibil` |
| `shouldBeEnabled()` / `isEnabled()` | `button#pay: este dezactivat` |
| `shouldHaveText(t)` / `hasText(t)` | `h1.title: text așteptat 'Coș' dar a fost 'Cos'` |

Pentru text, compară după ce elimini spațiile de la capete și reduci orice secvență de spații albe (inclusiv `\n`) la un singur spațiu. Varianta „fără majuscule” (`ignoreCase = true` în Kotlin, `hasTextIgnoringCase` în Java) compară fără să țină cont de litere mari și mici.

```java
// Provocarea 8 – cod de pornire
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
// Provocarea 8 – teste de verificare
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
        try { check.run(); return "fără eșec"; }
        catch (AssertionError e) { return e.getMessage(); }
    }

    public static void main(String[] args) {
        UiElement pay = new UiElement("button#pay", "Plătește", true, true);
        test("lanțul trece pe un element corect", () ->
            UiAssert.assertThat(pay).isVisible().isEnabled().hasText("Plătește"));
        test("element invizibil", () -> {
            UiElement e = new UiElement("button#pay", "Plătește", false, true);
            String m = failureOf(() -> UiAssert.assertThat(e).isVisible());
            expect(m.equals("button#pay: nu este vizibil"), m);
        });
        test("element dezactivat", () -> {
            UiElement e = new UiElement("button#pay", "Plătește", true, false);
            String m = failureOf(() -> UiAssert.assertThat(e).isEnabled());
            expect(m.equals("button#pay: este dezactivat"), m);
        });
        test("text diferit", () -> {
            UiElement e = new UiElement("h1.title", "Cos", true, true);
            String m = failureOf(() -> UiAssert.assertThat(e).hasText("Coș"));
            expect(m.equals("h1.title: text așteptat 'Coș' dar a fost 'Cos'"), m);
        });
        test("spațiile albe sunt normalizate", () -> {
            UiElement e = new UiElement("p.total", "  Total:\n   120 RON ",
                true, true);
            UiAssert.assertThat(e).hasText("Total: 120 RON");
        });
        test("comparație fără majuscule", () -> {
            UiElement e = new UiElement("span.status", "PLĂTITĂ", true, true);
            UiAssert.assertThat(e).hasTextIgnoringCase("plătită");
            String m = failureOf(() -> UiAssert.assertThat(e).hasText("plătită"));
            expect(!m.equals("fără eșec"),
                "hasText trebuie să țină cont de majuscule");
        });
        System.out.println("Rezultat: " + passed + "/" + total
            + " teste trecute");
        // → ✅ PASS lanțul trece pe un element corect
        // → ✅ PASS element invizibil
        // → ✅ PASS element dezactivat
        // → ✅ PASS text diferit
        // → ✅ PASS spațiile albe sunt normalizate
        // → ✅ PASS comparație fără majuscule
        // → Rezultat: 6/6 teste trecute
    }
}
```

```kotlin
// Provocarea 8 – cod de pornire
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
// Provocarea 8 – teste de verificare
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
    try { check(); "fără eșec" } catch (e: AssertionError) { e.message }

fun main() {
    val pay = UiElement("button#pay", "Plătește", visible = true)
    test("lanțul trece pe un element corect") {
        pay.shouldBeVisible().shouldBeEnabled().shouldHaveText("Plătește")
    }
    test("element invizibil") {
        val m = failureOf { pay.copy(visible = false).shouldBeVisible() }
        expect(m == "button#pay: nu este vizibil") { "$m" }
    }
    test("element dezactivat") {
        val m = failureOf { pay.copy(enabled = false).shouldBeEnabled() }
        expect(m == "button#pay: este dezactivat") { "$m" }
    }
    test("text diferit") {
        val title = UiElement("h1.title", "Cos", visible = true)
        val m = failureOf { title.shouldHaveText("Coș") }
        expect(m == "h1.title: text așteptat 'Coș' dar a fost 'Cos'") { "$m" }
    }
    test("spațiile albe sunt normalizate") {
        UiElement("p.total", "  Total:\n   120 RON ", visible = true)
            .shouldHaveText("Total: 120 RON")
    }
    test("comparație fără majuscule") {
        val status = UiElement("span.status", "PLĂTITĂ", visible = true)
        status.shouldHaveText("plătită", ignoreCase = true)
        val m = failureOf { status.shouldHaveText("plătită") }
        expect(m != "fără eșec") {
            "shouldHaveText trebuie să țină cont de majuscule"
        }
    }
    println("Rezultat: $tPassed/$tTotal teste trecute")
    // → ✅ PASS lanțul trece pe un element corect
    // → ✅ PASS element invizibil
    // → ✅ PASS element dezactivat
    // → ✅ PASS text diferit
    // → ✅ PASS spațiile albe sunt normalizate
    // → ✅ PASS comparație fără majuscule
    // → Rezultat: 6/6 teste trecute
}
```

#### 🕵️ Ochiul de Tester: ce verifică, de fapt, testele de mai sus?

Uită-te la testele Provocării 5: niciunul nu doarme cu adevărat și niciunul nu deschide un browser, dar toate verifică exact comportamentul care contează într-o suită reală (de câte ori se apelează acțiunea, ce se scrie în log, ce excepție iese). Acesta este avantajul dublurilor (`Flaky`, `UiElement`, `FakeClock`): logica de reziliență se testează în milisecunde, iar în Sesiunea 7 o vei conecta la Selenium și Playwright fără să o rescrii.

## **Capitolul 9: Recapitulare, Concluzii și Misiunea Practică 🎯**

### 9.1 Recapitulare

| Concept | ☕ Java 21 | 🟣 Kotlin 2.0 |
|---|---|---|
| Funcție independentă | Metodă `static` într-o clasă | Funcție top-level |
| Valori implicite | Supraîncărcare, builder | `count: Int = 3` + parametri numiți |
| Argumente variabile | `String... tags` | `vararg tags: String`, spread `*arr` |
| Rezultat compus | `record` | `data class` + destructurare |
| Lambda | Interfață funcțională (`Predicate`, `Supplier`...) | Tip de funcție `(T) -> R`, `it` |
| Referință la funcție | `Main::isSuccess` | `::isSuccess` |
| Excepții verificate | Da: `throws` obligatoriu | Nu există (`@Throws` pentru Java) |
| `try` | Instrucțiune | Expresie (are valoare) |
| Validări | `if` + `throw`, `Objects.requireNonNull` | `require`, `check`, `requireNotNull` |
| Resurse | try-with-resources | `use { }` |
| Eroare ca valoare | `sealed interface` + `record` | `runCatching`, `Result<T>` |
| Extensii | Clasă utilitară / wrapper fluent | Funcții și proprietăți de extensie |

Trei idei de luat cu tine:

1. **O funcție bună de test** are parametri cu nume clare, întoarce un rezultat (nu doar afișează) și eșuează devreme, cu un mesaj care spune ce s-a așteptat și ce s-a găsit.
2. **Erorile au familii:** defect, mediu, date. Fiecare are reacția ei; doar erorile tranzitorii de mediu se reîncearcă, cu limită, backoff și log.
3. **`AssertionError` nu este o `Exception`.** Nu o înghiți cu `catch (Throwable)` sau `runCatching`, iar retry-ul tău nu are voie să o reîncerce.

### 9.2 Misiunea practică

Construiește în proiectul cursului (modulele `java-tests` și `kotlin-tests`, pachetul `eu.qualiadept.jvm.s3`) un mic **„kit de reziliență”** pe care îl vei refolosi în sesiunile următoare:

1. **`RetryKit`** din Provocarea 5, extins cu backoff cu jitter (Capitolul 4.3) și cu un parametru `Random`, ca testele să rămână reproductibile.
2. **`waitUntil`** cu termen-limită și ceas injectabil (Capitolul 4.5), plus un test care demonstrează că expiră exact după timeout.
3. **`SoftAssert`** din Provocarea 6, folosit într-un test care verifică cinci câmpuri ale unui răspuns API simulat (`Map<String, Object>`).
4. O **excepție proprie** pentru fiecare familie de erori (defect, mediu, date) și o funcție `classify(Throwable)` care întoarce familia.
5. Un scurt `README.md` cu un tabel „când folosesc retry și când nu”, scris pentru colegii care vor folosi kit-ul.

Criteriu de reușită: fiecare componentă are cel puțin un test care pică dacă strici intenționat implementarea.

## **Capitolul Bonus: Trei Incidente despre Erori Netratate, Reîncercări și Parametri Greșiți 🕰️**

**🧠 Perspectivă**

Toate conceptele din această sesiune (tratarea erorilor, retry cu backoff, validarea parametrilor) au fost învățate „pe pielea” unor sisteme folosite de sute de milioane de oameni. Cele trei incidente de mai jos sunt documentate public de companiile implicate. Cifrele sunt cele din rapoartele lor sau din presa de specialitate și le prezentăm cu prudența cuvenită.

### B.1 Google Cloud: un câmp gol, un pointer null și o repornire fără backoff (12 iunie 2025)

Pe 12 iunie 2025, în jurul orei 10:45 (ora Pacificului), o modificare de politică (*policy*) a fost scrisă în tabelele pe care le folosește **Service Control**, componenta Google Cloud care verifică autorizarea și cotele fiecărui apel de API. Conform raportului publicat de Google, politica avea câmpuri **goale**, neintenționate, și a fost replicată global în câteva secunde. Codul care o citea fusese adăugat pe 29 mai, **fără tratarea erorilor și fără să fie protejat de un feature flag**. La întâlnirea cu valoarea lipsă a apărut un *null pointer*, iar binarul a intrat într-o buclă de căderi și reporniri, în toate regiunile deodată.

Recuperarea a durat câteva ore și a avut o a doua lecție: la repornire, în regiunile mari, instanțele au lovit simultan baza de date din spate, pentru că lipsea un **backoff exponențial randomizat**. Efectul „turmei” (*herd effect*) a prelungit pana. Multe servicii care depindeau de Google Cloud au fost afectate în acea zi.

Cum ar fi arătat apărarea, în ambele limbaje? O valoare care poate lipsi se tratează explicit, iar comportamentul nou rulează doar dacă flag-ul e activ:

```java
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

class Main {
    static long quotaLimit(Map<String, String> policy, boolean featureEnabled) {
        if (!featureEnabled) return 1000;          // vechiul comportament
        return Optional.ofNullable(policy.get("limit"))
            .filter(s -> !s.isBlank())
            .map(Long::parseLong)
            .orElse(1000L);                        // valoare implicită sigură
    }

    public static void main(String[] args) {
        Map<String, String> broken = new HashMap<>();
        broken.put("limit", "");                   // câmp gol, ca în incident
        System.out.println(quotaLimit(Map.of("limit", "250"), true)); // → 250
        System.out.println(quotaLimit(broken, true));                 // → 1000
        System.out.println(quotaLimit(broken, false));                // → 1000
    }
}
```

```kotlin
fun quotaLimit(policy: Map<String, String?>, featureEnabled: Boolean): Long {
    if (!featureEnabled) return 1000               // vechiul comportament
    return policy["limit"]?.takeIf { it.isNotBlank() }?.toLongOrNull() ?: 1000
}

fun main() {
    println(quotaLimit(mapOf("limit" to "250"), true))        // → 250
    println(quotaLimit(mapOf("limit" to ""), true))           // → 1000
    println(quotaLimit(mapOf("limit" to null), true))         // → 1000
}
```

**Lecția pentru testeri:** testele „cu date urâte” (câmpuri goale, `null`, valori lipsă) nu sunt opționale. Iar codul nou, livrat în spatele unui feature flag, se testează **și** cu flag-ul oprit, **și** cu el pornit.

![Foto 4 — Un centru de date Google](/images/sessions/java-kotlin-for-testing/photos/jk_s3_google_dc.jpg)

*Foto 4 — Un centru de date Google: aceeași configurație ajunge în câteva secunde în toate regiunile, cu tot cu greșelile ei. Sursa: Chad Davis, Wikimedia Commons, licență CC BY 2.0*

### B.2 AWS DynamoDB: furtuna de reîncercări (20 septembrie 2015)

În dimineața zilei de 20 septembrie 2015, în regiunea AWS us-east-1 (Virginia de Nord), baza de date DynamoDB a avut ore întregi de erori. Conform rezumatului publicat de Amazon, serverele de stocare își cer periodic, de la un **serviciu de metadate**, lista partițiilor pe care le gestionează. Răspunsurile deveniseră mari (în parte din cauza indexurilor secundare globale, introduse recent), iar o scurtă problemă de rețea a făcut ca o parte din cereri să depășească timpul limită. Serverele care nu primeau răspuns se scoteau singure din serviciu și **reîncercau**, adăugând și mai multă încărcare pe serviciul de metadate, care răspundea și mai greu. Bucla s-a hrănit singură, iar inginerii au trebuit să oprească temporar cererile și să adauge capacitate. Au fost afectate și alte servicii AWS dependente (SQS, EC2 Auto Scaling, CloudWatch) și site-uri cunoscute care rulau acolo.

Simularea de mai jos arată mecanismul, simplificat: un server care poate răspunde la 1000 de cereri pe secundă, 1100 de clienți și două strategii de reîncercare.

```java
class Main {
    // în fiecare secundă: cereri noi + reîncercări;
    // tot ce depășește capacitatea eșuează și va fi reîncercat
    static int[] simulate(int clients, int capacity, boolean backoff,
                          int seconds) {
        int[] load = new int[seconds];
        int[] retries = new int[seconds + 8];
        for (int t = 0; t < seconds; t++) {
            load[t] = clients + retries[t];
            int failed = Math.max(0, load[t] - capacity);
            if (!backoff) {
                retries[t + 1] += failed;              // toți reîncearcă imediat
            } else {
                for (int k = 1; k <= 4; k++)           // împrăștiat pe 4 secunde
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

![Fig. 15 — Încărcarea serverului: reîncercări imediate vs. reîncercări împrăștiate](/images/sessions/java-kotlin-for-testing/jk_s3/fig15_retry_storm.png)

*Fig. 15 — Încărcarea serverului: reîncercări imediate vs. reîncercări împrăștiate:*
- **Linia roșie:** fiecare client reîncearcă imediat; încărcarea crește în fiecare secundă, iar suprasarcina nu se mai stinge.
- **Linia verde:** reîncercările sunt împrăștiate pe următoarele patru secunde; încărcarea crește mult mai lent (1516 față de 2200 de cereri după 12 secunde), iar echipa câștigă timp să intervină, de exemplu să adauge capacitate.
- **Linia punctată:** capacitatea serverului (1000 de cereri pe secundă).

**Lecția pentru testeri:** un test de performanță care pornește 500 de utilizatori virtuali cu retry imediat poate „dărâma” un mediu de test sănătos și raporta o problemă care nu există, sau poate ascunde una care există. Strategia de retry a clientului face parte din scenariul testat.

![Foto 5 — Centre de date în Ashburn, Virginia](/images/sessions/java-kotlin-for-testing/photos/jk_s3_ashburn.jpg)

*Foto 5 — Ashburn, Virginia de Nord, una dintre cele mai mari concentrări de centre de date din lume, zona regiunii AWS us-east-1. Sursa: Theodore Christopher, Wikimedia Commons, licență CC0*

### B.3 Amazon S3: un parametru introdus greșit (28 februarie 2017)

Pe 28 februarie 2017, serviciul de stocare Amazon S3 din regiunea us-east-1 a fost indisponibil aproximativ patru ore, iar odată cu el o mulțime de site-uri și aplicații. Conform raportului Amazon, un inginer autorizat depana o încetinire a sistemului de facturare și rula o comandă dintr-un *playbook* stabilit, care trebuia să scoată din funcțiune **un număr mic** de servere. Unul dintre parametrii comenzii a fost **introdus greșit**, iar comanda a scos mult mai multe servere, inclusiv o parte din cele care susțineau două subsisteme critice (indexul și plasarea datelor). Acestea au trebuit repornite complet, ceea ce, la scara regiunii, a durat ore.

Printre măsurile anunțate de Amazon: unealta a fost modificată să elimine capacitatea **mai încet** și să **refuze** orice comandă care ar fi coborât un subsistem sub capacitatea minimă necesară. Este exact o clauză de gardă, ca în Capitolul 1, iar în Kotlin parametrii numiți fac un apel greșit mult mai vizibil:

```kotlin
fun removeServers(fleetSize: Int, toRemove: Int, minRemaining: Int): Int {
    require(toRemove in 1..fleetSize) { "număr invalid de servere: $toRemove" }
    require(fleetSize - toRemove >= minRemaining) {
        "Refuz: ar rămâne ${fleetSize - toRemove} servere, " +
            "minimul este $minRemaining"
    }
    return fleetSize - toRemove
}

fun main() {
    println(removeServers(fleetSize = 120, toRemove = 12, minRemaining = 100))
    // → 108
    runCatching {
        removeServers(fleetSize = 120, toRemove = 112, minRemaining = 100)
    }.onFailure { println(it.message) }
    // → Refuz: ar rămâne 8 servere, minimul este 100
}
```

```java
class Main {
    static int removeServers(int fleetSize, int toRemove, int minRemaining) {
        if (toRemove < 1 || toRemove > fleetSize)
            throw new IllegalArgumentException(
                "număr invalid de servere: " + toRemove);
        if (fleetSize - toRemove < minRemaining)
            throw new IllegalArgumentException("Refuz: ar rămâne "
                + (fleetSize - toRemove) + " servere, minimul este "
                + minRemaining);
        return fleetSize - toRemove;
    }

    public static void main(String[] args) {
        System.out.println(removeServers(120, 12, 100));     // → 108
        try { removeServers(120, 112, 100); }
        catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
        // → Refuz: ar rămâne 8 servere, minimul este 100
    }
}
```

**Lecția pentru testeri:** uneltele interne (scripturi de mentenanță, joburi de curățare a datelor de test, comenzi de reset al mediului) sunt și ele cod care trebuie testat, mai ales pe valorile limită. Testul „ce se întâmplă dacă introduc 112 în loc de 12?” este exact testul pe care merită să-l scrii.

#### 💡 Analogia QualiAdept: „Cântarul din farmacie”

Un farmacist bun nu dă un medicament doar pentru că scrie pe rețetă. Verifică doza: dacă rețeta spune „100 de pastile pe zi” în loc de „1”, refuză și sună medicul. Clauzele de gardă din funcțiile tale sunt farmacistul: nu presupun că apelantul a scris corect, ci verifică, și refuză politicos, cu un mesaj clar, tot ce ar putea face rău.

## **Anexă: Soluțiile Provocărilor 🔑**

Soluțiile Provocărilor 1–4 sunt identice cu soluțiile-model de pe LMS; rezultatele din comentariile `// →` sunt cele obținute la rularea pe un JVM real.

### A.1 Provocarea 1: Mecanism de Retry pentru o Acțiune Flaky

```java
// Provocarea 1 – solutie (Java)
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
        String details = ok ? "" : " | asteptat: " + expected + ", primit: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("Reuseste la a treia incercare din 3", retryUntilSuccess(List.of(false, false, true), 3), 3);
        // → PASS Reuseste la a treia incercare din 3
        check("Reuseste din prima", retryUntilSuccess(List.of(true, false), 3), 1);
        // → PASS Reuseste din prima
        check("Ar reusi la a 4-a, dar limita este 3", retryUntilSuccess(List.of(false, false, false, true), 3), -1);
        // → PASS Ar reusi la a 4-a, dar limita este 3
        check("Nicio incercare reusita", retryUntilSuccess(List.of(false, false), 5), -1);
        // → PASS Nicio incercare reusita
        check("maxAttempts = 1 inseamna fara retry", retryUntilSuccess(List.of(false, true), 1), -1);
        // → PASS maxAttempts = 1 inseamna fara retry
        check("Lista goala de incercari", retryUntilSuccess(List.of(), 3), -1);
        // → PASS Lista goala de incercari
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 6/6 teste trecute
    }
}
```

```kotlin
// Provocarea 1 – solutie (Kotlin)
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
    val details = if (ok) "" else " | asteptat: $expected, primit: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("Reuseste la a treia incercare din 3", retryUntilSuccess(listOf(false, false, true), 3), 3)
    // → PASS Reuseste la a treia incercare din 3
    check("Reuseste din prima", retryUntilSuccess(listOf(true, false), 3), 1)
    // → PASS Reuseste din prima
    check("Ar reusi la a 4-a, dar limita este 3", retryUntilSuccess(listOf(false, false, false, true), 3), -1)
    // → PASS Ar reusi la a 4-a, dar limita este 3
    check("Nicio incercare reusita", retryUntilSuccess(listOf(false, false), 5), -1)
    // → PASS Nicio incercare reusita
    check("maxAttempts = 1 inseamna fara retry", retryUntilSuccess(listOf(false, true), 1), -1)
    // → PASS maxAttempts = 1 inseamna fara retry
    check("Lista goala de incercari", retryUntilSuccess(listOf(), 3), -1)
    // → PASS Lista goala de incercari
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 6/6 teste trecute
}
```

### A.2 Provocarea 2: Linia de Log pentru Fiecare Retry

```java
// Provocarea 2 – solutie (Java)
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
        String details = ok ? "" : " | asteptat: " + expected + ", primit: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("Reusit la a doua incercare", formatRetryLog("click Save", 2, 3, true), "[RETRY 2/3] click Save -> OK");
        // → PASS Reusit la a doua incercare
        check("Esuat dupa toate incercarile", formatRetryLog("open Dashboard", 3, 3, false), "[RETRY 3/3] open Dashboard -> FAILED");
        // → PASS Esuat dupa toate incercarile
        check("Prima incercare reusita", formatRetryLog("login", 1, 5, true), "[RETRY 1/5] login -> OK");
        // → PASS Prima incercare reusita
        check("Diacriticele din numele actiunii se pastreaza", formatRetryLog("apasă Salvează", 2, 2, false), "[RETRY 2/2] apasă Salvează -> FAILED");
        // → PASS Diacriticele din numele actiunii se pastreaza
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 4/4 teste trecute
    }
}
```

```kotlin
// Provocarea 2 – solutie (Kotlin)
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
    val details = if (ok) "" else " | asteptat: $expected, primit: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("Reusit la a doua incercare", formatRetryLog("click Save", 2, 3, true), "[RETRY 2/3] click Save -> OK")
    // → PASS Reusit la a doua incercare
    check("Esuat dupa toate incercarile", formatRetryLog("open Dashboard", 3, 3, false), "[RETRY 3/3] open Dashboard -> FAILED")
    // → PASS Esuat dupa toate incercarile
    check("Prima incercare reusita", formatRetryLog("login", 1, 5, true), "[RETRY 1/5] login -> OK")
    // → PASS Prima incercare reusita
    check("Diacriticele din numele actiunii se pastreaza", formatRetryLog("apasă Salvează", 2, 2, false), "[RETRY 2/2] apasă Salvează -> FAILED")
    // → PASS Diacriticele din numele actiunii se pastreaza
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 4/4 teste trecute
}
```

### A.3 Provocarea 3: Host-ul API în Funcție de Mediu (fără NullPointerException)

```java
// Provocarea 3 – solutie (Java)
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
        String details = ok ? "" : " | asteptat: " + expected + ", primit: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("dev -> localhost", resolveApiHost("dev"), "localhost:8080");
        // → PASS dev -> localhost
        check("staging", resolveApiHost("staging"), "staging.example.com");
        // → PASS staging
        check("prod -> hapifyMe", resolveApiHost("prod"), "apps.qualiadept.eu");
        // → PASS prod -> hapifyMe
        check("Spatiile de la capete sunt ignorate", resolveApiHost("  staging "), "staging.example.com");
        // → PASS Spatiile de la capete sunt ignorate
        check("null -> INVALID, fara NullPointerException", resolveApiHost(null), "INVALID");
        // → PASS null -> INVALID, fara NullPointerException
        check("Mediu necunoscut -> INVALID", resolveApiHost("uat"), "INVALID");
        // → PASS Mediu necunoscut -> INVALID
        check("Compararea tine cont de majuscule", resolveApiHost("PROD"), "INVALID");
        // → PASS Compararea tine cont de majuscule
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 7/7 teste trecute
    }
}
```

```kotlin
// Provocarea 3 – solutie (Kotlin)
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
    val details = if (ok) "" else " | asteptat: $expected, primit: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("dev -> localhost", resolveApiHost("dev"), "localhost:8080")
    // → PASS dev -> localhost
    check("staging", resolveApiHost("staging"), "staging.example.com")
    // → PASS staging
    check("prod -> hapifyMe", resolveApiHost("prod"), "apps.qualiadept.eu")
    // → PASS prod -> hapifyMe
    check("Spatiile de la capete sunt ignorate", resolveApiHost("  staging "), "staging.example.com")
    // → PASS Spatiile de la capete sunt ignorate
    check("null -> INVALID, fara NullPointerException", resolveApiHost(null), "INVALID")
    // → PASS null -> INVALID, fara NullPointerException
    check("Mediu necunoscut -> INVALID", resolveApiHost("uat"), "INVALID")
    // → PASS Mediu necunoscut -> INVALID
    check("Compararea tine cont de majuscule", resolveApiHost("PROD"), "INVALID")
    // → PASS Compararea tine cont de majuscule
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 7/7 teste trecute
}
```

### A.4 Provocarea 4: Stabil, Flaky sau Picat?

```java
// Provocarea 4 – solutie (Java)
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
        String details = ok ? "" : " | asteptat: " + expected + ", primit: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("Trecut din prima: STABLE", classifyRetryOutcome(1, 3, true), "STABLE");
        // → PASS Trecut din prima: STABLE
        check("Trecut la a doua incercare: FLAKY", classifyRetryOutcome(2, 3, true), "FLAKY");
        // → PASS Trecut la a doua incercare: FLAKY
        check("Trecut la ultima incercare permisa: FLAKY", classifyRetryOutcome(3, 3, true), "FLAKY");
        // → PASS Trecut la ultima incercare permisa: FLAKY
        check("Nu a trecut deloc: FAILED", classifyRetryOutcome(3, 3, false), "FAILED");
        // → PASS Nu a trecut deloc: FAILED
        check("0 incercari: INVALID", classifyRetryOutcome(0, 3, true), "INVALID");
        // → PASS 0 incercari: INVALID
        check("Mai multe incercari decat limita: INVALID", classifyRetryOutcome(4, 3, false), "INVALID");
        // → PASS Mai multe incercari decat limita: INVALID
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 6/6 teste trecute
    }
}
```

```kotlin
// Provocarea 4 – solutie (Kotlin)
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
    val details = if (ok) "" else " | asteptat: $expected, primit: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("Trecut din prima: STABLE", classifyRetryOutcome(1, 3, true), "STABLE")
    // → PASS Trecut din prima: STABLE
    check("Trecut la a doua incercare: FLAKY", classifyRetryOutcome(2, 3, true), "FLAKY")
    // → PASS Trecut la a doua incercare: FLAKY
    check("Trecut la ultima incercare permisa: FLAKY", classifyRetryOutcome(3, 3, true), "FLAKY")
    // → PASS Trecut la ultima incercare permisa: FLAKY
    check("Nu a trecut deloc: FAILED", classifyRetryOutcome(3, 3, false), "FAILED")
    // → PASS Nu a trecut deloc: FAILED
    check("0 incercari: INVALID", classifyRetryOutcome(0, 3, true), "INVALID")
    // → PASS 0 incercari: INVALID
    check("Mai multe incercari decat limita: INVALID", classifyRetryOutcome(4, 3, false), "INVALID")
    // → PASS Mai multe incercari decat limita: INVALID
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 6/6 teste trecute
}
```

### A.5 Soluția Provocării 5

```java
// Soluția Provocării 5
import java.util.List;
import java.util.function.Predicate;
import java.util.function.Supplier;

class RetryKit {
    static <T> T retry(int maxAttempts, long baseDelayMs,
                       Predicate<Throwable> retryOn,
                       Supplier<T> action, List<String> log) {
        if (maxAttempts < 1)
            throw new IllegalArgumentException(
                "maxAttempts trebuie să fie cel puțin 1");
        for (int attempt = 1; ; attempt++) {
            try {
                return action.get();
            } catch (RuntimeException e) {   // AssertionError trece mai departe
                String msg = e.getMessage();
                if (!retryOn.test(e)) {
                    log.add("încercarea " + attempt + ": eroare nerecuperabilă ("
                        + msg + ")");
                    throw e;
                }
                if (attempt == maxAttempts) {
                    log.add("încercarea " + attempt + " a eșuat ("
                        + msg + "), renunț");
                    throw e;
                }
                long wait = baseDelayMs * (1L << (attempt - 1));
                log.add("încercarea " + attempt + " a eșuat ("
                    + msg + "), aștept " + wait + " ms");
            }
        }
    }
}
```

```kotlin
// Soluția Provocării 5
fun <T> retry(
    maxAttempts: Int = 3,
    baseDelayMs: Long = 100,
    retryOn: (Throwable) -> Boolean = { it is RuntimeException },
    log: MutableList<String> = mutableListOf(),
    action: () -> T,
): T {
    require(maxAttempts >= 1) { "maxAttempts trebuie să fie cel puțin 1" }
    var attempt = 1
    while (true) {
        try {
            return action()
        } catch (e: RuntimeException) {   // AssertionError trece mai departe
            if (!retryOn(e)) {
                log += "încercarea $attempt: eroare nerecuperabilă (${e.message})"
                throw e
            }
            if (attempt == maxAttempts) {
                log += "încercarea $attempt a eșuat (${e.message}), renunț"
                throw e
            }
            val wait = baseDelayMs shl (attempt - 1)
            log += "încercarea $attempt a eșuat (${e.message}), aștept $wait ms"
            attempt++
        }
    }
}
```

### A.6 Soluția Provocării 6

```java
// Soluția Provocării 6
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
            failures.add(field + ": așteptat " + expected + ", primit " + actual);
        return this;
    }

    List<String> failures() { return failures; }

    void assertAll() {
        if (failures.isEmpty()) return;
        StringBuilder sb = new StringBuilder(failures.size() == 1
            ? "1 verificare a eșuat:"
            : failures.size() + " verificări au eșuat:");
        for (String f : failures) sb.append("\n - ").append(f);
        throw new AssertionError(sb.toString());
    }
}
```

```kotlin
// Soluția Provocării 6
class SoftAssert {
    private val _failures = mutableListOf<String>()
    val failures: List<String> get() = _failures

    fun isTrue(condition: Boolean, description: String): SoftAssert = apply {
        if (!condition) _failures += description
    }

    fun areEqual(field: String, expected: Any?, actual: Any?): SoftAssert =
        apply {
            if (expected != actual)
                _failures += "$field: așteptat $expected, primit $actual"
        }

    fun assertAll() {
        if (_failures.isEmpty()) return
        val head = if (_failures.size == 1) "1 verificare a eșuat:"
                   else "${_failures.size} verificări au eșuat:"
        val lines = _failures.joinToString("\n") { " - $it" }
        throw AssertionError("$head\n$lines")
    }
}
```

### A.7 Soluția Provocării 7

```java
// Soluția Provocării 7
import java.util.regex.Matcher;
import java.util.regex.Pattern;

class Durations {
    private static final Pattern FORMAT =
        Pattern.compile("(\\d+(?:[.,]\\d+)?)\\s*([a-zA-Z]+)");

    static long parseDurationMs(String raw) {
        if (raw == null || raw.isBlank())
            throw new IllegalArgumentException("durata lipsește");
        String s = raw.trim();
        Matcher m = FORMAT.matcher(s);
        if (!m.matches())
            throw new IllegalArgumentException("format invalid: '" + s + "'");
        double value = Double.parseDouble(m.group(1).replace(',', '.'));
        String unit = m.group(2).toLowerCase();
        double factor = switch (unit) {
            case "ms" -> 1;
            case "s" -> 1000;
            case "min" -> 60_000;
            default -> throw new IllegalArgumentException(
                "unitate necunoscută '" + unit + "' în '" + s + "'");
        };
        return Math.round(value * factor);
    }
}
```

```kotlin
// Soluția Provocării 7
private val FORMAT = Regex("""(\d+(?:[.,]\d+)?)\s*([a-zA-Z]+)""")

fun parseDurationMs(raw: String?): Long {
    if (raw.isNullOrBlank()) throw IllegalArgumentException("durata lipsește")
    val s = raw.trim()
    val m = FORMAT.matchEntire(s)
        ?: throw IllegalArgumentException("format invalid: '$s'")
    val value = m.groupValues[1].replace(',', '.').toDouble()
    val factor = when (val unit = m.groupValues[2].lowercase()) {
        "ms" -> 1.0
        "s" -> 1000.0
        "min" -> 60_000.0
        else -> throw IllegalArgumentException(
            "unitate necunoscută '$unit' în '$s'")
    }
    return Math.round(value * factor)
}
```

### A.8 Soluția Provocării 8

```java
// Soluția Provocării 8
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
        if (!el.visible()) throw fail("nu este vizibil");
        return this;
    }
    UiAssert isEnabled() {
        if (!el.enabled()) throw fail("este dezactivat");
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
            throw fail("text așteptat '" + expected
                + "' dar a fost '" + actual + "'");
        return this;
    }
}
```

```kotlin
// Soluția Provocării 8
data class UiElement(
    val locator: String,
    val text: String,
    val visible: Boolean,
    val enabled: Boolean = true,
)

private fun String.normalized() = trim().replace(Regex("\\s+"), " ")

fun UiElement.shouldBeVisible(): UiElement = apply {
    if (!visible) throw AssertionError("$locator: nu este vizibil")
}

fun UiElement.shouldBeEnabled(): UiElement = apply {
    if (!enabled) throw AssertionError("$locator: este dezactivat")
}

fun UiElement.shouldHaveText(
    expected: String,
    ignoreCase: Boolean = false,
): UiElement = apply {
    val actual = text.normalized()
    if (!actual.equals(expected.normalized(), ignoreCase))
        throw AssertionError(
            "$locator: text așteptat '$expected' dar a fost '$actual'")
}
```
