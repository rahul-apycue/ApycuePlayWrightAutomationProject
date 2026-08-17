import { test, expect } from '../shared/fixtures';

test.describe('Manage Hotels Page', () => {

test.describe('Manage Hotels - Validation Tests', () => {

    // ========== TC_NO_0582 =====================
    // TC_NO_0582 = Verify whitespace-only search does not break Manage Hotels page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0582: Verify whitespace-only search does not break Manage Hotels page', async ({ page, manageHotelsPage }) => {
        await manageHotelsPage.searchHotelByCode('     ');
        await expect(page).toHaveURL(/\/backoffice\/manage-hotels/);
        await expect(manageHotelsPage.pageHeading).toBeVisible();
    });

    // ========== TC_NO_0583 =====================
    // TC_NO_0583 = Verify special-character search input is handled safely
    // Priority   = Medium
    // =========================================
    test('TC_NO_0583: Verify special-character search input is handled safely', async ({ page, manageHotelsPage }) => {
        await manageHotelsPage.searchHotelByCode('<script>alert(1)</script>');
        await expect(page).toHaveURL(/\/backoffice\/manage-hotels/);
        await expect(manageHotelsPage.pageHeading).toBeVisible();
    });

    // ========== TC_NO_0584 =====================
    // TC_NO_0584 = Verify long search input is accepted without crashing the Manage Hotels page
    // Priority   = Medium
    // =========================================
    test('TC_NO_0584: Verify long search input is accepted without crashing the Manage Hotels page', async ({ page, manageHotelsPage }) => {
        await manageHotelsPage.searchHotelByCode('1'.repeat(300));
        await expect(page).toHaveURL(/\/backoffice\/manage-hotels/);
        await expect(manageHotelsPage.pageHeading).toBeVisible();
        const hasNoResults = await manageHotelsPage.noResultsMessage.isVisible().catch(() => false);
        const hasZeroRows = await manageHotelsPage.getTableBodyRows().count().then(c => c === 0).catch(() => false);
        expect(hasNoResults || hasZeroRows).toBeTruthy();
    });

    // ========== TC_NO_0585 =====================
    // TC_NO_0585 = Verify clearing the Hotel Code search restores the full hotel list
    // Priority   = Medium
    // =========================================
    test('TC_NO_0585: Verify clearing the Hotel Code search restores the full hotel list', async ({ page, manageHotelsPage }) => {
        await manageHotelsPage.searchHotelByCode('108');
        await expect(manageHotelsPage.getTableBodyRows()).toHaveCount(1);

        await manageHotelsPage.hotelCodeSearchInput.fill('');
        await expect(manageHotelsPage.getTableBodyRows().first()).toBeVisible();
        const rowCount = await manageHotelsPage.getTableBodyRows().count();
        expect(rowCount).toBeGreaterThan(1);
    });

    // ========== TC_NO_0587 =====================
    // TC_NO_0587 = Verify the Country filter narrows the hotel list to the selected country
    // Priority   = Medium
    // =========================================
    test('TC_NO_0587: Verify the Country filter narrows the hotel list to the selected country', async ({ page, manageHotelsPage }) => {
        const summaryBefore = (await page.getByText(/Showing \d+ to \d+ of \d+/i).innerText()).trim();

        await manageHotelsPage.selectFilterOption(manageHotelsPage.countryFilterCombobox, /^India$/i);
        await expect(manageHotelsPage.countryFilterCombobox).toHaveText('India');

        const summaryAfter = (await page.getByText(/Showing \d+ to \d+ of \d+/i).innerText()).trim();
        expect(summaryAfter).not.toBe(summaryBefore);

        await manageHotelsPage.clearFiltersButton.click();
        await expect(manageHotelsPage.countryFilterCombobox).toHaveText(/All Countries/i);
    });

    // ========== TC_NO_0588 =====================
    // TC_NO_0588 = Verify the Status filter narrows the hotel list to Active-only hotels
    // Priority   = Medium
    // =========================================
    test('TC_NO_0588: Verify the Status filter narrows the hotel list to Active-only hotels', async ({ page, manageHotelsPage }) => {
        const summaryBefore = (await page.getByText(/Showing \d+ to \d+ of \d+/i).innerText()).trim();

        await manageHotelsPage.selectFilterOption(manageHotelsPage.statusFilterCombobox, /^Active$/i);
        await expect(manageHotelsPage.statusFilterCombobox).toHaveText('Active');

        const summaryAfter = (await page.getByText(/Showing \d+ to \d+ of \d+/i).innerText()).trim();
        expect(summaryAfter).not.toBe(summaryBefore);
        // Every row on an Active-filtered page should offer Deactivate, never Reactivate.
        await expect(manageHotelsPage.getRowReactivateButton(manageHotelsPage.getTableBodyRows().first())).toHaveCount(0);

        await manageHotelsPage.clearFiltersButton.click();
        await expect(manageHotelsPage.statusFilterCombobox).toHaveText(/All Status/i);
    });

    // ========== TC_NO_0589 =====================
    // TC_NO_0589 = Verify changing items-per-page updates the number of rows shown
    // Priority   = Medium
    // =========================================
    test('TC_NO_0589: Verify changing items-per-page updates the number of rows shown', async ({ page, manageHotelsPage }) => {
        await expect(manageHotelsPage.getTableBodyRows()).toHaveCount(25);

        await manageHotelsPage.selectFilterOption(manageHotelsPage.itemsPerPageCombobox, /^10$/);
        await expect(manageHotelsPage.itemsPerPageCombobox).toHaveText('10');
        await expect(manageHotelsPage.getTableBodyRows()).toHaveCount(10);
    });

    // ========== TC_NO_0590 =====================
    // TC_NO_0590 = Verify clicking pagination page 2 loads a different set of hotels
    // Priority   = Medium
    // =========================================
    test('TC_NO_0590: Verify clicking pagination page 2 loads a different set of hotels', async ({ page, manageHotelsPage }) => {
        const page2Button = manageHotelsPage.getPaginationPageButton('2');
        await expect(page2Button).toBeVisible();

        const firstRowBefore = (await manageHotelsPage.getTableBodyRows().first().locator('td').first().innerText()).trim();
        await page2Button.click();
        // innerText() takes no retry, so page 2 must be confirmed loaded by a real assertion —
        // the first row's text changing IS the thing this test is claiming happens.
        await expect(manageHotelsPage.getTableBodyRows().first().locator('td').first()).not.toHaveText(firstRowBefore);
        const firstRowAfter = (await manageHotelsPage.getTableBodyRows().first().locator('td').first().innerText()).trim();

        expect(firstRowAfter).not.toBe(firstRowBefore);
        await expect(page.getByText(/Showing 26 to \d+ of \d+/i)).toBeVisible();
    });
});

});
