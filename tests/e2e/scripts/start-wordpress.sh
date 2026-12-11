#!/bin/sh
# Runtime: starts Apache and PHP-FPM, installs WordPress and activates the plugin (needs MariaDB and built plugin).
set -eu

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PLUGIN_DIR="$(cd "$SCRIPT_DIR/../../.." && pwd)"

# Load defaults from .env without overwriting variables set in the shell or CI.
while IFS='=' read -r key value || [ -n "$key" ]; do
    case "$key" in ''|'#'*) continue ;; esac
    eval "[ -n \"\${$key:-}\" ]" || export "$key=$value"
done < "$SCRIPT_DIR/../.env"

# Run commands as www-data so WordPress files keep web-server ownership.
run_as_www_data() {
    runuser -u www-data -- "$@"
}

# The default 128 MB PHP memory limit is too small to extract WordPress.
wp() {
    run_as_www_data env WP_CLI_CACHE_DIR=/tmp/wp-cli-cache \
        "php$PHP_VERSION" -d memory_limit=512M /usr/local/bin/wp --path="$DOCUMENT_ROOT" "$@"
}

# Resolve WP_VERSION aliases (minimum-wp or latest-wp) to a WP-CLI version value.
resolve_wp_version() {
    case "$WP_VERSION" in
        minimum-wp)
            plugin_file="$PLUGIN_DIR/${PLUGIN_FILE:-$PLUGIN_SLUG.php}"
            version="$(sed -n 's/^ \* Requires at least: *//p' "$plugin_file")"
            if [ -z "$version" ]; then
                echo "Could not read 'Requires at least' from $plugin_file." >&2
                exit 1
            fi
            echo "$version"
            ;;
        latest-wp) echo latest ;;
        *) echo "$WP_VERSION" ;;
    esac
}

# Map SITE_HOSTNAME to loopback and start PHP-FPM and Apache if not already running.
start_server() {
    grep -q " $SITE_HOSTNAME\$" /etc/hosts || echo "127.0.0.1 $SITE_HOSTNAME" >> /etc/hosts
    service "php$PHP_VERSION-fpm" status > /dev/null 2>&1 || service "php$PHP_VERSION-fpm" start > /dev/null
    service apache2 status > /dev/null 2>&1 || service apache2 start > /dev/null
}

# Recreate the dedicated E2E database so each run starts from a clean state.
reset_database() {
    "php$PHP_VERSION" -r '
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

# Start the web server.
start_server

# Download WordPress and write wp-config.php with debug logging enabled.
wp core download --version="$(resolve_wp_version)" --force
wp config create --dbhost="$SITE_DB_HOST" --dbname="$MARIADB_DATABASE" \
    --dbuser=root --dbpass="$MARIADB_ROOT_PASSWORD" --skip-check --force \
    --extra-php <<'PHP'
define( 'WP_DEBUG', true );
define( 'WP_DEBUG_LOG', true );
define( 'WP_DEBUG_DISPLAY', false );
PHP

# Reset the database, install WordPress and enable pretty permalinks.
reset_database
wp core install --url="https://$SITE_HOSTNAME" --title="E2E" \
    --admin_user="$ADMIN_USER" --admin_password="$ADMIN_PASSWORD" \
    --admin_email="$ADMIN_USER@$SITE_HOSTNAME" --skip-email
# WP-CLI runs outside Apache, so got_mod_rewrite() returns false unless forced.
wp eval '
    add_filter("got_mod_rewrite", "__return_true");
    global $wp_rewrite;
    $wp_rewrite->set_permalink_structure("/%postname%/");
    $wp_rewrite->flush_rules(true);
'

# Install and activate the plugin under test.
copy_plugin
wp plugin activate "$PLUGIN_SLUG"
