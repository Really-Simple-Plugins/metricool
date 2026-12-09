<?php

/**
 * Bootstrap for the integration suite. Loads the plugin in real WordPress
 * with the WordPress test library (wp-phpunit). phpunit-integration.xml.dist
 * gives the path to wp-tests-config.php.
 */

declare(strict_types=1);

// wp-phpunit needs the Composer autoloader before WordPress loads.
// metricool.php loads the scoped autoloader when the plugin loads.
require_once dirname(__DIR__, 2) . '/vendor/autoload.php';

$testsDir = getenv('WP_PHPUNIT__DIR');

require_once $testsDir . '/includes/functions.php';

tests_add_filter('muplugins_loaded', static function (): void {
    require dirname(__DIR__, 2) . '/metricool.php';
});

require_once $testsDir . '/includes/bootstrap.php';
