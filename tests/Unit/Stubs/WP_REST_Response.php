<?php

declare(strict_types=1);

// phpcs:ignoreFile -- Mirrors the WordPress class name and method names.

/**
 * Stub of the WordPress class `WP_REST_Response`, only for the unit suite.
 *
 * {@see \Metricool\Traits\HasRestAccess::sendHttpResponse()} creates the
 * REST response with `new \WP_REST_Response()`. WordPress is not loaded in a
 * unit test, so this class does not exist. Without this stub, a unit test of
 * a class that uses the trait, for example
 * {@see \Metricool\Http\Middleware\VerifyNonce}, stops with the error
 * `Class "WP_REST_Response" not found`.
 *
 * Other solutions do not work:
 * - Mockery cannot replace an object that the code creates with `new`.
 * - The class in the php-stubs/wordpress-stubs package has no method bodies,
 *   so `get_data()` and `get_status()` return null. That file also defines
 *   all WordPress functions, so Brain Monkey cannot mock them.
 *
 * The stub has only the methods that the unit tests use. The integration
 * suite loads WordPress and uses the real class.
 *
 * The class and method names must be the same as in WordPress, so the
 * PHPMD naming rules do not apply.
 *
 * @SuppressWarnings("PHPMD.CamelCaseClassName")
 * @SuppressWarnings("PHPMD.CamelCaseMethodName")
 */
class WP_REST_Response
{
    private const HTTP_OK = 200;

    /**
     * @var mixed
     */
    private $data;

    private int $status;

    /**
     * @param mixed $data
     */
    public function __construct($data = null, int $status = self::HTTP_OK)
    {
        $this->data = $data;
        $this->status = $status;
    }

    /**
     * @return mixed
     */
    public function get_data()
    {
        return $this->data;
    }

    public function get_status(): int
    {
        return $this->status;
    }
}
