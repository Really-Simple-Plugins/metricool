import { existsSync, readFileSync, truncateSync } from 'node:fs';
import { join } from 'node:path';
import {
    type Browser,
    type BrowserContext,
    type BrowserContextOptions,
    expect,
    test as playwrightTest,
} from '@playwright/test';
import { getEnv } from '../support/env';
import { EDITOR } from '../support/constants';
import { runWpCli } from '../support/wp';

const DEBUG_LOG_PATH = join(getEnv('DOCUMENT_ROOT'), 'wp-content', 'debug.log');
const LOGIN_PAGE = '/wp-login.php';
const USERNAME_INPUT_SELECTOR = '#user_login';
const PASSWORD_INPUT_SELECTOR = '#user_pass';
const LOGIN_SUBMIT_SELECTOR = '#wp-submit';

export type Role = 'admin' | 'editor' | 'guest';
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
 * Creates the WordPress editor account if it does not exist on the test site.
 */
const ensureEditorUser = (): void => {
    const existingUsers = runWpCli(['user', 'list', '--field=user_login']).trim().split(/\r?\n/);
    if (existingUsers.includes(EDITOR.username)) {
        return;
    }

    runWpCli([
        'user',
        'create',
        EDITOR.username,
        EDITOR.email,
        `--role=${EDITOR.role}`,
        `--user_pass=${EDITOR.password}`,
    ]);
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
    editor: () => {
        ensureEditorUser();
        return {
            user: EDITOR.username,
            password: EDITOR.password,
        };
    },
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
    const { user, password } = ROLE_CREDENTIALS[role]();
    const context = await browser.newContext(contextOptions);

    try {
        const page = await context.newPage();

        await page.goto(LOGIN_PAGE);
        await page.locator(USERNAME_INPUT_SELECTOR).fill(user);
        await page.locator(PASSWORD_INPUT_SELECTOR).fill(password);
        await page.locator(LOGIN_SUBMIT_SELECTOR).click();
        await page.waitForURL((url) => !url.pathname.endsWith(LOGIN_PAGE));

        return await context.storageState();
    } finally {
        await context.close();
    }
};

/**
 * Reads and clears wp-content/debug.log after each test.
 * The first test also catches PHP errors written during setup and login.
 */
const readAndClearDebugLog = (): string => {
    if (!existsSync(DEBUG_LOG_PATH)) {
        return '';
    }

    const content = readFileSync(DEBUG_LOG_PATH, 'utf8');
    truncateSync(DEBUG_LOG_PATH, 0);
    return content;
};

/**
 * Base test case for E2E specs.
 * Tests run as an administrator by default. Use `test.use({ role: 'guest' })` to change the role.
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
            await use(EMPTY_STORAGE_STATE);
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

            expect(readAndClearDebugLog(), 'PHP wrote to wp-content/debug.log').toBe('');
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

export { expect };
