<?php

declare(strict_types=1);

namespace Metricool\Tests\Unit\Support\Utility;

use Brain\Monkey\Functions;
use Metricool\Tests\Unit\AbstractUnitTest;
use Metricool\Support\Utility\StringUtility;

/**
 * Tests the text conversions of {@see StringUtility}.
 */
class StringUtilityTest extends AbstractUnitTest
{
    /**
     * The title of a page URL is the path without the site URL, with spaces
     * instead of dashes and a capital first letter.
     */
    public function testConvertUrlToTitleStripsSiteUrl(): void
    {
        $mockSiteUrl = 'https://example.com';

        Functions\when('get_site_url')->justReturn($mockSiteUrl);
        Functions\when('trailingslashit')->alias(function (string $value): string {
            return rtrim($value, '/') . '/';
        });

        $pageUrl = $mockSiteUrl . '/about-us';

        $title = StringUtility::convertUrlToTitle($pageUrl);

        $this->assertSame('About us', $title);
    }

    /**
     * The provider and filter classes use the PascalCase name to find a
     * method, for example `provide` + `MetricoolApi`.
     */
    public function testSnakeToPascalCase(): void
    {
        $pascalCase = StringUtility::snakeToPascalCase('metricool_blog_id');

        $this->assertSame('MetricoolBlogId', $pascalCase);
    }

    /**
     * A settings storage with `camelCase` casing stores a snake_case key in
     * camelCase.
     */
    public function testSnakeToCamelCase(): void
    {
        $camelCase = StringUtility::snakeToCamelCase('metricool_blog_id');

        $this->assertSame('metricoolBlogId', $camelCase);
    }

    /**
     * A settings storage with `snakeCase` casing stores a camelCase key in
     * snake_case.
     */
    public function testCamelToSnakeCase(): void
    {
        $snakeCase = StringUtility::camelToSnakeCase('metricoolBlogId');

        $this->assertSame('metricool_blog_id', $snakeCase);
    }

    /**
     * Only an empty string is empty. The strings '0' and 'false' are values.
     */
    public function testIsEmptyValueTreatsZeroAsFilled(): void
    {
        $this->assertTrue(StringUtility::isEmptyValue(''));
        $this->assertFalse(StringUtility::isEmptyValue('0'));
        $this->assertFalse(StringUtility::isEmptyValue('false'));
    }
}
