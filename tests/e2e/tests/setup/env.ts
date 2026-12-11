import { fileURLToPath } from 'node:url';

const SITE_ENV_FILE = fileURLToPath(new URL('../../server/site.env', import.meta.url));

/**
 * Loads defaults from site.env. Existing environment variables keep their values.
 */
export const loadSiteEnv = (pluginSlug: string): void => {
    process.env.PLUGIN_SLUG ??= pluginSlug;
    process.loadEnvFile(SITE_ENV_FILE);
};

/**
 * Returns the value of an E2E variable. Throws an error when the variable is not set.
 */
export const getSiteEnv = (name: string): string => {
    const value = process.env[name];
    if (value === undefined) {
        throw new Error(`The E2E variable ${name} is not set.`);
    }
    return value;
};
