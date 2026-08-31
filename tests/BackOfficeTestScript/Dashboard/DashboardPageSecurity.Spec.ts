import { test, expect } from '../shared/fixtures';
import { DashboardPage } from '../../../pages/BackOfficePages/Dashboard/DashboardPage';
import { step } from '../../shared/step-logger';

test.describe('Dashboard Page', () => {

test.describe('Dashboard - Security Tests', () => {

    // ========== TC_NO_0053 =====================
    // TC_NO_0053 = Verify that restricted user cannot access admin-only pages via direct URL
    // Priority   = High
    // =========================================
    test('TC_NO_0053: Verify that restricted user cannot access admin-only pages via direct URL', async ({ page, restrictedPage }) => {
        await step('Try to access /backoffice/users directly via URL', async () => {
            await page.goto('/backoffice/users');
        });
        await step('Verify restricted user is denied access or redirected', async () => {
            await expect(page).not.toHaveURL(/\/backoffice\/users$/);
        });
        await step('Try to access /backoffice/create-hotel directly via URL', async () => {
            await page.goto('/backoffice/create-hotel');
        });
        await step('Verify restricted user is denied access or redirected', async () => {
            await expect(page).not.toHaveURL(/\/backoffice\/create-hotel$/);
        });
        await step('Try to access /backoffice/manage-resellers directly via URL', async () => {
            await page.goto('/backoffice/manage-resellers');
        });
        await step('Verify restricted user is denied access or redirected', async () => {
            await expect(page).not.toHaveURL(/\/backoffice\/manage-resellers$/);
        });
    });

    // ========== TC_NO_0054 =====================
    // TC_NO_0054 = Verify that logging out in one tab redirects other tabs to Login page
    // Priority   = Medium
    // Not applicable: the profile hover-card (and its logout button) was intentionally removed
    // from the Back Office Dashboard (confirmed directly, 2026-08-19), so there is no way left
    // to trigger logout from Tab 1 the way this test assumes. Commented out rather than deleted
    // so the TC_NO stays documented and isn't accidentally reused.
    // =========================================
    // test('TC_NO_0054: Verify that logging out in one tab redirects other tabs to Login page', async ({ context, page, adminPage, dashboardPage }) => {
    //     const page2 = await context.newPage();
    //     const dashboardPage2 = new DashboardPage(page2);
    //
    //     await step('Open Tab 2 and navigate to Dashboard', async () => {
    //         await page2.goto('/backoffice/dashboard');
    //         await expect(dashboardPage2.getWelcomeHeading()).toBeVisible();
    //     });
    //
    //     await step('Logout from Tab 1 using profile hover card', async () => {
    //         await page.bringToFront();
    //         await dashboardPage.hoverProfileButton();
    //         await dashboardPage.getProfileLogoutButton().click();
    //     });
    //     await step('Verify Tab 1 is on login page', async () => {
    //         await expect(page).toHaveURL(/\/backoffice\/login/);
    //     });
    //
    //     await step('Switch to Tab 2 and reload', async () => {
    //         await page2.bringToFront();
    //         await page2.reload();
    //     });
    //     await step('Verify Tab 2 is redirected to Login page (session expired)', async () => {
    //         await expect(page2).toHaveURL(/\/login/);
    //     });
    //
    //     await page2.close();
    // });
});

});
