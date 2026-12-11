import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import { siteEnv } from './env';

export const ADMIN_STORAGE_STATE = fileURLToPath(new URL('./.auth/admin.json', import.meta.url));

const LOGIN_PAGE = '/wp-login.php';
const USERNAME_SELECTOR = '#user_login';
const PASSWORD_SELECTOR = '#user_pass';
const LOG_IN_BUTTON_SELECTOR = '#wp-submit';
const DASHBOARD_URL = /\/wp-admin\/$/;

/**
 * Logs in the administrator with the WordPress login form and waits for the
 * dashboard.
 */
export const logInAsAdmin = async (page: Page): Promise<void> => {
    await page.goto(LOGIN_PAGE);
    await page.locator(USERNAME_SELECTOR).fill(siteEnv('ADMIN_USER'));
    await page.locator(PASSWORD_SELECTOR).fill(siteEnv('ADMIN_PASSWORD'));
    await page.locator(LOG_IN_BUTTON_SELECTOR).click();
    await page.waitForURL(DASHBOARD_URL);
};
