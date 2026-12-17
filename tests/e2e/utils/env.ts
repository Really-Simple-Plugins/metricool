import { fileURLToPath as urlToFilePath } from 'node:url';

let isEnvLoaded = false;

/**
 * Returns the value of an E2E variable, loading defaults from .env on the first
 * call. Existing variables from the shell or CI keep their values. Throws when
 * the variable is not set. Use this instead of `process.env` for every E2E
 * setting and credential.
 */
export const getEnv = (name: string): string => {
    if (!isEnvLoaded) {
        const envFilePath = urlToFilePath(new URL('../.env', import.meta.url));
        process.loadEnvFile(envFilePath);
        isEnvLoaded = true;
    }

    const value = process.env[name];
    if (value === undefined) {
        throw new Error(`The E2E variable ${name} is not set.`);
    }
    return value;
};
