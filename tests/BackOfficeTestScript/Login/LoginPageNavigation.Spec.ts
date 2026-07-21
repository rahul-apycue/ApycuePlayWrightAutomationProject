import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';

const TEST_EMAIL = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD = process.env.LOGIN_PASSWORD!;

test.describe('Login Page', () => {

    let loginPage: LoginPage;
    let loginChoicePage: LoginChoicePage;
    let dashboardPage: DashboardPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        loginChoicePage = new LoginChoicePage(page);
        dashboardPage = new DashboardPage(page);
        await test.step('Navigate to Login page', async () => {
            await loginPage.goto();
        });
    });

    test.describe('Navigation Tests', () => {

        // ========== TC_NO_0318 =====================
        // TC_NO_0318 = Verify successful login navigates to login-choice page
        // Priority   = High
        // =========================================
        test('TC_NO_0318: Verify successful login navigates to login-choice page', async ({ page }) => {
            await test.step('Login with valid credentials', async () => {
                await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
            });
            await test.step('Verify route is /backoffice/login-choice', async () => {
                await expect(page).toHaveURL(/\/backoffice\/login-choice/);
                await expect(loginChoicePage.getPageHeading()).toBeVisible();
            });
        });

        // ========== TC_NO_0319 =====================
        // TC_NO_0319 = Verify "Back Office Login" button navigates to dashboard flow
        // Priority   = High
        // =========================================
        test('TC_NO_0319: Verify "Back Office Login" button navigates to dashboard flow', async ({ page }) => {
            await test.step('Login and open login-choice page', async () => {
                await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
                await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            });
            await test.step('Click Back Office Login and verify dashboard heading', async () => {
                await loginChoicePage.clickBackOfficeLogin();
                await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            });
        });

        // ========== TC_NO_0320 =====================
        // TC_NO_0320 = Verify logout from login-choice page returns user to login route
        // Priority   = High
        // =========================================
        test('TC_NO_0320: Verify logout from login-choice page returns user to login route', async ({ page }) => {
            await test.step('Login and open login-choice page', async () => {
                await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
                await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            });
            await test.step('Click logout and verify login page route', async () => {
                await loginChoicePage.clickLogout();
                await expect(page).toHaveURL(/\/backoffice\/login/);
                await expect(loginPage.getPageHeading()).toBeVisible();
            });
        });

        // ========== TC_NO_0321 =====================
        // TC_NO_0321 = Verify browser refresh keeps user on login-choice after successful login
        // Priority   = Medium
        // =========================================
        test('TC_NO_0321: Verify browser refresh keeps user on login-choice after successful login', async ({ page }) => {
            await test.step('Login successfully', async () => {
                await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
                await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            });
            await test.step('Refresh browser and verify session route remains on login-choice', async () => {
                await page.reload();
                await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            });
        });

        // ========== TC_NO_0322 =====================
        // TC_NO_0322 = Verify back navigation after login does not expose unauthorized login-submit flow
        // Priority   = Medium
        // =========================================
        test('TC_NO_0322: Verify back navigation after login does not expose unauthorized login-submit flow', async ({ page }) => {
            await test.step('Login successfully', async () => {
                await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
                await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            });
            await test.step('Navigate back and verify app handles authenticated state correctly', async () => {
                await page.goBack();
                const onLogin = /\/backoffice\/login$/.test(page.url());
                const onLoginChoice = /\/backoffice\/login-choice/.test(page.url());
                expect(onLogin || onLoginChoice).toBeTruthy();
            });
        });
    });
});

