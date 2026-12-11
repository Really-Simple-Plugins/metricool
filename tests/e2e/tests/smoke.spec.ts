import { expect, test } from '../setup/playwright/fixtures';

const METRICOOL_PAGE = '/wp-admin/admin.php?page=metricool';
const APP_ROOT_SELECTOR = '#rsp-app-root';
const ONBOARDING_SUBMIT_SELECTOR = '#onboarding-form button[type="submit"]';

/**
 * The plugin loads its React app on the Metricool page without JavaScript
 * errors. A site that is not connected shows the onboarding form.
 */
test('an administrator sees the onboarding on the Metricool page', async ({ page }) => {
    const errors: string[] = [];
    const noErrors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));

    await page.goto(METRICOOL_PAGE);

    await expect(page.locator(APP_ROOT_SELECTOR)).toBeVisible();
    await expect(page.locator(ONBOARDING_SUBMIT_SELECTOR)).toBeVisible();
    expect(errors).toEqual(noErrors);
});
