import { expect, test } from '../fixtures/fixtures';
import { openMetricoolPage } from '../utils/navigation';

test('an administrator sees the onboarding on the Metricool page', async ({ page }) => {
    await openMetricoolPage(page);

    await expect(page.locator('#onboarding-form button[type="submit"]')).toBeVisible();
});
