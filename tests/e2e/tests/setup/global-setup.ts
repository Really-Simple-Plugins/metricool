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
 * Runs site.sh from the Playwright config directory so PLUGIN_DIR resolves
 * relative to it.
 */
export default function globalSetup(config: FullConfig): () => void {
    const configDirectory = dirname(config.configFile ?? '');
    runSiteAction('start', configDirectory);
    return () => runSiteAction('stop', configDirectory);
}
