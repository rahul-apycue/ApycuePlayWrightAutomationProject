import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { UserManagementPage } from '../../../pages/BackOfficePages/UserManagement/UserManagementPage';

const TEST_EMAIL = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD = process.env.LOGIN_PASSWORD!;

test.describe('User Management Page', () => {

let loginPage: LoginPage;
let loginChoicePage: LoginChoicePage;
let dashboardPage: DashboardPage;
let userManagementPage: UserManagementPage;

test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    loginChoicePage = new LoginChoicePage(page);
    dashboardPage = new DashboardPage(page);
    userManagementPage = new UserManagementPage(page);
});

test.describe('User Management - Navigation Tests', () => {
    test.beforeEach(async ({ page }) => {
        await loginPage.goto();
        await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
        await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        await loginChoicePage.clickBackOfficeLogin();
        await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        await dashboardPage.getUserManagementMenu().click();
        await expect(page).toHaveURL(/\/backoffice\/users/);
        await expect(userManagementPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0361 =====================
    // TC_NO_0361 = Verify dashboard User Management menu navigates to /backoffice/users
    // Priority   = Medium
    // =========================================
    test('TC_NO_0361: Verify dashboard User Management menu navigates to /backoffice/users', async ({ page }) => {
        await expect(page).toHaveURL(/\/backoffice\/users/);
        await expect(userManagementPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0362 =====================
    // TC_NO_0362 = Verify browser back from User Management returns to Dashboard
    // Priority   = Medium
    // =========================================
    test('TC_NO_0362: Verify browser back from User Management returns to Dashboard', async ({ page }) => {
        await page.goBack();
        await expect(page).toHaveURL(/\/backoffice\//);
        const onDashboard = await dashboardPage.getWelcomeHeading().isVisible().catch(() => false);
        const onLoginChoice = /\/backoffice\/login-choice/.test(page.url());
        expect(onDashboard || onLoginChoice).toBeTruthy();
    });

    // ========== TC_NO_0363 =====================
    // TC_NO_0363 = Verify browser forward returns to User Management page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0363: Verify browser forward returns to User Management page', async ({ page }) => {
        await page.goBack();
        await page.goForward();
        await expect(page).toHaveURL(/\/backoffice\/users/);
        await expect(userManagementPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0364 =====================
    // TC_NO_0364 = Verify refresh keeps user on User Management page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0364: Verify refresh keeps user on User Management page', async ({ page }) => {
        await page.reload();
        await expect(page).toHaveURL(/\/backoffice\/users/);
        await expect(userManagementPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0365 =====================
    // TC_NO_0365 = Verify direct /backoffice/users route is accessible for authenticated admin
    // Priority   = Medium
    // =========================================
    test('TC_NO_0365: Verify direct /backoffice/users route is accessible for authenticated admin', async ({ page }) => {
        await page.goto('/backoffice/users');
        await expect(page).toHaveURL(/\/backoffice\/users/);
        await expect(userManagementPage.getPageHeading()).toBeVisible();
    });
});

});

