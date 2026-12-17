import { expect, type Page } from '@playwright/test';

/**
 * Opens the Metricool page the way an administrator does: from the WordPress
 * dashboard through the "Metricool" item in the admin menu.
 *
 * Use this instead of `page.goto()` to the Metricool page, so the test also
 * proves that the admin menu item exists and links to the app.
 *
 * @param page Playwright page instance with an authenticated session.
 */
export const openMetricoolPage = async (page: Page): Promise<void> => {
    await page.goto('/wp-admin/');
    await page.locator('#toplevel_page_metricool > a').click();
    await expect(page.locator('#rsp-app-root')).toBeVisible();
};

/**
 * Opens the Metricool account settings through the app navigation: the
 * "Settings" tab in the app header, then "Account Settings" in the settings menu.
 *
 * Requires a connected Metricool account, because the app shows the header
 * only after the onboarding.
 *
 * @param page Playwright page instance with an authenticated session.
 */
export const openAccountSettings = async (page: Page): Promise<void> => {
    await openMetricoolPage(page);
    await page.locator('#authorized-layout-header a[href$="#/settings"]').click();
    await page.locator('#settings-menu a[href$="#/settings/account"]').click();
    await expect(page).toHaveURL(/#\/settings\/account$/);
};
