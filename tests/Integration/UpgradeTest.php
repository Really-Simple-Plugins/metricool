<?php

declare(strict_types=1);

namespace Metricool\Tests\Integration;

use Metricool\Bootstrap\App;
use Metricool\Controllers\UpgradeController;
use Metricool\Services\TrackingScriptService;
use Metricool\Support\Helpers\Storages\EnvironmentConfig;

/**
 * Runs the upgrade flow and the migrations against the real options table.
 */
class UpgradeTest extends \WP_UnitTestCase
{
    private const VERSION_OPTION = '_metricool_current_version';
    private const LEGACY_HASH_OPTION = 'metricool_profile_id';
    private const CAPABILITY = 'metricool_manage';

    public function testLegacyUpgradeMigratesTrackingScript(): void
    {
        delete_option(self::VERSION_OPTION);
        update_option(self::LEGACY_HASH_OPTION, ' legacy-hash ');
        get_role('administrator')->remove_cap(self::CAPABILITY);

        $this->upgrade();

        $this->assertSame('legacy-hash', get_option(TrackingScriptService::OPTION_TRACKING_HASH));
        $this->assertTrue((bool) get_option(TrackingScriptService::OPTION_TRACKING_ACTIVE));
        $this->assertFalse(get_option(self::LEGACY_HASH_OPTION));
        $this->assertTrue(get_role('administrator')->has_cap(self::CAPABILITY));
        $this->assertSame($this->pluginVersion(), get_option(self::VERSION_OPTION));
    }

    public function testMigrationKeepsExistingTrackingHash(): void
    {
        delete_option(self::VERSION_OPTION);
        update_option(self::LEGACY_HASH_OPTION, 'legacy-hash');
        update_option(TrackingScriptService::OPTION_TRACKING_HASH, 'current-hash');

        $this->upgrade();

        $this->assertSame('current-hash', get_option(TrackingScriptService::OPTION_TRACKING_HASH));
    }

    public function testSameVersionDoesNotFireUpgrade(): void
    {
        update_option(self::VERSION_OPTION, $this->pluginVersion());
        $upgrades = did_action('metricool_plugin_version_upgrade');

        $this->upgrade();

        $this->assertSame($upgrades, did_action('metricool_plugin_version_upgrade'));
    }

    private function upgrade(): void
    {
        App::getInstance()->get(UpgradeController::class)->checkForUpgrades();
    }

    private function pluginVersion(): string
    {
        return App::getInstance()->get(EnvironmentConfig::class)->getString('plugin.version');
    }
}
