import { expect, test } from '../../fixtures/fixtures';
import { skipWithoutOAuth } from '../../utils/oauth';

skipWithoutOAuth();

/**
 * Proves that signing out from Metricool in account settings disconnects the
 * account and returns the administrator to the onboarding form.
 */
test('an administrator logs out of Metricool', async ({ page }) => {
    await page.goto('/wp-admin/admin.php?page=metricool#/settings/account');
    await page.locator('#sign-out').getByRole('button').click();

    await expect(page.locator('#onboarding-form button[type="submit"]')).toBeVisible();
});
