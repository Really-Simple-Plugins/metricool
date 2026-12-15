import type { Page } from '@playwright/test';

const DEFAULT_OAUTH_TIMEOUT_MS = 30_000;

const waitForWordPressReturn = async (page: Page, targetPath: string, timeoutMs: number): Promise<void> => {
    await page.waitForURL((url) => url.pathname === targetPath, { timeout: timeoutMs });
};

const waitForEmailVerificationStep = async (page: Page, timeoutMs: number): Promise<void> => {
    // Metricool's Vuetify stepper uses non-localized internal step keys and can hide the header with CSS.
    const emailVerificationStep = page.locator('.v-stepper-item--selected', { hasText: 'emailVerification' });
    await emailVerificationStep.waitFor({ state: 'attached', timeout: timeoutMs });
};

/**
 * Waits for Metricool to finish OAuth and redirect back to WordPress.
 * Fails immediately with a clear error if Metricool requests an email verification code.
 *
 * @param page Playwright page instance.
 * @param targetUrl Expected WordPress path or relative URL after the OAuth callback.
 * @param timeoutMs Maximum time to wait for the redirect in milliseconds.
 */
export const waitForMetricoolOAuthReturn = async (
    page: Page,
    targetUrl: string,
    timeoutMs: number = DEFAULT_OAUTH_TIMEOUT_MS,
): Promise<void> => {
    const targetPath = new URL(targetUrl, 'https://localhost').pathname;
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
