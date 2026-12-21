<?php

declare(strict_types=1);

namespace Metricool\Tests\Unit\Http\Middleware;

use Mockery;
use Brain\Monkey\Functions;
use Metricool\Tests\Unit\AbstractUnitTest;
use Metricool\Http\Middleware\VerifyNonce;

/**
 * Tests that {@see VerifyNonce} checks the nonce only for requests that
 * change data.
 */
class VerifyNonceTest extends AbstractUnitTest
{
    /**
     * The value that `wp_verify_nonce()` returns for a nonce that the site
     * made in the last 12 hours.
     */
    private const NONCE_VALID_IN_CURRENT_TICK = 1;

    private const NONCE_ACTION = 'metricool_nonce';
    private const NEXT_HANDLER_RESULT = 'next';
    private const HTTP_FORBIDDEN = 403;

    /**
     * The middleware sanitizes and unslashes the nonce before the check. Both
     * functions return the nonce unchanged, so a test can expect the nonce
     * that it sends.
     */
    protected function prepareTest(): void
    {
        Functions\when('sanitize_text_field')->returnArg();
        Functions\when('wp_unslash')->returnArg();
    }

    /**
     * A GET request goes to the next handler without a nonce check. The
     * request has a string nonce, because the nonce check also rejects a
     * nonce that is not a string.
     */
    public function testGetRequestSkipsNonceCheck(): void
    {
        Functions\expect('wp_verify_nonce')->never();

        $middleware = new VerifyNonce();
        $request = $this->mockRequest('GET', 'invalid');

        $response = $middleware->handle($request, $this->makeNextHandler());

        $this->assertSame(self::NEXT_HANDLER_RESULT, $response);
    }

    /**
     * A POST request with a valid nonce goes to the next handler.
     */
    public function testPostWithValidNonceCallsNext(): void
    {
        $mockValidNonce = 'valid';

        Functions\expect('wp_verify_nonce')
            ->once()
            ->with($mockValidNonce, self::NONCE_ACTION)
            ->andReturn(self::NONCE_VALID_IN_CURRENT_TICK);

        $middleware = new VerifyNonce();
        $response = $middleware->handle(
            $this->mockRequest('POST', $mockValidNonce),
            $this->makeNextHandler(),
        );

        $this->assertSame(self::NEXT_HANDLER_RESULT, $response);
    }

    /**
     * A request that changes data and has no valid nonce gets a 403 response.
     * The next handler does not run.
     *
     * @dataProvider rejectedRequestProvider
     * @param mixed $mockNonceValue Has the value of the validity it mocks
     */
    public function testModifyingRequestWithoutValidNonceIsForbidden(string $method, $mockNonceValue): void
    {
        Functions\when('wp_verify_nonce')->justReturn(false);

        $request = $this->mockRequest($method, $mockNonceValue);
        $next = function (): void {
            $this->fail('The middleware must not call the next handler.');
        };

        $middleware = new VerifyNonce();
        $response = $middleware->handle($request, $next);

        $this->assertInstanceOf(\WP_REST_Response::class, $response);
        $this->assertSame(self::HTTP_FORBIDDEN, $response->get_status());
        $this->assertSame('Forbidden', $response->get_data()['message']);
    }

    /**
     * @return array<string, array{string, mixed}> The HTTP method and the
     * nonce of each request that the middleware must reject.
     */
    public function rejectedRequestProvider(): array
    {
        return [
            'POST without nonce' => ['POST', null],
            'POST with invalid nonce' => ['POST', 'invalid'],
            'DELETE with array nonce' => ['DELETE', ['invalid']],
            'PUT with invalid nonce' => ['PUT', 'invalid'],
            'PATCH with invalid nonce' => ['PATCH', 'invalid'],
        ];
    }

    /**
     * @param mixed $nonce
     */
    private function mockRequest(string $method, $nonce): \WP_REST_Request
    {
        $request = Mockery::mock(\WP_REST_Request::class);
        $request->shouldReceive('get_method')->andReturn($method);
        $request->shouldReceive('get_param')->with('nonce')->andReturn($nonce);

        return $request;
    }

    /**
     * Makes a next handler that returns {@see NEXT_HANDLER_RESULT}, so a test
     * can see that the middleware called it.
     */
    private function makeNextHandler(): callable
    {
        return function (): string {
            return self::NEXT_HANDLER_RESULT;
        };
    }
}
