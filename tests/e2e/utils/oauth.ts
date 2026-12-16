import type { Page } from '@playwright/test';

const DEFAULT_OAUTH_TIMEOUT_MS = 30_000;
const ACTIVE_STEPPER_ITEM_SELECTOR = '.v-stepper-item--selected';
const EMAIL_VERIFICATION_STEP_KEY = 'emailVerification';

type OAuthOutcome = 'returned-to-wordpress' | 'email-verification-required';

/**
 * Waits until Metricool redirects the browser back to the expected WordPress pathname.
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
 * Waits until Metricool's login stepper activates the `emailVerification` step.
 *
 * Metricool renders a Vuetify stepper whose internal step keys (`login`, `2fa`,
 * `emailVerification`, `loginSuccess`) are not localized. The stepper header can
 * be hidden with CSS, so this waits for the active item to attach in the DOM.
 */
const waitForEmailVerificationStep = async (
    page: Page,
    timeoutMs: number,
): Promise<OAuthOutcome> => {
    const emailVerificationStep = page.locator(ACTIVE_STEPPER_ITEM_SELECTOR, {
        hasText: EMAIL_VERIFICATION_STEP_KEY,
    });
    await emailVerificationStep.waitFor({ state: 'attached', timeout: timeoutMs });

    return 'email-verification-required';
};

/**
 * Waits for Metricool to complete OAuth and redirect back to WordPress.
 *
 * Races the WordPress callback redirect against Metricool's email verification
 * step so the test fails immediately with an actionable message instead of
 * waiting for a generic navigation timeout.
 *
 * @param page Playwright page instance currently on Metricool's login flow.
 * @param targetPath Expected WordPress pathname after the OAuth callback (for example `/wp-admin/admin.php`).
 * @param timeoutMs Maximum time to wait for the OAuth redirect in milliseconds.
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
