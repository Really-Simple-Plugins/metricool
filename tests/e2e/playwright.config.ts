import { defineConfig, devices } from '@playwright/test';
import { getEnv } from './utils/env';

const TEST_TIMEOUT_MS = 60_000;
const ACTION_TIMEOUT_MS = 15_000;
const CI_RETRIES = 1;
const IS_CI = process.env.CI === 'true';

/**
 * All tests share one WordPress database and one debug.log file, so tests run
 * sequentially in one worker. Local and CI servers use a self-signed certificate.
 */
export default defineConfig({
    testDir: './specs',
    outputDir: './artifacts/results',
    fullyParallel: false,
    workers: 1,
    forbidOnly: IS_CI,
    retries: IS_CI ? CI_RETRIES : 0,
    timeout: TEST_TIMEOUT_MS,
    reporter: [
        ['list'],
        [
            'html',
            {
                open: 'never',
                outputFolder: './artifacts/report',
            },
        ],
    ],
    use: {
        ...devices['Desktop Chrome'],
        baseURL: `https://${getEnv('SITE_HOSTNAME')}`,
        ignoreHTTPSErrors: true,
        actionTimeout: ACTION_TIMEOUT_MS,
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
        trace: 'retain-on-failure',
    },
    projects: [
        {
            name: 'site setup',
            testDir: './fixtures',
            testMatch: 'site.setup.ts',
        },
        {
            name: 'chromium',
            testIgnore: 'connected/**',
            dependencies: ['site setup'],
        },
        // The connected specs share one Metricool connection: "sign in" makes it, "connected" uses it,
        // and "logout" ends it, so logout runs last. A retry cannot restart from a fresh site, so
        // retries are off. Traces are off on sign in, so they do not store the login.
        {
            name: 'sign in',
            testMatch: 'connected/sign-in.spec.ts',
            retries: 0,
            use: {
                trace: 'off',
            },
            dependencies: ['site setup'],
        },
        {
            name: 'connected',
            testDir: './specs/connected',
            testIgnore: ['sign-in.spec.ts', 'logout.spec.ts'],
            retries: 0,
            dependencies: ['sign in'],
        },
        {
            name: 'logout',
            testMatch: 'connected/logout.spec.ts',
            retries: 0,
            dependencies: ['connected'],
        },
    ],
});
