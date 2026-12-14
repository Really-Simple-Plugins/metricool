import { expect, test } from './fixtures';
import { APP_ROOT_SELECTOR, METRICOOL_PAGE, ONBOARDING_SUBMIT_SELECTOR } from '../support/constants';

test('an administrator sees the onboarding on the Metricool page', async ({ page }) => {
    await page.goto(METRICOOL_PAGE);

    await expect(page.locator(APP_ROOT_SELECTOR)).toBeVisible();
    await expect(page.locator(ONBOARDING_SUBMIT_SELECTOR)).toBeVisible();
});
