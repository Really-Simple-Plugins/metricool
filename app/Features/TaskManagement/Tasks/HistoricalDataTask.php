<?php

declare(strict_types=1);

namespace Metricool\Features\TaskManagement\Tasks;

use Metricool\Support\Helpers\MetricoolUrl;
use Metricool\Support\Helpers\Storages\EnvironmentConfig;

class HistoricalDataTask extends AbstractTask
{
    public const IDENTIFIER = 'store_historical_data';

    /**
     * @inheritDoc
     */
    protected bool $required = true;

    /**
     * @inheritDoc
     */
    protected bool $premium = false;

    private EnvironmentConfig $env;

    /**
     * Version 1.0.1: the wording and the premium flag changed. Set the
     * version here, not as a property default. A property default also
     * applies to stored tasks.
     */
    public function __construct(EnvironmentConfig $env)
    {
        $this->env = $env;
        $this->version = '1.0.1';
    }

    /**
     * @inheritDoc
     */
    public function getText(): string
    {
        return __('Your Metricool plan limits the historical data. Continue for free, or choose a paid plan for unlimited historical data.', 'metricool');
    }

    /**
     * @inheritDoc
     */
    public function getAction(): array
    {
        return [
            'text' => __('View plans', 'metricool'),
            'link' => MetricoolUrl::adminUrl($this->env->getUrl('metricool.upgrade_premium_url')),
            'target' => '_blank',
        ];
    }
}
