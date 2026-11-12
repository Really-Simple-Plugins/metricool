<?php

declare(strict_types=1);

namespace Metricool\Http\Middleware;

use Metricool\Vendor\Carbon\Carbon;
use Metricool\Interfaces\MiddlewareInterface;

/**
 * Set the locale for the current request. The locale is determined by the user's locale, or the site's locale if the user is not logged in.
 * The previous locale is restored after the endpoint callback has returned its response, also when it throws an
 * exception. {@see \Metricool\Managers\EndpointManager::buildPipeline()} runs the endpoint callback inside $next.
 */
class SetLocale implements MiddlewareInterface
{
    public function handle(\WP_REST_Request $request, callable $next)
    {
        $locale = get_user_locale() ?: get_locale();
        $switched = switch_to_locale($locale);

        Carbon::setLocale($locale);

        try {
            return $next($request);
        } finally {
            if ($switched) {
                restore_previous_locale();
            }
        }
    }
}
