ARG PLAYWRIGHT_VERSION
FROM mcr.microsoft.com/playwright:v${PLAYWRIGHT_VERSION}-noble

# Empty by default; install-server.sh falls back to tests/e2e/.env when PHP_VERSION is empty.
ARG PHP_VERSION=

# Install Apache, PHP-FPM and WP-CLI in a cached Docker layer for fast local runs.
COPY .env wp-cli.yml /tmp/
COPY scripts/install-server.sh /tmp/scripts/install-server.sh
RUN /tmp/scripts/install-server.sh && rm -rf /tmp/.env /tmp/wp-cli.yml /tmp/scripts
