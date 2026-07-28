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
        await test.step('Login with valid active admin credentials and open Website Studio', async () => {
            await loginPage.goto();
            await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            await expect(page).toHaveURL(/\/dashboard/);
            await studio.goto();
            await expect(studio.getPageHeading()).toBeVisible();
        });
    });

    test.describe('UI Tests', () => {

        // ========== TC_NO_0686 =====================
        // TC_NO_0686 = Verify the Website Studio landing page displays heading, subtext, and a
        // Generate Website button
        // Priority   = Medium
        // =========================================
        test('TC_NO_0686: Verify the Website Studio landing page displays heading, subtext, and a Generate Website button', async () => {
            await test.step('Verify heading and subtext are visible', async () => {
                await expect(studio.getPageHeading()).toBeVisible();
                await expect(studio.getPageSubtext()).toBeVisible();
            });
            await test.step('Verify the Generate Website button is visible and enabled', async () => {
                await expect(studio.getGenerateWebsiteButton()).toBeVisible();
                await expect(studio.getGenerateWebsiteButton()).toBeEnabled();
            });
        });

        // ========== TC_NO_0687 =====================
        // TC_NO_0687 = Verify the three feature highlight cards (Smart Design, Brand Matching,
        // Mobile-First) are visible on the landing page
        // Priority   = Low
        // =========================================
        test('TC_NO_0687: Verify the three feature highlight cards are visible on the landing page', async ({ page }) => {
            await expect(page.getByText('Smart Design', { exact: true })).toBeVisible();
            await expect(page.getByText('Brand Matching', { exact: true })).toBeVisible();
            await expect(page.getByText('Mobile-First', { exact: true })).toBeVisible();
        });
    });

});
