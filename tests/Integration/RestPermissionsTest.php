<?php

declare(strict_types=1);

namespace Metricool\Tests\Integration;

use WP_REST_Request;
use WP_UnitTestCase;
use Metricool\Bootstrap\App;
use Metricool\Services\CapabilityService;

/**
 * Checks the REST permission and nonce rules against real WordPress. Unit
 * tests mock current_user_can() and wp_verify_nonce(), so they cannot prove
 * this behaviour.
 */
class RestPermissionsTest extends WP_UnitTestCase
{
    private const HTTP_OK = 200;
    private const HTTP_UNAUTHORIZED = 401;
    private const HTTP_FORBIDDEN = 403;
    private const NONCE_ACTION = 'metricool_nonce';
    private const READ_ROUTE = '/metricool/v1/other_plugins_data';
    private const WRITE_ROUTE = '/metricool/v1/do_plugin_action';
    private const CAPABILITY = 'metricool_manage';

    /**
     * WP_UnitTestCase runs this method before each test. It gives the default
     * roles the manage capability, as the plugin activation does. The method
     * name must be the same as in WordPress, so the camelCase rules do not
     * apply.
     *
     * @SuppressWarnings("PHPMD.CamelCaseMethodName")
     */
    public function set_up(): void // phpcs:ignore PSR1.Methods.CamelCapsMethodName.NotCamelCaps -- WordPress method name.
    {
        parent::set_up();
        App::getInstance()->get(CapabilityService::class)->addSiteCapability(self::CAPABILITY);
    }

    /**
     * The plugin gives the manage capability to the administrator role only.
     */
    public function testAdministratorGetsTheManageCapabilityAndEditorDoesNot(): void
    {
        $this->assertTrue(get_role('administrator')->has_cap(self::CAPABILITY));
        $this->assertFalse(get_role('editor')->has_cap(self::CAPABILITY));
    }

    /**
     * An administrator can read the plugin data with a GET request.
     */
    public function testAdministratorCanReadRoute(): void
    {
        $administratorId = self::factory()->user->create(['role' => 'administrator']);

        wp_set_current_user($administratorId);

        $response = rest_do_request(new WP_REST_Request('GET', self::READ_ROUTE));

        $this->assertSame(self::HTTP_OK, $response->get_status());
    }

    /**
     * An editor gets a 403 response, because the editor role does not have the
     * manage capability.
     */
    public function testEditorCannotReadRoute(): void
    {
        $editorId = self::factory()->user->create(['role' => 'editor']);

        wp_set_current_user($editorId);

        $response = rest_do_request(new WP_REST_Request('GET', self::READ_ROUTE));

        $this->assertSame(self::HTTP_FORBIDDEN, $response->get_status());
    }

    /**
     * A visitor who is not logged in gets a 401 response. WordPress uses the
     * user ID 0 for a visitor.
     */
    public function testVisitorCannotReadRoute(): void
    {
        $visitorId = 0;

        wp_set_current_user($visitorId);

        $response = rest_do_request(new WP_REST_Request('GET', self::READ_ROUTE));

        $this->assertSame(self::HTTP_UNAUTHORIZED, $response->get_status());
    }

    /**
     * A POST request without a nonce gets a 403 response, also for an
     * administrator.
     */
    public function testPostWithoutNonceIsForbidden(): void
    {
        $administratorId = self::factory()->user->create(['role' => 'administrator']);
        $expectedMessage = 'Forbidden';

        wp_set_current_user($administratorId);

        $response = rest_do_request($this->postJsonRequest(self::WRITE_ROUTE, []));

        $this->assertSame(self::HTTP_FORBIDDEN, $response->get_status());
        $this->assertSame($expectedMessage, $response->get_data()['message']);
    }

    /**
     * A nonce for a different action does not pass the nonce check.
     */
    public function testPostWithNonceForOtherActionIsForbidden(): void
    {
        $administratorId = self::factory()->user->create(['role' => 'administrator']);
        $otherNonceAction = 'other_action';

        wp_set_current_user($administratorId);

        $response = rest_do_request($this->postJsonRequest(self::WRITE_ROUTE, [
            'nonce' => wp_create_nonce($otherNonceAction),
        ]));

        $this->assertSame(self::HTTP_FORBIDDEN, $response->get_status());
    }

    /**
     * A valid nonce passes the nonce check. The request then gets to the
     * endpoint, which reports that it does not know the plugin slug.
     */
    public function testPostWithValidNoncePassesNonceCheck(): void
    {
        $administratorId = self::factory()->user->create(['role' => 'administrator']);
        $unknownPluginSlug = 'not-an-other-plugin';
        $expectedMessage = 'Plugin not found';

        wp_set_current_user($administratorId);

        $response = rest_do_request($this->postJsonRequest(self::WRITE_ROUTE, [
            'nonce' => wp_create_nonce(self::NONCE_ACTION),
            'slug' => $unknownPluginSlug,
        ]));

        $this->assertNotSame(self::HTTP_FORBIDDEN, $response->get_status());
        $this->assertSame($expectedMessage, $response->get_data()['message']);
    }

    /**
     * Makes a POST request with a JSON body, as the plugin dashboard sends it.
     *
     * @param array<string, string> $body
     */
    private function postJsonRequest(string $route, array $body): WP_REST_Request
    {
        $request = new WP_REST_Request('POST', $route);
        $request->set_header('Content-Type', 'application/json');
        $request->set_body(wp_json_encode($body));

        return $request;
    }
}
