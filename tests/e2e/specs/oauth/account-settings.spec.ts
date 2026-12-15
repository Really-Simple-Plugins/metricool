import { expect, test } from '../../fixtures/fixtures';
import { skipWithoutOAuth } from '../../utils/oauth';

skipWithoutOAuth();

/**
 * Proves that changing an account setting enables the save button, sends a
 * successful settings save request, and keeps the updated value after a reload.
 */
test('an administrator saves the account settings', async ({ page }) => {
    const alternativeEmailSwitch = page.locator('#send-to-alternative-email-field').getByRole('switch');

    await test.step('toggle alternative email and save settings', async () => {
        await page.goto('/wp-admin/admin.php?page=metricool#/settings/account');

        const saveButton = page.locator('#account-settings-form-state button[type="submit"]');
        await alternativeEmailSwitch.click();
        await expect(saveButton).toBeEnabled();

        const saveResponsePromise = page.waitForResponse(
            (response) => response.request().method() === 'POST' && response.url().includes('user_settings'),
        );
        await saveButton.click();
        expect((await saveResponsePromise).ok()).toBe(true);
    });

    await test.step('verify the setting persists after reload', async () => {
        await page.reload();
        await expect(alternativeEmailSwitch).toBeChecked();
    });
});
