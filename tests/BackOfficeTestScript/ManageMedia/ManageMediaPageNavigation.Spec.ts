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

test.describe('Manage Media - Navigation Tests', () => {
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

    // ========== TC_NO_0412 =====================
    // TC_NO_0412 = Verify dashboard Manage Media menu navigates to /backoffice/manage-media
    // Priority   = Medium
    // =========================================
    test('TC_NO_0412: Verify dashboard Manage Media menu navigates to /backoffice/manage-media', async ({ page }) => {
        await expect(page).toHaveURL(/\/backoffice\/manage-media/);
        await expect(manageMediaPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0413 =====================
    // TC_NO_0413 = Verify browser back and forward keep Manage Media route stable
    // Priority   = Medium
    // =========================================
    test('TC_NO_0413: Verify browser back and forward keep Manage Media route stable', async ({ page }) => {
        await page.goBack();
        await expect(page).toHaveURL(/\/backoffice\//);
        await page.goForward();
        await expect(page).toHaveURL(/\/backoffice\/manage-media/);
    });

    // ========== TC_NO_0414 =====================
    // TC_NO_0414 = Verify refresh keeps authenticated user on Manage Media page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0414: Verify refresh keeps authenticated user on Manage Media page', async ({ page }) => {
        await page.reload();
        await manageMediaPage.waitForPageContent(25000);
        await expect(page).toHaveURL(/\/backoffice\/manage-media/);
        await expect(manageMediaPage.getPageHeading()).toBeVisible();
    });
});

});

