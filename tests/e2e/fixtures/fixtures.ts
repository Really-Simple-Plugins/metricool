import {
    existsSync as fileExists,
    readFileSync as readFile,
    truncateSync as truncateFile,
} from 'node:fs';
import { join as joinPath } from 'node:path';
import {
    type Browser,
    type BrowserContext,
    type BrowserContextOptions,
    expect,
    test as playwrightTest,
} from '@playwright/test';
import { getEnv } from '../utils/env';
import { type AuthenticatedRole, getRoleCredentials } from '../utils/wp';

export type Role = AuthenticatedRole | 'guest';
type StorageState = Awaited<ReturnType<BrowserContext['storageState']>>;

type TestFixtures = {
    role: Role;
    failOnDebugLog: void;
    failOnPageError: void;
};

type WorkerFixtures = {
    cachedStorageStates: Map<Role, StorageState>;
};

/**
 * Signs in as a WordPress role in a temporary browser context and returns its storage state.
 *
 * Uses the login form so WordPress runs its login hooks and sets session cookies.
 * Closes the temporary context after capturing the state or when sign-in fails.
 *
 * @param browser Playwright browser instance.
 * @param role Authenticated WordPress role to sign in as.
 * @param contextOptions Context options forwarded to the temporary browser context.
 * @returns Authenticated browser storage state for the role.
 */
const createAuthenticatedStorageState = async (
    browser: Browser,
    role: AuthenticatedRole,
    contextOptions: Pick<BrowserContextOptions, 'baseURL' | 'ignoreHTTPSErrors'>,
): Promise<StorageState> => {
    const { user, password } = getRoleCredentials(role);
    const loginPage = '/wp-login.php';
    const context = await browser.newContext(contextOptions);

    try {
        const page = await context.newPage();

        await page.goto(loginPage);
        await page.locator('#user_login').fill(user);
        await page.locator('#user_pass').fill(password);
        await page.locator('#wp-submit').click();
        await page.waitForURL((url) => !url.pathname.endsWith(loginPage));

        return await context.storageState();
    } finally {
        await context.close();
    }
};

const getDebugLogPath = (): string => {
    return joinPath(getEnv('DOCUMENT_ROOT'), 'wp-content', 'debug.log');
};

/**
 * Reads wp-content/debug.log, returning an empty string when the file does not exist.
 */
const readDebugLog = (): string => {
    const debugLogPath = getDebugLogPath();
    if (!fileExists(debugLogPath)) {
        return '';
    }

    return readFile(debugLogPath, 'utf8');
};

/**
 * Clears wp-content/debug.log when it exists so subsequent tests start with a clean log.
 */
const clearDebugLog = (): void => {
    const debugLogPath = getDebugLogPath();
    if (!fileExists(debugLogPath)) {
        return;
    }

    truncateFile(debugLogPath, 0);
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
    cachedStorageStates: [
        async ({}, use) => {
            await use(new Map());
        },
        { scope: 'worker' },
    ],

    // Reuse or create the authenticated browser session for the selected role.
    storageState: async ({ browser, baseURL, ignoreHTTPSErrors, role, cachedStorageStates }, use) => {
        if (role === 'guest') {
            await use({ cookies: [], origins: [] });
            return;
        }

        const cachedStorageState = cachedStorageStates.get(role);
        if (cachedStorageState !== undefined) {
            await use(cachedStorageState);
            return;
        }

        const storageState = await createAuthenticatedStorageState(browser, role, {
            baseURL,
            ignoreHTTPSErrors,
        });
        cachedStorageStates.set(role, storageState);
        await use(storageState);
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
