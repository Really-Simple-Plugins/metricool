<?php

declare(strict_types=1);

namespace Metricool\Support\Helpers\Storages;

use Metricool\Support\Helpers\DeferredObject;
use Metricool\Support\Helpers\Storage;

final class MetricoolLinksConfig extends DeferredObject
{
    /**
     * @inheritDoc
     */
    protected function deferredClassString(): string
    {
        return Storage::class;
    }

    /**
     * @inheritDoc
     */
    protected function deferredConstructArguments(): array
    {
        return [
            'items' => $this->getStorageItems(),
        ];
    }

    /**
     * Method automatically resolves the environment configuration file.
     */
    private function getStorageItems(): array
    {
        return require dirname(__FILE__, 5) . '/config/links.php';
    }
}
