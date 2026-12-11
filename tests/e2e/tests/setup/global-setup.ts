import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SITE_SCRIPT = fileURLToPath(new URL('../../server/site.sh', import.meta.url));

type SiteAction = 'start' | 'stop';

const runSiteAction = (action: SiteAction): void => {
    execFileSync(
        SITE_SCRIPT,
        [action],
        { stdio: 'inherit' },
    );
};

export default function globalSetup(): () => void {
    runSiteAction('start');
    return () => runSiteAction('stop');
}
