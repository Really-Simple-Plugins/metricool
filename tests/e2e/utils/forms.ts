import { expect, type Locator } from '@playwright/test';

/**
 * Sets a secret input value in the page without logging it in Playwright step titles.
 *
 * Uses the native value setter and dispatches `input` and `change` events so
 * frontend frameworks observe the update.
 *
 * @param field Playwright locator for the input element.
 * @param value Secret value to write into the field.
 */
export const fillSecret = async (field: Locator, value: string): Promise<void> => {
    await expect(field).toBeEditable();
    await field.evaluate((input: HTMLInputElement, secret: string) => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, secret);
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
    }, value);
};
