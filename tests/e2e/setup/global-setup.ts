import { dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import type { FullConfig } from '@playwright/test';

const SITE_SCRIPT = fileURLToPath(new URL('./site.sh', import.meta.url));

/**
 * Starts a new site with the plugin active before the tests, and returns the
 * teardown that removes the site after the tests. site.sh runs in the folder
 * of the Playwright config, so the paths in plugin.env are relative to it.
 */
export default function globalSetup(config: FullConfig): () => void {
    const runSiteScript = (action: 'start' | 'stop'): void => {
        execFileSync(SITE_SCRIPT, [action], { cwd: dirname(config.configFile ?? ''), stdio: 'inherit' });
    };
    runSiteScript('start');
    return () => runSiteScript('stop');
}
