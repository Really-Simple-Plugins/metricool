import { defineConfig, devices } from '@playwright/test';
import { getSiteEnv, loadSiteEnv } from './tests/setup/env';

const PLUGIN_SLUG = 'metricool';
const TEST_TIMEOUT_MS = 60_000;
const CI_RETRIES = 1;
const IS_CI = process.env.CI === 'true';

loadSiteEnv(PLUGIN_SLUG);

export default defineConfig({
    testDir: './tests',
    outputDir: './artifacts/results',
    /**
     * Tests share one WordPress database and wp-content/debug.log, so they run
     * sequentially in a single worker.
     */
    fullyParallel: false,
    workers: 1,
    forbidOnly: IS_CI,
    retries: IS_CI ? CI_RETRIES : 0,
    timeout: TEST_TIMEOUT_MS,
    globalSetup: './tests/setup/global-setup.ts',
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
        baseURL: `https://${getSiteEnv('SITE_HOSTNAME')}:${getSiteEnv('SITE_PORT')}`,
        /** The local and CI E2E servers use a self-signed certificate. */
        ignoreHTTPSErrors: true,
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
        trace: 'retain-on-failure',
    },
    projects: [
        {
            name: 'chromium',
        },
    ],
});
