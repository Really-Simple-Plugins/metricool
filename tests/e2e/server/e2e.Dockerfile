FROM mcr.microsoft.com/playwright:v1.65.2-noble

ARG PHP_VERSION=

# Pre-provision Apache, PHP-FPM and WP-CLI in a cached Docker layer for fast local runs.
COPY site.env provision-host.sh /tmp/
RUN override_php="$PHP_VERSION" \
    && set -a && . /tmp/site.env && set +a \
    && if [ -n "$override_php" ]; then export PHP_VERSION="$override_php"; fi \
    && /tmp/provision-host.sh \
    && rm /tmp/site.env /tmp/provision-host.sh
