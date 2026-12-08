<?php

declare(strict_types=1);

namespace Metricool\Traits;

trait HasAllowlistControl
{
    /**
     * Check if the current user has the 'metricool_manage' capability.
     *
     * @internal This replaces Helper::user_can_manage()
     */
    public function userCanManage(): bool
    {
        return current_user_can('metricool_manage');
    }
}
