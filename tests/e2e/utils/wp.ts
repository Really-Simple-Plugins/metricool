import { execFileSync as runCommand } from 'node:child_process';
import { fileURLToPath as urlToFilePath } from 'node:url';
import type { Page } from '@playwright/test';
import { getEnv } from './env';

export type AuthenticatedRole = 'admin' | 'editor';
export type Credentials = { user: string; password: string };

/**
 * Runs a WP-CLI command against the E2E WordPress site and returns its trimmed stdout.
 *
 * @param args WP-CLI arguments (without the leading `wp` binary).
 * @returns Trimmed stdout from WP-CLI.
 */
export const wp = (...args: string[]): string => {
    return runCommand('wp', args, { encoding: 'utf8' }).trim();
};

/**
 * Returns the WordPress login credentials for an authenticated E2E role.
 *
 * @param role Authenticated WordPress role (`admin` or `editor`).
 * @returns Username and password from the E2E environment.
 */
export const getRoleCredentials = (role: AuthenticatedRole): Credentials => {
    const prefix = role.toUpperCase();

    return {
        user: getEnv(`${prefix}_USER`),
        password: getEnv(`${prefix}_PASSWORD`),
    };
};

/**
 * Returns the path to the saved Playwright session file for an authenticated WordPress role.
 *
 * @param role Authenticated WordPress role (`admin` or `editor`).
 * @returns Absolute path to the role's `.auth/<role>.json` file.
 */
export const getSessionFilePath = (role: AuthenticatedRole): string => {
    return urlToFilePath(new URL(`../.auth/${role}.json`, import.meta.url));
};

/**
 * Signs in to WordPress via `/wp-login.php` as the given role.
 *
 * Uses the login form so WordPress runs its login hooks and sets session cookies.
 *
 * @param page Playwright page instance.
 * @param role Authenticated WordPress role to sign in as.
 */
export const signInToWordPress = async (page: Page, role: AuthenticatedRole): Promise<void> => {
    const { user, password } = getRoleCredentials(role);
    const loginPage = '/wp-login.php';

    await page.goto(loginPage);
    await page.locator('#user_login').fill(user);
    await page.locator('#user_pass').fill(password);
    await page.locator('#wp-submit').click();
    await page.waitForURL((url) => !url.pathname.endsWith(loginPage));
};

/**
 * Reads a WordPress option using `get_option()`.
 *
 * @param option WordPress option name.
 * @returns Decoded option value, or `false` when the option does not exist.
 */
export const getOption = (option: string): unknown => {
    const php = `echo wp_json_encode(get_option(${JSON.stringify(option)}));`;
    const output = wp('eval', php);

    return JSON.parse(output);
};
