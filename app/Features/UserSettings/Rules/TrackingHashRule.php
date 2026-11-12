<?php

declare(strict_types=1);

namespace Metricool\Features\UserSettings\Rules;

use Metricool\Services\TrackingScriptService;
use Metricool\Support\Validation\Rules\AbstractRule;

class TrackingHashRule extends AbstractRule
{
    /**
     * Checks if the value has the format of a Metricool tracking hash
     * @inheritDoc
     */
    public function validate(string $field, $value, array $data): void
    {
        if (preg_match(TrackingScriptService::TRACKING_HASH_PATTERN, (string) $value) !== 1) {
            $this->fail(esc_html__('Please enter a valid tracking hash', 'metricool'));
        }
    }
}
