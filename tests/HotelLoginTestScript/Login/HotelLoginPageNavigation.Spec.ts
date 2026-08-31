import { test, expect } from '../shared/fixtures';
import { CREDENTIALS } from '../shared/test-data';
import { step } from '../../shared/step-logger';

const { username: ADMIN_USERNAME, password: ADMIN_PASSWORD, propertyCode: ADMIN_PROPERTY_CODE } = CREDENTIALS.admin;

test.describe('Hotel Login Page', () => {

    test.beforeEach(async ({ loginPage }) => {
        await step('Navigate to Hotel Login page', async () => {
            await loginPage.goto();
        });
    });

    test.describe('Navigation Tests', () => {

        // ========== TC_NO_0429 =====================
        // TC_NO_0429 = Verify clicking "Forgot Password?" link navigates to /forgot-password
        // Priority   = High
        // =========================================
        test('TC_NO_0429: Verify clicking "Forgot Password?" link navigates to /forgot-password', async ({ loginPage, page }) => {
            await step('Click the Forgot Password link', async () => {
                await loginPage.clickForgotPassword();
            });
            await step('Verify URL changes to /forgot-password', async () => {
                await expect(page).toHaveURL(/\/forgot-password/);
            });
        });

        // ========== TC_NO_0430 =====================
        // TC_NO_0430 = Verify successful login navigates to /dashboard
        // Priority   = High
        // =========================================
        test('TC_NO_0430: Verify successful login navigates to /dashboard', async ({ loginPage, page }) => {
            await step('Login with valid active admin credentials', async () => {
                await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
            });
            await step('Verify route is /dashboard', async () => {
                await expect(page).toHaveURL(/\/dashboard/);
            });
        });

        // ========== TC_NO_0431 =====================
        // TC_NO_0431 = Verify unauthenticated direct access to /dashboard redirects to login
        // Priority   = High
        // =========================================
        test('TC_NO_0431: Verify unauthenticated direct access to /dashboard redirects to login', async ({ loginPage, page }) => {
            await step('Navigate directly to /dashboard without logging in', async () => {
                await page.goto('/dashboard');
            });
            await step('Verify user is redirected to login page', async () => {
                await expect(page).toHaveURL(/\/login/);
            });
        });

        // ========== TC_NO_0432 =====================
        // TC_NO_0432 = Verify browser refresh after login keeps user on dashboard
        // Priority   = Medium
        // =========================================
        test('TC_NO_0432: Verify browser refresh after login keeps user on dashboard', async ({ loginPage, page }) => {
            await step('Login successfully', async () => {
                await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
                await expect(page).toHaveURL(/\/dashboard/);
            });
            await step('Refresh browser and verify session route remains on dashboard', async () => {
                await page.reload();
                await expect(page).toHaveURL(/\/dashboard/);
            });
        });

        // ========== TC_NO_0433 =====================
        // TC_NO_0433 = Verify browser back navigation after login does not break authenticated session
        // Priority   = Medium
        // =========================================
        test('TC_NO_0433: Verify browser back navigation after login does not break authenticated session', async ({ loginPage, page }) => {
            await step('Login successfully', async () => {
                await loginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PROPERTY_CODE);
                await expect(page).toHaveURL(/\/dashboard/);
            });
            await step('Navigate back and verify app handles authenticated state correctly', async () => {
                await page.goBack();
                const onLogin = /\/login$/.test(page.url());
                const onDashboard = /\/dashboard/.test(page.url());
                expect(onLogin || onDashboard).toBeTruthy();
            });
        });
    });
});
