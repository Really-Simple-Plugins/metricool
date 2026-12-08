<?php

declare(strict_types=1);

namespace Metricool\Tests\Integration;

use Metricool\Bootstrap\App;
use Metricool\Services\TrackingScriptService;
use Metricool\Support\Helpers\Storages\EnvironmentConfig;
use WP_UnitTestCase;

/**
 * Runs the upgrade flow and the migrations against the real options table.
 */
class UpgradeTest extends WP_UnitTestCase
{
    private const UPGRADE_ACTION = 'metricool_plugin_version_upgrade';
    private const VERSION_OPTION = '_metricool_current_version';
    private const LEGACY_HASH_OPTION = 'metricool_profile_id';
    private const CAPABILITY = 'metricool_manage';

    public function testLegacyUpgradeMigratesTrackingSettings(): void
    {
        delete_option(self::VERSION_OPTION);
        update_option(self::LEGACY_HASH_OPTION, ' legacy-hash ', false);
        get_role('administrator')->remove_cap(self::CAPABILITY);

        $this->fireUpgradeCheck();

        $this->assertSame('legacy-hash', get_option(TrackingScriptService::OPTION_TRACKING_HASH));
        $this->assertTrue((bool) get_option(TrackingScriptService::OPTION_TRACKING_ACTIVE));
        $this->assertFalse(get_option(self::LEGACY_HASH_OPTION));
        $this->assertTrue(get_role('administrator')->has_cap(self::CAPABILITY));
        $this->assertSame($this->readPluginVersion(), get_option(self::VERSION_OPTION));
    }

    public function testMigrationKeepsExistingTrackingHash(): void
    {
        delete_option(self::VERSION_OPTION);
        update_option(self::LEGACY_HASH_OPTION, 'legacy-hash', false);
        update_option(TrackingScriptService::OPTION_TRACKING_HASH, 'current-hash', true);

        $this->fireUpgradeCheck();

        $this->assertSame('current-hash', get_option(TrackingScriptService::OPTION_TRACKING_HASH));
    }

    public function testSameVersionDoesNotFireUpgrade(): void
    {
        update_option(self::VERSION_OPTION, $this->readPluginVersion(), false);
        $upgradeCount = did_action(self::UPGRADE_ACTION);

        $this->fireUpgradeCheck();

        $this->assertSame($upgradeCount, did_action(self::UPGRADE_ACTION));
    }

    private function fireUpgradeCheck(): void
    {
        do_action('metricool_plugin_controllers_loaded');
    }

    private function readPluginVersion(): string
    {
        return App::getInstance()->get(EnvironmentConfig::class)->getString('plugin.version');
    }
}
