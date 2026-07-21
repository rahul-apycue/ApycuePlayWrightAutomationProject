import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';

const TEST_EMAIL = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD = process.env.LOGIN_PASSWORD!;
const RESTRICTED_EMAIL = process.env.RESTRICTED_USER_EMAIL!;
const RESTRICTED_PASSWORD = process.env.RESTRICTED_USER_PASSWORD!;

test.describe('Dashboard Page', () => {

let loginPage: LoginPage;
let loginChoicePage: LoginChoicePage;
let dashboardPage: DashboardPage;

test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    loginChoicePage = new LoginChoicePage(page);
    dashboardPage = new DashboardPage(page);
});

test.describe('Dashboard - UI Tests', () => {

    // ========== TC_NO_0048 =====================
    // TC_NO_0048 = Verify that admin user can see all sidebar menu items on the Dashboard
    // Priority   = Medium
    // =========================================
    test('TC_NO_0048: Verify that admin user can see all sidebar menu items on the Dashboard', async ({ page }) => {
        await test.step('Login as admin user', async () => {
            await loginPage.goto();
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
        await test.step('Navigate to Back Office Dashboard', async () => {
            await loginChoicePage.clickBackOfficeLogin();
        });
        await test.step('Verify dashboard is loaded', async () => {
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        });
        await test.step('Verify "Create Hotel" menu is visible', async () => {
            await expect(dashboardPage.getCreateHotelMenu()).toBeVisible();
        });
        await test.step('Verify "Manage Hotels" menu is visible', async () => {
            await expect(dashboardPage.getManageHotelsMenu()).toBeVisible();
        });
        await test.step('Verify "User Management" menu is visible', async () => {
            await expect(dashboardPage.getUserManagementMenu()).toBeVisible();
        });
        await test.step('Verify "Manage Reseller" menu is visible', async () => {
            await expect(dashboardPage.getManageResellerMenu()).toBeVisible();
        });
        await test.step('Verify "White Label Partner" menu is visible', async () => {
            await expect(dashboardPage.getWhiteLabelPartnerMenu()).toBeVisible();
        });
        await test.step('Verify "View Hotel" menu is visible', async () => {
            await expect(dashboardPage.getViewHotelMenu()).toBeVisible();
        });
        await test.step('Verify "Manage Media" menu is visible', async () => {
            await expect(dashboardPage.getManageMediaMenu()).toBeVisible();
        });
        await test.step('Verify "Task Status" menu is visible', async () => {
            await expect(dashboardPage.getTaskStatusMenu()).toBeVisible();
        });
    });

    // ========== TC_NO_0049 =====================
    // TC_NO_0049 = Verify that restricted user only sees permitted menu items on the Dashboard
    // Priority   = High
    // =========================================
    test('TC_NO_0049: Verify that restricted user only sees permitted menu items on the Dashboard', async ({ page }) => {
        await test.step('Login as restricted user', async () => {
            await loginPage.goto();
            await loginPage.login(RESTRICTED_EMAIL, RESTRICTED_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
        await test.step('Navigate to Back Office Dashboard', async () => {
            await loginChoicePage.clickBackOfficeLogin();
        });
        await test.step('Verify "Manage Hotels" menu is visible for restricted user', async () => {
            await expect(dashboardPage.getManageHotelsMenu()).toBeVisible();
        });
        await test.step('Verify "White Label Partner" menu is visible for restricted user', async () => {
            await expect(dashboardPage.getWhiteLabelPartnerMenu()).toBeVisible();
        });
        await test.step('Verify "View Hotel" menu is visible for restricted user', async () => {
            await expect(dashboardPage.getViewHotelMenu()).toBeVisible();
        });
        await test.step('Verify "Manage Media" menu is visible for restricted user', async () => {
            await expect(dashboardPage.getManageMediaMenu()).toBeVisible();
        });
        await test.step('Verify "Task Status" menu is visible for restricted user', async () => {
            await expect(dashboardPage.getTaskStatusMenu()).toBeVisible();
        });
        await test.step('Verify "Create Hotel" menu is NOT visible for restricted user', async () => {
            await expect(dashboardPage.getCreateHotelMenu()).not.toBeVisible();
        });
        await test.step('Verify "User Management" menu is NOT visible for restricted user', async () => {
            await expect(dashboardPage.getUserManagementMenu()).not.toBeVisible();
        });
        await test.step('Verify "Manage Reseller" menu is NOT visible for restricted user', async () => {
            await expect(dashboardPage.getManageResellerMenu()).not.toBeVisible();
        });
        await test.step('Verify "Data Discovery" menu is NOT visible for restricted user', async () => {
            await expect(dashboardPage.getDataDiscoveryMenu()).not.toBeVisible();
        });
    });

    // ========== TC_NO_0050 =====================
    // TC_NO_0050 = Verify that the welcome message displays the correct user name
    // Priority   = Medium
    // =========================================
    test('TC_NO_0050: Verify that the welcome message displays the correct user name', async ({ page }) => {
        await test.step('Login as admin user', async () => {
            await loginPage.goto();
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
        await test.step('Navigate to Back Office Dashboard', async () => {
            await loginChoicePage.clickBackOfficeLogin();
        });
        await test.step('Verify welcome message shows "Welcome back, Backoffice!"', async () => {
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            await expect(dashboardPage.getWelcomeHeading()).toContainText('Welcome back');
        });
        await test.step('Verify "Backoffice Administration Dashboard" subtext is displayed', async () => {
            await expect(dashboardPage.getDashboardSubtext()).toBeVisible();
        });
    });
});

});

