FROM mcr.microsoft.com/playwright:v1.65.2-noble

ARG PHP_VERSION=

# Install Apache, PHP-FPM and WP-CLI in a cached Docker layer for fast local runs.
COPY .env install-server.sh /tmp/
RUN override_php_version="$PHP_VERSION" \
    && set -a && . /tmp/.env && set +a \
    && if [ -n "$override_php_version" ]; then export PHP_VERSION="$override_php_version"; fi \
    && /tmp/install-server.sh \
    && rm /tmp/.env /tmp/install-server.sh
