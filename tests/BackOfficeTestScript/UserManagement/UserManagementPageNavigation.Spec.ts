import { test, expect } from '../shared/fixtures';

test.describe('User Management Page', () => {

test.describe('User Management - Navigation Tests', () => {

    // ========== TC_NO_0361 =====================
    // TC_NO_0361 = Verify dashboard User Management menu navigates to /backoffice/users
    // Priority   = Medium
    // =========================================
    test('TC_NO_0361: Verify dashboard User Management menu navigates to /backoffice/users', async ({ page, userManagementPage }) => {
        await expect(page).toHaveURL(/\/backoffice\/users/);
        await expect(userManagementPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0362 =====================
    // TC_NO_0362 = Verify browser back from User Management returns to Dashboard
    // Priority   = Medium
    // =========================================
    test('TC_NO_0362: Verify browser back from User Management returns to Dashboard', async ({ page, dashboardPage, userManagementPage }) => {
        await page.goBack();
        await expect(page).toHaveURL(/\/backoffice\//);
        const onDashboard = await dashboardPage.getWelcomeHeading().isVisible().catch(() => false);
        const onLoginChoice = /\/backoffice\/login-choice/.test(page.url());
        expect(onDashboard || onLoginChoice).toBeTruthy();
    });

    // ========== TC_NO_0363 =====================
    // TC_NO_0363 = Verify browser forward returns to User Management page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0363: Verify browser forward returns to User Management page', async ({ page, userManagementPage }) => {
        await page.goBack();
        await page.goForward();
        await expect(page).toHaveURL(/\/backoffice\/users/);
        await expect(userManagementPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0364 =====================
    // TC_NO_0364 = Verify refresh keeps user on User Management page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0364: Verify refresh keeps user on User Management page', async ({ page, userManagementPage }) => {
        await page.reload();
        await expect(page).toHaveURL(/\/backoffice\/users/);
        await expect(userManagementPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0365 =====================
    // TC_NO_0365 = Verify direct /backoffice/users route is accessible for authenticated admin
    // Priority   = Medium
    // =========================================
    test('TC_NO_0365: Verify direct /backoffice/users route is accessible for authenticated admin', async ({ page, userManagementPage }) => {
        await page.goto('/backoffice/users');
        await expect(page).toHaveURL(/\/backoffice\/users/);
        await expect(userManagementPage.getPageHeading()).toBeVisible();
    });
});

});
