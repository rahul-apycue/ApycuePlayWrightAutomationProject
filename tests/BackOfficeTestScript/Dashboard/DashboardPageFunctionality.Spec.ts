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

test.describe('Dashboard - Functional Tests', () => {

    test.beforeEach(async ({ page }) => {
        await test.step('Login as admin and navigate to Dashboard', async () => {
            await loginPage.goto();
            await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
            await expect(page).toHaveURL(/\/backoffice\/login-choice/);
            await loginChoicePage.clickBackOfficeLogin();
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        });
    });

    // ========== TC_NO_0051 =====================
    // TC_NO_0051 = Verify that clicking
    // Priority   = Medium
    // =========================================
    test('TC_NO_0051: Verify that clicking "User Management" menu redirects to /backoffice/users', async ({ page }) => {
        await test.step('Click "User Management" menu item', async () => {
            await dashboardPage.getUserManagementMenu().click();
        });
        await test.step('Verify URL changes to /backoffice/users', async () => {
            await expect(page).toHaveURL(/\/backoffice\/users/);
        });
    });

    // ========== TC_NO_0055 =====================
    // TC_NO_0055 = Verify that clicking
    // Priority   = Medium
    // =========================================
    test('TC_NO_0055: Verify that clicking "Create Hotel" menu redirects to /backoffice/create-hotel', async ({ page }) => {
        await test.step('Click "Create Hotel" menu item', async () => {
            await dashboardPage.clickCreateHotel();
        });
        await test.step('Verify URL changes to /backoffice/create-hotel', async () => {
            await expect(page).toHaveURL(/\/backoffice\/create-hotel/);
        });
    });

    // ========== TC_NO_0056 =====================
    // TC_NO_0056 = Verify that clicking
    // Priority   = Medium
    // =========================================
    test('TC_NO_0056: Verify that clicking "Manage Hotels" menu redirects to /backoffice/manage-hotels', async ({ page }) => {
        await test.step('Click "Manage Hotels" menu item', async () => {
            await dashboardPage.getManageHotelsMenu().click();
        });
        await test.step('Verify URL changes to /backoffice/manage-hotels', async () => {
            await expect(page).toHaveURL(/\/backoffice\/manage-hotels/);
        });
    });

    // ========== TC_NO_0057 =====================
    // TC_NO_0057 = Verify that clicking
    // Priority   = Medium
    // =========================================
    test('TC_NO_0057: Verify that clicking "Manage Reseller" menu redirects to /backoffice/manage-resellers', async ({ page }) => {
        await test.step('Click "Manage Reseller" menu item', async () => {
            await dashboardPage.getManageResellerMenu().click();
        });
        await test.step('Verify URL changes to /backoffice/manage-resellers', async () => {
            await expect(page).toHaveURL(/\/backoffice\/manage-resellers/);
        });
    });

    // ========== TC_NO_0058 =====================
    // TC_NO_0058 = Verify that clicking
    // Priority   = Medium
    // =========================================
    test('TC_NO_0058: Verify that clicking "View Hotel" menu redirects to /backoffice/view-hotel', async ({ page }) => {
        await test.step('Click "View Hotel" menu item', async () => {
            await dashboardPage.getViewHotelMenu().click();
        });
        await test.step('Verify URL changes to /backoffice/view-hotel', async () => {
            await expect(page).toHaveURL(/\/backoffice\/view-hotel/);
        });
    });

    // ========== TC_NO_0059 =====================
    // TC_NO_0059 = Verify that clicking
    // Priority   = Medium
    // =========================================
    test('TC_NO_0059: Verify that clicking "Manage Media" menu redirects to /backoffice/manage-media', async ({ page }) => {
        await test.step('Click "Manage Media" menu item', async () => {
            await dashboardPage.getManageMediaMenu().click();
        });
        await test.step('Verify URL changes to /backoffice/manage-media', async () => {
            await expect(page).toHaveURL(/\/backoffice\/manage-media/);
        });
    });

    // ========== TC_NO_0060 =====================
    // TC_NO_0060 = Verify that clicking
    // Priority   = Medium
    // =========================================
    test('TC_NO_0060: Verify that clicking "Task Status" menu redirects to /backoffice/task-status', async ({ page }) => {
        await test.step('Click "Task Status" menu item', async () => {
            await dashboardPage.getTaskStatusMenu().click();
        });
        await test.step('Verify URL changes to /backoffice/task-status', async () => {
            await expect(page).toHaveURL(/\/backoffice\/task-status/);
        });
    });

    // ========== TC_NO_0596 =====================
    // TC_NO_0596 = Verify that clicking "White Label Partner" menu redirects to /backoffice/white-labels
    // Priority   = Medium
    // The only sidebar menu missing from this navigation set — every other menu item
    // (User Management, Create Hotel, Manage Hotels, Manage Reseller, View Hotel, Manage
    // Media, Task Status) already has one.
    // =========================================
    test('TC_NO_0596: Verify that clicking "White Label Partner" menu redirects to /backoffice/white-labels', async ({ page }) => {
        await test.step('Click "White Label Partner" menu item', async () => {
            await dashboardPage.getWhiteLabelPartnerMenu().click();
        });
        await test.step('Verify URL changes to /backoffice/white-labels', async () => {
            await expect(page).toHaveURL(/\/backoffice\/white-labels/);
        });
    });

    // ========== TC_NO_0052 =====================
    // TC_NO_0052 = Verify that browser back/forward buttons work correctly on the Dashboard
    // Priority   = Medium
    // =========================================
    test('TC_NO_0052: Verify that browser back/forward buttons work correctly on the Dashboard', async ({ page }) => {
        await test.step('Click "User Management" to navigate away from dashboard', async () => {
            await dashboardPage.getUserManagementMenu().click();
        });
        await test.step('Verify URL is /backoffice/users', async () => {
            await expect(page).toHaveURL(/\/backoffice\/users/);
        });
        await test.step('Click browser back button', async () => {
            await page.goBack();
        });
        await test.step('Verify user is returned to Dashboard without re-login', async () => {
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        });
        await test.step('Click browser forward button', async () => {
            await page.goForward();
        });
        await test.step('Verify user navigates forward to User Management without re-login', async () => {
            await expect(page).toHaveURL(/\/backoffice\/users/);
        });
    });
});

});

