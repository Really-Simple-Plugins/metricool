import { loadSiteEnv, siteEnv } from './tests/setup/env';
import { defineConfig, devices } from '@playwright/test';

loadSiteEnv('metricool');

const TEST_TIMEOUT_MS = 60_000;
const CI_RETRIES = 1;
const IS_CI = process.env.CI === 'true';

export default defineConfig({
    testDir: './tests',
    outputDir: './artifacts/results',
    fullyParallel: false,
    workers: 1,
    forbidOnly: IS_CI,
    retries: IS_CI ? CI_RETRIES : 0,
    timeout: TEST_TIMEOUT_MS,
    globalSetup: './tests/setup/global-setup.ts',
    reporter: [['list'], ['html', { open: 'never', outputFolder: './artifacts/report' }]],
    use: {
        ...devices['Desktop Chrome'],
        baseURL: `https://${siteEnv('SITE_HOSTNAME')}:${siteEnv('SITE_PORT')}`,
        // The site uses a self-signed certificate.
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
