import { expect, test } from '../../fixtures/fixtures';
import { getEnv } from '../../utils/env';
import { fillSecret } from '../../utils/forms';
import { openMetricoolPage } from '../../utils/navigation';
import { waitForMetricoolOAuthReturn } from '../../utils/oauth';
import { getOption } from '../../utils/wp-cli';

/**
 * Proves that an administrator can sign in on Metricool with OAuth, store the
 * account options in WordPress, connect a brand, and see the dashboard with its
 * Metricool data.
 *
 * The other connected specs run after this spec and use this connection.
 */
test('an administrator connects Metricool with OAuth and sees the dashboard', async ({ page, baseURL }) => {
    const apiTimeoutMs = 30_000;
    const metricoolPagePath = new URL('/wp-admin/admin.php', baseURL).pathname;

    await test.step('start Metricool OAuth from onboarding', async () => {
        await openMetricoolPage(page);
        await page.locator('#onboarding-form button[type="button"]:not([role="switch"])').click();
        await page.locator('#sign-in-step').getByRole('button').click();
        await page.waitForURL(/^https:\/\/app\.metricool\.com\//);
    });

    await test.step('sign in on Metricool and return to WordPress', async () => {
        await page.getByText('Access your account').click();
        await page.locator('input[name="email"]').fill(getEnv('METRICOOL_E2E_EMAIL'));
        await fillSecret(page.locator('input[name="password"]'), getEnv('METRICOOL_E2E_PASSWORD'));
        await page.locator('form:has(input[name="password"]) button[type="submit"]').click();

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

    await test.step('verify the dashboard shows the Metricool data', async () => {
        // A block shows a loading icon while it loads, and an alert with a retry button on an error.
        for (const block of [page.locator('#website-analytics'), page.locator('#connected-accounts')]) {
            await expect(block).toBeVisible({ timeout: apiTimeoutMs });
            await expect(block.locator('.animate-spin')).toHaveCount(0, { timeout: apiTimeoutMs });
            await expect(block.locator('[role="alert"] button')).toHaveCount(0);
        }
        await expect(page.locator('#connected-accounts .grid > *').first()).toBeVisible();
    });
});
