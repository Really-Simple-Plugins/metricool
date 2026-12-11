import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { type Browser, type BrowserContext, expect, test as base } from '@playwright/test';
import { getSiteEnv } from './env';

const SITE_SCRIPT = fileURLToPath(new URL('../../server/site.sh', import.meta.url));
const READ_DEBUG_LOG_ACTION = 'read-debug-log';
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

const ROLE_CREDENTIALS: Record<AuthenticatedRole, () => Credentials> = {
    admin: () => ({
        user: getSiteEnv('ADMIN_USER'),
        password: getSiteEnv('ADMIN_PASSWORD'),
    }),
};

const logInAs = async (
    browser: Browser,
    baseURL: string | undefined,
    role: AuthenticatedRole,
): Promise<StorageState> => {
    const { user, password } = ROLE_CREDENTIALS[role]();
    const context = await browser.newContext({
        baseURL,
        ignoreHTTPSErrors: true,
    });
    const page = await context.newPage();

    await page.goto(LOGIN_PAGE);
    await page.locator(USERNAME_INPUT_SELECTOR).fill(user);
    await page.locator(PASSWORD_INPUT_SELECTOR).fill(password);
    await page.locator(LOGIN_SUBMIT_SELECTOR).click();
    await page.waitForURL(ADMIN_DASHBOARD_URL);

    const state = await context.storageState();
    await context.close();
    return state;
};

const readDebugLog = (): string => {
    return execFileSync(
        SITE_SCRIPT,
        [READ_DEBUG_LOG_ACTION],
        { encoding: 'utf8' },
    );
};

/**
 * Base test case for all E2E specs.
 *
 * Provides:
 * - Authenticated browser state via the `role` option (defaults to `admin`;
 *   override per file or describe block with `test.use({ role: 'guest' })`).
 *   Sessions are created lazily and cached in memory per worker.
 * - Automatic failure when PHP writes to wp-content/debug.log.
 * - Automatic failure on uncaught browser JavaScript errors (`pageerror`).
 */
export const test = base.extend<TestFixtures, WorkerFixtures>({
    role: ['admin', { option: true }],

    cachedStorageStates: [
        async ({}, use) => {
            await use(new Map());
        },
        { scope: 'worker' },
    ],

    storageState: async ({ browser, baseURL, role, cachedStorageStates }, use) => {
        if (role === 'guest') {
            await use(EMPTY_STORAGE_STATE);
            return;
        }

        const cachedState = cachedStorageStates.get(role);
        if (cachedState !== undefined) {
            await use(cachedState);
            return;
        }

        const state = await logInAs(browser, baseURL, role);
        cachedStorageStates.set(role, state);
        await use(state);
    },

    failOnDebugLog: [
        async ({}, use) => {
            await use();

            expect(readDebugLog(), 'PHP wrote to wp-content/debug.log').toBe('');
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
