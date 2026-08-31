import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('Dashboard Page', () => {

test.describe('Dashboard - Functional Tests', () => {

    // ========== TC_NO_0051 =====================
    // TC_NO_0051 = Verify that clicking
    // Priority   = Medium
    // =========================================
    test('TC_NO_0051: Verify that clicking "User Management" menu redirects to /backoffice/users', async ({ page, adminPage, dashboardPage }) => {
        await step('Click "User Management" menu item', async () => {
            await dashboardPage.getUserManagementMenu().click();
        });
        await step('Verify URL changes to /backoffice/users', async () => {
            await expect(page).toHaveURL(/\/backoffice\/users/);
        });
    });

    // ========== TC_NO_0055 =====================
    // TC_NO_0055 = Verify that clicking
    // Priority   = Medium
    // =========================================
    test('TC_NO_0055: Verify that clicking "Create Hotel" menu redirects to /backoffice/create-hotel', async ({ page, adminPage, dashboardPage }) => {
        await step('Click "Create Hotel" menu item', async () => {
            await dashboardPage.clickCreateHotel();
        });
        await step('Verify URL changes to /backoffice/create-hotel', async () => {
            await expect(page).toHaveURL(/\/backoffice\/create-hotel/);
        });
    });

    // ========== TC_NO_0056 =====================
    // TC_NO_0056 = Verify that clicking
    // Priority   = Medium
    // =========================================
    test('TC_NO_0056: Verify that clicking "Manage Hotels" menu redirects to /backoffice/manage-hotels', async ({ page, adminPage, dashboardPage }) => {
        await step('Click "Manage Hotels" menu item', async () => {
            await dashboardPage.getManageHotelsMenu().click();
        });
        await step('Verify URL changes to /backoffice/manage-hotels', async () => {
            await expect(page).toHaveURL(/\/backoffice\/manage-hotels/);
        });
    });

    // ========== TC_NO_0057 =====================
    // TC_NO_0057 = Verify that clicking
    // Priority   = Medium
    // =========================================
    test('TC_NO_0057: Verify that clicking "Manage Reseller" menu redirects to /backoffice/manage-resellers', async ({ page, adminPage, dashboardPage }) => {
        await step('Click "Manage Reseller" menu item', async () => {
            await dashboardPage.getManageResellerMenu().click();
        });
        await step('Verify URL changes to /backoffice/manage-resellers', async () => {
            await expect(page).toHaveURL(/\/backoffice\/manage-resellers/);
        });
    });

    // ========== TC_NO_0058 =====================
    // TC_NO_0058 = Verify that clicking
    // Priority   = Medium
    // =========================================
    test('TC_NO_0058: Verify that clicking "View Hotel" menu redirects to /backoffice/view-hotel', async ({ page, adminPage, dashboardPage }) => {
        await step('Click "View Hotel" menu item', async () => {
            await dashboardPage.getViewHotelMenu().click();
        });
        await step('Verify URL changes to /backoffice/view-hotel', async () => {
            await expect(page).toHaveURL(/\/backoffice\/view-hotel/);
        });
    });

    // ========== TC_NO_0059 =====================
    // TC_NO_0059 = Verify that clicking
    // Priority   = Medium
    // =========================================
    test('TC_NO_0059: Verify that clicking "Manage Media" menu redirects to /backoffice/manage-media', async ({ page, adminPage, dashboardPage }) => {
        await step('Click "Manage Media" menu item', async () => {
            await dashboardPage.getManageMediaMenu().click();
        });
        await step('Verify URL changes to /backoffice/manage-media', async () => {
            await expect(page).toHaveURL(/\/backoffice\/manage-media/);
        });
    });

    // ========== TC_NO_0060 =====================
    // TC_NO_0060 = Verify that clicking
    // Priority   = Medium
    // =========================================
    test('TC_NO_0060: Verify that clicking "Task Status" menu redirects to /backoffice/task-status', async ({ page, adminPage, dashboardPage }) => {
        await step('Click "Task Status" menu item', async () => {
            await dashboardPage.getTaskStatusMenu().click();
        });
        await step('Verify URL changes to /backoffice/task-status', async () => {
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
    test('TC_NO_0596: Verify that clicking "White Label Partner" menu redirects to /backoffice/white-labels', async ({ page, adminPage, dashboardPage }) => {
        await step('Click "White Label Partner" menu item', async () => {
            await dashboardPage.getWhiteLabelPartnerMenu().click();
        });
        await step('Verify URL changes to /backoffice/white-labels', async () => {
            await expect(page).toHaveURL(/\/backoffice\/white-labels/);
        });
    });

    // ========== TC_NO_0052 =====================
    // TC_NO_0052 = Verify that browser back/forward buttons work correctly on the Dashboard
    // Priority   = Medium
    // =========================================
    test('TC_NO_0052: Verify that browser back/forward buttons work correctly on the Dashboard', async ({ page, adminPage, dashboardPage }) => {
        await step('Click "User Management" to navigate away from dashboard', async () => {
            await dashboardPage.getUserManagementMenu().click();
        });
        await step('Verify URL is /backoffice/users', async () => {
            await expect(page).toHaveURL(/\/backoffice\/users/);
        });
        await step('Click browser back button', async () => {
            await page.goBack();
        });
        await step('Verify user is returned to Dashboard without re-login', async () => {
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        });
        await step('Click browser forward button', async () => {
            await page.goForward();
        });
        await step('Verify user navigates forward to User Management without re-login', async () => {
            await expect(page).toHaveURL(/\/backoffice\/users/);
        });
    });
});

});
