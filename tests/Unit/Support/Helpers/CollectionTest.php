<?php

declare(strict_types=1);

namespace Metricool\Tests\Unit\Support\Helpers;

use Metricool\Support\Helpers\Collection;
use Metricool\Tests\Unit\AbstractUnitTest;

/**
 * Tests the {@see Collection} methods that the plugin uses to sort and filter
 * statistics.
 */
class CollectionTest extends AbstractUnitTest
{
    /**
     * An empty collection has no first item, so `first()` returns null.
     */
    public function testFirstReturnsNullForEmptyCollection(): void
    {
        $collection = new Collection();

        $firstItem = $collection->first();

        $this->assertNull($firstItem);
    }

    /**
     * `first()` returns the item at the start of the collection.
     */
    public function testFirstReturnsFirstItem(): void
    {
        $collection = new Collection(['a', 'b']);

        $firstItem = $collection->first();

        $this->assertSame('a', $firstItem);
    }

    /**
     * `take()` returns a new collection and does not change the original
     * collection.
     */
    public function testTakeReturnsNewCollection(): void
    {
        $collection = new Collection([1, 2, 3]);

        $firstTwoItems = $collection->take(2);

        $this->assertSame([1, 2], $firstTwoItems->all());
        $this->assertSame(3, $collection->count());
    }

    /**
     * `sortByDesc()` puts the item with the highest value of the field first.
     */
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

    /**
     * Without a callback, `filter()` removes the falsy items and keeps the
     * keys of the other items.
     */
    public function testFilterWithoutCallbackRemovesFalsyItems(): void
    {
        $collection = new Collection(['a', '', 'b', null]);

        $filtered = $collection->filter();

        $this->assertSame([0 => 'a', 2 => 'b'], $filtered->all());
    }

    /**
     * `filter()` gives the value and the key of each item to the callback.
     */
    public function testFilterPassesValueAndKey(): void
    {
        $collection = new Collection(['keep' => 1, 'drop' => 2, 'other' => 1]);
        $keepOnlyKeyWithValueOne = function (int $value, string $key): bool {
            return $key === 'keep' && $value === 1;
        };

        $filtered = $collection->filter($keepOnlyKeyWithValueOne);

        $this->assertSame(['keep' => 1], $filtered->all());
    }
}
