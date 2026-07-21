import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/BackOfficePages/Login/LoginPage';
import { LoginChoicePage } from '../../../pages/BackOfficePages/LoginChoice/LoginChoicePage';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';

const TEST_EMAIL = process.env.LOGIN_EMAIL!;
const TEST_PASSWORD = process.env.LOGIN_PASSWORD!;

test.describe('Dashboard Page', () => {

    let loginPage: LoginPage;
    let loginChoicePage: LoginChoicePage;
    let dashboardPage: DashboardPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        loginChoicePage = new LoginChoicePage(page);
        dashboardPage = new DashboardPage(page);

        await test.step('Login as admin and open dashboard', async () => {
            await loginPage.goto();
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            await loginChoicePage.clickBackOfficeLogin();
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        });
    });

    test.describe('Dashboard - Navigation Tests', () => {

        // ========== TC_NO_0064 =====================
        // TC_NO_0064 = Verify dashboard back button navigates to Select Login Type page
        // Priority   = Medium
        // =========================================
        test('TC_NO_0064: Verify dashboard back button navigates to Select Login Type page', async ({ page }) => {
            await test.step('Click dashboard back button', async () => {
                await dashboardPage.clickBackButton();
            });
            await test.step('Verify route returns to login-choice page', async () => {
                await expect(page).toHaveURL(/\/backoffice\/login-choice/);
                await expect(loginChoicePage.getPageHeading()).toBeVisible();
            });
        });

        // ========== TC_NO_0065 =====================
        // TC_NO_0065 = Verify direct dashboard URL access works for authenticated user
        // Priority   = Medium
        // =========================================
        test('TC_NO_0065: Verify direct dashboard URL access works for authenticated user', async ({ page }) => {
            await test.step('Open dashboard URL directly after login', async () => {
                await page.goto('/backoffice/dashboard');
            });
            await test.step('Verify dashboard heading remains visible', async () => {
                await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            });
        });

        // ========== TC_NO_0066 =====================
        // TC_NO_0066 = Verify browser refresh keeps user on authenticated dashboard
        // Priority   = Medium
        // =========================================
        test('TC_NO_0066: Verify browser refresh keeps user on authenticated dashboard', async ({ page }) => {
            await test.step('Refresh dashboard page', async () => {
                await page.reload();
            });
            await test.step('Verify dashboard still visible after refresh', async () => {
                await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            });
        });

        // ========== TC_NO_0067 =====================
        // TC_NO_0067 = Verify profile logout redirects user to login page
        // Priority   = High
        // =========================================
        test('TC_NO_0067: Verify profile logout redirects user to login page', async ({ page }) => {
            await test.step('Open profile hover card and click logout', async () => {
                await dashboardPage.hoverProfileButton();
                await dashboardPage.getProfileLogoutButton().click();
            });
            await test.step('Verify user lands on login page', async () => {
                await expect(page).toHaveURL(/\/backoffice\/login/);
                await expect(loginPage.getPageHeading()).toBeVisible();
            });
        });

        // ========== TC_NO_0068 =====================
        // TC_NO_0068 = Verify browser back/forward navigation preserves authenticated route transitions
        // Priority   = Medium
        // =========================================
        test('TC_NO_0068: Verify browser back/forward navigation preserves authenticated route transitions', async ({ page }) => {
            await test.step('Navigate to User Management from dashboard', async () => {
                await dashboardPage.getUserManagementMenu().click();
                await expect(page).toHaveURL(/\/backoffice\/users/);
            });
            await test.step('Navigate back to dashboard', async () => {
                await page.goBack();
                await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            });
            await test.step('Navigate forward again to User Management', async () => {
                await page.goForward();
                await expect(page).toHaveURL(/\/backoffice\/users/);
            });
        });
    });
});

