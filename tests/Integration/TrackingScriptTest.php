<?php

declare(strict_types=1);

namespace Metricool\Tests\Integration;

use WP_UnitTestCase;
use Metricool\Services\TrackingScriptService;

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

    /**
     * When tracking is active, the frontend loads the tracking script with the
     * tracking hash in the inline JSON configuration.
     */
    public function testActiveWidgetEnqueuesScriptWithTrackingHash(): void
    {
        $expectedConfiguration = '{"hash":"' . self::TRACKING_HASH . '"}';

        update_option(TrackingScriptService::OPTION_TRACKING_HASH, self::TRACKING_HASH, true);
        update_option(TrackingScriptService::OPTION_TRACKING_ACTIVE, true, true);

        do_action('wp_enqueue_scripts');

        $this->assertTrue(wp_script_is(self::HANDLE, 'enqueued'));
        $this->assertStringContainsString($expectedConfiguration, $this->readInlineScript());
    }

    /**
     * When tracking is not active, the frontend does not load the tracking
     * script. The test saves `true` first, so the option exists and
     * `update_option()` saves `false` as a value.
     */
    public function testInactiveWidgetEnqueuesNoScript(): void
    {
        update_option(TrackingScriptService::OPTION_TRACKING_HASH, self::TRACKING_HASH, true);
        update_option(TrackingScriptService::OPTION_TRACKING_ACTIVE, true, true);
        update_option(TrackingScriptService::OPTION_TRACKING_ACTIVE, false, true);

        do_action('wp_enqueue_scripts');

        $this->assertFalse(wp_script_is(self::HANDLE, 'enqueued'));
    }

    /**
     * A tracking hash with HTML cannot close the script tag of the inline
     * script.
     */
    public function testHashIsEscapedForScriptContext(): void
    {
        $hashWithScriptTag = '</script><script>alert(1)</script>';

        update_option(TrackingScriptService::OPTION_TRACKING_HASH, $hashWithScriptTag, true);
        update_option(TrackingScriptService::OPTION_TRACKING_ACTIVE, true, true);

        do_action('wp_enqueue_scripts');

        $inlineScript = $this->readInlineScript();
        $this->assertStringContainsString('"hash":', $inlineScript);
        $this->assertStringNotContainsString('</script>', $inlineScript);
    }

    /**
     * Returns the inline script that WordPress prints after the tracking
     * script.
     */
    private function readInlineScript(): string
    {
        return implode('', (array) wp_scripts()->get_data(self::HANDLE, 'after'));
    }
}
