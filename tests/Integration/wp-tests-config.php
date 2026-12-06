<?php

// phpcs:ignoreFile -- WordPress test configuration, uses the WordPress constant names.

define('ABSPATH', rtrim(getenv('WP_CORE_DIR') ?: '/tmp/wordpress', '/') . '/');

if (!file_exists(ABSPATH . 'wp-settings.php')) {
    fwrite(STDERR, 'WordPress core not found in ' . ABSPATH . '. Set WP_CORE_DIR.' . PHP_EOL);
    exit(1);
}

define('DB_NAME', getenv('DB_NAME') ?: 'wordpress_test');
define('DB_USER', getenv('DB_USER') ?: 'root');
define('DB_PASSWORD', getenv('DB_PASSWORD') !== false ? getenv('DB_PASSWORD') : 'root');
define('DB_HOST', getenv('DB_HOST') ?: '127.0.0.1');
define('DB_CHARSET', 'utf8mb4');
define('DB_COLLATE', '');

$table_prefix = 'wptests_';

define('WP_TESTS_DOMAIN', 'example.org');
define('WP_TESTS_EMAIL', 'admin@example.org');
define('WP_TESTS_TITLE', 'Metricool tests');
define('WP_PHP_BINARY', 'php');
define('WPLANG', '');
define('WP_DEBUG', true);
