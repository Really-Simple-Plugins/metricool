import { test } from '../fixtures/fixtures';

/**
 * Skips the current OAuth spec file when Metricool credentials are unset or running in CI.
 */
export const skipWithoutOAuth = (): void => {
    const hasCredentials = Boolean(process.env.METRICOOL_E2E_EMAIL && process.env.METRICOOL_E2E_PASSWORD);
    test.skip(!hasCredentials, 'METRICOOL_E2E_EMAIL and METRICOOL_E2E_PASSWORD are not set.');
    test.skip(process.env.CI === 'true', 'Metricool asks for an email code on a new browser, and CI cannot read it.');
};
