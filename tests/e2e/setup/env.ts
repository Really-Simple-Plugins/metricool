import { fileURLToPath } from 'node:url';

const SITE_ENV_FILE = fileURLToPath(new URL('./site.env', import.meta.url));

/**
 * Loads the plugin values and then the site defaults into process.env. A
 * variable that is already set keeps its value, so environment variables
 * override the plugin values, and the plugin values override the defaults.
 */
export const loadSiteEnv = (pluginEnvFile: string): void => {
    process.loadEnvFile(pluginEnvFile);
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
