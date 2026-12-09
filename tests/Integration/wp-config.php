<?php

// phpcs:ignoreFile -- WordPress test configuration, uses the WordPress names.

/**
 * The wp-config.php of the WordPress install that the integration tests
 * use. The values are for a local run. Only the values in the CI section
 * below can change with an environment variable.
 */

/*
 * Values that the phpunit:integration job in .gitlab/ci/test.yml sets.
 *
 * WP_TESTS_DB_HOST: in CI, the database runs in the "mariadb" service
 * container, not on 127.0.0.1.
 */
define('DB_HOST', getenv('WP_TESTS_DB_HOST') ?: '127.0.0.1');

// The CI job downloads WordPress core to the same directory (WP_CORE_DIR).
define('ABSPATH', '/tmp/wordpress/');

// The CI job creates a MariaDB database with the same name and password.
define('DB_NAME', 'wordpress_test');
define('DB_USER', 'root');
define('DB_PASSWORD', 'root');
define('DB_CHARSET', 'utf8mb4');
define('DB_COLLATE', '');

// The test installer drops the WordPress tables with this prefix.
// Use a database for tests only.
$table_prefix = 'wptests_integration_';

define('WP_TESTS_DOMAIN', 'example.org');
define('WP_TESTS_EMAIL', 'admin@example.org');
define('WP_TESTS_TITLE', 'Metricool tests');
define('WP_PHP_BINARY', PHP_BINARY);
define('WPLANG', '');
define('WP_DEBUG', true);
