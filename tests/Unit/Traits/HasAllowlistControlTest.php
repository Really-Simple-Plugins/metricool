<?php

declare(strict_types=1);

namespace Metricool\Tests\Unit\Traits;

use Brain\Monkey\Functions;
use Metricool\Tests\Unit\AbstractTestCase;
use Metricool\Traits\HasAllowlistControl;

/**
 * Tests the capability check of {@see HasAllowlistControl}.
 */
class HasAllowlistControlTest extends AbstractTestCase
{
    private const MANAGE_CAPABILITY = 'metricool_manage';

    /**
     * `userCanManage()` gives the result of the WordPress capability check
     * for the Metricool capability.
     */
    public function testUserCanManageChecksMetricoolCapability(): void
    {
        $classWithTrait = new class {
            use HasAllowlistControl;
        };
        Functions\expect('current_user_can')
            ->once()
            ->with(self::MANAGE_CAPABILITY)
            ->andReturn(false);

        $userCanManage = $classWithTrait->userCanManage();

        $this->assertFalse($userCanManage);
    }
}
