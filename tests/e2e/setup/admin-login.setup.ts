import { ADMIN_STORAGE_STATE, logInAsAdmin } from './admin';
import { test as setup } from './fixtures';

/**
 * The administrator can log in with the WordPress login form. The setup saves
 * the session in ADMIN_STORAGE_STATE for the projects that use it.
 */
setup('log in as the administrator', async ({ page }) => {
    await logInAsAdmin(page);
    await page.context().storageState({ path: ADMIN_STORAGE_STATE });
});
