import type { Page } from '@playwright/test';
import { expect, test } from '../../fixtures/fixtures';
import { getEnv } from '../../utils/env';
import { fillSecret } from '../../utils/forms';
import { readStoredOptions } from '../../utils/wp';

/**
 * Completes post-login Metricool prompts until the browser returns to WordPress.
 * Fails immediately if Metricool asks for an email verification code.
 *
 * @param page Playwright page instance.
 * @param metricoolPagePath Expected WordPress Metricool admin pathname.
 */
const waitForMetricoolRedirect = async (page: Page, metricoolPagePath: string): Promise<void> => {
    const redirectTimeoutMs = 30_000;
    // The test account has no social networks, and its language can be Dutch.
    const continueWithoutNetwork = /Continue without connecting|Doorgaan zonder koppelen/;
    const continueButton = page.getByRole('button', { name: continueWithoutNetwork }).first();
    const grantButton = page.getByRole('button', { name: /Grant access|Toegang verlenen/ }).first();
    const verificationCodePrompt = page
        .getByText(/verification code|security code|verificatiecode|beveiligingscode|sent.*code|code.*e-?mail/i)
        .first();
    const waitForReturn = () =>
        page.waitForURL((url) => url.pathname === metricoolPagePath, { timeout: redirectTimeoutMs }).then(() => 'returned' as const);

    const firstOutcome = await Promise.race([
        waitForReturn(),
        continueButton.waitFor({ state: 'visible', timeout: redirectTimeoutMs }).then(() => 'continue' as const),
        grantButton.waitFor({ state: 'visible', timeout: redirectTimeoutMs }).then(() => 'grant' as const),
        verificationCodePrompt.waitFor({ state: 'visible', timeout: redirectTimeoutMs }).then(() => 'verification-code' as const),
    ]);

    if (firstOutcome === 'verification-code') {
        throw new Error(
            'Metricool requested an email verification code for the E2E test account. Ask Metricool to keep email verification disabled for this account.',
        );
    }

    if (firstOutcome === 'returned') {
        return;
    }

    if (firstOutcome === 'continue') {
        await continueButton.click();
        await page.getByRole('dialog').getByRole('button', { name: continueWithoutNetwork }).click();

        const nextOutcome = await Promise.race([
            waitForReturn(),
            grantButton.waitFor({ state: 'visible', timeout: redirectTimeoutMs }).then(() => 'grant' as const),
        ]);

        if (nextOutcome === 'returned') {
            return;
        }
    }

    await grantButton.click();
    await page.waitForURL((url) => url.pathname === metricoolPagePath, { timeout: redirectTimeoutMs });
};

/**
 * Proves that an administrator can sign in on Metricool with OAuth, store the
 * account options in WordPress, connect a brand, and reach the dashboard.
 */
test('an administrator connects Metricool with OAuth and sees the dashboard', async ({ page, baseURL }) => {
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
        await page.getByLabel('E-mail').fill(getEnv('METRICOOL_E2E_EMAIL'));
        await fillSecret(page.getByLabel('Password'), getEnv('METRICOOL_E2E_PASSWORD'));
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
