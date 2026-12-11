import { fileURLToPath } from 'node:url';

const SITE_ENV_FILE = fileURLToPath(new URL('../../server/site.env', import.meta.url));
export const ADMIN_STORAGE_STATE = fileURLToPath(new URL('./.auth/admin.json', import.meta.url));

/**
 * Loads the site defaults into process.env and sets PLUGIN_SLUG when not
 * already set. Environment variables keep their values and override defaults.
 */
export const loadSiteEnv = (pluginSlug: string): void => {
    process.env.PLUGIN_SLUG ??= pluginSlug;
    process.loadEnvFile(SITE_ENV_FILE);
};

/**
 * Returns the value of a site variable. A variable that is not set stops the
 * tests with an error, so a wrong name does not give a wrong site URL.
 */
export const siteEnv = (name: string): string => {
    const value = process.env[name];
    if (value === undefined) {
        throw new Error(`The E2E variable ${name} is not set.`);
    }
    return value;
};
