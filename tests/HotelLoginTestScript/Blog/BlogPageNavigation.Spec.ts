import { test, expect } from '@playwright/test';
import { HotelLoginPage } from '../../../pages/HotelPages/Login/HotelLoginPage';
import { HotelDashboardPage } from '../../../pages/HotelPages/Dashboard/HotelDashboardPage';
import { BlogPage } from '../../../pages/HotelPages/Blog/BlogPage';

const ADMIN_USERNAME = process.env.HOTEL_ADMIN_USERNAME!;
const ADMIN_PASSWORD = process.env.HOTEL_ADMIN_PASSWORD!;
const ADMIN_PROPERTY_CODE = process.env.HOTEL_ADMIN_PROPERTY_CODE!;

test.describe('Hotel Blog Page', () => {

    let loginPage: HotelLoginPage;
    let dashboardPage: HotelDashboardPage;
    let blog: BlogPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new HotelLoginPage(page);
        dashboardPage = new HotelDashboardPage(page);
        blog = new BlogPage(page);
        await test.step('Login with valid active admin credentials', async () => {
            await loginPage.goto();
            await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            await expect(page).toHaveURL(/\/dashboard/);
        });
    });

    test.describe('Navigation Tests', () => {

        // ========== TC_NO_0709 =====================
        // TC_NO_0709 = Verify the dashboard Website menu navigates to Blog
        // Priority   = Medium
        // =========================================
        test('TC_NO_0709: Verify the dashboard Website menu navigates to Blog', async ({ page }) => {
            await test.step('Expand the Website sidebar group and click Blog', async () => {
                await dashboardPage.openBlog();
            });
            await test.step('Verify the Blog page loads on the Posts tab by default', async () => {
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
        test('TC_NO_0710: Verify direct URL access to /website/blog loads the page for an authenticated user', async ({ page }) => {
            await blog.goto();
            await expect(page).toHaveURL(/\/website\/blog/);
            await expect(blog.getPageHeading()).toBeVisible();
        });
    });

});
