<?php

declare(strict_types=1);

namespace Metricool\Tests\Integration;

use Metricool\Bootstrap\App;
use Metricool\Services\CapabilityService;
use WP_REST_Request;
use WP_UnitTestCase;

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

    public function testAdministratorGetsTheManageCapabilityAndEditorDoesNot(): void
    {
        $this->assertTrue(get_role('administrator')->has_cap(self::CAPABILITY));
        $this->assertFalse(get_role('editor')->has_cap(self::CAPABILITY));
    }

    public function testAdministratorCanReadRoute(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $response = rest_do_request(new WP_REST_Request('GET', self::READ_ROUTE));

        $this->assertSame(self::HTTP_OK, $response->get_status());
    }

    public function testEditorCannotReadRoute(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'editor']));

        $response = rest_do_request(new WP_REST_Request('GET', self::READ_ROUTE));

        $this->assertSame(self::HTTP_FORBIDDEN, $response->get_status());
    }

    public function testVisitorCannotReadRoute(): void
    {
        wp_set_current_user(0);

        $response = rest_do_request(new WP_REST_Request('GET', self::READ_ROUTE));

        $this->assertSame(self::HTTP_UNAUTHORIZED, $response->get_status());
    }

    public function testPostWithoutNonceIsForbidden(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $response = rest_do_request($this->postJsonRequest(self::WRITE_ROUTE, []));

        $this->assertSame(self::HTTP_FORBIDDEN, $response->get_status());
        $this->assertSame('Forbidden', $response->get_data()['message']);
    }

    public function testPostWithNonceForOtherActionIsForbidden(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $response = rest_do_request($this->postJsonRequest(self::WRITE_ROUTE, [
            'nonce' => wp_create_nonce('other_action'),
        ]));

        $this->assertSame(self::HTTP_FORBIDDEN, $response->get_status());
    }

    public function testPostWithValidNoncePassesNonceCheck(): void
    {
        wp_set_current_user(self::factory()->user->create(['role' => 'administrator']));

        $response = rest_do_request($this->postJsonRequest(self::WRITE_ROUTE, [
            'nonce' => wp_create_nonce(self::NONCE_ACTION),
            'slug' => 'not-an-other-plugin',
        ]));

        $this->assertNotSame(self::HTTP_FORBIDDEN, $response->get_status());
        $this->assertSame('Plugin not found', $response->get_data()['message']);
    }

    private function postJsonRequest(string $route, array $body): WP_REST_Request
    {
        $request = new WP_REST_Request('POST', $route);
        $request->set_header('Content-Type', 'application/json');
        $request->set_body(wp_json_encode($body));

        return $request;
    }
}
