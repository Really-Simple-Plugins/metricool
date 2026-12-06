<?php

declare(strict_types=1);

/**
 * Bootstrap for the unit suite. WordPress is not loaded: tests mock the
 * WordPress functions with Brain Monkey. Do not load the wordpress-stubs
 * here, because they define every WordPress function and Brain Monkey can
 * then not mock them.
 */

define('ABSPATH', dirname(__DIR__, 2) . '/');

require_once dirname(__DIR__, 2) . '/vendor/autoload.php';
require_once dirname(__DIR__, 2) . '/vendor/_scoped/scoper-autoload.php';
require_once __DIR__ . '/Stubs/WP_REST_Response.php';
