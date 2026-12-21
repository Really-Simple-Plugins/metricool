import type { Page } from '@playwright/test';

const DEFAULT_OAUTH_TIMEOUT_MS = 30_000;

type OAuthOutcome = 'returned-to-wordpress' | 'email-verification-required';

/**
 * Waits until Metricool sends the browser back to WordPress.
 */
const waitForWordPressReturn = async (
    page: Page,
    targetPath: string,
    timeoutMs: number,
): Promise<OAuthOutcome> => {
    await page.waitForURL((url) => url.pathname === targetPath, { timeout: timeoutMs });

    return 'returned-to-wordpress';
};

/**
 * Waits until Metricool asks for an email verification code. The step keys of
 * the login stepper are not translated, and the stepper header can be hidden
 * with CSS, so this waits until the step is attached.
 */
const waitForEmailVerificationStep = async (
    page: Page,
    timeoutMs: number,
): Promise<OAuthOutcome> => {
    const emailVerificationStep = page.locator('.v-stepper-item--selected', {
        hasText: 'emailVerification',
    });
    await emailVerificationStep.waitFor({ state: 'attached', timeout: timeoutMs });

    return 'email-verification-required';
};

/**
 * Waits until Metricool OAuth sends the browser back to WordPress. Fails at
 * once with a clear message when Metricool asks for an email verification code,
 * instead of after a navigation timeout. Use this after a test submits the
 * Metricool login form.
 *
 * @param targetPath WordPress pathname after the OAuth callback, for example
 *                   `/wp-admin/admin.php`.
 */
export const waitForMetricoolOAuthReturn = async (
    page: Page,
    targetPath: string,
    timeoutMs: number = DEFAULT_OAUTH_TIMEOUT_MS,
): Promise<void> => {
    const outcome = await Promise.race([
        waitForWordPressReturn(page, targetPath, timeoutMs),
        waitForEmailVerificationStep(page, timeoutMs),
    ]);

    if (outcome === 'email-verification-required') {
        throw new Error(
            'Metricool requested an email verification code for the E2E test account. Ask Metricool to keep email verification disabled for this account.',
        );
    }
};
