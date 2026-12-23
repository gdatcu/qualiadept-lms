#!/usr/bin/env bash
# Runs the checks a branch must pass before it is merged, on any Linux machine (used by the
# Antigravity test agent, see AGENTS.md). Same steps as the first two jobs of
# .github/workflows/release-pipeline.yml, without the Android/Appium job and without deploying.
# Prepare the machine once with scripts/agent-setup.sh.
#
#   bash scripts/check.sh         quick: static audit, Vitest + coverage, security, npm audit, build + leak check, Playwright
#   bash scripts/check.sh full    also the lean Capacitor mobile bundle
#
# Tracked files are restored when the script ends, so the working tree is left as it was.
set -uo pipefail

MODE="${1:-quick}"
case "$MODE" in quick|full) ;; *) echo "Usage: bash scripts/check.sh [quick|full]"; exit 2 ;; esac
cd "$(git rev-parse --show-toplevel)" || exit 2

if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
  echo "The working tree has uncommitted changes. Commit or stash them first:"
  echo "tracked files are reset when this script ends."
  exit 2
fi

export CI=1
export NODE_OPTIONS="--max-old-space-size=4096"
RESULTS=()
FAILED=0

cleanup() { git checkout -- . 2> /dev/null; }
trap cleanup EXIT

step() {
  local name="$1"; shift
  local start=$SECONDS
  echo; echo "=== $name"
  if "$@"; then RESULTS+=("PASS  $name ($((SECONDS - start))s)")
  else RESULTS+=("FAIL  $name ($((SECONDS - start))s)"); FAILED=1; fi
}

# The build must never publish agent files
agent_files_not_published() {
  local found
  # -maxdepth applies to the whole find expression, so .agents/ needs its own find to be seen at any depth.
  found=$( { find .vitepress/dist -maxdepth 1 -iname 'AGENTS*'; find .vitepress/dist -path '*/.agents/*'; } 2> /dev/null)
  if [ -n "$found" ]; then echo "Agent files in the build output:"; echo "$found"; return 1; fi
}

step "Layer 1: static syntax, Markdown and asset links" npm run test:layer1
step "Layers 1-2: Vitest unit/integration + coverage" npm run test:coverage
step "Layer 4: static security tests" npm run test:security
step "Layer 4: npm audit (production, high)" npm audit --omit=dev --audit-level=high
step "Build VitePress site + premium leak check" npm run docs:build
step "Agent files not in the build output" agent_files_not_published
if [ "$MODE" = full ]; then
  step "Lean Capacitor mobile bundle" npm run mobile:prepare
fi
step "Layers 3-4: Playwright e2e, offline, a11y, security (desktop + mobile)" npm run test:e2e

echo
echo "=== Summary: $MODE check of $(git rev-parse --abbrev-ref HEAD) @ $(git rev-parse --short HEAD)"
printf '%s\n' "${RESULTS[@]}"
echo "Not run here: Android APK build and Appium E2E (CI only), Lighthouse and ZAP (owner-triggered)."
exit $FAILED
