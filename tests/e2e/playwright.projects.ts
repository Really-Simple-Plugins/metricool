import type { Project } from '@playwright/test';

/**
 * Groups of tests with their own settings and run order. Playwright calls a
 * group a project. A group starts only when the groups in its `dependencies`
 * have passed.
 *
 * The connected specs share one Metricool connection: "sign in" makes it,
 * "connected" uses it, and "logout" ends it, so logout runs last. A retry
 * cannot restart from a fresh site, so retries are off for these groups.
 * Traces are off on sign in, so they do not store the login.
 */
export const testGroups: Project[] = [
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
];
