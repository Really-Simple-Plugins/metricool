import { expect, type Locator } from '@playwright/test';

/**
 * Fills a password or token field without showing the value in the report. Use
 * this for every secret field.
 *
 * Do not use `locator.fill()` for passwords or tokens: Playwright shows the
 * value in the report step title (`Fill "<value>"`), also with `trace: 'off'`.
 */
export const fillSecret = async (field: Locator, value: string): Promise<void> => {
    await expect(field).toBeEditable();
    await field.evaluate((input: HTMLInputElement, secret: string) => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, secret);
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
    }, value);
};
