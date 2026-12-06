<?php

declare(strict_types=1);

namespace Metricool\Tests\Unit\Http\Middleware;

use Brain\Monkey\Functions;
use Metricool\Http\Middleware\VerifyNonce;
use Metricool\Tests\Unit\AbstractTestCase;
use Mockery;

class VerifyNonceTest extends AbstractTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        Functions\when('sanitize_text_field')->returnArg();
        Functions\when('wp_unslash')->returnArg();
    }

    public function testGetRequestSkipsNonceCheck(): void
    {
        Functions\expect('wp_verify_nonce')->never();

        $response = (new VerifyNonce())->handle($this->request('GET', null), $this->next());

        $this->assertSame('next', $response);
    }

    public function testPostWithValidNonceCallsNext(): void
    {
        $nonce = 'valid';
        Functions\expect('wp_verify_nonce')->once()->with($nonce, 'metricool_nonce')->andReturn(1);

        $response = (new VerifyNonce())->handle($this->request('POST', $nonce), $this->next());

        $this->assertSame('next', $response);
    }

    /**
     * @dataProvider rejectedNonceProvider
     * @param mixed $nonce
     */
    public function testModifyingRequestWithoutValidNonceIsForbidden(string $method, $nonce): void
    {
        Functions\when('wp_verify_nonce')->justReturn(false);

        $next = function (): void {
            $this->fail('The middleware must not call the next handler.');
        };

        $response = (new VerifyNonce())->handle($this->request($method, $nonce), $next);

        $this->assertInstanceOf(\WP_REST_Response::class, $response);
        $this->assertSame(403, $response->get_status());
        $this->assertSame('Forbidden', $response->get_data()['message']);
    }

    public function rejectedNonceProvider(): array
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
    private function request(string $method, $nonce): \WP_REST_Request
    {
        $request = Mockery::mock(\WP_REST_Request::class);
        $request->shouldReceive('get_method')->andReturn($method);
        $request->shouldReceive('get_param')->with('nonce')->andReturn($nonce);

        return $request;
    }

    private function next(): callable
    {
        return function (): string {
            return 'next';
        };
    }
}
