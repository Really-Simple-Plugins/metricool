import { expect, test } from './fixtures';
import { APP_ROOT_SELECTOR, ONBOARDING_SUBMIT_SELECTOR } from '../support/constants';
import { METRICOOL_PAGE } from '../support/routes';

test('an administrator sees the onboarding on the Metricool page', async ({ page }) => {
    await page.goto(METRICOOL_PAGE);

    await expect(page.locator(APP_ROOT_SELECTOR)).toBeVisible();
    await expect(page.locator(ONBOARDING_SUBMIT_SELECTOR)).toBeVisible();
});
