import type { Page } from '@playwright/test';
import { expect, test } from '../../fixtures/fixtures';
import { getEnv } from '../../utils/env';
import { fillSecret } from '../../utils/forms';
import { getOption } from '../../utils/wp';

const REDIRECT_TIMEOUT_MS = 30_000;
// The test account has no social networks, and its language can be Dutch.
const CONTINUE_WITHOUT_NETWORK = /Continue without connecting|Doorgaan zonder koppelen/;
const GRANT_ACCESS = /Grant access|Toegang verlenen/;
const VERIFICATION_CODE_PROMPT = /verification code|security code|verificatiecode|beveiligingscode|sent.*code|code.*e-?mail/i;

type MetricoolOAuthOutcome = 'returned' | 'continue' | 'grant' | 'verification-code';

const waitForWordPressReturn = async (page: Page, metricoolPagePath: string): Promise<void> => {
    await page.waitForURL((url) => url.pathname === metricoolPagePath, { timeout: REDIRECT_TIMEOUT_MS });
};

const detectMetricoolOAuthOutcome = async (page: Page, metricoolPagePath: string): Promise<MetricoolOAuthOutcome> => {
    const continueButton = page.getByRole('button', { name: CONTINUE_WITHOUT_NETWORK }).first();
    const grantButton = page.getByRole('button', { name: GRANT_ACCESS }).first();
    const verificationCodePrompt = page.getByText(VERIFICATION_CODE_PROMPT).first();

    return Promise.race([
        waitForWordPressReturn(page, metricoolPagePath).then(() => 'returned' as const),
        continueButton.waitFor({ state: 'visible', timeout: REDIRECT_TIMEOUT_MS }).then(() => 'continue' as const),
        grantButton.waitFor({ state: 'visible', timeout: REDIRECT_TIMEOUT_MS }).then(() => 'grant' as const),
        verificationCodePrompt.waitFor({ state: 'visible', timeout: REDIRECT_TIMEOUT_MS }).then(() => 'verification-code' as const),
    ]);
};

const dismissConnectNetworkPrompt = async (page: Page): Promise<void> => {
    await page.getByRole('button', { name: CONTINUE_WITHOUT_NETWORK }).first().click();
    await page.getByRole('dialog').getByRole('button', { name: CONTINUE_WITHOUT_NETWORK }).click();
};

const grantMetricoolAccess = async (page: Page): Promise<void> => {
    await page.getByRole('button', { name: GRANT_ACCESS }).first().click();
};

/**
 * Completes post-login Metricool prompts until the browser returns to WordPress.
 * Fails immediately if Metricool asks for an email verification code.
 */
const completeMetricoolOAuth = async (page: Page, metricoolPagePath: string): Promise<void> => {
    const outcome = await detectMetricoolOAuthOutcome(page, metricoolPagePath);

    if (outcome === 'verification-code') {
        throw new Error(
            'Metricool requested an email verification code for the E2E test account. Ask Metricool to keep email verification disabled for this account.',
        );
    }

    if (outcome === 'returned') {
        return;
    }

    if (outcome === 'continue') {
        await dismissConnectNetworkPrompt(page);

        const nextOutcome = await Promise.race([
            waitForWordPressReturn(page, metricoolPagePath).then(() => 'returned' as const),
            page.getByRole('button', { name: GRANT_ACCESS }).first().waitFor({ state: 'visible', timeout: REDIRECT_TIMEOUT_MS }).then(() => 'grant' as const),
        ]);

        if (nextOutcome === 'returned') {
            return;
        }
    }

    await grantMetricoolAccess(page);
    await waitForWordPressReturn(page, metricoolPagePath);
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

        await completeMetricoolOAuth(page, metricoolPagePath);
        expect(new URL(page.url()).searchParams.get('oauth_error')).toBeNull();
    });

    await test.step('verify OAuth options are stored in WordPress', () => {
        expect(getOption('metricool_user_id')).toBeTruthy();
        expect(getOption('metricool_auth_token')).toBeTruthy();
        expect(getOption('metricool_refresh_token')).toBeTruthy();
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
