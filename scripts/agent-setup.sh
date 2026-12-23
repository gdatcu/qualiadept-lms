#!/usr/bin/env bash
# Prepares a fresh Linux machine (e.g. a Google Antigravity remote agent) to run scripts/check.sh.
# Run automatically through .agents/environment.json; safe to run again.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)" || exit 2

FAIL=0
node -v || { echo "ERROR: Node.js is missing (CI uses Node 22)"; FAIL=1; }

# Same packages as CI. npm ci keeps package-lock.json as committed; fall back to npm install.
npm ci --no-audit --no-fund || npm install --no-audit --no-fund || { echo "ERROR: npm install failed"; FAIL=1; }
# Never leave a rewritten lock file behind
git checkout -- package-lock.json 2> /dev/null || true

# Both Playwright projects (desktop-chrome, mobile-android) run on Chromium
npx playwright install --with-deps chromium || npx playwright install chromium || { echo "ERROR: Playwright Chromium could not be installed"; FAIL=1; }

echo "--- Tool versions"
node -v; npm -v; npx playwright --version
exit $FAIL
