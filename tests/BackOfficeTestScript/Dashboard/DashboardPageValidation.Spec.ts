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

    test.describe('Dashboard - Validation Tests', () => {

        // ========== TC_NO_0061 =====================
        // TC_NO_0061 = Verify dashboard welcome text and subtitle render correctly for admin
        // Priority   = Medium
        // =========================================
        test('TC_NO_0061: Verify dashboard welcome text and subtitle render correctly for admin', async ({ page }) => {
            await test.step('Login as admin and open dashboard', async () => {
                await loginPage.goto();
                await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
                await expect(page).toHaveURL(/\/backoffice\/login-choice/);
                await loginChoicePage.clickBackOfficeLogin();
            });
            await test.step('Validate heading/subtext visibility and non-empty text', async () => {
                await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
                await expect(dashboardPage.getDashboardSubtext()).toBeVisible();
                await expect(dashboardPage.getWelcomeHeading()).toContainText('Welcome back');
            });
        });

        // ========== TC_NO_0062 =====================
        // TC_NO_0062 = Verify sidebar menu links have valid destination paths for admin
        // Priority   = Medium
        // =========================================
        test('TC_NO_0062: Verify sidebar menu links have valid destination paths for admin', async ({ page }) => {
            await test.step('Login as admin and open dashboard', async () => {
                await loginPage.goto();
                await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
                await expect(page).toHaveURL(/\/backoffice\/login-choice/);
                await loginChoicePage.clickBackOfficeLogin();
                await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            });
            await test.step('Validate expected href patterns for major menus', async () => {
                await expect(dashboardPage.getCreateHotelMenu()).toHaveAttribute('href', /\/backoffice\/create-hotel/);
                await expect(dashboardPage.getManageHotelsMenu()).toHaveAttribute('href', /\/backoffice\/manage-hotels/);
                await expect(dashboardPage.getUserManagementMenu()).toHaveAttribute('href', /\/backoffice\/users/);
                await expect(dashboardPage.getManageResellerMenu()).toHaveAttribute('href', /\/backoffice\/manage-resellers/);
                await expect(dashboardPage.getWhiteLabelPartnerMenu()).toHaveAttribute('href', /\/backoffice\/white-labels/);
                await expect(dashboardPage.getViewHotelMenu()).toHaveAttribute('href', /\/backoffice\/view-hotel/);
                await expect(dashboardPage.getManageMediaMenu()).toHaveAttribute('href', /\/backoffice\/manage-media/);
                await expect(dashboardPage.getTaskStatusMenu()).toHaveAttribute('href', /\/backoffice\/task-status/);
            });
        });

        // ========== TC_NO_0063 =====================
        // TC_NO_0063 = Verify restricted user dashboard menu visibility matches access rules
        // Priority   = High
        // =========================================
        test('TC_NO_0063: Verify restricted user dashboard menu visibility matches access rules', async ({ page }) => {
            await test.step('Login as restricted user and open dashboard', async () => {
                await loginPage.goto();
                await loginPage.login(RESTRICTED_EMAIL, RESTRICTED_PASSWORD);
                await expect(page).toHaveURL(/\/backoffice\/login-choice/);
                await loginChoicePage.clickBackOfficeLogin();
                await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            });
            await test.step('Validate restricted-visible menus', async () => {
                await expect(dashboardPage.getManageHotelsMenu()).toBeVisible();
                await expect(dashboardPage.getWhiteLabelPartnerMenu()).toBeVisible();
                await expect(dashboardPage.getViewHotelMenu()).toBeVisible();
                await expect(dashboardPage.getManageMediaMenu()).toBeVisible();
                await expect(dashboardPage.getTaskStatusMenu()).toBeVisible();
            });
            await test.step('Validate restricted-hidden menus', async () => {
                await expect(dashboardPage.getCreateHotelMenu()).not.toBeVisible();
                await expect(dashboardPage.getUserManagementMenu()).not.toBeVisible();
                await expect(dashboardPage.getManageResellerMenu()).not.toBeVisible();
            });
        });
    });
});

