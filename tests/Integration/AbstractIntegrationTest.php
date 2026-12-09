<?php

declare(strict_types=1);

namespace Metricool\Tests\Integration;

use WP_UnitTestCase;
use Metricool\Bootstrap\App;
use Metricool\Controllers\UpgradeController;

/**
 * Base class for the integration tests. The tests run in real WordPress with
 * a real database, see bootstrap.php.
 */
abstract class AbstractIntegrationTest extends WP_UnitTestCase
{
    /**
     * The capability that the plugin gives to manage its settings.
     */
    protected const CAPABILITY = 'metricool_manage';

    /**
     * The option that has the plugin version of the last upgrade check.
     */
    protected const VERSION_OPTION = '_metricool_current_version';

    /**
     * WP_UnitTestCase runs this method before each test. The method name must
     * be the same as in WordPress, so the camelCase rules do not apply.
     *
     * @SuppressWarnings("PHPMD.CamelCaseMethodName")
     */
    public function set_up(): void // phpcs:ignore PSR1.Methods.CamelCapsMethodName.NotCamelCaps -- WordPress method name.
    {
        parent::set_up();

        $this->prepareTest();
    }

    /**
     * Override this method to prepare each test of the child class, for
     * example to set options, capabilities or globals. The method runs before
     * each test, after WordPress resets the database.
     */
    protected function prepareTest(): void
    {
    }

    /**
     * Saves the previous plugin version and runs the upgrade check of the
     * plugin.
     */
    protected function upgradeFrom(string $previousVersion): void
    {
        update_option(self::VERSION_OPTION, $previousVersion, false);

        App::getInstance()->get(UpgradeController::class)->checkForUpgrades();
    }
}
