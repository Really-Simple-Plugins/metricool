<?php

/**
 * Bootstrap for the integration suite. Loads the WordPress test library
 * (wp-phpunit) with a real database and loads the plugin as a must-use
 * plugin. Set WP_CORE_DIR and the DB_* variables, see wp-tests-config.php.
 */

declare(strict_types=1);

$pluginDir = dirname(__DIR__, 2);

require_once $pluginDir . '/vendor/autoload.php';

putenv('WP_PHPUNIT__TESTS_CONFIG=' . __DIR__ . '/wp-tests-config.php');

$testsDir = getenv('WP_PHPUNIT__DIR');

require_once $testsDir . '/includes/functions.php';

tests_add_filter('muplugins_loaded', function () use ($pluginDir) {
    require $pluginDir . '/metricool.php';
});

require $testsDir . '/includes/bootstrap.php';
