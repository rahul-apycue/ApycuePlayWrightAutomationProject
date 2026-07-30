import { test, expect } from '../shared/fixtures';

test.describe('Manage Reseller Page', () => {

test.describe('Manage Reseller - Navigation Tests', () => {

    // ========== TC_NO_0384 =====================
    // TC_NO_0384 = Verify dashboard menu navigates to Manage Reseller page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0384: Verify dashboard menu navigates to Manage Reseller page', async ({ page, manageResellerPage }) => {
        await expect(page).toHaveURL(/\/backoffice\/manage-resellers/);
        await expect(manageResellerPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0385 =====================
    // TC_NO_0385 = Verify browser back and forward keep route stable for Manage Reseller
    // Priority   = Medium
    // =========================================
    test('TC_NO_0385: Verify browser back and forward keep route stable for Manage Reseller', async ({ page, manageResellerPage }) => {
        await page.goBack();
        await expect(page).toHaveURL(/\/backoffice\//);
        await page.goForward();
        await expect(page).toHaveURL(/\/backoffice\/manage-resellers/);
    });

    // ========== TC_NO_0386 =====================
    // TC_NO_0386 = Verify refresh keeps authenticated user on Manage Reseller page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0386: Verify refresh keeps authenticated user on Manage Reseller page', async ({ page, manageResellerPage }) => {
        await page.reload();
        await expect(page).toHaveURL(/\/backoffice\/manage-resellers/);
        await expect(manageResellerPage.getPageHeading()).toBeVisible();
    });
});

});
