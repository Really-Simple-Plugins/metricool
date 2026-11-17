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
     * Enqueue an inline loader in the footer that loads the remote tracking
     * script async. WordPress cannot load a script async or deferred when it
     * has an inline script in the 'after' position. Thus the handle has no
     * source, and the loader does these steps in the browser:
     * 1. Add the tracking script with the async attribute to the head.
     * 2. Call beTracker.t() when the tracking script is loaded.
     *
     * The page does not wait for the tracking script. When the tracking script
     * cannot load, the loader does not call the tracker. The URL and the hash
     * are encoded as JSON for the JavaScript context.
     */
    public function enqueueTrackingScript(): void
    {
        if ($this->canRenderTrackingScript() === false) {
            return;
        }

        wp_register_script('metricool_tracking_script', false, [], null, true);
        wp_enqueue_script('metricool_tracking_script');

        wp_add_inline_script(
            'metricool_tracking_script',
            sprintf(
                '(function(u,c){var s=document.createElement("script");s.src=u;s.async=true;'
                . 's.onload=function(){beTracker.t(c);};document.head.appendChild(s);})(%s,%s);',
                wp_json_encode($this->env->getUrl('metricool.tracking_script_url'), JSON_HEX_TAG),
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
