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

test.describe('Dashboard - Security Tests', () => {

    // ========== TC_NO_0053 =====================
    // TC_NO_0053 = Verify that restricted user cannot access admin-only pages via direct URL
    // Priority   = High
    // =========================================
    test('TC_NO_0053: Verify that restricted user cannot access admin-only pages via direct URL', async ({ page }) => {
        await test.step('Login as restricted user', async () => {
            await loginPage.goto();
            await loginPage.login(RESTRICTED_EMAIL, RESTRICTED_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
        await test.step('Navigate to Back Office Dashboard', async () => {
            await loginChoicePage.clickBackOfficeLogin();
        });
        await test.step('Try to access /backoffice/users directly via URL', async () => {
            await page.goto('/backoffice/users');
        });
        await test.step('Verify restricted user is denied access or redirected', async () => {
            await expect(page).not.toHaveURL(/\/backoffice\/users$/);
        });
        await test.step('Try to access /backoffice/create-hotel directly via URL', async () => {
            await page.goto('/backoffice/create-hotel');
        });
        await test.step('Verify restricted user is denied access or redirected', async () => {
            await expect(page).not.toHaveURL(/\/backoffice\/create-hotel$/);
        });
        await test.step('Try to access /backoffice/manage-resellers directly via URL', async () => {
            await page.goto('/backoffice/manage-resellers');
        });
        await test.step('Verify restricted user is denied access or redirected', async () => {
            await expect(page).not.toHaveURL(/\/backoffice\/manage-resellers$/);
        });
    });

    // ========== TC_NO_0054 =====================
    // TC_NO_0054 = Verify that logging out in one tab redirects other tabs to Login page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0054: Verify that logging out in one tab redirects other tabs to Login page', async ({ context, page }) => {
        await test.step('Login as admin in Tab 1', async () => {
            await loginPage.goto();
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            await loginChoicePage.clickBackOfficeLogin();
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        });

        const page2 = await context.newPage();
        const loginPage2 = new LoginPage(page2);
        const dashboardPage2 = new DashboardPage(page2);

        await test.step('Open Tab 2 and navigate to Dashboard', async () => {
            await page2.goto('/backoffice/dashboard');
            await expect(dashboardPage2.getWelcomeHeading()).toBeVisible();
        });

        await test.step('Logout from Tab 1 using profile hover card', async () => {
            await page.bringToFront();
            await dashboardPage.hoverProfileButton();
            await dashboardPage.getProfileLogoutButton().click();
        });
        await test.step('Verify Tab 1 is on login page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });

        await test.step('Switch to Tab 2 and reload', async () => {
            await page2.bringToFront();
            await page2.reload();
        });
        await test.step('Verify Tab 2 is redirected to Login page (session expired)', async () => {
            await expect(page2).toHaveURL(/\/login/);
        });

        await page2.close();
    });
});

});

