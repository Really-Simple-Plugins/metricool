<?php

declare(strict_types=1);

namespace Metricool\Tests\Unit\Support\Builders;

use DateTimeZone;
use Brain\Monkey\Functions;
use Metricool\Support\Helpers\Collection;
use Metricool\Tests\Unit\AbstractUnitTest;
use Metricool\Http\Metricool\DTOs\TimelineDTO;
use Metricool\Support\Builders\StatsTimelineBuilder;

/**
 * Tests how {@see StatsTimelineBuilder} combines the results of more metrics
 * into one timeline.
 */
class StatsTimelineBuilderTest extends AbstractUnitTest
{
    /**
     * 2026-01-01 00:00 UTC, in milliseconds.
     */
    private const FIRST_DAY_MS = 1767225600000;

    /**
     * 2026-01-02 00:00 UTC, in milliseconds.
     */
    private const SECOND_DAY_MS = 1767312000000;

    private const DATE_FORMAT = 'YYYY-MM-DD';

    /**
     * The timeline has one entry for each timestamp, with the value of each
     * metric. A metric without a result for a timestamp gets 0.
     */
    public function testBuildCombinesMetricsPerTimestamp(): void
    {
        Functions\when('wp_timezone')->justReturn(new DateTimeZone('UTC'));

        $metrics = [
            'visits' => [
                'name' => 'visits',
                'label' => 'Visits',
                'results' => new Collection([
                    new TimelineDTO(self::FIRST_DAY_MS, 10),
                    new TimelineDTO(self::SECOND_DAY_MS, 12),
                ]),
                'useInTimeline' => true,
            ],
            'pageViews' => [
                'name' => 'pageViews',
                'label' => 'Page views',
                'results' => new Collection([
                    new TimelineDTO(self::SECOND_DAY_MS, 30),
                ]),
                'useInTimeline' => true,
            ],
        ];
        $expectedTimeline = [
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
        ];
        $builder = (new StatsTimelineBuilder())
            ->setDateFormat(self::DATE_FORMAT)
            ->setMetrics($metrics);

        $timeline = $builder->build();

        $this->assertSame($expectedTimeline, $timeline);
    }

    /**
     * The label shows the date in the timezone of the site, not in UTC.
     * Midnight UTC on 1 January is 31 December in New York.
     */
    public function testLabelUsesSiteTimezone(): void
    {
        Functions\when('wp_timezone')->justReturn(new DateTimeZone('America/New_York'));

        $metrics = [
            'visits' => [
                'name' => 'visits',
                'label' => 'Visits',
                'results' => new Collection([new TimelineDTO(self::FIRST_DAY_MS, 1)]),
                'useInTimeline' => true,
            ],
        ];
        $builder = (new StatsTimelineBuilder())
            ->setDateFormat(self::DATE_FORMAT)
            ->setMetrics($metrics);

        $timeline = $builder->build();

        $this->assertSame('2025-12-31', $timeline[0]['label']);
    }
}
