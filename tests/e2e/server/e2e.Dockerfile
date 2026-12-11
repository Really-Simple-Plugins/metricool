FROM mcr.microsoft.com/playwright:v1.65.2-noble

ARG PHP_VERSION=8.2
ARG SITE_HOSTNAME=wordpress.localhost
ARG SITE_PORT=8443

# Pre-provision Apache, PHP-FPM and WP-CLI in a cached Docker layer for fast local runs.
COPY provision-host.sh /tmp/provision-host.sh
RUN PHP_VERSION=${PHP_VERSION} SITE_HOSTNAME=${SITE_HOSTNAME} SITE_PORT=${SITE_PORT} /tmp/provision-host.sh \
    && rm /tmp/provision-host.sh
