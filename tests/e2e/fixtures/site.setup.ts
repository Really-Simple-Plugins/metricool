import { expect, testAsGuest as setup } from './fixtures';
import { getEnv } from '../utils/env';
import { getSessionFilePath, signInToWordPress, wp } from '../utils/wp';

/**
 * Configures the shared E2E WordPress baseline before test projects run.
 * Add site-level setup steps here (settings, plugin activation, seed content)
 * so individual specs stay focused and isolated.
 */
setup('configure E2E site', async ({ request }) => {
    await setup.step('configure site settings and permalinks', () => {
        wp('option', 'update', 'blogname', 'Metricool E2E');
        wp('option', 'update', 'timezone_string', 'Europe/Amsterdam');
        wp('option', 'update', 'date_format', 'Y-m-d');
        wp('rewrite', 'structure', '/%postname%/', '--hard');
    });

    await setup.step('activate plugin and verify REST namespace', async () => {
        const pluginSlug = getEnv('PLUGIN_SLUG');
        wp('plugin', 'activate', pluginSlug);
        wp('plugin', 'is-active', pluginSlug);

        const restIndex = await request.get('/wp-json/metricool/v1');
        expect(restIndex.ok()).toBe(true);
    });

    await setup.step('seed published test post', () => {
        wp(
            'post',
            'create',
            '--post_type=post',
            '--post_status=publish',
            '--post_title=E2E Test Post',
            '--post_name=e2e-test-post',
        );
    });
});

setup('authenticate as admin', async ({ page }) => {
    await signInToWordPress(page, 'admin');
    await page.context().storageState({ path: getSessionFilePath('admin') });
});

setup('authenticate as editor', async ({ page }) => {
    await signInToWordPress(page, 'editor');
    await page.context().storageState({ path: getSessionFilePath('editor') });
});
