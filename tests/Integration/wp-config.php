<?php

// phpcs:ignoreFile -- WordPress test configuration, uses the WordPress names.

/**
 * The wp-config.php of the WordPress install that the integration tests
 * use. phpunit-integration.xml.dist gives the default values. Environment
 * variables with the same names override them.
 */

define('ABSPATH', getenv('WP_CORE_DIR') . '/');

define('DB_NAME', getenv('WP_TESTS_DB_NAME'));
define('DB_USER', getenv('WP_TESTS_DB_USER'));
define('DB_PASSWORD', getenv('WP_TESTS_DB_PASSWORD'));
define('DB_HOST', getenv('WP_TESTS_DB_HOST'));
define('DB_CHARSET', 'utf8mb4');
define('DB_COLLATE', '');

// The test installer drops all tables with this prefix.
// Use a database for tests only.
$table_prefix = 'wptests_';

define('WP_TESTS_DOMAIN', 'example.org');
define('WP_TESTS_EMAIL', 'admin@example.org');
define('WP_TESTS_TITLE', 'Metricool tests');
define('WP_PHP_BINARY', PHP_BINARY);
define('WPLANG', '');
define('WP_DEBUG', true);
