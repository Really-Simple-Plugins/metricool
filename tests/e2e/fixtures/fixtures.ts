import {
    type Browser,
    type BrowserContext,
    type BrowserContextOptions,
    expect,
    test as playwrightTest,
} from '@playwright/test';
import { clearDebugLog, readDebugLog } from '../utils/debug-log';
import { type AuthenticatedRole, signInToWordPress } from '../utils/wp';

export type Role = AuthenticatedRole | 'guest';
type AuthSession = Awaited<ReturnType<BrowserContext['storageState']>>;

type TestFixtures = {
    role: Role;
    failOnDebugLog: void;
    failOnPageError: void;
};

type WorkerFixtures = {
    cachedSessions: Map<Role, AuthSession>;
};

/**
 * Logs in to WordPress as the given role in a temporary browser context and returns the session cookies.
 *
 * @param browser Playwright browser instance.
 * @param role Authenticated WordPress role to log in as.
 * @param contextOptions Context options forwarded to the temporary browser context.
 * @returns Authenticated browser session for the role.
 */
const loginAs = async (
    browser: Browser,
    role: AuthenticatedRole,
    contextOptions: Pick<BrowserContextOptions, 'baseURL' | 'ignoreHTTPSErrors'>,
): Promise<AuthSession> => {
    const context = await browser.newContext(contextOptions);

    try {
        const page = await context.newPage();
        await signInToWordPress(page, role);

        return await context.storageState();
    } finally {
        await context.close();
    }
};

/**
 * Base test case for E2E specs.
 * Tests run as an administrator by default. Use `testAsEditor`, `testAsGuest`,
 * or `test.use({ role })` when a spec needs a different role.
 */
export const test = playwrightTest.extend<TestFixtures, WorkerFixtures>({
    // Active WordPress role for the test.
    role: ['admin', { option: true }],

    // In-memory cache of login sessions shared across tests in one worker.
    cachedSessions: [
        async ({}, use) => {
            await use(new Map());
        },
        { scope: 'worker' },
    ],

    // Reuse or create the authenticated browser session for the selected role.
    // Playwright requires this fixture key to be named `storageState` to inject session cookies into each test.
    storageState: async ({ browser, baseURL, ignoreHTTPSErrors, role, cachedSessions }, use) => {
        if (role === 'guest') {
            await use({ cookies: [], origins: [] });
            return;
        }

        const cachedSession = cachedSessions.get(role);
        if (cachedSession !== undefined) {
            await use(cachedSession);
            return;
        }

        const session = await loginAs(browser, role, { baseURL, ignoreHTTPSErrors });
        cachedSessions.set(role, session);
        await use(session);
    },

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
 * Test case authenticated as a WordPress editor.
 */
export const testAsEditor = test.extend({
    role: 'editor',
});

/**
 * Test case with an unauthenticated browser session.
 */
export const testAsGuest = test.extend({
    role: 'guest',
});

export { expect };
