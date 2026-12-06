<?php

declare(strict_types=1);

// phpcs:ignoreFile -- Mirrors the WordPress class name and method names.

/**
 * Minimal copy of the WordPress response class. Code under test creates it
 * with "new", so a Mockery double is not possible.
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
