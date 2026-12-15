import { execFileSync } from 'node:child_process';
import type { Locator, Page } from '@playwright/test';
import { expect, test } from '../fixtures/fixtures';

const EMAIL = process.env.METRICOOL_E2E_EMAIL ?? '';
const PASSWORD = process.env.METRICOOL_E2E_PASSWORD ?? '';

/**
 * Escapes regular-expression metacharacters in a literal text fragment.
 *
 * @param value Raw text fragment.
 * @returns Escaped regular-expression pattern.
 */
const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Sets a secret input value in the page without logging it in Playwright step titles.
 *
 * Uses the native value setter and dispatches `input` and `change` events so
 * React observes the update.
 *
 * @param field Playwright locator for the input element.
 * @param value Secret value to write into the field.
 */
const fillSecret = async (field: Locator, value: string): Promise<void> => {
    await expect(field).toBeEditable();
    await field.evaluate((input: HTMLInputElement, secret: string) => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, secret);
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
    }, value);
};

/**
 * Completes post-login Metricool prompts until the browser returns to WordPress.
 *
 * @param page Playwright page instance.
 * @param metricoolPagePath Expected WordPress Metricool admin pathname.
 */
const waitForMetricoolRedirect = async (page: Page, metricoolPagePath: string): Promise<void> => {
    const emailCodeTimeoutMs = 600_000;
    // The test account has no social networks, and its language can be Dutch.
    const continueWithoutNetwork = /Continue without connecting|Doorgaan zonder koppelen/;
    const continueButton = page.getByRole('button', { name: continueWithoutNetwork }).first();
    const grantButton = page.getByRole('button', { name: /Grant access|Toegang verlenen/ }).first();
    const waitForReturn = () =>
        page.waitForURL((url) => url.pathname === metricoolPagePath, { timeout: emailCodeTimeoutMs }).then(() => 'returned' as const);

    const firstOutcome = await Promise.race([
        waitForReturn(),
        continueButton.waitFor({ state: 'visible', timeout: emailCodeTimeoutMs }).then(() => 'continue' as const),
        grantButton.waitFor({ state: 'visible', timeout: emailCodeTimeoutMs }).then(() => 'grant' as const),
    ]);

    if (firstOutcome === 'returned') {
        return;
    }

    if (firstOutcome === 'continue') {
        await continueButton.click();
        await page.getByRole('dialog').getByRole('button', { name: continueWithoutNetwork }).click();

        const nextOutcome = await Promise.race([
            waitForReturn(),
            grantButton.waitFor({ state: 'visible', timeout: emailCodeTimeoutMs }).then(() => 'grant' as const),
        ]);

        if (nextOutcome === 'returned') {
            return;
        }
    }

    await grantButton.click();
    await page.waitForURL((url) => url.pathname === metricoolPagePath);
};

/**
 * Checks whether each WordPress option has a non-empty value.
 *
 * @param options WordPress option names to check.
 * @returns Map of option name to boolean indicating whether it is stored.
 */
const readStoredOptions = (options: string[]): Record<string, boolean> => {
    const php = `
        $stored = [];
        foreach (${JSON.stringify(options)} as $option) {
            $stored[$option] = !empty(get_option($option));
        }
        echo wp_json_encode($stored);
    `;
    return JSON.parse(execFileSync('wp', ['eval', php], { encoding: 'utf8' }));
};

test.skip(EMAIL === '' || PASSWORD === '', 'METRICOOL_E2E_EMAIL and METRICOOL_E2E_PASSWORD are not set.');
test.skip(process.env.CI === 'true', 'Metricool asks for an email code on a new browser, and CI cannot read it.');

// The tests share one WordPress site and run in sequence: OAuth sign-in first,
// logout last. A retry cannot start again from a fresh site, so retries are off.
test.describe.configure({ mode: 'serial', retries: 0 });

/**
 * Proves that an administrator can sign in on Metricool with OAuth, store the
 * account options in WordPress, connect a brand, and reach the dashboard.
 * Metricool sends an email code at each login from a new browser, so a
 * developer runs this locally with --headed and enters the code. CI skips the
 * suite until Metricool turns the email code off for the test account.
 */
test('an administrator connects Metricool with OAuth and sees the dashboard', async ({ page, baseURL }) => {
    test.setTimeout(660_000);
    const apiTimeoutMs = 30_000;
    const metricoolPage = '/wp-admin/admin.php?page=metricool';
    const metricoolPagePath = new URL(metricoolPage, baseURL).pathname;

    await test.step('start Metricool OAuth from onboarding', async () => {
        await page.goto(metricoolPage);
        await page.locator('#onboarding-form').getByRole('button', { name: 'Sign in here' }).click();
        await page.locator('#sign-in-step').getByRole('button', { name: 'Sign in on Metricool' }).click();
        await page.waitForURL(/^https:\/\/app\.metricool\.com\//);
    });

    await test.step('sign in on Metricool and return to WordPress', async () => {
        await page.getByText('Access your account').click();
        await page.getByLabel('E-mail').fill(EMAIL);
        await fillSecret(page.getByLabel('Password'), PASSWORD);
        await page.getByRole('button', { name: 'Submit login form' }).click();

        await waitForMetricoolRedirect(page, metricoolPagePath);
        expect(new URL(page.url()).searchParams.get('oauth_error')).toBeNull();
    });

    await test.step('verify OAuth options are stored in WordPress', () => {
        const accountOptions = ['metricool_user_id', 'metricool_auth_token', 'metricool_refresh_token'];
        expect(readStoredOptions(accountOptions)).toEqual(
            Object.fromEntries(accountOptions.map((option) => [option, true])),
        );
    });

    await test.step('connect a brand and verify the dashboard', async () => {
        await expect(page.locator('#connect-brand-step')).toBeVisible({ timeout: apiTimeoutMs });
        await page.locator('#brand-field').getByRole('combobox').click();
        await page.getByRole('option').first().click();

        const finishResponsePromise = page.waitForResponse(
            (response) => response.request().method() === 'POST' && response.url().includes('onboarding/finish_onboarding'),
            { timeout: apiTimeoutMs },
        );
        await page.locator('#connect-brand-step button[type="submit"]').click();
        expect((await finishResponsePromise).ok()).toBe(true);

        await expect(page.locator('#website-analytics')).toBeVisible({ timeout: apiTimeoutMs });
        await expect(page.locator('#connected-accounts')).toBeVisible({ timeout: apiTimeoutMs });
    });
});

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

/**
 * Proves that the Metricool share action on a published post redirects with
 * HTTP 302 to the Metricool post planner and includes the post title and link.
 */
test('an administrator shares a published post on Metricool', async ({ page, baseURL }) => {
    await page.goto('/wp-admin/edit.php');
    const shareHref = await page.locator('#post-1 .row-actions .metricool_share a').getAttribute('href');
    expect(shareHref).toBeTruthy();

    const response = await page.request.get(shareHref as string, { maxRedirects: 0 });
    expect(response.status()).toBe(302);

    const location = new URL(response.headers().location);
    const postContent = location.searchParams.get('post.content');
    expect(`${location.origin}${location.pathname}`).toBe('https://app.metricool.com/planner/post');
    expect(postContent).toContain('Hello world!');
    expect(postContent).toMatch(new RegExp(`^${escapeRegExp(baseURL as string)}`));
});

/**
 * Proves that signing out from Metricool in account settings disconnects the
 * account and returns the administrator to the onboarding form.
 */
test('an administrator logs out of Metricool', async ({ page }) => {
    await page.goto('/wp-admin/admin.php?page=metricool#/settings/account');
    await page.locator('#sign-out').getByRole('button').click();

    await expect(page.locator('#onboarding-form button[type="submit"]')).toBeVisible();
});
