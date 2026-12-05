---
title: "Session 4: OOP & Data Classes — Classes, Interfaces, Records and Data Classes for Test Frameworks"
description: "OOP, classes, encapsulation, Java Records vs. Kotlin Data Classes, interfaces, sealed hierarchies, and polymorphism for test frameworks, with 4 interactive challenges."
---

<script setup>
// jvm-s4-c1
const jvm_s4_c1_title = "Challenge 1: A User's JSON Payload"
const jvm_s4_c1_description = "Implement buildUserPayload(email, role, active) that returns EXACTLY the compact JSON text {\"email\":\"<email>\",\"role\":\"<role>\",\"active\":<true|false>}, with no spaces. active is a boolean, so it is NOT wrapped in quotes."
const jvm_s4_c1_hint = "Quotes inside a String are escaped: \\\". In Java you concatenate pieces: \"{\\\"email\\\":\\\"\" + email + \"\\\",...\". In Kotlin you can use a template: \"{\\\"email\\\":\\\"$email\\\",...}\"."
const jvm_s4_c1_initialJava = `public class UserPayload {
    // {"email":"...","role":"...","active":true}  (compact, no spaces)
    public static String buildUserPayload(String email, String role, boolean active) {
        // TODO: build the JSON; active has NO quotes
        return "{}";
    }

    public static void main(String[] args) {
        System.out.println(buildUserPayload("ana.pop@qualiadept.eu", "admin", true));
    }
}`
const jvm_s4_c1_initialKotlin = `// {"email":"...","role":"...","active":true}  (compact, no spaces)
fun buildUserPayload(email: String, role: String, active: Boolean): String {
    // TODO: build the JSON with a String template; active has NO quotes
    return "{}"
}

fun main() {
    println(buildUserPayload("ana.pop@qualiadept.eu", "admin", true))
}`
const jvm_s4_c1_javaSolution = `public class UserPayload {
    public static String buildUserPayload(String email, String role, boolean active) {
        return "{\\"email\\":\\"" + email + "\\",\\"role\\":\\"" + role + "\\",\\"active\\":" + active + "}";
    }
}`
const jvm_s4_c1_kotlinSolution = `fun buildUserPayload(email: String, role: String, active: Boolean): String {
    return "{\\"email\\":\\"$email\\",\\"role\\":\\"$role\\",\\"active\\":$active}"
}`
const jvm_s4_c1_tests = [
  {
    "name": "Active user",
    "call": "buildUserPayload(\"ana.pop@qualiadept.eu\", \"admin\", true)",
    "expected": "{\"email\":\"ana.pop@qualiadept.eu\",\"role\":\"admin\",\"active\":true}"
  },
  {
    "name": "Inactive user: false without quotes",
    "call": "buildUserPayload(\"qa.bot@qualiadept.eu\", \"viewer\", false)",
    "expected": "{\"email\":\"qa.bot@qualiadept.eu\",\"role\":\"viewer\",\"active\":false}"
  },
  {
    "name": "Diacritics are kept",
    "call": "buildUserPayload(\"stefan@qualiadept.eu\", \"recenzent-șef\", true)",
    "expected": "{\"email\":\"stefan@qualiadept.eu\",\"role\":\"recenzent-șef\",\"active\":true}"
  },
  {
    "name": "Empty fields, correct structure",
    "call": "buildUserPayload(\"\", \"\", false)",
    "expected": "{\"email\":\"\",\"role\":\"\",\"active\":false}"
  }
]

// jvm-s4-c2
const jvm_s4_c2_title = "Challenge 2: The Rules of a Valid User"
const jvm_s4_c2_description = "Implement isValidUser(email, role) that returns true only if: email is not null, contains \"@\", and neither starts nor ends with \"@\"; and role is one of \"admin\", \"editor\" or \"viewer\" (exactly that, lowercase)."
const jvm_s4_c2_hint = "Combine the conditions with &&, starting with email != null (short-circuiting protects you from a NullPointerException). For the role use List.of(\"admin\", \"editor\", \"viewer\").contains(role) in Java and listOf(...).contains(role) in Kotlin. Trap: in Java, List.of(...).contains(null) throws a NullPointerException, so check role != null first."
const jvm_s4_c2_initialJava = `import java.util.List;

public class UserRules {
    // email: not null, contains "@", does not start/end with "@"
    // role: "admin", "editor" or "viewer"
    public static boolean isValidUser(String email, String role) {
        // TODO: combine every rule with &&
        return email.contains("@");
    }

    public static void main(String[] args) {
        System.out.println(isValidUser("ana@qualiadept.eu", "admin"));
        System.out.println(isValidUser("ana@qualiadept.eu", "root"));
    }
}`
const jvm_s4_c2_initialKotlin = `// email: not null, contains "@", does not start/end with "@"
// role: "admin", "editor" or "viewer"
fun isValidUser(email: String?, role: String?): Boolean {
    // TODO: combine every rule with &&
    return email != null
}

fun main() {
    println(isValidUser("ana@qualiadept.eu", "admin"))
    println(isValidUser("ana@qualiadept.eu", "root"))
}`
const jvm_s4_c2_javaSolution = `import java.util.List;

public class UserRules {
    public static boolean isValidUser(String email, String role) {
        boolean emailOk = email != null
            && email.contains("@")
            && !email.startsWith("@")
            && !email.endsWith("@");
        // List.of(...).contains(null) -> NullPointerException in Java
        boolean roleOk = role != null && List.of("admin", "editor", "viewer").contains(role);
        return emailOk && roleOk;
    }
}`
const jvm_s4_c2_kotlinSolution = `fun isValidUser(email: String?, role: String?): Boolean {
    val emailOk = email != null && email.contains("@") && !email.startsWith("@") && !email.endsWith("@")
    val roleOk = listOf("admin", "editor", "viewer").contains(role)
    return emailOk && roleOk
}`
const jvm_s4_c2_tests = [
  {
    "name": "Valid admin",
    "call": "isValidUser(\"ana@qualiadept.eu\", \"admin\")",
    "expected": true
  },
  {
    "name": "Valid viewer",
    "call": "isValidUser(\"qa.bot@qualiadept.eu\", \"viewer\")",
    "expected": true
  },
  {
    "name": "Unknown role",
    "call": "isValidUser(\"ana@qualiadept.eu\", \"root\")",
    "expected": false
  },
  {
    "name": "An uppercase role is not accepted",
    "call": "isValidUser(\"ana@qualiadept.eu\", \"Admin\")",
    "expected": false
  },
  {
    "name": "Email without @",
    "call": "isValidUser(\"ana.qualiadept.eu\", \"editor\")",
    "expected": false
  },
  {
    "name": "Email starting with @",
    "call": "isValidUser(\"@qualiadept.eu\", \"editor\")",
    "expected": false
  },
  {
    "name": "Null email, no NullPointerException",
    "call": "isValidUser(null, \"admin\")",
    "expected": false
  },
  {
    "name": "Null role",
    "call": "isValidUser(\"ana@qualiadept.eu\", null)",
    "expected": false
  }
]

// jvm-s4-c3
const jvm_s4_c3_title = "Challenge 3: The Account Balance Without Rounding Errors"
const jvm_s4_c3_description = "Implement formatBalance(amountCents, currency) that receives the amount in minor units (cents, a non-negative integer) and returns the text \"<units>.<cents> <currency>\", with exactly 2 digits for the cents. Examples: 12345 -> \"123.45 RON\", 5 -> \"0.05 RON\", 1000 -> \"10.00 EUR\"."
const jvm_s4_c3_hint = "cents = amountCents % 100; units = (amountCents - cents) / 100 – that way the division is exact. If cents < 10, add a leading \"0\". In Kotlin use braces inside the template: \"${units}.${cents} $currency\"."
const jvm_s4_c3_initialJava = `public class Money {
    // 12345 -> "123.45 RON", 5 -> "0.05 RON" (cents always on 2 digits)
    public static String formatBalance(int amountCents, String currency) {
        // TODO: split units from cents with % and pad the cents with a leading "0"
        return (amountCents / 100.0) + " " + currency;
    }

    public static void main(String[] args) {
        System.out.println(formatBalance(12345, "RON"));
        System.out.println(formatBalance(1000, "EUR"));
    }
}`
const jvm_s4_c3_initialKotlin = `// 12345 -> "123.45 RON", 5 -> "0.05 RON" (cents always on 2 digits)
fun formatBalance(amountCents: Int, currency: String): String {
    // TODO: split units from cents with % and pad the cents with a leading "0"
    val approx = amountCents / 100.0
    return "$approx $currency"
}

fun main() {
    println(formatBalance(12345, "RON"))
    println(formatBalance(1000, "EUR"))
}`
const jvm_s4_c3_javaSolution = `public class Money {
    public static String formatBalance(int amountCents, String currency) {
        int cents = amountCents % 100;
        int units = (amountCents - cents) / 100;
        String centsText = cents < 10 ? "0" + cents : "" + cents;
        return units + "." + centsText + " " + currency;
    }
}`
const jvm_s4_c3_kotlinSolution = `fun formatBalance(amountCents: Int, currency: String): String {
    val cents = amountCents % 100
    val units = (amountCents - cents) / 100
    var centsText = "" + cents
    if (cents < 10) {
        centsText = "0" + cents
    }
    return "\${units}.\${centsText} $currency"
}`
const jvm_s4_c3_tests = [
  {
    "name": "12345 cents = 123.45 RON",
    "call": "formatBalance(12345, \"RON\")",
    "expected": "123.45 RON"
  },
  {
    "name": "Single-digit cents: 0.05",
    "call": "formatBalance(5, \"RON\")",
    "expected": "0.05 RON"
  },
  {
    "name": "Round amount: 10.00, not 10.0",
    "call": "formatBalance(1000, \"EUR\")",
    "expected": "10.00 EUR"
  },
  {
    "name": "Zero",
    "call": "formatBalance(0, \"RON\")",
    "expected": "0.00 RON"
  },
  {
    "name": "Cents ending in zero: 7.10",
    "call": "formatBalance(710, \"USD\")",
    "expected": "7.10 USD"
  },
  {
    "name": "Large amount",
    "call": "formatBalance(123456789, \"RON\")",
    "expected": "1234567.89 RON"
  }
]

// jvm-s4-c4
const jvm_s4_c4_title = "Challenge 4: Launch Arguments for Every Browser"
const jvm_s4_c4_description = "Implement headlessArgs(browser) that returns the list of arguments for headless mode: \"chrome\" and \"edge\" -> [\"--headless=new\", \"--window-size=1920,1080\"]; \"firefox\" -> [\"-headless\"]. For any other browser (including null) return an empty list."
const jvm_s4_c4_hint = "Check for null first, then compare the browser name with equals / ==. Return the lists directly with List.of(...) in Java and listOf(...) in Kotlin; the empty list is List.of() / listOf()."
const jvm_s4_c4_initialJava = `import java.util.List;

public class DriverOptions {
    // chrome / edge -> ["--headless=new", "--window-size=1920,1080"], firefox -> ["-headless"], otherwise []
    public static List<String> headlessArgs(String browser) {
        // TODO: check for null, then pick the arguments for each browser
        return List.of("--headless=new");
    }

    public static void main(String[] args) {
        System.out.println("chrome:  " + headlessArgs("chrome"));
        System.out.println("firefox: " + headlessArgs("firefox"));
    }
}`
const jvm_s4_c4_initialKotlin = `// chrome / edge -> ["--headless=new", "--window-size=1920,1080"], firefox -> ["-headless"], otherwise []
fun headlessArgs(browser: String?): List<String> {
    // TODO: check for null, then pick the arguments for each browser
    return listOf("--headless=new")
}

fun main() {
    val chrome = headlessArgs("chrome")
    val firefox = headlessArgs("firefox")
    println("chrome:  $chrome")
    println("firefox: $firefox")
}`
const jvm_s4_c4_javaSolution = `import java.util.List;

public class DriverOptions {
    public static List<String> headlessArgs(String browser) {
        if (browser == null) {
            return List.of();
        }
        if (browser.equals("chrome") || browser.equals("edge")) {
            return List.of("--headless=new", "--window-size=1920,1080");
        }
        if (browser.equals("firefox")) {
            return List.of("-headless");
        }
        return List.of();
    }
}`
const jvm_s4_c4_kotlinSolution = `fun headlessArgs(browser: String?): List<String> {
    if (browser == "chrome" || browser == "edge") {
        return listOf("--headless=new", "--window-size=1920,1080")
    }
    if (browser == "firefox") {
        return listOf("-headless")
    }
    return listOf()
}`
const jvm_s4_c4_tests = [
  {
    "name": "Chrome: the new headless mode + window size",
    "call": "headlessArgs(\"chrome\")",
    "expected": [
      "--headless=new",
      "--window-size=1920,1080"
    ]
  },
  {
    "name": "Edge uses the same engine as Chrome",
    "call": "headlessArgs(\"edge\")",
    "expected": [
      "--headless=new",
      "--window-size=1920,1080"
    ]
  },
  {
    "name": "Firefox has its own flag",
    "call": "headlessArgs(\"firefox\")",
    "expected": [
      "-headless"
    ]
  },
  {
    "name": "Safari has no arguments here",
    "call": "headlessArgs(\"safari\")",
    "expected": []
  },
  {
    "name": "null -> empty list, no NullPointerException",
    "call": "headlessArgs(null)",
    "expected": []
  }
]

// jvm-s4-ch1
const jvm_s4_ch1_title = "Mini-Lab Ch. 1: Test Case ID Builder (formatTestCaseId)"
const jvm_s4_ch1_description = "Format the ID \"<MODULE>-<num>\" with 3-digit zero padding (e.g. (\"auth\", 7) -> \"AUTH-007\", (\"cart\", 42) -> \"CART-042\")."
const jvm_s4_ch1_hint = "Uppercase module; prepend \"00\" if number < 10, \"0\" if number < 100."
const jvm_s4_ch1_initialJava = `public class TestIdGen {
    public static String formatTestCaseId(String module, int number) {
        // TODO: ex ("auth", 7) -> "AUTH-007"
        return "";
    }

    public static void main(String[] args) {
        System.out.println(formatTestCaseId("auth", 7));
    }
}`
const jvm_s4_ch1_initialKotlin = `fun formatTestCaseId(module: String, number: Int): String {
    // TODO: ex ("auth", 7) -> "AUTH-007"
    return ""
}

fun main() {
    println(formatTestCaseId("auth", 7))
}`
const jvm_s4_ch1_javaSolution = `public class TestIdGen {
    public static String formatTestCaseId(String module, int number) {
        String pad = number < 10 ? "00" : (number < 100 ? "0" : "");
        return module.toUpperCase() + "-" + pad + number;
    }
}`
const jvm_s4_ch1_kotlinSolution = `fun formatTestCaseId(module: String, number: Int): String {
    var pad = ""
    if (number < 10) {
        pad = "00"
    } else if (number < 100) {
        pad = "0"
    }
    val mod = module.uppercase()
    return "$mod-$pad$number"
}`
const jvm_s4_ch1_tests = [
  {
    "name": "1 digit -> 007",
    "call": "formatTestCaseId(\"auth\", 7)",
    "expected": "AUTH-007"
  },
  {
    "name": "2 digits -> 042",
    "call": "formatTestCaseId(\"cart\", 42)",
    "expected": "CART-042"
  },
  {
    "name": "3 digits -> 125",
    "call": "formatTestCaseId(\"api\", 125)",
    "expected": "API-125"
  }
]

// jvm-s4-ch2
const jvm_s4_ch2_title = "Mini-Lab Ch. 2: Encapsulation & Password Masking (maskPassword)"
const jvm_s4_ch2_description = "Return \"***\" if the password is not null and not blank, otherwise \"EMPTY\". Never expose raw passwords in logs!"
const jvm_s4_ch2_hint = "Check raw == null || raw.trim().equals(\"\")."
const jvm_s4_ch2_initialJava = `public class SecretMask {
    public static String maskPassword(String raw) {
        // TODO: returneaza "***" sau "EMPTY"
        return "EMPTY";
    }

    public static void main(String[] args) {
        System.out.println(maskPassword("SuperSecret123"));
    }
}`
const jvm_s4_ch2_initialKotlin = `fun maskPassword(raw: String?): String {
    // TODO: returneaza "***" sau "EMPTY"
    return "EMPTY"
}

fun main() {
    println(maskPassword("SuperSecret123"))
}`
const jvm_s4_ch2_javaSolution = `public class SecretMask {
    public static String maskPassword(String raw) {
        if (raw == null || raw.trim().equals("")) return "EMPTY";
        return "***";
    }
}`
const jvm_s4_ch2_kotlinSolution = `fun maskPassword(raw: String?): String {
    if (raw == null || raw.trim().equals("")) return "EMPTY"
    return "***"
}`
const jvm_s4_ch2_tests = [
  {
    "name": "Real password masked",
    "call": "maskPassword(\"Secret123\")",
    "expected": "***"
  },
  {
    "name": "Null -> EMPTY",
    "call": "maskPassword(null)",
    "expected": "EMPTY"
  },
  {
    "name": "Whitespace only -> EMPTY",
    "call": "maskPassword(\"   \")",
    "expected": "EMPTY"
  }
]

// jvm-s4-ch3
const jvm_s4_ch3_title = "Mini-Lab Ch. 3: Semantic Email Equality (sameEmailIgnoreCase)"
const jvm_s4_ch3_description = "Return true if two email addresses match ignoring case and surrounding whitespace (null-safe)."
const jvm_s4_ch3_hint = "If either is null, return false; otherwise compare .trim().toLowerCase() / .trim().lowercase()."
const jvm_s4_ch3_initialJava = `public class EmailEquality {
    public static boolean sameEmailIgnoreCase(String a, String b) {
        // TODO: comparare null-safe, case-insensitive
        return false;
    }

    public static void main(String[] args) {
        System.out.println(sameEmailIgnoreCase("QA@Test.RO ", "qa@test.ro"));
    }
}`
const jvm_s4_ch3_initialKotlin = `fun sameEmailIgnoreCase(a: String?, b: String?): Boolean {
    // TODO: comparare null-safe, case-insensitive
    return false
}

fun main() {
    println(sameEmailIgnoreCase("QA@Test.RO ", "qa@test.ro"))
}`
const jvm_s4_ch3_javaSolution = `public class EmailEquality {
    public static boolean sameEmailIgnoreCase(String a, String b) {
        if (a == null || b == null) return false;
        return a.trim().toLowerCase().equals(b.trim().toLowerCase());
    }
}`
const jvm_s4_ch3_kotlinSolution = `fun sameEmailIgnoreCase(a: String?, b: String?): Boolean {
    if (a == null || b == null) return false
    return a.trim().lowercase() == b.trim().lowercase()
}`
const jvm_s4_ch3_tests = [
  {
    "name": "Same address different case",
    "call": "sameEmailIgnoreCase(\"QA@Test.RO \", \"qa@test.ro\")",
    "expected": true
  },
  {
    "name": "One null -> false",
    "call": "sameEmailIgnoreCase(null, \"a@b.ro\")",
    "expected": false
  },
  {
    "name": "Different emails -> false",
    "call": "sameEmailIgnoreCase(\"a@b.ro\", \"c@b.ro\")",
    "expected": false
  }
]

// jvm-s4-ch4
const jvm_s4_ch4_title = "Mini-Lab Ch. 4: Record / Data Class Formatting (formatUserRecord)"
const jvm_s4_ch4_description = "Return the canonical representation \"User[name=<name>, role=<role>]\" for a test user."
const jvm_s4_ch4_hint = "Build the exact string \"User[name=\" + name + \", role=\" + role + \"]\"."
const jvm_s4_ch4_initialJava = `public class UserRecordFmt {
    public static String formatUserRecord(String name, String role) {
        // TODO: returneaza "User[name=<name>, role=<role>]"
        return "";
    }

    public static void main(String[] args) {
        System.out.println(formatUserRecord("Ana", "ADMIN"));
    }
}`
const jvm_s4_ch4_initialKotlin = `fun formatUserRecord(name: String, role: String): String {
    // TODO: returneaza "User[name=$name, role=$role]"
    return ""
}

fun main() {
    println(formatUserRecord("Ana", "ADMIN"))
}`
const jvm_s4_ch4_javaSolution = `public class UserRecordFmt {
    public static String formatUserRecord(String name, String role) {
        return "User[name=" + name + ", role=" + role + "]";
    }
}`
const jvm_s4_ch4_kotlinSolution = `fun formatUserRecord(name: String, role: String): String = "User[name=$name, role=$role]" `
const jvm_s4_ch4_tests = [
  {
    "name": "ADMIN user",
    "call": "formatUserRecord(\"Ana\", \"ADMIN\")",
    "expected": "User[name=Ana, role=ADMIN]"
  },
  {
    "name": "QA user",
    "call": "formatUserRecord(\"Dan\", \"QA\")",
    "expected": "User[name=Dan, role=QA]"
  }
]

// jvm-s4-ch5
const jvm_s4_ch5_title = "Mini-Lab Ch. 5: Multi-Browser Contract (resolveDriverName)"
const jvm_s4_ch5_description = "Map browser names: \"chrome\" -> \"ChromeDriver\", \"firefox\" -> \"GeckoDriver\", \"webkit\" -> \"WebKitDriver\", else \"UnknownDriver\"."
const jvm_s4_ch5_hint = "Lowercase the input and check each branch with if / else if."
const jvm_s4_ch5_initialJava = `public class DriverFactory {
    public static String resolveDriverName(String browser) {
        // TODO: chrome -> ChromeDriver, firefox -> GeckoDriver, webkit -> WebKitDriver
        return "UnknownDriver";
    }

    public static void main(String[] args) {
        System.out.println(resolveDriverName("Chrome"));
    }
}`
const jvm_s4_ch5_initialKotlin = `fun resolveDriverName(browser: String): String {
    // TODO: chrome -> ChromeDriver, firefox -> GeckoDriver, webkit -> WebKitDriver
    return "UnknownDriver"
}

fun main() {
    println(resolveDriverName("Chrome"))
}`
const jvm_s4_ch5_javaSolution = `public class DriverFactory {
    public static String resolveDriverName(String browser) {
        String b = browser.toLowerCase();
        if (b.equals("chrome")) return "ChromeDriver";
        if (b.equals("firefox")) return "GeckoDriver";
        if (b.equals("webkit")) return "WebKitDriver";
        return "UnknownDriver";
    }
}`
const jvm_s4_ch5_kotlinSolution = `fun resolveDriverName(browser: String): String {
    val b = browser.lowercase()
    if (b == "chrome") return "ChromeDriver"
    if (b == "firefox") return "GeckoDriver"
    if (b == "webkit") return "WebKitDriver"
    return "UnknownDriver"
}`
const jvm_s4_ch5_tests = [
  {
    "name": "Chrome (case-insensitive)",
    "call": "resolveDriverName(\"Chrome\")",
    "expected": "ChromeDriver"
  },
  {
    "name": "Firefox",
    "call": "resolveDriverName(\"firefox\")",
    "expected": "GeckoDriver"
  },
  {
    "name": "Other browser",
    "call": "resolveDriverName(\"opera\")",
    "expected": "UnknownDriver"
  }
]

// jvm-s4-ch6
const jvm_s4_ch6_title = "Mini-Lab Ch. 6: CI Exit Code by Verdict (statusExitCode)"
const jvm_s4_ch6_description = "Map verdict to exit code: \"PASSED\" or \"FLAKY\" -> 0, \"FAILED\" -> 1, \"BROKEN\" -> 2, else 3."
const jvm_s4_ch6_hint = "Use if / else if on verdict."
const jvm_s4_ch6_initialJava = `public class ExitMapper {
    public static int statusExitCode(String verdict) {
        // TODO: PASSED/FLAKY -> 0, FAILED -> 1, BROKEN -> 2, altfel 3
        return 3;
    }

    public static void main(String[] args) {
        System.out.println(statusExitCode("FAILED"));
    }
}`
const jvm_s4_ch6_initialKotlin = `fun statusExitCode(verdict: String): Int {
    // TODO: PASSED/FLAKY -> 0, FAILED -> 1, BROKEN -> 2, altfel 3
    return 3
}

fun main() {
    println(statusExitCode("FAILED"))
}`
const jvm_s4_ch6_javaSolution = `public class ExitMapper {
    public static int statusExitCode(String verdict) {
        if (verdict.equals("PASSED") || verdict.equals("FLAKY")) return 0;
        if (verdict.equals("FAILED")) return 1;
        if (verdict.equals("BROKEN")) return 2;
        return 3;
    }
}`
const jvm_s4_ch6_kotlinSolution = `fun statusExitCode(verdict: String): Int {
    if (verdict == "PASSED" || verdict == "FLAKY") return 0
    if (verdict == "FAILED") return 1
    if (verdict == "BROKEN") return 2
    return 3
}`
const jvm_s4_ch6_tests = [
  {
    "name": "PASSED -> 0",
    "call": "statusExitCode(\"PASSED\")",
    "expected": 0
  },
  {
    "name": "FAILED -> 1",
    "call": "statusExitCode(\"FAILED\")",
    "expected": 1
  },
  {
    "name": "BROKEN -> 2",
    "call": "statusExitCode(\"BROKEN\")",
    "expected": 2
  }
]

// jvm-s4-ch7
const jvm_s4_ch7_title = "Mini-Lab Ch. 7: Money Value Object Validation (isPositiveMoney)"
const jvm_s4_ch7_description = "Return true if the amount in cents is strictly positive (> 0), false for 0 or negative values."
const jvm_s4_ch7_hint = "A single expression: cents > 0."
const jvm_s4_ch7_initialJava = `public class MoneyGuard {
    public static boolean isPositiveMoney(int cents) {
        // TODO: returneaza true doar daca cents > 0
        return false;
    }

    public static void main(String[] args) {
        System.out.println(isPositiveMoney(250));
    }
}`
const jvm_s4_ch7_initialKotlin = `fun isPositiveMoney(cents: Int): Boolean {
    // TODO: returneaza true doar daca cents > 0
    return false
}

fun main() {
    println(isPositiveMoney(250))
}`
const jvm_s4_ch7_javaSolution = `public class MoneyGuard {
    public static boolean isPositiveMoney(int cents) {
        return cents > 0;
    }
}`
const jvm_s4_ch7_kotlinSolution = `fun isPositiveMoney(cents: Int): Boolean = cents > 0`
const jvm_s4_ch7_tests = [
  {
    "name": "250 cents -> true",
    "call": "isPositiveMoney(250)",
    "expected": true
  },
  {
    "name": "0 cents -> false",
    "call": "isPositiveMoney(0)",
    "expected": false
  },
  {
    "name": "-10 cents -> false",
    "call": "isPositiveMoney(-10)",
    "expected": false
  }
]

// jvm-s4-ch8
const jvm_s4_ch8_title = "Mini-Lab Ch. 8: Immutability Rule (mutationAdvice)"
const jvm_s4_ch8_description = "Return \"COPY_FIRST\" if a test model is shared across tests (isShared == true), otherwise \"DIRECT_OK\"."
const jvm_s4_ch8_hint = "Use if (isShared) return \"COPY_FIRST\"."
const jvm_s4_ch8_initialJava = `public class StateSafety {
    public static String mutationAdvice(boolean isShared) {
        // TODO: COPY_FIRST daca isShared e true, altfel DIRECT_OK
        return "DIRECT_OK";
    }

    public static void main(String[] args) {
        System.out.println(mutationAdvice(true));
    }
}`
const jvm_s4_ch8_initialKotlin = `fun mutationAdvice(isShared: Boolean): String {
    // TODO: COPY_FIRST daca isShared e true, altfel DIRECT_OK
    return "DIRECT_OK"
}

fun main() {
    println(mutationAdvice(true))
}`
const jvm_s4_ch8_javaSolution = `public class StateSafety {
    public static String mutationAdvice(boolean isShared) {
        if (isShared) return "COPY_FIRST";
        return "DIRECT_OK";
    }
}`
const jvm_s4_ch8_kotlinSolution = `fun mutationAdvice(isShared: Boolean): String {
    if (isShared) return "COPY_FIRST"
    return "DIRECT_OK"
}`
const jvm_s4_ch8_tests = [
  {
    "name": "Shared -> COPY_FIRST",
    "call": "mutationAdvice(true)",
    "expected": "COPY_FIRST"
  },
  {
    "name": "Isolated -> DIRECT_OK",
    "call": "mutationAdvice(false)",
    "expected": "DIRECT_OK"
  }
]
</script>

# **Session 4: OOP & Data Classes — Classes, Interfaces, Records and Data Classes for Test Frameworks**

<CourseProgress :total="8" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/java-kotlin-for-testing/session-4-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View course handbook (PDF)</a>
  <a href="/downloads/java-kotlin-for-testing/session-4-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download source code (ZIP)</a>
</div>


A test automation framework is not a collection of scripts glued together. It is a **small software system** with its own concepts, and each concept becomes an object:

- the test user (`User`) with an e-mail, a role and a state, sent as a payload to an API;
- the configuration of a browser (`BrowserConfig`) with a name, a headless mode and a timeout;
- the result of a test (`TestResult`), which can be "passed", "failed" or "skipped";
- the page in the application (`LoginPage`), which knows how to fill in a form and click a button.

In this session we learn how **☕ Java 21** (classes, interfaces, `record`, `sealed`, `enum`) and **🟣 Kotlin 2.0** (classes with a primary constructor, `data class`, `object`, `sealed interface`, `value class`) build these objects. Above all, we care about what makes a model **good for tests**: valid from birth, easy to compare in assertions, easy to copy with a small change, and with a `toString` that says exactly what happened when a test fails.

As in the previous sessions, **every code example was compiled and run on a real JVM**: Java on JDK 21 (Compiler Explorer) and Kotlin on the official 2.0.21 compiler (Kotlin Playground). The results in the `// →` comments are the ones actually printed.

> 💡 Did you know? The four challenges of this session are also on the LMS, with the same IDs (`jvm-s4-c1` … `jvm-s4-c4`), the same code and the same tests. You can solve them in the browser, in IntelliJ IDEA or in the Maven project from the session archive.

---

## **Chapter 1: Why OOP in a test framework? 🧱**

**🧠 Perspective**

In Session 1 we worked with simple types (`String`, `int`, `boolean`), and in Session 2 we grouped them in lists, sets and maps. In Python for Test Automation you have already written classes for Page Objects and used `@dataclass` for test data. In IT Masterclass you saw that every large program is split into components with clear responsibilities. Object-oriented programming (OOP) is how Java and Kotlin make that split: **the data and the rules that concern it live together**, in a class.

### 1.1 From "loose" values to a model

Let's start with a function that prepares a test user and takes four simple values:

```java
class Main {
    static String createUser(String email, String role, boolean active, int loginAttempts) {
        return email + " | " + role + " | active=" + active + " | attempts=" + loginAttempts;
    }

    public static void main(String[] args) {
        System.out.println(createUser("ana@qa.ro", "admin", true, 3)); // → ana@qa.ro | admin | active=true | attempts=3
        System.out.println(createUser("admin", "ana@qa.ro", true, 3)); // → admin | ana@qa.ro | active=true | attempts=3
    }
}
```

The second line has the e-mail and the role swapped. The compiler has no way of knowing: both are `String`. The test runs, sends a user whose e-mail is `admin` and fails somewhere far away, with a message that has nothing to do with the real mistake. The phenomenon even has a name in the literature: **primitive obsession**. Important domain concepts are represented by raw values, with no name and no rules.

The same user, as a model in Kotlin, with named arguments and default values:

```kotlin
data class User(
    val email: String,
    val role: String,
    val active: Boolean = true,
    val loginAttempts: Int = 0
)

fun main() {
    val ana = User(email = "ana@qa.ro", role = "admin", loginAttempts = 3)
    println(ana)      // → User(email=ana@qa.ro, role=admin, active=true, loginAttempts=3)
    println(ana.role) // → admin
}
```

Every value now has a name, and `println(ana)` prints a text that reads by itself. In Chapter 4 we will see that this is exactly what a `data class` does: it automatically generates `toString`, `equals`, `hashCode` and `copy`.

### 1.2 Class and object: the blueprint and the pieces

A **class** is a description: what data a user has (fields or properties) and what it can do (methods). An **object** (an instance) is a concrete user, created from that description. From a single class you can create as many objects as you like, each with its own values.

![Photo 1 — An old cookie cutter](/images/sessions/java-kotlin-for-testing/photos/jk_s4_cookie_cutters.jpg)

*Photo 1 — An old cookie cutter: a single shape (the class) from which any number of cookies (the objects) can come. Source: ktk17028, Wikimedia Commons, licence CC BY 2.0*

```java
class Main {
    static class TestUser {
        String email;
        String role;

        TestUser(String email, String role) {
            this.email = email;
            this.role = role;
        }

        String describe() { return role + " <" + email + ">"; }
    }

    public static void main(String[] args) {
        TestUser admin = new TestUser("ana@qa.ro", "admin");
        TestUser viewer = new TestUser("ion@qa.ro", "viewer");
        System.out.println(admin.describe());  // → admin <ana@qa.ro>
        System.out.println(viewer.describe()); // → viewer <ion@qa.ro>
        System.out.println(admin == viewer);   // → false
    }
}
```

```kotlin
class TestUser(val email: String, val role: String) {
    fun describe() = "$role <$email>"
}

fun main() {
    val admin = TestUser("ana@qa.ro", "admin")
    val viewer = TestUser("ion@qa.ro", "viewer")
    println(admin.describe())  // → admin <ana@qa.ro>
    println(viewer.describe()) // → viewer <ion@qa.ro>
}
```

![Fig. 1 — The class is the blueprint, objects are the pieces](/images/sessions/java-kotlin-for-testing/jk_s4_en/fig01_class_object.png)

*Fig. 1 — The class is the blueprint, objects are the pieces:*
- **Left:** the `TestUser` class describes the fields (`email`, `role`) and the behaviour (`describe()`).
- **Right:** three objects created with `new` (Java) or by calling the constructor (Kotlin), each with its own values.
- **Bottom:** each object has its own address in memory; `admin` and `viewer` are two different objects, even though they have the same class.

Notice a syntax difference that matters a lot in practice. In **☕ Java**, the fields, the constructor and the assignments `this.email = email` are written separately. In **🟣 Kotlin**, `class TestUser(val email: String, val role: String)` declares **on the same line** the constructor and the properties. Kotlin does not use the word `new`.

### 1.3 Where objects appear in a test framework

A well-organised test framework usually has four layers. Each layer has its own objects:

![Fig. 2 — The layers of a test framework and their objects](/images/sessions/java-kotlin-for-testing/jk_s4_en/fig02_framework_layers.png)

*Fig. 2 — The layers of a test framework and their objects:*
- **The tests:** JUnit 5 classes or Kotest specs; they describe *what* is checked, not *how*.
- **Page Objects and API clients:** `LoginPage`, `UsersApi`; they hide the Selenium, Playwright or RestAssured details.
- **The data models:** `User`, `Order`, `TestResult`; this is where `record` and `data class` work.
- **Configuration and infrastructure:** `BrowserConfig`, `Environment`, driver factories; this is where interfaces and `object` appear.

In this session we build the pieces from the bottom up: the data models (Chapters 2–4), then interfaces and hierarchies (Chapters 5–6), then special objects and traps (Chapters 7–8). In Session 6 we will serialize the models to JSON with RestAssured, and in Session 7 we will build Page Objects on top of them.

#### 💡 QualiAdept Analogy: "The printed form"

Imagine a counter where every customer writes their details on a blank sheet, in whatever order they like. The clerk wastes time guessing which part is the name and which is the address, and sometimes gets it wrong. A **printed form** has labelled fields, and some of them are mandatory. The class is that form: it tells you which data must exist, what it is called and what rules it follows. The object is the form filled in by a particular customer.

#### 🧪 Reflection Exercise

Think of a test framework you have used (in Python, Java or any other language). Which concepts of the application under test appeared only as a `String` or an `int` (an order ID, an amount, a country code)? Which mistakes would the compiler have caught if they had been separate models?

---


---

### ⚡ Mini-Lab Ch. 1: Test Case ID Builder (formatTestCaseId)

<JavaKotlinCompiler
  challenge-id="jvm-s4-ch1"
  :title="jvm_s4_ch1_title"
  :description="jvm_s4_ch1_description"
  :initial-java="jvm_s4_ch1_initialJava"
  :initial-kotlin="jvm_s4_ch1_initialKotlin"
  :java-solution="jvm_s4_ch1_javaSolution"
  :kotlin-solution="jvm_s4_ch1_kotlinSolution"
  :hint="jvm_s4_ch1_hint"
  :test-cases="jvm_s4_ch1_tests"
/>

---

## **Chapter 2: Classes, constructors and encapsulation 🔐**

**🧠 Perspective**

A good class for tests has three qualities: it is easy to create, it cannot be created in an invalid state and it cannot be broken from the outside. In this chapter we see how to get each quality in both languages. The syntax differences are big, but the ideas are the same.

### 2.1 The anatomy of a class: Java vs. Kotlin

The same model class, written "by the book" in both languages:

```java
class Main {
    static final class Environment {
        private final String name;
        private final String baseUrl;

        Environment(String name, String baseUrl) {
            this.name = name;
            this.baseUrl = baseUrl;
        }

        String getName() { return name; }
        String getBaseUrl() { return baseUrl; }

        @Override
        public String toString() { return "Environment(name=" + name + ", baseUrl=" + baseUrl + ")"; }
    }

    public static void main(String[] args) {
        Environment staging = new Environment("staging", "https://staging.qualiadept.eu");
        System.out.println(staging.getName() + " -> " + staging.getBaseUrl()); // → staging -> https://staging.qualiadept.eu
        System.out.println(staging);                                          // → Environment(name=staging, baseUrl=https://staging.qualiadept.eu)
    }
}
```

```kotlin
class Environment(val name: String, val baseUrl: String) {
    override fun toString() = "Environment(name=$name, baseUrl=$baseUrl)"
}

fun main() {
    val staging = Environment("staging", "https://staging.qualiadept.eu")
    println("${staging.name} -> ${staging.baseUrl}") // → staging -> https://staging.qualiadept.eu
    println(staging)                                 // → Environment(name=staging, baseUrl=https://staging.qualiadept.eu)
}
```

![Fig. 3 — The anatomy of the same class in Java and in Kotlin](/images/sessions/java-kotlin-for-testing/jk_s4_en/fig03_class_anatomy.png)

*Fig. 3 — The anatomy of the same class in Java and in Kotlin:*
- **☕ Java:** `private final` fields, a constructor that assigns them, one getter per field and, separately, `toString`.
- **🟣 Kotlin:** `val` in the primary constructor means, all at once, a parameter, a private field and a public getter.
- **Access:** in Java you call `getName()`; in Kotlin you write `staging.name`, but at runtime a getter is still called.
- **Defaults:** Kotlin classes are `final` and `public`; in Java you have to ask for `final` explicitly.

An important interoperability detail: when Java code uses the Kotlin class, it sees exactly the methods `getName()` and `getBaseUrl()`. For the JVM, the two classes are almost identical.

### 2.2 Several constructors or default values?

A browser configuration has mandatory fields and fields with "reasonable" defaults. In **☕ Java**, the classic solution is **constructor overloading**: several constructors that call each other with `this(...)`.

```java
class Main {
    static final class BrowserConfig {
        private final String browser;
        private final boolean headless;
        private final int timeoutSec;

        BrowserConfig(String browser) { this(browser, true); }
        BrowserConfig(String browser, boolean headless) { this(browser, headless, 30); }
        BrowserConfig(String browser, boolean headless, int timeoutSec) {
            this.browser = browser;
            this.headless = headless;
            this.timeoutSec = timeoutSec;
        }

        @Override
        public String toString() { return browser + " headless=" + headless + " timeout=" + timeoutSec + "s"; }
    }

    public static void main(String[] args) {
        System.out.println(new BrowserConfig("chrome"));         // → chrome headless=true timeout=30s
        System.out.println(new BrowserConfig("firefox", false)); // → firefox headless=false timeout=30s
        System.out.println(new BrowserConfig("edge", true, 60)); // → edge headless=true timeout=60s
    }
}
```

```kotlin
class BrowserConfig(
    val browser: String,
    val headless: Boolean = true,
    val timeoutSec: Int = 30
) {
    override fun toString() = "$browser headless=$headless timeout=${timeoutSec}s"
}

fun main() {
    println(BrowserConfig("chrome"))                    // → chrome headless=true timeout=30s
    println(BrowserConfig("firefox", headless = false)) // → firefox headless=false timeout=30s
    println(BrowserConfig("edge", timeoutSec = 60))     // → edge headless=true timeout=60s
}
```

Look at the last Kotlin line: we changed only `timeoutSec`, without writing `headless`. In Java that would need yet another constructor, and two constructors with the signatures `(String, int)` and `(String, boolean)` already start to confuse the reader. With five or six optional parameters, overloading becomes impossible to maintain. In Java, the answer is the **Builder pattern**, which we build in Chapter 4.

### 2.3 An object that is valid from birth

An invalid test object (an account with a negative balance, a user with no e-mail) produces failures that are hard to understand, far away from where it was created. The healthy rule: **the constructor checks the invariants** and refuses to create an invalid object.

```java
import java.util.Objects;

class Main {
    static final class Account {
        private final String iban;
        private final long balanceCents;

        Account(String iban, long balanceCents) {
            this.iban = Objects.requireNonNull(iban, "iban");
            if (balanceCents < 0) {
                throw new IllegalArgumentException("balanceCents must be >= 0, was " + balanceCents);
            }
            this.balanceCents = balanceCents;
        }
    }

    public static void main(String[] args) {
        try {
            new Account("RO49AAAA1B31007593840000", -500);
        } catch (IllegalArgumentException e) {
            System.out.println("IllegalArgumentException: " + e.getMessage()); // → IllegalArgumentException: balanceCents must be >= 0, was -500
        }
        try {
            new Account(null, 100);
        } catch (NullPointerException e) {
            System.out.println("NullPointerException: " + e.getMessage());     // → NullPointerException: iban
        }
    }
}
```

```kotlin
class Account(val iban: String, val balanceCents: Long) {
    init {
        require(balanceCents >= 0) { "balanceCents must be >= 0, was $balanceCents" }
        require(iban.startsWith("RO")) { "iban must start with RO: $iban" }
    }
}

fun main() {
    try {
        Account("RO49AAAA1B31007593840000", -500)
    } catch (e: IllegalArgumentException) {
        println("IllegalArgumentException: ${e.message}") // → IllegalArgumentException: balanceCents must be >= 0, was -500
    }
    try {
        Account("DE89370400440532013000", 100)
    } catch (e: IllegalArgumentException) {
        println("IllegalArgumentException: ${e.message}") // → IllegalArgumentException: iban must start with RO: DE89370400440532013000
    }
}
```

In Kotlin, the `init` block runs as part of the primary constructor, and `require` throws `IllegalArgumentException` with the given message. The second Java check, the one for `null`, is missing: the parameter `iban: String` does not accept `null`, so the call `Account(null, 100)` does not even compile. It is the same idea as in Session 1, in the chapter on null safety: a whole class of errors leaves runtime and moves to compile time.

#### 🕵️ The Tester's Eye: the constructor validation must itself be tested

The rules in the constructor are **requirements**, and requirements get tested. For the `Account` class, a tester writes at least three cases: the balance `0` (the accepted boundary value), the balance `-1` (the first rejected value) and an IBAN from another country. Check the exception **message** too: "balanceCents must be >= 0, was -1" helps you debug; a bare `IllegalArgumentException` with no message does not. In Session 5 we will write exactly these checks with `assertThrows` (JUnit 5) and `shouldThrow` (Kotest).

### 2.4 Encapsulation: nobody breaks the object from outside

**Encapsulation** means that the internal state of the object is private and changes only through methods that respect the rules. The classic testing example is a shopping cart used by several steps of a test:

```java
import java.util.*;

class Main {
    static final class Cart {
        private final List<String> items = new ArrayList<>();

        void add(String sku) {
            if (sku.isBlank()) throw new IllegalArgumentException("empty SKU");
            items.add(sku);
        }

        List<String> items() { return List.copyOf(items); }
        int size() { return items.size(); }
    }

    public static void main(String[] args) {
        Cart cart = new Cart();
        cart.add("BOOK-1");
        cart.add("MUG-7");
        List<String> view = cart.items();
        try {
            view.add("HACK");
        } catch (UnsupportedOperationException e) {
            System.out.println("the copy is read-only");     // → the copy is read-only
        }
        System.out.println(cart.items() + " size=" + cart.size()); // → [BOOK-1, MUG-7] size=2
    }
}
```

```kotlin
class Cart {
    private val _items = mutableListOf<String>()
    val items: List<String> get() = _items.toList()

    var discountPercent: Int = 0
        set(value) {
            require(value in 0..100) { "discount must be 0..100, was $value" }
            field = value
        }

    fun add(sku: String) {
        require(sku.isNotBlank()) { "empty SKU" }
        _items += sku
    }
}

fun main() {
    val cart = Cart()
    cart.add("BOOK-1")
    cart.add("MUG-7")
    cart.discountPercent = 15
    println("${cart.items} discount=${cart.discountPercent}%") // → [BOOK-1, MUG-7] discount=15%
    try {
        cart.discountPercent = 150
    } catch (e: IllegalArgumentException) {
        println(e.message) // → discount must be 0..100, was 150
    }
}
```

![Fig. 4 — Encapsulation: private state and the public "counter"](/images/sessions/java-kotlin-for-testing/jk_s4_en/fig04_encapsulation.png)

*Fig. 4 — Encapsulation: private state and the public "counter":*
- **Inside (private):** the mutable list of products; nobody outside holds a reference to it.
- **On the edge (public):** the methods `add`, `items()`/`items` and the `discountPercent` property; each one checks the rules.
- **Outside:** the test only receives a **copy** of the list; if it modifies it, the original object stays untouched.
- **Kotlin:** the custom setter (`set(value)`) validates every assignment, and `field` is the hidden field behind the property.

The Kotlin combination (`private val _items` + `val items: List<String>`) is a very common idiom. The public property has the read-only type `List`, and `toList()` makes a copy, like Java's `List.copyOf`. Without the copy, a caller could cast the list back to `MutableList` and modify the internal state.

### 2.5 Visibility modifiers

| Modifier | ☕ Java 21 | 🟣 Kotlin 2.0 |
|---|---|---|
| default (no keyword) | *package-private*: visible in the same package | `public` |
| `public` | visible everywhere | visible everywhere |
| `private` | only inside the class | only inside the class (or the file, for top-level declarations) |
| `protected` | class + subclasses + same package | class + subclasses |
| `internal` | does not exist | visible in the same **module** (for example, the Maven module `kotlin-tests`) |

For a test framework, Kotlin's `internal` is very useful: the framework's internal utilities stay hidden from the projects that use it as a dependency, but they are available everywhere in the module, including in the tests.

#### ⚔️ Compare Java vs. Kotlin

| Aspect | ☕ Java 21 | 🟣 Kotlin 2.0 |
|---|---|---|
| Declaring properties | field + constructor + getter, separately | `val`/`var` in the primary constructor |
| Optional parameters | overloading or Builder | default values + named arguments |
| Validation on creation | code in the constructor, `Objects.requireNonNull` | `init` block + `require`; null excluded by the type |
| Inheritance by default | classes can be extended | classes are `final` |
| Setter with rules | a hand-written `setX(...)` method | `set(value) { ... field = value }` |
| For tests | more code, but explicit | less code, the same guarantees |

---


---

### ⚡ Mini-Lab Ch. 2: Encapsulation & Password Masking (maskPassword)

<JavaKotlinCompiler
  challenge-id="jvm-s4-ch2"
  :title="jvm_s4_ch2_title"
  :description="jvm_s4_ch2_description"
  :initial-java="jvm_s4_ch2_initialJava"
  :initial-kotlin="jvm_s4_ch2_initialKotlin"
  :java-solution="jvm_s4_ch2_javaSolution"
  :kotlin-solution="jvm_s4_ch2_kotlinSolution"
  :hint="jvm_s4_ch2_hint"
  :test-cases="jvm_s4_ch2_tests"
/>

---

## **Chapter 3: Equality, identity and `toString` ⚖️**

**🧠 Perspective**

Almost every assertion compares two objects: the expected value and the actual value. If you do not know exactly **how** the language decides that two objects are "equal", your tests can fail on identical data or, worse, pass on different data. In Session 1 (Chapter 6) we saw the `==` trap for `String`. Here we see it for our own objects.

### 3.1 Two objects with the same values are not automatically equal

```java
class Main {
    static final class Money {
        final long cents;
        final String currency;
        Money(long cents, String currency) { this.cents = cents; this.currency = currency; }
    }

    public static void main(String[] args) {
        Money expected = new Money(19999, "RON");
        Money actual = new Money(19999, "RON");
        System.out.println("==     : " + (expected == actual));     // → ==     : false
        System.out.println("equals : " + expected.equals(actual));  // → equals : false
        System.out.println("default toString starts with Main$Money@: " + expected.toString().startsWith("Main$Money@")); // → default toString starts with Main$Money@: true
    }
}
```

```kotlin
class Money(val cents: Long, val currency: String)

fun main() {
    val expected = Money(19999, "RON")
    val actual = Money(19999, "RON")
    println("==  : ${expected == actual}")  // → ==  : false
    println("=== : ${expected === actual}") // → === : false
    println(expected.toString().substringBefore('@')) // → Money
}
```

Without an `equals` method written by us, both languages use the version inherited from `Object`: **identity**. Two objects are equal only if they are *the same* object in memory. In Kotlin, `==` calls `equals` (here, still identity), and `===` explicitly compares references. And the default `toString` prints the class name and a hash code, something like `Money@6d06d69c`, which is exactly what you do not want to see in a test report.

![Fig. 5 — Identity vs. equality](/images/sessions/java-kotlin-for-testing/jk_s4_en/fig05_identity_equality.png)

*Fig. 5 — Identity vs. equality:*
- **Top:** the variables `expected` and `actual` point to two different objects on the heap, with the same values.
- **Identity (`==` in Java, `===` in Kotlin):** "is it the same object?", so here `false`.
- **Equality (`equals`, `==` in Kotlin):** "do they have the same value?"; the right answer depends on whether the class implemented `equals`.
- **Bottom:** without its own `equals`, equality falls back to identity, and `assertEquals` fails on identical data.

### 3.2 The `equals` + `hashCode` contract

If you write `equals`, you **must** also write `hashCode`. The rule, from the documentation of the `Object` class, says that two equal objects must have the same hash code. `HashSet` and `HashMap` rely on it. They first pick the "drawer" by `hashCode`, and only then compare with `equals` (Session 2, Chapter 3). What happens if you break it:

```java
import java.util.*;

class Main {
    static final class OnlyEquals {
        final String id;
        OnlyEquals(String id) { this.id = id; }
        @Override public boolean equals(Object o) { return o instanceof OnlyEquals other && id.equals(other.id); }
    }

    static final class Both {
        final String id;
        Both(String id) { this.id = id; }
        @Override public boolean equals(Object o) { return o instanceof Both other && id.equals(other.id); }
        @Override public int hashCode() { return Objects.hash(id); }
    }

    public static void main(String[] args) {
        Set<OnlyEquals> a = new HashSet<>(List.of(new OnlyEquals("TC-1"), new OnlyEquals("TC-1")));
        Set<Both> b = new HashSet<>(List.of(new Both("TC-1"), new Both("TC-1")));
        System.out.println("only equals: equal=" + new OnlyEquals("TC-1").equals(new OnlyEquals("TC-1")) + ", set size=" + a.size()); // → only equals: equal=true, set size=2
        System.out.println("equals + hashCode: set size=" + b.size());                                                        // → equals + hashCode: set size=1
        System.out.println("contains TC-1: " + a.contains(new OnlyEquals("TC-1")) + " / " + b.contains(new Both("TC-1")));    // → contains TC-1: false / true
    }
}
```

```kotlin
class OnlyEquals(val id: String) {
    override fun equals(other: Any?) = other is OnlyEquals && id == other.id
}

class Both(val id: String) {
    override fun equals(other: Any?) = other is Both && id == other.id
    override fun hashCode() = id.hashCode()
}

fun main() {
    println("only equals: set size=${hashSetOf(OnlyEquals("TC-1"), OnlyEquals("TC-1")).size}") // → only equals: set size=2
    println("equals + hashCode: set size=${hashSetOf(Both("TC-1"), Both("TC-1")).size}")      // → equals + hashCode: set size=1
}
```

The result is paradoxical: the objects are "equal" according to `equals`, but the set keeps both of them and does not find a third object equal to them. The cause: each object has a different hash code (the default one, based on identity), so it almost certainly lands in a different drawer, where `equals` is never even called. For a test that checks "the API does not return duplicate users" with a `Set`, the consequence is direct: the test **passes**, even though the data contains duplicates.

![Fig. 6 — Why equals without hashCode breaks a HashSet](/images/sessions/java-kotlin-for-testing/jk_s4_en/fig06_equals_hashcode.png)

*Fig. 6 — Why equals without hashCode breaks a HashSet:*
- **Left, `equals` only:** the two `TC-1` objects have different hash codes and land in different drawers; the set has 2 elements.
- **Right, `equals` + `hashCode`:** the hash code is computed from `id`, so both land in the same drawer; `equals` discovers the duplicate and the set has 1 element.
- **The rule:** equal objects ⇒ the same `hashCode`. The reverse is not required: two different objects may share a drawer.

### 3.3 The code you do not want to write by hand

To get a correct value model in "classic" Java, we have to write the fields, the constructor, the getters, `equals`, `hashCode` and `toString`. That is a lot of code, and every line can hide a bug:

```java
import java.util.Objects;

class Main {
    static final class Money {
        private final long cents;
        private final String currency;

        Money(long cents, String currency) { this.cents = cents; this.currency = currency; }

        long cents() { return cents; }
        String currency() { return currency; }

        @Override
        public boolean equals(Object o) {
            if (this == o) return true;
            if (!(o instanceof Money other)) return false;
            return cents == other.cents && currency.equals(other.currency);
        }

        @Override
        public int hashCode() { return Objects.hash(cents, currency); }

        @Override
        public String toString() { return "Money[cents=" + cents + ", currency=" + currency + "]"; }
    }

    static void assertEquals(Object expected, Object actual) {
        System.out.println(Objects.equals(expected, actual) ? "PASS" : "FAIL expected: <" + expected + "> but was: <" + actual + ">");
    }

    public static void main(String[] args) {
        assertEquals(new Money(19999, "RON"), new Money(19999, "RON")); // → PASS
        assertEquals(new Money(19999, "RON"), new Money(19999, "EUR")); // → FAIL expected: <Money[cents=19999, currency=RON]> but was: <Money[cents=19999, currency=EUR]>
    }
}
```

The `assertEquals` method above is a minimal imitation of the one in JUnit 5, with the same failure message format. The second message says exactly what differs: the currency. Without `toString`, it would have printed two meaningless hash codes.

More than 30 lines for two fields. If tomorrow you add a third field and forget to put it in `equals`, two amounts in different currencies become "equal", and the tests that compare them pass without checking anything. This is exactly why **`record`** appeared in Java and **`data class`** in Kotlin, the subject of the next chapter.

#### 🕵️ The Tester's Eye: ask "how does this object compare?"

When a test compares objects with `assertEquals`, check their class **first**. Does it have `equals`? Which fields does it compare? A classic bug in test frameworks: the `User` class has an `equals` generated by the IDE two years ago, and the `role` field, added later, is missing from it. All the "the user's role changed correctly" tests pass, whatever the role is. A one-line test protects you: `assertNotEquals(user, user.withRole("viewer"))`.

#### 🧪 Reflection Exercise

In Python, `==` calls `__eq__`, and an object without `__eq__` is also compared by identity. What happens in Python if you define `__eq__` but not `__hash__`? (Hint: try to put the object into a `set`.) Compare the behaviour with Java and Kotlin. Which language protects you best?

> 💡 Did you know? The `equals`/`hashCode` contract has been described in the documentation of the `java.lang.Object` class since the first versions of Java, and Joshua Bloch's book *Effective Java* devotes two separate items to it: "Obey the general contract when overriding equals" and "Always override hashCode when you override equals".

---


---

### ⚡ Mini-Lab Ch. 3: Semantic Email Equality (sameEmailIgnoreCase)

<JavaKotlinCompiler
  challenge-id="jvm-s4-ch3"
  :title="jvm_s4_ch3_title"
  :description="jvm_s4_ch3_description"
  :initial-java="jvm_s4_ch3_initialJava"
  :initial-kotlin="jvm_s4_ch3_initialKotlin"
  :java-solution="jvm_s4_ch3_javaSolution"
  :kotlin-solution="jvm_s4_ch3_kotlinSolution"
  :hint="jvm_s4_ch3_hint"
  :test-cases="jvm_s4_ch3_tests"
/>

---

## **Chapter 4: Records and data classes: value models for tests 🧾**

**🧠 Perspective**

In Chapter 3 we saw how much code has to be written by hand for a correct value model. **Java 16** introduced `record` (JEP 395, after two preview releases), and **Kotlin** has had `data class` since its first stable release, Kotlin 1.0 (2016). Both tell the compiler: "this class is defined by its values; generate the rest yourself". In Python for Test Automation, the equivalent is `@dataclass(frozen=True)`.

### 4.1 A value model in a single line

```java
import java.util.Objects;

class Main {
    record Money(long cents, String currency) {
        Money {
            if (cents < 0) throw new IllegalArgumentException("cents must be >= 0");
            Objects.requireNonNull(currency, "currency");
        }
    }

    public static void main(String[] args) {
        Money a = new Money(19999, "RON");
        Money b = new Money(19999, "RON");
        System.out.println(a);                                                    // → Money[cents=19999, currency=RON]
        System.out.println(a.equals(b) + " " + (a.hashCode() == b.hashCode()));   // → true true
        System.out.println(a.cents() + " " + a.currency());                       // → 19999 RON
        try {
            new Money(-1, "RON");
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());                                   // → cents must be >= 0
        }
    }
}
```

```kotlin
data class Money(val cents: Long, val currency: String) {
    init {
        require(cents >= 0) { "cents must be >= 0" }
    }
}

fun main() {
    val a = Money(19999, "RON")
    val b = Money(19999, "RON")
    println(a)                                           // → Money(cents=19999, currency=RON)
    println("${a == b} ${a.hashCode() == b.hashCode()}") // → true true
    val (cents, currency) = a
    println("$cents $currency")                          // → 19999 RON
    try {
        Money(-1, "RON")
    } catch (e: IllegalArgumentException) {
        println(e.message)                               // → cents must be >= 0
    }
}
```

Two syntax details. In Java, the `Money { ... }` block without parentheses is a **compact constructor**: it runs before the fields are assigned and is the natural place for validation. The accessors of a record are named like the properties, `cents()` and `currency()`, not `getCents()`. In Kotlin, the line `val (cents, currency) = a` is a **destructuring declaration**: a `data class` generates the functions `component1()`, `component2()`, ..., in constructor order.

![Fig. 7 — What the compiler generates for a record and a data class](/images/sessions/java-kotlin-for-testing/jk_s4_en/fig07_record_vs_data_class.png)

*Fig. 7 — What the compiler generates for a record and a data class:*
- **Common:** the constructor with all the components, the accessors, `equals`, `hashCode` and `toString`, all based on the components in the header.
- **🟣 Kotlin only:** `copy(...)` with named arguments and `componentN()` for destructuring.
- **☕ Java only:** **record patterns** (Java 21), that is, destructuring directly in an `instanceof` or a `switch` (Chapter 6).
- **Restrictions:** a record is always `final`, and its fields are `final`; a `data class` cannot be `open` or `abstract`, but it can have `var`.

### 4.2 "The same, with one small difference": `copy` and `with` methods

In tests, most of the time you want an object that is **almost identical** to another: the same user, a different role; the same order, a different status. Kotlin has the `copy` function for this:

```kotlin
data class User(val email: String, val role: String, val active: Boolean = true)

fun main() {
    val base = User("ana@qa.ro", "admin")
    val viewer = base.copy(role = "viewer")
    println(base)                                       // → User(email=ana@qa.ro, role=admin, active=true)
    println(viewer)                                     // → User(email=ana@qa.ro, role=viewer, active=true)
    println(base.copy(active = false, role = "editor")) // → User(email=ana@qa.ro, role=editor, active=false)
}
```

Java 21 has no automatic equivalent. The convention is to write **"wither"** methods, which return a new record:

```java
class Main {
    record User(String email, String role, boolean active) {
        User withRole(String newRole) { return new User(email, newRole, active); }
        User deactivated() { return new User(email, role, false); }
    }

    public static void main(String[] args) {
        User base = new User("ana@qa.ro", "admin", true);
        User viewer = base.withRole("viewer");
        System.out.println(base);                                  // → User[email=ana@qa.ro, role=admin, active=true]
        System.out.println(viewer);                                // → User[email=ana@qa.ro, role=viewer, active=true]
        System.out.println(base.deactivated().withRole("editor")); // → User[email=ana@qa.ro, role=editor, active=false]
    }
}
```

Notice that `base` stays unchanged in both languages: `copy` and `withRole` create **new** objects. This is essential when the same base object is used by several tests. No test can break another test's data. For Java there is an official proposal, JEP 468 (*Derived Record Creation*), which would bring `with` expressions for records, but it is not part of Java 21.

### 4.3 Test data with defaults: the Test Data Builder

A real order has dozens of fields, but a given test cares about one or two of them. If every test builds the order completely, the tests become long and fragile: you add a new field and have to change 80 tests. The classic solution, described in the book *Growing Object-Oriented Software, Guided by Tests* (Freeman and Pryce), is the **Test Data Builder**: an object that has reasonable defaults for all the fields and lets you change only the ones that matter.

```java
import java.util.*;

class Main {
    record Order(String id, String customer, List<String> items, String currency, String status) {}

    static final class OrderBuilder {
        private String id = "ORD-1";
        private String customer = "ana@qa.ro";
        private List<String> items = List.of("BOOK-1");
        private String currency = "RON";
        private String status = "NEW";

        static OrderBuilder anOrder() { return new OrderBuilder(); }
        OrderBuilder withId(String v) { id = v; return this; }
        OrderBuilder withItems(String... v) { items = List.of(v); return this; }
        OrderBuilder withStatus(String v) { status = v; return this; }
        Order build() { return new Order(id, customer, items, currency, status); }
    }

    public static void main(String[] args) {
        System.out.println(OrderBuilder.anOrder().build()); // → Order[id=ORD-1, customer=ana@qa.ro, items=[BOOK-1], currency=RON, status=NEW]
        System.out.println(OrderBuilder.anOrder().withId("ORD-42").withItems("MUG-7", "PEN-2").withStatus("PAID").build()); // → Order[id=ORD-42, customer=ana@qa.ro, items=[MUG-7, PEN-2], currency=RON, status=PAID]
    }
}
```

In Kotlin, default values and named arguments do almost everything a builder does. What may still be worth adding is an **Object Mother**: an object with ready-made examples, with names that say what they represent.

```kotlin
data class Order(
    val id: String = "ORD-1",
    val customer: String = "ana@qa.ro",
    val items: List<String> = listOf("BOOK-1"),
    val currency: String = "RON",
    val status: String = "NEW"
)

object TestOrders {
    val paid = Order(status = "PAID")
    fun bigOrder(n: Int) = Order(id = "ORD-BIG", items = List(n) { "SKU-${it + 1}" })
}

fun main() {
    println(Order())                                                                 // → Order(id=ORD-1, customer=ana@qa.ro, items=[BOOK-1], currency=RON, status=NEW)
    println(Order(id = "ORD-42", items = listOf("MUG-7", "PEN-2"), status = "PAID")) // → Order(id=ORD-42, customer=ana@qa.ro, items=[MUG-7, PEN-2], currency=RON, status=PAID)
    println(TestOrders.paid.copy(id = "ORD-7"))                                      // → Order(id=ORD-7, customer=ana@qa.ro, items=[BOOK-1], currency=RON, status=PAID)
    println(TestOrders.bigOrder(3).items)                                            // → [SKU-1, SKU-2, SKU-3]
}
```

![Fig. 8 — Test Data Builder: defaults + what matters for the test](/images/sessions/java-kotlin-for-testing/jk_s4_en/fig08_test_data_builder.png)

*Fig. 8 — Test Data Builder: defaults + what matters for the test:*
- **Left:** the builder starts with valid defaults for all five fields.
- **Middle:** the test changes only the relevant fields (`withStatus("PAID")`), and the rest stay at their defaults.
- **Right:** `build()` produces a complete, valid `Order`; in Kotlin, the defaults in the constructor and `copy` play the same role.
- **The benefit:** a new field is added in a single place, the builder, not in every test.

#### 🕵️ The Tester's Eye: the value under test must be visible in the test

Defaults are convenient, but they have a trap too. If the test "a paid order can no longer be cancelled" uses `TestOrders.paid`, the reader has to look in another file to find out that the status is `PAID`. The good rule: **the values the assertion depends on are written explicitly in the test** (`Order(status = "PAID")`), and defaults are used only for the irrelevant fields. There is another reason: if someone changes the default currency from `RON` to `EUR`, all the tests that "silently" depended on `RON` will fail for no apparent reason.

### 4.4 Three traps of records and data classes

Automatic generation has its limits. All three traps below appear often in real frameworks:

```java
class Main {
    record Snapshot(String name, int[] values) {}

    record RawCredentials(String user, String password) {}

    record Credentials(String user, String password) {
        @Override
        public String toString() { return "Credentials[user=" + user + ", password=***]"; }
    }

    public static void main(String[] args) {
        System.out.println(new Snapshot("t", new int[]{1, 2}).equals(new Snapshot("t", new int[]{1, 2}))); // → false
        System.out.println(new RawCredentials("qa.bot", "S3cret!")); // → RawCredentials[user=qa.bot, password=S3cret!]
        System.out.println(new Credentials("qa.bot", "S3cret!"));    // → Credentials[user=qa.bot, password=***]
    }
}
```

```kotlin
data class Snapshot(val name: String, val values: IntArray)

data class Session(val user: String) {
    var token: String = ""
}

fun main() {
    println(Snapshot("t", intArrayOf(1, 2)) == Snapshot("t", intArrayOf(1, 2))) // → false
    val a = Session("qa.bot").apply { token = "AAA" }
    val b = Session("qa.bot").apply { token = "BBB" }
    println("${a == b} $a") // → true Session(user=qa.bot)
}
```

1. **Arrays are compared by identity.** The generated `equals` compares the components with their own `equals`, and an array has no `equals` of its own. The result: two snapshots with the same values are not equal. IntelliJ IDEA even shows a warning for an array in a `data class`. The simple fix: use `List<Int>` instead of an array.
2. **Only the properties in the primary constructor count.** In Kotlin, `token` is declared in the class body, so it is missing from `equals`, `hashCode` and `toString`. Two sessions with different tokens are "equal", and the failure message does not even show the token.
3. **The generated `toString` prints everything, including passwords.** A record with a password, written to the CI log by a failed test, means a password published in the pipeline logs. Override `toString` for every model that contains secrets.

#### ⚔️ Compare Java vs. Kotlin

| Aspect | ☕ Java 21 `record` | 🟣 Kotlin 2.0 `data class` |
|---|---|---|
| Declaration | `record Money(long cents, String currency)` | `data class Money(val cents: Long, val currency: String)` |
| Mutability | components always `final` | `val` (recommended) or `var` |
| Validation | compact constructor `Money { ... }` | `init { require(...) }` block |
| Copy with a change | hand-written `withX(...)` methods | generated `copy(x = ...)` |
| Destructuring | record patterns in `instanceof`/`switch` | `val (a, b) = obj` |
| Inheritance | `final`, can implement interfaces | cannot be `open`, can implement interfaces |
| For tests | safe value models, more code for variations | data variations are very easy with `copy` |

---


---

### ⚡ Mini-Lab Ch. 4: Record / Data Class Formatting (formatUserRecord)

<JavaKotlinCompiler
  challenge-id="jvm-s4-ch4"
  :title="jvm_s4_ch4_title"
  :description="jvm_s4_ch4_description"
  :initial-java="jvm_s4_ch4_initialJava"
  :initial-kotlin="jvm_s4_ch4_initialKotlin"
  :java-solution="jvm_s4_ch4_javaSolution"
  :kotlin-solution="jvm_s4_ch4_kotlinSolution"
  :hint="jvm_s4_ch4_hint"
  :test-cases="jvm_s4_ch4_tests"
/>

---

## **Chapter 5: Interfaces, inheritance and abstract classes 🧩**

**🧠 Perspective**

A test framework has to work with several browsers, several environments and, sometimes, with real or simulated services. Interfaces are the mechanism by which code says "I need *something* that knows how to do X", without caring *who* does X. In QA Manual you learned about contract-based testing and about isolating components; in code, the contract is an interface.

### 5.1 One interface, several implementations

We are preparing browser start-up for a cross-browser test. Each browser has different arguments for headless mode, but the test only wants a launch command:

```java
import java.util.*;

class Main {
    interface BrowserDriver {
        String name();
        List<String> headlessArgs();
        default String launchCommand() { return name() + " " + String.join(" ", headlessArgs()); }
    }

    static final class ChromeDriver implements BrowserDriver {
        public String name() { return "chrome"; }
        public List<String> headlessArgs() { return List.of("--headless=new", "--window-size=1920,1080"); }
    }

    static final class FirefoxDriver implements BrowserDriver {
        public String name() { return "firefox"; }
        public List<String> headlessArgs() { return List.of("-headless"); }
    }

    public static void main(String[] args) {
        List<BrowserDriver> drivers = List.of(new ChromeDriver(), new FirefoxDriver());
        for (BrowserDriver d : drivers) System.out.println(d.launchCommand());
        // → chrome --headless=new --window-size=1920,1080
        // → firefox -headless
    }
}
```

```kotlin
interface BrowserDriver {
    val name: String
    fun headlessArgs(): List<String>
    fun launchCommand() = "$name ${headlessArgs().joinToString(" ")}"
}

class ChromeDriver : BrowserDriver {
    override val name = "chrome"
    override fun headlessArgs() = listOf("--headless=new", "--window-size=1920,1080")
}

class FirefoxDriver : BrowserDriver {
    override val name = "firefox"
    override fun headlessArgs() = listOf("-headless")
}

fun main() {
    listOf(ChromeDriver(), FirefoxDriver()).forEach { println(it.launchCommand()) }
    // → chrome --headless=new --window-size=1920,1080
    // → firefox -headless
}
```

The `launchCommand()` method has an implementation **in the interface** (`default` in Java, a body directly in Kotlin), and the implementations inherit it. A Kotlin interface can also declare properties (`val name`), which each class overrides. The arguments above are the ones that challenge 4 in Chapter 9 uses too.

### 5.2 The main reason in testing: fake implementations

When code depends on an interface, the test can give it a **controlled** implementation. A checkout service that depends on a real payment gateway cannot be tested without real money; one that depends on the `PaymentGateway` interface can be given a *fake*:

```java
import java.util.*;

class Main {
    interface PaymentGateway {
        String charge(String orderId, long cents);
    }

    static final class FakeGateway implements PaymentGateway {
        final List<String> calls = new ArrayList<>();
        public String charge(String orderId, long cents) {
            calls.add(orderId + ":" + cents);
            return cents > 100_000 ? "DECLINED" : "APPROVED";
        }
    }

    static final class CheckoutService {
        private final PaymentGateway gateway;
        CheckoutService(PaymentGateway gateway) { this.gateway = gateway; }
        String pay(String orderId, long cents) { return "order " + orderId + ": " + gateway.charge(orderId, cents); }
    }

    public static void main(String[] args) {
        FakeGateway fake = new FakeGateway();
        CheckoutService service = new CheckoutService(fake);
        System.out.println(service.pay("ORD-1", 19999));     // → order ORD-1: APPROVED
        System.out.println(service.pay("ORD-2", 250000));    // → order ORD-2: DECLINED
        System.out.println("calls recorded: " + fake.calls); // → calls recorded: [ORD-1:19999, ORD-2:250000]
    }
}
```

```kotlin
fun interface PaymentGateway {
    fun charge(orderId: String, cents: Long): String
}

class CheckoutService(private val gateway: PaymentGateway) {
    fun pay(orderId: String, cents: Long) = "order $orderId: ${gateway.charge(orderId, cents)}"
}

fun main() {
    val calls = mutableListOf<String>()
    val fake = PaymentGateway { id, cents ->
        calls += "$id:$cents"
        if (cents > 100_000) "DECLINED" else "APPROVED"
    }
    val service = CheckoutService(fake)
    println(service.pay("ORD-1", 19999))  // → order ORD-1: APPROVED
    println(service.pay("ORD-2", 250000)) // → order ORD-2: DECLINED
    println("calls recorded: $calls")     // → calls recorded: [ORD-1:19999, ORD-2:250000]
}
```

In Kotlin, a `fun interface` (an interface with a single abstract method) can be implemented directly with a lambda. In Java, any interface with a single abstract method can be implemented the same way (`(id, cents) -> ...`), but here we preferred a class, so that we could keep the list of calls as a property. The fake does two useful things for tests: it decides the response (the threshold of 100,000 cents simulates a decline) and it **records the calls**, so the test can check what was sent. In Session 5 we will see that the Mockito and MockK libraries do exactly this, automatically.

![Fig. 9 — The interface as a "socket": the real and the fake implementation](/images/sessions/java-kotlin-for-testing/jk_s4_en/fig09_interface_fake.png)

*Fig. 9 — The interface as a "socket": the real and the fake implementation:*
- **Centre:** `CheckoutService` knows only the `PaymentGateway` interface, not the concrete class.
- **In production:** the real gateway is plugged in, and it sends HTTP requests to the payment processor.
- **In tests:** `FakeGateway` is plugged in; it answers instantly, deterministically, and remembers the calls.
- **The constructor:** the dependency comes from outside (*dependency injection*), so the test chooses the implementation.

### 5.3 Abstract classes: shared behaviour for Page Objects

An **abstract class** is a "half" class: it has shared code and methods that subclasses *must* complete. The classic example in UI automation is a base page for Page Objects:

```java
class Main {
    static abstract class BasePage {
        protected final String baseUrl;
        BasePage(String baseUrl) { this.baseUrl = baseUrl; }

        abstract String path();
        String url() { return baseUrl + path(); }
        boolean isAt(String currentUrl) { return currentUrl.startsWith(url()); }
    }

    static final class LoginPage extends BasePage {
        LoginPage(String baseUrl) { super(baseUrl); }
        @Override String path() { return "/login"; }
    }

    static final class CartPage extends BasePage {
        CartPage(String baseUrl) { super(baseUrl); }
        @Override String path() { return "/cart"; }
    }

    public static void main(String[] args) {
        BasePage login = new LoginPage("https://shop.qualiadept.eu");
        BasePage cart = new CartPage("https://shop.qualiadept.eu");
        System.out.println(login.url());                                          // → https://shop.qualiadept.eu/login
        System.out.println(cart.isAt("https://shop.qualiadept.eu/cart?step=2"));  // → true
        System.out.println(login.isAt("https://shop.qualiadept.eu/cart"));        // → false
    }
}
```

```kotlin
abstract class BasePage(protected val baseUrl: String) {
    abstract val path: String
    val url: String get() = baseUrl + path
    fun isAt(currentUrl: String) = currentUrl.startsWith(url)
}

class LoginPage(baseUrl: String) : BasePage(baseUrl) {
    override val path = "/login"
}

class CartPage(baseUrl: String) : BasePage(baseUrl) {
    override val path = "/cart"
}

fun main() {
    val login = LoginPage("https://shop.qualiadept.eu")
    val cart = CartPage("https://shop.qualiadept.eu")
    println(login.url)                                           // → https://shop.qualiadept.eu/login
    println(cart.isAt("https://shop.qualiadept.eu/cart?step=2")) // → true
    println(login.isAt("https://shop.qualiadept.eu/cart"))       // → false
}
```

![Fig. 10 — Inheritance: a base page and concrete pages](/images/sessions/java-kotlin-for-testing/jk_s4_en/fig10_inheritance_basepage.png)

*Fig. 10 — Inheritance: a base page and concrete pages:*
- **Top:** `BasePage` (abstract) has `baseUrl`, the shared method `isAt(...)` and the "gap" `path`, which it cannot fill in by itself.
- **Bottom:** `LoginPage` and `CartPage` fill in only `path`; they inherit the rest.
- **The arrows:** the "is a" relationship: `LoginPage` *is a* `BasePage`, so it can be used wherever a `BasePage` is required.
- **The limit:** a class can extend **only one** class, but it can implement any number of interfaces.

### 5.4 Kotlin: classes are closed by default

In Java, any class not marked `final` can be extended. Kotlin does the opposite: classes and methods are **final by default**, and inheritance has to be allowed explicitly with `open`:

```kotlin
// ❌ does not compile: BaseTest is not open
class BaseTest

class LoginTest : BaseTest()

fun main() {
    println(LoginTest())
}
```

```text
This type is final, so it cannot be extended.
```

The fix is `open class BaseTest`, and for methods `open fun setUp()` in the base class and `override fun setUp()` in the subclass. The decision comes from *Effective Java*: "design and document for inheritance or else prohibit it". There is a practical consequence for testing: some libraries (Spring, some Mockito versions) need to extend classes at runtime. For them there is the `kotlin-allopen` compiler plugin and the `mockito-inline` variant, which knows how to work with final classes.

### 5.5 Composition over inheritance

A widespread anti-pattern in test frameworks is the **giant `BaseTest`**: a base class with a browser, an API client, a database connection, a data generator and reporting utilities, which every test inherits from. After a year, every test drags along hundreds of lines it does not need, and a change in `BaseTest` breaks tests that have nothing to do with each other.

The alternative is **composition**: the test *has* the objects it needs (a `UsersApi`, a `BrowserSession`), received through the constructor or created in `@BeforeEach`, instead of *being* a `BaseTest`. The rule from the book *Design Patterns* (Gamma, Helm, Johnson and Vlissides, 1994) still holds today: "favor object composition over class inheritance".

| When to use | Interface | Abstract class |
|---|---|---|
| You need a contract, with no shared state | ✅ | |
| You want several interchangeable implementations (real / fake) | ✅ | |
| You have shared code and state for a family of classes (Page Objects) | | ✅ |
| A class must play several "roles" | ✅ (any number) | ❌ (only one) |
| For tests | fakes, drivers, clients | base pages, small hierarchies |

#### 💡 QualiAdept Analogy: "The socket and the appliances"

A standard power socket is an interface: it promises a certain voltage and a certain plug shape. It does not care whether a kettle, a laptop or a socket tester is plugged into it. When you check an electrical installation, you do not plug in a kettle just to see if the socket works: you use a test device that has the same plug shape and tells you exactly what is going on. The fakes in tests are the test devices of code.

![Photo 2 — A Schuko socket](/images/sessions/java-kotlin-for-testing/photos/jk_s4_socket.jpg)

*Photo 2 — A Schuko socket: a physical contract (the shape, the voltage) that every appliance respects, real or test. Source: Retired electrician, Wikimedia Commons, licence CC0 (public domain)*

---


---

### ⚡ Mini-Lab Ch. 5: Multi-Browser Contract (resolveDriverName)

<JavaKotlinCompiler
  challenge-id="jvm-s4-ch5"
  :title="jvm_s4_ch5_title"
  :description="jvm_s4_ch5_description"
  :initial-java="jvm_s4_ch5_initialJava"
  :initial-kotlin="jvm_s4_ch5_initialKotlin"
  :java-solution="jvm_s4_ch5_javaSolution"
  :kotlin-solution="jvm_s4_ch5_kotlinSolution"
  :hint="jvm_s4_ch5_hint"
  :test-cases="jvm_s4_ch5_tests"
/>

---

## **Chapter 6: Polymorphism, `enum` and `sealed` hierarchies 🎭**

**🧠 Perspective**

**Polymorphism** means that the same call (`launchCommand()`, `report(outcome)`) behaves differently depending on the concrete object. We have already seen the classic form, through interfaces. Java 21 and Kotlin offer two more tools that are very useful in testing: `enum` for a fixed set of values (browsers, environments, statuses) and `sealed` hierarchies for a fixed set of *types* (the outcomes of a test).

### 6.1 Enums with data and behaviour

An `enum` is not just a list of names. Each constant can have its own properties:

```java
import java.util.*;

class Main {
    enum Browser {
        CHROME(List.of("--headless=new", "--window-size=1920,1080")),
        EDGE(List.of("--headless=new", "--window-size=1920,1080")),
        FIREFOX(List.of("-headless"));

        private final List<String> headlessArgs;
        Browser(List<String> headlessArgs) { this.headlessArgs = headlessArgs; }
        List<String> headlessArgs() { return headlessArgs; }
    }

    public static void main(String[] args) {
        for (Browser b : Browser.values()) System.out.println(b + " " + b.headlessArgs());
        // → CHROME [--headless=new, --window-size=1920,1080]
        // → EDGE [--headless=new, --window-size=1920,1080]
        // → FIREFOX [-headless]
        System.out.println(Browser.valueOf("FIREFOX").ordinal()); // → 2
        try {
            Browser.valueOf("safari");
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());                   // → No enum constant Main.Browser.safari
        }
    }
}
```

```kotlin
enum class Browser(val headlessArgs: List<String>) {
    CHROME(listOf("--headless=new", "--window-size=1920,1080")),
    EDGE(listOf("--headless=new", "--window-size=1920,1080")),
    FIREFOX(listOf("-headless"));

    companion object {
        fun fromName(name: String?): Browser? =
            entries.firstOrNull { it.name.equals(name, ignoreCase = true) }
    }
}

fun main() {
    Browser.entries.forEach { println("$it ${it.headlessArgs}") }
    // → CHROME [--headless=new, --window-size=1920,1080]
    // → EDGE [--headless=new, --window-size=1920,1080]
    // → FIREFOX [-headless]
    println(Browser.fromName("firefox")) // → FIREFOX
    println(Browser.fromName("safari"))  // → null
}
```

When the browser comes from a CI environment variable (`BROWSER=firefox`), Java's `valueOf` throws an exception for any text that does not match exactly, lower case included. Kotlin's `fromName` function is more forgiving: it ignores case and returns `null` for unknown values, and the caller decides what to do. `entries` (Kotlin 1.9+) replaces the old `values()` and returns an immutable list.

### 6.2 `sealed` hierarchies: every case, checked by the compiler

The outcome of a test can only be "passed", "failed" or "skipped", and each case has different data. A **`sealed`** hierarchy declares exactly which subtypes are allowed. The compiler knows all of them and can check whether a `switch`/`when` handles each one.

```java
import java.util.*;

class Main {
    sealed interface TestOutcome permits Passed, Failed, Skipped {}
    record Passed(String name, long ms) implements TestOutcome {}
    record Failed(String name, String reason) implements TestOutcome {}
    record Skipped(String name) implements TestOutcome {}

    static String report(TestOutcome o) {
        return switch (o) {
            case Passed(String name, long ms) when ms > 1000 -> "SLOW " + name + " (" + ms + " ms)";
            case Passed p -> "PASS " + p.name();
            case Failed f -> "FAIL " + f.name() + ": " + f.reason();
            case Skipped s -> "SKIP " + s.name();
        };
    }

    public static void main(String[] args) {
        List<TestOutcome> run = List.of(
            new Passed("login", 420), new Passed("checkout", 2875),
            new Failed("payment", "timeout after 30s"), new Skipped("export"));
        run.forEach(o -> System.out.println(report(o)));
        // → PASS login
        // → SLOW checkout (2875 ms)
        // → FAIL payment: timeout after 30s
        // → SKIP export
    }
}
```

```kotlin
sealed interface TestOutcome
data class Passed(val name: String, val ms: Long) : TestOutcome
data class Failed(val name: String, val reason: String) : TestOutcome
data class Skipped(val name: String) : TestOutcome

fun report(o: TestOutcome): String = when (o) {
    is Passed -> if (o.ms > 1000) "SLOW ${o.name} (${o.ms} ms)" else "PASS ${o.name}"
    is Failed -> "FAIL ${o.name}: ${o.reason}"
    is Skipped -> "SKIP ${o.name}"
}

fun main() {
    listOf(
        Passed("login", 420), Passed("checkout", 2875),
        Failed("payment", "timeout after 30s"), Skipped("export")
    ).forEach { println(report(it)) }
    // → PASS login
    // → SLOW checkout (2875 ms)
    // → FAIL payment: timeout after 30s
    // → SKIP export
}
```

Java 21 brings three features here that work together: the `sealed` interface with `permits`, **pattern matching for `switch`** (JEP 441) and **record patterns** (JEP 440), that is, `case Passed(String name, long ms)`, which destructures the record directly in the branch, plus an extra condition with `when`. In Kotlin, `is Passed` performs a **smart cast**: inside that branch, `o` already has the type `Passed`, so `o.ms` is accessible without a cast.

![Fig. 11 — A sealed hierarchy for test outcomes](/images/sessions/java-kotlin-for-testing/jk_s4_en/fig11_sealed_outcomes.png)

*Fig. 11 — A sealed hierarchy for test outcomes:*
- **Top:** `TestOutcome` (sealed) declares the closed list of subtypes: `Passed`, `Failed`, `Skipped`.
- **Each subtype:** carries its own data (the duration, the failure reason).
- **Bottom:** `switch` (Java) or `when` (Kotlin) handles each subtype; without `default`, the compiler checks whether a case is missing.
- **When you add `Flaky`:** every `switch`/`when` that was not updated becomes a compile error, not a bug discovered in the report.

The exhaustiveness check shows up as soon as we add a new subtype and forget to handle it:

```kotlin
// ❌ does not compile: the branch for Flaky is missing
sealed interface TestOutcome
data class Passed(val name: String) : TestOutcome
data class Flaky(val name: String, val attempts: Int) : TestOutcome

fun report(o: TestOutcome): String = when (o) {
    is Passed -> "PASS ${o.name}"
}

fun main() {
    println(report(Passed("login")))
}
```

```text
'when' expression must be exhaustive. Add the 'is Flaky' branch or an 'else' branch.
```

#### 🕵️ The Tester's Eye: no "just in case" `else`/`default`

When you handle a `sealed` hierarchy or an `enum`, resist the temptation to add an `else -> "UNKNOWN"` branch. It "calms down" the compiler, but it cancels exactly the protection you need: when someone adds the `FLAKY` status, your report silently shows it as `UNKNOWN`, and the reporting tests pass. Without `else`, the code stops compiling until you explicitly decide how the new case is reported. It is one of the few places where a compile error is exactly what you want.

#### ⚔️ Compare Java vs. Kotlin

| Aspect | ☕ Java 21 | 🟣 Kotlin 2.0 |
|---|---|---|
| Interface with a default implementation | `default` methods | body directly in the interface |
| "Lambda" interface | any interface with one abstract method | `fun interface` |
| Inheritance allowed by default | yes (unless `final`) | no (needs `open`) |
| Enum: all values | `values()` (a new array on every call) | `entries` (immutable list) |
| Closed hierarchy | `sealed ... permits` | `sealed interface` / `sealed class` |
| Handling every case | `switch` with pattern matching, record patterns, `when` | `when` with `is` and smart cast |
| For tests | reports and states modelled exhaustively | the same guarantees, less code |

> 💡 Did you know? The first object-oriented language, **Simula 67**, was created in Norway by Ole-Johan Dahl and Kristen Nygaard, for simulations. The term "object-oriented programming" was later popularised by Alan Kay, with Smalltalk. Dahl and Nygaard received the Turing Award in 2001 for the ideas behind the classes, objects and inheritance you used in this chapter.

---


---

### ⚡ Mini-Lab Ch. 6: CI Exit Code by Verdict (statusExitCode)

<JavaKotlinCompiler
  challenge-id="jvm-s4-ch6"
  :title="jvm_s4_ch6_title"
  :description="jvm_s4_ch6_description"
  :initial-java="jvm_s4_ch6_initialJava"
  :initial-kotlin="jvm_s4_ch6_initialKotlin"
  :java-solution="jvm_s4_ch6_javaSolution"
  :kotlin-solution="jvm_s4_ch6_kotlinSolution"
  :hint="jvm_s4_ch6_hint"
  :test-cases="jvm_s4_ch6_tests"
/>

---

## **Chapter 7: Special objects: `object`, `companion`, `static` and value objects 💎**

**🧠 Perspective**

Not every concept needs many instances. The configuration of a run exists only once. A factory of test users has no state. An amount of money or a mass in kilograms are **values** with a unit of measurement, not plain numbers. In this chapter we look at the tools the two languages offer for these cases. The last section prepares one of the stories in the Bonus Chapter: an aircraft that ran out of fuel because of a unit of measurement.

### 7.1 Static members in Java, `companion object` in Kotlin

**Factory methods** create objects with names that say what they represent: `User.admin(...)` reads better than `new User(..., "admin", true)`. In Java they are `static` methods. Kotlin has no `static` keyword: it uses a **`companion object`**, an object attached to the class.

```java
class Main {
    record User(String email, String role) {
        static User admin(String email) { return new User(email, "admin"); }
        static User viewer(String email) { return new User(email, "viewer"); }
        static final String DOMAIN = "qualiadept.eu";
    }

    public static void main(String[] args) {
        System.out.println(User.admin("ana@" + User.DOMAIN)); // → User[email=ana@qualiadept.eu, role=admin]
        System.out.println(User.viewer("ion@" + User.DOMAIN)); // → User[email=ion@qualiadept.eu, role=viewer]
    }
}
```

```kotlin
data class User(val email: String, val role: String) {
    companion object {
        const val DOMAIN = "qualiadept.eu"
        fun admin(email: String) = User(email, "admin")
        fun viewer(email: String) = User(email, "viewer")
    }
}

fun main() {
    println(User.admin("ana@${User.DOMAIN}"))  // → User(email=ana@qualiadept.eu, role=admin)
    println(User.viewer("ion@${User.DOMAIN}")) // → User(email=ion@qualiadept.eu, role=viewer)
}
```

From Kotlin code, the call looks the same as in Java. From Java code, the members of a companion are called through `User.Companion.admin(...)`, except for those marked `@JvmStatic` or `const`. It is an interoperability detail you will run into if the framework has both Java and Kotlin tests.

### 7.2 Singleton: `object` in Kotlin

A **singleton** is a class with a single instance. In Java, the classic version is a class with a private constructor and a `static final` field. In Kotlin, the `object` declaration does it all: it creates the class and its only instance, initialised on first use, safely across threads.

```java
class Main {
    static final class RunConfig {
        private static final RunConfig INSTANCE = new RunConfig();
        private final String env;
        private RunConfig() {
            env = System.getProperty("env", "staging");
            System.out.println("RunConfig created once");
        }
        static RunConfig get() { return INSTANCE; }
        String baseUrl() { return "https://" + env + ".qualiadept.eu"; }
    }

    public static void main(String[] args) {
        System.out.println(RunConfig.get().baseUrl());
        System.out.println(RunConfig.get() == RunConfig.get());
        // → RunConfig created once
        // → https://staging.qualiadept.eu
        // → true
    }
}
```

```kotlin
object RunConfig {
    val env: String = "staging" // in the project: System.getProperty("env") ?: "staging"
    val baseUrl get() = "https://$env.qualiadept.eu"

    init {
        println("RunConfig created once")
    }
}

fun main() {
    println("before first use")
    println(RunConfig.baseUrl)
    println(RunConfig === RunConfig)
    // → before first use
    // → RunConfig created once
    // → https://staging.qualiadept.eu
    // → true
}
```

Look at the order of the printed lines. In Java, the message from the constructor comes **first**, before any line from `main`: the static field is initialised when the JVM loads the `RunConfig` class, that is, on the first call to `RunConfig.get()`, before `println` prints anything. In Kotlin we first see "before first use", then the creation, then the result. Initialisation happens on the first use of the object.

In the Kotlin example the environment is written directly in the code, because the Kotlin Playground server does not allow reading system properties. In the Maven project, the line in the comment works exactly as in Java.

Singletons are a good fit for configuration **that does not change** during the run: the environment URL, credentials read from environment variables. They become dangerous when they hold **mutable state** (Chapter 8.2).

### 7.3 Value objects: values with a unit of measurement

A **value object** is a small, immutable object, completely defined by its value: an amount of money, a mass, a duration, a validated e-mail. The advantage in tests: the compiler refuses to mix values that have the same "raw" type but different meanings.

```java
class Main {
    record Kilograms(double value) {
        Kilograms plus(Kilograms o) { return new Kilograms(value + o.value); }
        Pounds toPounds() { return new Pounds(value * 2.20462); }
    }

    record Pounds(double value) {
        Kilograms toKilograms() { return new Kilograms(value / 2.20462); }
    }

    public static void main(String[] args) {
        Kilograms onBoard = new Pounds(22300).toKilograms();
        Kilograms required = new Kilograms(22300);
        System.out.printf("on board: %.0f kg, required: %.0f kg%n", onBoard.value(), required.value()); // → on board: 10115 kg, required: 22300 kg
        System.out.println("enough fuel? " + (onBoard.value() >= required.value()));                     // → enough fuel? false
        // onBoard.plus(new Pounds(100));   <- does not compile: Pounds is not Kilograms
    }
}
```

In Kotlin, a **`value class`** (`@JvmInline value class`) wraps a single value and, most of the time, the compiler represents it at runtime by the raw value itself. You get the safety of a separate type without the cost of an extra object:

```kotlin
@JvmInline
value class Cents(val value: Long) {
    init { require(value >= 0) { "amount cannot be negative: $value" } }
    operator fun plus(other: Cents) = Cents(value + other.value)
    override fun toString() = "%d.%02d".format(value / 100, value % 100)
}

@JvmInline
value class Quantity(val value: Int)

fun lineTotal(price: Cents, qty: Quantity) = Cents(price.value * qty.value)

fun main() {
    val price = Cents(1999)
    println(lineTotal(price, Quantity(3)))  // → 59.97
    println(price + Cents(1))               // → 20.00
    // lineTotal(Quantity(3), price)        <- does not compile: the wrong order is caught by the compiler
    try {
        Cents(-5)
    } catch (e: IllegalArgumentException) {
        println(e.message)                  // → amount cannot be negative: -5
    }
}
```

![Fig. 12 — Value objects: the unit becomes part of the type](/images/sessions/java-kotlin-for-testing/jk_s4_en/fig12_value_objects.png)

*Fig. 12 — Value objects: the unit becomes part of the type:*
- **Left, "bare numbers":** `22300` can be in kilograms or in pounds; the compiler has no way of knowing.
- **Right, value objects:** `Kilograms(22300)` and `Pounds(22300)` are different types; the conversion is an explicit method.
- **Bottom:** money is kept in whole sub-units (`Cents`), not in `double`; challenge 3 in Chapter 9 works exactly like this.
- **Kotlin `value class`:** at runtime it is usually just a `long`; type safety comes at no memory cost.

The result of the first program is no accident. 22,300 pounds is about 10,115 kilograms, less than half of what was needed. We will see in the Bonus Chapter that exactly this confusion left a Boeing 767 out of fuel at 41,000 feet in 1983.

#### 🕵️ The Tester's Eye: units of measurement in test data

Whenever a test works with physical or financial values (the weight of a parcel, the price of a product, the length of a session), ask **which unit** each number is in and **who does the conversion**. Unit bugs are among the hardest to spot in code review, because a `double` looks the same whatever it represents. Three useful checks: a test case with a value where the conversion changes the result a lot (100 kg vs. 100 lb), a JSON field with an explicit unit (`"weightKg"`, not `"weight"`) and, in the framework's models, value objects instead of `double`.

#### ⚔️ Compare Java vs. Kotlin

| Aspect | ☕ Java 21 | 🟣 Kotlin 2.0 |
|---|---|---|
| Members of the class, not the instance | `static` | `companion object` (+ `@JvmStatic`, `const`) |
| Singleton | private constructor + `static final INSTANCE` | `object RunConfig` |
| Initialisation | when the class is loaded | on first use, thread-safe |
| Value object | `record Kilograms(double value)` | `@JvmInline value class Cents(val value: Long)` |
| Runtime cost | one object on the heap | usually the raw value |
| For tests | static factories, configuration | factories in the companion, `object` for config and Object Mother |

---


---

### ⚡ Mini-Lab Ch. 7: Money Value Object Validation (isPositiveMoney)

<JavaKotlinCompiler
  challenge-id="jvm-s4-ch7"
  :title="jvm_s4_ch7_title"
  :description="jvm_s4_ch7_description"
  :initial-java="jvm_s4_ch7_initialJava"
  :initial-kotlin="jvm_s4_ch7_initialKotlin"
  :java-solution="jvm_s4_ch7_javaSolution"
  :kotlin-solution="jvm_s4_ch7_kotlinSolution"
  :hint="jvm_s4_ch7_hint"
  :test-cases="jvm_s4_ch7_tests"
/>

---

## **Chapter 8: OOP traps in test code 🪤**

**🧠 Perspective**

The traps in this chapter are not theoretical. All of them produce tests that pass when they should not or fail "at random", and all of them have been found in real automation frameworks. We group them by cause: mutable keys, shared state, late initialisation and equality across a class hierarchy.

### 8.1 A mutable object used as a key

What happens if an object is put into a `HashSet` and then a field used by `hashCode` is changed?

```java
import java.util.*;

class Main {
    static final class Tag {
        String name;
        Tag(String name) { this.name = name; }
        @Override public boolean equals(Object o) { return o instanceof Tag t && name.equals(t.name); }
        @Override public int hashCode() { return name.hashCode(); }
        @Override public String toString() { return name; }
    }

    public static void main(String[] args) {
        Tag smoke = new Tag("smoke");
        Set<Tag> tags = new HashSet<>(Set.of(smoke));
        smoke.name = "regression";
        System.out.println("set: " + tags);                                        // → set: [regression]
        System.out.println("contains(smoke object): " + tags.contains(smoke));     // → contains(smoke object): false
        System.out.println("contains(new regression): " + tags.contains(new Tag("regression"))); // → contains(new regression): false
        System.out.println("remove: " + tags.remove(smoke) + ", size=" + tags.size()); // → remove: false, size=1
    }
}
```

```kotlin
data class Tag(var name: String)

fun main() {
    val smoke = Tag("smoke")
    val tags = hashSetOf(smoke)
    smoke.name = "regression"
    println("set: $tags")                                 // → set: [Tag(name=regression)]
    println("contains(smoke object): ${smoke in tags}")   // → contains(smoke object): false
    println("remove: ${tags.remove(smoke)}, size=${tags.size}") // → remove: false, size=1
}
```

![Fig. 13 — The mutable key: the object gets "lost" in its own set](/images/sessions/java-kotlin-for-testing/jk_s4_en/fig13_mutable_key.png)

*Fig. 13 — The mutable key: the object gets "lost" in its own set:*
- **Step 1:** the object `Tag("smoke")` goes into the `HashSet`, in the drawer computed from `"smoke".hashCode()`.
- **Step 2:** the `name` field becomes `"regression"`; the object stays in the **old** drawer.
- **Step 3:** `contains` and `remove` compute the drawer for `"regression"`, look there and find nothing.
- **The result:** the set prints the element, but can no longer find it or remove it.

The rule is simple: **keys in a `HashMap` and elements in a `HashSet` must be immutable**. Java records are immutable by construction. In Kotlin, a `data class` with `var` in the constructor is allowed, so the temptation exists. Use `val` for every model that ends up in a set or as a map key.

### 8.2 Shared state in a singleton

In Session 2 (Chapter 7.5) we saw a static list used by several tests. The same bug appears, more elegantly hidden, in a Kotlin `object` or in a Java singleton:

```kotlin
object TestContext {
    var currentUser: String? = null
    val createdOrders = mutableListOf<String>()
}

fun testAdminCreatesOrder() {
    TestContext.currentUser = "admin"
    TestContext.createdOrders += "ORD-1"
    println("admin test: user=${TestContext.currentUser}, orders=${TestContext.createdOrders}")
}

fun testGuestSeesNoOrders() {
    println("guest test: user=${TestContext.currentUser}, orders=${TestContext.createdOrders} -> " +
        if (TestContext.createdOrders.isEmpty()) "PASS" else "FAIL")
}

fun main() {
    testAdminCreatesOrder()
    testGuestSeesNoOrders()
    // → admin test: user=admin, orders=[ORD-1]
    // → guest test: user=admin, orders=[ORD-1] -> FAIL
}
```

The test "the guest sees no orders" fails because it inherits the user and the order from the previous test. If the run order changes (JUnit 5 does not guarantee the order of methods, and running in parallel shuffles it even more), another test fails, or none does. The solution: objects with state are created **for each test**, for example a new `TestContext` in `@BeforeEach`, and singletons are kept only for immutable configuration.

### 8.3 Late initialisation: `lateinit` and `null` fields

In test classes, fields are often initialised in a set-up method (`@BeforeEach`), not in the constructor. Java leaves the field `null` until then. Kotlin, which does not accept `null` for ordinary types, offers `lateinit`: "I promise to initialise it before I use it". What happens when the promise is broken:

```java
class Main {
    static final class CheckoutTest {
        String sessionToken;
        void setUp() { sessionToken = "tok-123"; }
        void testPay() { System.out.println("token length: " + sessionToken.length()); }
    }

    public static void main(String[] args) {
        CheckoutTest t = new CheckoutTest();
        try {
            t.testPay();
        } catch (NullPointerException e) {
            System.out.println("NullPointerException: " + e.getMessage()); // → NullPointerException: Cannot invoke "String.length()" because "this.sessionToken" is null
        }
        t.setUp();
        t.testPay(); // → token length: 7
    }
}
```

```kotlin
class CheckoutTest {
    lateinit var sessionToken: String
    fun setUp() { sessionToken = "tok-123" }
    fun testPay() = println("token length: ${sessionToken.length}")
    fun isReady() = this::sessionToken.isInitialized
}

fun main() {
    val t = CheckoutTest()
    try {
        t.testPay()
    } catch (e: UninitializedPropertyAccessException) {
        println("${e::class.simpleName}: ${e.message}") // → UninitializedPropertyAccessException: lateinit property sessionToken has not been initialized
    }
    println("ready? ${t.isReady()}") // → ready? false
    t.setUp()
    t.testPay()                      // → token length: 7
}
```

Both messages are clear. Java 21 has **helpful NPE messages** (JEP 358, on by default since Java 15), which say exactly which field was `null`. Kotlin names the uninitialised property. The difference is one of intent: in Kotlin, `lateinit` is an explicit declaration, visible in the code, that the value comes later. And `::sessionToken.isInitialized` lets you check without an exception.

### 8.4 `equals` and inheritance: symmetry is easily lost

The `equals` contract requires **symmetry**: if `a.equals(b)`, then also `b.equals(a)`. When a subclass adds a field and writes its own `equals`, symmetry breaks easily:

```java
class Main {
    static class Product {
        final String sku;
        Product(String sku) { this.sku = sku; }
        @Override public boolean equals(Object o) { return o instanceof Product p && sku.equals(p.sku); }
        @Override public int hashCode() { return sku.hashCode(); }
    }

    static class DiscountedProduct extends Product {
        final int percent;
        DiscountedProduct(String sku, int percent) { super(sku); this.percent = percent; }
        @Override public boolean equals(Object o) {
            return o instanceof DiscountedProduct d && sku.equals(d.sku) && percent == d.percent;
        }
    }

    public static void main(String[] args) {
        Product plain = new Product("BOOK-1");
        Product sale = new DiscountedProduct("BOOK-1", 20);
        System.out.println("plain.equals(sale): " + plain.equals(sale)); // → plain.equals(sale): true
        System.out.println("sale.equals(plain): " + sale.equals(plain)); // → sale.equals(plain): false
    }
}
```

The result of an `assertEquals(expected, actual)` assertion now depends on the **order** of the arguments. This is one of the most confusing situations in a test report. Records and data classes avoid the problem by construction: a record is `final`, and a `data class` cannot be `open`, so they cannot have subclasses that write a different `equals`. For hierarchies, use a `sealed` interface with records or data classes as implementations (Chapter 6.2), not inheritance between value classes.

#### 🧪 Reflection Exercise

Pick a model from your test framework (or from the Session 2 project): `User`, `Order`, `TestResult`. Answer four questions: (1) Can it be created in an invalid state? (2) Which fields does `equals` compare? (3) Does `toString` print any secret? (4) Does it ever end up in a `HashSet` or as a map key, and is it immutable? If an answer surprises you, you have found a candidate for refactoring.

#### ⚔️ Compare Java vs. Kotlin

| Trap | ☕ Java 21 | 🟣 Kotlin 2.0 | Prevention |
|---|---|---|---|
| Mutable key in a `HashSet` | possible with ordinary classes; impossible with records | possible with `data class(var ...)` | only `val` / records |
| Shared state | `static` fields, singletons | `object`, top-level `var` | new objects per test |
| Uninitialised field | `null` → helpful NPE | `lateinit` → `UninitializedPropertyAccessException` | initialise in the constructor or `@BeforeEach` |
| Asymmetric `equals` | inheritance + `equals` in the subclass | the same problem with `open` classes | records/data classes + `sealed` |
| Secrets in `toString` | records print everything | data classes print everything | overridden `toString` |

---


---

### ⚡ Mini-Lab Ch. 8: Immutability Rule (mutationAdvice)

<JavaKotlinCompiler
  challenge-id="jvm-s4-ch8"
  :title="jvm_s4_ch8_title"
  :description="jvm_s4_ch8_description"
  :initial-java="jvm_s4_ch8_initialJava"
  :initial-kotlin="jvm_s4_ch8_initialKotlin"
  :java-solution="jvm_s4_ch8_javaSolution"
  :kotlin-solution="jvm_s4_ch8_kotlinSolution"
  :hint="jvm_s4_ch8_hint"
  :test-cases="jvm_s4_ch8_tests"
/>

---

## **Chapter 9: Practical lab: OOP challenges in Java and Kotlin 💻**

**🧠 Perspective**

Four challenges, each taken from a real test framework: the JSON payload of a model, the validation rules of a user, formatting an amount of money without rounding errors, and the launch arguments for each browser. All of them are also on the LMS, with the same IDs (`jvm-s4-c1` … `jvm-s4-c4`), the same code and the same tests. Each one has starter code in **both languages** and verification tests included, and the reference solutions are in the Appendix.

**How to work:**
1. Copy the starter code (from the document, from the HTML "Copy code" page or from the source-code archive) into the in-browser compiler on the LMS, into IntelliJ IDEA or into any online compiler for Java 21 or Kotlin 2.0.
2. Run it as it is: you will see `FAIL` lines. That is normal, the tests are waiting for you.
3. Complete the function marked with `TODO` until all the lines become `PASS`.
4. Solve the challenge in both languages and compare: what was shorter? What was clearer?

#### 🕵️ The Tester's Eye: we tested the challenges too

Before they went into this course material, all four challenges were run on a real JDK 21 and on Kotlin 2.0.21: the starter code (which must produce `FAIL` lines) and the reference solution (which must pass every test). Challenge 2 hides a trap worth knowing in advance. In Java, `List.of("admin", "editor", "viewer").contains(null)` does **not** return `false`; it throws `NullPointerException`, because lists created with `List.of` refuse any operation with `null`. The solution checks `role != null` first. In Kotlin, `listOf(...).contains(null)` quietly returns `false`. The same code, two behaviours.

### Challenge 1: A User's JSON Payload

**Scenario:** Before you let Jackson or kotlinx.serialization do the work, you must know exactly what your API test sends. You build the POST /users request body by hand for a contract test, so you can compare it character by character.

**Difficulty:** easy · **Concepts:** data transfer objects (DTO / payload) · manual JSON serialisation · escaping quotes · String templates  
**Course material:** Session 4 – Data classes, records and payloads for API tests

<JavaKotlinCompiler
  challenge-id="jvm-s4-c1"
  :title="jvm_s4_c1_title"
  :description="jvm_s4_c1_description"
  :initial-java="jvm_s4_c1_initialJava"
  :initial-kotlin="jvm_s4_c1_initialKotlin"
  :java-solution="jvm_s4_c1_javaSolution"
  :kotlin-solution="jvm_s4_c1_kotlinSolution"
  :hint="jvm_s4_c1_hint"
  :test-cases="jvm_s4_c1_tests"
/>

---

### Challenge 2: The Rules of a Valid User

**Scenario:** In the framework, every User object created for tests goes through validation before it reaches a payload. If the rules are scattered across 20 tests, a role change means 20 edits. You move them into a single function.

**Difficulty:** medium · **Concepts:** validating a model's invariants · List.of / listOf + contains · encapsulation: rules in a single place  
**Course material:** Session 4 – Classes, constructors and encapsulation

<JavaKotlinCompiler
  challenge-id="jvm-s4-c2"
  :title="jvm_s4_c2_title"
  :description="jvm_s4_c2_description"
  :initial-java="jvm_s4_c2_initialJava"
  :initial-kotlin="jvm_s4_c2_initialKotlin"
  :java-solution="jvm_s4_c2_javaSolution"
  :kotlin-solution="jvm_s4_c2_kotlinSolution"
  :hint="jvm_s4_c2_hint"
  :test-cases="jvm_s4_c2_tests"
/>

---

### Challenge 3: The Account Balance Without Rounding Errors

**Scenario:** The payments API returns the balance in cents (amountCents) precisely to avoid double's errors (0.1 + 0.2 != 0.3). Your UI test has to compare the text on the page with the API value, so you need exactly the same format.

**Difficulty:** medium · **Concepts:** money in minor units (cents), not double · the modulo operator % · zero-padding · encapsulating a money value  
**Course material:** Session 4 – Modelling the customer account for API tests

<JavaKotlinCompiler
  challenge-id="jvm-s4-c3"
  :title="jvm_s4_c3_title"
  :description="jvm_s4_c3_description"
  :initial-java="jvm_s4_c3_initialJava"
  :initial-kotlin="jvm_s4_c3_initialKotlin"
  :java-solution="jvm_s4_c3_javaSolution"
  :kotlin-solution="jvm_s4_c3_kotlinSolution"
  :hint="jvm_s4_c3_hint"
  :test-cases="jvm_s4_c3_tests"
/>

---

### Challenge 4: Launch Arguments for Every Browser

**Scenario:** Your BaseTest runs tests on Chrome, Edge and Firefox in GitHub Actions. Every driver has its own headless flag, and a wrong flag means the test tries to open a window on a server without a screen, and fails.

**Difficulty:** medium · **Concepts:** polymorphism: one contract, different implementations · interfaces for multiple drivers · returning immutable lists  
**Course material:** Session 4 – Interfaces and abstract classes for multiple drivers

<JavaKotlinCompiler
  challenge-id="jvm-s4-c4"
  :title="jvm_s4_c4_title"
  :description="jvm_s4_c4_description"
  :initial-java="jvm_s4_c4_initialJava"
  :initial-kotlin="jvm_s4_c4_initialKotlin"
  :java-solution="jvm_s4_c4_javaSolution"
  :kotlin-solution="jvm_s4_c4_kotlinSolution"
  :hint="jvm_s4_c4_hint"
  :test-cases="jvm_s4_c4_tests"
/>

## **Chapter 10: Recap, cheat sheet and the practical mission 🎯**

**🧠 Perspective**

You have learned to turn the concepts of a system under test into models: classes that are valid from birth, records and data classes that compare correctly, interfaces that allow fake implementations, `sealed` hierarchies that make the compiler check every case. In Session 5 we will write JUnit 5 and Kotest tests on top of these models, in Session 6 we will serialize them to JSON for RestAssured, and in Session 7 we will build Page Objects using exactly the inheritance and composition from Chapter 5.

### 10.1 Cheat sheet: OOP in Java 21 vs. Kotlin 2.0

| Concept | ☕ Java 21 LTS | 🟣 Kotlin 2.0 | Advantage in testing |
|---|---|---|---|
| Class with properties | fields + constructor + getters | `class User(val email: String)` | Kotlin: less code to maintain |
| Optional parameters | overloading, Builder | default values + named arguments | Readable test data |
| Validation on creation | code in the constructor | `init { require(...) }` | Test objects always valid |
| Encapsulation | `private` + getters, `List.copyOf` | `private val _x` + `val x: List`, `private set` | Tests cannot break the state |
| Value equality | hand-written `equals` + `hashCode` or `record` | `data class` | `assertEquals` compares values |
| Copy with a change | `withX(...)` methods | `copy(x = ...)` | Data variations in one line |
| Value model | `record Money(long cents, String currency)` | `data class` / `value class` | Units checked by the compiler |
| Contract | `interface` + `default` | `interface`, `fun interface` | Fakes for external services |
| Shared code | `abstract class` | `abstract class`, explicit `open` | Base pages for Page Objects |
| Fixed set of values | `enum` with fields | `enum class` + `entries` | Browsers, environments, statuses |
| Fixed set of types | `sealed` + `permits` + `switch` with patterns | `sealed interface` + `when` | The compiler asks for every case |
| Class members | `static` | `companion object` | Factory methods with clear names |
| Singleton | `private` constructor + `INSTANCE` | `object` | Immutable configuration |
| Late initialisation | `null` field | `lateinit var` | Clear error when set-up is missing |

### 10.2 The practical mission: your framework's data model

1. **Open the project from this session's archive** (`QA_JK_Session_4_Source_Code.zip`): a Maven project with two modules, `java-tests` and `kotlin-tests`. Run `mvn test` from the main folder. The included JUnit 5 and Kotest tests check the reference solutions of the four challenges.
2. **Solve the challenges yourself** in the files under `challenges/`, then compare with the solutions in `solutions/`.
3. **Model the outcomes of a run**, in both languages: a `sealed` hierarchy `TestOutcome` with `Passed(name, ms)`, `Failed(name, reason)`, `Skipped(name)` and `Flaky(name, attempts)`. Write the function `summary(outcomes)`, which returns a text like `"2 passed, 1 failed, 1 flaky, 0 skipped"`, without an `else`/`default` branch.
4. **Build a `User` model** as a `record` (Java) and a `data class` (Kotlin), with validation on creation (an e-mail with `@`, a role from the allowed list), a builder or defaults for tests, and a `toString` that does **not** print the `password` field.
5. **Write a fake** for an `EmailSender` interface (`fun send(to: String, subject: String)`), which records the messages sent, then a `PasswordResetService` that uses it. Check, in a `main` with `check(...)`, that the service sends exactly one e-mail, to the right address.
6. **Extra challenge:** write value objects for `Kilograms` and `Pounds`, with explicit conversion between them, and a test that would have caught the mistake in the "Gimli Glider" story in the Bonus Chapter.
7. **Write down in your course journal** one model from your project that should become a `record`/`data class` and one `else`/`default` branch that hides an unhandled case.

> 💡 Did you know? Java 21 (September 2023) is the first LTS release in which all the pieces of "data-oriented programming" are final: records (Java 16), `sealed` classes (Java 17), pattern matching for `switch` and record patterns (Java 21). Brian Goetz, the Java language architect, described this combination in a 2022 article titled "Data-Oriented Programming in Java".

---

## **Bonus Chapter: Three stories about objects, interfaces and units of measurement 📜**

**🧠 Perspective**

The stories in this chapter are not about syntax. They are about the ideas behind it: an interface as a public promise, a unit of measurement as part of the value, and an object that should never have existed in an uninitialised state. Each of them cost money, time or nearly human lives, and each one has a direct lesson for the way you write and test models.

### B.1 Oracle v. Google: who "owns" an interface? (2010–2021)

When Google built Android, it chose the Java language but not the Java platform from Sun Microsystems. It wrote its own implementation of the standard libraries. So that programmers could use what they already knew, however, Google kept the **declarations** of 37 packages of the Java API: the names of the classes and methods, their parameters and their types, about 11,500 lines of *declaring code*. The code that actually implemented those methods was written independently.

In January 2010, Oracle bought Sun, and in August of the same year it sued Google, alleging infringement of patents and of copyright in the API. What followed was one of the longest lawsuits in the history of software. In 2012, a jury rejected the patent claims, and Judge William Alsup ruled that the structure of the API could not be protected by copyright. In 2014, the Court of Appeals for the Federal Circuit reversed that decision. In 2016, a second jury found that the use of the API was *fair use*, and in 2018 the same appeals court reversed this decision too. On 5 April 2021, the US Supreme Court ruled 6 to 2 in favour of Google: copying the API declarations had been fair use. The Court deliberately left open the question of whether an API can be protected by copyright. Oracle had sought damages of the order of 9 billion dollars.

![Photo 3 — The Supreme Court of the United States building, Washington](/images/sessions/java-kotlin-for-testing/photos/jk_s4_supreme_court.jpg)

*Photo 3 — The Supreme Court of the United States building, Washington: this is where Google LLC v. Oracle America was decided on 5 April 2021. Source: Jarek Tuszyński, Wikimedia Commons, licence CC BY-SA 3.0*

For a programmer, the case put a spotlight on a distinction we used in Chapter 5: the **interface** (the contract: what can be called and with which parameters) is separate from the **implementation** (how it is done). Two completely different implementations can respect the same contract. For a tester, the practical consequence is called a **contract test**: the same tests run against every implementation of the interface.

```java
import java.util.*;
import java.util.function.Supplier;

class Main {
    interface TextUtils {
        String reverse(String s);
        boolean isPalindrome(String s);
    }

    static final class LoopUtils implements TextUtils {
        public String reverse(String s) {
            char[] c = s.toCharArray();
            for (int i = 0, j = c.length - 1; i < j; i++, j--) { char t = c[i]; c[i] = c[j]; c[j] = t; }
            return new String(c);
        }
        public boolean isPalindrome(String s) { return s.equals(reverse(s)); }
    }

    static final class BuilderUtils implements TextUtils {
        public String reverse(String s) { return new StringBuilder(s).reverse().toString(); }
        public boolean isPalindrome(String s) { return s.contentEquals(new StringBuilder(s).reverse()); }
    }

    static void contractTest(String name, Supplier<TextUtils> factory) {
        TextUtils u = factory.get();
        boolean ok = u.reverse("abc").equals("cba") && u.reverse("").equals("")
            && u.isPalindrome("level") && !u.isPalindrome("qa");
        System.out.println(name + ": " + (ok ? "contract respected" : "CONTRACT BROKEN"));
    }

    public static void main(String[] args) {
        contractTest("LoopUtils", LoopUtils::new);       // → LoopUtils: contract respected
        contractTest("BuilderUtils", BuilderUtils::new); // → BuilderUtils: contract respected
    }
}
```

```kotlin
interface TextUtils {
    fun reverse(s: String): String
    fun isPalindrome(s: String): Boolean
}

class StdlibUtils : TextUtils {
    override fun reverse(s: String) = s.reversed()
    override fun isPalindrome(s: String) = s == s.reversed()
}

class BrokenUtils : TextUtils {
    override fun reverse(s: String) = s.reversed().trim()
    override fun isPalindrome(s: String) = s.lowercase() == s.lowercase().reversed()
}

fun contractTest(name: String, u: TextUtils) {
    val failures = listOfNotNull(
        "reverse(\" ab\")".takeIf { u.reverse(" ab") != "ba " },
        "isPalindrome(\"Level\")".takeIf { u.isPalindrome("Level") },
    )
    println("$name: " + if (failures.isEmpty()) "contract respected" else "CONTRACT BROKEN $failures")
}

fun main() {
    contractTest("StdlibUtils", StdlibUtils()) // → StdlibUtils: contract respected
    contractTest("BrokenUtils", BrokenUtils()) // → BrokenUtils: CONTRACT BROKEN [reverse(" ab"), isPalindrome("Level")]
}
```

The second Kotlin implementation "looks" correct and would pass hand-written tests for the usual cases. The contract test catches it because it checks the rules at the edges: spaces are preserved, and case matters. When your framework has two implementations of the same interface (a real HTTP client and a fake one, a local driver and one on Selenium Grid), a shared contract test guarantees that the fake behaves like the original.

![Fig. 14 — The interface (declarations) and its implementations](/images/sessions/java-kotlin-for-testing/jk_s4_en/fig14_api_contract.png)

*Fig. 14 — The interface (declarations) and its implementations:*
- **Top:** the API declarations: method names, parameters and types; this is the part Android copied and the case disputed.
- **Middle:** two independent implementations that respect the same contract (`LoopUtils`, `BuilderUtils`).
- **Bottom:** a single set of contract tests runs against each implementation and says whether it keeps the interface's promise.

### B.2 The "Gimli Glider": a Boeing 767 that ran out of fuel (23 July 1983)

On 23 July 1983, Air Canada Flight 143, an almost new Boeing 767-200, was flying from Montreal to Edmonton, with a stop in Ottawa. Air Canada was switching to the metric system at the time, and the 767 was the first aircraft type in the company's fleet to measure fuel in **kilograms** rather than pounds. The electronic fuel quantity indication system was not working, so the crew and the ground staff calculated by hand how much fuel had to be added. They measured the level in the tanks with a dipstick, converted litres to mass and compared the result with the required 22,300 kg.

The mistake was in the conversion factor. According to accounts of the incident, the factor used was **1.77**, the density of the fuel in **pounds per litre**, instead of about **0.8 kilograms per litre**. All the calculations came out numerically "correct", but in the wrong unit. The aircraft took off with about 22,300 **pounds** of fuel, less than half of what it needed. At 41,000 feet, over the province of Ontario, both engines stopped, one after the other.

Captain Robert Pearson, an experienced glider pilot, and First Officer Maurice Quintal glided the aircraft, weighing tens of tonnes, to Gimli, in Manitoba. It was a former military air base, where Quintal had once been stationed, and part of the runway had become a motor-racing track. A local event was taking place there that day. The aircraft landed with its nose gear unlocked, stopped on the runway, and all 69 people on board (61 passengers and 8 crew) survived, with minor injuries during the evacuation. The aircraft was repaired and flew for almost 25 more years, nicknamed the "Gimli Glider".

![Photo 4 — Air Canada Boeing 767-233 C-GAUN, the "Gimli Glider"](/images/sessions/java-kotlin-for-testing/photos/jk_s4_gimli_glider.jpg)

*Photo 4 — Air Canada Boeing 767-233 C-GAUN, the "Gimli Glider", photographed in Toronto on 14 July 1984, a year after the incident. Source: Andrew Thomas, Wikimedia Commons, licence CC BY-SA 2.0*

The problem was not the arithmetic. It was that the numbers **did not carry their unit of measurement**. This is exactly what the value objects in Chapter 7.3 solve. The code below redoes the calculation in both versions: once with "bare" `double`s, and a second time with types that make the confusion impossible.

```java
class Main {
    // the "bare numbers" version: the density is just a double
    static double litresToAdd(double requiredKg, double onBoardLitres, double density) {
        double onBoardKg = onBoardLitres * density;
        return (requiredKg - onBoardKg) / density;
    }

    // the typed version: the density carries its unit
    record KgPerLitre(double value) {}
    record PoundsPerLitre(double value) {
        KgPerLitre toKgPerLitre() { return new KgPerLitre(value * 0.45359237); }
    }
    static double litresToAddTyped(double requiredKg, double onBoardLitres, KgPerLitre density) {
        return (requiredKg - onBoardLitres * density.value()) / density.value();
    }

    public static void main(String[] args) {
        double required = 22300, dripstick = 7682;
        System.out.printf("raw, factor 1.77:   add %.0f L%n", litresToAdd(required, dripstick, 1.77));  // → raw, factor 1.77:   add 4917 L
        System.out.printf("raw, factor 0.803:  add %.0f L%n", litresToAdd(required, dripstick, 0.803)); // → raw, factor 0.803:  add 20089 L
        KgPerLitre density = new PoundsPerLitre(1.77).toKgPerLitre();
        System.out.printf("typed, from 1.77 lb/L = %.3f kg/L: add %.0f L%n", density.value(), litresToAddTyped(required, dripstick, density)); // → typed, from 1.77 lb/L = 0.803 kg/L: add 20094 L
        // litresToAddTyped(required, dripstick, new PoundsPerLitre(1.77));  <- does not compile
    }
}
```

```kotlin
@JvmInline value class KgPerLitre(val value: Double)
@JvmInline value class PoundsPerLitre(val value: Double) {
    fun toKgPerLitre() = KgPerLitre(value * 0.45359237)
}

fun litresToAdd(requiredKg: Double, onBoardLitres: Double, density: KgPerLitre): Double =
    (requiredKg - onBoardLitres * density.value) / density.value

fun main() {
    val density = PoundsPerLitre(1.77).toKgPerLitre()
    println("1.77 lb/L = %.3f kg/L".format(density.value))                         // → 1.77 lb/L = 0.803 kg/L
    println("add %.0f L".format(litresToAdd(22300.0, 7682.0, density)))           // → add 20094 L
    // litresToAdd(22300.0, 7682.0, PoundsPerLitre(1.77))  <- does not compile: wrong type
}
```

With the wrong factor, the calculation asks for about 4,900 extra litres; with the right factor, about 20,000. That is a fourfold difference. In the typed version, the conversion from pounds per litre to kilograms per litre is a named method, and the calculation function **refuses to compile** if it receives a `PoundsPerLitre` directly. The official investigation of the incident pointed to several causes: unclear procedures, an incomplete switch to the metric system, training and the faulty equipment. But the lesson for test code stands: a unit of measurement that exists only in the programmer's head is checked by nobody.

#### 🕵️ The Tester's Eye: test conversions with values that "jump out"

A conversion test with the value `0` passes for any factor. One with `1` only shows the factor itself. The useful values are those where a unit mix-up produces an **obviously wrong** result: 1,000 kg must be about 2,205 lb, not 453 and not 1,770. Add a "round trip" test as well (kg → lb → kg returns the original value, within a small tolerance), which we will write in Session 5 with the assertions for `double` values.

### B.3 Parity Wallet: the library that anyone could "initialise" (6 November 2017)

Parity was one of the most widely used clients for the Ethereum network. Parity's "multi-signature" wallets, which required the approval of several owners for a transaction, did not contain all their own code. Each wallet delegated its logic to a single shared contract, a **library**, published on the network in July 2017 after a fix for another vulnerability.

The library had an initialisation function, `initWallet`, which set the owners. For a normal wallet, it was called on creation. The library itself, however, **had never been initialised**. On 6 November 2017, a user with the pseudonym "devops199" called `initWallet` directly on the library and thereby became its owner. Then they called the `kill` function, which destroyed the contract. The user later said it had been an accident. Without the library, all the wallets that depended on it (around 587) could no longer execute any operation: about **513,000 ether** were permanently frozen, more than 150 million dollars at the exchange rate of the time.

The translation into the language of this session is direct. An object shared by many other objects existed in an **uninitialised state**, and initialisation was a public method that anyone could call, once, *first come, first served*. This is exactly the scenario against which we built objects that are valid from birth in Chapter 2.3. Below, the same mistake and the correct version, simulated in Java and Kotlin:

```java
import java.util.*;

class Main {
    // ❌ fragile design: the owner is set through a public method, after creation
    static final class FragileLibrary {
        private String owner;
        private boolean alive = true;
        void initWallet(String caller) { if (owner == null) owner = caller; }
        void kill(String caller) { if (caller.equals(owner)) alive = false; }
        String withdraw(String wallet) { return alive ? wallet + ": OK" : wallet + ": library destroyed, funds frozen"; }
    }

    // ✅ the owner is fixed in the constructor and can no longer change
    static final class SafeLibrary {
        private final String owner;
        private boolean alive = true;
        SafeLibrary(String owner) { this.owner = Objects.requireNonNull(owner); }
        void kill(String caller) { if (caller.equals(owner)) alive = false; }
        String withdraw(String wallet) { return alive ? wallet + ": OK" : wallet + ": frozen"; }
    }

    public static void main(String[] args) {
        FragileLibrary shared = new FragileLibrary();          // nobody called initWallet on the library
        shared.initWallet("random-user");                     // first come, first owner
        shared.kill("random-user");
        for (String w : List.of("wallet-1", "wallet-2")) System.out.println(shared.withdraw(w));
        // → wallet-1: library destroyed, funds frozen
        // → wallet-2: library destroyed, funds frozen

        SafeLibrary safe = new SafeLibrary("parity-team");
        safe.kill("random-user");                             // no effect: not the owner
        System.out.println(safe.withdraw("wallet-1"));        // → wallet-1: OK
    }
}
```

```kotlin
class SafeLibrary(private val owner: String) {
    var alive = true
        private set

    fun kill(caller: String) {
        if (caller == owner) alive = false
    }

    fun withdraw(wallet: String) = if (alive) "$wallet: OK" else "$wallet: frozen"
}

class FragileLibrary {
    private var owner: String? = null
    fun initWallet(caller: String) { if (owner == null) owner = caller }
    fun isInitialized() = owner != null
}

fun main() {
    val safe = SafeLibrary("parity-team")
    safe.kill("random-user")
    println(safe.withdraw("wallet-1"))                      // → wallet-1: OK
    println("alive=${safe.alive}")                          // → alive=true

    val fragile = FragileLibrary()
    println("fragile initialized at creation? ${fragile.isInitialized()}") // → fragile initialized at creation? false
}
```

In the safe version, the owner is a mandatory constructor parameter, a `final`/`val` that can no longer change. There is no moment when the object is "half built". In Kotlin, `private set` keeps the `alive` property readable, but nobody outside can change it.

#### 🧪 Reflection Exercise

The three stories share one thread: a **promise** that nobody checked. The Java API promised a certain shape, and the legal question was who may make that promise. The numbers in the fuel calculation "promised" kilograms. The Parity library "promised" that it had been initialised. Look in your test framework for a place where such a promise exists only in the documentation or in someone's head: a field that is "surely not null", a value that is "surely in seconds", a configuration that has "surely been loaded". How would you turn it into a rule checked by the compiler or by the constructor?

---

## **Appendix: Challenge solutions**

Each solution below was run on the JVM: Java 21 and Kotlin 2.0.21. The output shown is the real one. Try on your own first, then compare.

### A.1 Challenge 1: A User's JSON Payload

```java
// Challenge 1 – solution (Java)
class Main {
    public static String buildUserPayload(String email, String role, boolean active) {
        return "{\"email\":\"" + email + "\",\"role\":\"" + role + "\",\"active\":" + active + "}";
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
        check("Active user", buildUserPayload("ana.pop@qualiadept.eu", "admin", true), "{\"email\":\"ana.pop@qualiadept.eu\",\"role\":\"admin\",\"active\":true}");
        // → PASS Active user
        check("Inactive user: false without quotes", buildUserPayload("qa.bot@qualiadept.eu", "viewer", false), "{\"email\":\"qa.bot@qualiadept.eu\",\"role\":\"viewer\",\"active\":false}");
        // → PASS Inactive user: false without quotes
        check("Diacritics are kept", buildUserPayload("stefan@qualiadept.eu", "recenzent-șef", true), "{\"email\":\"stefan@qualiadept.eu\",\"role\":\"recenzent-șef\",\"active\":true}");
        // → PASS Diacritics are kept
        check("Empty fields, correct structure", buildUserPayload("", "", false), "{\"email\":\"\",\"role\":\"\",\"active\":false}");
        // → PASS Empty fields, correct structure
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 4/4 tests passed
    }
}
```

```kotlin
// Challenge 1 – solution (Kotlin)
fun buildUserPayload(email: String, role: String, active: Boolean): String {
    return "{\"email\":\"$email\",\"role\":\"$role\",\"active\":$active}"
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
    check("Active user", buildUserPayload("ana.pop@qualiadept.eu", "admin", true), "{\"email\":\"ana.pop@qualiadept.eu\",\"role\":\"admin\",\"active\":true}")
    // → PASS Active user
    check("Inactive user: false without quotes", buildUserPayload("qa.bot@qualiadept.eu", "viewer", false), "{\"email\":\"qa.bot@qualiadept.eu\",\"role\":\"viewer\",\"active\":false}")
    // → PASS Inactive user: false without quotes
    check("Diacritics are kept", buildUserPayload("stefan@qualiadept.eu", "recenzent-șef", true), "{\"email\":\"stefan@qualiadept.eu\",\"role\":\"recenzent-șef\",\"active\":true}")
    // → PASS Diacritics are kept
    check("Empty fields, correct structure", buildUserPayload("", "", false), "{\"email\":\"\",\"role\":\"\",\"active\":false}")
    // → PASS Empty fields, correct structure
    println("Result: $passed/$total tests passed")
    // → Result: 4/4 tests passed
}
```

### A.2 Challenge 2: The Rules of a Valid User

```java
// Challenge 2 – solution (Java)
import java.util.List;

class Main {
    public static boolean isValidUser(String email, String role) {
        boolean emailOk = email != null
            && email.contains("@")
            && !email.startsWith("@")
            && !email.endsWith("@");
        // List.of(...).contains(null) -> NullPointerException in Java
        boolean roleOk = role != null && List.of("admin", "editor", "viewer").contains(role);
        return emailOk && roleOk;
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
        check("Valid admin", isValidUser("ana@qualiadept.eu", "admin"), true);
        // → PASS Valid admin
        check("Valid viewer", isValidUser("qa.bot@qualiadept.eu", "viewer"), true);
        // → PASS Valid viewer
        check("Unknown role", isValidUser("ana@qualiadept.eu", "root"), false);
        // → PASS Unknown role
        check("An uppercase role is not accepted", isValidUser("ana@qualiadept.eu", "Admin"), false);
        // → PASS An uppercase role is not accepted
        check("Email without @", isValidUser("ana.qualiadept.eu", "editor"), false);
        // → PASS Email without @
        check("Email starting with @", isValidUser("@qualiadept.eu", "editor"), false);
        // → PASS Email starting with @
        check("Null email, no NullPointerException", isValidUser(null, "admin"), false);
        // → PASS Null email, no NullPointerException
        check("Null role", isValidUser("ana@qualiadept.eu", null), false);
        // → PASS Null role
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 8/8 tests passed
    }
}
```

```kotlin
// Challenge 2 – solution (Kotlin)
fun isValidUser(email: String?, role: String?): Boolean {
    val emailOk = email != null && email.contains("@") && !email.startsWith("@") && !email.endsWith("@")
    val roleOk = listOf("admin", "editor", "viewer").contains(role)
    return emailOk && roleOk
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
    check("Valid admin", isValidUser("ana@qualiadept.eu", "admin"), true)
    // → PASS Valid admin
    check("Valid viewer", isValidUser("qa.bot@qualiadept.eu", "viewer"), true)
    // → PASS Valid viewer
    check("Unknown role", isValidUser("ana@qualiadept.eu", "root"), false)
    // → PASS Unknown role
    check("An uppercase role is not accepted", isValidUser("ana@qualiadept.eu", "Admin"), false)
    // → PASS An uppercase role is not accepted
    check("Email without @", isValidUser("ana.qualiadept.eu", "editor"), false)
    // → PASS Email without @
    check("Email starting with @", isValidUser("@qualiadept.eu", "editor"), false)
    // → PASS Email starting with @
    check("Null email, no NullPointerException", isValidUser(null, "admin"), false)
    // → PASS Null email, no NullPointerException
    check("Null role", isValidUser("ana@qualiadept.eu", null), false)
    // → PASS Null role
    println("Result: $passed/$total tests passed")
    // → Result: 8/8 tests passed
}
```

### A.3 Challenge 3: The Account Balance Without Rounding Errors

```java
// Challenge 3 – solution (Java)
class Main {
    public static String formatBalance(int amountCents, String currency) {
        int cents = amountCents % 100;
        int units = (amountCents - cents) / 100;
        String centsText = cents < 10 ? "0" + cents : "" + cents;
        return units + "." + centsText + " " + currency;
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
        check("12345 cents = 123.45 RON", formatBalance(12345, "RON"), "123.45 RON");
        // → PASS 12345 cents = 123.45 RON
        check("Single-digit cents: 0.05", formatBalance(5, "RON"), "0.05 RON");
        // → PASS Single-digit cents: 0.05
        check("Round amount: 10.00, not 10.0", formatBalance(1000, "EUR"), "10.00 EUR");
        // → PASS Round amount: 10.00, not 10.0
        check("Zero", formatBalance(0, "RON"), "0.00 RON");
        // → PASS Zero
        check("Cents ending in zero: 7.10", formatBalance(710, "USD"), "7.10 USD");
        // → PASS Cents ending in zero: 7.10
        check("Large amount", formatBalance(123456789, "RON"), "1234567.89 RON");
        // → PASS Large amount
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 6/6 tests passed
    }
}
```

```kotlin
// Challenge 3 – solution (Kotlin)
fun formatBalance(amountCents: Int, currency: String): String {
    val cents = amountCents % 100
    val units = (amountCents - cents) / 100
    var centsText = "" + cents
    if (cents < 10) {
        centsText = "0" + cents
    }
    return "${units}.${centsText} $currency"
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
    check("12345 cents = 123.45 RON", formatBalance(12345, "RON"), "123.45 RON")
    // → PASS 12345 cents = 123.45 RON
    check("Single-digit cents: 0.05", formatBalance(5, "RON"), "0.05 RON")
    // → PASS Single-digit cents: 0.05
    check("Round amount: 10.00, not 10.0", formatBalance(1000, "EUR"), "10.00 EUR")
    // → PASS Round amount: 10.00, not 10.0
    check("Zero", formatBalance(0, "RON"), "0.00 RON")
    // → PASS Zero
    check("Cents ending in zero: 7.10", formatBalance(710, "USD"), "7.10 USD")
    // → PASS Cents ending in zero: 7.10
    check("Large amount", formatBalance(123456789, "RON"), "1234567.89 RON")
    // → PASS Large amount
    println("Result: $passed/$total tests passed")
    // → Result: 6/6 tests passed
}
```

### A.4 Challenge 4: Launch Arguments for Every Browser

```java
// Challenge 4 – solution (Java)
import java.util.List;

class Main {
    public static List<String> headlessArgs(String browser) {
        if (browser == null) {
            return List.of();
        }
        if (browser.equals("chrome") || browser.equals("edge")) {
            return List.of("--headless=new", "--window-size=1920,1080");
        }
        if (browser.equals("firefox")) {
            return List.of("-headless");
        }
        return List.of();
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
        check("Chrome: the new headless mode + window size", headlessArgs("chrome"), List.of("--headless=new", "--window-size=1920,1080"));
        // → PASS Chrome: the new headless mode + window size
        check("Edge uses the same engine as Chrome", headlessArgs("edge"), List.of("--headless=new", "--window-size=1920,1080"));
        // → PASS Edge uses the same engine as Chrome
        check("Firefox has its own flag", headlessArgs("firefox"), List.of("-headless"));
        // → PASS Firefox has its own flag
        check("Safari has no arguments here", headlessArgs("safari"), List.of());
        // → PASS Safari has no arguments here
        check("null -> empty list, no NullPointerException", headlessArgs(null), List.of());
        // → PASS null -> empty list, no NullPointerException
        System.out.println("Result: " + passed + "/" + total + " tests passed");
        // → Result: 5/5 tests passed
    }
}
```

```kotlin
// Challenge 4 – solution (Kotlin)
fun headlessArgs(browser: String?): List<String> {
    if (browser == "chrome" || browser == "edge") {
        return listOf("--headless=new", "--window-size=1920,1080")
    }
    if (browser == "firefox") {
        return listOf("-headless")
    }
    return listOf()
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
    check("Chrome: the new headless mode + window size", headlessArgs("chrome"), listOf("--headless=new", "--window-size=1920,1080"))
    // → PASS Chrome: the new headless mode + window size
    check("Edge uses the same engine as Chrome", headlessArgs("edge"), listOf("--headless=new", "--window-size=1920,1080"))
    // → PASS Edge uses the same engine as Chrome
    check("Firefox has its own flag", headlessArgs("firefox"), listOf("-headless"))
    // → PASS Firefox has its own flag
    check("Safari has no arguments here", headlessArgs("safari"), emptyList<Any?>())
    // → PASS Safari has no arguments here
    check("null -> empty list, no NullPointerException", headlessArgs(null), emptyList<Any?>())
    // → PASS null -> empty list, no NullPointerException
    println("Result: $passed/$total tests passed")
    // → Result: 5/5 tests passed
}
```

Congratulations! You have finished the fourth session. You now know how to turn the concepts of the application under test into models with clear rules: classes that are valid from birth, records and data classes that compare correctly in assertions, interfaces that allow fakes, `sealed` hierarchies that leave no case unhandled and value objects that carry their unit of measurement. You also know the traps: mutable keys, singletons with state, `equals` without `hashCode` and passwords printed by `toString`.

**In Session 5** we move on to **unit testing and assertions with JUnit 5 and Kotest**: we will write real tests, with a lifecycle, fluent assertions and parameterized tests, on top of exactly the models built today.
