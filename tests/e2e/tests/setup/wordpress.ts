import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const WORDPRESS_SCRIPT = fileURLToPath(new URL('../../server/wordpress.sh', import.meta.url));

type WordPressAction = 'start' | 'stop';

const runWordPressAction = (action: WordPressAction): void => {
    execFileSync(
        WORDPRESS_SCRIPT,
        [action],
        { stdio: 'inherit' },
    );
};

export default function startWordPress(): () => void {
    runWordPressAction('start');
    return () => runWordPressAction('stop');
}
