import { test } from '../shared/fixtures';
import { standardNavigationAssertions } from '../shared/standard-navigation';

const nav = standardNavigationAssertions(/\/backoffice\/view-hotel/);

test.describe('View Hotel Page', () => {

test.describe('View Hotel - Navigation Tests', () => {

    // ========== TC_NO_0400 =====================
    // TC_NO_0400 = Verify dashboard View Hotel menu navigates to /backoffice/view-hotel
    // Priority   = Medium
    // =========================================
    test('TC_NO_0400: Verify dashboard View Hotel menu navigates to /backoffice/view-hotel', async ({ page, viewHotelPage }) => {
        await nav.assertNavigated(page, viewHotelPage);
    });

    // ========== TC_NO_0401 =====================
    // TC_NO_0401 = Verify browser back and forward keep View Hotel route stable
    // Priority   = Medium
    // =========================================
    test('TC_NO_0401: Verify browser back and forward keep View Hotel route stable', async ({ page, viewHotelPage }) => {
        void viewHotelPage;
        await nav.assertBackForwardStable(page);
    });

    // ========== TC_NO_0402 =====================
    // TC_NO_0402 = Verify refresh keeps authenticated user on View Hotel page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0402: Verify refresh keeps authenticated user on View Hotel page', async ({ page, viewHotelPage }) => {
        await nav.assertRefreshStable(page, viewHotelPage);
    });
});

});
