#!/bin/sh
# Sets up Apache with HTTPS, PHP-FPM and WP-CLI inside the Ubuntu Playwright container.
#
# Needs root, PHP_VERSION, SITE_HOSTNAME and SITE_PORT.
set -eu

WP_CLI_VERSION=2.12.0
DOCUMENT_ROOT=/var/www/html
STAMP_FILE=/etc/apache2/.e2e-provisioned
STAMP_VALUE="$PHP_VERSION:$SITE_HOSTNAME:$SITE_PORT"

if [ -f "$STAMP_FILE" ] && [ "$(cat "$STAMP_FILE")" = "$STAMP_VALUE" ]; then
    exit 0
fi

install_apache_php_fpm() {
    export DEBIAN_FRONTEND=noninteractive
    apt-get update -qq
    apt-get install -yqq --no-install-recommends ca-certificates curl gpg-agent openssl software-properties-common > /dev/null
    add-apt-repository -y ppa:ondrej/php > /dev/null
    apt-get install -yqq --no-install-recommends apache2 "php$PHP_VERSION-fpm" \
        "php$PHP_VERSION-cli" "php$PHP_VERSION-curl" "php$PHP_VERSION-gd" "php$PHP_VERSION-intl" \
        "php$PHP_VERSION-mbstring" "php$PHP_VERSION-mysql" "php$PHP_VERSION-xml" "php$PHP_VERSION-zip" > /dev/null
    # WP-CLI runs with "php". Another PHP version can already be installed (CI
    # installs one for Composer), and it can miss the extensions of WordPress.
    update-alternatives --set php "/usr/bin/php$PHP_VERSION" > /dev/null 2>&1
}

if [ ! -d /etc/apache2 ] || [ ! -x "/usr/sbin/php-fpm$PHP_VERSION" ]; then
    install_apache_php_fpm
fi

# Read .user.ini changes immediately instead of waiting for the 300s default cache.
printf 'user_ini.cache_ttl = 0\n' > "/etc/php/$PHP_VERSION/fpm/conf.d/99-e2e.ini"

# Self-signed certificate for the site hostname, on the paths of default-ssl.conf.
openssl req -x509 -nodes -newkey rsa:2048 -days 3650 \
    -subj "/CN=$SITE_HOSTNAME" -addext "subjectAltName=DNS:$SITE_HOSTNAME" \
    -keyout /etc/ssl/private/ssl-cert-snakeoil.key -out /etc/ssl/certs/ssl-cert-snakeoil.pem 2> /dev/null

# Apache listens for HTTPS on SITE_PORT, the same port as in the site URL, so
# WordPress can also send requests to itself.
sed -i "s/\b443\b/$SITE_PORT/g" /etc/apache2/ports.conf /etc/apache2/sites-available/default-ssl.conf

cat > /etc/apache2/conf-available/wordpress-e2e.conf <<CONF
ServerName $SITE_HOSTNAME
DirectoryIndex index.php index.html
<Directory $DOCUMENT_ROOT/>
    AllowOverride All
    CGIPassAuth On
</Directory>
CONF

a2enmod -q proxy proxy_fcgi setenvif rewrite ssl
a2enconf -q "php$PHP_VERSION-fpm" wordpress-e2e
a2ensite -q default-ssl

mkdir -p /run/php
rm -f "$DOCUMENT_ROOT/index.html"
chown www-data:www-data "$DOCUMENT_ROOT"

if [ ! -x /usr/local/bin/wp ]; then
    curl -fsSL -o /usr/local/bin/wp "https://github.com/wp-cli/wp-cli/releases/download/v$WP_CLI_VERSION/wp-cli-$WP_CLI_VERSION.phar"
    chmod +x /usr/local/bin/wp
fi

printf '%s\n' "$STAMP_VALUE" > "$STAMP_FILE"
