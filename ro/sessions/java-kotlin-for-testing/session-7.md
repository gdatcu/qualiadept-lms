---
title: "Sesiunea 7: Arhitectura Page Object Model (POM) în Selenium & Playwright – Java vs. Kotlin"
description: "Arhitectura Page Object Model (POM) în Selenium 4 și Playwright for Java/Kotlin: by lazy, DSL-uri, selectori robuști, sincronizare și 4 provocări interactive."
---

<script setup>
// jvm-s7-c1
const jvm_s7_c1_title = "Provocarea 1: Locatorul CSS după Atribut"
const jvm_s7_c1_description = "Implementează cssByAttribute(tag, attribute, value) care returnează selectorul CSS tag[attribute='value'], de exemplu button[type='submit'] sau input[name='username']. Dacă tag este null sau gol, selectorul începe direct cu paranteza: [data-testid='login']."
const jvm_s7_c1_hint = "Construiește partea dintre paranteze: \"[\" + attribute + \"='\" + value + \"']\". Apoi adaugă tag-ul în față doar dacă nu este null și nu este gol."
const jvm_s7_c1_initialJava = `public class Locators {
    // button + type + submit -> "button[type='submit']"; tag null/gol -> "[type='submit']"
    public static String cssByAttribute(String tag, String attribute, String value) {
        // TODO: construieste selectorul si trateaza tag-ul null sau gol
        return tag + "[" + attribute + "=" + value + "]";
    }

    public static void main(String[] args) {
        System.out.println(cssByAttribute("input", "name", "username"));
        System.out.println(cssByAttribute(null, "data-testid", "login"));
    }
}`
const jvm_s7_c1_initialKotlin = `// button + type + submit -> "button[type='submit']"; tag null/gol -> "[type='submit']"
fun cssByAttribute(tag: String?, attribute: String, value: String): String {
    // TODO: construieste selectorul si trateaza tag-ul null sau gol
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
    "name": "Câmpul username din OrangeHRM",
    "call": "cssByAttribute(\"input\", \"name\", \"username\")",
    "expected": "input[name='username']"
  },
  {
    "name": "Butonul de submit",
    "call": "cssByAttribute(\"button\", \"type\", \"submit\")",
    "expected": "button[type='submit']"
  },
  {
    "name": "Fără tag: doar atributul",
    "call": "cssByAttribute(null, \"data-testid\", \"login\")",
    "expected": "[data-testid='login']"
  },
  {
    "name": "Tag gol: doar atributul",
    "call": "cssByAttribute(\"\", \"placeholder\", \"Username\")",
    "expected": "[placeholder='Username']"
  },
  {
    "name": "Valori cu spații",
    "call": "cssByAttribute(\"a\", \"title\", \"Add Employee\")",
    "expected": "a[title='Add Employee']"
  }
]

// jvm-s7-c2
const jvm_s7_c2_title = "Provocarea 2: Ce Page Object Corespunde URL-ului Curent?"
const jvm_s7_c2_description = "Implementează pageForUrl(url) pentru aplicația OrangeHRM: dacă URL-ul conține \"/auth/login\" -> \"LoginPage\"; \"/dashboard/index\" -> \"DashboardPage\"; \"/pim/viewEmployeeList\" -> \"EmployeeListPage\"; \"/pim/addEmployee\" -> \"AddEmployeePage\". Pentru orice alt URL (inclusiv null) returnează \"UnknownPage\"."
const jvm_s7_c2_hint = "Verifică întâi null, apoi fiecare fragment cu url.contains(...) și returnează numele paginii. Ordinea nu contează aici, pentru că fragmentele nu se suprapun."
const jvm_s7_c2_initialJava = `public class PageRouter {
    // URL OrangeHRM -> numele Page Object-ului; altfel "UnknownPage"
    public static String pageForUrl(String url) {
        // TODO: verifica null si fiecare fragment de URL
        return "UnknownPage";
    }

    public static void main(String[] args) {
        System.out.println(pageForUrl("/web/index.php/dashboard/index"));
    }
}`
const jvm_s7_c2_initialKotlin = `// URL OrangeHRM -> numele Page Object-ului; altfel "UnknownPage"
fun pageForUrl(url: String?): String {
    // TODO: verifica null si fiecare fragment de URL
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
    "name": "Pagina de login",
    "call": "pageForUrl(\"https://opensource-demo.orangehrmlive.com/web/index.php/auth/login\")",
    "expected": "LoginPage"
  },
  {
    "name": "Dashboard-ul după login",
    "call": "pageForUrl(\"https://opensource-demo.orangehrmlive.com/web/index.php/dashboard/index\")",
    "expected": "DashboardPage"
  },
  {
    "name": "Lista de angajați din PIM",
    "call": "pageForUrl(\"https://opensource-demo.orangehrmlive.com/web/index.php/pim/viewEmployeeList\")",
    "expected": "EmployeeListPage"
  },
  {
    "name": "Adăugare angajat",
    "call": "pageForUrl(\"https://opensource-demo.orangehrmlive.com/web/index.php/pim/addEmployee\")",
    "expected": "AddEmployeePage"
  },
  {
    "name": "Modul fără Page Object (Leave)",
    "call": "pageForUrl(\"https://opensource-demo.orangehrmlive.com/web/index.php/leave/viewLeaveList\")",
    "expected": "UnknownPage"
  },
  {
    "name": "URL null",
    "call": "pageForUrl(null)",
    "expected": "UnknownPage"
  }
]

// jvm-s7-c3
const jvm_s7_c3_title = "Provocarea 3: Simularea unei Așteptări Explicite"
const jvm_s7_c3_description = "Un element devine vizibil la momentul readyAtMs. Așteptarea verifică la momentele 0, pollMs, 2·pollMs, ... atâta timp cât momentul verificării este mai mic sau egal cu timeoutMs. Implementează pollsUntilVisible(readyAtMs, pollMs, timeoutMs) care returnează câte verificări s-au făcut până la prima reușită (inclusiv aceea) sau -1 dacă timeout-ul expiră."
const jvm_s7_c3_hint = "Pornește cu t = 0 și checks = 0. Cât timp t <= timeoutMs: crește checks; dacă t >= readyAtMs returnează checks; altfel t += pollMs. După buclă returnează -1."
const jvm_s7_c3_initialJava = `public class ExplicitWait {
    // cate verificari (la 0, poll, 2*poll, ...) pana cand elementul e vizibil; -1 la timeout
    public static int pollsUntilVisible(int readyAtMs, int pollMs, int timeoutMs) {
        // TODO: simuleaza polling-ul cu o bucla while
        return -1;
    }

    public static void main(String[] args) {
        System.out.println("Verificari: " + pollsUntilVisible(1200, 500, 10000));
    }
}`
const jvm_s7_c3_initialKotlin = `// cate verificari (la 0, poll, 2*poll, ...) pana cand elementul e vizibil; -1 la timeout
fun pollsUntilVisible(readyAtMs: Int, pollMs: Int, timeoutMs: Int): Int {
    // TODO: simuleaza polling-ul cu o bucla while
    return -1
}

fun main() {
    println("Verificari: \${pollsUntilVisible(1200, 500, 10000)}")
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
    "name": "Vizibil la 1200 ms, polling la 500 ms: 4 verificări",
    "call": "pollsUntilVisible(1200, 500, 10000)",
    "expected": 4
  },
  {
    "name": "Deja vizibil: o singură verificare",
    "call": "pollsUntilVisible(0, 500, 10000)",
    "expected": 1
  },
  {
    "name": "Exact la un moment de polling",
    "call": "pollsUntilVisible(1000, 500, 10000)",
    "expected": 3
  },
  {
    "name": "Apare după timeout: -1",
    "call": "pollsUntilVisible(12000, 500, 10000)",
    "expected": -1
  },
  {
    "name": "Ultima verificare exact la timeout reușește",
    "call": "pollsUntilVisible(10000, 500, 10000)",
    "expected": 21
  }
]

// jvm-s7-c4
const jvm_s7_c4_title = "Provocarea 4: Code Review pentru Locatori Fragili"
const jvm_s7_c4_description = "Implementează selectorRisk(selector) care clasifică un locator: \"BRITTLE\" dacă începe cu \"/html\" (XPath absolut) sau conține \"nth-child\"; altfel \"PREFERRED\" dacă conține \"data-testid\" sau începe cu \"#\" (id); altfel \"OK\". Pentru null sau gol returnează \"INVALID\"."
const jvm_s7_c4_hint = "Ordinea contează: tratează întâi INVALID, apoi BRITTLE, apoi PREFERRED și abia la final OK. Folosește startsWith și contains."
const jvm_s7_c4_initialJava = `public class LocatorLinter {
    // INVALID / BRITTLE / PREFERRED / OK
    public static String selectorRisk(String selector) {
        // TODO: verifica regulile in ordinea din enunt
        return "OK";
    }

    public static void main(String[] args) {
        System.out.println(selectorRisk("/html/body/div[1]/form/button"));
        System.out.println(selectorRisk("[data-testid='login']"));
    }
}`
const jvm_s7_c4_initialKotlin = `// INVALID / BRITTLE / PREFERRED / OK
fun selectorRisk(selector: String?): String {
    // TODO: verifica regulile in ordinea din enunt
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
    "name": "XPath absolut: BRITTLE",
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
    "name": "După id: PREFERRED",
    "call": "selectorRisk(\"#username\")",
    "expected": "PREFERRED"
  },
  {
    "name": "Atribut name: OK",
    "call": "selectorRisk(\"input[name='username']\")",
    "expected": "OK"
  },
  {
    "name": "Gol: INVALID",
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
const jvm_s7_ch1_title = "Mini-Lab Cap. 1: Economie Mentenanță POM (pomMaintenanceSavings)"
const jvm_s7_ch1_description = "Calculează câte modificări de selector economisești prin POM: testCount * selectorsPerTest - selectorsPerTest (0 dacă testCount <= 1)."
const jvm_s7_ch1_hint = "Dacă testCount <= 1 returnează 0; altfel (testCount - 1) * selectorsPerTest."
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
    "name": "20 teste x 3 selectori -> 57 economisite",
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
const jvm_s7_ch2_title = "Mini-Lab Cap. 2: Verificare URL Dashboard (isDashboardUrl)"
const jvm_s7_ch2_description = "Returnează true dacă url nu este null și conține \"/dashboard\"."
const jvm_s7_ch2_hint = "Verifică url != null && url.contains(\"/dashboard\")."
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
    "name": "URL dashboard valid",
    "call": "isDashboardUrl(\"https://app.test/web/dashboard/index\")",
    "expected": true
  },
  {
    "name": "URL login -> false",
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
const jvm_s7_ch3_title = "Mini-Lab Cap. 3: Builder Selector data-testid (buildDataTestIdSelector)"
const jvm_s7_ch3_description = "Returnează selectorul CSS exact [data-testid=\"<testId>\"] pentru testId-ul dat."
const jvm_s7_ch3_hint = "Escapă ghilimelele duble: \"[data-testid=\\\"\" + testId + \"\\\"]\"."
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
const jvm_s7_ch4_title = "Mini-Lab Cap. 4: Raportare Pas DSL (formatDslStep)"
const jvm_s7_ch4_description = "Formatează un pas dintr-un DSL de Page Object: \"[<pageName>] -> <actionName>\"."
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
const jvm_s7_ch5_title = "Mini-Lab Cap. 5: Acțiuni Auto-Wait Playwright (isPlaywrightAutoWaitAction)"
const jvm_s7_ch5_description = "Returnează true dacă action este una dintre acțiunile cu auto-wait din Playwright: \"click\", \"fill\", \"check\", \"selectOption\"."
const jvm_s7_ch5_hint = "Folosește List.of(...).contains(action) / listOf(...).contains(action)."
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
    "name": "click are auto-wait",
    "call": "isPlaywrightAutoWaitAction(\"click\")",
    "expected": true
  },
  {
    "name": "fill are auto-wait",
    "call": "isPlaywrightAutoWaitAction(\"fill\")",
    "expected": true
  },
  {
    "name": "sleep nu e auto-wait",
    "call": "isPlaywrightAutoWaitAction(\"sleep\")",
    "expected": false
  }
]

// jvm-s7-ch6
const jvm_s7_ch6_title = "Mini-Lab Cap. 6: Scor Stabilitate Selector (scoreSelectorStability)"
const jvm_s7_ch6_description = "Acordă scor de stabilitate: conține \"data-testid\" -> 100, începe cu \"#\" -> 80, începe cu \"//\" (XPath) -> 30, altfel 50."
const jvm_s7_ch6_hint = "Verifică în ordine: contains(\"data-testid\"), startsWith(\"#\"), startsWith(\"//\")."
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
const jvm_s7_ch7_title = "Mini-Lab Cap. 7: Detector Anti-Pattern POM (isAntiPattern)"
const jvm_s7_ch7_description = "Returnează true dacă linia de cod dintr-un Page Object conține \"Thread.sleep\" sau \"/html/body/\"."
const jvm_s7_ch7_hint = "Folosește .contains(...) pentru ambele anti-pattern-uri."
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
    "name": "XPath absolut -> true",
    "call": "isAntiPattern(\"/html/body/div[1]/a\")",
    "expected": true
  },
  {
    "name": "Wait explicit -> false",
    "call": "isAntiPattern(\"wait.until(visibilityOf(btn));\")",
    "expected": false
  }
]
</script>

# **Sesiunea 7: Arhitectura Page Object Model (POM) în Selenium & Playwright – Java vs. Kotlin**

<CourseProgress :total="8" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/java-kotlin-for-testing/session-7.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/java-kotlin-for-testing/session-7-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă codul sursă (ZIP)</a>
</div>


**🎯 Obiective de învățare**

La finalul acestei sesiuni vei putea să:

- explici de ce Page Object Model (POM) a rămas, de peste un deceniu, modelul de bază în automatizarea testelor Web UI și ce problemă rezolvă concret;
- separi un framework de testare în straturi: testele, obiectele de pagină, un adaptor de driver și unealta propriu-zisă (Selenium sau Playwright);
- scrii același Page Object de două ori, în ☕ Java 21 și în 🟣 Kotlin 2.0, și să compari onest ce câștigi și ce pierzi în fiecare limbaj;
- construiești Page Objects în Java cu Selenium 4: locatori `By`, `@FindBy` și `PageFactory`, așteptări explicite cu `WebDriverWait`;
- construiești Page Objects în Kotlin cu `by lazy`, proprietăți concise, `apply` și un mic DSL care se citește aproape ca un caz de test manual;
- folosești Playwright for Java (din Java și din Kotlin) și să explici ce înseamnă *auto-waiting* și cum îți schimbă felul în care scrii obiectele de pagină;
- alegi selectori robuști pentru o aplicație reală, OrangeHRM 5.9.1, verificați live pe 4 decembrie 2026;
- recunoști anti-pattern-urile clasice (pagini-„zeu”, aserțiuni ascunse, `Thread.sleep`, XPath absolut) și pe cele introduse de AI;
- rezolvi patru provocări practice în ambele limbaje, cu teste de verificare și soluții de referință.

> 💡 Știai că? Toate exemplele Java și Kotlin marcate cu „Rezultatul rulării” au fost **compilate și rulate pe un JVM real** înainte de a intra în curs: Java pe JDK 21 (Compiler Explorer), Kotlin pe Kotlin 2.0.21 (serverul oficial Kotlin Playground). Ieșirea afișată este cea reală, copiată automat. Codul care are nevoie de Selenium, Playwright sau JUnit (biblioteci care nu există pe acele servere) a fost verificat pe documentația oficială, în versiunile din decembrie 2026: Selenium 4.54, Playwright for Java 1.65 și JUnit 5. Ca să poată fi rulată și logica acelor pagini, folosim un OrangeHRM „de buzunar”, `FakeOrangeHrm`, cu exact selectorii aplicației reale.

---

## **Capitolul 1: De ce Page Object Model rămâne standardul de aur 🏛️**

**🧠 Perspectivă**

În sesiunile 4 și 5 am construit clase, interfețe și teste JUnit/Kotest pentru cod „fără ecran”. În Sesiunea 6 am testat API-ul hapifyMe direct, prin HTTP. Acum urcăm în vârful piramidei testării din QA Manual (Sesiunea 2): testele care deschid un browser și apasă butoane, exact ca un utilizator. Sunt cele mai convingătoare teste pentru un manager („uite, aplicația chiar funcționează”), dar și cele mai fragile și mai scumpe de întreținut. Page Object Model este, în primul rând, o tehnică de **întreținere**: nu face testele mai rapide, le face să supraviețuiască schimbărilor de interfață. Dacă ai urmat și cursul de Python, ai întâlnit deja ideea în Sesiunile 4 și 10. Aici o ducem în ecosistemul JVM, unde s-a și născut.

### 1.1 Testul care „merge”, dar nu supraviețuiește

Să începem cu un test scris așa cum îl scrie aproape oricine în prima săptămână de automatizare. Nu e greșit: deschide pagina de login a OrangeHRM, completează câmpurile, apasă butonul și verifică titlul. Și chiar trece.

```java
// ❌ Fără Page Object: testul știe TOT despre HTML-ul paginii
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

Problema nu se vede într-un singur test. Se vede la al patruzecilea. Într-o suită reală, login-ul apare la începutul a zeci de teste: test pentru PIM, pentru concedii, pentru recrutare, pentru rapoarte. Fiecare conține aceleași patru linii cu `By.name("username")` și `button[type='submit']`. În ziua în care echipa de front-end redenumește câmpul în `login-username` sau înlocuiește butonul cu un `<a>` stilizat, toate cele patruzeci de teste pică **în același timp**, cu aceeași eroare, iar cineva trebuie să le repare pe rând.

![Fig. 1 — Aceeași suită, fără și cu Page Object Model](/images/sessions/java-kotlin-for-testing/jk_s7/fig01_without_with_pom.png)

*Fig. 1 — Aceeași suită, fără și cu Page Object Model:*

- **Stânga (fără POM)**: fiecare test conține propriii selectori. O singură schimbare în HTML (un `name` redenumit) se propagă în toate testele care ating pagina.
- **Dreapta (cu POM)**: testele vorbesc doar cu `LoginPage`, iar selectorul există **într-un singur loc**. Schimbarea din HTML se repară o dată, în clasa paginii.
- **Ce rămâne în test**: intenția („adminul se poate loga și vede Dashboard”), nu mecanica (ce câmp, ce buton, ce așteptare).
- **Pentru tester**: diferența dintre o suită pe care o repari într-o oră și una pe care o abandonezi după trei luni.

### 1.2 Ce este, de fapt, un Page Object

Ideea a apărut în comunitatea Selenium în jurul anului 2008–2009 (pagina „PageObjects” din wiki-ul proiectului, legată de munca lui Simon Stewart la WebDriver), iar Martin Fowler a descris-o pe larg în 2013. Definiția scurtă: **un Page Object este o clasă care reprezintă o pagină (sau o parte de pagină) și oferă testelor serviciile pe care pagina le oferă utilizatorului**, ascunzând detaliile HTML.

Patru reguli practice, pe care le vom respecta în tot cursul:

1. **Metodele vorbesc limba utilizatorului, nu a HTML-ului.** `loginAs("Admin", "admin123")`, nu `typeIntoInputNamedUsername(...)`.
2. **Selectorii sunt privați și există o singură dată.** Testul nu vede niciodată un `By`, un `Locator` sau un string CSS.
3. **O acțiune care schimbă pagina întoarce următorul Page Object.** `loginAs(...)` întoarce `DashboardPage`; așa testul „curge” natural și compilatorul te oprește dacă încerci să cauți meniul PIM pe pagina de login.
4. **Aserțiunile stau, de regulă, în teste, nu în pagini.** Pagina răspunde la întrebări („ce mesaj de eroare afișezi?”), testul decide dacă răspunsul e corect. Excepția acceptată: verificarea că pagina s-a încărcat (de exemplu, că există titlul „Dashboard”), pentru că fără ea toate metodele următoare ar lucra pe pagina greșită.

![Fig. 2 — Straturile unui framework UI cu Page Objects](/images/sessions/java-kotlin-for-testing/jk_s7/fig02_layers.png)

*Fig. 2 — Straturile unui framework UI cu Page Objects:*

- **Testele (sus)**: JUnit 5 sau Kotest. Conțin scenariul și aserțiunile, nimic despre HTML.
- **Page Objects**: `LoginPage`, `DashboardPage`, `PimPage`. Conțin selectorii și acțiunile.
- **Adaptorul de driver**: o interfață mică (`UiDriver`) care ascunde unealta. În curs are trei implementări: `FakeOrangeHrm` (pentru rulare fără browser), Selenium și Playwright.
- **Unealta și browserul (jos)**: Selenium WebDriver sau Playwright, care vorbesc efectiv cu Chrome, Firefox sau WebKit.
- **Regula de aur**: fiecare strat știe doar despre stratul de dedesubt. Testele nu știu că există Selenium; Page Objects nu știu că există JUnit.

#### 💡 Analogia QualiAdept: „Recepția hotelului”

Când ajungi la un hotel, nu cauți singur camera prin subsol, nu deschizi dulapul cu chei și nu programezi cartela. Te duci la recepție și spui ce vrei: „Am o rezervare pe numele Datcu”. Recepționerul știe unde sunt cheile, ce sistem folosește hotelul și ce s-a schimbat ieri. Dacă hotelul își schimbă sistemul de cartele, oaspeții nu observă nimic: se schimbă doar procedura de la recepție. Un Page Object este recepția paginii tale: testele spun **ce** vor, iar Page Object-ul știe **cum** se face asta în HTML-ul de azi.

![Foto 1 — Recepția unui hotel din Stockholm](/images/sessions/java-kotlin-for-testing/photos/jk_s7_reception.jpg)

*Foto 1 — Recepția unui hotel: oaspeții spun ce vor, recepția știe cum se face. Exact rolul unui Page Object. Sursa: JIP, Wikimedia Commons, licență CC BY-SA 4.0*

### 1.3 Costul unei schimbări de interfață, în cifre

Să facem un calcul simplu, de genul celor pe care le prezinți unui manager când ceri timp pentru „refactorizarea testelor”. O suită de 120 de teste UI; 45 dintre ele trec prin login, 30 prin lista de angajați (PIM). Front-end-ul schimbă, într-un sprint, selectorul butonului de login și coloana „Employee Id” din tabel.

| Situație | Fișiere de modificat | Linii de modificat (aprox.) | Risc de a uita un loc |
|---|---|---|---|
| Fără POM | 75 de clase de test | ~150 | mare: căutare manuală |
| Cu POM | 2 clase (`LoginPage`, `PimPage`) | 2 | aproape zero |
| Cu POM + un singur `By` pe element | 2 constante | 2 | zero: compilatorul te ajută |

![Fig. 3 — Impactul unei schimbări de selector: fără POM vs. cu POM](/images/sessions/java-kotlin-for-testing/jk_s7/fig03_change_impact.png)

*Fig. 3 — Impactul unei schimbări de selector:*

- **Fără POM**: efortul crește liniar cu numărul de teste. Cu cât suita e mai mare, cu atât fiecare schimbare din UI e mai scumpă.
- **Cu POM**: efortul rămâne constant, indiferent câte teste folosesc pagina.
- **Concluzia pentru echipă**: POM nu se justifică la 5 teste. Se justifică din prima zi în care știi că vei avea 50.

#### 🕵️ Ochiul de Tester: demo-ul OrangeHRM se schimbă sub ochii tăi

Pe 4 decembrie 2026, în timp ce verificam selectorii pentru această sesiune, utilizatorul „Admin” din demo-ul public OrangeHRM avea numele afișat `%&%/&%/&(/&/( 1232131`, iar primul angajat din PIM se numea la fel de ciudat. Motivul: demo-ul este public și oricine îi poate edita datele. Pentru un tester, lecția e dublă. Prima: nu scrie niciodată aserțiuni pe date pe care nu le controlezi („numele utilizatorului este Paul Collings”). A doua: separă **structura** paginii (selectori stabili, în Page Object) de **date** (pe care le creezi tu, în test, sau le citești din API, ca în Sesiunea 6). Un Page Object bun întreabă „ce scrie în breadcrumb?”, nu presupune ce va scrie.

#### 🧪 Exercițiu de reflexie

Deschide suita ta de teste UI (sau, dacă nu ai încă una, lista de cazuri de test manuale din QA Manual, Sesiunea 4, pentru OrangeHRM). Numără de câte ori apare login-ul ca pas de început. Apoi răspunde: dacă mâine câmpul „Username” primește un alt atribut `name`, câte locuri trebuie să modifici? Dacă răspunsul e mai mare de 1, ai deja motivul pentru restul acestei sesiuni.

---


---

### ⚡ Mini-Lab Cap. 1: Economie Mentenanță POM (pomMaintenanceSavings)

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

## **Capitolul 2: Fundația comună – un driver mic și un OrangeHRM „de buzunar” 🧪**

**🧠 Perspectivă**

În Sesiunea 4 am folosit interfețe ca să descriem un contract („orice driver știe să deschidă o pagină”) și am implementat același contract pentru Chrome, Firefox și mobil. Acum folosim exact acea lecție ca fundație a framework-ului: definim un contract foarte mic, `UiDriver`, și scriem Page Objects **doar** peste el. Câștigul e dublu. Pe de o parte, Page Objects nu mai depind de Selenium sau de Playwright, deci putem schimba unealta fără să rescriem paginile (un subiect deloc teoretic, vezi Capitolul Bonus). Pe de altă parte, putem rula toată logica paginilor pe un JVM obișnuit, fără browser, cu un `FakeOrangeHrm`, exact cum în Sesiunea 5 am testat logica fără rețea.

### 2.1 Contractul `UiDriver`

Avem nevoie de foarte puțin: să deschidem o adresă, să scriem într-un câmp, să apăsăm, să citim un text, să întrebăm dacă un element e vizibil și să aflăm pe ce pagină suntem. Șase metode. Fiecare adaptor (fake, Selenium, Playwright) le implementează în felul lui.

![Fig. 4 — Un singur contract, trei implementări](/images/sessions/java-kotlin-for-testing/jk_s7/fig04_adapter.png)

*Fig. 4 — Un singur contract (`UiDriver`), trei implementări:*

- **`FakeOrangeHrm`**: o simulare în memorie a paginilor Login, Dashboard și PIM, cu selectorii reali. Rulează în milisecunde, oriunde, inclusiv în compilatorul din browser.
- **`SeleniumUiDriver`**: delegă la `WebDriver` și adaugă așteptări explicite (Capitolul 3).
- **`PlaywrightUiDriver`**: delegă la `Page` și la `Locator`, care așteaptă singure (Capitolul 5).
- **Page Objects**: aceleași clase lucrează cu oricare dintre cele trei. Asta înseamnă *Dependency Inversion* în practică.

### 2.2 `FakeOrangeHrm` în Java 21

Selectorii din simulare sunt exact cei pe care i-am verificat live pe OrangeHRM OS 5.9.1. Simularea aruncă o excepție dacă încerci să atingi un element care nu e pe pagina curentă, la fel cum face Selenium cu `NoSuchElementException`. Așa prindem greșelile de logică din Page Objects fără să pornim un browser.

```java
import java.util.*;

/** Contractul minim de care au nevoie Page Object-urile noastre. */
interface UiDriver {
    void open(String path);
    void type(String locator, String text);
    void click(String locator);
    String text(String locator);
    boolean isVisible(String locator);
    String currentPath();
}

/** OrangeHRM 5.9.1 „de buzunar”: aceiași selectori ca site-ul real, fără browser. */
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
            throw new NoSuchElementException("Nu există pe pagină: " + loc + " (pagina: " + path + ")");
    }
}

class Main {
    public static void main(String[] args) {
        FakeOrangeHrm app = new FakeOrangeHrm();
        app.open(FakeOrangeHrm.LOGIN);
        app.type(FakeOrangeHrm.USER, "Admin");
        app.type(FakeOrangeHrm.PASS, "admin123");
        app.click(FakeOrangeHrm.SUBMIT);
        System.out.println("Pagina: " + app.currentPath());
        System.out.println("Breadcrumb: " + app.text(FakeOrangeHrm.CRUMB));
        app.log.forEach(System.out::println);
        try {
            app.type(FakeOrangeHrm.USER, "Admin");   // nu mai suntem pe login!
        } catch (NoSuchElementException e) {
            System.out.println("Prins: " + e.getMessage());
        }
    }
}
```
*Rezultatul rulării (Java 21):*

```text
Pagina: /web/index.php/dashboard/index
Breadcrumb: Dashboard
open /web/index.php/auth/login
type input[name=username] = Admin
type input[name=password] = ***
click button[type=submit]
Prins: Nu există pe pagină: input[name=username] (pagina: /web/index.php/dashboard/index)
```

Observă trei detalii, pentru că le vom refolosi:

- **`switch` ca expresie (Java 14+)** cu mai multe etichete pe aceeași ramură: `case USER, PASS, SUBMIT -> onLogin;`. Etichetele trebuie să fie constante la compilare, motiv pentru care selectorii sunt `static final String` inițializați cu literale.
- **Parola apare ca `***` în jurnal.** E o regulă de igienă pe care o vom regăsi în Allure (Sesiunea 8): nu lăsa niciodată credențiale în rapoarte sau în log-urile din CI.
- **`requireVisible`** imită comportamentul unui browser real: nu poți tasta într-un câmp care nu există pe pagina curentă.

### 2.3 Același contract în Kotlin 2.0

În Kotlin, contractul și simularea arată mai compact, mai ales datorită lui `when`, operatorului `in` pentru string-uri și proprietăților cu `private set`.

```kotlin
/** Contractul minim de care au nevoie Page Object-urile noastre. */
interface UiDriver {
    fun open(path: String)
    fun type(locator: String, text: String)
    fun click(locator: String)
    fun text(locator: String): String?
    fun isVisible(locator: String): Boolean
    val currentPath: String
}

/** OrangeHRM 5.9.1 „de buzunar”: aceiași selectori ca site-ul real, fără browser. */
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
            throw NoSuchElementException("Nu există pe pagină: $locator (pagina: $currentPath)")
    }
}

fun main() {
    val app = FakeOrangeHrm()
    app.open(FakeOrangeHrm.LOGIN)
    app.type(FakeOrangeHrm.USER, "Admin")
    app.type(FakeOrangeHrm.PASS, "admin123")
    app.click(FakeOrangeHrm.SUBMIT)
    println("Pagina: ${app.currentPath}")
    println("Breadcrumb: ${app.text(FakeOrangeHrm.CRUMB)}")
    app.log.forEach(::println)
    runCatching { app.type(FakeOrangeHrm.USER, "Admin") }   // nu mai suntem pe login!
        .onFailure { println("Prins: ${it.message}") }
}
```
*Rezultatul rulării (Kotlin 2.0.21):*

```text
Pagina: /web/index.php/dashboard/index
Breadcrumb: Dashboard
open /web/index.php/auth/login
type input[name=username] = Admin
type input[name=password] = ***
click button[type=submit]
Prins: Nu există pe pagină: input[name=username] (pagina: /web/index.php/dashboard/index)
```

#### ⚔️ Compară Java vs. Kotlin

| Aspect | ☕ Java 21 | 🟣 Kotlin 2.0 | Ce înseamnă pentru teste |
|---|---|---|---|
| Constante pentru selectori | `static final String` | `const val` în `companion object` | Ambele sunt constante la compilare, deci pot fi folosite ca etichete în `switch` / `when`. |
| Ramificare | `switch` ca expresie, `case A, B ->` | `when` (expresie sau instrucțiune) | `when` poate și să atribuie valori pe ramuri, fără `break`. |
| Proprietate citibilă din afară, scrisă doar din interior | getter + câmp privat | `override var currentPath ... private set` | În Kotlin interfața declară `val`, clasa o implementează cu `var` și setter privat. |
| Lucrul cu `null` | `getOrDefault`, verificări manuale | `?:` (Elvis), tipul `String?` | Kotlin te obligă să decizi ce faci când textul lipsește. |
| Excepții în demo | `try / catch` | `runCatching { }.onFailure { }` | Ambele variante sunt corecte; `runCatching` e util în scripturi scurte. |
| Linii de cod nevide (clasa `FakeOrangeHrm`) | 57 | 59 | Aici Kotlin nu câștigă nimic: logica domină, iar `when` cu ramuri pe mai multe rânduri ocupă spațiu. Diferența reală apare la Page Objects (Capitolul 4). |

> 💡 Știai că? Un *fake* (ca `FakeOrangeHrm`) nu este același lucru cu un *mock*. Un mock verifică **interacțiunile** („a fost apelat `click` o dată?”), un fake este o implementare simplificată, dar **funcțională**, a unei dependențe. Martin Fowler descrie diferența în articolul „Mocks Aren't Stubs” (2007). Pentru Page Objects, un fake e de obicei mai util: îți spune dacă pagina se comportă corect, nu doar dacă ai apelat metodele în ordinea „corectă”.

### 2.4 Ce NU poate face simularea

Un fake e un instrument de învățare și de testare rapidă a logicii, nu un înlocuitor al browserului. `FakeOrangeHrm` nu știe nimic despre JavaScript, animații, cereri AJAX care întârzie, ferestre modale sau CSS care ascunde un buton. Exact acolo apar cele mai multe probleme reale ale testelor UI, iar de ele se ocupă capitolele 3, 5 și 6. Regula pe care o folosim în curs: **logica Page Object-urilor se verifică pe fake, comportamentul aplicației se verifică în browser.** În Sesiunea 8 vom pune ambele niveluri în același pipeline de CI.

#### 🕵️ Ochiul de Tester: un fake care minte e mai rău decât niciun fake

Un fake are valoare doar dacă imită fidel aplicația reală în lucrurile pe care le testezi. Dacă `FakeOrangeHrm` ar accepta orice parolă, testele „login invalid” ar trece pe fake și ar pica în browser, iar echipa ar începe să ignore fie fake-ul, fie testele. De aceea am verificat live fiecare selector și fiecare mesaj („Invalid credentials”) înainte să-l punem în simulare și de aceea simularea aruncă excepție pentru selectori necunoscuți. Când aplicația reală se schimbă, actualizezi **întâi** fake-ul, apoi Page Objects.

#### 🧪 Exercițiu de reflexie

Adaugă (pe hârtie sau în editor) o metodă `pressKey(String locator, String key)` în contractul `UiDriver`. Ce trebuie să schimbi în `FakeOrangeHrm`? Dar în cele două adaptoare reale? Ce îți spune asta despre cât de mic e bine să fie un contract?

---


---

### ⚡ Mini-Lab Cap. 2: Verificare URL Dashboard (isDashboardUrl)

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

## **Capitolul 3: Page Objects în Java cu Selenium 4 ☕**

**🧠 Perspectivă**

În Sesiunea 4 am construit o ierarhie `BasePage` → pagini concrete și am discutat când merită moștenirea și când compoziția. În Sesiunea 3 am scris un mecanism de *retry* pentru acțiuni instabile. Acum le punem pe amândouă la treabă: o clasă de bază mică, cu tot ce au în comun paginile, și pagini concrete care vorbesc limba utilizatorului. Întâi scriem paginile peste contractul `UiDriver` și le rulăm pe JVM. Apoi scriem aceleași pagini direct cu Selenium 4, cum le vei găsi în majoritatea proiectelor Java din industrie.

### 3.1 Primele trei Page Objects, rulate pe un JVM real

Codul de mai jos folosește `UiDriver` și `FakeOrangeHrm` din secțiunea 2.2. Ca să nu repetăm 70 de linii în fiecare exemplu, le-am lăsat doar în fișierul complet din arhiva ZIP; compilatorul le primește exact ca în 2.2.

```java
// Folosește UiDriver și FakeOrangeHrm din secțiunea 2.2 (fișierul complet e în ZIP).

/** Ce au în comun toate paginile: driverul și verificarea că pagina s-a încărcat. */
abstract class BasePage {
    protected final UiDriver driver;
    protected BasePage(UiDriver driver) { this.driver = driver; }

    /** Fiecare pagină știe după ce își dă seama că s-a încărcat. */
    protected abstract boolean isLoaded();

    protected void ensureLoaded() {
        if (!isLoaded())
            throw new IllegalStateException(getClass().getSimpleName()
                + " nu s-a încărcat (pagina curentă: " + driver.currentPath() + ")");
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

    /** „(120) Records Found” -> 120 */
    int recordCount() {
        String t = driver.text(RECORDS);
        return Integer.parseInt(t.substring(t.indexOf('(') + 1, t.indexOf(')')));
    }

    @Override protected boolean isLoaded() { return driver.isVisible(RECORDS); }
}

class Main {
    public static void main(String[] args) {
        // Scenariul 1: login valid -> Dashboard -> PIM
        DashboardPage dashboard = new LoginPage(new FakeOrangeHrm())
            .open()
            .loginAs("Admin", "admin123");
        System.out.println("Titlu după login: " + dashboard.title());
        System.out.println("Angajați în PIM: " + dashboard.openPim().recordCount());

        // Scenariul 2: parolă greșită -> rămânem pe login, cu mesaj de eroare
        LoginPage login = new LoginPage(new FakeOrangeHrm())
            .open()
            .loginExpectingError("Admin", "gresit");
        System.out.println("Mesaj de eroare: " + login.errorMessage());

        // Scenariul 3: loginAs cu parolă greșită -> aflăm imediat, cu un mesaj clar
        try {
            new LoginPage(new FakeOrangeHrm()).open().loginAs("Admin", "gresit");
        } catch (IllegalStateException e) {
            System.out.println("Prins: " + e.getMessage());
        }
    }
}
```
*Rezultatul rulării (Java 21):*

```text
Titlu după login: Dashboard
Angajați în PIM: 120
Mesaj de eroare: Invalid credentials
Prins: DashboardPage nu s-a încărcat (pagina curentă: /web/index.php/auth/login)
```

Uită-te la cum se citește scenariul 1: `open()`, `loginAs(...)`, `openPim()`, `recordCount()`. Nu există niciun selector în `main`. Uită-te apoi la scenariul 3: dacă cineva folosește `loginAs` cu o parolă greșită, testul nu pică mai târziu, misterios, la „nu găsesc meniul PIM”, ci **imediat**, cu un mesaj care spune exact ce s-a întâmplat: Dashboard-ul nu s-a încărcat, iar noi suntem încă pe pagina de login. Asta face `ensureLoaded()` din constructor.

![Fig. 5 — Navigarea fluentă: fiecare acțiune întoarce pagina următoare](/images/sessions/java-kotlin-for-testing/jk_s7/fig05_fluent_navigation.png)

*Fig. 5 — Navigarea fluentă între Page Objects:*

- **`loginAs(...)`** întoarce `DashboardPage`, **`loginExpectingError(...)`** întoarce tot `LoginPage`. Două metode cu intenții diferite, nu un singur `login()` cu un `boolean` ascuns.
- **Tipul de return e documentație**: IDE-ul îți arată doar metodele care au sens pe pagina curentă. Nu poți apela `openPim()` pe pagina de login, pentru că nu compilează.
- **Constructorul verifică încărcarea**: dacă navigarea a eșuat, afli în pasul care a eșuat, nu trei pași mai târziu.

### 3.2 Aceeași pagină cu Selenium 4: locatori `By` și așteptări explicite

Acum scriem `LoginPage` exact cum arată într-un proiect real cu Selenium 4.54, în modulul `java-tests` al framework-ului (pachetul `eu.qualiadept.jvm.s7.selenium`). Codul folosește clase din biblioteca Selenium, deci nu poate rula pe serverul de compilare din curs; l-am verificat pe documentația oficială și îl găsești, gata de rulat cu Maven, în arhiva ZIP.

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
        return new DashboardPage(driver);   // constructorul așteaptă breadcrumb-ul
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

Câteva decizii, explicate pe rând:

- **`By` ca `private static final`**. Locatorul e o *descriere* a modului de căutare, nu elementul găsit. Poate fi o constantă, se poate reutiliza oricât și nu „expiră” când pagina se re-randează.
- **`WebDriverWait` în fiecare pagină, cu 10 secunde**. Timpul e un compromis. Prea mic dă teste instabile pe un CI încărcat, prea mare face ca un test cu adevărat picat să piardă minute. În Sesiunea 8 îl mutăm în configurație.
- **`elementToBeClickable` înainte de `clear()`/`sendKeys()`**. Un câmp poate exista în DOM, dar să fie acoperit de un overlay de încărcare. Așteptăm să poată primi interacțiune, nu doar să existe.
- **Constructorul `DashboardPage` așteaptă textul „Dashboard”** în breadcrumb. E echivalentul lui `ensureLoaded()` din simulare.

### 3.3 `@FindBy` și `PageFactory`: comod, dar cu grijă

Selenium pentru Java mai oferă un stil, foarte răspândit în tutorialele mai vechi: câmpuri `WebElement` adnotate cu `@FindBy` și inițializate de `PageFactory`.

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
        // Fiecare câmp devine un proxy: elementul e căutat abia la prima folosire,
        // cu reîncercări timp de cel mult 10 secunde.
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

Arată elegant și e scurt. Ce se întâmplă, de fapt: `initElements` nu caută nimic în momentul apelului, ci pune în fiecare câmp un **proxy** dinamic. Abia când apelezi `username.sendKeys(...)`, proxy-ul caută elementul (cu `AjaxElementLocatorFactory`, reîncercând până la 10 secunde).

| Criteriu | Locatori `By` + `WebDriverWait` | `@FindBy` + `PageFactory` |
|---|---|---|
| Unde e logica de căutare | explicită, în metodă | ascunsă în proxy |
| Așteptări pe condiții (clickable, text) | da, orice `ExpectedConditions` | doar „elementul există”, prin factory |
| Elemente re-randate (SPA-uri, Vue, React) | se caută din nou la fiecare apel | proxy-ul poate păstra o referință veche dacă folosești `@CacheLookup` |
| Folosire cu Kotlin | naturală | necesită `lateinit var` și adnotări pe câmp |
| Statut în documentația Selenium (decembrie 2026) | stilul folosit în documentația curentă | descris în secțiunea „Legacy / Selenium 2” |

Recomandarea noastră: **folosește locatori `By` pentru cod nou** și recunoaște `PageFactory` când îl întâlnești în proiecte existente. Nu e greșit, nu e „interzis” și nu trebuie rescris peste noapte. Dar într-o aplicație modernă, cum e OrangeHRM 5 (construită cu Vue), elementele sunt des distruse și recreate, iar controlul explicit asupra căutării și așteptării te scutește de multe `StaleElementReferenceException`. Simon Stewart, creatorul WebDriver și al lui `PageFactory`, a spus el însuși public, la o conferință Selenium, că nu mai recomandă folosirea lui.

#### 🕵️ Ochiul de Tester: `StaleElementReferenceException` nu e „un bug al Selenium”

Excepția apare când ai o referință la un `WebElement` găsit mai devreme, iar între timp pagina a înlocuit acel element în DOM (o re-randare după un filtru, o paginare, o validare). Elementul arată la fel pe ecran, dar e alt obiect. În OrangeHRM se întâmplă tipic în PIM: cauți un rând din tabel, apeși „Search” și tabelul e reconstruit. Testele care rețin `WebElement`-uri în câmpuri (cu `@CacheLookup`, în liste salvate sau în variabile din test) pică intermitent. Remediul nu e un `try/catch` cu reîncercare oarbă, ci păstrarea **locatorului** și căutarea elementului din nou, după ce aștepți condiția potrivită.

### 3.4 Așteptări: `Thread.sleep`, implicit, explicit

În QA Manual (Sesiunea 7) și în Python (Sesiunea 9) am discutat de ce `sleep` e dușmanul suitelor stabile. Pe scurt, pentru Java:

```java
// ❌ 1. Somn fix: lent când aplicația e rapidă, insuficient când e lentă
Thread.sleep(3000);

// ⚠️ 2. Așteptare implicită: se aplică ORICĂREI căutări findElement, pe toată durata sesiunii
driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(5));

// ✅ 3. Așteptare explicită: aștepți o condiție anume, pentru un element anume
new WebDriverWait(driver, Duration.ofSeconds(10))
    .until(ExpectedConditions.visibilityOfElementLocated(By.cssSelector(".oxd-alert-content-text")));
```

![Fig. 6 — Trei feluri de a aștepta același mesaj de eroare](/images/sessions/java-kotlin-for-testing/jk_s7/fig06_waits_timeline.png)

*Fig. 6 — Trei feluri de a aștepta mesajul „Invalid credentials”:*

- **`Thread.sleep(3000)`**: testul așteaptă 3 secunde chiar dacă mesajul a apărut după 0,4 secunde. Pe un CI lent, unde mesajul apare după 3,5 secunde, testul pică.
- **Așteptarea implicită**: e aplicată de driver fiecărei căutări. Pare comodă, dar face ca verificările de tipul „elementul NU există” să dureze de fiecare dată tot timpul de așteptare.
- **Așteptarea explicită**: testul continuă imediat ce condiția e îndeplinită și pică, cu un mesaj clar, doar după timpul maxim.
- **Regula din documentația Selenium**: nu combina așteptările implicite cu cele explicite. Documentația dă chiar exemplul unei așteptări implicite de 10 secunde și al uneia explicite de 15 secunde care pot produce un timeout abia după 20 de secunde.

Logica unei așteptări explicite e simplă: verifici condiția, dacă nu e îndeplinită dormi puțin și reîncerci, până expiră timpul. O scriem singuri, cu un ceas simulat ca să fie deterministă, și o vom refolosi în provocarea 3. Așa vezi că în `WebDriverWait` nu e nimic magic.

```java
import java.util.function.BooleanSupplier;

/** Un ceas pe care îl controlăm noi: „dormitul” doar avansează timpul. */
class FakeClock {
    long nowMs = 0;
    void sleep(long ms) { nowMs += ms; }
}

class Main {
    /** Așteaptă până când condiția devine adevărată; întoarce momentul (ms) sau -1 la timeout. */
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
        long appearsAt = 1300;   // mesajul apare după 1,3 s
        long t = waitUntil(() -> clock.nowMs >= appearsAt, 10_000, 250, clock);
        System.out.println("Mesajul a apărut după " + t + " ms (sleep(3000) ar fi pierdut " + (3000 - t) + " ms)");

        FakeClock clock2 = new FakeClock();
        long never = waitUntil(() -> false, 2_000, 500, clock2);
        System.out.println("Element care nu apare niciodată: " + never + " (timpul consumat: " + clock2.nowMs + " ms)");
    }
}
```
*Rezultatul rulării (Java 21):*

```text
Mesajul a apărut după 1500 ms (sleep(3000) ar fi pierdut 1500 ms)
Element care nu apare niciodată: -1 (timpul consumat: 2000 ms)
```

Observă că primul rezultat e 1500 de milisecunde, nu 1300: verificarea se face din 250 în 250 ms, deci condiția devine vizibilă la prima verificare de după 1300. `WebDriverWait` are implicit un interval de verificare de 500 ms, pe care îl poți schimba cu `pollingEvery(...)`.

### 3.5 Adaptorul Selenium pentru contractul `UiDriver`

Ca Page Objects scrise peste `UiDriver` să ruleze și în browser, avem nevoie de un adaptor. E singurul loc din framework care știe de `WebDriverWait`:

```java
package eu.qualiadept.jvm.s7.selenium;

import eu.qualiadept.jvm.s7.core.UiDriver;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.time.Duration;

/** Traduce contractul nostru în apeluri Selenium, cu așteptări explicite peste tot. */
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

Convenția `startsWith("//")` (XPath dacă începe cu două bare, altfel CSS) e simplă și suficientă pentru curs. Într-un proiect mare poți folosi un mic tip `Locator`, cu strategia explicită.

### 3.6 Testul JUnit 5 care folosește paginile

Testul final arată așa. Observă cât de puțin știe despre HTML: zero selectori, zero așteptări.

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
        driver = new ChromeDriver(options);   // Selenium Manager găsește singur chromedriver
    }

    @AfterEach
    void stopBrowser() {
        if (driver != null) driver.quit();
    }

    @Test
    @DisplayName("Adminul se loghează și ajunge pe Dashboard")
    void adminCanLogIn() {
        DashboardPage dashboard = new LoginPage(driver).open(BASE_URL).loginAs("Admin", "admin123");
        assertEquals("Dashboard", dashboard.title());
    }

    @Test
    @DisplayName("O parolă greșită afișează „Invalid credentials”")
    void wrongPasswordShowsError() {
        LoginPage login = new LoginPage(driver).open(BASE_URL).loginExpectingError("Admin", "gresit");
        assertEquals("Invalid credentials", login.errorMessage());
    }
}
```

#### 💡 Analogia QualiAdept: „Telecomanda cu butoane etichetate”

Selenium WebDriver e, la propriu, o telecomandă: protocolul W3C WebDriver trimite comenzi („apasă aici”, „scrie asta”) către un browser aflat, uneori, pe alt calculator. Fără Page Objects, fiecare test ține în mână o telecomandă universală cu 200 de butoane nemarcate și trebuie să știe pe de rost care face ce. Un Page Object e telecomanda simplificată, cu patru butoane mari și etichetate: „Login”, „Deschide PIM”, „Caută angajat”, „Ieși din cont”. Ce face fiecare buton „în spate” poate să se schimbe. Eticheta rămâne.

![Foto 2 — O telecomandă de televizor](/images/sessions/java-kotlin-for-testing/photos/jk_s7_remote.jpg)

*Foto 2 — WebDriver e o telecomandă pentru browser, iar un Page Object îi pune etichete clare pe butoane. Sursa: Raimond Spekking, Wikimedia Commons, licență CC BY-SA 4.0*

#### 🧪 Exercițiu de reflexie

În `LoginPage` (varianta Selenium) avem două metode, `loginAs` și `loginExpectingError`. Un coleg propune una singură: `login(user, pass, boolean expectSuccess)`. Scrie două argumente pentru varianta cu două metode și unul pentru varianta colegului. Apoi gândește-te: ce tip ar întoarce metoda lui?

---


---

### ⚡ Mini-Lab Cap. 3: Builder Selector data-testid (buildDataTestIdSelector)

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

## **Capitolul 4: Page Objects în Kotlin – `by lazy`, proprietăți și un DSL 🟣**

**🧠 Perspectivă**

În Sesiunea 3 am văzut funcțiile cu parametri impliciți și numiți și primele *extension functions*. În Sesiunea 4 am văzut `data class`, `object` și proprietățile Kotlin. Acum le combinăm pentru a scrie Page Objects care se citesc aproape ca un caz de test manual din QA Manual. Kotlin rulează pe același JVM și folosește aceleași biblioteci Selenium și Playwright ca Java. Diferența e doar în cât de mult cod de legătură trebuie să scrii și în cât de clar se vede intenția.

### 4.1 Aceleași pagini, în Kotlin

```kotlin
// Folosește UiDriver și FakeOrangeHrm din secțiunea 2.3 (fișierul complet e în ZIP).

abstract class BasePage(protected val driver: UiDriver) {
    protected abstract val isLoaded: Boolean
    protected fun ensureLoaded() =
        check(isLoaded) { "${this::class.simpleName} nu s-a încărcat (pagina curentă: ${driver.currentPath})" }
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
    /** „(120) Records Found” -> 120 */
    val recordCount get() = driver.text(RECORDS)!!.substringAfter('(').substringBefore(')').toInt()
}

fun main() {
    val dashboard = LoginPage(FakeOrangeHrm()).open().loginAs("Admin", "admin123")
    println("Titlu după login: ${dashboard.title}")
    println("Angajați în PIM: ${dashboard.openPim().recordCount}")

    val login = LoginPage(FakeOrangeHrm()).open().loginExpectingError("Admin", "gresit")
    println("Mesaj de eroare: ${login.errorMessage}")

    runCatching { LoginPage(FakeOrangeHrm()).open().loginAs("Admin", "gresit") }
        .onFailure { println("Prins: ${it.message}") }
}
```
*Rezultatul rulării (Kotlin 2.0.21):*

```text
Titlu după login: Dashboard
Angajați în PIM: 120
Mesaj de eroare: Invalid credentials
Prins: DashboardPage nu s-a încărcat (pagina curentă: /web/index.php/auth/login)
```

Ieșirea e identică cu cea din Java, cu o singură diferență: excepția e `IllegalStateException` aruncată de funcția standard `check(...)`, care face exact ce făcea `ensureLoaded()` în Java, într-o singură linie.

Ce merită remarcat în varianta Kotlin:

- **Proprietăți în loc de metode „getter”**: `dashboard.title`, `login.errorMessage`, `pim.recordCount`. Se citesc ca informații despre pagină, nu ca acțiuni.
- **`apply { ... }`** întoarce obiectul pe care a fost apelat, deci `open()` și `loginExpectingError()` sunt fluente fără `return this`.
- **`let { DashboardPage(driver) }`** transformă rezultatul (aici `Unit`) în pagina următoare, într-o singură expresie.
- **`private companion object`** ține selectorii privați și constanți, la fel ca `private static final` în Java.
- **`substringAfter('(')` / `substringBefore(')')`** fac parsarea textului „(120) Records Found” mult mai lizibilă decât `indexOf` + `substring`.

### 4.2 `by lazy`: inițializare la prima folosire

În Kotlin, o proprietate declarată `by lazy { ... }` este calculată **o singură dată, la primul acces**, iar rezultatul e păstrat. În Page Objects e util pentru obiecte scumpe sau care trebuie create abia după ce pagina există: un `WebDriverWait`, pagina următoare, o configurație citită din fișier.

```kotlin
class Report {
    init { println("1. Creez obiectul Report (ieftin)") }

    val expensiveSummary: String by lazy {
        println("3. Calculez rezumatul (scump), o singură dată")
        "42 de teste, 40 trecute"
    }
}

fun main() {
    val report = Report()
    println("2. Obiectul există, dar rezumatul nu a fost calculat încă")
    println("4. Prima citire: ${report.expensiveSummary}")
    println("5. A doua citire: ${report.expensiveSummary}")
}
```
*Rezultatul rulării (Kotlin 2.0.21):*

```text
1. Creez obiectul Report (ieftin)
2. Obiectul există, dar rezumatul nu a fost calculat încă
3. Calculez rezumatul (scump), o singură dată
4. Prima citire: 42 de teste, 40 trecute
5. A doua citire: 42 de teste, 40 trecute
```

![Fig. 7 — Ciclul de viață al unei proprietăți `by lazy`](/images/sessions/java-kotlin-for-testing/jk_s7/fig07_lazy_lifecycle.png)

*Fig. 7 — Ciclul de viață al unei proprietăți `by lazy`:*

- **La construirea obiectului** nu se întâmplă nimic: blocul `lazy { ... }` doar e reținut.
- **La primul acces** blocul rulează, iar rezultatul e salvat. Implicit, inițializarea e sincronizată, deci sigură și la acces din mai multe fire de execuție.
- **La accesele următoare** se întoarce valoarea salvată, fără să mai ruleze blocul.
- **În Page Objects**: bun pentru `WebDriverWait`, pentru pagina următoare sau pentru date de configurare; **periculos** pentru `WebElement`-uri pe pagini care se re-randează (vezi „Ochiul de Tester” de mai jos).

![Foto 3 — Un leneș într-un copac](/images/sessions/java-kotlin-for-testing/photos/jk_s7_sloth.jpg)

*Foto 3 — Leneșul nu face nimic până nu e absolut necesar, iar apoi ține minte rezultatul. Exact așa lucrează `by lazy`. Sursa: Vertebrate Zoology Curator, Wikimedia Commons, licență CC0*

#### 🕵️ Ochiul de Tester: `by lazy` pentru un `WebElement` este un `@CacheLookup` deghizat

Un coleg scrie `val searchButton: WebElement by lazy { driver.findElement(By.cssSelector("button[type='submit']")) }` și e mulțumit că elementul e căutat „doar o dată”. Pe pagina PIM din OrangeHRM, după primul „Search”, formularul poate fi re-randat de Vue. Al doilea click folosește referința veche și primești `StaleElementReferenceException`, intermitent, mai ales pe CI. Regula noastră: **`by lazy` pentru obiecte stabile (wait-uri, pagini, configurație), niciodată pentru `WebElement`**. Pentru elemente, ține locatorul (`By` sau `Locator` în Playwright) și caută din nou la fiecare acțiune.

### 4.3 Un mic DSL pentru scenarii care se citesc ca un caz de test

Kotlin permite funcții care primesc o lambda **cu receptor** (`LoginForm.() -> Unit`). În interiorul lambdei, `this` este obiectul receptor, deci poți scrie `username = "Admin"` fără prefix. Așa se construiesc DSL-urile (limbaje mici, specializate), pe care le vei întâlni în Kotest, Ktor sau Gradle Kotlin DSL.

```kotlin
// Folosește UiDriver și FakeOrangeHrm din secțiunea 2.3 (fișierul complet e în ZIP).

/** Datele formularului de login, completate în DSL. */
class LoginForm {
    var username = ""
    var password = ""
}

/** Punctul de intrare al DSL-ului: un „robot” care știe să lucreze cu OrangeHRM. */
class OrangeHrmRobot(private val driver: UiDriver) {
    val steps = mutableListOf<String>()

    fun login(block: LoginForm.() -> Unit) {
        val form = LoginForm().apply(block)
        driver.open(FakeOrangeHrm.LOGIN)
        driver.type(FakeOrangeHrm.USER, form.username)
        driver.type(FakeOrangeHrm.PASS, form.password)
        driver.click(FakeOrangeHrm.SUBMIT)
        steps += "login ca ${form.username}"
    }

    fun openPim() {
        driver.click(FakeOrangeHrm.MENU_PIM)
        steps += "deschid PIM"
    }

    infix fun shouldSeeBreadcrumb(expected: String) {
        val actual = driver.text(FakeOrangeHrm.CRUMB)
        check(actual == expected) { "Breadcrumb: așteptam „$expected”, am găsit „$actual”" }
        steps += "văd breadcrumb-ul „$actual”"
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
            login { username = "Admin"; password = "gresit" }
            this shouldSeeBreadcrumb "Dashboard"
        }
    }.onFailure { println("Scenariu picat corect: ${it.message}") }
}
```
*Rezultatul rulării (Kotlin 2.0.21):*

```text
1. login ca Admin
2. văd breadcrumb-ul „Dashboard”
3. deschid PIM
4. văd breadcrumb-ul „PIM”
Scenariu picat corect: Nu există pe pagină: h6.oxd-topbar-header-breadcrumb-module (pagina: /web/index.php/auth/login)
```

Scenariul din `main` se citește aproape ca pașii unui caz de test manual: login cu Admin, văd Dashboard, deschid PIM, văd PIM. Iar în al doilea scenariu observi că DSL-ul nu ascunde erorile: pagina de login nu are breadcrumb, deci `driver.text(...)` aruncă excepția din simulare, cu pagina curentă în mesaj.

> 💡 Știai că? `infix fun` îți permite să apelezi o funcție cu un singur parametru fără punct și paranteze: `this shouldSeeBreadcrumb "PIM"`. Kotest folosește exact acest mecanism pentru aserțiunile `actual shouldBe expected` din Sesiunea 5. Funcțiile `infix` trebuie să fie membri sau extension functions, iar în interiorul unei lambde cu receptor ai nevoie de `this` explicit în stânga.

#### 🧪 Exercițiu de reflexie

DSL-urile sunt plăcute de citit, dar pot ascunde prea mult. Gândește-te la un coleg nou în echipă care vede doar `orangeHrm(driver) { login { ... } }`. Ce informații îi lipsesc ca să înțeleagă de ce a picat un test? Cum ai putea păstra lizibilitatea și totuși să-i arăți pașii? Indiciu: lista `steps` din exemplu e un început, iar în Sesiunea 8 o vom transforma în pași Allure.

### 4.4 Kotlin cu Selenium: aceleași biblioteci, mai puțin cod de legătură

Kotlin folosește direct biblioteca Selenium pentru Java, fără niciun adaptor special. Iată `LoginPage` pentru modulul `kotlin-tests` (pachetul `eu.qualiadept.jvm.s7.selenium`), verificată pe documentația Selenium 4.54:

```kotlin
package eu.qualiadept.jvm.s7.selenium

import org.openqa.selenium.By
import org.openqa.selenium.WebDriver
import org.openqa.selenium.WebElement
import org.openqa.selenium.support.ui.ExpectedConditions
import org.openqa.selenium.support.ui.WebDriverWait
import java.time.Duration

/** O singură extensie, refolosită de toate paginile. */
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

Observă trei lucruri. `WebDriverWait` e `by lazy` (obiect stabil, deci sigur), dar locatorii sunt simple valori `By`. Extensia `WebDriverWait.clickable(...)` e scrisă o dată și face fiecare rând de interacțiune lizibil. Iar `.text` în loc de `.getText()`: Kotlin transformă automat getter-ii Java în proprietăți.

![Fig. 8 — Același Page Object, linii de cod nevide](/images/sessions/java-kotlin-for-testing/jk_s7/fig08_loc_comparison.png)

*Fig. 8 — Câte linii de cod nevide au paginile din acest capitol, în cele două limbaje:*

- **Măsurătoarea e pe codul real din curs**: `LoginPage`, `DashboardPage` și `PimPage` peste `UiDriver` (secțiunile 3.1 și 4.1) și `LoginPage` cu Selenium (3.2 și 4.4).
- **Kotlin e mai scurt în principal datorită proprietăților, `apply` / `let` și lipsei de `return this`.**
- **Mai scurt nu înseamnă automat mai bun**: o echipă care cunoaște doar Java va citi mai repede varianta Java. Alegerea limbajului e o decizie de echipă, nu de stil personal.

#### ⚔️ Compară Java vs. Kotlin

| Construct | ☕ Java 21 | 🟣 Kotlin 2.0 | Recomandare pentru Page Objects |
|---|---|---|---|
| Metodă fluentă | `LoginPage open() { ...; return this; }` | `fun open() = apply { ... }` | Ambele bune; în Kotlin dispare zgomotul. |
| Informație despre pagină | `String title()` | `val title get() = ...` | Proprietățile Kotlin se citesc natural în teste. |
| Verificarea încărcării | `if (!isLoaded()) throw new IllegalStateException(...)` | `check(isLoaded) { "..." }` | Același efect, aceeași excepție. |
| Inițializare amânată | câmp `null` + verificare, sau `Supplier` | `by lazy { ... }` | Doar pentru obiecte stabile, nu pentru elemente. |
| Helper refolosit de toate paginile | metodă în `BasePage` | extension function | Extensiile nu cer moștenire. |
| Scenarii lizibile | metode fluente | DSL cu lambda cu receptor | DSL-ul doar dacă echipa îl înțelege și îl întreține. |

---


---

### ⚡ Mini-Lab Cap. 4: Raportare Pas DSL (formatDslStep)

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

## **Capitolul 5: Playwright for Java – locatori care așteaptă singuri 🎭**

**🧠 Perspectivă**

Până aici, fiecare interacțiune din Selenium a fost precedată de o așteptare explicită: `elementToBeClickable`, `visibilityOfElementLocated`, `textToBePresentInElementLocated`. Funcționează, dar e mult cod repetitiv. Playwright, lansat de Microsoft pe 31 ianuarie 2020, a pornit de la întrebarea: „Și dacă fiecare acțiune ar ști singură să aștepte?”. Playwright are API oficial pentru Java, iar Kotlin îl folosește direct. În QualiAdept ai întâlnit Playwright și în cursul de TypeScript: conceptele de aici (locatori, auto-waiting, aserțiuni care reîncearcă) sunt aceleași, doar sintaxa e de JVM.

### 5.1 De unde vine numele (și de ce contează)

Echipa care a construit Playwright venea de la Google, unde crease **Puppeteer**, biblioteca Node.js pentru controlul Chrome. Un *puppeteer* e un păpușar: trage sforile unei marionete. Un *playwright* e un dramaturg: scrie toată piesa, cu mai mulți actori (Chromium, Firefox, WebKit) și mai multe scene (contexte izolate de browser). Metafora e chiar fidelă tehnic: Playwright pornește browsere, creează pentru fiecare test un `BrowserContext` izolat (cookie-uri, stocare și sesiune proprii, ca un profil nou) și coordonează pagini, cereri de rețea și evenimente.

![Foto 4 — Marionete la un teatru de păpuși din Plön](/images/sessions/java-kotlin-for-testing/photos/jk_s7_marionette.jpg)

*Foto 4 — Puppeteer („păpușarul”) trage sforile unui singur browser. Și driverul WebDriver pentru Firefox se numește Marionette. Sursa: Jürgen Howaldt, Wikimedia Commons, licență CC BY-SA 2.0 de*

![Foto 5 — Portretul lui William Shakespeare](/images/sessions/java-kotlin-for-testing/photos/jk_s7_shakespeare.jpg)

*Foto 5 — Playwright („dramaturgul”) scrie toată piesa: mai multe browsere, mai multe contexte, un singur scenariu. Sursa: atribuit lui John Taylor, Wikimedia Commons, domeniu public*

### 5.2 Auto-waiting: ce verifică Playwright înainte de fiecare acțiune

Când scrii `page.locator("button[type=submit]").click()`, Playwright nu dă click imediat. Întâi găsește elementul și verifică, în buclă, o serie de condiții de **actionability**. Abia când toate sunt îndeplinite face click-ul. Dacă nu se îndeplinesc în timpul maxim (implicit 30 de secunde pentru acțiuni), aruncă o eroare care spune exact ce condiție a lipsit.

![Fig. 9 — Verificările automate făcute de Playwright înainte de un click](/images/sessions/java-kotlin-for-testing/jk_s7/fig09_actionability.png)

*Fig. 9 — Verificările de actionability, conform documentației Playwright:*

- **Visible**: elementul are dimensiuni și nu e ascuns prin `visibility:hidden`.
- **Stable**: elementul nu se mișcă (nu e în mijlocul unei animații).
- **Receives Events**: elementul nu e acoperit de altul, de exemplu de un overlay de încărcare sau de un banner de cookie-uri.
- **Enabled**: elementul nu e dezactivat.
- **Editable** (doar pentru `fill`): câmpul nu e `readonly`.
- **Pentru tester**: aproape toate `WebDriverWait`-urile din Capitolul 3 dispar. Rămân doar așteptările pentru starea *aplicației* (de exemplu, „tabelul s-a reîncărcat”), pe care le exprimi prin aserțiuni.

### 5.3 Page Object cu Playwright, în Java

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
        username.fill(user);       // așteaptă singur: visible, enabled, editable
        password.fill(pass);
        loginButton.click();       // așteaptă singur: visible, stable, receives events, enabled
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

Diferența esențială față de Selenium: un `Locator` din Playwright **nu e un element găsit**, ci o rețetă de căutare, evaluată din nou la fiecare acțiune. E echivalentul unui `By` din Selenium, nu al unui `WebElement`. De aceea îl poți ține în câmpuri `final` fără riscul de *stale element*.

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

### 5.4 Aserțiunile Playwright: „web-first”, cu reîncercare

Playwright for Java vine cu propriile aserțiuni, în `PlaywrightAssertions`. Ele **reîncearcă** până când condiția e adevărată (implicit 5 secunde), deci înlocuiesc atât așteptarea, cât și verificarea:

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
    void newContext() {              // fiecare test primește un „profil” curat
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
        LoginPage login = new LoginPage(page).open(BASE_URL).loginExpectingError("Admin", "gresit");
        assertThat(login.error()).hasText("Invalid credentials");
    }
}
```

Observă cum `@BeforeAll` pornește browserul o singură dată (lent), iar `@BeforeEach` creează un `BrowserContext` nou pentru fiecare test (rapid și izolat). E exact separarea pe care am discutat-o în Sesiunea 5 la ciclul de viață JUnit.

> 💡 Știai că? Prima rulare Playwright descarcă browserele (Chromium, Firefox, WebKit) într-un director local. Din Maven, comanda din documentația oficială este `mvn exec:java -e -D exec.mainClass=com.microsoft.playwright.CLI -D exec.args="install --with-deps"`. Pe un runner de CI o rulezi o dată per job, apoi poți păstra directorul în cache. Detaliile vin în Sesiunea 8.

#### 🕵️ Ochiul de Tester: aserțiunea care reîncearcă vs. aserțiunea care fotografiază

Compară `assertThat(dashboard.breadcrumb()).hasText("Dashboard")` cu `assertEquals("Dashboard", dashboard.breadcrumb().textContent())`. Ambele par să verifice același lucru. Prima reîncearcă până la 5 secunde, deci trece imediat ce pagina termină de încărcat. A doua citește textul **o dată**, în momentul apelului. Dacă Vue încă nu a randat breadcrumb-ul, citește un text gol și pică. Pe laptopul tău trece, pe CI pică „din când în când”. Cu Playwright, folosește aserțiunile `PlaywrightAssertions` pentru tot ce ține de pagină și pe cele din JUnit/AssertJ/Kotest doar pentru valori deja citite și stabile.

### 5.5 Playwright din Kotlin

Kotlin folosește același API Java, cu câteva comodități: `by lazy` pentru locatorii derivați, `apply` pentru metode fluente și funcții de extensie pentru repetițiile din proiect.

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
    /** Câmpul „Employee Id”, găsit după eticheta vizibilă, nu după poziție. */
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

Aici `by lazy` pe un `Locator` e sigur, spre deosebire de `WebElement` în Selenium: locatorul e doar rețeta de căutare, evaluată din nou la fiecare `click()`.

### 5.6 Selenium sau Playwright? O comparație cinstită

| Criteriu | Selenium 4.54 | Playwright for Java 1.65 |
|---|---|---|
| Standard | W3C WebDriver (plus WebDriver BiDi, în curs de adoptare) | nu e standard W3C: clientul Java vorbește cu un driver Playwright, care folosește protocoale specifice fiecărui motor (CDP pentru Chromium, build-uri adaptate pentru Firefox și WebKit) |
| Browsere | Chrome, Edge, Firefox, Safari, plus grid-uri și furnizori cloud | Chromium, Firefox, WebKit (build-uri descărcate de Playwright), plus Chrome și Edge instalate |
| Așteptări | explicite, scrise de tine (`WebDriverWait`) | automate pentru acțiuni, plus aserțiuni care reîncearcă |
| Izolare între teste | o sesiune de browser per test (lentă) sau curățare manuală | `BrowserContext` nou per test, rapid |
| Rețea | interceptare prin BiDi (API în evoluție) | `page.route(...)`: interceptare și răspunsuri simulate, matur |
| Ecosistem Java | uriaș: Selenide, Serenity, Appium, Grid, ani de răspunsuri pe forumuri | mai tânăr, dar documentat oficial pentru Java |
| Mobil nativ | da, prin Appium (tot protocolul WebDriver) | nu (doar emulare de viewport mobil în browser) |
| Când îl alegi | suite existente, Appium, browsere reale variate, cerințe de conformitate cu standardul | proiecte noi Web, aplicații SPA dinamice, nevoie de stabilitate și viteză |

#### ⚔️ Compară Java vs. Kotlin

| Aspect | ☕ Java + Playwright | 🟣 Kotlin + Playwright |
|---|---|---|
| Opțiuni de apel | `new Page.GetByRoleOptions().setName("Login")` | `Page.GetByRoleOptions().setName("Login")` (fără `new`) |
| Câmpuri locator | `private final Locator x;` + atribuire în constructor | `private val x = page.locator(...)`, direct la declarare |
| Metode fluente | `return this;` | `= apply { ... }` |
| Locatori derivați, folosiți rar | inițializare în constructor | `by lazy { ... }` |
| Aserțiuni | `assertThat(locator).hasText(...)` | același apel; poți scrie o extensie `infix fun Locator.shouldHaveText(...)` |

---


---

### ⚡ Mini-Lab Cap. 5: Acțiuni Auto-Wait Playwright (isPlaywrightAutoWaitAction)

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

## **Capitolul 6: Selectori robuști și sincronizare pe o aplicație reală 🎯**

**🧠 Perspectivă**

În QA Manual (Sesiunea 7) ai învățat să folosești Inspect Element și consola DevTools ca să găsești un element. În Python (Sesiunea 8) am discutat strategiile de localizare din Selenium. Aici le transformăm într-o politică de echipă: o ierarhie clară a selectorilor, verificați pe aplicația reală înainte de a ajunge în Page Objects. Un Page Object nu e mai bun decât cel mai slab selector din el.

### 6.1 Ierarhia selectorilor

![Fig. 10 — Piramida selectorilor: de la cel mai robust la cel mai fragil](/images/sessions/java-kotlin-for-testing/jk_s7/fig10_locator_pyramid.png)

*Fig. 10 — Piramida selectorilor, de sus în jos, de la cel mai robust la cel mai fragil:*

- **Atribute dedicate testării** (`data-testid`, `data-qa`): puse de dezvoltatori anume pentru teste. Nu se schimbă la redesign. Cea mai bună variantă, dacă poți negocia cu echipa de front-end.
- **Rol + nume accesibil** (`getByRole(BUTTON, "Login")`): stabil și, ca bonus, verifică indirect accesibilitatea.
- **Atribute funcționale stabile** (`name="username"`, `type="submit"`, `href$='/pim/viewPimModule'`): legate de funcție, nu de aspect.
- **Clasele unui design system** (`.oxd-alert-content-text`, `.oxd-table-card`): acceptabile când sunt semantice și folosite în toată aplicația.
- **XPath relativ, ancorat într-un text vizibil** (`//label[text()='Employee Id']/ancestor::...//input`): util când HTML-ul nu oferă altceva.
- **XPath absolut, indici de poziție, clase generate** (`/html/body/div[2]/...`, `:nth-child(7)`, `data-v-1f99f73c`): de evitat. Se strică la prima modificare de layout sau la primul build nou.

### 6.2 Selectorii OrangeHRM 5.9.1, verificați live

Am verificat fiecare selector de mai jos pe demo-ul public OrangeHRM, pe 4 decembrie 2026, direct în browser (versiunea afișată în subsolul paginii: „OrangeHRM OS 5.9.1”).

| Pagină | Element | Selector folosit în curs | Nivel în piramidă |
|---|---|---|---|
| Login | câmp utilizator | `input[name=username]` | atribut funcțional |
| Login | câmp parolă | `input[name=password]` | atribut funcțional |
| Login | buton „Login” | `button[type=submit]` sau rolul BUTTON cu numele „Login” | funcțional / rol |
| Login | mesaj de eroare | `.oxd-alert-content-text` („Invalid credentials”) | design system |
| Dashboard | titlul paginii | `h6.oxd-topbar-header-breadcrumb-module` | design system |
| Dashboard | meniul PIM | `a[href$='/pim/viewPimModule']` | atribut funcțional |
| Dashboard | căutarea din meniu | `input.oxd-input[placeholder=Search]` | funcțional |
| PIM | câmpul „Employee Id” | `//label[text()='Employee Id']/ancestor::div[contains(@class,'oxd-input-group')]//input` | XPath relativ |
| PIM | butonul „Search” | `button[type=submit]` / rolul BUTTON „Search” | funcțional / rol |
| PIM | rândurile tabelului | `.oxd-table-card` (50 pe pagină) | design system |
| PIM | numărul de rezultate | `//span[contains(normalize-space(.), 'Record')]` („(120) Records Found”) | XPath relativ |

![Fig. 11 — Harta paginilor OrangeHRM folosite în curs, cu selectorii lor](/images/sessions/java-kotlin-for-testing/jk_s7/fig11_orangehrm_map.png)

*Fig. 11 — Harta paginilor OrangeHRM folosite în curs:*

- **Trei pagini, trei Page Objects**: `LoginPage`, `DashboardPage`, `PimPage`.
- **Săgețile** sunt metodele care întorc pagina următoare: `loginAs(...)`, `openPim()`.
- **Selectorii** sunt cei din tabelul de mai sus. Fiecare apare într-un singur loc din cod.

#### 🕵️ Ochiul de Tester: `data-v-75e744cd` nu e un atribut, e o amprentă de build

Inspectând câmpul „Employee Name” din PIM, vei vedea ceva de genul `<input data-v-75e744cd="" placeholder="Type for hints...">`. Atributele `data-v-...` sunt generate de Vue pentru CSS-ul cu scop limitat (*scoped CSS*). Valoarea vine dintr-un hash al componentei și se poate schimba la următorul build, fără ca cineva din echipă să fi atins acel câmp. Un selector `input[data-v-75e744cd]` va trece azi și va pica după următorul deploy. Același lucru e valabil pentru clasele generate de CSS Modules sau de Tailwind cu nume aleatorii. Regula: dacă un atribut arată ca un hash, nu e pentru tine.

### 6.3 Construim selectori în cod, nu prin copy-paste

Selectorii par simple string-uri, dar au capcane. Cea mai cunoscută: un text care conține apostrof (`Supervisor's Name`) strică un XPath scris cu ghilimele simple. Un mic helper, testat o dată, rezolvă problema pentru toată echipa. O vom folosi și în provocarea 1.

```java
import java.util.*;

class Main {
    /** Literal XPath sigur pentru orice text: alege ghilimelele potrivite sau folosește concat(). */
    static String xpathLiteral(String text) {
        if (!text.contains("'")) return "'" + text + "'";
        if (!text.contains("\"")) return "\"" + text + "\"";
        StringJoiner parts = new StringJoiner(", \"'\", ", "concat(", ")");
        for (String piece : text.split("'", -1)) parts.add("'" + piece + "'");
        return parts.toString();
    }

    /** Selector CSS pentru un atribut, cu valoarea între ghilimele. */
    static String cssAttr(String tag, String attr, String value) {
        return tag + "[" + attr + "=\"" + value.replace("\"", "\\\"") + "\"]";
    }

    public static void main(String[] args) {
        System.out.println(xpathLiteral("Employee Id"));
        System.out.println(xpathLiteral("Supervisor's Name"));
        System.out.println(xpathLiteral("It's \"fine\""));
        System.out.println(cssAttr("input", "name", "username"));
        System.out.println(cssAttr("a", "title", "Raport \"lunar\""));
    }
}
```
*Rezultatul rulării (Java 21):*

```text
'Employee Id'
"Supervisor's Name"
concat('It', "'", 's "fine"')
input[name="username"]
a[title="Raport \"lunar\""]
```

```kotlin
/** Literal XPath sigur pentru orice text: alege ghilimelele potrivite sau folosește concat(). */
fun xpathLiteral(text: String): String = when {
    '\'' !in text -> "'$text'"
    '"' !in text -> "\"$text\""
    else -> text.split("'").joinToString(", \"'\", ", prefix = "concat(", postfix = ")") { "'$it'" }
}

/** Selector CSS pentru un atribut, cu valoarea între ghilimele. */
fun cssAttr(tag: String, attr: String, value: String) =
    "$tag[$attr=\"${value.replace("\"", "\\\"")}\"]"

fun main() {
    println(xpathLiteral("Employee Id"))
    println(xpathLiteral("Supervisor's Name"))
    println(xpathLiteral("It's \"fine\""))
    println(cssAttr("input", "name", "username"))
    println(cssAttr("a", "title", "Raport \"lunar\""))
}
```
*Rezultatul rulării (Kotlin 2.0.21):*

```text
'Employee Id'
"Supervisor's Name"
concat('It', "'", 's "fine"')
input[name="username"]
a[title="Raport \"lunar\""]
```

Cazul al treilea e cel interesant: un text care conține **ambele** tipuri de ghilimele nu poate fi scris ca un singur literal XPath 1.0 (versiunea folosită de browsere). Singura soluție corectă e `concat(...)` din bucăți. Un selector scris de mână ar fi greșit aici aproape sigur.

### 6.4 Sincronizare: ce aștepți, de fapt

Cele mai multe teste UI instabile nu au selectori greșiți, ci **așteaptă lucrul greșit**. Câteva situații tipice în OrangeHRM și ce ar trebui să aștepți în fiecare:

| Situație | Greșit | Corect (Selenium) | Corect (Playwright) |
|---|---|---|---|
| După login | `sleep(3000)` | text „Dashboard” în breadcrumb | `assertThat(breadcrumb).hasText("Dashboard")` |
| După „Search” în PIM | numărul de rânduri imediat | dispariția indicatorului de încărcare, apoi rândurile | `assertThat(rows).not().hasCount(0)` sau textul cu numărul de rezultate |
| Mesaj de eroare | `findElement` imediat după click | `visibilityOfElementLocated(ERROR)` | `assertThat(error).hasText(...)` |
| Element care trebuie să dispară | `findElements(...).isEmpty()` imediat | `invisibilityOfElementLocated(...)` | `assertThat(locator).isHidden()` |

#### 🧪 Exercițiu de reflexie

Deschide OrangeHRM, pagina PIM, cu DevTools pe tab-ul Network. Apasă „Search” și uită-te ce cereri pleacă și cât durează. Apoi răspunde: care ar fi semnalul cel mai sigur că tabelul s-a actualizat? Rândurile? Textul „Records Found”? Răspunsul cererii de rețea? Fiecare variantă are un dezavantaj; notează-l.

---


---

### ⚡ Mini-Lab Cap. 6: Scor Stabilitate Selector (scoreSelectorStability)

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

## **Capitolul 7: Anti-pattern-uri, Matricea de Decizie și AI Guardrails 🧭**

**🧠 Perspectivă**

Un Page Object Model prost implementat e mai rău decât niciunul: adaugă un strat de cod de întreținut, fără să ofere stabilitate. În Sesiunea 4 am vorbit despre moștenire vs. compoziție, iar în Sesiunea 5 despre teste care „nu pot pica”. Aici adunăm greșelile frecvente pe care le vezi în code review-uri de framework-uri UI, inclusiv pe cele pe care le introduc asistenții AI când le ceri „generează-mi un Page Object pentru pagina asta”.

### 7.1 Anti-pattern-uri clasice

| Anti-pattern | Cum arată | De ce doare | Remediu |
|---|---|---|---|
| Pagina-„zeu” | `OrangeHrmPage` cu 120 de metode pentru toată aplicația | nimeni nu mai știe ce face; conflicte la fiecare merge | o clasă per pagină sau per componentă (meniu, tabel, formular) |
| Aserțiuni ascunse | `loginAs()` face și `assertEquals("Dashboard", ...)` | testul nu mai decide ce verifică; mesajele de eșec sunt confuze | paginile întorc informații, testele verifică |
| `Thread.sleep` | `Thread.sleep(2000)` după fiecare click | suite lente și totuși instabile | așteptări explicite sau auto-waiting |
| `WebElement` expus | `public WebElement getSubmitButton()` | testele ajung să facă click direct, ocolind pagina | metode de acțiune: `submit()` |
| Driver static global | `public static WebDriver DRIVER` | testele paralele își calcă pe picioare | driver injectat prin constructor, unul per test |
| XPath absolut | `/html/body/div[1]/div/div[2]/form/div[3]/button` | se strică la orice schimbare de layout | ierarhia din 6.1 |
| Date de test în pagină | `loginAsAdmin()` cu parola scrisă în clasă | parole în cod, imposibil de schimbat per mediu | datele vin din test sau din configurație (Sesiunea 8) |
| Ierarhie adâncă | `BasePage → AuthenticatedPage → AdminPage → PimBasePage → PimPage` | o schimbare sus strică totul jos | moștenire de un nivel, compoziție pentru rest |

![Fig. 12 — Opt anti-pattern-uri și remediile lor](/images/sessions/java-kotlin-for-testing/jk_s7/fig12_antipatterns.png)

*Fig. 12 — Opt anti-pattern-uri frecvente în Page Objects:*

- **Roșu**: ce găsești des în code review.
- **Verde**: remediul, deja aplicat în paginile din acest curs.
- **Cel mai scump pe termen lung**: driverul static global, pentru că blochează rularea în paralel, deci și scalarea suitei pe CI (Sesiunea 8).

### 7.2 Matricea de Decizie QualiAdept

Patru decizii pe care le iei la începutul fiecărui proiect UI pe JVM:

| Decizie | Alege varianta A când… | Alege varianta B când… |
|---|---|---|
| **Selenium** (A) vs. **Playwright** (B) | ai suite existente, ai nevoie de Appium pentru mobil nativ, de Safari pe macOS real sau de un grid de browsere reale | pornești un proiect nou de Web, aplicația e un SPA dinamic, vrei izolare per test și interceptare de rețea |
| **Java** (A) vs. **Kotlin** (B) | echipa știe Java, proiectul principal e în Java, vrei angajări ușoare | echipa de dezvoltare scrie deja Kotlin (Android, Spring cu Kotlin), vrei DSL-uri și null safety la compilare |
| **`By` / `Locator`** (A) vs. **`@FindBy` / `PageFactory`** (B) | cod nou, aplicații dinamice, Kotlin | întreții un framework existent construit pe PageFactory; refactorizezi treptat |
| **Metode fluente** (A) vs. **DSL** (B) | echipă mixtă, mulți colegi noi, depanare frecventă | echipă stabilă, scenarii foarte repetitive, vrei teste citite de analiști de business |

> 💡 Știai că? Nu trebuie să alegi „un limbaj pentru totdeauna”. Datorită interoperabilității 100% binare dintre Java și Kotlin (Sesiunea 1), un proiect poate avea Page Objects în Java și teste noi în Kotlin, în același modul Maven. Framework-ul final din Sesiunea 8 face exact asta: un modul `java-tests` și un modul `kotlin-tests`, peste aceleași concepte.

### 7.3 The Tester's Eye & AI Guardrails: Page Objects generate de AI

Cere unui asistent AI „scrie-mi un Page Object Selenium în Java pentru pagina de login OrangeHRM” și vei primi, aproape sigur, cod care compilează și arată profesionist. Iată ce am găsit, tipic, în astfel de răspunsuri, și cum îl verifici:

| Ce produce des AI-ul | De ce e o problemă | Verificarea ta |
|---|---|---|
| Selectori inventați (`#loginButton`, `#txtUsername`) | sunt din versiunea veche OrangeHRM 4.x sau pur și simplu nu există | caută fiecare selector în consola DevTools: `document.querySelectorAll('...')` sau `$x('...')` |
| `Thread.sleep(2000)` „ca să fie sigur” | testul devine lent și tot instabil | niciun `sleep` în Page Objects; caută-l automat la code review (`grep -rn "Thread.sleep" src/`) |
| `driver.findElement(...)` direct în test | testul ocolește Page Object-ul | code review: testele nu conțin selectori |
| API-uri vechi sau inexistente (`new WebDriverWait(driver, 10)`) | constructorul cu secunde ca `long` a fost marcat învechit în Selenium 4 și scos ulterior; forma corectă e `Duration.ofSeconds(10)` | compilează pe versiunea din `pom.xml`; nu accepta cod necompilat |
| Aserțiuni în Page Object | amestecă responsabilitățile | regulile din 1.2 |
| `PageFactory` cu `@CacheLookup` peste tot | elemente vechi pe un SPA | `By` sau `Locator` |

Practica pe care o recomandăm în echipele QualiAdept, în trei pași:

1. **AI-ul scrie, tu verifici selectorii** pe aplicația reală, înainte de prima rulare.
2. **Rulezi logica paginii pe un fake** (cum am făcut cu `FakeOrangeHrm`), ca să prinzi greșelile de navigare fără browser.
3. **Treci codul printr-un mic „linter”** care caută anti-pattern-urile din 7.1. Prima lui piesă, clasificatorul de locatori fragili, o construiești chiar tu, în provocarea 4.

#### 💡 Analogia QualiAdept: „Stagiarul foarte rapid”

Un asistent AI e ca un stagiar extrem de rapid, care a citit tot internetul până acum un an sau doi și nu a văzut niciodată aplicația voastră. Îți aduce în 10 secunde o pagină de cod frumos formatată. Nu îl trimiți acasă pentru asta, dar nici nu pui codul în producție fără să te uiți pe el. Verifici întâi ce nu avea cum să știe: selectorii de azi ai aplicației și versiunile bibliotecilor din proiect.

#### 🧪 Exercițiu de reflexie

Cere unui asistent AI un Page Object pentru pagina PIM din OrangeHRM (în Java sau Kotlin, la alegere). Verifică fiecare selector în DevTools și notează câți există cu adevărat. Apoi caută în cod `sleep`, `findElement` în teste și aserțiuni în pagină. Păstrează rezultatul: îl vei folosi ca date de intrare în provocarea 4.


---

### ⚡ Mini-Lab Cap. 7: Detector Anti-Pattern POM (isAntiPattern)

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

## **Capitolul 8: Provocări interactive – Java și Kotlin 💻**

**🧠 Perspectivă**

Am construit Page Objects peste un driver simulat, peste Selenium și peste Playwright, am învățat ierarhia selectorilor și am văzut ce greșește de obicei un asistent AI. Acum e rândul tău. Cele patru provocări de mai jos sunt exact provocările interactive de pe LMS (aceleași ID-uri, același cod de pornire, aceleași teste). Fiecare lucrează pe o bucată de „inteligență” pe care un framework UI real o are în interior: construcția de selectori, alegerea paginii după URL, logica unei așteptări explicite și code review-ul locatorilor.

Toate se rezolvă de două ori, ☕ în Java 21 și 🟣 în Kotlin 2.0. Programele de mai jos sunt complete: conțin funcția ta și un mini-framework de testare care afișează `PASS` / `FAIL` pentru fiecare test. Le poți rula așa cum sunt în IntelliJ IDEA, în compilatorul de pe LMS sau în orice compilator online Java/Kotlin. Codul de pornire rulează, dar pică cel puțin un test; treaba ta e să le faci pe toate verzi.

> 💡 Știai că? Pe LMS nu scrii tot programul: editorul îți arată doar funcția, iar butonul „Verifică Soluția” rulează aceleași teste din tabelul fiecărei provocări. Soluțiile complete, rulate pe Java 21 și Kotlin 2.0.21 reale, sunt în Anexă.

### Provocarea 1: Locatorul CSS după Atribut

**Scenariu:** În LoginPage din OrangeHRM, câmpurile au atributele name="username" și name="password", iar butonul are type="submit". În loc să scrii manual zeci de selectori, Page Object-ul tău îi construiește dintr-un singur helper, ca să arate toți la fel.

**Dificultate:** ușor · **Concepte:** localizatori CSS pe atribute · data-testid · Page Object: locatori într-un singur loc · escaparea ghilimelelor  
**Material:** Sesiunea 7 – Page Object Model: @FindBy și locatori stabili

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

### Provocarea 2: Ce Page Object Corespunde URL-ului Curent?

**Scenariu:** După login, testul tău trebuie să știe pe ce pagină a ajuns, ca să întoarcă Page Object-ul potrivit (return new DashboardPage(driver)). Un redirect neașteptat spre login, după expirarea sesiunii, trebuie recunoscut imediat.

**Dificultate:** ușor · **Concepte:** un Page Object pentru fiecare pagină · rutarea după URL · contains și ordinea verificărilor  
**Material:** Sesiunea 7 – De ce POM rămâne standardul de aur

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

### Provocarea 3: Simularea unei Așteptări Explicite

**Scenariu:** WebDriverWait din Selenium verifică implicit condiția la fiecare 500 ms. Cu un Thread.sleep(5000), testul tău aștepta mereu 5 secunde, chiar dacă butonul apărea după 300 ms. Vrei să vezi cifric cât câștigi cu o așteptare explicită.

**Dificultate:** mediu · **Concepte:** așteptările explicite (WebDriverWait) · polling și timeout · bucla while · de ce nu Thread.sleep  
**Material:** Sesiunea 7 – Sincronizări explicite în Page Objects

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

### Provocarea 4: Code Review pentru Locatori Fragili

**Scenariu:** La code review, colegul a adăugat în LoginPage locatorul /html/body/div[1]/div/div[2]/form/button. Merge azi, dar se strică la prima schimbare de layout. Vrei ca un mic linter de locatori din proiect să-l semnaleze automat.

**Dificultate:** mediu · **Concepte:** calitatea locatorilor · XPath absolut vs. atribute stabile · code review pentru Page Objects  
**Material:** Sesiunea 7 – Locatori stabili în Page Objects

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

## **Capitolul 9: Recapitulare, concluzii și misiunea practică 🏁**

**🧠 Perspectivă**

Sesiunea 7 a fost despre un singur lucru: cum faci ca testele de interfață să supraviețuiască schimbărilor aplicației. Page Object Model nu e o modă și nici o cerință a vreunui instrument; e o regulă de organizare a codului care mută „cum se face” din teste în pagini. Cu Selenium, Playwright, Java sau Kotlin, ideea rămâne aceeași.

### 9.1 Ce am învățat

| Subiect | Ideea principală | Unde l-ai exersat |
|---|---|---|
| Page Object Model | testele spun **ce** vrei; paginile știu **cum** se face | Capitolele 1–2, `FakeOrangeHrm` |
| Contractul `UiDriver` | aceleași pagini peste un fake, Selenium sau Playwright | 2.1, 3.5, 5.3 |
| Selenium 4 în Java | locatori `By`, `WebDriverWait`, `Duration.ofSeconds` | Capitolul 3 |
| `@FindBy` și `PageFactory` | comode, dar fragile pe aplicații dinamice | 3.3 |
| Kotlin | `by lazy`, proprietăți, un DSL care se citește ca un caz de test | Capitolul 4 |
| Playwright for Java | auto-waiting, `Locator`, aserțiuni web-first cu reîncercare | Capitolul 5 |
| Selectori | `data-testid` / rol / text > `id` > CSS > XPath relativ > XPath absolut | Capitolul 6, provocările 1 și 4 |
| Sincronizare | aștepți o stare, nu un număr de secunde | 3.4, 6.4, provocarea 3 |
| AI Guardrails | verifici selectorii pe aplicația reală și rulezi logica pe un fake | 7.3 |

### 9.2 Cele cinci reguli QualiAdept pentru Page Objects

1. **Niciun selector în teste.** Dacă un test conține `By.cssSelector(...)` sau `page.locator(...)`, locul lui e într-o pagină.
2. **Nicio aserțiune în pagini.** Paginile întorc date sau alte pagini; testul decide ce e corect.
3. **Nicio pauză fixă.** `Thread.sleep` nu are ce căuta într-un Page Object. Aștepți o condiție.
4. **Un singur loc pentru fiecare selector.** Când OrangeHRM schimbă butonul de login, modifici o linie.
5. **Datele vin din afară.** Utilizatori, parole și URL-uri vin din test sau din configurație, niciodată scrise în pagină.

#### 💡 Analogia QualiAdept: „Harta de metrou”

Un Page Object e ca harta de metrou a unui oraș. Călătorul nu are nevoie să știe pe sub ce străzi trec tunelurile (selectorii, DOM-ul); îi ajunge să știe stațiile și legăturile dintre ele (paginile și acțiunile). Când primăria mută o intrare de metrou, schimbă harta într-un singur loc. Călătorii nu își rescriu traseele.

### 9.3 Misiunea practică

Construiește un mic framework de Page Objects pentru OrangeHRM (https://opensource-demo.orangehrmlive.com), în limbajul preferat:

1. **Trei pagini:** `LoginPage`, `DashboardPage` și `EmployeeListPage` (PIM → Employee List), cu metode fluente care întorc pagina următoare.
2. **Selectori verificați:** folosește selectorii din 6.2 și verifică-i pe aplicația reală în DevTools, înainte de prima rulare.
3. **Doi adaptori:** rulează aceleași pagini mai întâi peste `FakeOrangeHrm`, apoi peste Selenium 4 sau Playwright.
4. **Trei teste:** login reușit, login cu parolă greșită (mesajul „Invalid credentials”) și căutarea unui angajat după nume.
5. **Code review:** trece fiecare selector prin funcția `selectorRisk` din provocarea 4 și înlocuiește tot ce iese `BRITTLE`.
6. **Bonus:** scrie același test o dată în Java și o dată în Kotlin și compară numărul de linii, ca în Fig. 8.

Pune proiectul pe GitHub: în Sesiunea 8 îl transformăm în framework-ul final, cu rapoarte Allure și rulare automată în GitHub Actions.

#### 🧪 Exercițiu de reflexie

Gândește-te la ultima aplicație pe care ai testat-o manual. Ce trei pagini ai modela primele ca Page Objects și de ce tocmai acelea? Care e pagina cu cei mai instabili selectori și ce `data-testid` ai cere echipei de dezvoltare să adauge?

## **Capitolul Bonus: Când interfața a schimbat regulile jocului – trei povești reale 📚**

**🧠 Perspectivă**

Testele de interfață au cel mai scurt termen de garanție din tot codul de test: depind de browser, de framework-ul aplicației și de deciziile de design ale altora. Cele trei povești de mai jos arată ce se întâmplă când lucrurile pe care te bazai se schimbă peste noapte și de ce o arhitectură cu Page Objects și adaptori te protejează.

### B.1 Selenium IDE și Firefox 55 (2017): instrumentul care a dispărut odată cu browserul

Primul Selenium IDE era un add-on pentru Firefox, construit pe vechiul sistem de extensii al browserului. Mii de testeri înregistrau scenarii cu el, click cu click, fără să scrie cod. În august 2017, echipa Selenium a anunțat pe blogul proiectului vestea proastă: de la Firefox 55, Selenium IDE nu mai funcționează. Mozilla trecea la noul format de extensii WebExtensions, iar vechiul add-on nu mai avea pe nimeni care să-l rescrie la timp.

Echipele care aveau suite întregi doar ca înregistrări IDE au rămas peste noapte cu două opțiuni: să înghețe browserul la o versiune veche sau să rescrie testele. Un Selenium IDE nou, reconstruit ca extensie modernă pentru Chrome și Firefox, a apărut abia în anii următori.

#### 🕵️ Ochiul de Tester: înregistrarea nu e arhitectură

Un test înregistrat leagă scenariul de un instrument și de selectorii de la momentul înregistrării. Un Page Object leagă scenariul de un **contract** (`UiDriver`), pe care îl poți implementa cu alt instrument. Dacă mâine dispare driverul tău preferat, rescrii un adaptor, nu sute de teste.

### B.2 Protractor (2021–2023): sfârșitul unui framework de testare oficial

Protractor a fost, ani la rând, instrumentul oficial de testare end-to-end pentru aplicațiile Angular, construit peste WebDriver. În aprilie 2021, echipa Angular a propus oprirea dezvoltării lui. În august 2022 a anunțat oficial calendarul, iar la sfârșitul lui august 2023 Protractor a ajuns la capătul suportului, cu recomandarea de a migra spre alte instrumente, precum Playwright, Cypress sau WebdriverIO.

Pentru multe companii, asta a însemnat proiecte de migrare de luni de zile. Cel mai greu au migrat suitele în care selectorii și așteptările erau împrăștiate prin teste. Cele cu Page Objects curate au mutat, în mare, doar stratul de pagini.

#### 🕵️ Ochiul de Tester: întreabă cât trăiește instrumentul

Când alegi un framework de testare, întreabă și „cine îl întreține și cât timp?”, nu doar „ce știe să facă?”. Selenium și Playwright au comunități și finanțare stabile azi, dar regula rămâne: ține logica de test independentă de instrument, ca o migrare să fie o schimbare de adaptor.

### B.3 Aplicația Sonos (2024): o interfață nouă care a stricat ce mergea

În mai 2024, Sonos a lansat o aplicație mobilă complet reconstruită pentru sistemele sale audio. Noul design trebuia să fie mai rapid și mai ușor de personalizat. În practică, din prima versiune lipseau funcții de bază pe care utilizatorii le foloseau zilnic, precum alarmele și temporizatoarele, iar multe acțiuni simple erau mai lente sau nu mergeau deloc.

Valul de reclamații a obligat compania să-și ceară scuze public și să amâne lansarea unor produse noi. Conducerea a estimat, în august 2024, costul reparațiilor și al recâștigării clienților la aproximativ 20–30 de milioane de dolari, iar la începutul lui 2025 directorul general a renunțat la funcție.

![Foto 6 — O boxă Sonos One](/images/sessions/java-kotlin-for-testing/photos/jk_s7_sonos.jpg)

*Foto 6 — O boxă Sonos One. În 2024, problema nu a fost hardware-ul, ci aplicația care îl controla. Sursa: Ajay Suresh, Wikimedia Commons, licență CC BY 2.0*

#### 🕵️ Ochiul de Tester: o suită de regresie pe fluxurile utilizatorilor

O rescriere de interfață e momentul în care o suită de regresie UI își merită cel mai mult banii. Dacă fiecare flux important („setez o alarmă”, „caut în bibliotecă”) are un test scris prin Page Objects, poți rula aceleași scenarii pe aplicația veche și pe cea nouă și vezi imediat ce lipsește. Testele descriu **ce** face utilizatorul, nu **cum** arată ecranul, deci supraviețuiesc redesign-ului.

> 💡 Știai că? Cifrele din această poveste sunt cele raportate public de presă și de companie în 2024–2025 (de exemplu The Verge, Ars Technica, CNBC); costul total real e greu de măsurat exact.

## **Anexa: Soluțiile provocărilor 🔑**

Soluțiile de mai jos au fost rulate pe Java 21 și Kotlin 2.0.21 reale. Sub fiecare apel `check` vezi, ca comentariu `// →`, rezultatul real al rulării.

### A.1 Provocarea 1: Locatorul CSS după Atribut

```java
// Provocarea 1 – solutie (Java)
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
        String details = ok ? "" : " | asteptat: " + expected + ", primit: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("Campul username din OrangeHRM", cssByAttribute("input", "name", "username"), "input[name='username']");
        // → PASS Campul username din OrangeHRM
        check("Butonul de submit", cssByAttribute("button", "type", "submit"), "button[type='submit']");
        // → PASS Butonul de submit
        check("Fara tag: doar atributul", cssByAttribute(null, "data-testid", "login"), "[data-testid='login']");
        // → PASS Fara tag: doar atributul
        check("Tag gol: doar atributul", cssByAttribute("", "placeholder", "Username"), "[placeholder='Username']");
        // → PASS Tag gol: doar atributul
        check("Valori cu spatii", cssByAttribute("a", "title", "Add Employee"), "a[title='Add Employee']");
        // → PASS Valori cu spatii
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 5/5 teste trecute
    }
}
```

```kotlin
// Provocarea 1 – solutie (Kotlin)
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
    val details = if (ok) "" else " | asteptat: $expected, primit: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("Campul username din OrangeHRM", cssByAttribute("input", "name", "username"), "input[name='username']")
    // → PASS Campul username din OrangeHRM
    check("Butonul de submit", cssByAttribute("button", "type", "submit"), "button[type='submit']")
    // → PASS Butonul de submit
    check("Fara tag: doar atributul", cssByAttribute(null, "data-testid", "login"), "[data-testid='login']")
    // → PASS Fara tag: doar atributul
    check("Tag gol: doar atributul", cssByAttribute("", "placeholder", "Username"), "[placeholder='Username']")
    // → PASS Tag gol: doar atributul
    check("Valori cu spatii", cssByAttribute("a", "title", "Add Employee"), "a[title='Add Employee']")
    // → PASS Valori cu spatii
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 5/5 teste trecute
}
```

### A.2 Provocarea 2: Ce Page Object Corespunde URL-ului Curent?

```java
// Provocarea 2 – solutie (Java)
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
        String details = ok ? "" : " | asteptat: " + expected + ", primit: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("Pagina de login", pageForUrl("https://opensource-demo.orangehrmlive.com/web/index.php/auth/login"), "LoginPage");
        // → PASS Pagina de login
        check("Dashboard-ul dupa login", pageForUrl("https://opensource-demo.orangehrmlive.com/web/index.php/dashboard/index"), "DashboardPage");
        // → PASS Dashboard-ul dupa login
        check("Lista de angajati din PIM", pageForUrl("https://opensource-demo.orangehrmlive.com/web/index.php/pim/viewEmployeeList"), "EmployeeListPage");
        // → PASS Lista de angajati din PIM
        check("Adaugare angajat", pageForUrl("https://opensource-demo.orangehrmlive.com/web/index.php/pim/addEmployee"), "AddEmployeePage");
        // → PASS Adaugare angajat
        check("Modul fara Page Object (Leave)", pageForUrl("https://opensource-demo.orangehrmlive.com/web/index.php/leave/viewLeaveList"), "UnknownPage");
        // → PASS Modul fara Page Object (Leave)
        check("URL null", pageForUrl(null), "UnknownPage");
        // → PASS URL null
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 6/6 teste trecute
    }
}
```

```kotlin
// Provocarea 2 – solutie (Kotlin)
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
    val details = if (ok) "" else " | asteptat: $expected, primit: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("Pagina de login", pageForUrl("https://opensource-demo.orangehrmlive.com/web/index.php/auth/login"), "LoginPage")
    // → PASS Pagina de login
    check("Dashboard-ul dupa login", pageForUrl("https://opensource-demo.orangehrmlive.com/web/index.php/dashboard/index"), "DashboardPage")
    // → PASS Dashboard-ul dupa login
    check("Lista de angajati din PIM", pageForUrl("https://opensource-demo.orangehrmlive.com/web/index.php/pim/viewEmployeeList"), "EmployeeListPage")
    // → PASS Lista de angajati din PIM
    check("Adaugare angajat", pageForUrl("https://opensource-demo.orangehrmlive.com/web/index.php/pim/addEmployee"), "AddEmployeePage")
    // → PASS Adaugare angajat
    check("Modul fara Page Object (Leave)", pageForUrl("https://opensource-demo.orangehrmlive.com/web/index.php/leave/viewLeaveList"), "UnknownPage")
    // → PASS Modul fara Page Object (Leave)
    check("URL null", pageForUrl(null), "UnknownPage")
    // → PASS URL null
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 6/6 teste trecute
}
```

### A.3 Provocarea 3: Simularea unei Așteptări Explicite

```java
// Provocarea 3 – solutie (Java)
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
        String details = ok ? "" : " | asteptat: " + expected + ", primit: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("Vizibil la 1200 ms, polling la 500 ms: 4 verificari", pollsUntilVisible(1200, 500, 10000), 4);
        // → PASS Vizibil la 1200 ms, polling la 500 ms: 4 verificari
        check("Deja vizibil: o singura verificare", pollsUntilVisible(0, 500, 10000), 1);
        // → PASS Deja vizibil: o singura verificare
        check("Exact la un moment de polling", pollsUntilVisible(1000, 500, 10000), 3);
        // → PASS Exact la un moment de polling
        check("Apare dupa timeout: -1", pollsUntilVisible(12000, 500, 10000), -1);
        // → PASS Apare dupa timeout: -1
        check("Ultima verificare exact la timeout reuseste", pollsUntilVisible(10000, 500, 10000), 21);
        // → PASS Ultima verificare exact la timeout reuseste
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 5/5 teste trecute
    }
}
```

```kotlin
// Provocarea 3 – solutie (Kotlin)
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
    val details = if (ok) "" else " | asteptat: $expected, primit: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("Vizibil la 1200 ms, polling la 500 ms: 4 verificari", pollsUntilVisible(1200, 500, 10000), 4)
    // → PASS Vizibil la 1200 ms, polling la 500 ms: 4 verificari
    check("Deja vizibil: o singura verificare", pollsUntilVisible(0, 500, 10000), 1)
    // → PASS Deja vizibil: o singura verificare
    check("Exact la un moment de polling", pollsUntilVisible(1000, 500, 10000), 3)
    // → PASS Exact la un moment de polling
    check("Apare dupa timeout: -1", pollsUntilVisible(12000, 500, 10000), -1)
    // → PASS Apare dupa timeout: -1
    check("Ultima verificare exact la timeout reuseste", pollsUntilVisible(10000, 500, 10000), 21)
    // → PASS Ultima verificare exact la timeout reuseste
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 5/5 teste trecute
}
```

### A.4 Provocarea 4: Code Review pentru Locatori Fragili

```java
// Provocarea 4 – solutie (Java)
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
        String details = ok ? "" : " | asteptat: " + expected + ", primit: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("XPath absolut: BRITTLE", selectorRisk("/html/body/div[1]/div/div[2]/form/button"), "BRITTLE");
        // → PASS XPath absolut: BRITTLE
        check("nth-child: BRITTLE", selectorRisk(".oxd-table-row:nth-child(3) .oxd-table-cell"), "BRITTLE");
        // → PASS nth-child: BRITTLE
        check("data-testid: PREFERRED", selectorRisk("[data-testid='login']"), "PREFERRED");
        // → PASS data-testid: PREFERRED
        check("Dupa id: PREFERRED", selectorRisk("#username"), "PREFERRED");
        // → PASS Dupa id: PREFERRED
        check("Atribut name: OK", selectorRisk("input[name='username']"), "OK");
        // → PASS Atribut name: OK
        check("Gol: INVALID", selectorRisk("   "), "INVALID");
        // → PASS Gol: INVALID
        check("null: INVALID", selectorRisk(null), "INVALID");
        // → PASS null: INVALID
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 7/7 teste trecute
    }
}
```

```kotlin
// Provocarea 4 – solutie (Kotlin)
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
    val details = if (ok) "" else " | asteptat: $expected, primit: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("XPath absolut: BRITTLE", selectorRisk("/html/body/div[1]/div/div[2]/form/button"), "BRITTLE")
    // → PASS XPath absolut: BRITTLE
    check("nth-child: BRITTLE", selectorRisk(".oxd-table-row:nth-child(3) .oxd-table-cell"), "BRITTLE")
    // → PASS nth-child: BRITTLE
    check("data-testid: PREFERRED", selectorRisk("[data-testid='login']"), "PREFERRED")
    // → PASS data-testid: PREFERRED
    check("Dupa id: PREFERRED", selectorRisk("#username"), "PREFERRED")
    // → PASS Dupa id: PREFERRED
    check("Atribut name: OK", selectorRisk("input[name='username']"), "OK")
    // → PASS Atribut name: OK
    check("Gol: INVALID", selectorRisk("   "), "INVALID")
    // → PASS Gol: INVALID
    check("null: INVALID", selectorRisk(null), "INVALID")
    // → PASS null: INVALID
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 7/7 teste trecute
}
```
