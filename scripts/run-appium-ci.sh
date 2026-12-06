#!/usr/bin/env bash
set -euo pipefail

mkdir -p /tmp/chromedriver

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
fi

exit "${TEST_EXIT}"
