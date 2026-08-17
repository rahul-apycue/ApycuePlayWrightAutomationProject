import { Page, Locator } from '@playwright/test';
import { expectAnyVisible, settleAfterSearch } from '../../shared/wait-utils';

/**
 * Page Object for /backoffice/view-hotel — a read-only hotel directory (card grid, Reseller/
 * White Label filters, search). No create/edit/delete here, unlike Manage Hotels.
 */
export class ViewHotelPage {

    private page: Page;

    readonly pageHeading: Locator;
    readonly searchInput: Locator;
    readonly hotelList: Locator;
    readonly noResultsMessage: Locator;
    readonly filterDropdown: Locator;
    readonly summaryText: Locator;

    constructor(page: Page) {
        this.page = page;

        this.pageHeading = page.getByRole('heading', { name: /View Hotel|Hotels/i });
        this.searchInput = page.getByPlaceholder(/search/i);
        this.hotelList = page.locator('[class*="card"], [class*="hotel-item"], table').first();
        this.noResultsMessage = page.getByText(/No hotels|No results|No data|No hotels found/i).first();
        this.filterDropdown = page.getByRole('combobox').first();
        this.summaryText = page.getByText(/Showing\s+\d+\s+to\s+\d+\s+of\s+\d+\s+hotels/i).first();
    }

    async goto() {
        await this.page.goto('/backoffice/view-hotel');
    }

    async searchHotel(query: string) {
        await this.searchInput.fill(query);
        await settleAfterSearch(this.page, this.getHotelCards());
    }

    async clearSearch() {
        await this.searchInput.clear();
        await settleAfterSearch(this.page, this.getHotelCards());
    }

    /**
     * Waits for the card grid to reach one of its legitimate end states — a rendered list/grid, a
     * "no results" message, or the "Showing X to Y of Z hotels" summary — and throws naming all
     * three if none appears, rather than returning as though the page had loaded.
     */
    async waitForListContent(timeout = 20000) {
        await this.page.waitForLoadState('domcontentloaded');
        await expectAnyVisible([this.hotelList, this.noResultsMessage, this.summaryText], timeout);
    }

    /** Shared "find the combobox that follows a label matching this text" strategy — no stable id/name to target the filter comboboxes directly. */
    getFilterComboboxByLabel(labelPattern: RegExp) {
        return this.page
            .locator('label')
            .filter({ hasText: labelPattern })
            .locator('xpath=following::*[@role="combobox" or self::select][1]')
            .first();
    }

    getResellerFilterCombobox() {
        return this.getFilterComboboxByLabel(/^Reseller/i);
    }

    getWhiteLabelFilterCombobox() {
        return this.getFilterComboboxByLabel(/^White Label/i);
    }

    getVisibleDropdownOptions() {
        return this.page.getByRole('option');
    }

    getHotelCards() {
        return this.page.locator('[class*="card"], [class*="hotel"]');
    }

    getViewDetailsButtons() {
        return this.page.getByRole('button', { name: /View|Details|Open/i });
    }
}
