import { expect, test } from '../fixtures/fixtures';
import { openMetricoolPage } from '../utils/navigation';

/**
 * Proves that the plugin loads its React app and shows the onboarding when the
 * site is not connected to Metricool yet.
 */
test('an administrator sees the onboarding on the Metricool page', async ({ page }) => {
    await openMetricoolPage(page);

    await expect(page.locator('#onboarding-form button[type="submit"]')).toBeVisible();
});
