import { fileURLToPath } from 'node:url';
import { ADMIN_STORAGE_STATE } from './setup/admin';
import { loadSiteEnv, siteEnv } from './setup/env';
import { defineConfig, devices } from '@playwright/test';

loadSiteEnv(fileURLToPath(new URL('./plugin.env', import.meta.url)));

const SITE_HOSTNAME = siteEnv('SITE_HOSTNAME');
const TEST_TIMEOUT_MS = 60_000;
const CI_RETRIES = 1;

/**
 * Address of the Docker host when it is not this computer, for example
 * "docker" with docker-in-docker in CI. Empty: the site hostname ends with
 * .localhost, and Chromium sends it to this computer.
 */
const SITE_ADDRESS = siteEnv('SITE_ADDRESS');

const IS_CI = process.env.CI === 'true';

export default defineConfig({
    testDir: './tests',
    outputDir: './test-results',
    fullyParallel: false,
    workers: 1,
    forbidOnly: IS_CI,
    retries: IS_CI ? CI_RETRIES : 0,
    timeout: TEST_TIMEOUT_MS,
    globalSetup: './setup/global-setup.ts',
    reporter: [['list'], ['html', { open: 'never', outputFolder: './playwright-report' }]],
    use: {
        ...devices['Desktop Chrome'],
        baseURL: `https://${SITE_HOSTNAME}:${siteEnv('SITE_PORT')}`,
        // The site uses a self-signed certificate.
        ignoreHTTPSErrors: true,
        launchOptions: {
            args: SITE_ADDRESS === '' ? [] : [`--host-resolver-rules=MAP ${SITE_HOSTNAME} ${SITE_ADDRESS}`],
        },
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
        trace: 'retain-on-failure',
    },
    projects: [
        {
            name: 'admin-login',
            testDir: './setup',
            testMatch: /admin-login\.setup\.ts/,
        },
        {
            name: 'setup',
            testMatch: /.*\.setup\.ts/,
            use: { storageState: ADMIN_STORAGE_STATE },
            dependencies: ['admin-login'],
        },
        {
            name: 'chromium',
            use: { storageState: ADMIN_STORAGE_STATE },
            dependencies: ['setup'],
        },
    ],
});
