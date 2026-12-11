#!/bin/sh
# Build-time: installs Apache, PHP-FPM, a self-signed HTTPS cert and WP-CLI (needs no MariaDB or plugin files).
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
apt-get install -yqq --no-install-recommends ca-certificates curl gpg-agent openssl software-properties-common unzip > /dev/null
add-apt-repository -y ppa:ondrej/php > /dev/null
apt-get install -yqq --no-install-recommends apache2 "php$PHP_VERSION-fpm" \
    "php$PHP_VERSION-cli" "php$PHP_VERSION-curl" "php$PHP_VERSION-gd" "php$PHP_VERSION-intl" \
    "php$PHP_VERSION-mbstring" "php$PHP_VERSION-mysql" "php$PHP_VERSION-xml" "php$PHP_VERSION-zip" > /dev/null

# Disable the 300-second .user.ini cache so PHP-FPM reads changes immediately.
printf 'user_ini.cache_ttl = 0\n' > "/etc/php/$PHP_VERSION/fpm/conf.d/99-e2e.ini"

# Replace the default snakeoil certificate with a self-signed certificate for SITE_HOSTNAME.
openssl req -x509 -nodes -newkey rsa:2048 -days 3650 \
    -subj "/CN=$SITE_HOSTNAME" -addext "subjectAltName=DNS:$SITE_HOSTNAME" \
    -keyout /etc/ssl/private/ssl-cert-snakeoil.key -out /etc/ssl/certs/ssl-cert-snakeoil.pem 2> /dev/null

# Configure Apache for WordPress permalinks, PHP-FPM and HTTPS on port 443.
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

# Prepare runtime directories and document root ownership for www-data.
mkdir -p /run/php
rm -f "$DOCUMENT_ROOT/index.html"
chown www-data:www-data "$DOCUMENT_ROOT"

# Install WP-CLI.
curl -fsSL -o /usr/local/bin/wp "https://github.com/wp-cli/wp-cli/releases/download/v$WP_CLI_VERSION/wp-cli-$WP_CLI_VERSION.phar"
chmod +x /usr/local/bin/wp
