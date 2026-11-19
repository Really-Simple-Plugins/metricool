<?php

declare(strict_types=1);

namespace Metricool\Support\Helpers\Storages;

use Metricool\Support\Helpers\DeferredObject;
use Metricool\Support\Helpers\Storage;

/**
 * Provides the Metricool URLS from config/links.php.
 *
 * @mixin Storage This class acts as a proxy to Storage. All method calls are
 * resolved dynamically through {@see DeferredObject::__call()}
 */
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
     * Load the link items from the links configuration file.
     */
    private function getStorageItems(): array
    {
        return require dirname(__FILE__, 5) . '/config/links.php';
    }
}
