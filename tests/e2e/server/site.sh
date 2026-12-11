#!/bin/sh
# Starts a new E2E site with the plugin active, stops it, or reads its debug.log.
#
# Usage: site.sh start|stop|read-debug-log
# Variables come from site.env and playwright.config.ts.
# SITE_SERVER=docker runs the site with Docker Compose. SITE_SERVER=host runs
# Apache and PHP-FPM on this computer or container (CI without Docker): this
# needs root on Ubuntu and a MariaDB server on SITE_DB_HOST.
set -eu

SITE_DIR="$(dirname "$0")"
PLUGIN_DIR=../..
DOCUMENT_ROOT=/var/www/html
COMPOSE_FILE="$SITE_DIR/compose.yml"
export COMPOSE_FILE

site_exec() {
    if [ "$SITE_SERVER" = docker ]; then
        docker compose exec -T --user www-data php "$@"
    else
        runuser -u www-data -- "$@"
    fi
}

# The default PHP memory limit of 128 MB is too small to extract WordPress.
wp() {
    site_exec env WP_CLI_CACHE_DIR=/tmp/wp-cli-cache \
        php -d memory_limit=512M /usr/local/bin/wp --path="$DOCUMENT_ROOT" "$@"
}

resolve_wp_version() {
    case "$WP_VERSION" in
        minimum-wp) sed -n 's/^ \* Requires at least: *//p' "$PLUGIN_DIR/$PLUGIN_SLUG.php" ;;
        latest-wp) echo latest ;;
        *) echo "$WP_VERSION" ;;
    esac
}

start_server() {
    if [ "$SITE_SERVER" = docker ]; then
        docker compose down --volumes --remove-orphans
        docker compose up --detach --build --wait
    else
        "$SITE_DIR/provision-host.sh"
        grep -q " $SITE_HOSTNAME\$" /etc/hosts || echo "127.0.0.1 $SITE_HOSTNAME" >> /etc/hosts
        "/usr/sbin/php-fpm$PHP_VERSION" --daemonize
        apache2ctl start
    fi
}

start() {
    start_server

    wp core download --version="$(resolve_wp_version)" --force
    wp config create --dbhost="$SITE_DB_HOST" --dbname=wordpress \
        --dbuser=root --dbpass=root --skip-check --force \
        --extra-php <<'PHP'
define( 'WP_DEBUG', true );
define( 'WP_DEBUG_LOG', true );
define( 'WP_DEBUG_DISPLAY', false );
PHP
    wp core install --url="https://$SITE_HOSTNAME:$SITE_PORT" --title="E2E" \
        --admin_user="$ADMIN_USER" --admin_password="$ADMIN_PASSWORD" \
        --admin_email="$ADMIN_USER@$SITE_HOSTNAME" --skip-email
    # WP-CLI runs outside Apache, so got_mod_rewrite() is false unless forced.
    wp eval 'add_filter("got_mod_rewrite", "__return_true"); global $wp_rewrite; $wp_rewrite->set_permalink_structure("/%postname%/"); $wp_rewrite->flush_rules(true);'

    # Copy the plugin, so the site does not need access to the build directory.
    plugin_target="$DOCUMENT_ROOT/wp-content/plugins/$PLUGIN_SLUG"
    tar -C "$PLUGIN_DIR" --exclude=.git --exclude=node_modules --exclude=./tests -c . \
        | site_exec sh -c 'mkdir -p "$1" && tar -x -C "$1"' _ "$plugin_target"
    wp plugin activate "$PLUGIN_SLUG"
}

stop() {
    if [ "$SITE_SERVER" = docker ]; then
        docker compose down --volumes --remove-orphans
    else
        apache2ctl stop || true
        pid_file="/run/php/php$PHP_VERSION-fpm.pid"
        if [ -f "$pid_file" ]; then
            kill "$(cat "$pid_file")" || true
        fi
    fi
}

# Outputs and truncates debug.log so each test checks only its own PHP output.
read_debug_log() {
    site_exec sh -c 'if [ -f "$1" ]; then cat "$1"; : > "$1"; fi' _ "$DOCUMENT_ROOT/wp-content/debug.log"
}

case "${1:-}" in
    start) start ;;
    stop) stop ;;
    read-debug-log) read_debug_log ;;
    *) echo "Usage: $0 start|stop|read-debug-log" >&2; exit 1 ;;
esac
