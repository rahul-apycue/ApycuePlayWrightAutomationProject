import { test, expect } from '../shared/fixtures';

test.describe('Manage Hotels Page', () => {

test.describe('Manage Hotels - Navigation Tests', () => {

    // ========== TC_NO_0579 =====================
    // TC_NO_0579 = Verify dashboard menu navigates to Manage Hotels page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0579: Verify dashboard menu navigates to Manage Hotels page', async ({ page, manageHotelsPage }) => {
        await expect(page).toHaveURL(/\/backoffice\/manage-hotels/);
        await expect(manageHotelsPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0580 =====================
    // TC_NO_0580 = Verify browser back and forward keep route stable for Manage Hotels
    // Priority   = Medium
    // =========================================
    test('TC_NO_0580: Verify browser back and forward keep route stable for Manage Hotels', async ({ page, manageHotelsPage }) => {
        await page.goBack();
        await expect(page).toHaveURL(/\/backoffice\//);
        await page.goForward();
        await expect(page).toHaveURL(/\/backoffice\/manage-hotels/);
    });

    // ========== TC_NO_0581 =====================
    // TC_NO_0581 = Verify refresh keeps authenticated user on Manage Hotels page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0581: Verify refresh keeps authenticated user on Manage Hotels page', async ({ page, manageHotelsPage }) => {
        await page.reload();
        await expect(page).toHaveURL(/\/backoffice\/manage-hotels/);
        await expect(manageHotelsPage.getPageHeading()).toBeVisible();
    });
});

});
