import { Page, Locator } from '@playwright/test';
import { expectAnyVisible } from '../../shared/wait-utils';

/**
 * Page Object for /backoffice/view-hotel — a read-only hotel directory: 4 stat tiles (Total/
 * Active/Inactive Hotels, Countries), a filter panel (Country, Creation Date From/To, Status,
 * Reseller, White Label, Clear Filters), and a real paginated `<table>` (columns Hotel Name,
 * Code, Country, City, Status, Created, Deactivated). No create/edit/delete here, unlike Manage
 * Hotels. Confirmed live 2026-08-19: there is NO search box anywhere on this page — filtering is
 * the only way to narrow the list, and the user confirmed this directly. `searchInput`/
 * `searchHotel()`/`clearSearch()` were here previously (matching nothing real) and have been
 * removed rather than left as dead code.
 */
export class ViewHotelPage {

    private page: Page;

    readonly pageHeading: Locator;
    readonly hotelList: Locator;
    readonly noResultsMessage: Locator;
    readonly filterDropdown: Locator;
    readonly summaryText: Locator;

    constructor(page: Page) {
        this.page = page;

        this.pageHeading = page.getByRole('heading', { name: /View Hotel|Hotels/i });
        this.hotelList = page.locator('table').first();
        this.noResultsMessage = page.getByText(/No hotels|No results|No data|No hotels found/i).first();
        this.filterDropdown = page.getByRole('combobox').first();
        // TODO(verify-live): this locator matched the real "Showing 1 to 25 of 159 hotels" text
        // in a manual DOM dump, but reading it directly via .textContent() consistently returned
        // a stale "Showing 1 to 0 of 0 hotels" even with real rows visible (confirmed live
        // 2026-08-19) — something else on the page matches this pattern too and .first() picks
        // the wrong one. Don't rely on this for real counts; use getHotelRows() instead, which
        // was verified directly against real <tr> elements.
        this.summaryText = page.getByText(/Showing\s+\d+\s+to\s+\d+\s+of\s+\d+\s+hotels/i).first();
    }

    async goto() {
        await this.page.goto('/backoffice/view-hotel');
    }

    /**
     * Waits for the table to reach one of its legitimate end states — a rendered table (with or
     * without rows) or a "no results" message — and throws naming both if neither appears.
     */
    async waitForListContent(timeout = 20000) {
        await this.page.waitForLoadState('domcontentloaded');
        await expectAnyVisible([this.hotelList, this.noResultsMessage], timeout);
    }

    /** Shared "find the combobox that follows a label matching this text" strategy — no stable id/name to target the filter comboboxes directly. */
    getFilterComboboxByLabel(labelPattern: RegExp) {
        return this.page
            .locator('label')
            .filter({ hasText: labelPattern })
            .locator('xpath=following::*[@role="combobox" or self::select][1]')
            .first();
    }

    getStatusFilterCombobox() {
        return this.getFilterComboboxByLabel(/^Status$/i);
    }

    getResellerFilterCombobox() {
        return this.getFilterComboboxByLabel(/^Reseller/i);
    }

    getWhiteLabelFilterCombobox() {
        return this.getFilterComboboxByLabel(/^White Label/i);
    }

    getClearFiltersButton() {
        return this.page.getByRole('button', { name: /^Clear Filters$/i });
    }

    /** Opens a filter combobox and picks a named option; throws if the option never appears. */
    async selectFilterOption(combobox: Locator, optionText: string | RegExp) {
        await combobox.click();
        const option = this.page.getByRole('option', { name: optionText }).first();
        await option.waitFor({ state: 'visible', timeout: 10000 });
        await option.click();
    }

    getVisibleDropdownOptions() {
        return this.page.getByRole('option');
    }

    /** Confirmed live 2026-08-19: real `<table><tbody><tr>` rows — the real hotel list, not the stat tiles above it. */
    getHotelRows() {
        return this.page.locator('table tbody tr');
    }

    getViewDetailsButtons() {
        return this.page.getByRole('button', { name: /View|Details|Open/i });
    }
}
