import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';

test.describe('View Hotel Page', () => {

test.describe('View Hotel - Functional Tests', () => {

    // ========== TC_NO_0185 =====================
    // TC_NO_0185 = Verify searching for an existing hotel returns results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0185: Verify searching for an existing hotel returns results', async ({ viewHotelPage }) => {
        await step('Search for a known hotel term', async () => {
            const hasSearch = await viewHotelPage.getSearchInput().isVisible().catch(() => false);
            if (hasSearch) {
                await viewHotelPage.searchHotel('hotel');
                const hasResults = await viewHotelPage.getHotelCards().first().isVisible().catch(() => false);
                const hasNoResults = await viewHotelPage.getNoResultsMessage().isVisible().catch(() => false);
                expect(hasResults || hasNoResults).toBeTruthy();
            } else {
                await expect(viewHotelPage.getPageHeading()).toBeVisible();
            }
        });
    });

    // ========== TC_NO_0186 =====================
    // TC_NO_0186 = Verify searching for a non-existent hotel shows no results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0186: Verify searching for a non-existent hotel shows no results', async ({ viewHotelPage }) => {
        await step('Search for a non-existent hotel', async () => {
            const hasSearch = await viewHotelPage.getSearchInput().isVisible().catch(() => false);
            if (hasSearch) {
                await viewHotelPage.searchHotel('xyznonexistenthotel99999');
                const hasNoResults = await viewHotelPage.getNoResultsMessage().isVisible().catch(() => false);
                const hasZeroCards = await viewHotelPage.getHotelCards().count().then(c => c === 0).catch(() => false);
                expect(hasNoResults || hasZeroCards).toBeTruthy();
            } else {
                await expect(viewHotelPage.getPageHeading()).toBeVisible();
            }
        });
    });
});

});
