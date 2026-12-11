FROM mcr.microsoft.com/playwright:v1.65.2-noble

ARG PHP_VERSION=

# Install Apache, PHP-FPM and WP-CLI in a cached Docker layer for fast local runs.
COPY .env /tmp/.env
COPY environment/install-server.sh /tmp/environment/install-server.sh
RUN /tmp/environment/install-server.sh && rm -rf /tmp/.env /tmp/environment
