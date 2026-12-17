import { expect, testAsGuest as setup } from './fixtures';
import { saveAuthenticatedSession, signInToWordPress } from '../utils/auth';
import { getEnv } from '../utils/env';
import { wp } from '../utils/wp-cli';

/**
 * Configures the shared E2E WordPress site: settings, plugin activation and
 * seed content. Add site-level setup steps here, so specs stay focused.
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
 * Signs in as the administrator and saves the session, so tests can start
 * signed in.
 */
setup('save authenticated admin session', async ({ page }) => {
    const session = await signInToWordPress(page, 'admin');
    saveAuthenticatedSession(session, 'admin');
});

/**
 * Signs in as the editor and saves the session, so tests can start signed in.
 */
setup('save authenticated editor session', async ({ page }) => {
    const session = await signInToWordPress(page, 'editor');
    saveAuthenticatedSession(session, 'editor');
});
