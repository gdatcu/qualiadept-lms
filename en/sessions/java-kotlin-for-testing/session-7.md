---
title: "Session 7: The Page Object Model (POM) Architecture in Selenium & Playwright – Java vs. Kotlin"
description: "Page Object Model (POM) architecture in Selenium 4 and Playwright for Java/Kotlin: by lazy, DSLs, robust selectors, synchronization, and 4 interactive challenges."
---

<script setup>
// jvm-s7-c1
const jvm_s7_c1_title = "Challenge 1: A CSS Locator by Attribute"
const jvm_s7_c1_description = "Implement cssByAttribute(tag, attribute, value) that returns the CSS selector tag[attribute='value'], for example button[type='submit'] or input[name='username']. If tag is null or empty, the selector starts directly with the bracket: [data-testid='login']."
const jvm_s7_c1_hint = "Build the part between brackets: \"[\" + attribute + \"='\" + value + \"']\". Then add the tag in front only if it is neither null nor empty."
const jvm_s7_c1_initialJava = `public class Locators {
    // button + type + submit -> "button[type='submit']"; null/empty tag -> "[type='submit']"
    public static String cssByAttribute(String tag, String attribute, String value) {
        // TODO: build the selector and handle a null or empty tag
        return tag + "[" + attribute + "=" + value + "]";
    }

    public static void main(String[] args) {
        System.out.println(cssByAttribute("input", "name", "username"));
        System.out.println(cssByAttribute(null, "data-testid", "login"));
    }
}`
const jvm_s7_c1_initialKotlin = `// button + type + submit -> "button[type='submit']"; null/empty tag -> "[type='submit']"
fun cssByAttribute(tag: String?, attribute: String, value: String): String {
    // TODO: build the selector and handle a null or empty tag
    return "$tag[$attribute=$value]"
}

fun main() {
    println(cssByAttribute("input", "name", "username"))
    println(cssByAttribute(null, "data-testid", "login"))
}`
const jvm_s7_c1_javaSolution = `public class Locators {
    public static String cssByAttribute(String tag, String attribute, String value) {
        String condition = "[" + attribute + "='" + value + "']";
        if (tag == null || tag.equals("")) {
            return condition;
        }
        return tag + condition;
    }
}`
const jvm_s7_c1_kotlinSolution = `fun cssByAttribute(tag: String?, attribute: String, value: String): String {
    val condition = "[" + attribute + "='" + value + "']"
    if (tag == null || tag == "") {
        return condition
    }
    return tag + condition
}`
const jvm_s7_c1_tests = [
  {
    "name": "OrangeHRM's username field",
    "call": "cssByAttribute(\"input\", \"name\", \"username\")",
    "expected": "input[name='username']"
  },
  {
    "name": "The submit button",
    "call": "cssByAttribute(\"button\", \"type\", \"submit\")",
    "expected": "button[type='submit']"
  },
  {
    "name": "No tag: the attribute only",
    "call": "cssByAttribute(null, \"data-testid\", \"login\")",
    "expected": "[data-testid='login']"
  },
  {
    "name": "Empty tag: the attribute only",
    "call": "cssByAttribute(\"\", \"placeholder\", \"Username\")",
    "expected": "[placeholder='Username']"
  },
  {
    "name": "Values with spaces",
    "call": "cssByAttribute(\"a\", \"title\", \"Add Employee\")",
    "expected": "a[title='Add Employee']"
  }
]

// jvm-s7-c2
const jvm_s7_c2_title = "Challenge 2: Which Page Object Matches the Current URL?"
const jvm_s7_c2_description = "Implement pageForUrl(url) for the OrangeHRM application: if the URL contains \"/auth/login\" -> \"LoginPage\"; \"/dashboard/index\" -> \"DashboardPage\"; \"/pim/viewEmployeeList\" -> \"EmployeeListPage\"; \"/pim/addEmployee\" -> \"AddEmployeePage\". For any other URL (including null) return \"UnknownPage\"."
const jvm_s7_c2_hint = "Check for null first, then every fragment with url.contains(...) and return the page name. The order does not matter here, because the fragments do not overlap."
const jvm_s7_c2_initialJava = `public class PageRouter {
    // OrangeHRM URL -> Page Object name; otherwise "UnknownPage"
    public static String pageForUrl(String url) {
        // TODO: check for null and every URL fragment
        return "UnknownPage";
    }

    public static void main(String[] args) {
        System.out.println(pageForUrl("/web/index.php/dashboard/index"));
    }
}`
const jvm_s7_c2_initialKotlin = `// OrangeHRM URL -> Page Object name; otherwise "UnknownPage"
fun pageForUrl(url: String?): String {
    // TODO: check for null and every URL fragment
    return "UnknownPage"
}

fun main() {
    println(pageForUrl("/web/index.php/dashboard/index"))
}`
const jvm_s7_c2_javaSolution = `public class PageRouter {
    public static String pageForUrl(String url) {
        if (url == null) {
            return "UnknownPage";
        }
        if (url.contains("/auth/login")) {
            return "LoginPage";
        }
        if (url.contains("/dashboard/index")) {
            return "DashboardPage";
        }
        if (url.contains("/pim/viewEmployeeList")) {
            return "EmployeeListPage";
        }
        if (url.contains("/pim/addEmployee")) {
            return "AddEmployeePage";
        }
        return "UnknownPage";
    }
}`
const jvm_s7_c2_kotlinSolution = `fun pageForUrl(url: String?): String {
    if (url == null) {
        return "UnknownPage"
    }
    if (url.contains("/auth/login")) {
        return "LoginPage"
    }
    if (url.contains("/dashboard/index")) {
        return "DashboardPage"
    }
    if (url.contains("/pim/viewEmployeeList")) {
        return "EmployeeListPage"
    }
    if (url.contains("/pim/addEmployee")) {
        return "AddEmployeePage"
    }
    return "UnknownPage"
}`
const jvm_s7_c2_tests = [
  {
    "name": "The login page",
    "call": "pageForUrl(\"https://opensource-demo.orangehrmlive.com/web/index.php/auth/login\")",
    "expected": "LoginPage"
  },
  {
    "name": "The dashboard after login",
    "call": "pageForUrl(\"https://opensource-demo.orangehrmlive.com/web/index.php/dashboard/index\")",
    "expected": "DashboardPage"
  },
  {
    "name": "The PIM employee list",
    "call": "pageForUrl(\"https://opensource-demo.orangehrmlive.com/web/index.php/pim/viewEmployeeList\")",
    "expected": "EmployeeListPage"
  },
  {
    "name": "Add employee",
    "call": "pageForUrl(\"https://opensource-demo.orangehrmlive.com/web/index.php/pim/addEmployee\")",
    "expected": "AddEmployeePage"
  },
  {
    "name": "A module without a Page Object (Leave)",
    "call": "pageForUrl(\"https://opensource-demo.orangehrmlive.com/web/index.php/leave/viewLeaveList\")",
    "expected": "UnknownPage"
  },
  {
    "name": "Null URL",
    "call": "pageForUrl(null)",
    "expected": "UnknownPage"
  }
]

// jvm-s7-c3
const jvm_s7_c3_title = "Challenge 3: Simulating an Explicit Wait"
const jvm_s7_c3_description = "An element becomes visible at time readyAtMs. The wait checks at times 0, pollMs, 2·pollMs, ... as long as the check time is less than or equal to timeoutMs. Implement pollsUntilVisible(readyAtMs, pollMs, timeoutMs) that returns how many checks were made up to the first success (including it), or -1 if the timeout expires."
const jvm_s7_c3_hint = "Start with t = 0 and checks = 0. While t <= timeoutMs: increase checks; if t >= readyAtMs return checks; otherwise t += pollMs. After the loop return -1."
const jvm_s7_c3_initialJava = `public class ExplicitWait {
    // how many checks (at 0, poll, 2*poll, ...) until the element is visible; -1 on timeout
    public static int pollsUntilVisible(int readyAtMs, int pollMs, int timeoutMs) {
        // TODO: simulate the polling with a while loop
        return -1;
    }

    public static void main(String[] args) {
        System.out.println("Checks: " + pollsUntilVisible(1200, 500, 10000));
    }
}`
const jvm_s7_c3_initialKotlin = `// how many checks (at 0, poll, 2*poll, ...) until the element is visible; -1 on timeout
fun pollsUntilVisible(readyAtMs: Int, pollMs: Int, timeoutMs: Int): Int {
    // TODO: simulate the polling with a while loop
    return -1
}

fun main() {
    println("Checks: \${pollsUntilVisible(1200, 500, 10000)}")
}`
const jvm_s7_c3_javaSolution = `public class ExplicitWait {
    public static int pollsUntilVisible(int readyAtMs, int pollMs, int timeoutMs) {
        int t = 0;
        int checks = 0;
        while (t <= timeoutMs) {
            checks++;
            if (t >= readyAtMs) {
                return checks;
            }
            t += pollMs;
        }
        return -1;
    }
}`
const jvm_s7_c3_kotlinSolution = `fun pollsUntilVisible(readyAtMs: Int, pollMs: Int, timeoutMs: Int): Int {
    var t = 0
    var checks = 0
    while (t <= timeoutMs) {
        checks++
        if (t >= readyAtMs) {
            return checks
        }
        t += pollMs
    }
    return -1
}`
const jvm_s7_c3_tests = [
  {
    "name": "Visible at 1200 ms, polling every 500 ms: 4 checks",
    "call": "pollsUntilVisible(1200, 500, 10000)",
    "expected": 4
  },
  {
    "name": "Already visible: a single check",
    "call": "pollsUntilVisible(0, 500, 10000)",
    "expected": 1
  },
  {
    "name": "Exactly at a polling time",
    "call": "pollsUntilVisible(1000, 500, 10000)",
    "expected": 3
  },
  {
    "name": "Appears after the timeout: -1",
    "call": "pollsUntilVisible(12000, 500, 10000)",
    "expected": -1
  },
  {
    "name": "The last check exactly at the timeout succeeds",
    "call": "pollsUntilVisible(10000, 500, 10000)",
    "expected": 21
  }
]

// jvm-s7-c4
const jvm_s7_c4_title = "Challenge 4: Code Review for Brittle Locators"
const jvm_s7_c4_description = "Implement selectorRisk(selector) that classifies a locator: \"BRITTLE\" if it starts with \"/html\" (an absolute XPath) or contains \"nth-child\"; otherwise \"PREFERRED\" if it contains \"data-testid\" or starts with \"#\" (an id); otherwise \"OK\". For null or an empty value return \"INVALID\"."
const jvm_s7_c4_hint = "The order matters: handle INVALID first, then BRITTLE, then PREFERRED, and only at the end OK. Use startsWith and contains."
const jvm_s7_c4_initialJava = `public class LocatorLinter {
    // INVALID / BRITTLE / PREFERRED / OK
    public static String selectorRisk(String selector) {
        // TODO: check the rules in the order given in the statement
        return "OK";
    }

    public static void main(String[] args) {
        System.out.println(selectorRisk("/html/body/div[1]/form/button"));
        System.out.println(selectorRisk("[data-testid='login']"));
    }
}`
const jvm_s7_c4_initialKotlin = `// INVALID / BRITTLE / PREFERRED / OK
fun selectorRisk(selector: String?): String {
    // TODO: check the rules in the order given in the statement
    return "OK"
}

fun main() {
    println(selectorRisk("/html/body/div[1]/form/button"))
    println(selectorRisk("[data-testid='login']"))
}`
const jvm_s7_c4_javaSolution = `public class LocatorLinter {
    public static String selectorRisk(String selector) {
        if (selector == null || selector.trim().equals("")) {
            return "INVALID";
        }
        if (selector.startsWith("/html") || selector.contains("nth-child")) {
            return "BRITTLE";
        }
        if (selector.contains("data-testid") || selector.startsWith("#")) {
            return "PREFERRED";
        }
        return "OK";
    }
}`
const jvm_s7_c4_kotlinSolution = `fun selectorRisk(selector: String?): String {
    if (selector == null || selector.trim() == "") {
        return "INVALID"
    }
    if (selector.startsWith("/html") || selector.contains("nth-child")) {
        return "BRITTLE"
    }
    if (selector.contains("data-testid") || selector.startsWith("#")) {
        return "PREFERRED"
    }
    return "OK"
}`
const jvm_s7_c4_tests = [
  {
    "name": "Absolute XPath: BRITTLE",
    "call": "selectorRisk(\"/html/body/div[1]/div/div[2]/form/button\")",
    "expected": "BRITTLE"
  },
  {
    "name": "nth-child: BRITTLE",
    "call": "selectorRisk(\".oxd-table-row:nth-child(3) .oxd-table-cell\")",
    "expected": "BRITTLE"
  },
  {
    "name": "data-testid: PREFERRED",
    "call": "selectorRisk(\"[data-testid='login']\")",
    "expected": "PREFERRED"
  },
  {
    "name": "By id: PREFERRED",
    "call": "selectorRisk(\"#username\")",
    "expected": "PREFERRED"
  },
  {
    "name": "name attribute: OK",
    "call": "selectorRisk(\"input[name='username']\")",
    "expected": "OK"
  },
  {
    "name": "Empty: INVALID",
    "call": "selectorRisk(\"   \")",
    "expected": "INVALID"
  },
  {
    "name": "null: INVALID",
    "call": "selectorRisk(null)",
    "expected": "INVALID"
  }
]

// jvm-s7-ch1
const jvm_s7_ch1_title = "Mini-Lab Ch. 1: POM Maintenance Savings (pomMaintenanceSavings)"
const jvm_s7_ch1_description = "Compute how many selector edits POM saves: testCount * selectorsPerTest - selectorsPerTest (0 if testCount <= 1)."
const jvm_s7_ch1_hint = "If testCount <= 1 return 0; otherwise (testCount - 1) * selectorsPerTest."
const jvm_s7_ch1_initialJava = `public class PomRoi {
    public static int pomMaintenanceSavings(int testCount, int selectorsPerTest) {
        // TODO: (testCount - 1) * selectorsPerTest
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(pomMaintenanceSavings(20, 3));
    }
}`
const jvm_s7_ch1_initialKotlin = `fun pomMaintenanceSavings(testCount: Int, selectorsPerTest: Int): Int {
    // TODO: (testCount - 1) * selectorsPerTest
    return 0
}

fun main() {
    println(pomMaintenanceSavings(20, 3))
}`
const jvm_s7_ch1_javaSolution = `public class PomRoi {
    public static int pomMaintenanceSavings(int testCount, int selectorsPerTest) {
        if (testCount <= 1) return 0;
        return (testCount - 1) * selectorsPerTest;
    }
}`
const jvm_s7_ch1_kotlinSolution = `fun pomMaintenanceSavings(testCount: Int, selectorsPerTest: Int): Int {
    if (testCount <= 1) return 0
    return (testCount - 1) * selectorsPerTest
}`
const jvm_s7_ch1_tests = [
  {
    "name": "20 tests x 3 selectors -> 57 saved",
    "call": "pomMaintenanceSavings(20, 3)",
    "expected": 57
  },
  {
    "name": "1 test -> 0",
    "call": "pomMaintenanceSavings(1, 5)",
    "expected": 0
  }
]

// jvm-s7-ch2
const jvm_s7_ch2_title = "Mini-Lab Ch. 2: Dashboard URL Check (isDashboardUrl)"
const jvm_s7_ch2_description = "Return true if url is not null and contains \"/dashboard\"."
const jvm_s7_ch2_hint = "Check url != null && url.contains(\"/dashboard\")."
const jvm_s7_ch2_initialJava = `public class PageCheck {
    public static boolean isDashboardUrl(String url) {
        // TODO: null-safe contains("/dashboard")
        return false;
    }

    public static void main(String[] args) {
        System.out.println(isDashboardUrl("https://app.test/web/dashboard/index"));
    }
}`
const jvm_s7_ch2_initialKotlin = `fun isDashboardUrl(url: String?): Boolean {
    // TODO: null-safe contains("/dashboard")
    return false
}

fun main() {
    println(isDashboardUrl("https://app.test/web/dashboard/index"))
}`
const jvm_s7_ch2_javaSolution = `public class PageCheck {
    public static boolean isDashboardUrl(String url) {
        return url != null && url.contains("/dashboard");
    }
}`
const jvm_s7_ch2_kotlinSolution = `fun isDashboardUrl(url: String?): Boolean {
    if (url == null) return false
    return url.contains("/dashboard")
}`
const jvm_s7_ch2_tests = [
  {
    "name": "Valid dashboard URL",
    "call": "isDashboardUrl(\"https://app.test/web/dashboard/index\")",
    "expected": true
  },
  {
    "name": "Login URL -> false",
    "call": "isDashboardUrl(\"https://app.test/login\")",
    "expected": false
  },
  {
    "name": "Null -> false",
    "call": "isDashboardUrl(null)",
    "expected": false
  }
]

// jvm-s7-ch3
const jvm_s7_ch3_title = "Mini-Lab Ch. 3: data-testid Selector Builder (buildDataTestIdSelector)"
const jvm_s7_ch3_description = "Return the exact CSS selector [data-testid=\"<testId>\"] for the given testId."
const jvm_s7_ch3_hint = "Escape double quotes: \"[data-testid=\\\"\" + testId + \"\\\"]\"."
const jvm_s7_ch3_initialJava = `public class SelectorBuilder {
    public static String buildDataTestIdSelector(String testId) {
        // TODO: returneaza [data-testid="<testId>"]
        return "";
    }

    public static void main(String[] args) {
        System.out.println(buildDataTestIdSelector("submit-btn"));
    }
}`
const jvm_s7_ch3_initialKotlin = `fun buildDataTestIdSelector(testId: String): String {
    // TODO: returneaza [data-testid="$testId"]
    return ""
}

fun main() {
    println(buildDataTestIdSelector("submit-btn"))
}`
const jvm_s7_ch3_javaSolution = `public class SelectorBuilder {
    public static String buildDataTestIdSelector(String testId) {
        return "[data-testid=\\"" + testId + "\\"]";
    }
}`
const jvm_s7_ch3_kotlinSolution = `fun buildDataTestIdSelector(testId: String): String = "[data-testid=\\"$testId\\"]" `
const jvm_s7_ch3_tests = [
  {
    "name": "submit-btn",
    "call": "buildDataTestIdSelector(\"submit-btn\")",
    "expected": "[data-testid=\"submit-btn\"]"
  },
  {
    "name": "email-input",
    "call": "buildDataTestIdSelector(\"email-input\")",
    "expected": "[data-testid=\"email-input\"]"
  }
]

// jvm-s7-ch4
const jvm_s7_ch4_title = "Mini-Lab Ch. 4: DSL Step Reporter (formatDslStep)"
const jvm_s7_ch4_description = "Format a Page Object DSL step as \"[<pageName>] -> <actionName>\"."
const jvm_s7_ch4_hint = "Java: \"[\" + pageName + \"] -> \" + actionName; Kotlin: \"[$pageName] -> $actionName\"."
const jvm_s7_ch4_initialJava = `public class DslLogger {
    public static String formatDslStep(String pageName, String actionName) {
        // TODO: "[<pageName>] -> <actionName>"
        return "";
    }

    public static void main(String[] args) {
        System.out.println(formatDslStep("LoginPage", "submitCredentials"));
    }
}`
const jvm_s7_ch4_initialKotlin = `fun formatDslStep(pageName: String, actionName: String): String {
    // TODO: "[$pageName] -> $actionName"
    return ""
}

fun main() {
    println(formatDslStep("LoginPage", "submitCredentials"))
}`
const jvm_s7_ch4_javaSolution = `public class DslLogger {
    public static String formatDslStep(String pageName, String actionName) {
        return "[" + pageName + "] -> " + actionName;
    }
}`
const jvm_s7_ch4_kotlinSolution = `fun formatDslStep(pageName: String, actionName: String): String = "[$pageName] -> $actionName" `
const jvm_s7_ch4_tests = [
  {
    "name": "LoginPage step",
    "call": "formatDslStep(\"LoginPage\", \"submit\")",
    "expected": "[LoginPage] -> submit"
  },
  {
    "name": "CartPage step",
    "call": "formatDslStep(\"CartPage\", \"checkout\")",
    "expected": "[CartPage] -> checkout"
  }
]

// jvm-s7-ch5
const jvm_s7_ch5_title = "Mini-Lab Ch. 5: Playwright Auto-Wait Actions (isPlaywrightAutoWaitAction)"
const jvm_s7_ch5_description = "Return true if action is a Playwright auto-waiting action: \"click\", \"fill\", \"check\", or \"selectOption\"."
const jvm_s7_ch5_hint = "Use List.of(...).contains(action) / listOf(...).contains(action)."
const jvm_s7_ch5_initialJava = `import java.util.List;

public class PlaywrightActions {
    public static boolean isPlaywrightAutoWaitAction(String action) {
        // TODO: click, fill, check, selectOption -> true
        return false;
    }

    public static void main(String[] args) {
        System.out.println(isPlaywrightAutoWaitAction("click"));
    }
}`
const jvm_s7_ch5_initialKotlin = `fun isPlaywrightAutoWaitAction(action: String): Boolean {
    // TODO: click, fill, check, selectOption -> true
    return false
}

fun main() {
    println(isPlaywrightAutoWaitAction("click"))
}`
const jvm_s7_ch5_javaSolution = `import java.util.List;

public class PlaywrightActions {
    public static boolean isPlaywrightAutoWaitAction(String action) {
        return List.of("click", "fill", "check", "selectOption").contains(action);
    }
}`
const jvm_s7_ch5_kotlinSolution = `fun isPlaywrightAutoWaitAction(action: String): Boolean {
    return listOf("click", "fill", "check", "selectOption").contains(action)
}`
const jvm_s7_ch5_tests = [
  {
    "name": "click auto-waits",
    "call": "isPlaywrightAutoWaitAction(\"click\")",
    "expected": true
  },
  {
    "name": "fill auto-waits",
    "call": "isPlaywrightAutoWaitAction(\"fill\")",
    "expected": true
  },
  {
    "name": "sleep is not auto-wait",
    "call": "isPlaywrightAutoWaitAction(\"sleep\")",
    "expected": false
  }
]

// jvm-s7-ch6
const jvm_s7_ch6_title = "Mini-Lab Ch. 6: Selector Stability Scorer (scoreSelectorStability)"
const jvm_s7_ch6_description = "Score selector stability: contains \"data-testid\" -> 100, starts with \"#\" -> 80, starts with \"//\" (XPath) -> 30, else 50."
const jvm_s7_ch6_hint = "Check in order: contains(\"data-testid\"), startsWith(\"#\"), startsWith(\"//\")."
const jvm_s7_ch6_initialJava = `public class SelectorScore {
    public static int scoreSelectorStability(String selector) {
        // TODO: data-testid -> 100, # -> 80, // -> 30, altfel 50
        return 50;
    }

    public static void main(String[] args) {
        System.out.println(scoreSelectorStability("[data-testid='buy']"));
    }
}`
const jvm_s7_ch6_initialKotlin = `fun scoreSelectorStability(selector: String): Int {
    // TODO: data-testid -> 100, # -> 80, // -> 30, altfel 50
    return 50
}

fun main() {
    println(scoreSelectorStability("[data-testid='buy']"))
}`
const jvm_s7_ch6_javaSolution = `public class SelectorScore {
    public static int scoreSelectorStability(String selector) {
        if (selector.contains("data-testid")) return 100;
        if (selector.startsWith("#")) return 80;
        if (selector.startsWith("//")) return 30;
        return 50;
    }
}`
const jvm_s7_ch6_kotlinSolution = `fun scoreSelectorStability(selector: String): Int {
    if (selector.contains("data-testid")) return 100
    if (selector.startsWith("#")) return 80
    if (selector.startsWith("//")) return 30
    return 50
}`
const jvm_s7_ch6_tests = [
  {
    "name": "data-testid -> 100",
    "call": "scoreSelectorStability(\"[data-testid=\\\"buy\\\"]\")",
    "expected": 100
  },
  {
    "name": "ID #login -> 80",
    "call": "scoreSelectorStability(\"#login\")",
    "expected": 80
  },
  {
    "name": "XPath //div -> 30",
    "call": "scoreSelectorStability(\"//div/button\")",
    "expected": 30
  }
]

// jvm-s7-ch7
const jvm_s7_ch7_title = "Mini-Lab Ch. 7: POM Anti-Pattern Detector (isAntiPattern)"
const jvm_s7_ch7_description = "Return true if a Page Object code line contains \"Thread.sleep\" or \"/html/body/\"."
const jvm_s7_ch7_hint = "Use .contains(...) for both anti-patterns."
const jvm_s7_ch7_initialJava = `public class PomAudit {
    public static boolean isAntiPattern(String codeLine) {
        // TODO: detecteaza Thread.sleep sau /html/body/
        return false;
    }

    public static void main(String[] args) {
        System.out.println(isAntiPattern("Thread.sleep(5000);"));
    }
}`
const jvm_s7_ch7_initialKotlin = `fun isAntiPattern(codeLine: String): Boolean {
    // TODO: detecteaza Thread.sleep sau /html/body/
    return false
}

fun main() {
    println(isAntiPattern("Thread.sleep(5000)"))
}`
const jvm_s7_ch7_javaSolution = `public class PomAudit {
    public static boolean isAntiPattern(String codeLine) {
        return codeLine.contains("Thread.sleep") || codeLine.contains("/html/body/");
    }
}`
const jvm_s7_ch7_kotlinSolution = `fun isAntiPattern(codeLine: String): Boolean {
    return codeLine.contains("Thread.sleep") || codeLine.contains("/html/body/")
}`
const jvm_s7_ch7_tests = [
  {
    "name": "Thread.sleep -> true",
    "call": "isAntiPattern(\"Thread.sleep(5000);\")",
    "expected": true
  },
  {
    "name": "Absolute XPath -> true",
    "call": "isAntiPattern(\"/html/body/div[1]/a\")",
    "expected": true
  },
  {
    "name": "Explicit wait -> false",
    "call": "isAntiPattern(\"wait.until(visibilityOf(btn));\")",
    "expected": false
  }
]
</script>

# **Session 7: The Page Object Model (POM) Architecture in Selenium & Playwright – Java vs. Kotlin**

<CourseProgress :total="8" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/java-kotlin-for-testing/session-7-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View course handbook (PDF)</a>
  <a href="/downloads/java-kotlin-for-testing/session-7-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download source code (ZIP)</a>
</div>


**🎯 Learning objectives**

By the end of this session you will be able to:

- explain why the Page Object Model (POM) has remained, for more than a decade, the basic pattern of Web UI test automation, and what problem it actually solves;
- split a test framework into layers: the tests, the page objects, a driver adapter and the tool itself (Selenium or Playwright);
- write the same Page Object twice, in ☕ Java 21 and in 🟣 Kotlin 2.0, and honestly compare what you gain and lose in each language;
- build Page Objects in Java with Selenium 4: `By` locators, `@FindBy` and `PageFactory`, explicit waits with `WebDriverWait`;
- build Page Objects in Kotlin with `by lazy`, concise properties, `apply` and a small DSL that reads almost like a manual test case;
- use Playwright for Java (from Java and from Kotlin), explain what *auto-waiting* means and how it changes the way you write page objects;
- choose robust selectors for a real application, OrangeHRM 5.9.1, checked live on 4 December 2026;
- recognise the classic anti-patterns ("god" pages, hidden assertions, `Thread.sleep`, absolute XPath) and the ones introduced by AI;
- solve four practical challenges in both languages, with verification tests and reference solutions.

> 💡 Did you know? Every Java and Kotlin example marked "Actual output" was **compiled and run on a real JVM** before it went into the course: Java on JDK 21 (Compiler Explorer), Kotlin on Kotlin 2.0.21 (the official Kotlin Playground server). The output shown is the real one, copied automatically. Code that needs Selenium, Playwright or JUnit (libraries that are not available on those servers) was checked against the official documentation for the December 2026 versions: Selenium 4.54, Playwright for Java 1.65 and JUnit 5. So that the logic of those pages can run too, we use a "pocket" OrangeHRM, `FakeOrangeHrm`, with exactly the selectors of the real application.

---

## **Chapter 1: Why the Page Object Model remains the gold standard 🏛️**

**🧠 Perspective**

In Sessions 4 and 5 we built classes, interfaces and JUnit/Kotest tests for code "without a screen". In Session 6 we tested the hapifyMe API directly, over HTTP. Now we climb to the top of the test pyramid from QA Manual (Session 2): the tests that open a browser and press buttons, exactly like a user. They are the most convincing tests for a manager ("look, the application really works"), but also the most fragile and the most expensive to maintain. The Page Object Model is first of all a **maintenance** technique: it does not make tests faster, it makes them survive UI changes. If you also followed the Python course, you already met the idea in Sessions 4 and 10. Here we take it into the JVM ecosystem, where it was born.

### 1.1 The test that "works" but does not survive

Let's start with a test written the way almost everyone writes it in their first week of automation. It is not wrong: it opens the OrangeHRM login page, fills in the fields, presses the button and checks the title. And it actually passes.

```java
// ❌ No Page Object: the test knows EVERYTHING about the page's HTML
@Test
void adminCanLogIn() {
    driver.get("https://opensource-demo.orangehrmlive.com/web/index.php/auth/login");
    driver.findElement(By.name("username")).sendKeys("Admin");
    driver.findElement(By.name("password")).sendKeys("admin123");
    driver.findElement(By.cssSelector("button[type='submit']")).click();
    String title = new WebDriverWait(driver, Duration.ofSeconds(10))
        .until(ExpectedConditions.visibilityOfElementLocated(
            By.cssSelector("h6.oxd-topbar-header-breadcrumb-module")))
        .getText();
    assertEquals("Dashboard", title);
}
```

The problem doesn't show in one test. It shows in the fortieth. In a real suite, login appears at the start of dozens of tests: tests for PIM, for leave, for recruitment, for reports. Each one contains the same four lines with `By.name("username")` and `button[type='submit']`. On the day the front-end team renames the field to `login-username` or replaces the button with a styled `<a>`, all forty tests fail **at the same time**, with the same error, and somebody has to fix them one by one.

![Fig. 1 — The same suite, without and with the Page Object Model](/images/sessions/java-kotlin-for-testing/jk_s7_en/fig01_without_with_pom.png)

*Fig. 1 — The same suite, without and with the Page Object Model:*

- **Left (without POM)**: every test contains its own selectors. A single HTML change (a renamed `name`) spreads to every test that touches the page.
- **Right (with POM)**: the tests only talk to `LoginPage`, and the selector exists **in a single place**. The HTML change is fixed once, in the page class.
- **What stays in the test**: the intent ("the admin can log in and sees the Dashboard"), not the mechanics (which field, which button, which wait).
- **For the tester**: the difference between a suite you fix in an hour and one you abandon after three months.

### 1.2 What a Page Object really is

The idea appeared in the Selenium community around 2008–2009 (the "PageObjects" page in the project wiki, linked to Simon Stewart's work on WebDriver), and Martin Fowler described it at length in 2013. The short definition: **a Page Object is a class that represents a page (or part of a page) and offers the tests the services the page offers the user**, hiding the HTML details.

Four practical rules that we follow throughout the course:

1. **Methods speak the user's language, not HTML's.** `loginAs("Admin", "admin123")`, not `typeIntoInputNamedUsername(...)`.
2. **Selectors are private and exist only once.** The test never sees a `By`, a `Locator` or a CSS string.
3. **An action that changes the page returns the next Page Object.** `loginAs(...)` returns `DashboardPage`; this way the test "flows" naturally and the compiler stops you if you try to look for the PIM menu on the login page.
4. **Assertions usually live in the tests, not in the pages.** The page answers questions ("what error message are you showing?"), the test decides whether the answer is correct. The accepted exception: checking that the page has loaded (for example, that the "Dashboard" title is there), because without it every following method would work on the wrong page.

![Fig. 2 — The layers of a UI framework with Page Objects](/images/sessions/java-kotlin-for-testing/jk_s7_en/fig02_layers.png)

*Fig. 2 — The layers of a UI framework with Page Objects:*

- **The tests (top)**: JUnit 5 or Kotest. They contain the scenario and the assertions, nothing about HTML.
- **Page Objects**: `LoginPage`, `DashboardPage`, `PimPage`. They contain the selectors and the actions.
- **The driver adapter**: a small interface (`UiDriver`) that hides the tool. In the course it has three implementations: `FakeOrangeHrm` (to run without a browser), Selenium and Playwright.
- **The tool and the browser (bottom)**: Selenium WebDriver or Playwright, which actually talk to Chrome, Firefox or WebKit.
- **The golden rule**: each layer only knows about the layer below it. The tests don't know Selenium exists; Page Objects don't know JUnit exists.

#### 💡 QualiAdept Analogy: "The hotel reception desk"

When you arrive at a hotel, you don't look for your room in the basement yourself, you don't open the key cabinet and you don't program the key card. You go to the reception desk and say what you want: "I have a booking under the name Datcu". The receptionist knows where the keys are, what system the hotel uses and what changed yesterday. If the hotel changes its key-card system, the guests notice nothing: only the procedure at the desk changes. A Page Object is your page's reception desk: the tests say **what** they want, and the Page Object knows **how** to do it in today's HTML.

![Photo 1 — The reception desk of a hotel in Stockholm](/images/sessions/java-kotlin-for-testing/photos/jk_s7_reception.jpg)

*Photo 1 — A hotel reception desk: guests say what they want, reception knows how it is done. Exactly the role of a Page Object. Source: JIP, Wikimedia Commons, licence CC BY-SA 4.0*

### 1.3 The cost of a UI change, in numbers

Let's do a simple calculation, the kind you show a manager when you ask for time to "refactor the tests". A suite of 120 UI tests; 45 of them go through login, 30 through the employee list (PIM). In one sprint the front end changes the selector of the login button and the "Employee Id" column of the table.

| Situation | Files to change | Lines to change (approx.) | Risk of forgetting a place |
|---|---|---|---|
| Without POM | 75 test classes | ~150 | high: manual search |
| With POM | 2 classes (`LoginPage`, `PimPage`) | 2 | almost zero |
| With POM + a single `By` per element | 2 constants | 2 | zero: the compiler helps you |

![Fig. 3 — The impact of a selector change: without POM vs. with POM](/images/sessions/java-kotlin-for-testing/jk_s7_en/fig03_change_impact.png)

*Fig. 3 — The impact of a selector change:*

- **Without POM**: the effort grows linearly with the number of tests. The bigger the suite, the more expensive every UI change becomes.
- **With POM**: the effort stays constant, no matter how many tests use the page.
- **The conclusion for the team**: POM is not worth it for 5 tests. It is worth it from the first day you know you will have 50.

#### 🕵️ The Tester's Eye: the OrangeHRM demo changes before your eyes

On 4 December 2026, while I was checking the selectors for this session, the "Admin" user in the public OrangeHRM demo had the display name `%&%/&%/&(/&/( 1232131`, and the first employee in PIM had an equally odd name. The reason: the demo is public and anyone can edit its data. For a tester the lesson is twofold. First: never write assertions on data you don't control ("the user's name is Paul Collings"). Second: separate the page's **structure** (stable selectors, in the Page Object) from the **data** (which you create yourself, in the test, or read from the API, as in Session 6). A good Page Object asks "what does the breadcrumb say?", it doesn't assume what it will say.

#### 🧪 Reflection exercise

Open your UI test suite (or, if you don't have one yet, the list of manual test cases for OrangeHRM from QA Manual, Session 4). Count how many times login appears as the first step. Then answer: if tomorrow the "Username" field gets a different `name` attribute, how many places do you have to change? If the answer is more than 1, you already have the reason for the rest of this session.

---


---

### ⚡ Mini-Lab Ch. 1: POM Maintenance Savings (pomMaintenanceSavings)

<JavaKotlinCompiler
  challenge-id="jvm-s7-ch1"
  :title="jvm_s7_ch1_title"
  :description="jvm_s7_ch1_description"
  :initial-java="jvm_s7_ch1_initialJava"
  :initial-kotlin="jvm_s7_ch1_initialKotlin"
  :java-solution="jvm_s7_ch1_javaSolution"
  :kotlin-solution="jvm_s7_ch1_kotlinSolution"
  :hint="jvm_s7_ch1_hint"
  :test-cases="jvm_s7_ch1_tests"
/>

---

## **Chapter 2: The common foundation – a small driver and a "pocket" OrangeHRM 🧪**

**🧠 Perspective**

In Session 4 we used interfaces to describe a contract ("every driver can open a page") and implemented the same contract for Chrome, Firefox and mobile. Now we use exactly that lesson as the foundation of the framework: we define a very small contract, `UiDriver`, and write Page Objects **only** on top of it. The gain is twofold. On one hand, Page Objects no longer depend on Selenium or Playwright, so we can change the tool without rewriting the pages (not a theoretical topic at all, see the Bonus Chapter). On the other hand, we can run all the page logic on an ordinary JVM, without a browser, with a `FakeOrangeHrm`, exactly as in Session 5 we tested logic without a network.

### 2.1 The `UiDriver` contract

We need very little: open an address, type into a field, click, read a text, ask whether an element is visible and find out which page we are on. Six methods. Each adapter (fake, Selenium, Playwright) implements them in its own way.

![Fig. 4 — One contract, three implementations](/images/sessions/java-kotlin-for-testing/jk_s7_en/fig04_adapter.png)

*Fig. 4 — One contract (`UiDriver`), three implementations:*

- **`FakeOrangeHrm`**: an in-memory simulation of the Login, Dashboard and PIM pages, with the real selectors. It runs in milliseconds, anywhere, including in the browser compiler.
- **`SeleniumUiDriver`**: delegates to `WebDriver` and adds explicit waits (Chapter 3).
- **`PlaywrightUiDriver`**: delegates to `Page` and `Locator`, which wait on their own (Chapter 5).
- **Page Objects**: the same classes work with any of the three. That is *Dependency Inversion* in practice.

### 2.2 `FakeOrangeHrm` in Java 21

The selectors in the simulation are exactly the ones I checked live on OrangeHRM OS 5.9.1. The simulation throws an exception if you try to touch an element that is not on the current page, just as Selenium does with `NoSuchElementException`. This way we catch logic errors in Page Objects without starting a browser.

```java
import java.util.*;

/** The minimal contract our Page Objects need. */
interface UiDriver {
    void open(String path);
    void type(String locator, String text);
    void click(String locator);
    String text(String locator);
    boolean isVisible(String locator);
    String currentPath();
}

/** A "pocket" OrangeHRM 5.9.1: the same selectors as the real site, no browser. */
class FakeOrangeHrm implements UiDriver {
    static final String USER = "input[name=username]";
    static final String PASS = "input[name=password]";
    static final String SUBMIT = "button[type=submit]";
    static final String ERROR = ".oxd-alert-content-text";
    static final String CRUMB = "h6.oxd-topbar-header-breadcrumb-module";
    static final String MENU_PIM = "a[href$='/pim/viewPimModule']";
    static final String RECORDS = "//span[contains(normalize-space(.), 'Record')]";
    static final String LOGIN = "/web/index.php/auth/login";

    private final Map<String, String> fields = new HashMap<>();
    private String path = LOGIN;
    private String error = null;
    final List<String> log = new ArrayList<>();

    public void open(String p) {
        path = p; error = null; fields.clear();
        log.add("open " + p);
    }
    public void type(String loc, String text) {
        requireVisible(loc);
        fields.put(loc, text);
        log.add("type " + loc + " = " + (loc.equals(PASS) ? "***" : text));
    }
    public void click(String loc) {
        requireVisible(loc);
        log.add("click " + loc);
        if (loc.equals(SUBMIT)) {
            boolean ok = "Admin".equals(fields.get(USER))
                      && "admin123".equals(fields.get(PASS));
            if (ok) path = "/web/index.php/dashboard/index";
            else error = "Invalid credentials";
        } else if (loc.equals(MENU_PIM)) {
            path = "/web/index.php/pim/viewEmployeeList";
        }
    }
    public String text(String loc) {
        requireVisible(loc);
        if (loc.equals(ERROR)) return error;
        if (loc.equals(CRUMB)) return path.contains("/dashboard/") ? "Dashboard" : "PIM";
        if (loc.equals(RECORDS)) return "(120) Records Found";
        return fields.getOrDefault(loc, "");
    }
    public boolean isVisible(String loc) {
        boolean onLogin = path.equals(LOGIN);
        return switch (loc) {
            case USER, PASS, SUBMIT -> onLogin;
            case ERROR -> onLogin && error != null;
            case CRUMB, MENU_PIM -> !onLogin;
            case RECORDS -> path.contains("/pim/");
            default -> false;
        };
    }
    public String currentPath() { return path; }

    private void requireVisible(String loc) {
        if (!isVisible(loc))
            throw new NoSuchElementException("Not on the page: " + loc + " (page: " + path + ")");
    }
}

class Main {
    public static void main(String[] args) {
        FakeOrangeHrm app = new FakeOrangeHrm();
        app.open(FakeOrangeHrm.LOGIN);
        app.type(FakeOrangeHrm.USER, "Admin");
        app.type(FakeOrangeHrm.PASS, "admin123");
        app.click(FakeOrangeHrm.SUBMIT);
        System.out.println("Page: " + app.currentPath());
        System.out.println("Breadcrumb: " + app.text(FakeOrangeHrm.CRUMB));
        app.log.forEach(System.out::println);
        try {
            app.type(FakeOrangeHrm.USER, "Admin");   // we are no longer on login!
        } catch (NoSuchElementException e) {
            System.out.println("Caught: " + e.getMessage());
        }
    }
}
```
*Actual output (Java 21):*

```text
Page: /web/index.php/dashboard/index
Breadcrumb: Dashboard
open /web/index.php/auth/login
type input[name=username] = Admin
type input[name=password] = ***
click button[type=submit]
Caught: Not on the page: input[name=username] (page: /web/index.php/dashboard/index)
```

Notice three details, because we will reuse them:

- **`switch` as an expression (Java 14+)** with several labels on the same branch: `case USER, PASS, SUBMIT -> onLogin;`. The labels must be compile-time constants, which is why the selectors are `static final String` initialised with literals.
- **The password shows up as `***` in the log.** It is a hygiene rule we will meet again in Allure (Session 8): never leave credentials in reports or in CI logs.
- **`requireVisible`** imitates the behaviour of a real browser: you can't type into a field that is not on the current page.

### 2.3 The same contract in Kotlin 2.0

In Kotlin the contract and the simulation look more compact, mainly thanks to `when`, the `in` operator for strings and properties with `private set`.

```kotlin
/** The minimal contract our Page Objects need. */
interface UiDriver {
    fun open(path: String)
    fun type(locator: String, text: String)
    fun click(locator: String)
    fun text(locator: String): String?
    fun isVisible(locator: String): Boolean
    val currentPath: String
}

/** A "pocket" OrangeHRM 5.9.1: the same selectors as the real site, no browser. */
class FakeOrangeHrm : UiDriver {
    companion object {
        const val USER = "input[name=username]"
        const val PASS = "input[name=password]"
        const val SUBMIT = "button[type=submit]"
        const val ERROR = ".oxd-alert-content-text"
        const val CRUMB = "h6.oxd-topbar-header-breadcrumb-module"
        const val MENU_PIM = "a[href$='/pim/viewPimModule']"
        const val RECORDS = "//span[contains(normalize-space(.), 'Record')]"
        const val LOGIN = "/web/index.php/auth/login"
    }

    private val fields = mutableMapOf<String, String>()
    private var error: String? = null
    val log = mutableListOf<String>()
    override var currentPath = LOGIN
        private set

    override fun open(path: String) {
        currentPath = path; error = null; fields.clear()
        log += "open $path"
    }
    override fun type(locator: String, text: String) {
        requireVisible(locator)
        fields[locator] = text
        log += "type $locator = ${if (locator == PASS) "***" else text}"
    }
    override fun click(locator: String) {
        requireVisible(locator)
        log += "click $locator"
        when (locator) {
            SUBMIT -> if (fields[USER] == "Admin" && fields[PASS] == "admin123")
                          currentPath = "/web/index.php/dashboard/index"
                      else error = "Invalid credentials"
            MENU_PIM -> currentPath = "/web/index.php/pim/viewEmployeeList"
        }
    }
    override fun text(locator: String): String? {
        requireVisible(locator)
        return when (locator) {
            ERROR -> error
            CRUMB -> if ("/dashboard/" in currentPath) "Dashboard" else "PIM"
            RECORDS -> "(120) Records Found"
            else -> fields[locator] ?: ""
        }
    }
    override fun isVisible(locator: String): Boolean {
        val onLogin = currentPath == LOGIN
        return when (locator) {
            USER, PASS, SUBMIT -> onLogin
            ERROR -> onLogin && error != null
            CRUMB, MENU_PIM -> !onLogin
            RECORDS -> "/pim/" in currentPath
            else -> false
        }
    }
    private fun requireVisible(locator: String) {
        if (!isVisible(locator))
            throw NoSuchElementException("Not on the page: $locator (page: $currentPath)")
    }
}

fun main() {
    val app = FakeOrangeHrm()
    app.open(FakeOrangeHrm.LOGIN)
    app.type(FakeOrangeHrm.USER, "Admin")
    app.type(FakeOrangeHrm.PASS, "admin123")
    app.click(FakeOrangeHrm.SUBMIT)
    println("Page: ${app.currentPath}")
    println("Breadcrumb: ${app.text(FakeOrangeHrm.CRUMB)}")
    app.log.forEach(::println)
    runCatching { app.type(FakeOrangeHrm.USER, "Admin") }   // we are no longer on login!
        .onFailure { println("Caught: ${it.message}") }
}
```
*Actual output (Kotlin 2.0.21):*

```text
Page: /web/index.php/dashboard/index
Breadcrumb: Dashboard
open /web/index.php/auth/login
type input[name=username] = Admin
type input[name=password] = ***
click button[type=submit]
Caught: Not on the page: input[name=username] (page: /web/index.php/dashboard/index)
```

#### ⚔️ Compare Java vs. Kotlin

| Aspect | ☕ Java 21 | 🟣 Kotlin 2.0 | What it means for tests |
|---|---|---|---|
| Constants for selectors | `static final String` | `const val` in a `companion object` | Both are compile-time constants, so they can be used as labels in `switch` / `when`. |
| Branching | `switch` as an expression, `case A, B ->` | `when` (expression or statement) | `when` can also assign values in its branches, with no `break`. |
| Property readable from outside, writable only from inside | getter + private field | `override var currentPath ... private set` | In Kotlin the interface declares a `val`, the class implements it with a `var` and a private setter. |
| Working with `null` | `getOrDefault`, manual checks | `?:` (Elvis), the type `String?` | Kotlin forces you to decide what happens when the text is missing. |
| Exceptions in the demo | `try / catch` | `runCatching { }.onFailure { }` | Both are correct; `runCatching` is handy in short scripts. |
| Non-empty lines of code (the `FakeOrangeHrm` class) | 57 | 59 | Here Kotlin gains nothing: the logic dominates, and `when` with multi-line branches takes space. The real difference shows in the Page Objects (Chapter 4). |

> 💡 Did you know? A *fake* (like `FakeOrangeHrm`) is not the same as a *mock*. A mock checks **interactions** ("was `click` called once?"), a fake is a simplified but **working** implementation of a dependency. Martin Fowler describes the difference in the article "Mocks Aren't Stubs" (2007). For Page Objects a fake is usually more useful: it tells you whether the page behaves correctly, not just whether you called the methods in the "right" order.

### 2.4 What the simulation can NOT do

A fake is a tool for learning and for testing logic quickly, not a replacement for the browser. `FakeOrangeHrm` knows nothing about JavaScript, animations, slow AJAX requests, modal windows or CSS that hides a button. That is exactly where most real problems of UI tests appear, and Chapters 3, 5 and 6 deal with them. The rule we use in the course: **the logic of Page Objects is checked on the fake, the behaviour of the application is checked in the browser.** In Session 8 we put both levels into the same CI pipeline.

#### 🕵️ The Tester's Eye: a fake that lies is worse than no fake

A fake is only valuable if it faithfully imitates the real application in the things you test. If `FakeOrangeHrm` accepted any password, the "invalid login" tests would pass on the fake and fail in the browser, and the team would start ignoring either the fake or the tests. That is why I checked every selector and every message ("Invalid credentials") live before putting them into the simulation, and why the simulation throws an exception for unknown selectors. When the real application changes, you update the fake **first**, then the Page Objects.

#### 🧪 Reflection exercise

Add (on paper or in the editor) a `pressKey(String locator, String key)` method to the `UiDriver` contract. What do you have to change in `FakeOrangeHrm`? And in the two real adapters? What does that tell you about how small a contract should be?

---


---

### ⚡ Mini-Lab Ch. 2: Dashboard URL Check (isDashboardUrl)

<JavaKotlinCompiler
  challenge-id="jvm-s7-ch2"
  :title="jvm_s7_ch2_title"
  :description="jvm_s7_ch2_description"
  :initial-java="jvm_s7_ch2_initialJava"
  :initial-kotlin="jvm_s7_ch2_initialKotlin"
  :java-solution="jvm_s7_ch2_javaSolution"
  :kotlin-solution="jvm_s7_ch2_kotlinSolution"
  :hint="jvm_s7_ch2_hint"
  :test-cases="jvm_s7_ch2_tests"
/>

---

## **Chapter 3: Page Objects in Java with Selenium 4 ☕**

**🧠 Perspective**

In Session 4 we built a `BasePage` → concrete pages hierarchy and discussed when inheritance is worth it and when composition is. In Session 3 we wrote a *retry* mechanism for unstable actions. Now we put both to work: a small base class with everything the pages have in common, and concrete pages that speak the user's language. First we write the pages on top of the `UiDriver` contract and run them on the JVM. Then we write the same pages directly with Selenium 4, the way you will find them in most Java projects in the industry.

### 3.1 The first three Page Objects, run on a real JVM

The code below uses `UiDriver` and `FakeOrangeHrm` from section 2.2. To avoid repeating 70 lines in every example, I left them only in the full file in the ZIP archive; the compiler receives them exactly as in 2.2.

```java
// Uses UiDriver and FakeOrangeHrm from section 2.2 (the full file is in the ZIP).

/** What all pages have in common: the driver and the check that the page has loaded. */
abstract class BasePage {
    protected final UiDriver driver;
    protected BasePage(UiDriver driver) { this.driver = driver; }

    /** Each page knows how to tell that it has loaded. */
    protected abstract boolean isLoaded();

    protected void ensureLoaded() {
        if (!isLoaded())
            throw new IllegalStateException(getClass().getSimpleName()
                + " did not load (current page: " + driver.currentPath() + ")");
    }
}

class LoginPage extends BasePage {
    private static final String PATH = "/web/index.php/auth/login";
    private static final String USERNAME = "input[name=username]";
    private static final String PASSWORD = "input[name=password]";
    private static final String SUBMIT = "button[type=submit]";
    private static final String ERROR = ".oxd-alert-content-text";

    LoginPage(UiDriver driver) { super(driver); }

    LoginPage open() { driver.open(PATH); ensureLoaded(); return this; }

    DashboardPage loginAs(String user, String password) {
        submit(user, password);
        return new DashboardPage(driver);
    }

    LoginPage loginExpectingError(String user, String password) {
        submit(user, password);
        return this;
    }

    String errorMessage() {
        return driver.isVisible(ERROR) ? driver.text(ERROR) : null;
    }

    private void submit(String user, String password) {
        driver.type(USERNAME, user);
        driver.type(PASSWORD, password);
        driver.click(SUBMIT);
    }

    @Override protected boolean isLoaded() { return driver.isVisible(USERNAME); }
}

class DashboardPage extends BasePage {
    private static final String BREADCRUMB = "h6.oxd-topbar-header-breadcrumb-module";
    private static final String MENU_PIM = "a[href$='/pim/viewPimModule']";

    DashboardPage(UiDriver driver) { super(driver); ensureLoaded(); }

    String title() { return driver.text(BREADCRUMB); }

    PimPage openPim() { driver.click(MENU_PIM); return new PimPage(driver); }

    @Override protected boolean isLoaded() { return driver.isVisible(BREADCRUMB); }
}

class PimPage extends BasePage {
    private static final String RECORDS = "//span[contains(normalize-space(.), 'Record')]";

    PimPage(UiDriver driver) { super(driver); ensureLoaded(); }

    /** "(120) Records Found" -> 120 */
    int recordCount() {
        String t = driver.text(RECORDS);
        return Integer.parseInt(t.substring(t.indexOf('(') + 1, t.indexOf(')')));
    }

    @Override protected boolean isLoaded() { return driver.isVisible(RECORDS); }
}

class Main {
    public static void main(String[] args) {
        // Scenario 1: valid login -> Dashboard -> PIM
        DashboardPage dashboard = new LoginPage(new FakeOrangeHrm())
            .open()
            .loginAs("Admin", "admin123");
        System.out.println("Title after login: " + dashboard.title());
        System.out.println("Employees in PIM: " + dashboard.openPim().recordCount());

        // Scenario 2: wrong password -> we stay on login, with an error message
        LoginPage login = new LoginPage(new FakeOrangeHrm())
            .open()
            .loginExpectingError("Admin", "wrong");
        System.out.println("Error message: " + login.errorMessage());

        // Scenario 3: loginAs with a wrong password -> we find out at once, with a clear message
        try {
            new LoginPage(new FakeOrangeHrm()).open().loginAs("Admin", "wrong");
        } catch (IllegalStateException e) {
            System.out.println("Caught: " + e.getMessage());
        }
    }
}
```
*Actual output (Java 21):*

```text
Title after login: Dashboard
Employees in PIM: 120
Error message: Invalid credentials
Caught: DashboardPage did not load (current page: /web/index.php/auth/login)
```

Look at how scenario 1 reads: `open()`, `loginAs(...)`, `openPim()`, `recordCount()`. There is no selector in `main`. Then look at scenario 3: if someone calls `loginAs` with a wrong password, the test does not fail later, mysteriously, at "can't find the PIM menu", but **immediately**, with a message that says exactly what happened: the Dashboard did not load, and we are still on the login page. That is what `ensureLoaded()` in the constructor does.

![Fig. 5 — Fluent navigation: every action returns the next page](/images/sessions/java-kotlin-for-testing/jk_s7_en/fig05_fluent_navigation.png)

*Fig. 5 — Fluent navigation between Page Objects:*

- **`loginAs(...)`** returns `DashboardPage`, **`loginExpectingError(...)`** returns `LoginPage` again. Two methods with different intents, not a single `login()` with a hidden `boolean`.
- **The return type is documentation**: the IDE only shows you the methods that make sense on the current page. You can't call `openPim()` on the login page, because it doesn't compile.
- **The constructor checks loading**: if navigation failed, you find out in the step that failed, not three steps later.

### 3.2 The same page with Selenium 4: `By` locators and explicit waits

Now we write `LoginPage` exactly as it looks in a real project with Selenium 4.54, in the framework's `java-tests` module (package `eu.qualiadept.jvm.s7.selenium`). The code uses classes from the Selenium library, so it can't run on the course's compiler server; I checked it against the official documentation, and you will find it, ready to run with Maven, in the ZIP archive.

```java
package eu.qualiadept.jvm.s7.selenium;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.time.Duration;

public class LoginPage {
    private static final By USERNAME = By.name("username");
    private static final By PASSWORD = By.name("password");
    private static final By SUBMIT = By.cssSelector("button[type='submit']");
    private static final By ERROR = By.cssSelector(".oxd-alert-content-text");

    private final WebDriver driver;
    private final WebDriverWait wait;

    public LoginPage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(10));
    }

    public LoginPage open(String baseUrl) {
        driver.get(baseUrl + "/web/index.php/auth/login");
        wait.until(ExpectedConditions.visibilityOfElementLocated(USERNAME));
        return this;
    }

    public DashboardPage loginAs(String user, String password) {
        submit(user, password);
        return new DashboardPage(driver);   // the constructor waits for the breadcrumb
    }

    public LoginPage loginExpectingError(String user, String password) {
        submit(user, password);
        wait.until(ExpectedConditions.visibilityOfElementLocated(ERROR));
        return this;
    }

    public String errorMessage() {
        return driver.findElement(ERROR).getText();
    }

    private void submit(String user, String password) {
        type(USERNAME, user);
        type(PASSWORD, password);
        wait.until(ExpectedConditions.elementToBeClickable(SUBMIT)).click();
    }

    private void type(By locator, String text) {
        WebElement field = wait.until(ExpectedConditions.elementToBeClickable(locator));
        field.clear();
        field.sendKeys(text);
    }
}
```

```java
package eu.qualiadept.jvm.s7.selenium;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.time.Duration;

public class DashboardPage {
    private static final By BREADCRUMB = By.cssSelector("h6.oxd-topbar-header-breadcrumb-module");
    private static final By MENU_PIM = By.cssSelector("a[href$='/pim/viewPimModule']");

    private final WebDriver driver;
    private final WebDriverWait wait;

    public DashboardPage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(10));
        wait.until(ExpectedConditions.textToBePresentInElementLocated(BREADCRUMB, "Dashboard"));
    }

    public String title() {
        return driver.findElement(BREADCRUMB).getText();
    }

    public PimPage openPim() {
        wait.until(ExpectedConditions.elementToBeClickable(MENU_PIM)).click();
        return new PimPage(driver);
    }
}
```

A few decisions, explained one by one:

- **`By` as `private static final`**. The locator is a *description* of how to search, not the element found. It can be a constant, it can be reused as often as you like and it doesn't "expire" when the page re-renders.
- **A `WebDriverWait` in each page, with 10 seconds**. The time is a compromise. Too short gives unstable tests on a busy CI, too long makes a genuinely failed test waste minutes. In Session 8 we move it into configuration.
- **`elementToBeClickable` before `clear()`/`sendKeys()`**. A field can exist in the DOM but be covered by a loading overlay. We wait until it can receive interaction, not just until it exists.
- **The `DashboardPage` constructor waits for the text "Dashboard"** in the breadcrumb. It is the equivalent of `ensureLoaded()` in the simulation.

### 3.3 `@FindBy` and `PageFactory`: convenient, but handle with care

Selenium for Java offers one more style, very common in older tutorials: `WebElement` fields annotated with `@FindBy` and initialised by `PageFactory`.

```java
package eu.qualiadept.jvm.s7.selenium;

import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;
import org.openqa.selenium.support.pagefactory.AjaxElementLocatorFactory;

public class LoginPageFactoryStyle {
    @FindBy(name = "username") private WebElement username;
    @FindBy(name = "password") private WebElement password;
    @FindBy(css = "button[type='submit']") private WebElement submit;
    @FindBy(css = ".oxd-alert-content-text") private WebElement error;

    public LoginPageFactoryStyle(WebDriver driver) {
        // Each field becomes a proxy: the element is looked up only on first use,
        // retrying for at most 10 seconds.
        PageFactory.initElements(new AjaxElementLocatorFactory(driver, 10), this);
    }

    public void loginAs(String user, String pass) {
        username.sendKeys(user);
        password.sendKeys(pass);
        submit.click();
    }

    public String errorMessage() {
        return error.getText();
    }
}
```

It looks elegant and it is short. What actually happens: `initElements` doesn't look anything up at the moment of the call, it puts a dynamic **proxy** into each field. Only when you call `username.sendKeys(...)` does the proxy look for the element (with `AjaxElementLocatorFactory`, retrying for up to 10 seconds).

| Criterion | `By` locators + `WebDriverWait` | `@FindBy` + `PageFactory` |
|---|---|---|
| Where the lookup logic lives | explicit, in the method | hidden in the proxy |
| Waiting on conditions (clickable, text) | yes, any `ExpectedConditions` | only "the element exists", via the factory |
| Re-rendered elements (SPAs, Vue, React) | looked up again on every call | the proxy can keep a stale reference if you use `@CacheLookup` |
| Use with Kotlin | natural | needs `lateinit var` and field annotations |
| Status in the Selenium documentation (December 2026) | the style used in the current docs | described in the "Legacy / Selenium 2" section |

Our recommendation: **use `By` locators for new code** and recognise `PageFactory` when you meet it in existing projects. It is not wrong, it is not "forbidden" and it doesn't need to be rewritten overnight. But in a modern application such as OrangeHRM 5 (built with Vue), elements are often destroyed and recreated, and explicit control over lookup and waiting saves you from many `StaleElementReferenceException`s. Simon Stewart, the creator of WebDriver and of `PageFactory`, has said publicly himself, at a Selenium conference, that he no longer recommends using it.

#### 🕵️ The Tester's Eye: `StaleElementReferenceException` is not "a Selenium bug"

The exception appears when you hold a reference to a `WebElement` found earlier, and in the meantime the page has replaced that element in the DOM (a re-render after a filter, a pagination, a validation). The element looks the same on screen, but it is another object. In OrangeHRM it typically happens in PIM: you look up a table row, press "Search" and the table is rebuilt. Tests that keep `WebElement`s in fields (with `@CacheLookup`, in saved lists or in test variables) fail intermittently. The remedy is not a `try/catch` with a blind retry, but keeping the **locator** and looking the element up again after waiting for the right condition.

### 3.4 Waits: `Thread.sleep`, implicit, explicit

In QA Manual (Session 7) and in Python (Session 9) we discussed why `sleep` is the enemy of stable suites. In short, for Java:

```java
// ❌ 1. Fixed sleep: slow when the application is fast, not enough when it is slow
Thread.sleep(3000);

// ⚠️ 2. Implicit wait: applies to EVERY findElement lookup, for the whole session
driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(5));

// ✅ 3. Explicit wait: you wait for a specific condition, for a specific element
new WebDriverWait(driver, Duration.ofSeconds(10))
    .until(ExpectedConditions.visibilityOfElementLocated(By.cssSelector(".oxd-alert-content-text")));
```

![Fig. 6 — Three ways to wait for the same error message](/images/sessions/java-kotlin-for-testing/jk_s7_en/fig06_waits_timeline.png)

*Fig. 6 — Three ways to wait for the "Invalid credentials" message:*

- **`Thread.sleep(3000)`**: the test waits 3 seconds even if the message appeared after 0.4 seconds. On a slow CI, where the message appears after 3.5 seconds, the test fails.
- **The implicit wait**: the driver applies it to every lookup. It looks convenient, but it makes "the element does NOT exist" checks take the full waiting time every time.
- **The explicit wait**: the test continues as soon as the condition is met and fails, with a clear message, only after the maximum time.
- **The rule in the Selenium documentation**: don't mix implicit and explicit waits. The documentation even gives the example of a 10-second implicit wait and a 15-second explicit wait that can produce a timeout only after 20 seconds.

The logic of an explicit wait is simple: you check the condition, if it is not met you sleep a little and retry, until the time runs out. We write it ourselves, with a simulated clock so that it is deterministic, and we will reuse it in challenge 3. This way you see that there is nothing magic in `WebDriverWait`.

```java
import java.util.function.BooleanSupplier;

/** A clock we control: "sleeping" only moves time forward. */
class FakeClock {
    long nowMs = 0;
    void sleep(long ms) { nowMs += ms; }
}

class Main {
    /** Waits until the condition becomes true; returns the moment (ms) or -1 on timeout. */
    static long waitUntil(BooleanSupplier condition, long timeoutMs, long pollMs, FakeClock clock) {
        long start = clock.nowMs;
        while (true) {
            if (condition.getAsBoolean()) return clock.nowMs - start;
            if (clock.nowMs - start >= timeoutMs) return -1;
            clock.sleep(pollMs);
        }
    }

    public static void main(String[] args) {
        FakeClock clock = new FakeClock();
        long appearsAt = 1300;   // the message appears after 1.3 s
        long t = waitUntil(() -> clock.nowMs >= appearsAt, 10_000, 250, clock);
        System.out.println("The message appeared after " + t + " ms (sleep(3000) would have wasted " + (3000 - t) + " ms)");

        FakeClock clock2 = new FakeClock();
        long never = waitUntil(() -> false, 2_000, 500, clock2);
        System.out.println("Element that never appears: " + never + " (time spent: " + clock2.nowMs + " ms)");
    }
}
```
*Actual output (Java 21):*

```text
The message appeared after 1500 ms (sleep(3000) would have wasted 1500 ms)
Element that never appears: -1 (time spent: 2000 ms)
```

Notice that the first result is 1500 milliseconds, not 1300: the check runs every 250 ms, so the condition becomes visible at the first check after 1300. `WebDriverWait` has a default polling interval of 500 ms, which you can change with `pollingEvery(...)`.

### 3.5 The Selenium adapter for the `UiDriver` contract

For Page Objects written on top of `UiDriver` to run in the browser too, we need an adapter. It is the only place in the framework that knows about `WebDriverWait`:

```java
package eu.qualiadept.jvm.s7.selenium;

import eu.qualiadept.jvm.s7.core.UiDriver;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.time.Duration;

/** Translates our contract into Selenium calls, with explicit waits everywhere. */
public class SeleniumUiDriver implements UiDriver {
    private final WebDriver driver;
    private final WebDriverWait wait;
    private final String baseUrl;

    public SeleniumUiDriver(WebDriver driver, String baseUrl, Duration timeout) {
        this.driver = driver;
        this.baseUrl = baseUrl;
        this.wait = new WebDriverWait(driver, timeout);
    }

    private static By by(String locator) {
        return locator.startsWith("//") ? By.xpath(locator) : By.cssSelector(locator);
    }

    @Override public void open(String path) { driver.get(baseUrl + path); }

    @Override public void type(String locator, String text) {
        var field = wait.until(ExpectedConditions.elementToBeClickable(by(locator)));
        field.clear();
        field.sendKeys(text);
    }

    @Override public void click(String locator) {
        wait.until(ExpectedConditions.elementToBeClickable(by(locator))).click();
    }

    @Override public String text(String locator) {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(by(locator))).getText();
    }

    @Override public boolean isVisible(String locator) {
        return !driver.findElements(by(locator)).isEmpty()
            && driver.findElement(by(locator)).isDisplayed();
    }

    @Override public String currentPath() {
        return java.net.URI.create(driver.getCurrentUrl()).getPath();
    }
}
```

The `startsWith("//")` convention (XPath if it starts with two slashes, CSS otherwise) is simple and enough for the course. In a large project you can use a small `Locator` type with an explicit strategy.

### 3.6 The JUnit 5 test that uses the pages

The final test looks like this. Notice how little it knows about HTML: zero selectors, zero waits.

```java
package eu.qualiadept.jvm.s7.selenium;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;

import static org.junit.jupiter.api.Assertions.assertEquals;

@Tag("ui")
class LoginTest {
    private static final String BASE_URL = "https://opensource-demo.orangehrmlive.com";
    private WebDriver driver;

    @BeforeEach
    void startBrowser() {
        ChromeOptions options = new ChromeOptions();
        options.addArguments("--headless=new", "--window-size=1366,900");
        driver = new ChromeDriver(options);   // Selenium Manager finds chromedriver on its own
    }

    @AfterEach
    void stopBrowser() {
        if (driver != null) driver.quit();
    }

    @Test
    @DisplayName("The admin logs in and lands on the Dashboard")
    void adminCanLogIn() {
        DashboardPage dashboard = new LoginPage(driver).open(BASE_URL).loginAs("Admin", "admin123");
        assertEquals("Dashboard", dashboard.title());
    }

    @Test
    @DisplayName("A wrong password shows \"Invalid credentials\"")
    void wrongPasswordShowsError() {
        LoginPage login = new LoginPage(driver).open(BASE_URL).loginExpectingError("Admin", "wrong");
        assertEquals("Invalid credentials", login.errorMessage());
    }
}
```

#### 💡 QualiAdept Analogy: "The remote control with labelled buttons"

Selenium WebDriver is, literally, a remote control: the W3C WebDriver protocol sends commands ("press here", "type this") to a browser that is sometimes on another computer. Without Page Objects, every test holds a universal remote with 200 unmarked buttons and has to know by heart which one does what. A Page Object is the simplified remote, with four big labelled buttons: "Log in", "Open PIM", "Search employee", "Log out". What each button does "behind the scenes" can change. The label stays.

![Photo 2 — A TV remote control](/images/sessions/java-kotlin-for-testing/photos/jk_s7_remote.jpg)

*Photo 2 — WebDriver is a remote control for the browser, and a Page Object puts clear labels on its buttons. Source: Raimond Spekking, Wikimedia Commons, licence CC BY-SA 4.0*

#### 🧪 Reflection exercise

In `LoginPage` (the Selenium version) we have two methods, `loginAs` and `loginExpectingError`. A colleague proposes a single one: `login(user, pass, boolean expectSuccess)`. Write two arguments for the two-method version and one for your colleague's version. Then think: what type would his method return?

---


---

### ⚡ Mini-Lab Ch. 3: data-testid Selector Builder (buildDataTestIdSelector)

<JavaKotlinCompiler
  challenge-id="jvm-s7-ch3"
  :title="jvm_s7_ch3_title"
  :description="jvm_s7_ch3_description"
  :initial-java="jvm_s7_ch3_initialJava"
  :initial-kotlin="jvm_s7_ch3_initialKotlin"
  :java-solution="jvm_s7_ch3_javaSolution"
  :kotlin-solution="jvm_s7_ch3_kotlinSolution"
  :hint="jvm_s7_ch3_hint"
  :test-cases="jvm_s7_ch3_tests"
/>

---

## **Chapter 4: Page Objects in Kotlin – `by lazy`, properties and a DSL 🟣**

**🧠 Perspective**

In Session 3 we saw functions with default and named parameters and the first *extension functions*. In Session 4 we saw `data class`, `object` and Kotlin properties. Now we combine them to write Page Objects that read almost like a manual test case from QA Manual. Kotlin runs on the same JVM and uses the same Selenium and Playwright libraries as Java. The difference is only in how much glue code you have to write and how clearly the intent shows.

### 4.1 The same pages, in Kotlin

```kotlin
// Uses UiDriver and FakeOrangeHrm from section 2.3 (the full file is in the ZIP).

abstract class BasePage(protected val driver: UiDriver) {
    protected abstract val isLoaded: Boolean
    protected fun ensureLoaded() =
        check(isLoaded) { "${this::class.simpleName} did not load (current page: ${driver.currentPath})" }
}

class LoginPage(driver: UiDriver) : BasePage(driver) {
    private companion object {
        const val PATH = "/web/index.php/auth/login"
        const val USERNAME = "input[name=username]"
        const val PASSWORD = "input[name=password]"
        const val SUBMIT = "button[type=submit]"
        const val ERROR = ".oxd-alert-content-text"
    }

    override val isLoaded get() = driver.isVisible(USERNAME)
    val errorMessage: String? get() = if (driver.isVisible(ERROR)) driver.text(ERROR) else null

    fun open() = apply { driver.open(PATH); ensureLoaded() }
    fun loginAs(user: String, password: String) = submit(user, password).let { DashboardPage(driver) }
    fun loginExpectingError(user: String, password: String) = apply { submit(user, password) }

    private fun submit(user: String, password: String) {
        driver.type(USERNAME, user)
        driver.type(PASSWORD, password)
        driver.click(SUBMIT)
    }
}

class DashboardPage(driver: UiDriver) : BasePage(driver) {
    private companion object {
        const val BREADCRUMB = "h6.oxd-topbar-header-breadcrumb-module"
        const val MENU_PIM = "a[href$='/pim/viewPimModule']"
    }
    init { ensureLoaded() }

    override val isLoaded get() = driver.isVisible(BREADCRUMB)
    val title get() = driver.text(BREADCRUMB)
    fun openPim() = driver.click(MENU_PIM).let { PimPage(driver) }
}

class PimPage(driver: UiDriver) : BasePage(driver) {
    private companion object { const val RECORDS = "//span[contains(normalize-space(.), 'Record')]" }
    init { ensureLoaded() }

    override val isLoaded get() = driver.isVisible(RECORDS)
    /** "(120) Records Found" -> 120 */
    val recordCount get() = driver.text(RECORDS)!!.substringAfter('(').substringBefore(')').toInt()
}

fun main() {
    val dashboard = LoginPage(FakeOrangeHrm()).open().loginAs("Admin", "admin123")
    println("Title after login: ${dashboard.title}")
    println("Employees in PIM: ${dashboard.openPim().recordCount}")

    val login = LoginPage(FakeOrangeHrm()).open().loginExpectingError("Admin", "wrong")
    println("Error message: ${login.errorMessage}")

    runCatching { LoginPage(FakeOrangeHrm()).open().loginAs("Admin", "wrong") }
        .onFailure { println("Caught: ${it.message}") }
}
```
*Actual output (Kotlin 2.0.21):*

```text
Title after login: Dashboard
Employees in PIM: 120
Error message: Invalid credentials
Caught: DashboardPage did not load (current page: /web/index.php/auth/login)
```

The output is identical to the Java one, with a single difference: the exception is an `IllegalStateException` thrown by the standard function `check(...)`, which does exactly what `ensureLoaded()` did in Java, in a single line.

What is worth noting in the Kotlin version:

- **Properties instead of "getter" methods**: `dashboard.title`, `login.errorMessage`, `pim.recordCount`. They read as information about the page, not as actions.
- **`apply { ... }`** returns the object it was called on, so `open()` and `loginExpectingError()` are fluent without `return this`.
- **`let { DashboardPage(driver) }`** turns the result (here `Unit`) into the next page, in a single expression.
- **`private companion object`** keeps the selectors private and constant, just like `private static final` in Java.
- **`substringAfter('(')` / `substringBefore(')')`** make parsing the text "(120) Records Found" much more readable than `indexOf` + `substring`.

### 4.2 `by lazy`: initialisation on first use

In Kotlin, a property declared `by lazy { ... }` is computed **only once, on first access**, and the result is kept. In Page Objects it is useful for objects that are expensive or that must be created only after the page exists: a `WebDriverWait`, the next page, a configuration read from a file.

```kotlin
class Report {
    init { println("1. Creating the Report object (cheap)") }

    val expensiveSummary: String by lazy {
        println("3. Computing the summary (expensive), only once")
        "42 tests, 40 passed"
    }
}

fun main() {
    val report = Report()
    println("2. The object exists, but the summary has not been computed yet")
    println("4. First read: ${report.expensiveSummary}")
    println("5. Second read: ${report.expensiveSummary}")
}
```
*Actual output (Kotlin 2.0.21):*

```text
1. Creating the Report object (cheap)
2. The object exists, but the summary has not been computed yet
3. Computing the summary (expensive), only once
4. First read: 42 tests, 40 passed
5. Second read: 42 tests, 40 passed
```

![Fig. 7 — The life cycle of a `by lazy` property](/images/sessions/java-kotlin-for-testing/jk_s7_en/fig07_lazy_lifecycle.png)

*Fig. 7 — The life cycle of a `by lazy` property:*

- **When the object is constructed** nothing happens: the `lazy { ... }` block is only stored.
- **On first access** the block runs and the result is saved. By default the initialisation is synchronised, so it is safe even with access from several threads.
- **On later accesses** the saved value is returned, without running the block again.
- **In Page Objects**: good for `WebDriverWait`, for the next page or for configuration data; **dangerous** for `WebElement`s on pages that re-render (see "The Tester's Eye" below).

![Photo 3 — A sloth in a tree](/images/sessions/java-kotlin-for-testing/photos/jk_s7_sloth.jpg)

*Photo 3 — The sloth does nothing until it is absolutely necessary, and then it remembers the result. That is exactly how `by lazy` works. Source: Vertebrate Zoology Curator, Wikimedia Commons, licence CC0*

#### 🕵️ The Tester's Eye: `by lazy` for a `WebElement` is a `@CacheLookup` in disguise

A colleague writes `val searchButton: WebElement by lazy { driver.findElement(By.cssSelector("button[type='submit']")) }` and is pleased that the element is looked up "only once". On the OrangeHRM PIM page, after the first "Search", the form can be re-rendered by Vue. The second click uses the old reference and you get `StaleElementReferenceException`, intermittently, especially on CI. Our rule: **`by lazy` for stable objects (waits, pages, configuration), never for a `WebElement`**. For elements, keep the locator (`By`, or `Locator` in Playwright) and look it up again for every action.

### 4.3 A small DSL for scenarios that read like a test case

Kotlin allows functions that take a lambda **with a receiver** (`LoginForm.() -> Unit`). Inside the lambda, `this` is the receiver object, so you can write `username = "Admin"` without a prefix. That is how DSLs (small, specialised languages) are built, which you will meet in Kotest, Ktor or the Gradle Kotlin DSL.

```kotlin
// Uses UiDriver and FakeOrangeHrm from section 2.3 (the full file is in the ZIP).

/** The login form data, filled in inside the DSL. */
class LoginForm {
    var username = ""
    var password = ""
}

/** The DSL entry point: a "robot" that knows how to work with OrangeHRM. */
class OrangeHrmRobot(private val driver: UiDriver) {
    val steps = mutableListOf<String>()

    fun login(block: LoginForm.() -> Unit) {
        val form = LoginForm().apply(block)
        driver.open(FakeOrangeHrm.LOGIN)
        driver.type(FakeOrangeHrm.USER, form.username)
        driver.type(FakeOrangeHrm.PASS, form.password)
        driver.click(FakeOrangeHrm.SUBMIT)
        steps += "log in as ${form.username}"
    }

    fun openPim() {
        driver.click(FakeOrangeHrm.MENU_PIM)
        steps += "open PIM"
    }

    infix fun shouldSeeBreadcrumb(expected: String) {
        val actual = driver.text(FakeOrangeHrm.CRUMB)
        check(actual == expected) { "Breadcrumb: expected \"$expected\", found \"$actual\"" }
        steps += "see the breadcrumb \"$actual\""
    }
}

fun orangeHrm(driver: UiDriver, scenario: OrangeHrmRobot.() -> Unit): List<String> =
    OrangeHrmRobot(driver).apply(scenario).steps

fun main() {
    val steps = orangeHrm(FakeOrangeHrm()) {
        login {
            username = "Admin"
            password = "admin123"
        }
        this shouldSeeBreadcrumb "Dashboard"
        openPim()
        this shouldSeeBreadcrumb "PIM"
    }
    steps.forEachIndexed { i, s -> println("${i + 1}. $s") }

    runCatching {
        orangeHrm(FakeOrangeHrm()) {
            login { username = "Admin"; password = "wrong" }
            this shouldSeeBreadcrumb "Dashboard"
        }
    }.onFailure { println("Scenario failed correctly: ${it.message}") }
}
```
*Actual output (Kotlin 2.0.21):*

```text
1. log in as Admin
2. see the breadcrumb "Dashboard"
3. open PIM
4. see the breadcrumb "PIM"
Scenario failed correctly: Not on the page: h6.oxd-topbar-header-breadcrumb-module (page: /web/index.php/auth/login)
```

The scenario in `main` reads almost like the steps of a manual test case: log in as Admin, see Dashboard, open PIM, see PIM. And in the second scenario you notice that the DSL doesn't hide errors: the login page has no breadcrumb, so `driver.text(...)` throws the simulation's exception, with the current page in the message.

> 💡 Did you know? `infix fun` lets you call a single-parameter function without a dot and parentheses: `this shouldSeeBreadcrumb "PIM"`. Kotest uses exactly this mechanism for the `actual shouldBe expected` assertions from Session 5. `infix` functions must be members or extension functions, and inside a lambda with a receiver you need an explicit `this` on the left.

#### 🧪 Reflection exercise

DSLs are pleasant to read, but they can hide too much. Think of a new colleague on the team who sees only `orangeHrm(driver) { login { ... } }`. What information is missing for them to understand why a test failed? How could you keep the readability and still show them the steps? Hint: the `steps` list in the example is a start, and in Session 8 we turn it into Allure steps.

### 4.4 Kotlin with Selenium: the same libraries, less glue code

Kotlin uses the Selenium library for Java directly, with no special adapter. Here is `LoginPage` for the `kotlin-tests` module (package `eu.qualiadept.jvm.s7.selenium`), checked against the Selenium 4.54 documentation:

```kotlin
package eu.qualiadept.jvm.s7.selenium

import org.openqa.selenium.By
import org.openqa.selenium.WebDriver
import org.openqa.selenium.WebElement
import org.openqa.selenium.support.ui.ExpectedConditions
import org.openqa.selenium.support.ui.WebDriverWait
import java.time.Duration

/** A single extension, reused by every page. */
fun WebDriverWait.clickable(locator: By): WebElement =
    until(ExpectedConditions.elementToBeClickable(locator))

class LoginPage(private val driver: WebDriver) {
    private val wait by lazy { WebDriverWait(driver, Duration.ofSeconds(10)) }

    private val username = By.name("username")
    private val password = By.name("password")
    private val submit = By.cssSelector("button[type='submit']")
    private val error = By.cssSelector(".oxd-alert-content-text")

    val errorMessage: String
        get() = wait.until(ExpectedConditions.visibilityOfElementLocated(error)).text

    fun open(baseUrl: String) = apply {
        driver.get("$baseUrl/web/index.php/auth/login")
        wait.until(ExpectedConditions.visibilityOfElementLocated(username))
    }

    fun loginAs(user: String, pass: String): DashboardPage {
        submit(user, pass)
        return DashboardPage(driver)
    }

    fun loginExpectingError(user: String, pass: String) = apply { submit(user, pass) }

    private fun submit(user: String, pass: String) {
        wait.clickable(username).apply { clear(); sendKeys(user) }
        wait.clickable(password).apply { clear(); sendKeys(pass) }
        wait.clickable(submit).click()
    }
}
```

Notice three things. `WebDriverWait` is `by lazy` (a stable object, so it is safe), but the locators are plain `By` values. The extension `WebDriverWait.clickable(...)` is written once and makes every interaction line readable. And `.text` instead of `.getText()`: Kotlin automatically turns Java getters into properties.

![Fig. 8 — The same Page Object, non-empty lines of code](/images/sessions/java-kotlin-for-testing/jk_s7_en/fig08_loc_comparison.png)

*Fig. 8 — How many non-empty lines of code the pages in this chapter have, in the two languages:*

- **The measurement is on the real course code**: `LoginPage`, `DashboardPage` and `PimPage` over `UiDriver` (sections 3.1 and 4.1) and `LoginPage` with Selenium (3.2 and 4.4).
- **Kotlin is shorter mainly thanks to properties, `apply` / `let` and the absence of `return this`.**
- **Shorter doesn't automatically mean better**: a team that only knows Java will read the Java version faster. Choosing the language is a team decision, not a matter of personal style.

#### ⚔️ Compare Java vs. Kotlin

| Construct | ☕ Java 21 | 🟣 Kotlin 2.0 | Recommendation for Page Objects |
|---|---|---|---|
| Fluent method | `LoginPage open() { ...; return this; }` | `fun open() = apply { ... }` | Both good; in Kotlin the noise disappears. |
| Information about the page | `String title()` | `val title get() = ...` | Kotlin properties read naturally in tests. |
| Load check | `if (!isLoaded()) throw new IllegalStateException(...)` | `check(isLoaded) { "..." }` | Same effect, same exception. |
| Deferred initialisation | `null` field + check, or a `Supplier` | `by lazy { ... }` | Only for stable objects, not for elements. |
| Helper reused by every page | method in `BasePage` | extension function | Extensions don't require inheritance. |
| Readable scenarios | fluent methods | DSL with a lambda with receiver | A DSL only if the team understands and maintains it. |

---


---

### ⚡ Mini-Lab Ch. 4: DSL Step Reporter (formatDslStep)

<JavaKotlinCompiler
  challenge-id="jvm-s7-ch4"
  :title="jvm_s7_ch4_title"
  :description="jvm_s7_ch4_description"
  :initial-java="jvm_s7_ch4_initialJava"
  :initial-kotlin="jvm_s7_ch4_initialKotlin"
  :java-solution="jvm_s7_ch4_javaSolution"
  :kotlin-solution="jvm_s7_ch4_kotlinSolution"
  :hint="jvm_s7_ch4_hint"
  :test-cases="jvm_s7_ch4_tests"
/>

---

## **Chapter 5: Playwright for Java – locators that wait on their own 🎭**

**🧠 Perspective**

So far, every Selenium interaction has been preceded by an explicit wait: `elementToBeClickable`, `visibilityOfElementLocated`, `textToBePresentInElementLocated`. It works, but it is a lot of repetitive code. Playwright, released by Microsoft on 31 January 2020, started from the question: "What if every action knew how to wait on its own?". Playwright has an official Java API, and Kotlin uses it directly. At QualiAdept you also met Playwright in the TypeScript course: the concepts here (locators, auto-waiting, assertions that retry) are the same, only the syntax is JVM.

### 5.1 Where the name comes from (and why it matters)

The team that built Playwright came from Google, where it had created **Puppeteer**, the Node.js library for controlling Chrome. A *puppeteer* pulls the strings of a single marionette. A *playwright* writes the whole play, with several actors (Chromium, Firefox, WebKit) and several scenes (isolated browser contexts). The metaphor is even technically accurate: Playwright starts browsers, creates an isolated `BrowserContext` for each test (its own cookies, storage and session, like a fresh profile) and coordinates pages, network requests and events.

![Photo 4 — Marionettes at a puppet theatre in Plön](/images/sessions/java-kotlin-for-testing/photos/jk_s7_marionette.jpg)

*Photo 4 — Puppeteer pulls the strings of a single browser. The WebDriver driver for Firefox is even called Marionette. Source: Jürgen Howaldt, Wikimedia Commons, licence CC BY-SA 2.0 de*

![Photo 5 — Portrait of William Shakespeare](/images/sessions/java-kotlin-for-testing/photos/jk_s7_shakespeare.jpg)

*Photo 5 — Playwright writes the whole play: several browsers, several contexts, one script. Source: attributed to John Taylor, Wikimedia Commons, public domain*

### 5.2 Auto-waiting: what Playwright checks before every action

When you write `page.locator("button[type=submit]").click()`, Playwright doesn't click immediately. It first finds the element and checks, in a loop, a series of **actionability** conditions. Only when all of them are met does it click. If they are not met within the maximum time (30 seconds by default for actions), it throws an error that says exactly which condition was missing.

![Fig. 9 — The automatic checks Playwright makes before a click](/images/sessions/java-kotlin-for-testing/jk_s7_en/fig09_actionability.png)

*Fig. 9 — The actionability checks, according to the Playwright documentation:*

- **Visible**: the element has a size and is not hidden with `visibility:hidden`.
- **Stable**: the element is not moving (it is not in the middle of an animation).
- **Receives Events**: the element is not covered by another one, for example a loading overlay or a cookie banner.
- **Enabled**: the element is not disabled.
- **Editable** (only for `fill`): the field is not `readonly`.
- **For the tester**: almost all the `WebDriverWait`s from Chapter 3 disappear. What remains are only the waits for the *application's* state (for example, "the table has reloaded"), which you express through assertions.

### 5.3 A Page Object with Playwright, in Java

```java
package eu.qualiadept.jvm.s7.playwright;

import com.microsoft.playwright.Locator;
import com.microsoft.playwright.Page;
import com.microsoft.playwright.options.AriaRole;

public class LoginPage {
    private final Page page;
    private final Locator username;
    private final Locator password;
    private final Locator loginButton;
    private final Locator error;

    public LoginPage(Page page) {
        this.page = page;
        this.username = page.locator("input[name='username']");
        this.password = page.locator("input[name='password']");
        this.loginButton = page.getByRole(AriaRole.BUTTON, new Page.GetByRoleOptions().setName("Login"));
        this.error = page.locator(".oxd-alert-content-text");
    }

    public LoginPage open(String baseUrl) {
        page.navigate(baseUrl + "/web/index.php/auth/login");
        return this;
    }

    public DashboardPage loginAs(String user, String pass) {
        username.fill(user);       // waits on its own: visible, enabled, editable
        password.fill(pass);
        loginButton.click();       // waits on its own: visible, stable, receives events, enabled
        return new DashboardPage(page);
    }

    public LoginPage loginExpectingError(String user, String pass) {
        username.fill(user);
        password.fill(pass);
        loginButton.click();
        return this;
    }

    public Locator error() { return error; }
}
```

The essential difference from Selenium: a Playwright `Locator` **is not a found element**, it is a lookup recipe, evaluated again for every action. It is the equivalent of a Selenium `By`, not of a `WebElement`. That is why you can keep it in `final` fields with no risk of a *stale element*.

```java
package eu.qualiadept.jvm.s7.playwright;

import com.microsoft.playwright.Locator;
import com.microsoft.playwright.Page;

public class DashboardPage {
    private final Page page;
    private final Locator breadcrumb;
    private final Locator pimMenu;

    public DashboardPage(Page page) {
        this.page = page;
        this.breadcrumb = page.locator("h6.oxd-topbar-header-breadcrumb-module");
        this.pimMenu = page.locator("a.oxd-main-menu-item", new Page.LocatorOptions().setHasText("PIM"));
    }

    public Locator breadcrumb() { return breadcrumb; }

    public PimPage openPim() {
        pimMenu.click();
        return new PimPage(page);
    }
}
```

### 5.4 Playwright assertions: "web-first", with retries

Playwright for Java comes with its own assertions, in `PlaywrightAssertions`. They **retry** until the condition is true (5 seconds by default), so they replace both the wait and the check:

```java
package eu.qualiadept.jvm.s7.playwright;

import com.microsoft.playwright.Browser;
import com.microsoft.playwright.BrowserContext;
import com.microsoft.playwright.BrowserType;
import com.microsoft.playwright.Page;
import com.microsoft.playwright.Playwright;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

import java.util.regex.Pattern;

import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;

@Tag("ui")
class PlaywrightLoginTest {
    static final String BASE_URL = "https://opensource-demo.orangehrmlive.com";
    static Playwright playwright;
    static Browser browser;
    BrowserContext context;
    Page page;

    @BeforeAll
    static void launchBrowser() {
        playwright = Playwright.create();
        browser = playwright.chromium().launch(new BrowserType.LaunchOptions().setHeadless(true));
    }

    @AfterAll
    static void closeBrowser() { playwright.close(); }

    @BeforeEach
    void newContext() {              // every test gets a clean "profile"
        context = browser.newContext();
        page = context.newPage();
    }

    @AfterEach
    void closeContext() { context.close(); }

    @Test
    void adminCanLogIn() {
        DashboardPage dashboard = new LoginPage(page).open(BASE_URL).loginAs("Admin", "admin123");
        assertThat(page).hasURL(Pattern.compile(".*/dashboard/index"));
        assertThat(dashboard.breadcrumb()).hasText("Dashboard");
    }

    @Test
    void wrongPasswordShowsError() {
        LoginPage login = new LoginPage(page).open(BASE_URL).loginExpectingError("Admin", "wrong");
        assertThat(login.error()).hasText("Invalid credentials");
    }
}
```

Notice how `@BeforeAll` starts the browser only once (slow), while `@BeforeEach` creates a new `BrowserContext` for each test (fast and isolated). It is exactly the separation we discussed in Session 5 for the JUnit life cycle.

> 💡 Did you know? The first Playwright run downloads the browsers (Chromium, Firefox, WebKit) into a local directory. From Maven, the command in the official documentation is `mvn exec:java -e -D exec.mainClass=com.microsoft.playwright.CLI -D exec.args="install --with-deps"`. On a CI runner you run it once per job, and then you can keep the directory in a cache. The details come in Session 8.

#### 🕵️ The Tester's Eye: the assertion that retries vs. the assertion that takes a snapshot

Compare `assertThat(dashboard.breadcrumb()).hasText("Dashboard")` with `assertEquals("Dashboard", dashboard.breadcrumb().textContent())`. Both seem to check the same thing. The first retries for up to 5 seconds, so it passes as soon as the page finishes loading. The second reads the text **once**, at the moment of the call. If Vue hasn't rendered the breadcrumb yet, it reads an empty text and fails. It passes on your laptop and fails on CI "every now and then". With Playwright, use the `PlaywrightAssertions` assertions for everything related to the page, and the JUnit/AssertJ/Kotest ones only for values that have already been read and are stable.

### 5.5 Playwright from Kotlin

Kotlin uses the same Java API, with a few conveniences: `by lazy` for derived locators, `apply` for fluent methods and extension functions for the repetitions in the project.

```kotlin
package eu.qualiadept.jvm.s7.playwright

import com.microsoft.playwright.Locator
import com.microsoft.playwright.Page
import com.microsoft.playwright.options.AriaRole

class LoginPage(private val page: Page) {
    private val username = page.locator("input[name='username']")
    private val password = page.locator("input[name='password']")
    private val loginButton = page.getByRole(AriaRole.BUTTON, Page.GetByRoleOptions().setName("Login"))
    val error: Locator = page.locator(".oxd-alert-content-text")

    fun open(baseUrl: String) = apply { page.navigate("$baseUrl/web/index.php/auth/login") }

    fun loginAs(user: String, pass: String): DashboardPage {
        submit(user, pass)
        return DashboardPage(page)
    }

    fun loginExpectingError(user: String, pass: String) = apply { submit(user, pass) }

    private fun submit(user: String, pass: String) {
        username.fill(user)
        password.fill(pass)
        loginButton.click()
    }
}

class DashboardPage(private val page: Page) {
    val breadcrumb: Locator = page.locator("h6.oxd-topbar-header-breadcrumb-module")
    private val pimMenu by lazy { page.locator("a.oxd-main-menu-item", Page.LocatorOptions().setHasText("PIM")) }

    fun openPim(): PimPage {
        pimMenu.click()
        return PimPage(page)
    }
}

class PimPage(private val page: Page) {
    /** The "Employee Id" field, found by its visible label, not by position. */
    val employeeId: Locator = page.locator(".oxd-input-group")
        .filter(Locator.FilterOptions().setHasText("Employee Id"))
        .locator("input")
    val searchButton: Locator = page.getByRole(AriaRole.BUTTON, Page.GetByRoleOptions().setName("Search"))
    val rows: Locator = page.locator(".oxd-table-card")

    fun searchById(id: String) = apply {
        employeeId.fill(id)
        searchButton.click()
    }
}
```

Here `by lazy` on a `Locator` is safe, unlike a `WebElement` in Selenium: the locator is only the lookup recipe, evaluated again on every `click()`.

### 5.6 Selenium or Playwright? An honest comparison

| Criterion | Selenium 4.54 | Playwright for Java 1.65 |
|---|---|---|
| Standard | W3C WebDriver (plus WebDriver BiDi, being adopted) | not a W3C standard: the Java client talks to a Playwright driver, which uses engine-specific protocols (CDP for Chromium, patched builds for Firefox and WebKit) |
| Browsers | Chrome, Edge, Firefox, Safari, plus grids and cloud providers | Chromium, Firefox, WebKit (builds downloaded by Playwright), plus installed Chrome and Edge |
| Waiting | explicit, written by you (`WebDriverWait`) | automatic for actions, plus assertions that retry |
| Isolation between tests | one browser session per test (slow) or manual clean-up | a new `BrowserContext` per test, fast |
| Network | interception through BiDi (API still evolving) | `page.route(...)`: interception and mocked responses, mature |
| Java ecosystem | huge: Selenide, Serenity, Appium, Grid, years of forum answers | younger, but officially documented for Java |
| Native mobile | yes, through Appium (also the WebDriver protocol) | no (only mobile viewport emulation in the browser) |
| When to choose it | existing suites, Appium, varied real browsers, standards-compliance requirements | new Web projects, dynamic SPA applications, a need for stability and speed |

#### ⚔️ Compare Java vs. Kotlin

| Aspect | ☕ Java + Playwright | 🟣 Kotlin + Playwright |
|---|---|---|
| Call options | `new Page.GetByRoleOptions().setName("Login")` | `Page.GetByRoleOptions().setName("Login")` (no `new`) |
| Locator fields | `private final Locator x;` + assignment in the constructor | `private val x = page.locator(...)`, right at the declaration |
| Fluent methods | `return this;` | `= apply { ... }` |
| Derived locators, rarely used | initialisation in the constructor | `by lazy { ... }` |
| Assertions | `assertThat(locator).hasText(...)` | the same call; you can write an extension `infix fun Locator.shouldHaveText(...)` |

---


---

### ⚡ Mini-Lab Ch. 5: Playwright Auto-Wait Actions (isPlaywrightAutoWaitAction)

<JavaKotlinCompiler
  challenge-id="jvm-s7-ch5"
  :title="jvm_s7_ch5_title"
  :description="jvm_s7_ch5_description"
  :initial-java="jvm_s7_ch5_initialJava"
  :initial-kotlin="jvm_s7_ch5_initialKotlin"
  :java-solution="jvm_s7_ch5_javaSolution"
  :kotlin-solution="jvm_s7_ch5_kotlinSolution"
  :hint="jvm_s7_ch5_hint"
  :test-cases="jvm_s7_ch5_tests"
/>

---

## **Chapter 6: Robust selectors and synchronisation on a real application 🎯**

**🧠 Perspective**

In QA Manual (Session 7) you learned to use Inspect Element and the DevTools console to find an element. In Python (Session 8) we discussed Selenium's locator strategies. Here we turn them into a team policy: a clear hierarchy of selectors, checked on the real application before they reach the Page Objects. A Page Object is no better than the weakest selector in it.

### 6.1 The selector hierarchy

![Fig. 10 — The selector pyramid: from the most robust to the most brittle](/images/sessions/java-kotlin-for-testing/jk_s7_en/fig10_locator_pyramid.png)

*Fig. 10 — The selector pyramid, from top to bottom, from the most robust to the most brittle:*

- **Attributes dedicated to testing** (`data-testid`, `data-qa`): put in by developers specifically for tests. They don't change in a redesign. The best option, if you can negotiate it with the front-end team.
- **Role + accessible name** (`getByRole(BUTTON, "Login")`): stable and, as a bonus, it indirectly checks accessibility.
- **Stable functional attributes** (`name="username"`, `type="submit"`, `href$='/pim/viewPimModule'`): tied to function, not to appearance.
- **Design-system classes** (`.oxd-alert-content-text`, `.oxd-table-card`): acceptable when they are semantic and used across the whole application.
- **Relative XPath, anchored on visible text** (`//label[text()='Employee Id']/ancestor::...//input`): useful when the HTML offers nothing else.
- **Absolute XPath, position indexes, generated classes** (`/html/body/div[2]/...`, `:nth-child(7)`, `data-v-1f99f73c`): to be avoided. They break at the first layout change or the next build.

### 6.2 The OrangeHRM 5.9.1 selectors, checked live

I checked every selector below on the public OrangeHRM demo on 4 December 2026, directly in the browser (the version shown in the page footer: "OrangeHRM OS 5.9.1").

| Page | Element | Selector used in the course | Level in the pyramid |
|---|---|---|---|
| Login | username field | `input[name=username]` | functional attribute |
| Login | password field | `input[name=password]` | functional attribute |
| Login | "Login" button | `button[type=submit]` or the BUTTON role named "Login" | functional / role |
| Login | error message | `.oxd-alert-content-text` ("Invalid credentials") | design system |
| Dashboard | page title | `h6.oxd-topbar-header-breadcrumb-module` | design system |
| Dashboard | PIM menu | `a[href$='/pim/viewPimModule']` | functional attribute |
| Dashboard | menu search | `input.oxd-input[placeholder=Search]` | functional |
| PIM | "Employee Id" field | `//label[text()='Employee Id']/ancestor::div[contains(@class,'oxd-input-group')]//input` | relative XPath |
| PIM | "Search" button | `button[type=submit]` / the BUTTON role "Search" | functional / role |
| PIM | table rows | `.oxd-table-card` (50 per page) | design system |
| PIM | number of results | `//span[contains(normalize-space(.), 'Record')]` ("(120) Records Found") | relative XPath |

![Fig. 11 — Map of the OrangeHRM pages used in the course, with their selectors](/images/sessions/java-kotlin-for-testing/jk_s7_en/fig11_orangehrm_map.png)

*Fig. 11 — Map of the OrangeHRM pages used in the course:*

- **Three pages, three Page Objects**: `LoginPage`, `DashboardPage`, `PimPage`.
- **The arrows** are the methods that return the next page: `loginAs(...)`, `openPim()`.
- **The selectors** are the ones in the table above. Each appears in a single place in the code.

#### 🕵️ The Tester's Eye: `data-v-75e744cd` is not an attribute, it is a build fingerprint

Inspecting the "Employee Name" field in PIM, you will see something like `<input data-v-75e744cd="" placeholder="Type for hints...">`. The `data-v-...` attributes are generated by Vue for *scoped CSS*. The value comes from a hash of the component and can change with the next build, without anyone on the team touching that field. An `input[data-v-75e744cd]` selector will pass today and fail after the next deploy. The same goes for classes generated by CSS Modules or Tailwind with random names. The rule: if an attribute looks like a hash, it is not for you.

### 6.3 Build selectors in code, not by copy-paste

Selectors look like simple strings, but they have traps. The best known: a text containing an apostrophe (`Supervisor's Name`) breaks an XPath written with single quotes. A small helper, tested once, solves the problem for the whole team. We will use it in challenge 1 too.

```java
import java.util.*;

class Main {
    /** A safe XPath literal for any text: picks the right quotes or uses concat(). */
    static String xpathLiteral(String text) {
        if (!text.contains("'")) return "'" + text + "'";
        if (!text.contains("\"")) return "\"" + text + "\"";
        StringJoiner parts = new StringJoiner(", \"'\", ", "concat(", ")");
        for (String piece : text.split("'", -1)) parts.add("'" + piece + "'");
        return parts.toString();
    }

    /** A CSS selector for an attribute, with the value in quotes. */
    static String cssAttr(String tag, String attr, String value) {
        return tag + "[" + attr + "=\"" + value.replace("\"", "\\\"") + "\"]";
    }

    public static void main(String[] args) {
        System.out.println(xpathLiteral("Employee Id"));
        System.out.println(xpathLiteral("Supervisor's Name"));
        System.out.println(xpathLiteral("It's \"fine\""));
        System.out.println(cssAttr("input", "name", "username"));
        System.out.println(cssAttr("a", "title", "Monthly \"report\""));
    }
}
```
*Actual output (Java 21):*

```text
'Employee Id'
"Supervisor's Name"
concat('It', "'", 's "fine"')
input[name="username"]
a[title="Monthly \"report\""]
```

```kotlin
/** A safe XPath literal for any text: picks the right quotes or uses concat(). */
fun xpathLiteral(text: String): String = when {
    '\'' !in text -> "'$text'"
    '"' !in text -> "\"$text\""
    else -> text.split("'").joinToString(", \"'\", ", prefix = "concat(", postfix = ")") { "'$it'" }
}

/** A CSS selector for an attribute, with the value in quotes. */
fun cssAttr(tag: String, attr: String, value: String) =
    "$tag[$attr=\"${value.replace("\"", "\\\"")}\"]"

fun main() {
    println(xpathLiteral("Employee Id"))
    println(xpathLiteral("Supervisor's Name"))
    println(xpathLiteral("It's \"fine\""))
    println(cssAttr("input", "name", "username"))
    println(cssAttr("a", "title", "Monthly \"report\""))
}
```
*Actual output (Kotlin 2.0.21):*

```text
'Employee Id'
"Supervisor's Name"
concat('It', "'", 's "fine"')
input[name="username"]
a[title="Monthly \"report\""]
```

The third case is the interesting one: a text containing **both** kinds of quotes can't be written as a single XPath 1.0 literal (the version browsers use). The only correct solution is `concat(...)` from pieces. A hand-written selector would almost certainly be wrong here.

### 6.4 Synchronisation: what you are really waiting for

Most unstable UI tests don't have wrong selectors, they **wait for the wrong thing**. A few typical situations in OrangeHRM and what you should wait for in each:

| Situation | Wrong | Right (Selenium) | Right (Playwright) |
|---|---|---|---|
| After login | `sleep(3000)` | the text "Dashboard" in the breadcrumb | `assertThat(breadcrumb).hasText("Dashboard")` |
| After "Search" in PIM | the number of rows immediately | the loading indicator disappearing, then the rows | `assertThat(rows).not().hasCount(0)` or the text with the number of results |
| Error message | `findElement` right after the click | `visibilityOfElementLocated(ERROR)` | `assertThat(error).hasText(...)` |
| Element that must disappear | `findElements(...).isEmpty()` immediately | `invisibilityOfElementLocated(...)` | `assertThat(locator).isHidden()` |

#### 🧪 Reflection exercise

Open OrangeHRM, the PIM page, with DevTools on the Network tab. Press "Search" and look at which requests go out and how long they take. Then answer: what would be the most reliable signal that the table has been updated? The rows? The "Records Found" text? The network response? Each option has a drawback; write it down.

---


---

### ⚡ Mini-Lab Ch. 6: Selector Stability Scorer (scoreSelectorStability)

<JavaKotlinCompiler
  challenge-id="jvm-s7-ch6"
  :title="jvm_s7_ch6_title"
  :description="jvm_s7_ch6_description"
  :initial-java="jvm_s7_ch6_initialJava"
  :initial-kotlin="jvm_s7_ch6_initialKotlin"
  :java-solution="jvm_s7_ch6_javaSolution"
  :kotlin-solution="jvm_s7_ch6_kotlinSolution"
  :hint="jvm_s7_ch6_hint"
  :test-cases="jvm_s7_ch6_tests"
/>

---

## **Chapter 7: Anti-patterns, the Decision Matrix and AI Guardrails 🧭**

**🧠 Perspective**

A badly implemented Page Object Model is worse than none: it adds a layer of code to maintain without offering stability. In Session 4 we talked about inheritance vs. composition, and in Session 5 about tests that "can't fail". Here we gather the frequent mistakes you see in code reviews of UI frameworks, including the ones AI assistants introduce when you ask them to "generate a Page Object for this page".

### 7.1 Classic anti-patterns

| Anti-pattern | What it looks like | Why it hurts | Remedy |
|---|---|---|---|
| "God" page | `OrangeHrmPage` with 120 methods for the whole application | nobody knows what it does any more; conflicts at every merge | one class per page or per component (menu, table, form) |
| Hidden assertions | `loginAs()` also does `assertEquals("Dashboard", ...)` | the test no longer decides what it checks; failure messages are confusing | pages return information, tests check |
| `Thread.sleep` | `Thread.sleep(2000)` after every click | slow suites that are still unstable | explicit waits or auto-waiting |
| Exposed `WebElement` | `public WebElement getSubmitButton()` | tests end up clicking directly, bypassing the page | action methods: `submit()` |
| Global static driver | `public static WebDriver DRIVER` | parallel tests tread on each other's toes | driver injected through the constructor, one per test |
| Absolute XPath | `/html/body/div[1]/div/div[2]/form/div[3]/button` | breaks at any layout change | the hierarchy in 6.1 |
| Test data in the page | `loginAsAdmin()` with the password written in the class | passwords in code, impossible to change per environment | data comes from the test or from configuration (Session 8) |
| Deep hierarchy | `BasePage → AuthenticatedPage → AdminPage → PimBasePage → PimPage` | a change at the top breaks everything below | one level of inheritance, composition for the rest |

![Fig. 12 — Eight anti-patterns and their remedies](/images/sessions/java-kotlin-for-testing/jk_s7_en/fig12_antipatterns.png)

*Fig. 12 — Eight frequent anti-patterns in Page Objects:*

- **Red**: what you often find in code review.
- **Green**: the remedy, already applied in the pages of this course.
- **The most expensive in the long run**: the global static driver, because it blocks parallel runs, and therefore scaling the suite on CI (Session 8).

### 7.2 The QualiAdept Decision Matrix

Four decisions you make at the start of every UI project on the JVM:

| Decision | Choose option A when… | Choose option B when… |
|---|---|---|
| **Selenium** (A) vs. **Playwright** (B) | you have existing suites, you need Appium for native mobile, Safari on a real Mac or a grid of real browsers | you are starting a new Web project, the application is a dynamic SPA, you want per-test isolation and network interception |
| **Java** (A) vs. **Kotlin** (B) | the team knows Java, the main project is in Java, you want easy hiring | the development team already writes Kotlin (Android, Spring with Kotlin), you want DSLs and compile-time null safety |
| **`By` / `Locator`** (A) vs. **`@FindBy` / `PageFactory`** (B) | new code, dynamic applications, Kotlin | you maintain an existing framework built on PageFactory; you refactor gradually |
| **Fluent methods** (A) vs. **DSL** (B) | mixed team, many new colleagues, frequent debugging | stable team, very repetitive scenarios, you want tests read by business analysts |

> 💡 Did you know? You don't have to choose "one language forever". Thanks to the 100% binary interoperability between Java and Kotlin (Session 1), a project can have Page Objects in Java and new tests in Kotlin, in the same Maven module. The final framework in Session 8 does exactly that: a `java-tests` module and a `kotlin-tests` module, over the same concepts.

### 7.3 The Tester's Eye & AI Guardrails: AI-generated Page Objects

Ask an AI assistant to "write me a Selenium Page Object in Java for the OrangeHRM login page" and you will almost certainly get code that compiles and looks professional. Here is what I typically found in such answers, and how you check it:

| What the AI often produces | Why it is a problem | Your check |
|---|---|---|
| Invented selectors (`#loginButton`, `#txtUsername`) | they come from the old OrangeHRM 4.x or simply don't exist | look up every selector in the DevTools console: `document.querySelectorAll('...')` or `$x('...')` |
| `Thread.sleep(2000)` "to be safe" | the test becomes slow and is still unstable | no `sleep` in Page Objects; search for it automatically in code review (`grep -rn "Thread.sleep" src/`) |
| `driver.findElement(...)` directly in the test | the test bypasses the Page Object | code review: tests contain no selectors |
| Old or non-existent APIs (`new WebDriverWait(driver, 10)`) | the constructor taking seconds as a `long` was deprecated in Selenium 4 and later removed; the correct form is `Duration.ofSeconds(10)` | compile against the version in `pom.xml`; don't accept code that hasn't compiled |
| Assertions in the Page Object | it mixes responsibilities | the rules in 1.2 |
| `PageFactory` with `@CacheLookup` everywhere | stale elements on an SPA | `By` or `Locator` |

The practice we recommend in QualiAdept teams, in three steps:

1. **The AI writes, you check the selectors** on the real application, before the first run.
2. **You run the page logic on a fake** (as we did with `FakeOrangeHrm`), to catch navigation mistakes without a browser.
3. **You pass the code through a small "linter"** that looks for the anti-patterns in 7.1. Its first piece, the brittle-locator classifier, you build yourself, in challenge 4.

#### 💡 QualiAdept Analogy: "The very fast intern"

An AI assistant is like an extremely fast intern who has read the whole internet up to a year or two ago and has never seen your application. In 10 seconds they bring you a page of nicely formatted code. You don't send them home for it, but you don't put the code into production without looking at it either. You first check what they couldn't possibly know: the application's selectors today and the library versions in the project.

#### 🧪 Reflection exercise

Ask an AI assistant for a Page Object for the OrangeHRM PIM page (in Java or Kotlin, your choice). Check every selector in DevTools and note how many really exist. Then look in the code for `sleep`, `findElement` in tests and assertions in the page. Keep the result: you will use it as input in challenge 4.


---

### ⚡ Mini-Lab Ch. 7: POM Anti-Pattern Detector (isAntiPattern)

<JavaKotlinCompiler
  challenge-id="jvm-s7-ch7"
  :title="jvm_s7_ch7_title"
  :description="jvm_s7_ch7_description"
  :initial-java="jvm_s7_ch7_initialJava"
  :initial-kotlin="jvm_s7_ch7_initialKotlin"
  :java-solution="jvm_s7_ch7_javaSolution"
  :kotlin-solution="jvm_s7_ch7_kotlinSolution"
  :hint="jvm_s7_ch7_hint"
  :test-cases="jvm_s7_ch7_tests"
/>

---

## **Chapter 8: Interactive challenges – Java and Kotlin 💻**

**🧠 Perspective**

We have built Page Objects on top of a simulated driver, on top of Selenium and on top of Playwright, we have learned the selector hierarchy and we have seen what an AI assistant usually gets wrong. Now it is your turn. The four challenges below are exactly the interactive challenges on the LMS (same IDs, same starter code, same tests). Each one works on a piece of the "intelligence" a real UI framework has inside: building selectors, choosing the page from the URL, the logic of an explicit wait and the code review of locators.

All of them are solved twice, ☕ in Java 21 and 🟣 in Kotlin 2.0. The programs below are complete: they contain your function and a mini test framework that prints `PASS` / `FAIL` for each test. You can run them as they are in IntelliJ IDEA, in the LMS compiler or in any online Java/Kotlin compiler. The starter code runs, but at least one test fails; your job is to make them all green.

> 💡 Did you know? On the LMS you don't write the whole program: the editor shows you only the function, and the "Check Solution" button runs the same tests as in each challenge's table. The complete solutions, run on real Java 21 and Kotlin 2.0.21, are in the Appendix.

### Challenge 1: A CSS Locator by Attribute

**Scenario:** In OrangeHRM's LoginPage the fields have the attributes name="username" and name="password", and the button has type="submit". Instead of writing dozens of selectors by hand, your Page Object builds them from a single helper, so they all look the same.

**Difficulty:** easy · **Concepts:** attribute CSS locators · data-testid · Page Object: locators in a single place · escaping quotes  
**Course material:** Session 7 – Page Object Model: @FindBy and stable locators

<JavaKotlinCompiler
  challenge-id="jvm-s7-c1"
  :title="jvm_s7_c1_title"
  :description="jvm_s7_c1_description"
  :initial-java="jvm_s7_c1_initialJava"
  :initial-kotlin="jvm_s7_c1_initialKotlin"
  :java-solution="jvm_s7_c1_javaSolution"
  :kotlin-solution="jvm_s7_c1_kotlinSolution"
  :hint="jvm_s7_c1_hint"
  :test-cases="jvm_s7_c1_tests"
/>

---

### Challenge 2: Which Page Object Matches the Current URL?

**Scenario:** After logging in, your test must know which page it landed on, so it can return the right Page Object (return new DashboardPage(driver)). An unexpected redirect to the login page after the session expires must be recognised immediately.

**Difficulty:** easy · **Concepts:** one Page Object per page · routing by URL · contains and the order of checks  
**Course material:** Session 7 – Why POM is still the gold standard

<JavaKotlinCompiler
  challenge-id="jvm-s7-c2"
  :title="jvm_s7_c2_title"
  :description="jvm_s7_c2_description"
  :initial-java="jvm_s7_c2_initialJava"
  :initial-kotlin="jvm_s7_c2_initialKotlin"
  :java-solution="jvm_s7_c2_javaSolution"
  :kotlin-solution="jvm_s7_c2_kotlinSolution"
  :hint="jvm_s7_c2_hint"
  :test-cases="jvm_s7_c2_tests"
/>

---

### Challenge 3: Simulating an Explicit Wait

**Scenario:** Selenium's WebDriverWait checks the condition every 500 ms by default. With a Thread.sleep(5000) your test always waited 5 seconds, even when the button appeared after 300 ms. You want to see in numbers how much an explicit wait saves.

**Difficulty:** medium · **Concepts:** explicit waits (WebDriverWait) · polling and timeout · the while loop · why not Thread.sleep  
**Course material:** Session 7 – Explicit synchronisation in Page Objects

<JavaKotlinCompiler
  challenge-id="jvm-s7-c3"
  :title="jvm_s7_c3_title"
  :description="jvm_s7_c3_description"
  :initial-java="jvm_s7_c3_initialJava"
  :initial-kotlin="jvm_s7_c3_initialKotlin"
  :java-solution="jvm_s7_c3_javaSolution"
  :kotlin-solution="jvm_s7_c3_kotlinSolution"
  :hint="jvm_s7_c3_hint"
  :test-cases="jvm_s7_c3_tests"
/>

---

### Challenge 4: Code Review for Brittle Locators

**Scenario:** In code review, a colleague added the locator /html/body/div[1]/div/div[2]/form/button to LoginPage. It works today, but it breaks at the first layout change. You want a small locator linter in the project to flag it automatically.

**Difficulty:** medium · **Concepts:** locator quality · absolute XPath vs. stable attributes · code review for Page Objects  
**Course material:** Session 7 – Stable locators in Page Objects

<JavaKotlinCompiler
  challenge-id="jvm-s7-c4"
  :title="jvm_s7_c4_title"
  :description="jvm_s7_c4_description"
  :initial-java="jvm_s7_c4_initialJava"
  :initial-kotlin="jvm_s7_c4_initialKotlin"
  :java-solution="jvm_s7_c4_javaSolution"
  :kotlin-solution="jvm_s7_c4_kotlinSolution"
  :hint="jvm_s7_c4_hint"
  :test-cases="jvm_s7_c4_tests"
/>

## **Chapter 9: Recap, conclusions and the practical mission 🏁**

**🧠 Perspective**

Session 7 was about one thing: how to make UI tests survive changes to the application. The Page Object Model is neither a fashion nor a requirement of any tool; it is a rule for organising code that moves "how it is done" out of the tests and into the pages. With Selenium, Playwright, Java or Kotlin, the idea stays the same.

### 9.1 What we learned

| Topic | The main idea | Where you practised it |
|---|---|---|
| Page Object Model | tests say **what** you want; pages know **how** it is done | Chapters 1–2, `FakeOrangeHrm` |
| The `UiDriver` contract | the same pages over a fake, Selenium or Playwright | 2.1, 3.5, 5.3 |
| Selenium 4 in Java | `By` locators, `WebDriverWait`, `Duration.ofSeconds` | Chapter 3 |
| `@FindBy` and `PageFactory` | convenient, but brittle on dynamic applications | 3.3 |
| Kotlin | `by lazy`, properties, a DSL that reads like a test case | Chapter 4 |
| Playwright for Java | auto-waiting, `Locator`, web-first assertions with retries | Chapter 5 |
| Selectors | `data-testid` / role / text > `id` > CSS > relative XPath > absolute XPath | Chapter 6, challenges 1 and 4 |
| Synchronisation | you wait for a state, not for a number of seconds | 3.4, 6.4, challenge 3 |
| AI Guardrails | you check the selectors on the real application and run the logic on a fake | 7.3 |

### 9.2 The five QualiAdept rules for Page Objects

1. **No selectors in tests.** If a test contains `By.cssSelector(...)` or `page.locator(...)`, it belongs in a page.
2. **No assertions in pages.** Pages return data or other pages; the test decides what is correct.
3. **No fixed pauses.** `Thread.sleep` has no place in a Page Object. You wait for a condition.
4. **A single place for every selector.** When OrangeHRM changes the login button, you change one line.
5. **Data comes from outside.** Users, passwords and URLs come from the test or from configuration, never written into the page.

#### 💡 QualiAdept Analogy: "The metro map"

A Page Object is like a city's metro map. The traveller doesn't need to know under which streets the tunnels run (the selectors, the DOM); it is enough to know the stations and the connections between them (the pages and the actions). When the city moves a metro entrance, it changes the map in one place. The travellers don't rewrite their routes.

### 9.3 The practical mission

Build a small Page Object framework for OrangeHRM (https://opensource-demo.orangehrmlive.com), in your preferred language:

1. **Three pages:** `LoginPage`, `DashboardPage` and `EmployeeListPage` (PIM → Employee List), with fluent methods that return the next page.
2. **Checked selectors:** use the selectors from 6.2 and check them on the real application in DevTools before the first run.
3. **Two adapters:** run the same pages first on top of `FakeOrangeHrm`, then on top of Selenium 4 or Playwright.
4. **Three tests:** successful login, login with a wrong password (the message "Invalid credentials") and searching for an employee by name.
5. **Code review:** pass every selector through the `selectorRisk` function from challenge 4 and replace everything that comes out `BRITTLE`.
6. **Bonus:** write the same test once in Java and once in Kotlin and compare the number of lines, as in Fig. 8.

Put the project on GitHub: in Session 8 we turn it into the final framework, with Allure reports and automatic runs in GitHub Actions.

#### 🧪 Reflection exercise

Think of the last application you tested manually. Which three pages would you model first as Page Objects, and why those? Which page has the most unstable selectors, and which `data-testid` would you ask the development team to add?

## **Bonus Chapter: When the UI changed the rules of the game – three real stories 📚**

**🧠 Perspective**

UI tests have the shortest warranty of all test code: they depend on the browser, on the application's framework and on other people's design decisions. The three stories below show what happens when the things you relied on change overnight, and why an architecture with Page Objects and adapters protects you.

### B.1 Selenium IDE and Firefox 55 (2017): the tool that disappeared with the browser

The first Selenium IDE was a Firefox add-on, built on the browser's old extension system. Thousands of testers recorded scenarios with it, click by click, without writing code. In August 2017 the Selenium team announced the bad news on the project blog: from Firefox 55 on, Selenium IDE no longer works. Mozilla was moving to the new WebExtensions format, and the old add-on had nobody to rewrite it in time.

Teams whose entire suites existed only as IDE recordings were left overnight with two options: freeze the browser at an old version or rewrite the tests. A new Selenium IDE, rebuilt as a modern extension for Chrome and Firefox, appeared only in the following years.

#### 🕵️ The Tester's Eye: a recording is not an architecture

A recorded test ties the scenario to a tool and to the selectors at the moment of recording. A Page Object ties the scenario to a **contract** (`UiDriver`), which you can implement with another tool. If your favourite driver disappears tomorrow, you rewrite an adapter, not hundreds of tests.

### B.2 Protractor (2021–2023): the end of an official test framework

For years, Protractor was the official end-to-end testing tool for Angular applications, built on top of WebDriver. In April 2021 the Angular team proposed stopping its development. In August 2022 it officially announced the timeline, and at the end of August 2023 Protractor reached the end of support, with the recommendation to migrate to other tools such as Playwright, Cypress or WebdriverIO.

For many companies this meant migration projects lasting months. The hardest to migrate were the suites in which selectors and waits were scattered through the tests. Those with clean Page Objects mostly moved only the page layer.

#### 🕵️ The Tester's Eye: ask how long the tool will live

When you choose a test framework, also ask "who maintains it and for how long?", not just "what can it do?". Selenium and Playwright have stable communities and funding today, but the rule remains: keep the test logic independent of the tool, so that a migration is a change of adapter.

### B.3 The Sonos app (2024): a new interface that broke what used to work

In May 2024, Sonos launched a completely rebuilt mobile app for its audio systems. The new design was supposed to be faster and easier to customise. In practice, the first version lacked basic features users relied on every day, such as alarms and sleep timers, and many simple actions were slower or didn't work at all.

The wave of complaints forced the company to apologise publicly and to postpone the launch of new products. In August 2024 management estimated the cost of the fixes and of winning customers back at about 20–30 million dollars, and at the beginning of 2025 the CEO stepped down.

![Photo 6 — A Sonos One speaker](/images/sessions/java-kotlin-for-testing/photos/jk_s7_sonos.jpg)

*Photo 6 — A Sonos One speaker. In 2024 the problem was not the hardware, but the app that controlled it. Source: Ajay Suresh, Wikimedia Commons, licence CC BY 2.0*

#### 🕵️ The Tester's Eye: a regression suite on user flows

A UI rewrite is the moment when a UI regression suite earns its money the most. If every important flow ("set an alarm", "search the library") has a test written through Page Objects, you can run the same scenarios on the old app and on the new one and see immediately what is missing. The tests describe **what** the user does, not **how** the screen looks, so they survive the redesign.

> 💡 Did you know? The figures in this story are the ones reported publicly by the press and by the company in 2024–2025 (for example The Verge, Ars Technica, CNBC); the real total cost is hard to measure exactly.

## **Appendix: Challenge solutions 🔑**

The solutions below were run on real Java 21 and Kotlin 2.0.21. Under every `check` call you see, as a `// →` comment, the real result of the run.

### A.1 Challenge 1: A CSS Locator by Attribute

```java
// Challenge 1 – solution (Java)
class Main {
    public static String cssByAttribute(String tag, String attribute, String value) {
        String condition = "[" + attribute + "='" + value + "']";
        if (tag == null || tag.equals("")) {
            return condition;
        }
        return tag + condition;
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
        check("OrangeHRM's username field", cssByAttribute("input", "name", "username"), "input[name='username']");
        // → PASS OrangeHRM's username field
        check("The submit button", cssByAttribute("button", "type", "submit"), "button[type='submit']");
        // → PASS The submit button
        check("No tag: the attribute only", cssByAttribute(null, "data-testid", "login"), "[data-testid='login']");
        // → PASS No tag: the attribute only
        check("Empty tag: the attribute only", cssByAttribute("", "placeholder", "Username"), "[placeholder='Username']");
        // → PASS Empty tag: the attribute only
        check("Values with spaces", cssByAttribute("a", "title", "Add Employee"), "a[title='Add Employee']");
        // → PASS Values with spaces
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 5/5 tests passed
    }
}
```

```kotlin
// Challenge 1 – solution (Kotlin)
fun cssByAttribute(tag: String?, attribute: String, value: String): String {
    val condition = "[" + attribute + "='" + value + "']"
    if (tag == null || tag == "") {
        return condition
    }
    return tag + condition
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
    check("OrangeHRM's username field", cssByAttribute("input", "name", "username"), "input[name='username']")
    // → PASS OrangeHRM's username field
    check("The submit button", cssByAttribute("button", "type", "submit"), "button[type='submit']")
    // → PASS The submit button
    check("No tag: the attribute only", cssByAttribute(null, "data-testid", "login"), "[data-testid='login']")
    // → PASS No tag: the attribute only
    check("Empty tag: the attribute only", cssByAttribute("", "placeholder", "Username"), "[placeholder='Username']")
    // → PASS Empty tag: the attribute only
    check("Values with spaces", cssByAttribute("a", "title", "Add Employee"), "a[title='Add Employee']")
    // → PASS Values with spaces
    println("Result: $passed/$total tests passed")
    // → Result: 5/5 tests passed
}
```

### A.2 Challenge 2: Which Page Object Matches the Current URL?

```java
// Challenge 2 – solution (Java)
class Main {
    public static String pageForUrl(String url) {
        if (url == null) {
            return "UnknownPage";
        }
        if (url.contains("/auth/login")) {
            return "LoginPage";
        }
        if (url.contains("/dashboard/index")) {
            return "DashboardPage";
        }
        if (url.contains("/pim/viewEmployeeList")) {
            return "EmployeeListPage";
        }
        if (url.contains("/pim/addEmployee")) {
            return "AddEmployeePage";
        }
        return "UnknownPage";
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
        check("The login page", pageForUrl("https://opensource-demo.orangehrmlive.com/web/index.php/auth/login"), "LoginPage");
        // → PASS The login page
        check("The dashboard after login", pageForUrl("https://opensource-demo.orangehrmlive.com/web/index.php/dashboard/index"), "DashboardPage");
        // → PASS The dashboard after login
        check("The PIM employee list", pageForUrl("https://opensource-demo.orangehrmlive.com/web/index.php/pim/viewEmployeeList"), "EmployeeListPage");
        // → PASS The PIM employee list
        check("Add employee", pageForUrl("https://opensource-demo.orangehrmlive.com/web/index.php/pim/addEmployee"), "AddEmployeePage");
        // → PASS Add employee
        check("A module without a Page Object (Leave)", pageForUrl("https://opensource-demo.orangehrmlive.com/web/index.php/leave/viewLeaveList"), "UnknownPage");
        // → PASS A module without a Page Object (Leave)
        check("Null URL", pageForUrl(null), "UnknownPage");
        // → PASS Null URL
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 6/6 tests passed
    }
}
```

```kotlin
// Challenge 2 – solution (Kotlin)
fun pageForUrl(url: String?): String {
    if (url == null) {
        return "UnknownPage"
    }
    if (url.contains("/auth/login")) {
        return "LoginPage"
    }
    if (url.contains("/dashboard/index")) {
        return "DashboardPage"
    }
    if (url.contains("/pim/viewEmployeeList")) {
        return "EmployeeListPage"
    }
    if (url.contains("/pim/addEmployee")) {
        return "AddEmployeePage"
    }
    return "UnknownPage"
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
    check("The login page", pageForUrl("https://opensource-demo.orangehrmlive.com/web/index.php/auth/login"), "LoginPage")
    // → PASS The login page
    check("The dashboard after login", pageForUrl("https://opensource-demo.orangehrmlive.com/web/index.php/dashboard/index"), "DashboardPage")
    // → PASS The dashboard after login
    check("The PIM employee list", pageForUrl("https://opensource-demo.orangehrmlive.com/web/index.php/pim/viewEmployeeList"), "EmployeeListPage")
    // → PASS The PIM employee list
    check("Add employee", pageForUrl("https://opensource-demo.orangehrmlive.com/web/index.php/pim/addEmployee"), "AddEmployeePage")
    // → PASS Add employee
    check("A module without a Page Object (Leave)", pageForUrl("https://opensource-demo.orangehrmlive.com/web/index.php/leave/viewLeaveList"), "UnknownPage")
    // → PASS A module without a Page Object (Leave)
    check("Null URL", pageForUrl(null), "UnknownPage")
    // → PASS Null URL
    println("Result: $passed/$total tests passed")
    // → Result: 6/6 tests passed
}
```

### A.3 Challenge 3: Simulating an Explicit Wait

```java
// Challenge 3 – solution (Java)
class Main {
    public static int pollsUntilVisible(int readyAtMs, int pollMs, int timeoutMs) {
        int t = 0;
        int checks = 0;
        while (t <= timeoutMs) {
            checks++;
            if (t >= readyAtMs) {
                return checks;
            }
            t += pollMs;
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
        check("Visible at 1200 ms, polling every 500 ms: 4 checks", pollsUntilVisible(1200, 500, 10000), 4);
        // → PASS Visible at 1200 ms, polling every 500 ms: 4 checks
        check("Already visible: a single check", pollsUntilVisible(0, 500, 10000), 1);
        // → PASS Already visible: a single check
        check("Exactly at a polling time", pollsUntilVisible(1000, 500, 10000), 3);
        // → PASS Exactly at a polling time
        check("Appears after the timeout: -1", pollsUntilVisible(12000, 500, 10000), -1);
        // → PASS Appears after the timeout: -1
        check("The last check exactly at the timeout succeeds", pollsUntilVisible(10000, 500, 10000), 21);
        // → PASS The last check exactly at the timeout succeeds
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 5/5 tests passed
    }
}
```

```kotlin
// Challenge 3 – solution (Kotlin)
fun pollsUntilVisible(readyAtMs: Int, pollMs: Int, timeoutMs: Int): Int {
    var t = 0
    var checks = 0
    while (t <= timeoutMs) {
        checks++
        if (t >= readyAtMs) {
            return checks
        }
        t += pollMs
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
    check("Visible at 1200 ms, polling every 500 ms: 4 checks", pollsUntilVisible(1200, 500, 10000), 4)
    // → PASS Visible at 1200 ms, polling every 500 ms: 4 checks
    check("Already visible: a single check", pollsUntilVisible(0, 500, 10000), 1)
    // → PASS Already visible: a single check
    check("Exactly at a polling time", pollsUntilVisible(1000, 500, 10000), 3)
    // → PASS Exactly at a polling time
    check("Appears after the timeout: -1", pollsUntilVisible(12000, 500, 10000), -1)
    // → PASS Appears after the timeout: -1
    check("The last check exactly at the timeout succeeds", pollsUntilVisible(10000, 500, 10000), 21)
    // → PASS The last check exactly at the timeout succeeds
    println("Result: $passed/$total tests passed")
    // → Result: 5/5 tests passed
}
```

### A.4 Challenge 4: Code Review for Brittle Locators

```java
// Challenge 4 – solution (Java)
class Main {
    public static String selectorRisk(String selector) {
        if (selector == null || selector.trim().equals("")) {
            return "INVALID";
        }
        if (selector.startsWith("/html") || selector.contains("nth-child")) {
            return "BRITTLE";
        }
        if (selector.contains("data-testid") || selector.startsWith("#")) {
            return "PREFERRED";
        }
        return "OK";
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
        check("Absolute XPath: BRITTLE", selectorRisk("/html/body/div[1]/div/div[2]/form/button"), "BRITTLE");
        // → PASS Absolute XPath: BRITTLE
        check("nth-child: BRITTLE", selectorRisk(".oxd-table-row:nth-child(3) .oxd-table-cell"), "BRITTLE");
        // → PASS nth-child: BRITTLE
        check("data-testid: PREFERRED", selectorRisk("[data-testid='login']"), "PREFERRED");
        // → PASS data-testid: PREFERRED
        check("By id: PREFERRED", selectorRisk("#username"), "PREFERRED");
        // → PASS By id: PREFERRED
        check("name attribute: OK", selectorRisk("input[name='username']"), "OK");
        // → PASS name attribute: OK
        check("Empty: INVALID", selectorRisk("   "), "INVALID");
        // → PASS Empty: INVALID
        check("null: INVALID", selectorRisk(null), "INVALID");
        // → PASS null: INVALID
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 7/7 tests passed
    }
}
```

```kotlin
// Challenge 4 – solution (Kotlin)
fun selectorRisk(selector: String?): String {
    if (selector == null || selector.trim() == "") {
        return "INVALID"
    }
    if (selector.startsWith("/html") || selector.contains("nth-child")) {
        return "BRITTLE"
    }
    if (selector.contains("data-testid") || selector.startsWith("#")) {
        return "PREFERRED"
    }
    return "OK"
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
    check("Absolute XPath: BRITTLE", selectorRisk("/html/body/div[1]/div/div[2]/form/button"), "BRITTLE")
    // → PASS Absolute XPath: BRITTLE
    check("nth-child: BRITTLE", selectorRisk(".oxd-table-row:nth-child(3) .oxd-table-cell"), "BRITTLE")
    // → PASS nth-child: BRITTLE
    check("data-testid: PREFERRED", selectorRisk("[data-testid='login']"), "PREFERRED")
    // → PASS data-testid: PREFERRED
    check("By id: PREFERRED", selectorRisk("#username"), "PREFERRED")
    // → PASS By id: PREFERRED
    check("name attribute: OK", selectorRisk("input[name='username']"), "OK")
    // → PASS name attribute: OK
    check("Empty: INVALID", selectorRisk("   "), "INVALID")
    // → PASS Empty: INVALID
    check("null: INVALID", selectorRisk(null), "INVALID")
    // → PASS null: INVALID
    println("Result: $passed/$total tests passed")
    // → Result: 7/7 tests passed
}
```
