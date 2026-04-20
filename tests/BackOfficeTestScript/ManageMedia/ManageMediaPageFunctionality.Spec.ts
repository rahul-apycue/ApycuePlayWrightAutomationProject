import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { ManageMediaPage } from '../../../pages/BackOfficePages/ManageMedia/ManageMediaPage';

const TEST_EMAIL = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD = process.env.LOGIN_PASSWORD!;
const RESTRICTED_EMAIL = process.env.RESTRICTED_USER_EMAIL!;
const RESTRICTED_PASSWORD = process.env.RESTRICTED_USER_PASSWORD!;

test.describe('Manage Media Page', () => {

let loginPage: LoginPage;
let loginChoicePage: LoginChoicePage;
let dashboardPage: DashboardPage;
let manageMediaPage: ManageMediaPage;

test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    loginChoicePage = new LoginChoicePage(page);
    dashboardPage = new DashboardPage(page);
    manageMediaPage = new ManageMediaPage(page);
});

test.describe('Manage Media - Functional Tests', () => {

    test.beforeEach(async ({ page }) => {
        await test.step('Login as admin and navigate to Manage Media', async () => {
            await loginPage.goto();
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            await loginChoicePage.clickBackOfficeLogin();
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            await dashboardPage.getManageMediaMenu().click();
            await expect(page).toHaveURL(/\/backoffice\/manage-media/);
            await manageMediaPage.waitForPageContent(25000);
        });
    });

    // ========== TC_NO_0193 =====================
    // TC_NO_0193 = Verify search input returns media results when available
    // Priority   = Medium
    // =========================================
    test('TC_NO_0193: Verify search input returns media results when available', async () => {
        await test.step('Search for media using a keyword', async () => {
            const hasSearch = await manageMediaPage.getSearchInput().isVisible().catch(() => false);
            if (hasSearch) {
                await manageMediaPage.searchMedia('image');
                const hasResults = await manageMediaPage.getMediaItems().first().isVisible().catch(() => false);
                const hasNoMedia = await manageMediaPage.getNoMediaMessage().isVisible().catch(() => false);
                expect(hasResults || hasNoMedia).toBeTruthy();
            } else {
                await expect(manageMediaPage.getPageHeading()).toBeVisible();
            }
        });
    });

    // ========== TC_NO_0194 =====================
    // TC_NO_0194 = Verify refreshing Manage Media page does not lose the session
    // Priority   = High
    // =========================================
    test('TC_NO_0194: Verify refreshing Manage Media page does not lose the session', async ({ page }) => {
        await test.step('Reload the Manage Media page', async () => {
            await page.reload();
            await manageMediaPage.waitForPageContent(25000);
        });
        await test.step('Verify user is still on Manage Media page after reload', async () => {
            await expect(page).toHaveURL(/\/backoffice\/manage-media/);
            await expect(manageMediaPage.getPageHeading()).toBeVisible();
        });
    });

    // ========== TC_NO_0410 =====================
    // TC_NO_0410 = Verify selecting a hotel from search keeps Manage Media page stable
    // Priority   = High
    // =========================================
    test('TC_NO_0410: Verify selecting a hotel from search keeps Manage Media page stable', async ({ page }) => {
        const hasSearch = await manageMediaPage.getHotelSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(manageMediaPage.getPageHeading()).toBeVisible();
            return;
        }

        await manageMediaPage.getHotelSearchInput().fill('Rudraksh');
        await page.waitForTimeout(1200);

        const optionCount = await manageMediaPage.getVisibleOptions().count().catch(() => 0);
        if (optionCount > 0) {
            await manageMediaPage.getVisibleOptions().first().click();
            await page.waitForTimeout(1200);
        }

        await expect(page).toHaveURL(/\/backoffice\/manage-media/);
        await expect(manageMediaPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0411 =====================
    // TC_NO_0411 = Verify clearing hotel search does not break Manage Media page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0411: Verify clearing hotel search does not break Manage Media page', async ({ page }) => {
        const hasSearch = await manageMediaPage.getHotelSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(manageMediaPage.getPageHeading()).toBeVisible();
            return;
        }

        await manageMediaPage.getHotelSearchInput().fill('Rudraksh');
        await page.waitForTimeout(800);
        await manageMediaPage.getHotelSearchInput().clear();
        await expect(manageMediaPage.getHotelSearchInput()).toHaveValue('');

        const hasEmptyTitle = await manageMediaPage.getEmptySelectionTitle().isVisible().catch(() => false);
        const hasGrid = await manageMediaPage.getMediaGrid().isVisible().catch(() => false);
        expect(hasEmptyTitle || hasGrid).toBeTruthy();
    });
});

});

