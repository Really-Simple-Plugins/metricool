import {
    existsSync as fileExists,
    readFileSync as readFile,
    truncateSync as truncateFile,
} from 'node:fs';
import { join as joinPath } from 'node:path';
import { getEnv } from './env';

/**
 * Returns the path of `wp-content/debug.log` on the E2E site.
 */
const getDebugLogPath = (): string => {
    return joinPath(getEnv('DOCUMENT_ROOT'), 'wp-content', 'debug.log');
};

/**
 * Reads the PHP debug log of the E2E site.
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
 * Empties the PHP debug log, so the next test starts with a clean log.
 */
export const clearDebugLog = (): void => {
    const debugLogPath = getDebugLogPath();
    if (!fileExists(debugLogPath)) {
        return;
    }

    truncateFile(debugLogPath, 0);
};
