import { expect, test } from './fixtures';
import { APP_ROOT_SELECTOR } from '../support/constants';
import { METRICOOL_PAGE } from '../support/routes';

const ERROR_PAGE_SELECTOR = '#error-page';
const HTTP_FORBIDDEN = 403;
const HTTP_NOT_FOUND = 404;

test.use({ role: 'editor' });

/**
 * Proves that a WordPress user without the `metricool_manage` capability gets
 * a WordPress error page and does not load the Metricool app. WordPress 7.2
 * and later return HTTP 404 because the menu page is not registered for that
 * user. Older WordPress versions return HTTP 403.
 */
test('an editor cannot open the Metricool page', async ({ page }) => {
    const expectedStatusCodes = [HTTP_FORBIDDEN, HTTP_NOT_FOUND];
    const expectedAppRootCount = 0;

    const response = await page.goto(METRICOOL_PAGE);

    expect(expectedStatusCodes).toContain(response?.status());
    await expect(page.locator(ERROR_PAGE_SELECTOR)).toBeVisible();
    await expect(page.locator(APP_ROOT_SELECTOR)).toHaveCount(expectedAppRootCount);
});
