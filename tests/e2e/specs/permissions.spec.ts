import { expect, testAsEditor } from '../fixtures/fixtures';

/**
 * Proves that a WordPress user without the `metricool_manage` capability does
 * not see the Metricool admin menu item, and that opening the Metricool page
 * URL directly gives a WordPress error page and does not load the Metricool app. WordPress 7.2
 * and later return HTTP 404 because the menu page is not registered for that
 * user. Older WordPress versions return HTTP 403.
 */
testAsEditor('an editor cannot open the Metricool page', async ({ page }) => {
    await testAsEditor.step('verify the admin menu has no Metricool item', async () => {
        await page.goto('/wp-admin/');
        await expect(page.locator('#adminmenu')).toBeVisible();
        await expect(page.locator('#toplevel_page_metricool')).toHaveCount(0);
    });

    // A user can still type the URL, so the page itself must also refuse access.
    await testAsEditor.step('open the Metricool page URL directly', async () => {
        const response = await page.goto('/wp-admin/admin.php?page=metricool');

        expect([403, 404]).toContain(response?.status());
        await expect(page.locator('#error-page')).toBeVisible();
        await expect(page.locator('#rsp-app-root')).toHaveCount(0);
    });
});
