<?php

declare(strict_types=1);

namespace Metricool\Tests\Unit\Support\Utility;

use Brain\Monkey\Functions;
use Metricool\Support\Utility\StringUtility;
use Metricool\Tests\Unit\AbstractTestCase;

class StringUtilityTest extends AbstractTestCase
{
    public function testConvertUrlToTitleStripsSiteUrl(): void
    {
        $siteUrl = 'https://example.com';
        Functions\when('get_site_url')->justReturn($siteUrl);
        Functions\when('trailingslashit')->alias(function (string $value): string {
            return rtrim($value, '/') . '/';
        });

        $this->assertSame('About us', StringUtility::convertUrlToTitle($siteUrl . '/about-us'));
    }

    public function testCaseConversions(): void
    {
        $this->assertSame('MetricoolBlogId', StringUtility::snakeToPascalCase('metricool_blog_id'));
        $this->assertSame('metricoolBlogId', StringUtility::snakeToCamelCase('metricool_blog_id'));
        $this->assertSame('metricool_blog_id', StringUtility::camelToSnakeCase('metricoolBlogId'));
    }

    public function testIsEmptyValueTreatsZeroAsFilled(): void
    {
        $this->assertTrue(StringUtility::isEmptyValue(''));
        $this->assertFalse(StringUtility::isEmptyValue('0'));
        $this->assertFalse(StringUtility::isEmptyValue('false'));
    }
}
