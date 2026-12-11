import { expect, test } from './setup/fixtures';

const METRICOOL_PAGE = '/wp-admin/admin.php?page=metricool';
const APP_ROOT_SELECTOR = '#rsp-app-root';
const ONBOARDING_SUBMIT_SELECTOR = '#onboarding-form button[type="submit"]';

test('an administrator sees the onboarding on the Metricool page', async ({ page }) => {
    await page.goto(METRICOOL_PAGE);

    await expect(page.locator(APP_ROOT_SELECTOR)).toBeVisible();
    await expect(page.locator(ONBOARDING_SUBMIT_SELECTOR)).toBeVisible();
});
