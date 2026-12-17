import { expect, test } from '../../fixtures/fixtures';
import { openAccountSettings } from '../../utils/navigation';

/**
 * Proves that changing an account setting enables the save button, sends a
 * successful settings save request, and keeps the updated value after a reload.
 */
test('an administrator saves the account settings', async ({ page }) => {
    const apiTimeoutMs = 30_000;
    const alternativeEmailSwitch = page.locator('#send-to-alternative-email-field').getByRole('switch');
    let expectedChecked = true;

    await test.step('toggle alternative email', async () => {
        await openAccountSettings(page);
        await expect(alternativeEmailSwitch).toBeVisible({ timeout: apiTimeoutMs });
        expectedChecked = !(await alternativeEmailSwitch.isChecked());

        await alternativeEmailSwitch.click();
        await expect(alternativeEmailSwitch).toBeChecked({ checked: expectedChecked });
    });

    await test.step('save account settings', async () => {
        const saveButton = page.locator('#account-settings-form-state button[type="submit"]');
        await expect(saveButton).toBeEnabled();

        const saveResponsePromise = page.waitForResponse(
            (response) => response.request().method() === 'POST' && response.url().includes('user_settings'),
            { timeout: apiTimeoutMs },
        );
        await saveButton.click();
        expect((await saveResponsePromise).ok()).toBe(true);
    });

    await test.step('verify the setting persists after reload', async () => {
        await page.reload();
        await expect(alternativeEmailSwitch).toBeChecked({ checked: expectedChecked, timeout: apiTimeoutMs });
    });
});
