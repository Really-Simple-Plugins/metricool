import {
    existsSync as fileExists,
    readFileSync as readFile,
    truncateSync as truncateFile,
} from 'node:fs';
import { join as joinPath } from 'node:path';
import { getEnv } from './env';

/**
 * Returns the path of `wp-content/debug.log` on the E2E site. The E2E
 * `wp-config.php` sets `WP_DEBUG_LOG`, so WordPress writes every PHP error,
 * warning, notice and deprecation to this file instead of to the page.
 */
const getDebugLogPath = (): string => {
    return joinPath(getEnv('DOCUMENT_ROOT'), 'wp-content', 'debug.log');
};

/**
 * Reads the PHP debug log of the E2E site. A PHP notice does not break the page,
 * so the log is the only place where a test can see it.
 *
 * The `failOnDebugLog` fixture already fails a test on any log entry, so use
 * this only to check a specific entry.
 *
 * @returns The log, or an empty string when the file does not exist.
 */
export const readDebugLog = (): string => {
    const debugLogPath = getDebugLogPath();
    if (!fileExists(debugLogPath)) {
        return '';
    }

    return readFile(debugLogPath, 'utf8');
};

/**
 * Empties the PHP debug log. All tests share one WordPress site and one log, so
 * without this, an entry from one test would also fail the tests after it.
 *
 * The `failOnDebugLog` fixture calls this after each test, so specs do not need
 * it.
 */
export const clearDebugLog = (): void => {
    const debugLogPath = getDebugLogPath();
    if (!fileExists(debugLogPath)) {
        return;
    }

    truncateFile(debugLogPath, 0);
};
