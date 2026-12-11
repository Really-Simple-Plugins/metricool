import { fileURLToPath } from 'node:url';

const SITE_ENV_FILE = fileURLToPath(new URL('../../server/site.env', import.meta.url));

// Existing environment variables take precedence over defaults in site.env.
export const loadSiteEnv = (pluginSlug: string): void => {
    process.env.PLUGIN_SLUG ??= pluginSlug;
    process.loadEnvFile(SITE_ENV_FILE);
};

export const getSiteEnv = (name: string): string => {
    const value = process.env[name];
    if (value === undefined) {
        throw new Error(`The E2E variable ${name} is not set.`);
    }
    return value;
};
