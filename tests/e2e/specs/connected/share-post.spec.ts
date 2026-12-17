import { expect, test } from '../../fixtures/fixtures';

/**
 * Proves that the Metricool "Share" button on a published post opens the
 * Metricool post planner in a new tab, with the post title and link.
 */
test('an administrator shares a published post on Metricool', async ({ page, context, baseURL }) => {
    const plannerUrl = 'https://app.metricool.com/planner/post';

    // Metricool's planner is not under test and needs its own login. Answer the
    // request locally, so the test checks only where WordPress sends the user.
    await context.route(`${plannerUrl}**`, (route) => route.fulfill({ status: 200, body: '' }));

    await test.step('open the posts list from the admin menu', async () => {
        await page.goto('/wp-admin/');
        await page.locator('#menu-posts > a').click();
        await expect(page).toHaveURL(/\/wp-admin\/edit\.php$/);
    });

    const plannerPage = await test.step('click Share on the published post', async () => {
        const postRow = page.getByRole('row', { name: /E2E Test Post/ });
        const plannerPagePromise = page.waitForEvent('popup');
        await postRow.locator('.column-metricool a').click();

        return plannerPagePromise;
    });

    await test.step('verify the new tab opens the Metricool post planner', async () => {
        await plannerPage.waitForURL(`${plannerUrl}?**`);

        const location = new URL(plannerPage.url());
        const postContent = location.searchParams.get('post.content');
        expect(`${location.origin}${location.pathname}`).toBe(plannerUrl);
        expect(postContent).toContain('E2E Test Post');
        expect(postContent).toContain(`${baseURL}/e2e-test-post/`);
    });
});
