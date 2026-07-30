import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('Dashboard Page', () => {

    test.describe('Dashboard - Validation Tests', () => {

        // ========== TC_NO_0061 =====================
        // TC_NO_0061 = Verify dashboard welcome text and subtitle render correctly for admin
        // Priority   = Medium
        // =========================================
        test('TC_NO_0061: Verify dashboard welcome text and subtitle render correctly for admin', async ({ adminPage, dashboardPage }) => {
            await step('Validate heading/subtext visibility and non-empty text', async () => {
                await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
                await expect(dashboardPage.getDashboardSubtext()).toBeVisible();
                await expect(dashboardPage.getWelcomeHeading()).toContainText('Welcome back');
            });
        });

        // ========== TC_NO_0062 =====================
        // TC_NO_0062 = Verify sidebar menu links have valid destination paths for admin
        // Priority   = Medium
        // =========================================
        test('TC_NO_0062: Verify sidebar menu links have valid destination paths for admin', async ({ adminPage, dashboardPage }) => {
            await step('Validate expected href patterns for major menus', async () => {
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
        test('TC_NO_0063: Verify restricted user dashboard menu visibility matches access rules', async ({ restrictedPage, dashboardPage }) => {
            await step('Validate restricted-visible menus', async () => {
                await expect(dashboardPage.getManageHotelsMenu()).toBeVisible();
                await expect(dashboardPage.getWhiteLabelPartnerMenu()).toBeVisible();
                await expect(dashboardPage.getViewHotelMenu()).toBeVisible();
                await expect(dashboardPage.getManageMediaMenu()).toBeVisible();
                await expect(dashboardPage.getTaskStatusMenu()).toBeVisible();
            });
            await step('Validate restricted-hidden menus', async () => {
                await expect(dashboardPage.getCreateHotelMenu()).not.toBeVisible();
                await expect(dashboardPage.getUserManagementMenu()).not.toBeVisible();
                await expect(dashboardPage.getManageResellerMenu()).not.toBeVisible();
            });
        });
    });
});
