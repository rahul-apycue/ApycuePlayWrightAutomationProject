import { test, expect } from '../shared/fixtures';
import { expectStillVisibleAfterSettle } from '../../../pages/shared/wait-utils';

test.describe('View Hotel Page', () => {

test.describe('View Hotel - Validation Tests', () => {

    // ========== TC_NO_0403 =====================
    // TC_NO_0403 = Verify whitespace-only search is handled safely on View Hotel page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0403: Verify whitespace-only search is handled safely on View Hotel page', async ({ page, viewHotelPage }) => {
        await expect(viewHotelPage.searchInput).toBeVisible();

        await viewHotelPage.searchInput.fill('     ');
        await expect(page).toHaveURL(/\/backoffice\/view-hotel/);
        await expectStillVisibleAfterSettle(viewHotelPage.pageHeading);
    });

    // ========== TC_NO_0404 =====================
    // TC_NO_0404 = Verify special-character search input is handled safely on View Hotel page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0404: Verify special-character search input is handled safely on View Hotel page', async ({ page, viewHotelPage }) => {
        await expect(viewHotelPage.searchInput).toBeVisible();

        await viewHotelPage.searchHotel('<script>alert(1)</script>');
        await expect(page).toHaveURL(/\/backoffice\/view-hotel/);
        await expect(viewHotelPage.pageHeading).toBeVisible();
    });

    // ========== TC_NO_0405 =====================
    // TC_NO_0405 = Verify clearing search keeps list area stable on View Hotel page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0405: Verify clearing search keeps list area stable on View Hotel page', async ({ viewHotelPage }) => {
        await expect(viewHotelPage.searchInput).toBeVisible();

        await viewHotelPage.searchHotel('hotel');
        await viewHotelPage.clearSearch();
        await expect(viewHotelPage.searchInput).toHaveValue('');

        const hasList = await viewHotelPage.hotelList.isVisible().catch(() => false);
        const hasNoResults = await viewHotelPage.noResultsMessage.isVisible().catch(() => false);
        const hasSummary = await viewHotelPage.summaryText.isVisible().catch(() => false);
        expect(hasList || hasNoResults || hasSummary).toBeTruthy();
    });

    // ========== TC_NO_0406 =====================
    // TC_NO_0406 = Verify Reseller and White Label dropdown lists are populated in View Hotel filters
    // Priority   = High
    // =========================================
    test('TC_NO_0406: Verify Reseller and White Label dropdown lists are populated in View Hotel filters', async ({ page, viewHotelPage }) => {
        const resellerCombobox = viewHotelPage.getResellerFilterCombobox();
        const whiteLabelCombobox = viewHotelPage.getWhiteLabelFilterCombobox();

        const hasResellerFilter = await resellerCombobox.isVisible().catch(() => false);
        const hasWhiteLabelFilter = await whiteLabelCombobox.isVisible().catch(() => false);
        expect(hasResellerFilter && hasWhiteLabelFilter).toBeTruthy();

        await resellerCombobox.click();
        const resellerOptionCount = await viewHotelPage.getVisibleDropdownOptions().count().catch(() => 0);
        const hasAllResellers = await page.getByRole('option', { name: /All Resellers/i }).first().isVisible().catch(() => false);
        expect(resellerOptionCount > 0 || hasAllResellers).toBeTruthy();
        await page.keyboard.press('Escape');

        await whiteLabelCombobox.click();
        const whiteLabelOptionCount = await viewHotelPage.getVisibleDropdownOptions().count().catch(() => 0);
        const hasAllWhiteLabels = await page.getByRole('option', { name: /All White Labels/i }).first().isVisible().catch(() => false);
        expect(whiteLabelOptionCount > 0 || hasAllWhiteLabels).toBeTruthy();
        await page.keyboard.press('Escape');
    });
});

});
