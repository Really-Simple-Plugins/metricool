<?php

declare(strict_types=1);

namespace Metricool\Tests\Unit\Support\Helpers;

use Metricool\Support\Helpers\Collection;
use Metricool\Tests\Unit\AbstractTestCase;

class CollectionTest extends AbstractTestCase
{
    public function testFirstReturnsNullForEmptyCollection(): void
    {
        $this->assertNull((new Collection())->first());
    }

    public function testFirstReturnsFirstItem(): void
    {
        $this->assertSame('a', (new Collection(['a', 'b']))->first());
    }

    public function testTakeReturnsNewCollection(): void
    {
        $collection = new Collection([1, 2, 3]);

        $this->assertSame([1, 2], $collection->take(2)->all());
        $this->assertSame(3, $collection->count());
    }

    public function testSortByDescOrdersItemsByFieldValue(): void
    {
        $collection = new Collection([
            ['name' => 'a', 'visits' => 5],
            ['name' => 'b', 'visits' => 20],
            ['name' => 'c', 'visits' => 10],
        ]);

        $sorted = $collection->sortByDesc('visits');

        $this->assertSame(['b', 'c', 'a'], array_column($sorted->all(), 'name'));
    }

    public function testFilterWithoutCallbackRemovesFalsyItems(): void
    {
        $this->assertSame([0 => 'a', 2 => 'b'], (new Collection(['a', '', 'b', null]))->filter()->all());
    }

    public function testFilterPassesValueAndKey(): void
    {
        $collection = new Collection(['keep' => 1, 'drop' => 2, 'other' => 1]);

        $filtered = $collection->filter(function (int $value, string $key): bool {
            return $key === 'keep' && $value === 1;
        });

        $this->assertSame(['keep' => 1], $filtered->all());
    }
}
