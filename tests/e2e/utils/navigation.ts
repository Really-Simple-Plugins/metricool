import { expect, type Page } from '@playwright/test';

/**
 * Opens the Metricool page through the admin menu, so the test also covers the
 * menu item.
 */
export const openMetricoolPage = async (page: Page): Promise<void> => {
    await page.goto('/wp-admin/');
    await page.locator('#toplevel_page_metricool > a').click();
    await expect(page.locator('#rsp-app-root')).toBeVisible();
};

/**
 * Opens the account settings through the app navigation. Requires a connected
 * Metricool account: the app shows its header only after the onboarding.
 */
export const openAccountSettings = async (page: Page): Promise<void> => {
    await openMetricoolPage(page);
    await page.locator('#authorized-layout-header a[href$="#/settings"]').click();
    await page.locator('#settings-menu a[href$="#/settings/account"]').click();
    await expect(page).toHaveURL(/#\/settings\/account$/);
};
