<?php

declare(strict_types=1);

namespace Metricool\Tests\Integration\Tracking;

use Metricool\Services\TrackingScriptService;
use Metricool\Tests\Integration\AbstractIntegrationTest;

/**
 * Runs the migration of the legacy tracking settings against the real
 * options table.
 */
class TrackingMigrationTest extends AbstractIntegrationTest
{
    private const LEGACY_HASH_OPTION = 'metricool_profile_id';
    private const NO_SAVED_VERSION = '';

    /**
     * A site without a saved plugin version runs the legacy upgrade. The
     * upgrade moves the legacy profile hash to the tracking settings and
     * activates tracking.
     */
    public function testLegacyUpgradeMigratesTrackingSettings(): void
    {
        $legacyHash = 'legacy-hash';

        update_option(self::LEGACY_HASH_OPTION, $legacyHash, false);

        $this->upgradeFrom(self::NO_SAVED_VERSION);

        $this->assertSame($legacyHash, get_option(TrackingScriptService::OPTION_TRACKING_HASH));
        $this->assertTrue((bool) get_option(TrackingScriptService::OPTION_TRACKING_ACTIVE));
        $this->assertFalse(get_option(self::LEGACY_HASH_OPTION));
    }

    /**
     * The migration does not replace a tracking hash that the site already
     * has with the legacy profile hash.
     */
    public function testMigrationKeepsExistingTrackingHash(): void
    {
        $legacyHash = 'legacy-hash';
        $currentHash = 'current-hash';

        update_option(self::LEGACY_HASH_OPTION, $legacyHash, false);
        update_option(TrackingScriptService::OPTION_TRACKING_HASH, $currentHash, true);

        $this->upgradeFrom(self::NO_SAVED_VERSION);

        $this->assertSame($currentHash, get_option(TrackingScriptService::OPTION_TRACKING_HASH));
    }
}
