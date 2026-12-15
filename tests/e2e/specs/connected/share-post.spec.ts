import { expect, test } from '../../fixtures/fixtures';

/**
 * Proves that the Metricool share action on a published post redirects with
 * HTTP 302 to the Metricool post planner and includes the post title and link.
 */
test('an administrator shares a published post on Metricool', async ({ page, baseURL }) => {
    await page.goto('/wp-admin/edit.php');
    const shareHref = await page.locator('#post-1').getByRole('link', { name: 'Share' }).getAttribute('href');
    if (!shareHref) {
        throw new Error('Expected the Share link on #post-1 to have an href attribute.');
    }

    const response = await page.request.get(shareHref, { maxRedirects: 0 });
    expect(response.status()).toBe(302);

    const location = new URL(response.headers().location);
    const postContent = location.searchParams.get('post.content');
    expect(`${location.origin}${location.pathname}`).toBe('https://app.metricool.com/planner/post');
    expect(postContent).toContain('Hello world!');
    expect(postContent).toContain(`${baseURL}/hello-world/`);
});
