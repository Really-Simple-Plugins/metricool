import { execFileSync } from 'node:child_process';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { FullConfig } from '@playwright/test';

const SITE_SCRIPT = fileURLToPath(new URL('../../server/site.sh', import.meta.url));

type SiteAction = 'start' | 'stop';

const runSiteAction = (action: SiteAction, workingDirectory: string): void => {
    execFileSync(
        SITE_SCRIPT,
        [action],
        {
            cwd: workingDirectory,
            stdio: 'inherit',
        },
    );
};

/**
 * Starts a new site with the plugin active before the tests, and returns the
 * teardown that removes the site after the tests. site.sh runs in the folder
 * of the Playwright config, so PLUGIN_DIR is relative to it.
 */
export default function globalSetup(config: FullConfig): () => void {
    const configDirectory = dirname(config.configFile ?? '');
    runSiteAction('start', configDirectory);
    return () => runSiteAction('stop', configDirectory);
}
