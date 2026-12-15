import { expect, test } from './fixtures';

test.use({ role: 'editor' });

/**
 * Proves that a WordPress user without the `metricool_manage` capability gets
 * a WordPress error page and does not load the Metricool app. WordPress 7.2
 * and later return HTTP 404 because the menu page is not registered for that
 * user. Older WordPress versions return HTTP 403.
 */
test('an editor cannot open the Metricool page', async ({ page }) => {
    const response = await page.goto('/wp-admin/admin.php?page=metricool');

    expect([403, 404]).toContain(response?.status());
    await expect(page.locator('#error-page')).toBeVisible();
    await expect(page.locator('#rsp-app-root')).toHaveCount(0);
});
