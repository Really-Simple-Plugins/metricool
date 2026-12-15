import { testAsGuest as setup } from './fixtures';
import { getEnv } from '../utils/env';
import { wp } from '../utils/wp';

/**
 * Configures the shared E2E WordPress baseline before test projects run.
 * Add idempotent site-level setup steps here (permalinks, plugin activation,
 * test users, baseline options) so individual specs stay focused and isolated.
 */
setup('configure E2E site', async () => {
    await setup.step('enable pretty permalinks', () => {
        wp('rewrite', 'structure', '/%postname%/', '--hard');
    });

    await setup.step('activate plugin', () => {
        wp('plugin', 'activate', getEnv('PLUGIN_SLUG'));
    });

    await setup.step('ensure editor user exists', () => {
        const editorUser = getEnv('EDITOR_USER');
        const existingUsers = wp('user', 'list', '--field=user_login').split(/\r?\n/);

        if (existingUsers.includes(editorUser)) {
            return;
        }

        wp(
            'user',
            'create',
            editorUser,
            `${editorUser}@${getEnv('SITE_HOSTNAME')}`,
            '--role=editor',
            `--user_pass=${getEnv('EDITOR_PASSWORD')}`,
        );
    });
});
