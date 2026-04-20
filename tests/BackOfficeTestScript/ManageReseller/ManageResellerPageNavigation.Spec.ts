import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { ManageResellerPage } from '../../../pages/BackOfficePages/ManageReseller/ManageResellerPage';

const TEST_EMAIL = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD = process.env.LOGIN_PASSWORD!;
const RESTRICTED_EMAIL = process.env.RESTRICTED_USER_EMAIL!;
const RESTRICTED_PASSWORD = process.env.RESTRICTED_USER_PASSWORD!;

test.describe('Manage Reseller Page', () => {

let loginPage: LoginPage;
let loginChoicePage: LoginChoicePage;
let dashboardPage: DashboardPage;
let manageResellerPage: ManageResellerPage;

test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    loginChoicePage = new LoginChoicePage(page);
    dashboardPage = new DashboardPage(page);
    manageResellerPage = new ManageResellerPage(page);
});

test.describe('Manage Reseller - Navigation Tests', () => {
    test.beforeEach(async ({ page }) => {
        await loginPage.goto();
        await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await loginChoicePage.clickBackOfficeLogin();
        await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        await dashboardPage.getManageResellerMenu().click();
        await expect(page).toHaveURL(/\/backoffice\/manage-resellers/);
        await manageResellerPage.waitForListContent(25000);
    });

    // ========== TC_NO_0384 =====================
    // TC_NO_0384 = Verify dashboard menu navigates to Manage Reseller page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0384: Verify dashboard menu navigates to Manage Reseller page', async ({ page }) => {
        await expect(page).toHaveURL(/\/backoffice\/manage-resellers/);
        await expect(manageResellerPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0385 =====================
    // TC_NO_0385 = Verify browser back and forward keep route stable for Manage Reseller
    // Priority   = Medium
    // =========================================
    test('TC_NO_0385: Verify browser back and forward keep route stable for Manage Reseller', async ({ page }) => {
        await page.goBack();
        await expect(page).toHaveURL(/\/backoffice\//);
        await page.goForward();
        await expect(page).toHaveURL(/\/backoffice\/manage-resellers/);
    });

    // ========== TC_NO_0386 =====================
    // TC_NO_0386 = Verify refresh keeps authenticated user on Manage Reseller page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0386: Verify refresh keeps authenticated user on Manage Reseller page', async ({ page }) => {
        await page.reload();
        await expect(page).toHaveURL(/\/backoffice\/manage-resellers/);
        await expect(manageResellerPage.getPageHeading()).toBeVisible();
    });
});

});

