<?php

declare(strict_types=1);

// phpcs:ignoreFile -- Mirrors the WordPress class name and method names.

/**
 * Minimal copy of the WordPress REST response class, for code under test that
 * creates a response with `new`. Mockery cannot replace a class that the code
 * creates with `new`. The class in the wordpress-stubs package has no method
 * bodies, so `get_data()` and `get_status()` return nothing there.
 */
class WP_REST_Response
{
    private const HTTP_OK = 200;

    private $data;
    private int $status;

    public function __construct($data = null, int $status = self::HTTP_OK)
    {
        $this->data = $data;
        $this->status = $status;
    }

    public function get_data()
    {
        return $this->data;
    }

    public function get_status(): int
    {
        return $this->status;
    }
}
