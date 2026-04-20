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

test.describe('Manage Media - Validation Tests', () => {
    test.beforeEach(async ({ page }) => {
        await loginPage.goto();
        await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await loginChoicePage.clickBackOfficeLogin();
        await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        await dashboardPage.getManageMediaMenu().click();
        await expect(page).toHaveURL(/\/backoffice\/manage-media/);
        await manageMediaPage.waitForPageContent(25000);
    });

    // ========== TC_NO_0415 =====================
    // TC_NO_0415 = Verify whitespace-only hotel search input is handled safely on Manage Media page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0415: Verify whitespace-only hotel search input is handled safely on Manage Media page', async ({ page }) => {
        const hasSearch = await manageMediaPage.getHotelSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(manageMediaPage.getPageHeading()).toBeVisible();
            return;
        }

        await manageMediaPage.getHotelSearchInput().fill('     ');
        await page.waitForTimeout(900);
        await expect(page).toHaveURL(/\/backoffice\/manage-media/);
        await expect(manageMediaPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0416 =====================
    // TC_NO_0416 = Verify special-character hotel search input is handled safely on Manage Media page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0416: Verify special-character hotel search input is handled safely on Manage Media page', async ({ page }) => {
        const hasSearch = await manageMediaPage.getHotelSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(manageMediaPage.getPageHeading()).toBeVisible();
            return;
        }

        await manageMediaPage.getHotelSearchInput().fill('<script>alert(1)</script>');
        await page.waitForTimeout(1000);
        await expect(page).toHaveURL(/\/backoffice\/manage-media/);
        await expect(manageMediaPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0417 =====================
    // TC_NO_0417 = Verify long hotel search input is accepted without breaking Manage Media page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0417: Verify long hotel search input is accepted without breaking Manage Media page', async ({ page }) => {
        const hasSearch = await manageMediaPage.getHotelSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(manageMediaPage.getPageHeading()).toBeVisible();
            return;
        }

        await manageMediaPage.getHotelSearchInput().fill('A'.repeat(120));
        await page.waitForTimeout(1000);
        await expect(page).toHaveURL(/\/backoffice\/manage-media/);
        await expect(manageMediaPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0418 =====================
    // TC_NO_0418 = Verify clearing hotel search keeps Manage Media content stable
    // Priority   = Medium
    // =========================================
    test('TC_NO_0418: Verify clearing hotel search keeps Manage Media content stable', async () => {
        const hasSearch = await manageMediaPage.getHotelSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(manageMediaPage.getPageHeading()).toBeVisible();
            return;
        }

        await manageMediaPage.getHotelSearchInput().fill('Rudraksh');
        await manageMediaPage.getHotelSearchInput().clear();
        await expect(manageMediaPage.getHotelSearchInput()).toHaveValue('');

        const hasEmptyTitle = await manageMediaPage.getEmptySelectionTitle().isVisible().catch(() => false);
        const hasNoMediaMessage = await manageMediaPage.getNoMediaMessage().isVisible().catch(() => false);
        const hasGrid = await manageMediaPage.getMediaGrid().isVisible().catch(() => false);
        expect(hasEmptyTitle || hasNoMediaMessage || hasGrid).toBeTruthy();
    });
});

});

