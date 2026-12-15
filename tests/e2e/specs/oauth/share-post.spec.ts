import { expect, test } from '../../fixtures/fixtures';
import { skipWithoutOAuth } from '../../utils/oauth';

/**
 * Escapes regular-expression metacharacters in a literal text fragment.
 *
 * @param value Raw text fragment.
 * @returns Escaped regular-expression pattern.
 */
const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

skipWithoutOAuth();

/**
 * Proves that the Metricool share action on a published post redirects with
 * HTTP 302 to the Metricool post planner and includes the post title and link.
 */
test('an administrator shares a published post on Metricool', async ({ page, baseURL }) => {
    await page.goto('/wp-admin/edit.php');
    const shareHref = await page.locator('#post-1 .row-actions .metricool_share a').getAttribute('href');
    expect(shareHref).toBeTruthy();

    const response = await page.request.get(shareHref as string, { maxRedirects: 0 });
    expect(response.status()).toBe(302);

    const location = new URL(response.headers().location);
    const postContent = location.searchParams.get('post.content');
    expect(`${location.origin}${location.pathname}`).toBe('https://app.metricool.com/planner/post');
    expect(postContent).toContain('Hello world!');
    expect(postContent).toMatch(new RegExp(`^${escapeRegExp(baseURL as string)}`));
});
