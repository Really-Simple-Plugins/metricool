<?php

/**
 * Bootstrap for the unit suite. WordPress is not loaded: tests mock the
 * WordPress functions with Brain Monkey. Do not load the wordpress-stubs
 * here, because they define every WordPress function and Brain Monkey can
 * then not mock them.
 */

declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/vendor/autoload.php';
require_once dirname(__DIR__, 2) . '/vendor/_scoped/scoper-autoload.php';

/**
 * Loads a WordPress class from tests/Unit/Stubs when the code under test uses
 * it. The file name is the class name, so a new stub needs no change here.
 * Only the unit suite registers this autoloader. The integration suite loads
 * WordPress, which has the real classes.
 */
spl_autoload_register(static function (string $className): void {
    $stubFile = __DIR__ . '/Stubs/' . $className . '.php';

    if (is_file($stubFile) === false) {
        return;
    }

    require_once $stubFile;
});
