import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { type Browser, type BrowserContext, expect, test as base } from '@playwright/test';
import { getEnv } from './env';

const WORDPRESS_SCRIPT = fileURLToPath(new URL('../../server/wordpress.sh', import.meta.url));
const READ_AND_CLEAR_DEBUG_LOG_ACTION = 'read-and-clear-debug-log';
const LOGIN_PAGE = '/wp-login.php';
const USERNAME_INPUT_SELECTOR = '#user_login';
const PASSWORD_INPUT_SELECTOR = '#user_pass';
const LOGIN_SUBMIT_SELECTOR = '#wp-submit';
const ADMIN_DASHBOARD_URL = /\/wp-admin\/$/;

export type Role = 'admin' | 'guest';
type AuthenticatedRole = Exclude<Role, 'guest'>;
type Credentials = { user: string; password: string };
type StorageState = Awaited<ReturnType<BrowserContext['storageState']>>;

type TestFixtures = {
    role: Role;
    failOnDebugLog: void;
    failOnPageError: void;
};

type WorkerFixtures = {
    cachedStorageStates: Map<Role, StorageState>;
};

const EMPTY_STORAGE_STATE: StorageState = {
    cookies: [],
    origins: [],
};

/**
 * Maps each authenticated role to its credentials.
 * Add a new role here and to `Role` to use `test.use({ role })` in specs.
 */
const ROLE_CREDENTIALS: Record<AuthenticatedRole, () => Credentials> = {
    admin: () => ({
        user: getEnv('ADMIN_USER'),
        password: getEnv('ADMIN_PASSWORD'),
    }),
};

/**
 * Logs in through a temporary browser context and waits for /wp-admin/.
 * This triggers `admin_init` and plugin activation hooks before the first test.
 */
const logInAs = async (
    browser: Browser,
    baseURL: string | undefined,
    ignoreHTTPSErrors: boolean,
    role: AuthenticatedRole,
): Promise<StorageState> => {
    const { user, password } = ROLE_CREDENTIALS[role]();
    const context = await browser.newContext({
        baseURL,
        ignoreHTTPSErrors,
    });
    const page = await context.newPage();

    await page.goto(LOGIN_PAGE);
    await page.locator(USERNAME_INPUT_SELECTOR).fill(user);
    await page.locator(PASSWORD_INPUT_SELECTOR).fill(password);
    await page.locator(LOGIN_SUBMIT_SELECTOR).click();
    await page.waitForURL(ADMIN_DASHBOARD_URL);

    const storageState = await context.storageState();
    await context.close();
    return storageState;
};

const readAndClearDebugLog = (): string => {
    return execFileSync(
        WORDPRESS_SCRIPT,
        [READ_AND_CLEAR_DEBUG_LOG_ACTION],
        { encoding: 'utf8' },
    );
};

/**
 * Base test case for E2E specs.
 * Tests run as an administrator by default. Use `test.use({ role: 'guest' })` to change the role.
 */
export const test = base.extend<TestFixtures, WorkerFixtures>({
    role: ['admin', { option: true }],

    cachedStorageStates: [
        async ({}, use) => {
            await use(new Map());
        },
        { scope: 'worker' },
    ],

    storageState: async ({ browser, baseURL, ignoreHTTPSErrors, role, cachedStorageStates }, use) => {
        if (role === 'guest') {
            await use(EMPTY_STORAGE_STATE);
            return;
        }

        const cachedStorageState = cachedStorageStates.get(role);
        if (cachedStorageState !== undefined) {
            await use(cachedStorageState);
            return;
        }

        const storageState = await logInAs(browser, baseURL, ignoreHTTPSErrors, role);
        cachedStorageStates.set(role, storageState);
        await use(storageState);
    },

    failOnDebugLog: [
        async ({}, use) => {
            await use();

            expect(readAndClearDebugLog(), 'PHP wrote to wp-content/debug.log').toBe('');
        },
        { auto: true },
    ],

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

export { expect };
