#!/bin/sh
# Installs and configures Apache with HTTPS, PHP-FPM and WP-CLI on Ubuntu.
#
# Required: root, PHP_VERSION, SITE_HOSTNAME and SITE_PORT.
set -eu

WP_CLI_VERSION=2.12.0
DOCUMENT_ROOT=/var/www/html
INSTALLED_STATE_FILE=/etc/apache2/.e2e-installed
INSTALLED_STATE="$PHP_VERSION:$SITE_HOSTNAME:$SITE_PORT"

if [ -f "$INSTALLED_STATE_FILE" ] && [ "$(cat "$INSTALLED_STATE_FILE")" = "$INSTALLED_STATE" ]; then
    exit 0
fi

install_apache_and_php_fpm() {
    export DEBIAN_FRONTEND=noninteractive
    apt-get update -qq
    apt-get install -yqq --no-install-recommends ca-certificates curl gpg-agent openssl software-properties-common > /dev/null
    add-apt-repository -y ppa:ondrej/php > /dev/null
    apt-get install -yqq --no-install-recommends apache2 "php$PHP_VERSION-fpm" \
        "php$PHP_VERSION-cli" "php$PHP_VERSION-curl" "php$PHP_VERSION-gd" "php$PHP_VERSION-intl" \
        "php$PHP_VERSION-mbstring" "php$PHP_VERSION-mysql" "php$PHP_VERSION-xml" "php$PHP_VERSION-zip" > /dev/null
    # CI can have a different PHP version installed for Composer without WordPress extensions.
    # Point the default php binary to the selected PHP version for WP-CLI.
    update-alternatives --set php "/usr/bin/php$PHP_VERSION" > /dev/null 2>&1
}

if [ ! -d /etc/apache2 ] || [ ! -x "/usr/sbin/php-fpm$PHP_VERSION" ]; then
    install_apache_and_php_fpm
fi

# Disable the 300-second .user.ini cache so PHP-FPM reads changes immediately.
printf 'user_ini.cache_ttl = 0\n' > "/etc/php/$PHP_VERSION/fpm/conf.d/99-e2e.ini"

# Replace the default snakeoil certificate with a self-signed certificate for SITE_HOSTNAME.
openssl req -x509 -nodes -newkey rsa:2048 -days 3650 \
    -subj "/CN=$SITE_HOSTNAME" -addext "subjectAltName=DNS:$SITE_HOSTNAME" \
    -keyout /etc/ssl/private/ssl-cert-snakeoil.key -out /etc/ssl/certs/ssl-cert-snakeoil.pem 2> /dev/null

# Listen for HTTPS on SITE_PORT so WordPress loopback requests use the same port as the site URL.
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

printf '%s\n' "$INSTALLED_STATE" > "$INSTALLED_STATE_FILE"
