import { expect, test as setup } from '../setup/fixtures';

const PLUGINS_PAGE = '/wp-admin/plugins.php';
const ACTIVE_PLUGIN_ROW_SELECTOR = 'tr.active[data-plugin="metricool/metricool.php"]';

/**
 * The plugin is active, and the plugin has finished its activation. WP-CLI
 * activates the plugin, and the plugin adds the metricool_manage capability
 * on the first admin request after the activation.
 */
setup('finish the plugin activation', async ({ page }) => {
    await page.goto(PLUGINS_PAGE);
    await expect(page.locator(ACTIVE_PLUGIN_ROW_SELECTOR)).toBeVisible();
});
