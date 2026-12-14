import { expect, test } from './fixtures';
import { APP_ROOT_SELECTOR, METRICOOL_PAGE } from '../support/constants';

test.use({ role: 'editor' });

/**
 * Proves that a WordPress user without the `metricool_manage` capability gets
 * a WordPress error page and does not load the Metricool app. WordPress 7.2
 * and later return HTTP 404 because the menu page is not registered for that
 * user. Older WordPress versions return HTTP 403.
 */
test('an editor cannot open the Metricool page', async ({ page }) => {
    const response = await page.goto(METRICOOL_PAGE);

    expect([403, 404]).toContain(response?.status());
    await expect(page.locator('#error-page')).toBeVisible();
    await expect(page.locator(APP_ROOT_SELECTOR)).toHaveCount(0);
});
