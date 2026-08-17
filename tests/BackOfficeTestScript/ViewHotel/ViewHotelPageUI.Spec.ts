import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('View Hotel Page', () => {

test.describe('View Hotel - UI Tests', () => {

    // ========== TC_NO_0181 =====================
    // TC_NO_0181 = Verify View Hotel page loads with correct heading
    // Priority   = Medium
    // =========================================
    test('TC_NO_0181: Verify View Hotel page loads with correct heading', async ({ viewHotelPage }) => {
        await step('Verify "View Hotel" heading is visible', async () => {
            await expect(viewHotelPage.pageHeading).toBeVisible();
        });
    });

    // ========== TC_NO_0182 =====================
    // TC_NO_0182 = Verify View Hotel page URL is correct
    // Priority   = Medium
    // =========================================
    test('TC_NO_0182: Verify View Hotel page URL is correct', async ({ page, viewHotelPage }) => {
        await step('Verify URL is /backoffice/view-hotel', async () => {
            await expect(page).toHaveURL(/\/backoffice\/view-hotel/);
        });
    });

    // ========== TC_NO_0183 =====================
    // TC_NO_0183 = Verify View Hotel page displays hotel list or empty state
    // Priority   = Medium
    // =========================================
    test('TC_NO_0183: Verify View Hotel page displays hotel list or empty state', async ({ viewHotelPage }) => {
        await step('Verify hotel list or empty state is displayed', async () => {
            // A genuine either/or, asserted as a union rather than "...or the heading is visible",
            // which the fixture's own navigation already guarantees and can never fail.
            await expect(
                viewHotelPage.hotelList.or(viewHotelPage.noResultsMessage).first(),
            ).toBeVisible();
        });
    });

    // ========== TC_NO_0184 =====================
    // TC_NO_0184 = Verify search input is visible on View Hotel page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0184: Verify search input is visible on View Hotel page', async ({ viewHotelPage }) => {
        await step('Verify search input is present on the page', async () => {
            // Previously asserted `hasSearch !== undefined` — always true regardless of the page.
            await expect(viewHotelPage.searchInput).toBeVisible();
        });
    });
});

});
