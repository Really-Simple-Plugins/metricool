#!/bin/sh
# Starts WordPress, installs E2E dependencies when needed, and runs Playwright.
set -eu

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR/.."

scripts/start-wordpress.sh

# Reuse the cached node_modules volume locally; install when missing or lockfile changed.
if [ ! -f node_modules/.package-lock.json ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
    npm ci --silent
fi

exec npx playwright test "$@"
