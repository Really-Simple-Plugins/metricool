import { execFileSync } from 'node:child_process';
import { testAsGuest as setup } from './fixtures';
import { getEnv } from '../utils/env';

/**
 * Configures the shared E2E WordPress baseline before test projects run.
 * Add idempotent site-level setup steps here (test users, baseline options,
 * dismissed notices) so individual specs stay focused and isolated.
 */
setup('configure E2E site', async () => {
    await setup.step('ensure editor user exists', () => {
        const editorUser = getEnv('EDITOR_USER');
        const existingUsers = execFileSync('wp', ['user', 'list', '--field=user_login'], {
            encoding: 'utf8',
        })
            .trim()
            .split(/\r?\n/);

        if (existingUsers.includes(editorUser)) {
            return;
        }

        execFileSync('wp', [
            'user',
            'create',
            editorUser,
            `${editorUser}@${getEnv('SITE_HOSTNAME')}`,
            '--role=editor',
            `--user_pass=${getEnv('EDITOR_PASSWORD')}`,
        ]);
    });
});
