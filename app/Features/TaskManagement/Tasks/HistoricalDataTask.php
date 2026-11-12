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
    protected bool $required = false;

    /**
     * @inheritDoc
     */
    protected bool $premium = true;

    private EnvironmentConfig $env;

    /**
     * Set the version here, not as a property default. A property default also
     * applies to stored tasks.
     *
     * @version 1.0.1 The task is now dismissable and the action text is "View plans".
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
        return __('Gain access to analytics with unlimited historical data.', 'metricool');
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
