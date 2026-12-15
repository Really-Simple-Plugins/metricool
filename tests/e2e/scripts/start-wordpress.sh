#!/bin/sh
# Runtime: starts Apache and PHP-FPM, installs WordPress and copies the plugin (needs MariaDB and built plugin).
set -eu

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PLUGIN_DIR="$(cd "$SCRIPT_DIR/../../.." && pwd)"

# Load defaults from .env without overwriting variables set in the shell or CI.
while IFS='=' read -r key value || [ -n "$key" ]; do
    case "$key" in ''|'#'*) continue ;; esac
    eval "[ -n \"\${$key:-}\" ]" || export "$key=$value"
done < "$SCRIPT_DIR/../.env"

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

# Copy the plugin so the site does not need write access to the repository directory.
copy_plugin() {
    plugin_directory="$DOCUMENT_ROOT/wp-content/plugins/$PLUGIN_SLUG"
    tar -C "$PLUGIN_DIR" --exclude=.git --exclude=node_modules --exclude=./tests -c . \
        | runuser -u www-data -- sh -c 'mkdir -p "$1" && tar -x -C "$1"' _ "$plugin_directory"
}

# Start the web server.
start_server

# Download WordPress and write wp-config.php (static flags and WP_DEBUG live in wp-cli.yml).
wp core download --version="$(resolve_wp_version)"
wp config create --dbhost="$SITE_DB_HOST" --dbname="$MARIADB_DATABASE" --dbpass="$MARIADB_ROOT_PASSWORD"

# Reset the database, install WordPress, and create default test users.
wp db drop 2> /dev/null || true
wp db create
wp core install --url="https://$SITE_HOSTNAME" \
    --admin_user="$ADMIN_USER" --admin_password="$ADMIN_PASSWORD" \
    --admin_email="$ADMIN_USER@$SITE_HOSTNAME"
wp user create "$EDITOR_USER" "$EDITOR_USER@$SITE_HOSTNAME" \
    --role=editor --user_pass="$EDITOR_PASSWORD"

# Copy the plugin under test into WordPress (site.setup.ts activates it).
copy_plugin

# Create an empty debug.log owned by www-data so test fixtures can always read and clear it.
runuser -u www-data -- touch "$DOCUMENT_ROOT/wp-content/debug.log"
