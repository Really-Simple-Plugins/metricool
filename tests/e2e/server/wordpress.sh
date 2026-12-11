#!/bin/sh
# Controls the E2E WordPress site: start, stop, read and clear debug.log, or run WP-CLI.
#
# Usage: wordpress.sh start|stop|read-and-clear-debug-log|wp [args...]
# Variables come from .env and playwright.config.ts.
set -eu

SERVER_DIR="$(cd "$(dirname "$0")" && pwd)"
PLUGIN_DIR="$(cd "$SERVER_DIR/../../.." && pwd)"
DOCUMENT_ROOT=/var/www/html

run_as_www_data() {
    runuser -u www-data -- "$@"
}

# The default 128 MB PHP memory limit is too small to extract WordPress.
wp() {
    run_as_www_data env WP_CLI_CACHE_DIR=/tmp/wp-cli-cache \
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
    "$SERVER_DIR/install-server.sh"
    grep -q " $SITE_HOSTNAME\$" /etc/hosts || echo "127.0.0.1 $SITE_HOSTNAME" >> /etc/hosts
    "/usr/sbin/php-fpm$PHP_VERSION" --daemonize
    apache2ctl start
}

reset_database() {
    php -r '
        mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
        $db = new mysqli(getenv("SITE_DB_HOST"), "root", getenv("MARIADB_ROOT_PASSWORD"));
        $name = getenv("MARIADB_DATABASE");
        $db->query("DROP DATABASE IF EXISTS `$name`");
        $db->query("CREATE DATABASE `$name`");
    '
}

# Copy the plugin so the site does not need write access to the repository directory.
copy_plugin() {
    plugin_directory="$DOCUMENT_ROOT/wp-content/plugins/$PLUGIN_SLUG"
    tar -C "$PLUGIN_DIR" --exclude=.git --exclude=node_modules --exclude=./tests -c . \
        | run_as_www_data sh -c 'mkdir -p "$1" && tar -x -C "$1"' _ "$plugin_directory"
}

start() {
    start_server

    wp core download --version="$(resolve_wp_version)" --force
    wp config create --dbhost="$SITE_DB_HOST" --dbname="$MARIADB_DATABASE" \
        --dbuser=root --dbpass="$MARIADB_ROOT_PASSWORD" --skip-check --force \
        --extra-php <<'PHP'
define( 'WP_DEBUG', true );
define( 'WP_DEBUG_LOG', true );
define( 'WP_DEBUG_DISPLAY', false );
PHP
    reset_database
    wp core install --url="https://$SITE_HOSTNAME:$SITE_PORT" --title="E2E" \
        --admin_user="$ADMIN_USER" --admin_password="$ADMIN_PASSWORD" \
        --admin_email="$ADMIN_USER@$SITE_HOSTNAME" --skip-email
    # WP-CLI runs outside Apache, so got_mod_rewrite() returns false unless forced.
    wp eval 'add_filter("got_mod_rewrite", "__return_true"); global $wp_rewrite; $wp_rewrite->set_permalink_structure("/%postname%/"); $wp_rewrite->flush_rules(true);'

    copy_plugin
    wp plugin activate "$PLUGIN_SLUG"
}

stop() {
    apache2ctl stop || true
    fpm_pid_file="/run/php/php$PHP_VERSION-fpm.pid"
    if [ -f "$fpm_pid_file" ]; then
        kill "$(cat "$fpm_pid_file")" || true
    fi
}

read_and_clear_debug_log() {
    run_as_www_data sh -c 'if [ -f "$1" ]; then cat "$1"; : > "$1"; fi' _ "$DOCUMENT_ROOT/wp-content/debug.log"
}

case "${1:-}" in
    start) start ;;
    stop) stop ;;
    read-and-clear-debug-log) read_and_clear_debug_log ;;
    wp) shift; wp "$@" ;;
    *) echo "Usage: $0 start|stop|read-and-clear-debug-log|wp [args...]" >&2; exit 1 ;;
esac
