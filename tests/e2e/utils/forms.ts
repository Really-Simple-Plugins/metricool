import { expect, type Locator } from '@playwright/test';

/**
 * Sets a secret input value without recording it in Playwright reports or traces.
 *
 * Do not replace this with `locator.fill()` for passwords or tokens: Playwright
 * records the literal value passed to `locator.fill()` in HTML report step titles
 * (`Fill "<value>"`) even when `trace: 'off'`, which would expose credentials in
 * uploaded CI report artifacts (`tests/e2e/artifacts/`).
 *
 * Uses the native value setter inside `evaluate()` and dispatches `input` and
 * `change` events so frontend frameworks (React, Vue/Vuetify) observe the update.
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
