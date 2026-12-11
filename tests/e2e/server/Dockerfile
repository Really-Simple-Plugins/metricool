FROM mcr.microsoft.com/playwright:v1.65.2-noble

ARG PHP_VERSION=

# Install Apache, PHP-FPM and WP-CLI in a cached Docker layer for fast local runs.
COPY .env install-server.sh /tmp/
RUN /tmp/install-server.sh && rm /tmp/.env /tmp/install-server.sh
