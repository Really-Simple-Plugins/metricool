import { expect, test as playwrightTest } from '@playwright/test';
import { clearDebugLog, readDebugLog } from '../utils/debug-log';
import { getSavedSessionPath } from '../utils/auth';

type TestFixtures = {
    failOnDebugLog: void;
    failOnPageError: void;
};

/**
 * Base test case with an unauthenticated browser session.
 */
export const testAsGuest = playwrightTest.extend<TestFixtures>({
    // Fail the test if PHP writes to wp-content/debug.log. All tests share the log, so empty it
    // after each test.
    failOnDebugLog: [
        async ({}, use) => {
            await use();

            const content = readDebugLog();
            clearDebugLog();

            expect(content, 'PHP wrote to wp-content/debug.log').toBe('');
        },
        { auto: true },
    ],

    // Fail the test if the browser throws an uncaught JavaScript error.
    failOnPageError: [
        async ({ page }, use) => {
            const errors: string[] = [];
            page.on('pageerror', (error) => errors.push(error.message));

            await use();

            expect(errors, 'Uncaught JavaScript error in the browser').toEqual([]);
        },
        { auto: true },
    ],
});

/**
 * Default test case, authenticated as a WordPress administrator.
 */
export const test = testAsGuest.extend({
    storageState: getSavedSessionPath('admin'),
});

/**
 * Test case authenticated as a WordPress editor.
 */
export const testAsEditor = testAsGuest.extend({
    storageState: getSavedSessionPath('editor'),
});

export { expect };
