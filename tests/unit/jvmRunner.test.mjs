import { describe, it, expect } from 'vitest'
import {
  transpileJavaToJs,
  transpileKotlinToJs,
  executeJvmCode,
  verifyJvmChallenge
} from '../../.vitepress/theme/jvmRunner.mjs'

describe('jvmRunner - In-Browser Java & Kotlin Execution Engine', () => {
  it('executes basic Java code and captures stdout', () => {
    const javaCode = `
      public class Main {
        public static void main(String[] args) {
          int count = 5;
          final String env = "staging";
          System.out.println("Testing on " + env + ": " + count + " items");
        }
      }
    `
    const res = executeJvmCode(javaCode, 'java')
    expect(res.error).toBeNull()
    expect(res.stdout).toBe('Testing on staging: 5 items')
  })

  it('executes basic Kotlin code with string templates and top-level fun', () => {
    const kotlinCode = `
      fun main() {
        val env = "staging"
        var count = 5
        println("Testing on $env: $count items")
      }
    `
    const res = executeJvmCode(kotlinCode, 'kotlin')
    expect(res.error).toBeNull()
    expect(res.stdout).toBe('Testing on staging: 5 items')
  })

  it('handles Kotlin range loops and Elvis operator', () => {
    const kotlinCode = `
      fun main() {
        val nullableHeader: String? = null
        val token = nullableHeader ?: "default-token"
        println(token)
        for (i in 1..3) {
          println("Step $i")
        }
      }
    `
    const res = executeJvmCode(kotlinCode, 'kotlin')
    expect(res.error).toBeNull()
    expect(res.stdout).toContain('default-token')
    expect(res.stdout).toContain('Step 1\nStep 2\nStep 3')
  })

  it('verifies a Java challenge with test cases', () => {
    const studentCode = `
      public class ResponseValidator {
        public static boolean isSuccessful(int statusCode) {
          return statusCode >= 200 && statusCode < 300;
        }
      }
    `
    const testCases = [
      { name: '200 OK is successful', call: 'isSuccessful(200)', expected: true },
      { name: '204 No Content is successful', call: 'isSuccessful(204)', expected: true },
      { name: '404 Not Found is not successful', call: 'isSuccessful(404)', expected: false },
      { name: '500 Server Error is not successful', call: 'isSuccessful(500)', expected: false }
    ]
    const report = verifyJvmChallenge({ code: studentCode, language: 'java', testCases })
    expect(report.allPassed).toBe(true)
    expect(report.passedCount).toBe(4)
  })

  it('verifies a Kotlin challenge with test cases', () => {
    const studentCode = `
      fun isSuccessful(statusCode: Int): Boolean {
        return statusCode in 200..299
      }
    `
    const testCases = [
      { name: '200 OK is successful', call: 'isSuccessful(200)', expected: true },
      { name: '201 Created is successful', call: 'isSuccessful(201)', expected: true },
      { name: '400 Bad Request is not successful', call: 'isSuccessful(400)', expected: false }
    ]
    const report = verifyJvmChallenge({ code: studentCode, language: 'kotlin', testCases })
    expect(report.allPassed).toBe(true)
    expect(report.passedCount).toBe(3)
  })

  it('runs comparison between Java and Kotlin producing equivalent results', () => {
    const javaCode = `
      public class Main {
        public static void main(String[] args) {
          int sum = 0;
          for (int i = 1; i <= 5; i++) {
            sum = sum + i;
          }
          System.out.println("Sum: " + sum);
        }
      }
    `
    const kotlinCode = `
      fun main() {
        var sum = 0
        for (i in 1..5) {
          sum = sum + i
        }
        println("Sum: $sum")
      }
    `
    const javaRes = executeJvmCode(javaCode, 'java')
    const kotlinRes = executeJvmCode(kotlinCode, 'kotlin')

    expect(javaRes.error).toBeNull()
    expect(kotlinRes.error).toBeNull()
    expect(javaRes.stdout).toBe('Sum: 15')
    expect(kotlinRes.stdout).toBe('Sum: 15')
    expect(javaRes.stdout).toBe(kotlinRes.stdout)
  })

  it('filters and transforms collections in Java with streams and Kotlin with lambdas', () => {
    const javaCode = `
      public class StreamTest {
        public static void main(String[] args) {
          final List<String> tests = List.of("login_test", "checkout_failed", "api_failed");
          final List<String> failed = tests.stream()
            .filter(t -> t.contains("failed"))
            .toList();
          System.out.println("Failed count: " + failed.size());
        }
      }
    `
    const kotlinCode = `
      fun main() {
        val tests = listOf("login_test", "checkout_failed", "api_failed")
        val failed = tests.filter { it.contains("failed") }
        println("Failed count: \${failed.size}")
      }
    `
    const jRes = executeJvmCode(javaCode, 'java')
    const kRes = executeJvmCode(kotlinCode, 'kotlin')
    expect(jRes.error).toBeNull()
    expect(kRes.error).toBeNull()
    expect(jRes.stdout).toBe('Failed count: 2')
    expect(kRes.stdout).toBe('Failed count: 2')
  })

  it('verifies Session 2 Challenge 1 (filter problematic tests) in Java and Kotlin', () => {
    const javaCode = `
      public class TestFilter {
        public static List<String> getProblematicTests(List<String> testResults) {
          return testResults.stream()
            .filter(t -> t.contains("FAIL") || t.contains("FLAKY"))
            .toList();
        }
      }
    `
    const kotlinCode = `
      fun getProblematicTests(testResults: List<String>): List<String> {
        return testResults.filter { it.contains("FAIL") || it.contains("FLAKY") }
      }
    `
    const testCases = [
      {
        name: 'Filters FAIL and FLAKY',
        call: 'getProblematicTests(["LOGIN_PASS", "PAYMENT_FAIL", "CART_FLAKY", "PROFILE_PASS"])',
        expected: ["PAYMENT_FAIL", "CART_FLAKY"]
      },
      {
        name: 'Empty on all pass',
        call: 'getProblematicTests(["T1_PASS", "T2_PASS"])',
        expected: []
      }
    ]

    const jReport = verifyJvmChallenge({ code: javaCode, language: 'java', testCases })
    const kReport = verifyJvmChallenge({ code: kotlinCode, language: 'kotlin', testCases })

    expect(jReport.allPassed).toBe(true)
    expect(jReport.passedCount).toBe(2)
    expect(kReport.allPassed).toBe(true)
    expect(kReport.passedCount).toBe(2)
  })

  it('preserves // inside string literals (URLs) when stripping comments (Fix 3)', () => {
    const javaCode = `
      public class HostResolver {
        // Real comment
        public static String getUrl() {
          return "https://apps.qualiadept.eu/api"; // trailing comment
        }
      }
    `
    const kotlinCode = `
      // Real comment
      fun getUrl(): String {
        return "https://apps.qualiadept.eu/api" // trailing comment
      }
    `
    const testCases = [{ name: 'URL preserved', call: 'getUrl()', expected: 'https://apps.qualiadept.eu/api' }]
    expect(verifyJvmChallenge({ code: javaCode, language: 'java', testCases }).allPassed).toBe(true)
    expect(verifyJvmChallenge({ code: kotlinCode, language: 'kotlin', testCases }).allPassed).toBe(true)
  })

  it('supports stream().sorted() and Kotlin uppercase()/lowercase() polyfills (Fix 2)', () => {
    const javaCode = `
      import java.util.List;
      public class TagNormalizer {
        public static List<String> normalize(List<String> tags) {
          return tags.stream().map(t -> t.toUpperCase()).distinct().sorted().toList();
        }
      }
    `
    const kotlinCode = `
      fun normalize(tags: List<String>): List<String> {
        return tags.map { it.uppercase() }.distinct()
      }
    `
    const jReport = verifyJvmChallenge({
      code: javaCode,
      language: 'java',
      testCases: [{ name: 'sorted & distinct', call: 'normalize(["ui", "api", "ui"])', expected: ['API', 'UI'] }]
    })
    const kReport = verifyJvmChallenge({
      code: kotlinCode,
      language: 'kotlin',
      testCases: [{ name: 'uppercase & distinct', call: 'normalize(["ui", "api", "ui"])', expected: ['UI', 'API'] }]
    })
    expect(jReport.allPassed).toBe(true)
    expect(kReport.allPassed).toBe(true)
  })

  it('verifies all 40 RO and 40 EN interactive challenges across Sessions 1-8 pass in both Java and Kotlin', async () => {
    const fs = await import('node:fs')
    const path = await import('node:path')
    const root = path.resolve(process.cwd())

    let totalVerified = 0
    for (const lang of ['ro', 'en']) {
      for (let n = 1; n <= 8; n++) {
        const mdPath = path.join(root, lang, 'sessions', 'java-kotlin-for-testing', `session-${n}.md`)
        const md = fs.readFileSync(mdPath, 'utf-8')
        const scriptMatch = md.match(/^<script\s+setup>\s*\n([\s\S]*?)\n<\/script>/m)
        expect(scriptMatch, `Missing <script setup> in ${lang}/session-${n}.md`).not.toBeNull()

        const constNames = [...scriptMatch[1].matchAll(/^const\s+([a-zA-Z0-9_]+)\s*=/gm)].map(m => m[1])
        const scope = new Function(`${scriptMatch[1]}\nreturn { ${constNames.join(', ')} };`)()

        const tagRegex = /<JavaKotlinCompiler\b([\s\S]*?)\/>/g
        let m
        while ((m = tagRegex.exec(md)) !== null) {
          const attrs = m[1]
          const id = attrs.match(/challenge-id="([^"]+)"/)?.[1]
          const initJ = scope[attrs.match(/:initial-java="([^"]+)"/)?.[1]]
          const initK = scope[attrs.match(/:initial-kotlin="([^"]+)"/)?.[1]]
          const solJ = scope[attrs.match(/:java-solution="([^"]+)"/)?.[1]]
          const solK = scope[attrs.match(/:kotlin-solution="([^"]+)"/)?.[1]]
          const tests = scope[attrs.match(/:test-cases="([^"]+)"/)?.[1]]

          expect(id).toBeTruthy()
          expect(Array.isArray(tests) && tests.length > 0, `Empty tests for ${lang}/${id}`).toBe(true)

          const jSolReport = verifyJvmChallenge({ code: solJ, language: 'java', testCases: tests })
          expect(jSolReport.allPassed, `Java solution failed for ${lang}/${id}: ${JSON.stringify(jSolReport.tests.filter(t => !t.passed))}`).toBe(true)

          const kSolReport = verifyJvmChallenge({ code: solK, language: 'kotlin', testCases: tests })
          expect(kSolReport.allPassed, `Kotlin solution failed for ${lang}/${id}: ${JSON.stringify(kSolReport.tests.filter(t => !t.passed))}`).toBe(true)

          const jRun = executeJvmCode(initJ, 'java')
          expect(jRun.error, `Java starter errored for ${lang}/${id}: ${jRun.error}`).toBeNull()

          const kRun = executeJvmCode(initK, 'kotlin')
          expect(kRun.error, `Kotlin starter errored for ${lang}/${id}: ${kRun.error}`).toBeNull()

          totalVerified++
        }
      }
    }
    expect(totalVerified).toBe(80)
  })
})

