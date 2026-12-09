<?php

declare(strict_types=1);

namespace Metricool\Tests\Integration\OtherPlugins;

use WP_REST_Request;
use Metricool\Bootstrap\App;
use Metricool\Services\CapabilityService;
use Metricool\Tests\Integration\AbstractIntegrationTest;

/**
 * Checks the nonce rule of the plugin action route. Unit tests mock
 * wp_verify_nonce(), so they cannot prove this behaviour.
 */
class PluginActionNonceTest extends AbstractIntegrationTest
{
    private const HTTP_FORBIDDEN = 403;
    private const NONCE_ACTION = 'metricool_nonce';
    private const WRITE_ROUTE = '/metricool/v1/do_plugin_action';

    /**
     * Gives the default roles the manage capability and logs in an
     * administrator, so only the nonce decides the result.
     */
    protected function prepareTest(): void
    {
        App::getInstance()->get(CapabilityService::class)->addSiteCapability(self::CAPABILITY);

        $administratorId = self::factory()->user->create(['role' => 'administrator']);

        wp_set_current_user($administratorId);
    }

    /**
     * A POST request without a nonce gets a 403 response, also for an
     * administrator.
     */
    public function testPostWithoutNonceIsForbidden(): void
    {
        $response = rest_do_request($this->postJsonRequest([]));

        $this->assertSame(self::HTTP_FORBIDDEN, $response->get_status());
        $this->assertSame('Forbidden', $response->get_data()['message']);
    }

    /**
     * A nonce for a different action does not pass the nonce check.
     */
    public function testPostWithNonceForOtherActionIsForbidden(): void
    {
        $response = rest_do_request($this->postJsonRequest([
            'nonce' => wp_create_nonce('other_action'),
        ]));

        $this->assertSame(self::HTTP_FORBIDDEN, $response->get_status());
    }

    /**
     * A valid nonce passes the nonce check. The request then gets to the
     * endpoint, which reports that it does not know the plugin slug.
     */
    public function testPostWithValidNoncePassesNonceCheck(): void
    {
        $unknownPluginSlug = 'not-an-other-plugin';
        $expectedMessage = 'Plugin not found';

        $response = rest_do_request($this->postJsonRequest([
            'nonce' => wp_create_nonce(self::NONCE_ACTION),
            'slug' => $unknownPluginSlug,
        ]));

        $this->assertNotSame(self::HTTP_FORBIDDEN, $response->get_status());
        $this->assertSame($expectedMessage, $response->get_data()['message']);
    }

    /**
     * Makes a POST request to the plugin action route with a JSON body, as
     * the plugin dashboard sends it.
     *
     * @param array<string, string> $body
     */
    private function postJsonRequest(array $body): WP_REST_Request
    {
        $request = new WP_REST_Request('POST', self::WRITE_ROUTE);
        $request->set_header('Content-Type', 'application/json');
        $request->set_body(wp_json_encode($body));

        return $request;
    }
}
