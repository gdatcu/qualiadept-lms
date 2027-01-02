// @vitest-environment node
// L-2 (2 Jan 2027): the Layer 5 Appium suite gets ONE second attempt, and only when the first one
// failed on a known emulator/driver error and no test itself failed. These tests pin every rule of
// scripts/appium-retry-decision.mjs, with the real output of the failed attempts of runs #300/#305
// ("WebView context not found" after the app process died) and the signs of a real test failure.
import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import {
  decideAppiumRetry,
  run,
  MAX_ATTEMPTS,
  EMULATOR_DRIVER_ERRORS,
  TEST_FAILURE_SIGNS
} from '../../scripts/appium-retry-decision.mjs'

// The failed first attempt of run #305 (27 Dec 2026), shortened: the app process died during its
// first launch, so the WebView context was never found
const RUN_305 = [
  '[0-0] WARN webdriver: WebDriverError: unknown error: Failed to get PID for the following process: eu.qualiadept.lms when running "context" with method "POST"',
  '[0-0] ERROR webdriver: WebDriverError: No such context found. when running "context" with method "POST" and args "{"name":"WEBVIEW_eu.qualiadept.lms"}"',
  '[app-debug.apk Android #0-0]    ✖ launches QualiAdept in WebView, renders courses, and hides web-only APK download banner',
  '[app-debug.apk Android #0-0]    ✖ persists local learning progress across full native app terminateApp + activateApp lifecycle',
  '[app-debug.apk Android #0-0] 2 failing (38.9s)',
  '[app-debug.apk Android #0-0] Error: Expected WebView context (WEBVIEW_eu.qualiadept.lms) to become available within 60 s; last error: No such context found.; app restarted 2 time(s)',
  'Spec Files:\t 0 passed, 1 failed, 1 total (100% completed) in 00:01:01'
].join('\n')

const ASSERTION = [
  '[app-debug.apk Android #0-0]    ✖ launches QualiAdept in WebView, renders courses, and hides web-only APK download banner',
  '[app-debug.apk Android #0-0] AssertionError [ERR_ASSERTION]: APK download banner should be hidden inside the native Android app',
  'Spec Files:\t 0 passed, 1 failed, 1 total (100% completed) in 00:00:51'
].join('\n')

const first = (testLog, extra = {}) => decideAppiumRetry({ attempt: 1, exitCode: 1, testLog, deviceState: 'device', ...extra })

describe('Appium retry decision: one second attempt, only on a known emulator/driver error', () => {
  it('allows two attempts in all', () => {
    expect(MAX_ATTEMPTS).toBe(2)
  })

  it('never retries a passing attempt', () => {
    const d = decideAppiumRetry({ attempt: 1, exitCode: 0, testLog: RUN_305, deviceState: 'device' })
    expect(d.action).toBe('pass')
  })

  it('retries the "WebView context not found" failure of runs #300 and #305', () => {
    const d = first(RUN_305)
    expect(d.action).toBe('retry')
    expect(d.emulatorErrors).toEqual(['webview-context-not-found', 'no-such-context', 'app-process-died'])
    expect(d.testFailures).toEqual([])
    expect(d.reason).toContain('attempt 1/2')
  })

  it('never retries the second attempt, whatever the error', () => {
    const d = decideAppiumRetry({ attempt: 2, exitCode: 1, testLog: RUN_305, deviceState: 'offline' })
    expect(d.action).toBe('fail')
    expect(d.reason).toContain('no further attempt')
  })

  it('never retries an assertion failure', () => {
    expect(first(ASSERTION).action).toBe('fail')
  })

  it('never retries a failed test, even next to an emulator error', () => {
    const d = first(RUN_305 + '\n' + ASSERTION, { deviceState: 'error: device offline' })
    expect(d.action).toBe('fail')
    expect(d.testFailures).toEqual(['assertion'])
    expect(d.reason).toContain('never retried')
  })

  it('never retries an element or page that did not show up (the app, not the emulator)', () => {
    for (const log of [
      'Error: element ("//h1[@data-testid=\\"home-hero-title\\"]") still not displayed after 25000ms',
      'Error: element ("//h3[contains(@class, \\"course-title\\")]") still not existing after 15000ms',
      'Error: Expected WebView URL to reach /ro/ or /en/'
    ]) {
      const d = first(log + '\nNo such context found.')
      expect(d.action, log).toBe('fail')
      expect(d.testFailures.length, log).toBe(1)
    }
  })

  it('never retries an unknown error', () => {
    const d = first("TypeError: Cannot read properties of undefined (reading 'map')\n    at Context.<anonymous> (app.e2e.mjs:40:5)")
    expect(d.action).toBe('fail')
    expect(d.reason).toContain('without a known emulator/driver error')
  })

  it('retries when the emulator went offline, also when the attempt hit its time limit', () => {
    const quiet = '[app-debug.apk Android #0-0]    ✓ launches QualiAdept in WebView, renders courses, and hides web-only APK download banner'
    const d = decideAppiumRetry({ attempt: 1, exitCode: 124, testLog: quiet, deviceState: 'error: device offline' })
    expect(d.action).toBe('retry')
    expect(d.emulatorErrors).toEqual(['emulator not reachable after the attempt (adb: error: device offline)'])
    expect(d.reason).toContain('time limit')
    expect(first('adb: device offline').action).toBe('retry')
    expect(first("error: device 'emulator-5554' not found").action).toBe('retry')
  })

  it('retries a crashed UiAutomator2 driver', () => {
    const log = 'WebDriverError: The instrumentation process is not running (probably crashed)'
    expect(first(log).action).toBe('retry')
    expect(first(log).emulatorErrors).toEqual(['uiautomator2-crashed'])
  })

  it('does not count a timed-out attempt as an emulator error by itself', () => {
    expect(decideAppiumRetry({ attempt: 1, exitCode: 124, testLog: 'Spec Files: running', deviceState: 'device' }).action).toBe('fail')
  })

  it('fails closed on missing or odd input', () => {
    expect(first('').action).toBe('fail')
    expect(decideAppiumRetry({ attempt: 'x', exitCode: 1, testLog: RUN_305, deviceState: 'device' }).action).toBe('fail')
    expect(decideAppiumRetry({ attempt: 1, exitCode: 'x', testLog: RUN_305, deviceState: 'device' }).action).toBe('fail')
    expect(decideAppiumRetry({ attempt: 0, exitCode: 1, testLog: RUN_305, deviceState: 'device' }).action).toBe('fail')
    expect(decideAppiumRetry(undefined).action).toBe('fail')
  })

  it('keeps every emulator/driver pattern clear of the test-failure signs', () => {
    for (const e of EMULATOR_DRIVER_ERRORS) {
      for (const t of TEST_FAILURE_SIGNS) expect(e.id).not.toBe(t.id)
    }
    expect(EMULATOR_DRIVER_ERRORS.map((e) => e.id)).toEqual([
      'webview-context-not-found',
      'no-such-context',
      'app-process-died',
      'device-offline',
      'uiautomator2-crashed'
    ])
    expect(TEST_FAILURE_SIGNS.map((t) => t.id)).toEqual(['assertion', 'element-wait', 'page-wait'])
  })

  it('reads the log file, and a missing file means no retry', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'appium-retry-'))
    const log = path.join(dir, 'attempt-1.log')
    fs.writeFileSync(log, RUN_305)
    expect(run(['--attempt', '1', '--exit-code', '1', '--log', log, '--device-state', 'device']).action).toBe('retry')
    expect(run(['--attempt', '1', '--exit-code', '1', '--log', path.join(dir, 'none.log'), '--device-state', 'device']).action).toBe('fail')
    expect(() => run(['--attempt'])).toThrow()
  })

  it('CLI: exit code 0 only for "retry", anything else means no retry', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'appium-retry-cli-'))
    const script = path.join(process.cwd(), 'scripts/appium-retry-decision.mjs')
    const retryLog = path.join(dir, 'retry.log')
    const failLog = path.join(dir, 'fail.log')
    fs.writeFileSync(retryLog, RUN_305)
    fs.writeFileSync(failLog, ASSERTION)
    const out = execFileSync(process.execPath, [script, '--attempt', '1', '--exit-code', '1', '--log', retryLog, '--device-state', 'device'], { encoding: 'utf8' })
    expect(out).toContain('known emulator/driver error')
    const status = (args) => {
      try {
        execFileSync(process.execPath, [script, ...args], { encoding: 'utf8', stdio: 'pipe' })
        return 0
      } catch (err) {
        return err.status
      }
    }
    expect(status(['--attempt', '1', '--exit-code', '1', '--log', failLog, '--device-state', 'device'])).toBe(1)
    expect(status(['--attempt', '2', '--exit-code', '1', '--log', retryLog, '--device-state', 'device'])).toBe(1)
    expect(status(['--attempt', '1', '--exit-code', '0', '--log', retryLog, '--device-state', 'device'])).toBe(1)
    expect(status(['--bad'])).toBe(1)
  })
})
