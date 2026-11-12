<?php

declare(strict_types=1);

namespace Metricool\Services;

class TrackingScriptService
{
    public const OPTION_TRACKING_HASH = 'metricool_tracking_script_hash';
    public const OPTION_TRACKING_ACTIVE = 'metricool_tracking_script_active';
    public const TRACKING_HASH_PATTERN = '/^[a-zA-Z0-9]+$/';

    /**
     * Stores the tracking hash in the database
     */
    public function storeTrackingHash(string $hash): self
    {
        update_option(self::OPTION_TRACKING_HASH, $hash, true);

        return $this;
    }

    public function activateTrackingWidget(): self
    {
        update_option(self::OPTION_TRACKING_ACTIVE, true, true);

        return $this;
    }

    /**
     * Returns if the user has enabled the widget in the settings
     */
    public function isTrackingWidgetActive(): bool
    {
        return (bool) get_option(self::OPTION_TRACKING_ACTIVE, false);
    }

    /**
     * Returns the hash from settings. The method returns an empty string for
     * an invalid stored hash. The plugin then treats it as no hash.
     */
    public function getTrackingHash(): string
    {
        $hash = (string) get_option(self::OPTION_TRACKING_HASH, '');

        return $this->isValidTrackingHash($hash) ? $hash : '';
    }

    /**
     * Checks if the hash has the format of a Metricool tracking hash. The
     * hash is only letters and numbers.
     */
    public function isValidTrackingHash(string $hash): bool
    {
        return preg_match(self::TRACKING_HASH_PATTERN, $hash) === 1;
    }
}
