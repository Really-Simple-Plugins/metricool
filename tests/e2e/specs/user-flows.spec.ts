import type { Locator, Page, Response } from '@playwright/test';
import { expect, test } from './fixtures';
import { ONBOARDING_FORM_SELECTOR, ONBOARDING_SUBMIT_SELECTOR, SAMPLE_POST_ID, SAMPLE_POST_TITLE } from '../support/constants';
import { METRICOOL_PAGE, POSTS_PAGE } from '../support/routes';
import { runWpCli } from '../support/wp';

const ACCOUNT_SETTINGS_PAGE = `${METRICOOL_PAGE}#/settings/account`;
const ACCOUNT_SETTINGS_SAVE_BUTTON_SELECTOR = '#account-settings-form-state button[type="submit"]';
const ALTERNATIVE_EMAIL_FIELD_SELECTOR = '#send-to-alternative-email-field';
const API_TIMEOUT_MS = 30_000;
const BRAND_FIELD_SELECTOR = '#brand-field';
const CONNECT_BRAND_STEP_SELECTOR = '#connect-brand-step';
const CONNECT_BRAND_SUBMIT_SELECTOR = `${CONNECT_BRAND_STEP_SELECTOR} button[type="submit"]`;
const CONNECTED_ACCOUNTS_SELECTOR = '#connected-accounts';
const CREATE_POST_URL = 'https://app.metricool.com/planner/post';
const EMAIL = process.env.METRICOOL_E2E_EMAIL ?? '';
const EMAIL_CODE_TIMEOUT_MS = 600_000;
const FINISH_ONBOARDING_ROUTE = 'onboarding/finish_onboarding';
const HTTP_FOUND = 302;
const IS_CI = process.env.CI === 'true';
const METRICOOL_ACCESS_ACCOUNT_TEXT = 'Access your account';
const METRICOOL_APP_URL = /^https:\/\/app\.metricool\.com\//;
const METRICOOL_EMAIL_LABEL = 'E-mail';
const METRICOOL_LOGIN_SUBMIT_LABEL = 'Submit login form';
const METRICOOL_PASSWORD_LABEL = 'Password';
const OAUTH_ERROR_PARAMETER = 'oauth_error';
const OAUTH_TIMEOUT_MS = 660_000;
const PASSWORD = process.env.METRICOOL_E2E_PASSWORD ?? '';
const POST_CONTENT_QUERY_PARAM = 'post.content';
const SIGN_IN_LINK_LABEL = 'Sign in here';
const SIGN_IN_METRICOOL_LABEL = 'Sign in on Metricool';
const SIGN_IN_STEP_SELECTOR = '#sign-in-step';
const SIGN_OUT_SELECTOR = '#sign-out';
const USER_SETTINGS_ROUTE = 'user_settings';
const WEBSITE_ANALYTICS_SELECTOR = '#website-analytics';

/**
 * The test account has no social networks, and its language can be Dutch.
 */
const CONTINUE_WITHOUT_NETWORK = /Continue without connecting|Doorgaan zonder koppelen/;

const GRANT_ACCESS = /Grant access|Toegang verlenen/;

const ACCOUNT_OPTIONS = ['metricool_user_id', 'metricool_auth_token', 'metricool_refresh_token'];

/**
 * Prints for each account option that the OAuth flow stores if it has a value.
 */
const STORED_ACCOUNT_OPTIONS_PHP = `
$stored = [];
foreach (${JSON.stringify(ACCOUNT_OPTIONS)} as $option) {
    $stored[$option] = !empty(get_option($option));
}
echo wp_json_encode($stored);
`;

const EXPECTED_STORED_OPTIONS = Object.fromEntries(ACCOUNT_OPTIONS.map((option) => [option, true]));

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
    const continueButton = page.getByRole('button', { name: CONTINUE_WITHOUT_NETWORK }).first();
    const grantButton = page.getByRole('button', { name: GRANT_ACCESS }).first();
    const waitForReturn = () =>
        page.waitForURL((url) => url.pathname === metricoolPagePath, { timeout: EMAIL_CODE_TIMEOUT_MS }).then(() => 'returned' as const);

    const firstOutcome = await Promise.race([
        waitForReturn(),
        continueButton.waitFor({ state: 'visible', timeout: EMAIL_CODE_TIMEOUT_MS }).then(() => 'continue' as const),
        grantButton.waitFor({ state: 'visible', timeout: EMAIL_CODE_TIMEOUT_MS }).then(() => 'grant' as const),
    ]);

    if (firstOutcome === 'returned') {
        return;
    }

    if (firstOutcome === 'continue') {
        await continueButton.click();
        await page.getByRole('dialog').getByRole('button', { name: CONTINUE_WITHOUT_NETWORK }).click();

        const nextOutcome = await Promise.race([
            waitForReturn(),
            grantButton.waitFor({ state: 'visible', timeout: EMAIL_CODE_TIMEOUT_MS }).then(() => 'grant' as const),
        ]);

        if (nextOutcome === 'returned') {
            return;
        }
    }

    await grantButton.click();
    await page.waitForURL((url) => url.pathname === metricoolPagePath);
};

/**
 * Checks whether a response finishes onboarding after brand selection.
 *
 * @param response Playwright HTTP response.
 * @returns `true` when the response is a POST to the finish-onboarding route.
 */
const isFinishOnboardingResponse = (response: Response): boolean =>
    response.request().method() === 'POST' && response.url().includes(FINISH_ONBOARDING_ROUTE);

/**
 * Checks whether a response saves Metricool account settings.
 *
 * @param response Playwright HTTP response.
 * @returns `true` when the response is a POST to the user-settings route.
 */
const isUserSettingsSaveResponse = (response: Response): boolean =>
    response.request().method() === 'POST' && response.url().includes(USER_SETTINGS_ROUTE);

test.skip(EMAIL === '' || PASSWORD === '', 'METRICOOL_E2E_EMAIL and METRICOOL_E2E_PASSWORD are not set.');
test.skip(IS_CI, 'Metricool asks for an email code on a new browser, and CI cannot read it.');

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
    test.setTimeout(OAUTH_TIMEOUT_MS);
    const metricoolPagePath = new URL(METRICOOL_PAGE, baseURL).pathname;

    await page.goto(METRICOOL_PAGE);
    await page.locator(ONBOARDING_FORM_SELECTOR).getByRole('button', { name: SIGN_IN_LINK_LABEL }).click();
    await page.locator(SIGN_IN_STEP_SELECTOR).getByRole('button', { name: SIGN_IN_METRICOOL_LABEL }).click();
    await page.waitForURL(METRICOOL_APP_URL);

    await page.getByText(METRICOOL_ACCESS_ACCOUNT_TEXT).click();
    await page.getByLabel(METRICOOL_EMAIL_LABEL).fill(EMAIL);
    await fillSecret(page.getByLabel(METRICOOL_PASSWORD_LABEL), PASSWORD);
    await page.getByRole('button', { name: METRICOOL_LOGIN_SUBMIT_LABEL }).click();

    await waitForMetricoolRedirect(page, metricoolPagePath);
    expect(new URL(page.url()).searchParams.get(OAUTH_ERROR_PARAMETER)).toBeNull();

    const storedOptions = JSON.parse(runWpCli(['eval', STORED_ACCOUNT_OPTIONS_PHP]));
    expect(storedOptions).toEqual(EXPECTED_STORED_OPTIONS);

    await expect(page.locator(CONNECT_BRAND_STEP_SELECTOR)).toBeVisible({ timeout: API_TIMEOUT_MS });
    await page.locator(BRAND_FIELD_SELECTOR).getByRole('combobox').click();
    await page.getByRole('option').first().click();

    const finishResponsePromise = page.waitForResponse(isFinishOnboardingResponse, { timeout: API_TIMEOUT_MS });
    await page.locator(CONNECT_BRAND_SUBMIT_SELECTOR).click();
    expect((await finishResponsePromise).ok()).toBe(true);

    await expect(page.locator(WEBSITE_ANALYTICS_SELECTOR)).toBeVisible({ timeout: API_TIMEOUT_MS });
    await expect(page.locator(CONNECTED_ACCOUNTS_SELECTOR)).toBeVisible({ timeout: API_TIMEOUT_MS });
});

/**
 * Proves that changing an account setting enables the save button, sends a
 * successful settings save request, and keeps the updated value after a reload.
 */
test('an administrator saves the account settings', async ({ page }) => {
    await page.goto(ACCOUNT_SETTINGS_PAGE);

    await page.locator(ALTERNATIVE_EMAIL_FIELD_SELECTOR).getByRole('switch').click();
    const saveButton = page.locator(ACCOUNT_SETTINGS_SAVE_BUTTON_SELECTOR);
    await expect(saveButton).toBeEnabled();

    const saveResponsePromise = page.waitForResponse(isUserSettingsSaveResponse);
    await saveButton.click();
    const saveResponse = await saveResponsePromise;
    expect(saveResponse.ok()).toBe(true);

    await page.reload();
    await expect(page.locator(ALTERNATIVE_EMAIL_FIELD_SELECTOR).getByRole('switch')).toBeChecked();
});

/**
 * Proves that the Metricool share action on a published post redirects with
 * HTTP 302 to the Metricool post planner and includes the post title and link.
 */
test('an administrator shares a published post on Metricool', async ({ page, baseURL }) => {
    const shareLinkSelector = `#post-${SAMPLE_POST_ID} .row-actions .metricool_share a`;
    const expectedTitle = SAMPLE_POST_TITLE;
    const expectedSiteUrlPattern = new RegExp(`^${escapeRegExp(baseURL as string)}`);

    await page.goto(POSTS_PAGE);
    const shareHref = await page.locator(shareLinkSelector).getAttribute('href');
    expect(shareHref).toBeTruthy();

    const response = await page.request.get(shareHref as string, { maxRedirects: 0 });
    expect(response.status()).toBe(HTTP_FOUND);

    const location = new URL(response.headers().location);
    expect(`${location.origin}${location.pathname}`).toBe(CREATE_POST_URL);
    expect(location.searchParams.get(POST_CONTENT_QUERY_PARAM)).toContain(expectedTitle);
    expect(location.searchParams.get(POST_CONTENT_QUERY_PARAM)).toMatch(expectedSiteUrlPattern);
});

/**
 * Proves that signing out from Metricool in account settings disconnects the
 * account and returns the administrator to the onboarding form.
 */
test('an administrator logs out of Metricool', async ({ page }) => {
    await page.goto(ACCOUNT_SETTINGS_PAGE);
    await page.locator(SIGN_OUT_SELECTOR).getByRole('button').click();

    await expect(page.locator(ONBOARDING_SUBMIT_SELECTOR)).toBeVisible();
});
