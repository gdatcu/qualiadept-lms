#!/usr/bin/env node
/**
 * L-2 (2 Jan 2027): one automatic retry of the Layer 5 Appium suite, only for a known
 * emulator/driver error. scripts/run-appium-ci.sh runs the whole suite once; when that attempt
 * failed it asks this script whether a second (and last) attempt is allowed. Retry only when ALL hold:
 *   1. it was the first attempt (MAX_ATTEMPTS = 2: the retry's own result is final);
 *   2. the attempt's output shows no sign that a test itself failed (an assertion, an element or page
 *      that never showed up): a real test failure is never retried, even next to an emulator error;
 *   3. the output, or the emulator's state right after the attempt, shows one of the known
 *      emulator/driver errors below (the handoff note's "Known CI flakes": the WebView context not
 *      found after the app process died in runs #300 and #305, the emulator going offline, the
 *      UiAutomator2 driver crashing).
 * Anything else, including an unknown error, a missing log or a crash of this script, means
 * "no retry": the job fails with the first attempt's exit code, exactly as before L-2.
 * CLI: exit code 0 means "retry"; any other exit code means "no retry" (fail-closed). The reason is
 * printed on stdout in both cases, and run-appium-ci.sh shows it in the log and the job summary.
 */
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'

export const MAX_ATTEMPTS = 2

// Known emulator/driver errors. None of them can come from a test assertion.
export const EMULATOR_DRIVER_ERRORS = [
  // tests/appium/app.e2e.mjs switchToWebView: no live WebView within its bounded wait
  // ("WebView context not found", runs #300 and #305)
  { id: 'webview-context-not-found', re: /Expected WebView context \(WEBVIEW_[^)]*\) to become available/ },
  { id: 'no-such-context', re: /No such context found/ },
  // the app process died during its launch (runs #300 and #305)
  { id: 'app-process-died', re: /Failed to get PID for the following process/ },
  { id: 'device-offline', re: /\bdevice offline\b|device '?emulator-\d+'? not found|no devices\/emulators found|Could not find a connected Android device/i },
  { id: 'uiautomator2-crashed', re: /instrumentation process is not running|UiAutomator2 server is not (running|listening)|cannot be proxied to UiAutomator2 server/i }
]

// Signs that a test itself failed. Any of them means no retry.
export const TEST_FAILURE_SIGNS = [
  { id: 'assertion', re: /AssertionError|ERR_ASSERTION/ },
  { id: 'element-wait', re: /still not (displayed|existing|clickable|enabled|selected)/ },
  { id: 'page-wait', re: /Expected WebView URL to reach/ }
]

const matches = (list, text) => list.filter((p) => p.re.test(text)).map((p) => p.id)

/**
 * Pure decision. f = { attempt, exitCode, testLog, deviceState }.
 * deviceState is what `adb get-state` printed right after the attempt ('device' when the emulator
 * is reachable). Returns { action: 'pass' | 'retry' | 'fail', reason, emulatorErrors, testFailures }.
 */
export function decideAppiumRetry(f) {
  const attempt = Number(f && f.attempt)
  const exitCode = Number(f && f.exitCode)
  const testLog = typeof (f && f.testLog) === 'string' ? f.testLog : ''
  const deviceState = String((f && f.deviceState) || '').trim()
  const result = (action, reason, extra = {}) => ({ action, reason, emulatorErrors: [], testFailures: [], ...extra })

  if (!Number.isInteger(attempt) || attempt < 1) return result('fail', 'unknown attempt number')
  if (!Number.isInteger(exitCode)) return result('fail', 'unknown exit code')
  if (exitCode === 0) return result('pass', `the suite passed on attempt ${attempt}`)
  if (attempt >= MAX_ATTEMPTS) return result('fail', `attempt ${attempt}/${MAX_ATTEMPTS} failed too: no further attempt`)
  if (!testLog.trim()) return result('fail', 'no test output to check')

  const testFailures = matches(TEST_FAILURE_SIGNS, testLog)
  const emulatorErrors = matches(EMULATOR_DRIVER_ERRORS, testLog)
  if (deviceState !== 'device') emulatorErrors.push(`emulator not reachable after the attempt (adb: ${deviceState || 'no answer'})`)
  const extra = { emulatorErrors, testFailures }

  if (testFailures.length) return result('fail', `a test failed (${testFailures.join(', ')}): never retried`, extra)
  if (!emulatorErrors.length) return result('fail', `exit code ${exitCode} without a known emulator/driver error: not retried`, extra)
  const timedOut = exitCode === 124 ? ', the attempt hit its time limit' : ''
  return result('retry', `known emulator/driver error on attempt ${attempt}/${MAX_ATTEMPTS} (${emulatorErrors.join(', ')}${timedOut})`, extra)
}

function parseArgs(argv) {
  const out = {}
  for (let i = 0; i < argv.length; i += 2) {
    const k = argv[i]
    if (!k || !k.startsWith('--') || i + 1 >= argv.length) throw new Error(`bad argument: ${k}`)
    out[k.slice(2)] = argv[i + 1]
  }
  return out
}

/** CLI: --attempt N --exit-code N --log <file> --device-state <adb get-state output>. */
export function run(argv) {
  const a = parseArgs(argv)
  let testLog = ''
  try {
    testLog = fs.readFileSync(a.log, 'utf8')
  } catch {
    testLog = ''
  }
  return decideAppiumRetry({ attempt: a.attempt, exitCode: a['exit-code'], testLog, deviceState: a['device-state'] })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let d
  try {
    d = run(process.argv.slice(2))
  } catch (err) {
    d = { action: 'fail', reason: `decision error: ${String((err && err.message) || err)}` }
  }
  console.log(d.reason)
  process.exit(d.action === 'retry' ? 0 : 1)
}
