import { expect, test } from '../../fixtures/fixtures';
import { waitForPostRequest } from '../../utils/api';

/**
 * Proves that changing an account setting enables the save button, sends a
 * successful settings save request, and keeps the updated value after a reload.
 */
test('an administrator saves the account settings', async ({ page }) => {
    const apiTimeoutMs = 30_000;
    const alternativeEmailSwitch = page.locator('#send-to-alternative-email-field').getByRole('switch');
    let expectedChecked = true;

    await test.step('toggle alternative email and save settings', async () => {
        await page.goto('/wp-admin/admin.php?page=metricool#/settings/account');
        await expect(alternativeEmailSwitch).toBeVisible({ timeout: apiTimeoutMs });
        expectedChecked = !(await alternativeEmailSwitch.isChecked());

        const saveButton = page.locator('#account-settings-form-state button[type="submit"]');
        await alternativeEmailSwitch.click();
        await expect(saveButton).toBeEnabled();

        const saveResponse = waitForPostRequest(page, 'user_settings');
        await saveButton.click();
        expect((await saveResponse).ok()).toBe(true);
    });

    await test.step('verify the setting persists after reload', async () => {
        await page.reload();
        await expect(alternativeEmailSwitch).toBeChecked({ checked: expectedChecked, timeout: apiTimeoutMs });
    });
});
