import { expect, test } from './fixtures';
import { APP_ROOT_SELECTOR, EDITOR } from '../support/constants';
import { LOGIN_PAGE, METRICOOL_PAGE } from '../support/routes';
import { runWpCli } from '../support/wp';

const ADMIN_BAR_SELECTOR = '#wpadminbar';
const ERROR_PAGE_SELECTOR = '#error-page';
const HTTP_FORBIDDEN = 403;
const HTTP_NOT_FOUND = 404;
const LOGIN_SUBMIT_SELECTOR = '#wp-submit';
const PASSWORD_INPUT_SELECTOR = '#user_pass';
const USERNAME_INPUT_SELECTOR = '#user_login';

/**
 * Creates the WordPress editor account if it does not exist on the test site.
 */
const ensureEditorUser = (): void => {
    const existingUsers = runWpCli(['user', 'list', '--field=user_login']).trim().split(/\r?\n/);
    if (existingUsers.includes(EDITOR.username)) {
        return;
    }

    runWpCli([
        'user',
        'create',
        EDITOR.username,
        EDITOR.email,
        `--role=${EDITOR.role}`,
        `--user_pass=${EDITOR.password}`,
    ]);
};

test.use({ role: 'guest' });

test.beforeAll(() => {
    ensureEditorUser();
});

/**
 * Proves that a WordPress user without the `metricool_manage` capability gets
 * a WordPress error page and does not load the Metricool app. WordPress 7.2
 * and later return HTTP 404 because the menu page is not registered for that
 * user. Older WordPress versions return HTTP 403.
 */
test('an editor cannot open the Metricool page', async ({ page }) => {
    const expectedStatusCodes = [HTTP_FORBIDDEN, HTTP_NOT_FOUND];
    const expectedAppRootCount = 0;

    await page.goto(LOGIN_PAGE);
    await page.locator(USERNAME_INPUT_SELECTOR).fill(EDITOR.username);
    await page.locator(PASSWORD_INPUT_SELECTOR).fill(EDITOR.password);
    await page.locator(LOGIN_SUBMIT_SELECTOR).click();
    await expect(page.locator(ADMIN_BAR_SELECTOR)).toBeVisible();

    const response = await page.goto(METRICOOL_PAGE);

    expect(expectedStatusCodes).toContain(response?.status());
    await expect(page.locator(ERROR_PAGE_SELECTOR)).toBeVisible();
    await expect(page.locator(APP_ROOT_SELECTOR)).toHaveCount(expectedAppRootCount);
});
