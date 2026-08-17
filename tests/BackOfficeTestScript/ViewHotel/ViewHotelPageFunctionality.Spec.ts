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
            await expect(viewHotelPage.searchInput).toBeVisible();
            await viewHotelPage.searchHotel('hotel');
        });

        await step('Verify at least one matching hotel card is listed', async () => {
            // "results OR no-results" is satisfied by any rendered page — a search returning
            // nothing still passed under the old assertion.
            await expect(viewHotelPage.getHotelCards().first()).toBeVisible();
        });
    });

    // ========== TC_NO_0186 =====================
    // TC_NO_0186 = Verify searching for a non-existent hotel shows no results
    // Priority   = Medium
    // =========================================
    test('TC_NO_0186: Verify searching for a non-existent hotel shows no results', async ({ viewHotelPage }) => {
        await step('Search for a non-existent hotel', async () => {
            await expect(viewHotelPage.searchInput).toBeVisible();
            await viewHotelPage.searchHotel('xyznonexistenthotel99999');
        });

        await step('Verify no hotel cards are shown', async () => {
            await expect(viewHotelPage.getHotelCards()).toHaveCount(0);
        });
    });
});

});
