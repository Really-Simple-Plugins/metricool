import { ADMIN_STORAGE_STATE, siteEnv } from './env';
import { test as setup } from './fixtures';

/**
 * Logs in as the WordPress administrator and saves the session in
 * ADMIN_STORAGE_STATE for the test projects that use it.
 */
setup('log in as the administrator', async ({ page }) => {
    await page.goto('/wp-login.php');
    await page.locator('#user_login').fill(siteEnv('ADMIN_USER'));
    await page.locator('#user_pass').fill(siteEnv('ADMIN_PASSWORD'));
    await page.locator('#wp-submit').click();
    await page.waitForURL(/\/wp-admin\/$/);
    await page.context().storageState({ path: ADMIN_STORAGE_STATE });
});
