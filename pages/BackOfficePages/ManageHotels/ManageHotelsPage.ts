import { Page, Locator } from '@playwright/test';
import { settleAfterSearch } from '../../shared/wait-utils';
import { ReasonModalListPageBase } from '../shared/ListPageBase';

/**
 * Page Object for /backoffice/manage-hotels — the admin hotel list: search/filter, pagination,
 * Edit dialog, and the Deactivate/Reactivate reason-modal flow shared in shape with Manage
 * Reseller / White Label Partner / User Management (see ListPageBase for the extracted parts).
 */
export class ManageHotelsPage extends ReasonModalListPageBase {

    // ==================== LIST PAGE ELEMENTS ====================
    readonly pageHeading: Locator;
    readonly searchInput: Locator;
    readonly hotelCodeSearchInput: Locator;
    readonly hotelTable: Locator;
    readonly addHotelButton: Locator;
    readonly noResultsMessage: Locator;
    readonly paginationNext: Locator;
    readonly paginationPrev: Locator;
    readonly countryFilterCombobox: Locator;
    readonly statusFilterCombobox: Locator;
    readonly itemsPerPageCombobox: Locator;
    readonly clearFiltersButton: Locator;

    constructor(page: Page) {
        super(page, 'Hotel');

        this.pageHeading = page.getByRole('heading', { name: /Manage Hotels/i });
        // Confirmed live 2026-08-18: the list page has two search boxes ("Hotel Name" and "Hotel
        // Code"), both placeholder-matched by /search/i ("Search by name..." / "Search by
        // code..."). getByPlaceholder(/search/i) resolves to BOTH and throws a strict-mode
        // violation the instant anything (e.g. toBeVisible()) tries to act on it directly — this
        // was the real cause of TC_NO_0154/0155's "strict mode violation: resolved to 2
        // elements" failures, not a timing/parallel-load issue (100% reproducible, not flaky).
        // Scoped by accessible name instead, matching hotelCodeSearchInput's own pattern below.
        this.searchInput = page.getByRole('textbox', { name: 'Hotel Name' });
        this.hotelCodeSearchInput = page.getByRole('textbox', { name: 'Hotel Code' });
        // Confirmed live 2026-08-17: a real <table> element (shadcn/ui's Table component,
        // class "w-full caption-bottom text-sm"), not a role="table"/class-substring stand-in.
        this.hotelTable = page.locator('table').first();
        this.addHotelButton = page.getByRole('button', { name: /Add|Create|New Hotel/i });
        this.noResultsMessage = page.getByText(/No hotels|No results|No data/i);
        this.paginationNext = page.getByRole('button', { name: /Next|>/i });
        this.paginationPrev = page.getByRole('button', { name: /Previous|Prev|</i });
        // Confirmed live 2026-07-24: 3 comboboxes above the table in this fixed order —
        // Country ("All Countries", 207 options), Status ("All Status"/"Active"/"Inactive"),
        // and items-per-page ("25"). Scoped by their preceding <label> rather than index.
        this.countryFilterCombobox = page.locator('label').filter({ hasText: /^Country$/i }).locator('xpath=following::*[@role="combobox"][1]').first();
        this.statusFilterCombobox = page.locator('label').filter({ hasText: /^Status$/i }).locator('xpath=following::*[@role="combobox"][1]').first();
        // No stable label/role to scope by, so this relies on items-per-page being the LAST
        // combobox on the page — fragile if the UI ever adds another combobox after it.
        this.itemsPerPageCombobox = page.getByRole('combobox').last();
        this.clearFiltersButton = page.getByRole('button', { name: /Clear Filters/i });
    }

    /** Navigates directly to the Manage Hotels list (bypasses the dashboard menu click). */
    async goto() {
        await this.page.goto('/backoffice/manage-hotels');
    }

    /** Types into the ambiguous Hotel Name/Code search box and waits for the list to settle. */
    async searchHotel(query: string) {
        await this.searchInput.fill(query);
        await settleAfterSearch(this.page, this.getTableBodyRows());
    }

    /** Same as searchHotel but for the dedicated Hotel Code field; clears first to avoid stale text. */
    async searchHotelByCode(code: string) {
        await this.hotelCodeSearchInput.fill('');
        await this.hotelCodeSearchInput.fill(code);
        await settleAfterSearch(this.page, this.getTableBodyRows());
    }

    /** The first data row currently rendered — used when a test just needs "any" row. */
    getFirstRow() {
        return this.getTableBodyRows().first();
    }

    /** Clears the search box and waits for the (now-unfiltered) list to settle. */
    async clearSearch() {
        await this.searchInput.clear();
        await settleAfterSearch(this.page, this.getTableBodyRows());
    }

    /** The numbered pagination button for a specific page (e.g. "2"), matched by exact label. */
    getPaginationPageButton(pageNumber: number | string) {
        return this.page.getByRole('button', { name: new RegExp(`^${pageNumber}$`) });
    }

    /** Opens any of the three filter comboboxes and picks a named option (Country/Status/items-per-page). */
    async selectFilterOption(combobox: Locator, optionName: string | RegExp) {
        await combobox.click();
        await this.page.locator('[role="option"]').first().waitFor({ state: 'visible' });
        await this.page.getByRole('option', { name: optionName }).first().click();
        await settleAfterSearch(this.page, this.getTableBodyRows());
    }

    // ==================== TABLE / ROWS ====================

    /** Broader row locator (table rows OR ARIA rows) — use when the exact markup isn't known yet. */
    getTableRows() {
        return this.page.locator('table tbody tr, [role="row"]');
    }

    /** Strict `<table><tbody><tr>` rows — use once the table's real markup is confirmed. */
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

    /** The "Showing X to Y of Z" (or similar) summary text above/below the table. */
    getResultsCount() {
        return this.page.getByText(/total|showing|results/i).first();
    }

    getSortableHeaders() {
        return this.page.locator('th[role="columnheader"], thead th');
    }

    getDeactivateButtons() {
        return this.page.getByRole('button', { name: /Deactivate|Disable|Set Inactive|Inactive/i });
    }

    /** Fallback for builds that render the active/inactive state as a toggle/checkbox, not a button. */
    getDeactivateToggles() {
        return this.page.locator('table tbody tr [role="switch"], table tbody tr input[type="checkbox"]');
    }

    // ==================== DEACTIVATE / REACTIVATE REASON MODAL ====================
    // getDialog(), getDeactivate/ReactivateDialogHeading(), the reason-combobox getters,
    // getConfirmDeactivation/ReactivationButton(), getDialogCancel/CloseButton(),
    // getReasonOption(), getSpecifyReasonInput(), selectReasonAndConfirm(),
    // selectAnyReasonAndConfirm(), and getRowDeactivate/ReactivateButton() are inherited from
    // ReasonModalListPageBase — this component is byte-for-byte identical across Manage Hotels /
    // Manage Reseller / White Label Partner (confirmed live 2026-07-23), only the entity name in
    // the dialog heading differs, which the base class templates from the 'Hotel' passed to
    // super() above.

    // ==================== EDIT DIALOG ====================

    getEditDialogHeading() {
        return this.page.getByRole('heading', { name: /Edit Hotel|Update Hotel|Edit/i });
    }

    /**
     * The open Edit dialog's content panel.
     *
     * Confirmed live 2026-08-17: this was previously `locator('[role="dialog"], [data-state="open"]').first()`,
     * intended to also catch non-role="dialog" panels for hypothetical alternate builds — but
     * Radix's modal backdrop overlay ALSO carries `data-state="open"]` and renders before the
     * actual dialog content in DOM order, so `.first()` on the combined selector resolved to the
     * empty backdrop div, not the form. Every Edit-form locator built on top of this (Hotel Name,
     * City, Save button, etc.) was therefore scoped to an element with zero labels or inputs —
     * the real cause of TC_NO_0303-0310's "element(s) not found" failures. The real markup is a
     * proper `role="dialog"` panel (confirmed: 30 labels, 27 inputs), so this now just reuses the
     * already-correct inherited getDialog() instead of re-deriving a broader, riskier locator.
     */
    getEditDialogContainer() {
        return this.getDialog();
    }

    /** Found by walking from the "Hotel Name" <label> to the next <input> — no stable id/name attribute to target directly. */
    getEditHotelNameInput() {
        const dialog = this.getEditDialogContainer();
        return dialog
            .locator('label')
            .filter({ hasText: /Hotel Name/i })
            .locator('xpath=following::input[1]')
            .first();
    }

    /** Same label-to-next-input strategy as getEditHotelNameInput(), scoped to the "City" field. */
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

    /** Generic inline field-validation error — matches whichever error-styling class the current build uses. */
    getInlineValidationError() {
        return this.page.locator('[role="alert"], .text-red-500, .text-destructive, [class*="error"]').first();
    }
}
