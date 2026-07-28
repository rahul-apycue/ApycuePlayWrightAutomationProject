import { test, expect } from '@playwright/test';
import { HotelLoginPage } from '../../../pages/HotelPages/Login/HotelLoginPage';
import { HotelDashboardPage } from '../../../pages/HotelPages/Dashboard/HotelDashboardPage';
import { WebsiteStudioPage } from '../../../pages/HotelPages/WebsiteStudio/WebsiteStudioPage';

const ADMIN_USERNAME = process.env.HOTEL_ADMIN_USERNAME!;
const ADMIN_PASSWORD = process.env.HOTEL_ADMIN_PASSWORD!;
const ADMIN_PROPERTY_CODE = process.env.HOTEL_ADMIN_PROPERTY_CODE!;

test.describe('Hotel Website Studio Page', () => {

    let loginPage: HotelLoginPage;
    let dashboardPage: HotelDashboardPage;
    let studio: WebsiteStudioPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new HotelLoginPage(page);
        dashboardPage = new HotelDashboardPage(page);
        studio = new WebsiteStudioPage(page);
        await test.step('Login with valid active admin credentials', async () => {
            await loginPage.goto();
            await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            await expect(page).toHaveURL(/\/dashboard/);
        });
    });

    test.describe('Navigation Tests', () => {

        // ========== TC_NO_0682 =====================
        // TC_NO_0682 = Verify the dashboard Website menu navigates to Website Studio
        // Priority   = Medium
        // =========================================
        test('TC_NO_0682: Verify the dashboard Website menu navigates to Website Studio', async ({ page }) => {
            await test.step('Expand the Website sidebar group and click Website Studio', async () => {
                await dashboardPage.openWebsiteStudio();
            });
            await test.step('Verify the Website Studio page loads', async () => {
                await expect(page).toHaveURL(/\/website\/studio/);
                await studio.waitForLoaded();
            });
        });

        // ========== TC_NO_0683 =====================
        // TC_NO_0683 = Verify direct URL access to /website/studio loads the page for an
        // authenticated user
        // Priority   = Medium
        // =========================================
        test('TC_NO_0683: Verify direct URL access to /website/studio loads the page for an authenticated user', async ({ page }) => {
            await studio.goto();
            await expect(page).toHaveURL(/\/website\/studio/);
            await expect(studio.getPageHeading()).toBeVisible();
            await expect(studio.getGenerateWebsiteButton()).toBeVisible();
        });

        // ========== TC_NO_0684 =====================
        // TC_NO_0684 = Verify browser back navigation from the Website Studio chat returns to
        // the studio landing page without breaking the authenticated session
        // Priority   = Medium
        // =========================================
        test('TC_NO_0684: Verify browser back navigation from the Website Studio chat returns to the studio landing page', async ({ page }) => {
            await test.step('Open Website Studio and start a chat', async () => {
                await studio.goto();
                await studio.clickGenerateWebsite();
                await expect(page).toHaveURL(/\/website\/studio\/chat/);
            });
            await test.step('Click browser back and verify the studio landing page is shown', async () => {
                await page.goBack();
                await expect(page).toHaveURL(/\/website\/studio$/);
                await studio.waitForLoaded();
                await expect(studio.getGenerateWebsiteButton()).toBeVisible();
            });
        });
    });

});
