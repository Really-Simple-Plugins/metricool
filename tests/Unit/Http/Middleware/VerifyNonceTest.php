<?php

declare(strict_types=1);

namespace Metricool\Tests\Unit\Http\Middleware;

use Brain\Monkey\Functions;
use Metricool\Http\Middleware\VerifyNonce;
use Metricool\Tests\Unit\AbstractTestCase;
use Mockery;

class VerifyNonceTest extends AbstractTestCase
{
    private const NONCE_VALID_IN_CURRENT_TICK = 1;
    private const NEXT_HANDLER_RESULT = 'next';
    private const HTTP_FORBIDDEN = 403;

    /**
     * The middleware sanitizes and unslashes the nonce before the check. Both
     * functions return the nonce unchanged, so a test can expect the nonce
     * that it sends.
     */
    protected function setUpFunctionStubs(): void
    {
        Functions\when('sanitize_text_field')->returnArg();
        Functions\when('wp_unslash')->returnArg();
    }

    public function testGetRequestSkipsNonceCheck(): void
    {
        Functions\expect('wp_verify_nonce')->never();

        $response = (new VerifyNonce())->handle($this->mockRequest('GET', 'invalid'), $this->makeNextHandler());

        $this->assertSame(self::NEXT_HANDLER_RESULT, $response);
    }

    public function testPostWithValidNonceCallsNext(): void
    {
        $nonce = 'valid';
        Functions\expect('wp_verify_nonce')->once()->with($nonce, 'metricool_nonce')->andReturn(self::NONCE_VALID_IN_CURRENT_TICK);

        $response = (new VerifyNonce())->handle($this->mockRequest('POST', $nonce), $this->makeNextHandler());

        $this->assertSame(self::NEXT_HANDLER_RESULT, $response);
    }

    /**
     * @dataProvider rejectedRequestProvider
     * @param mixed $nonce
     */
    public function testModifyingRequestWithoutValidNonceIsForbidden(string $method, $nonce): void
    {
        Functions\when('wp_verify_nonce')->justReturn(false);

        $next = function (): void {
            $this->fail('The middleware must not call the next handler.');
        };

        $response = (new VerifyNonce())->handle($this->mockRequest($method, $nonce), $next);

        $this->assertInstanceOf(\WP_REST_Response::class, $response);
        $this->assertSame(self::HTTP_FORBIDDEN, $response->get_status());
        $this->assertSame('Forbidden', $response->get_data()['message']);
    }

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

    private function makeNextHandler(): callable
    {
        return function (): string {
            return self::NEXT_HANDLER_RESULT;
        };
    }
}
