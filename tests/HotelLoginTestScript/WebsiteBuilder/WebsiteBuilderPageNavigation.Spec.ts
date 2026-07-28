import { test, expect } from '@playwright/test';
import { HotelLoginPage } from '../../../pages/HotelPages/Login/HotelLoginPage';
import { HotelDashboardPage } from '../../../pages/HotelPages/Dashboard/HotelDashboardPage';
import { WebsiteBuilderPage } from '../../../pages/HotelPages/WebsiteBuilder/WebsiteBuilderPage';

const ADMIN_USERNAME = process.env.HOTEL_ADMIN_USERNAME!;
const ADMIN_PASSWORD = process.env.HOTEL_ADMIN_PASSWORD!;
const ADMIN_PROPERTY_CODE = process.env.HOTEL_ADMIN_PROPERTY_CODE!;

test.describe('Hotel Website Builder Page', () => {

    let loginPage: HotelLoginPage;
    let dashboardPage: HotelDashboardPage;
    let builder: WebsiteBuilderPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new HotelLoginPage(page);
        dashboardPage = new HotelDashboardPage(page);
        builder = new WebsiteBuilderPage(page);
        await test.step('Login with valid active admin credentials', async () => {
            await loginPage.goto();
            await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            await expect(page).toHaveURL(/\/dashboard/);
        });
    });

    test.describe('Navigation Tests', () => {

        // ========== TC_NO_0698 =====================
        // TC_NO_0698 = Verify the dashboard Website menu navigates to Website Builder
        // Priority   = Medium
        // =========================================
        test('TC_NO_0698: Verify the dashboard Website menu navigates to Website Builder', async ({ page }) => {
            await test.step('Expand the Website sidebar group and click Website Builder', async () => {
                await dashboardPage.openWebsiteBuilder();
            });
            await test.step('Verify the Website Builder page loads', async () => {
                await expect(page).toHaveURL(/\/website\/builder/);
                await builder.waitForLoaded();
            });
        });

        // ========== TC_NO_0699 =====================
        // TC_NO_0699 = Verify direct URL access to /website/builder loads the page for an
        // authenticated user
        // Priority   = Medium
        // =========================================
        test('TC_NO_0699: Verify direct URL access to /website/builder loads the page for an authenticated user', async ({ page }) => {
            await builder.goto();
            await expect(page).toHaveURL(/\/website\/builder/);
            await expect(builder.getPageHeading()).toBeVisible();
        });
    });

});
