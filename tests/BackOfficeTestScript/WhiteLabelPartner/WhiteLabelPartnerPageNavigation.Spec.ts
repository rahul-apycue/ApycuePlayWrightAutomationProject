import { test, expect } from '../shared/fixtures';

test.describe('White Label Partner Page', () => {

test.describe('White Label Partner - Navigation Tests', () => {

    // ========== TC_NO_0394 =====================
    // TC_NO_0394 = Verify dashboard menu navigates to White Label Partner page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0394: Verify dashboard menu navigates to White Label Partner page', async ({ page, whiteLabelPartnerPage }) => {
        await expect(page).toHaveURL(/\/backoffice\/white-label|\/backoffice\/white-labels|\/backoffice\/white-label-partner/);
        await expect(whiteLabelPartnerPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0395 =====================
    // TC_NO_0395 = Verify browser back and forward keep route stable for White Label Partner
    // Priority   = Medium
    // =========================================
    test('TC_NO_0395: Verify browser back and forward keep route stable for White Label Partner', async ({ page, whiteLabelPartnerPage }) => {
        await page.goBack();
        await expect(page).toHaveURL(/\/backoffice\//);
        await page.goForward();
        await expect(page).toHaveURL(/\/backoffice\/white-label|\/backoffice\/white-labels|\/backoffice\/white-label-partner/);
    });

    // ========== TC_NO_0396 =====================
    // TC_NO_0396 = Verify refresh keeps authenticated user on White Label Partner page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0396: Verify refresh keeps authenticated user on White Label Partner page', async ({ page, whiteLabelPartnerPage }) => {
        await page.reload();
        await expect(page).toHaveURL(/\/backoffice\/white-label|\/backoffice\/white-labels|\/backoffice\/white-label-partner/);
        await expect(whiteLabelPartnerPage.getPageHeading()).toBeVisible();
    });
});

});
