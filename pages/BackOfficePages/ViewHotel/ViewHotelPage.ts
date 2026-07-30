import { Page, Locator } from '@playwright/test';

/**
 * Page Object for /backoffice/view-hotel — a read-only hotel directory (card grid, Reseller/
 * White Label filters, search). No create/edit/delete here, unlike Manage Hotels.
 */
export class ViewHotelPage {

    private page: Page;

    private pageHeading: Locator;
    private searchInput: Locator;
    private hotelList: Locator;
    private noResultsMessage: Locator;
    private filterDropdown: Locator;
    private summaryText: Locator;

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
        await this.page.waitForTimeout(2000);
    }

    async clearSearch() {
        await this.searchInput.clear();
        await this.page.waitForTimeout(1000);
    }

    /** Polls until the card grid settles into one of its possible end states (list/cards/no-results/summary text), whichever the current data produces. */
    async waitForListContent(timeout = 20000) {
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForLoadState('networkidle', { timeout: Math.min(timeout, 10000) }).catch(() => {});
        const start = Date.now();
        while (Date.now() - start < timeout) {
            const hasList = await this.hotelList.isVisible().catch(() => false);
            const hasCards = await this.getHotelCards().count().then(c => c > 0).catch(() => false);
            const hasNoResults = await this.noResultsMessage.isVisible().catch(() => false);
            const hasSummary = await this.summaryText.isVisible().catch(() => false);
            if (hasList || hasCards || hasNoResults || hasSummary) {
                return;
            }
            await this.page.waitForTimeout(400);
        }
    }

    getPageHeading() { return this.pageHeading; }
    getSearchInput() { return this.searchInput; }
    getHotelList() { return this.hotelList; }
    getNoResultsMessage() { return this.noResultsMessage; }
    getFilterDropdown() { return this.filterDropdown; }
    getSummaryText() { return this.summaryText; }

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
