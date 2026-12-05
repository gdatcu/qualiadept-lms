/**
 * QualiAdept LMS - In-Browser Client-Side JVM (Java & Kotlin) Execution Engine
 * Lightweight, zero-dependency, ultra-fast evaluator for testing fundamentals.
 * Executes Java and Kotlin syntax client-side in the browser:
 * - Java: classes, static methods, primitives, loops, conditionals, System.out.println, assertions
 * - Kotlin: fun main, top-level fun, val/var, string templates, when/if expressions, println, null safety
 */

/**
 * Strips comments from code
 */
function stripComments(code = '') {
  return code.replace(
    /("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,
    (m, str) => (str !== undefined ? str : '')
  )
}

/**
 * Transpiles simple Kotlin code into an executable JS sandbox script
 */
export function transpileKotlinToJs(kotlinCode = '') {
  let clean = stripComments(kotlinCode).trim()

  // Strip packages and imports
  clean = clean.replace(/^\s*package\s+[a-zA-Z0-9_.]+\s*;?/gm, '')
  clean = clean.replace(/^\s*import\s+[a-zA-Z0-9_.*]+\s*;?/gm, '')

  // Replace println & print
  clean = clean.replace(/\bprintln\s*\(/g, '__jvm_println(')
  clean = clean.replace(/\bprint\s*\(/g, '__jvm_print(')

  // Replace assertEquals & assertions
  clean = clean.replace(/\bassertEquals\s*\(/g, '__jvm_assert_equals(')
  clean = clean.replace(/\bassertTrue\s*\(/g, '__jvm_assert_true(')
  clean = clean.replace(/\bassertFalse\s*\(/g, '__jvm_assert_false(')
  clean = clean.replace(/\bassertNotNull\s*\(/g, '__jvm_assert_not_null(')

  // Transform Kotlin String templates: "Hello $name, status ${status.code}"
  clean = clean.replace(/"([^"\\]*(?:\\.[^"\\]*)*)"/g, (match) => {
    let s = match.slice(1, -1)
    if (!s.includes('$')) return match
    s = s.replace(/\$\{([^}]+)\}/g, '" + ($1) + "')
    s = s.replace(/\$([a-zA-Z_][a-zA-Z0-9_.]*)/g, '" + ($1) + "')
    return '("" + "' + s + '" + "")'
  })

  // 1. Transform Kotlin for loops FIRST (before generic range expressions):
  clean = clean.replace(/for\s*\(\s*([a-zA-Z_][a-zA-Z0-9_]*)\s+in\s+([0-9a-zA-Z_]+)\s*\.\.\s*([0-9a-zA-Z_]+)\s*\)/g, 'for (let $1 = $2; $1 <= $3; $1++)')
  clean = clean.replace(/for\s*\(\s*([a-zA-Z_][a-zA-Z0-9_]*)\s+in\s+([0-9a-zA-Z_]+)\s+until\s+([0-9a-zA-Z_]+)\s*\)/g, 'for (let $1 = $2; $1 < $3; $1++)')
  clean = clean.replace(/for\s*\(\s*([a-zA-Z_][a-zA-Z0-9_]*)\s+in\s+([^)]+)\)/g, 'for (const $1 of $2)')

  // 2. Transform Kotlin range checks in expressions: x in a..b -> (x >= a && x <= b)
  clean = clean.replace(/([a-zA-Z_][a-zA-Z0-9_.]*)\s+in\s+([0-9a-zA-Z_]+)\s*\.\.\s*([0-9a-zA-Z_]+)/g, '($1 >= $2 && $1 <= $3)')
  clean = clean.replace(/([a-zA-Z_][a-zA-Z0-9_.]*)\s+!in\s+([0-9a-zA-Z_]+)\s*\.\.\s*([0-9a-zA-Z_]+)/g, '($1 < $2 || $1 > $3)')

  // Transform Kotlin Elvis operator ?: -> ??
  clean = clean.replace(/\?\:/g, ' ?? ')

  // Transform Kotlin val & var to const / let
  clean = clean.replace(/\bval\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*(?::\s*[^=;\n]+)?\s*=/g, 'const $1 =')
  clean = clean.replace(/\bvar\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*(?::\s*[^=;\n]+)?\s*=/g, 'let $1 =')

  // Transform Kotlin function declarations:
  // fun add(a: Int, b: Int): Int = a + b  ->  function add(a, b) { return a + b; }
  clean = clean.replace(/fun\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([^)]*)\)\s*(?::\s*[^{=]+)?\s*=\s*([^;\n]+)/g, (m, name, params, body) => {
    const cleanParams = params.split(',').map(p => p.split(':')[0].trim()).filter(Boolean).join(', ')
    return `function ${name}(${cleanParams}) { return ${body.trim()}; }`
  })

  // fun add(a: Int, b: Int): Int { ... }  ->  function add(a, b) { ... }
  clean = clean.replace(/fun\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([^)]*)\)\s*(?::\s*[^{\n]+)?\s*\{/g, (m, name, params) => {
    const cleanParams = params.split(',').map(p => p.split(':')[0].trim()).filter(Boolean).join(', ')
    return `function ${name}(${cleanParams}) {`
  })

  // Transform listOf(...) -> __jvm_listOf(...)
  clean = clean.replace(/\blistOf\s*\(/g, '__jvm_listOf(')
  clean = clean.replace(/\bmutableListOf\s*\(/g, '__jvm_listOf(')
  clean = clean.replace(/\bsetOf\s*\(/g, '__jvm_setOf(')
  clean = clean.replace(/\bmutableSetOf\s*\(/g, '__jvm_setOf(')
  clean = clean.replace(/\bmapOf\s*\(/g, '__jvm_mapOf(')
  clean = clean.replace(/\bmutableMapOf\s*\(/g, '__jvm_mapOf(')

  // Transform Kotlin pair syntax: "key" to "value" -> ["key", "value"]
  clean = clean.replace(/([a-zA-Z0-9_"'`]+)\s+to\s+([a-zA-Z0-9_"'`]+)/g, '[$1, $2]')

  // Transform Kotlin collection trailing lambdas with 'it' or named param:
  clean = clean.replace(/\.filter\s*\{\s*it\b([^}]+)\}/g, '.filter(it => it$1)')
  clean = clean.replace(/\.map\s*\{\s*it\b([^}]+)\}/g, '.map(it => it$1)')
  clean = clean.replace(/\.filter\s*\{\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*->\s*([^}]+)\}/g, '.filter($1 => $2)')
  clean = clean.replace(/\.map\s*\{\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*->\s*([^}]+)\}/g, '.map($1 => $2)')

  // Transform Kotlin .size property to .length for arrays
  clean = clean.replace(/([a-zA-Z0-9_)]+)\.size\b(?!\s*\()/g, '$1.length')

  // Transform Kotlin data class: data class User(val name: String, val age: Int)
  clean = clean.replace(/data\s+class\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([^)]+)\)/g, (m, className, props) => {
    const propNames = props.split(',').map(p => {
      const match = p.trim().match(/(?:val|var)\s+([a-zA-Z0-9_]+)/)
      return match ? match[1] : p.split(':')[0].trim()
    })
    const assignments = propNames.map(p => `this.${p} = ${p};`).join(' ')
    return `class ${className} { constructor(${propNames.join(', ')}) { ${assignments} } toString() { return "${className}(" + ${propNames.map(p => `"${p}=" + this.${p}`).join(' + ", " + ')} + ")"; } }`
  })

  return clean
}

/**
 * Transpiles Java code into an executable JS sandbox script
 */
export function transpileJavaToJs(javaCode = '') {
  let clean = stripComments(javaCode).trim()

  // Strip packages and imports
  clean = clean.replace(/^\s*package\s+[a-zA-Z0-9_.]+\s*;?/gm, '')
  clean = clean.replace(/^\s*import\s+[a-zA-Z0-9_.*]+\s*;?/gm, '')

  // Replace System.out.println & print
  clean = clean.replace(/System\.out\.println\s*\(/g, '__jvm_println(')
  clean = clean.replace(/System\.out\.print\s*\(/g, '__jvm_print(')
  clean = clean.replace(/System\.out\.printf\s*\(/g, '__jvm_printf(')

  // Replace Assertions
  clean = clean.replace(/\bassertEquals\s*\(/g, '__jvm_assert_equals(')
  clean = clean.replace(/\bassertTrue\s*\(/g, '__jvm_assert_true(')
  clean = clean.replace(/\bassertFalse\s*\(/g, '__jvm_assert_false(')
  clean = clean.replace(/\bassertNotNull\s*\(/g, '__jvm_assert_not_null(')

  // List.of(...) / Arrays.asList(...) -> __jvm_listOf(...)
  clean = clean.replace(/List\.of\s*\(/g, '__jvm_listOf(')
  clean = clean.replace(/Arrays\.asList\s*\(/g, '__jvm_listOf(')
  clean = clean.replace(/Set\.of\s*\(/g, '__jvm_setOf(')
  clean = clean.replace(/Map\.of\s*\(/g, '__jvm_mapOf(')
  clean = clean.replace(/new\s+ArrayList\s*(?:<[^>]*>)?\s*\(\s*\)/g, '[]')
  clean = clean.replace(/new\s+HashSet\s*(?:<[^>]*>)?\s*\(\s*\)/g, 'new Set()')
  clean = clean.replace(/new\s+HashMap\s*(?:<[^>]*>)?\s*\(\s*\)/g, '{}')

  // Transform Java arrow lambdas: x -> x.something -> x => x.something
  clean = clean.replace(/\b([a-zA-Z_][a-zA-Z0-9_]*)\s*->\s*/g, '$1 => ')

  // Transform Java types in variable declarations
  clean = clean.replace(/\bfinal\s+(?:int|double|float|long|boolean|char|String|List(?:<[^>]+>)?|Map(?:<[^>]+>)?|var|[A-Z][a-zA-Z0-9_]*)\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*=/g, 'const $1 =')
  clean = clean.replace(/\b(?:int|double|float|long|boolean|char|String|List(?:<[^>]+>)?|Map(?:<[^>]+>)?|var)\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*=/g, 'let $1 =')

  // Transform Java for-each loop: for (String item : items) -> for (const item of items)
  clean = clean.replace(/for\s*\(\s*(?:final\s+)?[a-zA-Z0-9_<>\s]+\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*:\s*([^)]+)\)/g, 'for (const $1 of $2)')

  // Standard for loop: for (int i = 0; ...) -> for (let i = 0; ...)
  clean = clean.replace(/for\s*\(\s*int\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*=/g, 'for (let $1 =')

  // Replace String.length() -> .length (Java Strings)
  clean = clean.replace(/\.length\s*\(\s*\)/g, '.length')

  // Replace String::toUpperCase / String::toLowerCase method references
  clean = clean.replace(/String::toUpperCase/g, '(s => s.toUpperCase())')
  clean = clean.replace(/String::toLowerCase/g, '(s => s.toLowerCase())')

  // Replace public class / class declarations:
  clean = clean.replace(/\bpublic\s+class\s+([a-zA-Z0-9_]+)/g, 'class $1')

  // Convert static methods:
  clean = clean.replace(/(?:public|private|protected)?\s*static\s*(?:final)?\s*(?:void|int|double|float|long|boolean|char|String|[A-Z][a-zA-Z0-9_<>]*)\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([^)]*)\)\s*\{/g, (m, name, params) => {
    if (name === 'if' || name === 'for' || name === 'while' || name === 'switch') return m
    const cleanParams = params
      .split(',')
      .map(p => p.trim().split(/\s+/).pop())
      .filter(p => Boolean(p) && p !== 'String[]' && p !== 'args')
      .join(', ')
    return `static ${name}(${cleanParams}) {`
  })

  // Convert instance methods:
  clean = clean.replace(/(?:public|private|protected)?\s*(?:final)?\s*(?:void|int|double|float|long|boolean|char|String|[A-Z][a-zA-Z0-9_<>]*)\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([^)]*)\)\s*\{/g, (m, name, params) => {
    if (name === 'if' || name === 'for' || name === 'while' || name === 'switch' || name === 'class' || name === 'static') return m
    const cleanParams = params
      .split(',')
      .map(p => p.trim().split(/\s+/).pop())
      .filter(p => Boolean(p) && p !== 'String[]' && p !== 'args')
      .join(', ')
    return `${name}(${cleanParams}) {`
  })

  return clean
}

/**
 * Extracts class names and creates helper aliases so functions can be called either standalone or via ClassName.method()
 */
function createClassMethodAliases(code = '') {
  const aliases = []
  const classNames = [...code.matchAll(/\bclass\s+([a-zA-Z0-9_]+)\b/g)].map(m => m[1])
  const staticMethods = [...new Set([...code.matchAll(/\bstatic\s+([a-zA-Z0-9_]+)\s*\(/g)].map(m => m[1]))]
  for (const method of staticMethods) {
    if (method === 'main') continue
    const lookups = classNames.map(c => `(typeof ${c} !== 'undefined' && typeof ${c}.${method} === 'function' ? ${c}.${method}.bind(${c}) : null)`).join(' || ')
    if (lookups) {
      aliases.push(`const ${method} = ${lookups};`)
    }
  }
  return aliases.join('\n')
}

/**
 * Executes JVM code (either Java or Kotlin) inside a secure sandbox
 */
export function executeJvmCode(code = '', language = 'java') {
  const isKotlin = String(language).toLowerCase() === 'kotlin'
  const outputLines = []
  let currentLine = ''

  const __jvm_print = (val) => {
    currentLine += (val !== undefined && val !== null ? String(val) : String(val))
  }

  const __jvm_println = (val = '') => {
    outputLines.push(currentLine + (val !== undefined && val !== null ? String(val) : ''))
    currentLine = ''
  }

  const __jvm_printf = (format, ...args) => {
    let str = String(format)
    for (const a of args) {
      str = str.replace(/%[sdif]/, String(a))
    }
    currentLine += str
  }

  const __jvm_assert_equals = (expected, actual, msg) => {
    if (JSON.stringify(expected) !== JSON.stringify(actual)) {
      throw new Error(msg || `AssertionError: Expected [${expected}] but received [${actual}]`)
    }
  }

  const __jvm_assert_true = (actual, msg) => {
    if (!actual) throw new Error(msg || `AssertionError: Expected [true] but received [false]`)
  }

  const __jvm_assert_false = (actual, msg) => {
    if (actual) throw new Error(msg || `AssertionError: Expected [false] but received [true]`)
  }

  const __jvm_assert_not_null = (actual, msg) => {
    if (actual === null || actual === undefined) {
      throw new Error(msg || `AssertionError: Expected non-null value but received null`)
    }
  }

  const __jvm_listOf = (...args) => args
  const __jvm_setOf = (...args) => new Set(args)
  const __jvm_mapOf = (...args) => {
    if (args.length === 1 && Array.isArray(args[0]) && Array.isArray(args[0][0])) {
      return Object.fromEntries(args[0])
    }
    if (args.length > 0 && Array.isArray(args[0])) {
      return Object.fromEntries(args)
    }
    const m = {}
    for (let i = 0; i < args.length; i += 2) {
      m[args[i]] = args[i + 1]
    }
    return m
  }

  ensureJvmPrototypes()

  const startTime = performance.now()
  let returnValue = undefined
  let error = null

  try {
    const transpiled = isKotlin ? transpileKotlinToJs(code) : transpileJavaToJs(code)
    const aliases = isKotlin ? '' : createClassMethodAliases(transpiled)

    const declaredClasses = isKotlin ? [] : [...code.matchAll(/\b(?:class|public\s+class)\s+([a-zA-Z0-9_]+)\b/g)].map(m => m[1])

    const script = `
      "use strict";
      const Collectors = { toList: () => 'toList' };
      ${transpiled}
      ${aliases}

      if (typeof main === 'function') {
        return main();
      }
      ${isKotlin ? '' : `
        const __declaredClasses = ${JSON.stringify(declaredClasses)};
        for (const __c of __declaredClasses) {
          let __cls;
          try { __cls = eval(__c); } catch (_) {}
          if (typeof __cls === 'function' && typeof __cls.main === 'function') {
            return __cls.main();
          }
        }
      `}
    `

    const fn = new Function(
      '__jvm_print',
      '__jvm_println',
      '__jvm_printf',
      '__jvm_assert_equals',
      '__jvm_assert_true',
      '__jvm_assert_false',
      '__jvm_assert_not_null',
      '__jvm_listOf',
      '__jvm_setOf',
      '__jvm_mapOf',
      script
    )

    returnValue = fn(
      __jvm_print,
      __jvm_println,
      __jvm_printf,
      __jvm_assert_equals,
      __jvm_assert_true,
      __jvm_assert_false,
      __jvm_assert_not_null,
      __jvm_listOf,
      __jvm_setOf,
      __jvm_mapOf
    )

    if (currentLine) {
      outputLines.push(currentLine)
      currentLine = ''
    }
  } catch (err) {
    error = err.message || String(err)
  }

  const executionTimeMs = Math.round(performance.now() - startTime)

  return {
    language: isKotlin ? 'kotlin' : 'java',
    stdout: outputLines.join('\n'),
    error,
    returnValue,
    executionTimeMs
  }
}

function ensureJvmPrototypes() {
  if (!Array.prototype.stream) {
    Array.prototype.stream = function () {
      let list = [...this]
      const streamObj = {
        filter: (pred) => { list = list.filter(pred); return streamObj },
        map: (fn) => { list = list.map(fn); return streamObj },
        distinct: () => { list = [...new Set(list)]; return streamObj },
        sorted: () => { list = [...list].sort(); return streamObj },
        toList: () => list,
        collect: () => list,
        count: () => list.length,
        findFirst: () => ({
          orElse: (fb) => (list[0] !== undefined ? list[0] : fb),
          get: () => list[0]
        })
      }
      return streamObj
    }
  }
  if (!Array.prototype.distinct) {
    Array.prototype.distinct = function () { return [...new Set(this)] }
  }
  if (!Array.prototype.isEmpty) {
    Array.prototype.isEmpty = function () { return this.length === 0 }
  }
  if (!Array.prototype.size) {
    Array.prototype.size = function () { return this.length }
  }
  if (!Array.prototype.contains) {
    Array.prototype.contains = function (x) { return this.includes(x) }
  }
  if (!Set.prototype.contains) {
    Set.prototype.contains = function (x) { return this.has(x) }
  }
  if (!String.prototype.contains) {
    String.prototype.contains = function (x) { return this.includes(x) }
  }
  if (!String.prototype.equals) {
    String.prototype.equals = function (x) { return this === x }
  }
  if (!String.prototype.isEmpty) {
    String.prototype.isEmpty = function () { return this.length === 0 }
  }
  if (!String.prototype.uppercase) {
    String.prototype.uppercase = function () { return this.toUpperCase() }
  }
  if (!String.prototype.lowercase) {
    String.prototype.lowercase = function () { return this.toLowerCase() }
  }
}

/**
 * Runs automated assertion tests against a student solution
 */
export function verifyJvmChallenge({ code = '', language = 'java', testCases = [] }) {
  ensureJvmPrototypes()
  const isKotlin = String(language).toLowerCase() === 'kotlin'
  const startTime = performance.now()
  const results = []

  let transpiledBase = ''
  try {
    transpiledBase = isKotlin ? transpileKotlinToJs(code) : transpileJavaToJs(code)
  } catch (parseErr) {
    return {
      allPassed: false,
      passedCount: 0,
      totalCount: testCases.length,
      tests: testCases.map((tc, idx) => ({
        id: idx + 1,
        name: tc.name || `Test Case #${idx + 1}`,
        passed: false,
        error: `Compilation Error: ${parseErr.message}`
      })),
      durationMs: 0,
      error: parseErr.message
    }
  }

  const aliases = isKotlin ? '' : createClassMethodAliases(transpiledBase)

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i]
    let passed = false
    let actual = undefined
    let error = null

    try {
      const testCode = `
        "use strict";
        let __out = [];
        const __jvm_print = (v) => __out.push(v);
        const __jvm_println = (v) => __out.push(v);
        const __jvm_printf = () => {};
        const __jvm_assert_equals = (a, b) => { if (a !== b) throw new Error("Expected " + a + " but got " + b); };
        const __jvm_assert_true = (a) => { if (!a) throw new Error("Expected true"); };
        const __jvm_assert_false = (a) => { if (a) throw new Error("Expected false"); };
        const __jvm_assert_not_null = (a) => { if (a == null) throw new Error("Expected not null"); };
        const __jvm_listOf = (...args) => args
  const __jvm_setOf = (...args) => new Set(args);
        const __jvm_mapOf = (...args) => {
          if (args.length === 1 && Array.isArray(args[0]) && Array.isArray(args[0][0])) return Object.fromEntries(args[0]);
          if (args.length > 0 && Array.isArray(args[0])) return Object.fromEntries(args);
          const m = {};
          for (let i = 0; i < args.length; i += 2) m[args[i]] = args[i + 1];
          return m;
        };
        const Collectors = { toList: () => 'toList' };

        ${transpiledBase}
        ${aliases}

        return (function() {
          ${tc.testCode || `return ${tc.call};`}
        })();
      `

      const fn = new Function(testCode)
      actual = fn()

      if (tc.expected !== undefined) {
        if (typeof tc.expected === 'object') {
          passed = JSON.stringify(actual) === JSON.stringify(tc.expected)
        } else {
          passed = String(actual).trim() === String(tc.expected).trim()
        }
      } else {
        passed = true
      }
    } catch (testErr) {
      error = testErr.message || String(testErr)
      passed = false
    }

    results.push({
      id: i + 1,
      name: tc.name || `Case #${i + 1}`,
      call: tc.call || '',
      expected: tc.expected,
      actual,
      passed,
      error
    })
  }

  const durationMs = Math.round(performance.now() - startTime)
  const passedCount = results.filter(r => r.passed).length

  return {
    language: isKotlin ? 'kotlin' : 'java',
    allPassed: passedCount === testCases.length && testCases.length > 0,
    passedCount,
    totalCount: testCases.length,
    tests: results,
    durationMs,
    error: null,
    engine: 'simulator'
  }
}

// ============================================================================
// Phase 2: Real JVM Execution (Godbolt Java 21 + Kotlin Playground 2.0.21)
// with Hybrid Smart Escalation & Automatic Offline Simulator Fallback
// ============================================================================

const GODBOLT_JAVA_URL = 'https://godbolt.org/api/compiler/java2100/compile'
const KOTLIN_PLAYGROUND_URL = 'https://api.kotlinlang.org/api/2.0.21/compiler/run'

function decodeXmlEntities(str = '') {
  return String(str)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
}

async function fetchWithTimeout(url, options, timeoutMs, fetchImpl) {
  const fn = fetchImpl || (typeof globalThis !== 'undefined' ? globalThis.fetch : null)
  if (typeof fn !== 'function') {
    throw new Error('Fetch API is not available in this environment')
  }
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null
  try {
    const res = await fn(url, controller ? { ...options, signal: controller.signal } : options)
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText || ''}`.trim())
    }
    return await res.json()
  } finally {
    if (timer) clearTimeout(timer)
  }
}

function normalizeJavaForGodbolt(javaCode = '') {
  return javaCode.replace(/\bpublic\s+(class|interface|record|enum)\s+/g, '$1 ')
}

function stripTopLevelKotlinMain(kotlinCode = '') {
  const match = kotlinCode.match(/\bfun\s+main\s*\([^)]*\)\s*\{/)
  if (!match) return kotlinCode
  const start = match.index
  let depth = 0
  let i = start + match[0].length - 1
  for (; i < kotlinCode.length; i++) {
    if (kotlinCode[i] === '{') depth++
    else if (kotlinCode[i] === '}') {
      depth--
      if (depth === 0) {
        return kotlinCode.slice(0, start) + kotlinCode.slice(i + 1)
      }
    }
  }
  return kotlinCode
}

function convertJsCallToJvmCall(call = '', isKotlin = false, javaClassName = '') {
  // Replace JS array literals [...] with Java List.of(...) or Kotlin listOf(...) / emptyList()
  let converted = String(call).replace(/\[([^\[\]]*)\]/g, (m, inner) => {
    const trimmed = inner.trim()
    if (!trimmed) {
      return isKotlin ? 'emptyList()' : 'java.util.List.of()'
    }
    return isKotlin ? `listOf(${trimmed})` : `java.util.List.of(${trimmed})`
  })

  if (!isKotlin && javaClassName) {
    const fnMatch = converted.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/)
    if (fnMatch) {
      converted = `${javaClassName}.${converted}`
    }
  }
  return converted
}

/**
 * Executes Java 21 (Godbolt) or Kotlin 2.0.21 (Kotlin Playground) on a real JVM
 */
export async function executeJvmCodeReal(code = '', language = 'java', { timeoutMs = 15000, fetchImpl } = {}) {
  const isKotlin = String(language).toLowerCase() === 'kotlin'
  const startTime = performance.now()

  try {
    if (!isKotlin) {
      const source = normalizeJavaForGodbolt(code)
      const data = await fetchWithTimeout(
        GODBOLT_JAVA_URL,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            source,
            options: {
              userArguments: '',
              executeParameters: { args: [], stdin: '' },
              compilerOptions: { executorRequest: true },
              filters: { execute: true },
              tools: [],
              libraries: []
            },
            lang: 'java',
            allowStoreCodeDebug: false
          })
        },
        timeoutMs,
        fetchImpl
      )

      const stdout = (data.stdout || []).map((l) => l.text).join('\n')
      const runErr = (data.stderr || []).map((l) => l.text).join('\n')
      const buildErr = (data.buildResult?.stderr || []).map((l) => l.text).join('\n')
      const error = (data.code !== 0 || buildErr || runErr) ? (buildErr || runErr || `Exit code ${data.code}`).trim() : null

      return {
        language: 'java',
        stdout,
        error,
        returnValue: undefined,
        executionTimeMs: Math.round(performance.now() - startTime),
        engine: 'real-jvm',
        networkError: false
      }
    } else {
      const data = await fetchWithTimeout(
        KOTLIN_PLAYGROUND_URL,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            args: '',
            files: [{ name: 'File.kt', text: code, publicId: '' }],
            confType: 'java'
          })
        },
        timeoutMs,
        fetchImpl
      )

      const outMatches = [...String(data.text || '').matchAll(/<outStream>([\s\S]*?)<\/outStream>/g)]
      const stdout = outMatches.map((m) => decodeXmlEntities(m[1])).join('').replace(/\r?\n$/, '')
      const fileErrors = (data.errors?.['File.kt'] || [])
        .filter((e) => e.severity === 'ERROR')
        .map((e) => e.message)
      const excMsg = data.exception ? `${data.exception.fullName || 'Exception'}: ${data.exception.message || ''}` : ''
      const errText = [...fileErrors, excMsg].filter(Boolean).join('\n')

      return {
        language: 'kotlin',
        stdout,
        error: errText || null,
        returnValue: undefined,
        executionTimeMs: Math.round(performance.now() - startTime),
        engine: 'real-jvm',
        networkError: false
      }
    }
  } catch (err) {
    return {
      language: isKotlin ? 'kotlin' : 'java',
      stdout: '',
      error: err.name === 'AbortError' ? `Real JVM timeout (${timeoutMs}ms)` : (err.message || String(err)),
      returnValue: undefined,
      executionTimeMs: Math.round(performance.now() - startTime),
      engine: 'real-jvm',
      networkError: true
    }
  }
}

function buildRealJvmVerificationSource(code = '', language = 'java', testCases = []) {
  const isKotlin = String(language).toLowerCase() === 'kotlin'
  if (!isKotlin) {
    const classMatch = code.match(/\b(?:public\s+)?class\s+([a-zA-Z0-9_]+)\b/)
    const studentClass = classMatch ? classMatch[1] : 'Solution'
    const studentImports = [...code.matchAll(/^\s*import\s+[^;]+;/gm)].map((m) => m[0].trim())
    const studentWithoutImports = code
      .replace(/^\s*package\s+[^;]+;/gm, '')
      .replace(/^\s*import\s+[^;]+;/gm, '')
      .trim()
    const normalizedStudent = normalizeJavaForGodbolt(studentWithoutImports).replace(
      new RegExp(`\\bclass\\s+Main\\b`),
      'class __QaStudentMain'
    )
    const targetClass = studentClass === 'Main' ? '__QaStudentMain' : studentClass
    const calls = testCases.map((tc, idx) => {
      const expr = convertJsCallToJvmCall(tc.call || '', false, targetClass)
      return `        try { Object __r = ${expr}; System.out.println("__QA_TC__${idx}__OK__" + __qaJson(__r)); } catch (Throwable __e) { System.out.println("__QA_TC__${idx}__ERR__" + __e.getMessage()); }`
    }).join('\n')

    const allImports = [...new Set(['import java.util.*;', ...studentImports])].join('\n')
    return `${allImports}
class Main {
    static String __qaJson(Object o) {
        if (o == null) return "null";
        if (o instanceof String s) return "\\"" + s.replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"").replace("\\n", "\\\\n") + "\\"";
        if (o instanceof Boolean || o instanceof Number) return String.valueOf(o);
        if (o instanceof Iterable<?> it) {
            StringBuilder sb = new StringBuilder("[");
            boolean first = true;
            for (Object x : it) {
                if (!first) sb.append(",");
                sb.append(__qaJson(x));
                first = false;
            }
            return sb.append("]").toString();
        }
        return "\\"" + String.valueOf(o).replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"") + "\\"";
    }
    public static void main(String[] args) {
${calls}
    }
}
${normalizedStudent}`
  }

  const stripped = stripTopLevelKotlinMain(code)
  const calls = testCases.map((tc, idx) => {
    const expr = convertJsCallToJvmCall(tc.call || '', true, '')
    return `    try { val __r: Any? = ${expr}; println("__QA_TC__${idx}__OK__" + __qaJson(__r)) } catch (__e: Throwable) { println("__QA_TC__${idx}__ERR__" + (__e.message ?: __e.toString())) }`
  }).join('\n')

  return `${stripped}

fun __qaJson(o: Any?): String = when (o) {
    null -> "null"
    is String -> "\\"" + o.replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"").replace("\\n", "\\\\n") + "\\""
    is Boolean, is Number -> o.toString()
    is Iterable<*> -> o.joinToString(",", "[", "]") { __qaJson(it) }
    else -> "\\"" + o.toString().replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"") + "\\""
}

fun main() {
${calls}
}`
}

/**
 * Verifies a challenge on a real JVM (Godbolt Java 21 / Kotlin Playground 2.0.21) in a single request
 */
export async function verifyJvmChallengeReal({ code = '', language = 'java', testCases = [], timeoutMs = 15000, fetchImpl }) {
  const isKotlin = String(language).toLowerCase() === 'kotlin'
  const harness = buildRealJvmVerificationSource(code, language, testCases)
  const execRes = await executeJvmCodeReal(harness, language, { timeoutMs, fetchImpl })

  if (execRes.networkError) {
    return {
      language: isKotlin ? 'kotlin' : 'java',
      allPassed: false,
      passedCount: 0,
      totalCount: testCases.length,
      tests: [],
      durationMs: execRes.executionTimeMs,
      error: execRes.error,
      engine: 'real-jvm',
      networkError: true
    }
  }

  if (execRes.error && !execRes.stdout.includes('__QA_TC__')) {
    return {
      language: isKotlin ? 'kotlin' : 'java',
      allPassed: false,
      passedCount: 0,
      totalCount: testCases.length,
      tests: testCases.map((tc, idx) => ({
        id: idx + 1,
        name: tc.name || `Case #${idx + 1}`,
        call: tc.call || '',
        expected: tc.expected,
        actual: undefined,
        passed: false,
        error: execRes.error
      })),
      durationMs: execRes.executionTimeMs,
      error: execRes.error,
      engine: 'real-jvm',
      networkError: false
    }
  }

  const parsedByIdx = new Map()
  for (const line of execRes.stdout.split(/\r?\n/)) {
    const okM = line.match(/^__QA_TC__(\d+)__OK__(.*)$/)
    if (okM) {
      let val = okM[2]
      try { val = JSON.parse(val) } catch (_) {}
      parsedByIdx.set(Number(okM[1]), { actual: val, error: null })
      continue
    }
    const errM = line.match(/^__QA_TC__(\d+)__ERR__(.*)$/)
    if (errM) {
      parsedByIdx.set(Number(errM[1]), { actual: undefined, error: errM[2] })
    }
  }

  const results = testCases.map((tc, idx) => {
    const entry = parsedByIdx.get(idx) || { actual: undefined, error: 'No output captured for test case' }
    let passed = false
    if (!entry.error) {
      if (tc.expected !== undefined) {
        if (typeof tc.expected === 'object') {
          passed = JSON.stringify(entry.actual) === JSON.stringify(tc.expected)
        } else {
          passed = String(entry.actual).trim() === String(tc.expected).trim()
        }
      } else {
        passed = true
      }
    }
    return {
      id: idx + 1,
      name: tc.name || `Case #${idx + 1}`,
      call: tc.call || '',
      expected: tc.expected,
      actual: entry.actual,
      passed,
      error: entry.error
    }
  })

  const passedCount = results.filter((r) => r.passed).length
  return {
    language: isKotlin ? 'kotlin' : 'java',
    allPassed: passedCount === testCases.length && testCases.length > 0,
    passedCount,
    totalCount: testCases.length,
    tests: results,
    durationMs: execRes.executionTimeMs,
    error: null,
    engine: 'real-jvm',
    networkError: false
  }
}

/**
 * Hybrid Smart execution:
 * - mode === 'local': simulator only
 * - mode === 'real': real JVM with automatic offline/timeout fallback to simulator
 * - mode === 'auto': instant local simulator first; escalates to real JVM only if simulator hits an error
 */
export async function executeJvmCodeHybrid(code = '', language = 'java', { mode = 'auto', timeoutMs = 15000, fetchImpl } = {}) {
  if (mode === 'local') {
    return { ...executeJvmCode(code, language), engine: 'simulator' }
  }

  if (mode === 'real') {
    const realRes = await executeJvmCodeReal(code, language, { timeoutMs, fetchImpl })
    if (!realRes.networkError) return realRes
    const fallback = executeJvmCode(code, language)
    return { ...fallback, engine: 'simulator-fallback', fallbackReason: realRes.error }
  }

  // Hybrid Smart ('auto'): fast local first (~10ms), escalate to Real JVM on syntax/runtime error
  const localRes = executeJvmCode(code, language)
  if (!localRes.error) {
    return { ...localRes, engine: 'simulator' }
  }

  const realRes = await executeJvmCodeReal(code, language, { timeoutMs, fetchImpl })
  if (!realRes.networkError) {
    return realRes
  }
  return { ...localRes, engine: 'simulator-fallback', fallbackReason: realRes.error }
}

/**
 * Hybrid Smart challenge verification:
 * - mode === 'local': simulator only
 * - mode === 'real': real JVM with automatic offline/timeout fallback to simulator
 * - mode === 'auto': instant local simulator first; escalates to real JVM if any test hits a compile/runtime error
 */
export async function verifyJvmChallengeHybrid({ code = '', language = 'java', testCases = [], mode = 'auto', timeoutMs = 15000, fetchImpl }) {
  if (mode === 'local') {
    return verifyJvmChallenge({ code, language, testCases })
  }

  if (mode === 'real') {
    const realReport = await verifyJvmChallengeReal({ code, language, testCases, timeoutMs, fetchImpl })
    if (!realReport.networkError) return realReport
    const fallback = verifyJvmChallenge({ code, language, testCases })
    return { ...fallback, engine: 'simulator-fallback', fallbackReason: realReport.error }
  }

  // Hybrid Smart ('auto')
  const localReport = verifyJvmChallenge({ code, language, testCases })
  const hasRuntimeOrCompileError = Boolean(localReport.error) || localReport.tests.some((t) => Boolean(t.error))
  if (!hasRuntimeOrCompileError) {
    return localReport
  }

  const realReport = await verifyJvmChallengeReal({ code, language, testCases, timeoutMs, fetchImpl })
  if (!realReport.networkError) {
    return realReport
  }
  return { ...localReport, engine: 'simulator-fallback', fallbackReason: realReport.error }
}
