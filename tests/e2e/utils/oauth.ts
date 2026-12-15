import type { Page } from '@playwright/test';

const DEFAULT_OAUTH_TIMEOUT_MS = 30_000;

/**
 * Waits until the browser returns from Metricool to the expected WordPress pathname.
 *
 * @param page Playwright page instance.
 * @param targetPath Expected WordPress pathname (for example `/wp-admin/admin.php`).
 * @param timeoutMs Maximum time to wait for the redirect in milliseconds.
 */
export const waitForWordPressReturn = async (
    page: Page,
    targetPath: string,
    timeoutMs: number = DEFAULT_OAUTH_TIMEOUT_MS,
): Promise<void> => {
    await page.waitForURL((url) => url.pathname === targetPath, { timeout: timeoutMs });
};

/**
 * Waits until Metricool's login stepper enters the `emailVerification` step.
 *
 * Metricool renders a Vuetify stepper whose internal step keys (`login`, `2fa`,
 * `emailVerification`, `loginSuccess`) are not localized. The stepper header can
 * be hidden with CSS, so this waits for the selected item to attach in the DOM.
 *
 * @param page Playwright page instance.
 * @param timeoutMs Maximum time to wait in milliseconds.
 */
export const waitForEmailVerificationStep = async (
    page: Page,
    timeoutMs: number = DEFAULT_OAUTH_TIMEOUT_MS,
): Promise<void> => {
    const emailVerificationStep = page.locator('.v-stepper-item--selected', { hasText: 'emailVerification' });
    await emailVerificationStep.waitFor({ state: 'attached', timeout: timeoutMs });
};

/**
 * Waits for Metricool to finish OAuth and redirect back to WordPress.
 * Fails immediately with a clear error if Metricool requests an email verification code.
 *
 * @param page Playwright page instance.
 * @param targetPath Expected WordPress pathname after the OAuth callback.
 * @param timeoutMs Maximum time to wait for the redirect in milliseconds.
 */
export const waitForMetricoolOAuthReturn = async (
    page: Page,
    targetPath: string,
    timeoutMs: number = DEFAULT_OAUTH_TIMEOUT_MS,
): Promise<void> => {
    const outcome = await Promise.race([
        waitForWordPressReturn(page, targetPath, timeoutMs).then(() => 'returned' as const),
        waitForEmailVerificationStep(page, timeoutMs).then(() => 'email-verification' as const),
    ]);

    if (outcome === 'email-verification') {
        throw new Error(
            'Metricool requested an email verification code for the E2E test account. Ask Metricool to keep email verification disabled for this account.',
        );
    }
};
