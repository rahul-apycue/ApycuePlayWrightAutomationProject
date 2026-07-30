import { test, expect } from '../shared/fixtures';

test.describe('Manage Media Page', () => {

test.describe('Manage Media - Navigation Tests', () => {

    // ========== TC_NO_0412 =====================
    // TC_NO_0412 = Verify dashboard Manage Media menu navigates to /backoffice/manage-media
    // Priority   = Medium
    // =========================================
    test('TC_NO_0412: Verify dashboard Manage Media menu navigates to /backoffice/manage-media', async ({ page, manageMediaPage }) => {
        await expect(page).toHaveURL(/\/backoffice\/manage-media/);
        await expect(manageMediaPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0413 =====================
    // TC_NO_0413 = Verify browser back and forward keep Manage Media route stable
    // Priority   = Medium
    // =========================================
    test('TC_NO_0413: Verify browser back and forward keep Manage Media route stable', async ({ page, manageMediaPage }) => {
        await page.goBack();
        await expect(page).toHaveURL(/\/backoffice\//);
        await page.goForward();
        await expect(page).toHaveURL(/\/backoffice\/manage-media/);
    });

    // ========== TC_NO_0414 =====================
    // TC_NO_0414 = Verify refresh keeps authenticated user on Manage Media page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0414: Verify refresh keeps authenticated user on Manage Media page', async ({ page, manageMediaPage }) => {
        await page.reload();
        await manageMediaPage.waitForPageContent(25000);
        await expect(page).toHaveURL(/\/backoffice\/manage-media/);
        await expect(manageMediaPage.getPageHeading()).toBeVisible();
    });
});

});
