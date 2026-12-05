---
title: "Sesiunea 8: Proiect Final Capstone & Integrare CI/CD – Java vs. Kotlin"
description: "Proiect final Capstone: framework hibrid API + UI, configurație multi-mediu, rapoarte Allure, GitHub Actions CI/CD, Quality Gate și 4 provocări interactive."
---

<script setup>
// jvm-s8-c1
const jvm_s8_c1_title = "Provocarea 1: Comanda Maven pentru Pipeline"
const jvm_s8_c1_description = "Implementează buildMavenCommand(groups, browser, headless) care returnează comanda \"mvn -B test -Dgroups=<groups> -Dbrowser=<browser> -Dheadless=<true|false>\". Dacă groups este gol (\"\"), partea -Dgroups=... lipsește complet (se rulează toate testele)."
const jvm_s8_c1_hint = "Pornește cu \"mvn -B test\", adaugă \" -Dgroups=\" + groups doar dacă groups nu este \"\", apoi adaugă mereu browserul și headless. -B (batch mode) face log-urile din CI mai curate."
const jvm_s8_c1_initialJava = `public class MavenCommand {
    // "mvn -B test -Dgroups=smoke -Dbrowser=chrome -Dheadless=true" (fara -Dgroups daca groups e "")
    public static String buildMavenCommand(String groups, String browser, boolean headless) {
        // TODO: adauga -Dgroups doar cand groups nu e gol
        return "mvn -B test -Dgroups=" + groups + " -Dbrowser=" + browser;
    }

    public static void main(String[] args) {
        System.out.println(buildMavenCommand("smoke", "chrome", true));
        System.out.println(buildMavenCommand("", "firefox", false));
    }
}`
const jvm_s8_c1_initialKotlin = `// "mvn -B test -Dgroups=smoke -Dbrowser=chrome -Dheadless=true" (fara -Dgroups daca groups e "")
fun buildMavenCommand(groups: String, browser: String, headless: Boolean): String {
    // TODO: adauga -Dgroups doar cand groups nu e gol
    return "mvn -B test -Dgroups=$groups -Dbrowser=$browser"
}

fun main() {
    println(buildMavenCommand("smoke", "chrome", true))
    println(buildMavenCommand("", "firefox", false))
}`
const jvm_s8_c1_javaSolution = `public class MavenCommand {
    public static String buildMavenCommand(String groups, String browser, boolean headless) {
        String command = "mvn -B test";
        if (!groups.equals("")) {
            command = command + " -Dgroups=" + groups;
        }
        return command + " -Dbrowser=" + browser + " -Dheadless=" + headless;
    }
}`
const jvm_s8_c1_kotlinSolution = `fun buildMavenCommand(groups: String, browser: String, headless: Boolean): String {
    var command = "mvn -B test"
    if (groups != "") {
        command = command + " -Dgroups=" + groups
    }
    return "$command -Dbrowser=$browser -Dheadless=$headless"
}`
const jvm_s8_c1_tests = [
  {
    "name": "Job-ul smoke de pe pull request",
    "call": "buildMavenCommand(\"smoke\", \"chrome\", true)",
    "expected": "mvn -B test -Dgroups=smoke -Dbrowser=chrome -Dheadless=true"
  },
  {
    "name": "Fără grupuri: rulează tot",
    "call": "buildMavenCommand(\"\", \"firefox\", false)",
    "expected": "mvn -B test -Dbrowser=firefox -Dheadless=false"
  },
  {
    "name": "Regression de noapte",
    "call": "buildMavenCommand(\"regression\", \"chrome\", true)",
    "expected": "mvn -B test -Dgroups=regression -Dbrowser=chrome -Dheadless=true"
  },
  {
    "name": "Mai multe grupuri separate prin virgulă",
    "call": "buildMavenCommand(\"smoke,api\", \"edge\", true)",
    "expected": "mvn -B test -Dgroups=smoke,api -Dbrowser=edge -Dheadless=true"
  }
]

// jvm-s8-c2
const jvm_s8_c2_title = "Provocarea 2: Prioritatea din Jira Devine Severitate în Allure"
const jvm_s8_c2_description = "Implementează allureSeverity(priority) care transformă prioritatea unui caz de test în severitatea Allure: \"P1\" -> \"blocker\", \"P2\" -> \"critical\", \"P3\" -> \"normal\", \"P4\" -> \"minor\". Orice altă valoare (inclusiv null) devine \"trivial\"."
const jvm_s8_c2_hint = "Verifică întâi null. În Java poți folosi switch (priority) cu case \"P1\": return \"blocker\"; ... default: return \"trivial\". În Kotlin folosește if / else if."
const jvm_s8_c2_initialJava = `public class SeverityMapper {
    // P1 blocker, P2 critical, P3 normal, P4 minor, altfel trivial
    public static String allureSeverity(String priority) {
        // TODO: verifica null si mapeaza fiecare prioritate
        return "normal";
    }

    public static void main(String[] args) {
        System.out.println("P1 -> " + allureSeverity("P1"));
        System.out.println("P4 -> " + allureSeverity("P4"));
    }
}`
const jvm_s8_c2_initialKotlin = `// P1 blocker, P2 critical, P3 normal, P4 minor, altfel trivial
fun allureSeverity(priority: String?): String {
    // TODO: verifica null si mapeaza fiecare prioritate
    return "normal"
}

fun main() {
    val p1 = allureSeverity("P1")
    val p4 = allureSeverity("P4")
    println("P1 -> $p1")
    println("P4 -> $p4")
}`
const jvm_s8_c2_javaSolution = `public class SeverityMapper {
    public static String allureSeverity(String priority) {
        if (priority == null) {
            return "trivial";
        }
        switch (priority) {
            case "P1":
                return "blocker";
            case "P2":
                return "critical";
            case "P3":
                return "normal";
            case "P4":
                return "minor";
            default:
                return "trivial";
        }
    }
}`
const jvm_s8_c2_kotlinSolution = `fun allureSeverity(priority: String?): String {
    if (priority == "P1") {
        return "blocker"
    } else if (priority == "P2") {
        return "critical"
    } else if (priority == "P3") {
        return "normal"
    } else if (priority == "P4") {
        return "minor"
    }
    return "trivial"
}`
const jvm_s8_c2_tests = [
  {
    "name": "P1 -> blocker",
    "call": "allureSeverity(\"P1\")",
    "expected": "blocker"
  },
  {
    "name": "P2 -> critical",
    "call": "allureSeverity(\"P2\")",
    "expected": "critical"
  },
  {
    "name": "P3 -> normal",
    "call": "allureSeverity(\"P3\")",
    "expected": "normal"
  },
  {
    "name": "P4 -> minor",
    "call": "allureSeverity(\"P4\")",
    "expected": "minor"
  },
  {
    "name": "Prioritate necunoscută -> trivial",
    "call": "allureSeverity(\"P9\")",
    "expected": "trivial"
  },
  {
    "name": "null -> trivial, fără NullPointerException",
    "call": "allureSeverity(null)",
    "expected": "trivial"
  }
]

// jvm-s8-c3
const jvm_s8_c3_title = "Provocarea 3: Verdictul Quality Gate-ului"
const jvm_s8_c3_description = "Implementează pipelineVerdict(statuses) pentru statusurile Allure ale unei rulări (\"passed\", \"failed\", \"broken\", \"skipped\"). Returnează \"NO_TESTS\" pentru o listă goală; \"FAILED\" dacă există cel puțin un \"failed\"; altfel \"UNSTABLE\" dacă există cel puțin un \"broken\"; altfel \"SUCCESS\" (testele skipped nu blochează pipeline-ul)."
const jvm_s8_c3_hint = "Tratează întâi lista goală. Apoi parcurge lista o singură dată și ține două variabile boolean: hasFailed și hasBroken. La final aplică regulile în ordinea FAILED, UNSTABLE, SUCCESS."
const jvm_s8_c3_initialJava = `import java.util.List;

public class QualityGate {
    // NO_TESTS / FAILED / UNSTABLE / SUCCESS
    public static String pipelineVerdict(List<String> statuses) {
        // TODO: lista goala, apoi hasFailed / hasBroken
        return "SUCCESS";
    }

    public static void main(String[] args) {
        System.out.println(pipelineVerdict(List.of("passed", "broken", "skipped")));
    }
}`
const jvm_s8_c3_initialKotlin = `// NO_TESTS / FAILED / UNSTABLE / SUCCESS
fun pipelineVerdict(statuses: List<String>): String {
    // TODO: lista goala, apoi hasFailed / hasBroken
    return "SUCCESS"
}

fun main() {
    val run = listOf("passed", "broken", "skipped")
    println(pipelineVerdict(run))
}`
const jvm_s8_c3_javaSolution = `import java.util.List;

public class QualityGate {
    public static String pipelineVerdict(List<String> statuses) {
        if (statuses.size() == 0) {
            return "NO_TESTS";
        }
        boolean hasFailed = false;
        boolean hasBroken = false;
        for (String status : statuses) {
            if (status.equals("failed")) {
                hasFailed = true;
            }
            if (status.equals("broken")) {
                hasBroken = true;
            }
        }
        if (hasFailed) {
            return "FAILED";
        }
        return hasBroken ? "UNSTABLE" : "SUCCESS";
    }
}`
const jvm_s8_c3_kotlinSolution = `fun pipelineVerdict(statuses: List<String>): String {
    if (statuses.size == 0) {
        return "NO_TESTS"
    }
    var hasFailed = false
    var hasBroken = false
    for (status in statuses) {
        if (status == "failed") {
            hasFailed = true
        }
        if (status == "broken") {
            hasBroken = true
        }
    }
    if (hasFailed) {
        return "FAILED"
    }
    if (hasBroken) {
        return "UNSTABLE"
    }
    return "SUCCESS"
}`
const jvm_s8_c3_tests = [
  {
    "name": "Totul passed: SUCCESS",
    "call": "pipelineVerdict([\"passed\", \"passed\"])",
    "expected": "SUCCESS"
  },
  {
    "name": "Un test broken: UNSTABLE",
    "call": "pipelineVerdict([\"passed\", \"broken\", \"skipped\"])",
    "expected": "UNSTABLE"
  },
  {
    "name": "failed are prioritate față de broken",
    "call": "pipelineVerdict([\"broken\", \"passed\", \"failed\"])",
    "expected": "FAILED"
  },
  {
    "name": "Testele skipped nu blochează",
    "call": "pipelineVerdict([\"skipped\", \"passed\"])",
    "expected": "SUCCESS"
  },
  {
    "name": "Listă goală: NO_TESTS",
    "call": "pipelineVerdict([])",
    "expected": "NO_TESTS"
  }
]

// jvm-s8-c4
const jvm_s8_c4_title = "Provocarea 4: Workflow-ul Se Declanșează pe Pull Request?"
const jvm_s8_c4_description = "Primești liniile unui fișier .github/workflows/tests.yml. Implementează hasTrigger(lines, trigger) care returnează true dacă există o linie care, după trim(), este exact trigger + \":\" (de exemplu \"pull_request:\" sau \"schedule:\")."
const jvm_s8_c4_hint = "Parcurge liniile, aplică trim() pe fiecare și compară cu trigger + \":\" (equals în Java, == în Kotlin). Returnează true la prima potrivire și false după buclă."
const jvm_s8_c4_initialJava = `import java.util.List;

public class WorkflowCheck {
    // true daca o linie (dupa trim) este exact trigger + ":"
    public static boolean hasTrigger(List<String> lines, String trigger) {
        // TODO: BUG – contains gaseste si "pull_request_target:"; compara linia intreaga dupa trim()
        for (String line : lines) {
            if (line.contains(trigger)) {
                return true;
            }
        }
        return false;
    }

    public static void main(String[] args) {
        List<String> yml = List.of("name: tests", "on:", "  push:", "    branches: [main]", "  pull_request:");
        System.out.println(hasTrigger(yml, "pull_request"));
    }
}`
const jvm_s8_c4_initialKotlin = `// true daca o linie (dupa trim) este exact trigger + ":"
fun hasTrigger(lines: List<String>, trigger: String): Boolean {
    // TODO: BUG – contains gaseste si "pull_request_target:"; compara linia intreaga dupa trim()
    for (line in lines) {
        if (line.contains(trigger)) {
            return true
        }
    }
    return false
}

fun main() {
    val yml = listOf("name: tests", "on:", "  push:", "    branches: [main]", "  pull_request:")
    println(hasTrigger(yml, "pull_request"))
}`
const jvm_s8_c4_javaSolution = `import java.util.List;

public class WorkflowCheck {
    public static boolean hasTrigger(List<String> lines, String trigger) {
        for (String line : lines) {
            if (line.trim().equals(trigger + ":")) {
                return true;
            }
        }
        return false;
    }
}`
const jvm_s8_c4_kotlinSolution = `fun hasTrigger(lines: List<String>, trigger: String): Boolean {
    for (line in lines) {
        if (line.trim() == trigger + ":") {
            return true
        }
    }
    return false
}`
const jvm_s8_c4_tests = [
  {
    "name": "pull_request este declarat",
    "call": "hasTrigger([\"name: tests\", \"on:\", \"  push:\", \"    branches: [main]\", \"  pull_request:\"], \"pull_request\")",
    "expected": true
  },
  {
    "name": "pull_request lipsește",
    "call": "hasTrigger([\"name: tests\", \"on:\", \"  push:\"], \"pull_request\")",
    "expected": false
  },
  {
    "name": "pull_request_target nu este pull_request",
    "call": "hasTrigger([\"on:\", \"  pull_request_target:\"], \"pull_request\")",
    "expected": false
  },
  {
    "name": "Rularea programată (schedule)",
    "call": "hasTrigger([\"on:\", \"  schedule:\", \"    - cron: '0 2 * * *'\"], \"schedule\")",
    "expected": true
  },
  {
    "name": "Fișier gol",
    "call": "hasTrigger([], \"push\")",
    "expected": false
  }
]

// jvm-s8-ch1
const jvm_s8_ch1_title = "Mini-Lab Cap. 1: Clasificare Strat Test Hibrid (classifyTestLayer)"
const jvm_s8_ch1_description = "Returnează \"API\" dacă testName conține \"Api\", \"UI\" dacă conține \"Ui\", altfel \"UNIT\"."
const jvm_s8_ch1_hint = "Verifică .contains(\"Api\"), apoi .contains(\"Ui\")."
const jvm_s8_ch1_initialJava = `public class LayerClassifier {
    public static String classifyTestLayer(String testName) {
        // TODO: Api -> API, Ui -> UI, altfel UNIT
        return "UNIT";
    }

    public static void main(String[] args) {
        System.out.println(classifyTestLayer("LoginApiTest"));
    }
}`
const jvm_s8_ch1_initialKotlin = `fun classifyTestLayer(testName: String): String {
    // TODO: Api -> API, Ui -> UI, altfel UNIT
    return "UNIT"
}

fun main() {
    println(classifyTestLayer("LoginApiTest"))
}`
const jvm_s8_ch1_javaSolution = `public class LayerClassifier {
    public static String classifyTestLayer(String testName) {
        if (testName.contains("Api")) return "API";
        if (testName.contains("Ui")) return "UI";
        return "UNIT";
    }
}`
const jvm_s8_ch1_kotlinSolution = `fun classifyTestLayer(testName: String): String {
    if (testName.contains("Api")) return "API"
    if (testName.contains("Ui")) return "UI"
    return "UNIT"
}`
const jvm_s8_ch1_tests = [
  {
    "name": "LoginApiTest -> API",
    "call": "classifyTestLayer(\"LoginApiTest\")",
    "expected": "API"
  },
  {
    "name": "CheckoutUiTest -> UI",
    "call": "classifyTestLayer(\"CheckoutUiTest\")",
    "expected": "UI"
  },
  {
    "name": "PriceCalcTest -> UNIT",
    "call": "classifyTestLayer(\"PriceCalcTest\")",
    "expected": "UNIT"
  }
]

// jvm-s8-ch2
const jvm_s8_ch2_title = "Mini-Lab Cap. 2: Ordinea de Precedență Config (resolveConfigValue)"
const jvm_s8_ch2_description = "Returnează prima valoare ne-null și ne-goală în ordinea: cliVal > envVal > defaultVal."
const jvm_s8_ch2_hint = "Verifică pe rând cliVal, apoi envVal, altfel returnează defaultVal."
const jvm_s8_ch2_initialJava = `public class ConfigPrecedence {
    public static String resolveConfigValue(String cliVal, String envVal, String defaultVal) {
        // TODO: CLI > ENV > default
        return defaultVal;
    }

    public static void main(String[] args) {
        System.out.println(resolveConfigValue(null, "staging", "local"));
    }
}`
const jvm_s8_ch2_initialKotlin = `fun resolveConfigValue(cliVal: String?, envVal: String?, defaultVal: String): String {
    // TODO: CLI > ENV > default
    return defaultVal
}

fun main() {
    println(resolveConfigValue(null, "staging", "local"))
}`
const jvm_s8_ch2_javaSolution = `public class ConfigPrecedence {
    public static String resolveConfigValue(String cliVal, String envVal, String defaultVal) {
        if (cliVal != null && !cliVal.equals("")) return cliVal;
        if (envVal != null && !envVal.equals("")) return envVal;
        return defaultVal;
    }
}`
const jvm_s8_ch2_kotlinSolution = `fun resolveConfigValue(cliVal: String?, envVal: String?, defaultVal: String): String {
    if (cliVal != null && !cliVal.equals("")) return cliVal
    if (envVal != null && !envVal.equals("")) return envVal
    return defaultVal
}`
const jvm_s8_ch2_tests = [
  {
    "name": "CLI câștigă",
    "call": "resolveConfigValue(\"prod\", \"staging\", \"local\")",
    "expected": "prod"
  },
  {
    "name": "ENV câștigă când CLI e null",
    "call": "resolveConfigValue(null, \"staging\", \"local\")",
    "expected": "staging"
  },
  {
    "name": "Default fallback",
    "call": "resolveConfigValue(\"\", null, \"local\")",
    "expected": "local"
  }
]

// jvm-s8-ch3
const jvm_s8_ch3_title = "Mini-Lab Cap. 3: Regula Cleanup Hibrid (shouldCleanupResource)"
const jvm_s8_ch3_description = "Returnează true dacă createdId nu este null și nu este gol — cleanup-ul trebuie să ruleze indiferent dacă testPassed este true sau false!"
const jvm_s8_ch3_hint = "Ignoră testPassed și verifică doar createdId != null && !createdId.equals(\"\")."
const jvm_s8_ch3_initialJava = `public class CleanupRule {
    public static boolean shouldCleanupResource(String createdId, boolean testPassed) {
        // TODO: cleanup ruleaza mereu cand exista createdId
        return false;
    }

    public static void main(String[] args) {
        System.out.println(shouldCleanupResource("usr_99", false));
    }
}`
const jvm_s8_ch3_initialKotlin = `fun shouldCleanupResource(createdId: String?, testPassed: Boolean): Boolean {
    // TODO: cleanup ruleaza mereu cand exista createdId
    return false
}

fun main() {
    println(shouldCleanupResource("usr_99", false))
}`
const jvm_s8_ch3_javaSolution = `public class CleanupRule {
    public static boolean shouldCleanupResource(String createdId, boolean testPassed) {
        return createdId != null && !createdId.equals("");
    }
}`
const jvm_s8_ch3_kotlinSolution = `fun shouldCleanupResource(createdId: String?, testPassed: Boolean): Boolean {
    return createdId != null && !createdId.equals("")
}`
const jvm_s8_ch3_tests = [
  {
    "name": "Cleanup chiar dacă testul pică",
    "call": "shouldCleanupResource(\"usr_99\", false)",
    "expected": true
  },
  {
    "name": "Fără ID -> nu e nimic de șters",
    "call": "shouldCleanupResource(null, true)",
    "expected": false
  }
]

// jvm-s8-ch4
const jvm_s8_ch4_title = "Mini-Lab Cap. 4: Status Allure failed vs. broken (classifyAllureStatus)"
const jvm_s8_ch4_description = "În Allure, \"AssertionError\" produce statusul \"failed\", iar orice altă excepție produce \"broken\"."
const jvm_s8_ch4_hint = "Verifică exceptionName.equals(\"AssertionError\")."
const jvm_s8_ch4_initialJava = `public class AllureMapper {
    public static String classifyAllureStatus(String exceptionName) {
        // TODO: AssertionError -> "failed", altfel "broken"
        return "broken";
    }

    public static void main(String[] args) {
        System.out.println(classifyAllureStatus("AssertionError"));
    }
}`
const jvm_s8_ch4_initialKotlin = `fun classifyAllureStatus(exceptionName: String): String {
    // TODO: AssertionError -> "failed", altfel "broken"
    return "broken"
}

fun main() {
    println(classifyAllureStatus("AssertionError"))
}`
const jvm_s8_ch4_javaSolution = `public class AllureMapper {
    public static String classifyAllureStatus(String exceptionName) {
        if (exceptionName.equals("AssertionError")) return "failed";
        return "broken";
    }
}`
const jvm_s8_ch4_kotlinSolution = `fun classifyAllureStatus(exceptionName: String): String {
    if (exceptionName == "AssertionError") return "failed"
    return "broken"
}`
const jvm_s8_ch4_tests = [
  {
    "name": "AssertionError -> failed",
    "call": "classifyAllureStatus(\"AssertionError\")",
    "expected": "failed"
  },
  {
    "name": "WebDriverException -> broken",
    "call": "classifyAllureStatus(\"WebDriverException\")",
    "expected": "broken"
  }
]

// jvm-s8-ch5
const jvm_s8_ch5_title = "Mini-Lab Cap. 5: Validare Matrice GitHub Actions (isMatrixJobValid)"
const jvm_s8_ch5_description = "Returnează true dacă jdkVersion >= 21 ȘI os este \"ubuntu-latest\", \"macos-latest\" sau \"windows-latest\"."
const jvm_s8_ch5_hint = "Verifică jdkVersion >= 21 && List.of(...).contains(os)."
const jvm_s8_ch5_initialJava = `import java.util.List;

public class MatrixGuard {
    public static boolean isMatrixJobValid(String os, int jdkVersion) {
        // TODO: jdk >= 21 si runner GitHub Actions valid
        return false;
    }

    public static void main(String[] args) {
        System.out.println(isMatrixJobValid("ubuntu-latest", 21));
    }
}`
const jvm_s8_ch5_initialKotlin = `fun isMatrixJobValid(os: String, jdkVersion: Int): Boolean {
    // TODO: jdk >= 21 si runner GitHub Actions valid
    return false
}

fun main() {
    println(isMatrixJobValid("ubuntu-latest", 21))
}`
const jvm_s8_ch5_javaSolution = `import java.util.List;

public class MatrixGuard {
    public static boolean isMatrixJobValid(String os, int jdkVersion) {
        return jdkVersion >= 21 && List.of("ubuntu-latest", "macos-latest", "windows-latest").contains(os);
    }
}`
const jvm_s8_ch5_kotlinSolution = `fun isMatrixJobValid(os: String, jdkVersion: Int): Boolean {
    return jdkVersion >= 21 && listOf("ubuntu-latest", "macos-latest", "windows-latest").contains(os)
}`
const jvm_s8_ch5_tests = [
  {
    "name": "ubuntu-latest + JDK 21 -> true",
    "call": "isMatrixJobValid(\"ubuntu-latest\", 21)",
    "expected": true
  },
  {
    "name": "JDK 11 -> false",
    "call": "isMatrixJobValid(\"ubuntu-latest\", 11)",
    "expected": false
  },
  {
    "name": "OS necunoscut -> false",
    "call": "isMatrixJobValid(\"centos-7\", 21)",
    "expected": false
  }
]

// jvm-s8-ch6
const jvm_s8_ch6_title = "Mini-Lab Cap. 6: Procent Rată de Succes (passRatePercent)"
const jvm_s8_ch6_description = "Calculează procentajul întreg al testelor trecute: (passed * 100) / total. Dacă total <= 0, returnează 0."
const jvm_s8_ch6_hint = "Înmulțește cu 100 ÎNAINTE de împărțire (altfel passed / total dă 0 în aritmetica întreagă!)."
const jvm_s8_ch6_initialJava = `public class PassRate {
    public static int passRatePercent(int passed, int total) {
        // TODO: (passed * 100) / total, sau 0 daca total <= 0
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(passRatePercent(19, 20));
    }
}`
const jvm_s8_ch6_initialKotlin = `fun passRatePercent(passed: Int, total: Int): Int {
    // TODO: (passed * 100) / total, sau 0 daca total <= 0
    return 0
}

fun main() {
    println(passRatePercent(19, 20))
}`
const jvm_s8_ch6_javaSolution = `public class PassRate {
    public static int passRatePercent(int passed, int total) {
        if (total <= 0) return 0;
        return (passed * 100) / total;
    }
}`
const jvm_s8_ch6_kotlinSolution = `fun passRatePercent(passed: Int, total: Int): Int {
    if (total <= 0) return 0
    return (passed * 100) / total
}`
const jvm_s8_ch6_tests = [
  {
    "name": "19/20 -> 95%",
    "call": "passRatePercent(19, 20)",
    "expected": 95
  },
  {
    "name": "0/0 -> 0%",
    "call": "passRatePercent(0, 0)",
    "expected": 0
  },
  {
    "name": "10/10 -> 100%",
    "call": "passRatePercent(10, 10)",
    "expected": 100
  }
]

// jvm-s8-ch7
const jvm_s8_ch7_title = "Mini-Lab Cap. 7: Audit Secrete în YAML CI (hasHardcodedSecret)"
const jvm_s8_ch7_description = "Returnează true dacă linia YAML conține \"password:\" sau \"api_key:\" și NU folosește referința sigură \"secrets.\"."
const jvm_s8_ch7_hint = "Verifică (line.contains(\"password:\") || line.contains(\"api_key:\")) && !line.contains(\"secrets.\")."
const jvm_s8_ch7_initialJava = `public class CiSecretScan {
    public static boolean hasHardcodedSecret(String yamlLine) {
        // TODO: detecteaza password: sau api_key: fara secrets.
        return false;
    }

    public static void main(String[] args) {
        System.out.println(hasHardcodedSecret("password: admin123"));
    }
}`
const jvm_s8_ch7_initialKotlin = `fun hasHardcodedSecret(yamlLine: String): Boolean {
    // TODO: detecteaza password: sau api_key: fara secrets.
    return false
}

fun main() {
    println(hasHardcodedSecret("password: admin123"))
}`
const jvm_s8_ch7_javaSolution = `public class CiSecretScan {
    public static boolean hasHardcodedSecret(String yamlLine) {
        boolean mentionsSecret = yamlLine.contains("password:") || yamlLine.contains("api_key:");
        return mentionsSecret && !yamlLine.contains("secrets.");
    }
}`
const jvm_s8_ch7_kotlinSolution = `fun hasHardcodedSecret(yamlLine: String): Boolean {
    val mentionsSecret = yamlLine.contains("password:") || yamlLine.contains("api_key:")
    return mentionsSecret && !yamlLine.contains("secrets.")
}`
const jvm_s8_ch7_tests = [
  {
    "name": "Parolă hardcodată -> true",
    "call": "hasHardcodedSecret(\"password: admin123\")",
    "expected": true
  },
  {
    "name": "Referință GitHub Secrets -> false",
    "call": "hasHardcodedSecret(\"password: secrets.QA_PASS\")",
    "expected": false
  },
  {
    "name": "Linie obișnuită -> false",
    "call": "hasHardcodedSecret(\"runs-on: ubuntu-latest\")",
    "expected": false
  }
]
</script>

# **Sesiunea 8: Proiect Final Capstone & Integrare CI/CD – Java vs. Kotlin**

<CourseProgress :total="8" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/java-kotlin-for-testing/session-8.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/java-kotlin-for-testing/session-8-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă codul sursă (ZIP)</a>
  <a href="/downloads/java-kotlin-for-testing/QA_JK_Framework_Final.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă Framework-ul Final (ZIP)</a>
</div>


**🎯 Obiective de învățare**

La finalul acestei sesiuni vei putea să:

- proiectezi un framework de testare **hibrid** (API + UI) pe JVM, cu module Java și Kotlin care împart aceleași concepte;
- separi configurația de cod: URL-uri, browser, timp de așteptare și secrete citite din proprietăți de sistem, variabile de mediu și valori implicite, într-o ordine clară;
- scrii teste hibride: pregătești datele prin API (Sesiunea 6), verifici rezultatul prin UI (Sesiunea 7) și faci curățenie după tine;
- generezi rapoarte **Allure** din testele JUnit 5 și Kotest: pași, severitate, atașamente, istoric, plus diferența dintre `failed` și `broken`;
- scrii un workflow **GitHub Actions** complet: declanșatori, matrice de browsere, cache Maven, artefacte și raportul Allure, cu versiunile actuale ale acțiunilor oficiale;
- faci pipeline-ul robust: teste instabile (*flaky*), re-rulări, carantină, paralelism, *quality gate*;
- recunoști riscurile de securitate din CI (secrete, fork-uri, dependențe compromise) și greșelile tipice din workflow-urile generate de AI;
- rezolvi patru provocări practice în ambele limbaje și predai proiectul final al cursului.

> 💡 Știai că? Ca în Sesiunea 7, toate exemplele marcate cu „Rezultatul rulării” au fost **compilate și rulate pe un JVM real** (Java 21 prin Compiler Explorer, Kotlin 2.0.21 prin serverul oficial Kotlin Playground), iar ieșirea e cea reală. Codul care are nevoie de Allure, JUnit, Selenium, Playwright sau GitHub Actions a fost verificat pe documentația oficială, în versiunile din 5 decembrie 2026: Allure Java 3.2.0 (`allure-jupiter`), allure-maven 3.2.0, AspectJ 1.9.27, `actions/checkout@v7`, `actions/setup-java@v6`, `actions/upload-artifact@v7`.

---

## **Capitolul 1: Arhitectura framework-ului hibrid 🏗️**

**🧠 Perspectivă**

În șapte sesiuni am adunat toate piesele: sintaxa și tipurile (Sesiunile 1–2), colecțiile și funcțiile (Sesiunea 3), clasele și interfețele (Sesiunea 4), JUnit 5 și Kotest (Sesiunea 5), RestAssured și hapifyMe (Sesiunea 6), Page Object Model cu Selenium și Playwright (Sesiunea 7). Proiectul final le pune în același depozit Git, cu o structură pe care un coleg nou o poate înțelege în zece minute și un pipeline care o rulează la fiecare modificare. În IT Masterclass (Sesiunea 5) ai văzut cum se compilează și se împachetează o aplicație Java; în QA Manual ai învățat ce înseamnă un raport de test util. Aici le legăm: codul de test devine un produs, cu arhitectură, configurație, raport și livrare continuă.

### 1.1 Ce înseamnă „hibrid”

Un framework hibrid testează aceeași aplicație pe mai multe niveluri, cu aceleași reguli de organizare. În proiectul nostru:

- **testele API** verifică logica de business direct prin HTTP: rapide, stabile, multe;
- **testele UI** verifică fluxurile importante prin browser, cu Page Objects: puține, alese cu grijă;
- **testele hibride** combină cele două: creează datele prin API, verifică rezultatul în interfață, șterg datele tot prin API.

Ideea nu e nouă, dar de cele mai multe ori e aplicată pe jumătate. Echipele au fie un proiect de teste API (Postman, RestAssured), fie unul de teste UI (Selenium, Playwright), cu configurații, convenții și rapoarte diferite. Un framework hibrid le unește: aceeași configurație, aceleași date de test, același raport Allure și același pipeline.

![Fig. 1 — Arhitectura framework-ului hibrid QualiAdept](/images/sessions/java-kotlin-for-testing/jk_s8/fig01_hybrid_architecture.png)

*Fig. 1 — Arhitectura framework-ului hibrid:*

- **Testele (sus)**: JUnit 5 în modulul `java-tests`, Kotest în `kotlin-tests`. Conțin doar scenariul și aserțiunile.
- **Stratul de domeniu**: clienți API (`EmployeeApi`, `AuthApi`) și Page Objects (`LoginPage`, `PimPage`). Ambele vorbesc limba aplicației, nu a protocolului.
- **Stratul de bază (`core`)**: configurația, clientul HTTP, adaptorul de driver, generatorul de date de test.
- **Unelte**: RestAssured / `java.net.http` pentru API, Selenium sau Playwright pentru UI, Allure pentru raport.
- **Regula din Sesiunea 7 rămâne valabilă**: fiecare strat știe doar de stratul de dedesubt.

#### 💡 Analogia QualiAdept: „Mașina hibridă”

O mașină hibridă are două motoare, unul electric și unul cu ardere internă, dar un singur volan, un singur bord și un singur rezervor de reguli. Șoferul nu alege manual motorul la fiecare semafor: sistemul folosește motorul electric la viteze mici și pe cel termic când e nevoie de putere. Un framework hibrid face la fel: testele API sunt motorul electric (ieftin, rapid, folosit cât mai des), testele UI sunt motorul termic (puternic, scump, folosit doar unde aduce valoare). Configurația, raportul și pipeline-ul sunt bordul comun.

![Foto 1 — Sistemul hibrid al unei Toyota Prius](/images/sessions/java-kotlin-for-testing/photos/jk_s8_hybrid.jpg)

*Foto 1 — Sistemul hibrid al unei Toyota Prius: două motoare, o singură logică de control. La fel, un framework hibrid are teste API și UI, dar o singură configurație, un singur raport și un singur pipeline. Sursa: TTTNIS, Wikimedia Commons, licență CC0*

### 1.2 Structura depozitului

Am păstrat structura multi-modul din toate sesiunile, ca proiectul final să fie continuarea firească a celor anterioare:

```text
qualiadept-java-kotlin-for-testing/
├── pom.xml                         ← părinte: versiuni, BOM-uri, pluginuri comune
├── .github/workflows/tests.yml     ← pipeline-ul GitHub Actions (Capitolul 5)
├── java-tests/
│   ├── pom.xml
│   └── src/
│       ├── main/java/eu/qualiadept/jvm/s8/core/    TestConfig, Secrets, TestData
│       ├── main/java/eu/qualiadept/jvm/s8/api/     EmployeeApi (client HTTP)
│       ├── main/java/eu/qualiadept/jvm/s8/pages/   LoginPage, PimPage
│       └── test/java/eu/qualiadept/jvm/s8/         ApiTest, UiTest, HybridTest, ChallengesTest
│           └── resources/allure.properties, junit-platform.properties
└── kotlin-tests/
    ├── pom.xml
    └── src/
        ├── main/kotlin/eu/qualiadept/jvm/s8/{core,api,pages}/
        └── test/kotlin/eu/qualiadept/jvm/s8/      ApiSpec, HybridSpec, ChallengesSpec
```

![Fig. 2 — Modulele Maven și pachetele framework-ului final](/images/sessions/java-kotlin-for-testing/jk_s8/fig02_modules.png)

*Fig. 2 — Modulele Maven și pachetele framework-ului final:*

- **Părintele `pom.xml`** fixează o singură dată versiunile: Java 21, Kotlin 2.0.21, JUnit 5.14.5, Allure 3.2.0, Selenium 4.54.0, Playwright 1.65.2. Modulele nu repetă versiuni.
- **`java-tests` și `kotlin-tests`** au aceeași structură de pachete (`core`, `api`, `pages`), deci un tester care știe un modul se descurcă imediat în celălalt.
- **`.github/workflows/tests.yml`** stă la rădăcină, pentru că GitHub îl caută exact acolo.
- **`src/test/resources`** conține configurația Allure și a platformei JUnit, nu codul de test.

#### 💡 Analogia QualiAdept: „Deciziile scumpe de schimbat”

Grady Booch, unul dintre autorii UML, spune că arhitectura e formată din deciziile importante, cele pe care le măsori prin cât de scump e să le schimbi. Pentru un framework de testare, deciziile scumpe sunt puține și ușor de recunoscut: limbajul, unealta de UI, structura modulelor, felul în care vine configurația și formatul raportului. Restul (numele unei metode, ordinea parametrilor) se schimbă într-o după-amiază. Proiectul final fixează din prima zi tocmai deciziile scumpe, ca restul să poată evolua liber.

![Foto 2 — Grady Booch la Computer History Museum](/images/sessions/java-kotlin-for-testing/photos/jk_s8_booch.jpg)

*Foto 2 — Grady Booch, coautor al UML, în 2011. Arhitectura unui framework de teste înseamnă puținele decizii care costă mult dacă le schimbi mai târziu. Sursa: vonguard (Oakland), Flickr, prin Wikimedia Commons, licență CC BY-SA 2.0*

### 1.3 Câte teste de fiecare fel?

Piramida testării din QA Manual (Sesiunea 2) se aplică direct. Pentru aplicația OrangeHRM, un proiect final echilibrat ar putea arăta așa:

| Nivel | Număr orientativ | Durată tipică pe CI | Ce verifică |
|---|---|---|---|
| Unit (logică pură, provocări) | 40–60 | sub 5 s în total | reguli de business, parsare, utilitare |
| API | 25–40 | 20–60 s | endpoint-uri, coduri de stare, scheme JSON |
| Hibrid (API + UI) | 5–8 | 1–3 min | datele create prin API apar corect în interfață |
| UI end-to-end | 5–10 | 2–5 min | login, navigare, fluxurile critice |

![Fig. 3 — Piramida testelor în proiectul final](/images/sessions/java-kotlin-for-testing/jk_s8/fig03_test_pyramid.png)

*Fig. 3 — Piramida testelor în proiectul final:*

- **Baza largă**: testele unitare și cele API rulează la fiecare commit, în câteva zeci de secunde.
- **Vârful îngust**: testele UI și hibride rulează pe fiecare pull request, dar sunt puține și alese pentru riscul cel mai mare.
- **Inversarea piramidei** (sute de teste UI, câteva teste API) e cea mai frecventă cauză a pipeline-urilor lente și instabile.

#### 🕵️ Ochiul de Tester: arhitectura se vede în primul pull request al unui coleg nou

Cel mai bun test al unei arhitecturi de framework nu e o diagramă, ci primul pull request al unui coleg care a venit în echipă de o săptămână. Dacă a pus selectori în test, dacă a scris o parolă în cod sau dacă a creat o a doua clasă de configurație „ca să meargă”, structura nu e suficient de clară. Pune-i trei întrebări: unde se adaugă un endpoint nou, unde se adaugă o pagină nouă, de unde vine URL-ul mediului de test. Dacă răspunsul vine în mai puțin de un minut, arhitectura e bună.

#### 🧪 Exercițiu de reflexie

Gândește-te la proiectul de automatizare pe care îl cunoști cel mai bine (de la job sau din cursurile anterioare). Desenează pe o foaie straturile lui, ca în Fig. 1. Există un strat care „știe prea mult” (de exemplu, teste care construiesc singure cereri HTTP sau caută elemente în pagină)? Ce ai muta prima dată?

---


---

### ⚡ Mini-Lab Cap. 1: Clasificare Strat Test Hibrid (classifyTestLayer)

<JavaKotlinCompiler
  challenge-id="jvm-s8-ch1"
  :title="jvm_s8_ch1_title"
  :description="jvm_s8_ch1_description"
  :initial-java="jvm_s8_ch1_initialJava"
  :initial-kotlin="jvm_s8_ch1_initialKotlin"
  :java-solution="jvm_s8_ch1_javaSolution"
  :kotlin-solution="jvm_s8_ch1_kotlinSolution"
  :hint="jvm_s8_ch1_hint"
  :test-cases="jvm_s8_ch1_tests"
/>

---

## **Capitolul 2: Configurația – același cod, mai multe medii ⚙️**

**🧠 Perspectivă**

În Sesiunea 7 URL-ul OrangeHRM era o constantă în test, iar timpul de așteptare era scris în fiecare `WebDriverWait`. Pentru un curs e suficient; pentru un proiect real nu. Aceeași suită trebuie să ruleze pe laptopul tău, pe mediul de test al echipei și în GitHub Actions, cu browsere diferite, cu sau fără interfață grafică. Configurația devine o componentă a framework-ului, cu reguli clare: de unde citește, în ce ordine și ce nu are voie să apară niciodată în cod sau în log-uri.

### 2.1 Ordinea de prioritate

Folosim o regulă simplă, pe care o vei regăsi în Spring Boot, Gradle și majoritatea uneltelor JVM: **valoarea cea mai specifică câștigă**.

1. **Proprietatea de sistem** (`-Dbrowser=firefox` în linia de comandă Maven): cea mai specifică, aleasă pentru o singură rulare.
2. **Variabila de mediu** (`QA_BROWSER=firefox`): setată pe mașina de CI sau în workflow.
3. **Valoarea implicită din cod**: ce se întâmplă când nimeni nu a spus nimic.

![Fig. 4 — Ordinea în care se citește configurația](/images/sessions/java-kotlin-for-testing/jk_s8/fig04_config_precedence.png)

*Fig. 4 — Ordinea în care se citește configurația:*

- **`-D` din linia de comandă** câștigă întotdeauna. Așa poți rula o dată pe Firefox fără să schimbi nimic altceva.
- **Variabilele de mediu** sunt locul firesc pentru CI și pentru secrete (vin din `secrets` în GitHub Actions).
- **Valorile implicite** trebuie să fie sigure: mediul de test, browser headless, timp de așteptare rezonabil. Niciodată producția.
- **Secretele** (parole, token-uri) nu au valoare implicită și nu se afișează niciodată în clar.

Logica e ușor de scris și, mai important, ușor de testat fără CI, pentru că primește proprietățile și variabilele de mediu ca simple `Map`-uri:

```java
import java.time.Duration;
import java.util.Map;

class Main {
    /** Configurația unei rulări. Un record e imuabil: nimeni nu o poate schimba în timpul testelor. */
    record TestConfig(String baseUrl, String browser, boolean headless, Duration timeout) {

        static TestConfig from(Map<String, String> sys, Map<String, String> env) {
            return new TestConfig(
                pick(sys, env, "baseUrl", "QA_BASE_URL", "https://opensource-demo.orangehrmlive.com"),
                pick(sys, env, "browser", "QA_BROWSER", "chrome"),
                Boolean.parseBoolean(pick(sys, env, "headless", "QA_HEADLESS", "true")),
                Duration.ofSeconds(Long.parseLong(pick(sys, env, "timeoutSec", "QA_TIMEOUT_SEC", "10"))));
        }

        /** -D câștigă, apoi variabila de mediu, apoi valoarea implicită. */
        private static String pick(Map<String, String> sys, Map<String, String> env,
                                   String sysKey, String envKey, String fallback) {
            String v = sys.get(sysKey);
            if (v != null && !v.isBlank()) return v;
            v = env.get(envKey);
            if (v != null && !v.isBlank()) return v;
            return fallback;
        }
    }

    /** Un secret se poate folosi, dar nu se poate afișa. */
    static String mask(String secret) {
        if (secret == null || secret.isEmpty()) return "<lipsă>";
        return secret.charAt(0) + "*".repeat(Math.max(3, secret.length() - 1));
    }

    public static void main(String[] args) {
        System.out.println("Laptop:   " + TestConfig.from(Map.of(), Map.of()));
        System.out.println("CI:       " + TestConfig.from(Map.of(),
            Map.of("QA_BROWSER", "firefox", "QA_TIMEOUT_SEC", "20")));
        System.out.println("Rulare -D: " + TestConfig.from(Map.of("browser", "edge", "headless", "false"),
            Map.of("QA_BROWSER", "firefox")));
        System.out.println("Parola în log: " + mask("admin123"));
        System.out.println("Secret lipsă: " + mask(null));
    }
}
```
*Rezultatul rulării (Java 21):*

```text
Laptop:   TestConfig[baseUrl=https://opensource-demo.orangehrmlive.com, browser=chrome, headless=true, timeout=PT10S]
CI:       TestConfig[baseUrl=https://opensource-demo.orangehrmlive.com, browser=firefox, headless=true, timeout=PT20S]
Rulare -D: TestConfig[baseUrl=https://opensource-demo.orangehrmlive.com, browser=edge, headless=false, timeout=PT10S]
Parola în log: a*******
Secret lipsă: <lipsă>
```

```kotlin
import java.time.Duration

/** Configurația unei rulări. data class + val = imuabilă și cu toString() gata făcut. */
data class TestConfig(val baseUrl: String, val browser: String, val headless: Boolean, val timeout: Duration) {
    companion object {
        fun from(sys: Map<String, String>, env: Map<String, String>): TestConfig {
            /** -D câștigă, apoi variabila de mediu, apoi valoarea implicită. */
            fun pick(sysKey: String, envKey: String, fallback: String) =
                sys[sysKey]?.takeIf { it.isNotBlank() } ?: env[envKey]?.takeIf { it.isNotBlank() } ?: fallback

            return TestConfig(
                baseUrl = pick("baseUrl", "QA_BASE_URL", "https://opensource-demo.orangehrmlive.com"),
                browser = pick("browser", "QA_BROWSER", "chrome"),
                headless = pick("headless", "QA_HEADLESS", "true").toBoolean(),
                timeout = Duration.ofSeconds(pick("timeoutSec", "QA_TIMEOUT_SEC", "10").toLong()),
            )
        }
    }
}

/** Un secret se poate folosi, dar nu se poate afișa. */
fun mask(secret: String?): String =
    if (secret.isNullOrEmpty()) "<lipsă>" else secret.first() + "*".repeat(maxOf(3, secret.length - 1))

fun main() {
    println("Laptop:   ${TestConfig.from(emptyMap(), emptyMap())}")
    println("CI:       ${TestConfig.from(emptyMap(), mapOf("QA_BROWSER" to "firefox", "QA_TIMEOUT_SEC" to "20"))}")
    println("Rulare -D: ${TestConfig.from(mapOf("browser" to "edge", "headless" to "false"), mapOf("QA_BROWSER" to "firefox"))}")
    println("Parola în log: ${mask("admin123")}")
    println("Secret lipsă: ${mask(null)}")
}
```
*Rezultatul rulării (Kotlin 2.0.21):*

```text
Laptop:   TestConfig(baseUrl=https://opensource-demo.orangehrmlive.com, browser=chrome, headless=true, timeout=PT10S)
CI:       TestConfig(baseUrl=https://opensource-demo.orangehrmlive.com, browser=firefox, headless=true, timeout=PT20S)
Rulare -D: TestConfig(baseUrl=https://opensource-demo.orangehrmlive.com, browser=edge, headless=false, timeout=PT10S)
Parola în log: a*******
Secret lipsă: <lipsă>
```

În framework, apelul real e `TestConfig.from(toMap(System.getProperties()), System.getenv())`, făcut **o singură dată**, la pornirea suitei. Restul codului primește obiectul gata construit, deci nu citește variabile de mediu din zece locuri diferite.

#### ⚔️ Compară Java vs. Kotlin

| Aspect | ☕ Java 21 | 🟣 Kotlin 2.0 | Ce înseamnă pentru teste |
|---|---|---|---|
| Obiect de configurație imuabil | `record TestConfig(...)` | `data class TestConfig(val ...)` | Amândouă dau `equals`, `hashCode` și `toString` gratuit. |
| Cum arată `toString()` | `TestConfig[baseUrl=..., ...]` (paranteze drepte) | `TestConfig(baseUrl=..., ...)` (paranteze rotunde) | Diferența se vede în log-uri și în raportul Allure; conținutul e același. |
| Prima valoare nevidă | trei `if`-uri cu `isBlank()` | `?.takeIf { it.isNotBlank() } ?: ...` | Lanțul Elvis se citește exact ca regula de prioritate. |
| Funcție ajutătoare locală | metodă `private static` | funcție locală în `from(...)` | În Kotlin, `pick` nu poluează restul clasei. |
| Parametri numiți la construire | nu există; ordinea contează | `baseUrl = ..., browser = ...` | Mai greu să inversezi din greșeală două `String`-uri. |
| Conversii | `Boolean.parseBoolean`, `Long.parseLong` | `.toBoolean()`, `.toLong()` | Echivalente; Kotlin e mai scurt. |

> 💡 Știai că? `Boolean.parseBoolean("yes")` întoarce `false` fără nicio eroare: orice text diferit de `"true"` (fără să conteze literele mari) devine `false`. La fel face și `"yes".toBoolean()` în Kotlin. Dacă cineva setează `QA_HEADLESS=yes` în CI, suita va deschide un browser cu interfață grafică pe un server fără ecran. Un framework matur validează valorile și oprește rularea cu un mesaj clar.

### 2.2 Secretele nu stau în cod

Parola `admin123` a demo-ului OrangeHRM e publică, deci în curs o putem scrie liniștiți. Într-un proiect real, credențialele mediului de test sunt secrete ale echipei. Regulile sunt aceleași în orice limbaj:

- **secretele vin din variabile de mediu**, iar în GitHub Actions din `secrets.*` (Capitolul 5);
- **nu au valori implicite**: dacă lipsesc, testul care are nevoie de ele pică imediat, cu un mesaj clar;
- **nu apar în log-uri, în raportul Allure sau în numele testelor**: le maschezi, ca în funcția `mask` de mai sus;
- **nu ajung în Git**: fișierele locale de tip `.env` sau `local.properties` intră în `.gitignore`.

#### 🕵️ Ochiul de Tester: parametrii testului ajung în raport

Allure afișează parametrii testelor parametrizate și argumentele pașilor (`@Step("Login ca {user} / {password}")`). Un test scris „corect” poate astfel publica parola în raportul HTML, pe care apoi îl încarci ca artefact public în CI. Verifică raportul Allure cu ochii unui atacator: caută `password`, `token`, `secret`, `Authorization`. În Capitolul 4 vedem cum ascunzi un parametru în Allure.

#### 🧪 Exercițiu de reflexie

Fă lista tuturor valorilor care se schimbă între laptopul tău și mediul de CI pentru un proiect de testare pe care îl cunoști: URL-uri, utilizatori, browser, timp de așteptare, rezoluție, limbă. Care dintre ele sunt secrete? Pentru fiecare, decide dacă are voie să aibă o valoare implicită în cod.

---


---

### ⚡ Mini-Lab Cap. 2: Ordinea de Precedență Config (resolveConfigValue)

<JavaKotlinCompiler
  challenge-id="jvm-s8-ch2"
  :title="jvm_s8_ch2_title"
  :description="jvm_s8_ch2_description"
  :initial-java="jvm_s8_ch2_initialJava"
  :initial-kotlin="jvm_s8_ch2_initialKotlin"
  :java-solution="jvm_s8_ch2_javaSolution"
  :kotlin-solution="jvm_s8_ch2_kotlinSolution"
  :hint="jvm_s8_ch2_hint"
  :test-cases="jvm_s8_ch2_tests"
/>

---

## **Capitolul 3: Teste hibride – datele prin API, verificarea prin UI 🔀**

**🧠 Perspectivă**

În Sesiunea 7 testul PIM se baza pe faptul că demo-ul OrangeHRM are angajați, oricare ar fi ei. Am văzut însă că datele demo-ului se schimbă sub ochii noștri. Soluția profesionistă e ca fiecare test să-și **creeze singur datele de care are nevoie**, prin API, apoi să le verifice prin interfață și să le șteargă la final. E modelul *Arrange–Act–Assert* din Sesiunea 5, cu pasul *Arrange* mutat pe nivelul cel mai rapid și cel mai stabil.

### 3.1 De ce prin API și nu prin UI?

Să creezi un angajat prin interfața OrangeHRM înseamnă: login, meniu PIM, „Add”, completat prenume și nume, „Save”, așteptat redirecționarea. Cam 10 secunde și opt locuri în care testul poate pica din motive care nu au legătură cu ce verifici. Prin API înseamnă o cerere `POST` de câteva sute de milisecunde. Testul hibrid folosește interfața doar pentru lucrul pe care vrea să-l verifice: „un angajat nou apare corect în lista PIM”.

![Fig. 5 — Secvența unui test hibrid](/images/sessions/java-kotlin-for-testing/jk_s8/fig05_hybrid_sequence.png)

*Fig. 5 — Secvența unui test hibrid:*

- **Arrange (API)**: testul creează angajatul printr-o cerere `POST` și primește un ID unic.
- **Act + Assert (UI)**: testul deschide pagina PIM, caută după ID și verifică numele afișat.
- **Cleanup (API)**: testul șterge angajatul, chiar dacă verificarea a picat (bloc `finally` sau extensie JUnit).
- **Datele unice** (un sufix aleator în nume) permit rularea în paralel fără coliziuni între teste.

### 3.2 Un test hibrid complet, rulat pe JVM

Folosim aceeași tehnică din Sesiunea 7: un sistem „de buzunar” care imită aplicația. De data aceasta, simularea are două fețe peste aceeași bază de date în memorie: un API (`FakeHrmApi`) și o interfață (`FakeHrmUi`). În framework-ul real, prima e un client RestAssured, a doua e `PimPage` din Sesiunea 7.

```java
import java.util.*;

class Main {
    /** Baza de date comună: ce scrie API-ul, vede și interfața. */
    static final Map<String, String> DB = new LinkedHashMap<>();
    static final List<String> LOG = new ArrayList<>();

    static class FakeHrmApi {
        private int next = 7000;
        String createEmployee(String first, String last) {
            String id = String.valueOf(next++);
            DB.put(id, first + " " + last);
            LOG.add("API  POST /api/v2/pim/employees -> 200, empNumber=" + id);
            return id;
        }
        void deleteEmployee(String id) {
            DB.remove(id);
            LOG.add("API  DELETE /api/v2/pim/employees/" + id + " -> 200");
        }
    }

    static class FakeHrmUi {
        String searchById(String id) {
            LOG.add("UI   PIM > Employee Id = " + id + " > Search");
            return DB.getOrDefault(id, "No Records Found");
        }
    }

    /** Arrange prin API, Act + Assert prin UI, Cleanup prin API, indiferent de rezultat. */
    static boolean hybridTest(FakeHrmApi api, FakeHrmUi ui, String first, String last, String expected) {
        String id = api.createEmployee(first, last);
        try {
            String shown = ui.searchById(id);
            boolean ok = shown.equals(expected);
            LOG.add("TEST " + (ok ? "PASS" : "FAIL") + ": afișat \"" + shown + "\", așteptat \"" + expected + "\"");
            return ok;
        } finally {
            api.deleteEmployee(id);
        }
    }

    public static void main(String[] args) {
        FakeHrmApi api = new FakeHrmApi();
        FakeHrmUi ui = new FakeHrmUi();
        String suffix = "QA" + 42;                       // în framework: un sufix aleator, unic per rulare
        hybridTest(api, ui, "Ana", "Pop" + suffix, "Ana Pop" + suffix);
        hybridTest(api, ui, "Ion", "Ionescu", "Ion Ionescu-greșit");   // pică, dar face curățenie
        LOG.forEach(System.out::println);
        System.out.println("Angajați rămași după teste: " + DB.size());
    }
}
```
*Rezultatul rulării (Java 21):*

```text
API  POST /api/v2/pim/employees -> 200, empNumber=7000
UI   PIM > Employee Id = 7000 > Search
TEST PASS: afișat "Ana PopQA42", așteptat "Ana PopQA42"
API  DELETE /api/v2/pim/employees/7000 -> 200
API  POST /api/v2/pim/employees -> 200, empNumber=7001
UI   PIM > Employee Id = 7001 > Search
TEST FAIL: afișat "Ion Ionescu", așteptat "Ion Ionescu-greșit"
API  DELETE /api/v2/pim/employees/7001 -> 200
Angajați rămași după teste: 0
```

```kotlin
/** Baza de date comună: ce scrie API-ul, vede și interfața. */
val db = linkedMapOf<String, String>()
val log = mutableListOf<String>()

class FakeHrmApi {
    private var next = 7000
    fun createEmployee(first: String, last: String): String {
        val id = (next++).toString()
        db[id] = "$first $last"
        log += "API  POST /api/v2/pim/employees -> 200, empNumber=$id"
        return id
    }
    fun deleteEmployee(id: String) {
        db.remove(id)
        log += "API  DELETE /api/v2/pim/employees/$id -> 200"
    }
}

class FakeHrmUi {
    fun searchById(id: String): String {
        log += "UI   PIM > Employee Id = $id > Search"
        return db[id] ?: "No Records Found"
    }
}

/** O funcție generică: creează o resursă, o dă testului și o șterge garantat la final. */
inline fun <T> withEmployee(api: FakeHrmApi, first: String, last: String, block: (String) -> T): T {
    val id = api.createEmployee(first, last)
    try { return block(id) } finally { api.deleteEmployee(id) }
}

fun hybridTest(api: FakeHrmApi, ui: FakeHrmUi, first: String, last: String, expected: String) =
    withEmployee(api, first, last) { id ->
        val shown = ui.searchById(id)
        (shown == expected).also { ok ->
            log += "TEST ${if (ok) "PASS" else "FAIL"}: afișat \"$shown\", așteptat \"$expected\""
        }
    }

fun main() {
    val api = FakeHrmApi()
    val ui = FakeHrmUi()
    val suffix = "QA" + 42                       // în framework: un sufix aleator, unic per rulare
    hybridTest(api, ui, "Ana", "Pop$suffix", "Ana Pop$suffix")
    hybridTest(api, ui, "Ion", "Ionescu", "Ion Ionescu-greșit")   // pică, dar face curățenie
    log.forEach(::println)
    println("Angajați rămași după teste: ${db.size}")
}
```
*Rezultatul rulării (Kotlin 2.0.21):*

```text
API  POST /api/v2/pim/employees -> 200, empNumber=7000
UI   PIM > Employee Id = 7000 > Search
TEST PASS: afișat "Ana PopQA42", așteptat "Ana PopQA42"
API  DELETE /api/v2/pim/employees/7000 -> 200
API  POST /api/v2/pim/employees -> 200, empNumber=7001
UI   PIM > Employee Id = 7001 > Search
TEST FAIL: afișat "Ion Ionescu", așteptat "Ion Ionescu-greșit"
API  DELETE /api/v2/pim/employees/7001 -> 200
Angajați rămași după teste: 0
```

Cel mai important rând din ambele variante nu e aserțiunea, ci `finally`. Al doilea test pică, dar angajatul e șters oricum, iar ultima linie arată zero angajați rămași. Un test care lasă date în urmă strică testele următoare, pe care le face să pice „misterios” a doua zi.

#### ⚔️ Compară Java vs. Kotlin

| Aspect | ☕ Java 21 | 🟣 Kotlin 2.0 | Recomandare |
|---|---|---|---|
| Curățenie garantată | `try { ... } finally { api.deleteEmployee(id); }` în fiecare test | o funcție `withEmployee(...) { id -> ... }` scrisă o dată | În Java, mută același tipar într-o extensie JUnit (`AfterEachCallback`). |
| Valoare implicită la căutare | `getOrDefault(id, "...")` | `db[id] ?: "..."` | Echivalente. |
| Efect secundar fără variabilă nouă | variabilă `ok` + `return ok` | `.also { ok -> ... }` | `also` e util pentru logare, nu pentru logică. |
| Stare globală în exemplu | câmpuri `static final` | `val` la nivel de fișier | În framework-ul real, starea vine din aplicație, nu din câmpuri statice. |

### 3.3 Curățenia în framework-ul real

În Java, tiparul „creează înainte, șterge după” se mută elegant într-o extensie JUnit 5, iar testul primește ID-ul ca parametru. Codul de mai jos folosește API-ul de extensii din JUnit 5.14 (verificat static):

```java
package eu.qualiadept.jvm.s8.core;

import org.junit.jupiter.api.extension.*;

/** Creează un angajat înainte de fiecare test și îl șterge după, chiar dacă testul a picat. */
public class TempEmployeeExtension implements BeforeEachCallback, AfterEachCallback, ParameterResolver {
    private static final ExtensionContext.Namespace NS = ExtensionContext.Namespace.create(TempEmployeeExtension.class);

    @Override public void beforeEach(ExtensionContext ctx) {
        String id = EmployeeApi.fromConfig().create("Ana", "Pop-" + TestData.uniqueSuffix());
        ctx.getStore(NS).put("id", id);
    }

    @Override public void afterEach(ExtensionContext ctx) {
        String id = ctx.getStore(NS).remove("id", String.class);
        if (id != null) EmployeeApi.fromConfig().delete(id);
    }

    @Override public boolean supportsParameter(ParameterContext p, ExtensionContext e) {
        return p.getParameter().getType() == String.class && p.isAnnotated(EmployeeId.class);
    }

    @Override public Object resolveParameter(ParameterContext p, ExtensionContext e) {
        return e.getStore(NS).get("id", String.class);
    }
}
```

```java
@ExtendWith(TempEmployeeExtension.class)
class HybridTest {
    @Test
    void newEmployeeIsVisibleInPim(@EmployeeId String id) {
        PimPage pim = new LoginPage(driver).open(config.baseUrl()).loginAs(user, password).openPim();
        assertThat(pim.searchById(id).firstRowName()).startsWith("Ana Pop-");
    }
}
```

În Kotest, același lucru se face cu o funcție de extensie sau cu `afterTest { }`, iar funcția `withEmployee` de mai sus e deja aproape varianta finală.

#### 🕵️ Ochiul de Tester: „merge doar dacă rulez testele în ordine”

Dacă un test se bazează pe datele lăsate de alt test, suita trece doar în ordinea în care a fost scrisă. JUnit 5 nu garantează ordinea metodelor (fără `@TestMethodOrder`), iar când activezi rularea în paralel (Capitolul 6) ordinea devine aleatoare. Simptomul tipic: testul trece singur în IDE și pică în CI, sau invers. Regula: **fiecare test își creează datele și le șterge**. Dacă pregătirea e scumpă, o faci o dată per clasă (`@BeforeAll`), dar tot în interiorul clasei.

#### 🧪 Exercițiu de reflexie

Alege un flux din OrangeHRM (de exemplu, aprobarea unei cereri de concediu). Ce date trebuie să existe înainte de test? Care pot fi create prin API și care doar prin interfață? Ce se întâmplă dacă ștergerea de la final eșuează, cum afli și cine face curățenie?

---


---

### ⚡ Mini-Lab Cap. 3: Regula Cleanup Hibrid (shouldCleanupResource)

<JavaKotlinCompiler
  challenge-id="jvm-s8-ch3"
  :title="jvm_s8_ch3_title"
  :description="jvm_s8_ch3_description"
  :initial-java="jvm_s8_ch3_initialJava"
  :initial-kotlin="jvm_s8_ch3_initialKotlin"
  :java-solution="jvm_s8_ch3_javaSolution"
  :kotlin-solution="jvm_s8_ch3_kotlinSolution"
  :hint="jvm_s8_ch3_hint"
  :test-cases="jvm_s8_ch3_tests"
/>

---

## **Capitolul 4: Rapoarte Allure cu JUnit 5 și Kotlin 📊**

**🧠 Perspectivă**

Un test automat are doi cititori. Primul e mașina, care vrea doar un cod de ieșire: 0 sau diferit de 0. Al doilea e omul: managerul care întreabă „putem livra?”, dezvoltatorul care vrea să știe de ce a picat testul de login și testerul care caută un tipar în eșecurile din ultima săptămână. În Python (Sesiunea 10) și în TypeScript ai văzut deja rapoarte HTML; în QA Manual (Sesiunea 9) ai scris rapoarte de test pentru oameni. Allure e unealta care transformă rezultatele JUnit 5 într-un raport citibil, cu pași, capturi de ecran, severitate și istoric, același pentru Java și pentru Kotlin.

### 4.1 Cum funcționează Allure

Allure lucrează în două etape, separate intenționat:

1. **În timpul testelor**, adaptorul Allure pentru JUnit (artefactul `allure-jupiter`) ascultă evenimentele platformei JUnit și scrie, pentru fiecare test, un fișier JSON în `target/allure-results`: nume, status, durată, pași, parametri, atașamente.
2. **După teste**, generatorul Allure citește toate fișierele JSON și produce un site HTML static: `mvn allure:report` (pluginul `allure-maven`) sau comanda `allure generate`.

![Fig. 6 — Drumul de la teste la raportul Allure](/images/sessions/java-kotlin-for-testing/jk_s8/fig06_allure_flow.png)

*Fig. 6 — Drumul de la teste la raportul Allure:*

- **Testele JUnit 5** rulează ca de obicei, prin Surefire. Adaptorul Allure se înregistrează singur pe platforma JUnit.
- **AspectJ** (un agent Java pornit de Surefire) interceptează metodele marcate cu `@Step` și `@Attachment`, ca să le transforme în pași și atașamente.
- **`allure-results/`** conține date brute (JSON + atașamente). Asta se păstrează ca artefact în CI.
- **`allure-report/`** e site-ul HTML generat din ele. Se poate deschide local sau publica.

> 💡 Știai că? Începând cu Allure Java 2.35.1, echipa Allure a redenumit adaptorul pentru JUnit 5 din `allure-junit5` în **`allure-jupiter`**, pentru că funcționează și cu JUnit 6, care păstrează modelul Jupiter. Din Allure Java 3.0, coordonatele vechi `allure-junit5` nu mai sunt publicate deloc. Multe tutoriale (și multe răspunsuri generate de AI) folosesc încă numele vechi; pe 5 decembrie 2026, versiunea curentă e `io.qameta.allure:allure-jupiter:3.2.0`.

### 4.2 Configurarea Maven

Trei lucruri, toate în `pom.xml`, plus un fișier de proprietăți. Fragmentele de mai jos sunt verificate static pe documentația oficială Allure (pagina „Allure JUnit Jupiter”) și pe Maven Central.

```xml
<properties>
    <allure.version>3.2.0</allure.version>
    <aspectj.version>1.9.27</aspectj.version>
</properties>

<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>io.qameta.allure</groupId>
            <artifactId>allure-bom</artifactId>
            <version>${allure.version}</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>

<dependencies>
    <dependency>
        <groupId>io.qameta.allure</groupId>
        <artifactId>allure-jupiter</artifactId>
        <scope>test</scope>
    </dependency>
</dependencies>
```

```xml
<plugin>
    <groupId>org.apache.maven.plugins</groupId>
    <artifactId>maven-surefire-plugin</artifactId>
    <configuration>
        <!-- AspectJ transformă metodele @Step și @Attachment în pași și atașamente -->
        <argLine>
            -javaagent:"${settings.localRepository}/org/aspectj/aspectjweaver/${aspectj.version}/aspectjweaver-${aspectj.version}.jar"
        </argLine>
    </configuration>
    <dependencies>
        <dependency>
            <groupId>org.aspectj</groupId>
            <artifactId>aspectjweaver</artifactId>
            <version>${aspectj.version}</version>
        </dependency>
    </dependencies>
</plugin>
<plugin>
    <groupId>io.qameta.allure</groupId>
    <artifactId>allure-maven</artifactId>
    <version>3.2.0</version>
</plugin>
```

```properties
# src/test/resources/allure.properties
allure.results.directory=target/allure-results
```

Ce face fiecare piesă:

- **`allure-bom`** aliniază versiunile tuturor modulelor Allure, ca să nu amesteci din greșeală 3.2.0 cu 2.35.
- **`allure-jupiter`** e adaptorul. Fără el nu se scrie niciun fișier în `allure-results`.
- **Agentul AspectJ** e necesar doar pentru `@Step` și `@Attachment`. Pașii scriși cu `Allure.step("...", () -> {...})` funcționează și fără el.
- **`allure-maven` 3.2.0** generează raportul cu `mvn allure:report` (în `target/site/allure-maven`) sau îl deschide direct cu `mvn allure:serve`. Implicit folosește Allure 3 și își descarcă singur un mediu Node.js privat, deci nu trebuie să instalezi nimic pe mașină. Cere JDK 17 sau mai nou.

### 4.3 Un test JUnit 5 adnotat pentru Allure

```java
package eu.qualiadept.jvm.s8;

import io.qameta.allure.*;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

import static io.qameta.allure.SeverityLevel.CRITICAL;
import static org.assertj.core.api.Assertions.assertThat;

@Epic("OrangeHRM")
@Feature("Autentificare")
class LoginAllureTest {

    @Test
    @Tag("smoke")
    @Story("Login cu credențiale valide")
    @Severity(CRITICAL)
    @Owner("George Datcu")
    @TmsLink("QA-101")
    @DisplayName("Adminul ajunge pe Dashboard după login")
    void adminSeesDashboard() {
        DashboardPage dashboard = Allure.step("Login ca Admin", () ->
            new LoginPage(driver).open(config.baseUrl()).loginAs("Admin", config.password()));
        Allure.step("Verific breadcrumb-ul", () -> {
            assertThat(dashboard.title()).isEqualTo("Dashboard");
        });
    }

    @Attachment(value = "Captură de ecran", type = "image/png")
    byte[] screenshot() {
        return ((org.openqa.selenium.TakesScreenshot) driver).getScreenshotAs(org.openqa.selenium.OutputType.BYTES);
    }
}
```

Observă trei lucruri. Adnotările de comportament (`@Epic`, `@Feature`, `@Story`) organizează raportul pe funcționalități, nu pe pachete Java, deci un manager găsește „Autentificare” fără să știe ce e `eu.qualiadept.jvm.s8`. `@Severity` și `@TmsLink` leagă testul de prioritatea și de cazul de test din instrumentul de management (Jira, Xray, TestRail). Iar `Allure.step(name, () -> ...)` poate și să întoarcă o valoare, deci pașii nu strică fluxul fluent al Page Objects din Sesiunea 7.

### 4.4 Același test în Kotlin

În Kotlin folosim același adaptor `allure-jupiter`, cu teste JUnit 5 scrise în Kotlin. Singura diferență: `Allure.step` are câte două variante (cu și fără `StepContext`), iar o lambda Kotlin fără parametri declarați s-ar potrivi cu amândouă. De aceea numim explicit interfața funcțională, `Allure.ThrowableRunnable` sau `Allure.ThrowableRunnableVoid`:

```kotlin
package eu.qualiadept.jvm.s8

import io.qameta.allure.Allure
import io.qameta.allure.Epic
import io.qameta.allure.Feature
import io.qameta.allure.Severity
import io.qameta.allure.SeverityLevel
import io.qameta.allure.Story
import org.junit.jupiter.api.DisplayName
import org.junit.jupiter.api.Tag
import org.junit.jupiter.api.Test
import org.assertj.core.api.Assertions.assertThat

@Epic("OrangeHRM")
@Feature("Autentificare")
class LoginAllureKtTest {

    @Test
    @Tag("smoke")
    @Story("Login cu credențiale valide")
    @Severity(SeverityLevel.CRITICAL)
    @DisplayName("Adminul ajunge pe Dashboard după login")
    fun adminSeesDashboard() {
        val dashboard = Allure.step("Login ca Admin", Allure.ThrowableRunnable {
            LoginPage(driver).open(config.baseUrl).loginAs("Admin", config.password)
        })
        Allure.step("Verific breadcrumb-ul", Allure.ThrowableRunnableVoid {
            assertThat(dashboard.title).isEqualTo("Dashboard")
        })
    }
}
```

> 💡 Știai că? Pentru Kotest există extensia separată `io.kotest.extensions:kotest-extensions-allure` (ultima versiune pe Maven Central: 1.4.0, din martie 2024). Compatibilitatea ei cu Allure Java 3 nu e documentată, așa că în proiectul final testele Kotlin raportate detaliat în Allure folosesc JUnit 5, iar specificațiile Kotest rămân pentru logică și date. Ambele rulează pe aceeași platformă JUnit, în același `mvn test`.

### 4.5 `failed` sau `broken`? Statusurile din Allure

Allure nu are doar „trecut” și „picat”. Are patru statusuri, iar diferența dintre ele e una dintre cele mai utile informații din raport:

| Status | Când apare | Ce înseamnă de obicei | Cine se uită primul |
|---|---|---|---|
| `passed` | testul s-a terminat fără excepție | totul e bine | nimeni |
| `failed` | o **aserțiune** a picat (`AssertionError`, inclusiv AssertJ și Kotest) | aplicația nu face ce trebuie: posibil bug | testerul + dezvoltatorul |
| `broken` | orice **altă excepție** (timeout, `NoSuchElementException`, HTTP 503, `NullPointerException`) | testul nu a putut verifica nimic: mediu, date, cod de test | autorul testului / echipa de infrastructură |
| `skipped` | testul a fost dezactivat sau o presupunere (`assumeTrue`) n-a fost îndeplinită | nu s-a rulat | se verifică periodic să nu se adune |

![Fig. 7 — Cele patru statusuri Allure și ce comunică](/images/sessions/java-kotlin-for-testing/jk_s8/fig07_allure_statuses.png)

*Fig. 7 — Cele patru statusuri Allure și ce comunică:*

- **Verde (`passed`)** și **gri (`skipped`)** nu cer acțiune imediată.
- **Roșu (`failed`)** e semnalul pentru un posibil bug: aplicația a răspuns, dar greșit.
- **Galben (`broken`)** spune că testul nu a ajuns la verificare. Un raport plin de galben arată o problemă de mediu sau de framework, nu neapărat de aplicație.
- **Provocarea 3** din această sesiune transformă exact aceste statusuri într-o decizie de pipeline.

Ca să vezi că regula e simplă, iat-o implementată de mână: o funcție `step` care rulează un bloc de cod, notează statusul fiecărui pas și clasifică excepțiile la fel ca Allure.

```java
import java.util.*;

class Main {
    enum Status { PASSED, FAILED, BROKEN }
    record StepResult(String name, Status status, int depth, String message) {}

    static final List<StepResult> RESULTS = new ArrayList<>();
    static int depth = 0;

    /** Ca Allure.step(name, lambda): rulează pasul și îi notează statusul. */
    static void step(String name, Runnable body) {
        int myDepth = depth++;
        int index = RESULTS.size();
        RESULTS.add(null);                      // rezervăm locul, ca pașii să apară în ordine
        try {
            body.run();
            RESULTS.set(index, new StepResult(name, Status.PASSED, myDepth, ""));
        } catch (AssertionError e) {
            RESULTS.set(index, new StepResult(name, Status.FAILED, myDepth, e.getMessage()));
            throw e;
        } catch (RuntimeException e) {
            RESULTS.set(index, new StepResult(name, Status.BROKEN, myDepth,
                e.getClass().getSimpleName() + ": " + e.getMessage()));
            throw e;
        } finally {
            depth--;
        }
    }

    static Status runTest(String title, Runnable test) {
        RESULTS.clear();
        Status status = Status.PASSED;
        try { test.run(); }
        catch (AssertionError e) { status = Status.FAILED; }
        catch (RuntimeException e) { status = Status.BROKEN; }
        System.out.println(title + " -> " + status);
        for (StepResult r : RESULTS)
            System.out.println("  " + "  ".repeat(r.depth()) + "[" + r.status() + "] " + r.name()
                + (r.message().isEmpty() ? "" : " (" + r.message() + ")"));
        return status;
    }

    static void verify(boolean condition, String message) {
        if (!condition) throw new AssertionError(message);
    }

    public static void main(String[] args) {
        String title = "Dashboard";
        runTest("Login valid", () -> {
            step("Deschid pagina de login", () -> {});
            step("Mă loghez ca Admin", () -> {
                step("Completez utilizatorul", () -> {});
                step("Completez parola: ***", () -> {});
            });
            step("Verific breadcrumb-ul", () -> verify(title.equals("Dashboard"), "breadcrumb greșit"));
        });
        runTest("Titlu greșit", () -> {
            step("Deschid Dashboard", () -> {});
            step("Verific titlul", () -> verify(title.equals("PIM"), "așteptam PIM, am găsit " + title));
        });
        runTest("Server căzut", () -> {
            step("Creez angajatul prin API", () -> { throw new IllegalStateException("HTTP 503 Service Unavailable"); });
            step("Verific în UI", () -> {});
        });
    }
}
```
*Rezultatul rulării (Java 21):*

```text
Login valid -> PASSED
  [PASSED] Deschid pagina de login
  [PASSED] Mă loghez ca Admin
    [PASSED] Completez utilizatorul
    [PASSED] Completez parola: ***
  [PASSED] Verific breadcrumb-ul
Titlu greșit -> FAILED
  [PASSED] Deschid Dashboard
  [FAILED] Verific titlul (așteptam PIM, am găsit Dashboard)
Server căzut -> BROKEN
  [BROKEN] Creez angajatul prin API (IllegalStateException: HTTP 503 Service Unavailable)
```

```kotlin
enum class Status { PASSED, FAILED, BROKEN }
data class StepResult(val name: String, val status: Status, val depth: Int, val message: String = "")

val results = mutableListOf<StepResult?>()
var depth = 0

/** Ca Allure.step(name) { ... }: rulează pasul și îi notează statusul. */
fun step(name: String, body: () -> Unit) {
    val myDepth = depth++
    val index = results.size
    results += null                              // rezervăm locul, ca pașii să apară în ordine
    try {
        body()
        results[index] = StepResult(name, Status.PASSED, myDepth)
    } catch (e: AssertionError) {
        results[index] = StepResult(name, Status.FAILED, myDepth, e.message ?: "")
        throw e
    } catch (e: RuntimeException) {
        results[index] = StepResult(name, Status.BROKEN, myDepth, "${e::class.simpleName}: ${e.message}")
        throw e
    } finally {
        depth--
    }
}

fun runTest(title: String, test: () -> Unit): Status {
    results.clear()
    val status = try { test(); Status.PASSED }
                 catch (e: AssertionError) { Status.FAILED }
                 catch (e: RuntimeException) { Status.BROKEN }
    println("$title -> $status")
    results.filterNotNull().forEach { r ->
        println("  " + "  ".repeat(r.depth) + "[${r.status}] ${r.name}" + if (r.message.isEmpty()) "" else " (${r.message})")
    }
    return status
}

fun verify(condition: Boolean, message: String) {
    if (!condition) throw AssertionError(message)
}

fun main() {
    val title = "Dashboard"
    runTest("Login valid") {
        step("Deschid pagina de login") {}
        step("Mă loghez ca Admin") {
            step("Completez utilizatorul") {}
            step("Completez parola: ***") {}
        }
        step("Verific breadcrumb-ul") { verify(title == "Dashboard", "breadcrumb greșit") }
    }
    runTest("Titlu greșit") {
        step("Deschid Dashboard") {}
        step("Verific titlul") { verify(title == "PIM", "așteptam PIM, am găsit $title") }
    }
    runTest("Server căzut") {
        step("Creez angajatul prin API") { throw IllegalStateException("HTTP 503 Service Unavailable") }
        step("Verific în UI") {}
    }
}
```
*Rezultatul rulării (Kotlin 2.0.21):*

```text
Login valid -> PASSED
  [PASSED] Deschid pagina de login
  [PASSED] Mă loghez ca Admin
    [PASSED] Completez utilizatorul
    [PASSED] Completez parola: ***
  [PASSED] Verific breadcrumb-ul
Titlu greșit -> FAILED
  [PASSED] Deschid Dashboard
  [FAILED] Verific titlul (așteptam PIM, am găsit Dashboard)
Server căzut -> BROKEN
  [BROKEN] Creez angajatul prin API (IllegalStateException: HTTP 503 Service Unavailable)
```

Al treilea test e cel mai instructiv: pasul „Verific în UI” nu apare deloc, pentru că testul s-a oprit la primul pas, iar statusul final e `BROKEN`, nu `FAILED`. Un raport Allure real arată la fel: un test „broken” îți spune că nu ai aflat nimic despre funcționalitate.

#### ⚔️ Compară Java vs. Kotlin

| Aspect | ☕ Java 21 | 🟣 Kotlin 2.0 | Observație |
|---|---|---|---|
| Pas cu valoare de return | `Allure.step("...", () -> pagina)` | `Allure.step("...", Allure.ThrowableRunnable { pagina })` | În Kotlin numești interfața, ca să nu fie ambiguă varianta cu `StepContext`. |
| Lambda ca ultim argument | în paranteze: `step("x", () -> {...})` | în afara parantezelor: `step("x") { ... }` (în funcțiile noastre) | Codul Kotlin se citește ca un DSL. |
| `try` ca expresie | nu există; variabilă + atribuiri | `val status = try { ...; PASSED } catch ...` | Mai puține variabile mutabile. |
| Adnotări Allure | identice | identice (`@Severity(SeverityLevel.CRITICAL)`) | Aceleași clase Java, fără adaptor special. |
| Numele clasei excepției | `e.getClass().getSimpleName()` | `e::class.simpleName` | Echivalente. |

### 4.6 Atașamente, istoric și categorii

Trei funcții Allure care fac diferența în practică:

- **Atașamente**: capturi de ecran, corpul răspunsului HTTP, log-ul browserului. O regulă bună: atașezi automat captura de ecran **doar la eșec** (o extensie JUnit `TestWatcher` cu `testFailed(...)`), ca raportul să nu ajungă la sute de megaocteți.
- **Istoric (*trend*)**: Allure poate compara rularea curentă cu cele anterioare dacă păstrezi istoricul între rulări. Pluginul `allure-maven` 3.x face asta automat pentru `allure:report`, în directorul lui de cache.
- **Categorii**: poți defini reguli de tipul „orice mesaj care conține `TimeoutException` intră în categoria «Probleme de mediu»”, ca triajul să înceapă direct de la cauză.

![Foto 3 — Camera de control a misiunii Apollo 9](/images/sessions/java-kotlin-for-testing/photos/jk_s8_mission_control.jpg)

*Foto 3 — Camera de control a misiunii Apollo 9 (1969). Un raport Allure e camera de control a suitei: fiecare consolă arată o parte din sistem, iar echipa ia decizii din ce vede pe ecrane. Sursa: NASA, Wikimedia Commons, domeniu public*

#### 🕵️ Ochiul de Tester: raportul e pentru triaj, nu pentru decor

Un raport Allure frumos, cu 400 de teste, din care 37 „broken” de trei săptămâni, e mai rău decât un raport simplu, cu 40 de teste verzi. Echipa se obișnuiește cu culoarea galbenă și nu mai vede noul eșec roșu. Stabilește o regulă: **niciun test nu stă „broken” mai mult de o zi**. Fie îl repari, fie îl muți în carantină (Capitolul 6), cu un tichet. Iar la fiecare eșec, primul lucru citit în raport e pasul care a picat și atașamentul lui, nu stack trace-ul.

#### 🧪 Exercițiu de reflexie

Uită-te la ultimul raport de test pe care l-ai citit (Allure, Surefire, Postman sau chiar un e-mail). Ce informație ți-a lipsit ca să decizi în cinci minute dacă e un bug al aplicației sau o problemă a testului? Ce adnotare, pas sau atașament Allure ar fi răspuns la întrebare?

---


---

### ⚡ Mini-Lab Cap. 4: Status Allure failed vs. broken (classifyAllureStatus)

<JavaKotlinCompiler
  challenge-id="jvm-s8-ch4"
  :title="jvm_s8_ch4_title"
  :description="jvm_s8_ch4_description"
  :initial-java="jvm_s8_ch4_initialJava"
  :initial-kotlin="jvm_s8_ch4_initialKotlin"
  :java-solution="jvm_s8_ch4_javaSolution"
  :kotlin-solution="jvm_s8_ch4_kotlinSolution"
  :hint="jvm_s8_ch4_hint"
  :test-cases="jvm_s8_ch4_tests"
/>

---

## **Capitolul 5: GitHub Actions – pipeline-ul care rulează framework-ul 🚀**

**🧠 Perspectivă**

Un framework care rulează doar pe laptopul autorului nu protejează pe nimeni. Integrarea continuă (CI) înseamnă că suita rulează automat la fiecare modificare propusă, pe o mașină curată, cu aceeași configurație de fiecare dată. În cursul de Python (Sesiunea 10) și în TypeScript ai văzut deja GitHub Actions; aici scriem workflow-ul pentru un proiect Maven multi-modul cu Java și Kotlin, cu testele UI separate de cele rapide și cu raportul Allure păstrat ca artefact.

### 5.1 Anatomia unui workflow

Un workflow e un fișier YAML în `.github/workflows/`. Are trei părți principale:

- **`on:`** – declanșatorii: `push`, `pull_request`, `schedule` (cron), `workflow_dispatch` (pornire manuală din interfața GitHub);
- **`jobs:`** – unitățile de lucru, fiecare pe o mașină virtuală nouă (*runner*), în paralel dacă nu depind una de alta (`needs:`);
- **`steps:`** – pașii fiecărui job: fie o acțiune gata făcută (`uses:`), fie o comandă (`run:`).

![Fig. 8 — Pipeline-ul proiectului final](/images/sessions/java-kotlin-for-testing/jk_s8/fig08_pipeline_flow.png)

*Fig. 8 — Pipeline-ul proiectului final:*

- **Declanșatorii**: fiecare `push` pe `main`, fiecare pull request, o rulare nocturnă în zilele lucrătoare și pornirea manuală.
- **Job-ul `fast`**: testele unitare, API și provocările, în ambele module. Durează câteva minute și blochează imediat un pull request greșit.
- **Job-ul `ui`**: pornește doar dacă `fast` a trecut (`needs: fast`) și rulează în paralel pe două browsere (matrice).
- **Artefactele**: rapoartele Allure și Surefire sunt încărcate **și când testele pică** (`if: always()`), pentru că atunci ai cea mai mare nevoie de ele.

### 5.2 Workflow-ul complet

Fișierul de mai jos e cel din arhiva ZIP a proiectului final. A fost verificat static pe documentația oficială GitHub și pe README-urile acțiunilor, în versiunile majore curente pe 5 decembrie 2026: `actions/checkout@v7`, `actions/setup-java@v6`, `actions/upload-artifact@v7`.

```yaml
name: tests

on:
  push:
    branches: [main]
  pull_request:
  schedule:
    - cron: '0 3 * * 1-5'        # nocturn, de luni până vineri, 03:00 UTC
  workflow_dispatch:

permissions:
  contents: read                  # cel mai mic set de drepturi de care are nevoie

concurrency:
  group: tests-${{ github.ref }}
  cancel-in-progress: true        # un push nou anulează rularea veche a aceleiași ramuri

jobs:
  fast:
    name: Unit + API (Java & Kotlin)
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-java@v6
        with:
          distribution: temurin
          java-version: '21'
          cache: maven
      - name: Teste rapide (fără browser)
        run: mvn -B verify
      - name: Raport Allure
        if: always()
        run: mvn -B -pl java-tests,kotlin-tests allure:report
      - uses: actions/upload-artifact@v7
        if: always()
        with:
          name: allure-fast
          path: |
            java-tests/target/site/allure-maven
            kotlin-tests/target/site/allure-maven
            **/target/surefire-reports
          retention-days: 14

  ui:
    name: UI (${{ matrix.browser }})
    needs: fast
    runs-on: ubuntu-latest
    timeout-minutes: 30
    strategy:
      fail-fast: false
      matrix:
        browser: [chrome, firefox]
    env:
      QA_BASE_URL: https://opensource-demo.orangehrmlive.com
      QA_USER: ${{ secrets.QA_USER }}
      QA_PASSWORD: ${{ secrets.QA_PASSWORD }}
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-java@v6
        with:
          distribution: temurin
          java-version: '21'
          cache: maven
      - name: Teste UI pe ${{ matrix.browser }}
        run: mvn -B verify -pl java-tests -Dui.excluded= -Dgroups=ui -Dbrowser=${{ matrix.browser }} -Dheadless=true
      - name: Raport Allure
        if: always()
        run: mvn -B -pl java-tests allure:report
      - uses: actions/upload-artifact@v7
        if: always()
        with:
          name: allure-ui-${{ matrix.browser }}
          path: java-tests/target/site/allure-maven
          retention-days: 14
```

Pas cu pas, deciziile importante:

- **`actions/setup-java@v6` cu `cache: maven`** instalează Temurin 21, setează `JAVA_HOME` și păstrează între rulări directorul local Maven (`~/.m2/repository`). Cheia cache-ului e calculată din fișierele `pom.xml`, deci se invalidează singură când schimbi o dependență.
- **`mvn -B`** (*batch mode*) oprește întrebările interactive și culorile din log. Pe CI e obligatoriu.
- **`-Dui.excluded= -Dgroups=ui`** sunt proprietățile din Sesiunea 7: implicit testele `@Tag("ui")` sunt excluse, iar job-ul UI le include explicit.
- **`fail-fast: false`** lasă job-ul Firefox să termine chiar dacă Chrome a picat. Altfel pierzi exact informația „pică pe toate browserele sau doar pe unul?”.
- **`permissions: contents: read`** limitează token-ul automat `GITHUB_TOKEN` la citire. Un pas compromis nu poate scrie în depozit.
- **`concurrency`** anulează rularea veche când împingi un commit nou pe aceeași ramură: economisești minute și primești doar rezultatul care contează.
- **Secretele** (`QA_USER`, `QA_PASSWORD`) vin din *Settings → Secrets and variables → Actions*. GitHub le maschează în log-uri, dar doar dacă apar exact așa cum au fost salvate (vezi Capitolul Bonus).

> 💡 Știai că? Majoritatea tutorialelor de pe internet, inclusiv cele din 2024–2025, folosesc `actions/setup-java@v4` și `actions/checkout@v4`. Pe 5 decembrie 2026, README-ul oficial al `setup-java` marchează versiunile v1–v4 ca **deprecated** și recomandă v6 (ultima versiune: v6.3.0); `checkout` a ajuns la v7, iar `upload-artifact` la v7. Workflow-urile vechi încă rulează, dar trecerea la o versiune majoră nouă e o modificare de întreținere pe care o planifici, ca orice actualizare de dependență.

![Foto 4 — Oleoductul Trans-Alaska](/images/sessions/java-kotlin-for-testing/photos/jk_s8_pipeline.jpg)

*Foto 4 — Oleoductul Trans-Alaska: un flux continuu, cu stații de control pe traseu. Un pipeline CI e la fel: codul curge de la commit la livrare, iar fiecare job e o stație care poate opri fluxul. Sursa: Luca Galuzzi (Lucag), Wikimedia Commons, licență CC BY-SA 2.5*

### 5.3 Matricea: aceleași teste, mai multe configurații

`strategy.matrix` creează automat câte un job pentru fiecare combinație de valori. Cu `browser: [chrome, firefox]` ai două job-uri; cu încă o dimensiune `suite: [smoke, regression]` ai patru. Poți exclude combinațiile care nu au sens (`exclude:`) sau adăuga una specială (`include:`). Logica e un produs cartezian cu filtre, ușor de scris și de verificat local:

```java
import java.util.*;

class Main {
    record Job(String browser, String suite) {
        String name() { return "ui (" + browser + ", " + suite + ")"; }
        String command() {
            return "mvn -B verify -pl java-tests -Dgroups=" + suite + " -Dbrowser=" + browser + " -Dheadless=true";
        }
    }

    /** Ca strategy.matrix din GitHub Actions: produsul cartezian, minus combinațiile excluse. */
    static List<Job> expand(List<String> browsers, List<String> suites, Set<String> exclude) {
        List<Job> jobs = new ArrayList<>();
        for (String b : browsers)
            for (String s : suites)
                if (!exclude.contains(b + "/" + s)) jobs.add(new Job(b, s));
        return jobs;
    }

    public static void main(String[] args) {
        List<Job> jobs = expand(List.of("chrome", "firefox", "webkit"),
                                List.of("smoke", "regression"),
                                Set.of("webkit/regression"));
        System.out.println(jobs.size() + " job-uri care rulează în paralel:");
        jobs.forEach(j -> System.out.println("  " + j.name() + "\n    " + j.command()));
        int minutes = 4;   // durata medie a unui job
        System.out.println("Durată cu matrice: ~" + minutes + " min; una după alta: ~" + jobs.size() * minutes + " min");
    }
}
```
*Rezultatul rulării (Java 21):*

```text
5 job-uri care rulează în paralel:
  ui (chrome, smoke)
    mvn -B verify -pl java-tests -Dgroups=smoke -Dbrowser=chrome -Dheadless=true
  ui (chrome, regression)
    mvn -B verify -pl java-tests -Dgroups=regression -Dbrowser=chrome -Dheadless=true
  ui (firefox, smoke)
    mvn -B verify -pl java-tests -Dgroups=smoke -Dbrowser=firefox -Dheadless=true
  ui (firefox, regression)
    mvn -B verify -pl java-tests -Dgroups=regression -Dbrowser=firefox -Dheadless=true
  ui (webkit, smoke)
    mvn -B verify -pl java-tests -Dgroups=smoke -Dbrowser=webkit -Dheadless=true
Durată cu matrice: ~4 min; una după alta: ~20 min
```

```kotlin
data class Job(val browser: String, val suite: String) {
    val name get() = "ui ($browser, $suite)"
    val command get() = "mvn -B verify -pl java-tests -Dgroups=$suite -Dbrowser=$browser -Dheadless=true"
}

/** Ca strategy.matrix din GitHub Actions: produsul cartezian, minus combinațiile excluse. */
fun expand(browsers: List<String>, suites: List<String>, exclude: Set<String>): List<Job> =
    browsers.flatMap { b -> suites.map { s -> Job(b, s) } }
        .filterNot { "${it.browser}/${it.suite}" in exclude }

fun main() {
    val jobs = expand(listOf("chrome", "firefox", "webkit"), listOf("smoke", "regression"), setOf("webkit/regression"))
    println("${jobs.size} job-uri care rulează în paralel:")
    jobs.forEach { println("  ${it.name}\n    ${it.command}") }
    val minutes = 4   // durata medie a unui job
    println("Durată cu matrice: ~$minutes min; una după alta: ~${jobs.size * minutes} min")
}
```
*Rezultatul rulării (Kotlin 2.0.21):*

```text
5 job-uri care rulează în paralel:
  ui (chrome, smoke)
    mvn -B verify -pl java-tests -Dgroups=smoke -Dbrowser=chrome -Dheadless=true
  ui (chrome, regression)
    mvn -B verify -pl java-tests -Dgroups=regression -Dbrowser=chrome -Dheadless=true
  ui (firefox, smoke)
    mvn -B verify -pl java-tests -Dgroups=smoke -Dbrowser=firefox -Dheadless=true
  ui (firefox, regression)
    mvn -B verify -pl java-tests -Dgroups=regression -Dbrowser=firefox -Dheadless=true
  ui (webkit, smoke)
    mvn -B verify -pl java-tests -Dgroups=smoke -Dbrowser=webkit -Dheadless=true
Durată cu matrice: ~4 min; una după alta: ~20 min
```

![Fig. 9 — Matricea de browsere și suite](/images/sessions/java-kotlin-for-testing/jk_s8/fig09_matrix.png)

*Fig. 9 — Matricea de browsere și suite:*

- **Fiecare celulă verde** e un job separat, pe un runner separat, pornit în același timp cu celelalte.
- **Celula tăiată** (`webkit / regression`) e o combinație exclusă: regresia completă pe WebKit nu aduce destulă valoare față de cost.
- **Durata totală** e cea a celui mai lent job, nu suma lor. Prețul plătit: mai multe minute de runner consumate.

#### ⚔️ Compară Java vs. Kotlin

| Aspect | ☕ Java 21 | 🟣 Kotlin 2.0 | Observație |
|---|---|---|---|
| Produs cartezian | două `for` imbricate | `flatMap { b -> suites.map { s -> ... } }` | Kotlin exprimă direct „pentru fiecare … combină cu fiecare …”. |
| Filtrare | `if (!exclude.contains(...))` în buclă | `.filterNot { ... in exclude }` | Filtrul e separat de generare, deci mai ușor de testat. |
| Proprietăți calculate | metode `name()`, `command()` | `val name get() = ...` | Ca în Sesiunea 7: informațiile se citesc ca proprietăți. |
| Text cu valori | concatenare cu `+` | șabloane `"$suite"` | Comenzile lungi se citesc mai ușor în Kotlin. |

#### 🕵️ Ochiul de Tester: pipeline-ul verde care nu a rulat niciun test

Un pipeline poate fi verde fără să fi rulat vreun test: un filtru `-Dgroups=smok` (literă lipsă), un `@Tag("UI")` scris cu litere mari când filtrul caută `ui`, sau o schimbare care exclude din greșeală un întreg modul. Surefire raportează „Tests run: 0” și build-ul trece. Două protecții simple: setează în Surefire `<failIfNoTests>true</failIfNoTests>` pentru job-urile care trebuie să ruleze teste și verifică în quality gate (Capitolul 6, provocarea 3) că lista de rezultate nu e goală: `NO_TESTS` nu e un succes.

#### 🧪 Exercițiu de reflexie

Dacă echipa ta ar avea un buget de 500 de minute de runner pe lună, cum ai împărți pipeline-ul? Ce rulezi la fiecare push, ce la fiecare pull request și ce doar noaptea? Cum se schimbă matricea de browsere?

---


---

### ⚡ Mini-Lab Cap. 5: Validare Matrice GitHub Actions (isMatrixJobValid)

<JavaKotlinCompiler
  challenge-id="jvm-s8-ch5"
  :title="jvm_s8_ch5_title"
  :description="jvm_s8_ch5_description"
  :initial-java="jvm_s8_ch5_initialJava"
  :initial-kotlin="jvm_s8_ch5_initialKotlin"
  :java-solution="jvm_s8_ch5_javaSolution"
  :kotlin-solution="jvm_s8_ch5_kotlinSolution"
  :hint="jvm_s8_ch5_hint"
  :test-cases="jvm_s8_ch5_tests"
/>

---

## **Capitolul 6: Un pipeline robust – teste instabile, re-rulări și quality gate 🚦**

**🧠 Perspectivă**

În Sesiunea 7 am văzut că cele mai multe teste UI instabile așteaptă lucrul greșit. Pe CI, problema crește: mașini mai lente, rețea partajată, rulări în paralel, un demo public pe care oricine îl modifică. Un pipeline robust nu ascunde instabilitatea (nu reîncearcă orbește până iese verde), ci o **măsoară**, o **izolează** și o **raportează**. În QA Manual (Sesiunea 8) ai învățat criteriile de intrare și de ieșire dintr-o etapă de testare; *quality gate*-ul este varianta lor automată.

### 6.1 Ce este un test instabil (*flaky*)

Un test e *flaky* dacă, pe același cod și același mediu, uneori trece și alteori pică. Cauzele tipice, în ordinea frecvenței din proiectele reale:

- **sincronizare greșită**: `sleep`, așteptarea elementului în loc de așteptarea stării (Sesiunea 7, 6.4);
- **date partajate**: două teste modifică același angajat, al treilea se bazează pe ce a lăsat primul (Capitolul 3);
- **ordine și paralelism**: testul trece singur și pică în suită;
- **dependențe externe**: un serviciu de e-mail, un demo public, o cotă de API depășită;
- **timp și fus orar**: teste care pică după ora 22:00 UTC sau în ultima zi a lunii.

Primul pas e să le găsești. Ai nevoie de istoric: rezultatele ultimelor N rulări pentru fiecare test (Allure îl păstrează, la fel orice sistem de CI). Din istoric, câteva reguli simple deosebesc un test instabil de unul care chiar a găsit un bug:

```java
import java.util.*;

class Main {
    /** Istoricul ultimelor rulări, de la cea mai veche la cea mai nouă: P = passed, F = failed. */
    static String classify(String history) {
        if (history.isEmpty()) return "NO_DATA";
        long fails = history.chars().filter(c -> c == 'F').count();
        int flips = 0;                                   // de câte ori se schimbă rezultatul
        for (int i = 1; i < history.length(); i++)
            if (history.charAt(i) != history.charAt(i - 1)) flips++;
        if (fails == 0) return "STABLE";
        if (fails == history.length()) return "ALWAYS_FAILS";   // bug real sau test stricat, nu flaky
        if (flips >= 3) return "FLAKY";
        return history.endsWith("P") ? "RECOVERED" : "REGRESSION";
    }

    static String action(String verdict) {
        return switch (verdict) {
            case "FLAKY" -> "carantină + tichet, nu blochează pipeline-ul";
            case "REGRESSION" -> "bug probabil: investighează ultimul commit";
            case "ALWAYS_FAILS" -> "repară testul sau aplicația azi";
            default -> "nimic";
        };
    }

    public static void main(String[] args) {
        Map<String, String> runs = new LinkedHashMap<>();
        runs.put("adminCanLogIn", "PPPPPPPPPP");
        runs.put("searchEmployeeById", "PPFPPFPPPF");
        runs.put("approveLeaveRequest", "PPPPPPPFFF");
        runs.put("exportReportPdf", "FFFFFFFFFF");
        runs.put("uploadProfilePhoto", "PPPPFFPPPP");
        System.out.printf("%-22s %-11s %5s  %-13s %s%n", "Test", "Istoric", "Eșec", "Verdict", "Acțiune");
        runs.forEach((test, h) -> {
            long fails = h.chars().filter(c -> c == 'F').count();
            String v = classify(h);
            System.out.printf("%-22s %-11s %4d%%  %-13s %s%n", test, h, fails * 100 / h.length(), v, action(v));
        });
    }
}
```
*Rezultatul rulării (Java 21):*

```text
Test                   Istoric      Eșec  Verdict       Acțiune
adminCanLogIn          PPPPPPPPPP     0%  STABLE        nimic
searchEmployeeById     PPFPPFPPPF    30%  FLAKY         carantină + tichet, nu blochează pipeline-ul
approveLeaveRequest    PPPPPPPFFF    30%  REGRESSION    bug probabil: investighează ultimul commit
exportReportPdf        FFFFFFFFFF   100%  ALWAYS_FAILS  repară testul sau aplicația azi
uploadProfilePhoto     PPPPFFPPPP    20%  RECOVERED     nimic
```

```kotlin
/** Istoricul ultimelor rulări, de la cea mai veche la cea mai nouă: P = passed, F = failed. */
fun classify(history: String): String {
    if (history.isEmpty()) return "NO_DATA"
    val fails = history.count { it == 'F' }
    val flips = history.zipWithNext().count { (a, b) -> a != b }     // de câte ori se schimbă rezultatul
    return when {
        fails == 0 -> "STABLE"
        fails == history.length -> "ALWAYS_FAILS"                    // bug real sau test stricat, nu flaky
        flips >= 3 -> "FLAKY"
        history.endsWith("P") -> "RECOVERED"
        else -> "REGRESSION"
    }
}

fun action(verdict: String) = when (verdict) {
    "FLAKY" -> "carantină + tichet, nu blochează pipeline-ul"
    "REGRESSION" -> "bug probabil: investighează ultimul commit"
    "ALWAYS_FAILS" -> "repară testul sau aplicația azi"
    else -> "nimic"
}

fun main() {
    val runs = linkedMapOf(
        "adminCanLogIn" to "PPPPPPPPPP",
        "searchEmployeeById" to "PPFPPFPPPF",
        "approveLeaveRequest" to "PPPPPPPFFF",
        "exportReportPdf" to "FFFFFFFFFF",
        "uploadProfilePhoto" to "PPPPFFPPPP",
    )
    println("%-22s %-11s %5s  %-13s %s".format("Test", "Istoric", "Eșec", "Verdict", "Acțiune"))
    for ((test, h) in runs) {
        val v = classify(h)
        println("%-22s %-11s %4d%%  %-13s %s".format(test, h, h.count { it == 'F' } * 100 / h.length, v, action(v)))
    }
}
```
*Rezultatul rulării (Kotlin 2.0.21):*

```text
Test                   Istoric      Eșec  Verdict       Acțiune
adminCanLogIn          PPPPPPPPPP     0%  STABLE        nimic
searchEmployeeById     PPFPPFPPPF    30%  FLAKY         carantină + tichet, nu blochează pipeline-ul
approveLeaveRequest    PPPPPPPFFF    30%  REGRESSION    bug probabil: investighează ultimul commit
exportReportPdf        FFFFFFFFFF   100%  ALWAYS_FAILS  repară testul sau aplicația azi
uploadProfilePhoto     PPPPFFPPPP    20%  RECOVERED     nimic
```

![Fig. 10 — Istoricul a cinci teste în ultimele zece rulări](/images/sessions/java-kotlin-for-testing/jk_s8/fig10_flaky_history.png)

*Fig. 10 — Istoricul a cinci teste în ultimele zece rulări:*

- **`searchEmployeeById`** alternează fără tipar: e testul instabil clasic. Re-rularea lui ar ascunde problema, nu ar rezolva-o.
- **`approveLeaveRequest`** a trecut șapte rulări și pică în ultimele trei: nu e instabil, e o **regresie**. Aici te uiți la ce s-a schimbat în codul aplicației.
- **`exportReportPdf`** pică mereu: fie aplicația are un bug cunoscut, fie testul e stricat. Oricum, nu e „flaky”.
- **Aceeași rată de eșec** (30% la `searchEmployeeById` și la `approveLeaveRequest`) poate însemna lucruri complet diferite. De aceea contează și ordinea, nu doar procentul.

#### ⚔️ Compară Java vs. Kotlin

| Aspect | ☕ Java 21 | 🟣 Kotlin 2.0 | Observație |
|---|---|---|---|
| Numărarea caracterelor | `history.chars().filter(c -> c == 'F').count()` | `history.count { it == 'F' }` | Kotlin lucrează direct pe `Char`, Java pe un flux de `int`. |
| Perechi consecutive | buclă cu index `i - 1` | `zipWithNext()` + destructurare `(a, b)` | Fără riscul unui index greșit. |
| Decizie pe reguli | `if`-uri cu `return` | `when { ... }` fără argument | `when` arată toate regulile într-un singur bloc, în ordinea priorității. |
| Formatare tabel | `System.out.printf(...)` | `"...".format(...)` | Același format `%-22s`, aceleași rezultate. |

### 6.2 Re-rulare, carantină și timeout-uri

Trei unelte, fiecare cu locul ei. Fragmentele sunt verificate static pe documentația Maven Surefire 3.5 și JUnit 5.14.

```xml
<!-- Surefire: re-rulează de cel mult 2 ori testele picate. Un test care trece la a doua încercare e marcat „flake” în raportul XML. -->
<plugin>
    <groupId>org.apache.maven.plugins</groupId>
    <artifactId>maven-surefire-plugin</artifactId>
    <configuration>
        <rerunFailingTestsCount>2</rerunFailingTestsCount>
        <excludedGroups>quarantine</excludedGroups>
    </configuration>
</plugin>
```

```properties
# src/test/resources/junit-platform.properties
junit.jupiter.execution.parallel.enabled=true
junit.jupiter.execution.parallel.mode.default=concurrent
junit.jupiter.execution.parallel.config.strategy=fixed
junit.jupiter.execution.parallel.config.fixed.parallelism=4
junit.jupiter.execution.timeout.default=2 m
```

```java
@Tag("quarantine")          // exclus din pipeline-ul principal până se rezolvă tichetul QA-342
@Test
@Timeout(value = 30, unit = TimeUnit.SECONDS)
void searchEmployeeById() { /* ... */ }
```

| Unealtă | Ce rezolvă | Riscul | Regula noastră |
|---|---|---|---|
| Re-rulare automată (`rerunFailingTestsCount`) | zgomotul ocazional de infrastructură | ascunde testele instabile, pipeline-ul devine mai lent | maximum 2 re-rulări, doar pe job-ul UI, și fiecare „flake” se raportează |
| Carantină (`@Tag("quarantine")`) | un test cunoscut ca instabil nu mai blochează echipa | testul uitat în carantină pentru totdeauna | fiecare test din carantină are un tichet și un termen de două săptămâni |
| Timeout (`@Timeout`, `timeout-minutes`) | testele care se blochează și consumă tot job-ul | timeout prea mic produce eșecuri false | timeout per test + timeout per job în workflow |
| Rulare în paralel | durata suitei | teste care împart date | date unice per test (Capitolul 3), niciun `static` mutabil |

### 6.3 Quality gate: când are voie codul să treacă mai departe

Un *quality gate* transformă rezultatele într-o singură decizie: pipeline-ul continuă (merge, livrare) sau se oprește. Regulile trebuie să fie scrise, simple și aceleași pentru toată echipa. În proiectul final folosim regulile din provocarea 3: nicio rulare goală, niciun `failed`, iar testele `broken` marchează rularea ca instabilă și cer atenție, dar nu ascund un `failed`.

![Fig. 11 — Arborele de decizie al quality gate-ului](/images/sessions/java-kotlin-for-testing/jk_s8/fig11_quality_gate.png)

*Fig. 11 — Arborele de decizie al quality gate-ului:*

- **Lista goală → `NO_TESTS`**: niciun test rulat nu înseamnă niciun test trecut. Pipeline-ul se oprește.
- **Cel puțin un `failed` → `FAILED`**: posibil bug în aplicație. Merge-ul e blocat.
- **Cel puțin un `broken` → `UNSTABLE`**: testul nu a putut verifica. Echipa decide, dar nu ignoră.
- **Altfel → `SUCCESS`**: testele `skipped` nu blochează, dar se numără.

![Foto 5 — Un semafor verde](/images/sessions/java-kotlin-for-testing/photos/jk_s8_traffic_light.jpg)

*Foto 5 — Un semafor verde. Quality gate-ul e semaforul pipeline-ului: verde înseamnă că ai voie să treci, nu că drumul e perfect. Sursa: Gary, Geograph Britain and Ireland, prin Wikimedia Commons, licență CC BY-SA 2.0*

#### 💡 Analogia QualiAdept: „Semaforul, nu polițistul”

Un semafor nu discută cu fiecare șofer. Are trei culori, reguli cunoscute de toată lumea și aceeași decizie pentru toți. Un quality gate bun funcționează la fel: nu negociezi cu el la fiecare pull request („e doar un test, merge-uiește totuși”). Dacă regula e greșită, schimbi regula, explicit, pentru toată echipa. Când gate-ul devine opțional, nimeni nu mai oprește la roșu.

#### 🕵️ Ochiul de Tester: re-rularea care a ascuns un bug de concurență

Un caz frecvent în proiectele mari: testul de salvare a unui formular pică o dată la 20 de rulări, așa că echipa activează trei re-rulări automate și pipeline-ul redevine verde. Câteva luni mai târziu, în producție apar înregistrări duplicate la utilizatorii care apasă de două ori pe „Save”. Testul instabil semnala exact acest bug de concurență, dar re-rularea îl făcuse invizibil. Concluzia: **o re-rulare care reușește e o informație**, nu un succes. Raportează fiecare „flake” și analizează-le săptămânal.

#### 🧪 Exercițiu de reflexie

Gândește-te la ultimul test „instabil” pe care l-ai întâlnit. În care dintre cele cinci categorii de la 6.1 intra? Ce dovadă ar fi arătat cauza mai repede: o captură de ecran, log-ul rețelei, ora rulării sau istoricul ultimelor zece rulări?

---


---

### ⚡ Mini-Lab Cap. 6: Procent Rată de Succes (passRatePercent)

<JavaKotlinCompiler
  challenge-id="jvm-s8-ch6"
  :title="jvm_s8_ch6_title"
  :description="jvm_s8_ch6_description"
  :initial-java="jvm_s8_ch6_initialJava"
  :initial-kotlin="jvm_s8_ch6_initialKotlin"
  :java-solution="jvm_s8_ch6_javaSolution"
  :kotlin-solution="jvm_s8_ch6_kotlinSolution"
  :hint="jvm_s8_ch6_hint"
  :test-cases="jvm_s8_ch6_tests"
/>

---

## **Capitolul 7: Anti-pattern-uri CI, Matricea de Decizie și AI Guardrails 🧭**

**🧠 Perspectivă**

Un pipeline are acces la codul tău, la secretele echipei și, de multe ori, la mediile de test și de producție. E deci și o țintă: incidentele din Capitolul Bonus arată că atacatorii preferă tot mai des sistemele de build în locul aplicațiilor. În Sesiunea 7 am făcut code review pentru Page Objects; aici facem același lucru pentru workflow-uri, inclusiv pentru cele generate de un asistent AI.

### 7.1 Anti-pattern-uri în pipeline-uri de test

| Anti-pattern | Cum arată | De ce doare | Remediu |
|---|---|---|---|
| Secrete afișate „pentru depanare” | `run: echo $QA_PASSWORD` sau un test care loghează token-ul | mascarea GitHub nu prinde variantele transformate (Base64, URL-encoded) | niciun `echo` de secrete; maschează în cod (Capitolul 2) |
| `pull_request_target` + checkout pe codul din PR | codul dintr-un fork rulează cu secretele depozitului | oricine poate deschide un PR care trimite secretele în afară | `pull_request` pentru teste; `pull_request_target` doar fără cod din PR |
| Acțiuni terțe nefixate | `uses: someone/action@main` | autorul (sau un atacator) poate schimba ce rulează mâine | versiune exactă sau SHA complet pentru acțiunile terțe |
| Un singur job uriaș | toate testele, în serie, 45 de minute | feedback lent; un eșec UI ascunde rezultatele API | job-uri separate, `needs:`, matrice |
| `continue-on-error: true` peste tot | pipeline-ul e mereu verde | nimeni nu mai observă eșecurile | doar pe pași informativi, niciodată pe teste |
| Fără `timeout-minutes` | un test blocat ține runner-ul 6 ore (limita implicită) | minute consumate, coadă blocată | timeout per job și per test |
| Artefacte doar la succes | `upload-artifact` fără `if: always()` | raportul lipsește exact când testul pică | `if: always()` pe pașii de raport |
| Teste care ating producția | `QA_BASE_URL` implicit către producție | date reale modificate, alerte false | valoarea implicită e mediul de test; producția doar explicit, doar citire |

![Fig. 12 — Anti-pattern-uri CI și remediile lor](/images/sessions/java-kotlin-for-testing/jk_s8/fig12_ci_antipatterns.png)

*Fig. 12 — Opt anti-pattern-uri frecvente în pipeline-uri de test:*

- **Roșu**: ce găsești des în workflow-urile din proiectele reale.
- **Verde**: remediul, deja aplicat în `tests.yml` din proiectul final.
- **Cele mai periculoase** sunt cele legate de secrete și de `pull_request_target`: nu fac testele mai lente, ci depozitul vulnerabil.

### 7.2 Matricea de Decizie QualiAdept pentru proiectul final

| Decizie | Alege varianta A când… | Alege varianta B când… |
|---|---|---|
| **GitHub Actions** (A) vs. **Jenkins / GitLab CI** (B) | codul e pe GitHub, echipa e mică sau medie, vrei configurare în depozit | ai deja un server Jenkins, cerințe de rețea internă, pipeline-uri foarte complexe sau codul pe GitLab |
| **Allure** (A) vs. **raportul Surefire / JUnit XML** (B) | ai cititori non-tehnici, ai nevoie de pași, capturi, istoric și categorii | vrei doar integrarea minimă cu CI-ul (afișarea testelor picate în pull request) |
| **Runner găzduit** (A) vs. **grid propriu sau furnizor cloud de browsere** (B) | Chrome și Firefox pe Linux sunt suficiente | ai nevoie de Safari real, de multe versiuni de browser sau de dispozitive mobile reale |
| **Re-rulare** (A) vs. **carantină** (B) | instabilitatea vine din infrastructură, rar și aleator | un test anume e instabil în mod repetat (Fig. 10) |

> 💡 Știai că? Nu trebuie să alegi o singură dată și pentru totdeauna. Datorită structurii din Capitolul 1, mutarea de pe GitHub Actions pe GitLab CI înseamnă rescrierea unui singur fișier YAML: comenzile `mvn -B verify -Dgroups=...` rămân aceleași, pentru că toată logica e în Maven și în cod, nu în pipeline.

### 7.3 The Tester's Eye & AI Guardrails: workflow-uri generate de AI

Cere unui asistent AI „un workflow GitHub Actions pentru teste Maven cu Allure” și vei primi, aproape sigur, un YAML care arată corect. Iată ce am găsit tipic în astfel de răspunsuri la verificarea din decembrie 2026:

| Ce produce des AI-ul | De ce e o problemă | Verificarea ta |
|---|---|---|
| `actions/setup-java@v4`, `actions/checkout@v4` sau chiar `@v3` | versiuni majore depășite; v1–v4 de `setup-java` sunt marcate deprecated | deschide README-ul fiecărei acțiuni folosite și compară versiunea majoră |
| `io.qameta.allure:allure-junit5` | numele vechi; din Allure Java 3.0 nu mai e publicat | caută artefactul pe Maven Central înainte să-l adaugi |
| Lipsește agentul AspectJ din Surefire | `@Step` și `@Attachment` nu apar în raport, fără nicio eroare | rulează local un test cu `@Step` și verifică raportul |
| Parametri inventați (`java-package: maven`, `allure-version:` pe `setup-java`) | acțiunea îi ignoră sau pică | compară fiecare `with:` cu lista oficială de *inputs* |
| `pull_request_target` „ca să meargă secretele în PR-uri” | expune secretele codului din fork-uri | `pull_request`; secretele doar pe `push` în ramurile protejate |
| `echo "Password: ${{ secrets.QA_PASSWORD }}"` „pentru depanare” | secretul ajunge în log, uneori nemascat | niciun secret în `echo`; verifică log-ul primei rulări |

Practica recomandată în echipele QualiAdept:

1. **AI-ul propune, documentația decide**: pentru fiecare `uses:`, deschizi README-ul acțiunii și verifici versiunea și *inputs*.
2. **Rulezi workflow-ul întâi pe o ramură de lucru** și citești log-ul complet al primei rulări: avertismente de depreciere, pași săriți, secrete.
3. **Treci YAML-ul printr-un validator** (de exemplu `actionlint`) și verifici automat declanșatorii, exact ce face provocarea 4 pentru `pull_request`.

#### 💡 Analogia QualiAdept: „Harta veche a orașului”

Un asistent AI care îți scrie un workflow e ca un prieten care îți desenează din memorie drumul prin orașul în care a locuit acum doi ani. Străzile principale sunt probabil corecte. Dar unele s-au închis, altele au devenit cu sens unic, iar o intersecție are acum un semafor nou. Te folosești de schiță, dar verifici pe harta de azi (documentația actuală) înainte să pleci la drum cu toată echipa în mașină.

#### 🧪 Exercițiu de reflexie

Cere unui asistent AI un workflow GitHub Actions pentru proiectul tău final. Verifică fiecare `uses:` pe README-ul acțiunii și fiecare dependență pe Maven Central. Câte versiuni erau depășite? A propus vreun declanșator sau vreo comandă care expune secrete? Păstrează lista: e un exemplu excelent pentru prezentarea proiectului final.


---

### ⚡ Mini-Lab Cap. 7: Audit Secrete în YAML CI (hasHardcodedSecret)

<JavaKotlinCompiler
  challenge-id="jvm-s8-ch7"
  :title="jvm_s8_ch7_title"
  :description="jvm_s8_ch7_description"
  :initial-java="jvm_s8_ch7_initialJava"
  :initial-kotlin="jvm_s8_ch7_initialKotlin"
  :java-solution="jvm_s8_ch7_javaSolution"
  :kotlin-solution="jvm_s8_ch7_kotlinSolution"
  :hint="jvm_s8_ch7_hint"
  :test-cases="jvm_s8_ch7_tests"
/>

---

## **Capitolul 8: Provocări interactive – Java și Kotlin 💻**

**🧠 Perspectivă**

Ultimele patru provocări ale cursului lucrează pe piesele „din spatele” pipeline-ului: comanda Maven pe care o construiește un job, maparea priorităților din Jira în severitatea Allure, verdictul unui quality gate și citirea unui workflow GitHub Actions. Sunt exact provocările interactive de pe LMS (aceleași ID-uri, același cod de pornire, aceleași teste). Fiecare e o funcție mică, dar o greșeală în oricare dintre ele face ca pipeline-ul să ruleze testele greșite, să raporteze greșit sau să lase să treacă un build picat.

Toate se rezolvă de două ori, ☕ în Java 21 și 🟣 în Kotlin 2.0. Programele sunt complete și se pot rula așa cum sunt în IntelliJ IDEA, în compilatorul de pe LMS sau în orice compilator online Java/Kotlin. Codul de pornire rulează, dar pică cel puțin un test.

> 💡 Știai că? Provocarea 4 lucrează cu liniile fișierului YAML ca simplu text, fără o bibliotecă YAML. E o alegere intenționată: în CI ai adesea nevoie de o verificare rapidă (de exemplu, „toate workflow-urile rulează pe `pull_request`?”) într-un script mic, fără dependențe. Pentru validări complete se folosește un parser YAML adevărat sau `actionlint`.

### Provocarea 1: Comanda Maven pentru Pipeline

**Scenariu:** Același framework hibrid rulează în trei job-uri GitHub Actions: smoke pe fiecare pull request, regression noaptea și un job manual pe Firefox. Fiecare job își construiește comanda din aceiași trei parametri, ca să nu existe diferențe ascunse.

**Dificultate:** ușor · **Concepte:** parametrizarea rulării din linia de comandă · proprietăți de sistem -D · construirea comenzilor pentru CI  
**Material:** Sesiunea 8 – Rularea testelor în GitHub Actions

<JavaKotlinCompiler
  challenge-id="jvm-s8-c1"
  :title="jvm_s8_c1_title"
  :description="jvm_s8_c1_description"
  :initial-java="jvm_s8_c1_initialJava"
  :initial-kotlin="jvm_s8_c1_initialKotlin"
  :java-solution="jvm_s8_c1_javaSolution"
  :kotlin-solution="jvm_s8_c1_kotlinSolution"
  :hint="jvm_s8_c1_hint"
  :test-cases="jvm_s8_c1_tests"
/>

---

### Provocarea 2: Prioritatea din Jira Devine Severitate în Allure

**Scenariu:** Cazurile de test din Zephyr au prioritatea P1–P4, iar raportul Allure le grupează după @Severity. Vrei ca un test P1 picat să apară imediat sus, la „blocker”, nu pierdut printre cele „normal”.

**Dificultate:** ușor · **Concepte:** severitatea în Allure (@Severity) · maparea priorităților Jira · switch pe String (Java) / if-else (Kotlin)  
**Material:** Sesiunea 8 – Rapoarte vizuale cu Allure Report

<JavaKotlinCompiler
  challenge-id="jvm-s8-c2"
  :title="jvm_s8_c2_title"
  :description="jvm_s8_c2_description"
  :initial-java="jvm_s8_c2_initialJava"
  :initial-kotlin="jvm_s8_c2_initialKotlin"
  :java-solution="jvm_s8_c2_javaSolution"
  :kotlin-solution="jvm_s8_c2_kotlinSolution"
  :hint="jvm_s8_c2_hint"
  :test-cases="jvm_s8_c2_tests"
/>

---

### Provocarea 3: Verdictul Quality Gate-ului

**Scenariu:** În Allure, „failed” înseamnă o aserțiune picată (probabil un bug), iar „broken” o excepție neprevăzută (de obicei mediul sau datele de test). Echipa vrea ca pipeline-ul să blocheze release-ul la FAILED, dar doar să avertizeze la UNSTABLE.

**Dificultate:** mediu · **Concepte:** statusurile Allure: passed, failed, broken, skipped · quality gate în pipeline · prioritatea regulilor  
**Material:** Sesiunea 8 – Bune practici pentru pipeline-uri robuste

<JavaKotlinCompiler
  challenge-id="jvm-s8-c3"
  :title="jvm_s8_c3_title"
  :description="jvm_s8_c3_description"
  :initial-java="jvm_s8_c3_initialJava"
  :initial-kotlin="jvm_s8_c3_initialKotlin"
  :java-solution="jvm_s8_c3_javaSolution"
  :kotlin-solution="jvm_s8_c3_kotlinSolution"
  :hint="jvm_s8_c3_hint"
  :test-cases="jvm_s8_c3_tests"
/>

---

### Provocarea 4: Workflow-ul Se Declanșează pe Pull Request?

**Scenariu:** Un coleg a mutat testele în noul workflow, dar a uitat declanșatorul pull_request, așa că nimeni n-a mai văzut testele picate înainte de merge. Adaugi în CI o verificare care citește fișierul YAML și semnalează lipsa lui.

**Dificultate:** mediu · **Concepte:** structura unui workflow GitHub Actions · declanșatori (on: push / pull_request / schedule) · prelucrarea liniilor de text  
**Material:** Sesiunea 8 – Rularea testelor în GitHub Actions

<JavaKotlinCompiler
  challenge-id="jvm-s8-c4"
  :title="jvm_s8_c4_title"
  :description="jvm_s8_c4_description"
  :initial-java="jvm_s8_c4_initialJava"
  :initial-kotlin="jvm_s8_c4_initialKotlin"
  :java-solution="jvm_s8_c4_javaSolution"
  :kotlin-solution="jvm_s8_c4_kotlinSolution"
  :hint="jvm_s8_c4_hint"
  :test-cases="jvm_s8_c4_tests"
/>

## **Capitolul 9: Recapitulare, proiectul final și încheierea cursului 🏁**

**🧠 Perspectivă**

Sesiunea 8 a transformat codul de test din ultimele șapte sesiuni într-un produs: un framework hibrid, configurabil, cu raport Allure și pipeline GitHub Actions. Dar mai important decât uneltele e felul de a gândi: datele de test se creează și se șterg, configurația vine din afară, rapoartele sunt scrise pentru oameni, iar pipeline-ul decide pe reguli clare. Aceleași principii le-ai întâlnit în cursurile de Python și TypeScript; acum le stăpânești și pe JVM, în două limbaje.

### 9.1 Ce am învățat în această sesiune

| Subiect | Ideea principală | Unde l-ai exersat |
|---|---|---|
| Framework hibrid | teste API multe, teste UI puține, aceeași configurație și același raport | Capitolul 1, Fig. 1–3 |
| Configurație | `-D` > variabilă de mediu > valoare implicită; secretele nu au valoare implicită | Capitolul 2, `TestConfig` |
| Teste hibride | Arrange prin API, verificare prin UI, curățenie garantată | Capitolul 3, `withEmployee`, `TempEmployeeExtension` |
| Allure | `allure-jupiter`, AspectJ, `@Epic` / `@Feature` / `@Severity`, pași, atașamente | Capitolul 4, provocarea 2 |
| `failed` vs. `broken` | aserțiune picată vs. orice altă excepție | 4.5, provocarea 3 |
| GitHub Actions | declanșatori, job-uri, matrice, cache, artefacte, secrete, versiuni actuale ale acțiunilor | Capitolul 5, provocările 1 și 4 |
| Robustețe | flaky vs. regresie, re-rulare limitată, carantină, timeout, paralelism | Capitolul 6 |
| Securitatea CI | secrete, fork-uri, acțiuni nefixate, AI Guardrails | Capitolul 7, Capitolul Bonus |

### 9.2 Cursul complet într-un singur tabel: Java sau Kotlin pentru teste?

| Sesiune | Subiect | ☕ Java e alegerea firească când… | 🟣 Kotlin e alegerea firească când… |
|---|---|---|---|
| 1–2 | JVM, sintaxă, tipuri, null | echipa vine din Java și citește cod Java zilnic | vrei null safety verificată de compilator |
| 3 | colecții și funcții | folosești deja Streams peste tot | vrei `map` / `filter` / `groupBy` direct pe colecții |
| 4 | OOP, interfețe, data classes | ai ierarhii existente de clase de test | modelezi multe obiecte de date (`data class`) |
| 5 | JUnit 5, Kotest, aserțiuni | standardul echipei e JUnit + AssertJ | vrei stiluri de specificație și `shouldBe` |
| 6 | API, RestAssured, serializare | folosești RestAssured cu `given/when/then` | vrei DSL-ul Kotlin al RestAssured și `kotlinx.serialization` |
| 7 | Page Object Model | proiectul de UI e deja în Java | vrei pagini concise, `by lazy` și DSL-uri |
| 8 | Allure, CI/CD | echipa de dezvoltare lucrează în Java | echipa de dezvoltare lucrează în Kotlin (Android, Spring Kotlin) |

Concluzia cursului rămâne cea din Sesiunea 1: **nu trebuie să alegi pentru totdeauna**. Java și Kotlin rulează pe același JVM, folosesc aceleași biblioteci și pot sta în același proiect Maven. Alegi limbajul care face testele mai ușor de citit pentru echipa ta, iar proiectul final are ambele module tocmai ca să poți compara pe cod real.

### 9.3 Proiectul final (Capstone)

Construiește și publică pe GitHub propriul framework hibrid pentru OrangeHRM (sau pentru aplicația hapifyMe din Sesiunea 6), pornind de la arhiva ZIP a acestei sesiuni:

1. **Structură**: proiect Maven multi-modul (`java-tests`, `kotlin-tests` sau doar unul dintre ele), pachetele `core`, `api`, `pages`, `README.md` cu instrucțiuni de rulare.
2. **Configurație**: `TestConfig` cu ordinea `-D` > variabilă de mediu > valoare implicită; niciun secret în cod.
3. **Teste**: cel puțin 10 teste API, 5 teste UI cu Page Objects și 2 teste hibride cu curățenie garantată.
4. **Allure**: `@Epic`, `@Feature`, `@Story`, `@Severity` pe toate testele, pași pentru fluxurile UI, captură de ecran la eșec.
5. **Pipeline**: `.github/workflows/tests.yml` cu job rapid, job UI în matrice, artefacte Allure `if: always()`, `permissions: contents: read`, versiunile actuale ale acțiunilor.
6. **Quality gate**: un pas care calculează verdictul (provocarea 3) și oprește pipeline-ul la `FAILED` sau `NO_TESTS`.
7. **Prezentare**: 10 minute în fața grupei: arhitectura (un desen ca Fig. 1), o rulare live în GitHub Actions și raportul Allure, plus o decizie Java vs. Kotlin argumentată.

#### 💡 Analogia QualiAdept: „Permisul de conducere”

Cursul a fost școala de șoferi: ai învățat fiecare manevră separat, cu instructorul lângă tine. Proiectul final e examenul în oraș: aceleași manevre, dar împreună, în trafic real, fără să-ți spună cineva ce urmează. Nu trebuie să fie perfect. Trebuie să arate că știi unde ești, ce faci și de ce, iar când ceva nu merge, că știi să citești semnele (raportul Allure) și să oprești la timp (quality gate-ul).

#### 🧪 Exercițiu de reflexie

Uită-te înapoi la Sesiunea 1. Ce credeai atunci despre diferența dintre Java și Kotlin pentru testare și ce crezi acum? Dacă ar trebui să pornești mâine un proiect de automatizare de la zero, în echipa ta actuală, ce limbaj ai alege și care ar fi primele trei fișiere pe care le-ai crea?

## **Capitolul Bonus: Când pipeline-ul devine ținta – trei povești reale 📚**

**🧠 Perspectivă**

Pipeline-urile au acces la tot: codul sursă, secretele, mediile de test și uneori producția. De aceea au devenit o țintă preferată. Cele trei povești de mai jos nu sunt despre teste care pică, ci despre sisteme de build și de CI folosite împotriva celor care se bazau pe ele. Pentru un tester de automatizare, lecția e directă: pipeline-ul tău face parte din suprafața de atac a produsului.

### B.1 xz Utils (2024): backdoor-ul găsit datorită unei jumătăți de secundă

XZ Utils este o bibliotecă de compresie prezentă în aproape toate distribuțiile Linux. Timp de aproximativ doi ani, o persoană care folosea numele „Jia Tan” a contribuit constant la proiect, a câștigat încrederea întreținătorului și a devenit co-întreținător. La începutul lui 2024, versiunile 5.6.0 și 5.6.1 au inclus un backdoor ascuns ingenios: o parte din codul rău-intenționat stătea în **fișiere binare de test** din depozit, iar scriptul care îl activa apărea doar în arhivele de release, nu în codul vizibil pe Git. Pe anumite sisteme, backdoor-ul afecta serverul SSH și permitea execuție de cod de la distanță (CVE-2024-3094, scor maxim de severitate).

Descoperirea nu a venit dintr-un audit, ci din curiozitatea unui inginer. Andres Freund, dezvoltator PostgreSQL la Microsoft, a observat că autentificările SSH pe o mașină de test durau cu aproximativ 500 de milisecunde mai mult și foloseau neobișnuit de mult procesor. A investigat și a publicat descoperirea pe 29 martie 2024, înainte ca versiunile compromise să ajungă în majoritatea distribuțiilor stabile.

#### 🕵️ Ochiul de Tester: o regresie de performanță e o informație, nu un zgomot

Freund a pornit de la un semnal pe care multe echipe îl ignoră: „testul merge, doar că e puțin mai lent”. Într-un pipeline, durata testelor e și ea o metrică. Dacă suita API durează brusc cu 30% mai mult fără un motiv cunoscut, merită investigat la fel ca un test roșu. Iar fișierele de test (date binare, *fixtures*) fac parte din codul care trebuie revizuit, nu sunt „doar date”.

### B.2 CircleCI (2023): toate secretele clienților trebuie schimbate

Pe 4 ianuarie 2023, CircleCI, unul dintre cele mai mari servicii de CI, a cerut tuturor clienților să-și schimbe imediat **toate** secretele stocate în platformă: token-uri, chei de API, chei SSH, variabile de mediu. Investigația publicată câteva zile mai târziu a arătat că un malware de pe laptopul unui inginer CircleCI, nedetectat de antivirus, furase pe 16 decembrie 2022 o sesiune de autentificare validă, deja trecută prin autentificarea în doi factori. Cu ea, atacatorul a ajuns în sistemele de producție și a extras date ale clienților, inclusiv variabile de mediu și chei.

Pentru mii de echipe, asta a însemnat zile întregi de rotit secrete în zeci de sisteme, multe fără să știe exact unde fiecare token mai era folosit.

#### 🕵️ Ochiul de Tester: secretele din CI trebuie să poată fi rotite într-o oră

Întreabă-ți echipa: „Dacă furnizorul nostru de CI ne cere mâine să schimbăm toate secretele, cât durează?”. Dacă răspunsul e „nu știm ce secrete avem”, ai găsit primul tichet. Practici care ajută: o listă a secretelor și a locurilor în care sunt folosite, conturi de test dedicate cu drepturi minime (niciodată contul personal al cuiva), credențiale de scurtă durată acolo unde platforma permite (de exemplu, OIDC în GitHub Actions pentru acces la cloud).

### B.3 Travis CI (2021): secretele expuse prin pull request-uri din fork-uri

Travis CI era, la acea vreme, serviciul de CI folosit de sute de mii de proiecte open-source. Între 3 și 10 septembrie 2021, o eroare a făcut ca build-urile pornite de pull request-uri din **fork-uri** ale depozitelor publice să aibă acces la variabilele secrete ale depozitului original (CVE-2021-41077). Oricine deschidea un pull request putea, în principiu, să afișeze secretele în log-ul build-ului. Problema a fost reparată pe 10 septembrie, dar anunțul public a venit abia câteva zile mai târziu, într-un buletin de securitate considerat de comunitate prea scurt și prea vag.

#### 🕵️ Ochiul de Tester: codul din fork nu primește secrete

Exact aceeași clasă de problemă apare astăzi în GitHub Actions cu declanșatorul `pull_request_target` folosit greșit (Capitolul 7). Regula sigură: testele pentru pull request-uri din fork-uri rulează **fără secrete** (doar unit și API pe mock-uri sau pe medii publice), iar testele care au nevoie de credențiale rulează după merge, pe ramuri protejate. GitHub aplică implicit această regulă pentru `pull_request`; tu trebuie doar să nu o ocolești.

> 💡 Știai că? Datele din aceste trei povești provin din comunicatele publice ale companiilor implicate și din presa de specialitate (de exemplu, blogul CircleCI, buletinul de securitate Travis CI, lista oss-security, Ars Technica, The Hacker News). Detaliile tehnice complete ale atacului xz au fost reconstituite de comunitate în săptămânile de după descoperire.

## **Anexa: Soluțiile provocărilor 🔑**

Soluțiile de mai jos au fost rulate pe Java 21 și Kotlin 2.0.21 reale. Sub fiecare apel `check` vezi, ca comentariu `// →`, rezultatul real al rulării.

### A.1 Provocarea 1: Comanda Maven pentru Pipeline

```java
// Provocarea 1 – solutie (Java)
class Main {
    public static String buildMavenCommand(String groups, String browser, boolean headless) {
        String command = "mvn -B test";
        if (!groups.equals("")) {
            command = command + " -Dgroups=" + groups;
        }
        return command + " -Dbrowser=" + browser + " -Dheadless=" + headless;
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
        check("Job-ul smoke de pe pull request", buildMavenCommand("smoke", "chrome", true), "mvn -B test -Dgroups=smoke -Dbrowser=chrome -Dheadless=true");
        // → PASS Job-ul smoke de pe pull request
        check("Fara grupuri: ruleaza tot", buildMavenCommand("", "firefox", false), "mvn -B test -Dbrowser=firefox -Dheadless=false");
        // → PASS Fara grupuri: ruleaza tot
        check("Regression de noapte", buildMavenCommand("regression", "chrome", true), "mvn -B test -Dgroups=regression -Dbrowser=chrome -Dheadless=true");
        // → PASS Regression de noapte
        check("Mai multe grupuri separate prin virgula", buildMavenCommand("smoke,api", "edge", true), "mvn -B test -Dgroups=smoke,api -Dbrowser=edge -Dheadless=true");
        // → PASS Mai multe grupuri separate prin virgula
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 4/4 teste trecute
    }
}
```

```kotlin
// Provocarea 1 – solutie (Kotlin)
fun buildMavenCommand(groups: String, browser: String, headless: Boolean): String {
    var command = "mvn -B test"
    if (groups != "") {
        command = command + " -Dgroups=" + groups
    }
    return "$command -Dbrowser=$browser -Dheadless=$headless"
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
    check("Job-ul smoke de pe pull request", buildMavenCommand("smoke", "chrome", true), "mvn -B test -Dgroups=smoke -Dbrowser=chrome -Dheadless=true")
    // → PASS Job-ul smoke de pe pull request
    check("Fara grupuri: ruleaza tot", buildMavenCommand("", "firefox", false), "mvn -B test -Dbrowser=firefox -Dheadless=false")
    // → PASS Fara grupuri: ruleaza tot
    check("Regression de noapte", buildMavenCommand("regression", "chrome", true), "mvn -B test -Dgroups=regression -Dbrowser=chrome -Dheadless=true")
    // → PASS Regression de noapte
    check("Mai multe grupuri separate prin virgula", buildMavenCommand("smoke,api", "edge", true), "mvn -B test -Dgroups=smoke,api -Dbrowser=edge -Dheadless=true")
    // → PASS Mai multe grupuri separate prin virgula
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 4/4 teste trecute
}
```

### A.2 Provocarea 2: Prioritatea din Jira Devine Severitate în Allure

```java
// Provocarea 2 – solutie (Java)
class Main {
    public static String allureSeverity(String priority) {
        if (priority == null) {
            return "trivial";
        }
        switch (priority) {
            case "P1":
                return "blocker";
            case "P2":
                return "critical";
            case "P3":
                return "normal";
            case "P4":
                return "minor";
            default:
                return "trivial";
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
        check("P1 -> blocker", allureSeverity("P1"), "blocker");
        // → PASS P1 -> blocker
        check("P2 -> critical", allureSeverity("P2"), "critical");
        // → PASS P2 -> critical
        check("P3 -> normal", allureSeverity("P3"), "normal");
        // → PASS P3 -> normal
        check("P4 -> minor", allureSeverity("P4"), "minor");
        // → PASS P4 -> minor
        check("Prioritate necunoscuta -> trivial", allureSeverity("P9"), "trivial");
        // → PASS Prioritate necunoscuta -> trivial
        check("null -> trivial, fara NullPointerException", allureSeverity(null), "trivial");
        // → PASS null -> trivial, fara NullPointerException
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 6/6 teste trecute
    }
}
```

```kotlin
// Provocarea 2 – solutie (Kotlin)
fun allureSeverity(priority: String?): String {
    if (priority == "P1") {
        return "blocker"
    } else if (priority == "P2") {
        return "critical"
    } else if (priority == "P3") {
        return "normal"
    } else if (priority == "P4") {
        return "minor"
    }
    return "trivial"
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
    check("P1 -> blocker", allureSeverity("P1"), "blocker")
    // → PASS P1 -> blocker
    check("P2 -> critical", allureSeverity("P2"), "critical")
    // → PASS P2 -> critical
    check("P3 -> normal", allureSeverity("P3"), "normal")
    // → PASS P3 -> normal
    check("P4 -> minor", allureSeverity("P4"), "minor")
    // → PASS P4 -> minor
    check("Prioritate necunoscuta -> trivial", allureSeverity("P9"), "trivial")
    // → PASS Prioritate necunoscuta -> trivial
    check("null -> trivial, fara NullPointerException", allureSeverity(null), "trivial")
    // → PASS null -> trivial, fara NullPointerException
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 6/6 teste trecute
}
```

### A.3 Provocarea 3: Verdictul Quality Gate-ului

```java
// Provocarea 3 – solutie (Java)
import java.util.List;

class Main {
    public static String pipelineVerdict(List<String> statuses) {
        if (statuses.size() == 0) {
            return "NO_TESTS";
        }
        boolean hasFailed = false;
        boolean hasBroken = false;
        for (String status : statuses) {
            if (status.equals("failed")) {
                hasFailed = true;
            }
            if (status.equals("broken")) {
                hasBroken = true;
            }
        }
        if (hasFailed) {
            return "FAILED";
        }
        return hasBroken ? "UNSTABLE" : "SUCCESS";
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
        check("Totul passed: SUCCESS", pipelineVerdict(List.of("passed", "passed")), "SUCCESS");
        // → PASS Totul passed: SUCCESS
        check("Un test broken: UNSTABLE", pipelineVerdict(List.of("passed", "broken", "skipped")), "UNSTABLE");
        // → PASS Un test broken: UNSTABLE
        check("failed are prioritate fata de broken", pipelineVerdict(List.of("broken", "passed", "failed")), "FAILED");
        // → PASS failed are prioritate fata de broken
        check("Testele skipped nu blocheaza", pipelineVerdict(List.of("skipped", "passed")), "SUCCESS");
        // → PASS Testele skipped nu blocheaza
        check("Lista goala: NO_TESTS", pipelineVerdict(List.of()), "NO_TESTS");
        // → PASS Lista goala: NO_TESTS
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 5/5 teste trecute
    }
}
```

```kotlin
// Provocarea 3 – solutie (Kotlin)
fun pipelineVerdict(statuses: List<String>): String {
    if (statuses.size == 0) {
        return "NO_TESTS"
    }
    var hasFailed = false
    var hasBroken = false
    for (status in statuses) {
        if (status == "failed") {
            hasFailed = true
        }
        if (status == "broken") {
            hasBroken = true
        }
    }
    if (hasFailed) {
        return "FAILED"
    }
    if (hasBroken) {
        return "UNSTABLE"
    }
    return "SUCCESS"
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
    check("Totul passed: SUCCESS", pipelineVerdict(listOf("passed", "passed")), "SUCCESS")
    // → PASS Totul passed: SUCCESS
    check("Un test broken: UNSTABLE", pipelineVerdict(listOf("passed", "broken", "skipped")), "UNSTABLE")
    // → PASS Un test broken: UNSTABLE
    check("failed are prioritate fata de broken", pipelineVerdict(listOf("broken", "passed", "failed")), "FAILED")
    // → PASS failed are prioritate fata de broken
    check("Testele skipped nu blocheaza", pipelineVerdict(listOf("skipped", "passed")), "SUCCESS")
    // → PASS Testele skipped nu blocheaza
    check("Lista goala: NO_TESTS", pipelineVerdict(listOf()), "NO_TESTS")
    // → PASS Lista goala: NO_TESTS
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 5/5 teste trecute
}
```

### A.4 Provocarea 4: Workflow-ul Se Declanșează pe Pull Request?

```java
// Provocarea 4 – solutie (Java)
import java.util.List;

class Main {
    public static boolean hasTrigger(List<String> lines, String trigger) {
        for (String line : lines) {
            if (line.trim().equals(trigger + ":")) {
                return true;
            }
        }
        return false;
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
        check("pull_request este declarat", hasTrigger(List.of("name: tests", "on:", "  push:", "    branches: [main]", "  pull_request:"), "pull_request"), true);
        // → PASS pull_request este declarat
        check("pull_request lipseste", hasTrigger(List.of("name: tests", "on:", "  push:"), "pull_request"), false);
        // → PASS pull_request lipseste
        check("pull_request_target nu este pull_request", hasTrigger(List.of("on:", "  pull_request_target:"), "pull_request"), false);
        // → PASS pull_request_target nu este pull_request
        check("Rularea programata (schedule)", hasTrigger(List.of("on:", "  schedule:", "    - cron: '0 2 * * *'"), "schedule"), true);
        // → PASS Rularea programata (schedule)
        check("Fisier gol", hasTrigger(List.of(), "push"), false);
        // → PASS Fisier gol
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 5/5 teste trecute
    }
}
```

```kotlin
// Provocarea 4 – solutie (Kotlin)
fun hasTrigger(lines: List<String>, trigger: String): Boolean {
    for (line in lines) {
        if (line.trim() == trigger + ":") {
            return true
        }
    }
    return false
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
    check("pull_request este declarat", hasTrigger(listOf("name: tests", "on:", "  push:", "    branches: [main]", "  pull_request:"), "pull_request"), true)
    // → PASS pull_request este declarat
    check("pull_request lipseste", hasTrigger(listOf("name: tests", "on:", "  push:"), "pull_request"), false)
    // → PASS pull_request lipseste
    check("pull_request_target nu este pull_request", hasTrigger(listOf("on:", "  pull_request_target:"), "pull_request"), false)
    // → PASS pull_request_target nu este pull_request
    check("Rularea programata (schedule)", hasTrigger(listOf("on:", "  schedule:", "    - cron: '0 2 * * *'"), "schedule"), true)
    // → PASS Rularea programata (schedule)
    check("Fisier gol", hasTrigger(listOf(), "push"), false)
    // → PASS Fisier gol
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 5/5 teste trecute
}
```
