import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for ManageHotelsPage interactions and locators.
 */
export class ManageHotelsPage {

    private page: Page;

    private pageHeading: Locator;
    private searchInput: Locator;
    private hotelTable: Locator;
    private addHotelButton: Locator;
    private noResultsMessage: Locator;
    private paginationNext: Locator;
    private paginationPrev: Locator;

    constructor(page: Page) {
        this.page = page;

        this.pageHeading = page.getByRole('heading', { name: /Manage Hotels/i });
        this.searchInput = page.getByPlaceholder(/search/i);
        this.hotelTable = page.locator('table, [role="table"], [class*="table"]').first();
        this.addHotelButton = page.getByRole('button', { name: /Add|Create|New Hotel/i });
        this.noResultsMessage = page.getByText(/No hotels|No results|No data/i);
        this.paginationNext = page.getByRole('button', { name: /Next|>/i });
        this.paginationPrev = page.getByRole('button', { name: /Previous|Prev|</i });
    }

    async goto() {
        await this.page.goto('/backoffice/manage-hotels');
    }

    async searchHotel(query: string) {
        await this.searchInput.fill(query);
        await this.page.waitForTimeout(2000);
    }

    async clearSearch() {
        await this.searchInput.clear();
        await this.page.waitForTimeout(1000);
    }

    getPageHeading() { return this.pageHeading; }
    getSearchInput() { return this.searchInput; }
    getHotelTable() { return this.hotelTable; }
    getAddHotelButton() { return this.addHotelButton; }
    getNoResultsMessage() { return this.noResultsMessage; }
    getPaginationNext() { return this.paginationNext; }
    getPaginationPrev() { return this.paginationPrev; }

    getTableRows() {
        return this.page.locator('table tbody tr, [role="row"]');
    }

    getTableBodyRows() {
        return this.page.locator('table tbody tr');
    }

    getEditButtons() {
        return this.page.getByRole('button', { name: /Edit/i });
    }

    getDeleteButtons() {
        return this.page.getByRole('button', { name: /Delete|Remove/i });
    }

    getViewButtons() {
        return this.page.getByRole('button', { name: /View|Details/i });
    }

    getResultsCount() {
        return this.page.getByText(/total|showing|results/i).first();
    }

    getSortableHeaders() {
        return this.page.locator('th[role="columnheader"], thead th');
    }

    getDeactivateButtons() {
        return this.page.getByRole('button', { name: /Deactivate|Disable|Set Inactive|Inactive/i });
    }

    getDeactivateToggles() {
        return this.page.locator('table tbody tr [role="switch"], table tbody tr input[type="checkbox"]');
    }

    getEditDialogHeading() {
        return this.page.getByRole('heading', { name: /Edit Hotel|Update Hotel|Edit/i });
    }

    getEditDialogContainer() {
        return this.page.locator('[role="dialog"], [data-state="open"]').first();
    }

    getEditHotelNameInput() {
        const dialog = this.getEditDialogContainer();
        return dialog
            .locator('label')
            .filter({ hasText: /Hotel Name/i })
            .locator('xpath=following::input[1]')
            .first();
    }

    getEditCityInput() {
        const dialog = this.getEditDialogContainer();
        return dialog
            .locator('label')
            .filter({ hasText: /City/i })
            .locator('xpath=following::input[1]')
            .first();
    }

    getEditSaveButton() {
        const dialog = this.getEditDialogContainer();
        return dialog.getByRole('button', { name: /Update|Save/i }).first();
    }

    getInlineValidationError() {
        return this.page.locator('[role="alert"], .text-red-500, .text-destructive, [class*="error"]').first();
    }
}
