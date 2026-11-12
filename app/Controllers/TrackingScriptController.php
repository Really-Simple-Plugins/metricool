<?php

declare(strict_types=1);

namespace Metricool\Controllers;

if (!defined('ABSPATH')) {
    exit;
}

use Metricool\Services\TrackingScriptService;
use Metricool\Interfaces\ControllerInterface;
use Metricool\Support\Helpers\Storages\EnvironmentConfig;

class TrackingScriptController implements ControllerInterface
{
    private EnvironmentConfig $env;
    private TrackingScriptService $service;

    public function __construct(EnvironmentConfig $env, TrackingScriptService $service)
    {
        $this->env = $env;
        $this->service = $service;
    }

    public function register(): void
    {
        add_action('wp_enqueue_scripts', [$this, 'enqueueTrackingScript']);
    }

    /**
     * Enqueue the remote tracking script in the footer and add the tracker
     * call after it. The code encodes the hash as JSON for the JavaScript
     * context.
     */
    public function enqueueTrackingScript(): void
    {
        if ($this->canRenderTrackingScript() === false) {
            return;
        }

        wp_enqueue_script(
            'metricool_tracking_script',
            $this->env->getUrl('metricool.tracking_script_url'),
            [],
            null,
            true
        );

        wp_add_inline_script(
            'metricool_tracking_script',
            sprintf(
                'beTracker.t(%s);',
                wp_json_encode(['hash' => $this->service->getTrackingHash()], JSON_HEX_TAG)
            )
        );
    }

    /**
     * Checks if the tracking script can be rendered. Only if the tracking hash
     * is set and the user has enabled the widget.
     */
    private function canRenderTrackingScript(): bool
    {
        $outOfScope = (is_admin() || is_feed() || is_robots() || is_trackback());
        $trackingHashIsNotEmpty = (strlen($this->service->getTrackingHash()) > 0);

        return $trackingHashIsNotEmpty && $this->service->isTrackingWidgetActive() && ($outOfScope === false);
    }
}
