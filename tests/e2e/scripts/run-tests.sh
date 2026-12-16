#!/bin/sh
# Runs the E2E suite: delegates site setup to start-wordpress.sh, syncs node_modules, and runs npm test.
set -eu

cd "$(dirname "$0")/.."

scripts/start-wordpress.sh

# Reuse the cached node_modules volume locally; install when missing or lockfile changed.
if [ ! -f node_modules/.package-lock.json ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
    npm ci --silent
fi

# Replace the shell with npm test so signals and exit codes pass through, forwarding any Playwright arguments.
exec npm test -- "$@"
