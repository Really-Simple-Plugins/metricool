import { expect, test } from '../fixtures/fixtures';
import { openMetricoolPage } from '../utils/navigation';

/**
 * Proves that an administrator can open the Metricool page from the admin menu,
 * and that the plugin shows the onboarding when the site is not connected to
 * Metricool yet.
 */
test('an administrator sees the onboarding on the Metricool page', async ({ page }) => {
    await openMetricoolPage(page);

    await expect(page.locator('#onboarding-form button[type="submit"]')).toBeVisible();
});
