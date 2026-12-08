<?php

declare(strict_types=1);

namespace Metricool\Tests\Integration;

use Metricool\Services\TrackingScriptService;
use WP_UnitTestCase;

/**
 * Checks the tracking script output on the frontend.
 */
class TrackingScriptTest extends WP_UnitTestCase
{
    private const HANDLE = 'metricool_tracking_script';
    private const TRACKING_HASH = 'abc123';

    /**
     * WP_UnitTestCase runs this method before each test. It removes the
     * registered scripts, so each test starts without the tracking script. The
     * method name must be the same as in WordPress, so the camelCase rules do
     * not apply.
     *
     * @SuppressWarnings("PHPMD.CamelCaseMethodName")
     */
    public function set_up(): void // phpcs:ignore PSR1.Methods.CamelCapsMethodName.NotCamelCaps -- WordPress method name.
    {
        parent::set_up();
        $GLOBALS['wp_scripts'] = null;
    }

    public function testActiveWidgetEnqueuesScriptWithTrackingHash(): void
    {
        update_option(TrackingScriptService::OPTION_TRACKING_HASH, self::TRACKING_HASH, true);
        update_option(TrackingScriptService::OPTION_TRACKING_ACTIVE, true, true);

        do_action('wp_enqueue_scripts');

        $this->assertTrue(wp_script_is(self::HANDLE, 'enqueued'));
        $this->assertStringContainsString('{"hash":"' . self::TRACKING_HASH . '"}', $this->readInlineScript());
    }

    public function testInactiveWidgetEnqueuesNoScript(): void
    {
        update_option(TrackingScriptService::OPTION_TRACKING_HASH, self::TRACKING_HASH, true);
        update_option(TrackingScriptService::OPTION_TRACKING_ACTIVE, true, true);
        update_option(TrackingScriptService::OPTION_TRACKING_ACTIVE, false, true);

        do_action('wp_enqueue_scripts');

        $this->assertFalse(wp_script_is(self::HANDLE, 'enqueued'));
    }

    public function testHashIsEscapedForScriptContext(): void
    {
        update_option(TrackingScriptService::OPTION_TRACKING_HASH, '</script><script>alert(1)</script>', true);
        update_option(TrackingScriptService::OPTION_TRACKING_ACTIVE, true, true);

        do_action('wp_enqueue_scripts');

        $this->assertStringContainsString('"hash":', $this->readInlineScript());
        $this->assertStringNotContainsString('</script>', $this->readInlineScript());
    }

    private function readInlineScript(): string
    {
        return implode('', (array) wp_scripts()->get_data(self::HANDLE, 'after'));
    }
}
