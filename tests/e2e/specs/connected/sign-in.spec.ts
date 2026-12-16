import { expect, test } from '../../fixtures/fixtures';
import { getEnv } from '../../utils/env';
import { fillSecret } from '../../utils/forms';
import { waitForMetricoolOAuthReturn } from '../../utils/oauth';
import { getOption } from '../../utils/wp-cli';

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

        await waitForMetricoolOAuthReturn(page, metricoolPagePath);
        expect(new URL(page.url()).searchParams.get('oauth_error')).toBeNull();
    });

    await test.step('verify OAuth options are stored in WordPress', () => {
        expect(getOption('metricool_user_id')).toBeTruthy();
        expect(getOption('metricool_auth_token')).toBeTruthy();
        expect(getOption('metricool_refresh_token')).toBeTruthy();
    });

    await test.step('connect a brand', async () => {
        await expect(page.locator('#connect-brand-step')).toBeVisible({ timeout: apiTimeoutMs });
        await page.locator('#brand-field').getByRole('combobox').click();
        await page.getByRole('option').first().click();

        const finishResponsePromise = page.waitForResponse(
            (response) => response.request().method() === 'POST' && response.url().includes('onboarding/finish_onboarding'),
            { timeout: apiTimeoutMs },
        );
        await page.locator('#connect-brand-step button[type="submit"]').click();
        expect((await finishResponsePromise).ok()).toBe(true);
        expect(getOption('metricool_blog_id')).toBeTruthy();
    });

    await test.step('verify the dashboard', async () => {
        await expect(page.locator('#website-analytics')).toBeVisible({ timeout: apiTimeoutMs });
        await expect(page.locator('#connected-accounts')).toBeVisible({ timeout: apiTimeoutMs });
    });
});
