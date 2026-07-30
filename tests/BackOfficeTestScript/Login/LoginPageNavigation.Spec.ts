import { test, expect } from '../shared/fixtures';
import { CREDENTIALS } from '../shared/test-data';
import { step } from '../../shared/step-logger';

const { email: TEST_EMAIL, password: TEST_PASSWORD } = CREDENTIALS.admin;

test.describe('Login Page', () => {

    test.beforeEach(async ({ loginPage }) => {
        await step('Navigate to Login page', async () => {
            await loginPage.goto();
        });
    });

    test.describe('Navigation Tests', () => {

        // ========== TC_NO_0318 =====================
        // TC_NO_0318 = Verify successful login navigates to login-choice page
        // Priority   = High
        // =========================================
        test('TC_NO_0318: Verify successful login navigates to login-choice page', async ({ loginPage, loginChoicePage, page }) => {
            await step('Login with valid credentials', async () => {
                await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
            });
            await step('Verify route is /backoffice/login-choice', async () => {
                await expect(page).toHaveURL(/\/backoffice\/login-choice/);
                await expect(loginChoicePage.getPageHeading()).toBeVisible();
            });
        });

        // ========== TC_NO_0319 =====================
        // TC_NO_0319 = Verify "Back Office Login" button navigates to dashboard flow
        // Priority   = High
        // =========================================
        test('TC_NO_0319: Verify "Back Office Login" button navigates to dashboard flow', async ({ loginPage, loginChoicePage, dashboardPage, page }) => {
            await step('Login and open login-choice page', async () => {
                await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
                await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            });
            await step('Click Back Office Login and verify dashboard heading', async () => {
                await loginChoicePage.clickBackOfficeLogin();
                await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            });
        });

        // ========== TC_NO_0320 =====================
        // TC_NO_0320 = Verify logout from login-choice page returns user to login route
        // Priority   = High
        // =========================================
        test('TC_NO_0320: Verify logout from login-choice page returns user to login route', async ({ loginPage, loginChoicePage, page }) => {
            await step('Login and open login-choice page', async () => {
                await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
                await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            });
            await step('Click logout and verify login page route', async () => {
                await loginChoicePage.clickLogout();
                await expect(page).toHaveURL(/\/backoffice\/login/);
                await expect(loginPage.getPageHeading()).toBeVisible();
            });
        });

        // ========== TC_NO_0321 =====================
        // TC_NO_0321 = Verify browser refresh keeps user on login-choice after successful login
        // Priority   = Medium
        // =========================================
        test('TC_NO_0321: Verify browser refresh keeps user on login-choice after successful login', async ({ loginPage, page }) => {
            await step('Login successfully', async () => {
                await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
                await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            });
            await step('Refresh browser and verify session route remains on login-choice', async () => {
                await page.reload();
                await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            });
        });

        // ========== TC_NO_0322 =====================
        // TC_NO_0322 = Verify back navigation after login does not expose unauthorized login-submit flow
        // Priority   = Medium
        // =========================================
        test('TC_NO_0322: Verify back navigation after login does not expose unauthorized login-submit flow', async ({ loginPage, page }) => {
            await step('Login successfully', async () => {
                await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
                await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            });
            await step('Navigate back and verify app handles authenticated state correctly', async () => {
                await page.goBack();
                const onLogin = /\/backoffice\/login$/.test(page.url());
                const onLoginChoice = /\/backoffice\/login-choice/.test(page.url());
                expect(onLogin || onLoginChoice).toBeTruthy();
            });
        });
    });
});

