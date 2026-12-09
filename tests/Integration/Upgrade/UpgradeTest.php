<?php

declare(strict_types=1);

namespace Metricool\Tests\Integration\Upgrade;

use Metricool\Bootstrap\App;
use Metricool\Tests\Integration\AbstractIntegrationTest;
use Metricool\Support\Helpers\Storages\EnvironmentConfig;

/**
 * Runs the upgrade check against the real options table.
 */
class UpgradeTest extends AbstractIntegrationTest
{
    private const UPGRADE_ACTION = 'metricool_plugin_version_upgrade';

    /**
     * An upgrade from an earlier version saves the current plugin version.
     */
    public function testUpgradeSavesCurrentVersion(): void
    {
        $earlierVersion = '2.0.0';

        $this->upgradeFrom($earlierVersion);

        $this->assertSame($this->readPluginVersion(), get_option(self::VERSION_OPTION));
    }

    /**
     * When the saved version is the current plugin version, the upgrade
     * action does not fire.
     */
    public function testSameVersionDoesNotFireUpgrade(): void
    {
        $upgradeCount = did_action(self::UPGRADE_ACTION);

        $this->upgradeFrom($this->readPluginVersion());

        $this->assertSame($upgradeCount, did_action(self::UPGRADE_ACTION));
    }

    /**
     * Reads the plugin version from the plugin config (`plugin.version` in
     * config/env.php).
     */
    private function readPluginVersion(): string
    {
        return App::getInstance()->get(EnvironmentConfig::class)->getString('plugin.version');
    }
}
