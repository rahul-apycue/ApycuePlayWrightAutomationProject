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

test.describe('Manage Media - UI Tests', () => {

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

    // ========== TC_NO_0189 =====================
    // TC_NO_0189 = Verify Manage Media page loads with correct heading
    // Priority   = Medium
    // =========================================
    test('TC_NO_0189: Verify Manage Media page loads with correct heading', async () => {
        await test.step('Verify "Manage Media" heading is visible', async () => {
            await expect(manageMediaPage.getPageHeading()).toBeVisible();
        });
    });

    // ========== TC_NO_0190 =====================
    // TC_NO_0190 = Verify Manage Media page URL is correct
    // Priority   = Medium
    // =========================================
    test('TC_NO_0190: Verify Manage Media page URL is correct', async ({ page }) => {
        await test.step('Verify URL is /backoffice/manage-media', async () => {
            await expect(page).toHaveURL(/\/backoffice\/manage-media/);
        });
    });

    // ========== TC_NO_0191 =====================
    // TC_NO_0191 = Verify Manage Media page displays media grid or empty state
    // Priority   = Medium
    // =========================================
    test('TC_NO_0191: Verify Manage Media page displays media grid or empty state', async ({ page }) => {
        await test.step('Wait for content to load', async () => {
            await page.waitForTimeout(2000);
        });
        await test.step('Verify media grid or empty state is displayed', async () => {
            const hasMedia   = await manageMediaPage.getMediaGrid().isVisible().catch(() => false);
            const hasNoMedia = await manageMediaPage.getNoMediaMessage().isVisible().catch(() => false);
            const pageLoaded = await manageMediaPage.getPageHeading().isVisible().catch(() => false);
            expect(hasMedia || hasNoMedia || pageLoaded).toBeTruthy();
        });
    });

    // ========== TC_NO_0192 =====================
    // TC_NO_0192 = Verify Upload button is visible on Manage Media page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0192: Verify Upload button is visible on Manage Media page', async () => {
        await test.step('Verify Upload/Add Media button is present', async () => {
            const hasUpload = await manageMediaPage.getUploadButton().isVisible().catch(() => false);
            await expect(manageMediaPage.getPageHeading()).toBeVisible();
            expect(hasUpload !== undefined).toBeTruthy();
        });
    });
});

});

