#!/bin/sh
# Build-time: installs Apache, PHP-FPM, MariaDB client and WP-CLI (needs no MariaDB server or plugin files).
set -eu

WP_CLI_VERSION=2.12.0

# Load defaults from .env without overwriting variables set in the shell or CI.
while IFS='=' read -r key value || [ -n "$key" ]; do
    case "$key" in ''|'#'*) continue ;; esac
    eval "[ -n \"\${$key:-}\" ]" || export "$key=$value"
done < "$(dirname "$0")/../.env"

# Install Apache and the selected PHP-FPM version with WordPress extensions from ondrej/php.
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -yqq --no-install-recommends ca-certificates curl gpg-agent mariadb-client software-properties-common ssl-cert unzip > /dev/null
add-apt-repository -y ppa:ondrej/php > /dev/null
apt-get install -yqq --no-install-recommends apache2 "php$PHP_VERSION-fpm" \
    "php$PHP_VERSION-cli" "php$PHP_VERSION-curl" "php$PHP_VERSION-gd" "php$PHP_VERSION-intl" \
    "php$PHP_VERSION-mbstring" "php$PHP_VERSION-mysql" "php$PHP_VERSION-xml" "php$PHP_VERSION-zip" > /dev/null

# Disable the 300-second .user.ini cache so PHP-FPM reads changes immediately.
printf 'user_ini.cache_ttl = 0\n' > "/etc/php/$PHP_VERSION/fpm/conf.d/99-e2e.ini"

# Allow .htaccess overrides and Authorization headers in the document root.
cat > /etc/apache2/conf-available/wordpress-e2e.conf <<CONF
ServerName $SITE_HOSTNAME
<Directory $DOCUMENT_ROOT/>
    AllowOverride All
    CGIPassAuth On
</Directory>
CONF

# Enable Apache modules (PHP-FPM proxy, mod_rewrite, TLS), the site config and the default HTTPS vhost on port 443.
a2enmod -q proxy proxy_fcgi setenvif rewrite ssl
a2enconf -q "php$PHP_VERSION-fpm" wordpress-e2e
a2ensite -q default-ssl

# Prepare document root and WP-CLI cache ownership for www-data.
rm -f "$DOCUMENT_ROOT/index.html"
mkdir -p /tmp/wp-cli-cache
chown www-data:www-data "$DOCUMENT_ROOT" /tmp/wp-cli-cache

# Wrap WP-CLI so setup scripts and tests can call `wp` directly with the site's PHP version and document root.
# Switches to www-data instead of --allow-root so files WP-CLI creates stay writable by PHP-FPM.
cp "$(dirname "$0")/../wp-cli.yml" /etc/wp-cli.yml
curl -fsSL -o /usr/local/lib/wp-cli.phar "https://github.com/wp-cli/wp-cli/releases/download/v$WP_CLI_VERSION/wp-cli-$WP_CLI_VERSION.phar"
cat > /usr/local/bin/wp <<WP
#!/bin/sh
set -eu
exec runuser -u www-data -- env WP_CLI_CACHE_DIR=/tmp/wp-cli-cache WP_CLI_CONFIG_PATH=/etc/wp-cli.yml \\
    "php\${PHP_VERSION:-$PHP_VERSION}" -d memory_limit=512M \\
    /usr/local/lib/wp-cli.phar --path="\${DOCUMENT_ROOT:-$DOCUMENT_ROOT}" "\$@"
WP
chmod +x /usr/local/bin/wp
