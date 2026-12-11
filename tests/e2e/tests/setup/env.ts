import { fileURLToPath } from 'node:url';

const ENV_FILE = fileURLToPath(new URL('../../server/.env', import.meta.url));

/**
 * Loads defaults from server/.env. Existing environment variables keep their values.
 */
export const loadEnv = (pluginSlug: string): void => {
    process.env.PLUGIN_SLUG ??= pluginSlug;
    process.loadEnvFile(ENV_FILE);
};

/**
 * Returns the value of an E2E variable. Throws an error when the variable is not set.
 */
export const getEnv = (name: string): string => {
    const value = process.env[name];
    if (value === undefined) {
        throw new Error(`The E2E variable ${name} is not set.`);
    }
    return value;
};
