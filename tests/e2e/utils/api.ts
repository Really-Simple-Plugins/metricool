import type { Page, Response } from '@playwright/test';

const DEFAULT_API_TIMEOUT_MS = 30_000;

/**
 * Waits for a POST request whose URL includes the given endpoint path.
 * Start awaiting the returned promise after triggering the UI action that sends the request.
 *
 * @param page Playwright page instance.
 * @param endpoint Substring of the API endpoint URL to match.
 * @param timeoutMs Maximum time to wait for the response in milliseconds.
 * @returns Matching Playwright HTTP response.
 */
export const waitForPostRequest = (
    page: Page,
    endpoint: string,
    timeoutMs: number = DEFAULT_API_TIMEOUT_MS,
): Promise<Response> => {
    return page.waitForResponse(
        (response) => response.request().method() === 'POST' && response.url().includes(endpoint),
        { timeout: timeoutMs },
    );
};
