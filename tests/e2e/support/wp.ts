import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { getEnv } from './env';

const WP_CLI_PATH = '/usr/local/bin/wp';
const WP_CLI_CACHE_DIR = '/tmp/wp-cli-cache';
const WP_CLI_CONFIG_PATH = fileURLToPath(new URL('../wp-cli.yml', import.meta.url));
const WP_CLI_MEMORY_LIMIT = '512M';

/**
 * Runs a WP-CLI command against the E2E WordPress site as `www-data`.
 *
 * @param args WP-CLI command arguments.
 * @returns Standard output from WP-CLI.
 */
export const runWpCli = (args: string[]): string =>
    execFileSync(
        'runuser',
        [
            '-u',
            'www-data',
            '--',
            'env',
            `WP_CLI_CACHE_DIR=${WP_CLI_CACHE_DIR}`,
            `WP_CLI_CONFIG_PATH=${WP_CLI_CONFIG_PATH}`,
            `php${getEnv('PHP_VERSION')}`,
            '-d',
            `memory_limit=${WP_CLI_MEMORY_LIMIT}`,
            WP_CLI_PATH,
            `--path=${getEnv('DOCUMENT_ROOT')}`,
            ...args,
        ],
        { encoding: 'utf8' },
    );
