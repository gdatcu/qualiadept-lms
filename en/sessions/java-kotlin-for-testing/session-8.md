---
title: "Session 8: Final Capstone Project & CI/CD Integration – Java vs. Kotlin"
description: "Final Capstone project: hybrid API + UI framework, multi-environment configuration, Allure reports, GitHub Actions CI/CD, Quality Gate, and 4 interactive challenges."
---

<script setup>
// jvm-s8-c1
const jvm_s8_c1_title = "Challenge 1: The Maven Command for the Pipeline"
const jvm_s8_c1_description = "Implement buildMavenCommand(groups, browser, headless) that returns the command \"mvn -B test -Dgroups=<groups> -Dbrowser=<browser> -Dheadless=<true|false>\". If groups is empty (\"\"), the -Dgroups=... part is left out entirely (every test runs)."
const jvm_s8_c1_hint = "Start with \"mvn -B test\", add \" -Dgroups=\" + groups only if groups is not \"\", then always add the browser and headless. -B (batch mode) makes the CI logs cleaner."
const jvm_s8_c1_initialJava = `public class MavenCommand {
    // "mvn -B test -Dgroups=smoke -Dbrowser=chrome -Dheadless=true" (no -Dgroups if groups is "")
    public static String buildMavenCommand(String groups, String browser, boolean headless) {
        // TODO: add -Dgroups only when groups is not empty
        return "mvn -B test -Dgroups=" + groups + " -Dbrowser=" + browser;
    }

    public static void main(String[] args) {
        System.out.println(buildMavenCommand("smoke", "chrome", true));
        System.out.println(buildMavenCommand("", "firefox", false));
    }
}`
const jvm_s8_c1_initialKotlin = `// "mvn -B test -Dgroups=smoke -Dbrowser=chrome -Dheadless=true" (no -Dgroups if groups is "")
fun buildMavenCommand(groups: String, browser: String, headless: Boolean): String {
    // TODO: add -Dgroups only when groups is not empty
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
    "name": "The pull-request smoke job",
    "call": "buildMavenCommand(\"smoke\", \"chrome\", true)",
    "expected": "mvn -B test -Dgroups=smoke -Dbrowser=chrome -Dheadless=true"
  },
  {
    "name": "No groups: run everything",
    "call": "buildMavenCommand(\"\", \"firefox\", false)",
    "expected": "mvn -B test -Dbrowser=firefox -Dheadless=false"
  },
  {
    "name": "Nightly regression",
    "call": "buildMavenCommand(\"regression\", \"chrome\", true)",
    "expected": "mvn -B test -Dgroups=regression -Dbrowser=chrome -Dheadless=true"
  },
  {
    "name": "Several groups separated by commas",
    "call": "buildMavenCommand(\"smoke,api\", \"edge\", true)",
    "expected": "mvn -B test -Dgroups=smoke,api -Dbrowser=edge -Dheadless=true"
  }
]

// jvm-s8-c2
const jvm_s8_c2_title = "Challenge 2: The Jira Priority Becomes an Allure Severity"
const jvm_s8_c2_description = "Implement allureSeverity(priority) that turns a test case's priority into an Allure severity: \"P1\" -> \"blocker\", \"P2\" -> \"critical\", \"P3\" -> \"normal\", \"P4\" -> \"minor\". Any other value (including null) becomes \"trivial\"."
const jvm_s8_c2_hint = "Check for null first. In Java you can use switch (priority) with case \"P1\": return \"blocker\"; ... default: return \"trivial\". In Kotlin use if / else if."
const jvm_s8_c2_initialJava = `public class SeverityMapper {
    // P1 blocker, P2 critical, P3 normal, P4 minor, otherwise trivial
    public static String allureSeverity(String priority) {
        // TODO: check for null and map every priority
        return "normal";
    }

    public static void main(String[] args) {
        System.out.println("P1 -> " + allureSeverity("P1"));
        System.out.println("P4 -> " + allureSeverity("P4"));
    }
}`
const jvm_s8_c2_initialKotlin = `// P1 blocker, P2 critical, P3 normal, P4 minor, otherwise trivial
fun allureSeverity(priority: String?): String {
    // TODO: check for null and map every priority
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
    "name": "Unknown priority -> trivial",
    "call": "allureSeverity(\"P9\")",
    "expected": "trivial"
  },
  {
    "name": "null -> trivial, no NullPointerException",
    "call": "allureSeverity(null)",
    "expected": "trivial"
  }
]

// jvm-s8-c3
const jvm_s8_c3_title = "Challenge 3: The Quality Gate's Verdict"
const jvm_s8_c3_description = "Implement pipelineVerdict(statuses) for the Allure statuses of a run (\"passed\", \"failed\", \"broken\", \"skipped\"). Return \"NO_TESTS\" for an empty list; \"FAILED\" if there is at least one \"failed\"; otherwise \"UNSTABLE\" if there is at least one \"broken\"; otherwise \"SUCCESS\" (skipped tests do not block the pipeline)."
const jvm_s8_c3_hint = "Handle the empty list first. Then walk the list once, keeping two boolean variables: hasFailed and hasBroken. At the end apply the rules in the order FAILED, UNSTABLE, SUCCESS."
const jvm_s8_c3_initialJava = `import java.util.List;

public class QualityGate {
    // NO_TESTS / FAILED / UNSTABLE / SUCCESS
    public static String pipelineVerdict(List<String> statuses) {
        // TODO: empty list, then hasFailed / hasBroken
        return "SUCCESS";
    }

    public static void main(String[] args) {
        System.out.println(pipelineVerdict(List.of("passed", "broken", "skipped")));
    }
}`
const jvm_s8_c3_initialKotlin = `// NO_TESTS / FAILED / UNSTABLE / SUCCESS
fun pipelineVerdict(statuses: List<String>): String {
    // TODO: empty list, then hasFailed / hasBroken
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
    "name": "All passed: SUCCESS",
    "call": "pipelineVerdict([\"passed\", \"passed\"])",
    "expected": "SUCCESS"
  },
  {
    "name": "One broken test: UNSTABLE",
    "call": "pipelineVerdict([\"passed\", \"broken\", \"skipped\"])",
    "expected": "UNSTABLE"
  },
  {
    "name": "failed takes precedence over broken",
    "call": "pipelineVerdict([\"broken\", \"passed\", \"failed\"])",
    "expected": "FAILED"
  },
  {
    "name": "Skipped tests do not block",
    "call": "pipelineVerdict([\"skipped\", \"passed\"])",
    "expected": "SUCCESS"
  },
  {
    "name": "Empty list: NO_TESTS",
    "call": "pipelineVerdict([])",
    "expected": "NO_TESTS"
  }
]

// jvm-s8-c4
const jvm_s8_c4_title = "Challenge 4: Is the Workflow Triggered on Pull Requests?"
const jvm_s8_c4_description = "You receive the lines of a .github/workflows/tests.yml file. Implement hasTrigger(lines, trigger) that returns true if there is a line which, after trim(), is exactly trigger + \":\" (for example \"pull_request:\" or \"schedule:\")."
const jvm_s8_c4_hint = "Walk the lines, apply trim() to each one and compare it with trigger + \":\" (equals in Java, == in Kotlin). Return true on the first match and false after the loop."
const jvm_s8_c4_initialJava = `import java.util.List;

public class WorkflowCheck {
    // true if a line (after trim) is exactly trigger + ":"
    public static boolean hasTrigger(List<String> lines, String trigger) {
        // TODO: BUG – contains also matches "pull_request_target:"; compare the whole line after trim()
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
const jvm_s8_c4_initialKotlin = `// true if a line (after trim) is exactly trigger + ":"
fun hasTrigger(lines: List<String>, trigger: String): Boolean {
    // TODO: BUG – contains also matches "pull_request_target:"; compare the whole line after trim()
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
    "name": "pull_request is declared",
    "call": "hasTrigger([\"name: tests\", \"on:\", \"  push:\", \"    branches: [main]\", \"  pull_request:\"], \"pull_request\")",
    "expected": true
  },
  {
    "name": "pull_request is missing",
    "call": "hasTrigger([\"name: tests\", \"on:\", \"  push:\"], \"pull_request\")",
    "expected": false
  },
  {
    "name": "pull_request_target is not pull_request",
    "call": "hasTrigger([\"on:\", \"  pull_request_target:\"], \"pull_request\")",
    "expected": false
  },
  {
    "name": "The scheduled run (schedule)",
    "call": "hasTrigger([\"on:\", \"  schedule:\", \"    - cron: '0 2 * * *'\"], \"schedule\")",
    "expected": true
  },
  {
    "name": "Empty file",
    "call": "hasTrigger([], \"push\")",
    "expected": false
  }
]

// jvm-s8-ch1
const jvm_s8_ch1_title = "Mini-Lab Ch. 1: Hybrid Test Layer Classifier (classifyTestLayer)"
const jvm_s8_ch1_description = "Return \"API\" if testName contains \"Api\", \"UI\" if it contains \"Ui\", otherwise \"UNIT\"."
const jvm_s8_ch1_hint = "Check .contains(\"Api\"), then .contains(\"Ui\")."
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
const jvm_s8_ch2_title = "Mini-Lab Ch. 2: Config Precedence Resolver (resolveConfigValue)"
const jvm_s8_ch2_description = "Return the first non-null, non-empty value in precedence order: cliVal > envVal > defaultVal."
const jvm_s8_ch2_hint = "Check cliVal first, then envVal, otherwise return defaultVal."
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
    "name": "CLI wins",
    "call": "resolveConfigValue(\"prod\", \"staging\", \"local\")",
    "expected": "prod"
  },
  {
    "name": "ENV wins when CLI is null",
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
const jvm_s8_ch3_title = "Mini-Lab Ch. 3: Hybrid Cleanup Rule (shouldCleanupResource)"
const jvm_s8_ch3_description = "Return true if createdId is non-null and non-empty — cleanup must run regardless of whether testPassed is true or false!"
const jvm_s8_ch3_hint = "Ignore testPassed and only check createdId != null && !createdId.equals(\"\")."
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
    "name": "Cleans up even when test fails",
    "call": "shouldCleanupResource(\"usr_99\", false)",
    "expected": true
  },
  {
    "name": "No ID -> nothing to delete",
    "call": "shouldCleanupResource(null, true)",
    "expected": false
  }
]

// jvm-s8-ch4
const jvm_s8_ch4_title = "Mini-Lab Ch. 4: Allure Status failed vs. broken (classifyAllureStatus)"
const jvm_s8_ch4_description = "In Allure, \"AssertionError\" maps to \"failed\", while any other exception maps to \"broken\"."
const jvm_s8_ch4_hint = "Check exceptionName.equals(\"AssertionError\")."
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
const jvm_s8_ch5_title = "Mini-Lab Ch. 5: GitHub Actions Matrix Check (isMatrixJobValid)"
const jvm_s8_ch5_description = "Return true if jdkVersion >= 21 AND os is \"ubuntu-latest\", \"macos-latest\", or \"windows-latest\"."
const jvm_s8_ch5_hint = "Check jdkVersion >= 21 && List.of(...).contains(os)."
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
    "name": "Unknown OS -> false",
    "call": "isMatrixJobValid(\"centos-7\", 21)",
    "expected": false
  }
]

// jvm-s8-ch6
const jvm_s8_ch6_title = "Mini-Lab Ch. 6: Pass Rate Percentage (passRatePercent)"
const jvm_s8_ch6_description = "Calculate integer pass percentage: (passed * 100) / total. If total <= 0, return 0."
const jvm_s8_ch6_hint = "Multiply by 100 BEFORE dividing (otherwise integer division passed / total gives 0!)."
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
const jvm_s8_ch7_title = "Mini-Lab Ch. 7: CI YAML Hardcoded Secret Audit (hasHardcodedSecret)"
const jvm_s8_ch7_description = "Return true if a YAML line contains \"password:\" or \"api_key:\" and does NOT use the safe \"secrets.\" reference."
const jvm_s8_ch7_hint = "Check (line.contains(\"password:\") || line.contains(\"api_key:\")) && !line.contains(\"secrets.\")."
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
    "name": "Hardcoded password -> true",
    "call": "hasHardcodedSecret(\"password: admin123\")",
    "expected": true
  },
  {
    "name": "GitHub Secrets ref -> false",
    "call": "hasHardcodedSecret(\"password: secrets.QA_PASS\")",
    "expected": false
  },
  {
    "name": "Normal YAML line -> false",
    "call": "hasHardcodedSecret(\"runs-on: ubuntu-latest\")",
    "expected": false
  }
]
</script>

# **Session 8: Final Capstone Project & CI/CD Integration – Java vs. Kotlin**

<CourseProgress :total="8" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/java-kotlin-for-testing/session-8-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View course handbook (PDF)</a>
  <a href="/downloads/java-kotlin-for-testing/session-8-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download source code (ZIP)</a>
  <a href="/downloads/java-kotlin-for-testing/QA_JK_Framework_Final.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download Final Framework (ZIP)</a>
</div>


**🎯 Learning objectives**

By the end of this session you will be able to:

- design a **hybrid** test framework (API + UI) on the JVM, with Java and Kotlin modules that share the same concepts;
- separate configuration from code: URLs, browser, wait time and secrets read from system properties, environment variables and defaults, in a clear order;
- write hybrid tests: prepare the data through the API (Session 6), check the result through the UI (Session 7) and clean up after yourself;
- generate **Allure** reports from JUnit 5 and Kotest tests: steps, severity, attachments, history, plus the difference between `failed` and `broken`;
- write a complete **GitHub Actions** workflow: triggers, a browser matrix, the Maven cache, artifacts and the Allure report, with the current versions of the official actions;
- make the pipeline robust: unstable (*flaky*) tests, reruns, quarantine, parallelism, a *quality gate*;
- recognise the security risks in CI (secrets, forks, compromised dependencies) and the typical mistakes in AI-generated workflows;
- solve four practical challenges in both languages and hand in the final project of the course.

> 💡 Did you know? As in Session 7, every example marked "Actual output" was **compiled and run on a real JVM** (Java 21 via Compiler Explorer, Kotlin 2.0.21 via the official Kotlin Playground server), and the output is the real one. Code that needs Allure, JUnit, Selenium, Playwright or GitHub Actions was checked against the official documentation for the versions current on 5 December 2026: Allure Java 3.2.0 (`allure-jupiter`), allure-maven 3.2.0, AspectJ 1.9.27, `actions/checkout@v7`, `actions/setup-java@v6`, `actions/upload-artifact@v7`.

---

## **Chapter 1: The architecture of the hybrid framework 🏗️**

**🧠 Perspective**

Over seven sessions we gathered all the pieces: syntax and types (Sessions 1–2), collections and functions (Session 3), classes and interfaces (Session 4), JUnit 5 and Kotest (Session 5), RestAssured and hapifyMe (Session 6), the Page Object Model with Selenium and Playwright (Session 7). The final project puts them in the same Git repository, with a structure a new colleague can understand in ten minutes and a pipeline that runs it on every change. In IT Masterclass (Session 5) you saw how a Java application is compiled and packaged; in QA Manual you learned what a useful test report means. Here we connect them: the test code becomes a product, with an architecture, configuration, a report and continuous delivery.

### 1.1 What "hybrid" means

A hybrid framework tests the same application on several levels, with the same organisation rules. In our project:

- **API tests** check the business logic directly over HTTP: fast, stable, many;
- **UI tests** check the important flows through the browser, with Page Objects: few, carefully chosen;
- **hybrid tests** combine the two: they create the data through the API, check the result in the interface and delete the data, again through the API.

The idea is not new, but most of the time it is only half applied. Teams have either an API test project (Postman, RestAssured) or a UI test project (Selenium, Playwright), with different configurations, conventions and reports. A hybrid framework unites them: the same configuration, the same test data, the same Allure report and the same pipeline.

![Fig. 1 — The architecture of the QualiAdept hybrid framework](/images/sessions/java-kotlin-for-testing/jk_s8_en/fig01_hybrid_architecture.png)

*Fig. 1 — The architecture of the hybrid framework:*

- **The tests (top)**: JUnit 5 in the `java-tests` module, Kotest in `kotlin-tests`. They contain only the scenario and the assertions.
- **The domain layer**: API clients (`EmployeeApi`, `AuthApi`) and Page Objects (`LoginPage`, `PimPage`). Both speak the language of the application, not of the protocol.
- **The base layer (`core`)**: configuration, the HTTP client, the driver adapter, the test data generator.
- **Tools**: RestAssured / `java.net.http` for the API, Selenium or Playwright for the UI, Allure for the report.
- **The rule from Session 7 still holds**: each layer only knows about the layer below it.

#### 💡 QualiAdept Analogy: "The hybrid car"

A hybrid car has two engines, one electric and one combustion engine, but a single steering wheel, a single dashboard and a single set of rules. The driver doesn't pick the engine by hand at every traffic light: the system uses the electric motor at low speed and the combustion engine when power is needed. A hybrid framework does the same: API tests are the electric motor (cheap, fast, used as often as possible), UI tests are the combustion engine (powerful, expensive, used only where they add value). Configuration, the report and the pipeline are the shared dashboard.

![Photo 1 — The hybrid system of a Toyota Prius](/images/sessions/java-kotlin-for-testing/photos/jk_s8_hybrid.jpg)

*Photo 1 — The hybrid system of a Toyota Prius: two engines, one control logic. In the same way, a hybrid framework has API and UI tests, but one configuration, one report and one pipeline. Source: TTTNIS, Wikimedia Commons, licence CC0*

### 1.2 The repository structure

We kept the multi-module structure from all sessions, so that the final project is the natural continuation of the previous ones:

```text
qualiadept-java-kotlin-for-testing/
├── pom.xml                         ← parent: versions, BOMs, common plugins
├── .github/workflows/tests.yml     ← the GitHub Actions pipeline (Chapter 5)
├── java-tests/
│   ├── pom.xml
│   └── src/
│       ├── main/java/eu/qualiadept/jvm/s8/core/    TestConfig, Secrets, TestData
│       ├── main/java/eu/qualiadept/jvm/s8/api/     EmployeeApi (HTTP client)
│       ├── main/java/eu/qualiadept/jvm/s8/pages/   LoginPage, PimPage
│       └── test/java/eu/qualiadept/jvm/s8/         ApiTest, UiTest, HybridTest, ChallengesTest
│           └── resources/allure.properties, junit-platform.properties
└── kotlin-tests/
    ├── pom.xml
    └── src/
        ├── main/kotlin/eu/qualiadept/jvm/s8/{core,api,pages}/
        └── test/kotlin/eu/qualiadept/jvm/s8/      ApiSpec, HybridSpec, ChallengesSpec
```

![Fig. 2 — The Maven modules and packages of the final framework](/images/sessions/java-kotlin-for-testing/jk_s8_en/fig02_modules.png)

*Fig. 2 — The Maven modules and packages of the final framework:*

- **The parent `pom.xml`** pins the versions once: Java 21, Kotlin 2.0.21, JUnit 5.14.5, Allure 3.2.0, Selenium 4.54.0, Playwright 1.65.2. The modules don't repeat versions.
- **`java-tests` and `kotlin-tests`** have the same package structure (`core`, `api`, `pages`), so a tester who knows one module finds their way in the other immediately.
- **`.github/workflows/tests.yml`** sits at the root, because that is exactly where GitHub looks for it.
- **`src/test/resources`** holds the Allure and JUnit Platform configuration, not test code.

#### 💡 QualiAdept Analogy: "The decisions that are expensive to change"

Grady Booch, one of the authors of UML, says that architecture is made of the significant decisions, the ones you measure by how expensive they are to change. For a test framework the expensive decisions are few and easy to recognise: the language, the UI tool, the module structure, the way configuration arrives and the report format. Everything else (the name of a method, the order of parameters) changes in an afternoon. The final project fixes exactly the expensive decisions from day one, so that the rest can evolve freely.

![Photo 2 — Grady Booch at the Computer History Museum](/images/sessions/java-kotlin-for-testing/photos/jk_s8_booch.jpg)

*Photo 2 — Grady Booch, co-author of UML, in 2011. The architecture of a test framework means the few decisions that cost a lot if you change them later. Source: vonguard (Oakland), Flickr, via Wikimedia Commons, licence CC BY-SA 2.0*

### 1.3 How many tests of each kind?

The test pyramid from QA Manual (Session 2) applies directly. For the OrangeHRM application, a balanced final project could look like this:

| Level | Indicative number | Typical duration on CI | What it checks |
|---|---|---|---|
| Unit (pure logic, challenges) | 40–60 | under 5 s in total | business rules, parsing, utilities |
| API | 25–40 | 20–60 s | endpoints, status codes, JSON schemas |
| Hybrid (API + UI) | 5–8 | 1–3 min | data created through the API shows correctly in the interface |
| UI end-to-end | 5–10 | 2–5 min | login, navigation, the critical flows |

![Fig. 3 — The test pyramid in the final project](/images/sessions/java-kotlin-for-testing/jk_s8_en/fig03_test_pyramid.png)

*Fig. 3 — The test pyramid in the final project:*

- **The wide base**: unit and API tests run on every commit, in a few dozen seconds.
- **The narrow top**: UI and hybrid tests run on every pull request, but they are few and chosen for the highest risk.
- **The inverted pyramid** (hundreds of UI tests, a handful of API tests) is the most frequent cause of slow, unstable pipelines.

#### 🕵️ The Tester's Eye: architecture shows in a new colleague's first pull request

The best test of a framework's architecture is not a diagram, but the first pull request of a colleague who joined the team a week ago. If they put selectors in the test, wrote a password in the code or created a second configuration class "to make it work", the structure is not clear enough. Ask them three questions: where do you add a new endpoint, where do you add a new page, where does the test environment URL come from. If the answer comes in under a minute, the architecture is good.

#### 🧪 Reflection exercise

Think of the automation project you know best (at work or from the previous courses). Draw its layers on a sheet of paper, as in Fig. 1. Is there a layer that "knows too much" (for example, tests that build HTTP requests themselves or look up elements in the page)? What would you move first?

---


---

### ⚡ Mini-Lab Ch. 1: Hybrid Test Layer Classifier (classifyTestLayer)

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

## **Chapter 2: Configuration – the same code, several environments ⚙️**

**🧠 Perspective**

In Session 7 the OrangeHRM URL was a constant in the test, and the wait time was written into every `WebDriverWait`. For a course that is enough; for a real project it is not. The same suite must run on your laptop, on the team's test environment and in GitHub Actions, with different browsers, with or without a graphical interface. Configuration becomes a component of the framework, with clear rules: where it reads from, in which order, and what must never appear in code or in logs.

### 2.1 The order of precedence

We use a simple rule, which you will find in Spring Boot, Gradle and most JVM tools: **the most specific value wins**.

1. **The system property** (`-Dbrowser=firefox` on the Maven command line): the most specific, chosen for a single run.
2. **The environment variable** (`QA_BROWSER=firefox`): set on the CI machine or in the workflow.
3. **The default value in code**: what happens when nobody said anything.

![Fig. 4 — The order in which configuration is read](/images/sessions/java-kotlin-for-testing/jk_s8_en/fig04_config_precedence.png)

*Fig. 4 — The order in which configuration is read:*

- **`-D` on the command line** always wins. That way you can run once on Firefox without changing anything else.
- **Environment variables** are the natural place for CI and for secrets (they come from `secrets` in GitHub Actions).
- **Default values** must be safe: the test environment, a headless browser, a reasonable wait time. Never production.
- **Secrets** (passwords, tokens) have no default and are never shown in clear text.

The logic is easy to write and, more importantly, easy to test without CI, because it receives the properties and the environment variables as plain `Map`s:

```java
import java.time.Duration;
import java.util.Map;

class Main {
    /** The configuration of one run. A record is immutable: nobody can change it during the tests. */
    record TestConfig(String baseUrl, String browser, boolean headless, Duration timeout) {

        static TestConfig from(Map<String, String> sys, Map<String, String> env) {
            return new TestConfig(
                pick(sys, env, "baseUrl", "QA_BASE_URL", "https://opensource-demo.orangehrmlive.com"),
                pick(sys, env, "browser", "QA_BROWSER", "chrome"),
                Boolean.parseBoolean(pick(sys, env, "headless", "QA_HEADLESS", "true")),
                Duration.ofSeconds(Long.parseLong(pick(sys, env, "timeoutSec", "QA_TIMEOUT_SEC", "10"))));
        }

        /** -D wins, then the environment variable, then the default. */
        private static String pick(Map<String, String> sys, Map<String, String> env,
                                   String sysKey, String envKey, String fallback) {
            String v = sys.get(sysKey);
            if (v != null && !v.isBlank()) return v;
            v = env.get(envKey);
            if (v != null && !v.isBlank()) return v;
            return fallback;
        }
    }

    /** A secret can be used, but it cannot be displayed. */
    static String mask(String secret) {
        if (secret == null || secret.isEmpty()) return "<missing>";
        return secret.charAt(0) + "*".repeat(Math.max(3, secret.length() - 1));
    }

    public static void main(String[] args) {
        System.out.println("Laptop:   " + TestConfig.from(Map.of(), Map.of()));
        System.out.println("CI:       " + TestConfig.from(Map.of(),
            Map.of("QA_BROWSER", "firefox", "QA_TIMEOUT_SEC", "20")));
        System.out.println("-D run:   " + TestConfig.from(Map.of("browser", "edge", "headless", "false"),
            Map.of("QA_BROWSER", "firefox")));
        System.out.println("Password in the log: " + mask("admin123"));
        System.out.println("Missing secret: " + mask(null));
    }
}
```
*Actual output (Java 21):*

```text
Laptop:   TestConfig[baseUrl=https://opensource-demo.orangehrmlive.com, browser=chrome, headless=true, timeout=PT10S]
CI:       TestConfig[baseUrl=https://opensource-demo.orangehrmlive.com, browser=firefox, headless=true, timeout=PT20S]
-D run:   TestConfig[baseUrl=https://opensource-demo.orangehrmlive.com, browser=edge, headless=false, timeout=PT10S]
Password in the log: a*******
Missing secret: <missing>
```

```kotlin
import java.time.Duration

/** The configuration of one run. data class + val = immutable, with toString() for free. */
data class TestConfig(val baseUrl: String, val browser: String, val headless: Boolean, val timeout: Duration) {
    companion object {
        fun from(sys: Map<String, String>, env: Map<String, String>): TestConfig {
            /** -D wins, then the environment variable, then the default. */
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

/** A secret can be used, but it cannot be displayed. */
fun mask(secret: String?): String =
    if (secret.isNullOrEmpty()) "<missing>" else secret.first() + "*".repeat(maxOf(3, secret.length - 1))

fun main() {
    println("Laptop:   ${TestConfig.from(emptyMap(), emptyMap())}")
    println("CI:       ${TestConfig.from(emptyMap(), mapOf("QA_BROWSER" to "firefox", "QA_TIMEOUT_SEC" to "20"))}")
    println("-D run:   ${TestConfig.from(mapOf("browser" to "edge", "headless" to "false"), mapOf("QA_BROWSER" to "firefox"))}")
    println("Password in the log: ${mask("admin123")}")
    println("Missing secret: ${mask(null)}")
}
```
*Actual output (Kotlin 2.0.21):*

```text
Laptop:   TestConfig(baseUrl=https://opensource-demo.orangehrmlive.com, browser=chrome, headless=true, timeout=PT10S)
CI:       TestConfig(baseUrl=https://opensource-demo.orangehrmlive.com, browser=firefox, headless=true, timeout=PT20S)
-D run:   TestConfig(baseUrl=https://opensource-demo.orangehrmlive.com, browser=edge, headless=false, timeout=PT10S)
Password in the log: a*******
Missing secret: <missing>
```

In the framework, the real call is `TestConfig.from(toMap(System.getProperties()), System.getenv())`, made **only once**, when the suite starts. The rest of the code receives the ready-made object, so it doesn't read environment variables from ten different places.

#### ⚔️ Compare Java vs. Kotlin

| Aspect | ☕ Java 21 | 🟣 Kotlin 2.0 | What it means for tests |
|---|---|---|---|
| Immutable configuration object | `record TestConfig(...)` | `data class TestConfig(val ...)` | Both give you `equals`, `hashCode` and `toString` for free. |
| What `toString()` looks like | `TestConfig[baseUrl=..., ...]` (square brackets) | `TestConfig(baseUrl=..., ...)` (round brackets) | The difference shows in logs and in the Allure report; the content is the same. |
| The first non-empty value | three `if`s with `isBlank()` | `?.takeIf { it.isNotBlank() } ?: ...` | The Elvis chain reads exactly like the precedence rule. |
| Local helper function | `private static` method | local function inside `from(...)` | In Kotlin, `pick` doesn't pollute the rest of the class. |
| Named parameters on construction | they don't exist; order matters | `baseUrl = ..., browser = ...` | Harder to swap two `String`s by mistake. |
| Conversions | `Boolean.parseBoolean`, `Long.parseLong` | `.toBoolean()`, `.toLong()` | Equivalent; Kotlin is shorter. |

> 💡 Did you know? `Boolean.parseBoolean("yes")` returns `false` without any error: any text other than `"true"` (ignoring case) becomes `false`. `"yes".toBoolean()` in Kotlin does the same. If someone sets `QA_HEADLESS=yes` in CI, the suite will open a browser with a graphical interface on a server with no screen. A mature framework validates the values and stops the run with a clear message.

### 2.2 Secrets don't live in code

The `admin123` password of the OrangeHRM demo is public, so in the course we can write it without worry. In a real project, the test environment credentials are team secrets. The rules are the same in any language:

- **secrets come from environment variables**, and in GitHub Actions from `secrets.*` (Chapter 5);
- **they have no defaults**: if they are missing, the test that needs them fails at once, with a clear message;
- **they don't appear in logs, in the Allure report or in test names**: you mask them, as in the `mask` function above;
- **they don't reach Git**: local files such as `.env` or `local.properties` go into `.gitignore`.

#### 🕵️ The Tester's Eye: test parameters end up in the report

Allure shows the parameters of parameterised tests and the arguments of steps (`@Step("Log in as {user} / {password}")`). A test written "correctly" can therefore publish the password in the HTML report, which you then upload as a public artifact in CI. Look at the Allure report through an attacker's eyes: search for `password`, `token`, `secret`, `Authorization`. In Chapter 4 we see how to hide a parameter in Allure.

#### 🧪 Reflection exercise

List all the values that change between your laptop and the CI environment for a test project you know: URLs, users, browser, wait time, resolution, language. Which of them are secrets? For each one, decide whether it may have a default value in code.

---


---

### ⚡ Mini-Lab Ch. 2: Config Precedence Resolver (resolveConfigValue)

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

## **Chapter 3: Hybrid tests – data through the API, checks through the UI 🔀**

**🧠 Perspective**

In Session 7 the PIM test relied on the OrangeHRM demo having employees, whoever they might be. But we saw that the demo's data changes before our eyes. The professional solution is for each test to **create the data it needs itself**, through the API, then check it through the interface and delete it at the end. It is the *Arrange–Act–Assert* pattern from Session 5, with the *Arrange* step moved to the fastest and most stable level.

### 3.1 Why through the API and not through the UI?

Creating an employee through the OrangeHRM interface means: login, the PIM menu, "Add", fill in first and last name, "Save", wait for the redirect. About 10 seconds and eight places where the test can fail for reasons that have nothing to do with what you are checking. Through the API it is a `POST` request of a few hundred milliseconds. The hybrid test uses the interface only for the thing it wants to check: "a new employee appears correctly in the PIM list".

![Fig. 5 — The sequence of a hybrid test](/images/sessions/java-kotlin-for-testing/jk_s8_en/fig05_hybrid_sequence.png)

*Fig. 5 — The sequence of a hybrid test:*

- **Arrange (API)**: the test creates the employee with a `POST` request and receives a unique ID.
- **Act + Assert (UI)**: the test opens the PIM page, searches by ID and checks the displayed name.
- **Cleanup (API)**: the test deletes the employee, even if the check failed (a `finally` block or a JUnit extension).
- **Unique data** (a random suffix in the name) allows parallel runs without collisions between tests.

### 3.2 A complete hybrid test, run on the JVM

We use the same technique as in Session 7: a "pocket" system that imitates the application. This time the simulation has two faces over the same in-memory database: an API (`FakeHrmApi`) and an interface (`FakeHrmUi`). In the real framework, the first is a RestAssured client and the second is `PimPage` from Session 7.

```java
import java.util.*;

class Main {
    /** The shared database: what the API writes, the interface sees. */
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

    /** Arrange through the API, Act + Assert through the UI, Cleanup through the API, whatever the result. */
    static boolean hybridTest(FakeHrmApi api, FakeHrmUi ui, String first, String last, String expected) {
        String id = api.createEmployee(first, last);
        try {
            String shown = ui.searchById(id);
            boolean ok = shown.equals(expected);
            LOG.add("TEST " + (ok ? "PASS" : "FAIL") + ": shown \"" + shown + "\", expected \"" + expected + "\"");
            return ok;
        } finally {
            api.deleteEmployee(id);
        }
    }

    public static void main(String[] args) {
        FakeHrmApi api = new FakeHrmApi();
        FakeHrmUi ui = new FakeHrmUi();
        String suffix = "QA" + 42;                       // in the framework: a random suffix, unique per run
        hybridTest(api, ui, "Ana", "Pop" + suffix, "Ana Pop" + suffix);
        hybridTest(api, ui, "Ion", "Ionescu", "Ion Ionescu-wrong");   // fails, but cleans up
        LOG.forEach(System.out::println);
        System.out.println("Employees left after the tests: " + DB.size());
    }
}
```
*Actual output (Java 21):*

```text
API  POST /api/v2/pim/employees -> 200, empNumber=7000
UI   PIM > Employee Id = 7000 > Search
TEST PASS: shown "Ana PopQA42", expected "Ana PopQA42"
API  DELETE /api/v2/pim/employees/7000 -> 200
API  POST /api/v2/pim/employees -> 200, empNumber=7001
UI   PIM > Employee Id = 7001 > Search
TEST FAIL: shown "Ion Ionescu", expected "Ion Ionescu-wrong"
API  DELETE /api/v2/pim/employees/7001 -> 200
Employees left after the tests: 0
```

```kotlin
/** The shared database: what the API writes, the interface sees. */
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

/** A generic function: creates a resource, hands it to the test and deletes it no matter what. */
inline fun <T> withEmployee(api: FakeHrmApi, first: String, last: String, block: (String) -> T): T {
    val id = api.createEmployee(first, last)
    try { return block(id) } finally { api.deleteEmployee(id) }
}

fun hybridTest(api: FakeHrmApi, ui: FakeHrmUi, first: String, last: String, expected: String) =
    withEmployee(api, first, last) { id ->
        val shown = ui.searchById(id)
        (shown == expected).also { ok ->
            log += "TEST ${if (ok) "PASS" else "FAIL"}: shown \"$shown\", expected \"$expected\""
        }
    }

fun main() {
    val api = FakeHrmApi()
    val ui = FakeHrmUi()
    val suffix = "QA" + 42                       // in the framework: a random suffix, unique per run
    hybridTest(api, ui, "Ana", "Pop$suffix", "Ana Pop$suffix")
    hybridTest(api, ui, "Ion", "Ionescu", "Ion Ionescu-wrong")   // fails, but cleans up
    log.forEach(::println)
    println("Employees left after the tests: ${db.size}")
}
```
*Actual output (Kotlin 2.0.21):*

```text
API  POST /api/v2/pim/employees -> 200, empNumber=7000
UI   PIM > Employee Id = 7000 > Search
TEST PASS: shown "Ana PopQA42", expected "Ana PopQA42"
API  DELETE /api/v2/pim/employees/7000 -> 200
API  POST /api/v2/pim/employees -> 200, empNumber=7001
UI   PIM > Employee Id = 7001 > Search
TEST FAIL: shown "Ion Ionescu", expected "Ion Ionescu-wrong"
API  DELETE /api/v2/pim/employees/7001 -> 200
Employees left after the tests: 0
```

The most important line in both versions is not the assertion, it is `finally`. The second test fails, but the employee is deleted anyway, and the last line shows zero employees left. A test that leaves data behind breaks the following tests, making them fail "mysteriously" the next day.

#### ⚔️ Compare Java vs. Kotlin

| Aspect | ☕ Java 21 | 🟣 Kotlin 2.0 | Recommendation |
|---|---|---|---|
| Guaranteed clean-up | `try { ... } finally { api.deleteEmployee(id); }` in every test | a `withEmployee(...) { id -> ... }` function written once | In Java, move the same pattern into a JUnit extension (`AfterEachCallback`). |
| Default on lookup | `getOrDefault(id, "...")` | `db[id] ?: "..."` | Equivalent. |
| Side effect without a new variable | an `ok` variable + `return ok` | `.also { ok -> ... }` | `also` is useful for logging, not for logic. |
| Global state in the example | `static final` fields | file-level `val` | In the real framework the state comes from the application, not from static fields. |

### 3.3 Clean-up in the real framework

In Java, the "create before, delete after" pattern moves elegantly into a JUnit 5 extension, and the test receives the ID as a parameter. The code below uses the extension API of JUnit 5.14 (verified statically):

```java
package eu.qualiadept.jvm.s8.core;

import org.junit.jupiter.api.extension.*;

/** Creates an employee before each test and deletes it afterwards, even if the test failed. */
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

In Kotest the same thing is done with an extension function or with `afterTest { }`, and the `withEmployee` function above is already almost the final version.

#### 🕵️ The Tester's Eye: "it only works if I run the tests in order"

If one test relies on the data left by another, the suite passes only in the order it was written. JUnit 5 doesn't guarantee the order of methods (without `@TestMethodOrder`), and when you enable parallel runs (Chapter 6) the order becomes random. The typical symptom: the test passes alone in the IDE and fails in CI, or the other way round. The rule: **every test creates its data and deletes it**. If the setup is expensive, you do it once per class (`@BeforeAll`), but still inside the class.

#### 🧪 Reflection exercise

Pick a flow in OrangeHRM (for example, approving a leave request). What data must exist before the test? Which can be created through the API and which only through the interface? What happens if the deletion at the end fails, how do you find out and who cleans up?

---


---

### ⚡ Mini-Lab Ch. 3: Hybrid Cleanup Rule (shouldCleanupResource)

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

## **Chapter 4: Allure reports with JUnit 5 and Kotlin 📊**

**🧠 Perspective**

An automated test has two readers. The first is the machine, which only wants an exit code: 0 or not 0. The second is the human: the manager who asks "can we ship?", the developer who wants to know why the login test failed, and the tester looking for a pattern in last week's failures. In Python (Session 10) and in TypeScript you have already seen HTML reports; in QA Manual (Session 9) you wrote test reports for people. Allure is the tool that turns JUnit 5 results into a readable report, with steps, screenshots, severity and history, the same for Java and for Kotlin.

### 4.1 How Allure works

Allure works in two stages, deliberately separated:

1. **During the tests**, the Allure adapter for JUnit (the `allure-jupiter` artifact) listens to the JUnit Platform events and writes, for each test, a JSON file into `target/allure-results`: name, status, duration, steps, parameters, attachments.
2. **After the tests**, the Allure generator reads all the JSON files and produces a static HTML site: `mvn allure:report` (the `allure-maven` plugin) or the `allure generate` command.

![Fig. 6 — The path from tests to the Allure report](/images/sessions/java-kotlin-for-testing/jk_s8_en/fig06_allure_flow.png)

*Fig. 6 — The path from tests to the Allure report:*

- **The JUnit 5 tests** run as usual, through Surefire. The Allure adapter registers itself on the JUnit Platform.
- **AspectJ** (a Java agent started by Surefire) intercepts the methods marked with `@Step` and `@Attachment`, to turn them into steps and attachments.
- **`allure-results/`** holds raw data (JSON + attachments). This is what you keep as an artifact in CI.
- **`allure-report/`** is the HTML site generated from it. It can be opened locally or published.

> 💡 Did you know? Starting with Allure Java 2.35.1, the Allure team renamed the JUnit 5 adapter from `allure-junit5` to **`allure-jupiter`**, because it also works with JUnit 6, which keeps the Jupiter model. From Allure Java 3.0, the old `allure-junit5` coordinates are no longer published at all. Many tutorials (and many AI-generated answers) still use the old name; on 5 December 2026 the current version is `io.qameta.allure:allure-jupiter:3.2.0`.

### 4.2 The Maven configuration

Three things, all in `pom.xml`, plus a properties file. The fragments below were verified statically against the official Allure documentation (the "Allure JUnit Jupiter" page) and Maven Central.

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
        <!-- AspectJ turns the @Step and @Attachment methods into steps and attachments -->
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

What each piece does:

- **`allure-bom`** aligns the versions of all Allure modules, so you don't mix 3.2.0 with 2.35 by mistake.
- **`allure-jupiter`** is the adapter. Without it, nothing is written into `allure-results`.
- **The AspectJ agent** is needed only for `@Step` and `@Attachment`. Steps written with `Allure.step("...", () -> {...})` work without it too.
- **`allure-maven` 3.2.0** generates the report with `mvn allure:report` (into `target/site/allure-maven`) or opens it directly with `mvn allure:serve`. By default it uses Allure 3 and downloads a private Node.js runtime on its own, so you don't have to install anything on the machine. It requires JDK 17 or newer.

### 4.3 A JUnit 5 test annotated for Allure

```java
package eu.qualiadept.jvm.s8;

import io.qameta.allure.*;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

import static io.qameta.allure.SeverityLevel.CRITICAL;
import static org.assertj.core.api.Assertions.assertThat;

@Epic("OrangeHRM")
@Feature("Authentication")
class LoginAllureTest {

    @Test
    @Tag("smoke")
    @Story("Login with valid credentials")
    @Severity(CRITICAL)
    @Owner("George Datcu")
    @TmsLink("QA-101")
    @DisplayName("The admin lands on the Dashboard after login")
    void adminSeesDashboard() {
        DashboardPage dashboard = Allure.step("Log in as Admin", () ->
            new LoginPage(driver).open(config.baseUrl()).loginAs("Admin", config.password()));
        Allure.step("Check the breadcrumb", () -> {
            assertThat(dashboard.title()).isEqualTo("Dashboard");
        });
    }

    @Attachment(value = "Screenshot", type = "image/png")
    byte[] screenshot() {
        return ((org.openqa.selenium.TakesScreenshot) driver).getScreenshotAs(org.openqa.selenium.OutputType.BYTES);
    }
}
```

Notice three things. The behaviour annotations (`@Epic`, `@Feature`, `@Story`) organise the report by features, not by Java packages, so a manager finds "Authentication" without knowing what `eu.qualiadept.jvm.s8` is. `@Severity` and `@TmsLink` connect the test to the priority and to the test case in the management tool (Jira, Xray, TestRail). And `Allure.step(name, () -> ...)` can also return a value, so steps don't break the fluent flow of the Page Objects from Session 7.

### 4.4 The same test in Kotlin

In Kotlin we use the same `allure-jupiter` adapter, with JUnit 5 tests written in Kotlin. The only difference: `Allure.step` has two variants for each case (with and without a `StepContext`), and a Kotlin lambda with no declared parameters would match both. That is why we name the functional interface explicitly, `Allure.ThrowableRunnable` or `Allure.ThrowableRunnableVoid`:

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
@Feature("Authentication")
class LoginAllureKtTest {

    @Test
    @Tag("smoke")
    @Story("Login with valid credentials")
    @Severity(SeverityLevel.CRITICAL)
    @DisplayName("The admin lands on the Dashboard after login")
    fun adminSeesDashboard() {
        val dashboard = Allure.step("Log in as Admin", Allure.ThrowableRunnable {
            LoginPage(driver).open(config.baseUrl).loginAs("Admin", config.password)
        })
        Allure.step("Check the breadcrumb", Allure.ThrowableRunnableVoid {
            assertThat(dashboard.title).isEqualTo("Dashboard")
        })
    }
}
```

> 💡 Did you know? For Kotest there is a separate extension, `io.kotest.extensions:kotest-extensions-allure` (latest version on Maven Central: 1.4.0, from March 2024). Its compatibility with Allure Java 3 is not documented, so in the final project the Kotlin tests reported in detail in Allure use JUnit 5, while the Kotest specs remain for logic and data. Both run on the same JUnit Platform, in the same `mvn test`.

### 4.5 `failed` or `broken`? The statuses in Allure

Allure doesn't have only "passed" and "failed". It has four statuses, and the difference between them is one of the most useful pieces of information in the report:

| Status | When it appears | What it usually means | Who looks first |
|---|---|---|---|
| `passed` | the test finished without an exception | all good | nobody |
| `failed` | an **assertion** failed (`AssertionError`, including AssertJ and Kotest) | the application doesn't do what it should: possible bug | the tester + the developer |
| `broken` | any **other exception** (timeout, `NoSuchElementException`, HTTP 503, `NullPointerException`) | the test couldn't check anything: environment, data, test code | the test author / the infrastructure team |
| `skipped` | the test was disabled or an assumption (`assumeTrue`) wasn't met | it didn't run | checked periodically so they don't pile up |

![Fig. 7 — The four Allure statuses and what they communicate](/images/sessions/java-kotlin-for-testing/jk_s8_en/fig07_allure_statuses.png)

*Fig. 7 — The four Allure statuses and what they communicate:*

- **Green (`passed`)** and **grey (`skipped`)** need no immediate action.
- **Red (`failed`)** is the signal for a possible bug: the application answered, but wrongly.
- **Yellow (`broken`)** says the test never reached the check. A report full of yellow shows an environment or framework problem, not necessarily an application one.
- **Challenge 3** in this session turns exactly these statuses into a pipeline decision.

To see that the rule is simple, here it is implemented by hand: a `step` function that runs a block of code, records the status of each step and classifies exceptions the same way Allure does.

```java
import java.util.*;

class Main {
    enum Status { PASSED, FAILED, BROKEN }
    record StepResult(String name, Status status, int depth, String message) {}

    static final List<StepResult> RESULTS = new ArrayList<>();
    static int depth = 0;

    /** Like Allure.step(name, lambda): runs the step and records its status. */
    static void step(String name, Runnable body) {
        int myDepth = depth++;
        int index = RESULTS.size();
        RESULTS.add(null);                      // reserve the slot, so steps appear in order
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
        runTest("Valid login", () -> {
            step("Open the login page", () -> {});
            step("Log in as Admin", () -> {
                step("Fill in the username", () -> {});
                step("Fill in the password: ***", () -> {});
            });
            step("Check the breadcrumb", () -> verify(title.equals("Dashboard"), "wrong breadcrumb"));
        });
        runTest("Wrong title", () -> {
            step("Open the Dashboard", () -> {});
            step("Check the title", () -> verify(title.equals("PIM"), "expected PIM, found " + title));
        });
        runTest("Server down", () -> {
            step("Create the employee through the API", () -> { throw new IllegalStateException("HTTP 503 Service Unavailable"); });
            step("Check in the UI", () -> {});
        });
    }
}
```
*Actual output (Java 21):*

```text
Valid login -> PASSED
  [PASSED] Open the login page
  [PASSED] Log in as Admin
    [PASSED] Fill in the username
    [PASSED] Fill in the password: ***
  [PASSED] Check the breadcrumb
Wrong title -> FAILED
  [PASSED] Open the Dashboard
  [FAILED] Check the title (expected PIM, found Dashboard)
Server down -> BROKEN
  [BROKEN] Create the employee through the API (IllegalStateException: HTTP 503 Service Unavailable)
```

```kotlin
enum class Status { PASSED, FAILED, BROKEN }
data class StepResult(val name: String, val status: Status, val depth: Int, val message: String = "")

val results = mutableListOf<StepResult?>()
var depth = 0

/** Like Allure.step(name) { ... }: runs the step and records its status. */
fun step(name: String, body: () -> Unit) {
    val myDepth = depth++
    val index = results.size
    results += null                              // reserve the slot, so steps appear in order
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
    runTest("Valid login") {
        step("Open the login page") {}
        step("Log in as Admin") {
            step("Fill in the username") {}
            step("Fill in the password: ***") {}
        }
        step("Check the breadcrumb") { verify(title == "Dashboard", "wrong breadcrumb") }
    }
    runTest("Wrong title") {
        step("Open the Dashboard") {}
        step("Check the title") { verify(title == "PIM", "expected PIM, found $title") }
    }
    runTest("Server down") {
        step("Create the employee through the API") { throw IllegalStateException("HTTP 503 Service Unavailable") }
        step("Check in the UI") {}
    }
}
```
*Actual output (Kotlin 2.0.21):*

```text
Valid login -> PASSED
  [PASSED] Open the login page
  [PASSED] Log in as Admin
    [PASSED] Fill in the username
    [PASSED] Fill in the password: ***
  [PASSED] Check the breadcrumb
Wrong title -> FAILED
  [PASSED] Open the Dashboard
  [FAILED] Check the title (expected PIM, found Dashboard)
Server down -> BROKEN
  [BROKEN] Create the employee through the API (IllegalStateException: HTTP 503 Service Unavailable)
```

The third test is the most instructive: the step "Check in the UI" doesn't appear at all, because the test stopped at the first step, and the final status is `BROKEN`, not `FAILED`. A real Allure report looks the same: a "broken" test tells you that you learned nothing about the feature.

#### ⚔️ Compare Java vs. Kotlin

| Aspect | ☕ Java 21 | 🟣 Kotlin 2.0 | Note |
|---|---|---|---|
| Step with a return value | `Allure.step("...", () -> page)` | `Allure.step("...", Allure.ThrowableRunnable { page })` | In Kotlin you name the interface, so the variant with `StepContext` isn't ambiguous. |
| Lambda as last argument | inside the parentheses: `step("x", () -> {...})` | outside the parentheses: `step("x") { ... }` (in our own functions) | The Kotlin code reads like a DSL. |
| `try` as an expression | doesn't exist; variable + assignments | `val status = try { ...; PASSED } catch ...` | Fewer mutable variables. |
| Allure annotations | identical | identical (`@Severity(SeverityLevel.CRITICAL)`) | The same Java classes, no special adapter. |
| Exception class name | `e.getClass().getSimpleName()` | `e::class.simpleName` | Equivalent. |

### 4.6 Attachments, history and categories

Three Allure features that make the difference in practice:

- **Attachments**: screenshots, the HTTP response body, the browser log. A good rule: attach the screenshot automatically **only on failure** (a JUnit `TestWatcher` extension with `testFailed(...)`), so the report doesn't grow to hundreds of megabytes.
- **History (*trend*)**: Allure can compare the current run with previous ones if you keep the history between runs. The `allure-maven` 3.x plugin does this automatically for `allure:report`, in its cache directory.
- **Categories**: you can define rules such as "any message containing `TimeoutException` goes into the «Environment problems» category", so triage starts right from the cause.

![Photo 3 — The mission control room of Apollo 9](/images/sessions/java-kotlin-for-testing/photos/jk_s8_mission_control.jpg)

*Photo 3 — The mission control room of Apollo 9 (1969). An Allure report is the suite's control room: each console shows part of the system, and the team makes decisions from what it sees on the screens. Source: NASA, Wikimedia Commons, public domain*

#### 🕵️ The Tester's Eye: the report is for triage, not for decoration

A beautiful Allure report with 400 tests, 37 of them "broken" for three weeks, is worse than a plain report with 40 green tests. The team gets used to the yellow colour and no longer sees the new red failure. Set a rule: **no test stays "broken" for more than a day**. Either you fix it or you move it to quarantine (Chapter 6), with a ticket. And on every failure, the first thing you read in the report is the step that failed and its attachment, not the stack trace.

#### 🧪 Reflection exercise

Look at the last test report you read (Allure, Surefire, Postman or even an e-mail). What information were you missing to decide in five minutes whether it was an application bug or a test problem? Which Allure annotation, step or attachment would have answered the question?

---


---

### ⚡ Mini-Lab Ch. 4: Allure Status failed vs. broken (classifyAllureStatus)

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

## **Chapter 5: GitHub Actions – the pipeline that runs the framework 🚀**

**🧠 Perspective**

A framework that runs only on its author's laptop protects nobody. Continuous integration (CI) means the suite runs automatically on every proposed change, on a clean machine, with the same configuration every time. In the Python course (Session 10) and in TypeScript you have already seen GitHub Actions; here we write the workflow for a Maven multi-module project with Java and Kotlin, with the UI tests separated from the fast ones and with the Allure report kept as an artifact.

### 5.1 The anatomy of a workflow

A workflow is a YAML file in `.github/workflows/`. It has three main parts:

- **`on:`** – the triggers: `push`, `pull_request`, `schedule` (cron), `workflow_dispatch` (manual start from the GitHub interface);
- **`jobs:`** – the units of work, each on a fresh virtual machine (*runner*), in parallel unless they depend on each other (`needs:`);
- **`steps:`** – the steps of each job: either a ready-made action (`uses:`) or a command (`run:`).

![Fig. 8 — The pipeline of the final project](/images/sessions/java-kotlin-for-testing/jk_s8_en/fig08_pipeline_flow.png)

*Fig. 8 — The pipeline of the final project:*

- **The triggers**: every `push` to `main`, every pull request, a nightly run on working days and the manual start.
- **The `fast` job**: the unit, API and challenge tests, in both modules. It takes a few minutes and blocks a wrong pull request immediately.
- **The `ui` job**: starts only if `fast` passed (`needs: fast`) and runs in parallel on two browsers (a matrix).
- **The artifacts**: the Allure and Surefire reports are uploaded **even when the tests fail** (`if: always()`), because that is when you need them most.

### 5.2 The complete workflow

The file below is the one in the ZIP archive of the final project. It was verified statically against the official GitHub documentation and the README files of the actions, for the major versions current on 5 December 2026: `actions/checkout@v7`, `actions/setup-java@v6`, `actions/upload-artifact@v7`.

```yaml
name: tests

on:
  push:
    branches: [main]
  pull_request:
  schedule:
    - cron: '0 3 * * 1-5'        # nightly, Monday to Friday, 03:00 UTC
  workflow_dispatch:

permissions:
  contents: read                  # the smallest set of rights it needs

concurrency:
  group: tests-${{ github.ref }}
  cancel-in-progress: true        # a new push cancels the old run of the same branch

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
      - name: Fast tests (no browser)
        run: mvn -B verify
      - name: Allure report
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
      - name: UI tests on ${{ matrix.browser }}
        run: mvn -B verify -pl java-tests -Dui.excluded= -Dgroups=ui -Dbrowser=${{ matrix.browser }} -Dheadless=true
      - name: Allure report
        if: always()
        run: mvn -B -pl java-tests allure:report
      - uses: actions/upload-artifact@v7
        if: always()
        with:
          name: allure-ui-${{ matrix.browser }}
          path: java-tests/target/site/allure-maven
          retention-days: 14
```

Step by step, the important decisions:

- **`actions/setup-java@v6` with `cache: maven`** installs Temurin 21, sets `JAVA_HOME` and keeps the local Maven directory (`~/.m2/repository`) between runs. The cache key is computed from the `pom.xml` files, so it invalidates itself when you change a dependency.
- **`mvn -B`** (*batch mode*) stops interactive questions and colours in the log. On CI it is mandatory.
- **`-Dui.excluded= -Dgroups=ui`** are the properties from Session 7: by default the `@Tag("ui")` tests are excluded, and the UI job includes them explicitly.
- **`fail-fast: false`** lets the Firefox job finish even if Chrome failed. Otherwise you lose exactly the information "does it fail on all browsers or only on one?".
- **`permissions: contents: read`** limits the automatic `GITHUB_TOKEN` to reading. A compromised step can't write to the repository.
- **`concurrency`** cancels the old run when you push a new commit to the same branch: you save minutes and get only the result that matters.
- **The secrets** (`QA_USER`, `QA_PASSWORD`) come from *Settings → Secrets and variables → Actions*. GitHub masks them in logs, but only if they appear exactly as they were saved (see the Bonus Chapter).

> 💡 Did you know? Most tutorials on the internet, including those from 2024–2025, use `actions/setup-java@v4` and `actions/checkout@v4`. On 5 December 2026, the official `setup-java` README marks versions v1–v4 as **deprecated** and recommends v6 (latest release: v6.3.0); `checkout` has reached v7, and `upload-artifact` v7. Old workflows still run, but moving to a new major version is a maintenance change you plan, like any dependency update.

![Photo 4 — The Trans-Alaska pipeline](/images/sessions/java-kotlin-for-testing/photos/jk_s8_pipeline.jpg)

*Photo 4 — The Trans-Alaska pipeline: a continuous flow, with control stations along the way. A CI pipeline is the same: the code flows from commit to delivery, and each job is a station that can stop the flow. Source: Luca Galuzzi (Lucag), Wikimedia Commons, licence CC BY-SA 2.5*

### 5.3 The matrix: the same tests, several configurations

`strategy.matrix` automatically creates one job for each combination of values. With `browser: [chrome, firefox]` you get two jobs; with one more dimension, `suite: [smoke, regression]`, you get four. You can exclude the combinations that make no sense (`exclude:`) or add a special one (`include:`). The logic is a Cartesian product with filters, easy to write and to check locally:

```java
import java.util.*;

class Main {
    record Job(String browser, String suite) {
        String name() { return "ui (" + browser + ", " + suite + ")"; }
        String command() {
            return "mvn -B verify -pl java-tests -Dgroups=" + suite + " -Dbrowser=" + browser + " -Dheadless=true";
        }
    }

    /** Like strategy.matrix in GitHub Actions: the Cartesian product, minus the excluded combinations. */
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
        System.out.println(jobs.size() + " jobs running in parallel:");
        jobs.forEach(j -> System.out.println("  " + j.name() + "\n    " + j.command()));
        int minutes = 4;   // the average duration of one job
        System.out.println("Duration with a matrix: ~" + minutes + " min; one after another: ~" + jobs.size() * minutes + " min");
    }
}
```
*Actual output (Java 21):*

```text
5 jobs running in parallel:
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
Duration with a matrix: ~4 min; one after another: ~20 min
```

```kotlin
data class Job(val browser: String, val suite: String) {
    val name get() = "ui ($browser, $suite)"
    val command get() = "mvn -B verify -pl java-tests -Dgroups=$suite -Dbrowser=$browser -Dheadless=true"
}

/** Like strategy.matrix in GitHub Actions: the Cartesian product, minus the excluded combinations. */
fun expand(browsers: List<String>, suites: List<String>, exclude: Set<String>): List<Job> =
    browsers.flatMap { b -> suites.map { s -> Job(b, s) } }
        .filterNot { "${it.browser}/${it.suite}" in exclude }

fun main() {
    val jobs = expand(listOf("chrome", "firefox", "webkit"), listOf("smoke", "regression"), setOf("webkit/regression"))
    println("${jobs.size} jobs running in parallel:")
    jobs.forEach { println("  ${it.name}\n    ${it.command}") }
    val minutes = 4   // the average duration of one job
    println("Duration with a matrix: ~$minutes min; one after another: ~${jobs.size * minutes} min")
}
```
*Actual output (Kotlin 2.0.21):*

```text
5 jobs running in parallel:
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
Duration with a matrix: ~4 min; one after another: ~20 min
```

![Fig. 9 — The matrix of browsers and suites](/images/sessions/java-kotlin-for-testing/jk_s8_en/fig09_matrix.png)

*Fig. 9 — The matrix of browsers and suites:*

- **Each green cell** is a separate job, on a separate runner, started at the same time as the others.
- **The crossed-out cell** (`webkit / regression`) is an excluded combination: the full regression on WebKit doesn't bring enough value for its cost.
- **The total duration** is that of the slowest job, not their sum. The price: more runner minutes consumed.

#### ⚔️ Compare Java vs. Kotlin

| Aspect | ☕ Java 21 | 🟣 Kotlin 2.0 | Note |
|---|---|---|---|
| Cartesian product | two nested `for` loops | `flatMap { b -> suites.map { s -> ... } }` | Kotlin directly expresses "for each … combine with each …". |
| Filtering | `if (!exclude.contains(...))` inside the loop | `.filterNot { ... in exclude }` | The filter is separate from the generation, so easier to test. |
| Computed properties | methods `name()`, `command()` | `val name get() = ...` | As in Session 7: information reads as properties. |
| Text with values | concatenation with `+` | templates `"$suite"` | Long commands read more easily in Kotlin. |

#### 🕵️ The Tester's Eye: the green pipeline that ran no tests

A pipeline can be green without having run a single test: a `-Dgroups=smok` filter (a missing letter), a `@Tag("UI")` written in capitals when the filter looks for `ui`, or a change that accidentally excludes a whole module. Surefire reports "Tests run: 0" and the build passes. Two simple protections: set `<failIfNoTests>true</failIfNoTests>` in Surefire for the jobs that must run tests, and check in the quality gate (Chapter 6, challenge 3) that the list of results is not empty: `NO_TESTS` is not a success.

#### 🧪 Reflection exercise

If your team had a budget of 500 runner minutes per month, how would you split the pipeline? What do you run on every push, what on every pull request and what only at night? How does the browser matrix change?

---


---

### ⚡ Mini-Lab Ch. 5: GitHub Actions Matrix Check (isMatrixJobValid)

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

## **Chapter 6: A robust pipeline – flaky tests, reruns and the quality gate 🚦**

**🧠 Perspective**

In Session 7 we saw that most unstable UI tests wait for the wrong thing. On CI the problem grows: slower machines, a shared network, parallel runs, a public demo anyone can modify. A robust pipeline doesn't hide instability (it doesn't retry blindly until it turns green), it **measures** it, **isolates** it and **reports** it. In QA Manual (Session 8) you learned the entry and exit criteria of a test stage; the *quality gate* is their automated version.

### 6.1 What an unstable (*flaky*) test is

A test is *flaky* if, on the same code and the same environment, it sometimes passes and sometimes fails. The typical causes, in order of frequency in real projects:

- **wrong synchronisation**: `sleep`, waiting for the element instead of waiting for the state (Session 7, 6.4);
- **shared data**: two tests modify the same employee, a third relies on what the first left behind (Chapter 3);
- **order and parallelism**: the test passes alone and fails in the suite;
- **external dependencies**: an e-mail service, a public demo, an exceeded API quota;
- **time and time zones**: tests that fail after 22:00 UTC or on the last day of the month.

The first step is to find them. You need history: the results of the last N runs for each test (Allure keeps it, as does any CI system). From the history, a few simple rules tell an unstable test apart from one that has really found a bug:

```java
import java.util.*;

class Main {
    /** The history of the last runs, from oldest to newest: P = passed, F = failed. */
    static String classify(String history) {
        if (history.isEmpty()) return "NO_DATA";
        long fails = history.chars().filter(c -> c == 'F').count();
        int flips = 0;                                   // how many times the result changes
        for (int i = 1; i < history.length(); i++)
            if (history.charAt(i) != history.charAt(i - 1)) flips++;
        if (fails == 0) return "STABLE";
        if (fails == history.length()) return "ALWAYS_FAILS";   // a real bug or a broken test, not flaky
        if (flips >= 3) return "FLAKY";
        return history.endsWith("P") ? "RECOVERED" : "REGRESSION";
    }

    static String action(String verdict) {
        return switch (verdict) {
            case "FLAKY" -> "quarantine + ticket, does not block the pipeline";
            case "REGRESSION" -> "probable bug: investigate the last commit";
            case "ALWAYS_FAILS" -> "fix the test or the app today";
            default -> "nothing";
        };
    }

    public static void main(String[] args) {
        Map<String, String> runs = new LinkedHashMap<>();
        runs.put("adminCanLogIn", "PPPPPPPPPP");
        runs.put("searchEmployeeById", "PPFPPFPPPF");
        runs.put("approveLeaveRequest", "PPPPPPPFFF");
        runs.put("exportReportPdf", "FFFFFFFFFF");
        runs.put("uploadProfilePhoto", "PPPPFFPPPP");
        System.out.printf("%-22s %-11s %5s  %-13s %s%n", "Test", "History", "Fail", "Verdict", "Action");
        runs.forEach((test, h) -> {
            long fails = h.chars().filter(c -> c == 'F').count();
            String v = classify(h);
            System.out.printf("%-22s %-11s %4d%%  %-13s %s%n", test, h, fails * 100 / h.length(), v, action(v));
        });
    }
}
```
*Actual output (Java 21):*

```text
Test                   History      Fail  Verdict       Action
adminCanLogIn          PPPPPPPPPP     0%  STABLE        nothing
searchEmployeeById     PPFPPFPPPF    30%  FLAKY         quarantine + ticket, does not block the pipeline
approveLeaveRequest    PPPPPPPFFF    30%  REGRESSION    probable bug: investigate the last commit
exportReportPdf        FFFFFFFFFF   100%  ALWAYS_FAILS  fix the test or the app today
uploadProfilePhoto     PPPPFFPPPP    20%  RECOVERED     nothing
```

```kotlin
/** The history of the last runs, from oldest to newest: P = passed, F = failed. */
fun classify(history: String): String {
    if (history.isEmpty()) return "NO_DATA"
    val fails = history.count { it == 'F' }
    val flips = history.zipWithNext().count { (a, b) -> a != b }     // how many times the result changes
    return when {
        fails == 0 -> "STABLE"
        fails == history.length -> "ALWAYS_FAILS"                    // a real bug or a broken test, not flaky
        flips >= 3 -> "FLAKY"
        history.endsWith("P") -> "RECOVERED"
        else -> "REGRESSION"
    }
}

fun action(verdict: String) = when (verdict) {
    "FLAKY" -> "quarantine + ticket, does not block the pipeline"
    "REGRESSION" -> "probable bug: investigate the last commit"
    "ALWAYS_FAILS" -> "fix the test or the app today"
    else -> "nothing"
}

fun main() {
    val runs = linkedMapOf(
        "adminCanLogIn" to "PPPPPPPPPP",
        "searchEmployeeById" to "PPFPPFPPPF",
        "approveLeaveRequest" to "PPPPPPPFFF",
        "exportReportPdf" to "FFFFFFFFFF",
        "uploadProfilePhoto" to "PPPPFFPPPP",
    )
    println("%-22s %-11s %5s  %-13s %s".format("Test", "History", "Fail", "Verdict", "Action"))
    for ((test, h) in runs) {
        val v = classify(h)
        println("%-22s %-11s %4d%%  %-13s %s".format(test, h, h.count { it == 'F' } * 100 / h.length, v, action(v)))
    }
}
```
*Actual output (Kotlin 2.0.21):*

```text
Test                   History      Fail  Verdict       Action
adminCanLogIn          PPPPPPPPPP     0%  STABLE        nothing
searchEmployeeById     PPFPPFPPPF    30%  FLAKY         quarantine + ticket, does not block the pipeline
approveLeaveRequest    PPPPPPPFFF    30%  REGRESSION    probable bug: investigate the last commit
exportReportPdf        FFFFFFFFFF   100%  ALWAYS_FAILS  fix the test or the app today
uploadProfilePhoto     PPPPFFPPPP    20%  RECOVERED     nothing
```

![Fig. 10 — The history of five tests over the last ten runs](/images/sessions/java-kotlin-for-testing/jk_s8_en/fig10_flaky_history.png)

*Fig. 10 — The history of five tests over the last ten runs:*

- **`searchEmployeeById`** alternates without a pattern: it is the classic unstable test. Rerunning it would hide the problem, not solve it.
- **`approveLeaveRequest`** passed seven runs and fails in the last three: it is not unstable, it is a **regression**. Here you look at what changed in the application code.
- **`exportReportPdf`** always fails: either the application has a known bug or the test is broken. Either way, it is not "flaky".
- **The same failure rate** (30% for `searchEmployeeById` and for `approveLeaveRequest`) can mean completely different things. That is why the order matters, not just the percentage.

#### ⚔️ Compare Java vs. Kotlin

| Aspect | ☕ Java 21 | 🟣 Kotlin 2.0 | Note |
|---|---|---|---|
| Counting characters | `history.chars().filter(c -> c == 'F').count()` | `history.count { it == 'F' }` | Kotlin works directly on `Char`, Java on a stream of `int`. |
| Consecutive pairs | a loop with index `i - 1` | `zipWithNext()` + destructuring `(a, b)` | No risk of an off-by-one index. |
| Rule-based decision | `if`s with `return` | `when { ... }` without an argument | `when` shows all the rules in a single block, in priority order. |
| Table formatting | `System.out.printf(...)` | `"...".format(...)` | The same `%-22s` format, the same results. |

### 6.2 Reruns, quarantine and timeouts

Three tools, each with its place. The fragments were verified statically against the Maven Surefire 3.5 and JUnit 5.14 documentation.

```xml
<!-- Surefire: reruns failed tests at most twice. A test that passes on the second attempt is marked "flake" in the XML report. -->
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
@Tag("quarantine")          // excluded from the main pipeline until ticket QA-342 is resolved
@Test
@Timeout(value = 30, unit = TimeUnit.SECONDS)
void searchEmployeeById() { /* ... */ }
```

| Tool | What it solves | The risk | Our rule |
|---|---|---|---|
| Automatic rerun (`rerunFailingTestsCount`) | occasional infrastructure noise | hides unstable tests, the pipeline gets slower | at most 2 reruns, only on the UI job, and every "flake" is reported |
| Quarantine (`@Tag("quarantine")`) | a test known to be unstable no longer blocks the team | the test forgotten in quarantine forever | every quarantined test has a ticket and a two-week deadline |
| Timeout (`@Timeout`, `timeout-minutes`) | tests that hang and consume the whole job | a timeout that is too short produces false failures | a timeout per test + a timeout per job in the workflow |
| Parallel runs | the suite's duration | tests that share data | unique data per test (Chapter 3), no mutable `static` |

### 6.3 Quality gate: when the code is allowed to move on

A *quality gate* turns the results into a single decision: the pipeline continues (merge, delivery) or it stops. The rules must be written down, simple and the same for the whole team. In the final project we use the rules from challenge 3: no empty run, no `failed`, and `broken` tests mark the run as unstable and need attention, but they don't hide a `failed`.

![Fig. 11 — The quality gate decision tree](/images/sessions/java-kotlin-for-testing/jk_s8_en/fig11_quality_gate.png)

*Fig. 11 — The quality gate decision tree:*

- **Empty list → `NO_TESTS`**: no tests run means no tests passed. The pipeline stops.
- **At least one `failed` → `FAILED`**: a possible bug in the application. The merge is blocked.
- **At least one `broken` → `UNSTABLE`**: the test couldn't check. The team decides, but doesn't ignore it.
- **Otherwise → `SUCCESS`**: `skipped` tests don't block, but they are counted.

![Photo 5 — A green traffic light](/images/sessions/java-kotlin-for-testing/photos/jk_s8_traffic_light.jpg)

*Photo 5 — A green traffic light. The quality gate is the pipeline's traffic light: green means you may go, not that the road is perfect. Source: Gary, Geograph Britain and Ireland, via Wikimedia Commons, licence CC BY-SA 2.0*

#### 💡 QualiAdept Analogy: "The traffic light, not the police officer"

A traffic light doesn't argue with each driver. It has three colours, rules everyone knows and the same decision for everybody. A good quality gate works the same way: you don't negotiate with it on every pull request ("it's just one test, merge it anyway"). If the rule is wrong, you change the rule, explicitly, for the whole team. Once the gate becomes optional, nobody stops at red any more.

#### 🕵️ The Tester's Eye: the rerun that hid a concurrency bug

A frequent case in large projects: the test that saves a form fails once in 20 runs, so the team enables three automatic reruns and the pipeline turns green again. A few months later, duplicate records appear in production for users who click "Save" twice. The unstable test was signalling exactly this concurrency bug, but the rerun had made it invisible. The conclusion: **a rerun that succeeds is information**, not a success. Report every "flake" and analyse them weekly.

#### 🧪 Reflection exercise

Think of the last "unstable" test you came across. Which of the five categories in 6.1 did it fall into? What evidence would have shown the cause faster: a screenshot, the network log, the time of the run or the history of the last ten runs?

---


---

### ⚡ Mini-Lab Ch. 6: Pass Rate Percentage (passRatePercent)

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

## **Chapter 7: CI anti-patterns, the Decision Matrix and AI Guardrails 🧭**

**🧠 Perspective**

A pipeline has access to your code, to the team's secrets and, often, to the test and production environments. So it is also a target: the incidents in the Bonus Chapter show that attackers increasingly prefer build systems to applications. In Session 7 we did a code review of Page Objects; here we do the same for workflows, including the ones generated by an AI assistant.

### 7.1 Anti-patterns in test pipelines

| Anti-pattern | What it looks like | Why it hurts | Remedy |
|---|---|---|---|
| Secrets printed "for debugging" | `run: echo $QA_PASSWORD` or a test that logs the token | GitHub masking doesn't catch transformed variants (Base64, URL-encoded) | no `echo` of secrets; mask in code (Chapter 2) |
| `pull_request_target` + checkout of the PR code | code from a fork runs with the repository's secrets | anyone can open a PR that sends the secrets out | `pull_request` for tests; `pull_request_target` only without PR code |
| Unpinned third-party actions | `uses: someone/action@main` | the author (or an attacker) can change what runs tomorrow | an exact version or a full SHA for third-party actions |
| One giant job | all tests, in sequence, 45 minutes | slow feedback; a UI failure hides the API results | separate jobs, `needs:`, a matrix |
| `continue-on-error: true` everywhere | the pipeline is always green | nobody notices the failures any more | only on informative steps, never on tests |
| No `timeout-minutes` | a stuck test holds the runner for 6 hours (the default limit) | minutes wasted, queue blocked | a timeout per job and per test |
| Artifacts only on success | `upload-artifact` without `if: always()` | the report is missing exactly when the test fails | `if: always()` on the report steps |
| Tests that touch production | `QA_BASE_URL` defaulting to production | real data changed, false alerts | the default is the test environment; production only explicitly, read-only |

![Fig. 12 — CI anti-patterns and their remedies](/images/sessions/java-kotlin-for-testing/jk_s8_en/fig12_ci_antipatterns.png)

*Fig. 12 — Eight frequent anti-patterns in test pipelines:*

- **Red**: what you often find in the workflows of real projects.
- **Green**: the remedy, already applied in `tests.yml` of the final project.
- **The most dangerous** are those related to secrets and to `pull_request_target`: they don't make the tests slower, they make the repository vulnerable.

### 7.2 The QualiAdept Decision Matrix for the final project

| Decision | Choose option A when… | Choose option B when… |
|---|---|---|
| **GitHub Actions** (A) vs. **Jenkins / GitLab CI** (B) | the code is on GitHub, the team is small or medium, you want configuration in the repository | you already have a Jenkins server, internal network requirements, very complex pipelines or the code on GitLab |
| **Allure** (A) vs. **the Surefire / JUnit XML report** (B) | you have non-technical readers, you need steps, screenshots, history and categories | you only want the minimal CI integration (showing failed tests in the pull request) |
| **Hosted runner** (A) vs. **own grid or cloud browser provider** (B) | Chrome and Firefox on Linux are enough | you need real Safari, many browser versions or real mobile devices |
| **Rerun** (A) vs. **quarantine** (B) | the instability comes from infrastructure, rarely and randomly | a specific test is repeatedly unstable (Fig. 10) |

> 💡 Did you know? You don't have to choose once and forever. Thanks to the structure from Chapter 1, moving from GitHub Actions to GitLab CI means rewriting a single YAML file: the `mvn -B verify -Dgroups=...` commands stay the same, because all the logic is in Maven and in code, not in the pipeline.

### 7.3 The Tester's Eye & AI Guardrails: AI-generated workflows

Ask an AI assistant for "a GitHub Actions workflow for Maven tests with Allure" and you will almost certainly get a YAML that looks right. Here is what I typically found in such answers when checking in December 2026:

| What the AI often produces | Why it is a problem | Your check |
|---|---|---|
| `actions/setup-java@v4`, `actions/checkout@v4` or even `@v3` | outdated major versions; v1–v4 of `setup-java` are marked deprecated | open the README of every action used and compare the major version |
| `io.qameta.allure:allure-junit5` | the old name; no longer published since Allure Java 3.0 | look the artifact up on Maven Central before adding it |
| The AspectJ agent is missing from Surefire | `@Step` and `@Attachment` don't appear in the report, with no error at all | run a test with `@Step` locally and check the report |
| Invented parameters (`java-package: maven`, `allure-version:` on `setup-java`) | the action ignores them or fails | compare every `with:` with the official list of *inputs* |
| `pull_request_target` "so that secrets work in PRs" | exposes the secrets to code from forks | `pull_request`; secrets only on `push` to protected branches |
| `echo "Password: ${{ secrets.QA_PASSWORD }}"` "for debugging" | the secret ends up in the log, sometimes unmasked | no secret in `echo`; check the log of the first run |

The practice we recommend in QualiAdept teams:

1. **The AI proposes, the documentation decides**: for every `uses:`, open the action's README and check the version and the *inputs*.
2. **Run the workflow first on a working branch** and read the full log of the first run: deprecation warnings, skipped steps, secrets.
3. **Pass the YAML through a validator** (for example `actionlint`) and check the triggers automatically, exactly what challenge 4 does for `pull_request`.

#### 💡 QualiAdept Analogy: "The old city map"

An AI assistant writing you a workflow is like a friend who draws you, from memory, the way through the city they lived in two years ago. The main streets are probably right. But some have closed, others have become one-way, and one junction now has a new traffic light. You use the sketch, but you check today's map (the current documentation) before setting off with the whole team in the car.

#### 🧪 Reflection exercise

Ask an AI assistant for a GitHub Actions workflow for your final project. Check every `uses:` against the action's README and every dependency on Maven Central. How many versions were outdated? Did it propose a trigger or a command that exposes secrets? Keep the list: it is an excellent example for your final project presentation.


---

### ⚡ Mini-Lab Ch. 7: CI YAML Hardcoded Secret Audit (hasHardcodedSecret)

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

## **Chapter 8: Interactive challenges – Java and Kotlin 💻**

**🧠 Perspective**

The last four challenges of the course work on the pieces "behind" the pipeline: the Maven command a job builds, mapping Jira priorities to Allure severity, the verdict of a quality gate and reading a GitHub Actions workflow. They are exactly the interactive challenges on the LMS (same IDs, same starter code, same tests). Each one is a small function, but a mistake in any of them makes the pipeline run the wrong tests, report wrongly or let a failed build through.

All of them are solved twice, ☕ in Java 21 and 🟣 in Kotlin 2.0. The programs are complete and can be run as they are in IntelliJ IDEA, in the LMS compiler or in any online Java/Kotlin compiler. The starter code runs, but at least one test fails.

> 💡 Did you know? Challenge 4 works with the lines of the YAML file as plain text, without a YAML library. It is a deliberate choice: in CI you often need a quick check (for example, "do all workflows run on `pull_request`?") in a small script, with no dependencies. For complete validation you use a real YAML parser or `actionlint`.

### Challenge 1: The Maven Command for the Pipeline

**Scenario:** The same hybrid framework runs in three GitHub Actions jobs: smoke on every pull request, regression at night and a manual job on Firefox. Every job builds its command from the same three parameters, so there are no hidden differences.

**Difficulty:** easy · **Concepts:** parametrising the run from the command line · -D system properties · building commands for CI  
**Course material:** Session 8 – Running the tests in GitHub Actions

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

### Challenge 2: The Jira Priority Becomes an Allure Severity

**Scenario:** The test cases in Zephyr have priorities P1–P4, and the Allure report groups them by @Severity. You want a failed P1 test to show up straight away at the top, under “blocker”, not lost among the “normal” ones.

**Difficulty:** easy · **Concepts:** severity in Allure (@Severity) · mapping Jira priorities · switch on String (Java) / if-else (Kotlin)  
**Course material:** Session 8 – Visual reports with Allure Report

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

### Challenge 3: The Quality Gate's Verdict

**Scenario:** In Allure, “failed” means a failed assertion (probably a bug), while “broken” means an unexpected exception (usually the environment or the test data). The team wants the pipeline to block the release on FAILED, but only warn on UNSTABLE.

**Difficulty:** medium · **Concepts:** Allure statuses: passed, failed, broken, skipped · a quality gate in the pipeline · rule precedence  
**Course material:** Session 8 – Best practices for robust pipelines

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

### Challenge 4: Is the Workflow Triggered on Pull Requests?

**Scenario:** A colleague moved the tests into the new workflow but forgot the pull_request trigger, so nobody saw failing tests before merging any more. You add a CI check that reads the YAML file and flags the missing trigger.

**Difficulty:** medium · **Concepts:** the structure of a GitHub Actions workflow · triggers (on: push / pull_request / schedule) · processing lines of text  
**Course material:** Session 8 – Running the tests in GitHub Actions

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

## **Chapter 9: Recap, the final project and the end of the course 🏁**

**🧠 Perspective**

Session 8 turned the test code from the last seven sessions into a product: a hybrid, configurable framework, with an Allure report and a GitHub Actions pipeline. But more important than the tools is the way of thinking: test data is created and deleted, configuration comes from outside, reports are written for people and the pipeline decides on clear rules. You met the same principles in the Python and TypeScript courses; now you master them on the JVM too, in two languages.

### 9.1 What we learned in this session

| Topic | The main idea | Where you practised it |
|---|---|---|
| Hybrid framework | many API tests, few UI tests, the same configuration and the same report | Chapter 1, Fig. 1–3 |
| Configuration | `-D` > environment variable > default; secrets have no default | Chapter 2, `TestConfig` |
| Hybrid tests | Arrange through the API, check through the UI, guaranteed clean-up | Chapter 3, `withEmployee`, `TempEmployeeExtension` |
| Allure | `allure-jupiter`, AspectJ, `@Epic` / `@Feature` / `@Severity`, steps, attachments | Chapter 4, challenge 2 |
| `failed` vs. `broken` | a failed assertion vs. any other exception | 4.5, challenge 3 |
| GitHub Actions | triggers, jobs, matrix, cache, artifacts, secrets, current action versions | Chapter 5, challenges 1 and 4 |
| Robustness | flaky vs. regression, limited reruns, quarantine, timeouts, parallelism | Chapter 6 |
| CI security | secrets, forks, unpinned actions, AI Guardrails | Chapter 7, the Bonus Chapter |

### 9.2 The whole course in one table: Java or Kotlin for tests?

| Session | Topic | ☕ Java is the natural choice when… | 🟣 Kotlin is the natural choice when… |
|---|---|---|---|
| 1–2 | JVM, syntax, types, null | the team comes from Java and reads Java code every day | you want null safety checked by the compiler |
| 3 | collections and functions | you already use Streams everywhere | you want `map` / `filter` / `groupBy` directly on collections |
| 4 | OOP, interfaces, data classes | you have existing hierarchies of test classes | you model many data objects (`data class`) |
| 5 | JUnit 5, Kotest, assertions | the team's standard is JUnit + AssertJ | you want specification styles and `shouldBe` |
| 6 | API, RestAssured, serialisation | you use RestAssured with `given/when/then` | you want RestAssured's Kotlin DSL and `kotlinx.serialization` |
| 7 | Page Object Model | the UI project is already in Java | you want concise pages, `by lazy` and DSLs |
| 8 | Allure, CI/CD | the development team works in Java | the development team works in Kotlin (Android, Spring Kotlin) |

The conclusion of the course is the one from Session 1: **you don't have to choose forever**. Java and Kotlin run on the same JVM, use the same libraries and can live in the same Maven project. You pick the language that makes the tests easier to read for your team, and the final project has both modules precisely so that you can compare on real code.

### 9.3 The final project (Capstone)

Build and publish on GitHub your own hybrid framework for OrangeHRM (or for the hapifyMe application from Session 6), starting from the ZIP archive of this session:

1. **Structure**: a Maven multi-module project (`java-tests`, `kotlin-tests` or just one of them), the `core`, `api`, `pages` packages, a `README.md` with run instructions.
2. **Configuration**: `TestConfig` with the order `-D` > environment variable > default; no secrets in code.
3. **Tests**: at least 10 API tests, 5 UI tests with Page Objects and 2 hybrid tests with guaranteed clean-up.
4. **Allure**: `@Epic`, `@Feature`, `@Story`, `@Severity` on all tests, steps for the UI flows, a screenshot on failure.
5. **Pipeline**: `.github/workflows/tests.yml` with a fast job, a UI job in a matrix, Allure artifacts `if: always()`, `permissions: contents: read`, the current versions of the actions.
6. **Quality gate**: a step that computes the verdict (challenge 3) and stops the pipeline on `FAILED` or `NO_TESTS`.
7. **Presentation**: 10 minutes in front of the group: the architecture (a drawing like Fig. 1), a live run in GitHub Actions and the Allure report, plus a reasoned Java vs. Kotlin decision.

#### 💡 QualiAdept Analogy: "The driving licence"

The course was driving school: you learned each manoeuvre separately, with the instructor next to you. The final project is the exam in town: the same manoeuvres, but together, in real traffic, with nobody telling you what comes next. It doesn't have to be perfect. It has to show that you know where you are, what you are doing and why, and that when something goes wrong you know how to read the signs (the Allure report) and stop in time (the quality gate).

#### 🧪 Reflection exercise

Look back at Session 1. What did you think then about the difference between Java and Kotlin for testing, and what do you think now? If you had to start an automation project from scratch tomorrow, in your current team, which language would you choose and what would be the first three files you create?

## **Bonus Chapter: When the pipeline becomes the target – three real stories 📚**

**🧠 Perspective**

Pipelines have access to everything: the source code, the secrets, the test environments and sometimes production. That is why they have become a favourite target. The three stories below are not about tests that fail, but about build and CI systems turned against those who relied on them. For a test automation engineer the lesson is direct: your pipeline is part of the product's attack surface.

### B.1 xz Utils (2024): the backdoor found thanks to half a second

XZ Utils is a compression library present in almost every Linux distribution. For about two years, a person using the name "Jia Tan" contributed steadily to the project, won the maintainer's trust and became a co-maintainer. At the beginning of 2024, versions 5.6.0 and 5.6.1 included a cleverly hidden backdoor: part of the malicious code sat in **binary test files** in the repository, and the script that activated it appeared only in the release archives, not in the code visible on Git. On certain systems the backdoor affected the SSH server and allowed remote code execution (CVE-2024-3094, maximum severity score).

The discovery didn't come from an audit, but from an engineer's curiosity. Andres Freund, a PostgreSQL developer at Microsoft, noticed that SSH logins on a test machine took about 500 milliseconds longer and used an unusual amount of CPU. He investigated and published the discovery on 29 March 2024, before the compromised versions reached most stable distributions.

#### 🕵️ The Tester's Eye: a performance regression is information, not noise

Freund started from a signal many teams ignore: "the test works, it's just a bit slower". In a pipeline, test duration is a metric too. If the API suite suddenly takes 30% longer for no known reason, it is worth investigating just like a red test. And test files (binary data, *fixtures*) are part of the code that must be reviewed, they are not "just data".

### B.2 CircleCI (2023): every customer secret must be changed

On 4 January 2023, CircleCI, one of the largest CI services, asked all its customers to immediately change **all** the secrets stored on the platform: tokens, API keys, SSH keys, environment variables. The investigation published a few days later showed that malware on a CircleCI engineer's laptop, undetected by the antivirus, had stolen on 16 December 2022 a valid authentication session that had already passed two-factor authentication. With it, the attacker reached production systems and extracted customer data, including environment variables and keys.

For thousands of teams this meant whole days of rotating secrets across dozens of systems, many without knowing exactly where each token was still in use.

#### 🕵️ The Tester's Eye: CI secrets must be rotatable within an hour

Ask your team: "If our CI provider asks us tomorrow to change all our secrets, how long does it take?". If the answer is "we don't know what secrets we have", you have found your first ticket. Practices that help: a list of secrets and of the places where they are used, dedicated test accounts with minimal rights (never someone's personal account), short-lived credentials where the platform allows it (for example, OIDC in GitHub Actions for cloud access).

### B.3 Travis CI (2021): secrets exposed through pull requests from forks

Travis CI was, at the time, the CI service used by hundreds of thousands of open-source projects. Between 3 and 10 September 2021, a bug meant that builds started by pull requests from **forks** of public repositories had access to the secret variables of the original repository (CVE-2021-41077). Anyone opening a pull request could, in principle, print the secrets in the build log. The problem was fixed on 10 September, but the public announcement came only a few days later, in a security bulletin the community considered too short and too vague.

#### 🕵️ The Tester's Eye: code from a fork gets no secrets

Exactly the same class of problem appears today in GitHub Actions when the `pull_request_target` trigger is misused (Chapter 7). The safe rule: tests for pull requests from forks run **without secrets** (only unit tests and API tests against mocks or public environments), and the tests that need credentials run after the merge, on protected branches. GitHub applies this rule by default for `pull_request`; you only have to not work around it.

> 💡 Did you know? The facts in these three stories come from the public statements of the companies involved and from the specialist press (for example the CircleCI blog, the Travis CI security bulletin, the oss-security mailing list, Ars Technica, The Hacker News). The full technical details of the xz attack were reconstructed by the community in the weeks after the discovery.

## **Appendix: Challenge solutions 🔑**

The solutions below were run on real Java 21 and Kotlin 2.0.21. Under every `check` call you see, as a `// →` comment, the real result of the run.

### A.1 Challenge 1: The Maven Command for the Pipeline

```java
// Challenge 1 – solution (Java)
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
        String details = ok ? "" : " | expected: " + expected + ", got: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("The pull-request smoke job", buildMavenCommand("smoke", "chrome", true), "mvn -B test -Dgroups=smoke -Dbrowser=chrome -Dheadless=true");
        // → PASS The pull-request smoke job
        check("No groups: run everything", buildMavenCommand("", "firefox", false), "mvn -B test -Dbrowser=firefox -Dheadless=false");
        // → PASS No groups: run everything
        check("Nightly regression", buildMavenCommand("regression", "chrome", true), "mvn -B test -Dgroups=regression -Dbrowser=chrome -Dheadless=true");
        // → PASS Nightly regression
        check("Several groups separated by commas", buildMavenCommand("smoke,api", "edge", true), "mvn -B test -Dgroups=smoke,api -Dbrowser=edge -Dheadless=true");
        // → PASS Several groups separated by commas
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 4/4 tests passed
    }
}
```

```kotlin
// Challenge 1 – solution (Kotlin)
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
    val details = if (ok) "" else " | expected: $expected, got: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("The pull-request smoke job", buildMavenCommand("smoke", "chrome", true), "mvn -B test -Dgroups=smoke -Dbrowser=chrome -Dheadless=true")
    // → PASS The pull-request smoke job
    check("No groups: run everything", buildMavenCommand("", "firefox", false), "mvn -B test -Dbrowser=firefox -Dheadless=false")
    // → PASS No groups: run everything
    check("Nightly regression", buildMavenCommand("regression", "chrome", true), "mvn -B test -Dgroups=regression -Dbrowser=chrome -Dheadless=true")
    // → PASS Nightly regression
    check("Several groups separated by commas", buildMavenCommand("smoke,api", "edge", true), "mvn -B test -Dgroups=smoke,api -Dbrowser=edge -Dheadless=true")
    // → PASS Several groups separated by commas
    println("Result: $passed/$total tests passed")
    // → Result: 4/4 tests passed
}
```

### A.2 Challenge 2: The Jira Priority Becomes an Allure Severity

```java
// Challenge 2 – solution (Java)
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
        String details = ok ? "" : " | expected: " + expected + ", got: " + actual;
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
        check("Unknown priority -> trivial", allureSeverity("P9"), "trivial");
        // → PASS Unknown priority -> trivial
        check("null -> trivial, no NullPointerException", allureSeverity(null), "trivial");
        // → PASS null -> trivial, no NullPointerException
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 6/6 tests passed
    }
}
```

```kotlin
// Challenge 2 – solution (Kotlin)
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
    val details = if (ok) "" else " | expected: $expected, got: $actual"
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
    check("Unknown priority -> trivial", allureSeverity("P9"), "trivial")
    // → PASS Unknown priority -> trivial
    check("null -> trivial, no NullPointerException", allureSeverity(null), "trivial")
    // → PASS null -> trivial, no NullPointerException
    println("Result: $passed/$total tests passed")
    // → Result: 6/6 tests passed
}
```

### A.3 Challenge 3: The Quality Gate's Verdict

```java
// Challenge 3 – solution (Java)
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
        String details = ok ? "" : " | expected: " + expected + ", got: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("All passed: SUCCESS", pipelineVerdict(List.of("passed", "passed")), "SUCCESS");
        // → PASS All passed: SUCCESS
        check("One broken test: UNSTABLE", pipelineVerdict(List.of("passed", "broken", "skipped")), "UNSTABLE");
        // → PASS One broken test: UNSTABLE
        check("failed takes precedence over broken", pipelineVerdict(List.of("broken", "passed", "failed")), "FAILED");
        // → PASS failed takes precedence over broken
        check("Skipped tests do not block", pipelineVerdict(List.of("skipped", "passed")), "SUCCESS");
        // → PASS Skipped tests do not block
        check("Empty list: NO_TESTS", pipelineVerdict(List.of()), "NO_TESTS");
        // → PASS Empty list: NO_TESTS
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 5/5 tests passed
    }
}
```

```kotlin
// Challenge 3 – solution (Kotlin)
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
    val details = if (ok) "" else " | expected: $expected, got: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("All passed: SUCCESS", pipelineVerdict(listOf("passed", "passed")), "SUCCESS")
    // → PASS All passed: SUCCESS
    check("One broken test: UNSTABLE", pipelineVerdict(listOf("passed", "broken", "skipped")), "UNSTABLE")
    // → PASS One broken test: UNSTABLE
    check("failed takes precedence over broken", pipelineVerdict(listOf("broken", "passed", "failed")), "FAILED")
    // → PASS failed takes precedence over broken
    check("Skipped tests do not block", pipelineVerdict(listOf("skipped", "passed")), "SUCCESS")
    // → PASS Skipped tests do not block
    check("Empty list: NO_TESTS", pipelineVerdict(listOf()), "NO_TESTS")
    // → PASS Empty list: NO_TESTS
    println("Result: $passed/$total tests passed")
    // → Result: 5/5 tests passed
}
```

### A.4 Challenge 4: Is the Workflow Triggered on Pull Requests?

```java
// Challenge 4 – solution (Java)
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
        String details = ok ? "" : " | expected: " + expected + ", got: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("pull_request is declared", hasTrigger(List.of("name: tests", "on:", "  push:", "    branches: [main]", "  pull_request:"), "pull_request"), true);
        // → PASS pull_request is declared
        check("pull_request is missing", hasTrigger(List.of("name: tests", "on:", "  push:"), "pull_request"), false);
        // → PASS pull_request is missing
        check("pull_request_target is not pull_request", hasTrigger(List.of("on:", "  pull_request_target:"), "pull_request"), false);
        // → PASS pull_request_target is not pull_request
        check("The scheduled run (schedule)", hasTrigger(List.of("on:", "  schedule:", "    - cron: '0 2 * * *'"), "schedule"), true);
        // → PASS The scheduled run (schedule)
        check("Empty file", hasTrigger(List.of(), "push"), false);
        // → PASS Empty file
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 5/5 tests passed
    }
}
```

```kotlin
// Challenge 4 – solution (Kotlin)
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
    val details = if (ok) "" else " | expected: $expected, got: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("pull_request is declared", hasTrigger(listOf("name: tests", "on:", "  push:", "    branches: [main]", "  pull_request:"), "pull_request"), true)
    // → PASS pull_request is declared
    check("pull_request is missing", hasTrigger(listOf("name: tests", "on:", "  push:"), "pull_request"), false)
    // → PASS pull_request is missing
    check("pull_request_target is not pull_request", hasTrigger(listOf("on:", "  pull_request_target:"), "pull_request"), false)
    // → PASS pull_request_target is not pull_request
    check("The scheduled run (schedule)", hasTrigger(listOf("on:", "  schedule:", "    - cron: '0 2 * * *'"), "schedule"), true)
    // → PASS The scheduled run (schedule)
    check("Empty file", hasTrigger(listOf(), "push"), false)
    // → PASS Empty file
    println("Result: $passed/$total tests passed")
    // → Result: 5/5 tests passed
}
```
