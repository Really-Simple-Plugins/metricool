import type { Page } from '@playwright/test';
import { expect, test } from '../../fixtures/fixtures';
import { fillSecret } from '../../utils/forms';
import { skipWithoutOAuth } from '../../utils/oauth';
import { readStoredOptions } from '../../utils/wp';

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

skipWithoutOAuth();

/**
 * Proves that an administrator can sign in on Metricool with OAuth, store the
 * account options in WordPress, connect a brand, and reach the dashboard.
 * Metricool sends an email code at each login from a new browser, so a
 * developer runs this locally in a headed browser and enters the code.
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
        await page.getByLabel('E-mail').fill(process.env.METRICOOL_E2E_EMAIL ?? '');
        await fillSecret(page.getByLabel('Password'), process.env.METRICOOL_E2E_PASSWORD ?? '');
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
