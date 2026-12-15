import { expect, test } from '../fixtures/fixtures';

test('an administrator sees the onboarding on the Metricool page', async ({ page }) => {
    await page.goto('/wp-admin/admin.php?page=metricool');

    await expect(page.locator('#rsp-app-root')).toBeVisible();
    await expect(page.locator('#onboarding-form button[type="submit"]')).toBeVisible();
});
