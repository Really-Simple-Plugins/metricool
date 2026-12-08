<?php

declare(strict_types=1);

namespace Metricool\Tests\Unit;

use Brain\Monkey;
use PHPUnit\Framework\TestCase as PHPUnitTestCase;
use Mockery\Adapter\Phpunit\MockeryPHPUnitIntegration;

/**
 * Base class for the unit tests. WordPress does not run in a unit test, so
 * Brain Monkey replaces the WordPress functions.
 */
abstract class AbstractTestCase extends PHPUnitTestCase
{
    use MockeryPHPUnitIntegration;

    protected function setUp(): void
    {
        parent::setUp();
        Monkey\setUp();

        $this->prepareTestsGlobally();
        $this->prepareTest();
    }

    protected function tearDown(): void
    {
        Monkey\tearDown();
        parent::tearDown();
    }

    /**
     * Override this method to prepare each test of the child class, for
     * example to stub WordPress functions with `Functions\when()`, to make
     * Mockery objects or to make test data. The method runs before each test,
     * after the global preparation, so it can replace a global stub. A test
     * can also replace a stub with its own `Functions\expect()`.
     */
    protected function prepareTest(): void
    {
    }

    /**
     * Prepares all unit tests. The translation functions, such as `__()`,
     * return the English text, so a test can compare a message with plain
     * text. The escape functions, such as `esc_html()`, escape the text with
     * plain PHP, so code that escapes text runs without WordPress.
     */
    private function prepareTestsGlobally(): void
    {
        Monkey\Functions\stubTranslationFunctions();
        Monkey\Functions\stubEscapeFunctions();
    }
}
