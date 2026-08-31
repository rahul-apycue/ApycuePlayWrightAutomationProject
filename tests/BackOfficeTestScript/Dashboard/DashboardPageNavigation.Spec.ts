import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('Dashboard Page', () => {

    test.describe('Dashboard - Navigation Tests', () => {

        // ========== TC_NO_0064 =====================
        // TC_NO_0064 = Verify dashboard back button navigates to Select Login Type page
        // Priority   = Medium
        // =========================================
        test('TC_NO_0064: Verify dashboard back button navigates to Select Login Type page', async ({ page, adminPage, dashboardPage, loginChoicePage }) => {
            await step('Click dashboard back button', async () => {
                await dashboardPage.clickBackButton();
            });
            await step('Verify route returns to login-choice page', async () => {
                await expect(page).toHaveURL(/\/backoffice\/login-choice/);
                await expect(loginChoicePage.pageHeading).toBeVisible();
            });
        });

        // ========== TC_NO_0065 =====================
        // TC_NO_0065 = Verify direct dashboard URL access works for authenticated user
        // Priority   = Medium
        // =========================================
        test('TC_NO_0065: Verify direct dashboard URL access works for authenticated user', async ({ page, adminPage, dashboardPage }) => {
            await step('Open dashboard URL directly after login', async () => {
                await page.goto('/backoffice/dashboard');
            });
            await step('Verify dashboard heading remains visible', async () => {
                await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            });
        });

        // ========== TC_NO_0066 =====================
        // TC_NO_0066 = Verify browser refresh keeps user on authenticated dashboard
        // Priority   = Medium
        // =========================================
        test('TC_NO_0066: Verify browser refresh keeps user on authenticated dashboard', async ({ page, adminPage, dashboardPage }) => {
            await step('Refresh dashboard page', async () => {
                await page.reload();
            });
            await step('Verify dashboard still visible after refresh', async () => {
                await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            });
        });

        // ========== TC_NO_0067 =====================
        // TC_NO_0067 = Verify profile logout redirects user to login page
        // Priority   = High
        // Not applicable: the profile hover-card (and its logout button) was intentionally
        // removed from the Back Office Dashboard (confirmed directly, 2026-08-19). Commented
        // out rather than deleted so the TC_NO stays documented and isn't accidentally reused.
        // =========================================
        // test('TC_NO_0067: Verify profile logout redirects user to login page', async ({ page, adminPage, dashboardPage, loginPage }) => {
        //     await step('Open profile hover card and click logout', async () => {
        //         await dashboardPage.hoverProfileButton();
        //         await dashboardPage.getProfileLogoutButton().click();
        //     });
        //     await step('Verify user lands on login page', async () => {
        //         await expect(page).toHaveURL(/\/backoffice\/login/);
        //         await expect(loginPage.pageHeading).toBeVisible();
        //     });
        // });

        // ========== TC_NO_0068 =====================
        // TC_NO_0068 = Verify browser back/forward navigation preserves authenticated route transitions
        // Priority   = Medium
        // =========================================
        test('TC_NO_0068: Verify browser back/forward navigation preserves authenticated route transitions', async ({ page, adminPage, dashboardPage }) => {
            await step('Navigate to User Management from dashboard', async () => {
                await dashboardPage.getUserManagementMenu().click();
                await expect(page).toHaveURL(/\/backoffice\/users/);
            });
            await step('Navigate back to dashboard', async () => {
                await page.goBack();
                await expect(dashboardPage.getWelcomeHeading()).toBeVisible();
            });
            await step('Navigate forward again to User Management', async () => {
                await page.goForward();
                await expect(page).toHaveURL(/\/backoffice\/users/);
            });
        });
    });
});
