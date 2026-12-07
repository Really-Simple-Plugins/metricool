<?php

declare(strict_types=1);

namespace Metricool\Tests\Unit\Support\Builders;

use Brain\Monkey\Functions;
use Metricool\Http\Metricool\DTOs\TimelineDTO;
use Metricool\Support\Builders\StatsTimelineBuilder;
use Metricool\Tests\Unit\AbstractTestCase;

class StatsTimelineBuilderTest extends AbstractTestCase
{
    private const FIRST_DAY_MS = 1767225600000; // 2026-01-01 00:00 UTC
    private const SECOND_DAY_MS = 1767312000000; // 2026-01-02 00:00 UTC
    private const DATE_FORMAT = 'YYYY-MM-DD';

    public function testBuildCombinesMetricsPerTimestamp(): void
    {
        Functions\when('wp_timezone')->justReturn(new \DateTimeZone('UTC'));

        $timeline = (new StatsTimelineBuilder())
            ->setDateFormat(self::DATE_FORMAT)
            ->setMetrics([
                'visits' => [
                    'name' => 'visits',
                    'label' => 'Visits',
                    'results' => [
                        new TimelineDTO(self::FIRST_DAY_MS, 10),
                        new TimelineDTO(self::SECOND_DAY_MS, 12),
                    ],
                    'useInTimeline' => true,
                ],
                'pageViews' => [
                    'name' => 'pageViews',
                    'label' => 'Page views',
                    'results' => [
                        new TimelineDTO(self::SECOND_DAY_MS, 30),
                    ],
                    'useInTimeline' => true,
                ],
            ])
            ->build();

        $this->assertSame([
            [
                'timestamp' => self::FIRST_DAY_MS,
                'label' => '2026-01-01',
                'visits' => 10.0,
                'pageViews' => 0.0,
            ],
            [
                'timestamp' => self::SECOND_DAY_MS,
                'label' => '2026-01-02',
                'visits' => 12.0,
                'pageViews' => 30.0,
            ],
        ], $timeline);
    }

    public function testLabelUsesSiteTimezone(): void
    {
        Functions\when('wp_timezone')->justReturn(new \DateTimeZone('America/New_York'));

        $timeline = (new StatsTimelineBuilder())
            ->setDateFormat(self::DATE_FORMAT)
            ->setMetrics([
                'visits' => [
                    'name' => 'visits',
                    'label' => 'Visits',
                    'results' => [new TimelineDTO(self::FIRST_DAY_MS, 1)],
                    'useInTimeline' => true,
                ],
            ])
            ->build();

        $this->assertSame('2025-12-31', $timeline[0]['label']);
    }
}
