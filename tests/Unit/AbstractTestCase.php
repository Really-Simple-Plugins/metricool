<?php

declare(strict_types=1);

namespace Metricool\Tests\Unit;

use Brain\Monkey;
use Mockery\Adapter\Phpunit\MockeryPHPUnitIntegration;
use PHPUnit\Framework\TestCase as PHPUnitTestCase;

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

        $this->stubTranslationFunctions();
        $this->stubEscapeFunctions();
        $this->setUpFunctionStubs();
    }

    protected function tearDown(): void
    {
        Monkey\tearDown();
        parent::tearDown();
    }

    /**
     * Override this method to stub the WordPress functions that each test of
     * the child class needs, for example with `Functions\when()`. The method
     * runs before each test. A test can replace a stub with its own
     * `Functions\expect()`.
     */
    protected function setUpFunctionStubs(): void
    {
    }

    /**
     * Makes the translation functions, such as `__()`, return the English
     * text, so a test can compare a message with plain text.
     */
    private function stubTranslationFunctions(): void
    {
        Monkey\Functions\stubTranslationFunctions();
    }

    /**
     * Makes the escape functions, such as `esc_html()`, escape the text with
     * plain PHP, so code that escapes text runs without WordPress.
     */
    private function stubEscapeFunctions(): void
    {
        Monkey\Functions\stubEscapeFunctions();
    }
}
