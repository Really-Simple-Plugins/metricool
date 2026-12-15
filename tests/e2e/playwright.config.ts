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
            testIgnore: 'oauth/**',
            dependencies: ['site setup'],
        },
        // OAuth specs share one connected WordPress site: connect first, run connected specs, log out last.
        // A retry cannot restart from a fresh site, so retries are off and traces are disabled to avoid storing secrets.
        {
            name: 'oauth connect',
            testMatch: 'oauth/connect.spec.ts',
            retries: 0,
            use: {
                trace: 'off',
            },
            dependencies: ['site setup'],
        },
        {
            name: 'oauth',
            testDir: './specs/oauth',
            testIgnore: ['connect.spec.ts', 'logout.spec.ts'],
            retries: 0,
            use: {
                trace: 'off',
            },
            dependencies: ['oauth connect'],
        },
        {
            name: 'oauth logout',
            testMatch: 'oauth/logout.spec.ts',
            retries: 0,
            use: {
                trace: 'off',
            },
            dependencies: ['oauth'],
        },
    ],
});
