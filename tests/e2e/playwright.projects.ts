import type { Project } from '@playwright/test';

/**
 * A group of tests with its own settings. Playwright calls a group a project.
 * The name is required, so other groups can refer to it in `dependencies`.
 *
 * @see https://playwright.dev/docs/test-projects
 */
type TestGroup = Project & { name: string };

/**
 * Configures the shared WordPress site and saves the signed-in sessions.
 */
const siteSetup: TestGroup = {
    name: 'site setup',
    testDir: './fixtures',
    testMatch: 'site.setup.ts',
};

/**
 * The specs that do not need a Metricool connection.
 */
const notConnected: TestGroup = {
    name: 'not connected',
    testIgnore: 'connected/**',
    dependencies: [siteSetup.name],
};

/**
 * Makes the Metricool connection that the connected specs share. A retry
 * cannot restart from a fresh site, so retries are off. Traces are off, so they
 * do not store the login.
 */
const signIn: TestGroup = {
    name: 'sign in',
    testMatch: 'connected/sign-in.spec.ts',
    retries: 0,
    use: {
        trace: 'off',
    },
    dependencies: [siteSetup.name],
};

/**
 * The specs that use the Metricool connection. A retry cannot restart from a
 * fresh connection, so retries are off.
 */
const connected: TestGroup = {
    name: 'connected',
    testDir: './specs/connected',
    testIgnore: ['sign-in.spec.ts', 'logout.spec.ts'],
    retries: 0,
    dependencies: [signIn.name],
};

/**
 * Ends the Metricool connection, so it runs after all connected specs. A retry
 * cannot sign out again, so retries are off.
 */
const logout: TestGroup = {
    name: 'logout',
    testMatch: 'connected/logout.spec.ts',
    retries: 0,
    dependencies: [connected.name],
};

/**
 * All test groups. A group starts only when the groups in its `dependencies`
 * have passed, so the order of this list does not set the run order.
 */
export const testGroups: TestGroup[] = [
    siteSetup,
    notConnected,
    signIn,
    connected,
    logout,
];
