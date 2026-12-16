import { expect, test } from '../../fixtures/fixtures';

/**
 * Proves that the Metricool share action on a published post redirects with
 * HTTP 302 to the Metricool post planner and includes the post title and link.
 */
test('an administrator shares a published post on Metricool', async ({ page, baseURL }) => {
    let shareHref = '';

    await test.step('find the share link on the published post', async () => {
        await page.goto('/wp-admin/edit.php');
        const postRow = page.getByRole('row', { name: /E2E Test Post/ });
        const href = await postRow.getByRole('link', { name: 'Share' }).getAttribute('href');
        expect(href).toBeTruthy();
        shareHref = href as string;
    });

    await test.step('verify the share link redirects to the Metricool post planner', async () => {
        const response = await page.request.get(shareHref, { maxRedirects: 0 });
        expect(response.status()).toBe(302);

        const location = new URL(response.headers().location);
        const postContent = location.searchParams.get('post.content');
        expect(`${location.origin}${location.pathname}`).toBe('https://app.metricool.com/planner/post');
        expect(postContent).toContain('E2E Test Post');
        expect(postContent).toContain(`${baseURL}/e2e-test-post/`);
    });
});
