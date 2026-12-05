---
title: "Sesiunea 4: OOP & Data Classes — Clase, Interfețe, Records și Data Classes pentru Framework-uri de Test"
description: "OOP, clase, încapsulare, Java Records vs. Kotlin Data Classes, interfețe, clase sigilate și polimorfism pentru framework-uri de testare, cu 4 provocări interactive."
---

<script setup>
// jvm-s4-c1
const jvm_s4_c1_title = "Provocarea 1: Payload-ul JSON al unui Utilizator"
const jvm_s4_c1_description = "Implementează buildUserPayload(email, role, active) care returnează EXACT textul JSON compact {\"email\":\"<email>\",\"role\":\"<role>\",\"active\":<true|false>}, fără spații. Valoarea active este un boolean, deci NU se scrie între ghilimele."
const jvm_s4_c1_hint = "Ghilimelele din interiorul unui String se scriu escapate: \\\". În Java concatenezi bucăți: \"{\\\"email\\\":\\\"\" + email + \"\\\",...\". În Kotlin poți folosi un template: \"{\\\"email\\\":\\\"$email\\\",...}\"."
const jvm_s4_c1_initialJava = `public class UserPayload {
    // {"email":"...","role":"...","active":true}  (compact, fara spatii)
    public static String buildUserPayload(String email, String role, boolean active) {
        // TODO: construieste JSON-ul; active NU are ghilimele
        return "{}";
    }

    public static void main(String[] args) {
        System.out.println(buildUserPayload("ana.pop@qualiadept.eu", "admin", true));
    }
}`
const jvm_s4_c1_initialKotlin = `// {"email":"...","role":"...","active":true}  (compact, fara spatii)
fun buildUserPayload(email: String, role: String, active: Boolean): String {
    // TODO: construieste JSON-ul cu un String template; active NU are ghilimele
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
    "name": "Utilizator activ",
    "call": "buildUserPayload(\"ana.pop@qualiadept.eu\", \"admin\", true)",
    "expected": "{\"email\":\"ana.pop@qualiadept.eu\",\"role\":\"admin\",\"active\":true}"
  },
  {
    "name": "Utilizator inactiv: false fără ghilimele",
    "call": "buildUserPayload(\"qa.bot@qualiadept.eu\", \"viewer\", false)",
    "expected": "{\"email\":\"qa.bot@qualiadept.eu\",\"role\":\"viewer\",\"active\":false}"
  },
  {
    "name": "Diacriticele se păstrează",
    "call": "buildUserPayload(\"stefan@qualiadept.eu\", \"recenzent-șef\", true)",
    "expected": "{\"email\":\"stefan@qualiadept.eu\",\"role\":\"recenzent-șef\",\"active\":true}"
  },
  {
    "name": "Câmpuri goale, structură corectă",
    "call": "buildUserPayload(\"\", \"\", false)",
    "expected": "{\"email\":\"\",\"role\":\"\",\"active\":false}"
  }
]

// jvm-s4-c2
const jvm_s4_c2_title = "Provocarea 2: Regulile unui Utilizator Valid"
const jvm_s4_c2_description = "Implementează isValidUser(email, role) care returnează true doar dacă: email nu este null, conține \"@\", nu începe și nu se termină cu \"@\"; iar role este unul dintre \"admin\", \"editor\" sau \"viewer\" (exact așa, cu litere mici)."
const jvm_s4_c2_hint = "Combină condițiile cu &&, începând cu email != null (scurtcircuitarea te protejează de NullPointerException). Pentru rol folosește List.of(\"admin\", \"editor\", \"viewer\").contains(role) în Java și listOf(...).contains(role) în Kotlin. Capcană: în Java, List.of(...).contains(null) aruncă NullPointerException, deci verifică întâi role != null."
const jvm_s4_c2_initialJava = `import java.util.List;

public class UserRules {
    // email: nu null, contine "@", nu incepe/nu se termina cu "@"
    // role: "admin", "editor" sau "viewer"
    public static boolean isValidUser(String email, String role) {
        // TODO: combina toate regulile cu &&
        return email.contains("@");
    }

    public static void main(String[] args) {
        System.out.println(isValidUser("ana@qualiadept.eu", "admin"));
        System.out.println(isValidUser("ana@qualiadept.eu", "root"));
    }
}`
const jvm_s4_c2_initialKotlin = `// email: nu null, contine "@", nu incepe/nu se termina cu "@"
// role: "admin", "editor" sau "viewer"
fun isValidUser(email: String?, role: String?): Boolean {
    // TODO: combina toate regulile cu &&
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
    "name": "Admin valid",
    "call": "isValidUser(\"ana@qualiadept.eu\", \"admin\")",
    "expected": true
  },
  {
    "name": "Viewer valid",
    "call": "isValidUser(\"qa.bot@qualiadept.eu\", \"viewer\")",
    "expected": true
  },
  {
    "name": "Rol necunoscut",
    "call": "isValidUser(\"ana@qualiadept.eu\", \"root\")",
    "expected": false
  },
  {
    "name": "Rolul cu majuscule nu este acceptat",
    "call": "isValidUser(\"ana@qualiadept.eu\", \"Admin\")",
    "expected": false
  },
  {
    "name": "Email fără @",
    "call": "isValidUser(\"ana.qualiadept.eu\", \"editor\")",
    "expected": false
  },
  {
    "name": "Email care începe cu @",
    "call": "isValidUser(\"@qualiadept.eu\", \"editor\")",
    "expected": false
  },
  {
    "name": "Email null, fără NullPointerException",
    "call": "isValidUser(null, \"admin\")",
    "expected": false
  },
  {
    "name": "Rol null",
    "call": "isValidUser(\"ana@qualiadept.eu\", null)",
    "expected": false
  }
]

// jvm-s4-c3
const jvm_s4_c3_title = "Provocarea 3: Soldul Contului, Fără Erori de Rotunjire"
const jvm_s4_c3_description = "Implementează formatBalance(amountCents, currency) care primește suma în bani (cenți, întreg nenegativ) și returnează textul \"<lei>.<bani> <monedă>\", cu bani pe exact 2 cifre. Exemple: 12345 -> \"123.45 RON\", 5 -> \"0.05 RON\", 1000 -> \"10.00 EUR\"."
const jvm_s4_c3_hint = "bani = amountCents % 100; lei = (amountCents - bani) / 100 – așa împărțirea este exactă. Dacă bani < 10, adaugă un \"0\" în față. În Kotlin, în template folosește acolade: \"${lei}.${bani} $currency\"."
const jvm_s4_c3_initialJava = `public class Money {
    // 12345 -> "123.45 RON", 5 -> "0.05 RON" (banii mereu pe 2 cifre)
    public static String formatBalance(int amountCents, String currency) {
        // TODO: separa leii de bani cu % si completeaza banii cu "0" in fata
        return (amountCents / 100.0) + " " + currency;
    }

    public static void main(String[] args) {
        System.out.println(formatBalance(12345, "RON"));
        System.out.println(formatBalance(1000, "EUR"));
    }
}`
const jvm_s4_c3_initialKotlin = `// 12345 -> "123.45 RON", 5 -> "0.05 RON" (banii mereu pe 2 cifre)
fun formatBalance(amountCents: Int, currency: String): String {
    // TODO: separa leii de bani cu % si completeaza banii cu "0" in fata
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
    "name": "12345 cenți = 123.45 RON",
    "call": "formatBalance(12345, \"RON\")",
    "expected": "123.45 RON"
  },
  {
    "name": "Bani pe o singură cifră: 0.05",
    "call": "formatBalance(5, \"RON\")",
    "expected": "0.05 RON"
  },
  {
    "name": "Sumă rotundă: 10.00, nu 10.0",
    "call": "formatBalance(1000, \"EUR\")",
    "expected": "10.00 EUR"
  },
  {
    "name": "Zero",
    "call": "formatBalance(0, \"RON\")",
    "expected": "0.00 RON"
  },
  {
    "name": "Bani cu zero la final: 7.10",
    "call": "formatBalance(710, \"USD\")",
    "expected": "7.10 USD"
  },
  {
    "name": "Sumă mare",
    "call": "formatBalance(123456789, \"RON\")",
    "expected": "1234567.89 RON"
  }
]

// jvm-s4-c4
const jvm_s4_c4_title = "Provocarea 4: Argumentele de Pornire pentru Fiecare Browser"
const jvm_s4_c4_description = "Implementează headlessArgs(browser) care returnează lista de argumente pentru modul headless: \"chrome\" și \"edge\" -> [\"--headless=new\", \"--window-size=1920,1080\"]; \"firefox\" -> [\"-headless\"]. Pentru orice alt browser (inclusiv null) returnează o listă goală."
const jvm_s4_c4_hint = "Verifică întâi null, apoi compară numele browserului cu equals / ==. Returnează listele direct cu List.of(...) în Java și listOf(...) în Kotlin; lista goală este List.of() / listOf()."
const jvm_s4_c4_initialJava = `import java.util.List;

public class DriverOptions {
    // chrome / edge -> ["--headless=new", "--window-size=1920,1080"], firefox -> ["-headless"], altfel []
    public static List<String> headlessArgs(String browser) {
        // TODO: verifica null, apoi alege argumentele pentru fiecare browser
        return List.of("--headless=new");
    }

    public static void main(String[] args) {
        System.out.println("chrome:  " + headlessArgs("chrome"));
        System.out.println("firefox: " + headlessArgs("firefox"));
    }
}`
const jvm_s4_c4_initialKotlin = `// chrome / edge -> ["--headless=new", "--window-size=1920,1080"], firefox -> ["-headless"], altfel []
fun headlessArgs(browser: String?): List<String> {
    // TODO: verifica null, apoi alege argumentele pentru fiecare browser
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
    "name": "Chrome: noul mod headless + dimensiunea ferestrei",
    "call": "headlessArgs(\"chrome\")",
    "expected": [
      "--headless=new",
      "--window-size=1920,1080"
    ]
  },
  {
    "name": "Edge folosește același motor ca Chrome",
    "call": "headlessArgs(\"edge\")",
    "expected": [
      "--headless=new",
      "--window-size=1920,1080"
    ]
  },
  {
    "name": "Firefox are propriul flag",
    "call": "headlessArgs(\"firefox\")",
    "expected": [
      "-headless"
    ]
  },
  {
    "name": "Safari nu are argumente aici",
    "call": "headlessArgs(\"safari\")",
    "expected": []
  },
  {
    "name": "null -> listă goală, fără NullPointerException",
    "call": "headlessArgs(null)",
    "expected": []
  }
]

// jvm-s4-ch1
const jvm_s4_ch1_title = "Mini-Lab Cap. 1: Generator ID Caz de Test (formatTestCaseId)"
const jvm_s4_ch1_description = "Formatează ID-ul \"<MODULE>-<num>\" cu zero-padding la 3 cifre pentru num < 100 (ex: (\"auth\", 7) -> \"AUTH-007\", (\"cart\", 42) -> \"CART-042\")."
const jvm_s4_ch1_hint = "Trece module la majuscule; adaugă \"00\" dacă number < 10, \"0\" dacă number < 100."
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
    "name": "1 cifră -> 007",
    "call": "formatTestCaseId(\"auth\", 7)",
    "expected": "AUTH-007"
  },
  {
    "name": "2 cifre -> 042",
    "call": "formatTestCaseId(\"cart\", 42)",
    "expected": "CART-042"
  },
  {
    "name": "3 cifre -> 125",
    "call": "formatTestCaseId(\"api\", 125)",
    "expected": "API-125"
  }
]

// jvm-s4-ch2
const jvm_s4_ch2_title = "Mini-Lab Cap. 2: Încapsulare & Mascare Parolă (maskPassword)"
const jvm_s4_ch2_description = "Returnează \"***\" dacă parola nu este null și nu este goală (după trim), altfel \"EMPTY\". Nu expune niciodată parola în loguri!"
const jvm_s4_ch2_hint = "Verifică raw == null || raw.trim().equals(\"\")."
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
    "name": "Parolă reală mascată",
    "call": "maskPassword(\"Secret123\")",
    "expected": "***"
  },
  {
    "name": "Null -> EMPTY",
    "call": "maskPassword(null)",
    "expected": "EMPTY"
  },
  {
    "name": "Doar spații -> EMPTY",
    "call": "maskPassword(\"   \")",
    "expected": "EMPTY"
  }
]

// jvm-s4-ch3
const jvm_s4_ch3_title = "Mini-Lab Cap. 3: Egalitate Semantică Email (sameEmailIgnoreCase)"
const jvm_s4_ch3_description = "Returnează true dacă două adrese de email sunt identice ignorând majusculele și spațiile de la capete (null-safe)."
const jvm_s4_ch3_hint = "Dacă oricare este null, returnează false; altfel compară .trim().toLowerCase() / .trim().lowercase()."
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
    "name": "Aceeași adresă cu majuscule",
    "call": "sameEmailIgnoreCase(\"QA@Test.RO \", \"qa@test.ro\")",
    "expected": true
  },
  {
    "name": "Un parametru null -> false",
    "call": "sameEmailIgnoreCase(null, \"a@b.ro\")",
    "expected": false
  },
  {
    "name": "Adrese diferite -> false",
    "call": "sameEmailIgnoreCase(\"a@b.ro\", \"c@b.ro\")",
    "expected": false
  }
]

// jvm-s4-ch4
const jvm_s4_ch4_title = "Mini-Lab Cap. 4: Formatare Record / Data Class (formatUserRecord)"
const jvm_s4_ch4_description = "Returnează reprezentarea standard \"User[name=<name>, role=<role>]\" pentru un utilizator de test."
const jvm_s4_ch4_hint = "Construiește exact string-ul \"User[name=\" + name + \", role=\" + role + \"]\"."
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
    "name": "User ADMIN",
    "call": "formatUserRecord(\"Ana\", \"ADMIN\")",
    "expected": "User[name=Ana, role=ADMIN]"
  },
  {
    "name": "User QA",
    "call": "formatUserRecord(\"Dan\", \"QA\")",
    "expected": "User[name=Dan, role=QA]"
  }
]

// jvm-s4-ch5
const jvm_s4_ch5_title = "Mini-Lab Cap. 5: Contract Multi-Browser (resolveDriverName)"
const jvm_s4_ch5_description = "Mapează browser-ul: \"chrome\" -> \"ChromeDriver\", \"firefox\" -> \"GeckoDriver\", \"webkit\" -> \"WebKitDriver\", altfel \"UnknownDriver\"."
const jvm_s4_ch5_hint = "Normalizează la lowercase și verifică fiecare ramură cu if / else if."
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
    "name": "Alt browser",
    "call": "resolveDriverName(\"opera\")",
    "expected": "UnknownDriver"
  }
]

// jvm-s4-ch6
const jvm_s4_ch6_title = "Mini-Lab Cap. 6: Cod de Ieșire CI după Verdict (statusExitCode)"
const jvm_s4_ch6_description = "Mapează verdictul: \"PASSED\" sau \"FLAKY\" -> 0, \"FAILED\" -> 1, \"BROKEN\" -> 2, altfel 3."
const jvm_s4_ch6_hint = "Folosește if / else if pe verdict."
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
const jvm_s4_ch7_title = "Mini-Lab Cap. 7: Validare Value Object Money (isPositiveMoney)"
const jvm_s4_ch7_description = "Returnează true dacă suma în cenți este strict pozitivă (> 0), false pentru 0 sau valori negative."
const jvm_s4_ch7_hint = "O singură expresie: cents > 0."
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
    "name": "250 cenți -> true",
    "call": "isPositiveMoney(250)",
    "expected": true
  },
  {
    "name": "0 cenți -> false",
    "call": "isPositiveMoney(0)",
    "expected": false
  },
  {
    "name": "-10 cenți -> false",
    "call": "isPositiveMoney(-10)",
    "expected": false
  }
]

// jvm-s4-ch8
const jvm_s4_ch8_title = "Mini-Lab Cap. 8: Regula Imutabilității (mutationAdvice)"
const jvm_s4_ch8_description = "Returnează \"COPY_FIRST\" dacă un model de test este partajat între teste (isShared == true), altfel \"DIRECT_OK\"."
const jvm_s4_ch8_hint = "Folosește if (isShared) return \"COPY_FIRST\"."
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
    "name": "Partajat -> COPY_FIRST",
    "call": "mutationAdvice(true)",
    "expected": "COPY_FIRST"
  },
  {
    "name": "Izolat -> DIRECT_OK",
    "call": "mutationAdvice(false)",
    "expected": "DIRECT_OK"
  }
]
</script>

# **Sesiunea 4: OOP & Data Classes — Clase, Interfețe, Records și Data Classes pentru Framework-uri de Test**

<CourseProgress :total="8" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/java-kotlin-for-testing/session-4.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/java-kotlin-for-testing/session-4-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă codul sursă (ZIP)</a>
</div>


Un framework de testare automată nu e o colecție de scripturi lipite unul de altul. E un **mic sistem software**, cu propriile lui concepte, iar fiecare concept devine un obiect:

- utilizatorul de test (`User`) cu e-mail, rol și stare, trimis ca payload către un API;
- configurația unui browser (`BrowserConfig`) cu nume, mod headless și timeout;
- rezultatul unui test (`TestResult`), care poate fi „trecut”, „picat” sau „sărit”;
- pagina din aplicație (`LoginPage`), care știe să completeze un formular și să apese un buton.

În această sesiune învățăm cum construiesc aceste obiecte **☕ Java 21** (clase, interfețe, `record`, `sealed`, `enum`) și **🟣 Kotlin 2.0** (clase cu constructor primar, `data class`, `object`, `sealed interface`, `value class`). Ne interesează, mai ales, ce înseamnă un model **bun pentru teste**: valid de la naștere, ușor de comparat în aserțiuni, ușor de copiat cu o mică modificare și cu un `toString` care spune exact ce s-a întâmplat atunci când un test pică.

Ca și în sesiunile anterioare, **fiecare exemplu de cod a fost compilat și rulat pe un JVM real**: Java pe JDK 21 (Compiler Explorer) și Kotlin pe compilatorul oficial 2.0.21 (Kotlin Playground). Rezultatele din comentariile `// →` sunt cele afișate efectiv.

> 💡 Știai că? Cele patru provocări ale acestei sesiuni sunt și pe LMS, cu aceleași ID-uri (`jvm-s4-c1` … `jvm-s4-c4`), același cod și aceleași teste. Le poți rezolva în browser, în IntelliJ IDEA sau în proiectul Maven din arhiva sesiunii.

---

## **Capitolul 1: De ce OOP într-un framework de test? 🧱**

**🧠 Perspectivă**

În Sesiunea 1 am lucrat cu tipuri simple (`String`, `int`, `boolean`), iar în Sesiunea 2 le-am grupat în liste, seturi și map-uri. În Python for Test Automation ai scris deja clase pentru Page Objects și ai folosit `@dataclass` pentru datele de test. În IT Masterclass ai văzut că orice program mare se împarte în componente cu responsabilități clare. Programarea orientată pe obiecte (OOP) este felul în care Java și Kotlin fac această împărțire: **datele și regulile care le privesc stau împreună**, într-o clasă.

### 1.1 De la valori „libere” la un model

Să pornim de la o funcție care pregătește un utilizator de test și primește patru valori simple:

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

A doua linie are e-mailul și rolul inversate. Compilatorul nu are de unde să știe: ambele sunt `String`. Testul rulează, trimite un utilizator cu e-mailul `admin` și pică undeva departe, cu un mesaj care nu are nicio legătură cu greșeala reală. Fenomenul are chiar un nume în literatura de specialitate: **„obsesia pentru tipuri primitive”** (*primitive obsession*). Concepte importante ale domeniului sunt reprezentate prin valori brute, fără nume și fără reguli.

Același utilizator, ca model în Kotlin, cu argumente numite și valori implicite:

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

Fiecare valoare are acum un nume, iar `println(ana)` afișează un text care se citește singur. În Capitolul 4 vedem că exact asta face o `data class`: generează automat `toString`, `equals`, `hashCode` și `copy`.

### 1.2 Clasă și obiect: tiparul și piesele

O **clasă** este o descriere: ce date are un utilizator (câmpuri sau proprietăți) și ce poate face (metode). Un **obiect** (o instanță) este un utilizator concret, creat după acea descriere. Dintr-o singură clasă poți crea oricâte obiecte, fiecare cu propriile valori.

![Foto 1 — Un tipar vechi de fursecuri](/images/sessions/java-kotlin-for-testing/photos/jk_s4_cookie_cutters.jpg)

*Foto 1 — Un tipar vechi de fursecuri: o singură formă (clasa), din care pot ieși oricâte fursecuri (obiectele). Sursa: ktk17028, Wikimedia Commons, licență CC BY 2.0*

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

![Fig. 1 — Clasa este tiparul, obiectele sunt piesele](/images/sessions/java-kotlin-for-testing/jk_s4/fig01_class_object.png)

*Fig. 1 — Clasa este tiparul, obiectele sunt piesele:*
- **Stânga:** clasa `TestUser` descrie câmpurile (`email`, `role`) și comportamentul (`describe()`).
- **Dreapta:** trei obiecte create cu `new` (Java) sau prin apelul constructorului (Kotlin), fiecare cu propriile valori.
- **Jos:** fiecare obiect are propria adresă în memorie; `admin` și `viewer` sunt două obiecte diferite, chiar dacă au aceeași clasă.

Observă o diferență de sintaxă care contează mult în practică. În **☕ Java**, câmpurile, constructorul și atribuirile `this.email = email` se scriu separat. În **🟣 Kotlin**, `class TestUser(val email: String, val role: String)` declară **în aceeași linie** constructorul și proprietățile. Kotlin nu folosește cuvântul `new`.

### 1.3 Unde apar obiectele într-un framework de test

Un framework de test bine organizat are, de obicei, patru straturi. Fiecare strat are obiectele lui:

![Fig. 2 — Straturile unui framework de test și obiectele lor](/images/sessions/java-kotlin-for-testing/jk_s4/fig02_framework_layers.png)

*Fig. 2 — Straturile unui framework de test și obiectele lor:*
- **Testele:** clasele JUnit 5 sau specificațiile Kotest; descriu *ce* se verifică, nu *cum*.
- **Page Objects și clienții de API:** `LoginPage`, `UsersApi`; ascund detaliile Selenium, Playwright sau RestAssured.
- **Modelele de date:** `User`, `Order`, `TestResult`; aici lucrează `record` și `data class`.
- **Configurația și infrastructura:** `BrowserConfig`, `Environment`, fabrici de drivere; aici apar interfețele și `object`.

În această sesiune construim piesele de jos în sus: modelele de date (Capitolele 2–4), apoi interfețele și ierarhiile (Capitolele 5–6), apoi obiectele speciale și capcanele (Capitolele 7–8). În Sesiunea 6 vom serializa modelele în JSON cu RestAssured, iar în Sesiunea 7 vom construi Page Objects peste ele.

#### 💡 Analogia QualiAdept: „Formularul tipizat”

Imaginează-ți un ghișeu unde fiecare client își scrie datele pe o foaie albă, în ce ordine vrea. Funcționarul pierde timp să ghicească ce e numele și ce e adresa, și uneori greșește. Un **formular tipizat** are câmpuri cu etichete, iar unele sunt obligatorii. Clasa este acel formular: îți spune ce date trebuie să existe, cum se numesc și ce reguli respectă. Obiectul este formularul completat de un anumit client.

#### 🧪 Exercițiu de reflexie

Gândește-te la un framework de test pe care l-ai folosit (în Python, Java sau orice alt limbaj). Ce concepte din aplicația testată apăreau doar ca `String` sau `int` (un ID de comandă, o sumă, un cod de țară)? Ce greșeli ar fi fost prinse de compilator dacă ar fi fost modele separate?

---


---

### ⚡ Mini-Lab Cap. 1: Generator ID Caz de Test (formatTestCaseId)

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

## **Capitolul 2: Clase, constructori și încapsulare 🔐**

**🧠 Perspectivă**

O clasă bună pentru teste are trei calități: se creează ușor, nu poate fi creată într-o stare invalidă și nu poate fi stricată din afară. În acest capitol vedem cum obținem fiecare calitate în cele două limbaje. Diferențele de sintaxă sunt mari, dar ideile sunt aceleași.

### 2.1 Anatomia unei clase: Java vs. Kotlin

Aceeași clasă de model, scrisă „ca la carte” în ambele limbaje:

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

![Fig. 3 — Anatomia aceleiași clase în Java și în Kotlin](/images/sessions/java-kotlin-for-testing/jk_s4/fig03_class_anatomy.png)

*Fig. 3 — Anatomia aceleiași clase în Java și în Kotlin:*
- **☕ Java:** câmpuri `private final`, un constructor care le atribuie, câte un getter pentru fiecare câmp și, separat, `toString`.
- **🟣 Kotlin:** `val` în constructorul primar înseamnă, dintr-o dată, parametru, câmp privat și getter public.
- **Accesul:** în Java apelezi `getName()`; în Kotlin scrii `staging.name`, dar la rulare tot un getter se apelează.
- **Implicit:** clasele Kotlin sunt `final` și `public`; în Java trebuie să ceri explicit `final`.

Un detaliu important pentru interoperabilitate: când cod Java folosește clasa Kotlin, vede exact metodele `getName()` și `getBaseUrl()`. Pentru JVM, cele două clase sunt aproape identice.

### 2.2 Mai mulți constructori sau valori implicite?

Configurația unui browser are câmpuri obligatorii și câmpuri cu valori „rezonabile” implicit. În **☕ Java**, soluția clasică este **supraîncărcarea constructorilor** (*constructor overloading*): mai mulți constructori care se apelează unul pe altul cu `this(...)`.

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

Observă ultima linie din Kotlin: am schimbat doar `timeoutSec`, fără să scriem `headless`. În Java, pentru asta ar fi fost nevoie de încă un constructor, iar două constructori cu semnătura `(String, int)` și `(String, boolean)` încep deja să încurce cititorul. Cu cinci sau șase parametri opționali, supraîncărcarea devine imposibil de întreținut. În Java, răspunsul este **pattern-ul Builder**, pe care îl construim în Capitolul 4.

### 2.3 Un obiect valid de la naștere

Un obiect de test invalid (un cont cu sold negativ, un utilizator fără e-mail) produce eșecuri greu de înțeles, departe de locul unde a fost creat. Regula sănătoasă: **constructorul verifică invarianții** și refuză să creeze un obiect invalid.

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

În Kotlin, blocul `init` rulează ca parte a constructorului primar, iar `require` aruncă `IllegalArgumentException` cu mesajul dat. Lipsește a doua verificare din Java, cea pentru `null`: parametrul `iban: String` nu acceptă `null`, deci apelul `Account(null, 100)` nici nu compilează. E aceeași idee din Sesiunea 1, capitolul despre null safety: o clasă de erori dispare din runtime și ajunge la compilare.

#### 🕵️ Ochiul de Tester: validarea din constructor este, ea însăși, de testat

Regulile din constructor sunt **cerințe**, iar cerințele se testează. Pentru clasa `Account`, un tester scrie cel puțin trei cazuri: soldul `0` (valoarea-limită acceptată), soldul `-1` (prima valoare respinsă) și un IBAN de altă țară. Verifică și **mesajul** excepției: „balanceCents must be >= 0, was -1” te ajută la depanare; un simplu `IllegalArgumentException` fără mesaj, nu. În Sesiunea 5 vom scrie exact aceste verificări cu `assertThrows` (JUnit 5) și `shouldThrow` (Kotest).

### 2.4 Încapsulare: nimeni nu strică obiectul din afară

**Încapsularea** înseamnă că starea internă a obiectului e privată și se modifică doar prin metode care respectă regulile. Exemplul clasic din testare este un coș de cumpărături pe care îl folosesc mai mulți pași ai unui test:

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

![Fig. 4 — Încapsularea: starea privată și „ghișeul” public](/images/sessions/java-kotlin-for-testing/jk_s4/fig04_encapsulation.png)

*Fig. 4 — Încapsularea: starea privată și „ghișeul” public:*
- **În interior (privat):** lista mutabilă de produse; nimeni din afară nu are o referință la ea.
- **Pe margine (public):** metodele `add`, `items()`/`items`, proprietatea `discountPercent`; fiecare verifică regulile.
- **În afară:** testul primește doar o **copie** a listei; dacă o modifică, obiectul original rămâne neatins.
- **Kotlin:** setter-ul personalizat (`set(value)`) validează orice atribuire, iar `field` este câmpul ascuns din spatele proprietății.

Combinația din Kotlin (`private val _items` + `val items: List<String>`) este un idiom foarte des întâlnit. Proprietatea publică are tipul read-only `List`, iar `toList()` face o copie, ca `List.copyOf` din Java. Fără copie, un apelant ar putea converti lista înapoi la `MutableList` și ar modifica starea internă.

### 2.5 Modificatorii de vizibilitate

| Modificator | ☕ Java 21 | 🟣 Kotlin 2.0 |
|---|---|---|
| implicit (fără cuvânt) | *package-private*: vizibil în același pachet | `public` |
| `public` | vizibil oriunde | vizibil oriunde |
| `private` | doar în clasă | doar în clasă (sau în fișier, pentru declarații top-level) |
| `protected` | clasă + subclase + același pachet | clasă + subclase |
| `internal` | nu există | vizibil în același **modul** (de exemplu, modulul Maven `kotlin-tests`) |

Pentru un framework de test, `internal` din Kotlin este foarte util: utilitarele interne ale framework-ului rămân ascunse de proiectele care îl folosesc ca dependență, dar sunt accesibile oriunde în modul, inclusiv în teste.

#### ⚔️ Compară Java vs. Kotlin

| Aspect | ☕ Java 21 | 🟣 Kotlin 2.0 |
|---|---|---|
| Declararea proprietăților | câmp + constructor + getter, separat | `val`/`var` în constructorul primar |
| Parametri opționali | supraîncărcare sau Builder | valori implicite + argumente numite |
| Validare la creare | cod în constructor, `Objects.requireNonNull` | bloc `init` + `require`; null exclus prin tip |
| Moștenire implicită | clasele pot fi extinse | clasele sunt `final` |
| Setter cu reguli | metodă `setX(...)` scrisă de mână | `set(value) { ... field = value }` |
| Pentru teste | mai mult cod, dar explicit | mai puțin cod, aceleași garanții |

---


---

### ⚡ Mini-Lab Cap. 2: Încapsulare & Mascare Parolă (maskPassword)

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

## **Capitolul 3: Egalitate, identitate și `toString` ⚖️**

**🧠 Perspectivă**

Aproape orice aserțiune compară două obiecte: valoarea așteptată și valoarea obținută. Dacă nu știi exact **cum** decide limbajul că două obiecte sunt „egale”, testele tale pot pica la date identice sau, mai rău, pot trece la date diferite. În Sesiunea 1 (Capitolul 6) am văzut capcana `==` pentru `String`. Aici o vedem pentru obiectele noastre.

### 3.1 Două obiecte cu aceleași valori nu sunt automat egale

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

Fără o metodă `equals` scrisă de noi, ambele limbaje folosesc varianta moștenită de la `Object`: **identitatea**. Două obiecte sunt egale doar dacă sunt *același* obiect din memorie. În Kotlin, `==` apelează `equals` (aici, tot identitatea), iar `===` compară explicit referințele. Iar `toString` implicit afișează numele clasei și un cod hash, ceva de genul `Money@6d06d69c`, adică exact ce nu vrei să vezi într-un raport de test.

![Fig. 5 — Identitate vs. egalitate](/images/sessions/java-kotlin-for-testing/jk_s4/fig05_identity_equality.png)

*Fig. 5 — Identitate vs. egalitate:*
- **Sus:** variabilele `expected` și `actual` indică spre două obiecte diferite din heap, cu aceleași valori.
- **Identitate (`==` în Java, `===` în Kotlin):** „este același obiect?”, deci aici `false`.
- **Egalitate (`equals`, `==` în Kotlin):** „au aceeași valoare?”; răspunsul corect depinde de faptul că clasa a implementat `equals`.
- **Jos:** fără `equals` propriu, egalitatea cade înapoi pe identitate, iar `assertEquals` pică la date identice.

### 3.2 Contractul `equals` + `hashCode`

Dacă scrii `equals`, **trebuie** să scrii și `hashCode`. Regula, din documentația clasei `Object`, spune că două obiecte egale trebuie să aibă același cod hash. Colecțiile `HashSet` și `HashMap` se bazează pe ea. Întâi aleg „sertarul” după `hashCode`, abia apoi compară cu `equals` (Sesiunea 2, Capitolul 3). Ce se întâmplă dacă o încalci:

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

Rezultatul e paradoxal: obiectele sunt „egale” după `equals`, dar setul le păstrează pe amândouă și nu găsește un al treilea obiect egal cu ele. Cauza: fiecare obiect are alt cod hash (cel implicit, bazat pe identitate), deci ajunge, aproape sigur, în alt sertar, unde `equals` nici nu mai este apelat. Pentru un test care verifică „API-ul nu întoarce utilizatori duplicați” cu un `Set`, consecința e directă: testul **trece**, deși datele conțin duplicate.

![Fig. 6 — De ce equals fără hashCode strică un HashSet](/images/sessions/java-kotlin-for-testing/jk_s4/fig06_equals_hashcode.png)

*Fig. 6 — De ce equals fără hashCode strică un HashSet:*
- **Stânga, doar `equals`:** cele două obiecte `TC-1` au coduri hash diferite și ajung în sertare diferite; setul are 2 elemente.
- **Dreapta, `equals` + `hashCode`:** codul hash e calculat din `id`, deci ambele ajung în același sertar; `equals` descoperă duplicatul și setul are 1 element.
- **Regula:** obiecte egale ⇒ același `hashCode`. Invers nu e obligatoriu: două obiecte diferite pot împărți un sertar.

### 3.3 Codul pe care nu vrei să-l scrii de mână

Ca să avem un model de valoare corect în Java „clasic”, trebuie să scriem câmpurile, constructorul, getterii, `equals`, `hashCode` și `toString`. Asta înseamnă mult cod, iar fiecare linie poate ascunde un bug:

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

Metoda `assertEquals` de mai sus este o imitație minimală a celei din JUnit 5, cu același format al mesajului de eșec. Al doilea mesaj spune exact ce diferă: moneda. Fără `toString`, ar fi afișat două coduri hash fără sens.

Peste 30 de linii pentru două câmpuri. Dacă mâine adaugi un al treilea câmp și uiți să-l pui în `equals`, două sume în monede diferite devin „egale”, iar testele care le compară trec fără să verifice nimic. Exact pentru asta au apărut **`record`** în Java și **`data class`** în Kotlin, subiectul capitolului următor.

#### 🕵️ Ochiul de Tester: întreabă „cum se compară obiectul ăsta?”

Când un test compară obiecte cu `assertEquals`, verifică **întâi** clasa lor. Are `equals`? Ce câmpuri compară? Un bug clasic din framework-urile de test: clasa `User` are `equals` generat de IDE acum doi ani, iar câmpul `role`, adăugat ulterior, lipsește din el. Toate testele „rolul utilizatorului s-a schimbat corect” trec, oricare ar fi rolul. Un test de un rând te protejează: `assertNotEquals(user, user.withRole("viewer"))`.

#### 🧪 Exercițiu de reflexie

În Python, `==` apelează `__eq__`, iar un obiect fără `__eq__` se compară tot după identitate. Ce se întâmplă în Python dacă definești `__eq__`, dar nu și `__hash__`? (Indiciu: încearcă să pui obiectul într-un `set`.) Compară comportamentul cu cel din Java și Kotlin. Care limbaj te protejează cel mai bine?

> 💡 Știai că? Contractul `equals`/`hashCode` este descris în documentația clasei `java.lang.Object` încă din primele versiuni ale Java, iar cartea *Effective Java* a lui Joshua Bloch îi dedică două capitole separate: „Respectă contractul general când suprascrii equals” și „Suprascrie întotdeauna hashCode când suprascrii equals”.

---


---

### ⚡ Mini-Lab Cap. 3: Egalitate Semantică Email (sameEmailIgnoreCase)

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

## **Capitolul 4: Records și data classes: modele de valoare pentru teste 🧾**

**🧠 Perspectivă**

Am văzut în Capitolul 3 cât cod trebuie scris de mână pentru un model de valoare corect. **Java 16** a introdus `record` (JEP 395, după două versiuni preview), iar **Kotlin** are `data class` din prima versiune stabilă, Kotlin 1.0 (2016). Ambele spun compilatorului: „clasa asta e definită de valorile ei; generează tu restul”. În Python for Test Automation, echivalentul este `@dataclass(frozen=True)`.

### 4.1 Un model de valoare într-o singură linie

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

Două detalii de sintaxă. În Java, blocul `Money { ... }` fără paranteze este un **constructor compact**: rulează înainte de atribuirea câmpurilor și e locul natural pentru validare. Accesorii unui record se numesc ca proprietățile, `cents()` și `currency()`, nu `getCents()`. În Kotlin, linia `val (cents, currency) = a` este o **destructurare**: o `data class` generează funcțiile `component1()`, `component2()`, ..., în ordinea din constructor.

![Fig. 7 — Ce generează compilatorul pentru un record și o data class](/images/sessions/java-kotlin-for-testing/jk_s4/fig07_record_vs_data_class.png)

*Fig. 7 — Ce generează compilatorul pentru un record și o data class:*
- **Comun:** constructorul cu toate componentele, accesorii, `equals`, `hashCode` și `toString`, toate bazate pe componentele din antet.
- **Doar 🟣 Kotlin:** `copy(...)` cu argumente numite și `componentN()` pentru destructurare.
- **Doar ☕ Java:** **record patterns** (Java 21), adică destructurarea direct într-un `instanceof` sau `switch` (Capitolul 6).
- **Restricții:** un record este întotdeauna `final`, iar câmpurile lui sunt `final`; o `data class` nu poate fi `open` sau `abstract`, dar poate avea `var`.

### 4.2 „La fel, dar cu o mică diferență”: `copy` și metodele `with`

În teste, de cele mai multe ori vrei un obiect **aproape identic** cu altul: același utilizator, alt rol; aceeași comandă, alt status. Kotlin are pentru asta funcția `copy`:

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

Java 21 nu are un echivalent automat. Convenția este să scrii metode **„wither”**, care întorc un record nou:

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

Observă că `base` rămâne neschimbat în ambele limbaje: `copy` și `withRole` creează obiecte **noi**. Asta e esențial când același obiect de bază e folosit de mai multe teste. Niciun test nu poate strica datele altuia. Pentru Java există o propunere oficială, JEP 468 (*Derived Record Creation*), care ar aduce expresii `with` pentru records, dar ea nu face parte din Java 21.

### 4.3 Date de test cu valori implicite: Test Data Builder

O comandă reală are zeci de câmpuri, dar un test anume se interesează de unul sau două. Dacă fiecare test construiește comanda complet, testele devin lungi și fragile: adaugi un câmp nou și trebuie să modifici 80 de teste. Soluția clasică, descrisă în cartea *Growing Object-Oriented Software, Guided by Tests* (Freeman și Pryce), este **Test Data Builder**: un obiect care are valori implicite rezonabile pentru toate câmpurile și te lasă să le schimbi doar pe cele care contează.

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

În Kotlin, valorile implicite și argumentele numite fac aproape tot ce face un builder. Rămâne de adăugat, eventual, un **Object Mother**: un obiect cu exemple gata făcute, cu nume care spun ce reprezintă.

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

![Fig. 8 — Test Data Builder: valori implicite + ce contează pentru test](/images/sessions/java-kotlin-for-testing/jk_s4/fig08_test_data_builder.png)

*Fig. 8 — Test Data Builder: valori implicite + ce contează pentru test:*
- **Stânga:** builder-ul pornește cu valori implicite valide pentru toate cele cinci câmpuri.
- **Mijloc:** testul schimbă doar câmpurile relevante (`withStatus("PAID")`), iar restul rămân implicite.
- **Dreapta:** `build()` produce un `Order` complet și valid; în Kotlin, același rol îl au valorile implicite din constructor și `copy`.
- **Beneficiul:** un câmp nou se adaugă într-un singur loc, în builder, nu în fiecare test.

#### 🕵️ Ochiul de Tester: valoarea testată trebuie să fie vizibilă în test

Valorile implicite sunt comode, dar au și o capcană. Dacă testul „o comandă plătită nu mai poate fi anulată” folosește `TestOrders.paid`, cititorul trebuie să caute în alt fișier ca să afle că statusul e `PAID`. Regula bună: **valorile de care depinde aserțiunea se scriu explicit în test** (`Order(status = "PAID")`), iar valorile implicite se folosesc doar pentru câmpurile irelevante. Mai e un motiv: dacă cineva schimbă valoarea implicită a monedei din `RON` în `EUR`, toate testele care depindeau „pe tăcute” de `RON` vor pica fără motiv aparent.

### 4.4 Trei capcane ale records și data classes

Generarea automată are limite. Toate trei capcanele de mai jos apar des în framework-uri reale:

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

1. **Tablourile (array-urile) se compară după identitate.** `equals` generat compară componentele cu `equals`-ul lor, iar un tablou nu are `equals` propriu. Rezultatul: două snapshot-uri cu aceleași valori nu sunt egale. IntelliJ IDEA chiar afișează un avertisment pentru un tablou într-o `data class`. Soluția simplă: folosește `List<Int>` în loc de tablou.
2. **Doar proprietățile din constructorul primar contează.** În Kotlin, `token` e declarat în corpul clasei, deci lipsește din `equals`, `hashCode` și `toString`. Două sesiuni cu token-uri diferite sunt „egale”, iar mesajul de eșec nici nu afișează token-ul.
3. **`toString` generat afișează tot, inclusiv parolele.** Un record cu parolă, scris în log-ul CI-ului la un test picat, înseamnă o parolă publicată în log-urile pipeline-ului. Suprascrie `toString` pentru orice model care conține secrete.

#### ⚔️ Compară Java vs. Kotlin

| Aspect | ☕ Java 21 `record` | 🟣 Kotlin 2.0 `data class` |
|---|---|---|
| Declarare | `record Money(long cents, String currency)` | `data class Money(val cents: Long, val currency: String)` |
| Mutabilitate | componente întotdeauna `final` | `val` (recomandat) sau `var` |
| Validare | constructor compact `Money { ... }` | bloc `init { require(...) }` |
| Copiere cu modificare | metode `withX(...)` scrise de mână | `copy(x = ...)` generat |
| Destructurare | record patterns în `instanceof`/`switch` | `val (a, b) = obj` |
| Moștenire | `final`, poate implementa interfețe | nu poate fi `open`, poate implementa interfețe |
| Pentru teste | modele de valoare sigure, mai mult cod pentru variații | variații de date foarte ușoare cu `copy` |

---


---

### ⚡ Mini-Lab Cap. 4: Formatare Record / Data Class (formatUserRecord)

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

## **Capitolul 5: Interfețe, moștenire și clase abstracte 🧩**

**🧠 Perspectivă**

Un framework de test trebuie să lucreze cu mai multe browsere, mai multe medii și, uneori, cu servicii reale sau simulate. Interfețele sunt mecanismul prin care codul spune „îmi trebuie *ceva* care știe să facă X”, fără să-i pese *cine* face X. În QA Manual ai învățat despre testarea pe bază de contract și despre izolarea componentelor; în cod, contractul este o interfață.

### 5.1 O interfață, mai multe implementări

Pregătim pornirea browserelor pentru un test cross-browser. Fiecare browser are alte argumente pentru modul headless, dar testul vrea doar o comandă de pornire:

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

Metoda `launchCommand()` are o implementare **în interfață** (`default` în Java, corp direct în Kotlin), iar implementările o moștenesc. O interfață Kotlin poate declara și proprietăți (`val name`), pe care fiecare clasă le suprascrie. Argumentele de mai sus sunt cele pe care le folosește și provocarea 4 din Capitolul 9.

### 5.2 Motivul principal în testare: implementări false (*fakes*)

Când codul depinde de o interfață, testul poate să-i dea o implementare **controlată**. Un serviciu de checkout care depinde de un gateway de plată real nu poate fi testat fără bani reali; unul care depinde de interfața `PaymentGateway` poate primi un *fake*:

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

În Kotlin, `fun interface` (o interfață cu o singură metodă abstractă) poate fi implementată direct cu o lambda. În Java, orice interfață cu o singură metodă abstractă poate fi implementată la fel (`(id, cents) -> ...`), dar aici am preferat o clasă, ca să putem păstra lista de apeluri ca proprietate. Fake-ul face două lucruri utile pentru teste: decide răspunsul (pragul de 100.000 de bani simulează un refuz) și **înregistrează apelurile**, ca testul să poată verifica ce s-a trimis. În Sesiunea 5 vom vedea că bibliotecile Mockito și MockK fac exact asta, automat.

![Fig. 9 — Interfața ca „priză”: implementarea reală și cea falsă](/images/sessions/java-kotlin-for-testing/jk_s4/fig09_interface_fake.png)

*Fig. 9 — Interfața ca „priză”: implementarea reală și cea falsă:*
- **Centru:** `CheckoutService` cunoaște doar interfața `PaymentGateway`, nu și clasa concretă.
- **În producție:** se conectează gateway-ul real, care trimite cereri HTTP către procesatorul de plăți.
- **În teste:** se conectează `FakeGateway`, care răspunde instant, determinist, și ține minte apelurile.
- **Constructorul:** dependența se primește din afară (*dependency injection*), deci testul alege implementarea.

### 5.3 Clase abstracte: comportament comun pentru Page Objects

O **clasă abstractă** este o clasă „pe jumătate”: are cod comun și metode pe care subclasele *trebuie* să le completeze. Exemplul clasic din automatizarea UI este o pagină de bază pentru Page Objects:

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

![Fig. 10 — Moștenirea: o pagină de bază și pagini concrete](/images/sessions/java-kotlin-for-testing/jk_s4/fig10_inheritance_basepage.png)

*Fig. 10 — Moștenirea: o pagină de bază și pagini concrete:*
- **Sus:** `BasePage` (abstractă) are `baseUrl`, metoda comună `isAt(...)` și „golul” `path`, pe care nu-l poate completa singură.
- **Jos:** `LoginPage` și `CartPage` completează doar `path`; restul îl moștenesc.
- **Săgețile:** relația „este o” (*is-a*): `LoginPage` *este o* `BasePage`, deci poate fi folosită oriunde se cere o `BasePage`.
- **Limita:** o clasă poate extinde **o singură** clasă, dar poate implementa oricâte interfețe.

### 5.4 Kotlin: clasele sunt închise implicit

În Java, orice clasă care nu e marcată `final` poate fi extinsă. Kotlin face invers: clasele și metodele sunt **finale implicit**, iar moștenirea trebuie permisă explicit cu `open`:

```kotlin
// ❌ nu compilează: BaseTest nu este open
class BaseTest

class LoginTest : BaseTest()

fun main() {
    println(LoginTest())
}
```

```text
This type is final, so it cannot be extended.
```

Soluția este `open class BaseTest`, iar pentru metode `open fun setUp()` în clasa de bază și `override fun setUp()` în subclasă. Decizia vine din *Effective Java*: „proiectează și documentează pentru moștenire, sau interzice-o”. Pentru testare există o consecință practică: unele biblioteci (Spring, unele versiuni Mockito) au nevoie să extindă clasele la rulare. Pentru ele există plugin-ul de compilator `kotlin-allopen` și varianta `mockito-inline`, care știe să lucreze cu clase finale.

### 5.5 Compoziție în loc de moștenire

Un anti-pattern răspândit în framework-urile de test este **`BaseTest`-ul gigant**: o clasă de bază cu browser, client de API, conexiune la baza de date, generator de date, utilitare de raportare, din care moștenesc toate testele. După un an, fiecare test poartă după el sute de linii de care nu are nevoie, iar o modificare în `BaseTest` strică teste fără nicio legătură între ele.

Alternativa este **compoziția**: testul *are* obiectele de care are nevoie (un `UsersApi`, o `BrowserSession`), primite prin constructor sau create în `@BeforeEach`, în loc să *fie* un `BaseTest`. Regula din cartea *Design Patterns* (Gamma, Helm, Johnson și Vlissides, 1994) este și azi valabilă: „preferă compoziția obiectelor moștenirii claselor”.

| Când folosești | Interfață | Clasă abstractă |
|---|---|---|
| Ai nevoie de un contract, fără stare comună | ✅ | |
| Vrei mai multe implementări intercambiabile (real / fake) | ✅ | |
| Ai cod și stare comune pentru o familie de clase (Page Objects) | | ✅ |
| O clasă trebuie să aibă mai multe „roluri” | ✅ (oricâte) | ❌ (una singură) |
| Pentru teste | fakes, drivere, clienți | pagini de bază, ierarhii mici |

#### 💡 Analogia QualiAdept: „Priza și aparatele”

O priză standard este o interfață: promite o anumită tensiune și o anumită formă a fișei. Nu-i pasă dacă în ea intră un fierbător, un laptop sau un tester de priză. Când verifici o instalație electrică, nu conectezi un fierbător doar ca să vezi dacă priza merge: folosești un aparat de test care respectă aceeași formă a fișei și îți spune exact ce se întâmplă. Fake-urile din teste sunt aparatele de test ale codului.

![Foto 2 — O priză Schuko](/images/sessions/java-kotlin-for-testing/photos/jk_s4_socket.jpg)

*Foto 2 — O priză Schuko: un contract fizic (forma, tensiunea) pe care îl respectă orice aparat, real sau de test. Sursa: Retired electrician, Wikimedia Commons, licență CC0 (domeniu public)*

---


---

### ⚡ Mini-Lab Cap. 5: Contract Multi-Browser (resolveDriverName)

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

## **Capitolul 6: Polimorfism, `enum` și ierarhii `sealed` 🎭**

**🧠 Perspectivă**

**Polimorfismul** înseamnă că același apel (`launchCommand()`, `report(outcome)`) se comportă diferit în funcție de obiectul concret. Am văzut deja forma clasică, prin interfețe. Java 21 și Kotlin oferă încă două unelte foarte utile în testare: `enum` pentru un set fix de valori (browsere, medii, statusuri) și ierarhiile `sealed`, pentru un set fix de *tipuri* (rezultatele unui test).

### 6.1 Enum-uri cu date și comportament

Un `enum` nu e doar o listă de nume. Fiecare constantă poate avea proprietăți proprii:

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

Când browserul vine dintr-o variabilă de mediu a CI-ului (`BROWSER=firefox`), `valueOf` din Java aruncă excepție pentru orice text care nu se potrivește exact, inclusiv pentru litere mici. Funcția `fromName` din Kotlin e mai tolerantă: ignoră majusculele și întoarce `null` pentru valori necunoscute, iar apelantul decide ce face. `entries` (Kotlin 1.9+) înlocuiește vechiul `values()` și întoarce o listă imutabilă.

### 6.2 Ierarhii `sealed`: toate cazurile, verificate de compilator

Rezultatul unui test poate fi doar „trecut”, „picat” sau „sărit”, iar fiecare caz are alte date. O ierarhie **`sealed`** (sigilată) declară exact care sunt subtipurile permise. Compilatorul le cunoaște pe toate și poate verifica dacă un `switch`/`when` le tratează pe fiecare.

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

Java 21 aduce aici trei noutăți care lucrează împreună: interfața `sealed` cu `permits`, **pattern matching pentru `switch`** (JEP 441) și **record patterns** (JEP 440), adică `case Passed(String name, long ms)`, care destructurează recordul direct în ramură, plus o condiție suplimentară cu `when`. În Kotlin, `is Passed` face **smart cast**: în ramura respectivă, `o` este deja de tip `Passed`, deci `o.ms` e accesibil fără conversie.

![Fig. 11 — O ierarhie sealed pentru rezultatele unui test](/images/sessions/java-kotlin-for-testing/jk_s4/fig11_sealed_outcomes.png)

*Fig. 11 — O ierarhie sealed pentru rezultatele unui test:*
- **Sus:** `TestOutcome` (sealed) declară lista închisă de subtipuri: `Passed`, `Failed`, `Skipped`.
- **Fiecare subtip:** își poartă propriile date (durata, motivul eșecului).
- **Jos:** `switch` (Java) sau `when` (Kotlin) tratează fiecare subtip; fără `default`, compilatorul verifică dacă lipsește vreun caz.
- **Când adaugi `Flaky`:** fiecare `switch`/`when` neactualizat devine o eroare de compilare, nu un bug descoperit în raport.

Verificarea exhaustivă se vede imediat ce adăugăm un subtip nou și uităm să-l tratăm:

```kotlin
// ❌ nu compilează: lipsește ramura pentru Flaky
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

#### 🕵️ Ochiul de Tester: fără `else`/`default` „de siguranță”

Când tratezi o ierarhie `sealed` sau un `enum`, rezistă tentației de a adăuga o ramură `else -> "UNKNOWN"`. Ea „liniștește” compilatorul, dar anulează exact protecția de care ai nevoie: când cineva adaugă statusul `FLAKY`, raportul tău îl afișează în tăcere ca `UNKNOWN`, iar testele de raportare trec. Fără `else`, codul nu mai compilează până nu decizi explicit cum se raportează noul caz. Este unul dintre puținele locuri în care o eroare de compilare e exact ce îți dorești.

#### ⚔️ Compară Java vs. Kotlin

| Aspect | ☕ Java 21 | 🟣 Kotlin 2.0 |
|---|---|---|
| Interfață cu implementare implicită | `default` methods | corp direct în interfață |
| Interfață „lambda” | orice interfață cu o metodă abstractă | `fun interface` |
| Moștenire permisă implicit | da (dacă nu e `final`) | nu (trebuie `open`) |
| Enum: toate valorile | `values()` (tablou nou la fiecare apel) | `entries` (listă imutabilă) |
| Ierarhie închisă | `sealed ... permits` | `sealed interface` / `sealed class` |
| Tratarea tuturor cazurilor | `switch` cu pattern matching, record patterns, `when` | `when` cu `is` și smart cast |
| Pentru teste | rapoarte și stări modelate exhaustiv | aceleași garanții, mai puțin cod |

> 💡 Știai că? Primul limbaj orientat pe obiecte, **Simula 67**, a fost creat în Norvegia de Ole-Johan Dahl și Kristen Nygaard, pentru simulări. Termenul „programare orientată pe obiecte” a fost popularizat ulterior de Alan Kay, odată cu Smalltalk. Dahl și Nygaard au primit Premiul Turing în 2001 pentru ideile care stau la baza claselor, a obiectelor și a moștenirii pe care le-ai folosit în acest capitol.

---


---

### ⚡ Mini-Lab Cap. 6: Cod de Ieșire CI după Verdict (statusExitCode)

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

## **Capitolul 7: Obiecte speciale: `object`, `companion`, `static` și value objects 💎**

**🧠 Perspectivă**

Nu orice concept are nevoie de multe instanțe. Configurația unei rulări există o singură dată. O fabrică de utilizatori de test nu are stare. O sumă de bani sau o masă exprimată în kilograme sunt **valori** cu unitate de măsură, nu simple numere. În acest capitol vedem uneltele pe care cele două limbaje le oferă pentru aceste cazuri. Ultima secțiune pregătește una dintre poveștile din Capitolul Bonus: un avion care a rămas fără combustibil din cauza unei unități de măsură.

### 7.1 Membri statici în Java, `companion object` în Kotlin

Metodele de fabrică (*factory methods*) creează obiecte cu nume care spun ce reprezintă: `User.admin(...)` se citește mai bine decât `new User(..., "admin", true)`. În Java ele sunt metode `static`. Kotlin nu are cuvântul `static`: folosește un **`companion object`**, un obiect atașat clasei.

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

Din cod Kotlin, apelul arată la fel ca în Java. Din cod Java, membrii unui companion se apelează prin `User.Companion.admin(...)`, cu excepția celor marcați `@JvmStatic` sau `const`. Este un detaliu de interoperabilitate pe care îl vei întâlni dacă framework-ul are și teste Java, și teste Kotlin.

### 7.2 Singleton: `object` în Kotlin

Un **singleton** este o clasă cu o singură instanță. În Java, varianta clasică e o clasă cu constructor privat și un câmp `static final`. În Kotlin, declarația `object` face totul: creează clasa și unica ei instanță, inițializată la prima folosire, în mod sigur pentru mai multe fire de execuție.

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
    val env: String = "staging" // în proiect: System.getProperty("env") ?: "staging"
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

Observă ordinea liniilor afișate. În Java, mesajul din constructor apare **primul**, înaintea oricărei linii din `main`: câmpul static e inițializat când JVM-ul încarcă clasa `RunConfig`, adică la primul apel `RunConfig.get()`, înainte ca `println` să afișeze ceva. În Kotlin vedem întâi „before first use”, apoi crearea, apoi rezultatul. Inițializarea se face la prima folosire a obiectului.

În exemplul Kotlin, mediul e scris direct în cod, pentru că serverul Kotlin Playground nu permite citirea proprietăților de sistem. În proiectul Maven, linia din comentariu funcționează exact ca în Java.

Singletonii sunt potriviți pentru configurație **care nu se schimbă** în timpul rulării: URL-ul mediului, credențialele citite din variabile de mediu. Devin periculoși când conțin **stare mutabilă** (Capitolul 8.2).

### 7.3 Value objects: valori cu unitate de măsură

Un **value object** este un obiect mic, imutabil, definit complet de valoarea lui: o sumă de bani, o masă, o durată, un e-mail validat. Avantajul în teste: compilatorul refuză să amestece valori care au același tip „brut”, dar sensuri diferite.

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
        // onBoard.plus(new Pounds(100));   <- nu compilează: Pounds nu este Kilograms
    }
}
```

În Kotlin, o **`value class`** (`@JvmInline value class`) învelește o singură valoare și, de cele mai multe ori, compilatorul o reprezintă la rulare chiar prin valoarea brută. Primești siguranța unui tip separat fără costul unui obiect suplimentar:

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
    // lineTotal(Quantity(3), price)        <- nu compilează: ordinea greșită e prinsă de compilator
    try {
        Cents(-5)
    } catch (e: IllegalArgumentException) {
        println(e.message)                  // → amount cannot be negative: -5
    }
}
```

![Fig. 12 — Value objects: unitatea de măsură devine parte din tip](/images/sessions/java-kotlin-for-testing/jk_s4/fig12_value_objects.png)

*Fig. 12 — Value objects: unitatea de măsură devine parte din tip:*
- **Stânga, „numere goale”:** `22300` poate fi în kilograme sau în livre; compilatorul nu are de unde să știe.
- **Dreapta, value objects:** `Kilograms(22300)` și `Pounds(22300)` sunt tipuri diferite; conversia e o metodă explicită.
- **Jos:** banii se țin în subunități întregi (`Cents`, bani), nu în `double`; provocarea 3 din Capitolul 9 lucrează exact așa.
- **Kotlin `value class`:** la rulare e, de regulă, doar un `long`; siguranța de tip vine fără cost de memorie.

Rezultatul primului program nu e o întâmplare. 22.300 de livre înseamnă aproximativ 10.115 kilograme, mai puțin de jumătate din cât era nevoie. Vom vedea în Capitolul Bonus că exact această confuzie a lăsat fără combustibil, în 1983, un Boeing 767 aflat la 41.000 de picioare altitudine.

#### 🕵️ Ochiul de Tester: unitățile de măsură în datele de test

Ori de câte ori un test lucrează cu valori fizice sau financiare (greutatea unui colet, prețul unui produs, durata unei sesiuni), întreabă **în ce unitate** este fiecare număr și **cine face conversia**. Bug-urile de unitate sunt printre cele mai greu de văzut în code review, pentru că un `double` arată la fel indiferent ce reprezintă. Trei verificări utile: un caz de test cu o valoare unde conversia schimbă mult rezultatul (100 kg vs. 100 lb), un câmp JSON cu unitatea explicită (`"weightKg"`, nu `"weight"`) și, în modelele framework-ului, value objects în loc de `double`.

#### ⚔️ Compară Java vs. Kotlin

| Aspect | ☕ Java 21 | 🟣 Kotlin 2.0 |
|---|---|---|
| Membri ai clasei, nu ai instanței | `static` | `companion object` (+ `@JvmStatic`, `const`) |
| Singleton | constructor privat + `static final INSTANCE` | `object RunConfig` |
| Inițializare | la încărcarea clasei | la prima folosire, thread-safe |
| Value object | `record Kilograms(double value)` | `@JvmInline value class Cents(val value: Long)` |
| Cost la rulare | un obiect pe heap | de regulă, valoarea brută |
| Pentru teste | fabrici statice, configurație | fabrici în companion, `object` pentru config și Object Mother |

---


---

### ⚡ Mini-Lab Cap. 7: Validare Value Object Money (isPositiveMoney)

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

## **Capitolul 8: Capcane OOP în codul de test 🪤**

**🧠 Perspectivă**

Capcanele din acest capitol nu sunt teoretice. Toate produc teste care trec când n-ar trebui sau pică „aleatoriu”, iar toate au fost găsite în framework-uri reale de automatizare. Le grupăm după cauză: chei mutabile, stare partajată, inițializare întârziată și egalitate peste o ierarhie de clase.

### 8.1 Un obiect mutabil folosit drept cheie

Ce se întâmplă dacă un obiect este pus într-un `HashSet` și apoi i se modifică un câmp folosit de `hashCode`?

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

![Fig. 13 — Cheia mutabilă: obiectul „se pierde” în propriul set](/images/sessions/java-kotlin-for-testing/jk_s4/fig13_mutable_key.png)

*Fig. 13 — Cheia mutabilă: obiectul „se pierde” în propriul set:*
- **Pasul 1:** obiectul `Tag("smoke")` intră în setul `HashSet`, în sertarul calculat din `"smoke".hashCode()`.
- **Pasul 2:** câmpul `name` devine `"regression"`; obiectul rămâne în **vechiul** sertar.
- **Pasul 3:** `contains` și `remove` calculează sertarul pentru `"regression"`, caută acolo și nu găsesc nimic.
- **Rezultatul:** setul afișează elementul, dar nu-l mai găsește și nici nu-l mai poate șterge.

Regula e simplă: **cheile din `HashMap` și elementele din `HashSet` trebuie să fie imutabile**. Records din Java sunt imutabile prin construcție. În Kotlin, o `data class` cu `var` în constructor e permisă, deci tentația există. Folosește `val` pentru orice model care ajunge într-un set sau ca cheie de map.

### 8.2 Starea partajată într-un singleton

În Sesiunea 2 (Capitolul 7.5) am văzut o listă statică folosită de mai multe teste. Același bug apare, mai elegant ascuns, într-un `object` Kotlin sau într-un singleton Java:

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

Testul „vizitatorul nu vede comenzi” pică pentru că moștenește utilizatorul și comanda din testul anterior. Dacă ordinea de rulare se schimbă (JUnit 5 nu garantează ordinea metodelor, iar rularea în paralel o amestecă și mai tare), pică alt test sau niciunul. Soluția: obiectele cu stare se creează **pentru fiecare test**, de exemplu un `TestContext` nou în `@BeforeEach`, iar singletonii rămân doar pentru configurația imutabilă.

### 8.3 Inițializarea întârziată: `lateinit` și câmpurile `null`

În clasele de test, câmpurile sunt adesea inițializate într-o metodă de pregătire (`@BeforeEach`), nu în constructor. Java lasă câmpul `null` până atunci. Kotlin, care nu acceptă `null` pentru tipuri obișnuite, oferă `lateinit`: „promit că îl inițializez înainte să-l folosesc”. Ce se întâmplă dacă promisiunea e încălcată:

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

Ambele mesaje sunt clare. Java 21 are **mesaje NPE detaliate** (JEP 358, activate implicit din Java 15), care spun exact ce câmp era `null`. Kotlin numește proprietatea neinițializată. Diferența e de intenție: în Kotlin, `lateinit` e o declarație explicită, vizibilă în cod, că valoarea vine mai târziu. Iar `::sessionToken.isInitialized` permite verificarea fără excepție.

### 8.4 `equals` și moștenirea: simetria se pierde ușor

Contractul `equals` cere **simetrie**: dacă `a.equals(b)`, atunci și `b.equals(a)`. Când o subclasă adaugă un câmp și își scrie propriul `equals`, simetria se strică ușor:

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

Rezultatul unei aserțiuni `assertEquals(expected, actual)` depinde acum de **ordinea** argumentelor. Aceasta e una dintre cele mai derutante situații dintr-un raport de test. Records și data classes ocolesc problema prin construcție: un record este `final`, iar o `data class` nu poate fi `open`, deci nu pot avea subclase care să-și scrie alt `equals`. Pentru ierarhii, folosește o interfață `sealed` cu records sau data classes ca implementări (Capitolul 6.2), nu moștenire între clase de valoare.

#### 🧪 Exercițiu de reflexie

Alege un model din framework-ul tău de test (sau din proiectul de la Sesiunea 2): `User`, `Order`, `TestResult`. Răspunde la patru întrebări: (1) Poate fi creat într-o stare invalidă? (2) Ce câmpuri compară `equals`? (3) Afișează `toString` vreun secret? (4) Ajunge vreodată într-un `HashSet` sau ca cheie de map, și e imutabil? Dacă un răspuns te surprinde, ai găsit un candidat pentru refactorizare.

#### ⚔️ Compară Java vs. Kotlin

| Capcană | ☕ Java 21 | 🟣 Kotlin 2.0 | Prevenire |
|---|---|---|---|
| Cheie mutabilă în `HashSet` | posibilă cu clase obișnuite; imposibilă cu records | posibilă cu `data class(var ...)` | doar `val` / records |
| Stare partajată | câmpuri `static`, singletoni | `object`, top-level `var` | obiecte noi per test |
| Câmp neinițializat | `null` → NPE detaliat | `lateinit` → `UninitializedPropertyAccessException` | inițializare în constructor sau `@BeforeEach` |
| `equals` asimetric | moștenire + `equals` în subclasă | aceeași problemă la clase `open` | records/data classes + `sealed` |
| Secrete în `toString` | records afișează tot | data classes afișează tot | `toString` suprascris |

---


---

### ⚡ Mini-Lab Cap. 8: Regula Imutabilității (mutationAdvice)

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

## **Capitolul 9: Laborator practic: provocări OOP în Java și Kotlin 💻**

**🧠 Perspectivă**

Patru provocări, fiecare luată dintr-un framework de test real: payload-ul JSON al unui model, regulile de validare ale unui utilizator, formatarea unei sume de bani fără erori de rotunjire și argumentele de pornire pentru fiecare browser. Toate sunt și pe LMS, cu aceleași ID-uri (`jvm-s4-c1` … `jvm-s4-c4`), același cod și aceleași teste. Fiecare are cod de pornire în **ambele limbaje** și teste de verificare incluse, iar soluțiile de referință sunt în Anexă.

**Cum lucrezi:**
1. Copiază codul de pornire (din document, din pagina HTML „Copiază codul” sau din arhiva cu codul sursă) în compilatorul din browser de pe LMS, în IntelliJ IDEA sau în orice compilator online pentru Java 21 sau Kotlin 2.0.
2. Rulează-l așa cum e: vei vedea linii `FAIL`. E normal, testele te așteaptă pe tine.
3. Completează funcția marcată cu `TODO` până când toate liniile devin `PASS`.
4. Rezolvă provocarea în ambele limbaje și compară: ce a fost mai scurt? Ce a fost mai clar?

#### 🕵️ Ochiul de Tester: am testat și provocările

Înainte să intre în acest suport de curs, toate cele patru provocări au fost rulate pe un JDK 21 real și pe Kotlin 2.0.21: codul de pornire (care trebuie să producă linii `FAIL`) și soluția de referință (care trebuie să treacă toate testele). Provocarea 2 ascunde o capcană pe care merită să o știi dinainte. În Java, `List.of("admin", "editor", "viewer").contains(null)` **nu** întoarce `false`, ci aruncă `NullPointerException`: listele create cu `List.of` refuză orice operație cu `null`. Soluția verifică întâi `role != null`. În Kotlin, `listOf(...).contains(null)` întoarce liniștit `false`. Același cod, două comportamente.

### Provocarea 1: Payload-ul JSON al unui Utilizator

**Scenariu:** Înainte să lași Jackson sau kotlinx.serialization să facă treaba, trebuie să știi exact ce trimite testul tău de API. Construiești manual corpul cererii POST /users pentru un test de contract, ca să-l poți compara caracter cu caracter.

**Dificultate:** ușor · **Concepte:** obiecte de transfer (DTO / payload) · serializare JSON manuală · escaparea ghilimelelor · String templates  
**Material:** Sesiunea 4 – Data Classes, Records și payload-urile pentru teste de API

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

### Provocarea 2: Regulile unui Utilizator Valid

**Scenariu:** În framework, fiecare obiect User creat pentru teste trece printr-o validare înainte să ajungă în payload. Dacă regulile sunt împrăștiate prin 20 de teste, o schimbare de rol înseamnă 20 de modificări. Le muți într-o singură funcție.

**Dificultate:** mediu · **Concepte:** validarea invarianților unui model · List.of / listOf + contains · încapsulare: reguli într-un singur loc  
**Material:** Sesiunea 4 – Clase, constructori și încapsulare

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

### Provocarea 3: Soldul Contului, Fără Erori de Rotunjire

**Scenariu:** API-ul de plăți returnează soldul în cenți (amountCents) tocmai ca să evite erorile lui double (0.1 + 0.2 != 0.3). Testul tău de UI trebuie să compare textul afișat pe pagină cu valoarea din API, deci ai nevoie de exact același format.

**Dificultate:** mediu · **Concepte:** bani în subunități (cenți), nu în double · operatorul modulo % · formatarea cu zero în față · încapsularea unei valori monetare  
**Material:** Sesiunea 4 – Modelarea contului de client pentru testele de API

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

### Provocarea 4: Argumentele de Pornire pentru Fiecare Browser

**Scenariu:** BaseTest-ul tău pornește teste pe Chrome, Edge și Firefox în GitHub Actions. Fiecare driver are propriul flag pentru headless, iar un flag greșit înseamnă că testul încearcă să deschidă o fereastră pe un server fără ecran și pică.

**Dificultate:** mediu · **Concepte:** polimorfism: același contract, implementări diferite · interfețe pentru drivere multiple · returnarea listelor imutabile  
**Material:** Sesiunea 4 – Interfețe și clase abstracte pentru drivere multiple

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

## **Capitolul 10: Recapitulare, cheat sheet și misiunea practică 🎯**

**🧠 Perspectivă**

Ai învățat să transformi conceptele unui sistem testat în modele: clase valide de la naștere, records și data classes care se compară corect, interfețe care permit implementări false, ierarhii `sealed` care fac compilatorul să verifice fiecare caz. În Sesiunea 5 vom scrie teste JUnit 5 și Kotest peste aceste modele, în Sesiunea 6 le vom serializa în JSON pentru RestAssured, iar în Sesiunea 7 vom construi Page Objects folosind exact moștenirea și compoziția din Capitolul 5.

### 10.1 Cheat sheet: OOP în Java 21 vs. Kotlin 2.0

| Concept | ☕ Java 21 LTS | 🟣 Kotlin 2.0 | Avantaj în testare |
|---|---|---|---|
| Clasă cu proprietăți | câmpuri + constructor + getteri | `class User(val email: String)` | Kotlin: mai puțin cod de întreținut |
| Parametri opționali | supraîncărcare, Builder | valori implicite + argumente numite | Date de test lizibile |
| Validare la creare | cod în constructor | `init { require(...) }` | Obiecte de test mereu valide |
| Încapsulare | `private` + getteri, `List.copyOf` | `private val _x` + `val x: List`, `private set` | Starea nu se strică din teste |
| Egalitate de valoare | `equals` + `hashCode` de mână sau `record` | `data class` | `assertEquals` compară valori |
| Copiere cu modificare | metode `withX(...)` | `copy(x = ...)` | Variații de date într-o linie |
| Model de valoare | `record Money(long cents, String currency)` | `data class` / `value class` | Unități de măsură verificate de compilator |
| Contract | `interface` + `default` | `interface`, `fun interface` | Fakes pentru servicii externe |
| Cod comun | `abstract class` | `abstract class`, `open` explicit | Pagini de bază pentru Page Objects |
| Set fix de valori | `enum` cu câmpuri | `enum class` + `entries` | Browsere, medii, statusuri |
| Set fix de tipuri | `sealed` + `permits` + `switch` cu pattern-uri | `sealed interface` + `when` | Compilatorul cere fiecare caz |
| Membri ai clasei | `static` | `companion object` | Metode de fabrică cu nume clare |
| Singleton | `private` constructor + `INSTANCE` | `object` | Configurație imutabilă |
| Inițializare întârziată | câmp `null` | `lateinit var` | Eroare clară dacă lipsește setup-ul |

### 10.2 Misiunea practică: modelul de date al framework-ului tău

1. **Deschide proiectul din arhiva acestei sesiuni** (`QA_JK_Sesiunea_4_Cod_Sursa.zip`): un proiect Maven cu două module, `java-tests` și `kotlin-tests`. Rulează `mvn test` din folderul principal. Testele JUnit 5 și Kotest incluse verifică soluțiile de referință ale celor patru provocări.
2. **Rezolvă singur provocările** în fișierele din `provocari/`, apoi compară cu soluțiile din `solutii/`.
3. **Modelează rezultatele unei rulări**, în ambele limbaje: o ierarhie `sealed` `TestOutcome` cu `Passed(name, ms)`, `Failed(name, reason)`, `Skipped(name)` și `Flaky(name, attempts)`. Scrie funcția `summary(outcomes)` care întoarce un text de forma `"2 passed, 1 failed, 1 flaky, 0 skipped"`, fără ramură `else`/`default`.
4. **Construiește un model `User`** ca `record` (Java) și `data class` (Kotlin), cu validare la creare (e-mail cu `@`, rol din lista permisă), un builder sau valori implicite pentru teste și un `toString` care **nu** afișează câmpul `password`.
5. **Scrie un fake** pentru o interfață `EmailSender` (`fun send(to: String, subject: String)`), care înregistrează mesajele trimise, apoi un serviciu `PasswordResetService` care îl folosește. Verifică, într-un `main` cu `check(...)`, că serviciul trimite exact un e-mail, la adresa corectă.
6. **Provocare suplimentară:** scrie value objects pentru `Kilograms` și `Pounds`, cu conversie explicită între ele, și un test care ar fi prins greșeala din povestea „Gimli Glider” din Capitolul Bonus.
7. **Notează în jurnalul de curs** un model din proiectul tău care ar trebui transformat în `record`/`data class` și o ramură `else`/`default` care ascunde un caz netratat.

> 💡 Știai că? Java 21 (septembrie 2023) este prima versiune LTS în care toate piesele „programării orientate pe date” sunt finale: records (Java 16), clasele `sealed` (Java 17), pattern matching pentru `switch` și record patterns (Java 21). Brian Goetz, arhitectul limbajului Java, a descris această combinație într-un articol din 2022 intitulat chiar „Data-Oriented Programming in Java”.

---

## **Capitolul Bonus: Trei povești despre obiecte, interfețe și unități de măsură 📜**

**🧠 Perspectivă**

Poveștile din acest capitol nu sunt despre sintaxă. Sunt despre ideile din spatele ei: o interfață ca promisiune publică, o unitate de măsură ca parte a valorii și un obiect care nu ar fi trebuit să existe într-o stare neinițializată. Fiecare a costat bani, timp sau aproape vieți omenești, iar fiecare are o lecție directă pentru modul în care scrii și testezi modelele.

### B.1 Oracle v. Google: cine „deține” o interfață? (2010–2021)

Când Google a construit Android, a ales limbajul Java, dar nu platforma Java de la Sun Microsystems. A scris propria implementare a bibliotecilor standard. Ca programatorii să poată folosi ce știau deja, Google a păstrat însă **declarațiile** a 37 de pachete ale API-ului Java: numele claselor și metodelor, parametrii și tipurile lor, adică aproximativ 11.500 de linii de *declaring code*. Codul care implementa efectiv acele metode a fost scris independent.

În ianuarie 2010, Oracle a cumpărat Sun, iar în august același an a dat Google în judecată, acuzând încălcarea unor brevete și a drepturilor de autor asupra API-ului. A urmat unul dintre cele mai lungi procese din istoria software-ului. În 2012, un juriu a respins acuzațiile privind brevetele, iar judecătorul William Alsup a decis că structura API-ului nu poate fi protejată prin drept de autor. În 2014, Curtea de Apel pentru Circuitul Federal a inversat decizia. În 2016, un al doilea juriu a decis că folosirea API-ului a fost *fair use* (utilizare loială), iar în 2018 aceeași curte de apel a inversat și această decizie. Pe 5 aprilie 2021, Curtea Supremă a SUA a decis, cu 6 voturi la 2, în favoarea Google: copierea declarațiilor API-ului a fost utilizare loială. Curtea a lăsat deliberat deschisă întrebarea dacă un API poate fi protejat prin drept de autor. Oracle ceruse despăgubiri de ordinul a 9 miliarde de dolari.

![Foto 3 — Clădirea Curții Supreme a Statelor Unite, Washington](/images/sessions/java-kotlin-for-testing/photos/jk_s4_supreme_court.jpg)

*Foto 3 — Clădirea Curții Supreme a Statelor Unite, Washington: aici s-a decis, pe 5 aprilie 2021, cazul Google LLC v. Oracle America. Sursa: Jarek Tuszyński, Wikimedia Commons, licență CC BY-SA 3.0*

Pentru un programator, procesul a pus în lumina reflectoarelor o distincție pe care am folosit-o în Capitolul 5: **interfața** (contractul: ce se poate apela și cu ce parametri) este separată de **implementare** (cum se face). Două implementări complet diferite pot respecta același contract. Pentru un tester, consecința practică se numește **test de contract**: aceleași teste rulează împotriva oricărei implementări a interfeței.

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

A doua implementare Kotlin „pare” corectă și ar trece testele scrise de mână pentru cazurile obișnuite. Testul de contract o prinde pentru că verifică regulile la margine: spațiile se păstrează, iar majusculele contează. Când framework-ul tău are două implementări ale aceleiași interfețe (un client HTTP real și unul fals, un driver local și unul în Selenium Grid), un test de contract comun garantează că fake-ul se comportă ca originalul.

![Fig. 14 — Interfața (declarațiile) și implementările ei](/images/sessions/java-kotlin-for-testing/jk_s4/fig14_api_contract.png)

*Fig. 14 — Interfața (declarațiile) și implementările ei:*
- **Sus:** declarațiile API-ului: numele metodelor, parametrii și tipurile; aceasta e partea copiată de Android și disputată în proces.
- **Mijloc:** două implementări independente care respectă același contract (`LoopUtils`, `BuilderUtils`).
- **Jos:** un singur set de teste de contract rulează pe fiecare implementare și spune dacă respectă promisiunea interfeței.

### B.2 „Gimli Glider”: un Boeing 767 rămas fără combustibil (23 iulie 1983)

Pe 23 iulie 1983, zborul Air Canada 143, un Boeing 767-200 aproape nou, pleca de la Montreal spre Edmonton, cu escală la Ottawa. Air Canada trecea atunci la sistemul metric, iar 767 era primul tip de avion din flota companiei care măsura combustibilul în **kilograme**, nu în livre. Sistemul electronic de indicare a cantității de combustibil nu funcționa, așa că echipajul și personalul de la sol au calculat manual cât combustibil trebuie adăugat. Au măsurat nivelul din rezervoare cu o tijă, au transformat litrii în masă și au comparat rezultatul cu necesarul de 22.300 kg.

Greșeala a fost în factorul de conversie. Potrivit relatărilor despre incident, s-a folosit **1,77**, densitatea combustibilului exprimată în **livre pe litru**, în loc de aproximativ **0,8 kilograme pe litru**. Toate calculele au ieșit „corecte” numeric, dar în unitatea greșită. Avionul a decolat cu aproximativ 22.300 de **livre** de combustibil, mai puțin de jumătate din necesar. La 41.000 de picioare altitudine, deasupra provinciei Ontario, ambele motoare s-au oprit pe rând.

Comandantul Robert Pearson, pilot de planoare cu experiență, și copilotul Maurice Quintal au planat cu avionul de zeci de tone până la Gimli, în Manitoba. Era o fostă bază aeriană militară, unde Quintal fusese staționat, iar o parte a pistei devenise circuit pentru curse de mașini. În acea zi se desfășura acolo un eveniment local. Avionul a aterizat cu trenul din față neblocat, s-a oprit pe pistă, iar toți cei 69 de oameni de la bord (61 de pasageri și 8 membri ai echipajului) au supraviețuit, cu răni ușoare la evacuare. Avionul a fost reparat și a zburat încă aproape 25 de ani, cu porecla „Gimli Glider”.

![Foto 4 — Boeing 767-233 C-GAUN al Air Canada, „Gimli Glider”](/images/sessions/java-kotlin-for-testing/photos/jk_s4_gimli_glider.jpg)

*Foto 4 — Boeing 767-233 C-GAUN al Air Canada, avionul „Gimli Glider”, fotografiat la Toronto pe 14 iulie 1984, la un an după incident. Sursa: Andrew Thomas, Wikimedia Commons, licență CC BY-SA 2.0*

Problema nu a fost aritmetica. A fost faptul că numerele **nu își purtau unitatea de măsură**. Exact asta rezolvă value objects din Capitolul 7.3. Codul de mai jos reface calculul în ambele variante: o dată cu `double`-uri „goale”, a doua oară cu tipuri care fac imposibilă confuzia.

```java
class Main {
    // varianta „numere goale”: densitatea e doar un double
    static double litresToAdd(double requiredKg, double onBoardLitres, double density) {
        double onBoardKg = onBoardLitres * density;
        return (requiredKg - onBoardKg) / density;
    }

    // varianta tipizată: densitatea își poartă unitatea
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
        // litresToAddTyped(required, dripstick, new PoundsPerLitre(1.77));  <- nu compilează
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
    // litresToAdd(22300.0, 7682.0, PoundsPerLitre(1.77))  <- nu compilează: tip greșit
}
```

Cu factorul greșit, calculul cere aproximativ 4.900 de litri suplimentari; cu factorul corect, aproximativ 20.000. Diferența este de patru ori. În varianta tipizată, conversia din livre pe litru în kilograme pe litru e o metodă cu nume, iar funcția de calcul **refuză să compileze** dacă primește direct `PoundsPerLitre`. Investigația oficială a incidentului a scos în evidență mai multe cauze: procedurile neclare, trecerea incompletă la sistemul metric, pregătirea și echipamentul defect. Dar lecția pentru codul de test rămâne: o unitate de măsură care stă doar în capul programatorului nu e verificată de nimeni.

#### 🕵️ Ochiul de Tester: testează conversiile cu valori care „sar în ochi”

Un test de conversie cu valoarea `0` trece pentru orice factor. Unul cu `1` arată doar factorul însuși. Valorile utile sunt cele la care o confuzie de unitate produce un rezultat **evident greșit**: 1.000 kg trebuie să fie aproximativ 2.205 lb, nu 453 și nu 1.770. Adaugă și un test de „dus-întors” (kg → lb → kg întoarce valoarea inițială, cu o toleranță mică), pe care îl vom scrie în Sesiunea 5 cu aserțiunile pentru valori `double`.

### B.3 Parity Wallet: biblioteca pe care oricine o putea „inițializa” (6 noiembrie 2017)

Parity era unul dintre cei mai folosiți clienți pentru rețeaua Ethereum. Portofelele „multi-semnătură” ale Parity, care cereau aprobarea mai multor proprietari pentru o tranzacție, nu își conțineau tot codul. Fiecare portofel delega logica unui singur contract comun, o **bibliotecă** partajată, publicată în rețea în iulie 2017, după remedierea unei alte vulnerabilități.

Biblioteca avea o funcție de inițializare, `initWallet`, care stabilea proprietarii. Pentru un portofel normal, ea era apelată la creare. Biblioteca însăși, însă, **nu fusese niciodată inițializată**. Pe 6 noiembrie 2017, un utilizator cu pseudonimul „devops199” a apelat `initWallet` direct pe bibliotecă și a devenit, astfel, proprietarul ei. Apoi a apelat funcția `kill`, care distrugea contractul. Utilizatorul a declarat ulterior că a fost un accident. Fără bibliotecă, toate portofelele care depindeau de ea (în jur de 587) nu mai puteau executa nicio operație: aproximativ **513.000 de ether** au rămas blocați definitiv, adică peste 150 de milioane de dolari la cursul de atunci.

Traducerea în limbajul acestei sesiuni este directă. Un obiect partajat de multe alte obiecte a existat într-o **stare neinițializată**, iar inițializarea era o metodă publică, pe care o putea apela oricine, o singură dată, *primul venit*. Exact împotriva acestui scenariu am construit obiecte valide de la naștere în Capitolul 2.3. Mai jos, aceeași greșeală și varianta corectă, simulate în Java și Kotlin:

```java
import java.util.*;

class Main {
    // ❌ proiectare fragilă: proprietarul se stabilește printr-o metodă publică, după creare
    static final class FragileLibrary {
        private String owner;
        private boolean alive = true;
        void initWallet(String caller) { if (owner == null) owner = caller; }
        void kill(String caller) { if (caller.equals(owner)) alive = false; }
        String withdraw(String wallet) { return alive ? wallet + ": OK" : wallet + ": library destroyed, funds frozen"; }
    }

    // ✅ proprietarul e fixat în constructor și nu se mai poate schimba
    static final class SafeLibrary {
        private final String owner;
        private boolean alive = true;
        SafeLibrary(String owner) { this.owner = Objects.requireNonNull(owner); }
        void kill(String caller) { if (caller.equals(owner)) alive = false; }
        String withdraw(String wallet) { return alive ? wallet + ": OK" : wallet + ": frozen"; }
    }

    public static void main(String[] args) {
        FragileLibrary shared = new FragileLibrary();          // nimeni nu a apelat initWallet pe bibliotecă
        shared.initWallet("random-user");                     // primul venit devine proprietar
        shared.kill("random-user");
        for (String w : List.of("wallet-1", "wallet-2")) System.out.println(shared.withdraw(w));
        // → wallet-1: library destroyed, funds frozen
        // → wallet-2: library destroyed, funds frozen

        SafeLibrary safe = new SafeLibrary("parity-team");
        safe.kill("random-user");                             // fără efect: nu e proprietarul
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

În varianta sigură, proprietarul este un parametru obligatoriu al constructorului, un `final`/`val` care nu se mai poate schimba. Nu există niciun moment în care obiectul să fie „pe jumătate construit”. În Kotlin, `private set` lasă proprietatea `alive` vizibilă pentru citire, dar nimeni din afară nu o poate modifica.

#### 🧪 Exercițiu de reflexie

Cele trei povești au un fir comun: o **promisiune** care nu era verificată de nimeni. API-ul Java promitea o anumită formă, iar întrebarea juridică a fost cine poate face promisiunea. Numerele din calculul combustibilului „promiteau” kilograme. Biblioteca Parity „promitea” că a fost inițializată. Caută în framework-ul tău de test un loc în care o astfel de promisiune există doar în documentație sau în capul cuiva: un câmp care „sigur nu e null”, o valoare care „sigur e în secunde”, o configurație care „sigur a fost încărcată”. Cum ai transforma-o într-o regulă verificată de compilator sau de constructor?

---

## **Anexă: Soluțiile provocărilor**

Fiecare soluție de mai jos a fost rulată pe JVM: Java 21 și Kotlin 2.0.21. Rezultatul afișat e cel real. Încearcă întâi singur, apoi compară.

### A.1 Provocarea 1: Payload-ul JSON al unui Utilizator

```java
// Provocarea 1 – solutie (Java)
class Main {
    public static String buildUserPayload(String email, String role, boolean active) {
        return "{\"email\":\"" + email + "\",\"role\":\"" + role + "\",\"active\":" + active + "}";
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
        check("Utilizator activ", buildUserPayload("ana.pop@qualiadept.eu", "admin", true), "{\"email\":\"ana.pop@qualiadept.eu\",\"role\":\"admin\",\"active\":true}");
        // → PASS Utilizator activ
        check("Utilizator inactiv: false fara ghilimele", buildUserPayload("qa.bot@qualiadept.eu", "viewer", false), "{\"email\":\"qa.bot@qualiadept.eu\",\"role\":\"viewer\",\"active\":false}");
        // → PASS Utilizator inactiv: false fara ghilimele
        check("Diacriticele se pastreaza", buildUserPayload("stefan@qualiadept.eu", "recenzent-șef", true), "{\"email\":\"stefan@qualiadept.eu\",\"role\":\"recenzent-șef\",\"active\":true}");
        // → PASS Diacriticele se pastreaza
        check("Campuri goale, structura corecta", buildUserPayload("", "", false), "{\"email\":\"\",\"role\":\"\",\"active\":false}");
        // → PASS Campuri goale, structura corecta
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 4/4 teste trecute
    }
}
```

```kotlin
// Provocarea 1 – solutie (Kotlin)
fun buildUserPayload(email: String, role: String, active: Boolean): String {
    return "{\"email\":\"$email\",\"role\":\"$role\",\"active\":$active}"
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
    check("Utilizator activ", buildUserPayload("ana.pop@qualiadept.eu", "admin", true), "{\"email\":\"ana.pop@qualiadept.eu\",\"role\":\"admin\",\"active\":true}")
    // → PASS Utilizator activ
    check("Utilizator inactiv: false fara ghilimele", buildUserPayload("qa.bot@qualiadept.eu", "viewer", false), "{\"email\":\"qa.bot@qualiadept.eu\",\"role\":\"viewer\",\"active\":false}")
    // → PASS Utilizator inactiv: false fara ghilimele
    check("Diacriticele se pastreaza", buildUserPayload("stefan@qualiadept.eu", "recenzent-șef", true), "{\"email\":\"stefan@qualiadept.eu\",\"role\":\"recenzent-șef\",\"active\":true}")
    // → PASS Diacriticele se pastreaza
    check("Campuri goale, structura corecta", buildUserPayload("", "", false), "{\"email\":\"\",\"role\":\"\",\"active\":false}")
    // → PASS Campuri goale, structura corecta
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 4/4 teste trecute
}
```

### A.2 Provocarea 2: Regulile unui Utilizator Valid

```java
// Provocarea 2 – solutie (Java)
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
        String details = ok ? "" : " | asteptat: " + expected + ", primit: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("Admin valid", isValidUser("ana@qualiadept.eu", "admin"), true);
        // → PASS Admin valid
        check("Viewer valid", isValidUser("qa.bot@qualiadept.eu", "viewer"), true);
        // → PASS Viewer valid
        check("Rol necunoscut", isValidUser("ana@qualiadept.eu", "root"), false);
        // → PASS Rol necunoscut
        check("Rolul cu majuscule nu este acceptat", isValidUser("ana@qualiadept.eu", "Admin"), false);
        // → PASS Rolul cu majuscule nu este acceptat
        check("Email fara @", isValidUser("ana.qualiadept.eu", "editor"), false);
        // → PASS Email fara @
        check("Email care incepe cu @", isValidUser("@qualiadept.eu", "editor"), false);
        // → PASS Email care incepe cu @
        check("Email null, fara NullPointerException", isValidUser(null, "admin"), false);
        // → PASS Email null, fara NullPointerException
        check("Rol null", isValidUser("ana@qualiadept.eu", null), false);
        // → PASS Rol null
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 8/8 teste trecute
    }
}
```

```kotlin
// Provocarea 2 – solutie (Kotlin)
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
    val details = if (ok) "" else " | asteptat: $expected, primit: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("Admin valid", isValidUser("ana@qualiadept.eu", "admin"), true)
    // → PASS Admin valid
    check("Viewer valid", isValidUser("qa.bot@qualiadept.eu", "viewer"), true)
    // → PASS Viewer valid
    check("Rol necunoscut", isValidUser("ana@qualiadept.eu", "root"), false)
    // → PASS Rol necunoscut
    check("Rolul cu majuscule nu este acceptat", isValidUser("ana@qualiadept.eu", "Admin"), false)
    // → PASS Rolul cu majuscule nu este acceptat
    check("Email fara @", isValidUser("ana.qualiadept.eu", "editor"), false)
    // → PASS Email fara @
    check("Email care incepe cu @", isValidUser("@qualiadept.eu", "editor"), false)
    // → PASS Email care incepe cu @
    check("Email null, fara NullPointerException", isValidUser(null, "admin"), false)
    // → PASS Email null, fara NullPointerException
    check("Rol null", isValidUser("ana@qualiadept.eu", null), false)
    // → PASS Rol null
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 8/8 teste trecute
}
```

### A.3 Provocarea 3: Soldul Contului, Fără Erori de Rotunjire

```java
// Provocarea 3 – solutie (Java)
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
        String details = ok ? "" : " | asteptat: " + expected + ", primit: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("12345 centi = 123.45 RON", formatBalance(12345, "RON"), "123.45 RON");
        // → PASS 12345 centi = 123.45 RON
        check("Bani pe o singura cifra: 0.05", formatBalance(5, "RON"), "0.05 RON");
        // → PASS Bani pe o singura cifra: 0.05
        check("Suma rotunda: 10.00, nu 10.0", formatBalance(1000, "EUR"), "10.00 EUR");
        // → PASS Suma rotunda: 10.00, nu 10.0
        check("Zero", formatBalance(0, "RON"), "0.00 RON");
        // → PASS Zero
        check("Bani cu zero la final: 7.10", formatBalance(710, "USD"), "7.10 USD");
        // → PASS Bani cu zero la final: 7.10
        check("Suma mare", formatBalance(123456789, "RON"), "1234567.89 RON");
        // → PASS Suma mare
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 6/6 teste trecute
    }
}
```

```kotlin
// Provocarea 3 – solutie (Kotlin)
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
    val details = if (ok) "" else " | asteptat: $expected, primit: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("12345 centi = 123.45 RON", formatBalance(12345, "RON"), "123.45 RON")
    // → PASS 12345 centi = 123.45 RON
    check("Bani pe o singura cifra: 0.05", formatBalance(5, "RON"), "0.05 RON")
    // → PASS Bani pe o singura cifra: 0.05
    check("Suma rotunda: 10.00, nu 10.0", formatBalance(1000, "EUR"), "10.00 EUR")
    // → PASS Suma rotunda: 10.00, nu 10.0
    check("Zero", formatBalance(0, "RON"), "0.00 RON")
    // → PASS Zero
    check("Bani cu zero la final: 7.10", formatBalance(710, "USD"), "7.10 USD")
    // → PASS Bani cu zero la final: 7.10
    check("Suma mare", formatBalance(123456789, "RON"), "1234567.89 RON")
    // → PASS Suma mare
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 6/6 teste trecute
}
```

### A.4 Provocarea 4: Argumentele de Pornire pentru Fiecare Browser

```java
// Provocarea 4 – solutie (Java)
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
        String details = ok ? "" : " | asteptat: " + expected + ", primit: " + actual;
        System.out.println((ok ? "PASS " : "FAIL ") + name + details);
    }

    public static void main(String[] args) {
        check("Chrome: noul mod headless + dimensiunea ferestrei", headlessArgs("chrome"), List.of("--headless=new", "--window-size=1920,1080"));
        // → PASS Chrome: noul mod headless + dimensiunea ferestrei
        check("Edge foloseste acelasi motor ca Chrome", headlessArgs("edge"), List.of("--headless=new", "--window-size=1920,1080"));
        // → PASS Edge foloseste acelasi motor ca Chrome
        check("Firefox are propriul flag", headlessArgs("firefox"), List.of("-headless"));
        // → PASS Firefox are propriul flag
        check("Safari nu are argumente aici", headlessArgs("safari"), List.of());
        // → PASS Safari nu are argumente aici
        check("null -> lista goala, fara NullPointerException", headlessArgs(null), List.of());
        // → PASS null -> lista goala, fara NullPointerException
        System.out.println("Rezultat: " + passed + "/" + total + " teste trecute");
        // → Rezultat: 5/5 teste trecute
    }
}
```

```kotlin
// Provocarea 4 – solutie (Kotlin)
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
    val details = if (ok) "" else " | asteptat: $expected, primit: $actual"
    println((if (ok) "PASS " else "FAIL ") + name + details)
}

fun main() {
    check("Chrome: noul mod headless + dimensiunea ferestrei", headlessArgs("chrome"), listOf("--headless=new", "--window-size=1920,1080"))
    // → PASS Chrome: noul mod headless + dimensiunea ferestrei
    check("Edge foloseste acelasi motor ca Chrome", headlessArgs("edge"), listOf("--headless=new", "--window-size=1920,1080"))
    // → PASS Edge foloseste acelasi motor ca Chrome
    check("Firefox are propriul flag", headlessArgs("firefox"), listOf("-headless"))
    // → PASS Firefox are propriul flag
    check("Safari nu are argumente aici", headlessArgs("safari"), emptyList<Any?>())
    // → PASS Safari nu are argumente aici
    check("null -> lista goala, fara NullPointerException", headlessArgs(null), emptyList<Any?>())
    // → PASS null -> lista goala, fara NullPointerException
    println("Rezultat: $passed/$total teste trecute")
    // → Rezultat: 5/5 teste trecute
}
```

Felicitări! Ai terminat a patra sesiune. Acum știi să transformi conceptele aplicației testate în modele cu reguli clare: clase valide de la naștere, records și data classes care se compară corect în aserțiuni, interfețe care permit fakes, ierarhii `sealed` care nu lasă niciun caz netratat și value objects care își poartă unitatea de măsură. Știi și capcanele: cheile mutabile, singletonii cu stare, `equals` fără `hashCode` și parolele afișate de `toString`.

**În Sesiunea 5** trecem la **unit testing și aserțiuni cu JUnit 5 și Kotest**: vom scrie teste reale, cu ciclu de viață, aserțiuni fluente și teste parametrizate, peste exact modelele construite azi.
