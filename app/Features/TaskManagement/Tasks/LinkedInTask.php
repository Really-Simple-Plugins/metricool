<?php

declare(strict_types=1);

namespace Metricool\Features\TaskManagement\Tasks;

use Metricool\Support\Helpers\MetricoolUrl;
use Metricool\Support\Helpers\Storages\EnvironmentConfig;

class LinkedInTask extends AbstractTask
{
    public const IDENTIFIER = 'connect_linkedin';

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
     * @version 1.0.1 The task is now dismissable.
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
        return __('Connect your LinkedIn account', 'metricool');
    }

    /**
     * @inheritDoc
     */
    public function getAction(): array
    {
        return [
            'text' => __('Connect', 'metricool'),
            'link' => MetricoolUrl::adminUrl($this->env->getUrl('metricool.connect_linkedin_url')),
            'target' => '_blank',
        ];
    }
}
