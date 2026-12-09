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
class UpgradeTest extends AbstractIntegrationTest
{
    private const UPGRADE_ACTION = 'metricool_plugin_version_upgrade';
    private const VERSION_OPTION = '_metricool_current_version';
    private const LEGACY_HASH_OPTION = 'metricool_profile_id';

    /**
     * A site without a saved plugin version runs the legacy upgrade. The
     * upgrade moves the legacy profile hash to the tracking settings and
     * activates tracking. It also gives the administrator role
     * the manage capability and saves the current plugin version.
     */
    public function testLegacyUpgradeMigratesTrackingSettings(): void
    {
        $legacyHash = 'legacy-hash';

        delete_option(self::VERSION_OPTION);
        update_option(self::LEGACY_HASH_OPTION, $legacyHash, false);
        get_role('administrator')->remove_cap(self::CAPABILITY);

        $this->fireUpgradeCheck();

        $this->assertSame($legacyHash, get_option(TrackingScriptService::OPTION_TRACKING_HASH));
        $this->assertTrue((bool) get_option(TrackingScriptService::OPTION_TRACKING_ACTIVE));
        $this->assertFalse(get_option(self::LEGACY_HASH_OPTION));
        $this->assertTrue(get_role('administrator')->has_cap(self::CAPABILITY));
        $this->assertSame($this->readPluginVersion(), get_option(self::VERSION_OPTION));
    }

    /**
     * The migration does not replace a tracking hash that the site already
     * has with the legacy profile hash.
     */
    public function testMigrationKeepsExistingTrackingHash(): void
    {
        $legacyHash = 'legacy-hash';
        $currentHash = 'current-hash';

        delete_option(self::VERSION_OPTION);
        update_option(self::LEGACY_HASH_OPTION, $legacyHash, false);
        update_option(TrackingScriptService::OPTION_TRACKING_HASH, $currentHash, true);

        $this->fireUpgradeCheck();

        $this->assertSame($currentHash, get_option(TrackingScriptService::OPTION_TRACKING_HASH));
    }

    /**
     * When the saved version is the current plugin version, the upgrade
     * action does not fire.
     */
    public function testSameVersionDoesNotFireUpgrade(): void
    {
        $upgradeCount = did_action(self::UPGRADE_ACTION);

        update_option(self::VERSION_OPTION, $this->readPluginVersion(), false);

        $this->fireUpgradeCheck();

        $this->assertSame($upgradeCount, did_action(self::UPGRADE_ACTION));
    }

    /**
     * Runs the upgrade check of the plugin controller directly. The
     * controllers loaded hook also runs other callbacks, so the test does not
     * fire that hook.
     */
    private function fireUpgradeCheck(): void
    {
        App::getInstance()->get(UpgradeController::class)->checkForUpgrades();
    }

    /**
     * Reads the plugin version from the plugin config (`plugin.version` in
     * config/env.php), not from the plugin file header.
     */
    private function readPluginVersion(): string
    {
        return App::getInstance()->get(EnvironmentConfig::class)->getString('plugin.version');
    }
}
