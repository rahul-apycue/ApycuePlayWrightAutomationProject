import { test, expect } from '../shared/fixtures';
import { BlogPage } from '../../../pages/HotelPages/Blog/BlogPage';
import { step } from '../../shared/step-logger';

test.describe('Hotel Blog Page', () => {

    test.describe('Navigation Tests', () => {

        // ========== TC_NO_0709 =====================
        // TC_NO_0709 = Verify the dashboard Website menu navigates to Blog
        // Priority   = Medium
        // =========================================
        test('TC_NO_0709: Verify the dashboard Website menu navigates to Blog', async ({ page, dashboardPage }) => {
            const blog = new BlogPage(page);

            await step('Expand the Website sidebar group and click Blog', async () => {
                await dashboardPage.openBlog();
            });
            await step('Verify the Blog page loads on the Posts tab by default', async () => {
                await expect(page).toHaveURL(/\/website\/blog/);
                await blog.waitForLoaded();
                await expect(blog.getPostFilterButton('All')).toBeVisible();
            });
        });

        // ========== TC_NO_0710 =====================
        // TC_NO_0710 = Verify direct URL access to /website/blog loads the page for an
        // authenticated user
        // Priority   = Medium
        // =========================================
        test('TC_NO_0710: Verify direct URL access to /website/blog loads the page for an authenticated user', async ({ page, blogPage }) => {
            await expect(page).toHaveURL(/\/website\/blog/);
            await expect(blogPage.getPageHeading()).toBeVisible();
        });
    });

});
