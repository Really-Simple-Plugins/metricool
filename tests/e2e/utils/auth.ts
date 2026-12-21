import { mkdirSync as makeDirectory, writeFileSync as writeFile } from 'node:fs';
import { dirname as directoryOf } from 'node:path';
import { fileURLToPath as urlToFilePath } from 'node:url';
import type { BrowserContext, Page } from '@playwright/test';
import { getEnv } from './env';

export type AuthenticatedRole = 'admin' | 'editor';
export type Credentials = { user: string; password: string };
export type AuthenticatedSession = Awaited<ReturnType<BrowserContext['storageState']>>;

/**
 * Reads `<ROLE>_USER` and `<ROLE>_PASSWORD` from the E2E environment. Use this
 * when a test fills the WordPress login form itself.
 */
export const getLoginCredentials = (role: AuthenticatedRole): Credentials => {
    const prefix = role.toUpperCase();

    return {
        user: getEnv(`${prefix}_USER`),
        password: getEnv(`${prefix}_PASSWORD`),
    };
};

/**
 * Returns the file of a role's saved session. Use this in a fixture that starts
 * signed in as a role: pass it to Playwright's `storageState` option.
 */
export const getSavedSessionPath = (role: AuthenticatedRole): string => {
    return urlToFilePath(new URL(`../.auth/${role}.json`, import.meta.url));
};

/**
 * Saves a session from {@link signInToWordPress}, so tests can start signed in
 * without the login form. Use this only in `site.setup.ts`.
 */
export const saveAuthenticatedSession = (session: AuthenticatedSession, role: AuthenticatedRole): void => {
    const sessionPath = getSavedSessionPath(role);
    makeDirectory(directoryOf(sessionPath), { recursive: true });
    writeFile(sessionPath, JSON.stringify(session, null, 2));
};

/**
 * Signs in as a role and returns the session. Uses the login form, so WordPress
 * runs its login hooks and sets the cookies. Use this once per role in
 * `site.setup.ts`, and start the tests with the saved session, because the
 * login form makes each test slower.
 */
export const signInToWordPress = async (page: Page, role: AuthenticatedRole): Promise<AuthenticatedSession> => {
    const { user, password } = getLoginCredentials(role);
    const loginPage = '/wp-login.php';

    await page.goto(loginPage);
    await page.locator('#user_login').fill(user);
    await page.locator('#user_pass').fill(password);
    await page.locator('#wp-submit').click();
    await page.waitForURL((url) => !url.pathname.endsWith(loginPage));

    return page.context().storageState();
};
