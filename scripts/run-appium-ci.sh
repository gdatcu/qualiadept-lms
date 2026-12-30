#!/usr/bin/env bash
set -euo pipefail

mkdir -p /tmp/chromedriver

APP_ID="eu.qualiadept.lms"
ADB="${ANDROID_HOME:-/usr/local/lib/android/sdk}/platform-tools/adb"

# CI hardening (30 Dec 2026): the Appium failures of runs #300 and #305 came right after a cold
# emulator boot: the app was launched while Android was still finishing its start-up and its
# process died within ~20 s ("Failed to get PID for eu.qualiadept.lms"). The test now recovers
# from that (tests/appium/app.e2e.mjs, switchToWebView); here we also wait (max 60 s) until the boot
# animation has stopped and the package manager answers before the app is installed and started.
echo "[Appium CI] Waiting for Android to finish starting up..."
SETTLED=0
for i in $(seq 1 60); do
  if [ "$("${ADB}" shell getprop init.svc.bootanim 2>/dev/null | tr -d '\r')" = "stopped" ] \
    && "${ADB}" shell cmd package list packages android >/dev/null 2>&1; then
    SETTLED=1
    echo "[Appium CI] Android is ready (after ${i} s)."
    break
  fi
  sleep 1
done
if [ "${SETTLED}" -ne 1 ]; then
  echo "[Appium CI] WARNING: Android did not report ready within 60 s; starting anyway."
fi

echo "[Appium CI] Starting Appium server on port 4723..."
appium --port 4723 --allow-insecure uiautomator2:chromedriver_autodownload >/tmp/appium.log 2>&1 &
APPIUM_PID=$!

cleanup() {
  echo "[Appium CI] Stopping Appium server (PID ${APPIUM_PID})..."
  kill "${APPIUM_PID}" 2>/dev/null || true
}
trap cleanup EXIT

echo "[Appium CI] Waiting for Appium server to become ready..."
READY=0
for i in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:4723/status >/dev/null 2>&1; then
    READY=1
    echo "[Appium CI] Appium is ready (attempt ${i})."
    break
  fi
  sleep 1
done

if [ "${READY}" -ne 1 ]; then
  echo "[Appium CI] ERROR: Appium failed to start within 30s."
  cat /tmp/appium.log || true
  exit 1
fi

set +e
npm run test:appium
TEST_EXIT=$?
set -e

if [ "${TEST_EXIT}" -ne 0 ]; then
  echo "[Appium CI] Appium E2E failed with exit code ${TEST_EXIT}. Tail of /tmp/appium.log:"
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
fi

exit "${TEST_EXIT}"
