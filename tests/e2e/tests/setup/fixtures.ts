import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { expect, test as base } from '@playwright/test';

const SITE_SCRIPT = fileURLToPath(new URL('../../server/site.sh', import.meta.url));

/**
 * WordPress runs with WP_DEBUG_LOG enabled. A test fails when PHP wrote to
 * wp-content/debug.log during the test, for example a notice, warning or
 * deprecation.
 */
const failOnDebugLog = async (
    {},
    use: () => Promise<void>,
): Promise<void> => {
    await use();

    const log = execFileSync(SITE_SCRIPT, ['read-debug-log'], { encoding: 'utf8' });
    expect(log, 'PHP wrote to wp-content/debug.log').toBe('');
};

export const test = base.extend<{ failOnDebugLog: void }>({
    failOnDebugLog: [failOnDebugLog, { auto: true }],
});

export { expect };
