import { test, expect } from '../shared/fixtures';

test.describe('View Hotel Page', () => {

test.describe('View Hotel - Validation Tests', () => {

    // ========== TC_NO_0403 =====================
    // TC_NO_0403 = Verify whitespace-only search is handled safely on View Hotel page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0403: Verify whitespace-only search is handled safely on View Hotel page', async ({ page, viewHotelPage }) => {
        const hasSearch = await viewHotelPage.getSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(viewHotelPage.getPageHeading()).toBeVisible();
            return;
        }

        await viewHotelPage.getSearchInput().fill('     ');
        await page.waitForTimeout(900);
        await expect(page).toHaveURL(/\/backoffice\/view-hotel/);
        await expect(viewHotelPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0404 =====================
    // TC_NO_0404 = Verify special-character search input is handled safely on View Hotel page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0404: Verify special-character search input is handled safely on View Hotel page', async ({ page, viewHotelPage }) => {
        const hasSearch = await viewHotelPage.getSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(viewHotelPage.getPageHeading()).toBeVisible();
            return;
        }

        await viewHotelPage.searchHotel('<script>alert(1)</script>');
        await expect(page).toHaveURL(/\/backoffice\/view-hotel/);
        await expect(viewHotelPage.getPageHeading()).toBeVisible();
    });

    // ========== TC_NO_0405 =====================
    // TC_NO_0405 = Verify clearing search keeps list area stable on View Hotel page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0405: Verify clearing search keeps list area stable on View Hotel page', async ({ viewHotelPage }) => {
        const hasSearch = await viewHotelPage.getSearchInput().isVisible().catch(() => false);
        if (!hasSearch) {
            await expect(viewHotelPage.getPageHeading()).toBeVisible();
            return;
        }

        await viewHotelPage.searchHotel('hotel');
        await viewHotelPage.clearSearch();
        await expect(viewHotelPage.getSearchInput()).toHaveValue('');

        const hasList = await viewHotelPage.getHotelList().isVisible().catch(() => false);
        const hasNoResults = await viewHotelPage.getNoResultsMessage().isVisible().catch(() => false);
        const hasSummary = await viewHotelPage.getSummaryText().isVisible().catch(() => false);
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
