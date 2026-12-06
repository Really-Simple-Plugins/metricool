<?php

declare(strict_types=1);

namespace Metricool\Tests\Unit\Traits;

use Brain\Monkey\Functions;
use Metricool\Tests\Unit\AbstractTestCase;
use Metricool\Traits\HasAllowlistControl;

class HasAllowlistControlTest extends AbstractTestCase
{
    public function testUserCanManageChecksMetricoolCapability(): void
    {
        $subject = new class {
            use HasAllowlistControl;
        };

        Functions\expect('current_user_can')->once()->with('metricool_manage')->andReturn(false);

        $this->assertFalse($subject->userCanManage());
    }
}
