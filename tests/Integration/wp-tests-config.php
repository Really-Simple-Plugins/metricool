<?php

// phpcs:ignoreFile -- WordPress test configuration, uses the WordPress names.

/**
 * WordPress test configuration in the format of wp-tests-config-sample.php
 * of WordPress core. phpunit-integration.xml.dist gives the default values.
 * Environment variables with the same names override them.
 */

define('ABSPATH', getenv('WP_CORE_DIR') . '/');

define('DB_NAME', getenv('DB_NAME'));
define('DB_USER', getenv('DB_USER'));
define('DB_PASSWORD', getenv('DB_PASSWORD'));
define('DB_HOST', getenv('DB_HOST'));
define('DB_CHARSET', 'utf8mb4');
define('DB_COLLATE', '');

$table_prefix = 'wptests_';

define('WP_TESTS_DOMAIN', 'example.org');
define('WP_TESTS_EMAIL', 'admin@example.org');
define('WP_TESTS_TITLE', 'Metricool tests');
define('WP_PHP_BINARY', 'php');
define('WPLANG', '');
define('WP_DEBUG', true);
