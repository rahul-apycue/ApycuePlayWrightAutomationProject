import { test, expect } from '../shared/fixtures';

test.describe('View Hotel Page', () => {

test.describe('View Hotel - Navigation Tests', () => {

    // ========== TC_NO_0400 =====================
    // TC_NO_0400 = Verify dashboard View Hotel menu navigates to /backoffice/view-hotel
    // Priority   = Medium
    // =========================================
    test('TC_NO_0400: Verify dashboard View Hotel menu navigates to /backoffice/view-hotel', async ({ page, viewHotelPage }) => {
        await expect(page).toHaveURL(/\/backoffice\/view-hotel/);
        await expect(viewHotelPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0401 =====================
    // TC_NO_0401 = Verify browser back and forward keep View Hotel route stable
    // Priority   = Medium
    // =========================================
    test('TC_NO_0401: Verify browser back and forward keep View Hotel route stable', async ({ page, viewHotelPage }) => {
        await page.goBack();
        await expect(page).toHaveURL(/\/backoffice\//);
        await page.goForward();
        await expect(page).toHaveURL(/\/backoffice\/view-hotel/);
    });

    // ========== TC_NO_0402 =====================
    // TC_NO_0402 = Verify refresh keeps authenticated user on View Hotel page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0402: Verify refresh keeps authenticated user on View Hotel page', async ({ page, viewHotelPage }) => {
        await page.reload();
        await expect(page).toHaveURL(/\/backoffice\/view-hotel/);
        await expect(viewHotelPage.getPageHeading()).toBeVisible();
    });
});

});
