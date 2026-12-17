import { expect, testAsGuest as setup } from './fixtures';
import { saveAuthenticatedSession, signInToWordPress } from '../utils/auth';
import { getEnv } from '../utils/env';
import { wp } from '../utils/wp-cli';

/**
 * Configures the shared E2E WordPress baseline before test projects run.
 * Add site-level setup steps here (settings, plugin activation, seed content)
 * so individual specs stay focused and isolated.
 */
setup('configure E2E site', async ({ request }) => {
    await setup.step('configure site settings and permalinks', () => {
        wp('option', 'update', 'timezone_string', 'Europe/Amsterdam');
        wp('option', 'update', 'date_format', 'Y-m-d');
        wp('rewrite', 'structure', '/%postname%/', '--hard');
    });

    await setup.step('activate plugin', () => {
        const pluginSlug = getEnv('PLUGIN_SLUG');
        wp('plugin', 'activate', pluginSlug);
        wp('plugin', 'is-active', pluginSlug);
    });

    await setup.step('verify plugin REST namespace', async () => {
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

/**
 * Signs in as the administrator once and saves the session for the `test`
 * fixture.
 */
setup('save authenticated admin session', async ({ page }) => {
    const session = await signInToWordPress(page, 'admin');
    saveAuthenticatedSession(session, 'admin');
});

/**
 * Signs in as the editor once and saves the session for the `testAsEditor`
 * fixture.
 */
setup('save authenticated editor session', async ({ page }) => {
    const session = await signInToWordPress(page, 'editor');
    saveAuthenticatedSession(session, 'editor');
});
