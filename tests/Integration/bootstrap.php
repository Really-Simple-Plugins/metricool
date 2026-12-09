<?php

/**
 * Bootstrap for the integration suite. Loads the plugin in real WordPress
 * with the WordPress test library (wp-phpunit). phpunit-integration.xml.dist
 * gives the path to wp-config.php.
 */

declare(strict_types=1);

// Composer autoloader must be loaded before WP_PHPUNIT__DIR will be available
require_once dirname(__DIR__, 2) . '/vendor/autoload.php';

// Store the directory used by wp-phpunit during testing
$testDir = getenv('WP_PHPUNIT__DIR');

// Give access to tests_add_filter() function.
require_once $testDir . '/includes/functions.php';

// Boot the plugin we're about to test
tests_add_filter('muplugins_loaded', static function (): void {
    require dirname(__DIR__, 2) . '/metricool.php';
});

// Start up the WP testing environment.
require_once $testDir . '/includes/bootstrap.php';
