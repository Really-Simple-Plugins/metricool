<?php

declare(strict_types=1);

namespace Metricool\Tests\Integration\Capabilities;

use Metricool\Bootstrap\App;
use Metricool\Services\CapabilityService;
use Metricool\Tests\Integration\AbstractIntegrationTest;

/**
 * Checks which roles get the manage capability of the plugin.
 */
class ManageCapabilityTest extends AbstractIntegrationTest
{
    /**
     * The plugin activation gives the manage capability to the administrator
     * role only.
     */
    public function testAdministratorGetsTheManageCapabilityAndEditorDoesNot(): void
    {
        App::getInstance()->get(CapabilityService::class)->addSiteCapability(self::CAPABILITY);

        $this->assertTrue(get_role('administrator')->has_cap(self::CAPABILITY));
        $this->assertFalse(get_role('editor')->has_cap(self::CAPABILITY));
    }
}
