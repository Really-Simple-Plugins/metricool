# WordPress on PHP-FPM with WP-CLI, for the E2E tests.
ARG PHP_VERSION=8.2
FROM wordpress:php${PHP_VERSION}-fpm

ARG WP_CLI_VERSION=2.12.0

# Read .user.ini changes immediately instead of waiting for the 300s default cache.
RUN printf 'user_ini.cache_ttl = 0\n' > /usr/local/etc/php/conf.d/zz-e2e.ini

RUN php -r "copy('https://github.com/wp-cli/wp-cli/releases/download/v${WP_CLI_VERSION}/wp-cli-${WP_CLI_VERSION}.phar', '/usr/local/bin/wp');" \
    && chmod +x /usr/local/bin/wp
