import { expect, test as playwrightTest } from '@playwright/test';
import { clearDebugLog, readDebugLog } from '../utils/debug-log';
import { getSavedSessionPath } from '../utils/auth';

type TestFixtures = {
    failOnDebugLog: void;
    failOnPageError: void;
};

/**
 * Base test case with an unauthenticated browser session.
 * All role fixtures extend this base so Playwright owns empty session state natively.
 */
export const testAsGuest = playwrightTest.extend<TestFixtures>({
    // Fail the test if PHP writes to wp-content/debug.log.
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
 * Default test case for E2E specs.
 * Tests run as an administrator by default using the session saved by `site.setup.ts`.
 * Use `testAsEditor` or `testAsGuest` when a spec needs a different role.
 */
export const test = testAsGuest.extend({
    // Playwright loads the saved session data from this file before each test.
    storageState: getSavedSessionPath('admin'),
});

/**
 * Test case authenticated as a WordPress editor.
 */
export const testAsEditor = testAsGuest.extend({
    storageState: getSavedSessionPath('editor'),
});

export { expect };
