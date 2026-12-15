import {
    existsSync as fileExists,
    readFileSync as readFile,
    truncateSync as truncateFile,
} from 'node:fs';
import { join as joinPath } from 'node:path';
import { getEnv } from './env';

const getDebugLogPath = (): string => {
    return joinPath(getEnv('DOCUMENT_ROOT'), 'wp-content', 'debug.log');
};

/**
 * Reads `wp-content/debug.log`.
 *
 * @returns Log contents, or an empty string when the file does not exist.
 */
export const readDebugLog = (): string => {
    const debugLogPath = getDebugLogPath();
    if (!fileExists(debugLogPath)) {
        return '';
    }

    return readFile(debugLogPath, 'utf8');
};

/**
 * Truncates `wp-content/debug.log` when it exists so subsequent tests start with a clean log.
 */
export const clearDebugLog = (): void => {
    const debugLogPath = getDebugLogPath();
    if (!fileExists(debugLogPath)) {
        return;
    }

    truncateFile(debugLogPath, 0);
};
