import { fileURLToPath } from 'node:url';

const ENV_FILE = fileURLToPath(new URL('../../.env', import.meta.url));
let isEnvLoaded = false;

/**
 * Returns the value of an E2E variable, loading defaults from .env on the first call.
 * Existing variables from the shell or CI keep their values. Throws when the variable is not set.
 */
export const getEnv = (name: string): string => {
    if (!isEnvLoaded) {
        process.loadEnvFile(ENV_FILE);
        isEnvLoaded = true;
    }

    const value = process.env[name];
    if (value === undefined) {
        throw new Error(`The E2E variable ${name} is not set.`);
    }
    return value;
};
