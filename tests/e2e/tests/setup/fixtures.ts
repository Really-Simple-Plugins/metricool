import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { type BrowserContext, expect, test as base } from '@playwright/test';
import { siteEnv } from './env';

const SITE_SCRIPT = fileURLToPath(new URL('../../server/site.sh', import.meta.url));

export type Role = 'admin' | 'guest';
type StorageState = Awaited<ReturnType<BrowserContext['storageState']>>;

type TestFixtures = {
    role: Role;
    failOnDebugLog: void;
    failOnPageError: void;
};

type WorkerFixtures = {
    authStates: Map<Role, StorageState>;
};

const ROLE_CREDENTIALS: Record<Exclude<Role, 'guest'>, () => { user: string; password: string }> = {
    admin: () => ({ user: siteEnv('ADMIN_USER'), password: siteEnv('ADMIN_PASSWORD') }),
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

    authStates: [
        async ({}, use) => {
            await use(new Map());
        },
        { scope: 'worker' },
    ],

    storageState: async ({ browser, baseURL, role, authStates }, use) => {
        if (role === 'guest') {
            await use({ cookies: [], origins: [] });
            return;
        }

        let state = authStates.get(role);
        if (!state) {
            const { user, password } = ROLE_CREDENTIALS[role]();
            const context = await browser.newContext({ baseURL, ignoreHTTPSErrors: true });
            const page = await context.newPage();
            await page.goto('/wp-login.php');
            await page.locator('#user_login').fill(user);
            await page.locator('#user_pass').fill(password);
            await page.locator('#wp-submit').click();
            await page.waitForURL(/\/wp-admin\/$/);
            state = await context.storageState();
            await context.close();
            authStates.set(role, state);
        }

        await use(state);
    },

    failOnDebugLog: [
        async ({}, use) => {
            await use();

            const log = execFileSync(SITE_SCRIPT, ['read-debug-log'], { encoding: 'utf8' });
            expect(log, 'PHP wrote to wp-content/debug.log').toBe('');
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
