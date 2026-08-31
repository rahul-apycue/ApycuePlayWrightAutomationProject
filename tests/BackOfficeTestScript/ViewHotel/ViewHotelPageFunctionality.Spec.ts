import { test, expect } from '../shared/fixtures';
import { step } from '../../shared/step-logger';
import { settleAfterSearch } from '../../../pages/shared/wait-utils';

test.describe('View Hotel Page', () => {

test.describe('View Hotel - Functional Tests', () => {

    // ========== TC_NO_0185 =====================
    // TC_NO_0185 = Verify searching for an existing hotel returns results
    // Priority   = Medium
    // Rewritten 2026-08-19: View Hotel has no search input — only a filter panel (confirmed
    // directly by the user). "Find hotels" here means filtering, so this now filters by
    // Status=Active, which is confirmed live to be a real, non-empty subset (100 of 159 total
    // hotels) rather than the vacuous "results OR no-results" the old search-based version had.
    // =========================================
    test('TC_NO_0185: Verify filtering by Status=Active returns results', async ({ page, viewHotelPage }) => {
        await step('Filter by Status = Active', async () => {
            await viewHotelPage.waitForListContent(25000);
            await viewHotelPage.selectFilterOption(viewHotelPage.getStatusFilterCombobox(), /^Active$/i);
            await settleAfterSearch(page, viewHotelPage.getHotelRows());
        });

        await step('Verify at least one matching hotel row is listed', async () => {
            await expect(viewHotelPage.getHotelRows().first()).toBeVisible();
        });
    });

    // ========== TC_NO_0186 =====================
    // TC_NO_0186 = Verify searching for a non-existent hotel shows no results
    // Priority   = Medium
    // Rewritten 2026-08-19: View Hotel has no search input — only a filter panel (confirmed
    // directly by the user). Filtered by a real Reseller confirmed live to have zero hotels
    // assigned ("QA Reseller 653085"), which reliably produces a genuine empty table and shows
    // the real "no results" message — verified directly, not guessed.
    // =========================================
    test('TC_NO_0186: Verify filtering by a Reseller with no hotels shows no results', async ({ page, viewHotelPage }) => {
        await step('Filter by a Reseller known to have zero hotels', async () => {
            await viewHotelPage.waitForListContent(25000);
            await viewHotelPage.selectFilterOption(viewHotelPage.getResellerFilterCombobox(), 'QA Reseller 653085');
            await settleAfterSearch(page, viewHotelPage.getHotelRows());
        });

        await step('Verify no hotel rows are shown', async () => {
            await expect(viewHotelPage.getHotelRows()).toHaveCount(0);
            await expect(viewHotelPage.noResultsMessage).toBeVisible();
        });
    });
});

});
