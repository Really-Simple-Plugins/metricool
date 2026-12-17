import { expect, test } from '../../fixtures/fixtures';
import { openAccountSettings } from '../../utils/navigation';
import { hasOption } from '../../utils/wp-cli';

/**
 * Proves that signing out from Metricool in account settings disconnects the
 * account, clears Metricool options in WordPress, and returns the administrator
 * to the onboarding form.
 *
 * Runs as the last connected spec, because it ends the connection.
 */
test('an administrator logs out of Metricool', async ({ page }) => {
    await test.step('sign out from account settings', async () => {
        await openAccountSettings(page);
        await page.locator('#sign-out').getByRole('button').click();

        await expect(page.locator('#onboarding-form button[type="submit"]')).toBeVisible();
    });

    await test.step('verify Metricool options are removed from WordPress', () => {
        expect(hasOption('metricool_user_id')).toBe(false);
        expect(hasOption('metricool_blog_id')).toBe(false);
        expect(hasOption('metricool_auth_token')).toBe(false);
        expect(hasOption('metricool_refresh_token')).toBe(false);
    });
});
