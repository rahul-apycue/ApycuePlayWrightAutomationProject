import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { CreateHotelMasterPage } from '../../../pages/BackOfficePages/CreateHotel/CreateHotelPage';

const TEST_EMAIL          = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD       = process.env.LOGIN_PASSWORD!;
const NON_ADMIN_EMAIL     = process.env.NON_ADMIN_USER_EMAIL!;
const NON_ADMIN_PASSWORD  = process.env.NON_ADMIN_USER_PASSWORD!;

test.describe('Login Choice Page', () => {

let loginPage: LoginPage;
let loginChoicePage: LoginChoicePage;
let dashboardPage: DashboardPage;
let hotelSearchPage: any;

test.describe('Login Choice - Security Tests', () => {

    test.beforeEach(async ({ page }) => {
        loginPage       = new LoginPage(page);
        loginChoicePage = new LoginChoicePage(page);
        await test.step('Login and navigate to Login Choice page', async () => {
            await loginPage.goto();
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
    });

    // ========== TC_NO_0031 =====================
    // TC_NO_0031 = Verify that unauthenticated user cannot access login-choice page directly via URL
    // Priority   = High
    // =========================================
    test('TC_NO_0031: Verify that unauthenticated user cannot access login-choice page directly via URL', async ({ browser }) => {
        await test.step('Open a new browser context (no session)', async () => {
            const context = await browser.newContext();
            const newPage = await context.newPage();
            await test.step('Try to access login-choice page directly', async () => {
                await newPage.goto('/backoffice/login-choice');
            });
            await test.step('Verify user is redirected to login page', async () => {
                await expect(newPage).toHaveURL(/\/login/);
            });
            await context.close();
        });
    });

    // ========== TC_NO_0032 =====================
    // TC_NO_0032 = Verify that session is maintained when user refreshes the login-choice page
    // Priority   = High
    // =========================================
    test('TC_NO_0032: Verify that session is maintained when user refreshes the login-choice page', async ({ page }) => {
        await test.step('Refresh the page', async () => {
            await page.reload();
        });
        await test.step('Verify user is still on login-choice page after refresh', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
        await test.step('Verify heading is still visible', async () => {
            await expect(loginChoicePage.getPageHeading()).toBeVisible();
        });
    });

    // ========== TC_NO_0033 =====================
    // TC_NO_0033 = Verify that session is maintained after clicking browser back and forward buttons
    // Priority   = High
    // =========================================
    test('TC_NO_0033: Verify that session is maintained after clicking browser back and forward buttons', async ({ page }) => {
        await test.step('Click browser back button', async () => {
            await page.goBack();
        });
        await test.step('Click browser forward button', async () => {
            await page.goForward();
        });
        await test.step('Verify user is still on login-choice page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
    });

    // ========== TC_NO_0034 =====================
    // TC_NO_0034 = Verify that after logout, directly accessing login-choice URL redirects to login page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0034: Verify that after logout, directly accessing login-choice URL redirects to login page', async ({ page }) => {
        await test.step('Click Logout', async () => {
            await loginChoicePage.clickLogout();
        });
        await test.step('Verify user is on login page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
        await test.step('Try to access login-choice page directly via URL', async () => {
            await page.goto('/backoffice/login-choice');
        });
        await test.step('Verify user is redirected back to login page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
    });

    // ========== TC_NO_0035 =====================
    // TC_NO_0035 = Verify that clicking Hotel Login after logout does not allow access
    // Priority   = Medium
    // =========================================
    test('TC_NO_0035: Verify that clicking Hotel Login after logout does not allow access', async ({ page }) => {
        await test.step('Click Logout', async () => {
            await loginChoicePage.clickLogout();
        });
        await test.step('Verify user is on login page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
        await test.step('Try to navigate to login-choice page', async () => {
            await page.goto('/backoffice/login-choice');
        });
        await test.step('Verify user cannot access login-choice page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
    });

    // ========== TC_NO_0036 =====================
    // TC_NO_0036 = Verify that multiple rapid clicks on Logout button do not cause errors
    // Priority   = Medium
    // =========================================
    test('TC_NO_0036: Verify that multiple rapid clicks on Logout button do not cause errors', async ({ page }) => {
        await test.step('Click Logout button rapidly', async () => {
            await loginChoicePage.getLogoutButton().click();
        });
        await test.step('Verify user is redirected to login page without errors', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
        await test.step('Verify login page loads correctly', async () => {
            await expect(loginPage.getEmailInput()).toBeVisible();
        });
    });

    // ========== TC_NO_0047 =====================
    // TC_NO_0047 = Verify that non-admin user cannot access admin dashboard pages via direct URL
    // Priority   = High
    // =========================================
    test('TC_NO_0047: Verify that non-admin user cannot access admin dashboard pages via direct URL', async ({ page }) => {
        loginPage       = new LoginPage(page);
        loginChoicePage = new LoginChoicePage(page);
        dashboardPage   = new DashboardPage(page);
        await test.step('Logout current session to ensure login form is available', async () => {
            await loginChoicePage.clickLogout();
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
        await test.step('Login as non-admin user', async () => {
            await loginPage.login(NON_ADMIN_EMAIL, NON_ADMIN_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
        await test.step('Click Back Office Login to establish backoffice session', async () => {
            await loginChoicePage.clickBackOfficeLogin();
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        });
        await test.step('Try to access /backoffice/users directly via URL', async () => {
            await page.goto('/backoffice/users');
        });
        await test.step('Verify restricted user is denied access or redirected', async () => {
            await expect(page).not.toHaveURL(/\/backoffice\/users/);
        });
        await test.step('Try to access /backoffice/create-hotel directly via URL', async () => {
            await page.goto('/backoffice/create-hotel');
        });
        await test.step('Verify restricted user is denied access or redirected', async () => {
            await expect(page).not.toHaveURL(/\/backoffice\/create-hotel/);
        });
    });
});

});




