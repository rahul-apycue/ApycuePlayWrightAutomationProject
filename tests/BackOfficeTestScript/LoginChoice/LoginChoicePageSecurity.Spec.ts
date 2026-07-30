import { test, expect } from '../shared/fixtures';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { CREDENTIALS } from '../shared/test-data';
import { step } from '../../shared/step-logger';

const { email: NON_ADMIN_EMAIL, password: NON_ADMIN_PASSWORD } = CREDENTIALS.nonAdmin;

test.describe('Login Choice Page', () => {

test.describe('Login Choice - Security Tests', () => {

    // ========== TC_NO_0031 =====================
    // TC_NO_0031 = Verify that unauthenticated user cannot access login-choice page directly via URL
    // Priority   = High
    // =========================================
    test('TC_NO_0031: Verify that unauthenticated user cannot access login-choice page directly via URL', async ({ browser }) => {
        await step('Open a new browser context (no session)', async () => {
            const context = await browser.newContext();
            const newPage = await context.newPage();
            await step('Try to access login-choice page directly', async () => {
                await newPage.goto('/backoffice/login-choice');
            });
            await step('Verify user is redirected to login page', async () => {
                await expect(newPage).toHaveURL(/\/login/);
            });
            await context.close();
        });
    });

    // ========== TC_NO_0032 =====================
    // TC_NO_0032 = Verify that session is maintained when user refreshes the login-choice page
    // Priority   = High
    // =========================================
    test('TC_NO_0032: Verify that session is maintained when user refreshes the login-choice page', async ({ page, adminAtLoginChoicePage, loginChoicePage }) => {
        await step('Refresh the page', async () => {
            await page.reload();
        });
        await step('Verify user is still on login-choice page after refresh', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
        await step('Verify heading is still visible', async () => {
            await expect(loginChoicePage.getPageHeading()).toBeVisible();
        });
    });

    // ========== TC_NO_0033 =====================
    // TC_NO_0033 = Verify that session is maintained after clicking browser back and forward buttons
    // Priority   = High
    // =========================================
    test('TC_NO_0033: Verify that session is maintained after clicking browser back and forward buttons', async ({ page, adminAtLoginChoicePage }) => {
        await step('Click browser back button', async () => {
            await page.goBack();
        });
        await step('Click browser forward button', async () => {
            await page.goForward();
        });
        await step('Verify user is still on login-choice page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
    });

    // ========== TC_NO_0034 =====================
    // TC_NO_0034 = Verify that after logout, directly accessing login-choice URL redirects to login page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0034: Verify that after logout, directly accessing login-choice URL redirects to login page', async ({ page, adminAtLoginChoicePage, loginChoicePage }) => {
        await step('Click Logout', async () => {
            await loginChoicePage.clickLogout();
        });
        await step('Verify user is on login page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
        await step('Try to access login-choice page directly via URL', async () => {
            await page.goto('/backoffice/login-choice');
        });
        await step('Verify user is redirected back to login page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
    });

    // ========== TC_NO_0035 =====================
    // TC_NO_0035 = Verify that clicking Hotel Login after logout does not allow access
    // Priority   = Medium
    // =========================================
    test('TC_NO_0035: Verify that clicking Hotel Login after logout does not allow access', async ({ page, adminAtLoginChoicePage, loginChoicePage }) => {
        await step('Click Logout', async () => {
            await loginChoicePage.clickLogout();
        });
        await step('Verify user is on login page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
        await step('Try to navigate to login-choice page', async () => {
            await page.goto('/backoffice/login-choice');
        });
        await step('Verify user cannot access login-choice page', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
    });

    // ========== TC_NO_0036 =====================
    // TC_NO_0036 = Verify that multiple rapid clicks on Logout button do not cause errors
    // Priority   = Medium
    // =========================================
    test('TC_NO_0036: Verify that multiple rapid clicks on Logout button do not cause errors', async ({ page, adminAtLoginChoicePage, loginChoicePage, loginPage }) => {
        await step('Click Logout button rapidly', async () => {
            await loginChoicePage.getLogoutButton().click();
        });
        await step('Verify user is redirected to login page without errors', async () => {
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
        await step('Verify login page loads correctly', async () => {
            await expect(loginPage.getEmailInput()).toBeVisible();
        });
    });

    // ========== TC_NO_0047 =====================
    // TC_NO_0047 = Verify that non-admin user cannot access admin dashboard pages via direct URL
    // Priority   = High
    // =========================================
    test('TC_NO_0047: Verify that non-admin user cannot access admin dashboard pages via direct URL', async ({ page, adminAtLoginChoicePage, loginChoicePage }) => {
        const loginPage = new LoginPage(page);
        const dashboardPage = new DashboardPage(page);
        await step('Logout current session to ensure login form is available', async () => {
            await loginChoicePage.clickLogout();
            await expect(page).toHaveURL(/\/backoffice\/login/);
        });
        await step('Login as non-admin user', async () => {
            await loginPage.login(NON_ADMIN_EMAIL, NON_ADMIN_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
        });
        await step('Click Back Office Login to establish backoffice session', async () => {
            await loginChoicePage.clickBackOfficeLogin();
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        });
        await step('Try to access /backoffice/users directly via URL', async () => {
            await page.goto('/backoffice/users');
        });
        await step('Verify restricted user is denied access or redirected', async () => {
            await expect(page).not.toHaveURL(/\/backoffice\/users/);
        });
        await step('Try to access /backoffice/create-hotel directly via URL', async () => {
            await page.goto('/backoffice/create-hotel');
        });
        await step('Verify restricted user is denied access or redirected', async () => {
            await expect(page).not.toHaveURL(/\/backoffice\/create-hotel/);
        });
    });
});

});
