<?php

declare(strict_types=1);

namespace Metricool\Tests\Integration\OtherPlugins;

use WP_REST_Request;
use Metricool\Bootstrap\App;
use Metricool\Services\CapabilityService;
use Metricool\Tests\Integration\AbstractIntegrationTest;

/**
 * Checks which users can read the other plugins data. Unit tests mock
 * current_user_can(), so they cannot prove this behaviour.
 */
class OtherPluginsDataAccessTest extends AbstractIntegrationTest
{
    private const HTTP_OK = 200;
    private const HTTP_UNAUTHORIZED = 401;
    private const HTTP_FORBIDDEN = 403;
    private const READ_ROUTE = '/metricool/v1/other_plugins_data';

    /**
     * Gives the default roles the manage capability, as the plugin activation
     * does.
     */
    protected function prepareTest(): void
    {
        App::getInstance()->get(CapabilityService::class)->addSiteCapability(self::CAPABILITY);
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
}
