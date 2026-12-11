import { ADMIN_STORAGE_STATE, loadSiteEnv, siteEnv } from './setup/playwright/env';
import { defineConfig, devices } from '@playwright/test';

loadSiteEnv('metricool');

const TEST_TIMEOUT_MS = 60_000;
const CI_RETRIES = 1;
const IS_CI = process.env.CI === 'true';

export default defineConfig({
    testDir: './tests',
    outputDir: './test-results',
    fullyParallel: false,
    workers: 1,
    forbidOnly: IS_CI,
    retries: IS_CI ? CI_RETRIES : 0,
    timeout: TEST_TIMEOUT_MS,
    globalSetup: './setup/playwright/global-setup.ts',
    reporter: [['list'], ['html', { open: 'never', outputFolder: './playwright-report' }]],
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
            name: 'admin-login',
            testDir: './setup/playwright',
            testMatch: /admin-login\.setup\.ts/,
        },
        {
            name: 'chromium',
            use: { storageState: ADMIN_STORAGE_STATE },
            dependencies: ['admin-login'],
        },
    ],
});
