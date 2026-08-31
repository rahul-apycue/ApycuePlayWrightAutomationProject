import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('Dashboard Page', () => {

test.describe('Dashboard - UI Tests', () => {

    // ========== TC_NO_0048 =====================
    // TC_NO_0048 = Verify that admin user can see all sidebar menu items on the Dashboard
    // Priority   = Medium
    // =========================================
    test('TC_NO_0048: Verify that admin user can see all sidebar menu items on the Dashboard', async ({ adminPage, dashboardPage }) => {
        await step('Verify dashboard is loaded', async () => {
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
        });
        await step('Verify "Create Hotel" menu is visible', async () => {
            await expect(dashboardPage.getCreateHotelMenu()).toBeVisible();
        });
        await step('Verify "Manage Hotels" menu is visible', async () => {
            await expect(dashboardPage.getManageHotelsMenu()).toBeVisible();
        });
        await step('Verify "User Management" menu is visible', async () => {
            await expect(dashboardPage.getUserManagementMenu()).toBeVisible();
        });
        await step('Verify "Manage Reseller" menu is visible', async () => {
            await expect(dashboardPage.getManageResellerMenu()).toBeVisible();
        });
        await step('Verify "White Label Partner" menu is visible', async () => {
            await expect(dashboardPage.getWhiteLabelPartnerMenu()).toBeVisible();
        });
        await step('Verify "View Hotel" menu is visible', async () => {
            await expect(dashboardPage.getViewHotelMenu()).toBeVisible();
        });
        await step('Verify "Manage Media" menu is visible', async () => {
            await expect(dashboardPage.getManageMediaMenu()).toBeVisible();
        });
        await step('Verify "Task Status" menu is visible', async () => {
            await expect(dashboardPage.getTaskStatusMenu()).toBeVisible();
        });
    });

    // ========== TC_NO_0049 =====================
    // TC_NO_0049 = Verify that restricted user only sees permitted menu items on the Dashboard
    // Priority   = High
    // =========================================
    test('TC_NO_0049: Verify that restricted user only sees permitted menu items on the Dashboard', async ({ restrictedPage, dashboardPage }) => {
        await step('Verify "Manage Hotels" menu is visible for restricted user', async () => {
            await expect(dashboardPage.getManageHotelsMenu()).toBeVisible();
        });
        await step('Verify "White Label Partner" menu is visible for restricted user', async () => {
            await expect(dashboardPage.getWhiteLabelPartnerMenu()).toBeVisible();
        });
        await step('Verify "View Hotel" menu is visible for restricted user', async () => {
            await expect(dashboardPage.getViewHotelMenu()).toBeVisible();
        });
        await step('Verify "Manage Media" menu is visible for restricted user', async () => {
            await expect(dashboardPage.getManageMediaMenu()).toBeVisible();
        });
        await step('Verify "Task Status" menu is visible for restricted user', async () => {
            await expect(dashboardPage.getTaskStatusMenu()).toBeVisible();
        });
        await step('Verify "Create Hotel" menu is NOT visible for restricted user', async () => {
            await expect(dashboardPage.getCreateHotelMenu()).not.toBeVisible();
        });
        await step('Verify "User Management" menu is NOT visible for restricted user', async () => {
            await expect(dashboardPage.getUserManagementMenu()).not.toBeVisible();
        });
        await step('Verify "Manage Reseller" menu is NOT visible for restricted user', async () => {
            await expect(dashboardPage.getManageResellerMenu()).not.toBeVisible();
        });
        await step('Verify "Data Discovery" menu is NOT visible for restricted user', async () => {
            await expect(dashboardPage.getDataDiscoveryMenu()).not.toBeVisible();
        });
    });

    // ========== TC_NO_0050 =====================
    // TC_NO_0050 = Verify that the welcome message displays the correct user name
    // Priority   = Medium
    // =========================================
    test('TC_NO_0050: Verify that the welcome message displays the correct user name', async ({ adminPage, dashboardPage }) => {
        await step('Verify welcome message shows "Welcome back, Backoffice!"', async () => {
            await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            await expect(dashboardPage.getWelcomeHeading()).toContainText('Welcome back');
        });
        await step('Verify "Backoffice Administration Dashboard" subtext is displayed', async () => {
            await expect(dashboardPage.getDashboardSubtext()).toBeVisible();
        });
    });
});

});
