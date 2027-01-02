#!/usr/bin/env bash
set -euo pipefail

mkdir -p /tmp/chromedriver

APP_ID="eu.qualiadept.lms"
SDK="${ANDROID_HOME:-/usr/local/lib/android/sdk}"
ADB="${SDK}/platform-tools/adb"

# L-2 (2 Jan 2027): the suite runs once; a second (and last) attempt runs only when the first one
# failed on a known emulator/driver error ("WebView context not found" after the app process died,
# runs #300 and #305; the emulator going offline; a crashed UiAutomator2 driver) and no test
# itself failed. scripts/appium-retry-decision.mjs decides; anything it doesn't know means no retry.
# Each attempt has its own time limit, so both fit inside the step's limit (pinned in
# tests/unit/releasePipelineGate.test.mjs). A retry is always visible: a warning on the run and a line
# in the job summary.
MAX_ATTEMPTS=2
ATTEMPT_LIMIT_S=240
LOG_DIR="${RUNNER_TEMP:-/tmp}/appium-e2e"
mkdir -p "${LOG_DIR}"
APPIUM_PID=""

# CI hardening (30 Dec 2026): the Appium failures of runs #300 and #305 came right after a cold
# emulator boot: the app was launched while Android was still finishing its start-up and its
# process died within ~20 s ("Failed to get PID for eu.qualiadept.lms"). The test now recovers
# from that (tests/appium/app.e2e.mjs, switchToWebView); here we also wait (max 60 s) until the boot
# animation has stopped and the package manager answers before the app is installed and started.
wait_for_android() {
  echo "[Appium CI] Waiting for Android to finish starting up..."
  local settled=0
  for i in $(seq 1 60); do
    if [ "$("${ADB}" shell getprop init.svc.bootanim 2>/dev/null | tr -d '\r')" = "stopped" ] \
      && "${ADB}" shell cmd package list packages android >/dev/null 2>&1; then
      settled=1
      echo "[Appium CI] Android is ready (after ${i} s)."
      break
    fi
    sleep 1
  done
  if [ "${settled}" -ne 1 ]; then
    echo "[Appium CI] WARNING: Android did not report ready within 60 s; starting anyway."
  fi
}

start_appium() {
  echo "[Appium CI] Starting Appium server on port 4723..."
  appium --port 4723 --allow-insecure uiautomator2:chromedriver_autodownload >>/tmp/appium.log 2>&1 &
  APPIUM_PID=$!
  echo "[Appium CI] Waiting for Appium server to become ready..."
  for i in $(seq 1 30); do
    if curl -fsS http://127.0.0.1:4723/status >/dev/null 2>&1; then
      echo "[Appium CI] Appium is ready (attempt ${i})."
      return 0
    fi
    sleep 1
  done
  echo "[Appium CI] ERROR: Appium failed to start within 30s."
  cat /tmp/appium.log || true
  return 1
}

stop_appium() {
  if [ -n "${APPIUM_PID}" ]; then
    echo "[Appium CI] Stopping Appium server (PID ${APPIUM_PID})..."
    kill "${APPIUM_PID}" 2>/dev/null || true
    wait "${APPIUM_PID}" 2>/dev/null || true
    APPIUM_PID=""
  fi
}

# Run #389 (1 Jan 2027): the suite passed in 47 s, but after "emu kill" the emulator process never
# exited, the emulator action waited for it and the step failed on its time limit 9 min later. So the
# emulator is shut down here, with a bounded wait, before the action's own "emu kill" (which then finds
# no emulator and only logs that). This runs after the tests and never changes their result.
stop_emulator() {
  echo "[Appium CI] Shutting the emulator down..."
  timeout 15 "${ADB}" emu kill >/dev/null 2>&1 || true
  for i in $(seq 1 30); do
    # the emulator itself (qemu); its helpers (netsimd, crashpad) may stay a little longer on their own
    if ! pgrep -f "${SDK}/emulator/qemu/" >/dev/null 2>&1; then
      echo "[Appium CI] Emulator stopped (after ${i} s)."
      return 0
    fi
    sleep 1
  done
  echo "::warning::The emulator did not exit within 30 s of 'emu kill' (as in run #389); stopping it with SIGKILL"
  pkill -9 -f "${SDK}/emulator/" >/dev/null 2>&1 || true
  # a killed emulator can leave its lock files behind in the AVD
  rm -rf "${HOME}"/.android/avd/*.avd/*.lock 2>/dev/null || true
}

cleanup() {
  local rc=$?
  set +e
  stop_appium
  stop_emulator
  exit "${rc}"
}
trap cleanup EXIT

print_diagnostics() {
  echo "[Appium CI] Appium E2E attempt ${1} failed with exit code ${2}. Tail of /tmp/appium.log:"
  tail -n 120 /tmp/appium.log || true
  # The Appium log alone could not tell why the app process died (runs #300, #305): print what
  # Android itself recorded, so the next failure shows its cause.
  echo "[Appium CI] App process: $("${ADB}" shell pidof "${APP_ID}" 2>/dev/null || echo 'not running')"
  echo "[Appium CI] Android crash log:"
  "${ADB}" logcat -d -b crash 2>/dev/null | tail -n 60 || true
  echo "[Appium CI] Android log lines about the app, the WebView and killed processes:"
  "${ADB}" logcat -d 2>/dev/null \
    | grep -E "${APP_ID}|WebViewFactory|chromium|ActivityManager: (Killing|Process .* has died|Force stopping)|lowmemorykiller" \
    | tail -n 80 || true
}

# The whole suite, once, within ATTEMPT_LIMIT_S. Returns the suite's exit code (124 on the time limit).
run_suite() {
  local log="${LOG_DIR}/attempt-${1}.log"
  echo "[Appium CI] Appium E2E attempt ${1}/${MAX_ATTEMPTS} (time limit ${ATTEMPT_LIMIT_S} s)..."
  set +e
  timeout --kill-after=30 "${ATTEMPT_LIMIT_S}" npm run test:appium 2>&1 | tee "${log}"
  local code=${PIPESTATUS[0]}
  set -e
  return "${code}"
}

summary() {
  if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then echo "- Layer 5 Appium E2E: ${1}" >>"${GITHUB_STEP_SUMMARY}" || true; fi
}

wait_for_android
start_appium || exit 1

ATTEMPT=1
TEST_EXIT=0
run_suite 1 || TEST_EXIT=$?

if [ "${TEST_EXIT}" -ne 0 ]; then
  print_diagnostics 1 "${TEST_EXIT}"
  DEVICE_STATE="$(timeout 10 "${ADB}" get-state 2>&1 | tr -d '\r' | tail -n 1)" || true
  if REASON="$(node scripts/appium-retry-decision.mjs --attempt 1 --exit-code "${TEST_EXIT}" \
    --log "${LOG_DIR}/attempt-1.log" --device-state "${DEVICE_STATE:-unknown}")"; then
    echo "::warning::Appium E2E attempt 1/${MAX_ATTEMPTS} failed: ${REASON}. Running the whole suite once more on a recovered emulator."
    "${ADB}" reconnect offline >/dev/null 2>&1 || true
    timeout 60 "${ADB}" wait-for-device >/dev/null 2>&1 || echo "[Appium CI] WARNING: the emulator did not answer within 60 s."
    wait_for_android
    "${ADB}" shell am force-stop "${APP_ID}" >/dev/null 2>&1 || true
    stop_appium
    start_appium || exit 1
    ATTEMPT=2
    TEST_EXIT=0
    run_suite 2 || TEST_EXIT=$?
    if [ "${TEST_EXIT}" -ne 0 ]; then
      print_diagnostics 2 "${TEST_EXIT}"
      summary "FAILED on attempt 2/${MAX_ATTEMPTS} (attempt 1: ${REASON})"
    else
      summary "passed on attempt 2/${MAX_ATTEMPTS}; attempt 1 failed on ${REASON}"
    fi
  else
    echo "[Appium CI] No second attempt: ${REASON:-no decision}"
    summary "FAILED on attempt 1, not retried (${REASON:-no decision})"
  fi
else
  summary "passed on attempt 1/${MAX_ATTEMPTS}"
fi

exit "${TEST_EXIT}"
