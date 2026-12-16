#!/bin/sh
# Runs the full E2E pipeline used by both local Docker (local/compose.yml) and GitLab CI (.gitlab/ci/test.yml).
# Resets and starts a fresh WordPress site via start-wordpress.sh, ensures E2E npm dependencies match the lockfile,
# and executes Playwright via `npm test`, forwarding any extra CLI arguments.

set -eu

# Run from tests/e2e/ regardless of where this script is invoked.
cd "$(dirname "$0")/.."

# Start Apache, PHP-FPM and a fresh WordPress installation with the plugin copied in.
scripts/start-wordpress.sh

# Reuse the cached node_modules volume locally; install when missing or lockfile changed.
if [ ! -f node_modules/.package-lock.json ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
    npm ci --prefer-offline --no-audit --no-fund --silent
fi

# Replace the shell with npm test so signals and exit codes pass through, forwarding any Playwright arguments.
exec npm test -- "$@"
